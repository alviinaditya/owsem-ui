"use client";

import { Field } from "owsem-ui/base";
import { SearchInput, type SearchInputSize } from "owsem-ui/owsem";
import { useEffect, useRef, useState } from "react";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile, importPath, literal } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";
import { isDefaultSetup, type TokenSetup } from "@/lib/token-setup";

const TEXT = {
  id: {
    search: "Cari",
    placeholder: "Cari komponen…",
    clear: "Hapus pencarian",
    filter: "Saring buah",
    none: "Tidak ada yang cocok.",
    count: (n: number) => `${n} hasil`,
    sm: "Kecil",
    md: "Sedang",
    lg: "Besar",
    invalidLabel: "Cari (tidak valid)",
    disabledLabel: "Cari (nonaktif)",
    readOnlyLabel: "Cari (hanya baca)",
    tooShort: "Ketik minimal dua karakter.",
    locked: "Dikunci",
  },
  en: {
    search: "Search",
    placeholder: "Search components…",
    clear: "Clear search",
    filter: "Filter fruit",
    none: "Nothing matches.",
    count: (n: number) => `${n} ${n === 1 ? "result" : "results"}`,
    sm: "Small",
    md: "Medium",
    lg: "Large",
    invalidLabel: "Search (invalid)",
    disabledLabel: "Search (disabled)",
    readOnlyLabel: "Search (read-only)",
    tooShort: "Type at least two characters.",
    locked: "Locked",
  },
} as const satisfies Record<Lang, Record<string, unknown>>;

const SIZES: readonly SearchInputSize[] = ["sm", "md", "lg"];

const FRUIT = {
  id: ["Apel", "Alpukat", "Belimbing", "Durian", "Jambu", "Mangga", "Manggis", "Nanas", "Rambutan"],
  en: ["Apple", "Avocado", "Banana", "Cherry", "Grape", "Mango", "Orange", "Papaya", "Pear"],
} satisfies Record<Lang, string[]>;

const importLine = (setup: TokenSetup) =>
  `import { SearchInput } from "${
    isDefaultSetup(setup) ? "owsem-ui/owsem" : "@/components/owsem/search-input"
  }";`;

function Default({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-input">
      <SearchInput
        aria-label={t.search}
        placeholder={t.placeholder}
        defaultValue="Button"
        labels={{ clear: t.clear }}
      />
    </div>
  );
}

