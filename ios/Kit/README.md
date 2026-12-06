# Kit iOS do Tá Quanto

Arquivos para o app nativo em SwiftUI, a partir da página **iOS App** do Figma. Veja como usar em `ios/PROMPT-XCODE-NATIVO.md`.

| Arquivo | O que é | De onde vem | Targets |
|---|---|---|---|
| `Tokens.swift` | As cores do app, cada uma com o valor claro e o escuro | Variáveis "App Theme" do Figma (`scripts/ios-kit/figma-tokens.json`) | App e Live Activity |
| `Symbols.swift` | Os SF Symbols do app (`TQSymbol`), com `Image(.cart)` e `Label("Arquivo", .archive)` | Os glifos de SF Pro das telas do Figma | App e Live Activity |
| `Feedback.swift` | As vibrações do próprio iPhone, por momento: add, step, remove, conclude, refused | O prompt, tabela "Vibração" | App |

- `Tokens.swift` é gerado: não edite à mão. Rode `node scripts/ios-kit/generate.mjs`.
- Os textos usam os estilos do sistema (`.body`, `.footnote`…), como o kit do iOS 26 que o Figma usa: o kit não tem fontes próprias.
- Os símbolos marcados com "(check)" em `Symbols.swift` são a nossa leitura do desenho: confirme o nome no app SF Symbols.
- Os dados do app ficam no Firebase: veja `ios/FIREBASE.md` e `ios/firebase/`.
- O código Swift não foi compilado aqui (não há Xcode neste ambiente): o Xcode aponta qualquer ajuste na primeira compilação.
