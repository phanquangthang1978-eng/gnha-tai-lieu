
(function(){
'use strict';
const O = window.GNHA_SODO_OCR;

function loadScript(src){
  return new Promise((res, rej) => {
    if ([...document.scripts].some(s => s.src.endsWith(src))) return res();
    const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Không tải được ' + src));
    document.head.appendChild(s);
  });
}

async function fileToPages(file, onProg){
  const name = (file.name || '').toLowerCase();
  const isPdf = file.type === 'application/pdf' || name.endsWith('.pdf');
  if (isPdf) {
    await loadScript('lib/ocr/pdf.min.js');
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'lib/ocr/pdf.worker.min.js';
    const buf = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
    const pages = [];
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const vp = page.getViewport({ scale: 200 / 72 });
      const c = document.createElement('canvas');
      c.width = Math.round(vp.width); c.height = Math.round(vp.height);
      await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      pages.push({ canvas: c, label: (file.name || 'PDF') + ' · trang ' + p });
      if (onProg) onProg(p / pdf.numPages);
    }
    return pages;
  }
  let src = file;
  const isHeic = /heic|heif/i.test(file.type || '') || /\.(heic|heif)$/i.test(file.name || '');
  if (isHeic) {
    try {
      const probe = await createImageBitmap(file);
      probe.close && probe.close();
    } catch (e) {
      if (onProg) onProg(0.05);
      await loadScript('lib/ocr/heic2any.min.js');
      const out = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.9 });
      src = Array.isArray(out) ? out[0] : out;
    }
  }
  // ảnh điện thoại: tự xoay theo chiều chụp (EXIF) và thu nhỏ ảnh quá lớn để máy không treo
  if (window.createImageBitmap) {
    try {
      const bm = await createImageBitmap(src, { imageOrientation: 'from-image' });
      const MAX = 2600;
      const k = Math.min(1, MAX / Math.max(bm.width, bm.height));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(bm.width * k)); c.height = Math.max(1, Math.round(bm.height * k));
      const cx = c.getContext('2d');
      cx.imageSmoothingQuality = 'high';
      cx.drawImage(bm, 0, 0, c.width, c.height);
      bm.close && bm.close();
      return [{ canvas: c, label: file.name || 'ảnh' }];
    } catch (e) { console.warn('bitmap', e && e.message); }
  }
  const url = URL.createObjectURL(src);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    c.getContext('2d').drawImage(img, 0, 0);
    return [{ canvas: c, label: file.name || 'ảnh' }];
  } finally { URL.revokeObjectURL(url); }
}

let workerVie = null, workerEng = null;
async function getWorker(lang){
  await loadScript('lib/ocr/tesseract.min.js');
  const opts = { workerPath: 'lib/ocr/worker.min.js', corePath: 'lib/ocr/tesseract-core-simd-lstm.wasm.js', langPath: 'lib/ocr', gzip: true };
  if (lang === 'vie') {
    if (!workerVie) workerVie = await Tesseract.createWorker('vie', 1, opts);
    return workerVie;
  }
  if (!workerEng) workerEng = await Tesseract.createWorker('eng', 1, opts);
  return workerEng;
}

function prepCell(tab, xa, ya, xb, yb, scale, thresh){
  const cw = Math.max(1, xb - xa), ch = Math.max(1, yb - ya), pad = 12;
  const c = document.createElement('canvas');
  c.width = cw * scale + pad * 2; c.height = ch * scale + pad * 2;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
  const tmp = document.createElement('canvas'); tmp.width = cw; tmp.height = ch;
  const im = tmp.getContext('2d').createImageData(cw, ch);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    let v = tab.sub[(ya + y) * tab.W + (xa + x)];
    if (thresh) v = v < thresh ? 0 : 255;
    const p = (y * cw + x) * 4;
    im.data[p] = im.data[p + 1] = im.data[p + 2] = v; im.data[p + 3] = 255;
  }
  tmp.getContext('2d').putImageData(im, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(tmp, pad, pad, cw * scale, ch * scale);
  return c;
}

