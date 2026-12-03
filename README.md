# Tá Quanto

Some o preço das compras enquanto passeia pelo mercado e evite surpresas no caixa.

**https://kevintosli.github.io/ta-quanto/**

Feito para o celular: digite o preço no teclado, toque na quantidade para
escolher entre as mais comuns e adicione ao carrinho com ✓. Uma compra do
Histórico pode virar a lista de compras: toque num item dela e ele vai para o
teclado com o último preço. Ao terminar, feche o teclado e deslize para
finalizar. Dá para instalar na tela inicial.

## Desenvolvimento

```bash
npm install
npm run dev      # http://localhost:5173/ta-quanto/
npm test         # testes do domínio e do estado (preços, carrinho, lista, histórico)
npm run build    # gera dist/
```

React 19, Vite, Tailwind CSS 4, [Motion](https://motion.dev) e
[Animate UI](https://animate-ui.com). Visual baseado no arquivo do Figma
"TáQuanto" (UI definitiva da seção 2).

Cada parte da interface é um componente reutilizável que aparece no HTML com a
sua própria tag (`src/ui/customTags.d.ts`):

```html
<tq-app>
  <tq-cart>
    <tq-purchased-list/>   <tq-cart-total/>
    <tq-wishlist/>
    <tq-keyboard> <tq-entry-field/> <tq-number-pad/> </tq-keyboard>
  </tq-cart>
</tq-app>
```

- `src/domain/` — regras do negócio em classes imutáveis e testadas: `Money`
  (centavos, digitação de calculadora), `ItemList` (carrinho e lista),
  `Draft` (produto sendo digitado), `Units`, `PriceJokes`.
- `src/state/` — estado do app (reducer), `AppRepository` (armazenamento
  local) e o provedor do contexto. O carrinho usa a mesma chave e formato do
  app anterior (`cart_list`), então carrinhos já salvos continuam funcionando.
- `src/services/` — `SoundEngine` (sons sintetizados) e `Feedback` (som e
  vibração conforme os ajustes).
- `src/hooks/` — gestos e comportamentos reutilizáveis: gavetas com alça
  (`useDrawer`), deslizar e segurar linhas (`useRowGestures`), teclas.
- `src/ui/` — componentes visuais genéricos: colunas alinhadas, teclado
  numérico, teclas, alça, linha deslizável, mensagens.
- `src/features/` — as telas (carrinho, histórico, ajustes); a do carrinho tem
  um controlador (`useCartEntry`) e componentes só de apresentação.
- `branding/app-icon.png` — ícone original; `npm run icons` gera todos os
  tamanhos e as telas de abertura do iPhone (precisa de `pip install pillow`).

Cada push na `main` roda os testes e publica no GitHub Pages
(`.github/workflows/deploy.yml`).

## Dados

Tudo fica só no navegador do aparelho (localStorage); nada é enviado para
servidores, exceto as estatísticas de visita do Google Analytics.

De coração brasileiro © Kevito
