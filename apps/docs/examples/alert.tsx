"use client";

import { Alert, type AlertTone, Button } from "owsem-ui/base";
import { useState } from "react";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile, importPath } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";

const TEXT = {
  id: {
    title: "Pembaruan terjadwal",
    body: "Server akan dimulai ulang Minggu pukul 02.00 WIB. Aplikasi Anda kembali dalam beberapa menit.",
    tones: {
      neutral: "Belum ada domain",
      accent: "Undang tim Anda",
      good: "Sertifikat terpasang",
      warning: "Melebihi RAM yang tersisa",
      critical: "Deploy gagal",
    },
    toneBody: {
      neutral: "Aplikasi ini hanya bisa dibuka lewat alamat IP.",
      accent: "Tambahkan anggota dari Pengaturan.",
      good: "HTTPS aktif untuk semua domain.",
      warning: "Permintaan ini kemungkinan ditolak.",
      critical: "Build berhenti di langkah 3 dari 5.",
    },
    md: "Sedang, untuk halaman",
    sm: "Kecil, untuk dialog",
    failed: "Deploy gagal",
    failedBody: "Build berhenti di langkah 3: npm install keluar dengan kode 1.",
    retry: "Coba lagi",
    logs: "Lihat log",
    firstRun: "Baru Anda di sini",
    firstRunBody: "Undang rekan agar mereka bisa mengelola server ini.",
    invite: "Undang",
    dismiss: "Tutup",
    dismissed: "Pesan ditutup.",
    show: "Tampilkan lagi",
    message: "Kunci ini hanya ditampilkan sekali. Salin dan simpan sekarang.",
  },
  en: {
    title: "Scheduled maintenance",
    body: "The server restarts on Sunday at 02:00 UTC. Your apps are back within a few minutes.",
    tones: {
      neutral: "No domain yet",
      accent: "Invite your team",
      good: "Certificate installed",
      warning: "Over the RAM that is left",
      critical: "Deploy failed",
    },
    toneBody: {
      neutral: "This app opens only at its IP address.",
      accent: "Add members from Settings.",
      good: "HTTPS is on for every domain.",
      warning: "The request will likely be refused.",
      critical: "The build stopped at step 3 of 5.",
    },
    md: "Medium, for a page",
    sm: "Small, for a dialog",
    failed: "Deploy failed",
    failedBody: "The build stopped at step 3: npm install exited with code 1.",
    retry: "Retry",
    logs: "View logs",
    firstRun: "It is just you here",
    firstRunBody: "Invite teammates so they can manage this server too.",
    invite: "Invite",
    dismiss: "Dismiss",
    dismissed: "Message dismissed.",
    show: "Show again",
    message: "This key is shown only once. Copy it and keep it now.",
  },
} satisfies Record<Lang, unknown>;

const TONES: readonly AlertTone[] = ["neutral", "accent", "good", "warning", "critical"];

function Default({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-alert">
      <Alert.Root>
        <Alert.Icon />
        <Alert.Title>{t.title}</Alert.Title>
        <Alert.Description>{t.body}</Alert.Description>
      </Alert.Root>
    </div>
  );
}

function Tones({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-alert">
      {TONES.map((tone) => (
        <Alert.Root key={tone} tone={tone}>
          <Alert.Icon />
          <Alert.Title>{t.tones[tone]}</Alert.Title>
          <Alert.Description>{t.toneBody[tone]}</Alert.Description>
        </Alert.Root>
      ))}
    </div>
  );
}

function Sizes({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-alert">
      <Alert.Root tone="accent">
        <Alert.Icon />
        <Alert.Title>{t.md}</Alert.Title>
        <Alert.Description>{t.firstRunBody}</Alert.Description>
      </Alert.Root>
      <Alert.Root tone="accent" size="sm">
        <Alert.Icon />
        <Alert.Title>{t.sm}</Alert.Title>
        <Alert.Description>{t.firstRunBody}</Alert.Description>
      </Alert.Root>
    </div>
  );
}

