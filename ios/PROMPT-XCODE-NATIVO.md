# Tá Quanto nativo (SwiftUI) — prompt para o Xcode

Este prompt faz o agente do Xcode construir o **app nativo** do Tá Quanto a partir da
página **iOS App** do Figma, do kit em `ios/Kit` e do Firebase. O app com WebView
continua descrito em `PROMPT-XCODE.md`.

## O que já está pronto

- **Figma "🥕 TáQuanto"**, página [iOS App](https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=0-1)
  - Telas no visual do iOS 26 (Liquid Glass), em SF Pro, com notas do comportamento.
  - Seções Compras, Produtos, Conta, Entrada e Live Activity.
  - Variáveis "App Theme" (modos Light e Dark), com o nome Swift de cada uma (Dev Mode › iOS).
- **`ios/Kit`**
  - `Tokens.swift`: as cores do App Theme, claras e escuras (gerado do Figma).
  - `Symbols.swift`: os SF Symbols do app (`TQSymbol`).
  - `Feedback.swift`: as vibrações do próprio iPhone, por momento.
- **Firebase** (projeto `rarak-ta-quanto`)
  - `ios/FIREBASE.md`: o passo a passo do console, do Xcode e da Apple.
  - `ios/firebase/firestore.rules`: as regras de segurança, testadas no emulador.

## Antes de colar o prompt (no Mac, com o Xcode 26)

1. Baixe o projeto:
   ```bash
   git clone -b claude/serene-keller-l2dt3l https://github.com/kevintosli/ta-quanto.git
   ```
2. **Xcode › File › New › Project… › iOS › App**
   - Product Name `TaQuanto`.
   - Interface SwiftUI, Testing System Swift Testing, sem Core Data.
   - Anote o **Bundle Identifier**: o Firebase usa o mesmo.
   - Salve em `ta-quanto/ios/Nativo`.
   - Em *General*: iPhone só, retrato só, *Minimum Deployments* iOS 26.0.
3. **Live Activity:** *File › New › Target… › Widget Extension*.
   - Nome `TaQuantoWidgets`.
   - Marque **Include Live Activity**.
4. Arraste a pasta `ios/Kit` para o projeto.
   - Escolha **referenciar no lugar** (não copiar).
   - `Tokens.swift` e `Symbols.swift`: marque os dois targets, `TaQuanto` e `TaQuantoWidgets`.
   - `Feedback.swift`: só o `TaQuanto`.
5. **Firebase:** siga os passos 1 a 5 de `ios/FIREBASE.md`.
   - Banco, regras, logins e registro do app no console.
   - No Xcode: `GoogleService-Info.plist`, pacotes, URL type do Google e *Sign in with Apple*.
6. **Ícone:** `branding/app-icon.png` (1024×1024) em *Assets › AppIcon*. É o mesmo do Figma.
7. **Ligue o Figma ao agente.** Escolha uma das opções:
   - **Agente do Xcode:** em *Settings › Intelligence*, adicione o servidor MCP do Figma (`https://mcp.figma.com/mcp`), se a sua versão do Xcode permitir.
   - **Claude Code no Terminal** (na pasta `ios/Nativo`):
     ```bash
     claude mcp add --transport http figma https://mcp.figma.com/mcp
     ```
     Depois rode `/mcp` dentro do `claude` para entrar na conta do Figma.
   - **Sem MCP:** exporte PNGs das telas da página iOS App e anexe ao prompt.

---

## Prompt (cole no agente)

