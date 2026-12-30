/* v9: nền Gnhà mặc định + nút nền bật/tắt, logo Gnhà thay dải ghi nguồn, Dẫn đường tới điểm tiếp giáp đường */
(function(){
'use strict';
const map = window.GNHA_PRO && window.GNHA_PRO.map; if (!map) return;
const $ = s => document.querySelector(s);

/* ---------- Nền bản đồ ---------- */
if (map.attributionControl) map.attributionControl.setPrefix(false);
const seg = $('#nenSeg');
if (seg) {
  const hy = seg.querySelector('button[data-nen="hybrid"]'); if (hy) { hy.style.display = ''; hy.textContent = 'Google'; hy.title = 'Ảnh Google (bấm lại để về Bản đồ Gnhà)'; }
  const vt = seg.querySelector('button[data-nen="vetinh"]'); if (vt) vt.title = 'Ảnh vệ tinh (bấm lại để về Bản đồ Gnhà)';
  // bấm lại nền bên thứ ba đang bật → quay về Bản đồ Gnhà (chỉ với cú bấm thật của người dùng)
  seg.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !e.isTrusted) return;
    const k = b.dataset.nen;
    if ((k === 'vetinh' || k === 'hybrid') && b.classList.contains('on')) {
      e.stopImmediatePropagation(); e.preventDefault();
      const g = seg.querySelector('button[data-nen="sang"]'); if (g) g.click();
    }
  }, true);
}
const logo = L.control({ position: 'bottomright' });
logo.onAdd = function(){ const d = L.DomUtil.create('div', 'v9logo'); d.innerHTML = '<span class="v9g">G</span><span>Bản đồ Gnhà</span>'; d.title = 'Bản đồ nền của Gnhà'; return d; };
logo.addTo(map);
function syncBase(){
  const tiles = []; map.eachLayer(l => { if (l instanceof L.TileLayer && map.hasLayer(l)) tiles.push(l); });
  const third = tiles.length > 0;
  if (document.body.classList.contains('v9third') !== third) document.body.classList.toggle('v9third', third);
  if (document.body.classList.contains('v9gnha') !== !third) document.body.classList.toggle('v9gnha', !third);
  const el = document.querySelector('.leaflet-control-attribution');
  if (el && third) {
    // chỉ giữ ghi nguồn của nhà cung cấp đang dùng, bỏ tiền tố Leaflet
    el.querySelectorAll('a[href*="leafletjs"], .leaflet-attribution-flag').forEach(a => a.remove());
  }
  // điện thoại: thẻ «Thông tin thửa & công cụ» mở ra thì ẩn logo để không đè lên nút trong thẻ
  const lg = document.querySelector('.v9logo');
  if (lg) {
    let hide = false;
    if (window.innerWidth <= 900) {
      const info = document.getElementById('info');
      if (info && info.offsetParent) {
        const prev = lg.style.visibility; lg.style.visibility = '';
        const a = lg.getBoundingClientRect(); const b = info.getBoundingClientRect();
        hide = a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
        if (!hide) lg.style.visibility = prev;
      }
    }
    lg.style.visibility = hide ? 'hidden' : '';
  }
}
// không nghe layeradd: lớp QHPK được vẽ lại liên tục, nghe sẽ làm treo trang
setInterval(syncBase, 1000); syncBase();

