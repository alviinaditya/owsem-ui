// Generated from components/file-upload by scripts/build-tailwind.ts; do not edit.
"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  type ChangeEvent,
  type ClipboardEvent,
  createContext,
  type DragEvent,
  type FocusEvent,
  type HTMLProps,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "../lib/cn";
import { Glyph } from "../lib/glyph";
import { useMergedRefs } from "../lib/merge-refs";
import { useShakeGate } from "../lib/shake";
import { useBeforePaint } from "../lib/use-before-paint";
import { X_GLYPH } from "../lib/x-glyph";
import { Button, type ButtonProps, IconButton, type IconButtonProps } from "../button/button";
import { ProgressRoot, type ProgressRootProps } from "../progress/progress";
import { fileUploadSlots, fileUploadVariants } from "./file-upload-variants";
import {
  type FileUploadChangeDetails,
  type FileUploadEntry,
  type FileUploadLabels,
  type FileUploadRejection,
  type FileUploadText,
  type FileUploadUploadContext,
  type FileUploadValue,
  formatBytes,
  formatPercent,
  imagesOnly,
  isImage,
  textOf,
  typesOf,
} from "./files";
import { type Uploads, useUploads } from "./use-uploads";

export type FileUploadListLayout = "list" | "grid";
type Layout = FileUploadListLayout | "image";

interface RootState {
  uploads: Uploads;
  text: FileUploadText;
  locale: Intl.LocalesArgument;
  accept: string | undefined;
  maxSize: number | undefined;
  maxFiles: number | undefined;
  multiple: boolean;
  /** One image at most: it fills the zone. */
  image: boolean;
  disabled: boolean;
  invalid: boolean;
  /** Whether a `FileUpload.Description` is there for the trigger to point at. */
  described: boolean;
  setDescribed: (described: boolean) => void;
  descriptionId: string;
  /** From a Field around it. */
  labelledBy: string | undefined;
  describedBy: string | undefined;
  open: () => void;
  leaving: ReadonlySet<string>;
  remove: (id: string, button: HTMLElement) => void;
  drop: (id: string) => void;
}

const RootContext = createContext<RootState | null>(null);
const ItemContext = createContext<{ entry: FileUploadEntry; layout: Layout } | null>(null);
const LayoutContext = createContext<Layout>("list");

function useRoot(): RootState {
  const root = useContext(RootContext);
  if (!root) throw new Error("FileUpload parts need a FileUpload.Root around them.");
  return root;
}

function useItem() {
  const item = useContext(ItemContext);
  if (!item) throw new Error("FileUpload item parts need a FileUpload.Item around them.");
  return item;
}

// Lucide icons (ISC): upload, file, rotate-ccw.
const UPLOAD = (
  <Glyph>
    <path d="M12 3v12" />
    <path d="m17 8-5-5-5 5" />
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
  </Glyph>
);
const FILE = (
  <Glyph>
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
    <path d="M14 2v4a2 2 0 0 0 2 2h4" />
  </Glyph>
);
const RETRY = (
  <Glyph>
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </Glyph>
);

export interface FileUploadRootProps
  extends Omit<useRender.ComponentProps<"div">, "className" | "defaultValue"> {
  className?: string | undefined;
  /** As the native attribute: extensions and MIME types, such as `"image/*"` or `".csv,text/csv"`. */
  accept?: string | undefined;
  /** The largest file, in bytes. */
  maxSize?: number | undefined;
  /** The most files. */
  maxFiles?: number | undefined;
  /** Whether several files can be chosen. @default true when `maxFiles` is over 1 */
  multiple?: boolean | undefined;
  disabled?: boolean | undefined;
  /** A form cannot be submitted without a file. */
  required?: boolean | undefined;
  /** The chosen files are submitted under this name by the form around it. */
  name?: string | undefined;
  /** The files, controlled. */
  value?: readonly FileUploadValue[] | undefined;
  /** The files at first, uncontrolled; an entry with no `file` is already on the server. */
  defaultValue?: readonly FileUploadValue[] | undefined;
  /** After files are added or removed, and as their uploads report. */
  onValueChange?:
    | ((value: FileUploadEntry[], details: FileUploadChangeDetails) => void)
    | undefined;
  /** Sends one file; a rejection is that file's error. Without it files are only chosen. */
  onUpload?: ((file: File, context: FileUploadUploadContext) => Promise<unknown>) | undefined;
  /** The files that did not pass `accept`, `maxSize`, or `maxFiles`, and why. */
  onFilesReject?: ((rejections: FileUploadRejection[]) => void) | undefined;
  /** The words it shows and announces, for translation. */
  labels?: FileUploadLabels | undefined;
  /** How sizes and percentages are written. @default "en-US" */
  locale?: Intl.LocalesArgument;
}

