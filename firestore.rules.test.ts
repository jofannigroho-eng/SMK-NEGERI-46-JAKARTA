/**
 * Phase 0 TDD Security Rules Verification Specification for SchoolServe.
 * Intended for execution with @firebase/rules-unit-testing against Firestore Emulator.
 */

export const DIRTY_DOZEN_EXPECTATIONS = [
  { name: '1. Privilege escalation role=ADMIN on /users create', expected: 'PERMISSION_DENIED' },
  { name: '2. Shadow field injection on /service_requests create', expected: 'PERMISSION_DENIED' },
  { name: '3. Identity spoofing applicantUid != auth.uid', expected: 'PERMISSION_DENIED' },
  { name: '4. Orphaned serviceId reference on /service_requests create', expected: 'PERMISSION_DENIED' },
  { name: '5. Status shortcutting status=APPROVED on create', expected: 'PERMISSION_DENIED' },
  { name: '6. Terminal state tampering on COMPLETED ticket by non-admin', expected: 'PERMISSION_DENIED' },
  { name: '7. Client timestamp forgery on createdAt/updatedAt', expected: 'PERMISSION_DENIED' },
  { name: '8. Oversized/invalid document ID poisoning', expected: 'PERMISSION_DENIED' },
  { name: '9. Cross-user PII read on /users/{other}/private/info', expected: 'PERMISSION_DENIED' },
  { name: '10. Unscoped list query on /service_requests by student', expected: 'PERMISSION_DENIED' },
  { name: '11. Update or delete on immutable /audit_logs', expected: 'PERMISSION_DENIED' },
  { name: '12. Write attempt with email_verified == false', expected: 'PERMISSION_DENIED' },
] as const;
