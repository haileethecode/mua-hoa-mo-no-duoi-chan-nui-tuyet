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
import { tours, moreTrips } from '../content/tours.mjs';
import { stories } from '../content/stories.mjs';
import { visas } from '../content/visa.mjs';
import { team } from '../content/team.mjs';
import { episodes, nextEpisodes } from '../content/boc-tach.mjs';
import { rows, info, cardImg, demoPage, snapshotDate, SHEET_ID, SHEET_TAB, intro as tourIntro, rare as rareTours } from '../content/lich.mjs';
const land = JSON.parse(readFileSync(new URL('../art/land.json', import.meta.url), 'utf8'));

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const PROD = process.env.HAYTOUR_ENV === 'production';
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
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m16 16 4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};
const logo = `<a class="logo" href="/" aria-label="Hay Tour, về trang chủ"><img class="logo__mark" src="/logo-160.png" alt="" width="40" height="40"><span class="logo__word">HAY TOUR</span></a>`;

// ---------- khung trang ----------
let MEGA;
function layout({ title, description = site.description, path = '/', body, ogImage = '/media/og-share.jpg', headerTone = 'light', contact = true, contactDest = '', jsonld = null }) {
  MEGA = MEGA || megaNav();
  const full = title ? `${title} · Hay Tour` : 'Hay Tour — Đi tour hay!';
  const pixel = PIXEL ? `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${site.pixelId}');fbq('track','PageView');</script><noscript><img height="1" width="1" style="display:none" alt="" src="https://www.facebook.com/tr?id=${site.pixelId}&ev=PageView&noscript=1"></noscript>` : `<!-- Facebook Pixel ${site.pixelId}: bật bằng HAYTOUR_PIXEL=on khi build bản chính thức -->`;
  return `<!doctype html>
<html lang="vi" data-tone="${headerTone}"${PROD ? '' : ' data-demo'}>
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
<meta name="theme-color" content="#f3eee5">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/fraunces-vietnamese-opsz-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/be-vietnam-pro-vietnamese-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/fonts.css?v=${BUILD}">
<link rel="stylesheet" href="/assets/styles.css?v=${BUILD}">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ''}
${pixel}
</head>
<body>
<a class="skip" href="#noi-dung">Bỏ qua, tới nội dung</a>
<header class="hdr" data-hdr>
  <div class="hdr__in">
    ${logo}
    ${MEGA.desktop}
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
${footer()}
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

function storyCard(s, big = false) {
  return `<a class="story${big ? ' story--big' : ''}" href="/cau-chuyen/${s.slug}/">
    <div class="story__media">${img(big ? s.img : s.thumb, { alt: '', sizes: big ? '(min-width: 900px) 60vw, 100vw' : '(min-width: 900px) 30vw, 100vw' })}</div>
    <div class="story__txt"><span class="kicker">${esc(s.kind)}</span><h3 class="story__t"${tam()}>${esc(s.title)}</h3>${big ? `<p class="story__lead"${tam()}>${esc(s.lead)}</p>` : ''}<span class="story__meta">${viDate(s.date)} · ${s.read} phút đọc</span></div>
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
    const local = tours.find(t => t.slug === (demoPage[name] || code));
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
    { id: 'hanh-trinh', label: 'Hành trình', href: '/#sap-khoi-hanh', panel: `
      <div class="mega__cols mega__cols--4">${megaTours().map(g => `<div class="mega__col"><p class="mega__h">${g.label}</p>${g.items.map(t => link(t.href, t.name + (t.local && !PROD ? ' •' : ''))).join('')}</div>`).join('')}</div>
      <a class="mega__card" href="/tour/pakistan-cung-duong-mua-xuan/">${img('canh-pakistan-hunza-thu', { alt: '', sizes: '320px' })}<span><small>Nổi bật mùa xuân</small>Pakistan, mùa hoa mơ nở dưới chân núi tuyết</span></a>
      ${demoOnly}` },
    { id: 'lich', label: 'Lịch khởi hành', href: '/#sap-khoi-hanh', panel: `
      <div class="mega__list">${ups.map(u => `<a class="mega__dep" href="${u.href === '#lien-he' ? '/#sap-khoi-hanh' : u.href}"><b>${u.dates[0]}</b><span>${esc(u.name)}</span><em>${u.price ? 'từ ' + u.price : (u.status === 'Đã đủ đoàn' ? 'Đã đủ đoàn' : 'Liên hệ')}</em></a>`).join('')}</div>
      <div class="mega__side"><p class="mega__h">Xem theo</p>${link('/#sap-khoi-hanh', 'Tất cả lịch sắp khởi hành')}${link('/#sap-khoi-hanh', 'Tour dịp Tết 2027')}${link('/#sap-khoi-hanh', 'Tour mùa hoa xuân 2027')}<p class="mega__fine">Lịch đọc từ sheet, cập nhật ${viDate(snapshotDate)}.</p></div>` },
    { id: 'cau-chuyen', label: 'Câu chuyện', href: '/cau-chuyen/', panel: `
      <div class="mega__stories">${stories.slice(0, 4).map(s => `<a class="mega__story" href="/cau-chuyen/${s.slug}/">${img(s.thumb || s.img, { alt: '', sizes: '240px' })}<span>${esc(s.title)}</span></a>`).join('')}</div>
      <div class="mega__side"><p class="mega__h">Chuyên mục</p>${link('/cau-chuyen/', 'Nhật ký hành trình')}${link('/cau-chuyen/', 'Cẩm nang trước khi đi')}${link('/#danh-gia', 'Khách nói gì')}${link('/cau-chuyen/', 'Xem tất cả câu chuyện →')}</div>` },
    { id: 'visa', label: 'Visa', href: '/visa/trung-quoc/', panel: `
      <div class="mega__cols mega__cols--4">${VISA_GROUPS.map(([g, cs]) => `<div class="mega__col"><p class="mega__h">${g}</p>${cs.map(c => c === 'Trung Quốc' ? link('/visa/trung-quoc/', c + (PROD ? '' : ' •')) : link('/#lien-he', c)).join('')}</div>`).join('')}</div>
      <div class="mega__side"><p class="mega__h">Cần visa gấp?</p><p class="mega__fine">Chụp hộ chiếu gửi qua Zalo, nhân viên soát hồ sơ giúp.</p>${link(site.zalo, 'Nhắn Zalo cho phòng visa →', ' target="_blank" rel="noopener"')}</div>
      ${PROD ? '' : '<p class="mega__note">Demo: chỉ Visa Trung Quốc có trang mẫu; danh sách nước lấy theo web cũ của chị.</p>'}` },
    { id: 've', label: 'Về Hay Tour', href: '/doi-ngu/', panel: `
      <div class="mega__cols mega__cols--3">
        <div class="mega__col"><p class="mega__h">Chúng tôi</p>${link('/#thu-ngo', 'Thư ngỏ của CEO')}${link('/#ho-tro', 'Hay Tour lo cho quý khách những gì')}${link('/#dong-hanh', 'Những người đồng hành')}${link('/doi-ngu/', 'Đội ngũ Hay Tour')}${link('/#ban-do', 'Hay Tour đã đưa khách tới đâu')}</div>
        <div class="mega__col"><p class="mega__h">Khách nói</p>${link('/#danh-gia', 'Đánh giá trên Google Maps')}${link('/#doan-da-di', 'Những đoàn đã đi')}${link(site.facebook, 'Facebook Hay Tour', ' target="_blank" rel="noopener"')}</div>
        <div class="mega__col"><p class="mega__h">Liên hệ</p><a href="tel:${site.hotlineTel}">Hotline ${site.hotline}</a>${link(site.zalo, 'Nhắn Zalo', ' target="_blank" rel="noopener"')}<span class="mega__fine"${site.address ? '' : tam()}>${esc(site.address || site.addressNote)}</span></div>
      </div>` },
  ];
  const desktop = `<nav class="hdr__nav mega" aria-label="Chính" data-mega>
      ${items.map(it => `<div class="mega__item" data-mega-item>
        <a class="mega__top" href="${it.href}" aria-expanded="false" aria-controls="mega-${it.id}">${it.label}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></a>
        <div class="mega__panel" id="mega-${it.id}"><div class="mega__in">${it.panel}</div></div>
      </div>`).join('')}
      <a class="mega__top mega__plain" href="#lien-he">Liên hệ</a>
    </nav>`;
  const mobile = items.map((it, i) => `<details class="mmenu" style="--i:${i}"><summary>${it.label}</summary><div class="mmenu__in">${it.panel}</div></details>`).join('') + `<a href="#lien-he" style="--i:${items.length}">Liên hệ</a>`;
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
    const local = tours.find(t => t.slug === (demoPage[e.name] || e.code));
    const imgName = cardImg[e.code] || cardImg[e.name] || null;
    const min = e.prices.length ? Math.min(...e.prices) : 0;
    return { ...e, info: info[e.code] || ['', ''], href: local ? `/tour/${local.slug}/` : '#lien-he', local, img: imgName, price: min ? min.toLocaleString('vi-VN') + 'đ' : '' };
  });
}

