"use client";

import { Button } from "owsem-ui/base";
import { SpotlightCard } from "owsem-ui/owsem";
import type { CSSProperties } from "react";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";
import { isDefaultSetup, type TokenSetup } from "@/lib/token-setup";

const TEXT = {
  id: {
    title: "Cahaya mengikuti",
    body: "Kartu ini tenang saat diam. Arahkan penunjuk ke atasnya dan tepinya tersorot.",
    action: "Baca selengkapnya",
    link: "Panduan tema",
    linkBody: "Seluruh kartu adalah tautan.",
    cards: [
      ["Tema", "Warna, radius, dan gerak dari satu tempat."],
      ["Token", "Setiap nilai punya nama yang stabil."],
      ["Mode gelap", "Terang dan gelap, tanpa kode tambahan."],
      ["Gerak", "Pegas yang sama di mana-mana."],
      ["Aksesibilitas", "Papan ketik, pembaca layar, kontras."],
      ["CLI", "Salin komponen ke proyekmu."],
    ],
  },
  en: {
    title: "Light that follows",
    body: "This card is calm at rest. Move the pointer over it and its edge catches the light.",
    action: "Read more",
    link: "Theming guide",
    linkBody: "The whole card is a link.",
    cards: [
      ["Theming", "Color, radius, and motion from one place."],
      ["Tokens", "Every value has a stable name."],
      ["Dark mode", "Light and dark, with no extra code."],
      ["Motion", "The same springs everywhere."],
      ["Accessibility", "Keyboard, screen readers, contrast."],
      ["CLI", "Copy components into your project."],
    ],
  },
} satisfies Record<Lang, Record<string, unknown>>;

const RECOLOR = { "--ow-accent": "var(--ow-good)" } as CSSProperties;
const OFF = { "--ow-glow": 0 } as CSSProperties;

function Intro({ lang, style }: { lang: Lang; style?: CSSProperties }) {
  const t = TEXT[lang];
  return (
    <SpotlightCard.Root className="demo-spot-card" style={style}>
      <p className="demo-title">{t.title}</p>
      <p className="demo-muted">{t.body}</p>
      <Button size="sm" variant="outline">
        {t.action}
      </Button>
    </SpotlightCard.Root>
  );
}

function Cards({ lang }: { lang: Lang }) {
  return (
    <SpotlightCard.Group className="demo-spot-grid">
      {TEXT[lang].cards.map(([title, body]) => (
        <SpotlightCard.Root key={title} className="demo-spot-item">
          <p className="demo-title">{title}</p>
          <p className="demo-muted">{body}</p>
        </SpotlightCard.Root>
      ))}
    </SpotlightCard.Group>
  );
}

function LinkCard({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <SpotlightCard.Root className="demo-spot-card" render={<a href="#theming" />}>
      <p className="demo-title">{t.link}</p>
      <p className="demo-muted">{t.linkBody}</p>
    </SpotlightCard.Root>
  );
}

const imp = (setup: TokenSetup, base = false) => [
  ...(base
    ? [
        `import { Button } from "${isDefaultSetup(setup) ? "owsem-ui/base" : "@/components/owsem/button"}";`,
      ]
    : []),
  `import { SpotlightCard } from "${
    isDefaultSetup(setup) ? "owsem-ui/owsem" : "@/components/owsem/spotlight-card"
  }";`,
];

const introCode = (setup: TokenSetup, lang: Lang, rootProps = "") => {
  const t = TEXT[lang];
  return exampleFile("Intro", imp(setup, true), [
    `<SpotlightCard.Root${rootProps}>`,
    `  <h3>${t.title}</h3>`,
    `  <p>${t.body}</p>`,
    `  <Button size="sm" variant="outline">${t.action}</Button>`,
    "</SpotlightCard.Root>",
  ]);
};

