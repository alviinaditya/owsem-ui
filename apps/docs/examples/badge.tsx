"use client";

import { Badge, type BadgeSize, type BadgeTone } from "owsem-ui/base";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { Icon } from "@/components/icons/icon";
import { defineComponent, exampleFile, importPath } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";

const TEXT = {
  id: {
    draft: "Draf",
    pending: "Menunggu",
    primary: "Utama",
    active: "Aktif",
    suspended: "Ditangguhkan",
    failed: "Gagal",
    sm: "Kecil",
    md: "Sedang",
    lg: "Besar",
    installed: "Terpasang",
    healthy: "Sehat",
    streaming: "Mengalir",
    custom: "Kustom",
    domain: "Domain",
  },
  en: {
    draft: "Draft",
    pending: "Pending",
    primary: "Primary",
    active: "Active",
    suspended: "Suspended",
    failed: "Failed",
    sm: "Small",
    md: "Medium",
    lg: "Large",
    installed: "Installed",
    healthy: "Healthy",
    streaming: "Streaming",
    custom: "Custom",
    domain: "Domains",
  },
} satisfies Record<Lang, Record<string, string>>;

type Text = (typeof TEXT)[Lang];

const SIZES: readonly BadgeSize[] = ["sm", "md", "lg"];

/** Each tone with a status it fits: the word says it, the tone only backs it up. */
const TONES: readonly { tone: BadgeTone; label: keyof Text }[] = [
  { tone: "neutral", label: "pending" },
  { tone: "accent", label: "primary" },
  { tone: "good", label: "active" },
  { tone: "warning", label: "suspended" },
  { tone: "critical", label: "failed" },
];

const DOMAINS = [
  { name: "owsem.dev", primary: true, custom: false, tone: "good", status: "active" },
  { name: "app.example.com", primary: false, custom: true, tone: "neutral", status: "pending" },
  { name: "old.example.com", primary: false, custom: true, tone: "critical", status: "failed" },
] as const;

function Default({ lang }: { lang: Lang }) {
  return <Badge>{TEXT[lang].draft}</Badge>;
}

function Tones({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-badge-row">
      {TONES.map(({ tone, label }) => (
        <Badge key={tone} tone={tone}>
          {t[label]}
        </Badge>
      ))}
    </div>
  );
}

function Sizes({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-badge-row">
      {SIZES.map((size) => (
        <Badge key={size} size={size} tone="accent">
          {t[size]}
        </Badge>
      ))}
    </div>
  );
}

function Leading({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-badge-row">
      <Badge tone="good">
        <Icon name="check" />
        {t.installed}
      </Badge>
      <Badge tone="good" dot>
        {t.healthy}
      </Badge>
      <Badge tone="accent" dot="ping">
        {t.streaming}
      </Badge>
    </div>
  );
}

function Domains({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <ul className="demo-badge-list" aria-label={t.domain}>
      {DOMAINS.map((domain) => (
        <li key={domain.name}>
          <span>{domain.name}</span>
          {domain.primary ? <Badge size="sm">{t.primary}</Badge> : null}
          {domain.custom ? <Badge size="sm">{t.custom}</Badge> : null}
          <Badge size="sm" tone={domain.tone}>
            {t[domain.status]}
          </Badge>
        </li>
      ))}
    </ul>
  );
}

