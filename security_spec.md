# Security Specification — Trabzon Baskı Merkezi E-Ticaret & 360° Portal

## 1. Data Invariants
1. **Default Deny**: All unmatched Firestore paths are denied (`allow read, write: if false;`).
2. **Verified Identity**: Standard authenticated writes require `request.auth != null && request.auth.token.email_verified == true`.
3. **RBAC / Admin Bootstrapping**: Admin access is granted strictly to verified `alirizayoresel61@gmail.com` or verified users whose `/users/{uid}` document has `role == 'admin'`. Users can NEVER self-assign `role: 'admin'`, `b2bStatus: 'approved'`, or `discountRate > 0`.
4. **PII Isolation**: `/users/{userId}`, `/orders/{orderId}`, and `/quotes/{quoteId}` contain personal/business contact info. Blanket reads are forbidden; `get` and `list` evaluate `resource.data.ownerUid == request.auth.uid || isAdmin()` (or `userId == request.auth.uid || isAdmin()`).
5. **Store Catalog & Settings Integrity**: `/catalogProducts`, `/storeCategories`, `/machines`, and `/siteSettings` are publicly readable for storefront rendering but writable exclusively by verified admins with strict `hasOnly`, type, enum, array-size, and string-length checks.
6. **Coupon Enumeration Guard**: `/coupons/{couponId}` permits exact-ID `get` lookup for checkout validation, while `list` and all writes are restricted strictly to verified admins.
7. **Review Moderation**: `/reviews/{reviewId}` exposes only `approved == true` documents to non-admins; authenticated verified users can create pending (`approved == false`, `verifiedPurchase == false`) reviews linked to their own UID; admins moderate and delete.
8. **Temporal Integrity & Immutability**: `createdAt` and `updatedAt` must equal `request.time`; `uid`, `ownerUid`, `code`, and `createdAt` are immutable on updates.
9. **Terminal State Locking**: Orders with `status == 'completed'` or `status == 'cancelled'` cannot be modified by non-admins.
