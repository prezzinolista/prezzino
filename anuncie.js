// Prezzino: página do anunciante. Cria anúncios sem preço, por região; a equipe aprova antes de aparecer.
'use strict';
let minhasLojas = [], semProduto = '', perfil = null, meus = [], cont = [], ir = null, edit = null, img = null;
const EST = {pendente: ['am', 'Em análise'], aprovado: ['', 'Aprovado'], recusado: ['er', 'Recusado'], pausado: ['am', 'Pausado']};
const estado = a => a.status === 'aprovado' && a.fim < hoje() ? ['er', 'Encerrado'] : a.status === 'aprovado' && a.inicio > hoje() ? ['', 'Começa em ' + dBR(a.inicio)] : a.status === 'aprovado' ? ['', 'No ar'] : EST[a.status] || ['', a.status];
ligar(async () => {
  const d = await db.doc('anunciantes/' + eu.uid).get(); perfil = d.exists ? d.data() : null; await carregar();
  // assinante Loja Pro ou Rede pode anunciar um produto da própria lista
  // a equipe pode criar o anúncio por um assinante: anuncie.html?como=e-mail
  const como = new URLSearchParams(location.search).get('como'), mail = (como || eu.email).toLowerCase(), as = await db.doc('assinantes/' + mail).get(), s = as.exists ? as.data() : null;
  if (como && s) document.body.insertAdjacentHTML('afterbegin', '<div class="avisoB" style="border-radius:0;text-align:center">Você está anunciando por <b>' + esc(s.nome) + '</b>, como equipe.</div>');
  if (s && s.ativo && emDia(s)) { const ms = await lerPorId('mercados', s.lojas); minhasLojas = s.lojas.filter(i => ms.has(i)).map(i => Object.assign({id: i}, ms.get(i))).sort((a, b) => a.nome.localeCompare(b.nome)); }
  if (!minhasLojas.length) semProduto = !s ? 'Assinantes Loja Pro e Rede podem escolher um produto da própria lista. O e-mail conectado, ' + mail + ', não tem assinatura. Se a loja já assina, saia e entre com o e-mail da assinatura.' : !s.ativo ? 'A assinatura de ' + mail + ' está suspensa. Por isso, não dá para escolher um produto da lista.' : !emDia(s) ? 'A assinatura de ' + mail + ' venceu em ' + dBR(s.ate) + '. Por isso, não dá para escolher um produto da lista.' : 'A assinatura de ' + mail + ' não tem loja vinculada. Fale com a equipe do Prezzino.';
  pronto();
  ir = abas([['meus', 'Meus anúncios'], ['novo', 'Criar anúncio'], ['dados', 'Meus dados']], v => { if (v === 'meus') verMeus(); if (v === 'novo') verNovo(); if (v === 'dados') verDados(); });
  ir(!perfil ? 'dados' : meus.length ? 'meus' : 'novo');
});
async function carregar(){ meus = docsDe(await db.collection('anuncios').where('dono', '==', eu.uid).get()).sort((a, b) => b.criado - a.criado); cont = docsDe(await db.collection('anuncios_dia').where('dono', '==', eu.uid).get()); }
function verDados(){
  const p = perfil || {};
  $('#v-dados').innerHTML = '<form class="cx" id="fD" style="max-width:560px"><h2>' + (perfil ? 'Seus dados' : 'Antes de anunciar') + '</h2><p style="margin:0">Só a equipe do Prezzino vê estes dados. Ela usa o contato para combinar valor e pagamento.</p><label class="c">Seu nome ou o da empresa<input id="dN" maxlength="80" required value="' + esc(p.nome || '') + '"></label><label class="c">WhatsApp ou telefone<input id="dC" maxlength="80" required inputmode="tel" value="' + esc(p.contato || '') + '"></label><label class="c">CNPJ ou CPF (opcional)<input id="dD" maxlength="20" value="' + esc(p.documento || '') + '"></label><button class="pri" style="justify-self:start">Salvar</button></form>';
  $('#fD').onsubmit = async e => { e.preventDefault(); const n = {nome: $('#dN').value.trim(), contato: $('#dC').value.trim(), documento: $('#dD').value.trim(), email: eu.email, criado: p.criado || Date.now()}, novo = !perfil; await ocupado(e.submitter, 'Salvando…', async () => { await db.doc('anunciantes/' + eu.uid).set(n); perfil = n; toast('Dados salvos.'); if (novo) ir('novo'); }); };
}
async function verMeus(){
  const v = $('#v-meus');
  v.innerHTML = meus.length ? meus.map(a => { const [c, t] = estado(a), x = cont.filter(k => k.anuncio === a.id), s = k => x.reduce((n, y) => n + (y[k] || 0), 0).toLocaleString('pt-BR'); return '<div class="cx"><div class="hd"><span class="tag ' + c + '">' + esc(t) + '</span><span class="mut">' + dBR(a.inicio) + ' a ' + dBR(a.fim) + ' · até ' + a.raio + ' km de ' + esc(a.lugar) + '</span></div><div data-img="' + a.id + '">' + cartaoAnuncio(a, '') + '</div>' + (a.motivo ? '<div class="avisoB er"><b>Motivo:</b> ' + esc(a.motivo) + '</div>' : '') + '<div class="hd"><span><b>' + s('v') + '</b> visualizações · <b>' + s('c') + '</b> toques no link</span><span class="bt"><button type="button" data-ed="' + a.id + '">Editar</button>' + (a.status === 'aprovado' && a.fim >= hoje() ? '<button type="button" data-pa="' + a.id + '">Pausar</button>' : '') + '<button type="button" class="link perigo" data-ex="' + a.id + '">Excluir</button></span></div></div>'; }).join('') : '<div class="cx"><h2>Nenhum anúncio ainda</h2><p style="margin:0">Mostre sua loja, marca ou serviço para quem faz compras perto de você.</p><button type="button" class="pri" data-novo style="justify-self:start">Criar anúncio</button></div>';
  for (const a of meus) if (a.temImg) imgAnuncio(a.id).then(i => { const e = $('[data-img="' + a.id + '"]'); if (e && i) e.innerHTML = cartaoAnuncio(a, i); });
}
$('#v-meus').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const {ed, pa, ex} = b.dataset;
  if ('novo' in b.dataset) { edit = null; ir('novo'); }
  if (ed) { edit = meus.find(a => a.id === ed); ir('novo'); }
  if (pa) await ocupado(b, 'Pausando…', async () => { await db.doc('anuncios/' + pa).update({status: 'pausado', mudado: Date.now()}); await carregar(); verMeus(); toast('Anúncio pausado. Para voltar, edite e envie de novo.'); });
  if (ex && await confirmar('Excluir anúncio?', 'O anúncio sai do ar e não pode ser recuperado.', 'Excluir')) try { const a = meus.find(x => x.id === ex); if (a.temImg) await db.doc('anuncios_img/' + ex).delete(); await db.doc('anuncios/' + ex).delete(); await carregar(); verMeus(); toast('Anúncio excluído.'); } catch (x) { falha(x); }
});
// produtos da lista publicada pela loja; nas listas antigas, sem nome gravado, busca o nome no catálogo
const listas = {};
async function listaDaLoja(m){
  const it = ((await lerCatalogo(m)) || {itens: {}}).itens, cods = Object.keys(it).filter(k => !/^ref-/.test(k) || it[k][3] || !it[k][2]), sem = cods.filter(k => !it[k][3]), nomes = sem.length ? await lerPorId('produtos', sem.slice(0, 1500)) : new Map();
  return cods.map(k => { const p = nomes.get(k) || {}, nome = (it[k][3] || p.nome || '').replace(/ \(genérico\)$/, ''), marca = it[k][2] || p.marca || ''; return {codigo: k, nome, marca, t: norm(nome + ' ' + marca) + ' ' + k}; }).filter(p => p.nome).sort((a, b) => a.nome.localeCompare(b.nome));
}
// localização do aparelho, arredondada para cerca de 1 km: o anúncio é público, e o endereço exato não precisa ser
const minhaLocal = () => new Promise((ok, erro) => { if (!navigator.geolocation) { erro(new Error('sem gps')); return; } navigator.geolocation.getCurrentPosition(p => { const lat = +p.coords.latitude.toFixed(2), lng = +p.coords.longitude.toFixed(2), q = REG.map(r => [hav({lat, lng}, {lat: r[1], lng: r[2]}), r[0]]).sort((a, b) => a[0] - b[0])[0]; ok({lat, lng, lugar: q[0] < 15 ? 'um ponto perto de ' + q[1] : 'localização do anunciante'}); }, erro, {enableHighAccuracy: false, timeout: 15000, maximumAge: 6e5}); });
async function verNovo(){
  if (!perfil) { toast('Preencha seus dados primeiro.'); ir('dados'); return; }
  const a = edit || {tipo: 'negocio', anunciante: perfil.nome.slice(0, 60), titulo: '', texto: '', link: '', raio: 10, inicio: hoje(), fim: somaDias(30), lugar: ''}; img = null; const im0 = edit && edit.temImg ? await imgAnuncio(edit.id) : ''; let gps = null, prod = a.produto ? {codigo: a.produto, nome: a.produtoNome, loja: a.mercadoId} : null, naLoja = null;
  $('#v-novo').innerHTML = '<form class="cx" id="fA"><div class="hd"><h2>' + (edit ? 'Editar anúncio' : 'Criar anúncio') + '</h2>' + (edit ? '<button type="button" class="link" id="aCanc">Criar outro em vez de editar</button>' : '') + '</div>' +
    '<p style="margin:0">O anúncio aparece com o rótulo Publicidade, só para quem está na área escolhida. Para divulgar preço de produto, use os destaques do plano Loja Pro ou Rede.</p>' + (edit && edit.status === 'aprovado' ? '<div class="avisoB">Ao salvar, o anúncio sai do ar até a equipe aprovar a mudança.</div>' : '') +
    (minhasLojas.length ? '<div class="avisoB" style="display:grid;gap:10px"><b>Anunciar um produto da sua lista (opcional)</b><div id="aProd"></div></div>' : '<p class="mut" id="aSem" style="margin:0">' + esc(semProduto) + '</p>') +
    '<div class="g2"><label class="c">Quem anuncia<select id="aTipo"><option value="mercado">Supermercado</option><option value="marca">Marca ou indústria</option><option value="negocio">Outro negócio da região</option></select></label><label class="c">Nome que aparece<input id="aNome" maxlength="60" required value="' + esc(a.anunciante) + '"></label></div>' +
    '<label class="c">Título (até 40 letras)<input id="aTit" maxlength="40" required value="' + esc(a.titulo) + '"></label><label class="c">Texto (até 90 letras)<input id="aTxt" maxlength="90" value="' + esc(a.texto) + '"></label><div class="avisoB" id="aAv" hidden></div>' +
    '<div class="g2"><label class="c">Link ao tocar (opcional)<input id="aLink" type="url" maxlength="300" placeholder="https://" pattern="https://.*" value="' + esc(a.link) + '"></label><label class="c">Imagem (opcional)<input id="aImg" type="file" accept="image/*"></label></div>' +
    '<h3>Onde aparece</h3><div class="g2" style="align-items:start"><label class="c">Região<select id="aReg">' + opReg(edit ? 'Manter: ' + a.lugar : 'Escolha a região').replace('</option>', '</option><option value="gps">Minha localização</option>') + '</select><span class="mut" id="aGps" hidden></span></label><label class="c">ou coordenadas do seu endereço<input id="aCoord" placeholder="-15.7942, -47.8822"></label><label class="c"><span>Distância: <b id="aKm">' + a.raio + ' km</b></span><input id="aRaio" type="range" min="1" max="50" value="' + a.raio + '" style="padding:0"></label></div>' +
    '<h3>Quando aparece</h3><div class="g2"><label class="c">De<input id="aIni" type="date" required value="' + a.inicio + '"></label><label class="c">Até<input id="aFim" type="date" required value="' + a.fim + '"></label></div>' +
    '<h3>Como vai ficar</h3><div id="aPrev"></div><button class="pri" style="justify-self:start">Enviar para análise</button></form>';
  $('#aTipo').value = a.tipo; const prev = () => { $('#aKm').textContent = $('#aRaio').value + ' km'; $('#aPrev').innerHTML = cartaoAnuncio({anunciante: $('#aNome').value || 'Nome', titulo: $('#aTit').value || 'Título do anúncio', texto: $('#aTxt').value, produto: prod && prod.codigo, produtoNome: prod && prod.nome}, img || im0); const x = falaPreco($('#aTit').value + ' · ' + $('#aTxt').value); $('#aAv').hidden = !x; $('#aAv').textContent = x ? 'Seu anúncio traz “' + x + '”, que parece preço ou desconto. A publicidade é sem preço: tire esse trecho para não ser recusado.' : ''; };
  const verProduto = () => {
    const c = $('#aProd'); if (!c) return;
    if (prod) { c.innerHTML = '<div class="hd"><span><b>' + esc(prod.nome) + '</b><br><span class="mut">' + esc((minhasLojas.find(l => l.id === prod.loja) || {}).nome || '') + '</span></span><button type="button" class="link" id="aTira">Tirar produto</button></div><p class="mut" style="margin:6px 0 0">O anúncio não mostra o preço. Quem tocar em “Ver produto e preço” abre a comparação de preços da região, com o preço da sua lista.</p>'; $('#aTira').onclick = () => { prod = null; naLoja = null; verProduto(); prev(); }; return; }
    c.innerHTML = '<div class="g2">' + (minhasLojas.length > 1 ? '<label class="c">Loja<select id="aLj">' + minhasLojas.map(l => '<option value="' + esc(l.id) + '">' + esc(l.nome) + '</option>').join('') + '</select></label>' : '') + '<label class="c">Buscar na lista de preços<input id="aPb" type="search" placeholder="Nome ou código de barras"></label></div><div id="aPr"></div>';
    const buscar = async () => {
      const m = $('#aLj') ? $('#aLj').value : minhasLojas[0].id, el = $('#aPr'); let l;
      if (!listas[m]) el.innerHTML = '<p class="vazio">Carregando a lista…</p>';
      try { l = await (listas[m] = listas[m] || listaDaLoja(m)); } catch (e) { delete listas[m]; falha(e); el.innerHTML = '<p class="vazio">Não foi possível carregar a lista. Tente de novo.</p>'; return; }
      if (!$('#aPb') || ($('#aLj') && $('#aLj').value !== m)) return;
      const pal = norm($('#aPb').value).split(/[^a-z0-9]+/).filter(Boolean), r = l.filter(p => pal.every(w => p.t.includes(w))), max = 40;
      el.innerHTML = r.length ? '<div class="mut">' + (pal.length ? r.length + (r.length === 1 ? ' encontrado' : ' encontrados') : l.length.toLocaleString('pt-BR') + (l.length === 1 ? ' produto na lista' : ' produtos na lista')) + (r.length > max ? '. Mostrando ' + max + '; busque pelo nome para achar outros.' : '') + '</div><div class="rolaP">' + r.slice(0, max).map(p => '<div class="hd"><span>' + esc(p.nome) + (p.marca ? ' <span class="mut">' + esc(p.marca) + '</span>' : '') + '</span><button type="button" data-pk="' + esc(p.codigo) + '">Escolher</button></div>').join('') + '</div>' : '<p class="vazio">' + (l.length ? 'Nenhum produto com esse nome na lista desta loja.' : 'Esta loja ainda não tem lista de preços publicada. Envie a lista na página Lojas, em Preços.') + '</p>';
      el.onclick = e => { const b = e.target.closest('[data-pk]'); if (!b) return; const p = l.find(x => x.codigo === b.dataset.pk), lj = minhasLojas.find(x => x.id === m); prod = {codigo: p.codigo, nome: p.nome.slice(0, 160), loja: m}; naLoja = lj; $('#aTipo').value = 'mercado'; $('#aNome').value = lj.nome.slice(0, 60); if (!$('#aTit').value.trim()) $('#aTit').value = p.nome.slice(0, 40); $('#aReg').options[0].textContent = 'Perto da loja: ' + lj.nome; $('#aReg').value = ''; $('#aCoord').value = ''; verProduto(); prev(); };
    };
    let t = 0; $('#aPb').oninput = e => { e.stopPropagation(); clearTimeout(t); t = setTimeout(buscar, 250); }; $('#aPb').onkeydown = e => { if (e.key === 'Enter') e.preventDefault(); }; if ($('#aLj')) $('#aLj').onchange = buscar; buscar();
  };
  verProduto(); prev(); $('#fA').oninput = prev; if ($('#aCanc')) $('#aCanc').onclick = () => { edit = null; verNovo(); };
  $('#aReg').onchange = async () => {
    const m = $('#aGps'); gps = null; m.hidden = $('#aReg').value !== 'gps'; if (m.hidden) return; m.textContent = 'Procurando sua localização…'; $('#aCoord').value = '';
    try { gps = await minhaLocal(); if ($('#aReg').value === 'gps') m.textContent = 'Encontrada: ' + gps.lugar.replace('um ponto ', '') + '. Usamos um ponto aproximado, a cerca de 1 km, porque o anúncio é público.'; }
    catch (e) { $('#aReg').value = ''; m.textContent = e && e.code === 1 ? 'O navegador não liberou a localização. Permita o acesso ou escolha a região.' : 'Não foi possível achar sua localização. Escolha a região.'; m.hidden = false; }
  };
  $('#aImg').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { img = await reduzir(f); prev(); } catch (x) { toast('Não consegui abrir esta imagem. Use JPG ou PNG.'); e.target.value = ''; } };
  $('#fA').onsubmit = async e => {
    e.preventDefault(); const c = lerCoord($('#aCoord').value), rg = $('#aReg').value; if (rg === 'gps' && !gps && !c) { toast('Espere a localização aparecer ou escolha a região.'); return; } const r = rg === 'gps' ? (gps ? [gps.lugar, gps.lat, gps.lng] : null) : rg !== '' ? REG[+rg] : null;
    if ($('#aCoord').value.trim() && !c) { toast('Coordenadas inválidas. Ex.: -15.7942, -47.8822'); return; } if (!c && !r && !edit && !naLoja) { toast('Escolha a região do anúncio.'); return; } if ($('#aFim').value < $('#aIni').value || $('#aFim').value < hoje()) { toast('Confira as datas.'); return; }
    const o = {dono: eu.uid, tipo: $('#aTipo').value, anunciante: $('#aNome').value.trim(), titulo: $('#aTit').value.trim(), texto: $('#aTxt').value.trim(), link: $('#aLink').value.trim(), temImg: !!(img || im0), produto: prod ? prod.codigo : '', produtoNome: prod ? prod.nome : '', mercadoId: prod ? prod.loja : '', lugar: c ? 'endereço informado' : r ? r[0] : naLoja ? naLoja.nome : a.lugar, lat: c ? c.lat : r ? r[1] : naLoja ? naLoja.lat : a.lat, lng: c ? c.lng : r ? r[2] : naLoja ? naLoja.lng : a.lng, raio: +$('#aRaio').value, inicio: $('#aIni').value, fim: $('#aFim').value, status: 'pendente', motivo: '', criado: a.criado || Date.now(), mudado: Date.now()};
    await ocupado(e.submitter, 'Enviando…', async () => { const ref = edit ? db.doc('anuncios/' + edit.id) : db.collection('anuncios').doc(); await ref.set(o); if (img) await db.doc('anuncios_img/' + ref.id).set({d: img}); edit = null; await carregar(); toast('Enviado. A equipe analisa e entra em contato para combinar o valor.'); ir('meus'); });
  };
}
async function reduzir(f){
  const b = await createImageBitmap(f), l = Math.min(b.width, b.height), cv = document.createElement('canvas'); cv.width = cv.height = Math.min(480, l); const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(b, (b.width - l) / 2, (b.height - l) / 2, l, l, 0, 0, cv.width, cv.height);
  for (const q of [.85, .7, .5, .3]) { const d = cv.toDataURL('image/jpeg', q); if (d.length <= 150000) return d; } throw new Error('grande');
}
