/**
 * Card shapes of the design: stacked cards round their outer corners
 * (32px) and keep the touching ones tight (8px).
 */
export const cardShape = {
    /** First of a stack (the list above the total, the field above the keys). */
    top: "rounded-t-[32px] rounded-b-lg",
    /** Last of a stack. */
    bottom: "rounded-t-lg rounded-b-[32px]",
    /** The number keys, following the phone's rounder bottom corners. */
    keys: "rounded-t-lg rounded-b-[44px]",
    alone: "rounded-[32px]",
};
/** Base look of every card: Surface/Slab/Elevation 2. */
export const card = "bg-card text-fg";
