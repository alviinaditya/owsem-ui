"use client";

import { Button, ToggleGroup } from "owsem-ui/base";
import { NumberTicker } from "owsem-ui/owsem";
import { useEffect, useState } from "react";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";
import { isDefaultSetup, type TokenSetup } from "@/lib/token-setup";

const TEXT = {
  id: {
    label: "Pengikut",
    reset: "Atur ulang",
    format: "Format",
    change: "Ganti nilai",
    replay: "Putar ulang",
    visitors: "Pengunjung",
    revenue: "Pendapatan",
    uptime: "Uptime",
    start: "Mulai",
    pause: "Jeda",
    until: "Peluncuran dalam",
    join: "Bergabunglah dengan",
    makers: "pembuat",
    joined: "Ada yang bergabung",
    locale: "id-ID",
  },
  en: {
    label: "Followers",
    reset: "Reset",
    format: "Format",
    change: "Change value",
    replay: "Replay",
    visitors: "Visitors",
    revenue: "Revenue",
    uptime: "Uptime",
    start: "Start",
    pause: "Pause",
    until: "Launching in",
    join: "Join",
    makers: "makers",
    joined: "Someone joined",
    locale: "en-US",
  },
} satisfies Record<Lang, Record<string, string>>;

/** The registry item each Base component is in. Any other setup uses the owsem CLI's copies. */
const ITEM = { Button: "button", ToggleGroup: "toggle-group" } as const;

const imports = (setup: TokenSetup, base: (keyof typeof ITEM)[], extra: string[] = []) => {
  const cli = !isDefaultSetup(setup);
  const groups = new Map<string, string[]>();
  for (const name of base) {
    const path = cli ? `@/components/owsem/${ITEM[name]}` : "owsem-ui/base";
    groups.set(path, [...(groups.get(path) ?? []), name]);
  }
  return [
    ...extra,
    ...[...groups].map(([path, names]) => `import { ${names.join(", ")} } from "${path}";`),
    `import { NumberTicker } from "${cli ? "@/components/owsem/number-ticker" : "owsem-ui/owsem"}";`,
  ];
};

/* ---------------- Default ---------------- */

const STEPS = [-1, 1, 10, 1000, 250000];
const signed = (step: number, locale: string) =>
  `${step < 0 ? "−" : "+"}${new Intl.NumberFormat(locale).format(Math.abs(step))}`;

