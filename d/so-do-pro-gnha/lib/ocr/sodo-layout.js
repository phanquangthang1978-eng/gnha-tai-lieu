(function(){
'use strict';
const map = window.GNHA_PRO && window.GNHA_PRO.map;
if (!map) return;

// ---------- Bố cục: bản đồ nằm dưới công cụ, rộng hết trang ----------
const css = document.createElement('style');
css.textContent = [
'html,body{height:auto!important;overflow:auto!important}',
'#app{display:block!important;height:auto!important;padding-bottom:44px}',
'main{display:block!important;overflow:visible!important}',
'#left{width:auto!important;overflow:visible!important;border-right:0!important;display:block!important}',
'#mapwrap{position:relative!important;width:auto!important;height:78vh!important;min-height:460px!important;display:block!important;margin:10px 6px 0;border:1px solid #d5dde6;border-radius:10px;overflow:hidden}',
'.mtabs{display:none!important}',
'#sdpToolBar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#fff;border-bottom:2px solid #d4a017;padding:8px 12px;font-size:17px}',
'#sdpToolBar a,#sdpToolBar button{font-size:17px;min-height:44px;padding:6px 16px;border-radius:10px;border:2px solid #0f2a4a;background:#fff;color:#0f2a4a;text-decoration:none;display:inline-flex;align-items:center;font-weight:600}',
'#sdpToolBar button.pri{background:#0f2a4a;color:#fff}',
'#sdpFeat{position:fixed;inset:0;z-index:7200;background:rgba(10,25,45,.55);display:none;overflow:auto;padding:20px}',
'#sdpFeat.on{display:block}',
'#sdpFeat .box{max-width:1050px;margin:0 auto;background:#fff;border-radius:14px;padding:18px 20px;font-size:17px;color:#1b2836}',
'#sdpFeat h2{margin:0 0 6px;color:#0f2a4a}',
'.sdpFeatItem{border:1px solid #dde4ec;border-radius:10px;padding:10px 12px;margin:8px 0}',
'.sdpFeatItem b{color:#0f2a4a;font-size:1.1em}',
'.sdpFeatItem video{width:100%;max-width:640px;border-radius:8px;margin-top:6px;background:#000}',
'#drop.sdpBigDrop{min-height:190px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;border:4px dashed #0f2a4a!important;background:#eef5ff!important;border-radius:16px;font-size:22px;font-weight:700;color:#0f2a4a;text-align:center;padding:18px;cursor:pointer}',
'#drop.sdpBigDrop small{font-size:17px;font-weight:400;color:#22303f}',
'#drop.sdpBigDrop .btn{font-size:19px!important;min-height:50px;padding:8px 22px!important}',
'#btnOCR{font-size:20px!important;min-height:54px;padding:8px 24px!important}',
'.sdpGuideBtn{font-size:16px!important;min-height:42px;padding:6px 12px!important;border-radius:10px;margin-top:8px}',
'#sdpVidModal{position:fixed;inset:0;z-index:7400;background:rgba(10,25,45,.75);display:none;align-items:center;justify-content:center;padding:14px}',
'#sdpVidModal.on{display:flex}',
'#sdpVidModal .vb{background:#fff;border-radius:12px;padding:12px;max-width:1100px;width:100%}',
'#sdpVidModal video{width:100%;max-height:78vh;background:#000;border-radius:8px}',
'#sdpVidModal h3{margin:0 0 8px;color:#0f2a4a;font-size:20px}',
'.sdpTinhLbl{background:transparent;border:0;box-shadow:none;color:#1d3557;font-weight:700;text-align:center;white-space:nowrap;text-shadow:0 0 3px #fff,0 0 3px #fff,0 0 4px #fff;pointer-events:none}',
'.sdpTinhLbl span{display:inline-block;transform:translate(-50%,-50%)}',
'#sdpTinhSeg{display:flex;gap:4px;align-items:center}',
'#sdpTinhSeg button{border:1px solid #0f2a4a;background:#fff;border-radius:6px;padding:3px 8px;font-size:12.5px}',
'#sdpTinhSeg button.on{background:#0f2a4a;color:#fff}',
'.leaflet-container{background:#e8f1f8}',
'@media (max-width:760px){#mapwrap{height:70vh!important;min-height:380px!important}#drop.sdpBigDrop{font-size:19px;min-height:160px}}'
].join('\n');
document.head.appendChild(css);

// ---------- Thanh trên cùng của trang công cụ ----------
const bar = document.createElement('div');
bar.id = 'sdpToolBar';
bar.innerHTML = '<a href="./" id="sdpBackHome">← Trang chủ</a><button type="button" class="pri" id="sdpFeatBtn">❔ Hướng dẫn tính năng</button><span style="color:#3b4a5a">Bấm «Hướng dẫn tính năng» để xem từng công cụ làm gì và cho ra kết quả gì.</span>';
const app = document.getElementById('app');
app.insertBefore(bar, app.firstChild);

// ---------- Hộp video ----------
const vm = document.createElement('div');
vm.id = 'sdpVidModal';
vm.innerHTML = '<div class="vb"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h3 id="sdpVidTitle"></h3><button type="button" class="btn sdpBig" id="sdpVidClose">✕ Đóng</button></div><video id="sdpVid" controls playsinline preload="metadata"></video></div>';
document.body.appendChild(vm);
function openVideo(src, title){
  const v = document.getElementById('sdpVid');
  document.getElementById('sdpVidTitle').textContent = title;
  v.src = src; vm.classList.add('on'); v.play().catch(() => {});
}
function closeVideo(){ const v = document.getElementById('sdpVid'); v.pause(); vm.classList.remove('on'); }
document.getElementById('sdpVidClose').onclick = closeVideo;
vm.addEventListener('click', e => { if (e.target === vm) closeVideo(); });
window.GNHA_SDP_VIDEO = openVideo;

// ---------- Hướng dẫn tính năng ----------
const FEATS = [
  ['Đọc sổ', 'Tải file PDF hoặc ảnh chụp Sổ đỏ, bấm «Đọc Sổ đỏ (không cần khóa)». Máy tự đọc số thửa, tờ, diện tích, địa chỉ. Sổ có tọa độ thì tự vẽ thửa lên bản đồ. Sổ cũ chỉ có chiều dài cạnh thì hiện bảng cạnh và sơ đồ để bấm góc.', 'video/hd_socu.mp4'],
  ['Chấm góc trên sơ đồ', 'Với sổ cũ không có tọa độ: bấm lần lượt các góc thửa trên sơ đồ. Máy dựng lại hình thửa, tính diện tích và so với diện tích ghi trên sổ. Lệch quá 5% thì báo để kiểm lại.', 'video/hd_socu.mp4'],
  ['Dời thửa (ΔXY)', 'Kéo hình thửa trên bản đồ, hoặc nhập số mét dời theo hướng Bắc / Đông, để đưa thửa về đúng vị trí thực tế.', null],
  ['Khoanh vùng tay', 'Không có sổ: đến vị trí theo địa chỉ hoặc link bản đồ, chọn «Khoanh vùng tay», bấm từng góc thửa trên ảnh vệ tinh. Nếu biết chiều dài cạnh thì nhập vào để chỉnh đúng tỷ lệ.', 'video/hd_khongso.mp4'],
  ['2 chế độ màu quy hoạch', '«Chuẩn Bộ Xây dựng (TT16/2025/TT-BXD)» tô màu theo quy định. «Tông Gnhà dịu mắt» tô màu nhẹ hơn, dễ nhìn ảnh vệ tinh bên dưới.', null],
  ['Quy hoạch', 'Bật lớp quy hoạch để xem thửa nằm trên loại đất nào. Bấm vào thửa để xem ký hiệu và tên loại đất quy hoạch.', null],
  ['Cao độ', 'Xem cao độ mặt đất tại vị trí thửa, hiện ở thanh dưới cùng.', null],
  ['3D', 'Mở mô phỏng 3D 360° quanh thửa, có thể quay thành video.', null],
  ['Xuất file', 'Xuất thửa ra file DXF (AutoCAD, tọa độ VN2000), KML / GeoJSON (Google Earth), CSV (Excel) hoặc PDF ảnh.', null],
  ['Chia sẻ', 'Tạo link chia sẻ thửa. Gửi qua Zalo hoặc tin nhắn, người nhận mở link là thấy thửa.', null],
  ['Giỏ thửa đã lưu', 'Lưu nhiều thửa vào giỏ để xem lại, xuất chung một lần.', null]
];
const feat = document.createElement('div');
feat.id = 'sdpFeat';
feat.innerHTML = '<div class="box"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h2>Hướng dẫn tính năng</h2><button type="button" class="btn sdpBig" id="sdpFeatClose">✕ Đóng</button></div><p style="margin:4px 0 8px">Mỗi công cụ làm gì và anh/chị nhận được gì:</p>' +
  FEATS.map(f => '<div class="sdpFeatItem"><b>' + f[0] + '</b><div>' + f[1] + '</div>' + (f[2] ? '<div><button type="button" class="btn sdpGuideBtn" data-video="' + f[2] + '" data-title="' + f[0] + '">▶ Xem video</button></div>' : '') + '</div>').join('') +
  '<div class="sdpFeatItem"><b>Video theo từng trường hợp</b><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">' +
  '<button type="button" class="btn sdpGuideBtn" data-video="video/hd_toado.mp4" data-title="Có sổ, có tọa độ">▶ Có sổ, có tọa độ</button>' +
  '<button type="button" class="btn sdpGuideBtn" data-video="video/hd_socu.mp4" data-title="Sổ cũ chỉ có cạnh">▶ Sổ cũ chỉ có cạnh</button>' +
  '<button type="button" class="btn sdpGuideBtn" data-video="video/hd_khongso.mp4" data-title="Không có sổ">▶ Không có sổ</button>' +
  '<button type="button" class="btn sdpGuideBtn" data-video="video/hd_vetay.mp4" data-title="Sơ đồ vẽ tay / trích đo">▶ Sơ đồ vẽ tay</button><button type="button" class="btn sdpGuideBtn" data-video="video/hd_xuat.mp4" data-title="Xuất file">▶ Xuất file</button></div></div></div>';
document.body.appendChild(feat);
document.getElementById('sdpFeatBtn').onclick = () => feat.classList.add('on');
document.getElementById('sdpFeatClose').onclick = () => feat.classList.remove('on');
feat.addEventListener('click', e => {
  if (e.target === feat) feat.classList.remove('on');
  const b = e.target.closest('[data-video]');
  if (b) openVideo(b.dataset.video, 'Hướng dẫn: ' + b.dataset.title);
});

// ---------- Khu tải sổ to, rõ ----------
function bigDrop(){
  const d = document.getElementById('drop');
  if (!d || d.classList.contains('sdpBigDrop')) return;
  d.classList.add('sdpBigDrop');
  const inp = d.querySelector('input[type=file]');
  const prev = d.querySelector('#ocrPrev');
  const filesLbl = d.querySelector('#sdpFiles');
  d.innerHTML = '<div>📄 Thả file sổ vào đây hoặc bấm để chọn</div><small>PDF, ảnh chụp đều được. Chọn được nhiều file cùng lúc.</small><button type="button" class="btn pri" id="btnChonAnh">Chọn file sổ</button>';
  if (inp) d.appendChild(inp);
  if (filesLbl) d.appendChild(filesLbl); else { const f = document.createElement('div'); f.id = 'sdpFiles'; d.appendChild(f); }
  if (prev) d.appendChild(prev); else { const p = document.createElement('div'); p.id = 'ocrPrev'; d.appendChild(p); }
  const b = d.querySelector('#btnChonAnh');
  b.onclick = e => { e.stopPropagation(); if (inp) inp.click(); };
  d.onclick = e => { if (e.target.closest('#ocrPrev')) return; if (inp) inp.click(); };
}
bigDrop();
setTimeout(bigDrop, 800);

// nút xem hướng dẫn theo chế độ, trên màn hình chọn loại hồ sơ
const MODE_VID = { toado: ['video/hd_toado.mp4', 'Có sổ, có tọa độ'], canh: ['video/hd_socu.mp4', 'Sổ cũ chỉ có cạnh'], khongso: ['video/hd_khongso.mp4', 'Không có sổ'], vetay: ['video/hd_vetay.mp4', 'Sơ đồ vẽ tay / trích đo'] };
document.querySelectorAll('.sdpCard[data-mode]').forEach(card => {
  const m = MODE_VID[card.dataset.mode]; if (!m) return;
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'btn sdpGuideBtn'; b.textContent = '▶ Xem hướng dẫn';
  b.onclick = e => { e.stopPropagation(); e.preventDefault(); openVideo(m[0], 'Hướng dẫn: ' + m[1]); };
  card.appendChild(b);
});
const homeDrop = document.getElementById('sdpHomeDrop');
if (homeDrop) {
  const b = homeDrop.querySelector('b'), s = homeDrop.querySelector('span');
  if (b) b.textContent = '📄 Thả file sổ vào đây hoặc bấm để chọn';
  if (s) s.textContent = 'PDF, ảnh chụp đều được. Máy tự nhận biết loại sổ.';
  homeDrop.style.minHeight = '200px';
  homeDrop.style.borderWidth = '4px';
}
// nút hướng dẫn trên thanh dưới
const nb = document.getElementById('sdpNext');
if (nb) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'btn sm'; b.id = 'sdpNextGuide'; b.textContent = '▶ Xem hướng dẫn';
  b.onclick = () => feat.classList.add('on');
  nb.appendChild(b);
  const hb = document.getElementById('sdpHomeBtn');
  if (hb) { hb.textContent = 'Chọn loại hồ sơ'; }
}

// ---------- Bản đồ nền Gnhà + bản đồ tỉnh ----------
const PAL = ['#fdf3d8','#e3f0dc','#fbe4dc','#e4e8f6','#f7ead0','#e0f0ee','#f6e3ee','#eef0d9'];
let tinhMode = 'moi';
let tinhLayer = null, labelLayer = L.layerGroup().addTo(map), huyenLayer = null;
const cache = {};
const gnhaNen = L.layerGroup();
let baseKind = 'vetinh';

function hashName(s){ let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
function loadTinh(mode){
  const f = mode === 'moi' ? 'data/tinh_34.geojson' : 'data/tinh_63.geojson';
  if (cache[mode]) return Promise.resolve(cache[mode]);
  return fetch(f).then(r => r.json()).then(j => { cache[mode] = j; return j; });
}
function labelPoints(j){
  return j.features.map(ft => {
    const tmp = L.geoJSON(ft);
    let best = null, bestA = -1;
    tmp.eachLayer(l => {
      const ll = l.getLatLngs();
      const rings = Array.isArray(ll[0]) ? (Array.isArray(ll[0][0]) ? ll.map(p => p[0]) : ll) : [ll];
      rings.forEach(r => { let a = 0; for (let i = 0, k = r.length - 1; i < r.length; k = i++) a += (r[k].lng * r[i].lat - r[i].lng * r[k].lat); a = Math.abs(a / 2); if (a > bestA) { bestA = a; best = l.getBounds ? null : null; best = r; } });
    });
    let lat, lng;
    if (best) { const b = L.latLngBounds(best); const c = b.getCenter(); lat = c.lat; lng = c.lng; }
    else { const c = tmp.getBounds().getCenter(); lat = c.lat; lng = c.lng; }
    return { ten: ft.properties.ten_tinh, lat, lng };
  });
}
let labels = [];
function drawTinh(mode){
  return loadTinh(mode).then(j => {
    if (tinhLayer) gnhaNen.removeLayer(tinhLayer);
    if (tinhLayer && map.hasLayer(tinhLayer)) map.removeLayer(tinhLayer);
    tinhLayer = L.geoJSON(j, {
      interactive: false,
      style: ft => ({ color: '#7d8fa3', weight: 1, fillColor: PAL[hashName(ft.properties.ten_tinh) % PAL.length], fillOpacity: 0.85 })
    });
    labels = labelPoints(j);
    tinhMode = mode;
    applyZoom();
  });
}
function drawLabels(){
  labelLayer.clearLayers();
  const z = map.getZoom();
  if (z > 9 || !tinhLayer || !map.hasLayer(tinhLayer)) return;
  const size = map.getSize();
  const placed = [];
  const fs = z <= 5 ? (size.x < 600 ? 9 : 11) : (z <= 7 ? 12 : 13);
  const items = labels.map(p => { const pt = map.latLngToContainerPoint([p.lat, p.lng]); return { ...p, x: pt.x, y: pt.y, w: p.ten.length * fs * 0.56 + 4, h: fs + 3 }; }).sort((a, b) => b.lat - a.lat);
  items.forEach(it => {
    let dy = 0;
    const tries = [[0, 0]];
    for (let k = 1; k <= 4; k++) { tries.push([0, -k * it.h], [0, k * it.h], [it.w * 0.9, -k * it.h * 0.6], [-it.w * 0.9, k * it.h * 0.6], [it.w * 0.9, k * it.h * 0.6], [-it.w * 0.9, -k * it.h * 0.6]); }
    let dx = 0, found = false;
    for (const [tx, ty] of tries) {
      const x = it.x + tx, y = it.y + ty;
      const hit = placed.some(p => Math.abs(p.x - x) < (p.w + it.w) / 2 && Math.abs(p.y - y) < (p.h + it.h) / 2 + 1);
      if (!hit) { dx = tx; dy = ty; found = true; break; }
    }
    if (!found) { dx = 0; dy = 0; }
    placed.push({ x: it.x + dx, y: it.y + dy, w: it.w, h: it.h });
    const m = L.marker([it.lat, it.lng], { interactive: false, keyboard: false, icon: L.divIcon({ className: 'sdpTinhLbl', html: '<span style="font-size:' + fs + 'px;margin-top:' + dy + 'px;display:inline-block">' + it.ten + '</span>', iconSize: [0, 0] }) });
    labelLayer.addLayer(m);
  });
}
function applyZoom(){
  const z = map.getZoom();
  const showTinh = z <= 9;
  if (tinhLayer) {
    const want = showTinh || baseKind === 'gnha';
    if (want && !map.hasLayer(tinhLayer)) tinhLayer.addTo(map);
    if (!want && map.hasLayer(tinhLayer)) map.removeLayer(tinhLayer);
    const fade = z <= 8 ? 1 : (z === 9 ? 0.6 : 0.0);
    tinhLayer.setStyle(ft => ({ color: '#7d8fa3', weight: 1, fillColor: PAL[hashName(ft.properties.ten_tinh) % PAL.length], fillOpacity: (baseKind === 'gnha' ? 0.85 : 0.55) * (z <= 9 ? fade : 0.35), opacity: z <= 9 ? Math.max(fade, 0.3) : 0.45 }));
    if (tinhLayer.bringToBack && baseKind !== 'gnha') tinhLayer.bringToBack();
  }
  if (huyenLayer) {
    const want = baseKind === 'gnha' && z >= 8;
    if (want && !map.hasLayer(huyenLayer)) huyenLayer.addTo(map);
    if (!want && map.hasLayer(huyenLayer)) map.removeLayer(huyenLayer);
  }
  if (baseKind === 'gnha' && !map.hasLayer(gnhaNen)) gnhaNen.addTo(map);
  drawLabels();
}
fetch('data/huyen_ranh.geojson').then(r => r.json()).then(j => {
  huyenLayer = L.geoJSON(j, { interactive: false, style: { color: '#a9b6c4', weight: 0.6, fill: false } });
  applyZoom();
}).catch(() => {});

// thay nền sáng (bên thứ ba) bằng nền Gnhà tự dựng

const sangBtn = document.querySelector('#nenSeg button[data-nen="sang"]');
if (sangBtn) sangBtn.textContent = 'Bản đồ Gnhà';
const seg = document.getElementById('nenSeg');
if (seg) seg.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  setTimeout(() => {
    if (b.dataset.nen === 'sang') {
      baseKind = 'gnha';
      map.eachLayer(l => { if (l instanceof L.TileLayer) map.removeLayer(l); });
      gnhaNen.addTo(map);
    } else {
      baseKind = b.dataset.nen;
      if (map.hasLayer(gnhaNen)) map.removeLayer(gnhaNen);
    }
    applyZoom();
  }, 0);
});

// nút chuyển 34 / 63
const tseg = document.createElement('div');
tseg.className = 'card'; tseg.id = 'sdpTinhSeg';
tseg.innerHTML = '<span style="font-size:12px">Tỉnh:</span><button type="button" data-t="moi" class="on">34 tỉnh mới</button><button type="button" data-t="cu">63 tỉnh cũ</button>';
const maptop = document.querySelector('.maptop');
if (maptop) maptop.appendChild(tseg);
tseg.onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  tseg.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  drawTinh(b.dataset.t);
};

if (map.attributionControl) map.attributionControl.setPrefix(false);
map.on('zoomend moveend', applyZoom);
drawTinh('moi');
setTimeout(() => { map.invalidateSize(); if (map.getZoom() > 7 && !(window.GNHA_PRO.S.pts && window.GNHA_PRO.S.pts.length)) {} applyZoom(); }, 300);
})();
