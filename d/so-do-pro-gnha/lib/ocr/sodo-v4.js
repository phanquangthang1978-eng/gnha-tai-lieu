
(function(){
'use strict';
const G = window.GNHA_PRO;
if (!G || !G.map) return;
const map = G.map, S = G.S;
const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
const fmt = (v, d) => (v == null || !isFinite(v)) ? '—' : Number(v).toLocaleString('vi-VN', { minimumFractionDigits: d == null ? 1 : d, maximumFractionDigits: d == null ? 1 : d });
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const css = document.createElement('style'); css.id = 'v4css';
css.textContent = null;
document.head.appendChild(css);

/* ================= Đối tượng người dùng ================= */
const ROLES = {
  nganhang: { ic: '🏦', ten: 'Ngân hàng', mo: 'Thẩm định tài sản thế chấp' },
  moigioi: { ic: '🤝', ten: 'Môi giới', mo: 'Đăng tin 3D 360°, gửi khách' },
  canbo: { ic: '📐', ten: 'Cán bộ đo vẽ / nhà nước', mo: 'Tọa độ VN2000, DXF, kiểm lỗi' },
  congty: { ic: '🏗️', ten: 'Công ty đo vẽ', mo: 'Dựng nhanh từ sổ cũ, xuất DXF/KML' },
  muaban: { ic: '🏠', ten: 'Người mua bán', mo: 'Diện tích đúng không, có dính quy hoạch không' }
};
let role = null;
try { role = sessionStorage.getItem('gnha_sdp_goal'); } catch(e){}
if (/sdp=/.test(location.hash) && !role) role = 'muaban';
const q = new URLSearchParams(location.search);
if (q.get('doi-tuong') && ROLES[q.get('doi-tuong')]) { role = q.get('doi-tuong'); try { sessionStorage.setItem('gnha_sdp_goal', role); } catch(e){} }

const roleBox = document.createElement('div'); roleBox.id = 'v4Role';
roleBox.innerHTML = '<div class="box v5goal"><div class="v5brand">Gnhà Sổ đỏ Pro</div><h2>Anh/chị muốn làm gì?</h2><div class="v5goals">' +
  [['moigioi','🤝','Môi giới','Đăng tin 3D'],['canbo','📐','Cán bộ / Công ty đo vẽ','Lấy tọa độ VN2000 và xuất DXF/CSV'],['nganhang','🏦','Ngân hàng','Kiểm tài sản và xuất PDF thẩm định'],['muaban','🏠','Người mua bán','Thửa có dính quy hoạch không?']]
  .map(g => '<button type="button" data-role="' + g[0] + '"><span class="ic">' + g[1] + '</span><span class="tx"><b>' + g[2] + '</b><small>' + g[3] + '</small></span><span class="go">›</span></button>').join('') +
  '</div><p class="v5note">Bấm một ô. Bước sau sẽ hỏi anh/chị đang có sổ hay không.</p></div>';
document.body.appendChild(roleBox);
roleBox.addEventListener('click', e => { const b = e.target.closest('[data-role]'); if (b) setRole(b.dataset.role); });
function setRole(k){
  role = k; try { sessionStorage.setItem('gnha_sdp_goal', k); } catch(e){}
  const h = $('#sdpHome'); if (h && !window.__v5Shared) h.classList.add('on');
  window.__v5Goal = k;
  roleBox.classList.remove('on');
  applyRole();
}
if (!role) roleBox.classList.add('on');

const chip = document.createElement('span'); chip.id = 'v4RoleChip';
const bar = document.getElementById('sdpToolBar');
if (bar) bar.appendChild(chip);
chip.addEventListener('click', () => roleBox.classList.add('on'));

/* ================= Tiến trình đọc sổ ================= */
const prog = document.createElement('div'); prog.id = 'v4Prog';
prog.innerHTML = '<div><span class="spin"></span><span id="v4ProgTxt">Đang đọc sổ… 0%</span></div><div class="bar"><i id="v4ProgBar"></i></div><div style="font-size:16px;font-weight:400;margin-top:8px;color:#3b4a5a">Anh/chị chờ một chút, máy đang đọc sổ.</div>';
document.body.appendChild(prog);
let progTimer = null, progVal = 0, reading = false;
function showProg(p){
  prog.classList.add('on'); reading = true;
  progVal = Math.max(progVal, Math.min(99, Math.round(p)));
  $('#v4ProgTxt').textContent = 'Đang đọc sổ… ' + progVal + '%';
  $('#v4ProgBar').style.width = progVal + '%';
}
function hideProg(){
  if (!reading) return;
  progVal = 100; $('#v4ProgTxt').textContent = 'Đọc sổ xong 100%'; $('#v4ProgBar').style.width = '100%';
  reading = false;
  setTimeout(() => { prog.classList.remove('on'); progVal = 0; }, 500);
}
function startProg(){
  progVal = 0; showProg(3);
  clearInterval(progTimer);
  progTimer = setInterval(() => {
    const m = ($('#sdpMsg') || {}).textContent || '';
    const mm = m.match(/(\d+)\s*%/);
    if (mm) showProg(+mm[1]); else if (progVal < 90) showProg(progVal + 2);
    const ui = window.GNHA_SDP_UI;
    if (ui && !ui.st.busy && progVal > 5) { clearInterval(progTimer); setTimeout(hideProg, 300); afterRead(); }
  }, 400);
}
document.addEventListener('change', e => {
  if (e.target && (e.target.id === 'fileAnh' || e.target.id === 'sdpHomeFile' || e.target.id === 'sdpSketchFile')) {
    startProg();
    if (e.target.id === 'fileAnh') setTimeout(() => { const ui = window.GNHA_SDP_UI; if (ui && !ui.st.busy && ui.st.files && ui.st.files.length) ui.runLocal(); }, 50);
  }
}, true);
document.addEventListener('drop', e => { if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) startProg(); }, true);
const ocrBtn = $('#btnOCR');
if (ocrBtn) ocrBtn.addEventListener('click', () => { const ui = window.GNHA_SDP_UI; if (ui && ui.st.files && ui.st.files.length) startProg(); });

/* ================= Hành trình ================= */
const journey = document.createElement('div'); journey.id = 'v4Journey'; journey.style.display = 'none';
journey.innerHTML = '<div class="ttl">Hành trình làm việc</div><div id="v4Steps"></div><div id="v4Guide"><span class="ar">⬇</span><span id="v4GuideTxt"></span></div>';
const anchor = $('#drop') ? $('#drop').closest('section') || $('#drop').parentElement : $('#left');
if (anchor && anchor.parentElement) anchor.parentElement.insertBefore(journey, anchor.nextSibling);

const arrow = document.createElement('div'); arrow.id = 'v4ArrowFloat'; arrow.textContent = '⬇'; document.body.appendChild(arrow);

function stepsFor(){
  const base = [['doc','Đọc sổ'], ['canh','Kiểm cạnh'], ['goc','Chấm góc'], ['vitri','Đặt vị trí'], ['qh','Quy hoạch & tọa độ'], ['xuat','Xuất file']];
  if (role === 'moigioi') base.push(['3d', 'Đăng tin 3D 360°']);
  return base;
}
let doneExport = false, done3D = false;
function parcelOnMap(){ return G.S.pts && G.S.pts.filter(p => isFinite(p.x) && isFinite(p.y)).length >= 3; }
function isLocal(){ return parcelOnMap() && G.S.pts.some(p => p.gc === 'cục bộ'); }
function uiState(){
  const ui = window.GNHA_SDP_UI; const st = ui && ui.st;
  const panelOpen = $('#sdpPanel') && $('#sdpPanel').classList.contains('on');
  return { st, panelOpen };
}
// Lần đầu vào trang, bản đồ đang hiện thửa mẫu: chưa tính là người dùng đã làm bước nào.
let userActed = /sdp=/.test(location.hash);
function markActed(){ if (!userActed) { userActed = true; setTimeout(renderJourney, 50); } }
['#fileAnh', '#sdpSketchFile', '#sdpHomeFile'].forEach(sel => { const el = $(sel); if (el) el.addEventListener('change', () => { if (el.files && el.files.length) markActed(); }); });
document.addEventListener('drop', () => setTimeout(() => { const ui = window.GNHA_SDP_UI; if (ui && ui.st && ((ui.st.files && ui.st.files.length) || ui.st.res)) markActed(); }, 300), true);
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-mau], #sdpSample, #btnXongKhoanh');
  if (b) markActed();
}, true);
function currentStep(){
  if (!userActed) return 'doc';
  const { st, panelOpen } = uiState();
  const read = !!(st && st.res) || (parcelOnMap() && !isLocal());
  if (!read && !parcelOnMap()) return 'doc';
  if (panelOpen && st) {
    const edges = $$('#sdpEdges .sdpE').filter(i => i.value.trim()).length;
    if (st.res && st.res.mode !== 'toado' && !st.shape) {
      if (!edges) return 'canh';
      return 'goc';
    }
    if (st.shape) return 'vitri';
  }
  if (!parcelOnMap()) return 'doc';
  if (isLocal() && !placed) return 'vitri';
  if (!seenResult) return 'qh';
  if (!doneExport && role !== 'moigioi') return 'xuat';
  if (role === 'moigioi' && !done3D) return '3d';
  if (!doneExport) return 'xuat';
  return 'xong';
}
let placed = false, seenResult = false;
function targetFor(step){
  const { st, panelOpen } = uiState();
  if (step === 'doc') return $('#drop');
  if (step === 'canh') return $('#sdpEdges');
  if (step === 'goc') {
    if (st && st.clicks && st.clicks.length >= 3 && $('#sdpCalc')) return $('#sdpCalc');
    return $('#sdpSketch');
  }
  if (step === 'vitri') {
    if (panelOpen && st && st.shape && $('#sdpToMap')) return $('#sdpToMap');
    return $('#v4Place');
  }
  if (step === 'qh') return $('#v4Result');
  if (step === 'xuat') return $('#v4Exports');
  if (step === '3d') return $('#v4Btn3D');
  return null;
}
const GUIDE = {
  doc: 'Bấm vào ô tải sổ hoặc kéo file Sổ đỏ vào ô này.',
  canh: 'Kiểm tra bảng chiều dài cạnh. Số nào đọc sai thì bấm vào để sửa.',
  goc: 'Bấm lần lượt các góc thửa trên sơ đồ, đi vòng quanh thửa.',
  vitri: 'Đưa hình lên bản đồ, rồi đặt thửa vào đúng vị trí thật.',
  qh: 'Xem thẻ kết quả: tọa độ, diện tích và quy hoạch của thửa.',
  xuat: 'Chọn loại file cần xuất trong thẻ kết quả.',
  '3d': 'Tải ảnh thật của bất động sản rồi bấm «Đăng tin 3D 360°».',
  xong: 'Đã xong. Anh/chị có thể làm thửa khác hoặc chia sẻ kết quả.'
};
let lastStep = null, lastTarget = null;
function renderJourney(){
  const step = currentStep();
  const started = step !== 'doc' || reading || (window.GNHA_SDP_UI && window.GNHA_SDP_UI.st.files && window.GNHA_SDP_UI.st.files.length);
  journey.style.display = started ? '' : 'none';
  const steps = stepsFor();
  const idx = steps.findIndex(s => s[0] === step);
  $('#v4Steps').innerHTML = steps.map((s, i) => '<div class="v4st ' + (step === 'xong' || i < idx ? 'done' : (i === idx ? 'cur' : '')) + '"><div class="c">' + (step === 'xong' || i < idx ? '✔' : (i + 1)) + '</div>' + s[1] + '</div>').join('');
  let txt = GUIDE[step] || '';
  if (step === 'goc') { const st = window.GNHA_SDP_UI && window.GNHA_SDP_UI.st; if (st && st.clicks && st.clicks.length >= 3) txt = 'Đã bấm ' + st.clicks.length + ' góc. Đủ góc thì bấm nút «Tính hình thửa & diện tích».'; else if (st && st.clicks && st.clicks.length) txt = 'Đã bấm ' + st.clicks.length + ' góc. Bấm tiếp góc thứ ' + (st.clicks.length + 1) + '.'; }
  if (step === 'vitri' && uiState().panelOpen && window.GNHA_SDP_UI.st.shape) txt = 'Bấm nút «Đưa hình lên bản đồ», rồi đặt thửa vào đúng vị trí thật.';
  if (step === 'qh' && role === 'muaban') txt = 'Xem câu trả lời «Thửa có dính quy hoạch không?» trong thẻ kết quả.';
  if (step === 'xuat' && role === 'nganhang') txt = 'Bấm «Xuất PDF thẩm định» để đưa vào hồ sơ thẩm định.';
  if (step === 'xuat' && (role === 'canbo' || role === 'congty')) txt = 'Bấm «Xuất DXF» để mở trong AutoCAD, hoặc xem bảng tọa độ VN2000.';
  $('#v4GuideTxt').textContent = txt;
  if (lastTarget) lastTarget.classList.remove('v4target');
  const t = targetFor(step);
  lastTarget = t;
  if (t && step !== 'xong') t.classList.add('v4target');
  if (step !== lastStep) {
    if (lastStep && t && !window.__v4HoldScroll) setTimeout(() => { try { t.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch(e){} }, 200);
    lastStep = step;
  }
  positionArrow(t, step);
  updateNextButtons(step);
}
function positionArrow(t, step){
  if (!t || step === 'xong' || journey.style.display === 'none') { arrow.style.display = 'none'; return; }
  const r = t.getBoundingClientRect();
  if (r.width === 0 || r.bottom < 0 || r.top > innerHeight) { arrow.style.display = 'none'; return; }
  arrow.style.display = 'block';
  arrow.style.left = Math.max(4, Math.min(innerWidth - 50, r.left + r.width / 2 - 22)) + 'px';
  arrow.style.top = Math.max(4, r.top - 52) + 'px';
}
window.addEventListener('scroll', () => positionArrow(lastTarget, lastStep), true);
window.addEventListener('resize', () => positionArrow(lastTarget, lastStep));

// nút «Tiếp →» lớn sau khi tính hình
function updateNextButtons(step){
  const tm = $('#sdpToMap');
  if (tm) {
    tm.textContent = 'Tiếp → Đưa hình lên bản đồ';
    tm.style.fontSize = '21px'; tm.style.minHeight = '54px';
  }
  const calc = $('#sdpCalc');
  if (calc) { calc.style.fontSize = '20px'; calc.style.minHeight = '52px'; }
}

/* ================= Popup lỗi ================= */
const pop = document.createElement('div'); pop.id = 'v4Pop';
pop.innerHTML = '<div class="box"><h3 id="v4PopTitle"></h3><div id="v4PopText"></div><div class="anim" id="v4PopAnim"></div><div class="row"><button type="button" class="btn pri" id="v4PopRetry">↻ Làm lại bước này</button><button type="button" class="btn" id="v4PopGuide">▶ Xem hướng dẫn</button><button type="button" class="btn" id="v4PopClose">Đóng</button></div></div>';
document.body.appendChild(pop);
const POP = {
  file: ['Không đọc được file sổ', 'File bị mờ, bị nghiêng hoặc không phải ảnh Sổ đỏ. Anh/chị chụp lại rõ hơn, đủ sáng, hoặc chọn file PDF gốc.', 'doc'],
  bang: ['Không thấy bảng tọa độ hay bảng cạnh', 'Máy chưa tìm thấy bảng số trên sổ. Anh/chị kiểm tra đã tải đủ các trang có bảng chưa, hoặc nhập tay chiều dài cạnh.', 'canh'],
  goc: ['Số góc chưa đúng', 'Các góc đã bấm chưa đủ hoặc chưa đi vòng quanh thửa. Anh/chị bấm lại từng góc theo một chiều, hết vòng thì dừng.', 'goc'],
  lech: ['Diện tích lệch quá 5% so với sổ', 'Hình vừa dựng chưa khớp diện tích trên sổ. Nếu sơ đồ vẽ chung nhiều thửa (bảng cạnh nhiều hơn số góc của thửa), anh/chị bỏ tick «Dùng» ở những cạnh không thuộc thửa này trong bảng cạnh bên phải, rồi bấm lại «Tính hình thửa & diện tích». Sau đó kiểm tra lại các góc đã bấm: chỉ bấm các góc của đúng thửa này, đi theo vòng quanh thửa.', 'goc'],
  nhieu: ['Sơ đồ vẽ chung cả thửa bên cạnh', 'Hình vừa bấm có cả thửa bên cạnh nên diện tích lớn hơn sổ. Sơ đồ không có đường chia giữa hai thửa. Anh/chị bấm lại chỉ các góc của thửa này, gồm cả các góc nằm trên cạnh ngoài nơi ranh chung với thửa bên cạnh gặp cạnh ngoài. Hoặc bấm «Cắt theo diện tích sổ» để máy đề xuất hình cắt, rồi xem và xác nhận.', 'goc'],
  thapphan: ['Diện tích có thể bị mất dấu thập phân', 'Số diện tích đọc được có vẻ lớn gấp 10 lần. Anh/chị kiểm tra ô «Diện tích ghi trên sổ» và sửa nếu thiếu dấu phẩy.', 'canh'],
  vitri: ['Thửa chưa được đặt vào vị trí thật', 'Hình đang ở tọa độ tạm. Anh/chị tìm xã hoặc số thửa, rồi kéo hình vào đúng thửa trên ảnh vệ tinh.', 'vitri'],
  qh: ['Khu vực này chưa có dữ liệu quy hoạch', 'Chỗ này chưa có dữ liệu quy hoạch. Kết quả diện tích và tọa độ vẫn dùng được.', 'qh'],
  mang: ['Mất kết nối mạng', 'Máy đang mất mạng nên chưa tải được bản đồ hoặc dữ liệu. Anh/chị kiểm tra mạng rồi thử lại.', 'doc'],
  trinhduyet: ['Trình duyệt không hỗ trợ', 'Trình duyệt này thiếu tính năng cần thiết. Anh/chị mở trang bằng Chrome, Cốc Cốc hoặc Safari bản mới.', 'doc']
};
let popKind = null, lastPop = {};
function showPop(kind){
  const p = POP[kind]; if (!p) return;
  const now = Date.now(); if (lastPop[kind] && now - lastPop[kind] < 20000) return; lastPop[kind] = now;
  popKind = kind;
  $('#v4PopTitle').textContent = p[0]; $('#v4PopText').textContent = p[1];
  $('#v4PopAnim').innerHTML = '<div class="v4doc"></div><div class="v4hand">👆</div>';
  pop.classList.add('on');
}
$('#v4PopClose').onclick = () => pop.classList.remove('on');
$('#v4PopGuide').onclick = () => { pop.classList.remove('on'); const b = $('#sdpFeatBtn'); if (b) b.click(); };
$('#v4PopRetry').onclick = () => {
  pop.classList.remove('on');
  const k = POP[popKind] && POP[popKind][2];
  if (popKind === 'vitri') { openPlace(); return; }
  if (popKind === 'file' || popKind === 'bang') { const d = $('#drop'); if (d) { const y = d.getBoundingClientRect().top + window.scrollY - 80; window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); d.classList.add('sdpBlink'); } return; }
  const t = targetFor(k); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'center' });
};
window.addEventListener('offline', () => showPop('mang'));
if (!window.Promise || !document.querySelector || !window.FileReader) showPop('trinhduyet');

