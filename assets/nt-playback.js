/* NT.playback — the Play/Pause, Step and speed controls shared by the
   step-through tools. A page owns its run (what a step does, where it is);
   this module owns the loop: Play runs one step per dwell (or a batch per
   animation frame at the fastest speeds), Pause stops it, Step runs one step,
   and the Play/Pause button's label and the Step button's disabled state
   follow.

     create(o) -> { play, pause, toggle, step, isPlaying, renderPlayLabel, renderSpeedLabel, syncButtons }

   o.playBtn, o.stepBtn      the buttons (Play's text is common.play / common.pause)
   o.speedInput, o.speedLabel the 1–10 slider and its label (common.speed.<n>); the label is optional
   o.atEnd()                 true once the run has no step left
   o.advance()               runs one step (the page moves its own position); or give o.advanceBy
   o.hasRun()                false while there is no run (default: always true)
   o.rewind()                Play on a finished run calls it first; without it, Play does nothing then
   o.dwell(speed)            ms between steps at that speed; 0 runs o.batch(speed) steps every frame
   o.batch(speed)            steps per frame when dwell is 0 (default 1)
   o.chunk()                 steps per dwell (default 1)
   o.advanceBy(n)            runs n steps at once, in place of n calls of o.advance()
   o.frame()                 runs once after each frame's steps (e.g. a progress readout)
   o.onPlay(), o.onPause()   run as playing starts and stops
   o.onEnd()                 replaces the default end of a run (pause, or after Step: disable Step)

   Classic script, IIFE, "use strict"; needs NT.i18n first. */
(function () {
  "use strict";
  var NT = window.NT = window.NT || {};
  var translate = NT.i18n.translate;

  function create(o) {
    var playing = false, rafId = null, lastAdvance = 0;
    var hasRun = o.hasRun || function () { return true; };
    var done = function () { return !hasRun() || o.atEnd(); };
    var speed = function () { return parseInt(o.speedInput.value, 10); };

    function renderPlayLabel() { o.playBtn.textContent = translate(playing ? 'common.pause' : 'common.play'); }
    function renderSpeedLabel() { if (o.speedLabel) o.speedLabel.textContent = translate('common.speed.' + o.speedInput.value); }
    function syncButtons() { renderPlayLabel(); o.stepBtn.disabled = done(); }

    function end() {
      if (o.onEnd) o.onEnd();
      else if (playing) pause();
      else { o.stepBtn.disabled = true; renderPlayLabel(); }
    }

    function run(n) {
      if (o.advanceBy) o.advanceBy(n);
      else for (var i = 0; i < n && !done(); i++) o.advance();
    }

    function frame(ts) {
      if (!playing) return;
      var v = speed(), dwell = o.dwell ? o.dwell(v) : 0;
      if (dwell) {
        if (!lastAdvance) lastAdvance = ts;
        if (ts - lastAdvance >= dwell) { run(o.chunk ? o.chunk() : 1); lastAdvance = ts; }
      } else {
        run(o.batch ? o.batch(v) : 1);
      }
      if (!playing) return;
      if (o.frame) o.frame();
      if (done()) { end(); return; }
      rafId = requestAnimationFrame(frame);
    }

    function play() {
      if (playing || !hasRun()) return;
      if (o.atEnd()) {
        if (!o.rewind) return;
        o.rewind();
      }
      playing = true;
      renderPlayLabel();
      o.stepBtn.disabled = true;
      lastAdvance = 0;
      if (o.onPlay) o.onPlay();
      rafId = requestAnimationFrame(frame);
    }

    function pause() {
      if (playing) {
        playing = false;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
        if (o.onPause) o.onPause();
      }
      syncButtons();
    }

    function step() {
      if (playing || done()) return;
      run(1);
      if (o.atEnd()) end();
    }

    o.speedInput.addEventListener('input', renderSpeedLabel);
    return Object.freeze({
      isPlaying: function () { return playing; },
      pause: pause, play: play, renderPlayLabel: renderPlayLabel, renderSpeedLabel: renderSpeedLabel, step: step,
      syncButtons: syncButtons,
      toggle: function () { if (playing) pause(); else play(); }
    });
  }

  NT.playback = Object.freeze({ create: create });
})();
