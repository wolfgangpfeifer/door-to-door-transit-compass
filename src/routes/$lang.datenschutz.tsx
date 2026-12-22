import { createFileRoute } from "@tanstack/react-router";

import { Privacy } from "@/components/Legal";
import { pageHead, subTitle } from "@/lib/head";
import { isLang, type Lang } from "@/lib/i18n";

const DESCRIPTION: Record<Lang, string> = {
  de: "Datenschutz beim Haustür-Fahrplan: Hosting, Besucherstatistik, Browserspeicher sowie Datenübermittlung an Transitous und OpenFreeMap.",
  en: "Privacy at Haustür-Fahrplan: hosting, visitor analytics, browser storage and data sent to Transitous and OpenFreeMap.",
  ar: "حماية البيانات في Haustür-Fahrplan: الاستضافة وإحصاءات الزيارات والحفظ في المتصفح والبيانات المرسلة إلى Transitous و OpenFreeMap.",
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
