(function(){
'use strict';
const G = window.GNHA_PRO; if (!G) return;
function ref(){ try { return G.refCoords && G.refCoords() && G.S.pts.filter(p => isFinite(p.x) && isFinite(p.y)).length >= 3; } catch(e){ return false; } }
function note(id){ let n = document.getElementById(id); if (!n) { n = document.createElement('div'); n.id = id; n.className = 'v8ref'; n.textContent = '⚠ ' + G.REF_NOTE; } return n; }
function sync(){
  const on = ref();
  const tbl = document.querySelector('#tbl'); const wrap = tbl && tbl.closest('.tblwrap');
  if (wrap) { let n = document.getElementById('v8RefTbl'); if (on) { n = note('v8RefTbl'); if (n.previousSibling !== wrap && wrap.parentNode) wrap.parentNode.insertBefore(n, wrap); } else if (n) n.remove(); }
  document.querySelectorAll('#v4Result .v4sec').forEach(sec => {
    const b = sec.querySelector('b.hd'); if (!b || !/Bảng tọa độ/.test(b.textContent)) return;
    let n = sec.querySelector('.v8ref');
    if (on && !n) { n = document.createElement('div'); n.className = 'v8ref'; n.textContent = '⚠ ' + G.REF_NOTE; b.after(n); }
    else if (!on && n) n.remove();
  });
}
const css = document.createElement('style');
css.textContent = '.v8ref{margin:8px 0;padding:8px 10px;border:2px solid #b26a00;background:#fff6e0;color:#7a3e00;font-weight:700;font-size:14px;border-radius:8px;line-height:1.35}';
document.head.appendChild(css);
setInterval(sync, 700);
})();
