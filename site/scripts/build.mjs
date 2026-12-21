// Build site tĩnh HAY TOUR -> dist/
// Không dùng framework: template là hàm JS trả về HTML. Dữ liệu ở content/*.mjs
// (sau này lấy từ Sanity, xem sanity/README.md).
//
// Biến môi trường:
//   HAYTOUR_ENV=production   -> cho phép Google index, bật sitemap, tắt ghi chú demo
//   HAYTOUR_PIXEL=on         -> chèn Facebook Pixel (mặc định TẮT để lượt xem demo không làm bẩn dữ liệu quảng cáo)
//   HAYTOUR_FORM_ENDPOINT=.. -> URL Web App Google Apps Script nhận form (xem integrations/google-apps-script)
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

import { site, nav } from '../content/site.mjs';
import { home } from '../content/home.mjs';
import { tours as baseTours, moreTrips } from '../content/tours.mjs';
import { tourBrunei } from '../content/tour-brunei.mjs';
const allTours = [...baseTours, tourBrunei];
import { stories as draftStories } from '../content/stories.mjs';
import { sampleStories } from '../content/stories-mau.mjs';
// 2 bài mẫu từ web cũ đứng đầu; các bài viết tạm (bố cục) để sau.
const allStories = [...sampleStories, ...draftStories];
import { visas as visaList } from '../content/visa.mjs';
import { visaY } from '../content/visa-y.mjs';
const allVisas = [...visaList, visaY];
import { team } from '../content/team.mjs';
import { episodes as allEpisodes, nextEpisodes } from '../content/boc-tach.mjs';
import { duyet } from '../content/duyet.mjs';
import { continents as DX_CONT, countries as DX_COUNTRY, tourCountries, placeAliases, otherPlaces, continentWords } from '../content/diem-den.mjs';
import { rows, info, cardImg, demoPage, snapshotDate, SHEET_ID, SHEET_TAB, intro as tourIntro, rare as rareTours } from '../content/lich.mjs';
const land = JSON.parse(readFileSync(new URL('../art/land.json', import.meta.url), 'utf8'));

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const PROD = process.env.HAYTOUR_ENV === 'production';
// Production chỉ gồm trang có trong content/duyet.mjs; demo hiện tất cả.
const onlyOk = (list, group) => PROD ? list.filter(x => duyet[group].includes(x.slug)) : list;
const tours = onlyOk(allTours, 'tour');
const stories = onlyOk(allStories, 'story');
const visas = onlyOk(allVisas, 'visa');
const episodes = onlyOk(allEpisodes, 'bocTach');
const visaHref = c => { const v = visas.find(x => x.country === c); return v ? `/visa/${v.slug}/` : null; };
const PIXEL = process.env.HAYTOUR_PIXEL === 'on';
const FORM_ENDPOINT = process.env.HAYTOUR_FORM_ENDPOINT || '';
const BUILD = Date.now().toString(36);

// ---------- tiện ích ----------
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const attrs = o => Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== false).map(([k, v]) => (v === true ? ` ${k}` : ` ${k}="${esc(v)}"`)).join('');
const tam = (on = true) => (on && !PROD ? ' data-tam' : ''); // đánh dấu câu chữ tạm
const viDate = d => { const [y, m, dd] = d.split('-'); return `${dd}.${m}.${y}`; };

const media = join(root, 'public', 'media');
const dimCache = {};
function dims(name) {
  if (dimCache[name]) return dimCache[name];
  let w = 16, h = 9;
  if (name.startsWith('tam/')) {
    const svg = readFileSync(join(media, name + '.svg'), 'utf8');
    const m = svg.match(/viewBox="0 0 (\d+) (\d+)"/); if (m) { w = +m[1]; h = +m[2]; }
  } else {
    const f = join(media, `${name}-720.webp`);
    if (!existsSync(f)) throw new Error('Thiếu ảnh: ' + name);
    [w, h] = execFileSync('identify', ['-format', '%w %h', f]).toString().split(' ').map(Number);
  }
  return (dimCache[name] = { w, h });
}
/** Ảnh có srcset. name = tên ảnh trong public/media (không đuôi), hoặc 'tam/...' cho hình tạm. */
function img(name, { alt = '', cls = '', sizes = '100vw', eager = false, pos = '', extra = {} } = {}) {
  const { w, h } = dims(name);
  const isTam = name.startsWith('tam/');
  const common = { alt, class: [cls, isTam ? 'is-tam' : ''].filter(Boolean).join(' ') || undefined, width: w, height: h, loading: eager ? 'eager' : 'lazy', decoding: eager ? 'auto' : 'async', fetchpriority: eager ? 'high' : undefined, style: pos ? `object-position:${pos}` : undefined, ...extra };
  if (isTam) return `<img${attrs({ src: `/media/${name}.svg`, ...common, 'data-tam-media': PROD ? undefined : 'Hình tạm — cần ảnh/video thật' })}>`;
  const set = [720, 1280, 2000].filter(x => existsSync(join(media, `${name}-${x}.webp`))).map(x => `/media/${name}-${x}.webp ${x}w`).join(', ');
  return `<img${attrs({ src: `/media/${name}-1280.webp`.replace('-1280', existsSync(join(media, `${name}-1280.webp`)) ? '-1280' : '-720'), srcset: set, sizes, ...common })}>`;
}
const icon = {
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 8v4.5l3 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  cal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5 9 3l1.6 4.2-2 1.4a11 11 0 0 0 5.8 5.8l1.4-2L20 14l-.5 2.4A2.5 2.5 0 0 1 17 18.5 14.5 14.5 0 0 1 4.5 7a2.5 2.5 0 0 1 2.1-3.5Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  zalo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5c-5 0-9 3.4-9 7.6 0 2.4 1.3 4.5 3.3 5.9L5.6 20l3.6-1.7c.9.2 1.8.3 2.8.3 5 0 9-3.4 9-7.6S17 3.5 12 3.5Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 9.2h3.2L8 13h3.4M13 9v4M15 9.2v3.8h2" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  fb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.6 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.6-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H8v3h2.6V21" fill="currentColor"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m16 16 4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};
const logo = `<a class="logo" href="/" aria-label="Hay Tour, về trang chủ"><img class="logo__mark" src="/logo-160.png" alt="" width="40" height="40"><span class="logo__word">HAY TOUR</span></a>`;

// ---------- khung trang ----------
let MEGA;
function layout({ title, description = site.description, path = '/', body, ogImage = '/media/og-share.jpg', headerTone = 'light', contact = true, contactDest = '', jsonld = null, footer: withFooter = true, bodyClass = '', modules = [] }) {
  MEGA = MEGA || megaNav();
  const full = title ? `${title} · Hay Tour` : 'Hay Tour — Đi tour hay!';
  const pixel = PIXEL ? `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${site.pixelId}');fbq('track','PageView');</script><noscript><img height="1" width="1" style="display:none" alt="" src="https://www.facebook.com/tr?id=${site.pixelId}&ev=PageView&noscript=1"></noscript>` : `<!-- Facebook Pixel ${site.pixelId}: bật bằng HAYTOUR_PIXEL=on khi build bản chính thức -->`;
  return `<!doctype html>
<html lang="vi" data-theme="sang" data-tone="${headerTone}"${PROD ? '' : ' data-demo'}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
${PROD ? `<link rel="canonical" href="${site.domain}${path}">` : '<meta name="robots" content="noindex, nofollow">'}
<meta property="og:type" content="website">
<meta property="og:locale" content="vi_VN">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${ogImage.startsWith('http') ? ogImage : site.domain + ogImage}">
<meta property="og:url" content="${site.domain}${path}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#e9f0e4">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/fraunces-vietnamese-opsz-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/be-vietnam-pro-vietnamese-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<script>try{var t=localStorage.getItem('ht-theme')||localStorage.getItem('bx-theme');if(t==='toi')document.documentElement.removeAttribute('data-theme')}catch(e){}</script>
<link rel="stylesheet" href="/assets/fonts.css?v=${BUILD}">
<link rel="stylesheet" href="/assets/styles.css?v=${BUILD}">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ''}
${pixel}
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
<a class="skip" href="#noi-dung">Bỏ qua, tới nội dung</a>
<header class="hdr" data-hdr>
  <div class="hdr__in">
    ${logo}
    ${MEGA.desktop}
    <button class="hdr__theme" type="button" data-theme-toggle aria-pressed="false" aria-label="Chuyển sang giao diện sáng" title="Giao diện sáng / tối"><svg class="i-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg><svg class="i-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 14.6A7.8 7.8 0 0 1 9.4 4.5a7.8 7.8 0 1 0 10.1 10.1Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg></button>
    <a class="hdr__tel" href="tel:${site.hotlineTel}">${icon.phone}<span>${site.hotline}</span></a>
    <button class="hdr__menu" type="button" aria-expanded="false" aria-controls="menu" data-menu-btn><span></span><span></span><span class="sr">Mở menu</span></button>
  </div>
</header>
<div class="menu" id="menu" hidden data-menu>
  <nav aria-label="Menu điện thoại">${MEGA.mobile}</nav>
  <div class="menu__foot"><a href="tel:${site.hotlineTel}">${site.hotline}</a><a href="${site.zalo}" target="_blank" rel="noopener">Nhắn Zalo</a></div>
</div>
<main id="noi-dung">
${body}
${contact ? contactBlock(contactDest) : ''}
</main>
${withFooter ? footer() : ''}
<div class="bar" data-bar>
  <a class="bar__zalo" href="${site.zalo}" target="_blank" rel="noopener" data-track="zalo">${icon.zalo}<span>Nhắn Zalo</span></a>
  <a class="bar__call" href="tel:${site.hotlineTel}" data-track="call">${icon.phone}<span>Gọi ${site.hotline}</span></a>
</div>
${PROD ? '' : `<button class="demo-toggle" type="button" data-demo-toggle aria-pressed="true">Ghi chú demo: <b>Bật</b></button>`}
<script src="/assets/vendor/gsap.min.js" defer></script>
<script src="/assets/vendor/ScrollTrigger.min.js" defer></script>
<script src="/assets/vendor/lenis.min.js" defer></script>
<script>window.HAYTOUR={form:${JSON.stringify(FORM_ENDPOINT)},pixel:${PIXEL}};</script>
<script src="/assets/main.js?v=${BUILD}" defer></script>
${modules.map(m => `<script type="module" src="${m}?v=${BUILD}"></script>`).join('\n')}
</body>
</html>`;
}

function footer() {
  return `<footer class="ftr">
  <div class="wrap ftr__grid">
    <div class="ftr__brand">${logo}<p class="ftr__slogan">${site.slogan}</p></div>
    <div><h2 class="ftr__h">Liên hệ</h2><p><a href="tel:${site.hotlineTel}">${site.hotline}</a><br><a href="mailto:${site.email}">${site.email}</a><br>${site.address || `<span${tam()}>${site.addressNote}</span>`}</p></div>
    <div><h2 class="ftr__h">Khám phá</h2><p>${nav.slice(0, 4).map(n => `<a href="${n.href}">${n.label}</a>`).join('<br>')}</p></div>
    <div><h2 class="ftr__h">Theo dõi</h2><p>${site.facebook ? `<a href="${site.facebook}" target="_blank" rel="noopener">Facebook</a>` : `<span${tam()}>Facebook (chờ link fanpage)</span>`}<br><a href="${site.zalo}" target="_blank" rel="noopener">Zalo</a></p></div>
  </div>
  <div class="wrap ftr__legal"><span>© ${new Date().getFullYear()} ${site.company}</span><span>Ảnh trên trang: đoàn khách Hay Tour, trừ ảnh có ghi chú.</span></div>
</footer>`;
}

