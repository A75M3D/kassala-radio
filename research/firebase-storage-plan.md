# Firebase Storage plan check

- Firebase FAQ: https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024
  - Cloud Storage for Firebase requires the pay-as-you-go Blaze plan.
  - Spark projects do not have access to Cloud Storage buckets and bucket API calls can return 402 or 403.
  - Blaze retains no-cost usage quotas, but requires a linked billing account.

- Firebase Web Storage guide: https://firebase.google.com/docs/storage/web/start
  - The official web setup requires a Firebase project on the Blaze plan before creating/using a default Storage bucket.

- Firebase Storage security rules: https://firebase.google.com/docs/storage/security/rules-conditions
  - Storage rules can use Firebase Authentication and request.auth claims to protect uploads.
  - Rules can validate request.resource metadata such as contentType and size.

Decision for Spark: use Cloudinary signed uploads with a Cloudflare Worker. The Worker verifies the Firebase ID Token and holds the Cloudinary API secret. The browser receives a short-lived signature, uploads directly to Cloudinary, and Firestore stores only the returned secure URL.
