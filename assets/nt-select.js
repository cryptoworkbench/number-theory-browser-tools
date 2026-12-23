/* NT.select — the skinned dropdown: a <select> drawn as a button naming the
   current choice, with a list of the options opening under it.

   skinSelect(sel, opts) wraps an existing <select> in place. The select
   stays in the document, hidden behind the button, and keeps holding the
   choice: whatever a page reads from it, sets on it (value, selectedIndex)
   or listens for on it (input, change) works exactly as with a plain
   select, and the button and list follow it. Options added, removed,
   relabelled or disabled later show up at once (a MutationObserver).

   opts (all optional):
     cls   extra class names for the wrapper, next to "ec-pick skin-pick";
     show  function(option) → string or Node, what the button shows for the
           current choice (default: the option's text);
     item  function(option) → Node, what a list row shows (default: the
           option's text).
   Returns the button, so a page can give it an id, focus it or style it.

   A <label for="<select id>"> labels the button and the list. A click on
   a label of the select, for= or around it, focuses the button. A data-title
   attribute on the select (a page's own tooltip text) is mirrored onto the
   button.

   Keyboard: ArrowUp/ArrowDown on the button opens the list; in the list
   the arrows, Home, End, PageUp and PageDown move, Enter or Space picks,
   Escape closes and Tab leaves. A click outside closes the list.

   The look lives in assets/site.css under the .ec-pick-* and .skin-pick
   classes ("skinned select").

   Classic script, IIFE, "use strict" — no build step, no bundler. It must
   be included as a plain, non-deferred <script src> (no defer, no async,
   no type="module"), in the canonical order core, bigint, svg, store,
   layout, i18n, picker, select, immediately before the page's own
   assets/i18n/site.js data file and inline <script>.

   Dependencies: NT.svg (svgEl, for the chevron), read when skinSelect is
   first called, which throws a descriptive Error if it is missing.

   Consumers: Finite Groups (the Generator dropdown of the circle
   arrangement, the identity kind, the colour keys' pickers, and the
   finite-set name pickers).

   NT.select is frozen, and its slot on NT is read-only, after construction —
   a tool must never assign to NT or to any of its members.
*/
(function () {
  "use strict";

  var NT = window.NT = window.NT || {};

  function svgElOrThrow() {
    if (!NT.svg || typeof NT.svg.svgEl !== "function") {
      throw new Error("assets/nt-select.js needs assets/nt-svg.js loaded before it");
    }
    return NT.svg.svgEl;
  }

  function skinSelect(sel, opts) {
    var svgEl = svgElOrThrow();
    opts = opts || {};
    var box = document.createElement('span'), btn = document.createElement('button'), now = document.createElement('span');
    var pop = document.createElement('span'), list = document.createElement('ul'), active = -1;
    box.className = 'ec-pick skin-pick' + (opts.cls ? ' ' + opts.cls : '');
    btn.type = 'button';
    btn.className = 'ec-pick-btn';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    now.className = 'ec-pick-now';
    var chev = svgEl('svg', { viewBox: '0 0 10 6', 'aria-hidden': 'true', focusable: 'false' });
    chev.appendChild(svgEl('path', { d: 'M1.5 1 5 4.5 8.5 1' }));
    btn.append(now, chev);
    pop.className = 'ec-pick-pop';
    pop.hidden = true;
    list.className = 'ec-pick-list';
    list.setAttribute('role', 'listbox');
    list.tabIndex = -1;
    list.id = sel.id + '-list';
    btn.setAttribute('aria-controls', list.id);
    pop.appendChild(list);
    sel.parentNode.insertBefore(box, sel);
    box.append(sel, btn, pop);
    sel.classList.add('skin-native');
    sel.tabIndex = -1;
    sel.setAttribute('aria-hidden', 'true');
    var label = document.querySelector('label[for="' + sel.id + '"]');
    if (label) {
      if (!label.id) label.id = sel.id + '-label';
      btn.setAttribute('aria-labelledby', label.id);
      list.setAttribute('aria-labelledby', label.id);
    }
    var options = function () { return Array.prototype.slice.call(sel.options); };
    function sync() {
      var o = sel.options[sel.selectedIndex];
      if (opts.show) now.replaceChildren(o ? opts.show(o) : '');
      else now.textContent = o ? o.textContent : '';
      btn.disabled = sel.disabled;
      var tip = sel.getAttribute('data-title');
      if (tip) btn.setAttribute('data-title', tip);
      else {
        btn.removeAttribute('data-title');
        btn.removeAttribute('aria-description');
      }
      list.replaceChildren.apply(list, options().map(function (o, i) {
        var li = document.createElement('li');
        li.id = sel.id + '-opt-' + i;
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', String(i === sel.selectedIndex));
        if (opts.item) li.replaceChildren(opts.item(o));
        else li.textContent = o.textContent;
        if (o.title) li.setAttribute('data-title', o.title);
        if (o.disabled) li.setAttribute('aria-disabled', 'true');
        return li;
      }));
      if (sel.disabled) open(false);
      else if (!pop.hidden) setActive(active, false);
    }
    function setActive(i, scroll) {
      var items = list.children;
      if (!items.length) return;
      active = Math.max(0, Math.min(items.length - 1, i));
      Array.prototype.forEach.call(items, function (li, k) { li.classList.toggle('is-active', k === active); });
      list.setAttribute('aria-activedescendant', items[active].id);
      if (scroll) {
        var li = items[active], top = li.offsetTop - list.offsetTop;
        if (top < list.scrollTop) list.scrollTop = top;
        else if (top + li.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = top + li.offsetHeight - list.clientHeight;
      }
    }
    function open(on) {
      if (on === !pop.hidden || (on && sel.disabled)) return;
      pop.hidden = !on;
      btn.setAttribute('aria-expanded', String(on));
      if (!on) return;
      setActive(Math.max(0, sel.selectedIndex), false);
      var li = list.children[active];
      list.scrollTop = li ? li.offsetTop - list.offsetTop - (list.clientHeight - li.offsetHeight) / 2 : 0;
      list.focus({ preventScroll: true });
    }
    function pick(i) {
      var o = sel.options[i];
      open(false);
      btn.focus({ preventScroll: true });
      if (!o || o.disabled || i === sel.selectedIndex) return;
      sel.selectedIndex = i;
      sel.dispatchEvent(new Event('input', { bubbles: true }));
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
    // Set from the script, the choice shows at once.
    ['value', 'selectedIndex'].forEach(function (prop) {
      var d = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, prop);
      Object.defineProperty(sel, prop, { configurable: true, get: function () { return d.get.call(this); }, set: function (v) { d.set.call(this, v); sync(); } });
    });
    new MutationObserver(sync).observe(sel, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['disabled', 'data-title', 'selected', 'label'] });
    sel.addEventListener('change', sync);
    sel.addEventListener('focus', function () { btn.focus({ preventScroll: true }); });
    // The browser's own menu never opens. A click on a label of the select
    // (one around it takes the clicks in the list too) would be handed on to
    // the select and open that menu: it focuses the button instead.
    Array.prototype.forEach.call(sel.labels || [], function (lab) {
      lab.addEventListener('click', function (e) {
        if (e.defaultPrevented || btn.contains(e.target)) return;
        if (box.contains(e.target)) { e.preventDefault(); return; }
        var own = e.target.closest && e.target.closest('a, button, input, select, textarea');
        if (own && lab.contains(own)) return;
        e.preventDefault();
        if (!btn.disabled) btn.focus({ preventScroll: true });
      });
    });
    ['mousedown', 'click'].forEach(function (t) { sel.addEventListener(t, function (e) { e.preventDefault(); }); });
    btn.addEventListener('click', function () { open(pop.hidden); });
    btn.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      open(true);
    });
    list.addEventListener('keydown', function (e) {
      var n = list.children.length, page = 8;
      var to = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: n - 1, PageDown: active + page, PageUp: active - page }[e.key];
      if (to !== undefined) { e.preventDefault(); e.stopPropagation(); setActive(to, true); return; }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); pick(active); return; }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); open(false); btn.focus({ preventScroll: true }); return; }
      if (e.key === 'Tab') open(false);
    });
    list.addEventListener('pointermove', function (e) {
      var li = e.target.closest && e.target.closest('li[role="option"]');
      if (li) { var i = Array.prototype.indexOf.call(list.children, li); if (i !== active) setActive(i, false); }
    });
    list.addEventListener('click', function (e) {
      var li = e.target.closest && e.target.closest('li[role="option"]');
      if (li) pick(Array.prototype.indexOf.call(list.children, li));
    });
    document.addEventListener('pointerdown', function (e) { if (!pop.hidden && !box.contains(e.target)) open(false); }, true);
    list.addEventListener('focusout', function (e) { if (!pop.hidden && !box.contains(e.relatedTarget)) open(false); });
    sync();
    return btn;
  }

  NT.select = Object.freeze({
    skinSelect: skinSelect
  });
  // NT stays extensible so later modules can add their own namespace, but
  // this slot is locked: NT.select can never be reassigned or deleted.
  Object.defineProperty(NT, 'select', { writable: false, configurable: false });
})();
