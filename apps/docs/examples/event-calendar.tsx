"use client";

import { Avatar, Button, ToggleGroup } from "owsem-ui/base";
import {
  EventCalendar,
  type EventCalendarEvent,
  type EventCalendarLabels,
  type EventCalendarMove,
  type EventCalendarView,
} from "owsem-ui/owsem";
import { type CSSProperties, type ReactElement, useState } from "react";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile, importPath } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";
import { isDefaultSetup, type TokenSetup } from "@/lib/token-setup";

// The sample month: a small team that builds a bookshop's app. A fixed day, so a page built today
// reads the same tomorrow.
const TODAY = new Date(2026, 11, 16);
const day = (date: number, hour = 0, minute = 0) => new Date(2026, 11, date, hour, minute);

type EpicId = "catalog" | "checkout" | "delivery" | "reviews";
type Priority = "urgent" | "high" | "medium" | "low";

// The epics' colors are the app's: any CSS color tints a chip.
const EPICS: Record<EpicId, string> = {
  catalog: "oklch(0.62 0.17 255)",
  checkout: "oklch(0.68 0.14 75)",
  delivery: "oklch(0.64 0.13 160)",
  reviews: "oklch(0.62 0.17 340)",
};

const PEOPLE = {
  NR: { name: "Nadia Rahmi", hue: 255 },
  BW: { name: "Bayu Wibisono", hue: 75 },
  CT: { name: "Citra Tanjung", hue: 160 },
  GS: { name: "Galih Saputra", hue: 340 },
} as const;
type Person = keyof typeof PEOPLE;

interface Item extends EventCalendarEvent {
  title: string;
  /** A task's ticket, epic, priority and assignee; a meeting has none. */
  ticket?: string;
  epic?: EpicId;
  priority?: Priority;
  person?: Person;
  done?: boolean;
}

const TEXT = {
  id: {
    locale: "id-ID",
    name: "Kalender tim",
    meetings: "Rapat",
    legend: "Tampilkan",
    done: "selesai",
    moved: "Terakhir dipindah:",
    nothing: "Seret tugas ke hari lain untuk mengubah tenggatnya.",
    epics: {
      catalog: "Katalog",
      checkout: "Pembayaran",
      delivery: "Pengiriman",
      reviews: "Ulasan",
    },
    priority: { urgent: "genting", high: "tinggi", medium: "sedang", low: "rendah" },
    plain: "Rilis",
    release: "Jadwal rilis",
    week: "Jadwal minggu ini",
    previousWeek: "Minggu sebelumnya",
    nextWeek: "Minggu berikutnya",
    showing: "Menampilkan",
    today: "Hari ini",
    start: "Minggu mulai",
    locales: "Ikut bahasa",
    monday: "Senin",
    readOnly: "Jadwal yang hanya bisa dibaca",
    titles: {
      search: "Pencarian judul",
      covers: "Sampul buku buram",
      isbn: "Impor daftar ISBN",
      cart: "Keranjang tersimpan",
      qris: "Bayar dengan QRIS",
      voucher: "Kode potongan",
      tracking: "Lacak paket",
      rates: "Tarif kurir",
      stars: "Bintang dan ulasan",
      report: "Laporkan ulasan",
      planning: "Rencana sprint",
      demo: "Demo ke pemilik toko",
      retro: "Retro",
      design: "Ulas desain",
      standup: "Cek harian",
      beta: "Versi beta",
      launch: "Rilis toko",
      stock: "Stok opname",
      campaign: "Promo akhir tahun",
    },
  },
  en: {
    locale: "en-US",
    name: "Team calendar",
    meetings: "Meetings",
    legend: "Show",
    done: "done",
    moved: "Last moved:",
    nothing: "Drag a task to another day to change when it is due.",
    epics: { catalog: "Catalog", checkout: "Checkout", delivery: "Delivery", reviews: "Reviews" },
    priority: { urgent: "urgent", high: "high", medium: "medium", low: "low" },
    plain: "Releases",
    release: "Release schedule",
    week: "This week",
    previousWeek: "Previous week",
    nextWeek: "Next week",
    showing: "Showing",
    today: "Today",
    start: "Weeks start",
    locales: "With the locale",
    monday: "Monday",
    readOnly: "A read-only schedule",
    titles: {
      search: "Search by title",
      covers: "Blurry book covers",
      isbn: "Import an ISBN list",
      cart: "Saved cart",
      qris: "Pay by QR code",
      voucher: "Voucher codes",
      tracking: "Parcel tracking",
      rates: "Courier rates",
      stars: "Stars and reviews",
      report: "Report a review",
      planning: "Sprint planning",
      demo: "Demo for the shop",
      retro: "Retro",
      design: "Design review",
      standup: "Stand-up",
      beta: "Beta build",
      launch: "Shop launch",
      stock: "Stock count",
      campaign: "Year-end sale",
    },
  },
} satisfies Record<Lang, unknown>;

