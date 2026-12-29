
/* Gnhà Sổ đỏ Pro — màn hình đầu 4 nút, hướng dẫn từng bước, hoàn tác/làm lại, kính lúp, lưu nháp, xuất & chia sẻ, trường hợp không có sổ */
(function(){
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const G = window.GNHA_PRO, UI = window.GNHA_SDP_UI, R = window.GNHA_SODO_RUN;
const st = UI.st;
const toast = m => G.toast(m);
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function vn(v, d){ if (v == null || !isFinite(v)) return '—'; return v.toLocaleString('vi-VN', { minimumFractionDigits: d == null ? 1 : d, maximumFractionDigits: d == null ? 1 : d }); }
function dl(name, content, mime){ const blob = content instanceof Blob ? content : new Blob([content], { type: mime || 'application/octet-stream' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 60000); }

const css = document.createElement('style');
css.textContent = [
'body{font-size:17px}',
'.btn,button.hbtn,.tabs button,.modes button{font-size:16px;min-height:38px}',
'.btn.sm{font-size:15px;min-height:34px}',
'input,select,textarea{font-size:16px}',
'body.sdp-big{font-size:20px}',
'body.sdp-big .btn,body.sdp-big button,body.sdp-big input,body.sdp-big select,body.sdp-big textarea{font-size:19px}',
'body.sdp-big .hint,body.sdp-big small{font-size:16px}',
'#sdpHome{position:fixed;inset:0;z-index:6000;background:#f4f7fb;overflow:auto;padding:18px 18px 60px;display:none}',
'#sdpHome.on{display:block}',
'.sdpHomeIn{max-width:1100px;margin:0 auto}',
'.sdpHomeTop{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}',
'.sdpHomeTop h1{margin:0;color:#0f2a4a;font-size:1.6em}',
'.sdpAsk{font-size:1.25em;margin:14px 0 10px;font-weight:600;color:#0f2a4a}',
'.sdpCards{display:grid;grid-template-columns:1fr 1fr;gap:14px}',
'@media (max-width:760px){.sdpCards{grid-template-columns:1fr}}',
'.sdpCard{display:block;width:100%;text-align:left;background:#fff;border:3px solid #0f2a4a;border-radius:14px;padding:18px 18px;min-height:120px;cursor:pointer;color:#0f2a4a}',
'.sdpCard:hover,.sdpCard:focus{background:#fff7df;outline:4px solid #d4a017}',
'.sdpCard b{display:block;font-size:1.45em;margin-bottom:6px}',
'.sdpCard span{font-size:1em;color:#22303f}',
'.sdpCard.drop{border-style:dashed;background:#eef5ff}',
'.sdpHomeRow{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;align-items:center}',
'.sdpBig{font-size:1.1em!important;min-height:48px!important;padding:8px 18px!important;border-radius:10px}',
'#sdpGuide{background:#fffbe9;border:2px solid #d4a017;border-radius:10px;padding:8px 12px;margin:6px 0;font-size:1em}',
'#sdpGuide ol{margin:4px 0 4px 22px;padding:0}',
'#sdpNext{position:fixed;left:0;right:0;bottom:0;z-index:6500;background:#0f2a4a;color:#fff;padding:6px 12px;font-size:1em;display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap}',
'#sdpNext button{font-size:.95em}',
'#sdpMag{position:fixed;display:none;width:170px;height:170px;border:3px solid #c0392b;border-radius:50%;pointer-events:none;z-index:7000;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,.35)}',
'#sdpConf{display:inline-block;padding:2px 10px;border-radius:12px;font-weight:700;color:#fff}',
'#sdpPanel .sdpRes, #sdpPanel .sdpInfo, #sdpPanel td, #sdpPanel th, #sdpPanel .hint{font-size:1em}',
'#sdpPanel input{font-size:1.05em}',
'#sdpChoice{margin-top:8px;display:none}#sdpChoice.on{display:block}',
'#sdpNoSo{display:none;margin-top:8px;background:#f3f6fa;border-radius:8px;padding:8px}#sdpNoSo.on{display:block}',
'#sdpEdges input{width:90px}',
'#app{padding-bottom:40px}'
].join('\n');
document.head.appendChild(css);

const home = document.createElement('div');
home.id = 'sdpHome';
home.innerHTML = [
'<div class="sdpHomeIn">',
'<div class="sdpHomeTop"><h1>Gnhà Sổ đỏ Pro</h1><div><button class="btn sdpBig" id="sdpFont">Chữ to hơn</button></div></div>',
'<div class="sdpAsk">Anh/chị đang có gì trong tay? Bấm vào một ô bên dưới:</div>',
'<div class="sdpCards">',
'<button class="sdpCard" data-mode="toado"><b>1. Có sổ, có tọa độ</b><span>Sổ có bảng ghi các số dài (tọa độ) ở góc thửa. Tải file lên, máy tự vẽ thửa.</span></button>',
'<button class="sdpCard" data-mode="canh"><b>2. Sổ cũ chỉ có cạnh</b><span>Sổ không có tọa độ, chỉ có sơ đồ thửa và bảng «Chiều dài (m)». Tải file lên, rồi bấm các góc thửa trên sơ đồ.</span></button>',
'<button class="sdpCard" data-mode="khongso"><b>3. Không có sổ</b><span>Tìm theo số tờ, số thửa, hoặc tìm địa chỉ / dán link bản đồ, rồi khoanh thửa trên ảnh vệ tinh.</span></button>',
'<button class="sdpCard" data-mode="vetay"><b>4. Sơ đồ vẽ tay / trích đo</b><span>Chụp ảnh sơ đồ vẽ tay hoặc bản trích đo. Bấm các góc và nhập chiều dài cạnh.</span></button>',
'</div>',
'<div class="sdpCards" style="margin-top:14px">',
'<label class="sdpCard drop" id="sdpHomeDrop"><b>Hoặc thả file vào đây</b><span>Thả file PDF hoặc ảnh Sổ đỏ vào ô này. Máy tự nhận biết loại sổ. Bấm vào ô để chọn file.</span><input type="file" id="sdpHomeFile" accept="application/pdf,image/*,.pdf" multiple hidden></label>',
'<div class="sdpCard" style="cursor:default"><b>Người mới dùng?</b><span>Bấm «Thử với sổ mẫu» để tập với một sổ cũ chỉ có cạnh.</span><div style="margin-top:8px"><button class="btn pri sdpBig" id="sdpSample">Thử với sổ mẫu</button></div></div>',
'</div>',
'<div class="sdpHomeRow">',
'<button class="btn sdpBig" id="sdpResume" style="display:none">Mở lại bản nháp đã lưu</button>',
'<button class="btn sdpBig" id="sdpSkip">Vào thẳng công cụ đầy đủ</button>',
'<span class="hint">Bản nháp được tự lưu trên máy này.</span>',
'</div>',
'<div id="sdpNoSo">',
'<h2 style="margin:4px 0">Không có sổ — chọn một cách:</h2>',
'<div class="sdpCards">',
'<div class="sdpCard" style="cursor:default"><b>Cách A. Theo số tờ, số thửa</b>',
'<div class="sdpHomeRow" style="margin-top:4px"><input id="nsTo" placeholder="Số tờ" style="width:90px"> <input id="nsThua" placeholder="Số thửa" style="width:100px"> <input id="nsXa" placeholder="Xã / phường" style="flex:1;min-width:140px"></div>',
'<div style="margin-top:6px"><button class="btn pri sdpBig" id="nsTim">Tìm thửa</button></div>',
'<div id="nsTimKq" class="hint"></div></div>',
'<div class="sdpCard" style="cursor:default"><b>Cách B. Theo địa chỉ hoặc link bản đồ</b>',
'<div style="margin-top:4px"><input id="nsAddr" placeholder="Địa chỉ, hoặc dán link Google Maps, hoặc tọa độ (vd 10.762, 106.660)" style="width:100%"></div>',
'<div style="margin-top:6px"><button class="btn pri sdpBig" id="nsDen">Đến vị trí và khoanh thửa</button></div>',
'<div id="nsAddrKq" class="hint"></div></div>',
'</div>',
'<div style="margin-top:8px"><button class="btn sdpBig" id="nsBack">Quay lại</button></div>',
'</div>',
'</div>'].join('');
document.body.appendChild(home);

const nextBar = document.createElement('div');
nextBar.id = 'sdpNext';
nextBar.innerHTML = '<span id="sdpNextTxt">Bước tiếp theo: chọn loại hồ sơ.</span><button class="btn sm" id="sdpHomeBtn">Màn hình đầu</button><button class="btn sm" id="sdpFont2">Chữ to hơn</button>';
document.body.appendChild(nextBar);
function setNext(t){ $('#sdpNextTxt').textContent = 'Bước tiếp theo: ' + t; }

const mag = document.createElement('canvas');
mag.id = 'sdpMag'; mag.width = 170; mag.height = 170;
document.body.appendChild(mag);

let mode = null;
const GUIDE = {
  toado: ['Tải file PDF hoặc ảnh trang có bảng tọa độ của sổ.', 'Máy tự đọc và vẽ thửa lên bản đồ.', 'Kiểm tra diện tích, rồi bấm Xuất hoặc Chia sẻ link.'],
  canh: ['Tải file PDF hoặc ảnh sổ cũ (có sơ đồ và bảng chiều dài cạnh).', 'Kiểm tra bảng chiều dài cạnh. Số nào đọc sai thì bấm vào số đó và sửa.', 'Bấm lần lượt các góc thửa trên sơ đồ, theo một chiều vòng quanh thửa.', 'Bấm «Tính hình thửa & diện tích», xem độ lệch so với diện tích trên sổ.', 'Bấm «Đưa hình lên bản đồ», rồi kéo thửa về đúng vị trí nếu cần.'],
  khongso: ['Chọn tìm theo số tờ, số thửa hoặc theo địa chỉ / link bản đồ.', 'Trên ảnh vệ tinh, bấm «Khoanh vùng tay» rồi bấm từng góc thửa.', 'Xem diện tích và lớp quy hoạch, rồi Xuất hoặc Chia sẻ.'],
  vetay: ['Tải ảnh chụp sơ đồ vẽ tay hoặc bản trích đo.', 'Nhập chiều dài các cạnh vào bảng (nếu có ghi).', 'Bấm lần lượt các góc thửa trên ảnh.', 'Bấm «Tính hình thửa & diện tích», rồi đưa hình lên bản đồ.']
};
function guideHtml(m, step){
  const g = GUIDE[m] || [];
  return '<b>Các bước:</b><ol>' + g.map((t, i) => '<li' + (i === step ? ' style="font-weight:700;color:#0b5d2a"' : '') + '>' + esc(t) + '</li>').join('') + '</ol>';
}
function showGuide(m, step){
  let el = $('#sdpGuide');
  if (!el) {
    el = document.createElement('div'); el.id = 'sdpGuide';
    const box = $('#sdpBox'); box.insertBefore(el, box.children[1]);
  }
  el.innerHTML = guideHtml(m, step);
  el.style.display = m ? '' : 'none';
}

function openTab(t){ const b = document.querySelector('.tabs button[data-t="' + t + '"]'); if (b) b.click(); }
function chooseMode(m){
  mode = m;
  $('#sdpNoSo').classList.remove('on');
  if (m === 'khongso') { $('#sdpNoSo').classList.add('on'); setNext('chọn Cách A (số tờ, số thửa) hoặc Cách B (địa chỉ / link bản đồ).'); return; }
  home.classList.remove('on');
  if (m === 'vetay') { openSketchPanel(); return; }
  openTab('ocr');
  if (window.innerWidth <= 900 && G.showMobile) G.showMobile('data');
  $('#ocrInfo').textContent = m === 'toado' ? 'Bước 1: chọn hoặc thả file sổ có bảng tọa độ, rồi bấm «Đọc Sổ đỏ (không cần khóa)».' : 'Bước 1: chọn hoặc thả file sổ cũ (PDF hoặc ảnh), rồi bấm «Đọc Sổ đỏ (không cần khóa)».';
  setNext('chọn hoặc thả file Sổ đỏ, rồi bấm «Đọc Sổ đỏ».');
}
$$('.sdpCard[data-mode]').forEach(b => b.onclick = () => chooseMode(b.dataset.mode));
$('#nsBack').onclick = () => $('#sdpNoSo').classList.remove('on');
$('#sdpSkip').onclick = () => { home.classList.remove('on'); setNext('chọn thẻ «Tải Sổ đỏ PDF / ảnh» để tải sổ, hoặc dán tọa độ.'); };
$('#sdpHomeBtn').onclick = () => { home.classList.add('on'); $('#sdpPanel').classList.remove('on'); };
function toggleFont(){ document.body.classList.toggle('sdp-big'); try { localStorage.setItem('gnha_sdp_big', document.body.classList.contains('sdp-big') ? '1' : '0'); } catch(e){} }
$('#sdpFont').onclick = toggleFont; $('#sdpFont2').onclick = toggleFont;
try { if (localStorage.getItem('gnha_sdp_big') === '1') document.body.classList.add('sdp-big'); } catch(e){}

const hd = $('#sdpHomeDrop');
hd.addEventListener('click', e => { if (e.target.id !== 'sdpHomeFile') $('#sdpHomeFile').click(); });
$('#sdpHomeFile').onchange = e => startFiles(e.target.files);
['dragover','dragenter'].forEach(ev => hd.addEventListener(ev, e => { e.preventDefault(); hd.style.background = '#fff7df'; }));
['dragleave','drop'].forEach(ev => hd.addEventListener(ev, e => { e.preventDefault(); hd.style.background = ''; }));
hd.addEventListener('drop', e => { e.stopPropagation(); if (e.dataTransfer && e.dataTransfer.files.length) startFiles(e.dataTransfer.files); });
window.addEventListener('dragover', e => e.preventDefault());
window.addEventListener('drop', e => { e.preventDefault(); if (e.dataTransfer && e.dataTransfer.files.length && !st.busy && !home.contains(e.target)) startFiles(e.dataTransfer.files); });

async function startFiles(list){
  const fs = Array.from(list || []);
  if (!fs.length) return;
  UI.setFiles(fs);
  home.classList.remove('on');
  openTab('ocr');
  setNext('chờ máy đọc xong file…');
  await UI.runLocal();
}

$('#sdpSample').onclick = async () => {
  try {
    const blob = await (await fetch('mau/so_mau_chi_co_canh.pdf')).blob();
    const f = new File([blob], 'so_mau_chi_co_canh.pdf', { type: 'application/pdf' });
    mode = 'canh';
    await startFiles([f]);
  } catch (e) { toast('Chưa tải được sổ mẫu. Anh/chị hãy chọn file sổ của mình.'); }
};

function openSketchPanel(){
  const res = { mode: 'vetay', info: {}, lengths: [], pageCanvases: [], sketch: null, sketchPage: 0 };
  st.res = res;
  window.GNHA_SDP_LAST = res;
  $('#sdpPanel').classList.add('on');
  st.clicks = []; st.shape = null; redoStack.length = 0;
  $('#sdpInfo').innerHTML = '<b>Sơ đồ vẽ tay / bản trích đo.</b> Tải ảnh sơ đồ, nhập chiều dài cạnh, rồi bấm các góc thửa trên ảnh.';
  $('#sdpEdges tbody').innerHTML = '';
  $('#sdpAreaSo').value = '';
  $('#sdpRes').className = 'sdpRes';
  $('#sdpPreview').style.display = 'none';
  $('#sdpToMap').style.display = 'none';
  $('#sdpMapHint').style.display = 'none';
  $('#sdpNoneRow').style.display = 'none';
  extraRow.style.display = 'none';
  const pg = $('#sdpPages');
  pg.innerHTML = '<button class="btn pri sdpBig" id="sdpPickSketch">Chọn ảnh sơ đồ / bản trích đo</button><input type="file" id="sdpSketchFile" accept="application/pdf,image/*,.pdf" hidden>';
  $('#sdpPickSketch').onclick = () => $('#sdpSketchFile').click();
  $('#sdpSketchFile').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    setNext('đang mở ảnh…');
    try {
      const pages = await R.fileToPages(f);
      res.pageCanvases = pages.map(p => p.canvas);
      st.sketch = pages[0].canvas;
      st.clicks = [];
      drawLocal();
      setNext('nhập chiều dài cạnh vào bảng bên phải, rồi bấm lần lượt các góc thửa trên ảnh.');
    } catch (err) { toast('Không mở được ảnh này. Hãy thử ảnh JPG, PNG hoặc file PDF.'); }
  };
  st.sketch = null;
  drawLocal();
  showGuide('vetay', 0);
  setNext('bấm «Chọn ảnh sơ đồ», rồi nhập chiều dài cạnh và bấm các góc.');
}

function drawLocal(){
  const cv = $('#sdpSketch');
  if (!st.sketch) { cv.width = 600; cv.height = 200; const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 600, 200); c.fillStyle = '#333'; c.font = '22px sans-serif'; c.fillText('Chưa có ảnh sơ đồ. Bấm «Chọn ảnh sơ đồ» ở trên.', 20, 100); $('#sdpClickN').textContent = 'Đã bấm 0 góc'; return; }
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
    const r = Math.max(6, cv.width / 100);
    c.fillStyle = '#ffd400'; c.strokeStyle = '#b00000'; c.lineWidth = lw;
    c.beginPath(); c.arc(p[0], p[1], r, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#000'; c.font = 'bold ' + Math.round(r * 1.6) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(String(i + 1), p[0], p[1]);
  });
  $('#sdpClickN').textContent = 'Đã bấm ' + P.length + ' góc';
}

