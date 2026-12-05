import {
  LeadInquiry,
  ScopeAssessment,
  UnifiedRecord,
  CrmMeta,
  LeadStatus,
  Priority,
  LEAD_STATUSES,
  PRIORITIES,
  defaultCrmMeta,
  assessmentEntityType,
  assessmentTurnover
} from '../types/admin';
import {
  db,
  confirmServerSync,
  handleFirestoreError,
  OperationType,
  type ClientUserRecord,
  type AccessRequestRecord
} from './firebase';
import { retryWithBackoff } from './resilience';

/**
 * CRM engine for the Admin Workspace.
 *
 * 1. `buildUnifiedRecords` flattens the four Firestore collections into
 *    one row shape the table / pipeline board / drawer all render.
 * 2. The meta store persists pipeline status, priority, tags, notes and
 *    follow-ups. LocalStorage is the instant layer; when a verified admin
 *    is signed in, bidirectional reconciliation syncs `localStorage` and
 *    Firestore `crmMeta` in real time via `onSnapshot` + `waitForPendingWrites`.
 */

const LOCAL_META_KEY = 'jas-crm-meta-v1';
const DEMO_META_KEY = 'jas-crm-meta-demo-v1';

// ---------------------------------------------------------------------------
// Record building
// ---------------------------------------------------------------------------

export function buildUnifiedRecords(input: {
  users: ClientUserRecord[];
  inquiries: LeadInquiry[];
  assessments: ScopeAssessment[];
  accessRequests: AccessRequestRecord[];
}): UnifiedRecord[] {
  const records: UnifiedRecord[] = [];

  for (const u of input.users) {
    const name = u.name || u.displayName || 'Unnamed Client';
    records.push({
      key: `client:${u.uid}`,
      source: 'client',
      id: u.uid,
      name,
      company: u.company || '—',
      email: u.email || '',
      phone: u.phone || '',
      service: u.desiredService || (u.requirements?.[0] ?? 'Client Account'),
      city: '',
      createdAt: u.createdAt || '',
      plan: u.plan || 'Standard',
      unlockedSoftware: u.unlockedSoftware || [],
      onboardingComplete: !!(u.onboardingComplete ?? u.onboardingCompleted),
      clientUid: u.uid,
      message: u.notes,
      details: [
        { label: 'Plan', value: u.plan || 'Standard' },
        { label: 'Onboarding', value: (u.onboardingComplete ?? u.onboardingCompleted) ? 'Complete' : 'Incomplete' },
        { label: 'Software Unlocked', value: (u.unlockedSoftware || []).join(', ') || 'None' },
        { label: 'Requirements', value: (u.requirements || []).join(' · ') || '—' }
      ]
    });
  }

  for (const i of input.inquiries) {
    records.push({
      key: `inquiry:${i.id}`,
      source: 'inquiry',
      id: i.id,
      name: i.fullName || 'Anonymous Lead',
      company: i.company || '—',
      email: i.email || '',
      phone: i.phone || '',
      service: i.service || 'General Consultation',
      city: i.city || '',
      createdAt: i.createdAt || '',
      message: i.message,
      details: [
        { label: 'Company / Stage', value: i.company || '—' },
        { label: 'City', value: i.city || '—' }
      ]
    });
  }

  for (const a of input.assessments) {
    records.push({
      key: `assessment:${a.id}`,
      source: 'assessment',
      id: a.id,
      name: a.contactName || 'Assessment Contact',
      company: a.companyName || '—',
      email: a.contactEmail || '',
      phone: a.contactPhone || '',
      service: a.selectedService || 'Scope Assessment',
      city: a.preferredCity || '',
      createdAt: a.createdAt || '',
      message: a.notes,
      details: [
        { label: 'Entity Type', value: assessmentEntityType(a) },
        { label: 'Annual Turnover', value: assessmentTurnover(a) },
        { label: 'GST States', value: a.gstStateCount ? String(a.gstStateCount) : '—' },
        { label: 'Employees', value: a.employeeCount ? String(a.employeeCount) : '—' },
        { label: 'Preferred City', value: a.preferredCity || '—' }
      ]
    });
  }

  const userByUid = new Map(input.users.map(u => [u.uid, u]));
  for (const r of input.accessRequests) {
    const owner = userByUid.get(r.uid);
    records.push({
      key: `access:${r.id}`,
      source: 'access',
      id: r.id,
      name: owner?.name || owner?.displayName || r.email || 'Software Request',
      company: owner?.company || '—',
      email: r.email || owner?.email || '',
      phone: owner?.phone || '',
      service: `Unlock: ${r.softwareName}`,
      city: '',
      createdAt: r.createdAt || '',
      requestStatus: r.status || 'pending',
      softwareId: r.softwareId,
      softwareName: r.softwareName,
      clientUid: r.uid,
      details: [
        { label: 'Software', value: r.softwareName },
        { label: 'Software ID', value: r.softwareId },
        { label: 'Request Status', value: r.status || 'pending' }
      ]
    });
  }

  return records.sort(
    (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
  );
}

/** Sensible starting status before any meta exists. */
export function defaultStatusFor(record: UnifiedRecord): LeadStatus {
  if (record.source === 'client') return 'onboarded';
  return 'new';
}

// ---------------------------------------------------------------------------
// Meta store (local-first, cloud-synced when signed in)
// ---------------------------------------------------------------------------

export type MetaMap = Record<string, CrmMeta>;

function readLocal(storageKey: string): MetaMap {
  try {
    const raw = window.localStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as MetaMap) : {};
  } catch {
    return {};
  }
}

