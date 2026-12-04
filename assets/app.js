/* =========================================================
   Maria Clara Aromas — prévia de redesign
   SPA sem dependências: rotas por hash + history.pushState,
   para que o "Voltar" (do site e do navegador) sempre retorne
   à tela anterior, inclusive sacola, busca, menu e avise-me.
   ========================================================= */
(() => {
'use strict';

/* ---------- utilitários ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('mc:' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('mc:' + k, JSON.stringify(v)); } catch { /* modo privado */ } }
};
// Imagens servidas pelo CDN do Wix (mesmas do site atual), redimensionadas na URL.
const W = (id, w, h, mode = 'fill') => `https://static.wixstatic.com/media/${id}/v1/${mode}/w_${w},h_${h},al_c,q_85/img.${id.endsWith('png') ? 'png' : 'jpg'}`;
const isPng = id => id.endsWith('png');

/* ---------- dados ---------- */
const IMG = {
  tray: 'ff415c_b3a7a7776df04f289ebeb13c86225f90~mv2.jpg', bath: 'ff415c_63b070bbc48843aeac65da974cc562e2~mv2.jpg',
  candle: 'ff415c_adad7e95fad34c2c9e7d423459c524e5~mv2.jpg', sprayGreen: 'ff415c_e9c1ea961d7c45fd9c3c017a1a367084~mv2.jpg',
  sprayLav: 'ff415c_425964e203bd4aae928e5e5b608137c7~mv2.jpg', girassois: 'ff415c_a91a0108cc4e4a8d8791c49151e6c3f3~mv2.jpg',
  grass: 'ff415c_ac5e8a64084948b5978e0e063203105b~mv2.jpg', box: 'ff415c_f4c78a9ff5a44d6989ffcc1af1d5d89a~mv2.jpg',
  vintage: 'ff415c_61e2da7d80c149c5a18d42d9cc561868~mv2.png', lavSoap: 'ff415c_534b6e3bfd864f4b85030f470e7eb3ad~mv2.png'
};

// Notas olfativas PROVISÓRIAS — confirmar com quem formula.
const AROMAS = [
  { slug: 'cheiro-de-maria', n: 'Cheiro de Maria', img: IMG.bath, fam: 'Floral · Atalcado', mood: 'Para a sala num domingo de manhã, com flores frescas sobre a mesa.', top: 'Bergamota, pera', heart: 'Rosa, flor de laranjeira', base: 'Almíscar branco', desc: 'Uma homenagem ao encanto atemporal das flores: delicado, acolhedor e com a assinatura da casa.' },
  { slug: 'girassois', n: 'Girassóis', img: IMG.girassois, fam: 'Solar · Frutado', mood: 'Para a entrada da casa, o primeiro cheiro de quem chega.', top: 'Laranja, mandarina', heart: 'Girassol, jasmim', base: 'Âmbar suave', desc: 'A flor do nosso nome em forma de perfume: luminoso, alegre, de portas abertas.' },
  { slug: 'alecrim-e-cha-branco', n: 'Alecrim & Chá Branco', img: IMG.sprayGreen, fam: 'Verde · Aromático', mood: 'Para o escritório, quando a cabeça precisa de clareza.', top: 'Alecrim, limão', heart: 'Chá branco', base: 'Cedro', desc: 'Ervas frescas e chá branco para ambientes de trabalho e leitura.' },
  { slug: 'lavanda', n: 'Lavanda', img: IMG.sprayLav, fam: 'Aromático · Calmante', mood: 'Para o quarto, na hora de desacelerar o dia.', top: 'Lavanda francesa', heart: 'Camomila', base: 'Baunilha leve', desc: 'O clássico que acalma, com um fundo macio para dormir melhor.' },
  { slug: 'bamboo', n: 'Bamboo', img: IMG.grass, fam: 'Fresco · Amadeirado', mood: 'Para o lavabo, um respiro limpo de natureza.', top: 'Folhas verdes', heart: 'Bambu', base: 'Vetiver', desc: 'Verde, limpo e leve, como um jardim depois da chuva.' },
  { slug: 'elegance', n: 'Elegance', img: IMG.candle, fam: 'Amadeirado · Sensual', mood: 'Para a noite, com a vela acesa e a luz baixa.', top: 'Pimenta rosa', heart: 'Íris, oud suave', base: 'Sândalo, âmbar', desc: 'Profundo e envolvente, para receber e para as noites longas.' }
];
const AROMA = Object.fromEntries(AROMAS.map(a => [a.slug, a]));

const TYPES = {
  Difusor: { label: 'Difusor', full: 'Difusor de Ambiente', plural: 'Difusores', size: '240 ml',
    desc: 'Nossos difusores perfumam o ambiente de forma contínua e suave, sem chama e sem esforço. Deixe o aroma se desdobrar no ar e preencher o espaço.',
    uso: ['Retire o lacre ou a tampa do frasco e insira as varetas na abertura, deixando que fiquem encharcadas.', 'Para uma aromatização mais intensa, inverta as varetas, mergulhando no líquido as pontas que ainda estão secas.'],
    care: 'Contém óleo e álcool, portanto é inflamável. Mantenha longe de velas acesas, chamas e faíscas. Validade: 1 ano após a fabricação.' },
  Vela: { label: 'Vela', full: 'Vela Perfumada', plural: 'Velas', size: '170 g',
    desc: 'Vela perfumada em pote de vidro com tampa, para acender nos momentos em que a casa pede uma luz mais quente.',
    uso: ['Na primeira queima, deixe acesa até a cera derreter de borda a borda (2 a 3 horas).', 'Apare o pavio a cada uso e não deixe acesa por mais de 4 horas seguidas.'],
    care: 'Nunca deixe a vela acesa sem supervisão, nem perto de cortinas, crianças ou animais.' },
  Spray: { label: 'Home Spray', full: 'Home Spray', plural: 'Home sprays', size: '',
    desc: 'Perfume instantâneo para o ambiente: uma borrifada antes de receber, ao arrumar a cama ou ao fim do dia.',
    uso: ['Agite antes de usar e borrife no ar, a cerca de 30 cm, em direção ao centro do ambiente.'],
    care: 'Evite aplicar diretamente sobre móveis envernizados e tecidos delicados. Produto inflamável.' },
  Agua: { label: 'Água Perfumada', full: 'Água Perfumada', plural: 'Águas perfumadas', size: '120 ml',
    desc: 'Para tecidos e roupas de cama: o perfume fica na fronha, no lençol e nas toalhas.',
    uso: ['Borrife sobre lençóis, toalhas e cortinas a cerca de 30 cm. Ideal também no ferro de passar.'],
    care: 'Faça um teste numa parte escondida do tecido antes do primeiro uso.' },
  Sabonete: { label: 'Sabonete Líquido', full: 'Sabonete Líquido', plural: 'Sabonetes', size: '240 ml',
    desc: 'Sabonete líquido para as mãos, que leva o aroma da casa ao lavabo.',
    uso: ['Aplique nas mãos molhadas, faça espuma e enxágue.'],
    care: 'Uso externo. Em caso de contato com os olhos, lave com água em abundância.' }
};

