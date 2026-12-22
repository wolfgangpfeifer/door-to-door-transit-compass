import { createFileRoute } from "@tanstack/react-router";

import { Planner } from "@/components/planner/Planner";
import { pageHead } from "@/lib/head";
import { DICT, isLang } from "@/lib/i18n";

export const Route = createFileRoute("/$lang/")({
  head: ({ params }) => {
    const lang = isLang(params.lang) ? params.lang : "de";
    return pageHead(lang, "", DICT[lang].metaTitle, DICT[lang].metaDescription);
  },
  component: PlannerPage,
});

function PlannerPage() {
  const { lang } = Route.useParams();
  return isLang(lang) ? <Planner lang={lang} /> : null;
}
