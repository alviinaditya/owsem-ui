"use client";

import {
  Button,
  Field,
  Form,
  Input,
  Numpad,
  type NumpadLabels,
  type NumpadSize,
} from "owsem-ui/base";
import { useState } from "react";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile, importPath } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";
import type { TokenSetup } from "@/lib/token-setup";

const TEXT = {
  id: {
    amount: "Nominal",
    cash: "Uang tunai",
    total: "Total belanja",
    change: "Kembalian",
    short: "Kurang",
    exact: "Uang pas",
    quick: "Nominal cepat",
    received: "Uang diterima",
    due: "Total yang harus dibayar Rp 50.000.",
    empty: "Masukkan uang yang diterima.",
    tooLittle: "Uang yang diterima kurang dari total.",
    pay: "Bayar",
    paid: "Dibayar:",
    float: "Modal awal",
    save: "Simpan",
    reset: "Atur ulang",
    saved: "Tersimpan:",
    pin: "PIN kasir",
    wrong: "PIN salah. Coba lagi.",
    right: "PIN benar.",
    weight: "Berat dalam kilogram",
    table: "Nomor meja",
    sm: "Kecil",
    md: "Sedang",
    lg: "Besar",
    disabled: "Nonaktif",
    readOnly: "Hanya baca",
    locale: "id-ID",
  },
  en: {
    amount: "Amount",
    cash: "Cash received",
    total: "Total due",
    change: "Change",
    short: "Still owed",
    exact: "Exact amount",
    quick: "Quick amounts",
    received: "Cash received",
    due: "The total due is Rp 50.000.",
    empty: "Enter the cash received.",
    tooLittle: "That is less than the total due.",
    pay: "Pay",
    paid: "Paid:",
    float: "Opening cash",
    save: "Save",
    reset: "Reset",
    saved: "Saved:",
    pin: "Cashier PIN",
    wrong: "Wrong PIN. Try again.",
    right: "PIN accepted.",
    weight: "Weight in kilograms",
    table: "Table number",
    sm: "Small",
    md: "Medium",
    lg: "Large",
    disabled: "Disabled",
    readOnly: "Read-only",
    locale: "en-US",
  },
} satisfies Record<Lang, Record<string, string>>;

const SIZES: readonly NumpadSize[] = ["sm", "md", "lg"];
const TOTAL = 87_500;
const QUICK = [50_000, 100_000] as const;
const DUE = 50_000;
// The keys' English names are built in; Indonesian ones are passed to Root.
const LABELS: Record<Lang, NumpadLabels | undefined> = {
  id: {
    clear: "Hapus semua",
    backspace: "Hapus",
    decimal: "Koma desimal",
    count: (count, max) => `${count} dari ${max} angka`,
  },
  en: undefined,
};
// Rupiah is written the Indonesian way in either language.
const FORMAT: Intl.NumberFormatOptions = {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
};
const RUPIAH = new Intl.NumberFormat("id-ID", FORMAT);
const KILOGRAMS: Intl.NumberFormatOptions = { style: "unit", unit: "kilogram" };

function Default({ lang }: { lang: Lang }) {
  const [value, setValue] = useState("");
  return (
    <Numpad.Root
      className="demo-numpad"
      aria-label={TEXT[lang].amount}
      labels={LABELS[lang]}
      locale={TEXT[lang].locale}
      value={value}
      onValueChange={setValue}
    >
      <Numpad.Display />
      <Numpad.Keys />
    </Numpad.Root>
  );
}

