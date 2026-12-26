/* Maria Clara Aromas · motor comum: topo, rodapé, sacola, cards, avisos.
   O pedido e a newsletter abrem o WhatsApp com a mensagem pronta (não há pagamento no site). A sacola fica no navegador (localStorage). */
(function(){
/* EM TESTE (05/12): luz de fim de tarde no hero (aprovada) e girassol desenhado nas margens.
   Trocar pela URL, fica guardado: ?luz=dourada|antes  ?girassol=botanico|traco|aquarela|nenhum
   06/12: o girassol padrão passou a ser o realista (botanico), a pedido da cliente; a chave mudou para não herdar o traço salvo. */
(()=>{const q=new URLSearchParams(location.search),h=document.documentElement;
  for(const [k,pad] of [['luz','dourada'],['girassol','nenhum']]){
    const v=q.get(k)||localStorage.getItem('mca5-'+k)||pad;localStorage.setItem('mca5-'+k,v);h.dataset[k]=v;}})();
const M=window.MCA;
const CFG={
  freteGratis:null,         // A CONFIRMAR com a cliente. Ex.: 300. Com null, a barra de frete grátis não aparece
  parcelas:null,            // A CONFIRMAR. Ex.: '3x'. Com null, o site fala só em Pix e cartão
  zap:'https://wa.me/553496959616' // número enviado pela Maria Fernanda em 11/12
};
const brl=v=>'R$ '+v.toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const linha=s=>M.linhas.find(l=>l.slug===s);
const prod=id=>{const p=M.produtos.find(x=>x.id===id);if(!p)return null;const t=M.tipos[p.tipo],l=linha(p.linha);
  return {...p,t,l,nome:`${t.nome} ${l.nome}`,preco:t.preco,img:`img/produtos/${p.id}.webp`,amb:`img/amb/${l.amb}.webp`,url:`produto.html?p=${p.id}`}};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];

const IC={
  busca:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
  conta:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  sacola:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  menu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  zap:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3a.5.5 0 0 0 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z"/></svg>'
};
const pag=document.body.dataset.pag||'';
const nav=[['loja.html','Aromas','loja'],['presente.html','Presentes','presente'],['noivas.html','Noivas e madrinhas','noivas'],['historia.html','Nossa história','hist']];

/* cartões sem página própria (bandejas e cúpulas): abrem o WhatsApp com a pergunta pronta */
const zapDe=t=>CFG.zap+'?text='+encodeURIComponent(`Oi! Quero saber mais sobre ${t}.`);
/* linhas da barra lateral. As três últimas ainda não têm produto no site: abrem o WhatsApp com a pergunta pronta */
const LINHAS9=[...M.linhas.map(l=>({nome:l.nome,foto:l.slug==='bamboo'?'linha-flat':l.amb,url:`loja.html?a=${l.slug}`})),
  ...[['Paixão em Chamas','box-rosas'],['Raízes','familia'],['Xodózinho','bebe']].map(l=>({nome:l[0],foto:l[1],zap:true,url:zapDe('a linha '+l[0])}))];

/* topo */
const topo=$('#topo');
if(topo){topo.outerHTML=`
<header class="topo" id="cab"><div class="w">
  <div class="topo-e"><button class="abre-bl" id="abre-menu" aria-label="Abrir menu" aria-expanded="false" aria-controls="painel">${IC.menu}<span>Menu</span></button>
  <nav class="menu" aria-label="Principal">${nav.map(n=>`<a href="${n[0]}"${pag===n[2]?' aria-current="page"':''}>${n[1]}</a>`).join('')}</nav></div>
  <a class="logo" href="index.html" aria-label="Maria Clara Aromas, início"><img src="img/amb/logo.webp" alt="Maria Clara Aromas" width="103" height="64"></a>
  <div class="acoes">
    <a class="btn btn-mel btn-m so-pc" href="quiz.html">Encontre seu aroma</a>
    <a class="ic so-pc" href="loja.html" aria-label="Buscar">${IC.busca}</a>
    <button class="ic" id="abre-sacola" aria-label="Abrir sacola">${IC.sacola}<span class="qtd" id="qtd"></span></button>
  </div>
</div></header>
<div class="bl" id="painel" tabindex="-1" role="dialog" aria-modal="true" aria-label="Menu" aria-hidden="true">
  <div class="bl-topo"><a href="index.html" aria-label="Maria Clara Aromas, início"><img src="img/amb/logo.webp" alt="" width="103" height="64"></a><button class="ic" id="fecha-menu" aria-label="Fechar menu">${IC.x}</button></div>
  <div class="bl-tela" data-tela="inicio">
    <nav class="bl-cartoes" aria-label="Seções">${[
      ['','Aromas','Nove fragrâncias autorais','mel','linha-flat'],
      ['loja.html','Produtos','Difusores, sprays, velas e mais','linho','prateleira'],
      [zapDe('as cúpulas de flores'),'Cúpulas de flores','Rosas sob o vidro','lilas','cupulas'],
      ['box-flower.html','Box Flower','Flores que ficam','rosa','box-sala'],
      ['presente.html','Presentes','Prontos para emocionar','manteiga','caixa-livro'],
      ['noivas.html','Noivas e madrinhas','Convites e lembranças','petala','noiva-veu-cel'],
      [zapDe('as bandejas'),'Bandejas','Para o lavabo e a sala','kraft','lavabo-lavanda'],
      ['historia.html','Nossa história','Conheça a Maria Clara','salvia','fundadora']].map(c=>{const t=c[0]?['a',`href="${c[0]}"${c[0].startsWith('http')?' target="_blank" rel="noopener"':''}`]:['button','data-abre="linhas"'];
      return `<${t[0]} ${t[1]} class="bl-c-${c[3]}"><span class="bl-txt"><b>${c[1]}</b>${c[2]}</span><span class="bl-img f-${c[4]}"><img src="img/menu/c-${c[4]}.webp" alt=""></span></${t[0]}>`;}).join('')}</nav>
  </div>
  <div class="bl-tela" data-tela="linhas" hidden>
    <button class="bl-volta" data-abre="inicio">Voltar</button><h2>Aromas</h2>
    <nav class="bl-arcos" aria-label="Linhas">${LINHAS9.map(l=>`<a href="${l.url}"${l.zap?' target="_blank" rel="noopener"':''}><img src="img/menu/l-${l.foto}.webp" alt="">${l.nome}</a>`).join('')}</nav>
    <a class="bl-tudo" href="loja.html">Ver todos os produtos</a>
  </div>
</div>`;}

/* rodapé */
const rod=$('#rodape');
if(rod){rod.outerHTML=`
<footer class="rodape"><div class="w">
  <div class="cols">
    <div><img src="img/amb/logo.webp" alt="Maria Clara Aromas" style="height:72px;width:auto"><p style="margin-top:16px;max-width:340px">Perfumaria autoral para casa. Feita à mão, com essência importada da França.</p></div>
    <div><h4>Aromas</h4><ul>${M.linhas.map(l=>`<li><a href="loja.html?a=${l.slug}">${l.nome}</a></li>`).join('')}</ul></div>
    <div><h4>Para você</h4><ul><li><a href="quiz.html">Encontre seu aroma</a></li><li><a href="cantinho.html">Monte seu cantinho</a></li><li><a href="presente.html">Encontre o presente ideal</a></li><li><a href="noivas.html">Noivas e madrinhas</a></li><li><a href="historia.html">Nossa história</a></li><li><a href="index.html#perguntas">Perguntas frequentes</a></li></ul></div>
    <div><h4>Fale com a gente</h4><ul><li><a href="${CFG.zap}" target="_blank" rel="noopener">WhatsApp da curadoria</a></li><li><a href="https://www.instagram.com/mariaclaraaromas/" target="_blank" rel="noopener">Instagram</a></li><li>Atendimento pelo WhatsApp</li></ul></div>
  </div>
  <div class="base"><span>© 2026 Maria Clara Aromas</span><span>Pix e cartão. Compra segura.</span></div>
</div></footer>
<a class="zap" href="${CFG.zap}" target="_blank" rel="noopener" aria-label="Falar com a curadoria pelo WhatsApp">${IC.zap}</a>`;}

/* sacola */
const S={get(){try{return JSON.parse(localStorage.getItem('mca-sacola'))||{itens:[],presente:false,msg:''}}catch(e){return{itens:[],presente:false,msg:''}}},
  set(s){localStorage.setItem('mca-sacola',JSON.stringify(s));desenha();}};
let removido=null;
document.body.insertAdjacentHTML('beforeend',`<div class="veu" id="veu"></div>
<aside class="gaveta" id="gaveta" role="dialog" aria-label="Sua sacola" aria-hidden="true">
  <div class="g-topo"><h2 class="serif" style="font-size:25px">Sua sacola <span class="mute" style="font-size:18px" id="g-n"></span></h2><button class="ic" id="fecha-sacola" aria-label="Fechar sacola">${IC.x}</button></div>
  <div id="g-frete"></div><div class="g-corpo" id="g-corpo"></div><div class="g-pe" id="g-pe"></div>
</aside><div class="aviso" id="aviso" role="status" aria-live="polite"></div>`);
const total=s=>s.itens.reduce((t,i)=>t+prod(i.id).preco*i.q,0);
const conta=s=>s.itens.reduce((t,i)=>t+i.q,0);
function desenha(){
  const s=S.get(),n=conta(s),q=$('#qtd');
  if(q){q.textContent=n||'';}
  $('#g-n').textContent=n?`(${n})`:'';
  const tot=total(s),falta=(CFG.freteGratis||0)-tot;
  $('#g-frete').innerHTML=n&&CFG.freteGratis?`<div class="frete">${falta>0?`Faltam <strong>${brl(falta)}</strong> para o frete grátis`:'<strong>Seu frete é grátis.</strong> Que bom!'}<div class="barra"><i style="width:${Math.min(100,tot/CFG.freteGratis*100)}%"></i></div></div>`:'';
  if(!n&&!removido){
    $('#g-corpo').innerHTML=`<div class="vazia"><img src="img/amb/vela-girassol.webp" alt="" style="width:140px;height:180px;object-fit:cover;border-radius:999px 999px 18px 18px"><h3>Sua sacola está vazia</h3><p class="mute">Que tal começar pelo aroma que é a sua cara?</p><a class="btn btn-p" href="quiz.html">Encontre seu aroma</a><a class="link" href="loja.html">Ver todos os produtos</a></div>`;
    $('#g-pe').innerHTML='';return;
  }
  const linhas=s.itens.map(i=>{const p=prod(i.id);return `<div class="item"><a href="${p.url}"><img src="${p.img}" alt=""></a><div class="i-txt"><div class="i-l1"><span>${p.nome}</span><b>${brl(p.preco*i.q)}</b></div><span class="small mute">${p.t.tam}</span><div class="i-l3"><div class="qtdbox"><button data-menos="${i.id}" aria-label="Diminuir">−</button><span>${i.q}</span><button data-mais="${i.id}" aria-label="Aumentar">+</button></div><button class="link small" data-tira="${i.id}" style="color:var(--tinta2)">Remover</button></div></div></div>`}).join('');
  const desf=removido?`<div class="desfeito"><span>${prod(removido.id).nome} saiu da sacola</span><button class="link" id="desfaz">Desfazer</button></div>`:'';
  // sugestão: mesmo aroma do primeiro item, formato que ainda não está na sacola
  let sug='';
  if(s.itens.length){const base=prod(s.itens[0].id);const op=['agua','spray','sabonete','difusor','vela'].map(t=>`${t}-${base.linha}`).find(id=>M.produtos.some(p=>p.id===id)&&!s.itens.some(i=>i.id===id));
    if(op){const p=prod(op);sug=`<div class="sugere"><img src="${p.img}" alt=""><div style="flex:1;min-width:0;line-height:1.35"><span class="small mute">Combina com o que você escolheu</span><br><b style="font-weight:600">${p.nome}</b><br><span class="small mute">${brl(p.preco)}</span></div><button class="btn btn-p btn-m" data-add="${p.id}" style="padding:0 18px">Adicionar</button></div>`;}}
  $('#g-corpo').innerHTML=desf+linhas+`<div class="presente"><label class="chk"><input type="checkbox" id="presente" ${s.presente?'checked':''}><span><strong>É para presente?</strong> <span class="small">Caixa especial e cartão escrito à mão</span></span></label>${s.presente?`<label class="small" style="display:flex;flex-direction:column;gap:6px">Mensagem do cartão<textarea class="campo" id="msg" rows="2" placeholder="Ex.: Para você sentir um abraço sempre que chegar em casa.">${s.msg||''}</textarea></label>`:''}</div>`+sug;
  $('#g-pe').innerHTML=n?`<div class="sub"><span>Subtotal</span><b>${brl(tot)}</b></div><p class="small mute" style="margin-top:-6px">No Pix ou no cartão${CFG.parcelas?` em até ${CFG.parcelas} sem juros`:''}. Frete confirmado pelo WhatsApp.</p><a class="btn btn-p btn-full" href="checkout.html">Finalizar compra</a><div class="selos"><span>Compra segura</span><span>Pix ou cartão</span><button class="link small" id="continua" style="color:var(--tinta2)">Continuar comprando</button></div>`:'';
}
function abre(){$('#gaveta').classList.add('on');$('#veu').classList.add('on');$('#gaveta').setAttribute('aria-hidden','false');document.body.style.overflow='hidden';setTimeout(()=>$('#fecha-sacola').focus(),300);}
/* a barra tem duas telas: o início e as 9 linhas */
const telaMenu=n=>$$('.bl-tela').forEach(t=>t.hidden=t.dataset.tela!==n);
/* enquanto a barra desliza (menos de meio segundo) o vídeo da abertura vira uma foto dele mesmo, já com a cor, a luz e o
   grão do CSS (.h-cena video, .hero2::before e .h-cena::after). Assim o navegador não recalcula os efeitos a cada quadro.
   Mudou um desses efeitos no CSS? Mude aqui também. Sem suporte a filter no canvas, fica o vídeo parado. */
let tMov,graoImg;
const fotoHero=()=>{const h=$('.hero2'),c=h&&$('.h-cena.on',h),v=c&&$('video',c);if(!v||v.readyState<2||getComputedStyle(c).opacity!=='1')return;
  if(h.getBoundingClientRect().bottom<=0)return;
  const cv=document.createElement('canvas'),x=cv.getContext('2d');if(!('filter' in x)||!graoImg||!graoImg.complete||!graoImg.naturalWidth)return;
  const W=h.clientWidth,H=h.clientHeight,k=Math.min(devicePixelRatio||1,1.5);cv.width=Math.round(W*k);cv.height=Math.round(H*k);cv.className='h-foto';x.scale(cv.width/W,cv.height/H);
  const e=Math.max(W/v.videoWidth,H/v.videoHeight),vw=v.videoWidth*e,vh=v.videoHeight*e;
  x.filter=getComputedStyle(v).filter;x.drawImage(v,(W-vw)/2,(H-vh)/2,vw,vh);x.filter='none';
  const g=205*Math.PI/180,sn=Math.sin(g),cs=-Math.cos(g),l=(Math.abs(W*sn)+Math.abs(H*cs))/2,gr=x.createLinearGradient(W/2-sn*l,H/2-cs*l,W/2+sn*l,H/2+cs*l);
  gr.addColorStop(0,'rgba(255,150,60,.6)');gr.addColorStop(.45,'rgba(255,170,90,.2)');gr.addColorStop(.75,'rgba(255,170,90,0)');
  x.globalCompositeOperation='soft-light';x.fillStyle=gr;x.fillRect(0,0,W,H);
  const m=new DOMMatrix(getComputedStyle(c,'::after').transform),t=document.createElement('canvas');t.width=t.height=Math.round(200*k);t.getContext('2d').drawImage(graoImg,0,0,t.width,t.height);
  const pt=x.createPattern(t,'repeat');pt.setTransform(new DOMMatrix().translate(m.e-W/2,m.f-H/2).scale(200/t.width));
  x.globalCompositeOperation='overlay';x.globalAlpha=.16;x.fillStyle=pt;x.fillRect(0,0,W,H);
  v.after(cv);h.classList.add('em-foto');};
const tiraFoto=()=>{$$('.h-foto').forEach(x=>x.remove());$$('.em-foto').forEach(x=>x.classList.remove('em-foto'));};
/* tira a foto, espera ela aparecer e só então move a barra (mover): o deslize começa sem tranco */
let vez=0;
const desliza=mover=>{const n=++vez,v=$('.h-cena.on video');clearTimeout(tMov);
  const anda=()=>{if(n!==vez)return;mover();tMov=setTimeout(()=>{tiraFoto();$$('video[data-volta]').forEach(x=>{delete x.dataset.volta;if(x.closest('.h-cena.on')&&!document.hidden)x.play().catch(()=>{});});},460);};
  if($('.h-foto'))return anda();
  if(v&&!v.paused){v.pause();v.dataset.volta=1;}
  fotoHero();if($('.h-foto')&&!document.hidden)requestAnimationFrame(()=>requestAnimationFrame(anda));else anda();};
{const c=$('.hero2 .h-cena');if(c){const b=getComputedStyle(c,'::after').backgroundImage;if(b.startsWith('url("')){graoImg=new Image();graoImg.src=b.slice(5,-2).replace(/\\(.)/g,'$1');}}}
function abreMenu(){const p=$('#painel'),sb=innerWidth-document.documentElement.clientWidth;document.body.style.paddingRight=sb?sb+'px':'';telaMenu('inicio');p.setAttribute('aria-hidden','false');$('#abre-menu').setAttribute('aria-expanded','true');document.body.style.overflow='hidden';
  desliza(()=>{p.classList.add('on');$('#veu').classList.add('on');p.focus({preventScroll:true});});}
function fecha(){const pn=$('#painel'),menu=pn&&pn.getAttribute('aria-hidden')==='false';if(menu){pn.setAttribute('aria-hidden','true');$('#abre-menu').setAttribute('aria-expanded','false');$('#abre-menu').focus({preventScroll:true});desliza(()=>{pn.classList.remove('on');$('#veu').classList.remove('on');});}else $('#veu').classList.remove('on');$('#gaveta').classList.remove('on');$('#gaveta').setAttribute('aria-hidden','true');document.body.style.overflow='';document.body.style.paddingRight='';removido=null;desenha();}
function adiciona(id,q=1,abrir=true){const s=S.get();const i=s.itens.find(x=>x.id===id);i?i.q+=q:s.itens.push({id,q});removido=null;S.set(s);
  const b=$('#qtd');if(b){b.classList.add('pulo');setTimeout(()=>b.classList.remove('pulo'),300);}
  if(abrir)abre();}
function aviso(t){const a=$('#aviso');a.textContent=t;a.classList.add('on');clearTimeout(aviso.t);aviso.t=setTimeout(()=>a.classList.remove('on'),2600);}
document.addEventListener('click',e=>{
  const t=e.target.closest('button,a');if(!t)return;
  if(t.id==='abre-sacola'){abre();}
  else if(t.id==='fecha-sacola'||t.id==='continua'||t.id==='fecha-menu'){fecha();}
  else if(t.id==='abre-menu'){abreMenu();}
  else if(t.dataset.abre){const de=t.closest('.bl-tela').dataset.tela,n=t.dataset.abre;telaMenu(n);$(n==='inicio'?`[data-tela="inicio"] [data-abre="${de}"]`:`[data-tela="${n}"] .bl-volta`).focus();}
  else if(t.dataset.add){e.preventDefault();adiciona(t.dataset.add);}
  else if(t.dataset.mais||t.dataset.menos){const s=S.get(),id=t.dataset.mais||t.dataset.menos,i=s.itens.find(x=>x.id===id);i.q+=t.dataset.mais?1:-1;if(i.q<1){removido={...i,q:1,pos:s.itens.indexOf(i)};s.itens=s.itens.filter(x=>x!==i);}S.set(s);}
  else if(t.dataset.tira){const s=S.get(),i=s.itens.find(x=>x.id===t.dataset.tira);removido={...i,pos:s.itens.indexOf(i)};s.itens=s.itens.filter(x=>x!==i);S.set(s);}
  else if(t.id==='desfaz'){const s=S.get();s.itens.splice(removido.pos,0,{id:removido.id,q:removido.q});removido=null;S.set(s);}
});
document.addEventListener('change',e=>{if(e.target.id==='presente'){const s=S.get();s.presente=e.target.checked;S.set(s);}});
document.addEventListener('input',e=>{if(e.target.id==='msg'){const s=S.get();s.msg=e.target.value;localStorage.setItem('mca-sacola',JSON.stringify(s));}});
$('#veu').addEventListener('click',fecha);
document.addEventListener('keydown',e=>{if(e.key==='Escape')fecha();
  /* com o menu aberto, o Tab não sai dele */
  const pn=$('#painel');if(e.key==='Tab'&&pn&&pn.classList.contains('on')){const f=$$('a,button',pn).filter(x=>x.offsetParent),u=f[f.length-1];
    if(e.shiftKey&&(document.activeElement===f[0]||document.activeElement===pn)){e.preventDefault();u.focus();}else if(!e.shiftKey&&document.activeElement===u){e.preventDefault();f[0].focus();}}});
desenha();

/* topo com linha ao rolar; revelar ao entrar */
const cab=$('#cab');addEventListener('scroll',()=>cab&&cab.classList.toggle('rolou',scrollY>10),{passive:true});
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('vis');io.unobserve(x.target);}}),{rootMargin:'0px 0px -8% 0px'});
const revela=()=>$$('.revela:not(.vis)').forEach(el=>io.observe(el));revela();

