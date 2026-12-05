# Tá Quanto nativo (SwiftUI) — prompt para o Xcode

Este prompt faz o agente do Xcode construir o **app nativo** (sem WebView) a partir
do arquivo do Figma e do kit em `ios/Kit`. O app com WebView continua descrito em
`PROMPT-XCODE.md`.

## O que já está pronto

- **Figma "🥕 TáQuanto — UI definitiva"**
  - Variáveis com o nome Swift de cada token (Dev Mode › iOS).
  - Estilos de texto em Geist.
  - Componentes com a receita SwiftUI na descrição.
  - Telas anotadas com o comportamento.
  - Página **iOS — Handoff** com o mapa de telas, views, vibração e sons.
- **`ios/Kit`** (gerado do Figma e do código web)
  - `Tokens.swift`: cores (modo escuro), espaços, raios, traços e fontes.
  - `LucideIcons.swift`: os ícones Lucide como `Shape` SwiftUI, com traço absoluto como no web.
  - `Feedback.swift`: sons e vibração (Core Haptics), com os mesmos padrões do web.
  - `Sounds/*.wav`: os 4 sons, gravados do próprio sintetizador do web.

## Antes de colar o prompt (no Mac)

1. Baixe o projeto:
   ```bash
   git clone -b claude/serene-keller-l2dt3l https://github.com/kevintosli/ta-quanto.git
   ```
2. **Xcode › File › New › Project… › iOS › App**
   - Product Name `TaQuanto`.
   - Interface SwiftUI, Testing System Swift Testing, sem Core Data.
   - Salve em `ta-quanto/ios/Nativo`.
3. Arraste a pasta `ios/Kit` para o projeto.
   - Escolha **referenciar no lugar** (não copiar).
   - Marque o target `TaQuanto`.
   - Os `.wav` precisam estar em *Copy Bundle Resources*.
