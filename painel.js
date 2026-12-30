// Prezzino: base comum das páginas de Adm, lojas e anunciantes.
// Parte destas funções é cópia do index.html (busca, código de barras, medidas): ao mudar lá, mude aqui.
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl = n => Number(n).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});
const dataLocal = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const hoje = () => dataLocal(new Date()), somaDias = n => dataLocal(new Date(Date.now() + n * 864e5));
const dBR = d => d ? String(d).split('-').reverse().join('/') : '';
const diasDe = d => Math.floor((Date.parse(hoje()) - Date.parse(d || '1970-01-01')) / 864e5);
const quando = d => { const n = diasDe(d); return n <= 0 ? 'hoje' : n === 1 ? 'ontem' : 'há ' + n + ' dias'; };
const segId = s => String(s).trim().replace(/[^A-Za-z0-9_\-.~:@+]/g, '-').slice(0, 150) || 'x';
// trecho do anúncio que parece preço ou desconto; medidas como "1,25 L" não contam
const falaPreco = t => { const m = /r\$\s*\d*(?:[.,]\d+)*|(?!100\s*%)\b\d+(?:,\d+)?\s*(?:%|reais\b)(?:\s*off\b)?|\bdescontos?\b|\b\d+,\d{2}\b(?!\s*(?:l|ml|lt|litros?|kg|g|gr|gramas?|mg|m|cm|mm|metros?|un|v|w)\b)/i.exec(String(t || '')); return m ? m[0].trim() : ''; };
const norm = v => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const termosBusca = (nome, marca) => [...new Set((norm(nome) + ' ' + norm(marca)).split(/[^a-z0-9]+/).filter(w => w.length >= 3 || /^\d+$/.test(w)))].slice(0, 20);
const camposBusca = (nome, marca) => ({busca: norm(nome), buscaMarca: norm(marca), termos: termosBusca(nome, marca)});
const digitoOk = c => { if (!/^[0-9]{8}$|^[0-9]{12,14}$/.test(c)) return null; const d = c.split('').map(Number), v = d.pop(); let t = 0; d.reverse().forEach((n, i) => t += n * (i % 2 ? 1 : 3)); return (10 - t % 10) % 10 === v; };
const lerPreco = t => { t = String(t || '').trim().replace(/[^0-9.,]/g, ''); if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.'); const v = parseFloat(t); return isFinite(v) ? Math.round(v * 100) / 100 : NaN; };
const REG = [['Plano Piloto',-15.7939,-47.8828],['Asa Norte',-15.7630,-47.8830],['Asa Sul',-15.8140,-47.9000],['Lago Norte',-15.7330,-47.8460],['Lago Sul',-15.8420,-47.8420],['Sudoeste e Octogonal',-15.7990,-47.9260],['Cruzeiro',-15.7900,-47.9370],['SIA e Estrutural',-15.7840,-47.9970],['Guará',-15.8270,-47.9800],['Candangolândia',-15.8510,-47.9510],['Núcleo Bandeirante',-15.8710,-47.9680],['Park Way',-15.9000,-47.9600],['Águas Claras',-15.8390,-48.0270],['Vicente Pires',-15.8030,-48.0300],['Taguatinga',-15.8330,-48.0560],['Ceilândia',-15.8190,-48.1080],['Samambaia',-15.8760,-48.0870],['Riacho Fundo',-15.8830,-48.0170],['Riacho Fundo II',-15.9030,-48.0480],['Recanto das Emas',-15.9150,-48.0640],['Gama',-16.0170,-48.0650],['Santa Maria',-16.0190,-48.0130],['São Sebastião',-15.9020,-47.7720],['Jardim Botânico',-15.8700,-47.7900],['Paranoá',-15.7760,-47.7790],['Itapoã',-15.7480,-47.7690],['Sobradinho',-15.6530,-47.7900],['Sobradinho II',-15.6330,-47.8250],['Planaltina (DF)',-15.6200,-47.6480],['Brazlândia',-15.6700,-48.2000],['Valparaíso de Goiás',-16.0680,-47.9760],['Novo Gama',-16.0590,-48.0420],['Cidade Ocidental',-16.0760,-47.9250],['Luziânia',-16.2530,-47.9500],['Águas Lindas de Goiás',-15.7610,-48.2810],['Formosa',-15.5370,-47.3340],['Planaltina de Goiás',-15.4530,-47.6140],['Anápolis',-16.3281,-48.9534],['Goiânia',-16.6869,-49.2648],['São Paulo',-23.5505,-46.6333]];
const hav = (a, b) => { const r = Math.PI/180, dLa = (b.lat-a.lat)*r, dLo = (b.lng-a.lng)*r, h = Math.sin(dLa/2)**2 + Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dLo/2)**2; return 12742 * Math.asin(Math.sqrt(h)); };
function lerCoord(s){
  const m = String(s || '').match(/(-?\d{1,2}(?:[.,]\d+)?)\s*[;,\s]\s*(-?\d{1,3}(?:[.,]\d+)?)/); if (!m) return null;
  const lat = parseFloat(m[1].replace(',','.')), lng = parseFloat(m[2].replace(',','.'));
  return (Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && (lat || lng)) ? {lat, lng} : null;
}

