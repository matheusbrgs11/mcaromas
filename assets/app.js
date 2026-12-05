/* =========================================================
   Maria Clara Aromas — prévia do novo site
   Baseada no Briefing UX/UI, no Brandbook, no manual de produtos
   e nos documentos da pasta "Materiais e Referências" do Drive.
   SPA sem dependências: rotas por hash + history.pushState, para
   que o "Voltar" (do site e do navegador) retorne à tela anterior.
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
// Fotos de produto do site atual (Wix) e fotos da marca (pasta "Conteúdo e Recursos Visuais" do Drive)
const WX = (id, w, h, mode = 'fill') => `https://static.wixstatic.com/media/${id}/v1/${mode}/w_${w},h_${h},al_c,q_85/img.${id.endsWith('png') ? 'png' : 'jpg'}`;
const DR = (id, w = 1400) => `https://lh3.googleusercontent.com/d/${id}=w${w}`;
const pic = (im, w, h = Math.round(w * 1.25)) => im.d ? DR(im.d, w) : WX(im.w, w, h, im.w.endsWith('png') ? 'fit' : 'fill');
// Título da marca: caixa alta serifada com iniciais em caligrafia (*palavra marca a inicial)
const T = s => s.split(' ').map(w => w.startsWith('*') ? `<i class="sc">${w[1].toUpperCase()}</i>${w.slice(2)}` : w).join(' ');
const WHATSAPP = 'https://wa.me/55034998669804';
const wa = msg => `${WHATSAPP}?text=${encodeURIComponent(msg)}`;
const INSTAGRAM = 'https://www.instagram.com/mariaclaraaromas/';
const FREE_SHIP = 300;   // valor ilustrativo
const SUB_OFF = .10;     // desconto ilustrativo da assinatura

const PH = {
  girPremium: '10p0keX686TI6YQlhsASD8rKPQahjRkTR', girFlat: '1KgD4sq-qjp2Rvcfdet-hD3QHimVJ3hcP', domes: '1t-jAFS5dYm4nQyXCtiXGeWENcM_7TYk6',
  sign: '1hk5qKpUZHGRFdvZn-TNZJodr24ytst-Q', dome: '1DYgtXIAopqJdwlxQYma2k7dQ4zDpr9Ow', atelier: '1DU2RkaSnauhaGs7jWfRBBr9-9IjvheW0',
  shelf: '1XJdQ-wJfSJlJm0dqMeVv4hh1mCu21J2F', stand: '1Ncs91L2I9O3cTijm3LdC_H9U_IRAkCMd', kitWhite: '1EMOeNcKXkoUT8Ag262zFottncXFZ3raw',
  candleSun: '10Ky2v_vSb2iw8a-9jlf49d-HE7-fhSgL', lavLine: '1oyLh1eanJLyIIsfxRiTarvXSre92Px0Q', greenLine: '1eC2K93eSooRtxuhXolvFcDVPmibtke36',
  blackKit: '17WBumIC5kgvO7xSQGR26FY9uo3I_8atg', boxPool: '1e2CMIMxzmmJS-ofd7-kdimdvwZlzpSHC', boxNavy: '1yvxP71fMdWEwNR3uafUKIZY5B0zGNpJj',
  boxRed: '1ErE-02vgyI3q6jKPVyX7IyyzyHu4KkgB', boxRed2: '12VN84QHepfgZzVWKm4LT764eq5X7hBtm', paixao: '1jVjtqhW8ygwWUHibcI1w5D4KqSw4Ld5Q',
  peach1: '17R0gZRV24XXE9840aO8a2tCvjLY6Smrj', minis: '1FKGcGIyooLsaLvTU8Tk5UP9bcGC_-kp7', caixaLivro: '1HCaBCDqSclf3F4eKPugHHrGgBHSkMSNH',
  caixaSuave: '1-VUktakFw5LLEjm3tkDuuklgJpG8Cr9S', caixaViva: '1zaJu7SnWIGe6BzrjnNZq1EnJSCV11pvh', giftKit: '1v4DGMwnZ9BdbOjqMaQbhcsiruCuw2Cok',
  portraitBox: '1BySGbYCfv9-O52P2Dcf0YknU-MCDziyN', smelling: '1sxM3mYSZSR00Z5w-_gwNivs-Kr-bBAVH', livingBox: '1Cgb6Q10aEocZqNYfFaU-gPQDoIaee2cK',
  family: '1wE2TlLcGOa7DSNUOiVbKsIyV2VDGJYFx', eggChair: '1j1AS5yfU4C0lGiXlLGmZKJsgS7hdE4ZX', baby: '1RlRJoRz0-PMuVFL8RzP0n0-sMu2mDqEC',
  candles: '1Wp7rHhHa_IAZTJ0S-ytLINKHvrXZ_BPn', gifts: '1E39iLnt5rBQ2AumZ_wJ3YC14dP8i5aLT'
};
const WIX = { candle: 'ff415c_adad7e95fad34c2c9e7d423459c524e5~mv2.jpg', grass: 'ff415c_ac5e8a64084948b5978e0e063203105b~mv2.jpg',
  sprayGreen: 'ff415c_e9c1ea961d7c45fd9c3c017a1a367084~mv2.jpg', bath: 'ff415c_63b070bbc48843aeac65da974cc562e2~mv2.jpg' };

/* ---------- fragrâncias (textos do Manual Maria Clara Aromas) ---------- */
const LINES = [
  { slug: 'girassois', n: 'Girassóis', img: { d: PH.girFlat }, fam: 'Quente · Amadeirado', tag: 'A mais vendida',
    notes: 'Fundo amadeirado com vanilla e um toque floral suave.',
    short: 'Transmite luminosidade, boas energias e é cheia de personalidade. Um aroma quente que traz aconchego e acolhimento e, ao mesmo tempo, eleva o ambiente.',
    long: 'A Girassóis é a linha mais vendida da Maria Clara Aromas. Agrada com muita facilidade e transmite luminosidade, boas energias, felicidade e uma sensação imediata de acolhimento. Apesar da suavidade, é um aroma marcante: não passa despercebido, mas também não é invasivo. Ele cria presença.',
    sens: ['Luminosidade', 'Boas energias', 'Felicidade', 'Acolhimento', 'Ambiente vivo e agradável'],
    where: ['Salas de estar', 'Recepções de clínicas e empresas', 'Escritórios', 'Consultórios e espaços de atendimento'], tags: ['sala', 'escritorio'],
    trait: 'Você é luz de casa cheia: acolhe quem chega e espalha boas energias por onde passa.' },
  { slug: 'elegance', n: 'Elegance', img: { w: WIX.candle }, fam: 'Floral · Frutado doce', tag: 'Mais vendida',
    notes: 'Notas florais delicadas com um frutado doce que traz leveza.',
    short: 'Sofisticação e requinte de uma forma suave. Um aroma que marca presença sem exageros, com um cheiro sutil, porém memorável.',
    long: 'Como o nome diz, é uma fragrância elegante, sofisticada e ao mesmo tempo suave. Deixa seu rastro e marca presença de forma sutil, criando um ambiente elegante e memorável. Para quem gosta de receber bem e criar memória olfativa.',
    sens: ['Elegância', 'Sofisticação', 'Leveza', 'Ambiente bem cuidado'],
    where: ['Salas de estar', 'Lavabos', 'Consultórios', 'Recepções'], tags: ['sala', 'lavabo', 'escritorio'],
    trait: 'Você mostra cuidado nos detalhes e transforma cada visita em um momento especial.' },
  { slug: 'cheiro-de-maria', n: 'Cheiro de Maria', img: { d: PH.dome }, fam: 'Floral', tag: 'Memória afetiva',
    notes: 'Notas florais de vários tipos de flores, especialmente as rosas, combinadas de forma equilibrada.',
    short: 'Uma fragrância marcada pela feminilidade. Traz a sensação de um jardim florido, com o aroma das flores e a delicadeza feminina.',
    long: 'O Cheiro de Maria nasceu da lembrança de chegar à casa da mãe da Maria Clara e sentir o perfume do jardim sempre cuidado, vivo e cheio de amor. Maria Helena tinha uma ligação profunda com as flores, especialmente as rosas. Por isso, a fragrância traz cuidado, delicadeza e familiaridade, deixando no ar a beleza simples das flores.',
    sens: ['Jardim florido', 'Intimidade com a natureza', 'Feminilidade e delicadeza', 'Afeto e cuidado'],
    where: ['Sala de estar', 'Quarto', 'Lavabo', 'Ambientes de descanso', 'Clínicas de estética e salões'], tags: ['sala', 'quarto', 'lavabo'],
    trait: 'Você guarda memórias com carinho. Para você, casa tem cheiro de afeto e de flores recém-abertas.' },
  { slug: 'alecrim-e-cha-branco', n: 'Alecrim & Chá Branco', img: { w: WIX.sprayGreen }, fam: 'Herbal · Floral', tag: 'Terapêutica',
    notes: 'O herbal do alecrim em harmonia com o floral do chá branco.',
    short: 'Marcada pela eficácia terapêutica: limpeza, frescor e calma, deixando o espaço mais leve, organizado e acolhedor.',
    long: 'Alecrim & Chá Branco traduz frescor e serenidade. Um aroma terapêutico que acalma, organiza as sensações e traz conforto imediato. Elegante, suave e muito fácil de agradar, perfeito para momentos de cuidado, pausa e tranquilidade.',
    sens: ['Limpeza e frescor', 'Calma e relaxamento', 'Leveza emocional', 'Equilíbrio', 'Aconchego'],
    where: ['Quartos', 'Banheiros', 'Spas e consultórios', 'Ambientes de descanso'], tags: ['quarto', 'lavabo', 'relaxar'],
    trait: 'Você busca equilíbrio e pausa. Seu lar é o seu lugar de cuidado.' },
  { slug: 'bamboo', n: 'Bamboo', img: { w: WIX.grass }, fam: 'Verde · Herbal · Cítrico', tag: 'Prosperidade',
    notes: 'Notas herbais e verdes com um leve toque cítrico.',
    short: 'Sofisticada, leve e extremamente elegante. Cria uma atmosfera de equilíbrio, acolhimento e conexão com a natureza.',
    long: 'Bamboo une notas herbais e verdes com um leve toque cítrico, num aroma fresco, harmônico e suave. Remete à natureza e à renovação, trazendo ar puro, leveza e organização. O bambu carrega o simbolismo de crescimento, prosperidade e equilíbrio.',
    sens: ['Frescor suave', 'Limpeza e leveza', 'Conexão com a natureza', 'Harmonia', 'Crescimento e prosperidade'],
    where: ['Salas de estar', 'Escritórios', 'Consultórios', 'Hall de entrada', 'Lavabos e banheiros'], tags: ['sala', 'escritorio', 'lavabo'],
    trait: 'Você está sempre crescendo e se renovando, com os pés na natureza e o olhar no futuro.' },
  { slug: 'lavanda', n: 'Lavanda', img: { d: PH.lavLine }, fam: 'Herbal · Floral', tag: 'Terapêutica',
    notes: 'Lavanda herbal marcante, leve toque floral e um fundo delicado de terra molhada.',
    short: 'Terapêutica, traz calma, paz e renovação. No fundo, uma sensação delicada de terra molhada que desperta memórias de casa de vó.',
    long: 'A Lavanda foi pensada para os momentos em que o corpo pede pausa e a mente precisa descansar. Envolve o ambiente com tranquilidade imediata, ajuda a reduzir a tensão do dia e lembra natureza, silêncio e cuidado.',
    sens: ['Calma e tranquilidade', 'Relaxamento profundo', 'Bem-estar emocional', 'Aconchego e nostalgia'],
    where: ['Quarto, antes de dormir', 'Banheiros e autocuidado', 'Spas e clínicas', 'Yoga e meditação'], tags: ['quarto', 'relaxar'],
    trait: 'Você sabe desacelerar e transforma o quarto em refúgio de silêncio e bem-estar.' },
  { slug: 'paixao-em-chamas', n: 'Paixão em Chamas', img: { d: PH.paixao }, fam: 'Floral intenso · Quente', tag: 'Para dois', limited: true,
    notes: 'Notas florais que ganham profundidade em um fundo quente e envolvente.',
    short: 'Intensa e envolvente. Marcante, sedutora e inesquecível, cria uma atmosfera de conexão entre casais.',
    long: 'Paixão em Chamas traduz o amor em forma de perfume. Sensual e imponente, envolve o ambiente com um toque quente para jantares à luz de velas, encontros a dois e momentos especiais. Disponível em vela, mini vela e home spray.',
    sens: ['Desejo', 'Presença', 'Conexão a dois', 'Calor'], where: ['Jantares à luz de velas', 'Quarto', 'Encontros a dois'], tags: ['quarto'],
    trait: 'Você vive com intensidade e sabe transformar um momento a dois em memória.' },
  { slug: 'raizes', n: 'Raízes', img: { d: PH.stand }, fam: 'Floral · Amadeirado · Cítrico', tag: 'Lançamento', launch: true,
    notes: 'Acordes equilibrados entre o floral, o amadeirado e o cítrico.',
    short: 'Fresca e feminina, exala requinte e delicadeza. Traz ao ambiente movimento e confiança, de forma natural e sutil.',
    long: 'Raízes combina o floral, o amadeirado e o cítrico numa harmonia que desperta o ambiente com luz e feminilidade. Desde o primeiro instante traz a sensação de ar renovado, como se o espaço ganhasse nova energia.',
    sens: ['Energia e vitalidade', 'Elegância', 'Confiança', 'Renovação'], where: ['Salas', 'Quartos', 'Escritórios', 'Recepções', 'Lavabo'], tags: ['sala', 'escritorio'],
    trait: 'Você se revela nos detalhes, com confiança e movimento.' },
  { slug: 'xodozinho', n: 'Xodózinho', img: { d: PH.baby }, fam: 'Atalcado · Floral', tag: 'Em breve', soon: true,
    notes: 'Notas atalcadas e florais delicadas, com anis, lavanda, íris, cravo e rosa e um leve toque frutado.',
    short: 'Criada para envolver o ambiente com a sensação de colo, cuidado e pureza: aquele cheirinho suave de bebê.',
    long: 'A Xodózinho nasceu do cheiro mais especial que existe: o de um bebê recém-nascido. Pensada para a amamentação, o descanso e a rotina com o bebê, reforça os laços entre mãe e filho e traz segurança para os dois.',
    sens: ['Colo', 'Pureza', 'Segurança', 'Aconchego'], where: ['Quarto do bebê', 'Momentos de amamentação', 'Ambientes de descanso'], tags: ['quarto'],
    trait: 'Você cuida com ternura e faz de cada pequeno gesto um abraço.' }
];
const LINE = Object.fromEntries(LINES.map(l => [l.slug, l]));
const MAIN_LINES = LINES.slice(0, 6);
const PURPOSES = { sala: 'Sala de estar', quarto: 'Quarto', lavabo: 'Lavabo e banheiro', escritorio: 'Escritório e recepção', relaxar: 'Relaxar e desacelerar' };

