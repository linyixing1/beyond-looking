/* Animate the painted drapery in place; no canvas/CORS or network dependency. */
(function () {
  "use strict";
  const painting = document.getElementById("painting");
  if (!painting) return;
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 1000 773");
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("curtain-motion");
  // Masks cover the canopy, ceiling swags, distant drape, column drape and floor cloths.
  // A soft inset keeps the adjacent architecture and frames completely still.
  svg.innerHTML = `
    <defs>
      <filter id="curtain-soft-edge" x="-5%" y="-5%" width="110%" height="110%">
        <feGaussianBlur stdDeviation="1.4" />
      </filter>
      <!-- The outer picture frame never belongs to the animated layer. -->
      <clipPath id="curtain-painted-interior" clipPathUnits="userSpaceOnUse">
        <rect x="16" y="10" width="972" height="753" />
      </clipPath>
      <mask id="curtain-regions" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="773">
        <g fill="white" filter="url(#curtain-soft-edge)">
          <path d="M14 10 L440 10 C383 30 333 58 279 61 L259 56 C225 77 182 91 152 88 C127 106 108 116 82 132 C89 156 78 187 67 214 C54 259 44 314 41 374 C34 421 44 462 43 490 C30 524 33 566 43 593 L35 671 L16 671 Z" />
          <path d="M280 266 C287 263 292 275 298 285 C292 307 283 312 282 332 L282 471 C281 502 287 514 294 527 C311 533 324 548 336 560 L345 583 L338 592 C323 578 312 568 303 562 L275 554 L267 546 L268 506 L270 368 L270 288 Z" />
          <!-- Red swags beneath the upper arch: keep the fresco figures still. -->
          <path d="M355 159 C359 134 376 94 399 67 C417 50 444 36 468 38 L489 43 L506 51 C494 65 486 77 475 89 C455 98 438 105 424 117 C408 131 396 148 368 163 Z" />
          <path d="M506 49 C533 52 553 61 572 73 C592 84 607 93 616 104 C602 103 591 95 578 88 C557 80 539 75 522 65 Z" />
          <!-- Cloth over the balcony and a smaller hanging swag in the distance. -->
          <path d="M367 265 C382 248 399 238 418 237 C448 236 474 245 491 254 L488 264 L424 264 L398 265 Z" />
          <path d="M387 355 C399 355 413 353 423 348 L439 351 L429 361 L423 372 C415 369 409 365 405 361 L394 360 Z" />
          <!-- Left curtain continues into the folds pooled on the floor. -->
          <path d="M16 660 L36 660 C41 675 53 683 66 686 C78 694 88 705 96 719 C105 729 119 741 134 752 L132 763 L16 763 Z" />
          <!-- Right hanging cloth and the broad red folds along the floor. -->
          <path d="M942 622 C959 625 977 628 989 633 L989 762 L787 762 C789 751 803 745 822 743 C839 738 858 734 876 734 C895 731 919 739 935 732 C943 725 943 705 944 686 C946 675 949 668 956 661 C955 649 945 645 942 638 Z" />
        </g>
      </mask>
      <filter id="curtain-wind" x="0" y="0" width="1000" height="773" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
        <feImage id="curtain-wave-map" x="0" y="0" width="1000" height="773" preserveAspectRatio="none" result="wind" />
        <feDisplacementMap in="SourceGraphic" in2="wind" scale="26" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
    <g clip-path="url(#curtain-painted-interior)" mask="url(#curtain-regions)">
      <image href="${painting.getAttribute("src")}" width="1000" height="773" preserveAspectRatio="none" filter="url(#curtain-wind)" />
    </g>`;
  painting.after(svg);
  // A continuous travelling wave, rather than changing random noise in place.
  // Only this small procedural map uses canvas; the painting stays untouched.
  const map = document.createElement("canvas");
  map.width = 256;
  map.height = 198;
  const ctx = map.getContext("2d");
  if (!ctx) { svg.remove(); return; }
  const pixels = ctx.createImageData(map.width, map.height);
  const waveImage = svg.querySelector("#curtain-wave-map");
  const TAU = Math.PI * 2;
  function smoothEdge(start, end, value) {
    const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
    return t * t * (3 - 2 * t);
  }
  function drawWave(seconds) {
    const breeze = 0.9 + 0.1 * Math.sin(seconds * TAU / 23);
    for (let y = 0; y < map.height; y++) {
      const v = y / (map.height - 1);
      // Pinned upper edge; folds gain freedom as they descend.
      const freedom = 0.25 + 0.75 * Math.min(1, v / 0.18);
      for (let x = 0; x < map.width; x++) {
        const u = x / (map.width - 1);
        const phase = TAU * (v * 2.8 - seconds / 12 + u * 0.65);
        const broadFold = Math.sin(phase);
        const trailingFold = Math.sin(phase * 2 + u * TAU * 1.4 + 0.7);
        const across = Math.sin(u * TAU * 3.2 + broadFold * 0.6 - seconds / 19);
        // Taper displacement to zero near the fixed picture frame. Merely
        // clipping output is insufficient: displaced pixels could sample gold
        // from outside the cloth and pull it into the visible red area.
        const px = u * 1000;
        const py = v * 773;
        const edgeFreedom = smoothEdge(17, 35, px) * (1 - smoothEdge(970, 987, px))
          * smoothEdge(12, 28, py) * (1 - smoothEdge(747, 762, py));
        const strength = freedom * breeze * edgeFreedom;
        const i = (y * map.width + x) * 4;
        pixels.data[i] = 128 + strength * (64 * broadFold + 18 * trailingFold);
        pixels.data[i + 1] = 128 + strength * (72 * Math.cos(phase + 0.4) + 14 * across);
        pixels.data[i + 2] = 128;
        pixels.data[i + 3] = 255;
      }
    }
    ctx.putImageData(pixels, 0, 0);
    waveImage.setAttribute("href", map.toDataURL("image/png"));
  }
  drawWave(0);
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  let visible = true;
  let frame = 0;
  let elapsed = 0;
  let previous = null;
  let lastPaint = -Infinity;
  function tick(now) {
    if (previous !== null) elapsed += Math.min(now - previous, 100);
    previous = now;
    if (now - lastPaint >= 50) {
      drawWave(elapsed / 1000);
      lastPaint = now;
    }
    frame = requestAnimationFrame(tick);
  }
  const sync = () => {
    const paused = preference.matches || document.hidden || !visible;
    svg.style.display = preference.matches ? "none" : "";
    if (paused) {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = null;
    } else if (!frame) {
      frame = requestAnimationFrame(tick);
    }
  };
  preference.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(painting);
  }
  sync();
})();
