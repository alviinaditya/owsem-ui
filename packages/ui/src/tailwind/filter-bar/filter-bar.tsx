// Generated from components/filter-bar by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  type CSSProperties,
  createContext,
  Fragment,
  type ReactElement,
  type ReactNode,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "../lib/cn";
import { Glyph } from "../lib/glyph";
import { useMergedRefs } from "../lib/merge-refs";
import { X_GLYPH } from "../lib/x-glyph";
import { Button, type ButtonProps } from "../button/button";
import { CalendarRoot } from "../calendar/calendar";
import { toISODate } from "../calendar/dates";
import { comboboxPopupVariants } from "../combobox/combobox-variants";
import {
  MenuPopup,
  MenuRadioGroup,
  MenuRadioItem,
  MenuRadioItemIndicator,
  MenuRoot,
  MenuTrigger,
  type MenuTriggerProps,
} from "../menu/menu";
import {
  PopoverPopup,
  PopoverPortal,
  PopoverPositioner,
  PopoverRoot,
  PopoverTrigger,
  type PopoverTriggerProps,
} from "../popover/popover";
import {
  SelectPanelEmpty,
  SelectPanelItem,
  SelectPanelList,
  SelectPanelRoot,
  SelectPanelSearch,
} from "../select-panel/select-panel";
import { filterBarSlots } from "./filter-bar-variants";
import {
  type Filter,
  type FilterField,
  type FilterOperator,
  isActive,
  type OptionsFilterField,
  parseDay,
} from "./filter-items";
import { useFlip } from "./use-flip";

/** The words it shows and announces, for translation. */
export interface FilterBarLabels {
  /** The button that adds a filter. @default "Filter" */
  filter?: string | undefined;
  /** The search field over the list of fields. @default "Search fields…" */
  searchFields?: string | undefined;
  /** The search field over a field's options. @default "Search…" */
  search?: string | undefined;
  /** When nothing matches the search. @default "No results" */
  empty?: ReactNode;
  /** @default "Clear" */
  clear?: ReactNode;
  /** A chip's remove button. @default (field) => `Remove ${field} filter` */
  remove?: ((field: string) => string) | undefined;
  /** A chip's values while there are none. @default "Select" */
  select?: ReactNode;
  /** A chip's operator, to assistive technology. @default (operator) => `Operator: ${operator}` */
  operator?: ((operator: string) => string) | undefined;
  /** A chip's values, to assistive technology. @default (values) => `Values: ${values}` */
  values?: ((values: string) => string) | undefined;
  /** How many values a chip leaves out. @default (count) => `+${count}` */
  more?: ((count: number) => ReactNode) | undefined;
  is?: string | undefined;
  isNot?: string | undefined;
  /** "is", with several values. @default "is any of" */
  isAnyOf?: string | undefined;
  /** "is not", with several values. @default "is none of" */
  isNoneOf?: string | undefined;
  before?: string | undefined;
  after?: string | undefined;
  on?: string | undefined;
}

const DATE_FORMAT: Intl.DateTimeFormatOptions = { dateStyle: "medium" };

// biome-ignore lint/suspicious/noExplicitAny: a field's option type is its own
type AnyField = OptionsFilterField<any, any>;

const optionText = (field: Pick<AnyField, "getLabel">, option: unknown): string => {
  if (field.getLabel) return field.getLabel(option);
  return typeof option === "object" && option !== null && "label" in option
    ? String(option.label)
    : String(option);
};

const optionValue = (
  field: Pick<AnyField, "getLabel" | "getOptionValue">,
  option: unknown,
): string => {
  if (field.getOptionValue) return field.getOptionValue(option);
  if (typeof option !== "object" || option === null) return String(option);
  const data = option as { value?: unknown; id?: unknown };
  return String(data.value ?? data.id ?? optionText(field, option));
};

const firstOperator = (field: FilterField): FilterOperator => (field.type === "date" ? "on" : "is");

let made = 0;
// Unlike a counter or useId alone, it does not repeat an id from a filter saved earlier.
const newId = (): string => {
  made += 1;
  return `filter-${Date.now().toString(36)}-${made}`;
};

