# Tá Quanto para iPhone: prompt para o Xcode

## Antes de colar o prompt

1. No Xcode: **File › New › Project › iOS › App**.
   - Product Name: `TaQuanto`
   - Interface: **SwiftUI**, Language: **Swift**, Storage: **None**, sem testes.
   - Salve dentro da pasta `ios/` deste repositório.
2. Em **Signing & Capabilities**, escolha o seu Team (o Apple ID serve).
3. Abra o assistente de código do Xcode e cole tudo da seção **Prompt** abaixo.
4. Ícone (opcional): arraste `branding/app-icon.png` (1024 × 1024) para
   **Assets › AppIcon**.

---

## Prompt

Crie o app iOS "Tá Quanto" neste projeto SwiftUI. O app mostra o web app
publicado em https://kevintosli.github.io/ta-quanto/ numa WKWebView que ocupa a
tela inteira, e toca no Taptic Engine a vibração que o web app pede. O site
não muda: o app injeta na página um `navigator.vibrate` (o Safari do iPhone
não tem) que entrega cada padrão de vibração ao app pelo canal `tqHaptics`.

Como a vibração funciona: o web app calcula a vibração a partir de cada som
que toca, no formato de `navigator.vibrate` (`[pulso, pausa, pulso, …]` em
ms). Um pulso mais longo representa um som mais grave e pesado. Cada pulso
vira um toque transiente do Core Haptics: quanto mais longo, mais forte
(intensidade 0,55 → 0,95) e menos seco (nitidez 0,85 → 0,10), entre 6 e 24 ms.
Os padrões que o site envia são estes:

| Momento | Padrão |
| --- | --- |
| Tecla | `[10]` |
| Apagar, C/AC | `[18]` |
| Quantidade ±1 | `[24]` |
| Finalizar | `[10, 80, 10]` |

Faça assim:

1. Crie os quatro arquivos abaixo exatamente como estão. Substitua o arquivo
   `@main` gerado pelo template (`TaQuantoApp.swift`) e apague `ContentView.swift`.
2. No target **TaQuanto**:
   - Minimum Deployments: iOS 17.0.
   - Device Orientation: só **Portrait**, só iPhone.
   - Display Name: `Tá Quanto`.
   - Status bar com texto claro: o app força o modo escuro.
3. Compile. Se algo não compilar, corrija mantendo o comportamento descrito
   aqui, sem mudar os valores dos padrões, da intensidade e da nitidez.

Requisitos que o código já cumpre e que precisam continuar valendo:

- A WebView ocupa a tela toda, inclusive embaixo da barra de status e do
  indicador de início. A página cuida das margens com `viewport-fit=cover` e
  `env(safe-area-inset-*)`.
- Fundo preto, sem o efeito elástico de rolagem.
- O teclado do iPhone não redimensiona a view, porque a página usa
  `visualViewport`.
- Os sons do app (Web Audio) usam a sessão de áudio `.ambient`. Eles se
  misturam com a música da pessoa e respeitam a chave de silêncio.
- Links para fora do site abrem no Safari.
- Sem internet, aparece uma página "Sem conexão" que tenta de novo ao tocar.
- Em DEBUG, a página pode ser inspecionada pelo Safari do Mac
  (`isInspectable`).

### TaQuantoApp.swift

```swift
import AVFoundation
import SwiftUI

@main
struct TaQuantoApp: App {
    /// The published web app: the app always shows its latest version.
    private static let site = URL(string: "https://kevintosli.github.io/ta-quanto/")!

    private let haptics = TapticHaptics()

    init() {
        // Interface sounds: mix with the person's music and follow the silent switch
        try? AVAudioSession.sharedInstance().setCategory(.ambient)
        haptics.warmUp()
    }

    var body: some Scene {
        WindowGroup {
            TaQuantoWebView(site: Self.site, haptics: haptics)
                .ignoresSafeArea()
                .background(Color.black)
                .preferredColorScheme(.dark)
        }
    }
}
```

### TaQuantoWebView.swift

