"use client";

import {
  Button,
  type DateRange,
  DateRangePicker,
  dateRangePresets,
  Field,
  Form,
} from "owsem-ui/base";
import { useState } from "react";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile, importPath } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";

const TEXT = {
  id: {
    locale: "id-ID",
    label: "Periode",
    placeholder: "Pilih periode",
    clear: "Hapus periode",
    dialog: "Pilih periode",
    presets: "Pintasan",
    previousMonth: "Bulan sebelumnya",
    nextMonth: "Bulan berikutnya",
    today: "Hari ini",
    yesterday: "Kemarin",
    last7Days: "7 hari terakhir",
    last30Days: "30 hari terakhir",
    thisMonth: "Bulan ini",
    lastMonth: "Bulan lalu",
    show: "Tampilkan",
    report: "Laporan penjualan:",
    hint: "Paling lama 31 hari.",
    required: "Pilih periode dulu.",
    invalid: "Tidak valid",
    disabled: "Nonaktif",
    readOnly: "Hanya baca",
    closed: "Periode itu sudah ditutup.",
  },
  en: {
    locale: "en-US",
    label: "Period",
    placeholder: "Pick a period",
    clear: "Clear dates",
    dialog: "Choose a period",
    presets: "Presets",
    previousMonth: "Previous month",
    nextMonth: "Next month",
    today: "Today",
    yesterday: "Yesterday",
    last7Days: "Last 7 days",
    last30Days: "Last 30 days",
    thisMonth: "This month",
    lastMonth: "Last month",
    show: "Show",
    report: "Sales report:",
    hint: "Up to 31 days.",
    required: "Pick a period first.",
    invalid: "Invalid",
    disabled: "Disabled",
    readOnly: "Read only",
    closed: "That period is closed.",
  },
} satisfies Record<Lang, Record<string, string>>;

const RANGE: DateRange = { start: new Date(2026, 11, 1), end: new Date(2026, 11, 22) };

const presetsFor = (lang: Lang) => {
  const t = TEXT[lang];
  return dateRangePresets({
    today: t.today,
    yesterday: t.yesterday,
    last7Days: t.last7Days,
    last30Days: t.last30Days,
    thisMonth: t.thisMonth,
    lastMonth: t.lastMonth,
  });
};

const textProps = (lang: Lang) => {
  const t = TEXT[lang];
  return {
    locale: t.locale,
    placeholder: t.placeholder,
    labels: {
      clear: t.clear,
      dialog: t.dialog,
      presets: t.presets,
      previousMonth: t.previousMonth,
      nextMonth: t.nextMonth,
    },
  };
};

const textLines = (lang: Lang) =>
  lang === "id"
    ? [
        `    locale="id-ID"`,
        `    placeholder="${TEXT.id.placeholder}"`,
        `    labels={{ dialog: "${TEXT.id.dialog}", presets: "${TEXT.id.presets}" }}`,
      ]
    : [];

/** The presets as the code writes them: the helper, with Indonesian labels. */
const presetLines = (lang: Lang) =>
  lang === "id"
    ? [
        "const presets = dateRangePresets({",
        `  today: "${TEXT.id.today}",`,
        `  yesterday: "${TEXT.id.yesterday}",`,
        `  last7Days: "${TEXT.id.last7Days}",`,
        `  last30Days: "${TEXT.id.last30Days}",`,
        `  thisMonth: "${TEXT.id.thisMonth}",`,
        `  lastMonth: "${TEXT.id.lastMonth}",`,
        "});",
      ]
    : ["const presets = dateRangePresets();"];

const pickerImport = (setup: Parameters<typeof importPath>[0], names = "DateRangePicker") =>
  `import { ${names} } from "${importPath(setup, "date-range-picker")}";`;

function Default({ lang }: { lang: Lang }) {
  return (
    <div className="demo-date">
      <DateRangePicker.Root
        aria-label={TEXT[lang].label}
        presets={presetsFor(lang)}
        {...textProps(lang)}
      />
    </div>
  );
}

