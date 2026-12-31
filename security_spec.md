# Monkey Crush Cloud Save — Security Specification

## 1. Data Invariants
1. Each save document lives at `/saves/{userId}` and belongs strictly to the authenticated, email-verified user whose `request.auth.uid == userId`.
2. No user can read, list, create, update, or delete another user's save document. Collection-wide `list` is explicitly denied.
3. `ownerId` and `createdAt` are immutable after creation; `ownerId` must equal `userId` and `request.auth.uid`.
4. `createdAt` (on create) and `updatedAt` (on create & update) must equal `request.time` (server timestamp).
5. All numeric counters (`schemaVersion`, `unlockedLevel`, `maxLevelSeen`, `coins`, `streak`, `totalStars`, `updatedAtMs`) are bounded non-negative integers within sane ranges so future expansions to 200–1,000+ levels work cleanly while preventing resource abuse.
6. Maps (`stars`, `best`, `claimedRewards`) are bounded to `<= 1000` keys; `boosters` and `preBoosters` accept only known keys with bounded integers; `unlockedPostcards` is bounded to `<= 50` entries with first-element type check when non-empty.
7. Shadow/extra fields are rejected on both `create` (`hasAll` + `hasOnly`) and `update` (`affectedKeys().hasOnly(...)`).
8. Document ID `userId` must pass `isValidId(userId)` (`^[a-zA-Z0-9_\-]+$`, `size <= 128`).

## 2. The "Dirty Dozen" Malicious Payloads (All Must Be Denied)
1. **Unauthenticated read/write** to `/saves/alice` with `request.auth == null`.
2. **Cross-user read** by `bob` on `/saves/alice`.
3. **Cross-user write** by `bob` setting `ownerId: "bob"` inside `/saves/alice`.
4. **Owner spoofing** by `alice` creating `/saves/alice` with `ownerId: "bob"`.
5. **Unverified email write** by `alice` with `email_verified: false`.
6. **Shadow field injection** on create/update adding `isAdmin: true`.
7. **Immutable field tampering** on update altering `ownerId` or `createdAt`.
8. **Forged timestamp** setting `createdAt` or `updatedAt` to a past client timestamp instead of `request.time`.
9. **ID poisoning** targeting `/saves/<1500-char-junk>`.
10. **Negative / poisoned counters** setting `coins: -9999` or `unlockedLevel: "100"` (wrong type).
11. **Oversized `lastSpinDate` / invalid format** setting `lastSpinDate: "2026-99-99-HACK"`.
12. **Collection scraping** issuing `list` on `/saves`.

## 3. Whole-Site Save Invariants (`/siteSaves/{userId}`)
1. Mirrors the same strict owner-only access (`isOwner(userId)` + `isValidId(userId)` + `allow list: if false`).
2. `ownerId` and `createdAt` are immutable after creation; `createdAt` (create) and `updatedAt` (create/update) must equal `request.time`.
3. `bananas` list is bounded to `<= 8` entries with first-element string/size check when non-empty.
4. Serialized JSON string fields (`parkourSaveJson`, `salonSlotsJson`, `salonLegacyJson`, `ch7WishesJson`, `ch7LetterJson`, `mcSaveJson`) are strictly size-bounded well beneath the 1 MiB Firestore document cap.
5. `mcSound` and `mcMusic` accept only `''`, `'0'`, or `'1'`.
6. Legacy `/saves/{userId}` remains active for backward compatibility with existing Monkey Crush saves.