/* girassol nas margens (EM TESTE): só nas seções marcadas com data-gs="esq|dir" e só onde a margem
   da página tem espaço (o CSS decide). Ao entrar na tela o traço se desenha uma vez; depois, ao rolar,
   a cabeça gira alguns graus acompanhando a página, como o girassol seguindo a luz. */
(async()=>{
  const modo=document.documentElement.dataset.girassol,alvos=$$('[data-gs]');
  if(modo==='nenhum'||!alvos.length)return;
  /* 06/12: girassol de verdade (foto recortada), pedido de usar só elementos reais */
  if(modo==='foto'){const fl=alvos.map((sec,i)=>{const d=document.createElement('div');d.className='gs-margem gs-foto gs-'+sec.dataset.gs;d.setAttribute('aria-hidden','true');
      d.innerHTML=`<img src="img/tex/girassol-${i%2+1}.webp" alt="" loading="lazy">`;sec.classList.add('gs-sec');sec.prepend(d);return d;});
    const o2=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('on');o2.unobserve(x.target);}}),{rootMargin:'0px 0px -15% 0px'});
    fl.forEach(f=>o2.observe(f));if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    let pf=false;const bal=()=>{pf=false;const h=innerHeight;for(const f of fl){const r=f.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>h)continue;
      f.style.setProperty('--balanco',(Math.max(-1,Math.min(1,(r.top+r.height*.3-h/2)/(h/2)))*-3).toFixed(2)+'deg');}};
    addEventListener('scroll',()=>{if(!pf){pf=true;requestAnimationFrame(bal);}},{passive:true});bal();return;}
  let svg;try{svg=await(await fetch(`img/girassol-${{aquarela:'aquarela',traco:'traco'}[modo]||'botanico'}.svg`)).text();}catch(e){return;}
  const flores=alvos.map(sec=>{const d=document.createElement('div');d.className='gs-margem gs-'+sec.dataset.gs;d.setAttribute('aria-hidden','true');
    d.innerHTML=svg.replace(/<title>.*?<\/title>/,'');sec.classList.add('gs-sec');sec.prepend(d);
    if(modo==='traco')d.querySelectorAll('.caule,.folha,.petala,.nervura,.miolo').forEach((p,k)=>{p.setAttribute('pathLength','1');p.style.setProperty('--k',k);});return d;});
  const ob=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('on');ob.unobserve(x.target);}}),{rootMargin:'0px 0px -20% 0px'});
  flores.forEach(f=>ob.observe(f));
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  let pend=false;const gira=()=>{pend=false;const h=innerHeight;
    for(const f of flores){const r=f.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>h)continue;
      const p=Math.max(-1,Math.min(1,(r.top+r.height*.3-h/2)/(h/2)));
      f.style.setProperty('--gira',(p*-9).toFixed(2)+'deg');f.style.setProperty('--balanco',(p*-1.6).toFixed(2)+'deg');}};
  addEventListener('scroll',()=>{if(!pend){pend=true;requestAnimationFrame(gira);}},{passive:true});gira();
})();