interface FilterBarContextValue {
  fields: readonly FilterField[];
  filters: readonly Filter[];
  change: (next: Filter[]) => void;
  labels: FilterBarLabels;
  locale: string;
  /** The next chip's first button, or the Add button: where focus goes when a chip leaves. */
  neighbor: (id: string) => HTMLElement | null;
  addButton: () => HTMLElement | null;
}

const FilterBarContext = createContext<FilterBarContextValue | null>(null);

function useBar(): FilterBarContextValue {
  const context = useContext(FilterBarContext);
  if (!context) throw new Error("OwsemUI: FilterBar parts must be inside FilterBar.Root.");
  return context;
}

interface ChipContextValue {
  filter: Filter;
  field: FilterField;
}

const ChipContext = createContext<ChipContextValue | null>(null);

function useChip(): ChipContextValue {
  const context = useContext(ChipContext);
  if (!context) throw new Error("OwsemUI: this FilterBar part must be inside FilterBar.Chip.");
  return context;
}

const NO_LABELS: FilterBarLabels = {};
const NO_FILTERS: Filter[] = [];

export interface FilterBarRootProps<Item = never>
  extends Omit<useRender.ComponentProps<"div">, "className" | "defaultValue" | "value"> {
  className?: string | undefined;
  /** What can be filtered. */
  fields: readonly FilterField<Item>[];
  value?: readonly Filter[] | undefined;
  defaultValue?: readonly Filter[] | undefined;
  onValueChange?: ((value: Filter[]) => void) | undefined;
  /** For dates and counts. @default "en-US" */
  locale?: string | undefined;
  labels?: FilterBarLabels | undefined;
  /** Parts, to compose it yourself. @default Add, Chips, and Clear */
  children?: ReactNode;
}

/**
 * A Filter button, a removable chip per filter, and Clear. Apply the filters to a list with
 * `filterItems`.
 */
export function FilterBarRoot<Item = never>({
  fields,
  value,
  defaultValue = NO_FILTERS,
  onValueChange,
  locale = "en-US",
  labels = NO_LABELS,
  className,
  children,
  render,
  ref,
  ...props
}: FilterBarRootProps<Item>): ReactElement {
  const [own, setOwn] = useState<readonly Filter[]>(defaultValue);
  const filters = value ?? own;
  const root = useRef<HTMLDivElement>(null);
  const merged = useMergedRefs(root, ref);
  // The chips are measured, and move, only when the filters or the fields change.
  useFlip(root, JSON.stringify([filters, fields.map((field) => field.id)]));

  const context = useMemo<FilterBarContextValue>(() => {
    const addButton = () =>
      root.current?.querySelector<HTMLElement>('[data-slot="filter-bar-add"]') ?? null;
    return {
      // A field's getValue is only called by filterItems, so the Item type is not needed here.
      fields: fields as readonly FilterField[],
      filters,
      change: (next) => {
        setOwn(next);
        onValueChange?.(next);
      },
      labels,
      locale,
      addButton,
      neighbor: (id) => {
        const chips = [
          ...(root.current?.querySelectorAll<HTMLElement>(
            '[data-slot="filter-bar-chip"]:not([data-leaving])',
          ) ?? []),
        ];
        const next = chips[chips.findIndex((chip) => chip.dataset.flip === id) + 1];
        return next?.querySelector<HTMLElement>("button") ?? addButton();
      },
    };
  }, [fields, filters, onValueChange, labels, locale]);

  const element = useRender({
    defaultTagName: "div",
    render,
    ref: merged,
    props: mergeProps<"div">(
      {
        "data-slot": "filter-bar",
        "data-empty": filters.length === 0 ? "" : undefined,
        className: cn(filterBarSlots.root, className),
        children: children ?? (
          <>
            <FilterBarAdd />
            <FilterBarChips />
            <FilterBarClear />
          </>
        ),
      } as useRender.ElementProps<"div">,
      props,
    ),
  });
  return <FilterBarContext.Provider value={context}>{element}</FilterBarContext.Provider>;
}

