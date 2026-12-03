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

type RowProps = {
  icon: IconName;
  label: string;
  note?: ReactNode;
  /** Label colour (Content/Highlight unless given). */
  tone?: string;
  trailing?: ReactNode;
};

/** A settings line (Figma "Item de ajuste"): icon, label, optional note and a control. */
function RowContent({ icon, label, note, tone = "text-fg-highlight", trailing }: RowProps) {
  return (
    <>
      <Icon name={icon} />
      <span className="min-w-0 flex-1">
        <span className={`block text-base ${tone}`}>{label}</span>
        {note && <span className="block text-xs text-fg-disabled">{note}</span>}
      </span>
      {trailing}
    </>
  );
}

const ROW = "flex min-h-14 w-full items-center gap-3 rounded-full py-2.5 pr-3 pl-4 text-left";

export function SettingsScreen() {
  const { state, dispatch, notify, feedback } = useStore();
  const { haptics, sound } = state.settings;
  const [confirmClear, setConfirmClear] = useState(false);
  const [testStatus, setTestStatus] = useState<AudioStatus | null>(null);
  const noHistory = state.history.length === 0;

  // The "delete history" confirmation expires after a few seconds
  useEffect(() => {
    if (!confirmClear) return;
    const timer = window.setTimeout(() => setConfirmClear(false), 4000);
    return () => window.clearTimeout(timer);
  }, [confirmClear]);

  return (
    <tq-settings className="relative flex min-h-0 flex-1 flex-col">
      <SheetHeader title="Ajustes" />
      <div
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-2"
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
            className={`${ROW} active:bg-holo`}
          >
            <RowContent
              icon="volume"
              label="Testar som"
              note={testStatus && <span role="status">{AUDIO_STATUS_TEXT[testStatus]}</span>}
            />
          </button>
        </Section>

        <Section title="Dados">
          <button
            type="button"
            disabled={noHistory}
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
            className={`${ROW} transition-colors ${confirmClear ? "bg-destructive text-on-brand" : "text-destructive active:bg-holo disabled:text-fg-disabled"}`}
          >
            <RowContent
              icon="trash"
              label={confirmClear ? "Toque de novo para apagar" : "Apagar histórico"}
              tone=""
              note={
                confirmClear ? undefined : noHistory ? "Nenhuma compra guardada" : "As compras guardadas somem deste aparelho"
              }
            />
          </button>
        </Section>

        <Section title="Sobre">
          <div className={ROW}>
            <RowContent icon="info" label={`Tá Quanto v${__APP_VERSION__}${import.meta.env.MODE === "teste" ? " · teste" : ""}`} note={`De coração brasileiro © Kevito ${new Date().getFullYear()}`} />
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
      className={`group ${ROW} active:bg-holo`}
    >
      <RowContent
        icon={icon}
        label={label}
        note={note}
        trailing={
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
        }
      />
    </button>
  );
}
