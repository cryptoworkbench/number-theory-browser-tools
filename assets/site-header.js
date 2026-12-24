/* Site header: brand, Tools menu, nav links, language switcher and
   day/night toggle, drawn into the page's empty
   <header class="site-header"></header> placeholder. This file is the only
   copy of the header; assets/theme.js and assets/nt-i18n.js then wire its
   controls exactly as before.

   Include it as a plain <script src> (no defer, no async) right after the
   page's own assets/i18n/<slug>.js and before the page's inline script:
   it reads NT.i18n and the 'site' dictionary, and every later script may
   rely on the header being in the DOM. Links are written relative to the
   page, using the same "../" (or "") prefix as this script's own src, so
   the site keeps working when opened straight from disk.

   Adding a tool: one row in TOOLS (plus its site.nav.<id> label in
   assets/i18n/site.js). A page without a row (QR Code) has no nav entry
   and no active link.

   The Equivalence Wheel tool is named as the visitor named the wheel in
   Finite Groups' settings window (NT.choice.wheelName), wherever its name
   shows: its nav link, its hub card and its own title and heading, each
   key in WHEEL_NAME_KEYS swapped for its Congruency, Residue or
   ResidueClass twin (the key with that word after it). Unchosen, or chosen Equivalence, it keeps
   its own name. It follows a choice made in another tab, and in the same
   page on the 'nt-wheelname' event Finite Groups sends, whose detail is
   the new name. */
