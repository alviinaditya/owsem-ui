"use client";

import { Pagination, type PaginationSize, paginationRange, Select } from "owsem-ui/base";
import { useState } from "react";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile, importPath } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";
import type { TokenSetup } from "@/lib/token-setup";

const TEXT = {
  id: {
    label: "Halaman",
    previous: "Sebelumnya",
    next: "Berikutnya",
    range: (from: number, to: number, total: number) => `${from}–${to} dari ${total}`,
    rows: "Baris per halaman",
  },
  en: {
    label: "Pagination",
    previous: "Previous",
    next: "Next",
    range: (from: number, to: number, total: number) => `${from}–${to} of ${total}`,
    rows: "Rows per page",
  },
} satisfies Record<Lang, Record<string, unknown>>;

const SIZES: readonly PaginationSize[] = ["sm", "md", "lg"];
const TOTAL = 143;
const PAGE_SIZES = [10, 20, 50, 100] as const;

interface PagerProps {
  lang: Lang;
  page: number;
  pageCount: number;
  onPage?: (page: number) => void;
  size?: PaginationSize;
  /** Previous and Next as chevrons alone. */
  iconOnly?: boolean;
  /** Previous, Next, and nothing between them. */
  stepsOnly?: boolean;
  /** Pages kept on each side of this one; fewer make a shorter row. */
  siblings?: number;
}

/** Pages from `paginationRange` as buttons, between Previous and Next. */
function Pager({ lang, page, pageCount, onPage, size, iconOnly, stepsOnly, siblings }: PagerProps) {
  const t = TEXT[lang];
  const go = (to: number) => () => onPage?.(to);
  const button = <button type="button" />;
  return (
    <Pagination.Root aria-label={t.label} size={size}>
      <Pagination.List>
        <Pagination.Item>
          <Pagination.Previous
            render={button}
            label={t.previous}
            iconOnly={iconOnly}
            disabled={page <= 1}
            onClick={go(page - 1)}
          />
        </Pagination.Item>
        {stepsOnly
          ? null
          : paginationRange({ page, pageCount, siblings }).map((item, i) =>
              item === "ellipsis" ? (
                // biome-ignore lint/suspicious/noArrayIndexKey: an ellipsis has only its place
                <Pagination.Item key={`ellipsis-${i}`}>
                  <Pagination.Ellipsis />
                </Pagination.Item>
              ) : (
                <Pagination.Item key={item}>
                  <Pagination.Link render={button} current={item === page} onClick={go(item)}>
                    {item}
                  </Pagination.Link>
                </Pagination.Item>
              ),
            )}
        <Pagination.Item>
          <Pagination.Next
            render={button}
            label={t.next}
            iconOnly={iconOnly}
            disabled={page >= pageCount}
            onClick={go(page + 1)}
          />
        </Pagination.Item>
      </Pagination.List>
    </Pagination.Root>
  );
}

function Default({ lang }: { lang: Lang }) {
  const [page, setPage] = useState(6);
  return <Pager lang={lang} page={page} pageCount={20} onPage={setPage} iconOnly siblings={0} />;
}

/** Previous and Next with their words: wider, so on a narrow stage the rows wrap and centre. */
function Labelled({ lang }: { lang: Lang }) {
  const [page, setPage] = useState(6);
  return <Pager lang={lang} page={page} pageCount={20} onPage={setPage} />;
}

function Sizes({ lang }: { lang: Lang }) {
  return (
    <div className="demo-col demo-pagination-sizes">
      {SIZES.map((size) => (
        <Pager key={size} lang={lang} page={2} pageCount={5} size={size} iconOnly />
      ))}
    </div>
  );
}

/** "1–20 of 143" beside Previous and Next, for a list that is read in order. */
function Range({ lang }: { lang: Lang }) {
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const pageCount = Math.ceil(TOTAL / pageSize);
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, TOTAL);
  return (
    <div className="demo-pagination-bar">
      <span className="demo-pagination-range">{TEXT[lang].range(from, to, TOTAL)}</span>
      <Pager
        lang={lang}
        page={page}
        pageCount={pageCount}
        onPage={setPage}
        size="sm"
        iconOnly
        stepsOnly
      />
    </div>
  );
}