function Cash({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [cash, setCash] = useState("");
  const change = Number(cash) - TOTAL;
  return (
    <div className="demo-numpad">
      <div className="demo-numpad-row">
        <span>{t.total}</span>
        <strong>{RUPIAH.format(TOTAL)}</strong>
      </div>
      <Numpad.Root
        aria-label={t.cash}
        labels={LABELS[lang]}
        locale="id-ID"
        maxLength={12}
        value={cash}
        onValueChange={setCash}
      >
        <Numpad.Display format={FORMAT} />
        <Numpad.Keys style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
          <Numpad.Key value="1" />
          <Numpad.Key value="2" />
          <Numpad.Key value="3" />
          <Numpad.Backspace variant="outline" style={{ gridArea: "1 / 4 / 3 / 5" }} />
          <Numpad.Key value="4" />
          <Numpad.Key value="5" />
          <Numpad.Key value="6" />
          <Numpad.Key value="7" />
          <Numpad.Key value="8" />
          <Numpad.Key value="9" />
          <Numpad.Clear variant="outline" style={{ gridArea: "3 / 4 / 5 / 5" }} />
          <Numpad.Key value="00" />
          <Numpad.Key value="0" />
          <Numpad.Key value="000" />
        </Numpad.Keys>
      </Numpad.Root>
      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset would add a legend and a box */}
      <div className="demo-numpad-quick" role="group" aria-label={t.quick}>
        <Button variant="outline" onClick={() => setCash(String(TOTAL))}>
          {t.exact}
        </Button>
        {QUICK.map((amount) => (
          <Button key={amount} variant="outline" onClick={() => setCash(String(amount))}>
            {amount.toLocaleString("id-ID")}
          </Button>
        ))}
      </div>
      <div className="demo-numpad-row" aria-live="polite">
        <span>{change < 0 ? t.short : t.change}</span>
        <strong>{RUPIAH.format(Math.abs(change))}</strong>
      </div>
    </div>
  );
}

