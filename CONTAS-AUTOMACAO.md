# Usuários no Adm: atualizar a automação

Faça isto uma vez, depois de publicar a versão 13. Sem este passo, a aba Usuários só mostra quem entrar no app daqui em diante, e o pedido de excluir conta fica esperando.

Use a conta **prezzinolista@gmail.com**, a mesma da automação de preços.

## 1. Trocar o código
1. Abra **script.google.com** e entre no projeto da automação do Prezzino.
2. À esquerda, clique em **Código.gs**. Selecione tudo, apague e cole o conteúdo de `1-Codigo.txt` (pasta **automacao-firebase** do Drive).
3. Clique em **appsscript.json**. Selecione tudo, apague e cole o conteúdo de `2-appsscript.txt`.
   Se o arquivo não aparecer: engrenagem **Configurações do projeto** › marque **Mostrar arquivo de manifesto "appsscript.json" no editor**.
4. Clique no disquete para salvar.

## 2. Testar sem mudar nada
1. No alto, escolha a função **testarContas** e clique em **Executar**.
2. O Google pede uma autorização nova, para ver e excluir contas do app. Confira se a conta é a prezzinolista e autorize.
3. O registro deve mostrar algo como: `TESTE, nada foi gravado. 12 contas, 40 aparelhos sem conta…`.

## 3. Ligar
1. Escolha a função **instalar** e clique em **Executar**. Ela também atualiza os preços na hora.
2. Abra o Adm › **Usuários**: as contas aparecem na lista.

## Como funciona depois
- A cada 10 minutos, a automação vê se há conta para excluir ou pedido de atualizar a lista.
- Às 9h e às 13h, ela confere a lista de contas inteira.
- Ao excluir uma conta, somem o login, a lista, as compras, os gastos, os alertas e os anúncios da pessoa. Os preços que ela enviou continuam, sem o nome dela. **Não dá para desfazer.**
- Contas da equipe nunca são excluídas. Tire o acesso à equipe antes.
- "Aparelhos sem conta" são pessoas que usam o app sem entrar.

## Se der erro
Copie a mensagem do registro e mande na conversa. Para parar tudo, execute **desinstalar**.
