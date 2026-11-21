/* Stack Studio - chimney accessories (Veda standard, A26 1071 Alt1): sizes, canopy geometry and the pieces that make
 * the manhole, sampling port, canopy, lightning arrester, aviation lamp and junction boxes in the 3D models.
 * Shared by the manufacturing drawing (compose.js, Node), the SOLIDWORKS data file (main.js) and the page's 3D view
 * (inlined by assemble.py; exposed there as window.VedaAccessories). */
(function (root) {
'use strict';
// Accessory orientation (Veda's usual values, A26 1071 notes 5, 8, 9 and plan); not yet design inputs.
const ANGLES = { ladder: 0, lightningArrester: 120, samplingPort: 250, manhole: 270 };
const LAMP = 'LED';
function outerR(zones, el) {   // shell outer radius (mm) at elevation el (m)
  let best = null;
  for (const z of zones) {
    if (el >= z.elBottom - 1e-9 && el <= z.elTop + 1e-9) {
      const f = (el - z.elBottom) / (z.elTop - z.elBottom);
      best = Math.max(best || 0, (z.idBottom + (z.idTop - z.idBottom) * f) / 2 + z.t);
    }
  }
  return best == null ? 0 : best;
}
const ACC = {
  manhole: { w: 400, h: 500, fw: 562, fh: 662, px: 246, py: 296, t: 12, depth: 150, hole: 18, centre: 410 },   // centre above the top plate (A26 1071: 1180 from FFL)
  handle: { L: 865, c: 700, leg: 100, R: 40 },
  sampling: { aboveDeck: 750, od: 216, pcd: 178, bore: 117, n: 4, hole: 18, pipeOd: 114.3, pipeT: 4.5, pipeL: 320, proj: 275, t: 10, gasket: 3 },
  drain: { less: 30, t: 10, above: 137 },
  hook: { fromJoint: 450, w: 295, h: 250, t: 16, padH: 300, padW: 80, padT: 10, R: 80, hole: 50, qty: 6 },
  canopy: { angle: 32, dia: 2, rim: 543 / 850, t: 5, legDown: 220, legs: 4 },
  insul: { pitch: 1500, first: 600 },
  jb: { w: 150, d: 100, t: 3, jb1: 1025, jb2: 1050 }
};

function canopyGeom(dd) {
  const z = dd.zones.slice().sort((p, q) => q.elTop - p.elTop)[0], id = z.idTop, rs = id / 2 + z.t, C = ACC.canopy;
  const D = C.dia * id, tg = Math.tan(C.angle * Math.PI / 180), slant = D / 2 / Math.cos(C.angle * Math.PI / 180);
  const rim = Math.round(C.rim * id), apex = rim + D / 2 * tg;
  const legL = Math.round(C.legDown + rim + (D / 2 - rs) * tg);
  const sweep = 360 * (D / 2) / slant;
  return { id, rs, D, slant: Math.round(slant), rim, apex, legL, cut: 360 - sweep, disc: Math.round(2 * slant) };
}

/* Accessories for the SOLIDWORKS model, in the same places as on the drawing (stage5): one part each, made of simple
 * pieces in metres and degrees from the ladder line (clockwise from above):
 *   slab: polygon [r, z] in the plane through the axis at th, thick from v0 to v1 across that plane (+ = clockwise side)
 *   rad:  tube along the radial line th at elevation z, from radius r0, length len, od / id (id 0 = solid)
 *   vcyl: vertical tube centred at radius u on th, from z0 to z1, od / id
 *   rev:  polygon [r, z] revolved all round the stack axis
 * Not modelled yet: the opening in the shell behind the manhole, manhole handle and hinge flats, bolts, the lamp's
 * mounting plates, gaskets, cables. */
function accessoryParts(dd, options) {
  const opts = Object.assign({ aviationLamp: LAMP }, options || {});
  opts.angles = Object.assign({}, ANGLES, (options || {}).angles || {});
  const aL = opts.angles.ladder, rel = (a) => ((((a - aL) % 360) + 360) % 360);
  const M = ACC.manhole, Sp = ACC.sampling, b = dd.base, H = dd.totalHeight, cg = canopyGeom(dd);
  const topPl = (b ? b.gussetH + b.topT : 0) / 1000, rAt = (z) => outerR(dd.zones, Math.max(0, Math.min(H, z))) / 1000;
  const plats = (dd.platforms || []).slice().sort((p, q) => q.el - p.el);
  const out = [];
  // manhole: frame plates 150 deep round a 400 x 500 opening, 12 THK cover 562 x 662 (A26 1071 Alt1)
  {
    const th = rel(opts.angles.manhole), zc = topPl + M.centre / 1000, rs = rAt(zc), t = M.t / 1000, d = M.depth / 1000;
    const w2 = M.w / 2000, h2 = M.h / 2000, fh2 = M.fh / 2000, fw2 = M.fw / 2000;
    const r0s = Math.sqrt(rs * rs - (w2 + t) ** 2) - 0.005, r0t = Math.sqrt(rs * rs - w2 * w2) - 0.005, r1 = rs + d;
    const box = (ra, rb, za, zb) => [[ra, za], [rb, za], [rb, zb], [ra, zb]];
    out.push({ part: 'Manhole', desc: 'Manhole 400 x 500 with door 562 x 662 x 12 (A26 1071)', z0: zc - fh2, z1: zc + fh2, pieces: [
      { k: 'slab', name: 'Manhole side plate', desc: 'PLATE 150 x 662 x 12 THK', th, v0: w2, v1: w2 + t, poly: box(r0s, r1, zc - fh2, zc + fh2) },
      { k: 'slab', name: 'Manhole side plate', desc: 'PLATE 150 x 662 x 12 THK', th, v0: -w2 - t, v1: -w2, poly: box(r0s, r1, zc - fh2, zc + fh2) },
      { k: 'slab', name: 'Manhole top plate', desc: 'PLATE 150 x 400 x 12 THK', th, v0: -w2, v1: w2, poly: box(r0t, r1, zc + h2, zc + h2 + t) },
      { k: 'slab', name: 'Manhole top plate', desc: 'PLATE 150 x 400 x 12 THK', th, v0: -w2, v1: w2, poly: box(r0t, r1, zc - h2 - t, zc - h2) },
      { k: 'slab', name: 'Manhole cover', desc: 'COVER PLATE 662 x 562 x 12 THK', th, v0: -fw2, v1: fw2, poly: box(r1, r1 + t, zc - fh2, zc + fh2) }] });
  }
  // sampling port: 100 NB pipe through the shell, flange and blind 216 x 10 (A26 1071)
  {
    const z = (plats.length ? plats[0].el * 1000 + Sp.aboveDeck : H * 1000 - Sp.aboveDeck) / 1000;
    if (z < H) {
      const th = rel(opts.angles.samplingPort), rs = rAt(z), pr = Sp.proj / 1000, pl = Sp.pipeL / 1000;
      out.push({ part: 'Sampling port', desc: "Sampling port 'D', 100 NB with blind flange", z0: z - Sp.od / 2000, z1: z + Sp.od / 2000, pieces: [
        { k: 'rad', name: 'Sampling pipe', desc: '100 NB (H) PIPE x ' + Sp.pipeL + ' LG.', th, z, r0: rs + pr - pl, len: pl, od: Sp.pipeOd / 1000, id: (Sp.pipeOd - 2 * Sp.pipeT) / 1000 },
        { k: 'rad', name: 'Sampling flange', desc: 'PLATE OD ' + Sp.od + ' x ID ' + Sp.bore + ' x 10 THK', th, z, r0: rs + pr - Sp.t / 1000, len: Sp.t / 1000, od: Sp.od / 1000, id: Sp.bore / 1000 },
        { k: 'rad', name: 'Sampling blind', desc: 'PLATE Ø' + Sp.od + ' x 10 THK', th, z, r0: rs + pr + Sp.gasket / 1000, len: Sp.t / 1000, od: Sp.od / 1000, id: 0 }] });
    }
  }
  // canopy: cone Ø 2 x top ID at 32°, 5 THK, on 4 flats 75 x 8 (A26 1071 proportions)
  {
    const C = ACC.canopy, tg = Math.tan(C.angle * Math.PI / 180), tv = C.t / 1000 / Math.cos(C.angle * Math.PI / 180);
    const ya = H + cg.apex / 1000, yr = H + cg.rim / 1000, R = cg.D / 2000, rs = cg.rs / 1000;
    const zl0 = H - C.legDown / 1000, zl1 = H + (cg.rim + (cg.D / 2 - cg.rs) * tg) / 1000 - tv;
    const pieces = [{ k: 'rev', name: 'Canopy cone', desc: 'PLATE Ø' + cg.disc + ' x ' + C.t + ' THK (cone)', poly: [[0, ya], [R, yr], [R, yr - tv], [0, ya - tv]] }];
    for (let i = 0; i < C.legs; i++) pieces.push({ k: 'slab', name: 'Canopy leg', desc: 'FLAT 75 x 8 THK x ' + cg.legL + ' LG.', th: 45 + 90 * i, v0: -0.0375, v1: 0.0375, poly: [[rs, zl0], [rs + 0.008, zl0], [rs + 0.008, zl1], [rs, zl1]] });
    out.push({ part: 'Canopy', desc: 'Canopy cone Ø' + Math.round(cg.D) + ' at ' + C.angle + '° on ' + C.legs + ' legs', z0: zl0, z1: ya, pieces });
  }
  // lightning arrester: GI strip 25 x 3 at 40 off the shell from the top plate to the top, rod above the canopy,
  // insulator brackets every 1500 from 600 above the top plate
  {
    const th = rel(opts.angles.lightningArrester), za = topPl, zs = [za];
    for (const z of dd.zones.map((q) => q.elBottom).concat(dd.zones.map((q) => q.elTop)).sort((x, y) => x - y)) if (z > za + 1e-6 && z < H - 1e-6 && !zs.some((q) => Math.abs(q - z) < 1e-6)) zs.push(z);
    zs.push(H);
    const inner = zs.map((z) => [rAt(z) + 0.040, z]), outer = zs.slice().reverse().map((z) => [rAt(z) + 0.043, z]);
    const pieces = [{ k: 'slab', name: 'Earth strip', desc: 'G.I. STRIP 25 x 3 THK', th, v0: -0.0125, v1: 0.0125, poly: inner.concat(outer) },
      { k: 'vcyl', name: 'Lightning rod', desc: 'LIGHTNING ARRESTOR ROD Ø16', th, u: rAt(H) + 0.0415, z0: H, z1: H + cg.apex / 1000 + 0.3, od: 0.016, id: 0 }];
    for (let v = topPl * 1000 + ACC.insul.first; v < H * 1000; v += ACC.insul.pitch) {
      const z = v / 1000, rs = rAt(z);
      pieces.push({ k: 'slab', name: 'Insulator bracket', desc: 'ISMC 100 x 50 x 50 LG. (insulator)', th, v0: -0.025, v1: 0.025, poly: [[rs, z - 0.025], [rs + 0.040, z - 0.025], [rs + 0.040, z + 0.025], [rs, z + 0.025]] });
    }
    out.push({ part: 'Lightning arrester', desc: 'Lightning arrester, earth strip and insulators', z0: za, z1: H + cg.apex / 1000 + 0.3, pieces });
  }
  if (opts.aviationLamp) {
    // aviation lamp on a 50 x 6 bracket at the top (drawn on the right of the elevation: 180°)
    const th = rel(180), rT = rAt(H), zb = H - 0.3;
    out.push({ part: 'Aviation lamp', desc: 'Aviation lamp (' + opts.aviationLamp + ') on bracket', z0: zb, z1: H + 0.25, pieces: [
      { k: 'slab', name: 'Lamp bracket arm', desc: 'FLAT 50 x 6 THK', th, v0: -0.025, v1: 0.025, poly: [[rT, zb], [rT + 0.153, zb], [rT + 0.153, zb + 0.006], [rT, zb + 0.006]] },
      { k: 'slab', name: 'Lamp bracket post', desc: 'FLAT 50 x 6 THK', th, v0: -0.025, v1: 0.025, poly: [[rT + 0.147, zb + 0.006], [rT + 0.153, zb + 0.006], [rT + 0.153, H + 0.1], [rT + 0.147, H + 0.1]] },
      { k: 'vcyl', name: 'Aviation lamp', desc: 'AVIATION LAMP (' + opts.aviationLamp + ')', th, u: rT + 0.150, z0: H + 0.1, z1: H + 0.25, od: 0.12, id: 0 }] });
    // junction boxes JB-1 near the base and JB-2 at the top platform, 30° from the ladder
    const pieces = [];
    for (const [name, v] of [['JB-1', topPl * 1000 + ACC.jb.jb1], ['JB-2', plats.length ? plats[0].el * 1000 + ACC.jb.jb2 : H * 1000 - 500]]) {
      if (v >= H * 1000) continue;
      const z = v / 1000, rs = rAt(z), th = rel(aL + 30);
      pieces.push({ k: 'slab', name: name + ' plate', desc: 'PLATE 150 x 350 x 3 THK', th, v0: -0.075, v1: 0.075, poly: [[rs, z - 0.175], [rs + 0.003, z - 0.175], [rs + 0.003, z + 0.175], [rs, z + 0.175]] });
      pieces.push({ k: 'slab', name: name + ' box', desc: 'JUNCTION BOX 100 x 100 x 75', th, v0: -0.05, v1: 0.05, poly: [[rs + 0.003, z - 0.05], [rs + 0.078, z - 0.05], [rs + 0.078, z + 0.05], [rs + 0.003, z + 0.05]] });
    }
    if (pieces.length) out.push({ part: 'Junction boxes', desc: 'Junction boxes JB-1 and JB-2 on mounting plates', z0: Math.min(...pieces.map((q) => q.poly[0][1])), z1: Math.max(...pieces.map((q) => q.poly[2][1])), pieces });
  }
  return out;
}


const api = { ACC, ANGLES, LAMP, canopyGeom, accessoryParts };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.VedaAccessories = api;
})(typeof window !== 'undefined' ? window : this);
