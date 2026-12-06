"use client";

import { Button } from "owsem-ui/base";
import { type ProgressStepStatus, ProgressSteps } from "owsem-ui/owsem";
import { useState } from "react";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile, importPath } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";
import { isDefaultSetup, type TokenSetup } from "@/lib/token-setup";

const TEXT = {
  id: {
    install: "Pemasangan WordPress",
    steps: ["Menyiapkan server", "Mengunduh image", "Membuat database", "Menjalankan aplikasi"],
    notes: ["12 detik", "Selesai dalam 40 detik", "Membuat pengguna wp_admin…", ""],
    statuses: {
      pending: "Menunggu",
      active: "Berjalan",
      done: "Selesai",
      failed: "Gagal",
      skipped: "Dilewati",
    },
    statusSteps: ["Menunggu giliran", "Sedang berjalan", "Sudah selesai", "Gagal", "Dilewati"],
    next: "Langkah berikutnya",
    restart: "Ulangi",
    failedNote: "npm install keluar dengan kode 1.",
    failedSteps: ["Mengambil kode", "Memasang dependensi", "Build", "Deploy"],
    deploy: "Deploy aplikasi",
    deploySteps: ["Ambil kode", "Build", "Tes", "Rilis"],
    deployNotes: ["8 detik", "1 menit 12 detik", "Menjalankan 48 tes…", ""],
  },
  en: {
    install: "WordPress install",
    steps: [
      "Preparing the server",
      "Pulling the image",
      "Creating the database",
      "Starting the app",
    ],
    notes: ["12 s", "Done in 40 s", "Creating user wp_admin…", ""],
    statuses: {
      pending: "Pending",
      active: "In progress",
      done: "Done",
      failed: "Failed",
      skipped: "Skipped",
    },
    statusSteps: ["Waiting its turn", "Running now", "Finished", "Failed", "Left out"],
    next: "Next step",
    restart: "Start over",
    failedNote: "npm install exited with code 1.",
    failedSteps: ["Fetching the code", "Installing dependencies", "Build", "Deploy"],
    deploy: "App deploy",
    deploySteps: ["Fetch code", "Build", "Test", "Release"],
    deployNotes: ["8 s", "1 min 12 s", "Running 48 tests…", ""],
  },
} satisfies Record<Lang, unknown>;

const STATUSES: readonly ProgressStepStatus[] = ["pending", "active", "done", "failed", "skipped"];

const DEFAULT: readonly ProgressStepStatus[] = ["done", "done", "active", "pending"];

const FAILED: readonly ProgressStepStatus[] = ["done", "failed", "skipped", "skipped"];

/** Any other setup comes from the owsem CLI, which copies the component into the project. */
const importLine = (setup: TokenSetup) =>
  `import { ProgressSteps } from "${
    isDefaultSetup(setup) ? "owsem-ui/owsem" : "@/components/owsem/progress-steps"
  }";`;

/** The statuses of a job `at` steps in: the steps before it done, that one active, the rest pending. */
const progressAt = (at: number, count: number): ProgressStepStatus[] =>
  Array.from({ length: count }, (_, index) =>
    index < at ? "done" : index === at ? "active" : "pending",
  );

function Default({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-progress-steps">
      <ProgressSteps.Root aria-label={t.install}>
        {t.steps.map((label, index) => (
          <ProgressSteps.Item key={label} status={DEFAULT[index]}>
            <ProgressSteps.Marker />
            <ProgressSteps.Label>{label}</ProgressSteps.Label>
            {t.notes[index] ? (
              <ProgressSteps.Description>{t.notes[index]}</ProgressSteps.Description>
            ) : null}
          </ProgressSteps.Item>
        ))}
      </ProgressSteps.Root>
    </div>
  );
}

/** Side by side needs more room than the other demos' 360px. */
const WIDE = { inlineSize: "min(560px, calc(100cqw - 64px))" };

function Orientation({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-progress-steps" style={WIDE}>
      <ProgressSteps.Root aria-label={t.deploy} orientation="horizontal">
        {t.deploySteps.map((label, index) => (
          <ProgressSteps.Item key={label} status={DEFAULT[index]}>
            <ProgressSteps.Marker />
            <ProgressSteps.Label>{label}</ProgressSteps.Label>
            {t.deployNotes[index] ? (
              <ProgressSteps.Description>{t.deployNotes[index]}</ProgressSteps.Description>
            ) : null}
          </ProgressSteps.Item>
        ))}
      </ProgressSteps.Root>
    </div>
  );
}

