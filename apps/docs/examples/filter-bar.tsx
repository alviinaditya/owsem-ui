"use client";

import { Avatar, Button, EmptyState, StatusDot } from "owsem-ui/base";
import {
  type Filter,
  FilterBar,
  type FilterBarLabels,
  type FilterField,
  filterItems,
  Table,
} from "owsem-ui/owsem";
import { type ReactElement, type ReactNode, useRef, useState } from "react";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile, importPath } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";
import { isDefaultSetup, type TokenSetup } from "@/lib/token-setup";

const TEXT = {
  id: {
    locale: "id-ID",
    tasks: "Tugas",
    task: "Tugas",
    status: "Status",
    assignee: "Penanggung jawab",
    priority: "Prioritas",
    labels: "Label",
    due: "Tenggat",
    todo: "Akan dikerjakan",
    doing: "Sedang dikerjakan",
    done: "Selesai",
    low: "Rendah",
    medium: "Sedang",
    high: "Tinggi",
    bug: "Bug",
    feature: "Fitur",
    design: "Desain",
    unassigned: "Belum ditugaskan",
    none: "Tidak ada tugas yang cocok",
    noneBody: "Longgarkan saringan untuk melihat tugas lagi.",
    reset: "Atur ulang tampilan",
    clear: "Hapus saringan",
    shown: (count: number, all: number) => `${count} dari ${all} tugas`,
    titles: [
      "Perbaiki pengalihan setelah masuk",
      "Rancang halaman pengaturan",
      "Ekspor laporan ke CSV",
      "Rapikan notifikasi surel",
      "Tambah mode gelap",
    ],
  },
  en: {
    locale: "en-US",
    tasks: "Tasks",
    task: "Task",
    status: "Status",
    assignee: "Assignee",
    priority: "Priority",
    labels: "Labels",
    due: "Due date",
    todo: "To do",
    doing: "In progress",
    done: "Done",
    low: "Low",
    medium: "Medium",
    high: "High",
    bug: "Bug",
    feature: "Feature",
    design: "Design",
    unassigned: "Unassigned",
    none: "No task matches",
    noneBody: "Loosen a filter to see tasks again.",
    reset: "Reset view",
    clear: "Clear filters",
    shown: (count: number, all: number) => `${count} of ${all} tasks`,
    titles: [
      "Fix the redirect after sign-in",
      "Design the settings page",
      "Export reports to CSV",
      "Tidy up email notifications",
      "Add a dark theme",
    ],
  },
};

/** The words the bar shows, in Indonesian, as the samples write them; English is the default. */
const ID_LABEL_LINES = [
  'filter: "Saring",',
  'searchFields: "Cari bidang…",',
  'search: "Cari…",',
  'empty: "Tidak ada hasil",',
  'clear: "Hapus",',
  `remove: (field) => \`Hapus saringan \${field}\`,`,
  'select: "Pilih",',
  `operator: (operator) => \`Operator: \${operator}\`,`,
  `values: (values) => \`Nilai: \${values}\`,`,
  `more: (count) => \`+\${count}\`,`,
  'is: "adalah",',
  'isNot: "bukan",',
  'isAnyOf: "salah satu dari",',
  'isNoneOf: "bukan salah satu dari",',
  'before: "sebelum",',
  'after: "sesudah",',
  'on: "pada",',
];

const ID_LABELS: FilterBarLabels = {
  filter: "Saring",
  searchFields: "Cari bidang…",
  search: "Cari…",
  empty: "Tidak ada hasil",
  clear: "Hapus",
  remove: (field) => `Hapus saringan ${field}`,
  select: "Pilih",
  operator: (operator) => `Operator: ${operator}`,
  values: (values) => `Nilai: ${values}`,
  more: (count) => `+${count}`,
  is: "adalah",
  isNot: "bukan",
  isAnyOf: "salah satu dari",
  isNoneOf: "bukan salah satu dari",
  before: "sebelum",
  after: "sesudah",
  on: "pada",
};

const barProps = (lang: Lang) =>
  lang === "id" ? { locale: TEXT.id.locale, labels: ID_LABELS } : {};

/** In Indonesian, the words a sample declares, and the props that pass them. */
const wordLines = (lang: Lang) =>
  lang === "id"
    ? [
        "const labels = {",
        ...ID_LABEL_LINES.map((line) => `  ${line}`),
        "} satisfies FilterBarLabels;",
        "",
      ]
    : [];
