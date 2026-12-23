"use client";

import { Badge, Button, Card, Chart, type ChartConfig, ToggleGroup } from "owsem-ui/base";
import { useState } from "react";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile, importPath } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";
import type { TokenSetup } from "@/lib/token-setup";

const TEXT = {
  id: {
    locale: "id-ID",
    revenue: "Pendapatan",
    daily: "Pendapatan harian",
    now: "Minggu ini",
    last: "Minggu lalu",
    compare: "Pendapatan minggu ini dan minggu lalu",
    transactions: "Transaksi",
    hourly: "Transaksi per jam",
    cash: "Tunai",
    qris: "QRIS",
    methods: "Pendapatan per metode pembayaran",
    card: "Kartu",
    stacked: "Penjualan per hari per metode pembayaran",
    both: "Pendapatan dan jumlah transaksi per hari",
    date: "Tanggal",
    day: "Hari",
    hour: "Jam",
    loading: "Memuat grafik",
    type: "Jenis grafik",
    area: "Area",
    bar: "Batang",
    line: "Garis",
    load: "Muat ulang",
    done: "Selesai memuat",
    empty: "Belum ada penjualan",
    series: "Seri",
    today: "Pendapatan 14 hari",
    change: "dari 14 hari sebelumnya",
    days: ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"],
  },
  en: {
    locale: "en-US",
    revenue: "Revenue",
    daily: "Daily revenue",
    now: "This week",
    last: "Last week",
    compare: "Revenue this week and last week",
    transactions: "Transactions",
    hourly: "Transactions per hour",
    cash: "Cash",
    qris: "QRIS",
    methods: "Revenue per payment method",
    card: "Card",
    stacked: "Sales per day by payment method",
    both: "Revenue and transactions per day",
    date: "Date",
    day: "Day",
    hour: "Hour",
    loading: "Loading chart",
    type: "Chart type",
    area: "Area",
    bar: "Bar",
    line: "Line",
    load: "Load again",
    done: "Finish loading",
    empty: "No sales yet",
    series: "Series",
    today: "Revenue, 14 days",
    change: "from the 14 days before",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  },
} satisfies Record<Lang, unknown>;

// Sample sales, the same on every render.
const revenueOn = (i: number) =>
  2_400_000 + ((i * 7) % 11) * 180_000 + (i % 7 > 4 ? 1_300_000 : 0) + i * 40_000;

const MONTH = Array.from({ length: 30 }, (_, i) => ({
  date: new Date(2026, 10, i + 1),
  revenue: revenueOn(i),
}));
const WEEK = [0, 1, 2, 3, 4, 5, 6];
const weekRows = (lang: Lang) =>
  WEEK.map((i) => ({ day: TEXT[lang].days[i], now: revenueOn(i + 14), last: revenueOn(i + 3) }));
const methodRows = (lang: Lang) =>
  WEEK.map((i) => ({
    day: TEXT[lang].days[i],
    cash: 900_000 + ((i * 5) % 7) * 210_000,
    qris: 1_400_000 + ((i * 3) % 7) * 260_000,
  }));
const stackRows = (lang: Lang) =>
  methodRows(lang).map((row, i) => ({ ...row, card: 500_000 + ((i * 4) % 7) * 130_000 }));
const countOn = (i: number) => 60 + ((i * 5) % 9) * 7 + (i % 7 > 4 ? 40 : 0);
const twoRows = (lang: Lang) =>
  WEEK.map((i) => ({ day: TEXT[lang].days[i], revenue: revenueOn(i + 14), count: countOn(i) }));
const HOURS = Array.from({ length: 16 }, (_, i) => ({
  hour: `${String(i + 7).padStart(2, "0")}.00`,
  count: 6 + ((i * 5) % 9) + (i === 5 || i === 6 ? 22 : 0) + (i === 11 || i === 12 ? 16 : 0),
}));

/** Rupiah in full for the tooltip and the table, and short for the axis ("Rp 1,2 jt"). */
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

