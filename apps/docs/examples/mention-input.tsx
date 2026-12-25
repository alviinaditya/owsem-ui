"use client";

import { Avatar, Button, Field, Kbd } from "owsem-ui/base";
import { MentionInput, type MentionInputLabels } from "owsem-ui/owsem";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { Icon } from "@/components/icons/icon";
import { defineComponent, exampleFile, importPath } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";
import { isDefaultSetup, type TokenSetup } from "@/lib/token-setup";

const TEXT = {
  id: {
    comment: "Komentar",
    placeholder: "Tulis komentar… ketik @ untuk menyebut",
    send: "Kirim",
    attach: "Lampirkan berkas",
    both: "@ untuk orang, # untuk tugas",
    search: "Cari rekan… ketik @",
    first: "@[Nadia Kusuma](nadia) tolong cek #[Ekspor CSV](csv) sebelum rilis.",
    second: "Sudah. @[Bima Santoso](bima) akan lanjutkan besok.",
    reply: "Balas…",
    note: "Catatan serah terima",
    noteHint: "Disimpan bersama nama yang Anda sebut.",
    save: "Simpan",
    reset: "Atur ulang",
    sent: "Terkirim",
    draft: "@[Sekar Ayu](sekar) sudah diperiksa",
    disabled: "Nonaktif",
    readOnly: "Hanya baca",
    invalid: "Tidak valid",
    invalidHint: "Sebut minimal satu orang.",
  },
  en: {
    comment: "Comment",
    placeholder: "Leave a comment… type @ to mention",
    send: "Comment",
    attach: "Attach a file",
    both: "@ for people, # for tasks",
    search: "Find a teammate… type @",
    first: "@[Nadia Kusuma](nadia) can you check #[CSV export](csv) before the release?",
    second: "Done. @[Bima Santoso](bima) takes it from here tomorrow.",
    reply: "Reply…",
    note: "Handover note",
    noteHint: "Saved with the people you mention.",
    save: "Save",
    reset: "Reset",
    sent: "Sent",
    draft: "@[Sekar Ayu](sekar) has reviewed it",
    disabled: "Disabled",
    readOnly: "Read-only",
    invalid: "Invalid",
    invalidHint: "Mention at least one person.",
  },
} satisfies Record<Lang, Record<string, string>>;

/** The words Mention Input shows and announces, in Indonesian; English is the default. */
const LABELS: Record<Lang, MentionInputLabels | undefined> = {
  id: {
    hint: (chars) => `Ketik ${chars.join(" atau ")} untuk menyebut`,
    suggestions: "Saran",
    empty: "Tidak ada yang cocok",
    loading: "Mencari…",
    results: (count) => `${count} saran`,
    trigger: (char) => `Ketik ${char} untuk menyebut`,
  },
  en: undefined,
};

/** The same labels as code; `\${` keeps each placeholder in the text. */
const LABELS_CODE: Record<Lang, string[]> = {
  id: [
    "const labels = {",
    `  hint: (chars: readonly string[]) => \`Ketik \${chars.join(" atau ")} untuk menyebut\`,`,
    '  suggestions: "Saran",',
    '  empty: "Tidak ada yang cocok",',
    '  loading: "Mencari…",',
    `  results: (count: number) => \`\${count} saran\`,`,
    `  trigger: (char: string) => \`Ketik \${char} untuk menyebut\`,`,
    "};",
  ],
  en: [],
};

interface Person {
  id: string;
  name: string;
}

const PEOPLE: Person[] = [
  { id: "nadia", name: "Nadia Kusuma" },
  { id: "bima", name: "Bima Santoso" },
  { id: "sekar", name: "Sekar Ayu" },
  { id: "tomas", name: "Tomas Herlambang" },
  { id: "ilham", name: "Ilham Fauzi" },
];