type TitleId = keyof (typeof TEXT)["en"]["titles"];

const LABELS: Record<Lang, EventCalendarLabels | undefined> = {
  en: undefined,
  id: {
    calendar: "Kalender",
    today: "Hari ini",
    previousMonth: "Bulan sebelumnya",
    previousWeek: "Minggu sebelumnya",
    nextMonth: "Bulan berikutnya",
    nextWeek: "Minggu berikutnya",
    month: "Bulan",
    week: "Minggu",
    views: "Tampilan",
    more: (n) => `+${n} lagi`,
    moreLabel: (n, on) => `${n} lagi pada ${on}`,
    dayLabel: (on, n) => (n ? `${on}, ${n} acara` : on),
    instructions:
      "Tekan Spasi atau Enter untuk mengangkat acara. Pakai panah untuk memindahkannya sehari atau seminggu, Spasi atau Enter untuk meletakkannya, Escape untuk mengembalikannya.",
    eventRole: "acara yang bisa dipindah",
    picked: (event, on) => `${event} diangkat. ${on}.`,
    dropped: (event, on) => `${event} dipindah ke ${on}.`,
    cancelled: (event) => `${event} dikembalikan.`,
    close: "Tutup",
  },
};

// id, day, title, epic, priority, person, done
type Row = [string, number, TitleId, EpicId, Priority, Person, boolean?];
const TASKS: Row[] = [
  ["12", 1, "isbn", "catalog", "medium", "NR", true],
  ["14", 3, "rates", "delivery", "low", "CT", true],
  ["17", 8, "cart", "checkout", "medium", "BW", true],
  ["21", 9, "search", "catalog", "high", "NR"],
  ["22", 9, "qris", "checkout", "urgent", "BW"],
  ["23", 9, "stars", "reviews", "low", "GS"],
  ["26", 15, "covers", "catalog", "medium", "GS"],
  ["28", 17, "tracking", "delivery", "high", "CT"],
  ["31", 22, "voucher", "checkout", "medium", "BW"],
  ["33", 29, "report", "reviews", "low", "GS"],
];

// id, day, hour, minute, title
const MEETINGS: [string, number, number, number, TitleId][] = [
  ["m1", 2, 9, 30, "planning"],
  ["m2", 9, 10, 0, "design"],
  ["m3", 16, 9, 30, "planning"],
  ["m4", 16, 9, 0, "standup"],
  ["m5", 18, 14, 0, "demo"],
  ["m6", 30, 16, 30, "retro"],
];

function sample(lang: Lang): Item[] {
  const t = TEXT[lang].titles;
  return [
    ...TASKS.map(([n, on, title, epic, priority, person, done]) => ({
      id: n,
      date: day(on),
      allDay: true,
      title: t[title],
      ticket: `PUS-${n}`,
      epic,
      priority,
      person,
      done: !!done,
    })),
    ...MEETINGS.map(([id, on, hour, minute, title]) => ({
      id,
      date: day(on, hour, minute),
      title: t[title],
    })),
  ];
}

const label = (lang: Lang) => (event: Item) =>
  event.ticket
    ? `${event.ticket} ${event.title}, ${TEXT[lang].priority[event.priority as Priority]}${event.done ? `, ${TEXT[lang].done}` : ""}`
    : event.title;

const tone = (event: Item) => (event.epic ? EPICS[event.epic] : undefined);

