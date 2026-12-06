# Kit iOS do Tá Quanto

Arquivos para o app nativo em SwiftUI. Veja como usar em `ios/PROMPT-XCODE-NATIVO.md`.

| Arquivo | O que é | De onde vem |
|---|---|---|
| `Tokens.swift` | Cores (modo escuro), espaços, raios e fontes em SF Pro | Variáveis e estilos de texto do Figma (`scripts/ios-kit/figma-tokens.json`) |
| `Symbols.swift` | Os ícones do app como SF Symbols (`TQSymbol`, `TQIcon`) | O componente Ícone do Figma, com o símbolo de cada variante |
| `Feedback.swift` | Sons e as vibrações do próprio iPhone, por momento: key, erase, step, finish, success, refused | `src/services/SoundEngine.ts` e `Feedback.ts` |
| `Sounds/*.wav` | Os 4 sons, 48 kHz mono | Gravados do sintetizador do web (`scripts/ios-kit/render-sounds.mjs`) |

- `Tokens.swift` é gerado: não edite à mão. Rode `node scripts/ios-kit/generate.mjs`.
- Os dados do app ficam no Firebase: veja `ios/FIREBASE.md` e `ios/firebase/`.
- O código Swift não foi compilado aqui (não há Xcode neste ambiente): o Xcode aponta qualquer ajuste na primeira compilação.
