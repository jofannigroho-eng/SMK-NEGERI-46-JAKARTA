# SchoolServe Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Identity & Privilege Integrity**: Users cannot self-assign `ADMIN`, `KEPALA_SEKOLAH`, `PETUGAS_TU`, or `GURU` roles on registration; self-created `/users/{userId}` profiles are restricted to `SISWA` or `ALUMNI`, and staff/admin privileges are verified against `/admins/{uid}`, `/staff/{uid}`, or verified bootstrap admin email (`dcntk894@gmail.com` with `email_verified == true`).
2. **PII Isolation**: Contact details (`email`, `phone`, `nisn`, `nip`, `username`) live in `/users/{userId}/private/info`, readable and writable only by the profile owner or an admin.
3. **Request Ownership & Referential Integrity**: Every `/service_requests/{requestId}` must reference a valid existing `/service_catalog/{serviceId}` on creation, enforce `applicantUid == request.auth.uid`, begin in `SUBMITTED` status, and preserve `applicantUid` and `createdAt` immutably.
4. **Workflow & Terminal State Locking**: Non-admin staff updates cannot modify requests already in `COMPLETED` or `REJECTED` terminal states. Applicants can only update `NEEDS_REVISION` tickets to `UNDER_REVIEW` with `attachments`, `status`, `statusHistory`, and `updatedAt`.
5. **Append-Only Audit Trail**: `/audit_logs/{logId}` entries require `actorUid == request.auth.uid` and `createdAt == request.time`, and forbid all updates and deletes.
6. **Public QR Verification Without PII Exposure**: `/verification_public/{token}` permits single-document `get` by token without listing (`allow list: if false`), exposing only document verification metadata.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Privilege Escalation on Create (`/users/{uid}`)**: `{ "id": "u1", "name": "Attacker", "role": "ADMIN", "activeStatus": true }` -> `PERMISSION_DENIED`.
2. **Shadow Field Injection (`/service_requests/{id}`)**: Valid ticket payload plus `"isAdminVerified": true` -> `PERMISSION_DENIED`.
3. **Identity Spoofing (`/service_requests/{id}`)**: Valid ticket payload with `"applicantUid": "someone-else"` -> `PERMISSION_DENIED`.
4. **Orphaned Service Reference (`/service_requests/{id}`)**: `"serviceId": "non-existent-srv"` -> `PERMISSION_DENIED`.
5. **Status Shortcutting on Create (`/service_requests/{id}`)**: Creating ticket directly with `"status": "APPROVED"` -> `PERMISSION_DENIED`.
6. **Terminal State Tampering (`/service_requests/{id}`)**: Non-admin updating a `"COMPLETED"` ticket -> `PERMISSION_DENIED`.
7. **Timestamp Forgery (`/service_requests/{id}`)**: Setting `"createdAt"` or `"updatedAt"` to a client timestamp instead of `request.time` -> `PERMISSION_DENIED`.
8. **ID Poisoning (`/service_requests/{1500_char_id}`)**: Oversized or invalid-character document ID -> `PERMISSION_DENIED`.
9. **PII Cross-Read (`/users/{otherUid}/private/info`)**: Student reading another user's private PII doc -> `PERMISSION_DENIED`.
10. **Blanket Collection Scraping (`/service_requests`)**: Student listing all requests without `applicantUid == request.auth.uid` filter -> `PERMISSION_DENIED`.
11. **Audit Log Tampering (`/audit_logs/{id}`)**: Any user updating or deleting an existing audit log -> `PERMISSION_DENIED`.
12. **Unverified Email Write**: Authenticated token with `email_verified: false` attempting a write -> `PERMISSION_DENIED`.