function landPath(W, H) {
  const x = lon => ((lon + 180) / 360 * W).toFixed(1), y = lat => ((84 - lat) / (84 + 68) * H).toFixed(1);
  return land.rings.filter(r => r.some(([, la]) => la > -68)).map(r => 'M' + r.map(([lo, la]) => `${x(lo)},${y(Math.max(la, -68))}`).join('L') + 'Z').join('');
}

function pageHome() {
  const h = home.hero, L = home.letter, M = home.map;
  const frames = h.frames.map(f => { const t = tours.find(t => t.slug === f.tour); return { ...f, t, href: t ? `/tour/${t.slug}/` : '/#sap-khoi-hanh', label: f.name || (t ? t.name : f.tour) }; });
  const tabs = [...new Map(frames.map(f => [f.tour, f])).values()];
  const deps = upcoming(99).map(d => ({ ...d, sure: d.status === 'Đã đủ đoàn' || d.status === 'Đang nhận khách', hot: /hokkaido-tet|nam-cuc/.test(d.code || '') || /Pakistan|Giang Tây|Tây An/.test(d.name) }));
  const dests = [...new Set(deps.map(d => d.local ? d.local.name : d.info[0]).filter(Boolean))];
  const W = 1000, H = 500;
  const px = (la, lo) => [((lo + 180) / 360 * W).toFixed(1), ((84 - la) / 152 * H).toFixed(1)];
  const body = `
<div class="opening" data-opening>
<section class="hero hero--home hero--show" data-hero data-show style="--per:${h.perImage}ms" aria-roledescription="trình chiếu" aria-label="Hành trình nổi bật">
  <div class="hero__media show__media" data-hero-media>
    ${frames.map((f, i) => `<figure class="show__img show__img--${f.zoom}${i === 0 ? ' is-on' : ''}" data-f="${i}" data-tour="${f.tour}" data-href="${f.href}"${f.unsure && !PROD ? ` data-unsure="${esc(f.unsure)}"` : ''}>${img(f.img, { alt: f.alt, eager: i === 0, pos: f.pos })}</figure>`).join('\n    ')}
    <span class="hero__veil" aria-hidden="true"></span>
  </div>
  <div class="show__copies">
    <h1 class="show__brand">${h.brand.map(brandLine).join('')}</h1>
    <div class="show__stack">
    ${frames.map((f, i) => `<div class="show__copy${i === 0 ? ' is-on' : ''}" data-copy="${i}"${i ? ' aria-hidden="true"' : ''}>
      <p class="h-hero show__tag"${f.fixed ? '' : tam()}>${f.tag.map((l, k) => `<span class="line"><span class="line__in" style="--d:${k}">${esc(l)}</span></span>`).join('')}</p>
    </div>`).join('\n    ')}
    </div>
    <div class="hero__cta">
      <a class="btn btn--light" href="${frames[0].href}" data-show-link>Xem hành trình ${icon.arrow}</a>
      <a class="btn btn--glass" data-hero-zalo href="${site.zalo}" target="_blank" rel="noopener" data-track="zalo">${icon.zalo}Nhắn Zalo</a>
    </div>
  </div>
  <div class="show__tabs" role="tablist" aria-label="Chọn hành trình">
    ${tabs.map((f, i) => `<button class="show__tab" type="button" role="tab" data-tab="${f.tour}" aria-selected="${i === 0}"><span class="show__name">${esc(f.label)}</span><i class="show__bar" aria-hidden="true"></i></button>`).join('')}
    <button class="show__pause" type="button" data-show-pause aria-label="Dừng ảnh chạy" aria-pressed="false">${icon.pause}</button>
  </div>
  <form class="finder" action="/#sap-khoi-hanh" data-finder role="search" aria-label="Tìm hành trình">
    <label class="finder__f"><span>Điểm đến</span><select name="den"><option value="">Mọi nơi</option>${dests.map(d => `<option>${esc(d)}</option>`).join('')}</select></label>
    <label class="finder__f"><span>Tháng đi</span><select name="thang"><option value="">Tháng nào cũng được</option>${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">Tháng ${i + 1}</option>`).join('')}</select></label>
    <button class="finder__go" type="submit">${icon.search}<span>Tìm hành trình</span></button>
  </form>
  <span class="hero__dim" aria-hidden="true"></span>
