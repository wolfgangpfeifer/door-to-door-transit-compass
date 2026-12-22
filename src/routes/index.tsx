import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { pageHead } from "@/lib/head";
import { DICT, LANGS, LANG_KEY, LANG_NAME, pickLang } from "@/lib/i18n";
import { SITE } from "@/lib/site";

export const Route = createFileRoute("/")({
  head: () => pageHead("de", "", DICT.de.metaTitle, DICT.de.metaDescription),
  component: Index,
});

/** Leitet zur gemerkten Sprache weiter, sonst zur Browsersprache, sonst zu Deutsch. */
function Index() {
  const navigate = useNavigate();
  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(LANG_KEY);
    } catch {
      /* ohne Speicher entscheidet die Browsersprache */
    }
    void navigate({
      to: "/$lang",
      params: { lang: pickLang(stored, navigator.languages ?? [navigator.language]) },
      replace: true,
    });
  }, [navigate]);

  return (
    <main className="hf-sign hf-start">
      <div>
        <h1 className="hf-brand">{SITE.name}</h1>
        <nav aria-label="Sprache / Language / اللغة">
          <ul className="hf-langs" style={{ justifyContent: "center", marginTop: 16 }}>
            {LANGS.map((l) => (
              <li key={l}>
                <Link to="/$lang" params={{ lang: l }} lang={l} hrefLang={l}>
                  {LANG_NAME[l]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </main>
  );
}
