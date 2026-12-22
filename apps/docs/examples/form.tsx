"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { revalidateLogic, useForm as useTanStackForm } from "@tanstack/react-form";
import { Button, Checkbox, Field, Fieldset, Form, Select } from "owsem-ui/base";
import { type Ref, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import * as yup from "yup";
import { z } from "zod";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile, importPath, literal } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";
import type { TokenSetup } from "@/lib/token-setup";

const TEXT = {
  id: {
    email: "Email",
    username: "Nama pengguna",
    submit: "Daftar",
    taken: "Nama itu sudah dipakai.",
    sent: "Akun Anda sudah dibuat.",
    profile: "Profil",
    newsletter: "Email untuk buletin",
    subscribe: "Berlangganan",
    wrong: "Itu belum terlihat seperti alamat email.",
    role: "Peran",
    pickRole: "Pilih salah satu",
    designer: "Desainer",
    developer: "Pengembang",
    manager: "Manajer",
    terms: "Saya menyetujui ketentuan",
    usernameLength: "Gunakan 3 sampai 20 karakter.",
    usernameChars: "Gunakan hanya huruf, angka, dan _.",
    badEmail: "Masukkan alamat email yang valid.",
    noRole: "Pilih peran Anda.",
    noTerms: "Setujui ketentuan untuk melanjutkan.",
  },
  en: {
    email: "Email",
    username: "Username",
    submit: "Sign up",
    taken: "That name is taken.",
    sent: "Your account is ready.",
    profile: "Profile",
    newsletter: "Newsletter email",
    subscribe: "Subscribe",
    wrong: "That doesn't look like an email address yet.",
    role: "Role",
    pickRole: "Pick one",
    designer: "Designer",
    developer: "Developer",
    manager: "Manager",
    terms: "I accept the terms",
    usernameLength: "Use 3 to 20 characters.",
    usernameChars: "Use only letters, numbers, and _.",
    badEmail: "Enter a valid email address.",
    noRole: "Choose your role.",
    noTerms: "Accept the terms to continue.",
  },
} satisfies Record<Lang, Record<string, string>>;