interface ViewProps extends FileUploadRootProps {
  multiple: boolean;
  /** Base UI's props for the file input, from the Field and Form around it. */
  control: HTMLProps<HTMLInputElement>;
  invalid: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
}

type FieldFocus = FocusEvent<HTMLInputElement>;

const ITEM = '[data-slot="file-upload-item"]';
const itemsIn = (root: HTMLElement | null) => [
  ...(root?.querySelectorAll<HTMLElement>(ITEM) ?? []),
];
const triggerIn = (root: HTMLElement | null) =>
  root?.querySelector<HTMLElement>('[data-slot="file-upload-trigger"]');

const sameFiles = (a: readonly File[], b: readonly File[]) =>
  a.length === b.length && a.every((file, i) => file === b[i]);

/** The root's element, its file input, and everything the parts share. */
function View({
  accept,
  maxSize,
  maxFiles,
  multiple,
  disabled: _disabled,
  required: _required,
  name: _name,
  value,
  defaultValue,
  onValueChange,
  onUpload,
  onFilesReject,
  labels,
  locale = "en-US",
  control,
  invalid,
  inputRef,
  className,
  children,
  render,
  ref,
  onFocus,
  onBlur,
  ...props
}: ViewProps): ReactElement {
  const text = useMemo(() => textOf(labels), [labels]);
  const uploads = useUploads({
    value,
    defaultValue,
    onValueChange,
    onUpload,
    onFilesReject,
    accept,
    maxSize,
    maxFiles,
    multiple,
    locale,
    text,
  });
  const { entries } = uploads;
  const image = !multiple && imagesOnly(accept);
  const disabled = !!control.disabled;
  const root = useRef<HTMLDivElement | null>(null);
  const merged = useMergedRefs<HTMLDivElement>(root, ref);
  const id = useId();
  const [described, setDescribed] = useState(false);

  // The input holds the chosen files, so a form submits them and `required` is checked by the
  // browser; Base UI hears of each change as if the dialog had made it.
  const reported = useRef<readonly File[]>([]);
  const syncing = useRef(false);
  const [, setPicks] = useState(0);
  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    const files = entries.flatMap((entry) => (entry.file ? [entry.file] : []));
    const held = Array.from(input.files ?? []);
    const stale = !sameFiles(held, files);
    if (!stale && sameFiles(reported.current, files)) return;
    reported.current = files;
    if (stale) {
      const transfer = new DataTransfer();
      for (const file of files) transfer.items.add(file);
      input.files = transfer.files;
    }
    syncing.current = true;
    input.dispatchEvent(new Event("change", { bubbles: true }));
    syncing.current = false;
  });

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (syncing.current) {
      control.onChange?.(event);
      return;
    }
    // What was picked is checked first; the effect then leaves only what passed in the input.
    reported.current = [];
    setPicks((n) => n + 1);
    uploads.add(Array.from(event.currentTarget.files ?? []));
  };

  // A form's reset puts the first files back.
  const reset = useRef(uploads.reset);
  useBeforePaint(() => {
    reset.current = uploads.reset;
  });
  const controlled = value !== undefined;
  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form || controlled) return;
    const onReset = () => reset.current();
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  }, [inputRef, controlled]);

  const [leaving, setLeaving] = useState<ReadonlySet<string>>(() => new Set());
  // Where focus goes once the entry a focused button removed is gone.
  const pending = useRef<{ id: string; index: number } | null>(null);
  // Only refs and state setters in here, so the first render's serve for good.
  const [actions] = useState(() => ({
    open: () => inputRef.current?.click(),
    remove: (entryId: string, button: HTMLElement) => {
      if (document.activeElement === button) {
        const item = button.closest<HTMLElement>(ITEM);
        pending.current = { id: entryId, index: item ? itemsIn(root.current).indexOf(item) : -1 };
      }
      uploads.abort(entryId);
      setLeaving((prev) => new Set(prev).add(entryId));
    },
    drop: (entryId: string) => {
      uploads.drop(entryId);
      setLeaving((prev) => new Set([...prev].filter((one) => one !== entryId)));
    },
  }));
  useBeforePaint(() => {
    const target = pending.current;
    if (!target || entries.some((entry) => entry.id === target.id)) return;
    pending.current = null;
    const active = document.activeElement;
    if (active && active !== document.body) return;
    const items = itemsIn(root.current);
    const next = target.index < 0 ? undefined : items[Math.min(target.index, items.length - 1)];
    const button = next?.querySelector<HTMLElement>('[data-slot="file-upload-item-remove"]');
    (button ?? triggerIn(root.current))?.focus();
  });

  const labelledBy = control["aria-labelledby"];
  const describedBy = control["aria-describedby"];
  const context = useMemo<RootState>(
    () => ({
      uploads,
      text,
      locale,
      accept,
      maxSize,
      maxFiles,
      multiple,
      image,
      disabled,
      invalid,
      described,
      setDescribed,
      descriptionId: `${id}description`,
      labelledBy,
      describedBy,
      leaving,
      ...actions,
    }),
    [
      uploads,
      text,
      locale,
      accept,
      maxSize,
      maxFiles,
      multiple,
      image,
      disabled,
      invalid,
      described,
      leaving,
      actions,
      id,
      labelledBy,
      describedBy,
    ],
  );

  const defaults = {
    "data-slot": "file-upload",
    className: cn(fileUploadVariants(), className),
    "data-disabled": disabled ? "" : undefined,
    "data-invalid": invalid ? "" : undefined,
    "data-filled": entries.length > 0 ? "" : undefined,
    // Focus in and out of the whole component is focus and blur of the field.
    onFocus: (event: FocusEvent<HTMLDivElement>) => {
      onFocus?.(event);
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
        control.onFocus?.({ ...event, currentTarget: inputRef.current } as FieldFocus);
      }
    },
    onBlur: (event: FocusEvent<HTMLDivElement>) => {
      onBlur?.(event);
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
        control.onBlur?.({ ...event, currentTarget: inputRef.current } as FieldFocus);
      }
    },
    children: (
      <>
        <input
          {...control}
          data-slot="file-upload-input"
          className={fileUploadSlots.input}
          tabIndex={-1}
          aria-hidden="true"
          onChange={onChange}
          // A Form focuses its first invalid control: the button stands in for the hidden input.
          onFocus={() => triggerIn(root.current)?.focus()}
          onBlur={undefined}
          onClick={(event) => event.stopPropagation()}
          onKeyDown={undefined}
        />
        {children ?? (
          <>
            <FileUploadDropzone />
            {image ? null : <FileUploadList />}
            <FileUploadRejections />
          </>
        )}
        <span data-slot="file-upload-status" role="status" className={fileUploadSlots.status}>
          {uploads.said.words ? <span key={uploads.said.n}>{uploads.said.words}</span> : null}
        </span>
      </>
    ),
  };
  const element = useRender({
    defaultTagName: "div",
    render,
    ref: merged,
    props: mergeProps<"div">(defaults, props),
  });
  return <RootContext value={context}>{element}</RootContext>;
}

