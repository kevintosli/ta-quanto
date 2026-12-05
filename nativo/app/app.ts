import { Application, Color, Frame, Page } from "@nativescript/core";
import { TapticHaptics } from "./taptic-haptics";
import { WebShell } from "./web-shell";

/** The published web app: the shell always shows its latest version. */
const SITE = "https://kevintosli.github.io/ta-quanto/";

const haptics = new TapticHaptics();

function createPage(): Page {
  const page = new Page();
  page.actionBarHidden = true;
  page.statusBarStyle = "light"; // white status bar text over the black app
  page.backgroundColor = new Color("#000000");
  page.iosOverflowSafeArea = true;
  page.content = new WebShell(SITE, haptics).view;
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
