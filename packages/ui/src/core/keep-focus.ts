import type { MouseEvent } from "react";

/** A press on a button beside an input leaves the focus, and so the caret, in the input. */
export const keepFocus = (event: MouseEvent<HTMLElement>): void => event.preventDefault();
