import { useCallback, useEffect, useState } from "react";
import { Draft } from "../../domain/Draft";
import { displayName, Units } from "../../domain/Item";
import { PriceJokes } from "../../domain/PriceJokes";
import { useStore } from "../../state/store";
/**
 * Controller of the market screen: the product being typed (a Draft), the
 * keypad's mode and which panels are open, plus every command the screen's
 * components call. Components stay presentational; the rules live here and
 * in the domain classes.
 */
export function useCartEntry() {
    const { state, dispatch, notify, feedback } = useStore();
    const [draft, setDraft] = useState(Draft.EMPTY);
    const [mode, setMode] = useState("price");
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
        if (id && !state.cart.some((item) => item.id === id))
            reset();
    }, [state.cart, draft.editingId, reset]);
    const openKeyboard = (next) => {
        setMode(next);
        setKeyboardOpen(true);
    };
    const typeDigit = (digit) => {
        feedback.key();
        if (mode === "units") {
            const next = draft.typeUnitsDigit(digit);
            if (!next)
                return notify({ kind: "alert", text: `A quantidade máxima é ${Units.MAX}` });
            return setDraft(next);
        }
        const next = draft.typePriceDigit(digit);
        if (!next)
            return notify({ kind: "alert", text: PriceJokes.TOO_LONG });
        const joke = PriceJokes.crossed(draft.price, next.price);
        if (joke)
            notify({ kind: "info", text: joke });
        setDraft(next);
    };
    const erase = () => {
        feedback.key();
        setDraft((d) => (mode === "units" ? d.eraseUnitsDigit() : d.erasePriceDigit()));
    };
    const canErase = mode === "units" ? draft.units > Units.MIN : !draft.price.isZero;
    const chooseUnits = (units) => {
        feedback.step();
        setDraft((d) => d.withUnits(units));
        setMode("price");
    };
    const stepUnits = (direction) => {
        const next = draft.stepUnits(direction);
        if (next.units === draft.units) {
            if (direction > 0)
                notify({ kind: "alert", text: `A quantidade máxima é ${Units.MAX}` });
            return;
        }
        feedback.step();
        setDraft(next);
    };
    const edit = (id) => {
        const item = state.cart.find((i) => i.id === id);
        if (!item)
            return;
        setDraft(Draft.forEdit(item));
        openKeyboard("price");
    };
    const removeItem = (id) => {
        const item = state.cart.find((i) => i.id === id);
        dispatch({ type: "cart/remove", id });
        notify({ kind: "info", text: `${item ? displayName(item) : "Produto"} removido`, undoable: true });
        if (id === draft.editingId)
            reset();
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
        }
        else {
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
        setName: (name) => setDraft((d) => d.withName(name)),
        typeDigit,
        erase,
        confirm,
        chooseUnits,
        stepUnits,
        /** Tapping the quantity shows the presets (or goes back to the price). */
        toggleUnits: () => openKeyboard(mode === "presets" ? "price" : "presets"),
        /** "Outro": type any quantity on the number pad. */
        typeUnits: () => {
            setDraft((d) => d.startTypingUnits());
            setMode("units");
        },
        focusPrice: () => openKeyboard("price"),
        /** Tap on a product of the cart: edit it, or stop editing it. */
        select: (id) => (id === draft.editingId ? reset() : edit(id)),
        /** "Editar" in a product's menu. */
        edit,
        removeItem,
        /** The delete key while editing. */
        removeEditing: () => draft.editingId && removeItem(draft.editingId),
        /** Tap on a product of the shopping list: type it, at its last price. */
        buyFromWishlist: (item) => {
            setDraft(Draft.forWishlist(item));
            setWishlistOpen(false);
            openKeyboard("price");
        },
        removeFromWishlist: (id) => {
            dispatch({ type: "wishlist/remove", id });
            notify({ kind: "info", text: "Removido da lista", undoable: true });
        },
        finish: () => {
            reset();
            dispatch({ type: "cart/finish", now: new Date().toISOString() });
            notify({ kind: "info", text: "Compra guardada no histórico", undoable: true });
        },
        explainFinish: () => notify({ kind: "info", text: "Arraste o carrinho até o fim para finalizar" }),
    };
}
