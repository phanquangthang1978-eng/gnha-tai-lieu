
/* Gnhà Sổ đỏ Pro — giao diện đọc sổ scan không cần khóa API */
(function(){
'use strict';
const $ = s => document.querySelector(s);
const R = window.GNHA_SODO_RUN;
const G = window.GNHA_PRO;
const S = G.S;
const toast = (m) => G.toast(m);
const parseCoords = (t) => G.parseCoords(t);
const refresh = (f) => G.refresh(f);
const showMobile = (m) => G.showMobile(m);
const loadSample = (m) => G.loadSample(m);
const $$ = s => Array.from(document.querySelectorAll(s));
const st = { files: [], res: null, clicks: [], sketch: null, busy: false };

function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function num(v, d){ if (v == null || !isFinite(v)) return '—'; return v.toLocaleString('vi-VN', { minimumFractionDigits: d == null ? 1 : d, maximumFractionDigits: d == null ? 1 : d }); }
function parseNum(s){ s = String(s || '').trim().replace(/\s/g, ''); if (!s) return null; if (/,\d{1,2}$/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); else s = s.replace(',', '.'); const v = parseFloat(s); return isFinite(v) ? v : null; }

const css = document.createElement('style');
css.textContent = [
'#sdpProg{display:none;margin-top:6px}#sdpProg.on{display:block}',
'#sdpBar{height:10px;background:#dde4ec;border-radius:6px;overflow:hidden}#sdpBar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#1e8e4e,#d4a017);transition:width .25s}',
'#sdpMsg{font-size:12px;color:#334;margin-top:3px}',
'#sdpFiles{font-size:12px;color:#334;margin-top:4px}',
'#sdpPanel{display:none;position:fixed;inset:0;background:rgba(10,20,35,.55);z-index:5000;align-items:flex-start;justify-content:center;overflow:auto;padding:14px 14px 70px}',
'#sdpPanel.on{display:flex}',
'#sdpBox{background:#fff;border-radius:10px;max-width:1180px;width:100%;padding:12px 14px;box-shadow:0 10px 40px rgba(0,0,0,.35)}',
'#sdpBox h2{margin:0;font-size:16px;color:#0f2a4a}',
'.sdpHead{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}',
'.sdpGrid{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(280px,1fr);gap:12px;margin-top:8px}',
'@media (max-width:820px){.sdpGrid{grid-template-columns:1fr}#sdpPanel{padding:4px}}',
'#sdpSketchWrap{position:relative;border:1px solid #ccd5df;border-radius:6px;background:#fafafa;overflow:auto;max-height:72vh}',
'#sdpSketch{display:block;width:100%;height:auto;cursor:crosshair;touch-action:manipulation}',
'#sdpEdges{width:100%;border-collapse:collapse;font-size:12.5px}#sdpEdges td,#sdpEdges th{border:1px solid #dde4ec;padding:2px 4px;text-align:center}',
'#sdpEdges input{width:70px;text-align:right;padding:2px 4px;border:1px solid #ccd5df;border-radius:4px}',
'#sdpEdgeWrap{max-height:38vh;overflow:auto}',
'.sdpInfo{background:#f3f6fa;border-radius:6px;padding:6px 8px;font-size:12.5px;margin-top:6px}',
'.sdpRes{border-radius:6px;padding:7px 9px;margin-top:6px;font-size:13px;display:none}.sdpRes.on{display:block}',
'.sdpRes.ok{background:#e6f5ec;border:1px solid #9fd4b3}.sdpRes.warn{background:#fff4e0;border:1px solid #f0c36d}.sdpRes.bad{background:#fdecea;border:1px solid #f0a9a0}',
'.sdpRow{display:flex;gap:5px;flex-wrap:wrap;margin-top:6px;align-items:center}',
'#sdpPreview{max-width:100%;border:1px solid #ccd5df;border-radius:6px;margin-top:6px;display:none}',
'#sdpPages{display:flex;gap:4px;flex-wrap:wrap;margin-top:4px}'
].join('\n');
document.head.appendChild(css);

const tab = document.querySelector('.tabc[data-t="ocr"]');
tab.innerHTML = [
'<div class="drop" id="drop">Kéo thả file PDF hoặc ảnh Sổ đỏ vào đây (chọn được nhiều file) hoặc <button class="btn sm" id="btnChonAnh">Chọn file PDF / ảnh</button>',
'<input type="file" id="fileAnh" accept="application/pdf,image/*,.pdf" multiple hidden><div id="sdpFiles"></div><div id="ocrPrev"></div></div>',
'<div class="row" style="margin-top:5px"><button class="btn pri" id="btnOCR">Đọc Sổ đỏ (không cần khóa)</button><button class="btn" id="btnSdpMo" style="display:none">Mở lại kết quả đọc sổ</button></div>',
'<div id="sdpProg"><div id="sdpBar"><i></i></div><div id="sdpMsg"></div></div>',
'<div class="hint" id="ocrInfo">Đọc ngay trên máy bằng trình duyệt, không cần khóa API. Sổ có bảng tọa độ VN2000: tự vẽ thửa. Sổ chỉ có sơ đồ và bảng chiều dài cạnh: hiện bảng cạnh để sửa và sơ đồ để bấm các góc thửa.</div>',
'<details style="margin-top:4px"><summary class="hint" style="cursor:pointer">Tùy chọn: đọc bằng Gemini (cần khóa API)</summary><div class="row" style="margin-top:4px"><input type="password" id="gemKey" placeholder="Khóa API Gemini (tùy chọn)" style="flex:1"><button class="btn" id="btnLuuKey">Lưu khóa</button><button class="btn" id="btnGem">Đọc bằng Gemini</button></div></details>',
'<div class="row"><span class="hint" style="margin:0">Nạp nhanh sổ đỏ mẫu:</span>',
'<button class="btn gold sm" data-mau="baclieu">Mẫu 1: Bạc Liêu</button>',
'<button class="btn gold sm" data-mau="hcm">Mẫu 2: TP.HCM</button>',
'<button class="btn gold sm" data-mau="dalat">Mẫu 3: Đà Lạt</button></div>'
].join('');

const panel = document.createElement('div');
panel.id = 'sdpPanel';
panel.innerHTML = [
'<div id="sdpBox"><div class="sdpHead"><h2>Kết quả đọc Sổ đỏ</h2><button class="btn sm" id="sdpClose">Đóng ✕</button></div>',
'<div class="sdpInfo" id="sdpInfo"></div>',
'<div class="sdpGrid"><div><div class="hint" id="sdpSketchHint" style="margin:4px 0">Bấm lần lượt vào <b>các góc thửa</b> trên sơ đồ theo một chiều (thuận hoặc ngược kim đồng hồ). Mỗi cạnh nối 2 góc liên tiếp.</div>',
'<div id="sdpPages"></div><div id="sdpSketchWrap"><canvas id="sdpSketch"></canvas></div>',
'<div class="sdpRow"><button class="btn sm" id="sdpUndo">↶ Hoàn tác góc</button><button class="btn sm" id="sdpClear">Xóa các góc</button><span class="hint" id="sdpClickN" style="margin:0">Đã bấm 0 góc</span></div></div>',
'<div><b>Bảng chiều dài cạnh (m)</b> <span class="hint">sửa được nếu đọc sai</span><div id="sdpEdgeWrap"><table id="sdpEdges"><thead><tr><th>Cạnh</th><th>Chiều dài (m)</th><th title="Bỏ tick cạnh không thuộc thửa đang bấm">Dùng</th><th></th></tr></thead><tbody></tbody></table></div>',
'<div class="sdpRow"><button class="btn sm" id="sdpAddEdge">+ Thêm cạnh</button></div>',
'<div class="sdpRow"><label>Diện tích ghi trên sổ (m²): <input type="text" id="sdpAreaSo" style="width:100px;padding:2px 4px"></label></div>',
'<div class="sdpRow"><button class="btn pri" id="sdpCalc">Tính hình thửa &amp; diện tích</button></div>',
'<div class="sdpRes" id="sdpRes"></div><canvas id="sdpPreview" width="320" height="240"></canvas>',
'<div class="sdpRow"><button class="btn pri" id="sdpToMap" style="display:none">Đưa hình lên bản đồ (tọa độ cục bộ)</button></div>',
'<div class="hint" id="sdpMapHint" style="display:none">Hình được đặt tạm theo tọa độ cục bộ, đúng hình dạng và kích thước nhưng chưa đúng vị trí thật. Dùng chế độ «Dời thửa» để kéo về đúng vị trí trên bản đồ.</div>',
'</div></div>',
'<div class="sdpRow" id="sdpNoneRow" style="display:none"><button class="btn pri" id="sdpManual">Nhập / dán tọa độ bằng tay</button></div>',
'</div>'].join('');
document.body.appendChild(panel);

function progress(p, msg){
  $('#sdpProg').classList.add('on');
  $('#sdpBar i').style.width = Math.max(0, Math.min(100, p)) + '%';
  $('#sdpMsg').textContent = Math.round(p) + '% · ' + (msg || '');
}

function setFiles(list){
  const fs = Array.from(list || []).filter(f => f && (f.type === 'application/pdf' || /\.pdf$/i.test(f.name || '') || (f.type || '').startsWith('image/') || /\.(heic|heif|jpe?g|png|webp)$/i.test(f.name || '')));
  if (!fs.length) { $('#ocrInfo').textContent = 'Chỉ nhận file PDF hoặc ảnh (JPG, PNG…).'; return; }
  st.files = fs;
  $('#sdpFiles').textContent = 'Đã chọn ' + fs.length + ' file: ' + fs.map(f => f.name).join(', ');
  const img = fs.find(f => (f.type || '').startsWith('image/'));
  $('#ocrPrev').innerHTML = img ? '<img src="' + URL.createObjectURL(img) + '" style="max-width:100%;max-height:160px;margin-top:6px;border-radius:4px">' : '';
}
$('#btnChonAnh').onclick = () => $('#fileAnh').click();
$('#fileAnh').onchange = e => setFiles(e.target.files);
['dragover','dragenter'].forEach(ev => $('#drop').addEventListener(ev, e => { e.preventDefault(); $('#drop').classList.add('over'); }));
['dragleave','drop'].forEach(ev => $('#drop').addEventListener(ev, e => { e.preventDefault(); $('#drop').classList.remove('over'); }));
$('#drop').addEventListener('drop', e => { if (e.dataTransfer && e.dataTransfer.files) setFiles(e.dataTransfer.files); });
try { const k = localStorage.getItem('gnha_sodo_pro_gemini'); if (k) $('#gemKey').value = k; } catch(e){}
$('#btnLuuKey').onclick = () => { try { localStorage.setItem('gnha_sodo_pro_gemini', $('#gemKey').value.trim()); toast('Đã lưu khóa API trên trình duyệt này'); } catch(e){} };

function fileToB64(f){ return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(f); }); }
$('#btnGem').onclick = async () => {
  const key = $('#gemKey').value.trim();
  const f = st.files.find(x => (x.type || '').startsWith('image/'));
  if (!f) { toast('Hãy chọn ảnh Sổ đỏ trước (Gemini chỉ nhận ảnh)'); return; }
  if (!key) { $('#ocrInfo').textContent = 'Chưa có khóa Gemini. Bấm «Đọc Sổ đỏ (không cần khóa)» để đọc ngay trên máy.'; return; }
  $('#ocrInfo').textContent = 'Đang gửi ảnh tới Gemini…';
  try {
    const b64 = await fileToB64(f);
    const body = { contents: [{ parts: [ { text: 'Đọc bảng liệt kê tọa độ góc ranh trên ảnh giấy chứng nhận/sổ đỏ này. Trả về CHỈ các dòng dạng: số_thứ_tự X Y (X là tọa độ Bắc ~7 chữ số, Y là tọa độ Đông ~6 chữ số), mỗi điểm một dòng, không giải thích.' }, { inline_data: { mime_type: f.type || 'image/jpeg', data: b64 } } ] }] };
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' + encodeURIComponent(key), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json();
    if (!r.ok) throw new Error((j.error && j.error.message) || ('HTTP ' + r.status));
    const txt = (((j.candidates || [])[0] || {}).content || {}).parts.map(p => p.text || '').join('\n');
    const pts = parseCoords(txt);
    if (!pts.length) { $('#ocrInfo').textContent = 'Không đọc được tọa độ từ ảnh. Kết quả thô: ' + txt.slice(0, 200); return; }
    S.coordSrc = 'so'; S.pts = pts; S.origin = pts.map(p => ({...p})); S.movedN = S.movedE = 0; S.name = 'Thửa từ ảnh Sổ đỏ'; refresh(true);
    $('#ocrInfo').textContent = 'Đã đọc ' + pts.length + ' mốc từ ảnh. Hãy đối chiếu lại với sổ trước khi dùng.';
  } catch (err) { $('#ocrInfo').textContent = 'Lỗi Gemini: ' + err.message; }
};
$$('[data-mau]').forEach(b => b.onclick = () => loadSample(b.dataset.mau));

