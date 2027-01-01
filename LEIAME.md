# Prezzino — como colocar no ar

Tempo estimado: 30 a 40 minutos, num computador (Mac, Windows ou Linux). Tudo é gratuito para o piloto.

O app tem duas partes:
- **Firebase (Google):** guarda produtos, mercados, preços e as listas, e cuida do login.
- **GitHub Pages:** hospeda o app no piloto (antes de cobrar, mude para o Firebase Hosting: veja `MUDAR-HOSPEDAGEM.md`) e dá o endereço que as pessoas abrem no celular.

---

## 1. Criar o projeto no Firebase

1. Entre em https://console.firebase.google.com com sua conta Google.
2. **Criar um projeto** › nome `prezzino` › pode desativar o Google Analytics › **Criar projeto**.

## 2. Criar o banco de dados (Firestore)

1. No menu da esquerda: **Criação › Firestore Database › Criar banco de dados**.
2. Local: **southamerica-east1 (São Paulo)**. Modo: **produção**.
3. Abra a aba **Regras**, apague o que estiver lá, cole todo o conteúdo do arquivo `firestore.rules` e toque em **Publicar**.

## 3. Ligar o login

1. **Criação › Authentication › Vamos começar**.
2. Na aba **Método de login**, ative três opções:
   - **Anônimo** (é o que deixa usar o app sem conta)
   - **E-mail/senha**
   - **Google** (escolha seu e-mail como e-mail de suporte)

## 4. Pegar a configuração do app

1. Clique na engrenagem ao lado de **Visão geral do projeto › Configurações do projeto**.
2. Em **Seus apps**, clique no ícone **</>** (Web), dê o apelido `prezzino` e registre. Não precisa marcar Hosting.
3. Copie o bloco `firebaseConfig` que aparece e cole os valores no arquivo `config.js`, no lugar de `COLE_AQUI`, `SEU-PROJETO` etc. Salve o arquivo.

## 5. Publicar no GitHub Pages

1. Crie uma conta em https://github.com (o nome de usuário entra no endereço do app).
2. Clique em **New repository** › nome `prezzino` › **Public** › **Create repository**.
3. Na página do repositório vazio, clique em **uploading an existing file**.
4. Arraste **todos os arquivos** desta pasta (inclusive o `config.js` já preenchido) e clique em **Commit changes**.
   - O arquivo `.nojekyll` pode não aparecer no seu computador por começar com ponto; não tem problema.
5. Vá em **Settings › Pages**. Em **Source**, escolha **Deploy from a branch**, branch **main**, pasta **/ (root)** › **Save**.
6. Em 1 ou 2 minutos o app estará em: `https://SEU-USUARIO.github.io/prezzino/`

## 6. Autorizar o endereço no Firebase

1. No Firebase: **Authentication › Configurações › Domínios autorizados › Adicionar domínio**.
2. Adicione `SEU-USUARIO.github.io`. Sem isso, o login com Google não funciona.

## 7. Tornar-se administrador e carregar os dados iniciais

1. Abra o app no endereço do passo 5 e entre com sua conta (aba **Mais › Entrar**).
2. Em **Mais › Sua conta › Dados técnicos**, copie o **Código de usuário**.
3. No Firebase: **Firestore Database › Dados › Iniciar coleção**:
   - ID da coleção: `admins`
   - ID do documento: cole o seu código de usuário
   - Adicione um campo `nome` (string) com seu nome › **Salvar**.
4. Recarregue o app. Na aba **Mais** aparece o **Painel do piloto**.
5. Toque em **Carregar dados iniciais** (duas vezes, para confirmar). Isso grava os 438 produtos, 104 mercados e 385 preços que estavam na versão anterior.

Para dar acesso de administrador a outra pessoa, repita o passo 3 com o código dela.

## 8. Instalar no celular

- **iPhone:** abra o endereço no Safari › Compartilhar › **Adicionar à Tela de Início**.
- **Android:** abra no Chrome › três pontos › **Instalar app**.

---

## Para atualizar o app depois

No GitHub, abra o repositório, arraste o arquivo novo (por exemplo, `index.html`) com **Add file › Upload files** e faça o commit. O app se atualiza sozinho na próxima vez que for aberto.

## Importar o catálogo Open Food Facts

1. Envie o arquivo `produtos-off.json` para o GitHub, junto dos demais.
2. No app, em **Mais › Painel do piloto**, toque duas vezes em **Importar catálogo Open Food Facts**.
3. São 28.131 produtos. O plano gratuito grava 20 mil por dia, então a importação para em 18 mil: volte no dia seguinte, no mesmo aparelho e navegador, e toque de novo para terminar.

O que as pessoas cadastraram ou corrigiram não é sobrescrito.

## Preços do dia (DF)

1. A rotina diária lê os encartes das redes do DF e salva `precos-df-AAAA-MM-DD.json` na pasta **Prezzino › precos-diarios** do Drive.
2. No app, em **Mais › Painel do piloto**, toque em **Carregar preços do dia** e escolha o arquivo.

O preço de encarte some sozinho no fim da validade, e volta o último preço que ainda sirva. A carga não troca preço de loja com plano Loja Pro nem preço do mesmo dia informado por cliente.

## Páginas de gestão

| Página | Para quem | Demonstração |
|---|---|---|
| `index.html` (o app) | Clientes | `index.html?demo` |
| `adm.html` | Equipe (quem está na coleção `admins`) | `adm.html?demo` |
| `loja.html` | Assinantes Loja Pro e Rede | `loja.html?demo=pro` e `loja.html?demo=rede` |
| `anuncie.html` | Quem compra publicidade | `anuncie.html?demo` |

A demonstração usa dados inventados e não grava nada.

