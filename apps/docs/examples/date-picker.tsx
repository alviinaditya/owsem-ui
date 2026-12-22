"use client";

import { Button, DatePicker, Field, Form } from "owsem-ui/base";
import { useState } from "react";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile, importPath } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";

const TEXT = {
  id: {
    locale: "id-ID",
    label: "Tanggal laporan",
    placeholder: "Pilih tanggal",
    clear: "Hapus tanggal",
    dialog: "Pilih tanggal",
    previousMonth: "Bulan sebelumnya",
    nextMonth: "Bulan berikutnya",
    hint: "Paling lama 90 hari ke belakang.",
    required: "Pilih tanggal dulu.",
    save: "Simpan",
    saved: "Tersimpan:",
    delivery: "Tanggal kirim",
    disabled: "Nonaktif",
    readOnly: "Hanya baca",
    invalid: "Tidak valid",
    past: "Tanggal itu sudah ditutup.",
  },
  en: {
    locale: "en-US",
    label: "Report date",
    placeholder: "Pick a date",
    clear: "Clear date",
    dialog: "Choose date",
    previousMonth: "Previous month",
    nextMonth: "Next month",
    hint: "Up to 90 days back.",
    required: "Pick a date first.",
    save: "Save",
    saved: "Saved:",
    delivery: "Delivery date",
    disabled: "Disabled",
    readOnly: "Read only",
    invalid: "Invalid",
    past: "That day is closed.",
  },
} satisfies Record<Lang, Record<string, string>>;

const DATE = new Date(2026, 11, 9);

/** The picker's text and locale for the page's language. */
const textProps = (lang: Lang) => {
  const t = TEXT[lang];
  return {
    locale: t.locale,
    placeholder: t.placeholder,
    labels: {
      clear: t.clear,
      dialog: t.dialog,
      previousMonth: t.previousMonth,
      nextMonth: t.nextMonth,
    },
  };
};

/** The same, as the code writes it. */
const textLines = (lang: Lang) =>
  lang === "id"
    ? [
        `    locale="id-ID"`,
        `    placeholder="${TEXT.id.placeholder}"`,
        `    labels={{ dialog: "${TEXT.id.dialog}", previousMonth: "${TEXT.id.previousMonth}", nextMonth: "${TEXT.id.nextMonth}" }}`,
      ]
    : [];

const pickerImport = (setup: Parameters<typeof importPath>[0]) =>
  `import { DatePicker } from "${importPath(setup, "date-picker")}";`;

function Default({ lang }: { lang: Lang }) {
  return (
    <div className="demo-date">
      <DatePicker.Root aria-label={TEXT[lang].label} {...textProps(lang)} />
    </div>
  );
}

