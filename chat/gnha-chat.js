/* Gnhà – Trợ lý tự động (chat AI). Một file, không phụ thuộc. Gỡ: xoá thẻ <script> này (hoặc trả src về Tawk). */
(function () {
  if (window.__gnhaChat) return; window.__gnhaChat = 1;
  try { if (new URLSearchParams(location.search).has('embed')) return; } catch (e) {}
  var TAWK = 'https://embed.tawk.to/6916d68c79cd30195d92b79d/1ja0kiqoj';
  var me = document.currentScript || (function () { var s = document.querySelectorAll('script[src*="gnha-chat"]'); return s[s.length - 1]; })();
  var src = (me && me.src) || '';
  var base = src.replace(/[^\/]*(\?.*)?$/, '');
  var CONTACT = 'Hotline 1900 58 88 57, Zalo 090 1627939';
  var WELCOME = '(Trợ lý tự động Gnhà) Chào anh/chị ạ! Anh/chị cần tra cứu quy hoạch, kiểm tra pháp lý nhà đất hay tìm hiểu gói Hội viên? Anh/chị cứ nhắn câu hỏi hoặc bấm một mục bên dưới. Hotline 1900 58 88 57, Zalo 090 1627939 (08:00–21:00, kể cả Chủ nhật).';
  var QUICK = ['Giá kiểm tra pháp lý', 'Tra quy hoạch thửa đất', 'Hội viên là gì', 'Cần hỗ trợ gấp'];
  function loadTawk() {
    if (window.__gnhaTawk) return; window.__gnhaTawk = 1;
    window.Tawk_API = window.Tawk_API || {}; window.Tawk_LoadStart = new Date();
    var s = document.createElement('script'); s.async = true; s.src = TAWK; s.charset = 'UTF-8'; s.setAttribute('crossorigin', '*');
    document.body.appendChild(s);
  }
  function timeoutFetch(u, o, ms) {
    return new Promise(function (res, rej) { var t = setTimeout(function () { rej(new Error('timeout')); }, ms); fetch(u, o).then(function (r) { clearTimeout(t); res(r); }, function (e) { clearTimeout(t); rej(e); }); });
  }
  function getApi() {
    if (window.GNHA_CHAT_API) return Promise.resolve(window.GNHA_CHAT_API);
    return timeoutFetch(base + 'config.json?t=' + Math.floor(Date.now() / 60000), { cache: 'no-store' }, 4000)
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (c) { return c.api; }, function () { return base.replace(/\/$/, ''); });
  }
  function start() {
    getApi().then(function (api) {
      api = String(api || '').replace(/\/$/, '');
      if (api === 'tawk' || api === 'off') throw 0; /* công tắc: config.json {"api":"tawk"} -> dùng lại Tawk */
      return timeoutFetch(api + '/health', { cache: 'no-store' }, 5000).then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (h) { if (!h.ok) throw 0; mount(api); });
    }).catch(loadTawk);
  }
  var LS = 'gnhaChat.v1';
  function load() { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } }
  function save(st) { try { localStorage.setItem(LS, JSON.stringify(st)); } catch (e) {} }
  function uid() { return 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }

  function mount(api) {
    var st = load(); if (!st.sid || (st.at && Date.now() - st.at > 7 * 864e5)) st = { sid: uid(), msgs: [] }; save(st);
    var host = document.createElement('div'); host.id = 'gnha-chat-root';
    host.style.cssText = 'all:initial;position:fixed;z-index:2147483000;left:16px;bottom:20px;';
    document.body.appendChild(host);
    var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    root.innerHTML = '<style>' +
      ':host{all:initial}*{box-sizing:border-box;font-family:-apple-system,"Segoe UI",Roboto,Arial,sans-serif}' +
      '.btn{width:60px;height:60px;border-radius:50%;background:#e8541e;color:#fff;border:0;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;position:relative}' +
      '.btn svg{width:30px;height:30px}.dot{position:absolute;top:2px;right:2px;width:14px;height:14px;background:#22c55e;border:2px solid #fff;border-radius:50%}' +
      '.tip{position:absolute;left:70px;bottom:12px;background:#fff;color:#1b2b44;padding:8px 12px;border-radius:10px;font-size:13px;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.18);cursor:pointer}' +
      '.p{position:absolute;left:0;bottom:72px;width:370px;max-width:calc(100vw - 24px);height:560px;max-height:calc(100vh - 110px);background:#fff;border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.28);display:none;flex-direction:column;overflow:hidden;color:#1b2b44}' +
      '.p.o{display:flex}.hd{background:#e8541e;color:#fff;padding:12px 14px;display:flex;align-items:center;gap:10px}.hd b{font-size:15px;display:block}.hd small{opacity:.85;font-size:12px}' +
      '.x{margin-left:auto;background:none;border:0;color:#fff;font-size:22px;cursor:pointer;line-height:1}' +
      '.ls{flex:1;overflow-y:auto;padding:12px;background:#f4f7fb;font-size:14px;line-height:1.45}' +
      '.m{max-width:86%;padding:9px 12px;border-radius:14px;margin:6px 0;white-space:pre-wrap;word-wrap:break-word}' +
      '.m.b{background:#fff;border:1px solid #e1e7f0;border-bottom-left-radius:4px}.m.u{background:#e8541e;color:#fff;margin-left:auto;border-bottom-right-radius:4px}' +
      '.m a{color:#e8541e}.m.u a{color:#fff}.q{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}' +
      '.q button{background:#fff;border:1px solid #e8541e;color:#e8541e;border-radius:16px;padding:6px 10px;font-size:13px;cursor:pointer}' +
      '.ty{color:#6b7a90;font-size:13px;padding:4px 2px}.f{display:flex;gap:6px;padding:10px;border-top:1px solid #e6ebf2;background:#fff}' +
      '.f textarea{flex:1;resize:none;border:1px solid #cfd8e5;border-radius:10px;padding:8px 10px;font-size:14px;height:42px;max-height:100px;outline:none;color:#1b2b44;background:#fff}' +
      '.f button{background:#e8541e;color:#fff;border:0;border-radius:10px;padding:0 14px;font-size:14px;cursor:pointer}' +
      '.ld{background:#fff;border:1px solid #f0c36d;border-radius:12px;padding:10px;margin:6px 0}.ld input{width:100%;margin:4px 0;padding:8px;border:1px solid #cfd8e5;border-radius:8px;font-size:14px}' +
      '.ld button{width:100%;margin-top:4px;background:#e8a100;color:#fff;border:0;border-radius:8px;padding:8px;font-size:14px;cursor:pointer}' +
      '.ft{font-size:11px;color:#7a879a;text-align:center;padding:4px 8px 8px;background:#fff}.ft a{color:#e8541e;text-decoration:none}' +
      '@media(max-width:480px){.p{position:fixed;left:8px;right:8px;bottom:84px;width:auto;height:calc(100vh - 100px)}}' +
      '</style>' +
      '<div class="p" part="panel"><div class="hd"><div><b>Gnhà – Trợ lý tự động</b><small>Trả lời ngay · Chuyên viên 08:00–21:00, kể cả CN</small></div><button class="x" aria-label="Đóng">×</button></div>' +
      '<div class="ls"></div><div class="f"><textarea placeholder="Nhập câu hỏi của anh/chị…" rows="1"></textarea><button>Gửi</button></div>' +
      '<div class="ft">Trợ lý tự động, thông tin để tham khảo · <a href="tel:1900588857">1900 58 88 57</a> · <a href="https://zalo.me/0901627939" target="_blank" rel="noopener">Zalo 090 1627939</a></div></div>' +
      '<button class="btn" aria-label="Chat với Gnhà"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg><span class="dot"></span></button>' +
      '<div class="tip">Hỏi Gnhà ngay 💬</div>';
    var P = root.querySelector('.p'), L = root.querySelector('.ls'), T = root.querySelector('textarea'), S = root.querySelector('.f button'), tip = root.querySelector('.tip');
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function fmt(s) {
      return esc(s).replace(/(https?:\/\/[^\s<]+[^\s<.,;:)])/g, '<a href="$1" target="_blank" rel="noopener">$1</a>')
        .replace(/1900 58 88 57/g, '<a href="tel:1900588857">1900 58 88 57</a>').replace(/Zalo 090 1627939/g, '<a href="https://zalo.me/0901627939" target="_blank" rel="noopener">Zalo 090 1627939</a>');
    }
    function bubble(role, text) { var d = document.createElement('div'); d.className = 'm ' + (role === 'user' ? 'u' : 'b'); d.innerHTML = fmt(text); L.appendChild(d); L.scrollTop = L.scrollHeight; }
    function quick() {
      var q = document.createElement('div'); q.className = 'q';
      QUICK.concat(['Để lại số để được gọi lại']).forEach(function (t) { var b = document.createElement('button'); b.textContent = t; b.onclick = function () { q.remove(); t.indexOf('Để lại số') === 0 ? leadForm() : send(t); }; q.appendChild(b); });
      L.appendChild(q); L.scrollTop = L.scrollHeight;
    }
    function leadForm() {
      if (root.querySelector('.ld')) return;
      var f = document.createElement('div'); f.className = 'ld';
      f.innerHTML = '<div style="font-size:13px;margin-bottom:4px">Anh/chị để lại tên và số điện thoại, Thanh Tâm sẽ gọi lại trong giờ làm việc 08:00–21:00 (kể cả Chủ nhật).</div><input placeholder="Tên anh/chị"><input placeholder="Số điện thoại" inputmode="tel"><button>Gửi thông tin</button>';
      var ins = f.querySelectorAll('input');
      f.querySelector('button').onclick = function () {
        var name = ins[0].value.trim(), phone = ins[1].value.trim();
        if (!/^(\+?84|0)[\d\s.\-]{8,12}$/.test(phone)) { ins[1].style.borderColor = '#e33'; ins[1].focus(); return; }
        var lastQ = st.msgs.filter(function (m) { return m.r === 'user'; }).map(function (m) { return m.t; }).slice(-3).join(' | ');
        fetch(api + '/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sid: st.sid, name: name, phone: phone, question: lastQ, page: location.href }) })
          .then(function (r) { return r.json(); }).then(function (d) { f.remove(); push('bot', d.reply || 'Gnhà đã nhận thông tin. ' + CONTACT); })
          .catch(function () { f.remove(); push('bot', '(Trợ lý tự động Gnhà) Chưa gửi được, anh/chị gọi ' + CONTACT + ' giúp Gnhà ạ.'); });
      };
      L.appendChild(f); L.scrollTop = L.scrollHeight; ins[0].focus();
    }
    function push(role, text) { st.msgs.push({ r: role, t: text }); st.msgs = st.msgs.slice(-60); st.at = Date.now(); save(st); bubble(role, text); }
    var busy = false;
    function send(text) {
      text = (text || T.value).trim(); if (!text || busy) return; T.value = ''; busy = true; push('user', text);
      var ty = document.createElement('div'); ty.className = 'ty'; ty.textContent = 'Trợ lý đang trả lời…'; L.appendChild(ty); L.scrollTop = L.scrollHeight;
      timeoutFetch(api + '/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sid: st.sid, text: text, page: location.href }) }, 40000)
        .then(function (r) { return r.json(); })
        .then(function (d) { ty.remove(); push('bot', d.reply); if (d.need_human && !d.lead_saved) leadForm(); })
        .catch(function () { ty.remove(); push('bot', '(Trợ lý tự động Gnhà) Mạng đang chậm, anh/chị thử lại hoặc gọi ' + CONTACT + ' ạ.'); })
        .then(function () { busy = false; });
    }
    function render() { L.innerHTML = ''; bubble('bot', WELCOME); st.msgs.forEach(function (m) { bubble(m.r, m.t); }); if (!st.msgs.length) quick(); }
    function open(o) { P.classList.toggle('o', o); tip.style.display = 'none'; st.open = o; save(st); if (o) { render(); setTimeout(function () { T.focus(); }, 50); } }
    root.querySelector('.btn').onclick = function () { open(!P.classList.contains('o')); };
    tip.onclick = function () { open(true); };
    root.querySelector('.x').onclick = function () { open(false); };
    S.onclick = function () { send(); };
    T.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
    if (st.open) open(true); setTimeout(function () { tip.style.display = 'none'; }, 12000);
    window.GnhaChat = { open: function () { open(true); }, close: function () { open(false); } };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