/** The popover every panel opens in. */
function Panel({
  label,
  children,
  finalFocus,
}: {
  label: string;
  children: ReactNode;
  finalFocus?: (() => HTMLElement | boolean) | undefined;
}): ReactElement {
  const popup = useRef<HTMLDivElement>(null);
  return (
    <PopoverPortal>
      <PopoverPositioner align="start" sideOffset={6}>
        <PopoverPopup
          ref={popup}
          aria-label={label}
          className={filterBarSlots.popup}
          initialFocus={() => popup.current?.querySelector<HTMLElement>(FIRST) ?? true}
          finalFocus={finalFocus}
        >
          {children}
        </PopoverPopup>
      </PopoverPositioner>
    </PopoverPortal>
  );
}

// The search field, or the calendar's day.
const FIRST = 'input, [data-slot="calendar-day"][tabindex="0"]';

// Focus follows a view that replaces another inside the open panel.
const takeFocus = (node: HTMLDivElement | null) => {
  node?.querySelector<HTMLElement>(FIRST)?.focus({ preventScroll: true });
};

const panelClass = cn(comboboxPopupVariants(), filterBarSlots.panel);

/** A search field and a list, inside a panel that is already open. */
function Choices<Choice, Multiple extends boolean>({
  items,
  multiple,
  value,
  onPick,
  label,
  search,
  getLabel,
  getKey,
  render,
  indicator,
}: {
  items: readonly Choice[];
  multiple: Multiple;
  value: Multiple extends true ? Choice[] : null;
  onPick: (value: Multiple extends true ? Choice[] : Choice | null) => void;
  label: string;
  search: string;
  getLabel: (item: Choice) => string;
  /** What tells rows apart; two may have one label. */
  getKey: (item: Choice) => string;
  render: (item: Choice) => ReactNode;
  indicator?: null;
}): ReactElement {
  const { labels } = useBar();
  return (
    <div ref={takeFocus} data-slot="filter-bar-panel" className={panelClass}>
      <SelectPanelRoot<Choice, Multiple>
        inline
        open
        items={items}
        multiple={multiple}
        value={value}
        onValueChange={onPick}
        getLabel={getLabel}
        isItemEqualToValue={(a, b) => getKey(a) === getKey(b)}
        renderItem={render}
        searchPlaceholder={search}
        labels={{ search: label, empty: labels.empty }}
      >
        <SelectPanelSearch />
        <SelectPanelEmpty />
        <SelectPanelList>
          {(item: Choice) => (
            <SelectPanelItem
              key={getKey(item)}
              value={item}
              {...(indicator === null ? { indicator } : null)}
            />
          )}
        </SelectPanelList>
      </SelectPanelRoot>
    </div>
  );
}

/** A field's options, or a calendar for a date. */
function Values({
  field,
  value,
  onChange,
}: {
  field: FilterField;
  value: readonly string[];
  onChange: (value: string[]) => void;
}): ReactElement {
  const { labels, locale } = useBar();
  if (field.type === "date") {
    return (
      <div ref={takeFocus} data-slot="filter-bar-panel" className={filterBarSlots.calendar}>
        <CalendarRoot
          locale={locale}
          value={parseDay(value[0] ?? "")}
          onValueChange={(date) => {
            if (date) onChange([toISODate(date)]);
          }}
        />
      </div>
    );
  }
  const options = field.options as readonly unknown[];
  const chosen = new Set(value);
  return (
    <Choices<unknown, true>
      items={options}
      multiple
      value={options.filter((option) => chosen.has(optionValue(field, option)))}
      onPick={(picked) => onChange(picked.map((option) => optionValue(field, option)))}
      label={field.label}
      search={labels.search ?? "Search…"}
      getLabel={(option) => optionText(field, option)}
      getKey={(option) => optionValue(field, option)}
      render={(option) =>
        field.renderOption?.(option) ?? <Label>{optionText(field, option)}</Label>
      }
    />
  );
}

const Label = ({ children }: { children: ReactNode }): ReactElement => (
  <span className={filterBarSlots.label}>{children}</span>
);

