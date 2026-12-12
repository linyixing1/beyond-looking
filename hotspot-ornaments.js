/* Original vector gilding: scrolls, acanthus leaves and shell crests. */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  function addParticles(btn, key, section) {
    const existing = btn.querySelector(".interaction-particles");
    if (existing) existing.remove();
    const layer = document.createElement("span");
    layer.className = "interaction-particles";
    layer.setAttribute("aria-hidden", "true");
    let seed = Array.from(key).reduce((n,c) => (n * 31 + c.charCodeAt(0)) >>> 0, 17);
    const random = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
    const points = section.frame.polygon || [[0,0],[100,0],[100,100],[0,100]];
    const sx = section.frame.width * 3811, sy = section.frame.height * 2946;
    const edges = points.map((a,i) => {
      const b=points[(i+1)%points.length];
      return {a,b,length:Math.hypot((b[0]-a[0])*sx,(b[1]-a[1])*sy)};
    });
    const perimeter = edges.reduce((sum,e) => sum + e.length, 0);
    const count = key === "origin" ? 14 : 20;
    for (let i=0;i<count;i++) {
      let distance = ((i + random() * 0.65) / count) * perimeter;
      let edge = edges[edges.length-1];
      for (const candidate of edges) {
        if (distance <= candidate.length) { edge=candidate; break; }
        distance -= candidate.length;
      }
      const t = edge.length ? distance / edge.length : 0;
      const particle = document.createElement("span");
      particle.className = "interaction-particle" + (i % 5 === 0 ? " interaction-particle--star" : "");
      const dx=(edge.b[0]-edge.a[0])*sx, dy=(edge.b[1]-edge.a[1])*sy;
      const length=Math.hypot(dx,dy) || 1;
      particle.style.setProperty("--particle-x", (edge.a[0] + (edge.b[0]-edge.a[0])*t) + "%");
      particle.style.setProperty("--particle-y", (edge.a[1] + (edge.b[1]-edge.a[1])*t) + "%");
      particle.style.setProperty("--particle-size", (1.5 + random()*1.5) + "px");
      particle.style.setProperty("--particle-dx", (dy/length*5 + random()*8-4) + "px");
      particle.style.setProperty("--particle-dy", (-10-random()*13) + "px");
      particle.style.setProperty("--particle-start-x", (dy/length*(1+random()*4)) + "px");
      particle.style.setProperty("--particle-start-y", (-dx/length*(1+random()*4)) + "px");
      const duration=4.5+random()*3;
      particle.style.setProperty("--particle-duration", duration + "s");
      particle.style.setProperty("--particle-delay", (-random()*duration) + "s");
      layer.appendChild(particle);
    }
    btn.appendChild(layer);
  }
  function decorate(btn, key, section) {
    if (!section.frame) return;
    const previous = btn.querySelector(".hotspot-frame-edge");
    if (previous) previous.remove();
    if (key === "origin") {
      btn.classList.add("hotspot-sculpture");
      const points=section.frame.polygon;
      const d=points.map((p,i)=>{
        const before=points[(i-1+points.length)%points.length], next=points[(i+1)%points.length], after=points[(i+2)%points.length];
        return (i===0?`M${p.join(" ")} `:"")+`C${p[0]+(next[0]-before[0])/8} ${p[1]+(next[1]-before[1])/8} ${next[0]-(after[0]-p[0])/8} ${next[1]-(after[1]-p[1])/8} ${next.join(" ")} `;
      }).join("")+"Z";
      const svg=document.createElementNS(NS,"svg");
      svg.classList.add("sculpture-light");
      svg.setAttribute("viewBox","0 0 100 100");
      svg.setAttribute("preserveAspectRatio","none");
      svg.setAttribute("aria-hidden","true");
      svg.setAttribute("focusable","false");
      svg.innerHTML=`<defs>
        <filter id="statue-soft-boundary" x="-3%" y="-3%" width="106%" height="106%">
          <feMorphology operator="erode" radius="0.3"/><feGaussianBlur stdDeviation="0.22"/>
        </filter>
        <mask id="statue-natural-light" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
          <path d="${d}" fill="white" filter="url(#statue-soft-boundary)"/>
        </mask>
      </defs>`;
      const image=document.createElementNS(NS,"image");
      const f=section.frame, pos=section.position;
      image.setAttribute("href",document.getElementById("painting").getAttribute("src"));
      image.setAttribute("x",-(pos.x-f.width/2)/f.width*100);
      image.setAttribute("y",-(pos.y-f.height/2)/f.height*100);
      image.setAttribute("width",10000/f.width);
      image.setAttribute("height",10000/f.height);
      image.setAttribute("preserveAspectRatio","none");
      image.setAttribute("mask","url(#statue-natural-light)");
      svg.appendChild(image);
      btn.prepend(svg);
      addParticles(btn, key, section);
      return;
    }
    btn.classList.add("has-rococo-frame");
    const style=section.frame.style || "acanthus";
    const settings={acanthus:{corner:0.46,rail:7.8,beads:0},shell:{corner:0.34,rail:7,beads:14},vine:{corner:0.42,rail:6.5,beads:0}}[style];
    const W = 300, H = W * section.frame.height * 2946 / (section.frame.width * 3811);
    const pts = (section.frame.polygon || [[0,0],[100,0],[100,100],[0,100]])
      .map(([x,y]) => [x * W / 100, y * H / 100]);
    const id = "rococo-" + key;
    const gold = `url(#${id}-gold)`, relief = `url(#${id}-relief)`;
    const path = pts.map((p,i) => (i ? "L" : "M") + p.join(" ")).join(" ") + "Z";
    const center = [pts.reduce((n,p)=>n+p[0],0)/4,pts.reduce((n,p)=>n+p[1],0)/4];
    const inset = pts.map(([x,y]) => [x+(center[0]-x)*0.045,y+(center[1]-y)*0.045]);
    const inner = inset.map((p,i)=>(i?"L":"M")+p.join(" ")).join(" ")+"Z";
    const corners=pts.map((p,i)=>{
      const next=pts[(i+1)%4],prev=pts[(i+3)%4];
      const ex=[next[0]-p[0],next[1]-p[1]],ey=[prev[0]-p[0],prev[1]-p[1]];
      const lx=Math.hypot(...ex),ly=Math.hypot(...ey),k=settings.corner;
      return `<use href="#${id}-corner-${style}" transform="matrix(${ex[0]/lx*k} ${ex[1]/lx*k} ${ey[0]/ly*k} ${ey[1]/ly*k} ${p.join(" ")})"/>`;
    }).join("");
    let beads="", accents="";
    pts.forEach((a,i)=>{
      const b=pts[(i+1)%4],dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
      if(settings.beads)for(let d=18;d<length-18;d+=settings.beads){
        const x=a[0]+dx*d/length,y=a[1]+dy*d/length;
        beads+=`<circle cx="${x}" cy="${y+0.4}" r="0.85" fill="#5b4526"/><circle cx="${x}" cy="${y}" r="0.6" fill="#c8b079"/>`;
      }
      const angle=Math.atan2(dy,dx)*180/Math.PI;
      if(style==="shell" && (i===0 || i===2)){
        const k=i===0?0.48:0.3;
        accents+=`<use href="#${id}-shell" transform="translate(${(a[0]+b[0])/2-dy/length*2} ${(a[1]+b[1])/2+dx/length*2}) rotate(${angle}) scale(${k})"/>`;
      }
      if(style==="vine" && (i===1 || i===3)){
        accents+=`<use href="#${id}-vine" transform="translate(${(a[0]+b[0])/2} ${(a[1]+b[1])/2}) rotate(${angle}) scale(0.5)"/>`;
      }
      if(style==="acanthus" && i===0){
        accents+=`<use href="#${id}-leaf" transform="translate(${(a[0]+b[0])/2} ${(a[1]+b[1])/2}) rotate(${angle}) scale(0.48)"/>`;
      }
    });
    const svg=document.createElementNS(NS,"svg");
    svg.classList.add("rococo-frame");
    svg.setAttribute("data-frame-style",style);
    svg.setAttribute("viewBox",`0 0 ${W} ${H}`);
    svg.setAttribute("preserveAspectRatio","none");
    svg.setAttribute("aria-hidden","true");
    svg.setAttribute("focusable","false");
    svg.innerHTML=`<defs>
      <linearGradient id="${id}-gold" x1="0" y1="0" x2="0.8" y2="1">
        <stop stop-color="#493018"/><stop offset="0.18" stop-color="#b98b3f"/><stop offset="0.33" stop-color="#c5ae78"/><stop offset="0.48" stop-color="#986321"/><stop offset="0.65" stop-color="#bda675"/><stop offset="0.83" stop-color="#bd8d3c"/><stop offset="1" stop-color="#503014"/>
      </linearGradient>
      <linearGradient id="${id}-relief" x1="0" y1="0" x2="1" y2="0.85">
        <stop stop-color="#c8b889"/><stop offset="0.27" stop-color="#d4aa57"/><stop offset="0.53" stop-color="#705022"/><stop offset="0.72" stop-color="#edce81"/><stop offset="1" stop-color="#b37c30"/>
      </linearGradient>
      <g id="${id}-corner-acanthus" stroke="#604019" stroke-width="1.1" stroke-linejoin="round">
        <path d="M-7 17 C-20 9-18-8-8-13 C0-20 12-11 9-4 C6 3-2 1-1-4 C0-8 4-8 5-5 C7-15-10-16-12-3 C-15 6-6 13 1 10 C14 6 14-8 33-8 C23-3 31 5 15 10 C7 14 6 23-5 28 C-2 18-12 25-7 17Z" fill="${gold}"/>
        <path d="M-7 2 C-5-6 7-12 22-10 C16-7 20-3 12 1 C5 2 3 9-4 12 C1 5-6 8-7 2Z" fill="${relief}"/>
        <path d="M-2 9 C5 13 13 18 10 31 C6 24 0 29-3 20 C-7 15-10 9-9 3" fill="${gold}"/>
        <path d="M-10 4 C-15-6-3-14 4-9 M-8 12 C2 6 11 1 24-7 M-3 13 Q4 18 8 26 M3 7 L7-2 M9 3 L14-6" fill="none" stroke="#c9b382" stroke-width="1.1"/>
        <path d="M4 13 C20 7 27 14 21 20 C16 24 13 18 17 16 C15 22 27 22 27 15 C27 5 11 6 4 13Z" fill="${relief}"/>
        <circle cx="-8" cy="-3" r="2" fill="#c9b887"/>
      </g>
      <g id="${id}-corner-shell" fill="${gold}" stroke="#614b2b" stroke-width="1.1">
        <path d="M-7 22 C-18 13-17-8-3-12 C11-16 20-6 15 4 C11 13-1 10 2 2 C4-4 11-1 8 3 C16-3 5-12-3-6 C-12 1-7 12 0 14 C9 18 16 12 24 16 C15 20 19 25 9 26 C2 29-4 24-7 22Z"/>
        <path d="M-4 14 C-16 0-3-13 8-7 M0 18 Q8 23 17 19" fill="none" stroke="#c6b080"/>
      </g>
      <g id="${id}-corner-vine" fill="${relief}" stroke="#665031" stroke-width="1.1">
        <path d="M-4 24 C-12 13-12-8 0-10 C11-13 15-3 9 3 C4 8-3 3 1-1 C6-4 7 1 5 2 C13-2 7-11 0-6 C-8-2-5 9 1 13 C9 17 18 15 26 8 C19 21 9 23 2 20 L-4 24Z"/>
        <path d="M0 13 C4 3 15-1 23-1 C17 5 21 7 13 10 C8 12 6 17 2 19Z"/>
        <path d="M-2 17 Q3 11 18 3 M-7 8 C-12-4 0-12 8-5" fill="none" stroke="#c9b885"/>
      </g>
      <g id="${id}-vine" fill="none" stroke="#bca373" stroke-width="1.3">
        <path d="M-24 0 C-15-10-7 9 0 0 C8-10 16 9 24 0 M-10 1 C-19 8-15 17-8 12 C-4 8-10 5-11 9 M11-1 C20-8 16-17 9-12 C5-8 11-5 12-9"/>
        <path d="M-16-3 Q-17-13-8-12 Q-8-5-16-3 M16 3 Q17 13 8 12 Q8 5 16 3" fill="${gold}"/>
      </g>
      <g id="${id}-leaf" fill="${relief}" stroke="#6f5835" stroke-width="1">
        <path d="M-18 1 Q-13-9-5-7 Q-7-17 0-20 Q7-17 5-7 Q13-9 18 1 Q8 0 0 7 Q-8 0-18 1Z"/>
        <path d="M0 4 L0-14 M0 3 L-11-4 M0 3 L11-4" fill="none" stroke="#c9b17e"/>
      </g>
      <g id="${id}-shell" stroke="#68471e" stroke-width="1.1" stroke-linejoin="round">
        <path d="M-25 0 C-34-9-27-18-19-11 C-15-23-6-21 0-29 C6-21 15-23 19-11 C27-18 34-9 25 0 C17 7-17 7-25 0Z" fill="${gold}"/>
        <path d="M0 2 L0-22 M-3 1 L-8-17 M-6 1 L-15-12 M-9 2 L-22-7 M3 1 L8-17 M6 1 L15-12 M9 2 L22-7" fill="none" stroke="#c9b080" stroke-width="1.4"/>
        <path d="M-10 0 Q0-10 10 0 Q0 12-10 0Z" fill="${relief}"/>
        <path d="M-24-1 C-39-13-49-3-40 3 C-34 7-30 0-35-2 M24-1 C39-13 49-3 40 3 C34 7 30 0 35-2" fill="none" stroke="#bd9348" stroke-width="3.2"/>
      </g>
    </defs>
    <g stroke-linejoin="round" fill="none">
      <path d="${path}" stroke="#322012" stroke-width="${settings.rail+1.3}"/>
      <path d="${path}" stroke="${gold}" stroke-width="${settings.rail}"/>
      <path d="${path}" stroke="#c4ad75" stroke-width="${settings.rail-2.3}"/>
      <path d="${path}" stroke="${gold}" stroke-width="${settings.rail-3.5}"/>
      <path d="${inner}" stroke="#452c15" stroke-width="1.5"/>
      <path d="${inner}" stroke="#c8b680" stroke-width="0.55"/>
    </g>
    ${beads}${corners}${accents}`;
    btn.prepend(svg);
    addParticles(btn, key, section);
  }
  window.GalleryOrnaments={decorate};
})();