function openManual(msg){
  const b = document.querySelector('.tabs button[data-t="dan"]'); if (b) b.click();
  $('#danInfo').textContent = msg || '';
  setTimeout(() => $('#pasteBox').focus(), 50);
}

async function runLocal(){
  if (st.busy) return;
  if (!st.files.length) { toast('Hãy chọn hoặc kéo thả file PDF / ảnh Sổ đỏ trước'); return; }
  st.busy = true;
  $('#btnOCR').disabled = true;
  progress(1, 'Đang tải bộ đọc chữ…');
  try {
    const res = await R.processFiles(st.files, { progress });
    st.res = res;
    window.GNHA_SDP_LAST = res;
    handleResult(res);
  } catch (e) {
    progress(100, 'Lỗi khi đọc: ' + e.message);
    $('#ocrInfo').textContent = 'Lỗi khi đọc file: ' + e.message + '. Anh/chị có thể dán tọa độ bằng tay.';
    openManual('Không đọc tự động được. Hãy dán hoặc nhập tọa độ bằng tay.');
  } finally {
    st.busy = false;
    $('#btnOCR').disabled = false;
  }
}
$('#btnOCR').onclick = runLocal;
$('#btnSdpMo').onclick = () => { if (st.res) panel.classList.add('on'); };

function infoHtml(info){
  const parts = [];
  parts.push('Thửa số: <b>' + esc(info.thua || '?') + '</b>');
  parts.push('Tờ bản đồ số: <b>' + esc(info.to || '?') + '</b>');
  parts.push('Diện tích trên sổ: <b>' + (info.dientich != null ? num(info.dientich) + ' m²' : '?') + '</b>' + (info.dientichNote ? ' <span style="color:#b26a00">(không thấy dấu thập phân, hãy kiểm lại)</span>' : ''));
  return parts.join(' · ');
}

