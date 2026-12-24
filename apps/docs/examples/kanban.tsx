"use client";

import { Avatar, Badge, type BadgeTone, Button, Progress } from "owsem-ui/base";
import { Kanban, type KanbanColumn, type KanbanMenuItem, type KanbanMove } from "owsem-ui/owsem";
import { type CSSProperties, useState } from "react";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import type { Localized } from "@/components/component-page/types";
import { defineComponent, exampleFile } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";
import { isDefaultSetup, type TokenSetup } from "@/lib/token-setup";

const TEXT = {
  id: {
    board: "Papan sprint Lentera",
    sprint: "Sprint 14 · Lentera",
    points: "poin",
    backlog: "Antrean",
    doing: "Dikerjakan",
    review: "Ditinjau",
    done: "Selesai",
    ideas: "Ide",
    todo: "Akan dikerjakan",
    shipped: "Terkirim",
    sort: "Urutkan",
    priority: "Prioritas",
    due: "Tenggat terdekat",
    activity: "Aktivitas terbaru",
    largest: "Poin terbesar",
    urgent: "Mendesak",
    high: "Tinggi",
    medium: "Sedang",
    low: "Rendah",
    none: "Tanpa prioritas",
    priorityOf: "Prioritas:",
    subtasks: "Subtugas",
    comments: "komentar",
    request: "Permintaan gabung",
    draft: "Draf",
    open: "terbuka",
    merged: "digabung",
    late: "Lewat",
    days: "hari",
    today: "Hari ini",
    tomorrow: "Besok",
    by: "Dikerjakan oleh",
    agent: "Agen tinjauan",
    now: "baru saja",
    collapseAll: "Lipat semua",
    expandAll: "Buka semua",
    last: "Terakhir dipindah:",
    nothing: "Belum ada yang dipindah.",
    newTask: "Tugas baru",
    into: "ke",
  },
  en: {
    board: "Lantern sprint board",
    sprint: "Sprint 14 · Lantern",
    points: "points",
    backlog: "Backlog",
    doing: "In progress",
    review: "Review",
    done: "Done",
    ideas: "Ideas",
    todo: "To do",
    shipped: "Shipped",
    sort: "Sort",
    priority: "Priority",
    due: "Nearest due",
    activity: "Latest activity",
    largest: "Largest points",
    urgent: "Urgent",
    high: "High",
    medium: "Medium",
    low: "Low",
    none: "No priority",
    priorityOf: "Priority:",
    subtasks: "Subtasks",
    comments: "comments",
    request: "Merge request",
    draft: "Draft",
    open: "open",
    merged: "merged",
    late: "Late",
    days: "d",
    today: "Today",
    tomorrow: "Tomorrow",
    by: "Worked on by",
    agent: "Review agent",
    now: "just now",
    collapseAll: "Collapse all",
    expandAll: "Expand all",
    last: "Last moved:",
    nothing: "Nothing moved yet.",
    newTask: "New task",
    into: "to",
  },
} satisfies Record<Lang, Record<string, string>>;

/** The board's words in Indonesian; English is the default. */
const LABELS = {
  id: {
    instructions:
      "Tekan Spasi atau Enter untuk mengangkat kartu. Gunakan tombol panah untuk memindahkan, " +
      "Spasi atau Enter untuk meletakkan, Escape untuk mengembalikan.",
    cardRole: "kartu yang bisa dipindah",
    empty: "Taruh kartu di sini",
    picked: (c: string, col: string, at: number, of: number) =>
      `${c} diangkat. ${col}, posisi ${at} dari ${of}.`,
    moved: (c: string, col: string, at: number, of: number) =>
      `${c}: ${col}, posisi ${at} dari ${of}.`,
    dropped: (c: string, col: string, at: number, of: number) =>
      `${c} diletakkan di ${col}, posisi ${at} dari ${of}.`,
    cancelled: (c: string) => `${c} kembali ke tempatnya.`,
    addCard: "Tambah kartu",
    addCardTo: (col: string) => `Tambah kartu ke ${col}`,
    removed: (c: string) => `${c} sudah tidak ada di papan.`,
    columnMenu: (col: string) => `Menu kolom ${col}`,
    collapse: (col: string) => `Lipat ${col}`,
    expand: (col: string, n: number) => `Buka ${col}, ${n} kartu`,
    collapseItem: "Lipat kolom",
    moveLeft: "Pindah ke kiri",
    moveRight: "Pindah ke kanan",
    columnHandle: "Seret untuk memindahkan kolom",
    columnMoved: (col: string, at: number, of: number) =>
      `${col} dipindah ke posisi ${at} dari ${of}.`,
    collapsed: (col: string) => `${col} dilipat.`,
    expanded: (col: string) => `${col} dibuka.`,
  },
  en: undefined,
} as const;

