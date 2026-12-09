import locales from "./locales.json";
import messages from "./messages.json";

export const LOCALES = locales;
export type Lang = keyof typeof LOCALES;
export const LANGUAGES = Object.keys(LOCALES) as Lang[];

const LANG_KEY = "cm_lang";
const translations: Record<string, string[] | undefined> = messages;
const translationIndex: Partial<Record<Lang, number>> = { "pt-br": 0, es: 1, el: 2 };

export function isLang(value: string): value is Lang {
  return Object.hasOwn(LOCALES, value);
}

export function langFromPath(pathname: string): Lang | null {
  const prefix = pathname.split("/")[1];
  return isLang(prefix) ? prefix : null;
}

export function preferredLang(): Lang {
  const saved = localStorage.getItem(LANG_KEY);
  if (saved && isLang(saved)) return saved;

  for (const preference of navigator.languages ?? [navigator.language]) {
    const base = preference.toLowerCase().split("-")[0];
    const lang = base === "uk" ? "ua" : base === "pt" ? "pt-br" : base;
    if (isLang(lang)) return lang;
  }
  return "en";
}

export let currentLang: Lang = langFromPath(window.location.pathname) ?? preferredLang();

export function setLang(lang: Lang, remember = false) {
  currentLang = lang;
  if (remember) localStorage.setItem(LANG_KEY, lang);
}

export function textFor(lang: Lang, en: string, ru = en, ua = en): string {
  const index = translationIndex[lang];
  return index === undefined ? lang === "ru" ? ru : lang === "ua" ? ua : en : translations[en]?.[index] ?? en;
}

export function t(en: string, ru?: string, ua?: string): string {
  return textFor(currentLang, en, ru, ua);
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function tipAttr(en: string, ru: string, ua: string) {
  return `title="${escapeHtml(t(en, ru, ua))}"`;
}

export function helpHtml(en: string, ru: string, ua: string) {
  const msg = escapeHtml(t(en, ru, ua));
  const label = escapeHtml(t("More info", "Подробнее", "Докладніше"));
  // Inline help icon with tooltip (hover on desktop, tap on mobile)
  return `
    <span class="helpwrap">
      <button type="button" class="helpbtn" aria-label="${label}">
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-14.5a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5ZM10.75 10a1.25 1.25 0 0 1 2.5 0v7a1.25 1.25 0 0 1-2.5 0v-7Z"/>
        </svg>
      </button>
      <span class="helptip" role="tooltip">${msg}</span>
    </span>
  `;
}