---
name: owsem-ui
description: Use OwsemUI, React components on Base UI from the npm package owsem-ui or the shadcn registry @owsem. Load when a project imports owsem-ui, has components/owsem/ or lib/owsem/, uses --ow-* tokens or @owsem/* registry items, or when the user asks to install, theme, or style OwsemUI components or which ones exist.
---

# OwsemUI

OwsemUI is a React component library built on [Base UI](https://base-ui.com). Base UI provides
behavior and accessibility; OwsemUI adds the styling, through `ow-*` classes and `--ow-*` tokens.
Components come in two families: **Base**, calm components for dashboards, and **Owsem**, with
richer motion and effects.

The library is early: most components are planned, not built. Never assume a component, prop,
token, or command exists; check the sources below first. A release may not be published yet: if
`owsem-ui` cannot be installed or `owsem.dev` cannot be reached, tell the user. Do not install a
similarly named package or another library instead.

## Sources of truth

1. **Registry index**: https://owsem.dev/r/registry.json lists every built component (items with
   `"type": "registry:ui"`). `https://owsem.dev/r/<name>.json` holds one item's files.
2. **Docs**: https://owsem.dev/en/docs for setup and `/en/docs/theming` for themes and tokens.
   https://owsem.dev/en lists components, and `https://owsem.dev/en/<name>` covers one (anatomy,
   states, keyboard, tokens, props). A page that says "Coming soon" is a component not built yet.
3. **Installed code**: `node_modules/owsem-ui/dist`, or `components/owsem/` and `lib/owsem/`.

Props follow the Base UI component of the same name (`https://base-ui.com/react/components/<name>`),
but the props table on the OwsemUI page is the final word.

## Install from npm

Requires React 19 (`react` and `react-dom` are peers). The package is ESM only. Use the
project's package manager.

```sh
pnpm add owsem-ui
```

The package's JavaScript never imports CSS, so load it once in the app entry (outside Next.js and
Vite, TypeScript 6 or 7 also needs `declare module "*.css";` in a `.d.ts` file):

```tsx
import "owsem-ui/styles.css"; // tokens plus every component's CSS
import { Separator } from "owsem-ui/base";
```

To load only what is used, import `owsem-ui/tokens.css` plus `owsem-ui/css/<name>.css` for each
component. Other entry points: `owsem-ui/owsem` (Owsem family),
`owsem-ui/components/<name>`, and `owsem-ui/core` (`DirectionProvider`, `useDirection`,
`CSPProvider`). With the npm package, take those from `owsem-ui/core`, not from `@base-ui/react`,
so the app shares OwsemUI's copy of Base UI; React context does not cross copies.

## Install from the shadcn registry

The code is copied into the project and becomes the user's. Use the project's runner (`npx`,
`pnpm dlx`, `bunx --bun`).

```sh
npx shadcn registry add @owsem=https://owsem.dev/r/{name}.json   # once per project
npx shadcn add @owsem/separator
```

Component files land in `components/owsem/<name>/`; the first one also adds the shared
`@owsem/core` item, `lib/owsem/tokens.css`, `lib/owsem/tailwind.css` (for Tailwind projects), and
the Core helpers the component imports, such as `lib/owsem/cn.ts`. Import `lib/owsem/tokens.css` once in the app's CSS entry; each
component imports its own CSS. Import components from the copy, such as
`@/components/owsem/separator`. The registry ships no providers: import them from
`@base-ui/react/direction-provider` and `@base-ui/react/csp-provider`, the copy the copied
components use.

Pick one path per project: if `components/owsem/` exists, import from there, not from `owsem-ui`.
To update a copy, preview with `npx shadcn add @owsem/<name> --diff` and keep the user's changes.

## Global setup

Base UI needs two global styles. Put them in the app's global CSS, on the app's real root element:

```css
.root { isolation: isolate; } /* portaled popups appear above the page */
body { position: relative; } /* backdrops in iOS Safari 26 and later */
```

## Theming

- **Themes**: without `data-theme`, the theme follows `prefers-color-scheme`. `data-theme="light"`
  or `data-theme="dark"` on `<html>` or any element forces a theme for that subtree.
- **Theme tokens**: every color, material, radius, and spring is an `--ow-*` theme token, such as
  `--ow-bg`, `--ow-fg`, `--ow-accent`, `--ow-hover`, `--ow-panel`, `--ow-raised-bg`, and
  `--ow-radius` (16px), `--ow-surface-shadow`, and `--ow-popup-shadow`; read `tokens.css` for the
  current names. `--ow-panel-shadow`, `--ow-raised-shadow`, and `--ow-pressed-shadow` are removed. They are the only tokens: components
  have none of their own. A token that differs by theme must be set for every case `tokens.css`
  covers, or the override leaks into the other theme:

  ```css
  :root,
  [data-theme="light"] { --ow-bg: #ffffff; }
  @media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --ow-bg: #0b0b0e; } }
  [data-theme="dark"] { --ow-bg: #0b0b0e; }
  :root { --ow-accent: #c9b8f0; } /* one value for both themes */
  ```

  `--ow-line` is not derived from other tokens: when changing neutrals such as `--ow-bg`, set it
  per theme too, so hairlines stay visible.
- **Materials**: lines only separate content, they never draw a shape. The light page is white and
  the controls on it are tints: fields, keys, and tracks are tints of `--ow-fg`
  (`color-mix(in oklab, var(--ow-fg) 6%, transparent)` for a field, 9% on hover), so they read on
  the page and on a white card alike. Only a wrapper, a container that holds other content
  (Toolbar, Code Block, Table, Color Picker's panel), has `--ow-surface-shadow`; a single control
  has none. The selected item of Toggle Group, Tabs, and Code Block is an accent tint with accent
  text. Control heights are 32, 40, and 48px (`sm`, `md`, `lg`), and a group that wraps items in
  a track is as tall as one control of its size. A state
  changes the tone, or shows the 2px focus ring, never an edge. A control has no edge by default
  (DP-6); `--ow-edge` is used only under `@media (prefers-contrast: more)`, where fields, Checkbox,
  Radio, and Switch get an inset 1px edge and popups an extra 1px ring. Popups use
  `--ow-raised-bg` with `--ow-popup-shadow`; only hairlines (`--ow-line`) stay.
- **Invalid**: a tint (`--ow-critical` 12%), the message, and one shake when an Input or Select
  trigger becomes invalid (a short opacity blink under reduced motion). Form shakes the first
  invalid field again on a submit that still fails.
- **Corners**: `--ow-radius` (10px by default) is the radius of every surface: controls, popups,
  tracks, panels. A part nested inside a padded one (a menu item, a segmented thumb, a switch's
  key) takes it less that padding, and Checkbox and Kbd take half. Set only `--ow-radius`; do not
  give inner parts a radius of their own or add the padding to the outer one.
- **One component**: set a theme token on the component, or on an element around it, to restyle
  only what is inside: `.sidebar { --ow-line: #b8b8c4; }`. For what no token covers, style the
  part with `className`, or in CSS by its class and data attributes.
- **Class names**: the root part is `.ow-<component>` and every other part
  `.ow-<component>__<part>` (BEM elements), such as `.ow-tree-rail-nav__label`. Variants and states
  are data attributes, never classes: Base UI's (`data-orientation`, `data-highlighted`, and
  `data-pressed` for a toggle that is on) and OwsemUI's (`data-variant`, `data-size`, `data-held`
  while held down). Rely only on the classes and attributes in a component's Anatomy table.
- **Layers**: tokens live in `@layer owsem.tokens` and component CSS in `@layer owsem.components`.
  Plain, unlayered app CSS always wins, so overrides need no `!important`.
- **Tailwind CSS v4**: import `owsem-ui/tailwind.css` first in the global CSS, before Tailwind,
  and load OwsemUI's CSS from that file, not from JavaScript (registry projects import
  `lib/owsem/tailwind.css` and `lib/owsem/tokens.css` by relative path at the same spots):

  ```css
  @import "owsem-ui/tailwind.css"; /* the layer order and the theme */
  @import "tailwindcss";
  @import "owsem-ui/styles.css";
  ```

  Its first line, `@layer theme, base, owsem, components, utilities;`, puts OwsemUI above
  preflight and below utilities, so utilities in `className` win; imported after `tailwindcss` it
  comes too late. It maps the theme tokens to utilities that read `var(--ow-*)`: colors
  (`bg-ow-panel`, `text-ow-muted`, `border-ow-line`, `bg-ow-raised` for `--ow-raised-bg`),
  `shadow-ow-popup` (and primary), `rounded-ow`, and `ease-ow-out`
  (and in-out, drawer, spring-travel, spring-settle, spring-glide); spring durations go through
  `duration-(--ow-spring-glide-duration)`. Style states with data attribute variants such as
  `data-panel-open:` or `data-[orientation=vertical]:`, with no plugin. Set a token on one element
  with an arbitrary property: `[--ow-panel:var(--color-zinc-900)]`. OwsemUI needs no `cn()`, but
  the project's own `cn()` works in `className`. Tailwind's `dark:` ignores `data-theme` unless
  the project adds the `@custom-variant dark` from https://owsem.dev/en/docs#tailwind-css-v4.

## Glide (Core)

`owsem-ui/core` also exports **Glide**: one hover highlight that glides to the item nearest the
pointer, for menus, lists, and rows of tabs. Registry projects have it in `lib/owsem/glide/`.

```tsx
import { GlideHighlight, useGlide } from "owsem-ui/core"; // or "@/lib/owsem/glide/use-glide"
const glide = useGlide<HTMLDivElement>({ axis: "y" }); // "x" for a row
<div ref={glide.ref}>
  <GlideHighlight glide={glide} />
  <button type="button" data-glide-item>Profile</button>
</div>
```

Glide never moves focus; for a keyboard highlight, call `glide.setActive(item)`. Its color is
`--ow-hover`: set it on the container to recolor one list's highlight.

## Components available now

Read the registry index or the docs, not a hard-coded list. As of this version of the skill,
**Accordion**, **Alert**, **Alert Dialog**, **Autocomplete**, **Avatar**, **Badge**, **Breadcrumb**, **Button**, **Calendar**, **Card**, **Chart**, **Checkbox**, **Checkbox Group**, **Collapsible**, **Combobox**, **Context Menu**, **Date Picker**, **Date Range Picker**, **Dialog**, **Drawer**,
**Empty State**, **Field**, **Fieldset**, **File Upload**, **Form**, **Input**, **Kbd**, **Menu**, **Menubar**, **Meter**, **Navigation Menu**, **Number Field**, **Numpad**, **OTP Field**, **Pagination**, **Pie Chart**, **Popover**, **Preview Card**, **Progress**, **Radio Group**, **Scroll Area**,
**Select**, **Separator**, **Skeleton**, **Slider**, **Spinner**, **Status Dot**, **Switch**, **Tabs**, **Textarea**, **Toast**, **Toggle**, **Toggle Group**, **Toolbar**, and **Tooltip** (Base, from `owsem-ui/base`)
and **Code Block**, **Color Picker**, **Command Menu**, **Copy Button**, **Icon Morph**,
**Lumen Rail Nav**, **Number Ticker**, **Password Input**, **Progress Steps**, **Search Input**,
**Sidebar**, **Spotlight Card**, **Table**, **Table of Contents**, **Tag Input**, **Mention Input**,
**Relative Time**, **Activity Feed**,
and **Tree Rail Nav** (Owsem, from
`owsem-ui/owsem`) are built. Base
components are Base UI components with OwsemUI's styling, and small primitives without a Base UI
part, such as Kbd; Owsem components are OwsemUI's own. No component has a `flavor` prop.

**Popups place themselves.** A `Popup` without a `Positioner` around it draws its own `Portal` and
`Positioner` (Select, Combobox, Autocomplete, Menu, Context Menu, Popover, Tooltip, Preview Card,
Navigation Menu); a Dialog, Alert Dialog, or Drawer `Popup` without a `Portal` draws its own, with
the scrim. Write `Portal > Positioner > Popup` out only to set `side`, `align`, `sideOffset`,
`container`, or the scrim, or to add an `Arrow` or `Viewport`; the written-out form always works.
The examples below write it out.

### Button

```tsx
import { Button, buttonVariants, IconButton } from "owsem-ui/base"; // or "@/components/owsem/button"
<Button onClick={save}>Save</Button>
<Button variant="secondary" size="sm" startIcon={<Plus />}>Add</Button>
<Button loading={saving}>Save</Button>
<IconButton icon={<Trash />} aria-label="Delete" variant="destructive" />
<a href="/docs" className={buttonVariants({ variant: "outline" })}>
  Docs
  <ArrowRight />
</a>
```

- Base UI's Button: a native `<button type="button">` with the `ow-button` class. Props:
  `variant` (`"primary"`, the default, `"secondary"`, `"outline"`, `"ghost"`, `"link"`,
  `"destructive"`), `size` (`"sm"`, `"md"`, the default, `"lg"`), `soft` (a flat tint, for
  primary, secondary, and destructive), `loading`, `startIcon`, `endIcon`, and Base UI's
  `disabled`, `focusableWhenDisabled`, `nativeButton`, `className` (a string), `style`, `render`.
  The ref goes to the button.
- `loading` keeps the width and focus, ignores presses, and sets `aria-busy` and `aria-disabled`.
  Keep the label the same while loading. Use a boolean (`loading={saving}`) on buttons that can
  load, so the spinner fades in.
- `IconButton`: `icon` and a required `aria-label`; square; `ghost` by default.
- Look: flat fills, so every variant of a size is the same height (32, 40, 48px). `primary` and
  `destructive` are solid fills with a thin light line inside the top and no ring, `secondary` is
  an 8% tint of the text color (16% held), `ghost` is clear until hovered (`--ow-pressed-bg` held), and `soft` is a
  tint of the variant's tone. `outline` is the only variant with an edge, a quiet 1px line from the
  text color. There is no drop shadow and no socket; do not add a `box-shadow` around a button.
- Links: never render a link through Button. Pass `className={buttonVariants({ variant, size,
  soft })}` to the `<a>` or router `Link`. Size an icon inside a link yourself.
- Size: `--py` (padding above and below the text) sets any custom size, through `style` on the
  button itself: `style={{ "--py": "0.6em" }}`. Do not set `height` or `padding`.
- Reads `--ow-accent` with `--ow-on-accent` (primary; the link mixes the accent toward `--ow-fg`),
  `--ow-critical-solid` with `--ow-on-critical` (destructive; soft uses `--ow-critical`),
  `--ow-fg` (secondary's tint and text, outline's line), `--ow-primary-shadow` (the solid fills'
  top highlight), `--ow-pressed-bg` (held down), `--ow-hover` (every variant but the solid fills,
  which darken 5% black on hover), `--ow-focus`, `--ow-radius`,
  and `--ow-motion-scale`.

### Checkbox

A box you tick. Registry item: `checkbox`.

```tsx
import { Checkbox } from "owsem-ui/base"; // or "@/components/owsem/checkbox"
<label>
  <Checkbox.Root /> Run the tests
</label>
<Checkbox.Root aria-label="Select row" checked={on} onCheckedChange={setOn} />
<Checkbox.Root aria-label="All tasks" checked={all} indeterminate={some && !all} onCheckedChange={setAll} />
```

- `Root` is Base UI's Checkbox: a `<span role="checkbox">` with a hidden `<input>` beside it, and
  `aria-checked` (`mixed` while indeterminate). States: `data-checked`, `data-unchecked`,
  `data-indeterminate`, `data-disabled`, `data-readonly`. Controlled with `checked` and
  `onCheckedChange(checked, eventDetails)`, or uncontrolled with `defaultChecked`. `name` and `value`
  submit it in a plain `<form>`. The ref goes to the span; `inputRef` to the input.
- It needs a name: a plain `<label>` around it is all it takes, and that label toggles, tints, and
  presses it. Otherwise, an `aria-label`. Space toggles it; Enter submits the form. Do not build a
  wrapper for the label, and use no Field for this.
- Without children, `Root` draws its `Indicator`, and the `Indicator` draws a check that draws its
  stroke in and a minus that grows from its middle; they crossfade, and leaving they only fade.
  Children replace either, with any node, and an svg fills the box. Mark a pair with
  `data-glyph="check"` and `data-glyph="minus"` to keep the crossfade.
- Props: `size` (`"sm"`, `"md"` default, `"lg"`: Button's fonts), plus Base UI's. The box is an icon,
  the font size plus 6px (19, 20, 22 px), in `em`: `font-size` on it scales the box and its glyphs,
  and `--icon` sets it directly. A pseudo-element extends the press target to 24 px without adding
  layout, so do not pad it. It has no margin.
- Inside a Checkbox Group it takes the group's `size`, unless it has its own. A parent box is
  `<Checkbox.Root parent />` in a Checkbox Group with `allValues`; outside a group it is your own
  state (`checked` for all, `indeterminate` for some).
- Off is a 10% tint of the text color with no edge (13% on hover of the box or its label, 16% held);
  on is the primary material (5% black deeper on hover), and the fill changes at once. Reads `--ow-fg`, `--ow-accent`,
  `--ow-primary-shadow`, `--ow-on-accent`, `--ow-edge` (high contrast), `--ow-focus`, `--ow-radius` (half of it), and `--ow-motion-scale`. One class of
  yours beats any of its states; write `[data-checked]` on it to style one.

### Field

Ties a label, a control, and its messages together through Base UI's aria wiring, in one column with
even gaps. Label and Control are all a common field needs. Registry item: `field` (brings `input`).

```tsx
import { Field } from "owsem-ui/base"; // or "@/components/owsem/field"
<Field.Root>
  <Field.Label>Email</Field.Label>
  <Field.Control />
</Field.Root>
```

```tsx
<Field.Root validationMode="onChange" validate={(value) => (value === "admin" ? "Taken" : null)}>
  <Field.Label>Username</Field.Label>
  <Field.Control pattern="[a-z0-9]{3,}" size="sm" startIcon={<AtIcon />} />
  <Field.Description>Lowercase letters and numbers.</Field.Description>
  <Field.Error match="patternMismatch">Use lowercase letters and numbers.</Field.Error>
  <Field.Error match="customError" />
</Field.Root>
```

- Parts: `Root`, `Label`, `Control`, `Description`, `Error`, `Item` (an option in a checkbox or radio
  group), and `Validity` (a function of the validity state; draws nothing). All but `Validity` take
  `className`, `style`, `render`, and `ref`.
- `Field.Control` is Input: `size`, `startIcon`, `endIcon`, and the same rule that every prop reaches
  the `<input>`. `render` puts another control in the field, as `render={<textarea rows={3} />}`,
  and any Base UI control inside `Field.Root` is wired without it. With per-component CSS, load
  `owsem-ui/css/input.css` too.
- No ids to write: the control gets `aria-labelledby`, `aria-describedby` for the description and for
  the error while it shows, and `aria-invalid`.
- On `Root`: `name`, `invalid`, `disabled`, `validate(value, formValues)`, and `validationMode`
  (`"onSubmit"` default, `"onBlur"`, `"onChange"`). `Field.Error` without `match` shows on any failure,
  with its children or the browser's message; `match` picks one validity state, and `match` alone
  keeps it up for an `invalid` you control.
- It has no outer margins and fills its parent; `gap` on the root sets the space between parts.
- Reads `--ow-fg` (label), `--ow-muted` (description), and `--ow-critical` (error), plus Input's tokens
  on the control. A token on a part or an ancestor wins, and so does unlayered CSS on a `className`.

### Fieldset

Groups fields under one legend with even gaps, and `disabled` reaches them all. It has no frame and no
outer margins. Registry item: `fieldset`.

```tsx
import { Field, Fieldset } from "owsem-ui/base"; // or "@/components/owsem/fieldset", ".../field"
<Fieldset.Root>
  <Fieldset.Legend>Billing address</Fieldset.Legend>
  <Field.Root>
    <Field.Label>Street</Field.Label>
    <Field.Control />
  </Field.Root>
</Fieldset.Root>
```

- Parts: `Root` (a `<fieldset>`, role `group`, `data-disabled`) and `Legend` (a `<div>` that names it
  through `aria-labelledby`). Both take `className`, `style`, `render`, and `ref`. Any control works
  inside; Field is the usual one, and Fieldset does not import it.
- The space between its children is `gap` on the root (`1.25em`), one property on one class.
- A hairline sits under the legend, as its `::after`: `.my-legend::after { content: none; }`
  removes it.
- Reads `--ow-fg` (legend) and `--ow-line`. A token on the legend or an
  ancestor wins, and so does unlayered CSS on a `className`.

### Form

A native `<form>` that checks its Fields before it submits, takes server errors, and moves focus to the
first invalid field. A submit that still fails shakes that field again. It draws only the gap
between fields. Registry item: `form`.

```tsx
import { Button, Field, Form } from "owsem-ui/base"; // or "@/components/owsem/form", ...
<Form onFormSubmit={save}>
  <Field.Root name="email">
    <Field.Label>Email</Field.Label>
    <Field.Control type="email" required />
    <Field.Error />
  </Field.Root>
  <Button type="submit">Sign up</Button>
</Form>
```

- Props: `onFormSubmit(values, eventDetails)` (values by each Field's `name`), `errors`,
  `validationMode` (`"onSubmit"` default, `"onBlur"`, `"onChange"`), and `actionsRef`
  (`{ validate(name?) }`), plus `className`, `style`, `render`, and `ref`. Other props reach the
  `<form>`.
- Server errors: pass `errors`, keyed by Field `name`, such as `{ username: "That name is taken." }`.
  Each shows in its `Field.Error` and focus goes to the first. There is no `onClearErrors` in Base UI
  1.9: editing a field removes that field's error, and a new object replaces the old one.
- Checks reach only Fields and Base UI controls inside one, however deep they sit, so Fieldsets and
  your own layout elements are fine inside.
- The space between children is `gap` on the root (`1.25em`), one property on one class. It has no
  frame and no margins. A `<button>` directly inside keeps its own width.
- Reads no token itself; a token set on it reaches the Fields inside.

### Input

A one-line text field: a 6% tint of the text color with no edge (9% on hover), Button's heights,
and a focus ring. A name is all it needs, and it fills its parent. Registry
item: `input`.

```tsx
import { Input } from "owsem-ui/base"; // or "@/components/owsem/input"
<Input aria-label="Email" />
<Input aria-label="Search" placeholder="Search" startIcon={<SearchIcon />} />
<Input aria-label="Name" value={name} onValueChange={setName} />
```

- Renders an `<input>` with `data-size` and Base UI's `data-disabled`, `data-invalid`, `data-valid`,
  `data-filled`, `data-focused`, `data-dirty`, and `data-touched`. Controlled with `value` and
  `onValueChange(value, eventDetails)`, or uncontrolled with `defaultValue`. Inside a `Field`, Base
  UI wires its name and validity; use `Field.Control`, which is this Input.
- Props: `size` (`"sm"`, `"md"` default, `"lg"`: Button's heights; this replaces the native attribute,
  so set `inline-size` for a width), `startIcon` and `endIcon` (any node; sized to the font plus 2px,
  decorative), plus Base UI's `disabled`, `className`, `style`, and `render`.
- **`ref`, `className`, `style`, and every other prop always reach the `<input>`, with or without
  icons.** The input is always the field. An icon adds `span.ow-input__wrapper`, which has no look and
  only places it; custom properties and `fontSize` in `style` reach it too. Passing the first icon
  later remounts the input, so choose at the first render, and swap icons rather than passing `null`.
- It has no margins. It fills its parent; a width on the input narrows it. In a flex row, an Input
  with icons keeps its wrapper at the full width, so size `.ow-input__wrapper` or the parent there.
- A plain `aria-invalid` draws the invalid tint (`--ow-critical` 12%) and shakes it once, or blinks
  under reduced motion; a field invalid on first render stays still. `render={<textarea rows={3} />}` keeps the look
  and grows past one line.
- Height comes from `--py` (set it in `style`, never under a 24 px target), and `font-size` scales it.
- Reads `--ow-fg` (text and tint), `--ow-critical` (invalid tint), `--ow-muted` (placeholder and
  icons), `--ow-radius`, `--ow-focus`, and `--ow-edge` (high contrast). A token on the input or an
  ancestor wins, and so does any unlayered CSS or Tailwind utility on its `className`.

### Menu

A dropdown list of actions from a button, with checks, choices, and submenus. Registry item: `menu`.

```tsx
import { Menu } from "owsem-ui/base"; // or "@/components/owsem/menu"
<Menu.Root>
  <Menu.Trigger render={<button type="button" />}>Edit</Menu.Trigger>
  <Menu.Portal>
    <Menu.Positioner>
      <Menu.Popup>
        <Menu.Item onClick={copy}>
          <CopyIcon />
          Copy
          <kbd>⌘C</kbd>
        </Menu.Item>
        <Menu.Separator />
        <Menu.CheckboxItem checked={wrap} onCheckedChange={setWrap}>
          <Menu.CheckboxItemIndicator />
          Word wrap
        </Menu.CheckboxItem>
        <Menu.Group>
          <Menu.GroupLabel>Theme</Menu.GroupLabel>
          <Menu.RadioGroup value={theme} onValueChange={setTheme}>
            <Menu.RadioItem value="light">
              <Menu.RadioItemIndicator />
              Light
            </Menu.RadioItem>
          </Menu.RadioGroup>
        </Menu.Group>
        <Menu.SubmenuRoot>
          <Menu.SubmenuTrigger>Share</Menu.SubmenuTrigger>
          <Menu.Portal>
            <Menu.Positioner>
              <Menu.Popup>{/* items */}</Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.SubmenuRoot>
      </Menu.Popup>
    </Menu.Positioner>
  </Menu.Portal>
</Menu.Root>
```

- Keyboard, focus, typeahead, and ARIA come from Base UI; do not add handlers. Inside a Toolbar,
  open it from an item: `<Toolbar.Button render={<Menu.Trigger />}>Edit</Toolbar.Button>`.
- Do not style item hover or `data-highlighted`: Glide lights items (recolor it with
  `--ow-hover`). An `svg` first in an item is its icon; a `kbd` last is its shortcut (the menu
  shows it, the app handles the keys).
- `Menu.CheckboxItemIndicator` and `Menu.RadioItemIndicator` draw a check and a dot by default and
  keep their room while off (`keepMounted`); put them first. Checkbox and radio items keep the menu
  open unless `closeOnClick`.
- `modal` (default `true`): the Portal draws a clear backdrop (`.ow-menu__backdrop`), so an outside
  press only shuts the menu, and the page's scroll is held without an `overflow` style, so its text
  is not drawn again. Wheel and scroll keys work inside the menu. Touch opens, hover opens, and
  submenus never lock. Do not add a backdrop or a scroll lock of your own; `modal={false}` for none.
- `size` (`"sm"`, `"md"` default, `"lg"`) goes on the Root and reaches the Popup and every
  submenu's Popup (a Popup's own `size` overrides it). `Positioner`
  sits 6px from the trigger's resting box (`side`, `align`, `sideOffset`), so a press does not shift
  it; a submenu lines its first item up with its trigger. The menu renders in a portal: set tokens
  on the Popup's class or on `:root`, and `data-theme` on the Positioner when the trigger sits in a
  themed subtree.
- Reads `--ow-raised-bg`, `--ow-popup-shadow`, `--ow-fg`, `--ow-muted`, `--ow-hover` (Glide),
  `--ow-line` (separators), `--ow-radius`, and `--ow-focus`.

### Context Menu

Menu opened by a right click or a long press on an area, at the pointer. Registry item:
`context-menu` (it needs `menu`).

```tsx
import { ContextMenu } from "owsem-ui/base"; // or "@/components/owsem/context-menu"
<ContextMenu.Root>
  <ContextMenu.Trigger className="canvas">Right click here</ContextMenu.Trigger>
  <ContextMenu.Portal>
    <ContextMenu.Positioner>
      <ContextMenu.Popup>
        <ContextMenu.Item onClick={copy}>Copy</ContextMenu.Item>
        <ContextMenu.Separator />
        <ContextMenu.SubmenuRoot>
          <ContextMenu.SubmenuTrigger>Share</ContextMenu.SubmenuTrigger>
          <ContextMenu.Portal>
            <ContextMenu.Positioner>
              <ContextMenu.Popup>{/* items */}</ContextMenu.Popup>
            </ContextMenu.Positioner>
          </ContextMenu.Portal>
        </ContextMenu.SubmenuRoot>
      </ContextMenu.Popup>
    </ContextMenu.Positioner>
  </ContextMenu.Portal>
</ContextMenu.Root>
```

- The parts are Menu's (`Item`, `LinkItem`, `CheckboxItem`, `RadioGroup`, `RadioItem`, the
  indicators, `Group`, `GroupLabel`, `Separator`, `SubmenuRoot`, `SubmenuTrigger`), with the same
  classes, so Menu's tokens apply, and `size` on the Root (or a Popup) as Menu's. The Trigger is an area you draw (a card, a
  canvas): the library gives it no look. Base UI's `Backdrop` and `Arrow` are not parts here.
- Never the only way to an action: touch and assistive technology may not find it. Put the same
  actions behind a visible Menu button.
- Always modal, as in Base UI: its own layer takes a press outside, and the page holds still.

### Menubar

A row of menus as in a desktop app. Registry item: `menubar` (it needs `menu`).

```tsx
import { Menu, Menubar } from "owsem-ui/base"; // or "@/components/owsem/menu", ".../menubar"
<Menubar.Root aria-label="Application">
  <Menu.Root>
    <Menubar.Trigger>File</Menubar.Trigger>
    <Menu.Portal>
      <Menu.Positioner align="start">
        <Menu.Popup>
          <Menu.Item>New</Menu.Item>
        </Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  </Menu.Root>
  {/* one Menu.Root per menu */}
</Menubar.Root>
```

- Parts: `Menubar.Root` (the bar) and `Menubar.Trigger` (a ghost button, tinted while its menu is
  open). The menus are Menu's: `Menu.Root`, `Portal`, `Positioner`, `Popup`, and the items.
- `size` (`sm|md|lg`, 32/40/48px bar) on the Root, overridable per Trigger; the menus' popups and
  submenus take the bar's size too (a Menu's own `size` overrides it). Arrow keys move between the triggers and between open menus; hover swaps the open one.
