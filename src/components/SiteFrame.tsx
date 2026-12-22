import { Link, useLocation } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { DICT, LANGS, LANG_KEY, LANG_NAME, type Lang } from "@/lib/i18n";
import { SITE } from "@/lib/site";

type Sub = "" | "impressum" | "datenschutz";

function PageLink({ lang, sub, children, onClick }: { lang: Lang; sub: Sub; children: ReactNode; onClick?: () => void }) {
  const rest = { params: { lang }, lang, hrefLang: lang, ...(onClick ? { onClick } : {}) };
  if (sub === "impressum")
    return (
      <Link to="/$lang/impressum" {...rest}>
        {children}
      </Link>
    );
  if (sub === "datenschutz")
    return (
      <Link to="/$lang/datenschutz" {...rest}>
        {children}
      </Link>
    );
  return (
    <Link to="/$lang" {...rest}>
      {children}
    </Link>
  );
}

const remember = (lang: Lang) => {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    /* ohne Speicher gilt die Auswahl nur für diesen Besuch */
  }
};

/** Kopf mit Sprachwahl und Fuß mit den Pflichtangaben, auf jeder Seite. */
export function SiteFrame({ lang, children }: { lang: Lang; children: ReactNode }) {
  const t = DICT[lang];
  const path = useLocation({ select: (l) => l.pathname }).replace(/\/+$/, "");
  const sub: Sub = path.endsWith("/impressum") ? "impressum" : path.endsWith("/datenschutz") ? "datenschutz" : "";
  const Brand = sub === "" ? "h1" : "p";
  return (
    <>
      <header className="hf-sign">
        <div className="hf-wrap hf-head">
          <div className="hf-headrow">
            <Brand className="hf-brand" lang="de">
              {sub === "" ? (
                SITE.name
              ) : (
                <Link to="/$lang" params={{ lang }} aria-label={`${SITE.name} – ${t.home}`}>
                  {SITE.name}
                </Link>
              )}
            </Brand>
            <nav aria-label={t.language}>
              <ul className="hf-langs">
                {LANGS.map((l) => (
                  <li key={l}>
                    <PageLink lang={l} sub={sub} onClick={() => remember(l)}>
                      {LANG_NAME[l]}
                    </PageLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </header>
      {children}
      <footer className="hf-foot">
        <div className="hf-wrap">
          <p>{t.footDisclaimer}</p>
          <p>
            {t.footTimetable} <a href="https://transitous.org/">Transitous</a> (
            <a href="https://transitous.org/sources/">{t.footSources}</a>). {t.footMap}{" "}
            <a href="https://openfreemap.org/">OpenFreeMap</a>, © OpenMapTiles, {t.footData} ©{" "}
            <a href="https://www.openstreetmap.org/copyright">{t.footOsm}</a>.
          </p>
          <ul className="hf-footnav">
            <li>
              {SITE.sourceUrl ? <a href={SITE.sourceUrl}>{t.footSource}</a> : <span>{t.footSourcePending}</span>}
            </li>
            <li>
              <a href={`mailto:${SITE.email}`}>{t.footContact}</a>
            </li>
            <li>
              <Link to="/$lang/impressum" params={{ lang }}>
                {t.imprint}
              </Link>
            </li>
            <li>
              <Link to="/$lang/datenschutz" params={{ lang }}>
                {t.privacy}
              </Link>
            </li>
          </ul>
        </div>
      </footer>
    </>
  );
}
