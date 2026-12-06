// Generated from components/progress-steps by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { createContext, type ReactElement, type ReactNode, useContext, useMemo } from "react";
import { cn } from "../lib/cn";
import {
  type ProgressStepStatus,
  type ProgressStepsOrientation,
  progressStepsSlots,
} from "./progress-steps-variants";

/** The words for each status, read after a step's label and shown by Status. */
export type ProgressStepsStatusLabels = Record<ProgressStepStatus, ReactNode>;

/** English, until the page passes its own. */
const defaultStatusLabels: ProgressStepsStatusLabels = {
  pending: "Pending",
  active: "In progress",
  done: "Done",
  failed: "Failed",
  skipped: "Skipped",
};

const LabelsContext = createContext<ProgressStepsStatusLabels>(defaultStatusLabels);

const OrientationContext = createContext<ProgressStepsOrientation>("vertical");

// The status of the Item a part is in.
const StatusContext = createContext<ProgressStepStatus>("pending");

const STATUSES: readonly ProgressStepStatus[] = ["pending", "active", "done", "failed", "skipped"];

// Lucide icons (ISC): check, x, and minus. Pending is a dot and active a quarter arc that turns.
const GLYPHS: Record<ProgressStepStatus, ReactNode> = {
  pending: <circle cx="12" cy="12" r="4" fill="currentColor" stroke="none" />,
  active: <path d="M21 12a9 9 0 0 0-9-9" />,
  done: <path d="M20 6 9 17l-5-5" />,
  failed: (
    <>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </>
  ),
  skipped: <path d="M5 12h14" />,
};

export interface ProgressStepsRootProps extends Omit<useRender.ComponentProps<"ol">, "className"> {
  className?: string | undefined;
  /** The words for each status, for screen readers and Status. English by default. */
  statusLabels?: Partial<ProgressStepsStatusLabels> | undefined;
  /**
   * Top to bottom, or side by side: the steps share the width, each with its words centered under
   * its marker. Side by side suits 3 to 6 short steps. @default "vertical"
   */
  orientation?: ProgressStepsOrientation | undefined;
}

/**
 * The steps of a long-running job (an install, a deploy), top to bottom or side by side, as an
 * ordered list. Each step's status comes from your data: the list never moves a step on by itself.
 */
export function ProgressStepsRoot({
  statusLabels,
  orientation = "vertical",
  className,
  render,
  ref,
  ...props
}: ProgressStepsRootProps): ReactElement {
  const pending = statusLabels?.pending;
  const active = statusLabels?.active;
  const done = statusLabels?.done;
  const failed = statusLabels?.failed;
  const skipped = statusLabels?.skipped;
  const labels = useMemo(
    () => ({
      pending: pending ?? defaultStatusLabels.pending,
      active: active ?? defaultStatusLabels.active,
      done: done ?? defaultStatusLabels.done,
      failed: failed ?? defaultStatusLabels.failed,
      skipped: skipped ?? defaultStatusLabels.skipped,
    }),
    [pending, active, done, failed, skipped],
  );
  const defaults = {
    "data-slot": "progress-steps",
    "data-orientation": orientation,
    className: cn(progressStepsSlots.root, className),
  };
  const element = useRender({
    defaultTagName: "ol",
    render,
    ref,
    props: mergeProps<"ol">(defaults, props),
  });
  return (
    <OrientationContext value={orientation}>
      <LabelsContext value={labels}>{element}</LabelsContext>
    </OrientationContext>
  );
}

export interface ProgressStepsItemProps extends Omit<useRender.ComponentProps<"li">, "className"> {
  className?: string | undefined;
  /** Where the step is. The active one is the list's current step. @default "pending" */
  status?: ProgressStepStatus | undefined;
}

/**
 * A step: its Marker, Label, and Description, joined to the next step by a hairline. It takes the
 * Root's `data-orientation`.
 */
