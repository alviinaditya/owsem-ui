"use client";

import { Field, Textarea, type TextareaSize } from "owsem-ui/base";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile, importPath } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";

const TEXT = {
  id: {
    note: "Catatan",
    placeholder: "Tulis apa yang perlu tim Anda tahu…",
    sm: "Kecil",
    md: "Sedang",
    lg: "Besar",
    reason: "Alasan pembatalan",
    reasonHint: "Kami membacanya untuk memperbaiki layanan.",
    tooShort: "Tulis minimal 20 karakter.",
    message: "Pesan",
    messageText:
      "Halo tim,\nRilis minggu ini mundur ke Kamis.\nPengujian di staging belum selesai.\nTerima kasih atas kesabarannya.",
    disabled: "Nonaktif",
    readOnly: "Hanya baca",
    locked: "Kolom ini dikunci oleh admin.",
  },
  en: {
    note: "Note",
    placeholder: "Write what your team needs to know…",
    sm: "Small",
    md: "Medium",
    lg: "Large",
    reason: "Reason for cancelling",
    reasonHint: "We read every one to improve the service.",
    tooShort: "Write at least 20 characters.",
    message: "Message",
    messageText:
      "Hi team,\nThis week's release moves to Thursday.\nTesting on staging isn't done yet.\nThanks for your patience.",
    disabled: "Disabled",
    readOnly: "Read-only",
    locked: "An admin has locked this field.",
  },
} satisfies Record<Lang, Record<string, string>>;

const SIZES: readonly TextareaSize[] = ["sm", "md", "lg"];

const imp = (setup: Parameters<typeof importPath>[0], names = "Textarea") =>
  `import { ${names} } from "${importPath(setup, "textarea")}";`;

/** Writes a multi-line string as a JSX string expression. */
const lines = (text: string) => `{${JSON.stringify(text)}}`;

function Default({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-input">
      <Textarea aria-label={t.note} placeholder={t.placeholder} />
    </div>
  );
}

function Sizes({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-input demo-col">
      {SIZES.map((size) => (
        <Textarea key={size} size={size} minRows={2} aria-label={t[size]} placeholder={t[size]} />
      ))}
    </div>
  );
}

function Rows({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-input">
      <Textarea aria-label={t.message} minRows={2} maxRows={5} defaultValue={t.messageText} />
    </div>
  );
}

function InField({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-field">
      <Field.Root
        validationMode="onChange"
        validate={(value) => (String(value).length < 20 ? t.tooShort : null)}
      >
        <Field.Label>{t.reason}</Field.Label>
        <Textarea />
        <Field.Description>{t.reasonHint}</Field.Description>
        <Field.Error />
      </Field.Root>
    </div>
  );
}

function States({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-field demo-col">
      <Field.Root disabled>
        <Field.Label>{t.disabled}</Field.Label>
        <Textarea minRows={2} defaultValue={t.locked} />
      </Field.Root>
      <Field.Root>
        <Field.Label>{t.readOnly}</Field.Label>
        <Textarea readOnly minRows={2} defaultValue={t.locked} />
      </Field.Root>
    </div>
  );
}

