/*! GnhaKhoi3D – khối 3D thửa đất trên nền bản đồ Gnhà (bản mẫu 02/01/2027).
 * Khối độc lập, gắn vào trang tra cứu pháp lý sau này: GnhaKhoi3D.mount(el, opts)
 * Lớp (dưới → trên): Nền Gnhà (cố định) → Vệ tinh (phủ, bật/tắt) → Đường & tên đường (bật/tắt, luôn trên vệ tinh) → khối nhà OSM → khối thửa → đường vào → tiện ích.
 * Dữ liệu đường, nhà: © OpenStreetMap contributors (ODbL), ngói vector OpenFreeMap. Không dùng hình Google.
 */
(function (W) {
  'use strict';
  var CAM = '#F37021', NAVY = '#14213D', KEM = '#FFF7EF';
  var STYLE = 'https://tiles.openfreemap.org/styles/liberty';
  var ICON = { truong: '🏫', cho: '🛒', yte: '🏥', ton: '⛪', hc: '🏛', kdc: '🏘', cong_vien: '🌳', ngan_hang: '🏦' };
  var MAU = { truong: '#2563EB', cho: '#16A34A', yte: '#DC2626', ton: '#7C3AED', hc: NAVY, kdc: '#64748B' };
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function getJSON(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function fmt(n, d) { return Number(n).toLocaleString('vi-VN', { maximumFractionDigits: d == null ? 0 : d, minimumFractionDigits: d || 0 }); }
  function centroid(ring) { var x = 0, y = 0, n = ring.length - 1; for (var i = 0; i < n; i++) { x += ring[i][0]; y += ring[i][1]; } return [x / n, y / n]; }
  function dM(a, b) { return Math.hypot((a[0] - b[0]) * 109300, (a[1] - b[1]) * 110574); }
  function bearing(a, b) { return (Math.atan2((b[0] - a[0]) * 109300, (b[1] - a[1]) * 110574) * 180 / Math.PI + 360) % 360; }
  function along(line, t) { // t 0..1 theo chiều dài
    var L = 0, seg = []; for (var i = 1; i < line.length; i++) { var d = dM(line[i - 1], line[i]); seg.push(d); L += d; }
    var s = t * L; for (i = 0; i < seg.length; i++) { if (s <= seg[i] || i === seg.length - 1) { var u = seg[i] ? Math.min(1, s / seg[i]) : 0; return { p: [line[i][0] + (line[i + 1][0] - line[i][0]) * u, line[i][1] + (line[i + 1][1] - line[i][1]) * u], b: bearing(line[i], line[i + 1]) }; } s -= seg[i]; }
  }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function lerpAng(a, b, t) { var d = ((b - a + 540) % 360) - 180; return a + d * t; }

  var CSS = '.gk3{position:relative;display:flex;flex-direction:column;height:100%;min-height:420px;background:' + KEM + ';font:16px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:' + NAVY + ';overflow:hidden;border-radius:14px}' +
    '.gk3 *{box-sizing:border-box}.gk3-map{position:relative;flex:1;min-height:0}.gk3-map .maplibregl-canvas{outline:0}' +
    '.gk3-top{position:absolute;top:10px;left:10px;right:10px;display:flex;gap:8px;align-items:flex-start;justify-content:space-between;z-index:3;pointer-events:none}.gk3-top>*{pointer-events:auto}' +
    '.gk3-brand{background:rgba(255,255,255,.95);border-radius:12px;padding:6px 12px;box-shadow:0 1px 6px rgba(0,0,0,.18);font-size:16px;line-height:1.25}.gk3-brand b{color:' + CAM + '}.gk3-brand small{display:block;font-size:16px;color:#475569}' +
    '.gk3-tools{display:flex;flex-direction:column;gap:8px}.gk3-ib{width:48px;height:48px;border:0;border-radius:50%;background:#fff;box-shadow:0 1px 6px rgba(0,0,0,.2);font-size:22px;cursor:pointer;display:flex;align-items:center;justify-content:center;position:relative}.gk3-ib.on{background:' + NAVY + ';color:#fff}' +
    '.gk3-ib[data-tip]:hover:after{content:attr(data-tip);position:absolute;right:56px;white-space:nowrap;background:' + NAVY + ';color:#fff;font-size:16px;padding:4px 10px;border-radius:8px}' +
    '.gk3-attr{position:absolute;right:6px;bottom:4px;z-index:2;font-size:11px;color:#334155;background:rgba(255,255,255,.7);padding:0 5px;border-radius:6px}.gk3-attr a{color:inherit}' +
    '.gk3-cards{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;padding:10px;background:' + KEM + ';flex:0 0 auto;scrollbar-width:none}.gk3-cards::-webkit-scrollbar{display:none}' +
    '.gk3-card{scroll-snap-align:start;flex:0 0 min(78%,300px);background:#fff;border-radius:14px;box-shadow:0 1px 5px rgba(20,33,61,.15);padding:10px 14px;cursor:pointer;border-top:4px solid ' + CAM + ';user-select:none;touch-action:pan-x}' +
    '.gk3-card h4{margin:0;font-size:17px;display:flex;align-items:center;gap:6px}.gk3-card h4 .ar{margin-left:auto;color:#94a3b8;font-size:16px}.gk3-card p{margin:2px 0 0;font-size:16px;color:#334155;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.gk3-card.khoa{border-top-color:' + NAVY + '}.gk3-card .tag{font-size:16px;font-weight:700;color:' + CAM + '}' +
    '.gk3-sheet{position:absolute;left:0;right:0;bottom:0;z-index:6;background:#fff;border-radius:18px 18px 0 0;box-shadow:0 -4px 18px rgba(0,0,0,.2);max-height:72%;display:flex;flex-direction:column;transform:translateY(105%);transition:transform .25s}.gk3-sheet.mo{transform:none}' +
    '.gk3-sh-h{display:flex;align-items:center;gap:8px;padding:6px 10px 6px 16px;border-bottom:1px solid #eef2f7;touch-action:none}.gk3-sh-h b{flex:1;font-size:18px}.gk3-grab{position:absolute;top:5px;left:50%;width:44px;height:5px;margin-left:-22px;border-radius:3px;background:#cbd5e1}' +
    '.gk3-sh-h button{width:44px;height:44px;border:0;border-radius:50%;background:#f1f5f9;font-size:18px;cursor:pointer}.gk3-sh-b{overflow:auto;padding:12px 16px 16px;font-size:16px}.gk3-sh-b table{width:100%;border-collapse:collapse}.gk3-sh-b td{padding:6px 4px;border-bottom:1px solid #f1f5f9;vertical-align:top}.gk3-sh-b td:last-child{text-align:right;font-weight:700;white-space:nowrap;padding-left:10px}' +
    '.gk3-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:48px;padding:0 18px;border:0;border-radius:12px;background:' + CAM + ';color:#fff;font:700 16px system-ui;cursor:pointer;text-decoration:none}.gk3-btn.n{background:' + NAVY + '}.gk3-btn.g{background:#f1f5f9;color:' + NAVY + '}' +
    '.gk3-note{font-size:16px;color:#64748b;margin-top:6px}.gk3-badge{display:inline-block;background:' + NAVY + ';color:#fff;border-radius:999px;padding:2px 10px;font-size:16px;font-weight:700}' +
    '.gk3-pop .maplibregl-popup-content{font:700 16px system-ui;color:' + NAVY + ';padding:6px 12px;border-radius:10px}' +
    '.gk3-video{position:absolute;inset:0;z-index:5;background:#000;display:none}.gk3-video.mo{display:block}.gk3-video video{width:100%;height:100%;object-fit:contain;background:#F6F1EA}.gk3-video button{position:absolute;right:10px;bottom:10px}' +
    '.gk3-photos{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.gk3-photos img{width:88px;height:88px;object-fit:cover;border-radius:10px}' +
    '.gk3.quay .gk3-cards,.gk3.quay .gk3-tools,.gk3.quay .gk3-sheet{display:none}.gk3.quay{border-radius:0}' +
    '.gk3-legend{position:absolute;left:10px;bottom:10px;z-index:3;display:none;gap:10px;background:rgba(255,255,255,.93);border-radius:12px;padding:8px 14px;font:700 16px system-ui;align-items:center}.gk3.quay .gk3-legend{display:flex}.gk3-legend i{display:inline-block;width:26px;height:6px;border-radius:3px;margin-right:6px;vertical-align:middle}';

  function mount(root, o) {
    o = o || {};
    var base = o.base || '';
    if (!document.getElementById('gk3-css')) { var st = el('style'); st.id = 'gk3-css'; st.textContent = CSS; document.head.appendChild(st); }
    root.innerHTML = '';
    var box = el('div', 'gk3' + (o.quay ? ' quay' : '')); root.appendChild(box);
    var mapEl = el('div', 'gk3-map'); box.appendChild(mapEl);
    var top = el('div', 'gk3-top'); mapEl.appendChild(top);
    var brand = el('div', 'gk3-brand', '<b>Gnhà</b> · ' + (o.tieuDe || 'Thửa đất 3D') + '<small>' + (o.phuDe || '') + '</small>'); top.appendChild(brand);
    var tools = el('div', 'gk3-tools'); top.appendChild(tools);
    var attr = el('div', 'gk3-attr', '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'); mapEl.appendChild(attr);
    var legend = el('div', 'gk3-legend', '<span><i style="background:' + CAM + '"></i>Thửa</span><span><i style="background:#0EA5E9"></i>Đường vào (OSM)</span><span><i style="background:repeating-linear-gradient(90deg,#0EA5E9 0 6px,transparent 6px 10px)"></i>Đoạn ước tính</span>'); mapEl.appendChild(legend);
    var cards = el('div', 'gk3-cards'); box.appendChild(cards);
    var sheet = el('div', 'gk3-sheet', '<div class="gk3-sh-h"><span class="gk3-grab"></span><b></b><button type="button" aria-label="Thu gọn">▼</button></div><div class="gk3-sh-b"></div>'); box.appendChild(sheet);
    var vbox = el('div', 'gk3-video'); mapEl.appendChild(vbox);
    var S = { map: null, thua: null, c: null, duongVao: null, poi: [], anh: [], gps: null };

    function openSheet(title, html) { sheet.querySelector('b').textContent = title; sheet.querySelector('.gk3-sh-b').innerHTML = ''; var b = sheet.querySelector('.gk3-sh-b'); if (typeof html === 'string') b.innerHTML = html; else b.appendChild(html); sheet.classList.add('mo'); }
    function closeSheet() { sheet.classList.remove('mo'); }
    sheet.querySelector('.gk3-sh-h button').onclick = closeSheet;
    (function () { var y0 = null; var h = sheet.querySelector('.gk3-sh-h'); h.addEventListener('pointerdown', function (e) { y0 = e.clientY; }); h.addEventListener('pointerup', function (e) { if (y0 != null && e.clientY - y0 > 30) closeSheet(); y0 = null; }); })();

    function addCard(key, icon, title, line, body, khoa) {
      var c = el('div', 'gk3-card' + (khoa ? ' khoa' : ''), '<h4>' + icon + ' ' + title + '<span class="ar">▲</span></h4><p>' + line + '</p>');
      c.dataset.k = key; var y0 = null;
      c.addEventListener('pointerdown', function (e) { y0 = e.clientY; });
      c.addEventListener('pointerup', function (e) { var dy = y0 == null ? 0 : e.clientY - y0; y0 = null; if (dy > 30) { closeSheet(); return; } openSheet(icon + ' ' + title, typeof body === 'function' ? body() : body); });
      cards.appendChild(c); return c;
    }
    function ib(icon, tip, fn, on) { var b = el('button', 'gk3-ib' + (on ? ' on' : ''), icon); b.type = 'button'; b.dataset.tip = tip; b.setAttribute('aria-label', tip); b.onclick = function () { fn(b); }; tools.appendChild(b); return b; }

    var ready = Promise.all([
      getJSON(o.thua), o.duongVao ? getJSON(o.duongVao) : null, o.duongOsm ? getJSON(o.duongOsm) : null,
      (o.poiApi ? fetch(o.poiApi).then(function (r) { if (!r.ok) throw 0; return r.json(); }) : Promise.reject(0)).catch(function () { return o.poiTinh ? getJSON(o.poiTinh) : { ket_qua: [] }; }),
      getJSON(STYLE)
    ]).then(function (R) {
      S.thua = R[0]; S.duongVao = R[1]; S.duongOsm = R[2];
      var ring = S.thua.features[0].geometry.coordinates[0]; S.c = centroid(ring);
      S.poi = (R[3].ket_qua || []).filter(function (p) { return p.loai !== 'kdc'; }).slice(0, 10);
      var style = gnhaStyle(R[4]);
      var map = S.map = new maplibregl.Map({ container: mapEl, style: style, center: S.c, zoom: 17.6, pitch: 55, bearing: -20, maxPitch: 75, attributionControl: false, preserveDrawingBuffer: !!o.quay, fadeDuration: 0, canvasContextAttributes: { antialias: true } });
      W.__gk3map = map;
      return new Promise(function (ok) { map.on('load', function () { addLayers(); ok(S); }); });
    });

    function gnhaStyle(s) {
      // Nền Gnhà: tô lại dữ liệu OSM theo tông Gnhà; bỏ nhãn điểm (POI) của ngói để chỉ hiện tiện ích Gnhà.
      var keep = [], roads = [];
      s.layers.forEach(function (l) {
        if (/^poi|natural_earth|aerialway|airport|label_country|label_state|highway-shield|road_shield|one_way/.test(l.id)) return;
        if (l.id === 'building-3d') return; // dựng lại bên dưới với màu Gnhà
        if (l.id === 'background') l.paint = { 'background-color': '#F6F1EA' };
        if (l.id === 'building') { l.paint = { 'fill-color': '#E7DED2', 'fill-outline-color': '#D6CBBD' }; }
        if (l.id === 'water') l.paint['fill-color'] = '#A9D3EE';
        if (/^landuse_residential/.test(l.id)) l.paint = { 'fill-color': '#F1EBE2' };
        if (l['source-layer'] === 'transportation' || l['source-layer'] === 'transportation_name' || (l.type === 'symbol' && l['source-layer'] === 'place')) { l.metadata = { gk3: 'duong' }; roads.push(l); return; }
        keep.push(l);
      });
      // Tăng cỡ chữ tên đường ≥16px, chữ navy viền trắng
      roads.forEach(function (l) { if (l.type === 'symbol') { l.layout['text-size'] = l['source-layer'] === 'place' ? 18 : 17; l.paint = { 'text-color': NAVY, 'text-halo-color': '#fff', 'text-halo-width': 2.2 }; l.layout['text-font'] = ['Noto Sans Bold']; if (l['source-layer'] === 'transportation_name') l.layout['text-field'] = ['coalesce', ['get', 'name'], ['get', 'name:latin']]; } });
      s.layers = keep; s.__roads = roads;
      s.sources.vetinh = { type: 'raster', tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'], tileSize: 256, maxzoom: 19 };
      s.layers.push({ id: 'gk3-vetinh', type: 'raster', source: 'vetinh', layout: { visibility: 'none' }, paint: { 'raster-opacity': 0.92 } });
      s.layers = s.layers.concat(roads);
      return s;
    }

    function addLayers() {
      var map = S.map;
      if (S.duongVao) {
        map.addSource('dv', { type: 'geojson', data: S.duongVao });
        mkArrow(map); map.addLayer({ id: 'gk3-dv-vien', type: 'line', source: 'dv', filter: ['==', ['get', 'loai'], 'osm'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#fff', 'line-width': 14 } });
        map.addLayer({ id: 'gk3-dv', type: 'line', source: 'dv', filter: ['==', ['get', 'loai'], 'osm'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#0284C7', 'line-width': 10 } });
        map.addLayer({ id: 'gk3-dv-uoc', type: 'line', source: 'dv', filter: ['==', ['get', 'loai'], 'uoc'], paint: { 'line-color': '#0EA5E9', 'line-width': 6, 'line-dasharray': [1.2, 1] } });
        map.addLayer({ id: 'gk3-dv-mui', type: 'symbol', source: 'dv', filter: ['==', ['get', 'loai'], 'osm'], layout: { 'symbol-placement': 'line', 'symbol-spacing': 90, 'icon-image': 'gk3-mui', 'icon-size': 1, 'icon-rotation-alignment': 'map', 'icon-allow-overlap': true } });
        map.addLayer({ id: 'gk3-dv-uoc-ten', type: 'symbol', source: 'dv', filter: ['==', ['get', 'loai'], 'uoc'], layout: { 'symbol-placement': 'line-center', 'text-field': 'đoạn ước tính', 'text-font': ['Noto Sans Bold'], 'text-size': 16, 'text-offset': [0, -1], 'text-allow-overlap': true }, paint: { 'text-color': '#0369A1', 'text-halo-color': '#fff', 'text-halo-width': 2 } });
        var st0 = S.duongVao.features[0].geometry.coordinates[1];
        map.addSource('dv-dau', { type: 'geojson', data: { type: 'Feature', geometry: { type: 'Point', coordinates: st0 }, properties: { t: 'Đầu hẻm' } } });
        map.addLayer({ id: 'gk3-dv-dau', type: 'symbol', source: 'dv-dau', layout: { 'text-field': '🚩 Đầu hẻm', 'text-font': ['Noto Sans Bold'], 'text-size': 17, 'text-anchor': 'bottom', 'text-offset': [0, -0.6], 'text-allow-overlap': true }, paint: { 'text-color': '#0369A1', 'text-halo-color': '#fff', 'text-halo-width': 2.4 } });
      }
      map.addLayer({ id: 'gk3-nha', type: 'fill-extrusion', source: 'openmaptiles', 'source-layer': 'building', minzoom: 14,
        paint: { 'fill-extrusion-color': '#E9E2D8', 'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 7], 'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0], 'fill-extrusion-opacity': 0.82 } });
      map.addSource('thua', { type: 'geojson', data: S.thua });
      map.addLayer({ id: 'gk3-thua-nen', type: 'fill', source: 'thua', paint: { 'fill-color': CAM, 'fill-opacity': 0.35 } });
      map.addLayer({ id: 'gk3-thua-3d', type: 'fill-extrusion', source: 'thua', paint: { 'fill-extrusion-color': CAM, 'fill-extrusion-height': 9, 'fill-extrusion-opacity': 0.88 } });
      map.addLayer({ id: 'gk3-thua-vien', type: 'line', source: 'thua', paint: { 'line-color': NAVY, 'line-width': 3 } });
      if (S.duongOsm) {
        map.addSource('dosm', { type: 'geojson', data: S.duongOsm });
        map.addLayer({ id: 'gk3-dosm-hit', type: 'line', source: 'dosm', metadata: { gk3: 'duong' }, paint: { 'line-color': '#000', 'line-opacity': 0.001, 'line-width': 22 } });
        map.on('click', 'gk3-dosm-hit', function (e) { var f = e.features[0]; new maplibregl.Popup({ className: 'gk3-pop', closeButton: false }).setLngLat(e.lngLat).setText(f.properties.ten + (f.properties.co_ten === true || f.properties.co_ten === 'true' ? '' : ' (chưa có tên trên bản đồ)')).addTo(map); });
        map.on('mouseenter', 'gk3-dosm-hit', function () { map.getCanvas().style.cursor = 'pointer'; }); map.on('mouseleave', 'gk3-dosm-hit', function () { map.getCanvas().style.cursor = ''; });
      }
      // tiện ích: chấm màu + nhãn (icon + tên + khoảng cách)
      var fc = { type: 'FeatureCollection', features: S.poi.map(function (p) { return { type: 'Feature', geometry: { type: 'Point', coordinates: [p.lon, p.lat] }, properties: { nhan: (ICON[p.loai] || '📍') + ' ' + rut(p.ten) + ' · ' + fmt(p.d) + ' m', mau: MAU[p.loai] || NAVY } }; }) };
      map.addSource('poi', { type: 'geojson', data: fc });
      map.addLayer({ id: 'gk3-poi', type: 'circle', source: 'poi', paint: { 'circle-radius': 9, 'circle-color': ['get', 'mau'], 'circle-stroke-color': '#fff', 'circle-stroke-width': 3, 'circle-pitch-alignment': 'map' } });
      map.addLayer({ id: 'gk3-poi-ten', type: 'symbol', source: 'poi', layout: { 'text-field': ['get', 'nhan'], 'text-font': ['Noto Sans Bold'], 'text-size': 16, 'text-anchor': 'bottom', 'text-offset': [0, -0.9], 'text-max-width': 14, 'text-allow-overlap': false }, paint: { 'text-color': ['get', 'mau'], 'text-halo-color': '#fff', 'text-halo-width': 2.6 } });
      map.addSource('tam', { type: 'geojson', data: { type: 'Feature', geometry: { type: 'Point', coordinates: S.c }, properties: {} } });
      map.addLayer({ id: 'gk3-tam', type: 'symbol', source: 'tam', layout: { 'text-field': o.nhanThua || 'Thửa', 'text-font': ['Noto Sans Bold'], 'text-size': 20, 'text-anchor': 'bottom', 'text-offset': [0, -2.2], 'text-allow-overlap': true }, paint: { 'text-color': '#fff', 'text-halo-color': CAM, 'text-halo-width': 4 } });
    }
    function mkArrow(map) { if (map.hasImage('gk3-mui')) return; var c = document.createElement('canvas'); c.width = c.height = 32; var g = c.getContext('2d'); g.fillStyle = '#14213D'; g.beginPath(); g.moveTo(6, 6); g.lineTo(28, 16); g.lineTo(6, 26); g.lineTo(12, 16); g.closePath(); g.fill(); map.addImage('gk3-mui', g.getImageData(0, 0, 32, 32)); }
    function rut(t) { t = String(t || ''); t = t.replace(/Trường Tiểu học - Trung học cơ sở/, 'Trường TH-THCS').replace(/Thành phố Thủ Đức/, '').replace(/ - Cơ sở.*$/, '').replace(/Ủy ban nhân dân/, 'UBND'); return t.length > 34 ? t.slice(0, 32) + '…' : t; }
    function setVis(pred, on) { S.map.getStyle().layers.forEach(function (l) { if (pred(l)) S.map.setLayoutProperty(l.id, 'visibility', on ? 'visible' : 'none'); }); }

    // ---------- Quay video: khung hình theo thời gian t (giây) ----------
    var PLAN = { T: 24 };
    function camAt(t) {
      var c = S.c, dv = S.duongVao ? S.duongVao.features[0].geometry.coordinates.concat([S.duongVao.features[1].geometry.coordinates[1]]) : [c, c];
      var b0 = bearing(dv[0], dv[dv.length - 1]);
      if (t < 3) { var u = ease(t / 3); return { center: [dv[0][0] + (c[0] - dv[0][0]) * (1 - u) * 0.0 + (dv[0][0] - dv[0][0]), dv[0][1]], zoom: 16.2 + u * 2.3, pitch: 30 + u * 30, bearing: lerpAng(0, b0, u) }; }
      if (t < 8) { var a = along(dv, ease((t - 3) / 5)); return { center: a.p, zoom: 18.5 + (t - 3) / 5 * 0.4, pitch: 62, bearing: lerpAng(b0, a.b, 0.5) }; }
      var last = along(dv, 1).b;
      if (t < 20) { var v = (t - 8) / 12, e = ease(v); return { center: c, zoom: 18.9 - 1.5 * e, pitch: 60 - 8 * e, bearing: last + 360 * e }; }
      var w = ease(Math.min(1, (t - 20) / 2.5)); return { center: c, zoom: 17.4 - w * 1.1, pitch: 52 - w * 52, bearing: (last + 360) * (1 - w) };
    }
    function frame(t) { return new Promise(function (ok) { var m = S.map; m.jumpTo(camAt(t)); var done = false; var fin = function () { if (!done) { done = true; ok(true); } }; m.once('idle', fin); setTimeout(fin, 4000); }); }

    // ---------- Thẻ thông tin ----------
    function buildCards() {
      var I = o.info || {};
      addCard('3d', '🧭', 'Khối 3D & đường vào', 'Xoay 360°, vệ tinh, tên đường', function () {
        var d = el('div');
        d.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:8px"><button class="gk3-btn" data-a="xoay">⟳ Xoay 360°</button><button class="gk3-btn n" data-a="dv">🚩 Bay theo đường vào</button><button class="gk3-btn g" data-a="gps">📍 Tôi đang ở thửa</button>' + (o.video ? '<button class="gk3-btn g" data-a="video">▶ Xem video</button>' : '') + '</div><div class="gk3-note" data-gps></div>' +
          '<div class="gk3-note">Đường vào: tuyến xanh có mũi tên theo đường, hẻm trên bản đồ mở; nét đứt là <b>đoạn ước tính</b> khi hẻm cuối chưa có trên bản đồ. Chạm vào đường để xem tên.</div>';
        d.querySelector('[data-a=xoay]').onclick = function () { closeSheet(); spin(); };
        d.querySelector('[data-a=dv]').onclick = function () { closeSheet(); tour(); };
        if (o.video) d.querySelector('[data-a=video]').onclick = function () { closeSheet(); showVideo(); };
        d.querySelector('[data-a=gps]').onclick = function () {
          var out = d.querySelector('[data-gps]'); out.textContent = 'Đang lấy GPS (khoảng 10 giây)…';
          if (!W.GnhaSodoAPI || !W.GnhaSodoAPI.dinhViHienTruong) { out.textContent = 'Chưa nạp mô-đun định vị.'; return; }
          W.GnhaSodoAPI.dinhViHienTruong(o.thuaVN2000, 10000).then(function (r) { S.gps = r; out.textContent = (r.ket_luan || ('Vị trí ' + r.lat.toFixed(6) + ', ' + r.lon.toFixed(6))) + ' · sai số ±' + r.sai_so + ' m'; new maplibregl.Marker({ color: '#0EA5E9' }).setLngLat([r.lon, r.lat]).addTo(S.map); }).catch(function (e) { out.textContent = e.message; });
        };
        return d;
      });
      addCard('cao', '⛰', 'Cao độ nền', I.caoDo1 || 'Chưa có dữ liệu', I.caoDoHtml || '<p>Chưa có dữ liệu</p>');
      addCard('ngap', '🌊', 'Ngập', I.ngap1 || 'Chưa có dữ liệu', I.ngapHtml || '<p>Chưa có dữ liệu</p>');
      addCard('lun', '↧', 'Độ lún', 'Chưa có dữ liệu', '<p><b>Chưa có dữ liệu.</b> Gnhà chưa có nguồn đo lún đã kiểm chứng cho thửa này, nên không đưa con số.</p><p class="gk3-note">Sẽ bổ sung khi có bản đồ lún từ ảnh radar vệ tinh đã kiểm chứng.</p>');
      addCard('ti', '🏫', 'Tiện ích quanh thửa', S.poi.length ? (S.poi.length + ' điểm trong 800 m · gần nhất ' + fmt(S.poi[0].d) + ' m') : 'Chưa có dữ liệu', function () {
        if (!S.poi.length) return '<p>Chưa có dữ liệu</p>';
        return '<table>' + S.poi.map(function (p) { return '<tr><td>' + (ICON[p.loai] || '📍') + ' ' + p.ten + '<br><span class="gk3-note">' + (p.loai_ten || '') + '</span></td><td>' + fmt(p.d) + ' m</td></tr>'; }).join('') + '</table><p class="gk3-note">Nguồn: dữ liệu bản đồ mở (© OpenStreetMap), khoảng cách đường chim bay.</p>';
      });
      addCard('qh', '🔒', 'Quy hoạch & quyết định', 'Đã khoá · bấm «Kiểm tra» để xem', function () {
        var d = el('div'); d.innerHTML = '<p><span class="gk3-badge">Chuẩn TT16/2025 Bộ Xây dựng</span></p><p>Số quyết định quy hoạch, loại đất quy hoạch, lộ giới và pháp lý của thửa <b>không gửi sẵn về trang</b>. Gnhà là đơn vị pháp lý: dữ liệu chỉ được máy chủ Gnhà trả về sau khi bạn yêu cầu kiểm tra.</p><a class="gk3-btn n" href="' + (o.linkKiemTra || '#') + '" target="_blank" rel="noopener">🔒 Kiểm tra</a>'; return d; }, true);
      addCard('anh', '📷', 'Ảnh thực tế', function () { return S.anh.length ? S.anh.length + ' ảnh' : 'Chưa có ảnh thật · tải lên'; }(), function () {
        var d = el('div'); d.innerHTML = '<p>' + (S.anh.length ? '' : '<b>Chưa có ảnh thực tế của thửa này.</b> ') + 'Tải ảnh chụp tại thửa (mặt tiền, đầu hẻm, trong hẻm nhìn về cổng, hai bên). Nếu đã bấm «Tôi đang ở thửa», ảnh được đóng dấu giờ + GPS + VN2000.</p><label class="gk3-btn">⬆ Tải ảnh thực tế lên<input type="file" accept="image/*" multiple hidden></label><div class="gk3-photos"></div>';
        var ph = d.querySelector('.gk3-photos'); S.anh.forEach(function (u) { var i = el('img'); i.src = u; ph.appendChild(i); });
        d.querySelector('input').onchange = function (e) { [].forEach.call(e.target.files, function (f) { var p = S.gps && W.GnhaSodoAPI ? W.GnhaSodoAPI.dongDauAnh(f, S.gps) : Promise.resolve(URL.createObjectURL(f)); p.then(function (u) { S.anh.push(u); var i = el('img'); i.src = u; ph.appendChild(i); cards.querySelector('[data-k=anh] p').textContent = S.anh.length + ' ảnh thực tế'; if (o.onAnh) o.onAnh(S.anh); }); }); };
        return d;
      });
    }
    var spinning = false;
    function spin() { if (spinning) { spinning = false; return; } spinning = true; var m = S.map; m.easeTo({ center: S.c, zoom: 18.8, pitch: 58, duration: 800 }); var b = m.getBearing(); (function st() { if (!spinning) return; b += 0.35; m.setBearing(b); requestAnimationFrame(st); })(); m.once('mousedown', function () { spinning = false; }); m.once('touchstart', function () { spinning = false; }); }
    function tour() { spinning = false; var t0 = performance.now(); (function st() { var t = (performance.now() - t0) / 1000; if (t > PLAN.T) return; S.map.jumpTo(camAt(t)); requestAnimationFrame(st); })(); }
    function showVideo() { vbox.innerHTML = '<video src="' + o.video + '" autoplay muted playsinline controls loop></video><button class="gk3-btn n" type="button">Xem 3D tương tác</button>'; vbox.classList.add('mo'); vbox.querySelector('button').onclick = function () { vbox.classList.remove('mo'); vbox.innerHTML = ''; }; }

    ready.then(function () {
      if (o.quay) return;
      ib('⟳', 'Xoay 360°', function () { spin(); });
      ib('🛰', 'Vệ tinh (lớp phủ, bật/tắt)', function (b) { var on = !b.classList.contains('on'); b.classList.toggle('on', on); S.map.setLayoutProperty('gk3-vetinh', 'visibility', on ? 'visible' : 'none'); });
      ib('🛣', 'Đường & tên đường (bật/tắt)', function (b) { var on = !b.classList.contains('on'); b.classList.toggle('on', on); setVis(function (l) { return l.metadata && l.metadata.gk3 === 'duong'; }, on); }, true);
      if (o.video) ib('▶', 'Xem video 3D', function () { showVideo(); });
      buildCards();
      if (o.moVideo && o.video) showVideo(); else spin();
    });
    return { ready: ready, frame: frame, camAt: camAt, plan: PLAN, state: S };
  }
  W.GnhaKhoi3D = { mount: mount };
})(window);
