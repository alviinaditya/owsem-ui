"use client";

import { Avatar, ToggleGroup } from "owsem-ui/base";
import { Gantt, type GanttChange, type GanttItem } from "owsem-ui/owsem";
import { type ReactNode, useState } from "react";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile, importPath, literal } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";
import { isDefaultSetup, type TokenSetup } from "@/lib/token-setup";

const TEXT = {
  id: {
    locale: "id-ID",
    roadmap: "Peta jalan produk",
    plan: "Rencana peluncuran",
    projects: { shop: "Toko web", courier: "Aplikasi kurir", office: "Kantor belakang" },
    tasks: {
      research: "Wawancara pembeli",
      checkout: "Desain ulang checkout",
      payments: "Sambungkan pembayaran",
      launch: "Toko diluncurkan",
      map: "Peta rute kurir",
      offline: "Mode luring",
      stock: "Sinkron stok",
      reports: "Laporan harian",
      handover: "Serah terima gudang",
    },
    labels: {
      items: "Tugas",
      timeline: "Linimasa",
      today: "Hari ini",
      weeks: "Minggu",
      months: "Bulan",
      scale: "Skala waktu",
      empty: "Belum ada tugas",
      milestone: "Milestone",
      days: (days: number) => `${days} hari`,
      progress: (done: number, days: number) => `${done} dari ${days} hari`,
      after: (names: string) => `setelah ${names}`,
      moved: (label: string, dates: string) => `${label}: ${dates}`,
      keys: "Panah Kiri dan Kanan menggeser satu hari, dengan Shift menggeser akhirnya, Home dan End menampilkan awal atau akhirnya.",
      start: "Mulai",
      end: "Selesai",
      group: "Grup",
      dependencies: "Setelah",
    },
    open: "Dibuka",
    subtasks: (done: number, all: number) => `${done}/${all}`,
    done: "Selesai",
    doing: "Dikerjakan",
    todo: "Belum mulai",
    nothing: "Belum ada tugas terjadwal",
    list: "Tanggal tugas",
    scale: "Skala waktu",
  },
  en: {
    locale: "en-US",
    roadmap: "Product roadmap",
    plan: "Launch plan",
    projects: { shop: "Web shop", courier: "Courier app", office: "Back office" },
    tasks: {
      research: "Shopper interviews",
      checkout: "Checkout redesign",
      payments: "Connect payments",
      launch: "Shop goes live",
      map: "Courier route map",
      offline: "Offline mode",
      stock: "Stock sync",
      reports: "Daily reports",
      handover: "Warehouse handover",
    },
    labels: {},
    open: "Opened",
    subtasks: (done: number, all: number) => `${done}/${all}`,
    done: "Done",
    doing: "In progress",
    todo: "Not started",
    nothing: "Nothing is scheduled yet",
    list: "Task dates",
    scale: "Time scale",
  },
} satisfies Record<Lang, unknown>;

// A fixed today, so the server and the browser draw the same chart.
const TODAY = new Date(2027, 0, 13);
const day = (date: number) => new Date(2027, 0, date);

type Key = keyof (typeof TEXT)["en"]["tasks"];
type Project = keyof (typeof TEXT)["en"]["projects"];

interface Task extends GanttItem {
  id: Key;
  group?: Project;
}

/** id, project, first and last day of January 2027 (past 31 is February), progress, after. */
const PLAN: [Key, Project, number, number, number | undefined, Key[]][] = [
  ["research", "shop", 4, 8, 1, []],
  ["checkout", "shop", 11, 19, 0.4, ["research"]],
  ["payments", "shop", 18, 27, 0, ["checkout"]],
  ["map", "courier", 6, 14, 0.7, []],
  ["offline", "courier", 15, 22, 0.1, ["map"]],
  ["stock", "office", 11, 15, 0.6, []],
  ["reports", "office", 20, 26, 0, ["stock"]],
];
const MILESTONES: [Key, Project, number, Key[]][] = [
  ["launch", "shop", 31, ["payments"]],
  ["handover", "office", 29, ["reports"]],
];

function tasks(lang: Lang): Task[] {
  const { tasks: title } = TEXT[lang];
  return [
    ...PLAN.map(([id, group, start, end, progress, dependsOn]) => ({
      id,
      group,
      title: title[id],
      start: day(start),
      end: day(end),
      progress,
      dependsOn,
    })),
    ...MILESTONES.map(([id, group, date, dependsOn]) => ({
      id,
      group,
      title: title[id],
      start: day(date),
      end: day(date),
      dependsOn,
      milestone: true,
    })),
  ].sort((a, b) => ORDER.indexOf(a.group) - ORDER.indexOf(b.group));
}

