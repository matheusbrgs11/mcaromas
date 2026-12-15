/* Biblioteca da Maria Clara (06/12, 3ª rodada): estante com lombadas de livros antigos de verdade (fotos), não desenhadas.
   Quatro livros têm título e abrem um capítulo da marca (textos da Maria Clara e da Maria Fernanda, 08/12); os outros são da estante, para ela parecer uma biblioteca real.
   Usada no início (seção "Por que um girassol") e na página historia.html. */
(function(){
const {$,IC}=MC;const alvo=document.querySelector('[data-estante]');if(!alvo)return;
const L=[
 {n:'I',t:'A primeira história',lb:'O começo',por:'Maria Clara',c:'#6F4433',l:84,a:350,img:'fundadora',ep:'“A memória tem perfume.”',
  txt:['A casa da minha mãe vivia em flor. No jardim, ela cultivava rosas, alecrim e tantas outras plantas perfumadas, e eu cresci entre elas, ajudando a cuidar de cada canteiro. Desde cedo tive o olfato apurado: percebia os aromas à distância, mas gostava mesmo era de me aproximar das flores para descobrir a fragrância única de cada uma.',
       'Quando minha mãe partiu, ficou um vazio difícil de traduzir em palavras. Em meio à saudade, as lembranças da infância passaram a me visitar com frequência: a casa dela, o jardim e aqueles perfumes que, mesmo depois de tudo, continuavam a me trazer para perto dela.',
       'Foi assim que nasceu o desejo de criar perfumes: transformar a saudade em algo belo e prestar uma homenagem à minha mãe. Talvez, se ela ainda estivesse aqui, eu tivesse levado mais tempo para encontrar coragem. Depois da sua partida, esse sonho ganhou força e, pouco a pouco, tornou-se a Maria Clara Aromas.',
       'Hoje, cada fragrância que crio carrega um pouco daquele jardim, para que a sua casa também guarde memórias que merecem ser sentidas.']},
 {n:'II',t:'De mãe para filha',lb:'Mãe e filha',por:'Maria Fernanda',c:'#B5675E',l:76,a:322,img:'familia',ep:'“O que você sente hoje pode te encontrar de novo amanhã, através do aroma.”',
  txt:['Quando minha mãe me convidou para ser sua sócia, eu quis estar ao lado dela desde o primeiro passo. Queria viver aquele sonho com ela e ajudar a construir algo capaz de tocar outras pessoas. Hoje compreendo que, naquele convite, havia também um chamado de Deus. Foi ali que encontrei o meu propósito.',
       'Minha mãe sempre foi minha melhor amiga. Agora, a cada conquista da marca, a parte mais bonita é poder olhar para ela e dizer: “Mãe, nós conseguimos.” Ela e minha avó são as duas mulheres mais importantes da minha vida, e construir algo ao lado de uma para homenagear a outra é uma das maiores alegrias que já vivi.',
       'Há dias em que eu gostaria muito de contar à minha avó o que floresceu da saudade que sentimos dela. Eu contaria que o sonho da filha dela se tornou também o meu. E que, enquanto minha mãe e eu estivermos criando juntas, a memória dela seguirá viva em cada criação nossa.']},
 {n:'III',t:'Por que o girassol?',lb:'O girassol',por:'Maria Clara',c:'#A9782F',l:92,a:372,img:'vela-girassol',ep:'“Cada fragrância carrega uma história que só você pode sentir.”',
  txt:['O girassol sempre foi a minha flor preferida. Costumo dizer que ele tem uma energia própria, capaz de iluminar os dias. Foi durante o luto pela minha mãe que compreendi o quanto essa flor significava para mim. Procuro ser como o girassol: me virar para a luz sempre que ela aparece. E, quando tudo escurece, buscar quem está ao meu lado e pedir força. Pedir ajuda nunca foi fácil para mim, e foi nesse período que aprendi a fazer isso.',
       'Por isso, o girassol ganhou um lugar especial na Maria Clara Aromas. Eu queria que cada detalhe da marca contasse um pouco da nossa história. Sempre que vejo um girassol em uma de nossas embalagens, lembro da luz que essa flor me trouxe naquele momento e das pessoas que seguraram a minha mão quando mais precisei.',
       'Que ele leve até a sua casa a mesma luz que ilumina nossos dias.']},
 {n:'IV',t:'O futuro',lb:'O futuro',por:'Maria Clara',c:'#72812A',l:72,a:334,img:'sentindo',ep:'“Perfumar é eternizar um instante.”',
  txt:['Há uma frase que eu sempre repito: “As pessoas podem esquecer o que você disse e o que você fez, mas nunca vão esquecer como você as fez sentir.” É ela que guia tudo o que fazemos na Maria Clara Aromas. Quando crio um perfume, penso em como eu gostaria que alguém se sentisse ao abrir a porta de casa depois de um dia difícil, ou ao receber um presente e perceber que foi lembrado. É esse carinho que eu desejo que fique na memória.',
       'Para o futuro, sonho que a Maria Clara Aromas leve ainda mais conforto, carinho e amor para a vida das pessoas. Na correria do dia a dia, às vezes passamos dias pensando em alguém sem dizer que estamos com saudade. Quero que a nossa marca ajude a resgatar a magia dessas pequenas coisas: ligar só para saber como a pessoa está, escolher um presente porque ele tem a cara dela, dizer “eu te amo” em um dia qualquer.',
       'Se um perfume nosso puder fazer parte de um desses momentos, é assim que eu quero que a Maria Clara Aromas seja lembrada.']}
];
/* ordem da estante: [arquivo da lombada, capítulo (índice em L) ou null, altura relativa, tinta (ouro|tinta), aparece no celular]
   08/12: os quatro livros clicáveis espaçados por igual (posições 2, 5, 8 e 11), com enfeites entre eles e nas pontas;
   no celular fica um enfeite fino entre cada livro clicável */
const E=[['l-couro-escuro-3',null,.9],['l-couro-claro-1',0,.9,'ouro'],['l-orn-1',null,.96],['l-fino',null,.84,0,1],
  ['l-velino-1',1,1,'tinta'],['l-orn-2',null,.94,0,1],['l-ripae',null,.99],['l-couro-escuro-2',2,.93,'ouro'],
  ['l-velino-2',null,.88,0,1],['l-orn-3',null,.95],['l-couro-claro-2',3,.88,'ouro'],['l-couro-escuro-1',null,.97]];
const W={'l-orn-1':167,'l-couro-claro-1':172,'l-fino':57,'l-velino-1':148,'l-orn-2':156,'l-couro-escuro-2':241,'l-ripae':207,'l-couro-claro-2':201,'l-orn-3':159,'l-couro-escuro-1':236,'l-velino-2':112,'l-couro-escuro-3':235};
alvo.innerHTML=`<div class="er-livros">${E.map(([f,c,h,t,m])=>{const st=`--h:${h};--w:${(W[f]/760).toFixed(4)};background-image:url(img/livros/${f}.webp)`;
  if(c===null)return `<span class="er-livro er-deco${m?'':' so-pc'}" style="${st}" aria-hidden="true"></span>`;
  const l=L[c];return `<button class="er-livro er-cap er-${t}${f.includes('claro')?' er-escuro':''}" style="${st}" data-i="${c}" aria-label="Abrir o capítulo ${l.n}: ${l.t}"><span class="er-num">${l.n}</span><span class="er-tit">${l.lb}</span></button>`;}).join('')}</div>
  <div class="er-tabua" aria-hidden="true"></div>`;
const ab=document.createElement('div');ab.className='aberto';ab.id='aberto';ab.setAttribute('role','dialog');ab.setAttribute('aria-modal','true');ab.setAttribute('aria-hidden','true');ab.setAttribute('aria-labelledby','l-tit');
ab.innerHTML='<div class="fundo-v" id="fundo-v"></div><div class="paginas" id="paginas"></div>';document.body.appendChild(ab);
let atual=0,quem=null,altMax=0;
function html(i){const l=L[i];
  return `<button class="ic fecha-l" id="fecha-l" aria-label="Fechar o livro">${IC.x}</button>
   <div class="pag pag-e"><span class="cap">Capítulo ${l.n}</span><h2 id="l-tit">${l.t}</h2>${l.por?`<span class="por-l">Por ${l.por}</span>`:''}<span class="foto-l"><img src="img/amb/${l.img}.webp" alt=""></span><span class="folio">${2*i+1}</span></div>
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
