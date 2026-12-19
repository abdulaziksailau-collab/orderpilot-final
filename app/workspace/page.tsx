"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BusinessDashboard from "../../components/BusinessDashboard";

type Role = "client" | "company";
type Currency = "₸" | "₽" | "$";

type LoadRadar =
  | "Свободны — берём срочные заказы"
  | "Обычный режим (7–14 дней)"
  | "Загружены на 90% — запись на следующий месяц";

type OrderStage =
  | "Заявка принята"
  | "Замер / ТЗ"
  | "Закуп материалов"
  | "В работе"
  | "Готово к выдаче"
  | "Оценка 1–5";

const STAGES: OrderStage[] = [
  "Заявка принята",
  "Замер / ТЗ",
  "Закуп материалов",
  "В работе",
  "Готово к выдаче",
  "Оценка 1–5",
];

const RATES: Record<Currency, number> = {
  "₸": 1,
  "₽": 0.2,
  $: 0.0021,
};

interface AuthUser {
  name: string;
  email: string;
  role: Role;
  companyId?: string;
}

interface MenuPosition {
  id: string;
  name: string;
  spec: string;
  description: string;
  priceKzt: number;
  image: string;
}

interface ReviewItem {
  id: string;
  author: string;
  rating: number;
  comment: string;
}

interface CompanyProfile {
  id: string;
  name: string;
  description: string;
  city: string;
  niche: string;
  rating: number;
  reviewsCount: number;
  priceFromKzt: number;
  unitLabel: "м²" | "кг" | "изделие";
  responseBadge: string;
  radar: LoadRadar;
  fixPrice7Days: boolean;
  stagePayment50: boolean;
  cover: string;
  menuItems: MenuPosition[];
  materials: { name: string; inStock: boolean }[];
  colors: { name: string; inStock: boolean }[];
  reviews: ReviewItem[];
}

interface ChatMessage {
  id: string;
  sender: "client" | "company" | "ai" | "system";
  text: string;
  time: string;
}

interface OrderRecord {
  id: string;
  companyId: string;
  companyName: string;
  title: string;
  priceKzt: number;
  stage: OrderStage;
  score?: number;
  feedback?: string;
}

interface ChatOrderCard {
  title: string;
  priceKzt: number;
  deadlineNote: string;
  confirmedItems: string[];
  missingItems: string[];
  companyRules: string[];
  source?: string;
}

interface AnalystChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  time: string;
}

const AUTH_STORAGE_KEY = "orderpilot_auth_user_v1";

const INITIAL_COMPANIES: CompanyProfile[] = [
  {
    id: "comp-1",
    name: "Жихаз Шебері · Атырау",
    description:
      "Производим корпусную мебель на заказ: шкафы-купе, кухни, гардеробные и тумбы по точным размерам помещения с аккуратной кромкой и надёжной фурнитурой.",
    city: "Атырау",
    niche: "Мебель",
    rating: 5.0,
    reviewsCount: 1,
    priceFromKzt: 240000,
    unitLabel: "м²",
    responseBadge: "Ответ за ~15 мин",
    radar: "Обычный режим (7–14 дней)",
    fixPrice7Days: true,
    stagePayment50: true,
    cover:
      "https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=800&q=80",
    menuItems: [
      {
        id: "m-item-1",
        name: "Шкаф-купе 2.4м Кашемир",
        spec: "240×240×60 см",
        description:
          "Вместительный шкаф с плавными направляющими и полками под гардероб.",
        priceKzt: 290000,
        image:
          "https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=600&q=80",
      },
      {
        id: "m-item-2",
        name: "Кухня угловая на заказ",
        spec: "по замерам",
        description:
          "Верхние и нижние модули, доводчики, столешница и место под технику.",
        priceKzt: 680000,
        image:
          "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=600&q=80",
      },
    ],
    materials: [
      { name: "ЛДСП 18мм", inStock: true },
      { name: "МДФ плёнка", inStock: true },
      { name: "Кромка ПВХ 2мм", inStock: true },
      { name: "Доводчики", inStock: true },
    ],
    colors: [
      { name: "Кашемир", inStock: true },
      { name: "Графит", inStock: true },
      { name: "Белый матовый", inStock: true },
      { name: "Дуб крафт", inStock: true },
    ],
    reviews: [
      {
        id: "r-1",
        author: "Алия М.",
        rating: 5,
        comment:
          "Сделали шкаф в срок, кромка ровная, замерщик приехал в тот же день.",
      },
    ],
  },
  {
    id: "comp-2",
    name: "Sweet Atelier · Алматы",
    description:
      "Домашняя кондитерская студия: торты, бенто-торты, капкейки и десертные наборы на натуральных сливках, шоколаде и ягодах.",
    city: "Алматы",
    niche: "Кондитерская",
    rating: 4.9,
    reviewsCount: 4,
    priceFromKzt: 18000,
    unitLabel: "кг",
    responseBadge: "Ответ за ~10 мин",
    radar: "Свободны — берём срочные заказы",
    fixPrice7Days: true,
    stagePayment50: false,
    cover:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80",
    menuItems: [
      {
        id: "c-item-1",
        name: "Шоколадный торт «Трюфель»",
        spec: "от 2 кг",
        description:
          "Влажный шоколадный бисквит, ганаш на бельгийском шоколаде и крем-чиз.",
        priceKzt: 32000,
        image:
          "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80",
      },
      {
        id: "c-item-2",
        name: "Бенто-торт в боксе с лентой",
        spec: "450–500 г",
        description:
          "Мини-торт с надписью или рисунком, вилочка и свечка в комплекте.",
        priceKzt: 9500,
        image:
          "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=600&q=80",
      },
    ],
    materials: [
      { name: "Бельгийский шоколад", inStock: true },
      { name: "Маскарпоне", inStock: true },
      { name: "Ягодное конфи", inStock: false },
    ],
    colors: [
      { name: "Какао / тёмный", inStock: true },
      { name: "Кремовый", inStock: true },
      { name: "Пудровый", inStock: false },
    ],
    reviews: [
      {
        id: "r-2",
        author: "Данияр К.",
        rating: 5,
        comment: "Очень нежный бисквит и точная доставка к празднику.",
      },
    ],
  },
  {
    id: "comp-3",
    name: "Astana Stitch Lab · Астана",
    description:
      "Ателье и швейный цех индивидуального пошива: костюмы, жакеты, рубашки и корпоративная форма с примеркой.",
    city: "Астана",
    niche: "Швейный цех",
    rating: 4.7,
    reviewsCount: 3,
    priceFromKzt: 35000,
    unitLabel: "изделие",
    responseBadge: "Ответ за ~30 мин",
    radar: "Загружены на 90% — запись на следующий месяц",
    fixPrice7Days: false,
    stagePayment50: true,
    cover:
      "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&q=80",
    menuItems: [
      {
        id: "s-item-1",
        name: "Костюм по индивидуальным меркам",
        spec: "пиджак + брюки",
        description: "Пошив по вашим меркам с примеркой и подгонкой посадки.",
        priceKzt: 55000,
        image:
          "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=600&q=80",
      },
    ],
    materials: [
      { name: "Шерсть костюмная", inStock: true },
      { name: "Хлопок премиум", inStock: true },
      { name: "Подкладка вискоза", inStock: false },
    ],
    colors: [
      { name: "Графит", inStock: true },
      { name: "Тёмно-синий", inStock: true },
      { name: "Оливковый", inStock: false },
    ],
    reviews: [
      {
        id: "r-3",
        author: "Тимур Б.",
        rating: 5,
        comment: "Отличная посадка по фигуре, аккуратные швы.",
      },
    ],
  },
];

function buildHonestCardFromMessages(
  company: CompanyProfile,
  messages: ChatMessage[]
): ChatOrderCard {
  const clientText = messages
    .filter((m) => m.sender === "client")
    .map((m) => m.text.trim())
    .filter(Boolean)
    .join(" · ");

  const lower = clientText.toLowerCase();
  const confirmedItems: string[] = [];
  const missingItems: string[] = [];

  if (!clientText) {
    return {
      title: "Данных от клиента пока нет",
      priceKzt: 0,
      deadlineNote: "Не указан",
      confirmedItems: ["Сообщений от клиента в чате ещё нет."],
      missingItems: [
        "Что именно нужно изготовить",
        "Размеры / вес / количество",
        "Материал или цвет",
        "Желаемый срок или бюджет",
      ],
      companyRules: [
        `Радар цеха: ${company.radar}`,
        company.fixPrice7Days ? "Правило компании: фиксация цены 7 дней" : "",
        company.stagePayment50 ? "Правило компании: предоплата 50% / по этапам" : "",
      ].filter(Boolean),
      source: "strict-local",
    };
  }

  confirmedItems.push(`Сообщение клиента: «${clientText}»`);

  const hasDimensions =
    /\d+(\.\d+)?\s*(м|см|мм|кг|г|шт)/i.test(lower) ||
    lower.includes("размер") ||
    lower.includes("вес") ||
    lower.includes("порц");
  if (!hasDimensions) {
    missingItems.push("Точные размеры / вес / количество не указаны в чате");
  }

  const mentionedMaterial = company.materials.find((m) =>
    lower.includes(m.name.toLowerCase())
  );
  if (mentionedMaterial) {
    confirmedItems.push(
      `Упомянут материал: ${mentionedMaterial.name} (${
        mentionedMaterial.inStock ? "в наличии" : "сейчас нет на складе"
      })`
    );
  } else {
    missingItems.push("Конкретный материал основы/начинки не указан");
  }

  const mentionedColor = company.colors.find((c) =>
    lower.includes(c.name.toLowerCase())
  );
  if (mentionedColor) {
    confirmedItems.push(
      `Упомянут цвет/оформление: ${mentionedColor.name} (${
        mentionedColor.inStock ? "в наличии" : "сейчас нет на складе"
      })`
    );
  } else {
    missingItems.push("Цвет / оформление не подтверждены");
  }

  const priceMatch = clientText.match(
    /(\d[\d\s]{2,})\s*(₸|тг|тенге|₽|руб|\$)?/i
  );
  const parsedPrice = priceMatch
    ? Number(priceMatch[1].replace(/\s+/g, ""))
    : 0;

  if (!parsedPrice) {
    missingItems.push("Бюджет или согласованная цена не указаны");
  }

  const hasDeadline =
    lower.includes("срок") ||
    lower.includes("недел") ||
    lower.includes("дн") ||
    lower.includes("завтра") ||
    lower.includes("сегодня") ||
    lower.includes("дат");
  if (!hasDeadline) {
    missingItems.push("Конкретная дата или срок сдачи не названы");
  }

  const companyRules = [
    `Радар цеха: ${company.radar}`,
    company.fixPrice7Days ? "Правило компании: фиксация цены на 7 дней" : "",
    company.stagePayment50 ? "Правило компании: оплата 50% / по этапам" : "",
  ].filter(Boolean);

  return {
    title: clientText.slice(0, 64),
    priceKzt: parsedPrice,
    deadlineNote: hasDeadline ? "Упомянут в чате (уточнить дату)" : "Не указан",
    confirmedItems,
    missingItems,
    companyRules,
    source: "strict-local",
  };
}