function contactBlock(dest = '') {
  const c = home.contact;
  const opts = [...tours.map(t => t.name), ...moreTrips.map(t => t.name), 'Visa', 'Chưa biết, cần tư vấn'];
  if (dest && !opts.includes(dest)) opts.unshift(dest);
  return `<section class="contact" id="lien-he" aria-labelledby="lien-he-h">
  <div class="contact__media">${img(c.img, { alt: 'Khách Hay Tour cầm chiếc dù xanh in chữ Đi tour hay', sizes: '(min-width: 900px) 45vw, 100vw', pos: '50% 40%' })}</div>
  <div class="contact__body">
    <h2 id="lien-he-h" class="h-section"${tam()}>${c.title}</h2>
    <p class="lede"${tam()}>${c.sub}</p>
    <div class="contact__quick">
      <a class="btn btn--solid" href="${site.zalo}" target="_blank" rel="noopener" data-track="zalo">${icon.zalo}Nhắn Zalo</a>
      <a class="btn btn--line" href="tel:${site.hotlineTel}" data-track="call">${icon.phone}Gọi ${site.hotline}</a>
    </div>
    <form class="form" data-form novalidate>
      <div class="form__row">
        <label class="field"><span>Họ tên</span><input name="name" autocomplete="name" required></label>
        <label class="field"><span>Số điện thoại</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" required pattern="[0-9 +().-]{8,}"></label>
      </div>
      <div class="form__row">
        <label class="field"><span>Muốn đi đâu</span><select name="destination">${opts.map(o => `<option${o === dest ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select></label>
        <label class="field"><span>Dự định tháng</span><select name="month"><option value="">Chưa chắc</option>${monthOptions()}</select></label>
      </div>
      <label class="field"><span>Lời nhắn (không bắt buộc)</span><textarea name="message" rows="3"></textarea></label>
      <label class="hp" aria-hidden="true">Đừng điền ô này<input name="website" tabindex="-1" autocomplete="off"></label>
      <label class="check"><input type="checkbox" name="consent" required><span>Tôi đồng ý để Hay Tour liên hệ tư vấn qua số điện thoại này.</span></label>
      <button class="btn btn--solid btn--wide" type="submit">Gửi cho Hay Tour ${icon.arrow}</button>
      <p class="form__status" role="status" aria-live="polite" data-form-status></p>
    </form>
  </div>
</section>`;
}
function monthOptions() {
  const now = new Date(); const out = [];
  for (let i = 1; i <= 12; i++) { const d = new Date(now.getFullYear(), now.getMonth() + i, 1); out.push(`<option value="${d.getMonth() + 1}/${d.getFullYear()}">Tháng ${d.getMonth() + 1}/${d.getFullYear()}</option>`); }
  return out.join('');
}

// ---------- khối dùng chung ----------
const heroLines = (lines, isTam = true) => `<h1 class="h-hero"${tam(isTam)}>${lines.map((l, i) => `<span class="line"><span class="line__in" style="--d:${i}">${esc(l)}</span></span>`).join('')}</h1>`;

// Thẻ tour: lấy cách bán tour của bản web trước (nhãn, thời gian, ngày khởi hành, giá, nút xem chương trình).
function tripCard(t) {
  const href = t.slug ? `/tour/${t.slug}/` : `#lien-he`;
  const pre = t.slug ? '' : ` data-prefill="${esc(t.name)}"`;
  const dep = t.slug ? (t.departures && t.departures.length ? t.departures.map(d => d.date).join(', ') : '') : (t.days.startsWith('Khởi hành') ? t.days.replace('Khởi hành ', '') : '');
  const time = t.slug ? t.days : '';
  const badge = t.difficult ? '<span class="tcard__badge tcard__badge--hot">Tour độc lạ</span>' : '';
  return `<article class="tcard" data-trip data-region="${esc(t.name)}" data-months="${(t.months || []).join(',')}">
    <a class="tcard__thumb" href="${href}"${pre} tabindex="-1" aria-hidden="true">${img(t.card || t.img, { alt: '', sizes: '(min-width: 900px) 33vw, 85vw' })}<span class="tcard__badge">${esc(t.region)}</span>${badge}</a>
    <div class="tcard__body">
      <h3 class="tcard__name"><a href="${href}"${pre}>${esc(t.name)}</a></h3>
      ${t.sub ? `<p class="tcard__intro"${tam()}>${esc(t.sub)}</p>` : ''}
      <ul class="tcard__facts">
        ${time ? `<li>${icon.clock}<span>${esc(time)}</span></li>` : ''}
        <li>${icon.cal}<span>Khởi hành: <b${dep ? '' : tam()}>${esc(dep || 'đang cập nhật')}</b></span></li>
      </ul>
      <div class="tcard__price">
        <div><small>Giá từ</small><b${t.price ? '' : tam()}>${esc(t.price || 'Liên hệ')}</b></div>
        <a class="btn btn--solid btn--sm" href="${href}"${pre}>${t.slug ? 'Xem chương trình' : 'Hỏi lịch đi'}</a>
      </div>
    </div>
  </article>`;
}

function storyCard(s, big = false, lead = big) {
  const t = s.sample ? '' : tam();
  return `<a class="story${big ? ' story--big' : ''}" href="/cau-chuyen/${s.slug}/">
    <div class="story__media">${img(big ? s.img : s.thumb, { alt: '', sizes: big ? '(min-width: 900px) 60vw, 100vw' : '(min-width: 900px) 30vw, 100vw' })}</div>
    <div class="story__txt"><span class="kicker">${esc(s.kind)}</span><h3 class="story__t"${t}>${esc(s.title)}</h3>${lead && s.lead ? `<p class="story__lead"${tam()}>${esc(s.lead)}</p>` : ''}<span class="story__meta">${viDate(s.date)} · ${s.read} phút đọc</span></div>
  </a>`;
}

// ---------- TRANG CHỦ ----------
// Chữ "Hay" viết tay kiểu logo
const brandLine = parts => parts.map(p => typeof p === 'string' ? esc(p) : `<span class="hay">${esc(p.hay)}</span>`).join('');

// Lịch khởi hành từ sheet (bản chụp; trình duyệt đọc lại sheet khi có cấu hình)
// ---------- thanh danh mục: mỗi mục một bảng con, rê chuột tới đâu mở tới đó ----------
// Nhóm điểm đến theo tên tour trong sheet "Hay Tour: Lịch tour trên web" (chỉ đọc).
const MEGA_GROUPS = [
  ['Đông Bắc Á', /Thượng Hải|Cáp Nhĩ Tân|Hokkaido|Nhật|Thành Đô|Giang Tây|Tây An|Vladivostok|Mông Cổ/],
  ['Đông Nam Á', /Myanmar|Brunei|Lào|Indonesia|Kota Kinabalu|Sabah|Bali/],
  ['Nam Á & Con đường Tơ Lụa', /Bangladesh|Ấn Độ|Sri ?Lanka|Srilanka|Maldives|Pakistan|Afghanistan|Trung Á|Bhutan/],
  ['Xa hơn nữa', /Pháp|Monaco|Tây Ban Nha|Madagascar|Iraq|Ai Cập|Nam Cực|Nam Mỹ|New Zealand|Bulgaria|Thụy Sĩ/],
];
function megaTours() {
  const seen = new Map();
  for (const [name, , , , , show, code] of rows) {
    if (show !== 'Có') continue;
    const local = tours.find(t => t.slug === (demoPage[name] || code) && !t.sampleLabel);
    const clean = name.replace(/ dịp (Tết|Noel)| Tết/, '').replace(/:.*$/, '').trim();
    const key = clean;
    if (!seen.has(key)) seen.set(key, { name: clean, href: local ? `/tour/${local.slug}/` : '/#sap-khoi-hanh', local: !!local });
  }
  const groups = MEGA_GROUPS.map(([label, re]) => ({ label, items: [] }));
  for (const t of seen.values()) {
    const g = MEGA_GROUPS.findIndex(([, re]) => re.test(t.name));
    groups[g < 0 ? 3 : g].items.push(t);
  }
  return groups;
}
const VISA_GROUPS = [
  ['Châu Á', ['Trung Quốc', 'Nhật Bản', 'Hàn Quốc']],
  ['Châu Âu', ['Pháp', 'Đức', 'Ý', 'Bồ Đào Nha', 'Thụy Điển', 'Phần Lan', 'Anh']],
  ['Châu Mỹ', ['Mỹ', 'Canada', 'Argentina', 'Brazil']],
  ['Châu Đại Dương & Châu Phi', ['Úc', 'New Zealand', 'Nam Phi']],
];
function megaNav() {
  const ups = upcoming(6);
  const link = (href, label, extra = '') => `<a href="${href}"${extra}>${esc(label)}</a>`;
  const demoOnly = PROD ? '' : `<p class="mega__note">Demo: chỉ tour có dấu • đã có trang mẫu, các tour khác tạm dẫn tới Lịch khởi hành.</p>`;
  const items = [
    { id: 'hanh-trinh', label: 'Hành trình', href: '/tour/', all: 'Xem tất cả hành trình', panel: `
      <div class="mega__cols mega__cols--5">${megaTours().map(g => `<div class="mega__col"><p class="mega__h">${g.label}</p>${g.items.map(t => link(t.href, t.name + (t.local && !PROD ? ' •' : ''))).join('')}</div>`).join('')}<div class="mega__col mega__col--rare"><p class="mega__h">Tour độc lạ</p>${rareList().map(t => link(t.href, t.name)).join('')}${link('/#tour-doc-la', 'Xem nhóm tour độc lạ →', ' class="mega__more"')}</div></div>
      <a class="mega__card" href="${tours.some(t => t.slug === 'pakistan-cung-duong-mua-xuan') ? '/tour/pakistan-cung-duong-mua-xuan/' : '/#sap-khoi-hanh'}">${img('canh-pakistan-hunza-thu', { alt: '', sizes: '320px' })}<span><small>Nổi bật mùa xuân</small>Pakistan, mùa hoa mơ nở dưới chân núi tuyết</span></a>
      ${demoOnly}` },
    { id: 'lich', label: 'Lịch khởi hành', href: '/#sap-khoi-hanh', all: 'Xem toàn bộ lịch', panel: `
      <div class="mega__list">${ups.map(u => `<a class="mega__dep" href="${u.href === '#lien-he' ? '/#sap-khoi-hanh' : u.href}"><b>${u.dates[0]}</b><span>${esc(u.name)}</span><em>${u.price ? 'từ ' + u.price : (u.status === 'Đã đủ đoàn' ? 'Đã đủ đoàn' : 'Liên hệ')}</em></a>`).join('')}</div>
      <div class="mega__side"><p class="mega__h">Xem theo</p>${link('/#sap-khoi-hanh', 'Tất cả lịch sắp khởi hành')}${link('/#sap-khoi-hanh', 'Tour dịp Tết 2027')}${link('/#sap-khoi-hanh', 'Tour mùa hoa xuân 2027')}<p class="mega__fine">Lịch đọc từ sheet, cập nhật ${viDate(snapshotDate)}.</p></div>` },
    { id: 'cau-chuyen', label: 'Câu chuyện', href: '/cau-chuyen/', all: 'Xem tất cả câu chuyện', panel: `
      <div class="mega__stories">${stories.slice(0, 4).map(s => `<a class="mega__story" href="/cau-chuyen/${s.slug}/">${img(s.thumb || s.img, { alt: '', sizes: '240px' })}<span>${esc(s.title)}</span></a>`).join('')}</div>
      <div class="mega__side"><p class="mega__h">Chuyên mục</p>${link('/cau-chuyen/', 'Nhật ký hành trình')}${link('/cau-chuyen/', 'Cẩm nang trước khi đi')}${link('/#danh-gia', 'Khách nói gì')}${link('/cau-chuyen/', 'Xem tất cả câu chuyện →')}</div>` },
    { id: 'visa', label: 'Visa', href: '/visa/', all: 'Xem tất cả visa', panel: `
      <div class="mega__cols mega__cols--4">${VISA_GROUPS.map(([g, cs]) => `<div class="mega__col"><p class="mega__h">${g}</p>${cs.map(c => visaHref(c) ? link(visaHref(c), c + (PROD ? '' : ' •')) : link('/#lien-he', c)).join('')}</div>`).join('')}</div>
      <div class="mega__side"><p class="mega__h">Cần visa gấp?</p><p class="mega__fine">Chụp hộ chiếu gửi qua Zalo, nhân viên soát hồ sơ giúp.</p>${link(site.zalo, 'Nhắn Zalo cho phòng visa →', ' target="_blank" rel="noopener"')}</div>
      ${PROD ? '' : '<p class="mega__note">Demo: Visa Trung Quốc và Ý có trang mẫu; danh sách nước lấy theo web cũ của chị.</p>'}` },
    { id: 've', label: 'Về Hay Tour', href: '/doi-ngu/', all: 'Đội ngũ HAY TOUR', panel: `
      <div class="mega__cols mega__cols--3">
        <div class="mega__col"><p class="mega__h">Chúng tôi</p>${link('/ve-chung-toi/#thu-ngo', 'Thư ngỏ của CEO')}${link('/#ho-tro', 'Hay Tour lo cho quý khách những gì')}${link('/#dong-hanh', 'Những người đồng hành')}${link('/doi-ngu/', 'Đội ngũ Hay Tour')}${link('/#ban-do', 'Hay Tour đã đưa khách tới đâu')}</div>
        <div class="mega__col"><p class="mega__h">Khách nói</p>${link('/#danh-gia', 'Đánh giá trên Google Maps')}${link('/#doan-da-di', 'Những đoàn đã đi')}${link(site.facebook, 'Facebook Hay Tour', ' target="_blank" rel="noopener"')}</div>
        <div class="mega__col"><p class="mega__h">Liên hệ</p><a href="tel:${site.hotlineTel}">Hotline ${site.hotline}</a>${link(site.zalo, 'Nhắn Zalo', ' target="_blank" rel="noopener"')}<span class="mega__fine"${site.address ? '' : tam()}>${esc(site.address || site.addressNote)}</span></div>
      </div>` },
  ];
  const desktop = `<nav class="hdr__nav mega" aria-label="Chính" data-mega>
      ${items.map(it => `<div class="mega__item" data-mega-item>
        <a class="mega__top" href="${it.href}" aria-expanded="false" aria-controls="mega-${it.id}">${it.label}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></a>
        <div class="mega__panel" id="mega-${it.id}"><div class="mega__in">${it.panel}</div></div>
      </div>`).join('')}
      <a class="mega__top mega__plain mega__sure" href="/#chac-chan"><i aria-hidden="true"></i>Chắc chắn khởi hành</a>
      <a class="mega__top mega__plain" href="#lien-he">Liên hệ</a>
    </nav>`;
  const mobile = items.map((it, i) => `<details class="mmenu" style="--i:${i}"><summary>${it.label}</summary><div class="mmenu__in"><a class="mmenu__all" href="${it.href}">${it.all} →</a>${it.panel}</div></details>`).join('') + `<a class="mmenu__sure" href="/#chac-chan" style="--i:${items.length}">Tour chắc chắn khởi hành</a><a href="#lien-he" style="--i:${items.length + 1}">Liên hệ</a>`;
  return { desktop, mobile };
}

function upcoming(max) {
  const today = new Date(snapshotDate);
  const parse = d => { const [dd, mm, yy] = d.split('/'); return new Date(`${yy}-${mm}-${dd}`); };
  const seen = new Map();
  for (const r of rows) {
    const [name, from, to, price, status, show, code] = r;
    if (show !== 'Có' || !from || parse(from) < today) continue;
    const key = code || name;
    if (!seen.has(key)) seen.set(key, { name, code, dates: [], prices: [], status, from });
    const e = seen.get(key); e.dates.push(from.slice(0, 5)); if (price) e.prices.push(+price.replace(/\./g, ''));
  }
  return [...seen.values()].slice(0, max).map(e => {
    const local = tours.find(t => t.slug === (demoPage[e.name] || e.code) && !t.sampleLabel);
    const imgName = cardImg[e.code] || cardImg[e.name] || null;
    const min = e.prices.length ? Math.min(...e.prices) : 0;
    return { ...e, info: info[e.code] || ['', ''], href: local ? `/tour/${local.slug}/` : '#lien-he', local, img: imgName, price: min ? min.toLocaleString('vi-VN') + 'đ' : '', countries: tourCountries[e.code] || tourCountries[e.name] || [] };
  });
}

function landPath(W, H) {
  const x = lon => ((lon + 180) / 360 * W).toFixed(1), y = lat => ((84 - lat) / (84 + 68) * H).toFixed(1);
  return land.rings.filter(r => r.some(([, la]) => la > -68)).map(r => 'M' + r.map(([lo, la]) => `${x(lo)},${y(Math.max(la, -68))}`).join('L') + 'Z').join('');
}

// ---------- KHỐI "CÙNG HAY TOUR ĐẾN VỚI…" (18/12): tab châu lục, nước có cờ + số tour, bản đồ ghim đánh số ----------
function explorer() {
  const W = 1000, H = 500;
  const px = (la, lo) => [(lo + 180) / 360 * W, (84 - la) / 152 * H];
  const deps = upcoming(999);
  const byCountry = {};
  for (const d of deps) for (const c of d.countries) (byCountry[c] ||= new Set()).add(d.code || d.name);
  const panels = DX_CONT.map(ct => {
    const names = Object.keys(DX_COUNTRY).filter(n => DX_COUNTRY[n][3] === ct.id);
    const withTours = names.filter(n => byCountry[n]).sort((a, b2) => byCountry[b2].size - byCountry[a].size || a.localeCompare(b2, 'vi'));
    const also = names.filter(n => !byCountry[n]);
    const tourSet = new Set(withTours.flatMap(n => [...byCountry[n]]));
    const pts = withTours.map(n => px(DX_COUNTRY[n][1], DX_COUNTRY[n][2]));
    let [x0, y0, x1, y1] = [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))];
    let w = Math.max(x1 - x0, 120), h = Math.max(y1 - y0, 90);
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; w *= 1.5; h *= 1.5;
    if (w / h > 1.25) h = w / 1.25; else w = h * 1.25; // khung 5:4
    const vb = [cx - w / 2, cy - h / 2, w, h].map(v => v.toFixed(1)).join(' ');
    const r = w / 34;
    const flag = n => DX_COUNTRY[n][0] ? `<img class="dx-flag" src="/media/flags/${DX_COUNTRY[n][0]}.svg" alt="" width="40" height="40" loading="lazy">` : `<span class="dx-flag dx-flag--pin" aria-hidden="true"></span>`;
    const link = (n, inner, cls) => `<a class="${cls}" href="#sap-khoi-hanh" data-map-place="${esc(n)}" data-map-countries="${esc(JSON.stringify([n]))}">${inner}</a>`;
    return { ct, count: tourSet.size, html: `<div class="dx-panel" role="tabpanel" id="dx-p-${ct.id}" aria-labelledby="dx-t-${ct.id}"${ct.id === 'a' ? '' : ' hidden'}>
      <div class="dx-left">
        <h3 class="dx-h3">Tour <em>${esc(ct.name)}</em></h3>
        <p class="dx-sum">Hay Tour có <b>${tourSet.size} tour</b> đến <b>${withTours.length} điểm đến</b> tại ${esc(ct.name)}:</p>
        <ul class="dx-list">${withTours.map(n => `<li>${link(n, `${flag(n)}<span class="dx-name">${esc(n)}<small>${byCountry[n].size} tour</small></span><span class="dx-chev" aria-hidden="true"></span>`, 'dx-c')}</li>`).join('')}</ul>
        ${also.length ? `<p class="dx-also">Từng đưa khách tới: ${also.map(esc).join(', ')}. <a href="#lien-he" data-prefill="">Hỏi lịch</a></p>` : ''}
      </div>
      <div class="dx-map"><svg viewBox="${vb}" role="img" aria-label="Bản đồ ${esc(ct.name)}, ghim ghi số tour mỗi nước"><use href="#dx-land" class="dx-land"/>
        ${withTours.map(n => { const [x, y] = px(DX_COUNTRY[n][1], DX_COUNTRY[n][2]); return link(n, `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path class="dx-pin" d="M0 0 C ${(-r * .9).toFixed(2)} ${(-r * 1.4).toFixed(2)} ${(-r * 1.35).toFixed(2)} ${(-r * 2.05).toFixed(2)} 0 ${(-r * 2.75).toFixed(2)} C ${(r * 1.35).toFixed(2)} ${(-r * 2.05).toFixed(2)} ${(r * .9).toFixed(2)} ${(-r * 1.4).toFixed(2)} 0 0 Z"/><text class="dx-num" y="${(-r * 1.6).toFixed(2)}" font-size="${(r * 1.05).toFixed(2)}" text-anchor="middle" dominant-baseline="middle">${byCountry[n].size}</text><title>${esc(n)}: ${byCountry[n].size} tour</title></g>`, 'dx-pin-a'); }).join('')}
      </svg></div>
    </div>` };
  });
  return `<section class="dx" id="ban-do" aria-labelledby="dx-h">
  <svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><path id="dx-land" d="${landPath(W, H)}"/></defs></svg>
  <div class="wrap">
    <p class="dx-eyebrow">Khám phá điểm đến</p>
    <h2 class="h-section" id="dx-h">Cùng HAY TOUR đến với…</h2>
    <p class="dx-lede">Chọn châu lục, rồi bấm vào tên nước hoặc ghim trên bản đồ để xem các tour.</p>
    <div class="dx-box" data-dx>
      <div class="dx-tabs" role="tablist" aria-label="Châu lục">${panels.map(p => `<button type="button" role="tab" id="dx-t-${p.ct.id}" aria-controls="dx-p-${p.ct.id}" aria-selected="${p.ct.id === 'a'}" tabindex="${p.ct.id === 'a' ? 0 : -1}"><b>${esc(p.ct.name)}</b><small>${p.count} tour</small></button>`).join('')}</div>
      ${panels.map(p => p.html).join('\n      ')}
    </div>
    ${PROD ? '' : `<p class="slot-note slot-note--inline" data-slot>Số tour đếm từ lịch sắp khởi hành (sheet "Lịch tour" chụp ${snapshotDate}, chỉ đọc), nên bấm vào nước nào thì danh sách lọc đúng số đó. Bản xem của Dot đếm cả chương trình tham khảo nên số lớn hơn (35 tour Châu Á). "Từng đưa khách tới" giữ lại các nước của bản đồ cũ. Cờ: flag-icons (MIT).</p>`}
  </div>
</section>`;
}


