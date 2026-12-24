"use client";

import { useEffect, useState } from "react";

type Lang = "en" | "ru" | "kk";

// [English, Русский, Қазақша]
const words: [string, string, string][] = [
  ["Workspace", "Рабочее место", "Жұмыс орны"],
  ["WORKSPACE", "РАБОЧЕЕ МЕСТО", "ЖҰМЫС ОРНЫ"],
  ["Business", "Бизнес", "Бизнес"],
  ["BUSINESS", "БИЗНЕС", "БИЗНЕС"],
  ["Intelligence", "Аналитика", "Талдау"],
  ["Account", "Аккаунт", "Аккаунт"],
  ["Dashboard", "Главная", "Басты бет"],
  ["Orders", "Заказы", "Тапсырыстар"],
  ["Order", "Заказ", "Тапсырыс"],
  ["Messages", "Сообщения", "Хабарламалар"],
  ["Soon", "Скоро", "Жақында"],
  ["My Store", "Мой магазин", "Менің дүкенім"],
  ["Products", "Товары", "Тауарлар"],
  ["Inventory", "Склад", "Қойма"],
  ["Finance", "Финансы", "Қаржы"],
  ["Business Analyst", "Бизнес-аналитик", "Бизнес-талдаушы"],
  ["Subscription", "Подписка", "Жазылым"],
  ["Settings", "Настройки", "Баптаулар"],
  ["Business owner", "Владелец бизнеса", "Бизнес иесі"],
  ["Pro trial", "Пробный Pro", "Pro сынақ"],
  ["days left", "дней осталось", "күн қалды"],
  ["days", "дней", "күн"],
  ["left", "осталось", "қалды"],
  ["Manage plan", "Управлять тарифом", "Тарифті басқару"],
  ["Welcome back,", "С возвращением,", "Қайта қош келдіңіз,"],
  ["Here's what's happening with your business.", "Что происходит в вашем бизнесе.", "Бизнесіңізде не болып жатыр."],
  ["New order", "Новый заказ", "Жаңа тапсырыс"],
  ["Business overview", "Обзор бизнеса", "Бизнес шолуы"],
  ["Total order value", "Сумма заказов", "Тапсырыстар сомасы"],
  ["Net payments", "Получено оплат", "Түскен төлемдер"],
  ["Total expenses", "Все расходы", "Барлық шығындар"],
  ["Expected contribution", "Ожидаемый доход", "Күтілетін табыс"],
  ["Recorded direct order costs", "Прямые расходы по заказам", "Тапсырыс бойынша тікелей шығындар"],
  ["Financial overview", "Финансовый обзор", "Қаржылық шолу"],
  ["Last 6 months", "Последние 6 месяцев", "Соңғы 6 ай"],
  ["Overview", "Обзор", "Шолу"],
  ["Cash flow", "Денежный поток", "Ақша ағыны"],
  ["Expenses", "Расходы", "Шығындар"],
  ["Order pipeline", "Этапы заказов", "Тапсырыс кезеңдері"],
  ["Active orders by stage", "Активные заказы по этапам", "Белсенді тапсырыстар кезеңі бойынша"],
  ["Active orders", "Активные заказы", "Белсенді тапсырыстар"],
  ["New orders", "Новые заказы", "Жаңа тапсырыстар"],
  ["In production", "В производстве", "Өндірісте"],
  ["Money received, expenses and estimated profit across your orders.", "Оплаты, расходы и примерная прибыль по заказам.", "Тапсырыстар бойынша төлем, шығын және болжамды пайда."],
  ["Received", "Получено", "Алынды"],
  ["Balance due", "Осталось получить", "Қалған төлем"],
  ["Estimated profit", "Примерная прибыль", "Болжамды пайда"],
  ["Est. profit", "Прибыль", "Пайда"],
  ["Price", "Цена", "Бағасы"],
  ["Estimated profit is order price minus expenses. It is not accounting data.", "Примерная прибыль: цена заказа минус расходы. Это не бухгалтерский учёт.", "Болжамды пайда: тапсырыс бағасынан шығындар алынады. Бұл бухгалтерлік есеп емес."],
  ["Product catalog", "Каталог товаров", "Тауарлар каталогы"],
  ["Explore products and services", "Товары и услуги", "Тауарлар мен қызметтер"],
  ["Store information", "О магазине", "Дүкен туралы"],
  ["Address", "Адрес", "Мекенжай"],
  ["Working hours", "Время работы", "Жұмыс уақыты"],
  ["Delivery", "Доставка", "Жеткізу"],
  ["Contact details", "Контакты", "Байланыс"],
  ["Delivery available", "Есть доставка", "Жеткізу бар"],
  ["Store pickup", "Самовывоз", "Өзі алып кету"],
  ["Made to order", "На заказ", "Тапсырыспен"],
  ["Add product", "Добавить товар", "Тауар қосу"],
  ["Add products and services with photos, prices and production times. Published items appear in My Store.", "Добавляйте товары с фото, ценой и сроком. Опубликованные видны в магазине.", "Тауарларды фото, баға және мерзімімен қосыңыз. Жарияланғандары дүкенде көрінеді."],
  ["All", "Все", "Барлығы"],
  ["Published", "Опубликованы", "Жарияланған"],
  ["Drafts", "Черновики", "Нобайлар"],
  ["Hidden", "Скрытые", "Жасырылған"],
  ["Archived", "Архив", "Мұрағат"],
  ["Edit", "Изменить", "Өзгерту"],
  ["Hide", "Скрыть", "Жасыру"],
  ["Archive", "В архив", "Мұрағаттау"],
  ["Confirm", "Подтвердить", "Растау"],
  ["Ready", "Готов", "Дайын"],
  ["Completed", "Завершён", "Аяқталды"],
  ["Draft", "Черновик", "Нобай"],
  ["Confirmed", "Подтверждён", "Расталды"],
  ["Save", "Сохранить", "Сақтау"],
  ["Cancel", "Отмена", "Бас тарту"],
  ["Delete", "Удалить", "Жою"],
  ["Sign out", "Выйти", "Шығу"],
  ["Light", "Светлая", "Жарық"],
  ["Dark", "Тёмная", "Қараңғы"],
  ["System", "Как в системе", "Жүйедегідей"],
];