/* ------------------------------------------------------------------ data */

type Priority = "urgent" | "high" | "medium" | "low" | "none";
type State = "draft" | "open" | "merged";

interface Story {
  id: string;
  epic: Localized;
  /** The epic's colour: one of the theme's tones. */
  tone: "accent" | "good" | "warning" | "critical";
  title: Localized;
  points: number;
  priority: Priority;
  people: string[];
  /** Subtasks done, of all. */
  tasks: [number, number];
  /** Days from today. */
  due?: number;
  request?: { number: number; state: State };
  comments: number;
  /** Minutes since the last activity. */
  touched: number;
}

const PEOPLE: Record<string, { name: string; initials: string; tone: string; agent?: boolean }> = {
  sh: { name: "Sari Hidayat", initials: "SH", tone: "var(--ow-accent)" },
  jb: { name: "Jonas Berg", initials: "JB", tone: "var(--ow-good)" },
  pn: { name: "Priya Nair", initials: "PN", tone: "var(--ow-warning)" },
  ta: { name: "Tomo Aoki", initials: "TA", tone: "var(--ow-critical)" },
  bot: { name: "", initials: "", tone: "var(--ow-accent)", agent: true },
};

const same = (id: string, en: string): Localized => ({ id, en });
const EPICS = {
  onboarding: { epic: same("Perkenalan", "Onboarding"), tone: "accent" },
  billing: { epic: same("Tagihan", "Billing"), tone: "warning" },
  sync: { epic: same("Sinkronisasi", "Sync"), tone: "good" },
  reader: { epic: same("Pembaca", "Reader"), tone: "critical" },
} as const;

const story = (
  id: string,
  epic: keyof typeof EPICS,
  title: Localized,
  rest: Omit<Story, "id" | "epic" | "tone" | "title">,
): Story => ({ id, title, ...EPICS[epic], ...rest });

const STORIES: Record<string, Story[]> = {
  backlog: [
    story(
      "LAN-41",
      "reader",
      same("Mode malam untuk halaman baca", "Night mode for reading pages"),
      {
        points: 3,
        priority: "medium",
        people: ["pn"],
        tasks: [0, 4],
        due: 9,
        comments: 2,
        touched: 1500,
      },
    ),
    story("LAN-44", "sync", same("Antrean unggah saat offline", "Upload queue while offline"), {
      points: 8,
      priority: "high",
      people: ["ta", "sh", "jb", "pn"],
      tasks: [1, 6],
      due: 6,
      comments: 0,
      touched: 190,
    }),
    story("LAN-47", "billing", same("Faktur dalam dua mata uang", "Invoices in two currencies"), {
      points: 2,
      priority: "low",
      people: ["jb"],
      tasks: [0, 2],
      comments: 0,
      touched: 4320,
    }),
  ],
  doing: [
    story(
      "LAN-32",
      "onboarding",
      same("Ringkas langkah daftar jadi tiga", "Cut sign-up to three steps"),
      {
        points: 5,
        priority: "urgent",
        people: ["sh", "bot"],
        tasks: [3, 5],
        due: -1,
        request: { number: 218, state: "open" },
        comments: 7,
        touched: 12,
      },
    ),
    story("LAN-38", "sync", same("Gabungkan konflik catatan", "Merge conflicting notes"), {
      points: 5,
      priority: "medium",
      people: ["jb", "pn"],
      tasks: [2, 3],
      due: 1,
      request: { number: 221, state: "draft" },
      comments: 3,
      touched: 55,
    }),
  ],
  review: [
    story(
      "LAN-29",
      "billing",
      same("Ganti paket tanpa kehilangan sisa", "Switch plans without losing credit"),
      {
        points: 3,
        priority: "high",
        people: ["pn", "ta", "bot"],
        tasks: [4, 4],
        due: 0,
        request: { number: 214, state: "open" },
        comments: 11,
        touched: 140,
      },
    ),
  ],
  done: [
    story(
      "LAN-21",
      "reader",
      same("Sorot kalimat dengan dua jari", "Highlight a sentence with two fingers"),
      {
        points: 2,
        priority: "none",
        people: ["ta"],
        tasks: [3, 3],
        request: { number: 203, state: "merged" },
        comments: 4,
        touched: 2900,
      },
    ),
  ],
};