</section>

<section class="lt lt--c letter--photo" id="thu-ngo" aria-labelledby="letter-h">
  <div class="lt-c">
    <div class="lt-c__col">
      <p class="eyebrow lt-c__eye" id="letter-h">${L.eyebrow}</p>
      <p class="lt__hello" data-words${tam()}>${esc(L.hello)}</p>
      ${L.paras.map((p, i) => `<p data-words${i === 0 && L.firstFixed ? '' : tam()}>${esc(p)}</p>`).join('')}
      <p class="lt__sign"><span class="letter__role">${esc(L.role)}</span><span class="sig">${esc(L.sign)}</span></p>
      <p class="slot-note slot-note--inline" data-slot>Chưa có thư thật của anh Trường: câu đầu do chị chốt, phần còn lại viết tạm. <a href="/thu-ngo-mau/">Xem lại 4 mẫu →</a></p>
    </div>
  </div>
</section>
</div>

<section class="deps" id="sap-khoi-hanh" aria-labelledby="deps-h" data-deps data-sheet="${SHEET_ID}" data-sheet-tab="${esc(SHEET_TAB)}">
  <div class="wrap deps__head">
    <h2 class="h-section" id="deps-h">${home.departures.title}</h2>
    <div class="deps__tabs" role="tablist" aria-label="Lọc tour">${[["sure","Chắc chắn khởi hành"],["hot","Tour nổi bật"],["all","Tất cả lịch"]].map(([k, l], i) => `<button type="button" role="tab" class="deps__tab" data-deps-tab="${k}" aria-selected="${i === 0}">${l}</button>`).join('')}</div>
  </div>
  <p class="wrap slot-note slot-note--inline" data-slot>Đọc từ sheet "Hay Tour: Lịch tour trên web" (chỉ đọc), bản chụp ${viDate(snapshotDate)}. Tour chưa có ảnh đoàn: hình tạm. "Chắc chắn khởi hành" đang hiểu là trạng thái "Đã đủ đoàn" hoặc "Đang nhận khách": chị xác nhận giúp.</p>
  <p class="wrap deps__filter" data-filter-note hidden></p>
  <div class="wrap tgrid" data-trips>
    ${deps.map((d, i) => { const soon = (() => { const [dd, mm] = d.dates[0].split('/'); const y = +mm < 12 ? 2027 : 2026; return (new Date(`${y}-${mm}-${dd}`) - new Date(snapshotDate)) / 864e5 <= 60; })();
      const badge = d.status === 'Đã đủ đoàn' ? '<span class="tc__hot tc__hot--full">Đã đủ đoàn</span>' : soon ? '<span class="tc__hot">Sắp khởi hành</span>' : rareTours.includes(d.code) ? '<span class="tc__hot tc__hot--rare">Tour độc lạ</span>' : '';
      const line = d.local ? d.local.titleLines.join(' ') : (tourIntro[d.code] || '');
      return `<article class="tc" data-trip data-sure="${d.sure ? 1 : 0}" data-hot="${d.hot ? 1 : 0}" data-region="${esc(d.local ? d.local.name : d.info[0])}" data-months="${[...new Set(d.dates.map(x => +x.slice(3, 5)))].join(',')}"${i >= 9 ? ' data-more' : ''}>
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
  <p class="wrap trips__empty" data-trips-empty hidden>Chưa có chuyến khớp. <a href="#lien-he">Nhờ Hay Tour thiết kế riêng</a>.</p>
</section>

<section class="world" id="ban-do" aria-labelledby="world-h">
  <div class="wrap">
    <h2 class="h-section" id="world-h"${tam()}>${M.title}</h2>
    <figure class="world__map">
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Bản đồ thế giới, chấm những nơi Hay Tour đã đưa khách tới">
        <path class="world__land" d="${landPath(W, H)}"/>
        ${M.continents.map((c, ci) => c.places.map(([n, la, lo]) => { const [x, y] = px(la, lo); return `<circle class="world__dot" data-c="${ci}" cx="${x}" cy="${y}" r="4"><title>${esc(n)}</title></circle>`; }).join('')).join('')}
      </svg>
    </figure>
    <div class="world__list">
      ${M.continents.map((c, ci) => `<div class="world__col" data-c="${ci}"><h3>${esc(c.name)} <small>${c.places.length}</small></h3><p>${c.places.map(p => esc(p[0])).join(', ')}</p></div>`).join('')}
    </div>
    <p class="slot-note slot-note--inline" data-slot>Danh sách theo tab "Danh sách tour" của sheet. Cần danh sách 120+ nước nếu muốn hiện đủ.</p>
  </div>
</section>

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
  const body = `
<section class="hero hero--tour" data-hero aria-label="${esc(t.name)}">
  <div class="hero__media" data-hero-media>${img(t.hero, { alt: t.hero.startsWith('tam/') ? 'Chỗ đặt ảnh/video nền thật' : `Đoàn khách Hay Tour, hành trình ${t.name}`, eager: true, pos: '50% 45%' })}<span class="hero__veil" aria-hidden="true"></span></div>
  <div class="hero__copy hero__copy--left">
    <p class="eyebrow">${esc(t.region)} · ${esc(t.days)}</p>
    ${heroLines(t.titleLines)}
    <p class="hero__sub"${tam()}>${esc(t.sub)}</p>
  </div>
  <dl class="facts">
    <div><dt>Thời gian</dt><dd>${esc(t.days)}</dd></div>
    <div><dt>Khởi hành</dt><dd>${esc(t.from)}</dd></div>
    <div><dt>Hành trình</dt><dd>${esc(t.route)}</dd></div>
    <div><dt>Giá</dt><dd>${t.price ? `từ ${esc(t.price)}` : 'Liên hệ'}</dd></div>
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
  <div class="hero__media" data-hero-media>${img(v.img, { alt: 'Đoàn khách Hay Tour ở Trung Quốc', eager: true, pos: '50% 40%' })}<span class="hero__veil" aria-hidden="true"></span></div>
  <div class="hero__copy hero__copy--left"><p class="eyebrow">Visa</p>${heroLines(v.titleLines)}<p class="hero__sub"${tam()}>${esc(v.sub)}</p>
  <div class="hero__cta"><a class="btn btn--solid" href="#lien-he" data-prefill="Visa">Nhờ Hay Tour làm visa ${icon.arrow}</a></div></div>
</section>
<section class="vfacts" aria-label="Thông tin nhanh"><dl class="wrap vfacts__grid">${v.facts.map(f => `<div><dt>${esc(f.k)}</dt><dd${/Cần xác nhận/i.test(f.v) ? tam() : ''}>${esc(f.v)}</dd></div>`).join('')}</dl></section>
<section class="kinds" aria-labelledby="kinds-h"><div class="wrap"><h2 class="h-section" id="kinds-h">Chọn đúng loại visa</h2>
  <div class="kinds__grid">${v.kinds.map(k => `<article class="kind"><span class="kicker">${esc(k.tag)}</span><h3 class="kind__t">${esc(k.title)}</h3><p>${esc(k.line)}</p></article>`).join('')}</div></div></section>
<section class="docs" aria-labelledby="docs-h"><div class="wrap docs__grid">
  <div><h2 class="h-section" id="docs-h">Hồ sơ cần chuẩn bị</h2><p class="lede">Chụp gửi qua Zalo trước, nhân viên soát giúp.</p><p class="slot-note slot-note--inline" data-slot>Toàn bộ yêu cầu hồ sơ cần phòng visa kiểm tra lại</p></div>
  <ol class="docs__list">${v.docs.map(d => `<li><h3>${esc(d.t)}</h3><p${/Cần xác nhận/i.test(d.d) ? tam() : ''}>${esc(d.d)}</p></li>`).join('')}</ol>
</div></section>
<section class="steps" aria-labelledby="steps-h"><div class="wrap"><h2 class="h-section" id="steps-h">Bốn bước, Hay Tour đi cùng</h2>
  <ol class="steps__grid">${v.steps.map(s => `<li class="step"><span class="step__n">${s.n}</span><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></li>`).join('')}</ol></div></section>
<section class="faq" aria-labelledby="faq-h"><div class="wrap faq__grid"><h2 class="h-section" id="faq-h">Khách thường hỏi</h2>
  <div class="acc">${v.faq.map(f => `<details class="acc__i"><summary>${esc(f.q)}${icon.plus}</summary><p>${esc(f.a)}</p></details>`).join('')}</div></div></section>`;
  return layout({ title: `Visa ${v.country}`, description: `Làm visa ${v.country} cùng Hay Tour: hồ sơ cần chuẩn bị, các bước và câu hỏi thường gặp.`, path: `/visa/${v.slug}/`, body, headerTone: 'light', contactDest: 'Visa',
    jsonld: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: v.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) } });
}

// ---------- CÂU CHUYỆN ----------
// ---------- BÓC TÁCH DI SẢN ----------
// Sơ đồ tự vẽ (không dùng ảnh mạng). Mỗi lớp là một tấm SVG riêng, đặt chồng trong không gian 3D.
// Phóng to phần phòng bên trong cho dễ nhìn: sơ đồ minh họa, không đúng tỉ lệ.
const PYR = { l: 40, r: 960, b: 605, apex: [500, 22] };
function pyramidPlanes() {
  const { l, r, b } = PYR; const [ax, ay] = PYR.apex;
  const tri = (inset) => { const k = inset; return `M${l + k * 1.7} ${b - k * .35}L${ax} ${ay + k * 1.25}L${r - k * 1.7} ${b - k * .35}Z`; };
  const outline = `<path class="bt-ghost" d="${tri(0)}"/>`;
  // lõi: bậc đá
  const steps = 15, x0 = l + 30, y0 = b - 6, top = ay + 50, dy = (y0 - top) / steps, dx = (ax - x0) / (steps + 1);
  const left = [[x0, y0]];
  for (let i = 0; i < steps; i++) { const x = x0 + i * dx, y = y0 - (i + 1) * dy; left.push([x, y], [x + dx, y]); }
  const pts = [...left, ...left.slice().reverse().map(([x, y]) => [2 * ax - x, y])];
  const corePath = 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z';
  let courses = ''; for (let i = 1; i < steps; i++) { const y = y0 - i * dy; const half = ax - (x0 + i * dx); courses += `<line x1="${(ax - half).toFixed(1)}" y1="${y.toFixed(1)}" x2="${(ax + half).toFixed(1)}" y2="${y.toFixed(1)}"/>`; }
  let joints = ''; for (let i = 0; i < steps; i++) { const ya = y0 - i * dy, yb = ya - dy; const half = ax - (x0 + i * dx); const n = Math.max(2, Math.round(half / 34)); for (let j = 1; j < 2 * n; j++) { const x = ax - half + (j + (i % 2 ? .5 : 0)) * (half / n); if (x < ax + half - 4) joints += `<line x1="${x.toFixed(1)}" y1="${ya.toFixed(1)}" x2="${x.toFixed(1)}" y2="${yb.toFixed(1)}"/>`; } }
  // hành lang + phòng (phóng to)
  const gal = `M298 528L300 478L498 382L496 432Z`;
  const galRibs = Array.from({ length: 7 }, (_, i) => { const t = (i + 1) / 8; const x1 = 300 + t * 198, y1 = 478 - t * 96; return `<line x1="${x1.toFixed(1)}" y1="${(y1 + 6 + i * 0).toFixed(1)}" x2="${(x1 - 1).toFixed(1)}" y2="${(y1 + 44).toFixed(1)}"/>`; }).join('');
  const passages = `<path class="bt-pass" d="M92 540L262 600M262 600L298 528"/><path class="bt-pass" d="M300 503L180 548"/>`;
  const room = { x: 498, y: 362, w: 92, h: 44 };
  const relieve = Array.from({ length: 5 }, (_, i) => { const y = room.y - 6 - (i + 1) * 15; return `<rect class="bt-cell" x="${room.x - 2}" y="${y}" width="${room.w + 4}" height="11"/><rect class="bt-beam" x="${room.x - 6}" y="${y + 11}" width="${room.w + 12}" height="4"/>`; }).join('');
  const gableY = room.y - 6 - 5 * 15;
  const planes = [
    { id: 'vo', svg: `${outline}<path class="bt-solid" d="${tri(0)}"/><path class="bt-fill bt-fill--casing" fill-rule="evenodd" d="${tri(0)} ${tri(16)}"/><path class="bt-shine" d="M${l + 6} ${b - 2}L${ax} ${ay + 4}"/>`, label: [22, 38] },
    { id: 'loi', svg: `${outline}<path class="bt-fill bt-fill--core" d="${corePath}"/><g class="bt-lines">${courses}${joints}</g>`, label: [70, 74] },
    { id: 'hanh-lang', svg: `${outline}${passages}<path class="bt-fill bt-fill--gal" d="${gal}"/><g class="bt-lines bt-lines--strong">${galRibs}</g>`, label: [34, 66] },
    { id: 'phong-vua', svg: `${outline}<rect class="bt-fill bt-fill--room" x="${room.x}" y="${room.y}" width="${room.w}" height="${room.h}"/><rect class="bt-sarc" x="${room.x + 52}" y="${room.y + 28}" width="26" height="12"/>`, label: [62, 62] },
    { id: 'giam-tai', svg: `${outline}<g class="bt-fill--relieve">${relieve}</g><path class="bt-fill bt-fill--gable" d="M${room.x - 6} ${gableY}L${room.x + room.w / 2} ${gableY - 26}L${room.x + room.w + 6} ${gableY}Z"/>`, label: [62, 44] },
  ];
  return planes;
}

function pageBocTach(ep) {
  const planes = pyramidPlanes();
  const L = ep.layers;
  const stage = `<div class="bt-stage" data-bt-stage data-active="0">
    <div class="bt-sky" aria-hidden="true"></div>
    <div class="bt-stack" data-bt-stack>
      ${planes.map((p, i) => `<div class="bt-plane" data-plane="${i + 1}" style="--i:${i}">
        <svg viewBox="0 0 1000 620" role="img" aria-label="${esc(L[i].name)}"><g>${p.svg}</g></svg>
        <button class="bt-tag" type="button" data-goto="${i + 1}" style="left:${p.label[0]}%;top:${p.label[1]}%"><b>${i + 1}</b><span>${esc(L[i].name)}</span></button>
      </div>`).join('')}
    </div>
    <div class="bt-hud">
      <div class="bt-meter" aria-hidden="true"><span>Tầng <b data-bt-n>0</b>/${L.length}</span><i><em data-bt-bar></em></i></div>
      <button class="bt-toggle" type="button" data-bt-toggle aria-pressed="false"><span class="bt-toggle__a">Tách ra</span><span class="bt-toggle__b">Lắp lại</span></button>
    </div>
    <p class="bt-scale"${tam()}>Sơ đồ minh họa, các phòng bên trong được phóng to cho dễ nhìn.</p>
  </div>`;
  const card = (l) => `<article class="bt-card" id="lop-${l.n}" data-bt-card="${l.n}">
    <p class="bt-card__no">Lớp ${l.n}<span>/${L.length}</span> · <i>${esc(l.en)}</i></p>
    <h2 class="bt-card__t">${esc(l.name)}</h2>
    <p class="bt-big"${tam()}><b>${esc(l.big.value)}</b> <span>${esc(l.big.unit)}</span><small>${esc(l.big.compare)}</small></p>
    <dl class="bt-dl">
      <div><dt>Kích thước, số đo</dt><dd${tam()}>${esc(l.size)}</dd></div>
      <div><dt>Cấu tạo, vật liệu</dt><dd${tam()}>${esc(l.build)}</dd></div>
      <div><dt>Tác dụng</dt><dd${tam()}>${esc(l.use)}</dd></div>
      <div><dt>Lịch sử</dt><dd${tam()}>${esc(l.history)}</dd></div>
    </dl>
  </article>`;
  const body = `
<article class="bt" data-bt>
  <header class="bt-head wrap">
    <p class="eyebrow"><a href="/cau-chuyen/">Câu chuyện</a> · ${esc(ep.kicker)}</p>
    <h1 class="bt-h1">${esc(ep.title)}<span>${esc(ep.place)}</span></h1>
    <p class="bt-lead"${tam()}>${esc(ep.lead)}</p>
    <dl class="bt-facts">${ep.overview.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd${tam()}>${esc(v)}</dd></div>`).join('')}</dl>
    <p class="bt-hint">Cuộn xuống để bóc từng lớp, hoặc chạm vào số trên hình.</p>
  </header>
  <section class="bt-body wrap" aria-label="Năm lớp của kim tự tháp">
    ${stage}
    <div class="bt-cards">
      ${L.map(card).join('')}
      <article class="bt-card bt-card--end" data-bt-card="${L.length + 1}">
        <p class="bt-card__no">Lớp cuối</p>
        <h2 class="bt-card__t">Đứng trước nó, ngước lên</h2>
        <p class="bt-end"${tam()}>Hình vẽ chỉ kể được một phần. Đứng dưới chân tháp, chạm tay vào khối đá dưới nắng Giza mới thấy hết nó lớn cỡ nào. Hay Tour đưa quý khách tới tận nơi, có người dẫn đường kể tiếp phần còn lại.</p>
        <p class="bt-tour"><b>${esc(ep.tour.name)}</b><span${tam()}>${esc(ep.tour.when)}</span></p>
        <div class="bt-cta">
          <a class="btn btn--solid" href="#lien-he" data-prefill="${esc(ep.tour.dest)}">Đứng trước nó trong tour Ai Cập của Hay Tour ${icon.arrow}</a>
          <a class="btn btn--line" href="${site.zalo}" target="_blank" rel="noopener" data-track="zalo">${icon.zalo}Hỏi qua Zalo</a>
        </div>
      </article>
    </div>
  </section>
  <section class="bt-next wrap" aria-labelledby="bt-next-h">
    <h2 class="bt-next__h" id="bt-next-h">Những tập sau</h2>
    <ul class="bt-next__list">${nextEpisodes.map((e, i) => `<li><span>Tập ${i + 2}</span><b>${esc(e.title)}</b><i>${esc(e.place)}</i></li>`).join('')}</ul>
    ${PROD ? '' : `<p class="slot-note slot-note--inline">Demo: danh sách tập sau theo brief, chỉ giữ nơi Hay Tour đang có tour.</p>`}
  </section>
  ${PROD ? '' : `<aside class="bt-check wrap" aria-label="Ghi chú cho chị duyệt"><h2>Chỗ cần chị duyệt</h2><ol>${ep.check.map(c => `<li>${esc(c)}</li>`).join('')}</ol></aside>`}
</article>`;
  const jsonld = { '@context': 'https://schema.org', '@type': 'Article', headline: ep.seoTitle, description: ep.seoDesc, inLanguage: 'vi', about: { '@type': 'LandmarksOrHistoricalBuildings', name: 'Kim tự tháp Khufu', address: ep.place }, publisher: { '@type': 'TravelAgency', name: 'Hay Tour', url: site.domain, telephone: site.hotline }, mainEntityOfPage: `${site.domain}/boc-tach/${ep.slug}/` };
  return layout({ title: ep.seoTitle, description: ep.seoDesc, path: `/boc-tach/${ep.slug}/`, body, headerTone: 'ink', contactDest: ep.tour.dest, jsonld });
}

function pageStories() {
  const body = `
<section class="mast wrap" aria-labelledby="mast-h">
  <p class="eyebrow">Câu chuyện</p>
  <h1 class="h-mast" id="mast-h"${tam()}>Chuyện dọc đường</h1>
  <p class="lede"${tam()}>Nhật ký đoàn, cẩm nang, và những điều chỉ người đi rồi mới kể.</p>
</section>
<section class="wrap feed" aria-label="Bài viết">
  ${storyCard(stories[0], true)}
  <div class="feed__grid">${stories.slice(1).map(s => storyCard(s)).join('')}</div>
</section>`;
  return layout({ title: 'Câu chuyện', path: '/cau-chuyen/', body, headerTone: 'ink' });
}
function pageStory(s) {
  const tour = tours.find(t => t.slug === s.tour);
  const others = stories.filter(x => x.slug !== s.slug).slice(0, 3);
  const block = b => b.p ? `<p${tam()}>${esc(b.p)}</p>` : b.h ? `<h2>${esc(b.h)}</h2>` : b.quote ? `<blockquote class="pull"${tam()}>${esc(b.quote)}</blockquote>` : b.img ? `<figure class="art__fig${b.wide ? ' art__fig--wide' : ''}">${img(b.img, { alt: b.alt, sizes: b.wide ? '100vw' : '(min-width: 900px) 720px, 100vw' })}</figure>` : '';
  const body = `
<article class="art">
  <header class="art__head wrap">
    <p class="eyebrow"><a href="/cau-chuyen/">Câu chuyện</a> · ${esc(s.kind)}</p>
    <h1 class="h-art"${tam()}>${esc(s.title)}</h1>
    <p class="art__lead"${tam()}>${esc(s.lead)}</p>
    <p class="art__meta">${viDate(s.date)} · ${s.read} phút đọc</p>
  </header>
  <figure class="art__hero" data-hero-media>${img(s.img, { alt: '', eager: true, sizes: '100vw' })}</figure>
  <div class="art__body">${s.body.map(block).join('\n')}</div>
  ${tour ? `<aside class="art__tour wrap"><a class="tourlink" href="/tour/${tour.slug}/"><div class="tourlink__media">${img(tour.card, { alt: '', sizes: '200px' })}</div><div><span class="kicker">Hành trình trong bài</span><strong>${esc(tour.name)}</strong><span>${esc(tour.days)} ${icon.arrow}</span></div></a></aside>` : ''}
</article>
<section class="more wrap" aria-labelledby="more-h"><h2 class="h-section" id="more-h">Đọc tiếp</h2><div class="feed__grid">${others.map(o => storyCard(o)).join('')}</div></section>`;
  return layout({ title: s.title, description: s.lead, path: `/cau-chuyen/${s.slug}/`, body, headerTone: 'ink', ogImage: s.img.startsWith('tam/') ? '/media/og-share.jpg' : `/media/${s.img}-1280.webp`,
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
write('cau-chuyen/index.html', pageStories());
for (const s of stories) write(`cau-chuyen/${s.slug}/index.html`, pageStory(s));
write('doi-ngu/index.html', pageTeam());
for (const ep of episodes) write(`boc-tach/${ep.slug}/index.html`, pageBocTach(ep));
if (!PROD) write('thu-ngo-mau/index.html', pageLetterTest());
write('404.html', page404());

const urls = ['/', ...tours.map(t => `/tour/${t.slug}/`), ...visas.map(v => `/visa/${v.slug}/`), '/cau-chuyen/', ...stories.map(s => `/cau-chuyen/${s.slug}/`), '/doi-ngu/', ...episodes.map(e => `/boc-tach/${e.slug}/`)];
write('robots.txt', PROD ? `User-agent: *\nAllow: /\nSitemap: ${site.domain}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n');
if (PROD) write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>${site.domain}${u}</loc></url>`).join('')}</urlset>\n`);
// Cloudflare Pages
write('_headers', `/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n/media/*\n  Cache-Control: public, max-age=2592000\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n`);
// Hosting PA (Apache)
write('.htaccess', `ErrorDocument 404 /404.html\nDirectoryIndex index.html\n<IfModule mod_expires.c>\n  ExpiresActive On\n  ExpiresByType font/woff2 "access plus 1 year"\n  ExpiresByType image/webp "access plus 30 days"\n  ExpiresByType image/svg+xml "access plus 30 days"\n  ExpiresByType text/css "access plus 1 year"\n  ExpiresByType application/javascript "access plus 1 year"\n</IfModule>\n<IfModule mod_headers.c>\n  Header set X-Content-Type-Options "nosniff"\n</IfModule>\n`);

console.log(`Đã build ${urls.length + 1} trang -> dist/ (${PROD ? 'production' : 'demo'}${PIXEL ? ', có Pixel' : ''}${FORM_ENDPOINT ? ', form đã nối' : ', form chưa nối'})`);
