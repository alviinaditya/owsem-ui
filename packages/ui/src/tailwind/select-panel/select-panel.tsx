// Generated from components/select-panel by scripts/build-tailwind.ts; do not edit.
"use client";

import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  createContext,
  Fragment,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "../lib/cn";
import { Glyph } from "../lib/glyph";
import { useMergedRefs } from "../lib/merge-refs";
import { Button, type ButtonProps } from "../button/button";
import {
  ComboboxCollection,
  ComboboxEmpty,
  type ComboboxEmptyProps,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxItem,
  ComboboxItemIndicator,
  type ComboboxItemProps,
  ComboboxList,
  type ComboboxListProps,
  ComboboxPopup,
  type ComboboxPopupProps,
  ComboboxRoot,
  type ComboboxRootProps,
  ComboboxSeparator,
} from "../combobox/combobox";
import {
  type SelectPanelSize,
  type SelectPanelTriggerVariant,
  selectPanelSlots,
} from "./select-panel-variants";

/** The words it shows and announces, for translation. */
export interface SelectPanelLabels {
  /** The search field's name. @default "Search" */
  search?: string | undefined;
  /** When nothing matches. @default "No results" */
  empty?: ReactNode;
  /** The item that creates what was typed. @default (query) => `Create “${query}”` */
  create?: ((query: string) => ReactNode) | undefined;
  /** How many picks the trigger leaves out. @default (count) => `+${count}` */
  more?: ((count: number) => ReactNode) | undefined;
}

export interface SelectPanelGroupData<Item> {
  /** The group's heading. */
  label?: ReactNode;
  items: readonly Item[];
}

/** The value of a Root: one item, or with `multiple` a list of them. */
export type SelectPanelValueOf<Item, Multiple> = Multiple extends true ? Item[] : Item | null;

export type SelectPanelRootProps<Item, Multiple extends boolean | undefined = false> = Omit<
  ComboboxRootProps<Item, Multiple>,
  | "items"
  | "value"
  | "defaultValue"
  | "onValueChange"
  | "itemToStringLabel"
  | "filteredItems"
  | "children"
> & {
  /** What to choose from: items, or groups of `{ label, items }`. */
  items: readonly Item[] | readonly SelectPanelGroupData<Item>[];
  value?: (Multiple extends true ? readonly Item[] : Item | null) | undefined;
  defaultValue?: (Multiple extends true ? readonly Item[] : Item | null) | undefined;
  onValueChange?:
    | ((
        value: SelectPanelValueOf<Item, Multiple>,
        details: ComboboxRoot.ChangeEventDetails,
      ) => void)
    | undefined;
  /**
   * An item's text: what typing searches, and what shows without `renderItem`. @default the
   * item's `label`, or the item as a string
   */
  getLabel?: ((item: Item) => string) | undefined;
  /** What an item shows, in the list and in the trigger. @default its label */
  renderItem?: ((item: Item, state: { selected: boolean }) => ReactNode) | undefined;
  /** What the trigger shows for a value. @default the item, or the first two labels and "+N" */
  renderValue?: ((value: Multiple extends true ? Item[] : Item) => ReactNode) | undefined;
  /** Shown in the trigger while nothing is picked. @default "Select" */
  placeholder?: ReactNode;
  /** @default "Search…" */
  searchPlaceholder?: string | undefined;
  /**
   * Adds "Create “query”" when no item has exactly that label. Return the new item to have it
   * picked; add it to `items` yourself.
   */
  // biome-ignore lint/suspicious/noConfusingVoidType: a handler may return nothing at all
  onCreate?: ((query: string) => Item | null | undefined | void) | undefined;
  /** The trigger's look, a Button variant. @default "ghost" */
  variant?: SelectPanelTriggerVariant | undefined;
  /** The trigger's name, and the popup's; needed unless a Field or label names the trigger. */
  "aria-label"?: string | undefined;
  "aria-labelledby"?: string | undefined;
  labels?: SelectPanelLabels | undefined;
  /** Parts, to compose it yourself. Without them it draws the Trigger and the Popup. */
  children?: ReactNode;
};

/** The entry that stands for "Create “query”" among the items. */
interface CreateEntry {
  readonly createQuery: string;
}

const isCreate = (entry: unknown): entry is CreateEntry =>
  typeof entry === "object" && entry !== null && "createQuery" in entry;

const isGroup = (entry: unknown): entry is SelectPanelGroupData<unknown> =>
  typeof entry === "object" &&
  entry !== null &&
  "items" in entry &&
  Array.isArray((entry as { items: unknown }).items);