function prepColumn(t, scale){
  const xa = t.cols[t.cols.length - 2] + 3, xb = t.cols[t.cols.length - 1] - 3;
  const cw = Math.max(1, xb - xa), ch = Math.max(1, t.H - 8), pad = 20;
  const c = document.createElement('canvas');
  c.width = cw * scale + pad * 2; c.height = ch * scale + pad * 2;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
  const tmp = document.createElement('canvas'); tmp.width = cw; tmp.height = ch;
  const im = tmp.getContext('2d').createImageData(cw, ch);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    let v = t.sub[(y + 4) * t.W + (x + xa)];
    v = v < 170 ? 0 : 255;
    const p = (y * cw + x) * 4;
    im.data[p] = im.data[p + 1] = im.data[p + 2] = v; im.data[p + 3] = 255;
  }
  tmp.getContext('2d').putImageData(im, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(tmp, pad, pad, cw * scale, ch * scale);
  return c;
}

// Mỗi dòng của cột «Chiều dài (m)» là một cạnh. Số lẻ loi không có phần thập phân (nhiễu từ tiêu đề) bị bỏ.
function parseLenLines(text){
  const out = [];
  for (const raw of String(text || '').split('\n')) {
    const s = raw.replace(/\s/g, '');
    if (!s) continue;
    const m = s.match(/\d+(?:[.,]\d+)?/g);
    if (!m) continue;
    for (const tok of m) {
      let v;
      if (/[.,]/.test(tok)) v = parseFloat(tok.replace(',', '.'));
      else if (tok.length >= 3) v = parseFloat(tok.slice(0, -2) + '.' + tok.slice(-2));
      else continue;
      if (isFinite(v) && v > 0 && v < 2000) out.push(Math.round(v * 100) / 100);
    }
  }
  return out;
}

async function readLengths(img){
  const tabs = O.readLenTable(img);
  if (!tabs.length) return null;
  const t = tabs.sort((a, b) => b.box.w * b.box.h - a.box.w * a.box.h)[0];
  if (t.cols.length < 3) return null;
  const worker = await getWorker('eng');
  await worker.setParameters({ tessedit_char_whitelist: '0123456789.,', tessedit_pageseg_mode: '6' });
  let best = [];
  for (const sc of [3, 2]) {
    const res = await worker.recognize(prepColumn(t, sc));
    const vals = parseLenLines(res.data.text);
    if (vals.length > best.length) best = vals;
    if (best.length >= 3) break;
  }
  best.table = t;
  return best.length ? best : null;
}

function norm(s){
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
}

function parseInfo(text){
  const t = String(text || '').replace(/\s+/g, ' ');
  const info = { thua: '', to: '', dientich: null, diachi: '', tinh: '' };
  let m = t.match(/Th.{0,3}a\s+.{0,6}\s+s.{0,2}\s*[:.]?\s*(\d{1,6})/i);
  if (m) info.thua = m[1];
  m = t.match(/t.{0,2}\s*b.{0,3}n\s+.{0,4}\s*s.{0,2}\s*[:.]?\s*(\d{1,6})/i);
  if (m) info.to = m[1];
  m = t.match(/Di.{0,3}n\s*t.{0,3}ch\s*[:.]?\s*(\d[\d.,\s/]{0,14}?)\s*m/i);
  if (m) {
    let s0 = m[1].trim().replace(/\s+/g, ' ');
    let v = null, note = '';
    // 3.064,7 hoặc 3,064.7 (dấu nghìn + dấu thập phân)
    let mm = s0.match(/^(\d{1,3})[.,](\d{3})[.,](\d{1,2})$/);
    if (mm) v = parseFloat(mm[1] + mm[2] + '.' + mm[3]);
    if (v == null) {
      // 575 7m : dấu phẩy bị đọc thành khoảng trắng
      mm = s0.match(/^(\d+)\s+(\d{1,2})$/);
      if (mm) v = parseFloat(mm[1] + '.' + mm[2]);
    }
    if (v == null) {
      // 2179./7
      mm = s0.match(/^(\d+)[.,/]+(\d{1,2})$/);
      if (mm) v = parseFloat(mm[1] + '.' + mm[2]);
    }
    if (v == null) {
      mm = s0.match(/^\d+$/);
      if (mm) { v = parseFloat(s0); note = 'không thấy dấu thập phân'; }
    }
    if (v != null && isFinite(v)) { info.dientich = v; info.dientichRaw = s0; info.dientichNote = note; }
  }
  m = t.match(/Đ.{0,2}a\s*ch.{0,2}\s*[:.]?\s*([^.;]{4,120})/i);
  if (m) info.diachi = m[1].trim();
  m = t.match(/t.{0,2}nh\s+([A-Za-z\u00C0-\u1EF9\s]{3,30})/i);
  if (m) info.tinh = m[1].replace(/[,.].*$/, '').trim();
  return info;
}

