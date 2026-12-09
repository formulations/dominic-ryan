/* DOMINIC RYAN — shared correspondence viewport controller. */
(function () {
  "use strict";
  window.createDRContactViewport = function (options) {
    const { overlay, dialog, editor, isOpen, isConfirming, activeField, scrollPanel } = options;
    const media = window.matchMedia("(max-width: 760px), (hover: none) and (pointer: coarse)");
    const vv = window.visualViewport;
    let baseline = null, locked = null, timer = 0, frame = 0;
    const read = () => ({width: Math.round(vv ? vv.width : innerWidth), height: Math.round(vv ? vv.height : innerHeight), top: Math.round(vv ? vv.offsetTop : 0), left: Math.round(vv ? vv.offsetLeft : 0)});
    const put = (key, value) => overlay.style.setProperty("--dr-" + key, value + "px");
    const clear = () => ["viewport-top", "viewport-left", "viewport-width", "viewport-height", "editor-height"].forEach(key => overlay.style.removeProperty("--dr-" + key));
    function anchor(v) { put("viewport-top", v.top); put("viewport-left", v.left); }
    function fitEditor() {
      if (!locked || isConfirming()) return;
      const panel = scrollPanel(), content = dialog.querySelector(".dr-contact-form-content");
      if (!panel || !content) return;
      const ps = getComputedStyle(panel), ds = getComputedStyle(dialog);
      const fixed = content.getBoundingClientRect().height - editor.getBoundingClientRect().height + (parseFloat(ps.paddingTop)||0) + (parseFloat(ps.paddingBottom)||0) + (parseFloat(ds.borderTopWidth)||0) + (parseFloat(ds.borderBottomWidth)||0);
      const height = Math.max(48, Math.min(220, Math.floor(locked.height - 16 - fixed - 4)));
      put("editor-height", height);
    }
    function commit() {
      if (!isOpen()) return;
      if (!media.matches) { baseline = locked = null; clear(); overlay.classList.remove("is-keyboard-open"); return; }
      const v = read();
      if (!baseline || Math.abs(v.width - baseline.width) > 28) {
        locked = null;
        baseline = { ...v, height: Math.max(v.height, document.documentElement.clientHeight, window.innerHeight) };
        overlay.classList.remove("is-keyboard-open");
        overlay.style.removeProperty("--dr-editor-height");
      }
      const loss = baseline.height - v.height;
      if (locked) {
        // Do not resize for keyboard type, suggestions, caret movement or focus changes.
        // Restore on actual viewport recovery, even when iOS retains input focus.
        if (loss > 65) { anchor(v); return; }
        locked = null;
        overlay.classList.remove("is-keyboard-open");
        overlay.style.removeProperty("--dr-editor-height");
        baseline = v;
        scrollPanel().scrollTop = 0;
      }
      if (activeField() && loss > 100 && !isConfirming()) {
        // Reserve room for changes in native keyboard/accessory height.
        locked = {width: v.width, height: Math.max(120, v.height - 48)};
        overlay.classList.add("is-keyboard-open");
        put("viewport-width", locked.width); put("viewport-height", locked.height);
        anchor(v);
        fitEditor();
        scrollPanel().scrollTop = 0;
        return;
      }
      // Keep the pre-keyboard baseline during the opening animation.
      if (!activeField() && loss < 100) baseline = v;
      put("viewport-width", v.width); put("viewport-height", v.height); anchor(v);
    }
    function schedule() {
      if (!isOpen()) return;
      clearTimeout(timer);
      timer = setTimeout(commit, 240);
    }
    function pan() {
      if (!isOpen() || !locked || frame) return;
      // Compensate native visual-viewport panning only; no size/layout calculation.
      frame = requestAnimationFrame(() => { frame = 0; if (isOpen() && locked) anchor(read()); });
    }
    function reset() {
      clearTimeout(timer); timer = 0;
      if (frame) cancelAnimationFrame(frame); frame = 0;
      baseline = locked = null; clear(); overlay.classList.remove("is-keyboard-open");
    }
    if (vv) { vv.addEventListener("resize", schedule); vv.addEventListener("scroll", pan); }
    window.addEventListener("resize", schedule);
    window.addEventListener("orientationchange", () => { reset(); schedule(); });
    dialog.addEventListener("focusin", schedule);
    dialog.addEventListener("focusout", schedule);
    return { reset, sync: commit, schedule, isCompact: () => media.matches };
  };
})();
