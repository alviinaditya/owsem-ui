import type { ComponentType } from "react";
import type { ExamplePageProps } from "@/components/component-page/component-page";
import type { ComponentName } from "@/lib/catalog";
import AccordionPage from "./accordion";
import ActivityFeedPage from "./activity-feed";
import AlertPage from "./alert";
import AlertDialogPage from "./alert-dialog";
import AutocompletePage from "./autocomplete";
import AvatarPage from "./avatar";
import BadgePage from "./badge";
import BreadcrumbPage from "./breadcrumb";
import ButtonPage from "./button";
import CalendarPage from "./calendar";
import CardPage from "./card";
import ChartPage from "./chart";
import CheckboxPage from "./checkbox";
import CheckboxGroupPage from "./checkbox-group";
import CodeBlockPage from "./code-block";
import CollapsiblePage from "./collapsible";
import ColorPickerPage from "./color-picker";
import ComboboxPage from "./combobox";
import CommandMenuPage from "./command-menu";
import ContextMenuPage from "./context-menu";
import CopyButtonPage from "./copy-button";
import DatePickerPage from "./date-picker";
import DateRangePickerPage from "./date-range-picker";
import DialogPage from "./dialog";
import DrawerPage from "./drawer";
import EmptyStatePage from "./empty-state";
import FieldPage from "./field";
import FieldsetPage from "./fieldset";
import FileUploadPage from "./file-upload";
import FormPage from "./form";
import IconMorphPage from "./icon-morph";
import InputPage from "./input";
import KbdPage from "./kbd";
import LumenRailNavPage from "./lumen-rail-nav";
import MentionInputPage from "./mention-input";
import MenuPage from "./menu";
import MenubarPage from "./menubar";
import MeterPage from "./meter";
import NavigationMenuPage from "./navigation-menu";
import NumberFieldPage from "./number-field";
import NumberTickerPage from "./number-ticker";
import NumpadPage from "./numpad";
import OTPFieldPage from "./otp-field";
import PaginationPage from "./pagination";
import PasswordInputPage from "./password-input";
import PieChartPage from "./pie-chart";
import PopoverPage from "./popover";
import PreviewCardPage from "./preview-card";
import ProgressPage from "./progress";
import ProgressStepsPage from "./progress-steps";
import RadioGroupPage from "./radio-group";
import RelativeTimePage from "./relative-time";
import ScrollAreaPage from "./scroll-area";
import SearchInputPage from "./search-input";
import SelectPage from "./select";
import SeparatorPage from "./separator";
import SidebarPage from "./sidebar";
import SkeletonPage from "./skeleton";
import SliderPage from "./slider";
import SpinnerPage from "./spinner";
import SpotlightCardPage from "./spotlight-card";
import StatusDotPage from "./status-dot";
import SwitchPage from "./switch";
import TablePage from "./table";
import TableOfContentsPage from "./table-of-contents";
import TabsPage from "./tabs";
import TagInputPage from "./tag-input";
import TextareaPage from "./textarea";
import ToastPage from "./toast";
import TogglePage from "./toggle";
import ToggleGroupPage from "./toggle-group";
import ToolbarPage from "./toolbar";
import TooltipPage from "./tooltip";
import TreeRailNavPage from "./tree-rail-nav";

/**
 * Components on the preview-first page (components/component-page). Every available component is
 * listed here, with its examples in examples/<name>.tsx and its Docs in
 * content/components/<lang>/<name>.mdx. One client component each, so a page loads only its own
 * demos.
 */
export const examples: Partial<Record<ComponentName, ComponentType<ExamplePageProps>>> = {
  button: ButtonPage,
  switch: SwitchPage,
  table: TablePage,
  checkbox: CheckboxPage,
  field: FieldPage,
  fieldset: FieldsetPage,
  "file-upload": FileUploadPage,
  form: FormPage,
  input: InputPage,
  "color-picker": ColorPickerPage,
  "command-menu": CommandMenuPage,
  "copy-button": CopyButtonPage,
  dialog: DialogPage,
  kbd: KbdPage,
  menu: MenuPage,
  menubar: MenubarPage,
  "context-menu": ContextMenuPage,
  "navigation-menu": NavigationMenuPage,
  popover: PopoverPage,
  "radio-group": RadioGroupPage,
  select: SelectPage,
  separator: SeparatorPage,
  toggle: TogglePage,
  "toggle-group": ToggleGroupPage,
  toolbar: ToolbarPage,
  "table-of-contents": TableOfContentsPage,
  sidebar: SidebarPage,
  "tree-rail-nav": TreeRailNavPage,
  "lumen-rail-nav": LumenRailNavPage,
  tooltip: TooltipPage,
  tabs: TabsPage,
  "scroll-area": ScrollAreaPage,
  accordion: AccordionPage,
  collapsible: CollapsiblePage,
  avatar: AvatarPage,
  progress: ProgressPage,
  meter: MeterPage,
  "checkbox-group": CheckboxGroupPage,
  "number-field": NumberFieldPage,
  numpad: NumpadPage,
  slider: SliderPage,
  "otp-field": OTPFieldPage,
  "alert-dialog": AlertDialogPage,
  drawer: DrawerPage,
  toast: ToastPage,
  "preview-card": PreviewCardPage,
  combobox: ComboboxPage,
  autocomplete: AutocompletePage,
  "icon-morph": IconMorphPage,
  "number-ticker": NumberTickerPage,
  "spotlight-card": SpotlightCardPage,
  "code-block": CodeBlockPage,
  badge: BadgePage,
  "status-dot": StatusDotPage,
  skeleton: SkeletonPage,
  spinner: SpinnerPage,
  card: CardPage,
  chart: ChartPage,
  "pie-chart": PieChartPage,
  "empty-state": EmptyStatePage,
  alert: AlertPage,
  breadcrumb: BreadcrumbPage,
  pagination: PaginationPage,
  "progress-steps": ProgressStepsPage,
  "tag-input": TagInputPage,
  textarea: TextareaPage,
  "mention-input": MentionInputPage,
  "relative-time": RelativeTimePage,
  "activity-feed": ActivityFeedPage,
  "password-input": PasswordInputPage,
  calendar: CalendarPage,
  "date-picker": DatePickerPage,
  "date-range-picker": DateRangePickerPage,
  "search-input": SearchInputPage,
};
