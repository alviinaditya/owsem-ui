"use client";

import { Button } from "owsem-ui/base";
import { LumenRailNav } from "owsem-ui/owsem";
import { type CSSProperties, useState } from "react";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { Icon, type IconName } from "@/components/icons/icon";
import { defineComponent, exampleFile, importPath } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";
import { isDefaultSetup, type TokenSetup } from "@/lib/token-setup";

const TEXT = {
  id: {
    nav: "Aplikasi",
    overview: "Ikhtisar",
    dashboard: "Dasbor",
    explore: "Jelajahi",
    templates: "Templat",
    projects: "Proyek",
    tokens: "Token",
    motion: "Gerak",
    activity: "Aktivitas",
    settings: "Pengaturan",
    previous: "Sebelumnya",
    next: "Berikutnya",
  },
  en: {
    nav: "App",
    overview: "Overview",
    dashboard: "Dashboard",
    explore: "Explore",
    templates: "Templates",
    projects: "Projects",
    tokens: "Tokens",
    motion: "Motion",
    activity: "Activity",
    settings: "Settings",
    previous: "Previous",
    next: "Next",
  },
} satisfies Record<Lang, Record<string, string>>;

type Page = "dashboard" | "explore" | "templates" | "tokens" | "motion" | "activity" | "settings";

/** The pages in reading order, each with the group it belongs to and its icon. */
const PAGES: { page: Page; group: "overview" | "projects"; icon: IconName }[] = [
  { page: "dashboard", group: "overview", icon: "layout-dashboard" },
  { page: "explore", group: "overview", icon: "layout-grid" },
  { page: "templates", group: "overview", icon: "file-text" },
  { page: "tokens", group: "projects", icon: "sliders-horizontal" },
  { page: "motion", group: "projects", icon: "rotate-ccw" },
  { page: "activity", group: "projects", icon: "message-square" },
  { page: "settings", group: "projects", icon: "square-kanban" },
];

const GROUPS = ["overview", "projects"] as const;

/** A demo nav that keeps its own current page: a click picks it, and the light travels. */
function Nav({
  lang,
  current,
  onCurrent,
  icons = false,
  style,
}: {
  lang: Lang;
  current: Page;
  onCurrent: (page: Page) => void;
  icons?: boolean | undefined;
  style?: CSSProperties | undefined;
}) {
  const t = TEXT[lang];
  return (
    <LumenRailNav.Root aria-label={t.nav} className="demo-lumen-rail" style={style}>
      {GROUPS.map((group) => (
        <LumenRailNav.Group key={group}>
          <LumenRailNav.GroupLabel>{t[group]}</LumenRailNav.GroupLabel>
          <LumenRailNav.List>
            {PAGES.filter((p) => p.group === group).map(({ page, icon }) => (
              <LumenRailNav.Node key={page}>
                <LumenRailNav.Link
                  href={`#${page}`}
                  current={current === page}
                  onClick={(event) => {
                    event.preventDefault();
                    onCurrent(page);
                  }}
                >
                  {icons ? (
                    <LumenRailNav.Icon>
                      <Icon name={icon} size={16} />
                    </LumenRailNav.Icon>
                  ) : null}
                  {t[page]}
                </LumenRailNav.Link>
              </LumenRailNav.Node>
            ))}
          </LumenRailNav.List>
        </LumenRailNav.Group>
      ))}
    </LumenRailNav.Root>
  );
}

function Demo({ lang, icons, style }: { lang: Lang; icons?: boolean; style?: CSSProperties }) {
  const [current, setCurrent] = useState<Page>("explore");
  return <Nav lang={lang} current={current} onCurrent={setCurrent} icons={icons} style={style} />;
}

