# Tá Quanto no NativeScript Preview

Para testar a vibração no iPhone. Web apps não vibram no iPhone (o Safari não
tem `navigator.vibrate`), então aqui o Tá Quanto publicado abre numa WebView
dentro de um app NativeScript, que toca a vibração no Taptic Engine.

O site não muda: o app dá à página um `navigator.vibrate` (o mesmo que o
Android tem) que entrega cada padrão ao Core Haptics. O padrão já vem do som
(`hapticPattern` em `src/services/SoundEngine.ts`): pulso mais longo é som
mais grave e pesado, então vira um toque mais forte e menos seco.

| Momento | Padrão | Toque |
| --- | --- | --- |
| Tecla | `[10]` | leve e seco |
| Apagar, C/AC | `[18]` | mais forte e mais abafado |
| Quantidade ±1 | `[24]` | batida grave |
| Finalizar | `[10, 80, 10]` | dois toques secos |

## Abrir no iPhone

No Mac, com o [Node.js](https://nodejs.org) (versão LTS) instalado:

```bash
git clone -b claude/serene-keller-l2dt3l https://github.com/kevintosli/ta-quanto.git
cd ta-quanto/nativo
npm install
npm run preview
```

O terminal mostra um QR code: escaneie com o app **NativeScript Preview** no
iPhone. Na primeira vez, o `ns` pode perguntar sobre estatísticas de uso:
responda como preferir.

A primeira tela é o teclado do app, nativo: cada tecla vibra como no app, no
instante em que o dedo encosta. "Finalizar compra" toca a vibração de
finalizar. A vibração do sistema precisa estar ligada em Ajustes > Sons e
Tato.

"Abrir o Tá Quanto (página web)" abre o site numa WebView, com a vibração
pela ponte. Dentro do app Preview, porém, WebViews não iniciam (erro
"sandbox_extension_issue_file failed for /"); num app compilado de verdade
(`ns run ios`, com o Xcode) elas funcionam normalmente.

## Arquivos

- `app/app.ts`: as duas telas, o teclado nativo e o site.
- `app/test-pad.ts`: o teclado nativo, com a vibração de cada tecla.
- `app/web-shell.ts`: a WebView e a ponte `navigator.vibrate` → app.
- `app/taptic-haptics.ts`: os padrões tocados no Taptic Engine.