function writeLocal(storageKey: string, map: MetaMap): void {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(map));
  } catch {
    // Storage full / private mode — CRM still works for the session.
  }
}

export interface MetaSyncState {
  syncedToCloud: boolean;
  pendingWrites: boolean;
}

export interface MetaStore {
  load: () => Promise<MetaMap>;
  save: (key: string, meta: CrmMeta) => Promise<boolean>; // true if confirmed synced to cloud
  syncLocalToCloud: () => Promise<boolean>;
  subscribe: (
    onUpdate: (map: MetaMap, state: MetaSyncState) => void,
    onError?: (err: unknown) => void
  ) => () => void;
  syncedToCloud: boolean;
}

function toMetaDocId(key: string): string {
  return key.replace(/[^a-zA-Z0-9_-]/g, '__').slice(0, 128);
}

function normalizeStatus(status: unknown): LeadStatus {
  return LEAD_STATUSES.includes(status as LeadStatus) ? (status as LeadStatus) : 'new';
}

function normalizePriority(priority: unknown): Priority {
  return PRIORITIES.includes(priority as Priority) ? (priority as Priority) : 'medium';
}

function serializeMetaForCloud(key: string, meta: CrmMeta) {
  const payload: Record<string, unknown> = {
    recordKey: key.slice(0, 160),
    status: normalizeStatus(meta.status),
    priority: normalizePriority(meta.priority),
    tags: Array.isArray(meta.tags) ? meta.tags.slice(0, 50).map(t => String(t).slice(0, 80)) : [],
    notes: Array.isArray(meta.notes)
      ? meta.notes.slice(0, 200).map((n, idx) => ({
          id: String(n?.id || `note-${idx}`).slice(0, 64),
          text: String(n?.text || '').slice(0, 1000),
          author: String(n?.author || 'Admin').slice(0, 100),
          createdAt: String(n?.createdAt || new Date().toISOString()).slice(0, 40)
        }))
      : [],
    updatedAt: (meta.updatedAt || new Date().toISOString()).slice(0, 40)
  };
  if (typeof meta.owner === 'string') payload.owner = meta.owner.slice(0, 100);
  if (typeof meta.followUpDate === 'string') payload.followUpDate = meta.followUpDate.slice(0, 20);
  if (typeof meta.lastContactedAt === 'string') payload.lastContactedAt = meta.lastContactedAt.slice(0, 40);
  return payload;
}

/**
 * Bidirectional timestamp-based reconciliation between browser `localStorage`
 * and Firestore `crmMeta`. Cloud wins on ties or newer `updatedAt`; local-only
 * or strictly newer local edits are queued to push back to Firestore so no
 * offline/transiently failed CRM update is left stranded.
 */
