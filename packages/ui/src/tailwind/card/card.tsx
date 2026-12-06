// Generated from components/card by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import { type CardVariantProps, cardSlots, cardVariants } from "./card-variants";

export interface CardRootProps
  extends Omit<useRender.ComponentProps<"div">, "className">,
    CardVariantProps {
  className?: string | undefined;
}

/**
 * The card: a panel on the surface shadow, or a recessed well. Put a Header, Content, and Footer in
 * it; anything else directly inside runs to its sides, such as a list or a picture. Render it as a
 * link (`render={<a href="…" />}`) to make the whole card one target.
 */
export function CardRoot({
  variant = "default",
  size = "md",
  className,
  render,
  ref,
  ...props
}: CardRootProps): ReactElement {
  const defaults = {
    "data-slot": "card",
    className: cn(cardVariants({ variant, size }), className),
    "data-variant": variant,
    "data-size": size,
  };
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(defaults, props),
  });
}

export interface CardHeaderProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

/** The Title and Description, with an Action at the end of the first line. */
export function CardHeader({ className, render, ref, ...props }: CardHeaderProps): ReactElement {
  const defaults = { "data-slot": "card-header", className: cn(cardSlots.header, className) };
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(defaults, props),
  });
}

export interface CardTitleProps extends Omit<useRender.ComponentProps<"h3">, "className"> {
  className?: string | undefined;
}

/** The card's name: an `h3`. Render another heading level to fit the page's outline. */
export function CardTitle({ className, render, ref, ...props }: CardTitleProps): ReactElement {
  const defaults = { "data-slot": "card-title", className: cn(cardSlots.title, className) };
  return useRender({
    defaultTagName: "h3",
    render,
    ref,
    props: mergeProps<"h3">(defaults, props),
  });
}

export interface CardDescriptionProps extends Omit<useRender.ComponentProps<"p">, "className"> {
  className?: string | undefined;
}

/** A line or two under the Title, in the muted color. */
export function CardDescription({
  className,
  render,
  ref,
  ...props
}: CardDescriptionProps): ReactElement {
  const defaults = {
    "data-slot": "card-description",
    className: cn(cardSlots.description, className),
  };
  return useRender({
    defaultTagName: "p",
    render,
    ref,
    props: mergeProps<"p">(defaults, props),
  });
}

export interface CardActionProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

/** A button or a link at the end of the Header, level with the Title. */
export function CardAction({ className, render, ref, ...props }: CardActionProps): ReactElement {
  const defaults = { "data-slot": "card-action", className: cn(cardSlots.action, className) };
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(defaults, props),
  });
}

export interface CardContentProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

/** The body, padded to the card's sides. */
export function CardContent({ className, render, ref, ...props }: CardContentProps): ReactElement {
  const defaults = { "data-slot": "card-content", className: cn(cardSlots.content, className) };
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(defaults, props),
  });
}

export interface CardFooterProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

/** A row at the bottom: buttons, or a short note in the muted color. */
export function CardFooter({ className, render, ref, ...props }: CardFooterProps): ReactElement {
  const defaults = { "data-slot": "card-footer", className: cn(cardSlots.footer, className) };
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(defaults, props),
  });
}

export declare namespace CardRoot {
  type Props = CardRootProps;
}

export declare namespace CardHeader {
  type Props = CardHeaderProps;
}

export declare namespace CardTitle {
  type Props = CardTitleProps;
}

export declare namespace CardDescription {
  type Props = CardDescriptionProps;
}

export declare namespace CardAction {
  type Props = CardActionProps;
}

export declare namespace CardContent {
  type Props = CardContentProps;
}

export declare namespace CardFooter {
  type Props = CardFooterProps;
}