const redoStack = [];
const undoBtn = $('#sdpUndo'), clearBtn = $('#sdpClear');
undoBtn.textContent = '↶ Hoàn tác';
const redoBtn = document.createElement('button');
redoBtn.className = 'btn sm'; redoBtn.id = 'sdpRedo'; redoBtn.textContent = '↷ Làm lại';
undoBtn.after(redoBtn);
undoBtn.onclick = () => { if (st.clicks.length) { redoStack.push(st.clicks.pop()); drawLocal(); saveDraft(); } };
redoBtn.onclick = () => { if (redoStack.length) { st.clicks.push(redoStack.pop()); drawLocal(); saveDraft(); } };
clearBtn.onclick = () => { while (st.clicks.length) redoStack.push(st.clicks.pop()); drawLocal(); saveDraft(); };
$('#sdpSketch').addEventListener('click', () => { redoStack.length = 0; setTimeout(afterClick, 0); });
function afterClick(){
  saveDraft();
  const n = st.clicks.length;
  if (n < 3) setNext('bấm tiếp góc thứ ' + (n + 1) + ' của thửa (cần ít nhất 3 góc).');
  else setNext('bấm tiếp các góc còn lại theo vòng quanh thửa; đủ góc thì bấm «Tính hình thửa & diện tích».');
}

