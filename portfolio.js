/* Fourth room: a cinema camera unspools a photographic archive. */
(function () {
  "use strict";
  const escape = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const categories = {role:"角色与造型", daily:"日常片刻", nature:"行旅与自然"};
  function mount(container, data) {
    document.body.classList.add("is-portfolio-room");
    const abort = new AbortController();
    const signal = abort.signal;
    const timers = new Set();
    let destroyed = false, extracted = false, running = false, selected = 0, lastFocus = null;
    const photos = data.photos || [];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const later = (fn, ms) => { const id=setTimeout(()=>{timers.delete(id);if(!destroyed)fn();},ms);timers.add(id);return id; };
    const on = (element, type, handler) => element.addEventListener(type,handler,{signal});
    const safeLink = value => { try { const url=new URL(value); return /^https?:$/.test(url.protocol)?url.href:""; } catch { return ""; } };
    const card = (photo, i, film=false) => `<button type="button" class="${film?"film-frame":"photo-card"}" data-photo="${i}" aria-label="查看第${i+1}组摄影作品">
      <span class="${film?"film-frame__image":"photo-card__image"}"><img src="${escape(photo.thumb)}" alt="第${i+1}组摄影作品，${escape(categories[photo.category])}" loading="lazy" decoding="async" width="400" height="500"/></span>
      <span class="${film?"film-frame__caption":"photo-card__caption"}"><span>${String(i+1).padStart(2,"0")}</span><span>${escape(categories[photo.category])}${film?"":" ↗"}</span></span>
    </button>`;
    const links = (items,type) => items.length ? `<div class="portfolio-link-grid portfolio-link-grid--${type}">${items.map((item,i)=>{
      const url=safeLink(item.url);if(!url)return "";
      return `<a class="portfolio-link" href="${escape(url)}" target="_blank" rel="noopener noreferrer"><div class="portfolio-link__art portfolio-link__art--${type}${item.cover?" portfolio-link__art--image":""}">${item.cover?`<img src="${escape(item.cover)}" alt="${escape(item.title)}作品预览" loading="lazy" decoding="async" width="900" height="560"/>${type==="video"?'<span class="portfolio-video-play" aria-hidden="true">▷</span>':""}`:`<b aria-hidden="true">${String(i+1).padStart(2,"0")}</b><em aria-hidden="true">${type==="video"?"▷":"文"}</em><small>${type==="video"?"MOVING STORIES":"EDITORIAL PRACTICE"}</small>`}</div><span>${String(i+1).padStart(2,"0")} / ${type==="video"?"FILM":"EDITORIAL"}</span><h3>${escape(item.title)}</h3><p>${escape(item.description||"")}</p><div class="portfolio-tags">${(item.tags||[]).map(tag=>`<small>${escape(tag)}</small>`).join("")}</div><strong>${type==="video"?"观看影像":"阅读图文"} ↗</strong></a>`;
    }).join("")}</div>` : `<div class="portfolio-empty"><span class="portfolio-empty__mark" aria-hidden="true">${type==="video"?"▷":"Aa"}</span><p class="portfolio-eyebrow">${type==="video"?"MOVING IMAGES":"WORDS & LAYOUT"}</p><h2>${type==="video"?"影像，等待放映。":"让文字也被看见。"}</h2><p>${type==="video"?"视频作品即将展出。":"图文内容即将展出。"}</p></div>`;
    container.innerHTML = `<div class="portfolio-inner">
      <header class="portfolio-heading"><div><p class="content-kicker">第四间展厅 / SELECTED WORKS</p><h1 class="content-title" id="portalTitle">作品展厅</h1></div><p class="portfolio-intro">把观看，留在作品里。<br/>摄影 · 视频内容 · 图文运营</p></header>
      <div class="portfolio-tabs" role="tablist" aria-label="作品类型">
        <button type="button" role="tab" id="portfolio-tab-photo" aria-controls="portfolio-panel-photo" aria-selected="true" data-portfolio-tab="photo">摄影作品 <span>${String(photos.length).padStart(2,"0")}</span></button>
        <button type="button" role="tab" id="portfolio-tab-video" aria-controls="portfolio-panel-video" aria-selected="false" tabindex="-1" data-portfolio-tab="video">视频内容 <span>${data.videos.length?String(data.videos.length).padStart(2,"0"):"待展出"}</span></button>
        <button type="button" role="tab" id="portfolio-tab-editorial" aria-controls="portfolio-panel-editorial" aria-selected="false" tabindex="-1" data-portfolio-tab="editorial">图文运营 <span>${data.editorials.length?String(data.editorials.length).padStart(2,"0"):"待展出"}</span></button>
      </div>
      <section id="portfolio-panel-photo" role="tabpanel" aria-labelledby="portfolio-tab-photo">
        <div class="film-scene" data-state="ready">
          <div class="film-scene__floor" aria-hidden="true"></div>
          <img class="cinema-camera" src="assets/portfolio/vintage-cinema-camera.png" alt="黑色双片盘电影摄影机，架在木质三脚架上" width="1024" height="1536"/>
          <div class="film-story"><p class="portfolio-eyebrow">01 / PHOTOGRAPHY</p><h2>让时光，<br/>从胶卷里走出来。</h2><p>轻轻抽出一段胶片，<br/>展开我的摄影作品。</p><button class="film-pull" type="button" aria-expanded="false" aria-controls="photo-archive">抽出胶卷 <span aria-hidden="true">⟶</span></button><span class="film-drag-hint">点击，或向右轻拖</span></div>
          <svg class="film-bridge" aria-hidden="true" preserveAspectRatio="none"><defs><linearGradient id="film-bridge-shade" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#181108"/><stop offset="0.45" stop-color="#634726"/><stop offset="1" stop-color="#2e2112"/></linearGradient></defs><path class="film-bridge__ribbon"/><path class="film-bridge__holes film-bridge__holes--top"/><path class="film-bridge__holes film-bridge__holes--bottom"/></svg>
          <div class="film-window" inert aria-label="胶卷作品预览"><div class="film-strip"><span class="film-leader" aria-hidden="true">MEMORIES<br/>IN MOTION<br/><b>35 mm</b></span>${[0,3,6,11].filter(i=>photos[i]).map(i=>card(photos[i],i,true)).join("")}</div></div>
          <p class="film-scene__caption"><span>LIN YIYANG</span><span>摄影手记 / ${photos.length} 组作品</span></p>
        </div>
        <p class="film-status" role="status" aria-live="polite">胶卷里的故事，等待展开。</p>
        <section class="photo-archive" id="photo-archive" hidden aria-label="摄影作品相册">
          <div class="photo-archive__heading"><div><p class="portfolio-eyebrow">THE CONTACT SHEET</p><h2>光影之间</h2></div><p class="photo-count" aria-live="polite">${photos.length} 组作品</p></div>
          <div class="photo-filters" role="group" aria-label="筛选摄影系列"><button type="button" data-photo-filter="all" aria-pressed="true">全部</button>${Object.entries(categories).map(([key,label])=>`<button type="button" data-photo-filter="${key}" aria-pressed="false">${label}</button>`).join("")}</div>
          <div class="photo-grid">${photos.map((photo,i)=>`<article data-photo-category="${photo.category}">${card(photo,i)}</article>`).join("")}</div>
        </section>
      </section>
      <section id="portfolio-panel-video" role="tabpanel" aria-labelledby="portfolio-tab-video" hidden><div class="portfolio-section-intro"><p class="portfolio-eyebrow">CONTENT IN MOTION</p><h2>把选题，变成被看见的内容。</h2><p>文化与设计选题 · 视频内容表达</p></div>${links(data.videos,"video")}</section>
      <section id="portfolio-panel-editorial" role="tabpanel" aria-labelledby="portfolio-tab-editorial" hidden><div class="portfolio-section-intro"><p class="portfolio-eyebrow">CONTENT & EDITORIAL</p><h2>从选题到阅读体验。</h2><p>公众号内容运营 · 图文呈现 · 排版节奏</p></div>${links(data.editorials,"editorial")}</section>
      <p class="portfolio-signature">林依杨 / 摄影与内容实践</p>
    </div>`;
    const scene=container.querySelector('.film-scene'), pull=container.querySelector('.film-pull');
    const film=container.querySelector('.film-window'), archive=container.querySelector('.photo-archive'), status=container.querySelector('.film-status');
    const camera=container.querySelector('.cinema-camera'), bridge=container.querySelector('.film-bridge');
    const updateBridge=()=>{
      const x=camera.offsetLeft+camera.clientWidth*0.69, y=camera.offsetTop+camera.clientHeight*0.355;
      const ex=film.offsetLeft+14, ey=film.offsetTop+film.clientHeight/2, half=film.clientHeight/2-2;
      bridge.setAttribute('viewBox',`0 0 ${scene.clientWidth} ${scene.clientHeight}`);
      bridge.querySelector('.film-bridge__ribbon').setAttribute('d',`M${x} ${y-13} C${x-45} ${y+40} ${ex-65} ${ey-half-8} ${ex} ${ey-half} L${ex} ${ey+half} C${ex-65} ${ey+half-12} ${x-80} ${y+68} ${x} ${y+13} Z`);
      bridge.querySelector('.film-bridge__holes--top').setAttribute('d',`M${x} ${y-8} C${x-41} ${y+43} ${ex-62} ${ey-half-3} ${ex} ${ey-half+7}`);
      bridge.querySelector('.film-bridge__holes--bottom').setAttribute('d',`M${x} ${y+8} C${x-72} ${y+66} ${ex-62} ${ey+half-18} ${ex} ${ey+half-7}`);
    };
    const resizeObserver=typeof ResizeObserver==='function'?new ResizeObserver(updateBridge):null;
    resizeObserver?.observe(scene);on(window,'resize',updateBridge);updateBridge();
    const extract = () => {
      if(running)return;
      running=true;
      const startReveal = scene.dataset.state === "dragging" ? film.style.getPropertyValue('--film-reveal') : '12%';
      scene.dataset.state="pulling";
      film.inert=true;
      scene.classList.remove('is-unspooling');
      film.style.setProperty('--film-reveal', startReveal);
      // Restart from the physical leader without moving the camera or the page.
      film.getBoundingClientRect();
      scene.classList.add('is-unspooling');
      film.style.setProperty('--film-reveal','100%');
      pull.setAttribute('aria-expanded','true');
      status.textContent='胶片正在展开……';
      later(()=>{
        extracted=true;running=false;scene.dataset.state='open';
        archive.hidden=false;film.inert=false;
        pull.innerHTML='再放映一次 <span aria-hidden="true">↻</span>';
        status.textContent=`胶卷已展开，向下浏览 ${photos.length} 组摄影作品。`;
      },reduced.matches?0:1850);
    };
    let drag=null, suppressClick=false;
    on(pull,'click',()=>{if(suppressClick){suppressClick=false;return;}extract();});
    on(pull,'pointerdown',event=>{
      if(running||event.button!==0)return;
      drag={x:event.clientX,id:event.pointerId,moved:false};
      pull.setPointerCapture(event.pointerId);
      scene.classList.remove('is-unspooling');
    });
    on(pull,'pointermove',event=>{
      if(!drag||event.pointerId!==drag.id)return;
      const distance=Math.max(0,event.clientX-drag.x);
      if(distance>8){drag.moved=true;scene.dataset.state='dragging';film.style.setProperty('--film-reveal',Math.min(90,12+distance/Math.max(200,film.clientWidth)*80)+'%');}
    });
    const finishDrag=event=>{
      if(!drag||event.pointerId!==drag.id)return;
      const moved=drag.moved;drag=null;
      if(moved){suppressClick=true;extract();later(()=>{suppressClick=false;},200);}
    };
    on(pull,'pointerup',finishDrag);
    on(pull,'pointercancel',event=>{if(drag?.id===event.pointerId){drag=null;film.style.setProperty('--film-reveal',extracted?'100%':'12%');scene.dataset.state=extracted?'open':'ready';}});
    // The synthetic click after a drag is ignored by the running guard.
    const tabs=[...container.querySelectorAll('[data-portfolio-tab]')];
    const setTab=tab=>{
      tabs.forEach(button=>{
        const active=button===tab;
        button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;
        container.querySelector('#portfolio-panel-'+button.dataset.portfolioTab).hidden=!active;
      });
      container.scrollTop=0;
    };
    tabs.forEach((tab,index)=>{
      on(tab,'click',()=>setTab(tab));
      on(tab,'keydown',event=>{
        let next;
        if(event.key==='ArrowRight')next=(index+1)%tabs.length;
        if(event.key==='ArrowLeft')next=(index+tabs.length-1)%tabs.length;
        if(event.key==='Home')next=0;
        if(event.key==='End')next=tabs.length-1;
        if(next!==undefined){event.preventDefault();setTab(tabs[next]);tabs[next].focus();}
      });
    });
    container.querySelectorAll('[data-photo-filter]').forEach(button=>on(button,'click',()=>{
      const key=button.dataset.photoFilter;let count=0;
      container.querySelectorAll('[data-photo-filter]').forEach(other=>other.setAttribute('aria-pressed',String(other===button)));
      container.querySelectorAll('[data-photo-category]').forEach(item=>{item.hidden=key!=='all'&&item.dataset.photoCategory!==key;if(!item.hidden)count++;});
      container.querySelector('.photo-count').textContent=count+' 组作品';
    }));
    const dialog=document.createElement('dialog');dialog.className='photo-lightbox';dialog.setAttribute('aria-label','摄影作品查看器');
    dialog.innerHTML=`<header class="photo-lightbox__header"><div><span class="photo-lightbox__index"></span><h2 class="photo-lightbox__title"></h2></div><button type="button" class="photo-lightbox__close" aria-label="关闭摄影作品">关闭 ×</button></header><div class="photo-lightbox__body"><img class="photo-lightbox__image" alt=""/><p>上下滚动查看完整作品</p></div><footer class="photo-lightbox__footer"><button type="button" data-photo-prev>← 上一组</button><span class="photo-lightbox__category"></span><button type="button" data-photo-next>下一组 →</button></footer>`;
    document.body.appendChild(dialog);
    const showPhoto=index=>{
      selected=(index+photos.length)%photos.length;
      const photo=photos[selected],image=dialog.querySelector('.photo-lightbox__image');
      image.src=photo.src;image.alt='第'+(selected+1)+'组完整摄影作品，'+categories[photo.category];
      dialog.querySelector('.photo-lightbox__title').textContent=categories[photo.category];
      dialog.querySelector('.photo-lightbox__index').textContent=String(selected+1).padStart(2,'0')+' / '+String(photos.length).padStart(2,'0');
      dialog.querySelector('.photo-lightbox__category').textContent='摄影作品';
      dialog.querySelector('.photo-lightbox__body').scrollTop=0;
    };
    const closePhoto=()=>{dialog.close();if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});};
    container.querySelectorAll('[data-photo]').forEach(button=>on(button,'click',()=>{
      if(button.closest('.film-window') && !extracted)return;
      lastFocus=button;showPhoto(Number(button.dataset.photo));dialog.showModal();dialog.querySelector('.photo-lightbox__close').focus();
    }));
    on(dialog.querySelector('.photo-lightbox__close'),'click',closePhoto);
    on(dialog.querySelector('[data-photo-prev]'),'click',()=>showPhoto(selected-1));
    on(dialog.querySelector('[data-photo-next]'),'click',()=>showPhoto(selected+1));
    on(dialog,'cancel',event=>{event.preventDefault();event.stopPropagation();closePhoto();});
    on(dialog,'keydown',event=>{
      // Escape closes this viewer, never the underlying gallery room.
      event.stopPropagation();
      if(event.key==='Escape'){event.preventDefault();closePhoto();}
      if(event.key==='ArrowLeft'){event.preventDefault();showPhoto(selected-1);}
      if(event.key==='ArrowRight'){event.preventDefault();showPhoto(selected+1);}
    });
    container.scrollTop=0;
    return () => {
      document.body.classList.remove("is-portfolio-room");
      destroyed=true;abort.abort();resizeObserver?.disconnect();timers.forEach(clearTimeout);timers.clear();
      if(dialog.open)dialog.close();dialog.remove();
    };
  }
  window.PortfolioExhibition={mount};
})();
