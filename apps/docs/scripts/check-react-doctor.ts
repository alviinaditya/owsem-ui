/**
 * Scans the components as an app that installed them sees them, so React Doctor never reports a
 * finding that comes from OwsemUI. Run by `react-doctor`, directly by Node (type stripping), so only
 * erasable TypeScript here.
 *
 * Installed components are copied into the app and linted as its own code, so the repo's sources
 * are not the right input. For each flavor (CSS and Tailwind) this writes a minimal app into a
 * temporary folder: every component's files from `componentFiles` (the source of the registry
 * and the Manual tab) at their install paths, a package.json, and a one-component entry. The CSS
 * app also gets every English code sample of the docs in the copied setup, as people paste them.
 * React Doctor then scans both apps (nothing is sent: `--no-score` also turns its telemetry off). Any
 * finding fails, with its rule, file, line, and message.
 *
 * `--ui-src <dir>` scans another packages/ui/src, e.g. an older commit's.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { componentFiles, defaultUiSrc, type Flavor } from "../lib/component-files.ts";
import { loadSamples, type SampleFile } from "./samples.ts";

const docsDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const argUiSrc = process.argv.indexOf("--ui-src");
const uiSrc = argUiSrc > 0 ? (process.argv[argUiSrc + 1] ?? defaultUiSrc) : defaultUiSrc;
// Outside the repo: React Doctor skips what git ignores, so a git-ignored folder is scanned as empty.
const workDir = join(tmpdir(), "owsem-react-doctor");
// The bundled examples import packages, so they stay under the docs app.
const bundleDir = join(docsDir, "node_modules/.cache/check-react-doctor");
const bin = join(docsDir, "node_modules/.bin/react-doctor");

/**
 * Rules that are wrong about the samples as a set, not about any one of them. The components
 * themselves have no exceptions.
 */
const SAMPLE_EXEMPT = new Set([
  // Every sample opens with the same few lines (imports, a wrapper) and they sit side by side.
  "duplicate-jsx-subtree",
  // Base UI's `render` prop supplies the content or the anchor: `<Button render={<a href="/" />}>`
  // reads as an empty element.
  "anchor-has-content",
  "heading-has-content",
]);

interface Diagnostic {
  rule: string;
  severity?: string;
  filePath: string;
  line?: number;
  column?: number;
  message?: string;
}

const names = readdirSync(join(uiSrc, "components"), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

/** Writes an app: the components, any samples, and the package.json for what they import. */
function writeApp(dir: string, flavor: Flavor, samples: SampleFile[]): void {
  const packages = new Set<string>();
  rmSync(dir, { recursive: true, force: true });
  const write = (path: string, code: string) => {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), code);
  };
  for (const name of names) {
    const installed = componentFiles(name, flavor, uiSrc);
    for (const file of installed.files) write(`src/${file.path}`, file.code);
    for (const dependency of installed.dependencies) packages.add(dependency);
  }
  for (const sample of samples) {
    write(join("src/samples", sample.component, sample.example, sample.name), `${sample.code}\n`);
    for (const [, spec = ""] of sample.code.matchAll(/from "(@[^"/]+\/[^"/]+|[^".@/][^"/]*)/g)) {
      packages.add(spec);
    }
  }
  const dependencies = Object.fromEntries(
    [...packages].map((spec) => {
      const at = spec.lastIndexOf("@");
      return at > 0 ? [spec.slice(0, at), spec.slice(at + 1)] : [spec, "*"];
    }),
  );
  write(
    "package.json",
    `${JSON.stringify(
      {
        name: `doctor-${flavor}`,
        private: true,
        type: "module",
        // Fast Refresh rules (only-export-components) apply where React Doctor finds a Vite dev
        // server with the React plugin and an index.html.
        scripts: { dev: "vite" },
        dependencies: { react: "^19.0.0", "react-dom": "^19.0.0", ...dependencies },
        devDependencies: {
          "@types/react": "^19.0.0",
          typescript: "^5.9.0",
          vite: "^7.0.0",
          "@vitejs/plugin-react": "^5.0.0",
        },
      },
      null,
      2,
    )}\n`,
  );
  write(
    "tsconfig.json",
    `${JSON.stringify(
      {
        compilerOptions: {
          target: "ES2022",
          lib: ["ES2022", "DOM", "DOM.Iterable"],
          module: "ESNext",
          moduleResolution: "bundler",
          jsx: "react-jsx",
          strict: true,
          noEmit: true,
          skipLibCheck: true,
          baseUrl: ".",
          paths: { "@/*": ["./src/*"] },
        },
        include: ["src"],
      },
      null,
      2,
    )}\n`,
  );
  write(
    "vite.config.ts",
    'import react from "@vitejs/plugin-react";\n\nexport default { plugins: [react()] };\n',
  );
  write(
    "index.html",
    '<!doctype html>\n<html lang="en">\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/src/main.tsx"></script>\n  </body>\n</html>\n',
  );
  write(
    "src/main.tsx",
    `import { createRoot } from "react-dom/client";
import { Button } from "@/components/owsem/button";

const root = document.getElementById("root");
if (root) createRoot(root).render(<Button>Hello</Button>);
`,
  );
}