const sk = $('#sdpSketch');
function showMag(e){
  if (!st.sketch) return;
  const r = sk.getBoundingClientRect();
  const x = (e.clientX - r.left) * sk.width / r.width, y = (e.clientY - r.top) * sk.height / r.height;
  const c = mag.getContext('2d');
  const S0 = 56;
  c.fillStyle = '#fff'; c.fillRect(0, 0, 170, 170);
  c.imageSmoothingEnabled = false;
  c.drawImage(sk, x - S0 / 2, y - S0 / 2, S0, S0, 0, 0, 170, 170);
  c.strokeStyle = '#c0392b'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(85, 60); c.lineTo(85, 110); c.moveTo(60, 85); c.lineTo(110, 85); c.stroke();
  mag.style.display = 'block';
  let left = e.clientX + 24, top = e.clientY - 200;
  if (top < 4) top = e.clientY + 24;
  if (left + 180 > window.innerWidth) left = e.clientX - 200;
  mag.style.left = left + 'px'; mag.style.top = top + 'px';
}
sk.addEventListener('pointermove', showMag);
sk.addEventListener('pointerleave', () => { mag.style.display = 'none'; });
sk.addEventListener('click', () => { mag.style.display = 'none'; });

const resBox = $('#sdpRes');
const extraRow = document.createElement('div');
extraRow.className = 'sdpRow'; extraRow.id = 'sdpExportRow'; extraRow.style.display = 'none';
extraRow.innerHTML = '<button class="btn sdpBig" id="sdpExDxf">Xuất DXF</button><button class="btn sdpBig" id="sdpExKml">Xuất KML</button><button class="btn sdpBig" id="sdpExPdf">Xuất PDF ảnh</button><button class="btn sdpBig pri" id="sdpShare">Chia sẻ link</button><span id="sdpConf"></span>';
$('#sdpToMap').parentElement.after(extraRow);

