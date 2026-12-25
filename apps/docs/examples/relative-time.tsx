"use client";

import { RelativeTime } from "owsem-ui/owsem";
import { useState } from "react";
import { ClientOnly } from "@/components/client-only";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";
import { isDefaultSetup, type TokenSetup } from "@/lib/token-setup";

const TEXT = {
  id: {
    edited: "Diubah",
    due: "Tenggat",
    joined: "Bergabung",
    long: "Panjang",
    short: "Pendek",
    narrow: "Sempit",
  },
  en: {
    edited: "Edited",
    due: "Due",
    joined: "Joined",
    long: "Long",
    short: "Short",
    narrow: "Narrow",
  },
} satisfies Record<Lang, Record<string, string>>;

const LOCALE: Record<Lang, string> = { id: "id-ID", en: "en-US" };
const MINUTE = 60_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;
const STYLES = ["long", "short", "narrow"] as const;

/** The end of the calendar day that many days ahead: read as that many days at any hour. */
const endOfDay = (days: number) => new Date().setHours(23, 59, 59, 0) + days * DAY;

/** A moment so far from when the demo first drew, so the text is the same on every visit. */
function useMoment(at: () => number): number {
  const [date] = useState(at);
  return date;
}

function Row({
  label,
  offset = 0,
  days,
  lang,
  sentence,
  ...props
}: {
  /** The label and the time as one sentence, not two columns. */
  sentence?: boolean;
  label: string;
  offset?: number;
  days?: number;
  lang: Lang;
  formatStyle?: (typeof STYLES)[number];
  absoluteAfter?: number;
  locale?: string;
}) {
  const date = useMoment(() => (days === undefined ? Date.now() + offset : endOfDay(days)));
  return (
    <p className={sentence ? "demo-relative-sentence" : "demo-relative-row"}>
      <span>{label}</span> <RelativeTime date={date} locale={LOCALE[lang]} {...props} />
    </p>
  );
}

function Default({ lang }: { lang: Lang }) {
  return (
    <div className="demo-relative">
      <Row sentence lang={lang} label={TEXT[lang].edited} offset={-38 * MINUTE} />
    </div>
  );
}

function Styles({ lang }: { lang: Lang }) {
  return (
    <div className="demo-relative">
      {STYLES.map((style) => (
        <Row
          key={style}
          lang={lang}
          label={TEXT[lang][style]}
          offset={-5 * HOUR}
          formatStyle={style}
        />
      ))}
    </div>
  );
}

function Future({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-relative">
      <Row lang={lang} label={t.due} offset={30 * MINUTE + 30_000} />
      <Row lang={lang} label={t.due} days={1} />
      <Row lang={lang} label={t.due} days={3} />
    </div>
  );
}

function Absolute({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-relative">
      <Row lang={lang} label={t.joined} offset={-20 * DAY} />
      <Row lang={lang} label={t.joined} offset={-400 * DAY} />
      <Row
        lang={lang}
        label={t.joined}
        offset={-20 * DAY}
        absoluteAfter={Number.POSITIVE_INFINITY}
      />
    </div>
  );
}

function Locales() {
  return (
    <div className="demo-relative">
      <Row lang="en" label="en-US" offset={-3 * DAY} />
      <Row lang="id" label="id-ID" offset={-3 * DAY} />
    </div>
  );
}

/** On fixed dates, so the server renders it too. */
function Specimen({ lang }: { lang: Lang }) {
  return (
    <div className="demo-relative">
      <p className="demo-relative-sentence">
        <span>{TEXT[lang].edited}</span>{" "}
        <RelativeTime
          date="2026-12-25T11:22:00Z"
          now="2026-12-25T12:00:00Z"
          timeZone="UTC"
          locale={LOCALE[lang]}
        />
      </p>
    </div>
  );
}

/** Any other setup comes from the owsem CLI, which copies the component into the project. */
const importLine = (setup: TokenSetup) =>
  `import { RelativeTime } from "${
    isDefaultSetup(setup) ? "owsem-ui/owsem" : "@/components/owsem/relative-time"
  }";`;
/** A sample's moment, held from the first draw as the demo's is. */
const moment = (name: string, at: string) => [`  const [${name}] = useState(() => ${at});`];
const ago = (amount: string) => `Date.now() - ${amount}`;
const reactLine = 'import { useState } from "react";';
const localeProp = (lang: Lang) => (lang === "en" ? "" : ' locale="id-ID"');

