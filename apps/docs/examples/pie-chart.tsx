"use client";

import { Button, Card, PieChart, type PieChartConfig, ToggleGroup } from "owsem-ui/base";
import { useState } from "react";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile, importPath } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";
import type { TokenSetup } from "@/lib/token-setup";

const TEXT = {
  id: {
    locale: "id-ID",
    methods: "Penjualan per metode pembayaran",
    categories: "Penjualan per kategori",
    cash: "Tunai",
    qris: "QRIS",
    debit: "Kartu debit",
    transfer: "Transfer bank",
    food: "Makanan",
    drink: "Minuman",
    snack: "Camilan",
    other: "Lainnya",
    method: "Metode",
    category: "Kategori",
    value: "Penjualan",
    share: "Porsi",
    total: "Total",
    today: "Penjualan hari ini",
    slices: "Irisan",
    loading: "Memuat grafik",
    variant: "Jenis grafik",
    pie: "Pie",
    donut: "Donat",
    load: "Muat ulang",
    done: "Selesai memuat",
    empty: "Belum ada penjualan",
  },
  en: {
    locale: "en-US",
    methods: "Sales by payment method",
    categories: "Sales by category",
    cash: "Cash",
    qris: "QRIS",
    debit: "Debit card",
    transfer: "Bank transfer",
    food: "Food",
    drink: "Drinks",
    snack: "Snacks",
    other: "Other",
    method: "Method",
    category: "Category",
    value: "Sales",
    share: "Share",
    total: "Total",
    today: "Sales today",
    slices: "Slices",
    loading: "Loading chart",
    variant: "Chart type",
    pie: "Pie",
    donut: "Donut",
    load: "Load again",
    done: "Finish loading",
    empty: "No sales yet",
  },
} satisfies Record<Lang, unknown>;

// Sample sales.
const METHODS = [
  { method: "cash", total: 4_200_000 },
  { method: "qris", total: 3_100_000 },
  { method: "debit", total: 1_900_000 },
  { method: "transfer", total: 800_000 },
];
const CATEGORIES = [
  { category: "food", total: 5_400_000 },
  { category: "drink", total: 3_200_000 },
  { category: "snack", total: 1_100_000 },
  { category: "other", total: 300_000 },
];
const TOTAL = METHODS.reduce((sum, row) => sum + row.total, 0);

const methodConfig = (lang: Lang): PieChartConfig => ({
  cash: { label: TEXT[lang].cash },
  qris: { label: TEXT[lang].qris },
  debit: { label: TEXT[lang].debit },
  transfer: { label: TEXT[lang].transfer },
});
const categoryConfig = (lang: Lang): PieChartConfig => ({
  food: { label: TEXT[lang].food },
  drink: { label: TEXT[lang].drink },
  snack: { label: TEXT[lang].snack },
  other: { label: TEXT[lang].other },
});

/** Rupiah in full for the tooltip and the table, and short for a donut's middle ("Rp 10 jt"). */
function money(lang: Lang) {
  const { locale } = TEXT[lang];
  const options = { style: "currency", currency: "IDR" } as const;
  return {
    full: new Intl.NumberFormat(locale, { ...options, maximumFractionDigits: 0 }).format,
    short: new Intl.NumberFormat(locale, {
      ...options,
      notation: "compact",
      maximumFractionDigits: 1,
    }).format,
  };
}

/** The props every sales pie shares. */
function methodProps(lang: Lang) {
  const t = TEXT[lang];
  return {
    data: METHODS,
    name: "method",
    value: "total",
    config: methodConfig(lang),
    locale: t.locale,
    formatValue: money(lang).full,
    nameLabel: t.method,
    valueLabel: t.value,
    shareLabel: t.share,
    "aria-label": t.methods,
  };
}

function Default({ lang }: { lang: Lang }) {
  return (
    <div className="demo-pie">
      <PieChart.Root {...methodProps(lang)}>
        <PieChart.Pie />
        <PieChart.Tooltip />
        <PieChart.Legend aria-label={TEXT[lang].slices} />
      </PieChart.Root>
    </div>
  );
}

function Total({ lang }: { lang: Lang }) {
  return (
    <div className="demo-pie-total">
      <span>{TEXT[lang].total}</span>
      <strong>{money(lang).short(TOTAL)}</strong>
    </div>
  );
}

function Donut({ lang }: { lang: Lang }) {
  return (
    <div className="demo-pie">
      <PieChart.Root {...methodProps(lang)} variant="donut">
        <PieChart.Pie />
        <PieChart.Center>
          <Total lang={lang} />
        </PieChart.Center>
        <PieChart.Tooltip />
        <PieChart.Legend aria-label={TEXT[lang].slices} />
      </PieChart.Root>
    </div>
  );
}