function Report({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [range, setRange] = useState(RANGE);
  const [shown, setShown] = useState("");
  const format = new Intl.DateTimeFormat(t.locale, { dateStyle: "medium" });
  return (
    <div className="demo-report">
      <div className="demo-report-bar">
        <DateRangePicker.Root
          aria-label={t.label}
          value={range}
          onValueChange={setRange}
          presets={presetsFor(lang)}
          {...textProps(lang)}
        />
        <Button
          onClick={() => {
            const { start, end } = range;
            if (start && end) setShown(format.formatRange(start, end));
          }}
        >
          {t.show}
        </Button>
      </div>
      <output className="demo-calendar-out">{shown ? `${t.report} ${shown}` : ""}</output>
    </div>
  );
}

function MinMax({ lang }: { lang: Lang }) {
  return (
    <div className="demo-date">
      <DateRangePicker.Root
        aria-label={TEXT[lang].label}
        defaultMonth={new Date(2026, 10, 1)}
        min={new Date(2026, 10, 1)}
        max={new Date(2026, 11, 22)}
        maxDays={31}
        {...textProps(lang)}
      />
    </div>
  );
}

function InForm({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [sent, setSent] = useState("");
  return (
    <Form className="demo-date" onFormSubmit={(values) => setSent(String(values.period))}>
      <Field.Root name="period">
        <Field.Label>{t.label}</Field.Label>
        <DateRangePicker.Root required clearable maxDays={31} {...textProps(lang)} />
        <Field.Description>{t.hint}</Field.Description>
        <Field.Error match="valueMissing">{t.required}</Field.Error>
      </Field.Root>
      <Button type="submit">{t.show}</Button>
      <output className="demo-calendar-out">{sent}</output>
    </Form>
  );
}

function States({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-date demo-col">
      <Field.Root invalid>
        <Field.Label>{t.invalid}</Field.Label>
        <DateRangePicker.Root defaultValue={RANGE} {...textProps(lang)} />
        <Field.Error match>{t.closed}</Field.Error>
      </Field.Root>
      <Field.Root disabled>
        <Field.Label>{t.disabled}</Field.Label>
        <DateRangePicker.Root defaultValue={RANGE} {...textProps(lang)} />
      </Field.Root>
      <Field.Root>
        <Field.Label>{t.readOnly}</Field.Label>
        <DateRangePicker.Root readOnly defaultValue={RANGE} {...textProps(lang)} />
      </Field.Root>
    </div>
  );
}

export const dateRangePickerDefinition = defineComponent({
  item: "date-range-picker",
  imports: ["DateRangePicker", "dateRangePresets"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Klik pertama menentukan awal, klik kedua akhir; pintasan langsung diterapkan.",
        en: "The first press sets the start, the second the end; a preset applies at once.",
      },
      uses: ["DateRangePicker", "dateRangePresets"],
      demo: (lang) => <Default lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "ReportPeriod",
          [pickerImport(setup, "DateRangePicker, dateRangePresets")],
          [
            "<DateRangePicker.Root",
            `    aria-label="${TEXT[lang].label}"`,
            "    presets={presets}",
            ...textLines(lang),
            "/>",
          ],
          [],
          presetLines(lang),
        ),
      ],
    },
    {
      id: "report",
      title: { id: "Laporan", en: "Report" },
      description: {
        id: "Bilah filter laporan penjualan: periode dan tombol Tampilkan.",
        en: "A sales report's filter bar: the period and a Show button.",
      },
      uses: ["DateRangePicker", "dateRangePresets", "Button"],
      demo: (lang) => <Report lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "SalesFilter",
          [
            'import { useState } from "react";',
            `import { Button } from "${importPath(setup, "button")}";`,
            pickerImport(setup, "type DateRange, DateRangePicker, dateRangePresets"),
          ],
          [
            "<DateRangePicker.Root",
            `  aria-label="${TEXT[lang].label}"`,
            "  value={range}",
            "  onValueChange={setRange}",
            "  presets={presets}",
            ...(lang === "id" ? ['  locale="id-ID"'] : []),
            "/>",
            `<Button onClick={() => load(range)}>${TEXT[lang].show}</Button>`,
          ],
          ["  const [range, setRange] = useState<DateRange>({ start: null, end: null });"],
          [
            ...presetLines(lang),
            "",
            "// Your report's request.",
            "const load = (range: DateRange) => console.log(range);",
          ],
        ),
      ],
    },
    {
      id: "min-max",
      title: { id: "Batas", en: "Limits" },
      description: {
        id: "min, max, dan maxDays, jumlah hari terbanyak dalam satu periode.",
        en: "min, max, and maxDays, the most days one period can hold.",
      },
      uses: ["DateRangePicker"],
      demo: (lang) => <MinMax lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "LimitedPeriod",
          [pickerImport(setup)],
          [
            "<DateRangePicker.Root",
            `    aria-label="${TEXT[lang].label}"`,
            "    min={new Date(2026, 10, 1)}",
            "    max={new Date(2026, 11, 22)}",
            "    maxDays={31}",
            ...textLines(lang),
            "/>",
          ],
        ),
      ],
    },
    {
      id: "in-form",
      title: { id: "Di form", en: "In a form" },
      description: {
        id: "Form mengirim period-start dan period-end; onFormSubmit mendapat interval ISO 8601.",
        en: "A form submits period-start and period-end; onFormSubmit gets the ISO 8601 interval.",
      },
      uses: ["DateRangePicker", "Field", "Form", "Button"],
      demo: (lang) => <InForm lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "PeriodForm",
            [
              `import { Button } from "${importPath(setup, "button")}";`,
              pickerImport(setup),
              `import { Field } from "${importPath(setup, "field")}";`,
              `import { Form } from "${importPath(setup, "form")}";`,
            ],
            [
              "<Form onFormSubmit={(values) => console.log(values.period)}>",
              '  <Field.Root name="period">',
              `    <Field.Label>${t.label}</Field.Label>`,
              "    <DateRangePicker.Root required clearable maxDays={31} />",
              `    <Field.Description>${t.hint}</Field.Description>`,
              `    <Field.Error match="valueMissing">${t.required}</Field.Error>`,
              "  </Field.Root>",
              `  <Button type="submit">${t.show}</Button>`,
              "</Form>",
            ],
          ),
        ];
      },
    },
    {
      id: "states",
      title: { id: "Keadaan", en: "States" },
      description: {
        id: "Tidak valid, nonaktif, dan hanya baca.",
        en: "Invalid, disabled, and read only.",
      },
      uses: ["DateRangePicker", "Field"],
      demo: (lang) => <States lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "PeriodStates",
            [pickerImport(setup), `import { Field } from "${importPath(setup, "field")}";`],
            [
              "<Field.Root invalid>",
              `  <Field.Label>${t.invalid}</Field.Label>`,
              "  <DateRangePicker.Root />",
              `  <Field.Error match>${t.closed}</Field.Error>`,
              "</Field.Root>",
              "<Field.Root disabled>",
              `  <Field.Label>${t.disabled}</Field.Label>`,
              "  <DateRangePicker.Root />",
              "</Field.Root>",
              "<Field.Root>",
              `  <Field.Label>${t.readOnly}</Field.Label>`,
              "  <DateRangePicker.Root readOnly />",
              "</Field.Root>",
            ],
          ),
        ];
      },
    },
  ],
  anatomy: {
    specimen: (lang) => (
      <div className="demo-date">
        <DateRangePicker.Root
          aria-label={TEXT[lang].label}
          clearable
          defaultValue={RANGE}
          {...textProps(lang)}
        />
      </div>
    ),
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-date-picker",
      note: {
        id: "Membungkus Trigger dan Clear; menyimpan periode.",
        en: "Wraps the Trigger and Clear; holds the range.",
      },
    },
    {
      name: "Trigger",
      selector: ".ow-date-picker__trigger",
      note: {
        id: "Combobox yang membuka popup berisi pintasan dan kalender.",
        en: "A combobox that opens the popup with the presets and the calendar.",
      },
    },
    {
      name: "Value",
      selector: ".ow-date-picker__value",
      note: { id: "Periode atau placeholder.", en: "The range or the placeholder." },
    },
    {
      name: "Clear",
      selector: ".ow-date-picker__clear",
      note: { id: "Mengosongkan kedua ujung.", en: "Empties both ends." },
    },
  ],
});

export default function DateRangePickerPage(props: ExamplePageProps) {
  return <ComponentPage {...props} definition={dateRangePickerDefinition} />;
}