function afterRead(){
  const ui = window.GNHA_SDP_UI; const res = ui && ui.st.res;
  setTimeout(() => {
    if (!res) { if (ui && ui.st.busy) { setTimeout(afterRead, 1500); return; } showPop('file'); return; }
    const txt = (($('#sdpPanel') && $('#sdpPanel').innerText) || '') + ' ' + (($('#ocrInfo') && $('#ocrInfo').textContent) || '');
    const edges = $$('#sdpEdges .sdpE').filter(i => i.value.trim()).length;
    const hasCoord = G.S.pts && G.S.pts.length >= 3 && !isLocal() && /tọa độ|VN2000/i.test(G.S.name || '');
    if (res.mode !== 'toado' && !edges && !hasCoord && $('#sdpPanel') && $('#sdpPanel').classList.contains('on')) showPop('bang');
    if (/Lỗi khi đọc/i.test(txt)) showPop('file');
    else if (res.mode === 'none' && !(res.sketch)) showPop('file');
    checkDecimal();
    renderJourney();
  }, 800);
}
function checkDecimal(){
  const a = $('#sdpAreaSo'); if (!a) return;
  const so = parseFloat(String(a.value).replace(/\./g, '').replace(',', '.'));
  const sh = window.GNHA_SDP_SHAPE;
  if (so && sh && sh.area && Math.abs(sh.area - so / 10) / (so / 10) < 0.05 && Math.abs(sh.area - so) / so > 0.5) showPop('thapphan');
}
// theo dõi kết quả tính
const resBox = $('#sdpRes');
if (resBox) new MutationObserver(() => {
  const t = resBox.innerText || '';
  if (resBox.classList.contains('on')) {
    const shm = window.GNHA_SDP_SHAPE;
    if (shm && shm.multi && /Lệch quá/.test(t)) {
      showPop('nhieu');
      if (popKind === 'nhieu') {
        $('#v4PopAnim').innerHTML = '<div class="v4multi"><div class="pc a">509</div><div class="pc b">508<div class="nb">thửa bên cạnh</div></div><div class="cut"></div><div class="v4hand">👆</div></div>';
        if (!$('#v4PopCut')) { const bc = document.createElement('button'); bc.type = 'button'; bc.className = 'btn pri'; bc.id = 'v4PopCut'; bc.textContent = '✂ Cắt theo diện tích sổ'; bc.onclick = () => { pop.classList.remove('on'); const x = $('#sdpCutArea'); if (x) { x.scrollIntoView({ behavior: 'smooth', block: 'center' }); x.click(); } }; $('#v4PopRetry').before(bc); }
        $('#v4PopCut').style.display = '';
      }
    } else if (/Lệch quá 5%/.test(t)) showPop('lech');
    if (popKind !== 'nhieu' && $('#v4PopCut')) $('#v4PopCut').style.display = 'none';
    if (/Cần bấm ít nhất 3 góc/.test(t)) showPop('goc');
    checkDecimal();
  }
  renderJourney();
}).observe(resBox, { childList: true, subtree: true, attributes: true });

