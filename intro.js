(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const intro = $("intro");
  const frame = $("introFrame");
  const skip = $("introSkip");

  // 从风铃页拨开帘子进入时，跳过《创造亚当》开场，直接到画廊
  if (new URLSearchParams(window.location.search).get("from") === "chimes") {
    const reducedEntry = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reducedEntry) {
      const body = document.body;
      const painting = $("painting");
      const wrap = $("paintingWrap");
      const controls = [$("gallery"), document.querySelector(".topbar")].filter(Boolean);
      controls.forEach(el => { el.inert = true; });
      body.classList.add("is-gallery-arriving");
      let cleaned = false;
      const cleanup = () => {
        if (cleaned) return;
        cleaned = true;
        body.classList.remove("is-gallery-arriving", "is-gallery-in-motion");
        controls.forEach(el => { el.inert = false; });
      };
      wrap.addEventListener("animationend", (event) => {
        if (event.target === wrap && event.animationName === "gallery-walk-in") cleanup();
      });
      const ready = painting.decode ? painting.decode().catch(() => {}) : Promise.resolve();
      // A slow image decode must never trap navigation behind an inert page.
      const timeout = new Promise(resolve => setTimeout(resolve, 1200));
      Promise.race([ready, timeout]).then(() => {
        requestAnimationFrame(() => requestAnimationFrame(() => {
          body.classList.add("is-gallery-in-motion");
          setTimeout(cleanup, 1850);
        }));
      });
      // Restore normally when navigating back from the browser cache.
      window.addEventListener("pageshow", event => { if (event.persisted) cleanup(); });
    }
    intro.classList.add("is-gone");
    return;
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EASE = "cubic-bezier(0.76, 0, 0.24, 1)";
  let timers = [];
  let frameAnim = null;
  let finished = false;

  function later(fn, ms) {
    timers.push(setTimeout(fn, ms));
  }

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function finish(immediate) {
    if (finished) return;
    finished = true;
    clearTimers();
    if (frameAnim) {
      frameAnim.cancel();
      frameAnim = null;
    }
    if (immediate || reduced) {
      intro.classList.add("is-gone");
      return;
    }
    intro.style.opacity = "0";
    later(() => intro.classList.add("is-gone"), 900);
  }

  function expandFrame() {
    const r = frame.getBoundingClientRect();
    Object.assign(frame.style, {
      position: "fixed",
      left: r.left + "px",
      top: r.top + "px",
      width: r.width + "px",
      height: r.height + "px",
      margin: "0",
      transform: "none",
      opacity: "1",
    });

    frameAnim = frame.animate(
      [
        { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" },
        { left: "0px", top: "0px", width: window.innerWidth + "px", height: window.innerHeight + "px" },
      ],
      { duration: reduced ? 1 : 1100, easing: EASE, fill: "forwards" }
    );
    intro.classList.add("is-expand");
  }

  skip.addEventListener("click", () => finish(true));
  frame.addEventListener("click", () => finish(true));

  if (reduced) {
    finish(true);
    return;
  }

  later(() => intro.classList.add("is-mark"), 120);
  later(() => intro.classList.add("is-split"), 1100);
  later(() => intro.classList.add("is-hands"), 1700);
  later(() => intro.classList.add("is-touch"), 4600);
  later(expandFrame, 5200);
  later(() => finish(false), 6400);
})();
