/**
 * Every code sample the docs show, as files: shared by check-samples.ts (typecheck) and
 * check-react-doctor.ts (lint). Run by Node (type stripping), so only erasable TypeScript here.
 *
 * The samples are strings built by each example's `code()`, so this bundles the examples (TSX with
 * CSS and Next imports) with esbuild and calls them once per token setup and language.
 */
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import type { ComponentDefinition } from "../lib/examples.ts";
import type { TokenSetup } from "../lib/token-setup.ts";

export interface SampleFile {
  setup: string;
  lang: string;
  component: string;
  example: string;
  /** The file's name in the sample, as the docs show it. */
  name: string;
  code: string;
}

const isDefinition = (value: unknown): value is ComponentDefinition =>
  !!value && Array.isArray((value as ComponentDefinition).examples);

/**
 * Bundles the examples into `workDir` and returns every sample file, keyed by setup name and
 * language. A language whose code equals the English one is left out: one copy is enough.
 */
export async function loadSamples(
  docsDir: string,
  workDir: string,
  setups: Record<string, TokenSetup>,
  langs: readonly string[],
): Promise<SampleFile[]> {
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
  const files: SampleFile[] = [];
  for (const [component, mod] of Object.entries(all)) {
    for (const definition of Object.values(mod).filter(isDefinition)) {
      for (const example of definition.examples) {
        for (const [setup, tokenSetup] of Object.entries(setups)) {
          let english = "";
          for (const lang of langs) {
            const code = example.code(tokenSetup, lang as "en" | "id");
            const joined = JSON.stringify(code);
            if (lang === "en") english = joined;
            else if (joined === english) continue;
            for (const file of code) {
              files.push({
                setup,
                lang,
                component,
                example: example.id,
                name: file.name,
                code: file.code,
              });
            }
          }
        }
      }
    }
  }
  return files;
}
