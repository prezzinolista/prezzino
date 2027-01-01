# Prezzino: onde o projeto está (01/01/2027)

Leia este arquivo para retomar o trabalho em outra conta ou conversa.

## Situação
- Esta pasta tem o app completo e atualizado. Publicado em https://prezzino-57e18.web.app (versão 15 no ar em 31/12/2026; 16 no GitHub em 01/01/2027; 17 no ar em 01/01/2027; a 18 foi entregue no mesmo dia).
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

## Páginas de Adm, lojas e anunciantes (29/12/2026)
- Arquivos: adm, loja e anuncie (.html e .js), mais painel.js, painel.css, lista.js e demo.js.
- Decisões: linhas certas da lista são publicadas na hora e as duvidosas voltam para a loja; Pro tem 5 destaques e Rede tem 10 por loja; o anunciante cria e a equipe aprova; podem anunciar supermercados, marcas e outros negócios da região.
- Exigem as regras novas de `firestore.rules`. Testadas em simulação (39 verificações novas, além das anteriores), não no emulador oficial.
- Ainda não existem: cobrança dentro do app, relatório de buscas por região e aviso por e-mail quando chega anúncio para aprovar.

## Busca de preços (29/12/2026)
- A busca mostra só produtos com preço dentro da distância escolhida na Localização. Sem preço na área, oferece o genérico (`genericos.json`, gerado do `seed.json`) para adicionar à lista.
- A aba Preços abre sem lista: mostra só os destaques dos assinantes da região.
- As sugestões ao montar a lista seguem a mesma ordem: com preço por perto e, depois, genéricos.

## Menu e anúncio de produto (29/12/2026)
- Menu App, Lojas, Anuncie e Adm no topo de todas as páginas, e botão "Voltar ao app" nas de gestão.
- Assinante Loja Pro ou Rede pode ligar o anúncio a um produto da própria lista. Exige as regras desta data (44 verificações novas).
- Decisão em aberto: mostrar o Adm no menu só para a equipe.

## Pendências
- Os preços iniciais são de Anápolis e da média de São Paulo. Pelo limite de 90 dias, os últimos somem depois de 01/02/2027.

## Automação dos preços (ligada em 29/12/2026)
- O script `Codigo.gs` (pasta automacao-firebase) roda no Google Apps Script da conta prezzinolista@gmail.com, dona do projeto prezzino-57e18 no Firebase, todo dia por volta das 9h e das 13h.
- A pasta precos-diarios é da conta egmarrocha@gmail.com e está compartilhada com a prezzinolista. Sem esse compartilhamento, o script para.
- Para ver erros: script.google.com › Execuções. Para parar: executar a função `desinstalar`.
- Criar anúncio: a lista de produtos da loja aparece sem precisar digitar; listas antigas, sem nome gravado, buscam o nome no catálogo. "Minha localização" usa um ponto arredondado para cerca de 1 km.
- Revezamento dos anúncios (build8): 5 segundos cada, só com o anúncio à vista; pausa ao tocar, com janela aberta ou no botão Pausar. Cada anúncio visto grava uma vez por dia por aparelho: acompanhar o limite de 20 mil gravações por dia do plano gratuito.

## Cobrança e resultados (29/12/2026)
- `assinantes/{e-mail}` ganhou `valor`, `venc`, `dia` (dia do vencimento) e `teste` (data em que o período grátis acaba; se igual a `venc`, ainda está grátis). `ate` = vencimento + 5 dias e é o que as regras do banco conferem: o bloqueio não depende de rotina nenhuma.
- `pagamentos` guarda cada recebimento de assinatura, com `antes` para desfazer. Publicidade continua em `financeiro/{anúncio}`; a chave Pix fica em `financeiro/_pix`. Só a equipe lê.
- `destaques_dia/{loja}__{código}__{dia}`: código "-" conta quem viu os destaques da loja; os outros contam quem pôs o produto na lista. Uma gravação por aparelho, loja e dia.
- Tabela: Loja Pro R$ 149 por loja; Rede a partir de R$ 990; 3 meses grátis para as 10 primeiras lojas Pro.
- Ainda não existem: cobrança automática, funil de vendas, controle de vagas de publicidade por região e níveis de acesso na equipe.