function confidence(kind){
  const el = $('#sdpConf');
  if (kind === 'cao') { el.style.background = '#1e8e4e'; el.textContent = 'Độ tin cậy: CAO (có tọa độ)'; }
  else if (kind === 'vua') { el.style.background = '#b57d00'; el.textContent = 'Độ tin cậy: VỪA (dựng từ chiều dài cạnh)'; }
  else { el.style.background = '#c0392b'; el.textContent = 'Độ tin cậy: THẤP (chỉ khoanh tay)'; }
  el.dataset.kind = kind;
}

new MutationObserver(() => {
  if (resBox.classList.contains('on') && st.shape) {
    extraRow.style.display = '';
    const L = $$('#sdpEdges .sdpE').filter(i => i.value.trim()).length;
    confidence(L ? 'vua' : 'thap');
    showGuide(mode === 'vetay' ? 'vetay' : 'canh', 4);
    setNext(resBox.classList.contains('ok') ? 'bấm «Đưa hình lên bản đồ», rồi Xuất hoặc Chia sẻ link.' : 'kiểm tra lại các góc đã bấm và chiều dài cạnh, rồi bấm «Tính hình thửa & diện tích» lần nữa.');
  }
}).observe(resBox, { attributes: true, childList: true, subtree: true });

function ensureOnMap(){
  if (st.shape && $('#sdpPanel').classList.contains('on')) { $('#sdpToMap').click(); return true; }
  if (G.S.pts && G.S.pts.filter(p => isFinite(p.x) && isFinite(p.y)).length >= 3) return true;
  toast('Chưa có hình thửa. Hãy bấm các góc rồi bấm «Tính hình thửa & diện tích».');
  return false;
}
$('#sdpExDxf').onclick = () => { if (ensureOnMap()) $('#exDxf').click(); };
$('#sdpExKml').onclick = () => { if (ensureOnMap()) $('#exKml').click(); };