function InForm({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [saved, setSaved] = useState("");
  return (
    <Form className="demo-date" onFormSubmit={(values) => setSaved(String(values.date))}>
      <Field.Root name="date">
        <Field.Label>{t.label}</Field.Label>
        <DatePicker.Root required {...textProps(lang)} />
        <Field.Description>{t.hint}</Field.Description>
        <Field.Error match="valueMissing">{t.required}</Field.Error>
      </Field.Root>
      <Button type="submit">{t.save}</Button>
      <output className="demo-calendar-out">{saved ? `${t.saved} ${saved}` : ""}</output>
    </Form>
  );
}

function Clearable({ lang }: { lang: Lang }) {
  return (
    <div className="demo-date">
      <DatePicker.Root
        aria-label={TEXT[lang].label}
        clearable
        defaultValue={DATE}
        {...textProps(lang)}
      />
    </div>
  );
}

function MinMax({ lang }: { lang: Lang }) {
  return (
    <div className="demo-date">
      <DatePicker.Root
        aria-label={TEXT[lang].delivery}
        defaultMonth={DATE}
        min={new Date(2026, 11, 8)}
        max={new Date(2027, 0, 8)}
        {...textProps(lang)}
      />
    </div>
  );
}

function States({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-date demo-col">
      <Field.Root invalid>
        <Field.Label>{t.invalid}</Field.Label>
        <DatePicker.Root defaultValue={DATE} {...textProps(lang)} />
        <Field.Error match>{t.past}</Field.Error>
      </Field.Root>
      <Field.Root disabled>
        <Field.Label>{t.disabled}</Field.Label>
        <DatePicker.Root defaultValue={DATE} {...textProps(lang)} />
      </Field.Root>
      <Field.Root>
        <Field.Label>{t.readOnly}</Field.Label>
        <DatePicker.Root readOnly defaultValue={DATE} {...textProps(lang)} />
      </Field.Root>
    </div>
  );
}

export const datePickerDefinition = defineComponent({
  item: "date-picker",
  imports: ["DatePicker"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Kolom yang membuka kalender; memilih tanggal menutupnya.",
        en: "A field that opens a calendar; choosing a date closes it.",
      },
      uses: ["DatePicker"],
      demo: (lang) => <Default lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "ReportDate",
          [pickerImport(setup)],
          ["<DatePicker.Root", `    aria-label="${TEXT[lang].label}"`, ...textLines(lang), "/>"],
        ),
      ],
    },
    {
      id: "in-form",
      title: { id: "Di form", en: "In a form" },
      description: {
        id: "Field memberi label, keterangan, dan error; form mengirim YYYY-MM-DD, dan required menahannya.",
        en: "A Field gives the label, description, and error; the form submits YYYY-MM-DD, and required holds it back.",
      },
      uses: ["DatePicker", "Field", "Form", "Button"],
      demo: (lang) => <InForm lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "ReportForm",
            [
              `import { Button } from "${importPath(setup, "button")}";`,
              pickerImport(setup),
              `import { Field } from "${importPath(setup, "field")}";`,
              `import { Form } from "${importPath(setup, "form")}";`,
            ],
            [
              "<Form onFormSubmit={(values) => console.log(values.date)}>",
              '  <Field.Root name="date">',
              `    <Field.Label>${t.label}</Field.Label>`,
              "    <DatePicker.Root required />",
              `    <Field.Description>${t.hint}</Field.Description>`,
              `    <Field.Error match="valueMissing">${t.required}</Field.Error>`,
              "  </Field.Root>",
              `  <Button type="submit">${t.save}</Button>`,
              "</Form>",
            ],
          ),
        ];
      },
    },
    {
      id: "clearable",
      title: { id: "Bisa dihapus", en: "Clearable" },
      description: {
        id: "clearable menambahkan tombol hapus selama ada nilainya.",
        en: "clearable adds a clear button while there is a value.",
      },
      uses: ["DatePicker"],
      demo: (lang) => <Clearable lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "OptionalDate",
          [pickerImport(setup)],
          [
            "<DatePicker.Root",
            `    aria-label="${TEXT[lang].label}"`,
            "    clearable",
            "    defaultValue={new Date(2026, 11, 9)}",
            ...textLines(lang),
            "/>",
          ],
        ),
      ],
    },
    {
      id: "min-max",
      title: { id: "Batas", en: "Limits" },
      description: {
        id: "min dan max membatasi hari yang bisa dipilih.",
        en: "min and max limit the days that can be chosen.",
      },
      uses: ["DatePicker"],
      demo: (lang) => <MinMax lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "DeliveryDate",
          [pickerImport(setup)],
          [
            "<DatePicker.Root",
            `    aria-label="${TEXT[lang].delivery}"`,
            "    min={new Date(2026, 11, 8)}",
            "    max={new Date(2027, 0, 8)}",
            ...textLines(lang),
            "/>",
          ],
        ),
      ],
    },
    {
      id: "states",
      title: { id: "Keadaan", en: "States" },
      description: {
        id: "Tidak valid, nonaktif, dan hanya baca; yang hanya baca tidak membuka kalender.",
        en: "Invalid, disabled, and read only; a read-only field does not open the calendar.",
      },
      uses: ["DatePicker", "Field"],
      demo: (lang) => <States lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "DateStates",
            [pickerImport(setup), `import { Field } from "${importPath(setup, "field")}";`],
            [
              "<Field.Root invalid>",
              `  <Field.Label>${t.invalid}</Field.Label>`,
              "  <DatePicker.Root />",
              `  <Field.Error match>${t.past}</Field.Error>`,
              "</Field.Root>",
              "<Field.Root disabled>",
              `  <Field.Label>${t.disabled}</Field.Label>`,
              "  <DatePicker.Root />",
              "</Field.Root>",
              "<Field.Root>",
              `  <Field.Label>${t.readOnly}</Field.Label>`,
              "  <DatePicker.Root readOnly defaultValue={new Date(2026, 11, 9)} />",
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
        <DatePicker.Root
          aria-label={TEXT[lang].label}
          clearable
          defaultValue={DATE}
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
        id: "Membungkus Trigger dan Clear; menyimpan nilai.",
        en: "Wraps the Trigger and Clear; holds the value.",
      },
    },
    {
      name: "Trigger",
      selector: ".ow-date-picker__trigger",
      note: {
        id: "Combobox yang membuka popup; inilah control milik Field.",
        en: "A combobox that opens the popup; it is the Field's control.",
      },
    },
    {
      name: "Value",
      selector: ".ow-date-picker__value",
      note: { id: "Tanggal atau placeholder.", en: "The date or the placeholder." },
    },
    {
      name: "Clear",
      selector: ".ow-date-picker__clear",
      note: { id: "Mengosongkan kolom.", en: "Empties the field." },
    },
  ],
});

export default function DatePickerPage(props: ExamplePageProps) {
  return <ComponentPage {...props} definition={datePickerDefinition} />;
}
