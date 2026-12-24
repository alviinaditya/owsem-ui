import { dirname, resolve } from "node:path";

// Size excluding Base UI (PRD success metrics), gzip. Peers react and react-dom are ignored.
// Core counts once, in its own entry: a component's budget covers only its own code.
const core = resolve(import.meta.dirname, "dist/core");
const withoutCore = (config) => {
  const ignored = config.external;
  config.external = (id, importer, resolved) => {
    if (ignored?.test(id)) return true;
    const path = !resolved && importer && id.startsWith(".") ? resolve(dirname(importer), id) : id;
    return path.startsWith(`${core}/`);
  };
  return config;
};

const entry = (name, path, limit) => ({
  name,
  path,
  ignore: ["@base-ui/react"],
  gzip: true,
  limit,
  ...(path.startsWith("dist/core/") ? {} : { modifyRolldownConfig: withoutCore }),
});

// One entry per component: Base 3 kB, Owsem 8 kB.
export default [
  entry("core", "dist/core/index.js", "6 kB"),
  entry("accordion", "dist/components/accordion/index.js", "3 kB"),
  entry("alert-dialog", "dist/components/alert-dialog/index.js", "3 kB"),
  entry("autocomplete", "dist/components/autocomplete/index.js", "3 kB"),
  // Scales, stacks, two axes, paths, seven parts, and a placeholder for each kind, with no chart library behind it.
  entry("chart", "dist/components/chart/index.js", "7.9 kB"),
  // Arc paths, four parts, and the keys, with no chart library behind it.
  entry("pie-chart", "dist/components/pie-chart/index.js", "5 kB"),
  entry("avatar", "dist/components/avatar/index.js", "3 kB"),
  entry("button", "dist/components/button/index.js", "3 kB"),
  // Calendar is its own date math, grid, and keys; the pickers add Popover and the field on it.
  entry("calendar", "dist/components/calendar/index.js", "6 kB"),
  entry("date-picker", "dist/components/date-picker/index.js", "8 kB"),
  entry("date-range-picker", "dist/components/date-range-picker/index.js", "9 kB"),
  entry("checkbox", "dist/components/checkbox/index.js", "3 kB"),
  entry("checkbox-group", "dist/components/checkbox-group/index.js", "3 kB"),
  entry("collapsible", "dist/components/collapsible/index.js", "3 kB"),
  entry("color-picker", "dist/components/color-picker/index.js", "8 kB"),
  entry("context-menu", "dist/components/context-menu/index.js", "3 kB"),
  entry("dialog", "dist/components/dialog/index.js", "3 kB"),
  entry("drawer", "dist/components/drawer/index.js", "3 kB"),
  entry("field", "dist/components/field/index.js", "3 kB"),
  entry("fieldset", "dist/components/fieldset/index.js", "3 kB"),
  // Uploads, checks, drop and paste, two layouts, and every label: Owsem's budget.
  entry("file-upload", "dist/components/file-upload/index.js", "8 kB"),
  entry("form", "dist/components/form/index.js", "3 kB"),
  entry("input", "dist/components/input/index.js", "3 kB"),
  entry("kbd", "dist/components/kbd/index.js", "3 kB"),
  entry("menu", "dist/components/menu/index.js", "3 kB"),
  entry("menubar", "dist/components/menubar/index.js", "3 kB"),
  entry("meter", "dist/components/meter/index.js", "3 kB"),
  entry("navigation-menu", "dist/components/navigation-menu/index.js", "3 kB"),
  entry("number-field", "dist/components/number-field/index.js", "3 kB"),
  // Numpad builds on Button, which counts here too.
  entry("numpad", "dist/components/numpad/index.js", "5 kB"),
  entry("otp-field", "dist/components/otp-field/index.js", "3 kB"),
  entry("popover", "dist/components/popover/index.js", "3 kB"),
  entry("preview-card", "dist/components/preview-card/index.js", "3 kB"),
  entry("progress", "dist/components/progress/index.js", "3 kB"),
  entry("scroll-area", "dist/components/scroll-area/index.js", "3 kB"),
  entry("radio-group", "dist/components/radio-group/index.js", "3 kB"),
  entry("select", "dist/components/select/index.js", "3 kB"),
  entry("separator", "dist/components/separator/index.js", "3 kB"),
  entry("slider", "dist/components/slider/index.js", "3 kB"),
  entry("tabs", "dist/components/tabs/index.js", "4 kB"),
  entry("switch", "dist/components/switch/index.js", "3 kB"),
  entry("toast", "dist/components/toast/index.js", "3 kB"),
  entry("toggle", "dist/components/toggle/index.js", "3 kB"),
  entry("toggle-group", "dist/components/toggle-group/index.js", "3 kB"),
  entry("toolbar", "dist/components/toolbar/index.js", "3 kB"),
  entry("tooltip", "dist/components/tooltip/index.js", "3 kB"),
  entry("badge", "dist/components/badge/index.js", "3 kB"),
  entry("status-dot", "dist/components/status-dot/index.js", "3 kB"),
  entry("skeleton", "dist/components/skeleton/index.js", "3 kB"),
  entry("spinner", "dist/components/spinner/index.js", "3 kB"),
  entry("card", "dist/components/card/index.js", "3 kB"),
  entry("empty-state", "dist/components/empty-state/index.js", "3 kB"),
  entry("alert", "dist/components/alert/index.js", "3 kB"),
  entry("breadcrumb", "dist/components/breadcrumb/index.js", "3 kB"),
  entry("pagination", "dist/components/pagination/index.js", "3 kB"),
  entry("textarea", "dist/components/textarea/index.js", "3 kB"),
  // Code Block builds on Copy Button, Button, and Icon Morph, which count here too.
  entry("code-block", "dist/components/code-block/index.js", "8 kB"),
  entry("combobox", "dist/components/combobox/index.js", "3 kB"),
  entry("command-menu", "dist/components/command-menu/index.js", "8 kB"),
  // Copy Button builds on Button and Icon Morph, which count here too.
  entry("copy-button", "dist/components/copy-button/index.js", "8 kB"),
  entry("icon-morph", "dist/components/icon-morph/index.js", "8 kB"),
  entry("lumen-rail-nav", "dist/components/lumen-rail-nav/index.js", "8 kB"),
  entry("number-ticker", "dist/components/number-ticker/index.js", "8 kB"),
  entry("sidebar", "dist/components/sidebar/index.js", "8 kB"),
  entry("spotlight-card", "dist/components/spotlight-card/index.js", "3 kB"),
  entry("table", "dist/components/table/index.js", "8 kB"),
  entry("table-of-contents", "dist/components/table-of-contents/index.js", "8 kB"),
  entry("progress-steps", "dist/components/progress-steps/index.js", "8 kB"),
  entry("tag-input", "dist/components/tag-input/index.js", "8 kB"),
  // A textarea, its mirror, the list at the caret, and the markup read and written. 8 kB with room,
  // since CI measures about 110 B more than a local build.
  entry("mention-input", "dist/components/mention-input/index.js", "8.5 kB"),
  // Intl formats and one <time>.
  entry("relative-time", "dist/components/relative-time/index.js", "3 kB"),
  // Grouping by day, the arriving and leaving items, ten parts, and the Avatar and Relative Time in them.
  entry("activity-feed", "dist/components/activity-feed/index.js", "8 kB"),
  entry("password-input", "dist/components/password-input/index.js", "8 kB"),
  entry("search-input", "dist/components/search-input/index.js", "8 kB"),
  // Base + Owsem: both flavors in one entry; 3 kB or 8 kB is open in the PRD.
  entry("tree-rail-nav", "dist/components/tree-rail-nav/index.js", "8 kB"),
];
