"use client";

import {
  AnimatePresence,
  type MotionValue,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { Badge, Button, Field, Slider, Switch, ToggleGroup } from "owsem-ui/base";
import { CodeBlock } from "owsem-ui/owsem";
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { Dictionary } from "@/lib/dictionaries";
import { GLASSES } from "../logo";

type Shade = keyof Dictionary["landing"]["shadeNames"];

// An accent, and the text on it, for light and for dark: at least 4.5:1 both on the page and under
// its own text. Blue is the library's default, so choosing it sets nothing.
const SHADES: Record<Shade, { accent: [string, string]; on: [string, string] }> = {
  blue: { accent: ["#2563eb", "#2f6fe8"], on: ["#ffffff", "#ffffff"] },
  orange: { accent: ["#c2410c", "#ff7a3d"], on: ["#ffffff", "#1c0a02"] },
  green: { accent: ["#15803d", "#4ad080"], on: ["#ffffff", "#04140a"] },
  pink: { accent: ["#be185d", "#ff7ab0"], on: ["#ffffff", "#1f0411"] },
  gold: { accent: ["#8a5a00", "#f2c14e"], on: ["#ffffff", "#1a1200"] },
  ink: { accent: ["#18181b", "#ededef"], on: ["#ffffff", "#18181b"] },
};
const NAMES = Object.keys(SHADES) as Shade[];
const RADIUS = 16;
const pair = ([light, dark]: [string, string]) => `light-dark(${light}, ${dark})`;

/**
 * The tokens, set where an app sets them: on <html>, so the header, the hero, and the popups
 * portaled to <body> all follow. Leaving the page takes them off again.
 */
function useTokens(shade: Shade, radius: number): void {
  // Before paint, so a view transition's new picture already has them.
  useLayoutEffect(() => {
    const { style, dataset } = document.documentElement;
    const { accent, on } = SHADES[shade];
    const tokens: Record<string, string | null> = {
      "--ow-accent": shade === "blue" ? null : pair(accent),
      "--ow-on-accent": shade === "blue" ? null : pair(on),
      "--ow-focus": shade === "blue" ? null : pair(accent),
      "--ow-radius": radius === RADIUS ? null : `${radius}px`,
    };
    for (const [name, value] of Object.entries(tokens)) style.setProperty(name, value);
    dataset.shade = shade;
    return () => {
      for (const name of Object.keys(tokens)) style.removeProperty(name);
      delete dataset.shade;
    };
  }, [shade, radius]);
}

/** Runs `change`, then lets the new page spread out of `from` over the old one. */
function spread(from: Element | null, change: () => void): void {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!from || still || !document.startViewTransition) {
    change();
    return;
  }
  const html = document.documentElement;
  const box = from.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  html.dataset.spread = "";
  const transition = document.startViewTransition(() => flushSync(change));
  transition.ready
    .then(() =>
      html.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
        {
          duration: 620,
          easing: "cubic-bezier(0.4, 0, 0.2, 1)",
          pseudoElement: "::view-transition-new(root)",
        },
      ),
    )
    // Another pick cut this one short.
    .catch(() => {});
  transition.finished.finally(() => delete html.dataset.spread);
}

/** The mascot trying on pairs: the old one is flicked off, the new one drops onto its nose. */
function Model({ shade }: { shade: Shade }) {
  return (
    <svg className="lp-model" data-shade={shade} viewBox="0 0 48 48" aria-hidden="true">
      <motion.g
        key={shade}
        style={{ transformOrigin: "24px 42px", transformBox: "view-box" }}
        initial={false}
        animate={{ scaleY: [1, 1, 0.93, 1.03, 1], scaleX: [1, 1, 1.05, 0.98, 1] }}
        transition={{ duration: 0.6, times: [0, 0.35, 0.55, 0.78, 1] }}
      >
        <path
          className="lp-model-body"
          d="M24 6.5C34.5 6.5 42 14.5 42 25C42 35.5 35.5 42 24 42C12.5 42 6 35.5 6 25C6 14.5 13.5 6.5 24 6.5Z"
        />
        {[17.4, 30.6].map((cx) => (
          <g key={cx}>
            <circle className="lp-model-eye" cx={cx} cy="23.2" r="3.4" />
            <circle className="lp-model-pupil" cx={cx} cy="22.6" r="1.8" />
          </g>
        ))}
        <path
          className="lp-model-mouth"
          d="M21.14 32.14C23.05 33.71 24.95 33.71 26.86 32.14C27.22 31.85 27.76 31.9 28.06 32.26C28.35 32.62 28.3 33.16 27.94 33.46C25.31 35.62 22.69 35.62 20.06 33.46C19.7 33.16 19.65 32.62 19.94 32.26C20.24 31.9 20.78 31.85 21.14 32.14Z"
        />
      </motion.g>
      <AnimatePresence initial={false}>
        <motion.g
          key={shade}
          // Its own color, not the token, so the pair on its way out keeps the old one.
          style={{ color: pair(SHADES[shade].accent) }}
          initial={{ y: -34, rotate: -16, opacity: 0 }}
          animate={{
            y: 0,
            rotate: 0,
            opacity: 1,
            transition: { type: "spring", stiffness: 420, damping: 22, delay: 0.1 },
          }}
          exit={{
            x: 30,
            y: -22,
            rotate: 70,
            opacity: 0,
            transition: { duration: 0.36, ease: [0.2, 0.7, 0.4, 1] },
          }}
        >
          {GLASSES.map((d) => (
            <path key={d} d={d} fill="currentColor" />
          ))}
          <path
            d="M22.1 23.1Q24 20.7 25.9 23.1"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </motion.g>
      </AnimatePresence>
    </svg>
  );
}

