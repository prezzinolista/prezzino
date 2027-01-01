// Prezzino: página da loja. A mesma página atende os dois planos: Loja Pro e Rede.
'use strict';
let ass = null, lojas = [], cat = {}, dest = [], ir = null, env = null;
const rede = () => ass.plano === 'rede', nomeLoja = id => (lojas.find(l => l.id === id) || {}).nome || id;
ligar(async () => {
  // a equipe pode abrir a página de um assinante (loja.html?como=e-mail); as regras do banco só deixam administradores
  const como = new URLSearchParams(location.search).get('como'), d = await db.doc('assinantes/' + (como || eu.email).toLowerCase()).get(); ass = d.exists ? d.data() : null;
  if (como && ass) document.body.insertAdjacentHTML('afterbegin', '<div class="avisoB" style="border-radius:0;text-align:center">Você está na página de <b>' + esc(ass.nome) + '</b>, como equipe.</div>');
  if (!ass || !ass.ativo || !emDia(ass)) {
    $('#entrada').innerHTML = '<div class="cx entrar"><h2>' + (ass ? 'Assinatura inativa' : 'Este e-mail ainda não tem assinatura') + '</h2><p style="margin:0">' + (ass ? 'O acesso venceu ou foi suspenso. Fale com a equipe do Prezzino para reativar.' : 'A equipe do Prezzino libera o acesso pelo e-mail. Se você já assinou, entre com o e-mail informado no contrato.') + '</p>' + (ass ? '' : '<p style="margin:0"><b>Quer ser parceiro?</b> Veja os planos e envie seu pedido. É grátis e sem compromisso.</p><a class="btn pri" style="justify-content:center" href="./?parceiro=1">Quero ser parceiro</a>') + '</div>'; return; }
  const ms = await lerPorId('mercados', ass.lojas); lojas = ass.lojas.filter(i => ms.has(i)).map(i => Object.assign({id: i}, ms.get(i))).sort((a, b) => a.nome.localeCompare(b.nome));
  if (!lojas.length) { $('#entrada').innerHTML = '<div class="cx entrar">Sua assinatura ainda não tem loja vinculada. Fale com a equipe do Prezzino.</div>'; return; }
  for (const l of lojas) { const c = await db.doc('catalogos/' + l.id).get(); cat[l.id] = c.exists ? c.data() : null; }
  await lerDestaques(); $('#planoNome').textContent = NOME_PLANO[ass.plano] + ' · ' + (ass.nome || nomeLoja(lojas[0].id)); pronto();
  ir = abas([['inicio', 'Início'], ['precos', 'Preços'], ['destaques', 'Destaques'], ['resultados', 'Resultados']], v => ({inicio: verInicio, precos: verPrecos, destaques: verDestaques, resultados: verResultados}[v])()); { const q = new URLSearchParams(location.search), a = q.get('aba'); ir(['precos', 'destaques', 'resultados'].includes(a) ? a : 'inicio'); const l = q.get('loja'); if (l && a === 'precos' && lojas.length > 1) $$('[data-loja]').forEach(c => { c.checked = c.dataset.loja === l; }); }
});
async function lerDestaques(){ dest = []; for (let i = 0; i < lojas.length; i += 30) dest.push(...docsDe(await db.collection('ofertas').where('mercadoId', 'in', lojas.slice(i, i + 30).map(l => l.id)).get())); }
const ativos = m => dest.filter(o => o.mercadoId === m && o.ate >= hoje());
const situacao = m => { const c = cat[m]; return !c ? '<span class="tag er">Sem lista</span>' : diasDe(c.data) > 30 ? '<span class="tag er">Atualize: ' + quando(c.data) + '</span>' : diasDe(c.data) > 7 ? '<span class="tag am">' + quando(c.data) + '</span>' : '<span class="tag">' + quando(c.data) + '</span>'; };

