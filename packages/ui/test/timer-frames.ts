import { onTestFinished, vi } from "vitest";

/**
 * Draws frames off a timer and drops CSS transitions, so no wait needs the browser to paint: a
 * busy one, WebKit on CI above all, may draw none for over a second, longer than a poll waits.
 * The test's end gives both back; call what it returns for the browser's own frames sooner.
 */
export function timerFrames(): () => void {
  const cancelNative = window.cancelAnimationFrame.bind(window);
  const timers = new Set<number>();
  const request = vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
    const id = window.setTimeout(() => callback(performance.now()), 16);
    timers.add(id);
    return id;
  });
  const cancel = vi.spyOn(window, "cancelAnimationFrame").mockImplementation((id) => {
    if (timers.delete(id)) window.clearTimeout(id);
    else cancelNative(id);
  });
  const still = document.createElement("style");
  still.textContent = "*, ::before, ::after { transition: none !important; }";
  document.head.append(still);
  const restore = () => {
    request.mockRestore();
    cancel.mockRestore();
    still.remove();
  };
  onTestFinished(restore);
  return restore;
}
