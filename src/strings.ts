// UI strings, with a host override: a partial dictionary or a resolver function. English is always
// there; every other language is a file of its own, loaded when setFontLocale chooses it.
import en from "./locales/en.js";
import type { WebFontGroup } from "./catalog.js";

export type FontStringKey =
  | "font" | "cancel" | "close" | "fontsInDocument" | "fontsAll" | "fontsMore" | "fontsShowMine"
  | "fontsGetMore" | "fontMissing" | "fontsFound" | "fontsNoneFound" | "fontsGetTitle" | "fontsConsent"
  | "fontsContinue" | "fontsCatalogNote" | "fontsSearch" | "fontsLoading" | "fontsLoadFailed"
  | "fontsLoadFile" | "fontsFileInvalid" | "fontsFileTooBig" | "fontsFileSessionOnly" | "fontsChooseFace" | "fontsAllFaces"
  | `fontGroup_${WebFontGroup}`;

export type FontStrings = Record<FontStringKey, string>;

/** Returns a string for a key, or undefined to fall through to the built-in one. */
export type FontStringResolver = (key: FontStringKey, params?: Record<string, string | number>) => string | undefined;

const LOADERS: Record<string, () => Promise<{ default: Partial<FontStrings> }>> = {
  fr: () => import("./locales/fr.js"),
  ja: () => import("./locales/ja.js"),
  es: () => import("./locales/es.js"),
  de: () => import("./locales/de.js"),
  pt: () => import("./locales/pt.js"),
  ru: () => import("./locales/ru.js"),
  zh: () => import("./locales/zh.js"),
  it: () => import("./locales/it.js"),
  pl: () => import("./locales/pl.js"),
  ko: () => import("./locales/ko.js"),
  tr: () => import("./locales/tr.js"),
  nl: () => import("./locales/nl.js"),
  sv: () => import("./locales/sv.js"),
  nb: () => import("./locales/nb.js"),
  da: () => import("./locales/da.js"),
  uk: () => import("./locales/uk.js"),
  cs: () => import("./locales/cs.js"),
  sk: () => import("./locales/sk.js"),
  bg: () => import("./locales/bg.js"),
  sr: () => import("./locales/sr.js"),
  hr: () => import("./locales/hr.js"),
  hu: () => import("./locales/hu.js"),
  ro: () => import("./locales/ro.js"),
  el: () => import("./locales/el.js"),
  fi: () => import("./locales/fi.js"),
  vi: () => import("./locales/vi.js"),
  id: () => import("./locales/id.js"),
  he: () => import("./locales/he.js"),
  ar: () => import("./locales/ar.js"),
  fa: () => import("./locales/fa.js"),
  "zh-TW": () => import("./locales/zh-TW.js"),
};

const loaded: Record<string, Partial<FontStrings>> = { en };
let active: Partial<FontStrings> = en;
let activeCode = "en";
let chosen = false;
let override: Partial<FontStrings> | FontStringResolver | null = null;

/** The built-in locale codes. */
export const fontLocales = (): string[] => ["en", ...Object.keys(LOADERS)];

/** The built-in locale for a BCP 47 tag ("pt-BR" is "pt", "zh-HK" is "zh-TW"), or "en". */
function localeOf(code: string): string {
  const parts = code.toLowerCase().split("-");
  const base = parts[0]!;
  if (base === "zh") return parts.some((p) => ["tw", "hk", "mo", "hant"].includes(p)) ? "zh-TW" : "zh";
  if (base === "no" || base === "nn") return "nb";
  if (base === "iw") return "he";
  if (base === "in") return "id";
  return LOADERS[base] ? base : "en";
}

/**
 * Pick a built-in locale ("fr", "pt-BR", ...); unknown codes and failed loads give English, the
 * default. Await it before showing a picker: the language loads on first use.
 */
export async function setFontLocale(code: string): Promise<void> {
  const want = (activeCode = localeOf(code));
  chosen = true;
  let dict = loaded[want];
  if (!dict) {
    try {
      dict = loaded[want] = (await LOADERS[want]!()).default;
    } catch {
      dict = en;
    }
  }
  if (activeCode === want) active = dict; // unless another switch came in meanwhile
}

export const getFontLocale = (): string => activeCode;

/** The lang for fontshelf UI: the chosen locale, or null to inherit the page's. */
export const fontUiLang = (): string | null => (chosen ? activeCode : null);

/** Host strings that win over the built-in ones (null clears). */
export function setFontStrings(strings: Partial<FontStrings> | FontStringResolver | null): void {
  override = strings;
}

const fill = (s: string, params?: Record<string, string | number>): string =>
  params ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in params ? String(params[k]) : m)) : s;

/** A UI string with {param} substitution. */
export function fontT(key: FontStringKey, params?: Record<string, string | number>): string {
  if (typeof override === "function") {
    const s = override(key, params);
    if (s !== undefined) return s;
  } else if (override?.[key] !== undefined) {
    return fill(override[key]!, params);
  }
  return fill(active[key] ?? en[key], params);
}
