"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import type { Route } from "next";
import dynamic from "next/dynamic";
import Link from "next/link";
import { GlideHighlight, useGlide } from "owsem-ui/core";
import { type PointerEvent, useRef, useState } from "react";
import type { ComponentName } from "@/lib/catalog";
import type { Lang } from "@/lib/i18n";

const ComponentPreview = dynamic(
  () => import("../component-previews").then((module) => module.ComponentPreview),
  { ssr: false },
);

interface Entry {
  name: ComponentName;
  title: string;
}

const CARD = { width: 288, height: 184 };
const CHASE = { stiffness: 260, damping: 26, mass: 0.6 };

/**
 * The whole catalog as one paragraph under a Glide highlight. The lit component itself chases the
 * pointer, leaning into the turn. For the eye only; the names are plain links.
 */
export function NameWall({
  entries,
  lang,
  label,
  soon,
}: {
  entries: Entry[];
  lang: Lang;
  label: string;
  soon: string;
}) {
  const wall = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState<ComponentName | null>(null);
  const reduced = useReducedMotion();
  const glide = useGlide<HTMLUListElement>({
    axis: "xy",
    onChange: (item) => setLit((item?.dataset.name as ComponentName | undefined) ?? null),
  });
  const x = useSpring(0, CHASE);
  const y = useSpring(0, CHASE);
  const lean = useSpring(useTransform(useVelocity(x), [-1500, 1500], [-10, 10]), {
    stiffness: 200,
    damping: 20,
  });

  const chase = (clientX: number, clientY: number, jump: boolean) => {
    const box = wall.current?.getBoundingClientRect();
    if (!box) return;
    // Beside the pointer, on the side with room, and under it so the lit name stays readable.
    const left = clientX - box.left;
    const toX = left + CARD.width + 36 > box.width ? left - CARD.width - 24 : left + 24;
    const toY = clientY - box.top + 34;
    if (jump || reduced) {
      x.jump(toX);
      y.jump(toY);
    } else {
      x.set(toX);
      y.set(toY);
    }
  };

  return (
    <div
      ref={wall}
      className="lp-wall"
      data-lit={lit ? "" : undefined}
      onPointerMove={(event: PointerEvent) => chase(event.clientX, event.clientY, !lit)}
    >
      <ul ref={glide.ref} className="lp-names" aria-label={label}>
        {entries.map((entry) => (
          <li key={entry.name}>
            <Link
              href={`/${lang}/${entry.name}` as Route}
              prefetch={false}
              data-glide-item=""
              data-name={entry.name}
              onFocus={(event) => {
                const box = event.currentTarget.getBoundingClientRect();
                chase(box.left, box.bottom - 24, !lit);
                glide.setActive(event.currentTarget);
              }}
              onBlur={() => glide.setActive(null)}
            >
              {entry.title}
            </Link>
          </li>
        ))}
        <li role="presentation">
          <GlideHighlight glide={glide} />
        </li>
      </ul>
      <motion.div className="lp-chaser" style={{ x, y, rotate: lean }} aria-hidden="true">
        <AnimatePresence>
          {lit ? (
            <motion.div
              key={lit}
              className="lp-chaser-card"
              initial={{ opacity: 0, scale: 0.86 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.12 } }}
              transition={{ type: "spring", stiffness: 480, damping: 30 }}
            >
              <ComponentPreview name={lit} lang={lang} soon={soon} />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