function handleResult(res){
  $('#btnSdpMo').style.display = '';
  if (res.mode === 'toado') {
    const pts = res.pts;
    S.coordSrc = 'so'; S.pts = pts; S.origin = pts.map(p => ({...p})); S.movedN = S.movedE = 0; S.name = 'Thửa từ Sổ đỏ' + (res.info && res.info.thua ? ' ' + res.info.thua : ''); refresh(true);
    $('#ocrInfo').textContent = 'Đã đọc bảng tọa độ VN2000: ' + pts.length + ' mốc. Hãy đối chiếu lại với sổ trước khi dùng.';
    if (window.innerWidth <= 900) showMobile('map');
    return;
  }
  showPanel(res);
}

function showPanel(res){
  panel.classList.add('on');
  st.clicks = []; st.shape = null;
  const info = res.info || {};
  let head = infoHtml(info);
  if (res.mode === 'canh') {
    head = '<b>Sổ không có bảng tọa độ VN2000.</b> Đã đọc bảng chiều dài cạnh (' + res.lengths.length + ' cạnh). ' + head +
      '<br>Cách làm: kiểm tra bảng cạnh bên phải → bấm lần lượt các góc thửa trên sơ đồ → bấm «Tính hình thửa &amp; diện tích».';
    $('#ocrInfo').textContent = 'Đã đọc bảng chiều dài cạnh (' + res.lengths.length + ' cạnh). Bấm các góc thửa trên sơ đồ để dựng hình.';
  } else {
    head = '<b style="color:#c0392b">' + esc(res.reason || 'Không đọc được dữ liệu từ file.') + '</b> ' + head +
      '<br>Anh/chị vẫn có thể tự nhập chiều dài cạnh vào bảng bên phải và bấm các góc trên ảnh, hoặc nhập tọa độ bằng tay.';
    $('#ocrInfo').textContent = (res.reason || 'Không đọc được dữ liệu.') + ' Đã mở bảng nhập tay.';
  }
  $('#sdpInfo').innerHTML = head;
  $('#sdpNoneRow').style.display = res.mode === 'canh' ? 'none' : '';
  renderEdges(res.lengths || []);
  $('#sdpAreaSo').value = info.dientich != null ? String(info.dientich).replace('.', ',') : '';
  $('#sdpRes').className = 'sdpRes';
  $('#sdpPreview').style.display = 'none';
  $('#sdpToMap').style.display = 'none';
  $('#sdpMapHint').style.display = 'none';
  // chọn trang hiển thị
  const pcs = res.pageCanvases || [];
  const pg = $('#sdpPages'); pg.innerHTML = '';
  if (pcs.length > 1) pcs.forEach((c, i) => {
    const b = document.createElement('button'); b.className = 'btn sm' + (i === res.sketchPage ? ' pri' : ''); b.textContent = 'Trang ' + (i + 1);
    b.onclick = () => { st.sketch = c; st.clicks = []; drawSketch(); Array.from(pg.children).forEach(x => x.classList.remove('pri')); b.classList.add('pri'); };
    pg.appendChild(b);
  });
  st.sketch = res.sketch || pcs[res.sketchPage || 0] || null;
  drawSketch();
}
$('#sdpClose').onclick = () => panel.classList.remove('on');
$('#sdpManual').onclick = () => { panel.classList.remove('on'); openManual('Nhập hoặc dán tọa độ VN2000 rồi bấm «Nhận diện & nạp tọa độ».'); };

