{
const $ = id => document.getElementById(id);
const itDong = matchMedia('(prefers-reduced-motion:reduce)').matches;
const W = 1289, H = 2292;

// Mỗi lần bấm chạy một đoạn [từ giây, đến giây] của timeline rồi dừng chờ người xem.
// dau: chỗ bướm đậu, the: card để xem lớn, bao: câu đọc cho trình đọc màn hình.
const CANH = [
  { doan: [0.6, 0.6],   dau: [685, 1188] },
  { doan: [1.2, 5.8],   dau: [262, 175],  the: 'thiep-anh', bao: 'Bì thư mở ra. Thiệp ảnh của Phương Anh: Chào thanh xuân, mai này vẫn nhớ về nhau nhé!' },
  { doan: [10.7, 12.8], dau: [850, 462],  the: 'the-moi', bao: 'Thẻ mời: Phương Anh thân mời bạn tham dự lễ tốt nghiệp, 09:30 ngày 01.01.2027, sân trường THPT Thái Ninh.' },
  { doan: [17.7, 20.2], dau: [1080, 205], the: 'thu', bao: 'Lá thư gửi 12.D2 yêu dấu. Bấm Xem lớn để đọc.' },
  { doan: [29.2, 30.3], dau: [1080, 205], the: 'tem-lop', bao: 'Tem ảnh lớp 12.D2.' },
  { doan: [33.6, 34.4], dau: [230, 330],  the: 'tem-hoa', bao: 'Tem hoa.' },
  { doan: [36, 38],     dau: [839, 574],  bao: 'Tất cả thiệp đã mở. Bấm tiếp để thả tim.' },
];
const NGHI = 1300; // ms: sau khi cảnh hiện ra mới nhận lần bấm kế tiếp, để bấm thả tim không trôi mất cảnh
const ALT = { 'thiep-anh': 'Thiệp ảnh Phương Anh', 'the-moi': 'Thẻ mời lễ tốt nghiệp', 'thu': 'Thư gửi 12.D2 yêu dấu', 'tem-lop': 'Tem ảnh lớp', 'tem-hoa': 'Tem hoa' };

// ---------- dựng các lớp ----------
// Card nằm sau mặt trước bì nhựa được vẽ thêm một bản nhoè sẵn, cắt theo hình mặt trước (nhẹ và đúng trên mọi trình duyệt).
let hop, mo;
const anh = n => { const i = new Image(); i.src = `assets/${n}.webp`; i.alt = ''; i.draggable = false; return i; };
const them = (cha, lop, w, h) => { const d = document.createElement('div'); d.className = 'lop ' + lop; d.style.width = w + 'px'; d.style.height = h + 'px'; cha.append(d); return d; };
const lops = LAYERS.map(L => {
  if (L.box) { const n = L.c[L.c.length - 1]; hop = them($('cac-lop'), 'hop', n.w, n.h);
    const m = document.createElement('div'); m.className = 'sau-nhua'; mo = document.createElement('div'); m.append(mo); hop.append(m); return { L, el: hop }; }
  if (L.film) {
    const el = them($('cac-lop'), 'mang', 0, 0);
    for (const [n, x, y, w, h] of L.film) {
      const p = document.createElement('div');
      p.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
      const i = anh(n); i.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; p.append(i);
      el.append(p);
    }
    return { L, el };
  }
  const [n, , , , , pw, ph] = L.a, el = them(L.clip ? hop : $('cac-lop'), ALT[n] ? 'the' : '', pw, ph);
  el.append(anh(n)); if (ALT[n]) el.dataset.the = n;
  if (!L.clip) return { L, el };
  hop.append(mo.parentNode); // bản nhoè luôn nằm trên bản nét
  const el2 = them(mo, '', pw, ph); el2.append(anh(n + '-mo'));
  return { L, el, el2 };
});

// ---------- đọc keyframe ----------
const EZ = {
  L: u => u, I: u => u ** 3, O: u => 1 - (1 - u) ** 3,
  IO: u => u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2,
  B: u => 1 + 2.70158 * (u - 1) ** 3 + 1.70158 * (u - 1) ** 2,
};
const gt = (k, t, md) => {
  if (!k) return md;
  if (t < k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) {
    const a = k[i - 1], b = k[i];
    return b[2] === 'H' ? a[1] : a[1] + (b[1] - a[1]) * EZ[b[2]]((t - a[0]) / (b[0] - a[0]));
  }
  return k[k.length - 1][1];
};
const nhan = (A, B) => [A[0] * B[0] + A[1] * B[3], A[0] * B[1] + A[1] * B[4], A[0] * B[2] + A[1] * B[5] + A[2], A[3] * B[0] + A[4] * B[3], A[3] * B[1] + A[4] * B[4], A[3] * B[2] + A[4] * B[5] + A[5]];
const maTran = (n, t) => {
  if (!n.k) return n.m;
  const k = n.k, w = n.w / 2, h = n.h / 2, sx = gt(k.SCALE_X, t, 1), sy = gt(k.SCALE_Y, t, 1), r = -gt(k.ROTATION, t, 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  const cx = n.m[0] * w + n.m[1] * h + n.m[2], cy = n.m[3] * w + n.m[4] * h + n.m[5];
  let M = nhan(n.m, [sx, 0, w - sx * w, 0, sy, h - sy * h]);
  if (r) M = nhan([c, -s, cx - c * cx + s * cy, s, c, cy - s * cx - c * cy], M);
  M = M.slice(); M[2] += gt(k.TRANSLATION_X, t, 0); M[5] += gt(k.TRANSLATION_Y, t, 0);
  return M;
};
const ve = t => {
  for (const { L, el, el2 } of lops) {
    let M = [1, 0, 0, 0, 1, 0], hien = true;
    for (const n of L.c) { if (gt(n.k && n.k.OPACITY, t, n.o == null ? 1 : n.o) < .5) { hien = false; break; } M = nhan(M, maTran(n, t)); }
    if (hien && Math.abs(M[0] * M[4] - M[1] * M[3]) < 1e-4) hien = false;
    el.style.display = hien ? 'block' : 'none'; if (el2) el2.style.display = el.style.display;
    if (!hien) continue;
    if (L.a) { const [, px, py, w, h, pw, ph] = L.a; M = nhan(M, [w / pw, 0, -px, 0, h / ph, -py]); }
    el.style.transform = `matrix(${M[0]},${M[3]},${M[1]},${M[4]},${M[2]},${M[5]})`;
    if (el2) el2.style.transform = el.style.transform;
  }
};

// ---------- màn hình ----------
const cv = $('tim'), g = cv.getContext('2d');
let tl = 1, ox = 0, oy = 0, dpr = 1;
const vua = () => {
  const w = innerWidth, h = innerHeight; tl = Math.min(w / W, h / H); ox = (w - W * tl) / 2; oy = (h - H * tl) / 2;
  $('san-khau').style.transform = `translate(${ox}px,${oy}px) scale(${tl})`;
  dpr = Math.min(2, devicePixelRatio || 1); cv.width = w * dpr; cv.height = h * dpr;
};
addEventListener('resize', vua); vua();

// ---------- trái tim ----------
const MAU = ['#ff5c8a'];
const TIM = MAU.map(m => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.beginPath(); x.moveTo(64, 112); x.bezierCurveTo(8, 72, 8, 20, 40, 18); x.bezierCurveTo(54, 17, 62, 28, 64, 36); x.bezierCurveTo(66, 28, 74, 17, 88, 18); x.bezierCurveTo(120, 20, 120, 72, 64, 112); x.closePath();
  x.fillStyle = m; x.fill(); x.lineWidth = 5; x.strokeStyle = '#ffffffb3'; x.stroke();
  x.beginPath(); x.ellipse(37, 40, 8, 14, .6, 0, 7); x.fillStyle = '#ffffffa6'; x.fill();
  return c;
});
let tims = [];
const thaTim = () => {
  const n = itDong ? 3 : 11, s = Math.max(tl, .28), x = ox + 647 * tl, y = oy + 1985 * tl;
  for (let i = 0; i < n; i++) tims.push({
    x: x + (Math.random() - .5) * 330 * tl, y, t: -i * .045, d: 2 + Math.random() * 1.4, c: TIM[Math.random() * TIM.length | 0],
    r: (62 + Math.random() * 78) * s, cao: (y + 60) * (.55 + Math.random() * .5), lech: (Math.random() - .5) * 620 * tl,
    bd: (22 + Math.random() * 46) * tl, f: 3 + Math.random() * 3, p: Math.random() * 6.3, q: (Math.random() - .5) * .7,
  });
  if (tims.length > 320) tims = tims.slice(-320);
};
let coTim = false;
const veTim = dt => {
  if (!tims.length && !coTim) return;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight); coTim = tims.length > 0;
  tims = tims.filter(h => (h.t += dt) < h.d);
  for (const h of tims) {
    if (h.t < 0) continue;
    const u = h.t / h.d, no = u < .12 ? EZ.B(u / .12) : 1 - .25 * Math.max(0, (u - .6) / .4);
    g.globalAlpha = u > .6 ? 1 - (u - .6) / .4 : 1;
    g.save(); g.translate(h.x + h.lech * u + Math.sin(h.t * h.f + h.p) * h.bd * Math.min(1, u * 3), h.y - h.cao * (itDong ? .25 : 1) * (1 - (1 - u) ** 1.6));
    g.rotate(h.q + Math.sin(h.t * h.f + h.p) * .22); const r = h.r * no; g.drawImage(h.c, -r / 2, -r / 2, r, r); g.restore();
  }
  g.globalAlpha = 1;
};