/* ================= Nền bản đồ ================= */
let baseKind = 'gnha';
const gnhaBg = L.layerGroup();
function tileLayers(){ const a = []; map.eachLayer(l => { if (l instanceof L.TileLayer) a.push(l); }); return a; }
function tuneSatellite(){
  document.body.classList.toggle('v4sat', baseKind !== 'gnha');
  tileLayers().forEach(l => {
    const u = (l._url || '');
    if (/arcgis|google/i.test(u)) {
      l.options.keepBuffer = 6; l.options.updateWhenZooming = true; l.options.updateWhenIdle = false;
      if (l.options.maxNativeZoom !== 18) { l.options.maxNativeZoom = 18; l.options.maxZoom = 21; if (l.redraw) l.redraw(); }
    }
  });
}
function setBase(kind){
  baseKind = kind;
  tileLayers().forEach(l => map.removeLayer(l));
  if (kind === 'gnha') { if (!map.hasLayer(gnhaBg)) gnhaBg.addTo(map); }
  else {
    if (map.hasLayer(gnhaBg)) map.removeLayer(gnhaBg);
    const want = kind === 'hybrid' ? /google/i : /arcgis/i;
    // tìm lớp vệ tinh đã tạo sẵn bằng cách bật qua nút rồi gỡ lớp khác
  }
  $$('#nenSeg button').forEach(b => b.classList.toggle('on', b.dataset.nen === (kind === 'gnha' ? 'sang' : kind)));
  refreshAdmin();
}
// Bản đồ Gnhà mặc định: gỡ mọi lớp ngói khi khởi động
function initBase(){
  const seg = $('#nenSeg');
  if (seg) {
    const hy = seg.querySelector('button[data-nen="hybrid"]'); if (hy) hy.style.display = 'none';
    const sg = seg.querySelector('button[data-nen="sang"]'); if (sg) { sg.textContent = 'Bản đồ Gnhà'; sg.classList.add('on'); }
    const vt = seg.querySelector('button[data-nen="vetinh"]'); if (vt) vt.classList.remove('on');
    seg.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      setTimeout(() => {
        if (b.dataset.nen === 'sang') { baseKind = 'gnha'; document.body.classList.remove('v4sat'); tileLayers().forEach(l => map.removeLayer(l)); gnhaBg.addTo(map); }
        else { baseKind = 'vetinh'; if (map.hasLayer(gnhaBg)) map.removeLayer(gnhaBg); tuneSatellite(); }
        refreshAdmin();
      }, 30);
    }, true);
  }
  tileLayers().forEach(l => map.removeLayer(l));
  gnhaBg.addTo(map);
  // lớp nền Gnhà cũ của layout cũng là group; để nguyên, chỉ cần không có ngói
  tuneSatellite();
}
gnhaBg.addTo(map);
L.rectangle([[-85, -360], [85, 360]], { stroke: false, fillColor: '#dceaf5', fillOpacity: 1, interactive: false }).addTo(gnhaBg);

/* ================= Bản đồ hành chính ================= */
const ADM = { mode: 'moi', tinh: null, huyen: null, xa: {}, xaIndex: {}, sel: null };
const tinhLayerG = L.layerGroup().addTo(map), huyenLayerG = L.layerGroup(), xaLayerG = L.layerGroup(), thuaLayerG = L.layerGroup();
const lblTinh = L.layerGroup().addTo(map), lblHuyen = L.layerGroup(), lblXa = L.layerGroup(), lblThua = L.layerGroup();
const hoverBox = document.createElement('div'); hoverBox.id = 'v4Hover'; $('#mapwrap').appendChild(hoverBox);

function centerOf(layer){
  let best = null, bestA = -1;
  const walk = ll => {
    if (!Array.isArray(ll)) return;
    if (ll.length && ll[0] instanceof L.LatLng) { let a = 0; for (let i = 0, k = ll.length - 1; i < ll.length; k = i++) a += ll[k].lng * ll[i].lat - ll[i].lng * ll[k].lat; a = Math.abs(a / 2); if (a > bestA) { bestA = a; best = ll; } }
    else ll.forEach(walk);
  };
  walk(layer.getLatLngs());
  if (best) return L.latLngBounds(best).getCenter();
  return layer.getBounds().getCenter();
}
function label(group, ll, text, cls, size){
  return L.marker(ll, { interactive: false, keyboard: false, icon: L.divIcon({ className: 'v4Lbl ' + cls, html: '<span style="font-size:' + size + 'px">' + esc(text) + '</span>', iconSize: [0, 0] }) }).addTo(group);
}
// nhãn ổn định: giữ nhãn cũ, chỉ thêm nhãn mới và bỏ nhãn không còn cần, không xoá hết rồi vẽ lại (tránh nháy)
function syncLabels(group, items){
  if (!group._v4keys) group._v4keys = {};
  const want = {};
  items.forEach(it => { const k = it.cls + '|' + it.size + '|' + it.text + '|' + it.ll.lat.toFixed(5) + '|' + it.ll.lng.toFixed(5); want[k] = it; });
  Object.keys(group._v4keys).forEach(k => { if (!want[k]) { group.removeLayer(group._v4keys[k]); delete group._v4keys[k]; } });
  Object.keys(want).forEach(k => { if (!group._v4keys[k]) { const it = want[k]; group._v4keys[k] = label(group, it.ll, it.text, it.cls, it.size); } });
}
const baseStyle = { tinh: ft => ({ color: '#1f2d3d', weight: 2.2, opacity: 1, fillColor: ft.properties.mau || '#f6d365', fillOpacity: baseKind === 'gnha' ? 0.85 : 0.38 }),
  huyen: () => ({ color: '#4a3b6b', weight: 1.4, opacity: 0.9, fillColor: '#ffffff', fillOpacity: 0.02 }),
  xa: () => ({ color: '#2f5d3a', weight: 1.1, opacity: 0.9, dashArray: '4 3', fillColor: '#ffffff', fillOpacity: 0.02 }) };

function hoverOn(layer, base){
  layer.setStyle(Object.assign({}, base, { weight: (base.weight || 1) + 2.5, fillOpacity: Math.min(0.95, (base.fillOpacity || 0) + 0.25) }));
  if (layer.bringToFront) layer.bringToFront();
}
function hoverOff(layer, base){ if (ADM.sel !== layer) layer.setStyle(base); }

function bindRegion(layer, level, base){
  layer.on('mouseover', e => { hoverOn(layer, base); showHover(e, level, layer); });
  layer.on('mousemove', e => moveHover(e));
  layer.on('mouseout', () => { hoverOff(layer, base); hoverBox.style.display = 'none'; });
  layer.on('click', e => {
    L.DomEvent.stopPropagation(e);
    if (ADM.sel && ADM.sel !== layer && ADM.sel._v4base) ADM.sel.setStyle(ADM.sel._v4base);
    ADM.sel = layer; layer._v4base = base;
    layer.setStyle(Object.assign({}, base, { weight: (base.weight || 1) + 2, color: '#d4a017' }));
    map.flyToBounds(layer.getBounds(), { duration: 1.1, padding: [20, 20], maxZoom: level === 'tinh' ? 10 : (level === 'huyen' ? 13 : 16) });
  });
}
map.on('click', () => { if (ADM.sel && ADM.sel._v4base) { ADM.sel.setStyle(ADM.sel._v4base); ADM.sel = null; } });

let hoverInfo = { tinh: '', huyen: '', xa: '' };
function findIn(group, ll){
  if (!group || !map.hasLayer(group)) return null;
  let hit = null;
  const pt = turf.point([ll.lng, ll.lat]);
  group.eachLayer(l => {
    if (hit) return;
    const sub = l.getLayers ? l.getLayers() : [l];
    sub.forEach(s => {
      if (hit || !s.getBounds || !s.getBounds().contains(ll)) return;
      try { if (turf.booleanPointInPolygon(pt, s.toGeoJSON())) hit = s; } catch(e){}
    });
  });
  return hit;
}
function adminAt(ll){
  const t = findIn(tinhLayerG, ll), h = findIn(huyenLayerG, ll), x = findIn(xaLayerG, ll);
  return {
    tinh: t ? t.feature.properties.ten_tinh : '',
    huyen: h ? h.feature.properties.ten : '',
    xa: x ? x.feature.properties.ten : ''
  };
}
function showHover(e, level, layer){
  const a = adminAt(e.latlng);
  const p = layer.feature.properties;
  if (level === 'tinh' && !a.tinh) a.tinh = p.ten_tinh;
  if (level === 'huyen' && !a.huyen) { a.huyen = p.ten; a.tinh = a.tinh || p.tinh; }
  if (level === 'xa' && !a.xa) { a.xa = p.ten; a.tinh = a.tinh || p.tinh; if (p.huyen) a.huyen = a.huyen || ('Huyện ' + p.huyen); }
  const parts = [a.tinh ? (/^(Tỉnh|Thành phố|TP)/.test(a.tinh) ? a.tinh : 'Tỉnh ' + a.tinh) : '', a.huyen, a.xa].filter(Boolean);
  if (level === 'thua') parts.push('Thửa ' + (p.thua != null ? p.thua : '?') + (p.to != null ? ' · tờ ' + p.to : ''));
  hoverBox.textContent = parts.join(' – ') || '';
  hoverBox.style.display = parts.length ? 'block' : 'none';
  moveHover(e);
}
function moveHover(e){
  const p = map.latLngToContainerPoint(e.latlng);
  hoverBox.style.left = (p.x + 14) + 'px'; hoverBox.style.top = (p.y + 14) + 'px';
}

function loadTinh(mode){
  ADM.mode = mode;
  return fetch('data/dvhc/tinh_' + (mode === 'moi' ? '34' : '63') + '.geojson').then(r => r.json()).then(j => {
    tinhLayerG.clearLayers();
    const gj = L.geoJSON(j, { style: baseStyle.tinh });
    gj.eachLayer(l => bindRegion(l, 'tinh', baseStyle.tinh(l.feature)));
    tinhLayerG.addLayer(gj);
    ADM.tinh = gj;
    refreshAdmin();
  });
}
let huyenLoaded = false;
function loadHuyen(){
  if (huyenLoaded) return; huyenLoaded = true;
  fetch('data/dvhc/huyen.geojson').then(r => r.json()).then(j => {
    const gj = L.geoJSON(j, { style: baseStyle.huyen });
    gj.eachLayer(l => bindRegion(l, 'huyen', baseStyle.huyen()));
    huyenLayerG.addLayer(gj); ADM.huyen = gj;
    refreshAdmin();
  }).catch(() => { huyenLoaded = false; });
}
function loadXaIndex(mode){
  if (ADM.xaIndex[mode]) return Promise.resolve(ADM.xaIndex[mode]);
  return fetch('data/dvhc/' + mode + '/index.json').then(r => r.json()).then(j => { ADM.xaIndex[mode] = j; return j; });
}
const xaLoaded = {};
function loadXaVisible(){
  const mode = ADM.mode === 'moi' ? 'xa34' : 'xa63';
  loadXaIndex(mode).then(idx => {
    const b = map.getBounds().pad(0.2);
    idx.forEach(it => {
      const bb = L.latLngBounds([[it.bbox[1], it.bbox[0]], [it.bbox[3], it.bbox[2]]]);
      const key = mode + '/' + it.ma;
      if (!b.intersects(bb) || xaLoaded[key]) return;
      xaLoaded[key] = true;
      fetch('data/dvhc/' + key + '.geojson').then(r => r.json()).then(j => {
        const gj = L.geoJSON(j, { style: baseStyle.xa });
        gj.eachLayer(l => bindRegion(l, 'xa', baseStyle.xa()));
        gj._v4bbox = bb;
        xaLayerG.addLayer(gj);
        refreshAdmin();
      }).catch(() => { xaLoaded[key] = false; });
    });
  });
}