function findCoords(text){
  const lines = String(text || '').split('\n');
  const pts = [];
  for (const ln of lines) {
    const nums = (ln.match(/\d{6,8}(?:[.,]\d{1,3})?/g) || []).map(s => parseFloat(s.replace(',', '.')));
    const big = nums.filter(v => v > 100000);
    if (big.length < 2) continue;
    let a = big[0], b = big[1];
    let x = a, y = b;
    if (a < b) { x = b; y = a; }
    if (x >= 800000 && x <= 2600000 && y >= 200000 && y <= 900000) pts.push({ x, y, z: '', gc: '' });
  }
  return pts;
}

function placeLocal(V, scale, origin){
  // image y down -> northing decreases
  const pts = V.map(p => ({ x: origin.x - p[1] * scale, y: origin.y + p[0] * scale, z: '', gc: 'cục bộ' }));
  return pts;
}

function buildCandidates(sketch, lengths){
  const sum = lengths.reduce((a, b) => a + b, 0);
  const cands = [];
  sketch.regions.forEach((r, k) => {
    const V8 = O.cleanPoly(r.contour, 8);
    const V5 = O.cleanPoly(r.contour, 5);
    if (V8.length >= 3) {
      const per = O.polyPerim(V8);
      const sc = sum / per;
      cands.push({ kind: 'chuvi', region: k, V: V8, scale: sc, area: O.polyArea(V8) * sc * sc, nested: sketch.regions.length > 1 });
    }
    for (const [V, tag] of [[V5, 'canh5'], [V8, 'canh8']]) {
      if (V.length < 3) continue;
      const b = O.estimateScale(O.edgeLens(V), lengths);
      if (!b) continue;
      cands.push({ kind: tag, region: k, V, scale: b.sc, area: O.polyArea(V) * b.sc * b.sc, nested: sketch.regions.length > 1 });
    }
  });
  return cands;
}

function pickCandidate(cands, areaSo){
  if (!cands.length) return null;
  if (areaSo && areaSo > 0) {
    let best = null;
    for (const c of cands) {
      const d = Math.abs(c.area - areaSo) / areaSo;
      if (!best || d < best.d) best = { d, c };
    }
    return best.c;
  }
  const simple = cands.filter(c => c.kind === 'chuvi' && !c.nested);
  if (simple.length) return simple[0];
  const edge = cands.filter(c => c.kind === 'canh5');
  return edge[0] || cands[0];
}