const barLines = (lang: Lang) => (lang === "id" ? ['  locale="id-ID"', "  labels={labels}"] : []);

type StatusId = "todo" | "doing" | "done";
type PriorityId = "low" | "medium" | "high";
type LabelId = "bug" | "feature" | "design";

interface Task {
  id: number;
  title: string;
  status: StatusId;
  assignee: string | null;
  priority: PriorityId;
  labels: LabelId[];
  due: string;
}

const ROWS: Omit<Task, "title">[] = [
  {
    id: 1,
    status: "doing",
    assignee: "nadia",
    priority: "high",
    labels: ["bug"],
    due: "2026-12-22",
  },
  {
    id: 2,
    status: "todo",
    assignee: "citra",
    priority: "medium",
    labels: ["design"],
    due: "2026-12-29",
  },
  {
    id: 3,
    status: "todo",
    assignee: null,
    priority: "low",
    labels: ["feature"],
    due: "2027-01-05",
  },
  {
    id: 4,
    status: "done",
    assignee: "nadia",
    priority: "low",
    labels: ["bug", "design"],
    due: "2026-12-18",
  },
  {
    id: 5,
    status: "doing",
    assignee: "bima",
    priority: "high",
    labels: ["feature", "design"],
    due: "2026-12-31",
  },
];
const tasksFor = (lang: Lang): Task[] =>
  ROWS.map((row, i) => ({ ...row, title: TEXT[lang].titles[i] as string }));

const PEOPLE = [
  { id: "nadia", label: "Nadia Pratama" },
  { id: "bima", label: "Bima Santoso" },
  { id: "citra", label: "Citra Lestari" },
];
const STATUS_TONE = { todo: "neutral", doing: "warning", done: "good" } as const;
const LABEL_TONE = { bug: "critical", feature: "accent", design: "warning" } as const;
const BARS = { low: 1, medium: 2, high: 3 };

const glyph = (children: ReactNode) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);
const ICONS = {
  status: glyph(<circle cx="12" cy="12" r="9" />),
  assignee: glyph(
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>,
  ),
  priority: glyph(<path d="M6 20v-4M12 20v-9M18 20V5" />),
  labels: glyph(<path d="M3 12V4h8l10 10-8 8zM7.5 8.5h.01" />),
  due: glyph(<path d="M4 6h16v15H4zM4 11h16M8 3v5M16 3v5" />),
};

const dotted = (tone: "neutral" | "warning" | "good" | "critical" | "accent", label: string) => (
  <>
    <StatusDot tone={tone} />
    {label}
  </>
);

/** Three ascending bars, as many of them solid as the priority is high. */
function PriorityIcon({ level }: { level: number }): ReactElement {
  return (
    // Sized here: outside a chip nothing else gives it a width.
    <svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {[0, 1, 2].map((bar) => (
        <rect
          key={bar}
          x={3 + bar * 7}
          y={14 - bar * 5}
          width="4"
          height={7 + bar * 5}
          rx="1"
          opacity={level > bar ? 1 : 0.25}
        />
      ))}
    </svg>
  );
}

function fieldsFor(lang: Lang): FilterField<Task>[] {
  const t = TEXT[lang];
  const choice = <Id extends StatusId | PriorityId | LabelId>(id: Id) => ({
    value: id,
    label: t[id],
  });
  return [
    {
      id: "status",
      label: t.status,
      icon: ICONS.status,
      type: "options",
      options: (["todo", "doing", "done"] as const).map(choice),
      renderOption: (o: { value: StatusId; label: string }) =>
        dotted(STATUS_TONE[o.value], o.label),
      getValue: (task) => task.status,
    },
    {
      id: "assignee",
      label: t.assignee,
      icon: ICONS.assignee,
      type: "options",
      // A task with no one is null, which no option can be: give it a value of its own.
      options: [{ id: "none", label: t.unassigned }, ...PEOPLE],
      renderOption: (person: (typeof PEOPLE)[number]) => (
        <>
          <Avatar.Root className="demo-picker-face" aria-hidden="true">
            <Avatar.Fallback>{person.label[0]}</Avatar.Fallback>
          </Avatar.Root>
          {person.label}
        </>
      ),
      getValue: (task) => task.assignee ?? "none",
    },
    {
      id: "priority",
      label: t.priority,
      icon: ICONS.priority,
      type: "options",
      options: (["low", "medium", "high"] as const).map(choice),
      getValue: (task) => task.priority,
    },
    {
      id: "labels",
      label: t.labels,
      icon: ICONS.labels,
      type: "options",
      options: (["bug", "feature", "design"] as const).map(choice),
      renderOption: (o: { value: LabelId; label: string }) => dotted(LABEL_TONE[o.value], o.label),
      getValue: (task) => task.labels,
    },
    { id: "due", label: t.due, icon: ICONS.due, type: "date", getValue: (task) => task.due },
  ];
}

