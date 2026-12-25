"use client";

import type { Route } from "next";
import Link from "next/link";
import { buttonVariants, Toolbar, Tooltip } from "owsem-ui/base";
import type { Dictionary } from "@/lib/dictionaries";
import type { Lang } from "@/lib/i18n";
import { SearchTrigger } from "../docs-search";
import { Icon } from "../icons/icon";
import { LanguageMenu } from "../language-link";
import { toggleSiteTheme } from "../site-theme";
import { Tip } from "../tip";
import { Lockup } from "./lockup";

/** The landing page's bar. Its logo is the one the intro plays on (intro.css). */
export function LandingHeader({ lang, dict }: { lang: Lang; dict: Dictionary }) {
  const t = dict.landing;
  return (
    <header className="lp-header">
      <Link href={`/${lang}`} className="lp-brand" aria-label="OwsemUI">
        <Lockup />
      </Link>
      <nav className="lp-nav" aria-label={t.nav}>
        <Link href={`/${lang}/components`}>{t.components}</Link>
        <Link href={`/${lang}/docs`}>{t.docs}</Link>
        <Link href={`/${lang}/docs/skills` as Route}>{t.skills}</Link>
      </nav>
      <div className="lp-header-end">
        <SearchTrigger label={dict.search.trigger} />
        <Tooltip.Provider>
          <Toolbar.Root className="cp-tools" aria-label={dict.nav.tools}>
            <Tip
              trigger={
                <Toolbar.Button
                  className="cp-tool"
                  aria-label={dict.cp.theme}
                  onClick={toggleSiteTheme}
                >
                  <Icon name="contrast" size={16} />
                </Toolbar.Button>
              }
              label={dict.cp.theme}
            />
            <LanguageMenu lang={lang} />
          </Toolbar.Root>
        </Tooltip.Provider>
        <Link href={`/${lang}/docs`} className={`lp-start ${buttonVariants({ size: "sm" })}`}>
          {t.start}
        </Link>
      </div>
    </header>
  );
}