function Statuses({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-progress-steps">
      <ProgressSteps.Root aria-label={t.install} statusLabels={t.statuses}>
        {STATUSES.map((status, index) => (
          <ProgressSteps.Item key={status} status={status}>
            <ProgressSteps.Marker />
            <ProgressSteps.Label>{t.statusSteps[index]}</ProgressSteps.Label>
            <ProgressSteps.Description>{status}</ProgressSteps.Description>
          </ProgressSteps.Item>
        ))}
      </ProgressSteps.Root>
    </div>
  );
}

function Live({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [at, setAt] = useState(1);
  const statuses = progressAt(at, t.steps.length);
  const finished = at >= t.steps.length;
  return (
    <div className="demo-progress-steps">
      <ProgressSteps.Root aria-label={t.install} statusLabels={t.statuses}>
        {t.steps.map((label, index) => (
          <ProgressSteps.Item key={label} status={statuses[index]}>
            <ProgressSteps.Marker />
            <ProgressSteps.Label>{label}</ProgressSteps.Label>
          </ProgressSteps.Item>
        ))}
      </ProgressSteps.Root>
      <div className="demo-progress-steps-actions">
        <Button size="sm" variant="secondary" disabled={finished} onClick={() => setAt(at + 1)}>
          {t.next}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setAt(0)}>
          {t.restart}
        </Button>
      </div>
    </div>
  );
}

function Words({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-progress-steps">
      <ProgressSteps.Root aria-label={t.install} statusLabels={t.statuses}>
        {t.steps.map((label, index) => (
          <ProgressSteps.Item key={label} status={DEFAULT[index]}>
            <ProgressSteps.Marker />
            <ProgressSteps.Label>{label}</ProgressSteps.Label>
            <ProgressSteps.Status />
          </ProgressSteps.Item>
        ))}
      </ProgressSteps.Root>
    </div>
  );
}

function Failure({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-progress-steps">
      <ProgressSteps.Root aria-label={t.install} statusLabels={t.statuses}>
        {t.failedSteps.map((label, index) => (
          <ProgressSteps.Item key={label} status={FAILED[index]}>
            <ProgressSteps.Marker />
            <ProgressSteps.Label>{label}</ProgressSteps.Label>
            {FAILED[index] === "failed" ? (
              <ProgressSteps.Description>{t.failedNote}</ProgressSteps.Description>
            ) : null}
            <ProgressSteps.Status />
          </ProgressSteps.Item>
        ))}
      </ProgressSteps.Root>
    </div>
  );
}

const labelsProp = (lang: Lang) => {
  const s = TEXT[lang].statuses;
  return `statusLabels={{ pending: "${s.pending}", active: "${s.active}", done: "${s.done}", failed: "${s.failed}", skipped: "${s.skipped}" }}`;
};

