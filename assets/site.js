/* Maria Clara Aromas · motor comum: topo, rodapé, sacola, cards, avisos.
   Tudo é simulado: nada é enviado a lugar nenhum. A sacola fica no navegador (localStorage). */
(function(){
/* EM TESTE (05/12): luz de fim de tarde no hero (aprovada) e girassol desenhado nas margens.
   Trocar pela URL, fica guardado: ?luz=dourada|antes  ?girassol=traco|aquarela|nenhum */
(()=>{const q=new URLSearchParams(location.search),h=document.documentElement;
  for(const [k,pad] of [['luz','dourada'],['girassol','traco']]){
    const v=q.get(k)||localStorage.getItem('mca2-'+k)||pad;localStorage.setItem('mca2-'+k,v);h.dataset[k]=v;}})();
const M=window.MCA;
const CFG={
  freteGratis:300,          // A CONFIRMAR com a cliente (valor provisório para a barra funcionar)
  parcelas:'[X]x',          // A CONFIRMAR
  zap:'https://wa.me/5534998669804'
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
const nav=[['loja.html','Aromas','loja'],['loja.html?t=difusor','Difusores','dif'],['noivas.html','Noivas e madrinhas','noivas'],['index.html#historia','Nossa história','hist']];

/* topo */
const topo=$('#topo');
if(topo){topo.outerHTML=`
<div class="faixa"><div class="w"><span>Entrega para todo o Brasil</span><span>Pix com aprovação na hora</span><span>Em até ${CFG.parcelas} sem juros</span></div></div>
<header class="topo" id="cab"><div class="w">
  <nav class="menu" aria-label="Principal">${nav.map(n=>`<a href="${n[0]}"${pag===n[2]?' aria-current="page"':''}>${n[1]}</a>`).join('')}</nav>
  <button class="ic so-cel" id="abre-menu" aria-label="Abrir menu">${IC.menu}</button>
  <a class="logo" href="index.html" aria-label="Maria Clara Aromas, início"><img src="img/amb/logo.webp" alt="Maria Clara Aromas" width="103" height="64"></a>
  <div class="acoes">
    <a class="btn btn-mel btn-m so-pc" href="quiz.html">Encontre seu aroma</a>
    <a class="ic so-pc" href="loja.html" aria-label="Buscar">${IC.busca}</a>
    <button class="ic" id="abre-sacola" aria-label="Abrir sacola">${IC.sacola}<span class="qtd" id="qtd"></span></button>
  </div>
</div></header>
<div class="painel" id="painel" role="dialog" aria-label="Menu" aria-hidden="true">
  <div style="display:flex;justify-content:space-between;align-items:center"><img src="img/amb/logo.webp" alt="" style="height:46px"><button class="ic" id="fecha-menu" aria-label="Fechar menu" style="background:var(--linho)">${IC.x}</button></div>
  <nav>${nav.map(n=>`<a href="${n[0]}">${n[1]}</a>`).join('')}<a href="cantinho.html">Monte seu cantinho</a></nav>
  <a class="btn btn-mel btn-full" href="quiz.html" style="margin-top:16px">Encontre seu aroma</a>
  <a class="btn btn-verde btn-full" href="${CFG.zap}" target="_blank" rel="noopener">Falar com a curadoria</a>
</div>`;}

/* rodapé */
const rod=$('#rodape');
if(rod){rod.outerHTML=`
<footer class="rodape"><div class="w">
  <div class="cols">
    <div><img src="img/amb/logo.webp" alt="Maria Clara Aromas" style="height:72px;width:auto"><p style="margin-top:16px;max-width:340px">Perfumaria autoral para casa. Feita à mão, com essência importada da França.</p></div>
    <div><h4>Aromas</h4><ul>${M.linhas.map(l=>`<li><a href="loja.html?a=${l.slug}">${l.nome}</a></li>`).join('')}</ul></div>
    <div><h4>Para você</h4><ul><li><a href="quiz.html">Encontre seu aroma</a></li><li><a href="cantinho.html">Monte seu cantinho</a></li><li><a href="noivas.html">Noivas e madrinhas</a></li><li><a href="index.html#perguntas">Perguntas frequentes</a></li></ul></div>
    <div><h4>Fale com a gente</h4><ul><li><a href="${CFG.zap}" target="_blank" rel="noopener">WhatsApp da curadoria</a></li><li><a href="https://www.instagram.com/mariaclara.aromas/" target="_blank" rel="noopener">Instagram</a></li><li>Atendimento de segunda a sábado [horário]</li></ul></div>
  </div>
  <div class="base"><span>© 2026 Maria Clara Aromas. CNPJ [a confirmar]</span><span>Pix e cartão. Compra segura.</span></div>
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
  const tot=total(s),falta=CFG.freteGratis-tot;
  $('#g-frete').innerHTML=n?`<div class="frete">${falta>0?`Faltam <strong>${brl(falta)}</strong> para o frete grátis`:'<strong>Seu frete é grátis.</strong> Que bom!'}<div class="barra"><i style="width:${Math.min(100,tot/CFG.freteGratis*100)}%"></i></div></div>`:'';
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
  $('#g-corpo').innerHTML=desf+linhas+`<div class="presente"><label class="chk"><input type="checkbox" id="presente" ${s.presente?'checked':''}><span><strong>É para presente?</strong> <span class="small">Caixa especial e cartão escrito à mão [valor a confirmar]</span></span></label>${s.presente?`<label class="small" style="display:flex;flex-direction:column;gap:6px">Mensagem do cartão<textarea class="campo" id="msg" rows="2" placeholder="Ex.: Para você sentir um abraço sempre que chegar em casa.">${s.msg||''}</textarea></label>`:''}</div>`+sug;
  $('#g-pe').innerHTML=n?`<div class="sub"><span>Subtotal</span><b>${brl(tot)}</b></div><p class="small mute" style="margin-top:-6px">No Pix ou em até ${CFG.parcelas} sem juros. Frete calculado no próximo passo.</p><a class="btn btn-p btn-full" href="checkout.html">Finalizar compra</a><div class="selos"><span>Compra segura</span><span>Pix aprovado na hora</span><button class="link small" id="continua" style="color:var(--tinta2)">Continuar comprando</button></div>`:'';
}
function abre(){$('#gaveta').classList.add('on');$('#veu').classList.add('on');$('#gaveta').setAttribute('aria-hidden','false');document.body.style.overflow='hidden';setTimeout(()=>$('#fecha-sacola').focus(),300);}
function fecha(){$('#gaveta').classList.remove('on');$('#painel')&&$('#painel').classList.remove('on');$('#veu').classList.remove('on');$('#gaveta').setAttribute('aria-hidden','true');document.body.style.overflow='';removido=null;desenha();}
function adiciona(id,q=1,abrir=true){const s=S.get();const i=s.itens.find(x=>x.id===id);i?i.q+=q:s.itens.push({id,q});removido=null;S.set(s);
  const b=$('#qtd');if(b){b.classList.add('pulo');setTimeout(()=>b.classList.remove('pulo'),300);}
  if(abrir)abre();}
function aviso(t){const a=$('#aviso');a.textContent=t;a.classList.add('on');clearTimeout(aviso.t);aviso.t=setTimeout(()=>a.classList.remove('on'),2600);}
document.addEventListener('click',e=>{
  const t=e.target.closest('button,a');if(!t)return;
  if(t.id==='abre-sacola'){abre();}
  else if(t.id==='fecha-sacola'||t.id==='continua'||t.id==='fecha-menu'){fecha();}
  else if(t.id==='abre-menu'){$('#painel').classList.add('on');$('#veu').classList.add('on');}
  else if(t.dataset.add){e.preventDefault();adiciona(t.dataset.add);}
  else if(t.dataset.mais||t.dataset.menos){const s=S.get(),id=t.dataset.mais||t.dataset.menos,i=s.itens.find(x=>x.id===id);i.q+=t.dataset.mais?1:-1;if(i.q<1){removido={...i,q:1,pos:s.itens.indexOf(i)};s.itens=s.itens.filter(x=>x!==i);}S.set(s);}
  else if(t.dataset.tira){const s=S.get(),i=s.itens.find(x=>x.id===t.dataset.tira);removido={...i,pos:s.itens.indexOf(i)};s.itens=s.itens.filter(x=>x!==i);S.set(s);}
  else if(t.id==='desfaz'){const s=S.get();s.itens.splice(removido.pos,0,{id:removido.id,q:removido.q});removido=null;S.set(s);}
});
document.addEventListener('change',e=>{if(e.target.id==='presente'){const s=S.get();s.presente=e.target.checked;S.set(s);}});
document.addEventListener('input',e=>{if(e.target.id==='msg'){const s=S.get();s.msg=e.target.value;localStorage.setItem('mca-sacola',JSON.stringify(s));}});
$('#veu').addEventListener('click',fecha);
document.addEventListener('keydown',e=>{if(e.key==='Escape')fecha();});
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
  let svg;try{svg=await(await fetch(`img/girassol-${modo==='aquarela'?'aquarela':'traco'}.svg`)).text();}catch(e){return;}
  const flores=alvos.map(sec=>{const d=document.createElement('div');d.className='gs-margem gs-'+sec.dataset.gs;d.setAttribute('aria-hidden','true');
    d.innerHTML=svg.replace(/<title>.*?<\/title>/,'');sec.classList.add('gs-sec');sec.prepend(d);
    d.querySelectorAll('.caule,.folha,.petala,.nervura,.miolo').forEach((p,k)=>{p.setAttribute('pathLength','1');p.style.setProperty('--k',k);});return d;});
  const ob=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('on');ob.unobserve(x.target);}}),{rootMargin:'0px 0px -20% 0px'});
  flores.forEach(f=>ob.observe(f));
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  let pend=false;const gira=()=>{pend=false;const h=innerHeight;
    for(const f of flores){const r=f.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>h)continue;
      const p=Math.max(-1,Math.min(1,(r.top+r.height*.3-h/2)/(h/2)));
      f.style.setProperty('--gira',(p*-9).toFixed(2)+'deg');f.style.setProperty('--balanco',(p*-1.6).toFixed(2)+'deg');}};
  addEventListener('scroll',()=>{if(!pend){pend=true;requestAnimationFrame(gira);}},{passive:true});gira();
})();

/* card de produto (o mesmo em todo o site) */
function card(id){const p=prod(id);return `<article class="card" data-linha="${p.linha}" data-tipo="${p.tipo}">
  <a class="foto" href="${p.url}" tabindex="-1" aria-hidden="true"><img src="${p.img}" alt="" loading="lazy"><img class="alt" src="${p.amb}" alt="" loading="lazy"></a>
  <a class="nome" href="${p.url}">${p.nome}</a>
  <span class="notas">${p.l.familia}, ${p.t.tam}</span>
  <span class="preco">${brl(p.preco)}</span><span class="parc">ou ${CFG.parcelas} sem juros</span>
  <button class="btn btn-p btn-m" data-add="${p.id}">Adicionar à sacola</button></article>`;}

window.MC={M,CFG,brl,linha,prod,card,adiciona,abre,aviso,revela,S,total,conta,$,$$,IC};
})();
