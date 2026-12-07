/* Biblioteca da Maria Clara (06/12, 3ª rodada): estante com lombadas de livros antigos de verdade (fotos), não desenhadas.
   Cinco livros têm título e abrem um capítulo da marca; os outros são da estante, para ela parecer uma biblioteca real.
   Usada no início (seção "Por que um girassol") e na página historia.html. */
(function(){
const {$,IC}=MC;const alvo=document.querySelector('[data-estante]');if(!alvo)return;
const L=[
 {n:'I',t:'Como tudo começou',lb:'O começo',c:'#6F4433',l:84,a:350,img:'fundadora',ep:'“O que você sente hoje pode te encontrar de novo amanhã, através do aroma.”',
  txt:['A Maria Clara Aromas nasce do entendimento de que cada pessoa carrega histórias, memórias e emoções únicas, e de que os aromas têm o poder de acessá-las de forma profunda e verdadeira.',
       'Cada fragrância é criada pela perfumista fundadora da marca, a Maria Clara. Existe um cuidado genuíno em cada detalhe, da criação do produto à forma como a gente conversa com você.',
       '[A história do começo: o ano, a cidade e o primeiro aroma criado. A confirmar com a Maria Fernanda.]']},
 {n:'II',t:'Por que um girassol',lb:'O girassol',c:'#A9782F',l:76,a:322,img:'vela-girassol',ep:'“Cada fragrância carrega uma história que só você pode sentir.”',
  txt:['O girassol é o símbolo da marca e também o nome do nosso aroma mais amado. Ele é associado à luz, à energia e à positividade: sua natureza de sempre buscar o sol é o que a gente quer fazer por você, levar para aquilo que faz sentir bem, acolhida e conectada.',
       'Mesmo em dias nublados, quando a luz não está visível, os girassóis se voltam uns para os outros em busca de energia. É conexão, apoio e troca. É o que está no centro da Maria Clara Aromas.']},
 {n:'III',t:'A arte da perfumaria',lb:'A perfumaria',c:'#3D4A35',l:92,a:372,img:'linha-flat',ep:'“Não criamos aromas. Criamos presença.”',
  list:[['100% autorais','Todas as fragrâncias são criadas pela nossa perfumista.'],['25% de concentração','Enquanto o mercado trabalha com cerca de 18%.'],['Essências da França','Todas importadas, de altíssima qualidade.'],['Feito à mão','Natural, artesanal e em pequenos lotes. Tudo o que a gente faz é exclusivo.']]},
 {n:'IV',t:'Cuidar também é perfumar',lb:'A nossa missão',c:'#B5675E',l:72,a:334,img:'sentindo',ep:'“Perfumar é eternizar um instante.”',
  txt:['Nossa missão é despertar emoções e memórias através de experiências sensoriais, transformando momentos simples em instantes significativos de cuidado, presença e afeto.',
       'E o nosso sonho é ser referência nacional em experiências sensoriais afetivas: reconhecida por tocar as pessoas através dos aromas e pela excelência em cada detalhe, do produto ao atendimento.']},
 {n:'V',t:'O que a gente acredita',lb:'Os valores',c:'#5B6B47',l:80,a:356,img:'caixa-livro',ep:'“A memória tem perfume.”',
  list:[['Afeto como essência','Tudo nasce do sentimento. A marca existe para tocar, acolher e criar conexão.'],['Cuidado nos detalhes','Da fragrância à embalagem, cada elemento importa.'],['Memória e significado','Produtos que carregam histórias e despertam lembranças.'],['Elegância natural','Sofisticação sem excesso, beleza com leveza e verdade.'],['Intencionalidade','Nada é feito por acaso. Cada escolha tem propósito.']]}
];
/* ordem da estante: [arquivo da lombada, capítulo (índice em L) ou null, altura relativa, tinta (ouro|tinta)] */
const E=[['l-orn-1',null,.96],['l-couro-claro-1',0,.9,'ouro'],['l-fino',null,.84],['l-velino-1',1,1,'tinta'],['l-orn-2',null,.96],['l-couro-escuro-2',2,.93,'ouro'],
  ['l-ripae',null,.99],['l-couro-claro-2',3,.88,'ouro'],['l-orn-3',null,.95],['l-couro-escuro-1',4,.97,'ouro'],['l-velino-2',null,.9],['l-couro-escuro-3',null,.86]];
const W={'l-orn-1':167,'l-couro-claro-1':172,'l-fino':57,'l-velino-1':148,'l-orn-2':156,'l-couro-escuro-2':241,'l-ripae':207,'l-couro-claro-2':201,'l-orn-3':159,'l-couro-escuro-1':236,'l-velino-2':112,'l-couro-escuro-3':235};
alvo.innerHTML=`<div class="er-livros">${E.map(([f,c,h,t])=>{const st=`--h:${h};--w:${(W[f]/760).toFixed(4)};background-image:url(img/livros/${f}.webp)`;
  if(c===null)return `<span class="er-livro er-deco${['l-fino','l-velino-2'].includes(f)?'':' so-pc'}" style="${st}" aria-hidden="true"></span>`;
  const l=L[c];return `<button class="er-livro er-cap er-${t}${f.includes('claro')?' er-escuro':''}" style="${st}" data-i="${c}" aria-label="Abrir o capítulo ${l.n}: ${l.t}"><span class="er-num">${l.n}</span><span class="er-tit">${l.lb}</span></button>`;}).join('')}</div>
  <div class="er-tabua" aria-hidden="true"></div>`;
const ab=document.createElement('div');ab.className='aberto';ab.id='aberto';ab.setAttribute('role','dialog');ab.setAttribute('aria-modal','true');ab.setAttribute('aria-hidden','true');ab.setAttribute('aria-labelledby','l-tit');
ab.innerHTML='<div class="fundo-v" id="fundo-v"></div><div class="paginas" id="paginas"></div>';document.body.appendChild(ab);
let atual=0,quem=null,altMax=0;
function html(i){const l=L[i];
  return `<button class="ic fecha-l" id="fecha-l" aria-label="Fechar o livro">${IC.x}</button>
   <div class="pag pag-e"><span class="cap">Capítulo ${l.n}</span><h2 id="l-tit">${l.t}</h2><span class="foto-l"><img src="img/amb/${l.img}.webp" alt=""></span><span class="folio">${2*i+1}</span></div>
   <div class="pag pag-d"><p class="epigrafe">${l.ep}</p>
     ${l.txt?l.txt.map((t,k)=>`<p${k===0?' class="capitular"':''}>${t}</p>`).join(''):`<ul>${l.list.map(x=>`<li><b>${x[0]}</b>${x[1]}</li>`).join('')}</ul>`}
     <div class="nav-l">${i>0?`<button class="link" data-ir="${i-1}">Capítulo ${L[i-1].n}</button>`:'<span></span>'}${i<L.length-1?`<button class="link" data-ir="${i+1}">Capítulo ${L[i+1].n}: ${L[i+1].t}</button>`:`<a class="link" href="loja.html">Conhecer os aromas</a>`}</div><span class="folio">${2*i+2}</span></div>`;}
/* o livro tem a altura do capítulo mais longo (mede todos uma vez) e, se a tela for baixa, encolhe por inteiro: nunca aparece barra de rolagem */
function ajusta(P){if(matchMedia('(max-width:860px)').matches){P.style.height='';P.style.setProperty('--esc',1);return;}
  if(!altMax){const m=document.createElement('div');m.className='paginas';m.style.cssText='position:absolute;visibility:hidden;left:-9999px;top:0;height:auto;width:'+P.offsetWidth+'px';document.body.appendChild(m);
    L.forEach((_,k)=>{m.innerHTML=html(k);altMax=Math.max(altMax,m.getBoundingClientRect().height);});m.remove();altMax=Math.ceil(altMax);}
  P.style.height=altMax+'px';P.style.setProperty('--esc',Math.min(1,(innerHeight-40)/altMax).toFixed(3));}
addEventListener('resize',()=>{const P=document.getElementById('paginas');altMax=0;if(P&&ab.classList.contains('on'))ajusta(P);});
function abre(i,dir){const P=$('#paginas'),virando=dir&&ab.classList.contains('on')&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
  const velhaE=virando&&P.querySelector('.pag-e').cloneNode(true),velhaD=virando&&P.querySelector('.pag-d').cloneNode(true);
  atual=i;const l=L[i];quem=quem||document.activeElement;
  P.innerHTML=html(i);ajusta(P);
  if(virando){vira(P,dir,velhaE,velhaD);return;}
  ab.classList.remove('on');void ab.offsetWidth;ab.classList.add('on');ab.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
  if(!dir&&!matchMedia('(max-width:860px),(prefers-reduced-motion:reduce)').matches)capa(P,l);
  setTimeout(()=>$('#fecha-l').focus(),200);}
/* abrir o livro: a capa de couro, com o título a ouro, gira pela lombada e revela as páginas */
function capa(P,l){const pd=P.querySelector('.pag-d'),pe=P.querySelector('.pag-e');
  /* como num livro de verdade (pedido do Vinícius 07/12):
     1) a capa de couro gira pela lombada; o avesso dela é a guarda de papel marmorizado, que assenta à esquerda;
     2) à direita fica a folha de rosto; 3) a folha de rosto vira e o verso dela é a página do capítulo. */
  const caixa=el=>({left:el.offsetLeft+'px',top:el.offsetTop+'px',width:el.offsetWidth+'px',height:el.offsetHeight+'px'});
  const rosto=document.createElement('div');rosto.className='folha-fixa rosto-fixo';rosto.setAttribute('aria-hidden','true');Object.assign(rosto.style,caixa(pd));
  const rostoHTML=`<div class="pag lado rosto"><span class="rosto-marca">Maria Clara Aromas</span><span class="rosto-bib">A biblioteca</span><span class="rosto-fio"></span><span class="rosto-cap">Capítulo ${l.n}</span><span class="rosto-tit">${l.t}</span></div>`;
  rosto.innerHTML=rostoHTML;
  const f=document.createElement('div');f.className='folha folha-f folha-capa';f.setAttribute('aria-hidden','true');Object.assign(f.style,caixa(pd));
  f.innerHTML=`<div class="lado frente capa-couro"><span class="capa-cap">Capítulo ${l.n}</span><span class="capa-tit">${l.t}</span><span class="capa-marca">Maria Clara Aromas</span></div><div class="lado verso guarda"></div>`;
  P.classList.add('abrindo');P.append(rosto,f);
  setTimeout(()=>{void f.offsetWidth;f.classList.add('vai');},350);
  setTimeout(()=>{ /* vira a folha de rosto */
    const g=document.createElement('div');g.className='folha folha-f folha-rosto';g.setAttribute('aria-hidden','true');Object.assign(g.style,caixa(pd));
    const v=pe.cloneNode(true);v.classList.add('lado','verso');g.innerHTML=rostoHTML.replace('class="pag lado rosto"','class="pag lado frente rosto"');g.appendChild(v);
    P.appendChild(g);rosto.remove();void g.offsetWidth;g.classList.add('vai');
    setTimeout(()=>{P.classList.remove('abrindo');f.remove();g.remove();},1000);},1500);}
/* virar a página como num livro de verdade: a folha gira pela dobra do meio.
   Para a frente: a página direita antiga vira e mostra no verso a nova página esquerda. Para trás, o contrário.
   No celular (uma página só), a página nova desliza de lado. */
function vira(P,dir,velhaE,velhaD){
  if(matchMedia('(max-width:860px)').matches){P.classList.remove('desliza-f','desliza-t');void P.offsetWidth;P.classList.add(dir>0?'desliza-f':'desliza-t');P.scrollTop=0;return;}
  const alvo=P.querySelector(dir>0?'.pag-d':'.pag-e'),nova=P.querySelector(dir>0?'.pag-e':'.pag-d').cloneNode(true);
  const f=document.createElement('div');f.className='folha '+(dir>0?'folha-f':'folha-t');f.setAttribute('aria-hidden','true');
  /* medidas de layout (offset*), que não mudam quando o livro está encolhido para caber na tela */
  Object.assign(f.style,{left:alvo.offsetLeft+'px',top:alvo.offsetTop+'px',width:alvo.offsetWidth+'px',height:alvo.offsetHeight+'px'});
  const frente=dir>0?velhaD:velhaE;frente.classList.add('lado','frente');nova.classList.add('lado','verso');
  f.append(frente,nova);P.appendChild(f);
  /* do outro lado, a página antiga continua parada até a folha cair por cima dela */
  const fica=P.querySelector(dir>0?'.pag-e':'.pag-d'),velha=(dir>0?velhaE:velhaD);velha.classList.add('lado');
  const c=document.createElement('div');c.className='folha-fixa';c.setAttribute('aria-hidden','true');
  Object.assign(c.style,{left:fica.offsetLeft+'px',top:fica.offsetTop+'px',width:fica.offsetWidth+'px',height:fica.offsetHeight+'px'});c.appendChild(velha);P.appendChild(c);
  void f.offsetWidth;f.classList.add('vai');setTimeout(()=>c.remove(),430);setTimeout(()=>f.remove(),1000);}
function fecha(){ab.classList.remove('on');ab.setAttribute('aria-hidden','true');document.body.style.overflow='';if(quem){quem.focus();quem=null;}}
alvo.addEventListener('click',e=>{const b=e.target.closest('.er-cap');if(b)abre(+b.dataset.i);});
$('#paginas').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if(t.id==='fecha-l')fecha();else if(t.dataset.ir)abre(+t.dataset.ir,+t.dataset.ir>atual?1:-1);});
$('#fundo-v').onclick=fecha;
document.addEventListener('keydown',e=>{if(!ab.classList.contains('on'))return;if(e.key==='Escape')fecha();if(e.key==='ArrowRight'&&atual<L.length-1)abre(atual+1,1);if(e.key==='ArrowLeft'&&atual>0)abre(atual-1,-1);});
})();
