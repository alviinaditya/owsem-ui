"use client";

import { Avatar, Button, Skeleton } from "owsem-ui/base";
import { useState } from "react";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile, importPath } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";

const TEXT = {
  id: {
    profile: "Profil",
    loading: "Memuat profil…",
    loaded: "Profil dimuat.",
    finish: "Selesai memuat",
    again: "Muat ulang",
    name: "Sari Wulandari",
    role: "Desainer produk, Bandung",
  },
  en: {
    profile: "Profile",
    loading: "Loading the profile…",
    loaded: "Profile loaded.",
    finish: "Finish loading",
    again: "Load again",
    name: "Sari Wulandari",
    role: "Product designer, Bandung",
  },
} satisfies Record<Lang, Record<string, string>>;

/** Each variant on its own, centered in the same box over its name, as a specimen sheet. */
const SHAPES = [
  { name: "rect", shape: <Skeleton width={96} height={56} /> },
  { name: "circle", shape: <Skeleton variant="circle" width={56} /> },
  { name: "text", shape: <Skeleton variant="text" lines={3} width={120} /> },
];

function Shapes() {
  return (
    <div className="demo-skeleton-shapes">
      {SHAPES.map(({ name, shape }) => (
        <figure key={name} className="demo-skeleton-shape">
          <div className="demo-skeleton-specimen">{shape}</div>
          <figcaption>{name}</figcaption>
        </figure>
      ))}
    </div>
  );
}

function Text() {
  return (
    <div className="demo-skeleton-text">
      <Skeleton variant="text" width="55%" style={{ fontSize: "1.5rem" }} />
      <Skeleton variant="text" lines={3} />
    </div>
  );
}

function Card() {
  return (
    <div className="demo-skeleton-card">
      <div className="demo-skeleton-head">
        <Skeleton variant="circle" />
        <Skeleton variant="text" lines={2} className="demo-skeleton-grow" />
      </div>
      <Skeleton height={96} />
      <Skeleton width={112} />
    </div>
  );
}

function Loading({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="demo-skeleton-text">
      <section className="demo-skeleton-head" aria-label={t.profile} aria-busy={!loaded}>
        {loaded ? (
          <>
            <Avatar.Root>
              <Avatar.Fallback>SW</Avatar.Fallback>
            </Avatar.Root>
            <div className="demo-skeleton-grow">
              <div>{t.name}</div>
              <div className="demo-skeleton-muted">{t.role}</div>
            </div>
          </>
        ) : (
          // Each line sits in the same wrapper as the text it stands for, so it is exactly as tall:
          // the region keeps its height when the content arrives.
          <>
            <Skeleton variant="circle" />
            <div className="demo-skeleton-grow">
              <Skeleton variant="text" width="45%" />
              <div className="demo-skeleton-muted">
                <Skeleton variant="text" width="70%" />
              </div>
            </div>
          </>
        )}
      </section>
      <p role="status" className="demo-skeleton-muted">
        {loaded ? t.loaded : t.loading}
      </p>
      <div>
        <Button size="sm" variant="secondary" onClick={() => setLoaded(!loaded)}>
          {loaded ? t.again : t.finish}
        </Button>
      </div>
    </div>
  );
}

