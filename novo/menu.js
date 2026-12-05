/* Menu do celular e busca do protótipo /novo. Fica fora do #dc-root, então o runtime nunca mexe nele. */
(function () {
  var LINKS = [
    ['Aromas', '/novo/produto.html'],
    ['Produtos', '/novo/produto.html'],
    ['Box Flower', '/novo/produto.html'],
    ['Kits e presentes', '/novo/cantinho.html'],
    ['Monte seu cantinho', '/novo/cantinho.html'],
    ['Noivas e madrinhas', '/novo/noivas.html'],
    ['Nossa história', '/novo/#historia'],
    ['Sacola', '/novo/sacola.html']
  ];
  var css = '' +
    '.mm-veil{position:fixed;inset:0;background:rgba(59,42,34,.38);opacity:0;pointer-events:none;transition:opacity .35s ease;z-index:90}' +
    '.mm-veil.on{opacity:1;pointer-events:auto}' +
    '.mm{position:fixed;top:0;right:0;bottom:0;width:min(420px,88vw);background:#FBF6EC;color:#3B2A22;z-index:91;transform:translateX(100%);transition:transform .45s cubic-bezier(.2,.7,.2,1);display:flex;flex-direction:column;font-family:"Open Sans",sans-serif;padding:max(16px,env(safe-area-inset-top)) 24px max(24px,env(safe-area-inset-bottom));box-sizing:border-box;overflow-y:auto}' +
    '.mm.on{transform:none}' +
    '.mm-top{display:flex;justify-content:space-between;align-items:center;min-height:56px}' +
    '.mm-x{width:44px;height:44px;border:0;background:transparent;color:#3B2A22;cursor:pointer;display:flex;align-items:center;justify-content:center;margin-right:-10px}' +
    '.mm form{margin:8px 0 12px}' +
    '.mm input{width:100%;min-height:52px;border-radius:999px;border:1px solid #D9CBB3;background:#fff;padding:0 20px;font:inherit;font-size:17px;color:#3B2A22;box-sizing:border-box}' +
    '.mm input:focus{outline:2px solid #6F4433;outline-offset:2px}' +
    '.mm nav a{display:flex;align-items:center;justify-content:space-between;min-height:58px;border-bottom:1px solid #EADFC8;font-family:"Libre Baskerville",Georgia,serif;font-size:21px;color:#3B2A22;text-decoration:none}' +
    '.mm nav a:active{color:#6F4433}' +
    '.mm-cta{margin-top:auto;padding-top:28px;display:flex;flex-direction:column;gap:12px}' +
    '.mm-cta a{display:flex;align-items:center;justify-content:center;min-height:54px;border-radius:999px;font-weight:600;font-size:16px;text-decoration:none}' +
    'html.mm-lock,html.mm-lock body{overflow:hidden}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var veil = document.createElement('div'); veil.className = 'mm-veil';
  var box = document.createElement('div'); box.className = 'mm';
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Menu');
  box.innerHTML =
    '<div class="mm-top"><img src="/novo/img/logo.webp" alt="Maria Clara Aromas" style="height:52px;width:auto">' +
    '<button class="mm-x" type="button" aria-label="Fechar menu"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
    '<form role="search"><label for="mm-q" style="position:absolute;left:-9999px">Buscar</label><input id="mm-q" type="search" enterkeyhint="search" placeholder="Buscar aroma ou produto"></form>' +
    '<nav aria-label="Menu">' + LINKS.map(function (l) {
      return '<a href="' + l[1] + '">' + l[0] + '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6F4433" stroke-width="1.8" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></a>';
    }).join('') + '</nav>' +
    '<div class="mm-cta"><a href="/novo/quiz.html" style="background:#F6DE8D;color:#3B2A22">Encontre seu aroma</a>' +
    '<a href="https://wa.me/" style="background:transparent;color:#4E6B45;box-shadow:inset 0 0 0 2px #4E6B45">Fale com a curadoria</a></div>';
  document.body.appendChild(veil); document.body.appendChild(box);

  var last = null;
  function open(focusSearch) {
    last = document.activeElement;
    veil.classList.add('on'); box.classList.add('on'); document.documentElement.classList.add('mm-lock');
    setTimeout(function () { (focusSearch ? box.querySelector('input') : box.querySelector('.mm-x')).focus(); }, 60);
  }
  function close() {
    veil.classList.remove('on'); box.classList.remove('on'); document.documentElement.classList.remove('mm-lock');
    if (last && last.focus) last.focus();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[aria-label="Abrir menu"],[aria-label="Buscar"]');
    if (b && !box.contains(b)) { e.preventDefault(); open(b.getAttribute('aria-label') === 'Buscar'); }
  });
  veil.addEventListener('click', close);
  box.querySelector('.mm-x').addEventListener('click', close);
  box.querySelectorAll('nav a').forEach(function (a) { a.addEventListener('click', close); });
  box.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); location.href = '/novo/produto.html'; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('on')) close(); });
})();

/* Barra de compra fixa do produto: só aparece depois que o botão principal sai da tela (como na Amyi). */
(function () {
  var s = document.createElement('style');
  s.textContent = '.sticky-buy{transition:transform .45s cubic-bezier(.2,.7,.2,1)}html.buybar-off .sticky-buy{transform:translateY(110%)}html.buybar-off .sticky-buy~a[aria-label*="WhatsApp"]{transform:translateY(84px)}';
  document.head.appendChild(s);
  function mainBtn() {
    return [].filter.call(document.querySelectorAll('#dc-root button, #dc-root a'), function (b) {
      return !b.closest('.sticky-buy') && b.offsetParent !== null && /Adicionar à sacola/.test(b.textContent);
    })[0];
  }
  function check() {
    var b = mainBtn(); if (!b) return;
    document.documentElement.classList.toggle('buybar-off', b.getBoundingClientRect().bottom > 0);
  }
  function setup() {
    if (!document.querySelector('.sticky-buy')) return;
    check();
    var t = 0;
    addEventListener('scroll', function () { if (!t) t = requestAnimationFrame(function () { t = 0; check(); }); }, { passive: true });
    addEventListener('resize', check);
  }
  if (document.documentElement.classList.contains('dc-ready')) setup();
  else new MutationObserver(function (m, o) { if (document.documentElement.classList.contains('dc-ready')) { o.disconnect(); setup(); } })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
})();