function shapeCanvas(){
  const P = G.S.pts.filter(p => isFinite(p.x) && isFinite(p.y));
  const c = document.createElement('canvas'); c.width = 1240; c.height = 1754;
  const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = '#0f2a4a'; x.font = 'bold 44px sans-serif'; x.fillText('Gnhà Sổ đỏ Pro — Kết quả thửa đất', 60, 90);
  const info = (st.res && st.res.info) || {};
  x.font = '30px sans-serif'; x.fillStyle = '#222';
  x.fillText('Thửa số: ' + (info.thua || '—') + '    Tờ bản đồ số: ' + (info.to || '—'), 60, 150);
  const A = G.area(P), per = G.perimeter(P);
  x.fillText('Diện tích: ' + vn(A) + ' m²    Chu vi: ' + vn(per, 2) + ' m    Số góc: ' + P.length, 60, 200);
  const kind = $('#sdpConf').dataset.kind || 'vua';
  x.fillText('Độ tin cậy: ' + (kind === 'cao' ? 'CAO (có tọa độ)' : kind === 'vua' ? 'VỪA (dựng từ chiều dài cạnh)' : 'THẤP (chỉ khoanh tay)'), 60, 250);
  if (kind !== 'cao') { x.fillStyle = '#a33'; x.fillText('Nếu dựng từ sơ đồ: vị trí trên bản đồ là vị trí tạm, chưa phải vị trí thật.', 60, 295); }
  if (P.length >= 3) {
    const xs = P.map(p => p.y), ys = P.map(p => p.x);
    const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys);
    const k = Math.min(1000 / Math.max(1, maxx - minx), 1000 / Math.max(1, maxy - miny));
    const T = p => [120 + (p.y - minx) * k, 1400 - (p.x - miny) * k];
    x.beginPath(); P.forEach((p, i) => { const q = T(p); i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); x.closePath();
    x.fillStyle = 'rgba(212,160,23,.25)'; x.fill(); x.strokeStyle = '#c0392b'; x.lineWidth = 4; x.stroke();
    x.font = '26px sans-serif';
    P.forEach((p, i) => {
      const q = T(p), q2 = T(P[(i + 1) % P.length]);
      x.fillStyle = '#0f2a4a'; x.fillText(String(i + 1), q[0] + 8, q[1] - 8);
      const len = Math.hypot(P[(i + 1) % P.length].x - p.x, P[(i + 1) % P.length].y - p.y);
      x.fillStyle = '#1e8e4e'; x.fillText(vn(len, 2), (q[0] + q2[0]) / 2 + 10, (q[1] + q2[1]) / 2 + 24);
    });
    x.fillStyle = '#222'; x.font = '22px sans-serif';
    x.fillText('Tọa độ các góc (X = Bắc, Y = Đông): ' + P.slice(0, 5).map((p, i) => (i + 1) + ': ' + p.x.toFixed(2) + ', ' + p.y.toFixed(2)).join('   ') + (P.length > 5 ? ' …' : ''), 60, 1480);
  }
  x.fillStyle = '#555'; x.font = '22px sans-serif';
  x.fillText('Kết quả hỗ trợ tham khảo, cần đối chiếu với hồ sơ gốc. Gnhà', 60, 1700);
  return c;
}
function jpegPdf(canvas){
  const jpg = atob(canvas.toDataURL('image/jpeg', 0.88).split(',')[1]);
  const W = canvas.width, H = canvas.height;
  const pw = 595.28, ph = 841.89;
  const objs = [];
  objs.push('<< /Type /Catalog /Pages 2 0 R >>');
  objs.push('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  objs.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pw + ' ' + ph + '] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
  objs.push({ img: jpg, dict: '<< /Type /XObject /Subtype /Image /Width ' + W + ' /Height ' + H + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpg.length + ' >>' });
  const cont = 'q ' + pw + ' 0 0 ' + ph + ' 0 0 cm /Im0 Do Q';
  objs.push('<< /Length ' + cont.length + ' >>\nstream\n' + cont + '\nendstream');
  let out = '%PDF-1.4\n'; const offs = [];
  objs.forEach((o, i) => {
    offs.push(out.length);
    out += (i + 1) + ' 0 obj\n';
    if (typeof o === 'string') out += o + '\nendobj\n';
    else out += o.dict + '\nstream\n' + o.img + '\nendstream\nendobj\n';
  });
  const xref = out.length;
  out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n' + offs.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
  out += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF';
  const bytes = new Uint8Array(out.length);
  for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 255;
  return new Blob([bytes], { type: 'application/pdf' });
}
$('#sdpExPdf').onclick = () => { if (!ensureOnMap()) return; dl('GNha_SoDo_Pro_ket_qua.pdf', jpegPdf(shapeCanvas()), 'application/pdf'); setNext('mở file PDF vừa tải về để in hoặc gửi.'); };