function renderEdges(L){
  const tb = $('#sdpEdges tbody');
  tb.innerHTML = L.map((v, i) => edgeRow(i, v)).join('');
  bindEdges();
}
function edgeRow(i, v){
  return '<tr><td>' + (i + 1) + '</td><td><input type="text" class="sdpE" value="' + (v == null ? '' : String(v).replace('.', ',')) + '"></td><td><input type="checkbox" class="sdpUse" checked style="width:22px;height:22px" title="Dùng cạnh này cho thửa đang bấm"></td><td><button class="btn sm sdpDel" title="Xóa cạnh">✕</button></td></tr>';
}
function bindEdges(){
  $$('#sdpEdges .sdpDel').forEach(b => b.onclick = () => { const L = readEdges(true); const i = b.closest('tr').rowIndex - 1; L.splice(i, 1); renderEdges(L); });
}
function readUsed(){
  const all = [], used = [];
  $$('#sdpEdges tbody tr').forEach(tr => {
    const inp = tr.querySelector('.sdpE'); if (!inp) return;
    const v = parseNum(inp.value);
    if (v == null || v <= 0) return;
    all.push(v);
    const cb = tr.querySelector('.sdpUse');
    if (!cb || cb.checked) used.push(v);
  });
  return { all, used, subset: used.length > 0 && used.length < all.length };
}
function readEdges(keepEmpty){
  return $$('#sdpEdges .sdpE').map(i => parseNum(i.value)).filter(v => keepEmpty ? true : (v != null && v > 0));
}
$('#sdpAddEdge').onclick = () => { const L = readEdges(true); L.push(null); renderEdges(L); };

function drawSketch(){
  const cv = $('#sdpSketch');
  if (!st.sketch) { cv.width = 300; cv.height = 120; const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 300, 120); c.fillStyle = '#555'; c.fillText('Không có ảnh sơ đồ', 20, 60); return; }
  cv.width = st.sketch.width; cv.height = st.sketch.height;
  const c = cv.getContext('2d');
  c.drawImage(st.sketch, 0, 0);
  const P = st.clicks;
  const lw = Math.max(2, cv.width / 350);
  if (P.length) {
    c.strokeStyle = '#e02020'; c.lineWidth = lw; c.beginPath();
    P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
    if (P.length >= 3) c.closePath();
    c.stroke();
    if (P.length >= 3) { c.fillStyle = 'rgba(224,32,32,.12)'; c.fill(); }
  }
  P.forEach((p, i) => {
    const r = Math.max(5, cv.width / 110);
    c.fillStyle = '#ffd400'; c.strokeStyle = '#b00000'; c.lineWidth = lw;
    c.beginPath(); c.arc(p[0], p[1], r, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#000'; c.font = 'bold ' + Math.round(r * 1.6) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(String(i + 1), p[0], p[1]);
  });
  $('#sdpClickN').textContent = 'Đã bấm ' + P.length + ' góc';
}

function snapCorner(x, y){
  // Bám vào giao điểm của các đường ranh dài gần chỗ bấm. Chỉ xét điểm có ít nhất 2 hướng là nét dài,
  // nên chữ số, chữ viết trên sơ đồ không bị nhận nhầm là góc. Bán kính tính theo cỡ ảnh, không theo cỡ màn hình.
  const src = st.sketch; if (!src) return [x, y];
  const R0 = Math.max(8, Math.round(src.width / 55));
  const M = 40;
  const x0 = Math.max(0, Math.round(x - R0 - M)), y0 = Math.max(0, Math.round(y - R0 - M));
  const w = Math.min(src.width - x0, 2 * (R0 + M)), h = Math.min(src.height - y0, 2 * (R0 + M));
  if (w <= 4 || h <= 4) return [x, y];
  const d = src.getContext('2d', { willReadFrequently: true }).getImageData(x0, y0, w, h).data;
  const dark = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) dark[i] = (d[i*4] * 0.3 + d[i*4+1] * 0.59 + d[i*4+2] * 0.11) < 150 ? 1 : 0;
  const dirs = [];
  for (let k = 0; k < 16; k++) { const a = k * Math.PI / 16; dirs.push([Math.cos(a), Math.sin(a)]); }
  function runLen(xx, yy, dx, dy){
    let miss = 0, len = 0;
    for (let t = 1; t <= M; t++) {
      const px = Math.round(xx + dx * t), py = Math.round(yy + dy * t);
      if (px < 0 || py < 0 || px >= w || py >= h) break;
      // cho phép nét dày: kiểm tra pixel và 2 pixel bên cạnh vuông góc
      const ok = dark[py * w + px] || (px + 1 < w && dark[py * w + px + 1]) || (px - 1 >= 0 && dark[py * w + px - 1]) || (py + 1 < h && dark[(py + 1) * w + px]) || (py - 1 >= 0 && dark[(py - 1) * w + px]);
      if (ok) { len = t; miss = 0; } else { miss++; if (miss > 9) break; }
    }
    return len;
  }
  const cand = [];
  const cx0 = Math.round(x - x0), cy0 = Math.round(y - y0);
  for (let yy = Math.max(1, cy0 - R0); yy <= Math.min(h - 2, cy0 + R0); yy++) for (let xx = Math.max(1, cx0 - R0); xx <= Math.min(w - 2, cx0 + R0); xx++) {
    const dist = Math.hypot(xx - cx0, yy - cy0);
    if (dist > R0) continue;
    let near = false;
    for (let oy = -2; oy <= 2 && !near; oy++) for (let ox = -2; ox <= 2; ox++) { const px = xx + ox, py = yy + oy; if (px >= 0 && py >= 0 && px < w && py < h && dark[py * w + px]) { near = true; break; } }
    if (!near) continue;
    let longDirs = 0;
    for (const [dx, dy] of dirs) {
      const l1 = runLen(xx, yy, dx, dy), l2 = runLen(xx, yy, -dx, -dy);
      if (Math.max(l1, l2) >= 22) longDirs++;
    }
    if (longDirs >= 2) cand.push({ x: xx, y: yy, dist, longDirs });
  }
  if (!cand.length) return [x, y];
  // gom các điểm gần nhau thành một góc, lấy tâm cụm
  cand.sort((a, b) => a.dist - b.dist);
  const seed = cand[0];
  const cluster = cand.filter(c => Math.hypot(c.x - seed.x, c.y - seed.y) <= 7);
  // nếu có cụm khác gần hơn đáng kể thì đã chọn theo seed; lấy trọng tâm cụm
  let sx = 0, sy = 0;
  cluster.forEach(c => { sx += c.x; sy += c.y; });
  return [Math.round(x0 + sx / cluster.length), Math.round(y0 + sy / cluster.length)];
}