const ORDER: Project[] = ["shop", "courier", "office"];
const projects = (lang: Lang) => ORDER.map((id) => ({ id, title: TEXT[lang].projects[id] }));

const TONES: Record<Project, string | undefined> = {
  shop: undefined,
  courier: "var(--ow-good)",
  office: "var(--ow-warning)",
};
const tone = (task: Task) => TONES[task.group ?? "shop"];

/** The app's side of editing: it keeps the items. */
function useTasks(lang: Lang) {
  const [items, setItems] = useState(() => tasks(lang));
  const change = ({ id, start, end }: GanttChange) =>
    setItems((now) => now.map((task) => (task.id === id ? { ...task, start, end } : task)));
  return [items, change] as const;
}

function shared(lang: Lang) {
  const t = TEXT[lang];
  return { today: TODAY, locale: t.locale, labels: t.labels, groups: projects(lang) };
}

function Frame({ children }: { children: ReactNode }) {
  return <div className="demo-gantt">{children}</div>;
}

function Default({ lang }: { lang: Lang }) {
  const [items, change] = useTasks(lang);
  return (
    <Frame>
      <Gantt.Root
        {...shared(lang)}
        items={items}
        getTone={tone}
        onItemChange={change}
        aria-label={TEXT[lang].roadmap}
      />
    </Frame>
  );
}