// ---------- Ô TÌM KIẾM DÀI Ở MÀN ĐẦU (21/12) ----------
function quickSearch() {
  const deps = upcoming(999);
  const names = [...new Set([...deps.flatMap(d => d.countries), ...Object.keys(otherPlaces)])].sort((a, b) => a.localeCompare(b, 'vi'));
  return `<form class="qs" action="/#sap-khoi-hanh" data-qs role="search" aria-label="Tìm tour">
        <label class="qs__in">${icon.search}<span class="sr">Quý khách muốn đi đâu</span><input name="q" type="search" list="qs-goi-y" autocomplete="off" enterkeyhint="search" placeholder="Quý khách muốn đi đâu?"></label>
        <label class="qs__m"><span class="sr">Tháng đi</span><select name="thang"><option value="">Tháng nào cũng được</option>${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">Tháng ${i + 1}</option>`).join('')}</select></label>
        <button class="qs__go" type="submit">${icon.search}<span>Tìm tour</span></button>
        <datalist id="qs-goi-y">${names.map(n => `<option value="${esc(n)}"></option>`).join('')}</datalist>
      </form>`;
}
function contactRow(cls) {
  return `<div class="${cls}" aria-label="Liên hệ Hay Tour">
        <a class="${cls}__a ${cls}__a--fb" href="${site.facebook}" target="_blank" rel="noopener" data-track="facebook">${icon.fb}<span>Facebook</span></a>
        <a class="${cls}__a ${cls}__a--zalo" href="${site.zalo}" target="_blank" rel="noopener" data-track="zalo">${icon.zalo}<span>Zalo</span></a>
        <a class="${cls}__a ${cls}__a--tel" href="tel:${site.hotlineTel}" data-track="call">${icon.phone}<span><span class="qs-contact__w">Gọi </span>${site.hotline}</span></a>
      </div>`;
}
function rareList() {
  return upcoming(999).filter(d => rareTours.includes(d.code)).map(d => ({
    name: d.name.replace(/:.*$/, '').trim(), href: d.local ? `/tour/${d.local.slug}/` : '/#tour-doc-la',
    where: d.info[0] || d.countries.join(', '), days: d.info[1] || '', date: d.dates[0] || '', price: d.price,
  }));
}
function searchData() {
  const places = {};
  for (const [n, [, la, lo, ct]] of Object.entries(DX_COUNTRY)) places[n] = [la, lo, ct, ...(placeAliases[n] || [])];
  for (const [n, [la, lo, ct, ...al]] of Object.entries(otherPlaces)) places[n] = places[n] ? [...places[n], ...al] : [la, lo, ct, ...al];
  return { places, cont: continentWords, contName: Object.fromEntries(DX_CONT.map(c => [c.id, c.name])) };
}
/** Cụm *...* trong câu chữ thành chữ nhấn. */
const accent = s => esc(s).replace(/\*([^*]+)\*/g, '<span class="lt__accent">$1</span>');

function pageHome() {
  const h = home.hero, L = home.letter, M = home.map;
  const frames = h.frames.map(f => { const t = tours.find(t => t.slug === f.tour); return { ...f, t, href: f.href || (t ? `/tour/${t.slug}/` : '/#sap-khoi-hanh'), cta: f.cta || 'Xem hành trình', label: f.name || (t ? t.name : f.tour) }; });
  const tabs = [...new Map(frames.map(f => [f.tour, f])).values()];
  const deps = upcoming(99).map(d => ({ ...d, sure: d.status === 'Đã đủ đoàn' || d.status === 'Đang nhận khách', hot: /hokkaido-tet|nam-cuc/.test(d.code || '') || /Pakistan|Giang Tây|Tây An/.test(d.name) }));
  const dests = [...new Set(deps.map(d => d.local ? (d.local.country || d.local.name) : d.info[0]).filter(Boolean))];
  const W = 1000, H = 500;
  const px = (la, lo) => [((lo + 180) / 360 * W).toFixed(1), ((84 - la) / 152 * H).toFixed(1)];
  const body = `
<div class="opening" data-opening>
<section class="hero hero--home hero--show" data-hero data-show style="--per:${h.perImage}ms" aria-roledescription="trình chiếu" aria-label="Hành trình nổi bật">
  <div class="hero__media show__media" data-hero-media>
    ${frames.map((f, i) => `<figure class="show__img show__img--${f.zoom}${i === 0 ? ' is-on' : ''}" data-f="${i}" data-tour="${f.tour}" data-href="${f.href}" data-cta="${esc(f.cta)}"${f.unsure && !PROD ? ` data-unsure="${esc(f.unsure)}"` : ''}>${img(f.img, { alt: f.alt, eager: i === 0, pos: f.pos })}${f.video ? `<video class="show__vid" muted playsinline loop preload="none" aria-hidden="true" data-desk="${f.video.desk}" data-mob="${f.video.mob}"></video>` : ''}</figure>`).join('\n    ')}
    <span class="hero__veil" aria-hidden="true"></span>
  </div>
  <div class="show__copies">
    <h1 class="show__brand">${h.brand.map(brandLine).join('')}</h1>
    <div class="show__stack">
    ${frames.map((f, i) => `<div class="show__copy${i === 0 ? ' is-on' : ''}" data-copy="${i}"${i ? ' aria-hidden="true"' : ''}>
      <p class="h-hero show__tag"${f.fixed ? '' : tam()}>${f.tag.map((l, k) => `<span class="line"><span class="line__in" style="--d:${k}">${esc(l)}</span></span>`).join('')}</p>
    </div>`).join('\n    ')}
    </div>
    <div class="hero__cta hero__cta--qs">
      ${quickSearch()}
      ${contactRow('qs-contact')}
    </div>
  </div>
  <div class="show__tabs" role="tablist" aria-label="Chọn hành trình">
    ${tabs.map((f, i) => `<button class="show__tab" type="button" role="tab" data-tab="${f.tour}" aria-selected="${i === 0}"><span class="show__name">${esc(f.label)}</span><i class="show__bar" aria-hidden="true"></i></button>`).join('')}
    <button class="show__pause" type="button" data-show-pause aria-label="Dừng ảnh chạy" aria-pressed="false">${icon.pause}</button>
  </div>
  <span class="hero__dim" aria-hidden="true"></span>
</section>

</div>

<section class="env" id="thu-ngo" aria-labelledby="env-h">
  <a class="env__link" href="/ve-chung-toi/#thu-ngo" aria-label="Đọc thư ngỏ đầy đủ của anh Trần Văn Trường, trang Về chúng tôi">
    <div class="env__stage" data-env>
      <span class="env__back" aria-hidden="true"></span>
      <span class="env__flap" aria-hidden="true"></span>
      <div class="env__paper">
        <p class="env__eye" id="env-h">${L.eyebrow}</p>
        <p class="env__hello">${esc(L.hello)}</p>
        <p class="env__p">${accent(L.paras[0])}</p>
        <p class="env__p env__p--ghost" aria-hidden="true">${esc(L.paras[1].replace(/\*/g, ''))}</p>
      </div>
      <div class="env__front" aria-hidden="true">
        <svg class="env__folds" viewBox="0 0 100 100" preserveAspectRatio="none"><polygon class="env__fl" points="0,0 50,56 0,100"/><polygon class="env__fl env__fl--r" points="100,0 50,56 100,100"/><polygon class="env__fb" points="0,100 50,48 100,100"/></svg>
        <span class="env__to">Gửi quý khách</span>
        <span class="env__from">Từ: Trần Văn Trường · HAY TOUR</span>
        <span class="env__stamp">${img('canh-pakistan-hunza-thu', { alt: '', sizes: '120px' })}<img class="env__stamp-logo" src="/logo-160.png" alt="" width="34" height="34"><i>HAY TOUR</i></span>
        <span class="env__post">TP.HCM</span>
      </div>
    </div>
    <span class="env__cta">Đọc thư đầy đủ <i aria-hidden="true">→</i></span>
  </a>
</section>