export function reconcileMetaMaps(
  local: MetaMap,
  cloud: MetaMap
): { merged: MetaMap; toPushToCloud: Array<{ key: string; meta: CrmMeta }> } {
  const merged: MetaMap = {};
  const toPushToCloud: Array<{ key: string; meta: CrmMeta }> = [];
  const allKeys = new Set([...Object.keys(local), ...Object.keys(cloud)]);

  for (const key of allKeys) {
    const localMeta = local[key];
    const cloudMeta = cloud[key];

    if (cloudMeta && !localMeta) {
      merged[key] = cloudMeta;
    } else if (localMeta && !cloudMeta) {
      merged[key] = localMeta;
      toPushToCloud.push({ key, meta: localMeta });
    } else if (cloudMeta && localMeta) {
      const cloudTs = cloudMeta.updatedAt || '';
      const localTs = localMeta.updatedAt || '';
      if (cloudTs >= localTs) {
        merged[key] = cloudMeta;
      } else {
        merged[key] = localMeta;
        toPushToCloud.push({ key, meta: localMeta });
      }
    }
  }

  return { merged, toPushToCloud };
}

export function createMetaStore(isSignedIn: boolean, demoMode: boolean): MetaStore {
  const storageKey = demoMode ? DEMO_META_KEY : LOCAL_META_KEY;

  let cloudAvailable = false;
  const pushingKeys = new Set<string>();

  const pushEntries = async (entries: Array<{ key: string; meta: CrmMeta }>): Promise<boolean> => {
    if (entries.length === 0) return true;
    const { doc, setDoc } = await import('firebase/firestore');
    const results = await Promise.allSettled(
      entries.map(async ({ key, meta }) => {
        if (pushingKeys.has(key)) return;
        pushingKeys.add(key);
        try {
          await retryWithBackoff(() =>
            setDoc(doc(db, 'crmMeta', toMetaDocId(key)), serializeMetaForCloud(key, meta))
          );
        } finally {
          pushingKeys.delete(key);
        }
      })
    );
    const allSaved = results.every(r => r.status === 'fulfilled');
    const serverConfirmed = await confirmServerSync();
    return allSaved && serverConfirmed;
  };

  const extractCloudMap = (docs: Array<{ id: string; data: () => unknown }>): MetaMap => {
    const cloudMap: MetaMap = {};
    for (const docSnap of docs) {
      const cloud = docSnap.data() as CrmMeta & { recordKey?: string };
      const key = cloud.recordKey || docSnap.id.replace(/__/g, ':');
      cloudMap[key] = cloud;
    }
    return cloudMap;
  };

  return {
    get syncedToCloud() { return cloudAvailable; },

    load: async () => {
      const local = readLocal(storageKey);
      if (!isSignedIn || demoMode) return local;
      try {
        const { getDocs, collection } = await import('firebase/firestore');
        const snap = await getDocs(collection(db, 'crmMeta'));
        const cloudMap = extractCloudMap(snap.docs);
        const { merged, toPushToCloud } = reconcileMetaMaps(local, cloudMap);
        writeLocal(storageKey, merged);

        const pushedOk = await pushEntries(toPushToCloud);
        const serverSynced = !snap.metadata.fromCache && pushedOk;
        cloudAvailable = serverSynced || (toPushToCloud.length === 0 && typeof navigator !== 'undefined' && navigator.onLine);
        return merged;
      } catch (err) {
        cloudAvailable = false;
        console.error('CRM cloud meta load failed (falling back to local storage):', err);
        return local;
      }
    },

    save: async (key, meta) => {
      const map = readLocal(storageKey);
      map[key] = meta;
      writeLocal(storageKey, map);

      if (!isSignedIn || demoMode) return false;
      try {
        const { doc, setDoc } = await import('firebase/firestore');
        await retryWithBackoff(() =>
          setDoc(doc(db, 'crmMeta', toMetaDocId(key)), serializeMetaForCloud(key, meta))
        );
        const serverConfirmed = await confirmServerSync();
        cloudAvailable = serverConfirmed;
        return serverConfirmed;
      } catch (err) {
        cloudAvailable = false;
        console.error('CRM cloud meta save failed:', err);
        return false;
      }
    },

    syncLocalToCloud: async () => {
      if (!isSignedIn || demoMode) return false;
      try {
        const local = readLocal(storageKey);
        const { getDocsFromServer, collection } = await import('firebase/firestore');
        const snap = await getDocsFromServer(collection(db, 'crmMeta'));
        const cloudMap = extractCloudMap(snap.docs);
        const { merged, toPushToCloud } = reconcileMetaMaps(local, cloudMap);
        writeLocal(storageKey, merged);
        const pushedOk = await pushEntries(toPushToCloud);
        cloudAvailable = pushedOk;
        return pushedOk;
      } catch (err) {
        cloudAvailable = false;
        console.error('CRM cloud reconciliation failed:', err);
        return false;
      }
    },

    subscribe: (onUpdate, onError) => {
      if (!isSignedIn || demoMode) {
        onUpdate(readLocal(storageKey), { syncedToCloud: false, pendingWrites: false });
        return () => {};
      }

      let active = true;
      let unsubscribe: (() => void) | null = null;

      void import('firebase/firestore').then(({ collection, onSnapshot }) => {
        if (!active) return;
        unsubscribe = onSnapshot(
          collection(db, 'crmMeta'),
          { includeMetadataChanges: true },
          (snap) => {
            if (!active) return;
            const local = readLocal(storageKey);
            const cloudMap = extractCloudMap(snap.docs);
            const { merged, toPushToCloud } = reconcileMetaMaps(local, cloudMap);
            writeLocal(storageKey, merged);

            const synced = !snap.metadata.fromCache && !snap.metadata.hasPendingWrites;
            cloudAvailable = synced;
            onUpdate(merged, {
              syncedToCloud: synced,
              pendingWrites: snap.metadata.hasPendingWrites
            });

            if (toPushToCloud.length > 0 && !snap.metadata.fromCache) {
              void pushEntries(toPushToCloud).then((ok) => {
                if (active && ok) {
                  cloudAvailable = true;
                }
              });
            }
          },
          (error) => {
            cloudAvailable = false;
            try {
              handleFirestoreError(error, OperationType.LIST, 'crmMeta');
            } catch (structuredErr) {
              if (onError) onError(structuredErr);
            }
          }
        );
      });

      return () => {
        active = false;
        if (unsubscribe) unsubscribe();
      };
    }
  };
}