function Pin({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [pin, setPin] = useState("");
  const [result, setResult] = useState<"right" | "wrong" | null>(null);
  return (
    <div className="demo-numpad">
      <Numpad.Root
        aria-label={t.pin}
        labels={LABELS[lang]}
        allowLeadingZeros
        maxLength={6}
        invalid={result === "wrong"}
        value={pin}
        onValueChange={(next) => {
          setPin(next);
          setResult(null);
        }}
        onValueComplete={(entered) => {
          if (entered === "123456") {
            setResult("right");
          } else {
            setResult("wrong");
            setPin("");
          }
        }}
      >
        <Numpad.Display mask />
        <Numpad.Keys />
      </Numpad.Root>
      <p className="demo-numpad-result" data-result={result ?? undefined} aria-live="polite">
        {result ? t[result] : null}
      </p>
    </div>
  );
}

function Quantity({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [weight, setWeight] = useState("1.5");
  return (
    <Numpad.Root
      className="demo-numpad"
      aria-label={t.weight}
      labels={LABELS[lang]}
      locale={t.locale}
      maxLength={5}
      value={weight}
      onValueChange={setWeight}
    >
      <Numpad.Display format={KILOGRAMS} />
      <Numpad.Keys>
        <Numpad.Key value="1" />
        <Numpad.Key value="2" />
        <Numpad.Key value="3" />
        <Numpad.Key value="4" />
        <Numpad.Key value="5" />
        <Numpad.Key value="6" />
        <Numpad.Key value="7" />
        <Numpad.Key value="8" />
        <Numpad.Key value="9" />
        <Numpad.Decimal />
        <Numpad.Key value="0" />
        <Numpad.Backspace />
      </Numpad.Keys>
    </Numpad.Root>
  );
}

function WithInput({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [table, setTable] = useState("");
  return (
    <div className="demo-numpad">
      <Input
        aria-label={t.table}
        placeholder={t.table}
        // The keypad below stands in for the on-screen keyboard.
        inputMode="none"
        value={table}
        onValueChange={(next) => setTable(next.replace(/\D/g, "").slice(0, 3))}
      />
      <Numpad.Root
        aria-label={t.table}
        labels={LABELS[lang]}
        maxLength={3}
        value={table}
        onValueChange={setTable}
      />
    </div>
  );
}

function InField({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [paid, setPaid] = useState("");
  return (
    <Form className="demo-numpad" onFormSubmit={(values) => setPaid(String(values.cash))}>
      <Field.Root
        name="cash"
        validate={(value) => (value && Number(value) < DUE ? t.tooLittle : null)}
      >
        <Field.Label>{t.received}</Field.Label>
        <Numpad.Root labels={LABELS[lang]} locale="id-ID" maxLength={12} required>
          <Numpad.Display format={FORMAT} />
          <Numpad.Keys />
        </Numpad.Root>
        <Field.Description>{t.due}</Field.Description>
        <Field.Error match="valueMissing">{t.empty}</Field.Error>
        <Field.Error match="customError" />
      </Field.Root>
      <Button type="submit">{t.pay}</Button>
      <output className="demo-numpad-result">
        {paid ? `${t.paid} ${RUPIAH.format(Number(paid))}` : ""}
      </output>
    </Form>
  );
}

function InForm({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [saved, setSaved] = useState("");
  return (
    <Form
      className="demo-numpad"
      onFormSubmit={(values) => setSaved(String(values.float))}
      onReset={() => setSaved("")}
    >
      <Field.Root name="float">
        <Field.Label>{t.float}</Field.Label>
        <Numpad.Root labels={LABELS[lang]} locale="id-ID" maxLength={12}>
          <Numpad.Display format={FORMAT} />
          <Numpad.Keys />
        </Numpad.Root>
      </Field.Root>
      <div className="demo-numpad-actions">
        <Button type="reset" variant="outline">
          {t.reset}
        </Button>
        <Button type="submit">{t.save}</Button>
      </div>
      <output className="demo-numpad-result">
        {saved ? `${t.saved} ${RUPIAH.format(Number(saved))}` : ""}
      </output>
    </Form>
  );
}

function Sizes({ lang }: { lang: Lang }) {
  return (
    <div className="demo-numpad-set">
      {SIZES.map((size) => (
        <Numpad.Root
          key={size}
          className="demo-numpad"
          size={size}
          aria-label={TEXT[lang][size]}
          labels={LABELS[lang]}
        />
      ))}
    </div>
  );
}

function States({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-numpad-set">
      <Numpad.Root
        className="demo-numpad"
        aria-label={t.disabled}
        labels={LABELS[lang]}
        disabled
        defaultValue="125"
      >
        <Numpad.Display />
        <Numpad.Keys />
      </Numpad.Root>
      <Numpad.Root
        className="demo-numpad"
        aria-label={t.readOnly}
        labels={LABELS[lang]}
        readOnly
        defaultValue="125"
      >
        <Numpad.Display />
        <Numpad.Keys />
      </Numpad.Root>
    </div>
  );
}

const EXPORTS = { button: "Button", field: "Field", form: "Form", input: "Input" } as const;

const imp = (setup: TokenSetup, ...others: (keyof typeof EXPORTS)[]) => [
  ...others.map((name) => `import { ${EXPORTS[name]} } from "${importPath(setup, name)}";`),
  `import { Numpad } from "${importPath(setup, "numpad")}";`,
];

/** The Root's labels as a sample writes them; English needs none. */
const labelProp = (lang: Lang, names: string): string[] =>
  lang === "id" ? [`  labels={{ ${names} }}`] : [];
const KEY_NAMES = 'clear: "Hapus semua", backspace: "Hapus"';

const STATE = 'import { useState } from "react";';
const CASH_FORMAT =
  'const format = { style: "currency", currency: "IDR", maximumFractionDigits: 0 } as const;';

const digits = (indent: string) =>
  ["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => `${indent}<Numpad.Key value="${d}" />`);

export const numpadDefinition = defineComponent({
  item: "numpad",
  imports: ["Numpad"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Display di atas dua belas tombol bawaan. Ketuk tombol, atau fokuskan satu tombol lalu ketik dengan keyboard fisik.",
        en: "A Display over the twelve default keys. Tap them, or focus one and type on a physical keyboard.",
      },
      uses: ["Numpad"],
      demo: (lang) => <Default lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "Amount",
            [STATE, ...imp(setup)],
            [
              "<Numpad.Root",
              `  aria-label="${t.amount}"`,
              ...labelProp(lang, KEY_NAMES),
              `  locale="${t.locale}"`,
              "  value={value}",
              "  onValueChange={setValue}",
              ">",
              "  <Numpad.Display />",
              "  <Numpad.Keys />",
              "</Numpad.Root>",
            ],
            ['  const [value, setValue] = useState("");'],
          ),
        ];
      },
    },
    {
      id: "cash",
      title: { id: "Tunai", en: "Cash" },
      description: {
        id: "Nominal Rupiah dengan empat kolom, tombol 00 dan 000, serta tombol nominal cepat di luar Numpad yang mengisi value. Kembaliannya dihitung dari Number(value).",
        en: "A Rupiah amount in four columns with 00 and 000, and quick-amount buttons outside the Numpad that set the value. The change due comes from Number(value).",
      },
      uses: ["Numpad", "Button"],
      demo: (lang) => <Cash lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "CashPayment",
            [STATE, ...imp(setup, "button")],
            [
              `<p>${t.total}: {rupiah.format(total)}</p>`,
              "<Numpad.Root",
              `  aria-label="${t.cash}"`,
              ...labelProp(lang, KEY_NAMES),
              '  locale="id-ID"',
              "  maxLength={12}",
              "  value={cash}",
              "  onValueChange={setCash}",
              ">",
              "  <Numpad.Display format={format} />",
              '  <Numpad.Keys style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>',
              ...digits("    ").slice(0, 3),
              '    <Numpad.Backspace variant="outline" style={{ gridArea: "1 / 4 / 3 / 5" }} />',
              ...digits("    ").slice(3),
              '    <Numpad.Clear variant="outline" style={{ gridArea: "3 / 4 / 5 / 5" }} />',
              '    <Numpad.Key value="00" />',
              '    <Numpad.Key value="0" />',
              '    <Numpad.Key value="000" />',
              "  </Numpad.Keys>",
              "</Numpad.Root>",
              `<Button variant="outline" onClick={() => setCash(String(total))}>`,
              `  ${t.exact}`,
              "</Button>",
              ...QUICK.flatMap((amount) => [
                `<Button variant="outline" onClick={() => setCash("${amount}")}>`,
                `  ${amount.toLocaleString("id-ID")}`,
                "</Button>",
              ]),
              '<p aria-live="polite">',
              `  {change < 0 ? "${t.short}" : "${t.change}"}: {rupiah.format(Math.abs(change))}`,
              "</p>",
            ],
            ['  const [cash, setCash] = useState("");', "  const change = Number(cash) - total;"],
            [
              `const total = ${TOTAL};`,
              CASH_FORMAT,
              'const rupiah = new Intl.NumberFormat("id-ID", format);',
            ],
          ),
        ];
      },
    },
    {
      id: "pin",
      title: { id: "PIN", en: "PIN" },
      description: {
        id: "PIN 6 angka yang disamarkan, diperiksa oleh onValueComplete. PIN yang benar adalah 123456; PIN salah mengosongkan value dan menggetarkan display.",
        en: "A masked 6-digit PIN, checked by onValueComplete. The right PIN is 123456; a wrong one empties the value and shakes the display.",
      },
      uses: ["Numpad"],
      demo: (lang) => <Pin lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "CashierPin",
            [STATE, ...imp(setup)],
            [
              "<Numpad.Root",
              `  aria-label="${t.pin}"`,
              ...labelProp(
                lang,
                `${KEY_NAMES}, count: (count, max) => \`\${count} dari \${max} angka\``,
              ),
              "  allowLeadingZeros",
              "  maxLength={6}",
              "  invalid={wrong}",
              "  value={pin}",
              "  onValueChange={(next) => {",
              "    setPin(next);",
              "    setWrong(false);",
              "  }}",
              "  onValueComplete={(entered) => {",
              '    if (entered === "123456") return;',
              "    setWrong(true);",
              '    setPin("");',
              "  }}",
              ">",
              "  <Numpad.Display mask />",
              "  <Numpad.Keys />",
              "</Numpad.Root>",
              `<p aria-live="polite">{wrong ? "${t.wrong}" : null}</p>`,
            ],
            [
              '  const [pin, setPin] = useState("");',
              "  const [wrong, setWrong] = useState(false);",
            ],
          ),
        ];
      },
    },
    {
      id: "quantity",
      title: { id: "Jumlah", en: "Quantity" },
      description: {
        id: "Jumlah desimal. Numpad.Decimal menulis pemisah sesuai locale, value tetap memakai titik, dan format menambahkan satuannya.",
        en: "A decimal quantity. Numpad.Decimal writes the locale's separator, the value keeps a point, and the format adds the unit.",
      },
      uses: ["Numpad"],
      demo: (lang) => <Quantity lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "Weight",
            [STATE, ...imp(setup)],
            [
              "<Numpad.Root",
              `  aria-label="${t.weight}"`,
              ...labelProp(lang, 'backspace: "Hapus", decimal: "Koma desimal"'),
              `  locale="${t.locale}"`,
              "  maxLength={5}",
              "  value={weight}",
              "  onValueChange={setWeight}",
              ">",
              '  <Numpad.Display format={{ style: "unit", unit: "kilogram" }} />',
              "  <Numpad.Keys>",
              ...digits("    "),
              "    <Numpad.Decimal />",
              '    <Numpad.Key value="0" />',
              "    <Numpad.Backspace />",
              "  </Numpad.Keys>",
              "</Numpad.Root>",
            ],
            ['  const [weight, setWeight] = useState("1.5");'],
          ),
        ];
      },
    },
    {
      id: "with-input",
      title: { id: "Dengan Input", en: "With an Input" },
      description: {
        id: 'Numpad tanpa Display mengisi Input lewat value yang sama. inputMode="none" menahan keyboard layar pada tablet.',
        en: 'A Numpad without a Display fills an Input through the same value. inputMode="none" keeps a tablet\'s on-screen keyboard away.',
      },
      uses: ["Numpad", "Input"],
      demo: (lang) => <WithInput lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "TableNumber",
            [STATE, ...imp(setup, "input")],
            [
              "<Input",
              `  aria-label="${t.table}"`,
              '  inputMode="none"',
              "  value={table}",
              '  onValueChange={(next) => setTable(next.replace(/\\D/g, "").slice(0, 3))}',
              "/>",
              "<Numpad.Root",
              `  aria-label="${t.table}"`,
              ...labelProp(lang, KEY_NAMES),
              "  maxLength={3}",
              "  value={table}",
              "  onValueChange={setTable}",
              "/>",
            ],
            ['  const [table, setTable] = useState("");'],
          ),
        ];
      },
    },
    {
      id: "field",
      title: { id: "Di Field", en: "In a Field" },
      description: {
        id: "Field memberi Numpad nama, keterangan, dan error. required menahan form yang kosong, dan validate menolak uang di bawah Rp 50.000.",
        en: "A Field gives the Numpad its name, description, and error. required holds back an empty form, and validate turns down less than Rp 50.000.",
      },
      uses: ["Numpad", "Field", "Form", "Button"],
      demo: (lang) => <InField lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "Payment",
            imp(setup, "button", "field", "form"),
            [
              "<Form onFormSubmit={(values) => console.log(values.cash)}>",
              "  <Field.Root",
              '    name="cash"',
              `    validate={(value) => (value && Number(value) < ${DUE} ? "${t.tooLittle}" : null)}`,
              "  >",
              `    <Field.Label>${t.received}</Field.Label>`,
              ...(lang === "id"
                ? [
                    "    <Numpad.Root",
                    `      labels={{ ${KEY_NAMES} }}`,
                    '      locale="id-ID"',
                    "      maxLength={12}",
                    "      required",
                    "    >",
                  ]
                : ['    <Numpad.Root locale="id-ID" maxLength={12} required>']),
              "      <Numpad.Display format={format} />",
              "      <Numpad.Keys />",
              "    </Numpad.Root>",
              `    <Field.Description>${t.due}</Field.Description>`,
              `    <Field.Error match="valueMissing">${t.empty}</Field.Error>`,
              '    <Field.Error match="customError" />',
              "  </Field.Root>",
              `  <Button type="submit">${t.pay}</Button>`,
              "</Form>",
            ],
            [],
            [CASH_FORMAT],
          ),
        ];
      },
    },
    {
      id: "form",
      title: { id: "Di form", en: "In a form" },
      description: {
        id: "name pada Field mengirim digitnya. Tombol reset mengembalikan Numpad ke defaultValue, di sini kosong, dan onValueChange dipanggil dengan reason reset.",
        en: "The Field's name submits the digits. A reset button puts the Numpad back to its defaultValue, empty here, and calls onValueChange with the reason reset.",
      },
      uses: ["Numpad", "Field", "Form", "Button"],
      demo: (lang) => <InForm lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "OpeningCash",
            imp(setup, "button", "field", "form"),
            [
              "<Form onFormSubmit={(values) => console.log(values.float)}>",
              '  <Field.Root name="float">',
              `    <Field.Label>${t.float}</Field.Label>`,
              ...(lang === "id"
                ? [
                    "    <Numpad.Root",
                    `      labels={{ ${KEY_NAMES} }}`,
                    '      locale="id-ID"',
                    "      maxLength={12}",
                    "    >",
                  ]
                : ['    <Numpad.Root locale="id-ID" maxLength={12}>']),
              "      <Numpad.Display format={format} />",
              "      <Numpad.Keys />",
              "    </Numpad.Root>",
              "  </Field.Root>",
              '  <Button type="reset" variant="outline">',
              `    ${t.reset}`,
              "  </Button>",
              `  <Button type="submit">${t.save}</Button>`,
              "</Form>",
            ],
            [],
            [CASH_FORMAT],
          ),
        ];
      },
    },
    {
      id: "sizes",
      title: { id: "Ukuran", en: "Sizes" },
      description: {
        id: "Tombol setinggi 48, 56, atau 64px. Root tanpa children menggambar tombol bawaan.",
        en: "Keys 48, 56, or 64px tall. Root with no children draws the default keys.",
      },
      uses: ["Numpad"],
      demo: (lang) => <Sizes lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "Sizes",
          imp(setup),
          SIZES.map((size) => `<Numpad.Root size="${size}" aria-label="${TEXT[lang][size]}" />`),
        ),
      ],
    },
    {
      id: "states",
      title: { id: "Status", en: "States" },
      description: {
        id: "disabled meredupkan display dan tombol. readOnly mempertahankan tampilannya: tombol masih bisa difokuskan, tetapi tidak mengubah apa pun.",
        en: "disabled dims the display and keys. readOnly keeps their look: the keys still take focus, but change nothing.",
      },
      uses: ["Numpad"],
      demo: (lang) => <States lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile("States", imp(setup), [
            `<Numpad.Root aria-label="${t.disabled}" disabled defaultValue="125" />`,
            `<Numpad.Root aria-label="${t.readOnly}" readOnly defaultValue="125" />`,
          ]),
        ];
      },
    },
  ],
  anatomy: {
    specimen: (lang) => (
      <div className="demo-numpad-specimen">
        <Numpad.Root
          aria-label={TEXT[lang].amount}
          locale={TEXT[lang].locale}
          defaultValue="12"
          maxLength={6}
        >
          <Numpad.Display />
          <Numpad.Keys>
            <Numpad.Key value="1" />
            <Numpad.Key value="2" />
            <Numpad.Key value="3" />
            <Numpad.Clear />
            <Numpad.Decimal />
            <Numpad.Backspace />
          </Numpad.Keys>
        </Numpad.Root>
      </div>
    ),
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-numpad",
      note: {
        id: "Div dengan role group yang menyimpan value, menerima keyboard fisik, dan membawa input tersembunyi untuk form dan Field. size-nya menentukan font dan tinggi tombol.",
        en: "A div with the group role that holds the value, takes a physical keyboard, and carries a hidden input for a form and a Field. Its size sets the font and the keys' height.",
      },
    },
    {
      name: "Display",
      selector: ".ow-numpad__display",
      size: true,
      note: {
        id: "Sebuah output: angka besar tabular di tepi akhir, sesuai locale, atau titik-titik bila mask.",
        en: "An output: the value in large tabular digits at the end edge, written for the locale, or dots when masked.",
      },
    },
    {
      name: "Keys",
      selector: ".ow-numpad__keys",
      note: {
        id: "Grid tiga kolom dengan satu tab stop. Selalu dari kiri ke kanan.",
        en: "A grid of three columns with one tab stop. It always reads left to right.",
      },
    },
    {
      name: "Key",
      selector: '.ow-numpad__key[data-key="1"]',
      size: true,
      note: {
        id: "Button secondary yang mengetik value-nya.",
        en: "A secondary Button that types its value.",
      },
    },
    {
      name: "Clear",
      selector: '.ow-numpad__key[data-key="clear"]',
      size: true,
      note: {
        id: "Button ghost berwarna redup yang mengosongkan value.",
        en: "A ghost Button in the muted color that empties the value.",
      },
    },
    {
      name: "Decimal",
      selector: '.ow-numpad__key[data-key="decimal"]',
      size: true,
      note: {
        id: "Pemisah desimal sesuai locale.",
        en: "The locale's decimal separator.",
      },
    },
    {
      name: "Backspace",
      selector: '.ow-numpad__key[data-key="backspace"]',
      size: true,
      note: {
        id: "Button ghost yang menghapus angka terakhir.",
        en: "A ghost Button that deletes the last digit.",
      },
    },
  ],
});

export default function NumpadPage(props: ExamplePageProps) {
  return <ComponentPage definition={numpadDefinition} {...props} />;
}
