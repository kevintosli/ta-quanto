import { useEffect, useRef } from "react";
/**
 * Handlers that act the moment the finger touches the screen, not when it
 * lifts (number keys). Keyboard and screen-reader activation still come
 * through click, which those send with detail === 0.
 *
 * preventDefault on pointerdown also stops the browser's :active state, so
 * the pressed look (see .tq-press) is set by hand with data-pressed.
 */
export function pressHandlers(action) {
    const release = (event) => {
        delete event.currentTarget.dataset.pressed;
    };
    return {
        onPointerDown: (event) => {
            if (event.button !== 0)
                return;
            event.preventDefault(); // no focus ring or delayed emulated click
            event.currentTarget.dataset.pressed = "";
            action();
        },
        onPointerUp: release,
        onPointerCancel: release,
        onPointerLeave: release,
        onClick: (event) => {
            if (event.detail === 0)
                action();
        },
    };
}
/** Like a phone keyboard's backspace: first repeat after a pause, then faster. */
const REPEAT = { delay: 450, every: 90, fast: 45, fastAfter: 1000 };
/**
 * Press-and-hold: acts at once, then again and again while the finger stays
 * down, as long as `canRepeat()` says there is something left to do.
 */
export function useHoldToRepeat(action, canRepeat) {
    const timer = useRef(undefined);
    const latest = useRef({ action, canRepeat });
    latest.current = { action, canRepeat };
    const stop = () => window.clearTimeout(timer.current);
    useEffect(() => stop, []);
    const press = pressHandlers(() => {
        stop();
        latest.current.action();
        const started = performance.now();
        const repeat = () => {
            if (!latest.current.canRepeat())
                return;
            latest.current.action();
            const fast = performance.now() - started > REPEAT.fastAfter;
            timer.current = window.setTimeout(repeat, fast ? REPEAT.fast : REPEAT.every);
        };
        timer.current = window.setTimeout(repeat, REPEAT.delay);
    });
    const stopThen = (handler) => (event) => {
        stop();
        handler(event);
    };
    return {
        ...press,
        onPointerUp: stopThen(press.onPointerUp),
        onPointerCancel: stopThen(press.onPointerCancel),
        onPointerLeave: stopThen(press.onPointerLeave),
    };
}
/**
 * iOS shows its text magnifier when a control is held, unless the touch
 * itself is cancelled. Cancels touches that start on [data-tq-instant]
 * elements inside the returned ref (their pointer events still arrive).
 */
export function useNoMagnifier() {
    const ref = useRef(null);
    useEffect(() => {
        const el = ref.current;
        if (!el)
            return;
        const stop = (event) => {
            if (event.target.closest("[data-tq-instant]"))
                event.preventDefault();
        };
        el.addEventListener("touchstart", stop, { passive: false });
        return () => el.removeEventListener("touchstart", stop);
    }, []);
    return ref;
}
