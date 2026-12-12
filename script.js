(function () {
  "use strict";

  const C = window.SITE_CONTENT;
  const $ = (id) => document.getElementById(id);

  const paintingWrap = $("paintingWrap");
  const hotspots = $("hotspots");
  const mobileEntries = $("mobileEntries");
  const portal = $("portal");
  const portalArt = $("portalArt");
  const portalContent = $("portalContent");
  const portalClose = $("portalClose");

  const ART_URL = "assets/modern-rome.jpg";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EASE = "cubic-bezier(0.19, 1, 0.22, 1)";
  const DURATION = reduceMotion ? 1 : 1000;

  let currentView = null;
  let currentOrigin = null;
  let portalAnim = null;
  let artAnim = null;
  let timers = [];
  let portfolioDispose = null;

  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
    );

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  /* ---------- 初始化 ---------- */
  function init() {
    $("plaqueName").textContent = C.owner.name;
    $("plaqueSub").innerHTML = esc(C.owner.tagline).replace(/\n/g, "<br />");

    Object.entries(C.sections).forEach(([key, section]) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hotspot" + (section.position.y > 70 ? " label-above" : "");
      btn.dataset.view = key;
      btn.style.setProperty("--x", section.position.x + "%");
      btn.style.setProperty("--y", section.position.y + "%");
      const frame = section.frame;
      if (frame) {
        btn.style.setProperty("--frame-w", frame.width + "%");
        btn.style.setProperty("--frame-h", frame.height + "%");
        // Each glow displays the exact underlying crop, including on resize.
        btn.style.setProperty("--art-size", (10000 / frame.width) + "% " + (10000 / frame.height) + "%");
        btn.style.setProperty("--art-position",
          ((section.position.x - frame.width / 2) / (100 - frame.width) * 100) + "% " +
          ((section.position.y - frame.height / 2) / (100 - frame.height) * 100) + "%");
        btn.style.setProperty("--glow-delay", (-Object.keys(C.sections).indexOf(key) * 1.3) + "s");
        if (frame.polygon) {
          btn.classList.add("has-frame-polygon");
          btn.style.setProperty("--frame-clip", "polygon(" + frame.polygon.map(p => p[0] + "% " + p[1] + "%").join(", ") + ")");
        }
      }
      btn.setAttribute("aria-label", section.label);
      btn.innerHTML =
        '<span class="hotspot-label">' +
        '<span class="label-num">' + esc(section.number) + " / " + esc(section.kicker) + "</span>" +
        '<span class="label-title">' + esc(section.shortLabel) + "</span>" +
        '<span class="label-sub">' + esc(section.subtitle) + " · 进入阅读</span>" +
        "</span>";
      if (frame && frame.polygon) {
        // Trace perspective without transforming or misaligning the painting crop.
        const edge = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        edge.classList.add("hotspot-frame-edge");
        edge.setAttribute("viewBox", "0 0 100 100");
        edge.setAttribute("preserveAspectRatio", "none");
        edge.setAttribute("aria-hidden", "true");
        edge.setAttribute("focusable", "false");
        const polygon = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
        polygon.setAttribute("points", frame.polygon.map(p => p.join(",")).join(" "));
        polygon.setAttribute("vector-effect", "non-scaling-stroke");
        edge.appendChild(polygon);
        btn.prepend(edge);
        const hit = document.createElement("span");
        hit.className = "hotspot-hit";
        hit.setAttribute("aria-hidden", "true");
        btn.prepend(hit);
      }
      window.GalleryOrnaments?.decorate(btn, key, section);
      btn.addEventListener("click", () => travelIn(key, btn));
      hotspots.appendChild(btn);

      const m = document.createElement("button");
      m.type = "button";
      m.className = "mobile-entry";
      m.dataset.view = key;
      m.innerHTML =
        '<span class="m-num">' + esc(section.number) + "</span>" +
        '<span class="m-title">' + esc(section.shortLabel) + "</span>" +
        '<span class="m-sub">' + esc(section.subtitle) + "</span>";
      m.addEventListener("click", () => travelIn(key, m));
      mobileEntries.appendChild(m);
    });

    document.querySelectorAll(".nav button").forEach((btn) => {
      btn.addEventListener("click", () => {
        const view = btn.dataset.view;
        if (view === "overview") {
          if (portal.classList.contains("is-active")) travelOut();
          else {
            hotspots.querySelectorAll(".hotspot").forEach((h) => {
              h.animate(
                [{ filter: "brightness(1)" }, { filter: "brightness(1.5)" }, { filter: "brightness(1)" }],
                { duration: 900, easing: EASE }
              );
            });
          }
        } else {
          travelIn(view, btn);
        }
      });
    });

    $("brandBtn").addEventListener("click", () => {
      if (portal.classList.contains("is-active")) travelOut();
    });
    portalClose.addEventListener("click", travelOut);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && portal.classList.contains("is-active")) travelOut();
    });
    window.addEventListener("resize", () => {
      if (portal.classList.contains("is-active") && portal.classList.contains("is-open")) {
        const stage = paintingWrap.getBoundingClientRect();
        const cover = coverGeometry(stage);
        setArt(cover.size, cover.pos, 0.42);
        setPortal(fullRect(), true);
      }
    });
  }

  /* ---------- 几何 ---------- */
  function fullRect() {
    return { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
  }

  function originRect(el) {
    if (el && typeof el.getBoundingClientRect === "function") {
      const r = el.getBoundingClientRect();
      if (r.width > 8 && r.height > 8) {
        return { left: r.left, top: r.top, width: r.width, height: r.height };
      }
    }
    const w = Math.min(160, window.innerWidth * 0.3);
    return {
      left: window.innerWidth / 2 - w / 2,
      top: window.innerHeight / 2 - w / 2,
      width: w,
      height: w,
    };
  }

  function setPortal(r, commit) {
    const props = { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" };
    Object.assign(portal.style, props);
    if (commit) {
      portal.style.borderRadius = "0px";
      portal.style.boxShadow = "none";
      portal.style.filter = "brightness(1)";
    }
  }

  function setArt(size, pos, brightness) {
    portalArt.style.backgroundSize = size;
    portalArt.style.backgroundPosition = pos;
    portalArt.style.filter = "brightness(" + brightness + ") saturate(" + (brightness < 0.6 ? 0.78 : 1) + ")";
  }

  function coverGeometry(stage) {
    const scale = Math.max(window.innerWidth / stage.width, window.innerHeight / stage.height);
    const w = stage.width * scale;
    const h = stage.height * scale;
    return {
      size: w + "px " + h + "px",
      pos: (window.innerWidth - w) / 2 + "px " + (window.innerHeight - h) / 2 + "px",
    };
  }

  /* ---------- 内容 ---------- */
  function renderContent(view) {
    if (portfolioDispose) { portfolioDispose(); portfolioDispose = null; }
    if (view === "personal" && window.PortfolioExhibition && window.PORTFOLIO_CONTENT) {
      portfolioDispose = window.PortfolioExhibition.mount(portalContent, window.PORTFOLIO_CONTENT);
      return;
    }
    const data = view === "resume" ? C.resume : view === "contact" ? C.contact : C.sections[view];
    if (!data) return;

    const cards = (data.blocks || [])
      .map(
        (b) =>
          '<article class="content-card">' +
          '<span class="card-label">' + esc(b.label) + "</span>" +
          '<h3 class="card-title">' + esc(b.title) + "</h3>" +
          '<p class="card-text">' + esc(b.text) + "</p>" +
          "</article>"
      )
      .join("");

    const profile = data.profile
      ? '<div class="profile-row">' +
        '<figure class="profile-photo">' +
        '<img src="' + esc(data.profile.image) + '" alt="' + esc(C.owner.name) + '" />' +
        "<figcaption>" + esc(data.profile.caption) + "</figcaption>" +
        "</figure>" +
        '<div class="profile-copy"><p>' + esc(data.intro || "") + "</p></div>" +
        "</div>"
      : "";

    const extra =
      view === "contact"
        ? '<p class="content-foot">' + esc(C.owner.email) + " &nbsp; · &nbsp; " + esc(C.owner.location) + "</p>"
        : '<p class="content-foot">' + esc(C.owner.name) + " &nbsp; / &nbsp; " + esc(C.owner.tagline) + "</p>";

    portalContent.innerHTML =
      '<div class="content-inner">' +
      '<div class="content-kicker">' + esc(data.kicker || "展厅") + "</div>" +
      '<h1 class="content-title" id="portalTitle">' + esc(data.title) + "</h1>" +
      '<p class="content-lead">' + esc(data.lead) + "</p>" +
      '<div class="content-rule"></div>' +
      profile +
      '<div class="content-grid">' + cards + "</div>" +
      extra +
      "</div>";
    portalContent.scrollTop = 0;
  }

  /* ---------- 穿画动效 ---------- */
  function travelIn(view, originEl) {
    if (portal.classList.contains("is-active")) {
      // 已在展厅内时，直接切换内容，保留所在空间
      currentView = view;
      currentOrigin = originEl;
      portal.classList.remove("is-open");
      clearTimers();
      renderContent(view);
      timers.push(setTimeout(() => portal.classList.add("is-open"), 120));
      syncNav();
      return;
    }

    clearTimers();
    currentView = view;
    currentOrigin = originEl;
    syncNav();

    const from = originRect(originEl);
    const stage = paintingWrap.getBoundingClientRect();
    const cover = coverGeometry(stage);

    // 起始位置：让画框里的那一小块画正好对齐原画
    portal.style.borderRadius = "3px";
    portal.style.boxShadow = "0 0 0 8px rgba(201,168,106,.6), 0 30px 80px rgba(0,0,0,.75)";
    setPortal(from, false);
    portalArt.style.backgroundImage = 'url("' + ART_URL + '")';
    setArt(stage.width + "px " + stage.height + "px", (stage.left - from.left) + "px " + (stage.top - from.top) + "px", 1.16);

    portal.classList.add("is-active", "is-travelling");
    portal.setAttribute("aria-hidden", "false");
    portal.classList.remove("is-open");
    paintingWrap.classList.add("is-receding");
    renderContent(view);

    const to = fullRect();
    portalAnim = portal.animate(
      [
        {
          left: from.left + "px", top: from.top + "px", width: from.width + "px", height: from.height + "px",
          borderRadius: "3px",
          boxShadow: "0 0 0 8px rgba(201,168,106,.6), 0 30px 80px rgba(0,0,0,.75)",
          filter: "brightness(1.2)",
        },
        {
          left: "0px", top: "0px", width: to.width + "px", height: to.height + "px",
          borderRadius: "0px",
          boxShadow: "0 0 0 0px rgba(201,168,106,0), 0 0 0 rgba(0,0,0,0)",
          filter: "brightness(1)",
        },
      ],
      { duration: DURATION, easing: EASE, fill: "forwards" }
    );

    artAnim = portalArt.animate(
      [
        {
          backgroundSize: stage.width + "px " + stage.height + "px",
          backgroundPosition: (stage.left - from.left) + "px " + (stage.top - from.top) + "px",
          filter: "brightness(1.16) saturate(1.05)",
        },
        {
          backgroundSize: cover.size,
          backgroundPosition: cover.pos,
          filter: "brightness(0.42) saturate(0.78)",
        },
      ],
      { duration: DURATION, easing: EASE, fill: "forwards" }
    );

    timers.push(setTimeout(() => portal.classList.add("is-open"), reduceMotion ? 10 : 560));
    timers.push(setTimeout(() => portal.classList.remove("is-travelling"), DURATION));
    timers.push(
      setTimeout(() => {
        if (portalAnim) { setPortal(to, true); portalAnim.cancel(); portalAnim = null; }
        if (artAnim) { setArt(cover.size, cover.pos, 0.42); artAnim.cancel(); artAnim = null; }
      }, DURATION + 20)
    );
  }

  function travelOut() {
    if (!portal.classList.contains("is-active")) return;
    if (portfolioDispose) { portfolioDispose(); portfolioDispose = null; }
    clearTimers();
    portal.classList.remove("is-open");

    const to = originRect(currentOrigin);
    const stage = paintingWrap.getBoundingClientRect();
    const cover = coverGeometry(stage);

    if (portalAnim) { portalAnim.cancel(); portalAnim = null; }
    if (artAnim) { artAnim.cancel(); artAnim = null; }

    portalAnim = portal.animate(
      [
        { left: "0px", top: "0px", width: window.innerWidth + "px", height: window.innerHeight + "px", borderRadius: "0px", boxShadow: "none", filter: "brightness(1)" },
        { left: to.left + "px", top: to.top + "px", width: to.width + "px", height: to.height + "px", borderRadius: "3px", boxShadow: "0 0 0 6px rgba(201,168,106,.45)", filter: "brightness(1.1)" },
      ],
      { duration: reduceMotion ? 1 : 760, easing: EASE, fill: "forwards" }
    );
    artAnim = portalArt.animate(
      [
        { backgroundSize: cover.size, backgroundPosition: cover.pos, filter: "brightness(0.42) saturate(0.78)" },
        { backgroundSize: stage.width + "px " + stage.height + "px", backgroundPosition: (stage.left - to.left) + "px " + (stage.top - to.top) + "px", filter: "brightness(1.1) saturate(1)" },
      ],
      { duration: reduceMotion ? 1 : 760, easing: EASE, fill: "forwards" }
    );

    timers.push(
      setTimeout(() => {
        portal.classList.remove("is-active", "is-travelling");
        portal.setAttribute("aria-hidden", "true");
        paintingWrap.classList.remove("is-receding");
        portalContent.innerHTML = "";
        if (portalAnim) { portalAnim.cancel(); portalAnim = null; }
        if (artAnim) { artAnim.cancel(); artAnim = null; }
        portal.removeAttribute("style");
        portalArt.removeAttribute("style");
        currentView = null;
        syncNav();
      }, reduceMotion ? 10 : 780)
    );
  }

  function syncNav() {
    document.querySelectorAll(".nav button").forEach((b) => {
      b.classList.toggle("is-current", b.dataset.view === currentView);
    });
  }

  init();
})();
