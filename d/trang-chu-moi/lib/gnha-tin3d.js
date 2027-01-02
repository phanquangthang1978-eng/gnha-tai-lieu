/*! GnhaTin3D – tin 3D tự động cho BẤT KỲ thửa nào (Gnhà, bản 02/01/2027).
 * Chấm thửa trên bản đồ / nhập tờ-thửa / tọa độ VN2000 từ sổ → tự dựng: ranh thửa (lớp thửa Gnhà qua api.gnha.vn), đường & tên đường (OSM),
 * đường vào tự tính từ đường có tên gần nhất, tiện ích (api.gnha.vn/poi), cao độ nền (ngói 30 m), ngập, lún, quy hoạch khoá (máy chủ khoá).
 * Ảnh thật do người đăng tải lên được đặt vào cảnh 3D (thẻ ảnh trước thửa / vòng ảnh quanh thửa) và vào video. Không dùng AI bịa 3D.
 * Video MP4 (H.264, WebCodecs + mp4-muxer) dựng ngay trên trình duyệt, 16:9 và 9:16; chỉ rơi về WebM nếu trình duyệt không mã hoá được MP4.
 * Dữ liệu đường, nhà: © OpenStreetMap contributors (ODbL), ngói vector OpenFreeMap. Không dùng hình Google.
 */
