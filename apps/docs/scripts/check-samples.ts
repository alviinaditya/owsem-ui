/**
 * Typechecks every code sample the docs show, so a copied sample cannot be broken.
 * Run by `typecheck`, directly by Node (type stripping), so only erasable TypeScript here.
 *
 * The samples are strings, so nothing else compiles them. This writes each one, in both token
 * setups (package imports, and the CLI's copied components) and both languages, into a git-ignored
 * folder and runs tsc over them against the library source: `owsem-ui/*` and `@/components/owsem/*`
 * resolve to packages/ui/src. An error names the setup, language, component, example, and line.
 * Icons come from the user's own icon package, so `lucide-react` gets generated stubs.
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";
import type { ComponentDefinition } from "../lib/examples.ts";
import type { TokenSetup } from "../lib/token-setup.ts";

const docsDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const uiSrc = join(docsDir, "../../packages/ui/src");
const workDir = join(docsDir, "node_modules/.cache/check-samples");
const samplesDir = join(workDir, "samples");

const setups: Record<string, TokenSetup> = {
  package: { mode: "theme", prefix: "ow" },
  copied: { mode: "theme", prefix: "app" },
};
const langs = ["en", "id"] as const;

rmSync(workDir, { recursive: true, force: true });
mkdirSync(samplesDir, { recursive: true });

// The examples are TSX with CSS and Next imports: bundle them, leaving packages to Node.
const bundle = join(workDir, "examples.mjs");
const names = readdirSync(join(docsDir, "examples"))
  .filter((file) => file.endsWith(".tsx"))
  .map((file) => file.slice(0, -4));
await build({
  stdin: {
    contents: `${names.map((name, i) => `import * as m${i} from "./examples/${name}.tsx";`).join("\n")}
export const all = {${names.map((name, i) => `${JSON.stringify(name)}: m${i}`).join(",")}};`,
    resolveDir: docsDir,
    loader: "ts",
  },
  bundle: true,
  format: "esm",
  platform: "node",
  outfile: bundle,
  jsx: "automatic",
  tsconfig: join(docsDir, "tsconfig.json"),
  loader: { ".css": "empty", ".svg": "text", ".png": "empty" },
  external: ["react", "react-dom", "react/*", "react-dom/*"],
  logLevel: "error",
  plugins: [
    {
      name: "externals",
      setup(b) {
        // Node resolves next's subpaths only with their extension.
        b.onResolve({ filter: /^next\/[a-z]+$/ }, (a) => ({
          path: `${a.path}.js`,
          external: true,
        }));
        b.onResolve({ filter: /^(fumadocs-[a-z]+|shiki|motion|@shikijs)(\/|$)/ }, (a) => ({
          path: a.path,
          external: true,
        }));
      },
    },
  ],
  banner: {
    js: 'import { createRequire as __cr } from "node:module"; const require = __cr(import.meta.url);',
  },
});

const { all } = (await import(pathToFileURL(bundle).href)) as {
  all: Record<string, Record<string, unknown>>;
};
const isDefinition = (value: unknown): value is ComponentDefinition =>
  !!value && Array.isArray((value as ComponentDefinition).examples);

let files = 0;
const icons = new Set<string>();
for (const [component, mod] of Object.entries(all)) {
  for (const definition of Object.values(mod).filter(isDefinition)) {
    for (const example of definition.examples) {
      for (const [setupName, setup] of Object.entries(setups)) {
        let english = "";
        for (const lang of langs) {
          const code = example.code(setup, lang);
          const joined = JSON.stringify(code);
          // Same code in the other language: one copy is enough.
          if (lang === "en") english = joined;
          else if (joined === english) continue;
          for (const file of code) {
            const path = join(samplesDir, setupName, lang, component, example.id, file.name);
            mkdirSync(dirname(path), { recursive: true });
            writeFileSync(path, `${file.code}\n`);
            files++;
            for (const match of file.code.matchAll(/import \{([^}]*)\} from "lucide-react"/g)) {
              for (const name of (match[1] ?? "").split(",")) {
                const icon = name.trim().replace(/^type /, "");
                if (icon) icons.add(icon);
              }
            }
          }
        }
      }
    }
  }
}

writeFileSync(
  join(workDir, "lucide-react.d.ts"),
  `declare module "lucide-react" {
  import type { ForwardRefExoticComponent, SVGProps } from "react";
  export type LucideIcon = ForwardRefExoticComponent<SVGProps<SVGSVGElement>>;
${[...icons].map((icon) => `  export const ${icon}: LucideIcon;`).join("\n")}
}
`,
);
writeFileSync(
  join(workDir, "tsconfig.json"),
  JSON.stringify({
    // What a typical consumer app sets, so the samples hold in strict projects.
    compilerOptions: {
      target: "ES2022",
      lib: ["ES2023", "DOM", "DOM.Iterable"],
      module: "ESNext",
      moduleResolution: "bundler",
      jsx: "react-jsx",
      strict: true,
      noUnusedLocals: true,
      noUnusedParameters: true,
      noFallthroughCasesInSwitch: true,
      noUncheckedIndexedAccess: true,
      verbatimModuleSyntax: true,
      isolatedModules: true,
      skipLibCheck: true,
      noEmit: true,
      types: [],
      paths: {
        "owsem-ui/base": [join(uiSrc, "base.ts")],
        "owsem-ui/owsem": [join(uiSrc, "owsem.ts")],
        "@/components/owsem/*": [join(uiSrc, "components/*")],
      },
    },
    include: ["samples", "lucide-react.d.ts", join(uiSrc, "env.d.ts")],
  }),
);

const started = Date.now();
const tsc = join(docsDir, "node_modules/.bin/tsc");
const result = spawnSync(tsc, ["-p", join(workDir, "tsconfig.json"), "--pretty", "false"], {
  encoding: "utf8",
});
const output = `${result.stdout}${result.stderr}`;
const seconds = ((Date.now() - started) / 1000).toFixed(1);

if (result.status === 0) {
  console.log(`check-samples: ${files} sample files compile (tsc ${seconds}s)`);
} else {
  // samples/<setup>/<lang>/<component>/<example>/<file>(line,col): error TSxxxx: message
  const lines = output.split("\n").map((line) => {
    const match = /^(.*?)\((\d+),(\d+)\): (.*)$/.exec(line);
    if (!match) return line;
    const parts = relative(samplesDir, match[1] ?? "").split("/");
    if (parts[0] === ".." || parts.length < 5) return line;
    const [setup, lang, component, example, ...file] = parts;
    return `${component} / ${example} (${setup}, ${lang}) ${file.join("/")}:${match[2]}:${match[3]}\n    ${match[4]}`;
  });
  console.error(`check-samples: a docs sample does not compile (tsc ${seconds}s)\n`);
  console.error(lines.join("\n"));
  console.error(`\nThe samples are in ${relative(process.cwd(), samplesDir)}`);
  process.exit(1);
}