/**
 * Chooses, checks, and previews files, and sends each through `onUpload` with its progress, error,
 * and Retry. Without children it draws the Dropzone, the List, and the Rejections; with a single
 * image (`accept="image/*"`, one file) the image fills the Dropzone instead. Inside a Field and a
 * Form it takes their name, label, and validation.
 */
export function FileUploadRoot({
  multiple: multipleProp,
  ...props
}: FileUploadRootProps): ReactElement {
  const input = useRef<HTMLInputElement | null>(null);
  const multiple = multipleProp ?? (props.maxFiles !== undefined && props.maxFiles > 1);
  return (
    <BaseField.Control
      ref={input}
      type="file"
      name={props.name}
      disabled={props.disabled}
      accept={props.accept}
      multiple={multiple}
      required={
        props.required && !(props.value ?? props.defaultValue)?.some((entry) => !entry.file)
      }
      render={(control, state) => (
        <View
          {...props}
          multiple={multiple}
          control={control}
          invalid={state.valid === false}
          inputRef={input}
        />
      )}
    />
  );
}

export interface FileUploadDropzoneProps
  extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

/**
 * Where files are dropped, pasted, or chosen with a click. Keyboard users reach it through its
 * Trigger, so keep one inside. Without children it draws an icon, the Title, the Description, and
 * the Trigger; with a single image chosen, that image with Replace and Remove.
 */