export const skeletonDefinition = defineComponent({
  item: "skeleton",
  imports: ["Skeleton"],
  examples: [
    {
      id: "shapes",
      title: { id: "Bentuk", en: "Shapes" },
      description: {
        id: "rect (default) bersudut tema, circle untuk avatar, dan text berupa tumpukan baris; ukurannya lewat width dan height.",
        en: "rect (the default) with the theme's corners, circle for an avatar, and text as a stack of lines; width and height size them.",
      },
      uses: ["Skeleton"],
      demo: () => <Shapes />,
      code: (setup) => [
        exampleFile(
          "Shapes",
          [`import { Skeleton } from "${importPath(setup, "skeleton")}";`],
          [
            "<Skeleton width={96} height={56} />",
            '<Skeleton variant="circle" width={56} />',
            '<Skeleton variant="text" lines={3} width={120} />',
          ],
        ),
      ],
    },
    {
      id: "text",
      title: { id: "Teks", en: "Text" },
      description: {
        id: "Tiap baris setinggi satu baris teks di sekitarnya, jadi teks asli menggantikannya tanpa lompatan. Baris terakhir dari beberapa baris lebih pendek.",
        en: "Each line is one line of the text around it tall, so the real text replaces it without a jump. The last of several lines is shorter.",
      },
      uses: ["Skeleton"],
      demo: () => <Text />,
      code: (setup) => [
        exampleFile(
          "ArticleLoading",
          [`import { Skeleton } from "${importPath(setup, "skeleton")}";`],
          [
            '<Skeleton variant="text" width="55%" style={{ fontSize: "1.5rem" }} />',
            '<Skeleton variant="text" lines={3} />',
          ],
        ),
      ],
    },
    {
      id: "card",
      title: { id: "Kartu", en: "Card" },
      description: {
        id: "Susun bentuk-bentuknya mengikuti konten asli: avatar dan dua baris, gambar, lalu tombol.",
        en: "Compose the shapes after the real content: an avatar and two lines, a picture, then a button.",
      },
      uses: ["Skeleton"],
      demo: () => <Card />,
      code: (setup) => [
        exampleFile(
          "PostLoading",
          [`import { Skeleton } from "${importPath(setup, "skeleton")}";`],
          [
            '<div className="card">',
            '  <div className="row">',
            '    <Skeleton variant="circle" />',
            '    <Skeleton variant="text" lines={2} style={{ flex: 1 }} />',
            "  </div>",
            "  <Skeleton height={96} />",
            "  <Skeleton width={112} />",
            "</div>",
          ],
        ),
      ],
    },
    {
      id: "loading",
      title: { id: "Area yang memuat", en: "Loading region" },
      description: {
        id: "Skeleton disembunyikan dari screen reader: tandai areanya dengan aria-busy dan sampaikan statusnya dalam teks.",
        en: "Skeleton is hidden from screen readers: mark the region with aria-busy and say the status in a text.",
      },
      uses: ["Skeleton", "Avatar", "Button"],
      demo: (lang) => <Loading lang={lang} />,
      code: (setup, lang) => [
        exampleFile(
          "ProfileLoading",
          [
            'import { useState } from "react";',
            `import { Avatar } from "${importPath(setup, "avatar")}";`,
            `import { Button } from "${importPath(setup, "button")}";`,
            `import { Skeleton } from "${importPath(setup, "skeleton")}";`,
          ],
          [
            `<section className="row" aria-label="${TEXT[lang].profile}" aria-busy={!loaded}>`,
            "  {loaded ? (",
            "    <>",
            "      <Avatar.Root>",
            "        <Avatar.Fallback>SW</Avatar.Fallback>",
            "      </Avatar.Root>",
            '      <div className="grow">',
            `        <div>${TEXT[lang].name}</div>`,
            `        <div className="muted">${TEXT[lang].role}</div>`,
            "      </div>",
            "    </>",
            "  ) : (",
            "    <>",
            '      <Skeleton variant="circle" />',
            "      {/* Each line in the wrapper of the text it stands for: the same height. */}",
            '      <div className="grow">',
            '        <Skeleton variant="text" width="45%" />',
            '        <div className="muted">',
            '          <Skeleton variant="text" width="70%" />',
            "        </div>",
            "      </div>",
            "    </>",
            "  )}",
            "</section>",
            `<p role="status">{loaded ? "${TEXT[lang].loaded}" : "${TEXT[lang].loading}"}</p>`,
            `<Button onClick={() => setLoaded(!loaded)}>{loaded ? "${TEXT[lang].again}" : "${TEXT[lang].finish}"}</Button>`,
          ],
          ["  const [loaded, setLoaded] = useState(false);"],
        ),
      ],
    },
  ],
  anatomy: {
    // Inspect finds the parts inside the first root, so the specimen is a text Skeleton: the Root
    // with its Lines.
    specimen: () => <Skeleton variant="text" lines={3} width={200} />,
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-skeleton",
      note: {
        id: "Span tersembunyi dari screen reader. Sebagai rect atau circle ia sendiri bentuknya: tint 8% dari warna teks tanpa tepi, berdenyut dengan opacity. Sebagai text ia tumpukan Line.",
        en: "A span hidden from screen readers. As rect or circle it is the shape itself: an 8% tint of the text color with no edge, pulsing with opacity. As text it is a stack of Lines.",
      },
      tokens: {
        "--ow-fg": "--_tint",
        "--ow-radius": "--_radius",
      },
    },
    {
      name: "Line",
      selector: ".ow-skeleton__line",
      note: {
        id: "Satu baris teks: batang 0,8em di tengah tinggi satu baris, bersudut separuh radius. Baris terakhir dari beberapa baris selebar 60%.",
        en: "One line of text: a 0.8em bar centered in one line's height, with half the radius. The last of several lines is 60% wide.",
      },
      tokens: {
        "--ow-fg": "--_tint",
        "--ow-radius": "--_radius",
      },
    },
  ],
});

export default function SkeletonPage(props: ExamplePageProps) {
  return <ComponentPage definition={skeletonDefinition} {...props} />;
}