const FILTER_GLYPH = (
  <Glyph>
    <path d="M3 6h18" />
    <path d="M7 12h10" />
    <path d="M10 18h4" />
  </Glyph>
);

export interface FilterBarAddProps extends Omit<ButtonProps, "loading"> {}

/** The Filter button: pick a field, then its values, in one panel. */
export function FilterBarAdd({
  className,
  children,
  variant = "ghost",
  size = "sm",
  startIcon = FILTER_GLYPH,
  ...props
}: FilterBarAddProps): ReactElement {
  const { fields, filters, change, labels, locale } = useBar();
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<{ field: string; id: string } | null>(null);
  const field = fields.find((one) => one.id === picked?.field);
  const current = filters.find((filter) => filter.id === picked?.id);
  const label = labels.filter ?? "Filter";
  const numbers = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  // Those that narrow the list: not one still without a value, or for a field that is not there.
  const active = filters.filter((filter) =>
    isActive(
      filter,
      fields.find((one) => one.id === filter.field),
    ),
  ).length;

  const pick = (next: FilterField) => {
    // One filter per options field: picking it again edits it. A date can be bounded twice.
    const has =
      next.type === "options" ? filters.find((filter) => filter.field === next.id) : undefined;
    setPicked({ field: next.id, id: has?.id ?? newId() });
  };

  const set = (value: string[]) => {
    if (!picked || !field) return;
    const rest = filters.filter((filter) => filter.id !== picked.id);
    if (value.length === 0) change(rest);
    else if (current) {
      change(filters.map((filter) => (filter === current ? { ...filter, value } : filter)));
    } else {
      change([...rest, { id: picked.id, field: field.id, operator: firstOperator(field), value }]);
    }
    if (field.type === "date") setOpen(false);
  };

  return (
    <PopoverRoot
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        // It starts at the fields each time, and keeps its view while it leaves.
        if (next) setPicked(null);
      }}
    >
      <PopoverTrigger
        {...(props as PopoverTriggerProps)}
        // Focus returns here by this name.
        data-slot="filter-bar-add"
        className={cn(filterBarSlots.add, className)}
        render={<Button variant={variant} size={size} startIcon={startIcon} soft={props.soft} />}
      >
        {children ?? (
          <>
            {label}
            {active > 0 ? (
              <>
                {" "}
                <span data-slot="filter-bar-count" className={filterBarSlots.count}>
                  {numbers.format(active)}
                </span>
              </>
            ) : null}
          </>
        )}
      </PopoverTrigger>
      <Panel label={field?.label ?? label}>
        {field ? (
          <Values key={field.id} field={field} value={current?.value ?? []} onChange={set} />
        ) : (
          <Choices<FilterField, false>
            items={fields}
            multiple={false}
            value={null}
            onPick={(next) => {
              if (next) pick(next);
            }}
            label={label}
            search={labels.searchFields ?? "Search fields…"}
            getLabel={(one) => one.label}
            getKey={(one) => one.id}
            render={(one) => (
              <>
                {one.icon}
                <Label>{one.label}</Label>
              </>
            )}
            indicator={null}
          />
        )}
      </Panel>
    </PopoverRoot>
  );
}

export interface FilterBarChipsProps {
  /** A Chip for each filter. */
  children?: ((filter: Filter) => ReactNode) | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

/** The chips; its box does not lay out, so they wrap with the Filter button. */
export function FilterBarChips({ children, className, style }: FilterBarChipsProps): ReactElement {
  const { filters } = useBar();
  return (
    <div data-slot="filter-bar-chips" className={cn(filterBarSlots.chips, className)} style={style}>
      {filters.map((filter) => (
        <Fragment key={filter.id}>
          {children ? children(filter) : <FilterBarChip filter={filter} />}
        </Fragment>
      ))}
    </div>
  );
}

export interface FilterBarChipProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
  filter: Filter;
}

