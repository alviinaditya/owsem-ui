// No "use client": a Select Panel's classes can be used from Server Components.
import type { ButtonSize, ButtonVariant } from "../button/button-variants";

export type SelectPanelSize = ButtonSize;
export type SelectPanelTriggerVariant = ButtonVariant;

/** The classes of the parts. The popup, list, and items also carry Combobox's. */
export const selectPanelSlots: Record<
  | "trigger"
  | "value"
  | "label"
  | "pick"
  | "more"
  | "popup"
  | "search"
  | "searchIcon"
  | "input"
  | "list"
  | "empty"
  | "item"
  | "content"
  | "create"
  | "createIcon",
  string
> = {
  trigger: "ow-select-panel__trigger",
  value: "ow-select-panel__value",
  label: "ow-select-panel__label",
  pick: "ow-select-panel__pick",
  more: "ow-select-panel__more",
  popup: "ow-select-panel__popup",
  search: "ow-select-panel__search",
  searchIcon: "ow-select-panel__search-icon",
  input: "ow-select-panel__input",
  list: "ow-select-panel__list",
  empty: "ow-select-panel__empty",
  item: "ow-select-panel__item",
  content: "ow-select-panel__content",
  create: "ow-select-panel__create",
  createIcon: "ow-select-panel__create-icon",
};
