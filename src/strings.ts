// UI strings in 12 languages, with a host override: a partial dictionary or a resolver function.
import en from "./locales/en.js";
import fr from "./locales/fr.js";
import de from "./locales/de.js";
import es from "./locales/es.js";
import pt from "./locales/pt.js";
import ru from "./locales/ru.js";
import ja from "./locales/ja.js";
import zh from "./locales/zh.js";
import it from "./locales/it.js";
import pl from "./locales/pl.js";
import ko from "./locales/ko.js";
import tr from "./locales/tr.js";
import nl from "./locales/nl.js";
import sv from "./locales/sv.js";
import nb from "./locales/nb.js";
import da from "./locales/da.js";
import uk from "./locales/uk.js";
import cs from "./locales/cs.js";
import sk from "./locales/sk.js";
import bg from "./locales/bg.js";
import sr from "./locales/sr.js";
import hr from "./locales/hr.js";
import hu from "./locales/hu.js";
import he from "./locales/he.js";
import ar from "./locales/ar.js";
import fa from "./locales/fa.js";
import zhTW from "./locales/zh-TW.js";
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

const LOCALES: Record<string, Partial<FontStrings>> = {
  en, fr, de, es, pt, ru, ja, zh, it, pl, ko, tr, nl, sv, nb, da, uk, cs, sk, bg, sr, hr, hu, he, ar, fa, "zh-TW": zhTW,
};

let active: Partial<FontStrings> = en;
let activeCode = "en";
let chosen = false;
let override: Partial<FontStrings> | FontStringResolver | null = null;

/** The built-in locale codes. */
export const fontLocales = (): string[] => Object.keys(LOCALES);

/** The built-in locale for a BCP 47 tag ("pt-BR" is "pt", "zh-HK" is "zh-TW"), or "en". */
function localeOf(code: string): string {
  const parts = code.toLowerCase().split("-");
  const base = parts[0]!;
  if (base === "zh") return parts.some((p) => ["tw", "hk", "mo", "hant"].includes(p)) ? "zh-TW" : "zh";
  if (base === "no" || base === "nn") return "nb";
  if (base === "iw") return "he";
  return LOCALES[base] ? base : "en";
}

/** Pick a built-in locale ("fr", "pt-BR", ...); unknown codes fall back to English. Default "en". */
export function setFontLocale(code: string): void {
  activeCode = localeOf(code);
  active = LOCALES[activeCode]!;
  chosen = true;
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
