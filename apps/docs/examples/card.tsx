"use client";

import { Button, Card } from "owsem-ui/base";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile, importPath } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";
import type { TokenSetup } from "@/lib/token-setup";

const TEXT = {
  id: {
    storage: "Penyimpanan",
    storageBody: "Ruang disk yang dipakai aplikasi, dari semua volumenya.",
    used: "12 GB dari 40 GB terpakai.",
    checked: "Diperiksa semenit lalu",
    resize: "Ubah ukuran",
    activity: "Aktivitas terbaru",
    activityBody: "Kejadian terbaru di aplikasi ini.",
    viewAll: "Lihat semua",
    events: [
      ["Deploy v2.4.1 selesai", "2 mnt"],
      ["Aplikasi dimulai ulang", "1 jam"],
      ["Domain app.contoh.id ditambahkan", "Kemarin"],
    ],
    panel: "Panel",
    panelBody: "Isi utama halaman, di atas bayangan permukaan.",
    well: "Sumur",
    wellBody: "Isi pendukung yang mundur ke belakang, tanpa bayangan.",
    sizes: { sm: "Kecil", md: "Sedang", lg: "Besar" },
    padding: { sm: "Padding 16px.", md: "Padding 20px.", lg: "Padding 24px." },
    apps: [
      { name: "WordPress", body: "Situs dan blog, dengan MySQL." },
      { name: "Ghost", body: "Publikasi dan newsletter." },
    ],
    install: "Pasang",
  },
  en: {
    storage: "Storage",
    storageBody: "The disk space the app uses, across its volumes.",
    used: "12 GB of 40 GB used.",
    checked: "Checked a minute ago",
    resize: "Resize",
    activity: "Recent activity",
    activityBody: "The latest events in this app.",
    viewAll: "View all",
    events: [
      ["Deployed v2.4.1", "2 min"],
      ["Restarted the app", "1 h"],
      ["Added app.example.com", "Yesterday"],
    ],
    panel: "Panel",
    panelBody: "The page's main content, on the surface shadow.",
    well: "Well",
    wellBody: "Supporting content that sits back, with no shadow.",
    sizes: { sm: "Small", md: "Medium", lg: "Large" },
    padding: { sm: "16px padding.", md: "20px padding.", lg: "24px padding." },
    apps: [
      { name: "WordPress", body: "Sites and blogs, with MySQL." },
      { name: "Ghost", body: "Publishing and newsletters." },
    ],
    install: "Install",
  },
} satisfies Record<Lang, unknown>;

const SIZES = ["sm", "md", "lg"] as const;

function Default({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <Card.Root className="demo-card-panel">
      <Card.Header>
        <Card.Title>{t.storage}</Card.Title>
        <Card.Description>{t.storageBody}</Card.Description>
      </Card.Header>
      <Card.Content>{t.used}</Card.Content>
      <Card.Footer>
        <Button size="sm" variant="secondary">
          {t.resize}
        </Button>
        {t.checked}
      </Card.Footer>
    </Card.Root>
  );
}

function WithAction({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <Card.Root className="demo-card-panel">
      <Card.Header>
        <Card.Title>{t.activity}</Card.Title>
        <Card.Description>{t.activityBody}</Card.Description>
        <Card.Action>
          <Button size="sm" variant="ghost">
            {t.viewAll}
          </Button>
        </Card.Action>
      </Card.Header>
      <Card.Content>
        <ul className="demo-card-list">
          {t.events.map(([event, time]) => (
            <li key={event}>
              <span>{event}</span>
              <span className="demo-card-time">{time}</span>
            </li>
          ))}
        </ul>
      </Card.Content>
    </Card.Root>
  );
}

function Variants({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <Card.Root className="demo-card-panel">
      <Card.Header>
        <Card.Title>{t.panel}</Card.Title>
        <Card.Description>{t.panelBody}</Card.Description>
      </Card.Header>
      <Card.Content>
        <Card.Root variant="well" size="sm">
          <Card.Header>
            {/* biome-ignore lint/a11y/useHeadingContent: the Title fills it */}
            <Card.Title render={<h4 />}>{t.well}</Card.Title>
            <Card.Description>{t.wellBody}</Card.Description>
          </Card.Header>
        </Card.Root>
      </Card.Content>
    </Card.Root>
  );
}

function Sizes({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-card-grid">
      {SIZES.map((size) => (
        <Card.Root key={size} size={size}>
          <Card.Header>
            <Card.Title>{t.sizes[size]}</Card.Title>
            <Card.Description>{t.padding[size]}</Card.Description>
          </Card.Header>
        </Card.Root>
      ))}
    </div>
  );
}

