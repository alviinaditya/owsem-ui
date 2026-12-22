"use client";

import { Calendar, type CalendarSize, type DateRange } from "owsem-ui/base";
import { useState } from "react";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile, importPath } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";

const TEXT = {
  id: {
    locale: "id-ID",
    previousMonth: "Bulan sebelumnya",
    nextMonth: "Bulan berikutnya",
    startSelected: "dipilih sebagai awal. Pilih tanggal akhir.",
    rangeSelected: "Dipilih",
    sales: "ada penjualan",
    sm: "Kecil",
    md: "Sedang",
    lg: "Besar",
    chosen: "Dipilih",
    none: "Belum ada tanggal",
  },
  en: {
    locale: "en-US",
    previousMonth: "Previous month",
    nextMonth: "Next month",
    startSelected: "selected. Choose the end date.",
    rangeSelected: "Selected",
    sales: "has sales",
    sm: "Small",
    md: "Medium",
    lg: "Large",
    chosen: "Chosen",
    none: "No date chosen",
  },
} satisfies Record<Lang, Record<string, string>>;

// id-ID and en-US start the week on Sunday, en-GB on Monday.
const LOCALES = ["id-ID", "en-US", "en-GB"];
const SIZES: readonly CalendarSize[] = ["sm", "md", "lg"];
const MONTH = new Date(2026, 11, 1);
const DATE = new Date(2026, 11, 9);
const RANGE: DateRange = { start: new Date(2026, 11, 7), end: new Date(2026, 11, 18) };
// Days with sales, in the demo's month.
const SALES = new Set([1, 2, 4, 7, 8, 11, 14, 15, 17, 21]);

const labelsFor = (lang: Lang) => {
  const t = TEXT[lang];
  return {
    previousMonth: t.previousMonth,
    nextMonth: t.nextMonth,
    startSelected: (start: string) => `${start} ${t.startSelected}`,
    rangeSelected: (range: string) => `${t.rangeSelected} ${range}`,
  };
};

/** The labels as the code writes them, for a calendar in the page's language. */
const labelLines = (lang: Lang) =>
  lang === "id"
    ? [`    previousMonth: "${TEXT.id.previousMonth}",`, `    nextMonth: "${TEXT.id.nextMonth}",`]
    : [];

const localeProps = (lang: Lang) =>
  lang === "id" ? ['  locale="id-ID"', "  labels={{", ...labelLines(lang), "  }}"] : [];

const calendarImport = (setup: Parameters<typeof importPath>[0], names = "Calendar") =>
  `import { ${names} } from "${importPath(setup, "calendar")}";`;