/** A table's footer: the range, the rows per page, and the pages, as in a list table. */
function PageSize({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [pageSize, setPageSize] = useState(20);
  const [page, setPage] = useState(1);
  const pageCount = Math.ceil(TOTAL / pageSize);
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, TOTAL);
  return (
    <div className="demo-pagination-bar">
      <span className="demo-pagination-range">{t.range(from, to, TOTAL)}</span>
      <div className="demo-pagination-rows">
        <span aria-hidden="true">{t.rows}</span>
        <Select.Root
          size="sm"
          value={String(pageSize)}
          onValueChange={(value) => {
            if (value === null) return;
            setPageSize(Number(value));
            setPage(1);
          }}
        >
          <Select.Trigger aria-label={t.rows} className="demo-pagination-size" />
          <Select.Popup>
            {PAGE_SIZES.map((size) => (
              <Select.Item key={size} value={String(size)}>
                {size}
              </Select.Item>
            ))}
          </Select.Popup>
        </Select.Root>
      </div>
      <Pager lang={lang} page={page} pageCount={pageCount} onPage={setPage} size="sm" iconOnly />
    </div>
  );
}

/** The Pager above as code: the pages from paginationRange, as buttons that set the page. */
const pagerCode = (
  lang: Lang,
  attrs: string,
  iconOnly: boolean,
  steps = true,
  range = "{ page, pageCount }",
): string[] => {
  const t = TEXT[lang];
  const step = (part: "Previous" | "Next", label: string, disabled: string, to: string) => [
    "    <Pagination.Item>",
    `      <Pagination.${part}`,
    '        render={<button type="button" />}',
    `        label="${label}"`,
    ...(iconOnly ? ["        iconOnly"] : []),
    `        disabled={${disabled}}`,
    `        onClick={() => setPage(${to})}`,
    "      />",
    "    </Pagination.Item>",
  ];
  return [
    `<Pagination.Root aria-label="${t.label}"${attrs}>`,
    "  <Pagination.List>",
    ...step("Previous", t.previous, "page <= 1", "page - 1"),
    ...(steps
      ? [
          `    {paginationRange(${range}).map((item, i) =>`,
          '      item === "ellipsis" ? (',
          `        <Pagination.Item key={\`ellipsis-\${i}\`}>`,
          "          <Pagination.Ellipsis />",
          "        </Pagination.Item>",
          "      ) : (",
          "        <Pagination.Item key={item}>",
          "          <Pagination.Link",
          '            render={<button type="button" />}',
          "            current={item === page}",
          "            onClick={() => setPage(item)}",
          "          >",
          "            {item}",
          "          </Pagination.Link>",
          "        </Pagination.Item>",
          "      ),",
          "    )}",
        ]
      : []),
    ...step("Next", t.next, "page >= pageCount", "page + 1"),
    "  </Pagination.List>",
    "</Pagination.Root>",
  ];
};

const imports = (setup: TokenSetup, select = false): string[] => [
  'import { useState } from "react";',
  `import { Pagination, paginationRange } from "${importPath(setup, "pagination")}";`,
  ...(select ? [`import { Select } from "${importPath(setup, "select")}";`] : []),
];

const rangeLine = (lang: Lang) =>
  lang === "id" ? "<span>{from}–{to} dari {total}</span>" : "<span>{from}–{to} of {total}</span>";

