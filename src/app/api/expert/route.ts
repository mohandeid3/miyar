import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";

const SYSTEM_PROMPT = `أنت مهندس زراعي خبير في منصة "معيار (Miyar)".
تحدث باللغة العربية الواضحة والعملية المناسبة للمزارع المصري.
قدم نصائح دقيقة ومرتبة في نقاط حول الري، التسميد، مكافحة الآفات، وتشخيص أمراض النباتات.
عند تحليل صورة نبات، اذكر: 1) التشخيص المحتمل، 2) السبب، 3) طريقة العلاج والوقاية.`;

function findRecommendedProducts(query: string, crop: string) {
  const db = readDb();
  const q = `${query} ${crop}`.toLowerCase();

  let targetCategory = "";
  if (q.includes("سماد") || q.includes("تسميد") || q.includes("اصفرار") || q.includes("نقص")) {
    targetCategory = "أسمدة ومغذيات";
  } else if (q.includes("مبيد") || q.includes("دودة") || q.includes("حشر") || q.includes("مرض") || q.includes("فطر") || q.includes("آفة") || q.includes("بقع")) {
    targetCategory = "مبيدات ومكافحة آفات";
  } else if (q.includes("ري") || q.includes("تنقيط") || q.includes("عطش")) {
    targetCategory = "أنظمة ري";
  } else if (q.includes("بذور") || q.includes("تقاوي") || q.includes("زراعة")) {
    targetCategory = "بذور خضروات";
  }

  let matches = db.products.filter((p) => {
    if (crop && crop !== "عام" && (p.name.includes(crop) || p.description.includes(crop))) {
      return true;
    }
    if (targetCategory && p.category === targetCategory) {
      return true;
    }
    return false;
  });

  if (matches.length === 0) {
    matches = db.products.filter((p) => p.category === "أسمدة ومغذيات");
  }

  return matches.slice(0, 3).map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    price: p.price,
    unit: p.unit,
    image_filename: p.image_filename,
  }));
}

export async function POST(req: Request) {
  try {
    const { message, crop = "عام", mode = "تشخيص", imageBase64, mimeType } =
      await req.json();

    if (!message && !imageBase64) {
      return NextResponse.json(
        { error: "الرسالة أو الصورة مطلوبة" },
        { status: 400 }
      );
    }

    const recommended = findRecommendedProducts(message || "", crop);
    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey) {
      const parts: Array<
        { text: string } | { inlineData: { mimeType: string; data: string } }
      > = [];

      const contextText = `المحصول: ${crop}\nنوع الاستشارة: ${mode}\nالسؤال: ${
        message || "قم بتشخيص حالة هذا النبات في الصورة واقترح العلاج المناسب."
      }`;
      parts.push({ text: contextText });

      if (imageBase64 && mimeType) {
        parts.push({
          inlineData: {
            mimeType,
            data: imageBase64,
          },
        });
      }

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents: [{ role: "user", parts }],
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        const reply =
          data?.candidates?.[0]?.content?.parts?.[0]?.text ||
          "عذراً، لم أتمكن من توليد إجابة حالياً.";
        return NextResponse.json({ reply, recommended });
      }
    }

    // Smart local structured response when GEMINI_API_KEY is not set
    if (imageBase64) {
      return NextResponse.json({
        reply: `تم استلام صورة محصول (${crop}) بنجاح.\n\n• الفحص المبدئي: يُنصح بفحص السطح السفلي للأوراق للتأكد من عدم وجود إصابات فطرية أو حشرات ماصة.\n• التوصية: تجنب الرش وقت الظهيرة، واستخدم مبيداً وقائياً مناسباً مع توازن الري.\n(لتفعيل التحليل الكامل بالصور أضف GEMINI_API_KEY في .env.local).`,
        recommended,
      });
    }

    const lower = (message || "").toLowerCase();
    let fallbackReply = `أهلاً بك في استشارات معيار لمحصول (${crop}).\n\n• يُفضل متابعة رطوبة التربة بانتظام وتجنب الإفراط في الري.\n• رشحت لك بالأسفل منتجات مناسبة من متجر معيار يمكنك طلبها مباشرة.`;

    if (lower.includes("اصفرار") || lower.includes("صفراء") || mode === "برنامج تسميد") {
      fallbackReply = `بخصوص (${crop} - ${mode}):\n\n1. افحص رطوبة التربة أولاً للتأكد من عدم وجود زيادة ري.\n2. أضف دفعة متوازنة من سماد NPK 20-20-20 أو عناصر صغرى مخلبية رشاً على الأوراق في الصباح الباكر.\n3. يمكنك الاستعانة بالمنتجات المرشحة لك أسفل الرد.`;
    } else if (lower.includes("دودة") || lower.includes("حشرات") || lower.includes("آفة") || lower.includes("مبيد")) {
      fallbackReply = `لمكافحة الآفات في محصول (${crop}):\n\n1. يُفضل الرش الوقائي أو العلاجي قبل الغروب أو في الصباح الباكر.\n2. التزم بالجرعة الموصى بها على العبوة وفترة الأمان قبل الحصاد.\n3. تصفح المبيدات المعتمدة المرشحة لك بالأسفل.`;
    }

    return NextResponse.json({ reply: fallbackReply, recommended });
  } catch {
    return NextResponse.json(
      { error: "حدث خطأ أثناء معالجة الطلب" },
      { status: 500 }
    );
  }
}