(function () {
  "use strict";

  // [nav id, folder, page slug], in menu order.
  var TOOLS = [
    ['sieve', 'Sieve Of Eratosthenes', 'sieve-of-eratosthenes'],
    ['factorTree', 'Factor Tree', 'factor-tree'],
    ['venn', 'Venn Diagram', 'venn-diagram'],
    ['euclid', 'Euclidean Algorithm', 'euclidean-algorithm'],
    ['lcm', 'Least Common Multiple', 'least-common-multiple'],
    ['crt', 'Chinese Remainder Theorem', 'chinese-remainder-theorem'],
    ['wheel', 'Equivalence Wheel', 'equivalence-wheel'],
    ['totient', 'Eulers Totient', 'eulers-totient'],
    ['cayley', 'Cayley Table', 'cayley-table'],
    ['cyclicGroups', 'Finite Groups', 'finite-groups'],
    ['finiteFields', 'Finite Fields', 'finite-fields'],
    ['iso', 'Group Isomorphism', 'group-isomorphism'],
    ['sqm', 'Square And Multiply', 'square-and-multiply'],
    ['dh', 'Diffie-Hellman Key Exchange', 'diffie-hellman-key-exchange'],
    ['ecdh', 'Elliptic Curve Diffie-Hellman', 'elliptic-curve-diffie-hellman'],
    ['rsa', 'RSA', 'rsa'],
    ['fermat', 'Fermats Method', 'fermats-method'],
    ['shor', 'Shors Algorithm', 'shors-algorithm'],
    ['lwe', 'Regevs LWE', 'regevs-lwe']
  ];

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var I = NT.i18n;

  // h(tag, attrs, children): an element (SVG when attrs.svg) with attributes and children.
  function h(tag, attrs, children) {
    var svg = attrs && attrs.svg;
    var node = svg ? document.createElementNS(SVG_NS, tag) : document.createElement(tag);
    for (var k in attrs) if (k !== 'svg' && Object.prototype.hasOwnProperty.call(attrs, k)) node.setAttribute(k, attrs[k]);
    (children || []).forEach(function (c) { node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return node;
  }
  function icon(cls, viewBox, shapes) {
    return h('svg', { svg: 1, 'class': cls, viewBox: viewBox, 'aria-hidden': 'true', focusable: 'false' },
      shapes.map(function (s) { var a = s[1]; a.svg = 1; return h(s[0], a); }));
  }
  // An element whose text is the 'site' dictionary entry key, bound so a language change re-renders it.
  function label(tag, attrs, key) {
    attrs['data-i18n'] = key;
    return h(tag, attrs, [I.translate(key)]);
  }
  function titled(attrs, key) {
    attrs.title = I.translate(key); attrs['data-i18n-title'] = key;
    return attrs;
  }
  function ariaLabelled(attrs, key) {
    attrs['aria-label'] = I.translate(key); attrs['data-i18n-aria-label'] = key;
    return attrs;
  }

  var script = document.currentScript;
  var prefix = script.getAttribute('src').replace(/assets\/site-header\.js$/, '');
  var here = location.pathname;
  var isHere = function (href) { return new URL(href, location.href).pathname === here; };

  function navLink(href, key) {
    return label('a', { href: href, 'class': 'site-nav-link' + (isHere(href) ? ' is-active' : '') }, key);
  }

  var brand = h('a', { 'class': 'site-brand', href: prefix + 'index.html' }, [
    icon('brand-icon', '0 0 64 64', [
      ['rect', { 'class': 'brand-icon-plate', x: 2, y: 2, width: 60, height: 60, rx: 14 }],
      ['rect', { 'class': 'brand-icon-head', x: 12, y: 12, width: 40, height: 10 }],
      ['rect', { 'class': 'brand-icon-head', x: 12, y: 22, width: 10, height: 30 }],
      ['rect', { 'class': 'brand-icon-diag', x: 22, y: 22, width: 10, height: 10 }],
      ['rect', { 'class': 'brand-icon-diag', x: 32, y: 32, width: 10, height: 10 }],
      ['rect', { 'class': 'brand-icon-diag', x: 42, y: 42, width: 10, height: 10 }],
      ['path', { 'class': 'brand-icon-grid', d: 'M22 12V52M32 12V52M42 12V52M12 22H52M12 32H52M12 42H52' }],
      ['rect', { 'class': 'brand-icon-frame', x: 12, y: 12, width: 40, height: 40 }]
    ]),
    label('span', { 'class': 'site-brand-label' }, 'site.brand')
  ]);

  var menu = h('button', { type: 'button', 'class': 'site-menu-toggle', 'aria-expanded': 'false', 'aria-controls': 'site-nav' }, [
    label('span', {}, 'site.menu'),
    icon('site-menu-chevron', '0 0 12 12', [['path', { d: 'M3 4.5l3 3 3-3' }]])
  ]);

  var nav = h('nav', ariaLabelled({ 'class': 'site-nav', id: 'site-nav' }, 'site.nav.label'),
    [navLink(prefix + 'index.html', 'site.nav.home')].concat(TOOLS.map(function (t) {
      return navLink(prefix + t[1] + '/' + t[2] + '.html', 'site.nav.' + t[0]);
    })));

  var select = h('select', ariaLabelled({ id: 'lang-switch-select' }, 'site.lang.label'),
    I.SUPPORTED_LANGS.map(function (code) { return h('option', { value: code, lang: code }, [I.LANGUAGE_NAMES[code]]); }));
  select.value = I.getLang();
  var lang = h('label', titled({ 'class': 'lang-switch' }, 'site.lang.label'), [
    icon('lang-switch-icon', '0 0 16 16', [
      ['circle', { cx: 8, cy: 8, r: 6.3 }], ['ellipse', { cx: 8, cy: 8, rx: 2.7, ry: 6.3 }], ['path', { d: 'M1.9 6h12.2M1.9 10h12.2' }]
    ]),
    select
  ]);

  var theme = h('label', titled({ 'class': 'theme-switch' }, 'site.theme.toggle'), [
    h('input', ariaLabelled({ type: 'checkbox', id: 'theme-switch-input' }, 'site.theme.toggle')),
    icon('theme-switch-icon theme-switch-icon-moon', '0 0 16 16', [['path', { d: 'M13.5 9.6A5.6 5.6 0 0 1 6.4 2.5a5.6 5.6 0 1 0 7.1 7.1z' }]]),
    h('span', { 'class': 'theme-switch-track' }, [h('span', { 'class': 'theme-switch-thumb' })]),
    icon('theme-switch-icon theme-switch-icon-sun', '0 0 16 16', [
      ['circle', { cx: 8, cy: 8, r: 2.9 }],
      ['path', { d: 'M8 1.3v1.6M8 13.1v1.6M1.3 8h1.6M13.1 8h1.6M3.3 3.3l1.1 1.1M11.6 11.6l1.1 1.1M3.3 12.7l1.1-1.1M11.6 4.4l1.1-1.1' }]
    ])
  ]);

  var header = document.querySelector('header.site-header');
  header.textContent = '';
  header.appendChild(h('div', { 'class': 'site-header-inner' }, [brand, menu, nav, lang, theme]));

  var WHEEL_NAME_KEYS = ['site.nav.wheel', 'hub.card.wheel.title', 'wheel.title', 'wheel.heading'];
  var WHEEL_NAME_TWINS = { congruency: 'Congruency', residue: 'Residue', residueclass: 'ResidueClass' };
  function nameWheelTool(name) {
    var twin = WHEEL_NAME_TWINS[name] || '';
    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute('data-i18n');
      var base = WHEEL_NAME_KEYS.filter(function (k) { return key === k || key === k + 'Congruency' || key === k + 'Residue' || key === k + 'ResidueClass'; })[0];
      if (!base || key === base + twin) continue;
      nodes[i].setAttribute('data-i18n', base + twin);
      nodes[i].textContent = I.translate(base + twin);
    }
  }
  var wheelName = NT.choice.wheelName;
  nameWheelTool(wheelName.explicit());
  wheelName.onStorage(nameWheelTool);
  window.addEventListener('nt-wheelname', function (e) { nameWheelTool(e.detail); });
})();
