/* dc-runtime.js
   Roda as telas do mockup (formato do canvas: {{campos}}, <sc-for>, <sc-if>, onClick) direto no navegador,
   sem build. Cada página tem um <template id="dc"> com a marcação e um <script type="text/x-dc"> com a lógica.
   Atualiza a tela por comparação de nós (não recria tudo), para as transições de CSS e o que foi digitado continuarem. */
(function () {
  'use strict';

  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(patch) {
      const p = typeof patch === 'function' ? patch(this.state) : patch;
      this.state = Object.assign({}, this.state, p);
      schedule();
    }
    forceUpdate() { schedule(); }
  }

  const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  const WHOLE = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;

  function lookup(path, scope) {
    if (path === 'true') return true;
    if (path === 'false') return false;
    if (path === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    if (/^'.*'$|^".*"$/.test(path)) return path.slice(1, -1);
    let v = scope;
    for (const k of path.split('.')) { if (v == null) return undefined; v = v[k]; }
    return v;
  }
  const str = v => (v == null || v === false ? '' : String(v));
  const interp = (s, scope) => s.replace(HOLE, (_, p) => str(lookup(p, scope)));

  const EVENTS = { onclick: 'click', onchange: 'change', oninput: 'input', onsubmit: 'submit', onkeydown: 'keydown', onmouseenter: 'mouseenter', onmouseleave: 'mouseleave', onfocus: 'focus', onblur: 'blur' };
  const BOOL = new Set(['checked', 'disabled', 'selected', 'readonly', 'hidden', 'open']);

  /* monta a árvore nova a partir do template */
  function build(node, scope, out) {
    if (node.nodeType === 3) { out.push(document.createTextNode(interp(node.nodeValue, scope))); return; }
    if (node.nodeType !== 1) return;
    const tag = node.tagName.toLowerCase();
    if (tag === 'sc-for') {
      const list = lookup((node.getAttribute('list') || '').replace(/^\s*\{\{\s*|\s*\}\}\s*$/g, ''), scope) || [];
      const as = node.getAttribute('as') || 'item';
      list.forEach((item, i) => { const s = Object.create(scope); s[as] = item; s.$index = i; node.childNodes.forEach(c => build(c, s, out)); });
      return;
    }
    if (tag === 'sc-if') {
      const v = lookup((node.getAttribute('value') || '').replace(/^\s*\{\{\s*|\s*\}\}\s*$/g, ''), scope);
      if (v) node.childNodes.forEach(c => build(c, scope, out));
      return;
    }
    if (tag === 'helmet') return;
    const XH = 'http://www.w3.org/1999/xhtml';
    const el = (node.namespaceURI && node.namespaceURI !== XH) ? document.createElementNS(node.namespaceURI, node.localName) : document.createElement(tag);
    el._dc = { handlers: {}, props: {} };
    for (const a of node.attributes) {
      const name = a.name, low = name.toLowerCase(), val = a.value;
      if (low.startsWith('hint-')) continue;
      const whole = val.match(WHOLE);
      if (EVENTS[low]) { if (whole) el._dc.handlers[EVENTS[low]] = lookup(whole[1], scope); continue; }
      if (whole) {
        const v = lookup(whole[1], scope);
        if (BOOL.has(low)) { el._dc.props[low] = !!v; if (v) el.setAttribute(name, ''); continue; }
        if (typeof v === 'function' || (typeof v === 'object' && v !== null)) continue;
        if (v == null || v === false) continue;
        el.setAttribute(name, String(v));
      } else el.setAttribute(name, HOLE.test(val) ? interp(val, scope) : val);
      HOLE.lastIndex = 0;
    }
    const kids = [];
    (tag === 'template' ? node.content : node).childNodes.forEach(c => build(c, scope, kids));
    kids.forEach(k => el.appendChild(k));
    if (tag === 'textarea' && kids.length) el._dc.props.value = el.textContent;
    out.push(el);
  }

  /* aplica as diferenças na tela atual */
  function bindHandlers(el, handlers) {
    el._dcLive = el._dcLive || {};
    for (const ev of new Set([...Object.keys(el._dcLive), ...Object.keys(handlers || {})])) {
      const fn = handlers && handlers[ev];
      if (!el._dcListener) el._dcListener = {};
      if (!el._dcListener[ev]) { el._dcListener[ev] = e => { const f = el._dcLive[ev]; if (typeof f === 'function') { if (ev === 'submit') e.preventDefault(); f(e); } }; el.addEventListener(ev, el._dcListener[ev]); }
      el._dcLive[ev] = fn;
    }
  }
  function morph(from, to) {
    if (from.nodeType !== to.nodeType || (from.nodeType === 1 && from.tagName !== to.tagName)) { const n = adopt(to); from.replaceWith(n); return; }
    if (from.nodeType === 3) { if (from.nodeValue !== to.nodeValue) from.nodeValue = to.nodeValue; return; }
    for (const a of [...from.attributes]) if (!to.hasAttribute(a.name)) from.removeAttribute(a.name);
    for (const a of to.attributes) if (from.getAttribute(a.name) !== a.value) from.setAttribute(a.name, a.value);
    const p = to._dc ? to._dc.props : {};
    if ('checked' in p && from.checked !== p.checked) from.checked = p.checked;
    if ('disabled' in p) from.disabled = p.disabled;
    if ('open' in p) from.open = p.open;
    bindHandlers(from, to._dc && to._dc.handlers);
    morphChildren(from, to);
  }
  function morphChildren(from, to) {
    const a = [...from.childNodes], b = [...to.childNodes];
    const n = Math.max(a.length, b.length);
    for (let i = 0; i < n; i++) {
      if (!a[i]) from.appendChild(adopt(b[i]));
      else if (!b[i]) a[i].remove();
      else morph(a[i], b[i]);
    }
  }
  function adopt(node) {
    if (node.nodeType === 1) {
      const p = node._dc ? node._dc.props : {};
      if ('checked' in p) node.checked = p.checked;
      if ('value' in p) node.value = p.value;
      bindHandlers(node, node._dc && node._dc.handlers);
      [...node.childNodes].forEach(adopt);
    }
    return node;
  }

  let comp, tpl, root, pending = false;
  function schedule() { if (pending) return; pending = true; queueMicrotask(() => { pending = false; render(); }); }
  function render() {
    const vals = comp.renderVals ? comp.renderVals() : {};
    const out = [];
    tpl.content.childNodes.forEach(c => build(c, vals, out));
    const wrap = document.createElement('div');
    out.forEach(n => wrap.appendChild(n));
    if (!root.firstChild) { [...wrap.childNodes].forEach(n => root.appendChild(adopt(n))); return; }
    morphChildren(root, wrap);
  }

  function boot() {
    tpl = document.getElementById('dc');
    root = document.getElementById('dc-root');
    const helmet = tpl.content.querySelector('helmet');
    if (helmet) [...helmet.childNodes].forEach(n => { if (n.nodeType === 1) document.head.appendChild(n.cloneNode(true)); });
    const src = document.querySelector('script[type="text/x-dc"]');
    let props = {};
    try { const dp = JSON.parse(src.getAttribute('data-props') || '{}'); for (const k in dp) if (!k.startsWith('$') && 'default' in dp[k]) props[k] = dp[k].default; } catch (e) {}
    const Component = new Function('DCLogic', src.textContent + '\nreturn Component;')(DCLogic);
    comp = new Component(props);
    comp.props = Object.assign({}, props, comp.props);
    render();
    if (comp.componentDidMount) comp.componentDidMount();
    document.documentElement.classList.add('dc-ready');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
