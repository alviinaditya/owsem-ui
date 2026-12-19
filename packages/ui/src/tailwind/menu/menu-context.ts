// Generated from components/menu by scripts/build-tailwind.ts; do not edit.
import { type Context, createContext } from "react";
import type { MenuSize } from "./menu-variants";

/**
 * What a menu's parts share: whether it is modal (a backdrop takes outside presses and the page's
 * scroll is locked), and the popup's size.
 */
export interface MenuModal {
  modal: boolean;
  hover: boolean;
  open: boolean;
  size: MenuSize;
}
export const NOT_MODAL: MenuModal = { modal: false, hover: false, open: false, size: "md" };
export const MenuModalContext: Context<MenuModal> = createContext(NOT_MODAL);

/**
 * Set by Menubar to its size: its menus leave `modal` and the backdrop to Base UI, which cuts the
 * bar out, and their popups take the bar's size.
 */
export const MenubarMenuContext: Context<MenuSize | false> = createContext<MenuSize | false>(false);
