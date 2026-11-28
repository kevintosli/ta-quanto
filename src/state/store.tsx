import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { reducer, type Action } from "./reducer";
import { loadState, saveCart, saveHistory, saveSettings } from "./storage";
import { keyClick, primeTick, tick } from "../lib/tick";
import type { State } from "./types";

export type ToastKind = "info" | "success" | "alert";
export type Toast = {
  id: number;
  kind: ToastKind;
  text: string;
  /** Shows a "Desfazer" button that reverts the last destructive action. */
  undoable?: boolean;
};

type Store = {
  state: State;
  dispatch: (action: Action) => void;
  toast: Toast | null;
  notify: (toast: Omit<Toast, "id">, duration?: number) => void;
  dismiss: () => void;
  undo: () => void;
  vibrate: (ms?: number) => void;
  /** Feedback for one step of the quantity: tick sound and/or vibration. */
  step: () => void;
  /** Feedback for a number pad key: click sound. */
  key: () => void;
  /** Unlock audio; call from a touch before the first step. */
  primeStep: () => void;
};

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);
  const [toast, setToast] = useState<Toast | null>(null);
  const timer = useRef<number | undefined>(undefined);

  // Persist each part only when it changes
  useEffect(() => saveCart(state.cart), [state.cart]);
  useEffect(() => saveHistory(state.history), [state.history]);
  useEffect(() => saveSettings(state.settings), [state.settings]);

  // Theme: "system" follows the phone, otherwise force light or dark
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === "system") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", state.settings.theme);
  }, [state.settings.theme]);

  const dismiss = useCallback(() => {
    window.clearTimeout(timer.current);
    setToast(null);
  }, []);

  const notify = useCallback<Store["notify"]>((next, duration) => {
    window.clearTimeout(timer.current);
    setToast({ ...next, id: Date.now() });
    timer.current = window.setTimeout(
      () => setToast(null),
      duration ?? (next.undoable ? 5000 : 2200)
    );
  }, []);

  const undo = useCallback(() => {
    dispatch({ type: "undo" });
    dismiss();
  }, [dismiss]);

  const haptics = state.settings.haptics;
  const vibrate = useCallback(
    (ms = 8) => {
      if (haptics && "vibrate" in navigator) navigator.vibrate(ms);
    },
    [haptics]
  );

  const sound = state.settings.sound;
  const step = useCallback(() => {
    if (sound) tick();
    vibrate(5);
  }, [sound, vibrate]);
  const key = useCallback(() => {
    if (sound) keyClick();
  }, [sound]);
  const primeStep = useCallback(() => {
    if (sound) primeTick();
  }, [sound]);

  // Unlock audio on any touch, anywhere: iOS only allows it from the end of
  // a touch or a click, which the quantity drag alone may never produce.
  useEffect(() => {
    if (!sound) return;
    const unlock = () => primeTick();
    const events = ["touchend", "pointerup", "click", "keydown"] as const;
    events.forEach((type) => window.addEventListener(type, unlock, { capture: true, passive: true }));
    return () => events.forEach((type) => window.removeEventListener(type, unlock, { capture: true }));
  }, [sound]);

  const value = useMemo(
    () => ({ state, dispatch, toast, notify, dismiss, undo, vibrate, step, key, primeStep }),
    [state, toast, notify, dismiss, undo, vibrate, step, key, primeStep]
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside <StoreProvider>");
  return store;
}