/* 06/12: o envelope da "arte de presentear" fica em ciclo, como um gif: fechado, abre, a carta sobe, tempo para ler, desce, fecha.
   Só anima enquanto está na tela. */
const env=$('#envelope');
if(env){const oe=new IntersectionObserver(es=>es.forEach(x=>env.classList.toggle('on',x.isIntersecting)),{rootMargin:'0px 0px -20% 0px'});oe.observe(env);}

/* jardim: o campo anda devagar com a rolagem (paralaxe leve) */
const jd=$('.jd-campo');
if(jd&&!matchMedia('(prefers-reduced-motion:reduce)').matches){let pj=false;const mv=()=>{pj=false;const r=jd.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
  jd.style.setProperty('--px',((r.top+r.height/2-innerHeight/2)*-.08).toFixed(1)+'px');};addEventListener('scroll',()=>{if(!pj){pj=true;requestAnimationFrame(mv);}},{passive:true});mv();}

/* respiro: o girassol atravessa a faixa rolando, ligado à rolagem */
const rs=$('.respiro');
if(rs&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const fl=$('.rola',rs);let pr=false;
  const anda=()=>{pr=false;const r=rs.getBoundingClientRect(),h=innerHeight;if(r.bottom<-200||r.top>h+200)return;
    const t=Math.max(0,Math.min(1,(h-r.top)/(h+r.height)));const x=-180+t*(innerWidth+360);
    fl.style.transform=`translate(${x.toFixed(1)}px,-50%) rotate(${(x/(Math.PI*130)*180).toFixed(1)}deg)`;};
  addEventListener('scroll',()=>{if(!pr){pr=true;requestAnimationFrame(anda);}},{passive:true});addEventListener('resize',anda);anda();}

