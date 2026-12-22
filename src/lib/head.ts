import { DICT, LANGS, type Lang } from "./i18n";
import { SITE } from "./site";

/** Seitentitel, Beschreibung und hreflang-Angaben für eine Seite, die es in allen Sprachen gibt. */
export function pageHead(lang: Lang, sub: "" | "/impressum" | "/datenschutz", title: string, description: string) {
  const href = (l: Lang) => `${SITE.url}/${l}${sub}`;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: { de: "de_DE", en: "en_US", ar: "ar" }[lang] },
      { name: "twitter:card", content: "summary" },
    ],
    links: [
      ...(SITE.url ? [{ rel: "canonical", href: href(lang) }] : []),
      ...LANGS.map((l) => ({ rel: "alternate", hrefLang: l === "en" ? "en-US" : l, href: href(l) })),
      { rel: "alternate", hrefLang: "x-default", href: href("de") },
    ],
  };
}

export const subTitle = (lang: Lang, key: "imprint" | "privacy") =>
  `${DICT[lang][key]} – ${SITE.name}`;
