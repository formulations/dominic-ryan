/* DOMINIC RYAN — native-focus correspondence viewport controller. */
(function () {
  "use strict";
  window.createDRContactViewport = function (options) {
    const { overlay, dialog, isOpen, activeField } = options;
    const media = window.matchMedia("(max-width: 760px), (hover: none) and (pointer: coarse)");
    const vv = window.visualViewport;
    let baseline = null;
    let originalViewport = null;
    let viewportMeta = null;
    // Limit browser-initiated focus magnification only while the mobile modal is open.
    // Restore the original declaration verbatim when the modal closes.
    function guardFocusZoom() {
      if (viewportMeta || (vv && Math.abs(vv.scale - 1) > .02)) return;
      const meta = document.querySelector('meta[name="viewport"]');
      if (!meta) return;
      viewportMeta = meta;
      originalViewport = meta.getAttribute("content");
      const parts = (originalViewport || "width=device-width, initial-scale=1").split(",").map(x=>x.trim()).filter(x=>x && !/^maximum-scale\s*=/i.test(x));
      meta.setAttribute("content", parts.concat("maximum-scale=1").join(", "));
    }
    function restoreViewport() {
      if (!viewportMeta) return;
      if (originalViewport === null) viewportMeta.removeAttribute("content");
      else viewportMeta.setAttribute("content", originalViewport);
      viewportMeta = null;
      originalViewport = null;
    }
    const put = (key, value) => overlay.style.setProperty("--dr-" + key, value + "px");
    const keys = ["viewport-top", "viewport-left", "viewport-width", "viewport-height", "editor-height", "stable-wrap-height", "stable-message-height", "scroll-clearance", "keyboard-reserve", "keyboard-scrollport-limit", "keyboard-visible-height"];
    function reset() {
      restoreViewport();
      baseline = null;
      keys.forEach(key => overlay.style.removeProperty("--dr-" + key));
      overlay.classList.remove("is-keyboard-open", "dr-contact-short");
    }
    function sync() {
      if (!isOpen() || !media.matches || baseline) return;
      const width = document.documentElement.clientWidth;
      const height = Math.round(vv && Math.abs(vv.scale - 1) < .02 ? vv.height : window.innerHeight);
      baseline = {width, height};
      guardFocusZoom();
      overlay.classList.toggle("dr-contact-short", window.matchMedia("(max-height:740px)").matches);
      put("viewport-width", width);
      put("viewport-height", height);
      for (const [selector, key] of [[".dr-contact-message-wrap", "stable-wrap-height"], [".dr-contact-message", "stable-message-height"]]) {
        const el = dialog.querySelector(selector);
        if (el) {
          const min = parseFloat(getComputedStyle(el).minHeight);
          if (Number.isFinite(min)) put(key, min);
        }
      }
    }
    // Keep the original scrollport geometry throughout focus and keyboard changes.
    // Safari handles focus scrolling natively; do not subtract keyboard height or
    // follow visualViewport offsets, which can create a second clearance gap.
    // No viewport panning, programmatic focus scrolling, or scale compensation.
    function schedule() { /* compatibility: intentionally no continuous resizing */ }
    window.addEventListener("orientationchange", () => {
      if (!isOpen()) return;
      reset();
      requestAnimationFrame(() => requestAnimationFrame(sync));
    });
    return { reset, sync, schedule, isCompact: () => media.matches };
  };
})();