/** A sign-up form against a pretend server, which takes half a second and turns down "admin". */
function Default({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  return (
    <Form
      className="demo-form"
      errors={errors}
      onFormSubmit={async (values) => {
        setStatus("sending");
        await new Promise((resolve) => setTimeout(resolve, 500));
        const taken = values.username === "admin";
        setErrors(taken ? { username: t.taken } : {});
        setStatus(taken ? "idle" : "sent");
      }}
    >
      <Field.Root name="email">
        <Field.Label>{t.email}</Field.Label>
        <Field.Control type="email" required />
        <Field.Error />
      </Field.Root>
      <Field.Root name="username">
        <Field.Label>{t.username}</Field.Label>
        <Field.Control required autoComplete="off" />
        <Field.Error />
      </Field.Root>
      <Button type="submit" loading={status === "sending"}>
        {t.submit}
      </Button>
      <p className="demo-muted demo-form-status" role="status">
        {status === "sent" ? t.sent : null}
      </p>
    </Form>
  );
}

function OnChange({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <Form className="demo-form" validationMode="onChange">
      <Field.Root name="email">
        <Field.Label>{t.email}</Field.Label>
        <Field.Control type="email" required />
        <Field.Error>{t.wrong}</Field.Error>
      </Field.Root>
      <Button type="submit">{t.submit}</Button>
    </Form>
  );
}

function WithFieldset({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <Form className="demo-form">
      <Fieldset.Root>
        <Fieldset.Legend>{t.profile}</Fieldset.Legend>
        <Field.Root name="email">
          <Field.Label>{t.email}</Field.Label>
          <Field.Control type="email" />
        </Field.Root>
        <Field.Root name="username">
          <Field.Label>{t.username}</Field.Label>
          <Field.Control autoComplete="off" />
        </Field.Root>
      </Fieldset.Root>
      <Button type="submit">{t.submit}</Button>
    </Form>
  );
}

function Row({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <Form className="demo-form demo-form-row">
      <Field.Root name="email">
        <Field.Label>{t.newsletter}</Field.Label>
        <Field.Control type="email" required />
      </Field.Root>
      <Button type="submit" variant="secondary">
        {t.subscribe}
      </Button>
    </Form>
  );
}

/* The library examples below share their fields and rules, so they can be compared. */

const EMPTY = { username: "", email: "", role: "", terms: false };
const ROLES = ["designer", "developer", "manager"] as const;

const zodSchema = (lang: Lang) => {
  const t = TEXT[lang];
  return z.object({
    username: z
      .string()
      .min(3, t.usernameLength)
      .max(20, t.usernameLength)
      .regex(/^\w*$/, t.usernameChars),
    email: z.email(t.badEmail),
    role: z.string().min(1, t.noRole),
    terms: z.boolean().refine(Boolean, t.noTerms),
  });
};

const yupSchema = (lang: Lang) => {
  const t = TEXT[lang];
  return yup.object({
    username: yup
      .string()
      .defined()
      .min(3, t.usernameLength)
      .max(20, t.usernameLength)
      .matches(/^\w*$/, t.usernameChars),
    email: yup.string().required(t.badEmail).email(t.badEmail),
    role: yup.string().required(t.noRole),
    terms: yup.boolean().required(t.noTerms).oneOf([true], t.noTerms),
  });
};

const ZOD = { id: zodSchema("id"), en: zodSchema("en") };
const YUP = { id: yupSchema("id"), en: yupSchema("en") };

/** A pretend save. */
const save = () => new Promise((resolve) => setTimeout(resolve, 500));

function RoleSelect({
  lang,
  value,
  onValueChange,
  onBlur,
  ref,
}: {
  lang: Lang;
  value: string;
  onValueChange: (value: string) => void;
  onBlur?: () => void;
  ref?: Ref<HTMLButtonElement>;
}) {
  const t = TEXT[lang];
  return (
    <>
      <Field.Label nativeLabel={false} render={<div />}>
        {t.role}
      </Field.Label>
      <Select.Root
        items={ROLES.map((role) => ({ value: role as string, label: t[role] }))}
        value={value || null}
        onValueChange={(next) => onValueChange(next ?? "")}
      >
        <Select.Trigger ref={ref} onBlur={onBlur} placeholder={t.pickRole} />
        <Select.Popup>
          {ROLES.map((role) => (
            <Select.Item key={role} value={role}>
              {t[role]}
            </Select.Item>
          ))}
        </Select.Popup>
      </Select.Root>
    </>
  );
}

type SignUpValues = Record<string, unknown>;
type SignUpErrors = Record<string, string | string[]>;

/** OwsemUI's Form with a schema: `check` turns the values into errors by field name. */
function SchemaForm({
  lang,
  check,
}: {
  lang: Lang;
  check: (values: SignUpValues) => SignUpErrors | Promise<SignUpErrors>;
}) {
  const t = TEXT[lang];
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<SignUpErrors>({});
  const submitted = useRef(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const change = (patch: Partial<typeof EMPTY>) => {
    const next = { ...values, ...patch };
    setValues(next);
    if (!submitted.current) return;
    const found = check(next);
    if (found instanceof Promise) found.then(setErrors);
    else setErrors(found);
  };
  return (
    <Form
      className="demo-form"
      errors={errors}
      onFormSubmit={async (formValues) => {
        submitted.current = true;
        const found = await check(formValues);
        setErrors(found);
        if (Object.keys(found).length > 0) return;
        setStatus("sending");
        await save();
        setStatus("sent");
      }}
    >
      <Field.Root name="username">
        <Field.Label>{t.username}</Field.Label>
        <Field.Control
          autoComplete="off"
          value={values.username}
          onValueChange={(username) => change({ username })}
        />
        <Field.Error />
      </Field.Root>
      <Field.Root name="email">
        <Field.Label>{t.email}</Field.Label>
        <Field.Control
          inputMode="email"
          autoComplete="email"
          value={values.email}
          onValueChange={(email) => change({ email })}
        />
        <Field.Error />
      </Field.Root>
      <Field.Root name="role">
        <RoleSelect lang={lang} value={values.role} onValueChange={(role) => change({ role })} />
        <Field.Error />
      </Field.Root>
      <Field.Root name="terms">
        <Field.Label className="demo-form-terms">
          <Checkbox.Root checked={values.terms} onCheckedChange={(terms) => change({ terms })} />
          {t.terms}
        </Field.Label>
        <Field.Error />
      </Field.Root>
      <Button type="submit" loading={status === "sending"}>
        {t.submit}
      </Button>
      <p className="demo-muted demo-form-status" role="status">
        {status === "sent" ? t.sent : null}
      </p>
    </Form>
  );
}

function WithZod({ lang }: { lang: Lang }) {
  return (
    <SchemaForm
      lang={lang}
      check={(values) => {
        const result = ZOD[lang].safeParse(values);
        return result.success ? {} : z.flattenError(result.error).fieldErrors;
      }}
    />
  );
}

function WithYup({ lang }: { lang: Lang }) {
  return (
    <SchemaForm
      lang={lang}
      check={async (values) => {
        try {
          await YUP[lang].validate(values, { abortEarly: false });
          return {};
        } catch (error) {
          if (!(error instanceof yup.ValidationError)) throw error;
          const found: Record<string, string[]> = {};
          for (const { path = "", message } of error.inner) {
            found[path] = [...(found[path] ?? []), message];
          }
          return found;
        }
      }}
    />
  );
}

function WithReactHookForm({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  // RHF's default modes: check on submit, then again on change.
  const { control, handleSubmit, formState } = useForm({
    resolver: zodResolver(ZOD[lang]),
    defaultValues: EMPTY,
  });
  return (
    <Form className="demo-form" onSubmit={handleSubmit(save)}>
      <Controller
        name="username"
        control={control}
        render={({ field, fieldState }) => (
          <Field.Root
            name={field.name}
            invalid={fieldState.invalid}
            touched={fieldState.isTouched}
            dirty={fieldState.isDirty}
          >
            <Field.Label>{t.username}</Field.Label>
            <Field.Control
              ref={field.ref}
              autoComplete="off"
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
            />
            <Field.Error match={!!fieldState.error}>{fieldState.error?.message}</Field.Error>
          </Field.Root>
        )}
      />
      <Controller
        name="email"
        control={control}
        render={({ field, fieldState }) => (
          <Field.Root
            name={field.name}
            invalid={fieldState.invalid}
            touched={fieldState.isTouched}
            dirty={fieldState.isDirty}
          >
            <Field.Label>{t.email}</Field.Label>
            <Field.Control
              ref={field.ref}
              inputMode="email"
              autoComplete="email"
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
            />
            <Field.Error match={!!fieldState.error}>{fieldState.error?.message}</Field.Error>
          </Field.Root>
        )}
      />
      <Controller
        name="role"
        control={control}
        render={({ field, fieldState }) => (
          <Field.Root
            name={field.name}
            invalid={fieldState.invalid}
            touched={fieldState.isTouched}
            dirty={fieldState.isDirty}
          >
            <RoleSelect
              ref={field.ref}
              lang={lang}
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
            />
            <Field.Error match={!!fieldState.error}>{fieldState.error?.message}</Field.Error>
          </Field.Root>
        )}
      />
      <Controller
        name="terms"
        control={control}
        render={({ field, fieldState }) => (
          <Field.Root
            name={field.name}
            invalid={fieldState.invalid}
            touched={fieldState.isTouched}
            dirty={fieldState.isDirty}
          >
            <Field.Label className="demo-form-terms">
              <Checkbox.Root
                ref={field.ref}
                checked={field.value}
                onCheckedChange={field.onChange}
                onBlur={field.onBlur}
              />
              {t.terms}
            </Field.Label>
            <Field.Error match={!!fieldState.error}>{fieldState.error?.message}</Field.Error>
          </Field.Root>
        )}
      />
      <Button type="submit" loading={formState.isSubmitting}>
        {t.submit}
      </Button>
      <p className="demo-muted demo-form-status" role="status">
        {formState.isSubmitSuccessful && !formState.isSubmitting ? t.sent : null}
      </p>
    </Form>
  );
}

function WithTanStackForm({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const formRef = useRef<HTMLFormElement>(null);
  const form = useTanStackForm({
    defaultValues: EMPTY,
    // Check on submit, then again on change.
    validationLogic: revalidateLogic(),
    validators: { onDynamic: ZOD[lang] },
    onSubmit: save,
    // After the invalid fields have rendered, focus the first.
    onSubmitInvalid: () => {
      requestAnimationFrame(() => {
        formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      });
    },
  });
  return (
    <Form
      ref={formRef}
      className="demo-form"
      onSubmit={(event) => {
        event.preventDefault();
        form.handleSubmit();
      }}
    >
      <form.Field name="username">
        {(field) => (
          <Field.Root
            name={field.name}
            invalid={!field.state.meta.isValid}
            touched={field.state.meta.isTouched}
            dirty={field.state.meta.isDirty}
          >
            <Field.Label>{t.username}</Field.Label>
            <Field.Control
              autoComplete="off"
              value={field.state.value}
              onValueChange={field.handleChange}
              onBlur={field.handleBlur}
            />
            <Field.Error match={!field.state.meta.isValid}>
              {field.state.meta.errors.map((error) => error?.message).join(" ")}
            </Field.Error>
          </Field.Root>
        )}
      </form.Field>
      <form.Field name="email">
        {(field) => (
          <Field.Root
            name={field.name}
            invalid={!field.state.meta.isValid}
            touched={field.state.meta.isTouched}
            dirty={field.state.meta.isDirty}
          >
            <Field.Label>{t.email}</Field.Label>
            <Field.Control
              inputMode="email"
              autoComplete="email"
              value={field.state.value}
              onValueChange={field.handleChange}
              onBlur={field.handleBlur}
            />
            <Field.Error match={!field.state.meta.isValid}>
              {field.state.meta.errors.map((error) => error?.message).join(" ")}
            </Field.Error>
          </Field.Root>
        )}
      </form.Field>
      <form.Field name="role">
        {(field) => (
          <Field.Root
            name={field.name}
            invalid={!field.state.meta.isValid}
            touched={field.state.meta.isTouched}
            dirty={field.state.meta.isDirty}
          >
            <RoleSelect
              lang={lang}
              value={field.state.value}
              onValueChange={field.handleChange}
              onBlur={field.handleBlur}
            />
            <Field.Error match={!field.state.meta.isValid}>
              {field.state.meta.errors.map((error) => error?.message).join(" ")}
            </Field.Error>
          </Field.Root>
        )}
      </form.Field>
      <form.Field name="terms">
        {(field) => (
          <Field.Root
            name={field.name}
            invalid={!field.state.meta.isValid}
            touched={field.state.meta.isTouched}
            dirty={field.state.meta.isDirty}
          >
            <Field.Label className="demo-form-terms">
              <Checkbox.Root
                checked={field.state.value}
                onCheckedChange={field.handleChange}
                onBlur={field.handleBlur}
              />
              {t.terms}
            </Field.Label>
            <Field.Error match={!field.state.meta.isValid}>
              {field.state.meta.errors.map((error) => error?.message).join(" ")}
            </Field.Error>
          </Field.Root>
        )}
      </form.Field>
      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(sending) => (
          <Button type="submit" loading={sending}>
            {t.submit}
          </Button>
        )}
      </form.Subscribe>
      <form.Subscribe selector={(state) => state.isSubmitSuccessful}>
        {(sent) => (
          <p className="demo-muted demo-form-status" role="status">
            {sent ? t.sent : null}
          </p>
        )}
      </form.Subscribe>
    </Form>
  );
}

const imports = (
  setup: TokenSetup,
  ...names: ("button" | "checkbox" | "field" | "fieldset" | "form" | "select")[]
) =>
  names.map((name) => {
    const label = name[0]?.toUpperCase() + name.slice(1);
    return `import { ${label} } from "${importPath(setup, name)}";`;
  });

/* The samples of the library examples: one shape, with each library's wiring filled in. */

const signUpImports = (setup: TokenSetup) =>
  imports(setup, "button", "checkbox", "field", "form", "select");

const indent = (lines: string[], by = "  ") => lines.map((line) => by + line);

/** How a library (or plain state) drives one Field. */
interface Binding {
  /** Puts the library's render prop around a Field. */
  wrap(name: string, field: string[]): string[];
  /** Field.Root's state props. */
  root(name: string): string[];
  value(name: string): string;
  change(name: string): string;
  blur?: string;
  ref?: string;
  error: string[];
}

/** The control's props that carry the library's state. */
const wiring = (bind: Binding, name: string, value: string, change: string) => [
  ...(bind.ref ? [`ref={${bind.ref}}`] : []),
  `${value}={${bind.value(name)}}`,
  `${change}={${bind.change(name)}}`,
  ...(bind.blur ? [`onBlur={${bind.blur}}`] : []),
];

/** Field.Root's opening tag: one line for one attribute. */
const openTag = (attributes: string[]) =>
  attributes.length === 1
    ? [`<Field.Root ${attributes[0]}>`]
    : ["<Field.Root", ...indent(attributes), ">"];

const fieldLines = (lang: Lang, bind: Binding): string[] => {
  const t = TEXT[lang];
  const field = (name: string, children: string[]) =>
    bind.wrap(name, [
      ...openTag(bind.root(name)),
      ...indent([...children, ...bind.error]),
      "</Field.Root>",
    ]);
  const control = (name: string, label: string, attributes: string[]) =>
    field(name, [
      `<Field.Label>${label}</Field.Label>`,
      "<Field.Control",
      ...indent([...attributes, ...wiring(bind, name, "value", "onValueChange")]),
      "/>",
    ]);
  const select = [
    "<Field.Label nativeLabel={false} render={<div />}>",
    `  ${t.role}`,
    "</Field.Label>",
    "<Select.Root",
    "  items={roles}",
    `  value={${bind.value("role")} || null}`,
    `  onValueChange={${bind.change("role")}}`,
    ">",
    "  <Select.Trigger",
    ...indent(
      [
        ...(bind.ref ? [`ref={${bind.ref}}`] : []),
        ...(bind.blur ? [`onBlur={${bind.blur}}`] : []),
        `placeholder="${t.pickRole}"`,
      ],
      "    ",
    ),
    "  />",
    "  <Select.Popup>",
    "    {roles.map((role) => (",
    "      <Select.Item key={role.value} value={role.value}>",
    "        {role.label}",
    "      </Select.Item>",
    "    ))}",
    "  </Select.Popup>",
    "</Select.Root>",
  ];
  return [
    ...control("username", t.username, ['autoComplete="off"']),
    ...control("email", t.email, ['inputMode="email"', 'autoComplete="email"']),
    ...field("role", select),
    ...field("terms", [
      '<Field.Label style={{ display: "flex", alignItems: "center", gap: "0.5em" }}>',
      "  <Checkbox.Root",
      ...indent(wiring(bind, "terms", "checked", "onCheckedChange"), "    "),
      "  />",
      `  ${t.terms}`,
      "</Field.Label>",
    ]),
  ];
};

const rolesLines = (lang: Lang) => [
  "const roles = [",
  ...ROLES.map((role) => `  ${literal({ value: role, label: TEXT[lang][role] })},`),
  "];",
];

const statusLines = (lang: Lang, sending: string, sent: string) => [
  `<Button type="submit" loading={${sending}}>`,
  `  ${TEXT[lang].submit}`,
  "</Button>",
  `<p role="status">{${sent} ? "${TEXT[lang].sent}" : null}</p>`,
];

const SAVE = [
  "// A stand-in for your server.",
  "const save = () => new Promise((resolve) => setTimeout(resolve, 500));",
];

const zodFile = (lang: Lang) => {
  const t = TEXT[lang];
  return {
    name: "schema.ts",
    code: [
      'import { z } from "zod";',
      "",
      "export const schema = z.object({",
      "  username: z",
      "    .string()",
      `    .min(3, "${t.usernameLength}")`,
      `    .max(20, "${t.usernameLength}")`,
      `    .regex(/^\\w*$/, "${t.usernameChars}"),`,
      `  email: z.email("${t.badEmail}"),`,
      `  role: z.string().min(1, "${t.noRole}"),`,
      `  terms: z.boolean().refine(Boolean, "${t.noTerms}"),`,
      "});",
      "",
      "export type Values = z.infer<typeof schema>;",
    ].join("\n"),
  };
};

const yupFile = (lang: Lang) => {
  const t = TEXT[lang];
  return {
    name: "schema.ts",
    code: [
      'import { boolean, type InferType, object, string } from "yup";',
      "",
      "export const schema = object({",
      "  username: string()",
      "    .defined()",
      `    .min(3, "${t.usernameLength}")`,
      `    .max(20, "${t.usernameLength}")`,
      `    .matches(/^\\w*$/, "${t.usernameChars}"),`,
      `  email: string().required("${t.badEmail}").email("${t.badEmail}"),`,
      `  role: string().required("${t.noRole}"),`,
      "  terms: boolean()",
      `    .required("${t.noTerms}")`,
      `    .oneOf([true], "${t.noTerms}"),`,
      "});",
      "",
      "export type Values = InferType<typeof schema>;",
    ].join("\n"),
  };
};

/** The bare Form: controlled values, and errors the schema finds. */
const schemaFormFile = (
  setup: TokenSetup,
  lang: Lang,
  libraryImports: string[],
  check: string[],
  { await: wait, recheck }: { await: string; recheck: string },
) =>
  exampleFile(
    "SignUp",
    [
      'import { useRef, useState } from "react";',
      ...libraryImports,
      ...signUpImports(setup),
      'import { schema, type Values } from "./schema";',
    ],
    [
      "<Form",
      "  errors={errors}",
      "  onFormSubmit={async (formValues) => {",
      "    submitted.current = true;",
      `    const found = ${wait}check(formValues);`,
      "    setErrors(found);",
      "    if (Object.keys(found).length > 0) return;",
      '    setStatus("sending");',
      "    await save();",
      '    setStatus("sent");',
      "  }}",
      ">",
      ...indent([
        ...fieldLines(lang, {
          wrap: (_name, field) => field,
          root: (name) => [`name="${name}"`],
          value: (name) => `values.${name}`,
          change: (name) =>
            name === "role"
              ? '(role) => change({ role: role ?? "" })'
              : `(${name}) => change({ ${name} })`,
          error: ["<Field.Error />"],
        }),
        ...statusLines(lang, 'status === "sending"', 'status === "sent"'),
      ]),
      "</Form>",
    ],
    [
      "  const [values, setValues] = useState<Values>({",
      '    username: "",',
      '    email: "",',
      '    role: "",',
      "    terms: false,",
      "  });",
      "  const [errors, setErrors] = useState<Errors>({});",
      "  const submitted = useRef(false);",
      '  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");',
      "",
      "  // Nothing is checked before the first submit; after it, every change is.",
      "  const change = (patch: Partial<Values>) => {",
      "    const next = { ...values, ...patch };",
      "    setValues(next);",
      `    if (submitted.current) ${recheck};`,
      "  };",
      "",
    ],
    [
      "type Errors = Record<string, string | string[]>;",
      "",
      ...rolesLines(lang),
      "",
      ...SAVE,
      "",
      ...check,
    ],
  );
export const formDefinition = defineComponent({
  item: "form",
  imports: ["Form"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Submit memeriksa Field lebih dulu; error dari server masuk lewat errors, per name, dan fokus pindah ke field pertama yang gagal.",
        en: "A submit checks the Fields first; server errors come in through errors, by name, and focus goes to the first that failed.",
      },
      uses: ["Form", "Field", "Button"],
      demo: (lang) => <Default lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "SignUp",
            ['import { useState } from "react";', ...imports(setup, "button", "field", "form")],
            [
              "<Form",
              "  errors={errors}",
              "  onFormSubmit={async (values) => {",
              "    setSending(true);",
              "    const found = await save(values);",
              "    setErrors(found);",
              "    setSending(false);",
              "    setSent(Object.keys(found).length === 0);",
              "  }}",
              ">",
              '  <Field.Root name="email">',
              `    <Field.Label>${t.email}</Field.Label>`,
              '    <Field.Control type="email" required />',
              "    <Field.Error />",
              "  </Field.Root>",
              '  <Field.Root name="username">',
              `    <Field.Label>${t.username}</Field.Label>`,
              '    <Field.Control required autoComplete="off" />',
              "    <Field.Error />",
              "  </Field.Root>",
              `  <Button type="submit" loading={sending}>${t.submit}</Button>`,
              `  <p role="status">{sent ? "${t.sent}" : null}</p>`,
              "</Form>",
            ],
            [
              "  const [errors, setErrors] = useState<Errors>({});",
              "  const [sending, setSending] = useState(false);",
              "  const [sent, setSent] = useState(false);",
              "",
              "  // A stand-in for your server: it answers with errors by field name.",
              "  const save = async (values: Record<string, unknown>): Promise<Errors> => {",
              "    await new Promise((resolve) => setTimeout(resolve, 500));",
              `    return values.username === "admin" ? { username: "${t.taken}" } : {};`,
              "  };",
              "",
            ],
            ["type Errors = Record<string, string>;"],
          ),
        ];
      },
    },
    {
      id: "on-change",
      title: { id: "Saat berubah", en: "On change" },
      description: {
        id: "validationMode memeriksa saat blur atau saat berubah sejak awal; bawaannya menunggu submit pertama.",
        en: "validationMode checks on blur or on change from the start; the default waits for the first submit.",
      },
      uses: ["Form", "Field", "Button"],
      demo: (lang) => <OnChange lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile("Subscribe", imports(setup, "button", "field", "form"), [
            '<Form validationMode="onChange">',
            '  <Field.Root name="email">',
            `    <Field.Label>${t.email}</Field.Label>`,
            '    <Field.Control type="email" required />',
            `    <Field.Error>${t.wrong}</Field.Error>`,
            "  </Field.Root>",
            `  <Button type="submit">${t.submit}</Button>`,
            "</Form>",
          ]),
        ];
      },
    },
    {
      id: "fieldset",
      title: { id: "Fieldset", en: "Fieldset" },
      description: {
        id: "Kelompokkan field dengan Fieldset di dalam Form; hanya name pada Field yang penting bagi Form.",
        en: "Group fields with a Fieldset inside a Form; only the Field's name matters to the Form.",
      },
      uses: ["Form", "Fieldset", "Field", "Button"],
      demo: (lang) => <WithFieldset lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile("ProfileForm", imports(setup, "button", "field", "fieldset", "form"), [
            "<Form>",
            "  <Fieldset.Root>",
            `    <Fieldset.Legend>${t.profile}</Fieldset.Legend>`,
            '    <Field.Root name="email">',
            `      <Field.Label>${t.email}</Field.Label>`,
            '      <Field.Control type="email" />',
            "    </Field.Root>",
            '    <Field.Root name="username">',
            `      <Field.Label>${t.username}</Field.Label>`,
            "      <Field.Control />",
            "    </Field.Root>",
            "  </Fieldset.Root>",
            `  <Button type="submit">${t.submit}</Button>`,
            "</Form>",
          ]),
        ];
      },
    },
    {
      id: "row",
      title: { id: "Baris", en: "Row" },
      description: {
        id: "Tata letak lain adalah CSS Anda, seperti kotak buletin satu baris.",
        en: "Any other layout is your CSS, such as a one-row newsletter box.",
      },
      uses: ["Form", "Field", "Button"],
      demo: (lang) => <Row lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile("Newsletter", imports(setup, "button", "field", "form"), [
            '<Form className="newsletter">',
            '  <Field.Root name="email">',
            `    <Field.Label>${t.newsletter}</Field.Label>`,
            '    <Field.Control type="email" required />',
            "  </Field.Root>",
            `  <Button type="submit" variant="secondary">${t.subscribe}</Button>`,
            "</Form>",
          ]),
          {
            name: "newsletter.css",
            code: [
              ".newsletter {",
              "  flex-direction: row;",
              "  align-items: end;",
              "  gap: 8px;",
              "}",
              "",
              ".newsletter > .ow-field {",
              "  flex: 1;",
              "}",
            ].join("\n"),
          },
        ];
      },
    },
    {
      id: "zod",
      title: { id: "Zod", en: "Zod" },
      description: {
        id: "Form dengan skema Zod: safeParse saat submit, dan kegagalannya masuk ke errors per name. Setelah submit pertama, tiap perubahan diperiksa lagi.",
        en: "Form with a Zod schema: safeParse on submit, and the failures go to errors by name. After the first submit, every change is checked again.",
      },
      uses: ["Form", "Field", "Select", "Checkbox", "Button"],
      demo: (lang) => <WithZod lang={lang} />,
      code: (setup, lang) => [
        schemaFormFile(
          setup,
          lang,
          ['import { z } from "zod";'],
          [
            "const check = (values: unknown): Errors => {",
            "  const result = schema.safeParse(values);",
            "  return result.success ? {} : z.flattenError(result.error).fieldErrors;",
            "};",
          ],
          { await: "", recheck: "setErrors(check(next))" },
        ),
        zodFile(lang),
      ],
    },
    {
      id: "yup",
      title: { id: "Yup", en: "Yup" },
      description: {
        id: "Form dan aturan yang sama dengan Yup: validate dengan abortEarly: false, lalu tiap error di inner masuk ke errors menurut path. Untuk pustaka form, React Hook Form memakai yupResolver, dan TanStack Form menerima skema Yup langsung.",
        en: "The same form and rules with Yup: validate with abortEarly: false, and each inner error goes to errors by its path. With a form library, React Hook Form takes yupResolver, and TanStack Form takes the Yup schema as it is.",
      },
      uses: ["Form", "Field", "Select", "Checkbox", "Button"],
      demo: (lang) => <WithYup lang={lang} />,
      code: (setup, lang) => [
        schemaFormFile(
          setup,
          lang,
          ['import { ValidationError } from "yup";'],
          [
            "const check = async (values: unknown): Promise<Errors> => {",
            "  try {",
            "    await schema.validate(values, { abortEarly: false });",
            "    return {};",
            "  } catch (error) {",
            "    if (!(error instanceof ValidationError)) throw error;",
            "    const found: Record<string, string[]> = {};",
            '    for (const { path = "", message } of error.inner) {',
            "      found[path] = [...(found[path] ?? []), message];",
            "    }",
            "    return found;",
            "  }",
            "};",
          ],
          { await: "await ", recheck: "check(next).then(setErrors)" },
        ),
        yupFile(lang),
      ],
    },
    {
      id: "react-hook-form",
      title: { id: "React Hook Form", en: "React Hook Form" },
      description: {
        id: "React Hook Form memegang values dan zodResolver memeriksanya; tiap Controller menggerakkan satu Field, dan ref-nya membawa fokus ke error pertama. Untuk Yup, ganti dengan yupResolver.",
        en: "React Hook Form holds the values and zodResolver checks them; each Controller drives one Field, and its ref takes focus to the first error. For Yup, use yupResolver.",
      },
      uses: ["Form", "Field", "Select", "Checkbox", "Button"],
      demo: (lang) => <WithReactHookForm lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "SignUp",
          [
            'import { zodResolver } from "@hookform/resolvers/zod";',
            'import { Controller, useForm } from "react-hook-form";',
            ...signUpImports(setup),
            'import { schema } from "./schema";',
          ],
          [
            "<Form onSubmit={handleSubmit(save)}>",
            ...indent([
              ...fieldLines(lang, {
                wrap: (name, field) => [
                  "<Controller",
                  `  name="${name}"`,
                  "  control={control}",
                  "  render={({ field, fieldState }) => (",
                  ...indent(field, "    "),
                  "  )}",
                  "/>",
                ],
                root: () => [
                  "name={field.name}",
                  "invalid={fieldState.invalid}",
                  "touched={fieldState.isTouched}",
                  "dirty={fieldState.isDirty}",
                ],
                value: () => "field.value",
                change: (name) =>
                  name === "role" ? '(role) => field.onChange(role ?? "")' : "field.onChange",
                blur: "field.onBlur",
                ref: "field.ref",
                error: [
                  "<Field.Error match={!!fieldState.error}>",
                  "  {fieldState.error?.message}",
                  "</Field.Error>",
                ],
              }),
              ...statusLines(
                lang,
                "formState.isSubmitting",
                "formState.isSubmitSuccessful && !formState.isSubmitting",
              ),
            ]),
            "</Form>",
          ],
          [
            "  // The default modes check on submit, then again on change.",
            "  const { control, handleSubmit, formState } = useForm({",
            "    resolver: zodResolver(schema),",
            '    defaultValues: { username: "", email: "", role: "", terms: false },',
            "  });",
            "",
          ],
          [...rolesLines(lang), "", ...SAVE],
        ),
        zodFile(lang),
      ],
    },
    {
      id: "tanstack-form",
      title: { id: "TanStack Form", en: "TanStack Form" },
      description: {
        id: "TanStack Form menerima skema Zod apa adanya (Standard Schema), dan tiap form.Field menggerakkan satu Field. Skema Yup dipasang dengan cara yang sama.",
        en: "TanStack Form takes the Zod schema as it is (Standard Schema), and each form.Field drives one Field. A Yup schema goes in the same way.",
      },
      uses: ["Form", "Field", "Select", "Checkbox", "Button"],
      demo: (lang) => <WithTanStackForm lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "SignUp",
          [
            'import { revalidateLogic, useForm } from "@tanstack/react-form";',
            'import { useRef } from "react";',
            ...signUpImports(setup),
            'import { schema } from "./schema";',
          ],
          [
            "<Form",
            "  ref={formRef}",
            "  onSubmit={(event) => {",
            "    event.preventDefault();",
            "    form.handleSubmit();",
            "  }}",
            ">",
            ...indent([
              ...fieldLines(lang, {
                wrap: (name, field) => [
                  `<form.Field name="${name}">`,
                  "  {(field) => (",
                  ...indent(field, "    "),
                  "  )}",
                  "</form.Field>",
                ],
                root: () => [
                  "name={field.name}",
                  "invalid={!field.state.meta.isValid}",
                  "touched={field.state.meta.isTouched}",
                  "dirty={field.state.meta.isDirty}",
                ],
                value: () => "field.state.value",
                change: (name) =>
                  name === "role"
                    ? '(role) => field.handleChange(role ?? "")'
                    : "field.handleChange",
                blur: "field.handleBlur",
                error: [
                  "<Field.Error match={!field.state.meta.isValid}>",
                  '  {field.state.meta.errors.map((error) => error?.message).join(" ")}',
                  "</Field.Error>",
                ],
              }),
              "<form.Subscribe selector={(state) => state.isSubmitting}>",
              "  {(sending) => (",
              '    <Button type="submit" loading={sending}>',
              `      ${TEXT[lang].submit}`,
              "    </Button>",
              "  )}",
              "</form.Subscribe>",
              "<form.Subscribe selector={(state) => state.isSubmitSuccessful}>",
              `  {(sent) => <p role="status">{sent ? "${TEXT[lang].sent}" : null}</p>}`,
              "</form.Subscribe>",
            ]),
            "</Form>",
          ],
          [
            "  const formRef = useRef<HTMLFormElement>(null);",
            "  const form = useForm({",
            '    defaultValues: { username: "", email: "", role: "", terms: false },',
            "    // Check on submit, then again on change.",
            "    validationLogic: revalidateLogic(),",
            "    validators: { onDynamic: schema },",
            "    onSubmit: save,",
            "    // After the invalid fields have rendered, focus the first.",
            "    onSubmitInvalid: () => {",
            "      requestAnimationFrame(() => {",
            "        formRef.current?.querySelector<HTMLElement>('[aria-invalid=\"true\"]')?.focus();",
            "      });",
            "    },",
            "  });",
            "",
          ],
          [...rolesLines(lang), "", ...SAVE],
        ),
        zodFile(lang),
      ],
    },
  ],
  anatomy: {
    specimen: (lang) => {
      const t = TEXT[lang];
      return (
        <Form className="demo-form" errors={{ username: t.taken }}>
          <Field.Root name="username">
            <Field.Label>{t.username}</Field.Label>
            <Field.Control defaultValue="admin" />
            <Field.Error />
          </Field.Root>
          <Button type="submit">{t.submit}</Button>
        </Form>
      );
    },
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-form",
      note: {
        id: "form dari Base UI. Ia menggambar jarak antar-field, tanpa token sendiri; submit yang masih gagal menggetarkan lagi field invalid pertama.",
        en: "Base UI's form. It draws the gap between fields and has no token of its own; a submit that still fails shakes the first invalid field again.",
      },
    },
  ],
});

export default function FormPage(props: ExamplePageProps) {
  return <ComponentPage definition={formDefinition} {...props} />;
}
