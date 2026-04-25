import { useEffect } from "react";

/**
 * useContentProtection
 * ─────────────────────────────────────────────────────────────────
 * Comprehensive content-protection hook.
 *
 * Features
 *  1. Block right-click / context menu
 *  2. Block text selection
 *  3. Block copy / cut
 *  4. Block drag
 *  5. Block keyboard shortcuts (PrintScreen, F12, DevTools, print, save…)
 *  6. PrintScreen detection → clipboard poison + screen black-out overlay
 *  7. Blur content on window blur / tab switch / visibility change
 *  8. CSS user-select + pointer-events injection
 *  9. Optional invisible watermark (pass { userId } in options)
 * 10. Cleanup everything on unmount
 *
 * Usage
 *   useContentProtection();                        // basic
 *   useContentProtection({ userId: "U_12345" });   // with watermark
 *
 * @param {{ userId?: string }} [options]
 */
export default function useContentProtection(options = {}) {
  const { userId } = options;

  useEffect(() => {

    // ── 0. Inject global CSS ───────────────────────────────────────────
    const styleTag = document.createElement("style");
    styleTag.id = "__cph_style__";
    styleTag.textContent = `
      * {
        -webkit-user-select: none !important;
        -moz-user-select:    none !important;
        -ms-user-select:     none !important;
        user-select:         none !important;
      }

      /* ✅ FIX 1: Do NOT block pointer-events on video/audio.
         Blocking them kills play/pause, fullscreen, seek, volume controls.
         Only block dragging via dragstart event (handled in JS below). */
      img {
        pointer-events: none !important;
        -webkit-user-drag: none !important;
        user-drag: none !important;
      }

      /* ✅ Allow video controls to work — only block the default
         browser context-menu on video (handled in JS with exceptions) */
      video, audio {
        -webkit-user-drag: none !important;
        user-drag: none !important;
      }

      ::selection { background: transparent !important; }
    `;
    document.head.appendChild(styleTag);


    // ── Helper: get the active fullscreen root (vendor-prefixed) ─────────
    const getFullscreenEl = () =>
      document.fullscreenElement       ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement    ||
      document.msFullscreenElement     ||
      null;

    // ── Helper: build a black-out overlay div ─────────────────────────
    const makeOverlay = (id) => {
      const el = document.createElement("div");
      el.id = id;
      Object.assign(el.style, {
        display:        "none",
        position:       "fixed",
        inset:          "0",
        background:     "black",
        color:          "white",
        zIndex:         "2147483647",
        justifyContent: "center",
        alignItems:     "center",
        flexDirection:  "column",
        gap:            "12px",
        fontSize:       "1.4rem",
        fontFamily:     "sans-serif",
        pointerEvents:  "none",
      });
      el.innerHTML = `
        <span style="font-size:3rem">🚫</span>
        <span>Screenshot Detected — Content Hidden</span>
      `;
      return el;
    };

    // ── 1a. Normal-mode overlay (appended to body) ────────────────────
    const overlay = makeOverlay("__cph_overlay__");
    document.body.appendChild(overlay);

    // ── 1b. Fullscreen overlay (re-parented into fullscreen element) ──
    const fsOverlay = makeOverlay("__cph_fs_overlay__");

    // ── showOverlay: works in BOTH normal and fullscreen mode ─────────
    const showOverlay = (ms = 2500) => {
      const fsEl = getFullscreenEl();
      if (fsEl) {
        if (!fsEl.contains(fsOverlay)) fsEl.appendChild(fsOverlay);
        fsOverlay.style.display = "flex";
        setTimeout(() => { fsOverlay.style.display = "none"; }, ms);
      } else {
        overlay.style.display = "flex";
        setTimeout(() => { overlay.style.display = "none"; }, ms);
      }
    };


    // ── 2. Watermark canvas ───────────────────────────────────────────
    // buildWatermark() returns a ready <div> — call it once for body,
    // then again when fullscreen activates so the watermark appears there too.
    const buildWatermarkEl = (id) => {
      const canvas = document.createElement("canvas");
      canvas.width  = window.innerWidth  || 1920;
      canvas.height = window.innerHeight || 1080;
      const ctx = canvas.getContext("2d");
      ctx.font      = "16px Arial";
      ctx.fillStyle = "rgba(160,160,160,0.10)";
      ctx.rotate(-30 * (Math.PI / 180));
      const stamp = `ID:${userId}  ${new Date().toISOString().slice(0, 10)}`;
      for (let y = -canvas.height; y < canvas.height * 2; y += 90) {
        for (let x = -canvas.width; x < canvas.width * 2; x += 280) {
          ctx.fillText(stamp, x, y);
        }
      }
      const el = document.createElement("div");
      el.id = id;
      Object.assign(el.style, {
        position:      "fixed",
        inset:         "0",
        background:    `url(${canvas.toDataURL()})`,
        pointerEvents: "none",
        zIndex:        "2147483646",
        opacity:       "1",
      });
      return el;
    };

    let watermarkEl   = null;   // lives in <body>
    let fsWatermarkEl = null;   // lives in fullscreen element

    if (userId) {
      watermarkEl = buildWatermarkEl("__cph_wm__");
      document.body.appendChild(watermarkEl);
    }


    // ── 3. Block right-click ──────────────────────────────────────────
    // ✅ FIX 2: Allow right-click ON video/audio so the browser's native
    //    "fullscreen", "play", "download" menu still works for controls.
    //    Block everywhere else.
    const blockContext = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === "video" || tag === "audio") return; // allow native video menu
      e.preventDefault();
    };

    // ── 4. Block text selection ───────────────────────────────────────
    const blockSelect = (e) => e.preventDefault();

    // ── 5. Block copy / cut ───────────────────────────────────────────
    const blockCopy = (e) => {
      e.preventDefault();
      // Poison any clipboard content that still makes it through
      if (e.clipboardData) {
        e.clipboardData.setData("text/plain", "");
      }
    };

    // ── 6. Block drag ─────────────────────────────────────────────────
    const blockDrag = (e) => e.preventDefault();


    // ── 7. Keyboard shield ────────────────────────────────────────────
    const blockKeys = (e) => {
      const k = e.key?.toLowerCase();

      // PrintScreen — keydown won't fire on every OS, but try anyway
      if (k === "printscreen") {
        e.preventDefault();
        return;
      }

      // F12
      if (k === "f12") { e.preventDefault(); return; }

      if (e.ctrlKey || e.metaKey) {
        // Ctrl/Cmd + P (print), S (save), U (view-source)
        if (["p", "s", "u"].includes(k)) { e.preventDefault(); return; }

        if (e.shiftKey) {
          // Ctrl+Shift+I/J/C → DevTools
          // Ctrl+Shift+S     → screenshot shortcut in some browsers
          if (["i", "j", "c", "s"].includes(k)) { e.preventDefault(); return; }

          // Mac: Cmd+Shift+3 / 4 / 5 → screenshots & screen recorder
          if (["3", "4", "5"].includes(k)) { e.preventDefault(); return; }
        }
      }
    };

    // ── 8. PrintScreen keyUP → clipboard poison + overlay ─────────────
    //    (keydown is often suppressed by OS; keyup fires reliably)
    const detectPrintScreen = (e) => {
      if (e.key === "PrintScreen") {
        // Overwrite clipboard so the captured image is empty / blank
        navigator.clipboard?.writeText("").catch(() => {});
        showOverlay(3000);
      }
    };


    // ── 9. Blur / hide on focus loss & tab switch ──────────────────────
    const isFullscreen = () => !!getFullscreenEl();

    const blurBody  = () => {
      if (isFullscreen()) return;
      document.body.style.filter = "blur(20px)";
    };
    const focusBody = () => { document.body.style.filter = "none"; };

    const handleVisibility = () => {
      if (document.hidden) {
        if (isFullscreen()) return;
        blurBody();
      } else {
        focusBody();
      }
    };

    // ── 10. Fullscreen change — inject ALL protection into fsEl ──────────
    //
    //  WHY: When a <video> goes fullscreen the browser renders the
    //  fullscreen element in an isolated top-layer. Your document-level
    //  listeners still fire for keyboard events, but:
    //    • The CSS <style> in <head> does NOT apply inside the top-layer
    //      on some browsers (Safari especially).
    //    • DOM overlays appended to <body> are NOT visible inside fsEl.
    //    • The fsEl becomes its own stacking context.
    //  FIX: On every fullscreenchange we:
    //    1. Inject a <style> tag directly into fsEl
    //    2. Move/append the overlay into fsEl
    //    3. Move/append the watermark into fsEl
    //    4. Attach keydown/keyup listeners to fsEl as well (belt+braces)

    let fsStyleTag = null;

    const handleFullscreenChange = () => {
      const fsEl = getFullscreenEl();

      if (fsEl) {
        // ── entering fullscreen ──────────────────────────────────────

        focusBody(); // clear any accidental blur on body

        // 1. Inject protection CSS into the fullscreen element
        if (!fsEl.querySelector("#__cph_fs_style__")) {
          fsStyleTag = document.createElement("style");
          fsStyleTag.id = "__cph_fs_style__";
          fsStyleTag.textContent = `
            * {
              -webkit-user-select: none !important;
              user-select: none !important;
            }
            ::selection { background: transparent !important; }
          `;
          fsEl.appendChild(fsStyleTag);
        }

        // 2. Move fsOverlay into fullscreen element
        if (!fsEl.contains(fsOverlay)) {
          fsEl.appendChild(fsOverlay);
        }

        // 3. Move/inject watermark into fullscreen element
        if (userId) {
          // Remove old one if present from a previous session
          fsEl.querySelector("#__cph_fs_wm__")?.remove();
          fsWatermarkEl = buildWatermarkEl("__cph_fs_wm__");
          fsEl.appendChild(fsWatermarkEl);
        }

        // 4. Also attach key listeners directly on fsEl (Safari/Firefox need this)
        fsEl.addEventListener("keydown", blockKeys,         { capture: true });
        fsEl.addEventListener("keyup",   detectPrintScreen, { capture: true });

      } else {
        // ── exiting fullscreen ───────────────────────────────────────

        // Clean up fsEl-specific nodes (they leave the DOM with the fsEl anyway,
        // but explicit removal avoids memory leaks if fsEl stays in the tree)
        fsStyleTag?.remove();
        fsStyleTag = null;
        fsOverlay.style.display = "none";
        fsWatermarkEl?.remove();
        fsWatermarkEl = null;

        focusBody();
      }
    };


    // ── Register all listeners ─────────────────────────────────────────
    document.addEventListener("contextmenu",      blockContext,      { capture: true });
    document.addEventListener("selectstart",      blockSelect,       { capture: true });
    document.addEventListener("copy",             blockCopy,         { capture: true });
    document.addEventListener("cut",              blockCopy,         { capture: true });
    document.addEventListener("dragstart",        blockDrag,         { capture: true });
    document.addEventListener("keydown",          blockKeys,         { capture: true });
    document.addEventListener("keyup",            detectPrintScreen, { capture: true });
    window.addEventListener  ("blur",             blurBody);
    window.addEventListener  ("focus",            focusBody);
    document.addEventListener("visibilitychange", handleVisibility);
    // ✅ Fullscreen change listeners (vendor-prefixed for Safari / old Edge)
    document.addEventListener("fullscreenchange",       handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    document.addEventListener("mozfullscreenchange",    handleFullscreenChange);
    document.addEventListener("MSFullscreenChange",     handleFullscreenChange);


    // ── Cleanup ────────────────────────────────────────────────────────
    return () => {
      document.removeEventListener("contextmenu",      blockContext,      { capture: true });
      document.removeEventListener("selectstart",      blockSelect,       { capture: true });
      document.removeEventListener("copy",             blockCopy,         { capture: true });
      document.removeEventListener("cut",              blockCopy,         { capture: true });
      document.removeEventListener("dragstart",        blockDrag,         { capture: true });
      document.removeEventListener("keydown",          blockKeys,         { capture: true });
      document.removeEventListener("keyup",            detectPrintScreen, { capture: true });
      window.removeEventListener  ("blur",             blurBody);
      window.removeEventListener  ("focus",            focusBody);
      document.removeEventListener("visibilitychange", handleVisibility);
      document.removeEventListener("fullscreenchange",       handleFullscreenChange);
      document.removeEventListener("webkitfullscreenchange", handleFullscreenChange);
      document.removeEventListener("mozfullscreenchange",    handleFullscreenChange);
      document.removeEventListener("MSFullscreenChange",     handleFullscreenChange);

      // Also detach from any currently-active fullscreen element
      const fsEl = getFullscreenEl();
      if (fsEl) {
        fsEl.removeEventListener("keydown", blockKeys,         { capture: true });
        fsEl.removeEventListener("keyup",   detectPrintScreen, { capture: true });
      }

      document.body.style.filter = "none";
      document.getElementById("__cph_style__")     ?.remove();
      document.getElementById("__cph_overlay__")   ?.remove();
      document.getElementById("__cph_fs_overlay__")?.remove();
      document.getElementById("__cph_wm__")        ?.remove();
      document.getElementById("__cph_fs_wm__")     ?.remove();
      document.getElementById("__cph_fs_style__")  ?.remove();
    };
  }, [userId]);
}