function b64u(s){ return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function unb64u(s){ s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return decodeURIComponent(escape(atob(s))); }
$('#sdpShare').onclick = async () => {
  if (!ensureOnMap()) return;
  const P = G.S.pts.filter(p => isFinite(p.x) && isFinite(p.y));
  const info = (st.res && st.res.info) || {};
  const data = { p: P.map(p => [+p.x.toFixed(2), +p.y.toFixed(2)]), t: info.thua || '', to: info.to || '', c: $('#sdpConf').dataset.kind || 'vua', n: G.S.name || '', cm: G.S.cm, z: G.S.zone, he: G.S.he, dm: G.S.dm, ti: G.S.tinh, g: P.map(p => p.gc || '') };
  const url = location.origin + location.pathname + '#sdp=' + b64u(JSON.stringify(data)) + (window.__v4Share3D ? '&xem=3d' : '');
  try { await navigator.clipboard.writeText(url); toast('Đã chép link chia sẻ. Dán vào Zalo hoặc tin nhắn để gửi.'); }
  catch (e) { prompt('Chép link này để chia sẻ:', url); }
  setNext('dán link vừa chép vào Zalo hoặc tin nhắn để gửi cho người khác.');
};
function loadShared(){
  const m = location.hash.match(/sdp=([A-Za-z0-9\-_]+)/);
  if (!m) return false;
  try {
    const d = JSON.parse(unb64u(m[1]));
    if (d.cm) { try { G.setProvince(d.dm || 'cu', d.ti); } catch(e){} G.S.cm = d.cm; G.S.zone = d.z || 3; G.S.he = d.he || 'vn2000'; }
    const pts = d.p.map((a, i) => ({ x: a[0], y: a[1], z: '', gc: (d.g && d.g[i]) || '' }));
    if (/xem=3d/.test(location.hash)) setTimeout(() => { const b = document.querySelector('#v4Btn3D'); if (window.GNHA_V4 && GNHA_V4.open3D) GNHA_V4.open3D(); else if (b) b.click(); }, 2500);
    G.S.pts = pts; G.S.origin = pts.map(p => ({...p})); G.S.movedN = G.S.movedE = 0; G.S.name = d.n || ('Thửa ' + (d.t || '') + ' (từ link chia sẻ)');
    G.refresh(true);
    home.classList.remove('on');
    confidence(d.c || 'vua');
    extraRow.style.display = '';
    setNext('xem thửa được chia sẻ trên bản đồ, hoặc bấm «Xuất / Chia sẻ».');
    return true;
  } catch (e) { return false; }
}

const ocrInfo = $('#ocrInfo');
let lastSeen = null;
new MutationObserver(() => {
  const res = window.GNHA_SDP_LAST;
  if (!res || st.busy || res === lastSeen) return;
  lastSeen = res;
  if (res.mode === 'toado') {
    confidence('cao');
    extraRow.style.display = '';
    setNext('kiểm tra bảng tọa độ và diện tích, rồi bấm «Xuất / Chia sẻ».');
    return;
  }
  if ($('#sdpPanel').classList.contains('on')) {
    if (!mode || mode === 'toado' || mode === 'khongso') mode = 'canh';
    showGuide(mode === 'vetay' ? 'vetay' : 'canh', 1);
    if (res.mode === 'canh') setNext('kiểm tra bảng chiều dài cạnh (bấm vào số sai để sửa), rồi bấm lần lượt các góc thửa trên sơ đồ.');
    else { setNext('chọn loại giấy ở câu hỏi trong khung kết quả.'); askUnknown(); }
    restoreDraftFor(res);
  }
}).observe(ocrInfo, { childList: true, subtree: true, characterData: true });

function askUnknown(){
  let box = $('#sdpChoice');
  if (!box) {
    box = document.createElement('div'); box.id = 'sdpChoice';
    box.innerHTML = '<b>Máy chưa đoán được đây là loại giấy gì. Đây là:</b> <button class="btn sdpBig" data-c="canh">Sổ cũ có sơ đồ</button> <button class="btn sdpBig" data-c="vetay">Sơ đồ vẽ tay / trích đo</button> <button class="btn sdpBig" data-c="tay">Tôi sẽ nhập tọa độ bằng tay</button>';
    $('#sdpInfo').after(box);
    box.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      box.classList.remove('on');
      if (b.dataset.c === 'tay') { $('#sdpManual').click(); return; }
      mode = b.dataset.c; showGuide(mode, 1);
      setNext('nhập chiều dài các cạnh vào bảng, rồi bấm lần lượt các góc trên ảnh.');
    };
  }
  box.classList.add('on');
}

function draftKey(res){
  const info = (res && res.info) || {};
  return (info.thua || 'x') + '_' + (info.to || 'x') + '_' + ((res && res.lengths && res.lengths.length) || 0);
}
function saveDraft(){
  try {
    const res = st.res || window.GNHA_SDP_LAST;
    const d = { key: draftKey(res), clicks: st.clicks, edges: $$('#sdpEdges .sdpE').map(i => i.value), area: $('#sdpAreaSo').value, mode, t: Date.now() };
    localStorage.setItem('gnha_sdp_draft', JSON.stringify(d));
  } catch (e) {}
}
let restoredKey = null;
function restoreDraftFor(res){
  try {
    const raw = localStorage.getItem('gnha_sdp_draft'); if (!raw) return;
    const d = JSON.parse(raw);
    if (d.key !== draftKey(res) || restoredKey === d.key + d.t) return;
    restoredKey = d.key + d.t;
    if (d.clicks && d.clicks.length && !st.clicks.length) {
      st.clicks = d.clicks.map(p => p.slice()); drawLocal();
      toast('Đã mở lại các góc đã bấm lần trước cho sổ này.');
    }
  } catch (e) {}
}
$('#sdpEdges').addEventListener('input', saveDraft);
$('#sdpAreaSo').addEventListener('input', saveDraft);
try {
  const raw = localStorage.getItem('gnha_sdp_draft');
  if (raw) { const d = JSON.parse(raw); if (d.clicks && d.clicks.length) $('#sdpResume').style.display = ''; }
} catch (e) {}
$('#sdpResume').onclick = () => {
  home.classList.remove('on');
  if (st.res || window.GNHA_SDP_LAST) {
    $('#sdpPanel').classList.add('on');
    try { const d = JSON.parse(localStorage.getItem('gnha_sdp_draft')); if (d.clicks) { st.clicks = d.clicks; drawLocal(); } } catch(e){}
  } else toast('Hãy tải lại file sổ đó, máy sẽ giữ lại các góc đã bấm nếu đúng sổ.');
};