function Actions({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [open, setOpen] = useState(true);
  return (
    <div className="demo-alert">
      <Alert.Root tone="critical">
        <Alert.Icon />
        <Alert.Title>{t.failed}</Alert.Title>
        <Alert.Description>{t.failedBody}</Alert.Description>
        <Alert.Actions>
          <Button size="sm">{t.retry}</Button>
          <Button size="sm" variant="ghost">
            {t.logs}
          </Button>
        </Alert.Actions>
      </Alert.Root>
      {open ? (
        <Alert.Root tone="accent">
          <Alert.Icon />
          <Alert.Title>{t.firstRun}</Alert.Title>
          <Alert.Description>{t.firstRunBody}</Alert.Description>
          <Alert.Actions>
            <Button size="sm" variant="secondary">
              {t.invite}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
              {t.dismiss}
            </Button>
          </Alert.Actions>
        </Alert.Root>
      ) : (
        <p className="demo-alert-note">
          {t.dismissed}{" "}
          <Button size="sm" variant="link" onClick={() => setOpen(true)}>
            {t.show}
          </Button>
        </p>
      )}
    </div>
  );
}

function Message({ lang }: { lang: Lang }) {
  return (
    <div className="demo-alert">
      <Alert.Root tone="warning" size="sm">
        <Alert.Icon />
        <Alert.Description>{TEXT[lang].message}</Alert.Description>
      </Alert.Root>
    </div>
  );
}

export const alertDefinition = defineComponent({
  item: "alert",
  imports: ["Alert"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Ikon, judul, dan deskripsi di atas tint datar warna teks. Alert netral memakai role status.",
        en: "An icon, a title, and a description on a flat tint of the text color. A neutral alert has the status role.",
      },
      uses: ["Alert", "Alert.Icon", "Alert.Title", "Alert.Description"],
      demo: (lang) => <Default lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "Maintenance",
          [`import { Alert } from "${importPath(setup, "alert")}";`],
          [
            "<Alert.Root>",
            "  <Alert.Icon />",
            `  <Alert.Title>${TEXT[lang].title}</Alert.Title>`,
            `  <Alert.Description>${TEXT[lang].body}</Alert.Description>`,
            "</Alert.Root>",
          ],
        ),
      ],
    },
    {
      id: "tones",
      title: { id: "Nada", en: "Tones" },
      description: {
        id: "Lima nada, masing-masing dengan tint sendiri dan, kecuali Neutral dan Accent yang sama-sama ikon info, ikon berbentuk sendiri, jadi warna tak pernah jadi satu-satunya tanda. Critical memakai role alert.",
        en: "Five tones, each with its own tint and, except Neutral and Accent, which share the info icon, an icon of its own shape, so color is never the only signal. Critical has the alert role.",
      },
      uses: ["Alert", "Alert.Icon", "Alert.Title", "Alert.Description"],
      demo: (lang) => <Tones lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "Tones",
          [`import { Alert } from "${importPath(setup, "alert")}";`],
          TONES.flatMap((tone) => [
            `<Alert.Root tone="${tone}">`,
            "  <Alert.Icon />",
            `  <Alert.Title>${TEXT[lang].tones[tone]}</Alert.Title>`,
            `  <Alert.Description>${TEXT[lang].toneBody[tone]}</Alert.Description>`,
            "</Alert.Root>",
          ]),
        ),
      ],
    },
    {
      id: "sizes",
      title: { id: "Ukuran", en: "Sizes" },
      description: {
        id: "md untuk halaman, sm untuk dialog dan kartu ringkas: padding 16 atau 12px, ikon 20 atau 16px.",
        en: "md for a page, sm for a dialog or a compact card: 16 or 12px padding, a 20 or 16px icon.",
      },
      uses: ["Alert", "Alert.Icon", "Alert.Title", "Alert.Description"],
      demo: (lang) => <Sizes lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "Sizes",
          [`import { Alert } from "${importPath(setup, "alert")}";`],
          (["md", "sm"] as const).flatMap((size) => [
            `<Alert.Root tone="accent" size="${size}">`,
            "  <Alert.Icon />",
            `  <Alert.Title>${TEXT[lang][size]}</Alert.Title>`,
            `  <Alert.Description>${TEXT[lang].firstRunBody}</Alert.Description>`,
            "</Alert.Root>",
          ]),
        ),
      ],
    },
    {
      id: "actions",
      title: { id: "Aksi", en: "Actions" },
      description: {
        id: "Actions menaruh tombol di bawah teks: perbaikan untuk masalah, atau Tutup untuk pesan yang boleh disingkirkan.",
        en: "Actions puts buttons under the text: a fix for a problem, or Dismiss for a message that may go away.",
      },
      uses: ["Alert", "Alert.Icon", "Alert.Title", "Alert.Description", "Alert.Actions", "Button"],
      demo: (lang) => <Actions lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "Notices",
            [
              'import { useState } from "react";',
              `import { Alert } from "${importPath(setup, "alert")}";`,
              `import { Button } from "${importPath(setup, "button")}";`,
            ],
            [
              '<Alert.Root tone="critical">',
              "  <Alert.Icon />",
              `  <Alert.Title>${t.failed}</Alert.Title>`,
              `  <Alert.Description>${t.failedBody}</Alert.Description>`,
              "  <Alert.Actions>",
              `    <Button size="sm">${t.retry}</Button>`,
              `    <Button size="sm" variant="ghost">${t.logs}</Button>`,
              "  </Alert.Actions>",
              "</Alert.Root>",
              "{open ? (",
              '  <Alert.Root tone="accent">',
              "    <Alert.Icon />",
              `    <Alert.Title>${t.firstRun}</Alert.Title>`,
              `    <Alert.Description>${t.firstRunBody}</Alert.Description>`,
              "    <Alert.Actions>",
              `      <Button size="sm" variant="secondary">${t.invite}</Button>`,
              '      <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>',
              `        ${t.dismiss}`,
              "      </Button>",
              "    </Alert.Actions>",
              "  </Alert.Root>",
              ") : null}",
            ],
            ["  const [open, setOpen] = useState(true);"],
          ),
        ];
      },
    },
    {
      id: "message",
      title: { id: "Pesan saja", en: "Message only" },
      description: {
        id: "Tanpa judul, deskripsi duduk di baris ikon: satu pesan singkat di samping isi lain.",
        en: "Without a title, the description sits on the icon's line: one short message beside other content.",
      },
      uses: ["Alert", "Alert.Icon", "Alert.Description"],
      demo: (lang) => <Message lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "KeyNotice",
          [`import { Alert } from "${importPath(setup, "alert")}";`],
          [
            '<Alert.Root tone="warning" size="sm">',
            "  <Alert.Icon />",
            `  <Alert.Description>${TEXT[lang].message}</Alert.Description>`,
            "</Alert.Root>",
          ],
        ),
      ],
    },
  ],
  anatomy: {
    specimen: (lang) => (
      <Alert.Root tone="critical">
        <Alert.Icon />
        <Alert.Title>{TEXT[lang].failed}</Alert.Title>
        <Alert.Description>{TEXT[lang].failedBody}</Alert.Description>
        <Alert.Actions>
          <Button size="sm">{TEXT[lang].retry}</Button>
        </Alert.Actions>
      </Alert.Root>
    ),
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-alert",
      note: {
        id: "Div dengan tint datar dari nadanya, tanpa tepi, bersudut radius tema. Role status, atau alert bila nadanya critical; role milik Anda yang menang.",
        en: "A div with a flat tint of its tone, no edge, the theme's radius at its corners. The status role, or alert when its tone is critical; a role of yours wins.",
      },
      tokens: {
        "--ow-critical": "--_tint",
        "--ow-radius": "--ow-radius",
      },
    },
    {
      name: "Icon",
      selector: ".ow-alert__icon",
      size: true,
      note: {
        id: "Ikon nada di awal baris pertama, 20px (16px kecil): sejajar puncak huruf kapital judul bila ada teks di bawahnya, di tengah baris bila judul saja. Tersembunyi dari screen reader; children menggantinya.",
        en: "The tone's icon at the start of the first line, 20px (16px small): level with the top of the title's capitals when text follows, centered on the line for a title alone. Hidden from screen readers; children replace it.",
      },
      tokens: {
        "--ow-critical": "--_tone",
      },
    },
    {
      name: "Title",
      selector: ".ow-alert__title",
      note: {
        id: "Apa yang terjadi, tebal 600. Render sebagai heading bila halaman butuh.",
        en: "What happened, at weight 600. Render it as a heading where the page needs one.",
      },
      tokens: {
        "--ow-fg": "--ow-fg",
      },
    },
    {
      name: "Description",
      selector: ".ow-alert__description",
      note: {
        id: "Detail di bawah judul, warna redup yang condong ke warna teks supaya terbaca di setiap tint.",
        en: "The detail under the title, muted leaning toward the text color so it reads on every tint.",
      },
      tokens: {
        "--ow-muted": "--_soft",
      },
    },
    {
      name: "Actions",
      selector: ".ow-alert__actions",
      note: {
        id: "Baris tombol yang membungkus, 12px di bawah teks.",
        en: "A wrapping row of buttons, 12px under the text.",
      },
    },
  ],
});

export default function AlertPage(props: ExamplePageProps) {
  return <ComponentPage definition={alertDefinition} {...props} />;
}