**Novo assinante:** em `adm.html`, abra **Lojas parceiras › Nova assinatura**, informe o e-mail, o plano, a validade e as lojas. O assinante entra em `loja.html` com esse e-mail, por Google ou criando uma senha.

**Listas e gastos do cliente:** na aba Lista, a pessoa salva a lista com nome, repete a última compra e, ao concluir, fotografa o cupom ou digita quanto pagou. O valor do caixa vale mais que o estimado. Em Meus gastos ela vê o gráfico de 6 meses, o limite do mês, o gasto por mercado e quanto da diferença veio dos preços. Para ver com dados inventados, abra `index.html?demo`.

**Ficha da loja parceira:** em Lojas parceiras › **Abrir ficha** ficam contato, contrato, pagamentos, resultados do mês, anúncios e observações internas. Ali a equipe edita os dados que aparecem no app (telefone, horário, site, entrega), abre os preços e destaques da loja, e o responsável suspende, troca o e-mail de acesso ou exclui a assinatura.

**Usuários:** a aba Usuários lista as contas. Dá para corrigir o nome, anotar uma observação, mandar o link de nova senha, desfazer os preços que a pessoa enviou, bloquear e excluir. Conta bloqueada continua usando a lista, mas não envia preços, correções nem anúncios. Para trazer todas as contas e poder excluir, siga o `CONTAS-AUTOMACAO.md`.

**Papéis:** o **Responsável** faz tudo. A **Equipe** aprova anúncios, cuida de mercados, produtos e correções e bloqueia contas, mas não vê o Financeiro, não muda contratos e não exclui contas. A aba Equipe mostra quem tem acesso e o que cada um fez.

**Divulgação:** use um link por lugar, com `?o=nome` no fim (ex.: `?o=feira-guara`). Em Adm › Hoje › Divulgação aparecem quantas pessoas abriram e instalaram por link.

**Termos de Uso:** ficam em `termos.html`. A pessoa precisa concordar antes de instalar ou usar.

**Preços de um mercado:** na aba Mercados, toque no nome do mercado. Aparecem os preços da loja, dos clientes e dos encartes, com busca e filtro por origem.

**Cobrança:** no contrato (Lojas parceiras › Contrato), informe o valor por mês e o próximo vencimento. Em **Financeiro**, use **Cobrar** para mandar a mensagem com a chave Pix e **Receber** para registrar o pagamento: o vencimento avança sozinho. Sem pagamento, o acesso, o selo e os destaques da loja saem do ar 5 dias depois do vencimento. O app não recebe dinheiro: o Pix vai direto para a sua conta.

**Resultados:** a loja e o anunciante têm a aba Resultados, por mês, com botão para salvar em PDF. A equipe abre a da loja em Lojas parceiras › Abrir ficha › Resultados.

**Lista de preços:** o assinante envia Excel (.xlsx) ou CSV. Linhas certas são publicadas; linhas com problema voltam para ele corrigir. A lista fica em `catalogos`, em blocos, para não estourar o limite do Firebase.

**Destaques:** 5 por loja no Pro, 10 por loja na Rede. Aparecem com o rótulo "Patrocinado" na aba Lista e na abertura da aba Preços, com o preço real da lista, só para quem está na distância escolhida.

**Publicidade:** o anunciante cria em `anuncie.html`, a equipe aprova e anota o valor em `adm.html`. Aparece com o rótulo "Publicidade", só para quem está na área escolhida. O pagamento é combinado por fora. Se o anunciante for assinante Loja Pro ou Rede (mesmo e-mail), ele pode escolher um produto da própria lista: o anúncio continua sem preço e ganha o botão "Ver produto e preço". Com dois ou mais anúncios na região, eles se revezam a cada 5 segundos enquanto estão à vista. Uma visualização conta depois de 1 segundo na tela, no máximo uma por dia, por aparelho e por anúncio.

## Quem manda no preço

- Loja com plano **Loja Pro** ativo: vale o preço que ela informou nos últimos 90 dias. Cliente não troca.
- Demais lojas: vale o que o cliente informar.

## Validade dos preços

O app só mostra preços dos últimos 90 dias. Os que vêm no `seed.json` somem até 01/02/2027 se não forem atualizados.

## O que muda em relação à versão dentro do Claude

- Ninguém precisa de conta no Claude. A lista funciona na hora, sem cadastro.
- Para informar preços, cadastrar produtos ou mercados, guardar histórico e criar alertas, a pessoa entra com Google ou e-mail.
- O GPS funciona de verdade.
- Quando um código de barras não está na base, o app consulta a Open Food Facts e sugere nome e marca.
- O app funciona sem internet com o que já foi carregado e pode ser instalado na tela inicial.

## Segurança (arquivo `firestore.rules`)

- Qualquer pessoa pode ver produtos, mercados e preços.
- Só quem entrou com conta e confirmou o e-mail grava preços, produtos e mercados, e só com valor válido.
- Ao trocar um preço, o anterior fica no histórico. Correções de produtos e mercados ficam na coleção `edicoes`, que só a equipe lê.
- Nos dados públicos aparece só o primeiro nome de quem editou, nunca o e-mail.
- O selo "Verificado pela loja" só a equipe (administradores) consegue dar.
- A lista, as compras, os gastos e os alertas de cada pessoa só ela vê, nem a equipe.
- A equipe vê nome, e-mail e datas de acesso de cada conta.
- Pedidos de parceria e estatísticas só a equipe vê.
- As chaves do `config.js` não são segredo; quem protege os dados são essas regras.

## Limites do plano gratuito do Firebase

O plano gratuito (Spark) tem uma cota diária de leituras e gravações que sobra para um piloto. Se um dia ela acabar, o app avisa e volta a funcionar no dia seguinte. Acompanhe em **Firestore Database › Uso**.