export const textareaDefinition = defineComponent({
  item: "textarea",
  imports: ["Textarea"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Tiga baris saat kosong, lalu tumbuh mengikuti teksnya. Beri aria-label atau label.",
        en: "Three lines while empty, then it grows with its text. Give it an aria-label or a label.",
      },
      uses: ["Textarea"],
      demo: (lang) => <Default lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "NoteField",
          [imp(setup)],
          [`<Textarea aria-label="${TEXT[lang].note}" placeholder="${TEXT[lang].placeholder}" />`],
        ),
      ],
    },
    {
      id: "sizes",
      title: { id: "Ukuran", en: "Sizes" },
      description: {
        id: "sm, md, dan lg memakai huruf dan padding Input dengan ukuran yang sama.",
        en: "sm, md, and lg take the type and padding of an Input of the same size.",
      },
      uses: ["Textarea"],
      demo: (lang) => <Sizes lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "Sizes",
          [imp(setup)],
          SIZES.map(
            (size) => `<Textarea size="${size}" minRows={2} aria-label="${TEXT[lang][size]}" />`,
          ),
        ),
      ],
    },
    {
      id: "rows",
      title: { id: "Baris", en: "Rows" },
      description: {
        id: "minRows adalah tinggi awalnya; maxRows menghentikan pertumbuhannya, lalu ia bergulir.",
        en: "minRows is its starting height; maxRows stops it growing, and then it scrolls.",
      },
      uses: ["Textarea"],
      demo: (lang) => <Rows lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "Message",
          [imp(setup)],
          [
            "<Textarea",
            `  aria-label="${TEXT[lang].message}"`,
            "  minRows={2}",
            "  maxRows={5}",
            `  defaultValue=${lines(TEXT[lang].messageText)}`,
            "/>",
          ],
        ),
      ],
    },
    {
      id: "field",
      title: { id: "Dalam Field", en: "In a Field" },
      description: {
        id: "Textarea adalah kontrol Field: label menamainya, deskripsi menjelaskannya, dan error menggantikan deskripsi serta menggetarkannya sekali.",
        en: "Textarea is a Field control: the label names it, the description describes it, and an error takes the description's place and shakes it once.",
      },
      uses: ["Textarea", "Field"],
      demo: (lang) => <InField lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "CancelReason",
            [imp(setup), `import { Field } from "${importPath(setup, "field")}";`],
            [
              "<Field.Root",
              '  validationMode="onChange"',
              `  validate={(value) => (String(value).length < 20 ? "${t.tooShort}" : null)}`,
              ">",
              `  <Field.Label>${t.reason}</Field.Label>`,
              "  <Textarea />",
              `  <Field.Description>${t.reasonHint}</Field.Description>`,
              "  <Field.Error />",
              "</Field.Root>",
            ],
          ),
        ];
      },
    },
    {
      id: "states",
      title: { id: "Status", en: "States" },
      description: {
        id: "disabled meredupkannya dan melepas fokus; readOnly tetap bisa difokus dan dipilih teksnya.",
        en: "disabled dims it and drops focus; readOnly keeps focus and lets the text be selected.",
      },
      uses: ["Textarea", "Field"],
      demo: (lang) => <States lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "LockedNote",
            [imp(setup), `import { Field } from "${importPath(setup, "field")}";`],
            [
              "<Field.Root disabled>",
              `  <Field.Label>${t.disabled}</Field.Label>`,
              `  <Textarea minRows={2} defaultValue="${t.locked}" />`,
              "</Field.Root>",
              "<Field.Root>",
              `  <Field.Label>${t.readOnly}</Field.Label>`,
              `  <Textarea readOnly minRows={2} defaultValue="${t.locked}" />`,
              "</Field.Root>",
            ],
          ),
        ];
      },
    },
  ],
  anatomy: {
    specimen: (lang) => (
      <div className="demo-input">
        <Textarea
          aria-label={TEXT[lang].message}
          minRows={3}
          defaultValue={TEXT[lang].messageText}
        />
      </div>
    ),
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-textarea",
      size: true,
      note: {
        id: "textarea native yang dirender oleh Input, jadi kelas ow-input-nya ikut: isian 6% dari warna teks, 9% saat hover, critical 14% saat invalid. Tingginya dari minRows sampai maxRows baris, dan pegangannya menarik ke bawah.",
        en: "A native textarea rendered by Input, so it keeps Input's ow-input classes: a 6% tint of the text color, 9% on hover, a 14% critical tint when invalid. Its height runs from minRows to maxRows lines, and its handle drags it down.",
      },
      tokens: {
        "--ow-fg": "--_fg",
        "--ow-muted": "--_muted",
        "--ow-focus": "--_focus",
        "--ow-radius": "--_radius",
      },
    },
  ],
});

export default function TextareaPage(props: ExamplePageProps) {
  return <ComponentPage definition={textareaDefinition} {...props} />;
}