/* letra à mão sendo escrita: cada palavra se revela da esquerda para a direita, no ritmo das letras.
   data-escreve: escreve uma vez ao aparecer. data-escreve="ciclo": acompanha o ciclo do envelope (começa em data-ini segundos). */
$$('[data-escreve]').forEach(el=>{const ciclo=el.dataset.escreve==='ciclo';let t=ciclo?+(el.dataset.ini||0):0;
  el.innerHTML=el.textContent.trim().split(/(\s+)/).map(p=>{if(/^\s+$/.test(p))return p;const d=t;const dur=Math.max(.22,p.length*.07);t+=dur+.06;
    return `<span class="esc-p" style="--d:${d.toFixed(2)}s;--t:${dur.toFixed(2)}s">${p}</span>`;}).join('');
  el.setAttribute('aria-label',el.textContent);el.classList.add(ciclo?'esc-ciclo':'esc-uma');
  if(!ciclo){const o=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){el.classList.add('escrito');o.disconnect();}}),{rootMargin:'0px 0px -12% 0px'});o.observe(el);}});

/* botões que abrem o WhatsApp da curadoria com a mensagem já escrita */
$$('[data-zap]').forEach(a=>{a.href=CFG.zap+'?text='+encodeURIComponent(a.dataset.zap);a.target='_blank';a.rel='noopener';});

