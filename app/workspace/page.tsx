"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import BusinessDashboard from "../../components/BusinessDashboard";

type Role = "client" | "company";

type Currency = "₸" | "$" | "₽";

type Tab =
  | "dashboard"
  | "marketplace"
  | "favorites"
  | "messages"
  | "orders"
  | "store"
  | "inventory"
  | "finance"
  | "analyst"
  | "subscription"
  | "settings"
  | "tender";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
}

interface StockItem {
  name: string;
  available: boolean;
}

interface Company {
  id: string;
  name: string;
  city: string;
  category: string;
  description: string;
  image: string;
  rating: number;
  price: number;
  unit: string;
  status: string;
  products: Product[];
  stock: StockItem[];
}

interface Expense {
  id: string;
  name: string;
  amount: number;
}

interface Order {
  id: string;
  companyId: string;
  title: string;
  priceKzt: number;
  paid: number;
  stage: string;
  expenses: Expense[];
  rating?: number;
  review?: string;
}

interface Message {
  id: string;
  companyId: string;
  sender: Role | "system";
  text: string;
  time: string;
}

interface WorkspaceData {
  companies: Company[];
  orders: Order[];
  favorites: string[];
  messages: Message[];
}

const STORAGE_KEY = "orderpilot_workspace_v2";

const AUTH_KEY = "orderpilot_auth_user_v1";

const STAGES = [
  "Заявка принята",
  "Замер / ТЗ",
  "Закуп материалов",
  "В работе",
  "Готово к выдаче",
  "Оценка 1–5",
];

const STAGE_NAMES = [
  "New order",
  "Specifications",
  "Materials",
  "In production",
  "Ready for delivery",
  "Completed / Review",
];

const initialCompanies: Company[] = [
  {
    id: "comp-1",
    name: "Zhiһaz Studio",
    city: "Atyrau",
    category: "Furniture",
    description:
      "Custom kitchens, wardrobes and contemporary furniture designed around your space.",
    image:
      "https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=900&q=80",
    rating: 5,
    price: 240000,
    unit: "m²",
    status: "7–14 days",
    products: [
      {
        id: "p1",
        name: "Cashmere Sliding Wardrobe",
        description: "240 × 240 × 60 cm",
        price: 290000,
      },
      {
        id: "p2",
        name: "Custom Corner Kitchen",
        description: "Made to individual measurements",
        price: 680000,
      },
    ],
    stock: [
      { name: "Laminated board 18 mm", available: true },
      { name: "MDF", available: true },
      { name: "Blum hardware", available: true },
      { name: "Cashmere", available: true },
      { name: "Graphite", available: true },
    ],
  },
  {
    id: "comp-2",
    name: "Sweet Atelier",
    city: "Almaty",
    category: "Bakery",
    description:
      "Handcrafted cakes, chocolate desserts and personalized birthday creations.",
    image:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80",
    rating: 4.9,
    price: 18000,
    unit: "kg",
    status: "Available now",
    products: [
      {
        id: "p3",
        name: "Chocolate Truffle Cake",
        description: "Belgian chocolate, 2 kg",
        price: 32000,
      },
      {
        id: "p4",
        name: "Personalized Bento Cake",
        description: "500 g with custom decoration",
        price: 9500,
      },
    ],
    stock: [
      { name: "Belgian chocolate", available: true },
      { name: "Mascarpone", available: true },
      { name: "Berry filling", available: false },
    ],
  },
  {
    id: "comp-3",
    name: "Astana Stitch Lab",
    city: "Astana",
    category: "Fashion",
    description:
      "Custom tailoring, suits, professional uniforms and clothing alterations.",
    image:
      "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=900&q=80",
    rating: 4.7,
    price: 35000,
    unit: "item",
    status: "Next month",
    products: [
      {
        id: "p5",
        name: "Tailored Suit",
        description: "Jacket and trousers",
        price: 55000,
      },
    ],
    stock: [
      { name: "Premium wool", available: true },
      { name: "Cotton", available: true },
      { name: "Silk lining", available: false },
    ],
  },
  {
    id: "comp-4",
    name: "Forma Interiors",
    city: "Almaty",
    category: "Furniture",
    description:
      "Minimalist custom furniture, shelves, tables and modern interior solutions.",
    image:
      "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=900&q=80",
    rating: 4.8,
    price: 185000,
    unit: "m²",
    status: "Available now",
    products: [
      {
        id: "p6",
        name: "Modern Dining Table",
        description: "Natural wood finish",
        price: 195000,
      },
    ],
    stock: [
      { name: "Natural oak", available: true },
      { name: "Walnut", available: true },
    ],
  },
  {
    id: "comp-5",
    name: "Bloom Studio",
    city: "Atyrau",
    category: "Flowers",
    description:
      "Personalized bouquets, event decorations and thoughtful floral gifts.",
    image:
      "https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=80",
    rating: 4.9,
    price: 15000,
    unit: "item",
    status: "Available now",
    products: [
      {
        id: "p7",
        name: "Signature Bouquet",
        description: "Seasonal flowers",
        price: 25000,
      },
    ],
    stock: [
      { name: "Roses", available: true },
      { name: "Tulips", available: true },
    ],
  },
  {
    id: "comp-6",
    name: "Woodcraft KZ",
    city: "Astana",
    category: "Furniture",
    description:
      "Custom wooden furniture and handcrafted interior accessories.",
    image:
      "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=900&q=80",
    rating: 4.8,
    price: 190000,
    unit: "m²",
    status: "7–14 days",
    products: [
      {
        id: "p8",
        name: "Oak Wardrobe",
        description: "Made to measure",
        price: 325000,
      },
    ],
    stock: [
      { name: "Oak", available: true },
      { name: "Pine", available: true },
    ],
  },
];

const initialData: WorkspaceData = {
  companies: initialCompanies,
  favorites: [],
  orders: [
    {
      id: "ORD-201",
      companyId: "comp-1",
      title: "Cashmere Sliding Wardrobe",
      priceKzt: 290000,
      paid: 145000,
      stage: STAGES[3],
      expenses: [
        {
          id: "e1",
          name: "Materials",
          amount: 110000,
        },
        {
          id: "e2",
          name: "Hardware",
          amount: 25000,
        },
      ],
    },
    {
      id: "ORD-202",
      companyId: "comp-1",
      title: "Custom Kitchen",
      priceKzt: 850000,
      paid: 425000,
      stage: STAGES[2],
      expenses: [
        {
          id: "e3",
          name: "MDF and fittings",
          amount: 320000,
        },
      ],
    },
    {
      id: "ORD-203",
      companyId: "comp-1",
      title: "Office Storage Cabinet",
      priceKzt: 180000,
      paid: 180000,
      stage: STAGES[4],
      expenses: [
        {
          id: "e4",
          name: "Materials and labor",
          amount: 115000,
        },
      ],
    },
  ],
  messages: [
    {
      id: "m1",
      companyId: "comp-1",
      sender: "company",
      text: "Welcome! What would you like us to create?",
      time: "12:05",
    },
    {
      id: "m2",
      companyId: "comp-1",
      sender: "client",
      text: "I need a wardrobe, 240 cm wide, cashmere color. Budget: 290000 ₸. Delivery in 14 days.",
      time: "12:07",
    },
  ],
};

const businessMenu: [Tab, string, string][] = [
  ["dashboard", "Dashboard", "▦"],
  ["orders", "Orders", "▤"],
  ["messages", "Messages", "◯"],
  ["store", "My Store", "◇"],
  ["inventory", "Inventory", "□"],
  ["finance", "Finance", "↗"],
  ["analyst", "Business Analyst", "✦"],
  ["subscription", "Subscription", "♢"],
  ["settings", "Settings", "⚙"],
];