4. **Fontes:** baixe as fontes em [github.com/vercel/geist-font](https://github.com/vercel/geist-font/releases) (licença OFL).
   - Adicione `Geist-Regular.otf` e `Geist-Medium.otf` ao target.
   - No *Info* do target, crie **Fonts provided by application** com os dois nomes de arquivo.
5. **Ícone:** `branding/app-icon.png` (1024×1024) em *Assets › AppIcon*.
6. **Ligue o Figma ao agente.** Escolha uma das opções:
   - **Xcode 27:** *Settings › Intelligence*, adicione o Figma (o servidor MCP do Figma).
   - **Claude Code no Terminal** (na pasta `ios/Nativo`):
     ```bash
     claude mcp add --transport http figma https://mcp.figma.com/mcp
     ```
     Depois rode `/mcp` dentro do `claude` para entrar na conta do Figma.
   - **Sem MCP:** exporte PNGs das telas (página Telas) e anexe ao prompt.

---

## Prompt (cole no agente)

> Construa o app **Tá Quanto** para iPhone, nativo em **SwiftUI** (iOS 17+, só retrato,
> só iPhone, sempre em tema escuro). É uma calculadora de mercado: a pessoa digita o
> preço de cada produto enquanto compra e vê o total. Siga o Figma e o kit à risca; as
> regras abaixo vêm do app web que já existe (pasta `src/` do repositório, em React).
>
> ### Fontes da verdade
>
> - **Figma** (use o MCP do Figma: `get_design_context`, `get_screenshot`, `get_variable_defs`):
>   - Guia: https://www.figma.com/design/6hGgeQTKwjIoQGx0N0qYAP/TaQuanto?node-id=59-114
>   - Telas:
>     - Carrinho — digitando: https://www.figma.com/design/6hGgeQTKwjIoQGx0N0qYAP/TaQuanto?node-id=3-171
>     - Carrinho — sem preço: https://www.figma.com/design/6hGgeQTKwjIoQGx0N0qYAP/TaQuanto?node-id=3-281
>     - Carrinho — item adicionado: https://www.figma.com/design/6hGgeQTKwjIoQGx0N0qYAP/TaQuanto?node-id=16-468
>     - Carrinho — teclado fechado: https://www.figma.com/design/6hGgeQTKwjIoQGx0N0qYAP/TaQuanto?node-id=3-391
>     - Carrinho vazio — teclado fechado: https://www.figma.com/design/6hGgeQTKwjIoQGx0N0qYAP/TaQuanto?node-id=37-699
>     - Carrinho — compra finalizada: https://www.figma.com/design/6hGgeQTKwjIoQGx0N0qYAP/TaQuanto?node-id=20-448
>     - Histórico: https://www.figma.com/design/6hGgeQTKwjIoQGx0N0qYAP/TaQuanto?node-id=20-521
>     - Ajustes: https://www.figma.com/design/6hGgeQTKwjIoQGx0N0qYAP/TaQuanto?node-id=22-689
>     - Referência do ⌫: https://www.figma.com/design/6hGgeQTKwjIoQGx0N0qYAP/TaQuanto?node-id=11-308
>   - Componentes (leia a **descrição** de cada um: medidas, estados, gestos, molas, retorno tátil):
>     - Tecla `2:123` → `KeyButton`
>     - Teclado `3:147` → `CalculatorPad`
>     - Linha do carrinho `3:7` → `CartRow`
>     - Item em criação `3:23` → `DraftRow`
>     - Total `3:24` → `CartTotalRow`
>     - Alça `3:31` → `DragHandle`
>     - Deslize para finalizar `3:33` → `SwipeToConfirm`
>     - Abrir teclado `36:701` → `OpenPadBar`
>     - Toast `19:96` → `ToastView`
>     - Vazio `19:97` → `EmptyStateView`
>     - Compra `19:120` → `PurchaseCard`
>     - Botão `19:139` → `PillButton`
>     - Botão de ícone `22:96` → `GlassIconButton`
>     - Alternar `22:105` → `Toggle`
>     - Item de ajuste `22:106` → `SettingsRow`
>     - Ícone `2:107` → `LucideIcon`
>
>     Link de um componente: troque o `node-id` acima (`3:7` vira `node-id=3-7`).
> - **Kit `ios/Kit`:**
>   - Não reescreva `Tokens.swift` nem `LucideIcons.swift`, que são gerados.
>   - Use sempre os tokens: `Color.contentPrimary`, `Spacing.regular`, `Radius.large`, `Font.tqBody`, `IconStroke.body`. Nada de cores ou tamanhos soltos.
>   - Os ícones são `LucideIcon(.cart, size: 24, stroke: IconStroke.body)` com `.foregroundStyle(...)`.
>   - Sons e vibração: um `Feedback` só, chamando `feedback.play(.key | .erase | .step | .finish)`.
> - **Código web** (para tirar dúvidas de comportamento):
>   - `src/domain/*`: regras.
>   - `src/features/cart/useCartEntry.ts`: controlador do mercado.
>   - `src/hooks/useRowGestures.ts`, `useDrawer.ts`, `usePress.ts`: gestos.
>   - `src/state/reducer.ts`: ações e desfazer.
>
> ### Arquitetura
>
> - **Modelo** (structs `Codable`, `Sendable`):
>   - `Money` em centavos (`Int`).
>   - `Item` (`id`, `name`, `units`, `priceCents`).
>   - `Purchase` (`id`, `finishedAt: Date`, `items`).
>   - `Settings` (`haptics`, `sound`).
>   - `Draft` imutável.
> - **Estado:** um `AppStore` `@Observable @MainActor` com `cart`, `wishlist`, `history`, `settings` e `undo` (cópia de cart, wishlist e history da última ação destrutiva).
>   - As ações espelham `src/state/reducer.ts`.
>   - A tela do mercado tem um controlador próprio (`MarketModel`), como `useCartEntry.ts`.
> - **Persistência:** JSON em Application Support, salvo a cada mudança.
>   - Arquivos `cart.json`, `wishlist.json`, `history.json` e `settings.json`, mais `padExtra` (altura extra do teclado).
>   - Arquivo corrompido: comece vazio, sem travar.
> - **Navegação:** 3 telas sem tab bar.
>   - Mercado (inicial).
>   - Histórico (botão de vidro no canto superior esquerdo).
>   - Ajustes (canto superior direito).
>   - Histórico e Ajustes voltam pelo ✕.
>   - Troca de tela: desliza 24 pt + fade, mola `.interpolatingSpring(stiffness: 380, damping: 36)`.
> - **Molas do web:** viram `.interpolatingSpring(stiffness:damping:)` com os mesmos números.
> - **Movimento reduzido:** com *Reduzir movimento* ligado, as molas viram fades.
>
> ### Regras do mercado (iguais ao web)
>
> **Preço**
> - Digitado como calculadora: cada dígito entra pela direita (1, 2, 5, 0 → 0,01 → 0,12 → 1,25 → 12,50).
> - ⌫ tira o último dígito.
> - Sem limite de valor. Só recusa acima de 9.007.199.254.740.991 centavos, com o toast Alerta "Esse preço não cabe nem na calculadora!".
> - Ao **cruzar** um destes valores, toast Info uma vez:
>   - R$ 10 mil: "Eita! Vai levar o mercado inteiro?"
>   - R$ 1 milhão: "R$ 1 milhão? Esse carrinho vem com motorista?"
>   - R$ 1 bilhão: "Um bilhão… o caixa vai precisar sentar."
>
> **Formato dos valores**
> - Listas: "1.234,56" sem "R$", em pt-BR, com `.monospacedDigit()`.
> - Mensagens e VoiceOver: "R$ 24,50".
>
> **Quantidade**
> - Sempre de 1 a 99.
> - Tocar na quantidade da DraftRow passa o teclado para o modo quantidade; o 1º dígito substitui o valor.
> - Passar de 99 dá o toast Alerta "A quantidade máxima é 99".
> - "0" sozinho não vale, mas pode começar um número.
> - ⌫ divide por 10 (mínimo 1).
>
> **Teclas**
> - Layout `⌫ 7 8 9 / + 4 5 6 / − 1 2 3 / C 00 0 ✓`.
> - **00**: não faz nada com o preço zerado; senão digita 0 duas vezes (um som só).
> - **+ e −**: mudam a quantidade em 1, com o som step. No máximo, + dá o toast "A quantidade máxima é 99". No mínimo, − não faz nada.
> - **C**: limpa o que foi digitado. No modo preço, o preço volta a zero. No modo quantidade, volta a 1 e o próximo dígito substitui.
> - **AC**: o C vira AC quando não há nada a apagar. AC cancela o produto, ou para de editar.
> - ⌫, C e AC tocam erase.
> - **✓ sem preço:** abre o teclado no preço e mostra o toast Alerta "Digite o preço no teclado para adicionar". Editando um produto, o texto é "Digite um valor para salvar".
> - **✓ com preço:** adiciona com o toast Sucesso "<nome> adicionado ao carrinho". Editando, salva com o toast "Alterações salvas". Depois o rascunho volta a vazio.
> - O ✓ não toca som.
> - No modo quantidade, ✓ é "Pronto" e volta ao preço.
> - **Nome:** opcional. Sem nome, o produto aparece como "Sem nome". O nome é limpo (trim) ao salvar.
>
> **Lista do carrinho**
> - Tocar numa linha edita o produto: a linha vira a DraftRow inline, e um novo toque para de editar.
> - Segurar a linha abre o menu (`.contextMenu` com prévia da linha): Editar e Apagar (destrutivo).
> - Deslizar a linha para a esquerda apaga. A especificação está no componente Linha do carrinho. A linha em edição não desliza.
> - Ao apagar, toast Info "<nome> removido" com **Desfazer**.
> - A lista rola por baixo dos botões de vidro, esmaece 64 pt no topo e mantém o fim (ou a linha em edição) à vista quando o espaço muda.
>
> **Teclado**
> - O teclado fica num drawer com a **Alça**: arrastar redimensiona ao vivo, e dá para esticar até +72 pt (lembrado).
> - Fechado com itens no carrinho, mostra **Deslize para finalizar**.
> - Fechado com o carrinho vazio, mostra **Abrir teclado** ("Toque ou puxe para digitar").
> - Enquanto o teclado do sistema está aberto para o nome, a calculadora, a alça e o total saem de cena.
>
> **Finalizar a compra**
> - O carrinho vira uma compra no topo do Histórico e o teclado reabre.
> - Toca finish.
> - Toast Sucesso "Compra guardada no histórico" com Desfazer.
> - Um toque simples na barra dá o toast Info "Arraste o carrinho até o fim para finalizar".
>
> **Lista de compras**
> - Abre pelo chip "Lista" / "Lista · N" ao lado do total: uma folha sobre a calculadora.
>   - Margem de 8 nas laterais, raio 40, até 60% da altura, mola 380/38.
>   - Tocar fora fecha.
> - Cabeçalho "Lista de compras", com "N produto(s) · R$ total" e ✕.
> - Tocar num produto leva para o teclado com o último preço; o 1º dígito substitui esse preço. Ao adicionar, o produto sai da lista.
> - Deslizar para a esquerda remove, com o toast Info "Removido da lista" e Desfazer.
> - Lista vazia: "Sua lista está vazia. No Histórico, toque em “Reutilizar” numa compra para montar a lista com ela."
>
> **Histórico**
> - Cabeçalho "Histórico", com "N compra(s) · R$ total" e ✕.
> - Compras da mais nova para a mais antiga. A data aparece como "Hoje, 14:32", "Ontem, 09:10" ou "Sáb., 29 de nov.".
> - Só uma compra aberta por vez. Mostra até 6 produtos e depois "+ N produtos".
> - **Reutilizar:** copia para a lista de compras os produtos que ainda não estão nela (compara o nome sem espaços e em minúsculas; produtos sem nome entram sempre). Mostra o toast Sucesso "Produtos na lista de compras" com Desfazer e volta ao Mercado.
> - **Apagar:** toast Info "Compra apagada" com Desfazer.
> - Vazio: "Nenhuma compra ainda" / "Quando você finalizar um carrinho, a compra fica guardada aqui com a data e o total."
>
> **Ajustes**
> - Seção "Toque e som":
>   - "Vibração do teclado e quantidade": ao ligar, vibra como uma tecla.
>   - "Sons do teclado e quantidade": ao ligar, toca a amostra.
>   - "Testar som e vibração": `feedback.playSample()`.
> - Seção "Dados": "Apagar histórico".
>   - O 1º toque vira "Toque de novo para apagar" por 4 s e toca erase.
>   - O 2º toque apaga, com o toast Info "Histórico apagado" e Desfazer.
>   - Sem compras, fica desativado com a nota "Nenhuma compra guardada". Senão, a nota é "As compras guardadas somem deste aparelho".
> - Seção "Sobre": "Tá Quanto v<versão>" / "De coração brasileiro © Kevito <ano>".
>
> **Toasts**
> - Um por vez, no topo, 60 pt abaixo da safe area.
> - Somem após 2,2 s, ou 5 s quando têm Desfazer.
> - Desfazer restaura a última ação destrutiva e fecha o toast. São destrutivas: apagar do carrinho, finalizar, remover da lista, apagar uma compra, reutilizar e apagar o histórico.
>
> **Carrinho vazio**
> - "Seu carrinho está vazio" / "Digite o preço no teclado e toque em ✓ para adicionar."
>
> ### Toque, som e vibração
>
> | Momento | `feedback.play` |
> |---|---|
> | Dígito e 00, **ao encostar o dedo** (não ao soltar) | `.key` |
> | ⌫ (repete segurando: 450 ms, depois a cada 90 ms e, após 1 s, a cada 45 ms), C/AC, soltar o deslize de apagar | `.erase` |
> | + e − (repetem segurando), deslize de apagar passou do limite | `.step` |
> | Compra finalizada | `.finish` |
>
> - As teclas ficam com brilho de 150% na hora do toque e voltam em 200 ms.
> - Os controles pequenos (botões de vidro, chip, Desfazer) crescem 1.5× enquanto tocados.
> - Chame `feedback.warmUp()` ao abrir o app e ao voltar ao primeiro plano.
>
> ### Medidas que importam
>
> - **Teclas:** altura 72 pt (60 se a tela tiver menos de 800 pt de altura, 52 se menos de 700), espaço 12, padding lateral 16.
> - **Margem inferior:** o teclado e as barras ficam a 24 pt da borda de baixo da tela, como no Figma.
> - **Colunas de produto, iguais em todas as listas:** nome flexível, quantidade 48 centralizada e valor ≥ 80 à direita, com espaço 8 e padding de 20 dentro da linha.
> - **Alturas de linha:** produtos 44, DraftRow 52, Total 52.
> - **Botões de vidro:** 44×44, a 16 pt das laterais e 4 pt abaixo da safe area.
>
> ### Acessibilidade
>
> - Todo botão só com ícone tem `accessibilityLabel`; use os textos do web, por exemplo "Histórico", "Ajustes", "Apagar último dígito", "Mais uma unidade", "Adicionar ao carrinho".
> - Cada linha lê "<nome>, <N unidade(s)>, R$ <valor>. Toque para editar".
> - Respeite *Reduzir movimento*.
>
> ### Testes (Swift Testing)
>
> - Porte os casos de `src/domain/Money.test.ts`, `Draft.test.ts` e `Item.test.ts`.
> - Teste também o reducer: desfazer e reutilizar sem duplicar.
>
> ### Pronto quando
>
> - Compila sem avisos (Swift 6, concorrência estrita) e roda no simulador do iPhone 17 Pro.
> - Cada tela bate com o screenshot do Figma correspondente (compare com `get_screenshot`).
> - Os testes passam.
> - Os gestos e o retorno tátil seguem a tabela.

---

## Decisões já tomadas (mude se quiser)

- **Fonte Geist** (como o Figma e o web), em vez de SF Pro.
- **Ícones Lucide** desenhados como `Shape`, iguais ao Figma, em vez de SF Symbols.
- **Menu de segurar:** usa o `.contextMenu` nativo do iOS. O web desenha um menu próprio.
- **Dados:** os do app web ficam no Safari e não passam para o app nativo.

## Regenerar o kit

```bash
node scripts/ios-kit/generate.mjs
```

```bash
node scripts/ios-kit/check-icons.mjs
```

```bash
node scripts/ios-kit/render-sounds.mjs
```

- `generate.mjs` lê `figma-tokens.json` (exportado do Figma) e o `lucide-react`.
- `check-icons.mjs` confere os ícones convertidos contra os SVGs originais.
- `render-sounds.mjs` grava os sons a partir de `src/services/SoundEngine.ts`.
