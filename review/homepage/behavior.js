// Relevant excerpts; integrate in the existing main.js closure.
  /* ---- mở đầu: hero đứng yên, tối dần thành nền cho thư ngỏ (chạy cả khi bật giảm chuyển động) ---- */
  {
    const op = $('[data-opening]'), oh = op && $('[data-hero]', op), ol = op && $('.letter--photo', op);
    if (oh && ol) {
      const fade = $$('.show__copies, .show__tabs, .finder', oh);
      const lake = $('[data-brienz-src]',oh);
      let lakeOn = false;
      let prev = -1, queued = false, letterY = 0, height = 1, letterHeight = 0;
      const paint = () => {
        queued = false;
        const d = clamp((scrollY + height - letterY) / (height * .8));
        const active = !reduce && d > .065 && scrollY < (letterY + letterHeight - height) && !document.hidden;
        if (lake && active !== lakeOn) {
          lakeOn = active;
          if (active) {
            if (!lake.hasAttribute('src')) lake.src = lake.dataset.brienzSrc;
            lake.play().catch(() => {});
          } else lake.pause();
        }
        if (Math.abs(d - prev) < .003) return; prev = d;
        oh.style.setProperty('--dim',d.toFixed(3));
        oh.style.setProperty('--brienz', clamp((d-.12)*2.1).toFixed(3));
        oh.classList.toggle('is-dim',d>.12);
        fade.forEach(el => { if (d > 0) { el.style.transition = 'none'; el.style.opacity = Math.max(0,1-d*1.8).toFixed(3); el.style.visibility = d>.55?'hidden':''; el.style.pointerEvents = d>.4?'none':''; } else { el.style.transition=el.style.opacity=el.style.visibility=el.style.pointerEvents=''; } });
      };
      const requestPaint = () => { if (!queued) { queued=true; requestAnimationFrame(paint); } };
      const measure = () => { letterY=scrollY+ol.getBoundingClientRect().top; height=innerHeight; letterHeight=ol.offsetHeight; prev=-1; requestPaint(); };
      addEventListener('scroll',requestPaint,{passive:true});
      document.addEventListener('visibilitychange',requestPaint);
      addEventListener('resize',measure);
      if (document.fonts) document.fonts.ready.then(measure);
      new ResizeObserver(measure).observe(op);
      measure();
    }
  }


  const norm = value => (value || '').toLocaleLowerCase('vi-VN').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
  const same = (a,b) => norm(a)===norm(b);
  const aliases = {
    'Bán đảo Nam Cực':['Châu Nam Cực'], 'Trung Á 5 nước':['Trung Á'], 'Pakistan':['Pakistan – Cung đường mùa xuân'],
    'Bangladesh':['Bangladesh & Ấn Độ'], 'Ấn Độ':['Ấn Độ','Bangladesh & Ấn Độ'],
    'Pháp':['Nam Pháp & Catalonia'], 'Monaco':['Nam Pháp & Catalonia'], 'Andorra':['Nam Pháp & Catalonia'], 'Tây Ban Nha':['Nam Pháp & Catalonia'],
    'Madagascar':['Madagascar & Mauritius'], 'Mauritius':['Madagascar & Mauritius'],
    'Chile':['Chile · Peru · Bolivia'], 'Peru':['Chile · Peru · Bolivia'], 'Bolivia':['Chile · Peru · Bolivia']
  };
  const exactRegion = (card, place) => (aliases[place] || [place]).some(r=>same(card.dataset.region,r));
  const matchesPlace = (card,place) => exactRegion(card,place) || (place==='Trung Quốc' && ['Tây An – Lạc Dương'].some(r=>same(card.dataset.region,r)));
  const applyFilter = (den, thang, map = null) => {
    if (!grid) return;
    curTab = 'all';
    $$('[data-deps-tab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.depsTab === 'all')));
    let shown = 0;
    $$('[data-trip]', grid).forEach(card => {
      const okD = map ? map.places.some(country => matchesPlace(card,country)) : (!den || same(card.dataset.region,den));
      const okM = !thang || (card.dataset.months || '').split(',').includes(String(thang));
      card.hidden = !(okD && okM); card.classList.remove('is-extra'); if (!card.hidden) shown++;
    });
    const more = $('[data-more-btn]'); if(more) more.hidden = true;
    $('[data-trips-empty]').hidden = shown > 0;
    const note = $('[data-filter-note]');
    if (map || den || thang) {
      note.hidden = false;
      note.replaceChildren(document.createTextNode('Đang xem: '));
      const strong = document.createElement('strong'); strong.textContent = map ? map.label : (den || 'mọi nơi'); note.append(strong);
      if(thang) note.append(document.createTextNode(', tháng '+thang));
      const reset = document.createElement('button'); reset.type='button'; reset.textContent='Bỏ lọc'; note.append(' ',reset);
      reset.onclick = () => { finder && finder.reset(); moreOpen=false; showTab('all'); history.replaceState(null, '', location.pathname+'#sap-khoi-hanh'); };
    } else note.hidden = true;
  };
  for (const a of $$('[data-map-place],[data-map-area]')) a.addEventListener('click',e=>{
    e.preventDefault();
    const place=a.dataset.mapPlace;
    const places=place?[place]:$$('.world__col[data-c="'+a.dataset.mapArea+'"] .world__place').map(el=>el.dataset.mapPlace);
    if(finder) finder.reset();
    applyFilter('', '', {label:place || a.dataset.mapLabel,places});
    history.replaceState(null,'',location.pathname+'#sap-khoi-hanh');
    scrollToEl($('#sap-khoi-hanh'));
  });

    // thư ngỏ: từng chữ sáng dần theo cuộn
    $$('[data-words]').forEach(p => {
      const text = p.textContent; p.setAttribute('aria-label', text.trim());
      const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(node => {
        const frag = document.createDocumentFragment();
        node.data.split(/(\s+)/).forEach(w => {
          if (!w.trim()) { frag.append(document.createTextNode(w)); return; }
          const span = document.createElement('span');
          span.className = 'w'; span.textContent = w;
          span.setAttribute('aria-hidden', 'true'); frag.append(span);
        });
        node.replaceWith(frag);
      });
      const spans = $$('.w', p);
      let painted = -1;
      const set = pr => {
        const visible = Math.min(spans.length,Math.floor(pr*spans.length*1.15));
        if (visible===painted) return;
        if (painted<0) spans.forEach((s,i)=>{s.style.opacity=i<visible?'1':'.23';});
        else for(let i=Math.min(visible,painted);i<Math.max(visible,painted);i++) spans[i].style.opacity=i<visible?'1':'.23';
        painted=visible;
      };
      ScrollTrigger.create({ trigger: p, start: 'top 85%', end: 'bottom 55%', scrub: true, onRefresh: s => set(s.progress), onUpdate: s => set(s.progress) });
    });

