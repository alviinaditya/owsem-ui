"use client";

import { Breadcrumb, Menu } from "owsem-ui/base";
import { Fragment } from "react";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile, importPath } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";

const TEXT = {
  id: {
    label: "Jejak halaman",
    home: "Beranda",
    docs: "Dokumentasi",
    components: "Komponen",
    navigation: "Navigasi",
    page: "Breadcrumb",
    more: "Tampilkan jalur",
    long: "Panduan memasang tema gelap untuk seluruh aplikasi Anda",
    longPage: "Mengganti token warna tanpa membangun ulang komponen",
  },
  en: {
    label: "Breadcrumb",
    home: "Home",
    docs: "Docs",
    components: "Components",
    navigation: "Navigation",
    page: "Breadcrumb",
    more: "Show path",
    long: "A guide to setting up a dark theme for your whole app",
    longPage: "Changing the color tokens without rebuilding the components",
  },
} satisfies Record<Lang, Record<string, string>>;

type Key = "home" | "docs" | "components" | "navigation" | "long";

/** Crumbs above the page, each a link: the key names its label and its (hash) address. */
function Crumbs({
  lang,
  keys,
  separator,
}: {
  lang: Lang;
  keys: readonly Key[];
  separator?: string;
}) {
  return keys.map((key) => (
    <Fragment key={key}>
      <Breadcrumb.Item>
        <Breadcrumb.Link href={`#${key}`}>{TEXT[lang][key]}</Breadcrumb.Link>
      </Breadcrumb.Item>
      <Breadcrumb.Separator>{separator}</Breadcrumb.Separator>
    </Fragment>
  ));
}

function Default({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <Breadcrumb.Root aria-label={t.label}>
      <Breadcrumb.List>
        <Crumbs lang={lang} keys={["home", "docs", "components"]} />
        <Breadcrumb.Item>
          <Breadcrumb.Page>{t.page}</Breadcrumb.Page>
        </Breadcrumb.Item>
      </Breadcrumb.List>
    </Breadcrumb.Root>
  );
}

/** The crumbs between the first and the last two fold into a Menu behind the dots. */
function Collapsed({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <Breadcrumb.Root aria-label={t.label}>
      <Breadcrumb.List>
        <Crumbs lang={lang} keys={["home"]} />
        <Breadcrumb.Item>
          <Menu.Root>
            <Breadcrumb.Ellipsis render={<Menu.Trigger />} aria-label={t.more} />
            <Menu.Portal>
              <Menu.Positioner align="start">
                <Menu.Popup>
                  <Menu.LinkItem href="#docs">{t.docs}</Menu.LinkItem>
                  <Menu.LinkItem href="#components">{t.components}</Menu.LinkItem>
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.Root>
        </Breadcrumb.Item>
        <Breadcrumb.Separator />
        <Crumbs lang={lang} keys={["navigation"]} />
        <Breadcrumb.Item>
          <Breadcrumb.Page>{t.page}</Breadcrumb.Page>
        </Breadcrumb.Item>
      </Breadcrumb.List>
    </Breadcrumb.Root>
  );
}

function Slash({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <Breadcrumb.Root aria-label={t.label}>
      <Breadcrumb.List>
        <Crumbs lang={lang} keys={["home", "docs", "components"]} separator="/" />
        <Breadcrumb.Item>
          <Breadcrumb.Page>{t.page}</Breadcrumb.Page>
        </Breadcrumb.Item>
      </Breadcrumb.List>
    </Breadcrumb.Root>
  );
}

function Long({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <Breadcrumb.Root aria-label={t.label}>
      <Breadcrumb.List>
        <Crumbs lang={lang} keys={["home", "long"]} />
        <Breadcrumb.Item>
          <Breadcrumb.Page>{t.longPage}</Breadcrumb.Page>
        </Breadcrumb.Item>
      </Breadcrumb.List>
    </Breadcrumb.Root>
  );
}

