# Firestore Security Specification

## 1. Data Invariants
1. **Consultation Inquiries (`/inquiries/{inquiryId}`)**: The public website enquiry form is retired. Client-side creates are denied (admin-only) to prevent spam/quota abuse. Any admin-created inquiry must satisfy schema validation (`fullName`, `email`, `phone`, `service`), bounded lengths, valid document ID (`^[a-zA-Z0-9_\-]+$`), and no shadow/admin fields (`keys().hasOnly(...)`). Reading, updating, and deleting inquiries are restricted strictly to verified administrators (`isAdmin()`).
2. **Scope Assessments (`/scopeAssessments/{assessmentId}`)**: No public scope-assessment form is exposed. Client-side creates are denied (admin-only) to prevent spam/quota abuse. Admin-created assessments must satisfy schema (`contactName`, `contactEmail`, `contactPhone`, `selectedService`), valid ID, bounded lengths, and strict key allowlist. Read, update, and delete require `isAdmin()`.
3. **Client Profiles (`/users/{userId}`)**: Contains PII (`email`, `phone`, `company`). Read access is restricted to `isAdmin() || isOwner(userId)`. Create/update by owners enforces `uid == request.auth.uid`, validated fields, and strictly forbids client modification of entitlement fields (`plan`, `unlockedSoftware`). Deletes require `isAdmin()`.
4. **Access Requests (`/accessRequests/{requestId}`)**: Create requires authenticated user (`isSignedIn()`), `uid == request.auth.uid`, `status == 'pending'`, valid `softwareId`/`softwareName`, and valid document ID. Read is restricted to `isAdmin() || (isSignedIn() && resource.data.uid == request.auth.uid)`. Updates/deletes require `isAdmin()` and validated status values (`pending`, `approved`, `rejected`).
5. **CRM Metadata (`/crmMeta/{metaId}`)**: Strictly `isAdmin()` for read, create, update, delete, with valid document ID (`^[a-zA-Z0-9_\-]+$`) and schema validation (`status`, `priority`, bounded `tags`/`notes`, `updatedAt`).
6. **Connection Ping (`/test/{docId}`)**: Read-only `get` for `/test/connection` is restricted to verified admins (no unauthenticated public probe); all writes and queries denied.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. **Unauthenticated Inquiry Read**: Anonymous user attempts `getDocs(collection(db, 'inquiries'))` -> denied (`isAdmin()` false).
2. **Unauthenticated Inquiry Create (retired form spam)**: Anonymous visitor attempts to create `/inquiries/{id}` with a valid-looking payload -> denied (`isAdmin()` required on create).
3. **Shadow Field Injection on Inquiry**: Admin/client payload includes extra field `{ ...valid, isAdmin: true }` -> denied (`keys().hasOnly(...)`).
4. **Denial-of-Wallet Oversized Inquiry**: Create payload sends `message` with 5,000 characters -> denied (`message.size() <= 2000`).
5. **Path ID Poisoning**: Attacker writes `/inquiries/bad$id..with..chars` -> denied (`isValidId` false).
6. **Unverified Admin Spoof**: User with an allowlisted email but `email_verified: false` tries to read `/users` -> denied (`email_verified == true` required).
7. **Privilege Escalation on User Profile**: Authenticated user attempts to update `/users/{uid}` with `{ plan: 'Enterprise', unlockedSoftware: ['quickrooms'] }` -> denied (`affectedKeys().hasOnly(...)`).
8. **Cross-Tenant PII Read**: Authenticated user A tries to read `/users/{userB}` -> denied (`isOwner` and `isAdmin` both false).
9. **Access Request Identity Spoofing**: Authenticated user A submits `/accessRequests/{id}` with `{ uid: 'userB', status: 'pending', ... }` -> denied (`uid == request.auth.uid` false).
10. **Access Request State Shortcutting**: Authenticated user creates `/accessRequests/{id}` with `{ status: 'approved' }` or updates own request to `'approved'` -> denied (`status == 'pending'` on create, `isAdmin()` on update).
11. **Non-Admin CRM Read/Write**: Non-admin authenticated user attempts to read or write `/crmMeta/client__123` -> denied (`isAdmin()` false).
12. **Catch-All Collection Write**: Any user attempts to write `/system/config` or `/admins/fake` -> denied (`match /{document=**} { allow read, write: if false; }`).