/* hero em vídeo, como a Tania Bulhões: 3 cenas, cada uma com um texto pequeno, o título e um link embaixo.
   Só o vídeo da cena atual carrega; sem movimento reduzido, ficam as fotos. */
const hs=$('.hero2');
if(hs){const cenas=[...hs.querySelectorAll('.h-cena')],pts=[...hs.querySelectorAll('.pontos button')];let at=0,tm;
  const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,cel=matchMedia('(max-width:860px)').matches;
  if(cel)cenas.forEach(c=>{const v=c.querySelector('video');if(v&&v.dataset.posterCel)v.poster=v.dataset.posterCel;});
  const vai=i=>{clearTimeout(tm);cenas.forEach((c,k)=>{c.classList.toggle('on',k===i);c.setAttribute('aria-hidden',k!==i);
      c.querySelectorAll('a').forEach(a=>a.tabIndex=k===i?0:-1);const v=c.querySelector('video');
      if(!v)return;if(k===i&&!calmo){if(!v.src)v.src=(cel&&v.dataset.srcCel)||v.dataset.src;v.currentTime=0;v.play().catch(()=>{});}else v.pause();});
    pts.forEach((b,k)=>b.setAttribute('aria-current',k===i));at=i;
    if(!calmo)tm=setTimeout(()=>vai((at+1)%cenas.length),10000);};
  pts.forEach((b,k)=>b.addEventListener('click',()=>vai(k)));
  document.addEventListener('visibilitychange',()=>{const v=cenas[at].querySelector('video');if(v)document.hidden?v.pause():v.play().catch(()=>{});});
  vai(0);}

