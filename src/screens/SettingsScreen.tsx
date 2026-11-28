import { Highlight, HighlightItem } from "@animate-ui/react/primitives/effects/highlight";
import { motion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { Icon } from "../components/Icon";
import { ScreenHeader } from "../components/ScreenHeader";
import { useStore } from "../state/store";
import type { Theme } from "../state/types";

const THEMES: { value: Theme; label: string }[] = [
  { value: "system", label: "Automático" },
  { value: "light", label: "Claro" },
  { value: "dark", label: "Escuro" },
];

const canVibrate = typeof navigator !== "undefined" && "vibrate" in navigator;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mx-5 mt-6 first:mt-0">
      <h2 className="mb-2 px-3 text-sm text-fg-secondary">{title}</h2>
      <div className="rounded-3xl bg-card p-2">{children}</div>
    </section>
  );
}

export function SettingsScreen() {
  const { state, dispatch, notify, vibrate } = useStore();
  const { theme, haptics } = state.settings;
  const [confirmClear, setConfirmClear] = useState(false);

  // The "delete history" confirmation expires after a few seconds
  useEffect(() => {
    if (!confirmClear) return;
    const timer = window.setTimeout(() => setConfirmClear(false), 4000);
    return () => window.clearTimeout(timer);
  }, [confirmClear]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ScreenHeader title="Ajustes" />
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-1 pb-8">

      <Section title="Aparência">
        <div role="radiogroup" aria-label="Tema" className="relative">
          <Highlight
            controlledItems
            value={theme}
            hover={false}
            click={false}
            className="inset-0 rounded-full bg-accent"
            transition={{ type: "spring", stiffness: 420, damping: 36 }}
          >
            <div className="grid grid-cols-3 gap-1">
              {THEMES.map((option) => (
                <HighlightItem key={option.value} value={option.value} className="relative">
                    <button
                      type="button"
                      role="radio"
                      aria-checked={theme === option.value}
                      onClick={() => dispatch({ type: "settings", settings: { theme: option.value } })}
                      className={`relative z-[1] h-11 w-full rounded-full text-[15px] transition-colors ${
                        theme === option.value ? "font-semibold text-on-accent" : "text-fg"
                      }`}
                    >
                      {option.label}
                    </button>
                </HighlightItem>
              ))}
            </div>
          </Highlight>
        </div>
      </Section>

      <Section title="Toque">
        <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-full px-3">
          <Icon name="vibration" size={24} />
          <span className="flex-1">
            <span className="block text-base">Vibrar ao ajustar a quantidade</span>
            {!canVibrate && (
              <span className="block text-xs text-fg-disabled">Este aparelho não vibra pelo navegador</span>
            )}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={haptics}
            aria-label="Vibrar ao ajustar a quantidade"
            onClick={() => {
              dispatch({ type: "settings", settings: { haptics: !haptics } });
              if (!haptics && canVibrate) navigator.vibrate(15);
            }}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
              haptics ? "bg-accent" : "bg-holo ring-1 ring-stroke ring-inset"
            }`}
          >
            <motion.span
              className="absolute top-1 left-1 size-5 rounded-full bg-card shadow-tq"
              animate={{ x: haptics ? 20 : 0 }}
              transition={{ type: "spring", stiffness: 600, damping: 36 }}
            />
          </button>
        </label>
      </Section>

      <Section title="Dados">
        <button
          type="button"
          disabled={state.history.length === 0}
          onClick={() => {
            if (!confirmClear) {
              setConfirmClear(true);
              vibrate(10);
              return;
            }
            setConfirmClear(false);
            dispatch({ type: "history/clear" });
            notify({ kind: "info", text: "Histórico apagado", undoable: true });
          }}
          className={`flex min-h-11 w-full items-center gap-3 rounded-full px-3 text-left transition-colors disabled:text-fg-disabled ${
            confirmClear ? "bg-destructive text-on-toast" : "text-destructive active:bg-holo"
          }`}
        >
          <Icon name="delete" size={24} />
          <span className="flex-1">
            {state.history.length === 0
              ? "Nenhuma compra no histórico"
              : confirmClear
                ? "Toque de novo para apagar"
                : `Apagar histórico (${state.history.length} ${state.history.length === 1 ? "compra" : "compras"})`}
          </span>
        </button>
        <p className="px-3 pt-1 pb-2 text-xs text-fg-disabled">
          Seus dados ficam só neste aparelho, no navegador.
        </p>
      </Section>

      <Section title="Sobre">
        <div className="flex items-center gap-4 px-3 py-2">
          <img
            draggable={false}
            src={`${import.meta.env.BASE_URL}img/icons/android-chrome-192x192.png`}
            alt=""
            className="size-14 rounded-2xl"
          />
          <div className="text-sm">
            <p className="text-base font-semibold">Tá Quanto v{__APP_VERSION__}</p>
            <p className="text-fg-secondary">De coração brasileiro © Kevito {new Date().getFullYear()}</p>
          </div>
        </div>
      </Section>
      </div>
    </div>
  );
}