- `modal` (default true) and `orientation`, `loopFocus`, `disabled` are Base UI's, on the Root. A
  Menu.Root inside the bar leaves `modal` to the bar.
- Reads `--ow-panel`, `--ow-surface-shadow`, `--ow-hover`, `--ow-pressed-bg`, `--ow-fg`,
  `--ow-radius`, and `--ow-focus`.

### Navigation Menu

Site navigation with dropdown panels (a mega menu). Registry item: `navigation-menu`.

```tsx
import { NavigationMenu } from "owsem-ui/base"; // or "@/components/owsem/navigation-menu"
<NavigationMenu.Root aria-label="Main">
  <NavigationMenu.List>
    <NavigationMenu.Item>
      <NavigationMenu.Trigger>Products</NavigationMenu.Trigger>
      <NavigationMenu.Content>
        <NavigationMenu.Link href="/components">
          <strong>Components</strong>
          <span>Thirty-some parts.</span>
        </NavigationMenu.Link>
      </NavigationMenu.Content>
    </NavigationMenu.Item>
    <NavigationMenu.Item>
      <NavigationMenu.Link href="/pricing">Pricing</NavigationMenu.Link>
    </NavigationMenu.Item>
  </NavigationMenu.List>
  <NavigationMenu.Portal />
</NavigationMenu.Root>
```

- Parts: `Root` (a `nav`), `List`, `Item`, `Trigger`, `Icon`, `Content`, `Link`, `Portal`,
  `Positioner`, `Popup`, `Viewport`, `Arrow`, `Backdrop`. An empty `Portal` draws a `Positioner`,
  an empty `Positioner` a `Popup`, an empty `Popup` a `Viewport`; write them out to add an `Arrow`
  (in the Popup, before the Viewport).
- The Trigger draws its chevron `Icon` after its label; `icon` replaces the glyph, `icon={null}`
  leaves it out. A Link in the list is a ghost button; in a Content it is a card (a title, then
  lines of text) lit by Glide. `active` marks the current page.
- All panels share one box that moves to the trigger you reach, resizes to the content (Base
  UI's own), and slides the content in from the side you came from. The panel is under the list,
  8px away, never flipped, 16px inside the window; on a phone the list wraps and the panel
  is at most the window's width, scrolling when taller: lay content out in one column there.
- `size` (`sm|md|lg`: 32/40/48px triggers) is set on the Root; the panel reads it by context.
- Reads `--ow-raised-bg`, `--ow-popup-shadow`, `--ow-hover`, `--ow-pressed-bg`, `--ow-fg`,
  `--ow-muted`, `--ow-radius`, `--ow-focus`, and `--ow-ease-out`. Set tokens on the Popup for the
  panel: it renders in a portal.

### Dialog

A modal window centered on the screen, over a scrim. Registry item: `dialog`.

```tsx
import { Button, Dialog } from "owsem-ui/base"; // or "@/components/owsem/dialog" and ".../button"
<Dialog.Root>
  <Dialog.Trigger render={<Button />}>Share</Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Popup>
      <Dialog.Title>Share the draft</Dialog.Title>
      <Dialog.Description>Anyone with the link can read it.</Dialog.Description>
      <Dialog.Close render={<Button />}>Done</Dialog.Close>
    </Dialog.Popup>
  </Dialog.Portal>
</Dialog.Root>
```

- Focus, the scroll lock, Escape, outside presses, and ARIA come from Base UI; always give it a
  `Dialog.Title` and a `Dialog.Close`. There is no built-in close icon, and Trigger and Close have no
  look of their own: pass your button to `render`.
- `Portal` draws the scrim. Write a `Dialog.Backdrop` as its first child only to change it (it
  replaces the drawn one), and set `backdrop={false}` for none, as with `modal={false}`, where a scrim
  would cover the page you meant to keep usable. `container` picks where it renders.
- A modal dialog holds the page's scroll without an `overflow` style, so its text is not drawn
  again; opened by touch, Base UI's own lock stands. Do not add a scroll lock of your own.
- Long content scrolls inside the Popup, which stays 16px inside the screen; wrapped in
  `Dialog.Viewport`, the Popup keeps its full height and the Viewport scrolls. A dialog too long to
  show whole takes focus itself, so it opens at its start, unless `initialFocus` says otherwise.
- Nest by putting a `Dialog.Root` inside a Popup: the parent steps back through `--nested-dialogs` and
  `data-nested-dialog-open`, and the nested Portal's scrim dims it (`backdrop={false}` leaves it).
- Width and padding are plain CSS on the Popup's `className` (`inline-size` is 32em; `font-size`
  scales it). A sheet or a full screen is CSS too: override `inline-size`, `max-inline-size`,
  `block-size`, `max-block-size`, `margin-block`, and `border-radius`, and a rule on
  `[data-starting-style]` and `[data-ending-style]` replaces the growth. Do not add a positioner.
- The dialog renders in a portal: set tokens on `:root`, on the Popup's class, or on the Portal's
  class to reach the scrim too, and `data-theme` on the Portal when the trigger sits in a themed
  subtree.
- Reads `--ow-backdrop`, `--ow-raised-bg`, `--ow-popup-shadow`, `--ow-fg`, `--ow-muted`, `--ow-radius`,
  `--ow-focus`, and `--ow-ease-out`.

### Alert Dialog

A modal question that needs an answer: Dialog's twin, with no close icon, where a press on the
scrim does not shut it. Registry item: `alert-dialog`.

```tsx
import { AlertDialog, Button } from "owsem-ui/base"; // or "@/components/owsem/alert-dialog" and ".../button"
<AlertDialog.Root>
  <AlertDialog.Trigger render={<Button variant="outline" />}>Discard draft</AlertDialog.Trigger>
  <AlertDialog.Portal>
    <AlertDialog.Popup>
      <AlertDialog.Title>Discard this draft?</AlertDialog.Title>
      <AlertDialog.Description>Changes you have not saved will be lost.</AlertDialog.Description>
      <AlertDialog.Close render={<Button variant="outline" />}>Keep editing</AlertDialog.Close>
      <AlertDialog.Close render={<Button variant="destructive" />}>Discard</AlertDialog.Close>
    </AlertDialog.Popup>
  </AlertDialog.Portal>
</AlertDialog.Root>
```

- Focus, the scroll lock, Escape, and ARIA (`role="alertdialog"`) come from Base UI; always give it
  an `AlertDialog.Title` and the answers as `AlertDialog.Close`. Trigger and Close have no look of
  their own: pass your button to `render`.
- The first focus goes to the first `AlertDialog.Close`, so put the safe answer first (or anywhere
  in the markup: it is found by its part); `initialFocus` on the Popup overrides it. An alert too
  long to show whole takes focus itself, so it opens at its start.
- It is always modal and there is no `modal` prop; a press outside does not shut it, only an answer
  or Escape. `Portal` draws the scrim (`backdrop={false}` for none, or write an
  `AlertDialog.Backdrop` to replace it). Do not add a scroll lock of your own.
- Long content scrolls inside the Popup; inside `AlertDialog.Viewport` the Popup keeps its full
  height. A nested `AlertDialog.Root` inside a Popup steps the parent back and dims it.
- Look, sizes, and motion are Dialog's: width and padding are plain CSS on the Popup's `className`.
  The alert renders in a portal: set tokens on `:root`, on the Popup's class, or on the Portal's
  class to reach the scrim too.
- Reads `--ow-backdrop`, `--ow-raised-bg`, `--ow-popup-shadow`, `--ow-fg`, `--ow-muted`,
  `--ow-radius`, `--ow-focus`, and `--ow-ease-out`.

### Numpad

