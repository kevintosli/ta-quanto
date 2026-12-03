import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Feedback } from "../../services/Feedback";
import { soundEngine } from "../../services/SoundEngine";
import { useStore } from "../../state/store";
import { Icon } from "../../ui/Icon";
import { HEADER_SPACE, ScreenHeader } from "../../ui/ScreenHeader";
import { card } from "../../ui/surface";
const AUDIO_STATUS_TEXT = {
    running: "Áudio ativo: você deve ter ouvido um clique e um tique",
    suspended: "Áudio bloqueado pelo navegador (estado: suspended)",
    interrupted: "Áudio interrompido pelo sistema (estado: interrupted)",
    "not-started": "O áudio ainda não foi iniciado",
    unsupported: "Este navegador não tem suporte a áudio",
    closed: "Áudio encerrado (estado: closed)",
};
/** Let people hear what the sounds are like: a key click, then a tick. */
function playSample() {
    soundEngine.prime();
    window.setTimeout(() => soundEngine.keyClick(), 60);
    window.setTimeout(() => soundEngine.tick(), 260);
}
function Section({ title, children }) {
    return (_jsxs("section", { className: "mt-6 first:mt-0", children: [_jsx("h2", { className: "mb-2 px-3 text-sm text-fg-secondary", children: title }), _jsx("div", { className: `rounded-[32px] p-2 ${card}`, children: children })] }));
}
export function SettingsScreen() {
    const { state, dispatch, notify, feedback } = useStore();
    const { haptics, sound } = state.settings;
    const [confirmClear, setConfirmClear] = useState(false);
    const [testStatus, setTestStatus] = useState(null);
    // The "delete history" confirmation expires after a few seconds
    useEffect(() => {
        if (!confirmClear)
            return;
        const timer = window.setTimeout(() => setConfirmClear(false), 4000);
        return () => window.clearTimeout(timer);
    }, [confirmClear]);
    return (_jsxs("tq-settings", { className: "relative flex min-h-0 flex-1 flex-col", children: [_jsx(ScreenHeader, {}), _jsxs("div", { className: "min-h-0 flex-1 overflow-y-auto overscroll-contain px-4", style: { paddingTop: HEADER_SPACE, paddingBottom: "calc(var(--tq-bottom) + 24px)" }, children: [_jsxs(Section, { title: "Toque e som", children: [_jsx(Toggle, { icon: "vibrate", label: "Vibrar ao ajustar quantidade", note: Feedback.canVibrate ? undefined : "Este aparelho não vibra pelo navegador", checked: haptics, onChange: (on) => {
                                    dispatch({ type: "settings", settings: { haptics: on } });
                                    if (on && Feedback.canVibrate)
                                        navigator.vibrate(15);
                                } }), _jsx(Toggle, { icon: "music", label: "Sons do teclado e quantidade", note: "Clique nas teclas e um tique a cada n\u00FAmero", checked: sound, onChange: (on) => {
                                    dispatch({ type: "settings", settings: { sound: on } });
                                    if (on)
                                        playSample();
                                } }), _jsxs("button", { type: "button", onClick: () => {
                                    playSample();
                                    window.setTimeout(() => setTestStatus(soundEngine.status()), 80);
                                }, className: "mt-1 flex min-h-11 w-full items-center gap-3 rounded-full px-3 text-left active:bg-holo", children: [_jsx(Icon, { name: "volume" }), _jsxs("span", { className: "flex-1", children: [_jsx("span", { className: "block text-base", children: "Testar som" }), testStatus && (_jsx("span", { className: "block text-xs text-fg-disabled", role: "status", children: AUDIO_STATUS_TEXT[testStatus] }))] })] })] }), _jsxs(Section, { title: "Dados", children: [_jsxs("button", { type: "button", disabled: state.history.length === 0, onClick: () => {
                                    if (!confirmClear) {
                                        setConfirmClear(true);
                                        feedback.vibrate(10);
                                        return;
                                    }
                                    setConfirmClear(false);
                                    dispatch({ type: "history/clear" });
                                    notify({ kind: "info", text: "Histórico apagado", undoable: true });
                                }, className: `flex min-h-11 w-full items-center gap-3 rounded-full px-3 text-left transition-colors disabled:text-fg-disabled ${confirmClear ? "bg-destructive text-on-brand" : "text-destructive active:bg-holo"}`, children: [_jsx(Icon, { name: "trash" }), _jsx("span", { className: "flex-1", children: state.history.length === 0
                                            ? "Nenhuma compra no histórico"
                                            : confirmClear
                                                ? "Toque de novo para apagar"
                                                : `Apagar histórico (${state.history.length} ${state.history.length === 1 ? "compra" : "compras"})` })] }), _jsx("p", { className: "px-3 pt-1 pb-2 text-xs text-fg-disabled", children: "Seus dados ficam s\u00F3 neste aparelho." })] }), _jsx(Section, { title: "Sobre", children: _jsxs("div", { className: "flex items-center gap-4 px-3 py-2", children: [_jsx("img", { draggable: false, src: `${import.meta.env.BASE_URL}img/icons/android-chrome-192x192.png`, alt: "", className: "size-14 rounded-2xl" }), _jsxs("div", { className: "text-sm", children: [_jsxs("p", { className: "text-base font-semibold", children: ["T\u00E1 Quanto v", __APP_VERSION__] }), _jsxs("p", { className: "text-fg-secondary", children: ["De cora\u00E7\u00E3o brasileiro \u00A9 Kevito ", new Date().getFullYear()] })] })] }) })] })] }));
}
function Toggle({ icon, label, note, checked, onChange }) {
    return (_jsxs("button", { type: "button", role: "switch", "aria-checked": checked, onClick: () => onChange(!checked), className: "group flex min-h-11 w-full items-center gap-3 rounded-full px-3 py-1 text-left active:bg-holo", children: [_jsx(Icon, { name: icon }), _jsxs("span", { className: "flex-1", children: [_jsx("span", { className: "block text-base", children: label }), note && _jsx("span", { className: "block text-xs text-fg-disabled", children: note })] }), _jsx("span", { "aria-hidden": true, className: `relative h-7 w-12 shrink-0 rounded-full transition-[background-color,transform] duration-200 group-active:z-30 group-active:scale-150 ${checked ? "bg-accent" : "bg-holo ring-1 ring-stroke ring-inset"}`, children: _jsx(motion.span, { className: "absolute top-1 left-1 size-5 rounded-full bg-raised shadow-tq", animate: { x: checked ? 20 : 0 }, transition: { type: "spring", stiffness: 600, damping: 36 } }) })] }));
}