export function FileUploadDropzone({
  className,
  children,
  render,
  ref,
  ...props
}: FileUploadDropzoneProps): ReactElement {
  const root = useRoot();
  const { uploads, image, disabled, invalid, open } = root;
  const [dragging, setDragging] = useState(false);
  const shake = useShakeGate<HTMLDivElement>(ref);
  const entry = image ? uploads.entries[0] : undefined;

  const onDrag = (event: DragEvent<HTMLDivElement>) => {
    if (!event.dataTransfer.types.includes("Files")) return;
    // Also when disabled, so the browser does not open the file instead.
    event.preventDefault();
    event.dataTransfer.dropEffect = disabled ? "none" : "copy";
    setDragging(!disabled);
  };

  const defaults = {
    className: cn(fileUploadSlots.dropzone, image && fileUploadSlots.dropzoneImage, className),
    "data-dragging": dragging ? "" : undefined,
    "data-disabled": disabled ? "" : undefined,
    "data-invalid": invalid ? "" : undefined,
    "data-image": image ? "" : undefined,
    "data-filled": entry ? "" : undefined,
    onClick: (event: MouseEvent<HTMLDivElement>) => {
      const from = event.target as Element;
      if (disabled || from.closest("button, a, input, label")) return;
      event.currentTarget.querySelector<HTMLElement>('[data-slot="file-upload-trigger"]')?.focus();
      open();
    },
    onDragEnter: onDrag,
    onDragOver: onDrag,
    onDragLeave: (event: DragEvent<HTMLDivElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
    },
    onDrop: (event: DragEvent<HTMLDivElement>) => {
      if (!event.dataTransfer.types.includes("Files")) return;
      event.preventDefault();
      setDragging(false);
      if (!disabled) uploads.add(Array.from(event.dataTransfer.files));
    },
    onPaste: (event: ClipboardEvent<HTMLDivElement>) => {
      const files = Array.from(event.clipboardData.files);
      if (disabled || files.length === 0) return;
      event.preventDefault();
      uploads.add(files);
    },
    children: children ?? <DropzoneContent entry={entry} />,
  };
  return useRender({
    defaultTagName: "div",
    render,
    ref: shake,
    // Found by this, so it stays.
    props: { ...mergeProps<"div">(defaults, props), "data-slot": "file-upload-dropzone" },
  });
}