const labelOf = (item: unknown): string =>
  typeof item === "object" && item !== null && "label" in item ? String(item.label) : String(item);

/** What tells items apart when they are built again: an `id`, or else a `value`. */
const identity = (item: unknown): unknown => {
  if (typeof item !== "object" || item === null) return undefined;
  if ("id" in item) return item.id;
  return "value" in item ? item.value : undefined;
};

const sameItem = (a: unknown, b: unknown): boolean => {
  if (Object.is(a, b)) return true;
  const id = identity(a);
  return id !== undefined && Object.is(id, identity(b));
};

// Keys that follow an item through filtering, so a row's check does not move to another row.
const keys = new WeakMap<object, number>();
let keyCount = 0;
function keyOf(item: unknown): string | number {
  if (typeof item !== "object" || item === null) return String(item);
  const id = identity(item);
  if (typeof id === "string" || typeof id === "number") return `id:${id}`;
  let key = keys.get(item);
  if (key === undefined) {
    keyCount += 1;
    key = keyCount;
    keys.set(item, key);
  }
  return key;
}

interface SelectPanelContextValue {
  multiple: boolean;
  /** One item or null, or a list with `multiple`. */
  value: unknown;
  isSelected: (item: unknown) => boolean;
  getLabel: (item: unknown) => string;
  renderItem: (item: unknown, state: { selected: boolean }) => ReactNode;
  renderValue: ((value: unknown) => ReactNode) | undefined;
  placeholder: ReactNode;
  searchPlaceholder: string;
  labels: SelectPanelLabels;
  create: CreateEntry | null;
  grouped: boolean;
  variant: SelectPanelTriggerVariant;
  size: SelectPanelSize;
  name: { "aria-label"?: string; "aria-labelledby"?: string };
  /** The trigger, which a Field's label names. */
  trigger: RefObject<HTMLButtonElement | null>;
  /** Whether the app draws its items. */
  custom: boolean;
}

const SelectPanelContext = createContext<SelectPanelContextValue | null>(null);

function usePanel(): SelectPanelContextValue {
  const context = useContext(SelectPanelContext);
  if (!context) throw new Error("OwsemUI: SelectPanel parts must be inside SelectPanel.Root.");
  return context;
}

const NO_LABELS: SelectPanelLabels = {};

/**
 * A button that opens a panel with a search field and a list, to pick one value or several. It is
 * Base UI's Combobox with the input inside the popup. Without children it draws the Trigger and
 * the Popup.
 */