// [tipo, aroma, id da imagem, preço, esgotado, selo] — preços do site atual
const RAW = [
  ['Difusor', 'cheiro-de-maria', '78a69736d6cf447cbd58b35f289682e9', 139.90, false, ['Mais desejado', 'dark']],
  ['Difusor', 'girassois', 'e212ae75d40c4a56bf1ab7979d3e4a47', 139.00, false, ['Últimas unidades', 'rose']],
  ['Difusor', 'lavanda', 'd348f25a22834cfc8ef94004a4caab34', 139.90],
  ['Difusor', 'alecrim-e-cha-branco', 'dfe017753f824a9aad8740a8573be1f8', 139.90],
  ['Difusor', 'bamboo', 'f6bbf073a70c464daae2982c081739ea', 139.90],
  ['Difusor', 'elegance', '733c42c169744440acccd1b40dfbfa7f', 139.90],
  ['Vela', 'cheiro-de-maria', '8e26ff8c99b24eceabc42e5307f6ffec', 69.80, true],
  ['Vela', 'lavanda', '5fcb92b0c2984cc9a9668e60ae1501a9', 69.80, true],
  ['Vela', 'elegance', 'dd549d8ea976435f9985b351c1f2b16b', 69.80, true],
  ['Spray', 'lavanda', '4be3d8ec5ae546cabaa6dda48bf46d5b', 84.90],
  ['Spray', 'alecrim-e-cha-branco', 'b6e5979f9b09492b8b0bae7bfc372e71', 84.90, false, ['Novo', '']],
  ['Spray', 'elegance', 'deff997768e1420f94a1273bc768c52a', 84.90],
  ['Spray', 'girassois', '05804daf656b4c3e8b7ec8b34a41d597', 84.90],
  ['Spray', 'bamboo', 'f60a450b3f214d718667804bced01be2', 84.90],
  ['Agua', 'cheiro-de-maria', '15682752274e4c98b0e6c537f47c1c8a', 69.80],
  ['Agua', 'girassois', '427135c9dc014bc180f68ecbae170b4d', 69.80],
  ['Agua', 'alecrim-e-cha-branco', 'ad7f87e9e0034925aed9c2498abb457f', 69.80],
  ['Agua', 'lavanda', '029a33d4fea74f0a93d0a881f8da62da', 69.80],
  ['Agua', 'bamboo', '7c9341edf7c54611903cf38c6ed1fc7f', 69.80],
  ['Agua', 'elegance', '488a1dbb344844b8861a1429a26bf964', 69.80],
  ['Sabonete', 'cheiro-de-maria', 'a3030788f61f4f81ab2fff31906b3222', 89.90],
  ['Sabonete', 'girassois', '8e87ca67f15f47fc9c1df92ffb26c38f', 89.90],
  ['Sabonete', 'lavanda', 'c6218b52b7b142789cd4ed21e1a26f57', 89.90],
  ['Sabonete', 'bamboo', '4398c512e393443d8a0f81eb9652a195', 89.90],
  ['Sabonete', 'elegance', '6cce471c8f1d40b1b3957ac4c811a41d', 89.90]
];
const CATALOG = RAW.map(([type, aroma, img, price, sold = false, badge = null], i) => {
  const a = AROMA[aroma], t = TYPES[type];
  return {
    id: `${type.toLowerCase()}-${aroma}`, type, aroma, price, sold, badge, order: i,
    name: `${t.label} ${a.n}`, meta: [t.size, a.fam.split(' · ')[0].toLowerCase()].filter(Boolean).join(' · '),
    img: `ff415c_${img}~mv2.png`, life: type === 'Vela' ? IMG.candle : a.img
  };
});
const SPECIAL = {
  box: { id: 'box', type: 'Presente', name: 'Box Flower Café', meta: 'Edição limitada · Nº 083/120', price: 289, img: IMG.box, life: IMG.candle, special: true, limited: true },
  coffret: { id: 'coffret', type: 'Presente', name: 'Coffret Descoberta', meta: '6 miniaturas', price: 129, img: IMG.grass, life: IMG.tray, special: true, concept: true }
};
const find = id => CATALOG.find(p => p.id === id) || SPECIAL[id];
const HOME_PICKS = ['difusor-cheiro-de-maria', 'vela-cheiro-de-maria', 'difusor-girassois', 'spray-lavanda', 'sabonete-cheiro-de-maria', 'spray-alecrim-e-cha-branco', 'vela-elegance', 'difusor-lavanda'];
const FREE_SHIP = 300;          // valor ilustrativo
const WHATSAPP = 'https://wa.me/55034998669804';
const INSTAGRAM = 'https://www.instagram.com/mariaclaraaromas/';

/* ---------- estado ---------- */
let cart = store.get('cart', {});        // { key: {id, qty, kit?:[ids], aroma?, msg?} }
let wish = new Set(store.get('wish', []));
const saveCart = () => { store.set('cart', cart); renderCart(); };
const saveWish = () => store.set('wish', [...wish]);

/* =========================================================
   ROTEADOR
   ========================================================= */
const view = $('#view'), home = $('#home');
let basePath = null;           // página "de fundo" atual (sem contar sobreposições)
let fromPop = false;
let keepScroll = false;
let returnDepth = null;
let hashDepth = 0;            // profundidade quando o plano B (só hash) está ativo
const scrollMemo = {};

function go(hash, { replace = false, keep = false } = {}) {
  keepScroll = keep;
  if (!hash.startsWith('#')) hash = '#' + hash;
  if (hash === location.hash && !replace) { route(); return; }
  const d = (history.state?.d || 0);
  scrollMemo[basePath] = scrollY;
  // lembra de onde a pessoa veio antes de sacola/checkout, para o Voltar pós-compra
  if (hash.startsWith('#/checkout') && !replace) returnDepth = document.body.dataset.layer ? Math.max(0, d - 1) : d;
  try {
    if (replace) history.replaceState({ d }, '', hash);
    else history.pushState({ d: d + 1 }, '', hash);
  } catch {
    // Plano B: alguns navegadores bloqueiam pushState (ex.: arquivo aberto via file://).
    // Navega trocando só o hash; o evento hashchange chama route().
    if (!replace) hashDepth++;
    if (replace) location.replace(hash); else location.hash = hash;
    return;
  }
  route();
  keepScroll = false;
}
function back() {
  if ((history.state?.d || 0) > 0) history.back();
  else if (hashDepth > 0) { hashDepth--; history.back(); }
  else go('#/', { replace: true });
}
window.addEventListener('popstate', () => { fromPop = true; route(); fromPop = false; });
window.addEventListener('hashchange', () => route());   // links digitados, plano B e navegadores antigos

const OVERLAYS = [
  [/^\/sacola$/, () => openLayer('cart')],
  [/^\/busca$/, () => openLayer('search')],
  [/^\/menu$/, () => openLayer('menu')],
  [/^\/avise\/(.+)$/, id => openLayer('wait', id)]
];
const PAGES = [
  [/^\/$/, renderHome],
  [/^\/casa$/, renderShop],
  [/^\/aromas$/, renderAromas],
  [/^\/aroma\/([\w-]+)$/, renderAroma],
  [/^\/produto\/([\w-]+)$/, renderProduct],
  [/^\/presentes$/, renderGifts],
  [/^\/atelie$/, renderAtelier],
  [/^\/circulo$/, renderCircle],
  [/^\/favoritos$/, renderWish],
  [/^\/conta$/, renderAccount],
  [/^\/checkout$/, renderCheckout],
  [/^\/pedido\/([\w-]+)$/, renderOrder],
  [/^\/info\/([\w-]+)$/, renderInfo]
];

function parse() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, qs = ''] = raw.split('?');
  return { path: path || '/', query: Object.fromEntries(new URLSearchParams(qs)), full: raw };
}

function route() {
  const { path, query, full } = parse();
  for (const [re, fn] of OVERLAYS) {
    const m = path.match(re);
    if (m) { if (basePath === null) showPage('/', {}, '/'); fn(...m.slice(1)); return; }
  }
  closeLayers();
  showPage(path, query, full);
}

function showPage(path, query, full) {
  if (full === basePath) return;
  const prev = basePath;
  basePath = full;
  let hit = false;
  for (const [re, fn] of PAGES) {
    const m = path.match(re);
    if (m) { fn(...m.slice(1), query); hit = true; break; }
  }
  if (!hit) renderNotFound();
  const y = fromPop && scrollMemo[full] != null ? scrollMemo[full] : 0;
  if (prev !== null && !keepScroll) requestAnimationFrame(() => scrollTo({ top: y, behavior: 'instant' }));
  observe(document);
}

/* links internos e botões "voltar" */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#/"]');
  if (a) { e.preventDefault(); go(a.getAttribute('href')); return; }
  if (e.target.closest('[data-return]')) {
    e.preventDefault();
    const steps = returnDepth == null ? 0 : (history.state?.d || 0) - returnDepth;
    if (steps > 0) history.go(-steps); else go('#/', { replace: true });
    return;
  }
  if (e.target.closest('[data-back]')) { e.preventDefault(); back(); return; }
  const add = e.target.closest('[data-add]');
  if (add) { e.preventDefault(); addToCart(add.dataset.add, +(add.dataset.qty || 1)); return; }
  const wt = e.target.closest('[data-wait]');
  if (wt) { e.preventDefault(); go('#/avise/' + wt.dataset.wait); return; }
  const wb = e.target.closest('[data-wish]');
  if (wb) { e.preventDefault(); toggleWish(wb.dataset.wish); return; }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.dataset.layer) back(); });

/* =========================================================
   COMPONENTES
   ========================================================= */
const backbar = (crumbs = []) => `
  <div class="wrap backbar">
    <button class="back" data-back><span class="ar">←</span>Voltar</button>
    <nav class="crumbs" aria-label="Você está em"><a href="#/">Início</a>${crumbs.map(([t, h]) => ` / ${h ? `<a href="${h}">${esc(t)}</a>` : `<span>${esc(t)}</span>`}`).join('')}</nav>
  </div>`;

const heartSvg = '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>';

