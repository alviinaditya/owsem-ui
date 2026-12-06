"use client";

import { Button, Card, EmptyState } from "owsem-ui/base";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { Icon } from "@/components/icons/icon";
import { defineComponent, exampleFile, importPath } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";
import type { TokenSetup } from "@/lib/token-setup";

const TEXT = {
  id: {
    noApps: "Belum ada aplikasi",
    noAppsBody: "Pasang satu dari katalog, dan ia muncul di sini bersama domain dan log-nya.",
    openCatalog: "Buka katalog",
    readDocs: "Baca dokumentasi",
    noHistory: "Belum ada riwayat",
    noMatches: "Tidak ada yang cocok",
    noMatchesBody: "Coba kata lain, atau hapus filternya.",
    reset: "Hapus filter",
    notFound: "Halaman tidak ditemukan",
    notFoundBody: "Tautannya mungkin salah ketik, atau halamannya sudah dipindah.",
    home: "Ke beranda",
    failed: "Gagal memuat aplikasi",
    failedBody: "Server tidak menjawab. Coba lagi sebentar lagi.",
    retry: "Coba lagi",
    domains: "Domain",
    domainsBody: "Alamat tempat aplikasi menjawab.",
    noDomains: "Belum ada domain",
    noDomainsBody: "Tambahkan domain Anda sendiri, atau pakai subdomain bawaan.",
    addDomain: "Tambah domain",
  },
  en: {
    noApps: "No apps yet",
    noAppsBody: "Install one from the catalog and it shows up here, with its domains and logs.",
    openCatalog: "Open catalog",
    readDocs: "Read the docs",
    noHistory: "No history yet",
    noMatches: "No matches",
    noMatchesBody: "Try another word, or clear the filters.",
    reset: "Clear filters",
    notFound: "Page not found",
    notFoundBody: "The link may have a typo, or the page has moved.",
    home: "Go home",
    failed: "Could not load the apps",
    failedBody: "The server did not answer. Try again in a moment.",
    retry: "Try again",
    domains: "Domains",
    domainsBody: "Where the app answers.",
    noDomains: "No domains yet",
    noDomainsBody: "Add a domain of your own, or use the default subdomain.",
    addDomain: "Add domain",
  },
} satisfies Record<Lang, Record<string, string>>;

// Lucide "inbox" and "circle-alert", copied in (ISC; the notice is in components/icons/LICENSE).
const Inbox = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
    <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
  </svg>
);

const CircleAlert = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="12" x2="12" y1="8" y2="12" />
    <line x1="12" x2="12.01" y1="16" y2="16" />
  </svg>
);

function Default({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <EmptyState.Root className="demo-empty-state">
      <EmptyState.Icon>
        <Inbox />
      </EmptyState.Icon>
      <EmptyState.Title>{t.noApps}</EmptyState.Title>
      <EmptyState.Description>{t.noAppsBody}</EmptyState.Description>
      <EmptyState.Actions>
        <Button size="sm">{t.openCatalog}</Button>
        <Button size="sm" variant="ghost">
          {t.readDocs}
        </Button>
      </EmptyState.Actions>
    </EmptyState.Root>
  );
}

function Sizes({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-empty-state-stack">
      <EmptyState.Root size="sm">
        <EmptyState.Title>{t.noHistory}</EmptyState.Title>
      </EmptyState.Root>
      <EmptyState.Root size="md">
        <EmptyState.Icon>
          <Icon name="search" />
        </EmptyState.Icon>
        <EmptyState.Title>{t.noMatches}</EmptyState.Title>
        <EmptyState.Description>{t.noMatchesBody}</EmptyState.Description>
        <EmptyState.Actions>
          <Button size="sm" variant="secondary">
            {t.reset}
          </Button>
        </EmptyState.Actions>
      </EmptyState.Root>
      <EmptyState.Root size="lg">
        <EmptyState.Icon>
          <Icon name="compass" />
        </EmptyState.Icon>
        {/* biome-ignore lint/a11y/useHeadingContent: the Title fills it */}
        <EmptyState.Title render={<h2 />}>{t.notFound}</EmptyState.Title>
        <EmptyState.Description>{t.notFoundBody}</EmptyState.Description>
        <EmptyState.Actions>
          <Button variant="secondary">{t.home}</Button>
        </EmptyState.Actions>
      </EmptyState.Root>
    </div>
  );
}

function Critical({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <EmptyState.Root tone="critical" className="demo-empty-state">
      <EmptyState.Icon>
        <CircleAlert />
      </EmptyState.Icon>
      <EmptyState.Title>{t.failed}</EmptyState.Title>
      <EmptyState.Description>{t.failedBody}</EmptyState.Description>
      <EmptyState.Actions>
        <Button size="sm" variant="secondary" startIcon={<Icon name="rotate-ccw" />}>
          {t.retry}
        </Button>
      </EmptyState.Actions>
    </EmptyState.Root>
  );
}

