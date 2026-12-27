/* Menu 1 (nút 3 gạch cam + 3 nhóm) → Menu 2 lưới 2 cột kế bên */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var IC = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    pl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',
    tin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 10 12 4l8 6v10H4z"/><path d="M9 20v-6h6v6"/></svg>',
    gis: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>'
  };
  var GROUPS = {
    pl: { title: "Tra pháp lý", items: [
      ["qh", "Quy hoạch", "🗺️"], ["nc", "Ngăn chặn", "🚫"], ["gia", "Định giá", "💰"], ["thue", "Thuế mua bán", "🧾"],
      ["nn", "Giá Nhà nước", "🏛️"], ["xd", "Xây dựng", "🏗️"], ["hoso", "Mẫu kết quả", "📄"], ["banggia", "Bảng giá", "💵"],
      ["video", "Video hướng dẫn", "▶️"], ["faq", "Câu hỏi thường gặp", "❓"]] },
    tin: { title: "Tin đăng BĐS", items: [
      ["dangtin", "Đăng tin", "➕"], ["muathue", "Mua / Thuê", "🏠"], ["yeuthich", "Yêu thích", "❤️"], ["video", "Video hướng dẫn", "▶️"], ["hoivien", "Gói Hội viên", "👑"]] },
    gis: { title: "Công cụ GIS & 3D", items: [
      ["nation", "Bản đồ 34/63 tỉnh", "🇻🇳"], ["d3", "Quay 3D 360°", "🧊"], ["ocr", "Quét Sổ đỏ", "📸"], ["kt", "VN2000 & Kinh tuyến trục", "📐"],
      ["dem", "Cao độ DEM", "⛰️"], ["zalo", "Tải Quyết định & KMZ (Zalo)", "💬"]] },
    kho: { title: "Kho dữ liệu & Hỗ trợ", items: [
      ["kho", "Kho bản đồ quy hoạch", "🗂️"], ["dvhc", "Địa giới cũ ↔ mới", "🔁"], ["pl2", "Khuyến nghị pháp lý", "🛡️"], ["help", "Hướng dẫn sử dụng", "❔"]] }
  };
  var open = null;

  function buildRail() {
    var rail = $(".rail"); if (!rail || rail.dataset.m1) return;
    if (!rail.dataset.grouped) return;
    rail.dataset.m1 = "1";
    var store = document.createElement("div"); store.id = "railStore"; store.hidden = true;
    $$("button[data-rail]", rail).forEach(function (b) { store.appendChild(b); });
    $$(".rail-grp", rail).forEach(function (g) { g.remove(); });
    rail.appendChild(store);
    var mk = function (g, label, svg, cls) { var b = document.createElement("button"); b.type = "button"; b.dataset.m1 = g; if (cls) b.className = cls; b.innerHTML = svg + "<span>" + label + "</span>"; return b; };
    rail.appendChild(mk("all", "Menu", IC.menu, "m1-burger"));
    rail.appendChild(mk("pl", "Tra pháp lý", IC.pl));
    rail.appendChild(mk("tin", "Tin đăng BĐS", IC.tin));
    rail.appendChild(mk("gis", "Công cụ GIS & 3D", IC.gis));
    var sp = document.createElement("div"); sp.className = "m1-sp"; rail.appendChild(sp);
    rail.appendChild(mk("kho", "Kho dữ liệu & Hỗ trợ", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 7h6l2 2h10v10H3z"/></svg>', "m1-kho"));
  }

  function panel() {
    var m = $("#menu2"); if (m) return m;
    m = document.createElement("aside"); m.id = "menu2"; m.className = "menu2"; m.setAttribute("aria-hidden", "true");
    ($(".stage") || document.body).appendChild(m);
    return m;
  }
  function grid(g) {
    return '<div class="m2-grid">' + GROUPS[g].items.map(function (it) {
      return '<button type="button" class="m2-it" data-m2="' + it[0] + '"><i>' + it[2] + '</i><span>' + it[1] + '</span></button>';
    }).join("") + "</div>";
  }
  function render(g) {
    var m = panel();
    var body;
    if (g === "all") {
      body = ["pl", "tin", "gis", "kho"].map(function (k) { return '<h4 class="m2-sec">' + GROUPS[k].title + "</h4>" + grid(k); }).join("");
    } else body = grid(g);
    var title = g === "all" ? "Toàn bộ dịch vụ & tiện ích Gnhà" : GROUPS[g].title;
    m.innerHTML = '<div class="m2-head"><div><small>Menu Gnhà</small><b>' + title + '</b></div><button type="button" class="m2-x" data-m2x="1" aria-label="Đóng menu" title="Đóng menu">×</button></div>' +
      '<div class="m2-body">' + body + "</div>" +
      '<div class="m2-foot"><a href="tel:1900588857"><small>Hotline</small><b>1900 58 88 57</b></a><button type="button" data-m2="hotro">💬 Hỗ trợ trực tuyến</button></div>';
    m.classList.add("on"); m.setAttribute("aria-hidden", "false");
    open = g;
    $$(".rail [data-m1]").forEach(function (b) { b.classList.toggle("on", b.dataset.m1 === g); });
    place();
  }
  function close() {
    var m = $("#menu2"); if (m) { m.classList.remove("on"); m.setAttribute("aria-hidden", "true"); }
    open = null;
    $$(".rail [data-m1]").forEach(function (b) { b.classList.remove("on"); });
    place();
  }
  function place() {
    var m = $("#menu2"), rail = $(".rail"), stage = $(".stage"), c = $("#collapse"), p = $("#panel");
    if (!rail || !stage) return;
    var sr = stage.getBoundingClientRect(), rr = rail.getBoundingClientRect();
    if (m) { m.style.left = (rr.right - sr.left) + "px"; }
    if (c && p && window.innerWidth > 900) {
      var base = rr.right;
      if (m && m.classList.contains("on")) base = m.getBoundingClientRect().right;
      if (!p.classList.contains("closed")) base = Math.max(base, p.getBoundingClientRect().right);
      c.style.left = (base - sr.left + 10) + "px";
    }
  }
  function toMap() {
    var vt = $("#viewTin"), vh = $("#viewHs"), ve = $("#viewEco");
    if ((vt && vt.classList.contains("on")) || (vh && vh.classList.contains("on")) || (ve && ve.classList.contains("on"))) {
      var bd = $('.flowbar [data-flow="bando"]'); if (bd) bd.click();
    }
  }
  function railClick(k) {
    var b = $('#railStore [data-rail="' + k + '"]') || $('.rail [data-rail="' + k + '"]');
    if (b) b.click();
    var p = $("#panel"); if (p) p.classList.remove("closed");
  }
  function tin(id) {
    var tab = $('.flowbar [data-flow="tin"]'); if (tab) tab.click();
    if (id) setTimeout(function () { var q = $('.lx-switch [data-pick="' + id + '"]'); if (q) q.click(); }, 400);
  }
  function toast(t) { if (window.GNHA && GNHA.toast) GNHA.toast(t); }
  function act(k) {
    close();
    if (["qh", "gia", "thue", "nn", "xd", "nc", "ocr", "dem", "kt", "kho", "dvhc", "help", "d3"].indexOf(k) >= 0) { railClick(k); return; }
    if (k === "pl2") { railClick("pl"); return; }
    if (k === "faq") { railClick("help"); return; }
    if (k === "hoso") { toMap(); railClick("qh"); setTimeout(function () { var h = $("[data-hoso]"); if (h) h.click(); else { var r = $("[data-report2]"); if (r) r.click(); } }, 1200); return; }
    if (k === "banggia") { railClick("nn"); return; }
    if (k === "video") { toMap(); railClick("qh"); setTimeout(function () { var v = $("[data-guide]"); if (v) v.click(); }, 900); return; }
    if (k === "dangtin") { toMap(); var d = $("[data-dangban]"); if (d) d.click(); else tin(); return; }
    if (k === "muathue") { tin(); return; }
    if (k === "yeuthich") { tin(); toast("Yêu thích: đăng nhập Gnhà để lưu tin và thửa đã xem."); return; }
    if (k === "hoivien") { var e = $('.flowbar [data-flow="eco"], .flowbar [data-flow="hs"]'); if (e) e.click(); return; }
    if (k === "nation") { toMap(); var n = $('[data-lv="1"]'); if (n) n.click(); return; }
    if (k === "zalo") { toMap(); railClick("qh"); setTimeout(function () { var z = $('[data-zalo]'); if (z) z.click(); else toast("Tải Quyết định & KMZ qua Zalo Gnhà."); }, 1000); return; }
    if (k === "hotro") { toast("Hỗ trợ trực tuyến Gnhà · Hotline 1900 58 88 57"); return; }
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest(".rail [data-m1]");
    if (b) { e.preventDefault(); e.stopImmediatePropagation(); var g = b.dataset.m1; if (open === g) close(); else render(g); return; }
    if (e.target.closest("[data-m2x]")) { e.preventDefault(); e.stopImmediatePropagation(); close(); return; }
    var it = e.target.closest("[data-m2]");
    if (it) { e.preventDefault(); e.stopImmediatePropagation(); act(it.dataset.m2); return; }
    if (open && !e.target.closest("#menu2") && !e.target.closest("#collapse")) close();
  }, true);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && open) close(); });

  function boot() { buildRail(); setInterval(function () { buildRail(); place(); }, 500); window.addEventListener("resize", place); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 500); }); else setTimeout(boot, 500);
})();