function card(p, i = 0) {
  const pi = isPng(p.img) ? `<img class="pi" src="${W(p.img, 700, 875, 'fit')}" alt="${esc(p.name)}" loading="lazy">`
                          : `<img class="pi" style="object-fit:cover;padding:0;mix-blend-mode:normal" src="${W(p.img, 700, 875)}" alt="${esc(p.name)}" loading="lazy">`;
  const badge = p.sold ? '<span class="badge">Esgotado</span>' : p.limited ? '<span class="badge rose">Edição limitada</span>' : p.badge ? `<span class="badge ${p.badge[1]}">${p.badge[0]}</span>` : '';
  return `
  <article class="card rv in${p.sold ? ' soldout' : ''}" style="transition-delay:${Math.min(i, 8) * 50}ms">
    <div class="card-media">
      <a class="card-hit" href="#/produto/${p.id}" aria-label="${esc(p.name)}"></a>
      ${badge}
      <button class="wish${wish.has(p.id) ? ' on' : ''}" data-wish="${p.id}" aria-label="Favoritar">${heartSvg}</button>
      ${pi}
      <img class="li" src="${W(p.life, 700, 875)}" alt="" loading="lazy">
      <button class="quick" ${p.sold ? `data-wait="${p.id}"` : `data-add="${p.id}"`}>${p.sold ? 'Avise-me quando voltar' : 'Adicionar à sacola  +'}</button>
    </div>
    <a class="card-info" href="#/produto/${p.id}"><div><h3>${esc(p.name)}</h3><div class="meta">${esc(p.meta)}</div></div><div class="pr">${brl(p.price)}</div></a>
  </article>`;
}
const perks = () => `
  <div class="perk rv"><svg viewBox="0 0 24 24"><rect x="3.5" y="9" width="17" height="11"/><path d="M3.5 9h17v-3h-17zM12 6v14M12 6c-1.5-3-5-3-5-.6C7 6 12 6 12 6s5 0 5-.6C17 3 13.5 3 12 6"/></svg><b>Embalagem presente</b><span>cortesia em todo pedido</span></div>
  <div class="perk rv d1"><svg viewBox="0 0 24 24"><path d="M4 18c3-1 4-4 6-8s4-6 9-6c-1 5-3 8-6 10s-6 3-9 4Z"/><path d="M4 20l6-6"/></svg><b>Cartão à mão</b><span>com a sua mensagem</span></div>
  <div class="perk rv d2"><svg viewBox="0 0 24 24"><path d="M9 3h6v4l2 3v10H7V10l2-3z"/><path d="M9 7h6"/></svg><b>Amostra de cortesia</b><span>um novo aroma para provar</span></div>
  <div class="perk rv d3"><svg viewBox="0 0 24 24"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/></svg><b>Todo o Brasil</b><span>frete cortesia acima de ${brl(FREE_SHIP)}</span></div>`;
const notesRow = a => `<div class="notes"><div><small>Saída</small>${a.top}</div><div><small>Coração</small>${a.heart}</div><div><small>Fundo</small>${a.base}</div></div>`;

function setPage(html) {
  home.hidden = true; view.hidden = false;
  view.innerHTML = html;
  document.title = (view.querySelector('h1')?.textContent.trim() || 'Maria Clara') + ' — Maria Clara Aromas';
}

/* =========================================================
   PÁGINAS
   ========================================================= */
function renderHome() {
  view.hidden = true; view.innerHTML = ''; home.hidden = false;
  document.title = 'Maria Clara Aromas — Perfumaria para Casa';
}

function renderNotFound() {
  setPage(`${backbar([['Página não encontrada']])}
    <div class="wrap thanks"><div class="seal">?</div><h1>Esta página não existe</h1><p>Talvez o endereço tenha mudado.</p>
    <div class="btns"><a class="btn solid" href="#/">Ir para o início</a></div></div>`);
}

/* ----- Casa (loja) ----- */
function renderShop(q = {}) {
  const t = q.t || 'all', a = q.a || 'all', s = q.s || 'rel';
  let list = CATALOG.filter(p => (t === 'all' || p.type === t) && (a === 'all' || p.aroma === a));
  if (s === 'asc') list.sort((x, y) => x.price - y.price);
  if (s === 'desc') list.sort((x, y) => y.price - x.price);
  if (s === 'rel') list.sort((x, y) => (x.sold - y.sold) || (x.order - y.order));
  const typeChips = [['all', 'Tudo'], ...Object.entries(TYPES).map(([k, v]) => [k, v.plural])];
  const aromaChips = [['all', 'Todos os aromas'], ...AROMAS.map(x => [x.slug, x.n])];
  const link = (k, v) => '#/casa?' + new URLSearchParams({ t, a, s, [k]: v }).toString();
  setPage(`${backbar([['Casa']])}
    <section class="wrap page-hero">
      <span class="eyebrow">A casa</span>
      <h1>Perfumaria <em>para casa</em></h1>
      <p>Difusores, velas, home sprays, águas perfumadas e sabonetes nas seis assinaturas da Maria Clara.</p>
    </section>
    <section class="wrap page-sec">
      <div class="filters">
        <div class="chips">${typeChips.map(([k, v]) => `<a class="chip${t === k ? ' on' : ''}" href="${link('t', k)}" data-replace>${v}</a>`).join('')}</div>
        <div style="display:flex;gap:14px;align-items:center">
          <span class="count">${list.length} ${list.length === 1 ? 'peça' : 'peças'}</span>
          <select class="select" id="sortSel" aria-label="Ordenar">
            <option value="rel"${s === 'rel' ? ' selected' : ''}>Em destaque</option>
            <option value="asc"${s === 'asc' ? ' selected' : ''}>Menor preço</option>
            <option value="desc"${s === 'desc' ? ' selected' : ''}>Maior preço</option>
          </select>
        </div>
        <div class="chips" style="width:100%">${aromaChips.map(([k, v]) => `<a class="chip${a === k ? ' on' : ''}" href="${link('a', k)}" data-replace>${v}</a>`).join('')}</div>
      </div>
      ${list.length ? `<div class="grid">${list.map(card).join('')}</div>` : `<div class="empty"><p>Nenhuma peça com esses filtros.</p><a class="btn" href="#/casa" data-replace>Limpar filtros</a></div>`}
    </section>`);
  $('#sortSel').onchange = e => go(link('s', e.target.value), { replace: true, keep: true });
}
// filtros trocam a URL sem empilhar histórico (o "Voltar" sai da loja de uma vez)
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-replace]');
  if (a) { e.preventDefault(); e.stopImmediatePropagation(); go(a.getAttribute('href'), { replace: true, keep: true }); }
}, true);

/* ----- Aromas ----- */
function renderAromas() {
  setPage(`${backbar([['Aromas']])}
    <section class="wrap page-hero">
      <span class="eyebrow">As assinaturas</span>
      <h1>Seis aromas, <em>seis momentos</em></h1>
      <p>Escolha pelo que você quer sentir. Cada assinatura existe em cinco formatos, para que a casa inteira fale a mesma língua.</p>
    </section>
    <section class="wrap page-sec"><div class="aroma-grid">
      ${AROMAS.map((a, i) => `<a class="aroma-card rv d${i % 3}" href="#/aroma/${a.slug}">
        <img src="${W(a.img, 900, 1200)}" alt="${esc(a.n)}" loading="lazy">
        <div class="in"><span class="eyebrow">${a.fam}</span><h3>${a.n}</h3><p>${a.mood}</p></div></a>`).join('')}
    </div></section>`);
}

function renderAroma(slug) {
  const a = AROMA[slug]; if (!a) return renderNotFound();
  const list = CATALOG.filter(p => p.aroma === slug).sort((x, y) => x.sold - y.sold);
  setPage(`${backbar([['Aromas', '#/aromas'], [a.n]])}
    <section class="aroma-banner">
      <img src="${W(a.img, 2000, 1100)}" alt="${esc(a.n)}">
      <div class="wrap">
        <span class="eyebrow">${a.fam}</span>
        <h1>${a.n}</h1>
        <p class="p-mood">${a.mood} ${a.desc}</p>
        ${notesRow(a)}
      </div>
    </section>
    <section class="wrap sec" style="padding-top:60px">
      <div class="sec-head"><h2>A linha <em>${a.n}</em></h2><p>${list.length} formatos para levar o mesmo perfume a cada cômodo.</p></div>
      <div class="grid">${list.map(card).join('')}</div>
      <div class="sec-head" style="margin:90px 0 24px"><h2 style="font-size:34px">Outras <em>assinaturas</em></h2></div>
      <div class="chips">${AROMAS.filter(x => x.slug !== slug).map(x => `<a class="chip" href="#/aroma/${x.slug}">${x.n}</a>`).join('')}</div>
    </section>`);
}

