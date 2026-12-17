// Sinh hình tạm "Đường đồng mức" (SVG) cho những chỗ chưa có ảnh/video thật.
// Seed = tên điểm đến -> cùng tên luôn ra cùng một hình.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'media', 'tam');
mkdirSync(out, { recursive: true });

function hashSeed(s) { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function makeNoise(rand) {
  const p = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  const perm = [...p, ...p]; const g = (h, x, y) => { const a = (h & 7) * Math.PI / 4; return Math.cos(a) * x + Math.sin(a) * y; };
  const f = t => t * t * t * (t * (t * 6 - 15) + 10); const lerp = (a, b, t) => a + (b - a) * t;
  return (x, y) => { const X = Math.floor(x) & 255, Y = Math.floor(y) & 255; x -= Math.floor(x); y -= Math.floor(y); const u = f(x), v = f(y);
    const aa = perm[perm[X] + Y], ab = perm[perm[X] + Y + 1], ba = perm[perm[X + 1] + Y], bb = perm[perm[X + 1] + Y + 1];
    return lerp(lerp(g(aa, x, y), g(ba, x - 1, y), u), lerp(g(ab, x, y - 1), g(bb, x - 1, y - 1), u), v); };
}
function field(noise, x, y) { let a = 0, amp = 1, fr = 1, n = 0; for (let o = 0; o < 4; o++) { a += amp * noise(x * fr, y * fr); n += amp; amp *= 0.5; fr *= 2.03; } return a / n; }

function contours(name, W, H, label) {
  const rand = rng(hashSeed(name)); const noise = makeNoise(rand);
  const ox = rand() * 50, oy = rand() * 50, sc = 2.2 / Math.max(W, H) * (1.1 + rand() * 0.6);
  const step = 8, cols = Math.ceil(W / step) + 1, rows = Math.ceil(H / step) + 1, v = [];
  for (let j = 0; j < rows; j++) { v[j] = []; for (let i = 0; i < cols; i++) v[j][i] = field(noise, ox + i * step * sc, oy + j * step * sc); }
  const levels = 22; let paths = '';
  for (let l = 1; l < levels; l++) {
    const t = -0.55 + (1.1 * l) / levels; let d = '';
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
      const a = v[j][i], b = v[j][i + 1], c = v[j + 1][i + 1], e = v[j + 1][i];
      const idx = (a > t ? 8 : 0) | (b > t ? 4 : 0) | (c > t ? 2 : 0) | (e > t ? 1 : 0); if (idx === 0 || idx === 15) continue;
      const x = i * step, y = j * step, it = (p, q) => (t - p) / (q - p);
      const T = [x + step * it(a, b), y], R = [x + step, y + step * it(b, c)], B = [x + step * it(e, c), y + step], L = [x, y + step * it(a, e)];
      const segs = { 1: [L, B], 2: [B, R], 3: [L, R], 4: [T, R], 5: [L, T, B, R], 6: [T, B], 7: [L, T], 8: [L, T], 9: [T, B], 10: [T, R, L, B], 11: [T, R], 12: [L, R], 13: [B, R], 14: [L, B] }[idx];
      for (let k = 0; k < segs.length; k += 2) d += `M${segs[k][0].toFixed(1)} ${segs[k][1].toFixed(1)}L${segs[k + 1][0].toFixed(1)} ${segs[k + 1][1].toFixed(1)}`;
    }
    const major = l % 5 === 0;
    paths += `<path d="${d}" stroke="#9fd6a6" stroke-opacity="${major ? 0.42 : 0.18}" stroke-width="${major ? 1.3 : 0.8}" fill="none"/>`;
  }
  // Lối đi đỏ: đi từ dưới lên, mỗi bước chọn hướng dốc nhẹ nhất (ít thay đổi độ cao) trong một nón hướng lên.
  let px = W * (0.3 + rand() * 0.4), py = H * 0.96, ang = -Math.PI / 2, route = `M${px.toFixed(1)} ${py.toFixed(1)}`;
  for (let s = 0; s < 260 && py > H * 0.06; s++) {
    const h0 = field(noise, ox + px * sc, oy + py * sc); let best = ang, bestCost = Infinity;
    for (let k = -4; k <= 4; k++) { const a = ang + k * 0.12; if (Math.sin(a) > -0.25) continue; const nx = px + Math.cos(a) * 9, ny = py + Math.sin(a) * 9;
      if (nx < W * 0.08 || nx > W * 0.92) continue; const cost = Math.abs(field(noise, ox + nx * sc, oy + ny * sc) - h0) + Math.abs(k) * 0.002; if (cost < bestCost) { bestCost = cost; best = a; } }
    ang = ang * 0.35 + best * 0.65; px += Math.cos(ang) * 9; py += Math.sin(ang) * 9; route += `L${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  const fs = Math.round(Math.min(W, H) * 0.045);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<rect width="${W}" height="${H}" fill="#161815"/>${paths}
<path d="${route}" stroke="#5cc96a" stroke-width="${(Math.min(W, H) / 220).toFixed(1)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(Math.min(W, H) / 70).toFixed(1)}" fill="#5cc96a"/>
<g font-family="system-ui,sans-serif" fill="#cfe9d2"><text x="${fs}" y="${H - fs * 2.6}" font-size="${fs * 0.62}" letter-spacing="2" opacity=".65">CHỖ ĐẶT ${label.toUpperCase()} THẬT</text>
<text x="${fs}" y="${H - fs * 1.3}" font-size="${fs}" font-weight="600">${name}</text></g></svg>`;
}

const items = [
  // [tên, rộng, cao, loại]
  ['Tây Phi', 720, 1280, 'video'], ['Giang Nam', 720, 1280, 'video'], ['Côn Minh – Đại Lý – Lệ Giang', 720, 1280, 'video'],
  ['Nam Cực', 720, 1280, 'video'], ['Pakistan', 720, 1280, 'video'], ['Iraq', 720, 1280, 'video'],
  ['Nam Cực', 1600, 1000, 'ảnh'], ['Tây Phi', 1600, 1000, 'ảnh'], ['Iraq', 1600, 1000, 'ảnh'], ['Trung Á', 1600, 1000, 'ảnh'],
  ['Pakistan', 1600, 1000, 'ảnh'], ['Người sáng lập', 900, 1200, 'ảnh chân dung'],
  ['Thành viên đội ngũ', 800, 1000, 'ảnh chân dung'],
  ['Ảnh đoàn', 1600, 1000, 'ảnh'],
];
const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
for (const [name, W, H, kind] of items) {
  const file = `${slug(name)}-${W > H ? 'ngang' : 'doc'}.svg`;
  writeFileSync(join(out, file), contours(name, W, H, kind));
  console.log('✓ tam/' + file);
}
