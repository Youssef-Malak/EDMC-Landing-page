# تشغيل إشعارات التذكير (مرة واحدة)
1. في Command Prompt جوه الفولدر: `npm install`
2. `npx web-push generate-vapid-keys` وانسخ المفتاحين.
3. حط الـ Public Key في `config.js` في `vapid`.
4. Firebase ← Project settings ← Service accounts ← Generate new private key. **الملف ده سر: ما تحطوش جوه فولدر الموقع.**
5. Vercel ← المشروع ← Settings ← Environment Variables، ضيف:
   - `FIREBASE_SERVICE_ACCOUNT` = محتوى ملف الـ JSON كله
   - `VAPID_PUBLIC` و `VAPID_PRIVATE`
   - `CRON_SECRET` = كلمة سر طويلة من اختيارك
6. انشر `firestore.rules` تاني من Firebase Console.
7. `vercel --prod`
8. في cron-job.org اعمل job كل دقيقة على `https://موقعك.vercel.app/api/send` وضيف Header:
   `Authorization: Bearer كلمة_السر`
9. جرّب: فعّل تذكير مخصص بعد دقيقتين من دلوقتي، واقفل الموقع.

لو الـ cron وقف أكتر من ١٥ دقيقة، تنبيهات الفترة دي مش هتتبعت.
