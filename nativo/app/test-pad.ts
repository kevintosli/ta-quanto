import { Button, Color, GridLayout, Label, StackLayout, type TouchGestureEventData } from "@nativescript/core";
import type { TapticHaptics } from "./taptic-haptics";

/**
 * The vibration of each moment, as the web app works it out from its sound
 * (hapticPattern in src/services/SoundEngine.ts).
 */
const VIBRATION = {
  key: [10],
  erase: [18],
  step: [24],
  finish: [10, 80, 10],
} as const;

type Tone = "digit" | "function" | "accent";
type PadKey = { text: string; tone: Tone; press: () => void };

const COLORS: Record<Tone, { fill: string; text: string }> = {
  digit: { fill: "#27272a", text: "#fafafa" },
  function: { fill: "#52525b", text: "#fafafa" },
  accent: { fill: "#9ae600", text: "#18181b" },
};

const KEY_HEIGHT = 72;
const GAP = 12;
const MAX_CENTS = 99_999_999;

/**
 * The app's number pad, native: each key vibrates as in the web app, the
 * moment the finger touches it. For feeling the vibrations where the Preview
 * app can't show the web page.
 */
export class TestPad {
  readonly view = new GridLayout();
  private cents = 0;
  private units = 1;
  private readonly price = new Label();
  private readonly quantity = new Label();
  private clearKey: Button | null = null;

  constructor(
    private readonly haptics: TapticHaptics,
    openWebApp: () => void
  ) {
    this.view.rows = "*, auto, auto, auto";
    this.view.padding = `0 16 16 16`;
    this.view.backgroundColor = new Color("#000000");

    this.view.addChild(this.display());
    const pad = this.pad();
    GridLayout.setRow(pad, 1);
    this.view.addChild(pad);
    const finish = this.wideButton("Finalizar compra", "#18181b", () => this.vibrate("finish"));
    GridLayout.setRow(finish, 2);
    this.view.addChild(finish);
    const web = this.wideButton("Abrir o Tá Quanto (página web)", "#000000", openWebApp);
    web.color = new Color("#a1a1aa");
    GridLayout.setRow(web, 3);
    this.view.addChild(web);
    this.render();
  }

  private vibrate(moment: keyof typeof VIBRATION) {
    this.haptics.play(VIBRATION[moment]);
  }

  private display(): StackLayout {
    const box = new StackLayout();
    box.verticalAlignment = "bottom";
    box.paddingBottom = 24;
    const hint = new Label();
    hint.text = "Toque nas teclas para sentir a vibração. O ✓ não vibra, como no app.";
    hint.textWrap = true;
    hint.fontSize = 15;
    hint.color = new Color("#a1a1aa");
    hint.marginBottom = 32;
    box.addChild(hint);
    this.quantity.fontSize = 18;
    this.quantity.color = new Color("#a1a1aa");
    this.quantity.horizontalAlignment = "right";
    box.addChild(this.quantity);
    this.price.fontSize = 56;
    this.price.color = new Color("#fafafa");
    this.price.horizontalAlignment = "right";
    box.addChild(this.price);
    return box;
  }

  private keys(): PadKey[][] {
    const digit = (n: number): PadKey => ({ text: String(n), tone: "digit", press: () => this.type(n) });
    return [
      [{ text: "⌫", tone: "function", press: () => this.erase() }, digit(7), digit(8), digit(9)],
      [{ text: "+", tone: "function", press: () => this.step(1) }, digit(4), digit(5), digit(6)],
      [{ text: "−", tone: "function", press: () => this.step(-1) }, digit(1), digit(2), digit(3)],
      [
        { text: "C", tone: "function", press: () => this.clear() },
        { text: "00", tone: "digit", press: () => this.type(0, 2) },
        digit(0),
        { text: "✓", tone: "accent", press: () => this.add() },
      ],
    ];
  }

  private pad(): GridLayout {
    const grid = new GridLayout();
    grid.columns = "*, *, *, *";
    grid.rows = Array(4).fill(KEY_HEIGHT + GAP).join(", ");
    grid.margin = `0 ${-GAP / 2}`;
    this.keys().forEach((row, r) =>
      row.forEach((key, c) => {
        const button = new Button();
        button.text = key.text;
        button.fontSize = 30;
        button.height = KEY_HEIGHT;
        button.borderRadius = KEY_HEIGHT / 2;
        button.margin = `${GAP / 2}`;
        button.color = new Color(COLORS[key.tone].text);
        button.backgroundColor = new Color(COLORS[key.tone].fill);
        // Like the app's keys: act (and vibrate) as the finger goes down
        button.on("touch", (args) => {
          if ((args as TouchGestureEventData).action === "down") key.press();
        });
        if (key.text === "C") this.clearKey = button;
        GridLayout.setRow(button, r);
        GridLayout.setColumn(button, c);
        grid.addChild(button);
      })
    );
    return grid;
  }

  private wideButton(text: string, fill: string, tap: () => void): Button {
    const button = new Button();
    button.text = text;
    button.fontSize = 17;
    button.height = 56;
    button.borderRadius = 28;
    button.marginTop = 12;
    button.color = new Color("#fafafa");
    button.backgroundColor = new Color(fill);
    button.on(Button.tapEvent, tap);
    return button;
  }

  private type(digit: number, times = 1) {
    this.vibrate("key");
    for (let i = 0; i < times; i++) {
      const next = this.cents * 10 + digit;
      if (next <= MAX_CENTS) this.cents = next;
    }
    this.render();
  }

  private erase() {
    this.vibrate("erase");
    this.cents = Math.floor(this.cents / 10);
    this.render();
  }

  /** C clears the price; with nothing typed it is AC and resets everything. */
  private clear() {
    this.vibrate("erase");
    if (this.cents > 0) this.cents = 0;
    else this.units = 1;
    this.render();
  }

  private step(direction: 1 | -1) {
    const next = Math.min(99, Math.max(1, this.units + direction));
    if (next === this.units) return;
    this.vibrate("step");
    this.units = next;
    this.render();
  }

  private add() {
    this.cents = 0;
    this.units = 1;
    this.render();
  }

  private render() {
    const reais = Math.floor(this.cents / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    this.price.text = `${reais},${String(this.cents % 100).padStart(2, "0")}`;
    this.quantity.text = `${this.units} ${this.units === 1 ? "unidade" : "unidades"}`;
    if (this.clearKey) this.clearKey.text = this.cents > 0 || this.units > 1 ? "C" : "AC";
  }
}
