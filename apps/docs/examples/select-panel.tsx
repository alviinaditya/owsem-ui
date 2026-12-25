"use client";

import { Avatar, Button, DatePicker, Field, Form, StatusDot } from "owsem-ui/base";
import { SelectPanel, type SelectPanelLabels, type SelectPanelSize } from "owsem-ui/owsem";
import { type ReactElement, type ReactNode, useState } from "react";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile, importPath } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";
import { isDefaultSetup, type TokenSetup } from "@/lib/token-setup";

const TEXT = {
  id: {
    locale: "id-ID",
    status: "Status",
    priority: "Prioritas",
    assignee: "Penanggung jawab",
    labels: "Label",
    due: "Tenggat",
    search: "Cari…",
    searchName: "Cari",
    empty: "Tidak ada hasil",
    setStatus: "Pilih status",
    addLabels: "Tambah label",
    unassigned: "Belum ditugaskan",
    pickDate: "Pilih tanggal",
    save: "Simpan",
    saved: "Terkirim:",
    disabled: "Nonaktif",
    readOnly: "Hanya baca",
    invalid: "Tidak valid",
    required: "Pilih penanggung jawab dulu.",
    create: (query: string) => `Buat “${query}”`,
    backlog: "Antrean",
    todo: "Akan dikerjakan",
    doing: "Sedang dikerjakan",
    review: "Ditinjau",
    done: "Selesai",
    none: "Tanpa prioritas",
    low: "Rendah",
    medium: "Sedang",
    high: "Tinggi",
    urgent: "Mendesak",
    bug: "Bug",
    feature: "Fitur",
    design: "Desain",
    docs: "Dokumentasi",
    speed: "Performa",
  },
  en: {
    locale: "en-US",
    status: "Status",
    priority: "Priority",
    assignee: "Assignee",
    labels: "Labels",
    due: "Due date",
    search: "Search…",
    searchName: "Search",
    empty: "No results",
    setStatus: "Set status",
    addLabels: "Add labels",
    unassigned: "Unassigned",
    pickDate: "Pick a date",
    save: "Save",
    saved: "Sent:",
    disabled: "Disabled",
    readOnly: "Read only",
    invalid: "Invalid",
    required: "Pick an assignee first.",
    create: (query: string) => `Create “${query}”`,
    backlog: "Backlog",
    todo: "To do",
    doing: "In progress",
    review: "In review",
    done: "Done",
    none: "No priority",
    low: "Low",
    medium: "Medium",
    high: "High",
    urgent: "Urgent",
    bug: "Bug",
    feature: "Feature",
    design: "Design",
    docs: "Docs",
    speed: "Performance",
  },
};

/** The words the panel shows, in Indonesian; English is the default. */
const panelProps = (lang: Lang): { searchPlaceholder?: string; labels?: SelectPanelLabels } => {
  const t = TEXT[lang];
  return lang === "id"
    ? {
        searchPlaceholder: t.search,
        labels: { search: t.searchName, empty: t.empty, create: t.create },
      }
    : {};
};

const panelLines = (lang: Lang, pad = "  ", creates = false) =>
  lang === "id"
    ? [
        `${pad}searchPlaceholder="${TEXT.id.search}"`,
        creates
          ? `${pad}labels={{ search: "${TEXT.id.searchName}", empty: "${TEXT.id.empty}", create: (query) => \`Buat “\${query}”\` }}`
          : `${pad}labels={{ search: "${TEXT.id.searchName}", empty: "${TEXT.id.empty}" }}`,
      ]
    : [];

/** Builds a list once per language, so a pick stays the same object across renders. */
function byLang<T>(make: (lang: Lang) => T): (lang: Lang) => T {
  const made: Partial<Record<Lang, T>> = {};
  return (lang) => {
    made[lang] ??= make(lang);
    return made[lang];
  };
}