const day = (lang: Lang, iso: string) =>
  new Intl.DateTimeFormat(TEXT[lang].locale, { month: "short", day: "numeric" }).format(
    new Date(`${iso}T00:00`),
  );

function Tasks({ lang, tasks }: { lang: Lang; tasks: Task[] }): ReactElement {
  const t = TEXT[lang];
  return (
    <Table.Root aria-label={t.tasks} size="sm">
      <Table.Header>
        <Table.Row>
          <Table.Head>{t.task}</Table.Head>
          <Table.Head>{t.status}</Table.Head>
          <Table.Head>{t.priority}</Table.Head>
          <Table.Head>{t.due}</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {tasks.map((task) => (
          <Table.Row key={task.id}>
            <Table.Cell>{task.title}</Table.Cell>
            <Table.Cell>
              <span className="demo-filter-status">
                {dotted(STATUS_TONE[task.status], t[task.status])}
              </span>
            </Table.Cell>
            <Table.Cell>
              <span className="demo-filter-status">
                <PriorityIcon level={BARS[task.priority]} />
                {t[task.priority]}
              </span>
            </Table.Cell>
            <Table.Cell>{day(lang, task.due)}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table.Root>
  );
}

/** The bar, and the tasks its filters keep. */
function Filtered({
  lang,
  initial = [],
  only,
}: {
  lang: Lang;
  initial?: Filter[];
  only?: string;
}): ReactElement {
  const all = tasksFor(lang);
  const fields = fieldsFor(lang).filter((field) => only === undefined || field.id === only);
  const [filters, setFilters] = useState(initial);
  const visible = filterItems(all, filters, fields);
  return (
    <div className="demo-filter">
      <FilterBar.Root
        fields={fields}
        value={filters}
        onValueChange={setFilters}
        {...barProps(lang)}
      />
      <Tasks lang={lang} tasks={visible} />
      <output className="demo-calendar-out">{TEXT[lang].shown(visible.length, all.length)}</output>
    </div>
  );
}

const IN_PLAY: Filter = {
  id: "status",
  field: "status",
  operator: "is",
  value: ["doing", "todo"],
};
const DUE_BEFORE: Filter = { id: "due", field: "due", operator: "before", value: ["2026-12-30"] };
const SAVED: Filter[] = [
  { id: "open", field: "status", operator: "is-not", value: ["done"] },
  { id: "urgent", field: "priority", operator: "is", value: ["high"] },
];

/** A saved view: the app holds the filters, and can put them back. */
function Controlled({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const all = tasksFor(lang);
  const fields = fieldsFor(lang);
  const [filters, setFilters] = useState<readonly Filter[]>(SAVED);
  return (
    <div className="demo-filter">
      <FilterBar.Root
        fields={fields}
        value={filters}
        onValueChange={setFilters}
        {...barProps(lang)}
      />
      <Tasks lang={lang} tasks={filterItems(all, filters, fields)} />
      <Button variant="outline" size="sm" onClick={() => setFilters(SAVED)}>
        {t.reset}
      </Button>
    </div>
  );
}

/** The parts by hand: a chip that shows its field as an icon, named for screen readers. */
function CustomChip({ lang }: { lang: Lang }) {
  const fields = fieldsFor(lang);
  return (
    <FilterBar.Root
      className="demo-filter-custom"
      fields={fields}
      defaultValue={SAVED}
      {...barProps(lang)}
    >
      <FilterBar.Add variant="outline" />
      <FilterBar.Chips>
        {(filter) => {
          const field = fields.find((one) => one.id === filter.field);
          return (
            <FilterBar.Chip filter={filter}>
              <FilterBar.Field>
                {field?.icon}
                <span className="visually-hidden">{field?.label}</span>
              </FilterBar.Field>
              <FilterBar.Operator />
              <FilterBar.Value />
              <FilterBar.Remove />
            </FilterBar.Chip>
          );
        }}
      </FilterBar.Chips>
      <FilterBar.Clear />
    </FilterBar.Root>
  );
}

const NOTHING: Filter[] = [
  { id: "status", field: "status", operator: "is", value: ["done"] },
  { id: "priority", field: "priority", operator: "is", value: ["high"] },
];

function EmptyResult({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const all = tasksFor(lang);
  const fields = fieldsFor(lang);
  const [filters, setFilters] = useState<readonly Filter[]>(NOTHING);
  const visible = filterItems(all, filters, fields);
  const bar = useRef<HTMLDivElement>(null);
  const clear = () => {
    // The button goes with the empty state; focus moves to where the filters are added.
    bar.current?.querySelector<HTMLElement>('[data-slot="filter-bar-add"]')?.focus();
    setFilters([]);
  };
  return (
    <div className="demo-filter">
      <FilterBar.Root
        ref={bar}
        fields={fields}
        value={filters}
        onValueChange={setFilters}
        {...barProps(lang)}
      />
      {visible.length > 0 ? (
        <Tasks lang={lang} tasks={visible} />
      ) : (
        <EmptyState.Root size="sm">
          <EmptyState.Title>{t.none}</EmptyState.Title>
          <EmptyState.Description>{t.noneBody}</EmptyState.Description>
          <EmptyState.Actions>
            <Button variant="outline" size="sm" onClick={clear}>
              {t.clear}
            </Button>
          </EmptyState.Actions>
        </EmptyState.Root>
      )}
    </div>
  );
}

/** One chip at rest, so Inspect finds every part. */
function Specimen({ lang }: { lang: Lang }) {
  return <FilterBar.Root fields={fieldsFor(lang)} defaultValue={[IN_PLAY]} {...barProps(lang)} />;
}

/** Any other setup comes from the owsem CLI, which copies the component into the project. */
const importLine = (setup: TokenSetup, lang: Lang, names = "FilterBar, type FilterField") =>
  `import { ${names}${lang === "id" ? ", type FilterBarLabels" : ""} } from "${
    isDefaultSetup(setup) ? "owsem-ui/owsem" : "@/components/owsem/filter-bar"
  }";`;

/** The fields of a code sample, outside its component. */
const fieldLines = (lang: Lang) => {
  const t = TEXT[lang];
  return [
    "interface Task {",
    "  id: number;",
    "  title: string;",
    "  status: string;",
    "  assignee: string | null;",
    "  labels: string[];",
    "  due: string;",
    "}",
    "",
    "const fields: FilterField<Task>[] = [",
    "  {",
    '    id: "status",',
    `    label: "${t.status}",`,
    '    type: "options",',
    "    options: [",
    `      { value: "todo", label: "${t.todo}" },`,
    `      { value: "doing", label: "${t.doing}" },`,
    `      { value: "done", label: "${t.done}" },`,
    "    ],",
    "    getValue: (task) => task.status,",
    "  },",
    "  {",
    '    id: "assignee",',
    `    label: "${t.assignee}",`,
    '    type: "options",',
    "    // A task with no one is null: give it a value of its own to choose it by.",
    `    options: [{ id: "none", label: "${t.unassigned}" }, { id: "nadia", label: "Nadia" }],`,
    '    getValue: (task) => task.assignee ?? "none",',
    "  },",
    "  {",
    '    id: "labels",',
    `    label: "${t.labels}",`,
    '    type: "options",',
    '    options: ["bug", "feature", "design"],',
    "    getValue: (task) => task.labels,",
    "  },",
    `  { id: "due", label: "${t.due}", type: "date", getValue: (task) => task.due },`,
    "];",
  ];
};

const state = (initial: string) => [
  `  const [filters, setFilters] = useState<Filter[]>(${initial});`,
];

const imports = (
  setup: TokenSetup,
  lang: Lang,
  names = "FilterBar, type FilterField, filterItems",
) => ['import { useState } from "react";', importLine(setup, lang, `type Filter, ${names}`)];

export const filterBarDefinition = defineComponent({
  item: "filter-bar",
  imports: ["FilterBar", "filterItems"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Tombol Saring di atas tabel tugas; filterItems menerapkan saringannya.",
        en: "The Filter button over a task table; filterItems applies the filters.",
      },
      uses: ["FilterBar", "Table"],
      demo: (lang) => <Filtered lang={lang} initial={[IN_PLAY]} />,
      code: (setup, lang) => [
        exampleFile(
          "TaskFilters",
          imports(setup, lang),
          [
            "<FilterBar.Root",
            "  fields={fields}",
            "  value={filters}",
            "  onValueChange={setFilters}",
            ...barLines(lang),
            "/>",
            "<ul>",
            "  {filterItems(tasks, filters, fields).map((task) => (",
            "    <li key={task.id}>{task.title}</li>",
            "  ))}",
            "</ul>",
          ],
          state('[{ id: "status", field: "status", operator: "is", value: ["doing", "todo"] }]'),
          [...wordLines(lang), ...fieldLines(lang), "", "declare const tasks: Task[];"],
        ),
      ],
    },
    {
      id: "dates",
      title: { id: "Tanggal", en: "Dates" },
      description: {
        id: "Bidang tanggal: sebelum, sesudah, atau pada satu hari dari kalender.",
        en: "A date field: before, after, or on a day from the calendar.",
      },
      uses: ["FilterBar", "Table"],
      demo: (lang) => <Filtered lang={lang} only="due" initial={[DUE_BEFORE]} />,
      code: (setup, lang) => [
        exampleFile(
          "DueFilter",
          imports(setup, lang),
          [
            "<FilterBar.Root",
            "  fields={fields}",
            "  value={filters}",
            "  onValueChange={setFilters}",
            ...barLines(lang),
            "/>",
            "<p>{filterItems(tasks, filters, fields).length}</p>",
          ],
          state('[{ id: "due", field: "due", operator: "before", value: ["2026-12-30"] }]'),
          [
            ...wordLines(lang),
            "interface Task {",
            "  due: string;",
            "}",
            "",
            "const fields: FilterField<Task>[] = [",
            `  { id: "due", label: "${TEXT[lang].due}", type: "date", getValue: (task) => task.due },`,
            "];",
            "",
            "declare const tasks: Task[];",
          ],
        ),
      ],
    },
    {
      id: "controlled",
      title: { id: "Terkontrol", en: "Controlled" },
      description: {
        id: "Saringan sebagai tampilan tersimpan yang bisa dikembalikan aplikasi.",
        en: "Filters as a saved view that the app can put back.",
      },
      uses: ["FilterBar", "Table", "Button"],
      demo: (lang) => <Controlled lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "SavedView",
          [
            `import { Button } from "${importPath(setup, "button")}";`,
            ...imports(setup, lang, "FilterBar, type FilterField"),
          ],
          [
            "<FilterBar.Root",
            "  fields={fields}",
            "  value={filters}",
            "  onValueChange={setFilters}",
            ...barLines(lang),
            "/>",
            "<Button onClick={() => setFilters(view)}>",
            `  ${TEXT[lang].reset}`,
            "</Button>",
          ],
          state("view"),
          [
            ...wordLines(lang),
            ...fieldLines(lang),
            "",
            "const view: Filter[] = [",
            '  { id: "open", field: "status", operator: "is-not", value: ["done"] },',
            "];",
          ],
        ),
      ],
    },
    {
      id: "custom-chip",
      title: { id: "Chip sendiri", en: "Custom chip" },
      description: {
        id: "Bagiannya disusun sendiri: chip yang menampilkan bidangnya sebagai ikon.",
        en: "The parts composed by hand: a chip that shows its field as an icon.",
      },
      uses: ["FilterBar"],
      demo: (lang) => <CustomChip lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "CompactFilters",
          ['import type { ReactNode } from "react";', importLine(setup, lang)],
          [
            `<FilterBar.Root fields={fields}${lang === "id" ? ' locale="id-ID" labels={labels}' : ""}>`,
            '  <FilterBar.Add variant="outline" />',
            "  <FilterBar.Chips>",
            "    {(filter) => {",
            "      const field = fields.find((one) => one.id === filter.field);",
            "      return (",
            "        <FilterBar.Chip filter={filter}>",
            "          <FilterBar.Field>",
            "            {icons[filter.field]}",
            '            <span className="sr-only">{field?.label}</span>',
            "          </FilterBar.Field>",
            "          <FilterBar.Operator />",
            "          <FilterBar.Value />",
            "          <FilterBar.Remove />",
            "        </FilterBar.Chip>",
            "      );",
            "    }}",
            "  </FilterBar.Chips>",
            "  <FilterBar.Clear />",
            "</FilterBar.Root>",
          ],
          [],
          [
            ...wordLines(lang),
            ...fieldLines(lang),
            "",
            "const icons: Record<string, ReactNode> = {",
            "  status: (",
            '    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">',
            '      <circle cx="12" cy="12" r="9" />',
            "    </svg>",
            "  ),",
            "  due: (",
            '    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">',
            '      <path d="M4 6h16v15H4zM4 11h16M8 3v5M16 3v5" />',
            "    </svg>",
            "  ),",
            "};",
          ],
        ),
      ],
    },
    {
      id: "empty-result",
      title: { id: "Tanpa hasil", en: "Empty result" },
      description: {
        id: "Empty State ketika tidak ada yang cocok, dengan cara keluar.",
        en: "An Empty State when nothing matches, with a way out.",
      },
      uses: ["FilterBar", "EmptyState", "Button"],
      demo: (lang) => <EmptyResult lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        const root = lang === "id" ? ' locale="id-ID" labels={labels}' : "";
        return [
          exampleFile(
            "NoMatch",
            [
              `import { Button } from "${importPath(setup, "button")}";`,
              `import { EmptyState } from "${importPath(setup, "empty-state")}";`,
              ...imports(setup, lang).map((line) =>
                line.replace("{ useState }", "{ useRef, useState }"),
              ),
            ],
            [
              `<FilterBar.Root ref={bar} fields={fields} value={filters} onValueChange={setFilters}${root} />`,
              "{filterItems(tasks, filters, fields).length === 0 ? (",
              "  <EmptyState.Root>",
              `    <EmptyState.Title>${t.none}</EmptyState.Title>`,
              `    <EmptyState.Description>${t.noneBody}</EmptyState.Description>`,
              "    <EmptyState.Actions>",
              "      <Button",
              "        onClick={() => {",
              "          // Focus moves to the Filter button, as this one goes.",
              "          bar.current?.querySelector<HTMLElement>('[data-slot=\"filter-bar-add\"]')?.focus();",
              "          setFilters([]);",
              "        }}",
              "      >",
              `        ${t.clear}`,
              "      </Button>",
              "    </EmptyState.Actions>",
              "  </EmptyState.Root>",
              ") : null}",
            ],
            [
              ...state('[{ id: "status", field: "status", operator: "is", value: ["done"] }]'),
              "  const bar = useRef<HTMLDivElement>(null);",
            ],
            [...wordLines(lang), ...fieldLines(lang), "", "declare const tasks: Task[];"],
          ),
        ];
      },
    },
  ],
  anatomy: {
    specimen: (lang) => <Specimen lang={lang} />,
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-filter-bar",
      note: {
        id: "Satu baris yang membungkus; menyimpan bidang dan saringan.",
        en: "One wrapping row; it holds the fields and the filters.",
      },
    },
    {
      name: "Add",
      selector: ".ow-filter-bar__add",
      note: {
        id: "Button yang memilih bidang lalu nilainya, dengan jumlah saringan.",
        en: "A Button that picks a field, then its values, with the number of filters.",
      },
    },
    {
      name: "Chip",
      selector: ".ow-filter-bar__chip",
      note: {
        id: "Satu saringan sebagai grup bersegmen.",
        en: "One filter as a group of segments.",
      },
    },
    {
      name: "Field",
      selector: ".ow-filter-bar__field",
      note: { id: "Yang disaring, sebagai teks.", en: "What is filtered, as text." },
    },
    {
      name: "Operator",
      selector: ".ow-filter-bar__operator",
      note: { id: "Cara mencocokkan.", en: "How it matches." },
      tokens: { "--ow-muted": "--_muted" },
    },
    {
      name: "Value",
      selector: ".ow-filter-bar__value",
      note: {
        id: "Yang disaring; membuka pilihan atau kalender.",
        en: "What is filtered for; it opens the options or the calendar.",
      },
      tokens: { "--ow-focus": "--_focus" },
    },
    {
      name: "Remove",
      selector: ".ow-filter-bar__remove",
      note: { id: "Membuang saringannya.", en: "Removes the filter." },
      tokens: { "--ow-muted": "--_muted" },
    },
    {
      name: "Clear",
      selector: ".ow-filter-bar__clear",
      note: { id: "Membuang semuanya.", en: "Removes them all." },
    },
  ],
});

export default function FilterBarPage(props: ExamplePageProps) {
  return <ComponentPage definition={filterBarDefinition} {...props} />;
}
