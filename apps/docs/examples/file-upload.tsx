"use client";

import { Button, Field, FileUpload, Form } from "owsem-ui/base";
import { useRef, useState } from "react";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile, importLines } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";
import type { TokenSetup } from "@/lib/token-setup";

const TEXT = {
  id: {
    title: "Letakkan berkas di sini",
    titleOne: "Letakkan satu berkas di sini",
    browse: "Pilih berkas",
    browseOne: "Pilih berkas",
    replace: "Ganti",
    images: "Gambar",
    each: "maks. {max} per berkas",
    one: "maks. {max}",
    files: "maks. {n} berkas",
    list: "Berkas",
    remove: "Hapus",
    retry: "Coba lagi",
    uploading: "Mengunggah",
    done: "Terunggah",
    failed: "Gagal mengunggah",
    wrongType: "{name} bukan jenis yang diterima",
    tooLarge: "{name} lebih besar dari {max}",
    tooMany: "{name} tidak ditambahkan: maksimal {max} berkas",
    added: "{names} ditambahkan",
    removed: "{name} dihapus",
    uploaded: "{names} terunggah",
    notUploaded: "{names} gagal diunggah",
    both: "{done} terunggah, {failed} gagal",
    count: "{n} berkas",
    network: "koneksi terputus",
    photo: "Foto produk",
    catalog: "Impor produk (CSV)",
    rows: "{n} baris",
    gallery: "Galeri produk",
    documents: "Lampiran",
    hint: "Faktur atau nota pembelian, paling banyak 3 berkas.",
    required: "Pilih setidaknya satu berkas.",
    save: "Simpan",
    sent: "Terkirim: {names}",
    off: "Unggahan dinonaktifkan",
    invoice: "faktur-november.pdf",
    notes: "catatan-stok.txt",
    supplier: "penawaran.pdf",
    coffee: "kopi-arabika.svg",
    bottle: "sirup-gula-aren.svg",
    cup: "gelas-kertas.svg",
  },
  en: {
    title: "Drop files here",
    titleOne: "Drop a file here",
    browse: "Choose files",
    browseOne: "Choose file",
    replace: "Replace",
    images: "Images",
    each: "up to {max} each",
    one: "up to {max}",
    files: "up to {n} files",
    list: "Files",
    remove: "Remove",
    retry: "Retry",
    uploading: "Uploading",
    done: "Uploaded",
    failed: "Upload failed",
    wrongType: "{name} is not an accepted type",
    tooLarge: "{name} is larger than {max}",
    tooMany: "{name} was not added: up to {max} files",
    added: "{names} added",
    removed: "{name} removed",
    uploaded: "{names} uploaded",
    notUploaded: "{names} failed to upload",
    both: "{done} uploaded, {failed} failed",
    count: "{n} files",
    network: "network error",
    photo: "Product photo",
    catalog: "Import products (CSV)",
    rows: "{n} rows",
    gallery: "Product gallery",
    documents: "Attachments",
    hint: "Invoices or receipts, up to 3 files.",
    required: "Choose at least one file.",
    save: "Save",
    sent: "Sent: {names}",
    off: "Uploads are off",
    invoice: "invoice-november.pdf",
    notes: "stock-notes.txt",
    supplier: "supplier-quote.pdf",
    coffee: "arabica-coffee.svg",
    bottle: "palm-sugar-syrup.svg",
    cup: "paper-cup.svg",
  },
} satisfies Record<Lang, Record<string, string>>;

const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));

const localeOf = (lang: Lang) => (lang === "id" ? "id-ID" : "en-US");

/** Keeps a limit on one line, so the text wraps between limits. */
const unbroken = (text: string) => text.replaceAll(" ", "\u00a0");

