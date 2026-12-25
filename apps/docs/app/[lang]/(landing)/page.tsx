import "./intro.css";
import "./landing.css";
import type { Metadata, Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonVariants } from "owsem-ui/base";
import ui from "owsem-ui/package.json";
import { DocsSearch } from "@/components/docs-search";
import { Icon } from "@/components/icons/icon";
import { HeroTitle } from "@/components/landing/hero-title";
import { Intro, ReplayIntro } from "@/components/landing/intro";
import { LandingHeader } from "@/components/landing/landing-header";
import { NameWall } from "@/components/landing/name-wall";
import { Own } from "@/components/landing/own";
import { Scope } from "@/components/landing/scope";
import { Shades } from "@/components/landing/shades";
import { Still } from "@/components/landing/still";
import { isAvailable, readingOrder } from "@/lib/catalog";
import { format, getDictionary } from "@/lib/dictionaries";
import { isLang, localeAlternates } from "@/lib/i18n";
import { buildSearchIndex } from "@/lib/search-index";

const REPOSITORY = "https://github.com/alviinaditya/owsem-ui";
const available = readingOrder.filter(isAvailable);
const total = available.length;

export async function generateMetadata(props: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await props.params;
  if (!isLang(lang)) notFound();
  const t = getDictionary(lang).landing;
  return {
    title: { absolute: t.title },
    description: format(t.description, { total }),
    alternates: localeAlternates(lang, ""),
  };
}

export default async function LandingPage(props: PageProps<"/[lang]">) {
  const { lang } = await props.params;
  if (!isLang(lang)) notFound();
  const dict = getDictionary(lang);
  const t = dict.landing;
  return (
    <div className="lp">
      <Intro skip={t.skip} />
      <LandingHeader lang={lang} dict={dict} />
      <main id="content">
        <div className="lp-hero">
          <div className="lp-rise">
            <HeroTitle calm={t.calm} look={t.look} owsem={t.owsem} />
          </div>
          <div className="lp-hero-foot lp-rise" style={{ "--i": 1 } as React.CSSProperties}>
            <p>{format(t.lead, { total })}</p>
            <div className="lp-actions">
              <Link href={`/${lang}/components`} className={buttonVariants({ size: "lg" })}>
                {t.browse}
                <Icon name="arrow-right" />
              </Link>
              <Link
                href={`/${lang}/docs`}
                className={buttonVariants({ variant: "secondary", size: "lg" })}
              >
                {t.start}
              </Link>
            </div>
          </div>
          <div className="lp-rise" style={{ "--i": 2 } as React.CSSProperties}>
            <Scope
              titles={Object.fromEntries(available.map((entry) => [entry.name, entry.title]))}
              lang={lang}
              soon={dict.catalog.soon}
              hint={t.scopeHint}
            />
          </div>
        </div>

        <Shades t={t} common={dict.common}>
          <h2>{t.shadesTitle}</h2>
        </Shades>

        <section className="lp-section">
          <Still text={t.stillTitle} />
          <dl className="lp-rules">
            {t.rules.map((rule) => (
              <div key={rule.title}>
                <dt>{rule.title}</dt>
                <dd>{rule.body}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="lp-section">
          <div className="lp-head">
            <h2>{t.wallTitle}</h2>
            <p>{t.wallLead}</p>
          </div>
          <NameWall
            entries={available.map(({ name, title }) => ({ name, title }))}
            lang={lang}
            label={t.components}
            soon={dict.catalog.soon}
          />
        </section>

        <section className="lp-section lp-own">
          <div className="lp-head">
            <h2>{t.ownTitle}</h2>
            <Link href={`/${lang}/docs`} className="lp-more">
              {t.ownDocs}
              <Icon name="arrow-right" size={16} />
            </Link>
          </div>
          <Own t={t} common={dict.common} />
          {ui.version === "0.0.0" ? <p className="lp-own-note">{t.prerelease}</p> : null}
        </section>
      </main>
      <footer className="lp-footer">
        <span>OwsemUI, {t.license}</span>
        <nav aria-label={t.footer}>
          <Link href={`/${lang}/docs/theming` as Route}>{t.theming}</Link>
          <Link href={`/${lang}/docs/accessibility` as Route}>{t.accessibility}</Link>
          <Link href={`/${lang}/docs/changelog` as Route}>{t.changelog}</Link>
          <a href={REPOSITORY}>{t.github}</a>
        </nav>
        <ReplayIntro label={t.replay} />
      </footer>
      <DocsSearch
        groups={buildSearchIndex(lang, dict)}
        labels={dict.search}
        families={dict.catalog.families}
        soon={dict.catalog.soon}
      />
    </div>
  );
}