/** One filter in segments; nothing for a field that is not there. */
export function FilterBarChip({
  filter,
  className,
  children,
  render,
  ref,
  ...props
}: FilterBarChipProps): ReactElement | null {
  const { fields } = useBar();
  const field = fields.find((one) => one.id === filter.field);
  const element = useRender({
    defaultTagName: "div",
    render,
    ref,
    enabled: !!field,
    props: mergeProps<"div">(
      {
        role: "group",
        "aria-label": field?.label,
        className: cn(filterBarSlots.chip, className),
        children: children ?? (
          <>
            <FilterBarField />
            <FilterBarOperator />
            <FilterBarValue />
            <FilterBarRemove />
          </>
        ),
      } as useRender.ElementProps<"div">,
      props,
      // Focus and motion find the chips by these, so the app's props do not replace them.
      {
        "data-slot": "filter-bar-chip",
        "data-flip": filter.id,
        "data-field": filter.field,
      } as useRender.ElementProps<"div">,
    ),
  });
  const context = useMemo(() => (field ? { filter, field } : null), [filter, field]);
  return context ? <ChipContext.Provider value={context}>{element}</ChipContext.Provider> : null;
}

export interface FilterBarFieldProps extends Omit<useRender.ComponentProps<"span">, "className"> {
  className?: string | undefined;
}

/** The chip's field: what is filtered, as plain text. */
export function FilterBarField({
  className,
  children,
  render,
  ref,
  ...props
}: FilterBarFieldProps): ReactElement {
  const { field } = useChip();
  return useRender({
    defaultTagName: "span",
    render,
    ref,
    props: mergeProps<"span">(
      {
        "data-slot": "filter-bar-field",
        className: cn(filterBarSlots.field, className),
        children: children ?? (
          <>
            {field.icon}
            {field.label}
          </>
        ),
      } as useRender.ElementProps<"span">,
      props,
    ),
  });
}

export interface FilterBarOperatorProps extends Omit<MenuTriggerProps, "className"> {
  className?: string | undefined;
}

