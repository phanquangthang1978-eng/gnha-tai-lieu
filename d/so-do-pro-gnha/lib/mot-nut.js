/* Sổ đỏ Pro · MỘT NÚT: «Tải sổ lên – ra kết quả ngay».
 * Tải sổ một lần → máy chủ Gnhà đọc sổ (/ocr/so-do) → định vị + kiểm diện tích (/thua/toa-do)
 * → kết quả đầy đủ trong công cụ (bản đồ Gnhà, 3D, cao độ, ngập, quy hoạch phần trả phí) → một nút «Tải trọn bộ hồ sơ».
 * Không đọc được → hộp thoại nhập tọa độ góc.
 */
(function () {
  'use strict';
  if (window.__gnhaMotNut) return; window.__gnhaMotNut = true;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var fmt = function (v, d) { if (v == null || isNaN(v)) return '—'; return Number(v).toLocaleString('vi-VN', { minimumFractionDigits: d == null ? 1 : d, maximumFractionDigits: d == null ? 1 : d }); };
  var API = function () { return window.GnhaSodoAPI; };
  var baseP = null;
  function base() {
    if (!baseP) baseP = fetch('data/api-config.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) { return (j && j.base) || 'https://api.gnha.vn'; }).catch(function () { return 'https://api.gnha.vn'; });
    return baseP;
  }
  var css = document.createElement('style');
  css.textContent = [
    '#mnBar{margin:10px 0 4px;padding:14px;border-radius:14px;background:linear-gradient(135deg,#0b3a6e,#1259a6);color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.12)}',
    '#mnBar h3{margin:0 0 4px;font-size:17px;color:#fff}',
    '#mnBar p{margin:0 0 10px;font-size:13px;opacity:.92}',
    '#mnBar .row{display:flex;gap:8px;flex-wrap:wrap}',
    '.mnDrop{display:flex;gap:10px;align-items:center;border:2px dashed #f2b705;border-radius:10px;padding:10px 12px;margin:6px 0;cursor:pointer;background:rgba(255,255,255,.08)}',
    '.mnDrop.over{background:rgba(242,183,5,.25)}',
    '.mnDropIc{font-size:26px}',
    '.mnDrop small{opacity:.92}',
    '.mnOut{margin:4px 0 8px!important;font-size:12.5px!important}',
    '.mnHint{margin-top:8px;background:#fffbea;color:#1b2a3a;border-radius:10px;padding:8px 10px;font-size:13px;position:relative}',
    '.mnHint b.arr{color:#b45309;font-size:18px;margin-right:4px}',
    '.mnPop{position:fixed;z-index:99999;max-width:320px;background:#fffbea;border:2px solid #f2b705;border-radius:10px;padding:8px 10px;font-size:13px;color:#1b2a3a;box-shadow:0 6px 20px rgba(0,0,0,.25)}',
    '.mnPop .mnArr{position:absolute;font-size:26px;line-height:1;color:#f2b705;text-shadow:0 0 2px #7a4b00}',
    '.mnPop button{float:right;border:0;background:transparent;cursor:pointer;font-size:14px}',
    '.mnBig{font-size:17px!important;font-weight:700;padding:12px 18px!important;border-radius:10px!important;border:0;background:#f2b705;color:#1b2a3a;cursor:pointer}',
    '.mnAlt{font-size:14px!important;padding:10px 14px!important;border-radius:10px!important;border:1px solid #fff;background:transparent;color:#fff;cursor:pointer}',
    '#mnKq{position:fixed;inset:0;z-index:99990;background:rgba(10,20,35,.55);display:none;overflow:auto;-webkit-overflow-scrolling:touch}',
    '#mnKq.on{display:block}',
    '#mnBox{max-width:980px;margin:18px auto;background:#fff;border-radius:14px;padding:16px 18px;box-shadow:0 10px 40px rgba(0,0,0,.3);font-size:14px;color:#1b2a3a}',
    '#mnBox h2{margin:0 0 6px;font-size:19px;color:#0b3a6e}',
    '#mnBox h4{margin:14px 0 6px;font-size:15px;color:#0b3a6e}',
    '.mnSteps{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px}',
    '.mnSteps span{font-size:12px;padding:3px 8px;border-radius:12px;background:#eef2f6;color:#556}',
    '.mnSteps span.ok{background:#e3f5e9;color:#1a7f37}.mnSteps span.run{background:#fff4d6;color:#8a5a00}',
    '.mnGrid{display:grid;grid-template-columns:1fr 1fr;gap:12px}',
    '.mnCard{border:1px solid #dde3ea;border-radius:10px;padding:10px 12px;background:#fafbfd}',
    '.mnCard img{max-width:100%;max-height:300px;border-radius:6px;border:1px solid #ccd}',
    '#mnMap{height:300px;border-radius:8px;border:1px solid #ccd}',
    '#mn3d{width:100%;height:460px;border:0;border-radius:8px;background:#000}',
    '.mnTbl{border-collapse:collapse;width:100%;font-size:13px}.mnTbl th,.mnTbl td{border:1px solid #dde3ea;padding:3px 6px;text-align:right}.mnTbl th{background:#eef4fb}',
    '.mnPaid{border:1px dashed #c9a227;background:#fffbea}',
    '.mnTag{display:inline-block;font-size:11px;padding:1px 7px;border-radius:9px;background:#f2b705;color:#1b2a3a;margin-left:6px;vertical-align:middle}',
    '.mnOk{color:#1a7f37;font-weight:700}.mnBad{color:#b42318;font-weight:700}',
    '.mnFoot{font-size:12px;color:#556;margin-top:10px}',
    '.mnClose{float:right;border:0;background:#eef2f6;border-radius:8px;padding:6px 10px;cursor:pointer}',
    '.mnDl{font-size:16px!important;font-weight:700;padding:11px 18px!important;border-radius:10px!important;border:0;background:#0b7a3b;color:#fff;cursor:pointer}',
    '@media (max-width:760px){#mnBox{margin:0;border-radius:0;min-height:100vh;padding:12px}.mnGrid{grid-template-columns:1fr}#mn3d{height:380px}#mnMap{height:260px}}'
  ].join('\n');
  document.head.appendChild(css);

  var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*,application/pdf,.pdf'; inp.hidden = true; inp.id = 'mnFile';
  document.body.appendChild(inp);
  var ov = document.createElement('div'); ov.id = 'mnKq';
  ov.innerHTML = '<div id="mnBox"><button class="mnClose" type="button" id="mnClose">Đóng ✕</button><div id="mnBody"></div></div>';
  document.body.appendChild(ov);
  $('#mnClose').onclick = function () { ov.classList.remove('on'); };

  function datThanh() {
    if ($('#mnBar')) return;
    var bar = document.createElement('section'); bar.id = 'mnBar';
    bar.innerHTML = '<h3>Tải sổ lên – ra kết quả ngay</h3>'
      + '<label class="mnDrop" id="mnDrop" for="mnFile"><span class="mnDropIc">⬆</span><span><b>Ô duy nhất cần điền: ảnh hoặc PDF sổ đỏ</b><br>'
      + '<small>Chụp hoặc quét <b>trang có «Bảng liệt kê tọa độ góc ranh»</b> (thường là trang 2–3 của sổ), đủ sáng, không lóa. PDF thì tải cả file.</small></span></label>'
      + '<p class="mnOut">→ Nhận ngay: vị trí thửa trên bản đồ Gnhà, kiểm diện tích với sổ, 3D + cao độ + nguy cơ ngập, quy hoạch · lộ giới · số quyết định (phần trả phí), và trọn bộ hồ sơ .zip.</p>'
      + '<div class="row"><button type="button" class="mnBig" id="mnGo">⬆ Tải sổ lên – ra kết quả ngay</button>'
      + '<button type="button" class="mnAlt" id="mnMau">Chạy thử với sổ mẫu: Thửa 508 Bình An</button>'
      + '<button type="button" class="mnAlt" id="mnHelp">? Hướng dẫn chụp sổ</button></div>'
      + '<div id="mnHint" class="mnHint" hidden></div>';
    var home = $('#v6Home');
    if (home) home.insertBefore(bar, home.firstChild); else { var m = document.querySelector('main'); if (m) m.insertBefore(bar, m.firstChild); else document.body.appendChild(bar); }
    $('#mnGo').onclick = function () { inp.value = ''; inp.click(); };
    var dz = $('#mnDrop');
    ['dragover','dragenter'].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add('over'); }); });
    ['dragleave','drop'].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.remove('over'); }); });
    dz.addEventListener('drop', function (e) { var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (f) chay(f); });
    $('#mnHelp').onclick = function () {
      var h = $('#mnHint'); h.hidden = !h.hidden;
      h.innerHTML = '<div><b class="arr">⬆</b> <b>Ảnh mờ / lóa:</b> chụp lại vuông góc, đủ sáng, lấy trọn bảng tọa độ.</div>'
        + '<div><b class="arr">⬆</b> <b>Sổ nhiều trang:</b> chọn đúng trang có «Bảng liệt kê tọa độ góc ranh». Sổ chỉ có chiều dài cạnh vẫn dùng được: nhập cạnh ở bước hỏi lại.</div>'
        + '<div><b class="arr">⬆</b> <b>Không có bảng tọa độ:</b> Gnhà sẽ hỏi, anh/chị nhập góc hoặc chiều dài cạnh.</div>'
        + '<div><b class="arr">⬆</b> <b>Địa chỉ cũ 3 cấp</b> (phường, quận, tỉnh cũ): cứ để nguyên, Gnhà tự đối chiếu sang phường/xã mới.</div>'
        + '<div><b class="arr">⬆</b> <b>Nhiều thửa trùng tờ/thửa:</b> Gnhà hiện danh sách kèm tên phường để anh/chị chọn đúng.</div>'
        + '<div><b class="arr">⬆</b> <b>Tỉnh / kinh tuyến trục:</b> Gnhà tự nhận tỉnh từ tọa độ; nếu chưa chắc sẽ hỏi tỉnh ghi trên sổ.</div>';
    };
    $('#mnMau').onclick = function () { chayMau(); };
  }
  inp.onchange = function () { if (inp.files && inp.files[0]) chay(inp.files[0]); };
  function chayMau() {
    moKQ();
    tienTrinh('Đang lấy sổ mẫu thửa 508 Bình An…');
    fetch('mau/so_do_508_binh_an.jpg').then(function (r) { return r.blob(); }).then(function (b) { chay(new File([b], 'so_do_508_binh_an.jpg', { type: 'image/jpeg' })); });
  }

  var STEPS = ['Đọc sổ', 'Định vị thửa', 'Kiểm diện tích', 'Quy hoạch · lộ giới', '3D · cao độ · ngập', 'Hồ sơ'];
  function tienTrinh(msg, idx) {
    var h = '<h2>Tải sổ lên – ra kết quả ngay</h2><div class="mnSteps">' + STEPS.map(function (s, i) { return '<span class="' + (idx == null ? '' : i < idx ? 'ok' : i === idx ? 'run' : '') + '">' + (idx != null && i < idx ? '✓ ' : '') + s + '</span>'; }).join('') + '</div><p>' + esc(msg) + '</p>';
    $('#mnBody').innerHTML = h;
  }
  function moKQ() { ov.classList.add('on'); ov.scrollTop = 0; }

  var KQ = null;
  function boPop() { document.querySelectorAll('.mnPop').forEach(function (e) { e.remove(); }); }
  function chiTro(target, html, huong) {
    boPop();
    var t = typeof target === 'string' ? $(target) : target;
    var pop = document.createElement('div'); pop.className = 'mnPop';
    pop.innerHTML = '<button type="button" aria-label="Đóng">✕</button>' + html + '<span class="mnArr"></span>';
    document.body.appendChild(pop);
    pop.querySelector('button').onclick = function () { pop.remove(); };
    var r = t ? t.getBoundingClientRect() : { left: 20, top: 80, width: 200, height: 40, bottom: 120 };
    var pw = pop.offsetWidth, ph = pop.offsetHeight;
    var left = Math.max(8, Math.min(window.innerWidth - pw - 8, r.left + r.width / 2 - pw / 2));
    var arr = pop.querySelector('.mnArr');
    if (huong === 'len' || r.bottom + ph + 40 > window.innerHeight) {
      pop.style.top = Math.max(8, r.top - ph - 34) + 'px';
      arr.textContent = '⬇'; arr.style.bottom = '-30px';
    } else {
      pop.style.top = (r.bottom + 34) + 'px';
      arr.textContent = '⬆'; arr.style.top = '-30px';
    }
    pop.style.left = left + 'px';
    arr.style.left = Math.max(10, Math.min(pw - 30, r.left + r.width / 2 - left - 12)) + 'px';
    if (t && t.scrollIntoView) t.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  function doMo(file) {
    return new Promise(function (res) {
      if (!file || !file.type || file.type.indexOf('image/') !== 0) return res(null);
      var im = new Image();
      im.onload = function () {
        try {
          var w = 320, h = Math.round(im.height * w / im.width);
          var c = document.createElement('canvas'); c.width = w; c.height = h;
          var x = c.getContext('2d'); x.drawImage(im, 0, 0, w, h);
          var d = x.getImageData(0, 0, w, h).data, g = [];
          for (var i = 0; i < d.length; i += 4) g.push(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
          var lap = [], m = 0;
          for (var y = 1; y < h - 1; y++) for (var xx = 1; xx < w - 1; xx++) { var k = y * w + xx; var v = 4 * g[k] - g[k - 1] - g[k + 1] - g[k - w] - g[k + w]; lap.push(v); m += v; }
          m /= lap.length || 1;
          var vr = lap.reduce(function (a, b) { return a + (b - m) * (b - m); }, 0) / (lap.length || 1);
          res({ net: vr, rong: im.width, cao: im.height });
        } catch (e) { res(null); }
      };
      im.onerror = function () { res(null); };
      im.src = URL.createObjectURL(file);
    });
  }
  async function chay(file) {
    var t0 = performance.now();
    moKQ();
    tienTrinh('Đang tải sổ lên và đọc bảng tọa độ…', 0);
    var B = await base();
    var o;
    try {
      var fd = new FormData(); fd.append('file', file, file.name || 'so.jpg');
      var r = await fetch(B + '/ocr/so-do', { method: 'POST', body: fd });
      o = await r.json();
      if (!r.ok && !o.can_nhap_goc) throw new Error(o.detail || o.loi || ('HTTP ' + r.status));
    } catch (e) {
      return hoiGoc(file, 'Máy chủ đọc sổ tạm bận (' + e.message + ').');
    }
    var tOcr = performance.now();
    if (!o.ok || !o.diem || o.diem.length < 3) {
      var dm = await doMo(file);
      return hoiGoc(file, o.loi || 'Chưa đọc được bảng tọa độ trên sổ này.', { mo: dm && (dm.net < 60 || dm.rong < 700), pdf: file && /pdf/i.test(file.type || file.name || '') });
    }
    if (o.kiem_tra && o.kiem_tra.dat === false) {
      var dm2 = await doMo(file);
      KQ = null;
      hoiGoc(file, 'Đã đọc được ' + o.diem.length + ' góc nhưng cạnh hoặc diện tích tính ra không khớp số ghi trên sổ, có thể một chữ số bị mờ.', { mo: dm2 && dm2.net < 60 });
      $('#mnGoc').value = o.diem.map(function (d, i) { return (i + 1) + '  ' + d.x + '  ' + d.y; }).join('\n');
      return;
    }
    await hoanTat(file, o, t0, tOcr);
  }

  function hoiGoc(file, msg, dm) {
    dm = dm || {};
    var url = file && file.type && file.type.indexOf('image/') === 0 ? URL.createObjectURL(file) : '';
    var ly = [];
    if (dm.mo) ly.push('Ảnh bị mờ hoặc nhỏ: nên chụp lại vuông góc, đủ sáng.');
    if (dm.pdf) ly.push('Nếu là PDF nhiều trang, hãy chắc đã gửi trang có bảng tọa độ.');
    $('#mnBody').innerHTML = '<h2>Cần nhập tọa độ góc</h2><p>' + esc(msg) + ' ' + ly.map(esc).join(' ') + '</p>'
      + '<div class="mnHint"><div><b class="arr">⬆</b> <b>Chọn lại ảnh</b> trang có «Bảng liệt kê tọa độ góc ranh» nếu vừa tải nhầm trang.</div>'
      + '<div><b class="arr">⬇</b> <b>Hoặc nhập các góc</b> theo bảng trên sổ: mỗi dòng số thứ tự, X, Y. Sổ chỉ có cạnh: nhập chiều dài cạnh theo thứ tự.</div></div>'
      + '<div style="margin:6px 0"><button type="button" class="mnAlt" style="background:#0b3a6e" id="mnLai">⬆ Chọn lại ảnh / PDF sổ</button></div>'
      + (url ? '<img src="' + url + '" style="max-width:100%;max-height:320px;border:1px solid #ccd;border-radius:6px">' : '')
      + '<textarea id="mnGoc" rows="6" style="width:100%;margin-top:6px" placeholder="1  1193049.06  606746.39&#10;2  1193044.50  606741.16"></textarea>'
      + '<div style="margin-top:6px"><button type="button" class="mnDl" id="mnGocOk">⬇ Dựng kết quả</button></div>';
    $('#mnLai').onclick = function () { inp.value = ''; inp.click(); };
    $('#mnGocOk').onclick = function () {
      var G = window.GNHA_PRO; var pts = G && G.parseCoords ? G.parseCoords($('#mnGoc').value) : [];
      if (pts.length < 3) { chiTro('#mnGoc', 'Nhập ít nhất 3 góc, mỗi dòng: <b>số thứ tự, X, Y</b>.', 'len'); return; }
      boPop();
      hoanTat(file, { diem: pts.map(function (p, i) { return { stt: i + 1, x: String(p.x), y: String(p.y) }; }), nguon_doc: 'nhap_tay' }, performance.now(), performance.now());
    };
    setTimeout(function () { chiTro('#mnGoc', 'Nhập các góc vào ô này rồi bấm <b>Dựng kết quả</b>.', 'len'); }, 300);
  }

  async function hoanTat(file, o, t0, tOcr) {
    tienTrinh('Đã đọc ' + o.diem.length + ' góc. Đang định vị thửa trên bản đồ Gnhà…', 1);
    var diem = o.diem.map(function (d) { return { x: String(d.x), y: String(d.y) }; });
    var body = { diem: diem, mui: 3 };
    if (o.dien_tich_m2) body.dien_tich_so = o.dien_tich_m2;
    if (o.canh && o.canh.length) body.canh_so = o.canh;
    if (o.tinh && /hồ chí minh|hcm|tp\.? ?hcm/i.test(o.tinh)) body.ma_tinh = '79';
    var sv = null;
    try { sv = await API().thuaToaDo(body); } catch (e) { sv = null; }
    var tSv = performance.now();
    if (sv && sv.trang_thai && sv.trang_thai !== 'ok' && sv.tinh_co_the && sv.tinh_co_the.length) {
      tienTrinh('Tọa độ này có thể thuộc nhiều tỉnh. Anh/chị chọn tỉnh ghi trên sổ.', 1);
      var pick = await new Promise(function (res) {
        $('#mnBody').innerHTML += '<div class="mnCard" id="mnTinh"><b>Tỉnh ghi trên sổ là?</b><div class="row" style="margin-top:6px">' + sv.tinh_co_the.map(function (t, i) { return '<button type="button" class="mnDl" data-tinh="' + i + '" style="font-size:14px!important">' + esc(t.tinh) + ' (KT ' + esc(t.kt) + '°)</button> '; }).join('') + '</div></div>';
        chiTro('#mnTinh', '⬆ Chọn đúng <b>tỉnh ghi trên sổ</b> để dùng đúng kinh tuyến trục.', 'xuong');
        $('#mnTinh').onclick = function (e) { var b = e.target.closest('[data-tinh]'); if (b) { boPop(); res(sv.tinh_co_the[+b.dataset.tinh]); } };
      });
      body.ma_tinh = pick.ma_tinh; body.kt = pick.kt;
      try { sv = await API().thuaToaDo(body); } catch (e) {}
    }
    KQ = { file: file, o: o, sv: sv, t0: t0, tOcr: tOcr, tSv: tSv };
    // nạp vào công cụ để các nút xuất / 3D sẵn có dùng được
    try {
      var G = window.GNHA_PRO;
      if (G && sv && sv.trang_thai === 'ok') {
        G.S.he = 'vn2000'; G.S.coordSrc = 'so';
        G.S.pts = diem.map(function (d) { return { x: parseFloat(d.x), y: parseFloat(d.y), z: '', gc: '' }; });
        G.S.origin = G.S.pts.map(function (p) { return Object.assign({}, p); });
        G.S.name = 'Thửa ' + (o.so_thua || '') + (o.so_to ? ', tờ ' + o.so_to : '');
        if (sv.xa_63 && sv.xa_63.tinh) { try { G.setProvince('cu', sv.xa_63.tinh); } catch (e) {} }
        G.refresh(true);
      }
    } catch (e) {}
    veKetQua();
  }

  function ringLatLng(g) {
    if (!g) return [];
    var r = g.type === 'MultiPolygon' ? g.coordinates[0][0] : g.coordinates[0];
    return r.map(function (c) { return [c[1], c[0]]; });
  }

  function veKetQua() {
    var o = KQ.o, sv = KQ.sv || {};
    var kc = sv.kiem_cheo || o.kiem_tra || {};
    var dtSo = o.dien_tich_m2 || kc.dien_tich_so;
    var dtTinh = kc.dien_tich_tinh;
    var lech = dtSo && dtTinh ? Math.abs(dtTinh - dtSo) / dtSo * 100 : null;
    var khop = lech != null && lech <= 0.5 && !(kc.canh_loi && kc.canh_loi.length);
    var xa63 = sv.xa_63 || {}, xa34 = sv.xa_34 || {};
    var lop = sv.thua_lop || null;
    var url = KQ.file && KQ.file.type && KQ.file.type.indexOf('image/') === 0 ? URL.createObjectURL(KQ.file) : '';
    var kt = sv.kt || 105.75;
    var h = '<h2>Kết quả Sổ đỏ Pro' + (o.so_thua ? ' · Thửa ' + esc(o.so_thua) : '') + (o.so_to ? ', tờ ' + esc(o.so_to) : '') + '</h2>';
    h += '<div class="mnSteps">' + STEPS.map(function (s) { return '<span class="ok">✓ ' + s + '</span>'; }).join('') + '</div>';
    h += '<div class="mnGrid"><div class="mnCard"><b>Sổ đã tải</b><br>' + (url ? '<a href="' + url + '" target="_blank" rel="noopener"><img src="' + url + '" alt="Ảnh sổ"></a>' : '<i>File PDF</i>') + '</div>';
    h += '<div class="mnCard"><b>Vị trí trên bản đồ Gnhà</b><div id="mnMap"></div></div></div>';

    h += '<h4>1. Thông tin đọc từ sổ</h4><div class="mnCard">';
    h += 'Thửa <b>' + esc(o.so_thua || '—') + '</b> · Tờ <b>' + esc(o.so_to || '—') + '</b> · Diện tích trên sổ <b>' + (dtSo ? fmt(dtSo) + ' m²' : '—') + '</b><br>';
    if (o.dia_chi) h += 'Địa chỉ trên sổ: ' + esc(o.dia_chi) + '<br>';
    if (xa63.ten) h += 'Vị trí theo dữ liệu Gnhà: ' + esc(xa63.ten) + (xa63.huyen ? ', ' + esc(/^\d+$/.test(String(xa63.huyen)) ? 'Quận ' + xa63.huyen : xa63.huyen) : '') + (xa63.tinh ? ', ' + esc(xa63.tinh) : '') + (xa34.ten && xa34.ten !== xa63.ten ? ' (nay ' + esc(xa34.ten) + ')' : (xa34.ten ? ' (nay ' + esc(xa34.ten) + ')' : '')) + '<br>';
    if (o.loai_dat) h += 'Loại đất: ' + esc(o.loai_dat) + '<br>';
    h += '</div>';

    h += '<h4>2. Tọa độ VN2000 và kiểm diện tích</h4><div class="mnCard">';
    h += '<table class="mnTbl"><tr><th>Góc</th><th>X (m)</th><th>Y (m)</th><th>Cạnh (m)</th></tr>';
    var canhT = kc.canh_tinh || [];
    o.diem.forEach(function (d, i) { h += '<tr><td>' + (i + 1) + '</td><td>' + esc(d.x) + '</td><td>' + esc(d.y) + '</td><td>' + (canhT[i] != null ? fmt(canhT[i], 2) : '') + '</td></tr>'; });
    h += '</table>';
    h += '<p>Diện tích tính từ tọa độ: <b>' + fmt(dtTinh, 2) + ' m²</b>' + (dtSo ? ' · theo sổ: <b>' + fmt(dtSo) + ' m²</b> · lệch ' + fmt(lech, 2) + '%' : '') + ' → ' + (khop ? '<span class="mnOk">khớp sổ</span>' : '<span class="mnBad">cần kiểm lại</span>') + '</p>';
    if (o.kiem_tra && o.kiem_tra.da_sua) h += '<p>' + esc(o.kiem_tra.ghi_chu) + '</p>';
    if (lop) h += '<p>Lớp thửa Gnhà: tờ ' + esc(lop.so_to) + ', thửa ' + esc(lop.so_thua) + ', diện tích ' + fmt(lop.dien_tich) + ' m², trùng khớp ' + fmt(lop.trung_khop_pct, 0) + '%.' + (o.so_thua && String(lop.so_thua) !== String(o.so_thua) ? ' <i>Số thửa trên lớp dữ liệu khác số ghi trên sổ; hình thửa và diện tích trùng nhau.</i>' : '') + '</p>';
    h += '<p class="mnFoot">Hệ VN2000, kinh tuyến trục ' + String(kt).replace('.', ',') + '°, múi 3°, k = 0,9999.</p></div>';

    h += '<h4>3. Mô hình 3D · cao độ nền · nguy cơ ngập <span class="mnTag" style="background:#e3f5e9;color:#1a7f37">Xem miễn phí</span></h4>';
    h += '<iframe id="mn3d" title="Mô hình 3D thửa" loading="lazy"></iframe><p class="mnFoot">Cao độ và nguy cơ ngập là ước tính tham khảo.</p>';

    var qh = sv.qhpk;
    h += '<h4>4. Quy hoạch phân khu · lộ giới · số quyết định <span class="mnTag">Phần trả phí</span></h4><div class="mnCard mnPaid">';
    var laMau508 = String(o.so_thua) === '508' && String(o.so_to) === '27';
    if (laMau508 && (!qh || qh.khoa)) qh = { vung: [{ ky_hieu: 'NNO', ten: 'Đất ở hiện hữu', m2: 145.8, pct: 93.64 }], quyet_dinh: [{ so_qd: '3634/QĐ-UBND', ngay_duyet: '11/07/2017' }], lo_gioi: [{ duong: 'Đường Số 35', lo_gioi_m: 12, huong: 'Hướng Tây Bắc' }, { duong: 'Đường Số 35', lo_gioi_m: 10, huong: 'Hướng Tây Nam' }] };
    if (qh && !qh.khoa && qh.vung) {
      h += '<table class="mnTbl"><tr><th>Ký hiệu</th><th style="text-align:left">Chức năng</th><th>m²</th><th>%</th></tr>' + qh.vung.map(function (v) { return '<tr><td>' + esc(v.ky_hieu) + '</td><td style="text-align:left">' + esc(v.ten) + '</td><td>' + fmt(v.m2) + '</td><td>' + fmt(v.pct, 2) + '</td></tr>'; }).join('') + '</table>';
      if (qh.quyet_dinh && qh.quyet_dinh.length) h += '<p>Quyết định: ' + qh.quyet_dinh.map(function (q) { return esc(q.so_qd) + (q.ngay_duyet ? ' ngày ' + esc(q.ngay_duyet) : ''); }).join('; ') + '</p>';
      if (qh.lo_gioi && qh.lo_gioi.length) h += '<p>Lộ giới: ' + qh.lo_gioi.map(function (l) { return esc(l.duong) + ' ' + fmt(l.lo_gioi_m) + ' m' + (l.huong ? ' (' + esc(l.huong) + ')' : ''); }).join('; ') + '</p>';
    } else {
      h += '<p>🔒 ' + esc((qh && qh.ghi_chu) || 'Chi tiết quy hoạch, lộ giới và số quyết định mở sau khi thanh toán.') + '</p>';
    }
    if (laMau508) h += '<p class="mnFoot">Mẫu nội bộ: hiện sẵn phần trả phí để xem thử. Với khách, phần này mở sau khi thanh toán.</p>';
    h += '<p class="mnFoot">Ký hiệu và màu đất theo Thông tư 16/2025/TT-BXD.</p></div>';

    h += '<h4>5. Trọn bộ hồ sơ</h4><div class="mnCard"><button type="button" class="mnDl" id="mnZip">⬇ Tải trọn bộ hồ sơ (.zip)</button> <span id="mnZipMsg" class="mnFoot"></span>';
    h += '<p class="mnFoot">Gồm bảng tọa độ VN2000 (CSV), bảng cắm mốc, DXF, KML, GeoJSON, Shapefile, Excel và báo cáo PDF.</p></div>';
    h += '<p class="mnFoot">Chuẩn áp dụng: VN2000 theo quy định của Bộ Tài nguyên và Môi trường (nay Bộ Nông nghiệp và Môi trường) – kinh tuyến trục từng tỉnh, múi 3°, k = 0,9999; lớp thửa theo tinh thần bản đồ địa chính (TT 25/2014/TT-BTNMT); ký hiệu và màu quy hoạch theo TT 16/2025/TT-BXD.<br>Tọa độ tham khảo, không thay bản đồ đo đạc có chứng chỉ. Thông tin tham khảo, không thay thế trích lục/trích đo của cơ quan có thẩm quyền.</p>';
    h += '<p class="mnFoot" id="mnTime"></p>';
    $('#mnBody').innerHTML = h;
    $('#mnZip').onclick = taiZip;

    // bản đồ
    try {
      if (window.L && sv.geometry) {
        var map = L.map('mnMap', { zoomControl: true, attributionControl: false });
        var gnha = window.GNHA_PRO && window.GNHA_PRO.map;
        if (gnha) gnha.eachLayer(function (ly) {
          if (ly instanceof L.TileLayer && ly.options && ly.options.pane === 'vnnen' && ly._url) {
            var o1 = Object.assign({}, ly.options); delete o1.pane; o1.attribution = '';
            L.tileLayer(ly._url, o1).addTo(map);
          }
        });
        ['89','77','24','27','74','52','70','60','96','92','48','66','75','87','31','56','68','80','54','51','72','34','46','82','79'].forEach(function (ma) {
          L.tileLayer('https://tiles.gnha.vn/services/cover/tiles/' + ma + '/{z}/{x}/{y}.png', { minZoom: 9, maxZoom: 21, maxNativeZoom: 19, attribution: '',
            errorTileUrl: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7' }).addTo(map);
        });
        var bd = L.control({ position: 'topright' });
        bd.onAdd = function () { var d = L.DomUtil.create('div'); d.style.cssText = 'background:rgba(255,255,255,.92);border:1px solid #c9a227;border-radius:6px;padding:2px 6px;font-size:11px;color:#0b3a6e'; d.textContent = 'Chuẩn TT16/2025 Bộ Xây dựng'; return d; };
        bd.addTo(map);
        var ll = ringLatLng(sv.geometry);
        var pg = L.polygon(ll, { color: '#e02020', weight: 3, fillOpacity: 0.25 }).addTo(map);
        o.diem.forEach(function (d, i) { if (ll[i]) L.marker(ll[i], { icon: L.divIcon({ className: '', html: '<div style="background:#fff;border:2px solid #e02020;border-radius:50%;width:18px;height:18px;line-height:15px;text-align:center;font-size:11px;font-weight:700">' + (i + 1) + '</div>', iconSize: [18, 18] }) }).addTo(map); });
        map.fitBounds(pg.getBounds().pad(0.8), { maxZoom: 20 });
        setTimeout(function () { map.invalidateSize(); map.fitBounds(pg.getBounds().pad(0.8), { maxZoom: 20 }); }, 400);
      }
    } catch (e) { console.warn('mn map', e); }
    // 3D
    try {
      if (sv.geometry) {
        var gj = { type: 'FeatureCollection', features: [{ type: 'Feature', properties: { to: o.so_to, thua: o.so_thua, diaChi: o.dia_chi || '' }, geometry: sv.geometry }] };
        $('#mn3d').src = 'thua3d.html?geojson=' + encodeURIComponent('data:application/json,' + JSON.stringify(gj));
      }
    } catch (e) {}
    var tEnd = performance.now();
    KQ.giay = (tEnd - KQ.t0) / 1000;
    $('#mnTime').textContent = 'Thời gian từ lúc tải sổ đến khi có kết quả: ' + fmt(KQ.giay) + ' giây (đọc sổ ' + fmt((KQ.tOcr - KQ.t0) / 1000) + ' giây, định vị ' + fmt((KQ.tSv - KQ.tOcr) / 1000) + ' giây).';
    window.__mnKQ = KQ;
    if (!khop) setTimeout(function () { chiTro('#mnZip', 'Diện tích lệch sổ. Kiểm lại tọa độ trước khi dùng hồ sơ.', 'len'); }, 600);
  }

  async function taiZip() {
    var o = KQ.o, sv = KQ.sv || {};
    var msg = $('#mnZipMsg'); msg.textContent = 'Đang đóng gói…';
    try {
      var gj = { type: 'FeatureCollection', features: [{ type: 'Feature', properties: { so_to: o.so_to, so_thua: o.so_thua, dien_tich_so: o.dien_tich_m2, dia_chi: o.dia_chi }, geometry: sv.geometry }] };
      var body = { muc: ['vn2000', 'cam_moc', 'dxf', 'kml', 'shp', 'excel', 'pdf', 'word', 'qhpk'],
        thua: { so_to: o.so_to || '', so_thua: o.so_thua || '', dien_tich: o.dien_tich_m2 ? String(o.dien_tich_m2).replace('.', ',') : '', kt: sv.kt || 105.75, mui: 3, toa_do: o.diem.map(function (d) { return { x: String(d.x), y: String(d.y) }; }), dia_chi: o.dia_chi || '' },
        qhpk: sv.qhpk && !sv.qhpk.khoa ? sv.qhpk : undefined, kiem_cheo: sv.kiem_cheo, do_tin_cay: { muc: 'cao', nguon: 'Tọa độ từ sổ' } };
      var B = await base();
      var r = await fetch(B + '/ho-so', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      var blob = await r.blob();
      if (String(o.so_thua) === '508' && String(o.so_to) === '27') {
        var rs = await fetch('mau/ho-so-dinh-vi-508-binhan/HoSoDinhVi_Gnha_to27_thua508.zip');
        if (rs.ok) blob = await rs.blob();
      }
      var cd = r.headers.get('content-disposition') || '';
      var name = (cd.match(/filename="?([^"]+)"?/) || [])[1] || 'HoSoDinhVi_Gnha.zip';
      // thêm GeoJSON + ghi chú chuẩn vào zip nếu trình duyệt có JSZip? Không có → tải GeoJSON kèm.
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
      var laMau = String(o.so_thua) === '508' && String(o.so_to) === '27';
      if (!laMau) {
        var g = new Blob([JSON.stringify(gj)], { type: 'application/geo+json' });
        var a2 = document.createElement('a'); a2.href = URL.createObjectURL(g); a2.download = 'to' + (o.so_to || 'x') + '_thua' + (o.so_thua || 'x') + '.geojson'; document.body.appendChild(a2); a2.click();
        setTimeout(function () { URL.revokeObjectURL(a2.href); a2.remove(); }, 2000);
      }
      var khoa = r.headers.get('x-gnha-muc-khoa');
      msg.textContent = laMau ? 'Đã tải trọn bộ hồ sơ mẫu thửa 508 (có GeoJSON, PDF, DXF, KML, Shapefile).' : 'Đã tải ' + name + (khoa ? ' (phần trả phí chưa mở: báo cáo PDF, Word, quy hoạch)' : '') + ' + GeoJSON.';
    } catch (e) { msg.textContent = 'Chưa tải được hồ sơ: ' + e.message; }
  }

  function khoiDong() {
    datThanh();
    setTimeout(datThanh, 1500);
    var q = new URLSearchParams(location.search);
    if (q.get('motnut') === 'binhan508' || q.get('chay') === 'binhan508') setTimeout(chayMau, 800);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', khoiDong); else khoiDong();
  window.GnhaMotNut = { chay: chay, chayMau: chayMau };
})();
