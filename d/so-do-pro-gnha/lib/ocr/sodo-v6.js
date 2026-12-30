(function(){
'use strict';
const G = window.GNHA_PRO;
if (!G) return;
const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
const V4 = window.GNHA_V4 || {};

/* ---------- icon nét đơn giản ---------- */
const P = {
  goc: '<circle cx="12" cy="12" r="7"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  kq: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9z"/><path d="M9 12h6M9 16h6"/>',
  doc: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path d="M10 12h5M10 16h5"/>',
  canh: '<path d="M4 6l9-2 7 6-3 10-11-1z"/><circle cx="4" cy="6" r="1.4"/><circle cx="20" cy="10" r="1.4"/><circle cx="6" cy="19" r="1.4"/>',
  tim: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  vetay: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 7l3 3"/>',
  qh: '<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><path d="M9.5 10l2 2 3.5-3.5"/>',
  lop: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12l9 5 9-5"/><path d="M3 16l9 5 9-5"/>',
  logioi: '<path d="M8 3L5 21M16 3l3 18"/><path d="M12 4v3M12 10v3M12 16v3"/>',
  tinh: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
  toado: '<path d="M4 20V4M4 20h16"/><path d="M8 16l4-6 3 3 5-7"/>',
  xuat: '<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 17v4h16v-4"/>',
  doi: '<path d="M12 3v18M3 12h18"/><path d="M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
  d3: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
  chia: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>',
  pdf: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path d="M9 17v-5h2a1.5 1.5 0 0 1 0 3H9M14 12v5h1a2 2 0 0 0 0-5z"/>',
  video: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>',
  mofile: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7"/><path d="M12 17h.01"/>',
  tatca: '<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>',
  bando: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
  hoso: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  tienich: '<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><circle cx="17" cy="17" r="3"/>',
  kinh: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>'
};
function icon(k, color){ return '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="' + color + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[k] || P.tatca) + '</svg>'; }

const GROUPS = [
  { id: 'kiem-tra-so', ten: 'Kiểm tra sổ', mau: '#1f5fbf', nen: '#e6effc', tools: ['co-so-toa-do', 'so-cu', 'khong-co-so', 've-tay'] },
  { id: 'quy-hoach', ten: 'Quy hoạch', mau: '#1d8a4e', nen: '#e4f5ea', tools: ['dinh-quy-hoach', 'lop-qhpk', 'lo-gioi', 'ban-do-tinh'] },
  { id: 'toa-do-xuat', ten: 'Tọa độ & Xuất file', mau: '#b5651d', nen: '#fdf0e3', tools: ['toa-do', 'xuat-file', 'doi-thua'] },
  { id: 'moi-gioi', ten: 'Môi giới', mau: '#7a3fb5', nen: '#f1e9fb', tools: ['dang-tin-3d', 'chia-se'] },
  { id: 'ngan-hang', ten: 'Ngân hàng', mau: '#0f6f7a', nen: '#e2f4f6', tools: ['pdf-tham-dinh'] },
  { id: 'huong-dan', ten: 'Hướng dẫn', mau: '#a8324a', nen: '#fbe8ec', tools: ['video', 'cach-mo-file'] }
];
const TOOLS = {
  'co-so-toa-do': { ten: 'Có sổ, có tọa độ', ic: 'doc', g: 0, kw: 'đọc sổ tọa độ vn2000 tải sổ pdf ảnh', mode: 'toado', tabs: 'so' },
  'so-cu': { ten: 'Sổ cũ chỉ có cạnh', ic: 'canh', g: 0, kw: 'đọc sổ cũ cạnh chấm góc', mode: 'canh', tabs: 'so' },
  'khong-co-so': { ten: 'Không có sổ (tìm tờ/thửa)', ic: 'tim', g: 0, kw: 'tra tờ thửa tìm không có sổ địa chỉ', mode: 'khongso', tabs: 'map' },
  've-tay': { ten: 'Sơ đồ vẽ tay', ic: 'vetay', g: 0, kw: 'vẽ tay trích đo sơ đồ', mode: 'vetay', tabs: 'so' },
  'dinh-quy-hoach': { ten: 'Thửa có dính QH?', ic: 'qh', g: 1, kw: 'quy hoạch dính kiểm tra', tabs: 'kq' },
  'lop-qhpk': { ten: 'Lớp QHPK', ic: 'lop', g: 1, kw: 'quy hoạch phân khu lớp màu', tabs: 'map' },
  'lo-gioi': { ten: 'Lộ giới', ic: 'logioi', g: 1, kw: 'lộ giới giao thông đường', tabs: 'map' },
  'ban-do-tinh': { ten: 'Bản đồ 34/63 tỉnh', ic: 'tinh', g: 1, kw: 'bản đồ tỉnh 34 63 xã', tabs: 'map' },
  'toa-do': { ten: 'VN2000 ↔ WGS84', ic: 'toado', g: 2, kw: 'tọa độ vn2000 wgs84 kinh độ vĩ độ', tabs: 'kq' },
  'xuat-file': { ten: 'Xuất DXF/CSV/KML/SHP', ic: 'xuat', g: 2, kw: 'xuất dxf csv kml shp geojson', tabs: 'kq' },
  'doi-thua': { ten: 'Dời thửa', ic: 'doi', g: 2, kw: 'dời thửa dịch chuyển vị trí', tabs: 'map' },
  'dang-tin-3d': { ten: 'Đăng tin 3D 360°', ic: 'd3', g: 3, kw: 'đăng tin 3d 360 môi giới', tabs: 'kq' },
  'chia-se': { ten: 'Chia sẻ link', ic: 'chia', g: 3, kw: 'chia sẻ link zalo', tabs: 'kq' },
  'pdf-tham-dinh': { ten: 'Báo cáo PDF thẩm định', ic: 'pdf', g: 4, kw: 'pdf báo cáo thẩm định ngân hàng', tabs: 'kq' },
  'video': { ten: 'Video hướng dẫn', ic: 'video', g: 5, kw: 'video hướng dẫn', info: true },
  'cach-mo-file': { ten: 'Cách mở file', ic: 'mofile', g: 5, kw: 'cách mở file xuất dxf kml', info: true }
};
const GOALS = [
  ['moigioi', '🤝', 'Môi giới', 'Đăng tin 3D'],
  ['canbo', '📐', 'Cán bộ / Công ty đo vẽ', 'Lấy tọa độ VN2000, xuất DXF/CSV'],
  ['nganhang', '🏦', 'Ngân hàng', 'Kiểm tài sản, xuất PDF thẩm định'],
  ['muaban', '🏠', 'Người mua bán', 'Thửa có dính quy hoạch không?']
];
const GOAL_IC = { moigioi: 'd3', canbo: 'toado', nganhang: 'pdf', muaban: 'qh' };
const GOAL_MAU = { moigioi: '#7a3fb5', canbo: '#b5651d', nganhang: '#0f6f7a', muaban: '#1d8a4e' };
const POPULAR = [['đọc sổ', 'so-cu'], ['tọa độ VN2000', 'toa-do'], ['quy hoạch', 'dinh-quy-hoach'], ['xuất DXF', 'xuat-file'], ['đăng tin 3D', 'dang-tin-3d'], ['tra tờ thửa', 'khong-co-so']];
const SUGGEST = ['so-cu', 'khong-co-so', 'dinh-quy-hoach', 'xuat-file', 'dang-tin-3d', 'toa-do', 'pdf-tham-dinh', 'co-so-toa-do'];

const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
function goal(){ try { return sessionStorage.getItem('gnha_sdp_goal') || ''; } catch(e){ return ''; } }

/* ---------- dựng giao diện ---------- */
function toolBtn(id){
  const t = TOOLS[id], g = GROUPS[t.g];
  return '<button type="button" class="v6ic" data-tool="' + id + '"><span class="b" style="background:' + g.nen + '">' + icon(t.ic, g.mau) + '</span><span class="l">' + t.ten + '</span></button>';
}
function allBtn(){ return '<button type="button" class="v6ic" data-go="tat-ca"><span class="b" style="background:#eef1f5">' + icon('tatca', '#3b4a5a') + '</span><span class="l">Tất cả</span></button>'; }
function groupCard(g, limit){
  let ids = g.tools.slice();
  let extra = '';
  if (limit && ids.length + 0 > 8) { ids = ids.slice(0, 7); }
  if (limit) extra = allBtn();
  return '<section class="v6card" data-group="' + g.id + '" id="v6g-' + g.id + '"><h3>' + g.ten + (limit ? '' : '') + '</h3><div class="v6grid">' + ids.map(toolBtn).join('') + extra + '</div></section>';
}
function goalCard(){
  const cur = goal();
  return '<section class="v6card" id="v6GoalCard"><h3>Anh/chị muốn làm gì?</h3><div class="v6goals">' + GOALS.map(g => '<button type="button" class="v6goal' + (cur === g[0] ? ' on' : '') + '" data-goal="' + g[0] + '"><span class="b" style="width:44px;height:44px;border-radius:13px;background:#eef3fa;display:flex;align-items:center;justify-content:center;flex:none">' + icon(GOAL_IC[g[0]], GOAL_MAU[g[0]]).replace('width="28" height="28"','width="24" height="24"') + '</span><span><b>' + g[2] + '</b><small>' + g[3] + '</small></span></button>').join('') + '</div></section>';
}
const home = document.createElement('div'); home.id = 'v6Home';
home.innerHTML = '<div class="v6top"><div class="row1"><div class="v6logo">G</div><div class="v6brand">Gnhà Sổ đỏ Pro<small>Tiện ích tra cứu sổ đỏ & quy hoạch</small></div></div>' +
  '<button type="button" class="v6search" data-go="tim">' + icon('kinh', '#5d6b7a').replace('width="28" height="28"', 'width="20" height="20"') + '<span>Tìm kiếm tiện ích, tờ/thửa, địa chỉ…</span></button></div>' +
  '<div class="v6chips" id="v6Chips"><button type="button" class="v6chip on" data-chip="all">Tất cả</button>' + GROUPS.map(g => '<button type="button" class="v6chip" data-chip="' + g.id + '">' + g.ten + '</button>').join('') + '</div>' +
  '<div class="v6wrap" id="v6HomeBody"></div>';
document.body.appendChild(home);
function renderHome(filter){
  const body = $('#v6HomeBody');
  let h = goalCard();
  const gs = filter && filter !== 'all' ? GROUPS.filter(g => g.id === filter) : GROUPS;
  gs.forEach((g, i) => { h += groupCard(g, !filter || filter === 'all' ? g === GROUPS[0] : false); });
  body.innerHTML = h;
}
renderHome('all');

const search = document.createElement('div'); search.id = 'v6Search';
search.innerHTML = '<div class="v6hd"><button type="button" data-back aria-label="Quay lại">‹</button><input id="v6Q" placeholder="Tìm tiện ích, tờ/thửa, địa chỉ…" autocomplete="off"><button type="button" data-exit aria-label="Thoát">✕</button></div><div class="v6wrap" id="v6SearchBody"></div>';
document.body.appendChild(search);

const all = document.createElement('div'); all.id = 'v6All';
all.innerHTML = '<div class="v6hd"><button type="button" data-back aria-label="Quay lại">‹</button><button type="button" class="v6search" data-go="tim" style="margin:0">' + icon('kinh', '#5d6b7a').replace('width="28" height="28"', 'width="20" height="20"') + '<span>Tìm kiếm tiện ích</span></button><button type="button" data-exit aria-label="Thoát">✕</button></div>' +
  '<div class="v6tabs" id="v6AllTabs">' + GROUPS.map(g => '<button type="button" data-tab="' + g.id + '">' + g.ten + '</button>').join('') + '</div><div class="v6wrap" id="v6AllBody">' + GROUPS.map(g => groupCard(g, false)).join('') + '</div>';
document.body.appendChild(all);

const info = document.createElement('div'); info.id = 'v6Info';
document.body.appendChild(info);

const mini = document.createElement('div'); mini.id = 'v6Mini';
mini.innerHTML = '<button type="button" id="v6Back" aria-label="Quay lại">‹</button><div class="t" id="v6MiniTitle"></div><button type="button" id="v6More" aria-label="Thêm">…</button><button type="button" id="v6Close" aria-label="Thoát">✕</button>';
document.body.appendChild(mini);
const mtabs = document.createElement('div'); mtabs.id = 'v6MiniTabs';
document.body.appendChild(mtabs);

const tabbar = document.createElement('div'); tabbar.id = 'v6Tabbar'; tabbar.className = 'v6tabbar';
tabbar.innerHTML = [['tienich', 'Tiện ích', 'tienich'], ['bando', 'Bản đồ', 'bando'], ['hoso', 'Hồ sơ của tôi', 'hoso'], ['huongdan', 'Hướng dẫn', 'video']].map(t => '<button type="button" data-tabbar="' + t[0] + '"><span class="b">' + icon(t[2], 'currentColor').replace('width="28" height="28"', 'width="24" height="24"') + '</span>' + t[1] + '</button>').join('');
document.body.appendChild(tabbar);

const sheet = document.createElement('div'); sheet.id = 'v6Sheet';
sheet.innerHTML = '<div class="s"><h4 id="v6SheetTitle"></h4><div class="g">' +
  '<button type="button" data-sheet="reload"><span class="b">↻</span>Làm mới</button>' +
  '<button type="button" data-sheet="copy"><span class="b">🔗</span>Sao chép liên kết</button>' +
  '<button type="button" data-sheet="guide"><span class="b">▶</span>Hướng dẫn</button>' +
  '<button type="button" data-sheet="about"><span class="b">ℹ</span>Giới thiệu</button>' +
  '</div><button type="button" class="close" data-sheet="close">Đóng</button></div>';
document.body.appendChild(sheet);

/* ---------- điều hướng ---------- */
// stack các màn: {s:'home'|'tim'|'tat-ca'|'tool'|'hoso'|'bando'|'huongdan', tool, scroll}
let stack = [];
let curTool = null;
function parseHash(){
  const h = location.hash.replace(/^#\/?/, '');
  if (/^tien-ich\//.test(h)) return { s: 'tool', tool: h.split('/')[1] };
  if (h === 'tim-kiem') return { s: 'tim' };
  if (h === 'tat-ca' || /^nhom\//.test(h)) return { s: 'tat-ca', group: h.split('/')[1] };
  if (h === 'ho-so') return { s: 'hoso' };
  if (h === 'ban-do') return { s: 'bando' };
  if (h === 'huong-dan') return { s: 'huongdan' };
  return { s: 'home' };
}
function hashFor(st){
  if (st.s === 'tool') return '#/tien-ich/' + st.tool;
  if (st.s === 'tim') return '#/tim-kiem';
  if (st.s === 'tat-ca') return '#/tat-ca' + (st.group ? '' : '');
  if (st.s === 'hoso') return '#/ho-so';
  if (st.s === 'bando') return '#/ban-do';
  if (st.s === 'huongdan') return '#/huong-dan';
  return '#/';
}
function scrollOf(st){
  if (!st) return 0;
  const el = st.s === 'home' ? home : st.s === 'tim' ? search : st.s === 'tat-ca' ? all : null;
  return el ? el.scrollTop : window.scrollY;
}
function hideOld(){
  const oh = $('#sdpHome'); if (oh) oh.classList.remove('on');
  const rb = $('#v4Role'); if (rb) rb.classList.remove('on');
}
function showScreens(st, restore){
  hideOld();
  home.classList.toggle('on', st.s === 'home');
  search.classList.toggle('on', st.s === 'tim');
  all.classList.toggle('on', st.s === 'tat-ca');
  const overlayInfo = st.s === 'hoso' || st.s === 'huongdan';
  const isTool = st.s === 'tool' || st.s === 'bando' || overlayInfo;
  info.classList.toggle('on', overlayInfo);
  tabbar.classList.toggle('on', !isTool);
  $$('#v6Tabbar button').forEach(b => b.classList.toggle('on', (st.s === 'home' && b.dataset.tabbar === 'tienich') || b.dataset.tabbar === st.s || (st.s === 'tim' || st.s === 'tat-ca') && b.dataset.tabbar === 'tienich'));
  document.body.classList.toggle('v6on', !isTool);
  if (st.s === 'tim') renderSearch($('#v6Q').value);
  if (st.s === 'tat-ca') { if (st.group) { const c = $('#v6g-' + st.group); if (c) setTimeout(() => { all.scrollTop = c.offsetTop - 110; }, 30); } }
  if (st.s === 'hoso') renderHoso();
  if (st.s === 'huongdan') renderGuide();
  if (restore != null) {
    const el = st.s === 'home' ? home : st.s === 'tim' ? search : st.s === 'tat-ca' ? all : null;
    if (el) { const put = () => { el.scrollTop = restore; }; put(); requestAnimationFrame(put); [60, 200, 450].forEach(ms => setTimeout(put, ms)); }
  }
}
function setMini(on, title){
  mini.classList.toggle('on', on);
  document.body.classList.toggle('v6mini', on);
  mtabs.classList.toggle('on', on);
  if (title) $('#v6MiniTitle').textContent = title;
}
const TABS = {
  so: [['tai', 'Tải sổ', 'doc'], ['goc', 'Chấm góc', 'goc'], ['bando', 'Bản đồ', 'bando'], ['kq', 'Kết quả', 'kq'], ['xuat', 'Xuất file', 'xuat']],
  map: [['tim', 'Tìm thửa', 'tim'], ['bando', 'Bản đồ', 'bando'], ['kq', 'Kết quả', 'kq'], ['xuat', 'Xuất file', 'xuat']],
  kq: [['bando', 'Bản đồ', 'bando'], ['kq', 'Kết quả', 'kq'], ['qh', 'Quy hoạch', 'qh'], ['xuat', 'Xuất file', 'xuat']]
};
function renderMiniTabs(kind){
  mtabs.innerHTML = (TABS[kind] || TABS.so).map(t => '<button type="button" data-mtab="' + t[0] + '"><span class="b">' + icon(t[2], 'currentColor').replace('width="28" height="28"', 'width="24" height="24"') + '</span>' + t[1] + '</button>').join('');
}
function mob(m){ if (window.innerWidth <= 900 && G.showMobile) G.showMobile(m); }
function scrollToEl(sel){ const e = $(sel); if (e && e.offsetParent !== null) { const y = e.getBoundingClientRect().top + window.scrollY - 64; window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); return true; } return false; }
mtabs.addEventListener('click', e => {
  const b = e.target.closest('[data-mtab]'); if (!b) return;
  $$('#v6MiniTabs button').forEach(x => x.classList.toggle('on', x === b));
  const k = b.dataset.mtab;
  if (k === 'tai') { mob('data'); const t = $('.tabs button[data-t="ocr"]'); if (t) t.click(); if (!scrollToEl('#sdpPanel.on') ) scrollToEl('#drop'); }
  else if (k === 'goc') { mob('data'); if (!scrollToEl('#sdpSketch')) scrollToEl('#drop'); }
  else if (k === 'tim') { mob('data'); if (V4.openPlace) V4.openPlace(); }
  else if (k === 'bando') { mob('map'); scrollToEl('#mapwrap'); setTimeout(() => { try { G.map.invalidateSize(); } catch(x){} }, 200); }
  else if (k === 'kq') { mob('data'); if (!scrollToEl('#v4Result.on')) scrollToEl('#v4Result'); }
  else if (k === 'qh') { mob('data'); scrollToEl('#v4QH'); }
  else if (k === 'xuat') { mob('data'); if (!scrollToEl('#v5ExpInline')) { const bb = $('#v5BarExp'); if (bb) bb.click(); } }
});

function openTool(id, fromNav){
  const t = TOOLS[id]; if (!t) return;
  curTool = id;
  if (t.info) { renderInfo(id); setMini(true, t.ten); info.classList.add('on'); home.classList.remove('on'); search.classList.remove('on'); all.classList.remove('on'); tabbar.classList.remove('on'); renderMiniTabs('kq'); mtabs.classList.remove('on'); return; }
  info.classList.remove('on');
  setMini(true, t.ten);
  renderMiniTabs(t.tabs);
  hideOld();
  home.classList.remove('on'); search.classList.remove('on'); all.classList.remove('on'); tabbar.classList.remove('on');
  document.body.classList.remove('v6on');
  document.body.classList.add('v6slideIn'); setTimeout(() => document.body.classList.remove('v6slideIn'), 320);
  // mở đúng phần
  if (t.mode) {
    const c = $('.sdpCard[data-mode="' + t.mode + '"]');
    if (c) c.click();
    if (t.mode === 'khongso') { const h = $('#sdpHome'); if (h) h.classList.remove('on'); const ns = $('#sdpNoSo'); }
    hideOld();
    if (t.mode === 'khongso') {
      // mở bảng đặt vị trí / tìm thửa
      if (V4.openPlace) setTimeout(() => V4.openPlace(), 200);
      mob('data');
    } else mob('data');
  } else if (id === 'bando-tinh' || id === 'lop-qhpk' || id === 'lo-gioi' || id === 'doi-thua') {
    mob('map');
    if (id === 'doi-thua') { const b = $('#modes button[data-mode="doi"]'); if (b) b.click(); }
    if (id === 'lop-qhpk' || id === 'lo-gioi') { const q = $('#qhBat'); if (q && !q.checked) q.click(); }
    if (id === 'ban-do-tinh') { const s = $('#sdpTinhSeg'); if (s) s.scrollIntoView({ block: 'center' }); }
    setTimeout(() => { try { G.map.invalidateSize(); } catch(x){} }, 250);
  } else if (id === 'dang-tin-3d') {
    // không tự mở lớp phủ 3D khi vào công cụ: lớp phủ che kín màn hình làm các nút bên dưới không bấm được. Người dùng bấm «Mở 3D 360°».
    if (!hasParcel()) needParcel('Đăng tin 3D cần có thửa trước. Anh/chị đọc sổ hoặc chọn thửa mẫu.');
    mob('data');
  } else if (id === 'chia-se') {
    if (hasParcel()) { const b = $('#sdpShare'); if (b) b.click(); } else needParcel('Chia sẻ link cần có thửa trước.');
  } else if (id === 'pdf-tham-dinh' || id === 'xuat-file' || id === 'toa-do' || id === 'dinh-quy-hoach') {
    if (!hasParcel()) needParcel('Cần có thửa trước. Anh/chị đọc sổ, tìm tờ/thửa hoặc chọn thửa mẫu bên dưới.');
    mob('data');
    setTimeout(() => {
      if (id === 'dinh-quy-hoach') scrollToEl('#v4QH');
      else if (id === 'toa-do') scrollToEl('#v4Result');
      else scrollToEl('#v5ExpInline');
      if (id === 'pdf-tham-dinh' && hasParcel()) { const b = $('#v5ExpInline [data-v5exp="pdf"]'); }
    }, 400);
  }
}
function highlightExport(){
  const x = $('#v5ExpInline'); if (!x) return;
  x.classList.add('v6hot'); x.scrollIntoView({ block: 'center', behavior: 'smooth' });
  setTimeout(() => x.classList.remove('v6hot'), 4000);
}
function showParcelOnMap(f){
  const p = f.p; let ring = (p.rings && p.rings[0]) || [];
  if (ring.length > 3 && ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1]) ring = ring.slice(0, -1);
  if (ring.length >= 3) {
    const pts = ring.map(ll => { const v = G.fromWGS(ll[1], ll[0]); return { x: v.x, y: v.y, z: '', gc: 'VN2000' }; });
    G.S.coordSrc = 'bando'; G.S.pts = pts; G.S.origin = pts.map(q => ({ ...q })); G.S.movedN = G.S.movedE = 0;
    G.S.name = 'Thửa ' + p.thua + ' tờ ' + p.to + ' – ' + f.ten;
    G.refresh(false);
  }
  const ns = $('#sdpNoSo'); if (ns) ns.classList.remove('on');
  [300, 800, 1500].forEach(ms => setTimeout(() => { mob('map'); const pl = document.querySelector('#v4Place'); if (pl) pl.classList.remove('on'); }, ms));
  [400, 1000, 1800].forEach(ms => setTimeout(() => { const mw = document.querySelector('#mapwrap'); if (mw) { const r = mw.getBoundingClientRect(); window.scrollTo({ top: Math.max(0, r.top + window.scrollY - 64), behavior: 'smooth' }); } }, ms));
  const fly = () => {
    try {
      G.map.invalidateSize();
      const lls = G.S.pts.map(q => { const w = G.toWGS(q); return [w[1], w[0]]; });
      if (lls.length >= 3) G.map.flyToBounds(L.latLngBounds(lls).pad(0.8), { duration: 1.4, maxZoom: 19 });
      else G.map.flyTo(L.latLngBounds(p.rings[0]).getCenter(), 18, { duration: 1.4 });
    } catch(e){}
  };
  [350, 900, 1600].forEach(ms => setTimeout(fly, ms));
  setTimeout(() => G.toast && G.toast('Thửa ' + p.thua + ' tờ ' + p.to + ' – ' + f.ten + ' · ' + Number(p.dt).toLocaleString('vi-VN') + ' m²'), 500);
}
function hasParcel(){ return G.S.pts && G.S.pts.filter(p => isFinite(p.x) && isFinite(p.y)).length >= 3; }
function needParcel(msg){ G.toast && G.toast(msg); mob('data'); const t = $('.tabs button[data-t="ocr"]'); if (t) t.click(); }

function infoHead(t){ return '<div class="v6hd" style="position:fixed;top:0;left:0;right:0;z-index:8"><button type="button" data-back aria-label="Quay lại">‹</button><div class="t">' + t + '</div><button type="button" data-exit aria-label="Thoát">✕</button></div>'; }
function renderInfo(id){
  let h = '<div class="v6wrap">';
  if (id === 'video') {
    h += '<section class="v6card"><h3>Video hướng dẫn</h3>' + [['hd_toado', 'Có sổ, có tọa độ'], ['hd_socu', 'Sổ cũ chỉ có cạnh'], ['hd_khongso', 'Không có sổ'], ['hd_vetay', 'Sơ đồ vẽ tay'], ['hd_xuat', 'Xuất file']].map(v => '<div style="margin:8px 0"><b>' + v[1] + '</b><video controls playsinline preload="metadata" src="video/' + v[0] + '.mp4" style="width:100%;border-radius:10px;margin-top:4px"></video></div>').join('') + '</section>';
  } else {
    h += '<section class="v6card"><h3>Cách mở file xuất</h3>' + [
      ['CSV / XLSX tọa độ', 'Mở bằng Excel: nhấp đúp vào file. Tọa độ VN2000.'],
      ['DXF (CAD)', 'Mở bằng AutoCAD: File → Open, chọn file .dxf. Tọa độ VN2000.'],
      ['KML (Google Earth)', 'Mở earth.google.com → Dự án → Mở → Nhập tệp KML.'],
      ['SHP / GeoJSON (GIS)', 'Giải nén file .zip rồi mở bằng QGIS hoặc ArcGIS.'],
      ['PDF báo cáo', 'Mở để in hoặc gửi qua Zalo, email.']
    ].map(x => '<p><b>' + x[0] + ':</b> ' + x[1] + '</p>').join('') + '</section>';
  }
  info.innerHTML = infoHead(id === 'video' ? 'Video hướng dẫn' : 'Cách mở file') + h + '</div>';
}
function renderGuide(){ renderInfo('video'); }
function renderHoso(){
  const b = (G.basket || []);
  let h = '<div class="v6wrap"><section class="v6card"><h3>Hồ sơ của tôi</h3>';
  if (!b.length) h += '<p>Chưa có thửa nào được lưu. Trong công cụ, bấm «Lưu thửa» để lưu vào giỏ.</p>';
  else h += b.map((t, i) => '<button type="button" class="v6parcel" data-basket="' + i + '" style="display:block;width:100%;text-align:left;cursor:pointer">' + (t.ten || t.name || ('Thửa ' + (i + 1))) + '</button>').join('');
  h += '<div style="margin-top:8px"><button type="button" class="btn" id="v6OpenGio">Mở giỏ thửa đã lưu</button></div></section></div>';
  info.innerHTML = infoHead('Hồ sơ của tôi') + h;
  const o = $('#v6OpenGio'); if (o) o.onclick = () => { const g = $('#btnGio'); if (g) g.click(); };
}

function go(st, replace){
  const top = stack[stack.length - 1];
  if (top) top.scroll = scrollOf(top);
  stack.push(st);
  const url = location.pathname + location.search + hashFor(st);
  if (replace) history.replaceState({ v6: stack.length - 1 }, '', url); else history.pushState({ v6: stack.length - 1 }, '', url);
  show(st, null, true);
}
function show(st, restore, forward){
  if (st.s === 'tool' || st.s === 'bando') {
    if (st.s === 'bando') { openTool('lop-qhpk'); $('#v6MiniTitle').textContent = 'Bản đồ'; curTool = 'bando'; }
    else openTool(st.tool);
  } else {
    if (curTool) {
      document.body.classList.add('v6slideOut');
      setTimeout(() => document.body.classList.remove('v6slideOut'), 260);
    }
    curTool = null;
    setMini(false);
    info.classList.remove('on');
    showScreens(st, restore);
  }
}
function back(){
  if (stack.length > 1) history.back();
  else { go0home(); }
}
function go0home(){
  stack = [{ s: 'home' }];
  history.replaceState({ v6: 0 }, '', location.pathname + location.search + '#/');
  show(stack[0], 0);
}
window.addEventListener('popstate', e => {
  const idx = e.state && typeof e.state.v6 === 'number' ? e.state.v6 : null;
  if (idx == null) { const st = parseHash(); stack = [st]; show(st, 0); return; }
  if (idx < stack.length - 1) {
    stack = stack.slice(0, idx + 1);
    const st = stack[stack.length - 1];
    show(st, st.scroll || 0, false);
  } else {
    const st = parseHash();
    stack.push(st); show(st, null, true);
  }
});

/* ---------- sự kiện ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-tool]');
  if (t && t.closest('#v6Home, #v6Search, #v6All, #v6Info')) { go({ s: 'tool', tool: t.dataset.tool }); return; }
  const g = e.target.closest && e.target.closest('[data-go]');
  if (g && g.closest('#v6Home, #v6Search, #v6All')) { go({ s: g.dataset.go === 'tim' ? 'tim' : 'tat-ca' }); if (g.dataset.go === 'tim') setTimeout(() => $('#v6Q').focus(), 300); return; }
  const gl = e.target.closest && e.target.closest('[data-goal]');
  if (gl) {
    const k = gl.dataset.goal;
    try { sessionStorage.setItem('gnha_sdp_goal', k); } catch(x){}
    if (V4.setRole) V4.setRole(k);
    $$('.v6goal').forEach(b => b.classList.toggle('on', b.dataset.goal === k));
    const rb = $('#v4Role'); if (rb) rb.classList.remove('on');
    const map = { moigioi: 'dang-tin-3d', canbo: 'co-so-toa-do', nganhang: 'pdf-tham-dinh', muaban: 'dinh-quy-hoach' };
    // chọn mục tiêu: mở thẳng công cụ chính của mục tiêu đó
    if (map[k]) {
      go({ s: 'tool', tool: map[k] });
      if (k === 'canbo') setTimeout(() => highlightExport(), 700);
      if (k === 'nganhang') setTimeout(() => { const x = $('#v5ExpInline [data-v5exp="pdf"]'); if (x) { x.classList.add('v6hot'); x.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }, 700);
    }
    return;
  }
  const chip = e.target.closest && e.target.closest('[data-chip]');
  if (chip) { $$('#v6Chips .v6chip').forEach(b => b.classList.toggle('on', b === chip)); renderHome(chip.dataset.chip); return; }
  const bk = e.target.closest && e.target.closest('[data-back]');
  if (bk) { back(); return; }
  const ex = e.target.closest && e.target.closest('[data-exit]');
  if (ex) { exitTo(); return; }
  const tb = e.target.closest && e.target.closest('[data-tabbar]');
  if (tb) {
    const k = tb.dataset.tabbar;
    const st = stack[stack.length - 1];
    if (k === 'tienich') { if (!st || st.s !== 'home') go({ s: 'home' }); else home.scrollTo({ top: 0, behavior: 'smooth' }); }
    else if (k === 'bando') go({ s: 'bando' });
    else if (k === 'hoso') go({ s: 'hoso' });
    else if (k === 'huongdan') go({ s: 'huongdan' });
    return;
  }
  const tab = e.target.closest && e.target.closest('[data-tab]');
  if (tab) { const c = $('#v6g-' + tab.dataset.tab); if (c) all.scrollTo({ top: c.offsetTop - 110, behavior: 'smooth' }); return; }
});
function exitTo(){
  // thoát về màn hình trước ứng dụng con / màn hình con, đúng vị trí cũ
  let i = stack.length - 1;
  while (i > 0 && (stack[i].s === 'tool' || stack[i].s === 'bando' || stack[i].s === 'tim' || stack[i].s === 'tat-ca' || stack[i].s === 'hoso' || stack[i].s === 'huongdan')) i--;
  if (i === stack.length - 1) { go0home(); return; }
  history.go(i - (stack.length - 1));
}
$('#v6Back').onclick = () => back();
$('#v6Close').onclick = () => exitTo();
$('#v6More').onclick = () => { $('#v6SheetTitle').textContent = $('#v6MiniTitle').textContent; sheet.classList.add('on'); };
sheet.addEventListener('click', async e => {
  const b = e.target.closest('[data-sheet]');
  if (!b) { if (e.target === sheet) sheet.classList.remove('on'); return; }
  const k = b.dataset.sheet;
  sheet.classList.remove('on');
  if (k === 'reload') location.reload();
  else if (k === 'copy') { try { await navigator.clipboard.writeText(location.href); G.toast('Đã sao chép liên kết'); } catch(x) { prompt('Sao chép liên kết:', location.href); } }
  else if (k === 'guide') { const v = $('#sdpFeatBtn'); if (v) v.click(); }
  else if (k === 'about') { alert('Gnhà Sổ đỏ Pro – ' + $('#v6MiniTitle').textContent + '. Công cụ nội bộ của Gnhà để đọc sổ, dựng thửa, xem tọa độ VN2000 và quy hoạch.'); }
});

/* ---------- tìm kiếm ---------- */
function renderSearch(q){
  const body = $('#v6SearchBody');
  q = (q || '').trim();
  if (!q) {
    body.innerHTML = '<section class="v6card"><h3>Từ khoá phổ biến <a data-go="tat-ca">Tất cả ›</a></h3><div class="v6pills">' + POPULAR.map(p => '<button type="button" class="v6pill" data-pop="' + p[1] + '">' + p[0] + '</button>').join('') + '</div></section>' +
      '<section class="v6card"><h3>Gợi ý tiện ích <a data-go="tat-ca">Tất cả ›</a></h3><div class="v6grid">' + SUGGEST.map(toolBtn).join('') + '</div></section>';
    return;
  }
  const nq = norm(q);
  const hits = Object.keys(TOOLS).filter(id => norm(TOOLS[id].ten + ' ' + TOOLS[id].kw + ' ' + GROUPS[TOOLS[id].g].ten).includes(nq) || nq.split(/\s+/).every(w => norm(TOOLS[id].ten + ' ' + TOOLS[id].kw).includes(w)));
  let h = '';
  const m = q.match(/(?:tờ\s*)?(\d+)\s*(?:[,\/-]\s*|\s+thửa\s+)(\d+)/i) || q.match(/thửa\s*(\d+)(?:\s*tờ\s*(\d+))?/i);
  if (/\d/.test(q)) {
    h += '<div class="v6parcel" id="v6Parcel"><b>Tra thửa</b><div id="v6ParcelRes">Đang tìm…</div></div>';
  }
  h += '<section class="v6card"><h3>Tiện ích phù hợp <a data-go="tat-ca">Tất cả ›</a></h3>' + (hits.length ? '<div class="v6grid">' + hits.map(toolBtn).join('') + '</div>' : '<p style="padding:4px">Không thấy tiện ích nào khớp. Bấm «Tất cả ›» để xem hết.</p>') + '</section>';
  body.innerHTML = h;
  if (/\d/.test(q)) lookupParcel(q);
}
async function lookupParcel(q){
  const box = $('#v6ParcelRes'); if (!box) return;
  let to = null, thua = null;
  let m = q.match(/tờ\s*(\d+)/i); if (m) to = +m[1];
  m = q.match(/thửa\s*(\d+)/i); if (m) thua = +m[1];
  if (thua == null) { const nums = q.match(/\d+/g) || []; if (nums.length >= 2) { to = +nums[0]; thua = +nums[1]; } else if (nums.length === 1) thua = +nums[0]; }
  if (thua == null || !V4.findThua) { box.textContent = 'Gõ số tờ và số thửa, ví dụ «tờ 20 thửa 445».'; return; }
  try {
    const f = await V4.findThua(to, thua, '');
    if (!f.length) { box.innerHTML = 'Không thấy thửa ' + thua + (to != null ? ' tờ ' + to : '') + ' trong dữ liệu mẫu. <button type="button" class="btn" data-tool="khong-co-so">Mở tìm thửa trên bản đồ</button>'; return; }
    box.innerHTML = f.slice(0, 6).map((x, i) => '<button type="button" data-found="' + i + '">Thửa ' + x.p.thua + ' tờ ' + x.p.to + ' – ' + x.ten + ' · ' + Number(x.p.dt).toLocaleString('vi-VN') + ' m²</button>').join('');
    box.querySelectorAll('[data-found]').forEach(b => b.onclick = () => {
      const x = f[+b.dataset.found];
      go({ s: 'tool', tool: 'khong-co-so' });
      showParcelOnMap(x);
    });
  } catch(e) { box.textContent = 'Chưa tra được thửa.'; }
}
$('#v6Q').addEventListener('input', () => renderSearch($('#v6Q').value));
search.addEventListener('click', e => { const p = e.target.closest('[data-pop]'); if (p) go({ s: 'tool', tool: p.dataset.pop }); });

/* scroll spy */
all.addEventListener('scroll', () => {
  let cur = GROUPS[0].id;
  GROUPS.forEach(g => { const c = $('#v6g-' + g.id); if (c && c.offsetTop - 130 <= all.scrollTop) cur = g.id; });
  $$('#v6AllTabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === cur));
});

/* ---------- khởi động ---------- */
(function init(){
  document.body.classList.add('v6on');
  const shared = /sdp=/.test(location.hash);
  let st = parseHash();
  if (shared) st = { s: 'tool', tool: 'chia-se' };
  // nếu vào thẳng không hash: trang chủ
  if (st.s === 'tool' && st.tool === 'chia-se' && shared) { $('#v6MiniTitle').textContent = 'Thửa được chia sẻ'; }
  stack = [{ s: 'home' }];
  history.replaceState({ v6: 0 }, '', location.pathname + location.search + (st.s === 'home' ? '#/' : location.hash));
  if (st.s !== 'home') { stack.push(st); history.replaceState({ v6: 1 }, '', location.pathname + location.search + (shared ? location.hash : hashFor(st))); }
  setTimeout(() => { show(st, 0); if (shared) { setMini(true, 'Thửa được chia sẻ'); renderMiniTabs('kq'); } }, 50);
  // chặn màn hình cũ bật lại
  setInterval(() => {
    const top = stack[stack.length - 1];
    if (!top) return;
    if (top.s !== 'tool' && top.s !== 'bando') {
      const oh = $('#sdpHome'); if (oh && oh.classList.contains('on')) oh.classList.remove('on');
      const rb = $('#v4Role'); if (rb && rb.classList.contains('on')) rb.classList.remove('on');
    } else {
      const oh = $('#sdpHome'); if (oh && oh.classList.contains('on') && curTool && TOOLS[curTool] && TOOLS[curTool].mode !== 'khongso') oh.classList.remove('on');
    }
  }, 500);
})();
window.GNHA_V6 = { go, stack: () => stack };
})();