interface Loose {
  x: number;
  y: number;
  rotate: number;
  /** Its own look, before it takes the page's: an accent that carries white text, and corners. */
  accent: string;
  radius: number;
  /** When it sets off, as a share of the scene. */
  at: number;
}

/** A part of the panel that arrives from elsewhere, in somebody else's colors. */
function Piece({
  loose,
  progress,
  className,
  children,
}: {
  loose: Loose;
  progress: MotionValue<number>;
  className?: string;
  children: ReactNode;
}) {
  const away = useTransform(progress, [loose.at, loose.at + 0.55], [1, 0], {
    ease: (t) => 1 - (1 - t) ** 3,
  });
  return (
    <motion.div
      className={`lp-piece ${className ?? ""}`}
      style={
        {
          "--away": away,
          "--own-accent": loose.accent,
          "--own-radius": `${loose.radius}px`,
          x: useTransform(away, (n) => n * loose.x),
          y: useTransform(away, (n) => n * loose.y),
          rotate: useTransform(away, (n) => n * loose.rotate),
        } as Record<string, unknown>
      }
    >
      {children}
    </motion.div>
  );
}

// Toggle Group and Code Block place their highlight by the boxes on screen, so the parts that hold
// one slide in level; the others tumble.
const LOOSE = {
  pick: { x: -170, y: 70, rotate: 0, accent: "#c2410c", radius: 0, at: 0.05 },
  head: { x: 150, y: -34, rotate: 5, accent: "#be185d", radius: 0, at: 0 },
  field: { x: 210, y: -10, rotate: 11, accent: "#15803d", radius: 0, at: 0.12 },
  roles: { x: -130, y: 40, rotate: 0, accent: "#c2410c", radius: 26, at: 0.2 },
  notify: { x: -90, y: 150, rotate: 18, accent: "#15803d", radius: 0, at: 0.28 },
  send: { x: 130, y: 60, rotate: -22, accent: "#be185d", radius: 0, at: 0.36 },
  css: { x: 170, y: 190, rotate: 0, accent: "#8a5a00", radius: 2, at: 0.42 },
} satisfies Record<string, Loose>;

/**
 * 0 while the parts lie about, 1 once they are one panel, and the scroll in between. Where the scene
 * is pinned (landing.css) it plays through the pin, else as the section comes up. It is 1 on the
 * server and under reduced motion.
 */
function useAssembly(ref: React.RefObject<HTMLElement | null>): MotionValue<number> {
  const progress = useMotionValue(1);
  const reduced = useReducedMotion();
  const pinned = useScroll({ target: ref, offset: ["start 0.6", "end end"] }).scrollYProgress;
  const passing = useScroll({ target: ref, offset: ["start 0.9", "start 0.1"] }).scrollYProgress;
  useEffect(() => {
    if (reduced) {
      progress.set(1);
      return;
    }
    const pin = matchMedia("(min-width: 900px) and (min-height: 760px)");
    const sync = () => progress.set((pin.matches ? pinned : passing).get());
    const stop = [pinned.on("change", sync), passing.on("change", sync)];
    sync();
    pin.addEventListener("change", sync);
    return () => {
      for (const off of stop) off();
      pin.removeEventListener("change", sync);
    };
  }, [progress, pinned, passing, reduced]);
  return progress;
}

