import { useEffect } from "react";

/**
 * Keep the app inside the part of the screen that is actually visible.
 *
 * The page is locked (no scrolling or bouncing), so when the iPhone keyboard
 * opens iOS can't scroll the focused field into view: it would end up behind
 * the keyboard. Instead we read window.visualViewport and size the app to
 * the area above the keyboard, through two CSS variables used by #root.
 *
 * Only while that keyboard is up: otherwise the app keeps its CSS size, the
 * whole screen (100dvh), even where the browser reports a shorter visible
 * area (a toolbar floating over the page, a web view in another app).
 */
export function useVisualViewport() {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const root = document.documentElement;
    // The full height the app takes by CSS, to compare with what is visible
    const probe = document.createElement("div");
    probe.style.cssText = "position:fixed;top:0;height:100dvh;width:0;visibility:hidden;pointer-events:none";
    document.body.append(probe);
    let frame = 0;

    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // Never taller than the window, and ignore transient bogus values
        const height = Math.min(viewport.height, window.innerHeight);
        if (height < 200) return;
        // A phone keyboard takes far more than any toolbar
        const keyboardUp = probe.offsetHeight - height > KEYBOARD_MIN;
        if (keyboardUp) {
          root.style.setProperty("--app-height", `${Math.round(height)}px`);
          root.style.setProperty("--app-top", `${Math.round(viewport.offsetTop)}px`);
        } else {
          root.style.removeProperty("--app-height");
          root.style.removeProperty("--app-top");
        }
        // iOS may still try to pan the page to the field; undo it
        if (window.scrollY !== 0) window.scrollTo(0, 0);
      });
    };

    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      probe.remove();
    };
  }, []);
}

/** Less hidden than this (px) is a toolbar, not the keyboard. */
const KEYBOARD_MIN = 150;