/** Runs React Doctor over an app and returns its findings, one per rule, file, and position. */
function scan(dir: string): Diagnostic[] {
  const report = join(dir, "report.json");
  const result = spawnSync(
    bin,
    [".", "--no-score", "--no-supply-chain", "--json", "--json-out", report, "--yes"],
    { cwd: dir, encoding: "utf8", env: { ...process.env, CI: "1" } },
  );
  if (!existsSync(report)) {
    throw new Error(`react-doctor wrote no report (exit ${result.status}).\n${result.stderr}`);
  }
  const json = JSON.parse(readFileSync(report, "utf8")) as {
    diagnostics?: Diagnostic[];
    projects?: { scannedFileCount?: number }[];
  };
  // An empty scan looks like a clean one; never let it pass.
  const scannedFiles = json.projects?.reduce((sum, p) => sum + (p.scannedFileCount ?? 0), 0) ?? 0;
  if (scannedFiles === 0) throw new Error(`react-doctor scanned no files in ${dir}.`);
  const seen = new Map<string, Diagnostic>();
  for (const d of json.diagnostics ?? []) {
    seen.set(`${d.rule}|${d.filePath}|${d.line}|${d.column}`, d);
  }
  return [...seen.values()];
}

const started = Date.now();
const failures: string[] = [];

rmSync(workDir, { recursive: true, force: true });
mkdirSync(workDir, { recursive: true });
mkdirSync(bundleDir, { recursive: true });

// The samples as people copy them: the English ones, in the copied setup.
const samples = await loadSamples(
  docsDir,
  bundleDir,
  { copied: { mode: "theme", prefix: "app" } },
  ["en"],
);

for (const flavor of ["css", "tailwind"] as const) {
  const dir = join(workDir, flavor);
  writeApp(dir, flavor, flavor === "css" ? samples : []);
  const findings = scan(dir).filter((d) => {
    const sample = d.filePath.replaceAll("\\", "/").includes("src/samples/");
    return !(sample && SAMPLE_EXEMPT.has(d.rule));
  });
  console.log(`react-doctor: ${flavor} app, ${findings.length} findings`);
  for (const d of findings) {
    failures.push(
      `${flavor}  ${d.severity ?? ""}  ${d.rule}  ${d.filePath}:${d.line ?? "?"}\n      ${d.message ?? ""}`,
    );
  }
}

const seconds = ((Date.now() - started) / 1000).toFixed(1);
if (failures.length === 0) {
  console.log(
    `react-doctor: no findings in ${names.length} components (both flavors) and ${samples.length} samples (${seconds}s)`,
  );
} else {
  console.error(
    `\nreact-doctor: ${failures.length} findings in the installed components (${seconds}s)\n`,
  );
  console.error(failures.join("\n"));
  console.error(
    `\nThe apps React Doctor scanned are in ${workDir} (css/ and tailwind/).` +
      "\nRun this check again with `pnpm --filter docs react-doctor`, or scan one app by hand with" +
      `\n  cd ${join(workDir, "css")} && ${bin} . --no-score --no-supply-chain --verbose`,
  );
  process.exit(1);
}