// One bar for low, two for medium, three for high, and a mark for urgent.
function PriorityMark({ priority }: { priority: Priority }) {
  if (priority === "urgent") {
    return (
      <svg className="demo-planner-priority" data-urgent="" viewBox="0 0 12 12" aria-hidden="true">
        <rect width="12" height="12" rx="3" />
        <path d="M6 2.8v3.8M6 8.6v.6" />
      </svg>
    );
  }
  const bars = { low: 1, medium: 2, high: 3 }[priority];
  return (
    <svg className="demo-planner-priority" viewBox="0 0 12 12" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={i * 4.5}
          y={8 - i * 3}
          width="3"
          height={4 + i * 3}
          rx="1"
          opacity={i < bars ? 1 : 0.25}
        />
      ))}
    </svg>
  );
}

function Chip({ event, lang }: { event: Item; lang: Lang }) {
  if (!event.ticket) {
    return (
      <>
        <span className="demo-planner-time">
          {new Intl.DateTimeFormat(TEXT[lang].locale, {
            hour: "2-digit",
            minute: "2-digit",
          }).format(event.date)}
        </span>
        <span className="demo-planner-title">{event.title}</span>
      </>
    );
  }
  const person = PEOPLE[event.person as Person];
  return (
    <>
      {event.done ? (
        <svg className="demo-planner-check" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2 6.5 4.8 9 10 3.5" />
        </svg>
      ) : (
        <PriorityMark priority={event.priority as Priority} />
      )}
      <span className="demo-planner-title" data-done={event.done ? "" : undefined}>
        {event.title}
      </span>
      <Avatar.Root
        className="demo-planner-person"
        style={{ "--demo-hue": person.hue } as CSSProperties}
      >
        <Avatar.Fallback>{event.person}</Avatar.Fallback>
      </Avatar.Root>
    </>
  );
}

/** Events that stay where they are dropped. */
function useEvents(initial: () => Item[]) {
  const [events, setEvents] = useState(initial);
  const [moved, setMoved] = useState<EventCalendarMove | null>(null);
  const move = (next: EventCalendarMove) => {
    setMoved(next);
    setEvents((now) =>
      now.map((event) => (event.id === next.id ? { ...event, date: next.to } : event)),
    );
  };
  return { events, moved, move };
}

const SHOWN = ["catalog", "checkout", "delivery", "reviews", "meetings"];

