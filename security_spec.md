# Security Specification — Yöresel Dijital Baskı 360°

## 1. Data Invariants
1. **Default Deny**: All unmatched Firestore paths are denied (`allow read, write: if false;`).
2. **Verified Identity**: Standard authenticated writes require `request.auth != null && request.auth.token.email_verified == true`.
3. **RBAC / Admin Bootstrapping**: Admin access is granted strictly to verified `alirizayoresel61@gmail.com` or verified users whose `/users/{uid}` document has `role == 'admin'`. Users can NEVER self-assign `role: 'admin'`, `b2bStatus: 'approved'`, or `discountRate > 0`.
4. **PII Isolation**: `/users/{userId}`, `/orders/{orderId}`, and `/quotes/{quoteId}` contain personal/business contact info. Blanket reads are forbidden; `get` and `list` evaluate `resource.data.ownerUid == request.auth.uid || isAdmin()` (or `userId == request.auth.uid || isAdmin()`).
5. **Catalog & Machine Integrity**: `/catalogProducts/{productId}`, `/machines/{machineId}`, and `/siteSettings/{settingId}` are readable for storefront rendering but writable exclusively by verified admins with strict schema, type, enum, and length checks.
6. **Temporal Integrity & Immutability**: `createdAt` and `updatedAt` must equal `request.time`; `uid`, `ownerUid`, `code`, and `createdAt` are immutable on updates.
7. **Terminal State Locking**: Orders with `status == 'completed'` or `status == 'cancelled'` cannot be modified by non-admins.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Admin Escalation on Create (`/users/{uid}`)**: `{ uid: attacker, role: 'admin', b2bStatus: 'approved', discountRate: 30, ... }` → DENIED.
2. **Role Tampering on Update (`/users/{uid}`)**: Customer updates own profile with `{ role: 'admin' }` → DENIED.
3. **Discount Tampering on Update (`/users/{uid}`)**: B2B user updates own `discountRate: 50` → DENIED.
4. **Shadow Field Injection (`/catalogProducts/{id}`)**: Admin/user injects ghost key `isPromoted: true` → DENIED by `keys().hasOnly(...)`.
5. **Unverified Admin Email Spoofing**: Token with `email == 'alirizayoresel61@gmail.com'` and `email_verified == false` → DENIED.
6. **Non-Admin Product Creation (`/catalogProducts/p-hack`)**: Customer tries to create a product → DENIED.
7. **Non-Admin Machine Deletion (`/machines/m-flatbed`)**: B2B user tries to delete a machine → DENIED.
8. **Cross-Tenant Order Read (`/orders/YDB-1048`)**: Customer A reads Customer B's order → DENIED.
9. **Order Owner Spoofing on Create (`/orders/YDB-9999`)**: User creates order with `ownerUid: victimUid` → DENIED.
10. **Order Stage Skipping by Customer (`/orders/{id}`)**: Customer updates `stage: 7` on own order → DENIED.
11. **Terminal Order Mutation**: Non-admin modifies order after `status == 'completed'` → DENIED.
12. **ID Poisoning & Oversized Payload**: Document ID with illegal chars (`../../admin`) or 5000-char string in `title` → DENIED by `isValidId()` and `.size()`.