function Default({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const rupiah = money(lang);
  return (
    <div className="demo-chart">
      <Chart.Root
        data={MONTH}
        x="date"
        config={{ revenue: { label: t.revenue } }}
        locale={t.locale}
        xLabel={t.date}
        formatValue={rupiah.full}
        aria-label={t.daily}
      >
        <Chart.Grid />
        <Chart.XAxis />
        <Chart.YAxis format={rupiah.short} />
        <Chart.Area series="revenue" />
        <Chart.Tooltip />
      </Chart.Root>
    </div>
  );
}

function Comparison({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const rupiah = money(lang);
  const config: ChartConfig = {
    now: { label: t.now },
    last: { label: t.last, color: "var(--ow-muted)" },
  };
  return (
    <div className="demo-chart">
      <Chart.Root
        data={weekRows(lang)}
        x="day"
        config={config}
        locale={t.locale}
        xLabel={t.day}
        formatValue={rupiah.full}
        aria-label={t.compare}
      >
        <Chart.Grid />
        <Chart.XAxis />
        <Chart.YAxis format={rupiah.short} />
        <Chart.Line series="last" dashed />
        <Chart.Line series="now" />
        <Chart.Tooltip />
        <Chart.Legend aria-label={t.series} />
      </Chart.Root>
    </div>
  );
}

function Bars({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-chart">
      <Chart.Root
        data={HOURS}
        x="hour"
        config={{ count: { label: t.transactions } }}
        locale={t.locale}
        xLabel={t.hour}
        aria-label={t.hourly}
      >
        <Chart.Grid />
        <Chart.XAxis />
        <Chart.YAxis />
        <Chart.Bar series="count" />
        <Chart.Tooltip />
      </Chart.Root>
    </div>
  );
}

function Grouped({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const rupiah = money(lang);
  return (
    <div className="demo-chart">
      <Chart.Root
        data={methodRows(lang)}
        x="day"
        config={{ cash: { label: t.cash }, qris: { label: t.qris } }}
        locale={t.locale}
        xLabel={t.day}
        formatValue={rupiah.full}
        aria-label={t.methods}
      >
        <Chart.Grid />
        <Chart.XAxis />
        <Chart.YAxis format={rupiah.short} />
        <Chart.Bar series="cash" />
        <Chart.Bar series="qris" />
        <Chart.Tooltip />
        <Chart.Legend aria-label={t.series} />
      </Chart.Root>
    </div>
  );
}

function Stacked({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const rupiah = money(lang);
  return (
    <div className="demo-chart">
      <Chart.Root
        data={stackRows(lang)}
        x="day"
        config={{ cash: { label: t.cash }, qris: { label: t.qris }, card: { label: t.card } }}
        locale={t.locale}
        xLabel={t.day}
        formatValue={rupiah.full}
        aria-label={t.stacked}
      >
        <Chart.Grid />
        <Chart.XAxis />
        <Chart.YAxis format={rupiah.short} />
        <Chart.Bar series="cash" stack="pay" />
        <Chart.Bar series="qris" stack="pay" />
        <Chart.Bar series="card" stack="pay" />
        <Chart.Tooltip />
        <Chart.Legend aria-label={t.series} />
      </Chart.Root>
    </div>
  );
}

function TwoAxes({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const rupiah = money(lang);
  const number = new Intl.NumberFormat(t.locale);
  return (
    <div className="demo-chart">
      <Chart.Root
        data={twoRows(lang)}
        x="day"
        config={{
          revenue: { label: t.revenue },
          count: { label: t.transactions, color: "var(--ow-fg)" },
        }}
        locale={t.locale}
        xLabel={t.day}
        formatValue={(value, series) =>
          series === "revenue" ? rupiah.full(value) : number.format(value)
        }
        aria-label={t.both}
      >
        <Chart.Grid />
        <Chart.XAxis />
        <Chart.YAxis format={rupiah.short} />
        <Chart.YAxis side="end" />
        <Chart.Bar series="revenue" />
        <Chart.Line series="count" axis="end" />
        <Chart.Tooltip />
        <Chart.Legend aria-label={t.series} />
      </Chart.Root>
    </div>
  );
}

const MARKS = { area: Chart.Area, bar: Chart.Bar, line: Chart.Line };

function Loading({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const rupiah = money(lang);
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState<keyof typeof MARKS>("area");
  const Mark = MARKS[type];
  return (
    <div className="demo-chart">
      <Chart.Root
        data={loading ? [] : MONTH}
        x="date"
        config={{ revenue: { label: t.revenue } }}
        loading={loading}
        loadingLabel={t.loading}
        locale={t.locale}
        xLabel={t.date}
        formatValue={rupiah.full}
        aria-label={t.daily}
      >
        <Chart.Grid />
        <Chart.XAxis />
        <Chart.YAxis format={rupiah.short} />
        <Mark series="revenue" />
        <Chart.Tooltip />
      </Chart.Root>
      <div className="demo-chart-controls">
        <ToggleGroup.Root
          size="sm"
          aria-label={t.type}
          value={[type]}
          onValueChange={([next]) => next && setType(next as keyof typeof MARKS)}
        >
          {Object.keys(MARKS).map((key) => (
            <ToggleGroup.Item key={key} value={key}>
              {t[key as keyof typeof MARKS]}
            </ToggleGroup.Item>
          ))}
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
    <div className="demo-chart">
      <Chart.Root
        data={[]}
        x="date"
        config={{ revenue: { label: t.revenue } }}
        emptyLabel={t.empty}
        aria-label={t.daily}
      >
        <Chart.Area series="revenue" />
      </Chart.Root>
    </div>
  );
}

function Dashboard({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const rupiah = money(lang);
  const recent = MONTH.slice(-14);
  const sum = (rows: typeof MONTH) => rows.reduce((total, row) => total + row.revenue, 0);
  const change = sum(recent) / sum(MONTH.slice(-28, -14)) - 1;
  const percent = new Intl.NumberFormat(t.locale, {
    style: "percent",
    maximumFractionDigits: 1,
    signDisplay: "exceptZero",
  }).format(change);
  return (
    <Card.Root className="demo-chart-tile">
      <Card.Header>
        <Card.Description>{t.today}</Card.Description>
        <Card.Title className="demo-chart-total">{rupiah.full(sum(recent))}</Card.Title>
      </Card.Header>
      <Card.Content>
        <div className="demo-chart-change">
          <Badge tone={change < 0 ? "critical" : "good"}>{percent}</Badge>
          {t.change}
        </div>
        <Chart.Root
          data={recent}
          x="date"
          config={{ revenue: { label: t.revenue } }}
          locale={t.locale}
          xLabel={t.date}
          formatValue={rupiah.full}
          aria-label={t.today}
          className="demo-chart-spark"
        >
          <Chart.Area series="revenue" />
          <Chart.XAxis />
          <Chart.Tooltip />
        </Chart.Root>
      </Card.Content>
    </Card.Root>
  );
}

// What the Code drawer writes: the same charts, each a file that stands on its own.

const moneyCode = (lang: Lang) => [
  `const options = { style: "currency", currency: "IDR" } as const;`,
  `const full = new Intl.NumberFormat("${TEXT[lang].locale}", { ...options, maximumFractionDigits: 0 });`,
  `const short = new Intl.NumberFormat("${TEXT[lang].locale}", {`,
  "  ...options,",
  `  notation: "compact",`,
  "  maximumFractionDigits: 1,",
  "});",
];

const revenueCode = [
  "// Sample data. Yours comes from your sales.",
  "const revenueOn = (i: number) =>",
  "  2_400_000 + ((i * 7) % 11) * 180_000 + (i % 7 > 4 ? 1_300_000 : 0) + i * 40_000;",
];

const monthCode = [
  ...revenueCode,
  "const sales = Array.from({ length: 30 }, (_, i) => ({",
  "  date: new Date(2026, 10, i + 1),",
  "  revenue: revenueOn(i),",
  "}));",
];

const chartImport = (setup: TokenSetup) => `import { Chart } from "${importPath(setup, "chart")}";`;

const monthChart = (lang: Lang, extra: string[] = []) => [
  "<Chart.Root",
  "  data={sales}",
  `  x="date"`,
  `  config={{ revenue: { label: "${TEXT[lang].revenue}" } }}`,
  ...extra,
  `  locale="${TEXT[lang].locale}"`,
  `  xLabel="${TEXT[lang].date}"`,
  "  formatValue={full.format}",
  `  aria-label="${TEXT[lang].daily}"`,
  ">",
  "  <Chart.Grid />",
  "  <Chart.XAxis />",
  "  <Chart.YAxis format={short.format} />",
  `  <Chart.Area series="revenue" />`,
  "  <Chart.Tooltip />",
  "</Chart.Root>",
];

export const chartDefinition = defineComponent({
  item: "chart",
  imports: ["Chart"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Pendapatan 30 hari sebagai area. Sumbu memakai Rupiah ringkas; tooltip dan tabel data memakai angka penuh.",
        en: "30 days of revenue as an area. The axis writes compact Rupiah; the tooltip and the data table write it in full.",
      },
      uses: ["Chart", "Chart.Area", "Chart.Tooltip"],
      demo: (lang) => <Default lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "RevenueChart",
          [chartImport(setup)],
          monthChart(lang),
          [],
          [...moneyCode(lang), "", ...monthCode],
        ),
      ],
    },
    {
      id: "line-comparison",
      title: { id: "Perbandingan", en: "Comparison" },
      description: {
        id: "Periode ini dengan periode lalu: garis putus-putus dengan warna muted. Klik legenda untuk menyembunyikan sebuah seri.",
        en: "This period against the last one: a dashed line in the muted color. Click the legend to hide a series.",
      },
      uses: ["Chart", "Chart.Line", "Chart.Legend"],
      demo: (lang) => <Comparison lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "WeekComparison",
          [`import { Chart, type ChartConfig } from "${importPath(setup, "chart")}";`],
          [
            "<Chart.Root",
            "  data={sales}",
            `  x="day"`,
            "  config={config}",
            `  locale="${TEXT[lang].locale}"`,
            `  xLabel="${TEXT[lang].day}"`,
            "  formatValue={full.format}",
            `  aria-label="${TEXT[lang].compare}"`,
            ">",
            "  <Chart.Grid />",
            "  <Chart.XAxis />",
            "  <Chart.YAxis format={short.format} />",
            `  <Chart.Line series="last" dashed />`,
            `  <Chart.Line series="now" />`,
            "  <Chart.Tooltip />",
            `  <Chart.Legend aria-label="${TEXT[lang].series}" />`,
            "</Chart.Root>",
          ],
          [],
          [
            ...moneyCode(lang),
            "",
            ...revenueCode,
            `const sales = ${JSON.stringify(TEXT[lang].days)}.map((day, i) => ({`,
            "  day,",
            "  now: revenueOn(i + 14),",
            "  last: revenueOn(i + 3),",
            "}));",
            "",
            "const config: ChartConfig = {",
            `  now: { label: "${TEXT[lang].now}" },`,
            `  last: { label: "${TEXT[lang].last}", color: "var(--ow-muted)" },`,
            "};",
          ],
        ),
      ],
    },
    {
      id: "bar",
      title: { id: "Batang", en: "Bars" },
      description: {
        id: "Transaksi per jam, dari 07.00 sampai 22.00. Label sumbu x dijarangkan agar tidak bertumpuk.",
        en: "Transactions per hour, 07:00 to 22:00. The x axis' labels thin out so they never overlap.",
      },
      uses: ["Chart", "Chart.Bar"],
      demo: (lang) => <Bars lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "HourlyTransactions",
          [chartImport(setup)],
          [
            "<Chart.Root",
            "  data={hours}",
            `  x="hour"`,
            `  config={{ count: { label: "${TEXT[lang].transactions}" } }}`,
            `  locale="${TEXT[lang].locale}"`,
            `  xLabel="${TEXT[lang].hour}"`,
            `  aria-label="${TEXT[lang].hourly}"`,
            ">",
            "  <Chart.Grid />",
            "  <Chart.XAxis />",
            "  <Chart.YAxis />",
            `  <Chart.Bar series="count" />`,
            "  <Chart.Tooltip />",
            "</Chart.Root>",
          ],
          [],
          [
            "// Sample data. Yours comes from your sales.",
            "const hours = Array.from({ length: 16 }, (_, i) => ({",
            // biome-ignore lint/suspicious/noTemplateCurlyInString: code the reader copies
            '  hour: `${String(i + 7).padStart(2, "0")}.00`,',
            "  count: 6 + ((i * 5) % 9) + (i === 5 || i === 6 ? 22 : 0) + (i === 11 || i === 12 ? 16 : 0),",
            "}));",
          ],
        ),
      ],
    },
    {
      id: "grouped-bar",
      title: { id: "Berdampingan", en: "Grouped" },
      description: {
        id: "Dua seri batang berdiri berdampingan di tiap kategori.",
        en: "Two series of bars stand side by side in each category.",
      },
      uses: ["Chart", "Chart.Bar", "Chart.Legend"],
      demo: (lang) => <Grouped lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "PaymentMethods",
          [chartImport(setup)],
          [
            "<Chart.Root",
            "  data={sales}",
            `  x="day"`,
            `  config={{ cash: { label: "${TEXT[lang].cash}" }, qris: { label: "${TEXT[lang].qris}" } }}`,
            `  locale="${TEXT[lang].locale}"`,
            `  xLabel="${TEXT[lang].day}"`,
            "  formatValue={full.format}",
            `  aria-label="${TEXT[lang].methods}"`,
            ">",
            "  <Chart.Grid />",
            "  <Chart.XAxis />",
            "  <Chart.YAxis format={short.format} />",
            `  <Chart.Bar series="cash" />`,
            `  <Chart.Bar series="qris" />`,
            "  <Chart.Tooltip />",
            `  <Chart.Legend aria-label="${TEXT[lang].series}" />`,
            "</Chart.Root>",
          ],
          [],
          [
            ...moneyCode(lang),
            "",
            "// Sample data. Yours comes from your sales.",
            `const sales = ${JSON.stringify(TEXT[lang].days)}.map((day, i) => ({`,
            "  day,",
            "  cash: 900_000 + ((i * 5) % 7) * 210_000,",
            "  qris: 1_400_000 + ((i * 3) % 7) * 260_000,",
            "}));",
          ],
        ),
      ],
    },
    {
      id: "stacked-bar",
      title: { id: "Bertumpuk", en: "Stacked" },
      description: {
        id: "Batang dengan stack yang sama menjadi satu kolom, yang pertama di garis dasar. Sembunyikan satu seri lewat legenda dan sisanya turun mengisi tempatnya.",
        en: "Bars with the same stack make one column, the first at the baseline. Hide a series in the legend and the rest settle into place.",
      },
      uses: ["Chart", "Chart.Bar", "Chart.Legend"],
      demo: (lang) => <Stacked lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "DailySales",
          [chartImport(setup)],
          [
            "<Chart.Root",
            "  data={sales}",
            `  x="day"`,
            "  config={{",
            `    cash: { label: "${TEXT[lang].cash}" },`,
            `    qris: { label: "${TEXT[lang].qris}" },`,
            `    card: { label: "${TEXT[lang].card}" },`,
            "  }}",
            `  locale="${TEXT[lang].locale}"`,
            `  xLabel="${TEXT[lang].day}"`,
            "  formatValue={full.format}",
            `  aria-label="${TEXT[lang].stacked}"`,
            ">",
            "  <Chart.Grid />",
            "  <Chart.XAxis />",
            "  <Chart.YAxis format={short.format} />",
            `  <Chart.Bar series="cash" stack="pay" />`,
            `  <Chart.Bar series="qris" stack="pay" />`,
            `  <Chart.Bar series="card" stack="pay" />`,
            "  <Chart.Tooltip />",
            `  <Chart.Legend aria-label="${TEXT[lang].series}" />`,
            "</Chart.Root>",
          ],
          [],
          [
            ...moneyCode(lang),
            "",
            "// Sample data. Yours comes from your sales.",
            `const sales = ${JSON.stringify(TEXT[lang].days)}.map((day, i) => ({`,
            "  day,",
            "  cash: 900_000 + ((i * 5) % 7) * 210_000,",
            "  qris: 1_400_000 + ((i * 3) % 7) * 260_000,",
            "  card: 500_000 + ((i * 4) % 7) * 130_000,",
            "}));",
          ],
        ),
      ],
    },
    {
      id: "two-axes",
      title: { id: "Dua sumbu", en: "Two axes" },
      description: {
        id: "Pendapatan sebagai batang di sumbu awal, jumlah transaksi sebagai garis di sumbu akhir, masing-masing dengan skalanya sendiri.",
        en: "Revenue as bars on the start axis, transactions as a line on the end axis, each with its own scale.",
      },
      uses: ["Chart", "Chart.Bar", "Chart.Line"],
      demo: (lang) => <TwoAxes lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "RevenueAndTransactions",
          [chartImport(setup)],
          [
            "<Chart.Root",
            "  data={sales}",
            `  x="day"`,
            "  config={{",
            `    revenue: { label: "${TEXT[lang].revenue}" },`,
            `    count: { label: "${TEXT[lang].transactions}", color: "var(--ow-fg)" },`,
            "  }}",
            `  locale="${TEXT[lang].locale}"`,
            `  xLabel="${TEXT[lang].day}"`,
            "  formatValue={(value, series) =>",
            `    series === "revenue" ? full.format(value) : number.format(value)`,
            "  }",
            `  aria-label="${TEXT[lang].both}"`,
            ">",
            "  <Chart.Grid />",
            "  <Chart.XAxis />",
            "  <Chart.YAxis format={short.format} />",
            `  <Chart.YAxis side="end" />`,
            `  <Chart.Bar series="revenue" />`,
            `  <Chart.Line series="count" axis="end" />`,
            "  <Chart.Tooltip />",
            `  <Chart.Legend aria-label="${TEXT[lang].series}" />`,
            "</Chart.Root>",
          ],
          [],
          [
            ...moneyCode(lang),
            `const number = new Intl.NumberFormat("${TEXT[lang].locale}");`,
            "",
            ...revenueCode,
            `const sales = ${JSON.stringify(TEXT[lang].days)}.map((day, i) => ({`,
            "  day,",
            "  revenue: revenueOn(i + 14),",
            "  count: 60 + ((i * 5) % 9) * 7 + (i % 7 > 4 ? 40 : 0),",
            "}));",
          ],
        ),
      ],
    },
    {
      id: "loading",
      title: { id: "Memuat", en: "Loading" },
      description: {
        id: "loading menggambar placeholder sesuai jenis mark dan menandai grafik sibuk; setelah selesai, placeholder memudar ke data.",
        en: "loading draws a placeholder shaped like the marks and marks the chart busy; when it ends, the placeholder fades into the data.",
      },
      uses: ["Chart", "Button", "ToggleGroup"],
      demo: (lang) => <Loading lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "LoadingChart",
          [
            'import { useState } from "react";',
            `import { Button } from "${importPath(setup, "button")}";`,
            chartImport(setup),
          ],
          [
            ...monthChart(lang, [
              "  loading={loading}",
              `  loadingLabel="${TEXT[lang].loading}"`,
            ]).map((line) => line.replace("data={sales}", "data={loading ? [] : sales}")),
            "<Button onClick={() => setLoading(!loading)}>",
            `  {loading ? "${TEXT[lang].done}" : "${TEXT[lang].load}"}`,
            "</Button>",
          ],
          ["  const [loading, setLoading] = useState(true);"],
          [...moneyCode(lang), "", ...monthCode],
        ),
      ],
    },
    {
      id: "empty",
      title: { id: "Kosong", en: "Empty" },
      description: {
        id: "Tanpa data, grafik menampilkan pesan yang bisa diganti lewat emptyLabel.",
        en: "With no data the chart shows a message, which emptyLabel replaces.",
      },
      uses: ["Chart"],
      demo: (lang) => <Empty lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "EmptyChart",
          [chartImport(setup)],
          [
            "<Chart.Root",
            "  data={[]}",
            `  x="date"`,
            `  config={{ revenue: { label: "${TEXT[lang].revenue}" } }}`,
            `  emptyLabel="${TEXT[lang].empty}"`,
            `  aria-label="${TEXT[lang].daily}"`,
            ">",
            `  <Chart.Area series="revenue" />`,
            "</Chart.Root>",
          ],
        ),
      ],
    },
    {
      id: "dashboard",
      title: { id: "Dasbor", en: "Dashboard" },
      description: {
        id: "Kartu dasbor POS: total, perubahan, dan area kecil tanpa sumbu nilai.",
        en: "A POS dashboard tile: the total, the change, and a small area with no value axis.",
      },
      uses: ["Chart", "Card", "Badge"],
      demo: (lang) => <Dashboard lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "RevenueTile",
          [
            `import { Badge } from "${importPath(setup, "badge")}";`,
            `import { Card } from "${importPath(setup, "card")}";`,
            chartImport(setup),
          ],
          [
            "<Card.Root>",
            "  <Card.Header>",
            `    <Card.Description>${TEXT[lang].today}</Card.Description>`,
            "    <Card.Title>{full.format(total(recent))}</Card.Title>",
            "  </Card.Header>",
            "  <Card.Content>",
            '    <Badge tone={change < 0 ? "critical" : "good"}>{percent.format(change)}</Badge>',
            `    ${TEXT[lang].change}`,
            "    <Chart.Root",
            "      data={recent}",
            `      x="date"`,
            `      config={{ revenue: { label: "${TEXT[lang].revenue}" } }}`,
            `      locale="${TEXT[lang].locale}"`,
            `      xLabel="${TEXT[lang].date}"`,
            "      formatValue={full.format}",
            `      aria-label="${TEXT[lang].today}"`,
            "      style={{ blockSize: 140 }}",
            "    >",
            `      <Chart.Area series="revenue" />`,
            "      <Chart.XAxis />",
            "      <Chart.Tooltip />",
            "    </Chart.Root>",
            "  </Card.Content>",
            "</Card.Root>",
          ],
          [],
          [
            // The tile has no value axis, so no short format.
            ...moneyCode(lang).slice(0, 2),
            `const percent = new Intl.NumberFormat("${TEXT[lang].locale}", {`,
            '  style: "percent",',
            "  maximumFractionDigits: 1,",
            '  signDisplay: "exceptZero",',
            "});",
            "",
            ...monthCode,
            "const recent = sales.slice(-14);",
            "const total = (rows: typeof sales) => rows.reduce((sum, row) => sum + row.revenue, 0);",
            "const change = total(recent) / total(sales.slice(-28, -14)) - 1;",
          ],
        ),
      ],
    },
  ],
  anatomy: {
    specimen: (lang) => (
      <div style={{ inlineSize: 300 }}>
        <Chart.Root
          data={weekRows(lang).slice(0, 5)}
          x="day"
          config={{ now: { label: TEXT[lang].now }, last: { label: TEXT[lang].last } }}
          aria-label={TEXT[lang].compare}
          formatValue={money(lang).short}
          table={false}
        >
          <Chart.Grid />
          <Chart.XAxis />
          <Chart.YAxis />
          <Chart.Area series="now" />
          <Chart.Line series="last" dashed />
          <Chart.Tooltip />
          <Chart.Legend />
        </Chart.Root>
      </div>
    ),
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-chart",
      note: {
        id: "Div yang mengukur kotaknya dan menumpuk plot; di dalamnya permukaan SVG bernama yang menerima fokus, dan tabel data tersembunyi.",
        en: "A div that measures its box and stacks the plot, with the named SVG surface that takes focus and a hidden data table in it.",
      },
      tokens: { "--ow-fg": "color" },
    },
    {
      name: "Grid",
      selector: ".ow-chart__grid",
      note: {
        id: "Garis tipis di tiap tick sumbu y; garis nol lebih tegas.",
        en: "A hairline at each tick of the y axis; the line at zero is stronger.",
      },
      tokens: { "--ow-line": "stroke" },
    },
    {
      name: "YAxis",
      selector: ".ow-chart__axis",
      note: {
        id: "Nilai di sisi awal, atau sisi akhir dengan side, selebar label terpanjangnya.",
        en: "The values at the start, or at the end with side, as wide as their longest label.",
      },
      tokens: { "--ow-muted": "fill" },
    },
    {
      name: "Area",
      selector: ".ow-chart__area",
      note: {
        id: "Garis di atas gradasi warnanya sampai nol.",
        en: "A line over a fade of its color down to zero.",
      },
      tokens: { "--ow-accent": "--_color" },
    },
    {
      name: "Line",
      selector: ".ow-chart__line",
      note: {
        id: "Garis halus yang tidak melewati nilai aslinya; dashed untuk pembanding.",
        en: "A smooth line that never passes its values; dashed for a comparison.",
      },
      tokens: { "--ow-accent": "--_color", "--ow-fg": "--_color" },
    },
    {
      name: "Legend",
      selector: ".ow-chart__legend",
      note: {
        id: "Satu tombol dengan aria-pressed per seri, untuk menyembunyikan dan menampilkannya.",
        en: "A button with aria-pressed for each series, to hide and show it.",
      },
      tokens: { "--ow-hover": "background-color" },
    },
  ],
});

export default function ChartPage(props: ExamplePageProps) {
  return <ComponentPage definition={chartDefinition} {...props} />;
}
