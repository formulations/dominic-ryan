/* DOMINIC RYAN — contact modal visual viewport controller. */
(function () {
  "use strict";
  window.createDRContactViewport = function (options) {
    const { overlay, dialog, editor, isOpen, isConfirming, activeField, scrollPanel } = options;
    const media = window.matchMedia("(max-width: 760px), (hover: none) and (pointer: coarse)");
    const vv = window.visualViewport;
    const keys = ["viewport-top", "viewport-left", "viewport-width", "viewport-height",
      "viewport-shell-height", "stable-wrap-height", "stable-message-height", "keyboard-visible-height"];
    let frame = null, revealFrame = null, revealRequested = false;
    let last = null;
    let composing = false;
    const put = (key, value) => {
      const next = Math.round(value) + "px";
      const property = "--dr-" + key;
      if (overlay.style.getPropertyValue(property) !== next) overlay.style.setProperty(property, next);
    };
    const eligible = () => isOpen() && media.matches;
    const normalScale = () => !vv || Math.abs(vv.scale - 1) < .02;
    function reset() {
      if (frame !== null) cancelAnimationFrame(frame);
      if (revealFrame !== null) cancelAnimationFrame(revealFrame);
      frame = revealFrame = null;
      revealRequested = false;
      last = null;
      composing = false;
      keys.forEach(key => overlay.style.removeProperty("--dr-" + key));
      overlay.classList.remove("dr-contact-short", "is-keyboard-open");
    }
    function rememberEditorMinimums() {
      for (const [selector, key] of [[".dr-contact-message-wrap", "stable-wrap-height"], [".dr-contact-message", "stable-message-height"]]) {
        overlay.style.removeProperty("--dr-" + key);
        const el = dialog.querySelector(selector);
        if (!el) continue;
        const min = parseFloat(getComputedStyle(el).minHeight);
        if (Number.isFinite(min)) put(key, min);
      }
    }
    // Reveal only the focused input or collapsed editor caret; never change the
    // selection, focus, page scroll, zoom, or the scroll position while browsing.
    function reveal() {
      revealFrame = null;
      if (!eligible() || !normalScale() || composing || isConfirming() || dialog.classList.contains("is-success")) return;
      const field = activeField();
      const panel = scrollPanel();
      if (!field || !panel || !panel.contains(field) || !panel.clientHeight) return;
      let rect = field.getBoundingClientRect();
      if (field === editor) {
        const selection = window.getSelection();
        if (selection && selection.rangeCount && selection.isCollapsed &&
            editor.contains(selection.focusNode)) {
          const caret = selection.getRangeAt(0).getBoundingClientRect();
          if (caret.height > 0) rect = caret;
          else if (rect.height > panel.clientHeight - 60) return;
        } else if (rect.height > panel.clientHeight - 60 || (selection && !selection.isCollapsed)) {
          return;
        }
      }
      if (!rect.height) return;
      const bounds = panel.getBoundingClientRect();
      const top = Math.max(bounds.top, vv ? vv.offsetTop : 0) + Math.min(46, panel.clientHeight / 4);
      const bottom = Math.min(bounds.bottom, vv ? vv.offsetTop + vv.height : window.innerHeight) - 12;
      if (bottom <= top || rect.height > bottom - top) return;
      const delta = rect.bottom > bottom ? rect.bottom - bottom : rect.top < top ? rect.top - top : 0;
      if (Math.abs(delta) > 2) {
        panel.scrollTop = Math.max(0, Math.min(panel.scrollHeight - panel.clientHeight, panel.scrollTop + delta));
      }
    }
    function queueReveal() {
      if (revealFrame !== null) return;
      revealFrame = requestAnimationFrame(reveal);
    }
    // Keep layout width stable, but follow the usable height of the screen
    // when browser chrome or the software keyboard changes. During manual
    // pinch zoom, leave geometry alone and let the browser pan/zoom natively.
    function sync() {
      if (!isOpen()) return;
      if (!media.matches) { reset(); return; }
      if (!normalScale()) { revealRequested = false; return; }
      const width = document.documentElement.clientWidth || window.innerWidth;
      const height = (vv && vv.height > 0) ? vv.height : window.innerHeight;
      if (!(width > 0 && height > 0)) return;
      const overlayTop = overlay.getBoundingClientRect().top;
      const top = Math.max(0, (vv ? vv.offsetTop : 0) - overlayTop);
      const newWidth = !last || Math.abs(last.width - width) > 1;
      const heightReduced = !!last && last.height - height > 2;
      put("viewport-width", width);
      put("viewport-height", height);
      put("viewport-top", top);
      // The backdrop must encompass the entire visible region, including when
      // Safari's browser bars retract and visualViewport grows beyond 100svh.
      put("viewport-shell-height", Math.max(document.documentElement.clientHeight, window.innerHeight, top + height));
      if (newWidth) {
        overlay.classList.toggle("dr-contact-short", window.matchMedia("(max-height:740px)").matches);
        rememberEditorMinimums();
      }
      last = {width, height};
      const shouldReveal = revealRequested || (heightReduced && !!activeField());
      revealRequested = false;
      if (shouldReveal) queueReveal();
    }
    function schedule(ensureVisible = false) {
      if (!isOpen()) return;
      if (ensureVisible === true) revealRequested = true;
      if (frame !== null) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        sync();
      });
    }
    const geometryChanged = () => schedule();
    window.addEventListener("resize", geometryChanged, {passive:true});
    window.addEventListener("orientationchange", geometryChanged, {passive:true});
    if (vv) {
      vv.addEventListener("resize", geometryChanged, {passive:true});
      vv.addEventListener("scroll", geometryChanged, {passive:true});
    }
    if (media.addEventListener) media.addEventListener("change", geometryChanged);
    else if (media.addListener) media.addListener(geometryChanged);
    overlay.addEventListener("focusin", () => {
      if (eligible() && activeField()) schedule(true);
    });
    overlay.addEventListener("focusout", () => { composing = false; schedule(); });
    overlay.addEventListener("compositionstart", () => { composing = true; });
    overlay.addEventListener("compositionend", () => { composing = false; if (eligible()) schedule(true); });
    overlay.addEventListener("input", event => {
      const field = activeField();
      if (eligible() && !composing && !event.isComposing && field &&
          (event.target === field || field.contains(event.target))) schedule(true);
    });
    return { reset, sync, schedule, isCompact: () => media.matches };
  };
})();
