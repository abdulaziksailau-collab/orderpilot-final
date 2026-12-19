import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const mode = body?.mode;
    const question = String(body?.question || "").trim();
    const company = body?.company || {};
    const orders = Array.isArray(body?.orders) ? body.orders : [];
    const messages = Array.isArray(body?.messages) ? body.messages : [];

    const apiKey = process.env.OPENAI_API_KEY;
    const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

    // 1. Если задан ключ OpenAI — обращаемся к реальной модели
    if (apiKey) {
      const systemPrompt =
        mode === "ai_analysis"
          ? "Ты ИИ-аналитик малого бизнеса в OrderPilot. Отвечай на русском языке кратко, по делу и строго по переданным данным JSON. Категорически запрещено выдумывать чистую маржу, расходы или факты, которых нет в данных. Если расходов нет, прямо скажи, что фактические расходы не занесены."
          : "Ты ИИ-помощник менеджера в OrderPilot. Извлекай только факты из переписки клиента. Не придумывай размеры, цвета, сроки или бюджет, если клиент их не написал.";

      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.3,
          messages: [
            { role: "system", content: systemPrompt },
            {
              role: "user",
              content: JSON.stringify({
                mode,
                question,
                company: {
                  name: company.name,
                  description: company.description,
                  city: company.city,
                  niche: company.niche,
                  radar: company.radar,
                  materials: company.materials,
                  colors: company.colors,
                  menuItems: company.menuItems,
                },
                orders,
                messages,
              }),
            },
          ],
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const content = data?.choices?.[0]?.message?.content?.trim();
        if (content && mode === "ai_analysis") {
          return NextResponse.json({ answer: content, source: "openai" });
        }
      }
    }

    // 2. Умный локальный режим без выдумок (если ключа нет)
    if (mode === "ai_analysis") {
      const q = question.toLowerCase();
      const totalRevenue = orders.reduce(
        (acc: number, o: { priceKzt?: number }) => acc + (Number(o.priceKzt) || 0),
        0
      );
      const outOfStock = [
        ...(company.materials || [])
          .filter((m: { inStock: boolean }) => !m.inStock)
          .map((m: { name: string }) => `материал «${m.name}»`),
        ...(company.colors || [])
          .filter((c: { inStock: boolean }) => !c.inStock)
          .map((c: { name: string }) => `цвет «${c.name}»`),
      ];

      if (/^(привет|здравствуй|салем|hi|hello)/i.test(q) && q.length < 35) {
        return NextResponse.json({
          answer: `Привет! Готов помочь по компании «${company.name || "Без названия"}». Спрашивайте про заказы (${orders.length} шт.), оборот (${totalRevenue.toLocaleString("ru-RU")} ₸), склад или описание витрины.`,
          source: "local-smart",
        });
      }

      if (q.includes("марж") || q.includes("прибыл") || q.includes("расход")) {
        return NextResponse.json({
          answer: `По компании «${company.name}» сумма заказов составляет ${totalRevenue.toLocaleString("ru-RU")} ₸ (${orders.length} шт.), но фактические расходы (материалы, доставка, работа) в карточки заказов не занесены. Поэтому точную чистую прибыль я не выдумываю — добавьте расходы по заказу, чтобы я посчитал реальную маржу.`,
          source: "local-smart",
        });
      }

      if (q.includes("склад") || q.includes("материал") || q.includes("цвет") || q.includes("наличи")) {
        const stockText =
          outOfStock.length > 0
            ? `Сейчас отмечены как отсутствующие: ${outOfStock.join(", ")}.`
            : "Все добавленные материалы и цвета сейчас отмечены в наличии.";
        return NextResponse.json({
          answer: `Проверка склада «${company.name}»: ${stockText} Позиций в меню/каталоге: ${(company.menuItems || []).length}.`,
          source: "local-smart",
        });
      }

      if (q.includes("описан") || q.includes("витрин") || q.includes("меню")) {
        const descLen = String(company.description || "").trim().length;
        return NextResponse.json({
          answer:
            descLen < 30
              ? `Описание компании «${company.name}» пока пустое или слишком короткое (${descLen} симв.). Укажите в настройках график работы, сроки, условия предоплаты и примеры работ — это повысит доверие клиентов и точность моих ответов.`
              : `Описание компании заполнено (${descLen} симв.): «${company.description}». В меню сейчас ${(company.menuItems || []).length} поз., статус цеха: «${company.radar}».`,
          source: "local-smart",
        });
      }

      return NextResponse.json({
        answer: `Ответ по запросу «${question}» для «${company.name}»:\n• Заказов в системе: ${orders.length} на сумму ${totalRevenue.toLocaleString("ru-RU")} ₸ (фактические расходы не занесены).\n• Радар цеха: ${company.radar}.\n• Склад: ${outOfStock.length > 0 ? `нет в наличии — ${outOfStock.join(", ")}` : "всё отмеченное в наличии"}.`,
        source: "local-smart",
      });
    }

    // Режим chat_order оставляем честным на клиенте
    return NextResponse.json({ error: "fallback_to_client" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
}