function buildHonestAnalystReply(
  question: string,
  company: CompanyProfile,
  companyOrders: OrderRecord[],
  messages: ChatMessage[]
): string {
  const q = question.trim().toLowerCase();
  const totalSum = companyOrders.reduce(
    (acc, o) => acc + (Number(o.priceKzt) || 0),
    0
  );
  const missingStock = [
    ...company.materials
      .filter((m) => !m.inStock)
      .map((m) => `материал «${m.name}»`),
    ...company.colors.filter((c) => !c.inStock).map((c) => `цвет «${c.name}»`),
  ];
  const lastClientMsg = [...messages]
    .reverse()
    .find((m) => m.sender === "client")?.text;

  if (/^(привет|здравствуй|салем|hi|hello)/i.test(q) && q.length < 35) {
    return `Привет! Я готов ответить по компании «${company.name}». Сейчас заказов: ${companyOrders.length} на сумму ${totalSum.toLocaleString(
      "ru-RU"
    )} ₸, статус цеха: «${company.radar}». Спросите про описание витрины, склад, заказы или чего не хватает для расчёта.`;
  }

  if (q.includes("описан") || q.includes("витрин") || q.includes("настрой")) {
    const desc = (company.description || "").trim();
    return desc.length < 25
      ? `По компании «${company.name}» описание пока пустое или короткое (${desc.length} симв.). Заполните его в разделе «Настройки компании»: укажите график работы, условия предоплаты и специализацию.`
      : `Описание компании «${company.name}» заполнено (${desc.length} симв.): «${desc}». Позиций в меню: ${company.menuItems.length}, радар: «${company.radar}».`;
  }

  const lines: string[] = [];
  lines.push(
    `Ответ по вопросу «${question}» для «${company.name}»:\n• Заказов: ${companyOrders.length}, сумма по заказам: ${totalSum.toLocaleString(
      "ru-RU"
    )} ₸, радар цеха: «${company.radar}».`
  );

  if (missingStock.length > 0) {
    lines.push(
      `• По складу отмечены как отсутствующие: ${missingStock.join(", ")}.`
    );
  } else {
    lines.push("• Отмеченные позиции по складу сейчас в наличии.");
  }

  if (lastClientMsg) {
    lines.push(`• Последнее сообщение клиента в чате: «${lastClientMsg}».`);
  }

  lines.push(
    "• Чего не хватает: фактические расходы на материалы, доставку и работу в заказах не занесены, поэтому чистую маржу я не выдумываю."
  );

  return lines.join("\n");
}

export default function WorkspacePage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser>({
    name: "Демо-Клиент",
    email: "client@orderpilot.demo",
    role: "client",
  });

  const [role, setRole] = useState<Role>("client");
  const [darkTheme, setDarkTheme] = useState(true);
  const [currency, setCurrency] = useState<Currency>("₸");

  const [clientTab, setClientTab] = useState<"search" | "chats" | "orders">(
    "search"
  );
const [companyTab, setCompanyTab] = useState<
  | "dashboard"
  | "showcase"
  | "orders"
  | "chat"
  | "analysis"
  | "settings"
