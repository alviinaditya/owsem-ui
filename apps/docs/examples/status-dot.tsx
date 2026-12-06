"use client";

import { StatusDot, type StatusDotSize, type StatusDotTone } from "owsem-ui/base";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile, importPath } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";

const TEXT = {
  id: {
    online: "Daring",
    unknown: "Tidak diketahui",
    deploying: "Sedang dipasang",
    healthy: "Sehat",
    degraded: "Menurun",
    down: "Mati",
    live: "Langsung",
    incident: "Ada gangguan",
    sm: "Kecil",
    md: "Sedang",
    lg: "Besar",
    servers: "Server",
  },
  en: {
    online: "Online",
    unknown: "Unknown",
    deploying: "Deploying",
    healthy: "Healthy",
    degraded: "Degraded",
    down: "Down",
    live: "Live",
    incident: "Incident",
    sm: "Small",
    md: "Medium",
    lg: "Large",
    servers: "Servers",
  },
} satisfies Record<Lang, Record<string, string>>;

type Text = (typeof TEXT)[Lang];

const SIZES: readonly StatusDotSize[] = ["sm", "md", "lg"];

/** Each tone with a status it fits: the label says it, the tone only backs it up. */
const TONES: readonly { tone: StatusDotTone; label: keyof Text }[] = [
  { tone: "neutral", label: "unknown" },
  { tone: "accent", label: "deploying" },
  { tone: "good", label: "healthy" },
  { tone: "warning", label: "degraded" },
  { tone: "critical", label: "down" },
];

const SERVERS = [
  { name: "api-1", tone: "good", label: "healthy" },
  { name: "api-2", tone: "warning", label: "degraded" },
  { name: "worker-1", tone: "critical", label: "down" },
] as const;

function Default({ lang }: { lang: Lang }) {
  return (
    <span className="demo-status-dot-label">
      <StatusDot tone="good" />
      {TEXT[lang].online}
    </span>
  );
}

function Tones({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-status-dot-col">
      {TONES.map(({ tone, label }) => (
        <span key={tone} className="demo-status-dot-label">
          <StatusDot tone={tone} />
          {t[label]}
        </span>
      ))}
    </div>
  );
}

function Sizes({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-status-dot-row">
      {SIZES.map((size) => (
        <span key={size} className="demo-status-dot-label">
          <StatusDot size={size} tone="accent" />
          {t[size]}
        </span>
      ))}
    </div>
  );
}

function Live({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-status-dot-col">
      <span className="demo-status-dot-label">
        <StatusDot tone="good" ping />
        {t.live}
      </span>
      <span className="demo-status-dot-label">
        <StatusDot tone="critical" ping />
        {t.incident}
      </span>
    </div>
  );
}

function Named({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <ul className="demo-status-dot-list" aria-label={t.servers}>
      {SERVERS.map((server) => (
        <li key={server.name}>
          {server.name}
          <StatusDot tone={server.tone} label={t[server.label]} />
        </li>
      ))}
    </ul>
  );
}

export const statusDotDefinition = defineComponent({
  item: "status-dot",
  imports: ["StatusDot"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Titik bulat kecil di samping labelnya. Ia dekoratif: labelnya yang dibaca screen reader.",
        en: "A small round dot beside its label. It is decorative: screen readers read the label.",
      },
      uses: ["StatusDot"],
      demo: (lang) => <Default lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "OnlineStatus",
          [`import { StatusDot } from "${importPath(setup, "status-dot")}";`],
          ["<span>", '  <StatusDot tone="good" />', `  ${TEXT[lang].online}`, "</span>"],
        ),
      ],
    },
    {
      id: "tones",
      title: { id: "Nada", en: "Tones" },
      description: {
        id: "neutral, accent, good, warning, dan critical, masing-masing dengan label yang menyebut statusnya.",
        en: "neutral, accent, good, warning, and critical, each with a label that names the status.",
      },
      uses: ["StatusDot"],
      demo: (lang) => <Tones lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "HealthStatuses",
          [`import { StatusDot } from "${importPath(setup, "status-dot")}";`],
          TONES.flatMap(({ tone, label }) => [
            "<span>",
            tone === "neutral" ? "  <StatusDot />" : `  <StatusDot tone="${tone}" />`,
            `  ${TEXT[lang][label]}`,
            "</span>",
          ]),
        ),
      ],
    },
    {
      id: "sizes",
      title: { id: "Ukuran", en: "Sizes" },
      description: {
        id: "sm, md, dan lg: 6, 8, dan 10px.",
        en: "sm, md, and lg: 6, 8, and 10px.",
      },
      uses: ["StatusDot"],
      demo: (lang) => <Sizes lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "Sizes",
          [`import { StatusDot } from "${importPath(setup, "status-dot")}";`],
          SIZES.flatMap((size) => [
            "<span>",
            `  <StatusDot size="${size}" tone="accent" />`,
            `  ${TEXT[lang][size]}`,
            "</span>",
          ]),
        ),
      ],
    },
    {
      id: "ping",
      title: { id: "Ping", en: "Ping" },
      description: {
        id: "ping memancarkan gelombang dari titik untuk keadaan yang sedang berlangsung. Gelombangnya berhenti bila gerak dikurangi.",
        en: "ping sends a wave out of the dot for a live state. The wave stops when motion is reduced.",
      },
      uses: ["StatusDot"],
      demo: (lang) => <Live lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "LiveStatus",
          [`import { StatusDot } from "${importPath(setup, "status-dot")}";`],
          [
            "<span>",
            '  <StatusDot tone="good" ping />',
            `  ${TEXT[lang].live}`,
            "</span>",
            "<span>",
            '  <StatusDot tone="critical" ping />',
            `  ${TEXT[lang].incident}`,
            "</span>",
          ],
        ),
      ],
    },
    {
      id: "named",
      title: { id: "Bernama", en: "Named" },
      description: {
        id: 'Tanpa label di sampingnya, beri label: titik menjadi gambar (role="img") dengan nama itu.',
        en: 'With no label beside it, give it a label: the dot becomes an image (role="img") with that name.',
      },
      uses: ["StatusDot"],
      demo: (lang) => <Named lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "ServerList",
          [`import { StatusDot } from "${importPath(setup, "status-dot")}";`],
          [
            `<ul aria-label="${TEXT[lang].servers}">`,
            ...SERVERS.flatMap((server) => [
              "  <li>",
              `    ${server.name}`,
              `    <StatusDot tone="${server.tone}" label="${TEXT[lang][server.label]}" />`,
              "  </li>",
            ]),
            "</ul>",
          ],
        ),
      ],
    },
  ],
  anatomy: {
    specimen: () => <StatusDot size="lg" tone="good" />,
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-status-dot",
      size: true,
      note: {
        id: "Titik bulat 6, 8, atau 10px dalam warna nadanya. Dengan ping, ::before-nya membesar dan memudar berulang kali.",
        en: "A round dot of 6, 8, or 10px in its tone's color. With ping, its ::before grows and fades over and over.",
      },
      tokens: {
        "--ow-good": "--_color",
        "--ow-motion-scale": "--_spread",
      },
    },
  ],
});

export default function StatusDotPage(props: ExamplePageProps) {
  return <ComponentPage definition={statusDotDefinition} {...props} />;
}