const customerMenu: [Tab, string, string][] = [
  ["marketplace", "Marketplace", "▦"],
  ["favorites", "Favorites", "♡"],
  ["messages", "Messages", "◯"],
  ["orders", "My Orders", "▤"],
  ["tender", "Smart Tender", "✦"],
  ["settings", "Settings", "⚙"],
];

function getId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function totalExpenses(order: Order) {
  return order.expenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );
}

export default function WorkspacePage() {
  const [data, setData] = useState<WorkspaceData>(initialData);

  const [ready, setReady] = useState(false);

  const [role, setRole] = useState<Role>("client");

  const [tab, setTab] = useState<Tab>("marketplace");

  const [dark, setDark] = useState(true);

  const [currency, setCurrency] = useState<Currency>("₸");

  const [activeId, setActiveId] = useState("comp-1");

  const [selectedId, setSelectedId] = useState<string | null>(
    null
  );

  const [search, setSearch] = useState("");

  const [category, setCategory] = useState("All");

  const [city, setCity] = useState("All");

  const [sort, setSort] = useState("Recommended");

  const [maxPrice, setMaxPrice] = useState(1000000);

  const [chat, setChat] = useState("");

  const [draft, setDraft] = useState<{
    title: string;
    price: string;
    details: string;
  } | null>(null);

  const [question, setQuestion] = useState("");

  const [answer, setAnswer] = useState("");

  const [tender, setTender] = useState("");

  const [tenderCategory, setTenderCategory] =
    useState("Furniture");

  const [notice, setNotice] = useState("");

  const [productName, setProductName] = useState("");

  const [productPrice, setProductPrice] = useState("");

  const [productDesc, setProductDesc] = useState("");

  const [stockName, setStockName] = useState("");

  const [expenseName, setExpenseName] = useState("");

  const [expenseAmount, setExpenseAmount] = useState("");

  const [financeId, setFinanceId] = useState("");

  const [volume, setVolume] = useState(1);

  const [urgent, setUrgent] = useState(false);

  const [menuOpen, setMenuOpen] = useState(false);

  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        if (
          Array.isArray(parsed.companies) &&
          parsed.companies.length > 0 &&
          Array.isArray(parsed.orders) &&
          Array.isArray(parsed.messages) &&
          Array.isArray(parsed.favorites)
        ) {
          setData(parsed);
        }
      }

      const auth = JSON.parse(
        localStorage.getItem(AUTH_KEY) || "{}"
      );

      if (auth.role === "company") {
        setRole("company");
        setTab("dashboard");

        if (auth.companyId) {
          setActiveId(auth.companyId);
        }
      }

      const savedTheme = localStorage.getItem(
        "orderpilot_theme"
      );

      if (savedTheme === "light") {
        setDark(false);
      }
    } catch {
      setStorageError(true);
    }

    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(data)
      );

      localStorage.setItem(
        "orderpilot_theme",
        dark ? "dark" : "light"
      );
    } catch {
      setStorageError(true);
    }
  }, [data, ready, dark]);

  const company =
    data.companies.find((item) => item.id === activeId) ||
    data.companies[0];

  const selected = data.companies.find(
    (item) => item.id === selectedId
  );

  const companyOrders = data.orders.filter(
    (order) => order.companyId === company.id
  );

  const shownOrders =
    role === "company" ? companyOrders : data.orders;

  const messages = data.messages.filter(
    (message) => message.companyId === company.id
  );

  const menu =
    role === "company" ? businessMenu : customerMenu;

  const activeLabel = menu.find(
    (item) => item[0] === tab
  )?.[1];

  const money = (value: number) => {
    const rates = {
      "₸": 1,
      "$": 0.0021,
      "₽": 0.2,
    };

    const result = Math.round(value * rates[currency]);

    return `${result.toLocaleString("en-US")} ${currency}`;
  };

  const shell = dark
    ? "bg-[#080A12] text-[#F8FAFC]"
    : "bg-[#F5F7FB] text-zinc-900";

  const card = dark
    ? "bg-[#111421] border-white/[0.08]"
    : "bg-white border-zinc-200";

  const subtle = dark
    ? "bg-white/[0.035] border-white/[0.07]"
    : "bg-zinc-50 border-zinc-200";

  const muted = dark ? "text-zinc-400" : "text-zinc-600";

  const field = `min-w-0 rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-violet-500 ${
    dark
      ? "bg-[#171B2A] border-white/10 text-white"
      : "bg-white border-zinc-300 text-zinc-900"
  }`;

  const primary =
    "cursor-pointer rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:opacity-50";

  const secondary = `cursor-pointer rounded-xl border px-4 py-3 text-sm font-medium transition hover:border-violet-500/50 ${subtle}`;

  const panel = `rounded-2xl border p-5 sm:p-6 ${card}`;

  const totalValue = companyOrders.reduce(
    (sum, order) => sum + order.priceKzt,
    0
  );

  const received = companyOrders.reduce(
    (sum, order) => sum + order.paid,
    0
  );

  const expenses = companyOrders.reduce(
    (sum, order) => sum + totalExpenses(order),
    0
  );

  const outstanding = companyOrders.reduce(
    (sum, order) =>
      sum + Math.max(0, order.priceKzt - order.paid),
    0
  );

  const financeOrder =
    companyOrders.find((order) => order.id === financeId) ||
    companyOrders[0];

  const categories = [
    "All",
    ...Array.from(
      new Set(data.companies.map((c) => c.category))
    ),
  ];

  const cities = [
    "All",
    ...Array.from(
      new Set(data.companies.map((c) => c.city))
    ),
  ];

  const filteredCompanies = data.companies
    .filter((item) => {
      const query = search.trim().toLowerCase();

      const searchable = [
        item.name,
        item.description,
        item.category,
        item.city,
        ...item.products.map((p) => p.name),
        ...item.stock.map((s) => s.name),
      ]
        .join(" ")
        .toLowerCase();

      return (
        searchable.includes(query) &&
        (category === "All" || item.category === category) &&
        (city === "All" || item.city === city) &&
        item.price <= maxPrice &&
        (tab !== "favorites" ||
          data.favorites.includes(item.id))
      );
    })
    .sort((a, b) => {
      if (sort === "Lowest price") return a.price - b.price;
      if (sort === "Top rated") return b.rating - a.rating;
      return 0;
    });

  function navigate(next: Tab) {
    setTab(next);
    setMenuOpen(false);
    setNotice("");

    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function switchRole() {
    const next =
      role === "client" ? "company" : "client";

    setRole(next);

    setDraft(null);
    setAnswer("");
    setChat("");

    navigate(
      next === "company" ? "dashboard" : "marketplace"
    );

    try {
      localStorage.setItem(
        AUTH_KEY,
        JSON.stringify({
          role: next,
          name:
            next === "company"
              ? company.name
              : "Demo Customer",
          email:
            next === "company"
              ? "company@orderpilot.demo"
              : "client@orderpilot.demo",
          companyId:
            next === "company" ? company.id : undefined,
        })
      );
    } catch {
      setStorageError(true);
    }
  }

  function updateCompany(changes: Partial<Company>) {
    setData((prev) => ({
      ...prev,
      companies: prev.companies.map((item) =>
        item.id === company.id
          ? { ...item, ...changes }
          : item
      ),
    }));
  }

  function updateOrder(id: string, changes: Partial<Order>) {
    setData((prev) => ({
      ...prev,
      orders: prev.orders.map((order) =>
        order.id === id ? { ...order, ...changes } : order
      ),
    }));
  }

  function favorite(id: string) {
    setData((prev) => ({
      ...prev,
      favorites: prev.favorites.includes(id)
        ? prev.favorites.filter((item) => item !== id)
        : [...prev.favorites, id],
    }));
  }

  function sendMessage(
    text: string,
    companyId = company.id,
    sender: Message["sender"] = role
  ) {
    if (!text.trim()) return;

    const message: Message = {
      id: getId(),
      companyId,
      sender,
      text: text.trim(),
      time: new Date().toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setData((prev) => ({
      ...prev,
      messages: [...prev.messages, message],
    }));

    setChat("");
  }

  function openChat(id: string, text?: string) {
    setActiveId(id);
    setSelectedId(null);
    setDraft(null);

    if (text) sendMessage(text, id, "client");

    navigate("messages");
  }

  function extractOrder() {
    const text = messages
      .filter((message) => message.sender === "client")
      .slice(-5)
      .map((message) => message.text)
      .join(" ");

    if (!text) {
      setNotice("No customer messages to analyze.");
      return;
    }

    const price =
      text.match(
        /(?:budget|price|cost)\s*[:=]?\s*([\d, ]+)\s*(?:₸|KZT|tenge)/i
      ) ||
      text.match(/([\d, ]+)\s*(?:₸|KZT|tenge)/i);

    const dimensions =
      text.match(/\d+(?:[.,]\d+)?\s*(?:cm|mm|kg|m)\b/gi) ||
      [];

    const deadline = text.match(
      /\b(?:in|within)\s+\d+\s+(?:days?|weeks?|months?)/i
    );

    const details = [
      dimensions.length
        ? `Measurements: ${dimensions.join(", ")}`
        : "Measurements need confirmation.",
      deadline
        ? `Requested deadline: ${deadline[0]}`
        : "Deadline needs confirmation.",
      price
        ? "A possible budget was detected. Confirm the final price."
        : "No KZT budget detected.",
    ].join("\n");

    const title =
      text.match(
        /\b(wardrobe|kitchen|cake|suit|table|cabinet|bouquet)\b/i
      )?.[0] || "Custom order";

    setDraft({
      title: title.charAt(0).toUpperCase() + title.slice(1),
      price: price
        ? price[1].replace(/[,\s]/g, "")
        : "",
      details,
    });
  }

  function createOrder() {
    if (!draft || !draft.title.trim()) return;

    const price = Number(draft.price);

    if (!Number.isFinite(price) || price < 0) return;

    const order: Order = {
      id: `ORD-${Date.now().toString().slice(-7)}`,
      title: draft.title.trim(),
      companyId: company.id,
      stage: STAGES[0],
      priceKzt: price,
      paid: 0,
      expenses: [],
    };

    setData((prev) => ({
      ...prev,
      orders: [order, ...prev.orders],
    }));

    sendMessage(
      `Order ${order.id} created: ${order.title}.`,
      company.id,
      "system"
    );

    setDraft(null);
    navigate("orders");
  }

  function runAnalyst(custom?: string) {
    const query = (custom || question).trim().toLowerCase();

    if (!query) return;

    const missing = company.stock
      .filter((item) => !item.available)
      .map((item) => item.name);

    if (
      query.includes("stock") ||
      query.includes("inventory")
    ) {
      setAnswer(
        missing.length
          ? `Unavailable inventory: ${missing.join(", ")}.`
          : "All listed inventory items are available."
      );
    } else if (
      query.includes("profit") ||
      query.includes("margin")
    ) {
      setAnswer(
        `Total order value: ${money(totalValue)}\n` +
          `Recorded expenses: ${money(expenses)}\n` +
          `Estimated contribution: ${money(totalValue - expenses)}\n` +
          `Estimated margin: ${
            totalValue
              ? (
                  ((totalValue - expenses) / totalValue) *
                  100
                ).toFixed(1) + "%"
              : "Not available"
          }\n\n` +
          "This is based on recorded order amounts and costs, not verified net profit."
      );
    } else if (
      query.includes("payment") ||
      query.includes("debt") ||
      query.includes("outstanding")
    ) {
      setAnswer(
        `Payments received: ${money(received)}\n` +
          `Outstanding order amounts: ${money(outstanding)}`
      );
    } else {
      setAnswer(
        `${company.name}\n\n` +
          `Orders: ${companyOrders.length}\n` +
          `Order value: ${money(totalValue)}\n` +
          `Payments received: ${money(received)}\n` +
          `Recorded costs: ${money(expenses)}\n` +
          `Unavailable inventory items: ${missing.length}\n\n` +
          "Ask about profit, payments or inventory for a more specific breakdown."
      );
    }

    setQuestion("");
  }

  function createBlankCompany() {
    const id = getId();

    const newCompany: Company = {
      id,
      name: "My New Business",
      description: "",
      category: "Furniture",
      city: "Atyrau",
      image: initialCompanies[0].image,
      price: 50000,
      unit: "item",
      status: "Available now",
      rating: 0,
      products: [],
      stock: [],
    };

    setData((prev) => ({
      ...prev,
      companies: [...prev.companies, newCompany],
    }));

    setActiveId(id);
    setRole("company");
    setDraft(null);
    setAnswer("");

    navigate("settings");
  }

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080A12] text-white">
        <div className="animate-pulse text-xl font-bold text-violet-400">
          OrderPilot
        </div>
      </div>
    );
  }

  return (
    <div
      lang="en"
      className={`min-h-screen font-sans ${shell}`}
    >
      <div className="flex min-h-screen">
        {/* MOBILE OVERLAY */}

        {menuOpen && (
          <button
            aria-label="Close navigation"
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          />
        )}

        {/* SIDEBAR */}

        <aside
          className={`fixed inset-y-0 left-0 z-50 flex h-screen w-64 shrink-0 flex-col overflow-y-auto border-r p-5 transition-transform lg:sticky lg:top-0 lg:translate-x-0 ${
            menuOpen
              ? "translate-x-0"
              : "-translate-x-full"
          } ${
            dark
              ? "border-white/[0.07] bg-[#0C0F19]"
              : "border-zinc-200 bg-white"
          }`}
        >
          <Link
            href="/"
            className="mb-8 flex items-center gap-3"
          >
            <Image
              src="/orderpilot.svg"
              width={35}
              height={35}
              alt="OrderPilot"
            />

            <span className="text-xl font-bold tracking-tight">
              OrderPilot
            </span>
          </Link>

          <div
            className={`mb-7 rounded-2xl border p-3 ${subtle}`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-600 font-bold text-white">
                {role === "company"
                  ? company.name.charAt(0)
                  : "D"}
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {role === "company"
                    ? company.name
                    : "Demo Customer"}
                </p>

                <p className={`mt-1 text-xs ${muted}`}>
                  {role === "company"
                    ? "Business workspace"
                    : "Customer workspace"}
                </p>
              </div>
            </div>
          </div>

          <p
            className={`mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] ${muted}`}
          >
            Workspace
          </p>

          <nav className="space-y-1">
            {menu.map(([id, label, icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => navigate(id)}
                className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-medium transition ${
                  tab === id
                    ? "bg-violet-600 text-white shadow-lg shadow-violet-600/15"
                    : `${muted} hover:bg-violet-500/10 hover:text-violet-400`
                }`}
              >
                <span className="w-5 text-center text-lg leading-none">
                  {icon}
                </span>

                {label}
              </button>
            ))}
          </nav>

          <div className="mt-auto space-y-3 pt-8">
            {role === "company" && (
              <button
                onClick={() => navigate("subscription")}
                className="w-full rounded-2xl border border-violet-500/25 bg-violet-500/10 p-4 text-left transition hover:bg-violet-500/20"
              >
                <p className="text-sm font-semibold text-violet-400">
                  ✦ Explore Pro
                </p>

                <p className={`mt-1 text-xs leading-5 ${muted}`}>
                  Discover advanced business tools.
                </p>
              </button>
            )}

            <button
              onClick={switchRole}
              className={`${secondary} w-full`}
            >
              ⇄ Switch to{" "}
              {role === "company" ? "Customer" : "Business"}
            </button>

            <button
              onClick={() => setDark(!dark)}
              className={`w-full text-left text-sm ${muted} px-3 py-2`}
            >
              {dark ? "☀  Light mode" : "☾  Dark mode"}
            </button>

            <Link
              href="/"
              className={`block px-3 py-2 text-sm ${muted}`}
            >
              ← Back to website
            </Link>
          </div>
        </aside>

        {/* MAIN CONTENT */}

        <main className="min-w-0 flex-1">
          <header
            className={`flex flex-wrap items-center justify-between gap-3 border-b px-4 py-5 sm:px-8 ${
              dark ? "border-white/[0.07]" : "border-zinc-200"
            }`}
          >
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMenuOpen(true)}
                className="text-2xl lg:hidden"
                aria-label="Open navigation"
              >
                ☰
              </button>

              <div className={`text-sm ${muted}`}>
                {role === "company"
                  ? "Business"
                  : "Customer"}

                <span className="mx-2 opacity-50">/</span>

                <span className="font-semibold">
                  {activeLabel}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-500">
                ● Demo
              </span>

              <select
                aria-label="Currency"
                value={currency}
                onChange={(e) =>
                  setCurrency(e.target.value as Currency)
                }
                className={`rounded-xl border px-3 py-2 text-xs ${card}`}
              >
                <option value="₸">KZT ₸</option>
                <option value="$">USD $</option>
                <option value="₽">RUB ₽</option>
              </select>

              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-600 text-sm font-bold text-white">
                {role === "company"
                  ? company.name.charAt(0)
                  : "D"}
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-[1600px] space-y-6 p-4 sm:p-6 lg:p-8">
            {storageError && (
              <div className="rounded-xl bg-amber-500/10 p-4 text-sm text-amber-500">
                Browser storage is unavailable. Changes may
                not persist after refreshing.
              </div>
            )}

            {notice && (
              <div className="rounded-xl border border-violet-500/20 bg-violet-500/10 p-4 text-sm text-violet-400">
                {notice}
              </div>
            )}

            {/* DASHBOARD */}

            {tab === "dashboard" && role === "company" && (
              <BusinessDashboard
                companyName={company.name}
                orders={companyOrders}
                productsCount={company.products.length}
                stockCount={
                  company.stock.filter((s) => !s.available)
                    .length
                }
                darkTheme={dark}
                formatMoney={money}
                onOrders={() => navigate("orders")}
                onMessages={() => navigate("messages")}
                onAnalytics={() => navigate("analyst")}
                onStore={() => navigate("store")}
              />
            )}

            {/* MARKETPLACE */}

            {(tab === "marketplace" ||
              tab === "favorites") && (
              <>
                <div>
                  <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                    {tab === "favorites"
                      ? "Your favorites"
                      : "What would you like to create?"}
                  </h1>

                  <p className={`mt-3 text-sm ${muted}`}>
                    Discover businesses that bring your ideas
                    to life.
                  </p>
                </div>

                <div className="grid gap-3 md:grid-cols-[1fr_160px_170px]">
                  <input
                    className={field}
                    placeholder="Search businesses, products or materials..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />

                  <select
                    className={field}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  >
                    {cities.map((item) => (
                      <option key={item} value={item}>
                        {item === "All" ? "All cities" : item}
                      </option>
                    ))}
                  </select>

                  <select
                    className={field}
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                  >
                    <option>Recommended</option>
                    <option>Top rated</option>
                    <option>Lowest price</option>
                  </select>
                </div>

                <div className="flex flex-wrap gap-2">
                  {categories.map((item) => (
                    <button
                      key={item}
                      onClick={() => setCategory(item)}
                      className={
                        category === item
                          ? primary
                          : secondary
                      }
                    >
                      {item}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <span className={`text-sm ${muted}`}>
                    Starting price up to {money(maxPrice)}
                  </span>

                  <input
                    type="range"
                    min={5000}
                    max={1000000}
                    step={5000}
                    value={maxPrice}
                    onChange={(e) =>
                      setMaxPrice(Number(e.target.value))
                    }
                    className="accent-violet-600"
                  />
                </div>

                {tab === "marketplace" && (
                  <div className="flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-violet-500/20 bg-gradient-to-r from-violet-600/15 to-indigo-500/5 p-6">
                    <div>
                      <h2 className="text-lg font-bold text-violet-400">
                        ✦ Smart Tender
                      </h2>

                      <p className={`mt-2 text-sm ${muted}`}>
                        Describe your project once and contact
                        up to three matching businesses.
                      </p>
                    </div>

                    <button
                      className={primary}
                      onClick={() => navigate("tender")}
                    >
                      Create request →
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold">
                    Businesses
                  </h2>

                  <span className={`text-sm ${muted}`}>
                    {filteredCompanies.length} results
                  </span>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredCompanies.map((item) => (
                    <article
                      key={item.id}
                      className={`group overflow-hidden rounded-2xl border transition duration-300 hover:-translate-y-1 hover:border-violet-500/50 ${card}`}
                    >
                      <div className="relative h-52 overflow-hidden bg-zinc-800">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />

                        <button
                          aria-label="Toggle favorite"
                          onClick={() => favorite(item.id)}
                          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-xl text-white backdrop-blur"
                        >
                          {data.favorites.includes(item.id)
                            ? "♥"
                            : "♡"}
                        </button>

                        <span className="absolute bottom-4 left-4 rounded-lg bg-black/60 px-3 py-1.5 text-xs text-white backdrop-blur">
                          {item.category}
                        </span>
                      </div>

                      <div className="space-y-4 p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="text-lg font-bold">
                              {item.name}
                            </h3>

                            <p className={`mt-1 text-xs ${muted}`}>
                              {item.city}, Kazakhstan
                            </p>
                          </div>

                          <span className="whitespace-nowrap text-sm font-semibold text-amber-500">
                            {item.rating
                              ? `★ ${item.rating.toFixed(1)}`
                              : "New"}
                          </span>
                        </div>

                        <p
                          className={`line-clamp-2 min-h-10 text-sm leading-5 ${muted}`}
                        >
                          {item.description ||
                            "No description yet."}
                        </p>

                        <div className="text-xs font-medium text-emerald-500">
                          ● {item.status}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className={`text-xs ${muted}`}>
                              Starting from
                            </p>

                            <p className="mt-1 font-bold">
                              {money(item.price)}
                              <span
                                className={`text-xs font-normal ${muted}`}
                              >
                                {" "}
                                / {item.unit}
                              </span>
                            </p>
                          </div>

                          <button
                            className={primary}
                            onClick={() => {
                              setSelectedId(item.id);
                              setVolume(1);
                              setUrgent(false);
                            }}
                          >
                            Explore →
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                {filteredCompanies.length === 0 && (
                  <div className={`${panel} py-16 text-center`}>
                    <p className="text-xl font-semibold">
                      No businesses found
                    </p>

                    <p className={`mt-2 text-sm ${muted}`}>
                      Try different filters or add businesses
                      to your favorites.
                    </p>
                  </div>
                )}
              </>
            )}

            {/* SMART TENDER */}

            {tab === "tender" && (
              <div className="max-w-3xl space-y-6">
                <div>
                  <h1 className="text-3xl font-bold">
                    Smart Tender
                  </h1>

                  <p className={`mt-2 text-sm ${muted}`}>
                    One request. Multiple matching businesses.
                  </p>
                </div>

                <div className={`${panel} space-y-5`}>
                  <label className="block space-y-2">
                    <span className="text-sm font-medium">
                      Category
                    </span>

                    <select
                      className={`${field} w-full`}
                      value={tenderCategory}
                      onChange={(e) =>
                        setTenderCategory(e.target.value)
                      }
                    >
                      {categories.slice(1).map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </label>

                  <textarea
                    className={`${field} w-full`}
                    rows={6}
                    value={tender}
                    onChange={(e) => setTender(e.target.value)}
                    placeholder="Describe your project, measurements, budget and deadline..."
                  />

                  <button
                    className={primary}
                    disabled={!tender.trim()}
                    onClick={() => {
                      const matches = data.companies
                        .filter(
                          (item) =>
                            item.category === tenderCategory
                        )
                        .slice(0, 3);

                      if (!matches.length) {
                        setNotice(
                          "No matching businesses found."
                        );

                        return;
                      }

                      matches.forEach((item) =>
                        sendMessage(
                          `Tender request: ${tender}`,
                          item.id,
                          "client"
                        )
                      );

                      setNotice(
                        `Demo request sent to ${matches.length} matching businesses: ${matches
                          .map((item) => item.name)
                          .join(", ")}.`
                      );

                      setTender("");
                    }}
                  >
                    Send request →
                  </button>

                  <p className={`text-xs ${muted}`}>
                    Category-based matching. Requests stay
                    inside this local demo.
                  </p>
                </div>
              </div>
            )}

            {/* MESSAGES */}

            {tab === "messages" && (
              <>
                <h1 className="text-3xl font-bold">
                  Messages
                </h1>

                <div
                  className={`grid overflow-hidden rounded-2xl border ${card} ${
                    role === "client"
                      ? "md:grid-cols-[250px_1fr]"
                      : "grid-cols-1"
                  }`}
                >
                  {role === "client" && (
                    <div className="space-y-1 p-3">
                      {data.companies.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => {
                            setActiveId(item.id);
                            setDraft(null);
                            setChat("");
                          }}
                          className={`w-full rounded-xl p-4 text-left text-sm ${
                            company.id === item.id
                              ? "bg-violet-500/15 text-violet-400"
                              : "hover:bg-violet-500/5"
                          }`}
                        >
                          <p className="font-semibold">
                            {item.name}
                          </p>

                          <p className={`mt-1 text-xs ${muted}`}>
                            {item.category}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="min-w-0 space-y-5 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="font-bold">
                          {role === "company"
                            ? "Demo Customer"
                            : company.name}
                        </h2>

                        <p className={`mt-1 text-xs ${muted}`}>
                          Local demo conversation
                        </p>
                      </div>

                      {role === "company" && (
                        <button
                          className={primary}
                          onClick={extractOrder}
                        >
                          ✦ Extract order
                        </button>
                      )}
                    </div>

                    {draft && role === "company" && (
                      <div className="space-y-4 rounded-2xl border border-violet-500/30 bg-violet-500/10 p-5">
                        <h3 className="font-semibold text-violet-400">
                          Order draft
                        </h3>

                        <p className="whitespace-pre-line text-sm leading-6">
                          {draft.details}
                        </p>

                        <input
                          className={`${field} w-full`}
                          value={draft.title}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              title: e.target.value,
                            })
                          }
                          placeholder="Order title"
                        />

                        <label className="block space-y-2">
                          <span className="text-xs">
                            Confirmed order price (KZT)
                          </span>

                          <input
                            className={`${field} w-full`}
                            type="number"
                            min={0}
                            value={draft.price}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                price: e.target.value,
                              })
                            }
                          />
                        </label>

                        <div className="flex flex-wrap gap-3">
                          <button
                            className={primary}
                            onClick={createOrder}
                          >
                            Confirm and create order
                          </button>

                          <button
                            className={secondary}
                            onClick={() => setDraft(null)}
                          >
                            Cancel
                          </button>
                        </div>

                        <p className={`text-xs ${muted}`}>
                          Rule-based extraction. Review the
                          details before confirming.
                        </p>
                      </div>
                    )}

                    <div className="max-h-[440px] min-h-72 space-y-4 overflow-y-auto">
                      {messages.map((message) => (
                        <div
                          key={message.id}
                          className={`w-fit max-w-[85%] break-words rounded-2xl px-4 py-3 text-sm ${
                            message.sender === role
                              ? "ml-auto bg-violet-600 text-white"
                              : message.sender === "system"
                              ? "mx-auto bg-amber-500/10 text-amber-500"
                              : `border ${subtle}`
                          }`}
                        >
                          <p>{message.text}</p>

                          <p className="mt-1 text-right text-[10px] opacity-60">
                            {message.time}
                          </p>
                        </div>
                      ))}

                      {!messages.length && (
                        <p className={`py-20 text-center ${muted}`}>
                          Start a conversation.
                        </p>
                      )}
                    </div>

                    {role === "company" && (
                      <div className="flex flex-wrap gap-2">
                        {[
                          "Please confirm your measurements.",
                          "What is your preferred deadline?",
                          "Thank you for your request!",
                        ].map((text) => (
                          <button
                            key={text}
                            className={secondary}
                            onClick={() => sendMessage(text)}
                          >
                            {text}
                          </button>
                        ))}
                      </div>
                    )}

                    <form
                      className="flex gap-3"
                      onSubmit={(e) => {
                        e.preventDefault();
                        sendMessage(chat);
                      }}
                    >
                      <input
                        className={`${field} flex-1`}
                        placeholder="Write a message..."
                        value={chat}
                        onChange={(e) => setChat(e.target.value)}
                      />

                      <button className={primary} type="submit">
                        Send
                      </button>
                    </form>
                  </div>
                </div>
              </>
            )}

            {/* ORDERS */}

            {tab === "orders" && (
              <>
                <div>
                  <h1 className="text-3xl font-bold">
                    {role === "client" ? "My orders" : "Orders"}
                  </h1>

                  <p className={`mt-2 text-sm ${muted}`}>
                    Track every stage of production.
                  </p>
                </div>

                {shownOrders.map((order) => (
                  <div
                    key={order.id}
                    className={`${panel} space-y-5`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-medium text-violet-400">
                          {order.id}
                        </p>

                        <h2 className="mt-1 text-lg font-bold">
                          {order.title}
                        </h2>

                        <p className={`mt-1 text-sm ${muted}`}>
                          {
                            data.companies.find(
                              (c) => c.id === order.companyId
                            )?.name
                          }
                        </p>
                      </div>

                      <div className="text-lg font-bold">
                        {money(order.priceKzt)}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
                      {STAGES.map((stage, index) => (
                        <div
                          key={stage}
                          className={`rounded-xl border p-3 text-xs font-medium ${
                            index <= STAGES.indexOf(order.stage)
                              ? "border-violet-500/30 bg-violet-500/10 text-violet-400"
                              : `${subtle} ${muted}`
                          }`}
                        >
                          {index + 1}. {STAGE_NAMES[index]}
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <p className={`text-sm ${muted}`}>
                        Paid: {money(order.paid)} · Remaining:{" "}
                        {money(
                          Math.max(
                            0,
                            order.priceKzt - order.paid
                          )
                        )}
                      </p>

                      {role === "company" && (
                        <select
                          className={field}
                          value={order.stage}
                          onChange={(e) =>
                            updateOrder(order.id, {
                              stage: e.target.value,
                            })
                          }
                        >
                          {STAGES.map((stage, index) => (
                            <option key={stage} value={stage}>
                              {STAGE_NAMES[index]}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    {role === "client" &&
                      order.stage === STAGES[5] && (
                        <div className="space-y-3">
                          <p className="text-sm font-medium">
                            Rate this order
                          </p>

                          <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                onClick={() =>
                                  updateOrder(order.id, {
                                    rating: star,
                                  })
                                }
                                className={`text-2xl ${
                                  star <= (order.rating || 0)
                                    ? "text-amber-400"
                                    : "text-zinc-500"
                                }`}
                              >
                                ★
                              </button>
                            ))}
                          </div>

                          <input
                            className={`${field} w-full`}
                            placeholder="Write a review..."
                            value={order.review || ""}
                            onChange={(e) =>
                              updateOrder(order.id, {
                                review: e.target.value,
                              })
                            }
                          />
                        </div>
                      )}
                  </div>
                ))}

                {!shownOrders.length && (
                  <div className={`${panel} text-center`}>
                    No orders yet.
                  </div>
                )}
              </>
            )}

            {/* STORE */}

            {tab === "store" && (
              <>
                <h1 className="text-3xl font-bold">
                  My Store
                </h1>

                <div className={`${panel} space-y-4`}>
                  <h2 className="text-lg font-semibold">
                    Add a product
                  </h2>

                  <div className="grid gap-3 md:grid-cols-2">
                    <input
                      className={field}
                      placeholder="Product name"
                      value={productName}
                      onChange={(e) =>
                        setProductName(e.target.value)
                      }
                    />

                    <input
                      className={field}
                      placeholder="Price in KZT"
                      type="number"
                      min={1}
                      value={productPrice}
                      onChange={(e) =>
                        setProductPrice(e.target.value)
                      }
                    />
                  </div>

                  <textarea
                    className={`${field} w-full`}
                    placeholder="Product description"
                    value={productDesc}
                    onChange={(e) =>
                      setProductDesc(e.target.value)
                    }
                  />

                  <button
                    className={primary}
                    onClick={() => {
                      const price = Number(productPrice);

                      if (
                        !productName.trim() ||
                        !Number.isFinite(price) ||
                        price <= 0
                      ) {
                        setNotice(
                          "Enter a product name and valid price."
                        );

                        return;
                      }

                      updateCompany({
                        products: [
                          ...company.products,
                          {
                            id: getId(),
                            name: productName,
                            description: productDesc,
                            price,
                          },
                        ],
                      });

                      setProductName("");
                      setProductPrice("");
                      setProductDesc("");
                      setNotice("Product added successfully.");
                    }}
                  >
                    + Add product
                  </button>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {company.products.map((product) => (
                    <div
                      key={product.id}
                      className={`${panel} space-y-4`}
                    >
                      <h3 className="font-bold">
                        {product.name}
                      </h3>

                      <p className={`text-sm ${muted}`}>
                        {product.description}
                      </p>

                      <label className="block space-y-2">
                        <span className={`text-xs ${muted}`}>
                          Price in KZT
                        </span>

                        <input
                          className={`${field} w-full`}
                          type="number"
                          min={0}
                          value={product.price}
                          onChange={(e) =>
                            updateCompany({
                              products: company.products.map(
                                (item) =>
                                  item.id === product.id
                                    ? {
                                        ...item,
                                        price: Math.max(
                                          0,
                                          Number(e.target.value)
                                        ),
                                      }
                                    : item
                              ),
                            })
                          }
                        />
                      </label>

                      <button
                        className="text-sm font-medium text-rose-400"
                        onClick={() =>
                          updateCompany({
                            products: company.products.filter(
                              (item) => item.id !== product.id
                            ),
                          })
                        }
                      >
                        Remove product
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* INVENTORY */}

            {tab === "inventory" && (
              <>
                <h1 className="text-3xl font-bold">
                  Inventory
                </h1>

                <div className={`${panel} space-y-4`}>
                  <div className="flex flex-wrap gap-3">
                    <input
                      className={`${field} flex-1`}
                      placeholder="Material, ingredient or color"
                      value={stockName}
                      onChange={(e) =>
                        setStockName(e.target.value)
                      }
                    />

                    <button
                      className={primary}
                      onClick={() => {
                        if (!stockName.trim()) return;

                        updateCompany({
                          stock: [
                            ...company.stock,
                            {
                              name: stockName.trim(),
                              available: true,
                            },
                          ],
                        });

                        setStockName("");
                      }}
                    >
                      + Add item
                    </button>
                  </div>

                  {company.stock.map((item, index) => (
                    <div
                      key={`${item.name}-${index}`}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${subtle}`}
                    >
                      <p className="text-sm font-medium">
                        {item.name}
                      </p>

                      <button
                        className={`rounded-full px-4 py-2 text-xs font-semibold ${
                          item.available
                            ? "bg-emerald-500/10 text-emerald-500"
                            : "bg-rose-500/10 text-rose-400"
                        }`}
                        onClick={() =>
                          updateCompany({
                            stock: company.stock.map(
                              (stock, i) =>
                                i === index
                                  ? {
                                      ...stock,
                                      available:
                                        !stock.available,
                                    }
                                  : stock
                            ),
                          })
                        }
                      >
                        {item.available
                          ? "● In stock"
                          : "● Out of stock"}
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* FINANCE */}

            {tab === "finance" && (
              <>
                <div>
                  <h1 className="text-3xl font-bold">
                    Financial overview
                  </h1>

                  <p className={`mt-2 text-sm ${muted}`}>
                    Track payments, expenses and order
                    profitability.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    {
                      label: "Order value",
                      value: totalValue,
                      color: "text-violet-400",
                    },
                    {
                      label: "Payments received",
                      value: received,
                      color: "text-emerald-500",
                    },
                    {
                      label: "Recorded expenses",
                      value: expenses,
                      color: "text-orange-400",
                    },
                    {
                      label: "Outstanding",
                      value: outstanding,
                      color: "text-blue-400",
                    },
                  ].map((metric) => (
                    <div key={metric.label} className={panel}>
                      <p className={`text-sm ${muted}`}>
                        {metric.label}
                      </p>

                      <p
                        className={`mt-3 text-2xl font-bold ${metric.color}`}
                      >
                        {money(metric.value)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid gap-5 lg:grid-cols-2">
                  <div className={`${panel} space-y-5`}>
                    <h2 className="text-lg font-semibold">
                      Financial breakdown
                    </h2>

                    {[
                      {
                        name: "Order value",
                        amount: totalValue,
                        color: "bg-violet-500",
                      },
                      {
                        name: "Received",
                        amount: received,
                        color: "bg-emerald-500",
                      },
                      {
                        name: "Expenses",
                        amount: expenses,
                        color: "bg-orange-400",
                      },
                    ].map((item) => (
                      <div key={item.name}>
                        <div className="mb-2 flex justify-between text-sm">
                          <span>{item.name}</span>
                          <span>{money(item.amount)}</span>
                        </div>

                        <div className="h-3 overflow-hidden rounded-full bg-zinc-500/15">
                          <div
                            className={`h-full rounded-full ${item.color}`}
                            style={{
                              width: `${
                                (item.amount /
                                  Math.max(
                                    totalValue,
                                    expenses,
                                    received,
                                    1
                                  )) *
                                100
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}

                    <div className="rounded-xl bg-violet-500/10 p-5">
                      <p className={`text-sm ${muted}`}>
                        Estimated contribution
                      </p>

                      <p className="mt-2 text-3xl font-bold text-violet-400">
                        {money(totalValue - expenses)}
                      </p>

                      <p className={`mt-2 text-xs ${muted}`}>
                        Order value minus recorded costs.
                        Excludes unrecorded expenses and taxes.
                      </p>
                    </div>
                  </div>

                  <div className={`${panel} space-y-4`}>
                    <h2 className="text-lg font-semibold">
                      Record payments and costs
                    </h2>

                    {financeOrder ? (
                      <>
                        <select
                          className={`${field} w-full`}
                          value={financeOrder.id}
                          onChange={(e) =>
                            setFinanceId(e.target.value)
                          }
                        >
                          {companyOrders.map((order) => (
                            <option
                              key={order.id}
                              value={order.id}
                            >
                              {order.title}
                            </option>
                          ))}
                        </select>

                        <label className="block space-y-2">
                          <span className={`text-xs ${muted}`}>
                            Total payment received (KZT)
                          </span>

                          <input
                            className={`${field} w-full`}
                            type="number"
                            min={0}
                            max={financeOrder.priceKzt}
                            value={financeOrder.paid}
                            onChange={(e) =>
                              updateOrder(financeOrder.id, {
                                paid: Math.min(
                                  financeOrder.priceKzt,
                                  Math.max(
                                    0,
                                    Number(e.target.value)
                                  )
                                ),
                              })
                            }
                          />
                        </label>

                        <input
                          className={`${field} w-full`}
                          placeholder="Expense name"
                          value={expenseName}
                          onChange={(e) =>
                            setExpenseName(e.target.value)
                          }
                        />

                        <input
                          className={`${field} w-full`}
                          type="number"
                          min={1}
                          placeholder="Amount in KZT"
                          value={expenseAmount}
                          onChange={(e) =>
                            setExpenseAmount(e.target.value)
                          }
                        />

                        <button
                          className={`${primary} w-full`}
                          onClick={() => {
                            const amount =
                              Number(expenseAmount);

                            if (
                              !expenseName.trim() ||
                              !Number.isFinite(amount) ||
                              amount <= 0
                            ) {
                              return;
                            }

                            updateOrder(financeOrder.id, {
                              expenses: [
                                ...financeOrder.expenses,
                                {
                                  id: getId(),
                                  name: expenseName,
                                  amount,
                                },
                              ],
                            });

                            setExpenseName("");
                            setExpenseAmount("");
                          }}
                        >
                          + Add expense
                        </button>
                      </>
                    ) : (
                      <p className={muted}>
                        Create an order first.
                      </p>
                    )}
                  </div>
                </div>

                {companyOrders.map((order) => (
                  <div key={order.id} className={panel}>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <h3 className="font-semibold">
                        {order.title}
                      </h3>

                      <span className="font-semibold text-violet-400">
                        Contribution:{" "}
                        {money(
                          order.priceKzt - totalExpenses(order)
                        )}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2">
                      {order.expenses.map((expense) => (
                        <div
                          key={expense.id}
                          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 text-sm ${subtle}`}
                        >
                          <span>{expense.name}</span>

                          <div className="flex items-center gap-4">
                            <span className="text-orange-400">
                              −{money(expense.amount)}
                            </span>

                            <button
                              className="text-rose-400"
                              aria-label="Remove expense"
                              onClick={() =>
                                updateOrder(order.id, {
                                  expenses:
                                    order.expenses.filter(
                                      (item) =>
                                        item.id !== expense.id
                                    ),
                                })
                              }
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </>
            )}

            {/* BUSINESS ANALYST */}

            {tab === "analyst" && (
              <div className="mx-auto max-w-4xl space-y-6">
                <div className="text-center">
                  <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/15 text-3xl text-violet-400">
                    ✦
                  </div>

                  <h1 className="text-3xl font-bold">
                    OrderPilot Intelligence
                  </h1>

                  <p className={`mt-3 text-sm ${muted}`}>
                    Explore your business data with a
                    rule-based assistant.
                  </p>
                </div>

                <div className={`${panel} space-y-5`}>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {[
                      "What is my estimated profit?",
                      "Check inventory",
                      "Show outstanding payments",
                      "Give me a business overview",
                    ].map((item) => (
                      <button
                        key={item}
                        className={`${secondary} text-left`}
                        onClick={() => runAnalyst(item)}
                      >
                        {item} →
                      </button>
                    ))}
                  </div>

                  <div className="min-h-48 rounded-2xl border border-violet-500/20 bg-violet-500/[0.06] p-6">
                    <p className="mb-4 font-semibold text-violet-400">
                      ✦ Pilot Assistant
                    </p>

                    <p className="whitespace-pre-line text-sm leading-7">
                      {answer ||
                        "Hello! I can summarize your orders, inventory, payments and recorded expenses. Choose a question above to get started."}
                    </p>
                  </div>

                  <form
                    className="flex gap-3"
                    onSubmit={(e) => {
                      e.preventDefault();
                      runAnalyst();
                    }}
                  >
                    <input
                      className={`${field} flex-1`}
                      placeholder="Ask about your business..."
                      value={question}
                      onChange={(e) =>
                        setQuestion(e.target.value)
                      }
                    />

                    <button type="submit" className={primary}>
                      Ask
                    </button>
                  </form>

                  <p className={`text-center text-xs ${muted}`}>
                    Local calculations · No live generative AI
                    connected
                  </p>
                </div>
              </div>
            )}

            {/* SUBSCRIPTION */}

            {tab === "subscription" && (
              <>
                <div className="py-5 text-center">
                  <p className="text-sm font-semibold text-violet-400">
                    ORDERPILOT PRICING
                  </p>

                  <h1 className="mt-4 text-4xl font-bold">
                    Grow at your own pace.
                  </h1>

                  <p className={`mt-4 text-sm ${muted}`}>
                    Flexible plans for growing businesses.
                  </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                  {[
                    {
                      name: "Free",
                      price: 0,
                      description: "For getting started",
                      features: [
                        "Business profile",
                        "5 products",
                        "10 active orders",
                        "Customer messaging",
                        "Basic inventory",
                      ],
                    },
                    {
                      name: "Pro",
                      price: 4990,
                      description: "For growing businesses",
                      features: [
                        "50 products",
                        "100 active orders",
                        "Advanced financial tools",
                        "Planned AI order extraction",
                        "Up to 3 team members",
                      ],
                    },
                    {
                      name: "Business",
                      price: 12990,
                      description: "For larger teams",
                      features: [
                        "Unlimited products",
                        "Unlimited orders",
                        "Advanced reporting",
                        "Up to 10 team members",
                        "Priority support",
                      ],
                    },
                  ].map((plan) => (
                    <div
                      key={plan.name}
                      className={`flex flex-col rounded-3xl border p-7 ${
                        plan.name === "Pro"
                          ? "border-violet-500/60 bg-violet-500/10 shadow-xl shadow-violet-500/5"
                          : card
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <h2 className="text-xl font-bold">
                          {plan.name}
                        </h2>

                        {plan.name === "Pro" && (
                          <span className="rounded-full bg-violet-600 px-3 py-1 text-[10px] font-semibold text-white">
                            RECOMMENDED
                          </span>
                        )}
                      </div>

                      <p className={`mt-3 text-sm ${muted}`}>
                        {plan.description}
                      </p>

                      <div className="my-7">
                        <span className="text-3xl font-bold">
                          {money(plan.price)}
                        </span>

                        <span className={`text-sm ${muted}`}>
                          {" "}
                          / month
                        </span>
                      </div>

                      <div className="mb-8 flex-1 space-y-4">
                        {plan.features.map((feature) => (
                          <div
                            key={feature}
                            className="flex gap-3 text-sm"
                          >
                            <span className="text-emerald-500">
                              ✓
                            </span>

                            {feature}
                          </div>
                        ))}
                      </div>

                      <button
                        disabled
                        className={
                          plan.name === "Pro"
                            ? primary
                            : secondary
                        }
                      >
                        {plan.name === "Free"
                          ? "Demo access"
                          : "Coming soon"}
                      </button>
                    </div>
                  ))}
                </div>

                <p className={`text-center text-xs ${muted}`}>
                  Proposed subscription plans. Billing is not
                  enabled in this prototype.
                </p>
              </>
            )}

            {/* SETTINGS */}

            {tab === "settings" && (
              <div className="max-w-3xl space-y-5">
                <h1 className="text-3xl font-bold">
                  Settings
                </h1>

                {role === "company" && (
                  <div className={`${panel} space-y-4`}>
                    <h2 className="text-lg font-semibold">
                      Business profile
                    </h2>

                    <select
                      className={`${field} w-full`}
                      value={company.id}
                      onChange={(e) => {
                        setActiveId(e.target.value);
                        setDraft(null);
                        setAnswer("");
                        setFinanceId("");
                      }}
                    >
                      {data.companies.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>

                    <p className={`text-xs ${muted}`}>
                      Demo business selector
                    </p>

                    <input
                      className={`${field} w-full`}
                      placeholder="Business name"
                      value={company.name}
                      onChange={(e) =>
                        updateCompany({
                          name: e.target.value,
                        })
                      }
                    />

                    <textarea
                      rows={4}
                      className={`${field} w-full`}
                      placeholder="Business description"
                      value={company.description}
                      onChange={(e) =>
                        updateCompany({
                          description: e.target.value,
                        })
                      }
                    />

                    <input
                      className={`${field} w-full`}
                      placeholder="City"
                      value={company.city}
                      onChange={(e) =>
                        updateCompany({
                          city: e.target.value,
                        })
                      }
                    />

                    <select
                      className={`${field} w-full`}
                      value={company.status}
                      onChange={(e) =>
                        updateCompany({
                          status: e.target.value,
                        })
                      }
                    >
                      <option>Available now</option>
                      <option>7–14 days</option>
                      <option>Next month</option>
                    </select>

                    <label className="block space-y-2">
                      <span className={`text-xs ${muted}`}>
                        Starting price in KZT
                      </span>

                      <input
                        className={`${field} w-full`}
                        value={company.price}
                        min={0}
                        type="number"
                        onChange={(e) =>
                          updateCompany({
                            price: Math.max(
                              0,
                              Number(e.target.value)
                            ),
                          })
                        }
                      />
                    </label>

                    <button
                      className={secondary}
                      onClick={createBlankCompany}
                    >
                      + Create blank demo business
                    </button>
                  </div>
                )}

                <div className={`${panel} space-y-4`}>
                  <h2 className="text-lg font-semibold">
                    Preferences
                  </h2>

                  <button
                    className={secondary}
                    onClick={() => setDark(!dark)}
                  >
                    {dark
                      ? "Switch to light mode"
                      : "Switch to dark mode"}
                  </button>

                  <p className={`text-sm ${muted}`}>
                    Changes are saved locally in this browser.
                    Currency conversion uses fixed demo rates.
                  </p>

                  <button
                    className="rounded-xl border border-rose-500/30 px-4 py-3 text-sm text-rose-400"
                    onClick={() => {
                      if (
                        window.confirm(
                          "Reset all local demo data?"
                        )
                      ) {
                        setData(initialData);
                        setActiveId("comp-1");
                        setDraft(null);
                        setAnswer("");
                        setNotice("Demo data restored.");
                      }
                    }}
                  >
                    Reset demo data
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* COMPANY DETAILS MODAL */}

      {selected && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSelectedId(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selected.name}
            className={`max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border ${card}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-56 overflow-hidden bg-zinc-800">
              <img
                src={selected.image}
                alt={selected.name}
                className="h-full w-full object-cover"
              />

              <button
                onClick={() => setSelectedId(null)}
                className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-6 p-6">
              <div>
                <h2 className="text-2xl font-bold">
                  {selected.name}
                </h2>

                <p className={`mt-2 text-sm ${muted}`}>
                  {selected.city} · {selected.category} ·{" "}
                  {selected.status}
                </p>

                <p className={`mt-4 text-sm leading-6 ${muted}`}>
                  {selected.description}
                </p>
              </div>

              <h3 className="text-lg font-semibold">
                Products and services
              </h3>

              {selected.products.map((product) => (
                <div
                  key={product.id}
                  className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4 ${subtle}`}
                >
                  <div>
                    <p className="font-semibold">
                      {product.name}
                    </p>

                    <p className={`mt-1 text-xs ${muted}`}>
                      {product.description}
                    </p>

                    <p className="mt-2 font-semibold text-violet-400">
                      {money(product.price)}
                    </p>
                  </div>

                  <button
                    className={primary}
                    onClick={() =>
                      openChat(
                        selected.id,
                        `I would like to order ${product.name}. Listed price: ${product.price} KZT.`
                      )
                    }
                  >
                    Request order
                  </button>
                </div>
              ))}

              <div>
                <h3 className="mb-3 font-semibold">
                  Available materials
                </h3>

                <div className="flex flex-wrap gap-2">
                  {selected.stock.map((item, index) => (
                    <span
                      key={index}
                      className={`rounded-lg px-3 py-2 text-xs ${
                        item.available
                          ? "bg-emerald-500/10 text-emerald-500"
                          : "bg-rose-500/10 text-rose-400"
                      }`}
                    >
                      {item.name}
                      {!item.available && " · Unavailable"}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-4 rounded-2xl border border-violet-500/20 bg-violet-500/5 p-5">
                <h3 className="font-semibold">
                  Instant price estimate
                </h3>

                <div className="flex justify-between text-sm">
                  <span>Quantity</span>
                  <span>
                    {volume} {selected.unit}
                  </span>
                </div>

                <input
                  type="range"
                  min={1}
                  max={20}
                  step={selected.unit === "kg" ? 0.5 : 1}
                  value={volume}
                  onChange={(e) =>
                    setVolume(Number(e.target.value))
                  }
                  className="w-full accent-violet-600"
                />

                <label className="flex items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={urgent}
                    onChange={(e) =>
                      setUrgent(e.target.checked)
                    }
                    className="accent-violet-600"
                  />

                  Urgent production (+20%)
                </label>

                <p className="text-2xl font-bold text-violet-400">
                  {money(
                    Math.round(
                      selected.price *
                        volume *
                        (urgent ? 1.2 : 1)
                    )
                  )}
                </p>

                <p className={`text-xs ${muted}`}>
                  Estimated price only. Final price and
                  availability require confirmation.
                </p>

                <button
                  className={secondary}
                  onClick={() =>
                    openChat(
                      selected.id,
                      `Price estimate request: ${volume} ${
                        selected.unit
                      }, ${
                        urgent ? "urgent" : "standard"
                      } production. Estimated price: ${Math.round(
                        selected.price *
                          volume *
                          (urgent ? 1.2 : 1)
                      )} KZT. Please confirm.`
                    )
                  }
                >
                  Send estimate to chat →
                </button>
              </div>

              {data.orders
                .filter(
                  (order) =>
                    order.companyId === selected.id &&
                    order.rating
                )
                .map((order) => (
                  <div
                    key={order.id}
                    className={`rounded-xl border p-4 ${subtle}`}
                  >
                    <p className="text-sm text-amber-500">
                      ★ {order.rating}/5
                    </p>

                    <p className="mt-2 text-sm">
                      {order.review || "Customer rating"}
                    </p>
                  </div>
                ))}

              <button
                className={`${primary} w-full`}
                onClick={() => openChat(selected.id)}
              >
                Message business →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}