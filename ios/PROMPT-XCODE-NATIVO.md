# Tá Quanto nativo (SwiftUI) — prompt para o Xcode

Este prompt faz o agente do Xcode construir o **app nativo** (sem WebView) a partir
do arquivo do Figma, do kit em `ios/Kit` e do Firebase. O app com WebView continua
descrito em `PROMPT-XCODE.md`.

## O que já está pronto

- **Figma "🥕 TáQuanto — UI definitiva"**
  - Variáveis com o nome Swift de cada token (Dev Mode › iOS).
  - Estilos de texto com a fonte equivalente em SF Pro.
  - Componentes com a receita SwiftUI na descrição.
  - Telas anotadas com o comportamento.
  - Página **iOS — Handoff** com o mapa de telas, views, símbolos, vibração e dados.
- **`ios/Kit`** (gerado do Figma e do código web)
  - `Tokens.swift`: cores (modo escuro), espaços, raios e fontes em SF Pro.
  - `Symbols.swift`: os ícones do app como SF Symbols (`TQIcon`).
  - `Feedback.swift`: sons e as vibrações do próprio iPhone, por momento.
  - `Sounds/*.wav`: os 4 sons, gravados do próprio sintetizador do web.
- **Firebase** (projeto `rarak-ta-quanto`)
  - `ios/FIREBASE.md`: o passo a passo do console, do Xcode e da Apple.
  - `ios/firebase/firestore.rules`: as regras de segurança, testadas no emulador.

## Antes de colar o prompt (no Mac)

1. Baixe o projeto:
   ```bash
   git clone -b claude/serene-keller-l2dt3l https://github.com/kevintosli/ta-quanto.git
   ```
2. **Xcode › File › New › Project… › iOS › App**
   - Product Name `TaQuanto`.
   - Interface SwiftUI, Testing System Swift Testing, sem Core Data.
   - Anote o **Bundle Identifier**: o Firebase usa o mesmo.
   - Salve em `ta-quanto/ios/Nativo`.
3. Arraste a pasta `ios/Kit` para o projeto.
   - Escolha **referenciar no lugar** (não copiar).
   - Marque o target `TaQuanto`.
   - Os `.wav` precisam estar em *Copy Bundle Resources*.
