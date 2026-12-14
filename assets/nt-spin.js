/* NT.spin — the up/down buttons inside a number field (the "spin
   buttons" first drawn for Finite Groups' modulus field). The browser's own
   spinner is hidden by site.css; these sit in a narrow column at the field's
   right edge, show on hover or focus, and step once on a press, then on and
   on while held (after 400 ms, every 60 ms).

   Markup: <span class="n-spin"> <input> <span class="n-spin-btns"> … </span></span>,
   styled in assets/site.css.

     add(box, step, opts)       appends the buttons to box and wires them;
                                step(by) runs with by = +1 or -1. opts.repeat(),
                                when given, is asked on each press whether holding
                                steps on. Returns stop(), which ends a hold.
     wrap(input, step, opts)    puts input into a new <span class="n-spin …">
                                (opts.className adds classes) where input was,
                                then add(). Returns { box, stop }.
     stepInput(input, by, opts) the browser's own step: stepUp/stepDown, then an
                                'input' event (bubbling when opts.bubbles) if the
                                value changed. Returns whether it changed.

   Classic script, IIFE, "use strict"; needs NT.svg (svgEl) first. */
(function () {
  "use strict";
  var NT = window.NT = window.NT || {};
  var svgEl = NT.svg.svgEl;

  var CHEVRONS = [[1, 'M1.5 5 5 1.5 8.5 5'], [-1, 'M1.5 1 5 4.5 8.5 1']];

  function buttons() {
    var col = document.createElement('span');
    col.className = 'n-spin-btns';
    col.setAttribute('aria-hidden', 'true');
    CHEVRONS.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'n-spin-btn';
      b.setAttribute('data-step', String(c[0]));
      b.tabIndex = -1;
      var svg = svgEl('svg', { viewBox: '0 0 10 6', focusable: 'false' });
      svg.appendChild(svgEl('path', { d: c[1] }));
      b.appendChild(svg);
      col.appendChild(b);
    });
    return col;
  }

  function add(box, step, opts) {
    opts = opts || {};
    var col = buttons(), held = null;
    function stop() { if (held) { clearTimeout(held); held = null; } }
    Array.prototype.forEach.call(col.children, function (btn) {
      var by = parseInt(btn.getAttribute('data-step'), 10);
      btn.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        e.preventDefault();
        stop();
        step(by);
        if (opts.repeat && !opts.repeat()) return;
        var again = function () { step(by); held = setTimeout(again, 60); };
        held = setTimeout(again, 400);
      });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (t) { btn.addEventListener(t, stop); });
    });
    box.appendChild(col);
    return stop;
  }

  function wrap(input, step, opts) {
    opts = opts || {};
    var box = document.createElement('span');
    box.className = 'n-spin' + (opts.className ? ' ' + opts.className : '');
    if (input.parentNode) input.parentNode.insertBefore(box, input);
    box.appendChild(input);
    return { box: box, stop: add(box, step, opts) };
  }

  function stepInput(input, by, opts) {
    var was = input.value;
    if (by > 0) input.stepUp(); else input.stepDown();
    if (input.value === was) return false;
    input.dispatchEvent(new Event('input', { bubbles: !!(opts && opts.bubbles) }));
    return true;
  }

  NT.spin = Object.freeze({ add: add, stepInput: stepInput, wrap: wrap });
})();