function InCard({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <Card.Root className="demo-empty-state">
      <Card.Header>
        <Card.Title>{t.domains}</Card.Title>
        <Card.Description>{t.domainsBody}</Card.Description>
      </Card.Header>
      <Card.Content>
        <EmptyState.Root size="sm" role="status">
          <EmptyState.Icon>
            <Icon name="link" />
          </EmptyState.Icon>
          <EmptyState.Title>{t.noDomains}</EmptyState.Title>
          <EmptyState.Description>{t.noDomainsBody}</EmptyState.Description>
          <EmptyState.Actions>
            <Button size="sm" startIcon={<Icon name="plus" />}>
              {t.addDomain}
            </Button>
          </EmptyState.Actions>
        </EmptyState.Root>
      </Card.Content>
    </Card.Root>
  );
}

const imports = (setup: TokenSetup, ...items: string[]) =>
  items.map((item) => {
    const name = item.replace(/(^|-)([a-z])/g, (_, __, c: string) => c.toUpperCase());
    return `import { ${name} } from "${importPath(setup, item)}";`;
  });

export const emptyStateDefinition = defineComponent({
  item: "empty-state",
  imports: ["EmptyState"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Ikon dalam ubin berwarna, judul, deskripsi, dan aksi, di tengah area bertint tipis dari warna teks.",
        en: "An icon in a tinted tile, a title, a description, and actions, centered on a faint tint of the text color.",
      },
      uses: [
        "EmptyState",
        "EmptyState.Icon",
        "EmptyState.Title",
        "EmptyState.Description",
        "EmptyState.Actions",
        "Button",
      ],
      demo: (lang) => <Default lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "NoApps",
            [...imports(setup, "button", "empty-state"), 'import { Inbox } from "lucide-react";'],
            [
              "<EmptyState.Root>",
              "  <EmptyState.Icon>",
              "    <Inbox />",
              "  </EmptyState.Icon>",
              `  <EmptyState.Title>${t.noApps}</EmptyState.Title>`,
              `  <EmptyState.Description>${t.noAppsBody}</EmptyState.Description>`,
              "  <EmptyState.Actions>",
              `    <Button size="sm">${t.openCatalog}</Button>`,
              `    <Button size="sm" variant="ghost">${t.readDocs}</Button>`,
              "  </EmptyState.Actions>",
              "</EmptyState.Root>",
            ],
          ),
        ];
      },
    },
    {
      id: "sizes",
      title: { id: "Ukuran", en: "Sizes" },
      description: {
        id: "sm satu baris di dalam bagian atau dialog (tanpa Description, judulnya meredup), md mengisi satu bagian, lg menggantikan satu halaman.",
        en: "sm is a one-liner inside a section or a dialog (without a Description its title goes quiet), md fills a section, and lg stands in for a page.",
      },
      uses: [
        "EmptyState",
        "EmptyState.Icon",
        "EmptyState.Title",
        "EmptyState.Description",
        "EmptyState.Actions",
        "Button",
      ],
      demo: (lang) => <Sizes lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "Sizes",
            [
              ...imports(setup, "button", "empty-state"),
              'import { Compass, Search } from "lucide-react";',
            ],
            [
              '<EmptyState.Root size="sm">',
              `  <EmptyState.Title>${t.noHistory}</EmptyState.Title>`,
              "</EmptyState.Root>",
              '<EmptyState.Root size="md">',
              "  <EmptyState.Icon>",
              "    <Search />",
              "  </EmptyState.Icon>",
              `  <EmptyState.Title>${t.noMatches}</EmptyState.Title>`,
              `  <EmptyState.Description>${t.noMatchesBody}</EmptyState.Description>`,
              "  <EmptyState.Actions>",
              `    <Button size="sm" variant="secondary">${t.reset}</Button>`,
              "  </EmptyState.Actions>",
              "</EmptyState.Root>",
              '<EmptyState.Root size="lg">',
              "  <EmptyState.Icon>",
              "    <Compass />",
              "  </EmptyState.Icon>",
              `  <EmptyState.Title render={<h2 />}>${t.notFound}</EmptyState.Title>`,
              `  <EmptyState.Description>${t.notFoundBody}</EmptyState.Description>`,
              "  <EmptyState.Actions>",
              `    <Button variant="secondary">${t.home}</Button>`,
              "  </EmptyState.Actions>",
              "</EmptyState.Root>",
            ],
          ),
        ];
      },
    },
    {
      id: "critical",
      title: { id: "Kritis", en: "Critical" },
      description: {
        id: 'tone="critical" untuk muatan yang gagal: ubin ikon memakai tint kritis, dan root menjadi role="alert".',
        en: 'tone="critical" for a load that failed: the icon tile takes the critical tint, and the root becomes role="alert".',
      },
      uses: [
        "EmptyState",
        "EmptyState.Icon",
        "EmptyState.Title",
        "EmptyState.Description",
        "EmptyState.Actions",
        "Button",
      ],
      demo: (lang) => <Critical lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "LoadError",
            [
              ...imports(setup, "button", "empty-state"),
              'import { CircleAlert, RotateCcw } from "lucide-react";',
            ],
            [
              '<EmptyState.Root tone="critical">',
              "  <EmptyState.Icon>",
              "    <CircleAlert />",
              "  </EmptyState.Icon>",
              `  <EmptyState.Title>${t.failed}</EmptyState.Title>`,
              `  <EmptyState.Description>${t.failedBody}</EmptyState.Description>`,
              "  <EmptyState.Actions>",
              `    <Button size="sm" variant="secondary" startIcon={<RotateCcw />}>`,
              `      ${t.retry}`,
              "    </Button>",
              "  </EmptyState.Actions>",
              "</EmptyState.Root>",
            ],
          ),
        ];
      },
    },
    {
      id: "in-card",
      title: { id: "Dalam Card", en: "In a card" },
      description: {
        id: "Di dalam Card.Content, area bertint menandai bagian yang kosong; Card memberi permukaannya.",
        en: "Inside Card.Content, the tinted area marks the empty section; the Card gives the surface.",
      },
      uses: [
        "EmptyState",
        "EmptyState.Icon",
        "EmptyState.Title",
        "EmptyState.Description",
        "EmptyState.Actions",
        "Card",
        "Button",
      ],
      demo: (lang) => <InCard lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "Domains",
            [
              ...imports(setup, "button", "card", "empty-state"),
              'import { Link, Plus } from "lucide-react";',
            ],
            [
              "<Card.Root>",
              "  <Card.Header>",
              `    <Card.Title>${t.domains}</Card.Title>`,
              `    <Card.Description>${t.domainsBody}</Card.Description>`,
              "  </Card.Header>",
              "  <Card.Content>",
              '    <EmptyState.Root size="sm" role="status">',
              "      <EmptyState.Icon>",
              "        <Link />",
              "      </EmptyState.Icon>",
              `      <EmptyState.Title>${t.noDomains}</EmptyState.Title>`,
              `      <EmptyState.Description>${t.noDomainsBody}</EmptyState.Description>`,
              "      <EmptyState.Actions>",
              `        <Button size="sm" startIcon={<Plus />}>${t.addDomain}</Button>`,
              "      </EmptyState.Actions>",
              "    </EmptyState.Root>",
              "  </Card.Content>",
              "</Card.Root>",
            ],
          ),
        ];
      },
    },
  ],
  anatomy: {
    specimen: (lang) => {
      const t = TEXT[lang];
      return (
        <EmptyState.Root className="demo-empty-state">
          <EmptyState.Icon>
            <Inbox />
          </EmptyState.Icon>
          <EmptyState.Title>{t.noApps}</EmptyState.Title>
          <EmptyState.Description>{t.noAppsBody}</EmptyState.Description>
          <EmptyState.Actions>
            <Button size="sm">{t.openCatalog}</Button>
          </EmptyState.Actions>
        </EmptyState.Root>
      );
    },
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-empty-state",
      note: {
        id: "Blok di tengah, di atas tint 4% dari warna teks dengan radius tema, tanpa tepi. Ukurannya mengatur padding, jarak, dan ubin ikon.",
        en: "A centered block on a 4% tint of the text color with the theme's radius, and no edge. Its size sets the padding, the gaps, and the icon tile.",
      },
      tokens: {
        "--ow-fg": "--_fg",
        "--ow-radius": "--_radius",
      },
    },
    {
      name: "Icon",
      selector: ".ow-empty-state__icon",
      size: true,
      note: {
        id: "Ubin 32, 40, atau 48px, tint 8% dari warna teks dengan ikon berwarna redup; kritis memakai tint warna kritis. Disembunyikan dari pembaca layar.",
        en: "A 32, 40, or 48px tile, an 8% tint of the text color with a muted glyph; critical takes the critical tint. Hidden from screen readers.",
      },
      tokens: {
        "--ow-muted": "--_icon-fg",
      },
    },
    {
      name: "Title",
      selector: ".ow-empty-state__title",
      note: {
        id: "Sebuah p, medium. Kecil tanpa Description, ia meredup ke warna redup dan bobot biasa.",
        en: "A p, medium weight. Small with no Description, it goes quiet: the muted color and the regular weight.",
      },
      tokens: { "--ow-fg": "--_title-fg" },
    },
    {
      name: "Description",
      selector: ".ow-empty-state__description",
      note: {
        id: "Sebuah p berwarna redup, paling lebar 28rem, 4px di bawah Title.",
        en: "A p in the muted color, at most 28rem wide, 4px under the Title.",
      },
      tokens: { "--ow-muted": "--_muted" },
    },
    {
      name: "Actions",
      selector: ".ow-empty-state__actions",
      note: {
        id: "Baris tombol atau tautan di tengah yang membungkus.",
        en: "A centered row of buttons or links that wraps.",
      },
    },
  ],
});

export default function EmptyStatePage(props: ExamplePageProps) {
  return <ComponentPage definition={emptyStateDefinition} {...props} />;
}