<section class="deps" id="sap-khoi-hanh" aria-labelledby="deps-h" data-deps data-sheet="${SHEET_ID}" data-sheet-tab="${esc(SHEET_TAB)}">
  <span class="deps__anchor" id="chac-chan" aria-hidden="true"></span><span class="deps__anchor" id="tour-doc-la" aria-hidden="true"></span>
  <div class="wrap deps__head">
    <h2 class="h-section" id="deps-h">${home.departures.title}</h2>
    <div class="deps__tabs" role="tablist" aria-label="Lọc tour">${[["sure","Chắc chắn khởi hành"],["rare","Tour độc lạ"],["hot","Tour nổi bật"],["all","Tất cả lịch"]].map(([k, l], i) => `<button type="button" role="tab" class="deps__tab" data-deps-tab="${k}" aria-selected="${i === 0}">${l}</button>`).join('')}</div>
  </div>
  <p class="wrap slot-note slot-note--inline" data-slot>Đọc từ sheet "Hay Tour: Lịch tour trên web" (chỉ đọc), bản chụp ${viDate(snapshotDate)}. Tour chưa có ảnh đoàn: hình tạm. "Chắc chắn khởi hành" đang hiểu là trạng thái "Đã đủ đoàn" hoặc "Đang nhận khách": chị xác nhận giúp.</p>
  <p class="wrap deps__filter" data-filter-note hidden></p>
  <div class="wrap tgrid" data-trips>
    ${deps.map((d, i) => { const soon = (() => { const [dd, mm] = d.dates[0].split('/'); const y = +mm < 12 ? 2027 : 2026; return (new Date(`${y}-${mm}-${dd}`) - new Date(snapshotDate)) / 864e5 <= 60; })();
      const badge = d.status === 'Đã đủ đoàn' ? '<span class="tc__hot tc__hot--full">Đã đủ đoàn</span>' : soon ? '<span class="tc__hot">Sắp khởi hành</span>' : rareTours.includes(d.code) ? '<span class="tc__hot tc__hot--rare">Tour độc lạ</span>' : '';
      const line = d.local && d.local.titleLines ? d.local.titleLines.join(' ') : (tourIntro[d.code] || (d.local && d.local.sub) || '');
      return `<article class="tc" data-trip data-countries="${esc(d.countries.join('|'))}" data-sure="${d.sure ? 1 : 0}" data-hot="${d.hot ? 1 : 0}" data-rare="${rareTours.includes(d.code) ? 1 : 0}" data-region="${esc(d.local ? (d.local.country || d.local.name) : d.info[0])}" data-months="${[...new Set(d.dates.map(x => +x.slice(3, 5)))].join(',')}"${i >= 9 ? ' data-more' : ''}>
      <a class="tc__thumb" href="${d.href}" tabindex="-1" aria-hidden="true"${d.local ? '' : ` data-prefill="${esc(d.name)}"`}>${d.img ? img(d.img, { alt: '', sizes: '(min-width: 900px) 30vw, 90vw' }) : img('tam/anh-doan-ngang', { alt: '' })}
        ${d.info[0] ? `<span class="tc__badge">${esc(d.info[0])}</span>` : ''}${badge}
        ${d.img && d.img.startsWith('web-canh') && !PROD ? '<span class="dcard__src">Ảnh cảnh từ web hiện tại, không phải ảnh đoàn</span>' : ''}</a>
      <div class="tc__body">
        <h3 class="tc__t"><a href="${d.href}"${d.local ? '' : ` data-prefill="${esc(d.name)}"`}>${esc(d.name)}</a></h3>
        ${line ? `<p class="tc__intro"${d.local ? tam() : ''}>${esc(line)}</p>` : ''}
        <ul class="tc__facts">
          ${d.info[1] ? `<li>${icon.clock}<span>${esc(d.info[1])}</span></li>` : ''}
          <li>${icon.cal}<span>Khởi hành: <b>${esc(d.dates.slice(0, 2).join(' · ') + (d.dates.length > 2 ? ` và ${d.dates.length - 2} đợt khác` : ''))}</b></span></li>
        </ul>
        <div class="tc__row"><p class="tc__price"><small>Giá từ</small>${esc(d.price || 'Liên hệ')}</p><a class="btn tc__btn" href="${d.href}"${d.local ? '' : ` data-prefill="${esc(d.name)}"`}>Xem chương trình</a></div>
      </div>
    </article>`; }).join('')}
  </div>
  <div class="wrap tgrid__more"><button type="button" class="btn btn--ghost" data-more-btn hidden>Xem thêm tour</button></div>
  <p class="wrap trips__empty" data-trips-empty hidden>Nhóm này đang chưa có chuyến. <a href="#sap-khoi-hanh" data-show-all>Xem tất cả lịch</a> hoặc <a href="#lien-he">nhờ Hay Tour thiết kế riêng</a>.</p>
  <script type="application/json" id="qs-data">${JSON.stringify(searchData())}</script>
</section>

${explorer()}

<section class="strip" id="doan-da-di" aria-labelledby="strip-h">
  <div class="wrap strip__head"><h2 class="h-section" id="strip-h"${tam()}>${home.strip.title}</h2></div>
  <p class="wrap slot-note slot-note--inline" data-slot>Ảnh tạm lấy từ Facebook/web hiện tại (900px). Chưa rõ số thứ tự ảnh 1, 2, 10, 11, 38, 39 chị muốn bỏ là theo bộ ảnh nào: cần chị chỉ lại.</p>
  <div class="marquee" data-marquee>
    <div class="marquee__track">${[0, 1].map(copy => home.strip.imgs.map(m => `<figure class="marquee__item${m.slot ? ' marquee__item--slot' : ''}"${copy ? ' aria-hidden="true"' : ''}>${m.slot ? `<div class="slot"${tam()}><b>${esc(m.slot)}</b><span>${esc(m.file)}</span></div>` : img(m.n, { alt: copy ? '' : `Đoàn Hay Tour ở ${m.cap}`, sizes: '30vw' })}${m.cap ? `<figcaption class="cap">${esc(m.cap)}</figcaption>` : ''}</figure>`).join('')).join('')}</div>
  </div>
</section>

<section class="reels" aria-labelledby="reels-h">
  <div class="wrap reels__head">
    <div><h2 class="h-section" id="reels-h"${tam()}>${home.reels.title}</h2></div>
    <div class="rail-nav"><button type="button" class="rail-btn" data-rail-prev aria-label="Lùi">${icon.left}</button><button type="button" class="rail-btn" data-rail-next aria-label="Tiếp">${icon.right}</button></div>
  </div>
  <p class="wrap slot-note slot-note--inline" data-slot>Chưa có clip dọc: bìa là ảnh đoàn. Khi có video, clip tự chạy không tiếng, không nút dừng.</p>
  <div class="reels__rail" data-rail tabindex="0" aria-label="Thước phim các chuyến đi, cuộn ngang">
    ${home.reels.items.map(v => `<article class="reel" data-reel>
      <div class="reel__media">${v.video ? `<video muted loop playsinline autoplay preload="none" data-reel-video><source src="${v.video}" type="video/mp4"></video>` : img(v.poster, { alt: `Đoàn Hay Tour, chuyến ${v.name} (chờ video)`, sizes: '(min-width: 900px) 22vw, 70vw' })}</div>
      <h3 class="reel__t">${esc(v.name)}</h3><p class="reel__d">${esc(v.date)}</p>
    </article>`).join('')}
  </div>
</section>

<section class="reviews" id="danh-gia" aria-labelledby="reviews-h">
  <div class="wrap">
    <div class="reviews__head">
      <h2 class="h-section" id="reviews-h"${tam()}>${home.reviews.title}</h2>
      <p class="reviews__score"><span class="reviews__g" aria-hidden="true">G</span><b${tam()}>[điểm]</b><span class="reviews__stars" aria-hidden="true">★★★★★</span><span${tam()}>[số] đánh giá trên Google Maps</span></p>
    </div>
    <div class="reviews__grid">
      ${Array.from({ length: home.reviews.count }, () => `<article class="review">
        <p class="review__stars" aria-hidden="true">★★★★★</p>
        <p class="review__text"${tam()}>[nội dung đánh giá]</p>
        <p class="review__who"${tam()}>[tên khách] · [tour] · [thời gian]</p>
      </article>`).join('')}
    </div>
    <p class="slot-note slot-note--inline" data-slot>Chưa lấy được đánh giá Google Maps: cần chị chép đánh giá thật (hoặc nối Google Places API) và gửi đường dẫn Google Maps của Hay Tour. Không tự viết đánh giá.</p>
  </div>
</section>

