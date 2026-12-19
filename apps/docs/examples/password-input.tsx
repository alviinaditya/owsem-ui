"use client";

import { Field } from "owsem-ui/base";
import {
  meetsPasswordRules,
  PasswordInput,
  type PasswordInputSize,
  PasswordRequirements,
  PasswordStrength,
  type PasswordStrengthScore,
  passwordRules,
} from "owsem-ui/owsem";
import { useMemo, useState } from "react";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile, importPath } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";
import { isDefaultSetup, type TokenSetup } from "@/lib/token-setup";

const TEXT = {
  id: {
    password: "Kata sandi",
    newPassword: "Kata sandi baru",
    show: "Tampilkan kata sandi",
    strength: "Kekuatan sandi",
    veryWeak: "Sangat lemah",
    weak: "Lemah",
    fair: "Cukup",
    good: "Baik",
    strong: "Kuat",
    hint: "Minimal 12 karakter. Kalimat pendek mudah diingat dan sulit ditebak.",
    sm: "Kecil",
    md: "Sedang",
    lg: "Besar",
    disabledLabel: "Kata sandi lama (nonaktif)",
    wrong: "Kata sandinya salah.",
    requirements: "Syarat kata sandi",
    met: "terpenuhi",
    unmet: "belum terpenuhi",
    minLength: "Minimal 8 karakter",
    uppercase: "Mengandung huruf besar",
    lowercase: "Mengandung huruf kecil",
    number: "Minimal 1 angka",
    symbol: "Minimal 1 simbol",
  },
  en: {
    password: "Password",
    newPassword: "New password",
    show: "Show password",
    strength: "Password strength",
    veryWeak: "Very weak",
    weak: "Weak",
    fair: "Fair",
    good: "Good",
    strong: "Strong",
    hint: "At least 12 characters. A short sentence is easy to remember and hard to guess.",
    sm: "Small",
    md: "Medium",
    lg: "Large",
    disabledLabel: "Old password (disabled)",
    wrong: "That password is wrong.",
    requirements: "Password requirements",
    met: "met",
    unmet: "not met",
    minLength: "At least 8 characters",
    uppercase: "Contains an uppercase letter",
    lowercase: "Contains a lowercase letter",
    number: "At least 1 number",
    symbol: "At least 1 symbol",
  },
} satisfies Record<Lang, Record<string, string>>;

const SIZES: readonly PasswordInputSize[] = ["sm", "md", "lg"];

const owsemImport = (setup: TokenSetup, names: string) =>
  `import { ${names} } from "${
    isDefaultSetup(setup) ? "owsem-ui/owsem" : "@/components/owsem/password-input"
  }";`;

/**
 * A stand-in scorer for the demo only: length and kinds of characters. Use a real one (zxcvbn, or
 * the one your server checks with) in an app.
 */
function score(password: string): PasswordStrengthScore | null {
  if (password === "") return null;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z\d]/].filter((kind) => kind.test(password));
  const points = Math.min(password.length, 16) / 4 + kinds.length - 2;
  return Math.max(0, Math.min(4, Math.floor(points))) as PasswordStrengthScore;
}

function Default({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-input">
      <PasswordInput
        aria-label={t.password}
        autoComplete="current-password"
        defaultValue="correct horse"
        labels={{ show: t.show }}
      />
    </div>
  );
}