/* ----- Produto ----- */
let pdpQty = 1;
function renderProduct(id) {
  const p = find(id); if (!p) return renderNotFound();
  pdpQty = 1;
  const a = AROMA[p.aroma];
  const t = TYPES[p.type];
  const shots = p.special ? [p.img, p.life, IMG.vintage] : [p.img, p.life, a.img === p.life ? IMG.tray : a.img];
  const imgTag = (id, w, h, cls = '') => isPng(id) && !p.special && id === p.img
    ? `<img class="ct ${cls}" src="${W(id, w, h, 'fit')}" alt="${esc(p.name)}">` : `<img class="${cls}" src="${W(id, w, h)}" alt="${esc(p.name)}">`;
  const related = p.special ? CATALOG.filter(x => x.aroma === 'cheiro-de-maria' && !x.sold).slice(0, 4)
                            : CATALOG.filter(x => x.aroma === p.aroma && x.id !== p.id).slice(0, 4);
  const crumbs = p.special ? [['Presentes', '#/presentes'], [p.name]] : [['Casa', '#/casa'], [t.plural, `#/casa?t=${p.type}`], [p.name]];

  let body;
  if (p.id === 'box') {
    body = `
      <span class="eyebrow"><span class="shimmer" style="font-weight:500">Edição limitada · Natal 2026</span></span>
      <h1>Box Flower Café</h1>
      <div class="p-price">${brl(p.price)}</div><div class="p-inst">ou 6x de ${brl(p.price / 6)} sem juros · preço ilustrativo</div>
      <p class="p-mood">Rosas preservadas, a vela Cheiro de Maria e um cartão escrito à mão, numa caixa cor de café feita para ser guardada.</p>
      <div class="stock" style="margin-bottom:22px"><div class="stock-top" style="color:var(--ink-soft)"><span>Restam <b style="color:var(--ink)">37</b> de 120</span><span>Tiragem única</span></div>
        <div class="stock-bar" style="background:var(--sand)"><i style="width:${83 / 120 * 100}%"></i></div></div>
      <div class="countdown" style="margin-bottom:24px"><span class="cd-label" style="color:var(--ink-soft)">Último dia para receber antes do Natal</span>
        ${['d', 'h', 'm', 's'].map((k, i) => `<div class="cd"><b data-cd="${k}" style="color:var(--ink)">00</b><small>${['dias', 'horas', 'min', 'seg'][i]}</small></div>`).join('')}</div>`;
  } else if (p.id === 'coffret') {
    body = `
      <span class="eyebrow">Para conhecer <span class="concept">produto sugerido</span></span>
      <h1>Coffret Descoberta</h1>
      <div class="p-price">${brl(p.price)}</div><div class="p-inst">ou 6x de ${brl(p.price / 6)} sem juros · preço ilustrativo</div>
      <p class="p-mood">As seis assinaturas em miniatura, para descobrir qual é o cheiro da sua casa antes de escolher o difusor.</p>
      <div class="pnotes">${AROMAS.slice(0, 6).map(x => `<div><small>${x.fam.split(' · ')[0]}</small>${x.n}</div>`).join('')}</div>`;
  } else {
    body = `
      <a class="eyebrow" href="#/aroma/${a.slug}">${a.fam} · Linha ${a.n} →</a>
      <h1>${esc(p.name)}</h1>
      <div class="p-price">${brl(p.price)}</div><div class="p-inst">${p.sold ? 'Esgotado no momento' : `ou 3x de ${brl(p.price / 3)} sem juros`}${t.size ? ' · ' + t.size : ''}</div>
      <p class="p-mood">${a.mood}</p>
      <div class="pnotes"><div><small>Saída</small>${a.top}</div><div><small>Coração</small>${a.heart}</div><div><small>Fundo</small>${a.base}</div></div>`;
  }
  const buy = p.sold
    ? `<div class="buy"><button class="btn solid" data-wait="${p.id}" style="flex:1;justify-content:center">Avise-me quando voltar</button></div>`
    : `<div class="buy">
        <div class="stepper"><button data-step="-1" aria-label="Menos">−</button><span id="pdpQty">1</span><button data-step="1" aria-label="Mais">+</button></div>
        <button class="btn solid" id="pdpAdd">Adicionar à sacola</button>
      </div>
      <button class="btn" id="pdpNow" style="width:100%;justify-content:center;margin-bottom:6px">Comprar agora <span class="arr">→</span></button>`;
  const details = p.special ? `
      <details class="acc-d" open><summary>O que vem na caixa</summary><div>${p.id === 'box'
        ? '<p>Vela Perfumada Cheiro de Maria (170 g), arranjo de rosas preservadas, caixa cor de café com laço e cartão com a sua mensagem escrito à mão.</p>'
        : `<p>Seis miniaturas de água perfumada: ${AROMAS.map(x => x.n).join(', ')}. Acompanha um cartão com a descrição de cada assinatura.</p>`}</div></details>
      <details class="acc-d"><summary>Entrega e trocas</summary><div><p>Enviamos para todo o Brasil. Os prazos aparecem no checkout, a partir do seu CEP.</p><p>Por ser um presente, enviamos sem preço na nota visível dentro da caixa.</p></div></details>`
    : `
      <details class="acc-d" open><summary>Descrição</summary><div><p>${t.desc}</p><p>${a.desc}</p></div></details>
      <details class="acc-d"><summary>Modo de uso</summary><div>${t.uso.map(u => `<p>${u}</p>`).join('')}</div></details>
      <details class="acc-d"><summary>Cuidados</summary><div><p>${t.care}</p></div></details>
      <details class="acc-d"><summary>Entrega e trocas</summary><div><p>Enviamos para todo o Brasil. Os prazos aparecem no checkout, a partir do seu CEP. Trocas em até 7 dias após o recebimento.</p></div></details>`;

  setPage(`${backbar(crumbs)}
    <section class="wrap pdp">
      <div class="gallery">
        <div class="thumbs">${shots.map((s, i) => `<button class="${i === 0 ? 'on' : ''}" data-shot="${i}" aria-label="Foto ${i + 1}">${imgTag(s, 160, 200)}</button>`).join('')}</div>
        <div class="stage" id="stage">${imgTag(shots[0], 1100, 1375)}</div>
      </div>
      <div class="pinfo">
        ${body}
        ${buy}
        <button class="wishline${wish.has(p.id) ? ' on' : ''}" data-wish="${p.id}">${heartSvg}<span>${wish.has(p.id) ? 'Na sua lista de desejos' : 'Guardar na lista de desejos'}</span></button>
        <div class="assure"><span>✦ Embalagem presente e cartão escrito à mão inclusos</span><span>✦ Amostra de cortesia em todo pedido</span><span>✦ Frete cortesia acima de ${brl(FREE_SHIP)}</span></div>
        ${details}
      </div>
    </section>
    <section class="wrap sec" style="padding-top:0">
      <div class="sec-head"><h2>Complete <em>o ritual</em></h2>${p.special ? '' : `<a class="btn" href="#/aroma/${a.slug}">Ver a linha ${a.n}</a>`}</div>
      <div class="grid">${related.map(card).join('')}</div>
    </section>`);

  view.querySelectorAll('[data-shot]').forEach(b => b.onclick = () => {
    view.querySelectorAll('[data-shot]').forEach(x => x.classList.toggle('on', x === b));
    $('#stage').innerHTML = imgTag(shots[+b.dataset.shot], 1100, 1375);
  });
  view.querySelectorAll('[data-step]').forEach(b => b.onclick = () => { pdpQty = Math.max(1, Math.min(10, pdpQty + +b.dataset.step)); $('#pdpQty').textContent = pdpQty; });
  const addBtn = $('#pdpAdd');
  if (addBtn) {
    addBtn.onclick = () => addToCart(p.id, pdpQty);
    $('#pdpNow').onclick = () => { addToCart(p.id, pdpQty, { silent: true }); go('#/checkout'); };
  }
  tick();
}

