# Tá Quanto

Some o preço das compras enquanto passeia pelo mercado e evite surpresas no caixa.

**https://kevintosli.github.io/ta-quanto/**

Feito para o celular: digite o preço no teclado, ajuste a quantidade arrastando
a barra de números e adicione ao carrinho. Ao terminar, deslize para finalizar e
a compra fica guardada no Histórico. Dá para instalar na tela inicial.

## Desenvolvimento

```bash
npm install
npm run dev      # http://localhost:5173/ta-quanto/
npm test         # testes da lógica (preços, carrinho, histórico, armazenamento)
npm run build    # gera dist/
```

React 19, Vite, Tailwind CSS 4, [Motion](https://motion.dev) e
[Animate UI](https://animate-ui.com) (navegação inferior, destaque deslizante
e botões). Visual baseado no arquivo do Figma "TáQuanto".

- `src/state/` — carrinho, histórico e ajustes (reducer + armazenamento local).
  O carrinho usa a mesma chave e formato do app anterior (`cart_list`), então
  carrinhos já salvos continuam funcionando.
- `src/screens/` — Carrinho, Histórico e Ajustes.
- `src/components/` — teclado, barra de quantidade, lista, navegação.
- `branding/app-icon.png` — ícone original; `npm run icons` gera todos os
  tamanhos e as telas de abertura do iPhone (precisa de `pip install pillow`).

Cada push na `main` roda os testes e publica no GitHub Pages
(`.github/workflows/deploy.yml`).

## Dados

Tudo fica só no navegador do aparelho (localStorage); nada é enviado para
servidores, exceto as estatísticas de visita do Google Analytics.

De coração brasileiro © Kevito