/** Every word the component shows or says, in the page's language. */
function labelsOf(lang: Lang): FileUpload.Labels {
  const t = TEXT[lang];
  const several = (names: readonly string[]) =>
    names.length === 1 ? (names[0] as string) : fill(t.count, { n: names.length });
  return {
    title: (multiple) => (multiple ? t.title : t.titleOne),
    browse: (multiple) => (multiple ? t.browse : t.browseOne),
    replace: t.replace,
    images: t.images,
    limits: ({ types, maxSize, maxFiles }) =>
      [
        types,
        maxSize && unbroken(fill(maxFiles === 1 ? t.one : t.each, { max: maxSize })),
        maxFiles !== undefined && maxFiles > 1 && unbroken(fill(t.files, { n: maxFiles })),
      ]
        .filter(Boolean)
        .join(" · "),
    list: t.list,
    remove: (name) => `${t.remove} ${name}`,
    retry: t.retry,
    retryName: (name) => `${t.retry} ${name}`,
    uploading: (name) => `${t.uploading} ${name}`,
    done: t.done,
    failed: t.failed,
    wrongType: (name) => fill(t.wrongType, { name }),
    tooLarge: (name, max) => fill(t.tooLarge, { name, max }),
    tooMany: (name, max) => fill(t.tooMany, { name, max }),
    added: (names) => fill(t.added, { names: several(names) }),
    removed: (name) => fill(t.removed, { name }),
    finished: (done, failed) => {
      if (failed.length === 0) return fill(t.uploaded, { names: several(done) });
      if (done.length === 0) return fill(t.notUploaded, { names: several(failed) });
      return fill(t.both, { done: done.length, failed: failed.length });
    },
  };
}

