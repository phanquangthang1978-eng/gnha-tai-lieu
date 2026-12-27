/* v6 — Tin đăng 1046/17 4 tầng · 3D 360 bung/thu nhỏ · Bộ giá trị miễn phí 4 bước (5 nhóm + thanh tra) · Xem trực tiếp / Tải về */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ZALO = "https://zalo.me/g/unnppt225";
  var PDF = "./data/bo-gia-tri-1046-17.pdf";
  var AREA = "1046/17 Trường Sa · P. Nhiêu Lộc";
  function toast(t) { if (window.GNHA && GNHA.toast) GNHA.toast(t); }
  function tinOn() { var v = $("#viewTin"); return !!(v && v.classList.contains("on")); }

  /* ================= Bộ giá trị miễn phí ================= */
  var GROUPS = {
    mg: { ten: "Môi giới BĐS", lead: "Môi giới dùng miễn phí bản đồ quy hoạch, đổi địa chỉ và bảng giá đất khi soạn tin, dẫn khách xem nhà.", docs: ["bd", "dc", "bg", "qd"] },
    nh: { ten: "Ngân hàng", lead: "Cán bộ tín dụng lấy quyết định đồ án, bảng giá đất và bản đồ quy hoạch trước khi lập hồ sơ vay.", docs: ["qd", "bg", "bd", "qh"] },
    td: { ten: "Thẩm định giá", lead: "Công ty thẩm định lấy bản đồ, quyết định đồ án và bảng giá đất để đối chiếu chứng thư.", docs: ["bd", "qd", "bg", "qh"] },
    ks: { ten: "Kỹ sư đo vẽ", lead: "Kỹ sư đo vẽ lấy file KMZ/GIS, tọa độ VN2000 và quyết định đồ án để định vị, áp ranh.", docs: ["kmz", "vn", "qd", "dem"] },
    cb: { ten: "Cán bộ NN & NĐT", lead: "Cán bộ nhà nước và nhà đầu tư đối chiếu địa chỉ sáp nhập, bản đồ quy hoạch và bảng giá đất.", docs: ["dc", "bd", "bg", "qh"] }
  };
  var DOCS = {
    bd: { ten: "Bản đồ 63 ↔ 34 tỉnh", mo: "Bản đồ tỉnh trước & sau sáp nhập, rê chuột xem tên cũ ↔ mới." },
    dc: { ten: "Đổi địa chỉ sáp nhập 34 ↔ 63", mo: "P.12, Q.3 (cũ) ↔ P. Nhiêu Lộc, TP.HCM (mới)." },
    bg: { ten: "Bảng giá đất 4 vị trí", mo: "P. Nhiêu Lộc · Đường Lê Văn Sỹ – Trường Sa." },
    qd: { ten: "Quyết định đồ án quy hoạch", mo: "Quyết định phê duyệt đồ án của phường/xã." },
    kmz: { ten: "File KMZ / GIS kỹ thuật", mo: "Ranh thửa 69, Tờ 11 dạng KMZ/GIS." },
    vn: { ten: "Tọa độ VN2000 & Quy hoạch thửa", mo: "Góc ranh VN2000 · bay tới thửa 69 trên bản đồ." },
    qh: { ten: "Quy hoạch thửa 69", mo: "Không QH 43,84 m² (89,5%) · lộ giới 5,14 m² (10,5%)." },
    dem: { ten: "Cao độ DEM & độ dốc", mo: "Cao độ tại tâm 4,90 m · độ dốc 5,6°." }
  };
  var F = { open: false, big: false, step: 1, group: null, area: false, q: "", pick: {}, phone: "", dl: null };

  function railBtn() {
    var rail = $(".rail"); if (!rail || rail.querySelector("[data-v6free]")) return;
    var b = document.createElement("button"); b.type = "button"; b.dataset.v6free = "1";
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 11h16v9H4z"/><path d="M3 7h18v4H3zM12 7v13"/><path d="M12 7c-2-4-6-3-5-1s4 1 5 1zm0 0c2-4 6-3 5-1s-4 1-5 1z"/></svg><span>Miễn phí</span>';
    var mw = $("#mapwrap");
    if (mw && !$("#v6freeMob")) {
      var mb = document.createElement("button"); mb.type = "button"; mb.id = "v6freeMob"; mb.dataset.v6free = "1"; mb.textContent = "🎁 Miễn phí";
      mw.appendChild(mb);
    }
    var kho = rail.querySelector('[data-m1="kho"]');
    if (kho) rail.insertBefore(b, kho); else rail.appendChild(b);
  }
  function stepsHtml() {
    var names = ["Chọn nhóm + khu vực", "Chọn tài liệu", "Xác nhận", "Nhận qua Zalo"];
    return '<div class="v6-steps">' + names.map(function (n, i) {
      var k = i + 1;
      return (i ? "<em></em>" : "") + '<span class="' + (k === F.step ? "on" : k < F.step ? "done" : "") + '" title="' + n + '"><i>' + (k < F.step ? "✓" : k) + "</i>" + (F.big || window.innerWidth > 900 ? "" : "") + "</span>";
    }).join("") + "</div>";
  }
  function sugHtml() {
    if (!F.q || F.area) return "";
    var n = F.q.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
    var keys = ["1046", "truong sa", "le van sy", "453", "69", "11", "nhieu loc", "quan 3", "q3", "hcm"];
    var hit = keys.some(function (k) { return n.indexOf(k) >= 0 || k.indexOf(n.trim()) >= 0; });
    return '<div class="v6-sug">' + (hit
      ? '<button type="button" data-v6area="1"><b>1046/17 Trường Sa · P. Nhiêu Lộc / Q.3</b><span>Thửa 69, Tờ 11 · cũ: 453KA/42 Lê Văn Sỹ, P.12, Q.3</span></button>'
      : '<button type="button" data-v6area="1"><b>Bản mẫu: 1046/17 Trường Sa · P. Nhiêu Lộc</b><span>Bấm để chọn khu vực mẫu</span></button>') + "</div>";
  }
  function freeHtml() {
    var h = stepsHtml();
    if (F.step === 1) {
      h += '<label class="v6-lab">1 · Tìm khu vực</label><div class="v6-in"><input id="v6q" autocomplete="off" placeholder="Địa chỉ / Phường-xã / Số tờ – Số thửa" value="' + F.q.replace(/"/g, "&quot;") + '"><button type="button" data-v6area="1">Tra</button></div>' + sugHtml();
      if (F.area) h += '<div class="v6-area">✓ ' + AREA + ' · Thửa 69, Tờ 11<button type="button" data-v6areax="1">Đổi</button></div>';
      h += '<label class="v6-lab">2 · Anh/chị là</label><div class="v6-groups">' + Object.keys(GROUPS).map(function (k) {
        return '<button type="button" data-v6grp="' + k + '" class="' + (F.group === k ? "on" : "") + '">' + GROUPS[k].ten + "</button>";
      }).join("") + "</div>";
      if (F.group) h += '<p class="v6-lead">' + GROUPS[F.group].lead + "</p>";
      h += '<button type="button" class="v6-primary" data-v6next="2"' + (F.group && F.area ? "" : " disabled") + ">Xem tài liệu phù hợp ›</button>";
      if (!(F.group && F.area)) h += '<p class="v6-lead">Chọn khu vực và 1 nhóm để xem đúng tài liệu miễn phí.</p>';
    } else if (F.step === 2) {
      var G = GROUPS[F.group] || GROUPS.mg;
      h += '<div class="v6-ctx"><span>👤 ' + G.ten + '</span><span>📍 ' + AREA + "</span></div>";
      h += '<p class="v6-lead">Tài liệu phù hợp cho <b>' + G.ten + "</b> tại khu vực vừa tìm. Bấm <b>Xem trực tiếp</b> để xem ngay, hoặc tích chọn rồi <b>Tải về</b>.</p>";
      h += G.docs.map(function (d) {
        var D = DOCS[d];
        return '<div class="v6-doc"><div class="top"><input type="checkbox" data-v6pick="' + d + '" ' + (F.pick[d] !== false ? "checked" : "") + '><div><b>' + D.ten + "</b><small>" + D.mo + "</small></div></div>" +
          '<div class="acts"><button type="button" class="v6-see" data-v6see="' + d + '">👁 Xem trực tiếp</button><button type="button" class="v6-dl" data-v6dl="' + d + '">⬇ Tải về</button></div></div>';
      }).join("");
      h += '<button type="button" class="v6-primary" data-v6next="3">Tra &amp; Nhận miễn phí</button><button type="button" class="v6-ghost" data-v6next="1">‹ Đổi nhóm / khu vực</button>';
    } else if (F.step === 3) {
      var list = chosen();
      h += '<div class="v6-ctx"><span>👤 ' + (GROUPS[F.group] || GROUPS.mg).ten + '</span><span>📍 ' + AREA + "</span></div>";
      h += '<div class="v6-sum"><b>Tài liệu sẽ nhận:</b><ul>' + list.map(function (d) { return "<li>" + DOCS[d].ten + "</li>"; }).join("") + "</ul></div>";
      h += '<label class="v6-lab">Xác nhận Đăng nhập / Số điện thoại để mở link tải</label><input class="v6-field" id="v6phone" inputmode="tel" placeholder="Nhập số điện thoại · 09xx xxx xxx" value="' + F.phone + '">';
      h += '<button type="button" class="v6-primary" data-v6confirm="1">Xác nhận bằng số điện thoại</button>';
      h += '<button type="button" class="v6-ghost o" data-v6login="1" style="display:block;width:100%;margin-top:8px;padding:10px">hoặc Đăng nhập tài khoản Gnhà</button>';
      h += '<button type="button" class="v6-ghost" data-v6next="2">‹ Quay lại chọn tài liệu</button>';
    } else {
      var L = chosen();
      h += '<div class="v6-ok">✓ Đã đưa bản đồ tới ' + AREA + " · Thửa 69, Tờ 11</div>";
      h += '<div class="v6-sum"><b>Nhóm:</b> ' + (GROUPS[F.group] || GROUPS.mg).ten + "<br><b>Khu vực:</b> " + AREA + ' (cũ: 453KA/42 Lê Văn Sỹ, P.12, Q.3)<br><b>Mã khu vực:</b> GNHA-HCM-NL-T11-69<br><b>File đã chọn:</b><ul>' + L.map(function (d) { return "<li>" + DOCS[d].ten + "</li>"; }).join("") + "</ul></div>";
      h += '<div class="v6-links"><b>Link tải đúng bộ giá trị đã chọn</b>' + L.map(function (d) {
        return '<div class="v6-link"><span>' + DOCS[d].ten + '<small>Mã ' + "GNHA-HCM-NL-T11-69" + ' · ' + AREA + '</small></span><a href="' + ZALO + '" target="_blank" rel="noopener">💬 Tải qua Nhóm Zalo</a><button type="button" data-v6see="' + d + '">👁 Xem lại</button></div>';
      }).join("") + "</div>";
      h += '<a class="v6-primary zalo" href="' + ZALO + '" target="_blank" rel="noopener">💬 Vào Nhóm Zalo Gnhà nhận file gốc</a>';
      h += '<div class="v6-dlrow"><a class="pdf" href="' + PDF + '" download="bo-gia-tri-1046-17-Truong-Sa.pdf">📄 Tải bản tổng hợp PDF · ' + AREA + '</a></div>';
      h += '<button type="button" class="v6-ghost" data-v6next="1">‹ Nhận thêm tài liệu khác</button>';
    }
    return h;
  }
  function chosen() {
    var G = GROUPS[F.group] || GROUPS.mg;
    if (F.dl) return [F.dl];
    var l = G.docs.filter(function (d) { return F.pick[d] !== false; });
    return l.length ? l : G.docs.slice(0, 1);
  }
  function renderFree() {
    var p = $("#v6free");
    if (!p) {
      p = document.createElement("aside"); p.id = "v6free"; p.setAttribute("aria-label", "Bộ giá trị miễn phí");
      ($(".stage") || document.body).appendChild(p);
    }
    p.classList.toggle("on", F.open && !tinOn());
    p.classList.toggle("big", F.big);
    var rb = $(".rail [data-v6free]"); if (rb) rb.classList.toggle("on", F.open);
    if (!F.open) return;
    var html = freeHtml();
    if (p.dataset.h === html && p.dataset.big === String(F.big)) return;
    var body = $(".v6-fb", p); var st = body ? body.scrollTop : 0;
    var act = document.activeElement; var keepFocus = act && act.id === "v6q"; var caret = keepFocus ? act.selectionStart : 0;
    p.dataset.h = html; p.dataset.big = String(F.big);
    p.innerHTML = '<div class="v6-fh"><div class="t"><b>🎁 Bộ giá trị miễn phí</b><small>Bước ' + F.step + '/4 · ' + ["Chọn nhóm + tìm khu vực", "Chọn tài liệu của nhóm", "Xác nhận nhận", "Nhận qua Nhóm Zalo"][F.step - 1] + "</small></div>" +
      '<button type="button" class="v6-ico" data-v6fbig="1" title="' + (F.big ? "Thu nhỏ" : "Bung to") + '">' + (F.big ? "⤡ Thu nhỏ" : "⤢ Bung to") + "</button>" +
      '<button type="button" class="v6-ico x" data-v6fclose="1" aria-label="Đóng" title="Đóng">×</button></div>' +
      '<div class="v6-fb">' + html + "</div>";
    var nb = $(".v6-fb", p); if (nb) nb.scrollTop = st;
    if (keepFocus) { var q = $("#v6q"); if (q) { q.focus(); try { q.setSelectionRange(caret, caret); } catch (e) {} } }
  }
  function openFree() {
    if (tinOn()) { goMap(); }
    F.open = true;
    var m2 = $("#menu2"); if (m2 && m2.classList.contains("on")) { var x = m2.querySelector("[data-m2x]"); if (x) x.click(); }
    var pn = $("#panel"); if (pn) pn.classList.remove("closed");
    renderFree();
  }
  function closeFree() { F.open = false; F.big = false; renderFree(); }
  function goMap() {
    var bd = $('.flowbar [data-flow="bando"]'); if (bd) bd.click();
    var v = $("#viewTin"); if (v) v.classList.remove("on");
    if (/^#tin/.test(location.hash) || /^#he-sinh-thai/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search);
  }
  function flyParcel() {
    var ov = $("#lvsMapOv"); if (ov) ov.style.display = "block";
  }

  /* ---------- Xem trực tiếp ---------- */
  function viewer() {
    var o = $("#v6ov");
    if (!o) {
      o = document.createElement("div"); o.id = "v6ov"; o.className = "v6-ov";
      o.innerHTML = '<div class="box"><div class="hd"><b></b><button type="button" data-v6ovbig="1">⤢ Bung to</button><button type="button" class="shr" data-v6ovclose="1">× Đóng</button></div><div class="bd"></div></div>';
      document.body.appendChild(o);
      o.addEventListener("click", function (e) { if (e.target === o) closeViewer(); });
    }
    return o;
  }
  var ovBig = false;
  function openViewer(title, html, dock) {
    var o = viewer(); ovBig = false; o.classList.remove("full"); o.classList.toggle("dock", !!dock);
    o.querySelector(".hd b").textContent = title;
    o.querySelector("[data-v6ovbig]").textContent = "⤢ Bung to";
    o.querySelector(".bd").innerHTML = html;
    o.classList.add("on");
  }
  function closeViewer() { var o = $("#v6ov"); if (o) o.classList.remove("on"); }
  function dlFoot(d) {
    return '<div class="v6-ovfoot"><button type="button" class="v6-dl" data-v6dl="' + d + '">⬇ Tải về mục này</button><span>Xem xong, bấm Tải về để nhận link đúng bộ giá trị qua Nhóm Zalo.</span></div>';
  }
  function seeDoc(d) {
    if (d === "bd") {
      closeFree_keepState();
      document.body.classList.add("v6-nation");
      var ov = $("#lvsMapOv"); if (ov) ov.style.display = "none";
      var n = $('.zl [data-lv="1"]') || $('[data-lv="1"]'); if (n) n.click();
      toast("Bản đồ 63 ↔ 34 tỉnh: rê chuột vào tỉnh để xem tên trước & sau sáp nhập");
      showMiniBack();
      return;
    }
    if (d === "bg") {
      openViewer("Bảng giá đất 4 vị trí · P. Nhiêu Lộc / Lê Văn Sỹ – Trường Sa",
        '<p style="font-size:13px;color:#475569;margin:0 0 8px">Đất ở · Nghị quyết 87/2025/NQ-HĐND TP.HCM · đơn vị: triệu đồng/m²</p>' +
        '<table><thead><tr><th>Đường · đoạn</th><th>Vị trí 1</th><th>Vị trí 2</th><th>Vị trí 3</th><th>Vị trí 4</th></tr></thead><tbody>' +
        "<tr><td>Lê Văn Sỹ<br><small>Cầu Lê Văn Sỹ – Trần Quang Diệu</small></td><td>247,10</td><td>123,55</td><td>98,84</td><td>79,07</td></tr>" +
        "<tr><td>Lê Văn Sỹ<br><small>Trần Quang Diệu – ranh P. Phú Nhuận</small></td><td>210,60</td><td>105,30</td><td>84,24</td><td>67,39</td></tr>" +
        "<tr><td>Trường Sa<br><small>Trọn đường</small></td><td>164,90</td><td>82,45</td><td>65,96</td><td>52,77</td></tr>" +
        "</tbody></table>" +
        '<p style="font-size:12.5px;color:#475569">Vị trí 1 là mặt tiền đường. Vị trí 2–4 là hẻm, tính theo Điều 6 Quy định kèm Nghị quyết 87/2025. Thửa 69 nằm trong hẻm 1046/17 Trường Sa.</p>' + dlFoot("bg"));
      return;
    }
    if (d === "qd") {
      openViewer("Quyết định đồ án quy hoạch · P. Nhiêu Lộc", '<div class="v6-prev"><div class="v6-prevhd">XEM TRƯỚC · BẢN MẪU</div><h4>Quyết định phê duyệt đồ án quy hoạch</h4><p>Khu vực: <b>P. Nhiêu Lộc, TP.HCM</b> (cũ: P.12, Q.3)</p><p>Thửa áp dụng: <b>Thửa 69, Tờ 11 · 1046/17 Trường Sa</b></p><table><tbody><tr><th>Không quy hoạch</th><td>43,84 m² (89,5%)</td></tr><tr><th>Bị quy hoạch lộ giới</th><td>5,14 m² (10,5%)</td></tr><tr><th>Lộ giới hẻm</th><td>5 m</td></tr></tbody></table><p class="note">Đây là bản xem trước nội dung. File Quyết định gốc nhận qua Nhóm Zalo Gnhà sau khi xác nhận.</p></div>' + dlFoot("qd"));
      return;
    }
    if (d === "kmz") {
      openViewer("File KMZ / GIS kỹ thuật · Thửa 69, Tờ 11", '<div class="v6-prev"><div class="v6-prevhd">XEM TRƯỚC FILE KMZ / GIS</div><h4>Ranh thửa 69, Tờ 11</h4><p>1046/17 Trường Sa · P. Nhiêu Lộc</p><table><tbody><tr><th>Hệ tọa độ</th><td>VN2000 · KTT 105°45′</td></tr><tr><th>Tọa độ góc ranh</th><td>X 1.193.254,92 · Y 601.081,03</td></tr><tr><th>Diện tích</th><td>48,99 m² đo số hóa · 48,1 m² sổ</td></tr></tbody></table></div><img src="./data/qh_levansy_clean.jpg" alt="Ranh thửa trên bản đồ quy hoạch">' + dlFoot("kmz"));
      return;
    }
    if (d === "dc") {
      openViewer("Đổi địa chỉ sáp nhập 34 ↔ 63", '<table><tbody><tr><th>Địa chỉ 3 cấp cũ</th><td>453KA/42 Lê Văn Sỹ, Phường 12, Quận 3, TP. Hồ Chí Minh</td></tr><tr><th>Địa chỉ 2 cấp mới</th><td>1046/17 Trường Sa, phường Nhiêu Lộc, TP. Hồ Chí Minh</td></tr><tr><th>Số tờ / số thửa</th><td>Thửa 69, Tờ 11</td></tr></tbody></table>' + dlFoot("dc"));
      return;
    }
    // qh, vn, dem → bay tới thửa
    flyParcel();
    if (d === "dem") openViewer("Cao độ DEM · Thửa 69, Tờ 11", '<table><tbody><tr><th>Cao độ DEM tại tâm</th><td>4,90 m</td></tr><tr><th>Độ dốc tại tâm</th><td>5,6°</td></tr><tr><th>Vị trí</th><td>Hẻm · hướng Tây Bắc</td></tr></tbody></table><img src="./data/sat_levansy.jpg" alt="Ảnh vệ tinh thửa 69" style="margin-top:8px">' + dlFoot("dem"), true);
    else openViewer("Quy hoạch & tọa độ VN2000 · Thửa 69, Tờ 11", '<table><tbody><tr><th>Không quy hoạch</th><td>43,84 m² (89,5%)</td></tr><tr><th>Bị quy hoạch lộ giới</th><td>5,14 m² (10,5%)</td></tr><tr><th>Lộ giới hẻm</th><td>5 m · hẻm hiện hữu 2,6 m</td></tr><tr><th>VN2000 · KTT 105°45′</th><td>X 1.193.254,92 · Y 601.081,03</td></tr><tr><th>WGS84</th><td>10.788840, 106.676097</td></tr></tbody></table><img src="./data/qh_levansy_clean.jpg" alt="Bản đồ quy hoạch thửa 69" style="margin-top:8px">' + dlFoot(d), true);
  }
  function closeFree_keepState() { F.open = false; F.big = false; renderFree(); }
  function showMiniBack() {
    var b = $("#v6backfree");
    if (!b) { b = document.createElement("button"); b.id = "v6backfree"; b.type = "button"; b.textContent = "🎁 Mở lại Bộ giá trị miễn phí"; b.style.cssText = "position:absolute;right:64px;top:58px;z-index:820;border:0;border-radius:999px;background:#FF6A1A;color:#fff;font-weight:800;padding:9px 14px;cursor:pointer;box-shadow:0 6px 16px rgba(0,0,0,.2)"; $("#mapwrap").appendChild(b); }
    b.style.display = "";
  }


  /* ---------- thẻ ảnh thật gắn trên mô hình 3D 360° ---------- */
  var HOTS = [0, 1];
  function hotsHtml(where) {
    var pos = where === "big" ? [["20%", "60%"], ["58%", "38%"]] : [["6%", "64%"], ["50%", "34%"]];
    return '<div class="v6-hots">' + HOTS.map(function (i, k) {
      return '<button type="button" class="v6-hot" data-v6hot="' + i + '" style="left:' + pos[k][0] + ';top:' + pos[k][1] + '"><i></i><span class="card"><img src="' + PHOTOS[i][0] + '" alt=""><b>' + PHOTOS[i][1] + '</b><small>Ảnh thật · bấm để vào trong nhà</small></span></button>';
    }).join("") + '<button type="button" class="v6-tour" data-v6tour="1">▶ Trình chiếu 360° · từ trên cao vào trong nhà</button></div>';
  }
  function insideHtml() {
    return '<div class="v6-inside"><img alt="Ảnh thật bên trong nhà 1046/17 Trường Sa"><div class="lbl"></div>' +
      '<div class="nav"><button type="button" data-v6in="-1">‹</button>' + PHOTOS.map(function (p, i) { return '<button type="button" class="th" data-v6in="' + i + '"><img src="' + p[0] + '" alt="' + p[1] + '"><span>' + p[1] + '</span></button>'; }).join("") + '<button type="button" data-v6in="1">›</button></div>' +
      '<button type="button" class="up" data-v6up="1">⌃ Quay lại toàn cảnh trên cao</button></div>';
  }
  var tour = { timer: null, idx: 0, on: false };
  function showInside(i) {
    var m = $("#v6big3d"); if (!m) return;
    tour.idx = (i + PHOTOS.length) % PHOTOS.length;
    var box = $(".v6-inside", m);
    box.querySelector("img").src = PHOTOS[tour.idx][0];
    box.querySelector(".lbl").textContent = PHOTOS[tour.idx][1] + " · Ảnh thật căn 1046/17 Trường Sa · kéo để nhìn quanh";
    $$(".nav .th", box).forEach(function (b, k) { b.classList.toggle("on", k === tour.idx); });
    m.classList.add("inside");
  }
  function hideInside() { var m = $("#v6big3d"); if (m) m.classList.remove("inside"); }
  function stopTour() { tour.on = false; clearTimeout(tour.timer); var b = $("#v6big3d .v6-tour"); if (b) b.textContent = "▶ Trình chiếu 360° · từ trên cao vào trong nhà"; }
  function tourStep() {
    if (!tour.on) return;
    var m = $("#v6big3d"); if (!m || !big.on) { stopTour(); return; }
    if (!m.classList.contains("inside")) { showInside(0); tour.timer = setTimeout(tourStep, 3800); return; }
    if (tour.idx < PHOTOS.length - 1) { showInside(tour.idx + 1); tour.timer = setTimeout(tourStep, 3800); return; }
    hideInside(); tour.timer = setTimeout(tourStep, 4200);
  }
  function startTour() {
    if (tour.on) { stopTour(); return; }
    tour.on = true; hideInside();
    var b = $("#v6big3d .v6-tour"); if (b) b.textContent = "⏸ Dừng trình chiếu";
    tour.timer = setTimeout(tourStep, 3600);
  }

  /* ================= 3D 360 lớn ================= */
  var big = { on: false, yaw: -0.65, pitch: 0.92, t: null, drag: null };
  function big3d() {
    var m = $("#v6big3d");
    if (!m) {
      m = document.createElement("div"); m.id = "v6big3d"; m.className = "v6-3d";
      m.innerHTML = '<canvas id="v6bigCv"></canvas>' + hotsHtml("big") + insideHtml() + '<div class="hint">Kéo để xoay 360° · ESC hoặc bấm nền để thu nhỏ</div><div class="ctl"><button type="button" class="shr" data-v6shrink3d="1">⤡ Thu nhỏ lại</button><button type="button" class="xx" data-v6shrink3d="1" aria-label="Đóng">×</button></div><div class="cap">Gnhà 3D · 360° từ trên xuống + Ảnh thật căn 1046/17 · Thửa 69, Tờ 11 · Mẫu Hội viên Môi giới</div>';
      document.body.appendChild(m);
      var cv = $("#v6bigCv");
      cv.addEventListener("pointerdown", function (e) { big.drag = { x: e.clientX, yaw: big.yaw }; cv.setPointerCapture(e.pointerId); });
      cv.addEventListener("pointermove", function (e) { if (big.drag) big.yaw = big.drag.yaw + (e.clientX - big.drag.x) * 0.008; });
      cv.addEventListener("pointerup", function () { big.drag = null; });
      var ins = $(".v6-inside img", m), pan = null;
      ins.addEventListener("pointerdown", function (e) { pan = { x: e.clientX, p: big.pan || 50 }; ins.setPointerCapture(e.pointerId); });
      ins.addEventListener("pointermove", function (e) { if (!pan) return; big.pan = Math.max(0, Math.min(100, pan.p - (e.clientX - pan.x) * 0.15)); ins.style.objectPosition = big.pan + "% 50%"; });
      ins.addEventListener("pointerup", function () { pan = null; });
    }
    // đóng overlay 3D cũ của v5 nếu có
    var old = $("#v5big"); if (old) { old.classList.remove("on"); clearInterval(old._t); }
    m.classList.add("on"); big.on = true; hideInside(); stopTour();
    if (big.inside0 != null) { showInside(big.inside0); big.inside0 = null; }
    clearInterval(big.t);
    big.t = setInterval(drawBig, 60);
    drawBig();
  }
  function drawBig() {
    var m = $("#v6big3d"); if (!m || !m.classList.contains("on") || !window.G3D) return;
    var L = G3D.list().lvs; if (!L) return;
    var cv = $("#v6bigCv");
    var w = Math.round(cv.clientWidth * 1.25), h = Math.round(cv.clientHeight * 1.25);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    var V = G3D.VS, save = { yaw: V.yaw, zoom: V.zoom, pitch: V.pitch, bound: V.bound, mode3d: V.mode3d };
    V.yaw = big.yaw; V.zoom = 30; V.bound = true; V.mode3d = "sat";
    try { G3D.render(cv, L); } catch (e) {}
    V.yaw = save.yaw; V.zoom = save.zoom; V.pitch = save.pitch; V.bound = save.bound; V.mode3d = save.mode3d;
    if (!big.drag) big.yaw += 0.006;
  }
  function shrink3d() {
    stopTour(); hideInside();
    var m = $("#v6big3d"); if (m) m.classList.remove("on");
    clearInterval(big.t); big.on = false;
    var old = $("#v5big"); if (old) { old.classList.remove("on"); clearInterval(old._t); }
  }

  /* ---------- ảnh lớn ---------- */
  function openImg(src) {
    var m = $("#v6img");
    if (!m) {
      m = document.createElement("div"); m.id = "v6img"; m.className = "v6-img";
      m.innerHTML = '<img alt="Ảnh thực tế 1046/17 Trường Sa"><div class="ctl"><button type="button" data-v6imgclose="1">× Thu nhỏ lại</button></div>';
      document.body.appendChild(m);
      m.addEventListener("click", function (e) { if (e.target === m) m.classList.remove("on"); });
    }
    m.querySelector("img").src = src; m.classList.add("on");
    var lb = $("#v4lb"); if (lb) lb.classList.remove("on");
  }
  function closeImg() { var m = $("#v6img"); if (m) m.classList.remove("on"); var lb = $("#v4lb"); if (lb) lb.classList.remove("on"); }

  /* ================= Tin đăng BĐS ================= */
  var T = { media: "anh", photo: 0, unlocked: false, tab: "qh" };
  var PHOTOS = [["./data/nha_1046_phongkhach.jpg", "Phòng khách · Tầng trệt"], ["./data/nha_1046_bep.jpg", "Phòng bếp & bàn ăn"], ["./data/tin_noithat.jpg", "Cầu thang & phòng khách"], ["./data/tin_cauthang.jpg", "Cầu thang lên lầu"]];
  var SIX = [["qh", "Thông tin quy hoạch"], ["gia", "Định giá BĐS"], ["thue", "Thuế mua bán"], ["nn", "Giá Nhà nước"], ["xd", "Xây dựng"], ["nc", "Ngăn chặn"]];
  function sixPane(k) {
    if (k === "qh") return '<h4>Thông tin quy hoạch · Thửa 69, Tờ 11</h4><p><b>Đất ở không bị quy hoạch · 10,5% thuộc lộ giới hẻm 5 m.</b> Phần 43,84 m² (89,5%) an toàn · phần 5,14 m² (10,5%) nằm trong lộ giới hẻm.</p>' +
      '<table><thead><tr><th>Loại</th><th>Chiều rộng</th><th>Chiều dài</th><th>Diện tích</th></tr></thead><tbody><tr><td>Không quy hoạch <small>· an toàn, xây &amp; định giá 100%</small></td><td>3,53 m</td><td>12,41 m</td><td>43,84 m² (89,5%)</td></tr><tr><td>Bị quy hoạch <small>· lộ giới hẻm 5 m</small></td><td>3,53 m</td><td>1,46 m</td><td>5,14 m² (10,5%)</td></tr></tbody></table>' +
      '<table><tbody><tr><th>Vị trí</th><td>Hẻm</td><th>Hướng</th><td>Tây Bắc</td></tr><tr><th>Lộ giới</th><td>5 m</td><th>Hẻm hiện hữu</th><td>2,6 m (nhỏ nhất 1,69 m – lớn nhất 4,05 m)</td></tr><tr><th>Cách đầu đường</th><td>36,98 m</td><th>Số Quyết định</th><td>Theo dữ liệu quy hoạch P. Nhiêu Lộc hiện có</td></tr></tbody></table>';
    if (k === "gia") return '<h4>Định giá bất động sản</h4><div class="v6-big"><small>Tổng định giá = Giá trị đất + Giá trị xây dựng</small><br><b>8.698.318.174 đ</b> ≈ 8,70 tỷ</div>' +
      '<div class="v6-cards"><div><small>Giá trị đất</small><b>8.171.818.174 đ</b></div><div><small>Giá trị xây dựng · sàn 90,1 m²</small><b>526.500.000 đ</b></div><div><small>Đất ở an toàn · 43,84 m²</small><b>≈ 7,61 tỷ</b></div><div><small>Dính lộ giới hẻm · 5,14 m²</small><b>≈ 0,56 tỷ</b></div></div><p>🏦 Hạn mức vay ngân hàng 70%: <b>6.088.822.722 đ</b></p>';
    if (k === "thue") return '<h4>Thuế, lệ phí khi sang tên</h4><table><thead><tr><th>Khoản</th><th>Mức</th><th>Ví dụ trên giá khai 5,5 tỷ</th></tr></thead><tbody><tr><td>Thuế thu nhập cá nhân</td><td>2%</td><td>110.000.000 đ</td></tr><tr><td>Lệ phí trước bạ</td><td>0,5%</td><td>27.500.000 đ</td></tr><tr><td><b>Tổng dự kiến</b></td><td>2,5%</td><td><b>137.500.000 đ</b></td></tr></tbody></table><p>⚠️ Khai giá công chứng thấp hơn giá giao dịch thật dễ bị truy thu thuế và phạt chậm nộp.</p>';
    if (k === "nn") return '<h4>Giá theo Bảng giá đất Nhà nước · 4 vị trí</h4><div class="v6-cards"><div><small>Giá BĐS theo Bảng giá Nhà nước</small><b>2.584.888.564 đ</b></div><div><small>Đơn giá đất ở · hẻm Trường Sa</small><b>~52,8 triệu/m²</b></div></div>' +
      '<table><thead><tr><th>Vị trí</th><th>Áp dụng cho thửa</th><th>Đơn giá</th></tr></thead><tbody><tr><td>Vị trí 1</td><td>Hẻm Trường Sa – phần đất ở</td><td>~52,8 triệu/m²</td></tr><tr><td>Vị trí 2</td><td>Không áp dụng</td><td>—</td></tr><tr><td>Vị trí 3</td><td>Không áp dụng</td><td>—</td></tr><tr><td>Vị trí 4</td><td>Không áp dụng</td><td>—</td></tr></tbody></table>';
    if (k === "xd") return '<h4>Xây dựng</h4><div class="v6-cards"><div><small>Quy mô nhà lân cận được cấp phép</small><b>Trệt, 2 lầu, sân thượng</b></div><div><small>Tổng diện tích sàn ước tính</small><b>~153 – 175 m²</b></div><div><small>Mật độ xây dựng trên phần đất ở</small><b>100%</b></div><div><small>Nhà hiện hữu trên sổ</small><b>Cấp 2+3 · sàn 90,1 m²</b></div><div><small>Phần lộ giới hẻm 5 m</small><b>Không xây kiên cố</b></div><div><small>Ban công / khoảng lùi</small><b>Không ban công · không lùi</b></div></div>';
    return '<h4>Ngăn chặn · 3/3 chỉ tiêu sạch</h4><table><tbody><tr><td>Tranh chấp / khiếu kiện</td><td>✓ Không ghi nhận</td></tr><tr><td>Kê biên / ngăn chặn giao dịch</td><td>✓ Không ghi nhận</td></tr><tr><td>Phong tỏa / hạn chế chuyển nhượng</td><td>✓ Không ghi nhận</td></tr></tbody></table><p>Kiểm tra trước khi đặt cọc · Thửa 69, Tờ 11.</p>';
  }
  function mediaHtml() {
    var tabs = '<div class="v6-mtabs"><button type="button" data-v6media="anh" class="' + (T.media === "anh" ? "on" : "") + '">Ảnh thực tế (4)</button><button type="button" data-v6media="3d" class="' + (T.media === "3d" ? "on" : "") + '">3D 360° thực tế</button><button type="button" data-v6media="qh" class="' + (T.media === "qh" ? "on" : "") + '">Bản đồ Quy hoạch</button></div>';
    var st = "";
    if (T.media === "anh") {
      st = '<img class="main" data-v6photo="' + PHOTOS[T.photo][0] + '" src="' + PHOTOS[T.photo][0] + '" alt="' + PHOTOS[T.photo][1] + ' · 1046/17 Trường Sa"><span class="tag">' + PHOTOS[T.photo][1] + '</span><div class="v6-thumbs">' + PHOTOS.map(function (p, i) { return '<button type="button" data-v6thumb="' + i + '" class="' + (i === T.photo ? "on" : "") + '"><img src="' + p[0] + '" alt="' + p[1] + '"></button>'; }).join("") + "</div>";
    } else if (T.media === "3d") {
      st = '<canvas id="v6tinCv"></canvas>' + hotsHtml("tin") + '<span class="tag">3D 360° từ trên xuống + Ảnh thật căn 1046/17 · Thửa 69</span><button type="button" class="act" data-v6big3d="1">⤢ Bung to 360°</button>';
    } else {
      st = '<img class="main" style="object-fit:contain;background:#fff;cursor:default" src="./data/qh_levansy_clean.jpg" alt="Bản đồ quy hoạch thửa 69, Tờ 11"><span class="tag">Bản đồ quy hoạch Gnhà · Thửa 69, Tờ 11</span><button type="button" class="act navy" data-v6tomap="1">Mở trên Bản đồ lớn</button>';
    }
    return tabs + '<div class="v6-stage">' + st + "</div>";
  }
  function lockHtml() {
    var tabs = '<div class="v6-tabs">' + SIX.map(function (s) { return '<button type="button" data-v6six="' + s[0] + '" class="' + (T.tab === s[0] ? "on" : "") + '">' + s[1] + "</button>"; }).join("") + "</div>";
    if (!T.unlocked) {
      return tabs + '<div class="v6-locked"><div class="fake">' + sixPane(T.tab) + '</div><div class="mask"><div class="lk">🔒</div><b>Nội dung chuyên sâu đang khóa</b><span>Mở khóa để xem đủ 6 thông tin pháp lý của thửa 69</span></div></div>' +
        '<div class="v6-packs"><div class="v6-pack"><small>TỰ TRA</small><b>99.000 đ</b><span>Tự tra 1 thông tin</span></div><div class="v6-pack"><small>CHUYÊN GIA</small><b>1.000.000 đ</b><span>Chuyên gia 1-1</span></div><div class="v6-pack hot"><em>Phổ biến nhất</em><small>TRỌN GÓI</small><b>3.000.000 đ</b><span>Trọn gói 6 thông tin</span></div></div>' +
        '<button type="button" class="v6-unlock" data-v6unlock="1">🔓 Mở khóa xem đủ 6 thông tin (bản mẫu)</button>';
    }
    return tabs + '<div class="v6-open"><div class="pane">' + sixPane(T.tab) + "</div></div>" +
      '<div class="v6-tools"><button type="button" class="o" data-v6pdf="1">📄 Xuất hồ sơ PDF / In</button><a href="' + ZALO + '" target="_blank" rel="noopener">💬 Nhận file Quyết định / KMZ qua Nhóm Zalo</a><button type="button" data-v6relock="1">Khóa lại (xem mẫu)</button></div>';
  }
  function tinHtml() {
    return '<div class="v6tin" id="v6tin"><div class="inner">' +
      '<div class="v6-back"><button type="button" data-v6tomap="1">← Quay lại Bản đồ Quy hoạch</button><span>Tin đăng mẫu · Thửa 69, Tờ 11 · dữ liệu GIS thật của Gnhà</span></div>' +
      '<div class="v6-hero"><div class="v6-media" id="v6media">' + mediaHtml() + "</div>" +
      '<div class="v6-info"><div class="v6-badges"><span class="o">Nhà phố</span><span class="g">✓ Đã kiểm tra Quy hoạch</span><span>Gnhà 3D</span></div>' +
      "<h1>Nhà phố hẻm 1046/17 Trường Sa, P. Nhiêu Lộc</h1>" +
      '<p class="old">453KA/42 Lê Văn Sỹ, P.12, Q.3 · Thửa 69, Tờ 11</p>' +
      '<div class="v6-price"><b>Liên hệ</b><small>Định giá tham khảo Gnhà: xem sau khi mở khóa</small></div>' +
      '<div class="v6-stats"><div><small>Diện tích</small><b>48,99 m²</b><em>đo số hóa · 48,1 m² sổ</em></div><div><small>Quy hoạch</small><b>89,5% đất ở</b><em>không bị quy hoạch</em></div><div><small>Đường vào</small><b>Hẻm 2,6 m</b><em>hướng Tây Bắc</em></div></div>' +
      '<div class="v6-cta"><a class="call" href="tel:1900588857">📞 Gọi 1900 58 88 57</a><a class="zalo" href="' + ZALO + '" target="_blank" rel="noopener">💬 Nhắn Zalo</a><button type="button" class="book" data-v6book="1">📅 Đặt lịch xem nhà</button></div>' +
      "</div></div>" +
      '<h2 class="v6-h"><i>2</i>Giá trị Gnhà gắn sẵn cho căn này <small>Miễn phí</small></h2>' +
      '<div class="v6-vals">' +
      '<div class="v6-val"><h3>🗺️ Quy hoạch tổng quan</h3><p>Không QH <b>43,84 m²</b> (89,5%)<br>Bị QH lộ giới <b>5,14 m²</b> (10,5%)</p></div>' +
      '<div class="v6-val"><h3>🧭 Hẻm &amp; Hướng</h3><p>Hẻm hiện hữu <b>2,6 m</b> (nhỏ nhất 1,69 m – lớn nhất 4,05 m)<br>Cách mặt tiền <b>36,98 m</b> · hướng <b>Tây Bắc</b></p></div>' +
      '<div class="v6-val"><h3>📍 Địa giới &amp; Tọa độ</h3><p>2 cấp mới: <b>P. Nhiêu Lộc, TP.HCM</b><br>3 cấp cũ: <b>P.12, Q.3</b><br>Chuẩn VN2000 &amp; DEM</p></div>' +
      '<div class="v6-val"><h3>🔁 Tương tác 2 chiều</h3><div class="btns"><button type="button" class="o" data-v6tomap="1">Xem vị trí trên Bản đồ</button><button type="button" data-v6dangtin="1">Đăng tin bán thửa khác</button></div></div>' +
      "</div>" +
      '<h2 class="v6-h"><i>3</i>6 Thông tin Pháp lý Chuyên sâu Gnhà</h2>' +
      '<div class="v6-lock" id="v6lock">' + lockHtml() + "</div>" +
      '<div class="v6-foot"><button type="button" data-v6tomap="1">← Quay lại Bản đồ Quy hoạch</button><button type="button" class="o" data-v6dangtin="1">Đăng tin BĐS mới</button><a class="n" href="tel:1900588857">Tư vấn Luật sư Gnhà (1900 58 88 57)</a></div>' +
      "</div></div>";
  }
  function ensureTin() {
    var v = $("#viewTin"); if (!v) return;
    if (!v.classList.contains("on")) return;
    if (!$("#v6tin", v)) {
      v.innerHTML = tinHtml();
      v.scrollTop = 0;
    }
    if (/^#tin/.test(location.hash) && location.hash !== "#tin/lvs") history.replaceState(null, "", location.pathname + location.search + "#tin/lvs");
  }
  function refreshMedia() { var m = $("#v6media"); if (m) m.innerHTML = mediaHtml(); }
  function refreshLock() { var m = $("#v6lock"); if (m) m.innerHTML = lockHtml(); }
  var tinYaw = -0.65;
  function drawTin3d() {
    var cv = $("#v6tinCv"); if (!cv || !window.G3D || big.on) return;
    var L = G3D.list().lvs; if (!L) return;
    var w = Math.round(cv.clientWidth * 1.5), h = Math.round(cv.clientHeight * 1.5);
    if (!w || !h) return;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    var V = G3D.VS, save = { yaw: V.yaw, zoom: V.zoom, bound: V.bound, mode3d: V.mode3d };
    V.yaw = tinYaw; V.zoom = 30; V.bound = true; V.mode3d = "sat";
    try { G3D.render(cv, L); } catch (e) {}
    V.yaw = save.yaw; V.zoom = save.zoom; V.bound = save.bound; V.mode3d = save.mode3d;
    tinYaw += 0.008;
  }

  /* ---------- nút bung to cột tra cứu ---------- */
  var pBig = false;
  function panelBtns() {
    var h = $("#p2head"); if (!h) return;
    var b = h.querySelector("[data-v6pexp]");
    if (!b) {
      b = document.createElement("button"); b.type = "button"; b.className = "v6-pexp"; b.dataset.v6pexp = "1";
      var x = h.querySelector(".p2x"); if (x) h.insertBefore(b, x); else h.appendChild(b);
    }
    var txt = pBig ? "⤡ Thu nhỏ" : "⤢ Bung to";
    if (b.textContent !== txt) b.textContent = txt;
    var p = $("#panel"); if (p) p.classList.toggle("v6-pbig", pBig && !F.open);
  }

  /* ---------- dọn tên khu mẫu khác ---------- */
  var OTHER = /Khánh Bình|Đà Lạt|Lộc Ninh/;
  function sweep() {
    $$(".pin .pb, .v4-pin span, .leaflet-marker-icon").forEach(function (n) { if (OTHER.test(n.textContent)) { var m = n.closest(".leaflet-marker-icon") || n; m.style.display = "none"; } });
    $$("#viewTin *").forEach(function () {});
  }

  /* ================= Sự kiện ================= */
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t.closest) return;
    // mở tin: luôn mẫu lvs
    var flow = t.closest('[data-flow="tin"]');
    if (flow) { setTimeout(ensureTin, 50); setTimeout(ensureTin, 600); }
    var pick = t.closest("[data-pick]");
    if (pick && pick.dataset.pick !== "lvs") { e.preventDefault(); e.stopImmediatePropagation(); var q = $('.lx-switch [data-pick="lvs"]'); if (q) q.click(); else location.hash = "#tin/lvs"; setTimeout(ensureTin, 400); return; }
    if (t.closest('[data-flow="hs"]')) { e.preventDefault(); e.stopImmediatePropagation(); return; }

    // 3D lớn
    var hot = t.closest("[data-v6hot]");
    if (hot) {
      e.preventDefault(); e.stopImmediatePropagation();
      var hi = +hot.dataset.v6hot;
      if (!big.on) { big.inside0 = hi; big3d(); } else { stopTour(); showInside(hi); }
      return;
    }
    if (t.closest("[data-v6tour]")) {
      e.preventDefault(); e.stopImmediatePropagation();
      if (!big.on) { big3d(); }
      startTour(); return;
    }
    var inn = t.closest("[data-v6in]");
    if (inn) { e.preventDefault(); e.stopImmediatePropagation(); stopTour(); var v = +inn.dataset.v6in; showInside(inn.classList.contains("th") ? v : tour.idx + v); return; }
    if (t.closest("[data-v6up]")) { e.preventDefault(); e.stopImmediatePropagation(); stopTour(); hideInside(); return; }
    if (t.closest("[data-v6shrink3d]")) { e.preventDefault(); e.stopImmediatePropagation(); shrink3d(); return; }
    if (t.closest("#v6big3d") && t.id !== "v6bigCv" && !t.closest(".ctl")) { shrink3d(); return; }
    if (t.closest("[data-v6big3d]")) { e.preventDefault(); e.stopImmediatePropagation(); big3d(); return; }
    var op = t.closest("[data-open3d], [data-v5zoom3d]");
    if (op) { e.preventDefault(); e.stopImmediatePropagation(); big3d(); return; }
    if (t.closest("[data-v5shrink]")) { e.preventDefault(); e.stopImmediatePropagation(); shrink3d(); closeImg(); return; }

    // ảnh
    if (t.closest("[data-v6imgclose]")) { closeImg(); return; }
    var ph = t.closest("[data-v6photo]");
    if (ph) { openImg(ph.dataset.v6photo); return; }

    // tin
    var md = t.closest("[data-v6media]");
    if (md) { T.media = md.dataset.v6media; refreshMedia(); return; }
    var th = t.closest("[data-v6thumb]");
    if (th) { T.photo = +th.dataset.v6thumb; refreshMedia(); return; }
    if (t.closest("[data-v6tomap]")) { e.preventDefault(); goMap(); flyParcel(); return; }
    var sx = t.closest("[data-v6six]");
    if (sx) { T.tab = sx.dataset.v6six; refreshLock(); return; }
    if (t.closest("[data-v6unlock]")) { T.unlocked = true; refreshLock(); toast("Đã mở khóa 6 thông tin (bản mẫu)"); return; }
    if (t.closest("[data-v6relock]")) { T.unlocked = false; refreshLock(); return; }
    if (t.closest("[data-v6pdf]")) { window.open(PDF, "_blank", "noopener"); return; }
    if (t.closest("[data-v6book]")) { toast("Gnhà sẽ liên hệ đặt lịch xem nhà · Hotline 1900 58 88 57"); return; }
    if (t.closest("[data-v6dangtin]")) { var d = $("[data-v4dangtin]"); goMap(); setTimeout(function () { var dd = $("[data-v4dangtin]"); if (dd) dd.click(); }, 300); return; }

    // bộ giá trị
    if (t.closest("[data-v6free]") || t.closest("#freebtn") || t.closest("#v6backfree")) {
      e.preventDefault(); e.stopImmediatePropagation();
      var bb = $("#v6backfree"); if (bb) bb.style.display = "none";
      document.body.classList.remove("v6-nation"); flyParcel();
      if (F.open && t.closest("[data-v6free]")) closeFree(); else openFree();
      return;
    }
    if (t.closest("[data-v6fclose]")) { closeFree(); return; }
    if (t.closest("[data-v6fbig]")) { F.big = !F.big; renderFree(); return; }
    if (t.closest("[data-v6area]")) { F.area = true; F.q = "1046/17 Trường Sa"; renderFree(); return; }
    if (t.closest("[data-v6areax]")) { F.area = false; F.q = ""; renderFree(); var qq = $("#v6q"); if (qq) qq.focus(); return; }
    var g = t.closest("[data-v6grp]");
    if (g) { F.group = g.dataset.v6grp; F.pick = {}; F.dl = null; renderFree(); return; }
    var nx = t.closest("[data-v6next]");
    if (nx) {
      var n = +nx.dataset.v6next;
      if (n === 2 && !(F.group && F.area)) return;
      if (n === 1) F.dl = null;
      if (n === 3) F.dl = null;
      F.step = n; renderFree(); var fb = $("#v6free .v6-fb"); if (fb) fb.scrollTop = 0; return;
    }
    var see = t.closest("[data-v6see]");
    if (see) { seeDoc(see.dataset.v6see); return; }
    var dl = t.closest("[data-v6dl]");
    if (dl) { closeViewer(); F.dl = dl.dataset.v6dl; F.step = 3; F.open = true; F.big = false; renderFree(); return; }
    if (t.closest("[data-v6login]")) { F.step = 4; flyParcel(); renderFree(); return; }
    if (t.closest("[data-v6confirm]")) {
      var ip = $("#v6phone"); F.phone = ip ? ip.value : "";
      if (F.phone.replace(/\D/g, "").length < 9) { toast("Nhập số điện thoại để nhận"); if (ip) ip.focus(); return; }
      F.step = 4; flyParcel(); renderFree(); return;
    }
    if (t.closest("[data-v6ovclose]")) { closeViewer(); return; }
    if (t.closest("[data-v6ovbig]")) { var o = $("#v6ov"); ovBig = !ovBig; o.classList.toggle("full", ovBig); t.closest("[data-v6ovbig]").textContent = ovBig ? "⤡ Thu nhỏ" : "⤢ Bung to"; return; }

    // cột tra cứu bung to
    if (t.closest("[data-v6pexp]")) { pBig = !pBig; panelBtns(); return; }
    if (t.closest("#p2x")) { pBig = false; }
  }, true);

  document.addEventListener("input", function (e) {
    if (e.target.id === "v6q") { F.q = e.target.value; F.area = false; renderFree(); }
    if (e.target.id === "v6phone") F.phone = e.target.value;
  });
  document.addEventListener("change", function (e) {
    if (e.target.matches && e.target.matches("[data-v6pick]")) { F.pick[e.target.dataset.v6pick] = e.target.checked; var p = $("#v6free"); if (p) p.dataset.h = ""; }
  });
  document.addEventListener("keydown", function (e) {
    if (e.target.id === "v6q" && e.key === "Enter") { e.preventDefault(); F.area = true; F.q = "1046/17 Trường Sa"; renderFree(); }
    if (e.key === "Escape") {
      if (big.on) { shrink3d(); return; }
      var im = $("#v6img"); if (im && im.classList.contains("on")) { closeImg(); return; }
      var o = $("#v6ov"); if (o && o.classList.contains("on")) { closeViewer(); return; }
      if (F.big) { F.big = false; renderFree(); return; }
      if (pBig) { pBig = false; panelBtns(); }
    }
  });
  window.addEventListener("hashchange", function () {
    if (/^#tin/.test(location.hash)) setTimeout(ensureTin, 400);
    if (location.hash === "#he-sinh-thai") { goMap(); }
  });

  function tick() {
    try {
      railBtn(); ensureTin(); drawTin3d(); renderFree(); panelBtns(); sweep();
      if (tinOn()) { var p = $("#v6free"); if (p) p.classList.remove("on"); }
      var s3 = $('.flowbar [data-flow="hs"]'); if (s3) s3.style.display = "none";
    } catch (err) { if (window.console) console.warn("v6", err); }
  }
  function boot() {
    setInterval(tick, 350);
    if (/^#tin/.test(location.hash)) setTimeout(ensureTin, 800);
    if (location.hash === "#he-sinh-thai") goMap();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 1400); }); else setTimeout(boot, 1400);
  window.V6 = { F: F, T: T };
})();
