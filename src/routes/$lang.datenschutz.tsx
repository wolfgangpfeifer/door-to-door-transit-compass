import { createFileRoute } from "@tanstack/react-router";

import { Privacy } from "@/components/Legal";
import { pageHead, subTitle } from "@/lib/head";
import { isLang, type Lang } from "@/lib/i18n";

const DESCRIPTION: Record<Lang, string> = {
  de: "Datenschutz beim Haustür-Fahrplan: keine Cookies, kein Tracking. Welche Daten an Transitous und OpenFreeMap gehen.",
  en: "Privacy at Haustür-Fahrplan: no cookies, no tracking. Which data is sent to Transitous and OpenFreeMap.",
  ar: "حماية البيانات في Haustür-Fahrplan: بدون Cookies وبدون تتبّع. ما البيانات التي تُرسل إلى Transitous و OpenFreeMap.",
};

export const Route = createFileRoute("/$lang/datenschutz")({
  head: ({ params }) => {
    const lang = isLang(params.lang) ? params.lang : "de";
    return pageHead(lang, "/datenschutz", subTitle(lang, "privacy"), DESCRIPTION[lang]);
  },
  component: PrivacyPage,
});

function PrivacyPage() {
  const { lang } = Route.useParams();
  return isLang(lang) ? <Privacy lang={lang} /> : null;
}
