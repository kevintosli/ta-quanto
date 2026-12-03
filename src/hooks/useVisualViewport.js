import { useEffect } from "react";
/**
 * Keep the app inside the part of the screen that is actually visible.
 *
 * The page is locked (no scrolling or bouncing), so when the iPhone keyboard
 * opens iOS can't scroll the focused field into view: it would end up behind
 * the keyboard. Instead we read window.visualViewport and size the app to
 * the area above the keyboard, through two CSS variables used by #root.
 */
export function useVisualViewport() {
    useEffect(() => {
        const viewport = window.visualViewport;
        if (!viewport)
            return;
        const root = document.documentElement;
        let frame = 0;
        const update = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                // Never taller than the window, and ignore transient bogus values
                const height = Math.min(viewport.height, window.innerHeight);
                if (height < 200)
                    return;
                root.style.setProperty("--app-height", `${Math.round(height)}px`);
                root.style.setProperty("--app-top", `${Math.round(viewport.offsetTop)}px`);
                // iOS may still try to pan the page to the field; undo it
                if (window.scrollY !== 0)
                    window.scrollTo(0, 0);
            });
        };
        update();
        viewport.addEventListener("resize", update);
        viewport.addEventListener("scroll", update);
        return () => {
            cancelAnimationFrame(frame);
            viewport.removeEventListener("resize", update);
            viewport.removeEventListener("scroll", update);
        };
    }, []);
}