(function (W) {
  'use strict';
  var API = 'https://api.gnha.vn';
  var CAM = '#F37021', NAVY = '#14213D', KEM = '#FFF7EF', XANH = '#0284C7';
  var STYLE = 'https://tiles.openfreemap.org/styles/liberty';
  var SDP = W.GK3_SDP || '../so-do-pro-gnha/';
  var TOWGS = '-191.90441429,-39.30318279,-111.45032835,-0.00928836,0.01975479,-0.00427372,0.252906278';
  var ICON = { truong: '🏫', cho: '🛒', yte: '🏥', ton: '⛪', hc: '🏛', cong_vien: '🌳', ngan_hang: '🏦', an_uong: '🍜', the_thao: '⚽', giao_thong: '🚌', xang: '⛽', khach_san: '🏨' };
  var MAU = { truong: '#2563EB', cho: '#16A34A', yte: '#DC2626', ton: '#7C3AED', hc: '#334155', cong_vien: '#15803D', ngan_hang: '#B45309', an_uong: '#EA580C', the_thao: '#0891B2', giao_thong: '#0369A1', xang: '#A16207', khach_san: '#9333EA' };
  var K = [109300, 110574];
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function getJSON(u, o) { return fetch(u, o).then(function (r) { return r.json().then(function (j) { if (!r.ok) { var e = new Error(j.detail || j.loi || ('Lỗi ' + r.status)); e.j = j; throw e; } return j; }); }); }
  function fmt(n, d) { return Number(n).toLocaleString('vi-VN', { maximumFractionDigits: d == null ? 0 : d, minimumFractionDigits: d || 0 }); }
  function kx(lat) { return 111320 * Math.cos(lat * Math.PI / 180); }
  function dM(a, b) { var k = kx((a[1] + b[1]) / 2); return Math.hypot((a[0] - b[0]) * k, (a[1] - b[1]) * 110574); }
  function bearing(a, b) { var k = kx(a[1]); return (Math.atan2((b[0] - a[0]) * k, (b[1] - a[1]) * 110574) * 180 / Math.PI + 360) % 360; }
  function ease(t) { t = Math.max(0, Math.min(1, t)); return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function lerpAng(a, b, t) { var d = ((b - a + 540) % 360) - 180; return a + d * t; }
  function lineLen(l) { var s = 0; for (var i = 1; i < l.length; i++) s += dM(l[i - 1], l[i]); return s; }
  function along(line, t) {
    if (line.length < 2) return { p: line[0], b: 0 };
    var L = lineLen(line), s = t * L;
    for (var i = 1; i < line.length; i++) { var d = dM(line[i - 1], line[i]); if (s <= d || i === line.length - 1) { var u = d ? Math.min(1, s / d) : 0; return { p: [line[i - 1][0] + (line[i][0] - line[i - 1][0]) * u, line[i - 1][1] + (line[i][1] - line[i - 1][1]) * u], b: bearing(line[i - 1], line[i]) }; } s -= d; }
  }
  function ringOf(g) { return g.type === 'MultiPolygon' ? g.coordinates[0][0] : g.coordinates[0]; }
  function centroid(r) { var x = 0, y = 0, n = r.length - 1; for (var i = 0; i < n; i++) { x += r[i][0]; y += r[i][1]; } return [x / n, y / n]; }
  function projSeg(p, a, b) { var k = kx(p[1]); var ax = (a[0] - p[0]) * k, ay = (a[1] - p[1]) * 110574, bx = (b[0] - p[0]) * k, by = (b[1] - p[1]) * 110574, dx = bx - ax, dy = by - ay; var t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / ((dx * dx + dy * dy) || 1))); return { q: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], d: Math.hypot(ax + dx * t, ay + dy * t), t: t }; }
  function vnDef(kt, mui) { return '+proj=tmerc +lat_0=0 +lon_0=' + kt + ' +k=' + (mui === 6 ? '0.9996' : '0.9999') + ' +x_0=500000 +y_0=0 +ellps=WGS84 +towgs84=' + TOWGS + ' +units=m +no_defs'; }

  // ================= 1. TÌM THỬA (tự động) =================
  function chuanThua(j, nguon) {
    var t = j.thua_lop || j; var g = (nguon === 'so' && j.geometry) ? j.geometry : t.geometry;
    if (!g) return null;
    var x34 = j.xa_34 || t.xa_34 || {}, x63 = j.xa_63 || t.xa_63 || {};
    return { geometry: g, so_to: t.so_to, so_thua: t.so_thua, dien_tich: (j.kiem_cheo && nguon === 'so') ? j.kiem_cheo.dien_tich_tinh : t.dien_tich, ma: t.ma_thua_dat,
      xa: x34.ten || x63.ten || '', tinh: x34.tinh || x63.tinh || '', ma_tinh: x34.ma_tinh || x63.ma_tinh || j.ma_tinh_cu || '', ma_tinh_cu: String(x63.ma_tinh || j.ma_tinh_cu || x34.ma_tinh || '').replace(/^0+/, ''), nguon: nguon,
      do_tin_cay: nguon === 'so' ? 'Tọa độ từ sổ' : nguon === 'diem' ? 'Chấm trên bản đồ · khớp lớp thửa Gnhà' : 'Tờ/thửa · lớp thửa Gnhà', qh_khoa: j.qhpk ? !!j.qhpk.khoa : true };
  }
  var TimThua = {
    /** Chấm 1 điểm trên bản đồ → thửa chứa điểm đó (lớp thửa Gnhà). */
    diem: function (lon, lat) {
      if (!W.proj4) return Promise.reject(new Error('Thiếu proj4'));
      var kt = Math.round(lon * 4) / 4, v = W.proj4('WGS84', vnDef(kt, 3), [lon, lat]), x = v[1], y = v[0];
      var diem = [{ x: x.toFixed(2), y: y.toFixed(2) }, { x: (x + 0.5).toFixed(2), y: y.toFixed(2) }, { x: (x + 0.25).toFixed(2), y: (y + 0.5).toFixed(2) }];
      return getJSON(API + '/thua/toa-do', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ diem: diem, kt: kt, mui: 3 }) }).then(function (j) {
        if (!j.thua_lop) { var e = new Error('Chỗ này chưa có thửa trong lớp thửa Gnhà (có thể là đường, sông, hoặc tỉnh chưa số hoá). Thử chấm vào giữa thửa khác, nhập tờ/thửa, hoặc dùng tọa độ trên sổ.'); e.xa = j.xa_34; throw e; }
        return chuanThua(j, 'diem');
      });
    },
    /** Tờ/thửa + tên xã (+ mã tỉnh). Nếu trùng tên xã: trả về danh sách để chọn. */
    soTo: function (p) {
      var q = new URLSearchParams(); ['to', 'thua', 'ma_xa', 'ten_xa', 'ma_tinh'].forEach(function (k) { if (p[k]) q.set(k, p[k]); });
      return getJSON(API + '/thua/so?' + q).then(function (j) {
        var kq = j.ket_qua || [];
        if (kq.length > 1 && p.xa_cu) { var xc = String(p.xa_cu).toLowerCase(); var l1 = kq.filter(function (k) { return k.xa_63 && String(k.xa_63.ten || '').toLowerCase().indexOf(xc) >= 0; }); if (l1.length) kq = l1; }
        if (kq.length > 1 && p.dien_tich) { kq = kq.slice().sort(function (a, b) { return Math.abs(a.dien_tich - p.dien_tich) - Math.abs(b.dien_tich - p.dien_tich); }); kq = [kq[0]]; }
        if (kq.length > 1) { var e2 = new Error('Có ' + kq.length + ' thửa cùng tờ ' + p.to + ' thửa ' + p.thua + ' (' + kq.map(function (k) { return (k.xa_63 && k.xa_63.ten) || '?'; }).join(', ') + '). Ghi thêm phường/xã cũ hoặc diện tích trên sổ.'); e2.chonThua = kq.map(function (k) { return chuanThua(k, 'soto'); }); throw e2; }
        if (kq.length) return chuanThua(kq[0], 'soto');
        if (j.xa_tim && j.xa_tim.length > 1 && !p.ma_xa) { var e = new Error('Chọn đúng xã/phường'); e.chonXa = j.xa_tim; throw e; }
        throw new Error('Không tìm thấy tờ ' + p.to + ' thửa ' + p.thua + (p.ten_xa ? ' ở ' + p.ten_xa : '') + ' trong lớp thửa Gnhà.');
      }, function (e) { throw new Error(e.message === 'Không tìm thấy xã' ? 'Không tìm thấy xã/phường «' + (p.ten_xa || '') + '». Ghi đủ «Phường …» hoặc «Xã …».' : e.message); });
    },
    /** Tọa độ VN2000 in trên sổ (như luồng Sổ đỏ Pro). diem: [{x,y}], kt tuỳ chọn. */
    vn2000: function (diem, kt, ma_tinh) {
      var b = { diem: diem.map(function (d) { return { x: String(d.x), y: String(d.y) }; }), mui: 3 }; if (kt) b.kt = kt; if (ma_tinh) b.ma_tinh = ma_tinh;
      return getJSON(API + '/thua/toa-do', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(function (j) { var t = chuanThua(j, 'so'); if (!t) throw new Error('Không định vị được tọa độ sổ'); if (j.thua_lop) { t.so_to_lop = j.thua_lop.so_to; t.so_thua_lop = j.thua_lop.so_thua; } return t; });
    },
    /** Ảnh sổ → máy chủ đọc bảng tọa độ → vn2000() */
    anhSo: function (file) {
      var fd = new FormData(); fd.append('file', file, file.name || 'so.jpg');
      return getJSON(API + '/ocr/so-do', { method: 'POST', body: fd }).then(function (o) {
        if (!o.diem || o.diem.length < 3) throw new Error('Chưa đọc được bảng tọa độ trên ảnh sổ. Nhập tọa độ các góc bằng tay.');
        return TimThua.vn2000(o.diem, o.kt, /hồ chí minh|hcm/i.test(o.tinh || '') ? '79' : null).then(function (t) { if (o.so_to) t.so_to = o.so_to; if (o.so_thua) t.so_thua = o.so_thua; return t; });
      });
    }
  };

  // ================= 2. DỮ LIỆU TỰ ĐỘNG QUANH THỬA =================
  var OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://lz4.overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://z.overpass-api.de/api/interpreter'];
  function duongOSM(c) {
    var d = 0.0055, bb = [c[1] - d, c[0] - d * 1.02, c[1] + d, c[0] + d * 1.02].map(function (v) { return v.toFixed(4); }).join(',');
    var key = 'gk3osm2:' + bb; try { var h = sessionStorage.getItem(key); if (h) return Promise.resolve(JSON.parse(h)); } catch (e) {}
    var q = '[out:json][timeout:25];way["highway"]["highway"!~"^(motorway|proposed|construction|elevator|bus_stop|platform)$"](' + bb + ');out geom tags;';
    function tryAt(i) {
      if (i >= OVERPASS.length) return Promise.reject(new Error('Không tải được đường OSM'));
      var ac = new AbortController(), tm = setTimeout(function () { ac.abort(); }, i === 0 ? 12000 : 25000); return fetch(OVERPASS[i], { method: 'POST', signal: ac.signal, body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }).then(function (r) { clearTimeout(tm); return r; }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function () { return tryAt(i + 1); });
    }
    return tryAt(0).then(function (j) { var w = (j.elements || []).filter(function (e) { return e.type === 'way' && e.geometry; }).map(function (e) { var rw = parseFloat(String(e.tags.width || e.tags.est_width || '').replace(',', '.')); return { id: e.id, hw: e.tags.highway, ten: e.tags.name || '', rong: rw > 0.8 && rw < 60 ? rw : null, g: e.geometry.map(function (p) { return [p.lon, p.lat]; }) }; }); try { sessionStorage.setItem(key, JSON.stringify(w)); } catch (e) {} return w; });
  }
  var CHINH = /^(trunk|primary|secondary|tertiary|unclassified|residential|living_street|trunk_link|primary_link|secondary_link|tertiary_link|road)$/;
  // Hạng đường: 0 = đường lớn (trunk/primary/secondary), 1 = tertiary, 2 = đường khu dân cư có tên, 9 = hẻm/lối nhỏ
  function hang(w) { if (/^(trunk|primary|secondary)(_link)?$/.test(w.hw)) return 0; if (/^tertiary(_link)?$/.test(w.hw)) return 1; if (w.ten && /^(unclassified|residential|living_street|road)$/.test(w.hw)) return 2; return 9; }
  var TRAN = [1200, 900, 700]; // quãng đường tối đa chấp nhận cho từng hạng (m)
  function tinhDuongVao(ways, ring) {
    var key = function (p) { return p[0].toFixed(5) + ',' + p[1].toFixed(5); };
    var P = {}, G = {}, wayOf = {}, EW = {};
    ways.forEach(function (w) { w.hang = hang(w); w.nodes = w.g.map(key); w.g.forEach(function (p, i) { var k = w.nodes[i]; P[k] = p; if (!wayOf[k] || w.hang < wayOf[k].hang) wayOf[k] = w; if (i) { var a = w.nodes[i - 1], d = dM(w.g[i - 1], p); (G[a] = G[a] || []).push([k, d]); (G[k] = G[k] || []).push([a, d]); EW[a + '|' + k] = EW[k + '|' + a] = w; } }); });
    var best = null;
    ways.forEach(function (w) { var phat = /^(footway|path|steps|cycleway|track|bridleway|corridor)$/.test(w.hw) ? 15 : 0;
      for (var i = 1; i < w.g.length; i++) for (var v = 0; v < ring.length - 1; v++) { var r = projSeg(ring[v], w.g[i - 1], w.g[i]); var sc = r.d + phat; if (!best || sc < best.sc) best = { sc: sc, d: r.d, q: r.q, a: w.nodes[i - 1], b: w.nodes[i], w: w }; } });
    if (!best) return null;
    var canh = null; for (var v2 = 0; v2 < ring.length - 1; v2++) { var r2 = projSeg(best.q, ring[v2], ring[v2 + 1]); if (!canh || r2.d < canh.d) canh = r2; }
    var res = { dau: null, duong: [], uoc: [best.q, canh.q], uocM: canh.d, tenDuong: '', matTien: false, hang: best.w.hang, truoc: { rong: best.w.rong || null, hw: best.w.hw, ten: best.w.ten || '' }, cachM: 0, doan: [] };
    // Đường có tên sát thửa (≤12 m): nhà mặt tiền đường nội khu có tên, không gọi là «hẻm»
    var bn = null; ways.forEach(function (w) { if (!w.ten || /^(hẻm|hem|ngõ|ngách|kiệt|kiet)/i.test(w.ten) || /^(footway|path|steps|cycleway|track|bridleway|corridor|service)$/.test(w.hw)) return; for (var i = 1; i < w.g.length; i++) for (var v = 0; v < ring.length - 1; v++) { var r = projSeg(ring[v], w.g[i - 1], w.g[i]); if (!bn || r.d < bn.d) bn = { d: r.d, w: w }; } });
    if (bn && bn.d < 12 && bn.w.hang === 2) { res.mtTen = bn.w.ten; res.truoc = { rong: bn.w.rong || null, hw: bn.w.hw, ten: bn.w.ten }; }
    function doc(w, fromIdx, dir, maxM, start) { var out = [start], s = dM(start, P[w.nodes[fromIdx]]); for (var i = fromIdx; i >= 0 && i < w.nodes.length && s < maxM; i += dir) { out.push(P[w.nodes[i]]); var j = i + dir; if (j >= 0 && j < w.nodes.length) s += dM(P[w.nodes[i]], P[w.nodes[j]]); } return out; }
    if (best.w.hang <= 1) { // mặt tiền đường lớn
      res.matTien = true; res.tenDuong = best.w.ten || 'đường lớn';
      var back = doc(best.w, best.w.nodes.indexOf(best.a), -1, 90, best.q); if (lineLen(back) < 30) back = doc(best.w, best.w.nodes.indexOf(best.b), 1, 90, best.q);
      res.duong = back.reverse(); res.dau = res.duong[0]; return res;
    }
    // Dijkstra ngược từ thửa ra ngoài
    var D = {}, prev = {}, H = [];
    function push(k, d) { H.push([d, k]); var i = H.length - 1; while (i > 0) { var p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; var t = H[p]; H[p] = H[i]; H[i] = t; i = p; } }
    function pop() { var top = H[0], last = H.pop(); if (H.length) { H[0] = last; var i = 0; for (;;) { var l = 2 * i + 1, r = l + 1, m = i; if (l < H.length && H[l][0] < H[m][0]) m = l; if (r < H.length && H[r][0] < H[m][0]) m = r; if (m === i) break; var t = H[m]; H[m] = H[i]; H[i] = t; i = m; } } return top; }
    D[best.a] = dM(P[best.a], best.q); push(best.a, D[best.a]); var db = dM(P[best.b], best.q); if (D[best.b] == null || db < D[best.b]) { D[best.b] = db; push(best.b, db); }
    while (H.length) { var it = pop(), u = it[1]; if (it[0] > D[u]) continue; if (it[0] > 1500) break; (G[u] || []).forEach(function (e) { var nd = it[0] + e[1]; if (D[e[0]] == null || nd < D[e[0]]) { D[e[0]] = nd; prev[e[0]] = u; push(e[0], nd); } }); }
    // chọn điểm xuất phát: đường hạng cao nhất trong tầm; trong cùng hạng lấy gần nhất
    var chon = null;
    for (var h = 0; h <= 2 && !chon; h++) Object.keys(D).forEach(function (k) { var w = wayOf[k]; if (w && w.hang === h && D[k] <= TRAN[h] && (!chon || D[k] < D[chon])) chon = k; });
    if (!chon) Object.keys(D).forEach(function (k) { var w = wayOf[k]; if (w && w.ten && (!chon || D[k] < D[chon])) chon = k; });
    if (!chon) { res.duong = [best.q]; res.tenDuong = best.w.ten || ''; return res; }
    var path = [chon]; while (prev[path[path.length - 1]] != null) path.push(prev[path[path.length - 1]]);
    var line = path.map(function (k) { return P[k]; }).concat([best.q]);
    var w0 = wayOf[chon]; res.tenDuong = w0.ten || (w0.hang <= 1 ? 'đường lớn' : ''); res.hang = w0.hang; res.dau = line[0];
    var j0 = w0.nodes.indexOf(chon), nb = w0.nodes[j0 - 1] && w0.nodes[j0 - 1] !== path[1] ? w0.nodes[j0 - 1] : w0.nodes[j0 + 1];
    if (nb && nb !== path[1]) { var A = P[chon], Bp = P[nb], L = dM(A, Bp), t = Math.min(1, 50 / (L || 1)); line.unshift([A[0] + (Bp[0] - A[0]) * t, A[1] + (Bp[1] - A[1]) * t]); }
    var pre = 0; if (line.length > path.length + 1) pre = dM(line[0], line[1]);
    var acc = pre, tong = lineLen(line) || 1; for (var i2 = 0; i2 < path.length - 1; i2++) { var wa = EW[path[i2] + '|' + path[i2 + 1]], pa = P[path[i2]], pb = P[path[i2 + 1]], dd = dM(pa, pb); if (wa) res.doan.push({ hang: wa.hang, hw: wa.hw, rong: wa.rong || null, ten: wa.ten, p: [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2], u: (acc + dd / 2) / tong }); acc += dd; }
    res.re = P[chon]; res.cachM = Math.round(D[chon] + canh.d);
    res.duong = line; return res;
  }
  var HW = { motorway: 'trunk', trunk: 'trunk', primary: 'primary', secondary: 'secondary', tertiary: 'tertiary', minor: 'residential', service: 'service', track: 'track', path: 'footway', raceway: 'service', busway: 'service' };
  function duongTuNgoi(map, c) {
    if (!map) return Promise.resolve(null);
    return new Promise(function (ok) { map.jumpTo({ center: c, zoom: 15.5, pitch: 0 }); var done = false, fin = function () { if (done) return; done = true; ok(); }; map.once('idle', fin); setTimeout(fin, 8000); }).then(function () {
      var tr = map.querySourceFeatures('openmaptiles', { sourceLayer: 'transportation' }), tn = map.querySourceFeatures('openmaptiles', { sourceLayer: 'transportation_name' });
      var names = []; tn.forEach(function (f) { var n = f.properties.name; if (!n) return; var g = f.geometry; (g.type === 'MultiLineString' ? g.coordinates : [g.coordinates]).forEach(function (l) { names.push({ n: n, l: l }); }); });
      function tenGan(p) { var b = null; names.forEach(function (x) { for (var i = 1; i < x.l.length; i++) { var r = projSeg(p, x.l[i - 1], x.l[i]); if (r.d < 9 && (!b || r.d < b.d)) b = { d: r.d, n: x.n }; } }); return b ? b.n : ''; }
      var out = [], seen = {};
      tr.forEach(function (f) { var hw = HW[f.properties.class]; if (!hw || f.properties.brunnel === 'tunnel') return; var g = f.geometry; (g.type === 'MultiLineString' ? g.coordinates : g.type === 'LineString' ? [g.coordinates] : []).forEach(function (l) {
        var r6 = l.map(function (p) { return [+p[0].toFixed(6), +p[1].toFixed(6)]; }); var k = r6.join(';'); if (seen[k] || r6.length < 2) return; seen[k] = 1;
        if (dM(r6[0], c) > 900 && dM(r6[r6.length - 1], c) > 900) return;
        var mid = r6[Math.floor(r6.length / 2)]; if (r6.length === 2) mid = [(r6[0][0] + r6[1][0]) / 2, (r6[0][1] + r6[1][1]) / 2];
        out.push({ id: out.length, hw: hw, ten: hw === 'footway' || hw === 'track' ? '' : tenGan(mid), g: r6 }); }); });
      return out.length ? out : null;
    });
  }
  function tienIch(c) { // lấy HẾT tiện ích trong 800 m: 5 lượt hỏi (mỗi lượt tối đa 100 điểm), gộp, bỏ trùng
    var off = [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]], dd = 380;
    return Promise.all(off.map(function (o) { var la = c[1] + o[1] * dd / 110574, lo = c[0] + o[0] * dd / kx(c[1]);
      return getJSON(API + '/poi?lat=' + la.toFixed(6) + '&lon=' + lo.toFixed(6) + '&r=' + (o[0] ? 560 : 800) + '&limit=100').then(function (d) { return d.ket_qua || []; }).catch(function () { return null; }); }))
      .then(function (R) { if (R.every(function (x) { return x === null; })) return null; var seen = {}, out = []; R.forEach(function (a) { (a || []).forEach(function (p) { var k = p.ten + '|' + p.lon.toFixed(5) + '|' + p.lat.toFixed(5); if (seen[k] || p.loai === 'kdc') return; seen[k] = 1; p.d = dM([p.lon, p.lat], c); if (p.d <= 800) out.push(p); }); }); return out.sort(function (a, b) { return a.d - b.d; }); });
  }
  function loadImg(u) { return new Promise(function (ok, no) { var i = new Image(); i.crossOrigin = 'anonymous'; i.onload = function () { ok(i); }; i.onerror = no; i.src = u; }); }
  function caoDo(c) {
    var B = SDP + 'data/dem90/';
    return getJSON(B + 'index.json').then(function (ix) {
      var st = ix.step, n = ix.n, have = {}; ix.o.forEach(function (o) { have[o[0].toFixed(1) + '_' + o[1].toFixed(1)] = 1; });
      var k = (Math.floor(c[1] / st) * st).toFixed(1) + '_' + (Math.floor(c[0] / st) * st).toFixed(1); if (!have[k]) return null;
      return loadImg(B + k + '.png').then(function (im) {
        var cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; var x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); var d = x.getImageData(0, 0, im.width, im.height).data;
        var la0 = +k.split('_')[0], lo0 = +k.split('_')[1];
        function h(lo, la) { var col = Math.floor((lo - lo0) / st * n), row = Math.floor((la0 + st - la) / st * n); if (col < 0 || row < 0 || col >= n || row >= n) return null; var j = (row * im.width + col) * 4; return d[j + 2] ? ((d[j] << 8) | d[j + 1]) - 500 : null; }
        var v = h(c[0], c[1]), mn = 1e9, mx = -1e9; for (var a = -3; a <= 3; a++) for (var b = -3; b <= 3; b++) { var z = h(c[0] + b * 0.001, c[1] + a * 0.001); if (z != null) { mn = Math.min(mn, z); mx = Math.max(mx, z); } }
        return v == null ? null : { nen: v, min: mn, max: mx, nguon: 'SRTM GL1 30 m (USGS)' };
      });
    }).catch(function () { return null; });
  }
  function ngap(c, ma_tinh, cd) {
    if (ma_tinh !== '79') return Promise.resolve(null);
    return getJSON(SDP + 'ngap/data/diem_ngap_tphcm.geojson').then(function (g) {
      var best = null; g.features.forEach(function (f) { var p = f.geometry.coordinates; while (Array.isArray(p[0])) p = p[0]; var d = dM(p, c); if (!best || d < best.d) best = { d: d, ten: f.properties.ten, loai: f.properties.loai, p: p }; });
      return { diem: best, trieu: 1.78, nen: cd ? cd.nen : null };
    }).catch(function () { return null; });
  }
  /** Gom toàn bộ dữ liệu cho 1 thửa – không cần tệp riêng cho từng thửa. */
  function tuDong(thua, map) {
    var ring = ringOf(thua.geometry), c = centroid(ring);
    var B = { thua: thua, ring: ring, c: c, feature: { type: 'Feature', geometry: thua.geometry, properties: {} } };
    return Promise.all([duongTuNgoi(map, c).then(function (w) { if (w && w.length) { B.nguonDuong = 'ngoi'; return w; } return duongOSM(c); }).catch(function () { return []; }), tienIch(c), caoDo(c)]).then(function (R) {
      B.ways = R[0]; B.poi = R[1]; B.cao = R[2];
      B.vao = R[0] ? tinhDuongVao(R[0], ring) : null; B.moc = mocDuong(B, false); (function () { var xs = ring.map(function (q) { return q[0]; }), ys = ring.map(function (q) { return q[1]; }), dg = dM([Math.min.apply(0, xs), Math.min.apply(0, ys)], [Math.max.apply(0, xs), Math.max.apply(0, ys)]); B.dz = Math.max(-5, Math.min(0.4, -Math.log2(Math.max(dg, 8) / 26))); CAO_KHOI_B(B, dg); })();
      B.poi && B.poi.forEach(function (p) { p.d = dM([p.lon, p.lat], c); }); B.poi && B.poi.sort(function (a, b) { return a.d - b.d; });
      var doR = Promise.race([doRongHem(B).catch(function () { return null; }), new Promise(function (ok) { setTimeout(function () { ok(null); }, 9000); })]).then(function (r) { if (B.vao) B.vao.doRong = r; B.moc = mocDuong(B, false); });
      return Promise.all([ngap(c, thua.ma_tinh, B.cao), doR]).then(function (x) { B.ngap = x[0]; return B; });
    });
  }


  /** Đo bề rộng hẻm từ lớp thửa Gnhà: khoảng trống giữa các thửa hai bên tim đường (ngói cover z19, ~0,3 m/điểm ảnh). Chỉ trả số khi đo chắc. */
  var TILE_Z = 19, tileCache = {};
  function tileAlpha(ma, x, y) {
    var k = ma + '/' + x + '/' + y; if (tileCache[k]) return tileCache[k];
    return (tileCache[k] = fetch('https://tiles.gnha.vn/services/cover/tiles/' + ma + '/' + TILE_Z + '/' + x + '/' + y + '.png').then(function (r) { if (!r.ok) return null; return r.blob(); }).then(function (b) { if (!b) return null; return createImageBitmap(b); }).then(function (bm) {
      if (!bm) return null; var cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; var g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(bm, 0, 0); var d = g.getImageData(0, 0, 256, 256).data, a = new Uint8Array(65536); for (var i = 0; i < 65536; i++) { var R = d[i * 4], G = d[i * 4 + 1], Bb = d[i * 4 + 2], mx = Math.max(R, G, Bb), mn = Math.min(R, G, Bb); a[i] = (d[i * 4 + 3] >= 150 && mx - mn >= 40) ? 255 : 0; } return a; }).catch(function () { return null; }));
  }
  function wpx(p) { var n = 256 * Math.pow(2, TILE_Z), s = Math.sin(p[1] * Math.PI / 180); return [(p[0] + 180) / 360 * n, (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n]; }
  function doRongHem(B) {
    var v = B.vao, ma = B.thua && B.thua.ma_tinh_cu; if (!v || !ma || !v.duong || v.duong.length < 2) return Promise.resolve(null);
    var L = v.duong, i0 = 0; if (v.re && !v.matTien) { var bd = 1e9; L.forEach(function (p, i) { var d = dM(p, v.re); if (d < bd) { bd = d; i0 = i; } }); }
    var tong = lineLen(L) || 1, acc0 = lineLen(L.slice(0, i0 + 1)), S = [];
    for (var i = i0 + 1; i < L.length; i++) { var a = L[i - 1], b = L[i], len = dM(a, b), k = kx(a[1]), ux = (b[0] - a[0]) * k / (len || 1), uy = (b[1] - a[1]) * 110574 / (len || 1);
      for (var s = (S.length ? 5 - ((acc0) % 5) : 2.5); s < len; s += 5) S.push({ p: [a[0] + (b[0] - a[0]) * s / len, a[1] + (b[1] - a[1]) * s / len], nx: -uy, ny: ux, u: (acc0 + s) / tong, den: dM([a[0] + (b[0] - a[0]) * s / len, a[1] + (b[1] - a[1]) * s / len], L[L.length - 1]) });
      acc0 += len; }
    if (v.matTien) S = S.filter(function (q) { return q.den < 25; });
    if (!S.length) return Promise.resolve(null);
    var STEP = 0.3, MAXD = 18, pts = [];
    S.forEach(function (q) { var k2 = kx(q.p[1]); q.off = function (side, t) { return [q.p[0] + side * q.nx * t / k2, q.p[1] + side * q.ny * t / 110574]; }; [0, 1, -1].forEach(function (sd) { for (var t = 0; t <= MAXD; t += sd ? STEP : 99) pts.push(wpx(q.off(sd || 1, t))); }); });
    var need = {}; pts.forEach(function (w) { need[Math.floor(w[0] / 256) + ',' + Math.floor(w[1] / 256)] = 1; });
    var keys = Object.keys(need); if (keys.length > 80) return Promise.resolve(null);
    var T = {}; return Promise.all(keys.map(function (kk) { var xy = kk.split(','); return tileAlpha(ma, +xy[0], +xy[1]).then(function (a) { T[kk] = a; }); })).then(function () {
      function al(p) { var w = wpx(p), tx = Math.floor(w[0] / 256), ty = Math.floor(w[1] / 256), a = T[tx + ',' + ty]; if (a === undefined) return -1; if (!a) return 0; return a[Math.floor(w[1] - ty * 256) * 256 + Math.floor(w[0] - tx * 256)]; }
      var ok = S.map(function (q) { if (al(q.p) > 100) return null; var d = [0, 0]; [1, -1].forEach(function (sd, j) { for (var t = STEP; t <= MAXD; t += STEP) { if (al(q.off(sd, t)) > 100) { d[j] = t; break; } } });
        if (!d[0] || !d[1]) return null; var w = d[0] + d[1]; return w >= 1.2 && w <= 30 ? { w: w, p: q.p, u: q.u, den: q.den, a: q.off(1, d[0]), b: q.off(-1, d[1]) } : null; });
      var hl = ok.filter(Boolean), res = { mau: S.length, hopLe: hl.length, ds: hl };
      var hem = hl.filter(function (q) { return q.den > 10 || v.matTien; });
      if (!v.matTien && hem.length >= 3 && hem.length >= S.length * 0.4) { var so = hem.slice().sort(function (x, y) { return x.w - y.w; }), m = so[so.length >= 4 ? 1 : 0]; res.nho = { w: Math.round(m.w * 10) / 10, p: m.p, u: m.u }; }
      var tr = hl.filter(function (q) { return q.den <= 20; }).map(function (q) { return q.w; }).sort(function (x, y) { return x - y; });
      if (tr.length >= 2) res.truoc = Math.round(tr[Math.floor(tr.length / 2)] * 10) / 10;
      return res;
    });
  }

  // ================= 3. NỀN GNHÀ + LỚP BẢN ĐỒ =================
  var styleCache = null;
  function gnhaStyle() {
    return (styleCache || (styleCache = getJSON(STYLE))).then(function (s0) {
      var s = JSON.parse(JSON.stringify(s0)), keep = [], roads = [];
      s.layers.forEach(function (l) {
        if (/^poi|natural_earth|aerialway|airport|label_country|label_state|highway-shield|road_shield|one_way|building-3d/.test(l.id)) return;
        if (l.id === 'background') l.paint = { 'background-color': '#F6F1EA' };
        if (l.id === 'building') l.paint = { 'fill-color': '#E7DED2', 'fill-outline-color': '#D6CBBD' };
        if (l.id === 'water') l.paint['fill-color'] = '#A9D3EE';
        if (/^landuse_residential/.test(l.id)) l.paint = { 'fill-color': '#F1EBE2' };
        if (l['source-layer'] === 'transportation' || l['source-layer'] === 'transportation_name' || (l.type === 'symbol' && l['source-layer'] === 'place')) { l.metadata = { gk3: 'duong' }; roads.push(l); return; }
        keep.push(l);
      });
      roads.forEach(function (l) { if (l.type === 'symbol') { l.layout['text-size'] = l['source-layer'] === 'place' ? 18 : 17; l.layout['text-font'] = ['Noto Sans Bold']; if (l['source-layer'] === 'transportation_name') l.layout['text-field'] = ['coalesce', ['get', 'name'], ['get', 'name:latin']]; l.paint = { 'text-color': NAVY, 'text-halo-color': '#fff', 'text-halo-width': 2.2 }; } });
      s.sources.vetinh = { type: 'raster', tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'], tileSize: 256, maxzoom: 19 };
      keep.push({ id: 'gk3-vetinh', type: 'raster', source: 'vetinh', layout: { visibility: 'none' }, paint: { 'raster-opacity': 1 } });
      s.sources.osmr = { type: 'raster', tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize: 256, maxzoom: 19 };
      s.sources.topo = { type: 'raster', tiles: ['https://a.tile.opentopomap.org/{z}/{x}/{y}.png', 'https://b.tile.opentopomap.org/{z}/{x}/{y}.png', 'https://c.tile.opentopomap.org/{z}/{x}/{y}.png'], tileSize: 256, maxzoom: 17 };
      keep.push({ id: 'gk3-osmr', type: 'raster', source: 'osmr', layout: { visibility: 'none' } });
      keep.push({ id: 'gk3-topo', type: 'raster', source: 'topo', layout: { visibility: 'none' } });
      s.layers = keep.concat(roads); return s;
    });
  }
  function mkArrow(map) { if (map.hasImage('gk3-mui')) return; var c = document.createElement('canvas'); c.width = c.height = 32; var g = c.getContext('2d'); g.fillStyle = NAVY; g.beginPath(); g.moveTo(6, 6); g.lineTo(28, 16); g.lineTo(6, 26); g.lineTo(12, 16); g.closePath(); g.fill(); map.addImage('gk3-mui', g.getImageData(0, 0, 32, 32)); }
  function mkIcons(map) {
    Object.keys(ICON).concat(['khac']).forEach(function (k) { var id = 'poi-' + k; if (map.hasImage(id)) return; var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d');
      g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 32, 30, 0, 7); g.fill(); g.fillStyle = MAU[k] || '#0F766E'; g.beginPath(); g.arc(32, 32, 25, 0, 7); g.fill();
      g.font = '32px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ICON[k] || '📍', 32, 35); map.addImage(id, g.getImageData(0, 0, 64, 64), { pixelRatio: 1 }); });
  }
  function rut(t) { t = String(t || '').replace(/Trường Tiểu học - Trung học cơ sở/, 'Trường TH-THCS').replace(/Thành phố Thủ Đức/, '').replace(/ - Cơ sở.*$/, '').replace(/Ủy ban nhân dân/, 'UBND'); return t.length > 34 ? t.slice(0, 32) + '…' : t; }
  function nhanThua(t) { return t.so_thua ? 'Thửa ' + t.so_thua : 'Thửa'; }
  function gjVao(B) {
    var f = []; if (!B.vao) return { type: 'FeatureCollection', features: f };
    if (B.vao.duong.length > 1) f.push({ type: 'Feature', properties: { loai: 'osm' }, geometry: { type: 'LineString', coordinates: B.vao.duong } });
    if (B.vao.uocM > 2) f.push({ type: 'Feature', properties: { loai: 'uoc' }, geometry: { type: 'LineString', coordinates: B.vao.uoc } });
    if (B.vao.dau) f.push({ type: 'Feature', properties: { loai: 'dau', t: B.vao.matTien ? 'Mặt tiền ' + B.vao.tenDuong : '🚩 Từ ' + (B.vao.tenDuong || 'đường chính') }, geometry: { type: 'Point', coordinates: B.vao.matTien ? B.vao.uoc[0] : B.vao.dau } });
    return { type: 'FeatureCollection', features: f };
  }
  function themLop(map, B, opt) {
    opt = opt || {};
    var set = function (id, d) { if (map.getSource(id)) map.getSource(id).setData(d); else map.addSource(id, { type: 'geojson', data: d }); };
    set('thua', B.feature); set('dv', gjVao(B)); set('tam', { type: 'Feature', geometry: { type: 'Point', coordinates: B.c }, properties: { t: nhanThua(B.thua) } });
    var poiFC = { type: 'FeatureCollection', features: (B.poi || []).map(function (p) { return { type: 'Feature', geometry: { type: 'Point', coordinates: [p.lon, p.lat] }, properties: { nhan: rut(p.ten) + ' · ' + fmt(p.d) + ' m', mau: MAU[p.loai] || NAVY, icon: 'poi-' + (ICON[p.loai] ? p.loai : 'khac') } }; }) };
    if (map.getSource('poi')) map.getSource('poi').setData(poiFC); else map.addSource('poi', { type: 'geojson', data: poiFC, cluster: true, clusterRadius: 38, clusterMaxZoom: 17 });
    var ways = { type: 'FeatureCollection', features: (B.ways || []).map(function (w) { return { type: 'Feature', properties: { ten: w.ten || (/service|footway|path|alley/.test(w.hw) ? 'Hẻm / lối đi (chưa có tên trên bản đồ)' : 'Đường (chưa có tên trên bản đồ)') }, geometry: { type: 'LineString', coordinates: w.g } }; }) };
    set('dosm', ways);
    var ma = B.thua.ma_tinh_cu;
    if (ma && !map.getSource('gnha-' + ma)) { map.addSource('gnha-' + ma, { type: 'raster', tiles: ['https://tiles.gnha.vn/services/cover/tiles/' + ma + '/{z}/{x}/{y}.png'], tileSize: 256, minzoom: 9, maxzoom: 19 }); map.addLayer({ id: 'gk3-gnha-' + ma, type: 'raster', source: 'gnha-' + ma, metadata: { gk3: 'gnha' }, paint: { 'raster-opacity': 1, 'raster-fade-duration': 0 } }, 'gk3-vetinh'); }
    var info = [{ type: 'Feature', properties: { k: 'cao', t: B.cao ? 'Cao độ nền ≈ ' + fmt(B.cao.nen) + ' m (tham khảo)' : 'Cao độ nền: Chưa có dữ liệu' }, geometry: { type: 'Point', coordinates: B.c } },
      { type: 'Feature', properties: { k: 'lun', t: 'Độ lún: Chưa có dữ liệu' }, geometry: { type: 'Point', coordinates: B.c } }];
    if (B.ngap && B.ngap.diem) { info.push({ type: 'Feature', properties: { k: 'ngap', t: 'Điểm ngập ' + (B.ngap.diem.loai === 'trieu' ? 'triều' : 'mưa') + ' gần nhất · ' + fmt(B.ngap.diem.d / 1000, 2) + ' km' }, geometry: { type: 'Point', coordinates: B.ngap.diem.p } }); info.push({ type: 'Feature', properties: { k: 'ngap' }, geometry: { type: 'LineString', coordinates: [B.c, B.ngap.diem.p] } }); }
    else info.push({ type: 'Feature', properties: { k: 'ngap', t: 'Ngập: Chưa có dữ liệu' }, geometry: { type: 'Point', coordinates: B.c } });
    set('info', { type: 'FeatureCollection', features: info });
    if (map.getLayer('gk3-thua-3d')) return;
    mkArrow(map);
    map.addLayer({ id: 'gk3-dosm-hit', type: 'line', source: 'dosm', metadata: { gk3: 'duong' }, paint: { 'line-color': '#000', 'line-opacity': 0.001, 'line-width': 22 } });
    map.addLayer({ id: 'gk3-dv-vien', type: 'line', source: 'dv', filter: ['==', ['get', 'loai'], 'osm'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#fff', 'line-width': 14 } });
    map.addLayer({ id: 'gk3-dv', type: 'line', source: 'dv', filter: ['==', ['get', 'loai'], 'osm'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': XANH, 'line-width': 10 } });
    map.addLayer({ id: 'gk3-dv-uoc', type: 'line', source: 'dv', filter: ['==', ['get', 'loai'], 'uoc'], paint: { 'line-color': XANH, 'line-width': 6, 'line-dasharray': [1.2, 1] } });
    map.addLayer({ id: 'gk3-dv-mui', type: 'symbol', source: 'dv', filter: ['==', ['get', 'loai'], 'osm'], layout: { 'symbol-placement': 'line', 'symbol-spacing': 90, 'icon-image': 'gk3-mui', 'icon-size': 1, 'icon-rotation-alignment': 'map', 'icon-allow-overlap': true } });
    map.addLayer({ id: 'gk3-dv-uoc-ten', type: 'symbol', source: 'dv', filter: ['==', ['get', 'loai'], 'uoc'], layout: { 'symbol-placement': 'line-center', 'text-field': 'đoạn ước tính', 'text-font': ['Noto Sans Bold'], 'text-size': 16, 'text-offset': [0, -1], 'text-allow-overlap': true }, paint: { 'text-color': '#0369A1', 'text-halo-color': '#fff', 'text-halo-width': 2 } });
    map.addLayer({ id: 'gk3-nha', type: 'fill-extrusion', source: 'openmaptiles', 'source-layer': 'building', minzoom: 14, paint: { 'fill-extrusion-color': '#E9E2D8', 'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 7], 'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0], 'fill-extrusion-opacity': 0.82 } });
    map.addLayer({ id: 'gk3-thua-nen', type: 'fill', source: 'thua', paint: { 'fill-color': CAM, 'fill-opacity': 0.6 } });
    map.addLayer({ id: 'gk3-thua-sang', type: 'line', source: 'thua', paint: { 'line-color': '#FFB36B', 'line-width': 14, 'line-blur': 8, 'line-opacity': 0.9 } });
    map.addLayer({ id: 'gk3-thua-cham', type: 'circle', source: 'tam', maxzoom: 16.5, paint: { 'circle-radius': 14, 'circle-color': CAM, 'circle-opacity': 0.85, 'circle-stroke-color': '#fff', 'circle-stroke-width': 3, 'circle-blur': 0.1 } });
    if (!map.__nhip) map.__nhip = setInterval(function () { try { if (W.__gk3Quay && !map.__quay) return; if (!map.style || !map.getLayer('gk3-thua-sang')) return; } catch (e) { clearInterval(map.__nhip); return; } var t = (performance.now() % 1600) / 1600, k = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI); map.setPaintProperty('gk3-thua-sang', 'line-width', 10 + 10 * k); map.setPaintProperty('gk3-thua-sang', 'line-opacity', 0.55 + 0.4 * k); map.setPaintProperty('gk3-thua-cham', 'circle-radius', 12 + 6 * k); }, 90);
    map.addLayer({ id: 'gk3-thua-3d', type: 'fill-extrusion', source: 'thua', paint: { 'fill-extrusion-color': CAM, 'fill-extrusion-height': B.caoKhoi || 9, 'fill-extrusion-opacity': 0.88 } });
    map.addLayer({ id: 'gk3-thua-vien', type: 'line', source: 'thua', paint: { 'line-color': '#FFFFFF', 'line-width': 3 } });
    map.addLayer({ id: 'gk3-thua-vien2', type: 'line', source: 'thua', paint: { 'line-color': CAM, 'line-width': 2, 'line-dasharray': [2, 1] } });
    map.addLayer({ id: 'gk3-dv-dau', type: 'symbol', source: 'dv', filter: ['==', ['get', 'loai'], 'dau'], layout: { 'text-field': ['get', 't'], 'text-font': ['Noto Sans Bold'], 'text-size': 17, 'text-anchor': 'bottom', 'text-offset': [0, -0.6], 'text-allow-overlap': true, 'text-max-width': 14 }, paint: { 'text-color': '#0369A1', 'text-halo-color': '#fff', 'text-halo-width': 2.4 } });
    mkIcons(map);
    map.addLayer({ id: 'gk3-poi-cum', type: 'circle', source: 'poi', filter: ['has', 'point_count'], paint: { 'circle-radius': ['step', ['get', 'point_count'], 17, 10, 21, 30, 26], 'circle-color': NAVY, 'circle-stroke-color': '#fff', 'circle-stroke-width': 3, 'circle-opacity': 0.92 } });
    map.addLayer({ id: 'gk3-poi-cum-so', type: 'symbol', source: 'poi', filter: ['has', 'point_count'], layout: { 'text-field': ['concat', ['get', 'point_count_abbreviated'], ''], 'text-font': ['Noto Sans Bold'], 'text-size': 16, 'text-allow-overlap': true }, paint: { 'text-color': '#fff' } });
    map.addLayer({ id: 'gk3-poi', type: 'symbol', source: 'poi', filter: ['!', ['has', 'point_count']], layout: { 'icon-image': ['get', 'icon'], 'icon-size': 0.5, 'icon-allow-overlap': true, 'text-field': ['get', 'nhan'], 'text-font': ['Noto Sans Bold'], 'text-size': 16, 'text-anchor': 'top', 'text-offset': [0, 1.2], 'text-max-width': 12, 'text-optional': true }, paint: { 'text-color': ['get', 'mau'], 'text-halo-color': '#fff', 'text-halo-width': 2.6 } });
    map.on('click', 'gk3-poi-cum', function (e) { var f = e.features[0]; map.getSource('poi').getClusterExpansionZoom(f.properties.cluster_id).then(function (z) { map.easeTo({ center: f.geometry.coordinates, zoom: z + 0.3 }); }); });
    var tl = function (k, off, mau) { return { id: 'gk3-info-' + k, type: 'symbol', source: 'info', filter: ['all', ['==', ['get', 'k'], k], ['==', ['geometry-type'], 'Point']], layout: { visibility: 'none', 'text-field': ['get', 't'], 'text-font': ['Noto Sans Bold'], 'text-size': 17, 'text-offset': off, 'text-anchor': 'top', 'text-allow-overlap': true, 'text-max-width': 16 }, paint: { 'text-color': '#fff', 'text-halo-color': mau, 'text-halo-width': 5 } }; };
    map.addLayer({ id: 'gk3-info-ngap-l', type: 'line', source: 'info', filter: ['all', ['==', ['get', 'k'], 'ngap'], ['==', ['geometry-type'], 'LineString']], layout: { visibility: 'none' }, paint: { 'line-color': '#1D4ED8', 'line-width': 3, 'line-dasharray': [2, 2] } });
    map.addLayer(tl('cao', [0, 1.2], '#92400E')); map.addLayer(tl('lun', [0, 2.8], '#475569')); map.addLayer(tl('ngap', [0, 1.2], '#1D4ED8'));
    map.addLayer({ id: 'gk3-tam', type: 'symbol', source: 'tam', layout: { 'text-field': ['get', 't'], 'text-font': ['Noto Sans Bold'], 'text-size': 20, 'text-anchor': 'bottom', 'text-offset': [0, -2.2], 'text-allow-overlap': true }, paint: { 'text-color': '#fff', 'text-halo-color': CAM, 'text-halo-width': 4 } });
  }

  // ================= 4. MÁY QUAY + ẢNH TRONG CẢNH =================
  function camPlan(B, T) {
    var c = B.c, dv = (B.vao && B.vao.duong.length > 1) ? B.vao.duong.slice() : [c, c];
    var hasRoute = lineLen(dv) > 8, b0 = hasRoute ? bearing(dv[0], dv[dv.length - 1]) : 0, last = hasRoute ? along(dv, 1).b : 0;
    var Lr = lineLen(dv), t1 = T >= 20 ? 3 : 2, t2 = hasRoute ? t1 + (T >= 20 ? Math.max(4, Math.min(9, Lr / 45)) : Math.max(3, Math.min(5, Lr / 60))) : t1, t3 = T - (T >= 20 ? 3 : 2.5);
    var dz = B.dz || 0; var F0 = function (t) {
      if (t < t1) { var u = ease(t / t1), s = hasRoute ? dv[0] : c; return { center: [s[0] + (c[0] - s[0]) * (1 - u) * 0.5, s[1] + (c[1] - s[1]) * (1 - u) * 0.5], zoom: 16.2 + u * 2.3, pitch: 30 + u * 30, bearing: lerpAng(0, b0, u) }; }
      if (t < t2) { var a = along(dv, ease((t - t1) / (t2 - t1))); return { center: a.p, zoom: (Lr > 250 ? 17.9 : 18.5) + (t - t1) / (t2 - t1) * (Lr > 250 ? 1.0 : 0.4), pitch: 62, bearing: lerpAng(b0, a.b, 0.5) }; }
      if (t < t3) { var e = ease((t - t2) / (t3 - t2)); return { center: c, zoom: 18.9 - 1.5 * e, pitch: 60 - 8 * e, bearing: last + 360 * e }; }
      var w = ease(Math.min(1, (t - t3) / (T >= 20 ? 2.5 : 2.2))); return { center: c, zoom: 17.4 - w * 1.1, pitch: 52 - w * 52, bearing: (last + 360) * (1 - w) };
    };
    var F = function (t) { var v = F0(t); v.zoom += (t < t1 ? dz * ease(t / t1) : dz); return v; };
    F.tienDo = function (t) { if (t < t1 * 0.6) return -1; if (t < t1) return 0; if (t < t2) return ease((t - t1) / (t2 - t1)); return 1; };
    return F;
  }
  /** Vẽ ảnh thật lên cảnh: ≤7 ảnh → thẻ ảnh đứng trước thửa phía đường vào; ≥8 ảnh → vòng ảnh quanh thửa. */
  function veAnh(ctx, map, B, anh, pr, rects, CW, CH) {
    if (!anh || !anh.length) return;
    var z = map.getZoom(), sc = Math.pow(2, z - 18.6) * pr, n = anh.length, pts = [];
    if (n >= 8) { var R = 18; for (var i = 0; i < n; i++) { var a = i / n * 2 * Math.PI; pts.push([B.c[0] + Math.sin(a) * R / kx(B.c[1]), B.c[1] + Math.cos(a) * R / 110574]); } }
    else { var f = B.vao && B.vao.uoc ? B.vao.uoc[1] : B.c, dir = B.vao && B.vao.uoc ? bearing(B.vao.uoc[1], B.vao.uoc[0]) : 180, rr = (dir + 90) * Math.PI / 180;
      for (i = 0; i < n; i++) { var off = (i - (n - 1) / 2) * 7; pts.push([f[0] + Math.sin(rr) * off / kx(f[1]), f[1] + Math.cos(rr) * off / 110574]); } }
    var L = pts.map(function (p, i) { var s = map.project(p); return { x: s.x * pr, y: s.y * pr, im: anh[i] }; }).sort(function (a, b) { return a.y - b.y; });
    var P = map.project(B.c); P = { x: P.x * pr, y: P.y * pr }; var cvs = map.getCanvas(); CW = CW || cvs.clientWidth * pr; CH = CH || cvs.clientHeight * pr; var M = 10 * pr, xong = [];
    L.forEach(function (o) {
      var w = Math.max(56 * pr, Math.min(170 * pr, 110 * sc)), im = o.im, h = w * (im.height / im.width || 0.75);
      var vx = o.x - P.x, vy = o.y - P.y, vl = Math.hypot(vx, vy); if (vl < 4 * pr) { vx = 0; vy = 1; vl = 1; } vx /= vl; vy /= vl;
      var d = Math.max(w, h) * 0.75 + 24 * pr, cx = o.x + vx * d, cy = o.y + vy * d, x = cx - w / 2, y = cy - h / 2;
      var kep = function () { x = Math.max(M, Math.min(CW - w - M, x)); y = Math.max(M, Math.min(CH - h - M, y)); };
      kep(); for (var k = 0; k < 6; k++) { var dung = xong.filter(function (q) { return x < q.x + q.w + 8 * pr && x + w + 8 * pr > q.x && y < q.y + q.h + 8 * pr && y + h + 8 * pr > q.y; })[0]; if (!dung) break; y = (y + h / 2 < dung.y + dung.h / 2 && dung.y - h - 10 * pr > M) ? dung.y - h - 10 * pr : dung.y + dung.h + 10 * pr; if (y + h > CH - M) { y = dung.y; x = (x + w / 2 < CW / 2) ? dung.x + dung.w + 10 * pr : dung.x - w - 10 * pr; } kep(); }
      xong.push({ x: x, y: y, w: w, h: h }); cx = x + w / 2; cy = y + h / 2;
      ctx.save(); ctx.strokeStyle = NAVY; ctx.lineWidth = 3 * pr; ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(cx, cy); ctx.stroke(); ctx.fillStyle = CAM; ctx.beginPath(); ctx.arc(o.x, o.y, 5 * pr, 0, 7); ctx.fill();
      ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 10 * pr; ctx.fillStyle = '#fff'; ctx.fillRect(x - 5 * pr, y - 5 * pr, w + 10 * pr, h + 10 * pr); ctx.shadowBlur = 0;
      ctx.drawImage(im, x, y, w, h);
      if (im.__thu) { var fs = Math.max(14 * pr, w / 9); ctx.font = '700 ' + fs + 'px system-ui,sans-serif'; var tw = ctx.measureText('Ảnh thử').width; ctx.fillStyle = 'rgba(243,112,33,.92)'; ctx.fillRect(x, y, tw + fs * 0.8, fs * 1.5); ctx.fillStyle = '#fff'; ctx.fillText('Ảnh thử', x + fs * 0.4, y + fs * 1.1); }
      ctx.restore(); if (rects) rects.push({ x: x / pr, y: y / pr, w: w / pr, h: h / pr, im: im });
    });
  }


  /** Ảnh thật dán thẳng lên khối thửa: ảnh 1 lên mặt tiền (cạnh nhìn ra đường vào), ảnh 2–4 lên các mặt còn lại; nhìn từ trên xuống thì ảnh 1 phủ mái. */
  var CAO_KHOI = 9; function CAO_KHOI_B(B, dg) { B.caoKhoi = dg > 80 ? Math.min(30, 9 * dg / 80) : 9; }
  function matKhoi(B) { // các cạnh của thửa, mặt tiền trước
    var r0 = B.ring, c = B.c, f = B.vao && B.vao.uoc ? B.vao.uoc[1] : null, E = [], r = [r0[0]];
    for (var z = 1; z < r0.length - 1; z++) { var pa = r[r.length - 1], pb = r0[z], pc = r0[z + 1]; if (dM(pa, pb) < 0.5) continue; var d1 = Math.abs(((bearing(pa, pb) - bearing(pb, pc)) + 540) % 360 - 180); if (d1 > 20 || dM(pb, pc) < 0.5) r.push(pb); }
    r.push(r0[r0.length - 1]); var n = r.length - 1;
    for (var i = 0; i < n; i++) { var a = r[i], b = r[i + 1], L = dM(a, b); if (L < 1.5) continue; var m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], k = kx(m[1]);
      var ex = (b[0] - a[0]) * k, ey = (b[1] - a[1]) * 110574, nx = ey / (L || 1), ny = -ex / (L || 1); if (nx * (m[0] - c[0]) * k + ny * (m[1] - c[1]) * 110574 < 0) { nx = -nx; ny = -ny; }
      E.push({ a: a, b: b, L: L, m: m, nx: nx, ny: ny, d: f ? projSeg(f, a, b).d : -L }); }
    E.sort(function (x, y) { return x.d - y.d; }); var out = E.slice(0, 1), rest = E.slice(1).sort(function (x, y) { return y.L - x.L; }); return out.concat(rest);
  }
  function ppmTai(map, p) { var b = map.getBearing() * Math.PI / 180, k = kx(p[1]), q = [p[0] + Math.cos(b) * 1 / k, p[1] - Math.sin(b) * 1 / 110574], s1 = map.project(p), s2 = map.project(q); return Math.hypot(s2.x - s1.x, s2.y - s1.y); }
  function tamGiac(ctx, im, s0, s1, s2, d0, d1, d2) { // ánh xạ affine 1 tam giác ảnh → màn hình
    ctx.save(); ctx.beginPath(); ctx.moveTo(d0[0], d0[1]); ctx.lineTo(d1[0], d1[1]); ctx.lineTo(d2[0], d2[1]); ctx.closePath(); ctx.clip();
    var den = s0[0] * (s1[1] - s2[1]) + s1[0] * (s2[1] - s0[1]) + s2[0] * (s0[1] - s1[1]); if (!den) { ctx.restore(); return; }
    var a = (d0[0] * (s1[1] - s2[1]) + d1[0] * (s2[1] - s0[1]) + d2[0] * (s0[1] - s1[1])) / den, b = (d0[1] * (s1[1] - s2[1]) + d1[1] * (s2[1] - s0[1]) + d2[1] * (s0[1] - s1[1])) / den,
      c = (d0[0] * (s2[0] - s1[0]) + d1[0] * (s0[0] - s2[0]) + d2[0] * (s1[0] - s0[0])) / den, d = (d0[1] * (s2[0] - s1[0]) + d1[1] * (s0[0] - s2[0]) + d2[1] * (s1[0] - s0[0])) / den,
      e = (d0[0] * (s1[0] * s2[1] - s2[0] * s1[1]) + d1[0] * (s2[0] * s0[1] - s0[0] * s2[1]) + d2[0] * (s0[0] * s1[1] - s1[0] * s0[1])) / den,
      f = (d0[1] * (s1[0] * s2[1] - s2[0] * s1[1]) + d1[1] * (s2[0] * s0[1] - s0[0] * s2[1]) + d2[1] * (s0[0] * s1[1] - s1[0] * s0[1])) / den;
    ctx.transform(a, b, c, d, e, f); ctx.drawImage(im, 0, 0); ctx.restore();
  }
  function dan4(ctx, im, Q, aspect) { // Q: [BL, BR, TR, TL] màn hình; cắt ảnh vừa tỉ lệ mặt
    var iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, sx = 0, sy = 0, sw = iw, sh = ih;
    if (iw / ih > aspect) { sw = ih * aspect; sx = (iw - sw) / 2; } else { sh = iw / aspect; sy = (ih - sh) / 2; }
    var NX = 6, NY = 4, pt = function (u, v) { var bx = Q[0][0] + (Q[1][0] - Q[0][0]) * u, by = Q[0][1] + (Q[1][1] - Q[0][1]) * u, tx = Q[3][0] + (Q[2][0] - Q[3][0]) * u, ty = Q[3][1] + (Q[2][1] - Q[3][1]) * u; return [bx + (tx - bx) * v, by + (ty - by) * v]; },
      sp = function (u, v) { return [sx + sw * u, sy + sh * (1 - v)]; };
    for (var i = 0; i < NX; i++) for (var j = 0; j < NY; j++) { var u0 = i / NX, u1 = (i + 1) / NX, v0 = j / NY, v1 = (j + 1) / NY, e = 0.004;
      tamGiac(ctx, im, sp(u0, v0), sp(u1 + e, v0), sp(u1 + e, v1 + e), pt(u0, v0), pt(u1 + e, v0), pt(u1 + e, v1 + e));
      tamGiac(ctx, im, sp(u0, v0), sp(u1 + e, v1 + e), sp(u0, v1 + e), pt(u0, v0), pt(u1 + e, v1 + e), pt(u0, v1 + e)); }
  }
  function veMatAnh(ctx, map, B, anh, pr, rects) {
    if (!anh || !anh.length || !B.ring) return;
    var pitch = map.getPitch(), sp = Math.sin(pitch * Math.PI / 180), br = map.getBearing() * Math.PI / 180, vx = Math.sin(br), vy = Math.cos(br), M = matKhoi(B);
    var P = function (p, h) { var s = map.project(p); return [s.x * pr, (s.y - h * ppmTai(map, p) * sp) * pr]; };
    var nhan = function (im, q) { if (!im.__thu) return; var fs = 15 * pr; ctx.save(); ctx.font = '700 ' + fs + 'px system-ui,sans-serif'; var tw = ctx.measureText('Ảnh thử').width, x = Math.min(q[0][0], q[3][0]), y = Math.min(q[3][1], q[2][1]); ctx.fillStyle = 'rgba(243,112,33,.92)'; ctx.fillRect(x, y, tw + fs * 0.8, fs * 1.45); ctx.fillStyle = '#fff'; ctx.fillText('Ảnh thử', x + fs * 0.4, y + fs * 1.08); ctx.restore(); };
    var hop = function (q, im) { var xs = q.map(function (p) { return p[0] / pr; }), ys = q.map(function (p) { return p[1] / pr; }); if (rects) rects.push({ x: Math.min.apply(0, xs), y: Math.min.apply(0, ys), w: Math.max.apply(0, xs) - Math.min.apply(0, xs), h: Math.max.apply(0, ys) - Math.min.apply(0, ys), im: im }); };
    if (pitch < 22) { // nhìn từ trên: ảnh 1 phủ mái (cắt theo ranh)
      var im = anh[0], R = B.ring.map(function (p) { return P(p, (B.caoKhoi || CAO_KHOI)); }), xs = R.map(function (p) { return p[0]; }), ys = R.map(function (p) { return p[1]; }), x0 = Math.min.apply(0, xs), y0 = Math.min.apply(0, ys), w = Math.max.apply(0, xs) - x0, h = Math.max.apply(0, ys) - y0;
      if (w < 6 || h < 6) return; ctx.save(); ctx.beginPath(); R.forEach(function (p, i) { i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.clip(); var iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, s = Math.max(w / iw, h / ih); ctx.globalAlpha = 0.95; ctx.drawImage(im, x0 + (w - iw * s) / 2, y0 + (h - ih * s) / 2, iw * s, ih * s); ctx.restore();
      ctx.save(); ctx.strokeStyle = CAM; ctx.lineWidth = 3 * pr; ctx.beginPath(); R.forEach(function (p, i) { i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.stroke(); ctx.restore();
      var q0 = [[x0, y0 + h], [x0 + w, y0 + h], [x0 + w, y0], [x0, y0]]; nhan(im, q0); hop(q0, im); return;
    }
    var ve = M.map(function (e, i) { var s1 = map.project(e.a), s2 = map.project(e.b); return { e: e, i: i, vis: (e.nx * vx + e.ny * vy) < -0.08, sw: Math.abs(s2.x - s1.x) }; }).filter(function (o) { return o.vis && o.sw > 14; });
    ve.sort(function (x, y) { return (x.i === 0 ? -1e6 : -x.sw) - (y.i === 0 ? -1e6 : -y.sw); }); ve = ve.slice(0, Math.min(anh.length, 3)); ve.forEach(function (o, j) { o.im = anh[j]; });
    ve.forEach(function (o) { var e = o.e, a = e.a, b = e.b; // hướng trái→phải khi nhìn vào mặt
      var Q = [P(a, 0), P(b, 0), P(b, B.caoKhoi || CAO_KHOI), P(a, B.caoKhoi || CAO_KHOI)]; if (Q[1][0] < Q[0][0]) Q = [Q[1], Q[0], Q[3], Q[2]];
      if (Math.abs(Q[1][0] - Q[0][0]) < 8 * pr) return;
      dan4(ctx, o.im, Q, Math.max(0.4, Math.min(3, e.L / (B.caoKhoi || CAO_KHOI))));
      ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5 * pr; ctx.beginPath(); ctx.moveTo(Q[0][0], Q[0][1]); Q.forEach(function (p) { ctx.lineTo(p[0], p[1]); }); ctx.closePath(); ctx.stroke(); ctx.restore();
      nhan(o.im, Q); hop(Q, o.im); });
  }
  /** Mốc thông tin dọc đường vào (chỉ khi có dữ liệu): cách mặt tiền, hẻm nhỏ nhất, lộ giới (khoá nếu chưa mở), hẻm trước nhà. */
  function mocDuong(B, moKhoa) {
    var v = B.vao, M = []; if (!v) return M;
    if (v.matTien) M.push({ t: 'Mặt tiền ' + (v.tenDuong || 'đường lớn'), p: v.uoc[0], u: 0 });
    else { if (v.mtTen) M.push({ t: (/^đường/i.test(v.mtTen) ? 'Mặt tiền ' : 'Mặt tiền đường ') + v.mtTen, p: v.uoc[0], u: 0.95 }); if (v.cachM >= 5 && v.re) M.push({ t: (v.mtTen ? 'Cách đường lớn ' : 'Cách mặt tiền ') + (v.tenDuong ? v.tenDuong + ' ' : '') + fmt(v.cachM) + ' m', p: v.re, u: 0 }); }
    var laHem = function (hw, ten) { return /^(hẻm|hem|ngõ|ngách|kiệt|kiet)/i.test(ten || '') || (!ten && !/^(trunk|primary|secondary|tertiary)/.test(hw || '')) || /^(service|footway|path|living_street|alley|track)$/.test(hw || ''); };
    var dr = v.doRong; if (dr && dr.nho && !(dr.truoc && Math.abs(dr.truoc - dr.nho.w) < 0.35)) { var dn = (v.doan || []).reduce(function (x, y) { return !x || Math.abs(y.u - dr.nho.u) < Math.abs(x.u - dr.nho.u) ? y : x; }, null); M.push({ t: (dn && !laHem(dn.hw, dn.ten) ? 'Đường nhỏ nhất ≈ ' : 'Hẻm nhỏ nhất ≈ ') + fmt(dr.nho.w, 1) + ' m', p: dr.nho.p, u: dr.nho.u }); }
    var hem = dr && dr.nho ? [] : (v.doan || []).filter(function (d) { return d.rong && d.hang >= 2; }); if (hem.length) { var mn = hem.reduce(function (x, y) { return y.rong < x.rong ? y : x; }); if (!v.truoc || v.truoc.rong !== mn.rong || hem.length > 1) M.push({ t: 'Hẻm nhỏ nhất ' + fmt(mn.rong, 1) + ' m', p: mn.p, u: mn.u }); }
    if (B.loGioi && moKhoa) M.push({ t: 'Lộ giới ' + fmt(B.loGioi, 1) + ' m', p: v.uoc[0], u: 0.9 }); else M.push({ t: 'Lộ giới 🔒', p: (v.duong && v.duong.length > 1 && lineLen(v.duong) > 25) ? along(v.duong, Math.max(0.5, 1 - 18 / lineLen(v.duong))).p : v.uoc[0], u: 0.85, khoa: true });
    if (dr && dr.truoc) M.push({ t: (v.matTien || v.mtTen || !laHem(v.truoc && v.truoc.hw, v.truoc && v.truoc.ten) ? 'Đường trước nhà ≈ ' : 'Hẻm trước nhà hiện hữu ≈ ') + fmt(dr.truoc, 1) + ' m', p: v.uoc[0], u: 1 });
    else if (v.truoc && v.truoc.rong) M.push({ t: (v.matTien ? 'Đường trước nhà ' : 'Hẻm trước nhà hiện hữu ') + fmt(v.truoc.rong, 1) + ' m', p: v.uoc[0], u: 1 });
    return M;
  }
  function veMoc(ctx, map, B, tien, pr, rects) {
    var M = B.moc || []; if (!M.length) return; var cho = {}, xong = [];
    M.forEach(function (m) { if (tien < m.u - 1e-6) return; var s = map.project(m.p), x = s.x * pr, y = s.y * pr; if (x < 0 || y < 0 || x > ctx.canvas.width || y > ctx.canvas.height) return; var key = Math.round(x / 40) + ',' + Math.round(y / 40), k = cho[key] = (cho[key] || 0) + 1;
      var fs = 16 * pr; ctx.save(); ctx.font = '700 ' + fs + 'px system-ui,sans-serif'; var tw = ctx.measureText(m.t).width, w = tw + fs * 1.2, h = fs * 1.9, bx = x - w / 2, by = y - 18 * pr - k * (h + 6 * pr);
      var cw = ctx.canvas.width, chh = ctx.canvas.height; bx = Math.max(6 * pr, Math.min(cw - w - 6 * pr, bx)); by = Math.max(6 * pr, Math.min(chh - h - 6 * pr, by));
      for (var g2 = 0; g2 < 6; g2++) { var dd = xong.filter(function (q) { return bx < q.x + q.w + 4 * pr && bx + w + 4 * pr > q.x && by < q.y + q.h + 4 * pr && by + h + 4 * pr > q.y; })[0]; if (!dd) break; by = dd.y - h - 6 * pr; if (by < 6 * pr) { by = dd.y + dd.h + 6 * pr; } } xong.push({ x: bx, y: by, w: w, h: h });
      ctx.strokeStyle = m.khoa ? '#64748B' : NAVY; ctx.lineWidth = 2 * pr; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(bx + w / 2, by + h); ctx.stroke(); ctx.fillStyle = m.khoa ? '#64748B' : NAVY; ctx.beginPath(); ctx.arc(x, y, 4.5 * pr, 0, 7); ctx.fill();
      ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = 6 * pr; ctx.fillStyle = m.khoa ? '#F1F5F9' : NAVY; rr(ctx, bx, by, w, h, h / 2); ctx.fill(); ctx.shadowBlur = 0; ctx.lineWidth = 2 * pr; ctx.strokeStyle = CAM; ctx.stroke();
      ctx.fillStyle = m.khoa ? NAVY : '#fff'; ctx.fillText(m.t, bx + fs * 0.6, by + h * 0.68); ctx.restore(); if (rects) rects.push({ x: bx / pr, y: by / pr, w: w / pr, h: h / pr, m: m }); });
  }

  // ================= 5. VIDEO MP4 TRÊN TRÌNH DUYỆT =================
  function tieuDe(B) { var t = B.thua; return [(t.so_thua ? 'Thửa ' + t.so_thua : 'Thửa') + (t.so_to ? ' · Tờ ' + t.so_to : '') + (t.dien_tich ? ' · ' + fmt(t.dien_tich, 2) + ' m²' : ''), [t.xa, t.tinh].filter(Boolean).join(', ')]; }
  function veKhung(ctx, W2, H2, pr, B, doc) {
    var td = tieuDe(B); ctx.save(); ctx.font = '700 ' + (17 * pr) + 'px system-ui,sans-serif'; var w1 = Math.max(ctx.measureText('Gnhà · ' + td[0]).width, (ctx.font = '500 ' + (16 * pr) + 'px system-ui,sans-serif', ctx.measureText(td[1]).width)) + 28 * pr;
    ctx.fillStyle = 'rgba(255,255,255,.95)'; rr(ctx, 10 * pr, 10 * pr, Math.min(w1, W2 - 20 * pr), 56 * pr, 12 * pr); ctx.fill();
    ctx.font = '800 ' + (17 * pr) + 'px system-ui,sans-serif'; ctx.fillStyle = CAM; ctx.fillText('Gnhà', 24 * pr, 34 * pr); var gw = ctx.measureText('Gnhà ').width;
    ctx.fillStyle = NAVY; ctx.font = '600 ' + (17 * pr) + 'px system-ui,sans-serif'; ctx.fillText('· ' + td[0], 24 * pr + gw, 34 * pr);
    ctx.font = '500 ' + (16 * pr) + 'px system-ui,sans-serif'; ctx.fillStyle = '#475569'; ctx.fillText(td[1], 24 * pr, 56 * pr);
    // chú giải
    var items = [[CAM, 'Thửa'], [XANH, 'Đường vào (OSM)']]; if (B.vao && B.vao.uocM > 2) items.push([XANH, 'Đoạn ước tính', 1]);
    ctx.font = '700 ' + (16 * pr) + 'px system-ui,sans-serif'; var lw = items.reduce(function (s, it) { return s + ctx.measureText(it[1]).width + 44 * pr; }, 12 * pr);
    var ly = H2 - (doc ? 92 : 46) * pr; ctx.fillStyle = 'rgba(255,255,255,.93)'; rr(ctx, 10 * pr, ly, lw, 34 * pr, 10 * pr); ctx.fill();
    var x = 22 * pr; items.forEach(function (it) { ctx.fillStyle = it[0]; if (it[2]) { for (var k = 0; k < 3; k++) ctx.fillRect(x + k * 10 * pr, ly + 14 * pr, 6 * pr, 6 * pr); } else ctx.fillRect(x, ly + 14 * pr, 26 * pr, 6 * pr); ctx.fillStyle = NAVY; ctx.fillText(it[1], x + 32 * pr, ly + 23 * pr); x += ctx.measureText(it[1]).width + 44 * pr; });
    ctx.font = '500 ' + (12 * pr) + 'px system-ui,sans-serif'; var at = '© OpenStreetMap'; var aw = ctx.measureText(at).width; ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillRect(W2 - aw - 14 * pr, H2 - 20 * pr, aw + 10 * pr, 18 * pr); ctx.fillStyle = '#334155'; ctx.fillText(at, W2 - aw - 9 * pr, H2 - 6 * pr);
    ctx.restore();
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function veIntro(ctx, W2, H2, pr, B, anh, t, T) { // ảnh thật phóng chậm, chuyển mờ
    var n = anh.length, per = T / n, i = Math.min(n - 1, Math.floor(t / per)), u = (t - i * per) / per, im = anh[i];
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W2, H2);
    var s = Math.max(W2 / im.width, H2 / im.height) * (1.04 + 0.08 * u), w = im.width * s, h = im.height * s; ctx.globalAlpha = Math.min(1, u * 4, (1 - u) * 6 + 0.2); ctx.drawImage(im, (W2 - w) / 2, (H2 - h) / 2, w, h); ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(20,33,61,.82)'; ctx.fillRect(0, H2 - 80 * pr, W2, 80 * pr); ctx.fillStyle = '#fff'; ctx.font = '800 ' + (22 * pr) + 'px system-ui,sans-serif'; ctx.fillText((im.__thu ? 'Ảnh thử · ' : 'Ảnh thực tế · ') + tieuDe(B)[0], 20 * pr, H2 - 46 * pr); ctx.font = '500 ' + (17 * pr) + 'px system-ui,sans-serif'; ctx.fillText(tieuDe(B)[1], 20 * pr, H2 - 18 * pr);
  }
  /** Quay video cho bộ dữ liệu B. o: { ti_le:'16:9'|'9:16', cao:1080|720, fps, giay, anh:[HTMLImageElement], tienTrinh(p) } → Promise<{blob, loai:'mp4'|'webm', ghiChu}> */
  function quayVideo(B, o) {
    o = o || {}; var VQ = W.GK3_VQ || {}; var doc = o.ti_le === '9:16', fps = o.fps || VQ.fps || 20, T = o.giay || VQ.giay || 15, anh = o.anh || [], Ti = anh.length ? Math.min(4, Math.max(2.4, anh.length * 1.0)) : 0, kMap = o.kMap || VQ.kMap || ((o.cao || 720) >= 1080 ? 1 : 0.6), TK = { cho: 0, tCho: 0, tVe: 0, tNap: 0 };
    var cao = o.cao || 720, pr = cao / 720, cssW = doc ? 720 * 9 / 16 * 16 / 9 / (16 / 9) * (9 / 16) * (16 / 9) : 1280, cssH = 720;
    if (doc) { cssW = 405; cssH = 720; } // 9:16 → 405×720 CSS, pr=1.5 → 608×1080 ... nâng pr để ra 1080×1920
    if (doc) { pr = (cao >= 1080 ? 1080 : 720) / 405; }
    var Wpx = Math.round(cssW * pr / 2) * 2, Hpx = Math.round(cssH * pr / 2) * 2;
    var host = el('div'); host.style.cssText = 'position:fixed;left:-20000px;top:0;width:' + cssW + 'px;height:' + cssH + 'px;'; document.body.appendChild(host);
    var plan = camPlan(B, T);
    return gnhaStyle().then(function (style) {
      var map = new maplibregl.Map({ container: host, style: style, center: B.c, zoom: 17, pitch: 50, interactive: false, attributionControl: false, preserveDrawingBuffer: true, fadeDuration: 0, pixelRatio: pr * kMap, antialias: !!(VQ.aa), maxTileCacheSize: 400 });
      return new Promise(function (ok) { map.on('load', function () { themLop(map, B); if (o.hien) { var H = o.hien, L = { nha: ['gk3-nha'], ti: ['gk3-poi', 'gk3-poi-cum', 'gk3-poi-cum-so'], cao: ['gk3-info-cao'], ngap: ['gk3-info-ngap', 'gk3-info-ngap-l'], lun: ['gk3-info-lun'] }; Object.keys(L).forEach(function (k) { L[k].forEach(function (id) { if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', H[k] ? 'visible' : 'none'); }); }); } ok(map); }); });
    }).then(function (map) {
      var cv = document.createElement('canvas'); cv.width = Wpx; cv.height = Hpx; var ctx = cv.getContext('2d');
      var nMap = Math.round(T * fps), nIntro = Math.round(Ti * fps), N = nIntro + nMap;
      function frameAt(i) {
        if (i < nIntro) { veIntro(ctx, Wpx, Hpx, pr, B, anh, i / fps, Ti); return Promise.resolve(); }
        var t = (i - nIntro) / fps, q0 = performance.now(); map.jumpTo(plan(t)); map.redraw();
        var ve = function () { TK.tVe += performance.now() - q0; ctx.drawImage(map.getCanvas(), 0, 0, Wpx, Hpx); veMatAnh(ctx, map, B, anh, Wpx / cssW); if (!o.hien || o.hien.moc !== false) veMoc(ctx, map, B, plan.tienDo(t), Wpx / cssW); veKhung(ctx, Wpx, Hpx, Wpx / cssW, B, false); };
        if (map.areTilesLoaded()) { ve(); return Promise.resolve(); }
        TK.cho++; var c0 = performance.now();
        return new Promise(function (ok) { var done = false, fin = function () { if (done) return; done = true; TK.tCho += performance.now() - c0; map.redraw(); ve(); ok(); }; map.once('idle', fin); setTimeout(fin, 700); });
      }
      // nạp trước ngói dọc đường bay (không chờ từng khung)
      var mau = []; for (var s2 = 0; s2 <= T; s2 += 1.25) mau.push(s2); var n0 = performance.now(); W.__gk3Quay = (W.__gk3Quay || 0) + 1;
      var nap = mau.reduce(function (pp, s3) { return pp.then(function () { return new Promise(function (ok) { map.jumpTo(plan(s3)); var d = false, f = function () { if (!d) { d = true; ok(); } }; map.once('idle', f); setTimeout(f, 3000); }); }); }, Promise.resolve()).then(function () { TK.tNap = performance.now() - n0; });
      var coMp4 = W.VideoEncoder && W.Mp4Muxer;
      var t0 = performance.now(); var thu = nap.then(function () { return coMp4 ? chonCodec(Wpx, Hpx, fps, o.bitrate) : null; });
      return thu.then(function (cfg) {
        if (cfg) return maHoaMp4(cfg, N, fps, cv, frameAt, o.tienTrinh).then(function (blob) { return { blob: blob, loai: 'mp4', w: Wpx, h: Hpx, giay: Math.round((performance.now() - t0) / 100) / 10, hw: cfg.hardwareAcceleration, codec: cfg.codec, soKhung: N, fps: fps, thoiLuong: Math.round(N / fps * 10) / 10, thongKe: { napNgoi: Math.round(TK.tNap / 100) / 10, veBanDo: Math.round(TK.tVe / 100) / 10, khungCho: TK.cho, choNgoi: Math.round(TK.tCho / 100) / 10 }, ghiChu: 'MP4 H.264 ' + Wpx + '×' + Hpx + ' · ' + Math.round(N / fps) + ' s · dựng ' + Math.round((performance.now() - t0) / 1000) + ' giây' }; });
        return maHoaWebm(N, fps, cv, frameAt, o.tienTrinh).then(function (blob) { return { blob: blob, loai: 'webm', w: Wpx, h: Hpx, ghiChu: 'Trình duyệt này không mã hoá được MP4 (H.264), nên xuất WebM. Mở bằng Chrome/Edge mới để có MP4.' }; });
      }).then(function (r) { W.__gk3Quay--; map.remove(); host.remove(); return r; }, function (e) { W.__gk3Quay--; map.remove(); host.remove(); throw e; });
    });
  }
  function chonCodec(w, h, fps, br) {
    var list = ['avc1.640028', 'avc1.4d0028', 'avc1.42001f', 'avc1.640033', 'avc1.42003e'], hw = ['prefer-hardware', 'no-preference'];
    br = br || (Math.max(w, h) > 1280 ? 2200000 : 1100000);
    var tries = []; hw.forEach(function (a) { list.forEach(function (c) { tries.push([c, a]); }); });
    function next(i) { if (i >= tries.length) return Promise.resolve(null); var c = { codec: tries[i][0], width: w, height: h, bitrate: br, bitrateMode: 'variable', framerate: fps, hardwareAcceleration: tries[i][1], latencyMode: 'quality', avc: { format: 'avc' } };
      return VideoEncoder.isConfigSupported(c).then(function (r) { return r.supported ? c : next(i + 1); }, function () { return next(i + 1); }); }
    return next(0);
  }
  function maHoaMp4(cfg, N, fps, cv, frameAt, tt) {
    var muxer = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), video: { codec: 'avc', width: cfg.width, height: cfg.height, frameRate: fps }, fastStart: 'in-memory' });
    var err = null, enc = new VideoEncoder({ output: function (ch, meta) { muxer.addVideoChunk(ch, meta); }, error: function (e) { err = e; } });
    enc.configure(cfg);
    var i = 0;
    function step() {
      if (err) return Promise.reject(err);
      if (i >= N) return enc.flush().then(function () { muxer.finalize(); return new Blob([muxer.target.buffer], { type: 'video/mp4' }); });
      return frameAt(i).then(function () {
        var vf = new VideoFrame(cv, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps) }); enc.encode(vf, { keyFrame: i % (fps * 4) === 0 }); vf.close(); i++;
        if (tt) tt(i / N);
        return (enc.encodeQueueSize > 6 ? new Promise(function (r) { setTimeout(r, 5); }) : Promise.resolve()).then(step);
      });
    }
    return step();
  }
  function maHoaWebm(N, fps, cv, frameAt, tt) {
    var st = cv.captureStream(0), tr = st.getVideoTracks()[0], mt = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
    var rec = new MediaRecorder(st, { mimeType: mt, videoBitsPerSecond: 8e6 }), parts = []; rec.ondataavailable = function (e) { if (e.data.size) parts.push(e.data); };
    rec.start(); var i = 0;
    function step() { if (i >= N) return new Promise(function (ok) { rec.onstop = function () { ok(new Blob(parts, { type: 'video/webm' })); }; rec.stop(); });
      return frameAt(i).then(function () { tr.requestFrame && tr.requestFrame(); i++; if (tt) tt(i / N); return new Promise(function (r) { setTimeout(r, 1000 / fps); }); }).then(step); }
    return step();
  }

  // ================= 6. KHỐI 3D GIAO DIỆN (thẻ gọn, một màn hình) =================
  var CSS = '.gk3{position:relative;display:flex;flex-direction:column;height:100%;min-height:420px;background:' + KEM + ';font:16px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:' + NAVY + ';overflow:hidden;border-radius:14px}' +
    '.gk3 *{box-sizing:border-box}.gk3-map{position:relative;flex:1;min-height:0}.gk3-ov{position:absolute;inset:0;pointer-events:none;z-index:1}' +
    '.gk3-top{position:absolute;top:10px;left:10px;right:10px;display:flex;gap:8px;align-items:flex-start;justify-content:space-between;z-index:3;pointer-events:none}.gk3-top>*{pointer-events:auto}' +
    '.gk3-brand{background:rgba(255,255,255,.95);border-radius:12px;padding:6px 12px;box-shadow:0 1px 6px rgba(0,0,0,.18);font-size:16px;line-height:1.25}.gk3-brand b{color:' + CAM + '}.gk3-brand small{display:block;font-size:16px;color:#475569}' +
    '.gk3-tools{display:flex;flex-direction:column;gap:6px;max-height:calc(100% - 70px);overflow:auto;padding:4px}.gk3-ib{width:48px;height:48px;border:0;border-radius:50%;background:#fff;box-shadow:0 1px 6px rgba(0,0,0,.2);font-size:22px;cursor:pointer;display:flex;align-items:center;justify-content:center;position:relative;color:' + NAVY + '}.gk3-ib{border:2px solid #CBD5E1!important;transition:transform .15s,box-shadow .2s,background .2s;font-weight:800;font-size:18px}.gk3-ib:active{transform:scale(.92)}.gk3-ib.on{background:' + NAVY + ';color:#fff;border-color:' + CAM + '!important;box-shadow:0 0 0 3px rgba(243,112,33,.55),0 0 16px rgba(243,112,33,.75);animation:gk3p 1.8s ease-in-out infinite}.gk3-ib.on span{display:inline-block}.gk3-ib.on.xoay span{animation:gk3s 2.4s linear infinite}@keyframes gk3p{50%{box-shadow:0 0 0 6px rgba(243,112,33,.25),0 0 22px rgba(243,112,33,.9)}}@keyframes gk3s{to{transform:rotate(360deg)}}' +
    '.gk3-attr{position:absolute;right:6px;bottom:4px;z-index:2;font-size:11px;color:#334155;background:rgba(255,255,255,.7);padding:0 5px;border-radius:6px}.gk3-attr a{color:inherit}' +
    '.gk3-msg{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:4;background:rgba(20,33,61,.9);color:#fff;border-radius:14px;padding:12px 16px;max-width:86%;text-align:center;display:none}.gk3-msg.mo{display:block}' +
    '.gk3-cards{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;padding:10px;background:' + KEM + ';flex:0 0 auto;scrollbar-width:none}.gk3-cards::-webkit-scrollbar{display:none}' +
    '.gk3-card{scroll-snap-align:start;flex:0 0 min(78%,300px);background:#fff;border-radius:14px;box-shadow:0 1px 5px rgba(20,33,61,.15);padding:10px 14px;cursor:pointer;border-top:4px solid ' + CAM + ';user-select:none;touch-action:pan-x}' +
    '.gk3-card h4{margin:0;font-size:17px;display:flex;align-items:center;gap:6px}.gk3-card h4 .ar{margin-left:auto;color:#94a3b8;font-size:16px}.gk3-card p{margin:2px 0 0;font-size:16px;color:#334155;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gk3-card.khoa{border-top-color:' + NAVY + '}' +
    '.gk3-sheet{position:absolute;left:0;right:0;bottom:0;z-index:6;background:#fff;border-radius:18px 18px 0 0;box-shadow:0 -4px 18px rgba(0,0,0,.2);max-height:78%;display:flex;flex-direction:column;transform:translateY(105%);transition:transform .25s}.gk3-sheet.mo{transform:none}' +
    '.gk3-sh-h{position:relative;display:flex;align-items:center;gap:8px;padding:10px 10px 6px 16px;border-bottom:1px solid #eef2f7;touch-action:none}.gk3-sh-h b{flex:1;font-size:18px}.gk3-grab{position:absolute;top:4px;left:50%;width:44px;height:5px;margin-left:-22px;border-radius:3px;background:#cbd5e1}' +
    '.gk3-sh-h button{width:44px;height:44px;border:0;border-radius:50%;background:#f1f5f9;font-size:18px;cursor:pointer}.gk3-sh-b{overflow:auto;padding:12px 16px 16px;font-size:16px}.gk3-sh-b table{width:100%;border-collapse:collapse}.gk3-sh-b td{padding:6px 4px;border-bottom:1px solid #f1f5f9;vertical-align:top}.gk3-sh-b td:last-child{text-align:right;font-weight:700;white-space:nowrap;padding-left:10px}' +
    '.gk3-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:48px;padding:0 16px;border:0;border-radius:12px;background:' + CAM + ';color:#fff;font:700 16px system-ui;cursor:pointer;text-decoration:none;margin:4px 4px 4px 0}.gk3-btn.n{background:' + NAVY + '}.gk3-btn.g{background:#f1f5f9;color:' + NAVY + '}.gk3-btn[disabled]{opacity:.5}' +
    '.gk3-note{font-size:16px;color:#64748b;margin-top:6px}.gk3-badge{display:inline-block;background:' + NAVY + ';color:#fff;border-radius:999px;padding:2px 10px;font-size:16px;font-weight:700}' +
    '.gk3-nen{position:absolute;left:10px;bottom:10px;z-index:4;display:flex;flex-direction:column;align-items:flex-start;gap:6px}.gk3-nen-b{min-height:44px;padding:0 14px;border:2px solid #CBD5E1;border-radius:12px;background:#fff;color:' + NAVY + ';font:800 16px system-ui;box-shadow:0 1px 6px rgba(0,0,0,.2);cursor:pointer}.gk3-nen-b.on{background:' + NAVY + ';color:#fff;border-color:' + CAM + ';box-shadow:0 0 0 3px rgba(243,112,33,.55),0 0 16px rgba(243,112,33,.75)}' +
    '.gk3-nen-l{display:none;background:#fff;border-radius:14px;box-shadow:0 4px 18px rgba(0,0,0,.25);padding:6px;max-height:60vh;overflow:auto;min-width:230px}.gk3-nen.mo .gk3-nen-l{display:block}.gk3-nen-o{display:flex;align-items:center;gap:8px;min-height:44px;padding:4px 10px;border-radius:10px;cursor:pointer;font-size:16px}.gk3-nen-o input{width:20px;height:20px;accent-color:' + CAM + '}.gk3-nen-o.on{background:#FFF1E6;font-weight:800;box-shadow:inset 3px 0 0 ' + CAM + '}.gk3-nen-o.tat{color:#94a3b8}.gk3-nen-o i{font-style:normal;font-size:16px;color:' + CAM + '}.gk3-nen-g{font-size:16px;font-weight:800;color:#64748b;padding:8px 10px 2px;border-top:1px solid #eef2f7;margin-top:4px}' +
    '.gk3-chips{position:absolute;left:8px;right:8px;bottom:8px;z-index:3;display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:4px 2px}.gk3-chips::-webkit-scrollbar{display:none}.gk3-chip{flex:0 0 auto;display:flex;align-items:center;gap:6px;min-height:44px;padding:0 14px;border:2px solid #CBD5E1;border-radius:999px;background:rgba(255,255,255,.96);color:#475569;font:700 16px system-ui;cursor:pointer;box-shadow:0 1px 5px rgba(0,0,0,.18);transition:transform .15s,background .2s}.gk3-chip span{font-size:18px;filter:grayscale(1);opacity:.7}.gk3-chip.on{background:' + NAVY + ';color:#fff;border-color:' + CAM + ';box-shadow:0 0 0 3px rgba(243,112,33,.5),0 0 14px rgba(243,112,33,.7)}.gk3-chip.on span{filter:none;opacity:1}.gk3-chip.nhay{animation:gk3n .35s}' +
    '.gk3-nen{bottom:64px!important}.gk3-attr{bottom:60px!important}.gk3-lb{position:absolute;inset:0;z-index:9;background:rgba(0,0,0,.88);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#fff;font-size:16px;padding:12px;text-align:center}.gk3-lb img{max-width:100%;max-height:75%;border-radius:10px}' +
    '.gk3-toolsw .gk3-ib,.gk3-tools .gk3-ib{width:38px!important;height:38px!important;font-size:18px!important}.gk3-tools{gap:5px!important;padding:2px!important}.gk3-toolsw{gap:5px!important}' +
    '.gk3-chip{min-height:38px!important;padding:0 11px!important;font-size:16px!important;gap:4px!important}.gk3-chip span{font-size:16px!important}.gk3-chips{gap:6px!important}.gk3-nen-b{min-height:38px!important}.gk3-mini{width:38px!important;height:38px!important}' +
    '.gk3-gal{display:none;gap:8px;overflow-x:auto;padding:8px 10px;background:#fff;flex:0 0 auto;scrollbar-width:none;border-top:1px solid #eadfd3}.gk3-gal.co{display:flex}.gk3-gal::-webkit-scrollbar{display:none}.gk3-gal-i{position:relative;flex:0 0 auto;width:96px;height:68px;padding:0;border:2px solid #E2E8F0;border-radius:10px;overflow:hidden;cursor:pointer;background:#f1f5f9}.gk3-gal-i img{width:100%;height:100%;object-fit:cover;display:block}.gk3-gal-i span{position:absolute;left:0;top:0;background:rgba(243,112,33,.92);color:#fff;font:700 12px system-ui;padding:1px 5px;border-radius:0 0 6px 0}' +
    '.gk3.toan{position:fixed!important;inset:0!important;z-index:2147483000!important;height:100vh!important;height:100dvh!important;border-radius:0!important;max-height:none!important}' +
    '.gk3-sheet.thap{transform:translateY(calc(100% - 64px))!important}' +
    '.gk3-brandw{display:flex;align-items:flex-start;gap:6px;max-width:calc(100% - 64px)}.gk3-brandw .gk3-brand{max-width:none}.gk3-brandw.thu .gk3-brand small{display:none}.gk3-brandw.thu .gk3-brand{max-width:150px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.gk3-mini{flex:0 0 auto;width:44px;height:44px;border:2px solid #CBD5E1;border-radius:12px;background:#fff;color:' + NAVY + ';font-size:16px;cursor:pointer;box-shadow:0 1px 6px rgba(0,0,0,.18)}' +
    '.gk3-cardt{flex:0 0 auto;min-height:44px;border:0;border-top:1px solid #eadfd3;background:' + KEM + ';color:' + NAVY + ';font:700 16px system-ui;cursor:pointer}.gk3.thu-the .gk3-cards{display:none}' +
    '.gk3-toolsw{display:flex;flex-direction:column;align-items:flex-end;gap:6px}.gk3-toolsw.thu .gk3-tools{display:none}.gk3-toolt.on{animation:none!important}' +
    '.gk3-tip{position:absolute;z-index:8;transform:translateY(-50%);background:' + NAVY + ';color:#fff;font:600 16px system-ui;padding:6px 12px;border-radius:10px;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .15s}.gk3-tip.mo{opacity:1}' +
    '.gk3-attr.phu{font-size:11px;background:rgba(255,255,255,.85)}.gk3-ib.nhay{animation:gk3n .35s}@keyframes gk3n{40%{transform:scale(.85);background:#FFE4D1}}' +
    '.gk3-pop .maplibregl-popup-content{font:700 16px system-ui;color:' + NAVY + ';padding:6px 12px;border-radius:10px}' +
    '.gk3-video{position:absolute;inset:0;z-index:5;background:#F6F1EA;display:none}.gk3-video.mo{display:block}.gk3-video video{width:100%;height:100%;object-fit:contain}.gk3-video .gk3-btn{position:absolute;right:10px;bottom:10px}' +
    '.gk3-photos{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.gk3-photos img{width:80px;height:80px;object-fit:cover;border-radius:10px}.gk3-in{width:100%;min-height:48px;font-size:16px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:10px;margin:4px 0}.gk3-row{display:flex;gap:8px}.gk3-row>*{flex:1}';

  function mount(root, o) {
    o = o || {};
    if (!document.getElementById('gk3-css')) { var st = el('style'); st.id = 'gk3-css'; st.textContent = CSS; document.head.appendChild(st); }
    root.innerHTML = '';
    var box = el('div', 'gk3'); root.appendChild(box);
    var mapEl = el('div', 'gk3-map'); box.appendChild(mapEl);
    var top = el('div', 'gk3-top'); mapEl.appendChild(top);
    var brandW = el('div', 'gk3-brandw'); top.appendChild(brandW);
    var brand = el('div', 'gk3-brand', '<b>Gnhà</b> · Chạm vào một thửa để dựng 3D<small>Hoặc nhập tờ/thửa ở thẻ «Tìm thửa»</small>'); brandW.appendChild(brand);
    var brandT = el('button', 'gk3-mini', '▲'); brandT.type = 'button'; brandT.title = 'Thu gọn / mở thông tin thửa'; brandW.appendChild(brandT);
    brandT.onclick = function () { var thu = brandW.classList.toggle('thu'); brandT.textContent = thu ? '▼' : '▲'; };
    var toolsW = el('div', 'gk3-toolsw'); top.appendChild(toolsW);
    var toolT = el('button', 'gk3-ib gk3-toolt', '<span>☰</span>'); toolT.type = 'button'; toolsW.appendChild(toolT);
    var fsB = el('button', 'gk3-ib gk3-fs', '<span>⛶</span>'); fsB.type = 'button'; toolsW.appendChild(fsB);
    var tools = el('div', 'gk3-tools'); toolsW.appendChild(tools);
    toolsW.classList.add('thu');
    if ((root.clientWidth || W.innerWidth) < 640) { setTimeout(function () { brandW.classList.add('thu'); brandT.textContent = '▼'; }, 0); }
    fsB.onclick = function () { var on = !box.classList.contains('toan'); box.classList.toggle('toan', on); fsB.classList.toggle('on', on); fsB.querySelector('span').textContent = on ? '✕' : '⛶'; fsB.dataset.tip = on ? 'Thu nhỏ (thoát toàn màn hình)' : 'Toàn màn hình'; document.documentElement.style.overflow = on ? 'hidden' : ''; anTip(); setTimeout(function () { if (S.map) S.map.resize(); }, 60); };
    var tip = el('div', 'gk3-tip'); mapEl.appendChild(tip);
    function hienTip(b) { var r = b.getBoundingClientRect(), m = mapEl.getBoundingClientRect(); tip.textContent = b.dataset.tip; tip.style.top = (r.top - m.top + r.height / 2) + 'px'; tip.style.right = (m.right - r.left + 8) + 'px'; tip.classList.add('mo'); }
    function anTip() { tip.classList.remove('mo'); }
    function ganTip(b, t) { b.dataset.tip = t; b.removeAttribute('title'); b.setAttribute('aria-label', t); var lp = null;
      b.addEventListener('mouseenter', function () { hienTip(b); }); b.addEventListener('mouseleave', anTip);
      b.addEventListener('touchstart', function () { lp = setTimeout(function () { hienTip(b); setTimeout(anTip, 1600); }, 450); }, { passive: true });
      ['touchend', 'touchmove', 'touchcancel'].forEach(function (n) { b.addEventListener(n, function () { clearTimeout(lp); }, { passive: true }); }); }
    ganTip(toolT, 'Mở / thu gọn công cụ'); ganTip(fsB, 'Toàn màn hình');
    toolT.onclick = function () { var thu = toolsW.classList.toggle('thu'); toolT.classList.toggle('on', !thu); toolT.querySelector('span').textContent = thu ? '☰' : '✕'; anTip(); };
    var attrEl = el('div', 'gk3-attr', '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OSM</a>'); mapEl.appendChild(attrEl);
    var msg = el('div', 'gk3-msg'); mapEl.appendChild(msg);
    var gal = el('div', 'gk3-gal'); box.appendChild(gal);
    function veGal() { gal.innerHTML = ''; gal.classList.toggle('co', S.anh.length > 0); S.anh.forEach(function (im, i) { var b = el('button', 'gk3-gal-i', '<img alt="Ảnh thực tế ' + (i + 1) + '">' + (im.__thu ? '<span>Ảnh thử</span>' : '')); b.type = 'button'; b.querySelector('img').src = im.src; b.onclick = function () { moAnh(im); }; gal.appendChild(b); }); }
    var cardT = el('button', 'gk3-cardt', '▼ Thu gọn bảng thông tin'); cardT.type = 'button'; box.appendChild(cardT);
    var cards = el('div', 'gk3-cards'); box.appendChild(cards);
    cardT.onclick = function () { var thu = box.classList.toggle('thu-the'); cardT.textContent = thu ? '▲ Mở bảng thông tin' : '▼ Thu gọn bảng thông tin'; setTimeout(function () { if (S.map) S.map.resize(); }, 50); };
    var sheet = el('div', 'gk3-sheet', '<div class="gk3-sh-h"><span class="gk3-grab"></span><b></b><button type="button" aria-label="Thu gọn">▼</button></div><div class="gk3-sh-b"></div>'); box.appendChild(sheet);
    var vbox = el('div', 'gk3-video'); mapEl.appendChild(vbox);
    var S = { map: null, B: null, anh: [], anhUrl: [], gps: null, video: null };
    W.__gk3 = S;
    function say(t, ms) { msg.innerHTML = t; msg.classList.toggle('mo', !!t); if (ms) setTimeout(function () { if (msg.innerHTML === t) msg.classList.remove('mo'); }, ms); }
    function openSheet(title, body) { sheet.querySelector('b').textContent = title; var b = sheet.querySelector('.gk3-sh-b'); b.innerHTML = ''; if (typeof body === 'string') b.innerHTML = body; else b.appendChild(body); sheet.classList.remove('thap'); sheet.classList.add('mo'); }
    function closeSheet() { sheet.classList.remove('mo'); }
    sheet.querySelector('.gk3-sh-h button').onclick = closeSheet; sheet.querySelector('.gk3-sh-h button').textContent = '✕'; sheet.querySelector('.gk3-sh-h button').setAttribute('aria-label', 'Đóng');
    (function () { var y0 = null, dy = 0, base = 0, h = sheet.querySelector('.gk3-sh-h'), PEEK = 64;
      function maxY() { return Math.max(0, sheet.offsetHeight - PEEK); }
      h.addEventListener('pointerdown', function (e) { if (e.target.tagName === 'BUTTON') return; y0 = e.clientY; base = sheet.classList.contains('thap') ? maxY() : 0; sheet.style.transition = 'none'; try { h.setPointerCapture(e.pointerId); } catch (x) {} });
      h.addEventListener('pointermove', function (e) { if (y0 == null) return; dy = Math.max(0, Math.min(maxY(), base + e.clientY - y0)); sheet.style.transform = 'translateY(' + dy + 'px)'; });
      function tha() { if (y0 == null) return; var moved = Math.abs(dy - base) > 6; y0 = null; sheet.style.transition = ''; sheet.style.transform = ''; if (!moved) { sheet.classList.toggle('thap'); return; } sheet.classList.toggle('thap', dy > maxY() * 0.4); }
      h.addEventListener('pointerup', tha); h.addEventListener('pointercancel', tha); })();
    function addCard(key, icon, title, line, body, khoa) {
      var c = el('div', 'gk3-card' + (khoa ? ' khoa' : ''), '<h4>' + icon + ' ' + title + '<span class="ar">▲</span></h4><p>' + line + '</p>'); c.dataset.k = key; var y0 = null;
      c.addEventListener('pointerdown', function (e) { y0 = e.clientY; });
      c.addEventListener('pointerup', function (e) { var dy = y0 == null ? 0 : e.clientY - y0; y0 = null; if (dy > 30) { closeSheet(); return; } openSheet(icon + ' ' + title, typeof body === 'function' ? body() : body); });
      cards.appendChild(c); return c;
    }
    function ib(icon, tip, fn, on) { var b = el('button', 'gk3-ib' + (on ? ' on' : ''), icon); b.type = 'button'; ganTip(b, tip); b.onclick = function () { fn(b); }; tools.appendChild(b); return b; }

    var ov = el('canvas', 'gk3-ov'); 
    var ready = gnhaStyle().then(function (style) {
      var map = S.map = new maplibregl.Map({ container: mapEl, style: style, center: o.center || [106.70, 10.78], zoom: o.zoom || 15, pitch: 0, maxPitch: 75, attributionControl: false, fadeDuration: 0, antialias: true, scrollZoom: true, touchZoomRotate: true, touchPitch: true, dragRotate: true, cooperativeGestures: false });
      W.__gk3map = map;
      mapEl.querySelector('.maplibregl-canvas-container').appendChild(ov);
      map.on('render', veOv);
      return new Promise(function (ok) { map.on('load', function () { ok(); }); });
    }).then(function () {
      var map = S.map;
      map.on('dragstart', dung3); map.on('wheel', function () { if (S.B && !spinning && !touring) { var p = map.project(S.B.c), c = map.getCanvas(); if (Math.hypot(p.x - c.clientWidth / 2, p.y - c.clientHeight / 2) > 40) map.easeTo({ center: S.B.c, duration: 250 }); } }); map.on('touchstart', function () { if (spinning || touring) dung3(); });
      map.on('click', function (e) {
        var hit = (S.anhRect || []).slice().reverse().filter(function (r) { return e.point.x >= r.x && e.point.x <= r.x + r.w && e.point.y >= r.y && e.point.y <= r.y + r.h; })[0];
        if (hit) { moAnh(hit.im); return; }
        var hm = (S.mocRect || []).filter(function (r) { return e.point.x >= r.x && e.point.x <= r.x + r.w && e.point.y >= r.y && e.point.y <= r.y + r.h; })[0];
        if (hm) { if (hm.m.khoa) openSheet('🔒 Lộ giới & quy hoạch', QH_HTML()); return; }
        var f = map.queryRenderedFeatures(e.point, { layers: map.getLayer('gk3-dosm-hit') ? ['gk3-dosm-hit'] : [] });
        if (f.length && !o.chiChamThua) { new maplibregl.Popup({ className: 'gk3-pop', closeButton: false }).setLngLat(e.lngLat).setText(f[0].properties.ten).addTo(map); if (S.B) return; }
        if (S.B && !S.chonThua) return;
        S.chonThua = false; if (S.btn) S.btn.chon.classList.remove('on'); chamThua(e.lngLat.lng, e.lngLat.lat);
      });
      S.btn = {};
      S.btn.xoay = ib('<span>⟳</span>', 'Xoay / Dừng xoay', function () { if (spinning || touring) { dung3(); } else spin(); }); S.btn.xoay.classList.add('xoay');
      S.btn.d3 = ib('<span>3D</span>', 'Chuyển 2D / 3D', function (b) { var d3 = !b.classList.contains('on'); b.classList.toggle('on', d3); b.querySelector('span').textContent = d3 ? '3D' : '2D'; dung3(); map.easeTo({ pitch: d3 ? 58 : 0, bearing: d3 ? map.getBearing() : 0, duration: 700 }); ['gk3-nha', 'gk3-thua-3d'].forEach(function (id) { if (map.getLayer(id)) map.setPaintProperty(id, 'fill-extrusion-opacity', d3 ? (id === 'gk3-nha' ? 0.82 : 0.88) : 0); }); }, true);
      ib('<span>＋</span>', 'Phóng to (giữ thửa ở giữa)', function (b) { nhay(b); dung3(); map.easeTo(S.B ? { center: S.B.c, zoom: map.getZoom() + 1, duration: 350 } : { zoom: map.getZoom() + 1, duration: 350 }); });
      ib('<span>－</span>', 'Thu nhỏ (giữ thửa ở giữa)', function (b) { nhay(b); dung3(); map.easeTo(S.B ? { center: S.B.c, zoom: map.getZoom() - 1, duration: 350 } : { zoom: map.getZoom() - 1, duration: 350 }); });
      ib('<span>⌖</span>', 'Về thửa', function (b) { nhay(b); if (S.B) map.flyTo({ center: S.B.c, zoom: 18.6 + (S.B.dz || 0), duration: 900 }); });
      bangNen(map); chips(map);
      S.btn.duong = ib('<span>🛣</span>', 'Đường & tên đường (bật/tắt)', function (b) { var on = !b.classList.contains('on'); b.classList.toggle('on', on); map.getStyle().layers.forEach(function (l) { if (l.metadata && l.metadata.gk3 === 'duong') map.setLayoutProperty(l.id, 'visibility', on ? 'visible' : 'none'); }); }, true);
      S.btn.chon = ib('<span>🔍</span>', 'Chọn thửa khác', function (b) { S.chonThua = !S.chonThua; b.classList.toggle('on', S.chonThua); if (S.chonThua) { dung3(); say('Chạm vào thửa cần xem trên bản đồ', 2500); map.easeTo({ pitch: 0, zoom: Math.max(map.getZoom(), 17.5), duration: 600 }); } });
      veCards(); return S;
    });
    function QH_HTML() { return '<p><span class="gk3-badge">Chuẩn TT16/2025 Bộ Xây dựng</span></p><p>Số quyết định, loại đất quy hoạch, lộ giới và pháp lý của thửa <b>không gửi sẵn về trang</b>: máy chủ Gnhà chỉ trả khi đã yêu cầu kiểm tra.</p><a class="gk3-btn n" href="' + (o.linkKiemTra || (SDP + 'cong-cu.html')) + '" target="_blank" rel="noopener">🔒 Kiểm tra</a>'; }
    function moAnh(im) { var lb = el('div', 'gk3-lb', '<img src="' + im.src + '" alt="Ảnh thực tế"><div>' + (im.__thu ? 'Ảnh thử (kiểm tra tính năng, không phải ảnh của thửa này)' : 'Ảnh thực tế do người đăng tải lên') + '</div><button class="gk3-btn n" type="button">Đóng</button>'); box.appendChild(lb); lb.onclick = function () { lb.remove(); }; }
    S.hien = { anh: true, moc: true, ti: true, nha: true, cao: false, ngap: false, lun: false };
    function chips(map) {
      var bar = el('div', 'gk3-chips'); mapEl.appendChild(bar);
      [['anh', '📷', 'Ảnh'], ['moc', '🚩', 'Đường vào'], ['ti', '🏫', 'Tiện ích'], ['nha', '🏠', 'Nhà quanh'], ['cao', '⛰', 'Cao độ'], ['ngap', '🌊', 'Ngập'], ['lun', '↧', 'Độ lún']].forEach(function (c) {
        var b = el('button', 'gk3-chip' + (S.hien[c[0]] ? ' on' : ''), '<span>' + c[1] + '</span>' + c[2]); b.type = 'button'; b.dataset.k = c[0];
        b.onclick = function () { var on = !S.hien[c[0]]; S.hien[c[0]] = on; b.classList.toggle('on', on); nhay(b); apDung(map, c[0]); map.triggerRepaint(); }; bar.appendChild(b); });
    }
    function apDung(map, k) { var v = S.hien[k] ? 'visible' : 'none', L = { nha: ['gk3-nha'], ti: ['gk3-poi', 'gk3-poi-cum', 'gk3-poi-cum-so'], cao: ['gk3-info-cao'], ngap: ['gk3-info-ngap', 'gk3-info-ngap-l'], lun: ['gk3-info-lun'], anh: [], moc: [] }[k] || [];
      L.forEach(function (id) { if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', v); }); if (k === 'ngap' && S.hien.ngap && S.B && S.B.ngap && S.B.ngap.diem) map.fitBounds([[Math.min(S.B.c[0], S.B.ngap.diem.p[0]), Math.min(S.B.c[1], S.B.ngap.diem.p[1])], [Math.max(S.B.c[0], S.B.ngap.diem.p[0]), Math.max(S.B.c[1], S.B.ngap.diem.p[1])]], { padding: 90, pitch: 45, duration: 900 }); map.triggerRepaint(); }
    function nhay(b) { b.classList.add('nhay'); setTimeout(function () { b.classList.remove('nhay'); }, 350); }
    var NEN = [
      { k: 'gnha', t: 'Nền Gnhà (mặc định)' },
      { k: 'vt_nhan', t: 'Vệ tinh có nhãn', lop: ['gk3-vetinh'], nhan: true, ng: 'Ảnh vệ tinh: Esri, Maxar, Earthstar Geographics' },
      { k: 'vt', t: 'Vệ tinh không nhãn', lop: ['gk3-vetinh'], nhan: false, ng: 'Ảnh vệ tinh: Esri, Maxar, Earthstar Geographics' },
      { k: 'osm', t: 'Đường phố (OSM)', lop: ['gk3-osmr'], nhan: false, ng: '© OpenStreetMap contributors' },
      { k: 'topo', t: 'Địa hình', lop: ['gk3-topo'], nhan: false, ng: '© OpenTopoMap (CC-BY-SA) · © OpenStreetMap' },
      { k: 'xam', t: 'Xám nhạt', xam: ['#EEF0F2', '#E2E5E9', '#D9DDE2', '#C9D3DD'] },
      { k: 'xamd', t: 'Xám đậm', xam: ['#2B2F36', '#343941', '#3D434C', '#1F3347'], toi: true },
      { k: 'g_vt', t: 'Google · Vệ tinh', g: 'satellite' }, { k: 'g_duong', t: 'Google · Đường phố', g: 'roadmap' }, { k: 'g_dh', t: 'Google · Địa hình', g: 'terrain' }
    ];
    var NEN0 = null;
    function bangNen(map) {
      var wrap = el('div', 'gk3-nen'), btn = el('button', 'gk3-nen-b', 'Nền ▴'), list = el('div', 'gk3-nen-l'); btn.type = 'button'; wrap.appendChild(list); wrap.appendChild(btn); mapEl.appendChild(wrap);
      var key = W.GK3_GOOGLE_KEY || '';
      NEN.forEach(function (n, i) { if (i === 7) list.appendChild(el('div', 'gk3-nen-g', 'Google (API chính thức)')); var lb = el('label', 'gk3-nen-o' + (n.g && !key ? ' tat' : ''), '<input type="radio" name="gk3nen" value="' + n.k + '"' + (i === 0 ? ' checked' : '') + (n.g && !key ? ' disabled' : '') + '><span>' + n.t + (n.g && !key ? ' <i>cần API key</i>' : '') + '</span>'); list.appendChild(lb); });
      btn.onclick = function () { wrap.classList.toggle('mo'); btn.innerHTML = wrap.classList.contains('mo') ? 'Nền ▾' : (S.nen && S.nen !== 'gnha' ? '● ' : '') + 'Nền ▴'; };
      list.addEventListener('change', function (e) { setNen(map, e.target.value); [].forEach.call(list.querySelectorAll('label'), function (l) { l.classList.toggle('on', l.querySelector('input').checked); }); });
      list.querySelector('label').classList.add('on');
    }
    function setNen(map, k) {
      var n = NEN.filter(function (x) { return x.k === k; })[0]; S.nen = k;
      ['gk3-vetinh', 'gk3-osmr', 'gk3-topo'].forEach(function (id) { map.setLayoutProperty(id, 'visibility', n.lop && n.lop.indexOf(id) >= 0 ? 'visible' : 'none'); });
      if (!NEN0) { NEN0 = {}; ['background', 'landuse_residential', 'building', 'water'].forEach(function (id) { if (map.getLayer(id)) NEN0[id] = map.getPaintProperty(id, map.getLayer(id).type === 'background' ? 'background-color' : 'fill-color'); }); }
      Object.keys(NEN0).forEach(function (id, i) { var pp = map.getLayer(id).type === 'background' ? 'background-color' : 'fill-color'; map.setPaintProperty(id, pp, n.xam ? n.xam[['background', 'landuse_residential', 'building', 'water'].indexOf(id)] : NEN0[id]); });
      if (n.nhan != null) { var on = n.nhan; map.getStyle().layers.forEach(function (l) { if (l.metadata && l.metadata.gk3 === 'duong' && l.type === 'symbol') map.setLayoutProperty(l.id, 'visibility', on ? 'visible' : 'none'); }); }
      else if (S.btn && S.btn.duong.classList.contains('on')) map.getStyle().layers.forEach(function (l) { if (l.metadata && l.metadata.gk3 === 'duong') map.setLayoutProperty(l.id, 'visibility', 'visible'); });
      if (n.toi) map.getStyle().layers.forEach(function (l) { if (l.type === 'symbol' && l.metadata && l.metadata.gk3 === 'duong') { map.setPaintProperty(l.id, 'text-color', '#F1F5F9'); map.setPaintProperty(l.id, 'text-halo-color', '#111827'); } });
      else map.getStyle().layers.forEach(function (l) { if (l.type === 'symbol' && l.metadata && l.metadata.gk3 === 'duong') { map.setPaintProperty(l.id, 'text-color', NAVY); map.setPaintProperty(l.id, 'text-halo-color', '#fff'); } });
      attrEl.innerHTML = n.ng ? esc(n.ng) : '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OSM</a>';
      attrEl.classList.toggle('phu', !!n.ng);
      mapEl.querySelector('.gk3-nen-b').classList.toggle('on', k !== 'gnha');
    }
    function veOv() {
      var m = S.map; if (!m) return; var c = m.getCanvas(); if (ov.width !== c.width || ov.height !== c.height) { ov.width = c.width; ov.height = c.height; ov.style.width = c.style.width; ov.style.height = c.style.height; }
      var g = ov.getContext('2d'); g.clearRect(0, 0, ov.width, ov.height); S.anhRect = []; S.mocRect = []; if (S.B && S.anh.length && S.hien.anh !== false) veMatAnh(g, m, S.B, S.anh, ov.width / c.clientWidth, S.anhRect); if (S.B && S.hien.moc !== false) veMoc(g, m, S.B, S.tienDo == null ? 1 : S.tienDo, ov.width / c.clientWidth, S.mocRect);
    }
    function chamThua(lon, lat) { say('Đang tìm thửa…'); return TimThua.diem(lon, lat).then(dung, function (e) { say(esc(e.message), 5000); }); }
    function dung(thua) {
      say('Đang dựng 3D: ranh thửa, đường vào, tiện ích, cao độ…');
      return tuDong(thua, S.map).then(function (B) {
        S.B = B; S.map.scrollZoom.enable({ around: 'center' }); S.map.touchZoomRotate.enable({ around: 'center' }); themLop(S.map, B); ['nha', 'ti', 'cao', 'ngap', 'lun'].forEach(function (k) { apDung(S.map, k); }); say('');
        var td = tieuDe(B); brand.innerHTML = '<b>Gnhà</b> · ' + esc(td[0]) + '<small>' + esc(td[1]) + '</small>';
        veCards(); if (o.onThua) o.onThua(B);
        var plan = camPlan(B, 24); S.map.jumpTo(plan(0)); tour(plan);
        return B;
      }, function (e) { say(esc(e.message), 5000); throw e; });
    }
    var spinning = false, touring = false;
    function syncXoay() { if (S.btn) S.btn.xoay.classList.toggle('on', spinning || touring); }
    function dung3() { spinning = false; touring = false; syncXoay(); }
    function spin() { touring = false; if (!S.B) return; spinning = true; syncXoay(); var m = S.map; if (S.btn && !S.btn.d3.classList.contains('on')) S.btn.d3.click(); m.easeTo({ center: S.B.c, zoom: 18.6 + (S.B.dz || 0), pitch: 58, duration: 700 }); var b = m.getBearing(); setTimeout(function st() { if (!spinning) return; b += 0.35; m.setBearing(b); requestAnimationFrame(st); }, 720); }
    function tour(plan) {
      if (W.GK3_FOCUS && S.B) {
        var bb = S.B, rr = bb.ring, xs=rr.map(function(q){return q[0]}), ys=rr.map(function(q){return q[1]});
        var width=Math.max.apply(null,xs)-Math.min.apply(null,xs), height=Math.max.apply(null,ys)-Math.min.apply(null,ys);
        var span=Math.max(width*Math.cos(bb.c[1]*Math.PI/180),height,0.000015);
        var zz=Math.min(20,Math.max(14,Math.log2(360/span)-3.1));
        spinning=false;touring=false;syncXoay();
        S.map.jumpTo({center:bb.c,zoom:zz,pitch:48,bearing:-20});
        return;
      }
      spinning = false; touring = true; syncXoay(); var t0 = performance.now(); (function st() { if (!touring) { S.tienDo = 1; return; } var t = (performance.now() - t0) / 1000; if (t > 24) { touring = false; S.tienDo = 1; spin(); return; } S.tienDo = plan.tienDo ? plan.tienDo(t) : 1; S.map.jumpTo(plan(t)); requestAnimationFrame(st); })(); }
    function veCards() {
      cards.innerHTML = ''; var B = S.B;
      addCard('tim', '🔍', 'Tìm thửa', B ? 'Đang xem: ' + esc(tieuDe(B)[0]) : 'Chạm bản đồ · tờ/thửa · tọa độ sổ', function () {
        var d = el('div');
        d.innerHTML = '<p>Chạm vào thửa trên bản đồ, hoặc nhập:</p><div class="gk3-row"><input class="gk3-in" data-f="to" inputmode="numeric" placeholder="Số tờ"><input class="gk3-in" data-f="thua" inputmode="numeric" placeholder="Số thửa"></div><input class="gk3-in" data-f="xa" placeholder="Phường/xã (vd: Phường Cầu Giấy)"><button class="gk3-btn" data-a="tim">Tìm thửa</button><div data-xa></div>' +
          '<details style="margin-top:8px"><summary style="min-height:44px;cursor:pointer">Tọa độ VN2000 trên sổ / ảnh sổ</summary><textarea class="gk3-in" data-f="vn" rows="4" placeholder="Mỗi dòng: X Y (như in trên sổ)"></textarea><button class="gk3-btn n" data-a="vn">Dựng từ tọa độ</button><label class="gk3-btn g">📄 Tải ảnh sổ<input type="file" accept="image/*,application/pdf" hidden data-f="so"></label></details><div class="gk3-note" data-m></div>';
        var m = d.querySelector('[data-m]'), v = function (k) { return d.querySelector('[data-f=' + k + ']').value.trim(); };
        function chay(p) { m.textContent = 'Đang tìm…'; return p.then(function (t) { closeSheet(); return dung(t); }, function (e) { m.textContent = e.message; if (e.chonXa) { var x = d.querySelector('[data-xa]'); x.innerHTML = ''; e.chonXa.forEach(function (c) { var b = el('button', 'gk3-btn g', esc(c.ten + ', ' + c.tinh + (c.cap === 63 ? ' (tên cũ)' : ''))); b.onclick = function () { chay(TimThua.soTo({ to: v('to'), thua: v('thua'), ma_xa: c.ma })); }; x.appendChild(b); }); } }); }
        d.querySelector('[data-a=tim]').onclick = function () { chay(TimThua.soTo({ to: v('to'), thua: v('thua'), ten_xa: v('xa') })); };
        d.querySelector('[data-a=vn]').onclick = function () { var pts = v('vn').split(/\n+/).map(function (l) { var a = l.replace(/,(\d)/g, '.$1').match(/[\d.]+/g); return a && a.length >= 2 ? { x: a[a.length - 2], y: a[a.length - 1] } : null; }).filter(Boolean); if (pts.length < 3) { m.textContent = 'Cần ít nhất 3 góc.'; return; } chay(TimThua.vn2000(pts)); };
        d.querySelector('[data-f=so]').onchange = function (e) { if (e.target.files[0]) chay(TimThua.anhSo(e.target.files[0])); };
        return d;
      });
      if (!B) return;
      var tenVao = B.vao ? (B.vao.matTien ? 'Mặt tiền ' + B.vao.tenDuong : (B.vao.mtTen ? (/^đường/i.test(B.vao.mtTen) ? 'Mặt tiền ' : 'Mặt tiền đường ') + B.vao.mtTen + ' · ' : '') + (B.vao.cachM >= 5 ? 'Cách mặt tiền ' + (B.vao.tenDuong || 'đường chính') + ' ≈ ' + fmt(B.vao.cachM) + ' m' : 'Gần ' + (B.vao.tenDuong || 'đường chính'))) : 'Chưa tính được';
      addCard('3d', '🧭', 'Khối 3D & đường vào', tenVao, function () {
        var d = el('div');
        d.innerHTML = '<button class="gk3-btn" data-a="xoay">⟳ Xoay 360°</button><button class="gk3-btn n" data-a="dv">🚩 Bay theo đường vào</button><button class="gk3-btn g" data-a="gps">📍 Tôi đang ở thửa</button><div class="gk3-note" data-gps></div>' +
          '<div class="gk3-note">' + (B.vao ? (B.vao.matTien ? 'Thửa nằm mặt tiền ' + esc(B.vao.tenDuong) + '.' : 'Đường vào tự tính trên bản đồ đường mở (OSM), từ ' + esc(B.vao.tenDuong || 'đường có tên gần nhất') + '.') + (B.vao.uocM > 2 ? ' Nét đứt ' + fmt(B.vao.uocM) + ' m cuối là <b>đoạn ước tính</b> (bản đồ chưa có lối này).' : '') : 'Chưa tải được đường quanh thửa.') + ' Chạm vào đường để xem tên.</div>';
        d.querySelector('[data-a=xoay]').onclick = function () { closeSheet(); spin(); };
        d.querySelector('[data-a=dv]').onclick = function () { closeSheet(); tour(camPlan(B, 24)); };
        d.querySelector('[data-a=gps]').onclick = function () {
          var out = d.querySelector('[data-gps]'); out.textContent = 'Đang lấy GPS (khoảng 10 giây)…';
          if (!W.GnhaSodoAPI || !W.GnhaSodoAPI.dinhViHienTruong) { out.textContent = 'Chưa nạp mô-đun định vị.'; return; }
          var kt = Math.round(B.c[0] * 4) / 4, ring = B.ring.map(function (p) { var v = W.proj4('WGS84', vnDef(kt, 3), p); return { x: v[1], y: v[0] }; });
          W.GnhaSodoAPI.dinhViHienTruong({ toa_do: ring, kt: kt, mui: 3 }, 10000).then(function (r) { S.gps = r; out.textContent = (r.ket_luan || ('Vị trí ' + r.lat.toFixed(6) + ', ' + r.lon.toFixed(6))) + ' · sai số ±' + r.sai_so + ' m'; new maplibregl.Marker({ color: XANH }).setLngLat([r.lon, r.lat]).addTo(S.map); }).catch(function (e) { out.textContent = e.message; });
        };
        return d;
      });
      var cd = B.cao;
      addCard('cao', '⛰', 'Cao độ nền', cd ? '≈ ' + fmt(cd.nen) + ' m · tham khảo (SRTM 30 m)' : 'Chưa có dữ liệu', cd ? '<table><tr><td>Cao độ tại thửa</td><td>≈ ' + fmt(cd.nen) + ' m</td></tr><tr><td>Quanh thửa ~300 m</td><td>' + fmt(cd.min) + ' – ' + fmt(cd.max) + ' m</td></tr><tr><td>Nguồn</td><td>' + cd.nguon + '</td></tr></table><p class="gk3-note">Số đo từ vệ tinh là cao độ bề mặt, có thể lẫn mái nhà, cây. Cần đo thực địa trước khi xây dựng.</p>' : '<p>Chưa có dữ liệu</p>');
      var ng = B.ngap;
      addCard('ngap', '🌊', 'Ngập', ng && ng.diem ? 'Điểm ngập gần nhất ≈ ' + fmt(ng.diem.d / 1000, 2) + ' km' : 'Chưa có dữ liệu', ng && ng.diem ? '<table><tr><td>Điểm ngập gần nhất</td><td>≈ ' + fmt(ng.diem.d / 1000, 2) + ' km</td></tr><tr><td>Đỉnh triều Phú An (06/11/2025)</td><td>1,78 m</td></tr>' + (ng.nen != null ? '<tr><td>Cao độ nền (tham khảo)</td><td>≈ ' + fmt(ng.nen) + ' m</td></tr>' : '') + '</table><p class="gk3-note">' + esc(ng.diem.ten) + ' (danh sách điểm ngập ' + (ng.diem.loai === 'trieu' ? 'do triều' : 'do mưa') + ' TP.HCM). Ước tính tham khảo.</p>' : '<p><b>Chưa có dữ liệu</b> ngập cho khu vực này.</p>');
      addCard('lun', '↧', 'Độ lún', 'Chưa có dữ liệu', '<p><b>Chưa có dữ liệu.</b> Gnhà chưa có nguồn đo lún đã kiểm chứng cho khu vực này, nên không đưa con số.</p>');
      addCard('ti', '🏫', 'Tiện ích quanh thửa', B.poi && B.poi.length ? B.poi.length + ' điểm trong 800 m · gần nhất ' + fmt(B.poi[0].d) + ' m' : 'Chưa có dữ liệu', function () {
        if (!B.poi || !B.poi.length) return '<p>Chưa có dữ liệu</p>';
        return '<table>' + B.poi.map(function (p) { return '<tr><td>' + (ICON[p.loai] || '📍') + ' ' + esc(p.ten) + '<br><span class="gk3-note">' + esc(p.loai_ten || '') + '</span></td><td>' + fmt(p.d) + ' m</td></tr>'; }).join('') + '</table><p class="gk3-note">Nguồn: bản đồ mở (© OpenStreetMap), khoảng cách đường chim bay.</p>';
      });
      addCard('qh', '🔒', 'Quy hoạch & quyết định', 'Đã khoá · bấm «Kiểm tra» để xem', QH_HTML(), true);
      addCard('anh', '📷', 'Ảnh thực tế', S.anh.length ? S.anh.length + ' ảnh · đã đặt vào cảnh 3D' : 'Chưa có ảnh thật · tải lên', function () {
        var d = el('div'); d.innerHTML = '<p>' + (S.anh.length ? '' : '<b>Chưa có ảnh thực tế.</b> ') + 'Tải ảnh chụp tại thửa (mặt tiền, đầu hẻm, trong hẻm nhìn về cổng, hai bên). Ảnh tự đặt vào cảnh 3D trước thửa; từ 8 ảnh chụp quanh nhà sẽ xếp thành vòng ảnh 360°. Đã bấm «Tôi đang ở thửa» thì ảnh được đóng dấu giờ + GPS + VN2000.</p><label class="gk3-btn">⬆ Tải ảnh thực tế lên<input type="file" accept="image/*" multiple hidden></label><div class="gk3-photos"></div>';
        var ph = d.querySelector('.gk3-photos'); S.anhUrl.forEach(function (u) { var i = el('img'); i.src = u; ph.appendChild(i); });
        d.querySelector('input').onchange = function (e) { themAnh([].slice.call(e.target.files)).then(function () { ph.innerHTML = ''; S.anhUrl.forEach(function (u) { var i = el('img'); i.src = u; ph.appendChild(i); }); }); };
        return d;
      });
      addCard('vid', '🎬', 'Video MP4', S.video ? 'Đã dựng · ' + S.video.ghiChu : 'Tự dựng video 16:9 và 9:16', function () {
        var d = el('div'); d.innerHTML = '<p>Video tự dựng trên máy này: ' + (S.anh.length ? 'mở đầu bằng ' + S.anh.length + ' ảnh thật → ' : '') + 'bay theo đường vào → xoay 360° quanh thửa → nhìn từ trên xuống, có tiện ích.</p><button class="gk3-btn" data-r="16:9">🎬 Dựng 16:9</button><button class="gk3-btn n" data-r="9:16">📱 Dựng 9:16</button><label style="display:flex;gap:8px;align-items:center;min-height:44px"><input type="checkbox" data-hd style="width:22px;height:22px"> Nét cao 1080p (lâu hơn, file lớn hơn)</label><div class="gk3-note" data-p></div><div data-l></div>';
        [].forEach.call(d.querySelectorAll('[data-r]'), function (b) { b.onclick = function () {
          var p = d.querySelector('[data-p]'); [].forEach.call(d.querySelectorAll('[data-r]'), function (x) { x.disabled = true; });
          taoVideo(b.dataset.r, d.querySelector('[data-hd]').checked ? 1080 : 720, function (f) { p.textContent = 'Đang dựng… ' + Math.round(f * 100) + '%'; }).then(function (r) { p.textContent = r.ghiChu + ' · ' + fmt(r.blob.size / 1048576, 1) + ' MB'; var u = URL.createObjectURL(r.blob); d.querySelector('[data-l]').innerHTML = '<a class="gk3-btn" download="gnha-tin3d-' + (B.thua.so_to || '') + '-' + (B.thua.so_thua || '') + '-' + b.dataset.r.replace(':', 'x') + '.' + r.loai + '" href="' + u + '">⬇ Tải video</a><button class="gk3-btn g" data-xem>▶ Xem</button>'; d.querySelector('[data-xem]').onclick = function () { closeSheet(); showVideo(u); }; }, function (e) { p.textContent = 'Lỗi dựng video: ' + e.message; }).then(function () { [].forEach.call(d.querySelectorAll('[data-r]'), function (x) { x.disabled = false; }); });
        }; });
        return d;
      });
    }
    function themAnh(files) {
      return Promise.all(files.map(function (f) { var p = S.gps && W.GnhaSodoAPI ? W.GnhaSodoAPI.dongDauAnh(f, S.gps) : Promise.resolve(URL.createObjectURL(f)); return p.then(function (u) { return loadImg(u).then(function (im) { if (/^anh-thu/i.test(f.name || '')) im.__thu = true; S.anh.push(im); S.anhUrl.push(u); }); }); })).then(function () { veCards(); veGal(); S.map.triggerRepaint(); if (o.onAnh) o.onAnh(S.anh); });
    }
    function taoVideo(tl, cao, tt) { dung3(); if (typeof cao === 'function') { tt = cao; cao = 720; } if (!S.B) return Promise.reject(new Error('Chưa chọn thửa')); return quayVideo(S.B, { ti_le: tl, cao: cao || 720, anh: S.hien.anh === false ? [] : S.anh, hien: S.hien, tienTrinh: tt }).then(function (r) { S.video = r; return r; }); }
    function showVideo(u) { vbox.innerHTML = '<video src="' + u + '" autoplay muted playsinline controls loop></video><button class="gk3-btn n" type="button">Xem 3D tương tác</button>'; vbox.classList.add('mo'); vbox.querySelector('button').onclick = function () { vbox.classList.remove('mo'); vbox.innerHTML = ''; }; }
    return { ready: ready, dung: dung, chamThua: chamThua, themAnh: themAnh, taoVideo: taoVideo, showVideo: showVideo, state: S };
  }
  W.GnhaTin3D = { doRongHem: doRongHem, TimThua: TimThua, tuDong: tuDong, duongTuNgoi: duongTuNgoi, tinhDuongVao: tinhDuongVao, quayVideo: quayVideo, mount: mount, camPlan: camPlan };
})(window);
