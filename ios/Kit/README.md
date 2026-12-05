# Kit iOS do Tá Quanto

Arquivos para o app nativo em SwiftUI. Veja como usar em `ios/PROMPT-XCODE-NATIVO.md`.

| Arquivo | O que é | De onde vem |
|---|---|---|
| `Tokens.swift` | Cores (modo escuro), espaços, raios, traços, fontes | Variáveis e estilos de texto do Figma (`scripts/ios-kit/figma-tokens.json`) |
| `LucideIcons.swift` | Os ícones Lucide do app como `Shape`, com traço absoluto | `lucide-react`, o mesmo pacote do web |
| `Feedback.swift` | Sons e vibração (Core Haptics) por momento: key, erase, step, finish | `src/services/SoundEngine.ts` e `Feedback.ts` |
| `Sounds/*.wav` | Os 4 sons, 48 kHz mono | Gravados do sintetizador do web (`scripts/ios-kit/render-sounds.mjs`) |

- `Tokens.swift` e `LucideIcons.swift` são gerados: não edite à mão. Rode `node scripts/ios-kit/generate.mjs`.
- O código Swift não foi compilado aqui (não há Xcode neste ambiente): o Xcode aponta qualquer ajuste na primeira compilação.