>("dashboard");

  const [companies, setCompanies] = useState<CompanyProfile[]>(INITIAL_COMPANIES);
  const [activeCompanyId, setActiveCompanyId] = useState("comp-1");
  const [modalCompanyId, setModalCompanyId] = useState<string | null>(null);
  const [modalTab, setModalTab] = useState<
    "menu" | "reviews" | "materials" | "calc"
  >("menu");

  const [searchQuery, setSearchQuery] = useState("");
  const [cityFilter, setCityFilter] = useState("Все");
  const [nicheFilter, setNicheFilter] = useState("Все");
  const [maxPriceKzt, setMaxPriceKzt] = useState(500000);

  const [tenderBrief, setTenderBrief] = useState(
    "Шкаф 2.4м, кашемир, срок 2 недели"
  );
  const [tenderNotice, setTenderNotice] = useState("");

  const [calcVolume, setCalcVolume] = useState(2);
  const [calcUrgent, setCalcUrgent] = useState(false);
  const [calcMaterial, setCalcMaterial] = useState("");
  const [calcColor, setCalcColor] = useState("");

  const [chatOrderLoading, setChatOrderLoading] = useState(false);
  const [chatOrderCard, setChatOrderCard] = useState<ChatOrderCard | null>(null);
  const [aiChatPrompt, setAiChatPrompt] = useState("");

  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analystQuestion, setAnalystQuestion] = useState("");
  const [analystMessages, setAnalystMessages] = useState<AnalystChatMessage[]>([
    {
      id: "ai-welcome-1",
      sender: "ai",
      text: "Привет! Я отвечаю строго по реальным заказам, складу, статусу цеха, описанию компании и сообщениям чата. Если каких-то данных (например, фактических расходов или замеров) нет — скажу прямо, без выдумок.",
      time: "сейчас",
    },
  ]);

  const [chats, setChats] = useState<Record<string, ChatMessage[]>>({
    "comp-1": [
      {
        id: "m-1",
        sender: "company",
        text: "Здравствуйте! Напишите размеры и цвет — сделаем расчёт и зафиксируем цену на 7 дней.",
        time: "12:05",
      },
      {
        id: "m-2",
        sender: "client",
        text: "Нужен шкаф 2.2м на 2.4м, цвет кашемир, бюджет около 290000 ₸.",
        time: "12:07",
      },
    ],
    "comp-2": [
      {
        id: "m-3",
        sender: "company",
        text: "Привет! Подскажите вес торта или количество порций, начинку и дату.",
        time: "13:10",
      },
    ],
    "comp-3": [],
  });
  const [chatInput, setChatInput] = useState("");

  const [orders, setOrders] = useState<OrderRecord[]>([
    {
      id: "ORD-201",
      companyId: "comp-1",
      companyName: "Жихаз Шебері · Атырау",
      title: "Шкаф-купе 2.4м Кашемир",
      priceKzt: 290000,
      stage: "В работе",
    },
  ]);

  const [newItemName, setNewItemName] = useState("");
  const [newItemSpec, setNewItemSpec] = useState("");
  const [newItemDesc, setNewItemDesc] = useState("");
  const [newItemPrice, setNewItemPrice] = useState("25000");

  const [templates, setTemplates] = useState<string[]>([
    "Реквизиты для предоплаты отправлены в чат. Фиксация цены действует 7 дней.",
    "Мастер готов выехать на замер завтра с 10:00 до 18:00 — какое время удобно?",
  ]);
  const [newTemplate, setNewTemplate] = useState("");
  const [settingsSavedNotice, setSettingsSavedNotice] = useState("");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
      if (raw) {
        const saved: AuthUser = JSON.parse(raw);
        if (saved?.email && saved?.role) {
          setUser(saved);
          setRole(saved.role);
          if (saved.companyId) {
            setActiveCompanyId(saved.companyId);
          }
        }
      }
    } catch {
      // Игнорируем ошибку чтения localStorage
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (darkTheme) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [darkTheme]);

  // Создание чистого демо-аккаунта новой компании с нуля
  const handleCreateBlankCompanyAccount = () => {
    const newId = `comp-${Date.now()}`;
    const blankCompany: CompanyProfile = {
      id: newId,
      name: "Новая мастерская (Демо)",
      description: "",
      city: "Атырау",
      niche: "Мебель",
      rating: 5.0,
      reviewsCount: 0,
      priceFromKzt: 50000,
      unitLabel: "изделие",
      responseBadge: "Ответ за ~15 мин",
      radar: "Свободны — берём срочные заказы",
      fixPrice7Days: true,
      stagePayment50: true,
      cover:
        "https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=800&q=80",
      menuItems: [],
      materials: [{ name: "Базовый материал", inStock: true }],
      colors: [{ name: "Базовый цвет", inStock: true }],
      reviews: [],
    };
    setCompanies((prev) => [blankCompany, ...prev]);
    setChats((prev) => ({ ...prev, [newId]: [] }));
    setActiveCompanyId(newId);
    setChatOrderCard(null);
    setSettingsSavedNotice("");
    setRole("company");
    setCompanyTab("settings");
  };

  const handleLogout = () => {
    try {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Игнорируем ошибку очистки localStorage
    }
    router.push("/");
  };

  const formatMoney = (kzt: number) => {
    const converted = Math.round(kzt * RATES[currency]);
    return `${converted.toLocaleString("ru-RU")} ${currency}`;
  };

  const activeCompany = useMemo(
    () => companies.find((c) => c.id === activeCompanyId) ?? companies[0],
    [companies, activeCompanyId]
  );

  const modalCompany = useMemo(
    () => companies.find((c) => c.id === modalCompanyId) ?? null,
    [companies, modalCompanyId]
  );

  const filteredCompanies = useMemo(() => {
    return companies.filter((c) => {
      const q = searchQuery.trim().toLowerCase();
      if (q) {
        const match =
          c.name.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q) ||
          c.niche.toLowerCase().includes(q) ||
          c.materials.some((m) => m.name.toLowerCase().includes(q)) ||
          c.colors.some((col) => col.name.toLowerCase().includes(q)) ||
          c.menuItems.some(
            (item) =>
              item.name.toLowerCase().includes(q) ||
              item.description.toLowerCase().includes(q)
          );
        if (!match) return false;
      }
      if (cityFilter !== "Все" && c.city !== cityFilter) return false;
      if (nicheFilter !== "Все" && c.niche !== nicheFilter) return false;
      if (c.priceFromKzt > maxPriceKzt) return false;
      return true;
    });
  }, [companies, searchQuery, cityFilter, nicheFilter, maxPriceKzt]);

  const openCompanyModal = (comp: CompanyProfile) => {
    setModalCompanyId(comp.id);
    setModalTab("menu");
    setCalcVolume(comp.unitLabel === "изделие" ? 1 : 2);
    setCalcUrgent(false);
    setCalcMaterial(
      comp.materials.find((m) => m.inStock)?.name ??
        comp.materials[0]?.name ??
        ""
    );
    setCalcColor(
      comp.colors.find((c) => c.inStock)?.name ?? comp.colors[0]?.name ?? ""
    );
  };

  const sliderEstimate = useMemo(() => {
    if (!modalCompany) return null;
    const rawBase = modalCompany.priceFromKzt * calcVolume;
    const urgentMultiplier = calcUrgent ? 1.2 : 1;
    const totalPriceKzt = Math.round((rawBase * urgentMultiplier) / 500) * 500;

    const selectedMatObj = modalCompany.materials.find(
      (m) => m.name === calcMaterial
    );
    const selectedColObj = modalCompany.colors.find(
      (c) => c.name === calcColor
    );

    const isBusy =
      modalCompany.radar === "Загружены на 90% — запись на следующий месяц";
    const isFree = modalCompany.radar === "Свободны — берём срочные заказы";

    const daysLabel = isBusy
      ? "20–30 дней (запись на следующий месяц)"
      : calcUrgent
      ? isFree
        ? "2–4 дня (срочный слот)"
        : "5–7 дней (ускоренно)"
      : isFree
      ? "4–7 дней"
      : "8–14 дней";

    const volumeText =
      modalCompany.unitLabel === "м²"
        ? `площадь ${calcVolume} м²`
        : modalCompany.unitLabel === "кг"
        ? `вес ${calcVolume} кг`
        : `количество ${calcVolume} шт.`;

    const outOfStockWarnings = [
      selectedMatObj && !selectedMatObj.inStock
        ? `материал «${selectedMatObj.name}» сейчас отсутствует на складе`
        : "",
      selectedColObj && !selectedColObj.inStock
        ? `цвет «${selectedColObj.name}» сейчас отсутствует на складе`
        : "",
    ].filter(Boolean);

    const draftText = `Расчёт по калькулятору (${modalCompany.name}): ${volumeText}, материал: ${
      calcMaterial || "на выбор"
    }, цвет: ${calcColor || "на выбор"}, режим: ${
      calcUrgent ? "срочный" : "обычный"
    }. Ориентир: ${formatMoney(totalPriceKzt)}, срок: ${daysLabel}.`;

    return {
      totalPriceKzt,
      daysLabel,
      volumeText,
      outOfStockWarnings,
      draftText,
    };
  }, [modalCompany, calcVolume, calcUrgent, calcMaterial, calcColor, currency]);

  const pushMessage = (
    companyId: string,
    sender: ChatMessage["sender"],
    text: string
  ) => {
    const time = new Date().toLocaleTimeString("ru-RU", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setChats((prev) => ({
      ...prev,
      [companyId]: [
        ...(prev[companyId] ?? []),
        { id: `msg-${Date.now()}-${Math.random()}`, sender, text, time },
      ],
    }));
  };

  const handleBuildOrderCardFromChat = async () => {
    const list = chats[activeCompany.id] ?? [];
    setChatOrderLoading(true);
    try {
      const localCard = buildHonestCardFromMessages(activeCompany, list);
      try {
        const res = await fetch("/api/pilot", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "chat_order",
            strictFactualOnly: true,
            company: activeCompany,
            messages: list,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          setChatOrderCard({
            title: String(data.title || localCard.title),
            priceKzt:
              typeof data.priceKzt === "number"
                ? data.priceKzt
                : localCard.priceKzt,
            deadlineNote: String(data.deadlineNote || localCard.deadlineNote),
            confirmedItems:
              Array.isArray(data.confirmedItems) &&
              data.confirmedItems.length > 0
                ? data.confirmedItems
                : Array.isArray(data.checklist) && data.checklist.length > 0
                ? data.checklist
                : localCard.confirmedItems,
            missingItems:
              Array.isArray(data.missingItems) && data.missingItems.length > 0
                ? data.missingItems
                : localCard.missingItems,
            companyRules:
              Array.isArray(data.companyRules) && data.companyRules.length > 0
                ? data.companyRules
                : localCard.companyRules,
            source: String(data.source || "api"),
          });
          return;
        }
      } catch {
        // Фоллбэк на локальный разбор
      }
      setChatOrderCard(localCard);
    } finally {
      setChatOrderLoading(false);
    }
  };

  const handleAskAiInOrderChat = (customPrompt?: string) => {
    const query = (customPrompt ?? aiChatPrompt).trim();
    const list = chats[activeCompany.id] ?? [];
    const card = buildHonestCardFromMessages(activeCompany, list);

    const missingLine =
      card.missingItems.length > 0
        ? `В переписке ещё не уточнено: ${card.missingItems
            .map((m) => m.toLowerCase())
            .join("; ")}.`
        : "Основные параметры из переписки указаны.";

    const replyText = query
      ? `ИИ по чату (${query}): на основе сообщений клиента («${
          [...list]
            .reverse()
            .find((m) => m.sender === "client")
            ?.text.slice(0, 80) || "сообщений клиента пока нет"
        }») — ${missingLine}`
      : `ИИ проверил переписку: ${missingLine}`;

    pushMessage(activeCompany.id, "ai", replyText);
    if (!customPrompt) {
      setAiChatPrompt("");
    }
  };

  const handleSendAnalystQuestion = async (presetQuestion?: string) => {
    const question = (presetQuestion ?? analystQuestion).trim();
    if (!question) return;

    const nowTime = new Date().toLocaleTimeString("ru-RU", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const userMsg: AnalystChatMessage = {
      id: `u-${Date.now()}-${Math.random()}`,
      sender: "user",
      text: question,
      time: nowTime,
    };

    setAnalystMessages((prev) => [...prev, userMsg]);
    if (!presetQuestion) {
      setAnalystQuestion("");
    }
    setAnalysisLoading(true);

    try {
      const companyOrders = orders.filter(
        (o) => o.companyId === activeCompany.id
      );
      const fallbackText = buildHonestAnalystReply(
        question,
        activeCompany,
        companyOrders,
        chats[activeCompany.id] ?? []
      );

      let replyText = fallbackText;
      try {
        const res = await fetch("/api/pilot", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "ai_analysis",
            strictFactualOnly: true,
            question,
            company: activeCompany,
            orders: companyOrders,
            messages: chats[activeCompany.id] ?? [],
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (typeof data.answer === "string" && data.answer.trim()) {
            replyText = data.answer.trim();
          }
        }
      } catch {
        // Фоллбэк на локальный ответ без выдумок
      }

      setAnalystMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}-${Math.random()}`,
          sender: "ai",
          text: replyText,
          time: new Date().toLocaleTimeString("ru-RU", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    } finally {
      setAnalysisLoading(false);
    }
  };

  const goToChat = (companyId: string, initialText?: string) => {
    setActiveCompanyId(companyId);
    setModalCompanyId(null);
    setChatOrderCard(null);
    if (initialText) {
      pushMessage(companyId, "client", initialText);
    }
    if (role === "client") {
      setClientTab("chats");
    } else {
      setCompanyTab("chat");
    }
  };

  const handleBlindTender = () => {
    const clean = tenderBrief.trim();
    if (!clean) return;
    const targets = (
      filteredCompanies.length > 0 ? filteredCompanies : companies
    ).slice(0, 3);
    targets.forEach((comp) => {
      pushMessage(
        comp.id,
        "client",
        `[Слепой тендер в 3 компании] Задача: ${clean}`
      );
    });
    if (targets[0]) {
      setActiveCompanyId(targets[0].id);
    }
    setTenderNotice(
      `Запрос отправлен в ${targets.length} компании: ${targets
        .map((c) => c.name)
        .join(", ")}.`
    );
  };

  const handleCreateOrderFromCard = () => {
    const lastClientText =
      [...(chats[activeCompany.id] ?? [])]
        .reverse()
        .find((m) => m.sender === "client")
        ?.text.slice(0, 60) || "Черновик заказа из чата";

    const cardTitle =
      chatOrderCard && chatOrderCard.title !== "Данных от клиента пока нет"
        ? chatOrderCard.title
        : lastClientText;
    const cardPrice = chatOrderCard?.priceKzt || 0;

    const created: OrderRecord = {
      id: `ORD-${201 + orders.length}`,
      companyId: activeCompany.id,
      companyName: activeCompany.name,
      title: cardTitle,
      priceKzt: cardPrice,
      stage: "Заявка принята",
    };
    setOrders((prev) => [created, ...prev]);
    pushMessage(
      activeCompany.id,
      "system",
      `Оформлен черновик заказа ${created.id}: «${created.title}» (${
        created.priceKzt > 0
          ? formatMoney(created.priceKzt)
          : "сумма не указана — уточнить"
      }).`
    );
    setChatOrderCard(null);
    setCompanyTab("orders");
  };

  const handleStageChange = (orderId: string, stage: OrderStage) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, stage } : o))
    );
  };

  const handleReviewSubmit = (
    orderId: string,
    companyId: string,
    score: number,
    feedback: string
  ) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, score, feedback: feedback.trim() } : o
      )
    );
    if (!feedback.trim()) return;
    setCompanies((prev) =>
      prev.map((c) => {
        if (c.id !== companyId) return c;
        const updatedReviews = [
          {
            id: `rev-${Date.now()}`,
            author: user.name || "Клиент (заказ)",
            rating: score,
            comment: feedback.trim(),
          },
          ...c.reviews,
        ];
        const avg =
          updatedReviews.reduce((acc, r) => acc + r.rating, 0) /
          updatedReviews.length;
        return {
          ...c,
          reviews: updatedReviews,
          reviewsCount: updatedReviews.length,
          rating: Number(avg.toFixed(1)),
        };
      })
    );
  };

  const updateActiveCompany = (
    updater: (c: CompanyProfile) => CompanyProfile
  ) => {
    setCompanies((prev) =>
      prev.map((c) => (c.id === activeCompany.id ? updater(c) : c))
    );
  };

  const toggleStockItem = (kind: "materials" | "colors", idx: number) => {
    updateActiveCompany((c) => {
      const copy = [...c[kind]];
      copy[idx] = { ...copy[idx], inStock: !copy[idx].inStock };
      return { ...c, [kind]: copy };
    });
  };

  const handleAddMenuItem = () => {
    const price = Number(newItemPrice);
    if (!newItemName.trim() || !price) return;
    updateActiveCompany((c) => ({
      ...c,
      menuItems: [
        ...c.menuItems,
        {
          id: `m-item-${Date.now()}`,
          name: newItemName.trim(),
          spec: newItemSpec.trim() || `от 1 ${c.unitLabel}`,
          description:
            newItemDesc.trim() || "Позиция из меню / каталога компании на заказ.",
          priceKzt: price,
          image: c.cover,
        },
      ],
    }));
    setNewItemName("");
    setNewItemSpec("");
    setNewItemDesc("");
  };

  const handleMenuItemPriceChange = (itemId: string, priceKzt: number) => {
    updateActiveCompany((c) => ({
      ...c,
      menuItems: c.menuItems.map((m) =>
        m.id === itemId ? { ...m, priceKzt: Math.max(0, priceKzt) } : m
      ),
    }));
  };

  const handleRemoveMenuItem = (itemId: string) => {
    updateActiveCompany((c) => ({
      ...c,
      menuItems: c.menuItems.filter((m) => m.id !== itemId),
    }));
  };

  const currentChatMessages = chats[activeCompany.id] ?? [];
  const activeCompanyOrders = useMemo(
    () => orders.filter((o) => o.companyId === activeCompany.id),
    [orders, activeCompany.id]
  );
  const confirmedOrdersSumKzt = useMemo(
    () =>
      activeCompanyOrders.reduce(
        (acc, o) => acc + (Number(o.priceKzt) || 0),
        0
      ),
    [activeCompanyOrders]
  );

const shellBg = darkTheme
  ? "bg-[#080A12] text-[#F8FAFC]"
  : "bg-[#F6F7FB] text-[#111827]";

const sidebarBg = darkTheme
  ? "bg-[#0C0F19] border-white/[0.07]"
  : "bg-white border-zinc-200";

const cardBg = darkTheme
  ? "bg-[#111421] border-white/[0.08]"
  : "bg-white border-zinc-200";

const inputBg = darkTheme
  ? "bg-[#171B2A] border-white/10 text-zinc-100"
  : "bg-zinc-50 border-zinc-200 text-zinc-900";

  return (
    <div className={darkTheme ? "dark" : ""}>
<div
  lang="en"
  className={`flex min-h-screen flex-col transition-colors lg:flex-row ${shellBg}`}
>        {/* Левый сайдбар */}
        <aside
          className={`flex w-full shrink-0 flex-col justify-between gap-5 border-b p-4 transition-colors lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:overflow-y-auto lg:border-b-0 lg:border-r lg:p-5 ${sidebarBg}`}
        >
          <div className="space-y-6">
            <div>
              <div className="text-xl font-bold tracking-tight text-violet-500">
                OrderPilot
              </div>
              <div className="text-xs opacity-60 mt-0.5">
                {role === "client" ? "Кабинет клиента" : "Кабинет компании"}
              </div>
              <div className="mt-1 truncate text-xs font-medium text-violet-400">
                {role === "client" ? user.name : activeCompany.name}
              </div>
            </div>

            {role === "client" ? (
              <nav className="space-y-1">
                <button
                  type="button"
                  onClick={() => setClientTab("search")}
                  className={`w-full text-left rounded-lg px-3 py-2 text-sm font-medium cursor-pointer ${
                    clientTab === "search"
                      ? "bg-violet-600 text-white"
                      : "opacity-75 hover:opacity-100 hover:bg-violet-600/10"
                  }`}
                >
                  Поиск и витрина
                </button>
                <button
                  type="button"
                  onClick={() => setClientTab("chats")}
                  className={`w-full text-left rounded-lg px-3 py-2 text-sm font-medium cursor-pointer ${
                    clientTab === "chats"
                      ? "bg-violet-600 text-white"
                      : "opacity-75 hover:opacity-100 hover:bg-violet-600/10"
                  }`}
                >
                  Чаты
                </button>
                <button
                  type="button"
                  onClick={() => setClientTab("orders")}
                  className={`w-full text-left rounded-lg px-3 py-2 text-sm font-medium cursor-pointer ${
                    clientTab === "orders"
                      ? "bg-violet-600 text-white"
                      : "opacity-75 hover:opacity-100 hover:bg-violet-600/10"
                  }`}
                >
                  Мои заказы
                </button>
              </nav>
            ) : (
              <nav className="space-y-1">
                <button
                  type="button"
                  onClick={() => setCompanyTab("showcase")}
                  className={`w-full text-left rounded-lg px-3 py-2 text-sm font-medium cursor-pointer ${
                    companyTab === "showcase"
                      ? "bg-violet-600 text-white"
                      : "opacity-75 hover:opacity-100 hover:bg-violet-600/10"
                  }`}
                >
                  Меню, цены и склад
                </button>
                <button
  type="button"
  onClick={() => setCompanyTab("dashboard")}
  className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
    companyTab === "dashboard"
      ? "bg-violet-600 text-white shadow-lg shadow-violet-600/15"
      : "opacity-75 hover:bg-violet-500/10 hover:opacity-100"
  }`}
>
  <svg
    width="19"
    height="19"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
  >
    <rect x="3" y="3" width="7" height="7" rx="2" />
    <rect x="14" y="3" width="7" height="7" rx="2" />
    <rect x="3" y="14" width="7" height="7" rx="2" />
    <rect x="14" y="14" width="7" height="7" rx="2" />
  </svg>

  Dashboard
</button>
                <button
                  type="button"
                  onClick={() => setCompanyTab("orders")}
                  className={`w-full text-left rounded-lg px-3 py-2 text-sm font-medium cursor-pointer ${
                    companyTab === "orders"
                      ? "bg-violet-600 text-white"
                      : "opacity-75 hover:opacity-100 hover:bg-violet-600/10"
                  }`}
                >
                  Заказы и этапы
                </button>
                <button
                  type="button"
                  onClick={() => setCompanyTab("chat")}
                  className={`w-full text-left rounded-lg px-3 py-2 text-sm font-medium cursor-pointer ${
                    companyTab === "chat"
                      ? "bg-violet-600 text-white"
                      : "opacity-75 hover:opacity-100 hover:bg-violet-600/10"
                  }`}
                >
                  Чат и ИИ-заказ
                </button>
                <button
                  type="button"
                  onClick={() => setCompanyTab("analysis")}
                  className={`w-full text-left rounded-lg px-3 py-2 text-sm font-medium cursor-pointer ${
                    companyTab === "analysis"
                      ? "bg-violet-600 text-white"
                      : "opacity-75 hover:opacity-100 hover:bg-violet-600/10"
                  }`}
                >
                  ИИ-анализ
                </button>
                <button
                  type="button"
                  onClick={() => setCompanyTab("settings")}
                  className={`w-full text-left rounded-lg px-3 py-2 text-sm font-medium cursor-pointer ${
                    companyTab === "settings"
                      ? "bg-violet-600 text-white"
                      : "opacity-75 hover:opacity-100 hover:bg-violet-600/10"
                  }`}
                >
                  Настройки компании
                </button>
              </nav>
            )}
          </div>

          <div className="space-y-2 pt-4 border-t border-violet-500/20">
            <button
              type="button"
              onClick={() => setDarkTheme((v) => !v)}
              className={`w-full rounded-lg border px-3 py-2 text-xs font-medium cursor-pointer ${inputBg}`}
            >
              {darkTheme ? "Светлый фон" : "Тёмный фон"}
            </button>
            <button
              type="button"
              onClick={() =>
                setRole((r) => (r === "client" ? "company" : "client"))
              }
              className={`w-full rounded-lg border px-3 py-2 text-xs font-medium cursor-pointer ${inputBg}`}
            >
              Сменить роль ({role === "client" ? "→ Компания" : "→ Клиент"})
            </button>
            <button
              type="button"
              onClick={handleCreateBlankCompanyAccount}
              className="w-full rounded-lg border border-violet-500/40 bg-violet-600/15 hover:bg-violet-600/25 text-violet-300 px-3 py-2 text-xs font-medium cursor-pointer"
            >
              + Чистый демо-аккаунт компании
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full rounded-lg border border-rose-500/40 text-rose-400 hover:bg-rose-500/10 px-3 py-2 text-xs font-medium cursor-pointer"
            >
              Выйти на лендинг
            </button>
            <Link
              href="/"
              className={`block w-full rounded-lg border px-3 py-2 text-xs opacity-75 hover:opacity-100 ${inputBg}`}
            >
              ← Лендинг
            </Link>
          </div>
        </aside>

        {/* Основная область */}
        <div className="min-w-0 flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs opacity-70">
              {role === "client" ? "Client" : "Company"} /{" "}
              <span className="font-semibold opacity-100">
                {role === "client"
                  ? clientTab === "search"
                    ? "Поиск и витрина"
                    : clientTab === "chats"
                    ? "Чаты"
                    : "Мои заказы"
                  : companyTab === "dashboard"
                  ? "Dashboard"
                  : companyTab === "showcase"
                  ? "Меню, цены и склад"
                  : companyTab === "orders"
                  ? "Заказы и этапы"
                  : companyTab === "chat"
                  ? "Чат и ИИ-заказ"
                  : companyTab === "analysis"
                  ? "ИИ-анализ"
                  : "Настройки компании"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`rounded-lg border px-3 py-1 text-xs font-medium ${cardBg}`}
              >
                Валюта: {currency}
              </span>
              <span className="rounded-lg border border-violet-500/30 bg-violet-500/15 text-violet-400 px-3 py-1 text-xs font-medium">
                {role === "client" ? user.name : activeCompany.name} ·{" "}
                {role === "client" ? "Customer" : "Business"}
              </span>
            </div>
          </div>

          {/* ================= КЛИЕНТ: ПОИСК И ВИТРИНА ================= */}
          {role === "client" && clientTab === "search" && (
            <div className="space-y-6">
              <div
                className={`rounded-xl border p-4 grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr_1.2fr] gap-3 items-center ${cardBg}`}
              >
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Поиск: город, ниша, торт, шкаф, цвет..."
                  className={`rounded-lg border px-3 py-2 text-xs ${inputBg}`}
                />
                <select
                  value={cityFilter}
                  onChange={(e) => setCityFilter(e.target.value)}
                  className={`rounded-lg border px-3 py-2 text-xs ${inputBg}`}
                >
                  <option value="Все">Город: Все</option>
                  <option value="Атырау">Атырау</option>
                  <option value="Алматы">Алматы</option>
                  <option value="Астана">Астана</option>
                </select>
                <select
                  value={nicheFilter}
                  onChange={(e) => setNicheFilter(e.target.value)}
                  className={`rounded-lg border px-3 py-2 text-xs ${inputBg}`}
                >
                  <option value="Все">Направление: Все</option>
                  <option value="Мебель">Мебель</option>
                  <option value="Кондитерская">Кондитерская</option>
                  <option value="Швейный цех">Швейный цех</option>
                </select>
                <div
                  className={`rounded-lg border px-3 py-2 text-xs space-y-1 ${inputBg}`}
                >
                  <div>Цена от: до {formatMoney(maxPriceKzt)}</div>
                  <input
                    type="range"
                    min={15000}
                    max={500000}
                    step={5000}
                    value={maxPriceKzt}
                    onChange={(e) => setMaxPriceKzt(Number(e.target.value))}
                    className="w-full accent-violet-600 cursor-pointer"
                  />
                </div>
              </div>

              <div
                className={`rounded-xl border border-violet-500/30 p-4 space-y-3 ${cardBg}`}
              >
                <div>
                  <div className="text-sm font-bold text-violet-400">
                    Слепой тендер (запрос сразу в 3 компании)
                  </div>
                  <div className="text-xs opacity-70">
                    Опишите задачу один раз — заявка уйдёт в 3 подходящие
                    компании.
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    value={tenderBrief}
                    onChange={(e) => setTenderBrief(e.target.value)}
                    placeholder="Например: Торт 3 кг шоколадный или шкаф 2.4м кашемир"
                    className={`flex-1 rounded-lg border px-3 py-2 text-xs ${inputBg}`}
                  />
                  <button
                    type="button"
                    onClick={handleBlindTender}
                    className="rounded-lg bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 text-xs font-semibold cursor-pointer shrink-0"
                  >
                    Отправить в 3 компании
                  </button>
                </div>
                {tenderNotice && (
                  <div className="text-xs text-emerald-400">{tenderNotice}</div>
                )}
              </div>

              <div className="flex flex-col gap-4 max-w-4xl">
                {filteredCompanies.map((comp) => (
                  <div
                    key={comp.id}
                    onClick={() => openCompanyModal(comp)}
                    className={`rounded-2xl border p-4 flex flex-col sm:flex-row gap-4 hover:border-violet-500 transition-colors cursor-pointer ${cardBg}`}
                  >
                    <div className="w-full sm:w-44 h-36 shrink-0 rounded-xl overflow-hidden bg-gray-800">
                      <img
                        src={comp.cover}
                        alt={comp.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-base font-bold">{comp.name}</h3>
                          <span className="rounded-full bg-violet-600/20 text-violet-300 px-2.5 py-0.5 text-[11px] font-medium">
                            {comp.responseBadge}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs opacity-70">
                          <span>{comp.city}</span>
                          <span>·</span>
                          <span>{comp.niche}</span>
                          <span>·</span>
                          <span className="font-semibold text-amber-400">
                            ★ {comp.rating.toFixed(1)} ({comp.reviewsCount})
                          </span>
                          <span>·</span>
                          <span>позиций в меню: {comp.menuItems.length}</span>
                        </div>

                        <p className="text-xs opacity-80 line-clamp-2">
                          {comp.description || "Описание пока не заполнено"}
                        </p>

                        <div className="text-xs font-medium text-violet-400">
                          Радар цеха: {comp.radar}
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {comp.fixPrice7Days && (
                            <span className="rounded-md bg-emerald-500/15 text-emerald-400 px-2 py-0.5 text-[11px]">
                              Фиксация цены 7 дней
                            </span>
                          )}
                          {comp.stagePayment50 && (
                            <span className="rounded-md bg-sky-500/15 text-sky-400 px-2 py-0.5 text-[11px]">
                              Предоплата 50% / по этапам
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <div className="text-sm font-bold">
                          цена от {formatMoney(comp.priceFromKzt)}{" "}
                          <span className="text-xs font-normal opacity-60">
                            / {comp.unitLabel}
                          </span>
                        </div>
                        <span className="text-xs font-semibold text-violet-400">
                          Открыть меню и калькулятор →
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= КЛИЕНТ: ЧАТЫ ================= */}
          {role === "client" && clientTab === "chats" && (
            <div
              className={`grid grid-cols-1 md:grid-cols-[260px_1fr] rounded-2xl border overflow-hidden min-h-[460px] ${cardBg}`}
            >
              <div className="border-r border-violet-500/20 divide-y divide-violet-500/10">
                {companies.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setActiveCompanyId(c.id)}
                    className={`w-full p-3.5 text-left cursor-pointer ${
                      activeCompany.id === c.id
                        ? "bg-violet-600/20"
                        : "hover:bg-violet-600/10"
                    }`}
                  >
                    <div className="text-xs font-bold">{c.name}</div>
                    <div className="text-[11px] opacity-65 truncate mt-0.5">
                      {(chats[c.id] ?? []).slice(-1)[0]?.text ||
                        "Начать переписку"}
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex flex-col justify-between p-4 gap-4">
                <div className="border-b border-violet-500/20 pb-2.5">
                  <div className="text-sm font-bold">{activeCompany.name}</div>
                  <div className="text-[11px] opacity-70">
                    {activeCompany.radar}
                    {activeCompany.fixPrice7Days
                      ? " · Цена фиксируется на 7 дней"
                      : ""}
                  </div>
                </div>

                <div className="flex-1 space-y-2.5 overflow-y-auto max-h-80">
                  {currentChatMessages.length === 0 ? (
                    <div className="text-xs opacity-60 py-8 text-center">
                      Сообщений пока нет. Напишите детали заказа компании.
                    </div>
                  ) : (
                    currentChatMessages.map((m) => (
                      <div
                        key={m.id}
                        className={`max-w-lg rounded-xl px-3.5 py-2 text-xs ${
                          m.sender === "client"
                            ? "ml-auto bg-violet-600 text-white"
                            : m.sender === "system"
                            ? "mx-auto bg-amber-500/20 text-amber-300"
                            : `mr-auto border ${inputBg}`
                        }`}
                      >
                        <div>{m.text}</div>
                        <div className="text-[10px] opacity-70 mt-1 text-right">
                          {m.time}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="flex gap-2 pt-2 border-t border-violet-500/20">
                  <input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && chatInput.trim()) {
                        pushMessage(activeCompany.id, "client", chatInput);
                        setChatInput("");
                      }
                    }}
                    placeholder="Напишите сообщение компании..."
                    className={`flex-1 rounded-lg border px-3 py-2 text-xs ${inputBg}`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!chatInput.trim()) return;
                      pushMessage(activeCompany.id, "client", chatInput);
                      setChatInput("");
                    }}
                    className="rounded-lg bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 text-xs font-semibold cursor-pointer"
                  >
                    Отправить
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ================= КЛИЕНТ: МОИ ЗАКАЗЫ ================= */}
          {role === "client" && clientTab === "orders" && (
            <div className="space-y-4 max-w-4xl">
              {orders.map((ord) => {
                const currentIdx = STAGES.indexOf(ord.stage);
                return (
                  <div
                    key={ord.id}
                    className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold">
                          {ord.id} · {ord.title}
                        </div>
                        <div className="text-xs opacity-70">
                          {ord.companyName} ·{" "}
                          {ord.priceKzt > 0
                            ? formatMoney(ord.priceKzt)
                            : "Сумма уточняется"}
                        </div>
                      </div>
                      <span className="rounded-full bg-violet-600/20 text-violet-300 px-3 py-1 text-xs font-semibold">
                        {ord.stage}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                      {STAGES.map((st, idx) => {
                        const active = idx <= currentIdx;
                        return (
                          <div
                            key={st}
                            className={`rounded-lg border px-2.5 py-2 text-[11px] font-medium ${
                              active
                                ? "border-violet-500 bg-violet-600/20 text-violet-200"
                                : "border-violet-500/15 opacity-45"
                            }`}
                          >
                            {idx + 1}. {st}
                          </div>
                        );
                      })}
                    </div>

                    <div className="pt-3 border-t border-violet-500/20 space-y-2">
                      <div className="text-xs font-semibold">
                        Оценка выполненного заказа (1–5) и отзыв:
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() =>
                              handleReviewSubmit(
                                ord.id,
                                ord.companyId,
                                star,
                                ord.feedback || ""
                              )
                            }
                            className={`rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                              ord.score === star
                                ? "bg-amber-500 text-white"
                                : `border ${inputBg}`
                            }`}
                          >
                            ★ {star}
                          </button>
                        ))}
                        <input
                          defaultValue={ord.feedback || ""}
                          onBlur={(e) =>
                            handleReviewSubmit(
                              ord.id,
                              ord.companyId,
                              ord.score || 5,
                              e.target.value
                            )
                          }
                          placeholder="Короткий отзыв о работе..."
                          className={`flex-1 min-w-[200px] rounded-lg border px-3 py-1.5 text-xs ${inputBg}`}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
{/* BUSINESS DASHBOARD */}

{role === "company" && companyTab === "dashboard" && (
  <BusinessDashboard
    companyName={activeCompany.name}
    orders={activeCompanyOrders}
    productsCount={activeCompany.menuItems.length}
    stockCount={
      activeCompany.materials.filter(
        (item) => !item.inStock
      ).length +
      activeCompany.colors.filter(
        (item) => !item.inStock
      ).length
    }
    darkTheme={darkTheme}
    formatMoney={formatMoney}
    onOrders={() => setCompanyTab("orders")}
    onMessages={() => setCompanyTab("chat")}
    onAnalytics={() => setCompanyTab("analysis")}
    onStore={() => setCompanyTab("showcase")}
  />
)}
          {/* ================= КОМПАНИЯ: МЕНЮ, ЦЕНЫ И СКЛАД ================= */}
          {role === "company" && companyTab === "showcase" && (
            <div className="space-y-6 max-w-4xl">
              <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-bold">
                    Меню / каталог товаров, цены и радар цеха
                  </h2>
                  <select
                    value={activeCompany.id}
                    onChange={(e) => setActiveCompanyId(e.target.value)}
                    className={`rounded-lg border px-3 py-1.5 text-xs ${inputBg}`}
                  >
                    {companies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="space-y-1 text-xs">
                    <span className="opacity-70">Статус радара цеха</span>
                    <select
                      value={activeCompany.radar}
                      onChange={(e) =>
                        updateActiveCompany((c) => ({
                          ...c,
                          radar: e.target.value as LoadRadar,
                        }))
                      }
                      className={`w-full rounded-lg border px-3 py-2 text-xs ${inputBg}`}
                    >
                      <option value="Свободны — берём срочные заказы">
                        Свободны — берём срочные заказы
                      </option>
                      <option value="Обычный режим (7–14 дней)">
                        Обычный режим (7–14 дней)
                      </option>
                      <option value="Загружены на 90% — запись на следующий месяц">
                        Загружены на 90% — запись на следующий месяц
                      </option>
                    </select>
                  </label>

                  <label className="space-y-1 text-xs">
                    <span className="opacity-70">
                      Базовый прайс «цена от» (₸ за {activeCompany.unitLabel})
                    </span>
                    <input
                      type="number"
                      value={activeCompany.priceFromKzt}
                      onChange={(e) =>
                        updateActiveCompany((c) => ({
                          ...c,
                          priceFromKzt: Number(e.target.value) || 0,
                        }))
                      }
                      className={`w-full rounded-lg border px-3 py-2 text-xs ${inputBg}`}
                    />
                  </label>
                </div>

                <div className="space-y-2.5 pt-2">
                  <div className="text-xs font-bold">
                    Позиции в меню / ассортименте:
                  </div>
                  {activeCompany.menuItems.map((item) => (
                    <div
                      key={item.id}
                      className={`rounded-xl border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${inputBg}`}
                    >
                      <div className="space-y-0.5">
                        <div className="font-bold">
                          {item.name}{" "}
                          <span className="font-normal opacity-65">
                            ({item.spec})
                          </span>
                        </div>
                        <div className="opacity-75">{item.description}</div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <input
                          type="number"
                          value={item.priceKzt}
                          onChange={(e) =>
                            handleMenuItemPriceChange(
                              item.id,
                              Number(e.target.value)
                            )
                          }
                          className={`w-28 rounded-lg border px-2.5 py-1.5 text-xs ${cardBg}`}
                        />
                        <span className="opacity-70">₸</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveMenuItem(item.id)}
                          className="rounded-lg border border-rose-500/40 text-rose-400 px-2.5 py-1.5 cursor-pointer"
                        >
                          Удалить
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-violet-500/20 space-y-2 text-xs">
                  <div className="font-bold">
                    Добавить позицию в меню / каталог:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      value={newItemName}
                      onChange={(e) => setNewItemName(e.target.value)}
                      placeholder="Название позиции"
                      className={`rounded-lg border px-3 py-2 ${inputBg}`}
                    />
                    <input
                      value={newItemSpec}
                      onChange={(e) => setNewItemSpec(e.target.value)}
                      placeholder="Вес / размер"
                      className={`rounded-lg border px-3 py-2 ${inputBg}`}
                    />
                    <input
                      type="number"
                      value={newItemPrice}
                      onChange={(e) => setNewItemPrice(e.target.value)}
                      placeholder="Цена в ₸"
                      className={`rounded-lg border px-3 py-2 ${inputBg}`}
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      value={newItemDesc}
                      onChange={(e) => setNewItemDesc(e.target.value)}
                      placeholder="Краткое описание состава или характеристик..."
                      className={`flex-1 rounded-lg border px-3 py-2 ${inputBg}`}
                    />
                    <button
                      type="button"
                      onClick={handleAddMenuItem}
                      className="rounded-lg bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 font-semibold cursor-pointer shrink-0"
                    >
                      + Добавить в меню
                    </button>
                  </div>
                </div>
              </div>

              <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
                <div className="text-sm font-bold">
                  Наличие на складе (клиент видит это в калькуляторе и вкладке
                  наличия)
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-2">
                    <div className="font-semibold opacity-70">Материалы</div>
                    {activeCompany.materials.map((m, idx) => (
                      <label
                        key={m.name}
                        className={`flex items-center justify-between rounded-lg border px-3 py-2 cursor-pointer ${inputBg}`}
                      >
                        <span>{m.name}</span>
                        <input
                          type="checkbox"
                          checked={m.inStock}
                          onChange={() => toggleStockItem("materials", idx)}
                          className="accent-violet-600"
                        />
                      </label>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <div className="font-semibold opacity-70">Цвета</div>
                    {activeCompany.colors.map((col, idx) => (
                      <label
                        key={col.name}
                        className={`flex items-center justify-between rounded-lg border px-3 py-2 cursor-pointer ${inputBg}`}
                      >
                        <span>{col.name}</span>
                        <input
                          type="checkbox"
                          checked={col.inStock}
                          onChange={() => toggleStockItem("colors", idx)}
                          className="accent-violet-600"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= КОМПАНИЯ: ЗАКАЗЫ И ЭТАПЫ ================= */}
          {role === "company" && companyTab === "orders" && (
            <div className="space-y-3 max-w-4xl">
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${cardBg}`}
                >
                  <div>
                    <div className="text-sm font-bold">
                      {ord.id} · {ord.title}
                    </div>
                    <div className="text-xs opacity-70">
                      {ord.companyName} ·{" "}
                      {ord.priceKzt > 0
                        ? formatMoney(ord.priceKzt)
                        : "Сумма уточняется"}
                    </div>
                  </div>
                  <select
                    value={ord.stage}
                    onChange={(e) =>
                      handleStageChange(ord.id, e.target.value as OrderStage)
                    }
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${inputBg}`}
                  >
                    {STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}

          {/* ================= КОМПАНИЯ: ЧАТ И ИИ-КАРТОЧКА ЗАКАЗА ================= */}
          {role === "company" && companyTab === "chat" && (
            <div className="space-y-4 max-w-4xl">
              <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-violet-500/20 pb-3">
                  <div>
                    <div className="text-sm font-bold">
                      Чат с клиентом и ИИ-помощник · {activeCompany.name}
                    </div>
                    <div className="text-[11px] opacity-70">
                      Черновик собирается только из слов клиента и правил цеха —
                      без выдуманных деталей
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleAskAiInOrderChat(
                          "Какие данные ещё не написал клиент?"
                        )
                      }
                      className="rounded-lg border border-violet-500/40 bg-violet-500/15 hover:bg-violet-500/25 text-violet-200 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      ИИ: что уточнить
                    </button>
                    <button
                      type="button"
                      onClick={handleBuildOrderCardFromChat}
                      disabled={chatOrderLoading}
                      className="rounded-lg bg-violet-600 hover:bg-violet-500 text-white px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      {chatOrderLoading
                        ? "ИИ проверяет..."
                        : "ИИ: собрать карточку заказа"}
                    </button>
                  </div>
                </div>

                {chatOrderCard && (
                  <div className="rounded-xl border border-violet-500/40 bg-violet-600/10 p-4 space-y-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-bold text-sm text-violet-300">
                        Черновик заказа: {chatOrderCard.title}
                      </div>
                      <div className="font-bold text-emerald-400">
                        {chatOrderCard.priceKzt > 0
                          ? `Упомянуто в чате: ~${formatMoney(
                              chatOrderCard.priceKzt
                            )}`
                          : "Сумма не указана"}{" "}
                        · Срок: {chatOrderCard.deadlineNote}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="font-semibold text-zinc-200">
                        Подтверждено в переписке:
                      </div>
                      <ul className="list-disc list-inside space-y-1 opacity-90">
                        {chatOrderCard.confirmedItems.map((line, i) => (
                          <li key={i}>{line}</li>
                        ))}
                      </ul>
                    </div>

                    {chatOrderCard.missingItems.length > 0 && (
                      <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 p-3 space-y-1 text-amber-200">
                        <div className="font-semibold">
                          Не хватает в сообщениях клиента (не выдумано):
                        </div>
                        <ul className="list-disc list-inside space-y-0.5">
                          {chatOrderCard.missingItems.map((miss, i) => (
                            <li key={i}>{miss}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {chatOrderCard.companyRules.length > 0 && (
                      <div className="text-[11px] opacity-75">
                        Условия мастерской:{" "}
                        {chatOrderCard.companyRules.join(" · ")}
                      </div>
                    )}

                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleCreateOrderFromCard}
                        className="rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-1.5 font-semibold cursor-pointer"
                      >
                        Создать заказ в трекере
                      </button>
                      <button
                        type="button"
                        onClick={() => setChatOrderCard(null)}
                        className="opacity-70 hover:opacity-100 px-2 py-1 cursor-pointer"
                      >
                        Скрыть
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {templates.map((tpl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        pushMessage(activeCompany.id, "company", tpl)
                      }
                      className="rounded-lg border border-violet-500/30 bg-violet-500/15 hover:bg-violet-500/25 text-violet-300 px-3 py-1.5 text-xs text-left cursor-pointer"
                    >
                      Шаблон #{idx + 1}: {tpl.slice(0, 40)}…
                    </button>
                  ))}
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {currentChatMessages.map((m) => (
                    <div
                      key={m.id}
                      className={`max-w-lg rounded-xl px-3.5 py-2 text-xs ${
                        m.sender === "company"
                          ? "ml-auto bg-violet-600 text-white"
                          : m.sender === "ai"
                          ? "mr-auto border border-violet-500/40 bg-violet-500/15 text-violet-100"
                          : m.sender === "system"
                          ? "mx-auto bg-amber-500/20 text-amber-300"
                          : `mr-auto border ${inputBg}`
                      }`}
                    >
                      {m.sender === "ai" && (
                        <div className="text-[10px] font-semibold text-violet-300 mb-0.5">
                          ИИ-помощник
                        </div>
                      )}
                      <div>{m.text}</div>
                      <div className="text-[10px] opacity-70 mt-1 text-right">
                        {m.time}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <div className="flex gap-2">
                    <input
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && chatInput.trim()) {
                          pushMessage(activeCompany.id, "company", chatInput);
                          setChatInput("");
                        }
                      }}
                      placeholder="Ответить клиенту..."
                      className={`flex-1 rounded-lg border px-3 py-2 text-xs ${inputBg}`}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!chatInput.trim()) return;
                        pushMessage(activeCompany.id, "company", chatInput);
                        setChatInput("");
                      }}
                      className="rounded-lg bg-violet-600 hover:bg-violet-500 text-white px-3.5 py-2 text-xs font-semibold cursor-pointer"
                    >
                      Клиенту
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <input
                      value={aiChatPrompt}
                      onChange={(e) => setAiChatPrompt(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleAskAiInOrderChat();
                        }
                      }}
                      placeholder="Спросить ИИ по этому чату..."
                      className={`flex-1 rounded-lg border px-3 py-2 text-xs ${inputBg}`}
                    />
                    <button
                      type="button"
                      onClick={() => handleAskAiInOrderChat()}
                      className="rounded-lg border border-violet-500/40 bg-violet-500/20 hover:bg-violet-500/30 text-violet-200 px-3.5 py-2 text-xs font-semibold cursor-pointer"
                    >
                      Спросить ИИ
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= КОМПАНИЯ: ИИ-АНАЛИЗ В ВИДЕ ЧАТА ================= */}
          {role === "company" && companyTab === "analysis" && (
            <div
              className={`rounded-2xl border p-5 space-y-4 max-w-4xl ${cardBg}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold">
                    ИИ-анализ (чат) · {activeCompany.name}
                  </h2>
                  <div className="text-xs opacity-70">
                    Только подтверждённые цифрами данные и честные пометки о
                    недостающей информации
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className={`rounded-xl border p-3.5 ${inputBg}`}>
                  <div className="opacity-65">Заказов компании</div>
                  <div className="text-lg font-bold mt-1">
                    {activeCompanyOrders.length}
                  </div>
                </div>
                <div className={`rounded-xl border p-3.5 ${inputBg}`}>
                  <div className="opacity-65">Сумма по заказам</div>
                  <div className="text-lg font-bold mt-1 text-violet-400">
                    {formatMoney(confirmedOrdersSumKzt)}
                  </div>
                </div>
                <div className={`rounded-xl border p-3.5 ${inputBg}`}>
                  <div className="opacity-65">Факт расходов и маржи</div>
                  <div className="text-xs font-semibold mt-1.5 text-amber-300">
                    Не занесены в заказах
                  </div>
                </div>
              </div>

              <div className={`rounded-xl border p-4 space-y-3 text-xs ${inputBg}`}>
                <div className="space-y-2.5 max-h-80 overflow-y-auto">
                  {analystMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`rounded-xl p-3.5 whitespace-pre-line leading-relaxed ${
                        msg.sender === "user"
                          ? "ml-auto max-w-xl bg-violet-600 text-white"
                          : `mr-auto max-w-2xl border ${cardBg}`
                      }`}
                    >
                      <div className="text-[10px] font-semibold opacity-75 mb-1">
                        {msg.sender === "user" ? "Вы" : "ИИ-аналитик"} ·{" "}
                        {msg.time}
                      </div>
                      <div>{msg.text}</div>
                    </div>
                  ))}
                  {analysisLoading && (
                    <div className="text-xs opacity-70">
                      ИИ сверяет данные...
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {[
                    "Как сейчас заполнено описание компании и витрина?",
                    "Чего не хватает в данных по заказам и марже?",
                    "Какие позиции сейчас не в наличии на складе?",
                  ].map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleSendAnalystQuestion(q)}
                      className="rounded-lg border border-violet-500/30 bg-violet-500/10 hover:bg-violet-500/20 text-violet-300 px-2.5 py-1 text-[11px] cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>

                <div className="flex gap-2 pt-2 border-t border-violet-500/20">
                  <input
                    value={analystQuestion}
                    onChange={(e) => setAnalystQuestion(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleSendAnalystQuestion();
                      }
                    }}
                    placeholder="Напишите вопрос ИИ-аналитику в чат..."
                    className={`flex-1 rounded-lg border px-3 py-2 text-xs ${cardBg}`}
                  />
                  <button
                    type="button"
                    onClick={() => handleSendAnalystQuestion()}
                    disabled={analysisLoading}
                    className="rounded-lg bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 text-xs font-semibold cursor-pointer"
                  >
                    Отправить
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ================= КОМПАНИЯ: НАСТРОЙКИ КОМПАНИИ ================= */}
          {role === "company" && companyTab === "settings" && (
            <div
              className={`rounded-2xl border p-5 space-y-5 max-w-2xl text-xs ${cardBg}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold">
                  Настройки компании и описания
                </h2>
                <select
                  value={activeCompany.id}
                  onChange={(e) => setActiveCompanyId(e.target.value)}
                  className={`rounded-lg border px-3 py-1.5 text-xs ${inputBg}`}
                >
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <label className="block space-y-1">
                <span className="opacity-70">Название компании</span>
                <input
                  value={activeCompany.name}
                  onChange={(e) =>
                    updateActiveCompany((c) => ({
                      ...c,
                      name: e.target.value,
                    }))
                  }
                  className={`w-full rounded-lg border px-3 py-2 ${inputBg}`}
                />
              </label>

              <label className="block space-y-1">
                <span className="opacity-70">
                  Описание компании (график работы, условия и детали)
                </span>
                <textarea
                  rows={3}
                  value={activeCompany.description}
                  onChange={(e) =>
                    updateActiveCompany((c) => ({
                      ...c,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Напишите, чем занимается мастерская, график работы, сроки и условия..."
                  className={`w-full rounded-lg border px-3 py-2 ${inputBg}`}
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="opacity-70">Город</span>
                  <input
                    value={activeCompany.city}
                    onChange={(e) =>
                      updateActiveCompany((c) => ({
                        ...c,
                        city: e.target.value,
                      }))
                    }
                    className={`w-full rounded-lg border px-3 py-2 ${inputBg}`}
                  />
                </label>
                <label className="space-y-1">
                  <span className="opacity-70">Бейдж скорости ответа</span>
                  <input
                    value={activeCompany.responseBadge}
                    onChange={(e) =>
                      updateActiveCompany((c) => ({
                        ...c,
                        responseBadge: e.target.value,
                      }))
                    }
                    className={`w-full rounded-lg border px-3 py-2 ${inputBg}`}
                  />
                </label>
              </div>

              <div className="flex flex-wrap gap-4 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activeCompany.fixPrice7Days}
                    onChange={(e) =>
                      updateActiveCompany((c) => ({
                        ...c,
                        fixPrice7Days: e.target.checked,
                      }))
                    }
                    className="accent-violet-600"
                  />
                  Фиксирую цену на 7 дней после расчёта в чате
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activeCompany.stagePayment50}
                    onChange={(e) =>
                      updateActiveCompany((c) => ({
                        ...c,
                        stagePayment50: e.target.checked,
                      }))
                    }
                    className="accent-violet-600"
                  />
                  Предоплата 50% / оплата по этапам
                </label>
              </div>

              <div className="flex items-center justify-between gap-4 pt-2 border-t border-violet-500/20">
                <span>Тема оформления</span>
                <button
                  type="button"
                  onClick={() => setDarkTheme((v) => !v)}
                  className="rounded-lg bg-violet-600 text-white px-3.5 py-1.5 font-semibold cursor-pointer"
                >
                  {darkTheme ? "Тёмная (активна)" : "Светлая (активна)"}
                </button>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span>Валюта отображения</span>
                <div className="flex gap-2">
                  {(["₸", "₽", "$"] as Currency[]).map((cur) => (
                    <button
                      key={cur}
                      type="button"
                      onClick={() => setCurrency(cur)}
                      className={`rounded-lg px-3 py-1.5 font-semibold cursor-pointer ${
                        currency === cur
                          ? "bg-violet-600 text-white"
                          : `border ${inputBg}`
                      }`}
                    >
                      {cur}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-violet-500/20">
                <div className="font-semibold">Новый авто-шаблон ответа</div>
                <div className="flex gap-2">
                  <input
                    value={newTemplate}
                    onChange={(e) => setNewTemplate(e.target.value)}
                    placeholder="Например: Отправим прайс и замер в течение 20 минут"
                    className={`flex-1 rounded-lg border px-3 py-2 ${inputBg}`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newTemplate.trim()) return;
                      setTemplates((prev) => [...prev, newTemplate.trim()]);
                      setNewTemplate("");
                      setSettingsSavedNotice("Шаблон добавлен");
                    }}
                    className="rounded-lg bg-violet-600 text-white px-3.5 py-2 font-semibold cursor-pointer"
                  >
                    Сохранить
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSettingsSavedNotice(
                      "Все изменения компании сохранены в текущем сеансе"
                    )
                  }
                  className="mt-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 font-semibold cursor-pointer"
                >
                  Сохранить настройки компании
                </button>
                {settingsSavedNotice && (
                  <div className="text-emerald-400">{settingsSavedNotice}</div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ================= МОДАЛКА КОМПАНИИ (МЕНЮ + БЫСТРЫЙ КАЛЬКУЛЯТОР) ================= */}
        {modalCompany && (
          <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
            <div
              className={`w-full max-w-3xl rounded-2xl border overflow-hidden max-h-[90vh] flex flex-col ${cardBg}`}
            >
              <div className="p-5 border-b border-violet-500/20 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-xs text-violet-400 font-medium">
                    {modalCompany.city} · {modalCompany.niche} ·{" "}
                    {modalCompany.responseBadge}
                  </div>
                  <h2 className="text-xl font-bold">{modalCompany.name}</h2>
                  <p className="text-xs opacity-75">{modalCompany.description}</p>
                  <div className="text-xs opacity-65 pt-0.5">
                    ★ {modalCompany.rating.toFixed(1)} ({modalCompany.reviewsCount}{" "}
                    отз.) · цена от {formatMoney(modalCompany.priceFromKzt)} /{" "}
                    {modalCompany.unitLabel} · {modalCompany.radar}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setModalCompanyId(null)}
                  className="text-sm px-2 py-1 rounded-lg hover:bg-violet-600/20 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="flex border-b border-violet-500/20 px-5 overflow-x-auto text-xs font-medium">
                {[
                  {
                    id: "menu",
                    label: `Меню и позиции (${modalCompany.menuItems.length})`,
                  },
                  {
                    id: "reviews",
                    label: `Отзывы (${modalCompany.reviews.length})`,
                  },
                  { id: "materials", label: "Материалы и цвета в наличии" },
                  { id: "calc", label: "Калькулятор цены и сроков" },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() =>
                      setModalTab(
                        t.id as "menu" | "reviews" | "materials" | "calc"
                      )
                    }
                    className={`px-4 py-3 border-b-2 -mb-px shrink-0 cursor-pointer ${
                      modalTab === t.id
                        ? "border-violet-500 text-violet-400 font-semibold"
                        : "border-transparent opacity-65"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="p-5 overflow-y-auto flex-1 space-y-4 text-xs">
                {modalTab === "menu" && (
                  <div className="space-y-3">
                    {modalCompany.menuItems.map((item) => (
                      <div
                        key={item.id}
                        className={`rounded-xl border p-3 flex flex-col sm:flex-row gap-3.5 items-stretch sm:items-center ${inputBg}`}
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full sm:w-24 h-24 rounded-lg object-cover shrink-0"
                        />
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="font-bold text-sm">{item.name}</div>
                            <div className="text-violet-400 font-bold text-sm">
                              {formatMoney(item.priceKzt)}
                            </div>
                          </div>
                          <div className="text-[11px] opacity-65">
                            {item.spec}
                          </div>
                          <p className="opacity-80">{item.description}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            goToChat(
                              modalCompany.id,
                              `Хочу заказать: ${item.name} (${item.spec}) — ${formatMoney(
                                item.priceKzt
                              )}`
                            )
                          }
                          className="rounded-lg bg-violet-600 hover:bg-violet-500 text-white px-3 py-2 font-semibold cursor-pointer shrink-0"
                        >
                          Заказать →
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {modalTab === "reviews" && (
                  <div className="space-y-3">
                    {modalCompany.reviews.map((r) => (
                      <div
                        key={r.id}
                        className={`rounded-xl border p-3.5 space-y-1 ${inputBg}`}
                      >
                        <div className="font-semibold">
                          {r.author} · ★ {r.rating}
                        </div>
                        <p className="opacity-80">{r.comment}</p>
                      </div>
                    ))}
                  </div>
                )}

                {modalTab === "materials" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="font-semibold">Материалы</div>
                      {modalCompany.materials.map((m) => (
                        <div
                          key={m.name}
                          className={`flex items-center justify-between rounded-lg border px-3 py-2 ${inputBg}`}
                        >
                          <span>{m.name}</span>
                          <span
                            className={
                              m.inStock
                                ? "text-emerald-400 font-medium"
                                : "opacity-50"
                            }
                          >
                            {m.inStock ? "В наличии" : "Нет на складе"}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="space-y-2">
                      <div className="font-semibold">Цвета</div>
                      {modalCompany.colors.map((c) => (
                        <div
                          key={c.name}
                          className={`flex items-center justify-between rounded-lg border px-3 py-2 ${inputBg}`}
                        >
                          <span>{c.name}</span>
                          <span
                            className={
                              c.inStock
                                ? "text-emerald-400 font-medium"
                                : "opacity-50"
                            }
                          >
                            {c.inStock ? "В наличии" : "Нет на складе"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {modalTab === "calc" && sliderEstimate && (
                  <div className="space-y-4 max-w-xl">
                    <div className={`rounded-xl border p-3.5 space-y-2 ${inputBg}`}>
                      <div className="flex items-center justify-between font-semibold">
                        <span>
                          {modalCompany.unitLabel === "м²"
                            ? "Площадь изделия (м²)"
                            : modalCompany.unitLabel === "кг"
                            ? "Вес торта / десерта (кг)"
                            : "Количество изделий (шт.)"}
                        </span>
                        <span className="text-violet-400 font-bold">
                          {calcVolume}{" "}
                          {modalCompany.unitLabel === "изделие"
                            ? "шт."
                            : modalCompany.unitLabel}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={modalCompany.unitLabel === "изделие" ? 20 : 12}
                        step={modalCompany.unitLabel === "кг" ? 0.5 : 1}
                        value={calcVolume}
                        onChange={(e) => setCalcVolume(Number(e.target.value))}
                        className="w-full accent-violet-600 cursor-pointer"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="space-y-1">
                        <span className="opacity-70">Материал / основа</span>
                        <select
                          value={calcMaterial}
                          onChange={(e) => setCalcMaterial(e.target.value)}
                          className={`w-full rounded-lg border px-3 py-2 ${inputBg}`}
                        >
                          {modalCompany.materials.map((m) => (
                            <option key={m.name} value={m.name}>
                              {m.name}{" "}
                              {m.inStock ? "(в наличии)" : "(нет на складе)"}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="space-y-1">
                        <span className="opacity-70">Цвет / оформление</span>
                        <select
                          value={calcColor}
                          onChange={(e) => setCalcColor(e.target.value)}
                          className={`w-full rounded-lg border px-3 py-2 ${inputBg}`}
                        >
                          {modalCompany.colors.map((c) => (
                            <option key={c.name} value={c.name}>
                              {c.name}{" "}
                              {c.inStock ? "(в наличии)" : "(нет на складе)"}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className={`rounded-xl border p-3.5 space-y-2 ${inputBg}`}>
                      <div className="font-semibold">Срочность изготовления</div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setCalcUrgent(false)}
                          className={`rounded-lg px-3 py-2 font-medium cursor-pointer ${
                            !calcUrgent
                              ? "bg-violet-600 text-white"
                              : `border ${cardBg}`
                          }`}
                        >
                          Обычный режим
                        </button>
                        <button
                          type="button"
                          onClick={() => setCalcUrgent(true)}
                          className={`rounded-lg px-3 py-2 font-medium cursor-pointer ${
                            calcUrgent
                              ? "bg-violet-600 text-white"
                              : `border ${cardBg}`
                          }`}
                        >
                          Срочно (+20%)
                        </button>
                      </div>
                    </div>

                    <div className="rounded-xl border border-violet-500/30 bg-violet-500/15 p-3.5 space-y-1.5">
                      <div className="font-bold text-sm text-violet-300">
                        Ориентир: {formatMoney(sliderEstimate.totalPriceKzt)} ·{" "}
                        {sliderEstimate.daysLabel}
                      </div>
                      {sliderEstimate.outOfStockWarnings.map((warn, i) => (
                        <div key={i} className="text-amber-300">
                          Внимание: {warn} — срок может увеличиться под заказ.
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          goToChat(modalCompany.id, sliderEstimate.draftText)
                        }
                        className="pt-1 font-semibold text-violet-300 hover:underline cursor-pointer"
                      >
                        Отправить этот расчёт в чат компании →
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-4 border-t border-violet-500/20 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => goToChat(modalCompany.id)}
                  className="rounded-lg bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  Написать в чат
                </button>
                <button
                  type="button"
                  onClick={() => setModalCompanyId(null)}
                  className="text-xs opacity-70 hover:opacity-100 cursor-pointer"
                >
                  Закрыть
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}