## Listas salvas e Meus gastos (29/12/2026, build10)
- Tudo fica em `data/users/{uid}/lists/`: `listas` (nome, itens), `compras` e `config/gastos` (limite). As regras do banco não mudaram: só a própria pessoa lê.
- `compras`: `pago` = valor do caixa (0 se não informado), `total` = estimado, `lista` = itens com até três preços: `pc` do cupom, `pm` do mercado escolhido, `pe` comum na região. A comparação só usa preços do mesmo tipo. `chave` evita lançar o mesmo cupom duas vezes.
- A foto é lida no aparelho (Tesseract). `lerTotal` prefere "valor a pagar" e confere com a forma de pagamento; se não achar, pede para digitar.
- Convite para enviar preços: só aparece com 2 ou mais preços lidos com segurança (código de barras conhecido, quantidade x preço conferindo, valor entre metade e o dobro do comum). Nada para corrigir; dá para desligar.
- As gravações da lista e das compras não esperam a internet, para funcionar dentro do mercado.
- Ideia futura: acordo com empresas de vale-alimentação (o limite do mês poderia virar o saldo do vale).
- Versão (build11): o número fica em `build11.py` e vai para o `index.html` (VERSAO_APP) e o `sw.js` (prezzino-vN). Os dois precisam ser iguais e subir juntos a cada entrega: é assim que o app instalado percebe que há versão nova.

## Usuários, equipe e ficha das parceiras (30/12/2026, build12, versão 13)
- `equipe.js` (novo, carregado antes do `adm.js`): abas Usuários e Equipe e a ficha da parceira. `build12.py` muda o `index.html`: registra a conta, trata conta bloqueada e mostra telefone, horário, site e entrega do mercado.
- Coleções novas: `usuarios/{uid}` (nome, email, tipo, criado, ultimo), `bloqueados/{uid}`, `fichas` (`u_{uid}`, `l_{e-mail}`, `_contas`), `pedidos` (fila da automação) e `registro` (o que a equipe fez; não dá para apagar).
- `admins/{uid}.papel`: 'equipe' limita; sem `papel` ou 'dono' é responsável. Ninguém muda o próprio acesso.
- Excluir conta passa pela automação (função `contas`, a cada 10 minutos), que confere de novo se quem pediu é responsável. O navegador não consegue apagar o login de outra pessoa.
- Trocar o e-mail de acesso leva junto contrato, pagamentos e observações.
- Sem assinatura ativa, a lista de preços da loja não aparece no app.
- Testes: 92 regras simuladas e os fluxos no navegador, mais a automação com um Google simulado. Falta conferir a automação de verdade (`testarContas`).
- Ideias: a própria pessoa excluir a conta pelo app (LGPD), funil de vendas, vagas de publicidade por região.

## Escolha de mercado e preços por mercado (01/01/2027, versão 16)
- Partiu da versão 15 publicada no GitHub (feita em outra conversa em 31/12: aviso correto enquanto os mercados carregam). Antes de mexer, sempre comparar com o GitHub: pode haver versão mais nova que a desta pasta.
- Janela única "Escolher mercado" (`shEscM`) na nota fiscal, em Concluir compra e em Informar preço: busca por nome ou bairro, ordem por distância ou de A a Z e cadastro sem perder o que já foi preenchido. Os `<select>` continuam na página, escondidos, guardando o valor.
- Nota de CNPJ desconhecido não escolhe mais o mercado mais perto sozinha, porque a ligação do CNPJ é definitiva.
- Mercado criado a partir de um cupom com a chave lida já nasce com o CNPJ. Nome repetido por perto pede confirmação.
- Tocar no mercado abre `shMercP`: todos os preços válidos, com origem (loja, clientes, encartes) e data. Em loja parceira, o preço da lista da loja substitui os outros do mesmo produto. Não gera leituras a mais no banco.
- As regras do banco não mudaram.

