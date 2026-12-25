"use client";

import {
  type MotionValue,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from "motion/react";
import type { Route } from "next";
import dynamic from "next/dynamic";
import Link from "next/link";
import { type PointerEvent, useEffect, useRef, useState } from "react";
import type { ComponentName } from "@/lib/catalog";
import type { Lang } from "@/lib/i18n";
import { GLASSES } from "../logo";

const ComponentPreview = dynamic(
  () => import("../component-previews").then((module) => module.ComponentPreview),
  { ssr: false },
);

// No component with a popup: it places itself by the box on screen, which differs under the lens. The
// most colorful sit in the middle, where the shades rest.
const ROWS: ComponentName[][] = [
  ["otp-field", "tabs", "card", "meter", "color-picker", "toggle-group", "avatar"],
  ["checkbox-group", "button", "slider", "number-ticker", "switch", "progress", "badge"],
  ["search-input", "number-field", "radio-group", "alert", "password-input", "field", "toolbar"],
];

/** The two lenses, and what holds them: the temples and the bar. */
const LENSES = GLASSES.slice(0, 2);
const FRAME = GLASSES.slice(2);

/** A tile and the gap after it. Seven outspan the column by more than one, so a row loops by wrapping
 * each tile and draws none of them twice. */
const STEP = 264;
/** How each row answers a scroll, and how closely it follows a drag. */
const SCROLL = [0.55, -0.4, 0.7];
const DRAG = [1, 0.86, 1.14];
const COAST = { stiffness: 55, damping: 18, mass: 1 };
const LENS = { stiffness: 210, damping: 24, mass: 0.7 };

interface Drift {
  scroll: MotionValue<number>;
  drag: MotionValue<number>;
}

function Tile({
  row,
  index,
  count,
  drift,
  children,
}: {
  row: number;
  index: number;
  count: number;
  drift: Drift;
  children: React.ReactNode;
}) {
  const x = useTransform([drift.scroll, drift.drag], ([scroll = 0, drag = 0]: number[]) =>
    wrap(
      -STEP,
      STEP * (count - 1),
      index * STEP + scroll * (SCROLL[row] ?? 1) + drag * (DRAG[row] ?? 1),
    ),
  );
  return (
    <motion.div className="lp-scope-tile" style={{ x }}>
      {children}
    </motion.div>
  );
}

function Rows({
  drift,
  render,
}: {
  drift: Drift;
  render: (name: ComponentName) => React.ReactNode;
}) {
  return ROWS.map((names, row) => (
    <div key={names[0]} className="lp-scope-row">
      {names.map((name, index) => (
        <Tile key={name} row={row} index={index} count={names.length} drift={drift}>
          {render(name)}
        </Tile>
      ))}
    </div>
  ));
}

/**
 * The slogan as a thing to use: a wall of real components, calm and colorless, and a pair of shades
 * that follows the pointer and shows them owsem. Both layers are the same components; only their
 * tokens differ. The wall has no motor: a scroll, a drag, or a throw moves it, and it coasts to a
 * stop.
 */
export function Scope({
  titles,
  lang,
  soon,
  hint,
}: {
  titles: Partial<Record<ComponentName, string>>;
  lang: Lang;
  soon: string;
  hint: string;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [lit, setLit] = useState<ComponentName | null>(null);

  const pushed = useMotionValue(0);
  const pulled = useMotionValue(0);
  const drift: Drift = { scroll: useSpring(pushed, COAST), drag: useSpring(pulled, COAST) };

  const x = useSpring(0, LENS);
  const y = useSpring(0, LENS);
  // It leans into the way it goes, and levels out.
  const lean = useSpring(useTransform(useVelocity(x), [-1800, 1800], [-13, 13]), {
    stiffness: 160,
    damping: 18,
  });
  const backX = useTransform(x, (n) => -n);
  const backY = useTransform(y, (n) => -n);
  const backLean = useTransform(lean, (n) => -n);

  const place = (clientX?: number, clientY?: number, jump = false) => {
    if (!stage.current || !lens.current) return;
    const box = stage.current.getBoundingClientRect();
    const { offsetWidth: w, offsetHeight: h } = lens.current;
    const toX = (clientX === undefined ? box.width / 2 : clientX - box.left) - w / 2;
    const toY = (clientY === undefined ? box.height / 2 : clientY - box.top) - h / 2;
    if (jump || reduced) {
      x.jump(toX);
      y.jump(toY);
    } else {
      x.set(toX);
      y.set(toY);
    }
  };

  // The page's scroll pushes the rows, neighbours in opposite ways.
  const { scrollY } = useScroll();
  useEffect(() => {
    if (reduced) return;
    return scrollY.on("change", (now) => {
      pushed.set(pushed.get() + now - (scrollY.getPrevious() ?? now));
    });
  }, [scrollY, pushed, reduced]);

  // The entrance: once the intro is out of the way, one push, and the shades drop in.
  // biome-ignore lint/correctness/useExhaustiveDependencies: once, on arrival
  useEffect(() => {
    place(undefined, undefined, true);
    const html = document.documentElement;
    const enter = () => {
      if (html.dataset.intro === "play") return false;
      if (!reduced) {
        const rest = y.get();
        y.jump(rest - 320);
        y.set(rest);
        // As far as puts a component in each lens.
        pushed.set(pushed.get() + 1312);
      }
      return true;
    };
    const watch = new MutationObserver(() => {
      if (enter()) watch.disconnect();
    });
    if (!enter()) watch.observe(html, { attributeFilter: ["data-intro"] });
    const onResize = () => place(undefined, undefined, true);
    addEventListener("resize", onResize);
    return () => {
      watch.disconnect();
      removeEventListener("resize", onResize);
    };
  }, []);

  const grip = useRef<{ id: number; x: number; at: number; speed: number; far: number } | null>(
    null,
  );
  const threw = useRef(false);
  const down = (event: PointerEvent) => {
    if (event.button !== 0) return;
    threw.current = false;
    grip.current = { id: event.pointerId, x: event.clientX, at: event.timeStamp, speed: 0, far: 0 };
  };
  const move = (event: PointerEvent) => {
    if (event.pointerType !== "touch") {
      place(event.clientX, event.clientY);
      const tile = (event.target as Element).closest<HTMLElement>("[data-name]");
      setLit((tile?.dataset.name as ComponentName | undefined) ?? null);
    }
    const held = grip.current;
    if (!held || held.id !== event.pointerId) return;
    const by = event.clientX - held.x;
    held.speed = by / Math.max(1, event.timeStamp - held.at);
    held.far += Math.abs(by);
    held.x = event.clientX;
    held.at = event.timeStamp;
    if (held.far > 6 && !threw.current) {
      threw.current = true;
      stage.current?.setPointerCapture(event.pointerId);
    }
    pulled.set(pulled.get() + by);
    if (reduced) drift.drag.jump(pulled.get());
  };
  const up = () => {
    // A throw: what speed is left becomes distance, and the spring spends it.
    if (grip.current && threw.current && !reduced)
      pulled.set(pulled.get() + grip.current.speed * 320);
    grip.current = null;
  };

  const preview = (name: ComponentName) => <ComponentPreview name={name} lang={lang} soon={soon} />;
  return (
    // For the eye and the pointer: every component here is also a link in the list further down.
    <div
      ref={stage}
      className="lp-scope"
      aria-hidden="true"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerLeave={() => {
        if (threw.current && grip.current) return;
        setLit(null);
        place();
      }}
      onClickCapture={(event) => {
        if (threw.current) event.preventDefault();
      }}
    >
      <div className="lp-scope-calm">
        <Rows
          drift={drift}
          render={(name) => (
            <Link
              href={`/${lang}/${name}` as Route}
              prefetch={false}
              tabIndex={-1}
              draggable={false}
              data-name={name}
            >
              {preview(name)}
            </Link>
          )}
        />
      </div>
      <svg className="lp-scope-defs" aria-hidden="true">
        <clipPath id="lp-lens" clipPathUnits="objectBoundingBox">
          {LENSES.map((d) => (
            // The glasses' own box, 43 by 12.4 from 2.5, 17.55, as 0 to 1.
            <path key={d} d={d} transform="scale(0.0232558 0.0806452) translate(-2.5 -17.55)" />
          ))}
        </clipPath>
      </svg>
      <motion.div ref={lens} className="lp-lens" style={{ x, y, rotate: lean }}>
        <svg className="lp-lens-rim" viewBox="2.5 17.55 43 12.4" aria-hidden="true">
          {FRAME.map((d) => (
            <path key={d} d={d} data-solid="" />
          ))}
          <path d="M22.1 23.1Q24 20.7 25.9 23.1" />
        </svg>
        <div className="lp-lens-view">
          <motion.div className="lp-lens-level" style={{ rotate: backLean }}>
            <motion.div className="lp-lens-wall" style={{ x: backX, y: backY }}>
              <Rows drift={drift} render={preview} />
            </motion.div>
          </motion.div>
        </div>
        <svg className="lp-lens-rim" viewBox="2.5 17.55 43 12.4" aria-hidden="true">
          {LENSES.map((d) => (
            <path key={d} d={d} />
          ))}
        </svg>
        <span className="lp-lens-name">{lit ? titles[lit] : hint}</span>
      </motion.div>
    </div>
  );
}