const TASKS: Record<Lang, Person[]> = {
  id: [
    { id: "onboarding", name: "Daftar periksa orientasi" },
    { id: "csv", name: "Ekspor CSV" },
    { id: "contrast", name: "Kontras mode gelap" },
    { id: "payments", name: "Coba ulang pembayaran" },
  ],
  en: [
    { id: "onboarding", name: "Onboarding checklist" },
    { id: "csv", name: "CSV export" },
    { id: "contrast", name: "Dark mode contrast" },
    { id: "payments", name: "Payment retries" },
  ],
};

const initials = (name: string) =>
  name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2);

const person = (one: Person) => (
  <>
    {/* Decoration: the initials are not part of the name. */}
    <Avatar.Root size="sm" aria-hidden="true">
      <Avatar.Fallback>{initials(one.name)}</Avatar.Fallback>
    </Avatar.Root>
    {one.name}
  </>
);

/** A key hint in the button's own color: a Kbd's muted one is lost on the accent. */
const HINT = {
  color: "inherit",
  backgroundColor: "color-mix(in oklab, currentColor 18%, transparent)",
};

function Composer({
  lang,
  placeholder,
  onSend,
}: {
  lang: Lang;
  placeholder: string;
  onSend?: (text: string) => void;
}) {
  const t = TEXT[lang];
  const [value, setValue] = useState("");
  return (
    <MentionInput.Root
      value={value}
      onValueChange={setValue}
      items={PEOPLE}
      renderItem={person}
      onSubmit={(text) => {
        onSend?.(text);
        setValue("");
      }}
      aria-label={t.comment}
      placeholder={placeholder}
      labels={LABELS[lang]}
    >
      <MentionInput.Field>
        <MentionInput.Textarea />
        <MentionInput.Footer className="demo-mention-footer">
          <Button variant="ghost" size="sm" aria-label={t.attach}>
            <Icon name="plus" />
          </Button>
          <MentionInput.Trigger />
          <MentionInput.Submit>
            {t.send}
            <Kbd style={HINT}>⌘ ↵</Kbd>
          </MentionInput.Submit>
        </MentionInput.Footer>
      </MentionInput.Field>
    </MentionInput.Root>
  );
}

function Default({ lang }: { lang: Lang }) {
  return (
    <div className="demo-mention">
      <Composer lang={lang} placeholder={TEXT[lang].placeholder} />
    </div>
  );
}

function TwoTriggers({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-mention">
      <MentionInput.Root
        triggers={[
          { char: "@", items: PEOPLE, renderItem: person },
          { char: "#", items: TASKS[lang] },
        ]}
        aria-label={t.comment}
        placeholder={t.both}
        labels={LABELS[lang]}
      />
    </div>
  );
}