/* Noivas: os arcos que abrem. Um fica sempre aberto */
$$('.ca-abre').forEach(b=>b.addEventListener('click',()=>{const a=b.closest('.ca-arco');
  $$('.ca-arco').forEach(x=>{x.classList.toggle('on',x===a);$('.ca-abre',x).setAttribute('aria-expanded',x===a);});
  $('.ca-btn',a).focus({preventScroll:true});}));
$$('a[data-zap]').forEach(a=>{a.href=zapDe(a.dataset.zap);a.target='_blank';a.rel='noopener';});

/* card de produto (o mesmo em todo o site) */
function card(id){const p=prod(id);return `<article class="card" data-linha="${p.linha}" data-tipo="${p.tipo}">
  <a class="foto" href="${p.url}" tabindex="-1" aria-hidden="true"><img src="${p.img}" alt="" loading="lazy"><img class="alt" src="${p.amb}" alt="" loading="lazy"></a>
  <a class="nome" href="${p.url}">${p.nome}</a>
  <span class="notas">${p.l.familia}, ${p.t.tam}</span>
  <span class="preco">${brl(p.preco)}</span><span class="parc">${CFG.parcelas?`ou ${CFG.parcelas} sem juros`:"no Pix ou no cartão"}</span>
  <button class="btn btn-p btn-m" data-add="${p.id}">Adicionar</button></article>`;}

