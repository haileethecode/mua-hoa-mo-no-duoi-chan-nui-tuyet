# Thư ngỏ dạng phong thư: hướng dẫn làm (chị HKT đã OK ngày 21/12/2026)

Viết cho Dot (ChatGPT) để làm lại y như vậy trong bản ghép.

Mã gốc nằm trên nhánh `claude/trang-chu-6-canh`, thư mục `site/`:
- HTML: `scripts/build.mjs`, mục `<section class="env" id="thu-ngo">` (trang chủ) và hàm `pageAbout()` (trang `/ve-chung-toi/`)
- CSS: `src/styles.css`, khối "THƯ NGỎ DẠNG PHONG THƯ"
- JS: `src/main.js`, khối "thư ngỏ phong thư"

Ảnh chụp mẫu nằm cạnh file này:
- `2112-env-d.png`: máy tính
- `2112-env-m.png`: điện thoại
- `2112-about-d.png`: trang Về chúng tôi

## 1. Chị muốn gì
1. Mục thư ngỏ trên trang chủ là **một phong thư, lá thư lộ ra một nửa**. Khách bấm vào thì **đọc thư đầy đủ ở trang VỀ CHÚNG TÔI**.
2. Phần lộ ra là **đúng đoạn đầu**: "Thư ngỏ", "Gửi quý khách," rồi "Tôi là Trần Văn Trường. Gần 20 năm làm nghề dẫn đoàn quốc tế, tôi đã có dịp đặt chân đến hơn 120 quốc gia và vùng lãnh thổ. Tôi đã nghe đá kể chuyện ngàn năm, đã thấy hoa mơ nở dưới chân núi tuyết và từng đứng lặng giữa lục địa trắng." Đoạn thứ hai chỉ hé mờ rồi khuất vào trong phong bì.
3. Trên máy tính: **phong thư chuẩn, to, vuông**. Thân phong bì là hình vuông, cạnh bằng bề ngang (700px).
4. **Hiệu ứng giấy như giấy phong bì thật**: có vân sợi và hạt giấy, có nếp gấp của hai cánh bên và cánh dưới, cánh trên mở ra phía sau lá thư.
5. **Có tem, trên tem có logo Hay Tour**:
   - tem răng cưa, ảnh Hunza;
   - logo tròn `/logo-160.png` ở góc trên trái;
   - chữ "HAY TOUR" ở dưới;
   - cạnh tem có dấu bưu điện tròn "TP.HCM".
6. Không dùng ảnh chân dung anh Trường cho tới khi chị gửi ảnh gốc. Ảnh có băng rôn Melbourne chưa rõ nguồn.

## 2. Cấu trúc (từ sau ra trước, xếp chồng trong `.env__stage`)
| Lớp | Class | Vai trò |
|---|---|---|
| 1 | `.env__back` | Mặt trong phong bì: vuông, nằm sát đáy stage, màu giấy sẫm hơn |
| 2 | `.env__flap` | Cánh trên đã mở: tam giác nhọn lên, nằm ngay trên `.env__back` |
| 3 | `.env__paper` | Lá thư: nền kem có dòng kẻ mờ và hạt giấy. Chứa eyebrow, lời chào, đoạn 1 (đậm), đoạn 2 (`--ghost`, mờ 45%) |
| 4 | `.env__front` | Mặt trước: vuông, khoét chữ V ở mép trên (`clip-path`, sâu `--notch` 170px). Chứa SVG nếp gấp, "Gửi quý khách" (chữ viết tay), "Từ: Trần Văn Trường · HAY TOUR", tem, dấu bưu điện |

- Cả khối nằm trong `<a href="/ve-chung-toi/#thu-ngo">`, nên bấm chỗ nào trên phong thư cũng mở thư đầy đủ. Bên dưới có nút "Đọc thư đầy đủ →" viền `#7CD100`.
- Vân giấy là SVG `feTurbulence` nhúng thẳng trong CSS (`--grain`, `--fiber`), không tải ảnh ngoài.

## 3. Ba điều bắt buộc đúng
- **Chiều cao tự tính (JS `fit`)**: `--h` bằng vị trí cuối đoạn 1 cộng 22px cộng chiều cao mặt trước. Nhờ vậy mép trên mặt trước luôn nằm ngay dưới chữ "lục địa trắng." trên mọi màn hình. Không đặt cứng chiều cao.
- **Máy tính (≥900px)**: `--front` bằng bề ngang stage, tức phong bì vuông. **Điện thoại**: mặt trước cao 230px, khoét V 70px, chữ địa chỉ canh trái, tem nhỏ 64×80, ẩn dấu bưu điện.
- **Chuyển động**: khi cuộn tới (IntersectionObserver, ngưỡng 0.35), lá thư trượt từ `translateY(42%)` lên 0 trong 0.9s. Rê chuột thì thư nhô thêm 14px. Máy bật giảm chuyển động thì thư đứng yên. Không có JS thì thư vẫn hiện đủ.

