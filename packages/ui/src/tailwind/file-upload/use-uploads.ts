// Generated from components/file-upload by scripts/build-tailwind.ts; do not edit.
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useBeforePaint } from "../lib/use-before-paint";
import {
  accepts,
  entryOf,
  type FileUploadChangeDetails,
  type FileUploadEntry,
  type FileUploadRejection,
  type FileUploadText,
  type FileUploadUploadContext,
  type FileUploadValue,
  formatBytes,
} from "./files";

export interface UploadsOptions {
  value: readonly FileUploadValue[] | undefined;
  defaultValue: readonly FileUploadValue[] | undefined;
  onValueChange: ((value: FileUploadEntry[], details: FileUploadChangeDetails) => void) | undefined;
  onUpload: ((file: File, context: FileUploadUploadContext) => Promise<unknown>) | undefined;
  onFilesReject: ((rejections: FileUploadRejection[]) => void) | undefined;
  accept: string | undefined;
  maxSize: number | undefined;
  maxFiles: number | undefined;
  multiple: boolean;
  locale: Intl.LocalesArgument;
  text: FileUploadText;
}

export interface Uploads {
  entries: readonly FileUploadEntry[];
  rejections: readonly FileUploadRejection[];
  /** Ids added here, which enter with motion. */
  fresh: ReadonlySet<string>;
  /** The words a screen reader gets; `n` changes so the same words read again. */
  said: { n: number; words: string };
  add: (files: readonly File[]) => void;
  /** Stops the upload at once; `drop` takes the entry out, once it has left. */
  abort: (id: string) => void;
  drop: (id: string) => void;
  retry: (id: string) => void;
  reset: () => void;
}

const messageOf = (error: unknown): string =>
  error instanceof Error ? error.message : typeof error === "string" ? error : "";