const GENERICOS = [
  ['ref-acucar-cristal-5kg', /\bacucar\b.*\bcristal\b/, /organico|demerara/],
  ['ref-agua-sanitaria-1l', /\bagua sanitaria\b/, null],
  ['ref-arroz-5kg', /^arroz\b/, /integral|parboilizado|arborio|basmati|japones|organico|doce|farinha/],
  ['ref-cafe-em-po-500g', /^cafe\b/, /soluvel|capsula|grao|descafeinado|leite|gourmet|especial|organico|cappuccino|gelado/],
  ['ref-creme-dental-90g', /^(creme|gel) dental\b/, /infantil|kids/],
  ['ref-detergente-liquido-500ml', /^detergente\b/, /\bpo\b|roupa|maquina/],
  ['ref-farinha-de-trigo-1kg', /^farinha de trigo\b/, /integral|organic|sem gluten/],
  ['ref-feijao-carioca-1kg', /^feijao\b.*\bcarioca\b/, /organico|cozido|pronto/],
  ['ref-leite-uht-1l', /^leite\b/, /\bpo\b|coco|condensado|fermentado|soja|amendoa|aveia|castanha|zero|sem lactose|cabra|a2|organico|pasteurizado|sabor|chocolate|creme/],
  ['ref-macarrao-espaguete-500g', /\bespaguete\b|\bspaghetti\b/, /integral|sem gluten|instantaneo|organico|arroz|molho/],
  ['ref-margarina-500g', /^margarina\b/, null],
  ['ref-oleo-de-soja-900ml', /^oleo\b.*\bsoja\b/, null],
  ['ref-papel-higienico-folha-simples-4un', /^papel higienico\b.*\bsimples\b/, null],
  ['ref-sabao-em-po-800g', /^(sabao|lava roupas) (em )?po\b/, null],
  ['ref-sabonete-85g', /^sabonete\b/, /liquido|intimo|infantil/]
];
const medida = (q, u) => { const v = parseFloat(String(q || '').replace(',', '.')); if (!(v > 0)) return ''; u = String(u || '').toLowerCase(); return u === 'kg' ? v * 1000 + 'g' : u === 'l' ? v * 1000 + 'ml' : v + u; };

function lerQtd(q){
  const m = String(q || '').toLowerCase().replace(',', '.').match(/([0-9]+(?:\.[0-9]+)?)\s*(kg|g|gr|mg|l|lt|litros?|ml|cl|un|unidades?|rolos?)\b/);
  if (!m) return {qtd: '', un: ''};
  let v = parseFloat(m[1]), u = m[2];
  if (u === 'gr') u = 'g'; else if (u === 'mg') { v = v / 1000; u = 'g'; } else if (u === 'cl') { v = v * 10; u = 'ml'; }
  else if (/^l/.test(u)) u = 'L'; else if (/^(un|rolo)/.test(u)) u = 'un';
  return {qtd: String(+v.toFixed(3)).replace('.', ','), un: u};
}

