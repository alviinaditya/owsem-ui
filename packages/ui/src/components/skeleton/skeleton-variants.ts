// No "use client": Server Components render a Skeleton.
import { cn } from "../../core/cn";

export type SkeletonVariant = "text" | "circle" | "rect";

export interface SkeletonVariantProps {
  /**
   * The shape: `rect` a box with the theme's corners, `circle` a disc (an avatar), `text` a stack
   * of lines, each as tall as a line of the text around it. @default "rect"
   */
  variant?: SkeletonVariant | undefined;
}

const variantClass: Record<SkeletonVariant, string> = {
  text: "ow-skeleton--text",
  circle: "ow-skeleton--circle",
  rect: "ow-skeleton--rect",
};

/** The root's classes. */
export function skeletonVariants({ variant = "rect" }: SkeletonVariantProps = {}): string {
  return cn("ow-skeleton", variantClass[variant]);
}

/** The classes of the inner parts. */
export const skeletonSlots = { line: "ow-skeleton__line" } as const;
