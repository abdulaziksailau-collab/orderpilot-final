"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Languages, Moon, Store } from "lucide-react";
import ThemeSwitcher from "@/components/theme/ThemeSwitcher";

type Lang = "en" | "ru" | "kk";

const texts = {
  en: {
    account: "Account",
    title: "Settings",
    subtitle: "Manage your company profile and preferences.",
    company: "Company profile",
    companyText: "Logo, cover, description, address, contacts, working hours and delivery.",
    edit: "Edit in My Store",
    theme: "Theme",
    themeText: "Choose how OrderPilot looks on this device.",
    language: "Language",
    languageText: "Choose the interface language on this device.",
  },
  ru: {
    account: "Аккаунт",
    title: "Настройки",
    subtitle: "Профиль компании и ваши предпочтения.",
    company: "Профиль компании",
    companyText: "Логотип, обложка, описание, адрес, контакты, время работы и доставка.",
    edit: "Изменить в магазине",
    theme: "Тема",
    themeText: "Выберите оформление OrderPilot на этом устройстве.",
    language: "Язык",
    languageText: "Выберите язык интерфейса на этом устройстве.",
  },
  kk: {
    account: "Аккаунт",
    title: "Баптаулар",
    subtitle: "Компания профилі мен параметрлер.",
    company: "Компания профилі",
    companyText: "Логотип, мұқаба, сипаттама, мекенжай, байланыс, жұмыс уақыты және жеткізу.",
    edit: "Дүкенде өзгерту",
    theme: "Тақырып",
    themeText: "OrderPilot осы құрылғыда қалай көрінетінін таңдаңыз.",
    language: "Тіл",
    languageText: "Осы құрылғыдағы интерфейс тілін таңдаңыз.",
  },
};

const languages: [Lang, string][] = [
  ["en", "English"],
  ["ru", "Русский"],
  ["kk", "Қазақша"],
];

const card = "rounded-2xl border border-white/10 bg-[#111421] p-6";
const iconBox =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-600/15 text-violet-300";

export default function SettingsPage() {
  const [lang, setLang] = useState<Lang>("en");

  useEffect(() => {
    const saved = window.localStorage.getItem("orderpilot-lang");
    if (saved === "ru" || saved === "kk") setLang(saved);
  }, []);

  function choose(next: Lang) {
    window.localStorage.setItem("orderpilot-lang", next);
    setLang(next);
    window.dispatchEvent(new Event("orderpilot-lang"));
  }

  const t = texts[lang];

  return (
    <div className="mx-auto max-w-3xl space-y-8 py-8">
      <header>
        <p className="text-sm font-medium text-violet-400">{t.account}</p>
        <h1 className="mt-1 text-3xl font-semibold text-white">{t.title}</h1>
        <p className="mt-2 text-slate-400">{t.subtitle}</p>
      </header>

      <section className={card}>
        <div className="flex items-start gap-4">
          <div className={iconBox}>
            <Store size={20} />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-white">{t.company}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">{t.companyText}</p>
            <Link
              href="/dashboard/store"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-500"
            >
              {t.edit}
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className={card}>
        <div className="flex items-start gap-4">
          <div className={iconBox}>
            <Moon size={20} />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-white">{t.theme}</h2>
            <p className="mb-4 mt-2 text-sm leading-6 text-slate-400">{t.themeText}</p>
            <ThemeSwitcher />
          </div>
        </div>
      </section>

      <section className={card}>
        <div className="flex items-start gap-4">
          <div className={iconBox}>
            <Languages size={20} />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-white">{t.language}</h2>
            <p className="mb-4 mt-2 text-sm leading-6 text-slate-400">{t.languageText}</p>
            <div className="flex flex-wrap gap-3">
              {languages.map(([code, name]) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => choose(code)}
                  className={`rounded-xl border px-5 py-2.5 text-sm font-medium ${
                    lang === code
                      ? "border-violet-500 bg-violet-600 text-white"
                      : "border-white/10 text-slate-400 hover:border-violet-400/50"
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