> Construa o app **Tá Quanto** para iPhone, nativo em **SwiftUI** (iOS 26+, só iPhone,
> só retrato, Swift 6 com concorrência estrita). É o carrinho de compras do mercado: a
> pessoa anota em **Produtos** o que precisa comprar e, no mercado, põe no **Carrinho**
> cada item com o preço e a quantidade para ver o total. O app descobre o mercado pela
> localização, conclui a compra 2 h depois da última mudança e a guarda no **Arquivo**.
> Uma **Live Activity** mostra a compra na Dynamic Island e na tela bloqueada. Os dados
> ficam no **Firebase** (Auth + Firestore). Siga o Figma e o kit à risca.
>
> ### Fontes da verdade
>
> - **Figma** (use o MCP do Figma: `get_design_context`, `get_screenshot`, `get_variable_defs`). Leia também as **notas** ao lado das telas: elas dizem o comportamento.
>   - Página inteira: https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=0-1
>   - **Compras** (aba Carrinho), seção https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=69-3895
>     - Carrinho: https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=1-8873
>     - Rolagem (barra minimizada): https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=97-5761
>     - Final da lista: https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=232-6340
>     - Menu da compra (…): https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=141-6229
>     - Menu do item (segurar): https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=141-6541
>     - Adicionar item, vazio: https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=122-4253
>     - Adicionar item, com preço: https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=122-4997
>     - Adicionar item, digitando o nome: https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=122-5289
>     - Adicionar item, completo: https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=122-5699
>     - Adicionar item, quantidade digitada: https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=122-6052
>     - Carrinho vazio: https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=6-3880
>     - Adicionar no carrinho vazio: https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=176-9424
>   - **Produtos**, seção https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=69-3897
>     - Vazio: https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=6-3259
>     - Adicionar produto: https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=258-6665 e https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=258-6796
>     - Lista: https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=188-11961
>   - **Conta**, seção https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=69-3896
>     - Conta: https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=151-8776
>     - Aparência (menu): https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=151-9624
>     - Arquivo: https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=151-9020
>     - Arquivo, menu: https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=156-10029
>     - Configurações: https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=378-8933
>   - **Entrada:** atalhos do ícone https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=9-1802
>   - **Live Activity**, seção https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=606-7446
>   - **Componentes** (leia a descrição de cada um):
>     - Linha do carrinho `46:1860` → `CartRow`
>     - Barra de abas `69:3272` (propriedades Selected tab e Minimized)
>     - Live Activity / Adicionar `1203:7501` → `AddLink`
>     - Live Activity / Progresso da lista `1203:7503` → `ListProgressView`
>
>     Link de um componente: troque o `node-id` acima (`46:1860` vira `node-id=46-1860`).
> - **Kit `ios/Kit`:**
>   - Não reescreva `Tokens.swift`, que é gerado.
>   - **Cores:** sempre os tokens do App Theme, que já mudam entre claro e escuro: `Color.backgroundGroupPrimary` no fundo das telas, `Color.backgroundGroupSecondary` nos cartões, `Color.textHighlight`, `Color.textParagraph`, `Color.textDisabled`, `Color.surfaceAccent` (o verde) e `Color.surfaceSeparator`. Nada de cores soltas.
>   - **Texto:** SF Pro com os estilos do sistema (`.largeTitle`, `.body`, `.subheadline`, `.footnote`…), como no kit do iOS 26 que o Figma usa. Respeite o *Tamanho do texto* (Dynamic Type).
>   - **Ícones:** `Image(.cart)` e `Label("Arquivo", .archive)` com os casos de `TQSymbol`.
>   - **Vibração:** um `Feedback` só, chamando `feedback.play(...)` com o momento da tabela "Vibração".
> - O app web (`src/`) é outro desenho, uma calculadora: não siga o comportamento dele.
>
> ### Arquitetura
>
> - **Modelo** (structs `Codable`, `Sendable`, `Equatable`; dinheiro sempre em centavos, `Int`):
>   - `CartItem` (`id: String`, `name`, `units` 1…99, `priceCents`, `addedAt: Date`). O subtotal é `units × priceCents`.
>   - `Cart` (`items`, `store: Store?`, `startedAt: Date?`, `updatedAt: Date`).
>   - `Product` (`id`, `name`, `units` 1…99, `category: String`).
>   - `Store` (`name`, `address`, `latitude`, `longitude`).
>   - `Purchase` (`id`, `startedAt`, `finishedAt`, `store`, `items`).
>   - `Preferences`, guardadas no aparelho com `@AppStorage`: `appearance` (automática, clara, escura), `autoLocation` (começa desligada) e `sync` (começa ligada).
> - **Estado:** um `AppStore` `@Observable @MainActor` com `products`, `cart`, `archive` e as ações. Ele muda na hora e manda gravar: a tela nunca espera o Firebase.
> - **Relógio injetável** (`now: () -> Date`) no `AppStore`, para testar a regra das 2 h.
> - **Serviços** separados, todos `@MainActor`: `AuthService`, `LocationService` (mercado e saída do mercado), `LiveActivityService` e `Router` (aba, folhas e links).
> - **Nome normalizado:** sem espaços nas pontas, em minúsculas e sem acentos ("Pão de Forma " e "pao de forma" são o mesmo). Ele liga um item do carrinho a um produto da lista.
>
> ### Dados
>
> Pacotes já adicionados: `FirebaseAuth`, `FirebaseFirestore`, `GoogleSignIn` e
> `GoogleSignInSwift`. O `GoogleService-Info.plist` já está no target. As regras estão em
> `ios/firebase/firestore.rules`: grave exatamente nos caminhos e campos abaixo, ou o
> Firestore recusa.
>
> | Documento | Campos |
> |---|---|
> | `users/{uid}/lists/products` | `items: [Product]`, `updatedAt` |
> | `users/{uid}/lists/cart` | `items: [CartItem]`, `store` (mapa ou `null`), `startedAt`, `updatedAt` (obrigatório) |
> | `users/{uid}/purchases/{purchase.id}` | `startedAt`, `finishedAt` (obrigatório), `store`, `items` (pelo menos 1) |
>
> - `updatedAt` do carrinho é a hora da mudança no aparelho (`Date()` como `Timestamp`), não a do servidor: a regra das 2 h funciona sem internet.
> - O `id` da compra é o ID do documento: ele não entra nos campos.
> - Nada fica em `users/{uid}`: os ajustes ficam no aparelho.
> - Use o Codable do próprio `FirebaseFirestore` (`setData(from:)`, `data(as:)`).
>
> **Camadas**
> - Protocolo `AppRepository`, com três implementações:
>   - `FirestoreRepository`: com a Sincronização ligada.
>   - `LocalRepository`: arquivos JSON em *Application Support*, com a Sincronização desligada. Nada vai para a internet.
>   - `InMemoryRepository`: testes e previews.
> - O `AppStore` recebe o repositório por injeção e não importa o Firebase.
>
> **Ao abrir o app**
> 1. `FirebaseApp.configure()` no `init` do `App`.
> 2. Com a Sincronização ligada e sem usuário, `Auth.auth().signInAnonymously()`. O login fica guardado no aparelho.
> 3. Ouça os documentos com `addSnapshotListener` (compras da mais nova à mais antiga, por `finishedAt`). O cache offline do Firestore já vem ligado.
> 4. **Sem internet na primeira abertura:** o login anônimo falha. O app funciona com o `LocalRepository` e tenta de novo quando a rede voltar (`NWPathMonitor`). Ao entrar, grava o que a pessoa já fez.
> 5. Rode a **conclusão da compra** e a **limpeza do Arquivo** (abaixo).
>
> **Gravar**
> - O carrinho e os produtos são gravados inteiros a cada mudança. Digitar na barra de adicionar não grava nada: o rascunho fica só na tela.
> - Cada compra é um documento. Concluir grava a compra e esvazia o carrinho num só `WriteBatch`.
> - "Apagar tudo" e a limpeza do Arquivo apagam em lotes de até 500.
>
> **Mudanças de outro aparelho**
> - Aplique um snapshot só quando ele vier do servidor (`!metadata.hasPendingWrites`) e for diferente do estado atual.
> - Nunca mexa no rascunho da barra de adicionar. Se o item ou produto em edição sumiu, feche a barra.
>
> **Sincronização de dados** (Conta › Configurações)
> - **Desligar:** copie o estado para o `LocalRepository`, pare os listeners e não envie mais nada. Os dados que já estão na conta ficam lá.
> - **Ligar:** entre (anônimo, se preciso), junte o que está no aparelho com o que está na conta, como em "Ligar a conta" abaixo, e volte ao `FirestoreRepository`.
>
> ### Conta e login
>
> A pessoa começa anônima. Ligar a conta à Apple ou ao Google mantém o mesmo `uid` e os
> mesmos dados. Isso fica na tela **Gerenciar conta**, aberta pela primeira linha da folha
> Conta. Essa tela não está no Figma: faça uma lista agrupada nativa, no mesmo estilo da
> folha Conta.
>
> **Anônima**
> - Na folha Conta, a primeira linha mostra o símbolo `.accountAdd` num círculo de 40 pt, "Entrar na conta" e, embaixo, "Apple ou Google".
> - Em Gerenciar conta, o texto "Entre para usar o carrinho, os produtos e o Arquivo em outro iPhone." e os dois botões:
>   - `SignInWithAppleButton(.continue)`, estilo `.black` no tema claro e `.white` no escuro.
>   - `GoogleSignInButton` do GoogleSignInSwift, no esquema do tema.
>   - Os dois com altura 50 e forma de cápsula, com 12 pt entre eles.
>
> **Entrar com a Apple**
> - Gere um nonce aleatório e mande o SHA-256 dele no pedido (CryptoKit). Peça `.fullName` e `.email`.
> - Crie a credencial com `OAuthProvider.appleCredential(withIDToken:rawNonce:fullName:)`.
>
> **Entrar com o Google**
> - `GIDConfiguration(clientID: FirebaseApp.app()!.options.clientID!)`.
> - `GIDSignIn.sharedInstance.signIn(withPresenting:)` e depois `GoogleAuthProvider.credential(withIDToken:accessToken:)`.
> - Trate a volta em `.onOpenURL`: passe a URL primeiro para `GIDSignIn.sharedInstance.handle(_:)` e, se ele não usar, para o `Router`.
>
> **Ligar a conta**
> 1. `Auth.auth().currentUser?.link(with: credential)`. Deu certo: vibração `.conclude` e a linha passa a mostrar a conta.
> 2. Erro `credentialAlreadyInUse`: essa conta já tem dados (de outro iPhone). Junte os dois:
>    1. Guarde em memória o estado atual, que é o do anônimo.
>    2. Apague os documentos do anônimo.
>    3. Entre com a credencial que vem no erro (`AuthErrorUserInfoUpdatedCredentialKey`).
>    4. Junte e grave:
>       - **Carrinho:** os itens da conta seguidos dos do anônimo, sem repetir `id`. Fica o mercado e o `startedAt` da conta (ou os do anônimo, se a conta não tiver), e o `updatedAt` mais recente.
>       - **Produtos:** os da conta mais os do anônimo que ela ainda não tem (pelo nome normalizado).
>       - **Arquivo:** a união por `id`.
>    5. Se a entrada falhar, grave de volta os dados do anônimo.
> 3. A pessoa cancelou: nada acontece.
> 4. Sem internet: alerta "Sem internet" / "Tente de novo quando conectar."
> 5. Outro erro: alerta "Não deu para entrar" / "Tente de novo."
>
> **Conectada**
> - Na folha Conta, a primeira linha mostra a foto da conta (ou `.account` num círculo de 40 pt), o nome (ou o e-mail) e "Gerenciar conta", como no Figma.
> - Em Gerenciar conta:
>   - "Conectado com a Apple" ou "Conectado com o Google", com o e-mail embaixo.
>   - **"Sair da conta":** pare os listeners, `Auth.auth().signOut()` e `GIDSignIn.sharedInstance.signOut()`, e comece vazio com um novo login anônimo. Os dados continuam na conta.
>   - **"Apagar conta e dados"** (vermelho), exigência da App Store:
>     - Confirme com `.confirmationDialog`: "Apagar a conta e todos os dados?" / "Apaga o login, o carrinho, os produtos e o Arquivo em todos os aparelhos. Não dá para desfazer." e o botão destrutivo "Apagar conta".
>     - Sem internet: o mesmo alerta "Sem internet".
>     - Depois de confirmar:
>       1. Peça o login de novo, com o mesmo provedor.
>       2. **Apple:** chame `Auth.auth().revokeToken(withAuthorizationCode:)` com o código novo.
>       3. `user.reauthenticate(with:)` com a credencial nova.
>       4. Apague as compras, as duas listas e `users/{uid}`.
>       5. `user.delete()`.
>       6. Comece vazio, com um novo login anônimo.
>
> ### Abas
>
> - `TabView(selection:)` com duas abas e o +, como o componente Barra de abas:
>   - **Produtos**, símbolo `.products` (cenoura).
>   - **Carrinho**, símbolo `.cart`. O app abre nesta aba.
>   - **+** à direita, separado das abas, no lugar da aba de busca do iOS 26: `Tab(value: .add, role: .search)`. Ao ser escolhido, a seleção volta para a aba de antes e abre a **barra de adicionar** dela.
>   - O + é um círculo verde (`Color.surfaceAccent`) com o símbolo claro, como no Figma. Se o sistema não deixar pintar a aba de busca, troque por um botão `.glassEffect(.regular.tint(Color.surfaceAccent).interactive(), in: .circle)` no mesmo lugar.
> - `.tint(Color.surfaceAccent)`: a aba escolhida fica verde.
> - **Rolagem** (nota "Rolagem de tela"): `.tabBarMinimizeBehavior(.onScrollDown)`. Ao rolar para baixo, a barra encolhe como no app Música; ao rolar para cima, volta.
> - **Barra de acessório** (`.tabViewBottomAccessory`), só na aba Carrinho:
>   - Com itens no carrinho: o cartão do **mercado**.
>   - Com o carrinho vazio e alguma compra no Arquivo: a linha **Última compra**.
>   - Fora isso, ela some (`tabViewBottomAccessory(isEnabled:)`, se o SDK tiver).
>   - Com a barra encolhida, o acessório fica entre a aba e o +, como no frame "Final da lista".
> - No topo das duas abas, à direita: o botão da **conta** (`.accountAdd` anônima, a foto ou `.account` conectada), que abre a folha Conta.
>
> ### Carrinho
>
> - Título grande "Carrinho". Fundo `Color.backgroundGroupPrimary`.
> - **Barra do topo:**
>   - À esquerda, "Selecionar" (desativado com o carrinho vazio).
>   - À direita, num só grupo de vidro: a conta e o **…** (nota "Context menu da compra"), um `Menu` com:
>     - "Arquivar compra" (`.archive`): conclui agora, como abaixo.
>     - "Exportar" (`.export`): `ShareLink` com o texto da compra (veja "Formatos").
>     - Divisória e "Apagar compra" (`.trash`, destrutivo).
>     - Com o carrinho vazio, os três ficam desativados.
> - **Resumo:** um cartão com "Resumo" à esquerda e, nas mesmas colunas das linhas, a soma das quantidades, "R$" e o total.
> - **Cabeçalho das colunas:** NOME, QTD e SUBTOTAL, em `.footnote`, caixa alta, `Color.textDisabled`.
> - **Linhas** (componente Linha do carrinho): nome, quantidade, "R$" e o subtotal, num cartão com divisórias.
>   - Os itens ficam na ordem em que entraram; o novo entra embaixo.
>   - **Colunas alinhadas** em todas as linhas, no Resumo e no cabeçalho: nome flexível, quantidade centralizada, "R$" e o valor à direita. Tire as larguras do Figma (`get_design_context`).
>   - Item sem nome aparece como "Sem nome", em `Color.textDisabled`.
> - **Segurar um item** (nota "Context menu do item"): `.contextMenu` com prévia da linha:
>   - "Selecionar" (`.checkCircle`): entra no modo de seleção com esse item marcado.
>   - Divisória. "Renomear" (`.rename`), "Alterar Preço" (`.price`) e "Alterar Quantidade" (`.quantity`): abrem a barra de adicionar em modo **edição**, com os dados do item e o foco no nome, no preço ou na quantidade.
>   - Divisória. "Remover" (`.remove`, destrutivo): tira o item na hora, com vibração `.remove`.
> - **Deslizar para a esquerda:** "Remover", com `.swipeActions`.
> - **Modo de seleção:** a lista entra em edição com seleção múltipla; "Selecionar" vira "OK". Embaixo, no lugar da barra de abas, "Remover" (destrutivo, desativado sem nada marcado) tira os marcados.
> - **Carrinho vazio** (nota "Compra vazia"): no centro, `.done` grande em `Color.textDisabled` e "Pronto para começar".
> - **Última compra** (acessório com o carrinho vazio): "Última compra", "12 un", "R$ 1.468,90" e `chevron.right`. Abre essa compra no Arquivo.
>
> ### Barra de adicionar item (Carrinho)
>
> Nota "Adicionar item à compra". Não é uma folha: é uma barra de vidro sobre o teclado,
> com a lista visível atrás (`.safeAreaInset(edge: .bottom)` com `@FocusState`). Enquanto
> ela está aberta, a barra de abas some.
>
> - **1ª linha**, uma cápsula: "R$" e o **preço** (à direita, "0,00" em `Color.textDisabled` quando vazio), uma divisória vertical e o **nome** ("Nome").
> - **2ª linha:**
>   - ✕ (`.close`), círculo de vidro: fecha e descarta.
>   - **Quantidade:** o número num campo e um `Stepper` em cápsula (− e +), de 1 a 99. Cada passo vibra `.step`. No limite, o botão fica desativado.
>   - `.addAndNext`, círculo de vidro: adiciona e deixa a barra aberta, limpa, com o foco no preço, para o próximo item.
>   - +, círculo verde: adiciona e fecha a barra.
> - **Foco:** a barra abre com o foco no preço (nota: "Foco automático no campo de preço").
> - **Preço:** teclado numérico (`.numberPad`). Cada dígito entra pela direita, como numa calculadora: 1, 2, 5, 0 → 0,01 → 0,12 → 1,25 → 12,50. Apagar tira o último dígito. São no máximo 8 dígitos (R$ 999.999,99): um dígito a mais não entra e vibra `.refused`.
> - **Nome:** opcional, com o teclado normal (iniciais maiúsculas). O nome é limpo (trim) ao salvar. A tecla de retorno adiciona, se o item for válido.
> - **Quantidade digitada** (nota "Digitar quantidade"): tocar no número abre o teclado numérico com o texto **já selecionado** (`TextField(text:selection:)`), para trocar de uma vez. Acima de 99 não entra e vibra `.refused`.
> - **Válido** (nota "Botão de Confirmação"): preço > 0 e quantidade > 0. Fora disso, os dois botões de adicionar ficam desativados.
> - **Adicionar** (nota "Submeter"): o item entra embaixo da lista, que rola até ele, com vibração `.add`. O carrinho ganha `updatedAt` (e `startedAt`, se era o 1º item).
> - **Modo edição** (pelo menu do item): os mesmos campos, com os dados do item. O + vira ✓ (`.done`) e salva; `.addAndNext` some. Salvar atualiza `updatedAt`.
>
> ### Mercado pela localização
>
> - Quando o carrinho ganha o 1º item e ainda não tem mercado:
>   1. Peça a localização "Ao usar o app" (só na primeira vez; se a pessoa negar, nunca mais peça).
>   2. Pegue uma posição (`CLLocationUpdate.liveUpdates()`, a primeira que vier).
>   3. Procure mercados por perto: `MKLocalPointsOfInterestRequest(center:radius: 300)` com `MKPointOfInterestFilter(including: [.foodMarket])`. Fica o mais próximo.
> - **Cartão do mercado** (acessório): `.location`, o nome em `.headline`, o endereço em `.subheadline` `Color.textDisabled` numa linha (cortado com …) e o botão "Confirmar", `.bordered`, na cor azul do sistema, como no Figma.
> - **Confirmar:** grava o mercado no carrinho (`store`). O botão some e o cartão fica com o nome e o endereço. Com a Localização automática ligada, começa a vigiar a saída desse mercado.
> - **Tocar no cartão** (fora do botão): uma folha "Mercados por perto", com até 10 resultados (nome, endereço e distância) e "Nenhum destes", que limpa o mercado.
> - Sem permissão ou sem mercado por perto: o acessório some.
> - No `Info.plist`:
>   - `NSLocationWhenInUseUsageDescription`: "O Tá Quanto usa a sua localização para mostrar em qual mercado você está e guardar o mercado junto com a compra."
>   - `NSLocationAlwaysAndWhenInUseUsageDescription`: "Com a localização automática, o Tá Quanto conclui a compra quando você sai do mercado, mesmo com o app fechado."
>
> ### Conclusão da compra
>
> Nota "Conclusão da compra": o app guarda a hora de cada mudança (`updatedAt`) e, ao
> abrir de novo, compara.
>
> - **Quando:** ao abrir o app e sempre que ele volta ao primeiro plano (`scenePhase == .active`), se o carrinho tem itens e `now() − cart.updatedAt ≥ 2 h`.
> - **Concluir:**
>   1. Crie a compra: `id` novo, `startedAt` do carrinho (ou o `addedAt` do 1º item), `finishedAt` = `cart.updatedAt` (a hora da última mudança, não a de agora), o mercado e os itens.
>   2. No mesmo `WriteBatch`, esvazie o carrinho (`items` vazio, `store` `null`, sem `startedAt`).
>   3. Tire de Produtos os produtos que estavam no carrinho (pelo nome normalizado). Os que faltaram continuam na lista.
>   4. Encerre a Live Activity com o estado "Compra concluída" (veja abaixo).
>   5. Pare de vigiar a saída do mercado.
> - **"Arquivar compra"** (menu …): conclui agora, com `finishedAt` = agora e vibração `.conclude`.
> - **"Apagar compra"** (menu …): `.confirmationDialog` "Apagar a compra?" / "Os itens do carrinho somem e a compra não vai para o Arquivo." com o botão destrutivo "Apagar compra". Esvazia o carrinho, encerra a Live Activity na hora (`.immediate`) e vibra `.remove`.
> - **Localização automática** (Conta › Configurações; nota: "Identifica quando você finalizou as compras e conclui o carrinho em aberto"):
>   - Ao ligar, peça a localização "Sempre". Se a pessoa negar, o interruptor volta a desligado e um alerta oferece "Abrir Ajustes".
>   - Com um mercado confirmado, vigie a saída dele com `CLMonitor` e `CLMonitor.CircularGeographicCondition(center:radius: 150)`.
>   - Ao sair (evento `.unsatisfied`) com itens no carrinho: conclua com `finishedAt` = agora.
>   - O `CLMonitor` acorda o app fechado: crie o monitor com o mesmo nome ao abrir e leia os eventos.
>
> ### Produtos
>
> - Título grande "Produtos", com a busca fixa embaixo do título: `.searchable(text:placement: .navigationBarDrawer(displayMode: .always), prompt: "Buscar")`. O microfone do ditado é o do sistema.
> - **Barra do topo:** "Selecionar" à esquerda e a conta à direita. No Figma esses botões ainda são marcadores.
> - **Lista** agrupada por **categoria**, cada uma numa seção que abre e fecha pelo cabeçalho (`Section(isExpanded:)`, com `.collapse`). As categorias seguem uma ordem fixa; os produtos, a ordem em que entraram.
> - **Linha:** o nome. À direita, "× 2" em `Color.textDisabled` quando a quantidade passa de 1. Produto que já está no carrinho mostra `.checkCircle` verde à direita.
> - **Tocar num produto:** vai para o Carrinho com a barra de adicionar aberta, o nome e a quantidade do produto já preenchidos e o foco no preço.
> - **Segurar:** `.contextMenu` com "Selecionar", "Editar" e "Remover" (destrutivo). Deslizar para a esquerda também remove.
> - **Editar:** a barra de adicionar produto em modo edição, com um `Menu` para trocar a categoria.
> - **Vazio:** `.done` grande em `Color.textDisabled` e "Do que precisa lembrar de comprar no mercado?".
> - **Busca:** filtra pelo nome normalizado. Sem resultado: `ContentUnavailableView.search(text:)`.
> - **Barra de adicionar produto:** a mesma barra de vidro sobre o teclado, com:
>   - 1ª linha: o nome ("Nome"), com o botão `.clear` quando há texto. Teclado normal, com iniciais maiúsculas.
>   - 2ª linha: ✕, a quantidade com o `Stepper` (1 a 99) e o + verde.
>   - O + fica desativado sem nome.
>   - Adicionar vibra `.add` e deixa a barra aberta, limpa, para o próximo produto. A tecla de retorno também adiciona.
>   - Se já existe um produto com o mesmo nome normalizado, soma a quantidade nele (até 99) em vez de criar outro.
> - **Categoria automática:** `ProductCategory.guess(for:)` olha as palavras do nome normalizado num dicionário, com pelo menos 15 palavras por categoria. Sem palavra conhecida, "Outros".
>   - Ordem: Hortifrúti, Padaria, Laticínios e Frios, Carnes e Peixes, Mercearia, Matinais e Cereais, Bebidas, Congelados, Limpeza, Higiene e Beleza, Bebê, Pet, Outros.
>   - Os exemplos do Figma precisam cair onde estão: Pão de forma, Tapioca e Bisnaguinhas em Padaria; Cappuccino, Chá Matte, Suco e Suco Ades em Bebidas; Aveia, Amendoim, Leite em pó, Achocolatado e Pasta de amendoim em Matinais e Cereais.
>
> ### Folha Conta
>
> - Abre pelo botão da conta, em `.sheet` com `NavigationStack`. Título "Conta" no meio e ✓ (`.done`) à direita, que fecha.
> - Lista agrupada, nesta ordem:
>   1. A linha da pessoa (veja "Conta e login") → Gerenciar conta.
>   2. "Arquivo" (`.archive`) → Arquivo. "Aparência" (`.appearance`), com um `Picker` em `.menu` à direita: "Automática" (`.appearanceAutomatic`), "Clara" (`.appearanceLight`) e "Escura" (`.appearanceDark`). "Configurações" (`.settings`) → Configurações.
>   3. "Convidar amigos" (`.invite`): `ShareLink` com o link do app na App Store.
>   4. "Novidades" (`.news`), com o link "Abrir no Telegram" à direita, que abre o canal do Tá Quanto no Telegram.
> - Rodapé centralizado, em `.footnote` `Color.textDisabled`: "De coração brasileiro" e "Versão 1.0.0" (a versão do app, `CFBundleShortVersionString`).
> - **Aparência** muda na hora o app inteiro (`.preferredColorScheme`: `nil`, `.light` ou `.dark`), com vibração `.step`.
>
> ### Arquivo
>
> - Título grande "Arquivo", voltando para "Conta".
> - **…** com "Apagar tudo" (`.trash`, destrutivo): `.confirmationDialog` "Apagar todas as compras do Arquivo?" com o botão "Apagar tudo".
> - **Armazenamento:** o 1º cartão, "Armazenamento" e "1 de 3 meses" à direita. O número é quantos meses a compra mais antiga já ocupa, de 1 a 3.
> - **Guardado por 3 meses:** ao abrir o app e depois de concluir, apague as compras com `finishedAt` de mais de 3 meses.
> - **Compras,** da mais nova à mais antiga: a data ("Dom. 21/03/2025"), "56 un", "R$ 1.468,90" e `chevron.right`, em colunas alinhadas. Deslizar para a esquerda apaga.
> - **Tocar numa compra** abre o detalhe, que não está no Figma: título com a data, o mercado embaixo, e o mesmo Resumo, cabeçalho e linhas do Carrinho, só para ler. No …: "Exportar" e "Apagar compra" (destrutivo, com confirmação).
> - **Vazio:** `ContentUnavailableView` "Nenhuma compra no Arquivo" / "As compras concluídas ficam aqui por 3 meses."
>
> ### Configurações
>
> - Título grande "Configurações", voltando para "Conta".
> - Cabeçalho "Carrinhos de compras" e duas seções, cada uma com um interruptor e a nota embaixo:
>   - "Localização automática": "Identifica quando você finalizou as compras e conclui o carrinho em aberto. Carrinhos concluídos ficam disponíveis no arquivo".
>   - "Sincronização de dados": "Permite que você acesse seu carrinho atual ou anteriores em qualquer dispositivo que acessar com a mesma conta".
>
> ### Atalhos e links
>
> - **Atalhos do ícone** (frame Home Screen Quick Actions), em `UIApplicationShortcutItems` no `Info.plist`, nesta ordem:
>   - "Carrinho", símbolo `cart`: abre o Carrinho.
>   - "Produtos", símbolo `carrot`: abre Produtos.
>   - "Lembrar de Comprar", símbolo `pencil.line`: abre Produtos com a barra de adicionar produto.
>   - Trate no `UIApplicationDelegateAdaptor` e no delegate da cena (`windowScene(_:performActionFor:completionHandler:)` e `connectionOptions.shortcutItem`), passando para o `Router`.
> - **Links** do esquema `taquanto` (URL Type no target), também usados pela Live Activity:
>   - `taquanto://carrinho`, `taquanto://carrinho/adicionar`
>   - `taquanto://produtos`, `taquanto://produtos/adicionar`
>   - `taquanto://arquivo/ultima`: conclui a compra, se já passou das 2 h, e abre a última do Arquivo.
>
> ### Live Activity
>
> Seção https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=606-7446. Leia
> as notas: elas dizem quando cada estado aparece.
>
> - **Frames:**
>   - Compacta (total): https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=606-7915
>   - Mínima: https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=606-7886
>   - Expandida: https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=606-7858
>   - Expandida sem lista em Produtos: https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=606-7872
>   - Tela bloqueada: https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=606-7853
>   - Tela bloqueada, compra concluída: https://www.figma.com/design/tXgLkB2kCqEdkfGdNMbRNy/TaQuanto?node-id=1204-7551
> - **No target `TaQuantoWidgets`:** `ActivityConfiguration(for: CartActivityAttributes.self)`.
>   - `CartActivityAttributes` fica num arquivo dos dois targets. `ContentState`: `totalCents`, `units`, `storeName?`, `lastItemName?`, `lastItemUnits`, `lastItemPriceCents`, `listInCart`, `listTotal`, `missing` (até 2 nomes), `missingCount` e `concludedAt: Date?`.
>   - No `Info.plist` do app: `NSSupportsLiveActivities` = `YES`.
> - **Começa** quando o 1º item entra no carrinho, se `ActivityAuthorizationInfo().areActivitiesEnabled`. Sem push: `Activity.request(attributes:content:pushType: nil)`.
> - **Atualiza** a cada item adicionado, editado ou removido e a cada mudança em Produtos, com `staleDate` = `updatedAt` + 2 h.
> - **Termina:**
>   - Ao concluir: `activity.end(_:dismissalPolicy: .default)` com `concludedAt` preenchido. Ela sai da ilha e fica na tela bloqueada até a pessoa tirar ou o iOS tirar sozinho.
>   - Ao apagar a compra ou esvaziar o carrinho: `dismissalPolicy: .immediate`.
> - **Ilha compacta:** à esquerda, `.cart` em verde; à direita, o total sem "R$" ("1.451,26") e "12 itens" embaixo.
> - **Ilha mínima:** só `.cart` em verde.
> - **Ilha expandida** (sempre na altura máxima, modo escuro):
>   - Topo: `.cart` e "12 itens".
>   - Meio: o total "R$ 1.451,26" grande (semibold, 34), e "Supermercado Sonda · último: Leite integral" em `.footnote`.
>   - À direita, o + do componente Live Activity / Adicionar: `Link(destination: URL(string: "taquanto://carrinho/adicionar")!)`.
>   - Embaixo, o componente Progresso da lista: "8 de 12 da lista · faltam Manteiga, Café e mais 2". Sem nada em Produtos, a linha some.
> - **Tela bloqueada** (vidro claro): o mesmo conteúdo, com o mercado no topo ("Carrinho" se não houver mercado) e "Último: Leite integral · 12 × R$ 3,26".
> - **Compra concluída** (com `concludedAt` ou `context.isStale`): `.checkCircle`, "Compra concluída" e há quanto tempo (`Text(date, style: .relative)`), o total, "Supermercado Sonda · 12 itens · guardada no Arquivo", sem o +, e o progresso com "ficaram …".
>   - `context.isStale` cobre o caso em que as 2 h passaram com o app fechado: a tela já mostra "concluída", e o app conclui de verdade ao abrir.
> - **Toque na atividade** (`widgetURL`): `taquanto://carrinho` com a compra em andamento e `taquanto://arquivo/ultima` depois de concluída.
>
> ### Vibração
>
> As vibrações são as do próprio iPhone, já prontas em `Feedback.swift`. Os menus de
> segurar e os interruptores usam a vibração do sistema.
>
> | Momento | `feedback.play` | Vibração |
> |---|---|---|
> | Item adicionado ao carrinho, produto adicionado | `.add` | impacto médio |
> | − e + da quantidade, troca de aparência | `.step` | seleção |
> | Remover item ou produto, apagar compra, apagar tudo | `.remove` | impacto suave |
> | Compra concluída com o app aberto, "Arquivar compra", conta ligada | `.conclude` | sucesso |
> | Dígito além do limite do preço, quantidade acima de 99 | `.refused` | erro |
>
> - Chame `feedback.warmUp()` ao abrir o app e ao voltar ao primeiro plano.
>
> ### Formatos
>
> - **Valores nas listas:** "1.451,26", sem "R$" (o "R$" tem a própria coluna), em pt-BR, com `.monospacedDigit()`.
> - **Valores em frases, VoiceOver e Live Activity:** "R$ 1.451,26".
> - **Quantidades:** "56 un" no Arquivo e na Última compra; "12 itens" na Live Activity. Os dois somam as quantidades.
> - **Datas do Arquivo:** "Dom. 21/03/2025" (dia da semana abreviado, com maiúscula, e a data).
> - **Exportar** (texto do `ShareLink`):
>   ```
>   Tá Quanto — Supermercado Sonda, 06/12/2026
>   Pão de forma · 3 un · R$ 22,92
>   Leite integral · 12 un · R$ 39,12
>   Total: 15 un · R$ 62,04
>   ```
>
> ### Acessibilidade
>
> - Todo botão só com ícone tem `accessibilityLabel`: "Conta", "Mais opções", "Adicionar", "Cancelar", "Diminuir quantidade", "Aumentar quantidade", "Adicionar e continuar".
> - Cada linha do carrinho lê "<nome>, <N> unidades, R$ <subtotal>".
> - Respeite o *Tamanho do texto* (as colunas quebram em duas linhas no tamanho grande) e o *Reduzir movimento*.
>
> ### Testes (Swift Testing)
>
> - Preço digitado como calculadora, limite de 8 dígitos e formato pt-BR.
> - Subtotal, total e soma das quantidades.
> - Regra das 2 h com o relógio injetado: 1 h 59 min 59 s não conclui; 2 h conclui, com `finishedAt` = `updatedAt` e os produtos comprados fora de Produtos.
> - Limpeza do Arquivo (3 meses) e o "N de 3 meses".
> - Nome normalizado e o progresso da Live Activity ("8 de 12", os 2 primeiros que faltam e "e mais N").
> - `ProductCategory.guess` com os exemplos do Figma.
> - Junção de contas com o `InMemoryRepository`: carrinho sem `id` repetido, produtos sem nome repetido, Arquivo sem compra repetida.
> - Ligar e desligar a Sincronização sem perder dados.
>
> ### Pronto quando
>
> - Compila sem avisos no código do app (Swift 6, concorrência estrita) e roda no simulador do iPhone 17 Pro com iOS 26.
> - Cada tela bate com o screenshot do Figma correspondente, no tema claro e no escuro (compare com `get_screenshot`).
> - Os testes passam.
> - A Live Activity aparece na Dynamic Island do simulador ao adicionar o 1º item.
> - Um item adicionado aparece no console do Firebase em `users/<uid>/lists/cart`.