4. **Firebase:** siga os passos 1 a 5 de `ios/FIREBASE.md`.
   - Banco, regras, logins e registro do app no console.
   - No Xcode: `GoogleService-Info.plist`, pacotes, URL type do Google e *Sign in with Apple*.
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
> preço de cada produto enquanto compra e vê o total. Os dados ficam no **Firebase**
> (Auth + Firestore). Siga o Figma e o kit à risca; as regras abaixo vêm do app web que
> já existe (pasta `src/` do repositório, em React).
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
>     - Ajustes — conta (iOS), anônima: https://www.figma.com/design/6hGgeQTKwjIoQGx0N0qYAP/TaQuanto?node-id=64-744
>     - Ajustes — conta conectada (iOS): https://www.figma.com/design/6hGgeQTKwjIoQGx0N0qYAP/TaQuanto?node-id=64-806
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
>     - Ícone `2:107` → `TQIcon` (cada variante diz o SF Symbol)
>     - Botão de login `63:127` → `SignInWithAppleButton` e `GoogleSignInButton`
>
>     Link de um componente: troque o `node-id` acima (`3:7` vira `node-id=3-7`).
> - **Kit `ios/Kit`:**
>   - Não reescreva `Tokens.swift`, que é gerado.
>   - Use sempre os tokens: `Color.contentPrimary`, `Spacing.regular`, `Radius.large`, `Font.tqBody`, `LineHeight.body`. Nada de cores ou tamanhos soltos.
>   - **Fonte:** SF Pro, a do sistema. Os estilos do Figma viram `Font.tqKey`, `Font.tqBody` e os outros, já com tamanho e peso. A altura de linha de cada estilo está em `LineHeight`.
>   - **Ícones:** SF Symbols, com `TQIcon(.cart)` e `.foregroundStyle(Color.iconPrimary)`.
>     - Tamanho do Figma: 24 ao lado de texto, 20 nos toasts, 22 nos botões.
>     - O peso acompanha o texto ao lado: `.regular`, ou `.medium` no PillButton e no ✓ sobre o verde.
>     - Os nomes `IconStroke.*` do Figma valem só para o web.
>   - **Sons e vibração:** um `Feedback` só, chamando `feedback.play(...)` com o momento da tabela "Toque, som e vibração".
> - **Código web** (para tirar dúvidas de comportamento):
>   - `src/domain/*`: regras.
>   - `src/features/cart/useCartEntry.ts`: controlador do mercado.
>   - `src/hooks/useRowGestures.ts`, `useDrawer.ts`, `usePress.ts`: gestos.
>   - `src/state/reducer.ts`: ações e desfazer.
>
> ### Arquitetura
>
> - **Modelo** (structs `Codable`, `Sendable`, `Equatable`):
>   - `Money` em centavos (`Int`).
>   - `Item` (`id: String`, `name`, `units`, `priceCents`).
>   - `Purchase` (`id`, `finishedAt: Date`, `items`).
>   - `Settings` (`haptics`, `sound`).
>   - `Draft` imutável.
> - **Estado:** um `AppStore` `@Observable @MainActor` com `cart`, `wishlist`, `history`, `settings`, `padExtra` e `undo` (cópia de cart, wishlist e history da última ação destrutiva).
>   - As ações espelham `src/state/reducer.ts`.
>   - A tela do mercado tem um controlador próprio (`MarketModel`), como `useCartEntry.ts`.
>   - O `AppStore` muda na hora e manda gravar. A tela nunca espera o Firebase.
> - **Navegação:** 3 telas sem tab bar.
>   - Mercado (inicial).
>   - Histórico (botão de vidro no canto superior esquerdo).
>   - Ajustes (canto superior direito).
>   - Histórico e Ajustes voltam pelo ✕.
>   - Troca de tela: desliza 24 pt + fade, mola `.interpolatingSpring(stiffness: 380, damping: 36)`.
> - **Molas do web:** viram `.interpolatingSpring(stiffness:damping:)` com os mesmos números.
> - **Movimento reduzido:** com *Reduzir movimento* ligado, as molas viram fades.
>
> ### Dados no Firebase
>
> Pacotes já adicionados: `FirebaseAuth`, `FirebaseFirestore`, `GoogleSignIn` e
> `GoogleSignInSwift`. O `GoogleService-Info.plist` já está no target. As regras do
> Firestore estão em `ios/firebase/firestore.rules`: grave exatamente nos caminhos e
> campos abaixo, ou o Firestore recusa.
>
> **Onde fica cada coisa**
>
> | Documento | Campos |
> |---|---|
> | `users/{uid}` | `settings { haptics, sound }`, `padExtra` (0…72), `updatedAt` |
> | `users/{uid}/lists/cart` | `items: [Item]`, `updatedAt` |
> | `users/{uid}/lists/wishlist` | `items: [Item]`, `updatedAt` |
> | `users/{uid}/purchases/{purchase.id}` | `finishedAt: Timestamp`, `items: [Item]` |
>
> - `updatedAt` é sempre `FieldValue.serverTimestamp()`.
> - O `id` da compra é o ID do documento: ele não entra nos campos.
> - Um `Item` no Firestore tem só `id`, `name`, `units` e `priceCents`.
> - Use o Codable do próprio `FirebaseFirestore` (`setData(from:)`, `data(as:)`).
>
> **Camadas**
> - `AuthService` (`@Observable @MainActor`): o login. Expõe `uid` e `account` (`.anonymous`, `.apple(email)`, `.google(email)`).
> - Protocolo `AppRepository`, com duas implementações:
>   - `FirestoreRepository`: o app.
>   - `InMemoryRepository`: testes e previews.
> - O `AppStore` recebe o repositório por injeção e não importa o Firebase.
>
> **Ao abrir o app**
> 1. `FirebaseApp.configure()` no `init` do `App`.
> 2. Sem usuário, `Auth.auth().signInAnonymously()`. O login fica guardado no aparelho, então as próximas aberturas funcionam sem internet.
> 3. Ouça os 4 documentos com `addSnapshotListener` (compras em ordem de `finishedAt`, da mais nova à mais antiga).
> 4. O cache offline do Firestore já vem ligado. Sem internet, tudo funciona e sincroniza quando ela voltar.
> 5. **Sem internet na primeira abertura:** o login anônimo falha. O app funciona em memória e tenta de novo quando a rede voltar (`NWPathMonitor`). Ao entrar, grava o que a pessoa já fez.
>
> **Gravar**
> - O carrinho e a lista são gravados inteiros a cada mudança: adicionar, salvar, apagar, desfazer. Digitar o preço não grava nada, porque o rascunho fica só na tela.
> - Cada compra é um documento. Finalizar cria um. Apagar, desfazer e "Apagar histórico" criam e apagam documentos num `WriteBatch` (no máximo 500 por lote).
> - `padExtra` é gravado ao soltar a alça. Os ajustes, ao mudar.
>
> **Mudanças de outro aparelho**
> - Aplique um snapshot só quando ele vier do servidor (`!metadata.hasPendingWrites`) e for diferente do estado atual.
> - Nunca mexa no rascunho. Se o produto em edição sumiu, pare de editar.
>
> ### Conta (Ajustes › Conta)
>
> A pessoa começa anônima. Ligar a conta à Apple ou ao Google mantém o mesmo `uid` e
> os mesmos dados.
>
> **Anônima**
> - SettingsRow com `TQIcon(.account)`, "Guardar as compras na sua conta" e a nota "Leve as compras para outro iPhone".
> - Abaixo dela, no mesmo cartão, os dois botões do componente Botão de login, com 8 pt entre eles e 12 pt nas laterais:
>   - `SignInWithAppleButton(.continue)`, estilo `.white` ("Continuar com a Apple").
>   - `GoogleSignInButton(scheme: .dark, style: .wide)`, do GoogleSignInSwift ("Fazer login com o Google").
>   - Os dois com altura 48 e forma de cápsula, como o PillButton.
>
> **Entrar com a Apple**
> - Gere um nonce aleatório e mande o SHA-256 dele no pedido (CryptoKit). Peça só `.email`.
> - Crie a credencial com `OAuthProvider.appleCredential(withIDToken:rawNonce:fullName:)`.
>
> **Entrar com o Google**
> - `GIDConfiguration(clientID: FirebaseApp.app()!.options.clientID!)`.
> - `GIDSignIn.sharedInstance.signIn(withPresenting:)` e depois `GoogleAuthProvider.credential(withIDToken:accessToken:)`.
> - Trate a volta com `.onOpenURL { GIDSignIn.sharedInstance.handle($0) }`.
>
> **Ligar a conta**
> 1. `Auth.auth().currentUser?.link(with: credential)`.
> 2. Deu certo: toast Sucesso "Compras guardadas na sua conta".
> 3. Erro `credentialAlreadyInUse`: essa conta já tem dados (de outro iPhone). Junte os dois:
>    1. Guarde em memória o estado atual, que é o do anônimo.
>    2. Apague os documentos do anônimo.
>    3. Entre com a credencial que vem no erro (`AuthErrorUserInfoUpdatedCredentialKey`).
>    4. Junte e grave:
>       - Carrinho: o da conta seguido do anônimo, sem repetir `id`.
>       - Lista: a da conta mais os produtos do anônimo que ela ainda não tem. Compare o nome sem espaços e em minúsculas, como no Reutilizar; produtos sem nome entram sempre.
>       - Histórico: a união por `id`.
>       - Ajustes: os da conta.
>    5. Toast Sucesso "Compras deste iPhone juntadas à sua conta".
>    6. Se a entrada falhar, grave de volta os dados do anônimo.
> 4. A pessoa cancelou: nada acontece.
> 5. Sem internet: toast Alerta "Sem internet. Tente de novo quando conectar."
> 6. Outro erro: toast Alerta "Não deu para entrar. Tente de novo."
>
> **Conectada**
> - SettingsRow com `TQIcon(.account)`, "Conectado com a Apple" ou "Conectado com o Google", e o e-mail na nota.
> - As linhas ficam nesta ordem: conta, "Sair da conta" e "Apagar conta e dados".
> - **"Sair da conta"** (`TQIcon(.signOut)`):
>   1. Pare os listeners.
>   2. `Auth.auth().signOut()` e `GIDSignIn.sharedInstance.signOut()`.
>   3. Comece vazio, com um novo login anônimo.
>   4. Toast Info "Você saiu da conta". Os dados continuam na conta.
> - **"Apagar conta e dados"** (Content/Destructive), exigência da App Store:
>   - Ícone `TQIcon(.trash)`, rótulo e ícone em Content/Destructive, como "Apagar histórico".
>   - Nota: "Apaga o login, as compras e a lista". Não tem Desfazer.
>   - O 1º toque vira "Toque de novo para apagar a conta" por 4 s e toca `.erase`, como "Apagar histórico".
>   - Sem internet: toast Alerta "Sem internet. Tente de novo quando conectar."
>   - O 2º toque:
>     1. Peça o login de novo, com o mesmo provedor.
>     2. **Apple:** chame `Auth.auth().revokeToken(withAuthorizationCode:)` com o código novo.
>     3. `user.reauthenticate(with:)` com a credencial nova.
>     4. Apague as compras, as duas listas e `users/{uid}`.
>     5. `user.delete()`.
>     6. Comece vazio, com um novo login anônimo, e mostre o toast Info "Conta e dados apagados".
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
> - **00**: não faz nada com o preço zerado; senão digita 0 duas vezes (um retorno só).
> - **+ e −**: mudam a quantidade em 1. No máximo, + dá o toast "A quantidade máxima é 99". No mínimo, − não faz nada.
> - **C**: limpa o que foi digitado. No modo preço, o preço volta a zero. No modo quantidade, volta a 1 e o próximo dígito substitui.
> - **AC**: o C vira AC quando não há nada a apagar. AC cancela o produto, ou para de editar.
> - **✓ sem preço:** abre o teclado no preço e mostra o toast Alerta "Digite o preço no teclado para adicionar". Editando um produto, o texto é "Digite um valor para salvar".
> - **✓ com preço:** adiciona com o toast Sucesso "<nome> adicionado ao carrinho". Editando, salva com o toast "Alterações salvas". Depois o rascunho volta a vazio.
> - No modo quantidade, ✓ é "Pronto" e volta ao preço.
> - **Nome:** opcional. Sem nome, o produto aparece como "Sem nome". O nome é limpo (trim) ao salvar.
>
> **Lista do carrinho**
> - Tocar numa linha edita o produto: a linha vira a DraftRow inline, e um novo toque para de editar.
> - Segurar a linha abre o menu nativo (`.contextMenu` com prévia da linha): Editar e Apagar (destrutivo). A vibração é a do próprio menu.
> - Deslizar a linha para a esquerda apaga. A especificação está no componente Linha do carrinho. A linha em edição não desliza.
> - Ao apagar, toast Info "<nome> removido" com **Desfazer**.
> - A lista rola por baixo dos botões de vidro, esmaece 64 pt no topo e mantém o fim (ou a linha em edição) à vista quando o espaço muda.
>
> **Teclado**
> - O teclado fica num drawer com a **Alça**: arrastar redimensiona ao vivo, e dá para esticar até +72 pt (lembrado em `padExtra`).
> - Fechado com itens no carrinho, mostra **Deslize para finalizar**.
> - Fechado com o carrinho vazio, mostra **Abrir teclado** ("Toque ou puxe para digitar").
> - Enquanto o teclado do sistema está aberto para o nome, a calculadora, a alça e o total saem de cena.
>
> **Finalizar a compra**
> - O carrinho vira uma compra no topo do Histórico e o teclado reabre.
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
> **Ajustes** (nesta ordem)
> - Seção "Toque e som":
>   - "Vibração do teclado e quantidade": ao ligar, vibra como uma tecla.
>   - "Sons do teclado e quantidade": ao ligar, toca a amostra.
>   - "Testar som e vibração": `feedback.playSample()`.
> - Seção "Conta": veja acima.
> - Seção "Dados": "Apagar histórico".
>   - O 1º toque vira "Toque de novo para apagar" por 4 s e toca `.erase`.
>   - O 2º toque apaga, com o toast Info "Histórico apagado" e Desfazer.
>   - Sem compras, fica desativado com a nota "Nenhuma compra guardada".
>   - Com compras, a nota é "As compras guardadas somem deste aparelho" (anônima) ou "As compras somem de todos os seus aparelhos" (conectada).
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
> As vibrações são as do próprio iPhone (`UIImpactFeedbackGenerator`,
> `UISelectionFeedbackGenerator`, `UINotificationFeedbackGenerator`), já prontas em
> `Feedback.swift`. Os sons tocam junto, nos momentos que têm som.
>
> | Momento | `feedback.play` | Vibração | Som |
> |---|---|---|---|
> | Dígito e 00, **ao encostar o dedo** (não ao soltar) | `.key` | impacto leve | key |
> | ⌫ (repete segurando: 450 ms, depois a cada 90 ms e, após 1 s, a cada 45 ms), C/AC, soltar o deslize de apagar, 1º toque de "Apagar histórico" | `.erase` | impacto suave | erase |
> | + e − (repetem segurando), deslize de apagar passou do limite | `.step` | seleção | step |
> | Compra finalizada | `.finish` | notificação de sucesso | finish |
> | Toast Sucesso (exceto ao finalizar, que já tocou `.finish`) | `.success` | notificação de sucesso | — |
> | Toast Alerta (sem preço, quantidade acima de 99, preço grande demais, erro de login) | `.refused` | notificação de erro | — |
>
> - O toast Info não vibra.
> - As teclas ficam com brilho de 150% na hora do toque e voltam em 200 ms.
> - Os controles pequenos (botões de vidro, chip, Desfazer) crescem 1.5× enquanto tocados.
> - Chame `feedback.warmUp()` ao abrir o app e ao voltar ao primeiro plano.
> - Os interruptores de Ajustes ligam `feedback.haptics` e `feedback.sound`.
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
> - Teste a junção de contas (`credentialAlreadyInUse`) com o `InMemoryRepository`: carrinho sem `id` repetido, lista sem nome repetido, histórico sem compra repetida.
>
> ### Pronto quando
>
> - Compila sem avisos no código do app (Swift 6, concorrência estrita) e roda no simulador do iPhone 17 Pro.
> - Cada tela bate com o screenshot do Figma correspondente (compare com `get_screenshot`).
> - Os testes passam.
> - Os gestos e o retorno tátil seguem a tabela.
> - Um produto adicionado aparece no console do Firebase em `users/<uid>/lists/cart`.

---

## Decisões já tomadas (mude se quiser)

- **Fonte:** SF Pro, a do sistema. O Figma e o web usam Geist.
- **Ícones:** SF Symbols. O web usa Lucide; cada variante do Figma diz o símbolo equivalente.
- **Vibração:** os geradores do próprio iPhone, um por momento. O ✓ e os toasts de Sucesso e Alerta também vibram, o que o web não faz.
- **Menu de segurar:** o `.contextMenu` nativo do iOS, com a vibração dele. O web desenha um menu próprio.
- **Dados:** Firebase só no app nativo. O web continua guardando tudo no navegador, e os dados de um não passam para o outro.
- **Login:** anônimo ao abrir, com Apple e Google em Ajustes › Conta.

## Regenerar o kit

```bash
node scripts/ios-kit/generate.mjs
```

```bash
node scripts/ios-kit/render-sounds.mjs
```

- `generate.mjs` lê `figma-tokens.json` (exportado do Figma) e escreve `Tokens.swift`.
- `render-sounds.mjs` grava os sons a partir de `src/services/SoundEngine.ts`.