// Drawn here so the demos need no image files. Scaled up from the foot, which the buttons cover.
const gradient = (id: string, ...colors: string[]) =>
  `<linearGradient id="${id}">${colors
    .map((color, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`)
    .join("")}</linearGradient>`;
const shot = (light: string, shade: string, defs: string, art: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><defs><radialGradient id="bg" cx=".5" cy=".38" r=".75"><stop stop-color="${light}"/><stop offset="1" stop-color="${shade}"/></radialGradient><radialGradient id="floor"><stop stop-opacity=".32"/><stop offset="1" stop-opacity="0"/></radialGradient>${defs}</defs><rect width="160" height="160" fill="url(#bg)"/><g transform="translate(80 73) scale(.86) translate(-80 -80)"><ellipse cx="80" cy="139" rx="54" ry="8" fill="url(#floor)"/>${art}</g></svg>`,
  )}`;

const bean = (x: number, y: number, turn: number) =>
  `<g transform="translate(${x} ${y}) rotate(${turn})"><ellipse rx="6" ry="4.2" fill="#4a2a17"/><path d="M-5 0c3-2 7 2 10 0" stroke="#8a5a3a" stroke-width="1" fill="none"/></g>`;

const COFFEE = shot(
  "#f8f1e8",
  "#e6d6c2",
  gradient("kraft", "#8a5532", "#a96e45", "#8d5833", "#6b3f22"),
  `<path d="M52 30h56l1 16H51Z" fill="url(#kraft)"/><path d="M52 30l4-3 4 3 4-3 4 3 4-3 4 3 4-3 4 3 4-3 4 3 4-3 4 3 4-3 4 3Z" fill="#8a5532"/><path d="M51 46h58l7 88q0 4-5 5H49q-5-1-5-5Z" fill="url(#kraft)"/><path d="M51 46h58" stroke="#4f2d18" stroke-width="2.5"/><path d="M54 36h52" stroke="#4f2d18" stroke-width="1" opacity=".5"/><path d="M58 49l-6 86M102 49l6 86" stroke="#fff" opacity=".1" fill="none"/><rect x="59" y="66" width="42" height="52" rx="3" fill="#fbf6ee"/><circle cx="80" cy="80" r="8" fill="#7a4a2b"/><path d="M80 72c-5 5 5 11 0 16" stroke="#fbf6ee" stroke-width="1.6" fill="none"/><text x="80" y="100" text-anchor="middle" font-family="Georgia,serif" font-size="7.5" font-weight="700" textLength="32" lengthAdjust="spacingAndGlyphs" fill="#4a2a17">ARABICA</text><path d="M67 106h26M71 111h18" stroke="#b89a82" stroke-width="1.6"/>${bean(38, 137, -25)}${bean(122, 135, 30)}${bean(130, 141, -10)}`,
);
const BOTTLE = shot(
  "#f2f6ee",
  "#d3dfca",
  gradient("syrup", "#7a4310", "#c67f2e", "#a5641d", "#6a390c") +
    gradient("cap", "#22382a", "#47684f", "#1f3326"),
  `<rect x="69" y="18" width="22" height="18" rx="3" fill="url(#cap)"/><path d="M73 21v12M77 21v12M81 21v12M85 21v12" stroke="#000" opacity=".22"/><path d="M71 36h18v14c0 7 19 12 19 30v52q0 7-7 7H59q-7 0-7-7V80c0-18 19-23 19-30Z" fill="url(#syrup)"/><rect x="70" y="36" width="20" height="4" fill="#e0ab63" opacity=".6"/><rect x="52" y="84" width="56" height="40" fill="#f8f3e6"/><path d="M52 88h56M52 120h56" stroke="#2f4a34" stroke-width="1"/><text x="80" y="103" text-anchor="middle" font-family="Georgia,serif" font-size="11" font-weight="700" fill="#2f4a34">AREN</text><text x="80" y="113" text-anchor="middle" font-family="Arial,sans-serif" font-size="5.5" letter-spacing="1.8" fill="#75876c">SYRUP</text><path d="M59 81c1-13 9-16 15-23M58 127v6" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".35" fill="none"/>`,
);
const CUP = shot(
  "#f3f6fd",
  "#d5ddef",
  gradient("paper", "#dfe2ec", "#fff", "#f4f5f9", "#cdd1de") +
    gradient("sleeve", "#3450c8", "#5b7cfa", "#4666e8", "#2c44ac") +
    gradient("lid", "#222c42", "#46567a", "#1f283c"),
  `<path d="M58 30h44l4 12H54Z" fill="url(#lid)"/><rect x="66" y="26" width="28" height="6" rx="2" fill="url(#lid)"/><rect x="46" y="41" width="68" height="12" rx="4" fill="url(#lid)"/><path d="M50 53h60l-9 81q-1 5-6 5H65q-5 0-6-5Z" fill="url(#paper)"/><path d="M50 53h60l-.4 4H50.4Z" fill="#000" opacity=".1"/><path d="M52.5 76h55l-4.6 42H57.1Z" fill="url(#sleeve)"/><circle cx="80" cy="97" r="11" fill="#fff"/><path d="M75 94h9v4a4.500 4.500 0 0 1-9 0Zm9 1h1a2 2 0 0 1 0 4h-1.400" fill="none" stroke="#3450c8" stroke-width="1.600" stroke-linejoin="round"/>`,
);

interface Demo {
  /** The share of the upload after which it fails, if it does. */
  failAt?: number;
  error: string;
}

/** A pretend upload that reports progress: no network. */
function send({ onProgress, signal }: FileUpload.UploadContext, { failAt, error }: Demo) {
  return new Promise<void>((resolve, reject) => {
    let step = 0;
    const tick = () => {
      step++;
      if (failAt !== undefined && step / 12 >= failAt) return reject(new Error(error));
      onProgress(step / 12);
      if (step === 12) return resolve();
      timer = window.setTimeout(tick, 160);
    };
    let timer = window.setTimeout(tick, 160);
    signal.addEventListener("abort", () => window.clearTimeout(timer));
  });
}

/** An upload where every second file fails on its first try. */
function useUpload(lang: Lang) {
  const tries = useRef(new Map<File, number>());
  return (file: File, context: FileUpload.UploadContext) => {
    const tried = tries.current.get(file);
    tries.current.set(file, tried ?? tries.current.size);
    const fails = tried === undefined && tries.current.size % 2 === 0;
    return send(context, { error: TEXT[lang].network, ...(fails ? { failAt: 0.6 } : {}) });
  };
}

const sample = (name: string, type: string, size: number) =>
  new File([new Uint8Array(size)], name, { type });

/** The files a demo starts with: two that arrived, and one that did not. */
function firstFiles(lang: Lang): FileUpload.Value[] {
  const t = TEXT[lang];
  return [
    { id: "invoice", name: t.invoice, size: 248_000, type: "application/pdf" },
    {
      id: "supplier",
      name: t.supplier,
      file: sample(t.supplier, "application/pdf", 1_300_000),
      status: "error",
      error: t.network,
    },
  ];
}

function Default({ lang }: { lang: Lang }) {
  const upload = useUpload(lang);
  const [first] = useState(() => firstFiles(lang));
  return (
    <div className="demo-upload">
      <FileUpload.Root
        multiple
        maxSize={5_000_000}
        defaultValue={first}
        onUpload={upload}
        labels={labelsOf(lang)}
        locale={localeOf(lang)}
      />
    </div>
  );
}

function ProductPhoto({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const upload = useUpload(lang);
  return (
    <div className="demo-upload-photo">
      <Field.Root>
        <Field.Label>{t.photo}</Field.Label>
        <FileUpload.Root
          accept="image/*"
          maxSize={5_000_000}
          defaultValue={[{ id: "current", name: t.coffee, url: COFFEE }]}
          onUpload={upload}
          labels={labelsOf(lang)}
          locale={localeOf(lang)}
        />
      </Field.Root>
    </div>
  );
}

/** The rows of a CSV, without its heading line. */
const countRows = (text: string) =>
  Math.max(0, text.split(/\r?\n/).filter((line) => line.trim() !== "").length - 1);

function Csv({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [rows, setRows] = useState<Record<string, number>>({});
  const upload = async (file: File, context: FileUpload.UploadContext) => {
    const text = await file.text();
    await send(context, { error: t.network });
    setRows((all) => ({ ...all, [context.id]: countRows(text) }));
  };
  return (
    <div className="demo-upload">
      <FileUpload.Root
        accept=".csv,text/csv"
        aria-label={t.catalog}
        onUpload={upload}
        labels={labelsOf(lang)}
        locale={localeOf(lang)}
      >
        <FileUpload.Dropzone />
        <FileUpload.List>
          {(entry) => (
            <FileUpload.Item entry={entry}>
              <FileUpload.ItemPreview />
              <span className="demo-upload-body">
                <FileUpload.ItemName />
                {entry.status === "done" && entry.id in rows ? (
                  <FileUpload.ItemStatus>
                    {fill(t.rows, { n: rows[entry.id] ?? 0 })}
                  </FileUpload.ItemStatus>
                ) : (
                  <FileUpload.ItemStatus />
                )}
                <FileUpload.ItemProgress />
              </span>
              <FileUpload.ItemRetry />
              <FileUpload.ItemRemove />
            </FileUpload.Item>
          )}
        </FileUpload.List>
        <FileUpload.Rejections />
      </FileUpload.Root>
    </div>
  );
}

function Gallery({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const upload = useUpload(lang);
  return (
    <div className="demo-upload">
      <FileUpload.Root
        accept="image/*"
        maxFiles={6}
        maxSize={5_000_000}
        defaultValue={[
          { id: "coffee", name: t.coffee, url: COFFEE },
          { id: "bottle", name: t.bottle, url: BOTTLE },
          { id: "cup", name: t.cup, url: CUP },
        ]}
        onUpload={upload}
        labels={labelsOf(lang)}
        locale={localeOf(lang)}
      >
        <FileUpload.Dropzone />
        <FileUpload.List layout="grid" />
        <FileUpload.Rejections />
      </FileUpload.Root>
    </div>
  );
}

function Validation({ lang }: { lang: Lang }) {
  const upload = useUpload(lang);
  return (
    <div className="demo-upload">
      <FileUpload.Root
        accept="image/png,image/jpeg"
        maxSize={200_000}
        maxFiles={3}
        onUpload={upload}
        labels={labelsOf(lang)}
        locale={localeOf(lang)}
      />
    </div>
  );
}

function InForm({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [sent, setSent] = useState("");
  return (
    <div className="demo-upload">
      <Form
        onSubmit={(event) => {
          event.preventDefault();
          const files = new FormData(event.currentTarget).getAll("attachments") as File[];
          setSent(files.map((file) => file.name).join(", "));
        }}
      >
        <Field.Root name="attachments">
          <Field.Label>{t.documents}</Field.Label>
          <FileUpload.Root required maxFiles={3} labels={labelsOf(lang)} locale={localeOf(lang)} />
          <Field.Description>{t.hint}</Field.Description>
          <Field.Error match="valueMissing">{t.required}</Field.Error>
        </Field.Root>
        <Button type="submit">{t.save}</Button>
        {sent ? <p role="status">{fill(t.sent, { names: sent })}</p> : null}
      </Form>
    </div>
  );
}

function States({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-upload">
      <FileUpload.Root
        disabled
        aria-label={t.off}
        defaultValue={[{ id: "notes", name: t.notes, size: 4200, type: "text/plain" }]}
        labels={labelsOf(lang)}
        locale={localeOf(lang)}
      />
    </div>
  );
}

const imports = (setup: TokenSetup, extra: [string, string[]][] = []) =>
  importLines(setup, ["file-upload", ["FileUpload"]], ...extra);

/** The pretend upload of the samples. */
const UPLOAD = [
  "// Send the file to your server, report progress from 0 to 1, and stop when `signal` aborts.",
  "function upload(file: File, { onProgress, signal }: FileUpload.UploadContext) {",
  "  return new Promise<void>((resolve, reject) => {",
  "    const request = new XMLHttpRequest();",
  "    request.upload.onprogress = (event) => onProgress(event.loaded / event.total);",
  "    request.onload = () => (request.status < 400 ? resolve() : reject(new Error(request.statusText)));",
  '    request.onerror = () => reject(new Error("network error"));',
  '    signal.addEventListener("abort", () => request.abort());',
  '    request.open("POST", "/api/files");',
  "    const body = new FormData();",
  '    body.set("file", file);',
  "    request.send(body);",
  "  });",
  "}",
];

/** The words of an Indonesian page; an English one needs none. */
const labels = (lang: Lang): string[] =>
  lang === "id"
    ? [
        "// Every other label can be replaced the same way.",
        "const labels: FileUpload.Labels = {",
        `  browse: () => "${TEXT.id.browse}",`,
        `  remove: (name) => \`${TEXT.id.remove} \${name}\`,`,
        `  done: "${TEXT.id.done}",`,
        "};",
      ]
    : [];
