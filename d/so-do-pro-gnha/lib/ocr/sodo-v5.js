(function(){
'use strict';
const G = window.GNHA_PRO;
if (!G) return;
const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
const fmt = (v, d) => (v == null || !isFinite(v)) ? '—' : Number(v).toLocaleString('vi-VN', { minimumFractionDigits: d == null ? 1 : d, maximumFractionDigits: d == null ? 1 : d });
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const V4 = window.GNHA_V4 || {};
const GOAL = {
  moigioi: { ic: '🤝', ten: 'Môi giới', viec: 'Đăng tin 3D', hot: 'share3d' },
  canbo: { ic: '📐', ten: 'Cán bộ / Công ty đo vẽ', viec: 'Lấy tọa độ VN2000', hot: 'xy' },
  congty: { ic: '📐', ten: 'Cán bộ / Công ty đo vẽ', viec: 'Lấy tọa độ VN2000', hot: 'xy' },
  nganhang: { ic: '🏦', ten: 'Ngân hàng', viec: 'Kiểm tài sản', hot: 'pdf' },
  muaban: { ic: '🏠', ten: 'Người mua bán', viec: 'Xem quy hoạch', hot: 'pdf' }
};
const MODE = { toado: 'Có sổ, có tọa độ', canh: 'Sổ cũ chỉ có cạnh', khongso: 'Không có sổ', vetay: 'Sơ đồ vẽ tay' };
let mode = null;
try { mode = sessionStorage.getItem('gnha_sdp_mode'); } catch(e){}
function role(){ return (V4.role) || null; }

/* ================= Đường dẫn ================= */
const crumb = document.createElement('div'); crumb.id = 'v5Crumb';
const anchor = $('#sdpToolBar') || $('header') || document.body.firstChild;
if (anchor && anchor.parentElement) anchor.parentElement.insertBefore(crumb, anchor.nextSibling); else document.body.prepend(crumb);
function stepNo(){
  const st = $$('#v4Steps .v4st'); if (!st.length || $('#v4Journey').style.display === 'none') return '';
  let i = st.findIndex(s => s.classList.contains('cur'));
  if (i < 0) i = st.length - 1;
  return 'Bước ' + (i + 1) + '/' + st.length;
}
function renderCrumb(){
  const r = role(); const g = r && GOAL[r];
  const home = $('#sdpHome'); const onHome = home && home.classList.contains('on');
  if (!g) { crumb.style.display = 'none'; return; }
  crumb.style.display = '';
  let h = '<button type="button" class="v5cb" data-go="goal">' + g.ic + ' ' + esc(g.ten) + ': ' + esc(g.viec) + ' <u>Đổi</u></button>';
  if (mode && !onHome) h += ' <span>›</span> <button type="button" class="v5cb" data-go="mode">' + esc(MODE[mode] || mode) + ' <u>Đổi</u></button>';
  const sn = stepNo();
  if (sn && !onHome) h += ' <span>›</span> <b>' + sn + '</b>';
  crumb.innerHTML = h;
  const hm = $('#sdpHome');
  if (hm && hm.classList.contains('on')) {
    let hc = $('#v5CrumbHome');
    if (!hc) { hc = document.createElement('div'); hc.id = 'v5CrumbHome'; const a = hm.querySelector('.sdpAsk'); if (a) a.parentElement.insertBefore(hc, a); }
    if (hc.innerHTML !== h) hc.innerHTML = h;
  }
}
document.addEventListener('click', e => { if (!(e.target.closest && e.target.closest('#v5Crumb, #v5CrumbHome'))) return;
  const b = e.target.closest('[data-go]'); if (!b) return;
  if (b.dataset.go === 'goal') { const rb = $('#v4Role'); if (rb) rb.classList.add('on'); }
  else { const h = $('#sdpHome'); if (h) { h.classList.add('on'); $('#sdpNoSo') && $('#sdpNoSo').classList.remove('on'); } }
});
document.addEventListener('click', e => {
  const c = e.target.closest && e.target.closest('.sdpCard[data-mode]');
  if (c) { mode = c.dataset.mode; try { sessionStorage.setItem('gnha_sdp_mode', mode); } catch(x){} setTimeout(renderCrumb, 50); }
  if (e.target.closest && e.target.closest('#sdpSample')) { mode = 'canh'; try { sessionStorage.setItem('gnha_sdp_mode', mode); } catch(x){} }
  if (e.target.closest && e.target.closest('#sdpHomeFile')) {}
}, true);
$('#sdpHomeFile') && $('#sdpHomeFile').addEventListener('change', () => { if (!mode) mode = 'canh'; setTimeout(renderCrumb, 50); });

// câu hỏi thứ hai ngắn gọn + tiêu đề theo mục tiêu
(function(){
  const ask = $('.sdpAsk'); if (ask) ask.innerHTML = '<span id="v5AskGoal"></span>Anh/chị đang có gì trong tay?';
})();

/* ================= Hành trình theo mục tiêu ================= */
function adaptJourney(){
  const r = role(); const steps = $$('#v4Steps .v4st');
  if (!r || !steps.length) return;
  const ren = {
    moigioi: { 'Quy hoạch & tọa độ': 'Xem thửa', 'Xuất file': 'Chia sẻ link' },
    nganhang: { 'Quy hoạch & tọa độ': 'Kiểm tài sản & quy hoạch', 'Xuất file': 'Xuất PDF thẩm định' },
    muaban: { 'Quy hoạch & tọa độ': 'Thửa có dính quy hoạch?', 'Xuất file': 'Lưu kết quả' },
    canbo: { 'Quy hoạch & tọa độ': 'Tọa độ VN2000', 'Xuất file': 'Xuất DXF/CSV' },
    congty: { 'Quy hoạch & tọa độ': 'Tọa độ VN2000', 'Xuất file': 'Xuất DXF/CSV' }
  }[r] || {};
  steps.forEach(s => {
    const txt = Array.from(s.childNodes).filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
    if (!s.dataset.orig) s.dataset.orig = txt;
    const want = ren[s.dataset.orig];
    if (want) { const n = Array.from(s.childNodes).find(n => n.nodeType === 3 && n.textContent.trim()); if (n && n.textContent.trim() !== want) n.textContent = want; }
  });
}

/* ================= Kính lúp ================= */
const loupe = document.createElement('canvas'); loupe.id = 'v5Loupe'; loupe.width = 240; loupe.height = 240;
document.body.appendChild(loupe);
let zoom = 1;
function setupSketch(){
  const sk = $('#sdpSketch'), wrap = $('#sdpSketchWrap');
  if (!sk || !wrap || wrap.dataset.v5) return;
  wrap.dataset.v5 = '1';
  const tools = document.createElement('div'); tools.className = 'v5zoom';
  tools.innerHTML = '<button type="button" class="btn" id="v5ZoomOut">－ Nhỏ</button><button type="button" class="btn" id="v5ZoomIn">＋ Phóng to</button><button type="button" class="btn" id="v5ZoomFit">Vừa khung</button><span class="hint" id="v5ZoomN">100%</span><span class="hint">Giữ và kéo trên sơ đồ để hiện kính lúp, thả tay để đặt góc.</span>';
  wrap.parentElement.insertBefore(tools, wrap);
  const undo = $('#sdpUndo'); if (undo) { undo.classList.remove('sm'); undo.classList.add('v5undo'); }
  function applyZoom(){ sk.style.width = (zoom * 100) + '%'; sk.style.maxWidth = 'none'; $('#v5ZoomN').textContent = Math.round(zoom * 100) + '%'; }
  function setZoom(z, cx, cy){
    const old = zoom; zoom = Math.max(1, Math.min(6, z));
    const rx = cx == null ? 0.5 : (wrap.scrollLeft + cx) / (wrap.scrollWidth || 1);
    const ry = cy == null ? 0.5 : (wrap.scrollTop + cy) / (wrap.scrollHeight || 1);
    applyZoom();
    wrap.scrollLeft = rx * wrap.scrollWidth - (cx == null ? wrap.clientWidth / 2 : cx);
    wrap.scrollTop = ry * wrap.scrollHeight - (cy == null ? wrap.clientHeight / 2 : cy);
  }
  $('#v5ZoomIn').onclick = () => setZoom(zoom * 1.5);
  $('#v5ZoomOut').onclick = () => setZoom(zoom / 1.5);
  $('#v5ZoomFit').onclick = () => setZoom(1);
  sk.style.touchAction = 'none';

  const pts = new Map();
  let press = null, pinch = null, handled = false, lastPt = null;
  function draw(cx, cy){
    const r = sk.getBoundingClientRect();
    const x = (cx - r.left) * sk.width / r.width, y = (cy - r.top) * sk.height / r.height;
    const c = loupe.getContext('2d');
    const D = 240, Z = 3;
    c.save(); c.clearRect(0, 0, D, D);
    c.beginPath(); c.arc(D / 2, D / 2, D / 2, 0, Math.PI * 2); c.clip();
    c.fillStyle = '#fff'; c.fillRect(0, 0, D, D);
    const dispScale = r.width / sk.width; // px màn hình trên px canvas
    const srcSize = D / (Z * dispScale); // vùng canvas nguồn
    c.imageSmoothingEnabled = false;
    c.drawImage(sk, x - srcSize / 2, y - srcSize / 2, srcSize, srcSize, 0, 0, D, D);
    c.strokeStyle = '#d32020'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(D / 2, D / 2 - 26); c.lineTo(D / 2, D / 2 - 6); c.moveTo(D / 2, D / 2 + 6); c.lineTo(D / 2, D / 2 + 26);
    c.moveTo(D / 2 - 26, D / 2); c.lineTo(D / 2 - 6, D / 2); c.moveTo(D / 2 + 6, D / 2); c.lineTo(D / 2 + 26, D / 2); c.stroke();
    c.beginPath(); c.arc(D / 2, D / 2, 3, 0, Math.PI * 2); c.fillStyle = '#d32020'; c.fill();
    c.restore();
    loupe.style.display = 'block';
    const L = 120;
    let left = cx - L / 2, top = cy - L - 70;
    if (top < 4) top = cy + 50;
    left = Math.max(4, Math.min(window.innerWidth - L - 4, left));
    loupe.style.left = left + 'px'; loupe.style.top = top + 'px';
  }
  function hide(){ loupe.style.display = 'none'; }
  sk.addEventListener('pointerdown', e => {
    pts.set(e.pointerId, e);
    if (pts.size === 2) { const a = Array.from(pts.values()); pinch = { d: Math.hypot(a[0].clientX - a[1].clientX, a[0].clientY - a[1].clientY), z: zoom }; press = null; hide(); return; }
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    press = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    lastPt = { x: e.clientX, y: e.clientY };
    try { sk.setPointerCapture(e.pointerId); } catch(x){}
    draw(e.clientX, e.clientY);
  });
  sk.addEventListener('pointermove', e => {
    if (pts.has(e.pointerId)) pts.set(e.pointerId, e);
    if (pinch && pts.size === 2) {
      const a = Array.from(pts.values());
      const d = Math.hypot(a[0].clientX - a[1].clientX, a[0].clientY - a[1].clientY);
      const wr = wrap.getBoundingClientRect();
      const nz = pinch.z * d / pinch.d;
      if (Math.abs(nz - zoom) > 0.02) { zoom = Math.max(1, Math.min(6, nz)); sk.style.width = (zoom * 100) + '%'; sk.style.maxWidth = 'none'; $('#v5ZoomN').textContent = Math.round(zoom * 100) + '%'; }
      return;
    }
    if (press && press.id === e.pointerId) {
      if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 6) press.moved = true;
      lastPt = { x: e.clientX, y: e.clientY };
      draw(e.clientX, e.clientY);
    }
  });
  function up(e){
    pts.delete(e.pointerId);
    if (pinch) { if (pts.size < 2) pinch = null; handled = true; setTimeout(() => handled = false, 400); hide(); return; }
    if (!press || press.id !== e.pointerId) return;
    const p = lastPt || { x: e.clientX, y: e.clientY };
    press = null; hide();
    handled = true;
    const ui = window.GNHA_SDP_UI;
    sk.dispatchEvent(new MouseEvent('click', { clientX: p.x, clientY: p.y, bubbles: true, cancelable: true, view: window }));
    setTimeout(() => { handled = false; }, 400);
  }
  sk.addEventListener('pointerup', up);
  sk.addEventListener('pointercancel', e => { pts.delete(e.pointerId); press = null; pinch = null; hide(); });
  // chặn click gốc (đặt góc lúc nhấc tay đã làm ở pointerup); chuột vẫn sinh click sau pointerup
  sk.addEventListener('click', e => { if (e.isTrusted) e.stopImmediatePropagation(); }, true);
  sk.addEventListener('contextmenu', e => e.preventDefault());
}
setInterval(setupSketch, 800);

/* ================= Xuất file ================= */
function dl(name, content, mime){
  const blob = content instanceof Blob ? content : new Blob([content], { type: mime || 'application/octet-stream' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.rel = 'noopener';
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
}
function pts(){ return G.S.pts.filter(p => isFinite(p.x) && isFinite(p.y)); }
function cmTxt(){ return G.S.cm != null ? String(G.S.cm).replace('.', ',') + '°' : ''; }
function base(){ return 'Gnha_thua_' + String(G.S.name || 'dat').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^A-Za-z0-9]+/g, '_').slice(0, 30); }
function rowsXY(){
  return pts().map((p, i) => { const w = G.toWGS(p); return [i + 1, +p.x.toFixed(3), +p.y.toFixed(3), +w[1].toFixed(7), +w[0].toFixed(7)]; });
}
function csvXY(){
  let s = '\ufeffGóc,X_Bac_m,Y_Dong_m,Vi_do,Kinh_do,He_toa_do\n';
  rowsXY().forEach(r => { s += r.concat(['"VN2000 mui 3 do, kinh tuyen truc ' + (G.S.cm != null ? G.S.cm : '') + '"']).join(',') + '\n'; });
  if (G.refCoords && G.refCoords()) s += '\n"' + G.REF_NOTE + '"\n';
  dl(base() + '_toa_do_VN2000.csv', s, 'text/csv;charset=utf-8');
}
// XLSX tối giản (zip không nén)
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u8){ let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function zip(files){
  const enc = new TextEncoder(); const parts = [], cd = []; let off = 0;
  files.forEach(f => {
    const name = enc.encode(f.name), data = typeof f.data === 'string' ? enc.encode(f.data) : f.data;
    const crc = crc32(data);
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
    lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, name.length, true);
    parts.push(new Uint8Array(lh.buffer), name, data);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true);
    ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, name.length, true); ch.setUint32(42, off, true);
    cd.push(new Uint8Array(ch.buffer), name);
    off += 30 + name.length + data.length;
  });
  let cdSize = 0; cd.forEach(x => cdSize += x.length);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, cdSize, true); end.setUint32(16, off, true);
  return new Blob(parts.concat(cd, [new Uint8Array(end.buffer)]));
}
function colName(i){ return String.fromCharCode(65 + i); }
function xlsxXY(){
  const rows = [['Góc', 'X - Bắc (m)', 'Y - Đông (m)', 'Vĩ độ', 'Kinh độ', 'Hệ tọa độ']].concat(rowsXY().map(r => r.concat(['VN2000, kinh tuyến trục ' + cmTxt()])));
  rows.push([]); rows.push(['Diện tích (m²)', +G.area(pts()).toFixed(2)]);
  if (G.refCoords && G.refCoords()) { rows.push([]); rows.push(['Lưu ý', G.REF_NOTE]); }
  const sheet = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>' +
    rows.map((r, i) => '<row r="' + (i + 1) + '">' + r.map((v, j) => typeof v === 'number' ? '<c r="' + colName(j) + (i + 1) + '"><v>' + v + '</v></c>' : '<c r="' + colName(j) + (i + 1) + '" t="inlineStr"><is><t>' + esc(v) + '</t></is></c>').join('') + '</row>').join('') +
    '</sheetData></worksheet>';
  const blob = zip([
    { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>' },
    { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
    { name: 'xl/workbook.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Toa do VN2000" sheetId="1" r:id="rId1"/></sheets></workbook>' },
    { name: 'xl/_rels/workbook.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>' },
    { name: 'xl/worksheets/sheet1.xml', data: sheet }
  ]);
  dl(base() + '_toa_do_VN2000.xlsx', blob, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}
// Shapefile polygon VN2000
function shpVN2000(){
  const P = pts(); if (P.length < 3) return;
  let ring = P.map(p => [p.y, p.x]); // Đông, Bắc
  let a2 = 0; for (let i = 0; i < ring.length; i++) { const j = (i + 1) % ring.length; a2 += ring[i][0] * ring[j][1] - ring[j][0] * ring[i][1]; }
  if (a2 > 0) ring.reverse(); // shapefile: vòng ngoài theo chiều kim đồng hồ
  ring.push(ring[0]);
  const xs = ring.map(p => p[0]), ys = ring.map(p => p[1]);
  const bb = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  const contentLen = 4 + 32 + 4 + 4 + 4 + 16 * ring.length; // bytes
  const shp = new ArrayBuffer(100 + 8 + contentLen), v = new DataView(shp);
  const shx = new ArrayBuffer(100 + 8), x = new DataView(shx);
  [[v, 100 + 8 + contentLen], [x, 108]].forEach(([d, len]) => {
    d.setInt32(0, 9994, false); d.setInt32(24, len / 2, false); d.setInt32(28, 1000, true); d.setInt32(32, 5, true);
    d.setFloat64(36, bb[0], true); d.setFloat64(44, bb[1], true); d.setFloat64(52, bb[2], true); d.setFloat64(60, bb[3], true);
  });
  v.setInt32(100, 1, false); v.setInt32(104, contentLen / 2, false);
  let o = 108; v.setInt32(o, 5, true); o += 4;
  v.setFloat64(o, bb[0], true); v.setFloat64(o + 8, bb[1], true); v.setFloat64(o + 16, bb[2], true); v.setFloat64(o + 24, bb[3], true); o += 32;
  v.setInt32(o, 1, true); v.setInt32(o + 4, ring.length, true); v.setInt32(o + 8, 0, true); o += 12;
  ring.forEach(p => { v.setFloat64(o, p[0], true); v.setFloat64(o + 8, p[1], true); o += 16; });
  x.setInt32(100, 1, false); x.setInt32(104, contentLen / 2, false); x.setInt32(50 * 2 + 0, 50, false); x.setInt32(104, contentLen / 2, false);
  // dbf
  const fields = [['TEN', 'C', 60], ['DIEN_TICH', 'N', 18], ['KINH_TUYEN', 'C', 20]];
  const recLen = 1 + fields.reduce((s, f) => s + f[2], 0);
  const hLen = 32 + 32 * fields.length + 1;
  const dbf = new ArrayBuffer(hLen + recLen + 1), d = new DataView(dbf), u = new Uint8Array(dbf);
  d.setUint8(0, 3); d.setUint8(1, 126); d.setUint8(2, 12); d.setUint8(3, 30); d.setUint32(4, 1, true); d.setUint16(8, hLen, true); d.setUint16(10, recLen, true);
  fields.forEach((f, i) => { const b = 32 + 32 * i; for (let k = 0; k < f[0].length; k++) u[b + k] = f[0].charCodeAt(k); u[b + 11] = f[1].charCodeAt(0); u[b + 16] = f[2]; u[b + 17] = f[0] === 'DIEN_TICH' ? 2 : 0; });
  u[hLen - 1] = 0x0d;
  const vals = [String(G.S.name || 'Thua dat').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'), G.area(P).toFixed(2), 'KT ' + (G.S.cm != null ? G.S.cm : '')];
  let p0 = hLen; u[p0++] = 0x20;
  fields.forEach((f, i) => { let s = vals[i]; s = f[1] === 'N' ? s.padStart(f[2], ' ') : s.slice(0, f[2]).padEnd(f[2], ' '); for (let k = 0; k < f[2]; k++) u[p0++] = s.charCodeAt(k) & 0xff; });
  u[p0] = 0x1a;
  const cm = G.S.cm != null ? +G.S.cm : 105;
  const prj = 'PROJCS["VN-2000 / TM-3 ' + cm + '",GEOGCS["VN-2000",DATUM["Vietnam_2000",SPHEROID["WGS 84",6378137,298.257223563]],PRIMEM["Greenwich",0],UNIT["degree",0.0174532925199433]],PROJECTION["Transverse_Mercator"],PARAMETER["latitude_of_origin",0],PARAMETER["central_meridian",' + cm + '],PARAMETER["scale_factor",0.9999],PARAMETER["false_easting",500000],PARAMETER["false_northing",0],UNIT["metre",1]]';
  const b = base();
  dl(b + '_VN2000_shp.zip', zip([
    { name: b + '.shp', data: new Uint8Array(shp) }, { name: b + '.shx', data: new Uint8Array(shx) }, { name: b + '.dbf', data: u }, { name: b + '.prj', data: prj },
    { name: b + '.geojson', data: JSON.stringify(G.geojsonObj([G.currentThua()]), null, 1) }
  ]), 'application/zip');
}
function geojson(){ const b = $('#exGeo'); if (b) b.click(); }
function kml(){ const b = $('#exKml'); if (b) b.click(); }
function dxf(){ const b = $('#exDxf'); if (b) b.click(); }
function loadScriptV6(src){ return new Promise((res, rej) => { if (document.querySelector('script[src="' + src + '"]')) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
async function pdf(){
  const res = $('#v4Result'); if (!res) return;
  G.toast('Đang tạo file PDF…');
  try {
    await loadScriptV6('lib/html2canvas.min.js');
    await loadScriptV6('lib/jspdf.umd.min.js');
    const clone = res.cloneNode(true);
    clone.querySelectorAll('button,input,select,.v5exp,#v5GoalCta').forEach(x => x.remove());
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;left:-10000px;top:0;width:760px;background:#fff;padding:24px;font-family:Arial,sans-serif;color:#1d2b3a';
    box.innerHTML = '<h2 style="color:#0f2a4a;margin:0 0 10px">Gnhà Sổ đỏ Pro – Báo cáo thửa</h2>';
    clone.style.display = 'block';
    box.appendChild(clone);
    if (G.refCoords && G.refCoords()) { const nt = document.createElement('div'); nt.style.cssText = 'margin-top:12px;padding:10px 12px;border:2px solid #b26a00;background:#fff6e0;color:#7a3e00;font-weight:700;font-size:15px'; nt.textContent = 'Lưu ý: ' + G.REF_NOTE; box.appendChild(nt); }
    const foot = document.createElement('div');
    foot.style.cssText = 'margin-top:12px;color:#5d6b7a;font-size:13px';
    foot.textContent = 'Ngày lập: ' + new Date().toLocaleDateString('vi-VN') + ' · Gnhà';
    box.appendChild(foot);
    document.body.appendChild(box);
    const canvas = await html2canvas(box, { scale: 2, backgroundColor: '#ffffff', useCORS: true });
    box.remove();
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const pw = 210, ph = 297, m = 8;
    const iw = pw - 2 * m;
    const ih = canvas.height * iw / canvas.width;
    const pageH = ph - 2 * m;
    let y = 0, page = 0;
    while (y < ih - 0.5) {
      if (page > 0) doc.addPage();
      // cắt theo trang
      const sliceH = Math.min(pageH, ih - y);
      const sc = document.createElement('canvas');
      sc.width = canvas.width;
      sc.height = Math.round(sliceH * canvas.width / iw);
      sc.getContext('2d').drawImage(canvas, 0, Math.round(y * canvas.width / iw), canvas.width, sc.height, 0, 0, canvas.width, sc.height);
      doc.addImage(sc.toDataURL('image/jpeg', 0.92), 'JPEG', m, m, iw, sliceH);
      y += pageH; page++;
    }
    const blob = doc.output('blob');
    dl(base() + '_bao_cao.pdf', blob, 'application/pdf');
    G.toast('Đã tải file PDF báo cáo.');
  } catch (e) {
    console.warn(e);
    G.toast('Chưa tạo được PDF: ' + (e && e.message || e));
  }
}
function share(is3d){
  window.__v4Share3D = !!is3d;
  const b = $('#sdpShare');
  if (b) { b.click(); return; }
  navigator.clipboard && navigator.clipboard.writeText(location.href); G.toast('Đã chép link');
}
const EXP = {
  xy: { ic: '📍', t: 'Tọa độ VN2000 (.csv / .xlsx)', d: 'Bảng tọa độ các góc theo VN2000. Mở bằng Excel hoặc phần mềm đo đạc.', run: null },
  dxf: { ic: '📐', t: 'DXF (CAD)', d: 'Hình thửa theo tọa độ VN2000. Mở bằng AutoCAD, Civil 3D: File → Open.', run: dxf },
  kml: { ic: '🌍', t: 'KML (Google Earth)', d: 'Vị trí thửa trên ảnh vệ tinh. Mở bằng Google Earth trên máy tính hoặc điện thoại.', run: kml },
  shp: { ic: '🗺️', t: 'SHP / GeoJSON (GIS)', d: 'File .zip gồm shapefile VN2000 và GeoJSON. Mở bằng QGIS, ArcGIS, hoặc geojson.io.', run: shpVN2000 },
  pdf: { ic: '📄', t: 'PDF báo cáo', d: 'Bản báo cáo kết quả để in hoặc gửi. Chọn «Lưu thành PDF» trong hộp in.', run: pdf },
  share: { ic: '🔗', t: 'Chia sẻ link', d: 'Tạo link gửi qua Zalo. Người nhận mở ra thấy đúng thửa trên bản đồ.', run: () => share(false) },
  share3d: { ic: '🌐', t: 'Đăng tin 3D / chia sẻ link', d: 'Tạo link tin 3D quay 360° để gửi khách qua Zalo.', run: () => share(true) }
};
function expBlock(where){
  const r = role(); const hot = (r && GOAL[r] && GOAL[r].hot) || 'pdf';
  let keys = ['xy', 'dxf', 'kml', 'shp', 'pdf', 'share'];
  if (hot === 'share3d') keys = ['share3d'].concat(keys.filter(k => k !== 'share'));
  keys = [hot].concat(keys.filter(k => k !== hot));
  if (r === 'muaban') keys = ['pdf'].concat(keys.filter(k => k !== 'pdf'));
  return '<div class="v5exp" data-where="' + where + '"><div class="v5expHd">📤 Xuất file</div><div class="v5expGrid">' + keys.map(k => {
    const e = EXP[k];
    if (k === 'xy') return '<div class="v5expBtn' + (k === hot ? ' hot' : '') + '"><b>' + e.ic + ' ' + e.t + '</b><small>' + e.d + '</small><div class="v5xy"><button type="button" data-v5exp="csv">⬇ .csv</button><button type="button" data-v5exp="xlsx">⬇ .xlsx</button></div></div>';
    return '<button type="button" class="v5expBtn' + (k === hot ? ' hot' : '') + '" data-v5exp="' + k + '"><b>' + e.ic + ' ' + e.t + '</b><small>' + e.d + '</small></button>';
  }).join('') + '</div></div>';
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-v5exp]'); if (!b) return;
  if (pts().length < 3) { G.toast('Chưa có hình thửa để xuất'); return; }
  const k = b.dataset.v5exp;
  if (k === 'csv') csvXY(); else if (k === 'xlsx') xlsxXY(); else if (EXP[k]) EXP[k].run();
  window.__v5Exported = true;
});
// thanh dưới
const bar = $('#sdpNext');
if (bar) {
  const bb = document.createElement('button'); bb.type = 'button'; bb.className = 'btn sm v5barExp'; bb.id = 'v5BarExp'; bb.textContent = '📤 Xuất file';
  bar.insertBefore(bb, bar.firstChild.nextSibling);
  bb.onclick = () => {
    let box = $('#v5ExpBottom');
    if (!box) { box = document.createElement('div'); box.id = 'v5ExpBottom'; document.body.appendChild(box); }
    if (box.classList.contains('on')) { box.classList.remove('on'); return; }
    if (pts().length < 3) { G.toast('Chưa có kết quả thửa. Làm xong các bước trước đã.'); return; }
    box.innerHTML = '<button type="button" class="v5close" id="v5ExpClose">✕</button>' + expBlock('bottom');
    box.classList.add('on');
    $('#v5ExpClose').onclick = () => box.classList.remove('on');
  };
}

/* ================= Kết quả: xuất + QHPK + CTA ================= */
let lastQH = null;
function goalCta(){
  const r = role();
  if (r === 'moigioi') return '<div id="v5GoalCta" class="v5cta"><b>🤝 Việc của môi giới: đăng tin 3D</b><div>Thêm ảnh thật ở khung «Đăng tin 3D 360°» bên dưới, rồi bấm nút chia sẻ link.</div><button type="button" class="btn" data-v5exp="share3d">🌐 Đăng tin 3D / chia sẻ link</button></div>';
  if (r === 'canbo' || r === 'congty') return '<div id="v5GoalCta" class="v5cta"><b>📐 Việc của đo vẽ: lấy tọa độ VN2000</b><div>Tải bảng tọa độ hoặc file CAD ở khung «Xuất file» ngay dưới.</div><button type="button" class="btn" data-v5scroll="exp">📤 Tới khung Xuất file</button></div>';
  if (r === 'nganhang') return '<div id="v5GoalCta" class="v5cta"><b>🏦 Việc của ngân hàng: kiểm tài sản</b><div>Xem diện tích, tọa độ và quy hoạch, rồi xuất PDF thẩm định.</div><button type="button" class="btn" data-v5exp="pdf">📄 Xuất PDF thẩm định</button></div>';
  return '';
}
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-v5scroll]')) { const x = $('#v5ExpInline'); if (x) x.scrollIntoView({ behavior: 'smooth', block: 'center' }); } });

function decorateResult(){
  const res = $('#v4Result');
  if (!res || !res.classList.contains('on')) return;
  const old = $('#v4Exports'); if (old) old.style.display = 'none';
  const csv = $('#v4CsvXY'); if (csv) csv.style.display = 'none';
  if (!$('#v5GoalCta') && goalCta()) res.insertAdjacentHTML('afterbegin', goalCta());
  let box = $('#v5ExpInline');
  if (!box) { box = document.createElement('div'); box.id = 'v5ExpInline'; res.appendChild(box); }
  const want = expBlock('inline');
  if (box.dataset.role !== String(role())) { box.innerHTML = want; box.dataset.role = String(role()); }
  // chuyển khối xuất lên ngay dưới kết quả: đặt sau phần quy hoạch
  const qh = $('#v4QH');
  if (qh && qh.nextSibling !== box) qh.parentElement.insertBefore(box, qh.nextSibling);
}
const resObs = new MutationObserver(() => { decorateResult(); renderCrumb(); });
if ($('#v4Result')) resObs.observe($('#v4Result'), { childList: true, attributes: true, subtree: false });

/* ================= QHPK ================= */
const TT16 = null;
const QHPK_BASE = (window.GNHA_QHPK_BASE || 'https://phanquangthang1978-eng.github.io/gnha-qhpk-tiles/');
let qhIndex = null;
async function loadIndex(){
  if (qhIndex) return qhIndex;
  try { qhIndex = await fetch(QHPK_BASE + 'index.json').then(r => r.ok ? r.json() : []); } catch(e) { qhIndex = []; }
  return qhIndex;
}
const tileCache = {};
async function tile(t, key){
  const id = t + '/' + key;
  if (!(id in tileCache)) tileCache[id] = fetch(QHPK_BASE + t + '/' + key + '.json.gz').then(async r => { if (!r.ok) return null; const buf = await r.arrayBuffer(); const u = new Uint8Array(buf); if (u[0] === 0x1f && u[1] === 0x8b) { const ds = new DecompressionStream('gzip'); const out = await new Response(new Blob([buf]).stream().pipeThrough(ds)).text(); return JSON.parse(out); } return JSON.parse(new TextDecoder().decode(u)); }).catch(() => null);
  return tileCache[id];
}
function inRing(pt, ring){
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
    if (((yi > pt[1]) !== (yj > pt[1])) && (pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi)) c = !c;
  }
  return c;
}
const CELL = 0.01;
async function qh16For(ll){
  const idx = await loadIndex();
  const c = ll[0];
  const hits = idx.filter(p => c[0] >= p.bbox[0] && c[0] <= p.bbox[2] && c[1] >= p.bbox[1] && c[1] <= p.bbox[3]);
  if (!hits.length) return null;
  const lngs = ll.map(p => p[0]), lats = ll.map(p => p[1]);
  for (const hit of hits) {
  const feats = []; const seen = new Set();

  for (let x = Math.floor(Math.min(...lngs) / CELL); x <= Math.floor(Math.max(...lngs) / CELL); x++)
    for (let y = Math.floor(Math.min(...lats) / CELL); y <= Math.floor(Math.max(...lats) / CELL); y++) {
      const t = await tile(hit.dir, x + '_' + y);
      if (!t) continue;
      t.f.forEach(f => { if (seen.has(f.id)) return; seen.add(f.id); feats.push(f); });
    }
  if (feats.length) return { ten: hit.ten, feats, qd: hit.qd || '' };
  }
  return null;

}
function polysOf(geom){ return geom.type === 'Polygon' ? [geom.coordinates] : geom.type === 'MultiPolygon' ? geom.coordinates : []; }
function cleanRows(rows, Ap){
  // rows: [{k, ten, mau, a, qd}]
  const named = rows.filter(r => r.k && r.ten && !/chưa có tên/i.test(r.ten));
  const unnamed = rows.filter(r => !(r.k && r.ten && !/chưa có tên/i.test(r.ten)));
  unnamed.forEach(u => {
    if (named.length) { const big = named.slice().sort((a, b) => b.a - a.a)[0]; big.a += u.a; }
    else rows.push({ k: 'DGT', ten: 'Đất giao thông / chưa phân loại', mau: '#bdbdbd', a: u.a });
  });
  let out = named.length ? named : rows.filter(r => r.ten);
  // mảnh dưới 1% gộp vào loại lớn nhất
  out.sort((a, b) => b.a - a.a);
  const keep = [];
  out.forEach((r, i) => { if (i > 0 && r.a / Ap < 0.01) out[0].a += r.a; else keep.push(r); });
  return keep;
}
function tableHtml(title, rows, Ap, qd, answer){
  let h = answer;
  h += '<div class="v5qhsrc">' + title + (qd ? ' · Số quyết định: ' + esc(qd) : '') + '</div>';
  h += '<div style="overflow:auto"><table class="v5qhtbl"><thead><tr><th>Màu</th><th>Ký hiệu</th><th>Loại đất quy hoạch</th><th>Diện tích (m²)</th><th>Tỷ lệ</th><th>Số quyết định</th></tr></thead><tbody>' +
    rows.map(r => '<tr><td><i class="v5sw" style="background:' + esc(r.mau || '#eee') + '"></i></td><td><b>' + esc(r.k || '') + '</b></td><td>' + esc(r.ten) + '</td><td>' + fmt(r.a, 1) + '</td><td>' + fmt(r.a / Ap * 100, 1) + '%</td><td>' + esc(r.qd || qd || '—') + '</td></tr>').join('') + '</tbody></table></div>';
  return h;
}
const PLAN_OK = /^(ODT|ONT|DGT|DHT|SON|MNC|DTL|CLN|LUC|LUK|BHK|HNK|NTS|RSX|RPH|RDD|NKH|CAN|TIN|TON|SKC|SKK|TSC|DTS|CQP|CAN)$/;
function soMucDich(){
  try { const v = sessionStorage.getItem('gnha_sdp_mucdich'); if (v) return v; } catch(e){}
  const ui = window.GNHA_SDP_UI; const t = ui && ui.st && ui.st.res && ui.st.res.info && ui.st.res.info.ocrText;
  if (!t) return '';
  const m = String(t).match(/M[ụu]\s*c\s*[đd][íi]ch\s*s[ửu]\s*d[ụu]ng\s*[:.]?\s*([^\n.;]{3,80})/i);
  return m ? m[1].trim() : '';
}
function nhomDat(s){
  s = String(s || '').toLowerCase();
  if (/giao thông|đường/.test(s)) return 'giao thông';
  if (/ở tại|đất ở|nhà ở|thổ cư|\bont\b|\bodt\b|\bnno\b/.test(s)) return 'đất ở';
  if (/lúa|\bluc\b|\bluk\b/.test(s)) return 'đất trồng lúa';
  if (/cây lâu năm|\bcln\b|vườn/.test(s)) return 'đất trồng cây lâu năm';
  if (/cây hằng năm|hàng năm|\bbhk\b|\bhnk\b/.test(s)) return 'đất trồng cây hằng năm';
  if (/nuôi trồng|thủy sản|thuỷ sản|\bnts\b/.test(s)) return 'đất nuôi trồng thủy sản';
  if (/rừng/.test(s)) return 'đất rừng';
  if (/nông nghiệp/.test(s)) return 'đất nông nghiệp';
  if (/thương mại|dịch vụ|\btmd\b/.test(s)) return 'đất thương mại dịch vụ';
  if (/sản xuất|công nghiệp|\bskc\b|\bskk\b/.test(s)) return 'đất sản xuất';
  return '';
}
const HA_TANG = /giao thông|đường|hạ tầng|công cộng|cây xanh|giáo dục|trường|y tế|văn hóa|thể dục|chợ|công viên|nghĩa trang|an ninh|quốc phòng|thủy lợi|bãi đỗ|đầu mối/i;
function answerHtml(rows){
  const total = rows.reduce((s, r) => s + r.a, 0) || 1;
  const md = soMucDich();
  const nhomSo = nhomDat(md);
  const parts = [];
  rows.forEach(r => {
    const ht = HA_TANG.test(r.ten) || /^(DGT|DHT|DTL)$/.test(r.k);
    const nhom = nhomDat(r.ten + ' ' + r.k);
    const khac = !!(nhomSo && nhom && nhom !== nhomSo && !(nhomSo === 'đất nông nghiệp' && /^đất (trồng|nuôi)/.test(nhom)));
    if (ht || khac) parts.push({ r, ly: ht ? 'đất giao thông / hạ tầng / công trình công cộng' : 'khác mục đích trên sổ (' + nhomSo + ')' });
  });
  const yes = parts.length > 0;
  let h = '<div class="v5ans ' + (yes ? 'yes' : 'no') + '">Thửa có dính quy hoạch? <b>' + (yes ? 'CÓ' : 'KHÔNG') + '</b>';
  if (yes) h += '<small>' + parts.map(p => esc(p.r.ten) + ': ' + fmt(p.r.a, 1) + ' m² (' + fmt(p.r.a / total * 100, 1) + '%) – ' + p.ly).join('<br>') + '</small>';
  else h += '<small>Không có phần đất giao thông, hạ tầng, công trình công cộng' + (nhomSo ? ', và không có phần khác mục đích trên sổ' : '') + '.</small>';
  h += '<small>Mục đích sử dụng trên sổ: ' + (md ? '<b>' + esc(md) + '</b>' : '<i>chưa đọc được</i>') + '<label style="display:block;margin-top:4px;font-weight:400">Chọn hoặc sửa mục đích trên sổ: <select id="v6MucDich" style="font-size:15px"><option value="">-- chọn --</option>' + ['Đất ở', 'Đất trồng lúa', 'Đất trồng cây lâu năm', 'Đất trồng cây hằng năm', 'Đất nuôi trồng thủy sản', 'Đất nông nghiệp', 'Đất thương mại dịch vụ', 'Đất sản xuất'].map(x => '<option' + (md === x ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></label></small>';
  if (!nhomSo) h += '<small>Chưa biết mục đích trên sổ nên chỉ xét phần giao thông, hạ tầng, công trình công cộng. Chọn mục đích để xét thêm phần khác mục đích.</small>';
  h += '</div>';
  return h;
}
document.addEventListener('change', e => {
  if (e.target && e.target.id === 'v6MucDich') {
    try { sessionStorage.setItem('gnha_sdp_mucdich', e.target.value); } catch(x){}
    const b = $('#v4QHbody'); if (b) b.dataset.v5sig = '';
  }
});
let ldData = null;
async function sampleLD(){
  if (ldData) return ldData;
  try {
    const o = await fetch('data/hc/long_dien.json').then(r => r.json());
    const z = o.qhpk.map(q => {
      const rs = q[4].map(arr => { const r = []; let x = 0, y = 0; for (let i = 0; i < arr.length; i += 2) { x += arr[i]; y += arr[i + 1]; r.push([o.ox + x / 1e6, o.oy + y / 1e6]); } if (r.length && (r[0][0] !== r[r.length-1][0] || r[0][1] !== r[r.length-1][1])) r.push(r[0]); return r; }).filter(r => r.length >= 4);
      const all = rs.flat();
      return { k: q[0], ten: q[1], mau: q[2], qd: q[3], g: rs.length ? [rs] : [], bb: L.latLngBounds(all.map(c => [c[1], c[0]])) };
    });
    const all = []; z.forEach(q => q.g.forEach(p => p.forEach(r => r.forEach(c => all.push([c[1], c[0]])))));
    const b = L.latLngBounds(all);
    ldData = { z, bb: [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()] };
  } catch(e) { ldData = { z: [], bb: [0, 0, 0, 0] }; }
  return ldData;
}
function nearestNamed(ld, z){
  let best = null, bd = Infinity;
  const zb = z.bb.pad(0.3);
  const pts = z.g[0][0];
  ld.z.forEach(q => {
    if (!q.k || !q.bb.intersects(zb)) return;
    q.g.forEach(p => p.forEach(r => r.forEach(v => { for (let i = 0; i < pts.length; i += 2) { const u = pts[i]; const d = (u[0] - v[0]) ** 2 + (u[1] - v[1]) ** 2; if (d < bd) { bd = d; best = q; } } })));
  });
  return best;
}
let qhBusy = false, qhSig = '';
async function fixQH(){
  const body = $('#v4QHbody'); if (!body || qhBusy) return;
  const P = pts(); if (P.length < 3) return;
  const sig = P.map(p => p.x.toFixed(2) + ',' + p.y.toFixed(2)).join(';') + '|' + body.dataset.v5;
  if (body.dataset.v5sig === sig) return;
  if (/Đang xem/.test(body.textContent)) return;
  qhBusy = true;
  try {
    const ll = P.map(p => G.toWGS(p));
    const local = P.some(p => p.gc === 'cục bộ');
    if (local) { body.dataset.v5sig = sig; return; }
    const tp = turf.polygon([ll.concat([ll[0]])]); const Ap = turf.area(tp);
    // mẫu Bạc Liêu Long Điền: chỉ khi thửa nằm trong vùng mẫu
    // Mẫu Bạc Liêu Long Điền: chỉ dùng khi thửa nằm trong vùng mẫu. Các nơi khác dùng dữ liệu TT16.
    let rows = null, title = '', qd = '';
    const ld = await sampleLD();
    const c0 = ll[0];
    if (ld && c0[0] >= ld.bb[0] && c0[0] <= ld.bb[2] && c0[1] >= ld.bb[1] && c0[1] <= ld.bb[3]) {
      const agg = {};
      const pb = L.latLngBounds(ll.map(c => [c[1], c[0]]));
      ld.z.forEach(z => {
        if (!z.bb.intersects(pb)) return;
        z.g.forEach(poly => {
          try {
            const it = turf.intersect(tp, turf.polygon(poly)); if (!it) return;
            const a = turf.area(it); if (a < 0.05) return;
            let k = z.k, ten = z.ten, mau = z.mau;
            if (!k) { const nb = nearestNamed(ld, z); if (nb) { k = nb.k; ten = nb.ten; mau = nb.mau; } else { k = 'DGT'; ten = 'Đất giao thông / chưa phân loại'; mau = '#bdbdbd'; } }
            const key = k + '|' + ten;
            if (!agg[key]) agg[key] = { k, ten, mau, a: 0, qd: z.qd };
            agg[key].a += a;
            if (z.qd) qd = z.qd;
          } catch(e){}
        });
      });
      rows = Object.values(agg);
      title = 'Dữ liệu: Quy hoạch phân khu xã Long Điền, Bạc Liêu (mẫu)';
    } else {
      const d = await qh16For(ll);
      if (d && d.feats.length) {
        const agg = {};
        const dec = f => f.g.map(poly => poly.map(r => { const rr = []; let px = 0, py = 0; for (let i = 0; i < r.length; i += 2) { px += r[i]; py += r[i + 1]; rr.push([px / 1e6, py / 1e6]); } if (rr.length && (rr[0][0] !== rr[rr.length - 1][0] || rr[0][1] !== rr[rr.length - 1][1])) rr.push(rr[0]); return rr; }));
        const polys = d.feats.map(f => ({ f, g: dec(f) }));
        polys.forEach(P2 => {
          P2.g.forEach(poly => {
            if (poly.some(r => r.length < 4)) return;
            try {
              const it = turf.intersect(tp, turf.polygon(poly)); if (!it) return;
              const a = turf.area(it); if (a < 0.05) return;
              let k = P2.f.k, ten = P2.f.t, mau = P2.f.c;
              if (!k && !ten) {
                let best = null, bd = Infinity;
                polys.forEach(Q => { if (Q === P2 || (!Q.f.k && !Q.f.t)) return; Q.g.forEach(qp => qp.forEach(r => r.forEach(v => poly[0].forEach(u => { const dd = (u[0] - v[0]) ** 2 + (u[1] - v[1]) ** 2; if (dd < bd) { bd = dd; best = Q.f; } })))); });
                if (best) { k = best.k; ten = best.t; mau = best.c; } else { k = 'DGT'; ten = 'Đất giao thông / chưa phân loại'; mau = '#bdbdbd'; }
              }
              if (!ten) ten = k;
              const key = k + '|' + ten;
              if (!agg[key]) agg[key] = { k, ten, mau, a: 0 };
              agg[key].a += a;
            } catch(e){}
          });
        });
        rows = Object.values(agg);
        title = 'Dữ liệu: Quy hoạch phân khu ' + d.ten + ' (chuẩn TT16)';
        qd = d.qd;
      }
    }
    body.dataset.v5sig = sig;
    if (!rows || !rows.length) {
      body.innerHTML = '<div class="v5ans unk">Thửa có dính quy hoạch? <b>CHƯA RÕ</b></div><div class="big unk">Khu vực này chưa có dữ liệu quy hoạch</div><div class="hint">Gnhà chưa có dữ liệu quy hoạch phân khu cho vị trí này. Diện tích và tọa độ vẫn dùng được.</div>';
      return;
    }
    rows = cleanRows(rows, Ap);
    const sum = rows.reduce((s, r) => s + r.a, 0);
    if (Ap - sum > Ap * 0.01 && rows.length) { /* phần ngoài dữ liệu: ghi chú */ }
    let h = tableHtml(title, rows, Ap, qd, answerHtml(rows));
    if (Ap - sum > Ap * 0.05) h += '<div class="hint">' + fmt((Ap - sum) / Ap * 100, 1) + '% diện tích thửa nằm ngoài vùng có dữ liệu quy hoạch.</div>';
    body.innerHTML = h;
    if (role() === 'muaban' && !$('#v5GoalCta')) body.insertAdjacentHTML('afterend', '<div id="v5GoalCta" class="v5cta"><b>🏠 Kết quả cho người mua bán</b><div>Câu trả lời ở trên. Có thể lưu lại bằng PDF báo cáo.</div><button type="button" class="btn" data-v5exp="pdf">📄 Lưu PDF kết quả</button></div>');
  } finally { qhBusy = false; }
}
setInterval(() => { for (const f of [fixQH, decorateResult, adaptJourney, renderCrumb]) { try { const q = f(); if (q && q.catch) q.catch(e => console.warn('v5', f.name, e)); } catch(e) { console.warn('v5', f.name, e && e.stack); } } }, 700);

/* ================= Popup đọc file lỗi ================= */
function fixPop(){
  const pop = $('#v4Pop'); if (!pop || !pop.classList.contains('on')) return;
  const t = $('#v4PopTitle').textContent;
  const row = pop.querySelector('.row');
  if (/Không đọc được file sổ/.test(t)) {
    if (!row.querySelector('#v5Retake')) {
      row.insertAdjacentHTML('afterbegin', '<button type="button" class="btn pri" id="v5Retake">📷 Chụp lại</button><button type="button" class="btn pri" id="v5Manual">✏️ Chấm góc thủ công trên ảnh</button>');
      $('#v4PopRetry').style.display = 'none';
      $('#v5Retake').onclick = () => { pop.classList.remove('on'); let inp = $('#v5Cam'); if (!inp) { inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.capture = 'environment'; inp.id = 'v5Cam'; inp.hidden = true; document.body.appendChild(inp); inp.onchange = () => { const f = $('#fileAnh'); if (f && inp.files.length) { const dt = new DataTransfer(); Array.from(inp.files).forEach(x => dt.items.add(x)); f.files = dt.files; f.dispatchEvent(new Event('change')); const b = $('#btnOCR'); if (b) b.click(); } }; } inp.click(); };
      $('#v5Manual').onclick = () => {
        pop.classList.remove('on');
        const ui = window.GNHA_SDP_UI;
        const sk = $('#sdpSketch');
        if (sk && sk.offsetParent) { sk.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
        // mở ảnh đã tải lên làm sơ đồ để chấm góc
        const f = ui && ui.st.files && ui.st.files[0];
        const pick = $('#sdpSketchFile');
        if (f && pick) { try { const dt = new DataTransfer(); dt.items.add(f); pick.files = dt.files; pick.dispatchEvent(new Event('change')); } catch(e){} }
        else { const b = $('#sdpPickSketch'); if (b) b.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      };
    }
  } else {
    const a = row.querySelector('#v5Retake'); if (a) { a.remove(); row.querySelector('#v5Manual').remove(); $('#v4PopRetry').style.display = ''; }
  }
}
setInterval(fixPop, 500);

// chip cũ đổi thành đường dẫn
const chip = $('#v4RoleChip'); if (chip) chip.style.display = 'none';
renderCrumb();
})();