$('#sdpSketch').addEventListener('click', e => {
  if (!st.sketch) return;
  const cv = $('#sdpSketch');
  const r = cv.getBoundingClientRect();
  const x = (e.clientX - r.left) * cv.width / r.width;
  const y = (e.clientY - r.top) * cv.height / r.height;
  // bấm gần góc đầu và đã có ≥3 góc: không thêm (tránh trùng)
  st.clicks.push(snapCorner(x, y));
  drawSketch();
});
$('#sdpUndo').onclick = () => { st.clicks.pop(); drawSketch(); };
$('#sdpClear').onclick = () => { st.clicks = []; drawSketch(); };

function polyAreaPx(P){ let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; }
function edgePx(P){ return P.map((p, i) => { const q = P[(i + 1) % P.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); }); }


function consecSums(L, kmax){
  const n = L.length, out = [];
  for (let i = 0; i < n; i++) {
    let t = 0;
    for (let k = 1; k <= Math.min(kmax, n); k++) { t += L[(i + k - 1) % n]; out.push(t); }
  }
  return out;
}
function scoreScale(E, sums, s){
  let err = 0, W = 0;
  for (const e of E) {
    const m = e * s;
    let rel = Infinity;
    for (const l of sums) rel = Math.min(rel, Math.abs(m - l) / Math.max(l, 0.5));
    err += e * Math.min(rel, 0.3); W += e;
  }
  return W ? err / W : 1;
}
function bestSumScale(E, L, kmax){
  const sums = consecSums(L, kmax || 4);
  let best = null;
  for (const e of E) for (const l of sums) {
    if (e < 3) continue;
    const s = l / e;
    if (!(s > 0.002 && s < 5)) continue;
    const err = scoreScale(E, sums, s);
    if (!best || err < best.err - 1e-9) best = { s, err, method: 'khớp tỷ lệ cạnh bấm với cạnh hoặc tổng cạnh liền nhau trong bảng' };
  }
  return best;
}
function fitScaleSmart(E, L){
  if (E.length >= 3 && E.length === L.length) {
    const f = fitScale(E, L);
    if (f && f.err != null && f.err < 0.25 && f.method.indexOf('thứ tự') >= 0) return f;
  }
  if (E.length !== L.length) {
    const per = E.reduce((a, b) => a + b, 0);
    const sPer = L.reduce((a, b) => a + b, 0) / per;
    // Bảng nhiều cạnh hơn hẳn số góc bấm: bảng gồm cạnh của nhiều thửa, không dùng chu vi cả bảng.
    if (L.length >= 15 && L.length > 3 * E.length) {
      const b = bestSumScale(E, L, 4);
      if (b) return b;
    }
    return { s: sPer, err: null, method: 'theo chu vi (tổng chiều dài cạnh / chu vi hình bấm)' };
  }
  return fitScale(E, L);
}
function fitSubset(E, L){
  // Người dùng đã bỏ tick các cạnh không thuộc thửa: các cạnh còn lại là ranh thửa này.
  if (E.length === L.length) {
    const f = fitScale(E, L);
    if (f && f.err != null && f.err < 0.25) return f;
  }
  const per = E.reduce((a, b) => a + b, 0);
  const sum = L.reduce((a, b) => a + b, 0);
  const sPer = sum / per;
  const b = bestSumScale(E, L, Math.min(L.length, 6));
  if (b && b.err < 0.04 && Math.abs(b.s - sPer) / sPer < 0.08) return { s: b.s, err: b.err, method: 'khớp các cạnh đã tick' };
  return { s: sPer, err: null, method: 'theo chu vi các cạnh đã tick' };
}

