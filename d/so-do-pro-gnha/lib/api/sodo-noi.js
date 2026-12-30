/* Sổ đỏ Pro · nối nút «Tìm thửa» (Không có sổ → Cách A) với máy chủ Gnhà.
 * Tìm trong dữ liệu có sẵn trên trang trước; không thấy thì hỏi máy chủ (lib/api/sodo-api.js, địa chỉ trong data/api-config.json).
 * Quy hoạch, lộ giới, số quyết định do máy chủ khoá khi chưa thanh toán; ở đây chỉ hiện ghi chú và nút mở khoá có sẵn.
 */
(function () {
  'use strict';
  const API = window.GnhaSodoAPI, V4 = window.GNHA_V4;
  if (!API || !V4 || !V4.findThua) return;
  const goc = V4.findThua;
  const ll = g => !g ? [] : (g.type === 'MultiPolygon' ? g.coordinates.map(p => p[0]) : [g.coordinates[0]]).map(r => r.map(c => [c[1], c[0]]));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  V4.findThua = async function (to, thua, xa) {
    let found = [];
    try { found = await goc.call(this, to, thua, xa); } catch (e) {}
    if (found && found.length) return found;
    if (!to || !thua || isNaN(to) || isNaN(thua)) return found || [];
    try {
      const j = await API.thuaSo({ to, thua, ten_xa: xa || undefined });
      return (j.ket_qua || []).map(x => {
        const x63 = x.xa_63 || {}, x34 = x.xa_34 || {};
        const hu = /^\d+$/.test(String(x63.huyen || '')) ? 'Quận ' + x63.huyen : x63.huyen;
        const ten = [x63.ten, hu, x63.tinh || x34.tinh].filter(Boolean).join(', ') + (x34.ten ? ' (nay ' + x34.ten + ')' : '') + (x.dien_tich ? ' · ' + x.dien_tich + ' m²' : '');
        return { k: 'sodo', ten, p: { thua: x.so_thua, to: x.so_to, rings: ll(x.geometry), dt: x.dien_tich }, sv: x };
      });
    } catch (e) { console.warn('Sổ đỏ Pro API:', e.message); return found || []; }
  };
  let lop = null;
  const kq = document.getElementById('nsTimKq');
  if (kq) kq.addEventListener('click', e => {
    const b = e.target.closest('button[data-ns]'); if (!b || !kq._found) return;
    const f = kq._found[+b.dataset.ns]; if (!f || f.k !== 'sodo') return;
    const G = window.GNHA_PRO; if (!G || !G.map || !window.L) return;
    if (lop) G.map.removeLayer(lop);
    const x = f.sv, tc = x.do_tin_cay || {};
    const qh = x.qhpk && x.qhpk.khoa
      ? '<div style="margin-top:4px">Quy hoạch, lộ giới, số quyết định: <b>mở sau khi thanh toán</b>' + (window.GNHA_FREEMIUM ? ' <button type="button" class="btn sm" data-gnha-mo>Mở khoá</button>' : '') + '</div>'
      : '';
    const html = '<b>Thửa ' + esc(x.so_thua) + ', tờ ' + esc(x.so_to) + '</b><br>' + esc(f.ten)
      + '<br><span style="display:inline-block;margin-top:3px;padding:1px 6px;border-radius:9px;background:#fff4d6;color:#8a5a00;font-size:12px">Độ tin cậy trung bình · ' + esc(tc.nguon || 'khớp lớp thửa') + (tc.sai_so ? ' (' + esc(tc.sai_so) + ')' : '') + '</span>'
      + (x.kt ? '<br>VN2000 · KT trục ' + esc(x.kt) + '° · múi ' + esc(x.mui || 3) + '°' : '') + qh;
    lop = window.L.polygon(f.p.rings, { color: '#0f6b4b', weight: 3, fillOpacity: 0.12 }).addTo(G.map).bindPopup(html);
    setTimeout(() => lop && lop.openPopup(), 1300);
    window.GNHA_SODO_THUA = x;   // cho khối Xuất / 3D dùng lại
  });
  document.addEventListener('click', e => { if (e.target.closest('[data-gnha-mo]') && window.GNHA_FREEMIUM && window.GNHA_FREEMIUM.showPay) window.GNHA_FREEMIUM.showPay(); });
})();
