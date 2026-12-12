/* Gentle breathing and weight shifts for the six foreground people. */
(function () {
  "use strict";
  const painting = document.getElementById("painting");
  if (!painting) return;
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 1200 928");
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("figure-motion");
  Object.assign(svg.style, {
    position: "absolute", inset: "0", width: "100%", height: "100%",
    pointerEvents: "none", overflow: "hidden"
  });
  const people = [
    // Back to front; each pivot stays at the person's seat or feet.
    { id: "observer", pivot: [429, 803], duration: 9.8, phase: -2.3,
      shape: "M420 669 Q427 663 434 670 L437 685 L443 694 L445 721 L435 746 L433 779 L438 800 L426 804 L423 775 L415 748 L407 732 L400 724 L405 714 L412 711 L416 690 Z" },
    { id: "ochre", pivot: [336, 827], duration: 8.4, phase: -5.1,
      shape: "M324 754 Q332 747 339 755 L341 766 L350 774 L363 792 L361 813 L349 826 L330 824 L311 807 L310 789 L317 774 Z" },
    { id: "collector", pivot: [381, 827], duration: 7.8, phase: -1.5,
      shape: "M375 686 C381 682 389 683 393 688 C396 693 396 700 393 705 L390 709 L403 717 L410 742 L422 751 L419 763 L405 758 L401 777 L391 789 L386 813 L379 823 L370 828 L367 820 L373 793 L367 779 L355 771 L347 754 L335 753 L335 746 L351 737 L361 718 L374 707 C370 704 369 697 372 691 Z" },
    { id: "bluecoat", pivot: [449, 827], duration: 9.1, phase: -4.2,
      shape: "M441 673 Q449 667 456 675 L461 688 L457 698 L469 710 L474 729 L481 746 L477 763 L468 769 L462 794 L459 816 L449 821 L441 829 L433 827 L436 816 L444 797 L447 777 L436 767 L430 751 L421 750 L421 739 L431 733 L434 713 L442 699 L437 689 Z" },
    { id: "redrobe", pivot: [523, 858], duration: 10.4, phase: -6.5,
      shape: "M478 763 Q486 757 495 762 L501 771 L521 777 L541 790 L549 804 L553 831 L563 849 L552 856 L539 854 L529 862 L509 859 L502 842 L496 830 L489 812 L479 800 L474 788 L465 783 L466 776 L479 777 Z" },
    { id: "draughtsman", pivot: [305, 899], duration: 8.8, phase: -3.4,
      shape: "M299 777 Q307 773 314 779 L317 788 L309 798 L311 813 L326 824 L341 821 L351 825 L350 835 L331 839 L320 852 L328 865 L322 888 L307 903 L278 908 L258 899 L251 887 L259 863 L266 843 L276 835 L283 820 L282 804 L291 791 Z" }
  ];
  svg.innerHTML = `<defs>
    <filter id="figure-feather" x="-3%" y="-3%" width="106%" height="106%"><feGaussianBlur stdDeviation="0.5" /></filter>
    ${people.map(p => `<mask id="figure-${p.id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="928"><path d="${p.shape}" fill="white" filter="url(#figure-feather)" /></mask>`).join("")}
  </defs>`;
  people.forEach((person, index) => {
    const [x, y] = person.pivot;
    const group = document.createElementNS(ns, "g");
    const sign = index % 2 ? -1 : 1;
    group.setAttribute("transform", `translate(${x} ${y})`);
    group.innerHTML = `<g>
      <animateTransform attributeName="transform" type="rotate" values="0;${0.16 * sign};0;${-0.10 * sign};0" keyTimes="0;0.25;0.5;0.75;1" dur="${person.duration * 1.6}s" begin="${person.phase}s" repeatCount="indefinite" calcMode="spline" keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1" />
      <g>
        <animateTransform attributeName="transform" type="scale" values="1 1;1.002 1.004;1 1" keyTimes="0;0.5;1" dur="${person.duration}s" begin="${person.phase}s" repeatCount="indefinite" calcMode="spline" keySplines="0.42 0 0.58 1;0.42 0 0.58 1" />
        <g transform="translate(${-x} ${-y})" mask="url(#figure-${person.id})"></g>
      </g>
    </g>`;
    const image = document.createElementNS(ns, "image");
    image.setAttribute("href", painting.getAttribute("src"));
    image.setAttribute("width", "1200");
    image.setAttribute("height", "928");
    image.setAttribute("preserveAspectRatio", "none");
    group.querySelector("[mask]").appendChild(image);
    svg.appendChild(group);
  });
  // Keep decorative motion below the vignette, labels and interactive hotspots.
  const curtain = painting.parentElement.querySelector(".curtain-motion");
  // Use the same silhouettes to remove people from the cloth's deformation.
  // The safety margin covers their subtle breathing/sway and feathered edges.
  const clothMask = curtain && curtain.querySelector("#curtain-regions");
  if (clothMask) {
    clothMask.querySelector("[data-figure-exclusion]")?.remove();
    clothMask.style.maskType = "luminance";
    const exclusion = document.createElementNS(ns, "g");
    exclusion.setAttribute("data-figure-exclusion", "");
    exclusion.setAttribute("transform", "scale(" + (1000 / 1200) + " " + (773 / 928) + ")");
    exclusion.setAttribute("fill", "black");
    exclusion.setAttribute("stroke", "black");
    exclusion.setAttribute("stroke-width", "5");
    exclusion.setAttribute("stroke-linejoin", "round");
    people.forEach(person => {
      const outline = document.createElementNS(ns, "path");
      outline.setAttribute("d", person.shape);
      exclusion.appendChild(outline);
    });
    // Displacement samples pixels OUTSIDE the output mask: without this larger
    // head guard, the red cloth can sample pale hair and carry a second hairline.
    // 14px padding exceeds the 26-unit cloth displacement at this SVG scale.
    const hairGuard = document.createElementNS(ns, "path");
    hairGuard.setAttribute("d", "M375 686 C381 682 389 683 393 688 C397 693 396 701 392 708 L377 711 C370 706 368 699 372 691 Z");
    hairGuard.setAttribute("stroke-width", "28");
    exclusion.appendChild(hairGuard);
    clothMask.appendChild(exclusion);
  }
  (curtain || painting).after(svg);
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  let visible = true;
  const sync = () => {
    svg.style.display = preference.matches ? "none" : "";
    if (preference.matches || document.hidden || !visible) svg.pauseAnimations();
    else svg.unpauseAnimations();
  };
  preference.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(painting);
  }
  sync();
})();