/** The current page comes from state the nav does not own: two buttons step through the pages. */
function Controlled({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [index, setIndex] = useState(1);
  const go = (by: number) => setIndex((i) => (i + by + PAGES.length) % PAGES.length);
  return (
    <div className="demo-lumen-stack">
      <Nav
        lang={lang}
        current={PAGES[index]?.page ?? "dashboard"}
        onCurrent={(page) => setIndex(PAGES.findIndex((p) => p.page === page))}
      />
      <div className="demo-lumen-buttons">
        <Button variant="secondary" data-demo="previous" onClick={() => go(-1)}>
          {t.previous}
        </Button>
        <Button variant="secondary" data-demo="next" onClick={() => go(1)}>
          {t.next}
        </Button>
      </div>
    </div>
  );
}

/** One complete instance for Inspect, short enough to fit the sheet: both groups, an icon. */
function Specimen({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <LumenRailNav.Root aria-label={t.nav} className="demo-lumen-rail">
      {GROUPS.map((group, i) => (
        <LumenRailNav.Group key={group}>
          <LumenRailNav.GroupLabel>{t[group]}</LumenRailNav.GroupLabel>
          <LumenRailNav.List>
            {[PAGES[i === 0 ? 0 : 3], PAGES[i === 0 ? 1 : 4]].map((p) => (
              <LumenRailNav.Node key={p?.page}>
                <LumenRailNav.Link
                  href={`#${p?.page}`}
                  current={p?.page === "explore"}
                  data-demo={p?.page}
                >
                  <LumenRailNav.Icon>
                    <Icon name={p?.icon ?? "file-text"} size={16} />
                  </LumenRailNav.Icon>
                  {p ? t[p.page] : null}
                </LumenRailNav.Link>
              </LumenRailNav.Node>
            ))}
          </LumenRailNav.List>
        </LumenRailNav.Group>
      ))}
    </LumenRailNav.Root>
  );
}

const RECOLOR = { "--ow-accent": "var(--ow-good)" } as CSSProperties;
const GLOW_OFF = { "--ow-glow": 0 } as CSSProperties;

const imp = (setup: TokenSetup, extra: string[] = []) => [
  ...extra,
  `import { LumenRailNav } from "${
    isDefaultSetup(setup) ? "owsem-ui/owsem" : "@/components/owsem/lumen-rail-nav"
  }";`,
];

/** The lucide-react names of the icons the demos draw. */
const LUCIDE: Record<IconName, string> = {
  "layout-dashboard": "LayoutDashboard",
  "layout-grid": "LayoutGrid",
  "file-text": "FileText",
  "sliders-horizontal": "SlidersHorizontal",
  "rotate-ccw": "RotateCcw",
  "message-square": "MessageSquare",
  "square-kanban": "SquareKanban",
} as Record<IconName, string>;

/** The nav of the Default example, as a component fed by the current path. */
const sidebar = (lang: Lang, { icons = false, rootProps = "" } = {}) => {
  const t = TEXT[lang];
  const lines = [`<LumenRailNav.Root aria-label="${t.nav}"${rootProps}>`];
  for (const group of GROUPS) {
    lines.push(
      "  <LumenRailNav.Group>",
      `    <LumenRailNav.GroupLabel>${t[group]}</LumenRailNav.GroupLabel>`,
      "    <LumenRailNav.List>",
    );
    for (const { page, icon } of PAGES.filter((p) => p.group === group)) {
      lines.push(
        "      <LumenRailNav.Node>",
        `        <LumenRailNav.Link href="/${page}" current={path === "/${page}"}>`,
      );
      if (icons) {
        lines.push(
          "          <LumenRailNav.Icon>",
          `            <${LUCIDE[icon]} />`,
          "          </LumenRailNav.Icon>",
        );
      }
      lines.push(
        `          ${t[page]}`,
        "        </LumenRailNav.Link>",
        "      </LumenRailNav.Node>",
      );
    }
    lines.push("    </LumenRailNav.List>", "  </LumenRailNav.Group>");
  }
  return [...lines, "</LumenRailNav.Root>"];
};

const sidebarFile = (
  setup: TokenSetup,
  lang: Lang,
  options?: { icons?: boolean; rootProps?: string },
) => {
  const icons = options?.icons
    ? [`import { ${[...new Set(Object.values(LUCIDE))].sort().join(", ")} } from "lucide-react";`]
    : [];
  const file = exampleFile("Sidebar", imp(setup, icons), sidebar(lang, options));
  // The props go on the component.
  return { ...file, code: file.code.replace("Sidebar()", "Sidebar({ path }: { path: string })") };
};

export const lumenRailNavDefinition = defineComponent({
  item: "lumen-rail-nav",
  imports: ["LumenRailNav"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Dua grup dengan satu rail; titik cahaya berada di halaman saat ini dan berjalan ke halaman yang dipilih.",
        en: "Two groups on one rail; a point of light rests on the current page and travels to the one you pick.",
      },
      uses: ["LumenRailNav"],
      demo: (lang) => <Demo lang={lang} />,
      code: (setup, lang) => [sidebarFile(setup, lang)],
    },
    {
      id: "icons",
      title: { id: "Ikon", en: "Icons" },
      description: {
        id: "Ikon dekoratif sebelum teks, seukuran font baris ditambah 2px.",
        en: "A decorative icon before the text, the row's font size plus 2px.",
      },
      uses: ["LumenRailNav"],
      demo: (lang) => <Demo lang={lang} icons />,
      code: (setup, lang) => [sidebarFile(setup, lang, { icons: true })],
    },
    {
      id: "controlled",
      title: { id: "Terkendali", en: "Controlled" },
      description: {
        id: "Halaman saat ini datang dari state di luar nav; tombol mengubahnya dan cahaya mengikuti.",
        en: "The current page comes from state outside the nav; buttons change it and the light follows.",
      },
      uses: ["LumenRailNav", "Button"],
      demo: (lang) => <Controlled lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        const base = importPath(setup, "button");
        return [
          sidebarFile(setup, lang),
          {
            name: "pager.tsx",
            code: [
              'import { useState } from "react";',
              `import { Button } from "${base}";`,
              'import { Sidebar } from "./sidebar";',
              "",
              `const pages = [${PAGES.map((p) => `"/${p.page}"`).join(", ")}];`,
              "",
              "export function Pager() {",
              "  const [index, setIndex] = useState(1);",
              "  const go = (by: number) => setIndex((i) => (i + by + pages.length) % pages.length);",
              "  return (",
              "    <>",
              '      <Sidebar path={pages[index] ?? "/"} />',
              `      <Button onClick={() => go(-1)}>${t.previous}</Button>`,
              `      <Button onClick={() => go(1)}>${t.next}</Button>`,
              "    </>",
              "  );",
              "}",
            ].join("\n"),
          },
        ];
      },
    },
    {
      id: "recolor",
      title: { id: "Warna", en: "Recolor" },
      description: {
        id: "Pasang --ow-accent di navnya: titik, ekor, percikan, dan kilau semuanya berubah warna.",
        en: "Set --ow-accent on the nav: the point, tail, sparks, and flare all take the color.",
      },
      uses: ["LumenRailNav"],
      demo: (lang) => <Demo lang={lang} style={RECOLOR} />,
      code: (setup, lang) => {
        const token = `--${setup.prefix}`;
        return [
          sidebarFile(setup, lang, { rootProps: ' className="sidebar"' }),
          {
            name: "sidebar.css",
            code: [
              setup.mode === "isolated" ? ".sidebar.ow-lumen-rail-nav {" : ".sidebar {",
              `  ${token}-accent: var(${token}-good);`,
              "}",
            ].join("\n"),
          },
        ];
      },
    },
    {
      id: "glow-off",
      title: { id: "Tanpa cahaya", en: "Glow off" },
      description: {
        id: "Dengan --ow-glow: 0, rail tetap kinetis: titik, perjalanannya, dan slab polos, tanpa ekor, mote, percikan, atau kilau.",
        en: "With --ow-glow: 0 the rail stays kinetic: the point, its travel, and a plain slab, with no tail, motes, sparks, or flare.",
      },
      uses: ["LumenRailNav"],
      demo: (lang) => <Demo lang={lang} style={GLOW_OFF} />,
      code: (setup, lang) => {
        const token = `--${setup.prefix}`;
        return [
          sidebarFile(setup, lang, { rootProps: ' className="sidebar"' }),
          {
            name: "sidebar.css",
            code: [
              setup.mode === "isolated" ? ".sidebar.ow-lumen-rail-nav {" : ".sidebar {",
              `  ${token}-glow: 0;`,
              "}",
            ].join("\n"),
          },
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
      selector: ".ow-lumen-rail-nav",
      note: {
        id: "nav yang memuat lapisan rail dan highlight hover. Token tema yang dipasang di sini hanya berlaku untuknya.",
        en: "The nav, holding the rail layer and the hover highlight. Theme tokens set here apply to it alone.",
      },
      tokens: {
        "--ow-accent": "--_accent",
        "--ow-line": "--_rail",
        "--ow-fg": "--_node",
        "--ow-bg": "--_surface",
      },
    },
    {
      name: "Group",
      selector: ".ow-lumen-rail-nav__group",
      note: {
        id: "Sekelompok tautan di bawah satu label; diberi nama oleh labelnya.",
        en: "A set of links under one label; named by its label.",
      },
    },
    {
      name: "GroupLabel",
      selector: ".ow-lumen-rail-nav__group-label",
      note: {
        id: "Label grup, satu perhentian di rail luar.",
        en: "A group's label, a stop on the outer rail.",
      },
    },
    {
      name: "List",
      selector: ".ow-lumen-rail-nav__list",
      note: {
        id: "Daftar tautan sebuah grup.",
        en: "The links of a group.",
      },
    },
    {
      name: "Link",
      selector: "a[aria-current]",
      note: {
        id: "Baris halaman, satu perhentian di rail dalam. current memasang aria-current, dan cahaya berhenti di sini.",
        en: "A page's row, a stop on the inner rail. current sets aria-current, and the light rests here.",
      },
    },
    {
      name: "Icon",
      selector: '[data-demo="motion"] .ow-lumen-rail-nav__icon',
      note: {
        id: "Ikon dekoratif sebelum teks, seukuran font baris ditambah 2px.",
        en: "A decorative icon before the text, the row's font size plus 2px.",
      },
    },
  ],
});

export default function LumenRailNavPage(props: ExamplePageProps) {
  return <ComponentPage definition={lumenRailNavDefinition} {...props} />;
}