const STATUS_IDS = ["backlog", "todo", "doing", "review", "done"] as const;
type StatusId = (typeof STATUS_IDS)[number];
interface Choice<Id extends string = string> {
  id: Id;
  label: string;
}
const statusesFor = byLang((lang): Choice<StatusId>[] =>
  STATUS_IDS.map((id) => ({ id, label: TEXT[lang][id] })),
);

/** A status as a ring that fills up: dashed, empty, half, three quarters, then a check. */
function StatusIcon({ status }: { status: StatusId }): ReactElement {
  return (
    <svg
      className="demo-picker-status"
      data-status={status}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" strokeDasharray={status === "backlog" ? "3 3.5" : undefined} />
      {status === "doing" ? <path d="M12 7a5 5 0 0 1 0 10z" fill="currentColor" /> : null}
      {status === "review" ? <path d="M12 7a5 5 0 1 1-5 5h5z" fill="currentColor" /> : null}
      {status === "done" ? <path d="m8 12 3 3 5-6" /> : null}
    </svg>
  );
}

const status = (item: Choice<StatusId>): ReactNode => (
  <>
    <StatusIcon status={item.id} />
    {item.label}
  </>
);

const PRIORITY_IDS = ["none", "low", "medium", "high", "urgent"] as const;
const prioritiesFor = byLang((lang) => PRIORITY_IDS.map((id) => ({ id, label: TEXT[lang][id] })));

