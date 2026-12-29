# Prezzino: onde o projeto está (29/12/2026)

Leia este arquivo para retomar o trabalho em outra conta ou conversa.

## Situação
- Esta pasta tem o app completo e atualizado. Ainda não foi publicado no GitHub nem no Firebase.
- Antes de publicar `firestore.rules`, guarde uma cópia das regras ativas no Firebase e compare.
- As regras foram testadas em simulação (31 verificações), não no emulador oficial. Depois de publicar, teste um preço e uma correção.

## O que mudou em relação à versão de 19/12
- Regras: só quem confirmou o e-mail altera dados; o preço anterior fica no histórico; correções (`edicoes`) e itens de nota (`vinculos`) passam a ser gravados.
- Privacidade: dados públicos levam só o primeiro nome de quem editou, nunca o e-mail. Registros antigos precisam ser limpos à parte.
- `produtos-off.json`: 28.131 produtos brasileiros do Open Food Facts.
- Produto de marca sem preço por perto mostra o preço do genérico equivalente.
- "Carregar dados iniciais" não apaga preço mais novo.
- "Carregar preços do dia" lê o arquivo da rotina de encartes.

## Decisões
- Loja com plano Loja Pro ativo: vale o preço dela dos últimos 90 dias; cliente não troca.
- Demais lojas: vale o que o cliente informar.

## Rotina diária de preços do DF
- Tarefa agendada no Claude, "Preços do DF no Prezzino", todo dia às 7h41 (Brasília). Pertence à conta em que foi criada: em outra conta, é preciso criar de novo.
- Saída: `precos-df-AAAA-MM-DD.json` na pasta Prezzino › precos-diarios.
- Fontes: encartes em encartesdf.com.br e folhetos "DF" em portafolhetos.com.br, lidos por imagem.
- Critérios: só encarte vigente; conferir no rodapé em quais lojas vale; preço comum de uma unidade (nunca de aplicativo, cartão ou quantidade); tamanho e tipo iguais aos do código; na dúvida, não incluir; nunca estimar.
- Super Veneza: o encarte lido em 29/12 vale só para as lojas EQNO 1/3 e 11/13 do Setor O, que não estão na base.
- Formato: `{"tipo":"precos-prezzino","data":"...","regiao":"DF","precos":[{"codigo","mercadoId","preco","data","ate","marca","origem"}]}`. Códigos e lojas são os do `seed.json`.

## Pendências
- Os preços iniciais são de Anápolis e da média de São Paulo. Pelo limite de 90 dias, os últimos somem depois de 01/02/2027.
- Para gravar os preços do dia no Firebase sem toque manual, instale o script da pasta Prezzino › automacao-firebase (instruções no início de `Codigo.gs`). Ele roda na conta Google do dono do projeto e não usa chave. Foi testado em simulação, ainda não no Firebase real.