function ReadOnly({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [opened, setOpened] = useState<string>();
  return (
    <Frame>
      <Gantt.Root
        {...shared(lang)}
        items={tasks(lang)}
        getTone={tone}
        onItemActivate={(task) => setOpened(task.title)}
        aria-label={t.roadmap}
      />
      <p className="demo-gantt-note" role="status">
        {opened ? `${t.open}: ${opened}` : null}
      </p>
    </Frame>
  );
}

function Months({ lang }: { lang: Lang }) {
  const [items, change] = useTasks(lang);
  return (
    <Frame>
      <Gantt.Root
        {...shared(lang)}
        items={items}
        getTone={tone}
        onItemChange={change}
        defaultScale="month"
        aria-label={TEXT[lang].roadmap}
      />
    </Frame>
  );
}

function Grouped({ lang }: { lang: Lang }) {
  const [items, change] = useTasks(lang);
  return (
    <Frame>
      <Gantt.Root
        {...shared(lang)}
        items={items}
        getTone={tone}
        onItemChange={change}
        defaultCollapsedGroups={["courier"]}
        aria-label={TEXT[lang].plan}
      />
    </Frame>
  );
}

// Who has each task.
const OWNERS: Partial<Record<Key, string>> = {
  research: "Rani",
  checkout: "Bagas",
  payments: "Dewi",
  launch: "Rani",
  map: "Yoga",
  offline: "Bagas",
  stock: "Dewi",
  reports: "Yoga",
  handover: "Rani",
};
const owner = (task: Task) => OWNERS[task.id] ?? "";

/** A dot that says how far a task is: empty, half, or full. */
function Status({ task, lang }: { task: Task; lang: Lang }) {
  const t = TEXT[lang];
  const done = task.progress ?? 0;
  const label = done >= 1 ? t.done : done > 0 ? t.doing : t.todo;
  return (
    <span
      className="demo-gantt-status"
      data-state={done >= 1 ? "done" : done > 0 ? "doing" : "todo"}
      role="img"
      aria-label={label}
    />
  );
}

function Person({ task }: { task: Task }) {
  return (
    <Avatar.Root size="sm" className="demo-gantt-avatar">
      <Avatar.Fallback>{owner(task).slice(0, 1)}</Avatar.Fallback>
    </Avatar.Root>
  );
}

function CustomRow({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [items, change] = useTasks(lang);
  return (
    <Frame>
      <Gantt.Root
        {...shared(lang)}
        items={items}
        getTone={tone}
        onItemChange={change}
        rowHeight={48}
        renderRow={(task) => (
          <span className="demo-gantt-row">
            <Status task={task} lang={lang} />
            <span className="demo-gantt-title">{task.title}</span>
            {task.milestone ? null : (
              <span className="demo-gantt-count">
                {t.subtasks(Math.round((task.progress ?? 0) * 5), 5)}
              </span>
            )}
          </span>
        )}
        renderBar={(task) => (
          <>
            <Person task={task} />
            {task.title}
          </>
        )}
        aria-label={t.roadmap}
      />
    </Frame>
  );
}

function Controlled({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [items, change] = useTasks(lang);
  const [scale, setScale] = useState<"week" | "month">("week");
  const shown = items.filter((task) => task.group === "shop" && !task.milestone);
  const date = new Intl.DateTimeFormat(t.locale, { month: "short", day: "numeric" });
  const next = (day: Date) => new Date(2027, day.getMonth(), day.getDate() + 1);
  const later = (task: Task) =>
    change({ id: task.id, start: next(task.start), end: next(task.end ?? task.start) });
  return (
    <Frame>
      <ToggleGroup.Root
        className="demo-gantt-scale"
        size="sm"
        aria-label={t.scale}
        value={[scale]}
        onValueChange={([next]) => next && setScale(next as "week" | "month")}
      >
        <ToggleGroup.Item value="week">{lang === "id" ? "Minggu" : "Weeks"}</ToggleGroup.Item>
        <ToggleGroup.Item value="month">{lang === "id" ? "Bulan" : "Months"}</ToggleGroup.Item>
      </ToggleGroup.Root>
      <Gantt.Root
        today={TODAY}
        locale={t.locale}
        labels={t.labels}
        items={shown}
        scale={scale}
        onScaleChange={setScale}
        onItemChange={change}
        table={false}
        aria-label={t.plan}
      >
        <Gantt.Chart />
      </Gantt.Root>
      <ul className="demo-gantt-list" aria-label={t.list}>
        {shown.map((task) => (
          <li key={task.id}>
            <button type="button" onClick={() => later(task)}>
              <span>{task.title}</span>
              {/* Plain spaces: a server's Intl and a browser's write different thin ones. */}
              <span>
                {date.formatRange(task.start, task.end ?? task.start).replace(/\s/g, " ")} +1
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

function Empty({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <Frame>
      <Gantt.Root
        items={[]}
        today={TODAY}
        locale={t.locale}
        labels={{ ...t.labels, empty: t.nothing }}
        aria-label={t.roadmap}
      />
    </Frame>
  );
}

// What the Code drawer writes: each a file that stands on its own.

const from = (setup: TokenSetup) =>
  isDefaultSetup(setup) ? "owsem-ui/owsem" : "@/components/owsem/gantt";

const ganttImport = (setup: TokenSetup, types: string[]) =>
  `import { Gantt, ${types.map((name) => `type ${name}`).join(", ")} } from "${from(setup)}";`;

const dataCode = (lang: Lang, grouped = true) => [
  "// Sample data. Yours comes from your project tracker.",
  ...(grouped ? [`const groups = ${literal(projects(lang))};`] : []),
  "const plan: GanttItem[] = [",
  ...tasks(lang).map((task) => {
    const at = (d: Date) => `new Date(2027, ${d.getMonth()}, ${d.getDate()})`;
    const parts = [
      `id: "${task.id}"`,
      `group: "${task.group}"`,
      `title: ${JSON.stringify(task.title)}`,
      `start: ${at(task.start)}`,
      `end: ${at(task.end ?? task.start)}`,
      ...(task.progress === undefined ? [] : [`progress: ${task.progress}`]),
      ...(task.dependsOn?.length ? [`dependsOn: ${literal(task.dependsOn)}`] : []),
      ...(task.milestone ? ["milestone: true"] : []),
    ];
    return `  { ${parts.join(", ")} },`;
  }),
  "];",
];

const editHooks = [
  "  const [items, setItems] = useState(plan);",
  "  const change = ({ id, start, end }: GanttChange) =>",
  "    setItems((now) => now.map((item) => (item.id === id ? { ...item, start, end } : item)));",
];

const chart = (lang: Lang, lines: string[]) => [
  "<Gantt.Root",
  "  items={items}",
  "  groups={groups}",
  ...lines.map((line) => `  ${line}`),
  ...(lang === "id" ? [`  locale="id-ID"`, "  labels={labels}"] : []),
  `  aria-label="${TEXT[lang].roadmap}"`,
  "/>",
];

const file = (
  name: string,
  setup: TokenSetup,
  lang: Lang,
  lines: string[],
  { editable = true, avatar = false, outside = [] as string[] } = {},
) =>
  exampleFile(
    name,
    [
      ...(editable ? [`import { useState } from "react";`] : []),
      ...(avatar ? [`import { Avatar } from "${importPath(setup, "avatar")}";`] : []),
      ganttImport(setup, editable ? ["GanttChange", "GanttItem"] : ["GanttItem"]),
    ],
    chart(lang, lines),
    editable ? editHooks : [],
    [
      ...dataCode(lang),
      ...(editable ? [] : ["const items = plan;"]),
      ...(lang === "id"
        ? [
            "",
            "// The Indonesian words; dates come from Intl through `locale`.",
            `const labels = { today: "Hari ini", weeks: "Minggu", months: "Bulan", items: "Tugas" };`,
          ]
        : []),
      ...outside,
    ],
  );

export const ganttDefinition = defineComponent({
  item: "gantt",
  imports: ["Gantt"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Peta jalan tiga proyek dengan milestone dan ketergantungan. Geser batang atau tepinya, atau pakai panah.",
        en: "A roadmap of three projects with milestones and dependencies. Drag a bar or its edges, or use the arrow keys.",
      },
      uses: ["Gantt"],
      demo: (lang) => <Default lang={lang} />,
      code: (setup, lang) => [file("Roadmap", setup, lang, ["onItemChange={change}"])],
    },
    {
      id: "read-only",
      title: { id: "Hanya baca", en: "Read only" },
      description: {
        id: "Tanpa onItemChange batang diam. onItemActivate membuka detail milik aplikasi lewat klik, Enter, atau Spasi.",
        en: "Without onItemChange the bars stay put. onItemActivate opens your own detail by click, Enter, or Space.",
      },
      uses: ["Gantt"],
      demo: (lang) => <ReadOnly lang={lang} />,
      code: (setup, lang) => [
        file("ReadOnlyRoadmap", setup, lang, ["onItemActivate={(item) => open(item.id)}"], {
          editable: false,
          outside: ["declare function open(id: string): void;"],
        }),
      ],
    },
    {
      id: "months",
      title: { id: "Bulan", en: "Months" },
      description: {
        id: "Satu kolom per minggu, dengan label bulan di atasnya, untuk rencana yang panjang.",
        en: "A column per week under the months, for a long plan.",
      },
      uses: ["Gantt"],
      demo: (lang) => <Months lang={lang} />,
      code: (setup, lang) => [
        file("QuarterPlan", setup, lang, ["onItemChange={change}", `defaultScale="month"`]),
      ],
    },
    {
      id: "grouped",
      title: { id: "Grup", en: "Grouped" },
      description: {
        id: "Baris grup melipat dan membuka; di sini satu proyek dilipat sejak awal.",
        en: "Group rows fold and unfold; one project starts folded here.",
      },
      uses: ["Gantt"],
      demo: (lang) => <Grouped lang={lang} />,
      code: (setup, lang) => [
        file("FoldedPlan", setup, lang, [
          "onItemChange={change}",
          `defaultCollapsedGroups={["courier"]}`,
        ]),
      ],
    },
    {
      id: "custom-row",
      title: { id: "Baris kustom", en: "Custom row" },
      description: {
        id: "renderRow menaruh status dan hitungan subtugas di sel kiri, renderBar menaruh avatar di batang.",
        en: "renderRow puts a status and a subtask count in the first cell; renderBar puts an avatar on the bar.",
      },
      uses: ["Gantt", "Avatar"],
      demo: (lang) => <CustomRow lang={lang} />,
      code: (setup, lang) => [
        file(
          "TeamRoadmap",
          setup,
          lang,
          [
            "onItemChange={change}",
            "rowHeight={48}",
            "renderRow={(item) => <span>{item.title} · {Math.round((item.progress ?? 0) * 5)}/5</span>}",
            `renderBar={(item) => (`,
            "  <>",
            `    <Avatar.Root size="sm">`,
            "      <Avatar.Fallback>{owners[item.id]?.slice(0, 1)}</Avatar.Fallback>",
            "    </Avatar.Root>",
            "    {item.title}",
            "  </>",
            ")}",
          ],
          {
            avatar: true,
            outside: [
              "",
              "// Who has each task.",
              `const owners: Record<string, string> = ${literal(OWNERS)};`,
            ],
          },
        ),
      ],
    },
    {
      id: "controlled",
      title: { id: "Terkontrol", en: "Controlled" },
      description: {
        id: "Skala dan tanggal disimpan aplikasi, dan daftar di bawah mengubah tugas yang sama.",
        en: "The app holds the scale and the dates, and the list below edits the same tasks.",
      },
      uses: ["Gantt", "Gantt.Chart"],
      demo: (lang) => <Controlled lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "ControlledPlan",
          [
            `import { useState } from "react";`,
            ganttImport(setup, ["GanttChange", "GanttItem", "GanttScale"]),
          ],
          [
            '<button type="button" onClick={() => setScale(scale === "week" ? "month" : "week")}>',
            "  {scale}",
            "</button>",
            "<Gantt.Root",
            "  items={items}",
            "  scale={scale}",
            "  onScaleChange={setScale}",
            "  onItemChange={change}",
            `  aria-label="${TEXT[lang].plan}"`,
            ">",
            "  <Gantt.Chart />",
            "</Gantt.Root>",
            "<ul>",
            "  {items.map((item) => (",
            "    <li key={item.id}>",
            "      {item.title}: {item.start.toDateString()}",
            "    </li>",
            "  ))}",
            "</ul>",
          ],
          [...editHooks, `  const [scale, setScale] = useState<GanttScale>("week");`],
          dataCode(lang, false),
        ),
      ],
    },
    {
      id: "empty",
      title: { id: "Kosong", en: "Empty" },
      description: {
        id: "Tanpa item, grid tetap ada dengan pesan kosongnya.",
        en: "With no items the grid stays, with its empty message.",
      },
      uses: ["Gantt"],
      demo: (lang) => <Empty lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "EmptyRoadmap",
          [`import { Gantt } from "${from(setup)}";`],
          [
            `<Gantt.Root items={[]} labels={{ empty: "${TEXT[lang].nothing}" }} aria-label="${TEXT[lang].roadmap}" />`,
          ],
        ),
      ],
    },
  ],
  anatomy: {
    specimen: (lang) => (
      <div style={{ inlineSize: 460 }}>
        <Gantt.Root
          {...shared(lang)}
          groups={projects(lang).slice(0, 1)}
          items={tasks(lang).filter((task) => ["research", "checkout", "launch"].includes(task.id))}
          range={{ start: day(3), end: day(16) }}
          today={day(13)}
          columnWidth={16}
          table={false}
          aria-label={TEXT[lang].roadmap}
        />
      </div>
    ),
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-gantt",
      note: {
        id: "Div yang memegang toolbar dan chart; ukuran baris dan kolom dibaca dari sini.",
        en: "A div that holds the toolbar and the chart; the sizes of a row and a column are read from it.",
      },
      tokens: { "--ow-fg": "color", "--ow-accent": "--_tone" },
    },
    {
      name: "Toolbar",
      selector: ".ow-gantt__toolbar",
      note: {
        id: "Skala Minggu atau Bulan, dan tombol Hari ini.",
        en: "The Weeks and Months scale, and the Today button.",
      },
    },
    {
      name: "Chart",
      selector: ".ow-gantt__chart",
      note: {
        id: "Wadah gulir: kolom baris tetap diam sementara hari bergeser.",
        en: "The scroller: the rows' column stays while the days move.",
      },
      tokens: { "--ow-panel": "--_bg", "--ow-surface-shadow": "box-shadow" },
    },
    {
      name: "Bar",
      selector: ".ow-gantt__bar",
      note: {
        id: "Tombol dari hari pertama sampai terakhir, dengan progres di dalamnya dan tepi untuk mengubah panjangnya.",
        en: "A button from the first day to the last, with progress inside and edges to resize it by.",
      },
      tokens: { "--ow-accent": "--_tone" },
    },
    {
      name: "Milestone",
      selector: ".ow-gantt__milestone",
      note: {
        id: "Belah ketupat pada satu hari, dengan labelnya di samping.",
        en: "A diamond on one day, with its label beside.",
      },
      tokens: { "--ow-accent": "--_tone" },
    },
    {
      name: "Link",
      selector: ".ow-gantt__link",
      note: {
        id: "Garis membulat dari akhir pendahulu ke awal item; menyala saat hover atau fokus.",
        en: "A rounded connector from the end of a predecessor to the start of the item; lit on hover or focus.",
      },
      tokens: { "--ow-fg": "stroke" },
    },
    {
      name: "Today",
      selector: ".ow-gantt__now",
      note: { id: "Garis tegak pada hari ini.", en: "A line down today." },
      tokens: { "--ow-accent": "background-color" },
    },
  ],
});

export default function GanttPage(props: ExamplePageProps) {
  return <ComponentPage definition={ganttDefinition} {...props} />;
}
