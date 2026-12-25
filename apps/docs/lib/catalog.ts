/**
 * Every v1.0 component, in PRD order: Base phases 1 to 3, then Owsem components. Base is the
 * standard components every app needs, built on Base UI where Base UI has a primitive; Owsem is
 * OwsemUI's own, beyond those (PRD, principle 3). The docs sidebar, index, and component routes and
 * the registry build read it. Descriptions live in the dictionaries. Run by Node too
 * (build-registry.ts): erasable TypeScript only.
 */

export type Family = "base" | "owsem";
export type Category = "action" | "form" | "overlay" | "navigation" | "disclosure" | "display";
export type Expression = "lumen" | "kinetic" | "tactile" | "surface";

export interface CatalogEntry {
  /** URL slug and registry item name. */
  name: string;
  title: string;
  family: Family;
  category: Category;
  /** Base phase; Owsem components have none. */
  phase?: 1 | 2 | 3;
  /** Expressions (PRD, Owsem scope): Base may have Tactile and Kinetic; Lumen and Surface are Owsem's. */
  expressions?: readonly Expression[];
  /** "planned" shows a Coming soon page; the others need examples and a packages/ui folder. */
  status: "planned" | "prototype" | "done";
}

export const CATEGORIES: readonly Category[] = [
  "action",
  "form",
  "overlay",
  "navigation",
  "disclosure",
  "display",
];