export function getMeta(map: MetaMap, record: UnifiedRecord): CrmMeta {
  return map[record.key] ?? defaultCrmMeta(defaultStatusFor(record));
}

// ---------------------------------------------------------------------------
// Presentation helpers
// ---------------------------------------------------------------------------

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0]!.toUpperCase())
    .join('') || '?';
}

export function relativeTime(iso?: string): string {
  if (!iso) return '—';
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '—';
  const diffMs = Date.now() - then;
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export type FollowUpState = 'none' | 'overdue' | 'today' | 'upcoming';

export function followUpState(meta: CrmMeta): FollowUpState {
  if (!meta.followUpDate) return 'none';
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  if (meta.followUpDate < todayStr) return 'overdue';
  if (meta.followUpDate === todayStr) return 'today';
  return 'upcoming';
}

export function formatDateIN(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? '—'
    : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function whatsappLink(record: UnifiedRecord): string {
  const first = record.name.split(/\s+/)[0] || 'there';
  const text = encodeURIComponent(
    `Hi ${first}, this is Jha Accounting Solutions regarding your enquiry about ${record.service}. How can we help you today?`
  );
  const digits = record.phone.replace(/\D/g, '');
  const target = digits.length >= 10 ? digits : '918882860226';
  return `https://wa.me/${target}?text=${text}`;
}

export function exportRecordsCSV(records: UnifiedRecord[], metaMap: MetaMap, filename: string): void {
  const headers = ['Name', 'Company', 'Email', 'Phone', 'Service', 'City', 'Source', 'Status', 'Priority', 'Tags', 'Follow-up', 'Created'];
  const rows = records.map(r => {
    const m = getMeta(metaMap, r);
    return [
      r.name, r.company, r.email, r.phone, r.service, r.city, r.source,
      m.status, m.priority, m.tags.join(' | '), m.followUpDate || '', r.createdAt
    ];
  });
  const csv = [headers.join(','), ...rows.map(row => row.map(v => `"${String(v ?? '').replace(/^[\t\r\n ]*[=+@-]/, match => "'" + match).replace(/"/g, '""')}"`).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
