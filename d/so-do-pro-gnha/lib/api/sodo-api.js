/* Sổ đỏ Pro · kết nối máy chủ Gnhà (sohoa) + khối Xuất hồ sơ, Kiểm tra tại hiện trường, nhãn độ tin cậy.
 * Không phụ thuộc thư viện ngoài; dùng proj4 nếu trang đã nạp (cong-cu.html có sẵn).
 * Cấu hình địa chỉ máy chủ (theo thứ tự ưu tiên): window.GNHA_SODO_API_BASE → localStorage 'gnha_sodo_api_base' → data/api-config.json { "base": "https://..." }.
 */
(function (W) {
  'use strict';
  let KEY = W.GNHA_SODO_API_KEY || '';   // khóa web công khai (data/api-config.json): CORS chỉ gnha.vn / github.io, giới hạn 60 yêu cầu/phút
  let BASE = W.GNHA_SODO_API_BASE || (function () { try { return localStorage.getItem('gnha_sodo_api_base') || ''; } catch (e) { return ''; } })();
  let ready = null;
  const TOWGS = '-191.90441429,-39.30318279,-111.45032835,-0.00928836,0.01975479,-0.00427372,0.252906278';

  function cfg() {
    if (ready) return ready;
    ready = (BASE && KEY ? Promise.resolve() : fetch('data/api-config.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : {}).then(j => { BASE = (j && j.base) || ''; KEY = KEY || (j && j.key) || ''; }).catch(() => {}))
      .then(() => BASE.replace(/\/$/, ''));
    return ready;
  }
  async function call(method, path, body, opt) {
    const base = await cfg();
    if (!base) throw new Error('Chưa cấu hình máy chủ Sổ đỏ Pro');
    const init = { method, headers: KEY ? { 'X-API-Key': KEY } : {} };   // không có khoá: máy chủ nhận theo nguồn trang (gnha.vn / github.io)
    if (body instanceof FormData) init.body = body;
    else if (body != null) { init.headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(body); }
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), (opt && opt.timeout) || 60000); init.signal = ctl.signal;
    try {
      const r = await fetch(base + path, init);
      if (opt && opt.raw) { if (!r.ok) throw new Error('Máy chủ trả lỗi ' + r.status); return r; }
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.loi || j.detail || ('Máy chủ trả lỗi ' + r.status));
      return j;
    } finally { clearTimeout(t); }
  }
  const qs = o => '?' + new URLSearchParams(Object.entries(o).filter(([, v]) => v != null && v !== '')).toString();

  const api = {
    base: () => cfg(),
    setBase(u) { BASE = u || ''; ready = null; try { localStorage.setItem('gnha_sodo_api_base', BASE); } catch (e) {} },
    health: () => cfg().then(b => fetch(b + '/health').then(r => r.json())),
    /** (a) VN2000 → thửa + QHPK. body: {diem:[{x,y}] (chuỗi như in trên sổ), ma_tinh, kt?, mui?, he?, dien_tich_so?, canh_so?, van_ban_so?} */
    thuaToaDo: body => call('POST', '/thua/toa-do', body),
    /** (e) tờ/thửa. p: {to, thua, ma_xa? | ten_xa + ma_tinh?} */
    thuaSo: p => call('GET', '/thua/so' + qs(p)),
    /** (b) địa chỉ / tên xã → vị trí + khung */
    diaChi: (q, ma_tinh) => call('GET', '/dia-chi' + qs({ q, ma_tinh })),
    /** (c) dò hình. body: {dien_tich, canh:[...], lat, lon, ban_kinh} hoặc {dien_tich, canh, ma_xa, cap:34} */
    doHinh: body => call('POST', '/do-hinh', body, { timeout: 90000 }),
    /** (d) khách xác nhận tờ/thửa → hàng chờ duyệt */
    xacNhan: body => call('POST', '/xac-nhan', body),
    anh360: p => call('GET', '/anh-360' + qs(p)),
    anh360Url: (id, nho) => cfg().then(b => b + '/anh-360/' + id + '/anh' + (KEY ? '?key=' + encodeURIComponent(KEY) + (nho ? '&nho=1' : '') : (nho ? '?nho=1' : ''))),
    /** ghép ảnh điện thoại thành 360 (hoặc nhận ảnh 360/toàn cảnh có sẵn). files: File[], meta: {lat, lon, sai_so, land_id, so_to, so_thua} */
    ghep360(files, meta) { const f = new FormData(); files.forEach(x => f.append('files', x)); Object.entries(meta || {}).forEach(([k, v]) => v != null && f.append(k, v)); return call('POST', '/anh-360/ghep', f, { timeout: 300000 }); },
    /** Hồ sơ định vị: muc = danh sách mục; 1 mục tải thẳng, nhiều mục tải .zip */
    async hoSo(body) {
      const r = await call('POST', '/ho-so', body, { raw: true, timeout: 120000 });
      const cd = r.headers.get('content-disposition') || ''; const name = (cd.match(/filename="?([^"]+)"?/) || [])[1] || 'HoSoDinhVi_Gnha.zip';
      const blob = await r.blob(); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
      return name;
    }
  };

  // ---------- Nhãn độ tin cậy ----------
  const BADGE = {
    cao: ['Độ tin cậy cao', 'Tọa độ từ sổ', '#0B6E4F'],
    trung_binh: ['Độ tin cậy trung bình', 'Khớp lớp thửa · khoảng 0,2–2 m', '#B7791F'],
    thap: ['Độ tin cậy thấp', 'Chấm tay trên vệ tinh · vài mét', '#C05621'],
    gps: ['GPS điện thoại', '', '#2B6CB0']
  };
  api.badge = function (d) {
    d = d || {}; const b = BADGE[d.muc] || BADGE.trung_binh;
    const sub = d.muc === 'gps' ? ('±' + (d.sai_so != null ? Math.round(d.sai_so) : '?') + ' m') : (d.sai_so || b[1]);
    const el = document.createElement('span'); el.className = 'gnha-badge';
    el.style.cssText = 'display:inline-flex;gap:6px;align-items:center;padding:3px 10px;border-radius:999px;font:600 12px/1.4 system-ui;color:#fff;background:' + b[2];
    el.textContent = b[0] + ' · ' + sub; el.title = d.nguon || b[1];
    return el;
  };

  // ---------- Kiểm chéo diện tích / cạnh (cảnh báo đỏ) ----------
  api.kiemCheoHtml = function (kc, dtSo) {
    if (!kc) return '';
    const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    if (kc.dat) return '<div style="color:#0B6E4F;font-weight:600">✓ Diện tích và các cạnh khớp sổ (ngưỡng 0,5% / 0,1 m)</div>';
    let h = '<div style="border:2px solid #C00000;background:#FDECEC;border-radius:8px;padding:8px;color:#900"><b>Cảnh báo: số liệu tọa độ không khớp sổ</b>';
    h += '<table style="width:100%;border-collapse:collapse;margin-top:6px;font-size:13px"><tr><th align=left>Mục</th><th>Theo sổ</th><th>Tính từ tọa độ</th><th>Lệch</th></tr>';
    if (kc.dien_tich_loi) h += '<tr style="background:#F8C9C9"><td>Diện tích</td><td align=center>' + esc(dtSo) + ' m²</td><td align=center>' + esc(kc.dien_tich_tinh) + ' m²</td><td align=center>' + esc(kc.lech_dien_tich_pct) + '%</td></tr>';
    (kc.canh_loi || []).forEach(r => { h += '<tr style="background:#F8C9C9"><td>Cạnh ' + esc(r.canh) + '</td><td align=center>' + esc(r.so) + '</td><td align=center>' + esc(r.tinh) + '</td><td align=center>' + esc(r.lech_m) + ' m</td></tr>'; });
    h += '</table>' + (kc.ghi_chu_canh ? '<div>' + esc(kc.ghi_chu_canh) + '</div>' : '') + '<div style="margin-top:4px">Kiểm lại số đọc từ sổ hoặc đối chiếu trích lục trước khi dùng.</div></div>';
    return h;
  };

  // ---------- Hình học dùng chung ----------
  function defVN(kt, mui) { return '+proj=tmerc +lat_0=0 +lon_0=' + kt + ' +k=' + (mui == 6 ? 0.9996 : 0.9999) + ' +x_0=500000 +y_0=0 +ellps=WGS84 +towgs84=' + TOWGS + ' +units=m +no_defs'; }
  function inPoly(p, ring) { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[i], b = ring[j]; if (((a[1] > p[1]) !== (b[1] > p[1])) && (p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0])) c = !c; } return c; }
  function nearest(p, ring) {
    let best = { d: Infinity, q: null };
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length]; const dx = b[0] - a[0], dy = b[1] - a[1];
      let t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1); t = Math.max(0, Math.min(1, t));
      const q = [a[0] + t * dx, a[1] + t * dy]; const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best.d) best = { d, q };
    }
    return best;
  }
  const HUONG = ['Bắc', 'Đông Bắc', 'Đông', 'Đông Nam', 'Nam', 'Tây Nam', 'Tây', 'Tây Bắc'];
  const huong = (dE, dN) => HUONG[Math.round(((Math.atan2(dE, dN) * 180 / Math.PI + 360) % 360) / 45) % 8];

  // ---------- Kiểm tra tại hiện trường ----------
  /** thua: {toa_do:[{x,y}], kt, mui}. Trả {lat, lon, sai_so, x, y, trong_thua, cach_m, huong, luc} */
  api.dinhViHienTruong = function (thua, ms) {
    return new Promise((ok, fail) => {
      if (!navigator.geolocation) return fail(new Error('Điện thoại không hỗ trợ định vị'));
      let best = null; const t0 = Date.now();
      const id = navigator.geolocation.watchPosition(pos => {
        if (!best || pos.coords.accuracy < best.coords.accuracy) best = pos;
        if (best.coords.accuracy <= 5 || Date.now() - t0 > (ms || 10000)) done();
      }, e => { if (!best) { navigator.geolocation.clearWatch(id); fail(new Error(e.code === 1 ? 'Chưa cho phép truy cập vị trí' : 'Không lấy được vị trí GPS')); } }, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
      const timer = setTimeout(() => done(), (ms || 10000) + 500);
      function done() {
        navigator.geolocation.clearWatch(id); clearTimeout(timer); if (!best) return fail(new Error('Không lấy được vị trí GPS'));
        const c = best.coords; const r = { lat: c.latitude, lon: c.longitude, sai_so: Math.round(c.accuracy * 10) / 10, luc: new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }) };
        if (thua && thua.toa_do && W.proj4) {
          const v = W.proj4('WGS84', defVN(thua.kt, thua.mui || 3), [c.longitude, c.latitude]); r.y = v[0].toFixed(3); r.x = v[1].toFixed(3);
          const ring = thua.toa_do.map(d => [parseFloat(String(d.y).replace(',', '.')), parseFloat(String(d.x).replace(',', '.'))]);
          r.trong_thua = inPoly(v, ring); const n = nearest(v, ring); r.cach_m = Math.round(n.d * 10) / 10;
          if (!r.trong_thua) r.huong = huong(n.q[0] - v[0], n.q[1] - v[1]);   // hướng đi tới ranh thửa
          r.ket_luan = r.trong_thua ? ('Đang đứng TRONG thửa (cách ranh gần nhất ' + r.cach_m + ' m)') : ('Đang ở NGOÀI thửa, cách ranh ' + r.cach_m + ' m, đi về hướng ' + r.huong);
          if (r.sai_so > r.cach_m && r.cach_m < 10) r.ket_luan += ' · Sai số GPS ±' + r.sai_so + ' m lớn hơn khoảng cách, chưa kết luận chắc chắn';
        }
        r.do_tin_cay = { muc: 'gps', sai_so: r.sai_so, nguon: 'GPS điện thoại' };
        ok(r);
      }
    });
  };
  /** Đóng dấu tọa độ + giờ lên ảnh. Trả dataURL JPEG. */
  api.dongDauAnh = function (file, vt) {
    return new Promise((ok, fail) => {
      const img = new Image(); img.onerror = () => fail(new Error('Không đọc được ảnh'));
      img.onload = () => {
        const s = Math.min(1, 1600 / Math.max(img.width, img.height)); const cv = document.createElement('canvas');
        cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s); const g = cv.getContext('2d'); g.drawImage(img, 0, 0, cv.width, cv.height);
        const lines = ['Gnhà · ' + (vt.luc || ''), 'GPS ' + vt.lat.toFixed(6) + ', ' + vt.lon.toFixed(6) + ' (±' + vt.sai_so + ' m)', vt.x ? ('VN2000 X ' + vt.x + '  Y ' + vt.y) : ''].filter(Boolean);
        const fs = Math.max(14, Math.round(cv.width / 45)); g.font = '600 ' + fs + 'px system-ui'; const h = fs * 1.35 * lines.length + fs;
        g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, cv.height - h, cv.width, h); g.fillStyle = '#fff';
        lines.forEach((l, i) => g.fillText(l, fs * 0.6, cv.height - h + fs * 1.2 + i * fs * 1.35));
        ok(cv.toDataURL('image/jpeg', 0.85)); URL.revokeObjectURL(img.src);
      };
      img.src = URL.createObjectURL(file);
    });
  };

  // ---------- Khối chọn đầu ra ----------
  const MUC = [['vn2000', 'Bảng tọa độ VN2000'], ['cam_moc', 'Bảng cắm mốc'], ['dxf', 'DXF'], ['kml', 'KML'], ['shp', 'SHP'], ['pdf', 'Báo cáo PDF'],
    ['word', 'Đoạn Word'], ['excel', 'Bảng Excel'], ['anh', 'Ảnh hiện trường'], ['qhpk', 'QHPK và quyết định'], ['3d', 'Tin đăng 3D']];
  const PRESET = { 'Ngân hàng': ['pdf', 'word', 'excel', 'vn2000', 'qhpk', 'anh'], 'Thẩm định giá': ['pdf', 'word', 'excel', 'vn2000', 'qhpk', 'anh'],
    'Đo vẽ': ['vn2000', 'cam_moc', 'dxf', 'kml', 'shp', 'pdf'], 'Môi giới': ['pdf', 'qhpk', 'anh', 'kml', '3d'] };
  const LS = 'gnha_sodo_xuat_chon';
  /** opts.getHoSo(): trả body cho /ho-so (thua, qhpk, kiem_cheo, do_tin_cay, anh, hien_truong). opts.on3D(): xuất 3D ngay trên trình duyệt. */
  api.mountXuat = function (el, opts) {
    let chon; try { chon = JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) {} chon = chon || PRESET['Ngân hàng'];
    el.innerHTML = '<div class="gx-pre" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px"></div><div class="gx-list" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:4px 10px"></div>' +
      '<button class="btn gold gx-go" style="margin-top:10px">Tải về</button> <span class="gx-msg hint"></span>';
    const pre = el.querySelector('.gx-pre'), list = el.querySelector('.gx-list'), msg = el.querySelector('.gx-msg');
    Object.keys(PRESET).forEach(k => { const b = document.createElement('button'); b.className = 'btn sm'; b.textContent = k; b.onclick = () => { chon = PRESET[k].slice(); draw(); save(); }; pre.appendChild(b); });
    function save() { try { localStorage.setItem(LS, JSON.stringify(chon)); } catch (e) {} }
    function draw() {
      list.innerHTML = '';
      MUC.forEach(([k, t]) => { const l = document.createElement('label'); l.style.cssText = 'display:flex;gap:6px;align-items:center';
        l.innerHTML = '<input type="checkbox"' + (chon.includes(k) ? ' checked' : '') + '> ' + t;
        l.firstChild.onchange = e => { chon = chon.filter(x => x !== k); if (e.target.checked) chon.push(k); save(); }; list.appendChild(l); });
    }
    draw();
    el.querySelector('.gx-go').onclick = async () => {
      const muc = MUC.map(m => m[0]).filter(k => chon.includes(k)); if (!muc.length) { msg.textContent = 'Chọn ít nhất một mục.'; return; }
      const mayChu = muc.filter(k => k !== '3d');
      if (muc.includes('3d') && opts.on3D) try { opts.on3D(); } catch (e) {}
      if (!mayChu.length) { msg.textContent = 'Đang tạo tin 3D trên máy…'; return; }
      msg.textContent = 'Đang tạo ' + (mayChu.length > 1 ? 'gói .zip' : 'file') + '…';
      try { const n = await api.hoSo(Object.assign({ muc: mayChu }, opts.getHoSo())); msg.textContent = 'Đã tải: ' + n; }
      catch (e) { msg.textContent = 'Chưa tải được: ' + e.message + '. Các file DXF/KML/PDF trên máy vẫn dùng được ở khối Xuất file.'; }
    };
    return { get: () => chon.slice(), set: a => { chon = a.slice(); draw(); save(); } };
  };

  W.GnhaSodoAPI = api;
})(window);
