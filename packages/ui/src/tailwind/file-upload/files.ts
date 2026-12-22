// Generated from components/file-upload by scripts/build-tailwind.ts; do not edit.
// Types, the checks a chosen file passes, and the words the parts say.

export type FileUploadStatus = "ready" | "uploading" | "done" | "error";

export interface FileUploadEntry {
  id: string;
  /** The chosen file; absent for one that is already on the server. */
  file?: File | undefined;
  name: string;
  /** In bytes. */
  size?: number | undefined;
  type?: string | undefined;
  /** Where the file is, for one on the server: an image shows it as its preview. */
  url?: string | undefined;
  /** `ready` has no `onUpload` to send it. */
  status: FileUploadStatus;
  /** From 0 to 1; `null` while unknown. */
  progress: number | null;
  /** Why the upload failed. */
  error?: string | undefined;
}

/** What `value` takes: an entry whose status is `done` unless it says otherwise. */
export type FileUploadValue = Omit<FileUploadEntry, "status" | "progress"> & {
  status?: FileUploadStatus | undefined;
  progress?: number | null | undefined;
};

export interface FileUploadUploadContext {
  /** The entry's id. */
  id: string;
  /** Aborted when the file is removed or replaced, or the component goes away. */
  signal: AbortSignal;
  /** How far the upload is, from 0 to 1. Until it is called the bar is indeterminate. */
  onProgress: (progress: number | null) => void;
}

export interface FileUploadRejection {
  file: File;
  reason: "type" | "size" | "count";
  message: string;
}

export interface FileUploadChangeDetails {
  reason: "add" | "remove" | "upload" | "reset";
}

export interface FileUploadLimits {
  /** The accepted types in words, such as "PNG, JPEG"; empty when any type is. */
  types: string;
  /** The largest size, formatted, when there is one. */
  maxSize: string | undefined;
  /** The most files: 1 when only one can be chosen, `undefined` without a limit. */
  maxFiles: number | undefined;
}

/** Keeps a limit on one line, so the text wraps between limits. */
const unbroken = (text: string) => text.replaceAll(" ", "\u00a0");

/** The words it shows and announces, for translation. */
export interface FileUploadLabels {
  /** The zone's heading. @default (multiple) => multiple ? "Drop files here" : "Drop a file here" */
  title?: ((multiple: boolean) => string) | undefined;
  /** The button that opens the file dialog. @default multiple ? "Choose files" : "Choose file" */
  browse?: ((multiple: boolean) => string) | undefined;
  /** The same button over a chosen image. @default "Replace" */
  replace?: string | undefined;
  /** Types in words, for `accept="image/*"`. @default "Images" */
  images?: string | undefined;
  /** The limits under the heading. @default "PNG, JPEG · up to 5 MB each · up to 6 files" */
  limits?: ((limits: FileUploadLimits) => string) | undefined;
  /** The list's name. @default "Files" */
  list?: string | undefined;
  /** A remove button. @default (name) => `Remove ${name}` */
  remove?: ((name: string) => string) | undefined;
  /** The retry button's text. @default "Retry" */
  retry?: string | undefined;
  /** The retry button's name; start it with `retry`. @default (name) => `Retry ${name}` */
  retryName?: ((name: string) => string) | undefined;
  /** A progress bar's name. @default (name) => `Uploading ${name}` */
  uploading?: ((name: string) => string) | undefined;
  /** A finished file's status. @default "Uploaded" */
  done?: string | undefined;
  /** An upload's error when the rejection has no message. @default "Upload failed" */
  failed?: string | undefined;
  /** @default (name) => `${name} is not an accepted type` */
  wrongType?: ((name: string) => string) | undefined;
  /** @default (name, max) => `${name} is larger than ${max}` */
  tooLarge?: ((name: string, max: string) => string) | undefined;
  /** @default (name, max) => `${name} was not added: up to ${max} file(s)` */
  tooMany?: ((name: string, max: number) => string) | undefined;
  /** Announced when files are chosen. @default (names) => `${one name or "3 files"} added` */
  added?: ((names: readonly string[]) => string) | undefined;
  /** Announced after a removal. @default (name) => `${name} removed` */
  removed?: ((name: string) => string) | undefined;
  /**
   * Announced once every running upload has ended, with the names that arrived and failed.
   * @default "photo.jpg uploaded", "3 files uploaded, 1 failed"
   */
  finished?: ((done: readonly string[], failed: readonly string[]) => string) | undefined;
}

export type FileUploadText = {
  [Key in keyof FileUploadLabels]-?: NonNullable<FileUploadLabels[Key]>;
};

const count = (names: readonly string[]) =>
  names.length === 1 ? (names[0] as string) : `${names.length} files`;

