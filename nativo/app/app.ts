import { Application, Color, Frame, Page } from "@nativescript/core";
import { TapticHaptics } from "./taptic-haptics";
import { TestPad } from "./test-pad";
import { WebShell } from "./web-shell";

/** The published web app: the shell always shows its latest version. */
const SITE = "https://kevintosli.github.io/ta-quanto/";

const haptics = new TapticHaptics();
const frame = new Frame();

function blackPage(): Page {
  const page = new Page();
  page.actionBarHidden = true;
  page.statusBarStyle = "light"; // white status bar text over the black app
  page.backgroundColor = new Color("#000000");
  return page;
}

/** First screen: the native pad, which works in the Preview app. */
function padPage(): Page {
  const page = blackPage();
  page.content = new TestPad(haptics, () => frame.navigate({ create: webPage })).view;
  return page;
}

/** The web app itself, filling the screen. */
function webPage(): Page {
  const page = blackPage();
  page.iosOverflowSafeArea = true;
  page.content = new WebShell(SITE, haptics).view;
  return page;
}

Application.run({
  create: () => {
    haptics.warmUp();
    frame.navigate({ create: padPage, animated: false });
    return frame;
  },
});
