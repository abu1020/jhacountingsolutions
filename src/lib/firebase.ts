import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  sendEmailVerification,
  signOut,
  browserLocalPersistence,
  setPersistence,
  User
} from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  memoryLocalCache,
  doc,
  getDocFromServer,
  setDoc,
  addDoc,
  collection,
  onSnapshot,
  waitForPendingWrites
} from 'firebase/firestore';
import appletConfig from '../../firebase-applet-config.json';
import { isAuthorizedAdmin, type LeadInquiry, type ScopeAssessment } from '../types/admin';
import { retryWithBackoff } from './resilience';

export const ADMIN_SESSION_HINT_KEY = 'jas_admin_session_hint';
export const AUTH_SYNC_EVENT = 'jas:auth-sync';

export interface SnapshotSyncMeta {
  fromCache: boolean;
  hasPendingWrites: boolean;
}

export function dispatchAuthSync(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_SYNC_EVENT));
  }
}

/**
 * Waits up to `timeoutMs` for Firestore's local cache to flush pending writes
 * to the backend. Resolves `true` when acknowledged by server, or `false` if
 * offline / timed out (writes remain queued in persistent IndexedDB cache).
 */
export async function confirmServerSync(timeoutMs = 3500): Promise<boolean> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return false;
  }
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const synced = await Promise.race<boolean>([
      waitForPendingWrites(db).then(() => true),
      new Promise<boolean>((resolve) => {
        timer = setTimeout(() => resolve(false), timeoutMs);
      })
    ]);
    return synced;
  } catch (error) {
    console.warn('Firestore server sync check deferred:', error);
    return false;
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

const env = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;

const firebaseConfig = {
  apiKey: env?.VITE_FIREBASE_API_KEY || appletConfig.apiKey,
  authDomain: env?.VITE_FIREBASE_AUTH_DOMAIN || appletConfig.authDomain,
  projectId: env?.VITE_FIREBASE_PROJECT_ID || appletConfig.projectId,
  storageBucket: env?.VITE_FIREBASE_STORAGE_BUCKET || appletConfig.storageBucket,
  messagingSenderId: env?.VITE_FIREBASE_MESSAGING_SENDER_ID || appletConfig.messagingSenderId,
  appId: env?.VITE_FIREBASE_APP_ID || appletConfig.appId
};

const databaseId = env?.VITE_FIREBASE_DATABASE_ID || appletConfig.firestoreDatabaseId;

// Ensure Firebase App is initialized safely once across the entire application
export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// CRITICAL: Must pass firestoreDatabaseId.
// Use persistent multi-tab local cache when IndexedDB is available in browser,
// enable experimentalAutoDetectLongPolling for strict proxies/iframes, and
// ignoreUndefinedProperties so optional form fields never crash Firestore writes.
function initFirestoreSafe() {
  const canUseIndexedDb = typeof window !== 'undefined' && typeof indexedDB !== 'undefined';
  if (canUseIndexedDb) {
    try {
      return initializeFirestore(
        app,
        {
          localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
          experimentalAutoDetectLongPolling: true,
          ignoreUndefinedProperties: true
        },
        databaseId
      );
    } catch {
      // Fall through to memory cache / existing instance
    }
  }
  try {
    return initializeFirestore(
      app,
      {
        localCache: memoryLocalCache(),
        experimentalAutoDetectLongPolling: true,
        ignoreUndefinedProperties: true
      },
      databaseId
    );
  } catch {
    return getFirestore(app, databaseId);
  }
}

export const db = initFirestoreSafe();
export const auth = getAuth(app);

/** Lazily initialize Firebase Storage against the configured storageBucket. */
export async function getFirebaseStorage() {
  const { getStorage } = await import('firebase/storage');
  const bucketUrl = firebaseConfig.storageBucket
    ? (firebaseConfig.storageBucket.startsWith('gs://')
        ? firebaseConfig.storageBucket
        : `gs://${firebaseConfig.storageBucket}`)
    : undefined;
  return bucketUrl ? getStorage(app, bucketUrl) : getStorage(app);
}

// Enforce browserLocalPersistence in browser environments
if (typeof window !== 'undefined') {
  setPersistence(auth, browserLocalPersistence).catch((err) => {
    console.warn('Firebase persistence setting error:', err);
  });
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Test Connection on load (validates backend connectivity early)
let connectionTested = false;
export async function testFirestoreConnection() {
  if (typeof window === 'undefined') return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration: the client is offline.');
    }
  }
}