/* ---------- Dẫn đường ---------- */
const QHPK_BASE = (window.GNHA_QHPK_BASE || 'https://phanquangthang1978-eng.github.io/gnha-qhpk-tiles/');
let ldRoads = null;
function dec(o, arrs){ return arrs; }
async function sampleRoads(){
  if (ldRoads) return ldRoads;
  try {
    const o = await fetch('data/hc/long_dien.json').then(r => r.json());
    const out = [];
    o.qhpk.forEach(q => {
      const k = q[0] || '', ten = q[1] || '';
      if (!(k === 'DGT' || k === 'DHT' || /giao thông/i.test(ten))) return;
      const rs = q[4].map(arr => { const r = []; let x = 0, y = 0; for (let i = 0; i < arr.length; i += 2) { x += arr[i]; y += arr[i + 1]; r.push([o.ox + x / 1e6, o.oy + y / 1e6]); } return r; });
      out.push(rs);
    });
    const all = out.flat(2);
    const bb = all.length ? [Math.min(...all.map(c => c[0])), Math.min(...all.map(c => c[1])), Math.max(...all.map(c => c[0])), Math.max(...all.map(c => c[1]))] : null;
    ldRoads = { roads: out, bb };
  } catch(e) { ldRoads = { roads: [], bb: null }; }
  return ldRoads;
}
let idxP = null;
const tcache = {};
async function tileRoads(ll){
  try {
    if (!idxP) idxP = fetch(QHPK_BASE + 'index.json').then(r => r.ok ? r.json() : []).catch(() => []);
    const idx = await idxP;
    const hits = idx.filter(p => ll.some(c => c[0] >= p.bbox[0] - 0.002 && c[0] <= p.bbox[2] + 0.002 && c[1] >= p.bbox[1] - 0.002 && c[1] <= p.bbox[3] + 0.002));
    const roads = [];
    for (const hit of hits) {
      const lngs = ll.map(p => p[0]), lats = ll.map(p => p[1]);
      const C = 0.01;
      for (let x = Math.floor((Math.min(...lngs) - 0.001) / C); x <= Math.floor((Math.max(...lngs) + 0.001) / C); x++)
        for (let y = Math.floor((Math.min(...lats) - 0.001) / C); y <= Math.floor((Math.max(...lats) + 0.001) / C); y++) {
          const id = hit.dir + '/' + x + '_' + y;
          if (!(id in tcache)) tcache[id] = fetch(QHPK_BASE + id + '.json.gz').then(async r => {
            if (!r.ok) return null; const u = new Uint8Array(await r.arrayBuffer());
            if (u[0] === 0x1f && u[1] === 0x8b) { const ds = new DecompressionStream('gzip'); return JSON.parse(await new Response(new Blob([u]).stream().pipeThrough(ds)).text()); }
            return JSON.parse(new TextDecoder().decode(u));
          }).catch(() => null);
          const t = await tcache[id]; if (!t) continue;
          t.f.forEach(f => {
            if (!(f.k === 'DGT' || f.k === 'DHT' || /giao thông/i.test(f.t || ''))) return;
            f.g.forEach(poly => roads.push(poly.map(r => { const rr = []; let px = 0, py = 0; for (let i = 0; i < r.length; i += 2) { px += r[i]; py += r[i + 1]; rr.push([px / 1e6, py / 1e6]); } return rr; })));
          });
        }
    }
    return roads;
  } catch(e) { return []; }
}
function distPtSeg(p, a, b, kx){
  const px = p[0] * kx, py = p[1], ax = a[0] * kx, ay = a[1], bx = b[0] * kx, by = b[1];
  const dx = bx - ax, dy = by - ay; const L2 = dx * dx + dy * dy;
  let t = L2 ? ((px - ax) * dx + (py - ay) * dy) / L2 : 0; t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
function inRingLL(p, r){ let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const xi = r[i][0], yi = r[i][1], xj = r[j][0], yj = r[j][1]; if (((yi > p[1]) !== (yj > p[1])) && (p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi)) c = !c; } return c; }
function distToRoad(p, poly, kx){
  if (inRingLL(p, poly[0])) return 0;
  let d = Infinity;
  poly.forEach(r => { for (let i = 0, j = r.length - 1; i < r.length; j = i++) d = Math.min(d, distPtSeg(p, r[j], r[i], kx)); });
  return d;
}
async function accessPoint(){
  const G = window.GNHA_PRO; const P = G.S.pts.filter(p => isFinite(p.x) && isFinite(p.y));
  if (!P.length) return null;
  const ll = P.map(p => { const w = G.toWGS(p); return [w[0], w[1]]; }); // [lng, lat]
  const cen = [ll.reduce((a, b) => a + b[1], 0) / ll.length, ll.reduce((a, b) => a + b[0], 0) / ll.length];
  let roads = [];
  const ld = await sampleRoads();
  const c0 = ll[0];
  if (ld.bb && c0[0] >= ld.bb[0] && c0[0] <= ld.bb[2] && c0[1] >= ld.bb[1] && c0[1] <= ld.bb[3]) roads = ld.roads;
  else roads = await tileRoads(ll);
  if (!roads.length) return { ll: cen, kind: 'tam' };
  const kx = Math.cos(cen[0] * Math.PI / 180);
  let best = null, bd = Infinity;
  ll.forEach((v, i) => { let d = Infinity; roads.forEach(poly => { if (poly.length && poly[0].length) d = Math.min(d, distToRoad(v, poly, kx)); }); if (d < bd - 1e-12) { bd = d; best = i; } });
  // xa đường quá 60 m thì coi như không tiếp giáp đường → dùng tâm
  if (best == null || bd * 111320 > 60) return { ll: cen, kind: 'tam' };
  return { ll: [ll[best][1], ll[best][0]], kind: 'duong', idx: best + 1, d: bd * 111320 };
}
function gLink(ll){ return 'https://www.google.com/maps/dir/?api=1&destination=' + ll[0].toFixed(7) + ',' + ll[1].toFixed(7); }
function aLink(ll){ return 'https://maps.apple.com/?daddr=' + ll[0].toFixed(7) + ',' + ll[1].toFixed(7); }
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isMobile = isIOS || /Android|Mobile/i.test(navigator.userAgent) || window.innerWidth <= 900;
function openUrl(u){
  if (isMobile) { window.location.href = u; return; }
  const w = window.open(u, '_blank', 'noopener'); if (!w) window.location.href = u;
}
function parcelName(){ return String(window.GNHA_PRO.S.name || 'Thửa đất').trim(); }
let menu = null;
function closeMenu(){ if (menu) { menu.remove(); menu = null; } }
async function shareRoute(ap){
  const url = gLink(ap.ll);
  const text = parcelName() + ' – đường đi: ' + url;
  if (navigator.share) {
    try { await navigator.share({ title: 'Đường đi tới ' + parcelName(), text: parcelName() + ' – đường đi:', url }); return 'shared'; } catch(e) { if (e && e.name === 'AbortError') return 'cancel'; }
  }
  try { await navigator.clipboard.writeText(text); toast9('Đã chép đường đi (kèm link Google Maps). Mở Zalo và dán để gửi.'); return 'copied'; }
  catch(e) { window.prompt('Chép đường đi để gửi qua Zalo:', text); return 'prompt'; }
}
function toast9(t){ try { if (typeof window.toast === 'function') { window.toast(t); return; } } catch(e){} const d = document.createElement('div'); d.className = 'v9toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 3500); }
function showMenu(btn, ap){
  closeMenu();
  menu = document.createElement('div'); menu.id = 'v9DanMenu';
  const where = ap.kind === 'duong' ? 'Điểm đến: góc ' + ap.idx + ' của thửa, sát đường (cách đường ~' + ap.d.toFixed(1).replace('.', ',') + ' m)' : 'Điểm đến: tâm thửa (không thấy đường quy hoạch sát thửa)';
  menu.innerHTML = '<div class="v9where">' + where + '</div>'
    + '<button type="button" data-a="g">🧭 Mở Google Maps' + (isMobile ? ' (ứng dụng)' : '') + '</button>'
    + (isIOS ? '<button type="button" data-a="a">🗺 Mở Apple Maps</button>' : '')
    + '<button type="button" data-a="z">💬 Gửi đường đi qua Zalo</button>'
    + '<button type="button" data-a="x" class="v9x">Đóng</button>';
  document.body.appendChild(menu);
  const r = btn.getBoundingClientRect();
  const mw = menu.offsetWidth, mh = menu.offsetHeight;
  let left = Math.min(window.innerWidth - mw - 8, Math.max(8, r.left));
  let top = r.top - mh - 6; if (top < 8) top = Math.min(window.innerHeight - mh - 8, r.bottom + 6);
  menu.style.left = left + 'px'; menu.style.top = top + 'px';
  menu.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'g') openUrl(gLink(ap.ll));
    else if (a === 'a') openUrl(aLink(ap.ll));
    else if (a === 'z') { const s = await shareRoute(ap); menu && (menu.dataset.share = s); if (s !== 'shared') closeMenu(); return; }
    closeMenu();
  };
}
document.addEventListener('click', e => { if (menu && !menu.contains(e.target) && !(e.target.closest && e.target.closest('#btnDanDuong'))) closeMenu(); }, true);
const dd = $('#btnDanDuong');
if (dd) {
  dd.textContent = '🧭 Dẫn đường';
  dd.onclick = async e => {
    e.preventDefault();
    if (menu) { closeMenu(); return; }
    const ap = await accessPoint();
    if (!ap) { toast9('Chưa có thửa'); return; }
    window.__v9LastAccess = ap;
    showMenu(dd, ap);
  };
}
window.GNHA_V9 = { accessPoint, gLink, aLink };
})();
