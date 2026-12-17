// Tối ưu ảnh gốc (thư mục ../.media-src, KHÔNG đưa lên git) thành WebP nhiều cỡ trong public/media.
// - Xoá toàn bộ EXIF (kể cả toạ độ GPS trong ảnh điện thoại).
// - Không phóng to ảnh nhỏ hơn cỡ đích.
// Cần ImageMagick (lệnh `convert`). Chạy: npm run media
import { execFileSync } from 'node:child_process';
import { readdirSync, mkdirSync, existsSync } from 'node:fs';
import { join, basename, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, '..', '.media-src');
const out = join(root, 'public', 'media');
mkdirSync(out, { recursive: true });

const WIDTHS = [720, 1280, 2000];
// Cắt riêng: ảnh Pakistan có logo cũ đóng dấu góc trên phải -> cắt bỏ 120px phía trên.
const CROP = {
  'khach-pakistan-hoa-mo': ['-gravity', 'South', '-crop', '100%x87%+0+0', '+repage'],
  // ảnh gốc là ảnh tách nền, trời bị đen -> chỉ lấy phần thung lũng phía dưới
  'canh-pakistan-hunza-thu': ['-gravity', 'South', '-crop', '100%x60%+0+0', '+repage'],
};

for (const file of readdirSync(src).filter(f => /\.(jpe?g|png)$/i.test(f))) {
  const name = basename(file, extname(file));
  const input = join(src, file);
  const [w] = execFileSync('identify', ['-format', '%w %h', input]).toString().split(' ').map(Number);
  for (const width of WIDTHS) {
    if (width > w * 1.3 && width !== WIDTHS[0]) continue; // phóng nhẹ tối đa 30% cho ảnh nhỏ
    const target = join(out, `${name}-${width}.webp`);
    if (existsSync(target)) continue;
    execFileSync('convert', [input, '-auto-orient', ...(CROP[name] || []), '-strip', '-resize', `${width}x>`, '-quality', '78', '-define', 'webp:method=6', target]);
    console.log('✓', target.replace(root + '/', ''));
  }
}
// Ảnh chia sẻ (Open Graph) 1200x630
const og = join(out, 'og-share.jpg');
if (!existsSync(og)) {
  execFileSync('convert', [join(src, 'tay-an-ung-thien-mon.jpg'), '-auto-orient', '-strip', '-resize', '1200x630^', '-gravity', 'center', '-extent', '1200x630', '-quality', '80', og]);
  console.log('✓ og-share.jpg');
}
