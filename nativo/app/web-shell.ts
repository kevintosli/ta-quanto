import { Color, Placeholder, type CreateViewEventData } from "@nativescript/core";
import type { TapticHaptics } from "./taptic-haptics";

/** Name of the message channel from the page to the app. */
const CHANNEL = "tqHaptics";

/**
 * Runs in the page before its own scripts. The web app vibrates through
 * navigator.vibrate (Android has it, iOS doesn't): give it one that hands
 * the pattern to the app, which plays it on the Taptic Engine. The web app
 * needs no change, and Ajustes then shows vibration as available.
 */
const VIBRATE_BRIDGE = `(function () {
  var channel = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.${CHANNEL};
  if (!channel) return;
  Object.defineProperty(Navigator.prototype, "vibrate", {
    configurable: true,
    writable: true,
    value: function (pattern) {
      var list = Array.isArray(pattern) ? pattern : [pattern];
      channel.postMessage(JSON.stringify(list.map(Number)));
      return true;
    },
  });
})();`;

/** Receives the patterns posted by VIBRATE_BRIDGE. */
let receiver: ((pattern: number[]) => void) | null = null;

@NativeClass()
class VibrateMessageHandler extends NSObject implements WKScriptMessageHandler {
  static ObjCProtocols = [WKScriptMessageHandler];

  userContentControllerDidReceiveScriptMessage(_controller: WKUserContentController, message: WKScriptMessage): void {
    try {
      const pattern: unknown = JSON.parse(String(message.body));
      if (Array.isArray(pattern)) receiver?.(pattern.map(Number));
    } catch {
      // not one of ours
    }
  }
}

/**
 * The Tá Quanto web app filling the screen, as it does when added to the
 * home screen, with its vibration played by the app: a WKWebView set up
 * with the bridge before it loads anything. Inside the NativeScript Preview
 * app web views fail to start ("sandbox_extension_issue_file failed for /"),
 * so app.ts opens this only when asked; the native TestPad comes first.
 */
export class WebShell {
  readonly view = new Placeholder();
  private readonly handler = VibrateMessageHandler.new() as VibrateMessageHandler;

  constructor(
    private readonly site: string,
    haptics: TapticHaptics
  ) {
    receiver = (pattern) => haptics.play(pattern);
    const web = this.createWebView();
    this.view.iosOverflowSafeArea = true;
    this.view.backgroundColor = new Color("#000000");
    this.view.on("creatingView", (args: CreateViewEventData) => {
      args.view = web;
    });
  }

  private createWebView(): WKWebView {
    const content = WKUserContentController.new();
    content.addUserScript(
      WKUserScript.alloc().initWithSourceInjectionTimeForMainFrameOnly(VIBRATE_BRIDGE, WKUserScriptInjectionTime.AtDocumentStart, true)
    );
    content.addScriptMessageHandlerName(this.handler, CHANNEL);
    const configuration = WKWebViewConfiguration.new();
    configuration.userContentController = content;
    configuration.allowsInlineMediaPlayback = true;

    const web = WKWebView.alloc().initWithFrameConfiguration(CGRectZero, configuration);
    // Black behind the page and no rubber-band bounce, like the web app; the
    // page draws under the status bar and home indicator (viewport-fit=cover)
    web.opaque = false;
    web.backgroundColor = UIColor.blackColor;
    web.scrollView.backgroundColor = UIColor.blackColor;
    web.scrollView.bounces = false;
    web.scrollView.contentInsetAdjustmentBehavior = UIScrollViewContentInsetAdjustmentBehavior.Never;
    // Lets Safari on a Mac inspect the page (Develop menu), for debugging
    if (web.respondsToSelector("setInspectable:")) web.inspectable = true;

    web.loadRequest(NSURLRequest.requestWithURL(NSURL.URLWithString(this.site)));
    return web;
  }
}