/** The code of a trail: one Item and Separator per crumb above the page, then the Page. */
const trail = (
  lang: Lang,
  keys: readonly Key[],
  page: string,
  separator?: string,
  links: (key: Key) => string = (key) => (key === "home" ? "/" : `/${key}`),
): string[] => {
  const t = TEXT[lang];
  return [
    `<Breadcrumb.Root aria-label="${t.label}">`,
    "  <Breadcrumb.List>",
    ...keys.flatMap((key) => [
      "    <Breadcrumb.Item>",
      `      <Breadcrumb.Link href="${links(key)}">${t[key]}</Breadcrumb.Link>`,
      "    </Breadcrumb.Item>",
      separator
        ? `    <Breadcrumb.Separator>${separator}</Breadcrumb.Separator>`
        : "    <Breadcrumb.Separator />",
    ]),
    "    <Breadcrumb.Item>",
    `      <Breadcrumb.Page>${page}</Breadcrumb.Page>`,
    "    </Breadcrumb.Item>",
    "  </Breadcrumb.List>",
    "</Breadcrumb.Root>",
  ];
};

export const breadcrumbDefinition = defineComponent({
  item: "breadcrumb",
  imports: ["Breadcrumb"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Tautan redup dari atas situs ke halaman ini, chevron di antaranya, dan halaman ini dalam warna teks.",
        en: "Muted links from the top of the site down to this page, chevrons between them, and this page in the text color.",
      },
      uses: ["Breadcrumb"],
      demo: (lang) => <Default lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "PageTrail",
          [`import { Breadcrumb } from "${importPath(setup, "breadcrumb")}";`],
          trail(lang, ["home", "docs", "components"], TEXT[lang].page),
        ),
      ],
    },
    {
      id: "collapsed",
      title: { id: "Diringkas", en: "Collapsed" },
      description: {
        id: "Crumb di tengah dilipat ke titik tiga, yang membuka Menu berisi tautannya. Beri Ellipsis sebuah aria-label.",
        en: "The crumbs in the middle fold into three dots that open a Menu of their links. Give the Ellipsis an aria-label.",
      },
      uses: ["Breadcrumb", "Menu"],
      demo: (lang) => <Collapsed lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "CollapsedTrail",
            [
              `import { Breadcrumb } from "${importPath(setup, "breadcrumb")}";`,
              `import { Menu } from "${importPath(setup, "menu")}";`,
            ],
            [
              `<Breadcrumb.Root aria-label="${t.label}">`,
              "  <Breadcrumb.List>",
              "    <Breadcrumb.Item>",
              `      <Breadcrumb.Link href="/">${t.home}</Breadcrumb.Link>`,
              "    </Breadcrumb.Item>",
              "    <Breadcrumb.Separator />",
              "    <Breadcrumb.Item>",
              "      <Menu.Root>",
              `        <Breadcrumb.Ellipsis render={<Menu.Trigger />} aria-label="${t.more}" />`,
              "        <Menu.Portal>",
              '          <Menu.Positioner align="start">',
              "            <Menu.Popup>",
              `              <Menu.LinkItem href="/docs">${t.docs}</Menu.LinkItem>`,
              `              <Menu.LinkItem href="/docs/components">${t.components}</Menu.LinkItem>`,
              "            </Menu.Popup>",
              "          </Menu.Positioner>",
              "        </Menu.Portal>",
              "      </Menu.Root>",
              "    </Breadcrumb.Item>",
              "    <Breadcrumb.Separator />",
              "    <Breadcrumb.Item>",
              `      <Breadcrumb.Link href="/docs/components/navigation">${t.navigation}</Breadcrumb.Link>`,
              "    </Breadcrumb.Item>",
              "    <Breadcrumb.Separator />",
              "    <Breadcrumb.Item>",
              `      <Breadcrumb.Page>${t.page}</Breadcrumb.Page>`,
              "    </Breadcrumb.Item>",
              "  </Breadcrumb.List>",
              "</Breadcrumb.Root>",
            ],
          ),
        ];
      },
    },
    {
      id: "separator",
      title: { id: "Pemisah", en: "Separator" },
      description: {
        id: "Isi Separator dengan pemisah Anda sendiri, seperti garis miring. Ia tetap tersembunyi dari pembaca layar.",
        en: "Put your own separator in Separator, such as a slash. It stays hidden from screen readers.",
      },
      uses: ["Breadcrumb"],
      demo: (lang) => <Slash lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "SlashTrail",
          [`import { Breadcrumb } from "${importPath(setup, "breadcrumb")}";`],
          trail(lang, ["home", "docs", "components"], TEXT[lang].page, "/"),
        ),
      ],
    },
    {
      id: "long",
      title: { id: "Label panjang", en: "Long labels" },
      description: {
        id: "Label yang panjang berakhir dengan elipsis di 12rem; deretnya membungkus bila ruangnya habis.",
        en: "A long label ends in an ellipsis at 12rem; the row wraps when it runs out of room.",
      },
      uses: ["Breadcrumb"],
      demo: (lang) => <Long lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "LongTrail",
          [`import { Breadcrumb } from "${importPath(setup, "breadcrumb")}";`],
          trail(lang, ["home", "long"], TEXT[lang].longPage, undefined, (key) =>
            key === "home" ? "/" : "/guides/dark-theme",
          ),
        ),
      ],
    },
  ],
  anatomy: {
    specimen: (lang) => {
      const t = TEXT[lang];
      return (
        <Breadcrumb.Root aria-label={t.label}>
          <Breadcrumb.List>
            <Breadcrumb.Item>
              <Breadcrumb.Link href="#home">{t.home}</Breadcrumb.Link>
            </Breadcrumb.Item>
            <Breadcrumb.Separator />
            <Breadcrumb.Item>
              <Breadcrumb.Ellipsis />
            </Breadcrumb.Item>
            <Breadcrumb.Separator />
            <Breadcrumb.Item>
              <Breadcrumb.Page>{t.page}</Breadcrumb.Page>
            </Breadcrumb.Item>
          </Breadcrumb.List>
        </Breadcrumb.Root>
      );
    },
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-breadcrumb",
      note: {
        id: "Landmark nav bernama “Breadcrumb”; ganti namanya lewat aria-label dalam bahasa halaman Anda.",
        en: "A nav landmark named “Breadcrumb”; rename it with an aria-label in your page's language.",
      },
    },
    {
      name: "List",
      selector: ".ow-breadcrumb__list",
      note: {
        id: "Daftar berurut satu baris yang membungkus, teksnya 0,875rem dalam warna muted.",
        en: "An ordered list in one row that wraps, its text 0.875rem in the muted color.",
      },
      tokens: {
        "--ow-muted": "--_muted",
        "--ow-fg": "--_fg",
        "--ow-focus": "--_focus",
      },
    },
    {
      name: "Link",
      selector: ".ow-breadcrumb__link",
      note: {
        id: "Halaman di atas halaman ini: muted, berubah ke warna teks di bawah pointer, dan terpotong dengan elipsis di 12rem.",
        en: "A page above this one: muted, it turns to the text color under the pointer, and is cut with an ellipsis at 12rem.",
      },
      tokens: {
        "--ow-radius": "--_radius",
      },
    },
    {
      name: "Separator",
      selector: ".ow-breadcrumb__separator",
      note: {
        id: "Chevron seukuran teks, 70% dari warna muted, yang berbalik arah pada tulisan kanan-ke-kiri. Tersembunyi dari pembaca layar.",
        en: "A chevron the size of the text, 70% of the muted color, which turns around in right-to-left writing. Hidden from screen readers.",
      },
      tokens: {
        "--ow-muted": "--_line",
      },
    },
    {
      name: "Ellipsis",
      selector: ".ow-breadcrumb__ellipsis",
      note: {
        id: "Crumb yang dilipat, sebagai titik tiga dalam kotak 24px. Sebagai pemicu Menu ia menjadi tombol yang diberi tint saat disorot dan saat menunya terbuka.",
        en: "Folded crumbs, as three dots in a 24px box. As a Menu's trigger it is a button, tinted on hover and while its menu is open.",
      },
      tokens: {
        "--ow-hover": "--_hover",
        "--ow-radius": "--_radius",
      },
    },
    {
      name: "Page",
      selector: ".ow-breadcrumb__page",
      note: {
        id: 'Halaman ini: teks berbobot 500 dalam warna teks, dengan aria-current="page". Bukan tautan.',
        en: 'This page: weight-500 text in the text color, with aria-current="page". Not a link.',
      },
      tokens: {
        "--ow-fg": "--_fg",
      },
    },
  ],
});

export default function BreadcrumbPage(props: ExamplePageProps) {
  return <ComponentPage definition={breadcrumbDefinition} {...props} />;
}