const COLUMN_IDS = ["backlog", "doing", "review", "done"] as const;

const RANK: Record<Priority, number> = { urgent: 0, high: 1, medium: 2, low: 3, none: 4 };
type Order = "priority" | "due" | "activity" | "largest";
const SORTS: Record<Order, (a: Story, b: Story) => number> = {
  priority: (a, b) => RANK[a.priority] - RANK[b.priority],
  due: (a, b) => (a.due ?? Infinity) - (b.due ?? Infinity),
  activity: (a, b) => a.touched - b.touched,
  largest: (a, b) => b.points - a.points,
};

/** The columns with the card `move` names in its new place. */
function moveCard<T extends { id: string }>(
  columns: KanbanColumn<T>[],
  { id, from, to, index }: KanbanMove,
  change: (card: T) => T = (card) => card,
): KanbanColumn<T>[] {
  const card = columns.find((column) => column.id === from)?.items.find((item) => item.id === id);
  if (!card) return columns;
  return columns.map((column) => {
    const items = column.items.filter((item) => item.id !== id);
    if (column.id === to) items.splice(index, 0, change(card));
    return { ...column, items };
  });
}

function reorder<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/** A story nobody has taken up yet, numbered after the last one. */
function newStory(columns: KanbanColumn<Story>[]): Story {
  const last = Math.max(
    0,
    ...columns.flatMap((column) => column.items.map((item) => Number(item.id.slice(4)) || 0)),
  );
  return story(`LAN-${last + 1}`, "onboarding", same(TEXT.id.newTask, TEXT.en.newTask), {
    points: 1,
    priority: "none",
    people: [],
    tasks: [0, 0],
    comments: 0,
    touched: 0,
  });
}

/* ------------------------------------------------------------------ a story card */

const DATES = { id: "id-ID", en: "en-US" } as const;
// A fixed "today", so the server and the browser draw the same dates.
const TODAY = new Date(2026, 11, 14);

function ago(lang: Lang, minutes: number): string {
  if (minutes < 1) return TEXT[lang].now;
  const relative = new Intl.RelativeTimeFormat(DATES[lang], { numeric: "auto", style: "short" });
  if (minutes < 60) return relative.format(-minutes, "minute");
  if (minutes < 1440) return relative.format(-Math.floor(minutes / 60), "hour");
  return relative.format(-Math.round(minutes / 1440), "day");
}

function dueOf(lang: Lang, days: number): { text: string; tone: BadgeTone } {
  const t = TEXT[lang];
  if (days < 0) return { text: `${t.late} ${-days} ${t.days}`, tone: "critical" };
  if (days === 0) return { text: t.today, tone: "warning" };
  if (days === 1) return { text: t.tomorrow, tone: "warning" };
  const date = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + days);
  const format = new Intl.DateTimeFormat(DATES[lang], { day: "numeric", month: "short" });
  return { text: format.format(date), tone: "neutral" };
}

function PriorityIcon({ lang, level }: { lang: Lang; level: Priority }) {
  const t = TEXT[lang];
  const label = `${t.priorityOf} ${t[level]}`;
  return (
    <svg className="demo-kanban-priority" data-level={level} viewBox="0 0 16 16" role="img">
      <title>{label}</title>
      {level === "urgent" ? (
        <>
          <rect x="1.5" y="1.5" width="13" height="13" rx="3.5" />
          <path d="M8 4.6v4.2M8 11.3v.01" />
        </>
      ) : level === "none" ? (
        <path d="M2.5 8h2M7 8h2M11.5 8h2" />
      ) : (
        [0, 1, 2].map((i) => (
          <rect
            key={i}
            x={2 + i * 4.5}
            y={11 - i * 3.5}
            width="3"
            height={3 + i * 3.5}
            rx="1"
            opacity={i < { high: 3, medium: 2, low: 1 }[level] ? 1 : 0.25}
          />
        ))
      )}
    </svg>
  );
}

