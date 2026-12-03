import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, } from "react";
import { Feedback } from "../services/Feedback";
import { soundEngine } from "../services/SoundEngine";
import { repository } from "./AppRepository";
import { reducer } from "./reducer";
const StoreContext = createContext(null);
/** One message at a time, hidden after a while (longer when it can be undone). */
function useToast() {
    const [toast, setToast] = useState(null);
    const timer = useRef(undefined);
    useEffect(() => () => window.clearTimeout(timer.current), []);
    const dismiss = useCallback(() => {
        window.clearTimeout(timer.current);
        setToast(null);
    }, []);
    const notify = useCallback((next, duration) => {
        window.clearTimeout(timer.current);
        setToast({ ...next, id: Date.now() });
        timer.current = window.setTimeout(() => setToast(null), duration ?? (next.undoable ? 5000 : 2200));
    }, []);
    return { toast, notify, dismiss };
}
/** Save each part of the state only when it changes. */
function usePersistence(state) {
    useEffect(() => repository.saveCart(state.cart), [state.cart]);
    useEffect(() => repository.saveWishlist(state.wishlist), [state.wishlist]);
    useEffect(() => repository.saveHistory(state.history), [state.history]);
    useEffect(() => repository.saveSettings(state.settings), [state.settings]);
}
/**
 * Unlock audio on any touch, anywhere: iOS only allows it from the end of a
 * touch or a click, which a drag alone may never produce.
 */
function useAudioUnlock(feedback, enabled) {
    useEffect(() => {
        if (!enabled)
            return;
        const unlock = () => feedback.prime();
        const events = ["touchend", "pointerup", "click", "keydown"];
        events.forEach((type) => window.addEventListener(type, unlock, { capture: true, passive: true }));
        return () => events.forEach((type) => window.removeEventListener(type, unlock, { capture: true }));
    }, [feedback, enabled]);
}
export function StoreProvider({ children }) {
    const [state, dispatch] = useReducer(reducer, undefined, () => repository.load());
    const { toast, notify, dismiss } = useToast();
    usePersistence(state);
    const feedback = useMemo(() => new Feedback(state.settings, soundEngine), [state.settings]);
    useAudioUnlock(feedback, state.settings.sound);
    const undo = useCallback(() => {
        dispatch({ type: "undo" });
        dismiss();
    }, [dismiss]);
    const value = useMemo(() => ({ state, dispatch, toast, notify, dismiss, undo, feedback }), [state, toast, notify, dismiss, undo, feedback]);
    return _jsx(StoreContext.Provider, { value: value, children: children });
}
export function useStore() {
    const store = useContext(StoreContext);
    if (!store)
        throw new Error("useStore must be used inside <StoreProvider>");
    return store;
}