const msgAuth = c => ({'auth/invalid-email': 'E-mail inv\u00e1lido.', 'auth/missing-password': 'Digite a senha.', 'auth/weak-password': 'A senha precisa de pelo menos 6 caracteres.', 'auth/wrong-password': 'E-mail ou senha incorretos.', 'auth/invalid-credential': 'E-mail ou senha incorretos.', 'auth/invalid-login-credentials': 'E-mail ou senha incorretos.', 'auth/user-not-found': 'E-mail ou senha incorretos.', 'auth/email-already-in-use': 'Este e-mail j\u00e1 tem conta. Toque em Entrar.', 'auth/popup-closed-by-user': 'Login cancelado.', 'auth/cancelled-popup-request': 'Login cancelado.', 'auth/popup-blocked': 'O navegador bloqueou a janela de login. Tente de novo.', 'auth/network-request-failed': 'Sem conex\u00e3o. Tente de novo.', 'auth/too-many-requests': 'Muitas tentativas. Espere um pouco.', 'auth/unauthorized-domain': 'Este endere\u00e7o ainda n\u00e3o est\u00e1 autorizado no Firebase (veja o LEIAME).', 'auth/operation-not-allowed': 'Este tipo de login n\u00e3o est\u00e1 ativado no Firebase.'}[c] || 'N\u00e3o foi poss\u00edvel entrar (' + (c || 'erro') + ').');
const VAGAS = {pro: 5, rede: 10}, NOME_PLANO = {pro: 'Loja Pro', rede: 'Rede'};
const emDia = d => !d.ate || d.ate >= hoje();
const nomeProd = p => p ? [p.nome, p.marca, p.qtd ? p.qtd + ' ' + (p.un || '') : ''].filter(Boolean).join(' · ') : '';

let toastT = 0;
function toast(t){ let e = $('#toast'); if (!e) { e = document.createElement('div'); e.id = 'toast'; e.setAttribute('role', 'status'); document.body.append(e); } e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 4500); }
function falha(e){ console.error(e); const c = e && e.code; toast(c === 'permission-denied' ? 'Sem permissão. Confira se a assinatura está ativa e se as regras do banco foram publicadas.' : c === 'resource-exhausted' ? 'Limite diário do banco atingido. Tente amanhã.' : c === 'unavailable' ? 'Sem conexão. Tente de novo.' : 'Não deu certo: ' + ((e && e.message) || 'erro') + '.'); }
// evita dois cliques e mostra o andamento no próprio botão
async function ocupado(b, texto, f){ const t = b.textContent; b.disabled = true; b.textContent = texto; try { return await f(); } catch (e) { falha(e); } finally { b.disabled = false; b.textContent = t; } }
function confirmar(titulo, texto, botao){
  return new Promise(ok => { const d = document.createElement('dialog'); d.innerHTML = '<form method="dialog"><h2>' + esc(titulo) + '</h2><p style="margin:0">' + esc(texto) + '</p><div class="bt"><button value="s" class="pri">' + esc(botao) + '</button><button value="n">Cancelar</button></div></form>';
    d.addEventListener('close', () => { ok(d.returnValue === 's'); d.remove(); }); document.body.append(d); d.showModal(); });
}
function abas(lista, abrir){
  const n = $('#abas'); n.innerHTML = '<div role="tablist">' + lista.map(([id, nome]) => '<button type="button" role="tab" data-aba="' + id + '" aria-selected="false">' + esc(nome) + '</button>').join('') + '</div>'; n.hidden = false;
  const ir = id => { $$('[data-aba]').forEach(b => b.setAttribute('aria-selected', b.dataset.aba === id)); $$('main>section').forEach(s => s.hidden = s.id !== 'v-' + id); abrir(id); };
  n.onclick = e => { const b = e.target.closest('[data-aba]'); if (b) ir(b.dataset.aba); }; return ir;
}
const contador = (id, n) => { const b = $('[data-aba=' + id + ']'); if (!b) return; const s = b.querySelector('.n'); if (s) s.remove(); if (n) b.insertAdjacentHTML('beforeend', '<span class="n">' + n + '</span>'); };
const opReg = v => '<option value="">' + esc(v) + '</option>' + REG.map((r, i) => '<option value="' + i + '">' + esc(r[0]) + '</option>').join('');

