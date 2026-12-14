/* NT.dom — the two HTML element helpers most tools use.

     $(id)               document.getElementById(id)
     el(tag, cls, text)  a new <tag>; cls (when given) is its className and
                         text (when given) its textContent, so text always
                         reaches the DOM as a text node, never as markup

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

  NT.dom = Object.freeze({ $: $, el: el });
  Object.defineProperty(NT, 'dom', { writable: false, configurable: false });
})();