const ENGLISH: FileUploadText = {
  title: (multiple) => (multiple ? "Drop files here" : "Drop a file here"),
  browse: (multiple) => (multiple ? "Choose files" : "Choose file"),
  replace: "Replace",
  images: "Images",
  limits: ({ types, maxSize, maxFiles }) =>
    [
      types,
      maxSize && unbroken(`up to ${maxSize}${maxFiles === 1 ? "" : " each"}`),
      maxFiles !== undefined && maxFiles > 1 && unbroken(`up to ${maxFiles} files`),
    ]
      .filter(Boolean)
      .join(" · "),
  list: "Files",
  remove: (name) => `Remove ${name}`,
  retry: "Retry",
  retryName: (name) => `Retry ${name}`,
  uploading: (name) => `Uploading ${name}`,
  done: "Uploaded",
  failed: "Upload failed",
  wrongType: (name) => `${name} is not an accepted type`,
  tooLarge: (name, max) => `${name} is larger than ${max}`,
  tooMany: (name, max) => `${name} was not added: up to ${max} ${max === 1 ? "file" : "files"}`,
  added: (names) => `${count(names)} added`,
  removed: (name) => `${name} removed`,
  finished: (done, failed) => {
    if (failed.length === 0) return `${count(done)} uploaded`;
    if (done.length === 0) return `${count(failed)} failed to upload`;
    return `${done.length} uploaded, ${failed.length} failed`;
  },
};

export function textOf(labels: FileUploadLabels | undefined): FileUploadText {
  const own = Object.entries(labels ?? {}).filter(([, value]) => value !== undefined);
  return { ...ENGLISH, ...Object.fromEntries(own) };
}

const tokensOf = (accept: string | undefined): string[] =>
  (accept ?? "")
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);

const IMAGE_NAME = /\.(png|jpe?g|gif|webp|avif|svg|bmp)$/i;

/** Whether the file passes the native `accept` attribute's list. */
export function accepts(file: File, accept: string | undefined): boolean {
  const tokens = tokensOf(accept);
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return (
    tokens.length === 0 ||
    tokens.some((token) => {
      if (token.startsWith(".")) return name.endsWith(token);
      if (token.endsWith("/*")) return type.startsWith(token.slice(0, -1));
      return type === token;
    })
  );
}

/** Whether only images are accepted, so a single one can fill the zone. */
export function imagesOnly(accept: string | undefined): boolean {
  const tokens = tokensOf(accept);
  return (
    tokens.length > 0 &&
    tokens.every((token) => token.startsWith("image/") || IMAGE_NAME.test(token))
  );
}

/** `accept` in words. Beside extensions, a MIME type only repeats them, unless it is a wildcard. */
export function typesOf(accept: string | undefined, images: string): string {
  const tokens = tokensOf(accept);
  const extensions = tokens.filter((token) => token.startsWith("."));
  const named = tokens.filter(
    (token) => extensions.length === 0 || token.startsWith(".") || token.endsWith("/*"),
  );
  const words = named.map((token) => {
    if (token === "image/*") return images;
    const word = token.startsWith(".") ? token.slice(1) : (token.split("/")[1] ?? token);
    return word
      .replace(/\+.*$/, "")
      .replace("*", token.split("/")[0] ?? "")
      .toUpperCase();
  });
  return [...new Set(words)].join(", ");
}

const UNITS = ["byte", "kilobyte", "megabyte", "gigabyte"] as const;

export function formatBytes(bytes: number, locale: Intl.LocalesArgument): string {
  let n = bytes;
  let unit = 0;
  while (n >= 1000 && unit < UNITS.length - 1) {
    n /= 1000;
    unit++;
  }
  return new Intl.NumberFormat(locale, {
    style: "unit",
    unit: UNITS[unit],
    unitDisplay: unit === 0 ? "long" : "short",
    maximumFractionDigits: n < 10 ? 1 : 0,
  }).format(n);
}

/** A share from 0 to 1, as a percentage. */
export const formatPercent = (share: number, locale: Intl.LocalesArgument): string =>
  new Intl.NumberFormat(locale, { style: "percent" }).format(share);

/** By its type, or else by what its name or address says. */
export const isImage = ({ type, name, url = "" }: FileUploadEntry): boolean =>
  type
    ? type.startsWith("image/")
    : url.startsWith("data:image/") ||
      IMAGE_NAME.test(name) ||
      IMAGE_NAME.test(url.split(/[?#]/)[0] ?? "");

export function entryOf(value: FileUploadValue): FileUploadEntry {
  const status = value.status ?? "done";
  return {
    ...value,
    size: value.size ?? value.file?.size,
    type: value.type ?? value.file?.type,
    status,
    progress: value.progress === undefined ? (status === "done" ? 1 : null) : value.progress,
  };
}