/** The Dropzone's own content. The Trigger keeps its place, so it keeps focus as files come. */
function DropzoneContent({ entry }: { entry: FileUploadEntry | undefined }): ReactElement {
  const item = useMemo(() => (entry ? { entry, layout: "image" as const } : null), [entry]);
  return (
    <>
      {entry ? (
        <LayoutContext value="image">
          <FileUploadItem entry={entry} render={<div />} />
        </LayoutContext>
      ) : (
        <>
          <span data-slot="file-upload-icon" className={fileUploadSlots.icon} aria-hidden="true">
            {UPLOAD}
          </span>
          <FileUploadTitle />
          <FileUploadDescription />
        </>
      )}
      <span
        data-slot="file-upload-actions"
        data-filled={entry ? "" : undefined}
        className={fileUploadSlots.actions}
      >
        <FileUploadTrigger />
        {item ? (
          <ItemContext value={item}>
            <FileUploadItemRemove />
          </ItemContext>
        ) : null}
      </span>
    </>
  );
}

export interface FileUploadTitleProps extends Omit<useRender.ComponentProps<"p">, "className"> {
  className?: string | undefined;
}

/** The Dropzone's heading. */
export function FileUploadTitle({
  className,
  render,
  ref,
  ...props
}: FileUploadTitleProps): ReactElement {
  const { text, multiple } = useRoot();
  const defaults = {
    "data-slot": "file-upload-title",
    className: cn(fileUploadSlots.title, className),
    children: text.title(multiple),
  };
  return useRender({
    defaultTagName: "p",
    render,
    ref,
    props: mergeProps<"p">(defaults, props),
  });
}

export interface FileUploadDescriptionProps
  extends Omit<useRender.ComponentProps<"p">, "className"> {
  className?: string | undefined;
}

/** The limits in words; the Trigger is described by it. */
export function FileUploadDescription({
  className,
  render,
  ref,
  ...props
}: FileUploadDescriptionProps): ReactElement {
  const { text, locale, accept, maxSize, maxFiles, multiple, descriptionId, setDescribed } =
    useRoot();
  useEffect(() => {
    setDescribed(true);
    return () => setDescribed(false);
  }, [setDescribed]);
  const defaults = {
    "data-slot": "file-upload-description",
    className: cn(fileUploadSlots.description, className),
    id: descriptionId,
    children: text.limits({
      types: typesOf(accept, text.images),
      maxSize: maxSize === undefined ? undefined : formatBytes(maxSize, locale),
      maxFiles: multiple ? maxFiles : 1,
    }),
  };
  return useRender({
    defaultTagName: "p",
    render,
    ref,
    props: mergeProps<"p">(defaults, props),
  });
}

export interface FileUploadTriggerProps extends ButtonProps {}

/** The button that opens the file dialog: a small secondary Button. */
export function FileUploadTrigger({
  children,
  className,
  onClick,
  ...props
}: FileUploadTriggerProps): ReactElement {
  const { text, multiple, image, uploads, disabled, open, labelledBy, describedBy, ...root } =
    useRoot();
  const own = useId();
  const word = image && uploads.entries.length > 0 ? text.replace : text.browse(multiple);
  const description = [root.described ? root.descriptionId : undefined, describedBy]
    .filter(Boolean)
    .join(" ");
  return (
    <Button
      variant="secondary"
      size="sm"
      id={own}
      // A Field's label names it, along with its own words.
      aria-labelledby={labelledBy ? `${labelledBy} ${own}` : undefined}
      aria-describedby={description || undefined}
      {...props}
      // Found by this, so it stays.
      data-slot="file-upload-trigger"
      className={cn(fileUploadSlots.trigger, className)}
      disabled={disabled || props.disabled}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) open();
      }}
    >
      {children ?? word}
    </Button>
  );
}

export interface FileUploadListProps
  extends Omit<useRender.ComponentProps<"ul">, "className" | "children"> {
  className?: string | undefined;
  /** Rows, or a grid of square thumbnails. @default "list" */
  layout?: FileUploadListLayout | undefined;
  /** Your own Item for each entry, or any nodes. @default an Item for each entry */
  children?: ReactNode | ((entry: FileUploadEntry) => ReactNode);
}

