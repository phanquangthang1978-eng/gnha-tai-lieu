/* v11: «Xem kết quả mẫu» – hiện kết quả của thửa mẫu và tải bộ file mẫu (site/mau/) */
(function () {
  const ZIP = 'mau/ket-qua-mau-bac-lieu.zip', THUMB = 'mau/ket-qua-mau-bac-lieu.png';
  const QH = [['ONT', 'Đất ở tại nông thôn', '787,4', '92,0%', '70/TB-UBND'], ['NTS', 'Đất nuôi trồng thủy sản', '48,3', '5,6%', '70/TB-UBND'], ['MNC', 'Đất có mặt nước chuyên dùng', '19,8', '2,3%', '70/TB-UBND']];
  const XY = [[1, '1.014.129,768', '550.861,701'], [2, '1.014.139,508', '550.864,451'], [3, '1.014.146,996', '550.837,941'], [4, '1.014.167,635', '550.848,097'], [5, '1.014.171,471', '550.848,963'], [6, '1.014.163,028', '550.878,981'], [7, '1.014.129,128', '550.863,891']];
  const css = document.createElement('style');
  css.textContent = `
#v11SampleBtn{display:flex;align-items:center;gap:12px;width:100%;text-align:left;margin:0 0 12px;padding:10px 12px;border:1px solid #d8e2ee;border-radius:14px;background:#fff;cursor:pointer;font:inherit;color:#1d2b3a}
#v11SampleBtn img{width:64px;height:84px;object-fit:cover;object-position:top;border:1px solid #e3e9f1;border-radius:6px;flex:none;background:#f4f7fb}
#v11SampleBtn b{display:block;font-size:16px;color:#0b4a8f}
#v11SampleBtn small{display:block;font-size:13.5px;color:#4a5a6a;margin-top:2px}
#v11SampleBtn:hover{border-color:#0b4a8f;box-shadow:0 2px 10px rgba(11,74,143,.15)}
#v11Mau{position:fixed;inset:0;z-index:100000;background:rgba(10,20,35,.55);display:none;align-items:center;justify-content:center;padding:12px}
#v11Mau.on{display:flex}
#v11Mau .box{background:#fff;border-radius:16px;max-width:760px;width:100%;max-height:92vh;overflow:auto;padding:16px 18px;font-size:14.5px;color:#1d2b3a;position:relative}
#v11Mau h2{font-size:18px;margin:0 32px 4px 0}
#v11Mau .sub{color:#4a5a6a;margin-bottom:10px}
#v11Mau .x{position:absolute;top:10px;right:10px;border:0;background:#eef2f7;border-radius:50%;width:32px;height:32px;font-size:18px;cursor:pointer}
#v11Mau .grid{display:grid;grid-template-columns:200px 1fr;gap:14px}
#v11Mau .grid img{width:100%;border:1px solid #e3e9f1;border-radius:8px}
#v11Mau table{border-collapse:collapse;width:100%;font-size:13.5px;margin:4px 0 10px}
#v11Mau th,#v11Mau td{border:1px solid #e1e7ef;padding:4px 6px;text-align:left}
#v11Mau th{background:#f3f6fa}
#v11Mau h3{font-size:15.5px;margin:10px 0 4px}
#v11Mau .acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
#v11Mau .acts .btn{font-size:14.5px}
#v11Mau .note{font-size:13px;color:#5a6a7a;margin-top:8px}
@media (max-width:640px){#v11Mau .grid{grid-template-columns:1fr}#v11Mau .grid img{max-width:220px}}
`;
  document.head.appendChild(css);

  const pop = document.createElement('div'); pop.id = 'v11Mau'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Kết quả mẫu');
  pop.innerHTML = '<div class="box"><button type="button" class="x" aria-label="Đóng">✕</button>' +
    '<h2>Kết quả mẫu: Mẫu 1 · Bạc Liêu</h2><div class="sub">Xã Long Điền, huyện Đông Hải, Bạc Liêu · diện tích <b>849,86 m²</b> · chu vi 135,17 m · 7 góc · VN2000 múi 3°, kinh tuyến trục 105°</div>' +
    '<div class="grid"><a href="' + THUMB + '" target="_blank" rel="noopener"><img src="' + THUMB + '" alt="Trang đầu báo cáo PDF mẫu"></a><div>' +
    '<h3>Quy hoạch phân khu (QHPK) <small style="font-weight:normal;color:#8a5a00">· phần trả phí, hiện sẵn trong bản mẫu</small></h3>' +
    '<div>Thửa có dính quy hoạch? <b>KHÔNG</b> – không có phần đất giao thông, hạ tầng, công trình công cộng.</div>' +
    '<table><tr><th>Màu</th><th>Ký hiệu</th><th>Loại đất quy hoạch</th><th>Diện tích (m²)</th><th>Tỷ lệ</th><th>Số quyết định</th></tr>' +
    QH.map(r => '<tr><td></td><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td><td>' + r[4] + '</td></tr>').join('') + '</table>' +
    '<h3>Bảng tọa độ VN2000 <small style="font-weight:normal;color:#1b7a3a">· miễn phí</small></h3>' +
    '<table><tr><th>Góc</th><th>X – Bắc (m)</th><th>Y – Đông (m)</th></tr>' + XY.map(r => '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>').join('') + '</table>' +
    '</div></div>' +
    '<div class="acts"><a class="btn pri" id="v11Dl" href="' + ZIP + '" download="Gnha_ket_qua_mau_Bac_Lieu.zip">⬇ Tải bộ file mẫu (.zip)</a>' +
    '<button type="button" class="btn" id="v11Show">🗺 Xem thửa mẫu trên bản đồ</button>' +
    '</div>' +
    '<div class="note">Bộ file mẫu gồm: CSV, XLSX (bảng tọa độ VN2000), DXF, KML, SHP + GeoJSON, báo cáo PDF mẫu và DOC_TRUOC.txt. Đây là dữ liệu mẫu, không thay hồ sơ đo đạc chính thức.</div></div>';
  document.body.appendChild(pop);
  const close = () => pop.classList.remove('on');
  pop.querySelector('.x').onclick = close;
  pop.addEventListener('click', e => { if (e.target === pop) close(); });
  pop.querySelector('#v11Show').onclick = () => {
    close();
    try { window.GNHA_PRO.loadSample('baclieu'); } catch (e) {}
    const t = document.querySelector('#v6Home [data-tool="co-so-toa-do"], #v6Home [data-tool]');
    if (document.body.classList.contains('v6home') || (document.querySelector('#v6Home') && getComputedStyle(document.querySelector('#v6Home')).display !== 'none')) { if (t) t.click(); setTimeout(() => { try { window.GNHA_PRO.loadSample('baclieu'); } catch (e) {} }, 600); }
    if (window.innerWidth <= 900) setTimeout(() => { const m = document.querySelector('#v6MiniTabs [data-m="map"], #v6MiniTabs button'); const bs = [...document.querySelectorAll('#v6MiniTabs button')].find(x => /Bản đồ/.test(x.textContent)); if (bs) bs.click(); else if (window.GNHA_PRO.showMobile) window.GNHA_PRO.showMobile('map'); }, 900);
  };

  function place() {
    const card = document.getElementById('v6GoalCard');
    if (!card || document.getElementById('v11SampleBtn')) return;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'v11SampleBtn';
    b.innerHTML = '<img src="' + THUMB + '" alt=""><span><b>👁 Xem kết quả mẫu</b><small>Xem trước kết quả của một thửa mẫu: diện tích, quy hoạch, bảng tọa độ VN2000 và tải bộ file mẫu (.zip).</small></span>';
    b.onclick = () => pop.classList.add('on');
    card.parentElement.insertBefore(b, card);
  }
  place(); setInterval(place, 1000);
  window.GNHA_V11 = { openSample: () => pop.classList.add('on') };
})();