// ----- conta -----
const DEMO = new URLSearchParams(location.search).get('demo') !== null;
let db = null, auth = null, eu = null;
// guarda nome, e-mail e último acesso da conta, uma vez por dia neste aparelho, para a equipe administrar as contas
async function registrarConta(u){
  const k = u.uid + ' ' + hoje(); try { if (localStorage.getItem('lc-conta') === k) return; } catch (e) {}
  try { const r = db.doc('usuarios/' + u.uid), s = await r.get(), g = (u.providerData || []).some(p => p.providerId === 'google.com'), o = {email: u.email || '', tipo: g ? 'google' : 'senha', ultimo: hoje()};
    if (s.exists) await r.update(o); else { const c = u.metadata && new Date(u.metadata.creationTime); await r.set(Object.assign(o, {nome: (u.displayName || '').slice(0, 120), criado: c && !isNaN(c) ? dataLocal(c) : hoje()})); } try { localStorage.setItem('lc-conta', k); } catch (e) {} } catch (e) {}
}
// ligar(quandoEntrar): cuida do login e só chama a página com e-mail confirmado
function ligar(entrou){
  const cfg = window.LC_FIREBASE;
  if (!window.firebase || !cfg) { $('#entrada').innerHTML = '<div class="cx">Não foi possível conectar. Confira a internet e recarregue.</div>'; return; }
  firebase.initializeApp(cfg); db = firebase.firestore(); auth = firebase.auth();
  if (DEMO) document.body.insertAdjacentHTML('afterbegin', '<div class="avisoB" style="border-radius:0;text-align:center"><b>Demonstração.</b> Lojas, preços e anúncios são inventados, e nada é gravado.</div>');
  $('#bSair').onclick = () => auth.signOut();
  auth.onAuthStateChanged(async u => {
    eu = u && !u.isAnonymous ? u : null;
    $('#bSair').hidden = !eu; $('#abas').hidden = true; $$('main>section').forEach(s => s.hidden = true); $('#entrada').hidden = false; $('#quem').textContent = eu ? (eu.email || '') : '';
    if (!eu) { telaEntrar(); return; }
    if (!eu.emailVerified) { telaVerificar(entrou); return; }
    try { const t = await eu.getIdTokenResult(); if (!t.claims.email_verified) await eu.getIdToken(true); if ((await db.doc('bloqueados/' + eu.uid).get()).exists) { $('#entrada').innerHTML = '<div class="cx entrar"><h2>Conta bloqueada</h2><p style="margin:0">Esta conta não pode usar as páginas de lojas e anunciantes. Fale com a equipe do Prezzino.</p></div>'; return; } registrarConta(eu); $('#entrada').innerHTML = '<div class="cx">Carregando…</div>'; await entrou(eu); }
    catch (e) { falha(e); $('#entrada').innerHTML = '<div class="cx">Não foi possível carregar. Recarregue a página.</div>'; }
  });
}
function telaEntrar(){
  const p = $('#entrada');
  p.innerHTML = '<div class="cx entrar"><h2>Entrar</h2><button type="button" class="pri" id="eG">Entrar com Google</button><p class="mut" style="margin:0">ou com e-mail e senha</p><form id="eF" style="display:grid;gap:12px"><label class="c">E-mail<input type="email" id="eE" autocomplete="email" required></label><label class="c">Senha<input type="password" id="eS" autocomplete="current-password" minlength="6" required></label><div class="bt"><button class="pri">Entrar</button><button type="button" id="eN">Criar conta</button></div><button type="button" class="link" id="eR" style="justify-self:start">Esqueci a senha</button></form></div>';
  const erro = e => toast(msgAuth(e.code)), d = () => [$('#eE').value.trim(), $('#eS').value];
  $('#eG').onclick = () => auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(erro);
  $('#eF').onsubmit = e => { e.preventDefault(); auth.signInWithEmailAndPassword(...d()).catch(erro); };
  $('#eN').onclick = async () => { if (!$('#eF').reportValidity()) return; try { const r = await auth.createUserWithEmailAndPassword(...d()); await r.user.sendEmailVerification(); } catch (e) { erro(e); } };
  $('#eR').onclick = async () => { const m = $('#eE').value.trim(); if (!m) { toast('Digite seu e-mail acima.'); return; } try { await auth.sendPasswordResetEmail(m); toast('Enviamos um link para criar outra senha.'); } catch (e) { erro(e); } };
}
function telaVerificar(entrou){
  $('#entrada').innerHTML = '<div class="cx entrar"><h2>Confirme seu e-mail</h2><p style="margin:0">Enviamos um link para <b>' + esc(eu.email) + '</b>. Toque nele e volte aqui.</p><div class="bt"><button type="button" class="pri" id="vP">Já confirmei</button><button type="button" id="vR">Enviar de novo</button></div></div>';
  $('#vP').onclick = async () => { await eu.reload(); eu = auth.currentUser; if (!eu.emailVerified) { toast('Ainda não aparece confirmado. Toque no link do e-mail.'); return; } await eu.getIdToken(true); try { await entrou(eu); } catch (e) { falha(e); } };
  $('#vR').onclick = async () => { try { await eu.sendEmailVerification(); toast('E-mail enviado. Confira também o spam.'); } catch (e) { toast(msgAuth(e.code)); } };
}
const pronto = () => { $('#entrada').hidden = true; };