// vencimento e valor do plano, que só o próprio assinante e a equipe leem
function avisoPag(){
  if (!ass.venc) return ass.ate ? '<p class="mut" style="margin:0">Assinatura válida até ' + dBR(ass.ate) + '.</p>' : '';
  if (ass.venc < hoje()) return '<div class="avisoB er"><b>Pagamento vencido em ' + dBR(ass.venc) + ' (' + brl(ass.valor) + ').</b> O acesso e os destaques ficam no ar até ' + dBR(ass.ate) + '. Fale com a equipe do Prezzino.</div>';
  return '<p class="mut" style="margin:0">' + (emTeste(ass) ? 'Período grátis até ' + dBR(ass.venc) + '. Depois, ' + brl(ass.valor) + ' por mês.' : 'Próximo vencimento: ' + dBR(ass.venc) + ', ' + brl(ass.valor) + '.') + '</p>';
}
// ----- resultados -----
let rMes = '';
async function verResultados(){
  if (!rMes) rMes = mesMenos(0); const v = $('#v-resultados'), mes = rMes; v.innerHTML = '<div class="cx">Carregando…</div>';
  try {
    const l = (await Promise.all(lojas.map(x => db.collection('destaques_dia').where('loja', '==', x.id).where('mes', '==', mes).get()))).flatMap(docsDe); let donos = [eu.uid];
    const como = new URLSearchParams(location.search).get('como'); if (como) donos = docsDe(await db.collection('anunciantes').where('email', '==', como.toLowerCase()).get()).map(x => x.id);
    const an = (await Promise.all(donos.map(u => db.collection('anuncios_dia').where('dono', '==', u).get()))).flatMap(docsDe).filter(x => x.dia.slice(0, 7) === mes);
    if (rMes !== mes || v.hidden) return;
    const vis = l.filter(x => x.codigo === '-'), add = l.filter(x => x.codigo !== '-'), s = (a, k = 'n') => a.reduce((t, x) => t + (x[k] || 0), 0), dia = {}, prod = {}; vis.forEach(x => dia[x.dia] = (dia[x.dia] || 0) + x.n); add.forEach(x => prod[x.codigo] = (prod[x.codigo] || 0) + x.n);
    const cods = Object.keys(prod).sort((a, b) => prod[b] - prod[a]).slice(0, 20), nomes = new Map(dest.map(o => [o.codigo, o.nome])), falta = cods.filter(c => !nomes.has(c)); if (falta.length) for (const p of (await lerPorId('produtos', falta)).values()) nomes.set(p.codigo, nomeProd(p));
    v.innerHTML = cabRelatorio(ass.nome, mes) + '<div class="cx"><div class="hd naoImp"><h2>Resultados</h2><span class="bt"><select id="rMes" aria-label="Mês" style="width:auto">' + opMeses(6, mes) + '</select><button type="button" id="rImp">Imprimir ou salvar em PDF</button></span></div><div class="kpi"><div><b>' + num(s(vis)) + '</b>vezes que viram seus destaques</div><div><b>' + num(s(add)) + '</b>vezes que puseram um destaque na lista de compras</div>' + (an.length ? '<div><b>' + num(s(an, 'v')) + '</b>visualizações dos anúncios</div><div><b>' + num(s(an, 'c')) + '</b>toques nos anúncios</div>' : '') + '</div>' + (vis.length || add.length ? grafDias(mes, dia, 'visualizações dos destaques') : '<p class="vazio">Ainda não há resultados neste mês. Eles aparecem quando alguém vê um destaque da sua loja no app.</p>') + '</div>' +
      (cods.length ? '<div class="cx"><h2>Destaques mais escolhidos</h2><div class="rol"><table><tr><th>Produto</th><th class="n">Foi para a lista</th></tr>' + cods.map(c => '<tr><td>' + esc(nomes.get(c) || c) + '</td><td class="n">' + num(prod[c]) + '</td></tr>').join('') + '</table></div></div>' : '') +
      (lojas.length > 1 ? '<div class="cx"><h2>Por loja</h2><div class="rol"><table><tr><th>Loja</th><th class="n">Viram</th><th class="n">Foi para a lista</th></tr>' + lojas.map(x => '<tr><td>' + esc(x.nome) + '</td><td class="n">' + num(s(vis.filter(y => y.loja === x.id))) + '</td><td class="n">' + num(s(add.filter(y => y.loja === x.id))) + '</td></tr>').join('') + '</table></div></div>' : '') + '<p class="mut" style="margin:0">' + NOTA_VISTA + '</p>';
    $('#rMes').onchange = e => { rMes = e.target.value; verResultados(); }; $('#rImp').onclick = () => print();
  } catch (e) { falha(e); v.innerHTML = '<div class="cx">Não foi possível carregar os resultados. Tente de novo.</div>'; }
}
function verInicio(){
  const v = $('#v-inicio'), tot = lojas.reduce((s, l) => s + ((cat[l.id] || {}).total || 0), 0), dt = lojas.reduce((s, l) => s + ativos(l.id).length, 0);
  v.innerHTML = '<div class="cx"><div class="kpi">' + (rede() ? '<div><b>' + lojas.length + '</b>lojas</div><div><b>' + lojas.filter(l => cat[l.id] && diasDe(cat[l.id].data) <= 7).length + '</b>com preço da semana</div>' : '') +
    '<div><b>' + tot.toLocaleString('pt-BR') + '</b>preços no ar</div><div><b>' + dt + ' de ' + VAGAS[ass.plano] * lojas.length + '</b>destaques em uso</div></div>' +
    '<div class="bt"><button type="button" class="pri" data-ir="precos">Enviar lista de preços</button><button type="button" data-ir="destaques">Escolher destaques</button></div>' + avisoPag() + '</div>' +
    '<div class="cx"><h2>' + (rede() ? 'Suas lojas' : lojas.length > 1 ? 'Suas lojas' : 'Sua loja') + '</h2><div class="rol"><table><tr><th>Loja</th><th>Última lista</th><th class="n">Preços</th><th class="n">Destaques</th></tr>' +
    lojas.map(l => '<tr><td><b>' + esc(l.nome) + '</b><div class="mut">' + esc(l.local || '') + '</div></td><td>' + situacao(l.id) + '</td><td class="n">' + ((cat[l.id] || {}).total || 0).toLocaleString('pt-BR') + '</td><td class="n">' + ativos(l.id).length + '/' + VAGAS[ass.plano] + '</td></tr>').join('') + '</table></div></div>' +
    '<div class="cx"><h2>Publicidade</h2><p style="margin:0">Quer divulgar a loja, um serviço ou um evento, sem falar de preço? Crie um anúncio para as pessoas da sua região. Você também pode escolher um produto da sua lista.</p><a href="anuncie.html' + (DEMO ? '?demo=' + ass.plano : new URLSearchParams(location.search).get('como') ? '?como=' + encodeURIComponent(new URLSearchParams(location.search).get('como')) : '') + '">Criar anúncio</a></div>';
  v.onclick = e => { const b = e.target.closest('[data-ir]'); if (b) ir(b.dataset.ir); };
}
// ----- preços -----
function verPrecos(){
  const p = $('#pLojas'); p.hidden = lojas.length < 2;
  if (!p.hidden && !p.innerHTML) { p.innerHTML = '<div class="hd"><h3>Esta lista vale para</h3><button type="button" class="link" id="bTodas">Marcar ou desmarcar todas</button></div><div class="g2" style="gap:4px 14px">' + lojas.map(l => '<label class="k"><input type="checkbox" data-loja="' + esc(l.id) + '" checked> ' + esc(l.nome) + '</label>').join('') + '</div><p class="mut" style="margin:0">Se o arquivo tiver uma coluna "loja" ou "CNPJ", cada linha vai para a loja indicada nela.</p>';
    $('#bTodas').onclick = () => { const c = $$('[data-loja]'), on = c.some(x => !x.checked); c.forEach(x => x.checked = on); }; }
  verAtual();
}
$('#bModelo').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\uFEFFcodigo;nome;marca;unidade;preco' + (rede() ? ';loja' : '') + '\r\n7891000000014;Café torrado e moído 500g;Marca Exemplo;un;18,90' + (rede() ? ';' + lojas[0].nome : '') + '\r\n;Tomate kg;;kg;6,99' + (rede() ? ';' + lojas[0].nome : '') + '\r\n'], {type: 'text/csv'})); a.download = 'modelo-prezzino.csv'; a.click(); };
$('#arq').onchange = e => { if (e.target.files[0]) receber(e.target.files[0]); e.target.value = ''; };
['dragover', 'dragleave', 'drop'].forEach(t => $('#solta').addEventListener(t, e => { e.preventDefault(); $('#solta').classList.toggle('sobre', t === 'dragover'); if (t === 'drop' && e.dataTransfer.files[0]) receber(e.dataTransfer.files[0]); }));
async function receber(f){
  $('#pRes').hidden = true; $('#pCol').hidden = true;
  try { const lin = await lerArquivo(f); if (!lin.length) throw new Error('o arquivo está vazio'); const {m, temCab} = acharColunas(lin); env = {arq: f.name, lin, temCab, m}; if ('codigo' in m && 'nome' in m && 'preco' in m) await tratar(); else pedirColunas(); }
  catch (e) { toast('Não consegui ler: ' + e.message + '.'); }
}
function pedirColunas(){
  const p = $('#pCol'), n = Math.max(...env.lin.slice(0, 20).map(l => l.length)), rot = i => (env.temCab && env.lin[0][i] ? env.lin[0][i] : 'Coluna ' + (i + 1)) + (env.lin[1] && env.lin[1][i] ? ' (ex.: ' + env.lin[1][i].slice(0, 24) + ')' : '');
  p.hidden = false; p.innerHTML = '<h2>Qual coluna é qual?</h2><div class="g2">' + COLUNAS.filter(c => c[0] !== 'loja' || lojas.length > 1).map(([k, t]) => '<label class="c">' + t + '<select data-col="' + k + '"><option value="">Não tem</option>' + Array.from({length: n}, (_, i) => '<option value="' + i + '"' + (env.m[k] === i ? ' selected' : '') + '>' + esc(rot(i)) + '</option>').join('') + '</select></label>').join('') +
    '</div><label class="k"><input type="checkbox" id="cCab"' + (env.temCab ? ' checked' : '') + '> A primeira linha é o título das colunas</label><button type="button" class="pri" id="bCol" style="justify-self:start">Conferir a lista</button>';
  $('#bCol').onclick = async () => { env.m = {}; $$('[data-col]').forEach(s => { if (s.value !== '') env.m[s.dataset.col] = +s.value; }); env.temCab = $('#cCab').checked; if (!('codigo' in env.m) || !('preco' in env.m)) { toast('Indique ao menos o código e o preço.'); return; } await ocupado($('#bCol'), 'Conferindo…', tratar); };
}
const chaveLoja = t => { const n = norm(t), d = String(t).replace(/\D/g, ''); const l = lojas.find(l => l.id === t || norm(l.nome) === n || (d.length === 14 && String(l.cnpj || '').replace(/\D/g, '') === d)); return l ? l.id : ''; };
async function tratar(){
  const p = $('#pRes'), c = env.m; p.hidden = false; p.innerHTML = '<p style="margin:0">Conferindo ' + (env.lin.length - (env.temCab ? 1 : 0)).toLocaleString('pt-BR') + ' linhas…</p>'; $('#pCol').hidden = true;
  const porLoja = 'loja' in c && lojas.length > 1, alvo = porLoja ? lojas.map(l => l.id) : lojas.length > 1 ? $$('[data-loja]').filter(x => x.checked).map(x => x.dataset.loja) : [lojas[0].id];
  if (!alvo.length) { p.hidden = true; toast('Marque ao menos uma loja.'); return; }
  env.its = env.lin.slice(env.temCab ? 1 : 0).map((l, i) => ({n: i + (env.temCab ? 2 : 1), bruto: l[c.codigo] || '', nome: l[c.nome] || '', precoTxt: l[c.preco] || '', marca: 'marca' in c ? (l[c.marca] || '').slice(0, 60) : '', lojaTxt: porLoja ? l[c.loja] || '' : '', loja: porLoja ? chaveLoja(l[c.loja] || '') : ''}));
  const usadas = porLoja ? [...new Set(env.its.map(i => i.loja).filter(Boolean))] : alvo, antes = {}; env.partes = {};
  for (const m of usadas) { const k = await lerCatalogo(m); antes[m] = k ? k.itens : {}; env.partes[m] = k ? k.partes : 0; }
  env.ctx = {porLoja, loja: usadas[0], base: new Map(), antes, refs: new Map()}; env.alvo = usadas;
  conferirTudo(env.its, env.ctx); // primeira passada: descobre os códigos
  const cods = [...new Set(env.its.map(i => i.codigo).filter(Boolean))], ja = new Set(Object.values(antes).flatMap(a => Object.keys(a))), refs = [...new Set(env.its.map(i => i.gen || (/^ref-/.test(i.codigo || '') ? i.codigo : '')).filter(Boolean))];
  env.ctx.base = await lerPorId('produtos', cods);
  for (let i = 0; i < refs.length; i += 10) { const g = {}; for (const d of docsDe(await db.collection('precos').where('codigo', 'in', refs.slice(i, i + 10)).limit(120).get())) (g[d.codigo] = g[d.codigo] || []).push(d.preco); for (const k in g) { g[k].sort((a, b) => a - b); env.ctx.refs.set(k, g[k][g[k].length >> 1]); } }
  env.its.forEach(i => { i.fora = false; i.repetido = false; }); conferirTudo(env.its, env.ctx); env.aba = 'pend'; verResultado();
}
const pend = () => env.its.filter(i => !i.fora && i.st !== 'ok'), bons = () => env.its.filter(i => !i.fora && i.st === 'ok');
function verResultado(){
  const p = $('#pRes'), b = bons(), q = pend(), rep = env.its.filter(i => i.repetido).length, nov = new Set(b.filter(i => i.novo).map(i => i.codigo)).size;
  const vis = (env.aba === 'pend' ? q : b).slice(0, 100);
  p.innerHTML = '<div class="hd"><h2>' + esc(env.arq) + '</h2><button type="button" class="link" id="bCols">Trocar colunas</button></div>' +
    '<div class="kpi"><button type="button" data-aba2="ok"><b>' + b.length.toLocaleString('pt-BR') + '</b>prontos para publicar</button><button type="button" data-aba2="pend"><b>' + q.length.toLocaleString('pt-BR') + '</b>para corrigir</button><div><b>' + nov.toLocaleString('pt-BR') + '</b>produtos novos no Prezzino</div></div>' +
    (rep ? '<p class="mut" style="margin:0">' + rep + (rep === 1 ? ' linha repetida, com o mesmo preço, foi ignorada.' : ' linhas repetidas, com o mesmo preço, foram ignoradas.') + '</p>' : '') +
    '<div class="avisoB"><b>Ao publicar:</b><label class="k"><input type="radio" name="modo" value="so"' + (env.modo !== 'tudo' ? ' checked' : '') + '> Atualizar só os produtos deste arquivo</label><label class="k"><input type="radio" name="modo" value="tudo"' + (env.modo === 'tudo' ? ' checked' : '') + '> Este arquivo é a lista completa: tirar do ar o que não está nele</label></div>' +
    '<div class="bt"><button type="button" class="pri" id="bPub"' + (b.length ? '' : ' disabled') + '>Publicar ' + b.length.toLocaleString('pt-BR') + ' preços' + (!env.ctx.porLoja && env.alvo.length > 1 ? ' em ' + env.alvo.length + ' lojas' : '') + '</button>' + (q.length ? '<button type="button" id="bBaixar">Baixar os ' + q.length + ' para corrigir</button>' : '') + '</div>' +
    '<h3>' + (env.aba === 'pend' ? 'Para corrigir' : 'Prontos para publicar') + '</h3>' +
    (vis.length ? '<div class="rol"><table><tr><th>Linha</th><th>Código de barras</th><th>Produto</th><th>Preço</th><th>' + (env.aba === 'pend' ? 'O que houve' : '') + '</th></tr>' + vis.map(i => { const x = env.its.indexOf(i); return '<tr data-i="' + x + '"><td>' + i.n + '</td><td style="min-width:150px"><input data-c="bruto" aria-label="Código de barras" value="' + esc(i.st === 'ok' ? i.codigo : i.bruto) + '"></td><td style="min-width:220px"><input data-c="nome" aria-label="Produto" value="' + esc(i.nome) + '">' + (i.loja ? '<div class="mut">' + esc(nomeLoja(i.loja)) + '</div>' : '') + '</td><td style="min-width:100px"><input data-c="precoTxt" aria-label="Preço" inputmode="decimal" value="' + esc(i.preco > 0 ? i.preco.toFixed(2).replace('.', ',') : i.precoTxt) + '"></td><td style="min-width:200px">' + (i.motivo ? '<div class="mut">' + esc(i.motivo) + '</div>' : '') + '<div class="bt">' + (i.st === 'duv' ? '<button type="button" class="link" data-certo>Está certo</button>' : '') + '<button type="button" class="link" data-tira>Excluir</button></div></td></tr>'; }).join('') + '</table></div>' : '<p class="vazio">Nada por aqui.</p>') + ((env.aba === 'pend' ? q : b).length > 100 ? '<p class="mut" style="margin:0">Mostrando 100. Corrija o restante no arquivo e envie de novo.</p>' : '');
}
$('#pRes').addEventListener('click', async e => {
  const a = e.target.closest('[data-aba2]'); if (a) { env.aba = a.dataset.aba2; verResultado(); return; }
  if (e.target.id === 'bCols') { pedirColunas(); return; }
  if (e.target.id === 'bPub') { await ocupado(e.target, 'Publicando…', publicar); return; }
  if (e.target.id === 'bBaixar') { const l = pend().map(i => [i.bruto, i.nome, i.marca, i.precoTxt, i.lojaTxt, i.motivo].map(x => '"' + String(x || '').replace(/"/g, '""') + '"').join(';')), k = document.createElement('a'); k.href = URL.createObjectURL(new Blob(['\uFEFFcodigo;nome;marca;preco;loja;problema\r\n' + l.join('\r\n')], {type: 'text/csv'})); k.download = 'para-corrigir.csv'; k.click(); return; }
  const tr = e.target.closest('tr[data-i]'); if (!tr) return; const i = env.its[+tr.dataset.i];
  if (e.target.matches('[data-certo]')) i.certo = true; else if (e.target.matches('[data-tira]')) i.fora = true; else return;
  refazer();
});
function refazer(){ env.its.forEach(i => { if (i.repetido) { i.repetido = false; i.fora = false; } }); conferirTudo(env.its, env.ctx); verResultado(); }
$('#pRes').addEventListener('change', async e => {
  if (e.target.name === 'modo') { env.modo = e.target.value; return; }
  const tr = e.target.closest('tr[data-i]'), c = e.target.dataset.c; if (!tr || !c) return; const i = env.its[+tr.dataset.i]; i[c] = e.target.value; i.certo = false;
  if (c === 'bruto') { conferir(i, env.ctx); if (i.codigo && !env.ctx.base.has(i.codigo)) try { for (const [k, v] of await lerPorId('produtos', [i.codigo])) env.ctx.base.set(k, v); } catch (x) {} }
  refazer();
});
async function publicar(){
  const b = bons(), h = hoje(); if (!b.length) return;
  if (env.modo === 'tudo' && !await confirmar('Trocar a lista inteira?', 'Os produtos que não estão neste arquivo saem do ar em ' + (env.alvo.length === 1 ? 'sua loja' : env.alvo.length + ' lojas') + '. Os que estão para corrigir continuam com o preço anterior.', 'Trocar a lista')) return;
  const novos = new Map(); for (const i of b) if (i.novo && !/^ref-/.test(i.codigo)) novos.set(i.codigo, i);
  await gravarVarios([...novos].map(([c, i]) => { const l = lerQtd(i.nome); return x => x.set(db.doc('produtos/' + segId(c)), Object.assign({codigo: c, nome: i.nome, marca: i.marca || '', qtd: l.qtd || '', un: l.un || 'un', criado: Date.now(), por: eu.uid, origem: 'loja', editadoPor: eu.uid, editadoNome: 'Loja', editadoEm: Date.now()}, camposBusca(i.nome, i.marca))); }), (n, t) => { $('#bPub').textContent = 'Cadastrando produtos: ' + n + ' de ' + t; });
  $('#bPub').textContent = 'Publicando…'; const pendC = new Set(pend().map(i => i.codigo).filter(Boolean));
  for (const m of env.alvo) {
    const meus = b.filter(i => !env.ctx.porLoja || i.loja === m); if (!meus.length) continue;
    const ant = env.ctx.antes[m] || {}, itens = {}; for (const c in ant) if (env.modo !== 'tudo' || pendC.has(c)) itens[c] = ant[c];
    const ger = {}; for (const i of meus) { const pb = env.ctx.base.get(i.codigo) || {}; itens[i.codigo] = [i.preco, h, (i.marca || pb.marca || '').slice(0, 40), (pb.nome || i.nome).slice(0, 70)]; if (i.gen && (!ger[i.gen] || i.preco < ger[i.gen][0])) ger[i.gen] = [i.preco, h, i.marca || i.nome.slice(0, 60)]; }
    for (const g in ger) itens[g] = ger[g]; // o genérico leva a marca mais barata da loja
    await gravarCatalogo(m, itens, env.partes[m]); cat[m] = (await db.doc('catalogos/' + m).get()).data(); env.ctx.antes[m] = itens; env.partes[m] = cat[m].partes;
  }
  for (const [c, i] of novos) env.ctx.base.set(c, {codigo: c, nome: i.nome, marca: i.marca || ''});
  const r = pend(); env.its = r; toast(b.length.toLocaleString('pt-BR') + ' preços publicados.' + (r.length ? ' Faltam ' + r.length + ' para corrigir.' : ''));
  if (r.length) { env.modo = 'so'; env.aba = 'pend'; verResultado(); } else { $('#pRes').hidden = true; env = null; } verAtual();
}
// ----- o que está no ar -----
let atual = {m: '', itens: null, nomes: new Map()};
async function verAtual(){
  const p = $('#pAtual'); if (!lojas.some(l => cat[l.id])) { p.innerHTML = '<h2>No ar agora</h2><p class="vazio">Nenhum preço publicado. Envie a primeira lista acima.</p>'; return; }
  const m = $('#aLoja') ? $('#aLoja').value : (lojas.find(l => cat[l.id]) || lojas[0]).id;
  p.innerHTML = '<div class="hd"><h2>No ar agora</h2>' + situacao(m) + '</div><div class="g2">' + (lojas.length > 1 ? '<label class="c">Loja<select id="aLoja">' + lojas.map(l => '<option value="' + esc(l.id) + '"' + (l.id === m ? ' selected' : '') + '>' + esc(l.nome) + '</option>').join('') + '</select></label>' : '') + '<label class="c">Buscar por nome ou código<input id="aBusca" type="search"></label></div><div id="aLista"></div>';
  if ($('#aLoja')) $('#aLoja').onchange = verAtual; let t = 0; $('#aBusca').oninput = () => { clearTimeout(t); t = setTimeout(listarAtual, 300); };
  const k = await lerCatalogo(m); atual.m = m; atual.itens = k ? k.itens : {}; atual.partes = k ? k.partes : 0; listarAtual();
}
async function listarAtual(){
  const q = $('#aBusca').value.trim(), el = $('#aLista'); let cs = Object.keys(atual.itens);
  if (q.length > 1) { const a = new Set((await buscarProdutos(q)).map(p => { atual.nomes.set(p.codigo, p); return p.codigo; })); cs = cs.filter(c => a.has(c) || c === q); }
  const tot = cs.length; cs = cs.slice(0, 30); const falta = cs.filter(c => !atual.nomes.has(c)); if (falta.length) for (const p of (await lerPorId('produtos', falta)).values()) atual.nomes.set(p.codigo, p);
  el.innerHTML = cs.length ? '<div class="rol"><table><tr><th>Produto</th><th>Atualizado</th><th style="width:130px">Preço</th><th></th></tr>' + cs.map(c => '<tr data-k="' + esc(c) + '"><td>' + esc(nomeProd(atual.nomes.get(c)) || c) + (atual.itens[c][2] && /^ref-/.test(c) ? '<div class="mut">' + esc(atual.itens[c][2]) + '</div>' : '') + '</td><td>' + esc(quando(atual.itens[c][1])) + '</td><td><input inputmode="decimal" aria-label="Preço" value="' + atual.itens[c][0].toFixed(2).replace('.', ',') + '"></td><td><button type="button" class="link perigo" data-x>Tirar do ar</button></td></tr>').join('') + '</table></div>' + (tot > 30 ? '<p class="mut">Mostrando 30 de ' + tot.toLocaleString('pt-BR') + '. Use a busca.</p>' : '') : '<p class="vazio">Nenhum produto encontrado.</p>';
}
async function mudarAtual(f, aviso){ try { f(); await gravarCatalogo(atual.m, atual.itens, atual.partes); cat[atual.m] = (await db.doc('catalogos/' + atual.m).get()).data(); atual.partes = cat[atual.m].partes; toast(aviso); listarAtual(); } catch (e) { falha(e); } }
$('#pAtual').addEventListener('change', e => { const tr = e.target.closest('tr[data-k]'); if (!tr) return; const v = lerPreco(e.target.value), k = tr.dataset.k; if (!(v > 0 && v < 100000)) { toast('Digite o preço, por exemplo 24,90.'); return; } mudarAtual(() => { const a = atual.itens[k]; atual.itens[k] = [v, hoje(), ...a.slice(2)]; }, 'Preço atualizado.'); });
$('#pAtual').addEventListener('click', e => { if (!e.target.matches('[data-x]')) return; const k = e.target.closest('tr').dataset.k; mudarAtual(() => { delete atual.itens[k]; }, 'Produto fora do ar.'); });
// ----- destaques -----
let dSel = null;
function verDestaques(){
  const v = $('#v-destaques'), max = VAGAS[ass.plano];
  v.innerHTML = '<div class="cx"><h2>Destacar um produto</h2><p style="margin:0">O destaque aparece para quem está perto da loja, no espaço Patrocinado. O preço é o da sua lista, e a ordem da comparação de preços não muda.</p>' +
    '<label class="c">Buscar na sua lista de preços<input id="dBusca" type="search" placeholder="Nome ou código de barras"></label><div id="dRes"></div>' +
    '<form id="dForm" hidden style="display:grid;gap:14px"><div class="avisoB" id="dProd"></div>' + (lojas.length > 1 ? '<div><b>Em quais lojas</b><div class="g2" style="gap:4px 14px" id="dLojas"></div></div>' : '') + '<div class="g2"><label class="c">Frase curta (opcional)<input id="dTit" maxlength="40" placeholder="Ex.: Leve 3, pague 2"></label><label class="c">Mostrar até<input id="dAte" type="date" min="' + hoje() + '" max="' + somaDias(30) + '" value="' + somaDias(7) + '" required></label></div><button class="pri" style="justify-self:start">Destacar</button></form></div>' +
    lojas.map(l => { const o = dest.filter(x => x.mercadoId === l.id).sort((a, b) => b.ate.localeCompare(a.ate)); return '<div class="cx"><div class="hd"><h2>' + esc(l.nome) + '</h2><span class="tag">' + ativos(l.id).length + ' de ' + max + ' em uso</span></div>' + (o.length ? '<div class="rol"><table>' + o.map(x => '<tr><td><b>' + esc(x.nome) + '</b>' + (x.titulo ? '<div class="mut">' + esc(x.titulo) + '</div>' : '') + '</td><td class="n">' + brl(x.preco) + '</td><td>' + (x.ate >= hoje() ? 'até ' + dBR(x.ate) : '<span class="tag er">vencido</span>') + '</td><td><button type="button" class="link perigo" data-dx="' + esc(x.id) + '">Tirar</button></td></tr>').join('') + '</table></div>' : '<p class="vazio">Nenhum destaque nesta loja.</p>') + '</div>'; }).join('');
  let t = 0; $('#dBusca').oninput = () => { clearTimeout(t); t = setTimeout(buscarDest, 300); }; $('#dForm').onsubmit = salvarDest;
}
const catCheio = {}; const itensDe = async m => { const v = (cat[m] || {}).versao; if (!catCheio[m] || catCheio[m].v !== v) catCheio[m] = {v, i: ((await lerCatalogo(m)) || {itens: {}}).itens}; return catCheio[m].i; };
async function buscarDest(){
  const q = $('#dBusca').value.trim(); if (q.length < 2) { $('#dRes').innerHTML = ''; return; }
  try { const ps = await buscarProdutos(q), its = {}; for (const l of lojas) its[l.id] = await itensDe(l.id); const r = ps.filter(p => lojas.some(l => its[l.id][p.codigo])).slice(0, 12); dSel = {r, its};
    $('#dRes').innerHTML = r.length ? r.map((p, i) => { const pr = lojas.map(l => its[l.id][p.codigo]).filter(Boolean).map(x => x[0]), a = Math.min(...pr), b = Math.max(...pr); return '<div class="hd" style="border-bottom:1px solid var(--line);padding:8px 0"><span>' + esc(nomeProd(p)) + '</span><span class="bt"><b>' + brl(a) + (b > a ? ' a ' + brl(b) : '') + '</b><button type="button" data-de="' + i + '">Escolher</button></span></div>'; }).join('') : '<p class="vazio">Não está na sua lista de preços. Publique o preço primeiro.</p>'; } catch (e) { falha(e); }
}
$('#v-destaques').addEventListener('click', async e => {
  const b = e.target.closest('[data-de]'), x = e.target.closest('[data-dx]');
  if (b) { dSel.p = dSel.r[+b.dataset.de]; $('#dForm').hidden = false; $('#dProd').innerHTML = '<b>' + esc(nomeProd(dSel.p)) + '</b>'; if ($('#dLojas')) $('#dLojas').innerHTML = lojas.map(l => { const i = dSel.its[l.id][dSel.p.codigo], cheia = ativos(l.id).length >= VAGAS[ass.plano]; return '<label class="k"><input type="checkbox" value="' + esc(l.id) + '"' + (i && !cheia ? ' checked' : ' disabled') + '> ' + esc(l.nome) + ' <span class="mut">' + (!i ? 'sem preço' : cheia ? 'sem vaga' : brl(i[0])) + '</span></label>'; }).join(''); $('#dForm').scrollIntoView({block: 'nearest'}); }
  if (x) { try { await db.doc('ofertas/' + x.dataset.dx).delete(); await lerDestaques(); toast('Destaque retirado.'); verDestaques(); } catch (err) { falha(err); } }
});
async function salvarDest(e){
  e.preventDefault(); const p = dSel.p, ls = lojas.length > 1 ? $$('#dLojas input:checked').map(x => x.value) : [lojas[0].id], max = VAGAS[ass.plano]; if (!ls.length) { toast('Escolha ao menos uma loja.'); return; }
  await ocupado(e.submitter || $('#dForm button.pri'), 'Salvando…', async () => {
    const ops = []; for (const m of ls) { const us = ativos(m); let s = (dest.find(o => o.mercadoId === m && o.codigo === p.codigo && o.slot) || {}).slot; if (!s) for (let k = 1; k <= max && !s; k++) if (!us.some(o => o.slot === k)) s = k; if (!s || (us.length >= max && !us.some(o => o.slot === s))) { toast('Sem vaga em ' + nomeLoja(m) + '. Tire um destaque antes.'); return; }
      ops.push(x => x.set(db.doc('ofertas/' + m + '__d' + s), {codigo: p.codigo, nome: nomeProd(p).slice(0, 160), mercadoId: m, preco: dSel.its[m][p.codigo][0], ate: $('#dAte').value, titulo: $('#dTit').value.trim().slice(0, 40), criado: Date.now(), slot: s})); }
    await gravarVarios(ops); await lerDestaques(); toast('Destaque no ar.'); verDestaques();
  });
}
