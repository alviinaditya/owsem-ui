"use client";

import { Button, Spinner, type SpinnerSize } from "owsem-ui/base";
import { useState } from "react";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile, importPath } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";

const TEXT = {
  id: {
    loading: "Memuat",
    save: "Simpan",
    saving: "Menyimpan draf…",
    report: "Laporan bulanan",
    rows: ["Pendapatan", "Pengeluaran", "Saldo"],
    refresh: "Muat ulang",
    stop: "Hentikan",
    loadingReport: "Memuat laporan",
  },
  en: {
    loading: "Loading",
    save: "Save",
    saving: "Saving the draft…",
    report: "Monthly report",
    rows: ["Income", "Expenses", "Balance"],
    refresh: "Reload",
    stop: "Stop",
    loadingReport: "Loading the report",
  },
} satisfies Record<Lang, unknown>;

const SIZES: readonly SpinnerSize[] = ["sm", "md", "lg"];

function Default({ lang }: { lang: Lang }) {
  return <Spinner label={TEXT[lang].loading} />;
}

function Sizes({ lang }: { lang: Lang }) {
  return (
    <div className="demo-spinner-sizes">
      {SIZES.map((size) => (
        <div key={size} className="demo-spinner-row">
          <Spinner size={size} label={TEXT[lang].loading} />
          <Button size={size} variant="secondary" loading>
            {TEXT[lang].save}
          </Button>
        </div>
      ))}
    </div>
  );
}

function WithText({ lang }: { lang: Lang }) {
  return (
    <p role="status" className="demo-spinner-row">
      <Spinner aria-hidden />
      {TEXT[lang].saving}
    </p>
  );
}

function Overlay({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [busy, setBusy] = useState(true);
  return (
    <div className="demo-spinner-stack">
      <section className="demo-spinner-area" aria-label={t.report} aria-busy={busy}>
        <ul className="demo-spinner-list" data-busy={busy ? "" : undefined}>
          {t.rows.map((row) => (
            <li key={row}>{row}</li>
          ))}
        </ul>
        {busy ? (
          <div className="demo-spinner-overlay">
            <Spinner label={t.loadingReport} style={{ fontSize: 24 }} />
          </div>
        ) : null}
      </section>
      <div>
        <Button size="sm" variant="secondary" onClick={() => setBusy(!busy)}>
          {busy ? t.stop : t.refresh}
        </Button>
      </div>
    </div>
  );
}

export const spinnerDefinition = defineComponent({
  item: "spinner",
  imports: ["Spinner"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Cincin dalam warna teks, seukuran teks di sekitarnya, dengan label tersembunyi yang dibaca screen reader.",
        en: "A ring in the text color, the size of the text around it, with a hidden label screen readers read.",
      },
      uses: ["Spinner"],
      demo: (lang) => <Default lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "Loading",
          [`import { Spinner } from "${importPath(setup, "spinner")}";`],
          [`<Spinner label="${TEXT[lang].loading}" />`],
        ),
      ],
    },
    {
      id: "sizes",
      title: { id: "Ukuran", en: "Sizes" },
      description: {
        id: "sm, md, dan lg memakai ukuran teks Button, jadi Spinner sama persis dengan spinner Button yang sedang memuat.",
        en: "sm, md, and lg take Button's text sizes, so a Spinner is the very spinner of a loading Button.",
      },
      uses: ["Spinner", "Button"],
      demo: (lang) => <Sizes lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "Sizes",
          [
            `import { Button } from "${importPath(setup, "button")}";`,
            `import { Spinner } from "${importPath(setup, "spinner")}";`,
          ],
          SIZES.flatMap((size) => [
            `<Spinner size="${size}" label="${TEXT[lang].loading}" />`,
            `<Button size="${size}" variant="secondary" loading>${TEXT[lang].save}</Button>`,
          ]),
        ),
      ],
    },
    {
      id: "with-text",
      title: { id: "Dengan teks", en: "With text" },
      description: {
        id: "Saat teks di sampingnya sudah mengatakannya, beri Spinner aria-hidden dan jadikan teksnya status.",
        en: "When a text beside it already says it, give the Spinner aria-hidden and make the text the status.",
      },
      uses: ["Spinner"],
      demo: (lang) => <WithText lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "Saving",
          [`import { Spinner } from "${importPath(setup, "spinner")}";`],
          ['<p role="status">', "  <Spinner aria-hidden />", `  ${TEXT[lang].saving}`, "</p>"],
        ),
      ],
    },
    {
      id: "overlay",
      title: { id: "Di atas area", en: "Over an area" },
      description: {
        id: "Di tengah area yang memuat: lapisan absolut di atas kontennya, dengan aria-busy pada area. Ukuran lain lewat font-size.",
        en: "Centered over an area that loads: an absolute layer over its content, with aria-busy on the area. Other sizes through font-size.",
      },
      uses: ["Spinner", "Button"],
      demo: (lang) => <Overlay lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "ReportLoading",
          [
            'import { useState } from "react";',
            `import { Button } from "${importPath(setup, "button")}";`,
            `import { Spinner } from "${importPath(setup, "spinner")}";`,
          ],
          [
            `<section style={{ position: "relative" }} aria-label="${TEXT[lang].report}" aria-busy={busy}>`,
            "  <ul style={{ opacity: busy ? 0.4 : 1 }}>",
            ...TEXT[lang].rows.map((row) => `    <li>${row}</li>`),
            "  </ul>",
            "  {busy ? (",
            '    <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>',
            `      <Spinner label="${TEXT[lang].loadingReport}" style={{ fontSize: 24 }} />`,
            "    </div>",
            "  ) : null}",
            "</section>",
            `<Button onClick={() => setBusy(!busy)}>{busy ? "${TEXT[lang].stop}" : "${TEXT[lang].refresh}"}</Button>`,
          ],
          ["  const [busy, setBusy] = useState(true);"],
        ),
      ],
    },
  ],
  anatomy: {
    specimen: (lang) => <Spinner label={TEXT[lang].loading} style={{ fontSize: 48 }} />,
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-spinner",
      size: true,
      note: {
        id: "Span dengan role status, seukuran font ditambah 2px; sm, md, dan lg memakai ukuran teks Button. Label tersembunyi di dalamnya yang dibaca screen reader.",
        en: "A span with the status role, the font size plus 2px; sm, md, and lg take Button's text sizes. A hidden label inside it is what screen readers read.",
      },
    },
    {
      name: "Indicator",
      selector: ".ow-spinner__indicator",
      note: {
        id: "SVG yang sama dengan spinner Button: cincin pudar dan busur seperempat dalam currentColor, berputar sekali tiap 0,8 detik.",
        en: "The same SVG as Button's spinner: a faint ring and a quarter arc in currentColor, a turn every 0.8s.",
      },
    },
  ],
});

export default function SpinnerPage(props: ExamplePageProps) {
  return <ComponentPage definition={spinnerDefinition} {...props} />;
}