A keypad for cash amounts, quantities, and PINs (a Base component of OwsemUI's own). Registry item:
`numpad` (installs Button).

```tsx
import { Numpad } from "owsem-ui/base"; // or "@/components/owsem/numpad"
<Numpad.Root aria-label="Amount" value={value} onValueChange={setValue} />

<Numpad.Root aria-label="Cash" locale="id-ID" maxLength={12} value={cash} onValueChange={setCash}>
  <Numpad.Display format={{ style: "currency", currency: "IDR", maximumFractionDigits: 0 }} />
  <Numpad.Keys />
</Numpad.Root>

<Numpad.Root aria-label="PIN" maxLength={6} allowLeadingZeros onValueComplete={check}>
  <Numpad.Display mask />
  <Numpad.Keys />
</Numpad.Root>
```

- The value is a string of digits with `.` as the decimal point in any locale: `Number(value)`.
- Root alone draws 1 2 3 / 4 5 6 / 7 8 9 / Clear 0 Backspace. Children of `Numpad.Keys` replace the
  keys: `Numpad.Key value="000"`, `Numpad.Decimal`, `Numpad.Clear`, `Numpad.Backspace`. Three
  columns; change `grid-template-columns` for another layout.
- Props on Root: `maxLength`, `onValueComplete`, `allowLeadingZeros`, `maxFractionDigits` (2),
  `locale` (`en-US`), `size` (`sm|md|lg`: keys 48, 56, 64 px), `disabled`, `readOnly`, `invalid`,
  `required`, `name` (hidden input), `actionsRef`.
- Name it with `aria-label` or `aria-labelledby`, or put it in a `Field`: label, description, error,
  `validate`, `disabled`, and Form `errors` by `name` work as with other controls.
- A form's reset puts `defaultValue` back and calls `onValueChange` with reason `"reset"`
  (cancelable).
- A physical keyboard types while focus is inside: digits, Backspace, Delete, Escape, and `,` or `.`
  when there is a Decimal key. For the whole page, call `actions.current?.keyDown(event)` from your
  own `keydown` listener.
- English names to translate, through `labels` on Root: `clear` ("Clear"), `backspace` ("Delete"),
  `decimal` ("Decimal separator"), and `count(count, maxLength)` for a masked value.

### Drawer

A sheet that slides in from an edge and swipes to close. Registry item: `drawer`.

```tsx
import { Button, Drawer } from "owsem-ui/base"; // or "@/components/owsem/drawer" and ".../button"
<Drawer.Root>
  <Drawer.Trigger render={<Button variant="outline" />}>Share</Drawer.Trigger>
  <Drawer.Portal>
    <Drawer.Popup>
      <Drawer.Title>Share the draft</Drawer.Title>
      <Drawer.Description>Anyone with the link can read it.</Drawer.Description>
      <Drawer.Close render={<Button />}>Done</Drawer.Close>
    </Drawer.Popup>
  </Drawer.Portal>
</Drawer.Root>
```

- Focus, the scroll lock, Escape, swiping, and ARIA come from Base UI; give it a `Drawer.Title`.
  Trigger and Close have no look of their own: pass your button to `render`. There is no corner
  close icon.
- The edge is the Root's `swipeDirection`, the way the sheet is swiped to close: `down` (default)
  is a bottom sheet, `up` a top one, `left` and `right` sit at that physical edge, also in RTL.
  Top and bottom are full width up to 32rem and show a small grabber (CSS, `aria-hidden`; hide it
  with a class); left and right are 24rem. Never wider than the screen, and 3rem of the page
  stays showing past the far edge.
- `Portal` draws the scrim (`backdrop={false}` for none) and the Popup draws the `Viewport` Base
  UI needs around it; write `Drawer.Viewport` only to change it. A press on the scrim, Escape, or a
  swipe shuts it. Do not add a scroll lock of your own.
- Long content: put it in `Drawer.Content`, which scrolls while the title and buttons stay in
  view, and where a mouse drag selects text instead of swiping. `snapPoints` (top and bottom only)
  give the sheet stops: give the Popup the height of the largest one with a class.
- A nested `Drawer.Root` inside a Popup steps the parent back (`--nested-drawers`,
  `data-nested-drawer-open`). `Drawer.SwipeArea` is an invisible edge strip that opens the drawer
  by a swipe. Wrap the app in `Drawer.Provider` with `Drawer.IndentBackground` and `Drawer.Indent`
  and the page recedes while a drawer is open (opt-in; `Indent` makes a containing block for fixed
  children while active).
- Motion is transform only, following the finger and settling on the Core drawer curve; under
  reduced motion the sheet fades. Width, height, and padding are plain CSS on the Popup's
  `className`. It renders in a portal: set tokens on `:root`, on the Popup's class, or on the
  Portal's class to reach the scrim too.
- Reads `--ow-backdrop`, `--ow-raised-bg`, `--ow-popup-shadow`, `--ow-fg`, `--ow-muted`,
  `--ow-radius`, `--ow-edge`, `--ow-focus`, `--ow-bg`, `--ow-well-bg`, and `--ow-ease-drawer`.

### Toast

Short notifications that stack and can be swiped away. Registry item: `toast` (it draws its Action
with `button`).

```tsx
import { Button, Toast } from "owsem-ui/base"; // or "@/components/owsem/toast" and ".../button"

// Once, around the app:
<Toast.Provider>
  {children}
  <Toast.Portal>
    <Toast.Viewport />
  </Toast.Portal>
</Toast.Provider>;

// In any component inside the Provider:
const toastManager = Toast.useToastManager();
toastManager.add({ title: "Changes saved", description: "Your edits are in the draft." });
```

- A `Toast.Viewport` with no children draws every toast: title, description, an Action when the toast
  has `actionProps`, a mark when it has a known `type`, and a close button. Explicit children replace
  that list (use `Toast.Root` per toast; a Root with no children draws the same body). Timers, the
  live region, the stack, the swipe, and F6 come from Base UI.
- `type`: `success`, `error`, `warning`, `info`, or `loading` (a quiet spinner) draw a small mark in
  a theme tone; any other type looks plain. `Toast.Mark` is OwsemUI's, for children you write.
- `actionProps: { children, onClick }` shows a small secondary Button (swap it with `render`).
  `toastManager.promise(promise, { loading, success, error })` turns one toast through the three states.
  `timeout: 0` keeps a toast until closed. Add toasts from outside React with
  `Toast.createToastManager()` passed to the Provider.
- The card sits at the bottom end of the window (bottom right, bottom left in RTL), at most 22rem
  and never wider than the window minus a 16px gutter. The newest is in front, older ones peek
  behind, hover or focus opens the stack into a list, and a swipe down or toward the end dismisses
  one (`swipeDirection` on the Root). The Provider's `limit` (3) hides the rest.
- Anchored toast: `positionerProps: { anchor, side }` in `add` draws it with a Positioner and an
  Arrow, like a Popover, outside the stack. Give anchored toasts their own Provider and Viewport.
- The Close button's name is `aria-label="Close"`: set it to translate. The Viewport's is
  `"Notifications"`.
- Motion is transform and opacity on the Core drawer curve; under reduced motion toasts fade in place
  and the spinner stops. Toast is not for anything that must be seen: it leaves after 5 seconds.
- Reads `--ow-raised-bg`, `--ow-popup-shadow`, `--ow-fg`, `--ow-muted`, `--ow-good`, `--ow-warning`,
  `--ow-critical`, `--ow-accent`, `--ow-hover`, `--ow-edge`, `--ow-radius`, `--ow-focus`,
  `--ow-ease-drawer`, and `--ow-ease-out`.

### Select

A value, or several, picked from a list in a popup. Registry item: `select`.

```tsx
import { Select } from "owsem-ui/base"; // or "@/components/owsem/select"
<Select.Root defaultValue="Cherry">
  <Select.Trigger aria-label="Fruit" />
  <Select.Popup>
    <Select.Item value="Apple">Apple</Select.Item>
    <Select.Item value="Cherry">Cherry</Select.Item>
  </Select.Popup>
</Select.Root>
```

That is the whole usage; the parts left out draw themselves, and a part you write replaces its
default:

- `Trigger` without children draws `Value` and `Icon` (its `placeholder` reaches that `Value`).
  `Icon` draws chevrons and `ItemIndicator` a check; children replace them.
- `Item` with plain children wraps them in `ItemText`, then an `ItemIndicator` at the row's end, in
  line with the trigger's chevron. Write either part to arrange the row yourself, such as an icon
  before `ItemText` or the check first; written parts keep your order.
- `Popup` without a `List` directly inside draws one, with `ScrollUpArrow` and `ScrollDownArrow`.
  Without a `Positioner` around it, it draws `Portal` and `Positioner`. Write those to set
  `container`, `side`, or `alignItemWithTrigger`.

Details:

- When values are not their labels, pass `items={[{ value, label }]}` to the Root, or the trigger
  shows the raw value. The only prop accessibility needs is a name: `aria-label` on the trigger, or
  a `Select.Label`.
- `size` on the Root (`"sm"`, `"md"` default, `"lg"`) sets the trigger and the popup together. The
  trigger has no width of its own and no margin: it fits its value, and `inline-size` stretches it.
- The popup opens over the trigger at its width, with the selected text on the trigger's text and
  the check at the row's end; it grows only for an item that would not fit, and item text stays on
  one line. Touch, the screen's edges, and `multiple` hang it 6px below instead, at least as wide as
  the trigger. It needs the screen's coordinates, so with a transformed ancestor set
  `alignItemWithTrigger={false}`. A pick's check fades and scales in, and the popup leaves after a
  60 ms beat.
- The trigger is a 6% tint of the text color with no edge, 9% on hover and while the popup is open.
- `multiple` on the Root is Base UI's: pass an array, and the trigger adds up the labels. `name`
  submits in a plain `<form>`. `aria-invalid` or Base UI's `Field` gives it the critical tint and one shake.
- Keyboard, focus, typeahead, and ARIA come from Base UI; do not add handlers. Do not style item
  hover or `data-highlighted`: Glide lights items (recolor it with `--ow-hover`).
- `modal` (default `true`): the Portal draws a clear `Select.Backdrop` (`.ow-select__backdrop`), so
  an outside press only shuts the popup, and the page's scroll is held without an `overflow` style;
  the list still scrolls. Touch opens do not lock. Over the trigger the page is held even with
  `modal={false}` (the popup cannot follow a scroll there), still without an `overflow` style. Do
  not add a Backdrop of your own; `modal={false}` for none.
- A plain rule on a `className` wins over the component's own. The popup renders in a portal: set
  tokens on the Popup's class or on `:root`, and `data-theme` on the Positioner when the trigger
  sits in a themed subtree.
- Reads `--ow-fg` (the trigger's text and tint), `--ow-critical`, `--ow-raised-bg`,
  `--ow-popup-shadow`, `--ow-muted`, `--ow-hover` (Glide), `--ow-line` (separators),
  `--ow-radius`, and `--ow-focus`.

### Combobox

An input that filters a list and selects one value, or several as chips. Registry item: `combobox`.
For free text with suggestions use Autocomplete instead.

```tsx
import { Combobox } from "owsem-ui/base"; // or "@/components/owsem/combobox"
<Combobox.Root items={fruits}>
  <Combobox.InputGroup>
    <Combobox.Input aria-label="Fruit" placeholder="Pick a fruit" />
    <Combobox.Clear />
    <Combobox.Trigger />
  </Combobox.InputGroup>
  <Combobox.Popup>
    <Combobox.Empty>No fruit matches.</Combobox.Empty>
    <Combobox.List>
      {(fruit: string) => (
        <Combobox.Item key={fruit} value={fruit}>
          {fruit}
          <Combobox.ItemIndicator />
        </Combobox.Item>
      )}
    </Combobox.List>
  </Combobox.Popup>
</Combobox.Root>
```

- Name the input with a `Field.Label`, a `<label htmlFor>`, or `aria-label`. `Root` takes
  `size="sm|md|lg"` for the field and the items (13, 14, 16px; the field is as tall as an Input).
- Parts draw themselves when left empty: `Trigger` a chevron `Icon`, `Clear` an ×, `ChipRemove` an ×,
  `ItemIndicator` a check (at the row's end, keeping its room unselected). `Clear` shows only while
  there is something to clear. `Empty` and `Status` show only when they have text; a popup with
  no match, no Empty text, and no Status is hidden.
- `InputGroup` is the field (a tint like Input, buttons as flat squares inset 4px). `Input` alone,
  without a group, looks like an Input. `Popup` draws its own Portal and Positioner (6px under the
  field, starting where it starts); the panel, items, group labels, and separators are Select's.
- `multiple`: put `Chips` inside the group, around the chips and the `Input`. Chips are 24px pills;
  Backspace in the empty input removes the last. Give each `ChipRemove` its own name: the default is
  "Remove".

  ```tsx
  <Combobox.Root items={fruits} multiple>
    <Combobox.InputGroup>
      <Combobox.Chips>
        <Combobox.Value>
          {(value: string[]) =>
            value.map((fruit) => (
              <Combobox.Chip key={fruit}>
                {fruit}
                <Combobox.ChipRemove aria-label={`Remove ${fruit}`} />
              </Combobox.Chip>
            ))
          }
        </Combobox.Value>
        <Combobox.Input aria-label="Fruits" />
      </Combobox.Chips>
    </Combobox.InputGroup>
    {/* Popup as above */}
  </Combobox.Root>
  ```
- Grouped items: `items={[{ value: "Group", items: [...] }]}`, then `Group` (with `items`),
  `GroupLabel`, and `Collection` inside the List. Async: `filter={null}`, set `items` yourself, and
  put the loading line in `Status`.
- Glide's highlight follows the keyboard's highlight (focus stays in the input). Under a Field, an
  invalid state turns the group critical and shakes it once.
- Reads `--ow-fg`, `--ow-muted`, `--ow-hover`, `--ow-pressed-bg`, `--ow-raised-bg`,
  `--ow-popup-shadow`, `--ow-surface-shadow`, `--ow-critical`, `--ow-focus`, `--ow-edge`, `--ow-line`,
  and `--ow-radius`. Set them on the Popup's class or on `:root`: the popup renders in a portal.

### Autocomplete

A text input with suggestions; the value is the text, free. It is Combobox with the selection taken
out, so the field, the popup, and the list are the same. Registry item: `autocomplete`.

```tsx
import { Autocomplete } from "owsem-ui/base"; // or "@/components/owsem/autocomplete"
<Autocomplete.Root items={tags}>
  <Autocomplete.Input aria-label="Tag" placeholder="e.g. feature" />
  <Autocomplete.Popup>
    <Autocomplete.Empty>No suggestions.</Autocomplete.Empty>
    <Autocomplete.List>
      {(tag: string) => (
        <Autocomplete.Item key={tag} value={tag}>{tag}</Autocomplete.Item>
      )}
    </Autocomplete.List>
  </Autocomplete.Popup>
</Autocomplete.Root>
```

- `Input` alone is the field, looking like an Input; add `InputGroup` with `Clear` and `Trigger` for
  buttons. `size="sm|md|lg"` on `Root`.
- `mode` is Base UI's: `"list"` (default) filters, `"both"` filters and fills the input with the
  highlighted suggestion while the arrows move, `"inline"` only fills it, `"none"` does neither.
  `value` and `onValueChange` are the input's text.
- Parts are as Combobox's, with `data-slot="autocomplete-…"`: `Popup` draws its own Portal and
  Positioner, `Empty` and `Status` show only with text, groups use `Group`, `GroupLabel`, and
  `Collection`. There is no `ItemIndicator` or `Chips`: nothing is selected.

### Popover

A panel of content and controls opened from a button: a dialog, usable with touch and screen
readers. Registry item: `popover`.

```tsx
import { Popover } from "owsem-ui/base"; // or "@/components/owsem/popover"
<Popover.Root>
  <Popover.Trigger render={<button type="button" />}>Share</Popover.Trigger>
  <Popover.Portal>
    <Popover.Positioner>
      <Popover.Popup>
        <Popover.Arrow />
        <Popover.Title>Share the draft</Popover.Title>
        <Popover.Description>Anyone with the link can read it.</Popover.Description>
        {/* controls */}
        <Popover.Close render={<button type="button" />}>Done</Popover.Close>
      </Popover.Popup>
    </Popover.Positioner>
  </Popover.Portal>
</Popover.Root>
```

- Focus, Escape, outside clicks, and ARIA come from Base UI; always give the popup a
  `Popover.Title`. Use a Popover, not a Tooltip, for anything people must read or act on.
- `Positioner`: `side` (`"bottom"` default), `align`, `sideOffset` (10 by default, room for the
  arrow); it measures from the trigger's resting box, so a pressed trigger springing back does not
  move it. `Arrow` is optional. `Popup`: `initialFocus` and `finalFocus`; `Root`: `modal` (`false`
  default), `open`, `onOpenChange`. With `modal` (`true`) the page's scroll is held without an
  `overflow` style; do not add a scroll lock of your own.
- One panel for several triggers: `const handle = Popover.createHandle()`, then
  `<Popover.Root handle={handle}>` and `<Popover.Trigger handle={handle} payload={...}>` anywhere;
  `handle.open(triggerId)` and `handle.close()` work from code.
- The panel renders in a portal: set tokens on the Popup's class or on `:root`, and `data-theme` on
  the Positioner when the trigger sits in a themed subtree. Long content scrolls in a container
  inside the popup (the popup itself has no overflow, so the arrow shows).
- Reads `--ow-raised-bg` and `--ow-popup-shadow` (the arrow takes both), `--ow-fg`, `--ow-muted`, and
  `--ow-radius`.

### Preview Card

A card that previews what a link goes to, opened by hover or keyboard focus. Registry item:
`preview-card`.

```tsx
import { PreviewCard } from "owsem-ui/base"; // or "@/components/owsem/preview-card"
<PreviewCard.Root>
  <PreviewCard.Trigger href="https://owsem-ui.dev">OwsemUI docs</PreviewCard.Trigger>
  <PreviewCard.Portal>
    <PreviewCard.Positioner>
      <PreviewCard.Popup>
        <PreviewCard.Arrow />
        <strong>OwsemUI docs</strong>
        <p>Every component has a preview and an install command.</p>
      </PreviewCard.Popup>
    </PreviewCard.Positioner>
  </PreviewCard.Portal>
</PreviewCard.Root>
```

- The Trigger is a link (`a`) in the color of the text around it with a quiet underline. Hover or
  focus opens the card after `delay` (600 ms) and it shuts `closeDelay` (300 ms) after leaving;
  touch does not open it. The card is for sighted pointer users, so it must add nothing the link
  needs: it is not read by assistive technology as a dialog, and it holds no controls.
- `Positioner`: `side`, `align`, `sideOffset` (10 by default). `Arrow` is optional. The Popup is
  at most 20rem wide and holds plain content.
- One card for several links: `const handle = PreviewCard.createHandle()`, then
  `<PreviewCard.Root handle={handle}>` and `<PreviewCard.Trigger handle={handle} payload={...}>`.
- The card renders in a portal: set tokens on the Popup's class or on `:root`, and `data-theme` on
  the Positioner when the link sits in a themed subtree.
- Reads `--ow-raised-bg` and `--ow-popup-shadow` (the arrow takes both), `--ow-fg`, `--ow-radius`,
  `--ow-focus`, and `--ow-ease-out`.

### Scroll Area

A scroller with a thin scrollbar of its own, the same in every browser, that floats over the content
and shows on hover and while scrolling. Registry item: `scroll-area`.

```tsx
import { ScrollArea } from "owsem-ui/base"; // or "@/components/owsem/scroll-area"
<ScrollArea.Root className="h-64">{content}</ScrollArea.Root>
<ScrollArea.Root className="h-64" fade>{content}</ScrollArea.Root>
```

- The component has no size: set a height or a max-height on the Root with CSS, or nothing scrolls.
  It fills its parent's width, and adds no width for the scrollbar.
- With only content inside, Root draws the other parts for both axes. To give a part its own props,
  write them out; a Viewport among Root's direct children turns the drawing off:

  ```tsx
  <ScrollArea.Root className="h-64">
    <ScrollArea.Viewport ref={viewport} id="list">{content}</ScrollArea.Viewport>
    <ScrollArea.Scrollbar />
    <ScrollArea.Scrollbar orientation="horizontal" />
    <ScrollArea.Corner />
  </ScrollArea.Root>
  ```

  Viewport draws Content and Scrollbar draws Thumb when left out; no Scrollbar means none shows. Do
  not wrap the Viewport in a component of your own, which hides it from Root: pass yours to its
  `render`. Content is as wide as its longest line (Base UI's `min-width: fit-content`); for text
  that truncates instead, write it out with `style={{ minWidth: 0 }}`.
- `fade` on the Root fades an edge while there is more to scroll that way; `--fade-size` on the Root
  or above sets how far (2em by default). A Viewport is a tab stop while its content overflows; set
  `tabIndex={-1}` on it when everything inside can already take focus.
- Restyle with plain CSS: `.list .ow-scroll-area__thumb { background-color: ... }`, and for the
  width `.list .ow-scroll-area__scrollbar[data-orientation="vertical"] { inline-size: 10px; }`.
  Give content room at the edge: the thumb's press area reaches 24px in while the scrollbar shows.
- The rule that hides native scrollbars is in the stylesheet. Base UI still adds a `<style>` for it
  unless the app is wrapped in `<CSPProvider disableStyleElements>`, which a strict CSP needs.
- Reads `--ow-muted` (the thumb, at 72%), `--ow-radius`, `--ow-focus`, and `--ow-ease-out`.

### Checkbox Group

Several checkboxes with one shared value. Each option is a `<label>` row holding a Checkbox, laid out as
Radio Group's. Registry item: `checkbox-group` (the box is `checkbox`).

```tsx
import { Checkbox, CheckboxGroup } from "owsem-ui/base"; // or "@/components/owsem/checkbox-group"
<CheckboxGroup aria-label="Toppings" defaultValue={["cheese"]}>
  <label>
    <Checkbox.Root value="cheese" />
    Cheese
  </label>
  <label>
    <Checkbox.Root value="olives" />
    Olives
  </label>
</CheckboxGroup>
<CheckboxGroup aria-label="Toppings" allValues={["cheese", "olives"]}>
  <label>
    <Checkbox.Root parent />
    All
  </label>
  {/* ...the rows, in a div with padding-inline-start if you want them indented */}
</CheckboxGroup>
```

- `CheckboxGroup` is Base UI's: `value` and `defaultValue` (the names of the ticked boxes),
  `onValueChange(value, eventDetails)`, `allValues`, and `disabled`. OwsemUI adds `size` (`"sm"`, `"md"`
  default, `"lg"`: Button's fonts and row heights), which reaches the Checkboxes in it by context; a
  Checkbox's own `size` wins. Name it with `aria-label`, `aria-labelledby`, or a Field label. In a
  `<form>`, each box with a `name` and a `value` submits its value when ticked.
- A parent ("select all") box is `<Checkbox.Root parent />` with `allValues` on the group; it shows the
  minus while some are ticked. A nested, indented list is plain layout: no part, no prop.
- Rows, Glide, no width, no margin, a flex column, and no orientation prop: all as Radio Group. A press on
  a row toggles its box; do not add a hover style. A box with no label row gets no row styling.
- States: `data-disabled` and `data-size` on the group; `data-glide-active` on the lit row; the box's own
  states are Checkbox's.
- Sizes are in `em`; `--py` sets the rows' height. Reads `--ow-fg`, `--ow-muted` (disabled rows), and
  `--ow-hover` and `--ow-radius` (Glide); Checkbox's tokens are its own.

### Radio Group

One choice from a few options, all in view. Each option is a `<label>` row holding a round radio.
Registry item: `radio-group`.

```tsx
import { Radio, RadioGroup } from "owsem-ui/base"; // or "@/components/owsem/radio-group"
<RadioGroup aria-label="Delivery" defaultValue="standard">
  <label>
    <Radio.Root value="standard" />
    Standard
  </label>
  <label>
    <Radio.Root value="express" />
    Express
  </label>
</RadioGroup>
```

- `RadioGroup` is Base UI's: `value`, `defaultValue`, `onValueChange(value, eventDetails)`, `name`,
  `form`, `disabled`, `readOnly`, `required`, and `inputRef`. OwsemUI adds `size` (`"sm"`, `"md"`,
  the default, or `"lg"`: Button's fonts and heights). Name it with `aria-label` or
  `aria-labelledby`. In a `<form>`, `name` submits the value.
- `Radio.Root` draws its `Radio.Indicator` with no children; children replace it. The Indicator is
  mounted only while checked, unless `keepMounted`. Empty, it is the dot; a glyph as its children
  replaces the dot: `<Radio.Root value="a"><Radio.Indicator><Check /></Radio.Indicator></Radio.Root>`.
- A row is a `label` holding a radio, at any depth. A press on it picks the option, and Glide lights
  it on hover; do not add a hover style. A radio with no label row (including `<label htmlFor>`
  beside it) gets no row styling and no Glide: give it an `aria-label` or that label.
- The group has no width and no margin, and is a flex column. Lay it out with plain CSS or a utility
  on `className` (`flex-flow: row wrap`, or a grid); Glide follows, so do not add an orientation
  prop. Base UI's arrows already work in both directions and pick as they move; do not add your own.
- States: `data-checked`, `data-unchecked`, `data-disabled`, `data-readonly` on the radio and the
  Indicator; `data-size` and `data-disabled` on the group; `data-glide-active` on the lit row.
- Sizes are in `em`, so `font-size` scales it all. `--py` sets the rows' height, on the group or a
  row, and `--icon` the circle, on the radio, through `style`.
- Off is a 10% tint of the text color (13% on hover, 16% held), with no edge.
- Reads `--ow-fg` (the tint), `--ow-accent` and `--ow-primary-shadow` (on), `--ow-on-accent` (the
  dot), `--ow-muted`, `--ow-focus`, `--ow-edge` (high contrast),
  `--ow-hover` and `--ow-radius` (Glide).

### Number Field

A number input with a decrement and an increment button, and a scrub area. Registry item: `number-field`.

```tsx
import { Field, NumberField } from "owsem-ui/base"; // or "@/components/owsem/number-field"
<Field.Root name="quantity">
  <Field.Label>Quantity</Field.Label>
  <NumberField.Root defaultValue={2} min={0} max={20} />
</Field.Root>
<NumberField.Root defaultValue={3} aria-label="Quantity" />
<NumberField.Root defaultValue={50} size="sm">
  <NumberField.ScrubArea>
    <label htmlFor={id}>Amount</label>
    <NumberField.ScrubAreaCursor />
  </NumberField.ScrubArea>
  <NumberField.Group>
    <NumberField.Decrement />
    <NumberField.Input id={id} />
    <NumberField.Increment />
  </NumberField.Group>
</NumberField.Root>
```

- Parts, as Base UI's: `Root`, `Group`, `Input`, `Decrement`, `Increment`, `ScrubArea`, `ScrubAreaCursor`.
  `Root` with no children draws a `Group`; a `Group` with no children draws a `Decrement`, an `Input`, and
  an `Increment`; the buttons draw a minus and a plus, and the cursor a two-way arrow, when left empty.
  Children replace any of them.
- Props are Base UI's: `value`, `defaultValue`, `onValueChange(value, eventDetails)`, `min`, `max`,
  `step`, `smallStep`, `largeStep`, `format` (Intl.NumberFormat options: currency, percent, unit),
  `locale`, `name`, `required`, `disabled`, `readOnly`, `allowOutOfRange`, `snapOnStep`, and `ScrubArea`'s
  `direction`. OwsemUI adds `size` on `Root` (`"sm"`, `"md"` default, `"lg"`: 32, 40, 48 px tall, as
  Input), which sets the font and `--py` that every part reads; no part takes a `size`.
- Name the input with a Field label, or `aria-label`, `aria-labelledby`, `aria-describedby` on a `Root`
  with no children (they go to the Input it draws, nothing stays on the div). With children they stay on
  the Root as in Base UI: name `NumberField.Input` itself. The buttons are not tab stops, as in Base UI: the arrows, Shift, Alt, Home, and End step
  from the input. Base UI names them "Decrease" and "Increase": give an `aria-label` in another language.
- The `Group` is the field, drawn as Input: a 6% tint, 9% on hover, a focus ring while the input has
  focus, critical when invalid (shaking once), dim when disabled. The buttons are flat squares inset 4px,
  with the radius less that inset; at the `min` or `max`, Base UI disables a button and it dims.
- The field is `11em` wide by default; set `inline-size` on the Root. `ScrubArea` wraps the label with an
  `ew-resize` (or `ns-resize`) cursor; the cursor part is in a portal and appears only while dragging
  with a pointer that can lock.
- States: `data-disabled`, `data-readonly`, `data-invalid`, `data-focused`, `data-scrubbing` on every part;
  `data-size` on `Root`.
- Reads `--ow-fg`, `--ow-muted`, `--ow-hover`, `--ow-pressed-bg`, `--ow-critical`, `--ow-focus`,
  `--ow-edge`, `--ow-bg` (the cursor's halo), `--ow-radius`, and `--ow-motion-scale`.

### Slider

A value picker along a track: one thumb, or one for each number of a range. Registry item: `slider`.

```tsx
import { Field, Slider } from "owsem-ui/base"; // or "@/components/owsem/slider"
<Slider.Root defaultValue={40} aria-label="Volume" />
<Slider.Root defaultValue={[20, 80]} aria-label="Price" />
<Slider.Root defaultValue={40}>
  <Slider.Label>Volume</Slider.Label>
  <Slider.Value />
  <Slider.Control />
</Slider.Root>
<Field.Root name="volume">
  <Field.Label>Volume</Field.Label>
  <Slider.Root defaultValue={40} />
</Field.Root>
<Slider.Root orientation="vertical" defaultValue={40} aria-label="Bass" />
```

- Parts, as Base UI's: `Root`, `Label`, `Value`, `Control`, `Track`, `Indicator`, `Thumb`. `Root` with
  no children draws a `Control`; `Control` with no children draws a `Track`; `Track` with no children
  draws an `Indicator` and one `Thumb` for each number of `value` or `defaultValue` (each with its
  `index`, so it renders on the server). Children replace any of them; put the `Thumb` inside the
  `Track`, which it is placed against.
- Props are Base UI's: `value`, `defaultValue` (a number, or an array for a range), `onValueChange`,
  `onValueCommitted`, `min`, `max`, `step`, `largeStep`, `orientation`, `format`, `locale`, `name`,
  `disabled`, `minStepsBetweenValues`, `thumbCollisionBehavior`. OwsemUI adds `size` on `Root` (`"sm"`,
  `"md"` default, `"lg"`: a 4, 6, 8 px track with a 16, 20, 24 px thumb), which every part reads; no
  part takes a `size`.
- Name it with a `Slider.Label`, a Field label, or `aria-label` (and `aria-describedby`) on a `Root`
  with no children: they go to the thumbs it draws. With children they stay on the Root as in Base UI:
  name each `Slider.Thumb`, or label the Root. A range drawn by `Root` names both thumbs alike: write
  the thumbs yourself, each with its own `aria-label` ("Lowest price", "Highest price").
- The label is at the start and the value at the end, above the control, whose height is at least
  24px; the track is a 10% tint of the text color and the fill `--ow-accent` (`--ow-critical-solid`
  when invalid). The thumb is a white key with the surface shadow that grows a little under a mouse and
  while dragged (not with reduced motion). Base UI places the thumb and the fill by inline inset and
  size, so they follow the pointer at once and are not eased.
  The Track and the fill are drawn half a thumb past each end, so they start at the same line as the
  label; a background on either still shows. The Control has `touch-action: pan-y` (`pan-x` upright).
- Upright, it is a column 12rem tall: set `block-size` on the Root to change that. Set `inline-size` for
  the width of a horizontal one.
- States: `data-dragging`, `data-disabled`, `data-invalid`, `data-orientation` on every part;
  `data-size` on `Root`.
- Reads `--ow-fg`, `--ow-muted`, `--ow-accent`, `--ow-critical-solid`, `--ow-on-accent`,
  `--ow-surface-shadow`, `--ow-focus`, `--ow-edge` (more contrast), and `--ow-motion-scale`.

### OTP Field

A one-time code, one character to a slot. Registry item: `otp-field`.

```tsx
import { Field, OTPField } from "owsem-ui/base"; // or "@/components/owsem/otp-field"
<Field.Root name="code">
  <Field.Label>Verification code</Field.Label>
  <OTPField.Root length={6} />
</Field.Root>
<OTPField.Root length={4} size="sm" mask aria-label="PIN" />
<Field.Root>
  <Field.Label>Code</Field.Label>
  <OTPField.Root length={6}>
    <OTPField.Input />
    <OTPField.Input aria-label="2" />
    <OTPField.Input aria-label="3" />
    <span aria-hidden="true">-</span>
    <OTPField.Input aria-label="4" />
    <OTPField.Input aria-label="5" />
    <OTPField.Input aria-label="6" />
  </OTPField.Root>
</Field.Root>
```

- Parts, as Base UI's: `Root` and `Input`. `Root` with no children draws one `Input` for each of
  `length`; with children the slots are yours, and a separator is plain markup.
- Props are Base UI's: `length` (required), `value`, `defaultValue`, `onValueChange`,
  `onValueComplete`, `onValueInvalid`, `validationType` (`"numeric"` default, `"alpha"`,
  `"alphanumeric"`, `"none"`), `mask`, `autoSubmit`, `readOnly`, `disabled`, `required`, `name`,
  `normalizeValue`. A pasted code fills every slot. OwsemUI adds `size` on `Root` (`"sm"`, `"md"`
  default, `"lg"`: each slot is a 32, 40, 48 px square, as Input is tall).
- Name the group with a Field label, or `aria-label` or `aria-labelledby` on the `Root`; when `Root`
  draws the slots, `aria-label` also names them: "Code" for the first (through a hidden label) and
  "Code 2/6" for the rest. With your own slots, Base UI names the first from the label and ignores
  its `aria-label`: give the others an `aria-label`.
- Slots are drawn as Input (a 6% tint, 9% on hover, a focus ring, critical when invalid, dim when
  disabled) with a centered tabular digit, 0.5em apart, the row from the start edge. Invalid shakes
  the row once (a blink with reduced motion); a complete code looks like any other. Six slots at `md` are 275px.
- States: `data-invalid`, `data-disabled`, `data-complete`, `data-filled` (slots) on the parts;
  `data-size` on `Root`.
- Reads `--ow-fg`, `--ow-critical`, `--ow-radius`, `--ow-focus`, `--ow-edge` (more contrast), and
  `--ow-motion-scale`.

### Separator

```tsx
import { Separator } from "owsem-ui/base"; // or "@/components/owsem/separator"
<Separator />
<Separator orientation="vertical" />
```

- Renders `<div role="separator">` with `aria-orientation`, `data-orientation`, and the
  `ow-separator` class: one 1 px hairline, a border in the line color. Not
  focusable, with no keyboard interaction. Use it instead of `<hr>` or a bordered `div`.
- Props: `orientation` (`"horizontal"`, the default, or `"vertical"`), `className` (a string),
  `style`, and `render`. Other props pass through to Base UI. The ref goes to the `div`.
- Reads `--ow-line`.

### Kbd

```tsx
import { Kbd } from "owsem-ui/base"; // or "@/components/owsem/kbd"
<p>Press <Kbd>⌘K</Kbd> to search.</p>
```

- Renders `<kbd class="ow-kbd">`: a small keycap, an 8% tint of the text color with no edge, 0.75 of the
  surrounding text size, so it fits a sentence, a field, or the end of a list row. Not focusable.
  Use it for any key or shortcut shown to people, instead of a styled `<kbd>`.
- Props: `className`, `style`, and `render`; other props pass through to the `kbd`, which gets the
  ref.
- Hide a purely visual hint with `aria-hidden` when the control names its shortcut with
  `aria-keyshortcuts`.
- Reads `--ow-fg` (the tint), `--ow-muted`, and `--ow-radius`.

### Tabs

One panel at a time, picked from a row of tabs: a flat list (a tint of the text color, no edge or
shadow) with an accent-tint key, the same as Toggle Group's thumb, that slides under the active tab,
whose text turns accent. Registry item: `tabs`.

```tsx
import { Tabs } from "owsem-ui/base"; // or "@/components/owsem/tabs"
<Tabs.Root defaultValue="overview">
  <Tabs.List aria-label="Project">
    <Tabs.Tab value="overview">Overview</Tabs.Tab>
    <Tabs.Tab value="activity">Activity</Tabs.Tab>
  </Tabs.List>
  <Tabs.Panel value="overview">The project at a glance.</Tabs.Panel>
  <Tabs.Panel value="activity">What happened lately.</Tabs.Panel>
</Tabs.Root>
```

- `Root` takes Base UI's `value`, `defaultValue`, `onValueChange`, and `orientation`. Without
  `defaultValue`, the first enabled tab is picked once the page runs, so the server's HTML has no
  panel: set it on server-rendered pages.
- `List` takes `size` (`"sm"`, `"md"`, the default, or `"lg"`), `activateOnFocus` (arrows pick as they
  move; by default they only move focus, and Enter or Space picks), and `loopFocus`. It draws the
  indicator and Glide's highlight itself: Base UI's `Tabs.Indicator` is not exported, and nothing else
  needs wiring. Name it with `aria-label` or `aria-labelledby`.
- `List` fits its content, and scrolls sideways with no scrollbar when it does not fit. To stretch it,
  use plain CSS on a `className`; the key follows. Equal tabs are `.my-tabs .ow-tabs__list { inline-size:
  100%; }` and `.my-tabs .ow-tabs__tab { flex: 1; }`. There is no `equal` prop.
- `Tab` holds any node, such as an `svg` with text (sized to the font plus 2px); give one with only an
  icon an `aria-label`, and it is square. `render` makes it a link: `nativeButton={false}
  render={<a href="/docs" />}`.
- `Panel` has no padding or margin. Do not set `display` on a panel's own class, which would beat the
  `hidden` attribute that hides it: put your grid or flex on a child. It is a tab stop for scrolling;
  give it `tabIndex={-1}` if it starts with something focusable.
- Reads `--ow-fg` (the list's tint), `--ow-accent` and `--ow-raised-bg` (the indicator),
  `--ow-fg`, `--ow-muted`, `--ow-focus`, `--ow-hover` (Glide), and `--ow-radius`. Set
  them on the root, on one part, or around it. A tab's height is its own `--py`.

### Switch

An on/off setting that applies right away: a 10% tint of the text color while off (13% on hover),
the accent while on, and a white key with the surface shadow as its thumb, which moves on a
spring, stretches mid-travel, and squashes while held. Registry item: `switch`.

```tsx
import { Switch } from "owsem-ui/base"; // or "@/components/owsem/switch"
<Switch.Root aria-label="Wi-Fi" />
<label><Switch.Root defaultChecked /> Email alerts</label>
<Switch.Root checked={dark} onCheckedChange={setDark} aria-label="Dark mode">
  <Switch.Thumb>{dark ? <Moon aria-hidden /> : <Sun aria-hidden />}</Switch.Thumb>
</Switch.Root>
```

- `Root` is Base UI's Switch: a `<span role="switch">` with `aria-checked`, `data-checked` or
  `data-unchecked`, and a hidden input beside it. Controlled with `checked` and
  `onCheckedChange(checked, eventDetails)`, or uncontrolled with `defaultChecked`, plus `disabled`,
  `readOnly`, `required`, and, for a plain `<form>`, `name`, `value`, and `uncheckedValue`.
- Without children `Root` draws its `Thumb`; children replace it. Any icon in the thumb fills the key
  less 2px; it is decorative, so give it `aria-hidden`.
- It needs a name: a wrapping `<label>` or an `aria-label`. Keep it the same in both states.
- `size` is `"sm"`, `"md"` (default), or `"lg"`: Button's fonts, for 46 × 27, 48 × 28, or 52 × 30
  px. Sizes come from `em`, so `font-size` on the switch scales all of it. `inline-size` and
  `block-size` set with plain CSS or a utility also work: the thumb's size and travel follow the
  track. The press target stays at least 24 px.
- Reads `--ow-fg` (the off track and the icon), `--ow-accent` and `--ow-primary-shadow` (on),
  `--ow-on-accent` (the thumb) and `--ow-surface-shadow` (its shadow), `--ow-edge` (high contrast), `--ow-radius`,
  `--ow-motion-scale`, and `--ow-focus`.

### Avatar

A circle for a person or a team: a picture with initials or an icon behind it, on Button's heights
(32, 40, 48 px). A flat 10% tint of the text color with no edge. Registry item: `avatar`.

```tsx
import { Avatar } from "owsem-ui/base"; // or "@/components/owsem/avatar"
<Avatar.Root>
  <Avatar.Image src="/ana.jpg" alt="Ana Rahman" />
  <Avatar.Fallback>AR</Avatar.Fallback>
</Avatar.Root>
<Avatar.Group size="sm" aria-label="Design team">
  <Avatar.Root render={<a href="/ana" aria-label="Ana" />}>
    <Avatar.Fallback>A</Avatar.Fallback>
  </Avatar.Root>
  <Avatar.Root><Avatar.Fallback>+3</Avatar.Fallback></Avatar.Root>
</Avatar.Group>
```

- Base UI's parts: `Root`, `Image` (in the DOM only once loaded; fades in over the tint, since Base UI renders `Fallback` only while the picture is not loaded), and
  `Fallback` (gone once the image has loaded; `delay` holds it back). Ours: `Group`.
- `size` is `"sm"`, `"md"` (default), or `"lg"`. `Avatar.Group`'s `size` is the size of the avatars
  in it; an avatar's own `size` wins.
- `Group` is a `<div role="group">`: give it an `aria-label`. Its avatars overlap by an eighth and each
  is cut out of the one before it with a mask, so it works on any surface; right to left mirrors it.
  A count is just an `Avatar.Root` with `Avatar.Fallback` ("+3").
- An avatar is not focusable. `render={<a href />}` (or a `button`) makes it interactive, with a 2px
  focus ring shown whole in a group; a hovered button or link also shows whole, in front of its
  neighbors, and the avatar after it is cut at its start where the front one sits (the same for a
  focused one). A plain avatar does not react to the pointer. Names on hover: compose with Tooltip,
  `<Tooltip.Trigger render={<Avatar.Root render={<button type="button" />} aria-label="Ana" />} />`,
  inside one `Tooltip.Provider` (`delay={100}` suits names); Avatar needs no prop for it. Name the person with the image's `alt`, or an `aria-label`.
- An `svg` in `Fallback` is the font's size plus 2px; keep it `aria-hidden`.
- Reads `--ow-fg` (tint and initials), `--ow-focus`, `--ow-edge` (high contrast), and `--ow-ease-out`.

### Progress

How far a task has got: a label at the start and the value at the end above a pill track (a 10% tint
of the text color), with an accent fill. Registry item: `progress`.

```tsx
import { Progress } from "owsem-ui/base"; // or "@/components/owsem/progress"
<Progress.Root value={60}>
  <Progress.Label>Uploading</Progress.Label>
  <Progress.Value />
  <Progress.Track />
</Progress.Root>
<Progress.Root value={null} aria-label="Loading" /> // indeterminate
```

- Base UI's parts: `Root`, `Track`, `Indicator`, `Value`, `Label`. `Root` without children draws its
  `Track`, and a `Track` without children draws its `Indicator`; with a `Label` or `Value`, write
  `<Progress.Track />` yourself. `value`, `min`, `max`, `format`, `locale`, and `getAriaValueText`
  are Base UI's. Name it with a `Label` or an `aria-label`.
- `size` is `"sm"`, `"md"` (default), or `"lg"`: a 4, 8, or 12 px track.
- The fill is as wide as the track and moves with `translate` on the glide spring (Base UI's inline
  `width` is left out by the part; `Root` writes the share to `--_value`). `value={null}`
  runs a CSS animation of a segment along the track, the one animation that runs at rest; it stops
  when a value is set. With reduced motion nothing moves and the segment sits still in the middle.
- `Value` is hidden from screen readers: `Root` says it. Say when a task is done in text.
- Reads `--ow-fg`, `--ow-muted` (value), `--ow-accent` (fill), `--ow-edge` (high contrast),
  `--ow-spring-glide`, and `--ow-ease-in-out`.

### Meter

A value within a range, such as disk space: the same look as Progress, its own component with the
`meter` role. Registry item: `meter`.

```tsx
import { Meter } from "owsem-ui/base"; // or "@/components/owsem/meter"
<Meter.Root value={62} tone="warning">
  <Meter.Label>Storage</Meter.Label>
  <Meter.Value />
  <Meter.Track />
</Meter.Root>
```

- Parts and props as in Progress, with `value` always a number. `tone` is `"accent"` (default),
  `"good"`, `"warning"`, or `"critical"`: the fill reads `--ow-accent`, `--ow-good`, `--ow-warning`,
  or `--ow-critical`. The page decides the tone: there is no `low`, `high`, or `optimum`.
- Color is never the only signal: keep `Meter.Value` or an `aria-valuetext`. In forced colors the fill
  is the system's highlight whatever the tone.
- Parts of a whole (a breakdown): put `Meter.Segment`s (`name`, `value`, optional `tone`) in the `Meter.Track`
  and a `Meter.Legend` (`role="group"`, give it an `aria-label`) of `Meter.LegendItem`s (`name`, optional
  `tone`, with a `Meter.LegendValue` for the figure) beside the Root inside a `Meter.Group`. The Legend must be
  outside the Root: a meter's children are not read and its buttons must be. The parts should add up to the
  Root's `value`; a part is its share of `min` to `max`, the unfilled rest is drawn from `value`, and a full
  meter has none. Without a `tone` a part's color steps from the accent toward the text color by position
  (every fifth restarts); a `tone` paints it in that token and its LegendItem needs the same `tone` for the dot.
- `Meter.Group`: `active` / `defaultActive` / `onActiveChange(name | null)`, `size` (reaches the Root and the
  Legend), and children that may be a function of `shown` (the part under a mouse, else the active one). Pressing
  an item picks its part (`aria-pressed`) and the other segments fade to 0.38; pressing it again clears it.
  Without a Group the parts render and nothing is active. `Meter.LegendItem` is a Base UI Button (`render`,
  `disabled`).

### Badge

A small pill label for a status or a category. Registry item: `badge` (brings `status-dot`).

```tsx
import { Badge } from "owsem-ui/base"; // or "@/components/owsem/badge"
<Badge tone="good">Active</Badge>
<Badge tone="critical" dot="ping">Incident</Badge>
```

- Renders `<span class="ow-badge">`: a flat tint of its tone with text in that tone, no edge, a
  pill whatever `--ow-radius` is. Not focusable. Use it instead of a styled `span` for statuses,
  categories, and markers such as "Primary".
- Props: `tone` (`"neutral"` default, `"accent"`, `"good"`, `"warning"`, `"critical"`), `size`
  (`"sm"`, `"md"` default, `"lg"`: 20, 24, or 28px tall), `dot` (`true` for a Status Dot in the
  badge's tone before the text, `"ping"` for a live one), `className`, `style`, `render` (e.g.
  `render={<a href="…" />}`, which gets a focus ring). Other props pass through; the ref goes to
  the `span`. `badgeVariants({ size, tone })` gives the classes.
- The tone is never the only signal: the text must say the status. An `svg` child is sized to
  1em; give it `aria-hidden`. The dot is `aria-hidden`.
- Reads `--ow-fg` (the neutral tint, and 30% of every tone's text), `--ow-muted`, `--ow-accent`,
  `--ow-good`, `--ow-warning`, `--ow-critical` (14% tint, 70% of the text), and `--ow-focus`.

### Status Dot

A small round dot for a status, beside its label. Registry item: `status-dot`.

```tsx
import { StatusDot } from "owsem-ui/base"; // or "@/components/owsem/status-dot"
<span><StatusDot tone="good" ping /> Healthy</span>
<StatusDot tone="critical" label="Down" />
```

- Renders `<span class="ow-status-dot" aria-hidden="true">`: a round dot in `--ow-muted`,
  `--ow-accent`, `--ow-good`, `--ow-warning`, or `--ow-critical`. Always pair it with text; with
  nothing beside it, give it `label` (or `aria-label`) and it becomes `role="img"` with that name.
- Props: `tone` (`"neutral"` default, `"accent"`, `"good"`, `"warning"`, `"critical"`), `size`
  (`"sm"` 6px, `"md"` 8px default, `"lg"` 10px), `ping` (a wave from the dot for a live state only),
  `label`, `className`, `style`, `render`. The ref goes to the `span`.
  `statusDotVariants({ size, tone, ping })` gives the classes.
- Idle cost is zero without `ping`. With `ping` a `::before` animates transform and opacity
  (1.4s, `--ow-ease-out`, spread scaled by `--ow-motion-scale`); under `prefers-reduced-motion` the
  wave is gone. In forced colors the dot is the system text color.
- Inside a Badge, use `<Badge dot>` rather than a StatusDot child.

### Skeleton

A placeholder in the shape of content that is still loading. Registry item: `skeleton`.

```tsx
import { Skeleton } from "owsem-ui/base"; // or "@/components/owsem/skeleton"
<section aria-busy="true" aria-label="Profile">
  <Skeleton variant="circle" />
  <Skeleton variant="text" lines={2} />
  <p role="status">Loading the profile…</p>
</section>
```

- Renders `<span class="ow-skeleton" aria-hidden="true">`, an 8% tint of the text color with no edge.
  It pulses its opacity every 2s and holds still under `prefers-reduced-motion`. Use it for loading
  states instead of hand-styled gray boxes.
- `variant`: `"rect"` (default: 40px tall, `--ow-radius` corners), `"circle"` (40px, an avatar), or
  `"text"`, a stack of `.ow-skeleton__line`s, each one line of the surrounding text tall with a 0.8em
  bar. `lines` (default 1) sets how many; the last of several is 60% wide.
- `width` and `height` take a number of pixels or a CSS length. A `circle` given one takes it for
  both. `className`, `style`, `render`, and `ref` pass through; `data-variant` names the shape.
- It is hidden from assistive technology: put `aria-busy` on the region that loads, and a
  `role="status"` text (or a Spinner) that says what loads.
- Compose cards, tab bars, and table rows from the shapes.
- Reads `--ow-fg` (the tint) and `--ow-radius`.

### Chart

Line, area, and bar charts drawn in SVG, with no chart library. Registry item: `chart`.

```tsx
import { Chart } from "owsem-ui/base"; // or "@/components/owsem/chart"
<Chart.Root data={sales} x="date" config={{ revenue: { label: "Revenue" } }} aria-label="Daily revenue">
  <Chart.Grid />
  <Chart.XAxis />
  <Chart.YAxis format={(n) => compact.format(n)} />
  <Chart.Area series="revenue" />
  <Chart.Tooltip />
  <Chart.Legend />
</Chart.Root>
```

- `data` is one record for each x position, `x` the key of its category (string, number, or Date),
  and `config` names each series by its key: `{ label, color? }`, in the legend's order. A value that
  is not a finite number is a gap. Without `color` the series take theme colors in turn.
- Parts, drawn in the order written: `Grid`, `XAxis`, `YAxis`, `Area`, `Line` (`dashed` for a
  comparison), `Bar`, `Tooltip`, `Legend`. `curve` on Area and Line: `"smooth"` (default) or
  `"linear"`. No pie or donut.
- Bars stand side by side; those with the same `stack` share a column, in the order written, the
  first at zero. Areas do not stack.
- A second y axis: `axis="end"` on a Line, Area, or Bar, and `<Chart.YAxis side="end" />`. Each
  axis has its own scale from zero; the grid follows the start one. `formatValue(value, series)`
  formats each series' values its own way.
- The scale always holds zero. The plot is twice as wide as tall; a height on the Root (or
  `style={{ blockSize: 140 }}`) wins. Without axes it is a small trend line.
- `formatValue` and `formatX` write the tooltip, the table, and the axes; an axis' `format` replaces
  it there. `locale` sets the default formats.
- `loading` draws a placeholder over the dimmed data and sets `aria-busy`; empty `data` shows
  `emptyLabel`. `hiddenSeries`, `defaultHiddenSeries`, `onHiddenSeriesChange` control the legend.
- Name it with `aria-label`. It is one Tab stop: arrows, Home, End, and Escape read the positions.
  A hidden table holds the data (`table={false}` leaves it out). Translate `xLabel`, `emptyLabel`,
  `loadingLabel`, and the Legend's `aria-label` ("Series").
- `Tooltip` takes a function child, `(point) => node`, for a card of your own.

### Pie Chart

Pie and donut charts drawn in SVG, for parts of a whole (values over time: Chart). Registry item:
`pie-chart`.

```tsx
import { PieChart } from "owsem-ui/base"; // or "@/components/owsem/pie-chart"
<PieChart.Root data={sales} name="method" value="total" config={{ cash: { label: "Cash" } }}
  variant="donut" aria-label="Sales by method">
  <PieChart.Pie />
  <PieChart.Center>{total}</PieChart.Center>
  <PieChart.Tooltip />
  <PieChart.Legend />
</PieChart.Root>
```

- `data` is one record per slice, clockwise from 12 o'clock; `name` is the key naming it, `value`
  the key of its number, and `config` holds each name's `{ label, color? }`. A value below zero or
  not a number gets no slice; zero is listed at 0%.
- With no children the Root draws `Pie`, `Tooltip`, and `Legend`; with children, only what you write.
- `variant`: `"pie"` (default) or `"donut"`. `Center` is drawn in a donut only.
- The pie is square and at most 20rem wide: change `max-inline-size` on the Root, or give it a height.
- `Legend` shows each slice's percent of those shown (`percent={false}` leaves them out) and hides
  slices; `hiddenSlices`, `defaultHiddenSlices`, `onHiddenSlicesChange` control it.
- `formatValue` writes the tooltip and the table; `locale` the default numbers and the percents.
- A list instead of a row: give the `Legend` `flexDirection: "column"`; its percents go to the end.
- `loading` draws a placeholder and sets `aria-busy`; with no value above zero, `emptyLabel` shows.
- Name it with `aria-label`. It is one Tab stop: arrows, Home, End, and Escape read the slices.
  Translate `nameLabel`, `valueLabel`, `shareLabel`, `emptyLabel`, `loadingLabel`, and the Legend's
  `aria-label` ("Slices").
- `Tooltip` takes a function child, `(point) => node`, for a card of your own.

### Spinner

Work of unknown length: the ring of a loading Button. Registry item: `spinner`.

```tsx
import { Spinner } from "owsem-ui/base"; // or "@/components/owsem/spinner"
<Spinner label="Loading the report" />
<p role="status"><Spinner aria-hidden /> Saving the draft…</p>
```

- Renders `<span class="ow-spinner" role="status">` with `svg.ow-spinner__indicator` and a visually
  hidden `span.ow-spinner__label`. It is the same svg, size (`1em + 2px`), and timing (a turn every
  0.8s) as Button's `loading` spinner; under reduced motion it pulses opacity instead of turning.
- `label` (default `"Loading"`) is what screen readers read: translate it. With `aria-hidden` there
  is no role and no label; use that when a status text beside it says the same.
- `size`: `"sm"`, `"md"`, or `"lg"`, Button's text sizes (15, 16, or 18px rings), with
  `data-size`. Without it, the surrounding text sets the size; use `font-size` for any other.
- The ring is `currentColor` and reads no theme token. There is no overlay component: center it in
  an absolute layer over the area that loads, and put `aria-busy` on the area.
- Use Progress for measurable work and Skeleton for content of known shape.

### Card

A wrapper for related content: a panel on the surface shadow with the theme's radius and no edge,
or a recessed well. Registry item: `card`.

```tsx
import { Card } from "owsem-ui/base"; // or "@/components/owsem/card"
<Card.Root>
  <Card.Header>
    <Card.Title>Storage</Card.Title>
    <Card.Description>The disk space the app uses.</Card.Description>
    <Card.Action><Button size="sm" variant="ghost">View all</Button></Card.Action>
  </Card.Header>
  <Card.Content>12 GB of 40 GB used.</Card.Content>
  <Card.Footer>Checked a minute ago</Card.Footer>
</Card.Root>
<Card.Root render={<a href="/apps/wordpress" />}>…</Card.Root> // the whole card is one link
```

- Parts (ours, no Base UI part): `Root` (`div`), `Header` (`div`, a grid), `Title` (`h3`; `render={<h2 />}`
  for another level), `Description` (`p`), `Action` (`div`, at the end of the Header, centered on the
  Title's line), `Content` (`div`), `Footer` (`div`, a wrapping row, muted text). Each takes `className`,
  `style`, `render`, and a ref.
- `variant` is `"default"` (panel, `--ow-surface-shadow`) or `"well"` (`--ow-well-bg`, no shadow; put
  it inside a panel). `size` is `"sm"`, `"md"` (default), or `"lg"`: 16, 20, or 24 px padding. The Root
  pads top and bottom; Header, Content, and Footer pad their sides, so anything else put directly in
  the Root (a divided list, an image) runs to the card's sides. `data-variant` and `data-size` are always set.
- Rendered as an `a` or `button` it looks the same, takes a 2px `--ow-focus` ring, and tints with
  `--ow-hover` on hover; never an edge. No Action or other controls inside an interactive card;
  inside a `button`, render every part as `span`.
- Reads `--ow-panel`, `--ow-surface-shadow`, `--ow-well-bg`, `--ow-radius`, `--ow-fg`, `--ow-muted`,
  `--ow-hover`, and `--ow-focus`. No motion.

### Empty State

A centered block for nothing yet, nothing found, or a failed load, on a faint 4% tint of the text
color with the theme's radius (no dashed border). Registry item: `empty-state`.

```tsx
import { EmptyState } from "owsem-ui/base"; // or "@/components/owsem/empty-state"
<EmptyState.Root>
  <EmptyState.Icon><Inbox /></EmptyState.Icon>
  <EmptyState.Title>No apps yet</EmptyState.Title>
  <EmptyState.Description>Install one from the catalog.</EmptyState.Description>
  <EmptyState.Actions><Button size="sm">Open catalog</Button></EmptyState.Actions>
</EmptyState.Root>
<EmptyState.Root size="sm"><EmptyState.Title>No history yet</EmptyState.Title></EmptyState.Root>
```

- Parts (ours): `Root` (`div`), `Icon` (`span`, `aria-hidden`, a tinted tile holding an `svg`),
  `Title` (`p`; render a heading when it is the page), `Description` (`p`, muted, max 28rem),
  `Actions` (`div`, a centered wrapping row). Use only the parts you need.
- `size`: `"sm"` (one-liner in a section, list, or dialog; 32 px tile; with no Description the Title
  goes muted and regular weight), `"md"` (default, fills a section; 40 px), `"lg"` (stands in for a page;
  48 px, 16 px title). `tone`: `"default"` or `"critical"` (the Icon takes a 12% `--ow-critical` tint and
  the Root gets `role="alert"` unless you pass another `role`). Give `role="status"` to one that appears
  after a search or filter. `data-size` and `data-tone` are always set.
- Compose it inside a Card's Content for a section that has nothing yet; set
  `background-color: transparent` on the Root to drop the tint.
- Reads `--ow-fg`, `--ow-muted`, `--ow-critical`, and `--ow-radius`. No motion.

### Alert

An inline message beside the content it is about. Registry item: `alert`.

```tsx
import { Alert } from "owsem-ui/base"; // or "@/components/owsem/alert"
<Alert.Root tone="critical">
  <Alert.Icon />
  <Alert.Title>Deploy failed</Alert.Title>
  <Alert.Description>The build stopped at step 3 of 5.</Alert.Description>
  <Alert.Actions>
    <Button size="sm">Retry</Button>
  </Alert.Actions>
</Alert.Root>
```

- `tone`: `"neutral"` (default), `"accent"` (a suggestion, a first step), `"good"`, `"warning"`, or
  `"critical"` (needs action now); `size`: `"md"` (default, a page) or `"sm"` (a dialog, a compact
  card). A flat tint of the tone with no edge or shadow, `--ow-radius` corners.
- `role` is `"alert"` when critical and `"status"` otherwise; a `role` of yours wins (`"note"` for a
  message that never changes). Keep `critical` for what needs attention now.
- `Alert.Icon` draws the tone's Lucide icon (info, circle-check, triangle-alert, octagon-alert), each
  of its own shape, always `aria-hidden`; children replace it. With a Title and more under it, the
  icon's top is level with the title's capitals; a Title or Description alone is centered on the
  icon's line. Without a Title the Description is the whole message, on the icon's line. Every part takes `className`, `render`, and `ref`; render
  the Title as a heading where the page needs one.
- No close part: to dismiss, put a button in `Alert.Actions` and remove the alert in your state. Use
  Toast for messages that come and go by themselves.
- Reads `--ow-fg`, `--ow-muted`, `--ow-accent`, `--ow-good`, `--ow-warning`, `--ow-critical`,
  `--ow-radius`, and `--ow-edge`. It does not move.

### Breadcrumb

Where this page sits in the site: muted links from the top down, chevrons between them, and this
page in the text color. Registry item: `breadcrumb`.

```tsx
import { Breadcrumb, Menu } from "owsem-ui/base"; // or "@/components/owsem/breadcrumb" and ".../menu"
<Breadcrumb.Root aria-label="Breadcrumb">
  <Breadcrumb.List>
    <Breadcrumb.Item>
      <Breadcrumb.Link render={<Link href="/" />}>Home</Breadcrumb.Link>
    </Breadcrumb.Item>
    <Breadcrumb.Separator />
    <Breadcrumb.Item>
      <Menu.Root>
        <Breadcrumb.Ellipsis render={<Menu.Trigger />} aria-label="Show path" />
        <Menu.Portal>
          <Menu.Positioner align="start">
            <Menu.Popup>
              <Menu.LinkItem href="/docs">Docs</Menu.LinkItem>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </Breadcrumb.Item>
    <Breadcrumb.Separator />
    <Breadcrumb.Item>
      <Breadcrumb.Page>Breadcrumb</Breadcrumb.Page>
    </Breadcrumb.Item>
  </Breadcrumb.List>
</Breadcrumb.Root>
```

- Every part is a plain element with `render`, `ref`, and `className`: Root `nav` (named
  "Breadcrumb"; pass `aria-label` in the page's language), List `ol`, Item `li`, Link `a` (a router
  link goes in `render`), Page `span` with `aria-current="page"` (not a link), Separator `li`
  (`role="presentation"`, `aria-hidden`; a chevron that flips in right-to-left writing, or your
  children such as `/`), Ellipsis `span` of three dots.
- Put a Separator between Items, not inside them. Do not add `aria-current` or a link to the Page.
- Folded crumbs: `<Breadcrumb.Ellipsis render={<Menu.Trigger />} aria-label="…" />` makes a 24px
  quiet button, tinted on hover and while the menu is open. It needs the `aria-label`.
- Labels are one line, cut with an ellipsis at 12rem; change it with `max-inline-size` on a Link or
  Page. The list wraps when it runs out of room. Text is 0.875rem.
- Reads `--ow-muted` (links, dots; the chevron at 70%), `--ow-fg` (the page, hover), `--ow-hover`
  (the dots button), `--ow-focus`, `--ow-radius`, and `--ow-ease-out`.

### Pagination

A long list one page at a time: pages, Previous, and Next as Button's ghost, the page under the
pointer lit by Glide, the current page Toggle Group's accent-tint key. Registry item: `pagination`.

```tsx
import { Pagination, paginationRange } from "owsem-ui/base"; // or "@/components/owsem/pagination"
<Pagination.Root aria-label="Pagination" size="md">
  <Pagination.List>
    <Pagination.Item>
      <Pagination.Previous href={`?page=${page - 1}`} label="Previous" disabled={page <= 1} />
    </Pagination.Item>
    {paginationRange({ page, pageCount }).map((item) =>
      typeof item === "number" ? (
        <Pagination.Item key={item}>
          <Pagination.Link href={`?page=${item}`} current={item === page}>{item}</Pagination.Link>
        </Pagination.Item>
      ) : (
        <Pagination.Item key={item}><Pagination.Ellipsis /></Pagination.Item>
      ),
    )}
    <Pagination.Item>
      <Pagination.Next href={`?page=${page + 1}`} label="Next" disabled={page >= pageCount} />
    </Pagination.Item>
  </Pagination.List>
</Pagination.Root>
```

- `paginationRange({ page, pageCount, siblings = 1, boundaries = 1 })` returns numbers and
  the markers `"ellipsis-start"` and `"ellipsis-end"` (distinct, so `key={item}` works; narrow with
  `typeof item === "number"`): always `2 × boundaries + 2 × siblings + 3` items, so nothing shifts,
  and a marker stands for two pages or more. Do not write your own page-window logic.
- Root renders `nav` (named "Pagination"; pass `aria-label`), with `size` `"sm"`, `"md"` (default),
  or `"lg"`: 32, 40, 48px tall, for every part. List is `ul`, Item `li`.
- Link, Previous, and Next render `a` by default (pages per URL; a router link goes in `render`). For a
  page kept in state, `render={<button type="button" />}` with `onClick`. `current` on a Link sets
  `aria-current="page"` and the accent key. Previous/Next take `label` (localize it; default
  "Previous"/"Next") and `iconOnly` (chevron alone, `label` becomes the name).
- `disabled` (first or last page): dimmed, `aria-disabled`, not a Tab stop, goes nowhere. A link loses
  its `href`; a router link in `render` is set aside; a `<button>` in `render` gets `disabled`.
- Ellipsis is a page-sized `span` of three dots with `aria-hidden`.
- Range text ("1–20 of 143") and a rows-per-page Select go outside the `nav`, beside it.
- Reads `--ow-fg`, `--ow-accent` and `--ow-raised-bg` (the current page), `--ow-muted` (ellipsis),
  `--ow-hover` (Glide), `--ow-pressed-bg`, `--ow-focus`, and `--ow-radius`.

### File Upload

Chooses, checks, and previews files; the app's `onUpload` sends each one and reports progress.
OwsemUI's own (Base UI has none). Registry item: `file-upload` (installs Button and Progress too).

```tsx
import { FileUpload } from "owsem-ui/base"; // or "@/components/owsem/file-upload"
<FileUpload.Root accept="image/*" maxSize={5_000_000} multiple onUpload={upload} />

// A rejection is that file's error. Stop when `signal` aborts (the file was removed).
async function upload(file: File, { onProgress, signal, id }: FileUpload.UploadContext) {}
```

- The shortest use draws `Dropzone`, `List`, and `Rejections`. One image (`accept="image/*"`, not
  `multiple`) fills the zone with Replace and Remove; no List. A grid: compose
  `<Dropzone />`, `<List layout="grid" />`, `<Rejections />` as Root's children.
- Root props: `accept`, `maxSize` (bytes), `maxFiles`, `multiple` (default `maxFiles > 1`),
  `disabled`, `required`, `name` (the form submits the chosen files; read them with `FormData`),
  `value` / `defaultValue` / `onValueChange(entries, { reason })`, `onUpload`, `onFilesReject`,
  `labels`, `locale` (default `"en-US"`).
- An entry is `{ id, file?, name, size?, type?, url?, status, progress, error? }`; `status` is
  `ready`, `uploading`, `done`, or `error`. A file already on the server needs only
  `{ id, name, url }` in `defaultValue`.
- Parts: `Root`, `Dropzone`, `Title`, `Description`, `Trigger`, `List` (children may be
  `(entry) => <Item entry={entry} />`), `Item`, `ItemPreview`, `ItemName`, `ItemStatus`,
  `ItemProgress`, `ItemRetry`, `ItemRemove`, `Rejections`. Keep a `Trigger` in a custom Dropzone.
- Progress stays indeterminate until `onProgress` is called; `fetch` cannot report it, so use
  `XMLHttpRequest` or the client's progress event.
- Inside `Field.Root` it takes the label, description, and error; `Field.Error match="valueMissing"`
  for `required`.
- The single image is square: reshape the Dropzone with a class (`aspect-4/3`).
- Reads `--ow-fg`, `--ow-muted`, `--ow-accent`, `--ow-critical`, `--ow-panel`, `--ow-raised-bg`,
  `--ow-surface-shadow`, `--ow-radius`, `--ow-focus`, and `--ow-motion-scale`.

### Calendar

A month grid for one date or a range, on `Date` and `Intl` only (no date library). Registry item:
`calendar`.

```tsx
import { Calendar } from "owsem-ui/base"; // or "@/components/owsem/calendar"
<Calendar.Root value={date} onValueChange={setDate} />
<Calendar.Root mode="range" numberOfMonths={2} defaultValue={{ start: null, end: null }} />
```

- A date is a `Date` at local midnight, compared by year, month, and day. A range is
  `{ start: Date | null, end: Date | null }`. Do not use `toISOString()` for the day.
- `min`, `max`, `isDateDisabled(date)`, `maxDays` (range), `locale` (default `"en-US"`),
  `weekStartsOn` (0 is Sunday), `month`/`onMonthChange`, `numberOfMonths` 1 or 2,
  `showOutsideDays`, `disabled`, `readOnly`, `size`.
- `renderDay={(day) => ...}` replaces a day's content (`day.text` is the number); name anything it
  adds through `labels.day`.
- Parts: `Root`, `Previous`, `Next`, `Month`, `Title`, `Grid`, `Day`. Root draws them without children.
- Pass `defaultMonth` when the month must be in the server's markup.

### Date Picker

A select-like field that opens a Calendar in a popover; typing a date is not supported. Registry item:
`date-picker`.

```tsx
import { DatePicker } from "owsem-ui/base"; // or "@/components/owsem/date-picker"
<Field.Root name="date">
  <Field.Label>Date</Field.Label>
  <DatePicker.Root required clearable />
  <Field.Error match="valueMissing">Pick a date.</Field.Error>
</Field.Root>
```

- `value`/`defaultValue`/`onValueChange` with `Date | null`; `name` submits `YYYY-MM-DD`.
- `placeholder`, `format`, `clearable`, `required`, `disabled`, `readOnly`, `size`, and Calendar's
  `min`, `max`, `isDateDisabled`, `locale`, `weekStartsOn`, `renderDay`.
- Parts: `Root`, `Trigger`, `Value`, `Clear`, `Popup`, `Calendar`. Root draws them without children.

### Date Range Picker

The same field for a range, with presets and two months (one below 768px). Registry item:
`date-range-picker`.

```tsx
import { DateRangePicker, dateRangePresets } from "owsem-ui/base";
<DateRangePicker.Root
  aria-label="Period"
  name="period"
  presets={dateRangePresets({ today: "Today" })}
  value={range}
  onValueChange={setRange}
/>
```

- `value` is `{ start, end }`; `onValueChange` runs when both ends are chosen or it is cleared.
- `name="period"` submits `period-start` and `period-end`; `Form onFormSubmit` and
  `Field.Root validate` get `"YYYY-MM-DD/YYYY-MM-DD"`.
- `presets` items are `{ label, range }` (a range or a function); `maxDays`, `min`, `max`.
- Parts: Date Picker's and `Presets`.

### Textarea

Text over several lines: an Input that renders a `<textarea>`, with Input's tint, hover, ring,
invalid shake, and sizes, that grows with its text. Registry item: `textarea` (installs Input too).

```tsx
import { Textarea } from "owsem-ui/base"; // or "@/components/owsem/textarea"
<Textarea aria-label="Note" />
<Textarea aria-label="Message" minRows={2} maxRows={6} value={text} onValueChange={setText} />
<Field.Root><Field.Label>Bio</Field.Label><Textarea /><Field.Error /></Field.Root>
```

- Renders `textarea.ow-input.ow-textarea` with `data-size` and Base UI's field states. It is a Field
  control itself: put it straight in `Field.Root`; never `Field.Control render={<Textarea />}`.
- Props: `size` (`sm`, `md` default, `lg`: Input's type and padding), `minRows` (3: the floor and the
  empty height), `maxRows` (a ceiling, then it scrolls), `rows` (defaults to `minRows`, for browsers
  without `field-sizing`), `cols`, `wrap`, and Input's `value`/`defaultValue`/`onValueChange`.
  `ref`, `className`, and `style` reach the textarea. It resizes vertically; `resize-none` stops it.
- `textareaVariants({ size })` styles a plain `<textarea>` from a Server Component.
- Reads Input's tokens: `--ow-fg`, `--ow-critical`, `--ow-muted`, `--ow-radius`, `--ow-focus`, `--ow-edge`.

### Collapsible

One panel that opens and closes: a quiet trigger (a ghost Button's look) with its label at the start and
a chevron at the end, above a panel whose height animates. Registry item: `collapsible`.

```tsx
import { Collapsible } from "owsem-ui/base"; // or "@/components/owsem/collapsible"
<Collapsible.Root>
  <Collapsible.Trigger>Order details</Collapsible.Trigger>
  <Collapsible.Panel>Two shirts and a pair of trousers.</Collapsible.Panel>
</Collapsible.Root>
<Collapsible.Root size="sm">
  <Collapsible.Trigger icon={<Plus />}>FAQ</Collapsible.Trigger> {/* icon={null}: no chevron */}
  <Collapsible.Panel>Answer.</Collapsible.Panel>
</Collapsible.Root>
```

- Base UI's parts: `Root`, `Trigger`, `Panel`; `open`, `defaultOpen`, `onOpenChange`, `disabled`, and the
  Panel's `keepMounted` and `hiddenUntilFound` are Base UI's. The panel is in the page only while open.
- `Root` takes `size` (`"sm"`, `"md"` default, `"lg"`: 32, 40, 48 px triggers), which reaches the `Trigger` and
  the `Panel` by context (a trigger in a wrapper or heading too); a `Trigger`'s own `size` wins for that
  trigger only. `Trigger` takes `icon` (a node that replaces the chevron, `null` for none). An open trigger
  has `data-panel-open` for your own icon's CSS.
- `Panel` wraps its children in an inner element that has the size's text (13, 14, 16 px, weight 400, line
  height 1.5) and the padding (0.5em above, 1em below, the trigger's formula at the sides so the text lines
  up with the label), so the animated box has none. The height comes from Base UI's `--collapsible-panel-height` (pixels while moving, `auto`
  at rest, so late content is not clipped). Never set `display` on a hidden panel.
- Motion: 300ms on `--ow-ease-drawer` (no overshoot), the content fades; the chevron is two strokes that
  turn on the settle spring. Reduced motion, or `--ow-motion-scale: 0`, opens at once.
- Reads `--ow-fg`, `--ow-hover`, `--ow-pressed-bg`, `--ow-radius`, `--ow-focus`, `--ow-motion-scale`,
  `--ow-ease-drawer`, `--ow-ease-out`, and `--ow-spring-settle`.

### Accordion

Sections told apart by one hairline, each a full-width row that opens its panel. Registry item: `accordion`.

```tsx
import { Accordion } from "owsem-ui/base"; // or "@/components/owsem/accordion"
<Accordion.Root defaultValue={["1"]} size="sm">
  <Accordion.Item value="1">
    <Accordion.Trigger>What is OwsemUI?</Accordion.Trigger>
    <Accordion.Panel>React components on top of Base UI.</Accordion.Panel>
  </Accordion.Item>
  <Accordion.Item value="2" disabled>
    <Accordion.Trigger>Coming soon</Accordion.Trigger>
    <Accordion.Panel>Not yet.</Accordion.Panel>
  </Accordion.Item>
</Accordion.Root>
```

- Base UI's parts: `Root`, `Item`, `Header`, `Trigger`, `Panel`; `value`, `defaultValue`, `onValueChange`,
  `multiple`, `disabled`, `orientation`, `keepMounted`, `hiddenUntilFound` are Base UI's. Base UI's Accordion
  has no arrow-key navigation: Tab moves between triggers.
- `Root` takes `size` (`"sm"`, `"md"` default, `"lg"`), which applies to every `Trigger`. `Trigger` takes `icon`
  as Collapsible's does. `Trigger` draws its own `Header` (an `h3`) unless it is already inside one,
  found by context; write `<Accordion.Header render={<h2 />}>` to change the level.
- The row has no fill on hover and no press scale; the chevron is muted and takes `--ow-fg` on hover and
  while open. The panel's text takes the Root's size (weight 400, line height 1.5) and its padding is on an
  inner element (0.25em above, 4px at the sides, 1em below); the size comes from `--accordion-panel-height`.
- `orientation="horizontal"` puts the items side by side and animates the panel's width
  (`--accordion-panel-width`); give its content a width of its own.
- Reads `--ow-fg`, `--ow-muted`, `--ow-line` and `--ow-edge` (high contrast), `--ow-radius`, `--ow-focus`,
  `--ow-motion-scale`, `--ow-ease-drawer`, `--ow-ease-out`, and `--ow-spring-settle`.

### Toggle

A two-state button: flat with muted text while off, a 14% tint of the accent with accent text while
on (18% on hover, 22% held); with `variant="solid"`, while on it is the primary Button's fill:
the accent with `--ow-on-accent` text, 5% black deeper on hover. Registry item: `toggle`.

```tsx
import { Toggle } from "owsem-ui/base"; // or "@/components/owsem/toggle"
<Toggle aria-label="Bold" startIcon={<BoldIcon />} />
<Toggle defaultPressed startIcon={<PinIcon />}>Pin</Toggle>
<Toggle pressed={wrap} onPressedChange={setWrap}>Wrap lines</Toggle>
```

- Renders a `<button>` with `aria-pressed`, `data-pressed` while on, and `data-disabled`.
  Controlled with `pressed` and `onPressedChange(pressed, eventDetails)`, or uncontrolled with
  `defaultPressed`. Keep its name the same in both states; the state is what changes.
- Props: `size` (`"sm"`, `"md"` default, `"lg"`: Button's heights), `variant` (`"soft"` default,
  or `"solid"`; written as `data-variant`), `startIcon` and `endIcon`
  (any icon; sized to the font plus 2px, no size props needed), plus Base UI's `disabled`,
  `value`, `className`, `style`, and `render`. Without children it is a square icon button: give
  it an `aria-label`. The ref goes to the `button`.
- Height comes from `--py` (set it in `style` on the toggle, never under a 24 px target).
- Reads `--ow-muted` (text while off), `--ow-hover` (the off tint), `--ow-fg` (text, and the tint while on),
  `--ow-radius`, and `--ow-focus`.

### Toggle Group

Toggle buttons that work as one, and the segmented control: a flat track (a tint of the text
color), with a thumb (an accent tint, with accent text on the item) that slides to the pressed
item; with `variant="solid"` the thumb is the accent, and the item's text `--ow-on-accent`. Registry
item: `toggle-group`.

```tsx
import { ToggleGroup } from "owsem-ui/base"; // or "@/components/owsem/toggle-group"
const [view, setView] = useState("list");
<ToggleGroup.Root
  aria-label="View"
  value={[view]}
  onValueChange={([next]) => next && setView(next)} // a segmented control keeps one choice
>
  <ToggleGroup.Item value="list">List</ToggleGroup.Item>
  <ToggleGroup.Item value="board" aria-label="Board"><BoardIcon /></ToggleGroup.Item>
</ToggleGroup.Root>
```

- `Root` is Base UI's ToggleGroup: `value` and `defaultValue` are arrays, `multiple` lets several
  items be pressed (each is a key of its own, with no thumb), plus `orientation`, `disabled`,
  and `loopFocus`. OwsemUI adds `size` (`"sm"`, `"md"`, the default, or `"lg"`), `variant` (`"soft"`, the default, or
  `"solid"`: with `multiple`, each pressed item is filled with the accent), and `equal` (every item
  as wide as the widest; equal shares when the group is stretched).
- `Item` is Base UI's Toggle with a `value`. Give an item with only an icon an `aria-label`; it is
  square. Icons are any `svg`, sized to the font plus 2px.
- Never give an item an empty `value` (`""`): Base UI replaces it with a generated id, so that item
  never matches the group's value. Use a word such as `"off"` or `"none"`.
- A value read from storage: render `value={[]}` on the server and the stored one after
  hydration, so the thumb appears in place instead of sliding from a default.
- Name the group with `aria-label` or `aria-labelledby`. Arrows, Home, and End move focus, Space
  and Enter press; do not add your own.
- Reads `--ow-fg` (the track's tint, which has no edge), `--ow-accent` and `--ow-raised-bg` (the thumb, and pressed items with `multiple`), `--ow-fg`, `--ow-muted`,
  `--ow-focus`, `--ow-hover` (Glide), and `--ow-radius`. An item's height is its own `--py`.

### Toolbar

A row of buttons, toggles, links, and one field, with arrow-key navigation from Base UI. Registry
item: `toolbar`.

```tsx
import { Toggle, Toolbar } from "owsem-ui/base"; // or "@/components/owsem/toolbar" and ".../toggle"
<Toolbar.Root aria-label="Formatting">
  <Toolbar.Group aria-label="Text">
    <Toolbar.Button render={<Toggle defaultPressed />} aria-label="Bold" startIcon={<BoldIcon />} />
    <Toolbar.Button render={<Toggle />} aria-label="Italic" startIcon={<ItalicIcon />} />
  </Toolbar.Group>
  <Toolbar.Separator />
  <Toolbar.Button startIcon={<ShareIcon />}>Share</Toolbar.Button>
  <Toolbar.Link href="/help">Help</Toolbar.Link>
  <Toolbar.Input aria-label="Find" placeholder="Find" />
</Toolbar.Root>
```

- `Root` renders `role="toolbar"`: one Tab stop, then Left and Right (Up and Down when
  `orientation="vertical"`) move between items and wrap. Do not add key handlers or `tabIndex`.
  Give it an `aria-label`. `size` (`"sm"`, `"md"` default, `"lg"`) sets every item's size.
- `Button` and `Link` are quiet ghost buttons with `size`, `startIcon`, and `endIcon`; without a
  label they are square and need an `aria-label`. A disabled `Button` stays focusable. A Toggle
  passed to `render` keeps its own look: an accent tint while on, or the accent fill with
  `<Toggle variant="solid" />`; the toolbar has no variant prop.
- On/off items: pass a Toggle to `render` (`render={<Toggle pressed={on} onPressedChange={setOn} />}`)
  and keep the item's other props on `Toolbar.Button`. A Base UI popup trigger goes the same way
  (`render={<Menu.Trigger />}`).
- `Input` is a 6% tint of the text color with no edge (9% on hover), as tall as the buttons; put at most one, last, since arrows move its caret. Its `size` is the type scale, not a
  width: set `inline-size` in CSS.
- `Separator` is a hairline across the toolbar's direction; `Group` takes an `aria-label`.
- The bar is 32, 40, or 48px tall (`sm`, `md`, `lg`); its items are 24, 32, or 40px, inside a 4px
  padding.
- Reads `--ow-panel` and `--ow-surface-shadow` (the bar), `--ow-muted`, `--ow-fg` (text, and the field's
  tint), `--ow-hover`, `--ow-pressed-bg` (held buttons and links), `--ow-line` (separators), `--ow-radius`, and `--ow-focus`.

### Tooltip

A short visual label for a button, on hover or keyboard focus (touch shows none). Registry item:
`tooltip`.

```tsx
import { Toggle, Toolbar, Tooltip } from "owsem-ui/base"; // or "@/components/owsem/tooltip"
<Tooltip.Provider>
  <Tooltip.Root>
    <Tooltip.Trigger render={<Toolbar.Button render={<Toggle />} aria-label="Bold" startIcon={<BoldIcon />} />} />
    <Tooltip.Portal>
      <Tooltip.Positioner side="bottom">
        <Tooltip.Popup>
          <Tooltip.Arrow />
          Bold<kbd>⌘B</kbd>
        </Tooltip.Popup>
      </Tooltip.Positioner>
    </Tooltip.Portal>
  </Tooltip.Root>
</Tooltip.Provider>
```

- The trigger keeps its own accessible name (`aria-label` on an icon button); the tooltip only
  repeats it. Never put information a touch or screen reader user needs only in a tooltip.
- Pass the button to `Tooltip.Trigger`'s `render`; it can itself render a Toggle or a toolbar item.
- `Tooltip.Provider` around a group shares one `delay` (600 ms default): after the first, the next
  tooltips open at once. `Trigger` takes `delay`, `closeDelay`, and `closeOnClick`; `Root` takes
  `open`, `defaultOpen`, `onOpenChange`, and `disabled`.
- `Positioner`: `side` (`"top"` default, also `"inline-start"` and `"inline-end"`), `align`, and
  `sideOffset` (8 by default). `Arrow` is optional. A `kbd` inside the popup is styled as the
  shortcut.
- The popup renders in a portal on `body`: a `data-theme` or token set around the trigger does not
  reach it. Set tokens on `:root` or on the Popup's class, and pass `data-theme` to the Positioner
  when the trigger sits in a themed subtree. Wrap the app in `DirectionProvider` for right to left.
- Reads `--ow-tooltip-bg`, `--ow-tooltip-fg`, and `--ow-radius`.

### Tree Rail Nav

A sidebar navigation in up to three levels: a rail per level and a trail from the top to the
current row: the trail travels to a new current row and pulses on arrival. Registry item:
`tree-rail-nav`.

```tsx
import { TreeRailNav } from "owsem-ui/owsem"; // or "@/components/owsem/tree-rail-nav"
<TreeRailNav.Root aria-label="Docs">
  <TreeRailNav.List>
    <TreeRailNav.Node>
      <TreeRailNav.Link href="/" current={path === "/"}>Home</TreeRailNav.Link>
    </TreeRailNav.Node>
    <TreeRailNav.Node defaultOpen>
      <TreeRailNav.Toggle>Guides</TreeRailNav.Toggle>
      <TreeRailNav.Panel>
        <TreeRailNav.List>{/* more Nodes */}</TreeRailNav.List>
      </TreeRailNav.Panel>
    </TreeRailNav.Node>
  </TreeRailNav.List>
</TreeRailNav.Root>
```

- Every row is a `Node` (`li`, a Base UI Collapsible root: `open`, `defaultOpen`,
  `onOpenChange`) holding a `Link` or a `Toggle`, plus a `Panel` with a nested `List` for a group.
  `TreeRailNav.Icon` wraps a row's icon and sizes it to the font plus 2px (no size props needed);
  `TreeRailNav.Label` keeps a row's text on one line (it
  fades when too long, and runs while hovered); `TreeRailNav.Origin`, before the first `List`, is
  an optional label the trail starts beside.
- `Link`: `current` (`true`, `"page"`, or `"step"`; the trail ends at the deepest current row),
  `disabled`, and `render` for a router link (`render={<Link href="/x" />}`).
- `Root`: arrow keys, Home, and End move between rows; do not add your own.
- Reads `--ow-accent` (the trail), `--ow-line` (rails), `--ow-fg`, `--ow-muted`, `--ow-bg` (behind
  the dots; match the nav's background), `--ow-hover`, and `--ow-radius`.

### Lumen Rail Nav

A sidebar navigation in two levels (groups with a label, and the links in them): a hairline rail
through every stop, and a point of light on the current link that travels the rail to a new current
link, with a lit tail, glints, a few sparks, and a soft flare as it lands. A soft wash (the slab)
sits behind the current row and moves with the light; while the light rests, a few motes rise from
its dot. Registry item: `lumen-rail-nav`.

```tsx
import { LumenRailNav } from "owsem-ui/owsem"; // or "@/components/owsem/lumen-rail-nav"
<LumenRailNav.Root aria-label="App">
  <LumenRailNav.Group>
    <LumenRailNav.GroupLabel>Overview</LumenRailNav.GroupLabel>
    <LumenRailNav.List>
      <LumenRailNav.Node>
        <LumenRailNav.Link href="/" current={path === "/"}>Dashboard</LumenRailNav.Link>
      </LumenRailNav.Node>
    </LumenRailNav.List>
  </LumenRailNav.Group>
</LumenRailNav.Root>
```

- Each `Group` (`role="group"`, named by its `GroupLabel`) holds a `List` of `Node`s (`li`), each
  with a `Link`. The groups are flat: nothing opens or closes. `LumenRailNav.Icon` wraps a link's
  icon and sizes it to the font plus 2px.
- `Link`: `current` (`true`, `"page"`, or `"step"`; the light rests here), `disabled`, and `render`
  for a router link (`render={<Link href="/x" />}`). The light follows however `current` changes.
- `Root`: arrow keys, Home, and End move between links; do not add your own. `motes={false}` keeps
  the dot still (the motes start by themselves, so offer a way to stop them; they also stop under
  reduced motion and when the nav is off screen).
- The light is `--ow-accent` times `--ow-glow` (0 to 1): at `--ow-glow: 0` only the point, its
  travel, and a plain slab remain. Also reads `--ow-line` (the rail), `--ow-fg`, `--ow-muted`, `--ow-bg` (behind the
  stops; match the nav's background), `--ow-hover`, and `--ow-radius`.

### Spotlight Card

A soft card, calm at rest, that catches the pointer's light: a faint glow on its surface and its
edge lit near the pointer. Registry item: `spotlight-card`.

```tsx
import { SpotlightCard } from "owsem-ui/owsem"; // or "@/components/owsem/spotlight-card"
<SpotlightCard.Group className="grid">
  <SpotlightCard.Root>
    <h3>Theming</h3>
    <p>Color, radius, and motion from one place.</p>
  </SpotlightCard.Root>
  <SpotlightCard.Root render={<a href="/tokens" />}>Tokens</SpotlightCard.Root>
</SpotlightCard.Group>
```

- `Root` is a `div` (20px padding, the panel fill and surface shadow); `render` makes it a link or a
  button. It works alone. Children are free; do not add your own hover light.
- `Group` is optional: it tracks the pointer once and lights the edges of the cards near it, across
  the gaps, so a grid is lit from one source. It sets no layout; its `className` lays out the grid.
- No other props. On touch a tap shows the light at the finger, then it fades.
- The light is `--ow-accent` scaled by `--ow-glow` (0 to 1; 0 is the plain card): set either on the
  card, its Group, or an element around them. Also reads `--ow-panel`, `--ow-surface-shadow`,
  `--ow-fg`, `--ow-focus`, `--ow-edge` (more contrast), and `--ow-radius`.

### Color Picker

A color picker: a saturation and brightness area, hue and opacity sliders, an eye dropper where the
browser has one, hex, RGB, and HSL fields, and swatches. Registry item: `color-picker`.

```tsx
import { ColorPicker, ColorPickerPopover } from "owsem-ui/owsem"; // or "@/components/owsem/color-picker"
<ColorPicker value={color} onChange={setColor} onChangeComplete={save} />
<span id="brand-label">Brand color</span>
<ColorPickerPopover id="brand" aria-labelledby="brand-label brand" defaultValue="#7c6ab8" />
```

- `ColorPicker` is the panel (`div`); `ColorPickerPopover` is a trigger (`button`, Base UI
  `Popover.Trigger`) that opens the panel in a popover. Both take `value` or `defaultValue` (hex,
  `rgb()`, `hsl()`, or any CSS color the browser reads, such as `var(--ow-accent)`), `onChange`
  (every move) and `onChangeComplete` (when a drag, key, edit, or swatch is done), both called with
  `(value, { hex, rgb, hsl, hsv })`, `format` (`"hex"`, `"rgb"`, or `"hsl"`: the string returned),
  `alpha`, `inputs`, `eyeDropper` (booleans, default true), `swatches` (colors or
  `{ color, label }`, or `false`), and `labels` (every text, for translation).
- `ColorPickerPopover` adds `size` (`sm`, `md`, `lg`), `variant` (`"field"`: the color and its
  value; `"swatch"`: a square), `open`, `defaultOpen`, `onOpenChange`, `side`, `align`,
  `sideOffset`, and `disabled`; `children` replaces the trigger's content. A swatch trigger needs
  `aria-label`.
- Do not wrap it in another popover or add keyboard handling: the area, sliders, fields, and
  swatches have their own.
- Reads `--ow-panel` and `--ow-surface-shadow` (the panel, and the checkerboard behind translucent
  colors with `--ow-line`), `--ow-raised-bg` and `--ow-popup-shadow` (the popover), `--ow-fg` (the
  trigger's, fields', and keys' tints, 6% and 9%), `--ow-edge` (high contrast), `--ow-line` (over the swatches), `--ow-fg`, `--ow-muted`, `--ow-focus`, and
  `--ow-radius`. The popover's panel is
  portaled to the body: set its tokens on `:root` or `.ow-color-picker`, not on the trigger's
  parent.
- Width (256px) and area height (160px) are layout: set `inline-size` on the picker with
  `className` or `style`, and `block-size` on `.ow-color-picker__area` from your CSS.
- `parseColor`, `formatColor`, and the conversions (`hsvaToRgba`, `rgbaToHsva`, `hsvaToHsla`,
  `hslaToHsva`, `rgbaToHex`) are exported too.

### Command Menu

A command palette: a Base UI Dialog holding an Autocomplete. ⌘K or Ctrl K opens it; typing
filters grouped items; Enter runs the highlighted one. Registry item: `command-menu`.

```tsx
import { CommandMenu } from "owsem-ui/owsem"; // or "@/components/owsem/command-menu"
<CommandMenu.Root items={groups}>
  <CommandMenu.Trigger>
    Search…<CommandMenu.Shortcut aria-hidden>⌘K</CommandMenu.Shortcut>
  </CommandMenu.Trigger>
  <CommandMenu.Popup aria-label="Commands">
    <CommandMenu.Input aria-label="Search commands" placeholder="Search…" />
    <CommandMenu.Empty>No results</CommandMenu.Empty>
    <CommandMenu.List>
      {(group) => (
        <CommandMenu.Group key={group.value} items={group.items}>
          <CommandMenu.GroupLabel>{group.value}</CommandMenu.GroupLabel>
          <CommandMenu.Collection>
            {(item) => (
              <CommandMenu.Item key={item.value} value={item} onClick={item.run}>
                <CommandMenu.ItemLabel>{item.label}</CommandMenu.ItemLabel>
              </CommandMenu.Item>
            )}
          </CommandMenu.Collection>
        </CommandMenu.Group>
      )}
    </CommandMenu.List>
  </CommandMenu.Popup>
</CommandMenu.Root>
```

- Items are `{ value, label }` objects (Base UI matches the label), in groups of
  `{ value, items }` or a flat array. `filteredItems` takes your own ranking; `value` and
  `onValueChange` hold the query. Root also takes Dialog's `open`, `onOpenChange`, and `modal`. While
  it is open the page's scroll is held without an `overflow` style; do not add a scroll lock of your own.
- `shortcut`: the ⌘/Ctrl key, `"k"` by default; `false` for a second menu on the page. It skips
  keys something else already handled (`preventDefault`).
- `Item`: `onClick` runs on click and on Enter, then the menu closes (`closeOnClick={false}` keeps
  it open). Lay it out with `ItemIcon`, `ItemLabel`, `ItemDescription`, and `Shortcut` (a `kbd`).
  `Footer` holds key hints. Glide lights the highlighted item; do not style `[data-highlighted]`.
- `Popup`: `size` (`"sm"`, `"md"`, `"lg"`), `backdrop` (`"dim"`, or `"blur"` to blur the page
  too), `container` (default `document.body`), and `closeLabel` for the hidden close button
  (translate it). `Trigger` also takes `size`; outside Root, give it the Root's `handle` from
  `CommandMenu.createHandle()`.
- No open or close animation, by design: do not add one.
- Reads `--ow-raised-bg` (the glass, at 80%), `--ow-popup-shadow`, `--ow-backdrop` (the scrim),
  `--ow-fg`, `--ow-muted`, `--ow-focus`, `--ow-hover` (the highlight), `--ow-radius`,
  `--ow-fg` (the Trigger's tint), and `--ow-line` (the hairlines over and under the list). The Popup renders in
  the body: set them on `:root` or on the Popup. Its width is `min(100%, 560px)`; set
  `inline-size` on the Popup to change it. The panel is glass with the popup shadow and no edge, the
  Trigger a flat tint; do not add edges, inset blurs, or glow.

### Sidebar

Site navigation: small uppercase group labels over one-line rows indented by a gutter, a pill in
the gutter marking the current page, and Glide's highlight between the others. Registry item: `sidebar`.

```tsx
import { Sidebar } from "owsem-ui/owsem"; // or "@/components/owsem/sidebar"
<Sidebar.Provider>
  <Sidebar.Root aria-label="Docs">
    <Sidebar.Content>
      <Sidebar.Group>
        <Sidebar.GroupLabel>Display</Sidebar.GroupLabel>
        <Sidebar.List>
          <Sidebar.Item href="/button" active>Button</Sidebar.Item>
          <Sidebar.Item href="/badge">Badge<Sidebar.ItemBadge>New</Sidebar.ItemBadge></Sidebar.Item>
          <Sidebar.Item disabled>Soon</Sidebar.Item>
        </Sidebar.List>
      </Sidebar.Group>
    </Sidebar.Content>
  </Sidebar.Root>
  <main>
    <Sidebar.Trigger />
  </main>
</Sidebar.Provider>
```

- Parts: `Provider`, `Root` (`nav`), `Header`, `Content` (the scroller), `Footer`, `Group`,
  `GroupLabel`, `List`, `Item` (`li` with an `<a>`; every prop goes to the link, `render` swaps it
  for a router link; text children are truncated), `ItemIcon`, `ItemBadge`, `Indicator`, `Trigger`, and the
  `useSidebar()` hook (`open`, `setOpen`, `toggle`, `mobile`, `mobileOpen`, `setMobileOpen`).
- `Provider` takes `open`/`defaultOpen`/`onOpenChange` (desktop), `mobileOpen`/`defaultMobileOpen`/
  `onMobileOpenChange`, `mobileQuery` (default `(max-width: 767px)`, the drawer), and `shortcut`
  (Ctrl or Cmd with `b`; `false` turns it off). It renders a flex `div` with
  `data-sidebar-state="open|closed"` and `data-sidebar-mobile`: lay the page out from those.
- Desktop, closed: slides out, fades, and is `inert`, but keeps its box, so the page reclaims the
  space itself. Mobile: a modal drawer (Base UI Dialog) that closes on Esc, the scrim, and when an
  item is followed. Width is the Root's `inline-size` (default 248px).
- The current item (`active` or `aria-current="page"`) gets `data-active` and scrolls into view in
  `Content` only. Render `<Sidebar.Indicator />` once inside `Content`: a pill in the gutter that
  travels to the active item (stretching from its leading edge), jumps to a clicked item at once
  and returns after 3 s if `active` does not follow.
- Reads `--ow-fg`, `--ow-muted`, `--ow-hover`, `--ow-focus`, `--ow-radius`, `--ow-raised-bg`,
  `--ow-popup-shadow`, and `--ow-backdrop`.

### Table

A clean card for tabular data: muted header row on a faint tint; below it the body (and footer) is a
sheet of the panel color whose top corners curve away from the header under a hairline (radius
`--ow-radius` less 4px; only with a `Header`, and not when stacked). Hairlines between rows, no
vertical lines. Registry item: `table`.

```tsx
import { Table } from "owsem-ui/owsem"; // or "@/components/owsem/table"
<Table.Root>
  <Table.Caption>Plans</Table.Caption>
  <Table.Header>
    <Table.Row>
      <Table.Head>Plan</Table.Head>
      <Table.Head>Price</Table.Head>
    </Table.Row>
  </Table.Header>
  <Table.Body>
    <Table.Row>
      <Table.Cell>Free</Table.Cell>
      <Table.Cell>$0</Table.Cell>
    </Table.Row>
  </Table.Body>
</Table.Root>
```

- Parts: `Root` (the card, a `div`), `Caption`, `Header`, `Body`, `Footer`, `Row`, `Head` (`th`,
  `scope="col"` in the header, `"row"` elsewhere), `Cell`. Every part takes `className`, `style`,
  `ref`, and `render`; `Root` also takes `tableProps` for the inner `<table>`.
- `Caption` is a small title above the card (`visuallyHidden` keeps only the name). Stack tables
  with a Caption or a heading before each, so they do not read as one.
- Wider than the card, it scrolls inside with a hidden scrollbar and edge fades
  (`data-overflow-start`/`-end`) and is focusable then. `aria-label`/`aria-labelledby` on `Root`
  name that scroller (else the Caption does).
- `layout`: `"auto"` (default, stacks under `stackBelow`, 480 px, measured on the Root), `"table"`,
  or `"stack"`. Stacked: the first cell titles the row, the others show their column's `Head` text,
  and the header row stays for screen readers. `size="sm"` tightens the cells.
- Rows that open: `Table.Expandable` (a `tbody` of its own, a Collapsible.Root: `open`,
  `defaultOpen`, `onOpenChange`, `disabled`) in place of `Body`, holding the `Row` with its title
  inside `Table.ExpandableTrigger` (`<Table.Cell><Table.ExpandableTrigger>INV-001</Table.ExpandableTrigger></Table.Cell>`),
  then a `Table.ExpandablePanel` (one cell across every column, counted in the browser, so pass
  `colSpan` when server-rendered; Collapsible's height motion). The trigger reads as text and its
  `::after` covers the row: a click anywhere toggles it, the hover tint and focus ring are on the
  row, and a chevron (`aria-hidden`) sits at the row's end, the last column keeping room for it.
  Links and buttons in other cells stay above the hit area. Never add a column for it (an empty
  heading). Closed, the rows keep a plain row's pitch; the panel's content never widens the columns.
- Groups: a `Body` per group, `Table.GroupLabel` first (`<Table.GroupLabel>November 2026</Table.GroupLabel>`):
  a `th scope="rowgroup"` across every column (`colSpan` as the panel's), a band of the tint with
  12px muted text. Rows that open cannot be in a group: `Expandable` is a `tbody` of its own.
- Paging: put the range, a `Select size="sm"` for the rows per page, and `Pagination size="sm"` in
  one `Table.Cell colSpan={columns}` in `Table.Footer`; go back to page 1 when the page size changes.
- Reads `--ow-panel`, `--ow-surface-shadow`, `--ow-radius`, `--ow-fg`, `--ow-muted`, `--ow-line`,
  and `--ow-focus`. It does not style `code` in cells; do that in your CSS.

### Table of Contents

An "On this page" list that marks the section being read: a rail that bends in with each nested
level, and a marker that travels along it to the current link. Registry item: `table-of-contents`.

```tsx
import { TableOfContents } from "owsem-ui/owsem"; // or "@/components/owsem/table-of-contents"
<TableOfContents.Root aria-label="On this page">
  <TableOfContents.List>
    <TableOfContents.Item>
      <TableOfContents.Link href="#install">Installation</TableOfContents.Link>
    </TableOfContents.Item>
    <TableOfContents.Item>
      <TableOfContents.Link href="#theming">Theming</TableOfContents.Link>
      <TableOfContents.List>
        <TableOfContents.Item>
          <TableOfContents.Link href="#dark">Dark mode</TableOfContents.Link>
        </TableOfContents.Item>
      </TableOfContents.List>
    </TableOfContents.Item>
  </TableOfContents.List>
</TableOfContents.Root>
```

- `Root` (`nav`; give it `aria-label`), `List` (`ul`, nested inside an `Item` for sub-sections,
  which indent), `Item` (`li`), and `Link` (`a`, `render` for a router link). No other props:
  everything else passes through.
- Tracking is built in; do not add an IntersectionObserver, scroll handlers, or `aria-current`. A
  link's target is the element whose id its hash names, so give every heading an id. The current
  link is the last whose target crossed a line 30% down the targets' nearest scrolling ancestor
  (or the window); at the very end it is the last link; a clicked link holds until the visitor
  scrolls. It gets `aria-current="location"`, and `data-current` to style it by.
- Links are plain anchors: the browser scrolls to the section. For a smooth scroll, set
  `scroll-behavior: smooth` on the scroll area inside `@media (prefers-reduced-motion:
  no-preference)` (in Next.js on `<html>`, add `data-scroll-behavior="smooth"` there too); under
  a sticky header, set `scroll-padding-top`. Do not handle the clicks instead.
- Reads `--ow-accent` (the marker), `--ow-line` (the rail), `--ow-fg` (current and hovered links),
  `--ow-muted` (other links), `--ow-focus`, and `--ow-radius`.

### Code Block

Code on one surface: a header with one icon, a title or tabs, and Copy, over the code. Registry
item: `code-block` (installs Copy Button, Button, Icon Morph, and Tooltip too).

```tsx
import { CodeBlock } from "owsem-ui/owsem"; // or "@/components/owsem/code-block"
<CodeBlock.Root>
  <CodeBlock.Header>
    <CodeBlock.Title icon={<FileCode />}>greet.ts</CodeBlock.Title>
    <CodeBlock.Copy />
  </CodeBlock.Header>
  <CodeBlock.Panel>{highlightedPre}</CodeBlock.Panel>
</CodeBlock.Root>

<CodeBlock.Root defaultValue="tsx">
  <CodeBlock.Header>
    <CodeBlock.List aria-label="Files">
      <CodeBlock.Tab value="tsx" icon={<Atom />}>Button.tsx</CodeBlock.Tab>
      <CodeBlock.Tab value="css" icon={<Palette />}>button.css</CodeBlock.Tab>
    </CodeBlock.List>
    <CodeBlock.Copy />
  </CodeBlock.Header>
  <CodeBlock.Panel value="tsx">{tsx}</CodeBlock.Panel>
  <CodeBlock.Panel value="css">{css}</CodeBlock.Panel>
</CodeBlock.Root>
```

- It does not highlight code. Give each Panel a `<pre>` highlighted already (Shiki at build time,
  for example), with no background of its own, so the panel shows.
- `Root` is Base UI's Tabs root (`value`, `defaultValue`, `onValueChange`); `List` and `Tab` are
  Base UI's Tabs list and tab (arrow keys pick as they move; `activateOnFocus` defaults to true);
  `Panel` takes the tab's `value`, or none for a single snippet. Name the List with `aria-label`.
- One leading icon: `Title`'s `icon`, or the active `Tab`'s `icon`, which morphs into the next
  tab's (Icon Morph). Tabs whose icons share a `key` keep one icon still. Do not add icons inside
  the tabs.
- `Copy` is a Copy Button (`size="sm"`, icon only, always in view, named by its Tooltip) that copies
  the Panel on show; pass `value` for other text, such as a command without its prompt, and
  `showLabel` for the word beside the icon.
- Long lines scroll inside the Panel, never the page; a single Panel that overflows becomes a
  focusable region named by the Title. Code reads left to right on any page. Tabs that do not fit
  scroll sideways in the header.
- An accent-tint key slides under the active tab; the Panel has no fill of its own.
- Reads `--ow-panel` and `--ow-surface-shadow` (the surface, with no edge), `--ow-accent` (the key), `--ow-radius` (the block; tabs, the thumb, and Glide take it
  less 4px), `--ow-fg`, `--ow-muted`, `--ow-hover`, `--ow-focus`, and `--ow-font-mono` for the code.

### Copy Button

A Button that copies text: its copy icon morphs into a check that draws itself in, then back.
Registry item: `copy-button` (installs Button, Icon Morph, and Tooltip too).

```tsx
import { CopyButton } from "owsem-ui/owsem"; // or "@/components/owsem/copy-button"
<CopyButton value={url} />
<CopyButton value={() => editor.getValue()} showLabel variant="outline" size="sm" />
<CopyButton value={token} labels={{ copy: "Salin", copied: "Tersalin" }} onError={showFallback} />
```

- `value` (a string, or a function read at the moment of the press), `timeout` (ms the check shows,
  1600), `labels` (`copy`, `copied`; translate them), `showLabel` (the word beside the icon; both
  words hold the width), `duration` (a CSS time such as `"300ms"` for the icon swap and the check
  drawing in), `onCopy(text)`, `onError(error)`. Every Button prop passes through except
  `startIcon`, `endIcon`, `children`, and `loading`; `variant` defaults to `"ghost"`.
- Icon only by default, named by `labels.copy` through `aria-label`, inside OwsemUI's Tooltip: it
  says `labels.copy` on hover and keyboard focus, `labels.copied` after a press, stays open while
  the check shows, and closes when the icon is back. Do not wrap it in another Tooltip. A visually
  hidden `role="status"` after the button announces `labels.copied`; do not add a toast or change
  the name yourself. While it shows the check it sets `data-copied` and `aria-disabled="true"`, and
  a press does not copy again until `timeout` ends.
- It writes with `navigator.clipboard.writeText` and shows the check only once that succeeds. A
  refusal, or no Clipboard API (not a secure context), calls `onError` and shows nothing; there is
  no `execCommand` fallback. `preventDefault()` in `onClick` skips the copy.
- Reads the Button's tokens, plus `--ow-spring-settle` and its duration (the swap and the check
  drawing in; `duration` overrides it for one button), `--ow-motion-scale`, and the Tooltip's
  `--ow-tooltip-bg` and `--ow-tooltip-fg`.

### Icon Morph

Swaps one icon for another in place: the old icon shrinks, blurs, and fades out as the new one grows
in, both in one grid cell. Registry item: `icon-morph`.

```tsx
import { IconMorph } from "owsem-ui/owsem"; // or "@/components/owsem/icon-morph"
<Button
  variant="outline"
  startIcon={<IconMorph>{copied ? <Check key="check" /> : <Copy key="copy" />}</IconMorph>}
>
  Copy
</Button>
```

- One child, an icon element with a `key`. A new key swaps it; the same key updates the icon in
  place; `null` shows none. Nothing animates on the first render. Do not wrap the icons in
  `AnimatePresence` or add transitions: CSS transitions are built in, a change mid-swap turns
  around, and nothing runs at rest.
- `duration` sets one swap's length as a CSS time, such as `"300ms"` (the spring keeps its curve);
  it lands as `--_duration` in the root's inline style, so the button around it keeps its press.
- Root is a `span` (`className`, `style`, ref, and other props pass through). In the icon slot of a
  Button, Toggle, or Toolbar item it fills the slot, so do not size the icons there; elsewhere each
  icon keeps its own size.
- It adds no role or name. Name the control after what it does now, or keep one name with
  `aria-pressed`; the leaving icon is `aria-hidden`. Announce a change such as a copy in a status
  region.
- Reads `--ow-motion-scale` (how far icons shrink and blur; 0 only fades), `--ow-spring-settle` and
  `--ow-spring-settle-duration` (the swap), and `--ow-ease-out` (the crossfade under reduced
  motion). Set them on `.ow-icon-morph` itself, or use `duration`: the settle spring also times
  button presses.

### Progress Steps

The steps of a long-running job (an install, a deploy) as an ordered list, top to bottom or side by
side. Registry item: `progress-steps`.

```tsx
import { ProgressSteps } from "owsem-ui/owsem"; // or "@/components/owsem/progress-steps"
<ProgressSteps.Root aria-label="WordPress install" statusLabels={{ done: "Selesai" }}>
  <ProgressSteps.Item status="done">
    <ProgressSteps.Marker />
    <ProgressSteps.Label>Preparing the server</ProgressSteps.Label>
  </ProgressSteps.Item>
  <ProgressSteps.Item status="active">
    <ProgressSteps.Marker />
    <ProgressSteps.Label>Pulling the image</ProgressSteps.Label>
    <ProgressSteps.Description>38 of 120 MB</ProgressSteps.Description>
    <ProgressSteps.Status />
  </ProgressSteps.Item>
</ProgressSteps.Root>
<ProgressSteps.Root aria-label="Deploy" orientation="horizontal">…</ProgressSteps.Root>
```

- `ProgressSteps.Root` `orientation`: `"vertical"` (default) or `"horizontal"`. Horizontal sets the
  steps side by side at equal widths: each marker on one row joined by the hairline, the label,
  description, and Status centered under it and wrapping within the step (Status becomes the last
  line). It suits 3 to 6 short steps; in a narrow container switch to vertical yourself. Sets
  `data-orientation` on the Root and on each Item; there is no modifier class.
- `ProgressSteps.Item` `status`: `"pending"` (default), `"active"`, `"done"`, `"failed"`, or
  `"skipped"`; sets `data-status`, and `aria-current="step"` on the active one (yours wins). The
  statuses come from your data: the list never advances by itself. One active step at a time.
- `ProgressSteps.Label` appends a visually hidden ", <status word>" for screen readers; the words come
  from Root's `statusLabels` (partial; English defaults Pending, In progress, Done, Failed,
  Skipped). Always include a Label and pass the page's language. `ProgressSteps.Status` shows the
  same word at the end of the first line, or as the last line when horizontal (`aria-hidden`;
  children replace it, such as a time).
- `ProgressSteps.Marker` (`aria-hidden`, no children) stacks a glyph per status: a dot, a turning
  quarter arc, a check in `--ow-good`, a cross in `--ow-critical`, and a dash. A change of status
  cross-fades them from 0.95 over 200ms on `--ow-ease-out`. The active arc's spin is the only
  animation at rest, and reduced motion stops it. A hairline in `--ow-line` (a border) joins the
  markers, mirrored in right-to-left pages.
- Not a live region: announce a finished or failed job with a Toast or a status Alert.
- Reads `--ow-fg`, `--ow-muted`, `--ow-accent`, `--ow-good`, `--ow-critical`, `--ow-line`, and
  `--ow-ease-out`.

### Tag Input

A field of free-text tags: chips and a text input in Input's look and sizes. Registry item: `tag-input`.

```tsx
import { TagInput } from "owsem-ui/owsem"; // or "@/components/owsem/tag-input"
<Field.Root>
  <Field.Label>Topics</Field.Label>
  <TagInput name="topics" defaultValue={["design"]} placeholder="Add a topic" />
</Field.Root>
<TagInput aria-label="Labels" maxTags={5} normalize={(t) => t.trim().toLowerCase()}
  validate={(tag) => (/^[a-z0-9-]+$/.test(tag) ? null : "Letters, digits, hyphens")} />
```

- One component, not parts. `value`/`defaultValue`/`onValueChange(value, { reason: "add" | "remove", tags })`,
  `delimiters` (single characters, default `[","]`; Enter always commits), `validate(tag, tags)` (a
  string rejects with that message, `false` with `labels.invalid`, anything else accepts), `maxTags`,
  `allowDuplicates` (default false; a twin, compared without case, is not added and its chip shakes),
  `normalize` (replaces the default trim and space collapse), `addOnBlur` (default true), `onReject`,
  `name`, `size` (`sm`/`md`/`lg`), `disabled`, `readOnly` (no remove buttons), `invalid`, `labels`
  (`list`, the grid's name, "Tags"; and `remove`, `added`, `removed`, `duplicate`, `limit`, `invalid`,
  each a function; translate them).
- A paste is split at the delimiters and at line breaks and tabs. A refused tag stays in the input;
  the field gets `data-invalid`, shakes (blinks under reduced motion), and shows
  `p.ow-tag-input__error` after it, linked by `aria-describedby`. Both clear when the text changes.
- `name` submits one hidden input per tag (`formData.getAll(name)`). Put `name` on TagInput, not on
  `Field.Root`. Inside a Field, Base UI's invalid and disabled reach the field.
- `ref` and input props go to the text input; `className`/`style` go to the field (`div.ow-tag-input`).
- The field is a `role="grid"` of one column named by `labels.list`: a `row` per chip (named by its
  tag, the element that takes focus) whose one `gridcell` holds the tag and the remove button, then
  a last row whose cell holds the input. A touch screen reader reaches the remove buttons by swiping.
- Keys: Backspace in an empty input selects the last chip and again removes it; Delete removes the
  selected chip; the arrows move between chips and follow `dir`; Home/End; Escape or typing returns
  to the input. Adds, removals, twins and refusals are announced by a hidden `role="status"`. A new
  chip's text shows at once, where it was typed, while its fill, shadow, and remove button fade in
  (`data-starting-style`, then `data-entering` while it fades; no transition on a chip otherwise);
  a removed one goes at once, with no exit fade, so the input closes up in the same frame.
- Reads `--ow-fg`, `--ow-muted`, `--ow-critical`, `--ow-focus`, `--ow-radius`, `--ow-raised-bg`,
  `--ow-surface-shadow`, `--ow-accent`, `--ow-hover`, `--ow-pressed-bg`, `--ow-edge`, `--ow-ease-out`,
  `--ow-motion-scale`.

### Mention Input

A comment box: a textarea where `@` opens a list at the caret and a pick is a mention, drawn as a
chip and deleted whole. Registry item: `mention-input`.

```tsx
import { MentionInput, parseMentions } from "owsem-ui/owsem"; // or "@/components/owsem/mention-input"
<MentionInput.Root value={value} onValueChange={setValue} items={people} aria-label="Comment"
  onSubmit={(text) => send(text, parseMentions(text))} placeholder="Type @ to mention" />
<MentionInput.Root aria-label="Comment" triggers={[{ char: "@", items: people },
  { char: "#", items: tasks, getLabel: (task) => task.title }]} />
<MentionInput.Root aria-label="Comment" items={people} onSubmit={send}>
  <MentionInput.Field>
    <MentionInput.Textarea />
    <MentionInput.Footer>
      <MentionInput.Trigger />
      <MentionInput.Submit>Send</MentionInput.Submit>
    </MentionInput.Footer>
  </MentionInput.Field>
</MentionInput.Root>
<MentionInput.Text value={comment.text} />
```

- Inside `Field.Root`, `name` and `disabled` of the Field apply to the stored string.
- The value is a plain string, a mention stored as `@[Label](id)`; `markup={{ serialize, parse }}`
  changes that (give it to `Text` and `parseMentions` too).
- Items: strings, or objects with `id` and `label` or `name`; `getLabel`, `getId`, `renderItem`
  otherwise. `filter={null}` with `onQueryChange` and `loading` for items loaded elsewhere.
- Root props: `value`/`defaultValue`/`onValueChange`, `onSubmit` (Cmd or Ctrl + Enter, and Submit),
  `minRows` 2, `maxRows` 8, `name`, `placeholder`, `disabled`, `readOnly`, `required`, `size`,
  `labels` (`hint`, `suggestions`, `empty`, `loading`, `results`, `trigger`).
- Parts: Root, Field, Textarea, Highlight, Footer, Trigger, Submit, Popup, List, Item, Empty, Text.
  Field, Textarea, Highlight, and the popup draw themselves when left out.
- Put `name` on the Root, not on `Field.Root`: the textarea holds the text as shown, and a hidden
  input submits the stored string.
- The textarea is a `combobox`; Escape shuts the list and keeps the text.

### Relative Time

"2 hours ago" or "in 3 days" in a `<time>`, kept up to date by one shared timer. Registry item:
`relative-time`.

```tsx
import { RelativeTime } from "owsem-ui/owsem"; // or "@/components/owsem/relative-time"
<RelativeTime date={comment.at} />
<RelativeTime date={task.due} locale="id-ID" formatStyle="short" />
<RelativeTime date={user.joinedAt} absoluteAfter={Number.POSITIVE_INFINITY} />
```

- Props: `date`, `now` (holds still), `locale` ("en-US"), `timeZone`, `formatStyle` ("long"; `style`
  is the CSS one), `absoluteAfter` (ms, a week), `format`, `render`.
- The server writes the date; the relative text takes its place after hydration.

### Activity Feed

Things that happened, grouped by day: an activity page, notifications, or an inbox. Registry item:
`activity-feed`.

```tsx
import { ActivityFeed } from "owsem-ui/owsem"; // or "@/components/owsem/activity-feed"
<ActivityFeed.Root items={events} renderItem={(event) => (
  <ActivityFeed.Item unread={!event.read}>
    <ActivityFeed.Avatar name={event.who} />
    <ActivityFeed.Content>
      <ActivityFeed.Link href={event.href}>{event.who} {event.what}</ActivityFeed.Link>
      <ActivityFeed.Excerpt>{event.note}</ActivityFeed.Excerpt>
    </ActivityFeed.Content>
    <ActivityFeed.Time date={event.at} />
    <ActivityFeed.ItemActions><button type="button">Mark as read</button></ActivityFeed.ItemActions>
  </ActivityFeed.Item>
)} />
```

- Root props: `items`, `renderItem`, `getDate` (`at` or `date`), `getKey` (`id`), `groupBy`
  ("day" or `false`), `formatDay`, `renderDay`, `empty`, `now`, `locale`, `timeZone`, `density`
  ("compact" for side panels), `labels` (`unread`).
- Parts: Root, Group, GroupLabel, List, Item (`unread`, `selected`), Avatar, Content, Excerpt, Link,
  Time, ItemActions.
- Links and buttons in Content stay pressable above `ActivityFeed.Link`; a named Root is a region.
- A plain list under headings, not `role="feed"`. Write each sentence with the actor's name.

### Password Input

An Input with a ghost IconButton over its end that shows and hides the password, a separate
strength meter, and a requirements checklist. Registry item: `password-input` (installs Input,
Button, Icon Morph, and Meter).

```tsx
import { meetsPasswordRules, PasswordInput, PasswordRequirements, PasswordStrength, passwordRules } from "owsem-ui/owsem"; // or "@/components/owsem/password-input"
<PasswordInput aria-label="Password" autoComplete="current-password" />
<PasswordInput value={pw} onValueChange={setPw} labels={{ show: "Tampilkan sandi" }} />
<PasswordStrength strength={score(pw)} />  {/* 0–4, "very-weak"…"strong", or null */}
const rules = passwordRules({ minLength: 8, labels: { minLength: (n) => `Minimal ${n} karakter` } });
<PasswordRequirements value={pw} requirements={rules} invalid={left} labels={{ name: "Syarat kata sandi", met: "terpenuhi", unmet: "belum terpenuhi" }} />
<Field.Root validate={(v) => (meetsPasswordRules(String(v ?? ""), rules) ? null : "…")}>…</Field.Root>
```

- Always set `autoComplete` (`current-password` or `new-password`). Props: `size`, `revealed` /
  `defaultRevealed` / `onRevealedChange`, `revealPending` (spinner, presses ignored), `labels.show`
  ("Show password"), `startIcon`; everything else, with `ref`, `className`, and `style`, reaches the
  input. A disabled input (prop or Field) disables the toggle; read-only keeps it.
- The toggle keeps one name and says its state with `aria-pressed`; a press keeps focus and caret in
  the input. Spellcheck and autocapitalize are off.
- `PasswordStrength` does not score: pass your scorer's level (ideally the server's). It fills a fifth
  per level, critical (0–1), warning (2), good (3–4), shows the level's word, sets `aria-valuetext`,
  and a polite status region says each new level. `labels` translates `name` and each level; `size`
  is the Meter's (`sm` default).
- `PasswordRequirements` takes `value` and `requirements` (`{ id, label: ReactNode, test(value) }[]`):
  a list named `labels.name` ("Password requirements"), each rule a circle that cross-fades into a
  check when met (`data-met`), with hidden ", met" / ", not met" (`labels.met` / `labels.unmet`). An
  empty value keeps every rule neutral. `invalid` (set after blur or a failed submit, not while
  typing) turns unmet rules critical (`data-invalid`), never while empty. A polite status says only
  rules that change.
- `passwordRules({ minLength = 8, labels })` gives `min-length`, `uppercase`, `lowercase`, `number`,
  `symbol` (Unicode letters and numbers; a symbol is anything but a letter, number, or space; length
  in code points) with English labels; `labels.minLength` may be `(min) => ReactNode`. It has no
  "use client", so `meetsPasswordRules(value, rules)` works in a Field's `validate` and on the server.
- Reads Input's and Button's tokens, plus `--ow-critical`, `--ow-warning`, and `--ow-good` (met rule
  icon; its text is 70% `--ow-good` mixed with `--ow-fg`) and `--ow-motion-scale`.

### Search Input

An Input of type `search` with a search icon, a clear button while it has text, Escape to clear,
and an optional shortcut hint. Registry item: `search-input` (installs Input, Button, and Kbd).

```tsx
import { SearchInput } from "owsem-ui/owsem"; // or "@/components/owsem/search-input"
<SearchInput aria-label="Search" value={q} onValueChange={setQ} />
<SearchInput aria-label="Search" shortcut="⌘K" aria-keyshortcuts="Meta+K" labels={{ clear: "Hapus" }} />
```

- Controlled (`value` + `onValueChange`) or uncontrolled (`defaultValue`). The clear button and
  Escape call `onValueChange("")` with Base UI's details and keep the focus in the field; with text,
  Escape stops there, and once empty it reaches a Dialog around it. `onKeyDown` runs first, and
  `preventDefault()` keeps the text.
- `shortcut` shows a Kbd while it is empty, `aria-hidden`: bind the key yourself and name it with
  `aria-keyshortcuts`. `startIcon` replaces the icon (`null` hides it). `labels.clear` ("Clear search").
  No clear button while disabled (prop or Field) or read-only. The browser's own clear button is hidden.
- `ref`, `className`, `style`, and every other prop reach the input. Reads Input's, Button's, and Kbd's tokens.

### Number Ticker

A number that rolls to its next value like an odometer: each digit is a column that turns to its new
digit, and the text around it does not move. Registry item: `number-ticker`.

```tsx
import { NumberTicker } from "owsem-ui/owsem"; // or "@/components/owsem/number-ticker"
<h2>
  Join <NumberTicker value={count} locale="en-US" /> makers
</h2>
<NumberTicker value={price} locale="id-ID" format={{ style: "currency", currency: "IDR" }} />
<NumberTicker mode="count" from={0} value={48210} />
```

- `value` is a number; `format` is `Intl.NumberFormat` options and `locale` the locale (set `locale`
  on a server-rendered page, so the server and browser agree). Digits roll; a currency sign,
  separators, a minus, a percent sign, and a compact suffix are text that crossfades. A digit that
  appears or goes grows or shrinks its slot.
- `mode="count"` runs the number through the values in between (one frame loop, only while it
  counts); `from` starts a count-up, or a roll, from a value on mount. Without `from`, the first
  value shows with no motion, on the server too. Do not build a count with a timer and `setState`.
- It is a `span` (`className`, `style`, ref, `render`, and other props pass through) with the
  context's font and tabular figures: put it in a heading or sentence, and size it with the text
  around it, not with `width`. Do not wrap it in `AnimatePresence` or key it to a value: it animates
  itself, and nothing runs at rest.
- A screen reader reads the final value once; the columns are `aria-hidden`. Changes are not
  announced: add `aria-live="polite"` to the ticker for one that should be. For a timer, use two
  tickers with `format={{ minimumIntegerDigits: 2 }}` inside a `role="timer"` element.
- Reads `--ow-motion-scale` (scales every duration; 0 changes digits at once),
  `--ow-spring-travel` and `--ow-spring-travel-duration` (the roll), `--ow-spring-settle` and
  `--ow-spring-settle-duration` (slots growing and shrinking, text crossfading), and
  `--ow-ease-out` (fades under reduced motion). Set them on `.ow-number-ticker` itself.

## Rules

1. **Check the docs first.** Before using a component, fetch its docs page or registry item. If
   it is missing from `registry.json` or its page says "Coming soon", tell the user it is not
   built and ask how to proceed. Never write a stand-in that looks like an OwsemUI component.
2. **Tokens over CSS overrides.** Change colors with theme tokens, on `:root` or on an element
   around the component. Use `className` for layout and for what no token covers.
3. **Leave behavior to Base UI.** Focus, keyboard, ARIA, and positioning come from Base UI. Do not
   add key handlers, `role`, `aria-*`, or focus management to replace them. Compose with `render`,
   and style states through the `data-*` attributes Base UI sets.
4. **Keep focus rings and reduced motion.** Never remove focus outlines. Added motion animates only
   `transform` and `opacity`, plus `clip-path` when needed, with a `prefers-reduced-motion` version.
5. **Keep forced colors working.** Separator draws its lines as borders so they stay visible in
   forced colors. Do not replace borders with backgrounds or shadows. Controls have no edge by default; keep
   the `prefers-contrast: more` edges and the transparent outline that forced colors draws.
6. **Do not use what is not built.** The `owsem` CLI (`init`, `add`, `diff`), isolated token mode,
   and custom token prefixes are planned, not released. Registry copies keep the `--ow-` prefix.