/* ---------- formatos (textos do manual e do documento de produtos) ---------- */
const TYPES = {
  Difusor: { label: 'Difusor de Aromas', plural: 'Difusores', size: '250 ml', price: 139.90, sub: true,
    desc: 'Uma forma contínua e elegante de perfumar o ambiente. Acompanha varetas de fibra, as melhores para difusão: o aroma se espalha de forma mais equilibrada e dura mais.',
    uso: ['Posicione o difusor abaixo da linha do nariz, a altura ideal para o perfume ser percebido.', 'Evite correntes de ar: janelas, portas e ventiladores aceleram a evaporação.', 'Gire as varetas uma vez por semana, sem exagero, para reativar a difusão.', 'Troque as varetas a cada novo refil e deixe-as espaçadas entre si.', 'Evite a luz direta do sol, que altera a cor e acelera a evaporação.'] },
  Spray: { label: 'Home Spray', plural: 'Home sprays', size: '120 ml', price: 84.90, sub: true,
    desc: 'A forma instantânea de renovar qualquer espaço. Tem maior concentração de fragrância: mais intenso e pronunciado. Complementa a água perfumada (um não substitui o outro).',
    uso: ['Aplique nos cantinhos da casa, de cima para baixo, principalmente nas áreas mais altas.'] },
  Agua: { label: 'Água Perfumada', plural: 'Águas perfumadas', size: '500 ml', price: 69.80, sub: true,
    desc: 'Indicada exclusivamente para tecidos: roupas, colchas, toalhas, cortinas, tapetes e estofados. Não mancha e deixa uma fragrância suave, sutil e acolhedora.',
    uso: ['Borrife sobre os tecidos a cerca de 30 cm. Também disponível em tamanho mini.'] },
  Vela: { label: 'Vela Perfumada', plural: 'Velas', size: '170 g', price: 69.80, sub: true,
    desc: 'Altamente concentrada, perfuma intensamente o ambiente. Feita com cera de coco, pode ser usada para massagem: derretida, vira um óleo morno que hidrata e perfuma a pele.',
    uso: ['Na primeira queima, deixe acesa até a cera derreter de borda a borda.', 'Para massagem, apague a chama e use o óleo morno sobre a pele.'] },
  Sabonete: { label: 'Sabonete Líquido', plural: 'Sabonetes', size: '250 ml', price: 89.90, sub: true,
    desc: 'Cremoso, hidratante e perfumado. Ideal para lavabos: fixa o aroma nas mãos de forma elegante e agradável.',
    uso: ['Aplique nas mãos molhadas, faça espuma e enxágue.'] }
};
// Fotos de estúdio do site atual, por formato e fragrância
const WIXP = {
  Difusor: { 'cheiro-de-maria': '78a69736d6cf447cbd58b35f289682e9', girassois: 'e212ae75d40c4a56bf1ab7979d3e4a47', lavanda: 'd348f25a22834cfc8ef94004a4caab34', 'alecrim-e-cha-branco': 'dfe017753f824a9aad8740a8573be1f8', bamboo: 'f6bbf073a70c464daae2982c081739ea', elegance: '733c42c169744440acccd1b40dfbfa7f' },
  Vela: { 'cheiro-de-maria': '8e26ff8c99b24eceabc42e5307f6ffec', lavanda: '5fcb92b0c2984cc9a9668e60ae1501a9', elegance: 'dd549d8ea976435f9985b351c1f2b16b' },
  Spray: { lavanda: '4be3d8ec5ae546cabaa6dda48bf46d5b', 'alecrim-e-cha-branco': 'b6e5979f9b09492b8b0bae7bfc372e71', elegance: 'deff997768e1420f94a1273bc768c52a', girassois: '05804daf656b4c3e8b7ec8b34a41d597', bamboo: 'f60a450b3f214d718667804bced01be2' },
  Agua: { 'cheiro-de-maria': '15682752274e4c98b0e6c537f47c1c8a', girassois: '427135c9dc014bc180f68ecbae170b4d', 'alecrim-e-cha-branco': 'ad7f87e9e0034925aed9c2498abb457f', lavanda: '029a33d4fea74f0a93d0a881f8da62da', bamboo: '7c9341edf7c54611903cf38c6ed1fc7f', elegance: '488a1dbb344844b8861a1429a26bf964' },
  Sabonete: { 'cheiro-de-maria': 'a3030788f61f4f81ab2fff31906b3222', girassois: '8e87ca67f15f47fc9c1df92ffb26c38f', lavanda: 'c6218b52b7b142789cd4ed21e1a26f57', bamboo: '4398c512e393443d8a0f81eb9652a195', elegance: '6cce471c8f1d40b1b3957ac4c811a41d' }
};
const SOLD = ['Vela:cheiro-de-maria', 'Vela:lavanda', 'Vela:elegance']; // esgotadas no site atual
const BEST = ['Difusor:girassois', 'Spray:girassois', 'Difusor:elegance', 'Spray:elegance'];

const CATALOG = [];
MAIN_LINES.forEach((l, li) => Object.entries(TYPES).forEach(([type, t], ti) => {
  const key = `${type}:${l.slug}`, w = WIXP[type][l.slug];
  CATALOG.push({ id: `${type.toLowerCase()}-${l.slug}`, type, line: l.slug, name: `${t.label} ${l.n}`, size: t.size, price: t.price,
    img: w ? { w: `ff415c_${w}~mv2.png` } : l.img, studio: !!w, life: l.img, sold: SOLD.includes(key),
    badge: BEST.includes(key) ? 'Mais vendido' : null, best: BEST.includes(key) ? 0 : 1, order: li * 10 + ti, sub: t.sub, tags: l.tags });
}));
// Itens sem preço público: o botão vira "Encomendar pelo WhatsApp"
const extra = (o) => CATALOG.push({ sub: false, sold: false, best: 1, order: 100 + CATALOG.length, tags: [], ...o });
extra({ id: 'premium-difusor-250', type: 'Difusor', line: 'girassois', name: 'Difusor Girassóis Premium', size: '250 ml', price: null, img: { d: PH.girPremium }, life: { d: PH.girFlat }, badge: 'Premium', premium: true, short: 'Com flores de girassol dentro do frasco.' });
extra({ id: 'premium-sabonete-250', type: 'Sabonete', line: 'girassois', name: 'Sabonete Líquido Girassóis Premium', size: '250 ml', price: null, img: { d: PH.girPremium }, life: { d: PH.girFlat }, badge: 'Premium', premium: true, short: 'Com flores de girassol dentro do frasco.' });
extra({ id: 'premium-difusor-100', type: 'Difusor', line: 'girassois', name: 'Difusor Girassóis Premium', size: '100 ml', price: null, img: { d: PH.girPremium }, life: { d: PH.girFlat }, badge: 'Premium', premium: true, short: 'Com flores de girassol dentro do frasco.' });
extra({ id: 'paixao-vela', type: 'Vela', line: 'paixao-em-chamas', name: 'Vela Perfumada Paixão em Chamas', size: '170 g', price: null, img: { d: PH.paixao }, life: { d: PH.boxRed }, tags: ['quarto'] });
extra({ id: 'paixao-mini-vela', type: 'Vela', line: 'paixao-em-chamas', name: 'Mini Vela Paixão em Chamas', size: 'mini', price: null, img: { d: PH.paixao }, life: { d: PH.boxRed2 }, tags: ['quarto'] });
extra({ id: 'paixao-spray', type: 'Spray', line: 'paixao-em-chamas', name: 'Home Spray Paixão em Chamas', size: '120 ml', price: null, img: { d: PH.paixao }, life: { d: PH.boxRed }, tags: ['quarto'] });
extra({ id: 'raizes-difusor', type: 'Difusor', line: 'raizes', name: 'Difusor de Aromas Raízes', size: '250 ml', price: null, img: { d: PH.stand }, life: { d: PH.atelier }, badge: 'Lançamento', tags: ['sala', 'escritorio'] });
extra({ id: 'raizes-spray', type: 'Spray', line: 'raizes', name: 'Home Spray Raízes', size: '120 ml', price: null, img: { d: PH.stand }, life: { d: PH.shelf }, badge: 'Lançamento', tags: ['sala', 'escritorio'] });
extra({ id: 'xodozinho-agua', type: 'Agua', line: 'xodozinho', name: 'Água Perfumada Xodózinho', size: '500 ml', price: null, img: { d: PH.baby }, life: { d: PH.baby }, badge: 'Em breve', soon: true, tags: ['quarto'] });

// Peças especiais da marca
const SPECIAL = [
  { id: 'kit-experiencias', type: 'Kit', name: 'Kit Experiências Sensoriais', size: '6 fragrâncias · 200 borrifadas cada', price: null, img: { d: PH.minis }, life: { d: PH.kitWhite }, badge: 'Para descobrir',
    short: 'As seis famílias olfativas em frascos práticos, para testar, sentir e escolher com calma.',
    long: 'Criado para quem deseja conhecer, com calma e profundidade, o universo olfativo da Maria Clara Aromas. Cada frasco oferece 200 borrifadas para perceber nuances e como cada fragrância se comporta em diferentes ambientes. Ideal para quem ainda está descobrindo, para quem mora longe e quer experimentar antes do tamanho maior ou para quem ama variar. Vem numa caixa elegante e delicada, ótima para presentear.' },
  { id: 'cupula-de-flores', type: 'Decoração', name: 'Cúpula de Flores', size: 'flor de tecido com toque real', price: null, img: { d: PH.domes }, life: { d: PH.dome }, badge: 'Atemporal',
    short: 'Uma flor de tecido com toque real protegida por uma cúpula de vidro: vintage, elegante e permanente.',
    long: 'Inspirada numa tradição francesa: as noivas guardavam seus buquês em cúpulas de vidro, e a realeza protegia flores raras do vento e do frio. A Cúpula de Flores emoldura a flor como uma joia. Um presente que não passa, não se perde e continua contando histórias através do tempo.' },
  { id: 'box-flower', type: 'Box Flower', name: 'Box Flower', size: 'tamanhos P, M e G', price: null, img: { d: PH.boxNavy }, life: { d: PH.portraitBox }, badge: 'Exclusiva', href: '#/box-flower',
    short: 'Flores de tecido com toque real numa caixa elegante, com mini home spray para perfumá-las.' }
];
const ALL = () => [...CATALOG, ...SPECIAL];
const find = id => ALL().find(p => p.id === id);

/* ---------- kits presenteáveis (documento de produtos) ---------- */
const KITS = [
  { id: 'caixa-estampada-g', name: 'Caixa Estampada · 3 itens', img: { d: PH.caixaSuave }, alt: { d: PH.caixaViva },
    items: ['Difusor', 'Sabonete', 'Vela'], text: 'Difusor de varetas, sabonete líquido e vela perfumada, na fragrância que você escolher. Estampas escolhidas pelas nossas clientes.' },
  { id: 'caixa-estampada-p', name: 'Caixa Estampada · 2 itens', img: { d: PH.giftKit }, alt: { d: PH.caixaViva },
    items: ['Sabonete', 'Spray'], text: 'Sabonete líquido e home spray, com nichos sob medida para cada produto.' },
  { id: 'caixa-livro-m', name: 'Caixa Livro M · linha completa', img: { d: PH.caixaLivro }, alt: { d: PH.kitWhite },
    items: ['Difusor', 'Spray', 'Agua', 'Sabonete', 'Vela'], text: 'Caixa de tecido com flores, laço de cetim e a frase “a emoção ganha sentido quando o olfato guarda os momentos mágicos da vida”. Depois, vira decoração.' }
];
const STAMPS = { suave: 'Estampa suave · tons delicados', viva: 'Estampa viva · cores vibrantes' };

/* ---------- estado ---------- */
let cart = store.get('cart2', {});      // { key: {id?, kit?, line?, stamp?, qty, every?} }
let wish = new Set(store.get('wish2', []));
const saveCart = () => { store.set('cart2', cart); renderCart(); };
const saveWish = () => { store.set('wish2', [...wish]); $('#wishCount').textContent = wish.size; $('#wishCount').classList.toggle('on', wish.size > 0); };

/* =========================================================
   ROTEADOR
   ========================================================= */
const view = $('#view');
let basePath = null, fromPop = false, keepScroll = false, returnDepth = null, hashDepth = 0;
const scrollMemo = {};

