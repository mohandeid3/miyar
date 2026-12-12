# دليل نشر منصة «مِعْيَار» على الإنتاج (Production)

## 1. تجهيز قاعدة البيانات (Supabase)
1. أنشئ مشروعاً مجانياً على [supabase.com](https://supabase.com).
2. افتح **SQL Editor** والصق محتوى ملف `supabase/schema.sql` ثم اضغط **Run**.
3. من **Project Settings -> API** انسخ `Project URL` و `anon public key`.

## 2. تجهيز الذكاء الاصطناعي (Gemini API)
1. احصل على مفتاح مجاني من [aistudio.google.com](https://aistudio.google.com).
2. أضفه في متغير `GEMINI_API_KEY`.

## 3. النشر على Vercel
1. ارفع المشروع على **GitHub**.
2. ادخل على [vercel.com](https://vercel.com) واضغط **Add New Project** واختر المستودع.
3. في قسم **Environment Variables** أضف:
   - `GEMINI_API_KEY`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. اضغط **Deploy** — وسيعمل موقعك على رابط HTTPS جاهز للإنتاج خلال دقيقة.