function fitScale(E, L){
  const n = E.length;
  if (n >= 3 && n === L.length) {
    let best = null;
    for (const rev of [false, true]) {
      const LL = rev ? L.slice().reverse() : L.slice();
      for (let sh = 0; sh < n; sh++) {
        let num = 0, den = 0;
        for (let i = 0; i < n; i++) { const l = LL[(i + sh) % n]; num += E[i] * l; den += E[i] * E[i]; }
        const s = num / den;
        let err = 0;
        for (let i = 0; i < n; i++) { const l = LL[(i + sh) % n]; err += Math.pow((E[i] * s - l) / Math.max(l, 0.5), 2); }
        err = Math.sqrt(err / n);
        if (!best || err < best.err) best = { s, err, method: 'khớp từng cạnh theo thứ tự' };
      }
    }
    if (best && best.err < 0.25) return best;
  }
  // số góc khác số cạnh: thử các tỷ lệ ứng viên, chọn tỷ lệ làm nhiều cạnh bấm khớp một chiều dài trong bảng
  const cands = [];
  for (const e of E) for (const l of L) { if (e > 2) { const s = l / e; if (s > 0.002 && s < 5) cands.push(s); } }
  let best = null;
  for (const s of cands) {
    let inl = 0, err = 0;
    for (const e of E) {
      let rel = Infinity;
      for (const l of L) rel = Math.min(rel, Math.abs(e * s - l) / Math.max(l, 0.5));
      if (rel < 0.06) inl++;
      err += Math.min(rel, 1);
    }
    const score = inl * 10 - err;
    if (!best || score > best.score) best = { s, score, inl, err: err / E.length, method: 'khớp tỷ lệ từng cạnh với bảng' };
  }
  const sum = L.reduce((a, b) => a + b, 0), per = E.reduce((a, b) => a + b, 0);
  const sPer = sum / per;
  if (best && best.inl >= Math.max(2, Math.ceil(E.length * 0.5))) {
    // Điện thoại: lệch 1–2 px khi bám góc làm vài cạnh ngắn "khớp" một tỷ lệ sai (thửa 446 tờ 69 ra 17 m² thay vì ~530 m²).
    // Tỷ lệ khớp từng cạnh chỉ được dùng khi gần với tỷ lệ theo chu vi.
    if (sPer > 0 && Math.abs(best.s - sPer) / sPer <= 0.15) return best;
  }
  return { s: sPer, method: 'theo chu vi (tổng chiều dài cạnh / chu vi hình bấm)', err: null };
}

function drawPreview(P, s){
  const cv = $('#sdpPreview');
  const c = cv.getContext('2d');
  cv.style.display = 'block';
  c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height);
  const xs = P.map(p => p[0]), ys = P.map(p => p[1]);
  const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys);
  const k = Math.min((cv.width - 60) / Math.max(1, maxx - minx), (cv.height - 50) / Math.max(1, maxy - miny));
  const T = p => [30 + (p[0] - minx) * k, 25 + (p[1] - miny) * k];
  c.beginPath(); P.forEach((p, i) => { const q = T(p); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath();
  c.fillStyle = 'rgba(212,160,23,.25)'; c.fill(); c.strokeStyle = '#c0392b'; c.lineWidth = 2; c.stroke();
  c.font = '11px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  P.forEach((p, i) => {
    const q = T(p), q2 = T(P[(i + 1) % P.length]);
    c.fillStyle = '#0f2a4a'; c.fillText(String(i + 1), q[0], q[1] - 9);
    const len = Math.hypot(P[(i + 1) % P.length][0] - p[0], P[(i + 1) % P.length][1] - p[1]) * s;
    c.fillStyle = '#1e8e4e'; c.fillText(num(len, 2), (q[0] + q2[0]) / 2 + 8, (q[1] + q2[1]) / 2 + 8);
  });
}

function segCross(a, b, c, d){
  const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
}
function isTwisted(P){
  const n = P.length; if (n < 4) return false;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    if (j === i + 1 || (i === 0 && j === n - 1)) continue;
    if (segCross(P[i], P[(i + 1) % n], P[j], P[(j + 1) % n])) return true;
  }
  return false;
}
function untwistClicks(){
  // Thửa 509: bấm các góc không theo vòng quanh thửa thì hình bị xoắn (cạnh cắt nhau) và diện tích sai.
  // Nếu các cạnh cắt nhau, xếp lại các góc theo vòng quanh tâm thửa.
  const P = st.clicks;
  if (!isTwisted(P)) return false;
  const cx = P.reduce((a, p) => a + p[0], 0) / P.length, cy = P.reduce((a, p) => a + p[1], 0) / P.length;
  const Q = P.slice().sort((a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx));
  if (isTwisted(Q)) return false;
  st.clicks = Q; drawSketch();
  return true;
}