export function SelectPanelRoot<Item, Multiple extends boolean | undefined = false>({
  items,
  multiple,
  value: valueProp,
  defaultValue,
  onValueChange,
  getLabel = labelOf,
  renderItem,
  renderValue,
  placeholder = "Select",
  searchPlaceholder = "Search…",
  onCreate,
  variant = "ghost",
  size = "md",
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  labels = NO_LABELS,
  inputValue: inputValueProp,
  onInputValueChange,
  isItemEqualToValue,
  filter,
  autoHighlight = true,
  children,
  ...props
}: SelectPanelRootProps<Item, Multiple>): ReactElement {
  const [ownValue, setOwnValue] = useState<unknown>(() => defaultValue ?? (multiple ? [] : null));
  const value = valueProp === undefined ? ownValue : valueProp;
  const [ownQuery, setOwnQuery] = useState("");
  const query = String(inputValueProp ?? ownQuery).trim();
  const label = useCallback(
    (entry: unknown): string => (isCreate(entry) ? entry.createQuery : getLabel(entry as Item)),
    [getLabel],
  );
  const same = useCallback(
    (a: unknown, b: unknown): boolean => {
      if (isCreate(a) || isCreate(b)) return Object.is(a, b);
      return isItemEqualToValue ? isItemEqualToValue(a as Item, b as Item) : sameItem(a, b);
    },
    [isItemEqualToValue],
  );

  const trigger = useRef<HTMLButtonElement>(null);
  const custom = !!renderItem;
  const grouped = isGroup(items[0]);
  const creatable =
    !!onCreate &&
    query !== "" &&
    !(grouped ? (items as readonly SelectPanelGroupData<Item>[]).flatMap((g) => g.items) : items)
      .map((item) => getLabel(item as Item).toLocaleLowerCase())
      .includes(query.toLocaleLowerCase());
  const create = useMemo(() => (creatable ? { createQuery: query } : null), [creatable, query]);
  const all = useMemo(() => {
    if (!create) return items;
    return [...(items as readonly unknown[]), grouped ? { items: [create] } : create];
  }, [items, create, grouped]);

  const change = (next: unknown, details: ComboboxRoot.ChangeEventDetails) => {
    let result = next;
    const picked = multiple ? (next as unknown[]).find(isCreate) : isCreate(next) ? next : null;
    if (picked) {
      const made = onCreate?.((picked as CreateEntry).createQuery) ?? null;
      // Nothing returned: the app takes it from here.
      if (made === null) return;
      result = multiple ? [...(next as unknown[]).filter((entry) => !isCreate(entry)), made] : made;
    }
    onValueChange?.(result as SelectPanelValueOf<Item, Multiple>, details);
    if (!details.isCanceled) setOwnValue(result);
  };

  const context = useMemo<SelectPanelContextValue>(
    () => ({
      multiple: !!multiple,
      value,
      isSelected: (item) =>
        multiple
          ? (value as unknown[]).some((picked) => same(picked, item))
          : value !== null && same(value, item),
      getLabel: label,
      renderItem:
        (renderItem as SelectPanelContextValue["renderItem"] | undefined) ??
        ((item) => <span className={selectPanelSlots.label}>{label(item)}</span>),
      renderValue: renderValue as SelectPanelContextValue["renderValue"],
      placeholder,
      searchPlaceholder,
      labels,
      create,
      grouped,
      variant,
      size,
      trigger,
      custom,
      name: {
        ...(ariaLabel === undefined ? null : { "aria-label": ariaLabel }),
        ...(ariaLabelledBy === undefined ? null : { "aria-labelledby": ariaLabelledBy }),
      },
    }),
    [
      multiple,
      value,
      same,
      label,
      renderItem,
      renderValue,
      placeholder,
      searchPlaceholder,
      labels,
      create,
      grouped,
      variant,
      size,
      ariaLabel,
      ariaLabelledBy,
      custom,
    ],
  );

  // The create entry is not an Item, so Base UI's generics are dropped here.
  const Root = ComboboxRoot as (root: Record<string, unknown>) => ReactElement;
  return (
    <SelectPanelContext.Provider value={context}>
      <Root
        {...(props as Record<string, unknown>)}
        items={all}
        multiple={multiple}
        value={value}
        onValueChange={change}
        itemToStringLabel={label}
        isItemEqualToValue={same}
        inputValue={inputValueProp ?? ownQuery}
        onInputValueChange={(next: string, details: ComboboxRoot.ChangeEventDetails) => {
          onInputValueChange?.(next, details);
          if (!details.isCanceled) setOwnQuery(next);
        }}
        filter={
          // A custom filter must not drop the create entry.
          filter &&
          ((entry: unknown, search: string, stringify?: (item: Item) => string) =>
            isCreate(entry) || filter(entry as Item, search, stringify))
        }
        autoHighlight={autoHighlight}
        size={size}
      >
        {children ?? (
          <>
            <SelectPanelTrigger />
            <SelectPanelPopup />
          </>
        )}
      </Root>
    </SelectPanelContext.Provider>
  );
}

export interface SelectPanelValueProps
  extends Omit<useRender.ComponentProps<"span">, "className" | "children"> {
  className?: string | undefined;
  /** What to show for the value; a function gets it. It is not used while nothing is picked. */
  // biome-ignore lint/suspicious/noExplicitAny: the Root's Item type does not reach its parts
  children?: ReactNode | ((value: any) => ReactNode);
}

/** The first two labels of several picks, and how many more there are. */
function Summary({ picked }: { picked: unknown[] }): ReactElement {
  const { getLabel, renderItem, labels, custom } = usePanel();
  if (picked.length === 1) return <>{renderItem(picked[0], { selected: false })}</>;
  const rest = picked.length - 2;
  const shown = picked.slice(0, 2);
  return (
    <>
      {custom ? (
        // Each as its row draws it, dot or face and all.
        shown.map((item) => (
          <span key={keyOf(item)} data-slot="select-panel-pick" className={selectPanelSlots.pick}>
            {renderItem(item, { selected: false })}
          </span>
        ))
      ) : (
        <span className={selectPanelSlots.label}>{shown.map(getLabel).join(", ")}</span>
      )}
      {rest > 0 ? (
        <span data-slot="select-panel-more" className={selectPanelSlots.more}>
          {labels.more ? labels.more(rest) : `+${rest}`}
        </span>
      ) : null}
    </>
  );
}