export const progressStepsDefinition = defineComponent({
  item: "progress-steps",
  imports: ["ProgressSteps"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Langkah pemasangan dari atas ke bawah: titik saat menunggu, busur berputar saat berjalan, centang saat selesai, disambung garis rambut.",
        en: "The steps of an install, top to bottom: a dot while pending, a turning arc while active, a check when done, joined by a hairline.",
      },
      uses: [
        "ProgressSteps",
        "ProgressSteps.Item",
        "ProgressSteps.Marker",
        "ProgressSteps.Label",
        "ProgressSteps.Description",
      ],
      demo: (lang) => <Default lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "InstallSteps",
            [importLine(setup)],
            [
              `<ProgressSteps.Root aria-label="${t.install}">`,
              ...t.steps.flatMap((label, index) => [
                `  <ProgressSteps.Item status="${DEFAULT[index]}">`,
                "    <ProgressSteps.Marker />",
                `    <ProgressSteps.Label>${label}</ProgressSteps.Label>`,
                ...(t.notes[index]
                  ? [`    <ProgressSteps.Description>${t.notes[index]}</ProgressSteps.Description>`]
                  : []),
                "  </ProgressSteps.Item>",
              ]),
              "</ProgressSteps.Root>",
            ],
          ),
        ];
      },
    },
    {
      id: "orientation",
      title: { id: "Orientasi", en: "Orientation" },
      description: {
        id: 'orientation="horizontal" menjajarkan langkah dari kiri ke kanan dengan lebar sama, kata-katanya di tengah bawah tanda. Cocok untuk 3–6 langkah berlabel pendek; untuk yang lebih banyak atau panjang, pakai yang vertikal.',
        en: 'orientation="horizontal" lays the steps side by side at equal widths, their words centered under the marker. It suits 3 to 6 short steps; for more, or longer ones, keep the vertical list.',
      },
      uses: [
        "ProgressSteps",
        "ProgressSteps.Item",
        "ProgressSteps.Marker",
        "ProgressSteps.Label",
        "ProgressSteps.Description",
      ],
      demo: (lang) => <Orientation lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "DeploySteps",
            [importLine(setup)],
            [
              `<ProgressSteps.Root aria-label="${t.deploy}" orientation="horizontal">`,
              ...t.deploySteps.flatMap((label, index) => [
                `  <ProgressSteps.Item status="${DEFAULT[index]}">`,
                "    <ProgressSteps.Marker />",
                `    <ProgressSteps.Label>${label}</ProgressSteps.Label>`,
                ...(t.deployNotes[index]
                  ? [
                      `    <ProgressSteps.Description>${t.deployNotes[index]}</ProgressSteps.Description>`,
                    ]
                  : []),
                "  </ProgressSteps.Item>",
              ]),
              "</ProgressSteps.Root>",
            ],
          ),
        ];
      },
    },
    {
      id: "statuses",
      title: { id: "Status", en: "Statuses" },
      description: {
        id: "Lima status: pending, active, done, failed, dan skipped. Tiap tanda punya bentuk sendiri, dan screen reader mendengar kata statusnya setelah label.",
        en: "Five statuses: pending, active, done, failed, and skipped. Each mark has its own shape, and screen readers hear the status word after the label.",
      },
      uses: [
        "ProgressSteps",
        "ProgressSteps.Item",
        "ProgressSteps.Marker",
        "ProgressSteps.Label",
        "ProgressSteps.Description",
      ],
      demo: (lang) => <Statuses lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "Statuses",
            [importLine(setup)],
            [
              `<ProgressSteps.Root aria-label="${t.install}" ${labelsProp(lang)}>`,
              ...STATUSES.flatMap((status, index) => [
                `  <ProgressSteps.Item status="${status}">`,
                "    <ProgressSteps.Marker />",
                `    <ProgressSteps.Label>${t.statusSteps[index]}</ProgressSteps.Label>`,
                `    <ProgressSteps.Description>${status}</ProgressSteps.Description>`,
                "  </ProgressSteps.Item>",
              ]),
              "</ProgressSteps.Root>",
            ],
          ),
        ];
      },
    },
    {
      id: "live",
      title: { id: "Berjalan", en: "Live" },
      description: {
        id: "Status datang dari data Anda; komponen tak pernah memajukan langkah sendiri. Saat status berubah, tandanya berganti dengan cross-fade.",
        en: "The statuses come from your data; the list never moves a step on by itself. When a status changes, its mark cross-fades to the next.",
      },
      uses: [
        "ProgressSteps",
        "ProgressSteps.Item",
        "ProgressSteps.Marker",
        "ProgressSteps.Label",
        "Button",
      ],
      demo: (lang) => <Live lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "LiveSteps",
            [
              'import { useState } from "react";',
              `import { Button } from "${importPath(setup, "button")}";`,
              importLine(setup),
            ],
            [
              `<ProgressSteps.Root aria-label="${t.install}" ${labelsProp(lang)}>`,
              "  {STEPS.map((label, index) => (",
              "    <ProgressSteps.Item",
              "      key={label}",
              '      status={index < at ? "done" : index === at ? "active" : "pending"}',
              "    >",
              "      <ProgressSteps.Marker />",
              "      <ProgressSteps.Label>{label}</ProgressSteps.Label>",
              "    </ProgressSteps.Item>",
              "  ))}",
              "</ProgressSteps.Root>",
              `<Button size="sm" variant="secondary" disabled={at >= STEPS.length} onClick={() => setAt(at + 1)}>`,
              `  ${t.next}`,
              "</Button>",
              `<Button size="sm" variant="ghost" onClick={() => setAt(0)}>`,
              `  ${t.restart}`,
              "</Button>",
            ],
            [
              `  const STEPS = [${t.steps.map((label) => `"${label}"`).join(", ")}];`,
              "  const [at, setAt] = useState(1);",
            ],
          ),
        ];
      },
    },
    {
      id: "status-words",
      title: { id: "Kata status", en: "Status words" },
      description: {
        id: "Status menampilkan kata status di ujung baris, untuk daftar lebar seperti di dialog. statusLabels menerjemahkannya.",
        en: "Status shows the status word at the end of the line, for a wide list such as one in a dialog. statusLabels translates it.",
      },
      uses: [
        "ProgressSteps",
        "ProgressSteps.Item",
        "ProgressSteps.Marker",
        "ProgressSteps.Label",
        "ProgressSteps.Status",
      ],
      demo: (lang) => <Words lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "StatusWords",
            [importLine(setup)],
            [
              `<ProgressSteps.Root aria-label="${t.install}" ${labelsProp(lang)}>`,
              ...t.steps.flatMap((label, index) => [
                `  <ProgressSteps.Item status="${DEFAULT[index]}">`,
                "    <ProgressSteps.Marker />",
                `    <ProgressSteps.Label>${label}</ProgressSteps.Label>`,
                "    <ProgressSteps.Status />",
                "  </ProgressSteps.Item>",
              ]),
              "</ProgressSteps.Root>",
            ],
          ),
        ];
      },
    },
    {
      id: "failure",
      title: { id: "Gagal", en: "Failure" },
      description: {
        id: "Langkah yang gagal memakai silang dan teks nada critical, dengan alasannya di Description; langkah sesudahnya dilewati.",
        en: "A failed step takes a cross and critical text, with the reason in its Description; the steps after it are skipped.",
      },
      uses: [
        "ProgressSteps",
        "ProgressSteps.Item",
        "ProgressSteps.Marker",
        "ProgressSteps.Label",
        "ProgressSteps.Description",
        "ProgressSteps.Status",
      ],
      demo: (lang) => <Failure lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "FailedDeploy",
            [importLine(setup)],
            [
              `<ProgressSteps.Root aria-label="${t.install}" ${labelsProp(lang)}>`,
              ...t.failedSteps.flatMap((label, index) => [
                `  <ProgressSteps.Item status="${FAILED[index]}">`,
                "    <ProgressSteps.Marker />",
                `    <ProgressSteps.Label>${label}</ProgressSteps.Label>`,
                ...(FAILED[index] === "failed"
                  ? [`    <ProgressSteps.Description>${t.failedNote}</ProgressSteps.Description>`]
                  : []),
                "    <ProgressSteps.Status />",
                "  </ProgressSteps.Item>",
              ]),
              "</ProgressSteps.Root>",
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
        <ProgressSteps.Root aria-label={t.install} statusLabels={t.statuses}>
          <ProgressSteps.Item status="done">
            <ProgressSteps.Marker />
            <ProgressSteps.Label>{t.steps[0]}</ProgressSteps.Label>
            <ProgressSteps.Status />
            <ProgressSteps.Description>{t.notes[0]}</ProgressSteps.Description>
          </ProgressSteps.Item>
          <ProgressSteps.Item status="active">
            <ProgressSteps.Marker />
            <ProgressSteps.Label>{t.steps[1]}</ProgressSteps.Label>
            <ProgressSteps.Status />
          </ProgressSteps.Item>
        </ProgressSteps.Root>
      );
    },
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-progress-steps",
      note: {
        id: "Daftar berurut (ol) tanpa penanda daftar, dengan data-orientation. Beri aria-label; statusLabels menerjemahkan kata status.",
        en: "An ordered list (ol) without list markers, with data-orientation. Give it an aria-label; statusLabels translates the status words.",
      },
      tokens: {
        "--ow-fg": "--ow-fg",
      },
    },
    {
      name: "Item",
      selector: ".ow-progress-steps__item",
      note: {
        id: 'Satu langkah (li) dengan data-status dan data-orientation; yang active memakai aria-current="step". Garis rambut ke langkah berikutnya digambar di ::before.',
        en: 'A step (li) with data-status and data-orientation; the active one has aria-current="step". The hairline to the next step is drawn in ::before.',
      },
      tokens: {
        "--ow-line": "--ow-line",
        "--ow-muted": "--ow-muted",
        "--ow-critical": "--ow-critical",
      },
    },
    {
      name: "Marker",
      selector: ".ow-progress-steps__marker",
      size: true,
      note: {
        id: "Lingkaran 20px berisi setiap glyph bertumpuk; hanya milik status langkah ini yang tampil. Tersembunyi dari screen reader.",
        en: "A 20px circle holding every glyph, stacked; only the one for the step's status shows. Hidden from screen readers.",
      },
      tokens: {
        "--ow-good": "--_ink",
        "--ow-accent": "--_ink",
        "--ow-ease-out": "--ow-ease-out",
      },
    },
    {
      name: "Label",
      selector: ".ow-progress-steps__label",
      note: {
        id: "Nama langkah, tebal 500. Ia membawa kata status tersembunyi untuk screen reader.",
        en: "The step's name, at weight 500. It carries the hidden status word for screen readers.",
      },
    },
    {
      name: "Description",
      selector: ".ow-progress-steps__description",
      note: {
        id: "Baris kecil redup di bawah label: waktu atau pesan.",
        en: "A small muted line under the label: a time or a message.",
      },
      tokens: {
        "--ow-muted": "--ow-muted",
      },
    },
    {
      name: "Status",
      selector: ".ow-progress-steps__status",
      note: {
        id: "Kata status yang terlihat di ujung baris pertama, tersembunyi dari screen reader karena Label sudah menyebutnya.",
        en: "The visible status word at the end of the first line, hidden from screen readers since the Label already says it.",
      },
    },
  ],
});

export default function ProgressStepsPage(props: ExamplePageProps) {
  return <ComponentPage definition={progressStepsDefinition} {...props} />;
}
