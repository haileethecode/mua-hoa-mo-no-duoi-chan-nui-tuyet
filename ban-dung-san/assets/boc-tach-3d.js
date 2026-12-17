/* Bóc tách di sản: Kim tự tháp Khufu dựng 3D theo số đo công bố (mét).
   Tự dựng bằng three.js, không tải mô hình hay ảnh từ mạng.
   Gốc toạ độ: tâm đáy tháp. y lên trên, z hướng bắc, x hướng đông.
   Mặt cắt đi qua trục bắc nam (x = 0): nửa phía đông được nhấc đi để thấy các phòng bên trong.
   Các đường hầm được đơn giản hoá, vị trí gần đúng. */
import * as THREE from './vendor/three/three.module.js';

const root = document.querySelector('[data-bx]');
if (root) init(root);

function init(root) {
  const canvas = root.querySelector('canvas');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { root.classList.add('no-3d'); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);

  const HORIZON = new THREE.Color('#e4e3dc'), SKY_TOP = new THREE.Color('#5d8fbd'), SKY_MID = new THREE.Color('#a7c6dc');
  const BG = HORIZON;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(BG, 1300, 5200);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.3, 6000);

  // ---------- ánh sáng: nắng ban ngày rọi xiên từ đông nam; mặt bắc khuất nắng, mát hơn ----------
  // bầu trời: vòm lớn tô chuyển màu theo độ cao, chân trời luôn khớp màu sương
  {
    const sky = new THREE.Mesh(new THREE.SphereGeometry(5200, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: SKY_TOP }, mid: { value: SKY_MID }, hor: { value: HORIZON } },
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 hor; varying vec3 vP; void main(){ float h = max(normalize(vP).y, 0.0); vec3 c = mix(hor, mid, smoothstep(0.0, 0.12, h)); c = mix(c, top, smoothstep(0.1, 0.55, h)); gl_FragColor = vec4(c, 1.0); }',
    }));
    sky.renderOrder = -1; scene.add(sky); var skyDome = sky;
  }
  scene.add(new THREE.HemisphereLight(0xcfe0ee, 0xc4a070, 1.05));
  const sun = new THREE.DirectionalLight(0xfff0dc, 3.3);
  sun.position.set(520, 400, -210);
  sun.castShadow = true;
  const big = Math.min(screen.width, screen.height) > 700;
  sun.shadow.mapSize.set(big ? 4096 : 2048, big ? 4096 : 2048);
  Object.assign(sun.shadow.camera, { left: -420, right: 420, top: 420, bottom: -420, near: 50, far: 1600 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.6;
  scene.add(sun);

  // ---------- vân đá vẽ bằng canvas ----------
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const tex = (cv, color = true) => { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = maxAniso; if (color) t.colorSpace = THREE.SRGBColorSpace; return t; };
  function speckle(ctx, w, h, n, cols, size = 2) { for (let i = 0; i < n; i++) { ctx.fillStyle = cols[(rnd() * cols.length) | 0]; ctx.globalAlpha = 0.06 + rnd() * 0.22; const s = 0.6 + rnd() * size; ctx.fillRect(rnd() * w, rnd() * h, s, s); } ctx.globalAlpha = 1; }

  // một hàng đá (mặt đứng của một lớp bậc): 1024 x 128, khối dài ngắn khác nhau
  function rowTextures() {
    const W = 1024, H = 128;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const b = document.createElement('canvas'); b.width = W; b.height = H; const k = b.getContext('2d');
    g.fillStyle = '#c4ad84'; g.fillRect(0, 0, W, H);
    k.fillStyle = '#9a9a9a'; k.fillRect(0, 0, W, H);
    let x = 0;
    while (x < W) {
      let w = 70 + rnd() * 120; if (W - x - w < 60) w = W - x;
      const l = 58 + rnd() * 14, s = 24 + rnd() * 16, hue = 34 + rnd() * 8;
      const top = 3 + rnd() * 8, bot = H - 4 - rnd() * 8; // mép khối mòn, không thẳng
      g.fillStyle = `hsl(${hue} ${s}% ${l}%)`;
      g.beginPath(); g.moveTo(x + 2 + rnd() * 4, top + rnd() * 4); g.lineTo(x + w - 3 - rnd() * 4, top + rnd() * 5);
      g.lineTo(x + w - 2 - rnd() * 5, bot - rnd() * 6); g.lineTo(x + 3 + rnd() * 5, bot - rnd() * 4); g.closePath(); g.fill();
      k.fillStyle = `rgb(${190 + rnd() * 40 | 0},${190},${190})`; k.fill(new Path2D(`M${x + 3} ${top + 2}L${x + w - 4} ${top + 3}L${x + w - 4} ${bot - 3}L${x + 4} ${bot - 2}Z`));
      // vết rỗ, mảng xỉn
      for (let i = 0; i < 3; i++) { const gx = x + rnd() * w, gy = rnd() * H, r = 8 + rnd() * 26; const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r); gr.addColorStop(0, `rgba(${rnd() < .5 ? '120,100,70' : '235,225,200'},${0.12 + rnd() * 0.15})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(gx - r, gy - r, r * 2, r * 2); }
      x += w;
    }
    speckle(g, W, H, 9000, ['#7d6a4c', '#e9dcc0', '#a48d66', '#5d4f3a']);
    speckle(k, W, H, 6000, ['#606060', '#d0d0d0']);
    // bóng dưới mép bậc phía trên, sáng ở mép trên
    let gr = g.createLinearGradient(0, 0, 0, 20); gr.addColorStop(0, 'rgba(70,55,35,.45)'); gr.addColorStop(1, 'rgba(70,55,35,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, 20);
    gr = g.createLinearGradient(0, H - 14, 0, H); gr.addColorStop(0, 'rgba(60,48,30,0)'); gr.addColorStop(1, 'rgba(60,48,30,.5)'); g.fillStyle = gr; g.fillRect(0, H - 14, W, 14);
    return { map: tex(c), bump: tex(b, false) };
  }
  // mặt bậc, cát, đá cắt
  function noiseTex(base, cols, n, size = 512, sz = 2.5) {
    const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
    g.fillStyle = base; g.fillRect(0, 0, size, size);
    for (let i = 0; i < 40; i++) { const x = rnd() * size, y = rnd() * size, r = 20 + rnd() * 90; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rnd() < .5 ? '130,105,70' : '250,240,220'},.12)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) g.fillRect(x - r + ox, y - r + oy, r * 2, r * 2); }
    speckle(g, size, size, n, cols, sz);
    return tex(c);
  }
  function granite() {
    const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
    g.fillStyle = '#9c6152'; g.fillRect(0, 0, S, S);
    speckle(g, S, S, 26000, ['#3a2622', '#d9b2a2', '#6e3c33', '#c98a76', '#1d1512'], 3.2);
    return tex(c);
  }

  const row = rowTextures();
  const stoneSide = new THREE.MeshStandardMaterial({ map: row.map, bumpMap: row.bump, bumpScale: 2.2, roughness: 0.96, metalness: 0 });
  const treadTex = noiseTex('#cdb994', ['#8a7553', '#efe3c8', '#a99272'], 16000);
  const stoneTop = new THREE.MeshStandardMaterial({ map: treadTex, roughness: 1 });
  const cutTex = noiseTex('#c8b28a', ['#8b7452', '#e8dcc2', '#6f5d42'], 20000, 512, 3);
  const stoneCut = new THREE.MeshStandardMaterial({ map: row.map, bumpMap: row.bump, bumpScale: 0.4, color: 0xfff4e2, roughness: 0.9, emissive: 0x2a2116, emissiveIntensity: 0.35 });
  const graniteTex = granite();

  // ---------- thân tháp: từng lớp bậc, chia hai nửa tây/đông ----------
  const H0 = 146.6, B = 230.33 / 2, TOP = 138.5;
  const halfW = y => B * (1 - y / H0);
  function builder() { return { pos: [], nor: [], uv: [], idx: [[], [], []] }; }
  // mặt tứ giác: gốc o, cạnh U (ngang), V (đứng); U x V hướng ra ngoài
  function quad(bd, grp, o, U, V, n, uvs) {
    const i0 = bd.pos.length / 3;
    const P = [o, [o[0] + U[0], o[1] + U[1], o[2] + U[2]], [o[0] + U[0] + V[0], o[1] + U[1] + V[1], o[2] + U[2] + V[2]], [o[0] + V[0], o[1] + V[1], o[2] + V[2]]];
    P.forEach((p, j) => { bd.pos.push(...p); bd.nor.push(...n); bd.uv.push(...uvs[j]); });
    bd.idx[grp].push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
  }
  function geo(bd) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(bd.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(bd.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(bd.uv, 2));
    const all = []; let start = 0;
    bd.idx.forEach((a, m) => { if (a.length) { g.addGroup(start, a.length, m); all.push(...a); start += a.length; } });
    g.setIndex(all); return g;
  }
  const west = builder(), east = builder();
  const SIDE = 0, TOPF = 1, CUT = 2;
  let y = 0;
  while (y < TOP - 0.01) {
    const h = Math.min(1.5 - 0.92 * (y / TOP), TOP - y);
    const y0 = y, y1 = y + h;
    const hw = halfW(y1) + (rnd() - 0.5) * 0.5;
    const L = 8 * h; // bề ngang một lượt vân = 8 lần chiều cao hàng (khối to dần theo hàng)
    const sideUV = (len, off) => [[off, 0], [off + len / L, 0], [off + len / L, 1], [off, 1]];
    const topUV = (x0, z0, x1, z1) => [[x0 / 7, z0 / 7], [x1 / 7, z0 / 7], [x1 / 7, z1 / 7], [x0 / 7, z1 / 7]];
    for (const [bd, x0, x1] of [[west, -hw, 0], [east, 0, hw]]) {
      const w = x1 - x0, d = 2 * hw;
      // bắc (+z), nam (-z)
      quad(bd, SIDE, [x0, y0, hw], [w, 0, 0], [0, h, 0], [0, 0, 1], sideUV(w, rnd() + (x0 + hw) / L));
      quad(bd, SIDE, [x1, y0, -hw], [-w, 0, 0], [0, h, 0], [0, 0, -1], sideUV(w, rnd() + (hw - x1) / L));
      // mặt ngoài đông/tây
      if (bd === east) quad(bd, SIDE, [x1, y0, hw], [0, 0, -d], [0, h, 0], [1, 0, 0], sideUV(d, rnd()));
      else quad(bd, SIDE, [x0, y0, -hw], [0, 0, d], [0, h, 0], [-1, 0, 0], sideUV(d, rnd()));
      // mặt cắt (chỉ thấy khi nhấc nửa đông)
      if (bd === west) quad(bd, CUT, [0, y0, hw], [0, 0, -d], [0, h, 0], [1, 0, 0], sideUV(d, rnd()));
      // mặt bậc
      quad(bd, TOPF, [x0, y1, hw], [w, 0, 0], [0, 0, -d], [0, 1, 0], topUV(x0, hw, x1, -hw));
    }
    y = y1;
  }
  const westMesh = new THREE.Mesh(geo(west), [stoneSide, stoneTop, stoneCut]);
  const eastMats = [stoneSide.clone(), stoneTop.clone(), stoneCut.clone()];
  const eastMesh = new THREE.Mesh(geo(east), eastMats);
  for (const m of [westMesh, eastMesh]) { m.castShadow = true; m.receiveShadow = true; scene.add(m); }

  // ---------- lớp đá bọc ngày xưa (đá vôi Tura trắng mịn, nhọn tới 146,6 m) ----------
  const casingMat = new THREE.MeshStandardMaterial({ color: 0xf2ece0, roughness: 0.45, metalness: 0, transparent: true, opacity: 0, depthWrite: false });
  const casing = new THREE.Mesh(new THREE.ConeGeometry(B * Math.SQRT2 + 0.6, H0, 4, 1, false, Math.PI / 4), casingMat);
  casing.position.y = H0 / 2; casing.visible = false; casing.castShadow = false; scene.add(casing);

  // ---------- nền cát, đá vụn quanh chân tháp ----------
  const sandTex = noiseTex('#dcc8a2', ['#b49a70', '#f2e6cc', '#c9b086'], 26000, 512, 2);
  sandTex.repeat.set(170, 170);
  const ground = (() => {
    const g = new THREE.PlaneGeometry(8000, 8000, 220, 220); g.rotateX(-Math.PI / 2);
    const a = g.attributes.position, col = [];
    const n2 = (x, z) => Math.sin(x * 0.0021 + 1.3) * Math.cos(z * 0.0017 - 0.4) + 0.6 * Math.sin((x + z) * 0.0043) + 0.35 * Math.cos(x * 0.0091 - z * 0.0063);
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i), z = a.getZ(i), r = Math.hypot(x, z);
      const far = THREE.MathUtils.smoothstep(r, 1000, 2200);           // quanh ba tháp: phẳng; ra xa: đồi cát
      a.setY(i, n2(x, z) * 9 * far - 0.02);
      const v = 0.9 + 0.1 * Math.sin(x * 0.013 + Math.cos(z * 0.011) * 2) + 0.05 * n2(x * 3, z * 3);
      col.push(v, v * 0.985, v * 0.96);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: sandTex, vertexColors: true, roughness: 1 }));
    m.receiveShadow = true; scene.add(m); return m;
  })();
  {
    const n = 110, m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ map: cutTex, roughness: 1 }), n);
    const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const side = (rnd() * 4) | 0, t = (rnd() - 0.5) * 2 * (B + 4), out = B + 0.8 + rnd() * rnd() * rnd() * 10;
      const p = [[t, out], [t, -out], [out, t], [-out, t]][side];
      const s = 0.4 + rnd() * 1.4;
      o.position.set(p[0], s * 0.35, p[1]); o.rotation.set(rnd() * 0.4, rnd() * 3, rnd() * 0.4); o.scale.set(s * (0.8 + rnd()), s * 0.7, s);
      o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    }
    m.castShadow = m.receiveShadow = true; scene.add(m);
  }

  // ---------- hai kim tự tháp bên cạnh, đúng vị trí trên cao nguyên Giza ----------
  // Toạ độ lấy từ bản đồ: Khafre ở tây nam khoảng 330 m tây, 345 m nam; Menkaure khoảng 570 m tây, 745 m nam.
  // Khafre còn giữ một mảng đá bọc gần đỉnh. (Ngoài thực tế Khafre đứng trên nền đá cao hơn khoảng 10 m; mô hình chưa thể hiện.)
  function neighbor({ x, z, base, H, top, lift = 0, cap = 0 }) {
    const bd = builder(), half = base / 2, hwAt = yy => half * (1 - yy / H);
    let yy = 0;
    while (yy < top - 0.01) {
      const h = Math.min(1.3 - 0.7 * (yy / top), top - yy), y0 = yy, y1 = yy + h, hw = hwAt(y1) + (rnd() - 0.5) * 0.4, L = 8 * h, d = 2 * hw;
      const uv = (len) => { const o = rnd(); return [[o, 0], [o + len / L, 0], [o + len / L, 1], [o, 1]]; };
      quad(bd, 0, [-hw, y0, hw], [d, 0, 0], [0, h, 0], [0, 0, 1], uv(d));
      quad(bd, 0, [hw, y0, -hw], [-d, 0, 0], [0, h, 0], [0, 0, -1], uv(d));
      quad(bd, 0, [hw, y0, hw], [0, 0, -d], [0, h, 0], [1, 0, 0], uv(d));
      quad(bd, 0, [-hw, y0, -hw], [0, 0, d], [0, h, 0], [-1, 0, 0], uv(d));
      quad(bd, 1, [-hw, y1, hw], [d, 0, 0], [0, 0, -d], [0, 1, 0], [[-hw / 7, hw / 7], [hw / 7, hw / 7], [hw / 7, -hw / 7], [-hw / 7, -hw / 7]]);
      yy = y1;
    }
    const g = new THREE.Group(); g.position.set(x, lift, z);
    const m = new THREE.Mesh(geo(bd), [stoneSide, stoneTop]); m.castShadow = m.receiveShadow = true; g.add(m);
    if (cap) { // mảng đá bọc còn sót gần đỉnh
      const r0 = hwAt(top - cap) * Math.SQRT2 + 0.5, r1 = hwAt(top) * Math.SQRT2 + 0.3;
      const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, cap, 4, 1), new THREE.MeshStandardMaterial({ map: treadTex, color: 0xf1e8d6, roughness: 0.75 }));
      c.rotation.y = Math.PI / 4; c.position.y = top - cap / 2; c.castShadow = true; g.add(c);
    }
    if (lift) { // nền đá
      const r = new THREE.Mesh(new THREE.BoxGeometry(base + 60, lift, base + 60), new THREE.MeshStandardMaterial({ map: cutTex, color: 0xe6d8bc, roughness: 1 }));
      r.position.y = -lift / 2; r.receiveShadow = true; g.add(r);
    }
    scene.add(g); return g;
  }
  neighbor({ x: -328, z: -345, base: 215.3, H: 143.5, top: 136.4, cap: 30 });   // Khafre
  neighbor({ x: -569, z: -745, base: 103.4, H: 65.5, top: 61 });                          // Menkaure
  // ba tháp nhỏ của hoàng hậu, sát mặt đông Khufu (kích thước và độ đổ nát ước lượng)
  neighbor({ x: 168, z: 42, base: 49, H: 30, top: 21 });
  neighbor({ x: 168, z: -8, base: 47, H: 29, top: 19 });
  neighbor({ x: 165, z: -58, base: 46, H: 29, top: 17 });
  // mộ mastaba thấp, xếp thành dãy ở bãi mộ phía đông và phía tây (vị trí gần đúng)
  {
    const spots = [];
    for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) spots.push([215 + i * 30 + (rnd() - 0.5) * 6, -150 + j * 40 + (rnd() - 0.5) * 8]);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) spots.push([-160 - i * 32 + (rnd() - 0.5) * 6, -80 + j * 36 + (rnd() - 0.5) * 8]);
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ map: cutTex, color: 0xe9dcc2, roughness: 1 }), spots.length);
    const o = new THREE.Object3D();
    spots.forEach(([x, z], i) => {
      if (rnd() < 0.12) { o.scale.set(0.001, 0.001, 0.001); } else {
        const w = 9 + rnd() * 6, l = 18 + rnd() * 12, h = 2.5 + rnd() * 3.5;
        o.scale.set(w, h, l); o.position.set(x, h / 2 - 0.3, z); o.rotation.set(0, (rnd() - 0.5) * 0.03, 0);
      }
      o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    });
    m.castShadow = m.receiveShadow = true; scene.add(m);
  }

  // ---------- rặng cọ phía thung lũng sông Nile (phía đông) ----------
  {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7a6248, roughness: 1 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x4f6b32, roughness: 0.9, side: THREE.DoubleSide });
    const frond = new THREE.PlaneGeometry(1, 1, 6, 1);
    { // lá cọ: dải dài, cong rũ xuống, thon hai đầu
      const a = frond.attributes.position;
      for (let i = 0; i < a.count; i++) { const u = a.getX(i) + 0.5, v = a.getY(i); a.setXYZ(i, u * 5.2, -u * u * 2.6, v * 1.3 * Math.sin(Math.PI * Math.min(1, u * 1.15))); }
      frond.computeVertexNormals();
    }
    const palm = (x, z, hgt) => {
      const g = new THREE.Group();
      const lean = (rnd() - 0.5) * 0.25;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, hgt, 7), trunkMat);
      trunk.position.y = hgt / 2; trunk.rotation.z = lean; g.add(trunk);
      const top = new THREE.Vector3(-Math.sin(lean) * hgt, hgt, 0);
      const n = 9 + ((rnd() * 4) | 0);
      for (let i = 0; i < n; i++) {
        const f = new THREE.Mesh(frond, leafMat); f.position.copy(top);
        f.rotation.set(0, (i / n) * Math.PI * 2 + rnd() * 0.3, 0.35 + rnd() * 0.35, 'YXZ'); f.castShadow = true; g.add(f);
      }
      trunk.castShadow = true;
      g.position.set(x, 0, z); g.rotation.y = rnd() * 6; scene.add(g);
    };
    for (let i = 0; i < 70; i++) palm(330 + rnd() * 160, -380 + rnd() * 900, 9 + rnd() * 9);
    // (bỏ cụm cọ gần tháp: ở tiền cảnh trông như đồ chơi; giữ rặng cọ xa phía thung lũng sông Nile)
  }

  // ---------- người đứng cạnh chân tháp (cao 1,7 m) để thấy tỉ lệ ----------
  const person = new THREE.Group();
  {
    const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 });
    const cap = (r, l, m, x, y, z, rz = 0) => { const o = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 4, 10), m); o.position.set(x, y, z); o.rotation.z = rz; o.castShadow = true; person.add(o); return o; };
    const pants = M(0x5b5447), shirt = M(0x2f6b8f), skin = M(0xb98b6b);
    cap(0.07, 0.72, pants, -0.09, 0.45, 0); cap(0.07, 0.72, pants, 0.09, 0.45, 0);
    const torso = cap(0.17, 0.4, shirt, 0, 1.13, 0); torso.scale.z = 0.7;
    cap(0.05, 0.5, shirt, -0.24, 1.08, 0, 0.12); cap(0.05, 0.5, shirt, 0.24, 1.08, 0, -0.12);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 18, 14), skin); head.position.y = 1.55; head.castShadow = true; person.add(head);
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.02, 24), M(0xefe7d4)); hat.position.y = 1.64; person.add(hat);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.08, 20), M(0xefe7d4)); crown.position.y = 1.68; person.add(crown);
  }
  person.position.set(10, 0, B + 2.2); person.rotation.y = 0.5; scene.add(person);

  // viền mặt cắt
  {
    const tz = halfW(TOP);
    const pts = [V0(0.08, 0.05, B), V0(0.08, TOP, tz), V0(0.08, TOP, -tz), V0(0.08, 0.05, -B)];
    function V0(x, y, z) { return new THREE.Vector3(x, y, z); }
    const edge = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x5a4630 }));
    edge.userData.cutOnly = true; scene.add(edge); var cutEdge = edge;
  }
  // ---------- bên trong: hốc rỗng nhìn qua mặt cắt ----------
  const inside = new THREE.Group(); inside.visible = false; scene.add(inside);
  const hollowMat = (map, color) => new THREE.MeshBasicMaterial({ map, color, side: THREE.BackSide, depthTest: false, vertexColors: true });
  // sàn sáng nhất, vách trong cùng vừa, hai vách bên và trần tối: nhìn ra hốc lõm vào trong đá
  function shade(g) {
    const n = g.attributes.normal, c = [];
    for (let i = 0; i < n.count; i++) {
      const x = n.getX(i), y = n.getY(i);
      const v = y < -0.5 ? 0.5 : y > 0.5 ? 0.14 : x < -0.5 ? 0.32 : 0.2;
      c.push(v, v, v);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g;
  }
  const darkLime = hollowMat(cutTex, 0xd8c7a6);
  const graniteIn = hollowMat(graniteTex, 0xffffff);
  // hốc hộp: x từ -depth tới 0
  function hollowBox(z0, z1, y0, y1, depth, mat, order = 10) {
    const m = new THREE.Mesh(shade(new THREE.BoxGeometry(depth, y1 - y0, z1 - z0)), mat);
    m.position.set(-depth / 2 + 0.02, (y0 + y1) / 2, (z0 + z1) / 2); m.renderOrder = order; inside.add(m); return m;
  }
  // hốc nghiêng (hành lang dốc): điểm đầu (z,y) dưới, điểm cuối, cao đứng h
  function hollowSlope(za, ya, zb, yb, h, depth, mat, order = 10) {
    const s = new THREE.Shape();
    s.moveTo(-za, ya); s.lineTo(-zb, yb); s.lineTo(-zb, yb + h); s.lineTo(-za, ya + h); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
    g.rotateY(Math.PI / 2); g.translate(-depth + 0.02, 0, 0); shade(g);
    const m = new THREE.Mesh(g, mat); m.renderOrder = order; inside.add(m); return m;
  }
  // số đo (gần đúng): Phòng Vua sàn ~43 m, 5,23 m bắc nam, cao 5,84 m
  const KC = { z0: -3.0, z1: 2.23, y0: 43.0, h: 5.84 };
  const faceZ = yy => halfW(yy); // mặt bắc
  const entY = 17, entZ = faceZ(entY) - 1.5;
  const desc = hollowSlope(entZ - 34.1 + 0, 0.2, entZ, entY, 1.2, 1.05, darkLime);           // đường xuống
  const asc = hollowSlope(84, 8.4, 48.3, 22.2, 1.2, 1.05, darkLime);                         // đường lên
  const gal = hollowSlope(48.3, 22.2, 6.5, 43.0, 8.6, 2.06, darkLime, 11);                   // Đại hành lang
  const ante = hollowBox(KC.z1, 6.5, 43.0, 46.8, 2.0, darkLime, 11);                        // tiền sảnh
  const kc = hollowBox(KC.z0, KC.z1, KC.y0, KC.y0 + KC.h, 10.47, graniteIn, 12);            // Phòng Vua
  const sarc = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.05, 2.28), new THREE.MeshBasicMaterial({ map: graniteTex, color: 0x7a5a50, depthTest: false }));
  sarc.position.set(-5.5, KC.y0 + 0.53, KC.z0 + 1.6); sarc.renderOrder = 13; inside.add(sarc);
  const frameMat = new THREE.MeshStandardMaterial({ map: graniteTex, color: 0xd9a898, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  function rim(z0, z1, y0, y1, t) {
    const sh = new THREE.Shape();
    sh.moveTo(-(z1 + t), y0 - t); sh.lineTo(-(z0 - t), y0 - t); sh.lineTo(-(z0 - t), y1 + t); sh.lineTo(-(z1 + t), y1 + t); sh.closePath();
    const hole = new THREE.Path(); hole.moveTo(-z1, y0); hole.lineTo(-z1, y1); hole.lineTo(-z0, y1); hole.lineTo(-z0, y0); hole.closePath(); sh.holes.push(hole);
    const g = new THREE.ShapeGeometry(sh); g.rotateY(Math.PI / 2); g.translate(0.03, 0, 0);
    const m = new THREE.Mesh(g, frameMat); m.renderOrder = 15; inside.add(m); return m;
  }
  rim(KC.z0, KC.z1, KC.y0, KC.y0 + KC.h, 0.9);
  // năm khoang giảm tải: hốc thấp, ngăn bằng dầm granite; trên cùng mái đá vôi dựng nghiêng
  const relieve = [];
  const beamMat = new THREE.MeshStandardMaterial({ map: graniteTex, color: 0xd9a898, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  let ry = KC.y0 + KC.h;
  for (let i = 0; i < 5; i++) {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 1.9), beamMat);
    beam.rotation.y = Math.PI / 2; beam.position.set(0.03, ry + 0.95, (KC.z0 + KC.z1) / 2); beam.renderOrder = 14; inside.add(beam);
    ry += 1.9;
    relieve.push(hollowBox(KC.z0 - 0.6, KC.z1 + 0.6, ry, ry + 1.15, 10.47, graniteIn, 12));
    ry += 1.15;
  }
  {
    const s = new THREE.Shape(); const zc = -(KC.z0 + KC.z1) / 2, half = 6.2, thick = 1.6;
    s.moveTo(zc - half, ry); s.lineTo(zc, ry + 4.2); s.lineTo(zc + half, ry); s.lineTo(zc + half - thick, ry); s.lineTo(zc, ry + 4.2 - thick * 0.8); s.lineTo(zc - half + thick, ry); s.closePath();
    const g = new THREE.ShapeGeometry(s); g.rotateY(Math.PI / 2); g.translate(0.035, 0, 0);
    const gable = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: treadTex, color: 0xf0e6d2, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    gable.renderOrder = 14; inside.add(gable);
  }
  const relTop = ry + 4.2;

  // ---------- các cảnh ----------
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const scenes = [
    { t: V(-10, 52, -10), d: 860, fit: [345, 0.66, 150], az: 0.78, el: 0.17, pin: V(0, TOP, 0) },              // 0 toàn cảnh, góc 3/4
    { t: V(-10, 52, -10), d: 860, fit: [345, 0.66, 150], az: 0.78, el: 0.17, casing: 1, pin: V(0, 120, 30) },  // 1 đá bọc: cùng góc máy
    { t: V(9, 3.2, B - 1), d: 24, az: 0.95, el: 0.14, pin: V(10, 1.75, B + 2.2) },        // 2 lõi đá
    { t: V(0, 56, 12), d: 430, fit: [330, 0.92, 150], az: 0.78, el: 0.17, cut: 1, pin: V(0, 36, 24) },          // 3 Đại hành lang: cùng hướng máy
    { t: V(0, 58, 5), d: 400, fit: [330, 1.0, 150], az: 0.78, el: 0.17, cut: 1, pin: V(0, KC.y0 + KC.h, -0.4) },  // 4 Phòng Vua: cùng hướng máy
    { t: V(0, 62, 0), d: 380, fit: [330, 1.0, 150], az: 0.78, el: 0.17, cut: 1, pin: V(0, relTop - 2, -0.4) },    // 5 khoang giảm tải: cùng hướng máy
    { t: V(0, 64, 0), pos: V(70, 1.7, 300) },                                          // 6 đứng trước nó
  ];
  const cur = { t: scenes[0].t.clone(), p: new THREE.Vector3() };
  const goal = { t: new THREE.Vector3(), p: new THREE.Vector3() };
  let state = 0, userAz = 0, userEl = 0, cutK = 0, casK = 0, auto = 0;
  const pin = root.querySelector('[data-bx-pin]');
  const fitD = s => {
    if (!s.fit) return s.d;
    const [W, frac, Hh] = s.fit, v = THREE.MathUtils.degToRad(camera.fov) / 2, hz = Math.atan(Math.tan(v) * camera.aspect);
    return Math.max((W / frac) / (2 * Math.tan(hz)), (Hh / 0.78) / (2 * Math.tan(v)));
  };
  const sph = (s, extraAz = 0, extraEl = 0) => s.pos ? s.pos.clone() : s.t.clone().add(V(Math.cos(s.el + extraEl) * Math.cos(s.az + extraAz), Math.sin(s.el + extraEl), Math.cos(s.el + extraEl) * Math.sin(s.az + extraAz)).multiplyScalar(fitD(s)));
  cur.p.copy(sph(scenes[0]));

  function go(n) { state = n; userAz = 0; userEl = 0; auto = 0; if (reduce) snap(); }
  function snap() { const s = scenes[state]; cur.t.copy(s.t); cur.p.copy(sph(s)); cutK = s.cut ? 1 : 0; casK = s.casing ? 1 : 0; }
  root.addEventListener('bx:go', e => go(e.detail));

  // kéo để xoay quanh
  let drag = null;
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, az: userAz, el: userEl }; canvas.setPointerCapture(e.pointerId); root.classList.add('is-drag'); });
  canvas.addEventListener('pointermove', e => {
    if (!drag) return;
    const s = scenes[state]; const lim = s.cut ? 0.7 : Math.PI;
    userAz = Math.max(-lim, Math.min(lim, drag.az + (e.clientX - drag.x) * 0.006));
    userEl = Math.max(-(s.el || 0) + 0.005, Math.min(0.6, drag.el + (e.clientY - drag.y) * 0.003));
  });
  const end = () => { drag = null; root.classList.remove('is-drag'); };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 44 : 30; // điện thoại: góc rộng hơn
    camera.updateProjectionMatrix();
    if (reduce) snap();
  }
  new ResizeObserver(resize).observe(canvas); resize();

  const clock = new THREE.Clock();
  const tmp = new THREE.Vector3();
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const s = scenes[state];
    if (!reduce && (state === 0 || state === 1) && !drag) auto += dt * 0.035;
    const k = reduce ? 1 : 1 - Math.exp(-dt * 2.0);
    goal.t.copy(s.t); goal.p.copy(sph(s, userAz + auto, userEl));
    if (s.pos && (userAz || userEl)) goal.p.copy(s.t).add(tmp.copy(s.pos).sub(s.t).applyAxisAngle(V(0, 1, 0), -userAz));
    cur.t.lerp(goal.t, k); cur.p.lerp(goal.p, k);
    camera.position.copy(cur.p); camera.lookAt(cur.t);
    skyDome.position.copy(camera.position); // bầu trời đi theo máy, không méo
    // nhấc nửa đông, hiện lớp đá bọc
    cutK += ((s.cut ? 1 : 0) - cutK) * (reduce ? 1 : 1 - Math.exp(-dt * 3));
    casK += ((s.casing ? 1 : 0) - casK) * (reduce ? 1 : 1 - Math.exp(-dt * 2.4));
    eastMesh.visible = cutK < 0.995;
    eastMats.forEach(m => { const op = 1 - cutK; m.transparent = op < 0.999; m.opacity = op; m.depthWrite = op > 0.6; });
    eastMesh.castShadow = cutK < 0.5;
    inside.visible = cutK > 0.5; cutEdge.visible = cutK > 0.5;
    casing.visible = casK > 0.01; casingMat.opacity = casK; casingMat.depthWrite = casK > 0.9;
    person.visible = state === 2 || state === 6 || state === 0;
    // nhãn chỉ vào lớp đang xem
    if (s.pin && pin) {
      tmp.copy(s.pin).project(camera);
      const on = tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1 && cur.p.distanceTo(goal.p) < fitD(s) * 0.15 + 4;
      pin.style.transform = `translate(${((tmp.x + 1) / 2 * canvas.clientWidth).toFixed(1)}px, ${((1 - tmp.y) / 2 * canvas.clientHeight).toFixed(1)}px)`;
      pin.classList.toggle('is-on', on);
    } else if (pin) pin.classList.remove('is-on');
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  let raf = requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(raf); else { clock.getDelta(); raf = requestAnimationFrame(frame); } });
  root.classList.add('is-3d');
  window.__bx = { get: () => ({ state, cutK, casK, inside: inside.visible, east: eastMesh.visible, cam: camera.position.toArray().map(v => +v.toFixed(1)) }) };
}