function Planner({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const { events, moved, move } = useEvents(() => sample(lang));
  const [shown, setShown] = useState<string[]>(SHOWN);
  const last = events.find((event) => event.id === moved?.id);
  return (
    <div className="demo-planner">
      <EventCalendar.Root
        events={events.filter((event) => shown.includes(event.epic ?? "meetings"))}
        getLabel={label(lang)}
        getTone={tone}
        renderEvent={(event) => <Chip event={event} lang={lang} />}
        onEventMove={move}
        today={TODAY}
        locale={t.locale}
        labels={LABELS[lang]}
        aria-label={t.name}
      >
        <EventCalendar.Header>
          <EventCalendar.Today />
          <EventCalendar.Previous />
          <EventCalendar.Next />
          <EventCalendar.Title />
          <ToggleGroup.Root
            multiple
            size="sm"
            className="demo-planner-legend"
            aria-label={t.legend}
            value={shown}
            onValueChange={setShown}
          >
            {SHOWN.map((key) => (
              <ToggleGroup.Item
                key={key}
                value={key}
                style={
                  { "--demo-tone": EPICS[key as EpicId] ?? "var(--ow-muted)" } as CSSProperties
                }
              >
                <span className="demo-planner-dot" aria-hidden="true" />
                {key === "meetings" ? t.meetings : t.epics[key as EpicId]}
              </ToggleGroup.Item>
            ))}
          </ToggleGroup.Root>
          <EventCalendar.Views />
        </EventCalendar.Header>
        <EventCalendar.Grid />
      </EventCalendar.Root>
      <p className="demo-planner-moved">
        {last && moved ? (
          <>
            {t.moved}{" "}
            <strong>
              {last.ticket ? `${last.ticket} · ` : ""}
              {last.title}
            </strong>{" "}
            →{" "}
            {new Intl.DateTimeFormat(t.locale, {
              weekday: "long",
              day: "numeric",
              month: "long",
            }).format(moved.to)}
          </>
        ) : (
          t.nothing
        )}
      </p>
    </div>
  );
}

const releases = (lang: Lang): Item[] => {
  const t = TEXT[lang].titles;
  return [
    { id: "beta", date: day(4), allDay: true, title: t.beta },
    { id: "stock", date: day(11), allDay: true, title: t.stock },
    { id: "campaign", date: day(21), allDay: true, title: t.campaign },
    { id: "launch", date: day(28), allDay: true, title: t.launch },
  ];
};

function Plain({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const { events, move } = useEvents(() => releases(lang));
  return (
    <div className="demo-planner">
      <EventCalendar.Root
        events={events}
        getLabel={(event) => event.title}
        onEventMove={move}
        today={TODAY}
        locale={t.locale}
        labels={LABELS[lang]}
        aria-label={t.release}
      />
    </div>
  );
}

function Week({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const { events, move } = useEvents(() => sample(lang));
  return (
    <div className="demo-planner">
      <EventCalendar.Root
        events={events}
        getLabel={label(lang)}
        getTone={tone}
        renderEvent={(event) => <Chip event={event} lang={lang} />}
        onEventMove={move}
        defaultView="week"
        today={TODAY}
        locale={t.locale}
        labels={LABELS[lang]}
        aria-label={t.week}
      />
    </div>
  );
}

function Controlled({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [date, setDate] = useState(TODAY);
  const [view, setView] = useState<EventCalendarView>("month");
  const shift = (by: number) =>
    setDate(new Date(date.getFullYear(), date.getMonth(), date.getDate() + 7 * by));
  return (
    <div className="demo-planner">
      <div className="demo-planner-bar">
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            setView("week");
            shift(-1);
          }}
        >
          {t.previousWeek}
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            setView("week");
            shift(1);
          }}
        >
          {t.nextWeek}
        </Button>
        <output>
          {t.showing}:{" "}
          {new Intl.DateTimeFormat(t.locale, { day: "numeric", month: "long" }).format(date)}
        </output>
      </div>
      <EventCalendar.Root
        events={releases(lang)}
        getLabel={(event) => event.title}
        date={date}
        onDateChange={setDate}
        view={view}
        onViewChange={setView}
        today={TODAY}
        locale={t.locale}
        labels={LABELS[lang]}
        aria-label={t.release}
      />
    </div>
  );
}