function PlainLegend({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-pie">
      <PieChart.Root
        data={CATEGORIES}
        name="category"
        value="total"
        config={categoryConfig(lang)}
        locale={t.locale}
        formatValue={money(lang).full}
        nameLabel={t.category}
        valueLabel={t.value}
        shareLabel={t.share}
        aria-label={t.categories}
      >
        <PieChart.Pie />
        <PieChart.Tooltip />
        <PieChart.Legend percent={false} aria-label={t.slices} />
      </PieChart.Root>
    </div>
  );
}

function Loading({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [loading, setLoading] = useState(true);
  const [variant, setVariant] = useState<"pie" | "donut">("pie");
  return (
    <div className="demo-pie">
      <PieChart.Root
        {...methodProps(lang)}
        data={loading ? [] : METHODS}
        variant={variant}
        loading={loading}
        loadingLabel={t.loading}
      >
        <PieChart.Pie />
        <PieChart.Tooltip />
      </PieChart.Root>
      <div className="demo-chart-controls">
        <ToggleGroup.Root
          size="sm"
          aria-label={t.variant}
          value={[variant]}
          onValueChange={([next]) => next && setVariant(next as "pie" | "donut")}
        >
          <ToggleGroup.Item value="pie">{t.pie}</ToggleGroup.Item>
          <ToggleGroup.Item value="donut">{t.donut}</ToggleGroup.Item>
        </ToggleGroup.Root>
        <Button size="sm" variant="secondary" onClick={() => setLoading(!loading)}>
          {loading ? t.done : t.load}
        </Button>
      </div>
    </div>
  );
}

function Empty({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-pie">
      <PieChart.Root {...methodProps(lang)} data={[]} emptyLabel={t.empty}>
        <PieChart.Pie />
      </PieChart.Root>
    </div>
  );
}

// The legend as a list: a column beside the donut where two fit, under it where they don't.
const TILE_CHART = {
  maxInlineSize: "none",
  gridTemplateColumns: "repeat(auto-fit, minmax(11rem, 1fr))",
  columnGap: 16,
};
const TILE_LEGEND = {
  gridArea: "auto",
  flexDirection: "column",
  flexWrap: "nowrap",
  alignSelf: "center",
} as const;

function Dashboard({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <Card.Root className="demo-pie-tile">
      <Card.Header>
        <Card.Description>{t.today}</Card.Description>
        <Card.Title className="demo-pie-sum">{money(lang).full(TOTAL)}</Card.Title>
      </Card.Header>
      <Card.Content>
        <PieChart.Root {...methodProps(lang)} variant="donut" style={TILE_CHART}>
          <PieChart.Pie />
          <PieChart.Tooltip />
          <PieChart.Legend aria-label={t.slices} style={TILE_LEGEND} />
        </PieChart.Root>
      </Card.Content>
    </Card.Root>
  );
}

// What the Code drawer writes: the same charts, each a file that stands on its own.

const fullCode = (lang: Lang) => [
  `const full = new Intl.NumberFormat("${TEXT[lang].locale}", {`,
  `  style: "currency",`,
  `  currency: "IDR",`,
  "  maximumFractionDigits: 0,",
  "});",
];

const shortCode = (lang: Lang) => [
  `const short = new Intl.NumberFormat("${TEXT[lang].locale}", {`,
  `  style: "currency",`,
  `  currency: "IDR",`,
  `  notation: "compact",`,
  "  maximumFractionDigits: 1,",
  "});",
];

const methodsCode = (lang: Lang) => [
  "// Sample data. Yours comes from your sales.",
  "const sales = [",
  ...METHODS.map((row) => `  { method: "${row.method}", total: ${row.total} },`),
  "];",
  "",
  "const config: PieChartConfig = {",
  ...METHODS.map(
    (row) => `  ${row.method}: { label: "${methodConfig(lang)[row.method]?.label}" },`,
  ),
  "};",
];

const pieImport = (setup: TokenSetup) =>
  `import { PieChart, type PieChartConfig } from "${importPath(setup, "pie-chart")}";`;

const rootCode = (lang: Lang, extra: string[] = []) => [
  "<PieChart.Root",
  "  data={sales}",
  `  name="method"`,
  `  value="total"`,
  "  config={config}",
  ...extra,
  `  locale="${TEXT[lang].locale}"`,
  "  formatValue={full.format}",
  `  nameLabel="${TEXT[lang].method}"`,
  `  valueLabel="${TEXT[lang].value}"`,
  `  shareLabel="${TEXT[lang].share}"`,
  `  aria-label="${TEXT[lang].methods}"`,
  ">",
];

const legendCode = (lang: Lang) => `  <PieChart.Legend aria-label="${TEXT[lang].slices}" />`;

export const pieChartDefinition = defineComponent({
  item: "pie-chart",
  imports: ["PieChart"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Penjualan per metode pembayaran. Legenda memberi porsi tiap irisan; tooltip dan tabel data memberi Rupiah penuh.",
        en: "Sales by payment method. The legend gives each slice's percent; the tooltip and the data table write the Rupiah in full.",
      },
      uses: ["PieChart", "PieChart.Pie", "PieChart.Tooltip", "PieChart.Legend"],
      demo: (lang) => <Default lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "PaymentShare",
          [pieImport(setup)],
          [
            ...rootCode(lang),
            "  <PieChart.Pie />",
            "  <PieChart.Tooltip />",
            legendCode(lang),
            "</PieChart.Root>",
          ],
          [],
          [...fullCode(lang), "", ...methodsCode(lang)],
        ),
      ],
    },
    {
      id: "donut",
      title: { id: "Donat", en: "Donut" },
      description: {
        id: "Donat dengan total di tengahnya, ditulis ringkas agar muat.",
        en: "A donut with the total in its middle, written compact so it fits.",
      },
      uses: ["PieChart", "PieChart.Center"],
      demo: (lang) => <Donut lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "PaymentDonut",
          [pieImport(setup)],
          [
            ...rootCode(lang, [`  variant="donut"`]),
            "  <PieChart.Pie />",
            "  <PieChart.Center>",
            `    <div>${TEXT[lang].total}</div>`,
            "    <strong>{short.format(total)}</strong>",
            "  </PieChart.Center>",
            "  <PieChart.Tooltip />",
            legendCode(lang),
            "</PieChart.Root>",
          ],
          [],
          [
            ...fullCode(lang),
            ...shortCode(lang),
            "",
            ...methodsCode(lang),
            "const total = sales.reduce((sum, row) => sum + row.total, 0);",
          ],
        ),
      ],
    },
    {
      id: "legend-percent",
      title: { id: "Tanpa persen", en: "Without percents" },
      description: {
        id: "percent={false} membuat legenda hanya menamai irisannya. Klik sebuah nama untuk menyembunyikannya.",
        en: "percent={false} leaves the legend with the names only. Click a name to hide its slice.",
      },
      uses: ["PieChart", "PieChart.Legend"],
      demo: (lang) => <PlainLegend lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "CategoryShare",
          [pieImport(setup)],
          [
            "<PieChart.Root",
            "  data={sales}",
            `  name="category"`,
            `  value="total"`,
            "  config={config}",
            `  locale="${TEXT[lang].locale}"`,
            "  formatValue={full.format}",
            `  nameLabel="${TEXT[lang].category}"`,
            `  valueLabel="${TEXT[lang].value}"`,
            `  shareLabel="${TEXT[lang].share}"`,
            `  aria-label="${TEXT[lang].categories}"`,
            ">",
            "  <PieChart.Pie />",
            "  <PieChart.Tooltip />",
            `  <PieChart.Legend percent={false} aria-label="${TEXT[lang].slices}" />`,
            "</PieChart.Root>",
          ],
          [],
          [
            ...fullCode(lang),
            "",
            "// Sample data. Yours comes from your sales.",
            "const sales = [",
            ...CATEGORIES.map((row) => `  { category: "${row.category}", total: ${row.total} },`),
            "];",
            "",
            "const config: PieChartConfig = {",
            ...CATEGORIES.map(
              (row) =>
                `  ${row.category}: { label: "${categoryConfig(lang)[row.category]?.label}" },`,
            ),
            "};",
          ],
        ),
      ],
    },
    {
      id: "loading",
      title: { id: "Memuat", en: "Loading" },
      description: {
        id: "loading menggambar placeholder, cakram untuk pie dan cincin untuk donat, dan menandai grafik sibuk; irisan disapu masuk saat datanya tiba.",
        en: "loading draws a placeholder, a disc for a pie and a ring for a donut, and marks the chart busy; the slices sweep in when the data arrives.",
      },
      uses: ["PieChart", "Button", "ToggleGroup"],
      demo: (lang) => <Loading lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "LoadingPie",
          [
            'import { useState } from "react";',
            `import { Button } from "${importPath(setup, "button")}";`,
            pieImport(setup),
          ],
          [
            ...rootCode(lang, [
              "  loading={loading}",
              `  loadingLabel="${TEXT[lang].loading}"`,
            ]).map((line) => line.replace("data={sales}", "data={loading ? [] : sales}")),
            "  <PieChart.Pie />",
            "  <PieChart.Tooltip />",
            "</PieChart.Root>",
            "<Button onClick={() => setLoading(!loading)}>",
            `  {loading ? "${TEXT[lang].done}" : "${TEXT[lang].load}"}`,
            "</Button>",
          ],
          ["  const [loading, setLoading] = useState(true);"],
          [...fullCode(lang), "", ...methodsCode(lang)],
        ),
      ],
    },
    {
      id: "empty",
      title: { id: "Kosong", en: "Empty" },
      description: {
        id: "Tanpa nilai di atas nol, grafik menampilkan pesan yang bisa diganti lewat emptyLabel.",
        en: "With no value above zero the chart shows a message, which emptyLabel replaces.",
      },
      uses: ["PieChart"],
      demo: (lang) => <Empty lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "EmptyPie",
          [`import { PieChart } from "${importPath(setup, "pie-chart")}";`],
          [
            "<PieChart.Root",
            "  data={[]}",
            `  name="method"`,
            `  value="total"`,
            "  config={{}}",
            `  emptyLabel="${TEXT[lang].empty}"`,
            `  aria-label="${TEXT[lang].methods}"`,
            "/>",
          ],
        ),
      ],
    },
    {
      id: "dashboard",
      title: { id: "Dasbor", en: "Dashboard" },
      description: {
        id: "Kartu dasbor POS: donat dengan legendanya sebagai daftar di sampingnya, atau di bawahnya di ponsel.",
        en: "A POS dashboard tile: a donut with its legend as a list beside it, or under it on a phone.",
      },
      uses: ["PieChart", "PieChart.Legend", "Card"],
      demo: (lang) => <Dashboard lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "PaymentTile",
          [`import { Card } from "${importPath(setup, "card")}";`, pieImport(setup)],
          [
            "<Card.Root>",
            "  <Card.Header>",
            `    <Card.Description>${TEXT[lang].today}</Card.Description>`,
            "    <Card.Title>{full.format(total)}</Card.Title>",
            "  </Card.Header>",
            "  <Card.Content>",
            ...rootCode(lang, [`  variant="donut"`, "  style={tileChart}"]).map(
              (line) => `    ${line}`,
            ),
            "      <PieChart.Pie />",
            "      <PieChart.Tooltip />",
            `      <PieChart.Legend aria-label="${TEXT[lang].slices}" style={tileLegend} />`,
            "    </PieChart.Root>",
            "  </Card.Content>",
            "</Card.Root>",
          ],
          [],
          [
            ...fullCode(lang),
            "",
            ...methodsCode(lang),
            "const total = sales.reduce((sum, row) => sum + row.total, 0);",
            "",
            "// The legend as a list: beside the donut where two columns fit, under it where they don't.",
            "const tileChart = {",
            `  maxInlineSize: "none",`,
            `  gridTemplateColumns: "repeat(auto-fit, minmax(11rem, 1fr))",`,
            "  columnGap: 16,",
            "};",
            "const tileLegend = {",
            `  gridArea: "auto",`,
            `  flexDirection: "column",`,
            `  flexWrap: "nowrap",`,
            `  alignSelf: "center",`,
            "} as const;",
          ],
        ),
      ],
    },
  ],
  anatomy: {
    specimen: (lang) => (
      <div style={{ inlineSize: 240 }}>
        <PieChart.Root {...methodProps(lang)} variant="donut" table={false}>
          <PieChart.Pie />
          <PieChart.Center>
            <Total lang={lang} />
          </PieChart.Center>
          <PieChart.Tooltip />
          <PieChart.Legend />
        </PieChart.Root>
      </div>
    ),
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-pie-chart",
      note: {
        id: "Div yang menumpuk pie dan legenda; di dalamnya permukaan SVG bernama yang menerima fokus, dan tabel data tersembunyi.",
        en: "A div that stacks the pie and the legend, with the named SVG surface that takes focus and a hidden data table in it.",
      },
      tokens: { "--ow-fg": "color" },
    },
    {
      name: "Pie",
      selector: ".ow-pie-chart__pie",
      note: {
        id: "Irisan searah jarum jam dari pukul 12, sesuai urutan data.",
        en: "The slices, clockwise from 12 o'clock in the data's order.",
      },
      tokens: {},
    },
    {
      name: "Center",
      selector: ".ow-pie-chart__center",
      note: {
        id: "Isi di tengah donat, misalnya total.",
        en: "Content in a donut's middle, such as the total.",
      },
      tokens: {},
    },
    {
      name: "Legend",
      selector: ".ow-pie-chart__legend",
      note: {
        id: "Satu tombol dengan aria-pressed per irisan, beserta porsinya.",
        en: "A button with aria-pressed for each slice, with its percent.",
      },
      tokens: { "--ow-hover": "background-color" },
    },
  ],
});

export default function PieChartPage(props: ExamplePageProps) {
  return <ComponentPage definition={pieChartDefinition} {...props} />;
}
