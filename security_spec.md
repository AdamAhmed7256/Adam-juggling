# Security Specification: Adam juggling

## 1. Data Invariants
1. User profile documents at `/users/{userId}` can only be read, created, or updated by the authenticated, email-verified user whose `request.auth.uid == userId` and `incoming().uid == request.auth.uid`.
2. Users cannot list `/users` (no global user scraping).
3. `createdAt` and `uid` on `/users/{userId}` are immutable after creation; `createdAt` must equal `request.time` on create, and `updatedAt` must equal `request.time` on both create and update.
4. Array fields on `/users/{userId}` (`unlockedSkills`, `masteredSkills`, `dailyHistory`, `completedMissionIds`) are strictly bounded in size (`<= 30`, `<= 30`, `<= 60`, `<= 10`) and verified for element type when non-empty.
5. Personal records at `/users/{userId}/records/{recordId}` require the parent `/users/{userId}` document to exist (Master Gate) and `ownerId == request.auth.uid`, with `throws` strictly bounded between `1` and `100000` and `balls` between `1` and `9`.
6. No unauthenticated access or shadow fields are permitted anywhere (`hasOnly` enforced on create and `affectedKeys().hasOnly()` on update).

## 2. Adversarial "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. Unauthenticated read/write to `/users/user_1`.
2. Unverified email (`email_verified: false`) attempting to create `/users/user_1`.
3. Identity spoofing: user `attacker` creating `/users/victim` or setting `uid: "victim"`.
4. Shadow field injection: creating `/users/user_1` with `{ ..., isAdmin: true }`.
5. Oversized `displayName` (> 80 chars) on `/users/user_1`.
6. Oversized array (`unlockedSkills.size() > 30`) on `/users/user_1`.
7. Client-forged `createdAt` timestamp not equal to `request.time`.
8. Mutating `uid` or `createdAt` on `/users/user_1` update.
9. Invalid `level` enum (`"godmode"`) on `/users/user_1`.
10. Listing `/users` collection as any signed-in user.
11. Creating `/users/user_1/records/rec_1` with invalid `recordId` (> 128 chars or special chars) or `ownerId != request.auth.uid`.
12. Creating `/users/user_1/records/rec_1` with negative `throws: -10` or impossible `balls: 99`.