/* ----- Presentes + Monte sua caixa ----- */
const builder = { aroma: 'cheiro-de-maria', picks: [], msg: '' };
function renderGifts() {
  setPage(`${backbar([['Presentes']])}
    <section class="wrap page-hero">
      <span class="eyebrow">A arte de presentear</span>
      <h1>Presentes que <em>ficam na memória</em></h1>
      <p>Todo pedido sai embrulhado à mão, com fita, lacre e um cartão com a sua mensagem.</p>
    </section>
    <section class="wrap page-sec">
      <div class="grid" style="grid-template-columns:repeat(2,1fr)">${card(SPECIAL.box)}${card(SPECIAL.coffret, 1)}</div>
    </section>
    <section class="sec ritual" id="montar">
      <div class="wrap">
        <div class="sec-head"><h2>Monte a sua <em>caixa presente</em></h2><p>Três peças da mesma assinatura, uma caixa, um laço e as suas palavras.</p></div>
        <div class="builder">
          <div>
            <div class="b-step"><h3><span>i.</span>Escolha a assinatura</h3><div class="chips" id="bAroma"></div></div>
            <div class="b-step"><h3><span>ii.</span>Escolha três peças</h3><div class="pick" id="bPick"></div></div>
            <div class="b-step"><h3><span>iii.</span>Escreva o cartão</h3>
              <textarea class="field" id="bMsg" maxlength="220" placeholder="Ex.: Para a casa nova ficar com o seu cheiro. Com carinho, Ana."></textarea>
              <small class="count" id="bCount">0/220 · escrito à mão no ateliê</small></div>
          </div>
          <aside class="summary" id="bSum"></aside>
        </div>
      </div>
    </section>
    <section class="wrap"><div class="perks" style="margin:80px 0 110px">${perks()}</div></section>`);
  $('#bMsg').value = builder.msg;
  $('#bMsg').oninput = e => { builder.msg = e.target.value; $('#bCount').textContent = `${builder.msg.length}/220 · escrito à mão no ateliê`; };
  drawBuilder();
}
function drawBuilder() {
  const items = CATALOG.filter(p => p.aroma === builder.aroma && !p.sold);
  $('#bAroma').innerHTML = AROMAS.map(a => `<button class="chip${a.slug === builder.aroma ? ' on' : ''}" data-ba="${a.slug}">${a.n}</button>`).join('');
  $('#bPick').innerHTML = items.map(p => {
    const on = builder.picks.includes(p.id);
    return `<button class="${on ? 'on' : ''}" data-bp="${p.id}" ${!on && builder.picks.length >= 3 ? 'disabled' : ''}>
      <img src="${W(p.img, 300, 300, 'fit')}" alt=""><b>${TYPES[p.type].label}</b><small>${brl(p.price)}</small></button>`;
  }).join('');
  const sel = builder.picks.map(find);
  const total = sel.reduce((s, p) => s + p.price, 0);
  $('#bSum').innerHTML = `<h3>Sua caixa ${AROMA[builder.aroma].n}</h3>
    ${sel.length ? sel.map(p => `<div class="sum-line"><span>${esc(p.name)}</span><span>${brl(p.price)}</span></div>`).join('') : '<p class="count">Escolha três peças ao lado.</p>'}
    <div class="sum-line"><span>Caixa, laço e cartão à mão</span><span>cortesia</span></div>
    <div class="sum-line total"><span>Total</span><span>${brl(total)}</span></div>
    <button class="btn solid" id="bAdd" ${sel.length === 3 ? '' : 'disabled style="opacity:.45;cursor:not-allowed"'}>${sel.length === 3 ? 'Adicionar caixa à sacola' : `Faltam ${3 - sel.length} ${3 - sel.length === 1 ? 'peça' : 'peças'}`}</button>`;
  $$('[data-ba]').forEach(b => b.onclick = () => { builder.aroma = b.dataset.ba; builder.picks = []; drawBuilder(); });
  $$('[data-bp]').forEach(b => b.onclick = () => {
    const id = b.dataset.bp;
    builder.picks = builder.picks.includes(id) ? builder.picks.filter(x => x !== id) : [...builder.picks, id].slice(0, 3);
    drawBuilder();
  });
  const add = $('#bAdd');
  if (sel.length === 3) add.onclick = () => {
    const key = 'kit:' + [...builder.picks].sort().join('+');
    cart[key] = { kit: [...builder.picks], aroma: builder.aroma, msg: builder.msg, qty: (cart[key]?.qty || 0) + 1 };
    builder.picks = []; saveCart(); drawBuilder(); go('#/sacola');
  };
}

/* ----- Ateliê ----- */
function renderAtelier() {
  setPage(`${backbar([['Ateliê']])}
    <section class="sec atelier" style="padding-top:60px">
      <div class="wrap atelier-grid">
        <div class="arch rv"><img src="${W(IMG.vintage, 900, 1200)}" alt="Difusores sobre bandeja com jarra de porcelana"></div>
        <div>
          <span class="eyebrow">O ateliê <span class="concept">texto provisório</span></span>
          <h1 class="serif" style="font-weight:400;font-size:clamp(38px,4.4vw,62px);line-height:1.05;margin:14px 0 8px">Feita em Minas, <em style="color:var(--rose-deep)">pensada para a sua casa</em></h1>
          <blockquote>“Queria que a casa tivesse <em>o cheiro de um abraço</em> quando a gente abre a porta.”</blockquote>
          <p>A Maria Clara Aromas nasceu em Ituiutaba, no interior de Minas, de um gesto simples: perfumar a casa como quem prepara a mesa para alguém querido. Cada fragrância é composta artesanalmente, com notas francesas, e envasada em pequenos lotes.</p>
          <p>O girassol do nosso nome é a flor que acompanha a luz. É assim que pensamos cada aroma: para os momentos em que a casa fica mais bonita.</p>
          <div class="sign">Maria Clara</div>
          <div class="facts"><div><b>6</b><span>assinaturas olfativas</span></div><div><b>5</b><span>formatos por aroma</span></div><div><b>MG</b><span>feito em Ituiutaba</span></div></div>
        </div>
      </div>
    </section>
    <section class="sec ritual"><div class="wrap">
      <div class="sec-head"><h2>O <em>ritual</em></h2><p>Três gestos para o perfume durar mais e render melhor.</p></div>
      <div class="gift-grid" style="grid-template-columns:repeat(3,1fr)">
        ${[['i.', 'A primeira chama pede paciência', 'Deixe a vela acesa até a cera derreter de borda a borda na primeira queima.', IMG.candle],
           ['ii.', 'Varetas viradas, perfume renovado', 'Inverta as varetas do difusor uma vez por semana.', IMG.girassois],
           ['iii.', 'Um aroma por cômodo', 'Girassóis na entrada, Lavanda no quarto, Alecrim no escritório.', IMG.sprayGreen]]
          .map(([n, h, p, img], i) => `<div class="gift-card rv d${i}" style="min-height:460px"><img src="${W(img, 800, 1000)}" alt=""><div class="in"><span class="eyebrow">${n}</span><h3 style="font-size:28px">${h}</h3><p style="margin:0">${p}</p></div></div>`).join('')}
      </div>
    </div></section>
    <section class="wrap" style="padding:90px 0 110px;text-align:center"><a class="btn solid" href="#/aromas">Conhecer os aromas <span class="arr">→</span></a></section>`);
}

/* ----- Círculo ----- */
function renderCircle() {
  setPage(`${backbar([['Círculo']])}
    <section class="sec circle" style="padding-top:90px">
      <div class="wrap">
        <span class="eyebrow">Círculo Maria Clara</span>
        <h1 class="serif" style="font-weight:400;font-size:clamp(38px,5vw,70px);line-height:1.05;margin:16px auto 18px;max-width:18ch">Receba as edições limitadas <em class="it">antes de todo mundo</em></h1>
        <p>Acesso antecipado às tiragens numeradas, convites para lançamentos e o aroma do mês contado por quem o criou.</p>
        <form data-form="circulo"><input type="email" placeholder="Seu melhor e-mail" required aria-label="E-mail"><button type="submit">Entrar →</button></form>
        <small>Sem excesso de e-mails. Só o que vale a pena sentir.</small>
      </div>
    </section>
    <section class="wrap"><div class="perks" style="margin:0 0 110px;grid-template-columns:repeat(3,1fr)">
      <div class="perk"><b>Acesso antecipado</b><span>48 horas antes de cada edição limitada</span></div>
      <div class="perk"><b>Aroma do mês</b><span>a história de cada assinatura, por quem cria</span></div>
      <div class="perk"><b>Convites</b><span>lançamentos e encontros no ateliê</span></div>
    </div></section>`);
}

/* ----- Favoritos ----- */
function renderWish() {
  const list = [...wish].map(find).filter(Boolean);
  setPage(`${backbar([['Favoritos']])}
    <section class="wrap page-hero"><span class="eyebrow">Lista de desejos</span><h1>Seus <em>favoritos</em></h1>
      <p>Guarde aqui o que você quer sentir em casa. ${list.length ? '' : 'Toque no coração de qualquer peça para guardar.'}</p></section>
    <section class="wrap page-sec">${list.length ? `<div class="grid">${list.map(card).join('')}</div>` : `<div class="empty"><p>Sua lista ainda está vazia.</p><a class="btn" href="#/casa">Explorar a casa <span class="arr">→</span></a></div>`}</section>`);
}

