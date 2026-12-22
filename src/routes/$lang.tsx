import { Outlet, createFileRoute, notFound } from "@tanstack/react-router";

import { SiteFrame } from "@/components/SiteFrame";
import { isLang } from "@/lib/i18n";

export const Route = createFileRoute("/$lang")({
  beforeLoad: ({ params }) => {
    if (!isLang(params.lang)) throw notFound();
  },
  component: LangLayout,
});

function LangLayout() {
  const { lang } = Route.useParams();
  if (!isLang(lang)) return null;
  return (
    <SiteFrame lang={lang}>
      <Outlet />
    </SiteFrame>
  );
}