// biome-ignore format: one row per component reads like the PRD tables
export const catalog = [
  { name: "button", title: "Button", family: "base", category: "action", phase: 1, expressions: ["tactile"], status: "prototype" },
  { name: "separator", title: "Separator", family: "base", category: "display", phase: 1, status: "prototype" },
  { name: "kbd", title: "Kbd", family: "base", category: "display", phase: 1, status: "prototype" },
  { name: "field", title: "Field", family: "base", category: "form", phase: 1, status: "prototype" },
  { name: "fieldset", title: "Fieldset", family: "base", category: "form", phase: 1, status: "prototype" },
  { name: "form", title: "Form", family: "base", category: "form", phase: 1, status: "prototype" },
  { name: "input", title: "Input", family: "base", category: "form", phase: 1, status: "prototype" },
  { name: "checkbox", title: "Checkbox", family: "base", category: "form", phase: 1, status: "prototype" },
  { name: "radio-group", title: "Radio Group", family: "base", category: "form", phase: 1, expressions: ["tactile"], status: "prototype" },
  { name: "switch", title: "Switch", family: "base", category: "form", phase: 1, expressions: ["tactile"], status: "prototype" },
  { name: "select", title: "Select", family: "base", category: "form", phase: 1, status: "prototype" },
  { name: "dialog", title: "Dialog", family: "base", category: "overlay", phase: 1, status: "prototype" },
  { name: "popover", title: "Popover", family: "base", category: "overlay", phase: 1, status: "prototype" },
  { name: "tooltip", title: "Tooltip", family: "base", category: "overlay", phase: 1, status: "prototype" },
  { name: "menu", title: "Menu", family: "base", category: "navigation", phase: 1, status: "prototype" },
  { name: "tabs", title: "Tabs", family: "base", category: "navigation", phase: 1, expressions: ["kinetic"], status: "prototype" },
  { name: "scroll-area", title: "Scroll Area", family: "base", category: "display", phase: 1, status: "prototype" },
  { name: "toggle", title: "Toggle", family: "base", category: "action", phase: 2, status: "prototype" },
  { name: "toggle-group", title: "Toggle Group", family: "base", category: "action", phase: 2, expressions: ["tactile", "kinetic"], status: "prototype" },
  { name: "toolbar", title: "Toolbar", family: "base", category: "action", phase: 2, status: "prototype" },
  { name: "checkbox-group", title: "Checkbox Group", family: "base", category: "form", phase: 2, status: "prototype" },
  { name: "number-field", title: "Number Field", family: "base", category: "form", phase: 2, status: "prototype" },
  { name: "slider", title: "Slider", family: "base", category: "form", phase: 2, expressions: ["tactile", "kinetic"], status: "prototype" },
  { name: "combobox", title: "Combobox", family: "base", category: "form", phase: 2, status: "prototype" },
  { name: "autocomplete", title: "Autocomplete", family: "base", category: "form", phase: 2, status: "prototype" },
  { name: "alert-dialog", title: "Alert Dialog", family: "base", category: "overlay", phase: 2, status: "prototype" },
  { name: "toast", title: "Toast", family: "base", category: "overlay", phase: 2, expressions: ["kinetic"], status: "prototype" },
  { name: "accordion", title: "Accordion", family: "base", category: "disclosure", phase: 2, expressions: ["kinetic"], status: "prototype" },
  { name: "collapsible", title: "Collapsible", family: "base", category: "disclosure", phase: 2, status: "prototype" },
  { name: "otp-field", title: "OTP Field", family: "base", category: "form", phase: 3, status: "prototype" },
  { name: "file-upload", title: "File Upload", family: "base", category: "form", phase: 3, status: "prototype" },
  { name: "drawer", title: "Drawer", family: "base", category: "overlay", phase: 3, status: "prototype" },
  { name: "preview-card", title: "Preview Card", family: "base", category: "overlay", phase: 3, status: "prototype" },
  { name: "context-menu", title: "Context Menu", family: "base", category: "navigation", phase: 3, status: "prototype" },
  { name: "menubar", title: "Menubar", family: "base", category: "navigation", phase: 3, status: "prototype" },
  { name: "navigation-menu", title: "Navigation Menu", family: "base", category: "navigation", phase: 3, status: "prototype" },
  { name: "avatar", title: "Avatar", family: "base", category: "display", phase: 3, status: "prototype" },
  { name: "progress", title: "Progress", family: "base", category: "display", phase: 3, status: "prototype" },
  { name: "meter", title: "Meter", family: "base", category: "display", phase: 3, status: "prototype" },
  { name: "badge", title: "Badge", family: "base", category: "display", phase: 3, status: "prototype" },
  { name: "status-dot", title: "Status Dot", family: "base", category: "display", phase: 3, status: "prototype" },
  { name: "skeleton", title: "Skeleton", family: "base", category: "display", phase: 3, status: "prototype" },
  { name: "chart", title: "Chart", family: "base", category: "display", phase: 3, status: "prototype" },
  { name: "pie-chart", title: "Pie Chart", family: "base", category: "display", phase: 3, status: "prototype" },
  { name: "spinner", title: "Spinner", family: "base", category: "display", phase: 3, status: "prototype" },
  { name: "card", title: "Card", family: "base", category: "display", phase: 3, status: "prototype" },
  { name: "empty-state", title: "Empty State", family: "base", category: "display", phase: 3, status: "prototype" },
  { name: "alert", title: "Alert", family: "base", category: "display", phase: 3, status: "prototype" },
  { name: "breadcrumb", title: "Breadcrumb", family: "base", category: "navigation", phase: 3, status: "prototype" },
  { name: "pagination", title: "Pagination", family: "base", category: "navigation", phase: 3, expressions: ["tactile"], status: "prototype" },
  { name: "textarea", title: "Textarea", family: "base", category: "form", phase: 3, status: "prototype" },
  { name: "numpad", title: "Numpad", family: "base", category: "form", phase: 3, expressions: ["tactile"], status: "prototype" },
  { name: "calendar", title: "Calendar", family: "base", category: "form", phase: 3, expressions: ["kinetic"], status: "prototype" },
  { name: "date-picker", title: "Date Picker", family: "base", category: "form", phase: 3, status: "prototype" },
  { name: "date-range-picker", title: "Date Range Picker", family: "base", category: "form", phase: 3, status: "prototype" },
  { name: "sidebar", title: "Sidebar", family: "owsem", category: "navigation", status: "prototype" },
  { name: "tree-rail-nav", title: "Tree Rail Nav", family: "owsem", category: "navigation", expressions: ["kinetic"], status: "prototype" },
  { name: "lumen-rail-nav", title: "Lumen Rail Nav", family: "owsem", category: "navigation", expressions: ["lumen", "kinetic"], status: "prototype" },
  { name: "command-menu", title: "Command Menu", family: "owsem", category: "navigation", expressions: ["kinetic", "surface"], status: "prototype" },
  { name: "number-ticker", title: "Number Ticker", family: "owsem", category: "display", expressions: ["kinetic"], status: "prototype" },
  { name: "spotlight-card", title: "Spotlight Card", family: "owsem", category: "display", expressions: ["surface", "lumen"], status: "prototype" },
  { name: "color-picker", title: "Color Picker", family: "owsem", category: "form", expressions: ["tactile"], status: "prototype" },
  { name: "table-of-contents", title: "Table of Contents", family: "owsem", category: "navigation", expressions: ["kinetic"], status: "prototype" },
  { name: "icon-morph", title: "Icon Morph", family: "owsem", category: "display", expressions: ["kinetic"], status: "prototype" },
  { name: "copy-button", title: "Copy Button", family: "owsem", category: "action", expressions: ["kinetic"], status: "prototype" },
  { name: "code-block", title: "Code Block", family: "owsem", category: "display", expressions: ["kinetic"], status: "prototype" },
  { name: "table", title: "Table", family: "owsem", category: "display", status: "prototype" },
  { name: "progress-steps", title: "Progress Steps", family: "owsem", category: "display", expressions: ["kinetic"], status: "prototype" },
  { name: "tag-input", title: "Tag Input", family: "owsem", category: "form", expressions: ["kinetic"], status: "prototype" },
  { name: "password-input", title: "Password Input", family: "owsem", category: "form", expressions: ["kinetic"], status: "prototype" },
  { name: "search-input", title: "Search Input", family: "owsem", category: "form", status: "prototype" },
  { name: "mention-input", title: "Mention Input", family: "owsem", category: "form", status: "prototype" },
  { name: "relative-time", title: "Relative Time", family: "owsem", category: "display", status: "prototype" },
  { name: "activity-feed", title: "Activity Feed", family: "owsem", category: "display", status: "prototype" },
] as const satisfies readonly CatalogEntry[];

export type ComponentName = (typeof catalog)[number]["name"];

export const FAMILIES: readonly Family[] = ["base", "owsem"];

/** The order the sidebar lists components in: Base, then Owsem, each by title. Previous and next follow it. */
export const readingOrder = FAMILIES.flatMap((family) =>
  catalog
    .filter((entry) => entry.family === family)
    .sort((a, b) => a.title.localeCompare(b.title, "en")),
);

export const isAvailable = (entry: CatalogEntry): boolean => entry.status !== "planned";

/** Base UI docs for components built on a Base UI counterpart. */
export const baseUiUrl = (entry: CatalogEntry): string | undefined =>
  entry.family === "owsem" ? undefined : `https://base-ui.com/react/components/${entry.name}`;