/** What the trigger shows: the picked items, or the placeholder. */
export function SelectPanelValue({
  className,
  children,
  render,
  ref,
  ...props
}: SelectPanelValueProps): ReactElement {
  const { multiple, value, placeholder, renderValue, renderItem } = usePanel();
  const empty = multiple ? (value as unknown[]).length === 0 : value === null;
  let content: ReactNode;
  if (empty) content = placeholder;
  else if (typeof children === "function") content = children(value);
  else if (children != null) content = children;
  else if (renderValue) content = renderValue(value);
  else if (multiple) content = <Summary picked={value as unknown[]} />;
  else content = renderItem(value, { selected: false });
  return useRender({
    defaultTagName: "span",
    render,
    ref,
    props: mergeProps<"span">(
      {
        "data-slot": "select-panel-value",
        "data-placeholder": empty ? "" : undefined,
        className: cn(selectPanelSlots.value, className),
        children: content,
      } as useRender.ElementProps<"span">,
      props,
    ),
  });
}

export interface SelectPanelTriggerProps extends Omit<ButtonProps, "loading" | "value"> {}

/** A Button that opens the panel. Without children it draws the Value. */
export function SelectPanelTrigger({
  variant,
  size,
  startIcon,
  endIcon,
  soft,
  render,
  className,
  children,
  ref,
  ...props
}: SelectPanelTriggerProps): ReactElement {
  const context = usePanel();
  const merged = useMergedRefs(context.trigger, ref);
  return (
    <BaseCombobox.Trigger
      ref={merged}
      data-slot="select-panel-trigger"
      data-multiple={context.multiple ? "" : undefined}
      {...context.name}
      {...(props as BaseCombobox.Trigger.Props)}
      className={cn(selectPanelSlots.trigger, className)}
      render={(trigger, state) => (
        <Button
          {...(trigger as ButtonProps)}
          data-open={state.open ? "" : undefined}
          variant={variant ?? context.variant}
          size={size ?? context.size}
          soft={soft}
          startIcon={startIcon}
          endIcon={endIcon}
          render={render}
        />
      )}
    >
      {children ?? <SelectPanelValue />}
    </BaseCombobox.Trigger>
  );
}

export interface SelectPanelPopupProps extends ComboboxPopupProps {}

/**
 * The panel, Combobox's. Without children it draws the Search, the Empty, and the List; without a
 * Positioner around it, a Portal and a Positioner.
 */
export function SelectPanelPopup({
  className,
  children,
  ref,
  ...props
}: SelectPanelPopupProps): ReactElement {
  const { multiple, labels, name, trigger } = usePanel();
  const own = name["aria-label"] ?? props["aria-label"] ?? props["aria-labelledby"];
  // A Field's label reaches the trigger alone; the panel takes its name from there.
  const follow = useCallback(
    (node: HTMLDivElement | null) => {
      const by = own === undefined && trigger.current?.getAttribute("aria-labelledby");
      if (node && by) node.setAttribute("aria-labelledby", by);
    },
    [own, trigger],
  );
  const merged = useMergedRefs(follow, ref);
  return (
    <ComboboxPopup
      ref={merged}
      data-slot="select-panel-popup"
      data-multiple={multiple ? "" : undefined}
      aria-label={name["aria-label"] ?? labels.search ?? "Search"}
      {...props}
      className={cn(selectPanelSlots.popup, className)}
    >
      {children ?? (
        <>
          <SelectPanelSearch />
          <SelectPanelEmpty />
          <SelectPanelList />
        </>
      )}
    </ComboboxPopup>
  );
}

export interface SelectPanelSearchProps extends Omit<BaseCombobox.Input.Props, "className"> {
  className?: string | undefined;
}

/** The search field at the top of the panel; its props go to the input. */
export function SelectPanelSearch({ className, ...props }: SelectPanelSearchProps): ReactElement {
  const { labels, searchPlaceholder } = usePanel();
  return (
    <div data-slot="select-panel-search" className={selectPanelSlots.search}>
      <Glyph className={selectPanelSlots.searchIcon}>
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </Glyph>
      <BaseCombobox.Input
        data-slot="select-panel-input"
        aria-label={labels.search ?? "Search"}
        placeholder={searchPlaceholder}
        // The panel is as wide as its items, not as an input is by default.
        size={1}
        {...props}
        className={cn(selectPanelSlots.input, className)}
      />
    </div>
  );
}

export interface SelectPanelItemProps extends ComboboxItemProps {
  /** At the end of the row; `null` for none. @default <SelectPanel.ItemIndicator /> */
  indicator?: ReactNode;
}