/* thửa đất mẫu */
const SAMPLES = {};
function decode(obj){
  const out = [];
  obj.parcels.forEach(p => {
    const rings = p[4].map(arr => { const r = []; let x = 0, y = 0; for (let i = 0; i < arr.length; i += 2) { x += arr[i]; y += arr[i + 1]; r.push([obj.oy + y / 1e6, obj.ox + x / 1e6]); } return r; });
    out.push({ to: p[0], thua: p[1], dt: p[2], kh: p[3], rings });
  });
  return out;
}
function decodeRings(obj, list){
  return list.map(arr => { const r = []; let x = 0, y = 0; for (let i = 0; i < arr.length; i += 2) { x += arr[i]; y += arr[i + 1]; r.push([obj.oy + y / 1e6, obj.ox + x / 1e6]); } return r; });
}
function loadSampleData(key){
  if (SAMPLES[key]) return SAMPLES[key];
  SAMPLES[key] = fetch('data/hc/' + key + '.json').then(r => r.json()).then(o => {
    const parcels = decode(o);
    let qh;
    if (o.qhpk) qh = o.qhpk.map(q => ({ kh: q[0], ten: q[1], mau: q[2], qd: q[3], rings: decodeRings(o, q[4]) }));
    else qh = parcels.map(p => ({ kh: p.kh, ten: '', mau: '', qd: '', rings: p.rings }));
    const all = [];
    parcels.forEach(p => p.rings.forEach(r => r.forEach(c => all.push(c))));
    const bb = L.latLngBounds(all);
    return { key, ten: o.ten, parcels, qh, bb, xa: o.xa ? decodeRings(o, o.xa) : null };
  });
  return SAMPLES[key];
}
const thuaDrawn = {};
function drawThua(key){
  if (thuaDrawn[key]) return; thuaDrawn[key] = 'loading';
  loadSampleData(key).then(d => {
    const canvas = L.canvas({ padding: 0.3 });
    d.parcels.forEach(p => {
      const poly = L.polygon(p.rings, { renderer: canvas, color: '#b03030', weight: 1, fillColor: '#ffffff', fillOpacity: 0.03 });
      poly.feature = { properties: { thua: p.thua, to: p.to } };
      poly.on('mouseover', e => showHover(e, 'thua', poly));
      poly.on('mousemove', e => moveHover(e));
      poly.on('mouseout', () => { hoverBox.style.display = 'none'; });
      poly.on('click', e => {
        L.DomEvent.stopPropagation(e);
        if (placing && isLocal()) { moveParcelTo(poly.getBounds().getCenter()); }
      });
      thuaLayerG.addLayer(poly);
      p._poly = poly;
    });
    thuaDrawn[key] = d;
    refreshAdmin();
  });
}
let lastThuaLabels = '';
function drawThuaLabels(){
  const z = map.getZoom();
  const items = [];
  if (z < 17) { syncLabels(lblThua, items); return; }
  const b = map.getBounds();
  let n = 0;
  Object.keys(thuaDrawn).forEach(k => {
    const d = thuaDrawn[k]; if (!d || d === 'loading') return;
    d.parcels.forEach(p => {
      if (n > 400 || p.thua == null) return;
      const c = p._poly.getBounds().getCenter();
      if (!b.contains(c)) return;
      items.push({ ll: c, text: String(p.thua), cls: 'v4ThuaLbl', size: z >= 18 ? 12 : 10 }); n++;
    });
  });
  syncLabels(lblThua, items);
}

function refreshAdmin(){
  const z = map.getZoom();
  // tỉnh
  const showTinh = true;
  if (ADM.tinh) {
    const fade = z <= 8 ? 1 : (z <= 10 ? 0.7 : (z <= 13 ? 0.35 : 0.15));
    ADM.tinh.setStyle(ft => { const s = baseStyle.tinh(ft); s.fillOpacity = (baseKind === 'gnha' ? 0.85 : 0.32) * fade; s.weight = z <= 8 ? 2.4 : 2; s.color = baseKind === 'gnha' ? '#1f2d3d' : '#ffffff'; if (baseKind !== 'gnha') { s.color = '#fff4c2'; } return s; });
    if (ADM.sel && ADM.sel._v4base && map.hasLayer(ADM.sel)) ADM.sel.setStyle(Object.assign({}, ADM.sel._v4base, { weight: 4, color: '#d4a017' }));
  }
  // nhãn tỉnh
  { const items = []; if (ADM.tinh && z <= 10) ADM.tinh.eachLayer(l => { const c = centerOf(l); if (map.getBounds().pad(0.1).contains(c)) items.push({ ll: c, text: l.feature.properties.ten_tinh, cls: '', size: z <= 6 ? 11 : 13 }); }); syncLabels(lblTinh, items); }
  // huyện
  const wantH = z >= 8 && z < 15;
  if (z >= 8) loadHuyen();
  if (wantH && !map.hasLayer(huyenLayerG)) huyenLayerG.addTo(map);
  if (!wantH && map.hasLayer(huyenLayerG)) map.removeLayer(huyenLayerG);
  { const items = []; if (wantH && ADM.huyen && z >= 9) { if (!map.hasLayer(lblHuyen)) lblHuyen.addTo(map); ADM.huyen.eachLayer(l => { const c = centerOf(l); if (map.getBounds().contains(c)) items.push({ ll: c, text: l.feature.properties.ten, cls: 'v4HuyenLbl', size: 12 }); }); } else if (map.hasLayer(lblHuyen)) map.removeLayer(lblHuyen); syncLabels(lblHuyen, items); }
  // xã
  const wantX = z >= 11;
  if (wantX) { loadXaVisible(); if (!map.hasLayer(xaLayerG)) xaLayerG.addTo(map); }
  else if (map.hasLayer(xaLayerG)) map.removeLayer(xaLayerG);
  { const items = [];
  if (z >= 12) {
    if (!map.hasLayer(lblXa)) lblXa.addTo(map);
    let n = 0;
    xaLayerG.eachLayer(gj => gj.eachLayer(l => { if (n > 250) return; const c = centerOf(l); if (map.getBounds().contains(c)) { items.push({ ll: c, text: l.feature.properties.ten, cls: 'v4XaLbl', size: z >= 14 ? 13 : 11 }); n++; } }));
  } else if (map.hasLayer(lblXa)) map.removeLayer(lblXa);
  syncLabels(lblXa, items); }
  // thửa
  if (z >= 15) {
    ['hoi_cu', 'long_dien'].forEach(k => {
      const d = thuaDrawn[k];
      if (!d) { loadSampleData(k).then(dd => { if (map.getBounds().intersects(dd.bb)) drawThua(k); }); }
      else if (d !== 'loading' && map.getBounds().intersects(d.bb)) drawThua(k);
    });
    if (!map.hasLayer(thuaLayerG)) thuaLayerG.addTo(map);
    if (!map.hasLayer(lblThua)) lblThua.addTo(map);
    drawThuaLabels();
  } else { if (map.hasLayer(thuaLayerG)) map.removeLayer(thuaLayerG); if (map.hasLayer(lblThua)) map.removeLayer(lblThua); }
  // lớp tỉnh luôn dưới
  updatePins();
}
map.on('zoomend moveend', refreshAdmin);

// ẩn lớp tỉnh/huyện cũ của layout để không chồng
function hideOldAdmin(){
  map.eachLayer(l => {
    if (l instanceof L.GeoJSON && l !== ADM.tinh && !tinhLayerG.hasLayer(l)) {
      const f = l.getLayers()[0];
      if (f && f.feature && f.feature.properties && (f.feature.properties.ten_tinh || f.feature.properties.ma_huyen) && !l._v4) {
        if (!f.feature.properties.mau) map.removeLayer(l);
      }
    }
  });
  $$('.sdpTinhLbl').forEach(e => { e.style.display = 'none'; });
}
setInterval(hideOldAdmin, 1500);

const tseg = $('#sdpTinhSeg');
if (tseg) tseg.addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTimeout(() => { loadTinh(b.dataset.t === 'cu' ? 'cu' : 'moi'); xaLayerG.clearLayers(); }, 20); });

/* ================= Ghim thửa ================= */
const pinLayer = L.layerGroup().addTo(map);
const backBtn = document.createElement('button'); backBtn.id = 'v4BackPin'; backBtn.type = 'button'; backBtn.textContent = '📍 Về thửa đang xem';
$('#mapwrap').appendChild(backBtn);
function parcelCenter(){
  if (!parcelOnMap()) return null;
  const P = G.S.pts.filter(p => isFinite(p.x) && isFinite(p.y));
  const cx = P.reduce((a, p) => a + p.x, 0) / P.length, cy = P.reduce((a, p) => a + p.y, 0) / P.length;
  const w = G.toWGS({ x: cx, y: cy });
  return L.latLng(w[1], w[0]);
}
function flyToParcel(){ const c = parcelCenter(); if (!c) return; const ll = G.S.pts.map(p => { const w = G.toWGS(p); return [w[1], w[0]]; }); map.flyToBounds(L.latLngBounds(ll).pad(0.6), { duration: 1.4, maxZoom: 19 }); }
backBtn.onclick = flyToParcel;
let pinSig = null;
function updatePins(){
  const sig = JSON.stringify([G.S.pts, G.S.name, (G.basket || []).map(b => b && b.pts), true, isLocal(), placed]);
  if (sig === pinSig && pinSig !== null) { updateBackBtn(); return; }
  pinSig = sig;
  pinLayer.clearLayers();
  const c = parcelCenter();
  const basket = (G.basket || []).filter(b => b && b.pts && b.pts.length >= 3);
  const far = map.getZoom() < 15;
  if (c) {
    const ic = L.divIcon({ className: '', html: '<div class="v4pin' + (far ? '' : ' small') + '"><div class="wave"></div><div class="wave w2"></div><div class="spinring"></div><div class="hd"><b>G</b></div></div>', iconSize: [0, 0] });
    const m = L.marker(c, { icon: ic, zIndexOffset: 2000, title: 'Thửa đang xem' }).addTo(pinLayer);
    m.on('click', flyToParcel);
  }
  if (far) basket.forEach(b => {
    const cx = b.pts.reduce((a, p) => a + p.x, 0) / b.pts.length, cy = b.pts.reduce((a, p) => a + p.y, 0) / b.pts.length;
    let w; try { w = G.toWGS({ x: cx, y: cy }, b); } catch(e) { w = G.toWGS({ x: cx, y: cy }); }
    const ll = L.latLng(w[1], w[0]);
    if (c && ll.distanceTo(c) < 5) return;
    const m = L.marker(ll, { icon: L.divIcon({ className: '', html: '<div class="v4pin small"><div class="hd"><b>G</b></div></div>', iconSize: [0, 0] }), title: b.name || 'Thửa trong giỏ' }).addTo(pinLayer);
    m.on('click', () => { const lls = b.pts.map(p => { const q = G.toWGS(p, b); return [q[1], q[0]]; }); map.flyToBounds(L.latLngBounds(lls).pad(0.6), { duration: 1.2, maxZoom: 19 }); });
  });
  updateBackBtn();
}
function updateBackBtn(){
  const c = parcelCenter();
  const out = c && !map.getBounds().pad(-0.05).contains(c);
  backBtn.classList.toggle('on', !!out);
}

