# Mudar o Prezzino para o Firebase Hosting

Tempo: uns 20 minutos, num computador. Não custa nada e não instala nada. O site antigo continua funcionando durante a mudança.

**Por que mudar:** o GitHub Pages não permite usar a hospedagem gratuita para um negócio que cobra pela internet. O GitHub continua sendo o lugar onde você envia os arquivos; só o endereço do app muda.

**O que não muda:** produtos, preços, lojas, assinantes e contas ficam como estão, porque o banco é o mesmo.

---

## Parte 1. Enviar os arquivos ao GitHub

Envie ao GitHub todos os arquivos do pacote, como você já faz. Confira se `firebase.json` está na lista de arquivos do repositório, junto de `index.html`.

## Parte 2. Ligar o Hosting (só uma vez)

1. Entre em https://console.firebase.google.com com a conta **prezzinolista@gmail.com** e abra o projeto do Prezzino.
2. No menu da esquerda, abra **Hosting** (fica em Criação) e toque em **Vamos começar**.
3. Vá tocando em **Próxima** até o fim, sem digitar nenhum comando que aparecer na tela.

## Parte 3. Publicar

1. Na mesma página do Firebase, procure o ícone do **Cloud Shell** (parece uma janela preta com `>_`), no menu do lado direito. Uma área preta abre embaixo.
2. Se perguntar, toque em **Continuar** e depois em **Autorizar**.
3. Copie a linha abaixo, troque **SEU-USUARIO** pelo seu nome de usuário do GitHub, cole na área preta e aperte Enter:

```
rm -rf ~/site && git clone --depth 1 https://github.com/SEU-USUARIO/prezzino ~/site && cd ~/site && firebase deploy --only hosting,firestore:rules --project prezzino-57e18
```

4. Espere aparecer **Deploy complete!** e um endereço em **Hosting URL**. Esse comando publica o app e também as regras do banco, então você não precisa mais colar as regras à mão.

Se o seu repositório tiver outro nome, troque também a palavra `prezzino` que vem depois do seu usuário.

## Parte 4. Conferir

Abra **https://prezzino-57e18.web.app** e veja se:

- os preços aparecem;
- o login com Google funciona;
- a página de Adm abre em **https://prezzino-57e18.web.app/adm.html**.

## Parte 5. Avisar quem já usa

O site antigo passa a mostrar sozinho uma faixa amarela com o novo endereço. Dois cuidados:

- **Quem usa sem conta** precisa entrar com uma conta no site antigo antes de mudar. Sem isso, a lista não vai junto.
- **Quem instalou o app** na tela inicial precisa instalar de novo pelo endereço novo.

Deixe o site antigo no ar por 1 ou 2 meses. Depois, desligue em GitHub › Settings › Pages.

## Nas próximas atualizações

1. Envie os arquivos novos ao GitHub.
2. Abra o Cloud Shell e cole a mesma linha da Parte 3.

## Se der errado

- **"Repository not found"**: o nome de usuário ou do repositório está errado.
- **"Permission denied" ou erro 403**: você não está na conta prezzinolista@gmail.com.
- **"Not a Firebase app directory" ou "firebase.json"**: esse arquivo não foi enviado ao GitHub.
- **O app novo ficou com problema**: no Firebase, em Hosting, a lista de versões tem a opção **Reverter** nos três pontinhos da versão anterior. Ela volta o app, mas não as regras do banco.

Em qualquer outro caso, copie a mensagem inteira e mande para mim.

## Depois: endereço próprio

Um endereço como `prezzino.com.br` passa mais confiança para as lojas. Registre em https://registro.br, depois use **Hosting › Adicionar domínio personalizado** e siga as instruções da tela. Por fim, inclua o endereço em **Authentication › Configurações › Domínios autorizados**. Quando fizer isso, me avise para eu trocar o endereço da faixa amarela.
