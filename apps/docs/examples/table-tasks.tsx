"use client";

// Table's examples of groups that fold, the add row, column visibility, and the task list that
// puts them together.

import { Avatar, Badge, type BadgeTone, Button, Checkbox, Menu } from "owsem-ui/base";
import { Table } from "owsem-ui/owsem";
import { type CSSProperties, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { exampleFile, importPath, literal } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";
import { isDefaultSetup, type TokenSetup, withPrefix } from "@/lib/token-setup";

const TEXT = {
  id: {
    caption: "Tugas tim",
    task: "Tugas",
    owner: "Penanggung jawab",
    columns: "Kolom",
    addTask: "Tambah tugas",
    newTask: "Tugas baru",
    selectAll: "Pilih semua tugas",
    select: "Pilih",
    opened: "Dibuka:",
    priority: "Prioritas",
    assignee: "Penanggung jawab",
    due: "Tenggat",
    labels: "Label",
    statuses: ["Akan dikerjakan", "Dikerjakan", "Ditinjau", "Selesai"],
    levels: ["Rendah", "Sedang", "Tinggi"],
    tags: { design: "Desain", api: "API", bug: "Bug", docs: "Dokumen" },
    tasks: [
      "Rancang halaman harga",
      "Tulis panduan memulai",
      "Uji alur pembayaran",
      "Perbaiki galat unggah foto",
      "Sambungkan API pencarian",
      "Tinjau teks notifikasi",
      "Periksa kontras tema gelap",
      "Siapkan rilis versi 2",
      "Rapikan ikon navigasi",
    ],
    dates: ["2 Des", "5 Des", "9 Des", "3 Des", "4 Des", "1 Des", "28 Nov", "24 Nov", "20 Nov"],
  },
  en: {
    caption: "Team tasks",
    task: "Task",
    owner: "Owner",
    columns: "Columns",
    addTask: "Add task",
    newTask: "New task",
    selectAll: "Select all tasks",
    select: "Select",
    opened: "Opened:",
    priority: "Priority",
    assignee: "Assignee",
    due: "Due date",
    labels: "Labels",
    statuses: ["To do", "In progress", "Review", "Done"],
    levels: ["Low", "Medium", "High"],
    tags: { design: "Design", api: "API", bug: "Bug", docs: "Docs" },
    tasks: [
      "Design the pricing page",
      "Write the getting started guide",
      "Test the checkout flow",
      "Fix the photo upload error",
      "Connect the search API",
      "Review the notification copy",
      "Check contrast in the dark theme",
      "Prepare the version 2 release",
      "Tidy the navigation icons",
    ],
    dates: ["Dec 2", "Dec 5", "Dec 9", "Dec 3", "Dec 4", "Dec 1", "Nov 28", "Nov 24", "Nov 20"],
  },
} satisfies Record<Lang, Record<string, unknown>>;

type Tag = keyof (typeof TEXT)["en"]["tags"];

interface Task {
  id: string;
  title: string;
  status: number;
  priority: number;
  owner: string;
  due: string;
  tag: Tag;
}

const PEOPLE = ["Maya Hassan", "Ray Porter", "Dee Lester"];
const TAG_TONES: Record<Tag, BadgeTone> = {
  design: "accent",
  api: "neutral",
  bug: "critical",
  docs: "good",
};
const STATUS = [0, 0, 0, 1, 1, 2, 2, 3, 3];
const PRIORITY = [2, 0, 1, 2, 1, 0, 1, 2, 0];
const OWNER = [0, 1, 2, 1, 2, 0, 2, 0, 1];
const TAGS: Tag[] = ["design", "docs", "bug", "bug", "api", "docs", "design", "api", "design"];

const tasksOf = (lang: Lang): Task[] =>
  TEXT[lang].tasks.map((title, i) => ({
    id: `T-${i + 1}`,
    title,
    status: STATUS[i] as number,
    priority: PRIORITY[i] as number,
    owner: PEOPLE[OWNER[i] as number] as string,
    due: TEXT[lang].dates[i] as string,
    tag: TAGS[i] as Tag,
  }));

const initials = (name: string) =>
  name
    .split(" ")
    .map((word) => word[0])
    .join("");

/** To do is a dashed ring, in progress half full, review three quarters, and done is checked. */
function StatusIcon({ status }: { status: number }) {
  return (
    <svg className="demo-tasks-status" data-status={status} viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="6" fill="none" strokeDasharray={status === 0 ? "2.4 2.3" : "none"} />
      {status === 1 ? <path d="M8 4.5a3.5 3.5 0 0 1 0 7z" /> : null}
      {status === 2 ? <path d="M8 4.5a3.5 3.5 0 1 1-3.5 3.5H8z" /> : null}
      {status === 3 ? <path className="demo-tasks-check" d="m5.5 8.2 1.8 1.8 3.2-3.8" /> : null}
    </svg>
  );
}

/** Three bars that climb, as many lit as the priority. */
function Priority({ level, label }: { level: number; label: string }) {
  return (
    <span className="demo-tasks-priority" role="img" aria-label={label} title={label}>
      {[0, 1, 2].map((bar) => (
        <span key={bar} data-on={bar <= level ? "" : undefined} />
      ))}
    </span>
  );
}

type Column = "priority" | "assignee" | "due" | "labels";
const COLUMNS: Column[] = ["priority", "assignee", "due", "labels"];

const WIDTH: CSSProperties = { inlineSize: 680 };
const NARROW: CSSProperties = { inlineSize: 520 };

/** Tasks by status, in groups that fold, with a column menu, selection, and an add row. */
function TaskList({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [tasks, setTasks] = useState(() => tasksOf(lang));
  const [hidden, setHidden] = useState<Column[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [opened, setOpened] = useState("");
  const off = new Set(hidden);
  const picked = new Set(selected);
  const shown = COLUMNS.filter((column) => !off.has(column));
  const all = tasks.length > 0 && selected.length === tasks.length;
  const add = (status: number) =>
    setTasks((current) => [
      ...current,
      {
        id: `T-${current.length + 1}`,
        title: `${t.newTask} ${current.length + 1}`,
        status,
        priority: 0,
        owner: PEOPLE[0] as string,
        due: t.dates[0] as string,
        tag: "docs",
      },
    ]);
  return (
    <div className="demo-tasks" style={WIDTH}>
      <div className="demo-tasks-bar">
        <span className="demo-tasks-opened" role="status">
          {opened ? `${t.opened} ${opened}` : ""}
        </span>
        <Menu.Root size="sm">
          <Menu.Trigger
            render={
              <Button variant="outline" size="sm" endIcon={<Icon name="chevron-down" />}>
                {t.columns}
              </Button>
            }
          />
          <Menu.Popup>
            {COLUMNS.map((column) => (
              <Menu.CheckboxItem
                key={column}
                checked={!off.has(column)}
                onCheckedChange={(checked) =>
                  setHidden((current) =>
                    checked ? current.filter((item) => item !== column) : [...current, column],
                  )
                }
              >
                <Menu.CheckboxItemIndicator />
                {t[column]}
              </Menu.CheckboxItem>
            ))}
          </Menu.Popup>
        </Menu.Root>
      </div>
      <Table.Root nowrap aria-label={t.caption}>
        <Table.Header>
          <Table.Row>
            <Table.Head fit>
              <Checkbox.Root
                size="sm"
                aria-label={t.selectAll}
                checked={all}
                indeterminate={!all && selected.length > 0}
                onCheckedChange={(checked) =>
                  setSelected(checked ? tasks.map((task) => task.id) : [])
                }
              />
            </Table.Head>
            <Table.Head>{t.task}</Table.Head>
            {shown.map((column) => (
              <Table.Head key={column}>{t[column]}</Table.Head>
            ))}
          </Table.Row>
        </Table.Header>
        {t.statuses.map((name, status) => {
          const group = tasks.filter((task) => task.status === status);
          return (
            <Table.Group key={name}>
              <Table.GroupLabel count={group.length}>
                <span className="demo-tasks-group">
                  <StatusIcon status={status} />
                  {name}
                </span>
              </Table.GroupLabel>
              {group.map((task) => (
                <Table.Row key={task.id} selected={picked.has(task.id)}>
                  <Table.Cell fit>
                    <Checkbox.Root
                      size="sm"
                      aria-label={`${t.select} ${task.title}`}
                      checked={picked.has(task.id)}
                      onCheckedChange={(checked) =>
                        setSelected((current) =>
                          checked ? [...current, task.id] : current.filter((id) => id !== task.id),
                        )
                      }
                    />
                  </Table.Cell>
                  <Table.Cell>
                    <Table.RowAction onClick={() => setOpened(task.title)}>
                      {task.title}
                    </Table.RowAction>
                  </Table.Cell>
                  {shown.map((column) => (
                    <Table.Cell key={column}>
                      {column === "priority" ? (
                        <Priority level={task.priority} label={t.levels[task.priority] as string} />
                      ) : column === "assignee" ? (
                        <span className="demo-tasks-owner">
                          <Avatar.Root className="demo-tasks-avatar" aria-hidden="true">
                            <Avatar.Fallback>{initials(task.owner)}</Avatar.Fallback>
                          </Avatar.Root>
                          {task.owner}
                        </span>
                      ) : column === "due" ? (
                        task.due
                      ) : (
                        <Badge size="sm" tone={TAG_TONES[task.tag]}>
                          {t.tags[task.tag]}
                        </Badge>
                      )}
                    </Table.Cell>
                  ))}
                </Table.Row>
              ))}
              <Table.AddRow onClick={() => add(status)}>{t.addTask}</Table.AddRow>
            </Table.Group>
          );
        })}
      </Table.Root>
    </div>
  );
}

/** Two groups that fold, the second folded at first. */
function Folding({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const tasks = tasksOf(lang);
  return (
    <Table.Root style={NARROW} aria-label={t.caption}>
      <Table.Header>
        <Table.Row>
          <Table.Head>{t.task}</Table.Head>
          <Table.Head>{t.owner}</Table.Head>
          <Table.Head>{t.due}</Table.Head>
        </Table.Row>
      </Table.Header>
      {[0, 1].map((status) => {
        const group = tasks.filter((task) => task.status === status);
        return (
          <Table.Group key={status} defaultOpen={status === 0}>
            <Table.GroupLabel count={group.length}>{t.statuses[status]}</Table.GroupLabel>
            {group.map((task) => (
              <Table.Row key={task.id}>
                <Table.Cell>{task.title}</Table.Cell>
                <Table.Cell>{task.owner}</Table.Cell>
                <Table.Cell>{task.due}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Group>
        );
      })}
    </Table.Root>
  );
}

/** A list that grows from its last row. */
function Adding({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [titles, setTitles] = useState(() => t.tasks.slice(0, 2));
  return (
    <Table.Root style={NARROW} aria-label={t.caption}>
      <Table.Header>
        <Table.Row>
          <Table.Head>{t.task}</Table.Head>
          <Table.Head>{t.owner}</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {titles.map((title, i) => (
          <Table.Row key={title}>
            <Table.Cell>{title}</Table.Cell>
            <Table.Cell>{PEOPLE[i % 3]}</Table.Cell>
          </Table.Row>
        ))}
        <Table.AddRow
          onClick={() => setTitles((current) => [...current, `${t.newTask} ${current.length + 1}`])}
        >
          {t.addTask}
        </Table.AddRow>
      </Table.Body>
    </Table.Root>
  );
}

/** Columns shown and hidden from a menu of checkbox items. */
function Columns({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [hidden, setHidden] = useState<Column[]>([]);
  const off = new Set(hidden);
  const shown = (["assignee", "due"] as const).filter((column) => !off.has(column));
  const value = (task: Task, column: "assignee" | "due") =>
    column === "assignee" ? task.owner : task.due;
  return (
    <div className="demo-tasks" style={NARROW}>
      <div className="demo-tasks-bar">
        <Menu.Root size="sm">
          <Menu.Trigger
            render={
              <Button variant="outline" size="sm" endIcon={<Icon name="chevron-down" />}>
                {t.columns}
              </Button>
            }
          />
          <Menu.Popup>
            {(["assignee", "due"] as const).map((column) => (
              <Menu.CheckboxItem
                key={column}
                checked={!off.has(column)}
                onCheckedChange={(checked) =>
                  setHidden((current) =>
                    checked ? current.filter((item) => item !== column) : [...current, column],
                  )
                }
              >
                <Menu.CheckboxItemIndicator />
                {t[column]}
              </Menu.CheckboxItem>
            ))}
          </Menu.Popup>
        </Menu.Root>
      </div>
      <Table.Root aria-label={t.caption}>
        <Table.Header>
          <Table.Row>
            <Table.Head>{t.task}</Table.Head>
            {shown.map((column) => (
              <Table.Head key={column}>{t[column]}</Table.Head>
            ))}
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {tasksOf(lang)
            .slice(0, 3)
            .map((task) => (
              <Table.Row key={task.id}>
                <Table.Cell>{task.title}</Table.Cell>
                {shown.map((column) => (
                  <Table.Cell key={column}>{value(task, column)}</Table.Cell>
                ))}
              </Table.Row>
            ))}
        </Table.Body>
      </Table.Root>
    </div>
  );
}

const tableImport = (setup: TokenSetup) =>
  `import { Table } from "${isDefaultSetup(setup) ? "owsem-ui/owsem" : "@/components/owsem/table"}";`;

/** The column menu, the same in both samples. */
const menuLines = (lang: Lang) => [
  '<Menu.Root size="sm">',
  "  <Menu.Trigger",
  "    render={",
  '      <Button variant="outline" size="sm" endIcon={<ChevronDown />}>',
  `        ${TEXT[lang].columns}`,
  "      </Button>",
  "    }",
  "  />",
  "  <Menu.Popup>",
  "    {COLUMNS.map((column) => (",
  "      <Menu.CheckboxItem",
  "        key={column.id}",
  "        checked={!off.has(column.id)}",
  "        onCheckedChange={(checked) =>",
  "          setHidden((current) =>",
  "            checked ? current.filter((id) => id !== column.id) : [...current, column.id],",
  "          )",
  "        }",
  "      >",
  "        <Menu.CheckboxItemIndicator />",
  "        {column.label}",
  "      </Menu.CheckboxItem>",
  "    ))}",
  "  </Menu.Popup>",
  "</Menu.Root>",
];

const sampleTasks = (lang: Lang, count: number) =>
  tasksOf(lang)
    .slice(0, count)
    .map((task) => `  ${literal(task)},`);

const TASKS_CSS = `.tasks {
  display: grid;
  gap: 12px;
}

.tasks-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.tasks-opened {
  color: var(--ow-muted);
  font-size: 0.8125rem;
}

.tasks-bar > button {
  margin-inline-start: auto;
}

.tasks-group,
.tasks-owner {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

/* A ring by status: dashed, half, three quarters, and checked. */
.tasks-status {
  inline-size: 14px;
  block-size: 14px;
  fill: currentColor;
  stroke: currentColor;
  stroke-width: 1.5;
}

.tasks-status path {
  stroke: none;
}

.tasks-status[data-status="1"] {
  color: var(--ow-warning);
}

.tasks-status[data-status="2"] {
  color: var(--ow-accent);
}

.tasks-status[data-status="3"] {
  color: var(--ow-good);
}

.tasks-status .tasks-check {
  fill: none;
  stroke: currentColor;
}

/* Three bars that climb. */
.tasks-priority {
  display: inline-flex;
  align-items: flex-end;
  gap: 2px;
  block-size: 12px;
}

.tasks-priority > span {
  inline-size: 3px;
  block-size: 4px;
  border-radius: 1px;
  background: color-mix(in oklab, var(--ow-fg) 18%, transparent);
}

.tasks-priority > span:nth-child(2) {
  block-size: 8px;
}

.tasks-priority > span:nth-child(3) {
  block-size: 12px;
}

.tasks-priority > span[data-on] {
  background: var(--ow-fg);
}

.tasks-avatar {
  inline-size: 20px;
  block-size: 20px;
  font-size: 0.625rem;
}`;

function taskListSample(setup: TokenSetup, lang: Lang) {
  const t = TEXT[lang];
  const columns = COLUMNS.map((id) => `  { id: "${id}", label: ${JSON.stringify(t[id])} },`);
  const component = exampleFile(
    "Tasks",
    [
      'import { ChevronDown } from "lucide-react";',
      'import { useState } from "react";',
      `import { Avatar } from "${importPath(setup, "avatar")}";`,
      `import { Badge } from "${importPath(setup, "badge")}";`,
      `import { Button } from "${importPath(setup, "button")}";`,
      `import { Checkbox } from "${importPath(setup, "checkbox")}";`,
      `import { Menu } from "${importPath(setup, "menu")}";`,
      tableImport(setup),
      'import "./tasks.css";',
    ],
    [
      '<div className="tasks">',
      '  <div className="tasks-bar">',
      '    <span className="tasks-opened" role="status">',
      `      {opened ? \`${t.opened} \${opened}\` : ""}`,
      "    </span>",
      ...menuLines(lang).map((line) => `    ${line}`),
      "  </div>",
      `  <Table.Root nowrap aria-label="${t.caption}">`,
      "    <Table.Header>",
      "      <Table.Row>",
      "        <Table.Head fit>",
      "          <Checkbox.Root",
      '            size="sm"',
      `            aria-label="${t.selectAll}"`,
      "            checked={all}",
      "            indeterminate={!all && selected.length > 0}",
      "            onCheckedChange={(checked) =>",
      "              setSelected(checked ? tasks.map((task) => task.id) : [])",
      "            }",
      "          />",
      "        </Table.Head>",
      `        <Table.Head>${t.task}</Table.Head>`,
      "        {shown.map((column) => (",
      "          <Table.Head key={column.id}>{column.label}</Table.Head>",
      "        ))}",
      "      </Table.Row>",
      "    </Table.Header>",
      "    {STATUSES.map((name, status) => {",
      "      const group = tasks.filter((task) => task.status === status);",
      "      return (",
      "        <Table.Group key={name}>",
      "          <Table.GroupLabel count={group.length}>",
      '            <span className="tasks-group">',
      "              <StatusIcon status={status} />",
      "              {name}",
      "            </span>",
      "          </Table.GroupLabel>",
      "          {group.map((task) => (",
      "            <Table.Row key={task.id} selected={picked.has(task.id)}>",
      "              <Table.Cell fit>",
      "                <Checkbox.Root",
      '                  size="sm"',
      `                  aria-label={\`${t.select} \${task.title}\`}`,
      "                  checked={picked.has(task.id)}",
      "                  onCheckedChange={(checked) => select(task.id, checked)}",
      "                />",
      "              </Table.Cell>",
      "              <Table.Cell>",
      "                <Table.RowAction onClick={() => setOpened(task.title)}>",
      "                  {task.title}",
      "                </Table.RowAction>",
      "              </Table.Cell>",
      "              {shown.map((column) => (",
      "                <Table.Cell key={column.id}>{value(task, column.id)}</Table.Cell>",
      "              ))}",
      "            </Table.Row>",
      "          ))}",
      `          <Table.AddRow onClick={() => add(status)}>${t.addTask}</Table.AddRow>`,
      "        </Table.Group>",
      "      );",
      "    })}",
      "  </Table.Root>",
      "</div>",
    ],
    [
      "  const [tasks, setTasks] = useState(TASKS);",
      "  const [hidden, setHidden] = useState<string[]>([]);",
      "  const [selected, setSelected] = useState<string[]>([]);",
      '  const [opened, setOpened] = useState("");',
      "  const picked = new Set(selected);",
      "  const off = new Set(hidden);",
      "  const shown = COLUMNS.filter((column) => !off.has(column.id));",
      "  const all = tasks.length > 0 && selected.length === tasks.length;",
      "  const select = (id: string, checked: boolean) =>",
      "    setSelected((current) => (checked ? [...current, id] : current.filter((x) => x !== id)));",
      "  const add = (status: number) =>",
      "    setTasks((current) => [",
      "      ...current,",
      "      {",
      "        id: `T-${current.length + 1}`,",
      `        title: \`${t.newTask} \${current.length + 1}\`,`,
      "        status,",
      "        priority: 0,",
      `        owner: ${JSON.stringify(PEOPLE[0])},`,
      `        due: ${JSON.stringify(t.dates[0])},`,
      '        tag: "docs",',
      "      },",
      "    ]);",
    ],
    [
      `const STATUSES = ${literal(t.statuses)};`,
      `const LEVELS = ${literal(t.levels)};`,
      "const COLUMNS = [",
      ...columns,
      "];",
      `const TAGS = ${literal(t.tags)} as Record<string, string>;`,
      'const TONES = { design: "accent", api: "neutral", bug: "critical", docs: "good" } as const;',
      "const TASKS = [",
      ...sampleTasks(lang, 9),
      "];",
      "",
      "function StatusIcon({ status }: { status: number }) {",
      "  return (",
      '    <svg className="tasks-status" data-status={status} viewBox="0 0 16 16" aria-hidden="true">',
      '      <circle cx="8" cy="8" r="6" fill="none" strokeDasharray={status === 0 ? "2.4 2.3" : "none"} />',
      '      {status === 1 ? <path d="M8 4.5a3.5 3.5 0 0 1 0 7z" /> : null}',
      '      {status === 2 ? <path d="M8 4.5a3.5 3.5 0 1 1-3.5 3.5H8z" /> : null}',
      '      {status === 3 ? <path className="tasks-check" d="m5.5 8.2 1.8 1.8 3.2-3.8" /> : null}',
      "    </svg>",
      "  );",
      "}",
      "",
      "function value(task: (typeof TASKS)[number], column: string) {",
      '  if (column === "due") return task.due;',
      '  if (column === "priority") {',
      "    return (",
      '      <span className="tasks-priority" role="img" aria-label={LEVELS[task.priority]}>',
      "        {[0, 1, 2].map((bar) => (",
      '          <span key={bar} data-on={bar <= task.priority ? "" : undefined} />',
      "        ))}",
      "      </span>",
      "    );",
      "  }",
      '  if (column === "assignee") {',
      "    return (",
      '      <span className="tasks-owner">',
      '        <Avatar.Root className="tasks-avatar" aria-hidden="true">',
      '          <Avatar.Fallback>{task.owner.split(" ").map((word) => word[0]).join("")}</Avatar.Fallback>',
      "        </Avatar.Root>",
      "        {task.owner}",
      "      </span>",
      "    );",
      "  }",
      "  return (",
      '    <Badge size="sm" tone={TONES[task.tag as keyof typeof TONES]}>',
      "      {TAGS[task.tag]}",
      "    </Badge>",
      "  );",
      "}",
    ],
  );
  return [component, { name: "tasks.css", code: withPrefix(TASKS_CSS, setup.prefix) }];
}

export const taskExamples = [
  {
    id: "task-list",
    title: { id: "Daftar tugas", en: "Task list" },
    description: {
      id: "Semuanya dalam satu daftar: Group per status dengan jumlahnya, AddRow di tiap grup, menu kolom dari Menu.CheckboxItem, pilih semua, baris terpilih, dan RowAction yang membuat baris bisa diklik.",
      en: "All of it in one list: a Group per status with its count, an AddRow in each, a column menu of Menu.CheckboxItem, select-all, selected rows, and a RowAction that makes the row clickable.",
    },
    uses: ["Table", "Menu", "Button", "Checkbox", "Avatar", "Badge"],
    demo: (lang: Lang) => <TaskList lang={lang} />,
    code: (setup: TokenSetup, lang: Lang) => taskListSample(setup, lang),
  },
  {
    id: "collapsible-groups",
    title: { id: "Grup yang melipat", en: "Collapsible groups" },
    description: {
      id: "Di dalam Table.Group, GroupLabel menjadi tombol yang melipat barisnya, dengan jumlah di sampingnya. Kolom tidak pernah bergeser.",
      en: "In a Table.Group the GroupLabel is a button that folds its rows, with a count beside it. The columns never move.",
    },
    uses: ["Table"],
    demo: (lang: Lang) => <Folding lang={lang} />,
    code: (setup: TokenSetup, lang: Lang) => {
      const t = TEXT[lang];
      const rows = tasksOf(lang)
        .filter((task) => task.status < 2)
        .map(({ title, status, owner, due }) => `  ${literal({ title, status, owner, due })},`);
      return [
        exampleFile(
          "Tasks",
          [tableImport(setup)],
          [
            `<Table.Root aria-label="${t.caption}">`,
            "  <Table.Header>",
            "    <Table.Row>",
            `      <Table.Head>${t.task}</Table.Head>`,
            `      <Table.Head>${t.owner}</Table.Head>`,
            `      <Table.Head>${t.due}</Table.Head>`,
            "    </Table.Row>",
            "  </Table.Header>",
            "  {STATUSES.map((name, status) => {",
            "    const group = tasks.filter((task) => task.status === status);",
            "    return (",
            "      <Table.Group key={name} defaultOpen={status === 0}>",
            "        <Table.GroupLabel count={group.length}>{name}</Table.GroupLabel>",
            "        {group.map((task) => (",
            "          <Table.Row key={task.title}>",
            "            <Table.Cell>{task.title}</Table.Cell>",
            "            <Table.Cell>{task.owner}</Table.Cell>",
            "            <Table.Cell>{task.due}</Table.Cell>",
            "          </Table.Row>",
            "        ))}",
            "      </Table.Group>",
            "    );",
            "  })}",
            "</Table.Root>",
          ],
          [],
          [
            `const STATUSES = ${literal(t.statuses.slice(0, 2))};`,
            "const tasks = [",
            ...rows,
            "];",
          ],
        ),
      ];
    },
  },
  {
    id: "add-row",
    title: { id: "Baris tambah", en: "Add row" },
    description: {
      id: "Table.AddRow adalah baris terakhir berisi satu tombol tenang selebar tabel.",
      en: "Table.AddRow is a last row holding one quiet button across the table.",
    },
    uses: ["Table"],
    demo: (lang: Lang) => <Adding lang={lang} />,
    code: (setup: TokenSetup, lang: Lang) => {
      const t = TEXT[lang];
      return [
        exampleFile(
          "Tasks",
          ['import { useState } from "react";', tableImport(setup)],
          [
            `<Table.Root aria-label="${t.caption}">`,
            "  <Table.Header>",
            "    <Table.Row>",
            `      <Table.Head>${t.task}</Table.Head>`,
            `      <Table.Head>${t.owner}</Table.Head>`,
            "    </Table.Row>",
            "  </Table.Header>",
            "  <Table.Body>",
            "    {titles.map((title, i) => (",
            "      <Table.Row key={title}>",
            "        <Table.Cell>{title}</Table.Cell>",
            "        <Table.Cell>{PEOPLE[i % 3]}</Table.Cell>",
            "      </Table.Row>",
            "    ))}",
            "    <Table.AddRow",
            "      onClick={() =>",
            `        setTitles((current) => [...current, \`${t.newTask} \${current.length + 1}\`])`,
            "      }",
            "    >",
            `      ${t.addTask}`,
            "    </Table.AddRow>",
            "  </Table.Body>",
            "</Table.Root>",
          ],
          [`  const [titles, setTitles] = useState(${literal(t.tasks.slice(0, 2))});`],
          [`const PEOPLE = ${literal(PEOPLE)};`],
        ),
      ];
    },
  },
  {
    id: "columns",
    title: { id: "Menyembunyikan kolom", en: "Hiding columns" },
    description: {
      id: "Menu dengan CheckboxItem menyimpan kolom yang disembunyikan; kolom itu tidak digambar, jadi tidak ada sel kosong, juga saat bertumpuk.",
      en: "A Menu of CheckboxItems keeps which columns are hidden; a hidden column is not rendered, so it leaves no empty cell, stacked too.",
    },
    uses: ["Table", "Menu", "Button"],
    demo: (lang: Lang) => <Columns lang={lang} />,
    code: (setup: TokenSetup, lang: Lang) => {
      const t = TEXT[lang];
      return [
        exampleFile(
          "Tasks",
          [
            'import { ChevronDown } from "lucide-react";',
            'import { useState } from "react";',
            `import { Button } from "${importPath(setup, "button")}";`,
            `import { Menu } from "${importPath(setup, "menu")}";`,
            tableImport(setup),
          ],
          [
            ...menuLines(lang),
            `<Table.Root aria-label="${t.caption}">`,
            "  <Table.Header>",
            "    <Table.Row>",
            `      <Table.Head>${t.task}</Table.Head>`,
            "      {shown.map((column) => (",
            "        <Table.Head key={column.id}>{column.label}</Table.Head>",
            "      ))}",
            "    </Table.Row>",
            "  </Table.Header>",
            "  <Table.Body>",
            "    {tasks.map((task) => (",
            "      <Table.Row key={task.title}>",
            "        <Table.Cell>{task.title}</Table.Cell>",
            "        {shown.map((column) => (",
            "          <Table.Cell key={column.id}>{task[column.id]}</Table.Cell>",
            "        ))}",
            "      </Table.Row>",
            "    ))}",
            "  </Table.Body>",
            "</Table.Root>",
          ],
          [
            "  const [hidden, setHidden] = useState<string[]>([]);",
            "  const off = new Set(hidden);",
            "  const shown = COLUMNS.filter((column) => !off.has(column.id));",
          ],
          [
            "const COLUMNS = [",
            `  { id: "owner", label: ${JSON.stringify(t.assignee)} },`,
            `  { id: "due", label: ${JSON.stringify(t.due)} },`,
            "] as const;",
            "const tasks = [",
            ...tasksOf(lang)
              .slice(0, 3)
              .map(({ title, owner, due }) => `  ${literal({ title, owner, due })},`),
            "];",
          ],
        ),
      ];
    },
  },
];