export const relativeTimeDefinition = defineComponent({
  item: "relative-time",
  imports: ["RelativeTime"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: 'Teks seperti "38 menit yang lalu" di dalam <time>, diperbarui sendiri; arahkan penunjuk untuk tanggal lengkapnya.',
        en: 'Text such as "38 minutes ago" in a <time>, kept up to date; hover for the full date.',
      },
      uses: ["RelativeTime"],
      demo: (lang) => (
        <ClientOnly>
          <Default lang={lang} />
        </ClientOnly>
      ),
      code: (setup, lang) => [
        exampleFile(
          "Edited",
          [importLine(setup), reactLine],
          [`<RelativeTime date={updatedAt}${localeProp(lang)} />`],
          moment("updatedAt", ago("38 * 60_000")),
        ),
      ],
    },
    {
      id: "styles",
      title: { id: "Gaya", en: "Styles" },
      description: {
        id: "formatStyle long, short, atau narrow, seperti style milik Intl.RelativeTimeFormat.",
        en: "formatStyle long, short, or narrow, as Intl.RelativeTimeFormat's style.",
      },
      uses: ["RelativeTime"],
      demo: (lang) => (
        <ClientOnly>
          <Styles lang={lang} />
        </ClientOnly>
      ),
      code: (setup, lang) => [
        exampleFile(
          "Styles",
          [importLine(setup), reactLine],
          STYLES.map(
            (style) =>
              `<RelativeTime date={updatedAt} formatStyle="${style}"${localeProp(lang)} />`,
          ),
          moment("updatedAt", ago("5 * 3_600_000")),
        ),
      ],
    },
    {
      id: "future",
      title: { id: "Mendatang", en: "Future" },
      description: {
        id: 'Waktu di depan dibaca "dalam 30 menit" atau "besok".',
        en: 'A time ahead reads "in 30 minutes" or "tomorrow".',
      },
      uses: ["RelativeTime"],
      demo: (lang) => (
        <ClientOnly>
          <Future lang={lang} />
        </ClientOnly>
      ),
      code: (setup, lang) => [
        exampleFile(
          "Due",
          [importLine(setup), reactLine],
          [
            `<RelativeTime date={soon}${localeProp(lang)} />`,
            `<RelativeTime date={tomorrow}${localeProp(lang)} />`,
            `<RelativeTime date={later}${localeProp(lang)} />`,
          ],
          [
            ...moment("soon", "Date.now() + 30.5 * 60_000"),
            "  // The end of the day, so it reads as whole days at any hour.",
            ...moment("tomorrow", "new Date().setHours(23, 59, 59, 0) + 86_400_000"),
            ...moment("later", "new Date().setHours(23, 59, 59, 0) + 3 * 86_400_000"),
          ],
        ),
      ],
    },
    {
      id: "absolute",
      title: { id: "Tanggal", en: "Absolute" },
      description: {
        id: "Lewat seminggu ia menjadi tanggal; absoluteAfter mengubah batasnya, dan Infinity tidak pernah.",
        en: "Past a week it is a date; absoluteAfter moves that line, and Infinity never does.",
      },
      uses: ["RelativeTime"],
      demo: (lang) => (
        <ClientOnly>
          <Absolute lang={lang} />
        </ClientOnly>
      ),
      code: (setup, lang) => [
        exampleFile(
          "Joined",
          [importLine(setup), reactLine],
          [
            `<RelativeTime date={joinedAt}${localeProp(lang)} />`,
            `<RelativeTime date={longAgo}${localeProp(lang)} />`,
            `<RelativeTime date={joinedAt} absoluteAfter={Number.POSITIVE_INFINITY}${localeProp(lang)} />`,
          ],
          [
            ...moment("joinedAt", ago("20 * 86_400_000")),
            ...moment("longAgo", ago("400 * 86_400_000")),
          ],
        ),
      ],
    },
    {
      id: "locales",
      title: { id: "Bahasa", en: "Locales" },
      description: {
        id: "locale menentukan kata dan bentuk tanggalnya.",
        en: "locale sets the words and the date's form.",
      },
      uses: ["RelativeTime"],
      demo: () => (
        <ClientOnly>
          <Locales />
        </ClientOnly>
      ),
      code: (setup) => [
        exampleFile(
          "Locales",
          [importLine(setup), reactLine],
          [
            '<RelativeTime date={updatedAt} locale="en-US" />',
            '<RelativeTime date={updatedAt} locale="id-ID" />',
          ],
          moment("updatedAt", ago("3 * 86_400_000")),
        ),
      ],
    },
  ],
  anatomy: {
    specimen: (lang) => <Specimen lang={lang} />,
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-relative-time",
      note: {
        id: "Elemen <time> dengan dateTime dan title. Angkanya selebar sama, jadi teks yang berhitung tidak menggeser yang di sebelahnya.",
        en: "A <time> with dateTime and title. Its figures are of one width, so a counting text does not shift what follows.",
      },
    },
  ],
});

export default function RelativeTimePage(props: ExamplePageProps) {
  return <ComponentPage definition={relativeTimeDefinition} {...props} />;
}