/** The files, one Item each. It draws nothing while there are none. */
export function FileUploadList({
  layout = "list",
  className,
  children,
  render,
  ref,
  ...props
}: FileUploadListProps): ReactElement | null {
  const { uploads, text } = useRoot();
  const items =
    typeof children === "function" || children === undefined
      ? uploads.entries.map((entry) => (
          <ItemKey key={entry.id}>
            {children ? children(entry) : <FileUploadItem entry={entry} />}
          </ItemKey>
        ))
      : children;
  const defaults = {
    "data-slot": "file-upload-list",
    "data-layout": layout,
    className: cn(fileUploadSlots.list, className),
    // With list-style none, Safari drops the list role unless it is set.
    role: "list",
    "aria-label": text.list,
    children: items,
  };
  const element = useRender({
    defaultTagName: "ul",
    render,
    ref,
    props: mergeProps<"ul">(defaults, props),
  });
  if (uploads.entries.length === 0 && (children === undefined || typeof children === "function")) {
    return null;
  }
  return <LayoutContext value={layout}>{element}</LayoutContext>;
}

/** Keys what a List's render function returns, so it needs no key of its own. */
function ItemKey({ children }: { children: ReactNode }): ReactNode {
  return children;
}

export interface FileUploadItemProps extends Omit<useRender.ComponentProps<"li">, "className"> {
  className?: string | undefined;
  entry: FileUploadEntry;
}

/**
 * One file. Without children it draws the preview, the name, the status, the progress bar, and the
 * Retry and Remove buttons.
 */
export function FileUploadItem({
  entry,
  className,
  children,
  render,
  ref,
  ...props
}: FileUploadItemProps): ReactElement {
  const { uploads, leaving, drop } = useRoot();
  const layout = useContext(LayoutContext);
  const item = useMemo(() => ({ entry, layout }), [entry, layout]);
  const node = useRef<HTMLLIElement | null>(null);
  const merged = useMergedRefs<HTMLLIElement>(node, ref);
  const out = leaving.has(entry.id);

  // It leaves first, then the entry goes.
  const finish = useRef(drop);
  useBeforePaint(() => {
    finish.current = drop;
  });
  useEffect(() => {
    const el = node.current;
    if (!out || !el) return;
    let live = true;
    Promise.allSettled(el.getAnimations().map((animation) => animation.finished)).then(() => {
      if (live) finish.current(entry.id);
    });
    return () => {
      live = false;
    };
  }, [out, entry.id]);

  const defaults = {
    className: cn(fileUploadSlots.item, className),
    "data-layout": layout,
    "data-status": entry.status,
    "data-entering": uploads.fresh.has(entry.id) ? "" : undefined,
    "data-ending-style": out ? "" : undefined,
    children: children ?? (
      <>
        <FileUploadItemPreview />
        <span data-slot="file-upload-item-body" className={fileUploadSlots.itemBody}>
          <FileUploadItemName />
          <FileUploadItemStatus />
          <FileUploadItemProgress />
        </span>
        {layout === "image" ? (
          <FileUploadItemRetry />
        ) : (
          <span data-slot="file-upload-item-actions" className={fileUploadSlots.itemActions}>
            <FileUploadItemRetry />
            <FileUploadItemRemove />
          </span>
        )}
      </>
    ),
  };
  const element = useRender({
    defaultTagName: "li",
    render,
    ref: merged,
    // Found by this, so it stays.
    props: { ...mergeProps<"li">(defaults, props), "data-slot": "file-upload-item" },
  });
  return <ItemContext value={item}>{element}</ItemContext>;
}

export interface FileUploadItemPreviewProps
  extends Omit<useRender.ComponentProps<"span">, "className"> {
  className?: string | undefined;
}

/** The address an image is shown from: the entry's own, or one made for its file. */
function useImageUrl(entry: FileUploadEntry, known: boolean): string | undefined {
  const { file, url } = entry;
  const image = known || isImage(entry);
  const [made, setMade] = useState<string>();
  useEffect(() => {
    if (url || !file || !image) return;
    const next = URL.createObjectURL(file);
    setMade(next);
    return () => {
      URL.revokeObjectURL(next);
      setMade(undefined);
    };
  }, [file, url, image]);
  return image ? (url ?? made) : undefined;
}