// Parts of sentences that contain numbers
const parts: [RegExp, string, string][] = [
  [/confirmed or open orders, excluding drafts and cancellations/, "открытых заказов, без черновиков и отмен", "ашық тапсырыс, нобай мен бас тартылғандарсыз"],
  [/contribution margin/, "маржа", "маржа"],
  [/outstanding$/, "к получению", "алынуы керек"],
  [/All time/, "За всё время", "Барлық уақыт"],
  [/(\d+) days/, "$1 дней", "$1 күн"],
  [/(\d+) products?/, "Товаров: $1", "Тауар: $1"],
];

const originals = new WeakMap<Node, { source: string; shown: string }>();

function translate(text: string, lang: Lang) {
  const key = text.trim();
  if (!key || lang === "en") return text;

  const row = words.find((w) => w[0] === key);
  if (row) return text.replace(key, lang === "ru" ? row[1] : row[2]);

  return parts.reduce(
    (result, [pattern, ru, kk]) => result.replace(pattern, lang === "ru" ? ru : kk),
    text
  );
}

function apply(lang: Lang) {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();

  while (node) {
    const parent = node.parentElement;
    if (parent && !parent.closest("script,style,textarea,[data-no-translate]")) {
      const current = node.nodeValue ?? "";
      const saved = originals.get(node);
      const source = saved && saved.shown === current ? saved.source : current;
      const shown = translate(source, lang);
      originals.set(node, { source, shown });
      if (shown !== current) node.nodeValue = shown;
    }
    node = walker.nextNode();
  }
}

function savedLang(): Lang {
  const saved = window.localStorage.getItem("orderpilot-lang");
  return saved === "ru" || saved === "kk" ? saved : "en";
}

export default function LanguageSwitcher() {
  const [lang, setLang] = useState<Lang>("en");

  useEffect(() => {
    const update = () => setLang(savedLang());
    update();
    window.addEventListener("orderpilot-lang", update);
    return () => window.removeEventListener("orderpilot-lang", update);
  }, []);

  useEffect(() => {
    let observer: MutationObserver | undefined;
    const timer = window.setTimeout(() => {
      apply(lang);
      document.documentElement.lang = lang;
      observer = new MutationObserver(() => apply(lang));
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
      });
    }, 100);

    return () => {
      window.clearTimeout(timer);
      observer?.disconnect();
    };
  }, [lang]);

  return null;
}
