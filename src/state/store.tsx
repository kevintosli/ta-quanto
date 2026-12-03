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
import { Feedback } from "../services/Feedback";
import { haptics } from "../services/Haptics";
import { soundEngine } from "../services/SoundEngine";
import { repository } from "./AppRepository";
import { reducer, type Action } from "./reducer";
import type { State } from "./State";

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
  /** Revert the last destructive action and hide its message. */
  undo: () => void;
  feedback: Feedback;
};

const StoreContext = createContext<Store | null>(null);

/** One message at a time, hidden after a while (longer when it can be undone). */
function useToast() {
  const [toast, setToast] = useState<Toast | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const dismiss = useCallback(() => {
    window.clearTimeout(timer.current);
    setToast(null);
  }, []);

  const notify = useCallback<Store["notify"]>((next, duration) => {
    window.clearTimeout(timer.current);
    setToast({ ...next, id: Date.now() });
    timer.current = window.setTimeout(() => setToast(null), duration ?? (next.undoable ? 5000 : 2200));
  }, []);

  return { toast, notify, dismiss };
}

/** Save each part of the state only when it changes. */
function usePersistence(state: State) {
  useEffect(() => repository.saveCart(state.cart), [state.cart]);
  useEffect(() => repository.saveWishlist(state.wishlist), [state.wishlist]);
  useEffect(() => repository.saveHistory(state.history), [state.history]);
  useEffect(() => repository.saveSettings(state.settings), [state.settings]);
}

/**
 * Unlock audio on any touch, anywhere: iOS only allows it from the end of a
 * touch or a click, which a drag alone may never produce.
 */
function useAudioUnlock(feedback: Feedback, enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const unlock = () => feedback.prime();
    const events = ["touchend", "pointerup", "click", "keydown"] as const;
    events.forEach((type) => window.addEventListener(type, unlock, { capture: true, passive: true }));
    return () => events.forEach((type) => window.removeEventListener(type, unlock, { capture: true }));
  }, [feedback, enabled]);
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => repository.load());
  const { toast, notify, dismiss } = useToast();
  usePersistence(state);

  const feedback = useMemo(() => new Feedback(state.settings, soundEngine, haptics), [state.settings]);
  useAudioUnlock(feedback, state.settings.sound);

  const undo = useCallback(() => {
    dispatch({ type: "undo" });
    dismiss();
  }, [dismiss]);

  const value = useMemo(
    () => ({ state, dispatch, toast, notify, dismiss, undo, feedback }),
    [state, toast, notify, dismiss, undo, feedback]
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside <StoreProvider>");
  return store;
}
