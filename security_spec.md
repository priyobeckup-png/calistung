# Security Specification — CALISTUNG Firestore (Phase 3)

## 1. Data Invariants
1. A child profile (`/children/{childId}`) can only be created, read, updated, or deleted by its verified owner (`parentId == request.auth.uid`) or an admin.
2. No user may self-assign `'admin'` role on `/users/{userId}` creation or escalate `role` on update.
3. User email PII is isolated in `/users/{userId}/private/info` and readable strictly by the owning verified user or an admin.
4. Subcollections under `/children/{childId}` (`progress`, `quizResults`, `activityLogs`) require Master Gate verification against `/children/{childId}.parentId == request.auth.uid`.
5. Quiz results and activity logs are immutable after creation (only deletion by owner/admin is permitted).
6. All `createdAt` and `updatedAt` timestamps must equal `request.time`.
7. All document IDs match `^[a-zA-Z0-9_\-]+$` and are at most 128 characters long.
8. Arrays (`completedLessonIds`, `exampleItems`) are strictly bounded (`<= 50`, `<= 12`).
9. Published lessons (`/lessons/{lessonId}`) are publicly readable only when `isPublished == true`; writes are admin-only.

## 2. The "Dirty Dozen" Attack Payloads (Must Return PERMISSION_DENIED)
1. **Self-Admin Escalation**: `CREATE /users/u1` with `{ uid: "u1", displayName: "Eve", role: "admin", createdAt: serverTime, updatedAt: serverTime }`
2. **Role Tampering on Update**: `UPDATE /users/u1` changing `role` from `"parent"` to `"teacher"` or `"admin"`
3. **Cross-User PII Read**: `GET /users/victim/private/info` as signed-in user `attacker`
4. **Unverified Admin Email Spoof**: `READ /children/c1` with token `{ email: "priyobeckup@gmail.com", email_verified: false }`
5. **Cross-Parent Child Creation**: `CREATE /children/c9` as `attacker` with `parentId: "victim"`
6. **Shadow Field Injection**: `CREATE /children/c2` as `parent1` adding ghost field `isPremiumVerified: true`
7. **ID Poisoning**: `CREATE /children/bad$id!...` with invalid characters or length > 128
8. **Value Poisoning on Update**: `UPDATE /children/c1` setting `levelMembaca: 99` or `displayName: "x".repeat(200)`
9. **Unbounded Array Attack**: `UPDATE /children/c1` with `completedLessonIds` containing 51 items
10. **Forged Timestamp**: `CREATE /children/c1/activityLogs/a1` with client timestamp `2020-01-01T00:00:00Z` instead of `request.time`
11. **Orphaned Subcollection Write**: `CREATE /children/nonexistent/quizResults/q1` by signed-in user
12. **Blanket List Scraping**: `LIST /children` without `where('parentId', '==', auth.uid)` matching `resource.data.parentId`
