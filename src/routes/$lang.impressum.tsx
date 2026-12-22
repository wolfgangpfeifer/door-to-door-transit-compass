import { createFileRoute } from "@tanstack/react-router";

import { Imprint } from "@/components/Legal";
import { pageHead, subTitle } from "@/lib/head";
import { isLang, type Lang } from "@/lib/i18n";

const DESCRIPTION: Record<Lang, string> = {
  de: "Impressum des Haustür-Fahrplans: Anbieter, Kontakt und Hinweise zum nicht kommerziellen Angebot.",
  en: "Legal notice for Haustür-Fahrplan: provider, contact, and notes on this non-commercial service.",
  ar: "بيانات ناشر Haustür-Fahrplan: المزوّد، الاتصال، وملاحظات عن هذه الخدمة غير التجارية.",
};

export const Route = createFileRoute("/$lang/impressum")({
  head: ({ params }) => {
    const lang = isLang(params.lang) ? params.lang : "de";
    return pageHead(lang, "/impressum", subTitle(lang, "imprint"), DESCRIPTION[lang]);
  },
  component: ImprintPage,
});

function ImprintPage() {
  const { lang } = Route.useParams();
  return isLang(lang) ? <Imprint lang={lang} /> : null;
}