function FullDay({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const { events, move } = useEvents(() => sample(lang));
  return (
    <div className="demo-planner">
      <EventCalendar.Root
        events={events}
        getLabel={label(lang)}
        getTone={tone}
        renderEvent={(event) => <Chip event={event} lang={lang} />}
        onEventMove={move}
        maxPerDay={2}
        today={TODAY}
        locale={t.locale}
        labels={LABELS[lang]}
        aria-label={t.name}
      />
    </div>
  );
}

function WeekStart({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [start, setStart] = useState("monday");
  return (
    <div className="demo-planner">
      <ToggleGroup.Root
        size="sm"
        aria-label={t.start}
        value={[start]}
        onValueChange={([next]) => next && setStart(next)}
      >
        <ToggleGroup.Item value="monday">{t.monday}</ToggleGroup.Item>
        <ToggleGroup.Item value="locale">{t.locales}</ToggleGroup.Item>
      </ToggleGroup.Root>
      <EventCalendar.Root
        events={releases(lang)}
        getLabel={(event) => event.title}
        weekStartsOn={start === "monday" ? 1 : undefined}
        today={TODAY}
        locale={t.locale}
        labels={LABELS[lang]}
        aria-label={t.release}
      />
    </div>
  );
}

function ReadOnly({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-planner">
      <EventCalendar.Root
        events={sample(lang)}
        getLabel={label(lang)}
        getTone={tone}
        renderEvent={(event) => <Chip event={event} lang={lang} />}
        today={TODAY}
        locale={t.locale}
        labels={LABELS[lang]}
        aria-label={t.readOnly}
      />
    </div>
  );
}

// What the Code drawer writes.

const calendarImport = (setup: TokenSetup, names = "EventCalendar, type EventCalendarEvent") =>
  `import { ${names} } from "${isDefaultSetup(setup) ? "owsem-ui/owsem" : importPath(setup, "event-calendar")}";`;
const baseImport = (setup: TokenSetup, item: string, names: string) =>
  `import { ${names} } from "${importPath(setup, item)}";`;

const localeProps = (lang: Lang) =>
  lang === "id" ? [`  locale="id-ID"`, "  labels={labels}"] : [];

const labelsCode = (lang: Lang): string[] =>
  lang === "id"
    ? [
        "const labels = {",
        `  today: "Hari ini",`,
        `  previousMonth: "Bulan sebelumnya",`,
        `  nextMonth: "Bulan berikutnya",`,
        `  month: "Bulan",`,
        `  week: "Minggu",`,
        "  more: (n: number) => `+${n} lagi`,",
        "};",
        "",
      ]
    : [];

const releasesCode = (lang: Lang) => [
  "interface Item extends EventCalendarEvent {",
  "  title: string;",
  "}",
  "",
  ...labelsCode(lang),
  "// Sample data. Yours comes from your schedule.",
  "const releases: Item[] = [",
  ...releases(lang).map(
    (item) =>
      `  { id: "${item.id}", date: new Date(2026, 11, ${item.date.getDate()}), allDay: true, title: "${item.title}" },`,
  ),
  "];",
];

const teamCode = (lang: Lang) => {
  const items = sample(lang);
  const pick = ["12", "21", "22", "28"];
  return [
    "interface Item extends EventCalendarEvent {",
    "  title: string;",
    "  ticket?: string;",
    "  color?: string;",
    "}",
    "",
    ...labelsCode(lang),
    "// Sample data: tasks are all day; a meeting has a time.",
    "const team: Item[] = [",
    ...items
      .filter((item) => pick.includes(item.id))
      .map(
        (item) =>
          `  { id: "${item.id}", date: new Date(2026, 11, ${item.date.getDate()}), allDay: true, ticket: "${item.ticket}", title: "${item.title}", color: "${tone(item)}" },`,
      ),
    `  { id: "m3", date: new Date(2026, 11, 16, 9, 30), title: "${TEXT[lang].titles.planning}" },`,
    "];",
  ];
};

const MOVE = [
  "  const move = ({ id, to }: EventCalendarMove) =>",
  "    setEvents((now) => now.map((e) => (e.id === id ? { ...e, date: to } : e)));",
];

const moveImports = (setup: TokenSetup) => [
  'import { useState } from "react";',
  calendarImport(setup, "EventCalendar, type EventCalendarEvent, type EventCalendarMove"),
];

const boardRoot = (lang: Lang, extra: string[] = []) => [
  "<EventCalendar.Root",
  "  events={events}",
  "  getLabel={(e) => (e.ticket ? `${e.ticket} ${e.title}` : e.title)}",
  "  getTone={(e) => e.color}",
  "  onEventMove={move}",
  ...extra,
  ...localeProps(lang),
  `  aria-label="${TEXT[lang].name}"`,
];

export const eventCalendarDefinition = defineComponent({
  item: "event-calendar",
  imports: ["EventCalendar"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Kalender tim: tugas berwarna menurut epik dan rapat dengan jamnya. Seret tugas untuk mengubah tenggatnya, atau saring lewat legenda.",
        en: "A team calendar: tasks tinted by their epic, and meetings with their time. Drag a task to change when it is due, or filter with the legend.",
      },
      uses: [
        "EventCalendar",
        "EventCalendar.Header",
        "EventCalendar.Grid",
        "ToggleGroup",
        "Avatar",
      ],
      demo: (lang) => <Planner lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "TeamCalendar",
          [...moveImports(setup)],
          [
            ...boardRoot(lang),
            "  renderEvent={(e) => (",
            "    <>",
            "      {e.ticket && <strong>{e.ticket}</strong>}",
            "      <span>{e.title}</span>",
            "    </>",
            "  )}",
            ">",
            "  <EventCalendar.Header>",
            "    <EventCalendar.Today />",
            "    <EventCalendar.Previous />",
            "    <EventCalendar.Next />",
            "    <EventCalendar.Title />",
            "    {/* your own controls: a legend of Toggle Group items filters `events` */}",
            "    <EventCalendar.Views />",
            "  </EventCalendar.Header>",
            "  <EventCalendar.Grid />",
            "</EventCalendar.Root>",
          ],
          ["  const [events, setEvents] = useState(team);", ...MOVE],
          teamCode(lang),
        ),
      ],
    },
    {
      id: "plain-titles",
      title: { id: "Judul saja", en: "Plain titles" },
      description: {
        id: "Cukup events dan getLabel: tanpa renderEvent, sebuah chip menampilkan labelnya.",
        en: "Events and getLabel are enough: without renderEvent, a chip shows its label.",
      },
      uses: ["EventCalendar"],
      demo: (lang) => <Plain lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "Releases",
          moveImports(setup),
          [
            "<EventCalendar.Root",
            "  events={events}",
            "  getLabel={(e) => e.title}",
            "  onEventMove={move}",
            ...localeProps(lang),
            `  aria-label="${TEXT[lang].release}"`,
            "/>",
          ],
          ["  const [events, setEvents] = useState(releases);", ...MOVE],
          releasesCode(lang),
        ),
      ],
    },
    {
      id: "week",
      title: { id: "Minggu", en: "Week view" },
      description: {
        id: 'defaultView="week" membuka satu minggu setinggi kalender; semua acara tampil dan hari yang panjang bisa digulir.',
        en: 'defaultView="week" opens one week to fill the calendar; every event is listed and a long day scrolls.',
      },
      uses: ["EventCalendar"],
      demo: (lang) => <Week lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "WeekCalendar",
          moveImports(setup),
          [...boardRoot(lang, [`  defaultView="week"`]), "/>"],
          ["  const [events, setEvents] = useState(team);", ...MOVE],
          teamCode(lang),
        ),
      ],
    },
    {
      id: "controlled",
      title: { id: "Terkendali", en: "Controlled" },
      description: {
        id: "date dan view dipegang aplikasi, jadi tombol di luar kalender bisa memindahkannya.",
        en: "The app holds date and view, so buttons outside the calendar can move it.",
      },
      uses: ["EventCalendar", "Button"],
      demo: (lang) => <Controlled lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "ControlledCalendar",
          [
            'import { useState } from "react";',
            baseImport(setup, "button", "Button"),
            calendarImport(setup, "EventCalendar, type EventCalendarEvent, type EventCalendarView"),
          ],
          [
            "<Button",
            "  onClick={() => {",
            `    setView("week");`,
            "    setDate(new Date(date.getFullYear(), date.getMonth(), date.getDate() + 7));",
            "  }}",
            ">",
            `  ${TEXT[lang].nextWeek}`,
            "</Button>",
            "<EventCalendar.Root",
            "  events={releases}",
            "  getLabel={(e) => e.title}",
            "  date={date}",
            "  onDateChange={setDate}",
            "  view={view}",
            "  onViewChange={setView}",
            ...localeProps(lang),
            `  aria-label="${TEXT[lang].release}"`,
            "/>",
          ],
          [
            "  const [date, setDate] = useState(new Date(2026, 11, 16));",
            `  const [view, setView] = useState<EventCalendarView>("month");`,
          ],
          releasesCode(lang),
        ),
      ],
    },
    {
      id: "full-day",
      title: { id: "Hari penuh", en: "A full day" },
      description: {
        id: 'maxPerDay membatasi chip per hari; "+N lagi" menuang daftar hari itu, dan acaranya bisa diseret dari sana.',
        en: 'maxPerDay caps the chips in a day; "+N more" pours out the day\'s list, and its events drag from there too.',
      },
      uses: ["EventCalendar"],
      demo: (lang) => <FullDay lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "BusyCalendar",
          moveImports(setup),
          [...boardRoot(lang, ["  maxPerDay={2}"]), "/>"],
          ["  const [events, setEvents] = useState(team);", ...MOVE],
          teamCode(lang),
        ),
      ],
    },
    {
      id: "week-starts-on",
      title: { id: "Awal minggu", en: "First day of the week" },
      description: {
        id: "Minggu mulai pada hari yang biasa di locale, kecuali weekStartsOn memilih lain (1 untuk Senin).",
        en: "Weeks start on the locale's first day unless weekStartsOn says otherwise (1 for Monday).",
      },
      uses: ["EventCalendar", "ToggleGroup"],
      demo: (lang) => <WeekStart lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "MondayCalendar",
          [calendarImport(setup)],
          [
            "<EventCalendar.Root",
            "  events={releases}",
            "  getLabel={(e) => e.title}",
            "  weekStartsOn={1}",
            ...localeProps(lang),
            `  aria-label="${TEXT[lang].release}"`,
            "/>",
          ],
          [],
          releasesCode(lang),
        ),
      ],
    },
    {
      id: "read-only",
      title: { id: "Hanya baca", en: "Read only" },
      description: {
        id: "Tanpa onEventMove tidak ada yang bisa diseret, dan acara bukan lagi perhentian Tab.",
        en: "Without onEventMove nothing drags, and events are no longer tab stops.",
      },
      uses: ["EventCalendar"],
      demo: (lang) => <ReadOnly lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "Schedule",
          [calendarImport(setup)],
          [
            "<EventCalendar.Root",
            "  events={team}",
            "  getLabel={(e) => e.title}",
            "  getTone={(e) => e.color}",
            ...localeProps(lang),
            `  aria-label="${TEXT[lang].readOnly}"`,
            "/>",
          ],
          [],
          teamCode(lang),
        ),
      ],
    },
  ],
  anatomy: {
    specimen: (lang): ReactElement => (
      <div style={{ inlineSize: 560 }}>
        <EventCalendar.Root
          events={sample(lang)}
          getLabel={label(lang)}
          getTone={tone}
          renderEvent={(event) => <Chip event={event} lang={lang} />}
          onEventMove={() => {}}
          maxPerDay={1}
          today={TODAY}
          locale={TEXT[lang].locale}
          labels={LABELS[lang]}
          aria-label={TEXT[lang].name}
        />
      </div>
    ),
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-event-calendar",
      note: {
        id: "Region bernama yang memuat header, grid, dan pengumuman untuk pembaca layar.",
        en: "The named region that holds the header, the grid, and what is announced.",
      },
      tokens: { "--ow-fg": "color" },
    },
    {
      name: "Header",
      selector: ".ow-event-calendar__header",
      note: {
        id: "Today, Previous, Next, Title, dan Views; isi sendiri untuk menambah kontrol.",
        en: "Today, Previous, Next, Title, and Views; fill it yourself to add controls.",
      },
      tokens: {},
    },
    {
      name: "Title",
      selector: ".ow-event-calendar__title",
      note: {
        id: "Bulan atau hari-hari minggu itu, diumumkan saat berubah.",
        en: "The month, or the week's days, announced when it changes.",
      },
      tokens: {},
    },
    {
      name: "Views",
      selector: ".ow-event-calendar__views",
      note: {
        id: "Dua tombol Bulan dan Minggu dengan penanda yang merentang ke pilihan.",
        en: "Month and Week, with a marker that stretches to the chosen one.",
      },
      tokens: { "--ow-accent": "background-color", "--ow-raised-bg": "background-color" },
    },
    {
      name: "Grid",
      selector: ".ow-event-calendar__grid",
      note: {
        id: "Grid ARIA: baris nama hari, lalu satu baris per minggu.",
        en: "An ARIA grid: the weekday row, then a row for each week.",
      },
      tokens: { "--ow-line": "background-color" },
    },
    {
      name: "Event",
      selector: ".ow-event-calendar__event",
      note: {
        id: "Satu acara, diwarnai dengan tone-nya; isinya milik aplikasi.",
        en: "One event, tinted with its tone; what is in it is the app's.",
      },
      tokens: { "--ow-panel": "--_under" },
    },
    {
      name: "More",
      selector: ".ow-event-calendar__more",
      note: {
        id: '"+N lagi", yang membuka daftar hari itu di popover.',
        en: '"+N more", which opens the day\'s list in a popover.',
      },
      tokens: { "--ow-muted": "color" },
    },
  ],
});

export default function EventCalendarPage(props: ExamplePageProps) {
  return <ComponentPage definition={eventCalendarDefinition} {...props} />;
}
