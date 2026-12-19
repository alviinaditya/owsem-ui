// Generated from components/combobox by scripts/build-tailwind.ts; do not edit.
import { type Context, createContext } from "react";
import type { ComboboxSize } from "./combobox-variants";

/** The size the Root sets, for the parts in the field and in the popup (which is in a portal). */
export const ComboboxSizeContext: Context<ComboboxSize> = createContext<ComboboxSize>("md");
/** Inside a Positioner; a Popup outside one draws its own. */
export const ComboboxPlacedContext: Context<boolean> = createContext(false);
