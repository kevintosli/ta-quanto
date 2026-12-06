# Firebase do app iOS

O app nativo guarda o carrinho, a lista de compras, o histórico e os ajustes no
**Cloud Firestore**. Ele entra com uma conta anônima e, em Ajustes › Conta, a
pessoa pode ligar a conta à Apple ou ao Google para não perder os dados ao
trocar de iPhone.

- **Projeto:** Ta Quanto, ID `rarak-ta-quanto`.
- **Pasta:** `ios/firebase`, com as regras (`firestore.rules`), os testes das regras e a configuração da CLI.
- **Só o app iOS** usa o Firebase. O app web continua guardando tudo no próprio navegador.

## Onde ficam os dados

| Documento | Campos |
|---|---|
| `users/{uid}` | `settings { haptics, sound }`, `padExtra` (0…72 pt), `updatedAt` |
| `users/{uid}/lists/cart` | `items`, `updatedAt` |
| `users/{uid}/lists/wishlist` | `items`, `updatedAt` |
| `users/{uid}/purchases/{id}` | `finishedAt` (data), `items` |

- Cada item é `{ id, name, units, priceCents }`, com o preço em centavos.
- As regras deixam cada pessoa ler e gravar só a própria pasta `users/{uid}`.
- As regras também recusam campos e listas desconhecidos, compras sem data ou sem produtos e listas com mais de 500 produtos.

---

## 1. Criar o banco

1. Abra o [console do Firebase](https://console.firebase.google.com/project/rarak-ta-quanto/firestore) e entre em **Firestore**.
2. Toque em **Criar banco de dados** (ou *Add database*).
3. Escolha a edição **Standard**.
4. Deixe o ID `(default)`.
5. Escolha o local **southamerica-east1 (São Paulo)**.
   - O local não muda depois.
6. Comece no **modo de produção**, que fecha tudo até você publicar as regras.

## 2. Publicar as regras

Escolha uma das opções.

**Pelo console**
1. Em **Firestore › Regras**, apague o que estiver lá.
2. Cole o conteúdo de `ios/firebase/firestore.rules`.
3. Toque em **Publicar**.

**Pela CLI** (no Mac, com Node 20 ou mais novo):

```bash
cd ios/firebase
```

```bash
npm install
```

```bash
npx firebase login
```

```bash
npm run deploy:rules
```

## 3. Ligar os logins

Em **Authentication › Método de login**, ative os três:

- **Anônimo:** é só ativar.
- **Google:** ative e escolha o e-mail de suporte.
- **Apple:** ative.
  - Para o app poder **apagar a conta** (a App Store exige), preencha também o **ID de serviços** e a seção **Configuração do fluxo de código OAuth**: o ID da equipe Apple, o ID da chave e a chave privada. O passo 6 mostra onde pegar cada um.
  - Isso só é possível com a conta paga de desenvolvedor da Apple.

Ative o Google **antes** do passo 4. Assim o `GoogleService-Info.plist` já vem com o `CLIENT_ID` do login com Google.

## 4. Registrar o app iOS

1. Em **Configurações do projeto › Seus apps**, toque em **Adicionar app › iOS**.
2. **ID do pacote:** o *Bundle Identifier* do projeto no Xcode, em *Signing & Capabilities*.
   - 🟠 Escolha esse ID antes, porque ele não muda depois de registrado. Por exemplo, `com.seunome.TaQuanto`.
3. **Apelido:** Tá Quanto iOS.
4. Baixe o **`GoogleService-Info.plist`**.
5. Pule as etapas do SDK no console: o prompt do Xcode já cobre essa parte.

Se você registrou o app antes de ativar o Google, baixe o arquivo de novo.

## 5. No Xcode

1. **Arquivo de configuração:** arraste o `GoogleService-Info.plist` para o projeto e marque o target `TaQuanto`.
   - Ele não tem senhas, mas o `.gitignore` do repositório o deixa fora do Git: o repositório é público.
2. **Pacotes:** em *File › Add Package Dependencies…*, adicione:
   - `https://github.com/firebase/firebase-ios-sdk`, com os produtos **FirebaseAuth** e **FirebaseFirestore**.
   - `https://github.com/google/GoogleSignIn-iOS`, com os produtos **GoogleSignIn** e **GoogleSignInSwift** (o botão oficial do Google).
3. **Volta do login com Google:** em *Target › Info › URL Types*, toque em **+** e cole em *URL Schemes* o valor de `REVERSED_CLIENT_ID` do plist. Ele começa com `com.googleusercontent.apps.`.
4. **Login com Apple:** em *Signing & Capabilities*, toque em **+ Capability › Sign in with Apple**.
   - Precisa da conta paga (Apple Developer Program). Com o Apple ID gratuito, o app compila sem esse login e mostra só o Google.

## 6. Apple Developer: dados do login com Apple

Em [developer.apple.com/account](https://developer.apple.com/account), em *Certificates, Identifiers & Profiles*:

1. **ID da equipe:** aparece em *Membership details*.
2. **Chave:** em *Keys*, toque em **+**.
   - Marque **Sign in with Apple** e configure com o App ID do Tá Quanto.
   - Baixe o arquivo `.p8`. Ele só pode ser baixado uma vez.
   - Anote o **Key ID**.
3. **ID de serviços:** em *Identifiers*, toque em **+ › Services IDs**.
   - Use, por exemplo, `com.seunome.TaQuanto.signin`.
   - Ative **Sign in with Apple** e, em *Configure*, escolha o App ID do app.
   - Domínio: `rarak-ta-quanto.firebaseapp.com`.
   - Return URL: `https://rarak-ta-quanto.firebaseapp.com/__/auth/handler`.
4. Volte ao passo 3 e cole os quatro dados no provedor Apple do Firebase. Da chave `.p8`, cole o conteúdo do arquivo.

## 7. Conferir

1. Rode o app no simulador.
2. Em **Authentication › Usuários**, aparece um usuário anônimo.
3. Adicione um produto. Em **Firestore › Dados**, aparece `users/<uid>/lists/cart`.
4. Em Ajustes › Conta, entre com o Google. O mesmo usuário passa a mostrar o e-mail, com o mesmo `uid`.

---

## Testar as regras

Os testes rodam as regras no emulador do Firestore, sem tocar no projeto real. Precisam de Node 20+ e Java 11+.

```bash
cd ios/firebase && npm install && npm test
```

São 7 casos:
- A pessoa lê, grava e apaga os próprios dados.
- Ninguém mais lê nem grava, nem sem login.
- Listas e campos desconhecidos são recusados.
- Ajustes e altura do teclado são validados.
- Compras precisam de data e de produtos.
- As listas aceitam no máximo 500 produtos.

## Custos

O plano gratuito (Spark) cobre o app com folga: 50 mil leituras e 20 mil
gravações por dia e 1 GiB guardado. Os logins anônimo, Apple e Google não
custam nada.

## App Store

- **Apagar a conta:** o app precisa de um botão para apagar a conta e os dados (regra 5.1.1(v)). Ele está em Ajustes › Conta, no prompt.
- **Privacidade:** na ficha do app, declare:
  - **Identificadores:** ID do usuário.
  - **Conteúdo do usuário:** os produtos e as compras.
  - **E-mail:** só quando a pessoa entra com Apple ou Google.
  - Nada é usado para rastreamento.
