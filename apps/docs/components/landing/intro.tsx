"use client";

import { useEffect, useSyncExternalStore } from "react";
import { INTRO_STORAGE_KEY, introScript } from "@/lib/intro";
import { Icon } from "../icons/icon";

const root = () => document.documentElement;
const subscribe = () => () => {};

function finish(): void {
  delete root().dataset.intro;
}

/** The logo leaves for the header. Its transition's end finishes the intro. */
function fly(): void {
  if (root().dataset.intro !== "play") return;
  const brand = document.querySelector<HTMLElement>(".lp-brand");
  if (!brand) {
    finish();
    return;
  }
  root().dataset.intro = "fly";
  void brand.offsetWidth;
  // What this step starts: the logo's way home, the curtain, and the page rising. A loop elsewhere
  // on the page (a hovered logo) has no end to wait for.
  const steps = document
    .getAnimations()
    .filter((animation) => animation.effect?.getComputedTiming().endTime !== Infinity);
  Promise.allSettled(steps.map((animation) => animation.finished)).then(() => {
    if (root().dataset.intro === "fly") finish();
  });
}

/** Resolves once the logo's own animations have played, whenever they started. */
function performance(): Promise<unknown> {
  const logo = document.querySelector(".lp-brand");
  const parts = logo?.getAnimations({ subtree: true }) ?? [];
  return Promise.allSettled(parts.map((animation) => animation.finished));
}

let run = 0;
function play(): void {
  const mine = ++run;
  performance().then(() => {
    // A beat on the finished logo before it goes.
    setTimeout(() => {
      if (mine === run) fly();
    }, 260);
  });
}

/**
 * The intro's curtain and its timing; the drawing is the header's own logo (intro.css). An inline
 * script starts it before the first paint, once a session and never under reduced motion, so
 * without JavaScript, or arriving from the docs, the page is simply there. A click, a key, the
 * wheel, or a touch skips to the landing.
 */
export function Intro({ skip }: { skip: string }) {
  const server = useSyncExternalStore(
    subscribe,
    () => false,
    () => true,
  );
  useEffect(() => {
    if (root().dataset.intro === "play") play();
    const events = ["wheel", "touchmove", "keydown"] as const;
    for (const name of events) addEventListener(name, fly, { passive: true });
    return () => {
      run++;
      for (const name of events) removeEventListener(name, fly);
    };
  }, []);
  // Leaving the page mid-way must not leave the attribute behind for the next one.
  useEffect(() => {
    const element = root();
    return () => {
      if (!document.querySelector(".lp-brand")) delete element.dataset.intro;
    };
  }, []);
  return (
    <>
      {server ? (
        // biome-ignore lint/security/noDangerouslySetInnerHtml: static script, no user input
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      ) : null}
      <button type="button" className="lp-curtain" tabIndex={-1} onClick={fly}>
        <span className="lp-skip">{skip}</span>
      </button>
    </>
  );
}

/** Plays the intro again, from the top of the page. */
export function ReplayIntro({ label }: { label: string }) {
  const replay = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
    } catch {}
    scrollTo({ top: 0, behavior: "instant" });
    root().dataset.intro = "play";
    play();
  };
  return (
    <button type="button" className="lp-replay" onClick={replay}>
      <Icon name="rotate-ccw" size={14} />
      {label}
    </button>
  );
}