## 4. Trang Về chúng tôi (`/ve-chung-toi/`)
- Toàn văn thư, lấy từ `content/home.mjs` → `letter`, không sửa chữ nào.
- Hiển thị theo kiểu C đã duyệt: ảnh `canh-pakistan-hunza-thu` ghim làm nền, chữ sáng dần theo cuộn, chữ ký "CEO Hay Tour / Trần Văn Trường".
- Cuối trang có nút "Đội ngũ HAY TOUR" và "Xem lịch khởi hành".
- Menu "Về Hay Tour → Thư ngỏ của CEO" trỏ tới `/ve-chung-toi/#thu-ngo`.

## 5. Màu
| Phần | Màu |
|---|---|
| Nền mục | `var(--paper)`, Lá non `#e9f0e4` ở giao diện Sáng |
| Mặt trước | `#efe5cf` → `#f6eedd` |
| Mặt trong | `#d6c8aa` → `#e2d6bb` |
| Cánh trên | `#d0c09f` → `#e0d3b6` |
| Lá thư | `#fffdf6` → `#fbf6ea`, chữ `#142719`, cụm nhấn nghiêng `#2f6e12` |
| Dấu bưu điện | nâu đỏ mờ `rgba(124,58,30,.45)` |

## 6. Mã nguồn để chép

### HTML (template trong build.mjs; `L` = home.letter, `img()` = helper ảnh webp)
```html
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
```

