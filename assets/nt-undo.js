/* NT.undo — Undo/Redo histories held in memory for one page load (Factor
   Tree's and the Venn Diagram's palette and work area).

     create(o) -> { record, step, clear, sync }
       o.undoBtn, o.redoBtn  the buttons; each is disabled while its stack is empty
       o.current()           a snapshot of the state now
       o.restore(snap)       puts a snapshot back
       o.same(a, b)          whether two snapshots are equal (default ===)
       o.live()              false while another history owns the buttons
                             (default: always true)
       o.max                 the most steps kept on each stack (default 100)
     record(before)  after a gesture: before is the snapshot taken ahead of
                     it; a gesture that changed nothing is not a step
     step(undoing)   undoes (true) or redoes (false) one step; when that
                     empties the stack, focus moves to the other button
     clear()         forgets every step
     sync()          sets the buttons' disabled state

     bindKeys(o)     Ctrl/Cmd+Z calls o.undo(), Ctrl/Cmd+Shift+Z or Ctrl+Y
                     o.redo(), except while o.blocked() (optional) or while
                     typing in a field, which keeps the browser's own text undo

   Classic script, IIFE, "use strict"; needs nothing first. */
(function () {
  "use strict";
  var NT = window.NT = window.NT || {};

  function create(o) {
    var undo = [], redo = [], max = o.max || 100;
    var same = o.same || function (a, b) { return a === b; };
    var live = o.live || function () { return true; };

    function push(stack, snap) {
      stack.push(snap);
      if (stack.length > max) stack.shift();
    }
    function sync() {
      if (!live()) return;
      o.undoBtn.disabled = undo.length === 0;
      o.redoBtn.disabled = redo.length === 0;
    }
    function record(before) {
      if (same(before, o.current())) return;
      push(undo, before);
      redo.length = 0;
      sync();
    }
    function step(undoing) {
      var from = undoing ? undo : redo, to = undoing ? redo : undo;
      if (!from.length) return;
      push(to, o.current());
      o.restore(from.pop());
      sync();
      if ((undoing ? o.undoBtn : o.redoBtn).disabled) (undoing ? o.redoBtn : o.undoBtn).focus();
    }
    function clear() {
      undo.length = 0;
      redo.length = 0;
      sync();
    }
    return Object.freeze({ clear: clear, record: record, step: step, sync: sync });
  }

  function bindKeys(o) {
    document.addEventListener('keydown', function (e) {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.isComposing || (o.blocked && o.blocked())) return;
      var t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      var k = String(e.key).toLowerCase();
      if (k === 'z' && !e.shiftKey) {
        e.preventDefault();
        o.undo();
      } else if ((k === 'z' && e.shiftKey) || (k === 'y' && e.ctrlKey)) {
        e.preventDefault();
        o.redo();
      }
    });
  }

  NT.undo = Object.freeze({ bindKeys: bindKeys, create: create });
  Object.defineProperty(NT, 'undo', { writable: false, configurable: false });
})();
