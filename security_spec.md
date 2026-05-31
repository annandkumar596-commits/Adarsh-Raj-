# Security Specifications & Hardening Spec (सुरक्षा विशिष्टताएँ)

This specification maps our Security Invariants, the "Dirty Dozen" Exploit Payloads, and rule-side enforcement plans for the **भारतीय कैलेंडर और पंचांग** app.

## 1. Data Invariants
1. **User Profiling Isolation**: Users can only read, create, or update their OWN profile matching their Firebase Authentication UUID (`request.auth.uid == userId`). No user is ever permitted to view or search another user's personal details.
2. **Birth Detail Validation**: Profile updates must strictly only allow configuring correct astrological details (Rashi, Birth Date matching format, Birth Time, Gender).
3. **Kundlis Ownership**: Saved matchmaking profiles belong exclusively to the user slot who saved them. A user cannot insert saved Kundlis into another user's collection.
4. **No Privilege Escalation**: No user can set arbitrary administrative parameters on their collection.

## 2. The "Dirty Dozen" Payloads
These payloads attempt to exploit access gaps, but must be safely rejected with `PERMISSION_DENIED`:

1. **Spoofed Read (Unauthenticated request)**: Fetching profile `users/user_123` with `request.auth = null`.
2. **Identity Spoofing Write**: User `auth.uid = 'hacker_123'` attempting to write to `users/victim_789`.
3. **Ghost Field Poisoning**: Inserting administrative keys `isAdmin: true` or `role: 'lord_of_time'` into the user profile.
4. **Privileged Verification Bypass**: Spoofing email verifications using non-verified emails.
5. **Blanket Collection Scraping**: Performing a query on `/users` collection without filtering by specific document ID or owner.
6. **Malicious ID Injection**: Creating a document with ID holding junk Unicode (>1.5KB) in `users/{userId}/saved_kundlis/{matchId}` triggering OOM.
7. **Negative Matching Score**: Saving Kundli with match score `-40` or `125` (invalid boundary limits).
8. **Malicious Binary payload**: Injecting large file paths or binary strings in `matchReport` bypassing content checkers.
9. **Creation Timestamp Spoofing**: Overriding `createdAt` field on update with client-controlled stale timestamps instead of `request.time`.
10. **Orphaned Kundli matching**: Creating saved Kundlis under a non-existent parent user ID.
11. **Immortals Mutation**: Writing an update that changes the rigid `userId` identifier in saved Kundli data.
12. **Tampered Birth Time**: Storing invalid times (e.g. `27:85`) as a numeric timestamp or invalid string pattern in user profiles.

## 3. Test Runner (Rules Verification Structure)
The rules are validated through `firestore.rules`.
All standard actions verify:
- Auth validation: `request.auth != null`
- Identity verification: `request.auth.uid == userId`
- Integrity validation: strict `affectedKeys` and schema checks in `isValidUserProfile()` and `isValidKundli()`.
