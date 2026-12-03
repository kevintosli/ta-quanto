import { useCallback, useEffect, useState } from "react";
import { Draft } from "../../domain/Draft";
import { displayName, Units, type Item } from "../../domain/Item";
import { PriceJokes } from "../../domain/PriceJokes";
import { useStore } from "../../state/store";

/** What the number pad types: the price or the quantity. */
export type PadMode = "price" | "units";

/**
 * Controller of the market screen: the product being typed (a Draft), the
 * keypad's mode and which panels are open, plus every command the screen's
 * components call. Components stay presentational; the rules live here and
 * in the domain classes.
 */
export function useCartEntry() {
  const { state, dispatch, notify, feedback } = useStore();
  const [draft, setDraft] = useState(Draft.EMPTY);
  const [mode, setMode] = useState<PadMode>("price");
  const [keyboardOpen, setKeyboardOpen] = useState(true);
  const [typingName, setTypingName] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);

  const reset = useCallback(() => {
    setDraft(Draft.EMPTY);
    setMode("price");
  }, []);

  // The product being edited disappeared (removed, undo…): stop editing
  useEffect(() => {
    const id = draft.editingId;
    if (id && !state.cart.some((item) => item.id === id)) reset();
  }, [state.cart, draft.editingId, reset]);

  const openKeyboard = (next: PadMode) => {
    setMode(next);
    setKeyboardOpen(true);
  };

  const typeDigit = (digit: number) => {
    feedback.play("key");
    if (mode === "units") {
      const next = draft.typeUnitsDigit(digit);
      if (!next) return notify({ kind: "alert", text: `A quantidade máxima é ${Units.MAX}` });
      return setDraft(next);
    }
    const next = draft.typePriceDigit(digit);
    if (!next) return notify({ kind: "alert", text: PriceJokes.TOO_LONG });
    const joke = PriceJokes.crossed(draft.price, next.price);
    if (joke) notify({ kind: "info", text: joke });
    setDraft(next);
  };

  const erase = () => {
    feedback.play("erase");
    setDraft((d) => (mode === "units" ? d.eraseUnitsDigit() : d.erasePriceDigit()));
  };

  const canErase = mode === "units" ? draft.units > Units.MIN : !draft.price.isZero;

  const stepUnits = (direction: 1 | -1) => {
    const next = draft.stepUnits(direction);
    if (next.units === draft.units) {
      if (direction > 0) notify({ kind: "alert", text: `A quantidade máxima é ${Units.MAX}` });
      return;
    }
    feedback.play("step");
    setDraft(next);
  };

  const edit = (id: string) => {
    const item = state.cart.find((i) => i.id === id);
    if (!item) return;
    setDraft(Draft.forEdit(item));
    openKeyboard("price");
  };

  const removeItem = (id: string) => {
    const item = state.cart.find((i) => i.id === id);
    dispatch({ type: "cart/remove", id });
    notify({ kind: "info", text: `${item ? displayName(item) : "Produto"} removido`, undoable: true });
    if (id === draft.editingId) reset();
  };

  const confirm = () => {
    if (!draft.isReady) {
      openKeyboard("price");
      return notify({
        kind: "alert",
        text: draft.isEditing ? "Digite um valor para salvar" : "Digite o preço no teclado para adicionar",
      });
    }
    const item = draft.toFields();
    const { target } = draft;
    if (target.kind === "edit") {
      dispatch({ type: "cart/update", id: target.id, item });
      notify({ kind: "success", text: "Alterações salvas" });
    } else {
      dispatch({ type: "cart/add", item, wishlistId: target.kind === "wishlist" ? target.id : undefined });
      notify({ kind: "success", text: `${displayName(item)} adicionado ao carrinho` });
    }
    reset();
  };

  return {
    cart: state.cart,
    wishlist: state.wishlist,
    draft,
    mode,
    keyboardOpen,
    typingName,
    wishlistOpen,
    canErase,

    setKeyboardOpen,
    setTypingName,
    setWishlistOpen,
    setName: (name: string) => setDraft((d) => d.withName(name)),
    typeDigit,
    erase,
    confirm,
    stepUnits,
    /** "00": two zeros at once (nothing while the price is empty). */
    typeDoubleZero: () => {
      if (mode === "price" && draft.price.isZero) return;
      typeDigit(0);
      setDraft((d) => (mode === "units" ? d.typeUnitsDigit(0) ?? d : d.typePriceDigit(0) ?? d));
    },
    /**
     * "C" clears what was typed: the price, or the quantity back to 1.
     * With nothing typed it shows "AC" and cancels the product (or stops editing).
     */
    clear: () => {
      feedback.play("erase");
      // Like a calculator: C clears what was typed; with nothing typed it is AC.
      if (!canErase) reset();
      else if (mode === "units") setDraft((d) => d.withUnits(Units.MIN).startTypingUnits());
      else setDraft((d) => d.clearPrice());
    },
    /** Tapping the quantity types it on the pad (or goes back to the price). */
    toggleUnits: () => {
      if (mode === "units") return openKeyboard("price");
      setDraft((d) => d.startTypingUnits());
      openKeyboard("units");
    },
    focusPrice: () => openKeyboard("price"),

    /** Tap on a product of the cart: edit it, or stop editing it. */
    select: (id: string) => (id === draft.editingId ? reset() : edit(id)),
    /** "Editar" in a product's menu. */
    edit,
    removeItem,
    /** The delete key while editing. */
    removeEditing: () => draft.editingId && removeItem(draft.editingId),

    /** Tap on a product of the shopping list: type it, at its last price. */
    buyFromWishlist: (item: Item) => {
      setDraft(Draft.forWishlist(item));
      setWishlistOpen(false);
      openKeyboard("price");
    },
    removeFromWishlist: (id: string) => {
      dispatch({ type: "wishlist/remove", id });
      notify({ kind: "info", text: "Removido da lista", undoable: true });
    },

    finish: () => {
      reset();
      // Ready for the next purchase: the calculator comes back (Figma "compra finalizada")
      setKeyboardOpen(true);
      feedback.play("finish");
      dispatch({ type: "cart/finish", now: new Date().toISOString() });
      notify({ kind: "success", text: "Compra guardada no histórico", undoable: true });
    },
    explainFinish: () => notify({ kind: "info", text: "Arraste o carrinho até o fim para finalizar" }),
  };
}

export type CartEntry = ReturnType<typeof useCartEntry>;