export const spotlightCardDefinition = defineComponent({
  item: "spotlight-card",
  imports: ["SpotlightCard"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Satu kartu: tenang saat diam, dan di bawah penunjuk, permukaannya berpendar halus dan tepinya tersorot. Sentuh kartu untuk melihat cahayanya di ujung jari.",
        en: "One card: calm at rest, and under the pointer a faint glow on its surface and a lit edge. Tap it on a touch screen to see the light at your finger.",
      },
      uses: ["SpotlightCard", "Button"],
      demo: (lang) => <Intro lang={lang} />,
      code: (setup, lang) => [introCode(setup, lang)],
    },
    {
      id: "group",
      title: { id: "Grup", en: "Group" },
      description: {
        id: "Di dalam Group, cahayanya satu: tepi kartu di dekat penunjuk ikut menyala, juga di seberang celah.",
        en: "In a Group the light is one: the edges of the cards near the pointer light up too, across the gaps.",
      },
      uses: ["SpotlightCard"],
      demo: (lang) => <Cards lang={lang} />,
      code: (setup, lang) => [
        exampleFile("Features", imp(setup), [
          '<SpotlightCard.Group className="grid">',
          ...TEXT[lang].cards.flatMap(([title, body]) => [
            "  <SpotlightCard.Root>",
            `    <h3>${title}</h3>`,
            `    <p>${body}</p>`,
            "  </SpotlightCard.Root>",
          ]),
          "</SpotlightCard.Group>",
        ]),
        {
          name: "features.css",
          code: [
            ".grid {",
            "  display: grid;",
            "  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));",
            "  gap: 16px;",
            "}",
          ].join("\n"),
        },
      ],
    },
    {
      id: "link",
      title: { id: "Tautan", en: "Link" },
      description: {
        id: "render mengubah kartu menjadi tautan atau tombol; fokus papan ketik menampilkan cincin fokus.",
        en: "render makes the card a link or a button; keyboard focus shows the focus ring.",
      },
      uses: ["SpotlightCard"],
      demo: (lang) => <LinkCard lang={lang} />,
      code: (setup, lang) => [
        exampleFile("GuideCard", imp(setup), [
          '<SpotlightCard.Root render={<a href="/theming" />}>',
          `  <h3>${TEXT[lang].link}</h3>`,
          `  <p>${TEXT[lang].linkBody}</p>`,
          "</SpotlightCard.Root>",
        ]),
      ],
    },
    {
      id: "recolor",
      title: { id: "Warna", en: "Recolor" },
      description: {
        id: "Pasang --ow-accent di kartu (atau Group-nya) untuk mewarnai cahayanya.",
        en: "Set --ow-accent on the card (or its Group) to recolor the light.",
      },
      uses: ["SpotlightCard", "Button"],
      demo: (lang) => <Intro lang={lang} style={RECOLOR} />,
      code: (setup, lang) => {
        const token = `--${setup.prefix}`;
        return [
          introCode(setup, lang, ' className="card"'),
          {
            name: "card.css",
            code: [
              setup.mode === "isolated" ? ".card.ow-spotlight-card {" : ".card {",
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
        id: "--ow-glow: 0 mematikan cahaya sepenuhnya: tinggal kartu polos. Nilai di antaranya melemahkannya.",
        en: "--ow-glow: 0 puts the light out entirely: the plain card. Values in between dim it.",
      },
      uses: ["SpotlightCard", "Button"],
      demo: (lang) => <Intro lang={lang} style={OFF} />,
      code: (setup, lang) => {
        const token = `--${setup.prefix}`;
        return [
          introCode(setup, lang, ' className="card"'),
          {
            name: "card.css",
            code: [
              setup.mode === "isolated" ? ".card.ow-spotlight-card {" : ".card {",
              `  ${token}-glow: 0;`,
              "}",
            ].join("\n"),
          },
        ];
      },
    },
  ],
  anatomy: {
    specimen: (lang) => (
      <SpotlightCard.Group>
        <Intro lang={lang} />
      </SpotlightCard.Group>
    ),
  },
  parts: [
    {
      name: "Group",
      selector: ".ow-spotlight-card__group",
      note: {
        id: "Pembungkus opsional untuk grid kartu. Ia melacak penunjuk sekali dan menyalakan tiap kartu menurut jaraknya. Tata letaknya dari className-mu.",
        en: "An optional wrapper for a grid of cards. It tracks the pointer once and lights each card by its distance. Its layout is your className's.",
      },
    },
    {
      name: "Root",
      selector: ".ow-spotlight-card",
      note: {
        id: "Kartunya: panel dengan bayangan permukaan. Berisi dua lapisan cahaya dan kontenmu. Token tema yang dipasang di sini hanya berlaku untuknya.",
        en: "The card: a panel with the surface shadow. It holds the two layers of light and your content. Theme tokens set here apply to it alone.",
      },
      tokens: {
        "--ow-panel": "--_bg",
        "--ow-surface-shadow": "--_shadow",
        "--ow-fg": "--_fg",
        "--ow-accent": "--_light",
        "--ow-glow": "--_glow-a",
        "--ow-focus": "--_focus",
      },
    },
    {
      name: "Glow",
      selector: ".ow-spotlight-card__glow",
      note: {
        id: "Pendar lembut di permukaan, di bawah konten. Sebuah cakram berukuran tetap yang digeser dengan translate.",
        en: "The soft glow on the surface, under the content: a fixed-size disc moved by translate.",
      },
    },
    {
      name: "Edge",
      selector: ".ow-spotlight-card__edge",
      note: {
        id: "Cincin 1px di tepi, di atas pendar dan di bawah konten, tempat cahaya tampak menembus.",
        en: "A 1px ring along the edge, over the glow and under the content, that the light shows through.",
      },
    },
  ],
});

export default function SpotlightCardPage(props: ExamplePageProps) {
  return <ComponentPage definition={spotlightCardDefinition} {...props} />;
}
