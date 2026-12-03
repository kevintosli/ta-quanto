import { SwipeToConfirm } from "../../ui/SwipeToConfirm";

type Props = { onFinish: () => void; onTap: () => void };

/** With the keypad closed: slide to finish the purchase. */
export function FinishBar({ onFinish, onTap }: Props) {
  return (
    <tq-finish-bar className="flex flex-col items-center gap-3 px-4">
      <SwipeToConfirm label="Deslize para finalizar" icon="cart" onConfirm={onFinish} onTap={onTap} />
      <p className="text-xs text-fg-disabled">A compra fica guardada no Histórico</p>
    </tq-finish-bar>
  );
}
