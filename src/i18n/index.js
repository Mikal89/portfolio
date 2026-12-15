import zhUi from "./zh-ui.js";
import zhContent from "./zh-content.js";

// The site speaks English or Simplified Chinese. The choice is read once, before anything
// renders: a ?lang= link wins, then what the visitor picked before, then their browser.
// Text stays written in English in the code and data; Chinese comes from the dictionaries
// below, keyed by the English text itself, so anything without a translation stays English.
const STORE = "site-lang";
export const languages = [
  { id: "en", label: "English", short: "EN" },
  { id: "zh", label: "简体中文", short: "中" },
];

function readLanguage() {
  try {
    const param = new URLSearchParams(window.location.search).get("lang");
    if (param === "en" || param === "zh") {
      localStorage.setItem(STORE, param);
      return param;
    }
    const stored = localStorage.getItem(STORE);
    if (stored === "en" || stored === "zh") return stored;
  } catch { /* storage unavailable */ }
  const preferred = (navigator.languages || [navigator.language || "en"]).map((entry) => entry.toLowerCase());
  return preferred[0]?.startsWith("zh") ? "zh" : "en";
}

export const lang = typeof window === "undefined" ? "en" : readLanguage();
export const isZh = lang === "zh";
// For Intl date and time formatting.
export const locale = isZh ? "zh-CN" : "en-US";

const dictionary = isZh ? { ...zhContent, ...zhUi } : {};

if (typeof document !== "undefined") {
  document.documentElement.lang = isZh ? "zh-CN" : "en";
  if (isZh) document.title = "Michael Li 作品集";
}

// t("Close window") → "关闭窗口" in Chinese, the English otherwise.
export function t(text) {
  return (typeof text === "string" && dictionary[text]) || text;
}

// The English a translated string came from, for code that reads meaning from English words
// (e.g. picking an image's layout from its title).
let reverse = null;
export function original(text) {
  if (!isZh || typeof text !== "string") return text;
  reverse ??= Object.fromEntries(Object.entries(dictionary).map(([en, zh]) => [zh, en]));
  return reverse[text] || text;
}

// t with {placeholders}: tf("{count} images", { count: 3 }).
export function tf(text, values) {
  return t(text).replace(/\{(\w+)\}/g, (_, key) => (key in values ? values[key] : `{${key}}`));
}

// Keys whose values are identifiers or addresses, never words on screen.
const KEEP = new Set(["id", "slug", "href", "src", "image", "cover", "preview", "logo", "video", "poster", "sourceUrl", "tone", "kind", "size", "layout", "folder", "symbol", "mark", "shape", "url", "key"]);

// A copy of content data with every string that has a translation swapped for it.
export function localize(value, key) {
  if (!isZh) return value;
  if (typeof value === "string") return KEEP.has(key) ? value : t(value);
  if (Array.isArray(value)) return value.map((entry) => localize(entry, key));
  if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, localize(v, k)]));
  }
  return value;
}

// Switching reloads the page in the other language (open windows and the desktop come
// back as they were; the intro splash is skipped).
export function setLanguage(next) {
  if (next === lang) return;
  try {
    localStorage.setItem(STORE, next);
    sessionStorage.setItem("skip-intro", "1");
  } catch { /* storage unavailable */ }
  const url = new URL(window.location.href);
  url.searchParams.delete("lang");
  document.documentElement.classList.add("is-switching-language");
  setTimeout(() => {
    if (url.href !== window.location.href) window.location.replace(url.href);
    else window.location.reload();
  }, 140);
}