function go(hash, { replace = false, keep = false } = {}) {
  keepScroll = keep;
  if (!hash.startsWith('#')) hash = '#' + hash;
  if (hash === location.hash && !replace) { route(); return; }
  const d = (history.state?.d || 0);
  scrollMemo[basePath] = scrollY;
  if (hash.startsWith('#/checkout') && !replace) returnDepth = document.body.dataset.layer ? Math.max(0, d - 1) : d;
  try {
    if (replace) history.replaceState({ d }, '', hash);
    else history.pushState({ d: d + 1 }, '', hash);
  } catch {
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
window.addEventListener('hashchange', () => route());

const OVERLAYS = [
  [/^\/sacola$/, () => openLayer('cart')],
  [/^\/busca$/, () => openLayer('search')],
  [/^\/menu$/, () => openLayer('menu')],
  [/^\/avise\/(.+)$/, id => openLayer('wait', id)]
];
const PAGES = [
  [/^\/$/, renderHome],
  [/^\/(loja|casa)$/, (_, q) => renderShop(q)],
  [/^\/(fragrancias|aromas)$/, () => renderLines()],
  [/^\/(?:fragrancia|aroma)\/([\w-]+)$/, renderLine],
  [/^\/produto\/([\w-]+)$/, renderProduct],
  [/^\/box-flower$/, renderBoxFlower],
  [/^\/presentes$/, renderGifts],
  [/^\/lembrancinhas$/, renderFavors],
  [/^\/(nossa-historia|atelie)$/, (_, q) => renderStory(q)],
  [/^\/quiz$/, renderQuiz],
  [/^\/(assinatura|circulo)$/, () => renderSubscription()],
  [/^\/diario$/, renderJournal],
  [/^\/diario\/([\w-]+)$/, renderPost],
  [/^\/favoritos$/, renderWish],
  [/^\/conta$/, renderAccount],
  [/^\/checkout$/, renderCheckout],
  [/^\/pedido\/([\w-]+)$/, renderOrder],
  [/^\/info\/([\w-]+)$/, renderInfo],
  [/^\/notas$/, renderNotes]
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
  stopTimers();
  let hit = false;
  for (const [re, fn] of PAGES) {
    const m = path.match(re);
    if (m) { fn(...m.slice(1), query); hit = true; break; }
  }
  if (!hit) renderNotFound();
  const y = fromPop && scrollMemo[full] != null ? scrollMemo[full] : 0;
  if (prev !== null && !keepScroll) requestAnimationFrame(() => {
    const target = query.s && document.getElementById(query.s);
    if (target && !fromPop) target.scrollIntoView({ behavior: 'instant' });
    else scrollTo({ top: y, behavior: 'instant' });
  });
  observe();
}
document.addEventListener('click', e => {
  const r = e.target.closest('a[data-replace]');
  if (r) { e.preventDefault(); go(r.getAttribute('href'), { replace: true, keep: true }); return; }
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
  if (add) { e.preventDefault(); const p = find(add.dataset.add); if (p && p.price != null && !p.sold && !p.soon) { flyToBag(add); addToCart(p.id, 1, { silent: true }); toast(`${p.name} foi para o carrinho ✦`); } else addToCart(add.dataset.add); return; }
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
const flower = (cls = '') => `<svg class="flower ${cls}" viewBox="0 0 100 100" aria-hidden="true">${Array.from({ length: 12 }, (_, i) =>
  `<path d="M50 50 C43 36 43 17 50 5 C57 17 57 36 50 50Z" transform="rotate(${i * 30} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="9"/><circle cx="50" cy="50" r="4"/></svg>`;
const priceHtml = p => p.price == null ? '<b class="pr">Preço a confirmar</b>'
  : `<b class="pr">${brl(p.price)}</b>${p.sub ? `<small class="pr-sub">${brl(p.price * (1 - SUB_OFF))} para assinantes</small>` : ''}`;
const productHref = p => p.href || `#/produto/${p.id}`;

function card(p, i = 0) {
  const l = LINE[p.line];
  const im = p.studio
    ? `<img class="pi" src="${pic(p.img, 600, 700)}" alt="${esc(p.name)}" loading="lazy">`
    : `<img class="pi cover" src="${pic(p.img, 700)}" alt="${esc(p.name)}" loading="lazy">`;
  const badge = p.sold ? '<span class="badge">Esgotado</span>' : p.badge ? `<span class="badge">✦ ${esc(p.badge)}</span>` : '';
  const desc = p.short || (l ? l.notes : '');
  let cta;
  if (p.sold || p.soon) cta = `<button class="btn full sm" data-wait="${p.id}">Avise-me quando chegar</button>`;
  else if (p.href) cta = `<a class="btn full sm" href="${p.href}">Montar a minha</a>`;
  else if (p.price == null) cta = `<a class="btn full sm" href="${wa(`Olá! Tenho interesse em: ${p.name} (${p.size}).`)}" target="_blank" rel="noopener">Encomendar pelo WhatsApp</a>`;
  else cta = `<button class="btn full sm" data-add="${p.id}">Adicionar ao carrinho</button>`;
  return `
  <article class="card rv${p.sold ? ' soldout' : ''}" style="transition-delay:${Math.min(i, 8) * 45}ms">
    <div class="card-media">
      <a class="card-hit" href="${productHref(p)}" aria-label="${esc(p.name)}"></a>
      ${badge}
      <button class="wish${wish.has(p.id) ? ' on' : ''}" data-wish="${p.id}" aria-label="Favoritar">${heartSvg}</button>
      ${im}
      <img class="li" src="${pic(p.life, 700, 860)}" alt="" loading="lazy">
    </div>
    <a class="card-info" href="${productHref(p)}">
      <h3>${esc(p.name)}</h3>
      <p class="desc">${esc(desc)}</p>
      <span class="vol">${esc(p.size)}</span>
      <div class="prices">${priceHtml(p)}</div>
    </a>
    ${cta}
  </article>`;
}
const DIFFS = [
  ['30%', 'de concentração de essência', 'O mercado trabalha com cerca de 18%'],
  ['FR', 'Essências importadas da França', 'De altíssima qualidade'],
  ['MC', 'Fragrâncias 100% autorais', 'Criadas pela perfumista Maria Clara'],
  ['✿', 'Artesanal e natural', 'Maceração que garante intensidade e permanência']
];
const diffs = () => `<div class="diffs">${DIFFS.map(([k, t, s], i) => `<div class="diff rv d${i}"><span class="dk"${k === '30%' ? ' data-count="30"' : ''}>${k}</span><div><b>${t}</b><small>${s}</small></div></div>`).join('')}</div>`;

function setPage(html, title) {
  view.innerHTML = html;
  view.classList.toggle('wm-page', basePath !== '/' && basePath !== null);
  document.title = (title || view.querySelector('h1')?.textContent.trim() || 'Maria Clara Aromas') + ' — Maria Clara Aromas';
}
let timers = [];
const every = (fn, ms) => timers.push(setInterval(fn, ms));
function stopTimers() { timers.forEach(clearInterval); timers = []; }

/* =========================================================
   INÍCIO
   ========================================================= */
const GIR_DIF = { w: 'ff415c_e212ae75d40c4a56bf1ab7979d3e4a47~mv2.png' };
const SLIDES = [
  { eyebrow: 'Linha Girassóis · a mais vendida', title: 'Perfumar a vida é <em>cultivar</em> emoções',
    text: 'Fundo amadeirado com vanilla e um toque floral suave: luminosidade e acolhimento para cada canto da casa.',
    cta: ['Conhecer a linha', '#/fragrancia/girassois'], main: { d: PH.girPremium }, a: { d: PH.girFlat }, b: GIR_DIF, bStudio: true,
    tag: ['Difusor de Aromas Girassóis', 'R$ 139,90', '#/produto/difusor-girassois'] },
  { eyebrow: 'Box Flower · exclusiva', title: 'Flores que <em>não passam</em>',
    text: 'Flores de tecido com toque real, numa caixa elegante, com mini home spray para perfumá-las. Personalize tamanho, cores e fragrância.',
    cta: ['Montar minha Box Flower', '#/box-flower'], main: { d: PH.boxNavy }, a: { d: PH.domes }, b: { d: PH.boxRed2 },
    tag: ['Box Flower', 'P, M e G · personalizável', '#/box-flower'] },
  { eyebrow: 'Presenteie com Maria Clara', title: 'Presentes que <em>guardam</em> memórias',
    text: 'Caixas com flores, laço de cetim e a fragrância que você escolher. Embalagem presente e cartão com a sua mensagem.',
    cta: ['Ver kits presenteáveis', '#/presentes'], main: { d: PH.caixaSuave }, a: { d: PH.minis }, b: { d: PH.kitWhite },
    tag: ['Kits presenteáveis', 'Caixa estampada ou caixa livro', '#/presentes'] }
];
const TESTIMONIALS = [
  ['Um verdadeiro refúgio para os sentidos. Cada aroma parece contar uma história e transformar o ambiente.', 'Nome da cliente'],
  ['Senti carinho em cada detalhe, desde o perfume no ar até o cuidado no atendimento.', 'Nome da cliente'],
  ['Os aromas despertam memórias boas e o ambiente transmite paz. Dá vontade de levar um pedaço desse aconchego pra casa.', 'Nome da cliente']
];
const POSTS = [
  { slug: 'cuidados-com-o-difusor', t: 'Seis cuidados com o seu difusor de varetas', cat: 'Decoração olfativa', img: { d: PH.shelf },
    body: `<p>Para aproveitar ao máximo a fragrância do seu difusor e garantir que ele perfume o ambiente com suavidade e elegância, alguns cuidados simples fazem toda a diferença.</p>
      <h2>Posicionamento é tudo</h2><p>Coloque o difusor abaixo da linha do nariz: é a altura ideal para o perfume ser percebido. Evite prateleiras muito altas.</p>
      <h2>Corrente de ar: melhor evitar</h2><p>Janelas, portas e ventiladores aceleram a evaporação do perfume.</p>
      <h2>Gire as varetas uma vez por semana</h2><p>Isso reativa a difusão do aroma. Mas evite girar com muita frequência para não gastar o líquido rapidamente.</p>
      <h2>Troque as varetas a cada novo refil</h2><p>As varetas absorvem o aroma com o tempo e podem comprometer a pureza da nova fragrância.</p>
      <h2>Espaçamento faz diferença</h2><p>Deixe as varetas espalhadas, não agrupadas: o ar circula melhor entre elas.</p>
      <h2>Evite exposição ao sol</h2><p>A luz direta altera a cor e acelera a evaporação.</p>` },
  { slug: 'agua-perfumada-ou-home-spray', t: 'Água perfumada ou home spray? Os dois.', cat: 'Curiosidades', img: { d: PH.peach1 },
    body: `<p>Eles são complementares: um não substitui o outro.</p>
      <h2>Água perfumada</h2><p>É específica para tecidos: colchas, roupas, toalhas, tapetes, cortinas e estofados. Tem uma fragrância suave e acolhedora e não mancha.</p>
      <h2>Home spray</h2><p>É a forma instantânea de renovar qualquer espaço. Tem maior concentração de fragrância e deve ser aplicado nos cantinhos da casa, de cima para baixo.</p>
      <p>Juntos, o home spray intensifica o aroma da água perfumada em todos os lugares da casa.</p>` },
  { slug: 'a-historia-da-box-flower', t: 'A Box Flower e o desejo de eternizar um presente', cat: 'Bastidores', img: { d: PH.portraitBox },
    body: `<p>A Box Flower faz parte da história da Maria Clara Aromas desde o início. Nasceu do nosso olhar atento às referências francesas, onde decoração, perfume e experiência caminham juntos.</p>
      <p>A ideia surgiu de um sentimento simples e verdadeiro: o de ganhar flores. Flores encantam, emocionam e transformam o ambiente, mas passam. Criamos flores de tecido com toque real, que não murcham e continuam presentes no espaço, decorando e perfumando ao mesmo tempo.</p>
      <p>As flores recebem o perfume por meio do mini home spray, que espalha o aroma de forma elegante e contínua. Mais do que um produto, a Box Flower é a forma como enxergamos o presente: algo que marca, permanece e transforma.</p>` }
];

function renderHome() {
  const fav = MAIN_LINES.concat(LINES.filter(l => l.slug === 'paixao-em-chamas' || l.slug === 'raizes'));
  const gir = CATALOG.filter(p => p.line === 'girassois' && !p.sold && p.price != null).slice(0, 4);
  const best = CATALOG.filter(p => p.badge === 'Mais vendido').concat(CATALOG.filter(p => p.id === 'difusor-lavanda' || p.id === 'agua-cheiro-de-maria'));
  setPage(`
  <section class="hero2" id="hero">
    <div class="sunglow" aria-hidden="true"></div>
    <img class="hwm hwm-wc" src="assets/img/girassol-aquarela.webp" alt="" aria-hidden="true">
    <div class="pollen" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:${-(i * 1.7) % 12}s;animation-duration:${10 + (i % 5) * 2}s"></i>`).join('')}</div>
    <div class="wrap hero2-grid">
      <div class="h-txt">
        ${SLIDES.map((s, i) => `<div class="h-slide${i === 0 ? ' on' : ''}" data-hs="${i}">
          <span class="eyebrow">${s.eyebrow}</span>
          <h1 class="h-ttl">${s.title}</h1>
          <p>${s.text}</p>
          <div class="btns"><a class="btn fill" href="${s.cta[1]}">${s.cta[0]}</a><a class="btn" href="#/quiz">Descubra seu perfume</a></div>
        </div>`).join('')}
        <div class="h-ctrl"><div class="dots">${SLIDES.map((_, i) => `<button class="${i === 0 ? 'on' : ''}" data-slide="${i}" aria-label="Destaque ${i + 1}"></button>`).join('')}</div>
          <button data-step="-1" aria-label="Anterior">←</button><button data-step="1" aria-label="Próximo">→</button></div>
      </div>
      <div class="h-stage">
        ${SLIDES.map((s, i) => `<div class="h-set${i === 0 ? ' on' : ''}" data-hs="${i}">
          <a class="arch h-main" href="${s.tag[2]}"><img src="${pic(s.main, 900)}" alt="" ${i ? 'loading="lazy"' : ''}></a>
          <div class="arch h-a"><img src="${pic(s.a, 600)}" alt="" ${i ? 'loading="lazy"' : ''}></div>
          <div class="arch h-b${s.bStudio ? ' studio' : ''}"><img src="${pic(s.b, 600, 750)}" alt="" ${i ? 'loading="lazy"' : ''}></div>
          <a class="h-tag" href="${s.tag[2]}"><small>✦ Em destaque</small><b>${s.tag[0]}</b><span>${s.tag[1]}</span></a>
        </div>`).join('')}
      </div>
    </div>
    <div class="h-pattern" aria-hidden="true"></div>
  </section>

  <section class="wrap">${diffs()}</section>

  <section class="sec wm wm-ar">
    <div class="wrap">
      <div class="sec-head center"><span class="eyebrow">Aromas que transformam ambientes</span><span class="spark">✦</span>
        <h2 class="ttl">${T('*Escolha sua fragrância *favorita')}</h2></div>
      <div class="rail-wrap">
        <button class="rail-btn prev" data-rail="-1" aria-label="Anterior">←</button>
        <div class="rail" id="favRail">${fav.map((l, i) => `<a class="arch-card rv d${i % 4}" href="#/fragrancia/${l.slug}">
          <div class="arch"><img src="${pic(l.img, 600, 800)}" alt="" loading="lazy"><span class="initial">${l.n[0]}</span>${l.launch ? '<span class="arch-tag">Lançamento</span>' : ''}</div>
          <h3>${l.n}</h3><small>${l.fam}</small></a>`).join('')}</div>
        <button class="rail-btn next" data-rail="1" aria-label="Próximo">→</button>
      </div>
      <div class="center" style="margin-top:34px"><a class="btn" href="#/quiz">Não sabe qual escolher? Descubra seu perfume</a></div>
    </div>
  </section>

  <section class="sec spot">
    <div class="wrap spot-grid">
      <div class="spot-img"><img src="${pic({ d: PH.girPremium }, 1400)}" alt="Linha Girassóis Premium" loading="lazy">
        <div class="spot-cap"><span class="eyebrow light">✦ Linha Girassóis</span><p>A linha mais vendida capta a essência do sol e da felicidade</p></div></div>
      <div class="spot-side">
        ${flower('fl-corner')}
        <span class="eyebrow">Linha Girassóis</span>
        <p class="lead-serif">Leveza em cada fragrância, <em>inspiração</em> em cada pétala.</p>
        <p>${LINE.girassois.short}</p>
        <a class="btn" href="#/fragrancia/girassois">Experimente sentir</a>
        <div class="mini-grid">${gir.slice(0, 2).map(card).join('')}</div>
      </div>
    </div>
  </section>

  <section class="sec blush">
    <div class="wrap">
      <div class="sec-head center"><span class="spark">✦</span><h2 class="ttl">${T('*Nossos *queridinhos')}</h2>
        <div class="seg" role="tablist"><button class="on" data-q="box">Box Flower</button><button data-q="kit">Kit Experiências Sensoriais</button><button data-q="cup">Cúpula de Flores</button></div></div>
      <div class="queri" id="queri"></div>
    </div>
  </section>

  <section class="sec">
    <div class="wrap">
      <div class="sec-head center"><span class="eyebrow">Presenteie com Maria Clara Aromas</span><span class="spark">✦</span>
        <h2 class="ttl">${T('*Qual emoção você quer *entregar?')}</h2>
        <p>Toque em uma frase e descubra o presente que combina com esse momento.</p></div>
      <div class="reactions" id="reactions"></div>
      <div class="react-res" id="reactRes"></div>
      <div class="center" style="margin-top:30px"><a class="btn fill" href="#/presentes">Ver todos os kits presenteáveis</a></div>
    </div>
  </section>

  <section class="sec cream wm wm-rl">
    <div class="wrap">
      <div class="sec-head"><div><span class="eyebrow">Mais vendidos</span><h2 class="ttl">${T('*Os aromas mais *amados')}</h2></div><a class="link-u" href="#/loja?s=mais">Ver todos</a></div>
      <div class="grid">${best.slice(0, 4).map(card).join('')}</div>
    </div>
  </section>

  <section class="quiz-band">
    <img src="${pic({ d: PH.candleSun }, 1600)}" alt="" loading="lazy">
    <div class="wrap quiz-band-in">
      <span class="eyebrow light">Quiz sensorial</span>
      <h2 class="ttl light">${T('*Qual aroma conta a sua *história?')}</h2>
      <p>Cinco perguntas sobre a sua casa e as suas memórias. No final, uma fragrância sugerida e algo que ela revela sobre você.</p>
      <a class="btn light" href="#/quiz">Começar o quiz</a>
    </div>
  </section>

  <section class="sec story-home blush" id="historia">
    <div class="wrap story-grid">
      <div class="story-photo">
        <img src="${pic({ d: PH.smelling }, 1000)}" alt="Fragrância sendo sentida entre as flores" loading="lazy">
        <a class="badge-round" href="#/nossa-historia" aria-label="Conheça nossa história"><svg viewBox="0 0 120 120"><defs><path id="circ" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0"/></defs><text><textPath href="#circ">CONHEÇA · NOSSA · HISTÓRIA ·</textPath></text></svg><span>▶</span></a>
        <span class="script-over">Nossa<br>história</span>
      </div>
      <div class="story-txt">
        <h2 class="story-ttl">Criamos aromas para transformar momentos simples em <em>memórias</em> inesquecíveis.</h2>
        <p>Maria Clara cresceu rodeada de perfumes que nasciam da terra, das flores e das mãos cuidadosas de sua mãe. No jardim, as rosas eram as protagonistas. De lá veio a lição que guia a marca até hoje:</p>
        <blockquote>“A rosa nasce entre espinhos. É a natureza nos ensinando que a beleza também nasce das dificuldades.”</blockquote>
        <a class="btn" href="#/nossa-historia">Conheça nossa história</a>
      </div>
    </div>
    <div class="wrap arte" id="arte">
      <div class="arte-tile salmon"><span>Fragrância feita<br>por especialista</span></div>
      <div class="arte-tile photo"><img src="${pic({ d: PH.blackKit }, 800)}" alt="" loading="lazy"></div>
      <div class="arte-tile brown"><span>Notas francesas<br>na composição</span></div>
      <div class="arte-tile photo"><img src="${pic({ d: PH.lavLine }, 800)}" alt="" loading="lazy"></div>
      <div class="arte-tile green"><span>Maceração artesanal<br>aroma intenso e duradouro</span></div>
      <div class="arte-tile photo gold"><img src="${pic({ d: PH.girPremium }, 800)}" alt="" loading="lazy"><span>Concentração<br>de essência: 30%</span></div>
    </div>
  </section>

  <section class="sec green-sec">
    <div class="wrap">
      <div class="sec-head center"><h2 class="ttl light">${T('*Depoimentos que inspiram e *encantam')}</h2>
        <p class="light-p"><span class="concept light">exemplo de layout · trocar pelos depoimentos reais das clientes</span></p></div>
      <div class="testis-track"><div class="testis marquee">${[...TESTIMONIALS, ...TESTIMONIALS].map(([t, n], i) => `<figure class="testi in"${i >= TESTIMONIALS.length ? ' aria-hidden="true"' : ''}><blockquote>${t}</blockquote><figcaption><span class="av">${n[0]}</span>${n}<span class="stars">★ 5.0</span></figcaption></figure>`).join('')}</div></div>
    </div>
  </section>

  <section class="sec wm wm-ar">
    <div class="wrap">
      <div class="sec-head"><div><span class="eyebrow">Diário Maria Clara</span><h2 class="ttl">${T('*Histórias, cuidados e *curiosidades')}</h2></div><a class="link-u" href="#/diario">Ler o diário</a></div>
      <div class="posts">${POSTS.map((p, i) => postCard(p, i)).join('')}</div>
    </div>
  </section>

  <section class="sec insta-sec">
    <div class="wrap">
      <div class="sec-head center"><span class="eyebrow">@mariaclaraaromas</span><h2 class="ttl">${T('*Momentos *perfumados')}</h2></div>
      <div class="insta">${[PH.eggChair, PH.candleSun, PH.atelier, PH.family, PH.domes, PH.boxPool].map(id => `<a href="${INSTAGRAM}" target="_blank" rel="noopener" aria-label="Ver no Instagram"><img src="${DR(id, 500)}" alt="" loading="lazy"></a>`).join('')}</div>
      <p class="center count" style="margin-top:14px">Prévia: o feed integrado do Instagram entra no lugar destas fotos.</p>
    </div>
  </section>`, 'Maria Clara Aromas');
  document.title = 'Maria Clara Aromas — Experiências sensoriais que conectam emoção e memória';

  // banner
  let cur = 0; const dots = $$('[data-slide]');
  const show = i => { cur = (i + SLIDES.length) % SLIDES.length; $$('[data-hs]').forEach(el => el.classList.toggle('on', +el.dataset.hs === cur)); dots.forEach((d, k) => d.classList.toggle('on', k === cur)); };
  dots.forEach(d => d.onclick = () => show(+d.dataset.slide));
  $$('.h-ctrl [data-step]').forEach(b => b.onclick = () => show(cur + +b.dataset.step));
  if (!reduce) {
    const hero = $('#hero'); let paused = false, t0 = performance.now();
    hero.addEventListener('pointerenter', () => { paused = true; hero.classList.add('paused'); });
    hero.addEventListener('pointerleave', () => { paused = false; hero.classList.remove('paused'); t0 = performance.now() - (+hero.dataset.prog || 0) * 7000; });
    const origShow = show;
    dots.forEach(d => d.addEventListener('click', () => { t0 = performance.now(); }));
    $$('.h-ctrl [data-step]').forEach(b => b.addEventListener('click', () => { t0 = performance.now(); }));
    const loop = now => {
      if (!document.body.contains(hero)) return;
      if (!paused) {
        const k = Math.min(1, (now - t0) / 7000);
        hero.dataset.prog = k; hero.style.setProperty('--prog', k);
        if (k >= 1) { origShow(cur + 1); t0 = now; }
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  if (!reduce) every(() => show(cur + 1), 6500);
  // carrossel das fragrâncias
  $$('[data-rail]').forEach(b => b.onclick = () => { const r = $('#favRail'); r.scrollBy({ left: +b.dataset.rail * r.clientWidth * .8, behavior: 'smooth' }); });
  // queridinhos
  const Q = {
    box: { p: find('box-flower'), img: PH.boxPool, cards: [find('box-flower'), find('kit-experiencias')],
      txt: 'Flores de tecido com toque real, acomodadas em uma caixa elegante, que decoram e perfumam o ambiente. Acompanha mini home spray. Três tamanhos, várias cores de caixa e de flores, e você pode personalizar.' },
    kit: { p: find('kit-experiencias'), img: PH.minis, cards: [find('kit-experiencias'), find('cupula-de-flores')], txt: find('kit-experiencias').short + ' Cada frasco oferece 200 borrifadas.' },
    cup: { p: find('cupula-de-flores'), img: PH.domes, cards: [find('cupula-de-flores'), find('box-flower')], txt: find('cupula-de-flores').short }
  };
  const drawQ = k => {
    const q = Q[k];
    swapAnim($('#queri'));
    $('#queri').innerHTML = `<div class="queri-side"><p class="lead-serif">${esc(q.p.name)}</p><p>${esc(q.txt)}</p>
      <div class="mini-grid">${q.cards.map(card).join('')}</div>
      <p class="lead-serif small">Momentos especiais merecem aromas que marcam. <em>Memórias inesquecíveis.</em></p></div>
      <div class="queri-img"><img src="${DR(q.img, 1200)}" alt="" loading="lazy"></div>`;
    observe();
  };
  $$('[data-q]').forEach(b => b.onclick = () => { $$('[data-q]').forEach(x => x.classList.toggle('on', x === b)); drawQ(b.dataset.q); });
  drawQ('box');
  // presente por reação (inspirado na Parafinesse)
  const R = [
    ['“Own, não precisava”', 'Para a mãe', ['box-flower', 'cupula-de-flores'], 'Flores que não murcham, para quem cuidou de tudo.'],
    ['“Você lembrou de mim”', 'Para a amiga', ['kit-experiencias', 'spray-girassois'], 'Um convite para ela descobrir o próprio aroma.'],
    ['“Sim!”', 'Para o amor', ['paixao-vela', 'box-flower'], 'Box Flowers já foram cenário de muitos pedidos de namoro e casamento.'],
    ['“Agora sim é um lar”', 'Para a casa nova', ['difusor-girassois', 'agua-cheiro-de-maria'], 'O primeiro cheiro de uma casa que vira lar.'],
    ['“Que cuidado”', 'Para a equipe', ['kit-experiencias'], 'Lembrancinhas corporativas com a assinatura da sua empresa.', '#/lembrancinhas']
  ];
  $('#reactions').innerHTML = R.map((r, i) => `<button class="react${i === 0 ? ' on' : ''}" data-r="${i}"><b>${r[0]}</b><small>${r[1]}</small></button>`).join('');
  const drawR = i => {
    const r = R[i];
    swapAnim($('#reactRes'));
    $('#reactRes').innerHTML = `<p class="lead-serif small center">${r[3]}</p><div class="grid ${r[2].length < 3 ? 'two' : ''}">${r[2].map(find).filter(Boolean).map(card).join('')}</div>
      ${r[4] ? `<div class="center" style="margin-top:16px"><a class="btn" href="${r[4]}">Conhecer as lembrancinhas</a></div>` : ''}`;
    observe();
  };
  $$('[data-r]').forEach(b => b.onclick = () => { $$('[data-r]').forEach(x => x.classList.toggle('on', x === b)); drawR(+b.dataset.r); });
  drawR(0);
}
const postCard = (p, i) => `<a class="post rv d${i}" href="#/diario/${p.slug}"><div class="post-img"><img src="${pic(p.img, 800)}" alt="" loading="lazy"></div><span class="eyebrow">${p.cat}</span><h3>${p.t}</h3><span class="link-u">Ler</span></a>`;

function renderNotFound() {
  setPage(`${backbar([['Página não encontrada']])}
    <div class="wrap thanks"><div class="seal">?</div><h1 class="ttl">Esta página não existe</h1><p>Talvez o endereço tenha mudado.</p>
    <div class="btns"><a class="btn fill" href="#/">Ir para o início</a></div></div>`);
}

/* =========================================================
   LOJA (categoria, fragrância e finalidade)
   ========================================================= */
function renderShop(q = {}) {
  const c = q.c || 'all', f = q.f || 'all', u = q.u || 'all', s = q.s || 'rel';
  const pool = c === 'Especiais' ? SPECIAL : CATALOG;
  let list = pool.filter(p => (c === 'all' || c === 'Especiais' || p.type === c) && (f === 'all' || p.line === f) && (u === 'all' || (p.tags || []).includes(u)));
  if (s === 'asc') list.sort((x, y) => (x.price ?? 1e9) - (y.price ?? 1e9));
  else if (s === 'desc') list.sort((x, y) => (y.price ?? -1) - (x.price ?? -1));
  else if (s === 'mais') list.sort((x, y) => x.best - y.best || x.order - y.order);
  else list.sort((x, y) => (x.sold - y.sold) || ((x.price == null) - (y.price == null)) || x.order - y.order);
  const link = (k, v) => '#/loja?' + new URLSearchParams({ c, f, u, s, [k]: v }).toString();
  const sel = (id, label, k, cur, opts) => `<label class="flt"><span>${label}</span><select class="select" data-k="${k}" id="${id}">${opts.map(([v, t]) => `<option value="${v}"${cur === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
  const title = c !== 'all' && TYPES[c] ? TYPES[c].plural : c === 'Especiais' ? 'Box Flower, kits e cúpulas' : s === 'mais' ? 'Mais vendidos' : 'Todos os produtos';
  setPage(`${backbar([['Loja', '#/loja'], ...(title !== 'Todos os produtos' ? [[title]] : [])])}
    <section class="wrap page-hero">
      <span class="eyebrow">Perfumaria para casa</span>
      <h1 class="ttl">${T('*' + title)}</h1>
      <p>Fragrâncias autorais em difusores, home sprays, águas perfumadas, velas e sabonetes, com 30% de concentração de essência.</p>
    </section>
    <section class="wrap page-sec">
      <div class="chips cat-chips">${[['all', 'Tudo'], ...Object.entries(TYPES).map(([k, v]) => [k, v.plural]), ['Especiais', 'Box Flower, kits e cúpulas']].map(([k, v]) => `<a class="chip${c === k ? ' on' : ''}" href="${link('c', k)}" data-replace>${v}</a>`).join('')}</div>
      <div class="filters">
        ${sel('fF', 'Fragrância', 'f', f, [['all', 'Todas'], ...LINES.map(l => [l.slug, l.n])])}
        ${sel('fU', 'Finalidade', 'u', u, [['all', 'Todos os ambientes'], ...Object.entries(PURPOSES)])}
        ${sel('fS', 'Ordenar', 's', s, [['rel', 'Em destaque'], ['mais', 'Mais vendidos'], ['asc', 'Menor preço'], ['desc', 'Maior preço']])}
        <span class="count">${list.length} ${list.length === 1 ? 'produto' : 'produtos'}</span>
      </div>
      ${list.length ? `<div class="grid">${list.map(card).join('')}</div>` : `<div class="empty"><p>Nenhum produto com esses filtros.</p><a class="btn" href="#/loja" data-replace>Limpar filtros</a></div>`}
    </section>`, title);
  $$('.filters select').forEach(el => el.onchange = () => go(link(el.dataset.k, el.value), { replace: true, keep: true }));
}

/* =========================================================
   FRAGRÂNCIAS
   ========================================================= */
function renderLines() {
  setPage(`${backbar([['Fragrâncias']])}
    <section class="wrap page-hero center">
      <span class="eyebrow">Aromas que transformam ambientes</span>
      <h1 class="ttl">${T('*Nossas *fragrâncias')}</h1>
      <p>Cada fragrância é autoral, criada pela perfumista Maria Clara. Escolha pelo que você quer sentir.</p>
    </section>
    <section class="wrap page-sec"><div class="lines-grid">
      ${LINES.map((l, i) => `<a class="arch-card big rv d${i % 3}" href="#/fragrancia/${l.slug}">
        <div class="arch"><img src="${pic(l.img, 700, 900)}" alt="" loading="lazy"><span class="initial">${l.n[0]}</span>${l.launch || l.soon ? `<span class="arch-tag">${l.tag}</span>` : ''}</div>
        <h3>${l.n}</h3><small>${l.fam}</small><p>${l.short}</p></a>`).join('')}
    </div></section>`);
}
function renderLine(slug) {
  const l = LINE[slug]; if (!l) return renderNotFound();
  const list = CATALOG.filter(p => p.line === slug).sort((x, y) => x.sold - y.sold || x.order - y.order);
  setPage(`${backbar([['Fragrâncias', '#/fragrancias'], [l.n]])}
    <section class="line-hero">
      <div class="wrap line-hero-grid">
        <div class="arch tall"><img src="${pic(l.img, 900, 1200)}" alt="${esc(l.n)}"><span class="initial">${l.n[0]}</span></div>
        <div>
          <span class="eyebrow">${l.fam} · ${l.tag}</span>
          <h1 class="ttl">${T('*' + l.n.split(' ').join(' '))}</h1>
          <p class="lead-serif">${l.short}</p>
          <p>${l.long}</p>
          <div class="sense"><div><h4>Sensações</h4><ul>${l.sens.map(s => `<li>${s}</li>`).join('')}</ul></div>
            <div><h4>Onde usar</h4><ul>${l.where.map(s => `<li>${s}</li>`).join('')}</ul></div></div>
          <p class="notes-line"><b>Notas olfativas</b> ${l.notes}</p>
          ${l.soon ? `<button class="btn fill" data-wait="xodozinho-agua">Avise-me do lançamento</button>` : ''}
        </div>
      </div>
    </section>
    <section class="wrap sec">
      <div class="sec-head"><h2 class="ttl">${T('*A *linha ' + l.n)}</h2><p>${list.length} ${list.length === 1 ? 'produto' : 'formatos para levar o mesmo perfume a cada cômodo'}.</p></div>
      <div class="grid">${list.map(card).join('')}</div>
      <div class="sec-head" style="margin:80px 0 20px"><h2 class="ttl small">${T('*Outras *fragrâncias')}</h2></div>
      <div class="chips">${LINES.filter(x => x.slug !== slug).map(x => `<a class="chip" href="#/fragrancia/${x.slug}">${x.n}</a>`).join('')}</div>
    </section>`, l.n);
}

/* =========================================================
   PRODUTO
   ========================================================= */
let pdp = { qty: 1, mode: 'once', every: 60 };
function renderProduct(id) {
  const p = find(id); if (!p) return renderNotFound();
  if (p.href) { go(p.href, { replace: true }); return; }
  pdp = { qty: 1, mode: 'once', every: 60 };
  const l = LINE[p.line], t = TYPES[p.type];
  const shots = [p.img, p.life, l ? l.img : p.life].filter((v, i, a) => a.findIndex(x => JSON.stringify(x) === JSON.stringify(v)) === i);
  const imgTag = (im, w, h) => `<img class="${im === p.img && p.studio ? 'studio' : ''}" src="${pic(im, w, h)}" alt="${esc(p.name)}">`;
  const together = l ? CATALOG.filter(x => x.line === p.line && x.id !== p.id && !x.sold && x.price != null && x.type !== p.type).slice(0, 2) : [];
  const related = l ? CATALOG.filter(x => x.line === p.line && x.id !== p.id).slice(0, 4) : CATALOG.filter(x => x.badge === 'Mais vendido');
  const crumbs = l ? [['Loja', '#/loja'], [t ? t.plural : p.type, `#/loja?c=${p.type}`], [p.name]] : [['Loja', '#/loja?c=Especiais'], [p.name]];
  const can = !p.sold && !p.soon && p.price != null;
  const buy = p.sold || p.soon
    ? `<button class="btn fill full" data-wait="${p.id}">Avise-me quando chegar</button>`
    : p.price == null
      ? `<a class="btn fill full" href="${wa(`Olá! Tenho interesse em: ${p.name} (${p.size}).`)}" target="_blank" rel="noopener">Encomendar pelo WhatsApp</a>
         <p class="count">Item sob encomenda ou com preço a confirmar. Respondemos pelo WhatsApp.</p>`
      : `${p.sub ? `<div class="buymode">
          <label class="opt"><input type="radio" name="mode" value="once" checked><span>Compra única</span><b>${brl(p.price)}</b></label>
          <label class="opt"><input type="radio" name="mode" value="sub"><span>Assinatura sensorial<small>receba a cada <select class="select mini" id="every"><option value="30">30</option><option value="60" selected>60</option><option value="90">90</option></select> dias · cancele quando quiser</small></span><b>${brl(p.price * (1 - SUB_OFF))}</b></label>
        </div>` : ''}
        <div class="buy"><div class="stepper"><button data-st="-1" aria-label="Menos">−</button><span id="pdpQty">1</span><button data-st="1" aria-label="Mais">+</button></div>
          <button class="btn fill" id="pdpAdd">Adicionar ao carrinho</button></div>
        <button class="btn full" id="pdpNow">Comprar agora</button>`;
  setPage(`${backbar(crumbs)}
    <section class="wrap pdp">
      <div class="gallery">
        <div class="thumbs">${shots.map((s, i) => `<button class="${i === 0 ? 'on' : ''}" data-shot="${i}" aria-label="Foto ${i + 1}">${imgTag(s, 160, 200)}</button>`).join('')}</div>
        <div class="stage" id="stage">${imgTag(shots[0], 1100, 1300)}</div>
      </div>
      <div class="pinfo">
        ${l ? `<a class="eyebrow" href="#/fragrancia/${l.slug}">Linha ${l.n} · ${l.fam} →</a>` : `<span class="eyebrow">${p.type}</span>`}
        <h1 class="p-name">${esc(p.name)}</h1>
        <div class="p-size">${esc(p.size)}</div>
        <div class="p-price">${p.price == null ? 'Preço a confirmar' : brl(p.price)}</div>
        ${p.price != null ? `<div class="p-inst">ou 3x de ${brl(p.price / 3)} sem juros</div>` : ''}
        <p class="p-mood">${esc(p.short || (l ? l.short : ''))}</p>
        ${l ? `<div class="pnotes"><div><small>Notas olfativas</small>${l.notes}</div><div><small>Sensações</small>${l.sens.slice(0, 4).join(' · ')}</div></div>` : ''}
        ${buy}
        <button class="wishline${wish.has(p.id) ? ' on' : ''}" data-wish="${p.id}">${heartSvg}<span>${wish.has(p.id) ? 'Na sua lista de desejos' : 'Guardar na lista de desejos'}</span></button>
        <div class="assure"><span>✦ 30% de concentração de essência</span><span>✦ Essências importadas da França</span><span>✦ Embalagem presente e cartão com a sua mensagem</span></div>
        ${together.length && can ? `<div class="together"><h4>Compre junto</h4>
          <div class="tg-row">${[p, ...together].map(x => `<a href="#/produto/${x.id}"><img src="${pic(x.img, 200, 240)}" alt=""><small>${esc(TYPES[x.type].label)}</small></a>`).join('<span>+</span>')}</div>
          <div class="tg-foot"><span>${brl([p, ...together].reduce((s, x) => s + x.price, 0))} <small>pelos ${together.length + 1} itens</small></span><button class="btn sm" id="tgAdd">Adicionar os ${together.length + 1}</button></div></div>` : ''}
        <details class="acc-d" open><summary>Descrição sensorial</summary><div>${t ? `<p>${t.desc}</p>` : ''}<p>${esc(p.long || (l ? l.long : ''))}</p>${l ? `<p><b>Onde usar:</b> ${l.where.join(', ')}.</p>` : ''}</div></details>
        ${t ? `<details class="acc-d"><summary>Modo de uso${p.type === 'Difusor' ? ' e cuidados' : ''}</summary><div><ul>${t.uso.map(u => `<li>${u}</li>`).join('')}</ul></div></details>` : ''}
        ${l ? `<details class="acc-d"><summary>A história da fragrância</summary><div><p>${l.long}</p></div></details>` : ''}
        <details class="acc-d"><summary>Entrega e trocas</summary><div><p>Enviamos para todo o Brasil a partir de Ituiutaba (MG), por Correios e Jadlog. O frete é calculado pelo CEP no carrinho. Trocas em até 7 dias após o recebimento.</p></div></details>
        <div class="video-slot"><span>▶</span><div><b>Vídeo do produto em uso</b><small>Espaço para um vídeo curto e suave do produto, como pede o briefing.</small></div></div>
      </div>
    </section>
    <section class="wrap sec reviews">
      <div class="sec-head"><div><span class="eyebrow">Avaliações</span><h2 class="ttl small">${T('*O que dizem *sobre este aroma')}</h2></div>
        <button class="btn" id="revBtn">Escrever avaliação</button></div>
      <div class="rev-empty"><span class="stars big">☆☆☆☆☆</span><p>Ainda não há avaliações publicadas para este produto.</p><small>No site final, as avaliações reais das clientes aparecem aqui, com foto e nota.</small></div>
    </section>
    <section class="wrap sec" style="padding-top:0">
      <div class="sec-head"><h2 class="ttl small">${T(l ? '*Complete *o ritual' : '*Você também *vai gostar')}</h2>${l ? `<a class="link-u" href="#/fragrancia/${l.slug}">Ver a linha ${l.n}</a>` : ''}</div>
      <div class="grid">${related.map(card).join('')}</div>
    </section>`, p.name);

  $$('[data-shot]').forEach(b => b.onclick = () => {
    $$('[data-shot]').forEach(x => x.classList.toggle('on', x === b));
    $('#stage').innerHTML = imgTag(shots[+b.dataset.shot], 1100, 1300);
  });
  $$('[data-st]').forEach(b => b.onclick = () => { pdp.qty = Math.max(1, Math.min(10, pdp.qty + +b.dataset.st)); $('#pdpQty').textContent = pdp.qty; });
  $$('input[name=mode]').forEach(r => r.onchange = () => { pdp.mode = r.value; });
  if ($('#every')) $('#every').onchange = e => { pdp.every = +e.target.value; $('input[name=mode][value=sub]').checked = true; pdp.mode = 'sub'; };
  if ($('#pdpAdd')) {
    const addNow = silent => addToCart(p.id, pdp.qty, { silent, every: pdp.mode === 'sub' ? pdp.every : 0 });
    $('#pdpAdd').onclick = () => addNow(false);
    $('#pdpNow').onclick = () => { addNow(true); go('#/checkout'); };
  }
  if ($('#tgAdd')) $('#tgAdd').onclick = () => { [p, ...together].forEach(x => addToCart(x.id, 1, { silent: true })); go('#/sacola'); };
  $('#revBtn').onclick = () => toast('Prévia: o formulário de avaliação entra com a plataforma da loja.');
}

/* =========================================================
   BOX FLOWER (personalização)
   ========================================================= */
const BF = { size: 'M', box: 'Preta', flowers: 'Vermelhas', line: 'cheiro-de-maria', msg: '' };
function renderBoxFlower() {
  const opt = (k, vals) => vals.map(v => `<button class="chip${BF[k] === v ? ' on' : ''}" data-bf="${k}" data-v="${v}">${v}</button>`).join('');
  setPage(`${backbar([['Box Flower']])}
    <section class="wrap bf">
      <div class="bf-gal"><img id="bfImg" src="${DR(PH.boxNavy, 1300)}" alt="Box Flower"><div class="bf-thumbs">${[PH.boxNavy, PH.portraitBox, PH.boxPool, PH.livingBox].map((id, i) => `<button data-bfi="${id}" class="${i === 0 ? 'on' : ''}"><img src="${DR(id, 240)}" alt=""></button>`).join('')}</div></div>
      <div class="bf-side">
        <span class="eyebrow">Exclusiva Maria Clara Aromas</span>
        <h1 class="ttl">${T('*Box *Flower')}</h1>
        <p class="lead-serif">Flores que não passam. Um presente que marca, permanece e transforma.</p>
        <p>Flores de tecido com toque real, acomodadas em uma caixa elegante, com a ornamentação exclusiva da Maria Clara Aromas. Acompanha um mini home spray para perfumar as flores. É o item que mais sai do nosso ateliê, e já foi cenário de muitos pedidos de namoro e casamento.</p>
        <div class="b-step"><h3><span>i.</span>Tamanho</h3><div class="chips">${opt('size', ['P', 'M', 'G'])}</div></div>
        <div class="b-step"><h3><span>ii.</span>Cor da caixa</h3><div class="chips">${opt('box', ['Preta', 'Azul-marinho', 'Nude', 'Rosa'])}</div></div>
        <div class="b-step"><h3><span>iii.</span>Cor das flores</h3><div class="chips">${opt('flowers', ['Vermelhas', 'Rosas', 'Champanhe', 'Brancas', 'Mix'])}</div></div>
        <div class="b-step"><h3><span>iv.</span>Fragrância do mini home spray</h3><div class="chips">${MAIN_LINES.map(l => `<button class="chip${BF.line === l.slug ? ' on' : ''}" data-bf="line" data-v="${l.slug}">${l.n}</button>`).join('')}</div></div>
        <div class="b-step"><h3><span>v.</span>Cartão</h3><textarea class="field" id="bfMsg" maxlength="220" placeholder="Escreva a sua mensagem. Ela vai escrita à mão."></textarea></div>
        <p class="count">Cores de caixa e flores ilustrativas: a combinação final é confirmada com o ateliê. Preço a confirmar por tamanho.</p>
        <a class="btn fill full" id="bfGo" target="_blank" rel="noopener" href="#">Encomendar minha Box Flower pelo WhatsApp</a>
      </div>
    </section>
    <section class="wrap sec"><div class="sec-head"><h2 class="ttl small">${T('*Combina *com')}</h2></div><div class="grid">${['cupula-de-flores', 'kit-experiencias', 'spray-cheiro-de-maria', 'paixao-vela'].map(find).map(card).join('')}</div></section>`, 'Box Flower');
  const upd = () => { $('#bfGo').href = wa(`Olá! Quero encomendar uma Box Flower: tamanho ${BF.size}, caixa ${BF.box}, flores ${BF.flowers}, mini home spray ${LINE[BF.line].n}.${BF.msg ? ` Mensagem do cartão: "${BF.msg}"` : ''}`); };
  $$('[data-bf]').forEach(b => b.onclick = () => { BF[b.dataset.bf] = b.dataset.v; $$(`[data-bf="${b.dataset.bf}"]`).forEach(x => x.classList.toggle('on', x === b)); upd(); });
  $$('[data-bfi]').forEach(b => b.onclick = () => { $('#bfImg').src = DR(b.dataset.bfi, 1300); $$('[data-bfi]').forEach(x => x.classList.toggle('on', x === b)); });
  $('#bfMsg').value = BF.msg; $('#bfMsg').oninput = e => { BF.msg = e.target.value; upd(); };
  upd();
}

/* =========================================================
   PRESENTES (kits presenteáveis)
   ========================================================= */
const gift = { kit: 'caixa-estampada-g', line: 'elegance', stamp: 'suave' };
const kitPrice = (k, line) => k.items.reduce((s, t) => s + TYPES[t].price, 0);
function renderGifts() {
  setPage(`${backbar([['Kits e presentes']])}
    <section class="wrap page-hero center">
      <span class="eyebrow">Presenteie com Maria Clara Aromas</span>
      <h1 class="ttl">${T('*Kits perfeitos para *presentear')}</h1>
      <p>Presentes com significado: caixas com a nossa identidade, flores, laço de cetim e a fragrância que você escolher.</p>
    </section>
    <section class="wrap page-sec">
      <div class="seg wide" id="kitTabs">${LINES.slice(0, 6).map(l => `<button class="${gift.line === l.slug ? 'on' : ''}" data-gl="${l.slug}">${l.n}</button>`).join('')}</div>
      <div class="kit-box" id="kitBox"></div>
    </section>
    <section class="wrap sec" style="padding-top:20px">
      <div class="sec-head"><h2 class="ttl small">${T('*Presentes *com significado')}</h2></div>
      <div class="grid">${['box-flower', 'kit-experiencias', 'cupula-de-flores', 'paixao-vela'].map(find).map(card).join('')}</div>
    </section>
    <section class="wrap sec favors-cta"><div><span class="eyebrow">Lembrancinhas e corporativo</span><h2 class="ttl small">${T('*Para muitas pessoas *de uma vez')}</h2>
      <p>Chá de bebê, maternidade, casamento, batizado, formatura e presentes para clientes e colaboradores.</p></div><a class="btn fill" href="#/lembrancinhas">Conhecer as lembrancinhas</a></section>`, 'Kits e presentes');
  drawKit();
  $$('[data-gl]').forEach(b => b.onclick = () => { gift.line = b.dataset.gl; $$('[data-gl]').forEach(x => x.classList.toggle('on', x === b)); drawKit(); });
}
function drawKit() {
  const k = KITS.find(x => x.id === gift.kit), l = LINE[gift.line];
  const items = k.items.map(t => CATALOG.find(p => p.type === t && p.line === gift.line)).filter(Boolean);
  const total = kitPrice(k);
  $('#kitBox').innerHTML = `
    <div class="kit-img"><img src="${DR((gift.stamp === 'viva' ? k.alt : k.img).d, 1300)}" alt="${esc(k.name)}"></div>
    <div class="kit-info">
      <div class="kit-head"><h3>Kit ${l.n}</h3><span class="pill">${k.items.length} itens</span></div>
      <p>${k.text}</p>
      <div class="kit-items">${items.map(p => `<a href="#/produto/${p.id}"><img src="${pic(p.img, 160, 190)}" alt=""><small>${TYPES[p.type].label}</small></a>`).join('<span>+</span>')}</div>
      <div class="kit-price">${brl(total)} <small>soma dos itens · valor da caixa a confirmar</small></div>
      <div class="b-step"><h3>Caixa</h3><div class="chips">${KITS.map(x => `<button class="chip${x.id === gift.kit ? ' on' : ''}" data-gk="${x.id}">${x.name}</button>`).join('')}</div></div>
      ${k.id.startsWith('caixa-estampada') ? `<div class="b-step"><h3>Estampa</h3><div class="chips">${Object.entries(STAMPS).map(([v, t]) => `<button class="chip${gift.stamp === v ? ' on' : ''}" data-gs="${v}">${t}</button>`).join('')}</div></div>` : ''}
      <button class="btn fill full" id="kitAdd">Adicionar ao carrinho</button>
    </div>`;
  $$('[data-gk]').forEach(b => b.onclick = () => { gift.kit = b.dataset.gk; drawKit(); });
  $$('[data-gs]').forEach(b => b.onclick = () => { gift.stamp = b.dataset.gs; drawKit(); });
  $('#kitAdd').onclick = () => {
    const key = `kit:${k.id}:${gift.line}:${k.id.startsWith('caixa-estampada') ? gift.stamp : '-'}`;
    cart[key] = { kit: k.id, line: gift.line, stamp: k.id.startsWith('caixa-estampada') ? gift.stamp : null, qty: (cart[key]?.qty || 0) + 1 };
    saveCart(); go('#/sacola');
  };
}

/* =========================================================
   LEMBRANCINHAS E IDENTIDADE OLFATIVA (documento de serviços)
   ========================================================= */
function renderFavors() {
  const occ = ['Chá de bebê', 'Maternidade', 'Aniversário', 'Batizado', 'Casamento', 'Formatura', 'Dia das Mães', 'Dia da Mulher', 'Dia do Cliente'];
  setPage(`${backbar([['Lembrancinhas']])}
    <section class="wrap page-hero center">
      <span class="eyebrow">Serviços Maria Clara Aromas</span>
      <h1 class="ttl">${T('*Lembrancinhas que *ficam na memória')}</h1>
      <p>Para datas especiais e para empresas que querem presentear clientes e colaboradores com cuidado.</p>
    </section>
    <section class="wrap page-sec">
      <div class="favor-grid">
        <div class="favor-img"><img src="${DR(PH.minis, 1200)}" alt="" loading="lazy"></div>
        <div>
          <h2 class="ttl small">${T('*Para datas *especiais')}</h2>
          <div class="chips">${occ.map(o => `<span class="chip static">${o}</span>`).join('')}</div>
          <p>Montamos as lembrancinhas com a fragrância, a embalagem e a mensagem da sua ocasião. Nosso catálogo de lembrancinhas reúne todas as opções.</p>
          <a class="btn fill" href="${wa('Olá! Quero um orçamento de lembrancinhas. Ocasião: ___ · Quantidade: ___ · Data: ___')}" target="_blank" rel="noopener">Pedir orçamento de lembrancinhas</a>
        </div>
      </div>
    </section>
    <section class="sec cream" id="empresas">
      <div class="wrap favor-grid rev">
        <div>
          <span class="eyebrow">Para empresas</span>
          <h2 class="ttl small">${T('*Identidade *olfativa')}</h2>
          <p class="lead-serif small">O olfato está ligado à memória e influencia a decisão dos clientes e o bem-estar das equipes.</p>
          <p>Criamos aromas inspirados na história, na cultura e no modelo de negócio de cada marca, levando em conta o que ela quer transmitir. O projeto é personalizado, com reuniões de alinhamento até chegarmos ao melhor resultado.</p>
          <ol class="steps-list"><li><b>Escuta</b> história, valores e o que a marca quer transmitir</li><li><b>Criação</b> propostas olfativas exclusivas</li><li><b>Ajustes</b> reuniões de alinhamento</li><li><b>Entrega</b> difusores, home sprays e presentes com a sua assinatura</li></ol>
          <a class="btn fill" href="${wa('Olá! Quero conversar sobre identidade olfativa para a minha empresa.')}" target="_blank" rel="noopener">Conversar sobre o projeto</a>
        </div>
        <div class="favor-img"><img src="${DR(PH.atelier, 1200)}" alt="" loading="lazy"></div>
      </div>
    </section>`, 'Lembrancinhas');
}

/* =========================================================
   NOSSA HISTÓRIA (documento "História da marca" + brandbook)
   ========================================================= */
function renderStory() {
  setPage(`${backbar([['Nossa história']])}
    <section class="story-hero">
      <img src="${DR(PH.family, 2000)}" alt="" >
      <div class="wrap"><span class="eyebrow light">Nossa história</span><h1 class="ttl light">${T('*O perfume de uma *vida inteira')}</h1></div>
    </section>
    <section class="wrap prose-story">
      <p class="drop">Desde muito pequena, Maria Clara cresceu rodeada de perfumes. Não os que vêm de frascos, mas os que nascem da terra, das flores e das mãos cuidadosas de sua mãe.</p>
      <p>Na casa simples, onde o jardim era quase sagrado, as rosas eram sempre as protagonistas. Eram o orgulho da mãe, que cuidava de cada botão como quem cuida de um segredo da vida. E todos os dias, antes mesmo que Maria Clara entendesse o mundo, ela entendia o cheiro: das rosas recém-abertas, das ervas colhidas ao amanhecer.</p>
      <blockquote>“A rosa nasce entre espinhos. É a natureza nos ensinando que a beleza também nasce das dificuldades.”</blockquote>
      <p>Com o tempo, o perfume das flores se transformou em curiosidade. Ainda menina, ela lia rótulos, descobria princípios ativos e imaginava combinações. Desse encantamento nasceu o sonho de tornar-se química e criar algo que unisse ciência, memória e afeto.</p>
      <figure class="story-fig"><img src="${DR(PH.sign, 1400)}" alt="Letreiro Maria Clara Aromas: o bem-estar que você sente" loading="lazy"></figure>
      <p>A vida a levou primeiro ao mercado farmacêutico e depois à manipulação. Tentou antes uma linha com a irmã e, mesmo quando não deu certo, não desistiu. Depois de anos de estudo, trabalho, quedas, recomeços e fé, nasceu a Maria Clara Aromas, uma marca que carrega seu nome porque carrega sua alma.</p>
      <p>Cada produto é um capítulo dessa história. Cada fragrância tem o perfume da infância. E a marca ensina, como sua mãe ensinava, que em qualquer terreno, mesmo entre espinhos, é possível florescer.</p>
      <div class="sign">Maria Clara</div>
    </section>
    <section class="sec blush" id="arte">
      <div class="wrap">
        <div class="sec-head center"><span class="eyebrow">A arte da perfumaria</span><h2 class="ttl">${T('*Não criamos aromas. *Criamos presença.')}</h2></div>
        ${diffs()}
        <div class="behind">${[PH.shelf, PH.atelier, PH.stand, PH.candles].map(id => `<img src="${DR(id, 700)}" alt="" loading="lazy">`).join('')}</div>
        <p class="center count">Bastidores: fotos do ateliê e dos processos de produção.</p>
      </div>
    </section>
    <section class="wrap sec mvv">
      <div><span class="eyebrow">Missão</span><p class="lead-serif">“Cuidar também é perfumar.”</p><p>Resgatar o encanto das pequenas coisas e convidar as pessoas a olharem o cotidiano com mais sensibilidade. Mais do que perfumar, queremos tocar, acolher e transformar o ordinário em extraordinário.</p></div>
      <div><span class="eyebrow">Visão</span><p class="lead-serif">“O aroma é uma forma silenciosa de dizer: estou aqui.”</p><p>Ser referência em experiências sensoriais afetivas, devolvendo personalidade, cuidado e amor a cada lar, e transformando cada ambiente em lembrança, afeto e conexão.</p></div>
      <div><span class="eyebrow">Valores</span><p class="lead-serif">“Perfumar é eternizar um instante.”</p><ul class="vals">${['Paixão', 'Simplicidade', 'Sensibilidade', 'Curiosidade', 'Dedicação', 'Autenticidade'].map(v => `<li>${v}</li>`).join('')}</ul></div>
    </section>`, 'Nossa história');
}

/* =========================================================
   QUIZ SENSORIAL
   ========================================================= */
const QUIZ = [
  ['Qual cômodo você quer perfumar primeiro?', [['Sala, onde a gente recebe', { girassois: 2, elegance: 2, bamboo: 1 }], ['Quarto, meu refúgio', { lavanda: 2, 'alecrim-e-cha-branco': 1, 'cheiro-de-maria': 1 }], ['Lavabo e banheiro', { elegance: 2, bamboo: 1, 'alecrim-e-cha-branco': 1 }], ['Escritório ou recepção', { bamboo: 2, girassois: 2 }]]],
  ['Que sensação você quer sentir ao chegar em casa?', [['Alegria e acolhimento', { girassois: 3 }], ['Calma e pausa', { lavanda: 3 }], ['Leveza e limpeza', { 'alecrim-e-cha-branco': 3 }], ['Elegância', { elegance: 3 }], ['Afeto, como um jardim florido', { 'cheiro-de-maria': 3 }], ['Equilíbrio e natureza', { bamboo: 3 }]]],
  ['Qual memória mais toca você?', [['O jardim da mãe ou da avó', { 'cheiro-de-maria': 2, lavanda: 1 }], ['Uma manhã de sol', { girassois: 2 }], ['Um chá da tarde tranquilo', { 'alecrim-e-cha-branco': 2 }], ['Um jantar especial', { elegance: 2 }], ['Uma caminhada no verde', { bamboo: 2 }]]],
  ['Como é o estilo da sua casa?', [['Clássico, com peças antigas', { 'cheiro-de-maria': 1, elegance: 1 }], ['Natural, cheio de plantas', { bamboo: 1, 'alecrim-e-cha-branco': 1 }], ['Alegre e colorido', { girassois: 1 }], ['Aconchegante e simples', { lavanda: 1, 'alecrim-e-cha-branco': 1 }]]],
  ['Para quem é este aroma?', [['Para mim', { gift: 0 }], ['Para presentear', { gift: 1 }]]]
];
let quiz = { step: 0, answers: [] };
function renderQuiz() {
  quiz = { step: 0, answers: [] };
  setPage(`${backbar([['Descubra seu perfume']])}
    <section class="wrap quiz" id="quizBox"></section>`, 'Descubra seu perfume');
  drawQuiz();
}
function drawQuiz() {
  const box = $('#quizBox');
  if (quiz.step < QUIZ.length) {
    const [q, opts] = QUIZ[quiz.step];
    box.innerHTML = `<span class="eyebrow">Quiz sensorial · ${quiz.step + 1} de ${QUIZ.length}</span>
      <div class="quiz-bar"><i style="width:${quiz.step / QUIZ.length * 100}%"></i></div>
      <h1 class="ttl">${q}</h1>
      <div class="quiz-opts">${opts.map(([t], i) => `<button class="qopt" data-qo="${i}">${flower('fl-mini')}<span>${t}</span></button>`).join('')}</div>
      ${quiz.step ? '<button class="link-u" id="qBack">← pergunta anterior</button>' : ''}`;
    $$('[data-qo]').forEach(b => b.onclick = () => { quiz.answers[quiz.step] = opts[+b.dataset.qo][1]; quiz.step++; drawQuiz(); });
    if ($('#qBack')) $('#qBack').onclick = () => { quiz.step--; drawQuiz(); };
    return;
  }
  const score = {}; let giftFor = 0;
  quiz.answers.forEach(a => Object.entries(a).forEach(([k, v]) => { if (k === 'gift') giftFor = v; else score[k] = (score[k] || 0) + v; }));
  const top = Object.entries(score).sort((a, b) => b[1] - a[1]).map(([k]) => LINE[k]);
  const l = top[0], second = top[1];
  const prods = CATALOG.filter(p => p.line === l.slug && !p.sold && p.price != null).slice(0, 3);
  box.innerHTML = `<span class="eyebrow">Seu aroma é</span>
    <div class="quiz-res">
      <div class="arch tall"><img src="${pic(l.img, 700, 900)}" alt=""><span class="initial">${l.n[0]}</span></div>
      <div>
        <h1 class="ttl">${T('*' + l.n)}</h1>
        <p class="lead-serif">${l.trait}</p>
        <p>${l.short}</p>
        <p class="notes-line"><b>Notas olfativas</b> ${l.notes}</p>
        <p class="count">Também combina com você: <a href="#/fragrancia/${second.slug}">${second.n}</a></p>
        <div class="btns"><a class="btn fill" href="#/fragrancia/${l.slug}">Conhecer a linha ${l.n}</a>${giftFor ? '<a class="btn" href="#/presentes">Ver kits para presentear</a>' : ''}<button class="btn" id="qAgain">Refazer o quiz</button></div>
      </div>
    </div>
    <div class="sec-head" style="margin-top:50px"><h2 class="ttl small">${T(giftFor ? '*Sugestões *para presentear' : '*Sugestões *para você')}</h2></div>
    <div class="grid">${(giftFor ? [find('kit-experiencias'), find('box-flower'), ...prods.slice(0, 2)] : [...prods, find('kit-experiencias')]).map(card).join('')}</div>`;
  $('#qAgain').onclick = () => { quiz = { step: 0, answers: [] }; drawQuiz(); };
  observe();
}

/* =========================================================
   ASSINATURA SENSORIAL
   ========================================================= */
function renderSubscription() {
  setPage(`${backbar([['Assinatura sensorial']])}
    <section class="wrap page-hero center">
      <span class="eyebrow">Programa de assinatura <span class="concept">proposta · condições a definir</span></span>
      <h1 class="ttl">${T('*Sua casa *sempre perfumada')}</h1>
      <p>Escolha seus produtos favoritos e receba a cada 30, 60 ou 90 dias, com ${Math.round(SUB_OFF * 100)}% de desconto. Pause ou cancele quando quiser.</p>
    </section>
    <section class="wrap page-sec">
      <div class="sub-steps">${[['i.', 'Escolha', 'Difusor, home spray, água perfumada, vela ou sabonete, na fragrância que você ama.'], ['ii.', 'Defina o ritmo', 'A cada 30, 60 ou 90 dias, no tempo da sua casa.'], ['iii.', 'Receba e sinta', 'Seu refil chega antes de acabar, com um mimo surpresa a cada estação.']]
        .map(([n, t, d], i) => `<div class="sub-step rv d${i}"><span>${n}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
      <div class="sec-head" style="margin-top:60px"><h2 class="ttl small">${T('*Os mais *assinados')}</h2></div>
      <div class="grid">${['difusor-girassois', 'agua-cheiro-de-maria', 'spray-lavanda', 'sabonete-elegance'].map(find).map(card).join('')}</div>
      <p class="center count" style="margin-top:24px">No produto, escolha “Assinatura sensorial” antes de adicionar ao carrinho. Programa de fidelidade e cashback: etapa futura, conforme o briefing.</p>
    </section>`, 'Assinatura sensorial');
}

/* =========================================================
   DIÁRIO
   ========================================================= */
function renderJournal() {
  setPage(`${backbar([['Diário']])}
    <section class="wrap page-hero center"><span class="eyebrow">Diário Maria Clara</span><h1 class="ttl">${T('*O significado *dos aromas')}</h1>
      <p>Bastidores das coleções, curiosidades sobre perfumaria e decoração olfativa e afetiva.</p></section>
    <section class="wrap page-sec"><div class="posts">${POSTS.map((p, i) => postCard(p, i)).join('')}</div></section>`, 'Diário');
}
function renderPost(slug) {
  const p = POSTS.find(x => x.slug === slug); if (!p) return renderNotFound();
  setPage(`${backbar([['Diário', '#/diario'], [p.t]])}
    <article class="wrap post-page"><span class="eyebrow">${p.cat}</span><h1 class="ttl small">${p.t}</h1>
      <img src="${pic(p.img, 1400)}" alt="" class="post-hero"><div class="prose">${p.body}</div>
      <div class="center" style="margin:40px 0 80px"><a class="btn" href="#/diario">Voltar ao diário</a></div></article>`, p.t);
}

/* =========================================================
   FAVORITOS, CONTA, CHECKOUT, PEDIDO
   ========================================================= */
function renderWish() {
  const list = [...wish].map(find).filter(Boolean);
  setPage(`${backbar([['Favoritos']])}
    <section class="wrap page-hero"><span class="eyebrow">Lista de desejos</span><h1 class="ttl">${T('*Seus *favoritos')}</h1>
      <p>${list.length ? 'Guarde aqui o que você quer sentir em casa.' : 'Toque no coração de qualquer produto para guardar aqui.'}</p></section>
    <section class="wrap page-sec">${list.length ? `<div class="grid">${list.map(card).join('')}</div>` : `<div class="empty"><a class="btn" href="#/loja">Explorar a loja</a></div>`}</section>`, 'Favoritos');
}
function renderAccount() {
  const orders = store.get('orders2', []);
  setPage(`${backbar([['Minha conta']])}
    <section class="wrap auth">
      <div class="center" style="margin-bottom:28px"><span class="eyebrow">Minha conta</span><h1 class="ttl">${T('*Bem-vinda *de volta')}</h1></div>
      <div class="auth-tabs"><button class="on" data-tab="in">Entrar</button><button data-tab="up">Criar conta</button></div>
      <form data-form="login" id="fIn">
        <div><label class="lb" for="li1">E-mail</label><input class="field" id="li1" type="email" required autocomplete="email"></div>
        <div><label class="lb" for="li2">Senha</label><input class="field" id="li2" type="password" required autocomplete="current-password"></div>
        <button class="btn fill" type="submit">Entrar</button>
      </form>
      <form data-form="signup" id="fUp" hidden>
        <div><label class="lb" for="su1">Nome</label><input class="field" id="su1" required autocomplete="name"></div>
        <div><label class="lb" for="su2">E-mail</label><input class="field" id="su2" type="email" required autocomplete="email"></div>
        <div><label class="lb" for="su3">Senha</label><input class="field" id="su3" type="password" minlength="8" required autocomplete="new-password"></div>
        <button class="btn fill" type="submit">Criar conta</button>
      </form>
      <p class="note-demo">Prévia: login e cadastro ainda não estão conectados à plataforma da loja. Nada é enviado.</p>
      <h2 class="ttl small" style="margin-top:44px">${T('*Meus *pedidos')}</h2>
      ${orders.length ? orders.slice(-6).reverse().map(o => `<a class="sum-line" href="#/pedido/${o.n}"><span>Pedido ${o.n} · ${new Date(o.at).toLocaleDateString('pt-BR')}</span><span>${brl(o.total)}</span></a>`).join('')
        : '<p class="count">Os pedidos feitos neste navegador aparecem aqui.</p>'}
    </section>`, 'Minha conta');
  $$('[data-tab]').forEach(b => b.onclick = () => {
    $$('[data-tab]').forEach(x => x.classList.toggle('on', x === b));
    $('#fIn').hidden = b.dataset.tab !== 'in'; $('#fUp').hidden = b.dataset.tab !== 'up';
  });
}

// frete simulado pelo CEP (valores ilustrativos até integrar Correios/Jadlog)
const shipQuote = cep => {
  const d = +cep.replace(/\D/g, '')[0];
  const far = [0, 1, 2, 3].includes(d) ? 0 : 1;
  return [{ id: 'pac', name: 'Correios PAC', days: far ? '7 a 10 dias úteis' : '4 a 7 dias úteis', price: far ? 32.9 : 24.9 },
          { id: 'sedex', name: 'Correios Sedex', days: far ? '3 a 5 dias úteis' : '2 a 3 dias úteis', price: far ? 54.9 : 39.9 },
          { id: 'jad', name: 'Jadlog', days: far ? '6 a 9 dias úteis' : '4 a 6 dias úteis', price: far ? 29.9 : 22.9 }];
};
let coupon = null;
const COUPONS = { BEMVINDA10: .10 };   // cupom de demonstração
function cartLines() {
  return Object.entries(cart).filter(([, v]) => v.qty > 0).map(([key, v]) => {
    if (v.kit) {
      const k = KITS.find(x => x.id === v.kit), l = LINE[v.line];
      if (!k || !l) return null;
      return { key, qty: v.qty, name: `Kit ${l.n} · ${k.name}`, meta: (v.stamp ? STAMPS[v.stamp] : 'caixa de tecido'), price: kitPrice(k), img: v.stamp === 'viva' ? k.alt : k.img, href: '#/presentes' };
    }
    const p = find(v.id); if (!p || p.price == null) return null;
    const price = v.every ? p.price * (1 - SUB_OFF) : p.price;
    return { key, qty: v.qty, name: p.name, meta: `${p.size}${v.every ? ` · assinatura a cada ${v.every} dias` : ''}`, price, img: p.img, href: '#/produto/' + p.id };
  }).filter(Boolean);
}
const cartTotal = () => cartLines().reduce((s, l) => s + l.price * l.qty, 0);

function renderCheckout() {
  const lines = cartLines();
  if (!lines.length) {
    setPage(`${backbar([['Finalizar compra']])}<div class="wrap empty" style="padding:120px 0"><p>Seu carrinho está vazio.</p><a class="btn fill" href="#/loja">Explorar a loja</a></div>`, 'Finalizar compra');
    return;
  }
  const sub = cartTotal(), free = sub >= FREE_SHIP;
  setPage(`${backbar([['Carrinho', '#/sacola'], ['Finalizar compra']])}
    <section class="wrap">
      <div class="page-hero" style="padding-bottom:0"><span class="eyebrow">Finalizar compra</span><h1 class="ttl">${T('*Quase *na sua casa')}</h1></div>
      <form class="checkout" id="coForm" novalidate>
        <div>
          <fieldset class="fs"><legend>1. Contato</legend><div class="form-grid">
            <div class="full"><label class="lb" for="c1">E-mail</label><input class="field" id="c1" type="email" required autocomplete="email"></div>
            <div><label class="lb" for="c2">Nome completo</label><input class="field" id="c2" required autocomplete="name"></div>
            <div><label class="lb" for="c3">Celular</label><input class="field" id="c3" type="tel" required autocomplete="tel" placeholder="(34) 9 9999-9999"></div>
          </div></fieldset>
          <fieldset class="fs"><legend>2. Entrega</legend><div class="form-grid">
            <div><label class="lb" for="c4">CEP</label><input class="field" id="c4" required inputmode="numeric" placeholder="00000-000" autocomplete="postal-code" value="${esc(store.get('cep', ''))}"></div>
            <div><label class="lb" for="c5">Número</label><input class="field" id="c5" required></div>
            <div class="full"><label class="lb" for="c6">Endereço</label><input class="field" id="c6" required autocomplete="address-line1"></div>
            <div><label class="lb" for="c7">Complemento</label><input class="field" id="c7" autocomplete="address-line2"></div>
            <div><label class="lb" for="c8">Cidade / UF</label><input class="field" id="c8" required autocomplete="address-level2"></div>
          </div>
          <div id="shipOpts" style="margin-top:16px"></div></fieldset>
          <fieldset class="fs"><legend>3. Presente</legend>
            <label class="opt"><input type="checkbox" id="isGift"><span>Enviar como presente<small>embalagem presente, sem valores visíveis dentro da caixa</small></span></label>
            <textarea class="field" id="giftMsg" maxlength="220" placeholder="Sua mensagem personalizada, escrita à mão no cartão" hidden></textarea>
          </fieldset>
          <fieldset class="fs"><legend>4. Pagamento</legend>
            <label class="opt"><input type="radio" name="pay" value="pix" checked><span>Pix<small>aprovação imediata</small></span></label>
            <label class="opt"><input type="radio" name="pay" value="card"><span>Cartão de crédito<small>em até 6x sem juros</small></span></label>
            <label class="opt"><input type="radio" name="pay" value="boleto"><span>Boleto<small>vence em 2 dias úteis</small></span></label>
            <p class="note-demo">Prévia: os dados de pagamento seriam preenchidos no ambiente seguro da plataforma. Nenhum dado é enviado daqui.</p>
          </fieldset>
        </div>
        <aside class="summary" id="coSum"></aside>
      </form>
    </section>`, 'Finalizar compra');
  let ship = null;
  const drawShip = () => {
    const cep = $('#c4').value.replace(/\D/g, '');
    if (free) { ship = { id: 'free', price: 0 }; $('#shipOpts').innerHTML = `<label class="opt"><input type="radio" name="ship" value="free" checked><span>Frete grátis<small>seu pedido passou de ${brl(FREE_SHIP)}</small></span><b>Grátis</b></label>`; return; }
    if (cep.length !== 8) { ship = null; $('#shipOpts').innerHTML = '<p class="count">Digite o CEP para calcular o frete automaticamente.</p>'; return; }
    const qs = shipQuote(cep); if (!ship || !qs.find(x => x.id === ship.id)) ship = qs[0];
    $('#shipOpts').innerHTML = qs.map(s => `<label class="opt"><input type="radio" name="ship" value="${s.id}" ${s.id === ship.id ? 'checked' : ''}><span>${s.name}<small>${s.days} · valor ilustrativo</small></span><b>${brl(s.price)}</b></label>`).join('');
    $$('input[name=ship]').forEach(r => r.onchange = () => { ship = qs.find(x => x.id === r.value); drawSum(); });
  };
  const drawSum = () => {
    const off = coupon ? sub * COUPONS[coupon] : 0;
    const total = sub - off + (ship ? ship.price : 0);
    $('#coSum').innerHTML = `<h3>Seu pedido</h3>
      ${lines.map(l => `<div class="mini-item"><img src="${pic(l.img, 160, 200)}" alt=""><div>${esc(l.name)}<small>${l.qty}× · ${esc(l.meta)}</small></div><span>${brl(l.price * l.qty)}</span></div>`).join('')}
      <div class="coupon"><input class="field" id="cpIn" placeholder="Cupom de desconto" value="${coupon || ''}"><button class="btn sm" type="button" id="cpBtn">Aplicar</button></div>
      <small class="count">Para testar, use o cupom BEMVINDA10.</small>
      <div class="sum-line"><span>Subtotal</span><span>${brl(sub)}</span></div>
      ${off ? `<div class="sum-line"><span>Cupom ${coupon}</span><span>− ${brl(off)}</span></div>` : ''}
      <div class="sum-line"><span>Entrega</span><span>${ship ? (ship.price ? brl(ship.price) : 'Grátis') : 'informe o CEP'}</span></div>
      <div class="sum-line"><span>Embalagem presente e cartão</span><span>Cortesia</span></div>
      <div class="sum-line total"><span>Total</span><span>${brl(total)}</span></div>
      <button class="btn fill full" type="submit">Confirmar pedido</button>
      <p class="count center" style="margin-top:10px">Pedido de demonstração · nada é cobrado</p>`;
    $('#cpBtn').onclick = () => { const c = $('#cpIn').value.trim().toUpperCase(); if (COUPONS[c]) { coupon = c; toast('Cupom aplicado'); } else { coupon = null; toast('Cupom não encontrado'); } drawSum(); };
    return total;
  };
  drawShip(); drawSum();
  $('#c4').oninput = () => { store.set('cep', $('#c4').value); drawShip(); drawSum(); };
  $('#isGift').onchange = e => { $('#giftMsg').hidden = !e.target.checked; };
  $('#coForm').onsubmit = e => {
    e.preventDefault();
    const f = e.target;
    if (!f.checkValidity()) { f.reportValidity(); return; }
    if (!ship) { toast('Informe um CEP válido para calcular o frete'); $('#c4').focus(); return; }
    const n = 'MC' + String(Date.now()).slice(-6);
    const orders = store.get('orders2', []);
    orders.push({ n, at: Date.now(), total: drawSum(), lines: lines.map(l => ({ name: l.name, qty: l.qty, price: l.price })) });
    store.set('orders2', orders);
    cart = {}; coupon = null; saveCart();
    go('#/pedido/' + n, { replace: true });
  };
}
function renderOrder(n) {
  const o = store.get('orders2', []).find(x => x.n === n);
  setPage(`${backbar([['Pedido ' + n]]).replace('data-back', 'data-return')}
    <section class="wrap thanks">
      ${flower('fl-seal')}
      <span class="eyebrow">Pedido ${esc(n)}</span>
      <h1 class="ttl">${T('*Seu pedido já está *sendo preparado')}</h1>
      <p>Obrigada por escolher a Maria Clara Aromas. Cada detalhe é preparado à mão, com cuidado. Você receberá o código de rastreio por e-mail.</p>
      ${o ? `<div class="thanks-list">${o.lines.map(l => `<div class="sum-line"><span>${l.qty}× ${esc(l.name)}</span><span>${brl(l.price * l.qty)}</span></div>`).join('')}<div class="sum-line total"><span>Total</span><span>${brl(o.total)}</span></div></div>` : ''}
      <p class="note-demo">Simulação: nenhum pedido real foi criado.</p>
      <div class="btns"><a class="btn fill" href="#/loja">Continuar comprando</a><a class="btn" href="#/conta">Meus pedidos</a></div>
    </section>`, 'Pedido');
}

const INFO = {
  entregas: ['Entregas', `<p>Enviamos para todo o Brasil a partir de Ituiutaba, Minas Gerais, por Correios (PAC e Sedex) e Jadlog.</p><p>O prazo e o valor são calculados automaticamente pelo CEP, no carrinho e no checkout. Pedidos acima de ${brl(FREE_SHIP)} têm frete grátis (valor ilustrativo).</p>`],
  trocas: ['Trocas e devoluções', `<p>Você pode desistir da compra em até 7 dias após o recebimento, conforme o Código de Defesa do Consumidor.</p><p>Se algum produto chegar com avaria, fale com a gente pelo WhatsApp com uma foto da embalagem e do produto.</p>`],
  contato: ['Fale conosco', `<p>Atendimento de segunda a sexta, das 9h às 18h.</p><ul><li>WhatsApp: <a href="${WHATSAPP}" target="_blank" rel="noopener">(34) 9 9866-9804</a></li><li>Instagram: <a href="${INSTAGRAM}" target="_blank" rel="noopener">@mariaclaraaromas</a></li></ul>`],
  privacidade: ['Privacidade', '<p>Usamos seus dados apenas para processar pedidos e, se você quiser, enviar nossas novidades. Você pode pedir a exclusão a qualquer momento.</p>']
};
function renderInfo(slug) {
  const it = INFO[slug]; if (!it) return renderNotFound();
  setPage(`${backbar([[it[0]]])}<section class="wrap"><div class="page-hero" style="padding-bottom:0"><span class="eyebrow">Atendimento</span><h1 class="ttl">${it[0]}</h1></div><div class="prose">${it[1]}</div></section>`, it[0]);
}

/* ----- anotações: como a prévia atende ao briefing ----- */
const NOTES = [
  ['Identidade visual', 'Paleta do brandbook (creme, amarelo, verde pistache, marrom Mocha Mousse e Cambridge Brown, salmão e rosa claro), tipografia Allura + Libre Baskerville + Open Sans, títulos com inicial em caligrafia como na maquete do brandbook e o girassol em traço fino como ornamento.', '#/'],
  ['Banner principal com frase da essência', '“Perfumar a vida é cultivar emoções”, com moldura em arco, como na maquete.', '#/'],
  ['Diferenciais da marca', '30% de concentração (mercado 18%), essências da França, fragrâncias autorais e processo artesanal, logo abaixo do banner e na página Nossa história.', '#/'],
  ['Escolha sua fragrância favorita', 'Arcos com a inicial de cada linha em caligrafia, textos do Manual Maria Clara Aromas.', '#/fragrancias'],
  ['Destaque para a Box Flower', 'Seção “Nossos queridinhos” e página de personalização (tamanho, caixa, flores, fragrância do mini spray e cartão).', '#/box-flower'],
  ['Presenteie com Maria Clara Aromas', 'Escolha do presente pela emoção (referência Parafinesse) e kits por fragrância com caixa estampada ou caixa livro.', '#/presentes'],
  ['Quiz sensorial', 'Cinco perguntas, resultado com fragrância, característica da personalidade e produtos sugeridos.', '#/quiz'],
  ['Nossa história e a arte da perfumaria', 'Texto do documento “História da marca”, missão, visão, valores e bastidores.', '#/nossa-historia'],
  ['Listagem com filtros', 'Categoria, fragrância e finalidade (ambiente). Cada produto mostra imagem, nome, descrição curta, volume, preço e “Adicionar ao carrinho”.', '#/loja'],
  ['Página do produto', 'Galeria, notas e sensações, modo de uso (com os cuidados do difusor), história da fragrância, “Compre junto”, assinatura, avaliações e espaço para vídeo.', '#/produto/difusor-girassois'],
  ['Funcionalidades especiais', 'Barra de frete grátis, frete calculado pelo CEP, cupom, enviar como presente com mensagem, aviso de reposição, login e histórico de pedidos.', '#/sacola'],
  ['Lembrancinhas e identidade olfativa', 'Os dois serviços do documento de serviços, com pedido de orçamento pelo WhatsApp.', '#/lembrancinhas'],
  ['Diário, Instagram e newsletter', 'Posts com conteúdo real (cuidados com o difusor, água perfumada x home spray, história da Box Flower), feed e newsletter no rodapé.', '#/diario'],
  ['WhatsApp flutuante', '“Precisa de ajuda para escolher seu aroma?” em todas as páginas.', '#/'],
  ['A confirmar com a marca', 'Preços de Box Flower, Kit Experiências, Cúpula, Girassóis Premium, Paixão em Chamas e Raízes; valor das caixas; regras da assinatura; frete grátis; cupons; depoimentos reais; fotos de produto com fundo branco para todas as linhas.', '#/notas']
];
function renderNotes() {
  setPage(`${backbar([['Anotações da prévia']])}
    <section class="wrap page-hero"><span class="eyebrow">Para aprovação</span><h1 class="ttl">${T('*Como a prévia atende *ao briefing')}</h1>
      <p>Cada item abaixo vem do Briefing UX/UI, do Brandbook, do manual de produtos ou dos documentos do Drive.</p></section>
    <section class="wrap page-sec"><ol class="notes-list">${NOTES.map(([t, d, h]) => `<li><a href="${h}"><b>${t}</b><span>${d}</span></a></li>`).join('')}</ol></section>`, 'Anotações da prévia');
}

/* =========================================================
   SOBREPOSIÇÕES (carrinho, busca, menu, avise-me)
   ========================================================= */
const layers = { cart: [$('#drawer'), $('#scrim')], search: [$('#searchPanel')], menu: [$('#menuPanel')], wait: [$('#modal')] };
function openLayer(name, arg) {
  closeLayers(name);
  layers[name].forEach(el => el.classList.add('on'));
  document.body.dataset.layer = name;
  document.body.style.overflow = 'hidden';
  if (name === 'search') { setTimeout(() => $('#searchIn').focus(), 300); drawSearch(); }
  if (name === 'cart') renderCart();
  if (name === 'wait') { const p = find(arg); $('#modalTitle').textContent = p ? `${p.name}: avise-me quando chegar` : 'Avise-me quando chegar'; }
}
function closeLayers(except) {
  Object.entries(layers).forEach(([k, els]) => { if (k !== except) els.forEach(el => el.classList.remove('on')); });
  if (!except) { delete document.body.dataset.layer; document.body.style.overflow = ''; }
}
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
$('#sugg').innerHTML = [...MAIN_LINES.map(l => l.n), 'Box Flower', 'Calma', 'Presente', ...Object.values(TYPES).map(t => t.label)].map(s => `<button class="chip" data-sq="${s}">${s}</button>`).join('');
$('#sugg').addEventListener('click', e => { const b = e.target.closest('[data-sq]'); if (b) { $('#searchIn').value = b.dataset.sq; drawSearch(); } });
$('#searchIn').addEventListener('input', drawSearch);
function drawSearch() {
  const q = norm($('#searchIn').value.trim());
  const hay = p => { const l = LINE[p.line]; return norm(`${p.name} ${p.type} ${p.short || ''} ${l ? `${l.n} ${l.fam} ${l.sens.join(' ')} ${l.where.join(' ')}` : ''}`); };
  const res = q ? ALL().filter(p => hay(p).includes(q)) : CATALOG.filter(p => p.badge === 'Mais vendido');
  $('#searchRes').innerHTML = (q ? '' : '<p class="eyebrow" style="grid-column:1/-1">Mais vendidos</p>') +
    (res.length ? res.slice(0, 12).map(card).join('') : `<p class="lead-serif small" style="grid-column:1/-1">Nada encontrado para “${esc(q)}”. Que tal o <a href="#/quiz">quiz</a>?</p>`);
  observe();
}
$('#menuGrid').innerHTML = `
  <div><h4>Produtos</h4>${Object.entries(TYPES).map(([k, v]) => `<a href="#/loja?c=${k}">${v.plural}</a>`).join('')}<a href="#/box-flower">Box Flower</a><a href="#/produto/kit-experiencias">Kit Experiências Sensoriais</a><a href="#/produto/cupula-de-flores">Cúpula de Flores</a></div>
  <div><h4>Fragrâncias</h4>${LINES.map(l => `<a href="#/fragrancia/${l.slug}">${l.n}</a>`).join('')}</div>
  <div><h4>Presentear</h4><a href="#/presentes">Kits e presentes</a><a href="#/lembrancinhas">Lembrancinhas</a><a href="#/lembrancinhas?s=empresas">Identidade olfativa</a><a href="#/quiz">Descubra seu perfume</a></div>
  <div><h4>A marca</h4><a href="#/nossa-historia">Nossa história</a><a href="#/diario">Diário</a><a href="#/assinatura">Assinatura sensorial</a><a href="#/conta">Minha conta</a></div>`;
// dentro dos painéis, a escolha substitui o painel (o Voltar volta à página de antes)
['#searchRes', '#menuGrid'].forEach(s => $(s).addEventListener('click', e => {
  const a = e.target.closest('a[href^="#/"]');
  if (a) { e.preventDefault(); e.stopPropagation(); go(a.getAttribute('href'), { replace: true }); }
}));

/* =========================================================
   CARRINHO
   ========================================================= */
function addToCart(id, qty = 1, { silent = false, every = 0 } = {}) {
  const p = find(id); if (!p) return;
  if (p.sold || p.soon) { go('#/avise/' + id); return; }
  if (p.price == null) { window.open(wa(`Olá! Tenho interesse em: ${p.name} (${p.size}).`), '_blank', 'noopener'); return; }
  const key = every ? `${id}|${every}` : id;
  cart[key] = { id, every, qty: (cart[key]?.qty || 0) + qty };
  saveCart();
  if (!silent) { if (document.body.dataset.layer === 'cart') renderCart(); else go('#/sacola'); }
}
function renderCart() {
  const lines = cartLines();
  const total = cartTotal(), count = lines.reduce((s, l) => s + l.qty, 0);
  const bc = $('#bagCount'); bc.textContent = count; bc.classList.toggle('on', count > 0);
  $('#drItems').innerHTML = lines.length ? lines.map(l => `
    <div class="dr-item"><a href="${l.href}" data-close-go><img src="${pic(l.img, 160, 200)}" alt=""></a>
      <div><h4>${esc(l.name)}</h4><small>${esc(l.meta)}</small>
        <div class="qty"><button data-q="${l.key}" data-d="-1" aria-label="Menos">−</button>${l.qty}<button data-q="${l.key}" data-d="1" aria-label="Mais">+</button>
        <button class="rm" data-rm="${l.key}">Remover</button></div></div>
      <div>${brl(l.price * l.qty)}</div></div>`).join('')
    : `<div class="dr-empty">${flower('fl-mini')}<p>Seu carrinho ainda não tem perfume.</p><a class="btn" href="#/loja" data-close-go>Explorar a loja</a></div>`;
  const left = FREE_SHIP - total;
  $('#ship').innerHTML = (left > 0 ? `Faltam <b>${brl(left)}</b> para o seu <b>frete grátis</b>` : 'Você ganhou <b>frete grátis</b> ✦') +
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
  if (rm) { delete cart[rm.dataset.rm]; saveCart(); toast('Removido do carrinho'); return; }
  const a = e.target.closest('a[data-close-go]');
  if (a) { e.preventDefault(); e.stopPropagation(); go(a.getAttribute('href'), { replace: true }); }
});
$('#cepIn').value = store.get('cep', '');
$('#cepBtn').onclick = () => {
  const cep = $('#cepIn').value.replace(/\D/g, '');
  if (cep.length !== 8) { $('#cepRes').innerHTML = '<span class="err">Digite um CEP com 8 números.</span>'; return; }
  store.set('cep', $('#cepIn').value);
  $('#cepRes').innerHTML = shipQuote(cep).map(s => `<div><span>${s.name} · ${s.days}</span><b>${cartTotal() >= FREE_SHIP ? 'Grátis' : brl(s.price)}</b></div>`).join('') + '<small>Valores ilustrativos até a integração com Correios e Jadlog.</small>';
};

function toggleWish(id) {
  wish.has(id) ? wish.delete(id) : wish.add(id); saveWish();
  const on = wish.has(id);
  $$(`[data-wish="${id}"]`).forEach(b => { b.classList.toggle('on', on); const s = b.querySelector('span'); if (s) s.textContent = on ? 'Na sua lista de desejos' : 'Guardar na lista de desejos'; });
  toast(on ? 'Guardado nos seus favoritos' : 'Removido dos favoritos');
  if (basePath === '/favoritos' && !on) renderWish();
}

document.addEventListener('submit', e => {
  const f = e.target.closest('[data-form]'); if (!f) return;
  e.preventDefault();
  if (!f.checkValidity()) { f.reportValidity(); return; }
  const kind = f.dataset.form;
  f.reset();
  if (kind === 'news') toast('Pronto! Você vai receber nossas cartas perfumadas ✦');
  if (kind === 'espera') { back(); toast('Combinado. Avisamos você assim que chegar.'); }
  if (kind === 'login' || kind === 'signup') toast('Prévia: contas ainda não estão conectadas à plataforma.');
});
let tt;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2800); }

/* faixa rotativa e cabeçalho */
(() => {
  const s = $$('.topbar span'); let i = 0;
  setInterval(() => { s[i].classList.remove('on'); i = (i + 1) % s.length; s[i].classList.add('on'); }, 4200);
})();
const hdr = $('#hdr');
addEventListener('scroll', () => hdr.classList.toggle('scrolled', scrollY > 40), { passive: true });

/* revelar ao rolar */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
function observe() { $$('.rv:not(.in)').forEach(el => io.observe(el)); enhance(); }

/* =========================================================
   INTERATIVIDADE (movimentos sutis, desligados com "reduzir movimento")
   ========================================================= */
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
function swapAnim(el) { if (!el || reduce) return; el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); }
function flyToBag(btn) {
  const bag = $('a[href="#/sacola"].icon-btn');
  const src = btn.closest('.card')?.querySelector('.pi') || btn.closest('.card, .pinfo, .h-set')?.querySelector('img');
  const bump = () => { bag.classList.remove('bump'); void bag.offsetWidth; bag.classList.add('bump'); };
  if (!src || !bag || reduce) { bump(); return; }
  const a = src.getBoundingClientRect(), b = bag.getBoundingClientRect();
  const ghost = src.cloneNode(); ghost.className = 'fly-ghost';
  Object.assign(ghost.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
  document.body.appendChild(ghost);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  ghost.animate([
    { transform: 'translate(0,0) scale(1)', opacity: 1, borderRadius: '6px' },
    { transform: `translate(${dx * .55}px,${dy * .55 - 80}px) scale(.45)`, opacity: .95, borderRadius: '50%', offset: .55 },
    { transform: `translate(${dx}px,${dy}px) scale(.06)`, opacity: .3, borderRadius: '50%' }
  ], { duration: 850, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => { ghost.remove(); bump(); };
}
function countUp(el) {
  const to = +el.dataset.count, t0 = performance.now();
  const step = now => { const k = Math.min(1, (now - t0) / 1400), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e) + '%'; if (k < 1) requestAnimationFrame(step); };
  el.textContent = '0%'; requestAnimationFrame(step);
}
const cio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); } }), { threshold: .6 });
function splitWords(h) {
  if (h.dataset.split) return; h.dataset.split = 1;
  let n = 0;
  const walk = node => [...node.childNodes].forEach(c => {
    if (c.nodeType === 3) {
      const frag = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (!w.trim()) { frag.append(w); return; } const sp = document.createElement('span'); sp.className = 'w'; sp.style.transitionDelay = (n++ * 55) + 'ms'; sp.textContent = w; frag.append(sp); });
      c.replaceWith(frag);
    } else if (c.nodeType === 1 && c.classList.contains('sc')) { c.classList.add('w'); c.style.transitionDelay = (n++ * 55) + 'ms'; }
    else if (c.nodeType === 1) walk(c);
  });
  walk(h);
  tio.observe(h);
}
const tio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('words-in'); tio.unobserve(e.target); } }), { threshold: .3 });
function enhance() {
  if (reduce) { $$('[data-count]').forEach(el => el.textContent = el.dataset.count + '%'); return; }
  $$('.ttl:not([data-split]), .h-ttl:not([data-split])').forEach(splitWords);
  $$('[data-count]:not([data-cobs])').forEach(el => { el.dataset.cobs = 1; cio.observe(el); });
  // faixa de fragrâncias: arrastar com o mouse
  $$('.rail:not([data-drag])').forEach(r => {
    r.dataset.drag = 1; let down = false, x0 = 0, s0 = 0, moved = 0;
    r.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; x0 = e.clientX; s0 = r.scrollLeft; r.classList.add('dragging'); });
    addEventListener('pointermove', e => { if (!down) return; moved = Math.abs(e.clientX - x0); r.scrollLeft = s0 - (e.clientX - x0); });
    addEventListener('pointerup', () => { if (!down) return; down = false; r.classList.remove('dragging'); });
    r.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
    r.addEventListener('dragstart', e => e.preventDefault());
  });
  if (!fine) return;
  // cards com leve inclinação 3D e brilho que segue o mouse
  $$('.card-media:not([data-tilt]), .arch-card .arch:not([data-tilt])').forEach(m => {
    m.dataset.tilt = 1;
    m.addEventListener('pointermove', e => {
      const r = m.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      m.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-4px)`;
      m.style.setProperty('--gx', (x + .5) * 100 + '%'); m.style.setProperty('--gy', (y + .5) * 100 + '%');
    });
    m.addEventListener('pointerleave', () => { m.style.transform = ''; });
  });
}


/* início */
try { history.replaceState({ d: 0 }, '', location.hash || '#/'); } catch { /* plano B: segue só com hash */ }
saveWish();
renderCart();
route();
})();
