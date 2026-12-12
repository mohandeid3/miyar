# دليل رفع منصة معيار (Miyar) إلى الإنتاج (Production)

المشروع جاهز الآن بالكامل للرفع على بيئة الإنتاج (`Next.js 16`).

---

## 1. متغيرات البيئة المطلوبة (Environment Variables)
انسخ ملف `.env.example` إلى `.env.local` (أو أضف المتغيرات في لوحة الاستضافة):

```env
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
ADMIN_PASSWORD=كلمة_مرور_قوية_للوحة_التحكم
PORT=3000
```

---

## 2. ملاحظة مهمة جداً قبل اختيار الاستضافة
المنصة تحفظ حالياً:
- البيانات في `data/db.json`
- الملفات المرفوعة (صور وفيديوهات المستخدمين) في `public/uploads/`

لذلك **أفضل استضافة مباشرة الآن** هي أي استضافة تدعم **Persistent Disk (قرص تخزين دائم)** مثل:
- **VPS (Ubuntu + Node.js 20+ + PM2 + Nginx)** — الخيار الأسرع والأرخص والأكثر استقراراً.
- **Railway** أو **Render** (مع تفعيل Persistent Volume لمجلدي `data/` و `public/uploads/`).

*(ملاحظة: استضافات Serverless مثل Vercel لا تحفظ التعديلات على الملفات المحلية `db.json` و `public/uploads/` بعد إعادة التشغيل؛ إذا أردت الرفع على Vercel لاحقاً، سنحتاج فقط ربط قاعدة بيانات سحابية مثل Supabase/PostgreSQL).*

---

## 3. خطوات الرفع على سيرفر VPS (Ubuntu)

```bash
# 1. تثبيت الحزم
npm ci

# 2. بناء نسخة الإنتاج
npm run build

# 3. التشغيل الدائم باستخدام PM2
npm install -g pm2
pm2 start npm --name "miyar" -- start
pm2 save
pm2 startup
```

ثم اربط الدومين بـ **Nginx** على المنفذ `3000` وفعّل شهادة SSL مجانية عبر `certbot`.

---

## 4. فحوصات ما قبل الرفع (تم التحقق منها)
- `npx tsc --noEmit` — بدون أخطاء.
- `npm run lint` — بدون أخطاء.
- `npm run build` — بناء ناجح لجميع المسارات (44 مساراً).
- تفعيل رؤوس الأمان (Security Headers) في `next.config.ts`.
- استبعاد المجلدات الخام الكبيرة (`jpg/`, `png/`, `*.pdf`) من Git في `.gitignore` لتسريع الرفع.
