"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import type { Dictionary } from "@/lib/dictionaries";
import { ADD, DLX, InstallBlock } from "../install";

type Way = keyof Dictionary["landing"]["ownWays"];

const REGISTRY = "@owsem=https://owsem.dev/r/{name}.json";
const COMMANDS: Record<Way, Parameters<typeof InstallBlock>[0]["commands"]> = {
  package: (pm) => [`${ADD[pm]} owsem-ui`],
  css: (pm) => [
    `${DLX[pm]} shadcn registry add ${REGISTRY}`,
    `${DLX[pm]} shadcn add @owsem/button`,
  ],
  tailwind: (pm) => [
    `${DLX[pm]} shadcn registry add ${REGISTRY}`,
    `${DLX[pm]} shadcn add @owsem/button-tailwind`,
  ],
  agent: (pm) => [`${DLX[pm]} skills add alviinaditya/owsem-ui`],
};
const WAYS = Object.keys(COMMANDS) as Way[];

/** The same component four ways, as four doors: the open one takes the room and the accent. */
export function Own({ t, common }: { t: Dictionary["landing"]; common: Dictionary["common"] }) {
  const [open, setOpen] = useState<Way>("package");
  const id = useId();
  return (
    <div className="lp-doors">
      {WAYS.map((way) => {
        const active = way === open;
        return (
          <motion.div
            key={way}
            className="lp-door"
            data-open={active ? "" : undefined}
            initial={false}
            animate={{ flexGrow: active ? 6 : 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
          >
            <h3>
              <button
                type="button"
                aria-expanded={active}
                aria-controls={active ? `${id}-${way}` : undefined}
                onClick={() => setOpen(way)}
              >
                {t.ownWays[way]}
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {active ? (
                <motion.div
                  key="body"
                  id={`${id}-${way}`}
                  className="lp-door-body"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0, transition: { delay: 0.12, duration: 0.28 } }}
                  exit={{ opacity: 0, transition: { duration: 0.08 } }}
                >
                  <p>{t.ownNotes[way]}</p>
                  <InstallBlock className="docs-code" labels={common} commands={COMMANDS[way]} />
                </motion.div>
              ) : null}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}