/** A thumbnail of an image, or a file icon. */
export function FileUploadItemPreview({
  className,
  render,
  ref,
  ...props
}: FileUploadItemPreviewProps): ReactElement {
  const { entry, layout } = useItem();
  // Where only an image can be chosen, the entry is one, whatever its name says.
  const url = useImageUrl(entry, useRoot().image);
  // An image the browser cannot draw keeps the file icon.
  const [broken, setBroken] = useState<string>();
  const src = url === broken ? undefined : url;
  const defaults = {
    "data-slot": "file-upload-item-preview",
    "data-layout": layout,
    "data-kind": src ? "image" : "file",
    "aria-hidden": true,
    className: cn(fileUploadSlots.itemPreview, className),
    children: src ? (
      <img
        key={src}
        data-slot="file-upload-item-image"
        className={fileUploadSlots.itemImage}
        src={src}
        alt=""
        draggable={false}
        onError={() => setBroken(src)}
      />
    ) : (
      FILE
    ),
  };
  return useRender({
    defaultTagName: "span",
    render,
    ref,
    props: mergeProps<"span">(defaults, props),
  });
}

export interface FileUploadItemNameProps
  extends Omit<useRender.ComponentProps<"span">, "className"> {
  className?: string | undefined;
}

/** The file's name. */
export function FileUploadItemName({
  className,
  render,
  ref,
  ...props
}: FileUploadItemNameProps): ReactElement {
  const { entry, layout } = useItem();
  const defaults = {
    "data-slot": "file-upload-item-name",
    "data-layout": layout,
    className: cn(fileUploadSlots.itemName, className),
    title: entry.name,
    children: entry.name,
  };
  return useRender({
    defaultTagName: "span",
    render,
    ref,
    props: mergeProps<"span">(defaults, props),
  });
}

export interface FileUploadItemStatusProps
  extends Omit<useRender.ComponentProps<"span">, "className"> {
  className?: string | undefined;
}

/** The size and how the upload stands, or why it failed. Your children replace them. */
export function FileUploadItemStatus({
  className,
  render,
  ref,
  children,
  ...props
}: FileUploadItemStatusProps): ReactElement {
  const { text, locale } = useRoot();
  const { entry, layout } = useItem();
  const percent =
    entry.status === "uploading" && entry.progress !== null
      ? formatPercent(entry.progress, locale)
      : undefined;
  const words =
    entry.status === "error"
      ? (entry.error ?? text.failed)
      : [
          entry.size === undefined ? "" : formatBytes(entry.size, locale),
          entry.status === "done" ? text.done : percent,
        ]
          .filter(Boolean)
          .join(" · ");
  const defaults = {
    "data-slot": "file-upload-item-status",
    "data-layout": layout,
    "data-status": entry.status,
    className: cn(fileUploadSlots.itemStatus, className),
    children: children ?? words,
  };
  return useRender({
    defaultTagName: "span",
    render,
    ref,
    props: mergeProps<"span">(defaults, props),
  });
}

export interface FileUploadItemProgressProps extends Omit<ProgressRootProps, "value"> {}

/** A small Progress, only while the file uploads. */
export function FileUploadItemProgress({
  className,
  ...props
}: FileUploadItemProgressProps): ReactElement | null {
  const { text } = useRoot();
  const { entry } = useItem();
  if (entry.status !== "uploading") return null;
  return (
    <ProgressRoot
      size="sm"
      aria-label={text.uploading(entry.name)}
      {...props}
      data-slot="file-upload-item-progress"
      className={cn(fileUploadSlots.itemProgress, className)}
      value={entry.progress === null ? null : entry.progress * 100}
    />
  );
}

export interface FileUploadItemRetryProps extends ButtonProps {}