// ----- leitura do banco -----
const docsDe = s => s.docs.map(d => Object.assign({id: d.id}, d.data()));
async function lerPorId(col, ids){
  const out = new Map(), campo = firebase.firestore.FieldPath.documentId(), grupos = [];
  for (let i = 0; i < ids.length; i += 30) grupos.push(ids.slice(i, i + 30));
  for (let i = 0; i < grupos.length; i += 8) for (const s of await Promise.all(grupos.slice(i, i + 8).map(g => db.collection(col).where(campo, 'in', g).get()))) for (const d of s.docs) out.set(d.id, d.data());
  return out;
}
// grupos pequenos: as regras do banco têm limite de conferências por pedido
async function gravarVarios(ops, andamento){
  for (let i = 0; i < ops.length; i += 15) { const b = db.batch(); for (const f of ops.slice(i, i + 15)) f(b); await b.commit(); if (andamento) andamento(Math.min(i + 15, ops.length), ops.length); }
}
// lista de preços da loja: {codigo: [preço, data, marca, nome]} em blocos de texto
async function lerCatalogo(m){
  const meta = await db.doc('catalogos/' + m).get(); if (!meta.exists) return null;
  const s = await db.collection('catalogos/' + m + '/partes').get(), itens = {}; for (const d of s.docs) if (d.data().v === meta.data().versao) Object.assign(itens, JSON.parse(d.data().j));
  return Object.assign({itens}, meta.data());
}
async function gravarCatalogo(m, itens, partesAntes){
  const cs = Object.keys(itens).sort(), v = Date.now(), b = db.batch(); let n = 0;
  for (let i = 0; i < cs.length; i += 1000) { const o = {}; for (const c of cs.slice(i, i + 1000)) o[c] = itens[c]; b.set(db.doc('catalogos/' + m + '/partes/' + n++), {v, j: JSON.stringify(o)}); }
  for (let k = n; k < (partesAntes || 0); k++) b.delete(db.doc('catalogos/' + m + '/partes/' + k));
  b.set(db.doc('catalogos/' + m), {versao: v, data: hoje(), partes: n, total: cs.length, por: eu.uid}); await b.commit();
}
async function buscarProdutos(q){
  const n = norm(q), col = db.collection('produtos'); if (n.length < 2) return [];
  const pal = n.split(/[^a-z0-9]+/).filter(w => w.length >= 3).sort((a, b) => b.length - a.length), qs = [col.where('busca', '>=', n).where('busca', '<', n + '\uf8ff').limit(20)];
  if (pal.length) qs.push(col.where('termos', 'array-contains', pal[0]).limit(60)); if (/^\d{6,14}$/.test(q.trim())) qs.push(col.where('codigo', '==', q.trim()).limit(1));
  const m = new Map(); for (const s of await Promise.all(qs.map(x => x.get()))) for (const p of docsDe(s)) if (/^\d+$/.test(n) || pal.every(w => norm(nomeProd(p)).includes(w))) m.set(p.id, p); return [...m.values()].slice(0, 40);
}
const imgAnuncio = async id => { try { const d = await db.doc('anuncios_img/' + id).get(); return d.exists ? d.data().d : ''; } catch (e) { return ''; } };
// ----- assinatura e cobrança -----
const PRECO = {pro: 149, rede: 990}, TOLERANCIA = 5; // Pro: por loja; Rede: a partir de
const maisDias = (d, n) => { const x = new Date(d + 'T12:00'); x.setDate(x.getDate() + n); return dataLocal(x); };
// soma meses sem perder o dia do vencimento: 31/01 vai para 28/02 e volta para 31/03
const maisMeses = (d, n, dia) => { const [a, m, x] = d.split('-').map(Number), u = new Date(a, m + n, 0).getDate(), k = new Date(a, m - 1 + n, Math.min(dia || x, u), 12); return dataLocal(k); };
const emTeste = a => !!a.teste && a.teste === a.venc;
// [classe, texto, tipo]
function situacaoAss(a){
  if (!a.ativo) return ['er', 'Suspensa', 'suspensa']; if (!emDia(a)) return ['er', a.venc ? 'Bloqueada por atraso' : 'Vencida', 'bloqueada']; if (!a.venc) return ['am', 'Sem cobrança definida', 'semcob'];
  const n = diasDe(a.venc); if (n > 0) return ['er', 'Atrasada há ' + n + (n === 1 ? ' dia' : ' dias'), 'atrasada']; return emTeste(a) ? ['am', 'Período grátis', 'teste'] : ['', 'Em dia', 'ok'];
}
// ----- resultados por mês -----
const nomeMes = m => { const t = new Date(m + '-15T12:00').toLocaleDateString('pt-BR', {month: 'long', year: 'numeric'}); return t[0].toUpperCase() + t.slice(1); };
const mesMenos = n => maisMeses(hoje().slice(0, 7) + '-01', -n).slice(0, 7);
const opMeses = (n, sel) => Array.from({length: n}, (_, i) => mesMenos(i)).map(m => '<option value="' + m + '"' + (m === sel ? ' selected' : '') + '>' + nomeMes(m) + '</option>').join('');
const num = n => (n || 0).toLocaleString('pt-BR');
// colunas por dia do mês; toque, mouse ou teclado mostram o valor
function grafDias(mes, porDia, nome){
  const u = new Date(+mes.slice(0, 4), +mes.slice(5), 0).getDate(), v = Array.from({length: u}, (_, i) => porDia[mes + '-' + String(i + 1).padStart(2, '0')] || 0), mx = Math.max(...v); if (!mx) return '<p class="vazio">Sem ' + esc(nome) + ' neste mês.</p>';
  const p = 10 ** Math.floor(Math.log10(mx)), t = Math.max(1, [1, 2, 5, 10].map(k => k * p).find(k => k >= mx));
  return '<figure class="graf"><figcaption><b>' + esc(nome[0].toUpperCase() + nome.slice(1)) + ' por dia</b><span class="mut" data-lg aria-live="polite">Toque numa coluna para ver o dia</span></figcaption><div class="gx"><div class="ge"><span>' + num(t) + '</span><span>0</span></div><div class="gc">' + v.map((n, i) => '<button type="button" data-g="' + String(i + 1).padStart(2, '0') + '/' + mes.slice(5) + ': ' + num(n) + '" aria-label="Dia ' + (i + 1) + ': ' + num(n) + '"><i style="height:' + (n ? Math.max(1.5, n / t * 100) : 0) + '%"></i></button>').join('') + '</div><div class="gd">' + v.map((_, i) => '<span>' + (i === 0 || (i + 1) % 5 === 0 && i + 1 < u - 1 || i + 1 === u ? i + 1 : '') + '</span>').join('') + '</div></div></figure>';
}
['click', 'pointerover', 'focusin'].forEach(t => document.addEventListener(t, e => { const b = e.target.closest && e.target.closest('[data-g]'); if (b) b.closest('figure').querySelector('[data-lg]').textContent = b.dataset.g; }));
const cabRelatorio = (quem, mes) => '<div class="soImp"><b style="font-size:22px">Prezzino</b><div>Relatório de resultados · ' + esc(quem) + ' · ' + esc(nomeMes(mes)) + '</div></div>';
const NOTA_VISTA = 'Cada aparelho conta no máximo uma vez por dia. Os números são somados, sem identificar ninguém.';
function baixarCSV(nome, linhas){ const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\uFEFF' + linhas.map(l => l.map(x => { x = String(x ?? ''); if (/^[=+@\-\t]/.test(x) && !/^-?[\d.,]+$/.test(x)) x = "'" + x; return '"' + x.replace(/"/g, '""') + '"'; }).join(';')).join('\r\n')], {type: 'text/csv'})); a.download = nome; a.click(); }
const cartaoAnuncio = (a, img) => '<div class="anun' + (img ? '' : ' sem') + '">' + (img ? '<img src="' + esc(img) + '" alt="">' : '') + '<div><div class="rot">Publicidade · ' + esc(a.anunciante) + '</div><b>' + esc(a.titulo) + '</b><div class="mut">' + esc(a.texto) + '</div>' + (a.produto ? '<div class="mut">Produto: <b>' + esc(a.produtoNome) + '</b></div>' : '') + '</div></div>';
// equipe na página de um assinante: Lojas e Anuncie do menu continuam nele
document.addEventListener('DOMContentLoaded', () => { const c = new URLSearchParams(location.search).get('como'); if (c) $$('.menuP a').forEach(a => { if (/loja|anuncie/.test(a.getAttribute('href'))) a.href += (a.getAttribute('href').includes('?') ? '&' : '?') + 'como=' + encodeURIComponent(c); }); });