/* ================= Đặt thửa đúng vị trí ================= */
let placing = false;
const place = document.createElement('div'); place.id = 'v4Place';
place.innerHTML = '<h3>📍 Đặt thửa đúng vị trí</h3><div>Hình đang ở <b>tọa độ tạm</b>. Tìm xã hoặc số thửa, bản đồ sẽ bay tới đó. Sau đó <b>kéo</b> hình thửa vào đúng vị trí trên ảnh vệ tinh, dùng nút xoay nếu cần, rồi bấm <b>«Đúng vị trí»</b>.</div>' +
  '<div style="display:flex;gap:6px;margin-top:8px"><input id="v4PlaceQ" placeholder="Ví dụ: xã Hội Cư, hoặc tờ 20 thửa 445"><button type="button" class="btn pri" id="v4PlaceFind">Tìm</button></div><div class="res" id="v4PlaceRes"></div>' +
  '<div class="ctl"><button type="button" class="btn" data-rot="-5">⟲ Xoay trái 5°</button><button type="button" class="btn" data-rot="-1">⟲ 1°</button><button type="button" class="btn" data-rot="1">⟳ 1°</button><button type="button" class="btn" data-rot="5">⟳ Xoay phải 5°</button><label style="display:flex;align-items:center;gap:4px"><input type="checkbox" id="v4Sat" style="width:auto"> Xem ảnh vệ tinh</label></div>' +
  '<div class="ctl"><button type="button" class="btn pri" id="v4PlaceOk" style="font-size:20px">✔ Đúng vị trí</button><span id="v4PlaceInfo" class="hint"></span></div>';
journey.parentElement.insertBefore(place, journey.nextSibling);

function openPlace(){
  placing = true; place.classList.add('on');
  place.scrollIntoView({ behavior: 'smooth', block: 'center' });
  const q = $('#v4PlaceQ');
  // gợi ý theo địa chỉ trên sổ
  const res = window.GNHA_SDP_UI && window.GNHA_SDP_UI.st.res;
  const dc = res && res.info && res.info.diachi;
  if (dc && !q.value) { const m = String(dc).match(/(xã|phường|thị trấn)\s+([^,]+)/i); if (m) { q.value = m[0]; findPlace(); } }
  try { const doi = document.querySelector('#modes button[data-mode=doi]'); if (doi) doi.click(); } catch(e){}
}
let placeIndex = null;
function buildPlaceIndex(){
  if (placeIndex) return Promise.resolve(placeIndex);
  const jobs = ['xa34', 'xa63'].map(m => fetch('data/dvhc/' + m + '/index.json').then(r => r.json()).then(idx => Promise.all(idx.map(it => fetch('data/dvhc/' + m + '/' + it.ma + '.geojson').then(r => r.json()).then(j => ({ m, j }))))));
  return Promise.all(jobs).then(all => {
    placeIndex = [];
    all.forEach(list => list.forEach(({ m, j }) => j.features.forEach(f => {
      const b = L.geoJSON(f).getBounds();
      placeIndex.push({ m, ten: f.properties.ten, tinh: f.properties.tinh, huyen: f.properties.huyen || '', b });
    })));
    return placeIndex;
  });
}
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
async function findPlace(){
  const v = $('#v4PlaceQ').value.trim(); const out = $('#v4PlaceRes'); out.innerHTML = 'Đang tìm…';
  const mT = v.match(/tờ\s*(\d+)/i), mH = v.match(/thửa\s*(\d+)/i); const mt = mH ? [null, mT ? mT[1] : null, mH[1]] : null;
  if (mt && (mt[2] || mt[1])) {
    const to = mt[1] ? +mt[1] : null, thua = mt[2] ? +mt[2] : +mt[1];
    const found = [];
    for (const k of ['hoi_cu', 'long_dien']) {
      const d = await loadSampleData(k);
      d.parcels.forEach(p => { if (p.thua === thua && (to == null || p.to === to)) found.push({ k, p, ten: d.ten }); });
    }
    if (found.length) {
      out.innerHTML = found.slice(0, 12).map((f, i) => '<button type="button" class="btn" data-thua="' + i + '">Thửa ' + f.p.thua + (f.p.to != null ? ' tờ ' + f.p.to : '') + ' · ' + fmt(f.p.dt) + ' m² · ' + esc(f.ten) + '</button>').join('');
      out._found = found;
      if (found.length > 12) out.innerHTML += '<div class="hint">Còn ' + (found.length - 12) + ' thửa trùng số. Gõ thêm số tờ để lọc.</div>';
      return;
    }
    out.innerHTML = '<div class="hint">Chưa có dữ liệu thửa số này. Anh/chị tìm theo tên xã rồi kéo hình vào đúng chỗ.</div>';
    return;
  }
  const idx = await buildPlaceIndex();
  const nv = norm(v).replace(/^(xa|phuong|thi tran|huyen)\s+/, '');
  const hits = idx.filter(x => norm(x.ten).includes(nv) || norm(x.huyen) === nv).slice(0, 12);
  if (!hits.length) {
    try {
      const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=vn&q=' + encodeURIComponent(v));
      const j = await r.json();
      if (j.length) { out.innerHTML = j.map((h, i) => '<button type="button" class="btn" data-ll="' + h.lat + ',' + h.lon + '">' + esc(h.display_name) + '</button>').join(''); return; }
    } catch(e){}
    out.innerHTML = '<div class="hint">Không tìm thấy. Anh/chị thử ghi tên xã hoặc phường.</div>'; return;
  }
  out.innerHTML = hits.map((h, i) => '<button type="button" class="btn" data-hit="' + idx.indexOf(h) + '">' + esc(h.ten) + (h.huyen ? ' · ' + esc(h.huyen) : '') + ' · ' + esc(h.tinh) + (h.m === 'xa63' ? ' (cũ)' : '') + '</button>').join('');
  out._idx = idx;
}
$('#v4PlaceFind').onclick = findPlace;
$('#v4PlaceQ').addEventListener('keydown', e => { if (e.key === 'Enter') findPlace(); });
$('#v4PlaceRes').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const out = $('#v4PlaceRes');
  if (b.dataset.thua != null) { const f = out._found[+b.dataset.thua]; const c = f.p._poly ? f.p._poly.getBounds().getCenter() : L.latLngBounds(f.p.rings[0]).getCenter(); goAndMove(c, 18); }
  else if (b.dataset.hit != null) { const h = out._idx[+b.dataset.hit]; goAndMove(h.b.getCenter(), 16, h.b); }
  else if (b.dataset.ll) { const [la, ln] = b.dataset.ll.split(',').map(Number); goAndMove(L.latLng(la, ln), 17); }
};
function goAndMove(c, z, bounds){
  if (isLocal() || placing) moveParcelTo(c);
  if (bounds) map.flyToBounds(bounds, { duration: 1.2 }); else map.flyTo(c, z, { duration: 1.2 });
  $('#v4PlaceInfo').textContent = 'Đã đưa hình tới khu vực này. Kéo hình vào đúng thửa rồi bấm «Đúng vị trí».';
}
function moveParcelTo(c){
  const cur = parcelCenter(); if (!cur) return;
  const a = G.fromWGS(cur.lng, cur.lat), b = G.fromWGS(c.lng, c.lat);
  const dN = b.x - a.x, dE = b.y - a.y;
  G.S.pts.forEach(p => { p.x += dN; p.y += dE; });
  if (G.S.origin) G.S.origin = G.S.pts.map(p => ({ ...p }));
  G.refresh(false);
}
place.addEventListener('click', e => {
  const b = e.target.closest('[data-rot]'); if (!b || !parcelOnMap()) return;
  const deg = +b.dataset.rot * Math.PI / 180;
  const P = G.S.pts; const cx = P.reduce((a, p) => a + p.x, 0) / P.length, cy = P.reduce((a, p) => a + p.y, 0) / P.length;
  P.forEach(p => { const dx = p.x - cx, dy = p.y - cy; p.x = cx + dx * Math.cos(deg) - dy * Math.sin(deg); p.y = cy + dx * Math.sin(deg) + dy * Math.cos(deg); });
  G.refresh(false);
});
$('#v4Sat').onchange = e => { const b = $('#nenSeg button[data-nen="' + (e.target.checked ? 'vetinh' : 'sang') + '"]'); if (b) b.click(); };
$('#v4PlaceOk').onclick = () => {
  if (!parcelOnMap()) return;
  G.S.pts.forEach(p => { if (p.gc === 'cục bộ') p.gc = 'đã đặt vị trí'; });
  placed = true; placing = false;
  G.S.name = (G.S.name || '').replace(' (dựng từ sơ đồ, tọa độ cục bộ)', ' (dựng từ sơ đồ, đã đặt vị trí)');
  place.classList.remove('on');
  G.refresh(false);
  seenResult = true;
  renderResult(); renderJourney();
  $('#v4Result').scrollIntoView({ behavior: 'smooth', block: 'start' });
  // điện thoại: sau khi đặt vị trí, cuộn tới bản đồ để thấy thửa và ghim (bản đồ nằm dưới thẻ kết quả)
  setTimeout(() => { if (window.innerWidth <= 900) { lockParcelView(); fitParcelNow(); revealMap(); updatePins(); } }, 900);
};

// giữ nguyên hình và diện tích khi đưa lên bản đồ
document.addEventListener('click', e => {
  const b = e.target.closest('#sdpToMap'); if (!b) return;
  const sh = window.GNHA_SDP_UI && window.GNHA_SDP_UI.st.shape;
  setTimeout(() => {
    if (!sh) return;
    const A = G.area(G.S.pts);
    if (sh.A && Math.abs(A - sh.A) / sh.A > 0.01) {
      G.toast('Hình trên bản đồ lệch diện tích đã tính. Đang dựng lại đúng hình.');
    }
    placed = false;
    openPlace();
    renderResult(); renderJourney();
  }, 300);
}, true);