function Display({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [added, setAdded] = useState<string[]>([]);
  const thread = [
    { author: PEOPLE[2] as Person, text: t.first },
    { author: PEOPLE[0] as Person, text: t.second },
    ...added.map((text) => ({ author: PEOPLE[3] as Person, text })),
  ];
  return (
    <div className="demo-mention">
      <ul className="demo-mention-thread">
        {thread.map((comment, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: comments are only appended
          <li key={index}>
            {person(comment.author)}
            <MentionInput.Text value={comment.text} />
          </li>
        ))}
      </ul>
      <Composer
        lang={lang}
        placeholder={t.reply}
        onSend={(text) => setAdded((prev) => [...prev, text])}
      />
    </div>
  );
}

/** Stands for a request: the matches arrive a moment after the query. */
function usePeopleSearch() {
  const [found, setFound] = useState<Person[]>(PEOPLE);
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const search = (query: string) => {
    clearTimeout(timer.current);
    setLoading(true);
    timer.current = setTimeout(() => {
      setFound(PEOPLE.filter((one) => one.name.toLowerCase().includes(query.toLowerCase())));
      setLoading(false);
    }, 500);
  };
  return { found, loading, search };
}

function Async({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const { found, loading, search } = usePeopleSearch();
  return (
    <div className="demo-mention">
      <MentionInput.Root
        items={found}
        filter={null}
        loading={loading}
        onQueryChange={search}
        renderItem={person}
        aria-label={t.comment}
        placeholder={t.search}
        labels={LABELS[lang]}
      />
    </div>
  );
}

function InAForm({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [sent, setSent] = useState("");
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(String(new FormData(event.currentTarget).get("note")));
  };
  return (
    <form className="demo-mention demo-col" onSubmit={submit}>
      <Field.Root>
        <Field.Label>{t.note}</Field.Label>
        <MentionInput.Root items={PEOPLE} name="note" required labels={LABELS[lang]} />
        <Field.Description>{t.noteHint}</Field.Description>
        <Field.Error />
      </Field.Root>
      <div className="demo-mention-actions">
        <Button type="submit" size="sm">
          {t.save}
        </Button>
        <Button type="reset" size="sm" variant="ghost" onClick={() => setSent("")}>
          {t.reset}
        </Button>
      </div>
      <output className="demo-mention-sent">{sent ? `${t.sent}: ${sent}` : null}</output>
    </form>
  );
}

function States({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-mention demo-col">
      <MentionInput.Root
        disabled
        aria-label={t.disabled}
        defaultValue={t.draft}
        labels={LABELS[lang]}
      />
      <MentionInput.Root
        readOnly
        aria-label={t.readOnly}
        defaultValue={t.draft}
        labels={LABELS[lang]}
      />
      <Field.Root invalid>
        <Field.Label>{t.invalid}</Field.Label>
        <MentionInput.Root items={PEOPLE} labels={LABELS[lang]} />
        <Field.Error match>{t.invalidHint}</Field.Error>
      </Field.Root>
    </div>
  );
}

/**
 * The parts at rest, with the popup drawn open under the field: the real one is portalled and opens
 * only as you type. Inside the Root, where Inspect looks for the parts.
 */
function Specimen({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-mention demo-mention-specimen">
      <MentionInput.Root
        aria-label={t.comment}
        defaultValue={"@[Nadia Kusuma](nadia) "}
        labels={LABELS[lang]}
      >
        <MentionInput.Field>
          <MentionInput.Textarea />
          <MentionInput.Footer>
            <MentionInput.Trigger />
          </MentionInput.Footer>
        </MentionInput.Field>
        <div className="ow-select__popup ow-select__popup--md ow-mention-input__popup">
          <div className="ow-select__list ow-mention-input__list">
            {PEOPLE.slice(0, 2).map((one) => (
              <div key={one.id} className="ow-select__item ow-mention-input__item">
                {person(one)}
              </div>
            ))}
          </div>
        </div>
      </MentionInput.Root>
    </div>
  );
}

/** Any other setup comes from the owsem CLI, which copies the component into the project. */
const importLine = (setup: TokenSetup, names = "MentionInput") =>
  `import { ${names} } from "${
    isDefaultSetup(setup) ? "owsem-ui/owsem" : "@/components/owsem/mention-input"
  }";`;
const from = (setup: TokenSetup, name: "avatar" | "button" | "field" | "kbd", names: string) =>
  `import { ${names} } from "${importPath(setup, name)}";`;
/** `person`, as the demos draw one. */
const PERSON_CODE = [
  "const person = (one: { id: string; name: string }) => (",
  "  <>",
  '    <Avatar.Root size="sm" aria-hidden="true">',
  "      <Avatar.Fallback>",
  '        {one.name.split(" ").map((word) => word[0]).join("").slice(0, 2)}',
  "      </Avatar.Fallback>",
  "    </Avatar.Root>",
  "    {one.name}",
  "  </>",
  ");",
];
const labelsLine = (lang: Lang) => (lang === "en" ? [] : ["  labels={labels}"]);
const labelsProp = (lang: Lang) => (lang === "en" ? "" : " labels={labels}");
/** The Indonesian labels, as a constant before the component. */
const withLabels = (lang: Lang, imports: string[], constants: string[] = []) => [
  ...imports,
  "",
  ...constants,
  ...LABELS_CODE[lang],
];

const PEOPLE_CODE = [
  "const people = [",
  ...PEOPLE.slice(0, 3).map((one) => `  { id: "${one.id}", name: "${one.name}" },`),
  "];",
];

export const mentionInputDefinition = defineComponent({
  item: "mention-input",
  imports: ["MentionInput"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Kotak komentar: @ membuka daftar di posisi kursor, footer menampung tombol, dan Cmd atau Ctrl + Enter mengirim.",
        en: "A comment box: @ opens the list at the caret, the footer holds the buttons, and Cmd or Ctrl + Enter sends.",
      },
      uses: ["MentionInput", "Avatar", "Button", "Kbd"],
      demo: (lang) => <Default lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "CommentBox",
            withLabels(
              lang,
              [
                from(setup, "avatar", "Avatar"),
                from(setup, "button", "Button"),
                from(setup, "kbd", "Kbd"),
                importLine(setup),
                'import { useState } from "react";',
              ],
              [
                ...PEOPLE_CODE,
                ...PERSON_CODE,
                "// The key hint takes the button's color.",
                "const hint = {",
                '  color: "inherit",',
                '  backgroundColor: "color-mix(in oklab, currentColor 18%, transparent)",',
                "};",
              ],
            ),
            [
              "<MentionInput.Root",
              "  value={value}",
              "  onValueChange={setValue}",
              "  items={people}",
              "  renderItem={person}",
              '  onSubmit={() => setValue("")}',
              `  aria-label="${t.comment}"`,
              `  placeholder="${t.placeholder}"`,
              ...labelsLine(lang),
              ">",
              "  <MentionInput.Field>",
              "    <MentionInput.Textarea />",
              "    <MentionInput.Footer>",
              `      <Button variant="ghost" size="sm" aria-label="${t.attach}">+</Button>`,
              "      <MentionInput.Trigger />",
              "      <MentionInput.Submit>",
              `        ${t.send} <Kbd style={hint}>⌘ ↵</Kbd>`,
              "      </MentionInput.Submit>",
              "    </MentionInput.Footer>",
              "  </MentionInput.Field>",
              "</MentionInput.Root>",
            ],
            ['  const [value, setValue] = useState("");'],
          ),
        ];
      },
    },
    {
      id: "two-triggers",
      title: { id: "Dua pemicu", en: "Two triggers" },
      description: {
        id: "@ untuk orang dan # untuk tugas, masing-masing dengan daftarnya sendiri.",
        en: "@ for people and # for tasks, each with its own list.",
      },
      uses: ["MentionInput", "Avatar"],
      demo: (lang) => <TwoTriggers lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "PeopleAndTasks",
            withLabels(
              lang,
              [from(setup, "avatar", "Avatar"), importLine(setup)],
              [
                ...PEOPLE_CODE,
                ...PERSON_CODE,
                "const tasks = [",
                ...TASKS[lang].map((one) => `  { id: "${one.id}", name: "${one.name}" },`),
                "];",
              ],
            ),
            [
              "<MentionInput.Root",
              "  triggers={[",
              '    { char: "@", items: people, renderItem: person },',
              '    { char: "#", items: tasks },',
              "  ]}",
              `  aria-label="${t.comment}"`,
              `  placeholder="${t.both}"`,
              ...labelsLine(lang),
              "/>",
            ],
          ),
        ];
      },
    },
    {
      id: "display",
      title: { id: "Tampilan", en: "Display" },
      description: {
        id: "MentionInput.Text menampilkan teks tersimpan dengan chip yang sama, untuk daftar komentar.",
        en: "MentionInput.Text shows stored text with the same chips, for a list of comments.",
      },
      uses: ["MentionInput", "Avatar"],
      demo: (lang) => <Display lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "Thread",
            withLabels(
              lang,
              [
                from(setup, "avatar", "Avatar"),
                importLine(setup),
                'import { useState } from "react";',
              ],
              [...PEOPLE_CODE, ...PERSON_CODE],
            ),
            [
              "<ul>",
              "  <li>",
              "    {person(people[2]!)}",
              `    <MentionInput.Text value="${t.first}" />`,
              "  </li>",
              "  <li>",
              "    {person(people[0]!)}",
              `    <MentionInput.Text value="${t.second}" />`,
              "  </li>",
              "  {added.map((text) => (",
              "    <li key={text}>",
              "      <MentionInput.Text value={text} />",
              "    </li>",
              "  ))}",
              "</ul>",
              "<MentionInput.Root",
              "  value={value}",
              "  onValueChange={setValue}",
              "  items={people}",
              "  renderItem={person}",
              "  onSubmit={(text) => {",
              "    setAdded((all) => [...all, text]);",
              '    setValue("");',
              "  }}",
              `  aria-label="${t.comment}"`,
              `  placeholder="${t.reply}"`,
              ...labelsLine(lang),
              "/>",
            ],
            [
              "  const [added, setAdded] = useState<string[]>([]);",
              '  const [value, setValue] = useState("");',
            ],
          ),
        ];
      },
    },
    {
      id: "async",
      title: { id: "Asinkron", en: "Async" },
      description: {
        id: "filter={null} menyerahkan penyaringan ke aplikasi; onQueryChange meminta data, dan loading tampil selagi menunggu.",
        en: "filter={null} leaves the filtering to the app; onQueryChange asks for the items, and loading says they are on their way.",
      },
      uses: ["MentionInput", "Avatar"],
      demo: (lang) => <Async lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "PeopleSearch",
          withLabels(
            lang,
            [
              from(setup, "avatar", "Avatar"),
              importLine(setup),
              'import { useRef, useState } from "react";',
            ],
            [...PEOPLE_CODE, ...PERSON_CODE],
          ),
          [
            "<MentionInput.Root",
            "  items={found}",
            "  filter={null}",
            "  loading={loading}",
            "  onQueryChange={(query) => {",
            "    setLoading(true);",
            "    // Ask your server here; an answer to an older query is dropped.",
            "    clearTimeout(timer.current);",
            "    timer.current = setTimeout(() => {",
            "      setFound(people.filter((p) => p.name.toLowerCase().includes(query.toLowerCase())));",
            "      setLoading(false);",
            "    }, 500);",
            "  }}",
            "  renderItem={person}",
            `  aria-label="${TEXT[lang].comment}"`,
            `  placeholder="${TEXT[lang].search}"`,
            ...labelsLine(lang),
            "/>",
          ],
          [
            "  const [found, setFound] = useState(people);",
            "  const [loading, setLoading] = useState(false);",
            "  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);",
          ],
        ),
      ],
    },
    {
      id: "in-a-form",
      title: { id: "Dalam formulir", en: "In a form" },
      description: {
        id: "name mengirim teks tersimpan, dengan markup sebutan; reset formulir mengembalikan nilai awal.",
        en: "name submits the stored string, mention markup and all; the form's reset puts the first value back.",
      },
      uses: ["MentionInput", "Field", "Button"],
      demo: (lang) => <InAForm lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "HandoverForm",
            withLabels(
              lang,
              [from(setup, "button", "Button"), from(setup, "field", "Field"), importLine(setup)],
              PEOPLE_CODE,
            ),
            [
              "<form",
              "  onSubmit={(event) => {",
              "    event.preventDefault();",
              '    console.log(new FormData(event.currentTarget).get("note"));',
              "  }}",
              ">",
              "  <Field.Root>",
              `    <Field.Label>${t.note}</Field.Label>`,
              `    <MentionInput.Root items={people} name="note" required${labelsProp(lang)} />`,
              `    <Field.Description>${t.noteHint}</Field.Description>`,
              "    <Field.Error />",
              "  </Field.Root>",
              `  <Button type="submit">${t.save}</Button>`,
              `  <Button type="reset" variant="ghost">${t.reset}</Button>`,
              "</form>",
            ],
          ),
        ];
      },
    },
    {
      id: "states",
      title: { id: "Status", en: "States" },
      description: {
        id: "disabled meredupkan dan tidak mengirim apa pun; readOnly tetap bisa dipilih dan disalin; Field yang tidak valid mewarnai kotaknya.",
        en: "disabled dims it and submits nothing; readOnly can still be selected and copied; an invalid Field tints the box.",
      },
      uses: ["MentionInput", "Field"],
      demo: (lang) => <States lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "States",
            withLabels(lang, [from(setup, "field", "Field"), importLine(setup)]),
            [
              `<MentionInput.Root disabled aria-label="${t.disabled}" defaultValue="${t.draft}"${labelsProp(lang)} />`,
              `<MentionInput.Root readOnly aria-label="${t.readOnly}" defaultValue="${t.draft}"${labelsProp(lang)} />`,
              "<Field.Root invalid>",
              `  <Field.Label>${t.invalid}</Field.Label>`,
              `  <MentionInput.Root${labelsProp(lang)} />`,
              `  <Field.Error match>${t.invalidHint}</Field.Error>`,
              "</Field.Root>",
            ],
          ),
        ];
      },
    },
  ],
  anatomy: {
    specimen: (lang) => <Specimen lang={lang} />,
  },
  parts: [
    {
      name: "Root",
      selector: ".demo-mention-specimen > .ow-mention-input",
      note: {
        id: "Memegang nilai dan daftar; size, className, dan style sampai ke sini.",
        en: "Holds the value and the list; size, className, and style land here.",
      },
    },
    {
      name: "Field",
      selector: ".ow-mention-input__field",
      note: {
        id: "Kotaknya, seperti Textarea: isian 6% dari warna teks, 9% saat hover, cincin fokus, dan getar saat tidak valid.",
        en: "The box, as Textarea draws it: a 6% tint of the text color, 9% on hover, the focus ring, and a shake when invalid.",
      },
      tokens: { "--ow-fg": "--ow-fg", "--ow-focus": "--_focus" },
    },
    {
      name: "Textarea",
      selector: ".ow-mention-input__textarea",
      note: {
        id: "textarea asli dengan teks transparan: kursor, seleksi, urungkan, dan ejaan tetap milik browser.",
        en: "A native textarea with clear text: the caret, selection, undo, and spelling stay the browser's.",
      },
      tokens: { "--ow-muted": "--_muted" },
    },
    {
      name: "Highlight",
      selector: ".ow-mention-input__highlight",
      note: {
        id: "Cermin di belakangnya menggambar teks dan chip, dan menentukan tinggi.",
        en: "The mirror behind it draws the text and the chips, and gives the height.",
      },
    },
    {
      name: "Footer",
      selector: ".ow-mention-input__footer",
      note: {
        id: "Baris untuk tombol aplikasi; Trigger mengetik pemicu, Submit mengirim.",
        en: "A row for the app's buttons; Trigger types a trigger, Submit sends.",
      },
    },
    {
      name: "Popup",
      selector: ".ow-mention-input__popup",
      note: {
        id: "Panel milik Select, ditempatkan di karakter pemicu.",
        en: "Select's panel, placed at the trigger character.",
      },
      tokens: { "--ow-raised-bg": "--_bg", "--ow-popup-shadow": "--_popup-shadow" },
    },
    {
      name: "Item",
      selector: ".ow-mention-input__item",
      note: {
        id: "Satu pilihan; Glide menyorot yang dipilih keyboard atau terdekat dengan penunjuk.",
        en: "One match; Glide lights the one the keyboard picked or the pointer is nearest.",
      },
      tokens: { "--ow-fg": "--_fg" },
    },
  ],
});

export default function MentionInputPage(props: ExamplePageProps) {
  return <ComponentPage definition={mentionInputDefinition} {...props} />;
}