/** "is" or "is not", and for a date "before", "after", or "on". */
export function FilterBarOperator({
  className,
  children,
  ...props
}: FilterBarOperatorProps): ReactElement {
  const { filters, change, labels } = useBar();
  const { filter, field } = useChip();
  const many = filter.value.length > 1;
  const text: Record<FilterOperator, string> = {
    is: many ? (labels.isAnyOf ?? "is any of") : (labels.is ?? "is"),
    "is-not": many ? (labels.isNoneOf ?? "is none of") : (labels.isNot ?? "is not"),
    before: labels.before ?? "before",
    after: labels.after ?? "after",
    on: labels.on ?? "on",
  };
  const choices: FilterOperator[] =
    field.type === "date" ? ["on", "before", "after"] : ["is", "is-not"];
  return (
    <MenuRoot size="sm">
      <MenuTrigger
        data-slot="filter-bar-operator"
        type="button"
        // A name that says what the word is; children name themselves.
        aria-label={
          children == null
            ? (labels.operator?.(text[filter.operator]) ?? `Operator: ${text[filter.operator]}`)
            : undefined
        }
        {...props}
        className={cn(filterBarSlots.operator, className)}
      >
        {children ?? text[filter.operator]}
      </MenuTrigger>
      <MenuPopup>
        <MenuRadioGroup
          value={filter.operator}
          onValueChange={(operator: FilterOperator) =>
            change(filters.map((one) => (one.id === filter.id ? { ...one, operator } : one)))
          }
        >
          {choices.map((operator) => (
            <MenuRadioItem key={operator} value={operator} closeOnClick>
              {text[operator]}
              <MenuRadioItemIndicator />
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuPopup>
    </MenuRoot>
  );
}

/** What a chip says it filters for, as shown and as a string to name its button with. */
function useSummary(): { shown: ReactNode; said: string | null } {
  const { labels, locale } = useBar();
  const { filter, field } = useChip();
  const dates = useMemo(() => new Intl.DateTimeFormat(locale, DATE_FORMAT), [locale]);
  const plain = (text: string) => ({ shown: <Label>{text}</Label>, said: text });
  const [first] = filter.value;
  if (first === undefined) {
    const select = labels.select ?? "Select";
    return { shown: select, said: typeof select === "string" ? select : null };
  }
  if (field.type === "date") {
    const date = parseDay(first);
    return plain(date ? dates.format(date) : first);
  }
  const chosen = new Set(filter.value);
  const picked = (field.options as readonly unknown[]).filter((option) =>
    chosen.has(optionValue(field, option)),
  );
  // A saved value that is no longer an option still counts.
  if (picked.length === 0) return plain(filter.value.join(", "));
  const names = picked.map((option) => optionText(field, option));
  const said = names.join(", ");
  if (picked.length === 1) {
    return { shown: field.renderOption?.(picked[0]) ?? <Label>{said}</Label>, said };
  }
  const rest = picked.length - 2;
  return {
    shown: (
      <>
        <Label>{names.slice(0, 2).join(", ")}</Label>
        {rest > 0 ? (
          <span data-slot="filter-bar-more">{labels.more ? labels.more(rest) : `+${rest}`}</span>
        ) : null}
      </>
    ),
    said,
  };
}

export interface FilterBarValueProps extends Omit<PopoverTriggerProps, "className"> {
  className?: string | undefined;
}

/** What is filtered for; it opens the options or the calendar. */
export function FilterBarValue({
  className,
  children,
  ...props
}: FilterBarValueProps): ReactElement {
  const { filters, change, neighbor, labels } = useBar();
  const { filter, field } = useChip();
  const { shown, said } = useSummary();
  const [open, setOpen] = useState(false);
  // Where focus goes when closing drops the filter.
  const dropped = useRef<HTMLElement | null>(null);
  const set = (value: string[]) => {
    change(filters.map((one) => (one.id === filter.id ? { ...one, value } : one)));
    if (field.type === "date") setOpen(false);
  };
  return (
    <PopoverRoot
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        // A filter left without a value goes.
        if (next || filter.value.length > 0) return;
        dropped.current = neighbor(filter.id);
        change(filters.filter((one) => one.id !== filter.id));
      }}
    >
      <PopoverTrigger
        data-slot="filter-bar-value"
        aria-label={
          children == null && said !== null
            ? (labels.values?.(said) ?? `Values: ${said}`)
            : undefined
        }
        {...props}
        className={cn(filterBarSlots.value, className)}
      >
        {children ?? shown}
      </PopoverTrigger>
      <Panel label={field.label} finalFocus={() => dropped.current ?? true}>
        <Values key={field.id} field={field} value={filter.value} onChange={set} />
      </Panel>
    </PopoverRoot>
  );
}

export interface FilterBarRemoveProps
  extends Omit<useRender.ComponentProps<"button">, "className"> {
  className?: string | undefined;
}

/** Removes the filter; focus moves to the next chip, or to the Filter button. */
export function FilterBarRemove({
  className,
  children = X_GLYPH,
  render,
  ref,
  ...props
}: FilterBarRemoveProps): ReactElement {
  const { filters, change, labels, neighbor } = useBar();
  const { filter, field } = useChip();
  return useRender({
    defaultTagName: "button",
    render,
    ref,
    props: mergeProps<"button">(
      {
        type: "button",
        "data-slot": "filter-bar-remove",
        "aria-label": labels.remove ? labels.remove(field.label) : `Remove ${field.label} filter`,
        className: cn(filterBarSlots.remove, className),
        children,
        onClick: () => {
          neighbor(filter.id)?.focus();
          change(filters.filter((one) => one.id !== filter.id));
        },
      } as useRender.ElementProps<"button">,
      props,
    ),
  });
}

export interface FilterBarClearProps extends Omit<ButtonProps, "loading"> {}

/** Removes every filter; it is there while there is one. */
export function FilterBarClear({
  className,
  children,
  variant = "ghost",
  size = "sm",
  onClick,
  ...props
}: FilterBarClearProps): ReactElement | null {
  const { filters, change, labels, addButton } = useBar();
  if (filters.length === 0) return null;
  return (
    <Button
      variant={variant}
      size={size}
      {...props}
      data-slot="filter-bar-clear"
      data-flip="clear"
      className={cn(filterBarSlots.clear, className)}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        addButton()?.focus();
        change([]);
      }}
    >
      {children ?? labels.clear ?? "Clear"}
    </Button>
  );
}