if (typeof window !== 'undefined' && !connectionTested) {
  connectionTested = true;
  void testFirestoreConnection();
}

// SECURITY: Strictly Email ID & Password login for designated administrators only.
// No self-registration or third-party OAuth providers are permitted on this site;
// firestore.rules independently enforce verified admin-only data access.
export async function signInAdminWithEmailPassword(email: string, password: string): Promise<User> {
  const normalizedEmail = email.trim().toLowerCase();
  const result = await signInWithEmailAndPassword(auth, normalizedEmail, password);
  const user = result.user;

  if (!isAuthorizedAdmin(user.email)) {
    await signOut(auth);
    try { localStorage.removeItem(ADMIN_SESSION_HINT_KEY); } catch { /* ignore */ }
    const err = new Error('Access Denied: This email address is not authorized for Admin CMS access.') as Error & { code?: string };
    err.code = 'auth/unauthorized-admin';
    throw err;
  }

  try { localStorage.setItem(ADMIN_SESSION_HINT_KEY, '1'); } catch { /* ignore */ }
  dispatchAuthSync();
  return user;
}

export async function sendAdminVerificationEmail(user: User): Promise<void> {
  await sendEmailVerification(user);
}

// Sign Out
export async function logOutUser() {
  try {
    try { localStorage.removeItem(ADMIN_SESSION_HINT_KEY); } catch { /* ignore */ }
    await signOut(auth);
    dispatchAuthSync();
  } catch (error) {
    console.error('Sign Out Error:', error);
  }
}

export const logOut = logOutUser;