function Strength({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [value, setValue] = useState("");
  return (
    <div className="demo-field">
      <Field.Root>
        <Field.Label>{t.newPassword}</Field.Label>
        <PasswordInput
          autoComplete="new-password"
          value={value}
          onValueChange={setValue}
          labels={{ show: t.show }}
        />
        <PasswordStrength
          strength={score(value)}
          labels={{
            name: t.strength,
            veryWeak: t.veryWeak,
            weak: t.weak,
            fair: t.fair,
            good: t.good,
            strong: t.strong,
          }}
        />
        <Field.Description>{t.hint}</Field.Description>
      </Field.Root>
    </div>
  );
}

const rulesFor = (lang: Lang) => {
  const t = TEXT[lang];
  return passwordRules({
    labels: {
      minLength: t.minLength,
      uppercase: t.uppercase,
      lowercase: t.lowercase,
      number: t.number,
      symbol: t.symbol,
    },
  });
};

function Requirements({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const rules = useMemo(() => rulesFor(lang), [lang]);
  const [value, setValue] = useState("");
  // Unmet rules turn critical once the person leaves the field, not while they type.
  const [left, setLeft] = useState(false);
  const met = rules.filter((rule) => rule.test(value)).length;
  return (
    <div className="demo-field">
      <Field.Root invalid={left && value !== "" && !meetsPasswordRules(value, rules)}>
        <Field.Label>{t.newPassword}</Field.Label>
        <PasswordInput
          autoComplete="new-password"
          value={value}
          onValueChange={setValue}
          onBlur={() => setLeft(true)}
          labels={{ show: t.show }}
        />
        <PasswordStrength
          strength={value ? (Math.max(0, met - 1) as PasswordStrengthScore) : null}
          labels={{
            name: t.strength,
            veryWeak: t.veryWeak,
            weak: t.weak,
            fair: t.fair,
            good: t.good,
            strong: t.strong,
          }}
        />
        <PasswordRequirements
          value={value}
          requirements={rules}
          invalid={left}
          labels={{ name: t.requirements, met: t.met, unmet: t.unmet }}
        />
      </Field.Root>
    </div>
  );
}

function Levels({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const labels = {
    name: t.strength,
    veryWeak: t.veryWeak,
    weak: t.weak,
    fair: t.fair,
    good: t.good,
    strong: t.strong,
  };
  return (
    <div className="demo-input demo-col">
      {([0, 1, 2, 3, 4] as const).map((level) => (
        <PasswordStrength key={level} strength={level} labels={labels} />
      ))}
    </div>
  );
}

function Sizes({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-input demo-col">
      {SIZES.map((size) => (
        <PasswordInput
          key={size}
          size={size}
          aria-label={t[size]}
          defaultValue="hunter2"
          labels={{ show: t.show }}
        />
      ))}
    </div>
  );
}

function States({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-field demo-col">
      <Field.Root invalid>
        <Field.Label>{t.password}</Field.Label>
        <PasswordInput defaultValue="hunter2" labels={{ show: t.show }} />
        <Field.Error match>{t.wrong}</Field.Error>
      </Field.Root>
      <Field.Root disabled>
        <Field.Label>{t.disabledLabel}</Field.Label>
        <PasswordInput defaultValue="hunter2" labels={{ show: t.show }} />
      </Field.Root>
    </div>
  );
}

export const passwordInputDefinition = defineComponent({
  item: "password-input",
  imports: [
    "PasswordInput",
    "PasswordStrength",
    "PasswordRequirements",
    "passwordRules",
    "meetsPasswordRules",
  ],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Tombol di ujungnya menampilkan dan menyembunyikan sandi tanpa memindahkan fokus atau kursor.",
        en: "The button at its end shows and hides the password without moving the focus or the caret.",
      },
      uses: ["PasswordInput"],
      demo: (lang) => <Default lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "SignInPassword",
          [owsemImport(setup, "PasswordInput")],
          [
            "<PasswordInput",
            `  aria-label="${TEXT[lang].password}"`,
            '  autoComplete="current-password"',
            `  labels={{ show: "${TEXT[lang].show}" }}`,
            "/>",
          ],
        ),
      ],
    },
    {
      id: "strength",
      title: { id: "Kekuatan", en: "Strength" },
      description: {
        id: "PasswordStrength menampilkan level dari penilai Anda sendiri, 0 sampai 4, dengan warna dan kata.",
        en: "PasswordStrength shows the level from your own scorer, 0 to 4, in a color and a word.",
      },
      uses: ["PasswordInput", "PasswordStrength", "Field"],
      demo: (lang) => <Strength lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "NewPassword",
            [
              'import { useState } from "react";',
              `import { Field } from "${importPath(setup, "field")}";`,
              owsemImport(setup, "PasswordInput, PasswordStrength, type PasswordStrengthScore"),
            ],
            [
              "<Field.Root>",
              `  <Field.Label>${t.newPassword}</Field.Label>`,
              "  <PasswordInput",
              '    autoComplete="new-password"',
              "    value={value}",
              "    onValueChange={setValue}",
              `    labels={{ show: "${t.show}" }}`,
              "  />",
              "  <PasswordStrength",
              "    strength={score(value)}",
              `    labels={{ name: "${t.strength}", veryWeak: "${t.veryWeak}", weak: "${t.weak}", fair: "${t.fair}", good: "${t.good}", strong: "${t.strong}" }}`,
              "  />",
              `  <Field.Description>${t.hint}</Field.Description>`,
              "</Field.Root>",
            ],
            ['  const [value, setValue] = useState("");'],
            [
              "// A stand-in scorer, 0 to 4 or null while empty. Use a real one (zxcvbn, or the",
              "// one your server checks with) in an app.",
              "function score(password: string): PasswordStrengthScore | null {",
              '  if (password === "") return null;',
              "  const kinds = [/[a-z]/, /[A-Z]/, /\\d/, /[^a-zA-Z\\d]/].filter((kind) => kind.test(password));",
              "  const points = Math.min(password.length, 16) / 4 + kinds.length - 2;",
              "  return Math.max(0, Math.min(4, Math.floor(points))) as PasswordStrengthScore;",
              "}",
            ],
          ),
        ];
      },
    },
    {
      id: "requirements",
      title: { id: "Syarat", en: "Requirements" },
      description: {
        id: "PasswordRequirements mencentang setiap syarat yang terpenuhi; passwordRules memberi lima syarat umum, dan yang belum terpenuhi menjadi critical setelah kolom ditinggalkan.",
        en: "PasswordRequirements checks off each rule as it is met; passwordRules gives the five common ones, and those still unmet turn critical once the field is left.",
      },
      uses: ["PasswordInput", "PasswordRequirements", "PasswordStrength", "Field"],
      demo: (lang) => <Requirements lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "NewPassword",
            [
              'import { useState } from "react";',
              `import { Field } from "${importPath(setup, "field")}";`,
              owsemImport(
                setup,
                "meetsPasswordRules, PasswordInput, PasswordRequirements, PasswordStrength, type PasswordStrengthScore, passwordRules",
              ),
              "",
              "const rules = passwordRules({",
              "  labels: {",
              `    minLength: "${t.minLength}",`,
              `    uppercase: "${t.uppercase}",`,
              `    lowercase: "${t.lowercase}",`,
              `    number: "${t.number}",`,
              `    symbol: "${t.symbol}",`,
              "  },",
              "});",
            ],
            [
              '<Field.Root invalid={left && value !== "" && !meetsPasswordRules(value, rules)}>',
              `  <Field.Label>${t.newPassword}</Field.Label>`,
              "  <PasswordInput",
              '    autoComplete="new-password"',
              "    value={value}",
              "    onValueChange={setValue}",
              "    onBlur={() => setLeft(true)}",
              `    labels={{ show: "${t.show}" }}`,
              "  />",
              "  <PasswordStrength",
              "    strength={value ? (Math.max(0, met - 1) as PasswordStrengthScore) : null}",
              `    labels={{ name: "${t.strength}", veryWeak: "${t.veryWeak}", weak: "${t.weak}", fair: "${t.fair}", good: "${t.good}", strong: "${t.strong}" }}`,
              "  />",
              "  <PasswordRequirements",
              "    value={value}",
              "    requirements={rules}",
              "    invalid={left}",
              `    labels={{ name: "${t.requirements}", met: "${t.met}", unmet: "${t.unmet}" }}`,
              "  />",
              "</Field.Root>",
            ],
            [
              '  const [value, setValue] = useState("");',
              "  const [left, setLeft] = useState(false);",
              "  const met = rules.filter((rule) => rule.test(value)).length;",
            ],
          ),
        ];
      },
    },
    {
      id: "levels",
      title: { id: "Level", en: "Levels" },
      description: {
        id: "Sangat lemah dan lemah berwarna critical, cukup warning, baik dan kuat good; setiap level mengisi seperlima.",
        en: "Very weak and weak are critical, fair is warning, good and strong are good; each level fills a fifth.",
      },
      uses: ["PasswordStrength"],
      demo: (lang) => <Levels lang={lang} />,
      code: (setup) => [
        exampleFile(
          "Levels",
          [owsemImport(setup, "PasswordStrength")],
          [
            '<PasswordStrength strength="very-weak" />',
            "<PasswordStrength strength={1} />",
            '<PasswordStrength strength="fair" />',
            "<PasswordStrength strength={3} />",
            '<PasswordStrength strength="strong" />',
          ],
        ),
      ],
    },
    {
      id: "sizes",
      title: { id: "Ukuran", en: "Sizes" },
      description: {
        id: "sm, md, dan lg setinggi Input; tombolnya persegi 4px dari tepi kolom.",
        en: "sm, md, and lg are as tall as an Input; the button is a square 4px in from the field's edge.",
      },
      uses: ["PasswordInput"],
      demo: (lang) => <Sizes lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "Sizes",
          [owsemImport(setup, "PasswordInput")],
          SIZES.map((size) => `<PasswordInput size="${size}" aria-label="${TEXT[lang][size]}" />`),
        ),
      ],
    },
    {
      id: "states",
      title: { id: "Status", en: "States" },
      description: {
        id: "Di dalam Field yang invalid ia berwarna critical dan bergetar sekali; disabled ikut menonaktifkan tombolnya.",
        en: "In an invalid Field it turns critical and shakes once; disabled disables its button too.",
      },
      uses: ["PasswordInput", "Field"],
      demo: (lang) => <States lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "PasswordStates",
            [
              `import { Field } from "${importPath(setup, "field")}";`,
              owsemImport(setup, "PasswordInput"),
            ],
            [
              "<Field.Root invalid>",
              `  <Field.Label>${t.password}</Field.Label>`,
              "  <PasswordInput />",
              `  <Field.Error match>${t.wrong}</Field.Error>`,
              "</Field.Root>",
              "<Field.Root disabled>",
              `  <Field.Label>${t.disabledLabel}</Field.Label>`,
              "  <PasswordInput />",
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
        <PasswordInput
          aria-label={TEXT[lang].password}
          defaultValue="hunter2"
          labels={{ show: TEXT[lang].show }}
        />
      </div>
    ),
  },
  // Inspect finds each part inside the first one, so the root (an ancestor of the input) leads.
  parts: [
    {
      name: "Root",
      selector: ".ow-password-input",
      note: {
        id: "Span tanpa tampilan yang mengisi induknya: ia hanya menempatkan Toggle di atas ujung Input dan mengukur kolomnya seperti Input.",
        en: "A span with no look that fills its parent: it only places the Toggle over the Input's end and measures the field as Input does.",
      },
    },
    {
      name: "Input",
      selector: ".ow-password-input__input",
      note: {
        id: "Sebuah Input bertipe password, atau text saat ditampilkan; teksnya berhenti sebelum Toggle. ref, className, style, dan props native sampai ke sini.",
        en: "An Input of type password, or text while shown; its text stops before the Toggle. ref, className, style, and native props land here.",
      },
      tokens: {
        "--ow-fg": "--_fg",
        "--ow-muted": "--_muted",
        "--ow-focus": "--_focus",
        "--ow-radius": "--_radius",
      },
    },
    {
      name: "Toggle",
      selector: ".ow-password-input__toggle",
      size: true,
      note: {
        id: "IconButton ghost persegi, 4px dari tepi kolom, dengan radius kolom dikurangi 4px. Namanya tetap; aria-pressed menyatakan sandi sedang tampil. Ikon mata berganti lewat Icon Morph.",
        en: "A square ghost IconButton, 4px in from the field's edge, with the field's radius less 4px. Its name stays; aria-pressed says the password shows. The eye swaps through Icon Morph.",
      },
      tokens: {
        "--ow-muted": "color",
        "--ow-hover": "--_hover",
        "--ow-radius": "border-radius",
      },
    },
    {
      name: "Icon",
      selector: ".ow-password-input__toggle .ow-icon-morph",
      size: true,
      note: {
        id: "Ikon mata Lucide, atau mata dicoret saat sandi tampil, ditukar oleh Icon Morph: ukuran font ditambah 2px.",
        en: "Lucide's eye, or the crossed-out eye while the password shows, swapped by Icon Morph: the font size plus 2px.",
      },
    },
  ],
});

export default function PasswordInputPage(props: ExamplePageProps) {
  return <ComponentPage definition={passwordInputDefinition} {...props} />;
}
