import { Button, Color, Label, ScrollView, StackLayout } from "@nativescript/core";
import type { TapticHaptics } from "./taptic-haptics";

/** The web app's patterns (hapticPattern in src/services/SoundEngine.ts). */
const SAMPLES: readonly (readonly [string, readonly number[]])[] = [
  ["Tecla", [10]],
  ["Apagar", [18]],
  ["Quantidade", [24]],
  ["Finalizar", [10, 80, 10]],
];

/**
 * Shown when the web page can't open: a button per moment of the app, each
 * playing its vibration, and the reason the page didn't open.
 */
export class HapticsPanel {
  readonly view = new ScrollView();

  constructor(haptics: TapticHaptics, problem: string) {
    const column = new StackLayout();
    column.padding = "72 24 24 24";

    const title = new Label();
    title.text = "Testar vibração";
    title.fontSize = 32;
    title.color = new Color("#fafafa");
    title.marginBottom = 24;
    column.addChild(title);

    for (const [name, pattern] of SAMPLES) {
      const button = new Button();
      button.text = name;
      button.fontSize = 20;
      button.height = 64;
      button.borderRadius = 32;
      button.marginBottom = 12;
      button.color = new Color("#fafafa");
      button.backgroundColor = new Color("#27272a");
      button.on(Button.tapEvent, () => haptics.play(pattern));
      column.addChild(button);
    }

    const note = new Label();
    note.text = `A página do Tá Quanto não abriu aqui: ${problem}`;
    note.textWrap = true;
    note.fontSize = 14;
    note.marginTop = 24;
    note.color = new Color("#a1a1aa");
    column.addChild(note);

    this.view.content = column;
  }
}
