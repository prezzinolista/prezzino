// Prezzino: leitura e tratamento da lista de preços enviada pela loja (CSV, TXT ou Excel .xlsx).
'use strict';
async function lerArquivo(f){
  if (f.size > 15e6) throw new Error('arquivo maior que 15 MB');
  const buf = await f.arrayBuffer(), u = new Uint8Array(buf);
  if (u[0] === 0xD0 && u[1] === 0xCF) throw new Error('este é um Excel antigo (.xls). Abra e salve como .xlsx ou .csv');
  if (u[0] === 0x50 && u[1] === 0x4B) return lerXlsx(buf);
  let t; try { t = new TextDecoder('utf-8', {fatal: true}).decode(buf); } catch (e) { t = new TextDecoder('windows-1252').decode(buf); }
  return lerCsv(t.replace(/^\uFEFF/, ''));
}
function lerCsv(t){
  const l1 = t.split(/\r?\n/).find(l => l.trim()) || '', sep = [';', '\t', '|', ','].map(s => [s, l1.split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
  const out = []; let lin = [], c = '', asp = false;
  for (let i = 0; i < t.length; i++) {
    const x = t[i];
    if (asp) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else asp = false; } else c += x; }
    else if (x === '"' && !c.trim()) { asp = true; c = ''; }
    else if (x === sep) { lin.push(c.trim()); c = ''; }
    else if (x === '\n') { lin.push(c.trim()); out.push(lin); lin = []; c = ''; }
    else if (x !== '\r') c += x;
  }
  if (c || lin.length) { lin.push(c.trim()); out.push(lin); }
  return out.filter(l => l.some(Boolean));
}
// Excel é um zip com XML dentro: lê só a primeira planilha, sem biblioteca externa
async function lerXlsx(buf){
  const v = new DataView(buf), u = new Uint8Array(buf), arq = {}; let f = buf.byteLength - 22;
  while (f >= 0 && v.getUint32(f, true) !== 0x06054b50) f--;
  if (f < 0) throw new Error('arquivo do Excel danificado');
  let p = v.getUint32(f + 16, true); const n = v.getUint16(f + 10, true);
  for (let i = 0; i < n; i++) { const tn = v.getUint16(p + 28, true); arq[new TextDecoder().decode(u.subarray(p + 46, p + 46 + tn))] = {m: v.getUint16(p + 10, true), t: v.getUint32(p + 20, true), o: v.getUint32(p + 42, true)}; p += 46 + tn + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); }
  const abre = async nome => { const a = arq[nome]; if (!a) return null; const ini = a.o + 30 + v.getUint16(a.o + 26, true) + v.getUint16(a.o + 28, true), d = u.subarray(ini, ini + a.t); const t = a.m ? await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : new TextDecoder().decode(d); return new DOMParser().parseFromString(t, 'text/xml'); };
  const tags = (e, t) => [...e.getElementsByTagNameNS('*', t)];
  const wb = await abre('xl/workbook.xml'), rel = await abre('xl/_rels/workbook.xml.rels'); if (!wb || !rel) throw new Error('este arquivo não é uma planilha do Excel');
  const rid = tags(wb, 'sheet')[0].getAttribute('r:id'), alvo = tags(rel, 'Relationship').find(r => r.getAttribute('Id') === rid).getAttribute('Target').replace(/^\/?(xl\/)?/, 'xl/');
  const ss = await abre('xl/sharedStrings.xml'), str = ss ? tags(ss, 'si').map(s => tags(s, 't').map(x => x.textContent).join('')) : [], fo = await abre(alvo), out = [];
  for (const r of tags(fo, 'row')) {
    const lin = [];
    for (const c of tags(r, 'c')) {
      const ref = (c.getAttribute('r') || '').replace(/\d/g, ''); let k = 0; for (const x of ref) k = k * 26 + x.charCodeAt(0) - 64; k = ref ? k - 1 : lin.length;
      const t = c.getAttribute('t'), val = tags(c, 'v')[0]; let s = t === 'inlineStr' ? tags(c, 't').map(x => x.textContent).join('') : val ? val.textContent : '';
      if (t === 's') s = str[+s] || ''; else if (!t && /e\+/i.test(s) && Number.isSafeInteger(Number(s))) s = String(Number(s));
      while (lin.length < k) lin.push(''); lin[k] = s.trim();
    }
    if (lin.some(Boolean)) out.push(lin);
  }
  return out;
}
// ----- colunas -----
const COLUNAS = [
  ['codigo', 'Código de barras', /^(cod(igo)?( de)? barras?|codigo ean|ean( ?13)?|gtin|cod ?barras?|barras)$/, /^(codigo|cod|cod produto|codigo produto)$/],
  ['nome', 'Nome do produto', /^(nome|descricao|produto|descricao (do )?produto|nome (do )?produto|item)$/],
  ['preco', 'Preço', /^(preco|valor|preco (de )?venda|vl venda|valor (de )?venda|preco varejo|preco unitario|venda)( r\$)?$/],
  ['marca', 'Marca (opcional)', /^(marca|fabricante)$/],
  ['un', 'Unidade (opcional)', /^(un|und|unid|unidade|embalagem)$/],
  ['loja', 'Loja ou CNPJ (opcional)', /^(loja|filial|cnpj|cnpj (da )?loja|codigo (da )?loja|unidade loja)$/]
];
function acharColunas(linhas){
  const cab = (linhas[0] || []).map(c => norm(c).replace(/[^a-z0-9$ ]+/g, ' ').replace(/\s+/g, ' ').trim()), m = {};
  for (const [k, , ...res] of COLUNAS) for (const re of res) { const i = cab.findIndex((c, j) => re.test(c) && !Object.values(m).includes(j)); if (i >= 0) { m[k] = i; break; } }
  const temCab = Object.keys(m).length > 0;
  if (!('codigo' in m) || !('nome' in m) || !('preco' in m)) { // sem cabeçalho claro: decide pelo conteúdo
    const am = linhas.slice(temCab ? 1 : 0, 40), n = Math.max(0, ...am.map(l => l.length)), usada = i => Object.values(m).includes(i);
    const melhor = f => { let b = -1, bv = 0.5; for (let i = 0; i < n; i++) if (!usada(i)) { const v = am.filter(l => f(l[i] || '')).length / (am.length || 1); if (v > bv) { bv = v; b = i; } } return b; };
    for (const [k, f] of [['codigo', c => digitoOk(c.replace(/\D/g, '')) === true], ['preco', c => /^(r\$ ?)?\d[\d.]*[.,]\d{1,2}$/i.test(c)], ['nome', c => /[a-z]{3}/i.test(c)]]) if (!(k in m)) { const i = melhor(f); if (i >= 0) m[k] = i; }
  }
  return {m, temCab};
}
// ----- itens sem código de barras vendidos por quilo -----
const PORQUILO = [['ref-tomate-1kg', /^tomate\b/, /cereja|grape|seco|extrato|molho/], ['ref-batata-1kg', /^batata\b/, /doce|palha|frita|congelada|baroa/], ['ref-cebola-1kg', /^cebola\b/, /roxa|frita|po\b/], ['ref-alho-1kg', /^alho\b/, /poro|po\b|frito|pasta|triturado/], ['ref-banana-prata-1kg', /^banana prata\b/, null], ['ref-pao-frances-1kg', /^pao (frances|de sal)\b/, null]];
const medidaDoCodigo = c => { const x = c.match(/-(\d+)(kg|g|l|ml|un)$/); return x ? medida(x[1], x[2]) : ''; };
function genericoDe(it){ // código genérico correspondente a um produto de marca, para comparar com as listas dos clientes
  const n = norm(it.nome), l = lerQtd(it.nome), q = medida(l.qtd, l.un); if (!q) return '';
  const g = GENERICOS.find(([c, s, x]) => s.test(n) && !(x && x.test(n)) && medidaDoCodigo(c) === q); return g ? g[0] : '';
}
function arrumarNome(n){ n = String(n || '').replace(/\s+/g, ' ').trim().slice(0, 160); return n && n === n.toUpperCase() ? n[0] + n.slice(1).toLowerCase() : n; }
// ctx: {base: Map código→produto, antes: loja→{código:[preço]}, lojaDe: texto→id ou '', refs: Map código genérico→preço mediano}
function conferir(it, ctx){
  it.st = 'ok'; it.motivo = ''; const erro = t => { it.st = 'erro'; it.motivo = t; return it; }, duv = t => { if (it.certo) return; it.st = 'duv'; it.motivo = t; };
  const bruto = String(it.bruto || '').trim().replace(/^'/, '').replace(/[.,]0+$/, ''); let c = bruto.replace(/\D/g, ''); it.nome = arrumarNome(it.nome); it.preco = typeof it.precoTxt === 'number' ? it.precoTxt : lerPreco(it.precoTxt);
  if (ctx.porLoja && !it.loja) return erro('Loja não reconhecida: ' + (it.lojaTxt || 'em branco'));
  if (/\de\+?\d/i.test(bruto)) return erro('O Excel cortou o código. Formate a coluna como texto, ou digite aqui');
  if (/^ref-/.test(bruto)) c = bruto;
  else if (c.length >= 9 && c.length <= 11 && digitoOk(c.padStart(12, '0')) === true) c = c.padStart(12, '0');
  if (c.length < 8 || (c.length === 13 && c[0] === '2')) { const n = norm(it.nome), g = PORQUILO.find(([, s, x]) => s.test(n) && !(x && x.test(n))); if (!g) return erro('Sem código de barras válido'); c = g[0]; }
  if (!/^ref-/.test(c) && digitoOk(c) !== true) return erro('O último dígito do código não confere');
  it.codigo = c; const b = ctx.base.get(c); if (!it.nome && b) it.nome = b.nome; it.novo = !b;
  if (!it.nome) return erro('Produto novo sem nome');
  if (!(it.preco > 0)) return erro('Preço em branco ou inválido');
  if (it.preco >= 100000) return erro('Preço alto demais');
  const a = (ctx.antes[it.loja || ctx.loja] || {})[c]; it.gen = /^ref-/.test(c) ? '' : genericoDe(it); const r = ctx.refs.get(it.gen || c);
  if (/^\d{14}$/.test(c)) duv('Parece código de caixa fechada, não de unidade');
  else if (a && (it.preco > a[0] * 3 || it.preco < a[0] / 3)) duv('Muito diferente do seu preço anterior: ' + brl(a[0]));
  else if (!a && r && (it.preco > r * 3 || it.preco < r / 3)) duv('Muito diferente do comum por perto: ' + brl(r));
  else if (it.preco > 3000 || it.preco < 0.2) duv('Preço fora do comum para supermercado');
  return it;
}
function conferirTudo(its, ctx){
  its.forEach(i => conferir(i, ctx)); const g = new Map();
  for (const i of its) if (i.codigo && i.st !== 'erro' && !i.fora) { const k = (i.loja || '') + '|' + i.codigo; if (!g.has(k)) g.set(k, []); g.get(k).push(i); }
  for (const l of g.values()) if (l.length > 1) { if (new Set(l.map(i => i.preco)).size === 1) l.slice(1).forEach(i => { i.fora = true; i.repetido = true; }); else l.forEach(i => { i.st = 'erro'; i.motivo = 'Aparece ' + l.length + ' vezes com preços diferentes. Exclua os errados'; }); }
  return its;
}