/* ----- Conta (demonstração) ----- */
function renderAccount() {
  const orders = store.get('orders', []);
  setPage(`${backbar([['Minha conta']])}
    <section class="wrap auth">
      <div style="text-align:center;margin-bottom:30px"><span class="eyebrow">Minha conta</span><h1 class="serif" style="font-weight:400;font-size:44px;margin-top:10px">Bem-vinda de volta</h1></div>
      <div class="auth-tabs"><button class="on" data-tab="in">Entrar</button><button data-tab="up">Criar conta</button></div>
      <form data-form="login" id="fIn">
        <div><label class="lb" for="li1">E-mail</label><input class="field" id="li1" type="email" required autocomplete="email"></div>
        <div><label class="lb" for="li2">Senha</label><input class="field" id="li2" type="password" required autocomplete="current-password"></div>
        <button class="btn solid" type="submit">Entrar</button>
        <a href="#/info/contato" class="count" style="text-align:center">Esqueci minha senha</a>
      </form>
      <form data-form="signup" id="fUp" hidden>
        <div><label class="lb" for="su1">Nome</label><input class="field" id="su1" required autocomplete="name"></div>
        <div><label class="lb" for="su2">E-mail</label><input class="field" id="su2" type="email" required autocomplete="email"></div>
        <div><label class="lb" for="su3">Senha</label><input class="field" id="su3" type="password" minlength="8" required autocomplete="new-password"></div>
        <label class="opt" style="margin:0"><input type="checkbox" checked><span>Quero entrar no Círculo Maria Clara<small>acesso antecipado às edições limitadas</small></span></label>
        <button class="btn solid" type="submit">Criar conta</button>
      </form>
      <p class="note-demo">Prévia: login e cadastro ainda não estão conectados a um servidor. Nada é enviado.</p>
      ${orders.length ? `<h2 class="serif" style="font-weight:400;font-size:26px;margin:44px 0 10px">Pedidos neste navegador</h2>
        ${orders.slice(-5).reverse().map(o => `<a class="sum-line" href="#/pedido/${o.n}"><span>Pedido ${o.n} · ${new Date(o.at).toLocaleDateString('pt-BR')}</span><span>${brl(o.total)}</span></a>`).join('')}` : ''}
    </section>`);
  $$('[data-tab]').forEach(b => b.onclick = () => {
    $$('[data-tab]').forEach(x => x.classList.toggle('on', x === b));
    $('#fIn').hidden = b.dataset.tab !== 'in'; $('#fUp').hidden = b.dataset.tab !== 'up';
  });
}

/* ----- Checkout (simulação) ----- */
const SHIP = [
  { id: 'pac', name: 'Econômica', note: 'prazo calculado pelo CEP', price: 24.90 },
  { id: 'sedex', name: 'Expressa', note: 'prazo calculado pelo CEP', price: 39.90 }
];
function cartLines() {
  return Object.entries(cart).filter(([, v]) => v.qty > 0).map(([key, v]) => {
    if (v.kit) {
      const ps = v.kit.map(find).filter(Boolean);
      return { key, qty: v.qty, name: `Caixa presente ${AROMA[v.aroma]?.n || ''}`, meta: ps.map(p => TYPES[p.type].label).join(' · ') + (v.msg ? ' · com cartão' : ''), price: ps.reduce((s, p) => s + p.price, 0), img: ps[0]?.img, href: '#/presentes' };
    }
    const p = find(v.id || key); if (!p) return null;
    return { key, qty: v.qty, name: p.name, meta: p.meta, price: p.price, img: p.img, href: '#/produto/' + p.id };
  }).filter(Boolean);
}
const cartTotal = () => cartLines().reduce((s, l) => s + l.price * l.qty, 0);
const thumb = id => id && isPng(id) ? W(id, 200, 250, 'fit') : W(id, 200, 250);

function renderCheckout() {
  const lines = cartLines();
  if (!lines.length) {
    setPage(`${backbar([['Finalizar compra']])}<div class="wrap empty" style="padding:120px 0"><p>Sua sacola está vazia.</p><a class="btn solid" href="#/casa">Explorar a casa <span class="arr">→</span></a></div>`);
    return;
  }
  const sub = cartTotal(), free = sub >= FREE_SHIP;
  setPage(`${backbar([['Sacola', '#/sacola'], ['Finalizar compra']])}
    <section class="wrap">
      <div class="page-hero" style="padding-bottom:0"><span class="eyebrow">Finalizar compra</span><h1 style="font-size:clamp(36px,4vw,56px)">Quase <em>na sua casa</em></h1></div>
      <form class="checkout" id="coForm" novalidate>
        <div>
          <fieldset class="fs"><legend>Contato</legend><div class="form-grid">
            <div class="full"><label class="lb" for="c1">E-mail</label><input class="field" id="c1" type="email" required autocomplete="email"></div>
            <div><label class="lb" for="c2">Nome completo</label><input class="field" id="c2" required autocomplete="name"></div>
            <div><label class="lb" for="c3">Celular</label><input class="field" id="c3" type="tel" required autocomplete="tel" placeholder="(34) 9 9999-9999"></div>
          </div></fieldset>
          <fieldset class="fs"><legend>Entrega</legend><div class="form-grid">
            <div><label class="lb" for="c4">CEP</label><input class="field" id="c4" required inputmode="numeric" pattern="\\d{5}-?\\d{3}" placeholder="00000-000" autocomplete="postal-code"></div>
            <div><label class="lb" for="c5">Número</label><input class="field" id="c5" required></div>
            <div class="full"><label class="lb" for="c6">Endereço</label><input class="field" id="c6" required autocomplete="address-line1"></div>
            <div><label class="lb" for="c7">Complemento</label><input class="field" id="c7" autocomplete="address-line2"></div>
            <div><label class="lb" for="c8">Cidade / UF</label><input class="field" id="c8" required autocomplete="address-level2"></div>
          </div>
          <div style="margin-top:16px">${free
            ? `<label class="opt"><input type="radio" name="ship" value="free" checked><span>Frete cortesia<small>seu pedido passou de ${brl(FREE_SHIP)}</small></span><b>Grátis</b></label>`
            : SHIP.map((s, i) => `<label class="opt"><input type="radio" name="ship" value="${s.id}" ${i === 0 ? 'checked' : ''}><span>${s.name}<small>${s.note} · valor ilustrativo</small></span><b>${brl(s.price)}</b></label>`).join('')}</div>
          </fieldset>
          <fieldset class="fs"><legend>Presente</legend>
            <label class="opt"><input type="checkbox" id="isGift"><span>É para presente<small>enviamos sem valores visíveis dentro da caixa</small></span></label>
            <textarea class="field" id="giftMsg" maxlength="220" placeholder="Mensagem do cartão, escrita à mão no ateliê" hidden></textarea>
          </fieldset>
          <fieldset class="fs"><legend>Pagamento</legend>
            <label class="opt"><input type="radio" name="pay" value="pix" checked><span>Pix<small>aprovação imediata</small></span></label>
            <label class="opt"><input type="radio" name="pay" value="card"><span>Cartão de crédito<small>em até 6x sem juros</small></span></label>
            <label class="opt"><input type="radio" name="pay" value="boleto"><span>Boleto<small>vence em 2 dias úteis</small></span></label>
            <p class="note-demo">Prévia: os dados do cartão seriam preenchidos no ambiente seguro do meio de pagamento (Mercado Pago, PagSeguro etc.). Nenhum dado é enviado daqui.</p>
          </fieldset>
        </div>
        <aside class="summary" id="coSum"></aside>
      </form>
    </section>`);
  const drawSum = () => {
    const opt = $('input[name=ship]:checked');
    const ship = !opt || opt.value === 'free' ? 0 : SHIP.find(s => s.id === opt.value).price;
    $('#coSum').innerHTML = `<h3>Seu pedido</h3>
      ${lines.map(l => `<div class="mini-item"><img src="${thumb(l.img)}" alt=""><div>${esc(l.name)}<small>${l.qty}× · ${esc(l.meta)}</small></div><span>${brl(l.price * l.qty)}</span></div>`).join('')}
      <div class="sum-line" style="margin-top:10px"><span>Subtotal</span><span>${brl(sub)}</span></div>
      <div class="sum-line"><span>Entrega</span><span>${ship ? brl(ship) : 'Cortesia'}</span></div>
      <div class="sum-line"><span>Embalagem presente, cartão e amostra</span><span>Cortesia</span></div>
      <div class="sum-line total"><span>Total</span><span>${brl(sub + ship)}</span></div>
      <button class="btn solid" type="submit">Confirmar pedido <span class="arr">→</span></button>
      <p class="count" style="margin-top:12px;text-align:center">Pedido de demonstração · nada é cobrado</p>`;
    return sub + ship;
  };
  drawSum();
  $$('input[name=ship]').forEach(r => r.onchange = drawSum);
  $('#isGift').onchange = e => { $('#giftMsg').hidden = !e.target.checked; };
  $('#coForm').onsubmit = e => {
    e.preventDefault();
    const f = e.target;
    if (!f.checkValidity()) { f.reportValidity(); return; }
    const n = 'MC' + String(Date.now()).slice(-6);
    const orders = store.get('orders', []);
    orders.push({ n, at: Date.now(), total: drawSum(), lines: lines.map(l => ({ name: l.name, qty: l.qty, price: l.price })) });
    store.set('orders', orders);
    cart = {}; saveCart();
    go('#/pedido/' + n, { replace: true });
  };
}