```swift
import SwiftUI
import WebKit

/// The Tá Quanto web app filling the screen, as it does when added to the home
/// screen, with its vibration played by the app.
struct TaQuantoWebView: UIViewRepresentable {
    let site: URL
    let haptics: TapticHaptics

    func makeCoordinator() -> Navigator {
        Navigator(site: site)
    }

    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        VibrateBridge(haptics: haptics).install(in: configuration.userContentController)

        let web = WKWebView(frame: .zero, configuration: configuration)
        web.navigationDelegate = context.coordinator
        // Black behind the page and no rubber-band bounce, like the web app.
        // The page draws under the status bar and home indicator itself
        // (viewport-fit=cover and env(safe-area-inset-*)).
        web.isOpaque = false
        web.backgroundColor = .black
        web.scrollView.backgroundColor = .black
        web.scrollView.bounces = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        #if DEBUG
        web.isInspectable = true // Safari on the Mac › Develop menu
        #endif
        context.coordinator.load(in: web)
        return web
    }

    func updateUIView(_ web: WKWebView, context: Context) {}
}

/// Keeps the app on the site (other links open in Safari) and shows a page
/// to try again when there is no connection.
@MainActor
final class Navigator: NSObject, WKNavigationDelegate {
    /// Link of the "try again" page.
    private static let retryScheme = "taquanto"

    private static let offlinePage = """
    <!doctype html>
    <html lang="pt-BR">
    <head>
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <style>
      html, body { margin: 0; height: 100%; background: #000; color: #fafafa; font: 17px -apple-system, system-ui, sans-serif; }
      a { display: flex; height: 100%; padding: 0 32px; box-sizing: border-box; flex-direction: column; align-items: center; justify-content: center; gap: 8px; color: inherit; text-decoration: none; text-align: center; }
      small { color: #a1a1aa; font-size: 15px; }
    </style>
    </head>
    <body>
      <a href="\(retryScheme)://retry">
        <strong>Sem conexão</strong>
        <small>O Tá Quanto precisa de internet para abrir. Toque para tentar de novo.</small>
      </a>
    </body>
    </html>
    """

    private let site: URL

    init(site: URL) {
        self.site = site
    }

    func load(in web: WKWebView) {
        web.load(URLRequest(url: site))
    }

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction) async -> WKNavigationActionPolicy {
        guard let url = navigationAction.request.url else { return .allow }
        if url.scheme == Self.retryScheme {
            Task { self.load(in: webView) }
            return .cancel
        }
        // The site, the offline page (about:blank) and data: URLs stay here
        guard let host = url.host, host != site.host else { return .allow }
        _ = await UIApplication.shared.open(url)
        return .cancel
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: any Error) {
        guard (error as NSError).code != NSURLErrorCancelled else { return }
        webView.loadHTMLString(Self.offlinePage, baseURL: nil)
    }
}
```

### VibrateBridge.swift

```swift
import WebKit

/// Gives the web page a `navigator.vibrate` (Android has one, iOS doesn't) that
/// hands each pattern to the app, which plays it on the Taptic Engine. The web
/// app needs no change, and its Ajustes then show vibration as available.
@MainActor
final class VibrateBridge: NSObject, WKScriptMessageHandler {
    /// Name of the message channel from the page to the app.
    static let channel = "tqHaptics"

    /// Runs in the page before its own scripts.
    private static let script = WKUserScript(
        source: #"""
        (function () {
          var channel = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.\#(channel);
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
        })();
        """#,
        injectionTime: .atDocumentStart,
        forMainFrameOnly: true
    )

    private let haptics: TapticHaptics

    init(haptics: TapticHaptics) {
        self.haptics = haptics
    }

    /// Adds the script and the channel to a web view's configuration.
    func install(in content: WKUserContentController) {
        content.addUserScript(Self.script)
        content.add(self, name: Self.channel)
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == Self.channel,
              let json = (message.body as? String)?.data(using: .utf8),
              let pattern = try? JSONDecoder().decode([Double].self, from: json)
        else { return }
        haptics.play(pattern)
    }
}
```

### TapticHaptics.swift

