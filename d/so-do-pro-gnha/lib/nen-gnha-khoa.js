/* Sổ đỏ Pro · Nền bản đồ Gnhà KHÓA CỐ ĐỊNH.
 * Lớp dưới cùng luôn là bản đồ Việt Nam 34 tỉnh mới (ranh + tên) của Gnhà, không tắt, không thay được.
 * Phủ lên trên: ngói kho bản đồ Gnhà (lớp quy hoạch các tỉnh đã có), màu theo chuẩn TT16/2025/TT-BXD mặc định.
 * Vệ tinh / Google chỉ là lớp phủ tùy chọn bật lên trên; tắt đi thì trở về nền Gnhà.
 */
(function () {
  'use strict';
  var G = window.GNHA_PRO;
  if (!G || !G.map || !window.L || window.__gnhaNenKhoa) return;
  window.__gnhaNenKhoa = true;
  var map = G.map;
  var MA_CU_CO_NGOI = ['89','77','24','27','74','52','70','60','96','92','48','66','75','87','31','56','68','80','54','51','72','34','46','82','79'];

  if (!map.getPane('vnnen')) { map.createPane('vnnen'); map.getPane('vnnen').style.zIndex = 250; }
  if (!map.getPane('gnhaKho')) { map.createPane('gnhaKho'); map.getPane('gnhaKho').style.zIndex = 350; map.getPane('gnhaKho').style.pointerEvents = 'none'; }
  if (!map.getPane('phuTuyChon')) { map.createPane('phuTuyChon'); map.getPane('phuTuyChon').style.zIndex = 380; map.getPane('phuTuyChon').style.pointerEvents = 'none'; }

  // đưa ranh tỉnh / huyện / xã của nền Gnhà xuống dưới ngói kho
  function haNen() {
    map.eachLayer(function (l) {
      if (l instanceof L.Polygon && !(l instanceof L.Rectangle) && l.options && l.options.pane !== 'vnnen' && l.options.fillOpacity != null && l._path && !l.options.__thua) {
        // chỉ các lớp hành chính: nét mảnh, không phải thửa
      }
    });
  }

  var kho = L.layerGroup();
  var BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  MA_CU_CO_NGOI.forEach(function (ma) {
    L.tileLayer('https://tiles.gnha.vn/services/cover/tiles/' + ma + '/{z}/{x}/{y}.png', {
      pane: 'gnhaKho', minZoom: 9, maxZoom: 21, maxNativeZoom: 19, errorTileUrl: BLANK, attribution: ''
    }).addTo(kho);
  });
  kho.addTo(map);

  var phu = {
    vetinh: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { pane: 'phuTuyChon', maxZoom: 21, maxNativeZoom: 18, attribution: '', opacity: 0.75 }),
    hybrid: L.tileLayer('https://mt{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', { pane: 'phuTuyChon', subdomains: ['0', '1', '2', '3'], maxZoom: 21, attribution: '', opacity: 0.75 })
  };
  var dangPhu = null;

  function laNenGnha(l) { return l && l.options && (l.options.pane === 'gnhaKho' || l.options.pane === 'vnnen'); }
  function giuNen() {
    // gỡ mọi lớp ngói bên thứ ba mà mã cũ gắn làm nền; giữ ngói kho Gnhà
    map.eachLayer(function (l) {
      if (l instanceof L.TileLayer && !laNenGnha(l) && l !== phu.vetinh && l !== phu.hybrid) map.removeLayer(l);
    });
    if (!map.hasLayer(kho)) kho.addTo(map);
    kho.eachLayer(function (t) { if (!kho.hasLayer(t) || !map.hasLayer(t)) t.addTo(kho); });
    document.body.classList.add('v9gnha');
    document.body.classList.remove('v9third');
  }
  function datPhu(kind) {
    Object.keys(phu).forEach(function (k) { if (map.hasLayer(phu[k])) map.removeLayer(phu[k]); });
    dangPhu = null;
    if (kind === 'vetinh' || kind === 'hybrid') { phu[kind].addTo(map); dangPhu = kind; }
    giuNen();
    capNhatNut();
  }
  function capNhatNut() {
    document.querySelectorAll('#nenSeg button').forEach(function (b) {
      var k = b.dataset.nen;
      var on = dangPhu ? k === dangPhu : k === 'sang';
      b.classList.toggle('on', on);
    });
    var sg = document.querySelector('#nenSeg button[data-nen="sang"]');
    if (sg) { sg.textContent = 'Bản đồ Gnhà (nền cố định)'; sg.title = 'Nền Gnhà luôn bật. Bấm để tắt lớp phủ vệ tinh / Google.'; }
    document.querySelectorAll('[data-nen2]').forEach(function (b) {
      var k = b.dataset.nen2;
      b.classList.toggle('on', dangPhu ? k === dangPhu : k === 'sang');
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#nenSeg button, [data-nen2]');
    if (!b) return;
    var k = b.dataset.nen || b.dataset.nen2;
    setTimeout(function () {
      if (k === 'sang') datPhu(null);
      else if (k === dangPhu) datPhu(null); // bấm lại lớp phủ đang bật → tắt, về nền Gnhà
      else datPhu(k);
    }, 80);
  }, true);
  map.on('layeradd', function (e) {
    var l = e.layer;
    if (l instanceof L.TileLayer && !laNenGnha(l) && l !== phu.vetinh && l !== phu.hybrid) setTimeout(giuNen, 0);
  });

  // huyên/tỉnh: chuyển renderer sang pane vnnen để nằm dưới ngói kho
  function chuyenNenDuoi() {
    var n = 0;
    map.eachLayer(function (l) {
      if ((l instanceof L.GeoJSON || l instanceof L.Polygon) && l.eachLayer && l.options && l.options.pane !== 'vnnen') {
        var laHC = false;
        l.eachLayer(function (c) { var p = c.feature && c.feature.properties; if (p && (p.ten_tinh || p.ten_huyen || p.ten_xa || p.ma_tinh) && !(p.kh || p.so_thua)) laHC = true; });
        if (laHC && l.setStyle) {
          l.eachLayer(function (c) {
            if (c._path && c._path.parentNode) {
              var pane = map.getPane('vnnen');
              if (c._path.parentNode !== pane && c._renderer && c._renderer._container && c._renderer._container.parentNode !== pane) pane.appendChild(c._renderer._container);
            }
          });
          n++;
        }
      }
    });
    return n;
  }

  // huy hiệu chuẩn TT16
  var badge = document.createElement('div');
  badge.id = 'tt16Badge';
  badge.innerHTML = '<b>Chuẩn TT16/2025 Bộ Xây dựng</b> <button type="button" id="tt16Toggle" title="Đổi tông màu">Tông Gnhà dịu mắt</button>';
  badge.style.cssText = 'position:absolute;left:8px;top:8px;z-index:650;background:rgba(255,255,255,.92);border:1px solid #c9a227;border-radius:8px;padding:3px 8px;font-size:11.5px;color:#0b3a6e;box-shadow:0 1px 4px rgba(0,0,0,.15)';
  var mc = map.getContainer(); mc.appendChild(badge);
  var tg = badge.querySelector('#tt16Toggle');
  tg.style.cssText = 'margin-left:6px;font-size:11px;border:1px solid #ccd;border-radius:6px;background:#fff;cursor:pointer';
  function dongBoToggle() {
    var on = document.querySelector('#mauSeg button[data-mau-cd="gnha"].on');
    tg.textContent = on ? 'Về chuẩn TT16/2025' : 'Tông Gnhà dịu mắt';
    badge.querySelector('b').textContent = on ? 'Tông Gnhà dịu mắt (tùy chọn)' : 'Chuẩn TT16/2025 Bộ Xây dựng';
  }
  // chạm thật: bản đồ Leaflet bắt pointer nên click không tới nút → xử lý ngay ở pointerdown
  L.DomEvent.disableClickPropagation(badge);
  L.DomEvent.disableScrollPropagation(badge);
  var lanCuoi = 0;
  function doiTong(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    var now = Date.now(); if (now - lanCuoi < 400) return; lanCuoi = now;
    var on = document.querySelector('#mauSeg button[data-mau-cd="gnha"].on');
    var b = document.querySelector('#mauSeg button[data-mau-cd="' + (on ? 'tt16' : 'gnha') + '"]');
    if (b) b.click();
    apDungTong();
  }
  tg.addEventListener('pointerdown', doiTong);
  tg.addEventListener('click', doiTong);
  // ngói kho Gnhà là ảnh: tông Gnhà dịu mắt = giảm bão hòa, sáng nhẹ, chỉ khi người dùng chọn
  function apDungTong() {
    var on = !!document.querySelector('#mauSeg button[data-mau-cd="gnha"].on');
    var pane = map.getPane('gnhaKho');
    if (pane) pane.style.filter = on ? 'saturate(.55) brightness(1.08)' : '';
    dongBoToggle();
  }

  // khối dài: thu gọn như «Thông tin thửa & công cụ»
  function thuGon(titleEl, bodyEl, startClosed) {
    if (!titleEl || !bodyEl || titleEl.__tg) return;
    titleEl.__tg = true;
    titleEl.style.cursor = 'pointer';
    var arr = document.createElement('span'); arr.className = 'tgArr'; arr.style.marginLeft = '6px';
    titleEl.appendChild(arr);
    function dat(dong) { bodyEl.style.display = dong ? 'none' : ''; arr.textContent = dong ? '▸' : '▾'; }
    dat(!!startClosed);
    titleEl.addEventListener('click', function () { dat(bodyEl.style.display !== 'none'); });
  }
  function apDungThuGon() {
    // #legendTitle đã tự thu gọn bằng onclick sẵn có; không gắn thêm để khỏi bật/tắt hai lần
    var lt = document.getElementById('legendTitle');
    if (lt && !lt.__tg) {
      lt.__tg = true;
      lt.style.cursor = 'pointer';
      lt.addEventListener('click', function () {
        setTimeout(function () { var bd = document.getElementById('legendBody'); lt.dataset.dong = bd && bd.style.display === 'none' ? '1' : ''; }, 0);
      });
    }
    var hint = document.getElementById('mnHint');
    // hướng dẫn chụp sổ: thu gọn được
    if (hint && !hint.__wrap) {
      hint.__wrap = true;
    }
    document.querySelectorAll('#mnBody h4').forEach(function (h) {
      if (h.__tg) return;
      var nxt = h.nextElementSibling;
      if (!nxt) return;
      var long = (nxt.innerText || '').length > 260 || nxt.querySelector('table, iframe');
      if (long) thuGon(h, nxt, false);
    });
    var foot = document.querySelector('#mnBody .mnFoot');
  }

  setTimeout(function () { giuNen(); chuyenNenDuoi(); capNhatNut(); apDungTong(); apDungThuGon(); }, 1200);
  setTimeout(function () { giuNen(); chuyenNenDuoi(); capNhatNut(); }, 3500);
  map.on('zoomend moveend', function () { chuyenNenDuoi(); });
  setInterval(apDungThuGon, 1500);
  window.GnhaNenKhoa = { datPhu: datPhu, chuyenNenDuoi: chuyenNenDuoi };
})();