// ---------- bướm ----------
const b = { x: 685, y: 1188, vx: 0, vy: 0, dx: 685, dy: 1188, den: 0, con: 0, dau: true, h: 1, hx: 1, r: 16, p: 0, s: 1 };
let canh = 0;
const vienNgau = () => { // bay ven khung để không che mặt và chữ
  const m = Math.random();
  return m < .36 ? [70 + Math.random() * 150, 250 + Math.random() * 1500] : m < .72 ? [1070 + Math.random() * 150, 250 + Math.random() * 1500] : m < .88 ? [200 + Math.random() * 900, 110 + Math.random() * 180] : [250 + Math.random() * 800, 1600 + Math.random() * 230];
};
const bayLen = () => { if (itDong) { [b.x, b.y] = CANH[canh].dau; return; } b.dau = false; b.con = 3 + (Math.random() * 3 | 0); b.den = 0; };
const veBuom = (dt, t) => {
  const [px, py] = CANH[canh].dau;
  if (!itDong && canh > 0) {
    b.den -= dt;
    if (b.den <= 0) {
      if (b.dau) bayLen();
      if (b.con-- > 0) { [b.dx, b.dy] = vienNgau(); b.den = .9 + Math.random() * .8; b.dau = false; }
      else { b.dx = px; b.dy = py; b.dau = true; b.den = 4.2 + Math.random() * 1.5; }
    }
  }
  const xa = Math.hypot(b.dx - b.x, b.dy - b.y), nghi = b.dau && xa < 14;
  if (!itDong && canh > 0) {
    b.vx += ((b.dx - b.x) * 6 - b.vx * 3.6) * dt; b.vy += ((b.dy - b.y) * 6 - b.vy * 3.6) * dt;
    const v = Math.hypot(b.vx, b.vy), mx = 1050; if (v > mx) { b.vx *= mx / v; b.vy *= mx / v; }
    b.x += b.vx * dt; b.y += b.vy * dt;
  }
  if (Math.abs(b.vx) > 130) b.h = b.vx < 0 ? 1 : -1;
  if (nghi && canh === 6) b.h = 1;
  b.hx += (b.h - b.hx) * Math.min(1, dt * 9);
  const w = nghi || canh === 0 ? 0 : Math.min(1, Math.hypot(b.vx, b.vy) / 250);
  b.r += ((nghi ? (canh === 6 ? 0 : 16) : 10 + 22 * Math.max(-1, Math.min(1, b.vy / 500))) - b.r) * Math.min(1, dt * 4);
  b.s += (([1, .8, .66, .7, .72, .7, 1][canh]) - b.s) * Math.min(1, dt * 1.5);
  b.p += dt * (itDong ? 0 : 6.283 * (.9 + 3.2 * w));
  const canhBuom = 1 - (nghi || canh === 0 ? .3 : .58) * (.5 - .5 * Math.cos(b.p));
  const hx = Math.abs(b.hx) < .08 ? .08 * b.h : b.hx;
  $('buom').style.transform = `translate(${b.x + w * 7 * Math.sin(t * 7.3)}px,${b.y + w * 15 * Math.sin(t * 10.4)}px) scale(${hx * b.s},${b.s}) rotate(${-b.r}deg)`;
  $('buom').firstElementChild.style.transform = `rotate(45deg) scaleY(${canhBuom}) rotate(-45deg)`;
};