function Default({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [date, setDate] = useState<Date | null>(null);
  return (
    <div className="demo-calendar">
      <Calendar.Root
        value={date}
        onValueChange={setDate}
        locale={t.locale}
        labels={labelsFor(lang)}
      />
      <output className="demo-calendar-out">
        {date ? date.toLocaleDateString(t.locale, { dateStyle: "long" }) : t.none}
      </output>
    </div>
  );
}

function Range({ lang }: { lang: Lang }) {
  return (
    <Calendar.Root
      mode="range"
      defaultValue={RANGE}
      locale={TEXT[lang].locale}
      labels={labelsFor(lang)}
    />
  );
}

function TwoMonths({ lang }: { lang: Lang }) {
  return (
    <div className="demo-calendar-wide">
      <Calendar.Root
        mode="range"
        numberOfMonths={2}
        defaultValue={RANGE}
        locale={TEXT[lang].locale}
        labels={labelsFor(lang)}
      />
    </div>
  );
}

const weekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;

function MinMax({ lang }: { lang: Lang }) {
  return (
    <Calendar.Root
      defaultMonth={MONTH}
      min={new Date(2026, 11, 3)}
      max={new Date(2027, 0, 15)}
      isDateDisabled={weekend}
      locale={TEXT[lang].locale}
      labels={labelsFor(lang)}
    />
  );
}

function CustomDay({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const sold = (date: Date) => date.getMonth() === MONTH.getMonth() && SALES.has(date.getDate());
  return (
    <Calendar.Root
      defaultMonth={MONTH}
      locale={t.locale}
      renderDay={(day) => (
        <>
          {day.text}
          {sold(day.date) ? <span aria-hidden="true" className="demo-calendar-dot" /> : null}
        </>
      )}
      labels={{
        ...labelsFor(lang),
        day: (date, formatted) => (sold(date) ? `${formatted}, ${t.sales}` : formatted),
      }}
    />
  );
}

function Locales({ lang }: { lang: Lang }) {
  return (
    <div className="demo-calendar-pair">
      {LOCALES.map((locale) => (
        <figure key={locale}>
          <figcaption>{locale}</figcaption>
          <Calendar.Root size="sm" defaultMonth={MONTH} locale={locale} labels={labelsFor(lang)} />
        </figure>
      ))}
    </div>
  );
}

function Sizes({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-calendar-pair">
      {SIZES.map((size) => (
        <figure key={size}>
          <figcaption>{t[size]}</figcaption>
          <Calendar.Root
            size={size}
            defaultValue={DATE}
            locale={t.locale}
            labels={labelsFor(lang)}
          />
        </figure>
      ))}
    </div>
  );
}

export const calendarDefinition = defineComponent({
  item: "calendar",
  imports: ["Calendar"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Satu tanggal: tekan hari, atau pakai panah, Home, End, dan PageUp.",
        en: "One date: press a day, or use the arrows, Home, End, and PageUp.",
      },
      uses: ["Calendar"],
      demo: (lang) => <Default lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "PickDay",
          ['import { useState } from "react";', calendarImport(setup)],
          [
            "<Calendar.Root",
            "  value={date}",
            "  onValueChange={setDate}",
            ...localeProps(lang),
            "/>",
          ],
          ["  const [date, setDate] = useState<Date | null>(null);"],
        ),
      ],
    },
    {
      id: "range",
      title: { id: "Rentang", en: "Range" },
      description: {
        id: "Klik pertama menentukan awal, klik kedua akhir; yang lebih awal selalu jadi awal.",
        en: "The first press sets the start, the second the end; the earlier day is always the start.",
      },
      uses: ["Calendar"],
      demo: (lang) => <Range lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "PickRange",
          [calendarImport(setup)],
          [
            "<Calendar.Root",
            '  mode="range"',
            "  defaultValue={{ start: new Date(2026, 11, 7), end: new Date(2026, 11, 18) }}",
            ...localeProps(lang),
            "/>",
          ],
        ),
      ],
    },
    {
      id: "two-months",
      title: { id: "Dua bulan", en: "Two months" },
      description: {
        id: "Dua bulan bersebelahan, menumpuk bila tempatnya sempit.",
        en: "Two months side by side, stacked where there is no room.",
      },
      uses: ["Calendar"],
      demo: (lang) => <TwoMonths lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "PickAcrossMonths",
          [calendarImport(setup)],
          ["<Calendar.Root", '  mode="range"', "  numberOfMonths={2}", ...localeProps(lang), "/>"],
        ),
      ],
    },
    {
      id: "min-max-disabled",
      title: { id: "Batas", en: "Limits" },
      description: {
        id: "min, max, dan isDateDisabled: hari yang tidak bisa dipilih tetap bisa difokuskan.",
        en: "min, max, and isDateDisabled: a day that cannot be chosen can still be focused.",
      },
      uses: ["Calendar"],
      demo: (lang) => <MinMax lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "PickWorkday",
          [calendarImport(setup)],
          [
            "<Calendar.Root",
            "  min={new Date(2026, 11, 3)}",
            "  max={new Date(2027, 0, 15)}",
            "  // Weekends off.",
            "  isDateDisabled={(date) => date.getDay() === 0 || date.getDay() === 6}",
            ...localeProps(lang),
            "/>",
          ],
        ),
      ],
    },
    {
      id: "custom-day",
      title: { id: "Isi hari", en: "Custom day" },
      description: {
        id: "renderDay menambahkan titik pada hari dengan penjualan; labels.day menyebutkannya untuk pembaca layar.",
        en: "renderDay adds a dot to days with sales; labels.day says so to screen readers.",
      },
      uses: ["Calendar"],
      demo: (lang) => <CustomDay lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "SalesCalendar",
          [calendarImport(setup)],
          [
            "<Calendar.Root",
            ...(lang === "id" ? ['  locale="id-ID"'] : []),
            "  renderDay={(day) => (",
            "    <>",
            "      {day.text}",
            '      {sold(day.date) ? <span aria-hidden="true" className="dot" /> : null}',
            "    </>",
            "  )}",
            "  labels={{",
            ...labelLines(lang),
            "    day: (date, formatted) =>",
            `      sold(date) ? \`\${formatted}, ${TEXT[lang].sales}\` : formatted,`,
            "  }}",
            "/>",
          ],
          [],
          [
            "// From your sales data.",
            "const sold = (date: Date) => [1, 2, 4, 7, 8].includes(date.getDate());",
          ],
        ),
        {
          name: "sales-calendar.css",
          code: ".dot {\n  inline-size: 4px;\n  block-size: 4px;\n  border-radius: 50%;\n  background: currentColor;\n}\n",
        },
      ],
    },
    {
      id: "locale",
      title: { id: "Locale", en: "Locale" },
      description: {
        id: "Nama bulan, nama hari, dan hari pertama minggu mengikuti locale.",
        en: "Month names, weekday names, and the week's first day follow the locale.",
      },
      uses: ["Calendar"],
      demo: (lang) => <Locales lang={lang} />,
      code: (setup) => [
        exampleFile(
          "LocaleCalendars",
          [calendarImport(setup)],
          [
            ...LOCALES.map((locale) => `<Calendar.Root locale="${locale}" />`),
            '<Calendar.Root locale="id-ID" weekStartsOn={1} />',
          ],
        ),
      ],
    },
    {
      id: "sizes",
      title: { id: "Ukuran", en: "Sizes" },
      description: {
        id: "Hari berukuran 32, 40, atau 48px.",
        en: "Days are 32, 40, or 48px.",
      },
      uses: ["Calendar"],
      demo: (lang) => <Sizes lang={lang} />,
      code: (setup) => [
        exampleFile(
          "CalendarSizes",
          [calendarImport(setup)],
          SIZES.map((size) => `<Calendar.Root size="${size}" />`),
        ),
      ],
    },
  ],
  anatomy: {
    specimen: (lang) => (
      <Calendar.Root defaultValue={DATE} locale={TEXT[lang].locale} labels={labelsFor(lang)} />
    ),
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-calendar",
      note: {
        id: "Menggambar tombol bulan dan bulannya bila tanpa children.",
        en: "Draws the month buttons and the month without children.",
      },
    },
    {
      name: "Previous",
      selector: ".ow-calendar__previous",
      note: { id: "Tombol ghost ke bulan sebelumnya.", en: "A ghost button to the month before." },
    },
    {
      name: "Next",
      selector: ".ow-calendar__next",
      note: { id: "Tombol ghost ke bulan berikutnya.", en: "A ghost button to the month after." },
    },
    {
      name: "Title",
      selector: ".ow-calendar__title",
      note: {
        id: "Bulan dan tahun; menamai grid dan diumumkan saat berganti.",
        en: "The month and year; it names the grid and is announced when it changes.",
      },
    },
    {
      name: "Grid",
      selector: ".ow-calendar__grid",
      note: {
        id: "role=grid: nama hari dan enam minggu.",
        en: "role=grid: the weekday names and six weeks.",
      },
    },
    {
      name: "Day",
      selector: ".ow-calendar__day",
      note: {
        id: "Tombol bulat; keadaannya ada di atribut data.",
        en: "A round button; its state is in data attributes.",
      },
    },
  ],
});

export default function CalendarPage(props: ExamplePageProps) {
  return <ComponentPage {...props} definition={calendarDefinition} />;
}