// Đề xuất cắt: dời cạnh chia song song dọc cạnh dài cho tới khi diện tích phần giữ lại bằng diện tích trên sổ.
function clipHalf(P, A, B, keepLeft){
  const side = p => (B[0] - A[0]) * (p[1] - A[1]) - (B[1] - A[1]) * (p[0] - A[0]);
  const inside = p => keepLeft ? side(p) >= -1e-9 : side(p) <= 1e-9;
  const inter = (p, q) => { const sp = side(p), sq = side(q); const t = sp / (sp - sq); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
  const out = [];
  for (let i = 0; i < P.length; i++) {
    const p = P[i], q = P[(i + 1) % P.length];
    if (inside(p)) out.push(p);
    if (inside(p) !== inside(q)) out.push(inter(p, q));
  }
  return out;
}
function cutAt(P, e, t){
  // e: chỉ số cạnh đầu mút; cắt bằng đường song song với cạnh e, đi từ cạnh e về phía cạnh đối diện.
  const n = P.length, a = P[e], b = P[(e + 1) % n];
  const o = P[(e + 2) % n], q = P[(e + 3) % n];
  // hướng từ cạnh e tới cạnh đối diện
  const A = [a[0] + (q[0] - a[0]) * t, a[1] + (q[1] - a[1]) * t];
  const B = [b[0] + (o[0] - b[0]) * t, b[1] + (o[1] - b[1]) * t];
  const keepLeft = ((B[0] - A[0]) * (a[1] - A[1]) - (B[1] - A[1]) * (a[0] - A[0])) >= 0;
  return clipHalf(P, A, B, keepLeft);
}
function suggestCut(){
  const sh = st.shape; if (!sh) return;
  const P = sh.P, s = sh.s, target = parseNum($('#sdpAreaSo').value);
  const box = $('#sdpCutBox');
  if (P.length !== 4) { box.innerHTML = '<div class="hint">Chỉ đề xuất cắt được khi hình đã bấm có 4 góc. Anh/chị bấm lại đúng các góc của thửa này.</div>'; return; }
  const E = edgePx(P);
  // hai cạnh đầu mút là hai cạnh đối diện ngắn hơn
  const ends = (E[0] + E[2] <= E[1] + E[3]) ? [0, 2] : [1, 3];
  // giữ phần phía trên sơ đồ (phía nhãn thửa thường nằm trên)
  const midY = e => (P[e][1] + P[(e + 1) % 4][1]) / 2;
  ends.sort((x, y) => midY(x) - midY(y));
  const e = ends[0];
  let lo = 0.01, hi = 0.99;
  for (let k = 0; k < 50; k++) { const m = (lo + hi) / 2; if (polyAreaPx(cutAt(P, e, m)) * s * s < target) lo = m; else hi = m; }
  const t = (lo + hi) / 2;
  const Q = cutAt(P, e, t).map(p => [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]);
  const Aq = polyAreaPx(Q) * s * s;
  st.cutSuggest = { Q, s };
  box.innerHTML = '<div style="margin-top:8px;padding:8px;border:2px dashed #d4a017;border-radius:8px;background:#fffbea"><b>Đề xuất (cần anh/chị xác nhận):</b> cắt bớt phần thửa bên cạnh, giữ phần phía trên. Diện tích đề xuất: <b>' + num(Aq) + ' m²</b>, diện tích trên sổ: <b>' + num(target) + ' m²</b>.<br>Hãy xem hình nét đứt trên sơ đồ. Nếu đúng thửa thì bấm «Dùng hình đề xuất», nếu không thì bấm lại đúng các góc của thửa này.<br><button type="button" class="btn pri" id="sdpCutOk">✔ Dùng hình đề xuất</button> <button type="button" class="btn" id="sdpCutNo">Không dùng</button></div>';
  drawSketch();
  const cv = $('#sdpSketch'), c = cv.getContext('2d');
  c.save(); c.strokeStyle = '#1a7f37'; c.lineWidth = Math.max(3, cv.width / 250); c.setLineDash([12, 8]);
  c.beginPath(); Q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.stroke(); c.restore();
  $('#sdpCutOk').onclick = () => {
    st.clicks = st.cutSuggest.Q.map(p => p.slice()); st.cutSuggest = null;
    st.shape = { P: st.clicks.map(p => p.slice()), s, A: polyAreaPx(st.clicks) * s * s };
    drawSketch();
    const A2 = st.shape.A, d = (A2 - target) / target * 100;
    $('#sdpRes').innerHTML = 'Đã dùng hình đề xuất. Diện tích: <b>' + num(A2) + ' m²</b> · Diện tích trên sổ: <b>' + num(target) + ' m²</b> · Lệch: <b>' + (d > 0 ? '+' : '') + num(d) + '%</b>' + (Math.abs(d) <= 5 ? ' ✔ Khớp trong 5%.' : '');
    $('#sdpRes').className = 'sdpRes on ' + (Math.abs(d) <= 5 ? 'ok' : 'warn');
    window.GNHA_SDP_SHAPE = { area: A2, scale: s, n: st.clicks.length, areaSo: target, multi: false };
    drawPreview(st.clicks, s);
  };
  $('#sdpCutNo').onclick = () => { st.cutSuggest = null; box.innerHTML = ''; drawSketch(); };
}
function calc(){
  const untwisted = untwistClicks();
  const P = st.clicks;
  const U = readUsed();
  const L = U.used.length ? U.used : readEdges(false);
  const out = $('#sdpRes');
  out.className = 'sdpRes on';
  if (P.length < 3) { out.classList.add('bad'); out.textContent = 'Cần bấm ít nhất 3 góc thửa trên sơ đồ.'; return; }
  if (!L.length) { out.classList.add('bad'); out.textContent = 'Chưa có chiều dài cạnh. Hãy nhập chiều dài các cạnh vào bảng bên phải.'; return; }
  const E = edgePx(P);
  const f = U.subset ? fitSubset(E, L) : fitScaleSmart(E, L);
  let s = f.s;
  // Thửa 509: bảng cạnh gồm nhiều thửa vẽ chung, có nhiều tỷ lệ cùng khớp cạnh, nên máy tính và điện thoại
  // (lệch 1 px khi bám góc) có thể chọn tỷ lệ khác nhau. Trong các tỷ lệ khớp cạnh tốt gần bằng nhau,
  // chọn tỷ lệ cho diện tích gần diện tích ghi trên sổ nhất.
  const areaRef = parseNum($('#sdpAreaSo').value);
  if (!U.subset && areaRef > 0 && E.length !== L.length && L.length >= 15 && L.length > 3 * E.length) {
    const A0 = polyAreaPx(P);
    const refs = [areaRef];
    const errOf = t => { let e0 = 0; for (const e of E) { let rel = Infinity; for (const l of L) rel = Math.min(rel, Math.abs(e * t - l) / Math.max(l, 0.5)); e0 += Math.min(rel, 0.3); } return e0 / E.length; };
    const cands = [s];
    for (const e of E) for (const l of L) { if (e > 3 && l >= 3) { const t = l / e; if (t > 0.002 && t < 5) cands.push(t); } }
    for (const e of E) for (const l of consecSums(L, 4)) { if (e > 3 && l >= 3) { const t = l / e; if (t > 0.002 && t < 5) cands.push(t); } }
    const eBest = Math.min(...cands.map(errOf));
    let pick = s, pickD = Math.min(...refs.map(a => Math.abs(A0 * s * s - a) / a));
    for (const t of cands) {
      if (errOf(t) > eBest + 0.015) continue;
      const d = Math.min(...refs.map(a => Math.abs(A0 * t * t - a) / a));
      if (d < pickD - 1e-6) { pickD = d; pick = t; }
    }
    // Chỉ đổi tỷ lệ khi tỷ lệ ban đầu cho diện tích lệch quá 15% so với sổ. Nếu tỷ lệ ban đầu đã gần đúng (vd bấm đúng dải thửa 509) thì giữ nguyên.
    if (Math.min(...refs.map(a => Math.abs(A0 * s * s - a) / a)) > 0.15) s = pick;
    // Thửa 509 bấm đúng dải thửa: cạnh dài của dải không có trong bảng nên tỷ lệ bị chọn sai.
    // Nếu tỷ lệ hiện tại vẫn lệch quá 15%, thử tỷ lệ suy từ cạnh ngắn (cạnh đầu mút) khớp với một cạnh trong bảng;
    // nếu tỷ lệ đó cho diện tích khớp sổ trong 5% thì dùng.
    if (E.length === 4 && Math.abs(A0 * s * s - areaRef) / areaRef > 0.15) {
      const eMin = Math.min(...E);
      let bestT = null, bestD = 0.05;
      for (const l of L) {
        if (l < 3) continue;
        const t = l / eMin, d = Math.abs(A0 * t * t - areaRef) / areaRef;
        if (d < bestD) { bestD = d; bestT = t; }
      }
      if (bestT) s = bestT;
    }
  }
  const A = polyAreaPx(P) * s * s;
  const per = E.reduce((a, b) => a + b, 0) * s;
  st.shape = { P: P.map(p => p.slice()), s, A };
  let areaSo = parseNum($('#sdpAreaSo').value);
  let note = '';
  if (areaSo && Math.abs(A - areaSo / 10) / (areaSo / 10) < 0.05 && Math.abs(A - areaSo) / areaSo > 0.5) {
    note = ' Diện tích đọc được (' + num(areaSo) + ') gấp khoảng 10 lần hình tính được, có thể dấu thập phân bị đọc mất. Hãy kiểm tra và sửa ô diện tích trên sổ.';
  }
  let html = 'Diện tích tính từ hình: <b>' + num(A) + ' m²</b> · Chu vi: <b>' + num(per, 2) + ' m</b> · ' + P.length + ' góc · Tỷ lệ: 1 px = ' + s.toFixed(4) + ' m (' + esc(f.method) + ')';
  let cls = 'ok';
  if (areaSo) {
    const d = (A - areaSo) / areaSo * 100;
    html += '<br>Diện tích trên sổ: <b>' + num(areaSo) + ' m²</b> · Lệch: <b>' + (d > 0 ? '+' : '') + num(d) + '%</b>';
    if (Math.abs(d) > 5) { cls = 'warn'; html += '<br>⚠ Lệch quá 5%: kiểm tra lại các góc đã bấm (đủ góc, đúng thứ tự) và chiều dài cạnh trong bảng.'; }
    else html += ' ✔ Khớp trong 5%.';
  } else {
    cls = 'warn'; html += '<br>Chưa có diện tích trên sổ để so sánh. Hãy nhập vào ô «Diện tích ghi trên sổ».';
  }
  if (note) { cls = 'warn'; html += '<br>⚠' + esc(note) + ' <button type="button" class="btn pri" id="sdpFixArea" style="font-size:1em;padding:8px 14px">Dùng ' + num(areaSo / 10) + ' m²</button>'; }
  if (P.length !== L.length) {
    const ok = areaSo && Math.abs((A - areaSo) / areaSo) <= 0.05;
    html += ok
      ? '<br>ℹ Bảng trên sổ có ' + L.length + ' cạnh (gồm cả thửa bên cạnh vẽ chung sơ đồ), thửa này có ' + P.length + ' góc. Diện tích đã khớp nên kết quả dùng được.'
      : '<br>Lưu ý: số góc đã bấm (' + P.length + ') khác số cạnh trong bảng (' + L.length + '). Nếu sơ đồ vẽ chung nhiều thửa, hãy bỏ tick «Dùng» ở các cạnh không thuộc thửa này trong bảng cạnh bên phải (chỉ giữ lại các cạnh của đúng thửa đang bấm), rồi bấm lại «Tính hình thửa & diện tích».';
  }
  out.classList.add(cls);
  if (untwisted) html += '<br>ℹ Các góc đã bấm không theo vòng quanh thửa nên hình bị xoắn. Máy đã tự xếp lại các góc theo vòng quanh thửa.';
  out.innerHTML = html;
  drawPreview(P, s);
  $('#sdpToMap').style.display = '';
  $('#sdpMapHint').style.display = '';
  window.GNHA_SDP_SHAPE = { area: A, scale: s, n: P.length, method: f.method, areaSo };
  // Sơ đồ vẽ chung nhiều thửa, không có đường chia: hình bấm gồm cả thửa bên cạnh.
  window.GNHA_SDP_SHAPE.multi = !!(areaSo && Math.abs(A - areaSo) / areaSo > 0.15 && L.length > P.length && A > areaSo);
  window.GNHA_SDP_SHAPE.nEdges = L.length;
  if (window.GNHA_SDP_SHAPE.multi) {
    out.innerHTML += '<br><button type="button" class="btn pri" id="sdpCutArea" style="font-size:1em;padding:8px 14px;margin-top:6px">✂ Cắt theo diện tích sổ</button><div id="sdpCutBox"></div>';
    $('#sdpCutArea').onclick = suggestCut;
  }
  const fix = $('#sdpFixArea');
  if (fix) fix.onclick = () => { $('#sdpAreaSo').value = String(Math.round(areaSo / 10 * 10) / 10).replace('.', ','); calc(); };
}
$('#sdpCalc').onclick = calc;

$('#sdpToMap').onclick = () => {
  if (!st.shape) { calc(); if (!st.shape) return; }
  const { P, s } = st.shape;
  const o = { x: 1160000, y: 560000 };
  const pts = P.map(p => ({ x: +(o.x - p[1] * s).toFixed(3), y: +(o.y + p[0] * s).toFixed(3), z: '', gc: 'cục bộ' }));
  const info = (st.res && st.res.info) || {};
  S.coordSrc = 'bando'; S.pts = pts; S.origin = pts.map(p => ({...p})); S.movedN = S.movedE = 0;
  S.name = 'Thửa ' + (info.thua || '') + (info.to ? ' tờ ' + info.to : '') + ' (dựng từ sơ đồ, tọa độ cục bộ)';
  refresh(true);
  panel.classList.remove('on');
  if (window.innerWidth <= 900) showMobile('map');
  toast('Đã đưa hình thửa lên bản đồ theo tọa độ cục bộ. Dùng «Dời thửa» để kéo về đúng vị trí.');
};

window.GNHA_SDP_UI = { st, setFiles, runLocal, calc };
})();