---

## Decisões já tomadas (mude se quiser)

- **Visual:** iOS 26 com Liquid Glass, claro e escuro, SF Pro e SF Symbols, como a página iOS App do Figma.
- **iOS mínimo:** 26, porque a barra de abas que encolhe, o acessório e o vidro são do iOS 26.
- **Vibração:** os geradores do próprio iPhone, um por momento, sem interruptor no app (vale o *Tato do Sistema* do iPhone). O app não tem sons: o teclado do sistema já tem os dele.
- **Dados:** Firebase só no app nativo. O web continua guardando tudo no navegador. Os ajustes ficam no aparelho.
- **Login:** anônimo ao abrir, com Apple e Google em Conta › Gerenciar conta.

🟠 **Para você confirmar** (o Figma não define; o prompt segue a escolha abaixo):

- **Botão `goforward.plus` da barra de adicionar item:** "adicionar e continuar" (a barra fica aberta); o + verde adiciona e fecha. Em Produtos, o + adiciona e deixa a barra aberta.
- **Telas que não estão no Figma:** Gerenciar conta, detalhe de uma compra do Arquivo, "Mercados por perto" e a barra do modo de seleção.
- **Produtos:** categoria automática por dicionário (dá para trocar em Editar); tocar num produto leva ao Carrinho com o nome preenchido; ao concluir, os produtos comprados saem da lista.
- **Arquivo guarda 3 meses**, lendo "1 de 3 meses" do Figma, e apaga as compras mais antigas.
- **Links que faltam:** o do app na App Store (Convidar amigos) e o do canal no Telegram (Novidades).
- **Limite do preço:** 8 dígitos (R$ 999.999,99).
- **Nomes de alguns SF Symbols:** os marcados com "(check)" em `Symbols.swift` são a nossa leitura do desenho; confirme no app SF Symbols.

## Regenerar o kit

```bash
node scripts/ios-kit/generate.mjs
```

- `generate.mjs` lê `scripts/ios-kit/figma-tokens.json` e escreve `Tokens.swift`.
- `figma-tokens.json` tem as variáveis "App Theme" do Figma, nos modos Light e Dark. Atualize-o quando mudar uma cor no Figma.
