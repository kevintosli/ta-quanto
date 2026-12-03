import { animate, useReducedMotion } from "motion/react";
import { useLayoutEffect, useRef } from "react";
const RISE = { type: "spring", stiffness: 360, damping: 30, mass: 0.9 };
/**
 * A product just added rises from the entry field into its place, like a
 * message sent in iMessage: a copy of its row starts where the field is,
 * springs up to the end of the list and the field-colored pill behind it
 * fades away, while the rows above glide up to make room.
 *
 * Only a single product added at the end flies (undo or reusing a
 * purchase bring products back elsewhere and just appear).
 */
export function useRiseIn(ids, rows) {
    const reduce = useReducedMotion();
    const known = useRef(null);
    // Where every row was before this render changed the list (read during
    // render, while the DOM still shows the previous list)
    const before = new Map();
    for (const [id, el] of rows.current)
        before.set(id, el.getBoundingClientRect().top);
    useLayoutEffect(() => {
        const previous = known.current;
        known.current = new Set(ids);
        if (!previous || reduce)
            return;
        const added = ids.filter((id) => !previous.has(id));
        if (added.length !== 1 || added[0] !== ids[ids.length - 1])
            return;
        const row = rows.current.get(added[0]);
        if (!row)
            return;
        // Make room first: the list rests at the bottom, so show its end
        const scroller = row.closest("[data-tq-scroller]");
        if (scroller)
            scroller.scrollTop = scroller.scrollHeight;
        for (const [id, el] of rows.current) {
            const top = before.get(id);
            if (id === added[0] || top === undefined)
                continue;
            const delta = top - el.getBoundingClientRect().top;
            if (Math.abs(delta) > 0.5)
                animate(el, { y: [delta, 0] }, RISE);
        }
        flyFromField(row);
        // `before` is measured again on every render, so it is always current
    }, [ids]);
}
/** The list clips its rows, so a copy flies above everything. */
function flyFromField(row) {
    const field = document.querySelector("tq-entry-field");
    const to = row.getBoundingClientRect();
    const from = field?.getBoundingClientRect();
    const dy = from ? from.top + from.height / 2 - (to.top + to.height / 2) : 96;
    const ghost = row.cloneNode(true);
    ghost.setAttribute("aria-hidden", "true");
    ghost.tabIndex = -1;
    Object.assign(ghost.style, {
        position: "fixed",
        left: `${to.left}px`,
        top: `${to.top}px`,
        width: `${to.width}px`,
        height: `${to.height}px`,
        margin: "0",
        zIndex: "15",
        pointerEvents: "none",
    });
    document.body.appendChild(ghost);
    row.style.opacity = "0";
    const pill = document.createElement("span");
    pill.className = "absolute inset-0 -z-10 rounded-full bg-card";
    ghost.prepend(pill);
    const flights = [
        animate(ghost, { y: [dy, 0], scale: [0.94, 1] }, RISE),
        animate(pill, { opacity: [1, 1, 0] }, { duration: 0.55, times: [0, 0.55, 1], ease: "easeOut" }),
    ];
    Promise.all(flights).finally(() => {
        row.style.opacity = "";
        ghost.remove();
    });
}