$('#nsTim').onclick = async () => {
  const to = $('#nsTo').value.trim(), thua = $('#nsThua').value.trim(), xa = $('#nsXa').value.trim();
  const kq = $('#nsTimKq');
  if (!to || !thua) { kq.textContent = 'Hãy nhập cả số tờ và số thửa.'; return; }
  kq.textContent = 'Đang tìm…';
  // Dùng cùng cách tra như ô tìm trong bảng «Đặt vị trí».
  let found = [];
  try { if (window.GNHA_V4 && GNHA_V4.findThua) found = await GNHA_V4.findThua(+to, +thua, xa); } catch (e) {}
  if (!found.length) {
    kq.innerHTML = 'Chưa tìm được thửa ' + esc(thua) + ', tờ ' + esc(to) + (xa ? ', ' + esc(xa) : '') + ' trong dữ liệu Gnhà hiện có. Anh/chị dùng Cách B để đến vị trí và khoanh thửa trên ảnh vệ tinh.';
    setNext('dùng Cách B để đến vị trí thửa, rồi khoanh thửa trên ảnh vệ tinh.');
    return;
  }
  kq.innerHTML = 'Tìm thấy ' + found.length + ' thửa. Bấm vào thửa đúng để đưa bản đồ tới đó.' + found.slice(0, 12).map((f, i) => '<div style="margin-top:6px"><button type="button" class="btn" data-ns="' + i + '">Thửa ' + f.p.thua + ' tờ ' + f.p.to + ' · ' + Number(f.p.dt).toLocaleString('vi-VN') + ' m² · ' + esc(f.ten) + '</button></div>').join('');
  kq._found = found;
};
$('#nsTimKq').addEventListener('click', e => {
  const b = e.target.closest('button[data-ns]'); if (!b) return;
  const f = $('#nsTimKq')._found[+b.dataset.ns];
  const c = L.latLngBounds(f.p.rings[0]).getCenter();
  $('#sdpNoSo').classList.remove('on');
  home.classList.remove('on');
  if (window.innerWidth <= 900 && G.showMobile) G.showMobile('map');
  G.map.flyTo(c, 18, { duration: 1.2 });
  setNext('bản đồ đã tới thửa ' + f.p.thua + ' tờ ' + f.p.to + '. Bấm «Khoanh vùng tay» rồi bấm từng góc thửa trên ảnh vệ tinh.');
});

