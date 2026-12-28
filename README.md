# موقع كنيسة الإخوة بدير الملاك

## ربط Firebase
1. ادخل console.firebase.google.com واعمل مشروع **جديد** (مش مشروع الحضور).
2. Authentication ← Sign-in method ← فعّل Email/Password.
3. Firestore Database ← Create database (Production mode).
4. تبويب Rules ← الصق محتوى `firestore.rules` ← Publish.
5. Project settings ← Your apps ← Web (</>) ← انسخ البيانات في `config.js`.

## أول أدمن
1. Authentication ← Users ← Add user (إيميلك وكلمة سر).
2. انسخ الـ User UID.
3. Firestore ← Start collection اسمها `users` ← Document ID = الـ UID.
4. ضيف حقلين (string): `name` = اسمك، `role` = `admin`.

## الرفع على Vercel
1. فك الضغط، وافتح Command Prompt جوه الفولدر.
2. اكتب `npm i -g vercel`
3. اكتب `vercel` وامشي مع الأسئلة (Enter للافتراضي).
4. للنشر النهائي `vercel --prod`

## الصور واللينكات
حط الصور في فولدر `photos` واكتب مسارها في `config.js`.
