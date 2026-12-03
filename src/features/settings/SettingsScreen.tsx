import { motion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { Feedback } from "../../services/Feedback";
import { soundEngine, type AudioStatus } from "../../services/SoundEngine";
import { useStore } from "../../state/store";
import { Icon, type IconName } from "../../ui/Icon";
import { SheetHeader } from "../../ui/SheetHeader";

const AUDIO_STATUS_TEXT: Record<AudioStatus, string> = {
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

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6 first:mt-0">
      <h2 className="mb-2 px-5 text-sm text-fg-secondary">{title}</h2>
      <div className="rounded-[28px] bg-card py-1 pr-2 pl-1">{children}</div>
    </section>
  );
}

export function SettingsScreen() {
  const { state, dispatch, notify, feedback } = useStore();
  const { haptics, sound } = state.settings;
  const [confirmClear, setConfirmClear] = useState(false);
  const [testStatus, setTestStatus] = useState<AudioStatus | null>(null);

  // The "delete history" confirmation expires after a few seconds
  useEffect(() => {
    if (!confirmClear) return;
    const timer = window.setTimeout(() => setConfirmClear(false), 4000);
    return () => window.clearTimeout(timer);
  }, [confirmClear]);

  return (
    <tq-settings className="relative flex min-h-0 flex-1 flex-col">
      <SheetHeader title="Ajustes" detail="Toque, som e dados" />
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-2"
        style={{ paddingBottom: "calc(var(--tq-bottom) + 24px)" }}
      >

      <Section title="Toque e som">
        <Toggle
          icon="vibrate"
          label="Vibrar ao ajustar quantidade"
          note={Feedback.canVibrate ? undefined : "Este aparelho não vibra pelo navegador"}
          checked={haptics}
          onChange={(on) => {
            dispatch({ type: "settings", settings: { haptics: on } });
            if (on && Feedback.canVibrate) navigator.vibrate(15);
          }}
        />
        <Toggle
          icon="music"
          label="Sons do teclado e quantidade"
          note="Clique nas teclas e um tique a cada número"
          checked={sound}
          onChange={(on) => {
            dispatch({ type: "settings", settings: { sound: on } });
            if (on) playSample();
          }}
        />
        <button
          type="button"
          onClick={() => {
            playSample();
            window.setTimeout(() => setTestStatus(soundEngine.status()), 80);
          }}
          className="flex min-h-14 w-full items-center gap-3 rounded-full px-4 text-left active:bg-holo"
        >
          <Icon name="volume" />
          <span className="flex-1">
            <span className="block text-base">Testar som</span>
            {testStatus && (
              <span className="block text-xs text-fg-disabled" role="status">
                {AUDIO_STATUS_TEXT[testStatus]}
              </span>
            )}
          </span>
        </button>
      </Section>

      <Section title="Dados">
        <button
          type="button"
          disabled={state.history.length === 0}
          onClick={() => {
            if (!confirmClear) {
              setConfirmClear(true);
              feedback.vibrate(10);
              return;
            }
            setConfirmClear(false);
            dispatch({ type: "history/clear" });
            notify({ kind: "info", text: "Histórico apagado", undoable: true });
          }}
          className={`flex min-h-14 w-full items-center gap-3 rounded-full px-4 text-left transition-colors disabled:text-fg-disabled ${
            confirmClear ? "bg-destructive text-on-brand" : "text-destructive active:bg-holo"
          }`}
        >
          <Icon name="trash" />
          <span className="flex-1">
            {state.history.length === 0
              ? "Nenhuma compra no histórico"
              : confirmClear
                ? "Toque de novo para apagar"
                : `Apagar histórico (${state.history.length} ${state.history.length === 1 ? "compra" : "compras"})`}
          </span>
        </button>
        <p className="px-4 pt-1 pb-3 text-xs text-fg-disabled">
          Seus dados ficam só neste aparelho.
        </p>
      </Section>

      <Section title="Sobre">
        <div className="flex items-center gap-4 px-4 py-3">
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
    </tq-settings>
  );
}

type ToggleProps = {
  icon: IconName;
  label: string;
  note?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

function Toggle({ icon, label, note, checked, onChange }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="group flex min-h-14 w-full items-center gap-3 rounded-full px-4 py-2 text-left active:bg-holo"
    >
      <Icon name={icon} />
      <span className="flex-1">
        <span className="block text-base">{label}</span>
        {note && <span className="block text-xs text-fg-disabled">{note}</span>}
      </span>
      <span
        aria-hidden
        className={`relative h-8 w-13 shrink-0 rounded-full transition-[background-color,transform] duration-200 group-active:z-30 group-active:scale-125 ${
          checked ? "bg-brand" : "bg-key-fn"
        }`}
      >
        <motion.span
          className="absolute top-0.5 left-0.5 size-7 rounded-full bg-white shadow-tq"
          animate={{ x: checked ? 20 : 0 }}
          transition={{ type: "spring", stiffness: 600, damping: 36 }}
        />
      </span>
    </button>
  );
}