const GLYPHS = {
  calendar:
    "M2.5 7h11M5.5 2v3M10.5 2v3M5 3.5h6a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 11V6A2.5 2.5 0 0 1 5 3.5Z",
  request:
    "M4.5 5.2v5.6M11.5 10.8V7a2.5 2.5 0 0 0-2.5-2.5H7M8.5 3 7 4.5 8.5 6M6.2 3.5a1.7 1.7 0 1 1-3.4 0 1.7 1.7 0 0 1 3.4 0Zm0 9a1.7 1.7 0 1 1-3.4 0 1.7 1.7 0 0 1 3.4 0Zm7 0a1.7 1.7 0 1 1-3.4 0 1.7 1.7 0 0 1 3.4 0Z",
  comment:
    "M3 3.5h10a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H8l-3 2.5v-2.5H3a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1Z",
};

function Glyph({ d }: { d: string }) {
  return (
    <svg className="demo-kanban-glyph" viewBox="0 0 16 16" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function People({ lang, ids }: { lang: Lang; ids: string[] }) {
  const t = TEXT[lang];
  const people = ids.map((id) => ({ id, ...PEOPLE[id] }));
  const names = people.map((p) => (p.agent ? t.agent : p.name)).join(", ");
  const shown = people.length > 3 ? people.slice(0, 2) : people;
  return (
    <span className="demo-kanban-people" role="img" aria-label={`${t.by} ${names}`} title={names}>
      <Avatar.Group size="sm">
        {shown.map((person) => (
          <Avatar.Root key={person.id} style={{ "--tone": person.tone } as CSSProperties}>
            <Avatar.Fallback>
              {person.agent ? (
                <svg
                  className="demo-kanban-spark"
                  viewBox="0 0 12 12"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M6 .8 7.3 4.7 11.2 6 7.3 7.3 6 11.2 4.7 7.3.8 6l3.9-1.3Z" />
                </svg>
              ) : (
                person.initials
              )}
            </Avatar.Fallback>
          </Avatar.Root>
        ))}
        {people.length > shown.length ? (
          <Avatar.Root>
            <Avatar.Fallback>+{people.length - shown.length}</Avatar.Fallback>
          </Avatar.Root>
        ) : null}
      </Avatar.Group>
    </span>
  );
}

function StoryCard({ lang, story }: { lang: Lang; story: Story }) {
  const t = TEXT[lang];
  const [done, total] = story.tasks;
  const percent = total ? Math.round((done / total) * 100) : 0;
  const due = story.due === undefined ? null : dueOf(lang, story.due);
  const tone = { "--tone": `var(--ow-${story.tone})` } as CSSProperties;
  const request = story.request;
  return (
    <div className="demo-kanban-story" style={tone}>
      <div className="demo-kanban-top">
        <span className="demo-kanban-epic">{story.epic[lang]}</span>
        <PriorityIcon lang={lang} level={story.priority} />
        <Badge size="sm">{story.points} SP</Badge>
      </div>
      <p className="demo-kanban-title">{story.title[lang]}</p>
      {total > 0 ? (
        <div className="demo-kanban-progress" data-done={percent === 100 || undefined}>
          <Progress.Root value={percent} aria-label={`${t.subtasks}: ${done}/${total}`}>
            <Progress.Track>
              <Progress.Indicator />
            </Progress.Track>
          </Progress.Root>
          <span aria-hidden="true">{percent}%</span>
        </div>
      ) : null}
      <div className="demo-kanban-meta">
        {due ? (
          <Badge size="sm" tone={due.tone}>
            <Glyph d={GLYPHS.calendar} />
            {due.text}
          </Badge>
        ) : null}
        {request ? (
          <Badge
            size="sm"
            tone={
              request.state === "draft" ? "neutral" : request.state === "open" ? "good" : "accent"
            }
          >
            <Glyph d={GLYPHS.request} />
            <span className="demo-kanban-sr">{t.request} </span>!{request.number}
            <span className={request.state === "draft" ? undefined : "demo-kanban-sr"}>
              {request.state === "draft" ? t.draft : `, ${t[request.state]}`}
            </span>
          </Badge>
        ) : null}
        {story.comments > 0 ? (
          <Badge size="sm">
            <Glyph d={GLYPHS.comment} />
            {story.comments}
            <span className="demo-kanban-sr"> {t.comments}</span>
          </Badge>
        ) : null}
      </div>
      <div className="demo-kanban-foot">
        {story.people.length ? <People lang={lang} ids={story.people} /> : null}
        <span className="demo-kanban-key">
          {story.id} · {ago(lang, story.touched)}
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ demos */

const columnsFor = (lang: Lang): KanbanColumn<Story>[] =>
  COLUMN_IDS.map((id) => ({ id, title: TEXT[lang][id], items: STORIES[id] ?? [] }));

function Sprint({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [columns, setColumns] = useState(() => columnsFor(lang));
  const [sorted, setSorted] = useState<Record<string, Order | undefined>>({});

  const menu = (column: KanbanColumn<Story>): KanbanMenuItem[] =>
    (Object.keys(SORTS) as Order[]).map((order) => ({
      id: order,
      label: t[order],
      section: t.sort,
      checked: sorted[column.id] === order,
      onSelect: () => {
        setSorted((all) => ({ ...all, [column.id]: order }));
        setColumns((all) =>
          all.map((other) =>
            other.id === column.id
              ? { ...other, items: [...other.items].sort(SORTS[order]) }
              : other,
          ),
        );
      },
    }));

  return (
    <div className="demo-kanban">
      <div className="demo-kanban-head">
        <strong>{t.sprint}</strong>
        {columns.map((column) => (
          <span key={column.id}>
            {column.title} <b>{column.items.reduce((sum, item) => sum + item.points, 0)}</b>{" "}
            {t.points}
          </span>
        ))}
      </div>
      <Kanban.Root
        aria-label={t.board}
        columns={columns}
        labels={LABELS[lang]}
        getLabel={(story) => `${story.id}, ${story.title[lang]}`}
        renderCard={(story) => <StoryCard lang={lang} story={story} />}
        columnMenu={menu}
        onAddCard={(column) =>
          setColumns((all) => {
            const added = newStory(all);
            return all.map((other) =>
              other.id === column.id ? { ...other, items: [...other.items, added] } : other,
            );
          })
        }
        onMove={(move) => {
          setSorted((all) => ({ ...all, [move.from]: undefined, [move.to]: undefined }));
          // A drop counts as activity.
          setColumns((all) => moveCard(all, move, (story) => ({ ...story, touched: 0 })));
        }}
        onColumnMove={({ from, to }) => setColumns((all) => reorder(all, from, to))}
      />
    </div>
  );
}

interface Task {
  id: string;
  title: string;
}

const tasks = (lang: Lang): KanbanColumn<Task>[] => {
  const t = TEXT[lang];
  const words = {
    id: ["Tulis catatan rilis", "Uji di ponsel lama", "Rapikan pintasan", "Balas masukan"],
    en: [
      "Write the release notes",
      "Test on an old phone",
      "Tidy the shortcuts",
      "Answer feedback",
    ],
  }[lang];
  const card = (i: number): Task => ({ id: `t${i}`, title: words[i] ?? "" });
  return [
    { id: "todo", title: t.todo, items: [card(0), card(1)] },
    { id: "doing", title: t.doing, items: [card(2)] },
    { id: "done", title: t.done, items: [card(3)] },
  ];
};

/** A board of plain text cards, with what the other examples change. */
function Plain({
  lang,
  columns: start = tasks(lang),
  movable = true,
  collapsed,
}: {
  lang: Lang;
  columns?: KanbanColumn<Task>[];
  movable?: boolean;
  collapsed?: string[];
}) {
  const [columns, setColumns] = useState(start);
  return (
    <div className="demo-kanban demo-kanban-plain">
      <Kanban.Root
        aria-label={TEXT[lang].board}
        columns={columns}
        labels={LABELS[lang]}
        defaultCollapsed={collapsed}
        getLabel={(task) => task.title}
        renderCard={(task) => task.title}
        onMove={(move) => setColumns((all) => moveCard(all, move))}
        onColumnMove={
          movable ? ({ from, to }) => setColumns((all) => reorder(all, from, to)) : undefined
        }
      />
    </div>
  );
}

function Controlled({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [columns, setColumns] = useState(() => tasks(lang));
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [last, setLast] = useState<string>();
  return (
    <div className="demo-kanban demo-kanban-plain">
      <div className="demo-kanban-controls">
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setCollapsed(columns.map((c) => c.id))}
        >
          {t.collapseAll}
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setCollapsed([])}>
          {t.expandAll}
        </Button>
      </div>
      <Kanban.Root
        aria-label={t.board}
        columns={columns}
        labels={LABELS[lang]}
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        getLabel={(task) => task.title}
        renderCard={(task) => task.title}
        onMove={(move) => {
          const task = columns.flatMap((c) => c.items).find((item) => item.id === move.id);
          const to = columns.find((column) => column.id === move.to);
          setLast(`${task?.title} ${t.into} ${to?.title}`);
          setColumns((all) => moveCard(all, move));
        }}
      />
      <p className="demo-kanban-last">{last ? `${t.last} ${last}` : t.nothing}</p>
    </div>
  );
}

const empty = (lang: Lang): KanbanColumn<Task>[] => {
  const t = TEXT[lang];
  const [first] = tasks(lang);
  return [
    { id: "ideas", title: t.ideas, items: [] },
    { id: "todo", title: t.todo, items: first?.items ?? [] },
    { id: "shipped", title: t.shipped, items: [] },
  ];
};

/* ------------------------------------------------------------------ code */

const imp = (setup: TokenSetup) => {
  const from = isDefaultSetup(setup) ? "owsem-ui/owsem" : "@/components/owsem/kanban";
  return `import { Kanban, type KanbanColumn, type KanbanMove } from "${from}";`;
};

const MOVE = [
  "// The card is put in its new place; `index` is counted once it has left `from`.",
  "function moveCard(columns: KanbanColumn<Task>[], { id, from, to, index }: KanbanMove) {",
  "  const card = columns.find((c) => c.id === from)?.items.find((item) => item.id === id);",
  "  if (!card) return columns;",
  "  return columns.map((column) => {",
  "    const items = column.items.filter((item) => item.id !== id);",
  "    if (column.id === to) items.splice(index, 0, card);",
  "    return { ...column, items };",
  "  });",
  "}",
];

const REORDER = [
  "",
  "function reorder<T>(list: T[], from: number, to: number): T[] {",
  "  const next = [...list];",
  "  next.splice(to, 0, ...next.splice(from, 1));",
  "  return next;",
  "}",
];

const SORT_BY_POINTS = [
  "const sortByPoints = (id: string) =>",
  "  setColumns((all) =>",
  "    all.map((column) =>",
  "      column.id === id",
  "        ? { ...column, items: [...column.items].sort((a, b) => b.points - a.points) }",
  "        : column,",
  "    ),",
  "  );",
].join("\n  ");

const ADD_CARD = [
  "// Append a card, or open your own dialog here and append it when the form is sent.",
  "const addCard = (id: string) =>",
  "  setColumns((all) =>",
  "    all.map((column) =>",
  "      column.id === id",
  "        ? {",
  "            ...column,",
  `            items: [...column.items, { id: crypto.randomUUID(), title: "New task", points: 1 }],`,
  "          }",
  "        : column,",
  "    ),",
  "  );",
].join("\n  ");

/** The types, the data, and the helpers a sample's component reads. */
const data = (lang: Lang, { movable = false, points = false } = {}) => {
  const columns = tasks(lang).map(
    (column, c) =>
      `  { id: "${column.id}", title: "${column.title}", items: [${column.items
        .map((item, i) => {
          const size = points ? `, points: ${[3, 5, 2][(c + i) % 3]}` : "";
          return `{ id: "${item.id}", title: "${item.title}"${size} }`;
        })
        .join(", ")}] },`,
  );
  return [
    "interface Task {",
    "  id: string;",
    "  title: string;",
    ...(points ? ["  points: number;"] : []),
    "}",
    "",
    "const start: KanbanColumn<Task>[] = [",
    ...columns,
    "];",
    "",
    ...MOVE,
    ...(movable ? REORDER : []),
  ].join("\n");
};

const MOVABLE = "onColumnMove={({ from, to }) => setColumns((all) => reorder(all, from, to))}";

const board = (lang: Lang, lines: string[] = []) => [
  "<Kanban.Root",
  `  aria-label="${TEXT[lang].board}"`,
  "  columns={columns}",
  "  getLabel={(task) => task.title}",
  "  renderCard={(task) => task.title}",
  "  onMove={(move) => setColumns((all) => moveCard(all, move))}",
  ...lines.map((line) => `  ${line}`),
  "/>",
];

const file = (
  setup: TokenSetup,
  lang: Lang,
  name: string,
  body: string[],
  {
    state = [],
    extra = [],
    ...options
  }: { state?: string[]; extra?: string[]; movable?: boolean; points?: boolean } = {},
) =>
  exampleFile(
    name,
    [`import { useState } from "react";`, imp(setup), ...extra],
    body,
    ["const [columns, setColumns] = useState(start);", ...state],
    [data(lang, options)],
  );

export const kanbanDefinition = defineComponent({
  item: "kanban",
  imports: ["Kanban"],
  examples: [
    {
      id: "default",
      title: { id: "Sprint", en: "Sprint" },
      description: {
        id: "Papan sprint: kartu cerita buatan aplikasi, menu kolom dengan urutan, kolom yang bisa dipindah, dan onAddCard: tombol + di kepala kolom dan Tambah kartu di bawahnya. Di sini kartu langsung ditambahkan; untuk formulir sendiri, buka dialog di onAddCard dan tambahkan saat dikirim. Fokus pindah ke kartu baru hanya bila perubahan berikutnya menambah tepat satu kartu ke kolom itu selagi fokus tetap di tombol.",
        en: "A sprint board: story cards of the app's own, a column menu with sorting, columns that move, and onAddCard: a + in each header and Add card under each column. Here a card is appended at once; for your own form, open a dialog in onAddCard and add the card when it is sent. Focus moves to the new card only if your next change adds exactly one card to that column while focus is still on the button.",
      },
      uses: ["Kanban"],
      demo: (lang) => <Sprint lang={lang} />,
      code: (setup, lang) => [
        file(
          setup,
          lang,
          "SprintBoard",
          board(lang, [
            "columnMenu={(column) => [",
            "  {",
            `    id: "points",`,
            `    label: "${TEXT[lang].largest}",`,
            `    section: "${TEXT[lang].sort}",`,
            "    onSelect: () => sortByPoints(column.id),",
            "  },",
            "]}",
            "onAddCard={(column) => addCard(column.id)}",
            MOVABLE,
          ]),
          { state: [SORT_BY_POINTS, ADD_CARD], movable: true, points: true },
        ),
      ],
    },
    {
      id: "plain",
      title: { id: "Ringkas", en: "Shortest" },
      description: {
        id: "Kolom, cara menggambar kartu, dan cara memindahkannya: itu saja yang diperlukan.",
        en: "Columns, how to draw a card, and what a move does: that is all it needs.",
      },
      uses: ["Kanban"],
      demo: (lang) => <Plain lang={lang} movable={false} />,
      code: (setup, lang) => [file(setup, lang, "Tasks", board(lang))],
    },
    {
      id: "collapsed",
      title: { id: "Terlipat", en: "Collapsed" },
      description: {
        id: "defaultCollapsed melipat kolom jadi bilah; kartu yang ditahan di atasnya membukanya.",
        en: "defaultCollapsed folds columns into strips; a card held over one opens it.",
      },
      uses: ["Kanban"],
      demo: (lang) => <Plain lang={lang} collapsed={["todo", "done"]} />,
      code: (setup, lang) => [
        file(setup, lang, "FoldedTasks", board(lang, ['defaultCollapsed={["todo", "done"]}'])),
      ],
    },
    {
      id: "movable",
      title: { id: "Pindah kolom", en: "Column order" },
      description: {
        id: "Dengan onColumnMove, kolom bisa diseret dari kepalanya atau dipindah dari menunya.",
        en: "With onColumnMove, a column can be dragged by its header or moved from its menu.",
      },
      uses: ["Kanban"],
      demo: (lang) => <Plain lang={lang} />,
      code: (setup, lang) => [
        file(setup, lang, "MovableTasks", board(lang, [MOVABLE]), { movable: true }),
      ],
    },
    {
      id: "controlled",
      title: { id: "Terkendali", en: "Controlled" },
      description: {
        id: "collapsed dan onCollapsedChange memegang lipatan; onMove memberi tahu apa yang dipindah.",
        en: "collapsed and onCollapsedChange hold the folding; onMove says what was moved.",
      },
      uses: ["Kanban", "Button"],
      demo: (lang) => <Controlled lang={lang} />,
      code: (setup, lang) => [
        file(
          setup,
          lang,
          "ControlledTasks",
          [
            "<Button onClick={() => setCollapsed(columns.map((column) => column.id))}>",
            `  ${TEXT[lang].collapseAll}`,
            "</Button>",
            ...board(lang, ["collapsed={collapsed}", "onCollapsedChange={setCollapsed}"]),
          ],
          {
            state: ["const [collapsed, setCollapsed] = useState<string[]>([]);"],
            extra: [
              `import { Button } from "${isDefaultSetup(setup) ? "owsem-ui/base" : "@/components/owsem/button"}";`,
            ],
          },
        ),
      ],
    },
    {
      id: "empty",
      title: { id: "Kosong", en: "Empty" },
      description: {
        id: "Kolom tanpa kartu menunjukkan tempat menaruhnya.",
        en: "A column with no cards shows where to drop one.",
      },
      uses: ["Kanban"],
      demo: (lang) => <Plain lang={lang} columns={empty(lang)} />,
      code: (setup, lang) => [file(setup, lang, "NewBoard", board(lang))],
    },
  ],
  anatomy: {
    specimen: (lang) => {
      const columns = tasks(lang);
      return (
        <div className="demo-kanban demo-kanban-specimen">
          <Kanban.Root
            aria-label={TEXT[lang].board}
            columns={[
              {
                ...columns[0],
                // A phone leaves this title little room.
                title: lang === "id" ? "Baru" : TEXT[lang].todo,
                items: columns[0]?.items.slice(0, 1) ?? [],
              } as KanbanColumn<Task>,
              { id: "empty", title: TEXT[lang].ideas, items: [] },
              columns[2] as KanbanColumn<Task>,
            ]}
            defaultCollapsed={["done"]}
            renderCard={(task) => task.title}
            onAddCard={() => {}}
            onMove={() => {}}
          />
        </div>
      );
    },
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-kanban",
      note: { id: "Seluruh papan.", en: "The whole board." },
    },
    {
      name: "Column",
      selector: ".ow-kanban__column",
      note: { id: "Satu kolom, sebuah region bernama.", en: "One column, a named section." },
    },
    {
      name: "Header",
      selector: ".ow-kanban__header",
      note: {
        id: "Judul, jumlah, dan tombol; dengan onColumnMove, pegangan kolom.",
        en: "Title, count, and buttons; with onColumnMove, the column's handle.",
      },
    },
    {
      name: "Add",
      selector: ".ow-kanban__add",
      note: {
        id: "Tombol + di kepala kolom, dengan onAddCard.",
        en: "The + in the header, with onAddCard.",
      },
    },
    {
      name: "Count",
      selector: ".ow-kanban__count",
      note: { id: "Jumlah kartu.", en: "The number of cards." },
    },
    {
      name: "Card",
      selector: ".ow-kanban__card",
      note: {
        id: "Permukaan kartu; isinya milik aplikasi.",
        en: "The card's surface; what is in it is yours.",
      },
    },
    {
      name: "Empty",
      selector: ".ow-kanban__empty",
      note: { id: "Tempat di kolom kosong.", en: "The slot of a column with no cards." },
    },
    {
      name: "AddFooter",
      selector: ".ow-kanban__add-footer",
      note: {
        id: "Tombol Tambah kartu di bawah kolom, dengan onAddCard.",
        en: "Add card, under the column, with onAddCard.",
      },
    },
    {
      name: "Strip",
      selector: ".ow-kanban__strip",
      note: {
        id: "Kolom yang terlipat; klik membukanya.",
        en: "A collapsed column; a click opens it.",
      },
    },
  ],
});

export default function KanbanPage(props: ExamplePageProps) {
  return <ComponentPage {...props} definition={kanbanDefinition} />;
}