function renderOrder(n) {
  const o = store.get('orders', []).find(x => x.n === n);
  setPage(`${backbar([['Pedido ' + n]]).replace('data-back', 'data-return')}
    <section class="wrap thanks">
      <div class="seal">mc</div>
      <span class="eyebrow">Pedido ${esc(n)}</span>
      <h1>Seu perfume já está <em class="it" style="color:var(--rose-deep)">sendo preparado</em></h1>
      <p>Obrigada. Vamos embrulhar tudo à mão e escrever o seu cartão. Você receberá o código de rastreio por e-mail.</p>
      ${o ? `<div style="max-width:440px;margin:28px auto 0;text-align:left">${o.lines.map(l => `<div class="sum-line"><span>${l.qty}× ${esc(l.name)}</span><span>${brl(l.price * l.qty)}</span></div>`).join('')}<div class="sum-line total"><span>Total</span><span>${brl(o.total)}</span></div></div>` : ''}
      <p class="note-demo" style="display:inline-block;margin-top:24px">Simulação: nenhum pedido real foi criado.</p>
      <div class="btns"><a class="btn solid" href="#/casa">Continuar comprando</a><a class="btn" href="#/circulo">Entrar no Círculo</a></div>
    </section>`);
}

/* ----- Páginas de informação (texto provisório) ----- */
const INFO = {
  entregas: ['Entregas', `<p>Enviamos para todo o Brasil a partir de Ituiutaba, Minas Gerais, pelos Correios (PAC e Sedex) e transportadoras.</p>
    <p>O prazo e o valor aparecem no checkout, calculados pelo seu CEP. Pedidos acima de ${brl(FREE_SHIP)} têm frete cortesia.</p>
    <h2>Natal</h2><p>Para receber antes do Natal, faça seu pedido até 18 de dezembro.</p>`],
  trocas: ['Trocas e devoluções', `<p>Você pode desistir da compra em até 7 dias após o recebimento, conforme o Código de Defesa do Consumidor.</p>
    <p>Se algum produto chegar com avaria, fale com a gente pelo WhatsApp com uma foto da embalagem e do produto, e resolvemos com prioridade.</p>`],
  contato: ['Fale conosco', `<p>Atendimento de segunda a sexta, das 9h às 18h.</p>
    <ul><li>WhatsApp: <a href="${WHATSAPP}" target="_blank" rel="noopener">(34) 9 9866-9804</a></li><li>Instagram: <a href="${INSTAGRAM}" target="_blank" rel="noopener">@mariaclaraaromas</a></li></ul>`],
  corporativo: ['Presentes corporativos', `<p>Caixas personalizadas para clientes, equipes e eventos, com cartão escrito à mão e a assinatura olfativa que combina com a sua marca.</p>
    <p>Conte para a gente quantas caixas e para quando: <a href="${WHATSAPP}" target="_blank" rel="noopener">fale pelo WhatsApp</a>.</p>`],
  privacidade: ['Privacidade', `<p>Usamos seus dados apenas para processar pedidos e, se você quiser, enviar as novidades do Círculo. Você pode pedir a exclusão a qualquer momento.</p>`]
};
function renderInfo(slug) {
  const it = INFO[slug]; if (!it) return renderNotFound();
  setPage(`${backbar([[it[0]]])}<section class="wrap"><div class="page-hero" style="padding-bottom:0"><span class="eyebrow">Atendimento <span class="concept">texto provisório</span></span><h1>${it[0]}</h1></div><div class="prose">${it[1]}</div></section>`);
}

/* =========================================================
   SOBREPOSIÇÕES (sacola, busca, menu, avise-me)
   ========================================================= */
const layers = { cart: [$('#drawer'), $('#scrim')], search: [$('#searchPanel')], menu: [$('#menuPanel')], wait: [$('#modal')] };
function openLayer(name, arg) {
  closeLayers(name);
  layers[name].forEach(el => el.classList.add('on'));
  document.body.dataset.layer = name;
  document.body.style.overflow = 'hidden';
  if (name === 'search') { setTimeout(() => $('#searchIn').focus(), 350); drawSearch(); }
  if (name === 'cart') renderCart();
  if (name === 'wait') { const p = find(arg); $('#modalTitle').textContent = p ? `${p.name} volta em breve` : 'Avise-me quando voltar'; }
}
function closeLayers(except) {
  Object.entries(layers).forEach(([k, els]) => { if (k !== except) els.forEach(el => el.classList.remove('on')); });
  if (!except) { delete document.body.dataset.layer; document.body.style.overflow = ''; }
}

/* busca */
$('#sugg').innerHTML = AROMAS.map(a => `<button class="chip" data-sq="${a.n}">${a.n}</button>`).join('') + Object.values(TYPES).map(t => `<button class="chip" data-sq="${t.label}">${t.plural}</button>`).join('');
$('#sugg').addEventListener('click', e => { const b = e.target.closest('[data-sq]'); if (b) { $('#searchIn').value = b.dataset.sq; drawSearch(); } });
$('#searchIn').addEventListener('input', drawSearch);
function drawSearch() {
  const q = $('#searchIn').value.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const all = [...CATALOG, SPECIAL.box, SPECIAL.coffret];
  const res = q ? all.filter(p => norm(`${p.name} ${p.meta} ${AROMA[p.aroma]?.fam || ''} ${p.type}`).includes(q)) : all.filter(p => HOME_PICKS.includes(p.id)).slice(0, 4);
  $('#searchRes').innerHTML = (q ? '' : '<p class="eyebrow" style="grid-column:1/-1">Mais desejados</p>') +
    (res.length ? res.slice(0, 12).map(card).join('') : `<p class="serif it" style="grid-column:1/-1;font-size:22px;color:var(--ink-soft)">Nada encontrado para “${esc(q)}”.</p>`);
}
// ao escolher um resultado, a busca é substituída pelo produto (o Voltar volta à página de antes da busca)
$('#searchRes').addEventListener('click', e => {
  const a = e.target.closest('a[href^="#/produto/"]');
  if (a) { e.preventDefault(); e.stopPropagation(); go(a.getAttribute('href'), { replace: true }); }
});
$('#menuPanel').addEventListener('click', e => {
  const a = e.target.closest('a[href^="#/"]');
  if (a) { e.preventDefault(); e.stopPropagation(); go(a.getAttribute('href'), { replace: true }); }
});

/* =========================================================
   SACOLA
   ========================================================= */
function addToCart(id, qty = 1, { silent = false } = {}) {
  const p = find(id); if (!p) return;
  if (p.sold) { go('#/avise/' + id); return; }
  cart[id] = { id, qty: (cart[id]?.qty || 0) + qty };
  saveCart();
  if (!silent) { if (document.body.dataset.layer === 'cart') renderCart(); else go('#/sacola'); }
}
function renderCart() {
  const lines = cartLines();
  const total = cartTotal(), count = lines.reduce((s, l) => s + l.qty, 0);
  const bc = $('#bagCount'); bc.textContent = count; bc.classList.toggle('on', count > 0);
  $('#drItems').innerHTML = lines.length ? lines.map(l => `
    <div class="dr-item"><a href="${l.href}" data-close-go><img src="${thumb(l.img)}" alt=""></a>
      <div><h4>${esc(l.name)}</h4><small>${esc(l.meta)}</small>
        <div class="qty"><button data-q="${l.key}" data-d="-1" aria-label="Menos">−</button>${l.qty}<button data-q="${l.key}" data-d="1" aria-label="Mais">+</button>
        <button data-rm="${l.key}" style="margin-left:auto;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);border:0;width:auto">Remover</button></div></div>
      <div>${brl(l.price * l.qty)}</div></div>`).join('')
    : `<div class="dr-empty">Sua sacola ainda não tem perfume.<br><br><a class="btn" href="#/casa" data-close-go style="font-style:normal">Explorar a casa</a></div>`;
  const left = FREE_SHIP - total;
  $('#ship').innerHTML = (left > 0 ? `Faltam <b>${brl(left)}</b> para o seu <b>frete cortesia</b>.` : 'Seu pedido ganhou <b>frete cortesia</b> ✦') +
    `<div class="ship-bar"><i style="width:${Math.min(100, total / FREE_SHIP * 100)}%"></i></div>`;
  $('#drTotal').textContent = brl(total);
  $('#drInst').textContent = total ? `ou 6x de ${brl(total / 6)} sem juros` : 'ou em até 6x sem juros';
  const co = $('#checkoutBtn');
  co.style.opacity = lines.length ? '' : '.45'; co.style.pointerEvents = lines.length ? '' : 'none';
}
$('#drItems').addEventListener('click', e => {
  const q = e.target.closest('[data-q]');
  if (q) { const it = cart[q.dataset.q]; it.qty = Math.max(0, it.qty + +q.dataset.d); if (!it.qty) delete cart[q.dataset.q]; saveCart(); return; }
  const rm = e.target.closest('[data-rm]');
  if (rm) { delete cart[rm.dataset.rm]; saveCart(); toast('Removido da sacola'); return; }
  const a = e.target.closest('a[data-close-go]');
  if (a) { e.preventDefault(); e.stopPropagation(); go(a.getAttribute('href'), { replace: true }); }
});

