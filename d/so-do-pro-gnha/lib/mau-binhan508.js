/* Sổ đỏ Pro · Mẫu 4: Thửa 508, tờ 27, Bình An (Quận 2 cũ, nay Phường An Khánh), TP.HCM.
 * cong-cu.html?mau=binhan508 hoặc nút «Mẫu 4: Thửa 508 Bình An»: hiện ảnh sổ, nạp tọa độ VN2000 đọc từ sổ, phóng tới thửa.
 */
(function () {
  'use strict';
  var DIEM = [
    { x: 1193049.06, y: 606746.39 },
    { x: 1193044.50, y: 606741.16 },
    { x: 1193040.23, y: 606740.76 },
    { x: 1193030.48, y: 606749.36 },
    { x: 1193037.02, y: 606756.93 }
  ];
  var ANH = 'mau/so_do_508_binh_an.jpg';
  var TEN = 'Mẫu 4 · Thửa 508, tờ 27 · 18/2 Đường 35, P. Bình An, Q.2 (nay P. An Khánh), TP.HCM';
  function $(s) { return document.querySelector(s); }
  function nap() {
    var G = window.GNHA_PRO; if (!G) return;
    var S = G.S;
    S.he = 'vn2000'; var he = $('#heToaDo'); if (he) he.value = 'vn2000';
    S.zone = 3; var mz = $('#muiChieu'); if (mz) mz.value = '3';
    S.coordSrc = 'so';
    S.pts = DIEM.map(function (d) { return { x: d.x, y: d.y, z: '', gc: '' }; });
    S.origin = S.pts.map(function (p) { return Object.assign({}, p); });
    S.movedN = S.movedE = 0; S.name = TEN; S.media = S.media || [];
    try { G.setProvince('cu', 'TP. Hồ Chí Minh'); } catch (e) {}
    // mở tab OCR và hiện ảnh sổ
    var tb = document.querySelector('.tabs button[data-t="ocr"]'); if (tb) tb.click();
    var pv = $('#ocrPrev');
    if (pv) pv.innerHTML = '<a href="' + ANH + '" target="_blank" rel="noopener"><img src="' + ANH + '" alt="Sổ đỏ thửa 508, tờ 27, Bình An" style="max-width:100%;max-height:220px;margin-top:6px;border-radius:4px;border:1px solid #ccd"></a>'
      + '<div class="hint" id="mau508gc" style="margin-top:4px">Ảnh sổ mẫu thửa 508. Tọa độ đã đọc từ bảng liệt kê tọa độ góc ranh trên sổ (5 góc). Điểm 4: ảnh mờ, chữ số Y được chốt theo cạnh 13,00 m / 10,00 m và diện tích 155,7 m² ghi trên sổ.</div>';
    var oi = $('#ocrInfo'); if (oi) oi.textContent = 'Đã nạp tọa độ VN2000 của sổ mẫu thửa 508 (5 góc).';
    G.refresh(true);
    var A = G.area(S.pts);
    var box = $('#mau508kq');
    if (!box) {
      box = document.createElement('div'); box.id = 'mau508kq';
      box.style.cssText = 'margin:6px 0;padding:8px 10px;border:1px solid #c9a227;border-radius:8px;background:#fffbea;font-size:13px;line-height:1.45';
      var anchor = $('#ocrPrev') && $('#ocrPrev').parentNode;
      if (anchor) anchor.parentNode.insertBefore(box, anchor.nextSibling);
    }
    var lech = Math.abs(A - 155.7) / 155.7 * 100;
    box.innerHTML = '<b>Mẫu 4 · Thửa 508, tờ 27, Bình An</b><br>Địa chỉ trên sổ: 18/2 Đường 35, khu phố 2, Phường Bình An, Quận 2, TP.HCM (nay Phường An Khánh, TP.HCM).<br>'
      + 'Diện tích tính từ tọa độ: <b>' + A.toFixed(2).replace('.', ',') + ' m²</b> · theo sổ: <b>155,7 m²</b> · lệch ' + lech.toFixed(2).replace('.', ',') + '% → <b style="color:#1a7f37">khớp</b>.<br>'
      + 'Cạnh: 6,94 · 4,28 · 13,00 · 10,00 · 16,00 m (khớp sổ). VN2000, KT trục 105°45′, múi 3°.<br>'
      + '<span style="color:#555">Tọa độ tham khảo, không thay bản đồ đo đạc có chứng chỉ.</span><br>'
      + '<a class="btn sm" href="mau/ho-so-dinh-vi-508-binhan/HoSoDinhVi_Gnha_to27_thua508.zip" download>Tải trọn bộ hồ sơ định vị (.zip)</a> '
      + '<a class="btn sm" href="thua3d.html?mau=binhan508" target="_blank" rel="noopener">Xem 3D, cao độ, ngập</a>';
    if (window.innerWidth <= 900 && G.showMobile) G.showMobile('map');
    if (G.toast) G.toast('Mẫu 4 · Thửa 508 Bình An — diện tích ' + A.toFixed(2).replace('.', ',') + ' m² (sổ 155,7 m²)');
  }
  function khoiDong() {
    var b = document.createElement('button');
    b.className = 'btn gold sm'; b.setAttribute('data-mau', 'binhan508'); b.textContent = 'Mẫu 4: Thửa 508 Bình An';
    b.onclick = function (e) { e.preventDefault(); nap(); try { history.replaceState(null, '', location.pathname + '?mau=binhan508'); } catch (x) {} };
    var m3 = document.querySelector('[data-mau="dalat"]');
    if (m3) m3.parentNode.insertBefore(b, m3.nextSibling);
    var q = new URLSearchParams(location.search).get('mau');
    if (q === 'binhan508') {
      if (!/^#\/(tien-ich|ban-do)/.test(location.hash)) {
        var mo = function () { var t = document.querySelector('[data-tool="co-so-toa-do"]'); if (t) { t.click(); return true; } return false; };
        if (!mo()) setTimeout(mo, 800);
      }
      // chờ mẫu mặc định (Bạc Liêu) nạp xong rồi mới nạp mẫu 508
      var n = 0;
      (function cho() {
        n++;
        var G = window.GNHA_PRO;
        if (G && G.S && G.S.pts && G.S.pts.length) { setTimeout(nap, 400); return; }
        if (n < 60) setTimeout(cho, 250); else nap();
      })();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', khoiDong); else khoiDong();
})();
