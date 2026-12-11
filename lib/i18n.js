import { useEffect } from "react";
import { useRouter } from "next/router";
import base from "../data/portfolio.json";
import trOverrides from "../data/portfolio.tr.json";
import strings from "./strings";

export const LOCALES = ["en", "tr"];
const PREF_KEY = "lang";

// Turkish content lives in data/portfolio.tr.json and only holds the fields
// that differ. Objects merge by key and arrays merge item by item, so links,
// ids and anything else untranslated come from data/portfolio.json.
const merge = (a, b) => {
  if (b === undefined) return a;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (b.every((v) => typeof v !== "object")) return b;
    return a.map((item, i) => merge(item, b[i]));
  }
  if (a && b && typeof a === "object" && typeof b === "object") {
    const out = { ...a };
    Object.keys(b).forEach((k) => {
      out[k] = merge(a[k], b[k]);
    });
    return out;
  }
  return b;
};

const content = { en: base, tr: merge(base, trOverrides) };

export const useContent = () => {
  const { locale } = useRouter();
  const lang = content[locale] ? locale : "en";
  return { data: content[lang], t: strings[lang], locale: lang };
};

export const rememberLocale = (locale) => {
  try {
    localStorage.setItem(PREF_KEY, locale);
  } catch (e) {
    // Storage unavailable: the choice just won't be remembered.
  }
};

// Send visitors who prefer Turkish (their own earlier choice, or a Turkish
// browser on a first visit) from the default English pages to the Turkish
// ones. A /tr address is always respected as it is. Uses localStorage, not a
// cookie.
export const useLocalePreference = () => {
  const router = useRouter();
  useEffect(() => {
    let pref = null;
    try {
      pref = localStorage.getItem(PREF_KEY);
    } catch (e) {
      pref = null;
    }
    if (!pref) {
      pref = (navigator.language || "").toLowerCase().startsWith("tr") ? "tr" : "en";
    }
    if (pref === "tr" && router.locale !== "tr") {
      router.replace(router.asPath, undefined, { locale: "tr", scroll: false });
    }
    // Run once on arrival only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
};