/** The entries, their uploads, and what is said about them. */
export function useUploads(options: UploadsOptions): Uploads {
  const controlled = useMemo(() => options.value?.map(entryOf), [options.value]);
  const [own, setOwn] = useState<readonly FileUploadEntry[]>(() =>
    (options.defaultValue ?? []).map(entryOf),
  );
  const entries = controlled ?? own;
  const [rejections, setRejections] = useState<readonly FileUploadRejection[]>([]);
  const [fresh, setFresh] = useState<ReadonlySet<string>>(() => new Set());
  const [said, setSaid] = useState({ n: 0, words: "" });

  // Uploads report long after the render that started them, so they read the newest of these.
  const latest = useRef(entries);
  const props = useRef(options);
  useBeforePaint(() => {
    props.current = options;
    if (controlled) latest.current = controlled;
  });

  const controllers = useRef(new Map<string, AbortController>());
  const batch = useRef<{ done: string[]; failed: string[] }>({ done: [], failed: [] });
  const prefix = useId();
  const serial = useRef(0);

  const say = (words: string) => setSaid((prev) => ({ n: prev.n + 1, words }));

  const change = (
    next: (list: readonly FileUploadEntry[]) => FileUploadEntry[],
    reason: FileUploadChangeDetails["reason"],
  ) => {
    const list = next(latest.current);
    latest.current = list;
    setOwn(list);
    props.current.onValueChange?.(list, { reason });
  };

  const patch = (id: string, fields: Partial<FileUploadEntry>) =>
    change(
      (list) => list.map((entry) => (entry.id === id ? { ...entry, ...fields } : entry)),
      "upload",
    );

  /** Says how the uploads went, once none is running. */
  const settle = () => {
    const { done, failed } = batch.current;
    if (controllers.current.size > 0 || done.length + failed.length === 0) return;
    batch.current = { done: [], failed: [] };
    say(props.current.text.finished(done, failed));
  };

  const start = ({ id, name, file }: FileUploadEntry) => {
    const upload = props.current.onUpload;
    if (!file || !upload) return;
    const controller = new AbortController();
    controllers.current.set(id, controller);
    // A removed or replaced file's upload has nothing left to report.
    const live = () => controllers.current.get(id) === controller;
    const end = (fields: Partial<FileUploadEntry>, into: "done" | "failed") => {
      if (!live()) return;
      controllers.current.delete(id);
      batch.current[into].push(name);
      patch(id, fields);
      settle();
    };
    const run = async () =>
      upload(file, {
        id,
        signal: controller.signal,
        onProgress: (progress) => {
          if (!live()) return;
          patch(id, {
            progress: progress === null ? null : Math.min(1, Math.max(0, progress)),
          });
        },
      });
    run().then(
      () => end({ status: "done", progress: 1 }, "done"),
      (error: unknown) =>
        end({ status: "error", error: messageOf(error) || props.current.text.failed }, "failed"),
    );
  };

  const abort = (id: string) => {
    controllers.current.get(id)?.abort();
    controllers.current.delete(id);
  };

  const add = (files: readonly File[]) => {
    if (files.length === 0) return;
    const { accept, maxSize, maxFiles, multiple, locale, text, onUpload } = props.current;
    const current = latest.current;
    // One file at most: a new one takes the place of the old.
    const max = multiple ? maxFiles : 1;
    const room = max === undefined ? Infinity : multiple ? max - current.length : 1;
    const added: FileUploadEntry[] = [];
    const rejected: FileUploadRejection[] = [];
    for (const file of files) {
      const refuse = (reason: FileUploadRejection["reason"], message: string) =>
        rejected.push({ file, reason, message });
      if (!accepts(file, accept)) refuse("type", text.wrongType(file.name));
      else if (maxSize !== undefined && file.size > maxSize) {
        refuse("size", text.tooLarge(file.name, formatBytes(maxSize, locale)));
      } else if (added.length >= room) {
        refuse("count", text.tooMany(file.name, max as number));
      } else {
        added.push({
          id: `${prefix}${serial.current++}`,
          file,
          name: file.name,
          size: file.size,
          type: file.type,
          status: onUpload ? "uploading" : "ready",
          progress: onUpload ? null : 0,
        });
      }
    }
    setRejections(rejected);
    if (rejected.length > 0) props.current.onFilesReject?.(rejected);
    if (added.length > 0) {
      if (!multiple) for (const entry of current) abort(entry.id);
      setFresh(new Set(added.map((entry) => entry.id)));
      change((list) => (multiple ? [...list, ...added] : added), "add");
    }
    say(
      [
        added.length > 0 ? text.added(added.map((entry) => entry.name)) : "",
        ...rejected.map((rejection) => rejection.message),
      ]
        .filter(Boolean)
        .join(". "),
    );
    for (const entry of added) start(entry);
  };

  const drop = (id: string) => {
    const gone = latest.current.find((entry) => entry.id === id);
    if (!gone) return;
    abort(id);
    setRejections([]);
    change((list) => list.filter((entry) => entry.id !== id), "remove");
    say(props.current.text.removed(gone.name));
  };

  const retry = (id: string) => {
    const entry = latest.current.find((one) => one.id === id);
    if (!entry?.file) return;
    patch(id, { status: "uploading", progress: null, error: undefined });
    start(entry);
  };

  const reset = () => {
    for (const id of [...controllers.current.keys()]) abort(id);
    setRejections([]);
    change(() => (props.current.defaultValue ?? []).map(entryOf), "reset");
  };

  // An entry that a controlled value took out: its upload stops too.
  const seen = useRef<string[]>([]);
  useEffect(() => {
    const ids = new Set(entries.map((entry) => entry.id));
    for (const id of seen.current) {
      if (ids.has(id)) continue;
      controllers.current.get(id)?.abort();
      controllers.current.delete(id);
    }
    seen.current = [...ids];
  }, [entries]);

  useEffect(() => {
    const running = controllers.current;
    return () => {
      for (const controller of running.values()) controller.abort();
      running.clear();
    };
  }, []);

  // They read only refs and state setters, so the first render's serve for good.
  const [actions] = useState(() => ({ add, abort, drop, retry, reset }));

  return useMemo(
    () => ({ entries, rejections, fresh, said, ...actions }),
    [entries, rejections, fresh, said, actions],
  );
}
