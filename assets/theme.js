/* Shared site-header behavior: the Tools menu disclosure and the
   day/night toggle. Loaded as a plain <script src> in <head>, right after
   assets/nt-choice.js: it sets the initial [data-theme] attribute at once
   (before first paint), then, once the document is parsed, wires up the
   visible switch, persists the choice, and keeps tabs in sync. The three
   persistence channels below are implemented by NT.choice.

   Why three persistence channels instead of just localStorage:

   These pages are opened straight from disk (file://), per this project's
   zero-server model. Firefox ships privacy.file_unique_origin=true by
   default, which gives every file:// DOCUMENT its own opaque origin — so
   each page gets its OWN isolated localStorage partition, and a theme saved
   on one tool is invisible to the next one you open. Verified directly: a
   real Firefox profile accumulates one
   storage/default/file++++<full path>.html directory per page, each holding
   its own separate 'site-theme'. Chrome instead puts every file:// document
   in one shared "file://" origin, which is why localStorage alone looked
   like it worked. Persistence therefore cannot rely on any single
   origin-scoped store.

   Layered most-portable first:
     1. THEME_PARAM on the link itself — every same-site link is rewritten to
        carry ?theme=..., so the choice travels with the navigation and is
        immune to any origin or storage-permission model. This is the channel
        that actually carries the theme across tools on file://, and it also
        covers middle-click / "open link in new tab".
     2. document.cookie — shared across file:// documents in Firefox
        (verified empirically), and normal everywhere over http(s). Chrome
        silently drops cookie writes on file://, which is harmless here.
     3. localStorage — the primary store for http(s) deployments and for
        Chrome's shared file:// origin.
   Reads consult them in that order; a write writes all of them.

   window.name is deliberately NOT used as a fallback: browsers reset it to
   "" on cross-origin navigation, and under file_unique_origin every file://
   navigation is cross-origin — so it is cleared by the very hop it would
   need to survive.

   With no explicit choice in any of those channels the page follows the
   operating system's prefers-color-scheme and keeps following it live;
   nothing is persisted and no link is decorated until the visitor flips the
   toggle, so the OS preference stays in charge on every page.

   A page shown in one theme only says so on its root element:
   <html data-only-theme="night"> (Finite Groups). It takes that theme
   whatever the visitor's own, which is neither changed nor forgotten: its
   links still carry it, and every other page still shows it. Where the
   visitor's theme is another, the root also gets data-theme-from="day",
   from which such a page may turn to its own. Its switch shows the theme
   the page has, and cannot be flipped. */
(function(){
  "use strict";
  /* Explicit choices only. The legacy 'site-theme' key is dropped on load:
     earlier builds saved the hard-coded 'night' default for every visitor,
     so a value there cannot be told apart from a real choice. */
  var STORAGE_KEY = 'site-theme-choice';
  var LEGACY_KEY = 'site-theme';

  function valid(theme){
    return (theme === 'day' || theme === 'night') ? theme : null;
  }

  var choice = NT.choice.channel({ param: 'theme', key: STORAGE_KEY, valid: valid });
  var explicitTheme = choice.explicit, persist = choice.persist;

  var systemQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;

  function fromSystem(){
    return (systemQuery && systemQuery.matches) ? 'day' : 'night';
  }

  function readTheme(){
    return explicitTheme() || fromSystem();
  }

  // The one theme of a page that has only one, else null.
  var only = valid(document.documentElement.getAttribute('data-only-theme'));

  function dropLegacy(){
    try{ localStorage.removeItem(LEGACY_KEY); }catch(e){}
    try{
      if (new RegExp('(?:^|; *)' + LEGACY_KEY + '=').test(document.cookie || '')){
        document.cookie = LEGACY_KEY + '=;path=/;max-age=0;samesite=lax';
      }
    }catch(e){}
  }

  function applyTheme(theme, input, explicit){
    var root = document.documentElement;
    if (!only) root.setAttribute('data-theme', theme);
    if (input) input.checked = (root.getAttribute('data-theme') === 'day');
    if (explicit) choice.decorateLinks(theme);
  }

  function setTheme(theme){
    persist(theme);
    applyTheme(theme, document.getElementById('theme-switch-input'), true);
  }

  /* Tools menu in the site header: one button discloses the nav panel.
     Escape or a click/focus outside the header closes it; Escape returns
     focus to the button so keyboard users keep their place. */
  function initMenu(){
    var header = document.querySelector('.site-header');
    var button = header && header.querySelector('.site-menu-toggle');
    if (!button) return;

    function setOpen(open, refocus){
      header.classList.toggle('is-menu-open', open);
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (!open && refocus) button.focus();
    }
    function isOpen(){ return button.getAttribute('aria-expanded') === 'true'; }

    button.addEventListener('click', function(){
      setOpen(!isOpen(), false);
      if (isOpen()){
        var first = header.querySelector('.site-nav-link.is-active') || header.querySelector('.site-nav-link');
        if (first) first.focus();
      }
    });
    document.addEventListener('keydown', function(e){
      if (e.key === 'Escape' && isOpen()) setOpen(false, true);
    });
    document.addEventListener('click', function(e){
      if (isOpen() && !header.contains(e.target)) setOpen(false, false);
    });
    document.addEventListener('focusin', function(e){
      if (isOpen() && !header.contains(e.target)) setOpen(false, false);
    });
  }

  function init(){
    initMenu();
    dropLegacy();
    var explicit = explicitTheme();
    if (explicit) persist(explicit);
    choice.stripUrlParam();

    var input = document.getElementById('theme-switch-input');
    applyTheme(explicit || fromSystem(), input, !!explicit);

    if (input && only) input.disabled = true;
    else if (input){
      input.addEventListener('change', function(){
        setTheme(input.checked ? 'day' : 'night');
      });
    }
    choice.onStorage(function(){
      var chosen = explicitTheme();
      applyTheme(chosen || fromSystem(), document.getElementById('theme-switch-input'), !!chosen);
    });
    if (systemQuery){
      var follow = function(){
        if (!explicitTheme()) applyTheme(fromSystem(), document.getElementById('theme-switch-input'), false);
      };
      if (systemQuery.addEventListener) systemQuery.addEventListener('change', follow);
      else if (systemQuery.addListener) systemQuery.addListener(follow);
    }
  }

  // Before first paint: this script runs in <head>.
  var own = readTheme();
  document.documentElement.setAttribute('data-theme', only || own);
  if (only && own !== only) document.documentElement.setAttribute('data-theme-from', own);

  if (document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