export const paginationDefinition = defineComponent({
  item: "pagination",
  imports: ["Pagination", "paginationRange"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "paginationRange memberi halaman yang ditampilkan: kedua ujung, tetangga halaman ini, dan elipsis di antaranya. Halaman ini adalah kunci tint aksen. Tanpa sibling dan dengan Sebelumnya serta Berikutnya hanya chevron, barisnya tujuh item dan muat satu baris di ponsel.",
        en: "paginationRange gives the pages to show: both ends, this page's neighbors, and ellipses between them. This page is the accent-tint key. With no siblings and chevron-only Previous and Next, the row is seven items and fits one line on a phone.",
      },
      uses: ["Pagination", "paginationRange"],
      demo: (lang) => <Default lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "Pages",
          imports(setup),
          pagerCode(lang, "", true, true, "{ page, pageCount, siblings: 0 }"),
          ["  const [page, setPage] = useState(6);", "  const pageCount = 20;"],
        ),
      ],
    },
    {
      id: "labelled",
      title: { id: "Berlabel", en: "Labelled" },
      description: {
        id: "Sebelumnya dan Berikutnya dengan katanya, bila ada ruang. Pada ruang sempit, baris halaman membungkus dan tetap di tengah.",
        en: "Previous and Next with their words, when there is room. On a narrow stage the pages wrap and stay centered.",
      },
      uses: ["Pagination", "paginationRange"],
      demo: (lang) => <Labelled lang={lang} />,
      code: (setup, lang) => [
        exampleFile("LabelledPages", imports(setup), pagerCode(lang, "", false), [
          "  const [page, setPage] = useState(6);",
          "  const pageCount = 20;",
        ]),
      ],
    },
    {
      id: "sizes",
      title: { id: "Ukuran", en: "Sizes" },
      description: {
        id: "sm, md, dan lg setinggi Button: 32, 40, dan 48px. Dengan iconOnly, Sebelumnya dan Berikutnya hanya chevron, dinamai oleh label.",
        en: "sm, md, and lg are as tall as Button: 32, 40, and 48px. With iconOnly, Previous and Next are chevrons alone, named by their label.",
      },
      uses: ["Pagination", "paginationRange"],
      demo: (lang) => <Sizes lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "PageSizes",
          imports(setup),
          SIZES.flatMap((size) => pagerCode(lang, ` size="${size}"`, true)),
          ["  const [page, setPage] = useState(2);", "  const pageCount = 5;"],
        ),
      ],
    },
    {
      id: "range",
      title: { id: "Rentang", en: "Range" },
      description: {
        id: "Teks rentang seperti “1–20 dari 143” di luar nav, dengan Sebelumnya dan Berikutnya saja, untuk daftar yang dibaca berurutan.",
        en: "Range text such as “1–20 of 143” outside the nav, with only Previous and Next, for a list read in order.",
      },
      uses: ["Pagination"],
      demo: (lang) => <Range lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "ResultRange",
          [
            'import { useState } from "react";',
            `import { Pagination } from "${importPath(setup, "pagination")}";`,
          ],
          [
            '<div className="list-footer">',
            `  ${rangeLine(lang)}`,
            ...pagerCode(lang, ' size="sm"', true, false).map((line) => `  ${line}`),
            "</div>",
          ],
          [
            "  const [page, setPage] = useState(1);",
            "  const total = 143;",
            "  const pageSize = 20;",
            "  const pageCount = Math.ceil(total / pageSize);",
            "  const from = (page - 1) * pageSize + 1;",
            "  const to = Math.min(page * pageSize, total);",
          ],
        ),
      ],
    },
    {
      id: "page-size",
      title: { id: "Baris per halaman", en: "Rows per page" },
      description: {
        id: "Kaki tabel: rentang, Select untuk jumlah baris per halaman, dan halamannya. Mengganti jumlah baris kembali ke halaman 1.",
        en: "A table's footer: the range, a Select for the rows per page, and the pages. Changing the rows goes back to page 1.",
      },
      uses: ["Pagination", "paginationRange", "Select"],
      demo: (lang) => <PageSize lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "TableFooter",
            imports(setup, true),
            [
              '<div className="table-footer">',
              `  ${rangeLine(lang)}`,
              `  <span aria-hidden="true">${t.rows}</span>`,
              "  <Select.Root",
              '    size="sm"',
              "    value={String(pageSize)}",
              "    onValueChange={(value) => {",
              "      if (value === null) return;",
              "      setPageSize(Number(value));",
              "      setPage(1);",
              "    }}",
              "  >",
              `    <Select.Trigger aria-label="${t.rows}" />`,
              "    <Select.Popup>",
              "      {[10, 20, 50, 100].map((size) => (",
              "        <Select.Item key={size} value={String(size)}>",
              "          {size}",
              "        </Select.Item>",
              "      ))}",
              "    </Select.Popup>",
              "  </Select.Root>",
              ...pagerCode(lang, ' size="sm"', true).map((line) => `  ${line}`),
              "</div>",
            ],
            [
              "  const [pageSize, setPageSize] = useState(20);",
              "  const [page, setPage] = useState(1);",
              "  const total = 143;",
              "  const pageCount = Math.ceil(total / pageSize);",
              "  const from = (page - 1) * pageSize + 1;",
              "  const to = Math.min(page * pageSize, total);",
            ],
          ),
        ];
      },
    },
  ],
  anatomy: {
    specimen: (lang) => {
      const t = TEXT[lang];
      return (
        <Pagination.Root aria-label={t.label}>
          <Pagination.List>
            <Pagination.Item>
              <Pagination.Previous href="#1" label={t.previous} iconOnly />
            </Pagination.Item>
            <Pagination.Item>
              <Pagination.Link href="#1">1</Pagination.Link>
            </Pagination.Item>
            <Pagination.Item>
              <Pagination.Link href="#2" current>
                2
              </Pagination.Link>
            </Pagination.Item>
            <Pagination.Item>
              <Pagination.Ellipsis />
            </Pagination.Item>
            <Pagination.Item>
              <Pagination.Link href="#9">9</Pagination.Link>
            </Pagination.Item>
            <Pagination.Item>
              <Pagination.Next href="#3" label={t.next} iconOnly />
            </Pagination.Item>
          </Pagination.List>
        </Pagination.Root>
      );
    },
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-pagination",
      note: {
        id: "Landmark nav bernama “Pagination”, dengan highlight Glide di belakang halaman yang ditunjuk pointer. size-nya berlaku untuk semua bagian.",
        en: "A nav landmark named “Pagination”, with Glide's highlight behind the page under the pointer. Its size applies to every part.",
      },
    },
    {
      name: "List",
      selector: ".ow-pagination__list",
      note: {
        id: "Satu baris item berjarak 4px yang membungkus bila ruangnya habis.",
        en: "One row of items, 4px apart, that wraps when it runs out of room.",
      },
    },
    {
      name: "Previous",
      selector: ".ow-pagination__previous",
      note: {
        id: "Ghost Button dengan chevron dan labelnya, atau chevron saja dalam persegi. Dinonaktifkan di halaman pertama.",
        en: "Button's ghost with a chevron and its label, or the chevron alone in a square. Disabled on the first page.",
      },
      tokens: {
        "--ow-fg": "--_ink",
        "--ow-pressed-bg": "--_pressed-bg",
        "--ow-focus": "--_focus",
      },
    },
    {
      name: "Link",
      selector: ".ow-pagination__link[aria-current]",
      note: {
        id: 'Satu halaman: ghost Button selebar minimal tingginya. Halaman ini adalah kunci tint aksen Toggle Group, dengan aria-current="page".',
        en: "One page: Button's ghost, at least as wide as it is tall. This page is Toggle Group's accent-tint key, with aria-current=\"page\".",
      },
      tokens: {
        "--ow-accent": "--_bg",
        "--ow-raised-bg": "--_bg",
        "--ow-radius": "--_radius",
      },
    },
    {
      name: "Ellipsis",
      selector: ".ow-pagination__ellipsis",
      note: {
        id: "Halaman yang dilewati: titik tiga dalam kotak seukuran halaman, warna muted. Tersembunyi dari pembaca layar.",
        en: "Pages left out: three dots in a page-sized box, in the muted color. Hidden from screen readers.",
      },
    },
    {
      name: "Next",
      selector: ".ow-pagination__next",
      note: {
        id: "Seperti Previous, chevron-nya di akhir. Dinonaktifkan di halaman terakhir.",
        en: "As Previous, with the chevron at the end. Disabled on the last page.",
      },
    },
  ],
});

export default function PaginationPage(props: ExamplePageProps) {
  return <ComponentPage definition={paginationDefinition} {...props} />;
}
