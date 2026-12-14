/* NT.dom — the two HTML element helpers most tools use.

     $(id)               document.getElementById(id)
     el(tag, cls, text)  a new <tag>; cls (when given) is its className and
                         text (when given) its textContent, so text always
                         reaches the DOM as a text node, never as markup
     roleClass(base, roles)  base plus ' is-<role>' for each role, and
                         ' is-multi' when there is more than one

   SVG elements are built with NT.svg.svgEl instead.

   Classic script, IIFE, "use strict"; needs nothing first. */
(function () {
  "use strict";
  var NT = window.NT = window.NT || {};

  function $(id) { return document.getElementById(id); }

  function el(tag, cls, text) {
    var x = document.createElement(tag);
    if (cls) x.className = cls;
    if (text !== undefined) x.textContent = text;
    return x;
  }

  function roleClass(base, roles) {
    var c = base;
    for (var i = 0; i < roles.length; i++) c += ' is-' + roles[i];
    if (roles.length > 1) c += ' is-multi';
    return c;
  }

  NT.dom = Object.freeze({ $: $, el: el, roleClass: roleClass });
  Object.defineProperty(NT, 'dom', { writable: false, configurable: false });
})();