```swift
import CoreHaptics
import UIKit

/// Plays vibration patterns on the iPhone's Taptic Engine.
///
/// The patterns are the ones `navigator.vibrate` takes (`[pulse, pause, pulse, …]`
/// in ms). The web app works each one out from the sound it plays, so a longer
/// pulse stands for a heavier, deeper sound. Each pulse becomes one tap, stronger
/// and duller the longer it is: a key is light and crisp (`[10]`), erasing softer
/// and deeper (`[18]`), a quantity step a dull knock (`[24]`), finishing two
/// crisp taps (`[10, 80, 10]`).
@MainActor
final class TapticHaptics {
    private struct Pulse {
        /// Start, in seconds from the beginning of the pattern.
        let at: TimeInterval
        /// Length in ms, as the web app sent it.
        let ms: Double
    }

    /// Pulse lengths the web app sends: from a dry key click to the wooden "tock".
    private static let shortest = 6.0
    private static let longest = 24.0

    private lazy var engine: CHHapticEngine? = Self.makeEngine()
    private lazy var fallback = UIImpactFeedbackGenerator(style: .rigid)

    /// Start the engine early, so the first tap isn't late.
    func warmUp() {
        try? engine?.start()
    }

    func play(_ pattern: [Double]) {
        let pulses = Self.pulses(pattern)
        guard !pulses.isEmpty else { return }
        if !playCoreHaptics(pulses) { playImpacts(pulses) }
    }

    /// `[pulse, pause, pulse, …]` → each pulse with its start time.
    private static func pulses(_ pattern: [Double]) -> [Pulse] {
        var pulses: [Pulse] = []
        var at = 0.0
        for (index, ms) in pattern.enumerated() where ms.isFinite && ms >= 0 {
            if index.isMultiple(of: 2), ms > 0 { pulses.append(Pulse(at: at / 1000, ms: ms)) }
            at += ms
        }
        return pulses
    }

    /// 0 for the shortest pulse, 1 for the longest.
    private static func weight(_ ms: Double) -> Double {
        min(1, max(0, (ms - shortest) / (longest - shortest)))
    }

    /// Longer pulses (heavier sounds) tap harder…
    private static func intensity(_ ms: Double) -> Float {
        Float(0.55 + 0.4 * weight(ms))
    }

    /// …and duller: sharpness follows the pitch of the sound.
    private static func sharpness(_ ms: Double) -> Float {
        Float(0.85 - 0.75 * weight(ms))
    }

    private static func makeEngine() -> CHHapticEngine? {
        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics,
              let engine = try? CHHapticEngine()
        else { return nil }
        engine.playsHapticsOnly = true
        return engine
    }

    /// The whole pattern as one Core Haptics pattern: exact timing.
    private func playCoreHaptics(_ pulses: [Pulse]) -> Bool {
        guard let engine else { return false }
        do {
            // Does nothing if it is running; restarts it after iOS stopped it
            // (app in the background, audio interruption) or reset it
            try engine.start()
            let events = pulses.map { pulse in
                CHHapticEvent(
                    eventType: .hapticTransient,
                    parameters: [
                        CHHapticEventParameter(parameterID: .hapticIntensity, value: Self.intensity(pulse.ms)),
                        CHHapticEventParameter(parameterID: .hapticSharpness, value: Self.sharpness(pulse.ms)),
                    ],
                    relativeTime: pulse.at
                )
            }
            let player = try engine.makePlayer(with: CHHapticPattern(events: events, parameters: []))
            try player.start(atTime: CHHapticTimeImmediate)
            return true
        } catch {
            return false
        }
    }

    /// Without Core Haptics: one UIKit impact per pulse.
    private func playImpacts(_ pulses: [Pulse]) {
        let generator = fallback
        for pulse in pulses {
            let intensity = CGFloat(Self.intensity(pulse.ms))
            Task { @MainActor in
                if pulse.at > 0 { try? await Task.sleep(for: .seconds(pulse.at)) }
                generator.impactOccurred(intensity: intensity)
            }
        }
    }
}
```
