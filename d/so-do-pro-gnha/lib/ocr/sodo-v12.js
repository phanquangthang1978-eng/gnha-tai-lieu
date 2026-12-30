/* v12: dải mục đích + các bước dạng accordion + thẻ kết quả + thanh icon dọc trên bản đồ */
(function () {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const TOOLS = {
    'co-so-toa-do': { ten: 'Có sổ, có tọa độ', c: '#1f5fbf', p: 'Đọc bảng tọa độ trên sổ đỏ và dựng lại thửa theo VN2000.', r: 'hình thửa đúng vị trí, bảng tọa độ VN2000, file DXF/CSV/KML/SHP.', steps: ['input', 'check', 'place', 'export'] },
    'so-cu': { ten: 'Sổ cũ chỉ có cạnh', c: '#1f5fbf', p: 'Dựng lại thửa từ sổ cũ chỉ ghi chiều dài cạnh, bằng cách chấm các góc.', r: 'hình thửa, diện tích so với sổ, vị trí trên bản đồ, file tọa độ.', steps: ['input', 'check', 'place', 'export'] },
    've-tay': { ten: 'Sơ đồ vẽ tay', c: '#1f5fbf', p: 'Dựng thửa từ sơ đồ vẽ tay hoặc bản trích đo.', r: 'hình thửa, vị trí trên bản đồ, file DXF/CSV.', steps: ['input', 'check', 'place', 'export'] },
    'khong-co-so': { ten: 'Không có sổ (tìm tờ/thửa)', c: '#1f5fbf', p: 'Tìm thửa trên bản đồ theo số tờ, số thửa hoặc địa chỉ.', r: 'thửa trên bản đồ, diện tích, quy hoạch, file tọa độ.', steps: ['input', 'check', 'export'] },
    'pdf-tham-dinh': { ten: 'Báo cáo PDF thẩm định', c: '#0f6f7a', p: 'Lập báo cáo thẩm định thửa cho ngân hàng hoặc người mua.', r: 'báo cáo PDF có diện tích, vị trí, tọa độ VN2000 và quy hoạch.', steps: ['input', 'check', 'place', 'qh', 'pdf'] },
    'dinh-quy-hoach': { ten: 'Thửa có dính QH?', c: '#1d8a4e', p: 'Kiểm tra thửa có dính đường, lộ giới hay đất công cộng không.', r: 'câu trả lời CÓ / KHÔNG kèm m² và % từng loại đất.', steps: ['input', 'place', 'qh'] },
    'xuat-file': { ten: 'Xuất DXF/CSV/KML/SHP', c: '#b5651d', p: 'Xuất hình thửa ra file CAD, bảng tọa độ, Google Earth hoặc GIS.', r: 'file DXF, CSV, XLSX, KML, SHP.', steps: ['input', 'check', 'export'] },
    'dang-tin-3d': { ten: 'Đăng tin 3D 360°', c: '#7a3fb5', p: 'Tạo tin đăng 3D quay quanh thửa để gửi khách qua Zalo.', r: 'mô hình 3D, ảnh thật và link chia sẻ.', steps: ['input', 'place', '3d'] }
  };
  const STEP = {
    input: { t: 'Có gì trong tay? Tải sổ hoặc nhập thửa' },
    check: { t: 'Kiểm tra hình thửa và diện tích' },
    place: { t: 'Đặt đúng vị trí trên bản đồ' },
    qh: { t: 'Kiểm tra quy hoạch' },
    export: { t: 'Xuất file DXF/CSV' },
    pdf: { t: 'Tải PDF thẩm định' },
    '3d': { t: 'Đăng tin 3D' }
  };
  const NEXT = { input: 'Kiểm tra hình thửa', check: 'Đặt đúng vị trí', place: 'Xem kết quả', qh: 'Tải PDF thẩm định', export: null, pdf: null, '3d': null };

  let tool = null, cur = 0, manual = false;
  const left = $('#left'); if (!left) return;
  const band = document.createElement('div'); band.id = 'v12Band';
  const stepsBox = document.createElement('div'); stepsBox.id = 'v12Steps';
  const adv = document.createElement('details'); adv.id = 'v12Adv'; adv.innerHTML = '<summary>⚙ Tùy chỉnh nâng cao (hệ tọa độ, múi chiếu, kinh tuyến, bảng tọa độ, dời thửa)</summary>';

  const firstPanel = () => left.querySelector('section.panel');
  const cadPanel = () => [...left.querySelectorAll('section.panel')].find(s => s.querySelector('#cadwrap'));

  function fmt(n) { return (Math.round(n * 10) / 10).toLocaleString('vi-VN'); }
  function pts() { try { return window.GNHA_PRO.S.pts.filter(p => isFinite(p.x) && isFinite(p.y)); } catch (e) { return []; } }
  function hasParcel() { return pts().length >= 3; }
  function placed() { try { const P = window.GNHA_PRO.S; return hasParcel() && P.coordSrc !== 'cucbo' && !(P.pts.some(p => /cục bộ/.test(p.gc || ''))); } catch (e) { return hasParcel(); } }
  function doneOf(k) {
    if (k === 'input') return hasParcel();
    if (k === 'check') return hasParcel();
    if (k === 'place') return placed();
    if (k === 'qh') return placed();
    return false;
  }
  function summaryOf(k) {
    if (!hasParcel()) return '';
    if (k === 'input' || k === 'check') { try { return fmt(window.GNHA_PRO.area(pts())) + ' m² · ' + pts().length + ' góc'; } catch (e) { return ''; } }
    if (k === 'place') return placed() ? 'đã có vị trí' : 'chưa đặt vị trí';
    return '';
  }

  function buildSteps() {
    const T = TOOLS[tool]; stepsBox.innerHTML = '';
    T.steps.forEach((k, i) => {
      const s = document.createElement('div'); s.className = 'v12step'; s.dataset.k = k;
      s.innerHTML = '<button type="button" class="hd"><span class="n">' + (i + 1) + '</span><span class="tt">' + (i + 1) + '. ' + STEP[k].t + '</span><span class="sum"></span></button><div class="bd"></div>';
      s.querySelector('.hd').onclick = () => {
        const idx = T.steps.indexOf(k);
        if (s.classList.contains('future')) { missing(idx); return; }
        manual = true; cur = idx; render();
      };
      stepsBox.appendChild(s);
    });
  }

  // chuyển các khối có sẵn vào đúng bước (giữ nguyên phần tử và sự kiện)
  function mount() {
    const T = TOOLS[tool]; if (!T) return;
    const body = k => { const s = stepsBox.querySelector('.v12step[data-k="' + k + '"] .bd'); return s; };
    const b1 = body('input'), b2 = body('check') || b1, b3 = body('place') || b2, bq = body('qh'), be = body('export') || body('pdf') || body('3d') || body('qh');
    const fp = firstPanel();
    if (fp && b1) {
      // cài đặt hệ tọa độ + bảng tọa độ + dời thửa → nâng cao
      [...fp.children].forEach(ch => {
        if (ch.tagName === 'H3' || (ch.classList.contains('row') && (ch.querySelector('#heToaDo, #dmTinh, #timTinh'))) || ch.querySelector('#heToaDo, #ktt, #timTinh') || ch.id === 'doiPanel' || ch.classList.contains('tblwrap') || ch.querySelector('#btnThemDong') || ch.classList.contains('sum') || (ch.classList.contains('hint') && /Quy ước/.test(ch.textContent))) adv.appendChild(ch);
      });
      [...fp.children].forEach(ch => { if (ch.classList.contains('tabs') || ch.classList.contains('tabc')) b1.appendChild(ch); });
    }
    const jr = $('#v4Journey'); if (jr && b1 && jr.parentElement !== b1) b1.appendChild(jr);
    const cp = cadPanel(); if (cp && b2 && cp.parentElement !== b2) b2.appendChild(cp);
    const pl = $('#v4Place'); if (pl && b3 && pl.parentElement !== b3) b3.appendChild(pl);
    // điện thoại, tab Bản đồ: khung «Đặt thửa đúng vị trí» hiện thành tấm nổi trên bản đồ (cột bước đang ẩn)
    const plm = $('#v4Place');
    if (plm) {
      const mw = $('#mapwrap');
      const wantFloat = window.innerWidth <= 900 && document.body.classList.contains('m-map') && plm.classList.contains('on');
      if (wantFloat && plm.parentElement !== mw) { mw.appendChild(plm); plm.classList.add('v12float'); }
      else if (!wantFloat && plm.classList.contains('v12float')) { plm.classList.remove('v12float'); const b3 = stepsBox.querySelector('.v12step[data-k="place"] .bd') || stepsBox.querySelector('.v12step .bd'); if (b3) b3.appendChild(plm); }
    }
    const res = $('#v4Result');
    const lastBody = be || bq;
    if (res && lastBody && res.parentElement !== lastBody) lastBody.appendChild(res);
    // nếu bước cuối là qh/3d thì kết quả nằm ở đó
    if (fp && adv.parentElement !== stepsBox) stepsBox.appendChild(adv);
    if (fp) fp.style.display = fp.children.length ? '' : 'none';
  }

  function renderBand() {
    const T = TOOLS[tool];
    band.style.setProperty('--v12c', T.c); stepsBox.style.setProperty('--v12c', T.c);
    band.innerHTML = '<h2>' + T.ten + '</h2><p class="p">' + T.p + '</p><p class="r"><b>Bạn sẽ nhận được:</b> ' + T.r + '</p>' +
      '<div class="row2"><img src="mau/ket-qua-mau-bac-lieu.png" alt="Kết quả mẫu" id="v12Thumb"><button type="button" class="pri" id="v12Sample">👁 Xem kết quả mẫu</button><button type="button" id="v12Help">▶ Xem hướng dẫn 30s</button></div>';
    band.querySelector('#v12Sample').onclick = band.querySelector('#v12Thumb').onclick = () => { if (window.GNHA_V11) window.GNHA_V11.openSample(); };
    band.querySelector('#v12Help').onclick = () => { const v = document.querySelector('#v6Home [data-tool="video"], [data-tool="video"]'); if (v) v.click(); else alert('Hướng dẫn: làm lần lượt từng bước từ trên xuống. Mỗi bước xong sẽ có dấu ✔.'); };
  }

  function autoCur() {
    const T = TOOLS[tool];
    for (let i = 0; i < T.steps.length; i++) { const k = T.steps[i]; if (i < T.steps.length - 1 && !doneOf(k)) return i; if (i === T.steps.length - 1) return i; }
    return 0;
  }

  function render() {
    const T = TOOLS[tool]; if (!T) return;
    if (!manual) cur = autoCur();
    const steps = $$('#v12Steps .v12step');
    const firstOpen = autoCur();
    steps.forEach((s, i) => {
      const k = s.dataset.k; const d = doneOf(k) && i < T.steps.length - 1;
      s.classList.toggle('cur', i === cur);
      s.classList.toggle('open', i === cur);
      s.classList.toggle('done', d);
      s.classList.toggle('future', i > firstOpen && i !== cur);
      s.querySelector('.n').textContent = d ? '✔' : String(i + 1);
      const sm = s.querySelector('.sum'); sm.innerHTML = (i !== cur && d) ? summaryOf(k) + '<span class="edit">Sửa</span>' : '';
      const bd = s.querySelector('.bd');
      let nx = bd.querySelector('.v12next');
      if (i === cur && i < T.steps.length - 1) {
        if (!nx) { nx = document.createElement('button'); nx.type = 'button'; nx.className = 'v12next'; bd.appendChild(nx); }
        nx.textContent = 'Bước tiếp: ' + STEP[T.steps[i + 1]].t.replace(/^\d+\. /, '') + ' →';
        nx.onclick = () => {
          if (!doneOf(k)) { missing(i + 1, k); return; }
          manual = true; cur = i + 1; render();
          stepsBox.querySelectorAll('.v12step')[cur].scrollIntoView({ behavior: 'smooth', block: 'start' });
        };
      } else if (nx) nx.remove();
    });
    // thẻ kết quả
    const last = steps[steps.length - 1];
    if (last) {
      let rc = $('#v12ResCard');
      if (!rc) { rc = document.createElement('div'); rc.id = 'v12ResCard'; }
      const bd = last.querySelector('.bd'); if (rc.parentElement !== bd) bd.insertBefore(rc, bd.firstChild);
      let a = ''; try { a = fmt(window.GNHA_PRO.area(pts())); } catch (e) {}
      rc.innerHTML = hasParcel() ? '<b class="big">Kết quả: ' + a + ' m²</b><br>' + pts().length + ' góc · ' + (placed() ? 'đã có vị trí trên bản đồ' : 'chưa đặt đúng vị trí') + '<br>Bước cuối: <b>' + STEP[T.steps[T.steps.length - 1]].t + '</b> – dùng các nút bên dưới.' : 'Chưa có hình thửa. Làm bước 1 trước.';
    }
  }

  const miss = document.createElement('div'); miss.id = 'v12Miss';
  miss.innerHTML = '<div class="box"><div id="v12MissTxt"></div><div class="acts"><button type="button" class="btn" id="v12MissClose">Đóng</button><button type="button" class="btn pri" id="v12MissGo">Đưa tôi tới bước đó</button></div></div>';
  document.body.appendChild(miss);
  miss.querySelector('#v12MissClose').onclick = () => miss.classList.remove('on');
  function missing(targetIdx, fromK) {
    const T = TOOLS[tool];
    let need = 0; for (let i = 0; i < T.steps.length - 1; i++) { if (!doneOf(T.steps[i])) { need = i; break; } }
    const k = T.steps[need];
    const what = k === 'input' ? 'chưa có hình thửa (tải sổ, dán tọa độ hoặc chọn thửa)' : k === 'place' ? 'thửa chưa được đặt đúng vị trí trên bản đồ' : 'bước ' + (need + 1) + ' chưa xong';
    miss.querySelector('#v12MissTxt').innerHTML = '<b>Còn thiếu:</b> ' + what + '.';
    miss.querySelector('#v12MissGo').onclick = () => { miss.classList.remove('on'); manual = true; cur = need; render(); stepsBox.querySelectorAll('.v12step')[need].scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    miss.classList.add('on');
  }

  function detectTool() {
    if (!document.body.classList.contains('v6mini')) return null;
    const t = ($('#v6MiniTitle') || {}).textContent || '';
    for (const id in TOOLS) if (TOOLS[id].ten === t.trim()) return id;
    return null;
  }
  function activate(id) {
    tool = id; manual = false;
    document.body.classList.add('v12on');
    if (band.parentElement !== left) left.insertBefore(band, left.firstChild);
    if (stepsBox.parentElement !== left) left.insertBefore(stepsBox, band.nextSibling);
    renderBand(); buildSteps(); mount(); render();
    buildToolbar();
  }
  function deactivate() { tool = null; document.body.classList.remove('v12on'); }

  /* ---------- thanh icon dọc trên bản đồ ---------- */
  let tb = null, pop = null, meas = null, measuring = false, mpts = [], mlayer = null;
  function buildToolbar() {
    const mw = $('#mapwrap'); if (!mw || tb) return;
    tb = document.createElement('div'); tb.id = 'v12Tb';
    const items = [['nen', '🗺', 'Nền bản đồ'], ['lop', '▦', 'Lớp quy hoạch'], ['mau', '🎨', 'Màu TT16 / Gnhà'], ['nhan', '🏷', 'Nhãn ký hiệu'], ['tinh', '🗾', 'Tỉnh 34/63'], ['ve', '⌖', 'Về thửa'], ['do', '📏', 'Đo khoảng cách'], ['full', '⛶', 'Toàn màn hình']];
    tb.innerHTML = items.map(i => '<button type="button" data-tb="' + i[0] + '" data-tip="' + i[2] + '" aria-label="' + i[2] + '">' + i[1] + '</button>').join('');
    mw.appendChild(tb);
    pop = document.createElement('div'); pop.id = 'v12Pop'; mw.appendChild(pop);
    meas = document.createElement('div'); meas.id = 'v12Measure'; mw.appendChild(meas);
    tb.addEventListener('click', e => {
      const b = e.target.closest('button[data-tb]'); if (!b) return;
      const k = b.dataset.tb;
      if (k === 've') { const z = $('#btnZoomThua'); if (z) z.click(); closePop(); return; }
      if (k === 'full') { const el = mw; if (!document.fullscreenElement) (el.requestFullscreen || el.webkitRequestFullscreen || function () {}).call(el); else document.exitFullscreen(); closePop(); return; }
      if (k === 'do') { measuring = !measuring; b.classList.toggle('on', measuring); mpts = []; drawM(); meas.classList.toggle('on', measuring); meas.textContent = 'Bấm các điểm trên bản đồ để đo. Bấm lại 📏 để dừng.'; closePop(); return; }
      if (k === 'nhan') { const c = $('#qhNhan'); if (c) { c.click(); } b.classList.toggle('on', !(c && c.checked)); closePop(); return; }
      if (pop.dataset.k === k && pop.classList.contains('on')) { closePop(); return; }
      openPop(k, b);
    });
    mw.addEventListener('click', e => { if (pop.classList.contains('on') && !pop.contains(e.target) && !tb.contains(e.target)) closePop(); });
  }
  function closePop() { if (pop) { pop.classList.remove('on'); pop.dataset.k = ''; } }
  function openPop(k, b) {
    let h = '';
    if (k === 'nen') h = [['sang', 'Bản đồ Gnhà'], ['vetinh', 'Vệ tinh'], ['hybrid', 'Google']].map(x => '<button type="button" data-nen2="' + x[0] + '">' + x[1] + '</button>').join('');
    if (k === 'lop') { const c = $('#qhBat'), r = $('#qhMo'); h = '<label><input type="checkbox" id="v12QhBat" ' + (c && c.checked ? 'checked' : '') + '> Lớp quy hoạch QHPK</label><label>Độ mờ <input type="range" id="v12QhMo" min="0" max="100" value="' + (r ? r.value : 65) + '"></label>'; }
    if (k === 'mau') h = [['tt16', 'Màu TT16 (ký hiệu quy hoạch)'], ['gnha', 'Tông Gnhà dịu mắt']].map(x => '<button type="button" data-mau2="' + x[0] + '">' + x[1] + '</button>').join('');
    if (k === 'tinh') h = '<button type="button" data-tinh2="moi">34 tỉnh mới</button><button type="button" data-tinh2="cu">63 tỉnh cũ</button>';
    pop.innerHTML = h; pop.dataset.k = k;
    pop.style.top = (b.offsetTop) + 'px';
    pop.classList.add('on');
    syncPop();
    pop.onclick = e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.nen2) { const o = $('#nenSeg button[data-nen="' + t.dataset.nen2 + '"]'); if (o) o.click(); }
      if (t.dataset.mau2) { const o = $('#mauSeg button[data-mau-cd="' + t.dataset.mau2 + '"]'); if (o) o.click(); }
      if (t.dataset.tinh2) { const o = document.querySelector('#sdpTinhSeg button[data-t="' + t.dataset.tinh2 + '"]'); if (o) o.click(); }
      setTimeout(syncPop, 200);
    };
    const qb = $('#v12QhBat'); if (qb) qb.onchange = () => { const c = $('#qhBat'); if (c && c.checked !== qb.checked) c.click(); };
    const qm = $('#v12QhMo'); if (qm) qm.oninput = () => { const r = $('#qhMo'); if (r) { r.value = qm.value; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); } };
  }
  function syncPop() {
    if (!pop) return;
    pop.querySelectorAll('[data-nen2]').forEach(x => { const o = $('#nenSeg button[data-nen="' + x.dataset.nen2 + '"]'); x.classList.toggle('on', !!(o && o.classList.contains('on'))); });
    pop.querySelectorAll('[data-mau2]').forEach(x => { const o = $('#mauSeg button[data-mau-cd="' + x.dataset.mau2 + '"]'); x.classList.toggle('on', !!(o && o.classList.contains('on'))); });
  }
  function drawM() {
    const map = window.GNHA_PRO && window.GNHA_PRO.map; if (!map || !window.L) return;
    if (mlayer) { map.removeLayer(mlayer); mlayer = null; }
    if (!mpts.length) return;
    mlayer = L.layerGroup(mpts.map(p => L.circleMarker(p, { radius: 4, color: '#d00' })).concat(mpts.length > 1 ? [L.polyline(mpts, { color: '#d00', dashArray: '5,5' })] : [])).addTo(map);
    let d = 0; for (let i = 1; i < mpts.length; i++) d += map.distance(mpts[i - 1], mpts[i]);
    meas.textContent = 'Đo: ' + fmt(d) + ' m (' + mpts.length + ' điểm). Bấm lại 📏 để dừng.';
  }
  function hookMap() {
    const map = window.GNHA_PRO && window.GNHA_PRO.map; if (!map || map.__v12) return;
    map.__v12 = true;
    map.on('click', e => { if (!measuring) return; mpts.push(e.latlng); drawM(); });
    // chạm trên điện thoại: Leaflet không phải lúc nào cũng phát 'click', nên tự nhận cú chạm ngắn
    const mc = map.getContainer(); let ts = null;
    mc.addEventListener('touchstart', e => { ts = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY, Date.now()] : null; }, { passive: true });
    mc.addEventListener('touchend', e => { if (!measuring || !ts) return; const t = e.changedTouches[0]; if (Math.hypot(t.clientX - ts[0], t.clientY - ts[1]) < 8 && Date.now() - ts[2] < 500) { mpts.push(map.mouseEventToLatLng(t)); drawM(); } ts = null; }, { passive: true });
    map.__v12mpts = () => mpts.length;
  }

  setInterval(() => {
    hookMap();
    const id = detectTool();
    if (id && id !== tool) activate(id);
    else if (!id && tool) deactivate();
    else if (id && tool) {
      mount();
      if (!manual || true) render();
    }
  }, 700);
})();