const translated = (lang: Lang) => (lang === "id" ? ['  locale="id-ID"', "  labels={labels}"] : []);

const rootLines = (lang: Lang, props: string[]) => [
  "<FileUpload.Root",
  ...props.map((line) => `  ${line}`),
  ...translated(lang),
  "/>",
];

export const fileUploadDefinition = defineComponent({
  item: "file-upload",
  imports: ["FileUpload"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Beberapa berkas dengan progres masing-masing. Yang gagal menampilkan alasannya dan Coba lagi.",
        en: "Several files, each with its own progress. One that fails shows why, with Retry.",
      },
      uses: ["FileUpload"],
      demo: (lang) => <Default lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "Attachments",
          imports(setup),
          rootLines(lang, ["multiple", "maxSize={5_000_000}", "onUpload={upload}"]),
          [],
          [...labels(lang), ...UPLOAD],
        ),
      ],
    },
    {
      id: "product-photo",
      title: { id: "Foto produk", en: "Product photo" },
      description: {
        id: "Satu gambar mengisi area sebagai pratinjau, dengan Ganti dan Hapus. Foto yang sudah ada di server cukup url-nya.",
        en: "One image fills the zone as its preview, with Replace and Remove. A photo already on the server needs only its url.",
      },
      uses: ["FileUpload", "Field"],
      demo: (lang) => <ProductPhoto lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "ProductPhoto",
          imports(setup, [["field", ["Field"]]]),
          [
            "<Field.Root>",
            `  <Field.Label>${TEXT[lang].photo}</Field.Label>`,
            ...rootLines(lang, [
              'accept="image/*"',
              "maxSize={5_000_000}",
              `defaultValue={[{ id: "current", name: "${TEXT[lang].coffee}", url: "/photos/coffee.jpg" }]}`,
              "onUpload={upload}",
            ]).map((line) => `  ${line}`),
            "</Field.Root>",
          ],
          [],
          [...labels(lang), ...UPLOAD],
        ),
      ],
    },
    {
      id: "csv",
      title: { id: "CSV", en: "CSV" },
      description: {
        id: "Impor satu CSV; setelah terunggah, statusnya menampilkan jumlah baris yang dibaca dari berkasnya.",
        en: "Imports one CSV; once it arrives its status shows the number of rows read from the file.",
      },
      uses: ["FileUpload"],
      demo: (lang) => <Csv lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "ImportProducts",
          ['import { useState } from "react";', ...imports(setup)],
          [
            "<FileUpload.Root",
            '  accept=".csv,text/csv"',
            `  aria-label="${TEXT[lang].catalog}"`,
            "  onUpload={async (file, context) => {",
            "    const text = await file.text();",
            "    await upload(file, context);",
            "    setRows((all) => ({ ...all, [context.id]: countRows(text) }));",
            "  }}",
            ...translated(lang),
            ">",
            "  <FileUpload.Dropzone />",
            "  <FileUpload.List>",
            "    {(entry) => (",
            "      <FileUpload.Item entry={entry}>",
            "        <FileUpload.ItemPreview />",
            '        <span className="min-w-0 flex-1">',
            "          <FileUpload.ItemName />",
            "          {entry.id in rows ? (",
            `            <FileUpload.ItemStatus>{rows[entry.id]} ${TEXT[lang].rows.replace("{n} ", "")}</FileUpload.ItemStatus>`,
            "          ) : (",
            "            <FileUpload.ItemStatus />",
            "          )}",
            "          <FileUpload.ItemProgress />",
            "        </span>",
            "        <FileUpload.ItemRetry />",
            "        <FileUpload.ItemRemove />",
            "      </FileUpload.Item>",
            "    )}",
            "  </FileUpload.List>",
            "  <FileUpload.Rejections />",
            "</FileUpload.Root>",
          ],
          ["  const [rows, setRows] = useState<Record<string, number>>({});"],
          [
            ...labels(lang),
            ...UPLOAD,
            "",
            "/** The rows of a CSV, without its heading line. */",
            "const countRows = (text: string) =>",
            '  Math.max(0, text.split(/\\r?\\n/).filter((line) => line.trim() !== "").length - 1);',
          ],
        ),
      ],
    },
    {
      id: "gallery",
      title: { id: "Galeri", en: "Gallery" },
      description: {
        id: "Sampai enam gambar dalam kisi thumbnail persegi.",
        en: "Up to six images in a grid of square thumbnails.",
      },
      uses: ["FileUpload"],
      demo: (lang) => <Gallery lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "Gallery",
          imports(setup),
          [
            "<FileUpload.Root",
            '  accept="image/*"',
            "  maxFiles={6}",
            "  maxSize={5_000_000}",
            "  onUpload={upload}",
            ...translated(lang),
            ">",
            "  <FileUpload.Dropzone />",
            '  <FileUpload.List layout="grid" />',
            "  <FileUpload.Rejections />",
            "</FileUpload.Root>",
          ],
          [],
          [...labels(lang), ...UPLOAD],
        ),
      ],
    },
    {
      id: "validation",
      title: { id: "Validasi", en: "Validation" },
      description: {
        id: "Jenis, ukuran, dan jumlah dibatasi. Berkas yang ditolak tidak masuk daftar; alasannya muncul di bawah area.",
        en: "Type, size, and number are limited. A file turned away stays out of the list; why shows under the zone.",
      },
      uses: ["FileUpload"],
      demo: (lang) => <Validation lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "Receipts",
          imports(setup),
          rootLines(lang, [
            'accept="image/png,image/jpeg"',
            "maxSize={200_000}",
            "maxFiles={3}",
            "onUpload={upload}",
          ]),
          [],
          [...labels(lang), ...UPLOAD],
        ),
      ],
    },
    {
      id: "in-form",
      title: { id: "Dalam form", en: "In a form" },
      description: {
        id: "Dengan name di dalam Form dan Field, berkasnya ikut terkirim bersama form, dan required diperiksa.",
        en: "With a name inside a Form and a Field, the files are submitted with the form, and required is checked.",
      },
      uses: ["FileUpload", "Field", "Form", "Button"],
      demo: (lang) => <InForm lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "Expense",
            imports(setup, [
              ["field", ["Field"]],
              ["form", ["Form"]],
              ["button", ["Button"]],
            ]),
            [
              "<Form",
              "  onSubmit={(event) => {",
              "    event.preventDefault();",
              '    void fetch("/api/expenses", { method: "POST", body: new FormData(event.currentTarget) });',
              "  }}",
              ">",
              '  <Field.Root name="attachments">',
              `    <Field.Label>${t.documents}</Field.Label>`,
              ...rootLines(lang, ["required", "maxFiles={3}"]).map((line) => `    ${line}`),
              `    <Field.Description>${t.hint}</Field.Description>`,
              `    <Field.Error match="valueMissing">${t.required}</Field.Error>`,
              "  </Field.Root>",
              `  <Button type="submit">${t.save}</Button>`,
              "</Form>",
            ],
            [],
            labels(lang),
          ),
        ];
      },
    },
    {
      id: "states",
      title: { id: "Status", en: "States" },
      description: {
        id: "Dinonaktifkan: tidak menerima berkas, dan tombolnya mati.",
        en: "Disabled: it takes no files, and its buttons are off.",
      },
      uses: ["FileUpload"],
      demo: (lang) => <States lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "Disabled",
          imports(setup),
          rootLines(lang, ["disabled", `aria-label="${TEXT[lang].off}"`]),
          [],
          labels(lang),
        ),
      ],
    },
  ],
  anatomy: {
    specimen: (lang) => (
      <div className="demo-upload">
        <FileUpload.Root
          multiple
          maxSize={5_000_000}
          defaultValue={[
            ...firstFiles(lang).slice(1),
            {
              id: "a",
              name: TEXT[lang].coffee,
              url: COFFEE,
              size: 248_000,
              type: "image/svg+xml",
              status: "uploading",
              progress: 0.6,
            },
          ]}
          labels={labelsOf(lang)}
          locale={localeOf(lang)}
        >
          {/* The list first and the failed file at its head: their buttons are named from above. */}
          <FileUpload.List />
          <FileUpload.Dropzone>
            <FileUpload.Title />
            <FileUpload.Description />
            <FileUpload.Trigger />
          </FileUpload.Dropzone>
        </FileUpload.Root>
      </div>
    ),
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-file-upload",
      note: {
        id: "Kolom berisi input tersembunyi yang dikirim form, Dropzone, List, penolakan, dan status untuk pembaca layar.",
        en: "A column with the hidden input a form submits, the Dropzone, the List, the rejections, and a status for screen readers.",
      },
      tokens: { "--ow-fg": "--_fg", "--ow-muted": "--_muted", "--ow-radius": "--_radius" },
    },
    {
      name: "Dropzone",
      selector: ".ow-file-upload__dropzone",
      note: {
        id: "Tint tipis tanpa garis; data-dragging menyorotnya saat berkas digeser di atasnya.",
        en: "A faint tint with no edge; data-dragging highlights it while files are held over it.",
      },
    },
    {
      name: "Trigger",
      selector: ".ow-file-upload__trigger",
      size: true,
      note: {
        id: "Button secondary kecil yang membuka dialog berkas, dideskripsikan oleh batasannya.",
        en: "A small secondary Button that opens the file dialog, described by the limits.",
      },
    },
    {
      name: "Item",
      selector: ".ow-file-upload__item",
      note: {
        id: "Satu berkas: masuk dan keluar dengan spring settle.",
        en: "One file: it comes in and leaves on the settle spring.",
      },
    },
    {
      name: "ItemPreview",
      selector: ".ow-file-upload__item-preview",
      size: true,
      note: {
        id: "Thumbnail gambar lewat object URL yang dicabut setelahnya, atau ikon berkas.",
        en: "An image's thumbnail through an object URL that is revoked after, or a file icon.",
      },
    },
    {
      name: "ItemProgress",
      selector: ".ow-file-upload__item-progress",
      note: {
        id: "Progress kecil, hanya selama mengunggah; tanpa angka ia bergerak terus.",
        en: "A small Progress, only while uploading; with no number it is indeterminate.",
      },
    },
    {
      name: "ItemRetry",
      selector: ".ow-file-upload__item-retry",
      note: {
        id: "Muncul pada berkas yang gagal; memanggil onUpload lagi.",
        en: "On a failed file; it calls onUpload again.",
      },
    },
    {
      name: "ItemRemove",
      selector: ".ow-file-upload__item-remove",
      size: true,
      note: {
        id: "IconButton yang mengeluarkan berkas dan menghentikan unggahannya.",
        en: "An IconButton that takes the file out and stops its upload.",
      },
    },
  ],
});

export default function FileUploadPage(props: ExamplePageProps) {
  return <ComponentPage definition={fileUploadDefinition} {...props} />;
}