function Followers({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [value, setValue] = useState(1284);
  return (
    <div className="demo-card demo-ticker">
      <p className="demo-muted">{t.label}</p>
      <NumberTicker className="demo-ticker-figure" value={value} locale={t.locale} />
      <div className="demo-ticker-row">
        {STEPS.map((step) => (
          <Button
            key={step}
            size="sm"
            variant="outline"
            onClick={() => setValue((v) => Math.max(0, v + step))}
          >
            {signed(step, t.locale)}
          </Button>
        ))}
        <Button size="sm" variant="ghost" onClick={() => setValue(1284)}>
          {t.reset}
        </Button>
      </div>
    </div>
  );
}

/* ---------------- Format ---------------- */

const FORMATS = {
  idr: {
    label: "IDR",
    locale: "id-ID",
    format: { style: "currency", currency: "IDR", minimumFractionDigits: 2 },
    values: [1284500.5, 98765.25, 19999000, 7500.75],
  },
  usd: {
    label: "USD",
    locale: "en-US",
    format: { style: "currency", currency: "USD" },
    values: [1284500.5, 98765.25, 19999000, 7500.75],
  },
  percent: {
    label: "%",
    locale: "en-US",
    format: { style: "percent", maximumFractionDigits: 1 },
    values: [0.742, 0.095, 1.05, 0.5],
  },
  compact: {
    label: "1.2M",
    locale: "en-US",
    format: { notation: "compact", maximumFractionDigits: 1 },
    values: [1284500, 98765, 3200000000, 7500],
  },
} satisfies Record<
  string,
  { label: string; locale: string; format: Intl.NumberFormatOptions; values: number[] }
>;

type FormatName = keyof typeof FORMATS;
const FORMAT_NAMES = Object.keys(FORMATS) as FormatName[];

function Formats({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [name, setName] = useState<FormatName>("idr");
  const [index, setIndex] = useState(0);
  const preset = FORMATS[name];
  return (
    <div className="demo-card demo-ticker">
      <NumberTicker
        className="demo-ticker-figure"
        value={preset.values[index] ?? 0}
        locale={preset.locale}
        format={preset.format}
      />
      <div className="demo-ticker-row">
        <ToggleGroup.Root
          aria-label={t.format}
          size="sm"
          value={[name]}
          onValueChange={(next) => {
            const picked = next[0] as FormatName | undefined;
            if (picked) setName(picked);
          }}
        >
          {FORMAT_NAMES.map((id) => (
            <ToggleGroup.Item key={id} value={id}>
              {FORMATS[id].label}
            </ToggleGroup.Item>
          ))}
        </ToggleGroup.Root>
        <Button size="sm" variant="outline" onClick={() => setIndex((i) => (i + 1) % 4)}>
          {t.change}
        </Button>
      </div>
    </div>
  );
}

/* ---------------- Count ---------------- */

function Stats({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [run, setRun] = useState(0);
  return (
    <div className="demo-card demo-ticker demo-ticker-stats">
      <div className="demo-ticker-grid">
        <p className="demo-muted">{t.visitors}</p>
        <NumberTicker
          key={`v${run}`}
          className="demo-ticker-stat"
          mode="count"
          from={0}
          value={48210}
          locale={t.locale}
        />
        <p className="demo-muted">{t.revenue}</p>
        <NumberTicker
          key={`r${run}`}
          className="demo-ticker-stat"
          mode="count"
          from={0}
          value={1284500.5}
          locale={t.locale}
          format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
        />
        <p className="demo-muted">{t.uptime}</p>
        <NumberTicker
          key={`u${run}`}
          className="demo-ticker-stat"
          mode="count"
          from={0}
          value={0.9994}
          locale={t.locale}
          format={{ style: "percent", minimumFractionDigits: 2 }}
        />
      </div>
      <Button size="sm" variant="outline" onClick={() => setRun((n) => n + 1)}>
        {t.replay}
      </Button>
    </div>
  );
}

/* ---------------- Countdown ---------------- */

/** Counts down from `seconds` once started, one tick a second; stops at 0. */
function useCountdown(seconds: number) {
  const [left, setLeft] = useState(seconds);
  const [on, setOn] = useState(false);
  // At zero it has stopped, without another update.
  const running = on && left > 0;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [running]);
  return {
    left,
    running,
    toggle: () => setOn(!running),
    reset: () => {
      setOn(false);
      setLeft(seconds);
    },
  };
}

const TWO_DIGITS = { minimumIntegerDigits: 2 } as const;

function Countdown({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const { left, running, toggle, reset } = useCountdown(90);
  return (
    <div className="demo-card demo-ticker">
      <p className="demo-muted">{t.until}</p>
      <p className="demo-ticker-figure demo-ticker-clock" role="timer">
        <NumberTicker value={Math.floor(left / 60)} format={TWO_DIGITS} />
        <span aria-hidden="true">:</span>
        <NumberTicker value={left % 60} format={TWO_DIGITS} />
      </p>
      <div className="demo-ticker-row">
        <Button size="sm" onClick={toggle}>
          {running ? t.pause : t.start}
        </Button>
        <Button size="sm" variant="ghost" onClick={reset}>
          {t.reset}
        </Button>
      </div>
    </div>
  );
}

/* ---------------- Heading ---------------- */

function Heading({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [count, setCount] = useState(12480);
  return (
    <div className="demo-card demo-ticker">
      <h3 className="demo-ticker-heading">
        {t.join} <NumberTicker value={count} locale={t.locale} aria-live="polite" /> {t.makers}
      </h3>
      <div className="demo-ticker-row">
        <Button size="sm" variant="outline" onClick={() => setCount((n) => n + 1)}>
          {t.joined}
        </Button>
      </div>
    </div>
  );
}

/* ---------------- code ---------------- */

const useCountdownCode = [
  'import { useEffect, useState } from "react";',
  "",
  "export function useCountdown(seconds: number) {",
  "  const [left, setLeft] = useState(seconds);",
  "  const [on, setOn] = useState(false);",
  "  // At zero it has stopped, without another update.",
  "  const running = on && left > 0;",
  "  useEffect(() => {",
  "    if (!running) return;",
  "    const timer = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);",
  "    return () => clearInterval(timer);",
  "  }, [running]);",
  "  return {",
  "    left,",
  "    running,",
  "    toggle: () => setOn(!running),",
  "    reset: () => {",
  "      setOn(false);",
  "      setLeft(seconds);",
  "    },",
  "  };",
  "}",
].join("\n");

export const numberTickerDefinition = defineComponent({
  item: "number-ticker",
  imports: ["NumberTicker"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Tiap digit berputar ke angka barunya: lompatan kecil hanya menggerakkan digit satuan, lompatan besar berputar lebih jauh.",
        en: "Each digit turns to its new number: a small step moves the last digit, a big jump turns further.",
      },
      uses: ["NumberTicker", "Button"],
      demo: (lang) => <Followers lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "Followers",
          imports(setup, ["Button"], ['import { useState } from "react";']),
          [
            `<NumberTicker value={value} locale="${TEXT[lang].locale}" />`,
            "<Button onClick={() => setValue((v) => v - 1)}>−1</Button>",
            "<Button onClick={() => setValue((v) => v + 1)}>+1</Button>",
            "<Button onClick={() => setValue((v) => v + 1000)}>+1,000</Button>",
            "<Button onClick={() => setValue((v) => v + 250000)}>+250,000</Button>",
          ],
          ["  const [value, setValue] = useState(1284);"],
        ),
      ],
    },
    {
      id: "format",
      title: { id: "Format", en: "Format" },
      description: {
        id: "format memakai Intl.NumberFormat: digit berputar, sedangkan tanda mata uang dan pemisah memudar bergantian.",
        en: "format takes Intl.NumberFormat options: digits roll, while the currency sign and separators crossfade.",
      },
      uses: ["NumberTicker"],
      demo: (lang) => <Formats lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "Price",
          imports(setup, ["Button"], ['import { useState } from "react";']),
          [
            "<NumberTicker",
            "  value={value}",
            '  locale={dollars ? "en-US" : "id-ID"}',
            "  format={{",
            '    style: "currency",',
            '    currency: dollars ? "USD" : "IDR",',
            "  }}",
            "/>",
            "",
            "{/* A percent: 0.742 reads 74.2% */}",
            '<NumberTicker value={0.742} format={{ style: "percent", maximumFractionDigits: 1 }} />',
            "",
            "{/* Compact: 1,284,500 reads 1.3M */}",
            '<NumberTicker value={1284500} format={{ notation: "compact", maximumFractionDigits: 1 }} />',
            "",
            `<Button onClick={() => setValue((v) => v + 1000)}>${TEXT[lang].change}</Button>`,
            `<Button onClick={() => setDollars((d) => !d)}>${TEXT[lang].format}</Button>`,
          ],
          [
            "  const [value, setValue] = useState(1284500.5);",
            "  const [dollars, setDollars] = useState(false);",
          ],
        ),
      ],
    },
    {
      id: "count",
      title: { id: "Hitung", en: "Count" },
      description: {
        id: 'mode="count" menghitung naik atau turun lewat semua angka di antaranya; from memulainya dari nilai awal saat muncul.',
        en: 'mode="count" runs up or down through the numbers in between; from starts it at a value when it first shows.',
      },
      uses: ["NumberTicker"],
      demo: (lang) => <Stats lang={lang} />,
      code: (setup, lang) => [
        exampleFile("Stats", imports(setup, []), [
          `<NumberTicker mode="count" from={0} value={48210} locale="${TEXT[lang].locale}" />`,
          "<NumberTicker",
          '  mode="count"',
          "  from={0}",
          "  value={1284500.5}",
          `  locale="${TEXT[lang].locale}"`,
          '  format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}',
          "/>",
          "<NumberTicker",
          '  mode="count"',
          "  from={0}",
          "  value={0.9994}",
          `  locale="${TEXT[lang].locale}"`,
          '  format={{ style: "percent", minimumFractionDigits: 2 }}',
          "/>",
        ]),
      ],
    },
    {
      id: "countdown",
      title: { id: "Hitung mundur", en: "Countdown" },
      description: {
        id: "Pewaktu dari dua Number Ticker dan hook kecil: menit dan detik masing-masing dua digit.",
        en: "A timer of two Number Tickers and a small hook: minutes and seconds, two digits each.",
      },
      uses: ["NumberTicker", "Button"],
      demo: (lang) => <Countdown lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "Countdown",
          imports(setup, ["Button"], ['import { useCountdown } from "./use-countdown";']),
          [
            '<div role="timer">',
            "  <NumberTicker value={Math.floor(left / 60)} format={{ minimumIntegerDigits: 2 }} />",
            '  <span aria-hidden="true">:</span>',
            "  <NumberTicker value={left % 60} format={{ minimumIntegerDigits: 2 }} />",
            "</div>",
            `<Button onClick={toggle}>{running ? "${TEXT[lang].pause}" : "${TEXT[lang].start}"}</Button>`,
            `<Button onClick={reset}>${TEXT[lang].reset}</Button>`,
          ],
          ["  const { left, running, toggle, reset } = useCountdown(90);"],
        ),
        { name: "use-countdown.ts", code: useCountdownCode },
      ],
    },
    {
      id: "heading",
      title: { id: "Judul", en: "Heading" },
      description: {
        id: 'Angka mengikuti font dan ukuran judul. aria-live="polite" membuat pembaca layar mengumumkan nilai baru.',
        en: 'The number takes the heading\'s font and size. aria-live="polite" makes a screen reader announce the new value.',
      },
      uses: ["NumberTicker"],
      demo: (lang) => <Heading lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "Signups",
          imports(setup, ["Button"], ['import { useState } from "react";']),
          [
            "<h2>",
            `  ${TEXT[lang].join} <NumberTicker value={count} locale="${TEXT[lang].locale}" aria-live="polite" /> ${TEXT[lang].makers}`,
            "</h2>",
            `<Button onClick={() => setCount((n) => n + 1)}>${TEXT[lang].joined}</Button>`,
          ],
          ["  const [count, setCount] = useState(12480);"],
        ),
      ],
    },
  ],
  anatomy: {
    specimen: (lang) => (
      <NumberTicker
        className="demo-ticker-figure"
        value={-1284.5}
        locale={TEXT[lang].locale}
        format={{ style: "currency", currency: "USD" }}
      />
    ),
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-number-ticker",
      note: {
        id: "Satu span yang mewarisi font, ukuran, dan warna konteksnya, dengan angka tabular. Ia teks, bukan kotak.",
        en: "One span that inherits its context's font, size, and color, with tabular figures. It is text, not a box.",
      },
      tokens: {
        "--ow-motion-scale": "--_motion",
        "--ow-spring-travel-duration": "--_travel-duration",
        "--ow-spring-settle-duration": "--_settle-duration",
      },
    },
    {
      name: "Reading",
      selector: ".ow-number-ticker__text",
      note: {
        id: "Teks yang dibaca pembaca layar: nilai akhir, sekali. Tidak tampak dan tidak bisa dipilih.",
        en: "The text a screen reader reads: the final value, once. Not painted and not selectable.",
      },
    },
    {
      name: "Digit",
      selector: ".ow-number-ticker__digit",
      note: {
        id: "Satu digit: jendela selebar angka 0 dengan kolom angka yang digulirkan dengan transform. Slot yang masuk atau keluar menumbuhkan atau menyusutkan lebarnya.",
        en: "One digit: a window as wide as a 0 onto a column of numbers moved by a transform. A slot that enters or leaves grows or shrinks its width.",
      },
    },
    {
      name: "Entry",
      selector: ".ow-number-ticker__entry",
      note: {
        id: "Satu angka di kolom. Saat bergulir ada beberapa; saat diam hanya satu.",
        en: "One number in a column. There are several while it rolls, one at rest.",
      },
    },
    {
      name: "Symbol",
      selector: ".ow-number-ticker__symbol",
      note: {
        id: "Teks selain digit: tanda mata uang, pemisah, minus, persen, akhiran ringkas. Saat berubah, teks baru memudar masuk di atas yang lama.",
        en: "Text other than digits: a currency sign, a separator, a minus, a percent sign, a compact suffix. When it changes, the new text fades in over the old.",
      },
    },
  ],
});

export default function NumberTickerPage(props: ExamplePageProps) {
  return <ComponentPage definition={numberTickerDefinition} {...props} />;
}
