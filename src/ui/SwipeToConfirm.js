import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
const KNOB = 56;
const INSET = 4;
const RESET = { type: "spring", stiffness: 500, damping: 40 };
/** An action confirmed by sliding the lime knob all the way to the end. */
export function SwipeToConfirm({ label, icon, onConfirm, onTap }) {
    const track = useRef(null);
    const x = useMotionValue(0);
    const [range, setRange] = useState(240);
    const labelOpacity = useTransform(x, [0, range * 0.6], [1, 0]);
    const trail = useTransform(x, (v) => v + KNOB + INSET * 2);
    useLayoutEffect(() => {
        const el = track.current;
        if (!el)
            return;
        const measure = () => setRange(Math.max(1, el.clientWidth - KNOB - INSET * 2));
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(el);
        return () => observer.disconnect();
    }, []);
    const reset = () => animate(x, 0, RESET);
    const confirm = () => {
        if ("vibrate" in navigator)
            navigator.vibrate(30);
        onConfirm();
    };
    const step = (amount) => {
        const next = Math.min(range, Math.max(0, x.get() + range * amount));
        x.set(next);
        if (next >= range) {
            confirm();
            reset();
        }
    };
    return (_jsxs("div", { ref: track, className: "relative flex h-16 w-full items-center rounded-full bg-card select-none", children: [_jsx(motion.span, { "aria-hidden": true, className: "absolute inset-y-0 left-0 rounded-full bg-accent", style: { width: trail } }), _jsx(motion.span, { "aria-hidden": true, className: "relative pl-[76px] text-base text-fg-secondary", style: { opacity: labelOpacity }, children: label }), _jsx(motion.div, { role: "slider", tabIndex: 0, "aria-label": `${label}: arraste até o fim para confirmar`, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": 0, drag: "x", dragConstraints: { left: 0, right: range }, dragElastic: 0.02, dragMomentum: false, whileTap: { scale: 1.15 }, style: { x, width: KNOB, height: KNOB, left: INSET, touchAction: "none" }, className: "absolute top-1 flex cursor-grab items-center justify-center rounded-full bg-brand text-on-brand", onDragEnd: () => {
                    if (x.get() >= range * 0.95)
                        confirm();
                    reset();
                }, onTap: () => {
                    if (x.get() < 4)
                        onTap?.();
                }, onKeyDown: (event) => {
                    if (event.key === "ArrowRight")
                        step(0.25);
                    else if (event.key === "ArrowLeft")
                        step(-0.25);
                    else
                        return;
                    event.preventDefault();
                }, onBlur: reset, children: _jsx(Icon, { name: icon, size: 24 }) })] }));
}