/* ================= Lớp quy hoạch + thẻ kết quả ================= */
const qhLayer = L.layerGroup().addTo(map);
const KH = {
  NNK: ['Sản xuất nông nghiệp', '#00ff00', '#b5e08a'],
  DOK: ['Ký hiệu DOK – chưa có tên loại đất trong bảng chuẩn', '#e8d9a8', '#efe6c8'],
  CCK: ['Ký hiệu CCK – chưa có tên loại đất trong bảng chuẩn', '#d9c2e8', '#e6d8f0'],
  HHK: ['Ký hiệu HHK – chưa có tên loại đất trong bảng chuẩn', '#c2d8e8', '#d8e6f0']
};
let qhColorMode = 'tt16';
const mauSeg = $('#mauSeg');
if (mauSeg) mauSeg.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { qhColorMode = b.dataset.mauCd; drawQH(); } });
let qhDrawn = {};
function qhColor(z){ if (z.mau) return qhColorMode === 'gnha' ? z.mau : z.mau; const k = KH[z.kh]; return k ? (qhColorMode === 'gnha' ? k[2] : k[1]) : '#eeeeee'; }
function drawQH(){
  Object.keys(qhDrawn).forEach(k => { qhDrawn[k].forEach(l => l.setStyle({ fillColor: qhColor(l._z) })); });
}
async function ensureQHFor(c){
  for (const k of ['hoi_cu', 'long_dien']) {
    const d = await loadSampleData(k);
    if (!d.bb.pad(0.05).contains(c)) continue;
    if (!qhDrawn[k]) {
      const canvas = L.canvas({ padding: 0.3 });
      qhDrawn[k] = d.qh.map(z => { const l = L.polygon(z.rings, { renderer: canvas, color: '#555', weight: 0.5, fillColor: qhColor(z), fillOpacity: 0.55, interactive: false }); l._z = z; l.addTo(qhLayer); return l; });
    }
    return d;
  }
  return null;
}
function ringAreaM2(ring){ return turf.area(turf.polygon([ring.concat([ring[0]])])); }
function parcelLL(){ const P = G.S.pts.filter(p => isFinite(p.x) && isFinite(p.y)); const r = P.map(p => G.toWGS(p)); return r; }

const result = document.createElement('div'); result.id = 'v4Result';
place.parentElement.insertBefore(result, place.nextSibling);