// Get User Profile from Firestore
export async function getUserProfile(uid: string) {
  const path = `users/${uid}`;
  try {
    const { getDoc } = await import('firebase/firestore');
    const userSnap = await getDoc(doc(db, 'users', uid));
    if (userSnap.exists()) {
      return userSnap.data() as {
        uid: string;
        displayName?: string;
        name?: string;
        phone?: string;
        email?: string;
        desiredService?: string;
        onboardingCompleted?: boolean;
        photoURL?: string;
        createdAt?: string;
        updatedAt?: string;
      };
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

// Save or Update User Profile in Firestore
export async function saveUserProfile(uid: string, profileData: {
  name?: string;
  phone?: string;
  email?: string;
  company?: string;
  companyName?: string;
  businessType?: string;
  gstStateCount?: string;
  desiredService?: string;
  onboardingComplete?: boolean;
  onboardingCompleted?: boolean;
  displayName?: string;
  notes?: string;
  requirements?: string[];
  photoURL?: string;
  createdAt?: string;
}) {
  const path = `users/${uid}`;
  try {
    const userRef = doc(db, 'users', uid);
    const email = (profileData.email ?? auth.currentUser?.email ?? '').trim().slice(0, 100);
    const payload: Record<string, unknown> = {
      uid,
      ...(email ? { email } : {}),
      updatedAt: new Date().toISOString()
    };
    if (profileData.name !== undefined) payload.name = profileData.name.trim().slice(0, 100);
    if (profileData.displayName !== undefined) payload.displayName = profileData.displayName.trim().slice(0, 100);
    if (profileData.phone !== undefined) payload.phone = profileData.phone.trim().slice(0, 30);
    if (profileData.company !== undefined) payload.company = profileData.company.trim().slice(0, 120);
    if (profileData.companyName !== undefined) payload.companyName = profileData.companyName.trim().slice(0, 120);
    if (profileData.businessType !== undefined) payload.businessType = profileData.businessType.trim().slice(0, 120);
    if (profileData.gstStateCount !== undefined) payload.gstStateCount = profileData.gstStateCount.trim().slice(0, 40);
    if (profileData.desiredService !== undefined) payload.desiredService = profileData.desiredService.trim().slice(0, 120);
    if (profileData.notes !== undefined) payload.notes = profileData.notes.trim().slice(0, 2000);
    if (profileData.photoURL !== undefined) payload.photoURL = profileData.photoURL.trim().slice(0, 2048);
    if (profileData.createdAt !== undefined) payload.createdAt = profileData.createdAt.slice(0, 40);
    if (profileData.onboardingComplete !== undefined) payload.onboardingComplete = Boolean(profileData.onboardingComplete);
    if (profileData.onboardingCompleted !== undefined) payload.onboardingCompleted = Boolean(profileData.onboardingCompleted);
    if (Array.isArray(profileData.requirements)) {
      payload.requirements = profileData.requirements.slice(0, 20).map(r => String(r).slice(0, 120));
    }

    await retryWithBackoff(() => setDoc(userRef, payload, { merge: true }));
    await confirmServerSync();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Save Consultation Inquiry (with exponential backoff + jitter + server sync confirmation)
export async function saveInquiry(inquiryData: {
  fullName: string;
  company?: string;
  email: string;
  phone: string;
  service: string;
  city?: string;
  message?: string;
}) {
  const path = 'inquiries';
  try {
    const payload: Record<string, string> = {
      fullName: inquiryData.fullName.trim().slice(0, 100),
      email: inquiryData.email.trim().slice(0, 100),
      phone: inquiryData.phone.trim().slice(0, 30),
      service: inquiryData.service.trim().slice(0, 120),
      userId: auth.currentUser?.uid || 'anonymous',
      createdAt: new Date().toISOString()
    };
    if (inquiryData.company !== undefined) payload.company = inquiryData.company.trim().slice(0, 120);
    if (inquiryData.city !== undefined) payload.city = inquiryData.city.trim().slice(0, 120);
    if (inquiryData.message !== undefined) payload.message = inquiryData.message.trim().slice(0, 2000);

    const docRef = await retryWithBackoff(() =>
      addDoc(collection(db, path), payload)
    );
    await confirmServerSync();
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// Save Scope Assessment (with exponential backoff + jitter + server sync confirmation)
export async function saveScopeAssessment(assessmentData: {
  contactName: string;
  companyName?: string;
  contactEmail: string;
  contactPhone: string;
  selectedService: string;
  entityType?: string;
  annualTurnover?: string;
  preferredCity?: string;
  notes?: string;
}) {
  const path = 'scopeAssessments';
  try {
    const payload: Record<string, string> = {
      contactName: assessmentData.contactName.trim().slice(0, 100),
      contactEmail: assessmentData.contactEmail.trim().slice(0, 100),
      contactPhone: assessmentData.contactPhone.trim().slice(0, 30),
      selectedService: assessmentData.selectedService.trim().slice(0, 120),
      userId: auth.currentUser?.uid || 'anonymous',
      createdAt: new Date().toISOString()
    };
    if (assessmentData.companyName !== undefined) payload.companyName = assessmentData.companyName.trim().slice(0, 120);
    if (assessmentData.entityType !== undefined) payload.entityType = assessmentData.entityType.trim().slice(0, 120);
    if (assessmentData.annualTurnover !== undefined) payload.annualTurnover = assessmentData.annualTurnover.trim().slice(0, 120);
    if (assessmentData.preferredCity !== undefined) payload.preferredCity = assessmentData.preferredCity.trim().slice(0, 120);
    if (assessmentData.notes !== undefined) payload.notes = assessmentData.notes.trim().slice(0, 2000);

    const docRef = await retryWithBackoff(() =>
      addDoc(collection(db, path), payload)
    );
    await confirmServerSync();
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// Get Inquiries (Admin Portal)
export async function getInquiries() {
  const path = 'inquiries';
  try {
    const { getDocs } = await import('firebase/firestore');
    const snapshot = await getDocs(collection(db, path));
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Array<{
      id: string;
      fullName: string;
      company?: string;
      email: string;
      phone: string;
      service: string;
      city?: string;
      message?: string;
      createdAt: string;
    }>;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// Get Scope Assessments (Admin Portal)
export async function getScopeAssessments() {
  const path = 'scopeAssessments';
  try {
    const { getDocs } = await import('firebase/firestore');
    const snapshot = await getDocs(collection(db, path));
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Array<{
      id: string;
      contactName: string;
      companyName?: string;
      contactEmail: string;
      contactPhone: string;
      selectedService: string;
      entityType?: string;
      annualTurnover?: string;
      preferredCity?: string;
      notes?: string;
      createdAt: string;
    }>;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ---------------------------------------------------------------------------
// Client Management System (Admin Workspace) data access
// ---------------------------------------------------------------------------

export interface ClientUserRecord {
  uid: string;
  name?: string;
  displayName?: string;
  email: string;
  phone?: string;
  company?: string;
  requirements?: string[];
  desiredService?: string;
  notes?: string;
  plan?: string;
  unlockedSoftware?: string[];
  onboardingComplete?: boolean;
  onboardingCompleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AccessRequestRecord {
  id: string;
  uid: string;
  email: string;
  softwareId: string;
  softwareName: string;
  status: 'pending' | 'approved' | 'rejected' | string;
  createdAt: string;
}

/** All registered client accounts (Admin Workspace → Clients). */
export async function getAllClientUsers(): Promise<ClientUserRecord[]> {
  const path = 'users';
  try {
    const { getDocs } = await import('firebase/firestore');
    const snapshot = await getDocs(collection(db, path));
    return snapshot.docs.map(d => ({
      uid: d.id,
      ...(d.data() as Omit<ClientUserRecord, 'uid'>)
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/** Software unlock requests (Admin Workspace → Access Requests). */
export async function getAccessRequests(): Promise<AccessRequestRecord[]> {
  const path = 'accessRequests';
  try {
    const { getDocs } = await import('firebase/firestore');
    const snapshot = await getDocs(collection(db, path));
    return snapshot.docs.map(d => ({
      id: d.id,
      ...(d.data() as Omit<AccessRequestRecord, 'id'>)
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/** Create a software unlock request with schema validation, retry, and server sync check. */
export async function createAccessRequest(requestData: {
  uid: string;
  email?: string;
  softwareId: string;
  softwareName: string;
}): Promise<string> {
  const path = 'accessRequests';
  try {
    const payload = {
      uid: requestData.uid.trim().slice(0, 128),
      email: (requestData.email ?? auth.currentUser?.email ?? '').trim().slice(0, 100),
      softwareId: requestData.softwareId.trim().slice(0, 120),
      softwareName: requestData.softwareName.trim().slice(0, 120),
      createdAt: new Date().toISOString(),
      status: 'pending' as const
    };
    const docRef = await retryWithBackoff(() => addDoc(collection(db, path), payload));
    await confirmServerSync();
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/**
 * Approve/reject a software access request and synchronize the client's
 * `unlockedSoftware` array when a corresponding `/users/{uid}` document exists.
 * Requires a verified signed-in admin (see firestore.rules).
 */
export async function updateAccessRequestStatus(
  requestId: string,
  status: 'approved' | 'rejected' | 'pending',
  entitlement?: { uid?: string; softwareId?: string }
): Promise<boolean> {
  const path = `accessRequests/${requestId}`;
  try {
    const { updateDoc, getDoc, arrayUnion, arrayRemove } = await import('firebase/firestore');
    const reviewedAt = new Date().toISOString();
    await retryWithBackoff(() =>
      updateDoc(doc(db, 'accessRequests', requestId), {
        status,
        reviewedAt
      })
    );

    if (entitlement?.uid && entitlement?.softwareId && (status === 'approved' || status === 'rejected')) {
      const userRef = doc(db, 'users', entitlement.uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        await retryWithBackoff(() =>
          updateDoc(userRef, {
            unlockedSoftware:
              status === 'approved'
                ? arrayUnion(entitlement.softwareId)
                : arrayRemove(entitlement.softwareId),
            updatedAt: reviewedAt
          })
        );
      }
    }

    await confirmServerSync();
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

function forwardSnapshotError(error: unknown, path: string, onError?: (err: unknown) => void) {
  try {
    handleFirestoreError(error, OperationType.LIST, path);
  } catch (structuredErr) {
    if (onError) {
      onError(structuredErr);
    } else {
      throw structuredErr;
    }
  }
}

/** Real-time subscription for client profiles (verified admin only). */
export function subscribeAllClientUsers(
  onData: (users: ClientUserRecord[], meta: SnapshotSyncMeta) => void,
  onError?: (err: unknown) => void
): () => void {
  const path = 'users';
  return onSnapshot(
    collection(db, path),
    { includeMetadataChanges: true },
    (snapshot) => {
      const users = snapshot.docs.map(d => ({
        uid: d.id,
        ...(d.data() as Omit<ClientUserRecord, 'uid'>)
      }));
      onData(users, {
        fromCache: snapshot.metadata.fromCache,
        hasPendingWrites: snapshot.metadata.hasPendingWrites
      });
    },
    (error) => forwardSnapshotError(error, path, onError)
  );
}

/** Real-time subscription for consultation inquiries (verified admin only). */
export function subscribeInquiries(
  onData: (inquiries: LeadInquiry[], meta: SnapshotSyncMeta) => void,
  onError?: (err: unknown) => void
): () => void {
  const path = 'inquiries';
  return onSnapshot(
    collection(db, path),
    { includeMetadataChanges: true },
    (snapshot) => {
      const items = snapshot.docs.map(d => ({
        id: d.id,
        ...(d.data() as Omit<LeadInquiry, 'id'>)
      }));
      onData(items, {
        fromCache: snapshot.metadata.fromCache,
        hasPendingWrites: snapshot.metadata.hasPendingWrites
      });
    },
    (error) => forwardSnapshotError(error, path, onError)
  );
}

/** Real-time subscription for scope assessments (verified admin only). */
export function subscribeScopeAssessments(
  onData: (assessments: ScopeAssessment[], meta: SnapshotSyncMeta) => void,
  onError?: (err: unknown) => void
): () => void {
  const path = 'scopeAssessments';
  return onSnapshot(
    collection(db, path),
    { includeMetadataChanges: true },
    (snapshot) => {
      const items = snapshot.docs.map(d => ({
        id: d.id,
        ...(d.data() as Omit<ScopeAssessment, 'id'>)
      }));
      onData(items, {
        fromCache: snapshot.metadata.fromCache,
        hasPendingWrites: snapshot.metadata.hasPendingWrites
      });
    },
    (error) => forwardSnapshotError(error, path, onError)
  );
}

/** Real-time subscription for software access requests (verified admin only). */
export function subscribeAccessRequests(
  onData: (requests: AccessRequestRecord[], meta: SnapshotSyncMeta) => void,
  onError?: (err: unknown) => void
): () => void {
  const path = 'accessRequests';
  return onSnapshot(
    collection(db, path),
    { includeMetadataChanges: true },
    (snapshot) => {
      const items = snapshot.docs.map(d => ({
        id: d.id,
        ...(d.data() as Omit<AccessRequestRecord, 'id'>)
      }));
      onData(items, {
        fromCache: snapshot.metadata.fromCache,
        hasPendingWrites: snapshot.metadata.hasPendingWrites
      });
    },
    (error) => forwardSnapshotError(error, path, onError)
  );
}