<section class="press" id="truyen-thong" aria-labelledby="press-h">
  <div class="wrap">
    <div class="press__head"><p class="eyebrow">Truyền thông</p><h2 class="h-section" id="press-h"${tam()}>Hay Tour trên truyền thông.</h2></div>
    <div class="press__grid">
      <div class="press__vids">${home.press.map((v, i) => `<article class="press__card press__card--lead">
        <div class="press__media" data-yt="${esc(v.yt)}"><span class="press__logo">${esc(v.src)}</span>${v.cover ? img(v.cover, { alt: '', sizes: i === 0 ? '(min-width: 900px) 40vw, 90vw' : '(min-width: 900px) 25vw, 90vw' }) : ''}<button type="button" class="press__playbtn" data-yt-play aria-label="Xem phóng sự ${esc(v.src)}"><span class="press__play" aria-hidden="true"></span></button></div>
        <p class="press__src"${v.date ? '' : tam()}>${esc(v.src)}${v.program ? ' · ' + esc(v.program) : ''} · ${esc(v.date || '[ngày phát sóng]')}</p>
        <h3 class="press__t"${v.title ? '' : tam()}><a href="${esc(v.url)}" target="_blank" rel="noopener">${esc(v.title || 'Phóng sự về Hay Tour')} <small>(mở trên YouTube ↗)</small></a></h3>
      </article>`).join('')}</div>
      <div class="press__list">
        <p class="press__lh">Bài viết, ảnh của anh Trần Trường trên báo</p>
        <ul>${home.articlesPress.map(x => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener"><span class="press__src">${esc(x.src)} · ${esc(x.date)}</span><b>${esc(x.title)}</b>${x.note ? `<small>${esc(x.note)}</small>` : ''}</a></li>`).join('')}</ul>
      </div>
    </div>
    ${PROD ? '' : '<p class="slot-note slot-note--inline" data-slot>2 video chị gửi 21/12. Tiêu đề và kênh (HTV Chuyên đề) đọc từ YouTube, tên chương trình đọc trên ảnh bìa. Ngày phát sóng chưa đọc được: chị bổ sung giúp, em không tự điền. 6 bài 1thegioi.vn: đã mở từng bài, đều ký tên/ảnh Trần Trường; bài Ocean Albatros ghi rõ \"Giám đốc Hay Tour\". Chỉ để chữ và link tới bài gốc, không lấy ảnh của báo. Bài VnEconomy về Pakistan (2023) không nhắc Hay Tour nên chưa đưa vào.</p>'}
  </div>
</section>

<section class="arts" id="bai-viet" aria-labelledby="arts-h">
  <div class="wrap">
    <div class="arts__head"><h2 class="h-section" id="arts-h"${tam()}>${home.articles.title}</h2><a class="link-more" href="/cau-chuyen/">Xem tất cả ${icon.arrow}</a></div>
    <div class="arts__grid">
      ${stories.slice(0, 4).map((st, i) => `<a class="art-card${i === 0 ? ' art-card--lead' : ''}" href="/cau-chuyen/${st.slug}/">
        <div class="art-card__img">${img(i === 0 ? st.img : (st.thumb || st.img), { alt: '', sizes: i === 0 ? '(min-width: 900px) 50vw, 90vw' : '(min-width: 900px) 25vw, 90vw' })}</div>
        <p class="art-card__kind">${esc(st.kind)} · ${st.read} phút đọc</p>
        <h3 class="art-card__t">${esc(st.title)}</h3>
      </a>`).join('')}
    </div>
  </div>
</section>

<section class="care" id="ho-tro" aria-labelledby="care-h">
  <div class="wrap">
    <h2 class="h-section" id="care-h"${tam()}>${home.support.title}</h2>
    <div class="care__grid">
      ${home.support.items.map((c, i) => `<article class="care__item">
        <div class="care__img">${img(c.img, { alt: '', sizes: '(min-width: 900px) 25vw, 80vw' })}</div>
        <p class="care__n">0${i + 1}</p><h3 class="care__t"${tam()}>${esc(c.t)}</h3><p class="care__d"${tam()}>${esc(c.d)}</p>
      </article>`).join('')}
    </div>
  </div>
</section>

<section class="crew-home" id="dong-hanh" aria-labelledby="crew-home-h">
  <div class="wrap">
    <div class="arts__head"><h2 class="h-section" id="crew-home-h"${tam()}>${home.companions.title}</h2><a class="link-more" href="/doi-ngu/">Gặp đội ngũ ${icon.arrow}</a></div>
    <div class="crew-home__row">
      ${team.members.map(m => `<figure class="crew-home__p">${img(m.img, { alt: '', sizes: '200px' })}<figcaption><b${m.name.startsWith('[') ? tam() : ''}>${esc(m.name)}</b><span>${esc(m.role)}</span></figcaption></figure>`).join('')}
    </div>
    <p class="slot-note slot-note--inline" data-slot>Chờ tên, chức danh và ảnh chân dung thật của đội ngũ.</p>
  </div>
</section>`;
  return layout({ title: '', path: '/', body, headerTone: 'light', jsonld: { '@context': 'https://schema.org', '@type': 'TravelAgency', name: site.name, url: site.domain, telephone: site.hotlineTel, email: site.email } });
}

// ---------- TRANG TOUR ----------
function pageTour(t) {
  if (t.layout === 'b') return pageTourB(t);
  const body = `
<section class="hero hero--tour" data-hero aria-label="${esc(t.name)}">
  <div class="hero__media" data-hero-media>${img(t.hero, { alt: t.hero.startsWith('tam/') ? 'Chỗ đặt ảnh/video nền thật' : `Đoàn khách Hay Tour, hành trình ${t.name}`, eager: true, pos: '50% 45%' })}<span class="hero__veil" aria-hidden="true"></span></div>
  <div class="hero__copy hero__copy--left">
    <p class="eyebrow">${esc(t.region)} · ${esc(t.days)}</p>
    ${t.sampleLabel ? `<p class="badge-mau badge-mau--hero">${esc(t.sampleLabel)}</p>` : ''}
    ${heroLines(t.titleLines)}
    <p class="hero__sub"${tam()}>${esc(t.sub)}</p>
  </div>
  <dl class="facts">
    <div><dt>Thời gian</dt><dd>${esc(t.days)}</dd></div>
    <div><dt>Khởi hành</dt><dd>${esc(t.from)}</dd></div>
    <div><dt>Hành trình</dt><dd>${esc(t.route)}</dd></div>
    <div><dt>Giá</dt><dd>${t.sampleLabel && t.price ? `${esc(t.price)} (giá mẫu, không áp dụng)` : t.price ? `từ ${esc(t.price)}` : 'Liên hệ'}</dd></div>
  </dl>
</section>

${t.difficult && t.worries ? `<section class="worries" data-worries aria-labelledby="worries-h">
  <div class="worries__stage">
    <p class="eyebrow" id="worries-h">Trước khi đi, ai cũng có một nỗi lo</p>
    ${t.worries.map((w, i) => `<div class="worry" data-worry style="--i:${i}"><h2 class="worry__q"${tam()}>${esc(w.q)}</h2><p class="worry__a"${tam()}>${esc(w.a)}</p></div>`).join('')}
  </div>
</section>` : ''}

<section class="highlights" aria-labelledby="hl-h">
  <div class="wrap"><h2 class="h-section" id="hl-h">Những điểm dừng đáng nhớ</h2></div>
  <div class="hl-rail" data-rail tabindex="0" aria-label="Điểm nhấn, cuộn ngang">
    ${t.highlights.map((hl, i) => `<article class="hl"><div class="hl__media">${img(hl.img, { alt: hl.img.startsWith('tam/') ? 'Chỗ đặt ảnh thật' : hl.title, sizes: '(min-width: 900px) 40vw, 85vw' })}</div><span class="hl__n">0${i + 1}</span><h3 class="hl__t">${esc(hl.title)}</h3><p class="hl__l">${esc(hl.line)}</p></article>`).join('')}
  </div>
</section>

<section class="days" aria-labelledby="days-h">
  <div class="wrap days__grid">
    <div class="days__sticky" aria-hidden="true">${t.itinerary.map((d, i) => `<figure class="days__img" data-day-img="${i}">${img(d.img, { alt: '', sizes: '(min-width: 900px) 45vw, 1px' })}</figure>`).join('')}</div>
    <div class="days__list">
      <h2 class="h-section" id="days-h">Lịch trình từng ngày</h2>
      <ol>${t.itinerary.map((d, i) => `<li class="day" data-day="${i}"><span class="day__n">Ngày ${String(d.day).padStart(2, '0')}</span><h3 class="day__t">${esc(d.title)}</h3><p>${esc(d.text)}</p>${d.meals ? `<span class="day__m">${esc(d.meals)}</span>` : ''}</li>`).join('')}</ol>
      <p class="fine">Thứ tự tham quan có thể đổi theo thực tế nhưng giữ đủ điểm trong chương trình.</p>
    </div>
  </div>
</section>

<section class="gallery" aria-labelledby="gal-h">
  <div class="wrap gallery__head"><h2 class="h-section" id="gal-h">Đoàn đã đi</h2><p class="lede">${esc(t.galleryNote)}</p></div>
  <div class="gallery__grid wrap">${t.gallery.map((g, i) => `<figure class="gallery__item${i === 0 ? ' gallery__item--wide' : ''}">${img(g, { alt: 'Khách đoàn Hay Tour', sizes: '(min-width: 900px) 33vw, 50vw' })}</figure>`).join('')}</div>
</section>

<section class="terms" aria-labelledby="terms-h">
  <div class="wrap">
    <h2 class="h-section" id="terms-h">Rõ ràng từ đầu</h2>
    <div class="terms__cols">
      <div><h3 class="terms__h">Đã gồm</h3><ul class="tick">${t.includes.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div><h3 class="terms__h">Chưa gồm</h3><ul class="dash">${t.excludes.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
    </div>
    <div class="acc">${t.policies.map(p => `<details class="acc__i"><summary>${esc(p.title)}${icon.plus}</summary><ul>${p.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>`).join('')}</div>
    <div class="depart">
      <div><h3 class="terms__h">Ngày khởi hành</h3><p class="lede">${t.departures.length ? '' : 'Lịch mùa tới đang được cập nhật.'} ${t.priceNote ? esc(t.priceNote) : ''}</p><p class="slot-note slot-note--inline" data-slot>Chỗ hiện lịch khởi hành (đọc từ sheet lịch chung, chỉ đọc)</p></div>
      <a class="btn btn--solid" href="#lien-he" data-prefill="${esc(t.name)}">Hỏi lịch gần nhất ${icon.arrow}</a>
    </div>
  </div>
</section>`;
  return layout({ title: t.name, description: `${t.name}: ${t.days}. ${t.route}.`, path: `/tour/${t.slug}/`, body, headerTone: 'light', contactDest: t.name, ogImage: t.hero.startsWith('tam/') ? '/media/og-share.jpg' : `/media/${t.hero}-1280.webp`,
    jsonld: { '@context': 'https://schema.org', '@type': 'TouristTrip', name: t.name, description: t.route, provider: { '@type': 'TravelAgency', name: site.name, url: site.domain } } });
}

// ---------- TRANG VISA ----------
function pageVisa(v) {
  const body = `
<section class="hero hero--short" data-hero aria-label="Visa ${esc(v.country)}">
  <div class="hero__media" data-hero-media>${img(v.img, { alt: v.imgAlt || 'Đoàn khách Hay Tour ở Trung Quốc', eager: true, pos: '50% 40%' })}<span class="hero__veil" aria-hidden="true"></span></div>
  <div class="hero__copy hero__copy--left"><p class="eyebrow">Visa</p>${heroLines(v.titleLines)}<p class="hero__sub"${v.sample ? '' : tam()}>${esc(v.sub)}</p>
  <div class="hero__cta"><a class="btn btn--solid" href="#lien-he" data-prefill="Visa">Nhờ Hay Tour làm visa ${icon.arrow}</a></div></div>
</section>
<section class="vfacts" aria-label="Thông tin nhanh"><dl class="wrap vfacts__grid">${v.facts.map(f => `<div><dt>${esc(f.k)}</dt><dd${/Cần xác nhận/i.test(f.v) ? tam() : ''}>${esc(f.v)}</dd></div>`).join('')}</dl></section>
${v.kinds ? `<section class="kinds" aria-labelledby="kinds-h"><div class="wrap"><h2 class="h-section" id="kinds-h">Chọn đúng loại visa</h2>
  <div class="kinds__grid">${v.kinds.map(k => `<article class="kind"><span class="kicker">${esc(k.tag)}</span><h3 class="kind__t">${esc(k.title)}</h3><p>${esc(k.line)}</p></article>`).join('')}</div></div></section>` : ''}
${v.notes ? `<section class="vnotes wrap" aria-label="${esc(v.notes.t)}"><h2 class="vnotes__h">${esc(v.notes.t)}</h2><ul>${v.notes.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>` : ''}
<section class="docs" aria-labelledby="docs-h"><div class="wrap docs__grid">
  <div><h2 class="h-section" id="docs-h">Hồ sơ cần chuẩn bị</h2><p class="lede">Chụp gửi qua Zalo trước, nhân viên soát giúp.</p><p class="slot-note slot-note--inline" data-slot>${v.source ? `Nguyên văn từ web cũ (${esc(v.source.replace('https://', ''))}). Phòng visa cần kiểm tra lại trước khi đăng.` : 'Toàn bộ yêu cầu hồ sơ cần phòng visa kiểm tra lại'}</p></div>
  ${v.docGroups ? `<div class="vgroups">${v.docGroups.map(g => `<section class="vgroup"><h3>${esc(g.t)}</h3>${g.lead ? `<p>${esc(g.lead)}</p>` : ''}${g.items ? `<ul>${g.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${(g.subs || []).map(sb => `<h4>${esc(sb.t)}</h4><ul>${sb.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}</section>`).join('')}</div>`
    : `<ol class="docs__list">${v.docs.map(d => `<li><h3>${esc(d.t)}</h3><p${/Cần xác nhận/i.test(d.d) ? tam() : ''}>${esc(d.d)}</p></li>`).join('')}</ol>`}
</div></section>
${v.steps ? `<section class="steps" aria-labelledby="steps-h"><div class="wrap"><h2 class="h-section" id="steps-h">Bốn bước, Hay Tour đi cùng</h2>
  <ol class="steps__grid">${v.steps.map(s => `<li class="step"><span class="step__n">${s.n}</span><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></li>`).join('')}</ol></div></section>` : ''}
<section class="faq" aria-labelledby="faq-h"><div class="wrap faq__grid"><h2 class="h-section" id="faq-h">${esc(v.faqTitle || 'Khách thường hỏi')}</h2>
  <div class="acc">${v.faq.map(f => `<details class="acc__i"><summary>${esc(f.q)}${icon.plus}</summary><p>${esc(f.a)}</p></details>`).join('')}</div></div></section>
${v.closing ? `<p class="wrap vclosing">${esc(v.closing)}</p>` : ''}`;
  return layout({ title: `Visa ${v.country}`, description: `Làm visa ${v.country} cùng Hay Tour: hồ sơ cần chuẩn bị, các bước và câu hỏi thường gặp.`, path: `/visa/${v.slug}/`, body, headerTone: 'light', contactDest: 'Visa',
    jsonld: v.faqTitle ? undefined : { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: v.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) } });
}

// ---------- CÂU CHUYỆN ----------
// ---------- BÓC TÁCH DI SẢN ----------
// Một màn hình, nền sáng: bên trái mô hình 3D dựng giống thật (src/boc-tach-3d.js), bên phải các thẻ gọn.
function pageBocTach(ep) {
  const L = ep.layers;
  const stat = (k, v, u) => `<div><dt>${k}</dt><dd${tam()}><b>${v}</b>${u ? ` <small>${u}</small>` : ''}</dd></div>`;
  const panes = [
    `<div class="bx-pane" data-pane="0"><p class="bx-pane__k">Toàn cảnh hôm nay</p><p class="bx-pane__p"${tam()}>Lớp đá bọc trắng đã mất gần hết, lộ ra các bậc đá vôi. Đỉnh hôm nay cao khoảng 138,5 m. Chọn một lớp bên dưới để bóc ra xem.</p></div>`,
    ...L.map(l => `<div class="bx-pane" data-pane="${l.n}" hidden>
      <p class="bx-pane__k"><i>${l.n}</i>${esc(l.name)}</p>
      <p class="bx-pane__big"${tam()}><b>${esc(l.big.value)}</b> <span>${esc(l.big.unit)}</span></p>
      <p class="bx-pane__cmp"${tam()}>${esc(l.big.compare)}</p>
      <p class="bx-pane__p"${tam()}>${esc(l.use)}</p>
      <details class="bx-more"><summary>Xem chi tiết</summary><dl>
        <div><dt>Kích thước</dt><dd${tam()}>${esc(l.size)}</dd></div>
        <div><dt>Vật liệu</dt><dd${tam()}>${esc(l.build)}</dd></div>
        <div><dt>Lịch sử</dt><dd${tam()}>${esc(l.history)}</dd></div>
      </dl></details>
    </div>`),
    `<div class="bx-pane" data-pane="6" hidden><p class="bx-pane__k">Đứng trước nó</p><p class="bx-pane__p"${tam()}>Đứng dưới chân tháp, ngước lên, mới thấy hết nó lớn cỡ nào. Hay Tour đưa quý khách tới tận nơi, có người dẫn đường kể tiếp phần còn lại.</p></div>`,
  ].join('');
  const body = `
<section class="bx" data-bx aria-labelledby="bx-h">
  <div class="bx-board">
    <div class="bx-view">
      <canvas aria-label="Mô hình 3D Kim tự tháp Khufu, kéo để xoay"></canvas>
      <div class="bx-pin" data-bx-pin aria-hidden="true"><p class="bx-pin__tag"><b data-bx-pin-t>Đỉnh hôm nay</b><small data-bx-pin-n>138,5 m</small></p></div>
      <p class="bx-hud"><span>29,98° B · 31,13° Đ</span><b data-bx-hud>Giza, ngoại ô Cairo</b></p>
      <div class="bx-theme" role="group" aria-label="Giao diện"><button type="button" data-theme="sang" aria-pressed="false">Sáng</button><button type="button" data-theme="toi" aria-pressed="true">Tối</button></div>
      <p class="bx-hint">Kéo để xoay · cuộn chuột để bóc lớp tiếp</p>
      <p class="bx-nogl">Trình duyệt này chưa hiện được mô hình 3D. Thông tin từng lớp vẫn ở bên phải.</p>
    </div>
    <div class="bx-side">
      <div class="bx-card bx-card--head">
        <p class="bx-eyebrow"><span>Bóc tách di sản · Tập ${ep.no}</span><span>${esc(ep.place)}</span></p>
        <h1 id="bx-h" class="bx-h1">${esc(ep.title)}</h1>
        <p class="bx-lead"${tam()}>Pharaoh Khufu cho xây khoảng năm 2560 TCN. Gần 3.800 năm, không công trình nào do con người dựng cao hơn.</p>
        <dl class="bx-stats">${stat('Cao lúc xây', '146,6', 'm')}${stat('Cạnh đáy', '230', 'm')}${stat('Khối đá', '2,3', 'triệu')}</dl>
      </div>
      <div class="bx-card bx-detail" aria-live="polite">${panes}</div>
      <div class="bx-card bx-layers">
        <p class="bx-label">Bóc từng lớp</p>
        <ol>${L.map(l => `<li><button type="button" data-go="${l.n}" data-pin-t="${esc(l.name)}" data-pin-n="${esc(l.pin)}" data-hud="${esc(l.hud)}"><i>${l.n}</i><b>${esc(l.name)}</b><small${tam()}>${esc(l.sub)}</small></button></li>`).join('')}</ol>
        <div class="bx-nav"><button type="button" data-go="0" data-pin-t="Đỉnh hôm nay" data-pin-n="138,5 m" data-hud="Ba kim tự tháp Giza: Khufu, Khafre, Menkaure">Toàn cảnh</button><button type="button" data-step="-1" aria-label="Lớp trước">←</button><button type="button" data-step="1" aria-label="Lớp sau">→</button><button type="button" data-go="6" data-pin-t="" data-pin-n="" data-hud="Ngang tầm mắt, dưới chân tháp">Đứng trước nó</button></div>
      </div>
      <div class="bx-card bx-cta">
        <div><p class="bx-label">Tour đi tới đây</p><p class="bx-tour">${esc(ep.tour.name)}</p><p class="bx-when"${tam()}>${esc(ep.tour.when)}</p></div>
        <a class="btn btn--solid" href="/?dest=${encodeURIComponent(ep.tour.dest)}#lien-he">Đứng trước nó cùng Hay Tour ${icon.arrow}</a>
      </div>
      ${PROD ? '' : `<details class="bx-check"><summary>Chỗ cần chị duyệt (${ep.check.length})</summary><ol>${ep.check.map(c => `<li>${esc(c)}</li>`).join('')}</ol><p>Tập sau theo brief: ${nextEpisodes.map(e => esc(e.title + ' (' + e.place + ')')).join(', ')}.</p></details>`}
    </div>
  </div>
</section>`;
  const jsonld = { '@context': 'https://schema.org', '@type': 'Article', headline: ep.seoTitle, description: ep.seoDesc, inLanguage: 'vi', about: { '@type': 'LandmarksOrHistoricalBuildings', name: 'Kim tự tháp Khufu', address: ep.place }, publisher: { '@type': 'TravelAgency', name: 'Hay Tour', url: site.domain, telephone: site.hotline }, mainEntityOfPage: `${site.domain}/boc-tach/${ep.slug}/` };
  return layout({ title: ep.seoTitle, description: ep.seoDesc, path: `/boc-tach/${ep.slug}/`, body, headerTone: 'ink', contact: false, footer: false, bodyClass: 'page-cine page-bx', jsonld, modules: ['/assets/boc-tach-3d.js'] });
}

// ---------- TRANG TOUR, KHUÔN B (theo mẫu chị chọn, 18/12): mục con bám đầu trang, khung đặt chỗ bám bên phải ----------
function pageTourB(t) {
  const next = t.deps[0];
  const priced = t.deps.filter(d => d[2]);
  const depShort = d => { const [a, b] = [d[0].split('/'), d[1].split('/')]; return a[2] === b[2] && a[1] === b[1] ? `${a[0]} – ${d[1]}` : `${d[0]} – ${d[1]}`; };
  const fact = (ic, k, v, cls = '') => `<div class="tb-fact"><span class="tb-fact__ic" aria-hidden="true">${ic}</span><div><small>${k}</small><b${cls ? ` class="${cls}"` : ''}>${v}</b></div></div>`;
  const ICON = {
    clock: icon.clock,
    cal: '<svg viewBox="0 0 24 24"><rect x="4" y="5.5" width="16" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M4 10h16M9 3.5v4M15 3.5v4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="m12 4 2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    bed: '<svg viewBox="0 0 24 24"><path d="M3.5 18.5v-11M3.5 14h17v4.5M20.5 14v-2.5a3 3 0 0 0-3-3h-7V14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="7" cy="11" r="1.8" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    phone: '<svg viewBox="0 0 24 24"><path d="M6.5 4h3l1.5 4-2 1.3a10 10 0 0 0 5.7 5.7l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A15.5 15.5 0 0 1 4.5 6.2 2 2 0 0 1 6.5 4Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    chat: '<svg viewBox="0 0 24 24"><path d="M4.5 12a7.5 7 0 1 1 3.6 6l-3.6 1 1.1-3.2A6.8 6.8 0 0 1 4.5 12Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    print: '<svg viewBox="0 0 24 24"><path d="M7 9V4h10v5M7 17H5a1.5 1.5 0 0 1-1.5-1.5v-5A1.5 1.5 0 0 1 5 9h14a1.5 1.5 0 0 1 1.5 1.5v5A1.5 1.5 0 0 1 19 17h-2M7 14h10v6H7Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7 7 17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  };
  const gmaps = 'https://www.google.com/maps/dir/' + t.stops.map(s => `${s[1]},${s[2]}`).join('/');
  const flight = p => /^[A-Z]{2} \d{3} [A-Z]{6} \d{4} \d{4}$/.test(p);
  const day = (d, i) => `<details class="tb-day"${i === 0 ? ' open' : ''}>
      <summary><span class="tb-day__n">N${i + 1}</span><span class="tb-day__h">${esc(d.h)}</span><span class="tb-day__chev" aria-hidden="true"></span></summary>
      <div class="tb-day__body">
        <span class="tb-chip">${esc(d.meals)}</span>
        ${d.ps.map(p => flight(p) ? `<p class="tb-flight">${esc(p)}</p>` : `<p>${esc(p)}</p>`).join('')}
        ${d.imgs && d.imgs.length ? `<div class="tb-day__imgs">${d.imgs.map(([n, c]) => `<figure>${img(n, { alt: c, sizes: '(min-width: 900px) 280px, 45vw' })}<figcaption>${esc(c)}</figcaption></figure>`).join('')}</div>` : ''}
      </div>
    </details>`;
  const related = upcoming(40).filter(u => u.code !== t.slug && /Brunei|Malaysia|Kota|Kuching|Myanmar|Lào|Indonesia|Sabah/.test(u.name + (u.info[0] || ''))).slice(0, 3);
  const body = `
<section class="tb-hero" aria-labelledby="tb-h">
  <div class="tb-hero__media">${img(t.hero, { alt: 'Hoàng hôn ở The Empire Brunei (ảnh minh hoạ từ web cũ)', eager: true, pos: '50% 60%' })}<span class="tb-hero__veil" aria-hidden="true"></span></div>
  <div class="wrap tb-hero__copy">
    <nav class="tb-crumb" aria-label="Đường dẫn"><a href="/">Trang chủ</a> › <a href="/tour/">${esc(t.region)}</a></nav>
    <p class="tb-kicker">Hành trình ${esc(t.days)}</p>
    <h1 class="tb-title" id="tb-h">${esc(t.name)}</h1>
    <p class="tb-sub">${esc(t.sub)}</p>
  </div>
</section>
<div class="wrap tb-facts">
  ${fact(ICON.clock, 'Thời lượng', esc(t.days))}
  ${fact(ICON.cal, 'Khởi hành gần nhất', esc(depShort(next)))}
  ${fact(ICON.star, 'Giá từ', esc(t.price), 'tb-price')}
  ${fact(ICON.bed, 'Khách sạn', esc(t.hotel))}
</div>
<nav class="tb-subnav" aria-label="Mục trong trang" data-tb-nav><div class="wrap"><a href="#gioi-thieu">Giới thiệu</a><a href="#lich-gia">Lịch &amp; giá</a><a href="#lich-trinh">Lịch trình</a><a href="#hinh-anh">Hình ảnh</a><a href="#dang-ky">Đăng ký</a></div></nav>
<div class="wrap tb-grid">
  <div class="tb-main">
    <section class="tb-card" id="gioi-thieu" aria-labelledby="tb-s1">
      <p class="tb-eyebrow">01 · Hành trình</p>
      <h2 class="tb-h2" id="tb-s1">Điểm hay của hành trình</h2>
      <ul class="tb-hl">${t.highlights.map(h => `<li>${ICON.check}<span>${esc(h)}</span></li>`).join('')}</ul>
      <h3 class="tb-h3">Các điểm chính trên tuyến</h3>
      <ol class="tb-stops">${t.stops.map(s => `<li><span>${esc(s[0])}</span></li>`).join('')}</ol>
      <p class="tb-small">Các điểm chính để hình dung hành trình, không phải bản đồ chỉ đường. <a href="${gmaps}" target="_blank" rel="noopener">Mở trên Google Maps</a></p>
      <h3 class="tb-h3">Thời tiết ở Brunei</h3>
      <div class="tb-scroll"><table class="tb-table tb-table--wx"><thead><tr><th scope="col">Nhiệt độ TB (°C)</th>${t.weather.months.map(m => `<th scope="col">${m}</th>`).join('')}</tr></thead>
        <tbody><tr><th scope="row">Cao</th>${t.weather.hi.map(v => `<td>${v}</td>`).join('')}</tr><tr><th scope="row">Thấp</th>${t.weather.lo.map(v => `<td>${v}</td>`).join('')}</tr></tbody></table></div>
    </section>

    <section class="tb-card" id="lich-gia" aria-labelledby="tb-s2">
      <p class="tb-eyebrow">02 · Chi phí</p>
      <h2 class="tb-h2" id="tb-s2">Lịch khởi hành &amp; giá tour</h2>
      <div class="tb-scroll"><table class="tb-table"><thead><tr><th scope="col">Đợt khởi hành</th><th scope="col">Giá</th><th scope="col">Tình trạng</th></tr></thead>
        <tbody>${t.deps.map(d => `<tr><td class="tb-date">${esc(depShort(d))}</td><td class="tb-price">${esc(d[2] || 'Liên hệ')}</td><td><span class="tb-chip">${esc(d[3])}</span></td></tr>`).join('')}</tbody></table></div>
      <p class="tb-small">Giá tour cho một khách: ${esc(t.price)}. Phụ phí phòng đơn: ${esc(t.priceSingle)}. Giá tham khảo theo chương trình, không phản ánh số chỗ còn. Quý khách vui lòng gọi xác nhận trước khi đặt.</p>
      ${PROD ? '' : `<p class="slot-note slot-note--inline" data-slot>Lịch lấy từ bản nháp lịch trong dữ liệu bản xem của Dot (sheet "Lịch tour", 14/12), tất cả đang "Lịch dự kiến". Sheet chụp ngày 16/12 của em chỉ có đợt 31/12/2026. Cần phòng điều hành xác nhận trước khi phát hành.</p>`}
      <details class="tb-acc" open><summary>Giá tour đã bao gồm</summary><ul class="tb-list">${t.inc.map(x => `<li>${ICON.check}<span>${esc(x)}</span></li>`).join('')}</ul></details>
      <details class="tb-acc"><summary>Giá tour chưa bao gồm</summary><ul class="tb-list tb-list--x">${t.exc.map(x => `<li>${ICON.x}<span>${esc(x)}</span></li>`).join('')}</ul></details>
      <details class="tb-acc"><summary>Chính sách thanh toán</summary><ul class="tb-list tb-list--dot">${t.pay.map(x => `<li><span>${esc(x)}</span></li>`).join('')}</ul></details>
      <details class="tb-acc"><summary>Chính sách hoàn huỷ</summary><p>${esc(t.cancelLead)}</p><ul class="tb-list tb-list--dot">${t.cancel.map(x => `<li><span>${esc(x)}</span></li>`).join('')}</ul><p class="tb-small">${esc(t.cancelNote)}</p></details>
    </section>

    <section class="tb-card" id="lich-trinh" aria-labelledby="tb-s3">
      <div class="tb-head"><div><p class="tb-eyebrow">03 · Chương trình</p><h2 class="tb-h2" id="tb-s3">Lịch trình từng ngày</h2></div><button type="button" class="tb-btn tb-btn--line" data-tb-all>Mở tất cả</button></div>
      <div class="tb-days">${t.itinerary.map(day).join('')}</div>
      <p class="tb-small">Thứ tự tham quan có thể thay đổi tùy điều kiện thực tế nhưng vẫn đảm bảo đủ điểm trong chương trình.</p>
    </section>

    <section class="tb-card" id="hinh-anh" aria-labelledby="tb-s4">
      <p class="tb-eyebrow">04 · Hình ảnh</p>
      <h2 class="tb-h2" id="tb-s4">Hình ảnh hành trình</h2>
      <p class="tb-small">Ảnh minh hoạ lấy từ trang tour trên web cũ, không phải ảnh đoàn.</p>
      <div class="tb-gallery">${t.gallery.map(n => `<figure>${img(n, { alt: '', sizes: '(min-width: 900px) 260px, 45vw' })}</figure>`).join('')}</div>
      ${PROD ? '' : `<p class="slot-note slot-note--inline" data-slot>Ảnh lấy từ trang Brunei trên web cũ, chưa rõ nguồn gốc. Ảnh to nhất chỉ 1600px nên ảnh đầu trang dừng ở bản 1280px, không phóng to. Cần ảnh đoàn thật hoặc ảnh có giấy phép trước khi phát hành.</p>`}
    </section>

    <section class="tb-card" id="dang-ky" aria-labelledby="tb-s5">
      <h2 class="tb-h2" id="tb-s5">Đăng ký giữ chỗ / nhận tư vấn</h2>
      <p>Để lại tên và số điện thoại, chuyên viên HAY TOUR sẽ gọi lại giải đáp chi tiết, miễn phí.</p>
      <a class="tb-btn tb-btn--go" href="#lien-he" data-prefill="${esc(t.name)}">Mở phiếu đăng ký ${icon.arrow}</a>
    </section>
  </div>

  <aside class="tb-side" aria-label="Đặt chỗ">
    <div class="tb-book">
      <small>Giá từ</small>
      <p class="tb-book__price">${esc(t.price)}</p>
      <p class="tb-book__row">${ICON.clock}<span>${esc(t.days)}</span></p>
      <p class="tb-book__row">${ICON.cal}<span>${esc(t.deps.slice(0, 2).map(d => d[0]).join(' · '))}${t.deps.length > 2 ? ` và ${t.deps.length - 2} đợt khác` : ''}</span></p>
      <a class="tb-btn tb-btn--call" href="tel:${site.hotlineTel}">${ICON.phone}Gọi ${site.hotline}</a>
      <a class="tb-btn tb-btn--zalo" href="${site.zalo}" target="_blank" rel="noopener">${ICON.chat}Hỏi qua Zalo</a>
      <a class="tb-btn tb-btn--go" href="#lien-he" data-prefill="${esc(t.name)}">Đăng ký giữ chỗ</a>
      <button type="button" class="tb-btn tb-btn--line" data-tb-print>${ICON.print}In chương trình</button>
      <p class="tb-small">Giá tham khảo, phòng đôi. Gọi để biết giá trẻ em, phụ thu phòng đơn và số chỗ còn.</p>
    </div>
  </aside>
</div>

${related.length ? `<section class="wrap tb-related" aria-labelledby="tb-rel"><h2 class="tb-h2" id="tb-rel">Tour cùng khu vực</h2><div class="tb-related__grid">${related.map(u => `<a class="tb-rel" href="${u.href === '#lien-he' ? '/#sap-khoi-hanh' : u.href}">
  <div class="tb-rel__img">${u.img ? img(u.img, { alt: '', sizes: '(min-width: 900px) 30vw, 90vw' }) : img('tam/anh-doan-ngang', { alt: '' })}</div>
  <div class="tb-rel__txt"><small>${esc(u.info[0] || '')}</small><h3>${esc(u.name)}</h3><p>${esc(u.info[1] || '')} · Khởi hành: ${esc(u.dates.slice(0, 2).join(' · '))}</p><p class="tb-price">${u.price ? 'Giá từ ' + esc(u.price) : 'Liên hệ'}</p></div></a>`).join('')}</div></section>` : ''}
${PROD ? '' : `<p class="wrap slot-note slot-note--inline" data-slot>Khuôn trang tour mới theo mẫu chị chọn (bản xem của Dot, Brunei 4N3Đ). Nội dung chép nguyên văn từ web cũ (${esc(t.source.replace('https://', ''))}), bỏ danh sách tên/email nhân viên. Pakistan và Tây An vẫn giữ khuôn cũ để chị so.</p>`}`;
  const jsonld = { '@context': 'https://schema.org', '@type': 'TouristTrip', name: t.name, description: t.sub, provider: { '@type': 'TravelAgency', name: 'Hay Tour', telephone: site.hotline, url: site.domain }, offers: priced.length ? { '@type': 'Offer', price: priced[0][2].replace(/\D/g, ''), priceCurrency: 'VND' } : undefined };
  return layout({ title: t.name, description: t.sub, path: `/tour/${t.slug}/`, body, headerTone: 'ink', contactDest: t.name, jsonld, bodyClass: 'page-tb', ogImage: `/media/${t.hero}-1280.webp` });
}

// ---------- TRANG TỔNG: HÀNH TRÌNH, VISA ----------
// Bản demo chỉ có 2 tour mẫu (Pakistan, Tây An – Lạc Dương). Chưa nhân rộng.
function pageTourIndex() {
  const order = ['pakistan-cung-duong-mua-xuan', 'tay-an-lac-duong', 'brunei-4n3d'];
  const list = order.map(s => tours.find(t => t.slug === s)).filter(Boolean);
  const card = t => `<a class="story" href="/tour/${t.slug}/">
    <div class="story__media">${img(t.card || t.hero, { alt: '', sizes: '(min-width: 900px) 45vw, 100vw' })}</div>
    <div class="story__txt"><span class="kicker">${esc(t.region)} · ${esc(t.days)}</span><h3 class="story__t">${esc(t.name)}</h3><p class="story__lead">${esc(t.route)}</p><span class="story__meta">${t.sampleLabel ? `<b class="badge-mau">${esc(t.sampleLabel)}</b>` : (t.price ? 'Từ ' + esc(t.price) : 'Giá: liên hệ')}</span></div>
  </a>`;
  const body = `
<section class="mast wrap" aria-labelledby="mast-h">
  <p class="eyebrow">Hành trình</p>
  <h1 class="h-mast" id="mast-h">Các hành trình của HAY TOUR</h1>
  <p class="lede">Mỗi trang tour có lịch trình từng ngày, giá và tình trạng chỗ, phần bao gồm, không bao gồm và điều kiện.</p>
</section>
<section class="wrap feed" aria-label="Tour">
  <div class="feed__grid feed__grid--2">${list.map(card).join('')}</div>
  <p class="index__more"><a class="btn btn--solid" href="/#sap-khoi-hanh">Xem toàn bộ lịch khởi hành ${icon.arrow}</a></p>
  ${PROD ? '' : '<p class="slot-note slot-note--inline" data-slot>Demo: mới có 2 trang tour mẫu. Các tour khác sẽ thêm khi chốt khuôn.</p>'}
</section>
<section class="wrap rare" id="tour-doc-la" aria-labelledby="rare-h">
  <p class="eyebrow">Tour độc lạ</p>
  <h2 class="h-section" id="rare-h">Những nơi ít đoàn Việt Nam đặt chân tới</h2>
  <ul class="rare__list">${rareList().map(t => `<li><a href="${t.href}"><span class="rare__where">${esc(t.where)}</span><b>${esc(t.name)}</b><span class="rare__meta">${esc(t.days)}${t.date ? ' · khởi hành ' + esc(t.date) : ''}${t.price ? ' · từ ' + esc(t.price) : ''}</span></a></li>`).join('')}</ul>
  ${PROD ? '' : '<p class="slot-note slot-note--inline" data-slot>Nhóm "Tour độc lạ" lấy theo danh sách có sẵn trong demo (content/lich.mjs, mục rare): Nam Mỹ, Trung Á, Nam Cực, Bangladesh, Ai Cập, Iraq, Afghanistan, Madagascar. Chị sửa danh sách giúp nếu cần.</p>'}
</section>`;
  return layout({ title: 'Hành trình', description: 'Các hành trình tour nước ngoài của HAY TOUR: lịch trình, giá, lịch khởi hành.', path: '/tour/', body, headerTone: 'ink' });
}
function pageVisaIndex() {
  const ready = Object.fromEntries(VISA_GROUPS.flatMap(([, cs]) => cs).filter(visaHref).map(c => [c, visaHref(c)]));
  const body = `
<section class="mast wrap" aria-labelledby="mast-h">
  <p class="eyebrow">Visa</p>
  <h1 class="h-mast" id="mast-h">Visa cùng HAY TOUR</h1>
  <p class="lede">Chọn nước quý khách cần visa. Chụp hộ chiếu gửi qua Zalo, nhân viên soát hồ sơ giúp trước khi nộp.</p>
</section>
<section class="wrap vindex" aria-label="Danh sách nước">
  ${VISA_GROUPS.map(([g, cs]) => `<div class="vindex__g"><h2 class="vindex__h">${g}</h2><ul>${cs.map(c => `<li>${ready[c] ? `<a href="${ready[c]}">${esc(c)} ${icon.arrow}</a>` : `<a href="#lien-he" data-prefill="Visa">${esc(c)}<small>Hỏi phòng visa</small></a>`}</li>`).join('')}</ul></div>`).join('')}
  ${PROD ? '' : '<p class="slot-note slot-note--inline" data-slot>Demo: 2 trang mẫu, Trung Quốc và Ý (Ý chép nguyên văn từ web cũ). Các nước khác sẽ thêm khi chốt khuôn.</p>'}
  <p class="index__more"><a class="btn btn--solid" href="${site.zalo}" target="_blank" rel="noopener">Nhắn Zalo cho phòng visa ${icon.arrow}</a></p>
</section>`;
  return layout({ title: 'Visa', description: 'HAY TOUR hỗ trợ làm visa các nước châu Á, châu Âu, châu Mỹ, châu Úc.', path: '/visa/', body, headerTone: 'ink', contactDest: 'Visa' });
}

function pageStories() {
  const body = `
<section class="mast wrap" aria-labelledby="mast-h">
  <p class="eyebrow">Câu chuyện</p>
  <h1 class="h-mast" id="mast-h"${tam()}>Chuyện dọc đường</h1>
  <p class="lede"${tam()}>Nhật ký đoàn, cẩm nang, và những điều chỉ người đi rồi mới kể.</p>
</section>
<section class="wrap feed" aria-label="Bài viết">
  <div class="feed__grid feed__grid--2">${stories.filter(s => s.sample).map(s => storyCard(s, false, true)).join('')}</div>
  ${PROD ? '' : `<p class="slot-note slot-note--inline" data-slot>Demo: 2 bài mẫu lấy nguyên văn từ web cũ. Các bài viết tạm bên dưới chỉ để xem bố cục.</p><div class="feed__grid">${stories.filter(s => !s.sample).map(s => storyCard(s)).join('')}</div>`}
</section>`;
  return layout({ title: 'Câu chuyện', path: '/cau-chuyen/', body, headerTone: 'ink' });
}
function pageStory(s) {
  const tour = tours.find(t => t.slug === s.tour);
  const others = stories.filter(x => x.slug !== s.slug && (!!x.sample === !!s.sample || PROD === false)).slice(0, 3);
  const t = s.sample ? '' : tam();
  const block = b => b.p ? `<p${t}>${esc(b.p)}</p>` : b.h ? `<h2>${esc(b.h)}</h2>` : b.quote ? `<blockquote class="pull"${t}>${esc(b.quote)}</blockquote>` : b.sign ? `<p class="art__sign">${esc(b.sign)}</p>`
    : b.img ? `<figure class="art__fig${b.wide ? ' art__fig--wide' : ''}${b.tall ? ' art__fig--tall' : ''}">${img(b.img, { alt: b.alt, sizes: b.wide ? '100vw' : '(min-width: 900px) 720px, 100vw' })}${b.cap ? `<figcaption>${esc(b.cap)}</figcaption>` : ''}</figure>` : '';
  const body = `
<article class="art">
  <header class="art__head wrap">
    <p class="eyebrow"><a href="/cau-chuyen/">Câu chuyện</a> · ${esc(s.kind)}</p>
    <h1 class="h-art"${t}>${esc(s.title)}</h1>
    ${s.lead ? `<p class="art__lead"${tam()}>${esc(s.lead)}</p>` : ''}
    ${s.source && !PROD ? `<p class="slot-note slot-note--inline" data-slot>Bài nguyên văn từ web cũ (${esc(s.source.replace('https://', ''))}). Ảnh gốc ${s.slug.startsWith('krist') ? '960px' : '1920px'}, giữ nguyên, không phóng to.</p>` : ''}
    <p class="art__meta">${viDate(s.date)} · ${s.read} phút đọc</p>
  </header>
  <figure class="art__hero" data-hero-media>${img(s.img, { alt: '', eager: true, sizes: '100vw', pos: s.heroPos || '' })}</figure>
  <div class="art__body">${s.body.map(block).join('\n')}</div>
  ${tour ? `<aside class="art__tour wrap"><a class="tourlink" href="/tour/${tour.slug}/"><div class="tourlink__media">${img(tour.card, { alt: '', sizes: '200px' })}</div><div><span class="kicker">Hành trình trong bài</span><strong>${esc(tour.name)}</strong><span>${esc(tour.days)} ${icon.arrow}</span></div></a></aside>` : ''}
</article>
<section class="more wrap" aria-labelledby="more-h"><h2 class="h-section" id="more-h">Đọc tiếp</h2><div class="feed__grid">${others.map(o => storyCard(o)).join('')}</div></section>`;
  return layout({ title: s.title, description: s.lead || s.desc || s.title, path: `/cau-chuyen/${s.slug}/`, body, headerTone: 'ink', ogImage: s.img.startsWith('tam/') ? '/media/og-share.jpg' : `/media/${s.img}-1280.webp`,
    jsonld: { '@context': 'https://schema.org', '@type': 'Article', headline: s.title, datePublished: s.date, publisher: { '@type': 'Organization', name: site.name } } });
}


// ---------- THƯ NGỎ: TRANG THỬ NHIỀU MẪU (chỉ bản demo, không build ở bản chính thức) ----------
function pageLetterTest() {
  const W = t => `<p data-words>${esc(t)}</p>`;
  const first = 'Gần 20 năm dẫn đoàn, tôi đã đi hơn 120 quốc gia và vùng lãnh thổ.';
  const sign = `<p class="lt__sign"><span class="letter__role">CEO Hay Tour</span><span class="sig">Trần Văn Trường</span></p>`;
  const A = ['Có những con đường tôi đi lại nhiều lần, chỉ để biết giờ nào nắng đẹp nhất, quán nào ăn ngon nhất, chỗ nào nên ngồi lâu hơn một chút.', 'Hay Tour không chọn lối mòn. Chúng tôi đi trước, rồi mới mời quý khách cùng đi.', 'Quý khách chỉ cần mang theo niềm vui. Phần còn lại, để Hay Tour lo.'];
  const B = ['Đi nhiều, mới biết điều quý nhất không phải là nơi đến.', 'Mà là người đi cùng.', 'Hay Tour muốn là người đi cùng ấy.', 'Dẫn đường, lo hậu cần, và là người bạn đường quý khách tin được.'];
  const C = ['Tôi đã thấy hoa mơ nở dưới chân núi tuyết, nghe đá kể chuyện ngàn năm, đứng lặng giữa lục địa trắng.', 'Mỗi nơi đẹp theo một cách riêng, nhưng chuyến đi chỉ trọn vẹn khi có người đồng hành.', 'Hay Tour không đi lối mòn. Chúng tôi chọn kỹ từng con đường, để quý khách đường xa không mỏi.'];
  const D = ['Mỗi đoàn đi về, tôi nhớ nhất không phải cảnh đẹp, mà là những bữa cơm cả đoàn ngồi chung một bàn.', 'Người lạ thành bạn. Bạn thành người nhà.', 'Hay Tour giữ đoàn nhỏ, đi chậm, lo kỹ, để quý khách có thời gian nhìn ngắm và trò chuyện.'];
  const tag = (k, t, d) => `<header class="lt__tag wrap"><span class="lt__k">Mẫu ${k}</span><strong>${t}</strong><span>${d}</span></header>`;
  const body = `
<section class="lt-intro wrap">
  <p class="eyebrow">Trang thử · chỉ có ở bản demo</p>
  <h1 class="h-section">Thư ngỏ: 4 cách trình bày</h1>
  <p class="lt-intro__p">Cuộn xuống để xem từng mẫu. Câu đầu đã chốt; các câu còn lại em viết tạm theo giọng anh Trường, chờ chị gửi bài thật của anh để thay. Chị chọn mẫu nào (hoặc ghép), em đưa về trang chủ.</p>
  <nav class="lt-intro__nav"><a href="#mau-a">A · Thư tay</a><a href="#mau-b">B · Mỗi câu một màn hình</a><a href="#mau-c">C · Thư trên ảnh</a><a href="#mau-d">D · Ảnh đoàn + thư ngắn</a></nav>
</section>

<section class="lt lt--a" id="mau-a">${tag('A', 'Thư tay', 'Một cột chữ lớn như lá thư, từng chữ mờ rồi rõ dần khi cuộn. Gần với bản đang ở trang chủ.')}
  <div class="lt__col" data-tam>
    <p class="lt__hello" data-words>Gửi quý khách,</p>
    ${W(first)}${A.map(W).join('')}
    <div class="lt__end"><figure class="letter__face">${img('tam/nguoi-sang-lap-doc', { alt: 'Chân dung anh Trần Văn Trường (chờ ảnh thật)', sizes: '96px' })}</figure>${sign}</div>
  </div>
</section>

<section class="lt lt--b" id="mau-b">${tag('B', 'Mỗi câu một màn hình', 'Ít chữ nhất: mỗi lần cuộn chỉ một câu, rất to, giữa màn hình. Cảm giác như phụ đề phim.')}
  <div class="lt-b__line"><p class="lt-b__t" data-words>${esc(first)}</p></div>
  ${B.map(t => `<div class="lt-b__line" data-tam><p class="lt-b__t" data-words>${esc(t)}</p></div>`).join('')}
  <div class="lt-b__line lt-b__line--end">${sign}</div>
</section>

<section class="lt lt--c" id="mau-c">${tag('C', 'Thư trên ảnh', 'Ảnh Hunza mùa thu đứng yên phía sau, phủ tối; chữ trắng hiện dần ở bên trái. Nối liền với hero ảnh lớn.')}
  <div class="lt-c">
    <div class="lt-c__bg">${img('canh-pakistan-hunza-thu', { alt: '', sizes: '100vw', pos: '50% 55%' })}</div>
    <div class="lt-c__col" data-tam>
      <p class="lt__hello" data-words>Gửi quý khách,</p>
      ${W(first)}${C.map(W).join('')}
      ${sign}
    </div>
  </div>
</section>

<section class="lt lt--d" id="mau-d">${tag('D', 'Ảnh đoàn + thư ngắn', 'Nửa trái là ảnh đoàn thật đứng yên khi cuộn, nửa phải là thư ngắn 4 câu. Nói ngay "đội ngũ và người đi cùng".')}
  <div class="lt-d">
    <figure class="lt-d__img">${img('doan-tay-an-cong-thieu-lam', { alt: 'Đoàn Hay Tour ở cổng Thiếu Lâm', sizes: '50vw', pos: '50% 0%' })}<figcaption>Đoàn Tây An – Lạc Dương</figcaption></figure>
    <div class="lt-d__col" data-tam>
      <p class="lt__hello" data-words>Gửi quý khách,</p>
      ${W(first)}${D.map(W).join('')}
      ${sign}
    </div>
  </div>
</section>

<section class="lt-intro wrap"><p class="lt-intro__p">Hết. Chị nhắn em: <b>A, B, C hay D</b>, và gửi giúp em bài viết của anh Trường (dán chữ vào chat là được) để em thay lời tạm.</p><p><a class="btn btn--solid" href="/#thu-ngo">Về trang chủ</a></p></section>`;
  return layout({ title: 'Thư ngỏ: các mẫu thử', path: '/thu-ngo-mau/', body, headerTone: 'ink' });
}

// ---------- ĐỘI NGŨ ----------
function pageAbout() {
  const L = home.letter;
  const body = `
<section class="lt lt--c letter--photo letter--page" id="thu-ngo" aria-labelledby="letter-h">
  <div class="lt-c">
    <div class="lt-c__bg">${img('canh-pakistan-hunza-thu', { alt: '', sizes: '100vw', pos: '50% 55%', eager: true })}</div>
    <div class="lt-c__col">
      <p class="eyebrow lt-c__eye" id="letter-h">Về chúng tôi · ${L.eyebrow}</p>
      <p class="lt__hello" data-words>${esc(L.hello)}</p>
      ${L.paras.map(p => `<p data-words>${accent(p)}</p>`).join('')}
      ${L.tagline ? `<p class="lt__tagline" data-words>${accent(L.tagline)}</p>` : ''}
      <p class="lt__sign"><span class="letter__role">${esc(L.role)}</span><span class="sig">${esc(L.sign)}</span></p>
    </div>
  </div>
</section>
<section class="wrap about-next"><p>Gặp những người sẽ đi cùng quý khách.</p><p><a class="btn btn--solid" href="/doi-ngu/">Đội ngũ HAY TOUR</a> <a class="btn" href="/#sap-khoi-hanh">Xem lịch khởi hành</a></p>${PROD ? '' : '<p class="slot-note slot-note--inline" data-slot>Trang Về chúng tôi bản demo: hiện mới có thư ngỏ. Phần giới thiệu công ty chờ nội dung.</p>'}</section>`;
  return layout({ title: 'Về chúng tôi', path: '/ve-chung-toi/', body, headerTone: 'light' });
}

function pageTeam() {
  const body = `
<section class="hero hero--short" data-hero aria-label="Đội ngũ">
  <div class="hero__media" data-hero-media>${img(team.hero.img, { alt: 'Đoàn khách và trưởng đoàn Hay Tour cười vẫy tay trên tường thành', eager: true, pos: '50% 50%' })}<span class="hero__veil" aria-hidden="true"></span></div>
  <div class="hero__copy hero__copy--left"><p class="eyebrow">Đội ngũ</p>${heroLines(team.hero.lines)}<p class="hero__sub"${tam()}>${esc(team.hero.sub)}</p></div>
</section>
<section class="values" aria-labelledby="values-h"><div class="wrap"><h2 class="h-section" id="values-h">Ba điều không đổi</h2>
  <div class="values__grid">${team.values.map(v => `<article class="value"><div class="value__media">${img(v.img, { alt: '', sizes: '(min-width: 900px) 33vw, 100vw' })}</div><h3 class="value__t"${tam()}>${esc(v.title)}</h3><p${tam()}>${esc(v.line)}</p></article>`).join('')}</div></div></section>
<section class="crew" aria-labelledby="crew-h"><div class="wrap"><h2 class="h-section" id="crew-h">Những người đi cùng quý khách</h2><p class="slot-note slot-note--inline" data-slot>Chờ tên, chức danh và ảnh chân dung thật</p>
  <div class="crew__grid">${team.members.map(m => `<figure class="member"><div class="member__media">${img(m.img, { alt: '', sizes: '(min-width: 900px) 30vw, 50vw' })}</div><figcaption><strong${tam()}>${esc(m.name)}</strong><span>${esc(m.role)}</span></figcaption></figure>`).join('')}</div></div></section>
<section class="steps steps--dark" aria-labelledby="proc-h"><div class="wrap"><h2 class="h-section" id="proc-h">Một chuyến đi bắt đầu từ cuộc trò chuyện</h2>
  <ol class="steps__grid">${team.process.map(s => `<li class="step"><span class="step__n">${s.n}</span><h3${tam()}>${esc(s.title)}</h3><p${tam()}>${esc(s.line)}</p></li>`).join('')}</ol></div></section>`;
  return layout({ title: 'Đội ngũ', path: '/doi-ngu/', body, headerTone: 'light' });
}

function page404() {
  return layout({ title: 'Không tìm thấy trang', path: '/404.html', contact: false, headerTone: 'ink', body: `<section class="mast wrap nf"><p class="eyebrow">404</p><h1 class="h-mast">Lối này chưa có ai đi.</h1><p class="lede">Trang quý khách tìm không còn, hoặc chưa từng có.</p><p><a class="btn btn--solid" href="/">Về trang chủ ${icon.arrow}</a></p></section>` });
}

// ---------- ghi file ----------
function write(path, html) { const f = join(dist, path); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html); }

rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, 'assets', 'vendor'), { recursive: true });
cpSync(join(root, 'public'), dist, { recursive: true });
cpSync(join(root, 'src', 'styles.css'), join(dist, 'assets', 'styles.css'));
cpSync(join(root, 'src', 'main.js'), join(dist, 'assets', 'main.js'));
cpSync(join(root, 'src', 'boc-tach-3d.js'), join(dist, 'assets', 'boc-tach-3d.js'));
mkdirSync(join(dist, 'assets', 'vendor', 'three'), { recursive: true });
for (const f of ['three.module.js', 'three.core.js']) cpSync(join(root, 'node_modules', 'three', 'build', f), join(dist, 'assets', 'vendor', 'three', f));
for (const [from, to] of [['gsap/dist/gsap.min.js', 'gsap.min.js'], ['gsap/dist/ScrollTrigger.min.js', 'ScrollTrigger.min.js'], ['lenis/dist/lenis.min.js', 'lenis.min.js']])
  cpSync(join(root, 'node_modules', from), join(dist, 'assets', 'vendor', to));

// Font: chỉ giữ bộ latin, latin-ext, vietnamese
{
  const fontDir = join(dist, 'assets', 'fonts'); mkdirSync(fontDir, { recursive: true });
  const sources = [
    ['@fontsource-variable/fraunces', ['opsz.css', 'opsz-italic.css']],
    ['@fontsource/be-vietnam-pro', ['300.css', '400.css', '500.css', '600.css']],
    ['@fontsource/dancing-script', ['500.css', '700.css']],
  ];
  let css = '';
  for (const [pkg, files] of sources) for (const f of files) {
    const raw = readFileSync(join(root, 'node_modules', pkg, f), 'utf8');
    for (const block of raw.split('/*').slice(1)) {
      const name = block.slice(0, block.indexOf('*/')).trim();
      if (!/-(latin|latin-ext|vietnamese)-/.test(name)) continue;
      const rule = block.slice(block.indexOf('*/') + 2).replace(/url\(\.\/files\/([^)]+)\)/g, (m, file) => {
        if (file.endsWith('.woff2')) cpSync(join(root, 'node_modules', pkg, 'files', file), join(fontDir, file)); return `url(./fonts/${file})`;
      }).replace(/,\s*url\([^)]+\.woff\)[^;]*/g, '');
      css += rule.trim() + '\n';
    }
  }
  writeFileSync(join(dist, 'assets', 'fonts.css'), css);
}

write('index.html', pageHome());
for (const t of tours) write(`tour/${t.slug}/index.html`, pageTour(t));
for (const v of visas) write(`visa/${v.slug}/index.html`, pageVisa(v));
write('tour/index.html', pageTourIndex());
write('visa/index.html', pageVisaIndex());
write('cau-chuyen/index.html', pageStories());
for (const s of stories) write(`cau-chuyen/${s.slug}/index.html`, pageStory(s));
write('doi-ngu/index.html', pageTeam());
write('ve-chung-toi/index.html', pageAbout());
for (const ep of episodes) write(`boc-tach/${ep.slug}/index.html`, pageBocTach(ep));
if (!PROD) write('thu-ngo-mau/index.html', pageLetterTest());
write('404.html', page404());

const urls = ['/', '/tour/', ...tours.map(t => `/tour/${t.slug}/`), '/visa/', ...visas.map(v => `/visa/${v.slug}/`), '/cau-chuyen/', ...stories.map(s => `/cau-chuyen/${s.slug}/`), '/doi-ngu/', ...episodes.map(e => `/boc-tach/${e.slug}/`)];
write('robots.txt', PROD ? `User-agent: *\nAllow: /\nSitemap: ${site.domain}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n');
if (PROD) write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>${site.domain}${u}</loc></url>`).join('')}</urlset>\n`);
// Cloudflare Pages
write('_headers', `/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n/media/*\n  Cache-Control: public, max-age=2592000\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n`);
// Hosting PA (Apache)
write('.htaccess', `ErrorDocument 404 /404.html\nDirectoryIndex index.html\n<IfModule mod_expires.c>\n  ExpiresActive On\n  ExpiresByType font/woff2 "access plus 1 year"\n  ExpiresByType image/webp "access plus 30 days"\n  ExpiresByType image/svg+xml "access plus 30 days"\n  ExpiresByType text/css "access plus 1 year"\n  ExpiresByType application/javascript "access plus 1 year"\n</IfModule>\n<IfModule mod_headers.c>\n  Header set X-Content-Type-Options "nosniff"\n</IfModule>\n`);

// Production: báo đường dẫn nội bộ không có trang và trang còn dùng hình tạm (không tự sửa).
if (PROD) {
  const warn = [];
  const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.html') ? [join(d, e.name)] : []);
  for (const f of walk(dist)) {
    const h = readFileSync(f, 'utf8'), rel = f.slice(dist.length);
    if (h.includes('/media/tam/')) warn.push(`${rel}: còn hình tạm`);
    for (const [, u] of h.matchAll(/href="(\/[^"#?]*)/g)) {
      if (u.startsWith('/assets/') || u.startsWith('/media/')) continue;
      const target = join(dist, u, u.endsWith('/') ? 'index.html' : '');
      if (!existsSync(target)) warn.push(`${rel}: link tới ${u} chưa có trang`);
    }
  }
  if (warn.length) console.warn(`CHƯA SẴN SÀNG PHÁT HÀNH (${warn.length}):\n- ` + [...new Set(warn)].join('\n- '));
}
console.log(`Đã build ${urls.length + 1} trang -> dist/ (${PROD ? 'production' : 'demo'}${PIXEL ? ', có Pixel' : ''}${FORM_ENDPOINT ? ', form đã nối' : ', form chưa nối'})`);