/* favoritos */
function toggleWish(id) {
  wish.has(id) ? wish.delete(id) : wish.add(id); saveWish();
  const on = wish.has(id);
  $$(`[data-wish="${id}"]`).forEach(b => { b.classList.toggle('on', on); const s = b.querySelector('span'); if (s) s.textContent = on ? 'Na sua lista de desejos' : 'Guardar na lista de desejos'; });
  toast(on ? 'Guardado nos seus favoritos' : 'Removido dos favoritos');
  if (basePath === '/favoritos' && !on) renderWish();
}

/* formulários de demonstração */
document.addEventListener('submit', e => {
  const f = e.target.closest('[data-form]'); if (!f) return;
  e.preventDefault();
  if (!f.checkValidity()) { f.reportValidity(); return; }
  const kind = f.dataset.form;
  f.reset();
  if (kind === 'circulo') toast('Bem-vinda ao Círculo Maria Clara ✦');
  if (kind === 'espera') { back(); toast('Pronto. Você será avisada primeiro quando a próxima fornada sair.'); }
  if (kind === 'login' || kind === 'signup') toast('Prévia: contas ainda não estão conectadas a um servidor.');
});

let tt;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2800); }

/* =========================================================
   INÍCIO — interações (21st.dev, reimplementadas em JS puro)
   ========================================================= */
// faixa rotativa
(() => {
  const s = $$('.announce span'); let i = 0;
  setInterval(() => {
    const prev = s[i]; prev.classList.remove('on'); prev.classList.add('out'); setTimeout(() => prev.classList.remove('out'), 800);
    i = (i + 1) % s.length; s[i].classList.add('on');
  }, 4200);
})();

// Blur Reveal no título
(() => {
  const h = $('#heroTitle');
  const walk = node => [...node.childNodes].map(n => n.nodeType === 3
    ? n.textContent.split(/(\s+)/).map(w => w.trim() ? `<span class="blur-word">${w}</span>` : w).join('')
    : `<${n.tagName.toLowerCase()}>${walk(n)}</${n.tagName.toLowerCase()}>`).join('');
  h.innerHTML = walk(h);
  const reveal = () => $$('.blur-word', h).forEach((w, i) => setTimeout(() => w.classList.add('in'), 250 + i * 120));
  window.MCPortal ? MCPortal.onDone(reveal) : reveal();
})();

// Scroll Media Expansion
const hero = $('#hero'), media = $('#heroMedia'), head = $('#heroHead'), copy = $('#heroCopy'), hint = $('#scrollHint');
const easeOut = x => 1 - Math.pow(1 - x, 2.2);
function heroFrame() {
  const r = hero.getBoundingClientRect();
  const total = hero.offsetHeight - innerHeight;
  const p = reduce ? 1 : Math.min(1, Math.max(0, -r.top / (total * .75)));
  const t = 1 - easeOut(p), mobile = innerWidth < 820;
  const side = (mobile ? 12 : 31) * t, top = (mobile ? 30 : 38) * t;
  const rad = Math.min(innerWidth * (mobile ? .38 : .19), innerHeight) * t;
  media.style.clipPath = `inset(${top}% ${side}% 0% ${side}% round ${rad}px ${rad}px 0 0)`;
  media.style.setProperty('--zoom', 1 + .15 * t);
  media.style.setProperty('--shade', Math.min(1, p * 1.4));
  head.style.opacity = 1 - Math.min(1, p * 2.2);
  head.style.transform = `translateY(${-p * 80}px)`;
  const c = Math.max(0, (p - .6) / .4);
  copy.style.opacity = c; copy.style.transform = `translateY(${30 * (1 - c)}px)`;
  copy.style.pointerEvents = c > .5 ? 'auto' : 'none';
  hint.style.opacity = 1 - Math.min(1, p * 4);
}

// Italic Sweep Scroll Text
const names = AROMAS.map(a => a.n);
const row = arr => [...arr, ...arr, ...arr].map(a => `<span class="sk">${a}</span><span class="dot">✦</span>`).join('');
const sw1 = $('#sw1'), sw2 = $('#sw2');
sw1.innerHTML = row(names); sw2.innerHTML = row([...names].reverse());
let lastY = scrollY, skew = 0;
function sweepFrame() {
  const r = sw1.parentElement.getBoundingClientRect();
  const prog = (innerHeight - r.top) / (innerHeight + r.height);
  sw1.style.transform = `translateX(${-10 - prog * 30}%)`;
  sw2.style.transform = `translateX(${-50 + prog * 30}%)`;
  const v = scrollY - lastY; lastY = scrollY;
  skew += (Math.max(-14, Math.min(14, v * .4)) - skew) * .15;
  sw1.style.setProperty('--sk', `${-skew}deg`); sw2.style.setProperty('--sk', `${-skew}deg`);
}

// Ritual sticky
const steps = $$('.step'), rImgs = $$('#ritualMedia img');
function ritualFrame() {
  let cur = 0;
  steps.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .55) cur = i; });
  steps.forEach((s, i) => s.classList.toggle('on', i === cur));
  rImgs.forEach((im, i) => im.classList.toggle('on', i === cur));
}

const hdr = $('#hdr');
(function loop() {
  hdr.classList.toggle('scrolled', scrollY > 30);
  if (!home.hidden) { heroFrame(); sweepFrame(); ritualFrame(); }
  requestAnimationFrame(loop);
})();

// Interactive Image Accordion
const acc = $('#acc');
acc.innerHTML = AROMAS.map((a, i) => `
  <div class="acc-item${i === 0 ? ' active' : ''}" tabindex="0" role="button" aria-label="${a.n}">
    <img src="${W(a.img, 1200, 1300)}" alt="${a.n}" loading="lazy">
    <span class="acc-label">${a.n}</span>
    <div class="acc-body">
      <span class="eyebrow">${a.fam}</span><h3>${a.n}</h3><p class="mood">${a.mood}</p>${notesRow(a)}
      <a href="#/aroma/${a.slug}">Ver a linha completa →</a>
    </div>
  </div>`).join('');
const accItems = [...acc.children];
const activate = el => { accItems.forEach(x => x.classList.remove('active')); el.classList.add('active'); };
accItems.forEach(el => {
  el.addEventListener('mouseenter', () => { if (innerWidth > 820) activate(el); });
  el.addEventListener('click', () => activate(el));
  el.addEventListener('keydown', e => { if (e.key === 'Enter') activate(el); });
});

// vitrine da home
const grid = $('#grid');
function renderHomeGrid(f = 'all') {
  grid.innerHTML = HOME_PICKS.map(find).filter(p => f === 'all' || p.type === f).map(card).join('');
}
renderHomeGrid();
$('#tabs').addEventListener('click', e => {
  const b = e.target.closest('.tab'); if (!b) return;
  $$('.tab').forEach(t => t.classList.toggle('on', t === b));
  renderHomeGrid(b.dataset.f);
});

$$('[data-perks]').forEach(el => el.innerHTML = perks());
$('#insta').innerHTML = [IMG.bath, IMG.candle, IMG.girassois, IMG.sprayLav, IMG.tray, IMG.sprayGreen]
  .map(i => `<a href="${INSTAGRAM}" target="_blank" rel="noopener" aria-label="Ver no Instagram"><img src="${W(i, 500, 500)}" alt="" loading="lazy"></a>`).join('');
$('#wordmark').innerHTML = 'Maria Clara'.split('').map((c, i) => `<span style="transition-delay:${i * 45}ms">${c === ' ' ? '&nbsp;' : c}</span>`).join('');

/* contagem regressiva */
const DEADLINE = new Date('2026-12-18T23:59:59-03:00');
function tick() {
  let d = Math.max(0, DEADLINE - new Date());
  const pad = n => String(n).padStart(2, '0');
  const D = Math.floor(d / 864e5); d -= D * 864e5;
  const H = Math.floor(d / 36e5); d -= H * 36e5;
  const M = Math.floor(d / 6e4); d -= M * 6e4;
  const vals = { d: D, h: H, m: M, s: Math.floor(d / 1e3) };
  $$('[data-cd]').forEach(el => el.textContent = pad(vals[el.dataset.cd]));
}
tick(); setInterval(tick, 1000);

/* revelar ao rolar */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  if (e.target.id === 'limImg') setTimeout(() => $('#stockBar').style.width = (83 / 120 * 100) + '%', 200);
  io.unobserve(e.target);
}), { threshold: .15 });
function observe(root) { $$('.rv:not(.in), #wordmark:not(.in)', root).forEach(el => io.observe(el)); }

/* anotações */
$('#notesBtn').onclick = () => {
  const on = document.body.classList.toggle('show-notes');
  $('#notesBtn span').textContent = on ? 'Ocultar anotações' : 'Anotações da prévia';
  if (on && home.hidden) toast('As anotações ficam na página inicial');
};

/* início */
try { history.replaceState({ d: 0 }, '', location.hash || '#/'); } catch { /* plano B: segue só com hash */ }
renderCart();
route();
})();