## Instalação, termos, anúncios da casa e divulgação (01/01/2027, versão 17)
- O app é, antes de tudo, uma lista de compras: convite, anúncios e Google Ads falam primeiro da lista; preços e gastos são apoio.
- Primeira abertura no celular: pergunta "Deseja instalar o aplicativo?", aceite dos termos e passo a passo conforme o aparelho (`abrirInst`, `passosInst`): iPhone (Safari, Chrome, outros), Android (Chrome, Samsung, Firefox, outros) e dentro de Instagram, Facebook, TikTok ou app do Google (abrir no navegador). `?instalar=1` pergunta de novo.
- Termos: `termos.html`; aceite obrigatório por aparelho (`lc-termos`: versão e data) e na conta (`usuarios.termos`). Ao mudar o texto, trocar `TERMOS_V` no `build16.py` e a data na página: todos aceitam de novo. Falta colocar nome e CPF/CNPJ do responsável e passar por um advogado.
- "Versão de testes" aparece no topo, no convite, nos termos e em Mais.
- Anúncios da casa (`anCasa`): gerados no aparelho, com o nome da região, sem gravar no banco. Com 1 a 3 anunciantes ficam 2; com 4 ou mais, somem. Nunca inventar anúncio de marca ou loja real.
- `REG` ganhou Varjão, Sol Nascente e Pôr do Sol, Arniqueira, Fercal, Água Quente e Arapoanga, com centro aproximado.
- `eventos` aceita `visita` e `instalou` com `origem` (`?o=nome`, `utm_source` ou clique do Google). Adm › Hoje › Divulgação. Exige as regras novas.
- Montagem: `python3 monta.py` parte da versão 15 e aplica build13 a build16.

## Pedido de parceria e Google Ads (01/01/2027, versão 18)
- "Quero ser parceiro" (anúncio da casa, aba Mais e página Lojas sem assinatura) abre o pedido `shLead` com os três planos. `?parceiro=1` abre direto. A conta só é pedida ao enviar. O pedido aparece em Adm › Lojas parceiras.
- Google Ads: conta da prezzinolista, campanha "DF Lista de compras Teste 1", ativada em 01/01, de 02 a 15/01/2027, R$ 15 por dia, limite de R$ 1,50 por clique, dois grupos, IA Max e aplicação automática desligadas. Conferir os termos de pesquisa por volta do dia 5.



## Lista melhor e indicação a amigos (também na versão 18, 01/01/2027)
- A pedido do dono, o que seria a 19 entrou na 18, que ainda não tinha sido publicada.
- "Sua lista" é o primeiro cartão. Itens separados por setor (`SETORES`, `PAL_SETOR`): vale a palavra que aparece primeiro no nome. "Organizar setores" muda a ordem (uma só por pessoa, não por mercado), corrige o setor de um item e permite a lista de A a Z.
- Barra do carrinho (`#carr`): soma os itens marcados e avisa com 90% e ao passar do limite da compra. O preço da prateleira (`preco` no item) é particular e não vira preço público.
- "Você sempre compra": itens de 2 ou mais compras em 180 dias, quando já passou 60% do intervalo médio. Só com conta.
- Voz (`ouvirVoz`, `entenderLista`): a pessoa confere antes de pôr na lista. Digitar com vírgulas também separa. No iPhone instalado, a voz pode não estar liberada: o app sugere o microfone do teclado.
- Preferências em `data/users/{uid}/lists/config/lista` (ordem, corr, az, teto). Não exige mudar as regras.
- "Indicar a um amigo" (abre o WhatsApp na escolha de contatos; sem ler a agenda) na aba Mais, na compra guardada e, com o app instalado, nas chamadas da região. O link `?instalar=1&o=amigo` aparece em Adm › Hoje › Divulgação como "amigo", sem dizer quem indicou.
- `termos.html`: incluído o item sobre voz. A versão dos termos não mudou.
- Próximo passo combinado: lista compartilhada da família. Despensa, receitas e avisos por localização ficaram para depois.
- Tag do Google (AW-18670091376): não instalada, de propósito. A contagem por `?o=` já mostra visitas e instalações; a tag traz rastreamento de terceiros e exigiria pedir consentimento e mudar a política de privacidade.
