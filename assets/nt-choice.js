/* NT.choice — a visitor's explicit choice (the day/night theme, the
   language) remembered across pages and visits. Used by assets/theme.js and
   assets/nt-i18n.js, each under its own URL parameter and storage key.

   The pages are opened straight from disk (file://), where browsers keep
   storage apart in different ways (see assets/theme.js's header comment),
   so a choice travels on three channels, read in this order:
     1. ?<param>= on the URL — every same-site link is rewritten to carry it;
     2. the <key> cookie;
     3. localStorage[<key>].
   A write goes to localStorage, then the cookie. A value the caller's valid()
   rejects reads as null on every channel.

   NT.choice.wheelName is one such channel shared by the pages: the name
   chosen in Finite Groups' settings window for its wheel ('congruency',
   'residue', 'equivalence' or 'residueclass'), which names the Equivalence Wheel tool too
   (see assets/site-header.js). Read with explicit(): null until chosen.

   Classic script, IIFE, "use strict". It is loaded in <head>, before
   assets/theme.js, because the theme must be known before first paint.
   Every browser-API access is guarded so a partial test document never
   throws. */
(function () {
  "use strict";

  // channel({ param, key, valid }): the reader/writer for one kind of choice.
  function channel(opts) {
    var param = opts.param, key = opts.key, valid = opts.valid;
    var PARAM_RE = new RegExp('([?&])' + param + '=[^&]*&?');

    function fromUrl() {
      try {
        var search = (typeof location !== 'undefined') ? location.search : '';
        var m = new RegExp('[?&]' + param + '=([^&#]*)').exec(search);
        return m ? valid(decodeURIComponent(m[1])) : null;
      } catch (e) { return null; }
    }
    function fromCookie() {
      try {
        var cookie = (typeof document !== 'undefined') ? (document.cookie || '') : '';
        var m = new RegExp('(?:^|; *)' + key + '=([^;]*)').exec(cookie);
        return m ? valid(decodeURIComponent(m[1])) : null;
      } catch (e) { return null; }
    }
    function fromStorage() {
      try { return valid(localStorage.getItem(key)); } catch (e) { return null; }
    }
    function explicit() { return fromUrl() || fromCookie() || fromStorage(); }

    function persist(value) {
      try { localStorage.setItem(key, value); } catch (e) { /* ignore */ }
      try { document.cookie = key + '=' + value + ';path=/;max-age=31536000;samesite=lax'; } catch (e) { /* ignore */ }
    }

    // Rewrites every same-site link to carry ?<param>=value, touching no other parameter.
    function decorateLinks(value) {
      try {
        var links = document.getElementsByTagName('a');
        for (var i = 0; i < links.length; i++) {
          var href = links[i].getAttribute('href');
          if (!href || href.charAt(0) === '#' || /^[a-z][a-z0-9+.\-]*:/i.test(href)) continue;
          var hash = '';
          var cut = href.indexOf('#');
          if (cut !== -1) { hash = href.slice(cut); href = href.slice(0, cut); }
          href = href.replace(PARAM_RE, '$1').replace(/[?&]$/, '');
          href += (href.indexOf('?') === -1 ? '?' : '&') + param + '=' + value;
          links[i].setAttribute('href', href + hash);
        }
      } catch (e) { /* ignore */ }
    }

    // The ?<param>= that brought us here has been copied into the durable
    // stores, so drop it from the address bar; every other parameter and the
    // hash stay. If the browser refuses, the parameter simply stays put.
    function stripUrlParam() {
      if (!fromUrl()) return;
      if (typeof window === 'undefined' || !window.history || !history.replaceState) return;
      try {
        var search = location.search
          .replace(new RegExp('([?&])' + param + '=[^&]*&?', 'g'), '$1')
          .replace(/[?&]$/, '');
        history.replaceState(null, '', location.pathname + search + location.hash);
      } catch (e) { /* ignore */ }
    }

    // fn(newValue) runs when another tab writes this key; newValue is already
    // passed through valid(). Events for every other key are ignored.
    function onStorage(fn) {
      if (typeof window === 'undefined' || !window.addEventListener) return;
      window.addEventListener('storage', function (e) {
        if (e.key === key) fn(valid(e.newValue));
      });
    }

    return Object.freeze({
      decorateLinks: decorateLinks, explicit: explicit, fromCookie: fromCookie, fromStorage: fromStorage,
      fromUrl: fromUrl, onStorage: onStorage, persist: persist, stripUrlParam: stripUrlParam
    });
  }

  var NT = (typeof window !== 'undefined') ? (window.NT = window.NT || {}) : {};
  var WHEEL_NAMES = ['congruency', 'residue', 'equivalence', 'residueclass'];
  var wheelName = channel({ param: 'wheelname', key: 'cyclic-groups-wheel-name', valid: function (v) { return WHEEL_NAMES.indexOf(v) !== -1 ? v : null; } });
  NT.choice = Object.freeze({ channel: channel, wheelName: wheelName });
})();