export const badgeDefinition = defineComponent({
  item: "badge",
  imports: ["Badge"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Label pil kecil: tint datar dari warna teks, tanpa tepi.",
        en: "A small pill label: a flat tint of the text color, with no edge.",
      },
      uses: ["Badge"],
      demo: (lang) => <Default lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "DraftBadge",
          [`import { Badge } from "${importPath(setup, "badge")}";`],
          [`<Badge>${TEXT[lang].draft}</Badge>`],
        ),
      ],
    },
    {
      id: "tones",
      title: { id: "Nada", en: "Tones" },
      description: {
        id: "neutral, accent, good, warning, dan critical: tint nadanya dengan teks dalam nada itu. Teksnya yang menyampaikan status, warnanya hanya menegaskan.",
        en: "neutral, accent, good, warning, and critical: a tint of the tone with text in it. The text says the status; the color only backs it up.",
      },
      uses: ["Badge"],
      demo: (lang) => <Tones lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "StatusBadges",
          [`import { Badge } from "${importPath(setup, "badge")}";`],
          TONES.map(({ tone, label }) =>
            tone === "neutral"
              ? `<Badge>${TEXT[lang][label]}</Badge>`
              : `<Badge tone="${tone}">${TEXT[lang][label]}</Badge>`,
          ),
        ),
      ],
    },
    {
      id: "sizes",
      title: { id: "Ukuran", en: "Sizes" },
      description: {
        id: "sm, md, dan lg: tinggi 20, 24, dan 28px dengan teks 12, 13, dan 14px.",
        en: "sm, md, and lg: 20, 24, and 28px tall, with 12, 13, and 14px text.",
      },
      uses: ["Badge"],
      demo: (lang) => <Sizes lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "Sizes",
          [`import { Badge } from "${importPath(setup, "badge")}";`],
          SIZES.map((size) => `<Badge size="${size}" tone="accent">${TEXT[lang][size]}</Badge>`),
        ),
      ],
    },
    {
      id: "icon-and-dot",
      title: { id: "Ikon dan titik", en: "Icon and dot" },
      description: {
        id: 'Ikon sebagai anak pertama setinggi teksnya. dot menaruh Status Dot bernada sama di depan teks; dot="ping" menambah gelombang untuk keadaan yang sedang berlangsung.',
        en: 'An icon as the first child, as tall as the text. dot puts a Status Dot in the same tone before the text; dot="ping" adds a wave for a live state.',
      },
      uses: ["Badge"],
      demo: (lang) => <Leading lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "LeadingBadges",
          [
            `import { Badge } from "${importPath(setup, "badge")}";`,
            'import { Check } from "lucide-react";',
          ],
          [
            '<Badge tone="good">',
            "  <Check />",
            `  ${TEXT[lang].installed}`,
            "</Badge>",
            '<Badge tone="good" dot>',
            `  ${TEXT[lang].healthy}`,
            "</Badge>",
            '<Badge tone="accent" dot="ping">',
            `  ${TEXT[lang].streaming}`,
            "</Badge>",
          ],
        ),
      ],
    },
    {
      id: "in-a-list",
      title: { id: "Di daftar", en: "In a list" },
      description: {
        id: "Ukuran sm muat di baris daftar atau tabel: badge netral untuk keterangan, nada untuk status di ujung baris.",
        en: "The sm size fits a list or table row: neutral badges for facts, a tone for the status at the end.",
      },
      uses: ["Badge"],
      demo: (lang) => <Domains lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "DomainRows",
          [`import { Badge } from "${importPath(setup, "badge")}";`],
          [
            `<ul aria-label="${TEXT[lang].domain}">`,
            "  <li>",
            "    <span>owsem.dev</span>",
            `    <Badge size="sm">${TEXT[lang].primary}</Badge>`,
            `    <Badge size="sm" tone="good">${TEXT[lang].active}</Badge>`,
            "  </li>",
            "  <li>",
            "    <span>old.example.com</span>",
            `    <Badge size="sm">${TEXT[lang].custom}</Badge>`,
            `    <Badge size="sm" tone="critical">${TEXT[lang].failed}</Badge>`,
            "  </li>",
            "</ul>",
          ],
        ),
      ],
    },
  ],
  anatomy: {
    specimen: (lang) => (
      <Badge size="lg" tone="good" dot>
        {TEXT[lang].healthy}
      </Badge>
    ),
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-badge",
      note: {
        id: "Pil: tint datar dari nadanya tanpa tepi (8% warna teks untuk neutral, 14% nada untuk yang lain), teks dalam nada itu condong ke warna teks.",
        en: "The pill: a flat tint of its tone with no edge (8% of the text color for neutral, 14% of the tone for the others), its text in the tone leaning toward the text color.",
      },
      tokens: {
        "--ow-good": "--_bg",
        "--ow-fg": "--_fg",
      },
    },
    {
      name: "Dot",
      selector: ".ow-badge .ow-status-dot",
      size: true,
      note: {
        id: "Status Dot dari prop dot, bernada sama dengan badge: 6px pada sm dan md, 8px pada lg. Tersembunyi dari teknologi asistif; teksnya yang bermakna.",
        en: "The Status Dot from the dot prop, in the badge's tone: 6px at sm and md, 8px at lg. Hidden from assistive technology; the text carries the meaning.",
      },
      tokens: {
        "--ow-good": "--_color",
      },
    },
  ],
});

export default function BadgePage(props: ExamplePageProps) {
  return <ComponentPage definition={badgeDefinition} {...props} />;
}
