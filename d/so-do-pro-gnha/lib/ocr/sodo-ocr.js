
/* Gnhà Sổ đỏ Pro — đọc sổ scan trong trình duyệt, không cần khóa API */
(function () {
  'use strict';

  function grayFromCanvas(cv) {
    const w = cv.width, h = cv.height;
    const d = cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data;
    const g = new Uint8Array(w * h);
    for (let i = 0, p = 0; i < g.length; i++, p += 4) g[i] = (d[p] * 0.299 + d[p + 1] * 0.587 + d[p + 2] * 0.114) | 0;
    return { w, h, g };
  }

  function components(mask, w, h, conn8) {
    const lab = new Int32Array(w * h);
    const stats = [];
    let n = 0;
    const qx = new Int32Array(w * h), qy = new Int32Array(w * h);
    const nb = conn8 ? [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]] : [[-1,0],[1,0],[0,-1],[0,1]];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i0 = y * w + x;
      if (!mask[i0] || lab[i0]) continue;
      n++;
      let head = 0, tail = 0;
      qx[tail] = x; qy[tail] = y; tail++;
      lab[i0] = n;
      let minx = x, maxx = x, miny = y, maxy = y, area = 0;
      while (head < tail) {
        const cx = qx[head], cy = qy[head]; head++;
        area++;
        if (cx < minx) minx = cx; if (cx > maxx) maxx = cx;
        if (cy < miny) miny = cy; if (cy > maxy) maxy = cy;
        for (const [dy, dx] of nb) {
          const nx = cx + dx, ny = cy + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const j = ny * w + nx;
          if (mask[j] && !lab[j]) { lab[j] = n; qx[tail] = nx; qy[tail] = ny; tail++; }
        }
      }
      stats.push({ k: n, x: minx, y: miny, w: maxx - minx + 1, h: maxy - miny + 1, a: area });
    }
    return { lab, stats };
  }

  function dilateRect(src, w, h, rw, rh) {
    const rx = (rw / 2) | 0, ry = (rh / 2) | 0;
    const tmp = new Uint8Array(w * h), out = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let v = 0;
        for (let dx = -rx; dx <= rx && !v; dx++) {
          const xx = x + dx; if (xx < 0 || xx >= w) continue;
          if (src[y * w + xx]) v = 1;
        }
        tmp[y * w + x] = v;
      }
    }
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let v = 0;
        for (let dy = -ry; dy <= ry && !v; dy++) {
          const yy = y + dy; if (yy < 0 || yy >= h) continue;
          if (tmp[yy * w + x]) v = 1;
        }
        out[y * w + x] = v;
      }
    }
    return out;
  }
  function erodeRect(src, w, h, rw, rh) {
    const inv = new Uint8Array(w * h);
    for (let i = 0; i < src.length; i++) inv[i] = src[i] ? 0 : 1;
    const d = dilateRect(inv, w, h, rw, rh);
    const out = new Uint8Array(w * h);
    for (let i = 0; i < src.length; i++) out[i] = d[i] ? 0 : 1;
    return out;
  }
  function openRect(src, w, h, rw, rh) { return dilateRect(erodeRect(src, w, h, rw, rh), w, h, rw, rh); }
  function closeRect(src, w, h, rw, rh) { return erodeRect(dilateRect(src, w, h, rw, rh), w, h, rw, rh); }

  function groups(arr, gap) {
    const out = [];
    for (const v of arr) {
      if (out.length && v - out[out.length - 1][out[out.length - 1].length - 1] <= gap) out[out.length - 1].push(v);
      else out.push([v]);
    }
    return out.map(g => Math.round(g.reduce((a, b) => a + b, 0) / g.length));
  }

  function findTables(g, w, h) {
    const dark = new Uint8Array(w * h);
    for (let i = 0; i < g.length; i++) dark[i] = g[i] < 200 ? 1 : 0;
    const hor = openRect(dark, w, h, 41, 1);
    const ver = openRect(dark, w, h, 1, 41);
    const grid0 = new Uint8Array(w * h);
    for (let i = 0; i < grid0.length; i++) grid0[i] = hor[i] || ver[i] ? 1 : 0;
    const grid = dilateRect(grid0, w, h, 3, 3);
    const { stats } = components(grid, w, h, true);
    const tabs = [];
    for (const s of stats) {
      if (s.w > 80 && s.h > 80 && s.y < h * 0.55 && s.w < w * 0.6) tabs.push(s);
    }
    return tabs;
  }

  function zhangSuen(mask, w, h) {
    const img = new Uint8Array(mask);
    let changed = true, guard = 0;
    const idx = (x, y) => y * w + x;
    while (changed && guard++ < 80) {
      changed = false;
      for (let step = 0; step < 2; step++) {
        const del = [];
        for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
          if (!img[idx(x, y)]) continue;
          const p2 = img[idx(x, y - 1)], p3 = img[idx(x + 1, y - 1)], p4 = img[idx(x + 1, y)], p5 = img[idx(x + 1, y + 1)];
          const p6 = img[idx(x, y + 1)], p7 = img[idx(x - 1, y + 1)], p8 = img[idx(x - 1, y)], p9 = img[idx(x - 1, y - 1)];
          const B = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9;
          if (B < 2 || B > 6) continue;
          const seq = [p2, p3, p4, p5, p6, p7, p8, p9, p2];
          let A = 0;
          for (let k = 0; k < 8; k++) if (!seq[k] && seq[k + 1]) A++;
          if (A !== 1) continue;
          if (step === 0) { if (p2 * p4 * p6 !== 0 || p4 * p6 * p8 !== 0) continue; }
          else { if (p2 * p4 * p8 !== 0 || p2 * p6 * p8 !== 0) continue; }
          del.push(idx(x, y));
        }
        if (del.length) { changed = true; for (const i of del) img[i] = 0; }
      }
    }
    return img;
  }

  function skelLen(mask, w, h) {
    const sk = zhangSuen(mask, w, h);
    let L = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!sk[y * w + x]) continue;
      if (x + 1 < w && sk[y * w + x + 1]) L += 1;
      if (y + 1 < h && sk[(y + 1) * w + x]) L += 1;
      if (x + 1 < w && y + 1 < h && sk[(y + 1) * w + x + 1]) L += Math.SQRT2;
      if (x - 1 >= 0 && y + 1 < h && sk[(y + 1) * w + x - 1]) L += Math.SQRT2;
    }
    return L;
  }

  function outlineMask(img) {
    const { w, h, g } = img;
    const tabs = findTables(g, w, h);
    const dark = new Uint8Array(w * h);
    for (let i = 0; i < g.length; i++) dark[i] = g[i] < 190 ? 1 : 0;
    const b = closeRect(dark, w, h, 3, 3);
    const { lab, stats } = components(b, w, h, true);
    const inTab = (c) => {
      const cx = c.x + c.w / 2, cy = c.y + c.h / 2;
      return tabs.some(t => cx >= t.x - 5 && cx <= t.x + t.w + 5 && cy >= t.y - 5 && cy <= t.y + t.h + 5);
    };
    const cand = [];
    for (const c of stats) {
      if (Math.max(c.w, c.h) < 45) continue;
      if (inTab(c)) continue;
      if (c.y >= h * 0.5) continue;
      const subW = c.w, subH = c.h;
      const sub = new Uint8Array(subW * subH);
      for (let y = 0; y < subH; y++) for (let x = 0; x < subW; x++) sub[y * subW + x] = lab[(c.y + y) * w + (c.x + x)] === c.k ? 1 : 0;
      const L = skelLen(sub, subW, subH);
      if (c.a / Math.max(L, 1) > 6) continue;
      cand.push({ ...c, L });
    }
    cand.sort((a, c) => c.L - a.L);
    const m = new Uint8Array(w * h);
    if (cand.length) {
      const c = cand[0];
      for (let i = 0; i < lab.length; i++) if (lab[i] === c.k) m[i] = 1;
    }
    return { m, tabs, cand };
  }

  function endpoints(sk, w, h) {
    const eps = [];
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      if (!sk[y * w + x]) continue;
      let n = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        if (sk[(y + dy) * w + x + dx]) n++;
      }
      if (n === 1) eps.push([x, y]);
    }
    return eps;
  }

  const ORDER = [[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];
  function direction(sk, w, h, p, steps) {
    let prev = null, cur = p;
    const pts = [p];
    for (let s = 0; s < steps; s++) {
      const nb = [];
      for (const [dx, dy] of ORDER) {
        const q = [cur[0] + dx, cur[1] + dy];
        if (q[0] < 0 || q[1] < 0 || q[0] >= w || q[1] >= h) continue;
        if (!sk[q[1] * w + q[0]]) continue;
        if (prev && q[0] === prev[0] && q[1] === prev[1]) continue;
        if (pts.some(t => t[0] === q[0] && t[1] === q[1])) continue;
        nb.push(q);
      }
      if (!nb.length) break;
      nb.sort((a, b) => (Math.abs(a[0] - cur[0]) + Math.abs(a[1] - cur[1])) - (Math.abs(b[0] - cur[0]) + Math.abs(b[1] - cur[1])));
      prev = cur; cur = nb[0]; pts.push(cur);
    }
    if (pts.length < 4) return null;
    const a = pts[pts.length - 1], b = pts[0];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const n = Math.hypot(dx, dy);
    return n > 0 ? [dx / n, dy / n] : null;
  }

  function bridge(m, w, h) {
    const sk = zhangSuen(m, w, h);
    const eps = endpoints(sk, w, h);
    const dirs = eps.map(p => direction(sk, w, h, p, 18));
    const out = new Uint8Array(m);
    const ang = Math.cos(25 * Math.PI / 180);
    for (let i = 0; i < eps.length; i++) {
      const dp = dirs[i]; if (!dp) continue;
      const p = eps[i];
      let best = null;
      for (let j = 0; j < eps.length; j++) {
        if (i === j) continue;
        const q = eps[j];
        const vx = q[0] - p[0], vy = q[1] - p[1];
        const dist = Math.hypot(vx, vy);
        if (dist < 3 || dist > 60) continue;
        const ux = vx / dist, uy = vy / dist;
        const c1 = dp[0] * ux + dp[1] * uy;
        const dq = dirs[j]; if (!dq) continue;
        const c2 = dq[0] * (-ux) + dq[1] * (-uy);
        if (c1 < ang || c2 < ang) continue;
        if (!best || dist < best.d) best = { d: dist, q };
      }
      if (best) drawLine(out, w, h, p[0], p[1], best.q[0], best.q[1]);
    }
    return out;
  }

  function drawLine(img, w, h, x0, y0, x1, y1) {
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy, x = x0, y = y0;
    for (;;) {
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
        const xx = x + ox, yy = y + oy;
        if (xx >= 0 && yy >= 0 && xx < w && yy < h) img[yy * w + xx] = 1;
      }
      if (x === x1 && y === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x += sx; }
      if (e2 < dx) { err += dx; y += sy; }
    }
  }

  function holesOf(mask, w, h) {
    const inv = new Uint8Array(w * h);
    for (let i = 0; i < mask.length; i++) inv[i] = mask[i] ? 0 : 1;
    const { lab, stats } = components(inv, w, h, false);
    const border = new Set();
    for (let x = 0; x < w; x++) { border.add(lab[x]); border.add(lab[(h - 1) * w + x]); }
    for (let y = 0; y < h; y++) { border.add(lab[y * w]); border.add(lab[y * w + w - 1]); }
    const holes = [];
    for (const s of stats) {
      if (border.has(s.k)) continue;
      if (s.a < 1500) continue;
      holes.push(s);
    }
    holes.sort((a, b) => b.a - a.a);
    return { lab, holes };
  }

  function traceContour(lab, k, s, w, h) {
    // Moore boundary tracing on component k
    let sx = -1, sy = -1;
    for (let y = s.y; y < s.y + s.h && sx < 0; y++) for (let x = s.x; x < s.x + s.w; x++) {
      if (lab[y * w + x] === k) { sx = x; sy = y; break; }
    }
    if (sx < 0) return [];
    const dirs = [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
    const contour = [[sx, sy]];
    let cx = sx, cy = sy, dir = 0;
    let guard = 0;
    do {
      let found = false;
      for (let i = 0; i < 8; i++) {
        const nd = (dir + 6 + i) % 8; // start from left of previous direction
        const nx = cx + dirs[nd][0], ny = cy + dirs[nd][1];
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        if (lab[ny * w + nx] === k) {
          cx = nx; cy = ny; dir = nd; found = true;
          contour.push([cx, cy]);
          break;
        }
      }
      if (!found) break;
      guard++;
    } while (!(cx === sx && cy === sy) && guard < 200000);
    if (contour.length > 2) contour.pop();
    return contour;
  }

  function perpDist(p, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const n = Math.hypot(dx, dy) || 1;
    return Math.abs((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / n;
  }
  function dpOpen(pts, eps) {
    if (pts.length < 3) return pts.slice();
    let maxd = 0, idx = 0;
    for (let i = 1; i < pts.length - 1; i++) {
      const d = perpDist(pts[i], pts[0], pts[pts.length - 1]);
      if (d > maxd) { maxd = d; idx = i; }
    }
    if (maxd > eps) {
      const a = dpOpen(pts.slice(0, idx + 1), eps);
      const b = dpOpen(pts.slice(idx), eps);
      return a.slice(0, -1).concat(b);
    }
    return [pts[0], pts[pts.length - 1]];
  }
  function approxPoly(contour, eps) {
    if (contour.length < 4) return contour.slice();
    // split closed contour at farthest point from start
    let far = 0, fd = -1;
    for (let i = 1; i < contour.length; i++) {
      const d = Math.hypot(contour[i][0] - contour[0][0], contour[i][1] - contour[0][1]);
      if (d > fd) { fd = d; far = i; }
    }
    const a = dpOpen(contour.slice(0, far + 1), eps);
    const b = dpOpen(contour.slice(far).concat([contour[0]]), eps);
    const out = a.slice(0, -1).concat(b.slice(0, -1));
    return out;
  }

  function polyArea(P) {
    let s = 0;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      s += a[0] * b[1] - b[0] * a[1];
    }
    return Math.abs(s) / 2;
  }
  function polyPerim(P) {
    let s = 0;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      s += Math.hypot(b[0] - a[0], b[1] - a[1]);
    }
    return s;
  }

  function fitLine(pts) {
    let cx = 0, cy = 0;
    for (const p of pts) { cx += p[0]; cy += p[1]; }
    cx /= pts.length; cy /= pts.length;
    let xx = 0, xy = 0, yy = 0;
    for (const p of pts) { const dx = p[0] - cx, dy = p[1] - cy; xx += dx * dx; xy += dx * dy; yy += dy * dy; }
    const ang = 0.5 * Math.atan2(2 * xy, xx - yy);
    return { c: [cx, cy], d: [Math.cos(ang), Math.sin(ang)] };
  }
  function intersect(l1, l2) {
    const det = l1.d[0] * (-l2.d[1]) - l1.d[1] * (-l2.d[0]);
    if (Math.abs(det) < 1e-6) return null;
    const bx = l2.c[0] - l1.c[0], by = l2.c[1] - l1.c[1];
    const t = (bx * (-l2.d[1]) - by * (-l2.d[0])) / det;
    return [l1.c[0] + l1.d[0] * t, l1.c[1] + l1.d[1] * t];
  }
  function refine(Pc, Q) {
    const n = Pc.length;
    const idx = Q.map(q => {
      let bi = 0, bd = Infinity;
      for (let i = 0; i < n; i++) {
        const d = (Pc[i][0] - q[0]) ** 2 + (Pc[i][1] - q[1]) ** 2;
        if (d < bd) { bd = d; bi = i; }
      }
      return bi;
    }).sort((a, b) => a - b);
    const K = idx.length;
    if (K < 3) return Q;
    const lines = [];
    for (let k = 0; k < K; k++) {
      const a = idx[k], b = idx[(k + 1) % K];
      let seg = [];
      if (b > a) seg = Pc.slice(a, b + 1);
      else seg = Pc.slice(a).concat(Pc.slice(0, b + 1));
      const L = seg.length, t = (L * 0.2) | 0;
      if (L - 2 * t >= 3) seg = seg.slice(t, L - t);
      lines.push(fitLine(seg.length >= 2 ? seg : Pc.slice(a, a + 2)));
    }
    const V = [];
    for (let k = 0; k < K; k++) {
      let p = intersect(lines[(k - 1 + K) % K], lines[k]);
      if (!p || Math.hypot(p[0] - Pc[idx[k]][0], p[1] - Pc[idx[k]][1]) > 25) p = Pc[idx[k]];
      V.push(p);
    }
    return V;
  }

  function simplifyPoly(contour, eps) {
    const Q = approxPoly(contour, eps);
    if (Q.length < 3) return Q;
    return refine(contour, Q);
  }

  function fillContourMask(contour, w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    contour.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    ctx.closePath(); ctx.fill();
    const d = ctx.getImageData(0, 0, w, h).data;
    const m = new Uint8Array(w * h);
    for (let i = 0; i < m.length; i++) m[i] = d[i * 4] > 127 ? 1 : 0;
    return m;
  }

  function analyzeSketch(img) {
    const { w, h } = img;
    const om = outlineMask(img);
    let m = closeRect(om.m, w, h, 3, 3);
    m = bridge(m, w, h);
    let chosen = null;
    for (const close of [5, 7, 9, 11, 13, 15]) {
      const b = closeRect(m, w, h, close, close);
      const hs = holesOf(b, w, h);
      const holes = hs.holes.filter(s => s.a > 2000);
      if (!holes.length) continue;
      chosen = { close, lab: hs.lab, holes };
      break;
    }
    if (!chosen) return { ok: false, tabs: om.tabs };
    const regions = chosen.holes.map(s => {
      const contour = traceContour(chosen.lab, s.k, s, w, h);
      return { area: s.a, contour, box: s };
    });
    return { ok: true, regions, tabs: om.tabs, w, h };
  }

  function parseLen(s) {
    s = String(s || '').trim().replace(/\s/g, '').replace(/\./g, ',');
    s = s.replace(/[^0-9,]/g, '');
    if (!s) return null;
    if (s.includes(',')) {
      const [a, b] = s.split(',', 2);
      const bb = b.replace(/,/g, '');
      const v = parseFloat(a + '.' + bb);
      return isFinite(v) ? v : null;
    }
    if (s.length >= 3) return parseFloat(s.slice(0, -2) + '.' + s.slice(-2));
    return parseFloat(s);
  }

  function readLenTable(img) {
    const { w, h, g } = img;
    const tabs = findTables(g, w, h);
    const res = [];
    for (const t of tabs) {
      const x0 = Math.max(0, t.x - 4), y0 = Math.max(0, t.y - 4);
      const x1 = Math.min(w, t.x + t.w + 4), y1 = Math.min(h, t.y + t.h + 4);
      const W = x1 - x0, H = y1 - y0;
      const sub = new Uint8Array(W * H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) sub[y * W + x] = g[(y0 + y) * w + (x0 + x)];
      const dark = new Uint8Array(W * H);
      for (let i = 0; i < sub.length; i++) dark[i] = sub[i] < 190 ? 1 : 0;
      const ver = openRect(dark, W, H, 1, Math.max(3, (H * 0.35) | 0));
      const colIdx = [];
      for (let x = 0; x < W; x++) {
        let s = 0; for (let y = 0; y < H; y++) s += ver[y * W + x];
        if (s > H * 0.35) colIdx.push(x);
      }
      const cols = groups(colIdx, 4);
      if (cols.length < 3) continue;
      const xa = cols[0], xb = cols[1];
      const hor = openRect(dark, W, H, Math.max(3, ((xb - xa) * 0.6) | 0), 1);
      const rowIdx = [];
      for (let y = 0; y < H; y++) {
        let s = 0; for (let x = xa; x < xb; x++) s += hor[y * W + x];
        if (s > (xb - xa) * 0.6) rowIdx.push(y);
      }
      const rows = groups(rowIdx, 4);
      res.push({ box: t, cols, rows, sub, W, H, x0, y0 });
    }
    return res;
  }

  function cellCanvas(tab, xa, ya, xb, yb, scale) {
    const cw = Math.max(1, xb - xa), ch = Math.max(1, yb - ya);
    const c = document.createElement('canvas');
    c.width = cw * scale; c.height = ch * scale;
    const ctx = c.getContext('2d');
    const im = ctx.createImageData(cw, ch);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const v = tab.sub[(ya + y) * tab.W + (xa + x)];
      const p = (y * cw + x) * 4;
      im.data[p] = im.data[p + 1] = im.data[p + 2] = v; im.data[p + 3] = 255;
    }
    const tmp = document.createElement('canvas'); tmp.width = cw; tmp.height = ch;
    tmp.getContext('2d').putImageData(im, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(tmp, 0, 0, c.width, c.height);
    // threshold
    const d = ctx.getImageData(0, 0, c.width, c.height);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = d.data[i] < 170 ? 0 : 255;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
    }
    ctx.putImageData(d, 0, 0);
    return c;
  }


  function turnAngle(a,b,c){
    const v1=[a[0]-b[0], a[1]-b[1]], v2=[c[0]-b[0], c[1]-b[1]];
    const n1=Math.hypot(v1[0],v1[1]), n2=Math.hypot(v2[0],v2[1]);
    if (n1<1e-6 || n2<1e-6) return 0;
    const cos=Math.max(-1, Math.min(1, (v1[0]*v2[0]+v1[1]*v2[1])/(n1*n2)));
    return Math.acos(cos)*180/Math.PI;
  }
  function removeSpikes(V){
    V=V.map(p=>p.slice());
    let changed=true, guard=0;
    while(changed && V.length>3 && guard++<40){
      changed=false;
      for(let k=0;k<V.length;k++){
        const a=V[(k-1+V.length)%V.length], b=V[k], c=V[(k+1)%V.length];
        const ang=turnAngle(a,b,c);
        const e1=Math.hypot(b[0]-a[0], b[1]-a[1]), e2=Math.hypot(c[0]-b[0], c[1]-b[1]);
        if(ang<42 && e1<40 && e2<40){ V.splice(k,1); changed=true; break; }
      }
    }
    return V;
  }
  function mergeCollinear(V, tol){
    V=V.map(p=>p.slice());
    let changed=true, guard=0;
    while(changed && V.length>3 && guard++<80){
      changed=false;
      for(let k=0;k<V.length;k++){
        const a=V[(k-1+V.length)%V.length], b=V[k], c=V[(k+1)%V.length];
        const v1=[b[0]-a[0], b[1]-a[1]], v2=[c[0]-b[0], c[1]-b[1]];
        const n1=Math.hypot(v1[0],v1[1]), n2=Math.hypot(v2[0],v2[1]);
        if(n1<1e-6 || n2<1e-6){ V.splice(k,1); changed=true; break; }
        const ang=Math.abs(Math.atan2(v1[0]*v2[1]-v1[1]*v2[0], v1[0]*v2[0]+v1[1]*v2[1])*180/Math.PI);
        if(ang<tol){ V.splice(k,1); changed=true; break; }
      }
    }
    return V;
  }
  function cleanPoly(contour, eps){
    let V=simplifyPoly(contour, eps);
    V=removeSpikes(V);
    V=mergeCollinear(V, 8);
    V=removeSpikes(V);
    return V;
  }
  function edgeLens(V){
    return V.map((p,i)=>{ const q=V[(i+1)%V.length]; return Math.hypot(q[0]-p[0], q[1]-p[1]); });
  }
  function consecSums(a, maxk){
    const n=a.length, out=[];
    for(let k=1;k<=maxk;k++) for(let i=0;i<n;i++){
      let s=0; for(let j=0;j<k;j++) s+=a[(i+j)%n];
      out.push(s);
    }
    return out;
  }
  function estimateScale(E, L){
    const Ls=consecSums(L, 4);
    const long=E.filter(e=>e>40);
    const use=long.length? long : E;
    let best=null;
    for(const e of use){
      for(const l of L){
        const sc=l/e;
        if(sc<0.03 || sc>0.5) continue;
        let inl=0, med=[];
        for(const ee of use){
          const m=ee*sc;
          let rel=Infinity;
          for(const s of Ls) rel=Math.min(rel, Math.abs(s-m)/Math.max(m,0.5));
          med.push(rel);
          if(rel<0.045) inl++;
        }
        med.sort((a,b)=>a-b);
        const score=inl*1000 - med[(med.length/2)|0];
        if(!best || score>best.score) best={score, sc, inl};
      }
    }
    return best;
  }
  function chooseLen(texts){
    const parsed=texts.map(t=>({t:String(t||'').trim(), v:parseLen(t)}));
    const withSep=parsed.filter(p=>/[.,]/.test(p.t) && p.v!=null && p.v<500);
    if(withSep.length) return withSep[0].v;
    const digits=parsed.map(p=>p.t.replace(/[^0-9]/g,'')).find(d=>d.length>=3);
    if(digits) return parseFloat(digits.slice(0,-2)+'.'+digits.slice(-2));
    return parsed.find(p=>p.v!=null)?.v ?? null;
  }

  window.GNHA_SODO_OCR = {
    grayFromCanvas, findTables, analyzeSketch, readLenTable, cellCanvas, parseLen,
    simplifyPoly, polyArea, polyPerim, fillContourMask, traceContour, holesOf, cleanPoly, edgeLens, estimateScale, chooseLen, removeSpikes
  };
})();