// ---------- nhạc ----------
// Trình duyệt chỉ cho phát tiếng sau một lần chạm, nên nhạc bắt đầu ở lần bấm nút đầu tiên.
const nhac = $('nhac');
let muonNghe = true, daPhat = false;
const veTieng = () => { $('tieng').classList.toggle('tat', !muonNghe); $('tieng').setAttribute('aria-label', muonNghe ? 'Tắt nhạc' : 'Bật nhạc'); };
const phat = () => nhac.play().then(() => { daPhat = true; $('tieng').hidden = false; }).catch(() => {});
$('tieng').addEventListener('click', () => { muonNghe = !muonNghe; veTieng(); muonNghe ? phat() : nhac.pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) nhac.pause(); else if (daPhat && muonNghe) phat(); });

// ---------- điều khiển ----------
let t = CANH[0].doan[0], chay = false, moKhoa = 0, hen;
const nutPhu = () => { $('xem').hidden = chay || !CANH[canh].the || canh === 0; $('lai').hidden = chay || canh !== CANH.length - 1; };
const veNut = () => {
  const cuoi = canh === CANH.length - 1 && !chay, n = $('nut');
  if (cuoi && !$('san-khau').classList.contains('cuoi')) { n.classList.remove('nhan'); void n.offsetWidth; n.classList.add('nhan'); }
  $('san-khau').classList.toggle('cuoi', cuoi); n.setAttribute('aria-label', cuoi ? 'Hẹn gặp nhé!' : 'Click tiếp ik bạn iu');
};
const xong = () => { chay = false; veNut(); $('cac-lop').classList.remove('dang-chay'); moKhoa = performance.now() + NGHI; nutPhu(); $('bao').textContent = CANH[canh].bao || ''; };
const sangCanh = () => {
  canh++; [t] = CANH[canh].doan; chay = true; $('cac-lop').classList.add('dang-chay'); nutPhu(); bayLen();
  if (itDong) { t = CANH[canh].doan[1]; ve(t); xong(); }
};
$('nut').addEventListener('click', () => {
  thaTim();
  if (muonNghe && nhac.paused) phat();
  const n = $('nut'); n.classList.remove('nhan'); void n.offsetWidth; n.classList.add('nhan');
  $('san-khau').classList.add('ngung'); clearTimeout(hen); hen = setTimeout(() => $('san-khau').classList.remove('ngung'), 1100);
  if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) {}
  if (!chay && canh < CANH.length - 1 && performance.now() >= moKhoa) sangCanh();
});
$('lai').addEventListener('click', () => { canh = 0; t = CANH[0].doan[0]; ve(t); veNut(); Object.assign(b, { x: 685, y: 1188, dx: 685, dy: 1188, vx: 0, vy: 0, dau: true, h: 1, hx: 1, r: 16, s: 1 }); moKhoa = 0; nutPhu(); $('nut').focus({ preventScroll: true }); });
const moLon = n => { const thu = n === 'thu'; $('anh-lon').src = `assets/${n}.webp`; $('anh-lon').alt = ALT[n]; $('chu').hidden = !thu; $('anh-lon').hidden = thu; $('khung').showModal(); $('khung').scrollTop = 0; };
$('xem').addEventListener('click', () => moLon(CANH[canh].the));
$('cac-lop').addEventListener('click', e => { const c = e.target.closest('.the'); if (c && !chay && canh > 0) moLon(c.dataset.the); });
$('dong').addEventListener('click', () => $('khung').close());
$('khung').addEventListener('click', e => { if (e.target === $('khung')) $('khung').close(); });

let truoc = 0;
const khung = now => {
  const dt = Math.min(.05, (now - truoc) / 1000 || 0); truoc = now;
  if (chay) { t = Math.min(CANH[canh].doan[1], t + dt); ve(t); if (t >= CANH[canh].doan[1]) xong(); }
  veBuom(dt, now / 1000); veTim(dt); requestAnimationFrame(khung);
};
const batDau = () => { if (!$('cho')) return; $('cho').remove(); ve(t); $('san-khau').style.visibility = 'visible'; requestAnimationFrame(khung); };
const taiXong = i => i.complete ? Promise.resolve() : new Promise(r => { i.onload = i.onerror = r; });
Promise.all([...document.images].filter(i => i.id !== 'anh-lon').map(taiXong)).then(batDau); setTimeout(batDau, 8000);
}