function Shortcut({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const ref = useRef<HTMLInputElement>(null);
  // "/" focuses it from anywhere on the page, unless the visitor is typing elsewhere.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.key !== "/" || target?.closest("input, textarea, [contenteditable]")) return;
      event.preventDefault();
      ref.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  return (
    <div className="demo-input">
      <SearchInput
        ref={ref}
        aria-label={t.search}
        aria-keyshortcuts="/"
        placeholder={t.placeholder}
        shortcut="/"
        labels={{ clear: t.clear }}
      />
    </div>
  );
}

function Filter({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [query, setQuery] = useState("");
  const shown = FRUIT[lang].filter((name) => name.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="demo-input demo-col">
      <SearchInput
        size="sm"
        aria-label={t.filter}
        placeholder={t.filter}
        value={query}
        onValueChange={setQuery}
        labels={{ clear: t.clear }}
      />
      <p className="demo-muted" role="status">
        {shown.length ? `${t.count(shown.length)}: ${shown.join(", ")}` : t.none}
      </p>
    </div>
  );
}

function Sizes({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-input demo-col">
      {SIZES.map((size) => (
        <SearchInput
          key={size}
          size={size}
          aria-label={t[size]}
          placeholder={t[size]}
          shortcut="⌘K"
          labels={{ clear: t.clear }}
        />
      ))}
    </div>
  );
}

function States({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const labels = { clear: t.clear };
  return (
    <div className="demo-field demo-col">
      <Field.Root invalid>
        <Field.Label>{t.invalidLabel}</Field.Label>
        <SearchInput defaultValue="a" labels={labels} />
        <Field.Error match>{t.tooShort}</Field.Error>
      </Field.Root>
      <Field.Root disabled>
        <Field.Label>{t.disabledLabel}</Field.Label>
        <SearchInput defaultValue={t.locked} labels={labels} />
      </Field.Root>
      <Field.Root>
        <Field.Label>{t.readOnlyLabel}</Field.Label>
        <SearchInput readOnly defaultValue={t.locked} labels={labels} />
      </Field.Root>
    </div>
  );
}

export const searchInputDefinition = defineComponent({
  item: "search-input",
  imports: ["SearchInput"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Ikon cari di awal; selama berisi, tombol di ujung dan Escape mengosongkannya tanpa melepas fokus.",
        en: "A search icon at the start; while it has text, the button at its end and Escape empty it without losing focus.",
      },
      uses: ["SearchInput"],
      demo: (lang) => <Default lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "ComponentSearch",
          [importLine(setup)],
          [
            "<SearchInput",
            `  aria-label="${TEXT[lang].search}"`,
            `  placeholder="${TEXT[lang].placeholder}"`,
            `  labels={{ clear: "${TEXT[lang].clear}" }}`,
            "/>",
          ],
        ),
      ],
    },
    {
      id: "shortcut",
      title: { id: "Pintasan", en: "Shortcut" },
      description: {
        id: "shortcut menampilkan Kbd selama kosong. Ia hanya petunjuk: pasang tombolnya sendiri dan sebutkan di aria-keyshortcuts.",
        en: "shortcut shows a Kbd while it is empty. It is only a hint: bind the key yourself and name it in aria-keyshortcuts.",
      },
      uses: ["SearchInput"],
      demo: (lang) => <Shortcut lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "SlashToSearch",
          ['import { useEffect, useRef } from "react";', importLine(setup)],
          [
            "<SearchInput",
            "  ref={ref}",
            `  aria-label="${TEXT[lang].search}"`,
            '  aria-keyshortcuts="/"',
            '  shortcut="/"',
            "/>",
          ],
          [
            "  const ref = useRef<HTMLInputElement>(null);",
            "  useEffect(() => {",
            "    const onKey = (event: KeyboardEvent) => {",
            "      const target = event.target as HTMLElement | null;",
            '      if (event.key !== "/" || target?.closest("input, textarea, [contenteditable]")) return;',
            "      event.preventDefault();",
            "      ref.current?.focus();",
            "    };",
            '    document.addEventListener("keydown", onKey);',
            '    return () => document.removeEventListener("keydown", onKey);',
            "  }, []);",
          ],
        ),
      ],
    },
    {
      id: "filter",
      title: { id: "Penyaring", en: "Filter" },
      description: {
        id: "Dikendalikan dengan value dan onValueChange; tombol hapus dan Escape juga lewat onValueChange.",
        en: "Controlled with value and onValueChange; the clear button and Escape go through onValueChange too.",
      },
      uses: ["SearchInput"],
      demo: (lang) => <Filter lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "FruitFilter",
            ['import { useState } from "react";', importLine(setup)],
            [
              "<SearchInput",
              '  size="sm"',
              `  aria-label="${t.filter}"`,
              "  value={query}",
              "  onValueChange={setQuery}",
              "/>",
              '<ul role="status">',
              "  {shown.map((name) => <li key={name}>{name}</li>)}",
              "</ul>",
            ],
            [
              '  const [query, setQuery] = useState("");',
              `  const shown = ${literal(FRUIT[lang])}.filter((name) =>`,
              "    name.toLowerCase().includes(query.toLowerCase()),",
              "  );",
            ],
          ),
        ];
      },
    },
    {
      id: "sizes",
      title: { id: "Ukuran", en: "Sizes" },
      description: {
        id: "sm, md, dan lg setinggi Input; tombol hapusnya persegi 4px dari tepi kolom.",
        en: "sm, md, and lg are as tall as an Input; the clear button is a square 4px in from the field's edge.",
      },
      uses: ["SearchInput"],
      demo: (lang) => <Sizes lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "Sizes",
          [importLine(setup)],
          SIZES.map(
            (size) =>
              `<SearchInput size="${size}" aria-label="${TEXT[lang][size]}" shortcut="⌘K" />`,
          ),
        ),
      ],
    },
    {
      id: "states",
      title: { id: "Status", en: "States" },
      description: {
        id: "Di dalam Field yang invalid ia berwarna critical dan bergetar sekali; disabled dan readOnly menyembunyikan tombol hapus dan menahan Escape.",
        en: "In an invalid Field it turns critical and shakes once; disabled and read-only hide the clear button and leave Escape alone.",
      },
      uses: ["SearchInput", "Field"],
      demo: (lang) => <States lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "SearchStates",
            [`import { Field } from "${importPath(setup, "field")}";`, importLine(setup)],
            [
              "<Field.Root invalid>",
              `  <Field.Label>${t.invalidLabel}</Field.Label>`,
              '  <SearchInput defaultValue="a" />',
              `  <Field.Error match>${t.tooShort}</Field.Error>`,
              "</Field.Root>",
              "<Field.Root disabled>",
              `  <Field.Label>${t.disabledLabel}</Field.Label>`,
              `  <SearchInput defaultValue="${t.locked}" />`,
              "</Field.Root>",
              "<Field.Root>",
              `  <Field.Label>${t.readOnlyLabel}</Field.Label>`,
              `  <SearchInput readOnly defaultValue="${t.locked}" />`,
              "</Field.Root>",
            ],
          ),
        ];
      },
    },
  ],
  anatomy: {
    // With text, so the Clear button is there; the Hint takes its place while it is empty.
    specimen: (lang) => (
      <div className="demo-input">
        <SearchInput
          aria-label={TEXT[lang].search}
          defaultValue="Button"
          labels={{ clear: TEXT[lang].clear }}
        />
      </div>
    ),
  },
  // Inspect finds each part inside the first one, so the root (an ancestor of the input) leads.
  parts: [
    {
      name: "Root",
      selector: ".ow-search-input",
      note: {
        id: "Span tanpa tampilan yang mengisi induknya: ia hanya menempatkan Clear atau Hint di atas ujung Input dan mengukur kolomnya seperti Input. data-filled selama ia berisi.",
        en: "A span with no look that fills its parent: it only places the Clear button or the Hint over the Input's end and measures the field as Input does. data-filled while it has text.",
      },
    },
    {
      name: "Input",
      selector: ".ow-search-input__input",
      note: {
        id: "Sebuah Input bertipe search dengan ikon cari di awal, tanpa tombol hapus bawaan browser. Teksnya selalu berhenti sebelum bagian ujung, jadi tidak bergeser saat tombol hapus muncul.",
        en: "An Input of type search with the search icon at its start, without the browser's own clear button. Its text always stops before the end part, so it does not move when the clear button comes.",
      },
      tokens: {
        "--ow-fg": "--_fg",
        "--ow-muted": "--_muted",
        "--ow-focus": "--_focus",
        "--ow-radius": "--_radius",
      },
    },
    {
      name: "Clear",
      selector: ".ow-search-input__clear",
      size: true,
      note: {
        id: "IconButton ghost persegi, 4px dari tepi kolom, dengan radius kolom dikurangi 4px; hanya ada selama berisi. Fokus kembali ke input setelah ditekan.",
        en: "A square ghost IconButton, 4px in from the field's edge, with the field's radius less 4px; there only while it has text. The focus goes back to the input after a press.",
      },
      tokens: {
        "--ow-muted": "color",
        "--ow-hover": "--_hover",
        "--ow-radius": "border-radius",
      },
    },
    {
      name: "Icon",
      selector: ".ow-input__icon",
      size: true,
      note: {
        id: "Ikon cari Lucide, sebagai startIcon Input: ukuran font ditambah 2px, dekoratif, dan klik menembus ke input. startIcon menggantinya; null menghapusnya.",
        en: "Lucide's search icon, as the Input's startIcon: the font size plus 2px, decorative, and clicks pass to the input. startIcon replaces it; null removes it.",
      },
    },
  ],
});

export default function SearchInputPage(props: ExamplePageProps) {
  return <ComponentPage definition={searchInputDefinition} {...props} />;
}