/* mensagens prontas no WhatsApp: novidades e pedido (22/12) */
const zapMsg=t=>window.open(CFG.zap+'?text='+encodeURIComponent(t),'_blank','noopener');
const news=$('#news');if(news)news.addEventListener('submit',e=>{e.preventDefault();zapMsg('Oi! Quero receber os lançamentos e as histórias da Maria Clara Aromas. Meu e-mail: '+$('#em').value.trim());news.reset();});

window.MC={zapMsg,M,CFG,brl,linha,prod,card,adiciona,abre,aviso,revela,S,total,conta,$,$$,IC};
})();

/* 07/12 · babados do quiz acompanham a rolagem (pedido do Vinícius): até 200px para cada lado */
(()=>{const s=document.querySelector('.quiz-sec');if(!s||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  let pend=false;const f=()=>{pend=false;const r=s.getBoundingClientRect(),vh=innerHeight;
    if(r.bottom<-200||r.top>vh+200)return;
    const p=((vh-r.top)/(vh+r.height))*2-1;   /* -1 quando entra por baixo, 1 quando sai por cima */
    s.style.setProperty('--rola',(Math.max(-1,Math.min(1,p))*200).toFixed(1));};
  addEventListener('scroll',()=>{if(!pend){pend=true;requestAnimationFrame(f);}},{passive:true});f();})();
