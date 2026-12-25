"use client";

// The task-app examples of the Sidebar page: folding sub-items, rows with actions, and the whole
// workspace. Each demo and its code sample read the same data.

import { Button, Menu } from "owsem-ui/base";
import { Sidebar } from "owsem-ui/owsem";
import { type CSSProperties, type MouseEvent, type ReactNode, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { exampleFile } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";
import { isDefaultSetup, type TokenSetup } from "@/lib/token-setup";

const TEXT = {
  en: {
    nav: "Workspace",
    company: "Lumen Labs",
    inbox: "Inbox",
    tasks: "My tasks",
    workspace: "Workspace",
    projects: "Projects",
    teams: "Teams",
    atlas: "Atlas redesign",
    beacon: "Beacon mobile app",
    cobalt: "Cobalt billing",
    engineering: "Engineering",
    design: "Design",
    issues: "Issues",
    cycles: "Cycles",
    critiques: "Critiques",
    invite: "Invite people",
    newProject: "New project",
    addToWorkspace: "Add to workspace",
    options: "Options for",
    newIn: "New task in",
    rename: "Rename",
    copy: "Copy link",
    archive: "Archive",
    activeChild: "Contains the current page",
  },
  id: {
    nav: "Ruang kerja",
    company: "Lumen Labs",
    inbox: "Kotak masuk",
    tasks: "Tugas saya",
    workspace: "Ruang kerja",
    projects: "Proyek",
    teams: "Tim",
    atlas: "Desain ulang Atlas",
    beacon: "Aplikasi seluler Beacon",
    cobalt: "Penagihan Cobalt",
    engineering: "Rekayasa",
    design: "Desain",
    issues: "Isu",
    cycles: "Siklus",
    critiques: "Kritik",
    invite: "Undang orang",
    newProject: "Proyek baru",
    addToWorkspace: "Tambah ke ruang kerja",
    options: "Opsi untuk",
    newIn: "Tugas baru di",
    rename: "Ganti nama",
    copy: "Salin tautan",
    archive: "Arsipkan",
    activeChild: "Berisi halaman saat ini",
  },
} satisfies Record<Lang, Record<string, string>>;

const PROJECTS = ["atlas", "beacon", "cobalt"] as const;

const COLUMN = {
  inlineSize: 256,
  maxInlineSize: "100%",
  borderRadius: "var(--ow-radius)",
  backgroundColor: "var(--docs-surface)",
} as CSSProperties;

const INLINE = "(max-width: 0px)";
const FILL = { inlineSize: "100%" } as CSSProperties;

type IconName = "mail" | "check" | "square-kanban" | "layers" | "code-xml" | "palette";

const icon = (name: IconName) => (
  <Sidebar.ItemIcon>
    <Icon name={name} size={16} />
  </Sidebar.ItemIcon>
);

/** A column with a current page of its own: a click picks it, and the marker goes there. */
function Frame({
  lang,
  height,
  header,
  footer,
  start,
  children,
}: {
  lang: Lang;
  height: number;
  header?: ReactNode;
  footer?: ReactNode;
  start: string;
  children: (link: (id: string) => object) => ReactNode;
}) {
  const [current, setCurrent] = useState(start);
  const link = (id: string) => ({
    href: `#${id}`,
    active: current === id,
    onClick: (event: MouseEvent) => {
      event.preventDefault();
      setCurrent(id);
    },
  });
  return (
    <Sidebar.Provider
      shortcut={false}
      mobileQuery={INLINE}
      style={{ ...COLUMN, blockSize: height }}
    >
      <Sidebar.Root aria-label={TEXT[lang].nav} style={FILL}>
        {header ? <Sidebar.Header>{header}</Sidebar.Header> : null}
        <Sidebar.Content>
          <Sidebar.Indicator />
          {children(link)}
        </Sidebar.Content>
        {footer ? <Sidebar.Footer>{footer}</Sidebar.Footer> : null}
      </Sidebar.Root>
    </Sidebar.Provider>
  );
}

export function SubItems({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <Frame lang={lang} height={400} start="beacon">
      {(link) => (
        <Sidebar.Group>
          <Sidebar.GroupLabel>{t.workspace}</Sidebar.GroupLabel>
          <Sidebar.List>
            <Sidebar.SubMenu defaultOpen>
              <Sidebar.SubMenuTrigger labels={{ activeChild: t.activeChild }}>
                {icon("square-kanban")}
                {t.projects}
              </Sidebar.SubMenuTrigger>
              <Sidebar.SubList>
                {PROJECTS.map((id) => (
                  <Sidebar.Item key={id} {...link(id)}>
                    {t[id]}
                  </Sidebar.Item>
                ))}
              </Sidebar.SubList>
            </Sidebar.SubMenu>
            <Sidebar.SubMenu>
              <Sidebar.SubMenuTrigger labels={{ activeChild: t.activeChild }}>
                {icon("layers")}
                {t.teams}
              </Sidebar.SubMenuTrigger>
              <Sidebar.SubList>
                <Sidebar.Item {...link("engineering")}>{t.engineering}</Sidebar.Item>
                <Sidebar.Item {...link("design")}>{t.design}</Sidebar.Item>
              </Sidebar.SubList>
            </Sidebar.SubMenu>
          </Sidebar.List>
        </Sidebar.Group>
      )}
    </Frame>
  );
}

/** "…" opens a menu, "+" adds: both named after the row they belong to. */
function ProjectActions({ lang, name }: { lang: Lang; name: string }) {
  const t = TEXT[lang];
  return (
    <>
      <Menu.Root>
        <Sidebar.ItemAction aria-label={`${t.options} ${name}`} render={<Menu.Trigger />}>
          <Icon name="ellipsis" size={16} />
        </Sidebar.ItemAction>
        <Menu.Popup>
          <Menu.Item>{t.rename}</Menu.Item>
          <Menu.Item>{t.copy}</Menu.Item>
          <Menu.Item>{t.archive}</Menu.Item>
        </Menu.Popup>
      </Menu.Root>
      <Sidebar.ItemAction aria-label={`${t.newIn} ${name}`}>
        <Icon name="plus" size={16} />
      </Sidebar.ItemAction>
    </>
  );
}

const add = (label: string) => (
  <Sidebar.ItemAction aria-label={label}>
    <Icon name="plus" size={16} />
  </Sidebar.ItemAction>
);

export function ItemActions({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <Frame lang={lang} height={280} start="atlas">
      {(link) => (
        <Sidebar.Group>
          <Sidebar.GroupLabel actions={add(t.newProject)}>{t.projects}</Sidebar.GroupLabel>
          <Sidebar.List>
            {PROJECTS.map((id) => (
              <Sidebar.Item
                key={id}
                {...link(id)}
                actions={<ProjectActions lang={lang} name={t[id]} />}
              >
                {icon("square-kanban")}
                {t[id]}
              </Sidebar.Item>
            ))}
          </Sidebar.List>
        </Sidebar.Group>
      )}
    </Frame>
  );
}

export function Workspace({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <Frame
      lang={lang}
      height={520}
      start="tasks"
      header={
        <Button variant="ghost" size="sm" endIcon={<Icon name="chevrons-up-down" />}>
          {t.company}
        </Button>
      }
      footer={
        <Button variant="ghost" size="sm" startIcon={<Icon name="user-plus" />}>
          {t.invite}
        </Button>
      }
    >
      {(link) => (
        <>
          <Sidebar.Group aria-label={t.company} aria-labelledby={undefined}>
            <Sidebar.List>
              <Sidebar.Item {...link("inbox")}>
                {icon("mail")}
                {t.inbox}
                <Sidebar.ItemBadge>4</Sidebar.ItemBadge>
              </Sidebar.Item>
              <Sidebar.Item {...link("tasks")}>
                {icon("check")}
                {t.tasks}
              </Sidebar.Item>
            </Sidebar.List>
          </Sidebar.Group>
          <Sidebar.Group>
            <Sidebar.GroupLabel actions={add(t.addToWorkspace)}>{t.workspace}</Sidebar.GroupLabel>
            <Sidebar.List>
              <Sidebar.SubMenu defaultOpen>
                <Sidebar.SubMenuTrigger
                  labels={{ activeChild: t.activeChild }}
                  actions={add(t.newProject)}
                >
                  {icon("square-kanban")}
                  {t.projects}
                </Sidebar.SubMenuTrigger>
                <Sidebar.SubList>
                  {PROJECTS.map((id) => (
                    <Sidebar.Item
                      key={id}
                      {...link(id)}
                      actions={<ProjectActions lang={lang} name={t[id]} />}
                    >
                      {t[id]}
                    </Sidebar.Item>
                  ))}
                </Sidebar.SubList>
              </Sidebar.SubMenu>
              <Sidebar.SubMenu defaultOpen>
                <Sidebar.SubMenuTrigger labels={{ activeChild: t.activeChild }}>
                  {icon("layers")}
                  {t.teams}
                </Sidebar.SubMenuTrigger>
                <Sidebar.SubList>
                  <Sidebar.SubMenu>
                    <Sidebar.SubMenuTrigger labels={{ activeChild: t.activeChild }}>
                      {icon("code-xml")}
                      {t.engineering}
                    </Sidebar.SubMenuTrigger>
                    <Sidebar.SubList>
                      <Sidebar.Item {...link("issues")}>{t.issues}</Sidebar.Item>
                      <Sidebar.Item {...link("cycles")}>{t.cycles}</Sidebar.Item>
                      <Sidebar.Item {...link("eng-projects")}>{t.projects}</Sidebar.Item>
                    </Sidebar.SubList>
                  </Sidebar.SubMenu>
                  <Sidebar.SubMenu>
                    <Sidebar.SubMenuTrigger labels={{ activeChild: t.activeChild }}>
                      {icon("palette")}
                      {t.design}
                    </Sidebar.SubMenuTrigger>
                    <Sidebar.SubList>
                      <Sidebar.Item {...link("critiques")}>{t.critiques}</Sidebar.Item>
                    </Sidebar.SubList>
                  </Sidebar.SubMenu>
                </Sidebar.SubList>
              </Sidebar.SubMenu>
            </Sidebar.List>
          </Sidebar.Group>
        </>
      )}
    </Frame>
  );
}

// The code samples: the same trees, with small inline icons so they run as they are.

const PATHS = {
  mail: "M3 6h18v12H3zM3 7l9 7 9-7",
  check: "m5 12 5 5 9-10",
  board: "M4 4h16v16H4zM9 8v7M15 8v4",
  layers: "m12 3 9 5-9 5-9-5zM3 13l9 5 9-5",
  code: "m8 7-5 5 5 5M16 7l5 5-5 5",
  palette: "M12 3a9 9 0 1 0 0 18c3 0 1-4 4-4h5A9 9 0 0 0 12 3z",
  dots: "M5 12h.01M12 12h.01M19 12h.01",
  plus: "M5 12h14M12 5v14",
  switch: "m7 9 5-5 5 5M7 15l5 5 5-5",
  invite: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M19 8v6M22 11h-6",
};

type PathName = keyof typeof PATHS;

const glyphs = (names: PathName[]): string[] => [
  "const PATHS = {",
  ...names.map((name) => `  ${name}: "${PATHS[name]}",`),
  "};",
  "",
  "const svg = (name: keyof typeof PATHS) => (",
  '  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor"',
  '    strokeWidth="2" strokeLinecap="round" aria-hidden="true">',
  "    <path d={PATHS[name]} />",
  "  </svg>",
  ");",
  "",
  "const icon = (name: keyof typeof PATHS) => <Sidebar.ItemIcon>{svg(name)}</Sidebar.ItemIcon>;",
];

const LINK = [
  "const link = (path: string, current: string) => ({ href: path, active: path === current });",
];

const imports = (setup: TokenSetup, base: string[]) => {
  const own = isDefaultSetup(setup);
  return [
    ...base.map((name) => {
      const from = own ? "owsem-ui/base" : `@/components/owsem/${name.toLowerCase()}`;
      return `import { ${name} } from "${from}";`;
    }),
    `import { Sidebar } from "${own ? "owsem-ui/owsem" : "@/components/owsem/sidebar"}";`,
  ];
};

const file = (name: string, head: string[], outside: string[], body: string[]) => {
  const out = exampleFile(name, head, body, [], outside);
  return { ...out, code: out.code.replace(`${name}()`, `${name}({ path }: { path: string })`) };
};

const wrap = (lang: Lang, inner: string[], header: string[] = [], footer: string[] = []) => [
  "<Sidebar.Provider>",
  `  <Sidebar.Root aria-label="${TEXT[lang].nav}">`,
  ...header,
  "    <Sidebar.Content>",
  "      <Sidebar.Indicator />",
  ...inner.map((line) => `      ${line}`),
  "    </Sidebar.Content>",
  ...footer,
  "  </Sidebar.Root>",
  "</Sidebar.Provider>",
];

/** A SubMenuTrigger's opening tag; the Indonesian samples pass its label too. */
const trigger = (lang: Lang, props = "") => {
  const labels = lang === "id" ? ` labels={{ activeChild: "${TEXT.id.activeChild}" }}` : "";
  return `<Sidebar.SubMenuTrigger${labels}${props}>`;
};

const item = (id: string, label: string) =>
  `<Sidebar.Item {...link("/${id}", path)}>${label}</Sidebar.Item>`;

export const subItemsCode = (setup: TokenSetup, lang: Lang) => {
  const t = TEXT[lang];
  return [
    file(
      "ProjectSidebar",
      imports(setup, []),
      [...glyphs(["board", "layers"]), "", ...LINK],
      wrap(lang, [
        "<Sidebar.Group>",
        `  <Sidebar.GroupLabel>${t.workspace}</Sidebar.GroupLabel>`,
        "  <Sidebar.List>",
        "    <Sidebar.SubMenu defaultOpen>",
        `      ${trigger(lang)}`,
        '        {icon("board")}',
        `        ${t.projects}`,
        "      </Sidebar.SubMenuTrigger>",
        "      <Sidebar.SubList>",
        ...PROJECTS.map((id) => `        ${item(id, t[id])}`),
        "      </Sidebar.SubList>",
        "    </Sidebar.SubMenu>",
        "    <Sidebar.SubMenu>",
        `      ${trigger(lang)}`,
        '        {icon("layers")}',
        `        ${t.teams}`,
        "      </Sidebar.SubMenuTrigger>",
        "      <Sidebar.SubList>",
        `        ${item("engineering", t.engineering)}`,
        `        ${item("design", t.design)}`,
        "      </Sidebar.SubList>",
        "    </Sidebar.SubMenu>",
        "  </Sidebar.List>",
        "</Sidebar.Group>",
      ]),
    ),
  ];
};

const actionHelpers = (lang: Lang): string[] => {
  const t = TEXT[lang];
  return [
    "const add = (label: string) => (",
    '  <Sidebar.ItemAction aria-label={label}>{svg("plus")}</Sidebar.ItemAction>',
    ");",
    "",
    "const actions = (name: string) => (",
    "  <>",
    "    <Menu.Root>",
    `      <Sidebar.ItemAction aria-label={\`${t.options} \${name}\`} render={<Menu.Trigger />}>`,
    '        {svg("dots")}',
    "      </Sidebar.ItemAction>",
    "      <Menu.Popup>",
    `        <Menu.Item>${t.rename}</Menu.Item>`,
    `        <Menu.Item>${t.copy}</Menu.Item>`,
    `        <Menu.Item>${t.archive}</Menu.Item>`,
    "      </Menu.Popup>",
    "    </Menu.Root>",
    `    {add(\`${t.newIn} \${name}\`)}`,
    "  </>",
    ");",
  ];
};

const project = (lang: Lang, id: (typeof PROJECTS)[number], pad: string, iconName?: PathName) => {
  const name = TEXT[lang][id];
  return [
    `${pad}<Sidebar.Item {...link("/${id}", path)} actions={actions("${name}")}>`,
    ...(iconName ? [`${pad}  {icon("${iconName}")}`] : []),
    `${pad}  ${name}`,
    `${pad}</Sidebar.Item>`,
  ];
};

export const itemActionsCode = (setup: TokenSetup, lang: Lang) => {
  const t = TEXT[lang];
  return [
    file(
      "ProjectSidebar",
      imports(setup, ["Menu"]),
      [...glyphs(["board", "dots", "plus"]), "", ...LINK, "", ...actionHelpers(lang)],
      wrap(lang, [
        "<Sidebar.Group>",
        `  <Sidebar.GroupLabel actions={add("${t.newProject}")}>`,
        `    ${t.projects}`,
        "  </Sidebar.GroupLabel>",
        "  <Sidebar.List>",
        ...PROJECTS.flatMap((id) => project(lang, id, "    ", "board")),
        "  </Sidebar.List>",
        "</Sidebar.Group>",
      ]),
    ),
  ];
};

const branch = (
  lang: Lang,
  pad: string,
  label: string,
  iconName: PathName,
  inner: string[],
  open = true,
) => [
  `${pad}<Sidebar.SubMenu${open ? " defaultOpen" : ""}>`,
  `${pad}  ${trigger(lang)}`,
  `${pad}    {icon("${iconName}")}`,
  `${pad}    ${label}`,
  `${pad}  </Sidebar.SubMenuTrigger>`,
  `${pad}  <Sidebar.SubList>`,
  ...inner.map((line) => `${pad}    ${line}`),
  `${pad}  </Sidebar.SubList>`,
  `${pad}</Sidebar.SubMenu>`,
];

export const workspaceCode = (setup: TokenSetup, lang: Lang) => {
  const t = TEXT[lang];
  const teams = [
    ...branch(
      lang,
      "",
      t.engineering,
      "code",
      [item("issues", t.issues), item("cycles", t.cycles), item("eng-projects", t.projects)],
      false,
    ),
    ...branch(lang, "", t.design, "palette", [item("critiques", t.critiques)], false),
  ];
  return [
    file(
      "WorkspaceSidebar",
      imports(setup, ["Button", "Menu"]),
      [
        ...glyphs([
          "mail",
          "check",
          "board",
          "layers",
          "code",
          "palette",
          "dots",
          "plus",
          "switch",
          "invite",
        ]),
        "",
        ...LINK,
        "",
        ...actionHelpers(lang),
      ],
      wrap(
        lang,
        [
          `<Sidebar.Group aria-label="${t.company}" aria-labelledby={undefined}>`,
          "  <Sidebar.List>",
          '    <Sidebar.Item {...link("/inbox", path)}>',
          '      {icon("mail")}',
          `      ${t.inbox}`,
          "      <Sidebar.ItemBadge>4</Sidebar.ItemBadge>",
          "    </Sidebar.Item>",
          '    <Sidebar.Item {...link("/tasks", path)}>',
          '      {icon("check")}',
          `      ${t.tasks}`,
          "    </Sidebar.Item>",
          "  </Sidebar.List>",
          "</Sidebar.Group>",
          "<Sidebar.Group>",
          `  <Sidebar.GroupLabel actions={add("${t.addToWorkspace}")}>`,
          `    ${t.workspace}`,
          "  </Sidebar.GroupLabel>",
          "  <Sidebar.List>",
          "    <Sidebar.SubMenu defaultOpen>",
          `      ${trigger(lang, ` actions={add("${t.newProject}")}`)}`,
          '        {icon("board")}',
          `        ${t.projects}`,
          "      </Sidebar.SubMenuTrigger>",
          "      <Sidebar.SubList>",
          ...PROJECTS.flatMap((id) => project(lang, id, "        ")),
          "      </Sidebar.SubList>",
          "    </Sidebar.SubMenu>",
          ...branch(lang, "    ", t.teams, "layers", teams),
          "  </Sidebar.List>",
          "</Sidebar.Group>",
        ],
        [
          "    <Sidebar.Header>",
          '      <Button variant="ghost" size="sm" endIcon={svg("switch")}>',
          `        ${t.company}`,
          "      </Button>",
          "    </Sidebar.Header>",
        ],
        [
          "    <Sidebar.Footer>",
          '      <Button variant="ghost" size="sm" startIcon={svg("invite")}>',
          `        ${t.invite}`,
          "      </Button>",
          "    </Sidebar.Footer>",
        ],
      ),
    ),
  ];
};