function Links({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-card-grid">
      {t.apps.map((app) => (
        <Card.Root key={app.name} render={<a href={`#${app.name.toLowerCase()}`} />}>
          <Card.Header>
            <Card.Title>{app.name}</Card.Title>
            <Card.Description>{app.body}</Card.Description>
          </Card.Header>
        </Card.Root>
      ))}
    </div>
  );
}

const imports = (setup: TokenSetup, withButton = false) => [
  ...(withButton ? [`import { Button } from "${importPath(setup, "button")}";`] : []),
  `import { Card } from "${importPath(setup, "card")}";`,
];

export const cardDefinition = defineComponent({
  item: "card",
  imports: ["Card"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Header dengan Title dan Description, lalu Content dan Footer: panel di atas bayangan permukaan, tanpa tepi.",
        en: "A Header with a Title and a Description, then Content and a Footer: a panel on the surface shadow, with no edge.",
      },
      uses: [
        "Card",
        "Card.Header",
        "Card.Title",
        "Card.Description",
        "Card.Content",
        "Card.Footer",
        "Button",
      ],
      demo: (lang) => <Default lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile("StorageCard", imports(setup, true), [
            "<Card.Root>",
            "  <Card.Header>",
            `    <Card.Title>${t.storage}</Card.Title>`,
            `    <Card.Description>${t.storageBody}</Card.Description>`,
            "  </Card.Header>",
            `  <Card.Content>${t.used}</Card.Content>`,
            "  <Card.Footer>",
            `    <Button size="sm" variant="secondary">${t.resize}</Button>`,
            `    ${t.checked}`,
            "  </Card.Footer>",
            "</Card.Root>",
          ]),
        ];
      },
    },
    {
      id: "action",
      title: { id: "Aksi", en: "Action" },
      description: {
        id: "Card.Action menaruh tombol atau tautan di ujung Header, di tengah baris Title.",
        en: "Card.Action puts a button or a link at the end of the Header, centered on the Title's line.",
      },
      uses: [
        "Card",
        "Card.Header",
        "Card.Title",
        "Card.Description",
        "Card.Action",
        "Card.Content",
        "Button",
      ],
      demo: (lang) => <WithAction lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile("RecentActivity", imports(setup, true), [
            "<Card.Root>",
            "  <Card.Header>",
            `    <Card.Title>${t.activity}</Card.Title>`,
            `    <Card.Description>${t.activityBody}</Card.Description>`,
            "    <Card.Action>",
            `      <Button size="sm" variant="ghost">${t.viewAll}</Button>`,
            "    </Card.Action>",
            "  </Card.Header>",
            "  <Card.Content>",
            '    <ul className="activity">',
            ...t.events.flatMap(([event, time]) => [
              "      <li>",
              `        <span>${event}</span>`,
              `        <time>${time}</time>`,
              "      </li>",
            ]),
            "    </ul>",
            "  </Card.Content>",
            "</Card.Root>",
          ]),
        ];
      },
    },
    {
      id: "variants",
      title: { id: "Varian", en: "Variants" },
      description: {
        id: "default adalah panel di atas bayangan permukaan; well adalah sumur yang menjorok, warna --ow-well-bg tanpa bayangan, misalnya di dalam panel.",
        en: "default is a panel on the surface shadow; well is a recessed well, --ow-well-bg with no shadow, here inside a panel.",
      },
      uses: ["Card", "Card.Header", "Card.Title", "Card.Description"],
      demo: (lang) => <Variants lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile("Variants", imports(setup), [
            "<Card.Root>",
            "  <Card.Header>",
            `    <Card.Title>${t.panel}</Card.Title>`,
            `    <Card.Description>${t.panelBody}</Card.Description>`,
            "  </Card.Header>",
            "  <Card.Content>",
            '    <Card.Root variant="well" size="sm">',
            "      <Card.Header>",
            `        <Card.Title render={<h4 />}>${t.well}</Card.Title>`,
            `        <Card.Description>${t.wellBody}</Card.Description>`,
            "      </Card.Header>",
            "    </Card.Root>",
            "  </Card.Content>",
            "</Card.Root>",
          ]),
        ];
      },
    },
    {
      id: "sizes",
      title: { id: "Ukuran", en: "Sizes" },
      description: {
        id: "sm, md, dan lg mengatur padding: 16, 20, dan 24px.",
        en: "sm, md, and lg set the padding: 16, 20, and 24px.",
      },
      uses: ["Card", "Card.Header", "Card.Title", "Card.Description"],
      demo: (lang) => <Sizes lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "Sizes",
            imports(setup),
            SIZES.flatMap((size) => [
              `<Card.Root size="${size}">`,
              "  <Card.Header>",
              `    <Card.Title>${t.sizes[size]}</Card.Title>`,
              `    <Card.Description>${t.padding[size]}</Card.Description>`,
              "  </Card.Header>",
              "</Card.Root>",
            ]),
          ),
        ];
      },
    },
    {
      id: "link",
      title: { id: "Tautan", en: "Link" },
      description: {
        id: "Dirender sebagai tautan, seluruh kartu menjadi satu target: nadanya berubah saat disorot dan cincin fokus tampil, tanpa tepi.",
        en: "Rendered as a link, the whole card is one target: its tone changes on hover and the focus ring shows, never an edge.",
      },
      uses: ["Card", "Card.Header", "Card.Title", "Card.Description"],
      demo: (lang) => <Links lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "AppLinks",
            imports(setup),
            t.apps.flatMap((app) => [
              `<Card.Root render={<a href="/apps/${app.name.toLowerCase()}" />}>`,
              "  <Card.Header>",
              `    <Card.Title>${app.name}</Card.Title>`,
              `    <Card.Description>${app.body}</Card.Description>`,
              "  </Card.Header>",
              "</Card.Root>",
            ]),
          ),
        ];
      },
    },
  ],
  anatomy: {
    specimen: (lang) => {
      const t = TEXT[lang];
      return (
        <Card.Root className="demo-card-panel">
          <Card.Header>
            <Card.Title>{t.storage}</Card.Title>
            <Card.Description>{t.storageBody}</Card.Description>
            <Card.Action>
              <Button size="sm" variant="ghost">
                {t.resize}
              </Button>
            </Card.Action>
          </Card.Header>
          <Card.Content>{t.used}</Card.Content>
          <Card.Footer>{t.checked}</Card.Footer>
        </Card.Root>
      );
    },
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-card",
      note: {
        id: "Panel di atas bayangan permukaan, sudutnya radius tema, tanpa tepi. Ia memberi padding atas dan bawah serta jarak antarbagian; sisi kiri dan kanan dipadding oleh tiap bagian.",
        en: "A panel on the surface shadow with the theme's radius and no edge. It pads the top and the bottom and spaces its parts; each part pads its own sides.",
      },
      tokens: {
        "--ow-panel": "--_bg",
        "--ow-surface-shadow": "--_shadow",
        "--ow-radius": "--_radius",
        "--ow-focus": "--_focus",
      },
    },
    {
      name: "Header",
      selector: ".ow-card__header",
      note: {
        id: "Grid: Title dan Description di kolom pertama; kolom kedua hanya ada bila ada Action.",
        en: "A grid: the Title and Description in the first column; a second column exists only with an Action.",
      },
    },
    {
      name: "Title",
      selector: ".ow-card__title",
      note: {
        id: "Sebuah h3, 16px semibold. Render tingkat heading lain lewat render.",
        en: "An h3, 16px semibold. Render another heading level with render.",
      },
      tokens: { "--ow-fg": "--_fg" },
    },
    {
      name: "Description",
      selector: ".ow-card__description",
      note: {
        id: "Sebuah p dengan warna redup, 4px di bawah Title.",
        en: "A p in the muted color, 4px under the Title.",
      },
      tokens: { "--ow-muted": "--_muted" },
    },
    {
      name: "Action",
      selector: ".ow-card__action",
      note: {
        id: "Di ujung Header, sejajar Title dan merentang di samping Description.",
        en: "At the end of the Header, level with the Title and spanning beside the Description.",
      },
    },
    {
      name: "Content",
      selector: ".ow-card__content",
      note: {
        id: "Isi kartu, dipadding ke sisi kartu.",
        en: "The body, padded to the card's sides.",
      },
    },
    {
      name: "Footer",
      selector: ".ow-card__footer",
      note: {
        id: "Baris di bawah: tombol, atau catatan pendek berwarna redup.",
        en: "A row at the bottom: buttons, or a short note in the muted color.",
      },
      tokens: { "--ow-muted": "--_muted" },
    },
  ],
});

export default function CardPage(props: ExamplePageProps) {
  return <ComponentPage definition={cardDefinition} {...props} />;
}