export function Shades({
  t,
  common,
  children,
}: {
  t: Dictionary["landing"];
  common: Dictionary["common"];
  /** The heading, pinned along with the panel. */
  children: ReactNode;
}) {
  const [shade, setShade] = useState<Shade>("blue");
  const [radius, setRadius] = useState(RADIUS);
  const scene = useRef<HTMLElement>(null);
  const model = useRef<HTMLDivElement>(null);
  const progress = useAssembly(scene);
  // The surfaces under the parts show up last, when there is something to hold.
  const surface = useTransform(progress, [0.55, 0.95], [0, 1]);
  useTokens(shade, radius);
  const { accent, on } = SHADES[shade];
  const css = `:root {\n  --ow-accent: ${pair(accent)};\n  --ow-on-accent: ${pair(on)};\n  --ow-radius: ${radius}px;\n}`;
  return (
    <section ref={scene} className="lp-scene">
      <div className="lp-scene-pin">
        {children}
        <div className="lp-shades">
          <div className="lp-shades-pick">
            <motion.div className="lp-surface" data-well="" style={{ opacity: surface }} />
            <div ref={model}>
              <Model shade={shade} />
            </div>
            <Piece loose={LOOSE.pick} progress={progress} className="lp-pickers">
              <ToggleGroup.Root
                aria-label={t.shades}
                value={[shade]}
                onValueChange={([next]) => {
                  if (next) spread(model.current, () => setShade(next as Shade));
                }}
              >
                {NAMES.map((name) => (
                  <ToggleGroup.Item key={name} value={name} aria-label={t.shadeNames[name]}>
                    <span
                      className="lp-swatch"
                      style={{ backgroundColor: pair(SHADES[name].accent) }}
                      aria-hidden="true"
                    />
                  </ToggleGroup.Item>
                ))}
              </ToggleGroup.Root>
              <Slider.Root
                className="lp-corners"
                min={0}
                max={24}
                value={radius}
                onValueChange={(next) => setRadius(next as number)}
              >
                <Slider.Label>{t.corners}</Slider.Label>
                <Slider.Value>{() => `${radius}px`}</Slider.Value>
                <Slider.Control />
              </Slider.Root>
            </Piece>
          </div>
          <div className="lp-shades-result">
            <form className="lp-sample" onSubmit={(event) => event.preventDefault()}>
              <motion.div className="lp-surface" style={{ opacity: surface }} />
              <Piece loose={LOOSE.head} progress={progress} className="lp-sample-head">
                <h3>{t.sampleTitle}</h3>
                <Badge tone="accent">{t.sampleBadge}</Badge>
              </Piece>
              <Piece loose={LOOSE.field} progress={progress}>
                <Field.Root>
                  <Field.Label>{t.sampleEmail}</Field.Label>
                  <Field.Control type="email" placeholder="ana@owsem.dev" />
                </Field.Root>
              </Piece>
              <Piece loose={LOOSE.roles} progress={progress}>
                <ToggleGroup.Root
                  equal
                  aria-label={t.sampleRole}
                  defaultValue={[t.sampleRoles[1] ?? ""]}
                >
                  {t.sampleRoles.map((role) => (
                    <ToggleGroup.Item key={role} value={role}>
                      {role}
                    </ToggleGroup.Item>
                  ))}
                </ToggleGroup.Root>
              </Piece>
              <div className="lp-sample-foot">
                <Piece loose={LOOSE.notify} progress={progress}>
                  <label>
                    <Switch.Root defaultChecked />
                    {t.sampleNotify}
                  </label>
                </Piece>
                <Piece loose={LOOSE.send} progress={progress}>
                  <Button type="submit">{t.sampleSend}</Button>
                </Piece>
              </div>
            </form>
            <Piece loose={LOOSE.css} progress={progress}>
              <CodeBlock.Root className="docs-code lp-css" value="css">
                <CodeBlock.Header>
                  <CodeBlock.List aria-label={t.cssTitle}>
                    <CodeBlock.Tab value="css">{t.cssTitle}</CodeBlock.Tab>
                  </CodeBlock.List>
                  <CodeBlock.Copy labels={common} value={css} />
                </CodeBlock.Header>
                <CodeBlock.Panel value="css">
                  <pre>
                    <code>{css}</code>
                  </pre>
                </CodeBlock.Panel>
              </CodeBlock.Root>
            </Piece>
          </div>
        </div>
      </div>
    </section>
  );
}