function isSelfIntersect(ll){
  try { const k = turf.kinks(turf.polygon([ll.concat([ll[0]])])); return k.features.length > 0; } catch(e) { return false; }
}
async function renderResult(){
  if (!parcelOnMap()) { result.classList.remove('on'); return; }
  result.classList.add('on');
  const P = G.S.pts.filter(p => isFinite(p.x) && isFinite(p.y));
  const A = G.area(P), per = G.perimeter(P);
  const ll = parcelLL();
  const local = isLocal() && !placed;
  const sh = window.GNHA_SDP_SHAPE;
  const so = $('#sdpAreaSo') ? parseFloat(String($('#sdpAreaSo').value).replace(/\./g, '').replace(',', '.')) : null;
  const c = parcelCenter();
  const adm = c ? adminAt(c) : {};
  let xaCu = '', xaMoi = '';
  if (c && !local) {
    for (const m of ['xa34', 'xa63']) {
      try {
        const idx = await loadXaIndex(m);
        for (const it of idx) {
          const bb = L.latLngBounds([[it.bbox[1], it.bbox[0]], [it.bbox[3], it.bbox[2]]]);
          if (!bb.contains(c)) continue;
          const j = await fetch('data/dvhc/' + m + '/' + it.ma + '.geojson').then(r => r.json());
          const hit = j.features.find(f => { try { return turf.booleanPointInPolygon(turf.point([c.lng, c.lat]), f); } catch(e) { return false; } });
          if (hit) { if (m === 'xa34') xaMoi = hit.properties.ten + ', ' + hit.properties.tinh; else xaCu = hit.properties.ten + (hit.properties.huyen ? ', huyện ' + hit.properties.huyen : '') + ', ' + hit.properties.tinh; break; }
        }
      } catch(e){}
    }
  }
  const dem = c && !local ? G.demAt(c.lng, c.lat) : null;
  let html = '<h3>Kết quả thửa</h3>';
  if (local) html += '<div class="big unk">⚠ Thửa chưa đặt vào vị trí thật. Tọa độ dưới đây là tọa độ tạm. <button type="button" class="btn pri" id="v4GoPlace">📍 Đặt thửa đúng vị trí</button></div>';
  if (isSelfIntersect(ll)) html += '<div class="big unk">⚠ Đường ranh đang tự cắt nhau. Anh/chị kiểm tra lại thứ tự các góc.</div>';
  if (sh && sh.A && Math.abs(A - sh.A) / sh.A > 0.01) html += '<div class="hint">Diện tích trên bản đồ (' + fmt(A, 2) + ' m²) khác diện tích đã tính từ sơ đồ (' + fmt(sh.A, 2) + ' m²), có thể do đã sửa mốc trên bản đồ.</div>';
  html += '<div class="kv">';
  html += '<div>Tên thửa</div><div>' + esc(G.S.name || '') + '</div>';
  html += '<div>Diện tích tính được</div><div>' + fmt(A, 2) + ' m²</div>';
  if (so) { const d = (A - so) / so * 100; html += '<div>Diện tích trên sổ</div><div>' + fmt(so, 1) + ' m² · lệch ' + (d > 0 ? '+' : '') + fmt(d, 1) + '%' + (Math.abs(d) > 5 ? ' ⚠' : ' ✔') + '</div>'; }
  html += '<div>Chu vi</div><div>' + fmt(per, 2) + ' m</div>';
  html += '<div>Hệ tọa độ</div><div>' + (local ? 'Tọa độ tạm (chưa đặt vị trí)' : 'VN2000, múi 3°, kinh tuyến trục ' + (G.S.cm != null ? String(G.S.cm).replace('.', ',') + '°' : '') ) + '</div>';
  html += '<div>Cao độ mặt đất</div><div>' + (dem == null ? (local ? 'Chờ đặt vị trí' : '—') : fmt(dem, 0) + ' m') + '</div>';
  html += '<div>Địa chỉ 2 cấp (mới)</div><div>' + (local ? 'Chờ đặt vị trí' : esc(xaMoi || '—')) + '</div>';
  html += '<div>Địa chỉ 3 cấp (cũ)</div><div>' + (local ? 'Chờ đặt vị trí' : esc(xaCu || '—')) + '</div>';
  html += '</div>';
  html += '<div class="v4sec"><b class="hd">Bảng tọa độ các góc</b><div style="overflow:auto"><table><thead><tr><th>Góc</th><th>X – Bắc (m)</th><th>Y – Đông (m)</th><th>Vĩ độ</th><th>Kinh độ</th></tr></thead><tbody>' +
    P.map((p, i) => { const w = G.toWGS(p); return '<tr><td>' + (i + 1) + '</td><td>' + fmt(p.x, 3) + '</td><td>' + fmt(p.y, 3) + '</td><td>' + (local ? '—' : w[1].toFixed(7)) + '</td><td>' + (local ? '—' : w[0].toFixed(7)) + '</td></tr>'; }).join('') +
    '</tbody></table></div><button type="button" class="btn" id="v4CsvXY" style="margin-top:6px">⬇ Tải bảng tọa độ CSV</button></div>';
  html += '<div class="v4sec" id="v4QH"><b class="hd">Quy hoạch phân khu (QHPK)</b><div id="v4QHbody">Đang xem quy hoạch…</div></div>';
  html += '<div class="v4sec" id="v4Exports"><b class="hd">Xuất file</b><div class="exp">' + exportButtons() + '</div><div class="hint" id="v4ExpHelp"></div></div>';
  if (role === 'moigioi') html += '<div class="v4sec"><b class="hd">Đăng tin 3D 360°</b><div>Tải ảnh thật của bất động sản, ảnh sẽ gắn vào mô hình 3D quay 360° trên đúng thửa, có lớp quy hoạch.</div><input type="file" id="v4Photos" accept="image/*" multiple style="margin:6px 0"><div class="exp"><button type="button" class="btn hot" id="v4Btn3D">🌐 Đăng tin 3D 360°</button><button type="button" class="btn" id="v4Share3D">Chia sẻ link / Gửi Zalo khách</button></div></div>';
  else html += '<div class="v4sec"><button type="button" class="btn" id="v4Btn3D">🌐 Xem 3D 360° / đăng tin</button> <input type="file" id="v4Photos" accept="image/*" multiple></div>';
  result.innerHTML = html;
  bindResult();
  // QHPK
  const body = $('#v4QHbody');
  if (local) { body.innerHTML = '<div class="hint">Cần đặt thửa vào đúng vị trí trước khi xem quy hoạch.</div>'; return; }
  const d = await ensureQHFor(c);
  if (!d) { body.innerHTML = '<div class="big unk">Khu vực này chưa có dữ liệu quy hoạch.</div>'; if (role !== 'muaban') {} return; }
  const tp = turf.polygon([ll.concat([ll[0]])]);
  const agg = {}; let inside = 0; const qds = new Set();
  d.qh.forEach(z => {
    z.rings.forEach(r0 => {
      const r = r0.map(c => [c[1], c[0]]);
      if (r.length < 3) return;
      const zb = L.latLngBounds(r0); if (!zb.intersects(L.latLngBounds(ll.map(c => [c[1], c[0]])))) return;
      let inter = null;
      try { inter = turf.intersect(tp, turf.polygon([r.concat([r[0]])])); } catch(e){ console.warn(e.message); }
      if (!inter) return;
      const a = turf.area(inter); if (a < 0.05) return;
      inside += a;
      const key = z.kh || '—';
      if (!agg[key]) agg[key] = { a: 0, ten: z.ten || (KH[key] ? KH[key][0] : 'Chưa có tên'), mau: z.mau };
      agg[key].a += a;
      if (z.qd) qds.add(z.qd);
    });
  });
  const rows = Object.entries(agg).sort((x, y) => y[1].a - x[1].a);
  const Ap = turf.area(tp);
  if (!rows.length) { body.innerHTML = '<div class="big unk">Khu vực này chưa có dữ liệu quy hoạch.</div>'; return; }
  const dinh = rows.filter(([k]) => !/^(DGT|SON|MNC|DTL)$/.test(k));
  let qh = '';
  if (role === 'muaban' || role === 'nganhang') {
    const top = rows[0];
    qh += '<div class="big ' + (rows.length > 1 ? 'yes' : 'no') + '">' + (rows.length > 1 ? 'Thửa nằm trên ' + rows.length + ' loại đất quy hoạch' : 'Loại đất quy hoạch chính: ' + esc(top[0]) + ' – ' + esc(top[1].ten)) + '</div>';
  }
  qh += '<div>Dữ liệu: ' + esc(d.ten) + (qds.size ? ' · Số quyết định: ' + esc(Array.from(qds).join(', ')) : '') + '</div>';
  qh += '<table><thead><tr><th>Ký hiệu</th><th>Loại đất quy hoạch</th><th>Diện tích (m²)</th><th>Tỷ lệ</th></tr></thead><tbody>' +
    rows.map(([k, v]) => '<tr><td><i style="display:inline-block;width:12px;height:12px;border:1px solid #555;background:' + (v.mau || (KH[k] ? KH[k][1] : '#eee')) + '"></i> <b>' + esc(k) + '</b></td><td>' + esc(v.ten) + '</td><td>' + fmt(v.a, 1) + '</td><td>' + fmt(v.a / Ap * 100, 1) + '%</td></tr>').join('') +
    (Ap - inside > 1 ? '<tr><td></td><td>Chưa có dữ liệu quy hoạch</td><td>' + fmt(Ap - inside, 1) + '</td><td>' + fmt((Ap - inside) / Ap * 100, 1) + '%</td></tr>' : '') + '</tbody></table>';
  body.innerHTML = qh;
}
function exportButtons(){
  const b = [];
  const add = (id, t, hot) => b.push('<button type="button" class="btn ' + (hot ? 'hot' : 'pri') + '" data-exp="' + id + '">' + t + '</button>');
  if (role === 'nganhang') { add('pdf', '📄 Xuất PDF thẩm định', true); add('csv', 'Xuất CSV tọa độ'); add('kml', 'Xuất KML'); }
  else if (role === 'canbo' || role === 'congty') { add('dxf', '📐 Xuất DXF (AutoCAD)', true); add('csv', 'Xuất CSV tọa độ'); add('geo', 'Xuất GeoJSON'); add('kml', 'Xuất KML'); add('pdf', 'Xuất PDF'); }
  else if (role === 'moigioi') { add('share', '🔗 Chia sẻ link', true); add('pdf', 'Xuất PDF'); add('kml', 'Xuất KML'); }
  else { add('pdf', '📄 Xuất PDF kết quả', true); add('share', '🔗 Chia sẻ link'); add('kml', 'Xuất KML (Google Earth)'); add('csv', 'Xuất CSV'); }
  add('help', '❔ Cách mở file xuất');
  return b.join('');
}
function bindResult(){
  const gp = $('#v4GoPlace'); if (gp) gp.onclick = openPlace;
  const csv = $('#v4CsvXY'); if (csv) csv.onclick = exportCsvXY;
  result.querySelectorAll('[data-exp]').forEach(b => b.onclick = () => doExport(b.dataset.exp));
  const b3 = $('#v4Btn3D'); if (b3) b3.onclick = () => open3D();
  const ph = $('#v4Photos'); if (ph) ph.onchange = e => { photos = photos.concat(Array.from(e.target.files)); G.toast('Đã thêm ' + e.target.files.length + ' ảnh. Bấm «Đăng tin 3D 360°» để xem.'); };
  const s3 = $('#v4Share3D'); if (s3) s3.onclick = () => { window.__v4Share3D = true; shareLink(); };
}
function dl(name, content, mime){ const blob = content instanceof Blob ? content : new Blob([content], { type: mime || 'text/plain' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); }
function exportCsvXY(){
  const P = G.S.pts; const local = isLocal() && !placed;
  let s = '\ufeffGóc,X_Bac_m,Y_Dong_m,Vi_do,Kinh_do,He_toa_do\n';
  P.forEach((p, i) => { const w = G.toWGS(p); s += [i + 1, p.x.toFixed(3), p.y.toFixed(3), local ? '' : w[1].toFixed(7), local ? '' : w[0].toFixed(7), local ? 'toa do tam' : 'VN2000 KT ' + G.S.cm].join(',') + '\n'; });
  dl('Gnha_toa_do_thua.csv', s, 'text/csv'); doneExport = true; renderJourney();
}
function shareLink(){ const b = $('#sdpShare'); if (b) { b.click(); window.__v4Share3D = false; return; } navigator.clipboard && navigator.clipboard.writeText(location.href); G.toast('Đã chép link'); }
function doExport(k){
  doneExport = true;
  if (k === 'dxf') $('#exDxf').click();
  else if (k === 'geo') $('#exGeo').click();
  else if (k === 'kml') $('#exKml').click();
  else if (k === 'csv') exportCsvXY();
  else if (k === 'share') shareLink();
  else if (k === 'pdf') printResult();
  else if (k === 'help') showExportHelp();
  renderJourney();
}
function printResult(){
  const w = window.open('', '_blank');
  if (!w) { G.toast('Trình duyệt chặn cửa sổ in. Hãy cho phép cửa sổ bật lên.'); return; }
  const clone = result.cloneNode(true);
  clone.querySelectorAll('button,input').forEach(x => x.remove());
  w.document.write('<html><head><meta charset="utf-8"><title>Kết quả thửa – Gnhà Sổ đỏ Pro</title><style>body{font-family:Arial,sans-serif;font-size:14px;padding:20px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:4px}.kv{display:grid;grid-template-columns:220px 1fr}.big{font-weight:700;font-size:18px;margin:8px 0}h3{color:#0f2a4a}</style></head><body><h2>Gnhà Sổ đỏ Pro – ' + (role === 'nganhang' ? 'Phiếu kiểm tra thẩm định' : 'Kết quả thửa') + '</h2>' + clone.innerHTML + '<p>Ngày lập: ' + new Date().toLocaleDateString('vi-VN') + '</p></body></html>');
  w.document.close(); setTimeout(() => w.print(), 400);
}
function showExportHelp(){
  const t = [
    ['DXF', 'Mở bằng AutoCAD hoặc ArcGIS: vào Menu File → Open, chọn file .dxf. Tọa độ VN2000.'],
    ['KML', 'Mở bằng Google Earth: vào earth.google.com, chọn Projects → Open → Import file KML.'],
    ['GeoJSON', 'Mở bằng QGIS: Layer → Add Layer → Add Vector Layer, chọn file. Hoặc kéo file vào geojson.io.'],
    ['CSV tọa độ', 'Mở bằng Excel: nhấp đúp vào file, hoặc Data → From Text/CSV.'],
    ['PDF', 'Mở để in hoặc gửi khách qua Zalo, email.'],
    ['JSON giỏ thửa', 'Trên trang công cụ, bấm «Nhập giỏ thửa JSON» rồi chọn file để mở lại các thửa.']
  ];
  $('#v4PopTitle').textContent = 'Cách mở file xuất';
  $('#v4PopText').innerHTML = t.map(x => '<div style="margin:6px 0"><b>' + x[0] + ':</b> ' + x[1] + '</div>').join('');
  $('#v4PopAnim').innerHTML = '';
  popKind = null; pop.classList.add('on');
}

/* ================= 3D đăng tin ================= */
let photos = [];
const m3 = document.createElement('div'); m3.id = 'v4_3d';
m3.innerHTML = '<div class="box"><div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0;color:#0f2a4a">Đăng tin 3D 360° – Gnhà</h3><button type="button" class="btn" id="v4_3dClose">✕ Đóng</button></div><canvas id="v4_3dCv"></canvas><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;align-items:center"><label class="btn">📷 Thêm ảnh thật<input type="file" id="v4_3dFiles" accept="image/*" multiple hidden></label><button type="button" class="btn" id="v4_3dSpin">Tạm dừng / Xoay</button><button type="button" class="btn" id="v4_3dRec">🎥 Quay video 360°</button><button type="button" class="btn pri" id="v4_3dShare">Chia sẻ link / Gửi Zalo khách</button><span id="v4_3dInfo" class="hint"></span></div><div id="v4_3dList" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"></div></div>';
document.body.appendChild(m3);
$('#v4_3dClose').onclick = () => { m3.classList.remove('on'); stop3(); };
let R3 = null;
function stop3(){ if (R3) { cancelAnimationFrame(R3.raf); R3.renderer.dispose(); R3 = null; } }
function lon2t(lon, z){ return (lon + 180) / 360 * Math.pow(2, z); }
function lat2t(lat, z){ const r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * Math.pow(2, z); }
async function groundTexture(c, spanM){
  const z = spanM > 1500 ? 15 : (spanM > 700 ? 16 : (spanM > 350 ? 17 : 18));
  const cx = lon2t(c.lng, z), cy = lat2t(c.lat, z);
  const N = 4, x0 = Math.floor(cx) - N / 2, y0 = Math.floor(cy) - N / 2;
  const cv = document.createElement('canvas'); cv.width = 256 * N; cv.height = 256 * N; const ctx = cv.getContext('2d');
  ctx.fillStyle = '#6f9a5a'; ctx.fillRect(0, 0, cv.width, cv.height);
  const jobs = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    jobs.push(new Promise(res => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { ctx.drawImage(im, i * 256, j * 256); res(); }; im.onerror = () => res(); im.src = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/' + z + '/' + (y0 + j) + '/' + (x0 + i); }));
  }
  await Promise.all(jobs);
  const mpp = 156543.03392 * Math.cos(c.lat * Math.PI / 180) / Math.pow(2, z);
  const tex = new THREE.CanvasTexture(cv);
  return { tex, mpp, x0, y0, z, cx, cy };
}
async function open3D(){
  if (!parcelOnMap()) { G.toast('Chưa có thửa'); return; }
  if (isLocal() && !placed) { showPop('vitri'); return; }
  done3D = true;
  m3.classList.add('on');
  stop3();
  const cv = $('#v4_3dCv'); const W = cv.clientWidth || 800, H = cv.clientHeight || 500;
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(W, H, false);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x9fc5e8);
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 20000);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x445533, 1.0));
  const P = G.S.pts.filter(p => isFinite(p.x) && isFinite(p.y));
  const ll = P.map(p => G.toWGS(p));
  const c = parcelCenter();
  const kx = 111320 * Math.cos(c.lat * Math.PI / 180), ky = 110540;
  const loc = w => [(w[0] - c.lng) * kx, -(w[1] - c.lat) * ky];
  const span = Math.max(...ll.map(w => Math.hypot(...loc(w))), 10);
  const base = G.demAt(c.lng, c.lat) || 0;
  const hAt = (lng, lat) => { const d = G.demAt(lng, lat); return d == null ? 0 : (d - base); };
  // địa hình + ảnh vệ tinh
  const g = await groundTexture(c, span * 8);
  const size = 256 * 4 * g.mpp;
  const seg = 48;
  const geo = new THREE.PlaneGeometry(size, size, seg, seg);
  const pos = geo.attributes.position;
  // plane centered on tile mosaic center
  const n = Math.pow(2, g.z);
  const mx = (g.x0 + 2) / n * 360 - 180; const myr = Math.PI - 2 * Math.PI * (g.y0 + 2) / n; const my = 180 / Math.PI * Math.atan(0.5 * (Math.exp(myr) - Math.exp(-myr)));
  const offx = (mx - c.lng) * kx, offz = -(my - c.lat) * ky;
  for (let i = 0; i < pos.count; i++) {
    const X = pos.getX(i) + offx, Y = pos.getY(i);
    const lng = c.lng + X / kx, lat = c.lat + Y / ky;
    pos.setZ(i, hAt(lng, lat));
  }
  geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: g.tex }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(offx, -0.3, offz); scene.add(ground);
  // quy hoạch
  for (const k of Object.keys(qhDrawn)) {
    qhDrawn[k].forEach(l => {
      const z = l._z; const col = qhColor(z);
      z.rings.forEach(r => {
        if (r.length < 3) return;
        const cc = L.latLngBounds(r).getCenter(); if (cc.distanceTo(c) > size / 2) return;
        const sh = new THREE.Shape(r.map(([lat, lng]) => { const [x, zz] = loc([lng, lat]); return new THREE.Vector2(x, -zz); }));
        const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshLambertMaterial({ color: new THREE.Color(col), transparent: true, opacity: 0.45, side: THREE.DoubleSide }));
        m.rotation.x = -Math.PI / 2; m.position.y = hAt(cc.lng, cc.lat) + 0.15; scene.add(m);
      });
    });
  }
  // thửa
  const shape = new THREE.Shape(ll.map(w => { const [x, zz] = loc(w); return new THREE.Vector2(x, -zz); }));
  const pm = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshLambertMaterial({ color: 0xd4a017, transparent: true, opacity: 0.75, side: THREE.DoubleSide }));
  pm.rotation.x = -Math.PI / 2; pm.position.y = 0.5; scene.add(pm);
  const pts3 = ll.map(w => { const [x, zz] = loc(w); return new THREE.Vector3(x, 0.8, zz); }); pts3.push(pts3[0]);
  scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts3), new THREE.LineBasicMaterial({ color: 0xc0392b })));
  // ảnh thật
  const imgs = photos.slice(0, 6);
  await Promise.all(imgs.map((f, i) => new Promise(res => {
    const url = typeof f === 'string' ? f : URL.createObjectURL(f);
    new THREE.TextureLoader().load(url, t => {
      const asp = t.image.width / t.image.height; const h = Math.max(6, span * 0.35);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(h * asp, h), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }));
      const a = -Math.PI / 2 + (i - (imgs.length - 1) / 2) * 0.5;
      m.position.set(Math.cos(a) * span * 1.3, h / 2 + 1, Math.sin(a) * span * 1.3);
      m.lookAt(0, h / 2 + 1, 0);
      scene.add(m); res();
    }, undefined, () => res());
  })));
  $('#v4_3dInfo').textContent = imgs.length ? imgs.length + ' ảnh thật đã gắn vào mô hình.' : 'Chưa có ảnh thật. Bấm «Thêm ảnh thật» để gắn ảnh.';
  R3 = { renderer, scene, camera, span, angle: 0.6, spin: true, raf: 0 };
  const loop = () => { if (!R3) return; if (R3.spin) R3.angle += 0.005; const d = span * 3.2 + 20; camera.position.set(Math.cos(R3.angle) * d, d * 0.75, Math.sin(R3.angle) * d); camera.lookAt(0, 0, 0); renderer.render(scene, camera); R3.raf = requestAnimationFrame(loop); };
  loop();
  renderJourney();
}
$('#v4_3dSpin').onclick = () => { if (R3) R3.spin = !R3.spin; };
$('#v4_3dFiles').onchange = e => { photos = photos.concat(Array.from(e.target.files)); open3D(); };
$('#v4_3dRec').onclick = () => {
  const cv = $('#v4_3dCv'); const info = $('#v4_3dInfo');
  if (!R3) return;
  if (!cv.captureStream || !window.MediaRecorder) { info.textContent = 'Trình duyệt này không hỗ trợ ghi video.'; return; }
  const mime = ['video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(m => { try { return MediaRecorder.isTypeSupported(m); } catch(e){ return false; } }) || '';
  const stream = cv.captureStream(30); const rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 4000000 } : undefined);
  const chunks = []; rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
  const start = R3.angle; const dur = 8000; const t0 = performance.now(); const btn = $('#v4_3dRec'); btn.disabled = true;
  rec.onstop = () => {
    const type = (mime || 'video/webm').split(';')[0];
    const blob = new Blob(chunks, { type });
    const name = 'Gnha_3D_360_' + String(G.S.name || 'thua').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^A-Za-z0-9]+/g, '_').slice(0, 30) + (type === 'video/mp4' ? '.mp4' : '.webm');
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    btn.disabled = false; info.textContent = 'Đã quay xong video 360° (' + Math.round(blob.size / 1024) + ' KB). File đã tải về.';
    if (R3) R3.spin = true;
  };
  rec.start(200);
  const step = now => { const k = Math.min(1, (now - t0) / dur); if (R3) { R3.spin = false; R3.angle = start + k * Math.PI * 2; } info.textContent = 'Đang quay video… ' + Math.round(k * 100) + '%'; if (k < 1) requestAnimationFrame(step); else rec.stop(); };
  requestAnimationFrame(step);
};
$('#v4_3dShare').onclick = () => { window.__v4Share3D = true; shareLink(); };

