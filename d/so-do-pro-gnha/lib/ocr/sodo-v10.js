/* v10: luồng freemium. Bước miễn phí: 3D thửa, cao độ nền + ước tính ngập, ảnh.
   QHPK, lộ giới, số quyết định, báo cáo pháp lý & quy hoạch đầy đủ bị khoá (làm mờ + nút mở khoá) cho tới khi thanh toán.
   Cờ cấu hình: window.GNHA_CONFIG.freemium (mặc định BẬT). Mở khoá: window.GNHA_CONFIG.unlocked = true hoặc localStorage gnha_sdp_unlocked=1 */
(function(){
'use strict';
const CFG = window.GNHA_CONFIG = Object.assign({ freemium: true, unlocked: false }, window.GNHA_CONFIG || {});
try { if (localStorage.getItem('gnha_sdp_unlocked') === '1') CFG.unlocked = true; } catch(e){}
const $ = s => document.querySelector(s);
function locked(){ return CFG.freemium && !CFG.unlocked; }
window.GNHA_FREEMIUM = { cfg: CFG, showPay, unlock(){ CFG.unlocked = true; try { localStorage.setItem('gnha_sdp_unlocked', '1'); } catch(e){} apply(); }, lock(){ CFG.unlocked = false; try { localStorage.removeItem('gnha_sdp_unlocked'); } catch(e){} apply(); } };

function centroid(){ const G = window.GNHA_PRO; const P = G.S.pts.filter(p => isFinite(p.x)); if (P.length < 3) return null; const ll = P.map(p => G.toWGS(p)); return { lng: ll.reduce((a, b) => a + b[0], 0) / ll.length, lat: ll.reduce((a, b) => a + b[1], 0) / ll.length, ll }; }
function floodText(dem, c){
  if (dem == null) return 'Chưa có dữ liệu cao độ tại vị trí này.';
  // ước tính: so cao độ nền với vùng xung quanh ~300 m và mức thấp tuyệt đối
  let around = [];
  const G = window.GNHA_PRO;
  for (let a = 0; a < 8; a++) { const dx = Math.cos(a * Math.PI / 4) * 0.003, dy = Math.sin(a * Math.PI / 4) * 0.0027; const d = G.demAt(c.lng + dx, c.lat + dy); if (d != null) around.push(d); }
  const avg = around.length ? around.reduce((a, b) => a + b, 0) / around.length : dem;
  const rel = dem - avg;
  let lvl, why;
  if (dem <= 1) { lvl = 'Cao'; why = 'nền thấp, gần mực nước biển'; }
  else if (rel <= -1.5 || dem <= 2) { lvl = 'Trung bình đến cao'; why = 'nền thấp hơn khu xung quanh'; }
  else if (rel < -0.5) { lvl = 'Trung bình'; why = 'nền hơi thấp hơn khu xung quanh'; }
  else { lvl = 'Thấp'; why = 'nền không thấp hơn khu xung quanh'; }
  return '<b>' + lvl + '</b> <span class="hint">(' + why + '; cao độ quanh thửa ~' + avg.toFixed(1).replace('.', ',') + ' m). Ước tính tham khảo từ mô hình cao độ DEM, không thay khảo sát thực địa.</span>';
}
let photos = [];
function freeCard(){
  let box = $('#v10Free');
  const res = $('#v4Result'); if (!res) return null;
  if (!box) {
    box = document.createElement('div'); box.id = 'v10Free'; box.className = 'v4sec';
    const h = res.querySelector('h3');
    if (h && h.nextSibling) res.insertBefore(box, h.nextSibling); else res.insertBefore(box, res.firstChild);
  }
  return box;
}
let lastSig = '';
function renderFree(){
  const G = window.GNHA_PRO; if (!G) return;
  const box = freeCard(); if (!box) return;
  const c = centroid();
  const sig = (c ? G.S.pts.map(p => p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(';') : 'none') + '|' + photos.length + '|' + locked();
  if (sig === lastSig && box.innerHTML) return;
  lastSig = sig;
  if (!c) { box.innerHTML = '<b class="hd">Xem miễn phí</b><div class="hint">Nhập hoặc dựng thửa để xem 3D, cao độ nền và ảnh.</div>'; return; }
  const dem = G.demAt(c.lng, c.lat);
  const has3d = !!(window.GNHA_THUA3D && typeof window.GNHA_THUA3D.mount === 'function');
  box.innerHTML = '<b class="hd">Xem miễn phí</b>'
    + '<div class="v10grid">'
    + '<div class="v10cell"><div class="v10t">Mô hình 3D thửa</div><div id="v10_3d" class="v10_3d">' + (has3d ? '' : '<div class="v10ph">Mô hình 3D thửa sẽ hiện ở đây.</div><button type="button" class="btn" id="v10Open3D">🌐 Xem 3D 360°</button>') + '</div></div>'
    + '<div class="v10cell"><div class="v10t">Cao độ nền &amp; ước tính ngập</div><div>Cao độ mặt đất: <b>' + (dem == null ? '—' : String(dem).replace('.', ',') + ' m') + '</b></div><div style="margin-top:4px">Ước tính ngập: ' + floodText(dem, c) + '</div></div>'
    + '<div class="v10cell"><div class="v10t">Ảnh</div><div id="v10Photos" class="v10photos">' + (photos.length ? photos.map(u => '<img src="' + u + '" alt="Ảnh thửa">').join('') : '<span class="hint">Chưa có ảnh.</span>') + '</div><label class="btn sm v10add">📷 Thêm ảnh<input type="file" id="v10PhotoIn" accept="image/*" multiple hidden></label></div>'
    + '</div>';
  if (has3d) { try { window.GNHA_THUA3D.mount($('#v10_3d'), { pts: G.S.pts, name: G.S.name }); } catch(e) { console.warn('thua3d', e); } }
  const ob = $('#v10Open3D'); if (ob) ob.onclick = () => { const b = $('#v4Btn3D') || $('#btn3D'); if (b) b.click(); else if (window.GNHA_V4 && window.GNHA_V4.open3D) window.GNHA_V4.open3D(); };
  const pi = $('#v10PhotoIn'); if (pi) pi.onchange = e => { Array.from(e.target.files).forEach(f => photos.push(URL.createObjectURL(f))); lastSig = ''; renderFree(); };
}
function showPay(){
  let m = $('#v10Pay');
  if (!m) {
    m = document.createElement('div'); m.id = 'v10Pay';
    m.innerHTML = '<div class="v10paybox"><b>Mở khoá báo cáo quy hoạch</b><p>Phần quy hoạch phân khu (QHPK), lộ giới, số quyết định và báo cáo PDF pháp lý &amp; quy hoạch đầy đủ dành cho bản trả phí.</p><p class="hint">Bảng tọa độ VN2000 và các file CSV, XLSX, DXF, KML, SHP vẫn tải miễn phí.</p><p class="hint">Liên hệ Gnhà để mở khoá. Sau khi thanh toán, báo cáo được mở ngay trên thửa này.</p><div class="v10payrow"><button type="button" class="btn pri" id="v10Demo">Mở khoá thử (bản demo)</button><button type="button" class="btn" id="v10PayClose">Đóng</button></div></div>';
    document.body.appendChild(m);
    m.querySelector('#v10PayClose').onclick = () => m.remove();
    m.querySelector('#v10Demo').onclick = () => { m.remove(); window.GNHA_FREEMIUM.unlock(); };
    m.onclick = e => { if (e.target === m) m.remove(); };
  }
  m.style.display = 'flex';
}
function lockEl(el, label){
  if (!el) return;
  if (!locked()) { if (el.classList.contains('v10locked')) { el.classList.remove('v10locked'); const o = el.querySelector(':scope > .v10lock'); if (o) o.remove(); } return; }
  el.classList.add('v10locked');
  if (!el.querySelector(':scope > .v10lock')) {
    const o = document.createElement('div'); o.className = 'v10lock';
    if (el.id === 'qhstat') o.innerHTML = '<div class="v10lockbox v10compact"><span>🔒 Quy hoạch đang khoá</span><button type="button" class="btn pri v10cta">Mở khoá</button></div>';
    else o.innerHTML = '<div class="v10lockbox"><div class="v10ic">🔒</div><b>' + label + '</b><div>Mở khoá để xem quy hoạch phân khu, lộ giới, số quyết định và báo cáo pháp lý &amp; quy hoạch đầy đủ.</div><button type="button" class="btn pri v10cta">Mở khoá báo cáo</button></div>';
    el.appendChild(o);
    o.querySelector('.v10cta').onclick = () => showPay();
  }
}
function apply(){
  try { renderFree(); } catch(e) { console.warn('v10 free', e); }
  lockEl($('#v4QH'), 'Quy hoạch phân khu (QHPK) đang khoá');
  lockEl($('#qhstat'), 'Quy hoạch đang khoá');
  // tab Quy hoạch trên điện thoại và chú giải
  document.querySelectorAll('#v6MiniTabs [data-mtab=quyhoach], #v6MiniTabs [data-mtab=qh]').forEach(() => {});
  const qp = document.querySelector('#mQuyHoach, #v6QuyHoach, [data-panel=quyhoach]'); if (qp) lockEl(qp, 'Quy hoạch đang khoá');
  // lộ giới nếu có khối riêng
  document.querySelectorAll('[data-lock="qh"], #v4LoGioi, #loGioiBox').forEach(el => lockEl(el, 'Lộ giới đang khoá'));
  // báo cáo PDF pháp lý & quy hoạch
  document.querySelectorAll('[data-v5exp="pdf"], #v4ExpPdf, #btnPdfReport').forEach(b => {
    const wrap = b.closest('.v5exp, .exp, div') || b;
    if (locked()) { b.classList.add('v10pdfLocked'); b.dataset.v10label = b.dataset.v10label || b.innerHTML; if (!/🔒/.test(b.textContent)) b.innerHTML = '🔒 ' + b.innerHTML; }
    else { b.classList.remove('v10pdfLocked'); if (b.dataset.v10label) b.innerHTML = b.dataset.v10label; }
  });
  document.body.classList.toggle('v10freemium', locked());
}
// chặn tải PDF báo cáo khi đang khoá
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-v5exp="pdf"], #v4ExpPdf, #btnPdfReport');
  if (b && locked()) {
    e.stopImmediatePropagation(); e.preventDefault();
    showPay();
  }
}, true);
setInterval(apply, 800);
})();
