/* HAY TOUR — tương tác & chuyển động.
   Nguyên tắc: nội dung đọc được khi tắt JS; ai bật "giảm chuyển động" thì không ghim, không cuộn mượt. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const track = (ev, data) => { try { if (window.fbq && window.HAYTOUR.pixel) fbq('track', ev, data || {}); } catch (e) {} };

  /* ---- ghi chú demo ---- */
  if (root.hasAttribute('data-demo')) {
    const btn = $('[data-demo-toggle]');
    const set = on => { root.toggleAttribute('data-demo-on', on); if (btn) { btn.setAttribute('aria-pressed', on); btn.querySelector('b').textContent = on ? 'Bật' : 'Tắt'; } try { localStorage.setItem('ht-demo', on ? '1' : '0'); } catch (e) {} };
    let saved = null; try { saved = localStorage.getItem('ht-demo'); } catch (e) {}
    set(saved !== '0');
    btn && btn.addEventListener('click', () => set(!root.hasAttribute('data-demo-on')));
  }

  /* ---- header ---- */
  const hdr = $('[data-hdr]');
  let lastY = 0;
  const onScroll = y => {
    hdr.classList.toggle('is-solid', y > 40);
    // Thanh điều hướng luôn ghim khi cuộn lên lẫn xuống (nhật ký đồng bộ 18/12, 09:26); chỉ đổi nền.
    lastY = y;
  };
  addEventListener('scroll', () => onScroll(scrollY), { passive: true }); onScroll(scrollY);

  /* ---- thanh danh mục: rê chuột tới đâu mở tới đó, rời thanh thì đóng ---- */
  const mega = $('[data-mega]');
  if (mega) {
    const items = $$('[data-mega-item]', mega);
    let closeT = 0, current = null;
    const set = it => {
      clearTimeout(closeT);
      if (it === current) return;
      items.forEach(x => { const on = x === it; x.classList.toggle('is-open', on); x.querySelector('.mega__top').setAttribute('aria-expanded', String(on)); });
      hdr.classList.toggle('mega-open', !!it); current = it;
      if (it) hdr.classList.remove('is-hidden');
    };
    const later = () => { clearTimeout(closeT); closeT = setTimeout(() => set(null), 140); };
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    items.forEach(it => {
      it.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' || fine.matches) set(it); });
      it.addEventListener('focusin', () => set(it));
      // chạm trên máy tính bảng: chạm lần đầu mở bảng, chạm lần hai mới đi tới trang
      it.querySelector('.mega__top').addEventListener('click', e => { if (!fine.matches && current !== it) { e.preventDefault(); set(it); } });
      $$('.mega__panel a', it).forEach(a => a.addEventListener('click', () => set(null)));
    });
    $$('.mega__plain', mega).forEach(a => a.addEventListener('pointerenter', () => set(null)));
    hdr.addEventListener('pointerleave', later);
    hdr.addEventListener('pointerenter', () => clearTimeout(closeT));
    mega.addEventListener('focusout', e => { if (!mega.contains(e.relatedTarget)) set(null); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && current) { const t = current.querySelector('.mega__top'); set(null); t.focus(); } });
    document.addEventListener('pointerdown', e => { if (current && !hdr.contains(e.target)) set(null); });
  }

  /* ---- menu điện thoại ---- */
  const menuBtn = $('[data-menu-btn]'), menu = $('[data-menu]');
  const closeMenu = () => { menu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); root.classList.remove('menu-open'); document.body.style.overflow = ''; };
  menuBtn && menuBtn.addEventListener('click', () => {
    const open = menu.hidden; menu.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open));
    root.classList.toggle('menu-open', open); document.body.style.overflow = open ? 'hidden' : '';
    if (open) menu.querySelector('a').focus();
  });
  menu && menu.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu && !menu.hidden) { closeMenu(); menuBtn.focus(); } });

  /* ---- trang tour khuôn B: mở tất cả ngày, in, đánh dấu mục đang xem ---- */
  const tbAll = $('[data-tb-all]');
  if (tbAll) tbAll.addEventListener('click', () => {
    const ds = $$('.tb-day'); const open = ds.some(d => !d.open);
    ds.forEach(d => { d.open = open; }); tbAll.textContent = open ? 'Thu gọn' : 'Mở tất cả';
  });
  const tbPrint = $('[data-tb-print]');
  if (tbPrint) tbPrint.addEventListener('click', () => { $$('.tb-day').forEach(d => { d.open = true; }); window.print(); });
  const tbNav = $('[data-tb-nav]');
  if (tbNav && 'IntersectionObserver' in window) {
    const links = $$('a', tbNav);
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('is-on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
    links.forEach(a => { const s = document.getElementById(a.getAttribute('href').slice(1)); if (s) io.observe(s); });
  }

  /* ---- trang chủ: ảnh chạy toàn màn hình, mỗi ảnh một câu, tour nối tour ---- */
  const show = $('[data-show]');
  if (show) {
    const figs = $$('.show__img', show), copies = $$('[data-copy]', show), tabs = $$('[data-tab]', show);
    const pauseBtn = $('[data-show-pause]', show), link = $('[data-show-link]', show);
    const per = parseFloat(getComputedStyle(show).getPropertyValue('--per')) || 5200;
    const tourOf = i => figs[i].dataset.tour;
    // Ảnh cảnh đầu tải trước; trang tải xong thì tải nốt 5 cảnh kia (bấm thẳng vào Brienz/Nam Cực không bị trống)
    const warm = () => figs.forEach(x => { const im = x.querySelector('img'); if (im && im.loading === 'lazy') im.loading = 'eager'; });
    if (document.readyState === 'complete') setTimeout(warm, 300); else addEventListener('load', () => setTimeout(warm, 300), { once: true });
    const ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor"/></svg>';
    const ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor"/></svg>';
    let f = 0, t = 0, last = 0, paused = reduce, offscreen = false;
    // tiến độ của một tour = các khung liền nhau cùng tour
    const span = i => { const tr = tourOf(i); let a = i, b = i; while (a > 0 && tourOf(a - 1) === tr) a--; while (b < figs.length - 1 && tourOf(b + 1) === tr) b++; return [a, b]; };
    const go = n => {
      f = (n + figs.length) % figs.length; t = 0;
      figs.forEach((el, i) => {
        const on = i === f;
        if (on) { const im = el.querySelector('img'); im.style.animation = 'none'; void im.offsetWidth; im.style.animation = ''; }
        el.classList.toggle('is-on', on);
      });
      copies.forEach((c, i) => { const on = i === f; c.classList.toggle('is-on', on); on ? c.removeAttribute('aria-hidden') : c.setAttribute('aria-hidden', 'true'); });
      const tr = tourOf(f);
      tabs.forEach(b => { const on = b.dataset.tab === tr; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; if (!on) b.querySelector('.show__bar').style.setProperty('--p', 0); });
      if (link) { link.href = figs[f].dataset.href; const c = $('[data-show-cta]', link); if (c && figs[f].dataset.cta) c.textContent = figs[f].dataset.cta; }
      // điện thoại: dải tên cuộn ngang, luôn kéo tên đang chạy vào giữa khung
      const onTab = tabs.find(b => b.dataset.tab === tr), strip = onTab && onTab.parentElement;
      if (strip && strip.scrollWidth > strip.clientWidth + 2) strip.scrollTo({ left: onTab.offsetLeft - (strip.clientWidth - onTab.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
      // tải trước ảnh kế tiếp
      const nx = figs[(f + 1) % figs.length].querySelector('img'); if (nx && nx.loading === 'lazy') nx.loading = 'eager';
    };
    // Cảnh có video: chỉ tải và chạy khi cảnh đang hiện; điện thoại lấy bản nhẹ; giảm chuyển động thì giữ poster.
    const vids = figs.map(el => el.querySelector('video'));
    const syncVid = () => vids.forEach((v, i) => {
      if (!v) return;
      const want = i === f && !reduce && !paused && !offscreen && !document.hidden && !show.classList.contains('is-dim');
      if (want) {
        if (!v.src) { v.src = matchMedia('(max-width: 899px)').matches ? v.dataset.mob : v.dataset.desk; v.addEventListener('playing', () => v.classList.add('is-ready'), { once: true }); }
        if (v.paused && !v._p) { v._p = 1; v.play().catch(() => {}).finally(() => { v._p = 0; }); }
      } else if (!v.paused) v.pause();
    });
    const setPaused = v => {
      paused = v; show.classList.toggle('is-paused', v);
      figs.forEach(el => { const im = el.querySelector('img'); if (im) im.style.animationPlayState = v ? 'paused' : ''; });
      pauseBtn.setAttribute('aria-pressed', String(v));
      pauseBtn.setAttribute('aria-label', v ? 'Chạy tiếp ảnh' : 'Dừng ảnh chạy');
      pauseBtn.innerHTML = v ? ICON_PLAY : ICON_PAUSE;
    };
    const loop = now => {
      const dt = last ? Math.min(now - last, 100) : 0; last = now;
      if (!paused && !offscreen && !document.hidden && !show.classList.contains('is-dim')) {
        t += dt;
        if (t >= per) go(f + 1);
        const [a, b] = span(f), bar = tabs.find(x => x.dataset.tab === tourOf(f));
        if (bar) bar.querySelector('.show__bar').style.setProperty('--p', Math.min(((f - a) * per + t) / ((b - a + 1) * per), 1).toFixed(4));
      }
      syncVid();
      requestAnimationFrame(loop);
    };
    tabs.forEach((b, i) => {
      b.addEventListener('click', () => go(figs.findIndex(el => el.dataset.tour === b.dataset.tab)));
      b.addEventListener('keydown', e => {
        const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (k) { e.preventDefault(); const nb = tabs[(i + k + tabs.length) % tabs.length]; nb.click(); nb.focus(); }
      });
    });
    pauseBtn.addEventListener('click', () => setPaused(!paused));
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { offscreen = !es[0].isIntersecting; }).observe(show);
    setPaused(paused); go(0); requestAnimationFrame(loop);
  }

  /* ---- mở đầu: hero đứng yên, tối dần thành nền cho thư ngỏ (chạy cả khi bật giảm chuyển động) ---- */
  {
    const op = $('[data-opening]'), oh = op && $('[data-hero]', op), ol = op && $('.letter--photo', op);
    if (oh && ol) {
      const fade = $$('.show__copies, .show__tabs, .finder', oh);
      let prev = -1;
      const setDim = () => {
        const d = clamp((innerHeight - ol.getBoundingClientRect().top) / (innerHeight * 0.8));
        if (Math.abs(d - prev) < 0.002) return; prev = d;
        oh.style.setProperty('--dim', d.toFixed(3));
        oh.classList.toggle('is-dim', d > 0.35);
        fade.forEach(el => { if (d > 0) { el.style.transition = 'none'; el.style.opacity = Math.max(0, 1 - d * 1.8).toFixed(3); el.style.visibility = d > 0.55 ? 'hidden' : ''; el.style.pointerEvents = d > 0.4 ? 'none' : ''; } else { el.style.transition = el.style.opacity = el.style.visibility = el.style.pointerEvents = ''; } });
      };
      addEventListener('scroll', setDim, { passive: true }); addEventListener('resize', setDim); setDim();
    }
  }

  /* ---- bóc tách di sản: chọn lớp, mô hình 3D chuyển cảnh (boc-tach-3d.js nghe sự kiện bx:go) ---- */
  // hai giao diện cho cả website: Tối (mặc định) và Sáng (nền Lá non). Lựa chọn lưu ở localStorage 'ht-theme';
  // đoạn script nhỏ trong <head> đặt data-theme trước khi trang hiện để không nháy.
  {
    const html = document.documentElement;
    const segs = document.querySelectorAll('[data-theme]');
    const togs = document.querySelectorAll('[data-theme-toggle]');
    const paint = () => {
      const sang = html.getAttribute('data-theme') === 'sang';
      segs.forEach(b => b.setAttribute('aria-pressed', String((b.dataset.theme === 'sang') === sang)));
      togs.forEach(b => { b.setAttribute('aria-pressed', String(sang)); b.setAttribute('aria-label', sang ? 'Chuyển sang giao diện tối' : 'Chuyển sang giao diện sáng'); });
    };
    const setTheme = t => {
      if (t === 'sang') html.setAttribute('data-theme', 'sang'); else html.removeAttribute('data-theme');
      try { localStorage.setItem('ht-theme', t); } catch (e) {}
      paint();
    };
    segs.forEach(b => b.addEventListener('click', () => setTheme(b.dataset.theme)));
    togs.forEach(b => b.addEventListener('click', () => setTheme(html.getAttribute('data-theme') === 'sang' ? 'toi' : 'sang')));
    // dự phòng khi trình xem chặn đoạn script trong <head>
    try { if (!html.hasAttribute('data-theme') && localStorage.getItem('ht-theme') === 'sang') html.setAttribute('data-theme', 'sang'); } catch (e) {}
    paint();
  }
  const bx = $('[data-bx]');
  if (bx) {
    const panes = $$('[data-pane]', bx), btns = $$('[data-go]', bx), max = 6;
    const pinT = $('[data-bx-pin-t]', bx), pinN = $('[data-bx-pin-n]', bx);
    let cur = 0;
    const go = n => {
      cur = Math.max(0, Math.min(max, n));
      panes.forEach(p => { p.hidden = +p.dataset.pane !== cur; });
      btns.forEach(b => b.classList.toggle('is-on', +b.dataset.go === cur));
      const b = btns.find(x => +x.dataset.go === cur);
      if (b && pinT) { pinT.textContent = b.dataset.pinT; pinN.textContent = b.dataset.pinN; }
      const hud = $('[data-bx-hud]', bx); if (b && hud && b.dataset.hud) hud.textContent = b.dataset.hud;
      bx.dataset.state = cur;
      bx.dispatchEvent(new CustomEvent('bx:go', { detail: cur }));
    };
    btns.forEach(b => b.addEventListener('click', () => go(+b.dataset.go)));
    // cuộn chuột trên hình: sang lớp kế tiếp, như trang Everest
    let wheelAt = 0;
    const view = $('.bx-view', bx);
    view && view.addEventListener('wheel', e => {
      e.preventDefault(); const now = Date.now(); if (now - wheelAt < 900 || Math.abs(e.deltaY) < 8) return;
      wheelAt = now; go(cur + (e.deltaY > 0 ? 1 : -1));
    }, { passive: false });
    $$('[data-step]', bx).forEach(b => b.addEventListener('click', () => go(cur + +b.dataset.step)));
    addEventListener('keydown', e => { if (e.target.closest('input,textarea,select')) return; if (e.key === 'ArrowRight') go(cur + 1); if (e.key === 'ArrowLeft') go(cur - 1); });
    go(0);
  }
  /* ---- trang chủ: ?dest=... thì chọn sẵn điểm đến trong form ---- */
  {
    const dest = new URLSearchParams(location.search).get('dest'), sel = $('select[name="destination"]');
    if (dest && sel) { if (![...sel.options].some(o => o.value === dest || o.text === dest)) sel.add(new Option(dest, dest), 0); sel.value = dest; }
  }

  /* ---- bản đồ: rê vào châu lục thì sáng các chấm ---- */
  $$('.world__col').forEach(col => {
    const dots = $$(`.world__dot[data-c="${col.dataset.c}"]`);
    col.addEventListener('mouseenter', () => dots.forEach(d => d.classList.add('is-hot')));
    col.addEventListener('mouseleave', () => dots.forEach(d => d.classList.remove('is-hot')));
  });

  /* ---- khối điểm đến: tab châu lục ---- */
  const dx = $('[data-dx]');
  if (dx) {
    const tabs = $$('[role="tab"]', dx);
    const pick = b => { tabs.forEach(x => { const on = x === b; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; const p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; }); };
    tabs.forEach((b, i) => {
      b.addEventListener('click', () => pick(b));
      b.addEventListener('keydown', e => { const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (k) { e.preventDefault(); const nb = tabs[(i + k + tabs.length) % tabs.length]; pick(nb); nb.focus(); } });
    });
  }

  /* ---- hero vào cảnh ---- */
  const hero = $('[data-hero]');
  const enter = () => requestAnimationFrame(() => { hero && hero.classList.add('is-in'); root.classList.add('is-in'); });
  if (hero) { (document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 900))]) : Promise.resolve()).then(enter); }

  /* ---- điền sẵn điểm đến vào form ---- */
  const destSelect = $('[data-form] select[name="destination"]');
  $$('[data-prefill]').forEach(a => a.addEventListener('click', () => {
    if (!destSelect) return; const v = a.getAttribute('data-prefill');
    const opt = [...destSelect.options].find(o => o.text === v); if (opt) destSelect.value = opt.text;
  }));

  /* ---- tour: Chắc chắn khởi hành / Tour nổi bật / Tất cả ---- */
  const depTabs = $$('[data-deps-tab]'); let moreOpen = false, curTab = 'sure';
  const moreBtn = $('[data-more-btn]'); if (moreBtn) moreBtn.addEventListener('click', () => { moreOpen = true; showTab(curTab); });
  const showTab = k => {
    curTab = k;
    depTabs.forEach(b => b.setAttribute('aria-selected', String(b.dataset.depsTab === k)));
    $$('[data-trip]').forEach(c => { c.hidden = k === 'sure' ? c.dataset.sure !== '1' : k === 'hot' ? c.dataset.hot !== '1' : false; });
    const vis = $$('[data-trip]').filter(c => !c.hidden); vis.forEach((c, i) => c.classList.toggle('is-extra', i >= 9 && !moreOpen)); const mb = $('[data-more-btn]'); if (mb) mb.hidden = moreOpen || vis.length <= 9;
    const empty = $('[data-trips-empty]'); if (empty) empty.hidden = $$('[data-trip]').some(c => !c.hidden);
  };
  depTabs.forEach(b => b.addEventListener('click', () => showTab(b.dataset.depsTab)));
  if (depTabs.length) showTab('sure');

  /* ---- tìm hành trình (lọc thẻ ở trang chủ) ---- */
  const finder = $('[data-finder]'), grid = $('[data-trips]');
  // so khớp không dấu; tên trên bản đồ ↔ vùng của thẻ tour
  const norm = v => (v || '').toLocaleLowerCase('vi-VN').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const same = (a, b) => norm(a) === norm(b);
  const aliases = {
    'Bán đảo Nam Cực': ['Châu Nam Cực'], 'Trung Á 5 nước': ['Trung Á'], 'Pakistan': ['Pakistan – Cung đường mùa xuân'],
    'Bangladesh': ['Bangladesh & Ấn Độ'], 'Ấn Độ': ['Ấn Độ', 'Bangladesh & Ấn Độ'],
    'Pháp': ['Nam Pháp & Catalonia'], 'Monaco': ['Nam Pháp & Catalonia'], 'Andorra': ['Nam Pháp & Catalonia'], 'Tây Ban Nha': ['Nam Pháp & Catalonia'],
    'Madagascar': ['Madagascar & Mauritius'], 'Mauritius': ['Madagascar & Mauritius'],
    'Chile': ['Chile · Peru · Bolivia'], 'Peru': ['Chile · Peru · Bolivia'], 'Bolivia': ['Chile · Peru · Bolivia'],
    'Trung Quốc': ['Trung Quốc', 'Tây An – Lạc Dương'],
  };
  const matchesPlace = (card, place) => (aliases[place] || [place]).some(r => same(card.dataset.region, r));
  const applyFilter = (den, thang, map = null) => {
    if (!grid) return;
    curTab = 'all';
    $$('[data-deps-tab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.depsTab === 'all')));
    let shown = 0;
    $$('[data-trip]', grid).forEach(card => {
      const okD = map ? (map.countries ? map.countries.some(c => (card.dataset.countries || '').split('|').includes(c)) : map.places.some(p => matchesPlace(card, p))) : (!den || same(card.dataset.region, den));
      const okM = !thang || (card.dataset.months || '').split(',').includes(String(thang));
      card.hidden = !(okD && okM); card.classList.remove('is-extra'); if (!card.hidden) shown++;
    });
    const mb = $('[data-more-btn]'); if (mb) mb.hidden = true;
    $('[data-trips-empty]').hidden = shown > 0;
    const note = $('[data-filter-note]');
    if (map || den || thang) {
      note.hidden = false;
      note.replaceChildren(document.createTextNode('Đang xem: '));
      const strong = document.createElement('strong'); strong.textContent = map ? map.label : (den || 'mọi nơi'); note.append(strong);
      if (thang) note.append(document.createTextNode(`, tháng ${thang}`));
      note.append(document.createTextNode('. '));
      const reset = document.createElement('button'); reset.type = 'button'; reset.textContent = 'Bỏ lọc'; note.append(reset);
      reset.onclick = () => { finder && finder.reset(); moreOpen = false; note.hidden = true; showTab('all'); history.replaceState(null, '', location.pathname + '#sap-khoi-hanh'); };
    } else note.hidden = true;
  };
  /* ---- bản đồ: bấm chấm, tên nước hoặc châu lục để lọc tour sắp khởi hành ---- */
  $$('[data-map-place],[data-map-area]').forEach(a => a.addEventListener('click', e => {
    if (!grid) return;
    e.preventDefault();
    const place = a.dataset.mapPlace;
    const places = place ? [place] : $$(`.world__col[data-c="${a.dataset.mapArea}"] .world__place`).map(el => el.dataset.mapPlace);
    if (finder) finder.reset();
    const countries = a.dataset.mapCountries ? JSON.parse(a.dataset.mapCountries) : null;
    applyFilter('', '', { label: place || a.dataset.mapLabel, places, countries });
    history.replaceState(null, '', location.pathname + '#sap-khoi-hanh');
    scrollToEl($('#sap-khoi-hanh'));
  }));
  if (finder) finder.addEventListener('submit', e => {
    e.preventDefault();
    const den = finder.den.value, thang = finder.thang.value;
    applyFilter(den, thang);
    const q = new URLSearchParams(); if (den) q.set('den', den); if (thang) q.set('thang', thang);
    history.replaceState(null, '', `${location.pathname}${q.toString() ? '?' + q : ''}#sap-khoi-hanh`);
    scrollToEl($('#sap-khoi-hanh'));
  });
  { const q = new URLSearchParams(location.search); if (grid && (q.get('den') || q.get('thang'))) { applyFilter(q.get('den') || '', q.get('thang') || ''); if (finder) { finder.den.value = q.get('den') || ''; finder.thang.value = q.get('thang') || ''; } } }

  /* ---- dải cuộn ngang: nút lùi/tiếp ---- */
  $$('[data-rail]').forEach(rail => {
    const sec = rail.closest('section');
    const step = () => (rail.firstElementChild ? rail.firstElementChild.getBoundingClientRect().width + 20 : 300);
    const prev = sec.querySelector('[data-rail-prev]'), next = sec.querySelector('[data-rail-next]');
    prev && prev.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }));
    next && next.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }));
    rail.addEventListener('keydown', e => { if (e.key === 'ArrowRight') rail.scrollBy({ left: step() }); if (e.key === 'ArrowLeft') rail.scrollBy({ left: -step() }); });
  });

  /* ---- video dọc: rê chuột thì phát ---- */
  $$('[data-reel]').forEach(card => {
    const v = card.querySelector('video'); if (!v) return;
    const play = () => { v.play().catch(() => {}); }, stop = () => { v.pause(); };
    card.addEventListener('mouseenter', play); card.addEventListener('mouseleave', stop);
    card.addEventListener('focusin', play); card.addEventListener('focusout', stop);
  });

  /* ---- dải ảnh chạy ngang: nút dừng ---- */
  const mq = $('[data-marquee]'), mqBtn = $('[data-marquee-toggle]');
  if (mq && mqBtn) {
    if (reduce) mqBtn.hidden = true;
    mqBtn.addEventListener('click', () => {
      const paused = mq.classList.toggle('is-paused');
      mqBtn.setAttribute('aria-pressed', String(paused));
      mqBtn.setAttribute('aria-label', paused ? 'Chạy tiếp dải ảnh' : 'Tạm dừng dải ảnh');
      mqBtn.innerHTML = paused ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor"/></svg>';
    });
  }

  /* ---- lịch trình: đổi ảnh theo ngày ---- */
  const days = $('.days');
  if (days && 'IntersectionObserver' in window) {
    days.classList.add('is-live');
    const imgs = $$('[data-day-img]', days), items = $$('[data-day]', days);
    const setDay = i => { items.forEach(d => d.classList.toggle('is-on', d.dataset.day === String(i))); imgs.forEach(f => f.classList.toggle('is-on', f.dataset.dayImg === String(i))); };
    setDay(0);
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setDay(e.target.dataset.day); }), { rootMargin: '-45% 0px -50% 0px' });
    items.forEach(d => io.observe(d));
  }

  /* ---- form liên hệ ---- */
  const form = $('[data-form]');
  if (form) {
    const status = $('[data-form-status]', form);
    const mark = (el, bad, msg) => {
      const wrap = el.closest('.field, .check'); if (!wrap) return;
      wrap.classList.toggle('is-bad', bad); el.setAttribute('aria-invalid', String(bad));
      let err = wrap.querySelector('.err');
      if (bad && msg && wrap.classList.contains('field')) { if (!err) { err = document.createElement('span'); err.className = 'err'; err.id = 'err-' + el.name; wrap.append(err); } err.textContent = msg; el.setAttribute('aria-describedby', err.id); }
      else if (err) err.remove();
    };
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const f = form.elements; let ok = true;
      const name = f.name.value.trim(), phone = f.phone.value.trim();
      mark(f.name, !name, 'Xin cho biết tên để tư vấn viên xưng hô.'); ok = ok && !!name;
      const phoneOk = /^[0-9 +().-]{8,}$/.test(phone) && phone.replace(/\D/g, '').length >= 9;
      mark(f.phone, !phoneOk, 'Số điện thoại chưa đúng, quý khách xem lại giúp.'); ok = ok && phoneOk;
      mark(f.consent, !f.consent.checked); ok = ok && f.consent.checked;
      if (!ok) { status.className = 'form__status is-warn'; status.textContent = 'Còn vài ô cần điền.'; form.querySelector('[aria-invalid="true"]').focus(); return; }
      if (f.website.value) return; // bẫy bot
      const data = { website: f.website.value, name, phone, destination: f.destination.value, month: f.month.value, message: f.message.value.trim(), page: location.pathname, sentAt: new Date().toISOString() };
      const endpoint = (window.HAYTOUR || {}).form;
      if (!endpoint) {
        status.className = 'form__status is-warn';
        status.textContent = 'Bản demo: form chưa nối Google Sheet nên thông tin KHÔNG được gửi đi. Quý khách nhắn Zalo hoặc gọi hotline giúp.';
        return;
      }
      const btn = form.querySelector('[type="submit"]'); btn.disabled = true; status.className = 'form__status'; status.textContent = 'Đang gửi…';
      try {
        const res = await fetch(endpoint, { method: 'POST', body: JSON.stringify(data), headers: { 'Content-Type': 'text/plain;charset=utf-8' } });
        const out = await res.json().catch(() => ({}));
        if (!res.ok || !out.ok) throw new Error(out.error || res.status);
        form.reset(); status.className = 'form__status is-ok'; status.textContent = 'Đã nhận. Tư vấn viên HAY TOUR sẽ gọi lại cho quý khách.';
        track('Lead', { content_name: data.destination });
      } catch (err) {
        status.className = 'form__status is-warn'; status.textContent = 'Chưa gửi được. Quý khách gọi 0917 795 991 hoặc nhắn Zalo giúp HAY TOUR nhé.';
      } finally { btn.disabled = false; }
    });
  }
  $$('[data-track]').forEach(a => a.addEventListener('click', () => track('Contact', { method: a.dataset.track })));

  /* ---- chuyển động theo cuộn (GSAP + Lenis) ---- */
  let lenis = null;
  function scrollToEl(el) { if (!el) return; if (lenis) lenis.scrollTo(el, { offset: -80 }); else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
  $$('a[href^="#"], a[href^="/#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href').replace(/^\/?/, ''); if (id.length < 2) return;
    if (a.getAttribute('href').startsWith('/#') && location.pathname !== '/') return;
    const el = $(id); if (!el) return; e.preventDefault(); scrollToEl(el); history.replaceState(null, '', id);
  }));

  window.addEventListener('load', () => {
    if (reduce || !window.gsap || !window.ScrollTrigger) return;
    const { gsap, ScrollTrigger } = window; gsap.registerPlugin(ScrollTrigger);
    root.classList.add('js-motion');

    if (window.Lenis && matchMedia('(pointer: fine)').matches) {
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 0.95 }); window.__lenis = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    }

    // hero: ảnh trôi chậm, chữ mờ dần khi cuộn qua
    $$('[data-hero]').forEach(h => {
      const m = h.querySelector('[data-hero-media]'), c = h.querySelector('.hero__copy');
      if (h.closest('[data-opening]')) return; // hero trang chủ: ghim lại làm nền cho thư ngỏ, không trôi
      gsap.to(m, { yPercent: 12, ease: 'none', scrollTrigger: { trigger: h, start: 'top top', end: 'bottom top', scrub: true } });
      if (c) gsap.to(c, { autoAlpha: 0, y: -40, ease: 'none', scrollTrigger: { trigger: h, start: '20% top', end: '70% top', scrub: true } });
    });
    $$('.art__hero').forEach(m => gsap.fromTo(m.querySelector('img'), { scale: 1.08 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: true } }));

    // bốn vai: cảnh ghim, ảnh sau mở dần từ dưới lên
    const roles = $('[data-roles]');
    if (roles) {
      const items = $$('[data-role]', roles), n = items.length, ticks = $$('.roles__ticks i', roles);
      roles.style.setProperty('--n', n); roles.classList.add('is-live');
      const update = p => {
        const x = p * n; // 0..n
        items.forEach((it, i) => {
          const reveal = i === 0 ? 1 : clamp((x - i + 0.35) / 0.6);
          const show = (i === 0 && x < 0.5) ? 1 : clamp(1.6 - Math.abs(x - i - 0.5) * 3.2) * (i === 0 ? 1 : reveal);
          it.style.setProperty('--clip', `${(1 - reveal) * 100}%`);
          it.style.setProperty('--zoom', (1.12 - 0.12 * clamp(x - i + 0.35)).toFixed(4));
          it.style.setProperty('--show', (i === n - 1 && x > n - 0.5 ? 1 : show).toFixed(3));
          if (ticks[i]) ticks[i].style.setProperty('--fill', clamp(x - i).toFixed(3));
        });
      };
      update(0);
      ScrollTrigger.create({ trigger: roles, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => update(s.progress) });
    }

    // nỗi lo (điểm đến khó): từng câu hỏi hiện ra rồi câu trả lời
    const worries = $('[data-worries]');
    if (worries) {
      const ws = $$('[data-worry]', worries), n = ws.length;
      worries.style.setProperty('--n', n); worries.classList.add('is-live');
      const update = p => { const x = p * n; ws.forEach((w, i) => {
        const local = x - i; const show = Math.min(i === 0 ? 1 : clamp(local / 0.15), i === n - 1 ? 1 : clamp((1 - local) / 0.15));
        w.style.setProperty('--show', show.toFixed(3)); w.style.setProperty('--ans', clamp((local - 0.18) * 3).toFixed(3));
      }); };
      update(0);
      ScrollTrigger.create({ trigger: worries, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => update(s.progress) });
    }

    // thư ngỏ: từng chữ sáng dần theo cuộn, MỘT dòng chạy duy nhất cho cả lá thư
    // (trước đây mỗi đoạn có tiến độ riêng nên đoạn sau sáng khi đoạn trước chưa xong, cụm nhấn trông sáng trước chữ thường)
    const wordGroups = new Map();
    $$('[data-words]').forEach(p => {
      p.setAttribute('aria-label', p.textContent.replace(/\s+/g, ' ').trim());
      const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(node => {
        const frag = document.createDocumentFragment(), acc = !!node.parentElement.closest('.lt__accent');
        const prevW = node.previousSibling && node.previousSibling.nodeType === 1 ? $$('.w', node.previousSibling).pop() : null;
        node.data.split(/(\s+)/).forEach((w, k) => {
          if (!w.trim()) { frag.append(document.createTextNode(w)); return; }
          // dấu câu dính liền sau cụm nhấn: gắn vào chữ trước để không rơi xuống dòng riêng
          if (k === 0 && prevW && /^[.,;:!?…)»”]+$/.test(w)) { const pu = document.createElement('span'); pu.className = 'w-pu'; pu.textContent = w; prevW.append(pu); return; }
          const sp = document.createElement('span'); sp.className = acc ? 'w w--acc' : 'w'; sp.textContent = w; sp.setAttribute('aria-hidden', 'true'); frag.append(sp);
        });
        node.replaceWith(frag);
      });
      p.style.setProperty('--w-ink', getComputedStyle(p).color);
      const box = p.closest('.lt-c__col') || p;
      if (!wordGroups.has(box)) wordGroups.set(box, []);
      wordGroups.get(box).push(p);
    });
    wordGroups.forEach((ps, box) => {
      const spans = ps.flatMap(p => $$('.w', p));
      // tiến độ tính theo số ký tự để chữ dài, chữ ngắn đi cùng một nhịp
      let sum = 0; const at = spans.map(s => { const a = sum; sum += s.textContent.length + 1; return a; });
      const soft = 14; // "đuôi sáng dần" dài khoảng 14 ký tự
      let last = -1;
      const set = pr => {
        const head = pr * (sum + soft);
        if (Math.abs(head - last) < 0.3) return; last = head;
        spans.forEach((s, i) => { const v = clamp((head - at[i]) / soft);
          s.style.opacity = (0.16 + 0.84 * v).toFixed(3); s.classList.toggle('is-lit', v > 0.6); });
      };
      set(0);
      const single = box === ps[0];
      ScrollTrigger.create({ trigger: box, start: single ? 'top 85%' : 'top 72%', end: single ? 'bottom 55%' : 'bottom 62%', scrub: 0.35, onUpdate: s => set(s.progress) });
    });

    // tiêu đề mục: hiện một lần
    $$('.h-section').forEach(h => {
      if (h.closest('.hero')) return; h.classList.add('rv');
      ScrollTrigger.create({ trigger: h, start: 'top 88%', once: true, onEnter: () => h.classList.add('is-in') });
    });

    ScrollTrigger.refresh();
    if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
  });
})();