/* ================= Bố cục ================= */
function layout(){
  const main = document.querySelector('#app > main');
  if (main && !$('#sdpSplit') && window.innerWidth > 900) {
    const sp = document.createElement('div'); sp.id = 'sdpSplit';
    const mw = $('#mapwrap'); main.insertBefore(sp, mw);
    let drag = false;
    sp.addEventListener('mousedown', () => { drag = true; document.body.style.userSelect = 'none'; });
    window.addEventListener('mousemove', e => { if (!drag) return; const r = main.getBoundingClientRect(); const w = Math.max(280, Math.min(r.width - 320, e.clientX - r.left)); $('#left').style.width = w + 'px'; map.invalidateSize(); });
    window.addEventListener('mouseup', () => { drag = false; document.body.style.userSelect = ''; });
  }
  // ẩn nút xuất trước khi có kết quả
  const ex = document.querySelector('.exports'); if (ex) ex.classList.add('v4hidden');
  const er = $('#sdpExportRow'); if (er) er.classList.add('v4hidden');
  setTimeout(() => map.invalidateSize(), 200);
}

function applyRole(){
  const r = ROLES[role];
  chip.innerHTML = r ? (r.ic + ' ' + r.ten + ' · <u>Đổi</u>') : 'Chọn đối tượng';
  renderResult(); renderJourney();
}

/* ================= Khởi động ================= */
initBase();
layout();
loadTinh('moi');
applyRole();
// đến từ trang chủ: cuộn tới ô tải sổ
if (location.hash === '#tai-so' || q.get('bat-dau')) {
  window.__v4HoldScroll = true;
  setTimeout(() => {
    if (role) return; // màn hình «đang có gì trong tay» vẫn hiện
    return;
    const tb = document.querySelector('.tabs button[data-t="ocr"]'); if (tb) tb.click();
    const d = $('#drop'); if (d) { const y = d.getBoundingClientRect().top + window.scrollY - 80; window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); d.classList.add('sdpBlink'); }
    [1800, 3000, 4500].forEach(ms => setTimeout(() => { const d2 = $('#drop'); if (d2 && d2.offsetParent) { const y2 = d2.getBoundingClientRect().top + window.scrollY - 80; window.scrollTo({ top: Math.max(0, y2) }); } }, ms));
    setTimeout(() => { window.__v4HoldScroll = false; }, 6000);
  }, 900);
}
setInterval(() => { renderJourney(); updatePins(); }, 1200);
let lastSig = '';
setInterval(() => {
  const sig = JSON.stringify([G.S.pts, G.S.name, placed]);
  if (sig !== lastSig) { lastSig = sig; if (parcelOnMap() && !isLocal()) seenResult = true; renderResult(); }
}, 1000);
map.on('moveend zoomend', updatePins);

/* ================= Giữ khung nhìn tại thửa sau khi dựng ================= */
POP.kinhtuyen = ['Kinh tuyến trục chưa khớp với tọa độ', 'Thửa đang nằm ngoài Việt Nam với kinh tuyến trục đang chọn. Anh/chị chọn đúng tỉnh ở ô «Kinh tuyến trục», rồi bấm lại «Phóng tới thửa».', 'ktt'];
function inVietnam(w){ return w && isFinite(w[0]) && isFinite(w[1]) && w[0] > 101.5 && w[0] < 110.5 && w[1] > 7.8 && w[1] < 23.6; }
function parcelCenterWGS(){
  const P = G.S.pts.filter(p => isFinite(p.x) && isFinite(p.y));
  if (P.length < 1) return null;
  return { x: P.reduce((a,p)=>a+p.x,0)/P.length, y: P.reduce((a,p)=>a+p.y,0)/P.length, n: P.length };
}
function checkMeridian(){
  const c = parcelCenterWGS();
  if (!c || c.n < 3 || isLocal()) return true;
  const w = G.toWGS(c);
  if (inVietnam(w)) return true;
  const sel = $('#ktt');
  const opts = sel ? [...sel.options] : [];
  let best = null;
  const k = (G.S.zone === 6) ? 0.9996 : 0.9999;
  opts.forEach(o => {
    const m = o.text.match(/(\d{2,3})°(\d{2})/);
    if (!m || best) return;
    const cm = +m[1] + (+m[2]) / 60;
    let ww = null;
    try { ww = proj4('+proj=tmerc +lat_0=0 +lon_0=' + cm + ' +k=' + k + ' +x_0=500000 +y_0=0 +ellps=WGS84 +towgs84=-191.90441429,-39.30318279,-111.45032835,-0.00928836,0.01975479,-0.00427372,0.252906278 +units=m +no_defs', 'WGS84', [c.y, c.x]); } catch(e){ return; }
    if (inVietnam(ww)) best = { o: o, ww: ww };
  });
  if (best) {
    sel.value = best.o.value; sel.dispatchEvent(new Event('change'));
    G.toast('Đã tự chọn kinh tuyến trục ' + best.o.text + ' cho đúng vị trí thửa.');
    return true;
  }
  showPop('kinhtuyen');
  return false;
}
let holdView = null, holdUntil = 0, userMoved = false;
['mousedown','touchstart','wheel','dblclick'].forEach(ev => map.getContainer().addEventListener(ev, () => { userMoved = true; holdView = null; }, { passive: true }));
function lockParcelView(){
  holdView = { c: map.getCenter(), z: map.getZoom() };
  holdUntil = Date.now() + 2500;
  userMoved = false;
}
map.on('moveend', () => {
  if (!holdView || Date.now() > holdUntil || userMoved) return;
  const c = map.getCenter();
  if (c.distanceTo(holdView.c) > 50 || Math.abs(map.getZoom() - holdView.z) > 0.5) {
    map.setView(holdView.c, holdView.z, { animate: false });
  }
});
function revealMap(){
  const mw = $('#mapwrap'); if (!mw) return;
  const r = mw.getBoundingClientRect();
  if (r.top > window.innerHeight * 0.55 || r.bottom < 80) {
    window.scrollTo({ top: Math.max(0, r.top + window.scrollY - 70), behavior: 'smooth' });
  }
}
function fitParcelNow(){
  const P = G.S.pts.filter(p => isFinite(p.x) && isFinite(p.y));
  if (P.length < 1) return;
  const ll = P.map(p => { const w = G.toWGS(p); return [w[1], w[0]]; });
  map.fitBounds(L.latLngBounds(ll).pad(0.8), { maxZoom: 19, animate: true });
}
(function wrapZoom(){
  const btn = $('#btnZoomThua');
  if (btn) btn.addEventListener('click', () => {
    setTimeout(() => {
      checkMeridian();
      fitParcelNow();
      setTimeout(() => { lockParcelView(); revealMap(); updatePins(); }, 750);
    }, 40);
  }, true);
  const origRefresh = G.refresh;
  G.refresh = function(fit){
    const r = origRefresh.apply(this, arguments);
    if (fit) setTimeout(() => { checkMeridian(); lockParcelView(); updatePins(); }, 900);
    return r;
  };
})();

async function findThua(to, thua, xa){
  const found = [];
  for (const k of ['hoi_cu', 'long_dien']) {
    const d = await loadSampleData(k);
    d.parcels.forEach(p => { if (p.thua === thua && (to == null || isNaN(to) || p.to === to) && (!xa || norm(d.ten).includes(norm(xa)))) found.push({ k, p, ten: d.ten }); });
  }
  return found;
}
window.GNHA_V4 = { get role(){ return role; }, setRole, findThua, open3D, showPop, renderResult, openPlace, currentStep };
})();
