"use client";

import { Field } from "owsem-ui/base";
import { TagInput, type TagInputLabels, type TagInputSize } from "owsem-ui/owsem";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile, importPath } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";
import { isDefaultSetup, type TokenSetup } from "@/lib/token-setup";

const TEXT = {
  id: {
    topics: "Topik",
    placeholder: "Tambah topik",
    hint: "Tekan Enter atau koma untuk menambah.",
    sm: "Kecil",
    md: "Sedang",
    lg: "Besar",
    labels: "Label",
    labelsHint: "Huruf kecil, angka, dan tanda hubung; paling banyak 5.",
    rule: "Pakai huruf kecil, angka, atau tanda hubung saja.",
    locked: "Terkunci",
    readOnly: "Hanya baca",
  },
  en: {
    topics: "Topics",
    placeholder: "Add a topic",
    hint: "Press Enter or comma to add.",
    sm: "Small",
    md: "Medium",
    lg: "Large",
    labels: "Labels",
    labelsHint: "Lowercase letters, digits, and hyphens; 5 at most.",
    rule: "Use lowercase letters, digits, or hyphens only.",
    locked: "Locked",
    readOnly: "Read-only",
  },
} satisfies Record<Lang, Record<string, string>>;

/** The words Tag Input shows and announces, in Indonesian; English is the default. */
const LABELS: Record<Lang, TagInputLabels | undefined> = {
  id: {
    list: "Tag",
    remove: (tag) => `Hapus ${tag}`,
    added: (tags) => `${tags.join(", ")} ditambahkan`,
    removed: (tag) => `${tag} dihapus`,
    duplicate: (tag) => `${tag} sudah ada`,
    limit: (max) => `Paling banyak ${max} label`,
    invalid: (tag) => `${tag} tidak bisa ditambahkan`,
  },
  en: undefined,
};

/** The same labels as code; `\${` keeps each placeholder in the text. */
const LABELS_CODE: Record<Lang, string[]> = {
  id: [
    "const labels = {",
    '  list: "Tag",',
    `  remove: (tag: string) => \`Hapus \${tag}\`,`,
    `  added: (tags: readonly string[]) => \`\${tags.join(", ")} ditambahkan\`,`,
    `  removed: (tag: string) => \`\${tag} dihapus\`,`,
    `  duplicate: (tag: string) => \`\${tag} sudah ada\`,`,
    `  limit: (max: number) => \`Paling banyak \${max} label\`,`,
    `  invalid: (tag: string) => \`\${tag} tidak bisa ditambahkan\`,`,
    "};",
  ],
  en: [],
};

const TOPICS = ["design", "research"];
const SIZES: readonly TagInputSize[] = ["sm", "md", "lg"];
const SLUG = /^[a-z0-9-]+$/;

function Default({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <Field.Root className="demo-tag-input">
      <Field.Label>{t.topics}</Field.Label>
      <TagInput defaultValue={TOPICS} placeholder={t.placeholder} labels={LABELS[lang]} />
      <Field.Description>{t.hint}</Field.Description>
    </Field.Root>
  );
}

function Sizes({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-tag-input demo-col">
      {SIZES.map((size) => (
        <TagInput
          key={size}
          size={size}
          aria-label={t[size]}
          defaultValue={TOPICS}
          placeholder={t[size]}
          labels={LABELS[lang]}
        />
      ))}
    </div>
  );
}

function Rules({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <Field.Root className="demo-tag-input">
      <Field.Label>{t.labels}</Field.Label>
      <TagInput
        defaultValue={["bug", "ui"]}
        maxTags={5}
        normalize={(text) => text.trim().toLowerCase().replace(/\s+/g, "-")}
        validate={(tag) => (SLUG.test(tag) ? null : t.rule)}
        labels={LABELS[lang]}
      />
      <Field.Description>{t.labelsHint}</Field.Description>
    </Field.Root>
  );
}

function States({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-tag-input demo-col">
      <Field.Root disabled>
        <Field.Label>{t.locked}</Field.Label>
        <TagInput defaultValue={TOPICS} labels={LABELS[lang]} />
      </Field.Root>
      <Field.Root>
        <Field.Label>{t.readOnly}</Field.Label>
        <TagInput readOnly defaultValue={TOPICS} labels={LABELS[lang]} />
      </Field.Root>
    </div>
  );
}

/** Any other setup comes from the owsem CLI, which copies the component into the project. */
const importLine = (setup: TokenSetup) =>
  `import { TagInput } from "${
    isDefaultSetup(setup) ? "owsem-ui/owsem" : "@/components/owsem/tag-input"
  }";`;
const fieldImport = (setup: TokenSetup) => `import { Field } from "${importPath(setup, "field")}";`;
const labelsProp = (lang: Lang) => (lang === "en" ? "" : " labels={labels}");
/** The Indonesian labels, as a constant before the component. */
const withLabels = (lang: Lang, imports: string[]) =>
  LABELS_CODE[lang].length ? [...imports, "", ...LABELS_CODE[lang]] : imports;

