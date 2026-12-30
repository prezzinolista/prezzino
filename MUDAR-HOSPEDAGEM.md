# Mudar o Prezzino para o Firebase Hosting

Tempo: uns 20 minutos, num computador. Não custa nada e não instala nada. O site antigo continua funcionando durante a mudança.

**Por que mudar:** o GitHub Pages não permite usar a hospedagem gratuita para um negócio que cobra pela internet. O GitHub continua sendo o lugar onde você envia os arquivos; só o endereço do app muda.

**O que não muda:** produtos, preços, lojas, assinantes e contas ficam como estão, porque o banco é o mesmo.

---

## Parte 1. Enviar os arquivos ao GitHub

Envie ao GitHub todos os arquivos do pacote, como você já faz. Confira se `firebase.json` está na lista de arquivos do repositório, junto de `index.html`.

## Parte 2. Abrir a área de comandos

Você não precisa mexer no menu de Hosting. Se já entrou nele e ficou no meio, pode fechar.

1. No computador, abra https://console.firebase.google.com/project/prezzino-57e18/overview com a conta **prezzinolista@gmail.com**. Confira a conta no círculo do canto de cima, à direita.
2. No menu do **lado direito** da tela, clique em **Cloud Shell** (o desenho é um `>_`). Uma área de comandos abre embaixo.
3. Se aparecer uma janela pedindo para continuar, aceitar os termos ou autorizar, aceite. A primeira abertura pode levar 1 ou 2 minutos.
4. Espere aparecer uma linha terminada em `$`. É ali que se cola o comando.

**Não achou o Cloud Shell?** Abra direto https://shell.cloud.google.com com a mesma conta. É a mesma área de comandos, em tela cheia.

**Se pedirem cartão ou o plano Blaze, pare.** Isso é do **App Hosting**, outro produto, com nome parecido. O Prezzino usa só o **Hosting**, que é gratuito.

## Parte 3. Publicar

1. Copie a linha abaixo para um bloco de notas e troque **SEU-USUARIO** pelo seu usuário do GitHub:

```
cd ~ && rm -rf ~/site && git clone --depth 1 https://github.com/SEU-USUARIO/prezzino ~/site && cd ~/site && firebase deploy --only hosting,firestore:rules --project prezzino-57e18
```

O usuário e o nome do repositório aparecem no endereço da sua página no GitHub: `github.com/usuario/repositorio`. Se o repositório não se chamar `prezzino`, troque também esse nome, logo depois do usuário.

2. Cole a linha na área de comandos (Ctrl+V) e aperte **Enter**.
3. Se aparecer uma pergunta com `(Y/n)`, digite **Y** e aperte Enter. Se pedir um nome para o site (*site ID*), aperte Enter para aceitar o sugerido.
4. Espere aparecer **Deploy complete!** e, abaixo, **Hosting URL** com o endereço novo do app. Anote esse endereço.

O comando publica o app e também as regras do banco. Você não precisa mais colar as regras à mão.

## Parte 4. Conferir

Abra o endereço que apareceu em **Hosting URL**. O esperado é **https://prezzino-57e18.web.app**. Se for diferente, use o que apareceu e me avise, para eu acertar a faixa do site antigo. Veja se:

- os preços aparecem;
- o login com Google funciona;
- a página de Adm abre, com `/adm.html` no fim do endereço.

## Parte 5. Avisar quem já usa

O site antigo passa a mostrar sozinho uma faixa amarela com o novo endereço. Dois cuidados:

- **Quem usa sem conta** precisa entrar com uma conta no site antigo antes de mudar. Sem isso, a lista não vai junto.
- **Quem instalou o app** na tela inicial precisa instalar de novo pelo endereço novo.

Deixe o site antigo no ar por 1 ou 2 meses. Depois, desligue em GitHub › Settings › Pages.

## Nas próximas atualizações

1. Envie os arquivos novos ao GitHub.
2. Abra o Cloud Shell e cole a mesma linha da Parte 3.

## Se der errado

- **"Unable to read current working directory"**: faltou o `cd ~ &&` no começo da linha. Use a linha da Parte 3 como está aqui.
- **"Repository not found"**: o nome de usuário ou do repositório está errado.
- **O GitHub pede usuário e senha** (*Username for github.com*): o endereço está errado ou o repositório é privado. Aperte Ctrl+C e confira o nome. Não digite senha ali.
- **"Permission denied" ou erro 403**: você não está na conta prezzinolista@gmail.com.
- **"Failed to authenticate"**: digite `firebase login --no-localhost`, siga o link que aparecer com a conta prezzinolista@gmail.com e cole a linha da Parte 3 de novo.
- **O login mostra "permission-denied-on-the-service"**: a chave do Firebase não aceita o endereço. Abra https://console.cloud.google.com/apis/credentials?project=prezzino-57e18, clique na chave (Browser key) e, em Restrições do aplicativo › Sites, adicione `https://prezzino-57e18.web.app/*` e `https://prezzino-57e18.firebaseapp.com/*`, sem apagar as outras linhas. Salve e espere 5 minutos.
- **"Not a Firebase app directory" ou "firebase.json"**: esse arquivo não foi enviado ao GitHub.
- **O app novo ficou com problema**: no Firebase, em **Hosting & Serverless › Hosting**, o histórico de versões tem a opção **Reverter** (*Roll back*) nos três pontinhos da versão anterior. Ela volta o app, mas não as regras do banco.

Em qualquer outro caso, copie a mensagem inteira e mande para mim.

## Depois: endereço próprio

Um endereço como `prezzino.com.br` passa mais confiança para as lojas. Registre em https://registro.br, depois use **Hosting & Serverless › Hosting › Adicionar domínio personalizado** e siga as instruções da tela. Por fim, inclua o endereço em dois lugares, senão o login não funciona: em **Authentication › Configurações › Domínios autorizados** e na lista de sites da chave do Firebase (veja "permission-denied-on-the-service", acima). Quando fizer isso, me avise para eu trocar o endereço da faixa amarela.