/** Sends a failed file again. */
export function FileUploadItemRetry({
  children,
  className,
  onClick,
  ...props
}: FileUploadItemRetryProps): ReactElement | null {
  const { uploads, text, disabled } = useRoot();
  const { entry, layout } = useItem();
  if (entry.status !== "error" || !entry.file) return null;
  return (
    <Button
      variant="secondary"
      size="sm"
      aria-label={text.retryName(entry.name)}
      startIcon={RETRY}
      {...props}
      data-slot="file-upload-item-retry"
      data-layout={layout}
      className={cn(fileUploadSlots.itemRetry, className)}
      disabled={disabled || props.disabled}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        // The button goes with the error, so focus moves to the file's Remove.
        const item = event.currentTarget.closest('[data-slot="file-upload-item"]');
        const zone = event.currentTarget.closest('[data-slot="file-upload-dropzone"]');
        (zone ?? item)
          ?.querySelector<HTMLElement>('[data-slot="file-upload-item-remove"]')
          ?.focus();
        uploads.retry(entry.id);
      }}
    >
      {children ?? text.retry}
    </Button>
  );
}

export interface FileUploadItemRemoveProps extends Omit<IconButtonProps, "icon" | "aria-label"> {
  icon?: IconButtonProps["icon"];
  "aria-label"?: string | undefined;
}

/** Takes the file out, and stops its upload. */
export function FileUploadItemRemove({
  icon = X_GLYPH,
  className,
  onClick,
  "aria-label": label,
  ...props
}: FileUploadItemRemoveProps): ReactElement {
  const { text, disabled, remove } = useRoot();
  const { entry, layout } = useItem();
  return (
    <IconButton
      size="sm"
      {...props}
      aria-label={label ?? text.remove(entry.name)}
      icon={icon}
      // Found by this, so it stays.
      data-slot="file-upload-item-remove"
      data-layout={layout}
      className={cn(fileUploadSlots.itemRemove, className)}
      disabled={disabled || props.disabled}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) remove(entry.id, event.currentTarget);
      }}
    />
  );
}

export interface FileUploadRejectionsProps
  extends Omit<useRender.ComponentProps<"ul">, "className"> {
  className?: string | undefined;
}

/** Why the files last chosen were not taken. It draws nothing while there are none. */
export function FileUploadRejections({
  className,
  render,
  ref,
  ...props
}: FileUploadRejectionsProps): ReactElement | null {
  const { uploads } = useRoot();
  const defaults = {
    "data-slot": "file-upload-rejections",
    className: cn(fileUploadSlots.rejections, className),
    role: "list",
    // Two files with one name and one fault would say the same line twice.
    children: [...new Set(uploads.rejections.map((rejection) => rejection.message))].map(
      (message) => (
        <li key={message} data-slot="file-upload-rejection" className={fileUploadSlots.rejection}>
          {message}
        </li>
      ),
    ),
  };
  const element = useRender({
    defaultTagName: "ul",
    render,
    ref,
    props: mergeProps<"ul">(defaults, props),
  });
  return uploads.rejections.length > 0 ? element : null;
}

export declare namespace FileUploadRoot {
  type Props = FileUploadRootProps;
}
export declare namespace FileUploadDropzone {
  type Props = FileUploadDropzoneProps;
}
export declare namespace FileUploadTitle {
  type Props = FileUploadTitleProps;
}
export declare namespace FileUploadDescription {
  type Props = FileUploadDescriptionProps;
}
export declare namespace FileUploadTrigger {
  type Props = FileUploadTriggerProps;
}
export declare namespace FileUploadList {
  type Props = FileUploadListProps;
}
export declare namespace FileUploadItem {
  type Props = FileUploadItemProps;
}
export declare namespace FileUploadItemPreview {
  type Props = FileUploadItemPreviewProps;
}
export declare namespace FileUploadItemName {
  type Props = FileUploadItemNameProps;
}
export declare namespace FileUploadItemStatus {
  type Props = FileUploadItemStatusProps;
}
export declare namespace FileUploadItemProgress {
  type Props = FileUploadItemProgressProps;
}
export declare namespace FileUploadItemRetry {
  type Props = FileUploadItemRetryProps;
}
export declare namespace FileUploadItemRemove {
  type Props = FileUploadItemRemoveProps;
}
export declare namespace FileUploadRejections {
  type Props = FileUploadRejectionsProps;
}
