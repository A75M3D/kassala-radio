# رفع صور لوحة الإدارة بأمان

المشروع لا يرفع الصور مباشرة إلى Firebase Storage لأن Firebase يتطلب خطة Blaze لاستخدام Cloud Storage. بدلًا من ذلك يستخدم الموقع Cloudinary لملفات الصور، وCloudflare Worker صغيرًا لتوقيع الرفع بعد التحقق من Firebase ID Token.

## تدفق الرفع

1. يسجل المسؤول الدخول عبر Firebase Authentication.
2. يرسل المتصفح Firebase ID Token إلى Worker.
3. يتحقق Worker من توقيع التوكن والجمهور والمشروع والصلاحية.
4. ينشئ Worker توقيع Cloudinary قصير العمر ويعيد بيانات الرفع فقط.
5. يرفع المتصفح الصورة مباشرة إلى Cloudinary.
6. تحفظ لوحة الإدارة `secure_url` فقط داخل `programs/{programId}` أو `news/{newsId}` في Firestore.

لا يظهر `CLOUDINARY_API_SECRET` في المتصفح أو مستودع GitHub.

يقبل Worker فقط Firebase ID Token يحتوي على custom claim باسم `admin` وقيمته `true`. يجب ضبط هذا الـ claim لحساب الإدارة من بيئة موثوقة عبر Firebase Admin SDK، ثم تسجيل خروج المسؤول ودخوله مجددًا حتى يصدر Firebase توكنًا جديدًا. هذا يمنع أي مستخدم مسجل عادي من طلب توقيعات رفع.

## إعداد Cloudinary

أنشئ حساب Cloudinary، ثم خذ `cloud name` و`API key` و`API secret` من لوحة الحساب. لا تضع `API secret` في `.env` الخاص بالواجهة.

## إعداد Worker

انشر `workers/image-signer.js` على Cloudflare Workers، واضبط المتغيرات السرية التالية:

- `FIREBASE_PROJECT_ID`: معرف مشروع Firebase.
- `CLOUDINARY_CLOUD_NAME`: اسم Cloudinary.
- `CLOUDINARY_API_KEY`: مفتاح Cloudinary العام.
- `CLOUDINARY_API_SECRET`: السر، ويُضاف كـ Worker Secret.
- `ALLOWED_ORIGIN`: رابط الموقع النهائي، مثل `https://a75m3d.github.io`.

يجب أن يكون مسار Worker النهائي متاحًا مثل `https://kassala-image-signer.example.workers.dev`.

## إعداد GitHub Pages

أضف متغير البناء التالي إلى إعدادات GitHub Actions أو ملف البيئة المستخدم في البناء:

```text
VITE_IMAGE_SIGNER_URL=https://kassala-image-signer.example.workers.dev
```

بعدها يعاد نشر الموقع. لا تضع مفاتيح Cloudinary السرية في GitHub Pages أو الواجهة.

## القيود الأمنية المطبقة

- الرفع يتطلب Firebase ID Token صالحًا.
- الرفع يتطلب أيضًا custom claim باسم `admin=true`.
- Worker يقبل فقط `programs` و`news`.
- معرف المستند يقتصر على أحرف وأرقام و`_` و`-`.
- الصور المسموحة: JPG وPNG وWebP وGIF.
- الحد الأقصى للصورة: 5 ميجابايت.
- التوقيع يُنشأ في Worker وليس في المتصفح.
- Firestore يحتفظ بالرابط فقط، وليس Base64 أو محتوى الصورة.
