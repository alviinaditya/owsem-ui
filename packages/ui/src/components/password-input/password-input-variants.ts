// No "use client": a Password Input's classes can be used from Server Components.
import { cn } from "../../core/cn";

export type PasswordInputSize = "sm" | "md" | "lg";

export interface PasswordInputVariantProps {
  /** Input's sizes: 32, 40, or 48 px tall. @default "md" */
  size?: PasswordInputSize | undefined;
}

const sizeClass: Record<PasswordInputSize, string> = {
  sm: "ow-password-input--sm",
  md: "ow-password-input--md",
  lg: "ow-password-input--lg",
};

/** The root's classes: it holds the Input and places the toggle over its end. */
export function passwordInputVariants({ size = "md" }: PasswordInputVariantProps = {}): string {
  return cn("ow-password-input", sizeClass[size]);
}

/**
 * The classes of the inner parts. The input is an Input and the toggle an IconButton, so each
 * also carries that component's own classes.
 */
export const passwordInputSlots = {
  input: "ow-password-input__input",
  toggle: "ow-password-input__toggle",
  strength: "ow-password-input__strength",
  status: "ow-password-input__status",
  requirements: "ow-password-input__requirements",
  requirementList: "ow-password-input__requirement-list",
  requirement: "ow-password-input__requirement",
  requirementIcon: "ow-password-input__requirement-icon",
  requirementCircle: "ow-password-input__requirement-circle",
  requirementCheck: "ow-password-input__requirement-check",
  requirementLabel: "ow-password-input__requirement-label",
  requirementState: "ow-password-input__requirement-state",
} as const;