export function ProgressStepsItem({
  status = "pending",
  className,
  render,
  ref,
  ...props
}: ProgressStepsItemProps): ReactElement {
  const orientation = useContext(OrientationContext);
  const defaults = {
    "data-slot": "progress-steps-item",
    className: cn(progressStepsSlots.item, className),
    "data-status": status,
    "data-orientation": orientation,
    "aria-current": status === "active" ? ("step" as const) : undefined,
  };
  const element = useRender({
    defaultTagName: "li",
    render,
    ref,
    props: mergeProps<"li">(defaults, props),
  });
  return <StatusContext value={status}>{element}</StatusContext>;
}

export interface ProgressStepsMarkerProps
  extends Omit<useRender.ComponentProps<"span">, "className" | "children"> {
  className?: string | undefined;
}

/**
 * The step's mark: a dot while pending, a turning arc while active, a check when done, a cross
 * when failed, a dash when skipped. A change of status cross-fades from one to the next. Hidden
 * from screen readers: the Label says the status.
 */
export function ProgressStepsMarker({
  className,
  render,
  ref,
  ...props
}: ProgressStepsMarkerProps): ReactElement {
  const status = useContext(StatusContext);
  const defaults = {
    "data-slot": "progress-steps-marker",
    "aria-hidden": true,
    className: cn(progressStepsSlots.marker, className),
    "data-status": status,
    children: STATUSES.map((glyph) => (
      <span
        key={glyph}
        className={progressStepsSlots.markerGlyph}
        data-glyph={glyph}
        data-visible={glyph === status ? "" : undefined}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {GLYPHS[glyph]}
        </svg>
      </span>
    )),
  };
  return useRender({
    defaultTagName: "span",
    render,
    ref,
    props: mergeProps<"span">(defaults, props),
  });
}

export interface ProgressStepsLabelProps
  extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

/**
 * The step's name. Screen readers hear the status after it, after a comma for a pause, from the
 * Root's `statusLabels`.
 */
export function ProgressStepsLabel({
  className,
  children,
  render,
  ref,
  ...props
}: ProgressStepsLabelProps): ReactElement {
  const status = useContext(StatusContext);
  const labels = useContext(LabelsContext);
  const defaults = {
    "data-slot": "progress-steps-label",
    className: cn(progressStepsSlots.label, className),
    children: (
      <>
        {children}
        <span className={progressStepsSlots.labelStatus}>, {labels[status]}</span>
      </>
    ),
  };
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(defaults, props),
  });
}

export interface ProgressStepsDescriptionProps
  extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

/** A small muted line under the label: a time, a message, what is happening now. */
export function ProgressStepsDescription({
  className,
  render,
  ref,
  ...props
}: ProgressStepsDescriptionProps): ReactElement {
  const defaults = {
    "data-slot": "progress-steps-description",
    className: cn(progressStepsSlots.description, className),
  };
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(defaults, props),
  });
}

export interface ProgressStepsStatusProps
  extends Omit<useRender.ComponentProps<"span">, "className"> {
  className?: string | undefined;
}

/**
 * The status word at the end of the step's first line, for a wide list such as one in a dialog;
 * side by side, it is the step's last line.
 * Without children it shows the Root's label for the status. Hidden from screen readers: the
 * Label already says it.
 */
export function ProgressStepsStatus({
  className,
  children,
  render,
  ref,
  ...props
}: ProgressStepsStatusProps): ReactElement {
  const status = useContext(StatusContext);
  const labels = useContext(LabelsContext);
  const defaults = {
    "data-slot": "progress-steps-status",
    "aria-hidden": true,
    className: cn(progressStepsSlots.status, className),
    children: children ?? labels[status],
  };
  return useRender({
    defaultTagName: "span",
    render,
    ref,
    props: mergeProps<"span">(defaults, props),
  });
}

export declare namespace ProgressStepsRoot {
  type Props = ProgressStepsRootProps;
}

export declare namespace ProgressStepsItem {
  type Props = ProgressStepsItemProps;
}

export declare namespace ProgressStepsMarker {
  type Props = ProgressStepsMarkerProps;
}

export declare namespace ProgressStepsLabel {
  type Props = ProgressStepsLabelProps;
}

export declare namespace ProgressStepsDescription {
  type Props = ProgressStepsDescriptionProps;
}

export declare namespace ProgressStepsStatus {
  type Props = ProgressStepsStatusProps;
}
