/*
 * SVG preview of a composed manufacturing drawing, with the A0 frame, zone grid and the Veda title block, so the
 * sheet can be checked without SOLIDWORKS.  node preview.js <drawingData.json> <out.svg> [title-block.txt]
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { compose, expandDim } = require('./compose.js');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function frameItems(sheet) {
  // Veda A0 frame: border 10 mm in, zone strips with columns H..A (left to right) and rows 1..12 (top to bottom)
  const it = [], m = sheet.margin, W = sheet.w, H = sheet.h, cols = 8, rows = 12, sw = 6;
  const L = (a, b, w) => it.push({ t: 'L', a, b, w: w || 0.35, s: 'solid' });
  const R = (x1, y1, x2, y2, w) => it.push({ t: 'P', pts: [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], closed: true, w: w || 0.35, s: 'solid' });
  R(m - sw, m - sw, W - m + sw, H - m + sw, 0.25);
  R(m, m, W - m, H - m, 0.7);
  for (let i = 0; i <= cols; i++) {
    const x = m + (W - 2 * m) * i / cols;
    if (i > 0 && i < cols) { L([x, m - sw], [x, m]); L([x, H - m], [x, H - m + sw]); }
    if (i < cols) {
      const xc = m + (W - 2 * m) * (i + 0.5) / cols, ch = 'HGFEDCBA'[i];
      it.push({ t: 'T', p: [xc, m - 4.5], h: 3, s: ch, a: 'C', rot: 0 });
      it.push({ t: 'T', p: [xc, H - m + 1.5], h: 3, s: ch, a: 'C', rot: 0 });
    }
  }
  for (let j = 0; j <= rows; j++) {
    const y = H - m - (H - 2 * m) * j / rows;
    if (j > 0 && j < rows) { L([m - sw, y], [m, y]); L([W - m, y], [W - m + sw, y]); }
    if (j < rows) {
      const yc = H - m - (H - 2 * m) * (j + 0.5) / rows;
      it.push({ t: 'T', p: [m - 3, yc - 1.5], h: 3, s: String(j + 1), a: 'C', rot: 0 });
      it.push({ t: 'T', p: [W - m + 3, yc - 1.5], h: 3, s: String(j + 1), a: 'C', rot: 0 });
    }
  }
  return it;
}

function titleBlockItems(sheet, specFile, props) {
  const it = [];
  if (!specFile || !fs.existsSync(specFile)) return it;
  const rows = fs.readFileSync(specFile, 'utf8').split(/\r?\n/).filter(Boolean).map((l) => l.split('|'));
  const W = Number(rows.find((r) => r[0] === 'W')[1]);
  const ox = sheet.w - sheet.margin - W, oy = sheet.margin;
  for (const r of rows) {
    if (r[0] === 'L') it.push({ t: 'L', a: [ox + +r[1], oy + +r[2]], b: [ox + +r[3], oy + +r[4]], w: +r[5], s: 'solid' });
    else if (r[0] === 'C') it.push({ t: 'C', c: [ox + +r[1], oy + +r[2]], r: +r[3], w: 0.25, s: 'solid' });
    else if (r[0] === 'T') {
      const txt = r[5] ? (props[r[5]] || '') : r.slice(6).join('|');
      if (txt) it.push({ t: 'T', p: [ox + +r[1], oy + +r[2]], h: +r[3], s: txt, a: r[4], rot: 0, color: r[5] ? '#0a3c8c' : null });
    } else if (r[0] === 'G') it.push({ t: 'LOGO', x1: ox + +r[1], y1: oy + +r[2], x2: ox + +r[3], y2: oy + +r[4] });
  }
  return it;
}

function svg(doc, extra, logoHref) {
  const { w, h } = doc.sheet, Y = (y) => h - y;
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}mm" height="${h}mm" viewBox="0 0 ${w} ${h}">`,
    `<rect width="${w}" height="${h}" fill="#fff"/>`, '<g fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round">'];
  const dash = (s) => s === 'hidden' ? ' stroke-dasharray="1.6 0.8"' : s === 'center' ? ' stroke-dasharray="6 1 1 1"' : '';
  const all = [];
  for (const e of extra.concat(doc.items)) { if (e.t === 'D') all.push(...expandDim(e)); else all.push(e); }
  for (const e of all) {
    if (e.t === 'L') out.push(`<line x1="${e.a[0]}" y1="${Y(e.a[1])}" x2="${e.b[0]}" y2="${Y(e.b[1])}" stroke-width="${e.w}"${dash(e.s)}/>`);
    else if (e.t === 'P') out.push(`<${e.closed ? 'polygon' : 'polyline'} points="${e.pts.map((p) => p[0] + ',' + Y(p[1])).join(' ')}" stroke-width="${e.w}"${dash(e.s)}/>`);
    else if (e.t === 'C') out.push(`<circle cx="${e.c[0]}" cy="${Y(e.c[1])}" r="${e.r}" stroke-width="${e.w}"${dash(e.s)}/>`);
    else if (e.t === 'A') {
      const p0 = [e.c[0] + e.r * Math.cos(e.a0 * Math.PI / 180), e.c[1] + e.r * Math.sin(e.a0 * Math.PI / 180)];
      const p1 = [e.c[0] + e.r * Math.cos(e.a1 * Math.PI / 180), e.c[1] + e.r * Math.sin(e.a1 * Math.PI / 180)];
      const large = ((e.a1 - e.a0) % 360 + 360) % 360 > 180 ? 1 : 0;
      out.push(`<path d="M${p0[0]},${Y(p0[1])} A${e.r},${e.r} 0 ${large} 0 ${p1[0]},${Y(p1[1])}" stroke-width="${e.w}"${dash(e.s)}/>`);
    } else if (e.t === 'F') out.push(`<polygon points="${e.pts.map((p) => p[0] + ',' + Y(p[1])).join(' ')}" fill="#000" stroke="none"/>`);
    else if (e.t === 'T') {
      const anchor = { L: 'start', C: 'middle', R: 'end' }[e.a] || 'start';
      const tr = e.rot ? ` transform="rotate(${-e.rot} ${e.p[0]} ${Y(e.p[1])})"` : '';
      out.push(`<text x="${e.p[0]}" y="${Y(e.p[1])}" font-family="DejaVu Sans Condensed, Arial Narrow, sans-serif" font-size="${e.h * 1.38}" text-anchor="${anchor}" fill="${e.color || '#000'}" stroke="none"${e.u ? ' text-decoration="underline"' : ''}${tr}>${esc(e.s)}</text>`);
    } else if (e.t === 'LOGO' && logoHref) {
      const s = Math.min(e.x2 - e.x1, e.y2 - e.y1), cx = (e.x1 + e.x2) / 2, cy = (e.y1 + e.y2) / 2;
      out.push(`<image x="${cx - s / 2}" y="${Y(cy + s / 2)}" width="${s}" height="${s}" xlink:href="${logoHref}"/>`);
    }
  }
  out.push('</g></svg>');
  return out.join('\n');
}

if (require.main === module) {
  const dd = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const doc = compose(dd);
  const tb = process.argv[4] || path.join(__dirname, '..', 'titleblock', 'veda-titleblock.txt');
  const p = dd.project || {};
  const props = { ProjectNo: p.orderNo || '', Client: p.client || '', Consultant: p.consultant || '', Unit: p.servedBy || '',
    Title: 'CHIMNEY DRAWING OF DIA', Title2: Math.round(dd.zones.reduce((a, z) => (z.elTop > a.elTop ? z : a)).idTop) + ' mm X ' + dd.totalHeight + ' mtr', Scale: 'AS SHOWN', SheetSize: 'A0',
    AltNo: p.revision || '0', Weight: Math.round(dd.foundation.deadWeight).toLocaleString('en-IN') };
  const logo = path.join(__dirname, '..', 'titleblock', 'veda-logo.jpg');
  const href = fs.existsSync(logo) ? 'data:image/jpeg;base64,' + fs.readFileSync(logo).toString('base64') : null;
  fs.writeFileSync(process.argv[3], svg(doc, frameItems(doc.sheet).concat(titleBlockItems(doc.sheet, tb, props)), href));
  console.log(JSON.stringify(doc.report, null, 1));
}

module.exports = { svg, frameItems, titleBlockItems };