### CSS
```css
/* ================= THƯ NGỎ DẠNG PHONG THƯ (trang chủ, 21/12) =================
   Lá thư rút ra nửa chừng, lộ đúng đoạn đầu; bấm vào đọc trọn ở /ve-chung-toi/.
   Máy tính: phong bì vuông khổ lớn (thân vuông = bề ngang, JS đặt --front). Giấy có vân sợi (SVG nhiễu). */
.env { --grain: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .32 0 0 0 0 .26 0 0 0 0 .16 0 0 0 .3 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  --fiber: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='f'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.012 .09' numOctaves='2' seed='7'/%3E%3CfeColorMatrix values='0 0 0 0 .4 0 0 0 0 .33 0 0 0 0 .2 0 0 0 .16 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23f)'/%3E%3C/svg%3E");
  padding-block: clamp(64px, 9vw, 120px); background: var(--paper); overflow: hidden; }
.env__link { display: block; width: min(700px, calc(100% - 32px)); margin-inline: auto; color: inherit; text-decoration: none; }
.env__stage { --h: 900px; --front: 700px; --notch: 170px; position: relative; height: var(--h); }
.env__back, .env__flap, .env__front, .env__paper { background-blend-mode: multiply; }
.env__back { position: absolute; inset: auto 0 0 0; height: var(--front); background: var(--grain), linear-gradient(180deg, #d6c8aa, #e2d6bb 40%); border-radius: 4px; box-shadow: 0 40px 80px -36px rgba(20,39,25,.5), 0 2px 6px rgba(20,39,25,.12); }
.env__flap { position: absolute; left: 0; right: 0; bottom: calc(var(--front) - 1px); height: calc(var(--notch) + 20px); background: var(--grain), linear-gradient(0deg, #d0c09f, #e0d3b6); clip-path: polygon(0 100%, 4% 92%, 46% 6%, 50% 0, 54% 6%, 96% 92%, 100% 100%); }
.env__paper { position: absolute; left: 6%; right: 6%; top: 0; bottom: 40px; padding: clamp(26px, 4vw, 48px) clamp(22px, 5vw, 56px); color: #142719; border-radius: 2px;
  background: repeating-linear-gradient(180deg, transparent 0 35px, rgba(20,39,25,.05) 35px 36px), linear-gradient(180deg, #fffdf6, #fbf6ea);
  box-shadow: 0 1px 0 rgba(255,255,255,.8) inset, 0 10px 30px rgba(20,39,25,.16); transition: transform .9s cubic-bezier(.2,.7,.2,1); }
.env__paper::before { content: ""; position: absolute; inset: 0; background: var(--grain); opacity: .4; mix-blend-mode: multiply; pointer-events: none; }
.env__eye { margin: 0 0 10px; font: 600 12px/1 var(--sans); letter-spacing: .18em; text-transform: uppercase; color: #3f7d1a; }
.env__hello { margin: 0 0 12px; font: italic 400 clamp(20px, 2vw, 24px)/1.3 var(--serif); }
.env__p { margin: 0 0 14px; font: 380 clamp(18px, 1.7vw, 21px)/1.6 var(--serif); }
.env__p .lt__accent { color: #2f6e12; font-style: italic; }
.env__p--ghost { opacity: .45; }
.env__front { position: absolute; inset: auto 0 0 0; height: var(--front); z-index: 3; border-radius: 0 0 4px 4px;
  background: var(--fiber), var(--grain), linear-gradient(180deg, #efe5cf, #f6eedd 30%, #f3e9d4);
  clip-path: polygon(0 0, 50% var(--notch), 100% 0, 100% 100%, 0 100%); filter: drop-shadow(0 -2px 3px rgba(60,45,20,.18)); }
/* nếp gấp: hai cánh bên + cánh dưới, mỗi cánh một sắc giấy, mép gấp có bóng */
.env__folds { position: absolute; inset: 0; width: 100%; height: 100%; }
.env__fl { fill: rgba(120,95,55,.07); stroke: rgba(110,85,45,.22); stroke-width: 1; vector-effect: non-scaling-stroke; }
.env__fl--r { fill: rgba(120,95,55,.05); }
.env__fb { fill: rgba(255,250,238,.35); stroke: rgba(110,85,45,.25); stroke-width: 1.2; vector-effect: non-scaling-stroke; filter: drop-shadow(0 -2px 2px rgba(80,60,30,.12)); }
.env__to { position: absolute; left: 50%; bottom: 23%; transform: translateX(-50%); font: 400 clamp(34px, 4.4vw, 56px)/1 var(--hand); color: #142719; white-space: nowrap; }
.env__from { position: absolute; left: 50%; bottom: calc(23% - 40px); transform: translateX(-50%); font: 500 13px/1 var(--sans); letter-spacing: .06em; color: #5b5440; white-space: nowrap; }
.env__stamp { position: absolute; right: 34px; bottom: calc(100% - var(--notch) - 10px - 128px); width: 104px; height: 128px; padding: 6px; background: #fffdf7; transform: rotate(4deg); box-shadow: 0 2px 6px rgba(0,0,0,.2); outline: 2px dashed rgba(20,39,25,.28); outline-offset: -2px; border-radius: 2px; }
.env__stamp > img:first-child, .env__stamp picture img { display: block; width: 100%; height: 100%; object-fit: cover; }
.env__stamp .env__stamp-logo { position: absolute; left: 10px; top: 10px; width: 34px; height: 34px; border-radius: 50%; background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,.35); }
.env__stamp i { position: absolute; left: 0; right: 0; bottom: 12px; text-align: center; font: 700 9px/1 var(--sans); letter-spacing: .14em; color: #fff; font-style: normal; text-shadow: 0 1px 3px rgba(0,0,0,.6); }
.env__post { position: absolute; right: 112px; bottom: calc(100% - var(--notch) - 10px - 110px); width: 84px; height: 84px; border: 2px solid rgba(124,58,30,.42); border-radius: 50%; display: grid; place-items: center; font: 700 12px/1 var(--sans); letter-spacing: .1em; color: rgba(124,58,30,.55); transform: rotate(-14deg); }
.env__cta { display: table; margin: 34px auto 0; padding: 14px 26px; border: 2px solid #7cd100; border-radius: 999px; font: 600 16px/1 var(--sans); color: var(--ink); transition: background .25s, color .25s; }
.env__cta i { font-style: normal; display: inline-block; transition: transform .25s; }
.env.js-env .env__paper { transform: translateY(42%); }
.env.js-env.is-in .env__paper { transform: translateY(0); }
.env.js-env.is-in .env__link:hover .env__paper, .env.js-env.is-in .env__link:focus-visible .env__paper { transform: translateY(-14px); }
.env__link:hover .env__cta, .env__link:focus-visible .env__cta { background: #7cd100; color: #142719; }
.env__link:hover .env__cta i { transform: translateX(4px); }
.env__link:focus-visible { outline: none; }
.env__link:focus-visible .env__stage { outline: 3px solid #7cd100; outline-offset: 8px; border-radius: 8px; }
@media (max-width: 899px) {
  .env__link { width: min(560px, calc(100% - 32px)); }
  .env__stage { --front: 230px; --notch: 70px; }
  .env__post { display: none; }
  .env__stamp { right: 14px; bottom: 20px; width: 64px; height: 80px; padding: 4px; }
  .env__stamp .env__stamp-logo { left: 6px; top: 6px; width: 22px; height: 22px; }
  .env__stamp i { font-size: 7px; bottom: 7px; }
  .env__to, .env__from { left: 22px; transform: none; }
  .env__to { bottom: 64px; font-size: 34px; } .env__from { bottom: 32px; font-size: 11px; }
}
@media (prefers-reduced-motion: reduce) { .env.js-env .env__paper { transform: none !important; transition: none; } }
```

### JS (đặt trong khối DOMContentLoaded; `$` = querySelector)
```js
  /* ---- thư ngỏ phong thư: lá thư trượt lên khi cuộn tới ---- */
  {
    const env = $('.env');
    // chiều cao phong bì tính theo đoạn đầu: thân phong bì che ngay sau đoạn "Tôi là Trần Văn Trường…"
    const fit = () => { const st = $('[data-env]', env), p1 = $('.env__p', env), fr = $('.env__front', env); if (!st || !p1) return;
      if (innerWidth >= 900) st.style.setProperty('--front', st.offsetWidth + 'px'); else st.style.removeProperty('--front'); // máy tính: thân phong bì vuông
      const paper = p1.offsetParent; st.style.setProperty('--h', (paper.offsetTop + p1.offsetTop + p1.offsetHeight + 22 + fr.offsetHeight) + 'px'); };
    if (env) { fit(); addEventListener('resize', fit); document.fonts && document.fonts.ready.then(fit); }
    if (env && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      env.classList.add('js-env');
      const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { env.classList.add('is-in'); io.disconnect(); } }, { threshold: 0.35 });
      io.observe(env);
    }
  }
```