function cropSketch(page, t){
  const src = page.canvas;
  let x0 = 0, y0 = 0, x1 = src.width, y1 = Math.round(src.height * 0.62);
  if (t) {
    const tx = t.x0 + t.box.x * 0; // t.x0 là gốc vùng bảng trong ảnh
    const left = t.x0;
    if (left > src.width * 0.35) x1 = Math.max(Math.round(src.width * 0.3), left - 6);
    y1 = Math.min(src.height, Math.max(t.y0 + t.H + Math.round(src.height * 0.06), Math.round(src.height * 0.64)));
    y0 = Math.max(0, t.y0 - Math.round(src.height * 0.12));
  }
  const c = document.createElement('canvas');
  c.width = Math.max(10, x1 - x0); c.height = Math.max(10, y1 - y0);
  c.getContext('2d').drawImage(src, x0, y0, c.width, c.height, 0, 0, c.width, c.height);
  return c;
}

async function processFiles(files, hooks){
  const prog = (p, msg) => hooks && hooks.progress && hooks.progress(p, msg);
  prog(2, 'Đang mở file…');
  const pages = [];
  for (let i = 0; i < files.length; i++) {
    try {
      const ps = await fileToPages(files[i]);
      pages.push(...ps);
    } catch (e) {
      pages.errors = (pages.errors || []).concat((files[i].name || 'file') + ': ' + e.message);
    }
    prog(5 + 10 * (i + 1) / files.length, 'Đã mở ' + pages.length + ' trang');
  }
  if (!pages.length) return { ok: false, mode: 'none', reason: 'Không mở được trang nào từ file đã chọn.' + (pages.errors ? ' ' + pages.errors.join('; ') : '') };

  const vie = await getWorker('vie');
  await vie.setParameters({ tessedit_pageseg_mode: '6', tessedit_char_whitelist: '' });
  const texts = [];
  for (let i = 0; i < pages.length; i++) {
    prog(18 + 35 * i / pages.length, 'Đang đọc chữ trang ' + (i + 1) + '/' + pages.length + '…');
    const res = await vie.recognize(pages[i].canvas);
    texts.push(res.data.text || '');
  }
  const allText = texts.join('\n');
  const info = parseInfo(allText);
  info.ocrText = allText.slice(0, 6000);
  const coordPts = findCoords(allText);

  prog(58, 'Đang tìm bảng chiều dài cạnh và sơ đồ thửa…');
  let lengths = null, lenPage = -1, lenTab = null;
  const grays = [];
  for (let i = 0; i < pages.length; i++) {
    const g = O.grayFromCanvas(pages[i].canvas);
    grays.push(g);
    let L = null;
    try { L = await readLengths(g); } catch (e) { L = null; }
    if (L && (!lengths || L.length > lengths.length)) { lengths = L; lenPage = i; lenTab = L.table; }
    prog(58 + 30 * (i + 1) / pages.length, 'Đang tìm bảng cạnh trang ' + (i + 1) + '…');
  }

  const result = { ok: false, info, lengths: lengths ? Array.from(lengths) : null, coordPts, pages: pages.map(p => p.label), pageCanvases: pages.map(p => p.canvas), text: allText };
  if (coordPts.length >= 3) {
    result.ok = true;
    result.mode = 'toado';
    result.pts = coordPts;
    prog(100, 'Đã đọc bảng tọa độ');
    return result;
  }
  // Trang sơ đồ: trang có bảng chiều dài cạnh; nếu không có thì trang có nhiều nét vẽ nhất (trang 2 của sổ thường là sơ đồ)
  let skIdx = lenPage;
  if (skIdx < 0) skIdx = pages.length > 1 ? 1 : 0;
  result.sketch = cropSketch(pages[skIdx], lenTab);
  result.sketchPage = skIdx;
  if (lengths && lengths.length) {
    result.ok = true;
    result.mode = 'canh';
    prog(100, 'Đã đọc bảng chiều dài cạnh');
    return result;
  }
  result.mode = 'none';
  result.reason = 'Không đọc được bảng tọa độ VN2000 và cũng không đọc được bảng chiều dài cạnh.';
  prog(100, result.reason);
  return result;
}

window.GNHA_SODO_RUN = { processFiles, parseInfo, fileToPages, parseLenLines };
})();