/** Three bars, as many of them solid as the priority is high. */
function PriorityIcon({ level }: { level: number }): ReactElement {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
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

const priority = (item: Choice): ReactNode => (
  <>
    <PriorityIcon level={Math.min(PRIORITY_IDS.indexOf(item.id as "low"), 3)} />
    {item.label}
  </>
);

const LABEL_TONES = {
  bug: "critical",
  feature: "accent",
  design: "warning",
  docs: "neutral",
  speed: "good",
} as const;
interface Tag extends Choice {
  tone: "critical" | "accent" | "warning" | "neutral" | "good";
}
const tagsFor = byLang((lang): Tag[] =>
  (Object.keys(LABEL_TONES) as (keyof typeof LABEL_TONES)[]).map((id) => ({
    id,
    label: TEXT[lang][id],
    tone: LABEL_TONES[id],
  })),
);

const tag = (item: Tag): ReactNode => (
  <>
    <StatusDot tone={item.tone} />
    {item.label}
  </>
);

interface Person {
  id: string;
  label: string;
}
const PEOPLE: Person[] = [
  { id: "nadia", label: "Nadia Pratama" },
  { id: "bima", label: "Bima Santoso" },
  { id: "citra", label: "Citra Lestari" },
  { id: "dewa", label: "Dewa Mahendra" },
];
const peopleFor = byLang((lang): Person[] => [{ id: "", label: TEXT[lang].unassigned }, ...PEOPLE]);

const initials = (name: string) =>
  name
    .split(" ")
    .map((word) => word[0])
    .join("");

function Face({ person }: { person: Person }): ReactElement {
  return (
    <Avatar.Root className="demo-picker-face" aria-hidden="true">
      <Avatar.Fallback>{person.id ? initials(person.label) : "?"}</Avatar.Fallback>
    </Avatar.Root>
  );
}

const person = (item: Person): ReactNode => (
  <>
    <Face person={item} />
    {item.label}
  </>
);

function Default({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const statuses = statusesFor(lang);
  return (
    <SelectPanel.Root
      items={statuses}
      defaultValue={statuses[2]}
      renderItem={status}
      aria-label={t.status}
      {...panelProps(lang)}
    />
  );
}

/** Labels with their dots; a name that is not there yet can be made. */
function Multiple({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [tags, setTags] = useState(() => tagsFor(lang));
  const [picked, setPicked] = useState(() => tags.slice(0, 2));
  return (
    <SelectPanel.Root
      multiple
      items={tags}
      value={picked}
      onValueChange={setPicked}
      renderItem={tag}
      onCreate={(name) => {
        const made: Tag = { id: name, label: name, tone: "neutral" };
        setTags((now) => [...now, made]);
        return made;
      }}
      placeholder={t.addLabels}
      variant="outline"
      aria-label={t.labels}
      {...panelProps(lang)}
    />
  );
}

function Assignee({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const people = peopleFor(lang);
  return (
    <SelectPanel.Root
      items={people}
      defaultValue={people[1]}
      renderItem={person}
      aria-label={t.assignee}
      {...panelProps(lang)}
    />
  );
}

function InForm({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [sent, setSent] = useState("");
  return (
    <Form className="demo-picker-form" onFormSubmit={(values) => setSent(String(values.assignee))}>
      <Field.Root name="assignee">
        <Field.Label>{t.assignee}</Field.Label>
        <SelectPanel.Root
          items={PEOPLE}
          required
          itemToStringValue={(item) => item.id}
          renderItem={person}
          placeholder={t.unassigned}
          variant="outline"
          {...panelProps(lang)}
        />
        <Field.Error match="valueMissing">{t.required}</Field.Error>
      </Field.Root>
      <Button type="submit">{t.save}</Button>
      <output className="demo-calendar-out">{sent ? `${t.saved} ${sent}` : ""}</output>
    </Form>
  );
}

/** A task's details: one quiet chip per property. */
function PropertyList({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const statuses = statusesFor(lang);
  const priorities = prioritiesFor(lang);
  const people = peopleFor(lang);
  const tags = tagsFor(lang);
  const shared = { size: "sm" as const, ...panelProps(lang) };
  return (
    <dl className="demo-picker-properties">
      <dt>{t.status}</dt>
      <dd>
        <SelectPanel.Root
          {...shared}
          items={statuses}
          defaultValue={statuses[2]}
          renderItem={status}
          aria-label={t.status}
        />
      </dd>
      <dt>{t.priority}</dt>
      <dd>
        <SelectPanel.Root
          {...shared}
          items={priorities}
          defaultValue={priorities[3]}
          renderItem={priority}
          aria-label={t.priority}
        />
      </dd>
      <dt>{t.assignee}</dt>
      <dd>
        <SelectPanel.Root
          {...shared}
          items={people}
          defaultValue={people[3]}
          renderItem={person}
          aria-label={t.assignee}
        />
      </dd>
      <dt>{t.labels}</dt>
      <dd>
        <SelectPanel.Root
          {...shared}
          multiple
          items={tags}
          defaultValue={tags.slice(1, 3)}
          renderItem={tag}
          placeholder={t.addLabels}
          aria-label={t.labels}
        />
      </dd>
      <dt>{t.due}</dt>
      <dd>
        <DatePicker.Root
          size="sm"
          locale={t.locale}
          defaultValue={new Date(2026, 11, 28)}
          placeholder={t.pickDate}
          aria-label={t.due}
        />
      </dd>
    </dl>
  );
}

const SIZES: readonly SelectPanelSize[] = ["sm", "md", "lg"];

function Sizes({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const statuses = statusesFor(lang);
  return (
    <div className="demo-picker-row">
      {SIZES.map((size) => (
        <SelectPanel.Root
          key={size}
          size={size}
          variant="outline"
          items={statuses}
          defaultValue={statuses[1]}
          renderItem={status}
          aria-label={`${t.status}, ${size}`}
          {...panelProps(lang)}
        />
      ))}
    </div>
  );
}

function States({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const statuses = statusesFor(lang);
  const shared = {
    items: statuses,
    renderItem: status,
    variant: "outline" as const,
    ...panelProps(lang),
  };
  return (
    <div className="demo-picker-form">
      <Field.Root invalid>
        <Field.Label>{t.invalid}</Field.Label>
        <SelectPanel.Root {...shared} placeholder={t.setStatus} />
      </Field.Root>
      <Field.Root disabled>
        <Field.Label>{t.disabled}</Field.Label>
        <SelectPanel.Root {...shared} defaultValue={statuses[4]} />
      </Field.Root>
      <Field.Root>
        <Field.Label>{t.readOnly}</Field.Label>
        <SelectPanel.Root {...shared} readOnly defaultValue={statuses[3]} />
      </Field.Root>
    </div>
  );
}

/**
 * The trigger with a pick, and its panel held open: the popup lands in its own box, `inert` and
 * with no focus taken, so Inspect can magnify all of it.
 */
function Specimen({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const statuses = statusesFor(lang);
  const [box, setBox] = useState<HTMLElement | null>(null);
  return (
    <div ref={setBox} className="demo-picker-specimen">
      <SelectPanel.Root
        items={statuses}
        defaultValue={statuses[2]}
        renderItem={status}
        aria-label={t.status}
        onCreate={() => {}}
        inputValue={t.review.slice(0, 2)}
        open
        modal={false}
        {...panelProps(lang)}
      >
        <SelectPanel.Trigger variant="outline" />
        <SelectPanel.Portal container={box}>
          <SelectPanel.Positioner positionMethod="absolute">
            <SelectPanel.Popup inert initialFocus={false} />
          </SelectPanel.Positioner>
        </SelectPanel.Portal>
      </SelectPanel.Root>
    </div>
  );
}

/** Any other setup comes from the owsem CLI, which copies the component into the project. */
const importLine = (setup: TokenSetup) =>
  `import { SelectPanel } from "${
    isDefaultSetup(setup) ? "owsem-ui/owsem" : "@/components/owsem/select-panel"
  }";`;

const data = (name: string, items: readonly { id: string; label: string }[]) => [
  `const ${name} = [`,
  ...items.map((item) => `  { id: "${item.id}", label: "${item.label}" },`),
  "];",
];

/** In Indonesian a sample with several panels spreads the same words into each. */
const words = (lang: Lang) =>
  lang === "id" ? ["const words = {", ...panelLines(lang).map(prop), "};", ""] : [];
const spread = (lang: Lang) => (lang === "id" ? " {...words}" : "");
/** A JSX prop line, as an object's line. */
const prop = (line: string) =>
  `  ${line
    .trim()
    .replace(/^(\w+)=\{(.*)\}$/, "$1: $2")
    .replace(/^(\w+)="(.*)"$/, '$1: "$2"')},`;

const STATUS_ICON = [
  "function StatusIcon({ status }: { status: string }) {",
  "  return (",
  '    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" aria-hidden="true">',
  '      <circle cx="12" cy="12" r="9" strokeDasharray={status === "backlog" ? "3 3.5" : undefined} />',
  '      {status === "doing" ? <path d="M12 7a5 5 0 0 1 0 10z" fill="currentColor" /> : null}',
  '      {status === "review" ? <path d="M12 7a5 5 0 1 1-5 5h5z" fill="currentColor" /> : null}',
  '      {status === "done" ? <path d="m8 12 3 3 5-6" /> : null}',
  "    </svg>",
  "  );",
  "}",
];

const PRIORITY_ICON = [
  "function PriorityIcon({ level }: { level: number }) {",
  "  return (",
  '    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">',
  "      {[0, 1, 2].map((bar) => (",
  "        <rect",
  "          key={bar}",
  "          x={3 + bar * 7}",
  "          y={14 - bar * 5}",
  '          width="4"',
  "          height={7 + bar * 5}",
  '          rx="1"',
  "          opacity={level > bar ? 1 : 0.25}",
  "        />",
  "      ))}",
  "    </svg>",
  "  );",
  "}",
];

/** Labels with the tone of their dot. */
const tagData = (name: string, tags: readonly Tag[]) => [
  "interface Tag {",
  "  id: string;",
  "  label: string;",
  '  tone: "critical" | "accent" | "warning" | "neutral" | "good";',
  "}",
  "",
  `const ${name}: Tag[] = [`,
  ...tags.map((t) => `  { id: "${t.id}", label: "${t.label}", tone: "${t.tone}" },`),
  "];",
];

/** A `renderItem` of an icon and the label, as JSX lines. */
const renderLines = (name: string, icon: string, pad = "  ") => [
  `${pad}renderItem={(${name}) => (`,
  `${pad}  <>`,
  `${pad}    ${icon}`,
  `${pad}    {${name}.label}`,
  `${pad}  </>`,
  `${pad})}`,
];

export const selectPanelDefinition = defineComponent({
  item: "select-panel",
  imports: ["SelectPanel"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Chip tenang yang menampilkan status; menekannya membuka daftar dengan pencarian.",
        en: "A quiet chip that shows the status; pressing it opens the list with its search.",
      },
      uses: ["SelectPanel"],
      demo: (lang) => <Default lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "TaskStatus",
          [importLine(setup)],
          [
            "<SelectPanel.Root",
            "  items={statuses}",
            "  defaultValue={statuses[2]}",
            ...renderLines("status", "<StatusIcon status={status.id} />"),
            `  aria-label="${TEXT[lang].status}"`,
            ...panelLines(lang),
            "/>",
          ],
          [],
          [...data("statuses", statusesFor(lang)), "", ...STATUS_ICON],
        ),
      ],
    },
    {
      id: "multiple",
      title: { id: "Banyak", en: "Multiple" },
      description: {
        id: "Panel tetap terbuka saat memilih; onCreate menambah label yang belum ada.",
        en: "The panel stays open as you pick; onCreate adds a label that is not there yet.",
      },
      uses: ["SelectPanel", "StatusDot"],
      demo: (lang) => <Multiple lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "TaskLabels",
          [
            'import { useState } from "react";',
            `import { StatusDot } from "${importPath(setup, "status-dot")}";`,
            importLine(setup),
          ],
          [
            "<SelectPanel.Root",
            "  multiple",
            "  items={labels}",
            "  value={picked}",
            "  onValueChange={setPicked}",
            ...renderLines("label", "<StatusDot tone={label.tone} />"),
            "  onCreate={(name) => {",
            '    const made: Tag = { id: name, label: name, tone: "neutral" };',
            "    setLabels((now) => [...now, made]);",
            "    return made;",
            "  }}",
            `  placeholder="${TEXT[lang].addLabels}"`,
            '  variant="outline"',
            `  aria-label="${TEXT[lang].labels}"`,
            ...panelLines(lang, "  ", true),
            "/>",
          ],
          [
            "  const [labels, setLabels] = useState(initialLabels);",
            "  const [picked, setPicked] = useState(() => initialLabels.slice(0, 2));",
          ],
          tagData("initialLabels", tagsFor(lang)),
        ),
      ],
    },
    {
      id: "assignee",
      title: { id: "Penanggung jawab", en: "Assignee" },
      description: {
        id: "renderItem menggambar avatar di daftar dan di pemicu; cari dengan nama.",
        en: "renderItem draws the avatar in the list and in the trigger; search by name.",
      },
      uses: ["SelectPanel", "Avatar"],
      demo: (lang) => <Assignee lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "TaskAssignee",
          [`import { Avatar } from "${importPath(setup, "avatar")}";`, importLine(setup)],
          [
            "<SelectPanel.Root",
            "  items={people}",
            "  renderItem={(person) => (",
            "    <>",
            "      <Avatar.Root>",
            "        <Avatar.Fallback>{person.label[0]}</Avatar.Fallback>",
            "      </Avatar.Root>",
            "      {person.label}",
            "    </>",
            "  )}",
            `  aria-label="${TEXT[lang].assignee}"`,
            ...panelLines(lang),
            "/>",
          ],
          [],
          data("people", peopleFor(lang)),
        ),
      ],
    },
    {
      id: "in-form",
      title: { id: "Di form", en: "In a form" },
      description: {
        id: "Field menamai pemicu; name mengirim nilai dari itemToStringValue.",
        en: "A Field names the trigger; name submits what itemToStringValue gives.",
      },
      uses: ["SelectPanel", "Field", "Form", "Button"],
      demo: (lang) => <InForm lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "AssigneeForm",
            [
              `import { Button } from "${importPath(setup, "button")}";`,
              `import { Field } from "${importPath(setup, "field")}";`,
              `import { Form } from "${importPath(setup, "form")}";`,
              importLine(setup),
            ],
            [
              "<Form onFormSubmit={(values) => console.log(values.assignee)}>",
              '  <Field.Root name="assignee">',
              `    <Field.Label>${t.assignee}</Field.Label>`,
              "    <SelectPanel.Root",
              "      items={people}",
              "      required",
              "      itemToStringValue={(person) => person.id}",
              `      placeholder="${t.unassigned}"`,
              '      variant="outline"',
              ...panelLines(lang, "      "),
              "    />",
              `    <Field.Error match="valueMissing">${t.required}</Field.Error>`,
              "  </Field.Root>",
              `  <Button type="submit">${t.save}</Button>`,
              "</Form>",
            ],
            [],
            data("people", PEOPLE),
          ),
        ];
      },
    },
    {
      id: "property-list",
      title: { id: "Properti", en: "Property list" },
      description: {
        id: "Detail tugas: status, prioritas, penanggung jawab, label, dan tenggat.",
        en: "A task's details: status, priority, assignee, labels, and due date.",
      },
      uses: ["SelectPanel", "DatePicker", "Avatar", "StatusDot"],
      demo: (lang) => <PropertyList lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        const row = (label: string, root: string[]) => [
          `  <dt>${label}</dt>`,
          "  <dd>",
          ...root.map((line) => `    ${line}`),
          "  </dd>",
        ];
        const panel = (items: string, label: string, more: string[]) =>
          row(label, [
            "<SelectPanel.Root",
            '  size="sm"',
            `  items={${items}}`,
            ...more,
            `  aria-label="${label}"`,
            ...(lang === "id" ? ["  {...words}"] : []),
            "/>",
          ]);
        return [
          exampleFile(
            "TaskProperties",
            [
              `import { Avatar } from "${importPath(setup, "avatar")}";`,
              `import { DatePicker } from "${importPath(setup, "date-picker")}";`,
              `import { StatusDot } from "${importPath(setup, "status-dot")}";`,
              importLine(setup),
            ],
            [
              "<dl>",
              ...panel("statuses", t.status, [
                "  defaultValue={statuses[2]}",
                ...renderLines("status", "<StatusIcon status={status.id} />"),
              ]),
              ...panel("priorities", t.priority, [
                "  defaultValue={priorities[3]}",
                ...renderLines("priority", "<PriorityIcon level={priorities.indexOf(priority)} />"),
              ]),
              ...panel("people", t.assignee, [
                "  defaultValue={people[3]}",
                "  renderItem={(person) => (",
                "    <>",
                "      <Avatar.Root>",
                "        <Avatar.Fallback>{person.label[0]}</Avatar.Fallback>",
                "      </Avatar.Root>",
                "      {person.label}",
                "    </>",
                "  )}",
              ]),
              ...panel("labels", t.labels, [
                "  multiple",
                "  defaultValue={labels.slice(1, 3)}",
                ...renderLines("label", "<StatusDot tone={label.tone} />"),
                `  placeholder="${t.addLabels}"`,
              ]),
              ...row(t.due, [
                "{/* .task-due: no fill until hovered, as quiet as the chips. */}",
                "<DatePicker.Root",
                '  size="sm"',
                '  className="task-due"',
                "  defaultValue={new Date(2026, 11, 28)}",
                ...(lang === "id"
                  ? [`  locale="${t.locale}"`, `  placeholder="${t.pickDate}"`]
                  : []),
                `  aria-label="${t.due}"`,
                "/>",
              ]),
              "</dl>",
            ],
            [],
            [
              ...words(lang),
              ...data("statuses", statusesFor(lang)),
              ...data("priorities", prioritiesFor(lang)),
              ...data("people", peopleFor(lang)),
              "",
              ...tagData("labels", tagsFor(lang)),
              "",
              ...STATUS_ICON,
              "",
              ...PRIORITY_ICON,
            ],
          ),
        ];
      },
    },
    {
      id: "sizes",
      title: { id: "Ukuran", en: "Sizes" },
      description: {
        id: "sm, md, dan lg setinggi Button dengan ukuran yang sama.",
        en: "sm, md, and lg are as tall as a Button of the same size.",
      },
      uses: ["SelectPanel"],
      demo: (lang) => <Sizes lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "PanelSizes",
          [importLine(setup)],
          SIZES.map(
            (size) =>
              `<SelectPanel.Root size="${size}" variant="outline" items={statuses} aria-label="${TEXT[lang].status}"${spread(lang)} />`,
          ),
          [],
          [...words(lang), ...data("statuses", statusesFor(lang))],
        ),
      ],
    },
    {
      id: "states",
      title: { id: "Keadaan", en: "States" },
      description: {
        id: "Tidak valid, nonaktif, dan hanya baca.",
        en: "Invalid, disabled, and read only.",
      },
      uses: ["SelectPanel", "Field"],
      demo: (lang) => <States lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "PanelStates",
            [`import { Field } from "${importPath(setup, "field")}";`, importLine(setup)],
            [
              "<Field.Root invalid>",
              `  <Field.Label>${t.invalid}</Field.Label>`,
              `  <SelectPanel.Root items={statuses} placeholder="${t.setStatus}"${spread(lang)} />`,
              "</Field.Root>",
              "<Field.Root disabled>",
              `  <Field.Label>${t.disabled}</Field.Label>`,
              `  <SelectPanel.Root items={statuses}${spread(lang)} />`,
              "</Field.Root>",
              "<Field.Root>",
              `  <Field.Label>${t.readOnly}</Field.Label>`,
              `  <SelectPanel.Root items={statuses} readOnly${spread(lang)} />`,
              "</Field.Root>",
            ],
            [],
            [...words(lang), ...data("statuses", statusesFor(lang))],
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
      selector: ".demo-picker-specimen",
      note: {
        id: "Tidak merender elemen: ia memegang item, nilai, dan state. Inspect menandai kotak yang memuat trigger dan popupnya.",
        en: "Renders no element: it holds the items, the value, and the state. Inspect outlines the box that holds the trigger and its popup.",
      },
    },
    {
      name: "Trigger",
      selector: ".ow-select-panel__trigger",
      note: {
        id: "Button, ghost secara bawaan, yang membuka panel; ukurannya mengikuti size.",
        en: "A Button, ghost by default, that opens the panel; its size follows size.",
      },
      tokens: { "--ow-focus": "--_focus", "--ow-radius": "--_radius" },
    },
    {
      name: "Value",
      selector: ".ow-select-panel__value",
      note: { id: "Pilihan, atau placeholder.", en: "The pick, or the placeholder." },
    },
    {
      name: "Popup",
      selector: ".ow-select-panel__popup",
      note: {
        id: "Panel Combobox: isian terangkat dengan bayangan popup, selebar isinya.",
        en: "Combobox's panel: a raised fill with the popup shadow, as wide as its content.",
      },
      tokens: { "--ow-raised-bg": "--_bg", "--ow-popup-shadow": "--_popup-shadow" },
    },
    {
      name: "Search",
      selector: ".ow-select-panel__search",
      note: {
        id: "Kolom pencarian di atas daftar; fokus tetap di sini selama panel terbuka.",
        en: "The search field over the list; focus stays here while the panel is open.",
      },
      tokens: { "--ow-muted": "--_muted" },
    },
    {
      name: "Item",
      selector: ".ow-select-panel__item",
      note: {
        id: "Satu pilihan, dengan centang di ujungnya bila dipilih.",
        en: "One choice, with a check at its end when picked.",
      },
      tokens: { "--ow-fg": "--_fg" },
    },
    {
      name: "Create",
      selector: ".ow-select-panel__create",
      note: {
        id: "Membuat yang diketik, bila tidak ada yang bernama persis itu.",
        en: "Makes what was typed, when nothing has exactly that name.",
      },
      tokens: { "--ow-fg": "--_fg" },
    },
  ],
});

export default function SelectPanelPage(props: ExamplePageProps) {
  return <ComponentPage definition={selectPanelDefinition} {...props} />;
}
