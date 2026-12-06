# Security Specification & Payload-First Verification

## 1. Data Invariants
1. Public readers can ONLY read documents where `publishState == 'published'` (and for `research_items`, `isPrivate == false`, or for `portfolio_tombstones`, `active == true`). Drafts and private research files are strictly hidden from public reads and queries.
2. Only verified portfolio owners (`docziet@gmail.com` or `jambyte.app@gmail.com` with `email_verified == true`, or registered `/admins/$(uid)` document) can create, update, or delete portfolio projects, research items, certifications, profile overrides, insights, section entries, or tombstones.
3. Document IDs must match `^[a-zA-Z0-9_-]+$` and stay `<= 128` characters to block ID poisoning.
4. `authorUid`, `createdAt`, and polymorphic entry `kind` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
5. String fields, maps (`data`, `links`, `faithQuotes`, `sectionVisibility`, `emailjsConfig`), and bounded arrays (`technologies`, `gallery`, `objectives`, `tools`, `keyFindings`, `tags`, `verifiedMetrics`, `careerTracks`) enforce strict upper bounds to prevent resource exhaustion.
6. Visitor contact messages (`/contact_messages/{messageId}`) enforce strict PII isolation: anyone can `create` a validated inquiry (`status == 'new'`, empty `adminNotes`, `createdAt == request.time`, `updatedAt == request.time`), while `get`, `list`, `update` (`status`, `adminNotes`, `updatedAt` only), and `delete` are strictly restricted to verified admins.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated create on `/portfolio_projects/hack1`.
2. Unauthenticated list of drafts (`where('publishState', '==', 'draft')`) on `/portfolio_projects` or `/portfolio_entries`.
3. Non-admin verified user attempt to create `/admins/attacker_uid` with `role: 'admin'`.
4. Non-admin verified user attempt to update `/portfolio_profile/main` bio or sectionVisibility.
5. Public `get` on `/research_items/private_doc` where `isPrivate == true` even if `publishState == 'published'`.
6. Admin create on `/portfolio_entries/bad_id!@#` violating `isValidId()`.
7. Admin create on `/portfolio_projects/shadow` including undeclared ghost field `isVerified: true`.
8. Admin create on `/portfolio_entries/spoof_uid` with `authorUid != request.auth.uid`.
9. Admin create on `/portfolio_tombstones/fake_time` with client-forged `createdAt` not matching `request.time`.
10. Admin update on `/portfolio_entries/exp-1` attempting to mutate immutable `kind` or `createdAt`.
11. Unverified email admin token (`email_verified == false`) attempting to write `/ai_insights/draft1`.
12. Admin create on `/research_items/oversized` with `abstract.size() > 4000` or `/portfolio_entries/huge` with `order > 10000`.
13. Unauthenticated `get` or `list` on `/contact_messages` (PII isolation check).
14. Public `create` on `/contact_messages/msg1` with `status: 'replied'` or non-empty `adminNotes` or forged `createdAt`.