export const tagInputDefinition = defineComponent({
  item: "tag-input",
  imports: ["TagInput"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Di dalam Field: label menamai input, dan Enter, koma, atau tempelan menjadi chip.",
        en: "In a Field: the label names the input, and Enter, a comma, or a paste makes chips.",
      },
      uses: ["TagInput", "Field"],
      demo: (lang) => <Default lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile("Topics", withLabels(lang, [fieldImport(setup), importLine(setup)]), [
            "<Field.Root>",
            `  <Field.Label>${t.topics}</Field.Label>`,
            `  <TagInput defaultValue={["design", "research"]} placeholder="${t.placeholder}"${labelsProp(lang)} />`,
            `  <Field.Description>${t.hint}</Field.Description>`,
            "</Field.Root>",
          ]),
        ];
      },
    },
    {
      id: "sizes",
      title: { id: "Ukuran", en: "Sizes" },
      description: {
        id: "sm, md, dan lg setinggi Input dengan ukuran yang sama selama tag muat di satu baris.",
        en: "sm, md, and lg are as tall as an Input of the same size while the tags fit on one line.",
      },
      uses: ["TagInput"],
      demo: (lang) => <Sizes lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "Sizes",
          withLabels(lang, [importLine(setup)]),
          SIZES.map(
            (size) =>
              `<TagInput size="${size}" aria-label="${TEXT[lang][size]}" defaultValue={["design", "research"]}${labelsProp(lang)} />`,
          ),
        ),
      ],
    },
    {
      id: "rules",
      title: { id: "Aturan", en: "Rules" },
      description: {
        id: "normalize merapikan teks, validate menolak dengan pesan, dan maxTags membatasi jumlah. Tag kembar menggetarkan chip yang sudah ada.",
        en: "normalize tidies the text, validate rejects with a message, and maxTags caps the count. A twin shakes the chip already there.",
      },
      uses: ["TagInput", "Field"],
      demo: (lang) => <Rules lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile("IssueLabels", withLabels(lang, [fieldImport(setup), importLine(setup)]), [
            "<Field.Root>",
            `  <Field.Label>${t.labels}</Field.Label>`,
            "  <TagInput",
            '    defaultValue={["bug", "ui"]}',
            "    maxTags={5}",
            '    normalize={(text) => text.trim().toLowerCase().replace(/\\s+/g, "-")}',
            `    validate={(tag) => (/^[a-z0-9-]+$/.test(tag) ? null : "${t.rule}")}`,
            ...(lang === "en" ? [] : ["    labels={labels}"]),
            "  />",
            `  <Field.Description>${t.labelsHint}</Field.Description>`,
            "</Field.Root>",
          ]),
        ];
      },
    },
    {
      id: "states",
      title: { id: "Status", en: "States" },
      description: {
        id: "disabled meredupkan semuanya dan tidak mengirim apa pun; readOnly menampilkan chip tanpa tombol hapus.",
        en: "disabled dims it all and submits nothing; readOnly shows the chips without remove buttons.",
      },
      uses: ["TagInput", "Field"],
      demo: (lang) => <States lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile("States", withLabels(lang, [fieldImport(setup), importLine(setup)]), [
            "<Field.Root disabled>",
            `  <Field.Label>${t.locked}</Field.Label>`,
            `  <TagInput defaultValue={["design", "research"]}${labelsProp(lang)} />`,
            "</Field.Root>",
            "<Field.Root>",
            `  <Field.Label>${t.readOnly}</Field.Label>`,
            `  <TagInput readOnly defaultValue={["design", "research"]}${labelsProp(lang)} />`,
            "</Field.Root>",
          ]),
        ];
      },
    },
  ],
  anatomy: {
    specimen: (lang) => (
      <div className="demo-tag-input">
        <TagInput
          aria-label={TEXT[lang].topics}
          defaultValue={TOPICS}
          placeholder={TEXT[lang].placeholder}
          labels={LABELS[lang]}
        />
      </div>
    ),
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-tag-input",
      note: {
        id: "Kolomnya, seperti Input: isian 6% dari warna teks, 9% saat hover, cincin fokus selama input atau chip punya fokus keyboard. Invalid mewarnainya critical 14% dan menggetarkannya sekali. className dan style sampai ke sini.",
        en: "The field, as Input draws it: a 6% tint of the text color, 9% on hover, the focus ring while the input or a chip has keyboard focus. Invalid turns it a 14% critical tint and shakes it once. className and style land here.",
      },
      tokens: {
        "--ow-fg": "--_fg",
        "--ow-focus": "--_focus",
        "--ow-radius": "--_radius",
      },
    },
    {
      name: "Chip",
      selector: ".ow-tag-input__chip",
      note: {
        id: "Satu tag, pil terangkat dengan bayangan permukaan; radius kolom dikurangi inset 4px. Dengan fokus ia memakai tint aksen; saat masuk teksnya langsung tampil sementara pil dan tombol hapusnya memudar, dan langsung hilang saat dihapus.",
        en: "One tag, a raised pill with the surface shadow; the field's radius less its 4px inset. With focus it takes the accent tint; entering, its text is there at once while its pill and remove button fade in, and it goes at once when removed.",
      },
      tokens: {
        "--ow-raised-bg": "--_bg",
        "--ow-fg": "--_fg",
      },
    },
    {
      name: "Remove",
      selector: ".ow-tag-input__chip-remove",
      size: true,
      note: {
        id: "Tombol × di ujung chip, target 24px (32px di lg), bernama dari labels.remove. Di luar urutan Tab: keyboard memakai Backspace dan Delete.",
        en: "The × at the chip's end, a 24px target (32px in lg), named by labels.remove. Out of the Tab order: the keyboard uses Backspace and Delete.",
      },
      tokens: {
        "--ow-muted": "--_muted",
      },
    },
    {
      name: "Input",
      selector: ".ow-tag-input__input",
      note: {
        id: "input dari Base UI, polos: kolomnya yang menggambar. Mengisi sisa baris dan turun ke baris baru di bawah 5em. ref dan props native sampai ke sini.",
        en: "Base UI's input, bare: the field draws the box. It takes what is left of the row and wraps below 5em. ref and native props land here.",
      },
      tokens: {
        "--ow-muted": "--_muted",
      },
    },
  ],
});

export default function TagInputPage(props: ExamplePageProps) {
  return <ComponentPage definition={tagInputDefinition} {...props} />;
}
