/* Stack Studio - chimney accessories (Veda standard, A26 1071 Alt1): sizes, canopy geometry and the pieces that make
 * the manhole, sampling port, canopy, lightning arrester, aviation lamp and junction boxes in the 3D models.
 * Shared by the manufacturing drawing (compose.js, Node), the SOLIDWORKS data file (main.js) and the page's 3D view
 * (inlined by assemble.py; exposed there as window.VedaAccessories). */
(function (root) {
'use strict';
// Accessory orientation (Veda's usual values, A26 1071 notes 5, 8, 9 and plan); not yet design inputs.
const ANGLES = { ladder: 0, lightningArrester: 120, samplingPort: 250, samplingPort2: 160, manhole: 270, drain: 180 };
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
 *   cut:  a round hole along the radial line th (sideways v, elevation z) through what lies from r0 to r0 + len
 *   rad pieces may sit sideways (v) and may be hexagons (id < 0: -id across flats, od the hole, 0 = solid)
 * Not modelled yet: the opening in the shell behind the manhole, gaskets, cables. */
// M16 bolt set along the radial line th (A26 1071: M16 x 50, IS 1363 / 1364 / 2016): hex head outside rHead, shank
// inwards, washer and nut behind the plate whose inner face is rNut. v sideways, z elevation (m).
function boltSet(th, v, z, rHead, rNut, tag) {
  const L = 0.050, hd = 0.010, af = 0.024, nh = 0.013, w = 0.003;
  return [
    { k: 'rad', name: tag + ' bolt head', desc: 'BOLT M16 x 50 LG. (IS 1363) - head', th, z, v, r0: rHead, len: hd, od: 0, id: -af },
    { k: 'rad', name: tag + ' bolt', desc: 'BOLT M16 x 50 LG. (IS 1363)', th, z, v, r0: rHead - L, len: L, od: 0.016, id: 0 },
    { k: 'rad', name: tag + ' washer', desc: 'WASHER M16 (IS 2016), OD 30 x 3 THK', th, z, v, r0: rNut - w, len: w, od: 0.030, id: 0.017 },
    { k: 'rad', name: tag + ' nut', desc: 'NUT M16 (IS 1364), 24 A/F x 13', th, z, v, r0: rNut - w - nh, len: nh, od: 0.016, id: -af }];
}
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
    // door flats ISF 75 x 12 welded on the frame's outer end (SR 32: 2 x 662, SR 32A: 2 x 400), door bolted on them
    // with 8 M16 bolts on 2 x 246 / 2 x 296, handle 20 NB on the door (A26 1071 details)
    const fl = 0.075, rf = r1 + t, rc = rf + t, pieces = [
      { k: 'slab', name: 'Manhole side plate', desc: 'PLATE 150 x 662 x 12 THK', th, v0: w2, v1: w2 + t, poly: box(r0s, r1, zc - fh2, zc + fh2) },
      { k: 'slab', name: 'Manhole side plate', desc: 'PLATE 150 x 662 x 12 THK', th, v0: -w2 - t, v1: -w2, poly: box(r0s, r1, zc - fh2, zc + fh2) },
      { k: 'slab', name: 'Manhole top plate', desc: 'PLATE 150 x 400 x 12 THK', th, v0: -w2, v1: w2, poly: box(r0t, r1, zc + h2, zc + h2 + t) },
      { k: 'slab', name: 'Manhole top plate', desc: 'PLATE 150 x 400 x 12 THK', th, v0: -w2, v1: w2, poly: box(r0t, r1, zc - h2 - t, zc - h2) },
      { k: 'slab', name: 'Manhole door flat', desc: 'FLAT ISF 75 x 12 THK x 662 LG. (SR 32)', th, v0: fw2 - fl, v1: fw2, poly: box(r1, rf, zc - fh2, zc + fh2) },
      { k: 'slab', name: 'Manhole door flat', desc: 'FLAT ISF 75 x 12 THK x 662 LG. (SR 32)', th, v0: -fw2, v1: -fw2 + fl, poly: box(r1, rf, zc - fh2, zc + fh2) },
      { k: 'slab', name: 'Manhole door flat 2', desc: 'FLAT ISF 75 x 12 THK x 400 LG. (SR 32A)', th, v0: -w2, v1: w2, poly: box(r1, rf, zc + fh2 - fl, zc + fh2) },
      { k: 'slab', name: 'Manhole door flat 2', desc: 'FLAT ISF 75 x 12 THK x 400 LG. (SR 32A)', th, v0: -w2, v1: w2, poly: box(r1, rf, zc - fh2, zc - fh2 + fl) },
      { k: 'slab', name: 'Manhole cover', desc: 'COVER PLATE 662 x 562 x 12 THK, 8 holes Ø' + M.hole, th, v0: -fw2, v1: fw2, poly: box(rf, rc, zc - fh2, zc + fh2) }];
    const holes = [];
    for (const hx of [-M.px, 0, M.px]) for (const hy of [-M.py, 0, M.py]) if (hx || hy) holes.push([hx / 1000, zc + hy / 1000]);
    for (const [v, z] of holes) pieces.push({ k: 'cut', name: 'Manhole bolt hole', desc: 'HOLE Ø' + M.hole, th, z, v, r0: r1, len: 2 * t, od: M.hole / 1000, id: 0 });
    for (const [v, z] of holes) pieces.push(...boltSet(th, v, z, rc, r1, 'Manhole'));
    // handle: 20 NB (M) pipe, legs 100 out from the door, 700 between them
    const Hd = ACC.handle, pod = 0.0269, pid = pod - 2 * 0.0026, hu = rc + Hd.leg / 1000 - pod / 2;
    for (const sg of [-1, 1]) pieces.push({ k: 'rad', name: 'Manhole handle leg', desc: 'PIPE 20 NB (M), handle leg', th, z: zc + sg * (Hd.c / 2000 - pod / 2), r0: rc, len: hu - rc - pod / 2, od: pod, id: pid });
    pieces.push({ k: 'vcyl', name: 'Manhole handle', desc: 'PIPE 20 NB (M) x ' + Hd.L + ' LG. (handle)', th, u: hu, z0: zc - Hd.c / 2000, z1: zc + Hd.c / 2000, od: pod, id: pid });
    out.push({ part: 'Manhole', desc: 'Manhole 400 x 500 with bolted door 562 x 662 x 12, 8 x M16 (A26 1071)', z0: zc - fh2, z1: zc + fh2, pieces });
  }
  // sampling ports: 100 NB pipe through the shell, flange and blind 216 x 10 with 4 x M16 on PCD 178 (A26 1071);
  // two ports at the top platform, 90° apart
  {
    const z = (plats.length ? plats[0].el * 1000 + Sp.aboveDeck : H * 1000 - Sp.aboveDeck) / 1000;
    if (z < H) {
      const rs = rAt(z), pr = Sp.proj / 1000, pl = Sp.pipeL / 1000, tf = Sp.t / 1000, gk = Sp.gasket / 1000;
      const pieces = [];
      [opts.angles.samplingPort, opts.angles.samplingPort2].forEach((ang, i) => {
        const th = rel(ang), rF = rs + pr - tf, rB = rs + pr + gk, tag = 'Sampling' + (i ? ' 2' : '');
        pieces.push({ k: 'rad', name: 'Sampling pipe', desc: '100 NB (H) PIPE x ' + Sp.pipeL + ' LG.', th, z, r0: rs + pr - pl, len: pl, od: Sp.pipeOd / 1000, id: (Sp.pipeOd - 2 * Sp.pipeT) / 1000 });
        pieces.push({ k: 'rad', name: 'Sampling flange', desc: 'PLATE OD ' + Sp.od + ' x ID ' + Sp.bore + ' x 10 THK, ' + Sp.n + ' holes Ø' + Sp.hole + ' on PCD ' + Sp.pcd, th, z, r0: rF, len: tf, od: Sp.od / 1000, id: Sp.bore / 1000 });
        pieces.push({ k: 'rad', name: 'Sampling blind', desc: 'PLATE Ø' + Sp.od + ' x 10 THK, ' + Sp.n + ' holes Ø' + Sp.hole + ' on PCD ' + Sp.pcd, th, z, r0: rB, len: tf, od: Sp.od / 1000, id: 0 });
        const bolts = [];
        for (let j = 0; j < Sp.n; j++) { const a2 = Math.PI / Sp.n + 2 * Math.PI * j / Sp.n; bolts.push([Sp.pcd / 2000 * Math.cos(a2), z + Sp.pcd / 2000 * Math.sin(a2)]); }
        for (const [v, zz] of bolts) {
          pieces.push({ k: 'cut', name: tag + ' flange hole', desc: 'HOLE Ø' + Sp.hole, th, z: zz, v, r0: rF, len: tf, od: Sp.hole / 1000, id: 0 });
          pieces.push({ k: 'cut', name: tag + ' blind hole', desc: 'HOLE Ø' + Sp.hole, th, z: zz, v, r0: rB, len: tf, od: Sp.hole / 1000, id: 0 });
        }
        for (const [v, zz] of bolts) pieces.push(...boltSet(th, v, zz, rB + tf, rF, tag));
      });
      out.push({ part: 'Sampling port', desc: "Sampling ports 'D' (2 nos, 90° apart), 100 NB with bolted blind flange", z0: z - Sp.od / 2000, z1: z + Sp.od / 2000, pieces });
    }
  }
  // drain: 10 THK drain plate inside the shell just above the top plate (OD = bottom ID - 30), and the drain nozzle
  // at 180° 137 above the top plate: 40 NB barrel nipple 300 LG with sockets and a plug (A26 1071)
  {
    const zb = dd.zones.slice().sort((p, q) => p.elBottom - q.elBottom)[0];
    const zN = topPl + ACC.drain.above / 1000, zP = zN - 0.0242 - 0.012;
    const Dd = rAt(zP + 0.010) - zb.t / 1000 - ACC.drain.less / 2000;   // inside the shell where the plate sits (drawing: bottom ID - 30)
    const th = rel(opts.angles.drain), rs = rAt(zN), nod = 0.0483, nid = nod - 2 * 0.00368;
    out.push({ part: 'Drain', desc: 'Drain plate and 40 NB drain nozzle', z0: zP, z1: zN + 0.03, pieces: [
      { k: 'rev', name: 'Drain plate', desc: 'DRAIN PLATE OD ' + Math.round(Dd * 2000) + ' x 10 THK', poly: [[0, zP], [Dd, zP], [Dd, zP + 0.010], [0, zP + 0.010]] },
      { k: 'rad', name: 'Drain nipple', desc: 'BARREL NIPPLE 40 NB x BSP(M) x 300 LG. (IS 1239)', th, z: zN, r0: rs, len: 0.300, od: nod, id: nid },
      { k: 'rad', name: 'Drain socket', desc: 'SOCKET 1 1/2" BSP(F)', th, z: zN, r0: rs, len: 0.040, od: 0.060, id: nod },
      { k: 'rad', name: 'Drain socket', desc: 'SOCKET 1 1/2" BSP(F)', th, z: zN, r0: rs + 0.260, len: 0.040, od: 0.060, id: nod },
      { k: 'rad', name: 'Drain plug', desc: 'PLUG 1 1/2" BSP(M), 55 A/F', th, z: zN, r0: rs + 0.300, len: 0.020, od: 0, id: -0.055 }] });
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
    // air terminal: Ø25 rod clamped to the shell top by two 50 x 6 brackets, rising 1 m above the canopy apex, with a
    // crown of 4 spikes Ø12 x 300 (multi-point air terminal); earth strip down the shell on insulators
    const rT = rAt(H), uR = rT + 0.080, zTop = H + cg.apex / 1000 + 1.0, sp = 0.040, dth = Math.atan(sp / uR) * 180 / Math.PI;
    const pieces = [{ k: 'slab', name: 'Earth strip', desc: 'G.I. STRIP 25 x 3 THK', th, v0: -0.0125, v1: 0.0125, poly: inner.concat(outer) },
      { k: 'vcyl', name: 'LA rod', desc: 'AIR TERMINAL ROD Ø25 (COPPER / G.I.)', th, u: uR, z0: H - 0.35, z1: zTop, od: 0.025, id: 0 },
      { k: 'vcyl', name: 'LA spike', desc: 'SPIKE Ø12 x 300 LG.', th, u: uR + sp, z0: zTop - 0.25, z1: zTop + 0.05, od: 0.012, id: 0 },
      { k: 'vcyl', name: 'LA spike', desc: 'SPIKE Ø12 x 300 LG.', th, u: uR - sp, z0: zTop - 0.25, z1: zTop + 0.05, od: 0.012, id: 0 },
      { k: 'vcyl', name: 'LA spike', desc: 'SPIKE Ø12 x 300 LG.', th: th + dth, u: Math.hypot(uR, sp), z0: zTop - 0.25, z1: zTop + 0.05, od: 0.012, id: 0 },
      { k: 'vcyl', name: 'LA spike', desc: 'SPIKE Ø12 x 300 LG.', th: th - dth, u: Math.hypot(uR, sp), z0: zTop - 0.25, z1: zTop + 0.05, od: 0.012, id: 0 }];
    for (const zc of [H - 0.30, H - 0.08])
      pieces.push({ k: 'slab', name: 'LA clamp bracket', desc: 'FLAT 50 x 6 THK (rod clamp)', th, v0: -0.025, v1: 0.025, poly: [[rT, zc], [uR - 0.0125, zc], [uR - 0.0125, zc + 0.006], [rT, zc + 0.006]] });
    for (let v = topPl * 1000 + ACC.insul.first; v < H * 1000 - 400; v += ACC.insul.pitch) {
      const z = v / 1000, rs = rAt(z);
      pieces.push({ k: 'slab', name: 'Insulator bracket', desc: 'ISMC 100 x 50 x 50 LG. (insulator)', th, v0: -0.025, v1: 0.025, poly: [[rs, z - 0.025], [rs + 0.040, z - 0.025], [rs + 0.040, z + 0.025], [rs, z + 0.025]] });
    }
    out.push({ part: 'Lightning arrester', desc: 'Lightning arrester (multi-point air terminal), earth strip and insulators', z0: za, z1: zTop + 0.05, pieces });
  }
  if (opts.aviationLamp) {
    // aviation lamp on a 50 x 6 bracket at the top (drawn on the right of the elevation: 180°)
    const th = rel(180), rT = rAt(H), zb = H - 0.45;
    // obstruction light on an ISA 50 x 50 x 6 bracket 300 out from the shell with a 6 THK gusset, Ø200 x 10 mounting
    // plate, lamp body Ø150 and dome (ICAO low-intensity type)
    const ue = rT + 0.300, zt = zb + 0.006;
    out.push({ part: 'Aviation lamp', desc: 'Aviation obstruction lamp (' + opts.aviationLamp + ') on bracket', z0: zb - 0.25, z1: zt + 0.010 + 0.24, pieces: [
      { k: 'slab', name: 'Lamp bracket leg', desc: 'ISA 50 x 50 x 6 (horizontal leg)', th, v0: -0.025, v1: 0.025, poly: [[rT, zb], [ue, zb], [ue, zt], [rT, zt]] },
      { k: 'slab', name: 'Lamp bracket web', desc: 'ISA 50 x 50 x 6 (vertical leg)', th, v0: -0.003, v1: 0.003, poly: [[rT, zb - 0.044], [ue, zb - 0.044], [ue, zb], [rT, zb]] },
      { k: 'slab', name: 'Lamp bracket gusset', desc: 'PLATE 6 THK (gusset 200 x 200)', th, v0: 0.003, v1: 0.009, poly: [[rT, zb - 0.244], [rT + 0.2, zb - 0.044], [rT, zb - 0.044]] },
      { k: 'vcyl', name: 'Lamp mounting plate', desc: 'PLATE Ø200 x 10 THK', th, u: ue - 0.1, z0: zt, z1: zt + 0.010, od: 0.2, id: 0 },
      { k: 'vcyl', name: 'Aviation lamp', desc: 'AVIATION OBSTRUCTION LAMP (' + opts.aviationLamp + '), body Ø150', th, u: ue - 0.1, z0: zt + 0.010, z1: zt + 0.150, od: 0.15, id: 0 },
      { k: 'vcyl', name: 'Aviation lamp dome', desc: 'LAMP DOME Ø110 (red)', th, u: ue - 0.1, z0: zt + 0.150, z1: zt + 0.240, od: 0.11, id: 0 }] });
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
