// Verification test harness specification for the 12 Dirty Dozen payloads against firestore.rules.
// Intended for @firebase/rules-unit-testing when running the Firebase Emulator Suite.

export const DIRTY_DOZEN_CASES = [
  { name: "1. Unauthenticated project write", expected: "PERMISSION_DENIED" },
  { name: "2. Unauthenticated list of draft projects or entries", expected: "PERMISSION_DENIED" },
  { name: "3. Non-admin self-registration in /admins", expected: "PERMISSION_DENIED" },
  { name: "4. Non-admin update to /portfolio_profile/main", expected: "PERMISSION_DENIED" },
  { name: "5. Public read of private research item", expected: "PERMISSION_DENIED" },
  { name: "6. Invalid characters in document ID", expected: "PERMISSION_DENIED" },
  { name: "7. Shadow field injection on create", expected: "PERMISSION_DENIED" },
  { name: "8. Spoofed authorUid mismatch", expected: "PERMISSION_DENIED" },
  { name: "9. Forged client timestamp on create", expected: "PERMISSION_DENIED" },
  { name: "10. Mutation of immutable kind or createdAt on update", expected: "PERMISSION_DENIED" },
  { name: "11. Unverified email write attempt", expected: "PERMISSION_DENIED" },
  { name: "12. Oversized abstract or out-of-range entry order", expected: "PERMISSION_DENIED" },
  { name: "13. Unauthenticated read/list on /contact_messages PII", expected: "PERMISSION_DENIED" },
  { name: "14. Public /contact_messages create with non-new status or adminNotes", expected: "PERMISSION_DENIED" },
] as const;
