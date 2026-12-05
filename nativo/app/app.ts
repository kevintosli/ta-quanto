import { Application, Color, Frame, Page, type View } from "@nativescript/core";
import { HapticsPanel } from "./haptics-panel";
import { TapticHaptics } from "./taptic-haptics";
import { WebShell } from "./web-shell";

/** The published web app: the shell always shows its latest version. */
const SITE = "https://kevintosli.github.io/ta-quanto/";

const haptics = new TapticHaptics();

/** The web app; if it can't open here, buttons to feel each vibration. */
function createContent(): View {
  try {
    return new WebShell(SITE, haptics).view;
  } catch (error) {
    return new HapticsPanel(haptics, error instanceof Error ? error.message : String(error)).view;
  }
}

function createPage(): Page {
  const page = new Page();
  page.actionBarHidden = true;
  page.statusBarStyle = "light"; // white status bar text over the black app
  page.backgroundColor = new Color("#000000");
  page.iosOverflowSafeArea = true;
  page.content = createContent();
  return page;
}

Application.run({
  create: () => {
    haptics.warmUp();
    const frame = new Frame();
    frame.navigate({ create: createPage, animated: false });
    return frame;
  },
});