function parseLatLng(s){
  s = String(s || '');
  let m = s.match(/@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/) || s.match(/[?&](?:q|ll|query|destination)=(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/) || s.match(/!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/) || s.match(/(-?\d{1,2}[.,]\d+)\s*[,; ]\s*(-?\d{2,3}[.,]\d+)/);
  if (!m) return null;
  let a = parseFloat(m[1].replace(',', '.')), b = parseFloat(m[2].replace(',', '.'));
  if (Math.abs(a) > 90 && Math.abs(b) <= 90) { const t = a; a = b; b = t; }
  if (Math.abs(a) > 90 || Math.abs(b) > 180) return null;
  return [a, b];
}
$('#nsDen').onclick = async () => {
  const s = $('#nsAddr').value.trim();
  if (!s) { $('#nsAddrKq').textContent = 'Hãy nhập địa chỉ, dán link Google Maps hoặc tọa độ.'; return; }
  let ll = parseLatLng(s);
  if (!ll && /^https?:\/\//.test(s)) { $('#nsAddrKq').textContent = 'Link rút gọn không chứa tọa độ. Hãy mở link đó, chép tọa độ (vd 10.762, 106.660) rồi dán vào đây.'; return; }
  if (!ll) {
    $('#nsAddrKq').textContent = 'Đang tìm địa chỉ…';
    try {
      const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=vn&q=' + encodeURIComponent(s), { headers: { 'Accept-Language': 'vi' } });
      const j = await r.json();
      if (j && j[0]) ll = [parseFloat(j[0].lat), parseFloat(j[0].lon)];
    } catch (e) {}
  }
  if (!ll) { $('#nsAddrKq').textContent = 'Chưa tìm thấy địa chỉ này. Hãy ghi rõ hơn (thêm xã, huyện, tỉnh) hoặc dán tọa độ.'; return; }
  home.classList.remove('on');
  G.map.setView(ll, 19);
  const vb = document.querySelector('#nenSeg button[data-nen="vetinh"]'); if (vb) vb.click();
  const kb = document.querySelector('#modes button[data-mode="khoanh"]'); if (kb) kb.click();
  if (window.innerWidth <= 900 && G.showMobile) G.showMobile('map');
  mode = 'khongso';
  confidence('thap');
  extraRow.style.display = '';
  setNext('bấm từng góc thửa trên ảnh vệ tinh, rồi bấm «Hoàn tất khoanh vùng».');
  toast('Đã đến vị trí. Bấm từng góc thửa trên ảnh vệ tinh, xong bấm «Hoàn tất khoanh vùng».');
};

const xong = $('#btnXongKhoanh');
if (xong) xong.addEventListener('click', () => setTimeout(() => {
  if (G.S.pts.length >= 3 && mode === 'khongso') {
    confidence('thap');
    extraRow.style.display = '';
    setNext('xem diện tích và lớp quy hoạch chồng lên thửa, rồi bấm «Xuất / Chia sẻ».');
  }
}, 150));

const openRes = document.createElement('button');
openRes.className = 'btn sm'; openRes.textContent = 'Xuất / Chia sẻ';
openRes.onclick = () => {
  if (!(G.S.pts && G.S.pts.length >= 3)) { toast('Chưa có thửa. Hãy tải sổ hoặc khoanh thửa trước.'); return; }
  $('#sdpPanel').classList.add('on');
  extraRow.style.display = '';
  if (!$('#sdpConf').dataset.kind) confidence('vua');
};
nextBar.appendChild(openRes);

setTimeout(() => {
  if (!loadShared()) { home.classList.add('on'); setNext('chọn loại hồ sơ ở màn hình đầu, hoặc thả file sổ vào ô «thả file».'); }
}, 400);


// --- kinh tuyến trục theo tỉnh đọc trên sổ ---
function sdpNorm(t){
  return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/đ/g, 'd').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
}
function pickMeridian(res){
  if (!res || !res.info || !G.setProvince || !window.GNHA_DATA) return;
  const text = sdpNorm((res.info.tinh || '') + ' ' + (res.info.diachi || ''));
  if (!text) return;
  const list = window.GNHA_DATA.kinh_tuyen.cu;
  let best = null;
  for (const r of list) {
    const nm = sdpNorm(r[0].replace(/^TP\.\s*/, ''));
    if (nm.length >= 4 && text.includes(nm) && (!best || nm.length > best.len)) best = { name: r[0], len: nm.length, cm: r[2] };
  }
  if (!best && /ho chi minh|tphcm|sai gon/.test(text)) best = { name: 'TP. Hồ Chí Minh', cm: "105°45'" };
  if (!best) return;
  G.setProvince('cu', best.name);
  const note = document.getElementById('sdpKttNote') || (() => { const d = document.createElement('div'); d.id = 'sdpKttNote'; d.style.cssText = 'margin:6px 0;font-weight:600;color:#0f2a4a'; const host = document.getElementById('sdpInfo') || document.getElementById('ocrInfo'); if (host) host.after(d); return d; })();
  note.textContent = 'Kinh tuyến trục tự chọn theo địa chỉ: ' + best.name + ' — ' + best.cm + '.';
  window.GNHA_SDP_KTT = best;
}
const infoObs = document.getElementById('ocrInfo');
if (infoObs) new MutationObserver(() => { const res = window.GNHA_SDP_LAST; if (res && res !== infoObs.__kttFor) { infoObs.__kttFor = res; setTimeout(() => pickMeridian(res), 50); } }).observe(infoObs, { childList: true, subtree: true, characterData: true });

// --- khoanh tay trên ảnh vệ tinh: chỉnh tỷ lệ theo chiều dài cạnh ---
(function(){
  const anchor = document.getElementById('btnXongKhoanh');
  if (!anchor) return;
  const box = document.createElement('div');
  box.id = 'sdpTraceBox';
  box.style.cssText = 'margin-top:8px;padding:8px;border:1px solid #ccd5df;border-radius:8px;background:#fff';
  box.innerHTML = '<label><b>Chiều dài cạnh đã biết (m)</b>, theo thứ tự các góc đã khoanh, cách nhau bằng dấu cách:<br><input id="sdpTraceEdges" type="text" placeholder="ví dụ: 20,5 12 21 11,8" style="width:100%;font-size:1em;padding:6px;margin-top:4px"></label><div style="margin-top:6px"><button type="button" class="btn pri sdpBig" id="sdpTraceFit">Chỉnh tỷ lệ theo chiều dài cạnh</button></div><div id="sdpTraceRes" style="margin-top:6px"></div>';
  anchor.parentElement.after(box);
  document.getElementById('sdpTraceFit').onclick = () => {
    const out = document.getElementById('sdpTraceRes');
    const pts = G.S.pts;
    if (!pts || pts.length < 3) { out.textContent = 'Chưa có hình khoanh. Hãy khoanh thửa trên ảnh vệ tinh rồi bấm «Hoàn tất khoanh vùng».'; return; }
    const L = (document.getElementById('sdpTraceEdges').value.match(/\d+(?:[.,]\d+)?/g) || []).map(v => parseFloat(v.replace(',', '.'))).filter(v => v > 0);
    if (!L.length) { out.textContent = 'Hãy nhập chiều dài các cạnh, ví dụ: 20,5 12 21 11,8'; return; }
    const n = pts.length;
    const E = pts.map((p, i) => { const q = pts[(i + 1) % n]; return Math.hypot(q.x - p.x, q.y - p.y); });
    let s;
    if (L.length === n) {
      let best = null;
      for (const rev of [false, true]) {
        const LL = rev ? L.slice().reverse() : L.slice();
        for (let sh = 0; sh < n; sh++) {
          let num = 0, den = 0;
          for (let i = 0; i < n; i++) { const l = LL[(i + sh) % n]; num += E[i] * l; den += E[i] * E[i]; }
          const ss = num / den;
          let err = 0;
          for (let i = 0; i < n; i++) { const l = LL[(i + sh) % n]; err += Math.pow(E[i] * ss - l, 2); }
          if (!best || err < best.err) best = { s: ss, err };
        }
      }
      s = best.s;
    } else {
      s = L.reduce((a, b) => a + b, 0) / E.reduce((a, b) => a + b, 0);
    }
    const cx = pts.reduce((a, p) => a + p.x, 0) / n, cy = pts.reduce((a, p) => a + p.y, 0) / n;
    G.S.pts = pts.map(p => ({ ...p, x: +(cx + (p.x - cx) * s).toFixed(3), y: +(cy + (p.y - cy) * s).toFixed(3) }));
    G.S.origin = G.S.pts.map(p => ({ ...p }));
    G.refresh(true);
    const A = G.area(G.S.pts);
    out.innerHTML = 'Đã chỉnh tỷ lệ ×' + s.toFixed(3).replace('.', ',') + '. Diện tích sau chỉnh: <b>' + A.toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' m²</b>. Độ tin cậy: VỪA.';
    confidence('vua');
  };
})();

window.GNHA_SDP_EXTRA = { startFiles, chooseMode, shapeCanvas, jpegPdf };
})();
