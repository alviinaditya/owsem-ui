import { notFound } from "next/navigation";
import { SiteShell } from "@/components/site-shell";
import { isLang } from "@/lib/i18n";

// Every docs page: the sidebar, the tools, and the search. A layout, so it stays mounted from page
// to page and keeps its scroll position.
export default async function SiteLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return <SiteShell lang={lang}>{children}</SiteShell>;
}