/** A choice. Without children it shows its `value` as `renderItem` does. */
export function SelectPanelItem({
  className,
  children,
  value,
  indicator = <ComboboxItemIndicator />,
  ...props
}: SelectPanelItemProps): ReactElement {
  const { renderItem, isSelected } = usePanel();
  return (
    <ComboboxItem
      data-slot="select-panel-item"
      {...props}
      value={value}
      className={cn(selectPanelSlots.item, className)}
    >
      <span data-slot="select-panel-content" className={selectPanelSlots.content}>
        {children ?? renderItem(value, { selected: isSelected(value) })}
      </span>
      {indicator}
    </ComboboxItem>
  );
}

export interface SelectPanelCreateProps extends Omit<ComboboxItemProps, "value" | "children"> {
  /** Replaces the text; a function gets what was typed. */
  children?: ReactNode | ((query: string) => ReactNode);
}

/** "Create “query”", while nothing is named exactly that; it needs `onCreate` on the Root. */
export function SelectPanelCreate({
  className,
  children,
  ...props
}: SelectPanelCreateProps): ReactElement | null {
  const { create, labels } = usePanel();
  if (!create) return null;
  const query = create.createQuery;
  const text =
    typeof children === "function"
      ? children(query)
      : (children ?? (labels.create ? labels.create(query) : `Create “${query}”`));
  return (
    <ComboboxItem
      data-slot="select-panel-create"
      {...props}
      value={create}
      className={cn(selectPanelSlots.create, className)}
    >
      <Glyph className={selectPanelSlots.createIcon}>
        <path d="M5 12h14" />
        <path d="M12 5v14" />
      </Glyph>
      <span className={selectPanelSlots.content}>{text}</span>
    </ComboboxItem>
  );
}

export interface SelectPanelListProps extends Omit<ComboboxListProps, "children"> {
  /** An Item for each item; a function gets the item, and groups are drawn around them. */
  // biome-ignore lint/suspicious/noExplicitAny: the Root's Item type does not reach its parts
  children?: ReactNode | ((item: any, index: number) => ReactNode);
  /** The row that creates what was typed. @default <SelectPanel.Create /> */
  create?: ReactNode;
}

/** The scrolling list. */
export function SelectPanelList({
  className,
  children,
  create = <SelectPanelCreate />,
  ...props
}: SelectPanelListProps): ReactElement {
  const { grouped } = usePanel();
  const row = (item: unknown, index: number): ReactNode =>
    isCreate(item) ? (
      <Fragment key="create">{create}</Fragment>
    ) : typeof children === "function" ? (
      children(item, index)
    ) : (
      <SelectPanelItem key={keyOf(item)} value={item} />
    );
  const group = (data: SelectPanelGroupData<unknown>, index: number): ReactNode =>
    isCreate(data.items[0]) ? (
      <Fragment key="create">{create}</Fragment>
    ) : (
      <Fragment key={typeof data.label === "string" ? data.label : keyOf(data.items[0])}>
        {index > 0 ? <ComboboxSeparator /> : null}
        <ComboboxGroup items={data.items}>
          {data.label == null ? null : <ComboboxGroupLabel>{data.label}</ComboboxGroupLabel>}
          <ComboboxCollection>{row}</ComboboxCollection>
        </ComboboxGroup>
      </Fragment>
    );
  const content =
    children == null || typeof children === "function" ? (grouped ? group : row) : children;
  return (
    <ComboboxList
      data-slot="select-panel-list"
      {...props}
      className={cn(selectPanelSlots.list, className)}
    >
      {content as ComboboxListProps["children"]}
    </ComboboxList>
  );
}

export interface SelectPanelEmptyProps extends ComboboxEmptyProps {}

/** What shows when nothing matches. */
export function SelectPanelEmpty({
  className,
  children,
  ...props
}: SelectPanelEmptyProps): ReactElement {
  const { labels } = usePanel();
  return (
    <ComboboxEmpty
      data-slot="select-panel-empty"
      {...props}
      className={cn(selectPanelSlots.empty, className)}
    >
      {children ?? labels.empty ?? "No results"}
    </ComboboxEmpty>
  );
}

export declare namespace SelectPanelRoot {
  type Props<Item, Multiple extends boolean | undefined = false> = SelectPanelRootProps<
    Item,
    Multiple
  >;
  type State = BaseCombobox.Root.State;
  type ChangeEventDetails = BaseCombobox.Root.ChangeEventDetails;
  type Labels = SelectPanelLabels;
}
