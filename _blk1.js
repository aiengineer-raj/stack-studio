
"use strict";
var Engine = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/engine/index.ts
  var engine_exports = {};
  __export(engine_exports, {
    ACI: () => ACI,
    BOLT_GRADES: () => BOLT_GRADES,
    COMMERCIAL_PLATES: () => COMMERCIAL_PLATES,
    CONCRETE_GRADES: () => CONCRETE_GRADES,
    CV_K: () => CV_K,
    CV_VALUES: () => CV_VALUES,
    DIST_XH: () => DIST_XH,
    DM_FIXED: () => DM_FIXED,
    DM_PILE: () => DM_PILE,
    DV_FIXED: () => DV_FIXED,
    DV_PILE: () => DV_PILE,
    DxfWriter: () => DxfWriter,
    ENGINE_CHANGELOG: () => ENGINE_CHANGELOG,
    ENGINE_DATE: () => ENGINE_DATE,
    ENGINE_VERSION: () => ENGINE_VERSION,
    E_STEEL: () => E_STEEL,
    FILE_VERSION: () => FILE_VERSION,
    G_ACCEL: () => G_ACCEL,
    K1_LIVES: () => K1_LIVES,
    K1_TABLE: () => K1_TABLE,
    K1_VB_COLS: () => K1_VB_COLS,
    K2_BY_TERRAIN: () => K2_BY_TERRAIN,
    K2_HEIGHTS: () => K2_HEIGHTS,
    KT_TEMPS: () => KT_TEMPS,
    KT_VALUES: () => KT_VALUES,
    MKS: () => MKS,
    PRIMARY_CASES: () => PRIMARY_CASES,
    SA_1984_T: () => SA_1984_T,
    SA_1984_VALUE: () => SA_1984_VALUE,
    SHAPE_FACTOR_PRESETS: () => SHAPE_FACTOR_PRESETS,
    STEEL_GRADES: () => STEEL_GRADES,
    THREAD_PITCH: () => THREAD_PITCH,
    Z0_BY_TERRAIN: () => Z0_BY_TERRAIN,
    ZONE_FACTORS: () => ZONE_FACTORS,
    acrossWind: () => acrossWind,
    activeCombinations: () => activeCombinations,
    areaAveragingKa: () => areaAveragingKa,
    assembleCase: () => assembleCase,
    autoFlareHeight: () => autoFlareHeight,
    baseDesign: () => baseDesign,
    baseGeometry: () => baseGeometry,
    baseRingCoefficients: () => baseRingCoefficients,
    billOfMaterials: () => billOfMaterials,
    boltSchedule: () => boltSchedule,
    brand: () => brand,
    buildSegments: () => buildSegments,
    buildSheets: () => buildSheets,
    buildZones: () => buildZones,
    cantilever: () => cantilever,
    codeFloorThickness: () => codeFloorThickness,
    coefficientCv: () => coefficientCv,
    comboAxial: () => comboAxial,
    comboExpression: () => comboExpression,
    comboMoment: () => comboMoment,
    comboShear: () => comboShear,
    compareStrakeOptions: () => compareStrakeOptions,
    strakeLayout: () => strakeLayout,
    stairLayout: () => stairLayout,
    computeLoads: () => computeLoads,
    countBySeverity: () => countBySeverity,
    curvature: () => curvature,
    defaultAssumptions: () => defaultAssumptions,
    defaultCombinations: () => defaultCombinations,
    defaultInput: () => defaultInput,
    defaultOptimiseOptions: () => defaultOptimiseOptions,
    deflections: () => deflections,
    deleteDesign: () => deleteDesign,
    designPressures: () => designPressures,
    developAll: () => developAll,
    developZone: () => developZone,
    fileName: () => fileName,
    flangeDesign: () => flangeDesign,
    flangeRingMassKg: () => flangeRingMassKg,
    flareHeight: () => flareHeight,
    fromFile: () => fromFile,
    gamma1: () => gamma1,
    generateFabricationDrawing: () => generateFabricationDrawing,
    drawingData: () => drawingData,
    generateTowerGA: () => generateTowerGA,
    gustFactor: () => gustFactor,
    interp: () => interp,
    k2Gust: () => k2Gust,
    k2HourlyMean: () => k2HourlyMean,
    lateralForceComponents: () => lateralForceComponents,
    lateralForces: () => lateralForces,
    listDesigns: () => listDesigns,
    lumpedMasses: () => lumpedMasses,
    minimumFlareBottomId: () => minimumFlareBottomId,
    modalAnalysis: () => modalAnalysis,
    momentFactorDm: () => momentFactorDm,
    naturalFrequency: () => naturalFrequency,
    odAtElevation: () => odAtElevation,
    openDesign: () => openDesign,
    optimiseBaseChair: () => optimiseBaseChair,
    optimiseAnchorBolts: () => optimiseAnchorBolts,
    optimiseFlanges: () => optimiseFlanges,
    optimiseThicknesses: () => optimiseThicknesses,
    plateMomentCoefficients: () => plateMomentCoefficients,
    platformArea: () => platformArea,
    projectedArea: () => projectedArea,
    reconcileBom: () => reconcileBom,
    setProgress: () => (fn) => { progressHook = typeof fn === "function" ? fn : null; },
    resolveBasePartsWeight: () => resolveBasePartsWeight,
    riskCoefficientK1: () => riskCoefficientK1,
    sanitizeDxfText: () => sanitizeDxfText,
    saveDesign: () => saveDesign,
    seismicLoads: () => seismicLoads,
    shearFactorDv: () => shearFactorDv,
    shellInertia: () => shellInertia,
    snapToPlate: () => snapToPlate,
    solve: () => solve,
    spectralAcceleration: () => spectralAcceleration,
    spectralAcceleration1984: () => spectralAcceleration1984,
    stabilityCheck: () => stabilityCheck,
    sumLoads: () => sumLoads,
    temperatureFactorKtReference: () => temperatureFactorKtReference,
    threadPitch: () => threadPitch,
    toFile: () => toFile,
    topDeflection: () => topDeflection,
    units: () => units,
    validate: () => validate,
    towerAnalysis: () => towerAnalysis,
    staadFile: () => staadFile,
    towerSectionList: () => towerSectionList,
    towerSection: () => towerSection,
    towerEdgeKey: () => towerEdgeKey,
    buildTower: () => buildTower,
    frameAnalyse: () => frameAnalyse,
    defaultTower: () => defaultTower,
    defaultGuyed: () => defaultGuyed,
    guyedConfig: () => guyedConfig,
    guyedAnalysis: () => guyedAnalysis,
    optimiseGuys: () => optimiseGuys,
    ropeProps: () => ropeProps,
    ROPE_CLASSES: () => ROPE_CLASSES,
    ROPE_TERMINATIONS: () => ROPE_TERMINATIONS,
    fitTowerToStack: () => fitTowerToStack,
    optimiseTower: () => optimiseTower,
    towerLadderPosition: () => towerLadderPosition,
    memberCheckWS: () => memberCheckWS,
    memberCheckLS: () => memberCheckLS,
    weldSchedule: () => weldSchedule,
    windFactors: () => windFactors
  });

  // src/engine/tables.ts
  function interp(x, xs, ys) {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[xs.length - 1]) return ys[ys.length - 1];
    let i = 0;
    while (i < xs.length - 2 && xs[i + 1] < x) i += 1;
    const t = (x - xs[i]) / (xs[i + 1] - xs[i]);
    return ys[i] + t * (ys[i + 1] - ys[i]);
  }
  var K2_HEIGHTS = [10, 15, 20, 30, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500];
  var K2_BY_TERRAIN = {
    1: [1.05, 1.09, 1.12, 1.15, 1.2, 1.26, 1.3, 1.32, 1.34, 1.35, 1.35, 1.35, 1.35, 1.35],
    2: [1, 1.05, 1.07, 1.12, 1.17, 1.24, 1.28, 1.3, 1.32, 1.34, 1.35, 1.35, 1.35, 1.35],
    3: [0.91, 0.97, 1.01, 1.06, 1.12, 1.2, 1.24, 1.27, 1.29, 1.31, 1.32, 1.34, 1.35, 1.35],
    4: [0.8, 0.8, 0.8, 0.97, 1.1, 1.2, 1.24, 1.27, 1.28, 1.3, 1.31, 1.32, 1.33, 1.34]
  };
  function k2Gust(zMid, terrain) {
    return interp(Math.min(Math.max(zMid, 10), 500), K2_HEIGHTS, K2_BY_TERRAIN[terrain]);
  }
  var K1_LIVES = [5, 25, 50, 100];
  var K1_VB_COLS = [33, 39, 44, 47, 50, 55];
  var K1_TABLE = [
    [0.82, 0.76, 0.73, 0.71, 0.7, 0.67],
    [0.94, 0.92, 0.91, 0.9, 0.9, 0.89],
    [1, 1, 1, 1, 1, 1],
    [1.05, 1.06, 1.07, 1.07, 1.08, 1.08]
  ];
  function riskCoefficientK1(vb, designLife) {
    const nearestIdx = (arr, v) => arr.reduce((best, x, i) => Math.abs(x - v) < Math.abs(arr[best] - v) ? i : best, 0);
    const row = K1_LIVES.includes(designLife) ? K1_LIVES.indexOf(designLife) : nearestIdx(K1_LIVES, designLife);
    return K1_TABLE[row][nearestIdx(K1_VB_COLS, vb)];
  }
  var Z0_BY_TERRAIN = { 1: 2e-3, 2: 0.02, 3: 0.2, 4: 2 };
  function k2HourlyMean(z, terrain) {
    const z0 = Z0_BY_TERRAIN[terrain];
    return 0.1423 * Math.log(z / z0) * Math.pow(z0, 0.0706);
  }
  var ZONE_FACTORS = { II: 0.1, III: 0.16, IV: 0.24, V: 0.36 };
  var SA_1984_T = [
    0,
    0.0273,
    0.06,
    0.1,
    0.1227,
    0.2,
    0.3,
    0.4,
    0.5,
    0.577,
    0.7,
    0.9,
    1.2,
    1.5,
    2,
    2.5,
    3
  ];
  var SA_1984_VALUE = [
    0,
    0.093,
    0.165,
    0.196,
    0.204,
    0.2,
    0.19,
    0.18,
    0.174,
    0.17,
    0.16,
    0.14,
    0.115,
    0.098,
    0.078,
    0.066,
    0.058
  ];
  var spectralAcceleration1984 = (T) => interp(T, SA_1984_T, SA_1984_VALUE);
  var CV_K = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50];
  var CV_VALUES = [1.02, 1.12, 1.19, 1.25, 1.3, 1.35, 1.39, 1.43, 1.47, 1.5];
  var coefficientCv = (lambda) => lambda >= 50 ? 1.5 : interp(lambda, CV_K, CV_VALUES);
  var DIST_XH = [0, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.95, 1];
  var DM_FIXED = [0, 0.09, 0.13, 0.18, 0.22, 0.27, 0.32, 0.39, 0.48, 0.6, 0.77, 0.88, 1];
  var DM_PILE = [0, 0.11, 0.16, 0.22, 0.28, 0.33, 0.38, 0.45, 0.54, 0.65, 0.8, 0.89, 1];   // IS 1893 (Part 4):2015 Table 11, pile foundation, x/h = 0.9 -> 0.80
  var DV_FIXED = [0, 0.28, 0.42, 0.64, 0.83, 1, 1, 1, 1, 1, 1, 1, 1];
  var DV_PILE = [0, 0.14, 0.19, 0.26, 0.31, 0.35, 0.4, 0.46, 0.54, 0.65, 0.8, 0.89, 1];
  function momentFactorDm(xOverH, foundation) {
    if (foundation === "Raft on Soil") return 0.6 * Math.sqrt(xOverH) + 0.4 * Math.pow(xOverH, 4);
    return interp(xOverH, DIST_XH, foundation === "Pile Foundation" ? DM_PILE : DM_FIXED);
  }
  function shearFactorDv(xOverH, foundation) {
    if (foundation === "Raft on Soil") return 1.1 * Math.sqrt(xOverH) - 0.75 * xOverH + 0.65 * Math.pow(xOverH, 4);
    return interp(xOverH, DIST_XH, foundation === "Pile Foundation" ? DV_PILE : DV_FIXED);
  }
  var KT_TEMPS = [200, 250, 300, 350, 400];
  var KT_VALUES = [1, 0.75, 0.67, 0.6, 0.5];
  var temperatureFactorKtReference = (tempC) => tempC <= 200 ? 1 : interp(tempC, KT_TEMPS, KT_VALUES);
  var STEEL_GRADES = { E165: 1683, E250: 2551, E300: 3061, E350: 3571 };
  // Class 4.6: IS 800:1984 Table 8.1, bolts in clearance holes: 120 MPa tension, 80 MPa shear (1223 / 815 kg/cm2).
  var BOLT_GRADES = {
    "4.6": { tensile: 1223, shear: 815 },
    "4.8": { tensile: 1458, shear: 972 },   // IS 800:1984 cl 8.9.4.3: 4.6 values x 280/235 (143 / 95 MPa)
    "8.8": { tensile: 2916, shear: 1943 }   // IS 800:1984 cl 8.9.4.3: 4.6 values x 560/235 (286 / 190.6 MPa)
  };
  var E_STEEL = 2e6;
  var G_ACCEL = 980;
  var BY_102_K = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6];
  var BY_102_CC = [0.6, 0.852, 1.049, 1.218, 1.37, 1.51, 1.64, 1.765, 1.884, 2, 2.113, 2.224];
  var BY_102_CT = [3.008, 2.887, 2.772, 2.661, 2.551, 2.442, 2.333, 2.224, 2.113, 2, 1.884, 1.765];
  var BY_102_Z = [0.49, 0.48, 0.469, 0.459, 0.448, 0.438, 0.427, 0.416, 0.404, 0.393, 0.381, 0.369];
  var BY_102_J = [0.76, 0.766, 0.771, 0.776, 0.779, 0.781, 0.783, 0.784, 0.785, 0.786, 0.785, 0.784];
  var baseRingCoefficients = (k) => ({
    Cc: interp(k, BY_102_K, BY_102_CC),
    Ct: interp(k, BY_102_K, BY_102_CT),
    z: interp(k, BY_102_K, BY_102_Z),
    j: interp(k, BY_102_K, BY_102_J)
  });
  var BY_106_R = [1, 1.2, 1.4, 1.6, 1.8, 2, 100];
  var BY_106_G1 = [0.565, 0.35, 0.211, 0.125, 0.073, 0.042, 0];
  var gamma1 = (ratio) => interp(ratio, BY_106_R, BY_106_G1);
  var BY_103_R = [0, 0.333, 0.5, 0.667, 1, 1.5, 2, 3, 100];
  var BY_103_MX = [0, 78e-4, 0.0293, 0.0558, 0.0972, 0.123, 0.131, 0.133, 0.133];
  var BY_103_MY = [-0.5, -0.428, -0.319, -0.227, -0.119, -0.124, -0.125, -0.125, -0.125];
  var plateMomentCoefficients = (lOverB) => ({
    mx: interp(lOverB, BY_103_R, BY_103_MX),
    my: interp(lOverB, BY_103_R, BY_103_MY)
  });
  var CONCRETE_GRADES = {
    M15: { allowableCompressive: 40, bond: 6, modularRatio: 18 },
    M20: { allowableCompressive: 50, bond: 6, modularRatio: 13 },
    M25: { allowableCompressive: 60, bond: 7, modularRatio: 10 },
    M30: { allowableCompressive: 70, bond: 8, modularRatio: 9 },
    M35: { allowableCompressive: 80, bond: 9, modularRatio: 8 }
  };
  var THREAD_PITCH = {
    16: 2,
    20: 2.5,
    24: 3,
    27: 3,
    30: 3.5,
    33: 3.5,
    36: 4,
    39: 4,
    42: 4.5,
    45: 4.5,
    48: 5,
    52: 5,
    56: 5.5,
    60: 5.5,
    64: 6
  };
  function threadPitch(nominalDia) {
    if (THREAD_PITCH[nominalDia]) return THREAD_PITCH[nominalDia];
    const keys = Object.keys(THREAD_PITCH).map(Number);
    const nearest = keys.reduce((b, v) => Math.abs(v - nominalDia) < Math.abs(b - nominalDia) ? v : b, keys[0]);
    return THREAD_PITCH[nearest];
  }

  // src/engine/geometry.ts
  var round = (v, d = 0) => {
    const f2 = Math.pow(10, d);
    return Math.round(v * f2) / f2;
  };
  function autoFlareHeight(input) {
    const { totalHeight, topId } = input.geometry;
    const lined = input.allowances.liningDensity > 0;
    return round(Math.max(totalHeight / 3, totalHeight - (lined ? 25 : 20) * (topId / 1e3)), 2);
  }
  function codeFloorThickness(diameterMm, input) {
    return round(Math.max(6, diameterMm / 498), 1);
  }
  function minimumFlareBottomId(input) {
    const { topId } = input.geometry;
    const t = codeFloorThickness(topId, input);
    const topOd = topId + 2 * t;
    const guess = 1.6 * topOd;
    return round(guess - 2 * codeFloorThickness(guess, input), 0);
  }
  var flareHeight = (input) => input.geometry.flareHeightOverride ?? autoFlareHeight(input);
  function buildZones(input) {
    const { totalHeight, topId, flareBottomId, zoneOverrides } = input.geometry;
    const flareH = flareHeight(input);
    const cylH = Math.max(totalHeight - flareH, 0);
    const flareStartEl = flareH;
    const idAtElevation = (el2) => {
      if (flareH <= 0) return topId;
      const clamped = Math.min(Math.max(el2, 0), flareStartEl);
      return topId + (flareBottomId - topId) * ((flareStartEl - clamped) / flareH);
    };
    const nCyl = cylH > 0 ? Math.max(1, Math.round(input.geometry.cylindricalZones || 1)) : 0;
    const nCone = flareH > 0 ? Math.max(1, Math.round(input.geometry.conicalZones || 1)) : 0;
    const cylEach = nCyl > 0 ? cylH / nCyl : 0;
    const coneEach = nCone > 0 ? flareH / nCone : 0;
    const zones = [];
    let cum = 0;
    for (let i = 1; i <= nCyl + nCone; i += 1) {
      const isCyl = i <= nCyl;
      const override = zoneOverrides[i - 1] ?? {};
      let length;
      if (isCyl) {
        length = i === nCyl ? round(cylH - cum, 4) : round(cylEach, 3);
      } else {
        const coneCum = cum - cylH;
        length = i - nCone === nCyl ? round(flareH - coneCum, 4) : round(coneEach, 3);
      }
      if (override.length !== void 0) length = override.length;
      if (length <= 0) continue;
      const elTopNow = totalHeight - cum;
      const elBottomNow = totalHeight - cum - length;
      const zTop = idAtElevation(elTopNow);
      const zBot = idAtElevation(elBottomNow);
      const floor = codeFloorThickness(zBot, input);
      zones.push({
        index: i,
        type: isCyl ? "cyl" : "cone",
        length,
        topId: zTop,
        bottomId: zBot,
        thickness: override.thickness ?? floor,
        codeFloorThickness: floor,
        governingThickness: override.thickness ?? floor,
        status: "PASS",
        elTop: totalHeight - cum,
        elBottom: totalHeight - cum - length
      });
      cum += length;
    }
    const total = zones.reduce((s, z) => s + z.length, 0);
    const residue = round(totalHeight - total, 4);
    if (Math.abs(residue) > 1e-6 && zones.length) {
      const last = zones[zones.length - 1];
      last.length = round(last.length + residue, 4);
    }
    let el = totalHeight;
    for (const z of zones) {
      z.elTop = round(el, 4);
      el -= z.length;
      z.elBottom = round(el, 4);
    }
    return zones;
  }
  function buildSegments(input, zones) {
    const { totalHeight } = input.geometry;
    const { corrosionInternal, corrosionExternal } = input.materials;
    const zoneSum = zones.reduce((s, z) => s + z.length, 0);
    const n2 = Math.floor(Math.min(totalHeight, zoneSum) + 1e-9);
    const cumBottom = [];
    let acc = 0;
    for (const z of zones) {
      acc += z.length;
      cumBottom.push(acc);
    }
    const segments = [];
    for (let i = 1; i <= n2; i += 1) {
      const zi = cumBottom.filter((c) => c < i - 1e-9).length;
      const zone = zones[Math.min(zi, zones.length - 1)];
      const zoneTop = zi === 0 ? 0 : cumBottom[zi - 1];
      const f2 = (d) => zone.topId + (zone.bottomId - zone.topId) * (d - zoneTop) / zone.length;
      const idTop = f2(i - 1);
      const idBottom = f2(i);
      const avgId = (idTop + idBottom) / 2;
      segments.push({
        index: i,
        elTop: totalHeight - (i - 1),
        elBottom: totalHeight - i,
        zoneIndex: zone.index,
        thickness: zone.thickness,
        corrodedThickness: Math.max(zone.thickness - corrosionInternal - corrosionExternal, 0),
        idTop,
        idBottom,
        avgId,
        avgOd: avgId + 2 * zone.thickness,
        length: 1
      });
    }
    return segments;
  }
  function odAtElevation(zones, totalHeight, el) {
    let cum = 0;
    for (const z of zones) {
      const d = totalHeight - el;
      if (d <= cum + z.length + 1e-9) {
        const id = z.topId + (z.bottomId - z.topId) * (d - cum) / z.length;
        return id + 2 * z.thickness;
      }
      cum += z.length;
    }
    const last = zones[zones.length - 1];
    return last.bottomId + 2 * last.thickness;
  }

  // src/engine/loads.ts
  var overlap = (segTop, segBottom, from, to) => Math.max(0, Math.min(segTop, from) - Math.max(segBottom, to));
  function platformsIn(input, seg) {
    const eps = seg.index === 1 ? 1e-4 : 0;
    return input.geometry.platforms.filter((p) => p.el >= seg.elBottom && p.el < seg.elTop + eps);
  }
  function platformArea(input, zones, p) {
    const id = p.id ?? odAtElevation(zones, input.geometry.totalHeight, p.el) / 1e3;
    const od = p.od ?? id + 2 * 0.8;
    return Math.PI / 4 * (od * od - id * id) * (p.sweep / 360);
  }
  function computeLoads(input, zones, segments, strakes) {
    const a = input.allowances;
    const g = input.geometry;
    const density = input.materials.steelDensity * 1e3;
    return segments.map((s) => {
      const L = s.length;
      const shellUncorroded = Math.PI * ((s.avgOd - s.thickness) / 1e3) * (s.thickness / 1e3) * L * density;
      const shellCorroded = Math.PI * ((s.avgOd - s.corrodedThickness) / 1e3) * (s.corrodedThickness / 1e3) * L * density;
      const ladderStair = overlap(s.elTop, s.elBottom, g.ladderFromEl, g.ladderToEl) * a.ladderUnitWeight + overlap(s.elTop, s.elBottom, g.staircaseFromEl, g.staircaseToEl) * a.staircaseUnitWeight;
      const here = platformsIn(input, s);
      const platformSteel = here.reduce((sum, p) => sum + platformArea(input, zones, p) * a.platformUnitWeight, 0);
      const platformLive = here.reduce(
        (sum, p) => sum + platformArea(input, zones, p) * (p.type === "Service" ? a.liveLoadService : a.liveLoadLanding),
        0
      );
      const lining = a.liningDensity > 0 ? Math.PI * (s.avgId / 1e3) * (a.liningThickness / 1e3) * L * a.liningDensity : 0;
      const insulation = a.insulationDensity > 0 ? Math.PI * (s.avgOd / 1e3) * (a.insulationThickness / 1e3) * L * a.insulationDensity : 0;
      const misc = a.miscAllowance / g.totalHeight;
      const totalMass = shellUncorroded + ladderStair + platformSteel + lining + insulation + misc;
      const strakeWeight = strakes.required && s.index <= strakes.topSegments ? 3 * (strakes.widthMm / 1e3) * (a.strakeThickness / 1e3) * L * density : 0;
      return {
        shellUncorroded,
        shellCorroded,
        ladderStair,
        platformSteel,
        platformLive,
        lining,
        insulation,
        misc,
        totalMass,
        imposed: platformLive,
        strakes: strakeWeight,
        totalWithStrakes: totalMass + strakeWeight
      };
    });
  }
  var sumLoads = (loads, key) => loads.reduce((s, l) => s + l[key], 0);

  // src/engine/dynamics.ts
  function lumpedMasses(input, segments, loads) {
    const n2 = segments.length;
    const H = input.geometry.totalHeight;
    const basePartsKg = input.assumptions.assumedBasePartsKg;
    const nodes = [];
    for (let i = 1; i <= n2 + 1; i += 1) {
      const above = i === 1 ? 0 : 0.5 * (loads[i - 2]?.totalMass ?? 0);
      const below = i === n2 + 1 ? 0 : 0.5 * (loads[i - 1]?.totalMass ?? 0);
      const base = i === n2 + 1 ? basePartsKg : 0;
      nodes.push({ index: i, el: H - (i - 1), mass: above + below + base });
    }
    return nodes;
  }
  function cantilever(forces) {
    const shear = [];
    const moment = [];
    let v = 0;
    let m = 0;
    for (let i = 0; i < forces.length + 1; i += 1) {
      if (i > 0) m += shear[i - 1] * 1;
      v += forces[i] ?? 0;
      shear.push(v);
      moment.push(m);
    }
    return { shear, moment };
  }
  var shellInertia = (meanDiaCm, tCm) => Math.PI * Math.pow(meanDiaCm / 2, 3) * tCm;
  function curvature(segments, nodeMoment) {
    const phi = [];
    const x = [];
    const inertia = [];
    segments.forEach((s, i) => {
      const meanDiaCm = (s.avgOd - s.corrodedThickness) / 10;
      const tCm = s.corrodedThickness / 10;
      const I = shellInertia(meanDiaCm, tCm);
      const bmAvg = ((nodeMoment[i] ?? 0) + (nodeMoment[i + 1] ?? 0)) / 2;
      inertia.push(I);
      phi.push(I > 0 ? bmAvg * 100 / (E_ACTIVE * I) : 0);
      x.push((i + 0.5) * 100);
    });
    return { phi, x, inertia };
  }
  function deflections(field, nodeCount) {
    const out = [];
    for (let n2 = 1; n2 <= nodeCount; n2 += 1) {
      let d = 0;
      for (let s = n2 - 1; s < field.phi.length; s += 1) {
        d += field.phi[s] * 100 * (field.x[s] - (n2 - 1) * 100);
      }
      out.push(d);
    }
    return out;
  }
  function naturalFrequency(segments, nodes) {
    const shear = [];
    const nodeMoment = [];
    let v = 0;
    let m = 0;
    nodes.forEach((n2, i) => {
      if (i > 0) m += shear[i - 1] * 1;
      v += n2.mass;
      shear.push(v);
      nodeMoment.push(m);
    });
    const field = curvature(segments, nodeMoment);
    const delta = deflections(field, nodes.length);
    const sumMd = nodes.reduce((s, n2, i) => s + n2.mass * delta[i], 0);
    const sumMd2 = nodes.reduce((s, n2, i) => s + n2.mass * delta[i] * delta[i], 0);
    const f1 = sumMd2 > 0 ? 1 / (2 * Math.PI) * Math.sqrt(G_ACCEL * sumMd / sumMd2) : 0;
    const totalWeight = nodes.reduce((s, n2) => s + n2.mass, 0);
    const sumHM = nodes.reduce((s, n2) => s + n2.el * n2.mass, 0);
    return {
      f1,
      period: f1 > 0 ? 1 / f1 : 0,
      deflection: delta,
      cgHeight: totalWeight > 0 ? sumHM / totalWeight : 0,
      totalWeight,
      curvature: field,
      nodeShear: shear,
      nodeMoment,
      sumMd,
      sumMd2
    };
  }

  // src/engine/wind.ts
  var overlap2 = (top, bottom, from, to) => Math.max(0, Math.min(top, from) - Math.max(bottom, to));
  var platformsIn2 = (input, s) => input.geometry.platforms.filter((p) => p.el >= s.elBottom && p.el < s.elTop + (s.index === 1 ? 1e-4 : 0));
  function windFactors(input) {
    const w = input.wind;
    const hWind = input.geometry.totalHeight + input.geometry.baseElevation;
    const k1 = riskCoefficientK1(w.basicWindSpeed, w.designLife);
    // IS 875-3:2015 cl 6.3.3: k3 = 1.0 where the upwind slope is 3 deg or less; above that it comes from Annex C (range 1.0 to 1.36), entered by the user.
    const k3 = Number.isFinite(Number(w.k3)) && Number(w.k3) > 0 ? Number(w.k3) : 1;
    const k4 = w.cyclonic ? 1.15 : 1;
    const ks = 1;
    const k2h = k2HourlyMean(hWind, w.terrainCategory);
    return { k1, k3, k4, ks, hWind, z0: Z0_BY_TERRAIN[w.terrainCategory], vMax: w.basicWindSpeed * k1 * k2h * k3 * k4 * ks };
  }
  function projectedArea(input, segments) {
    const g = input.geometry;
    const sf = input.assumptions.shapeFactors;
    const shell = segments.reduce((s, seg) => s + seg.avgOd / 1e3 * seg.length, 0);
    return shell + sf.ladderAreaPerM * (g.ladderFromEl - g.ladderToEl) + sf.staircaseAreaPerM * (g.staircaseFromEl - g.staircaseToEl) + g.platforms.filter((p) => p.el > 0).length * sf.platformArea;
  }
  function areaAveragingKa(area) {
    if (area <= 10) return 1;
    if (area >= 100) return 0.8;
    if (area <= 25) return 1 + (0.9 - 1) * (area - 10) / 15;
    return 0.9 + (0.8 - 0.9) * (area - 25) / 75;
  }
  function designPressures(input, segments, ka, mode) {
    const f2 = windFactors(input);
    const kd = input.wind.interferenceNearby ? 0.9 : 1;
    return segments.map((s) => {
      const elMid = (s.elTop + s.elBottom) / 2;
      const k2 = mode === "gust" ? k2Gust(elMid, input.wind.terrainCategory) : k2HourlyMean(elMid, input.wind.terrainCategory);
      const vz = input.wind.basicWindSpeed * f2.k1 * k2 * f2.k3 * f2.k4;
      const pz = 0.6 * vz * vz / 9.80665;
      return { segment: s.index, elMid, k2, vz, pz, pd: pz * ka * kd };
    });
  }
  function lateralForceComponents(input, zones, segments, pd, opts = {}) {
    const sf = input.assumptions.shapeFactors;
    const g = input.geometry;
    const gain = opts.gain ?? 1;
    return segments.map((s, i) => {
      const p = pd[i];
      const straked = !!opts.strakes?.required && s.index <= (opts.strakes?.topSegments ?? 0);
      const shellCf = opts.uniform ?? (straked ? sf.shellStraked : sf.shellPlain);
      const dia = s.avgOd / 1e3 * (straked ? sf.strakedDiameterFactor : 1);
      const shell = p * shellCf * dia * s.length;
      const ladderCf = opts.uniform ?? sf.ladder;
      const stairCf = opts.uniform ?? sf.staircase;
      const ladder = p * ladderCf * sf.ladderAreaPerM * overlap2(s.elTop, s.elBottom, g.ladderFromEl, g.ladderToEl) + p * stairCf * sf.staircaseAreaPerM * overlap2(s.elTop, s.elBottom, g.staircaseFromEl, g.staircaseToEl);
      const platformCf = opts.uniform ?? sf.platform;
      const platform = platformsIn2(input, s).length * p * platformCf * sf.platformArea;
      const duct = opts.includeDuct && input.assumptions.ductLoadKg > 0 && input.assumptions.ductLoadElevation >= s.elBottom && input.assumptions.ductLoadElevation < s.elTop + (s.index === 1 ? 1e-4 : 0) ? input.assumptions.ductLoadKg : 0;
      return {
        shell: gain * shell,
        platform: gain * platform,
        ladderStair: gain * ladder,
        duct,
        total: gain * (shell + ladder + platform) + duct
      };
    });
  }
  function lateralForces(input, zones, segments, pd, opts = {}) {
    return lateralForceComponents(input, zones, segments, pd, opts).map((f2) => f2.total);
  }
  function assembleCase(forces) {
    const shear = [];
    const moment = [];
    let v = 0;
    let m = 0;
    forces.forEach((f2, i) => {
      if (i > 0) m += shear[i - 1] * 1;
      v += f2;
      shear.push(v);
      // Section moment at the BOTTOM of segment i, with each segment force acting at its mid-height:
      // running sum of the shear plus half a segment of the current cumulative shear. (The earlier
      // version stopped at the top of the segment, understating every section by half a segment of shear,
      // 3.4 % at the base of a 30 m stack in 1 m segments.)
      moment.push(m + 0.5 * v);
    });
    return {
      force: forces,
      shear,
      moment,
      baseShear: shear[shear.length - 1] ?? 0,
      baseMoment: moment[moment.length - 1] ?? 0
    };
  }
  function topDeflection(segments, forces) {
    const nodeMoment = [];
    let v = 0;
    let m = 0;
    for (let i = 0; i <= forces.length; i += 1) {
      if (i > 0) m += v * 1;
      v += forces[i] ?? 0;
      nodeMoment.push(m);
    }
    return deflections(curvature(segments, nodeMoment), 1)[0];
  }

  // ── P-delta (second-order) effect ──
  // Vertical weight acting through the sway deflection adds moment: dM_i = sum over nodes j above i of W_j * (d_j - d_i).
  // Iterated with the same moment-area stiffness (E_ACTIVE, corroded section) the deflection check uses until the top
  // deflection settles. Starts from the first-order moment profile of a load case.
  function pDeltaSolve(segments, loads, momentArr, shearArr) {
    const n = segments.length;
    if (n < 2 || !momentArr || !momentArr.length) return null;
    const W = new Array(n + 1).fill(0);
    for (let i = 0; i < n; i += 1) {
      const w = loads[i].totalWithStrakes;
      W[i] += w / 2;
      W[i + 1] += w / 2;
    }
    const m0 = momentArr.slice();
    const baseNode = (momentArr[n - 1] ?? 0) + (shearArr?.[n - 1] ?? 0);
    const nodeM = (extra) => {
      const out = [];
      for (let i = 0; i < n; i += 1) out.push((m0[i] ?? 0) + (extra ? extra[i] : 0));
      out.push(baseNode + (extra ? extra[n] : 0));
      return out;
    };
    const defl = (nm) => {
      const d = deflections(curvature(segments, nm), n);
      d.push(0);
      return d;
    };
    const first = defl(nodeM(null));
    let d = first;
    let extra = new Array(n + 1).fill(0);
    let converged = false, diverged = false, it = 0;
    for (it = 1; it <= 40; it += 1) {
      const e2 = new Array(n + 1).fill(0);
      for (let i = 0; i <= n; i += 1) {
        let sum = 0;
        for (let j = 0; j < i; j += 1) sum += W[j] * (d[j] - d[i]);
        e2[i] = sum / 100;
      }
      extra = e2;
      const dn = defl(nodeM(extra));
      if (!Number.isFinite(dn[0]) || Math.abs(dn[0]) > 20 * Math.abs(first[0]) + 1e-9) { diverged = true; break; }
      const change = Math.abs(dn[0] - d[0]);
      d = dn;
      if (change <= 1e-5 * Math.max(1e-9, Math.abs(d[0]))) { converged = true; break; }
    }
    const moment2 = m0.map((m, i) => m + extra[i]);
    const base1 = m0[n - 1] ?? 0;
    const base2 = moment2[n - 1] ?? 0;
    return {
      moment2, extra, iterations: it, converged, diverged,
      topDeflection1Cm: first[0], topDeflection2Cm: d[0],
      baseMoment1: base1, baseMoment2: base2,
      increasePct: base1 > 0 ? (base2 / base1 - 1) * 100 : 0,
      deflectionIncreasePct: first[0] ? (d[0] / first[0] - 1) * 100 : 0,
      amplification: first[0] ? d[0] / first[0] : 1
    };
  }

  // ── Beam finite-element solver (Timoshenko beam, stiffness-matrix method) ──
  // Same maths STAAD uses for a stick model: every 1 m segment is a beam element
  // built from the SAME corroded section the rest of the engine uses, so every
  // geometry, thickness, corrosion, mass and load input flows through it.
  var E_ACTIVE = 2e6;
  function femElasticModulus(input) {
    const e = input.assumptions?.elasticModulus;
    return Number.isFinite(e) && e > 0 ? e : E_STEEL;
  }
  function femSolveDense(A, B) {
    const n2 = A.length, m = B[0].length;
    const M = A.map((row, i) => [...row, ...B[i]]);
    for (let c = 0; c < n2; c += 1) {
      let p = c;
      for (let r = c + 1; r < n2; r += 1) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      if (Math.abs(M[p][c]) < 1e-30) throw new Error("singular stiffness");
      [M[c], M[p]] = [M[p], M[c]];
      for (let r = 0; r < n2; r += 1) {
        if (r === c) continue;
        const f2 = M[r][c] / M[c][c];
        if (f2 === 0) continue;
        for (let k = c; k < n2 + m; k += 1) M[r][k] -= f2 * M[c][k];
      }
    }
    return M.map((row, i) => row.slice(n2).map((v) => v / M[i][i]));
  }
  function femAssemble(input, segments) {
    const E = femElasticModulus(input);
    const G = E / (2 * (1 + 0.3));
    const n2 = segments.length;
    const dof = 2 * (n2 + 1);
    const K = Array.from({ length: dof }, () => new Array(dof).fill(0));
    segments.forEach((s, e) => {
      const D = (s.avgOd - s.corrodedThickness) / 10;
      const t = s.corrodedThickness / 10;
      const A = Math.PI * D * t;
      const I = shellInertia(D, t);
      const As = 0.5 * A;
      const L = (s.length ?? 1) * 100;
      const phi = 12 * E * I / (G * As * L * L);
      const c = E * I / (L * L * L * (1 + phi));
      const k = [
        [12, 6 * L, -12, 6 * L],
        [6 * L, (4 + phi) * L * L, -6 * L, (2 - phi) * L * L],
        [-12, -6 * L, 12, -6 * L],
        [6 * L, (2 - phi) * L * L, -6 * L, (4 + phi) * L * L]
      ];
      const idx = [2 * e, 2 * e + 1, 2 * (e + 1), 2 * (e + 1) + 1];
      for (let a = 0; a < 4; a += 1) for (let b = 0; b < 4; b += 1) K[idx[a]][idx[b]] += c * k[a][b];
    });
    return { K, n: n2, E };
  }
  /** Static solve. forces[i] (kg) acts sideways at node i, node 0 = top, last node fixed. Returns top deflection (cm) and node displacements. */
  function femStatic(input, segments, forces) {
    const { K, n: n2, E } = femAssemble(input, segments);
    const free = 2 * n2;
    const Kf = K.slice(0, free).map((r) => r.slice(0, free));
    const F = Array.from({ length: free }, (_, i) => [i % 2 === 0 ? forces[i / 2] ?? 0 : 0]);
    const u = femSolveDense(Kf, F).map((r) => r[0]);
    return { E, topDeflectionCm: u[0], displacement: Array.from({ length: n2 }, (_, i) => u[2 * i]).concat([0]), rotation: Array.from({ length: n2 }, (_, i) => u[2 * i + 1]).concat([0]) };
  }
  /** Modal solve with lumped translational masses; massless rotations are condensed out. */
  function femModal(input, segments, nodes, maxModes = 3) {
    const { K, n: n2, E } = femAssemble(input, segments);
    const w = [], th = [];
    for (let i = 0; i < n2; i += 1) { w.push(2 * i); th.push(2 * i + 1); }
    const sub = (rows, cols) => rows.map((r) => cols.map((c) => K[r][c]));
    const Kww = sub(w, w), Kwt = sub(w, th), Ktt = sub(th, th);
    const X = femSolveDense(Ktt, th.map((tj) => w.map((wi) => K[tj][wi])));
    // Kred = Kww - Kwt * Ktt^-1 * Ktw
    const Kred = Kww.map((row, i) => row.map((v, j) => {
      let s = 0;
      for (let k = 0; k < n2; k += 1) s += Kwt[i][k] * X[k][j];
      return v - s;
    }));
    const m = nodes.slice(0, n2).map((x) => Math.max(x.mass, 1e-9) / G_ACCEL);
    const A = Kred.map((row, i) => row.map((v, j) => v / Math.sqrt(m[i] * m[j])));
    for (let i = 0; i < n2; i += 1) for (let j = i + 1; j < n2; j += 1) { const a = (A[i][j] + A[j][i]) / 2; A[i][j] = a; A[j][i] = a; }
    const V = Array.from({ length: n2 }, (_, i) => Array.from({ length: n2 }, (_2, j) => i === j ? 1 : 0));
    for (let sweep = 0; sweep < 100; sweep += 1) {
      let off = 0;
      for (let i = 0; i < n2; i += 1) for (let j = i + 1; j < n2; j += 1) off += A[i][j] * A[i][j];
      if (off < 1e-22) break;
      for (let p = 0; p < n2 - 1; p += 1) {
        for (let q = p + 1; q < n2; q += 1) {
          if (Math.abs(A[p][q]) < 1e-300) continue;
          const theta = (A[q][q] - A[p][p]) / (2 * A[p][q]);
          const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
          const c = 1 / Math.sqrt(t * t + 1), s = t * c;
          for (let k = 0; k < n2; k += 1) { const akp = A[k][p], akq = A[k][q]; A[k][p] = c * akp - s * akq; A[k][q] = s * akp + c * akq; }
          for (let k = 0; k < n2; k += 1) { const apk = A[p][k], aqk = A[q][k]; A[p][k] = c * apk - s * aqk; A[q][k] = s * apk + c * aqk; }
          for (let k = 0; k < n2; k += 1) { const vkp = V[k][p], vkq = V[k][q]; V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq; }
        }
      }
    }
    const order = Array.from({ length: n2 }, (_, i) => i).sort((a, b) => A[a][a] - A[b][b]);
    const totalMass = m.reduce((s, x) => s + x, 0);
    const modes = order.slice(0, maxModes).map((k, idx) => {
      const lambda = Math.max(A[k][k], 0);
      const omega = Math.sqrt(lambda);
      const phi = m.map((mi, i) => V[i][k] / Math.sqrt(mi));
      const top = phi[0] || 1;
      const shape = phi.map((x) => x / top).concat([0]);
      const sMphi = m.reduce((s, mi, i) => s + mi * phi[i], 0);
      const sMphi2 = m.reduce((s, mi, i) => s + mi * phi[i] * phi[i], 0);
      return {
        index: idx + 1,
        frequency: omega / (2 * Math.PI),
        period: omega > 0 ? 2 * Math.PI / omega : 0,
        shape,
        massParticipation: sMphi2 > 0 ? sMphi * sMphi / (sMphi2 * totalMass) : 0
      };
    });
    return { E, modes };
  }

  function acrossWind(input, zones, segments, loads, f1, deflectionOverrideCm) {
    const H = input.geometry.totalHeight;
    const n3 = Math.ceil(H / 3);
    const f2 = windFactors(input);
    const topSegs = segments.slice(0, n3);
    const avgTopOd = topSegs.reduce((s, x) => s + x.avgOd, 0) / n3 / 1e3;
    const criticalSpeed = 5 * avgTopOd * f1;
    const lined = input.allowances.liningDensity > 0;
    const dangerLow = (lined ? 0.5 : 0.33) * f2.vMax;
    const dangerHigh = 0.8 * f2.vMax;
    const check1 = criticalSpeed >= dangerLow && criticalSpeed <= dangerHigh;
    const dt = segments[0].avgOd / 1e3;
    const massPerMetre = loads.slice(0, n3).reduce((s, l) => s + l.totalMass, 0) / n3;
    const refPressure = segments.map(() => 101.9716);
    const refForces = lateralForces(input, zones, segments, refPressure, {});
    // Structurally supported: top deflection of the stack in the stack + tower frame under the same reference load
    const deltaCm = Number.isFinite(deflectionOverrideCm) ? deflectionOverrideCm : topDeflection(segments, refForces);
    const deltaM = deltaCm / 100;
    const k = input.assumptions.bs4076K;
    const slendernessC = 0.6 + k * (10 * dt * dt / massPerMetre + 1.5 * deltaM / dt);
    const allowableC = input.assumptions.allowableC;
    const check2 = slendernessC > allowableC;
    const computed = check1 || check2 ? "Yes" : "No";
    const decision = input.strakesOverride ?? computed;
    return {
      topThirdSegments: n3,
      vMax: f2.vMax,
      criticalSpeed,
      dangerLow,
      dangerHigh,
      check1,
      slendernessC,
      allowableC,
      check2,
      computed,
      required: decision === "Yes",
      // IS 6533-2 Annex A-2.2: projection = 0.10 × top OD (code range 0.10–0.12 D)
      strakeWidthMm: input.allowances.strakeWidthOverride ?? Math.round(0.1 * segments[0].avgOd),
      avgTopOd,
      massPerMetre,
      referenceDeflection: deltaCm
    };
  }
  function gustFactor(input, segments, f1) {
    const h = input.geometry.totalHeight + input.geometry.baseElevation;
    const cat = input.wind.terrainCategory;
    const vhd = windFactors(input).vMax;
    const iCat1 = 0.3507 - 0.0535 * Math.log10(h / 2e-3);
    const iCat4 = 0.466 - 0.1358 * Math.log10(h / 2);
    const Ih = cat === 1 ? iCat1 : cat === 4 ? iCat4 : iCat1 + (iCat4 - iCat1) * (cat === 2 ? 1 / 7 : 3 / 7);
    const r = 2 * Ih;
    const gv = cat <= 2 ? 3 : 4;
    const Lh = (cat <= 3 ? 85 : 70) * Math.pow(h / 10, 0.25);
    const breadth = projectedArea(input, segments) / h;
    const Bs = 1 / (1 + Math.sqrt(0.26 * h * h + 0.46 * breadth * breadth) / Lh);
    const phi = gv * Ih * Math.sqrt(Bs) / 2;
    const N = f1 * Lh / vhd;
    const E = Math.PI * N / Math.pow(1 + 70.8 * N * N, 5 / 6);
    const S = 1 / ((1 + 3.5 * f1 * h / vhd) * (1 + 4 * f1 * breadth / vhd));
    // IS 875 (Part 3):2015 cl.10.2: Hs = 1 + (s/h)^2, with s taken as zero for base moment and top deflection, so Hs = 1.0. Fixed, not an input.
    const Hs = 1;
    const gR = Math.sqrt(2 * Math.log(3600 * f1));
    const beta = input.dynamics.dampingBeta;
    const G2 = 1 + r * Math.sqrt(gv * gv * Bs * Math.pow(1 + phi, 2) + Hs * gR * gR * S * E / beta);
    return { G: G2, Ih, r, gv, Lh, breadth, Bs, phi, N, E, S, Hs, gR, beta };
  }

  // src/engine/seismic.ts
  function spectralAcceleration(T, soil) {
    if (T <= 0.1) return 1 + 15 * T;
    if (soil === "Hard/Rock") return T <= 0.4 ? 2.5 : 1 / T;
    if (soil === "Medium") return T <= 0.55 ? 2.5 : 1.36 / T;
    return T <= 0.67 ? 2.5 : 1.67 / T;
  }
  /** IS 1893:1984 cl 3.4.2.3 multiplier on Sa/g for damping other than 5 %.
      2 % -> 1.4 is confirmed by the HLL Bhuj report (Sa/g 0.208 = 0.1485 x 1.4). The other points are from memory: LOOKUP before relying on them. */
  /** IS 1893 (Part 4):2015 Table 15: multiplying factor for damping ratios other than 5 % (0, 0.5, 1, 2, 5, 7, 10, 15, 20, 25, 30 %), interpolated as Fig. 1 note 3 directs. */
  function dampingFactorPart4(pct) {
    const pts = [[0, 3.2], [0.5, 1.9], [1, 1.6], [2, 1.4], [5, 1], [7, 0.9], [10, 0.8], [15, 0.7], [20, 0.6], [25, 0.55], [30, 0.5]];
    const x = Math.min(Math.max(pct ?? 5, 0), 30);
    for (let k = 0; k < pts.length - 1; k += 1) if (x <= pts[k + 1][0]) return pts[k][1] + (pts[k + 1][1] - pts[k][1]) * (x - pts[k][0]) / (pts[k + 1][0] - pts[k][0]);
    return pts[pts.length - 1][1];
  }
  function dampingFactor1984(pct) {
    const pts = [[0, 3.2], [2, 1.4], [5, 1], [7, 0.9], [10, 0.8], [15, 0.7], [20, 0.6]];
    const x = Math.min(Math.max(pct ?? 5, 0), 20);
    for (let k = 0; k < pts.length - 1; k += 1) if (x <= pts[k + 1][0]) return pts[k][1] + (pts[k + 1][1] - pts[k][1]) * (x - pts[k][0]) / (pts[k + 1][0] - pts[k][0]);
    return pts[pts.length - 1][1];
  }
  /** Response-spectrum seismic (IS 1893 spectrum, SRSS modal combination, missing-mass term) on the beam-FEM modes.
      Same sequence as STAAD's SPECTRUM SRSS command: modal force = Ah_k * Gamma_k * phi_ik * W_i, shear and moment
      per mode, combined per section by SRSS, plus the rigid residual (missing mass) at the zero-period acceleration. */
  function seismicSpectrum(input, segments, nodes, modal, st) {
    const n2 = segments.length;
    const modes = modal.modes.slice(0, Math.min(10, modal.modes.length));
    const W = nodes.slice(0, n2).map((x) => x.mass);
    const elOf = (j) => nodes[j].el;
    const legacy = st.edition === "IS 1893:1984";
    const ahOf = (sa) => legacy ? (st.K ?? 1) * (st.beta ?? 1.5) * st.I * st.Z * sa : st.Z / 2 * sa * (st.I / st.R) * (st.dampingFactor ?? 1);
    const perMode = modes.map((md) => {
      const sh = md.shape;
      let a = 0, b = 0;
      for (let i = 0; i < n2; i += 1) { a += W[i] * sh[i]; b += W[i] * sh[i] * sh[i]; }
      const gamma = b > 0 ? a / b : 0;
      const sa = legacy ? spectralAcceleration1984(md.period) * dampingFactor1984(input.seismic.dampingPct) : spectralAcceleration(md.period, input.seismic.soil);
      const Ah = ahOf(sa);
      const Q = W.map((w, i) => Ah * gamma * sh[i] * w);
      return { index: md.index, period: md.period, frequency: md.frequency, sa, Ah, gamma, massParticipation: md.massParticipation, modalWeight: gamma * a, Q };
    });
    const saZpa = legacy ? spectralAcceleration1984(0.0001) * dampingFactor1984(input.seismic.dampingPct) : spectralAcceleration(0.0001, input.seismic.soil);
    const AhZpa = ahOf(saZpa);
    const residual = W.map((w, i) => w * (1 - perMode.reduce((s, m) => s + m.gamma * modes[m.index - 1].shape[i], 0)));
    const sets = perMode.map((m) => m.Q).concat([residual.map((r) => AhZpa * r)]);
    const shearAt = (Q, j) => { let v = 0; for (let i = 0; i < j; i += 1) v += Q[i]; return v; };
    const momAt = (Q, j) => { let m = 0; for (let i = 0; i < j; i += 1) m += Q[i] * (elOf(i) - elOf(j)); return m; };
    const H = input.geometry.totalHeight;
    const distribution = [];
    for (let j = 0; j <= n2; j += 1) {
      const v = Math.sqrt(sets.reduce((s, Q) => s + shearAt(Q, j) ** 2, 0));
      const m = Math.sqrt(sets.reduce((s, Q) => s + momAt(Q, j) ** 2, 0));
      distribution.push({ node: nodes[j].index, el: elOf(j), xOverH: (H - elOf(j)) / H, Dm: 0, moment: m, Dv: 0, shear: v });
    }
    const baseV = distribution[n2].shear, baseM = distribution[n2].moment;
    distribution.forEach((d) => { d.Dm = baseM > 0 ? d.moment / baseM : 0; d.Dv = baseV > 0 ? d.shear / baseV : 0; });
    perMode.forEach((m) => { m.baseShear = shearAt(m.Q, n2); m.baseMoment = momAt(m.Q, n2); delete m.Q; });
    const captured = perMode.reduce((s, m) => s + m.massParticipation, 0);
    return {
      method: "Response spectrum (SRSS + missing mass)",
      modes: perMode, modesUsed: perMode.length, massCaptured: captured,
      zpaSa: saZpa, zpaBaseShear: Math.sqrt(shearAt(sets[sets.length - 1], n2) ** 2),
      baseShear: baseV, baseMoment: baseM, distribution
    };
  }
  function seismicLoads(input, segments, nodes, totalWeight, period, cgHeight) {
    const H = input.geometry.totalHeight;
    const Z = input.seismic.zone === "Custom" ? input.seismic.customZ : ZONE_FACTORS[input.seismic.zone];
    const I = input.assumptions.importanceFactorI;
    const R = input.assumptions.responseReductionR;
    const edition = input.seismic.codeEdition ?? "IS 1893:2002";
    const legacy = edition === "IS 1893:1984";
    const beta = input.seismic.soilFoundationBeta ?? 1.5;
    const K = input.seismic.performanceK ?? 1;
    const saOverG = legacy ? spectralAcceleration1984(period) * dampingFactor1984(input.seismic.dampingPct) : spectralAcceleration(period, input.seismic.soil);
    const dampingFactor = legacy ? 1 : dampingFactorPart4(input.seismic.dampingPct);
    const Ah = legacy ? K * beta * I * Z * saOverG : Z / 2 * saOverG * (I / R) * dampingFactor;
    const last = segments[segments.length - 1];
    const baseOd = (last.idBottom + 2 * last.thickness) / 10;
    const baseIdCorroded = (last.idBottom + 2 * input.materials.corrosionInternal) / 10;
    const momentOfInertia = Math.PI / 64 * (Math.pow(baseOd, 4) - Math.pow(baseIdCorroded, 4));
    const area = Math.PI / 4 * (baseOd * baseOd - baseIdCorroded * baseIdCorroded);
    const radiusOfGyration = Math.sqrt(momentOfInertia / area);
    const slenderness = H * 100 / radiusOfGyration;
    const Cv = coefficientCv(slenderness);
    const baseShear = Cv * Ah * totalWeight;
    // IS 1893 (Part 4):2015 cl 17.1: V = Cv Ah Wt Dv but M = Ah Wt h Dm, with no Cv in the moment. The 1984 branch keeps its earlier form.
    const baseMoment = legacy ? baseShear * cgHeight : Ah * totalWeight * cgHeight;
    const distribution = nodes.map((n2) => {
      const x = H - n2.el;
      const xOverH = x / H;
      const Dm = momentFactorDm(xOverH, input.seismic.foundation);
      const Dv = shearFactorDv(xOverH, input.seismic.foundation);
      return { node: n2.index, el: n2.el, xOverH, Dm, moment: baseMoment * Dm, Dv, shear: baseShear * Dv };
    });
    return {
      edition,
      beta: legacy ? beta : void 0,
      K: legacy ? K : void 0,
      Z,
      I,
      R,
      T: period,
      saOverG,
      dampingFactor,
      Ah,
      baseOd,
      baseIdCorroded,
      momentOfInertia,
      area,
      radiusOfGyration,
      slenderness,
      Cv,
      baseShear,
      cgHeight,
      baseMoment,
      distribution
    };
  }

  // src/engine/combinations.ts
  var PRIMARY_CASES = [
    { id: "DL", name: "Dead load \u2014 shell, platforms, ladder, lining, strakes", kind: "axial" },
    { id: "LL", name: "Imposed load \u2014 platform live load", kind: "axial" },
    { id: "WLS", name: "Wind \u2014 static, 3-second gust (IS 875-3)", kind: "lateral" },
    { id: "WLG", name: "Wind \u2014 gust factor method (IS 875-3 cl.10.2)", kind: "lateral" },
    { id: "EQ", name: "Seismic \u2014 equivalent static (IS 1893-4 cl.17)", kind: "lateral" },
    { id: "EQV", name: "Seismic \u2014 vertical component, 2/3 of horizontal Ah acting on dead load (as in the Hyderabad report)", kind: "axial" }
  ];
  /* Default set = IS 6533 (Part 2):1989 cl 6.5 (a)-(d): dead + wind, dead + earthquake, and each with the imposed load on the
     platforms. Wind and earthquake are never combined. Lining is part of DL here. The combinations without imposed load matter
     for the foundation (less weight resisting uplift); the shell, which works in compression, is governed by those with it.
     cl 7.10 allows a stress increase only for combinations with earthquake (C7, off by default = conservative).
     C8/C9 add the IS 1893 vertical component (2/3 Ah on dead load) -- an addition beyond IS 6533, kept because it never
     reduces safety. C6 is the limit-state uplift case (0.9 DL + 1.5 WL) from IS 875-5 / IS 800:2007; it has no IS 6533 basis
     and is off by default since 2.3.0 -- cl 9.1.1 is the code's own stability check of that kind. */
  /* ---- Design method: working stress (WS, default) or limit state (LS) --------------------------------------------------
     WS: IS 800:1984 allowable stresses on unfactored loads (the basis of the reference reports).
     LS: IS 800:2007 design strengths on factored loads. Applies to the foundation bolts, base / top / anchor plate, gussets,
     bolt interaction, concrete bearing and bond, cone breakout, and the shell flange joints. NOT changed in LS mode: the shell
     stability check (IS 6533-2 cl 9.1.1, which has its own 1.6 / 0.9 / 1.8 factors and no limit-state form), deflection, frequency,
     global stability and footing stability (IS 456 cl 20, factors of safety on unfactored loads), the RC footing design (already
     IS 456:2000 limit state, factors its own loads) and lifting lugs (IS 800:1984 with the 1.5 dynamic factor). */
  var isLimitState = (input) => !!input && !!input.design && input.design.method === "LS";
  var LS_GAMMA_M0 = 1.10;   // IS 800:2007 Table 5, resistance governed by yielding
  var LS_GAMMA_MB = 1.25;   // IS 800:2007 Table 5, bolts, bearing type
  var KGCM2_PER_MPA = 10.19716;
  var BOLT_FUB_MPA = { "4.6": 400, "4.8": 400, "8.8": 800 };   // IS 1367 / IS 800:2007 Table 1 (min ultimate tensile strength)
  var BOLT_FYB_MPA = { "4.6": 240, "4.8": 320, "8.8": 640 };
  /** IS 800:2007 cl 10.3.5: Tnb = min(0.9 fub An, fyb Asb gmb/gm0), Tdb = Tnb / gmb. Returned as stress on An, kg/cm2. */
  function lsBoltTensionStress(grade, nominalDiaMm, netAreaMm2) {
    const fub = BOLT_FUB_MPA[grade] ?? 400, fyb = BOLT_FYB_MPA[grade] ?? 240;
    const asb = Math.PI / 4 * nominalDiaMm * nominalDiaMm;
    const tnb = Math.min(0.9 * fub, fyb * (asb / Math.max(netAreaMm2, 1e-6)) * (LS_GAMMA_MB / LS_GAMMA_M0));
    return tnb / LS_GAMMA_MB * KGCM2_PER_MPA;
  }
  /** IS 800:2007 cl 10.3.3: Vnsb = fub/sqrt(3) * An (threads in the shear plane), Vdsb = Vnsb / gmb. Stress on An, kg/cm2. */
  function lsBoltShearStress(grade) {
    const fub = BOLT_FUB_MPA[grade] ?? 400;
    return fub / Math.sqrt(3) / LS_GAMMA_MB * KGCM2_PER_MPA;
  }
  /** IS 456:2000 cl 26.2.1.1 design bond stress, plain bars in tension (anchor bolts are plain), kg/cm2. */
  var LS_BOND_MPA = { 15: 1.0, 20: 1.2, 25: 1.4, 30: 1.5, 35: 1.7, 40: 1.9 };
  function lsBondStress(fck) {
    const keys = Object.keys(LS_BOND_MPA).map(Number).sort((a, b) => a - b);
    let v = LS_BOND_MPA[keys[0]];
    for (const k of keys) if (fck >= k) v = LS_BOND_MPA[k];
    return v * KGCM2_PER_MPA;
  }
  /** Limit-state load combinations for the foundation-level checks. IS 800:2007 Table 4 / IS 875 Part 5 cl 6.3.1 / IS 1893 Part 1 cl 6.3.4.
      Wind and earthquake are never combined (as in IS 6533). 0.9 DL cases use the minimum (corroded) dead weight for uplift. */
  var lsCombinations = [
    { id: "L1", name: "1.2 DL + 1.2 LL + 1.2 WL (static)", clause: "IS 800:2007 Table 4", factors: { DL: 1.2, LL: 1.2, WLS: 1.2 }, allowableFactor: 1, enabled: true, foundation: true },
    { id: "L2", name: "1.2 DL + 1.2 LL + 1.2 WL (gust factor)", clause: "IS 800:2007 Table 4", factors: { DL: 1.2, LL: 1.2, WLG: 1.2 }, allowableFactor: 1, enabled: true, foundation: true },
    { id: "L3", name: "1.5 DL + 1.5 WL (static)", clause: "IS 800:2007 Table 4", factors: { DL: 1.5, WLS: 1.5 }, allowableFactor: 1, enabled: true, foundation: true },
    { id: "L4", name: "1.5 DL + 1.5 WL (gust factor)", clause: "IS 800:2007 Table 4", factors: { DL: 1.5, WLG: 1.5 }, allowableFactor: 1, enabled: true, foundation: true },
    { id: "L5", name: "0.9 DL + 1.5 WL (static), uplift", clause: "IS 800:2007 Table 4, stabilising DL", factors: { DL: 0.9, WLS: 1.5 }, allowableFactor: 1, enabled: true, foundation: true },
    { id: "L6", name: "0.9 DL + 1.5 WL (gust factor), uplift", clause: "IS 800:2007 Table 4, stabilising DL", factors: { DL: 0.9, WLG: 1.5 }, allowableFactor: 1, enabled: true, foundation: true },
    { id: "L7", name: "1.2 DL + 1.2 LL + 1.2 EQ", clause: "IS 1893 (Part 1) cl 6.3.4", factors: { DL: 1.2, LL: 1.2, EQ: 1.2 }, allowableFactor: 1, enabled: true, foundation: true },
    { id: "L8", name: "1.5 DL + 1.5 EQ", clause: "IS 1893 (Part 1) cl 6.3.4", factors: { DL: 1.5, EQ: 1.5 }, allowableFactor: 1, enabled: true, foundation: true },
    { id: "L9", name: "0.9 DL + 1.5 EQ, uplift", clause: "IS 1893 (Part 1) cl 6.3.4", factors: { DL: 0.9, EQ: 1.5 }, allowableFactor: 1, enabled: true, foundation: true },
    { id: "L10", name: "1.2 DL + 1.2 LL + 1.2 EQ + 1.2 vertical seismic down", clause: "cl 6.3.4 + IS 1893 vertical (2/3 Ah)", factors: { DL: 1.2, LL: 1.2, EQ: 1.2, EQV: 1.2 }, allowableFactor: 1, enabled: true, foundation: true },
    { id: "L11", name: "1.2 DL + 1.2 LL + 1.2 EQ \u2212 1.2 vertical seismic up", clause: "cl 6.3.4 + IS 1893 vertical (2/3 Ah)", factors: { DL: 1.2, LL: 1.2, EQ: 1.2, EQV: -1.2 }, allowableFactor: 1, enabled: true, foundation: true }
  ];
  var defaultCombinations = [
    { id: "C1", name: "DL + LL + WL (static)", clause: "IS 6533-2 cl 6.5(c)", factors: { DL: 1, LL: 1, WLS: 1 }, allowableFactor: 1, enabled: true, foundation: true },
    { id: "C2", name: "DL + LL + WL (gust factor)", clause: "IS 6533-2 cl 6.5(c)", factors: { DL: 1, LL: 1, WLG: 1 }, allowableFactor: 1, enabled: true, foundation: true },
    { id: "C3", name: "DL + LL + EQ", clause: "IS 6533-2 cl 6.5(d)", factors: { DL: 1, LL: 1, EQ: 1 }, allowableFactor: 1, enabled: true, foundation: true },
    { id: "C10", name: "DL + WL (static), no imposed load", clause: "IS 6533-2 cl 6.5(a)", factors: { DL: 1, WLS: 1 }, allowableFactor: 1, enabled: true, foundation: true },
    { id: "C11", name: "DL + WL (gust factor), no imposed load", clause: "IS 6533-2 cl 6.5(a)", factors: { DL: 1, WLG: 1 }, allowableFactor: 1, enabled: true, foundation: true },
    { id: "C12", name: "DL + EQ, no imposed load", clause: "IS 6533-2 cl 6.5(b)", factors: { DL: 1, EQ: 1 }, allowableFactor: 1, enabled: true, foundation: true },
    { id: "C8", name: "DL + LL + EQ + vertical seismic acting down", clause: "cl 6.5(d) + IS 1893 vertical (2/3 Ah)", factors: { DL: 1, LL: 1, EQ: 1, EQV: 1 }, allowableFactor: 1, enabled: true, foundation: true },
    { id: "C9", name: "DL + LL + EQ \u2212 vertical seismic acting up", clause: "cl 6.5(d) + IS 1893 vertical (2/3 Ah)", factors: { DL: 1, LL: 1, EQ: 1, EQV: -1 }, allowableFactor: 1, enabled: true, foundation: true },
    { id: "C4", name: "DL + LL (no lateral)", clause: "IS 875-5 (gravity only)", factors: { DL: 1, LL: 1 }, allowableFactor: 1, enabled: false, foundation: false },
    { id: "C7", name: "DL + LL + EQ, 33 % stress increase", clause: "IS 6533-2 cl 6.5(d) with cl 7.10", factors: { DL: 1, LL: 1, EQ: 1 }, allowableFactor: 1.33, enabled: false, foundation: false },
    { id: "C6", name: "0.9 DL + 1.5 WL (static) \u2014 optional, not IS 6533", clause: "IS 875-5 / IS 800:2007 limit-state uplift (no IS 6533 basis)", factors: { DL: 0.9, WLS: 1.5 }, allowableFactor: 1, enabled: false, foundation: false }
  ];
  /** The pre-2.3.0 default list, used only to recognise and upgrade old design files. */
  var LEGACY_COMBO_IDS = ["C1", "C2", "C3", "C4", "C5", "C6", "C7", "C8", "C9"];
  var activeCombinations = (all) => all.filter((c) => c.enabled);
  function comboAxial(c, f2, i) {
    // GUY: vertical pull of the guys on a guyed stack (working value, present in every combination)
    return (c.factors.DL ?? 0) * (f2.DL[i] ?? 0) + (c.factors.LL ?? 0) * (f2.LL[i] ?? 0) + (c.factors.EQV ?? 0) * (f2.EQV?.[i] ?? 0) + (f2.GUY?.[i] ?? 0);
  }
  function comboMoment(c, f2, i) {
    return (c.factors.WLS ?? 0) * (f2.moment.WLS[i] ?? 0) + (c.factors.WLG ?? 0) * (f2.moment.WLG[i] ?? 0) + (c.factors.EQ ?? 0) * (f2.moment.EQ[i] ?? 0);
  }
  function comboShear(c, f2, i) {
    return (c.factors.WLS ?? 0) * (f2.shear.WLS[i] ?? 0) + (c.factors.WLG ?? 0) * (f2.shear.WLG[i] ?? 0) + (c.factors.EQ ?? 0) * (f2.shear.EQ[i] ?? 0);
  }
  function comboExpression(c) {
    return Object.keys(c.factors).map((k) => `${c.factors[k].toFixed(2).replace(/\.00$/, ".0")} ${k}`).join(" + ");
  }

  // src/engine/stability.ts
  function requiredThicknessFor(p) {
    const ratioAt = (tNomMm) => {
      const tcMm = tNomMm - p.caMm;
      if (tcMm <= 0) return Infinity;
      const idCm = p.idMm / 10, tcCm = tcMm / 10, tNomCm = tNomMm / 10;
      const odCm = idCm + 2 * tNomCm;
      const meanDiaCm = p.thin ? idCm + tNomCm : odCm - tcCm;
      const area = p.thin ? Math.PI * meanDiaCm * tcCm : Math.PI / 4 * (odCm * odCm - Math.pow(odCm - 2 * tcCm, 2));
      const Z = p.thin ? Math.PI / 4 * meanDiaCm * meanDiaCm * tcCm : odCm > 0 ? Math.PI / 64 * (Math.pow(odCm, 4) - Math.pow(odCm - 2 * tcCm, 4)) / (odCm / 2) : 0;
      const heOverD = p.He / (meanDiaCm / 100);
      const A = heOverD <= p.factorAThreshold ? 1 : 1 / (0.84 + Math.pow(0.019 * heOverD, 2));
      const dOverT = tcCm > 0 ? meanDiaCm / tcCm : Infinity;
      const tOverD = meanDiaCm > 0 ? tcCm / meanDiaCm : 0;
      const B = dOverT <= 130 ? 1 : Math.max(0, 270 * tOverD * (1 - 67 * tOverD));
      const allow = 0.5 * p.fyo * p.Kt * A * B * p.allowableFactor;
      const combined = (area > 0 ? p.axial / area : 0) + (Z > 0 ? p.moment * 100 / Z : 0);
      return allow > 0 ? combined / allow : Infinity;
    };
    let lo = Math.max(1, p.startMm * 0.3), hi = p.startMm * 6, guard = 0;
    while (ratioAt(hi) > 1 && guard < 8) {
      hi *= 1.5;
      guard += 1;
    }
    if (ratioAt(hi) > 1) return NaN;
    for (let k = 0; k < 40; k += 1) {
      const mid = (lo + hi) / 2;
      if (ratioAt(mid) > 1) lo = mid;
      else hi = mid;
    }
    return Math.round(hi * 10) / 10;
  }
  function diagnose(p) {
    const total = p.combinedStress || 1e-9;
    const directShare = p.directStress / total;
    const bendingShare = p.bendingStress / total;
    const dominantStress = p.bendingStress >= p.directStress ? "bending" : "direct";
    const aLimiting = p.factorA < 0.999;
    const bLimiting = p.factorB < 0.999;
    const limitingFactor = aLimiting && bLimiting ? "both" : aLimiting ? "A" : bLimiting ? "B" : "none";
    if (p.tooThin) {
      return {
        dominantStress,
        directShare,
        bendingShare,
        limitingFactor,
        requiredThicknessMm: NaN,
        note: "The corrosion allowance leaves no sound wall at this thickness \u2014 raise the nominal thickness above the allowance before anything else."
      };
    }
    if (p.ratio <= 1) {
      return { dominantStress, directShare, bendingShare, limitingFactor, requiredThicknessMm: p.s.thickness, note: "" };
    }
    const idMm = p.s.avgId;
    const caMm = p.s.thickness - p.s.corrodedThickness;
    const requiredThicknessMm = requiredThicknessFor({
      idMm,
      caMm,
      He: p.He,
      axial: p.axial,
      moment: p.moment,
      fyo: p.fyo,
      Kt: p.Kt,
      factorAThreshold: p.factorAThreshold,
      allowableFactor: p.allowableFactor,
      thin: p.thin,
      startMm: p.s.thickness
    });
    const stressWord = dominantStress === "bending" ? `bending stress from the governing wind/seismic moment (${Math.round(bendingShare * 100)} % of the combined stress)` : `direct axial stress from the weight above (${Math.round(directShare * 100)} % of the combined stress)`;
    const factorWords = [];
    if (aLimiting) factorWords.push(`slenderness \u2014 He/D = ${p.heOverD.toFixed(1)} cuts the allowable by ${Math.round((1 - p.factorA) * 100)} %`);
    if (bLimiting) factorWords.push(`shell thinness \u2014 D/t = ${p.dOverT.toFixed(0)} cuts the allowable by ${Math.round((1 - p.factorB) * 100)} %`);
    const fixSentence = Number.isFinite(requiredThicknessMm) ? `Increasing this zone's nominal thickness from ${p.s.thickness} to ${requiredThicknessMm} mm would satisfy the check (loads held at their current governing value \u2014 re-run after applying it, since a heavier shell shifts the wind and seismic loads slightly).` : "Thickness alone cannot resolve this within a practical range \u2014 the governing load needs to come down (fewer/lighter platforms above, a revised load combination), or a lower shell design temperature would raise Kt.";
    const note = `Governed by ${stressWord}` + (factorWords.length ? `, reduced further by ${factorWords.join(" and ")}` : "") + `. ${fixSentence}`;
    return { dominantStress, directShare, bendingShare, limitingFactor, requiredThicknessMm, note };
  }
  function stabilityCheck(input, segments, fields) {
    const totalHeight = input.geometry.totalHeight;
    const a = input.assumptions;
    const fyo = STEEL_GRADES[input.materials.shellGrade];
    const Kt = a.ktMode === "manual" ? a.ktAnnexC : temperatureFactorKtReference(input.materials.shellDesignTemp);
    const combos = activeCombinations(input.combinations);
    return segments.map((s, i) => {
      const odCm = s.avgOd / 10;
      const tcCm = s.corrodedThickness / 10;
      const idCm = (s.avgOd - 2 * s.corrodedThickness) / 10;
      const thin = a.sectionPropertyBasis === "thin-shell";
      const meanDiaCm = thin ? (s.avgId + s.thickness) / 10 : (s.avgOd - s.corrodedThickness) / 10;
      const area = thin ? Math.PI * meanDiaCm * tcCm : Math.PI / 4 * (odCm * odCm - idCm * idCm);
      const sectionModulus = thin ? Math.PI / 4 * meanDiaCm * meanDiaCm * tcCm : odCm > 0 ? Math.PI / 64 * (Math.pow(odCm, 4) - Math.pow(idCm, 4)) / (odCm / 2) : 0;
      const He = totalHeight - s.elBottom;
      const heOverD = He / (meanDiaCm / 100);
      const factorA = heOverD <= a.factorAThreshold ? 1 : 1 / (0.84 + Math.pow(0.019 * heOverD, 2));
      const dOverT = tcCm > 0 ? meanDiaCm / tcCm : Infinity;
      const tOverD = meanDiaCm > 0 ? tcCm / meanDiaCm : 0;
      const factorB = dOverT <= 130 ? 1 : Math.max(0, 270 * tOverD * (1 - 67 * tOverD));
      const allowableStress = 0.5 * fyo * Kt * factorA * factorB;
      const tooThin = factorB <= 0;
      const comboRatios = {};
      let governingCombo = combos[0]?.id ?? "\u2014";
      let ratio = 0;
      let axial = 0;
      let designMoment = 0;
      let directStress = 0;
      let bendingStress = 0;
      let combinedStress = 0;
      for (const c of combos) {
        const cAxial = comboAxial(c, fields, i);
        const cMoment = comboMoment(c, fields, i);
        const cDirect = area > 0 ? cAxial / area : 0;
        const cBending = sectionModulus > 0 ? cMoment * 100 / sectionModulus : 0;
        const cCombined = cDirect + cBending;
        const allow = allowableStress * c.allowableFactor;
        const cRatio = allow > 0 ? cCombined / allow : Infinity;
        comboRatios[c.id] = cRatio;
        if (cRatio > ratio) {
          ratio = cRatio;
          governingCombo = c.id;
          axial = cAxial;
          designMoment = cMoment;
          directStress = cDirect;
          bendingStress = cBending;
          combinedStress = cCombined;
        }
      }
      const status = tooThin || ratio > 1 ? "CHECK" : ratio <= 0.9 ? "PASS" : "REVIEW";
      const governingAllowableFactor = combos.find((c) => c.id === governingCombo)?.allowableFactor ?? 1;
      const diagnosis = diagnose({
        s,
        He,
        ratio,
        tooThin,
        directStress,
        bendingStress,
        combinedStress,
        factorA,
        factorB,
        heOverD,
        dOverT,
        axial,
        moment: designMoment,
        fyo,
        Kt,
        factorAThreshold: a.factorAThreshold,
        allowableFactor: governingAllowableFactor,
        thin
      });
      return {
        segment: s.index,
        el: s.elBottom,
        zoneIndex: s.zoneIndex,
        governingCombo,
        comboRatios,
        diagnosis,
        meanDia: meanDiaCm,
        corrodedThickness: tcCm,
        He,
        heOverD,
        dOverT,
        axialLoad: axial,
        area,
        directStress,
        designMoment,
        sectionModulus,
        bendingStress,
        combinedStress,
        factorA,
        factorB,
        allowableStress,
        ratio,
        status
      };
    });
  }


  // IS 6533 (Part 2):1989 Annex A cl. A-9 -- ovalling of high D/t shells.
  // Gross (nominal) thickness below D/300 on an unlined, unencased shell needs stiffening rings at the top
  // (and lower down if H > 20 D), at most 1500 t apart, each giving circumferential stiffness at least that of a
  // uniform shell of thickness D/200. Rings are not modelled in this tool, so the check reports whether they are needed.
  // Ring design: composite section of a flat-bar ring and an effective strip of shell, 1.56*sqrt(R*t) long
  // (effective-width rule of ring-stiffened cylinders; the IS code does not give one, so this is flagged as an assumption).
  // Required: I_composite >= s * (D/200)^3 / 12, i.e. the ring-stiffened shell is at least as stiff in circumferential
  // bending as a uniform shell D/200 thick (cl. A-9). Smallest flat bar that satisfies it is chosen.
  function designStiffeningRing(D, t, spacing) {
    const R = D / 2;
    const le = 1.56 * Math.sqrt(R * t);
    const iReq = spacing * Math.pow(D / 200, 3) / 12;
    const compositeI = (tr, h) => {
      const aS = le * t, aF = tr * h;
      const yS = t / 2, yF = t + h / 2;
      const yBar = (aS * yS + aF * yF) / (aS + aF);
      return le * Math.pow(t, 3) / 12 + aS * Math.pow(yS - yBar, 2) + tr * Math.pow(h, 3) / 12 + aF * Math.pow(yF - yBar, 2);
    };
    let best = null;
    for (const tr of [8, 10, 12, 16, 20, 25]) {
      for (let h = 40; h <= 400; h += 10) {
        const I = compositeI(tr, h);
        if (I >= iReq) {
          const a = tr * h;
          if (!best || a < best.area) best = { barThicknessMm: tr, barDepthMm: h, area: a, compositeIMm4: I };
          break;
        }
      }
    }
    return { effectiveShellLengthMm: le, requiredIMm4: iReq, ...(best || { barThicknessMm: null, barDepthMm: null, area: null, compositeIMm4: null }) };
  }

  function ovallingCheck(input, zones) {
    const lined = (input.allowances?.liningDensity ?? 0) > 0;
    const H = input.geometry.totalHeight;
    const rows = zones.map((z, zi) => {
      const D = Math.max(z.topId, z.bottomId) + 2 * z.thickness;
      const limit = D / 300;
      const ringsNeeded = !lined && z.thickness < limit;
      const spacing = 1500 * z.thickness;
      let ring = null;
      if (ringsNeeded) {
        const d = designStiffeningRing(D, z.thickness, spacing);
        const count = Math.max(1, Math.ceil(z.length * 1000 / spacing));
        const circumferenceMm = Math.PI * (D + (d.barDepthMm ?? 0));
        const weightEachKg = d.area ? d.area * circumferenceMm * 7850 / 1e9 : 0;
        ring = { ...d, spacingMm: spacing, count, weightEachKg, weightKg: weightEachKg * count };
      }
      return { index: z.index, elTop: z.elTop, elBottom: z.elBottom, lengthM: z.length, outerDiaMm: D, thicknessMm: z.thickness, minThicknessMm: limit, dOverT: D / z.thickness, ringsNeeded, maxRingSpacingMm: spacing, ringEquivThicknessMm: D / 200, ring };
    });
    const topD = rows.length ? rows[0].outerDiaMm : 0;
    const needed = rows.some((x) => x.ringsNeeded);
    const ringWeightKg = rows.reduce((a, x) => a + (x.ring ? x.ring.weightKg : 0), 0);
    return { clause: "IS 6533 (Part 2):1989 Annex A cl. A-9", lined, rows, anyNeeded: needed, ringsLowerDown: needed && H > 20 * topD / 1e3, ringWeightKg, status: needed ? "CHECK" : "PASS", worstDOverT: Math.max(0, ...rows.map((x) => x.dOverT)) };
  }



  // src/engine/clause-9-1-1.ts
  /** IS 6533 (Part 2):1989 cl. 9.1.1 stability stress check: 1.6(sw + sm) - 0.9 sd <= 1.8 sa, where sw is the stress from wind, sm the
      stress from other loads that increase the combined stress, sd the stress from the minimum dead load (stress-reducing),
      and sa the maximum permissible stress at the operating temperature. sw is the wind bending stress (the larger of the 3 s static and gust
      factor cases); sm is taken as zero (the tool carries no stress-increasing imposed load besides wind); sd is the axial dead stress
      (imposed load left out). sa is the shell allowable from the stability check (0.5 fyo Kt A B), so the check is conservative where the net
      stress is tensile. Seismic is not part of this clause and is covered by the load combinations. */
  function clause911Check(stability, fields) {
    const rows = stability.map((s, i) => {
      const mW = Math.max(fields.moment.WLS[i] ?? 0, fields.moment.WLG[i] ?? 0);
      const sw = s.sectionModulus > 0 ? mW * 100 / s.sectionModulus : 0;
      const sm = 0;
      const sd = s.area > 0 ? (fields.DL[i] ?? 0) / s.area : 0;
      const lhs = 1.6 * (sw + sm) - 0.9 * sd;
      const rhs = 1.8 * s.allowableStress;
      const ratio = rhs > 0 ? lhs / rhs : Infinity;
      return { segment: s.segment, zoneIndex: s.zoneIndex, el: s.el, sw, sm, sd, lhs, rhs, ratio, status: ratio > 1 ? "CHECK" : ratio > 0.9 ? "REVIEW" : "PASS" };
    });
    const worst = rows.reduce((m, r) => (r.ratio > m.ratio ? r : m), rows[0] || { ratio: 0, status: "PASS" });
    const status = rows.reduce((a, r) => (r.status === "CHECK" ? "CHECK" : r.status === "REVIEW" && a !== "CHECK" ? "REVIEW" : a), "PASS");
    return { clause: "IS 6533 (Part 2):1989 cl. 9.1.1", rows, worst, status };
  }

  // src/engine/lifting-lugs.ts
  /** Lifting lug check for each erection piece (the stack between bolted flange joints; the whole
      stack if there are none). IS 6533 gives no lug clause (cl. 10.3 only asks for attachment
      provisions), so this follows IS 800:1984 working-stress limits, the same basis the tool uses
      elsewhere (e.g. 0.66 fy in base plate bending). Every assumed value is reported, and the lug is
      sized by trial: the thinnest standard plate that passes. Shackle pin sizes are approximate
      catalogue values (LOOKUP): confirm against the shackle actually used. */
  var SHACKLES = [[0.5, 8], [0.75, 10], [1, 11], [1.5, 13], [2, 16], [3.25, 19], [4.75, 22], [6.5, 25], [8.5, 28], [9.5, 32], [12, 35], [13.5, 38], [17, 41], [25, 51], [35, 57], [55, 70]];
  function liftingLugCheck(input, segments, loads, flanges) {
    const a = input.assumptions;
    const daf = a.lugDynamicFactor ?? 1.5;
    const sling = (a.lugSlingAngleDeg ?? 60) * Math.PI / 180;
    const nLug = Math.max(1, Math.round(a.lugCount ?? 2));
    const tMin = a.lugMinThicknessMm ?? 10;
    const weldAllow = a.lugWeldAllowableMpa ?? 110;
    const fyLug = STEEL_GRADES[input.materials.basePartsGrade] * 0.0980665;
    const g = 9.80665;
    const els = flanges.map((f) => f.el).sort((x, y) => y - x);
    const top = segments.length ? segments[0].elTop : 0;
    const bottom = segments.length ? segments[segments.length - 1].elBottom : 0;
    const bounds = [top, ...els, bottom];
    const rows = [];
    for (let p = 0; p + 1 < bounds.length; p++) {
      const hi = bounds[p], lo = bounds[p + 1];
      let mass = 0, shellT = 0;
      segments.forEach((s, i) => {
        const mid = (s.elTop + s.elBottom) / 2;
        if (mid <= hi && mid > lo) {
          mass += loads[i].totalWithStrakes - (loads[i].lining || 0) - (loads[i].imposed || 0);
          shellT = shellT || s.thickness;
        }
      });
      const topSeg = segments.find((s) => (s.elTop + s.elBottom) / 2 <= hi);
      shellT = topSeg ? topSeg.thickness : 0;
      const F = mass * g * daf / (nLug * Math.sin(sling));
      const V = mass * g * daf / nLug;
      const H = V / Math.tan(sling);
      const wllT = F / (g * 1000);
      const sh = SHACKLES.find((x) => x[0] >= wllT) || SHACKLES[SHACKLES.length - 1];
      const dp = sh[1], dh = dp + 2;
      const e = 1.5 * dh;                  // hole centre to plate end
      const b = Math.max(3 * dh, 60);      // plate width at the hole and weld length on the shell
      const arm = 2 * dh;                  // hole centre above the weld
      let res = null;
      for (const t of [10, 12, 16, 20, 25, 32, 40, 50]) {
        if (t < tMin) continue;
        const bearing = F / (dp * t);
        const net = F / ((b - dh) * t);
        const tear = F / (2 * (e - dh / 2) * t);
        let s = t <= 10 ? 4 : t <= 20 ? 6 : t <= 32 ? 8 : 10;
        let weld = null;
        for (; s <= Math.max(t, 6) + 4; s += 1) {
          const throat = 0.7 * s;
          const fV = V / (throat * b);
          const M = H * arm;
          const fM = M / (throat * b * b / 3);
          const fH = H / (throat * b);
          const fw = Math.sqrt((fV + fM) ** 2 + fH ** 2);
          if (fw <= weldAllow) { weld = { s, fw }; break; }
        }
        if (!weld) { const throat = 0.7 * s; const fV = V / (throat * b), fM = H * arm / (throat * b * b / 3), fH = H / (throat * b); weld = { s, fw: Math.sqrt((fV + fM) ** 2 + fH ** 2) }; }
        const shellShear = shellT ? V / (b * shellT) : Infinity;
        const ok = bearing <= 0.75 * fyLug && net <= 0.6 * fyLug && tear <= 0.4 * fyLug && weld.fw <= weldAllow && shellShear <= 0.4 * fyLug;
        res = { t, bearing, net, tear, weld, shellShear, ok };
        if (ok) break;
      }
      const status = res && res.ok ? "PASS" : "CHECK";
      rows.push({ piece: p + 1, elTop: hi, elBottom: lo, massKg: mass, lugCount: nLug, loadPerLugKN: F / 1000, shackleWllT: sh[0], pinDiaMm: dp, holeDiaMm: dh, plateWidthMm: b, edgeDistMm: e, holeHeightMm: arm, shellThicknessMm: shellT, ...res, allowBearing: 0.75 * fyLug, allowTension: 0.6 * fyLug, allowShear: 0.4 * fyLug, allowWeld: weldAllow, status });
    }
    const heaviest = rows.reduce((m, r) => (m && m.massKg >= r.massKg ? m : r), null);
    return { clause: "IS 800:1984 working stress (IS 6533 has no lug clause)", dynamicFactor: daf, slingAngleDeg: a.lugSlingAngleDeg ?? 60, lugsPerPiece: nLug, fyMpa: fyLug, rows, heaviest, status: rows.reduce((s, r) => (r.status === "CHECK" ? "CHECK" : s), "PASS") };
  }

  // src/engine/global-stability.ts
  /** Rigid-body overturning and sliding checks at the chimney base --
      distinct from stabilityCheck() above, which is a shell-wall stress
      check at each section. This answers "will the structure tip over or
      slide" rather than "is the plate thick enough". No footing/raft
      geometry is modelled in this tool (only the base-plate assembly), so
      the resisting moment uses the structure's own weight acting at the
      base-plate edge -- a standard first-pass check before a full
      soil-bearing foundation design, not a substitute for one. Sliding
      resistance is shown two ways: anchor-bolt shear (already checked in
      base.checks.shear) carries it in a bolted base; the friction figure
      here is the conventional supplementary check at the plate/pedestal
      interface, assuming grout-to-concrete bearing. FOS thresholds (1.5
      overturning, 1.5 sliding) follow common EPC practice for stacks --
      no single IS clause mandates a chimney-specific value, so these are
      flagged as assumptions rather than cited to a clause. */
  function globalStabilityCheck(weightKg, basePlateOdMm, overturningMomentKgM, baseShearKg, frictionCoefficient, overturningRequired, slidingRequired) {
    const leverArmM = basePlateOdMm / 2e3;
    const resistingMomentKgM = weightKg * leverArmM;
    const fosOverturning = overturningMomentKgM > 0 ? resistingMomentKgM / overturningMomentKgM : Infinity;
    const resistingForceKg = frictionCoefficient * weightKg;
    const fosSliding = baseShearKg > 0 ? resistingForceKg / baseShearKg : Infinity;
    const fosStatus = (fos, required) => fos < required ? "CHECK" : fos < required * 1.1 ? "REVIEW" : "PASS";
    return {
      weightKg,
      leverArmM,
      resistingMomentKgM,
      overturningMomentKgM,
      fosOverturning,
      overturningRequired,
      // The stack alone cannot resist overturning; in a bolted base the anchor bolts do (checked in Base design).
      // The stack-only figures are therefore shown for information and do not fail the design.
      anchoredByBolts: true,
      overturningStatus: "PASS",
      overturningStatusStackAlone: fosStatus(fosOverturning, overturningRequired),
      frictionCoefficient,
      resistingForceKg,
      slidingForceKg: baseShearKg,
      fosSliding,
      slidingRequired,
      slidingStatus: "PASS",
      slidingStatusStackAlone: fosStatus(fosSliding, slidingRequired)
    };
  }

  /** RC pad footing + pedestal design, IS 456:2000 limit state method.
      Square pad of side L and thickness D under a central square pedestal of side c.
      Service loads (steel weight, base moment M, base shear V) give the soil pressure; factored loads (x1.5, IS 456 Table 18)
      give the structural checks. Side L and thickness D are chosen automatically when left at 0.
        Soil:    q = W/L^2 +/- 6M/L^3, W includes pad, pedestal and backfill; needs e <= L/6 (no tension), q_max <= SBC, FOS >= required.
        Flexure: cl 34.2.3.1, critical section at the pedestal face; steel from Annex G.1.1(b): Mu = 0.87 fy Ast d (1 - Ast fy / (b d fck)); minimum steel cl 26.5.2.1.
        Shear:   one-way at d from the face (cl 34.2.4.1 / 40.2) against tau_c of Table 19; punching at d/2 (cl 31.6.3) against ks x 0.25 sqrt(fck).
        Pedestal: bending only (axial compression ignored, conservative) from M + V x pedestal height; minimum steel as for walls, 0.12 % of the section for Fe415/Fe500 (cl 32.5). */
  function padFootingDesign(loadSets, basePlateOdMm, footingInput, requiredFos, embedmentMm = 0) {
    // loadSets: [{ id, W, Wdead, M, V }] in kg / kg·m -- one per foundation combination. W is the vertical load used for soil
    // pressure; Wdead is the part that may be counted as resisting overturning (dead load only, IS 456 cl 20.1).
    const sets = (loadSets || []).filter((x) => x && Number.isFinite(x.W));
    const G = 9.80665;
    const f = footingInput || {};
    const sbc = f.allowableBearingKpa || 0;
    const fck = f.fck || 25, fy = f.fy || 500, cover = f.coverMm || 50;
    const dBar = f.padBarDia || 16, dBarP = f.pedestalBarDia || 20;
    const rhoC = (f.concreteDensity || 2400) * G / 1e3;
    const backfillH = f.backfillDepthM ?? 0.5, rhoS = (f.soilDensity || 1800) * G / 1e3;
    const hp = f.pedestalHeightM || 0.5;
    const gammaF = 1.5;
    const cAuto = Math.ceil((basePlateOdMm + 300) / 50) * 50 / 1e3;
    const c = f.pedestalSideM > 0 ? f.pedestalSideM : cAuto;
    // IS 456 Table 19 shear strength of concrete (Table values follow tau_c = 0.85 sqrt(0.8 fck)(sqrt(1+5 beta)-1)/(6 beta)); pt limited to 0.15..3 %.
    const tauC = (pt) => { const p = Math.min(Math.max(pt, 0.15), 3); const beta = Math.max(1, 0.8 * fck / (6.89 * p)); return 0.85 * Math.sqrt(0.8 * fck) * (Math.sqrt(1 + 5 * beta) - 1) / (6 * beta); };
    const xuMax = fy <= 250 ? 0.53 : fy <= 415 ? 0.48 : fy <= 500 ? 0.46 : 0.44;
    const muLimCoef = 0.36 * xuMax * (1 - 0.42 * xuMax);   // Mu,lim = coef x fck b d^2
    const astFor = (MuNmm, b, d) => {                       // returns {ast, over}
      const k = MuNmm / (fck * b * d * d);
      if (k > muLimCoef) return { ast: Infinity, over: true };
      return { ast: 0.5 * fck / fy * b * d * (1 - Math.sqrt(Math.max(0, 1 - 4.6 * MuNmm / (fck * b * d * d)))), over: false };
    };
    const astMinPct = fy >= 415 ? 0.0012 : 0.0015;
    const evalPadSet = (L, Dmm, set) => {
      const P = set.W * G / 1e3, Pdead = (set.Wdead != null ? set.Wdead : set.W) * G / 1e3;
      const M0 = set.M * G / 1e3, V = set.V * G / 1e3;
      const D = Dmm / 1e3;
      const Wself = L * L * D * rhoC + c * c * hp * rhoC + (L * L - c * c) * backfillH * rhoS;
      const W = P + Wself;
      const M = M0 + V * (hp + D);
      const Zs = L * L * L / 6;
      const e = M / W;
      const qAvg = W / (L * L), qMax = qAvg + M / Zs, qMin = qAvg - M / Zs;
      // Overturning: only dead load (steel dead + pad, pedestal, backfill) counts as restoring -- IS 456 cl 20.1.
      const fos = M > 0 ? (Pdead + Wself) * L / 2 / M : Infinity;
      // factored net upward pressure (self weight of pad and backfill removed)
      const wS = (L * L * D * rhoC + (L * L - c * c) * backfillH * rhoS) / (L * L);
      const qNet = (x) => gammaF * (qAvg + (qMax - qAvg) * (2 * x / L) - wS);   // x from centre toward the high side, kPa
      const a = (L - c) / 2;
      const d = Dmm - cover - dBar / 2;       // mm
      const qf = qNet(c / 2), qa = qNet(L / 2);
      const Mu = a * a * (qf + 2 * qa) / 6 * 1e6;    // N.mm per metre width (kPa x m^2 = kN.m/m)
      const fl = astFor(Mu, 1000, d);
      const astMin = astMinPct * 1000 * Dmm;
      const astReq = Math.max(fl.ast, astMin);
      const spacing = Number.isFinite(astReq) ? Math.min(Math.floor(Math.PI / 4 * dBar * dBar * 1000 / astReq / 10) * 10, Math.min(3 * d, 300)) : 0;
      const astProv = spacing > 0 ? Math.PI / 4 * dBar * dBar * 1000 / spacing : 0;
      const pt = 100 * astProv / (1000 * d);
      const kSlab = Dmm >= 300 ? 1 : Dmm >= 275 ? 1.05 : Dmm >= 250 ? 1.10 : Dmm >= 225 ? 1.15 : Dmm >= 200 ? 1.20 : Dmm >= 175 ? 1.25 : 1.30;
      const tc = kSlab * tauC(pt);
      const xs = c / 2 + d / 1e3;
      const VuOne = xs < L / 2 ? (L / 2 - xs) * (qNet(xs) + qa) / 2 * 1e3 : 0;   // N per metre width
      const tauV = VuOne / (1000 * d);
      const bo = 4 * (c * 1e3 + d);
      const VuPunch = Math.max(0, qa) * (L * L - Math.pow(c + d / 1e3, 2)) * 1e3;  // N, conservative: peak pressure over the whole outer area
      const tauPunch = VuPunch / (bo * d);
      const tauPunchAll = 0.25 * Math.sqrt(fck);
      // Anchor bolts run from the top of the pedestal down into the pedestal and pad: embedment + bottom cover must fit in pedestal height + pad thickness.
      const embedAvail = hp * 1e3 + Dmm - cover;
      const embedOk = embedAvail >= embedmentMm;
      const soilOk = e <= L / 6 && fos >= requiredFos && (sbc <= 0 || qMax <= sbc);
      const flexOk = !fl.over;
      const shearOk = tauV <= tc;
      const punchOk = tauPunch <= tauPunchAll;
      const muLimV = muLimCoef * fck * 1000 * d * d;
      const ratio = Math.max(e / (L / 6), requiredFos / Math.max(fos, 1e-9), sbc > 0 ? qMax / sbc : 0, fl.over ? 9 : Mu / muLimV, tauV / tc, tauPunch / tauPunchAll);
      return { id: set.id, L, Dmm, D, W, M, M0, V, e, kern: L / 6, qAvg, qMax, qMin, fos, a, d, qf, qa, Mu, muLim: muLimV, astReq, astMin, spacing, astProv, pt, tauV, tauC: tc, VuOne, tauPunch, tauPunchAll, VuPunch, bo, soilOk, flexOk, shearOk, punchOk, ok: soilOk && flexOk && shearOk && punchOk && embedOk, embedOk, embedAvail, embedmentMm, ratio };
    };
    // Every foundation combination is checked; the reported column is the governing one (highest ratio), and the
    // footing passes only when every combination passes.
    const evalPad = (L, Dmm) => {
      const all = sets.map((st) => evalPadSet(L, Dmm, st));
      let gov = all[0];
      all.forEach((x) => { if (x.ratio > gov.ratio) gov = x; });
      const ok = all.every((x) => x.ok);
      return { ...gov, ok, soilOk: all.every((x) => x.soilOk), flexOk: all.every((x) => x.flexOk), shearOk: all.every((x) => x.shearOk), punchOk: all.every((x) => x.punchOk),
        governingCombo: gov.id, perCombination: all.map((x) => ({ id: x.id, W: x.W, M: x.M, e: x.e, kern: x.kern, qMax: x.qMax, qMin: x.qMin, fos: x.fos, ok: x.ok, ratio: x.ratio })) };
    };
    // thickness for a given side: smallest D in 50 mm steps that passes flexure and shear
    const sizeD = (L) => { let last = null; for (let D = Math.max(300, Math.ceil((embedmentMm + cover - hp * 1e3) / 50) * 50); D <= 3000; D += 50) { last = evalPad(L, D); if (last.flexOk && last.shearOk && last.punchOk && last.embedOk) return last; } return last || evalPad(L, 3000); };
    const userL = f.padSideM > 0 ? f.padSideM : 0;
    const userD = f.padThicknessMm > 0 ? f.padThicknessMm : 0;
    let res;
    if (userL && userD) res = evalPad(userL, userD);
    else if (userL) res = sizeD(userL);
    else {
      for (let L = Math.ceil((c + 0.5) * 10) / 10; L <= 40; L = Math.round((L + 0.1) * 10) / 10) { res = userD ? evalPad(L, userD) : sizeD(L); if (res.ok) break; }
    }
    if (!res) res = evalPad(40, userD || 3000);   // degenerate input (e.g. no corroded shell left): report a failing pad instead of throwing
    // pedestal in bending, section c x c -- largest moment over the combinations
    const pedSet = sets.reduce((m, x) => (x.M * G / 1e3 + x.V * G / 1e3 * hp > m.M * G / 1e3 + m.V * G / 1e3 * hp ? x : m), sets[0]);
    const MuP = gammaF * (pedSet.M * G / 1e3 + pedSet.V * G / 1e3 * hp) * 1e6;
    const dP = c * 1e3 - cover - dBarP / 2;
    const flP = astFor(MuP, c * 1e3, dP);
    const astMinP = astMinPct * Math.pow(c * 1e3, 2);   // wall-type minimum (cl 32.5): the pedestal is a short, wide block, not a slender column
    const astFaceP = Math.max(flP.ast, 0);
    const astTotalP = Math.max(2 * astFaceP, astMinP);
    const nBarsP = Number.isFinite(astTotalP) ? Math.ceil(astTotalP / (Math.PI / 4 * dBarP * dBarP)) : 0;
    const pedestalOk = !flP.over;
    const specified = sbc > 0;
    let status = "PASS";
    if (!res.ok || !pedestalOk) status = specified ? "CHECK" : "REVIEW";
    return {
      ...res, specified, allowableBearingKpa: sbc, requiredFos, fck, fy, coverMm: cover, padBarDia: dBar, pedestalBarDia: dBarP,
      autoSide: !userL, autoThickness: !userD,
      pedestalSideM: c, pedestalHeightM: hp, pedestalAutoSide: !(f.pedestalSideM > 0), basePlateOdMm,
      pedestal: { Mu: MuP, d: dP, muLim: muLimCoef * fck * c * 1e3 * dP * dP, astFace: astFaceP, astMin: astMinP, astTotal: astTotalP, nBars: nBarsP, ok: pedestalOk },
      status
    };
  }

  // src/engine/fea.ts
  // src/engine/base.ts
  var r0 = (v) => Math.round(v);
  // Minimum clear gap between base plate and top plate (access for welding and the nut). Default is an assumption, not a code value.
  function minClearGapMm(input) {
    const v = input.base.minClearGap;
    return Number.isFinite(v) && v > 0 ? v : Math.max(150, 4 * input.base.foundationBoltDia);
  }
  function baseGeometry(input, zones) {
    const last = zones[zones.length - 1];
    const boltDia = input.base.foundationBoltDia;
    const basePlateId = r0(0.94 * input.geometry.flareBottomId);
    const pcd = r0(basePlateId + 2 * 180);
    const basePlateOd = r0(pcd + 2 * 120);
    const basePlateThickness = r0((last.bottomId + 2 * last.thickness) / 51);
    const topPlateOd = basePlateOd;
    const topPlateId = r0(basePlateId + 1.94 * boltDia);
    const topPlateThickness = r0(0.73 * basePlateThickness);
    const boltCount = Math.round(Math.PI * pcd / (7 * boltDia) / 4) * 4;
    const gussetAvgWidth = r0(0.8 * (Math.PI * pcd / boltCount));
    const chairHeight = r0(gussetAvgWidth * Math.tan(60 * Math.PI / 180) + basePlateThickness + topPlateThickness);
    const o = input.base.overrides ?? {};
    const pick = (k, auto) => o[k] !== void 0 && Number.isFinite(o[k]) ? o[k] : auto;
    const outPcd = pick("pcd", pcd);
    const outBaseT = pick("basePlateThickness", basePlateThickness);
    const outTopT = pick("topPlateThickness", topPlateThickness);
    const outBoltCount = pick("boltCount", boltCount);
    const outGussetW = pick("gussetAvgWidth", gussetAvgWidth);
    const minGap = minClearGapMm(input);
    const autoChair = r0(Math.max(outGussetW * Math.tan(60 * Math.PI / 180) + outBaseT + outTopT, outBaseT + outTopT + minGap));
    const outChair = pick("chairHeight", autoChair);
    return {
      basePlateOd: pick("basePlateOd", r0(outPcd + 2 * 120)),
      basePlateId: pick("basePlateId", basePlateId),
      basePlateThickness: outBaseT,
      topPlateOd: pick("topPlateOd", r0(outPcd + 2 * 120)),
      topPlateId: pick("topPlateId", topPlateId),
      topPlateThickness: outTopT,
      chairHeight: outChair,
      gussetHeight: outChair - outBaseT - outTopT,
      gussetAvgWidth: outGussetW,
      gussetThickness: pick("gussetThickness", r0(0.3 * outBaseT)),
      gussetCount: pick("gussetCount", outBoltCount),
      boltDia,
      nutAcrossFlats: pick("nutAcrossFlats", r0(1.73 * boltDia)),
      boltCount: outBoltCount,
      pcd: outPcd
    };
  }
  var verdict = (induced, allowable) => induced > allowable ? "CHECK" : induced > 0.9 * allowable ? "REVIEW" : "PASS";
  var LB_PER_KG = 2.20462;
  var MM_PER_IN = 25.4;
  var PSI_PER_KGCM2 = 14.2233;
  function baseDesign(input, zones, deadPlusImposed, designShear, designMoment, deadOnly = deadPlusImposed) {
    const geom = baseGeometry(input, zones);
    const concreteTable = CONCRETE_GRADES[input.base.concreteGrade];
    const LS = isLimitState(input);
    const fckGrade = parseFloat(String(input.base.concreteGrade).replace(/[^0-9.]/g, "")) || 20;
    const concrete = {
      ...concreteTable,
      // LS: IS 456:2000 cl 34.4 bearing 0.45 fck (A1/A2 taken as 1, conservative) and cl 26.2.1.1 design bond stress.
      allowableCompressive: LS ? 0.45 * fckGrade * KGCM2_PER_MPA : (input.assumptions.concreteAllowableKgCm2 || concreteTable.allowableCompressive),
      bond: LS ? lsBondStress(fckGrade) : concreteTable.bond,
      modularRatio: input.assumptions.concreteModularRatio || concreteTable.modularRatio
    };
    // WS: Veda convention of 1.5 on the bolt design moment. LS: the loads are already factored, so 1.0 (lsBoltMomentFactor, an assumption).
    const boltDesignMoment = designMoment * (LS ? (input.assumptions.lsBoltMomentFactor ?? 1) : 1.5);
    const plateDesignMoment = designMoment;
    // Tensile stress area As = pi/4 (d - 0.9382 p)^2 (ISO 898 / IS 1367 definition), less corrosion allowance on diameter.
    const minorDia = geom.boltDia - 0.9382 * threadPitch(geom.boltDia) - input.materials.foundationBoltCA;
    const boltArea = Math.PI / 4 * minorDia * minorDia;
    const boltGrade = LS
      ? { tensile: lsBoltTensionStress(input.materials.foundationBoltGrade, geom.boltDia, boltArea), shear: lsBoltShearStress(input.materials.foundationBoltGrade) }
      : BOLT_GRADES[input.materials.foundationBoltGrade];
    const interactionLimit = LS ? 1.0 : 1.4;   // LS: IS 800:2007 cl 10.3.6 (Vsb/Vdb)^2 + (Tb/Tdb)^2 <= 1.0; WS: IS 800:1984 cl 8.9.4.5 <= 1.4
    const d = geom.pcd / 10;
    const n2 = concrete.modularRatio;
    const t1 = geom.boltCount * boltArea / 100 / (Math.PI * d);
    const t2 = (geom.basePlateOd - geom.basePlateId) / 2 / 10 - t1;
    const solve2 = (fa, fc) => {
      const k = 1 / (1 + fa / (n2 * fc));
      const c = baseRingCoefficients(k);
      const boltRelief = deadOnly * (input.assumptions.boltDeadReliefFactor ?? 0);
      const Ft = (boltDesignMoment * 100 - boltRelief * c.z * d) / (c.j * d);
      const fs = Ft / (t1 * (d / 2) * c.Ct);
      const Fc = Ft + deadPlusImposed;
      const fcInduced = Fc / ((t2 + n2 * t1) * (d / 2) * c.Cc);
      return { fa, fc, k, ...c, Ft, fs, Fc, fcInduced };
    };
    const pass1 = solve2(boltGrade.tensile, 0.7 * concrete.allowableCompressive);
    let pass2 = solve2(pass1.fs, pass1.fcInduced);
    // The reports iterate k = 1/(1 + fs/(n fc)) until the bolt and concrete stresses stop changing (Hyderabad: k 0.1986 with fs 1029.6, fc 21.3).
    // Two passes left k about 8 % low and fc(max) about 10 % high; iterate to convergence (damped, 60 passes max).
    for (let it = 0; it < 60; it += 1) {
      const nxt = solve2(pass2.fs, pass2.fcInduced);
      const done = Math.abs(nxt.k - pass2.k) < 1e-7;
      pass2 = nxt;
      if (done) break;
    }
    const fcMax = pass2.fcInduced * ((2 * pass2.k * d + (t1 + t2)) / (2 * pass2.k * d));
    const boltShearStress = designShear / (geom.boltCount * boltArea / 100);
    // LS: fy / gamma_m0 (IS 800:2007 cl 8.2.1.2, elastic stress check). WS: 0.66 fy (IS 800:1984).
    const allowableBending = STEEL_GRADES[input.materials.basePartsGrade] * (LS ? 1 / LS_GAMMA_M0 : 0.66);
    const tBase = (geom.basePlateThickness - input.materials.basePlateCA) / 10;
    const lTop = (geom.topPlateOd - geom.pcd) / 2 / 10;
    const tTop = (geom.topPlateThickness - input.materials.topPlateCA) / 10;
    const boltLoad = pass2.fs * boltArea / 100;
    const gussetSpacing = Math.PI * (geom.pcd / 10) / geom.gussetCount;
    /* Base plate, Brownell & Young Ch.10 Table 10.3 as used in the Dynastac-type reports: M = |My coefficient at l/b| x (2/3) fc(max) x l^2,
       l = free length of the ring from the skirt OD to the plate OD, b = gusset spacing. The 2/3 on fc(max) is the average pressure over l.
       Reproduces Bhuj 2608, Haridwar 2021 and Sakshi 2420 kg*cm/cm to within 0.3 %; Hyderabad prints 2484 and this gives about +7 %.
       The report's l is the ring width less (2/3 d + 34) mm (62 mm for M42, 58 mm for M36) -- an empirical fit to those four reports, not a code clause. */
    const lBase = Math.max(((geom.basePlateOd - geom.basePlateId) / 2 - (2 / 3 * geom.boltDia + 34)) / 10, 0.1);
    const basePlateCoeff = plateMomentCoefficients(lBase / gussetSpacing);
    const basePlateMomentPerCm = Math.abs(basePlateCoeff.my) * (2 / 3) * fcMax * lBase * lBase;
    const basePlateStress = 6 * basePlateMomentPerCm / (tBase * tBase);
    /* Bond length: the anchor plate carries a share of the bolt load and bond takes the rest (the reference reports use 40-50 %).
       Effective bolt diameter D - 2.2 x corrosion allowance is an empirical fit: it reproduces the bond length of four reference
       designs (Hyderabad 680, Bhuj 722, Haridwar 587, Sakshi 467 mm) to within 0.5 %, but it is a fit to two corrosion values, not a code clause. */
    const bondShare = 1 - Math.min(Math.max(input.assumptions.anchorPlateLoadShare ?? 0.5, 0), 0.95);
    const boltDiaEffective = geom.boltDia - 2.2 * input.materials.foundationBoltCA;
    const effectiveBondStress = concrete.bond;
    const embedmentBondRequired = boltLoad * bondShare * 10 / (Math.PI * (boltDiaEffective / 10) * effectiveBondStress);
    // Concrete cone breakout, ACI 318-14 17.4.2 style (cast-in headed anchor, no edge).
    // ⚠ LOOKUP: not an IS 6533 / IS 456 provision. phi 0.70, f'c ~ 0.8 fck and
    // the 1.5 load factor are assumptions; group effect is the per-bolt share of
    // the projected ring along the PCD (conservative: all bolts taken as loaded).
    const coneFck = parseFloat(String(input.base.concreteGrade).replace(/[^0-9.]/g, "")) || 20;
    const coneFc = 0.8 * coneFck;
    const coneLoadFactor = LS ? 1 : (input.assumptions.coneLoadFactor ?? 1.5);   // LS: loads already factored
    const conePhi = 0.7;
    const coneRadius = geom.pcd / 2;
    const conePitch = Math.PI * geom.pcd / geom.boltCount;
    const coneCapacityKg = (hef) => {
      const nb = (hef >= 280 && hef <= 635 ? 3.9 * Math.pow(hef, 5 / 3) : 10 * Math.pow(hef, 1.5)) * Math.sqrt(coneFc);
      const a = 1.5 * hef;
      const ring = Math.PI * (Math.pow(coneRadius + a, 2) - Math.pow(Math.max(0, coneRadius - a), 2));
      const ratio = Math.min(1, ring / geom.boltCount / (9 * hef * hef));
      return conePhi * nb * ratio / 9.80665;
    };
    const coneDemandKg = boltLoad * coneLoadFactor;
    const embedmentConeRequired = (() => {
      if (!(coneDemandKg > 0)) return 0;
      let lo = 50, hi = 5e3;
      if (coneCapacityKg(hi) < coneDemandKg) return hi;
      for (let i = 0; i < 60; i += 1) {
        const mid = (lo + hi) / 2;
        if (coneCapacityKg(mid) >= coneDemandKg) hi = mid; else lo = mid;
      }
      return hi;
    })();
    /* Required embedment is the LARGER of the two anchorage checks, so the auto-sized bolt always clears both:
       bond / development length, IS 456:2000 cl 26.2.1, and concrete cone breakout, ACI 318 Ch 17 (IS 456, IS 800 and
       IS 6533 have no cone pull-out provision, so ACI 318 is the reference). Before 2.2.1 only bond was used here, so an
       auto-sized design could pass while failing its own cone check. */
    const embedmentGoverning = embedmentConeRequired > embedmentBondRequired ? "cone" : "bond";
    const embedmentRequired = Math.max(embedmentBondRequired, embedmentConeRequired);
    const embedmentProvided = input.base.overrides?.embedmentMm ?? embedmentRequired;
    const embedmentStatus = embedmentProvided >= embedmentRequired - 1e-6 ? "PASS" : "CHECK";
    const coneCapacityProvidedKg = coneCapacityKg(embedmentProvided);
    const coneRatio = coneCapacityProvidedKg > 0 ? coneDemandKg / coneCapacityProvidedKg : Infinity;
    const coneAutoSized = input.base.overrides?.embedmentMm == null;
    const coneStatus = coneRatio > 1 + 1e-6 ? "CHECK" : coneRatio > 0.9 && !coneAutoSized ? "REVIEW" : "PASS";
    const boltTopProjection = Math.ceil((0.8 * geom.boltDia + 6 + 5) / 5) * 5;
    const foundationBoltTotalLength = embedmentProvided + geom.chairHeight + boltTopProjection;
    const holeAreaCm2 = Math.PI / 4 * Math.pow(geom.boltDia / 10, 2);
    const anchorPlateGeometricFloor = Math.ceil(Math.max(geom.nutAcrossFlats, geom.boltDia * 1.3) / 10) * 10;
    const anchorPlateSideRaw = input.base.overrides?.anchorPlateSide ?? 3 * geom.boltDia;
    const anchorPlateSide = Math.max(anchorPlateSideRaw, anchorPlateGeometricFloor);
    const anchorPlateOverrideWasTooSmall = input.base.overrides?.anchorPlateSide != null && anchorPlateSideRaw < anchorPlateGeometricFloor;
    const anchorPlateNetAreaCm2 = Math.pow(anchorPlateSide / 10, 2) - holeAreaCm2;
    const anchorPlateShare = input.assumptions.anchorPlateLoadShare ?? 0.5;
    const anchorPlateBearingStress = boltLoad * anchorPlateShare / anchorPlateNetAreaCm2;
    const anchorPlateBearingAllowable = concrete.allowableCompressive;
    const anchorPlateBearingStatus = verdict(anchorPlateBearingStress, anchorPlateBearingAllowable);
    const anchorPlateOverhangCm = (anchorPlateSide - geom.nutAcrossFlats) / 2 / 10;
    const requiredThicknessCm = anchorPlateOverhangCm > 0 ? Math.sqrt(3 * anchorPlateBearingStress * anchorPlateOverhangCm * anchorPlateOverhangCm / allowableBending) : 0;
    const cantileverLowerBoundMm = Math.max(10, Math.ceil((requiredThicknessCm * 10 + input.materials.basePlateCA) / 5) * 5);
    const empiricalEstimateMm = 29 / 2184 * geom.boltDia * geom.boltDia - 407 / 1092 * geom.boltDia + 315 / 13;
    const anchorPlateThicknessIsAutoSized = input.base.overrides?.anchorPlateThickness == null;
    const anchorPlateThickness = input.base.overrides?.anchorPlateThickness ?? Math.max(cantileverLowerBoundMm, Math.round(empiricalEstimateMm));
    const anchorPlateCorrodedTCm = (anchorPlateThickness - input.materials.basePlateCA) / 10;
    const anchorPlateBendingStress = anchorPlateOverhangCm > 0 && anchorPlateCorrodedTCm > 0 ? 6 * (anchorPlateBearingStress * anchorPlateOverhangCm * anchorPlateOverhangCm / 2) / (anchorPlateCorrodedTCm * anchorPlateCorrodedTCm) : 0;
    const anchorPlateBendingStatus = verdict(anchorPlateBendingStress, allowableBending);
    const tGusset = (geom.gussetThickness - input.materials.gussetCA) / 10;
    // Brownell & Young Ch. 10, Eq. 10.43-10.45: the gusset stress is the bolt load over the area of two gussets, P / (2 l t), i.e. half the bolt load on each gusset.
    const gussetLoadFactor = input.assumptions.gussetLoadFactor ?? 0.5;
    const gussetLoadKg = boltLoad * gussetLoadFactor;
    const gussetBearingWidthMm = Math.min(geom.gussetAvgWidth, (geom.basePlateOd - (zones[zones.length - 1].bottomId + 2 * zones[zones.length - 1].thickness)) / 2);
    const gussetStress = gussetLoadKg / (tGusset * (gussetBearingWidthMm / 10));
    const ry = tGusset / Math.sqrt(12);
    // IS 800:1984 cl 5.2 / Table 5.2: effective length = K x L. Default 1.0 = held in position at both ends, not restrained against rotation (case c). Allowed 0.65 (a) / 0.80 (b) / 1.0 (c).
    const gussetK = input.assumptions.gussetEffLengthFactor ?? 1.0;
    const lambda = gussetK * geom.gussetHeight / 10 / ry;
    // IS 800:1984 cl. 5.1 / Table 5.1: sigma_ac = 0.6 fcc fy / (fcc^n + fy^n)^(1/n), n = 1.4, fcc = pi^2 E / lambda^2, E = 2.04e6 kg/cm2.
    // Reproduces the Hyderabad report's 375.1 kg/cm2 at lambda = 170.5 to within 0.5 %. (The earlier Euler / 2.5 gave 272.)
    const gussetFy = STEEL_GRADES[input.materials.basePartsGrade];
    const gussetFcc = Math.PI * Math.PI * 2.04e6 / (lambda * lambda);
    // LS: IS 800:2007 cl 7.1.2.1, fcd = (fy/gm0) / (phi + sqrt(phi^2 - lambda_e^2)), phi = 0.5 [1 + alpha (lambda_e - 0.2) + lambda_e^2],
    // lambda_e = sqrt(fy / fcc), buckling curve c (alpha 0.49) assumed for a solid plate (Table 7 does not list one).
    const lsGussetFcd = (() => {
      const le = Math.sqrt(gussetFy / gussetFcc);
      const phi = 0.5 * (1 + 0.49 * (le - 0.2) + le * le);
      return Math.min(gussetFy / LS_GAMMA_M0, gussetFy / LS_GAMMA_M0 / (phi + Math.sqrt(Math.max(phi * phi - le * le, 0))));
    })();
    const gussetAllowable = LS ? lsGussetFcd : Math.min(allowableBending, 0.6 * gussetFcc * gussetFy / Math.pow(Math.pow(gussetFcc, 1.4) + Math.pow(gussetFy, 1.4), 1 / 1.4));
    const lastZone = zones[zones.length - 1];
    const skirtOd = lastZone.bottomId + 2 * lastZone.thickness;
    const skirtSound = lastZone.thickness - input.materials.corrosionInternal - input.materials.corrosionExternal;
    const boltOffset = (geom.pcd - skirtOd) / 2;
    /* Top (compression) plate, Brownell & Young Ch. 10 (Table 10.6 gamma1), as in the Hyderabad report:
       My = P/(4 pi) [ (1 + mu) ln(2 l / (pi c)) + (1 - gamma1) ],  mu = 0.3, c = 0.865 x bolt dia (half across-corners of the nut),
       l = skirt OD to top-plate OD, b = gusset spacing, gamma1 read at max(l/b, b/l), P = the same bolt share the gussets carry.
       Reproduces the report's 1228.8 kg*cm/cm and 1279.9 kg/cm2 for Hyderabad (P 5647, l 251.3, b 365.2, c 36.4, gamma1 0.188). */
    const topPlateL = boltOffset + lTop * 10;
    const topPlateC = 0.865 * geom.boltDia;
    const topPlateGamma1 = gamma1(Math.max(topPlateL / (gussetSpacing * 10), (gussetSpacing * 10) / topPlateL));
    const topPlateLoadKg = boltLoad * (input.assumptions.topPlateLoadFactor ?? 1);   // B&Y Eq. 10.38-10.40: P is the maximum bolt load (Example 10.2 uses the whole bolt load)
    const topPlateMomentPerCm = topPlateLoadKg / (4 * Math.PI) * (1.3 * Math.log(2 * topPlateL / (Math.PI * topPlateC)) + 1 - topPlateGamma1);
    const topPlateStress = 6 * topPlateMomentPerCm / (tTop * tTop);
    const gussetArc = 2 * (Math.PI * geom.pcd / geom.gussetCount);
    const skirtRequiredAtChair = (() => {
      const Plb = boltLoad * LB_PER_KG;
      const aIn = boltOffset / MM_PER_IN;
      const mIn = gussetArc / MM_PER_IN;
      const hIn = geom.chairHeight / MM_PER_IN;
      const fPsi = allowableBending * PSI_PER_KGCM2;
      if (aIn <= 0 || mIn <= 0 || hIn <= 0 || fPsi <= 0) return 0;
      return 1.76 * Math.sqrt(Plb * aIn / (mIn * hIn * fPsi)) * MM_PER_IN;
    })();
    const skirtUtilisation = skirtSound > 0 ? skirtRequiredAtChair / skirtSound : Infinity;
    const gussetRequiredThickness = (() => {
      const Plb = boltLoad * LB_PER_KG;
      const lIn = geom.gussetAvgWidth / MM_PER_IN;
      const hIn = geom.gussetHeight / MM_PER_IN;
      if (lIn <= 0 || Plb <= 0) return 0;
      const t = Plb / (72e3 * lIn) * (1 + Math.sqrt(1 + 961 * hIn * hIn / Plb));
      return t * MM_PER_IN + input.materials.gussetCA;
    })();
    const slopingAngle = Math.atan2(geom.gussetHeight, geom.gussetAvgWidth) * 180 / Math.PI;
    const gussetReachesEdge = geom.gussetAvgWidth >= (geom.basePlateOd - skirtOd) / 2 - 1e-6;
    const verdictOf = (ratio) => ratio > 1 ? "CHECK" : ratio > 0.9 ? "REVIEW" : "PASS";
    const rho2 = input.materials.steelDensity * 1e3;
    const ring = (od, id, t) => Math.PI / 4 * (Math.pow(od / 1e3, 2) - Math.pow(id / 1e3, 2)) * (t / 1e3) * rho2;
    const basePlateW = ring(geom.basePlateOd, geom.basePlateId, geom.basePlateThickness);
    const topPlateW = ring(geom.topPlateOd, geom.topPlateId, geom.topPlateThickness);
    const gussetW = geom.gussetCount * (geom.gussetAvgWidth / 1e3) * (geom.gussetHeight / 1e3) * (geom.gussetThickness / 1e3) * rho2;
    const boltW = geom.boltCount * (Math.PI / 4) * Math.pow(geom.boltDia / 1e3, 2) * (foundationBoltTotalLength / 1e3) * rho2;
    const anchorPlateW = geom.boltCount * (Math.pow(anchorPlateSide / 1e3, 2) - Math.PI / 4 * Math.pow(geom.boltDia / 1e3, 2)) * (anchorPlateThickness / 1e3) * rho2;
    const computedWeight = basePlateW + topPlateW + gussetW + boltW + anchorPlateW;
    return {
      geometry: geom,
      computedWeight,
      embedmentRequired,
      embedmentBondRequired,
      embedmentConeRequired,
      embedmentGoverning,
      embedmentProvided,
      embedmentStatus,
      coneDemandKg,
      coneCapacityKg: coneCapacityProvidedKg,
      coneRatio,
      coneStatus,
      coneLoadFactor,
      anchorPlateSide,
      anchorPlateThickness,
      anchorPlateThicknessIsAutoSized,
      anchorPlateOverrideWasTooSmall,
      anchorPlateBearingStress,
      anchorPlateBearingAllowable,
      anchorPlateBearingStatus,
      anchorPlateBendingStress,
      anchorPlateBendingStatus,
      boltTopProjection,
      foundationBoltTotalLength,
      skirtRequiredAtChair,
      skirtFitted: lastZone.thickness,
      skirtUtilisation,
      skirtAtChairStatus: verdictOf(skirtUtilisation),
      gussetRequiredThickness,
      slopingAngle,
      minClearGap: minClearGapMm(input),
      slopingAngleStatus: slopingAngle >= 60 ? "PASS" : slopingAngle >= 58 ? "REVIEW" : "CHECK",
      gussetReachesEdge,
      gussetArc,
      boltOffset,
      pass1,
      pass2,
      modularRatio: n2,
      boltCircleDia: d,
      basePlateOverhang: lBase,
      basePlateCorrodedT: tBase,
      basePlateMoment: basePlateMomentPerCm,
      topPlateOverhang: lTop,
      topPlateCorrodedT: tTop,
      topPlateMoment: topPlateMomentPerCm,
      topPlateL,
      topPlateGamma1,
      gussetLoadKg,
      topPlateLoadKg,
      boltLoad,
      gussetSpacing,
      gussetCorrodedT: tGusset,
      gussetRadiusGyration: ry,
      gussetSlenderness: lambda,
      deadPlusImposed,
      designShear,
      designMoment,
      boltDesignMoment,
      plateDesignMoment,
      boltArea,
      allowableBoltTensile: boltGrade.tensile,
      allowableBoltShear: boltGrade.shear,
      t1,
      t2,
      k: pass2.k,
      Cc: pass2.Cc,
      Ct: pass2.Ct,
      z: pass2.z,
      j: pass2.j,
      boltTensileStress: pass2.fs,
      concreteStressPcd: pass2.fcInduced,
      concreteStressOuter: fcMax,
      allowableConcrete: concrete.allowableCompressive,
      boltShearStress,
      // IS 800:1984 cl 8.9.4.5: (tau/tau_all)^2 + (sigma/sigma_all)^2 <= 1.4, each ratio also <= 1.
      boltInteraction: Math.pow(pass2.fs / boltGrade.tensile, 2) + Math.pow(boltShearStress / boltGrade.shear, 2),
      designMethod: LS ? "LS" : "WS",
      interactionLimit,
      basePlateStress,
      topPlateStress,
      gussetStress,
      gussetAllowable,
      allowableBending,
      checks: {
        bolt: verdict(pass2.fs, boltGrade.tensile),
        concrete: verdict(fcMax, concrete.allowableCompressive),
        shear: verdict(boltShearStress, boltGrade.shear),
        interaction: verdict(Math.pow(pass2.fs / boltGrade.tensile, 2) + Math.pow(boltShearStress / boltGrade.shear, 2), interactionLimit),
        basePlate: verdict(basePlateStress, allowableBending),
        topPlate: verdict(topPlateStress, allowableBending),
        gusset: verdict(gussetStress, gussetAllowable),
        embedment: embedmentStatus,
        cone: coneStatus,
        anchorPlate: anchorPlateBearingStatus === "CHECK" || anchorPlateBendingStatus === "CHECK" ? "CHECK" : anchorPlateBearingStatus === "REVIEW" || anchorPlateBendingStatus === "REVIEW" ? "REVIEW" : "PASS"
      }
    };
  }

  // src/engine/flange.ts
  var r02 = (v) => Math.round(v);
  var r1 = (v) => Math.round(v * 10) / 10;
  function flangeRingMassKg(fl, steelDensity) {
    const area = Math.PI / 4 * ((fl.outerDia / 1e3) ** 2 - (fl.innerDia / 1e3) ** 2);
    return 2 * area * (fl.thickness / 1e3) * steelDensity * 1e3;
  }
  function flangeDesign(input, zones, loads, fields) {
    const LS = isLimitState(input);
    const combos = LS ? lsCombinations : activeCombinations(input.combinations).filter((c) => c.foundation);
    const H = input.geometry.totalHeight;
    const defaultBoltSize = input.flanges.boltSize;
    const overrides = input.flanges.overrides ?? [];
    const fy = STEEL_GRADES[input.materials.flangeGrade];
    const allowableStress = LS ? fy / LS_GAMMA_M0 : fy * input.assumptions.flangeAllowableFactor;
    const boltAllowableWS = BOLT_GRADES[input.materials.flangeBoltGrade].tensile;
    const widthGoverned = input.assumptions.plateMomentConvention === "width-governed";
    const rows = [];
    let cum = 0;
    for (let i = 0; i < zones.length - 1; i += 1) {
      const upper = zones[i];
      const lower = zones[i + 1];
      cum += upper.length;
      const el = H - cum;
      const n2 = Math.round(H - el);
      const ov = overrides[i] ?? {};
      const pick = (v, auto) => v !== void 0 && Number.isFinite(v) ? v : auto;
      const boltSize = pick(ov.boltSize, defaultBoltSize);
      const innerDia = pick(ov.innerDia, r1(Math.max(upper.bottomId + 2 * upper.thickness, lower.topId + 2 * lower.thickness) + 2));
      const pcd = pick(ov.pcd, r02(innerDia + 3.34 * boltSize));
      const outerDia = pick(ov.outerDia, r02(pcd + 3.34 * boltSize));
      const thickness = pick(ov.thickness, r02(Math.max(upper.thickness, lower.thickness) * 1.5 + input.materials.flangeCA));
      const boltCount = pick(ov.boltCount, Math.round(Math.PI * pcd / (6 * boltSize) / 4) * 4);
      let designMoment = 0;
      for (const c of combos) designMoment = Math.max(designMoment, comboMoment(c, fields, n2 - 1));
      const wDeadMax = Math.max(...combos.map((c) => comboAxial(c, fields, n2 - 1)), 0);
      // Minimum (resisting) dead weight above the joint: corroded shell steel only. The report subtracts its "Corro wt on the sect." (Hyderabad joint 5: 3809.9 kg,
      // against 9709 kg uncorroded), i.e. no ladders, platforms or flange rings, which may be absent or removed. Using the full weight under-stated bolt tension by ~10 %.
      const wDeadMin = loads.slice(0, n2).reduce((s, l2) => s + (l2.shellCorroded || 0), 0) * (LS ? 0.9 : 1);   // LS: 0.9 DL stabilising
      const b = (outerDia - innerDia) / 2;
      const l = Math.PI * pcd / boltCount;
      const liftPerBolt = 4 * designMoment * 100 / (boltCount * (pcd / 10));
      const boltTension = liftPerBolt - wDeadMin / boltCount;
      const g1 = gamma1(Math.max(l / b, b / l));
      const myTension = 0.25 * boltTension / Math.PI * (1.3 * Math.log(2 * b / (Math.PI * 0.865 * boltSize)) + 1 - g1);
      const tableRatio = widthGoverned ? b / l : l / b;
      const coeffs = plateMomentCoefficients(tableRatio);
      const compressionPerBolt = liftPerBolt + wDeadMax / boltCount;
      const q = compressionPerBolt / (b * l);
      const mx = coeffs.mx * q * l * l;
      const myComp = Math.abs(coeffs.my) * q * (widthGoverned ? b * b : l * l);
      const mComp = Math.max(mx, myComp);
      const minorDia = boltSize - 0.9382 * threadPitch(boltSize) - input.materials.flangeBoltCA;
      const boltArea = Math.max(Math.PI / 4 * minorDia * minorDia, 1e-6);
      const boltAllowable = LS ? lsBoltTensionStress(input.materials.flangeBoltGrade, boltSize, boltArea) : boltAllowableWS;
      const boltStress = boltTension > 0 ? boltTension / (boltArea / 100) : 0;
      const boltRatio = boltStress / boltAllowable;
      const boltStatus = boltRatio > 1 ? "CHECK" : boltRatio > 0.9 ? "REVIEW" : "PASS";
      const tCm = (thickness - input.materials.flangeCA) / 10;
      const maxMoment = Math.max(myTension, mx, myComp);
      const governingMoment = maxMoment === myTension ? "My tension" : maxMoment === mx ? "Mx compression" : "My compression";
      const inducedStress = 6 * maxMoment / (tCm * tCm);
      const ratio = inducedStress / allowableStress;
      const plateStatus = ratio > 1 ? "CHECK" : ratio > 0.9 ? "REVIEW" : "PASS";
      const status = plateStatus === "CHECK" || boltStatus === "CHECK" ? "CHECK" : plateStatus === "REVIEW" || boltStatus === "REVIEW" ? "REVIEW" : "PASS";
      rows.push({
        index: i + 1,
        el,
        zoneIndex: n2,
        wDeadMax,
        wDeadMin,
        radialWidth: b,
        boltPitch: l,
        boltArea,
        boltStress,
        allowableBoltStress: boltAllowable,
        boltRatio,
        boltStatus,
        governingMoment,
        outerDia,
        innerDia,
        pcd,
        thickness,
        boltSize,
        boltCount,
        designMoment,
        boltTension,
        myTension,
        mComp,
        inducedStress,
        allowableStress,
        ratio,
        status
      });
    }
    return rows;
  }

  // src/engine/defaults.ts
  var defaultAssumptions = {
    ktMode: "from-table",
    // Table 4 at the design temperature
    ktAnnexC: 0.804,
    // only used when ktMode is 'manual'
    importanceFactorI: 1.5,
    // IS 1893 (Part 4):2015 Table 9, steel stack
    responseReductionR: 2,
    // IS 1893 (Part 4):2015 Table 10, steel chimney
    bs4076K: 3,
    // flanged base
    allowableC: 1.3,
    deflectionLimitRatio: 200,
    heightFactorHs: 1,
    factorAThreshold: 21,
    assumedBasePartsKg: 1200,
    flangeAllowableFactor: 0.66,
    plateMomentConvention: "width-governed",
    sectionPropertyBasis: "exact-annulus",
    plateWidthLimit: 2500,
    // common IS 2062 stock width
    plateLengthLimit: 12e3,
    ductLoadKg: 0,
    ductLoadElevation: 0,
    elasticModulus: 1860000,
    femSolver: 1,
    boltDeadReliefFactor: 0,
    concreteAllowableKgCm2: 0,
    concreteModularRatio: 0,
    anchorPlateLoadShare: 0.5,
    gussetLoadFactor: 0.5,
    topPlateLoadFactor: 1,
    gussetEffLengthFactor: 1.0,
    pDeltaMode: 0,
    lugDynamicFactor: 1.5,
    lugSlingAngleDeg: 60,
    lugCount: 2,
    lugMinThicknessMm: 10,
    lugWeldAllowableMpa: 110,
    // IS 456:2000 cl 20.1 / 20.2: restoring >= 1.4 x overturning with only 0.9 x dead load counted, i.e. dead-load FOS >= 1.4 / 0.9.
    overturningFosRequired: 1.4 / 0.9,
    slidingFosRequired: 1.4 / 0.9,
    slidingFriction: 0.4,
    seismicMethod: 1,
    coneLoadFactor: 1.5,
    lsBoltMomentFactor: 1,
    // fatigue under vortex shedding (IS 800:2007 Section 13): 1 = checked; damping 0 = EN 1991-1-4 Table F.2 by lining;
    // inspection "poor" | "good" and fail-safe give gamma_mft (Table 25); life in years (IS 875-3:2015 Table 1: 50 years, general structures)
    fatigueOn: 1,
    fatigueDelta: 0,
    fatigueInspection: "poor",
    fatigueFailSafe: false,
    fatigueLife: 50,
    fatigueBoltsPreloaded: false,
    shapeFactors: {
      shellPlain: 0.7,
      shellStraked: 1.2,
      strakedDiameterFactor: 1.2,
      ladder: 1.2,
      ladderAreaPerM: 0.3,
      staircase: 1.25,
      staircaseAreaPerM: 1.2,
      platform: 1.2,
      platformArea: 1.1,
      deflectionUniform: 0
    }
  };
  var SHAPE_FACTOR_PRESETS = {
    "Workbook (attachments 1.2)": {
      shellPlain: 0.7,
      shellStraked: 1.2,
      ladder: 1.2,
      staircase: 1.25,
      platform: 1.2
    },
    "Dynastac (uniform 0.70)": {
      shellPlain: 0.7,
      shellStraked: 1.2,
      ladder: 0.7,
      staircase: 0.7,
      platform: 0.7
    }
  };
  // src/engine/tower.ts
  // Structurally supported stack: square lattice tower + stack in one 3D frame model.
  // Analysis: linear elastic, first order, direct stiffness (6 DOF per node). Validated against the
  // Ankleshwar 36 m / 700 STAAD model (reactions within 0.1-0.7 %, frequencies within 0.7 %).
  // Member checks: IS 800:2007 Section 11 (working stress) and Sections 7-9 (limit state).
  // Tower wind: IS 875 (Part 3):2015 cl 7.4.3.5, Table 34 (square towers of circular members).

  // IS 1239 (Part 1):2004 Tables 3, 4, 5 -- thickness (mm) by nominal bore; nominal OD (mm).
  var IS1239_OD = { 15: 21.3, 20: 26.9, 25: 33.7, 32: 42.4, 40: 48.3, 50: 60.3, 65: 76.1, 80: 88.9, 100: 114.3, 125: 139.7, 150: 165.1 };
  var IS1239_T = {
    L: { 15: 2, 20: 2.3, 25: 2.6, 32: 2.6, 40: 2.9, 50: 2.9, 65: 3.2, 80: 3.2, 100: 3.6 },
    M: { 15: 2.6, 20: 2.6, 25: 3.2, 32: 3.2, 40: 3.2, 50: 3.6, 65: 3.6, 80: 4, 100: 4.5, 125: 4.8, 150: 4.8 },
    H: { 15: 3.2, 20: 3.2, 25: 4, 32: 4, 40: 4, 50: 4.5, 65: 4.5, 80: 4.8, 100: 5.4, 125: 5.4, 150: 5.4 }
  };
  // Channel used for the stack-to-tower struts. SP 6(1) properties -- to be confirmed against the purchase standard.
  // Medium weight channels. ISMC150 as first entered (SP 6). The others from IS 808:1989 Table 4.1: mass, area, D, B, web t,
  // flange T, Ix, Iy. J by the thin-wall sum (2 B T^3 + (D - 2T) t^3) / 3. ISMC100 is left out: its row is not legible in the copy read.
  var TOWER_CHANNELS = { ISMC150: { A: 20.88, Izz: 779.4, Iyy: 102.3, J: 4.6, h: 150, mass: 16.4, B: 75, tw: 5.4, tf: 9.0 } };
  for (const [d, mass, A, B, tw, tf, Ix, Iy] of [[75, 7.14, 9.10, 40, 4.8, 7.5, 78.5, 12.9], [125, 13.1, 16.7, 65, 5.3, 8.2, 425, 61.1], [175, 19.6, 24.9, 75, 6.0, 10.2, 1240, 122], [200, 22.3, 28.5, 75, 6.2, 11.4, 1830, 141],
    [225, 26.1, 33.3, 80, 6.5, 12.4, 2710, 188], [250, 30.6, 39.0, 80, 7.2, 14.1, 3880, 211], [300, 36.3, 46.3, 90, 7.8, 13.6, 6420, 313], [350, 42.7, 54.4, 100, 8.3, 13.5, 10000, 434], [400, 50.1, 63.8, 100, 8.8, 15.3, 15200, 508]])
    TOWER_CHANNELS["ISMC" + d] = { A, Izz: Ix, Iyy: Iy, J: +((2 * B * tf ** 3 + (d - 2 * tf) * tw ** 3) / 3 / 1e4).toFixed(2), h: d, mass, B, tw, tf, is808: true };
  // IS 4923 square hollow sections (cold-formed): corner radii taken as 2t outside / t inside, which reproduces STAAD's
  // Indian TUB table areas (Chakan: 0.01 % on the total dead load). IS 808 equal angles from their dimensions (root fillet
  // ignored: within about 1 % of SP 6 areas).
  var SHS_SIZES = [[40, 3.2], [50, 3.2], [50, 4], [60, 3.2], [60, 4], [72, 4], [72, 4.8], [75, 4.9], [80, 4], [80, 4.8], [91.5, 4.5], [91.5, 5.4], [100, 4], [100, 5], [100, 6], [113.5, 4.8], [113.5, 5.4], [125, 5], [125, 6], [132, 4.8], [132, 6], [150, 5], [150, 6], [150, 8], [180, 6], [180, 8]];
  var ISA_SIZES = [[35, 5], [40, 5], [45, 5], [50, 5], [50, 6], [55, 6], [60, 6], [65, 6], [65, 8], [70, 6], [75, 6], [75, 8], [80, 8], [90, 8], [100, 8], [100, 10]];
  function twAngleProps(b, t) {   // cm in, cm out; equal angle, legs along +x and +y from the heel
    const A = t * (2 * b - t), c = (b * b + b * t - t * t) / (2 * (2 * b - t));
    const Ixx = (t * Math.pow(b - c, 3) + b * Math.pow(c, 3) - (b - t) * Math.pow(c - t, 3)) / 3;
    // product of inertia about the centroid from two rectangles: leg 1 (b x t along x), leg 2 (t x (b - t) along y)
    const a1 = b * t, x1 = b / 2 - c, y1 = t / 2 - c, a2 = t * (b - t), x2 = t / 2 - c, y2 = t + (b - t) / 2 - c;
    const Ixy = a1 * x1 * y1 + a2 * x2 * y2;
    const Iuu = Ixx + Math.abs(Ixy), Ivv = Ixx - Math.abs(Ixy);
    return { A, c, Ixx, Iuu, Ivv, rxx: Math.sqrt(Ixx / A), rvv: Math.sqrt(Ivv / A), J: (2 * b - t) * t * t * t / 3, Ze: Ixx / (b - c) };
  }
  function towerSectionList() {
    const out = [];
    for (const [B, t] of SHS_SIZES) out.push({ key: `SHS${B}x${t}`, label: `SHS ${B} x ${B} x ${t} (IS 4923)` });
    for (const [b, t] of ISA_SIZES) { out.push({ key: `ISA${b}x${t}`, label: `ISA ${b} x ${b} x ${t} (IS 808)` }); out.push({ key: `2ISA${b}x${t}`, label: `2 ISA ${b} x ${b} x ${t} back to back` }); }
    for (const cls of ["L", "M", "H"]) for (const nb of Object.keys(IS1239_T[cls])) out.push({ key: nb + cls, label: `${nb} NB ${{ L: "light", M: "medium", H: "heavy" }[cls]} (${IS1239_OD[nb]} x ${IS1239_T[cls][nb]})` });
    for (const k of Object.keys(TOWER_CHANNELS)) out.push({ key: k, label: k + (TOWER_CHANNELS[k].is808 ? " (IS 808 Table 4.1)" : " (SP 6 properties, confirm)") });
    return out;
  }
  function towerSection(key) {
    let mm;
    if ((mm = /^SHS([\d.]+)x([\d.]+)$/.exec(key || ""))) {
      const B = +mm[1] / 10, t = +mm[2] / 10, ro = 2 * t, ri = t;   // cm
      const As = B * B - (B - 2 * t) ** 2, A = As - (4 - Math.PI) * (ro * ro - ri * ri);
      const Is = (B ** 4 - (B - 2 * t) ** 4) / 12, I = Is * A / As, Zps = (B ** 3 - (B - 2 * t) ** 3) / 4;
      return { key, type: "shs", D: B * 10, t: t * 10, A, Iz: I, Iy: I, J: 2 * I * 0.8, Ze: I / (B / 2), Zp: Zps * A / As, r: Math.sqrt(I / A), Av: A / 2, massPerM: A * 0.785 };
    }
    if ((mm = /^(2)?ISA([\d.]+)x([\d.]+)$/.exec(key || ""))) {
      const b = +mm[2] / 10, t = +mm[3] / 10, g = 1.0, a = twAngleProps(b, t);   // g: gap between the backs (cm), assumption 10 mm gusset
      if (!mm[1]) return { key, type: "angle", D: b * 10, b: b * 10, t: t * 10, A: a.A, Iz: a.Ixx, Iy: a.Ixx, J: a.J, Ze: a.Ze, r: a.rvv, rvv: a.rvv, rxx: a.rxx, Av: b * t, massPerM: a.A * 0.785, c: a.c * 10 };
      const Ix2 = 2 * a.Ixx, Iy2 = 2 * (a.Ixx + a.A * (a.c + g / 2) ** 2);
      return { key, type: "dangle", D: b * 10, b: b * 10, t: t * 10, A: 2 * a.A, Iz: Ix2, Iy: Iy2, J: 2 * a.J, Ze: Ix2 / (b - a.c), r: Math.sqrt(Math.min(Ix2, Iy2) / (2 * a.A)), Av: 2 * b * t, massPerM: 2 * a.A * 0.785, c: a.c * 10 };
    }
    if (TOWER_CHANNELS[key]) {
      const c = TOWER_CHANNELS[key];
      return { key, type: "channel", A: c.A, Iz: c.Izz, Iy: c.Iyy, J: c.J, Ze: c.Izz / (c.h / 20), r: Math.sqrt(c.Iyy / c.A), rz: Math.sqrt(c.Izz / c.A), massPerM: c.mass ?? c.A * 0.785, D: c.h, t: 0, tf: c.tf, tw: c.tw, B: c.B };
    }
    const m = /^(\d+)([LMH])$/.exec(key || "");
    if (!m || !IS1239_T[m[2]][m[1]]) throw new Error("Unknown tower section " + key);
    const D = IS1239_OD[m[1]] / 10, t = IS1239_T[m[2]][m[1]] / 10, d = D - 2 * t;   // cm
    const A = Math.PI * (D * D - d * d) / 4, I = Math.PI * (D ** 4 - d ** 4) / 64;
    return { key, type: "pipe", D: D * 10, t: t * 10, A, Iz: I, Iy: I, J: 2 * I, Ze: I / (D / 2), Zp: (D ** 3 - d ** 3) / 6, r: Math.sqrt(I / A), Av: 2 * A / Math.PI, massPerM: A * 0.785 };
  }
  var defaultTower = {
    baseWidth: 3.95,               // m, c/c of legs, square tower
    levels: [2, 5, 8, 11, 14, 17, 19.5, 22.5, 25.5, 27.75, 30.25, 32.375, 34.5],   // m above stack base; last = top platform
    bracing: "invertedV",          // "invertedV" | "X"
    legSections: [{ toEl: 17, section: "100M" }, { toEl: 999, section: "65H" }],
    horizontalSection: "50H",
    bracingSection: "50H",
    topPerimeterSection: "65H",
    topGridSection: "50H",
    tieFrameSection: "50H",
    strutSection: "ISMC150",
    tieLevels: [19.5, 25.5, 30.25, 34.5],
    tieHalfSize: 0.475,            // m, half side of the square tie frame round the stack
    gratingSpacing: 0.8,           // m, max spacing of top grid beams
    legSupport: "fixed",           // "fixed" | "pinned"
    stackBase: "envelope",         // "fixed" | "pinned" | "envelope": analyse both and design every part for the worse
    selfWeightFactor: 1.1,         // connections, gussets
    gratingDead: 45,               // kg/m2
    gratingLive: 250,              // kg/m2
    railingWeight: 26.1,           // kg/m on the top perimeter
    railingArea: 0.39,             // m2 per m
    railingCf: 0.8,
    towerKd: 1,                    // IS 875-3:2015 cl 7.2.1 allows 0.90 for lattice towers
    fy: 2141,                      // kg/cm2 = 210 MPa: IS 1239 gives no yield strength; IS 1161 YSt 210 (fu 330 MPa, matching IS 1239's 320 MPa) is the
                                   // nearest structural-tube grade. Use more only with mill certificates or tubes bought to IS 1161 (IS 800 cl 2.2.3, 2.2.3.1)
    E: 2.0394e6,                   // kg/cm2 (2.0E5 N/mm2, IS 800 cl 2.2.4.1)
    bucklingClass: "b",            // Table 10: cold-formed hollow sections
    kFactor: 1,                    // effective length factor on member length (cl 7.2.4 allows 0.7-1.0 in braced frames)
    effLengths: {},                // optional fixed effective lengths (m) by group: leg, horizontal, bracing, topPerimeter, topGrid, tieFrame, strut
    windIncrease: 1,               // IS 800 cl 11.1.4 (not applied to DL + WL)
    duct: { el: 0, Fx: 0, Fy: 0, Fz: 0 },
    legBolts: { count: 4, dia: 27, grade: "4.6", pcd: 0.31 },
    responseReductionR: 4,         // IS 1893 (Part 1):2016 Table 9 / IS 800:2007 Table 23: ordinary concentrically braced frame
    seismicLiveFraction: 0.25,     // IS 1893 (Part 1) Table 10, imposed load up to 3 kN/m2
    seismicModes: 12,
    uniformDiameter: true,         // stack is a uniform cylinder, no flare (set false only for an existing flared stack)
    ladderOnTower: true,           // legacy flag; ladderPosition decides (false here = ladder stays on the stack)
    ladderFace: 1,
    ladderPosition: null,          // "inside" (default): staggered flights inside the tower, switching sides at each deck
                                   // "outside": one ladder outside face ladderFace, ground to top (validated Ankleshwar layout)
                                   // "stack": ladder on the stack shell
    platformsOn: "tower",          // "tower": Platforms-tab platforms become tower decks at tower levels; "stack": brackets on the shell
    deckLevels: [],                // extra tower decks (m); filled from the Platforms tab when platformsOn = "tower"
    headroomMin: 2.1,              // m clear above a deck (assumption: common plant-access practice; no IS clause)
    entryPanel: "diagonal",        // inside ladder: bottom panel of the front face braced by one diagonal, high on the ladder side
    entryBracingSection: "100M",   // that diagonal is long (about 4.8 m): sized for KL/r within 180
    entryClearHeight: 2.0,         // m (assumption)
    entryClearWidth: 0.7,          // m (assumption)
    hatchDepth: 1.0, hatchWidth: 0.9,  // m, opening in the deck where a flight arrives
    legPlate: { B: 330, t: 25, fyMpa: 250, fuMpa: 410, weld: 6 },        // mm; square plate under each leg, IS 2062 E250
    raft: { L: 0, D: 0, overhang: 0.75, legPedestal: 0.5 },              // m / mm: 0 = size automatically
    joints: {                                                             // end connections, bolts in single shear on a gusset (mm)
      bracing: { n: 2, d: 16, grade: "4.6", t: 8 }, horizontal: { n: 2, d: 16, grade: "4.6", t: 8 }, grid: { n: 2, d: 16, grade: "4.6", t: 8 },
      strut: { n: 2, d: 20, grade: "4.6", t: 10 }, legSplice: { n: 4, d: 20, grade: "8.8" }, gussetFyMpa: 250, gussetFuMpa: 410, gussetFreeLength: 150
    },
    collar: { b: 150, t: 16, fyMpa: 250, fuMpa: 410, weld: 6 },          // tie collar: flat ring b (radial) x t (mm) welded round the stack
    edits: null,                   // member-by-member changes from the 3D builder: { remove, sections, add }
    swayLimit: 200,                // tower top sway under wind, height / this. IS 6533-2 cl 7.4 (h/200 for the chimney) applied to its supporting tower: an assumption, the code gives no separate value
    deckDeflectionLimit: 300,      // deck under imposed load, span / this. IS 800:2007 Table 6: floor, elements not susceptible to cracking
    deckRestrained: true,          // grating fixed to every deck beam so the compression flange is held (IS 800 cl 8.2.1)
    exposed: true,                 // tower steel exposed to the weather (IS 6533-2 cl 7.3.3 minimum thickness)
    railing: { height: 1.0, postSpacing: 1.5, post: "ISA50x6", load: 0.35 },   // load kN/m at handrail level: IS 875 (Part 2):1987 cl 5.1 Table 3, light access gangway over 600 mm wide. Height, spacing and post are inputs to confirm on the drawing
    legs: 4,                       // 4 = square tower, 3 = equilateral triangular tower (IS 875-3 Tables 33, 35)
    topWidth: 0,                   // m, width at the top of a tapered tower (0 or the base width = straight tower)
    taperTopEl: 0,                 // m, elevation where the taper ends (0 = the tower top); straight above it
    bracingPatterns: [],           // [{ toEl, pattern }] bracing pattern by height zone ("invertedV" | "X" | "V" | "diagonal"); empty = one pattern
    guide: { erectionTemp: 30, tolerance: 10, plateT: 12, friction: 0.3 },   // tie guides: degC at erection, mm each way, guide plate mm, steel-on-steel (assumptions)
    fyRolled: 2549,
    bracingSlenderness: "strict",  // "strict": Table 3 (i) 180 for any gravity compression; "windOnly": bracing at 250 under Table 3 (iii)                // kg/cm2 = 250 MPa: angles and channels to IS 2062 E250 (IS 800 Table 1)
    bracingSections: [],           // optional [{toEl, section}] bracing by height (overrides bracingSection below toEl)
    secondOrder: true              // P-delta: wind cases solved with the geometric stiffness of the gravity axial forces (IS 800 cl 4.4.3.1(b), Annex B)
  };
  /** Fits a (default) tower to the stack on switching to structurally supported: top platform 1.5 m below the stack top,
   *  first level high enough for the ground entry of an inside ladder, and Platforms-tab platforms moved onto tower levels
   *  that leave the required headroom. Mutates and returns the input; .moves lists what was changed. */
  function fitTowerToStack(d) {
    d.support = d.support || { type: "structural" };
    d.support.tower = Object.assign(JSON.parse(JSON.stringify(defaultTower)), d.support.tower || {});
    const T = d.support.tower, H = d.geometry.totalHeight, moves = [];
    let top = Math.max(...T.levels);
    if (top > H - 1.5) {
      const k = (H - 1.5) / top, r2 = (v) => Math.round(v * k * 20) / 20;
      T.levels = T.levels.map(r2); T.tieLevels = T.tieLevels.map(r2);
      T.legSections = T.legSections.map((x) => ({ toEl: x.toEl > 500 ? x.toEl : r2(x.toEl), section: x.section }));
      moves.push(`Tower scaled to a top platform at ${r2(top)} m (1.5 m below the stack top).`);
      top = r2(top);
    }
    // Stack taller than the tower: add panels at the tower's usual panel height up to a top platform 1.5 m below the
    // stack top, and tie levels at the tower's usual tie spacing (the top platform is always tied). Not for tapered towers,
    // whose taper is set by the user.
    if (top < H - 1.5 - 0.5 && !towerIsTapered(T)) {
      const target = H - 1.5, r20 = (v) => Math.round(v * 20) / 20;
      const lv = [...new Set(T.levels)].sort((a, b) => a - b);
      const gaps = lv.slice(1).map((v, i) => v - lv[i]).sort((a, b) => a - b);
      const pan = Math.max(1.5, Math.min(3.5, gaps[Math.floor(gaps.length / 2)] || 3));
      const n = Math.max(1, Math.ceil((target - top) / pan - 1e-9)), step = (target - top) / n;
      const added = [];
      for (let k = 1; k <= n; k++) added.push(k === n ? r20(target) : r20(top + k * step));
      T.levels = [...lv, ...added];
      const tl = [...new Set(T.tieLevels)].sort((a, b) => a - b);
      const tg = tl.slice(1).map((v, i) => v - tl[i]).sort((a, b) => a - b);
      const tsp = tg.length ? tg[Math.floor(tg.length / 2)] : 5;
      const newTies = []; let last = tl.length ? tl[tl.length - 1] : top;
      added.forEach((l, k) => { if (l - last >= tsp - 1e-6 || k === added.length - 1) { newTies.push(l); last = l; } });
      T.tieLevels = [...tl, ...newTies];
      moves.push(`Tower extended to a top platform at ${r20(target)} m (1.5 m below the stack top): ${added.length} level${added.length > 1 ? "s" : ""} added about ${round2(step, 2)} m apart, tie level${newTies.length > 1 ? "s" : ""} added at ${newTies.join(", ")} m. Member sizes are not changed: check them under Tower.`);
      top = r20(target);
    } else if (top < H - 1.5 - 0.5) moves.push(`Tapered tower: its top platform (${top} m) is below the stack top less 1.5 m; extend the levels under Tower.`);
    T.levels = [...new Set(T.levels)].sort((a, b) => a - b);
    if (!towerIsTri(T) && !towerIsTapered(T) && towerLadderPosition(T) === "inside" && T.baseWidth / 2 - T.tieHalfSize < 1.0) {
      T.ladderPosition = "outsideAlternate";
      moves.push(`Tower too narrow for a caged ladder inside (${(T.baseWidth / 2 - T.tieHalfSize).toFixed(2)} m between leg and tie frame): ladders put outside, alternating faces.`);
    }
    if (towerLadderPosition(T) === "inside") {
      const need = T.entryClearHeight + 0.7;   // diagonal entry panel: about 0.7 m lost over the door width
      if (T.levels[0] < need - 1e-9) { T.levels = [need, ...T.levels.filter((l) => l > need + 1.0)]; moves.push(`First tower level raised to ${need} m for the ground entry to the ladder.`); }
    }
    if ((T.platformsOn ?? "tower") === "tower") {
      const lv = T.levels, ok = lv.filter((l, i) => i === lv.length - 1 || lv[i + 1] - l >= T.headroomMin + 0.1);
      d.geometry.platforms = (d.geometry.platforms || []).map((p) => {
        if (!(p.el > 0)) return p;
        const best = ok.reduce((b, l) => Math.abs(l - p.el) < Math.abs(b - p.el) ? l : b, ok[ok.length - 1]);
        if (Math.abs(best - p.el) > 1e-6) moves.push(`Platform at ${p.el} m moved to the tower level at ${best} m.`);
        return { ...p, el: best };
      });
      const seen = new Set(); d.geometry.platforms = d.geometry.platforms.filter((p) => { const k2 = p.el.toFixed(3); if (seen.has(k2)) return false; seen.add(k2); return true; });
    }
    d.fitMoves = moves;
    return d;
  }
  function towerIsTapered(T) { return Number(T.topWidth) > 0 && Number(T.topWidth) < Number(T.baseWidth) - 1e-9; }
  function towerLadderPosition(T) {
    const p0 = towerLadderPosition0(T);
    if (towerIsTri(T)) return p0 === "stack" ? "stack" : "outside";   // three-leg tower: one ladder up a face, or on the stack
    // tapered tower: separate vertical flights cannot run outside an inclined face, so they go inside; a single ladder "outside"
    // (weight and wind only) stays, following the slope of the face
    return towerIsTapered(T) && p0 === "outsideAlternate" ? "inside" : p0;
  }
  function towerLadderPosition0(T) { return T.ladderPosition || (T.ladderOnTower === false ? "stack" : "inside"); }

  // ---- frame solver (validated: fem unit tests + Ankleshwar STAAD model) ----
  function twAxes(pi, pj) {
    const d = [pj[0] - pi[0], pj[1] - pi[1], pj[2] - pi[2]], L = Math.hypot(d[0], d[1], d[2]);
    const x = [d[0] / L, d[1] / L, d[2] / L];
    let z;
    if (Math.abs(x[0]) < 1e-9 && Math.abs(x[2]) < 1e-9) z = [0, 0, 1];
    else { const c = [x[1] * 0 - x[2] * 1, x[2] * 0 - x[0] * 0, x[0] * 1 - x[1] * 0]; const l = Math.hypot(c[0], c[1], c[2]); z = [c[0] / l, c[1] / l, c[2] / l]; }
    const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
    return { L, R: [x, y, z] };
  }
  function twKLocal(m, L) {
    const k = Array.from({ length: 12 }, () => new Float64Array(12));
    const set = (i, j, v) => { k[i][j] += v; if (i !== j) k[j][i] += v; };
    const EA = m.E * m.A / L; set(0, 0, EA); set(6, 6, EA); set(0, 6, -EA);
    if (m.truss) return k;
    const GJ = m.G * m.J / L; set(3, 3, GJ); set(9, 9, GJ); set(3, 9, -GJ);
    const EIz = m.E * m.Iz, EIy = m.E * m.Iy, L2 = L * L, L3 = L2 * L;
    set(1, 1, 12 * EIz / L3); set(7, 7, 12 * EIz / L3); set(1, 7, -12 * EIz / L3);
    set(1, 5, 6 * EIz / L2); set(1, 11, 6 * EIz / L2); set(5, 7, -6 * EIz / L2); set(7, 11, -6 * EIz / L2);
    set(5, 5, 4 * EIz / L); set(11, 11, 4 * EIz / L); set(5, 11, 2 * EIz / L);
    set(2, 2, 12 * EIy / L3); set(8, 8, 12 * EIy / L3); set(2, 8, -12 * EIy / L3);
    set(2, 4, -6 * EIy / L2); set(2, 10, -6 * EIy / L2); set(4, 8, 6 * EIy / L2); set(8, 10, 6 * EIy / L2);
    set(4, 4, 4 * EIy / L); set(10, 10, 4 * EIy / L); set(4, 10, 2 * EIy / L);
    return k;
  }
  function twEqUniform(wl, L, truss) {
    const p = new Float64Array(12);
    p[0] = p[6] = wl[0] * L / 2; p[1] = p[7] = wl[1] * L / 2; p[2] = p[8] = wl[2] * L / 2;
    if (!truss) { p[5] = wl[1] * L * L / 12; p[11] = -wl[1] * L * L / 12; p[4] = -wl[2] * L * L / 12; p[10] = wl[2] * L * L / 12; }
    return p;
  }
  function twEqPoint(Pl, a, L, truss) {
    const b = L - a, p = new Float64Array(12);
    p[0] = Pl[0] * b / L; p[6] = Pl[0] * a / L;
    if (truss) { p[1] = Pl[1] * b / L; p[7] = Pl[1] * a / L; p[2] = Pl[2] * b / L; p[8] = Pl[2] * a / L; return p; }
    const L2 = L * L, L3 = L2 * L;
    p[1] = Pl[1] * b * b * (3 * a + b) / L3; p[7] = Pl[1] * a * a * (a + 3 * b) / L3; p[5] = Pl[1] * a * b * b / L2; p[11] = -Pl[1] * a * a * b / L2;
    p[2] = Pl[2] * b * b * (3 * a + b) / L3; p[8] = Pl[2] * a * a * (a + 3 * b) / L3; p[4] = -Pl[2] * a * b * b / L2; p[10] = Pl[2] * a * a * b / L2;
    return p;
  }
  function twCondense(k, rel) {
    const r = [], c = [];
    for (let i = 0; i < 12; i++) (rel && rel[i] ? r : c).push(i);
    if (!r.length) return { k, cp: (p) => p };
    const nr = r.length, A = r.map((i) => r.map((j) => k[i][j])), I = r.map((_, i) => r.map((_, j) => i === j ? 1 : 0));
    for (let i = 0; i < nr; i++) {
      let piv = A[i][i]; if (Math.abs(piv) < 1e-20) piv = 1e-20;
      for (let j = 0; j < nr; j++) { A[i][j] /= piv; I[i][j] /= piv; }
      for (let q = 0; q < nr; q++) if (q !== i) { const f3 = A[q][i]; if (f3) for (let j = 0; j < nr; j++) { A[q][j] -= f3 * A[i][j]; I[q][j] -= f3 * I[i][j]; } }
    }
    const kc = Array.from({ length: 12 }, () => new Float64Array(12));
    for (const a of c) for (const b of c) { let s = k[a][b]; for (let x = 0; x < nr; x++) { const kax = k[a][r[x]]; if (!kax) continue; for (let y = 0; y < nr; y++) s -= kax * I[x][y] * k[r[y]][b]; } kc[a][b] = s; }
    const cp = (p) => { const q = new Float64Array(12); for (const a of c) { let s = p[a]; for (let x = 0; x < nr; x++) { const kax = k[a][r[x]]; if (!kax) continue; for (let y = 0; y < nr; y++) s -= kax * I[x][y] * p[r[y]]; } q[a] = s; } return q; };
    return { k: kc, cp };
  }
  function twToGlobal(R, v) { const g = new Float64Array(12); for (let b = 0; b < 4; b++) for (let i = 0; i < 3; i++) { let s = 0; for (let j = 0; j < 3; j++) s += R[j][i] * v[b * 3 + j]; g[b * 3 + i] = s; } return g; }
  function twToLocal(R, v) { const l = new Float64Array(12); for (let b = 0; b < 4; b++) for (let i = 0; i < 3; i++) { let s = 0; for (let j = 0; j < 3; j++) s += R[i][j] * v[b * 3 + j]; l[b * 3 + i] = s; } return l; }
  function twKGlobal(R, kl) {
    const kg = Array.from({ length: 12 }, () => new Float64Array(12));
    for (let bi = 0; bi < 4; bi++) for (let bj = 0; bj < 4; bj++) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      let s = 0; for (let p = 0; p < 3; p++) for (let q = 0; q < 3; q++) s += R[p][i] * kl[bi * 3 + p][bj * 3 + q] * R[q][j];
      kg[bi * 3 + i][bj * 3 + j] = s;
    }
    return kg;
  }
  /** model: {nodes: Map id->[x,y,z] (m), members: [{id,i,j,E,G,A,Iy,Iz,J (kg, m),truss,rel}], supports: Map id->[6 flags]}
   *  Loads: {id, nodal:[{node,F:[6]}], member:[{member,type:'UNI'|'CON',vec:[gx,gy,gz],w|P,a}]} */
  /** opts.geoN: Map member id -> axial force N (kg, + tension) for the geometric (P-delta) stiffness of a second-order run. */
  function frameAnalyse(model, opts = {}) {
    // node order by elevation then plan: keeps the profile of the stiffness matrix narrow
    const ids = [...model.nodes.keys()].sort((a, b) => { const p = model.nodes.get(a), q = model.nodes.get(b); return p[1] - q[1] || p[0] - q[0] || p[2] - q[2]; });
    const idx = new Map(ids.map((id, i) => [id, i])); const n = ids.length * 6;
    const restrained = new Uint8Array(n);
    for (const [id, f3] of model.supports) for (let d = 0; d < 6; d++) if (f3[d]) restrained[idx.get(id) * 6 + d] = 1;
    for (const id of model.twistLock || []) restrained[idx.get(id) * 6 + 4] = 1;   // see buildTower: stack twist about its own axis
    const mem = new Map(); const K = new Float64Array(n * n);
    for (const m of model.members) {
      const { L, R } = twAxes(model.nodes.get(m.i), model.nodes.get(m.j));
      const { k: kl, cp } = twCondense(twKLocal(m, L), m.rel);
      const kg = twKGlobal(R, kl);
      const a = idx.get(m.i) * 6, b = idx.get(m.j) * 6; const dof = [];
      for (let d = 0; d < 6; d++) dof.push(a + d); for (let d = 0; d < 6; d++) dof.push(b + d);
      for (let p = 0; p < 12; p++) for (let q = 0; q < 12; q++) K[dof[p] * n + dof[q]] += kg[p][q];
      // geometric stiffness (string / P-delta form): (N/L)(I - x x^T) on the translations of both ends
      const N0 = opts.geoN ? (opts.geoN.get(m.id) || 0) : 0;
      if (N0) {
        const x = R[0], c = N0 / L;
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
          const g = c * ((i === j ? 1 : 0) - x[i] * x[j]); if (!g) continue;
          K[(a + i) * n + (a + j)] += g; K[(b + i) * n + (b + j)] += g; K[(a + i) * n + (b + j)] -= g; K[(b + i) * n + (a + j)] -= g;
        }
      }
      mem.set(m.id, { m, L, R, kl, cp, dof, N0 });
    }
    const free = [], weak = [];
    for (let i = 0; i < n; i++) if (!restrained[i]) { if (Math.abs(K[i * n + i]) < 1e-9) { K[i * n + i] = 1; weak.push(i); } free.push(i); }
    const nf = free.length; const Kf = new Float64Array(nf * nf);
    for (let a = 0; a < nf; a++) { const ra = free[a] * n; for (let b = 0; b < nf; b++) Kf[a * nf + b] = K[ra + free[b]]; }
    // profile (envelope) Cholesky: first non-zero column of every row
    const first = new Int32Array(nf);
    for (let i = 0; i < nf; i++) { let j = 0; while (j < i && Kf[i * nf + j] === 0) j++; first[i] = j; }
    for (let i = 0; i < nf; i++) {
      for (let j = first[i]; j <= i; j++) {
        let s = Kf[i * nf + j]; const k0 = Math.max(first[i], first[j]);
        for (let k = k0; k < j; k++) s -= Kf[i * nf + k] * Kf[j * nf + k];
        if (j === i) { if (s <= 0) throw new Error("Tower model is unstable (not positive definite) at node " + ids[Math.floor(free[i] / 6)] + " dof " + (free[i] % 6)); Kf[i * nf + i] = Math.sqrt(s); }
        else Kf[i * nf + j] = s / Kf[j * nf + j];
      }
    }
    const cholSolve = (bv) => {
      const y = new Float64Array(nf);
      for (let i = 0; i < nf; i++) { let s = bv[i]; for (let k = first[i]; k < i; k++) s -= Kf[i * nf + k] * y[k]; y[i] = s / Kf[i * nf + i]; }
      for (let i = nf - 1; i >= 0; i--) { y[i] /= Kf[i * nf + i]; const yi = y[i]; for (let k = first[i]; k < i; k++) y[k] -= Kf[i * nf + k] * yi; }
      return y;
    };
    const results = new Map();
    const run = (lc) => {
      const F = new Float64Array(n); const peq = new Map(); const mloads = new Map();
      for (const nl of lc.nodal || []) { const a = idx.get(nl.node) * 6; for (let d = 0; d < 6; d++) F[a + d] += nl.F[d] || 0; }
      for (const ml of lc.member || []) {
        const e = mem.get(ml.member); if (!e) throw new Error("load on unknown member " + ml.member);
        const gv = ml.vec; const lv = [0, 1, 2].map((i) => e.R[i][0] * gv[0] + e.R[i][1] * gv[1] + e.R[i][2] * gv[2]);
        const a0 = ml.a == null ? e.L / 2 : ml.a;
        let p = ml.type === "UNI" ? twEqUniform(lv.map((v) => v * ml.w), e.L, e.m.truss) : twEqPoint(lv.map((v) => v * ml.P), a0, e.L, e.m.truss);
        const arr = mloads.get(ml.member) || []; arr.push(ml.type === "UNI" ? { uni: lv.map((v) => v * ml.w) } : { a: a0, P: lv.map((v) => v * ml.P) }); mloads.set(ml.member, arr);
        p = e.cp(p);
        const acc = peq.get(ml.member) || new Float64Array(12); for (let i = 0; i < 12; i++) acc[i] += p[i]; peq.set(ml.member, acc);
        const g = twToGlobal(e.R, p); for (let i = 0; i < 12; i++) F[e.dof[i]] += g[i];
      }
      const Ff = new Float64Array(nf); for (let a = 0; a < nf; a++) Ff[a] = F[free[a]];
      const uf = cholSolve(Ff); const u = new Float64Array(n); for (let a = 0; a < nf; a++) u[free[a]] = uf[a];
      const reactions = new Map();
      for (const [id] of model.supports) {
        const a = idx.get(id) * 6; const r = [0, 0, 0, 0, 0, 0];
        for (let d = 0; d < 6; d++) { if (!restrained[a + d]) continue; let s = -F[a + d]; const row = (a + d) * n; for (let q = 0; q < n; q++) if (u[q]) s += K[row + q] * u[q]; r[d] = s; }
        reactions.set(id, r);
      }
      const forces = new Map();
      for (const [mid, e] of mem) {
        const ug = new Float64Array(12); for (let i = 0; i < 12; i++) ug[i] = u[e.dof[i]];
        const ul = twToLocal(e.R, ug); const f3 = new Float64Array(12); const pq = peq.get(mid);
        for (let i = 0; i < 12; i++) { let s = 0; for (let j = 0; j < 12; j++) s += e.kl[i][j] * ul[j]; f3[i] = s - (pq ? pq[i] : 0); }
        if (e.N0) { const c = e.N0 / e.L; for (const d of [1, 2]) { const v = c * (ul[d] - ul[d + 6]); f3[d] += v; f3[d + 6] -= v; } }
        forces.set(mid, f3);
      }
      const res = { reactions, forces, u, applied: F, mloads };
      results.set(lc.id, res); return res;
    };
    const disp = (caseId, node) => { const r = results.get(caseId); const a = idx.get(node) * 6; return Array.from(r.u.slice(a, a + 6)); };
    // internal forces at x from end i, local axes: [N (+ tension), Vy, Vz, T, My, Mz]
    const station = (caseId, mid, x) => {
      const r = results.get(caseId); const f3 = r.forces.get(mid); const lds = r.mloads.get(mid) || [];
      let F = [f3[0], f3[1], f3[2]]; const M = [f3[3], f3[4] + x * f3[2], f3[5] - x * f3[1]];
      for (const ld of lds) {
        if (ld.uni) { const len = x; for (let k = 0; k < 3; k++) F[k] += ld.uni[k] * len; const c = len / 2; M[1] += -(c - x) * ld.uni[2] * len; M[2] += (c - x) * ld.uni[1] * len; }
        else if (ld.a <= x) { for (let k = 0; k < 3; k++) F[k] += ld.P[k]; M[1] += -(ld.a - x) * ld.P[2]; M[2] += (ld.a - x) * ld.P[1]; }
      }
      return [-F[0], -F[1], -F[2], -M[0], -M[1], -M[2]];
    };
    // lowest modes, lumped translational masses (Map node -> mass, kg*s2/m), subspace iteration
    let factorBand = null;
    const modes = (massByNode, nModes = 3, iters = 60, dofs = [0, 1, 2]) => {
      const Md = new Float64Array(nf);
      for (let a = 0; a < nf; a++) { const g = free[a], node = ids[Math.floor(g / 6)], d = g % 6; if (dofs.includes(d)) Md[a] = massByNode.get(node) || 0; }
      // Same model, same masses, same settings as an earlier call (every number equal): the answer is the same,
      // so reuse it. A change recalculates the design two or three times (base-parts weight iteration) with the
      // tower unchanged; this avoids repeating the mode extraction each time. Exact by construction.
      const dofKey = dofs.join(",");
      if (!factorBand) {   // the factorised band of Kf: everything cholSolve reads
        let len = 0; for (let i = 0; i < nf; i++) len += i - first[i] + 1;
        factorBand = new Float64Array(len); let w = 0;
        for (let i = 0; i < nf; i++) for (let k = first[i]; k <= i; k++) factorBand[w++] = Kf[i * nf + k];
      }
      const hit = twModesCache.find((c) => c.nModes === nModes && c.iters === iters && c.dofKey === dofKey && c.nf === nf &&
        twSameArr(c.Md, Md) && twSameArr(c.free, free) && twSameArr(c.ids, ids) && twSameArr(c.first, first) && twSameArr(c.band, factorBand));
      if (hit) {
        globalThis.__twModesStats && (globalThis.__twModesStats.hit += 1);
        twModesCache.splice(twModesCache.indexOf(hit), 1); twModesCache.push(hit);
        const outC = hit.vals.map((v) => ({ frequency: v.frequency, period: v.period, phi: Float64Array.from(v.phi) }));
        outC.Md = Md; outC.dofOf = (a) => free[a] % 6; outC.nodeOf = (a) => ids[Math.floor(free[a] / 6)];
        return outC;
      }
      const p = Math.min(2 * nModes, nModes + 8); let X = [];
      for (let k = 0; k < p; k++) { const v = new Float64Array(nf); for (let a = 0; a < nf; a++) v[a] = Md[a] * (Math.sin(1.3 * a * (k + 1) + k) + (a % (k + 2) === 0 ? 1 : 0)); X.push(v); }
      let lam = [], prev = null;
      for (let it = 0; it < iters; it++) {
        const Y = X.map((v) => { const b = new Float64Array(nf); for (let a = 0; a < nf; a++) b[a] = Md[a] * v[a]; return cholSolve(b); });
        const MX = X.map((v) => v.map((x, a) => Md[a] * x)), MY = Y.map((v) => v.map((x, a) => Md[a] * x));
        const dot = (u2, v2) => { let s = 0; for (let a = 0; a < nf; a++) s += u2[a] * v2[a]; return s; };
        const Kr = Y.map((yi) => MX.map((mx) => dot(yi, mx))), Mr = Y.map((yi) => MY.map((my) => dot(yi, my)));
        const ge = twGenEig(Kr, Mr); lam = ge.vals;
        X = ge.vecs.map((q) => { const v = new Float64Array(nf); for (let k = 0; k < p; k++) if (q[k]) for (let a = 0; a < nf; a++) v[a] += q[k] * Y[k][a]; return v; });
        if (prev && lam.slice(0, nModes).every((l, k) => Math.abs(l - prev[k]) <= 1e-9 * Math.abs(l))) break;
        prev = lam.slice(0, nModes);
      }
      const out = lam.slice(0, nModes).map((l, k) => ({ frequency: Math.sqrt(Math.max(l, 0)) / (2 * Math.PI), period: 2 * Math.PI / Math.sqrt(Math.max(l, 1e-12)), phi: X[k] }));
      out.Md = Md; out.dofOf = (a) => free[a] % 6; out.nodeOf = (a) => ids[Math.floor(free[a] / 6)];
      twModesCache.push({ nModes, iters, dofKey, nf, Md: Float64Array.from(Md), free: free.slice(), ids: ids.slice(), first: Int32Array.from(first), band: factorBand,
        vals: out.map((m) => ({ frequency: m.frequency, period: m.period, phi: Float64Array.from(m.phi) })) });
      while (twModesCache.length > TW_MODES_CACHE_MAX || (twModesCache.length > 1 && twModesCache.reduce((s, c) => s + twCacheBytes(c), 0) > TW_MODES_CACHE_BYTES)) twModesCache.shift();
      globalThis.__twModesStats && (globalThis.__twModesStats.miss += 1);
      return out;
    };
    return { run, results, station, disp, modes, members: mem, weak: weak.map((g) => ({ node: ids[Math.floor(g / 6)], dof: g % 6 })), ids, dofCount: nf };
  }
  // Mode results kept for reuse by frameAnalyse().modes (see there): the most recent ones, within a memory budget.
  const TW_MODES_CACHE_MAX = 40, TW_MODES_CACHE_BYTES = 96e6;
  const twModesCache = [];
  const twCacheBytes = (c) => 8 * (c.band.length + c.Md.length + c.vals.reduce((s, v) => s + v.phi.length, 0)) + 4 * c.first.length;
  function twSameArr(a, b) {
    if (a === b) return true;
    if (!a || !b || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) { const x = a[i], y = b[i]; if (x !== y && !(x !== x && y !== y)) return false; }
    return true;
  }
  function twGenEig(K, M) {
    const p = K.length; const Lm = M.map((r) => r.slice());
    for (let j = 0; j < p; j++) {
      let s = Lm[j][j]; for (let k = 0; k < j; k++) s -= Lm[j][k] ** 2; const d = Math.sqrt(Math.max(s, 1e-300)); Lm[j][j] = d;
      for (let i = j + 1; i < p; i++) { let t = Lm[i][j]; for (let k = 0; k < j; k++) t -= Lm[i][k] * Lm[j][k]; Lm[i][j] = t / d; }
      for (let i = 0; i < j; i++) Lm[i][j] = 0;
    }
    const Li = Array.from({ length: p }, (_, i) => { const r = new Array(p).fill(0); r[i] = 1; return r; });
    for (let c = 0; c < p; c++) for (let i = 0; i < p; i++) { let s = Li[i][c]; for (let k = 0; k < i; k++) s -= Lm[i][k] * Li[k][c]; Li[i][c] = s / Lm[i][i]; }
    const A = Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => { let s = 0; for (let a = 0; a < p; a++) for (let b = 0; b < p; b++) s += Li[i][a] * K[a][b] * Li[j][b]; return s; }));
    const V = Array.from({ length: p }, (_, i) => { const r = new Array(p).fill(0); r[i] = 1; return r; });
    for (let sweep = 0; sweep < 60; sweep++) {
      let off = 0;
      for (let i = 0; i < p; i++) for (let j = i + 1; j < p; j++) {
        off += A[i][j] ** 2; if (Math.abs(A[i][j]) < 1e-30) continue;
        const th = (A[j][j] - A[i][i]) / (2 * A[i][j]); const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)); const c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let k = 0; k < p; k++) { const a = A[k][i], b = A[k][j]; A[k][i] = c * a - s * b; A[k][j] = s * a + c * b; }
        for (let k = 0; k < p; k++) { const a = A[i][k], b = A[j][k]; A[i][k] = c * a - s * b; A[j][k] = s * a + c * b; }
        for (let k = 0; k < p; k++) { const a = V[k][i], b = V[k][j]; V[k][i] = c * a - s * b; V[k][j] = s * a + c * b; }
      }
      if (off < 1e-24) break;
    }
    const order = [...Array(p).keys()].sort((a, b) => A[a][a] - A[b][b]);
    return { vals: order.map((i) => A[i][i]), vecs: order.map((i) => { const y = V.map((r) => r[i]); const q = new Array(p).fill(0); for (let a = 0; a < p; a++) { let s = 0; for (let b = 0; b < p; b++) s += Li[b][a] * y[b]; q[a] = s; } return q; }) };
  }

  // ---- tower geometry generator ----
  function towerConfig(input) {
    const t = input.support?.tower || {}, J = t.joints || {}, DJ = defaultTower.joints;
    const joints = { ...DJ, ...J }; for (const k of ["bracing", "horizontal", "grid", "strut", "legSplice"]) joints[k] = { ...DJ[k], ...(J[k] || {}) };
    return { ...defaultTower, ...t, duct: { ...defaultTower.duct, ...(t.duct || {}) }, legBolts: { ...defaultTower.legBolts, ...(t.legBolts || {}) }, effLengths: { ...(t.effLengths || {}) }, railing: { ...defaultTower.railing, ...(t.railing || {}) },
      legPlate: { ...defaultTower.legPlate, ...(t.legPlate || {}) }, raft: { ...defaultTower.raft, ...(t.raft || {}) }, collar: { ...defaultTower.collar, ...(t.collar || {}) }, guide: { ...defaultTower.guide, ...(t.guide || {}) }, joints };
  }
  function isStructural(input) { return input.support?.type === "structural"; }
  function towerIsTri(T) { return Number(T && T.legs) === 3; }
  /** Key of a member by its end coordinates (mm), independent of member numbering. */
  function towerEdgeKey(a, b) { const f = (p) => p.map((v) => Math.round(v * 1e3)).join(","); const ka = f(a), kb = f(b); return ka < kb ? ka + "|" + kb : kb + "|" + ka; }
  /** Member-by-member edits made in the 3D builder, applied on top of the generated tower:
   *  remove: [key], sections: { key: section }, add: [{ a: [x, y, z], b: [x, y, z], section, kind: "bracing" | "horizontal" }].
   *  Added members join existing joints. Bracing is pin-ended (axial only); a horizontal is a beam. Stack members cannot be edited.
   *  Returns what could not be placed (the geometry was changed after the edit was made). */
  function applyTowerEdits(T, nodes, members, addMember) {
    const ed = T.edits, out = { removed: 0, resized: 0, added: 0, unmatched: [] };
    if (!ed) return out;
    const kOf = (m) => towerEdgeKey(nodes.get(m.i), nodes.get(m.j));
    const byPos = new Map(); for (const [id, p] of nodes) byPos.set(p.map((v) => Math.round(v * 1e3)).join(","), id);
    const rm = new Set(ed.remove || []), hitR = new Set();
    for (let q = members.length - 1; q >= 0; q--) { const m = members[q]; if (m.group === "stack") continue; const k = kOf(m); if (rm.has(k)) { members.splice(q, 1); hitR.add(k); out.removed++; } }
    for (const k of rm) if (!hitR.has(k)) out.unmatched.push("remove " + k);
    const sx = ed.sections || {}, hitS = new Set();
    for (const m of members) { if (m.group === "stack") continue; const k = kOf(m), sk = sx[k]; if (!sk) continue; const sec = towerSection(sk);
      Object.assign(m, { secKey: sk, sec, A: sec.A / 1e4, Iz: sec.Iz / 1e8, Iy: sec.Iy / 1e8, J: sec.J / 1e8, massPerM: sec.massPerM, edited: true }); hitS.add(k); out.resized++; }
    for (const k of Object.keys(sx)) if (!hitS.has(k) && !rm.has(k)) out.unmatched.push("section " + k);
    const facesAt = new Map(); for (const m of members) if (m.face !== null && m.face !== void 0) for (const id of [m.i, m.j]) (facesAt.get(id) || facesAt.set(id, new Set()).get(id)).add(m.face);
    for (const ad of ed.add || []) {
      const i = byPos.get(ad.a.map((v) => Math.round(v * 1e3)).join(",")), j = byPos.get(ad.b.map((v) => Math.round(v * 1e3)).join(","));
      if (!i || !j || i === j) { out.unmatched.push("add " + towerEdgeKey(ad.a, ad.b)); continue; }
      if (members.some((m) => (m.i === i && m.j === j) || (m.i === j && m.j === i))) continue;   // already there
      const fi = facesAt.get(i), fj = facesAt.get(j); let face = null; if (fi && fj) for (const f3 of fi) if (fj.has(f3)) { face = f3; break; }
      const kind = ad.kind === "horizontal" ? "horizontal" : "bracing", ya = nodes.get(i)[1], yb = nodes.get(j)[1];
      addMember(i, j, kind, ad.section, { ...(kind === "bracing" ? { truss: true } : {}), face, level: Math.abs(ya - yb) < 1e-6 ? ya : void 0, custom: true }); out.added++;
    }
    return out;
  }
  /** Three-leg tower: an equilateral triangle of side w(y) (c/c of legs) centred on the stack at (c, -c), c = base width / 2.
   *  Face 0 (legs 1-2) is the front, parallel to x at z = -(c - inradius); leg 3 is the apex at the back. Faces 1 (legs 2-3) and
   *  2 (legs 3-1) are the inclined sides. The tie frame is the same square of half-size a round the stack: its four lines run from
   *  face to face, and the four struts meet it as in the square tower. Deck beams run parallel to the front face. Taper and bracing
   *  patterns as in the square tower. Ladders: a single outside ladder on a face, or on the stack. */
  function buildTowerTri(input, segments, E_stack_kgcm2) {
    const T = towerConfig(input); const W = T.baseWidth, c = W / 2, a = T.tieHalfSize, S3 = Math.sqrt(3);
    const levels = [...new Set(T.levels.map(Number).filter((v) => v > 0))].sort((p, q) => p - q);
    const top = levels[levels.length - 1], stackH = input.geometry.totalHeight;
    const ties = [...new Set(T.tieLevels.map(Number))].filter((v) => v <= stackH + 1e-9 && levels.some((l) => Math.abs(l - v) < 1e-6)).sort((p, q) => p - q);
    const deckReq = (T.platformsOn ?? "tower") === "tower" ? (T.deckLevels || []).map(Number).filter((v) => v > 0) : [];
    const deckMiss = [], decks = [top];
    for (const v of deckReq) { const l = levels.find((q) => Math.abs(q - v) <= 0.05 + 1e-9); if (l === void 0) deckMiss.push(v); else if (!decks.some((d) => Math.abs(d - l) < 1e-6)) decks.push(l); }
    decks.sort((p, q) => p - q);
    const deckType = (y) => { const t = (T.deckTypes || []).find((q) => Math.abs(q.el - y) <= 0.05 + 1e-9); return t ? t.type : null; };
    const deckInfo = decks.map((y) => ({ y, type: deckType(y) }));
    const p0 = towerLadderPosition0(T), ladderPos = p0 === "stack" ? "stack" : "outside";
    const Wt = Number(T.topWidth) > 0 && Number(T.topWidth) < W - 1e-9 ? Number(T.topWidth) : W, tapered = Wt < W - 1e-9;
    const yTaper = Number(T.taperTopEl) > 0 ? Math.min(Number(T.taperTopEl), top) : top;
    const wAt = (y) => !tapered || y >= yTaper - 1e-9 ? Wt : W + (Wt - W) * Math.max(0, y) / yTaper;
    // plan measures at elevation y, in p = -z: front face at pf, apex at pa; half-width of the triangle at p
    const pfAt = (y) => c - wAt(y) / (2 * S3), paAt = (y) => c + wAt(y) / S3;
    const hwAt = (y, p) => Math.max(0, (wAt(y) / 2) * (paAt(y) - p) / (wAt(y) * S3 / 2));
    const pEndAt = (y, x) => paAt(y) - Math.abs(x - c) * S3;        // where the line x = const meets an inclined face
    const legXZ = (y) => { const w = wAt(y), pf = pfAt(y); return [[c - w / 2, -pf], [c + w / 2, -pf], [c, -paAt(y)]]; };
    const inside = (y, x, z, margin = 0) => { const p = -z; return p > pfAt(y) + margin && p < paAt(y) && Math.abs(x - c) < hwAt(y, p) - margin * 1.2; };
    if (ties.length || decks.length) for (const y of [...new Set([...ties, ...decks])]) if (hwAt(y, c + a) <= a + 0.02 || c - a <= pfAt(y) + 0.02)
      throw new Error(`The tie frame (half-size ${a} m) does not fit inside the three-leg tower at EL ${y} m (side ${wAt(y).toFixed(2)} m). A triangular tower needs a side of at least ${(4.74 * a + 0.1).toFixed(2)} m for this tie frame (4.73 x the half-size). Widen the tower or reduce the tie frame half-size.`);
    const nodes = new Map(); const key = new Map(); let nid = 1;
    const node = (x, y, z) => { const k = `${x.toFixed(4)},${y.toFixed(4)},${z.toFixed(4)}`; if (key.has(k)) return key.get(k); const id = nid++; nodes.set(id, [x, y, z]); key.set(k, id); return id; };
    const members = []; let mid = 1;
    const Esteel = T.E * 1e4, Gsteel = Esteel / 2.6;
    const addMember = (i, j, group, secKey, extra = {}) => { if (i === j) return null; const s = towerSection(secKey);
      const m = { id: mid++, i, j, group, secKey, sec: s, E: Esteel, G: Gsteel, A: s.A / 1e4, Iz: s.Iz / 1e8, Iy: s.Iy / 1e8, J: s.J / 1e8, massPerM: s.massPerM, ...extra }; members.push(m); return m; };
    const legSecAt = (y) => (T.legSections.find((x) => y <= x.toEl + 1e-9) || T.legSections[T.legSections.length - 1]).section;
    const strip = (from, to) => { const n2 = Math.max(1, Math.ceil((to - from) / T.gratingSpacing - 1e-9)); const out = []; for (let k = 1; k < n2; k++) out.push(from + (to - from) * k / n2); return out; };
    const uniq = (arr) => [...new Set(arr.map((v) => +v.toFixed(6)))].sort((p, q) => p - q);
    const levelNodes = new Map(); const allLevels = [0, ...levels];
    const FACES = [[0, 1], [1, 2], [2, 0]];
    for (const y of allLevels) { const L = legXZ(y); const legs = L.map(([x, z]) => node(x, y, z));
      const faceMidXZ = FACES.map(([p, q]) => [(L[p][0] + L[q][0]) / 2, (L[p][1] + L[q][1]) / 2]);
      levelNodes.set(y, { legs, faceMidXZ, faceMid: y === 0 ? [null, null, null] : faceMidXZ.map(([x, z]) => node(x, y, z)) }); }
    for (let k = 0; k < allLevels.length - 1; k++) { const y0 = allLevels[k], y1 = allLevels[k + 1]; for (let L = 0; L < 3; L++) addMember(levelNodes.get(y0).legs[L], levelNodes.get(y1).legs[L], "leg", legSecAt((y0 + y1) / 2), { legIndex: L }); }
    // horizontals and plan members
    for (const y of levels) {
      const isTop = Math.abs(y - top) < 1e-6, tieHere = ties.some((t) => Math.abs(t - y) < 1e-6), isDeck = decks.some((d) => Math.abs(d - y) < 1e-6);
      const pf = pfAt(y), pa = paAt(y), L = legXZ(y), framed = tieHere || isTop || isDeck;
      const tieP = framed ? [c - a, c + a] : [];
      let zLines = [...tieP]; if (isTop || isDeck) zLines.push(...strip(pf, c - a), ...strip(c + a, pa).filter((p) => hwAt(y, p) > 0.15));
      zLines = uniq(zLines);
      const xLines = framed ? [c - a, c + a] : [];
      const isTieLine = (v) => Math.abs(v - (c - a)) < 1e-9 || Math.abs(v - (c + a)) < 1e-9;
      const innerGrp = (v) => isTop ? "topGrid" : (tieHere && isTieLine(v)) ? "tieFrame" : "deckGrid";
      const secOf = (grp) => grp === "horizontal" ? T.horizontalSection : grp === "topPerimeter" ? T.topPerimeterSection : grp === "topGrid" || grp === "deckGrid" ? T.topGridSection : T.tieFrameSection;
      const faceGrp = isTop ? "topPerimeter" : "horizontal";
      // lines parallel to x at p (z = -p): between the two inclined faces
      for (const p of zLines) { const hw = hwAt(y, p); const st = [c - hw, c + hw]; for (const x of xLines) if (Math.abs(x - c) < hw - 1e-6 && p <= pEndAt(y, x) + 1e-9) st.push(x); if (isTieLine(p)) st.push(c);
        const s2 = uniq(st); const grp = innerGrp(p); for (let k = 0; k < s2.length - 1; k++) addMember(node(s2[k], y, -p), node(s2[k + 1], y, -p), grp, secOf(grp), { level: y, face: null }); }
      // lines parallel to z at x = c -+ a: from the front face back to the inclined face
      for (const x of xLines) { const pe = pEndAt(y, x); const st = [pf, pe, c]; for (const p of zLines) if (p < pe - 1e-6) st.push(p);
        const s2 = uniq(st); const grp = innerGrp(x); for (let k = 0; k < s2.length - 1; k++) addMember(node(x, y, -s2[k]), node(x, y, -s2[k + 1]), grp, secOf(grp), { level: y, face: null }); }
      // face horizontals, split at the mid-point and wherever a plan line lands
      // face 0: front, along x
      { const st = uniq([L[0][0], L[1][0], c, ...xLines]); for (let k = 0; k < st.length - 1; k++) addMember(node(st[k], y, -pf), node(st[k + 1], y, -pf), faceGrp, secOf(faceGrp), { level: y, face: 0 }); }
      // faces 1 (x > c) and 2 (x < c): points by p from the front leg to the apex
      for (const [fi, sg] of [[1, 1], [2, -1]]) {
        const ps = [pf, pa, (pf + pa) / 2, ...zLines, ...xLines.map((x) => pEndAt(y, x)).slice(0, 1)];
        const s2 = uniq(ps.filter((p) => p >= pf - 1e-9 && p <= pa + 1e-9));
        for (let k = 0; k < s2.length - 1; k++) addMember(node(c + sg * hwAt(y, s2[k]), y, -s2[k]), node(c + sg * hwAt(y, s2[k + 1]), y, -s2[k + 1]), faceGrp, secOf(faceGrp), { level: y, face: fi });
      }
    }
    // bracing
    const panelPattern = [];
    for (let k = 0; k < allLevels.length - 1; k++) {
      const y0 = allLevels[k], y1 = allLevels[k + 1], loN = levelNodes.get(y0), hiN = levelNodes.get(y1);
      const ym = (y0 + y1) / 2, bz = (T.bracingSections || []).find((z) => ym <= z.toEl + 1e-9), brSec = bz ? bz.section : T.bracingSection;
      const pz = (T.bracingPatterns || []).find((z) => ym <= z.toEl + 1e-9); let pat = pz ? pz.pattern : T.bracing; if (pat === "V" && k === 0) pat = "invertedV";
      panelPattern.push(pat);
      FACES.forEach(([p, q], f3) => {
        const ex = { truss: true, face: f3, panel: k };
        if (pat === "X") { addMember(loN.legs[p], hiN.legs[q], "bracing", brSec, ex); addMember(loN.legs[q], hiN.legs[p], "bracing", brSec, ex); }
        else if (pat === "diagonal") { if (k % 2 === 0) addMember(loN.legs[p], hiN.legs[q], "bracing", brSec, ex); else addMember(loN.legs[q], hiN.legs[p], "bracing", brSec, ex); }
        else if (pat === "V") { addMember(hiN.legs[p], loN.faceMid[f3], "bracing", brSec, ex); addMember(loN.faceMid[f3], hiN.legs[q], "bracing", brSec, ex); }
        else { addMember(loN.legs[p], hiN.faceMid[f3], "bracing", brSec, ex); addMember(hiN.faceMid[f3], loN.legs[q], "bracing", brSec, ex); }
      });
    }
    // stack and struts: as in the square tower
    const stackEls = new Set([0, stackH]); segments.forEach((s) => { stackEls.add(+s.elTop.toFixed(6)); stackEls.add(+s.elBottom.toFixed(6)); });
    ties.forEach((t) => stackEls.add(+t.toFixed(6)));
    const els = [...stackEls].filter((e) => e >= 0 && e <= stackH + 1e-9).sort((p, q) => p - q);
    const stackNodes = els.map((e) => node(c, e, -c));
    const segAt = (y) => segments.find((s) => y <= s.elTop + 1e-9 && y >= s.elBottom - 1e-9) || segments[segments.length - 1];
    const Es = E_stack_kgcm2 * 1e4, stackMembers = [];
    for (let k = 0; k < els.length - 1; k++) { const s = segAt((els[k] + els[k + 1]) / 2); const D = (s.avgOd - s.corrodedThickness) / 1e3, t = s.corrodedThickness / 1e3; const A = Math.PI * D * t, I = Math.PI * D ** 3 * t / 8;
      const m = { id: mid++, i: stackNodes[k], j: stackNodes[k + 1], group: "stack", E: Es, G: Es / 2.6, A, Iz: I, Iy: I, J: 2 * I, massPerM: 0, segIndex: s.index, y0: els[k], y1: els[k + 1] }; members.push(m); stackMembers.push(m); }
    const rel = new Array(12).fill(false); rel[1] = rel[3] = rel[4] = rel[5] = true;
    for (const t of ties) { const sn = node(c, t, -c); for (const [x, z] of [[c - a, -c], [c + a, -c], [c, -(c - a)], [c, -(c + a)]]) addMember(sn, node(x, t, z), "strut", T.strutSection, { rel, level: t }); }
    const supports = new Map(); const legFix = T.legSupport === "pinned" ? [1, 1, 1, 0, 0, 0] : [1, 1, 1, 1, 1, 1];
    levelNodes.get(0).legs.forEach((id) => supports.set(id, legFix));
    supports.set(stackNodes[0], T.stackBase === "pinned" ? [1, 1, 1, 0, 0, 0] : [1, 1, 1, 1, 1, 1]);
    // A pinned stack base leaves the stack free to twist about its own axis: the tie struts are radial and pinned at
    // the stack, so nothing resists that twist and the stiffness matrix is singular (whether the solver notices depends
    // on round-off). The twist carries no load, so it is held at the base in the analysis only (as STAAD does for a zero-
    // stiffness direction); the support itself stays PINNED in the report and the STAAD file.
    const twistLock = T.stackBase === "pinned" ? [stackNodes[0]] : [];
    const editLog = applyTowerEdits(T, nodes, members, addMember);
    const used = new Set(); members.forEach((m) => { used.add(m.i); used.add(m.j); });
    for (const id of [...nodes.keys()]) if (!used.has(id)) nodes.delete(id);
    const lo = (y) => c - wAt(y) / 2, hi = (y) => c + wAt(y) / 2;
    return { T, W, c, a, levels, allLevels, top, ties, nodes, members, supports, twistLock, stackNodes, stackEls: els, stackMembers, legBase: levelNodes.get(0).legs, levelNodes, decks, deckInfo, deckMiss, ladderPos, flights: [], hatches: [], railGaps: [],
      tapered, Wtop: Wt, taperTopEl: yTaper, wAt, lo, hi, panelPattern, tri: true, nLegs: 3, inside, legXZ, pfAt, paAt, editLog,
      ladderMoved: p0 !== "stack" && p0 !== "outside" };
  }

  /** Builds nodes and members. Plan: legs at (0,0), (W,0), (W,-W), (0,-W) in x / z; stack on the centre line (W/2, -W/2). y up, from stack base. */
  function buildTower(input, segments, E_stack_kgcm2) {
    if (towerIsTri(towerConfig(input))) return buildTowerTri(input, segments, E_stack_kgcm2);
    const T = towerConfig(input); const W = T.baseWidth, c = W / 2, a = T.tieHalfSize;
    const levels = [...new Set(T.levels.map(Number).filter((v) => v > 0))].sort((p, q) => p - q);
    const top = levels[levels.length - 1];
    // tapered tower: width W at the base narrowing linearly to topWidth at taperTopEl (the tower top by default), straight above;
    // the tower stays centred on the stack, so at elevation y the faces are at lo(y) and hi(y) in both plan directions
    const Wt = Number(T.topWidth) > 0 && Number(T.topWidth) < W - 1e-9 ? Number(T.topWidth) : W, tapered = Wt < W - 1e-9;
    const yTaper = Number(T.taperTopEl) > 0 ? Math.min(Number(T.taperTopEl), top) : top;
    const wAt = (y) => !tapered || y >= yTaper - 1e-9 ? Wt : W + (Wt - W) * Math.max(0, y) / yTaper;
    const lo = (y) => +(c - wAt(y) / 2).toFixed(6), hi = (y) => +(c + wAt(y) / 2).toFixed(6);
    const near = (u, v) => Math.abs(u - v) < 1e-7;
    const stackH = input.geometry.totalHeight;
    const ties = [...new Set(T.tieLevels.map(Number))].filter((v) => v <= stackH + 1e-9 && levels.some((l) => Math.abs(l - v) < 1e-6)).sort((p, q) => p - q);
    // tower decks: the top always; others where a requested deck matches a tower level (within 50 mm)
    const deckReq = (T.platformsOn ?? "tower") === "tower" ? (T.deckLevels || []).map(Number).filter((v) => v > 0) : [];
    const deckMiss = [];
    const decks = [top];
    for (const v of deckReq) { const l = levels.find((q) => Math.abs(q - v) <= 0.05 + 1e-9); if (l === void 0) deckMiss.push(v); else if (!decks.some((d) => Math.abs(d - l) < 1e-6)) decks.push(l); }
    decks.sort((p, q) => p - q);
    const deckType = (y) => { const t = (T.deckTypes || []).find((q) => Math.abs(q.el - y) <= 0.05 + 1e-9); return t ? t.type : null; };
    const deckInfo = decks.map((y) => ({ y, type: deckType(y) }));
    const ladderPos = towerLadderPosition(T);
    const nodes = new Map(); const key = new Map(); let nid = 1;
    const node = (x, y, z) => { const k = `${x.toFixed(4)},${y.toFixed(4)},${z.toFixed(4)}`; if (key.has(k)) return key.get(k); const id = nid++; nodes.set(id, [x, y, z]); key.set(k, id); return id; };
    const members = []; let mid = 1;
    const Esteel = T.E * 1e4, Gsteel = Esteel / 2.6;
    const addMember = (i, j, group, secKey, extra = {}) => {
      if (i === j) return null;
      const s = towerSection(secKey);
      const m = { id: mid++, i, j, group, secKey, sec: s, E: Esteel, G: Gsteel, A: s.A / 1e4, Iz: s.Iz / 1e8, Iy: s.Iy / 1e8, J: s.J / 1e8, massPerM: s.massPerM, ...extra };
      members.push(m); return m;
    };
    const legSecAt = (y) => (T.legSections.find((x) => y <= x.toEl + 1e-9) || T.legSections[T.legSections.length - 1]).section;
    // plan lines per level: for each level, positions of lines parallel to z (x = const) and parallel to x (z = const)
    const strip = (from, to) => { const n2 = Math.max(1, Math.ceil((to - from) / T.gratingSpacing - 1e-9)); const out = []; for (let k = 1; k < n2; k++) out.push(from + (to - from) * k / n2); return out; };
    const planLines = (y) => {
      const isTop = Math.abs(y - top) < 1e-6, isTie = ties.some((t) => Math.abs(t - y) < 1e-6), isDeck = decks.some((d) => Math.abs(d - y) < 1e-6);
      const l = lo(y), h = hi(y);
      let pos = [l, h];
      if (isTie || isTop || isDeck) pos.push(c - a, c + a);
      if (isTop || isDeck) pos.push(...strip(l, c - a), ...strip(c + a, h));
      pos = [...new Set(pos.map((v) => +v.toFixed(6)))].sort((p, q) => p - q);
      const extraC = (p) => near(p, l) || near(p, h) || Math.abs(p - (c - a)) < 1e-9 || Math.abs(p - (c + a)) < 1e-9;
      return { pos, extraC, isTop, isTie, isDeck, l, h };
    };
    const levelNodes = new Map();   // y -> {legs:[ids], faceMid:[ids by face]}
    const allLevels = [0, ...levels];
    for (const y of allLevels) {
      const l = lo(y), h = hi(y);
      const legs = [[l, -l], [h, -l], [h, -h], [l, -h]].map(([x, z]) => node(x, y, z));
      const faceMid = [node(c, y, -l), node(h, y, -c), node(c, y, -h), node(l, y, -c)];
      levelNodes.set(y, { legs, faceMid });
      if (y === 0) { nodes.delete(faceMid[0]); }   // base level has no horizontals
    }
    // fix: base level face mids are not used; rebuild key map entries
    for (const [k, id] of [...key]) if (!nodes.has(id)) key.delete(k);
    // legs
    for (let k = 0; k < allLevels.length - 1; k++) {
      const y0 = allLevels[k], y1 = allLevels[k + 1];
      for (let L = 0; L < 4; L++) addMember(levelNodes.get(y0).legs[L], levelNodes.get(y1).legs[L], "leg", legSecAt((y0 + y1) / 2), { legIndex: L });
    }
    // horizontals and plan members at every level
    for (const y of levels) {
      const { pos, extraC, isTop, isTie: tieHere, isDeck, l: loY, h: hiY } = planLines(y);
      const innerGrp = (p) => isTop ? "topGrid" : (tieHere && (Math.abs(p - (c - a)) < 1e-9 || Math.abs(p - (c + a)) < 1e-9)) ? "tieFrame" : "deckGrid";
      const secOf = (grp) => grp === "horizontal" ? T.horizontalSection : grp === "topPerimeter" ? T.topPerimeterSection : grp === "topGrid" || grp === "deckGrid" ? T.topGridSection : T.tieFrameSection;
      const lineStations = (p) => { const st = [...pos]; if (extraC(p)) st.push(c); return [...new Set(st.map((v) => +v.toFixed(6)))].sort((u, v) => u - v); };
      for (const p of pos) {
        const isFaceX = near(p, loY) || near(p, hiY);
        // line x = p (parallel to z), only face lines at ordinary levels
        if (isFaceX || isTop || tieHere || isDeck) {
          const st = lineStations(p);
          for (let k = 0; k < st.length - 1; k++) {
            const grp = isFaceX ? (isTop ? "topPerimeter" : "horizontal") : innerGrp(p);
            addMember(node(p, y, -st[k]), node(p, y, -st[k + 1]), grp, secOf(grp), { level: y, face: isFaceX ? (near(p, loY) ? 3 : 1) : null });
          }
          const st2 = lineStations(p);
          for (let k = 0; k < st2.length - 1; k++) {
            const isFaceZ = isFaceX;
            const grp = isFaceZ ? (isTop ? "topPerimeter" : "horizontal") : innerGrp(p);
            addMember(node(st2[k], y, -p), node(st2[k + 1], y, -p), grp, secOf(grp), { level: y, face: isFaceZ ? (near(p, loY) ? 0 : 2) : null });
          }
        }
      }
    }
    // bracing in each face panel
    const panelPattern = [];
    for (let k = 0; k < allLevels.length - 1; k++) {
      const y0 = allLevels[k], y1 = allLevels[k + 1];
      const loN = levelNodes.get(y0), hiN = levelNodes.get(y1);
      const faces = [[0, 1], [1, 2], [2, 3], [3, 0]];
      const ym = (y0 + y1) / 2, bz = (T.bracingSections || []).find((z) => ym <= z.toEl + 1e-9);
      const brSec = bz ? bz.section : T.bracingSection;
      // pattern of this panel: the zone that holds its mid-height, else the tower's pattern. V needs a horizontal below, so not in the ground panel.
      const pz = (T.bracingPatterns || []).find((z) => ym <= z.toEl + 1e-9);
      let pat = pz ? pz.pattern : T.bracing; if (pat === "V" && k === 0) pat = "invertedV";
      panelPattern.push(pat);
      faces.forEach(([p, q], f3) => {
        if (k === 0 && f3 === 0 && ladderPos === "inside" && (T.entryPanel ?? "diagonal") === "diagonal") {
          // ground entry: one diagonal from the far bottom leg up to the near top leg keeps the ladder corner clear
          addMember(loN.legs[1], hiN.legs[0], "bracing", T.entryBracingSection || T.bracingSection, { truss: true, face: f3, panel: k, entry: true });
        } else if (pat === "X") {
          addMember(loN.legs[p], hiN.legs[q], "bracing", brSec, { truss: true, face: f3, panel: k });
          addMember(loN.legs[q], hiN.legs[p], "bracing", brSec, { truss: true, face: f3, panel: k });
        } else if (pat === "diagonal") {
          // single diagonal, direction alternating panel by panel so the legs are braced from both sides
          if (k % 2 === 0) addMember(loN.legs[p], hiN.legs[q], "bracing", brSec, { truss: true, face: f3, panel: k });
          else addMember(loN.legs[q], hiN.legs[p], "bracing", brSec, { truss: true, face: f3, panel: k });
        } else if (pat === "V") {
          addMember(hiN.legs[p], loN.faceMid[f3], "bracing", brSec, { truss: true, face: f3, panel: k });
          addMember(loN.faceMid[f3], hiN.legs[q], "bracing", brSec, { truss: true, face: f3, panel: k });
        } else {
          addMember(loN.legs[p], hiN.faceMid[f3], "bracing", brSec, { truss: true, face: f3, panel: k });
          addMember(hiN.faceMid[f3], loN.legs[q], "bracing", brSec, { truss: true, face: f3, panel: k });
        }
      });
    }
    // stack: nodes at every segment boundary and every tie level
    const stackEls = new Set([0, stackH]); segments.forEach((s) => { stackEls.add(+s.elTop.toFixed(6)); stackEls.add(+s.elBottom.toFixed(6)); });
    ties.forEach((t) => stackEls.add(+t.toFixed(6)));
    const els = [...stackEls].filter((e) => e >= 0 && e <= stackH + 1e-9).sort((p, q) => p - q);
    const stackNodes = els.map((e) => node(c, e, -c));
    const segAt = (y) => segments.find((s) => y <= s.elTop + 1e-9 && y >= s.elBottom - 1e-9) || segments[segments.length - 1];
    const Es = E_stack_kgcm2 * 1e4;
    const stackMembers = [];
    for (let k = 0; k < els.length - 1; k++) {
      const s = segAt((els[k] + els[k + 1]) / 2);
      const D = (s.avgOd - s.corrodedThickness) / 1e3;   // mean diameter, m (same section the cantilever model uses)
      const t = s.corrodedThickness / 1e3;
      const A = Math.PI * D * t, I = Math.PI * D ** 3 * t / 8;
      const m = { id: mid++, i: stackNodes[k], j: stackNodes[k + 1], group: "stack", E: Es, G: Es / 2.6, A, Iz: I, Iy: I, J: 2 * I, massPerM: 0, segIndex: s.index, y0: els[k], y1: els[k + 1] };
      members.push(m); stackMembers.push(m);
    }
    // struts stack -> tie frame, released at the stack end (vertical slide, pinned)
    const rel = new Array(12).fill(false); rel[1] = rel[3] = rel[4] = rel[5] = true;
    for (const t of ties) {
      const sn = node(c, t, -c);
      for (const [x, z] of [[c - a, -c], [c + a, -c], [c, -(c - a)], [c, -(c + a)]]) addMember(sn, node(x, t, z), "strut", T.strutSection, { rel, level: t });
    }
    // inside ladder: flights from ground to each deck in turn, alternating the two front corner bays (left x = 0, right x = W)
    const flights = [], hatches = [];
    if (ladderPos === "inside") {
      const stops = [0, ...decks];
      const loT = lo(top), hiT = hi(top);
      const bay = c - a - loT, zc = -(loT + bay / 2);
      for (let k = 0; k < stops.length - 1; k++) {
        const left = k % 2 === 0, dir = left ? 1 : -1, x = left ? loT + 0.25 : hiT - 0.25;
        const hx0 = Math.min(x - 0.2 * dir, x + (T.hatchDepth - 0.2) * dir), hx1 = Math.max(x - 0.2 * dir, x + (T.hatchDepth - 0.2) * dir);
        const h = { y: stops[k + 1], x0: hx0, x1: hx1, z0: zc - T.hatchWidth / 2, z1: zc + T.hatchWidth / 2, gateX: x + (T.hatchDepth - 0.2) * dir };
        flights.push({ index: k + 1, y0: stops[k], y1: stops[k + 1], x, z: zc, dir, side: left ? "left" : "right", hatch: h, bay, leg: left ? 0 : 1, faceX: left ? loT : hiT, inside: true });
        hatches.push(h);
      }
      // deck framing that would cross a hatch is left out (trimmed); main members crossing it are reported as clashes
      const inside = (h, px, pz) => px > h.x0 + 1e-6 && px < h.x1 - 1e-6 && pz > h.z0 + 1e-6 && pz < h.z1 - 1e-6;
      for (const h of hatches) for (let q = members.length - 1; q >= 0; q--) {
        const m = members[q]; if (!(m.group === "deckGrid" || m.group === "topGrid") || Math.abs((m.level ?? -1) - h.y) > 1e-6) continue;
        const p1 = nodes.get(m.i), p2 = nodes.get(m.j); let hit = false;
        // the tie frame carries the struts: never trimmed, even where a hatch overlaps it (reported as a clash / no room for the ladder)
        const onTieLine = (u) => Math.abs(u - (c - a)) < 1e-6 || Math.abs(u - (c + a)) < 1e-6;
        if (ties.some((t) => Math.abs(t - h.y) < 1e-6) && ((onTieLine(p1[0]) && onTieLine(p2[0])) || (onTieLine(-p1[2]) && onTieLine(-p2[2])))) continue;
        for (let t = 0; t <= 40 && !hit; t++) { const u = t / 40; hit = inside(h, p1[0] + (p2[0] - p1[0]) * u, p1[2] + (p2[2] - p1[2]) * u); }
        if (hit) { members.splice(q, 1); h.trimmed = (h.trimmed || 0) + 1; }
      }
    }
    // outside, alternating: each flight runs up the outside of a face beside a corner leg, the next one on the opposite face
    // (as at Chakan: legs at (0, -W) and (W, 0)); the climber steps on and off the deck through a gap in the railing
    const railGaps = [];
    if (ladderPos === "outsideAlternate") {
      const stops = [0, ...decks];
      for (let k = 0; k < stops.length - 1; k++) {
        const left = k % 2 === 0, x = left ? -0.30 : W + 0.30, z = left ? -W + 0.45 : -0.45;
        flights.push({ index: k + 1, y0: stops[k], y1: stops[k + 1], x, z, dir: left ? -1 : 1, side: left ? "left face, back corner" : "right face, front corner", hatch: null, bay: null, leg: left ? 3 : 1, faceX: left ? 0 : W, inside: false });
        for (const y of [stops[k], stops[k + 1]]) if (y > 0) railGaps.push({ y, face: left ? 3 : 1, z0: z - 0.4, z1: z + 0.4 });
      }
    }
    const supports = new Map();
    const legFix = T.legSupport === "pinned" ? [1, 1, 1, 0, 0, 0] : [1, 1, 1, 1, 1, 1];
    levelNodes.get(0).legs.forEach((id) => supports.set(id, legFix));
    supports.set(stackNodes[0], T.stackBase === "pinned" ? [1, 1, 1, 0, 0, 0] : [1, 1, 1, 1, 1, 1]);
    // A pinned stack base leaves the stack free to twist about its own axis: the tie struts are radial and pinned at
    // the stack, so nothing resists that twist and the stiffness matrix is singular (whether the solver notices depends
    // on round-off). The twist carries no load, so it is held at the base in the analysis only (as STAAD does for a zero-
    // stiffness direction); the support itself stays PINNED in the report and the STAAD file.
    const twistLock = T.stackBase === "pinned" ? [stackNodes[0]] : [];
    // orphan check
    const editLog = applyTowerEdits(T, nodes, members, addMember);
    const used = new Set(); members.forEach((m) => { used.add(m.i); used.add(m.j); });
    for (const id of [...nodes.keys()]) if (!used.has(id)) nodes.delete(id);
    return { T, W, c, a, levels, allLevels, top, ties, nodes, members, supports, twistLock, stackNodes, stackEls: els, stackMembers, legBase: levelNodes.get(0).legs, levelNodes, decks, deckInfo, deckMiss, ladderPos, flights, hatches, railGaps,
      editLog, tapered, Wtop: Wt, taperTopEl: yTaper, wAt, lo, hi, panelPattern };
  }

  /** Access geometry checks: steel in each ladder flight's path, headroom above every deck, ground-entry opening. */
  function towerAccessChecks(tw) {
    const T = tw.T, W = tw.W, out = { ladderPos: tw.ladderPos, decks: tw.decks, deckMiss: tw.deckMiss, flights: tw.flights, clashes: [], headroom: [], entry: null };
    const pts = (m, n = 40) => { const p = tw.nodes.get(m.i), q = tw.nodes.get(m.j); return Array.from({ length: n + 1 }, (_, k) => [p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n, p[2] + (q[2] - p[2]) * k / n]); };
    const onFace = (m) => m.face !== null && m.face !== void 0;   // face horizontals and bracing (the faces of a tapered tower are inclined)
    // 1. ladder corridor: rungs to the back of the cage (0.8 m) x cage width (0.84 m), from the start deck to 1.1 m above the arrival deck
    for (const fl of tw.flights) {
      const xa = fl.x - 0.05 * fl.dir, xb = fl.x + 0.8 * fl.dir;
      const box = { x0: Math.min(xa, xb), x1: Math.max(xa, xb), z0: fl.z - 0.42, z1: fl.z + 0.42, y0: fl.y0 + 0.05, y1: fl.y1 + 1.1 };
      for (const m of tw.members) {
        if (m.group === "stack") continue;
        const hit = pts(m).find(([x, y, z]) => x > box.x0 && x < box.x1 && z > box.z0 && z < box.z1 && y > box.y0 && y < box.y1);
        if (hit) out.clashes.push({ flight: fl.index, member: m.id, group: m.group, section: m.secKey, at: hit.map((v) => +v.toFixed(2)) });
      }
      if (fl.inside && fl.bay < 1.0) out.clashes.push({ flight: fl.index, member: null, group: "bay", section: null, at: null, note: `Corner bay ${fl.bay.toFixed(2)} m wide; a caged ladder needs about 1.0 m` });
    }
    // 2. headroom above every deck: lowest member above the walking area (face-plane members excluded)
    for (const y of tw.decks) {
      let low = null;
      for (const m of tw.members) {
        if (m.group === "stack" || m.group === "leg" || onFace(m)) continue;
        for (const [x, yy, z] of pts(m, 20)) if (yy > y + 0.05 && yy < y + T.headroomMin + 0.5 && (tw.tri ? tw.inside(y, x, z, 0.1) : x > tw.lo(y) + 0.1 && x < tw.hi(y) - 0.1 && z < -tw.lo(y) - 0.1 && z > -tw.hi(y) + 0.1)) { const hcl = yy - y; if (!low || hcl < low.clear) low = { clear: hcl, member: m.id, group: m.group }; }
      }
      // next tower level above (its face beams bound the space at the edges)
      const next = tw.levels.find((l) => l > y + 1e-6);
      out.headroom.push({ deck: y, clear: low ? low.clear : (next !== void 0 ? next - y : null), member: low?.member ?? null, group: low?.group ?? null, nextLevel: next ?? null, ok: low ? low.clear >= T.headroomMin - 1e-9 : true });
    }
    // 3. ground entry to the first flight through the front face bottom panel
    if (tw.ladderPos === "inside" && tw.flights.length) {
      const fl = tw.flights[0], y1 = tw.allLevels[1];
      const xd0 = Math.max(0.1, fl.x - 0.15), xd1 = xd0 + T.entryClearWidth;
      let clear = y1;
      for (const m of tw.members) if (m.group === "bracing" && m.panel === 0 && m.face === 0) for (const [x, yy] of pts(m, 80)) if (x >= xd0 && x <= xd1) clear = Math.min(clear, yy);
      out.entry = { face: "front", x0: xd0, x1: xd1, clear, required: T.entryClearHeight, firstLevel: y1, ok: clear >= T.entryClearHeight - 1e-9 };
    }
    return out;
  }

  // ---- loads ----
  var TABLE34_PHI = [0.05, 0.1, 0.2, 0.3, 0.4, 0.5];
  var TABLE34 = { subFace: [2.4, 2.2, 1.9, 1.7, 1.6, 1.4], subCorner: [2.5, 2.3, 2.1, 1.9, 1.9, 1.9], supFace: [1.1, 1.2, 1.3, 1.4, 1.4, 1.4], supCorner: [1.2, 1.3, 1.6, 1.6, 1.6, 1.6] };
  var TOWER_DIRS = [0, 90, 180, 270, 45, 135, 225, 315];   // degrees from +x towards +z
  // three-leg tower: wind square onto each face (270 front, 150, 30), onto each leg (90 apex, 330, 210), and along the front face (0, 180)
  var TOWER_DIRS_TRI = [270, 150, 30, 90, 330, 210, 0, 180];
  var TRI_FACE_NORMAL = [[0, 0, 1], [Math.sqrt(3) / 2, 0, -0.5], [-Math.sqrt(3) / 2, 0, -0.5]];   // outward, faces 0 (front), 1, 2
  var TABLE35 = { sub: [1.8, 1.7, 1.6, 1.5, 1.5, 1.4], sup: [0.8, 0.8, 1.1, 1.1, 1.1, 1.2] };
  // nearest-beam (45 degree) share of a floor pressure onto the beams of one level; returns [{member, P, a}] point loads
  function floorShares(tw, y, samples = 80) {
    const ck = "shares@" + y; if (tw[ck]) return tw[ck];
    const beams = tw.members.filter((m) => m.level !== void 0 && Math.abs(m.level - y) < 1e-6 && m.group !== "strut");
    const W = tw.wAt(y), l0 = tw.lo(y), N = samples, dA = W * W / (N * N), nb = 8, bins = new Map();
    const segs = beams.map((m) => { const p = tw.nodes.get(m.i), q = tw.nodes.get(m.j); return { m, ax: p[0], az: p[2], dx: q[0] - p[0], dz: q[2] - p[2], L2: (q[0] - p[0]) ** 2 + (q[2] - p[2]) ** 2 }; });
    const triP0 = tw.tri ? tw.pfAt(y) : 0, triD = tw.tri ? tw.paAt(y) - triP0 : 0, dAu = tw.tri ? W * triD / (N * N) : dA;
    for (let u = 0; u < N; u++) for (let v = 0; v < N; v++) {
      const x = l0 + (u + 0.5) * W / N, z = tw.tri ? -(triP0 + (v + 0.5) * triD / N) : -(l0 + (v + 0.5) * W / N); let best = null, bd = 1e9, bt = 0;
      for (const g of segs) { let t = ((x - g.ax) * g.dx + (z - g.az) * g.dz) / g.L2; t = Math.max(0, Math.min(1, t)); const d = (g.ax + t * g.dx - x) ** 2 + (g.az + t * g.dz - z) ** 2; if (d < bd - 1e-12) { bd = d; best = g; bt = t; } }
      if (tw.tri && !tw.inside(y, x, z)) continue;
      const k = Math.min(nb - 1, Math.floor(bt * nb)); const arr = bins.get(best.m.id) || new Float64Array(nb); arr[k] += dAu; bins.set(best.m.id, arr);
    }
    const out = [];
    for (const [id, arr] of bins) { const g = segs.find((s) => s.m.id === id); const L = Math.sqrt(g.L2); for (let k = 0; k < nb; k++) if (arr[k]) out.push({ member: id, area: arr[k], a: L * (k + 0.5) / nb }); }
    tw[ck] = out;
    return out;
  }
  function towerWindZones(input, tw, ka) {
    const T = tw.T; const f2 = windFactors(input); const terr = input.wind.terrainCategory;
    const zones = [];
    for (let k = 0; k < tw.allLevels.length - 1; k++) {
      const y0 = tw.allLevels[k], y1 = tw.allLevels[k + 1], h = y1 - y0, ym = (y0 + y1) / 2;
      const face = tw.members.filter((m) => (m.group === "bracing" && m.panel === k && m.face === 0) || (m.group === "leg" && m.legIndex <= 1 && Math.abs(tw.nodes.get(m.i)[1] - y0) < 1e-6) || ((m.group === "horizontal" || m.group === "topPerimeter") && m.face === 0 && Math.abs(m.level - y1) < 1e-6));
      let Ae = 0, Dmax = 0;
      for (const m of face) { const p = tw.nodes.get(m.i), q = tw.nodes.get(m.j); const L = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); const D = m.sec.D / 1e3; Ae += L * D; Dmax = Math.max(Dmax, D); }
      const legD = tw.members.find((m) => m.group === "leg" && Math.abs(tw.nodes.get(m.i)[1] - y0) < 1e-6).sec.D / 1e3;
      const enclosed = ((tw.wAt(y0) + tw.wAt(y1)) / 2 + legD) * h;   // mean width of the panel (tapered tower)
      const phi = Ae / enclosed;
      const vz = input.wind.basicWindSpeed * f2.k1 * k2Gust(ym, terr) * f2.k3 * f2.k4;
      const vHourly = input.wind.basicWindSpeed * f2.k1 * k2HourlyMean(Math.max(ym, 1), terr) * f2.k3 * f2.k4;
      const pz = 0.6 * vz * vz / 9.80665;
      const pd = Math.max(pz * ka * T.towerKd, 0.7 * pz);           // IS 875-3:2015 cl 7.2: pd = Kd Ka Kc pz, not less than 0.7 pz
      const sub = Dmax * vHourly < 6;                                 // Table 34 flow regime (D x hourly mean speed)
      const ph = Math.min(Math.max(phi, 0.05), 0.5);
      // any flat-sided member in the face (square hollow sections, angles): Table 33 for square towers, wind onto a corner
      // 1.2 x the face load (cl 7.4.3.5 (a), (b)); all circular: Table 34 (cl 7.4.3.5 (d))
      const flat = face.some((m) => m.sec.type !== "pipe");
      // three-leg tower: Table 33 (equilateral triangular towers) for flat-sided members, Table 35 for all-circular members;
      // the load is taken as constant for any inclination of the wind to a face (cl 7.4.3.5 (c), (e))
      const cfFace = tw.tri ? (flat ? interp(Math.max(ph, 0.1), [0.1, 0.2, 0.3, 0.4, 0.5], [3.1, 2.7, 2.3, 1.9, 1.5]) : interp(ph, TABLE34_PHI, sub ? TABLE35.sub : TABLE35.sup))
        : flat ? interp(Math.max(ph, 0.1), [0.1, 0.2, 0.3, 0.4, 0.5], [3.8, 3.3, 2.8, 2.3, 2.1]) : interp(ph, TABLE34_PHI, sub ? TABLE34.subFace : TABLE34.supFace);
      const cfCorner = tw.tri ? cfFace : flat ? 1.2 * cfFace : interp(ph, TABLE34_PHI, sub ? TABLE34.subCorner : TABLE34.supCorner);
      zones.push({ panel: k, y0, y1, h, ym, Ae, enclosed, phi, vz, vHourly, pz, pd, regime: flat ? "flat-sided (Table 33)" : (sub ? "sub-critical" : "super-critical") + (tw.tri ? " (Table 35)" : ""), DVd: Dmax * vHourly, cfFace, cfCorner, faceForce: cfFace * Ae * pd, cornerForce: cfCorner * Ae * pd, phiOutside: phi > 0.5 });
    }
    return zones;
  }
  /** primary load cases for the tower model. stackW: per-segment horizontal force (kg) on the stack (index = segment order) */
  function towerLoadCases(input, tw, loads, stackWindSets, ka) {
    const T = tw.T; const cases = [];
    const down = [0, -1, 0];
    // DL: tower self weight x factor, grating, railing, stack weight
    const DL = { id: "DL", member: [], nodal: [] };
    for (const m of tw.members) if (m.group !== "stack") DL.member.push({ member: m.id, type: "UNI", vec: down, w: m.massPerM * T.selfWeightFactor });
    const deckYs = tw.decks && tw.decks.length ? tw.decks : [tw.top];
    const shares = [];
    for (const y of deckYs) for (const s of floorShares(tw, y)) shares.push(s);
    for (const s of shares) DL.member.push({ member: s.member, type: "CON", vec: down, P: s.area * T.gratingDead, a: s.a });
    // deck railing on the face beams of every deck (the top perimeter at the top)
    const perim = tw.members.filter((m) => m.group === "topPerimeter" || (m.group === "horizontal" && deckYs.some((y) => Math.abs((m.level ?? -1) - y) < 1e-6)));
    for (const m of perim) DL.member.push({ member: m.id, type: "UNI", vec: down, w: T.railingWeight });
    // imposed load by platform type (Unit weights tab: service / landing); a deck not entered on the Platforms tab
    // (the tower's own top deck when the platforms are on the stack) keeps the tower's imposed load input
    const al = input.allowances || {};
    const liveAt = (y) => { const di = (tw.deckInfo || []).find((q) => Math.abs(q.y - y) < 1e-6); const t = di?.type; return t === "Service" ? (al.liveLoadService ?? T.gratingLive) : t === "Landing" ? (al.liveLoadLanding ?? T.gratingLive) : T.gratingLive; };
    const LL = { id: "LL", member: [], nodal: [] };
    for (const y of deckYs) for (const s of floorShares(tw, y)) LL.member.push({ member: s.member, type: "CON", vec: down, P: s.area * liveAt(y), a: s.a });
    // stack weights: distributed over the stack pieces of each 1 m segment
    for (const sm of tw.stackMembers) {
      const l = loads[sm.segIndex - 1]; if (!l) continue;
      DL.member.push({ member: sm.id, type: "UNI", vec: down, w: l.totalWithStrakes / 1 });
      if (l.imposed) LL.member.push({ member: sm.id, type: "UNI", vec: down, w: l.imposed / 1 });
    }
    const lpos = tw.ladderPos ?? towerLadderPosition(T);
    const ladderOn = lpos === "outside" || lpos === "inside" || lpos === "outsideAlternate";
    const lf = lpos === "outside" ? (T.ladderFace ?? 1) : -1;
    const lw = input.allowances?.ladderUnitWeight ?? 45;
    // outside: shared by the two legs of the ladder face; inside: each flight hangs off the leg at its corner bay
    const ladderLegs = [];   // {m, share}
    if (lpos === "outside") tw.members.filter((m) => m.group === "leg" && (m.legIndex === lf % tw.legBase.length || m.legIndex === (lf + 1) % tw.legBase.length)).forEach((m) => ladderLegs.push({ m, share: 0.5 }));
    if (lpos === "inside" || lpos === "outsideAlternate") for (const fl of tw.flights) tw.members.filter((m) => m.group === "leg" && m.legIndex === fl.leg).forEach((m) => { const y0 = tw.nodes.get(m.i)[1], y1 = tw.nodes.get(m.j)[1]; if (Math.min(y0, y1) >= fl.y0 - 1e-6 && Math.max(y0, y1) <= fl.y1 + 1e-6) ladderLegs.push({ m, share: 1 }); });
    for (const { m, share } of ladderLegs) DL.member.push({ member: m.id, type: "UNI", vec: down, w: lw * share });
    cases.push(DL, LL);
    const TH = { id: "T", member: [], nodal: [] };
    const d = T.duct; if (d && (d.Fx || d.Fy || d.Fz)) { const sn = tw.stackNodes[tw.stackEls.reduce((bi, e, i) => Math.abs(e - d.el) < Math.abs(tw.stackEls[bi] - d.el) ? i : bi, 0)]; TH.nodal.push({ node: sn, F: [d.Fx || 0, d.Fy || 0, d.Fz || 0, 0, 0, 0] }); }
    cases.push(TH);
    const zones = towerWindZones(input, tw, ka);
    for (const [setName, stackW] of Object.entries(stackWindSets)) for (const deg of (tw.tri ? TOWER_DIRS_TRI : TOWER_DIRS)) {
      const th = deg * Math.PI / 180, dir = [Math.cos(th), 0, Math.sin(th)];
      const corner = !tw.tri && deg % 90 !== 0;
      const W = { id: `${setName}${deg}`, member: [], nodal: [], dir: deg, corner, set: setName };
      // stack: segment force spread over its pieces
      for (const sm of tw.stackMembers) { const f3 = stackW[sm.segIndex - 1] || 0; if (f3) W.member.push({ member: sm.id, type: "UNI", vec: dir, w: f3 / 1 }); }
      // tower: face wind on the two windward legs (report method), corner wind shared by the four legs
      const proj = (L) => { const p = tw.nodes.get(tw.legBase[L]); return p[0] * dir[0] + p[2] * dir[2]; };
      const LG = tw.legBase.map((_, L) => L);
      const pr = LG.map(proj); const minP = Math.min(...pr);
      const windLegs = corner || tw.tri ? LG : LG.filter((L) => Math.abs(pr[L] - minP) < 1e-6);
      for (const z of zones) {
        const F = corner ? z.cornerForce : z.faceForce; const w = F / (windLegs.length * z.h);
        for (const m of tw.members) if (m.group === "leg" && windLegs.includes(m.legIndex) && Math.abs(tw.nodes.get(m.i)[1] - z.y0) < 1e-6) W.member.push({ member: m.id, type: "UNI", vec: dir, w });
      }
      // cat ladder on the tower face: projected area x Cf, shared by the two legs of that face, full value in every direction
      if (ladderOn) {
        const sf = input.assumptions.shapeFactors;
        for (const { m, share } of ladderLegs) { const y0 = tw.nodes.get(m.i)[1]; const z = zones.find((q) => Math.abs(q.y0 - y0) < 1e-6); if (z) W.member.push({ member: m.id, type: "UNI", vec: dir, w: z.pd * sf.ladderAreaPerM * sf.ladder * share }); }
      }
      // railing on the windward face(s) of every deck, pressure of the panel the railing stands in
      const triCos = (fc) => { const nn = TRI_FACE_NORMAL[fc]; return nn ? -(nn[0] * dir[0] + nn[2] * dir[2]) : 0; };   // > 0 on a windward face
      const faceOf = tw.tri ? [0, 1, 2].filter((fc) => triCos(fc) > 1e-6) : { 0: [3], 90: [0], 180: [1], 270: [2], 45: [3, 0], 135: [0, 1], 225: [1, 2], 315: [2, 3] }[deg];
      for (const m of perim) if (faceOf.includes(m.face)) {
        const zr = zones.find((q) => m.level >= q.y0 - 1e-6 && m.level < q.y1 - 1e-6) || zones[zones.length - 1];
        const wr = T.railingArea * zr.pd * T.railingCf;
        W.member.push({ member: m.id, type: "UNI", vec: dir, w: tw.tri ? wr * triCos(m.face) : wr / (corner ? Math.SQRT2 : 1) });
      }
      cases.push(W);
    }
    return { cases, zones, shares };
  }

  // ---- IS 800:2007 checks (kg, cm) ----
  var TW_ALPHA = { a: 0.21, b: 0.34, c: 0.49, d: 0.76 };
  function twBuckle(r, KLcm, fy, E, cls, gm0) {
    const slr = KLcm / r, fcc = Math.PI ** 2 * E / slr ** 2, lam = Math.sqrt(fy / fcc), al = TW_ALPHA[cls] ?? 0.34;
    const phi = 0.5 * (1 + al * (lam - 0.2) + lam * lam), chi = Math.min(1, 1 / (phi + Math.sqrt(phi * phi - lam * lam)));
    return { slr, fcc, lam, phi, chi, fcd: Math.min(chi * fy / gm0, fy / gm0) };
  }
  function twClassPipe(s, fy) { const e2 = 250 / (fy * 0.0980665), Dt = s.D / s.t; return Dt <= 42 * e2 ? "plastic" : Dt <= 52 * e2 ? "compact" : Dt <= 146 * e2 ? "semi-compact" : "slender"; }
  /** IS 800:2007 Table 2 class of a tower section (fy in kg/cm2). */
  function twClass(s, fy) {
    const e = Math.sqrt(250 / (fy * 0.0980665));
    if (s.type === "pipe") return twClassPipe(s, fy);
    if (s.type === "shs") { const bt = (s.D - 3 * s.t) / s.t; return bt <= 29.3 * e ? "plastic" : bt <= 33.5 * e ? "compact" : bt <= 42 * e ? "semi-compact" : "slender"; }
    if (s.type === "angle" || s.type === "dangle") { const bt = s.b / s.t; return bt <= 15.7 * e ? "semi-compact" : "slender"; }   // Table 2: legs of angles in compression, semi-compact limit 15.7 eps
    return "plastic";
  }
  /** Buckling of a tower member: pipes on the chosen curve, SHS curve b (cold formed, Table 10), angles by the equivalent
   *  slenderness of cl 7.5.1.2 (single angle through one leg, 2 bolts, fixed gusset: k1 0.20, k2 0.35, k3 20, curve c as amended),
   *  double angles and channels curve c (cl 7.5.2.1, Table 10). */
  function twBuckleFor(s, KLcm, fy, E, T, gm0 = 1.1) {
    if (s.type === "angle") {
      const eps = Math.sqrt(250 / (fy * 0.0980665)), den = eps * Math.PI * Math.sqrt(E / (250 * 10.19716));
      const lvv = (KLcm / s.rvv) / den, lphi = ((2 * s.b) / (2 * s.t)) / den;
      const lam = Math.sqrt(0.20 + 0.35 * lvv * lvv + 20 * lphi * lphi);
      const phi = 0.5 * (1 + 0.49 * (lam - 0.2) + lam * lam), chi = Math.min(1, 1 / (phi + Math.sqrt(Math.max(phi * phi - lam * lam, 0))));
      return { slr: KLcm / s.rvv, lam, phi, chi, fcd: chi * fy / gm0, method: "cl 7.5.1.2" };
    }
    const cls = s.type === "pipe" ? T.bucklingClass : s.type === "shs" ? "b" : "c";
    return twBuckle(s.r, KLcm, fy, E, cls, gm0);
  }
  function twFyFor(s, T) { return s.type === "pipe" || s.type === "shs" ? T.fy : (T.fyRolled ?? 2549); }
  // biaxial factor on the resultant moment of non-circular sections: sqrt(2) on elastic stress (WS), 1.12 on the
  // linear interaction (LS) for square sections at 45 degrees; angles use sqrt(2) in both
  function twMfac(s, LS) { return s.type === "pipe" ? 1 : s.type === "shs" ? (LS ? 1.12 : Math.SQRT2) : s.type === "channel" ? 1 : Math.SQRT2; }
  function twNetArea(s, d0 = 1.8) { return s.type === "angle" ? s.A - d0 * s.t / 10 : s.type === "dangle" ? s.A - 2 * d0 * s.t / 10 : s.A; }   // one 18 mm hole per angle (M16), cm2
  /** f: {P (+tension), M (resultant, kg cm), V (kg)} */
  function memberCheckWS(s, f3, o) {
    const { fy, E, KL, cls, inc = 1, Cm = 1 } = o;
    const klass = twClass(s, fy);
    const b = o.b || twBuckle(s.r, KL, fy, E, s.type === "pipe" ? cls : "c", 1.1);
    const fab = (klass === "plastic" || klass === "compact" ? 0.66 : 0.6) * fy * inc;
    const fb = twMfac(s, false) * Math.abs(f3.M) / s.Ze, Av = s.Av ?? s.A / 2, tau = Math.abs(f3.V) / Av, shear = tau / (0.4 * fy * inc);
    const out = { klass, KLr: b.slr, lam: b.lam, chi: b.chi, fcd: b.fcd, fb, fab, shear };
    if (f3.P < 0) {
      const fc = -f3.P / s.A, fac = 0.6 * b.fcd * inc, n = fc / fac, K = Math.min(1 + (b.lam - 0.2) * n, 1 + 0.8 * n);
      out.fc = fc; out.fac = fac; out.stability = fc / fac + K * Cm * fb / fab; out.strength = fc / (0.6 * fy * inc) + fb / fab;
      out.ratio = Math.max(out.stability, out.strength, shear); out.clause = out.ratio === out.stability ? "11.5.2(a)" : out.ratio === out.strength ? "11.5.2(b)" : "11.4.2";
    } else {
      const ft = f3.P / twNetArea(s, o.d0), fat = 0.6 * fy * inc; out.ft = ft; out.fat = fat; out.tension = ft / fat + fb / fab;
      out.ratio = Math.max(out.tension, shear); out.clause = out.ratio === out.tension ? "11.5.3" : "11.4.2";
    }
    if (klass === "slender") { out.ratio = Math.max(out.ratio, 1.0001); out.clause = "Table 2 (slender)"; }
    return out;
  }
  function memberCheckLS(s, f3, o) {
    const { fy, E, KL, cls, Cm = 1, gm0 = 1.1 } = o;
    const pipe = s.type === "pipe", hollow = pipe || s.type === "shs", klass = twClass(s, fy);
    const b = o.b || twBuckle(s.r, KL, fy, E, pipe ? cls : "c", gm0);
    const Md = hollow ? Math.min((klass === "plastic" || klass === "compact" ? 1 : s.Ze / s.Zp) * s.Zp * fy / gm0, 1.2 * s.Ze * fy / gm0) : s.Ze * fy / gm0;
    const fu = 410 * 10.19716;
    const Av = s.Av ?? s.A / 2, Vd = Av * fy / (Math.sqrt(3) * gm0);
    const Nd = s.type === "angle" || s.type === "dangle" ? Math.min(s.A * fy / gm0, 0.7 * twNetArea(s, o.d0) * fu / 1.25) : s.A * fy / gm0;   // cl 6.2, 6.3.3 (alpha 0.7, two bolts)
    const n = Math.abs(f3.P) / Nd;
    const M = twMfac(s, true) * Math.abs(f3.M);
    const Mnd = pipe ? Math.min(1.04 * Md * (1 - Math.min(n, 1) ** 1.7), Md) : Md * Math.max(0, 1 - n);
    const out = { klass, KLr: b.slr, lam: b.lam, chi: b.chi, fcd: b.fcd, Md, Vd, Nd, Mnd, shear: Math.abs(f3.V) / Vd };
    out.section = pipe ? (Mnd > 0 ? (M / Mnd) ** 2 : 99) : n + M / Md;
    if (f3.P < 0) { const Pd = s.A * b.fcd, ny = -f3.P / Pd, K = Math.min(1 + (b.lam - 0.2) * ny, 1 + 0.8 * ny); out.Pd = Pd; out.buckling = ny + K * Cm * M / Md; }
    else out.buckling = 0;
    out.ratio = Math.max(out.section, out.buckling, out.shear);
    out.clause = out.ratio === out.buckling ? (s.type === "angle" ? "7.5.1.2 / 9.3.2.2" : "9.3.2.2") : out.ratio === out.section ? "9.3.1.1" : "8.4";
    if (klass === "slender") { out.ratio = Math.max(out.ratio, 1.0001); out.clause = "Table 2 (slender)"; }
    return out;
  }
  function towerCombinations(windIds, eqIds = [], tri = false) {
    const ws = [{ id: "S1", name: "DL + LL", f: { DL: 1, LL: 1 }, hasLL: true }];
    const ls = [{ id: "U1", name: "1.5 (DL + LL + T)", f: { DL: 1.5, LL: 1.5, T: 1.5 } }];
    const lab = (w) => { const d = Number(String(w).replace(/^[A-Z]+/, "")); return `WL ${d}\u00B0${d % 90 && !tri ? " corner" : ""}`; };
    for (const w of windIds) {
      ws.push({ id: `S-${w}a`, name: `DL + LL + ${lab(w)} + T`, f: { DL: 1, LL: 1, [w]: 1, T: 1 }, hasLL: true, wind: w });
      ws.push({ id: `S-${w}b`, name: `DL + ${lab(w)} + T`, f: { DL: 1, [w]: 1, T: 1 }, hasLL: false, wind: w });
      ls.push({ id: `U-${w}a`, name: `1.2 (DL + LL + ${lab(w)} + T)`, f: { DL: 1.2, LL: 1.2, [w]: 1.2, T: 1.2 }, wind: w });
      ls.push({ id: `U-${w}b`, name: `1.5 (DL + ${lab(w)} + T)`, f: { DL: 1.5, [w]: 1.5, T: 1.5 }, wind: w });
      ls.push({ id: `U-${w}c`, name: `0.9 DL + 1.5 (${lab(w)} + T)`, f: { DL: 0.9, [w]: 1.5, T: 1.5 }, wind: w });
    }
    // Seismic (IS 800:2007 Table 4; IS 1893): each horizontal direction, both signs; the duct load T stays on
    for (const e of eqIds) for (const sg of [1, -1]) {
      const nm = `EL ${e === "EX" ? "x" : "z"}${sg > 0 ? "+" : "\u2212"}`, id = `${e}${sg > 0 ? "p" : "n"}`;
      ws.push({ id: `S-${id}a`, name: `DL + LL + ${nm} + T`, f: { DL: 1, LL: 1, [e]: sg, T: 1 }, hasLL: true, seismic: true });
      ws.push({ id: `S-${id}b`, name: `DL + ${nm} + T`, f: { DL: 1, [e]: sg, T: 1 }, hasLL: false, seismic: true });
      ls.push({ id: `U-${id}a`, name: `1.2 (DL + LL + ${nm} + T)`, f: { DL: 1.2, LL: 1.2, [e]: 1.2 * sg, T: 1.2 }, seismic: true });
      ls.push({ id: `U-${id}b`, name: `1.5 (DL + ${nm} + T)`, f: { DL: 1.5, [e]: 1.5 * sg, T: 1.5 }, seismic: true });
      ls.push({ id: `U-${id}c`, name: `0.9 DL + 1.5 (${nm} + T)`, f: { DL: 0.9, [e]: 1.5 * sg, T: 1.5 }, seismic: true });
    }
    return { ws, ls };
  }

  // ---- tower seismic: IS 1893 response spectrum on the stack + tower frame, SRSS, missing mass ----
  function towerSeismic(input, tw, fa, sp) {
    if (!sp || !(sp.Z > 0)) return null;
    const T = tw.T; const g = 9.80665;
    const fLL = T.seismicLiveFraction ?? 0.25;                       // IS 1893 (Part 1) Table 10: 25 % of imposed load up to 3 kN/m2
    const Fd = fa.results.get("DL").applied, Fl = fa.results.get("LL").applied;
    const W = new Map(); fa.ids.forEach((id, k) => { const w = Math.abs(Fd[k * 6 + 1]) + fLL * Math.abs(Fl[k * 6 + 1]); if (w) W.set(id, w); });
    const mass = new Map(); for (const [id, w] of W) mass.set(id, w / g);
    const nModes = Math.max(3, Math.min(T.seismicModes ?? 12, 30));
    const md = fa.modes(mass, nModes, 40, [0, 2]);
    const R = T.responseReductionR ?? 4, I = sp.I, Z = sp.Z, df = sp.dampingFactor ?? 1;
    const ahOf = (Tp) => Z / 2 * (I / R) * spectralAcceleration(Tp, sp.soil) * df;
    const Md = md.Md, nf = Md.length;
    const totalW = [...W.values()].reduce((a, b) => a + b, 0);
    const station = {}, reaction = {}, rows = [];
    const sum = { EX: 0, EZ: 0 };
    for (const [dir, d] of [["EX", 0], ["EZ", 2]]) {
      const caseIds = []; const resid = new Float64Array(nf);
      for (let a = 0; a < nf; a++) if (md.dofOf(a) === d) resid[a] = Md[a];      // M * iota
      md.forEach((m, k) => {
        let L = 0, Mn = 0; for (let a = 0; a < nf; a++) { L += Md[a] * m.phi[a] * (md.dofOf(a) === d ? 1 : 0); Mn += Md[a] * m.phi[a] * m.phi[a]; }
        const gam = L / Mn, meff = L * L / Mn * g, Ah = ahOf(m.period);
        sum[dir] += meff;
        rows.push({ dir, mode: k + 1, period: m.period, frequency: m.frequency, Ah, participation: meff / totalW });
        const nodal = new Map();
        for (let a = 0; a < nf; a++) { if (!Md[a]) continue; const F = Ah * gam * Md[a] * m.phi[a] * g; resid[a] -= gam * Md[a] * m.phi[a]; const n2 = md.nodeOf(a); const v = nodal.get(n2) || [0, 0, 0, 0, 0, 0]; v[md.dofOf(a)] += F; nodal.set(n2, v); }
        const id = `${dir}m${k + 1}`; fa.run({ id, member: [], nodal: [...nodal].map(([node, F]) => ({ node, F })) }); caseIds.push(id);
      });
      // missing mass: the rigid residual at the zero-period acceleration (Sa/g = 1)
      const Ah0 = Z / 2 * (I / R) * 1 * df; const nodalR = new Map();
      for (let a = 0; a < nf; a++) { if (!resid[a]) continue; const n2 = md.nodeOf(a); const v = nodalR.get(n2) || [0, 0, 0, 0, 0, 0]; v[md.dofOf(a)] += Ah0 * resid[a] * g; nodalR.set(n2, v); }
      const rid = `${dir}res`; fa.run({ id: rid, member: [], nodal: [...nodalR].map(([node, F]) => ({ node, F })) }); caseIds.push(rid);
      // SRSS, signed by the mode with the largest contribution (IS 1893 (Part 1) cl 7.7.5.4)
      const srss = (vecs) => { const n3 = vecs[0].length, o = new Array(n3).fill(0); for (let j = 0; j < n3; j++) { let s2 = 0, big = 0; for (const v of vecs) { s2 += v[j] * v[j]; if (Math.abs(v[j]) > Math.abs(big)) big = v[j]; } o[j] = Math.sign(big || 1) * Math.sqrt(s2); } return o; };
      station[dir] = (mid, x) => srss(caseIds.map((c3) => fa.station(c3, mid, x)));
      reaction[dir] = (node) => srss(caseIds.map((c3) => fa.results.get(c3).reactions.get(node)));
    }
    const baseShear = (dir) => { let v = 0; for (const n2 of [...tw.legBase, tw.stackNodes[0]]) { const r3 = reaction[dir](n2); v += Math.hypot(r3[0], r3[2]); } return v; };
    return { station, reaction, summary: { Z, I, R, soil: sp.soil, dampingFactor: df, liveFraction: fLL, seismicWeight: totalW, modes: rows, participationX: sum.EX / totalW, participationZ: sum.EZ / totalW, nModes, baseShearX: baseShear("EX"), baseShearZ: baseShear("EZ"), legacyEdition: sp.legacy } };
  }

  // ---- full tower analysis ----
  /** stackWind: {S: forces per segment (static gust), G: forces per segment (gust factor method)}; loads: per-segment stack loads */
  function towerAnalysis(input, segments, loads, stackWind, ka, E_stack, ctx, seisParams) {
    const t0 = Date.now();
    const tw = ctx ? ctx.tw : buildTower(input, segments, E_stack);
    const T = tw.T;
    const fa = ctx ? ctx.fa : frameAnalyse({ nodes: tw.nodes, members: tw.members, supports: tw.supports, twistLock: tw.twistLock });
    const { cases, zones, shares } = towerLoadCases(input, tw, loads, stackWind, ka);
    for (const lc of cases) fa.run(lc);
    // second-order (P-delta) run of the wind cases: geometric stiffness from the gravity axial forces of the design loads
    let pDelta = null;
    if (T.secondOrder !== false) {
      const LSg = isLimitState(input), gam = LSg ? 1.5 : 1.0;
      const geoN = new Map();
      for (const m of tw.members) { const e = fa.members.get(m.id); const nm = (fa.station("DL", m.id, e.L / 2)[0] + fa.station("LL", m.id, e.L / 2)[0]) * gam; if (Math.abs(nm) > 1e-6) geoN.set(m.id, nm); }
      const topN = tw.stackNodes[tw.stackNodes.length - 1], legTop = tw.levelNodes.get(tw.top).legs;
      const d1 = {}; for (const lc of cases.filter((c3) => c3.set)) { d1[lc.id] = { stack: Math.hypot(...[0, 2].map((k) => fa.disp(lc.id, topN)[k])), tower: Math.max(...legTop.map((n2) => Math.hypot(fa.disp(lc.id, n2)[0], fa.disp(lc.id, n2)[2]))), legs: tw.legBase.map((n2) => fa.results.get(lc.id).reactions.get(n2)[1]) }; }
      const fa2 = frameAnalyse({ nodes: tw.nodes, members: tw.members, supports: tw.supports, twistLock: tw.twistLock }, { geoN });
      let ampS = 1, ampT = 1, ampL = 1, gov = null;
      for (const lc of cases.filter((c3) => c3.set)) {
        const res = fa2.run(lc); fa.results.set(lc.id, res);
        const s2 = Math.hypot(...[0, 2].map((k) => fa.disp(lc.id, topN)[k])), t2 = Math.max(...legTop.map((n2) => Math.hypot(fa.disp(lc.id, n2)[0], fa.disp(lc.id, n2)[2])));
        const l2 = tw.legBase.map((n2) => res.reactions.get(n2)[1]);
        const aS = d1[lc.id].stack > 1e-9 ? s2 / d1[lc.id].stack : 1, aT = d1[lc.id].tower > 1e-9 ? t2 / d1[lc.id].tower : 1;
        const m1 = Math.max(...d1[lc.id].legs.map(Math.abs)), aL = m1 > 1 ? Math.max(...l2.map(Math.abs)) / m1 : 1;
        if (aT > ampT) { ampT = aT; gov = lc.id; } ampS = Math.max(ampS, aS); ampL = Math.max(ampL, aL);
      }
      pDelta = { gravityFactor: gam, ampStackTop: ampS, ampTowerTop: ampT, ampLegReaction: ampL, governing: gov, basis: "IS 800:2007 cl 4.4.3.1(b) and Annex B: second-order elastic analysis, geometric stiffness of the " + (LSg ? "1.5 x (DL + LL)" : "DL + LL") + " axial forces, applied to every wind case" };
    }
    const seis = towerSeismic(input, tw, fa, seisParams);
    const windS = cases.filter((c3) => c3.set === "S").map((c3) => c3.id);
    const windG = cases.filter((c3) => c3.set === "G").map((c3) => c3.id);
    const combos = towerCombinations(windS, seis ? ["EX", "EZ"] : [], !!tw.tri);
    const reac = (cid, node) => seis && seis.reaction[cid] ? seis.reaction[cid](node) : fa.results.get(cid).reactions.get(node);
    const comboReac = (f3, node) => { const r = [0, 0, 0, 0, 0, 0]; for (const [k, v] of Object.entries(f3)) { const x = reac(k, node); for (let d = 0; d < 6; d++) r[d] += v * x[d]; } return r; };
    const LS = isLimitState(input);
    // legs: reactions per combination (both sets reported; the design set follows the method)
    const legReactions = (list) => list.map((cb) => ({ id: cb.id, name: cb.name, legs: tw.legBase.map((n2) => comboReac(cb.f, n2)), stack: comboReac(cb.f, tw.stackNodes[0]) }));
    const wsReac = legReactions(combos.ws), lsReac = legReactions(combos.ls);
    const dlReac = legReactions([{ id: "DL", name: "Dead load", f: { DL: 1 } }])[0];
    const envelope = (rows) => {
      let comp = { v: -1e99 }, upl = { v: 1e99 }, shear = { v: 0 };
      for (const r of rows) r.legs.forEach((x, L) => { if (x[1] > comp.v) comp = { v: x[1], combo: r.id, name: r.name, leg: L }; if (x[1] < upl.v) upl = { v: x[1], combo: r.id, name: r.name, leg: L }; const h = Math.hypot(x[0], x[2]); if (h > shear.v) shear = { v: h, combo: r.id, name: r.name, leg: L }; });
      return { compression: comp, uplift: upl, shear };
    };
    // member checks
    const NS = 12; const fy = T.fy, E = T.E;
    const primary = ["DL", "LL", "T", ...windS, ...(seis ? ["EX", "EZ"] : [])];
    const stationCache = new Map();
    const st = (mid, x) => { const k = mid + "@" + x; if (stationCache.has(k)) return stationCache.get(k); const o = {}; for (const p of primary) o[p] = seis && seis.station[p] ? seis.station[p](mid, x) : fa.station(p, mid, x); stationCache.set(k, o); return o; };
    const memberRows = [];
    for (const m of tw.members) {
      if (m.group === "stack") continue;
      const e = fa.members.get(m.id); const L = e.L;
      const KLm = T.effLengths[m.group] > 0 ? T.effLengths[m.group] : T.kFactor * L;
      const KL = KLm * 100;
      let ws = null, ls = null, compDLLL = false;
      const nEnv = { wsT: 0, wsC: 0, lsT: 0, lsC: 0, lsV: 0, lsTcombo: null, lsCcombo: null };
      const fyM = twFyFor(m.sec, T);
      const bk = twBuckleFor(m.sec, KL, fyM, E, T, 1.1);
      // net area of angles: one hole of the joint's own bolt (IS 800 Table 19 clearance), not a fixed M16
      const jb = T.joints[m.group === "bracing" ? "bracing" : m.group === "horizontal" || m.group === "topPerimeter" ? "horizontal" : m.group === "strut" ? "strut" : "grid"];
      const d0m = jb && jb.d ? twHoleDia(jb.d) / 10 : 1.8;
      for (let k = 0; k <= NS; k++) {
        const x = L * k / NS; const s0 = st(m.id, x);
        const comb = (f3) => { const r = [0, 0, 0, 0, 0, 0]; for (const [kk, v] of Object.entries(f3)) { const a = s0[kk]; if (a) for (let d = 0; d < 6; d++) r[d] += v * a[d]; } return r; };
        const forces = (r) => ({ P: r[0], M: Math.hypot(r[4], r[5]) * 100, V: Math.hypot(r[1], r[2]) });
        const g = comb({ DL: 1, LL: 1 }); if (g[0] < -1e-6) compDLLL = true;
        for (const cb of combos.ws) { const f3 = forces(comb(cb.f)); const inc = cb.hasLL ? T.windIncrease : 1; const r = memberCheckWS(m.sec, f3, { fy: fyM, E, KL, cls: T.bucklingClass, inc, b: bk, d0: d0m }); if (!ws || r.ratio > ws.ratio) ws = { ...r, combo: cb.id, comboName: cb.name, x, ...f3 }; nEnv.wsT = Math.max(nEnv.wsT, f3.P); nEnv.wsC = Math.min(nEnv.wsC, f3.P); }
        for (const cb of combos.ls) { const f3 = forces(comb(cb.f)); const r = memberCheckLS(m.sec, f3, { fy: fyM, E, KL, cls: T.bucklingClass, b: bk, d0: d0m }); if (!ls || r.ratio > ls.ratio) ls = { ...r, combo: cb.id, comboName: cb.name, x, ...f3 }; if (f3.P > nEnv.lsT) { nEnv.lsT = f3.P; nEnv.lsTcombo = cb.name; } if (f3.P < nEnv.lsC) { nEnv.lsC = f3.P; nEnv.lsCcombo = cb.name; } nEnv.lsV = Math.max(nEnv.lsV, f3.V); }
      }
      const KLr = KL / m.sec.r;
      // IS 800 Table 3: 180 for members in compression under dead and imposed load (i); 250 where the compression comes only
      // from wind or earthquake (iii). "windOnly" treats bracing as (iii) when its gravity compression is under 10 % of its worst compression.
      const gravC = (() => { const s0 = st(m.id, L / 2); return Math.max(0, -((s0.DL?.[0] ?? 0) + (s0.LL?.[0] ?? 0))); })();
      const windOnlyBr = T.bracingSlenderness === "windOnly" && m.group === "bracing" && gravC < 0.1 * Math.max(-nEnv.wsC, -nEnv.lsC / 1.5, 1);
      const slLimit = m.group === "strut" || (compDLLL && !windOnlyBr) ? 180 : 250;   // IS 800 Table 3 (i) / (iii)
      memberRows.push({ id: m.id, group: m.group, section: m.secKey, L, KL: KLm, KLr, slLimit, slOk: KLr <= slLimit, compDLLL, ws, ls, design: LS ? ls : ws, nEnv, level: m.level, entry: !!m.entry });
    }
    // strut axial forces per tie level and LS combination (for the tie collar), angle of each strut round the stack (deg, from +x towards -z)
    const collarLoads = tw.ties.map((t) => {
      const struts = tw.members.filter((m) => m.group === "strut" && Math.abs(m.level - t) < 1e-6).map((m) => { const p = tw.nodes.get(m.j); return { id: m.id, ang: Math.atan2(-(p[2] + tw.c), p[0] - tw.c) * 180 / Math.PI }; });
      const rows = combos.ls.map((cb) => ({ combo: cb.id, name: cb.name, N: struts.map((sm) => { const e = fa.members.get(sm.id); const s0 = st(sm.id, e.L / 2); let n0 = 0; for (const [kk, v] of Object.entries(cb.f)) { const a0 = s0[kk]; if (a0) n0 += v * a0[0]; } return n0; }) }));
      return { level: t, struts, rows };
    });
    // stack fields from the frame: moment and shear at the bottom of every segment, worst wind direction
    const stackField = (ids) => {
      const mom = segments.map(() => 0), shr = segments.map(() => 0);
      segments.forEach((s, i) => {
        const y = s.elBottom; const sm = tw.stackMembers.find((q) => y >= q.y0 - 1e-9 && y < q.y1 - 1e-9) || tw.stackMembers[0];
        const x = Math.max(0, y - sm.y0);
        for (const id of ids) { const f3 = fa.station(id, sm.id, x); mom[i] = Math.max(mom[i], Math.hypot(f3[4], f3[5])); shr[i] = Math.max(shr[i], Math.hypot(f3[1], f3[2])); }
      });
      return { moment: mom, shear: shr };
    };
    const fieldS = stackField(windS), fieldG = windG.length ? stackField(windG) : fieldS;
    let fieldEQ = null;
    if (seis) {
      fieldEQ = { moment: segments.map(() => 0), shear: segments.map(() => 0) };
      segments.forEach((s, i) => {
        const y = s.elBottom; const sm = tw.stackMembers.find((q) => y >= q.y0 - 1e-9 && y < q.y1 - 1e-9) || tw.stackMembers[0]; const x = Math.max(0, y - sm.y0);
        for (const id of ["EX", "EZ"]) { const f3 = seis.station[id](sm.id, x); fieldEQ.moment[i] = Math.max(fieldEQ.moment[i], Math.hypot(f3[4], f3[5])); fieldEQ.shear[i] = Math.max(fieldEQ.shear[i], Math.hypot(f3[1], f3[2])); }
      });
    }
    // stack top deflection (cm) under static wind, worst direction
    const topNode = tw.stackNodes[tw.stackNodes.length - 1];
    const topDefl = Math.max(...windS.map((id) => { const u = fa.disp(id, topNode); return Math.hypot(u[0], u[2]) * 100; }));
    const towerTopDefl = Math.max(...windS.map((id) => Math.max(...tw.levelNodes.get(tw.top).legs.map((n2) => { const u = fa.disp(id, n2); return Math.hypot(u[0], u[2]) * 100; }))));
    // modal: masses from the dead load case (vertical applied loads / g)
    const Fdl = fa.results.get("DL").applied; const mass = new Map();
    fa.ids.forEach((id, k) => { const w = Math.abs(Fdl[k * 6 + 1]); if (w) mass.set(id, w / 9.80665); });
    const modes = fa.modes(mass, 3);
    // leg anchor bolts (IS 800:2007 cl 11.6.2 / 10.3)
    const bolts = legBoltCheck(input, T, LS ? lsReac : wsReac, LS);
    const steelKg = tw.members.filter((m) => m.group !== "stack").reduce((s, m) => s + m.massPerM * fa.members.get(m.id).L, 0);
    const groupsKg = {}; tw.members.filter((m) => m.group !== "stack").forEach((m) => { groupsKg[m.group] = (groupsKg[m.group] || 0) + m.massPerM * fa.members.get(m.id).L; });
    const worst = (k) => memberRows.reduce((b, r) => r[k].ratio > (b?.[k].ratio ?? -1) ? r : b, null);
    const outT = {
      config: T, method: LS ? "LS" : "WS", nodes: tw.nodes.size, members: tw.members.length, dof: fa.dofCount, ms: Date.now() - t0,
      geometry: { tri: !!tw.tri, nLegs: tw.legBase.length, legPlan: tw.legBase.map((id) => [tw.nodes.get(id)[0], tw.nodes.get(id)[2]]), legPlanAt: tw.allLevels.map((y) => ({ y, legs: tw.levelNodes.get(y).legs.map((id) => [tw.nodes.get(id)[0], tw.nodes.get(id)[2]]) })), W: tw.W, Wtop: tw.Wtop, tapered: tw.tapered, taperTopEl: tw.taperTopEl, widths: tw.allLevels.map((y) => ({ y, w: tw.wAt(y) })), panelPattern: tw.panelPattern, levels: tw.levels, top: tw.top, ties: tw.ties, tieHalfSize: tw.a, decks: tw.decks, deckInfo: (tw.deckInfo || []).map((d) => ({ ...d, live: d.type === "Service" ? (input.allowances?.liveLoadService ?? T.gratingLive) : d.type === "Landing" ? (input.allowances?.liveLoadLanding ?? T.gratingLive) : T.gratingLive })), hatches: tw.hatches, flights: tw.flights, ladderPos: tw.ladderPos, railGaps: tw.railGaps },
      access: towerAccessChecks(tw),
      model: { nodes: [...tw.nodes].map(([id, p]) => ({ id, x: p[0], y: p[1], z: p[2] })), members: tw.members.map((m) => ({ id: m.id, i: m.i, j: m.j, group: m.group, section: m.secKey || "stack", face: m.face ?? null, legIndex: m.legIndex ?? null, panel: m.panel ?? null, custom: !!m.custom, edited: !!m.edited })) },
      editLog: tw.editLog || null,
      // Deck deflection under imposed load, relative to the legs at that level: the largest drop of any deck joint below the plane
      // through the leg joints, plus the largest sag of a deck beam between its own joints (curvature M / EI integrated twice).
      deckDefl: (tw.decks || []).map((y) => {
        const legs = tw.levelNodes.get(y)?.legs || []; if (legs.length < 3) return null;
        const P = legs.map((id) => { const q = tw.nodes.get(id); return [q[0], q[2], fa.disp("LL", id)[1]]; });
        // least-squares plane u = a + b x + c z through the leg joints
        const n3 = P.length, sx = P.reduce((a, q) => a + q[0], 0) / n3, sz = P.reduce((a, q) => a + q[1], 0) / n3, su = P.reduce((a, q) => a + q[2], 0) / n3;
        let sxx = 0, szz = 0, sxz = 0, sxu = 0, szu = 0; for (const q of P) { const dx = q[0] - sx, dz = q[1] - sz, du = q[2] - su; sxx += dx * dx; szz += dz * dz; sxz += dx * dz; sxu += dx * du; szu += dz * du; }
        const det = sxx * szz - sxz * sxz, bx = Math.abs(det) > 1e-12 ? (sxu * szz - szu * sxz) / det : 0, cz = Math.abs(det) > 1e-12 ? (szu * sxx - sxu * sxz) / det : 0;
        const plane = (x, z) => su + bx * (x - sx) + cz * (z - sz);
        const beams = tw.members.filter((m) => ["topGrid", "deckGrid", "topPerimeter", "horizontal", "tieFrame"].includes(m.group) && Math.abs(tw.nodes.get(m.i)[1] - y) < 1e-6 && Math.abs(tw.nodes.get(m.j)[1] - y) < 1e-6);
        let drop = 0, sag = 0, sagSec = "";
        const seen = new Set(); for (const m of beams) for (const id of [m.i, m.j]) { if (seen.has(id)) continue; seen.add(id); const q = tw.nodes.get(id); drop = Math.max(drop, plane(q[0], q[2]) - fa.disp("LL", id)[1]); }
        for (const m of beams) { const a = tw.nodes.get(m.i), b = tw.nodes.get(m.j), Lm = Math.hypot(b[0] - a[0], b[2] - a[2]); if (Lm < 0.05) continue; const EI = m.E * Math.min(m.Iz, m.Iy), NQ = 12, h = Lm / NQ;
          const k = []; for (let q = 0; q <= NQ; q++) { const f3 = fa.station("LL", m.id, Lm * q / NQ); k.push(Math.hypot(f3[4], f3[5]) / EI); }
          let th = 0, v = 0; const vs = [0]; for (let q = 1; q <= NQ; q++) { const th2 = th + 0.5 * (k[q - 1] + k[q]) * h; v += 0.5 * (th + th2) * h; th = th2; vs.push(v); }
          let mx = 0; for (let q = 0; q <= NQ; q++) mx = Math.max(mx, Math.abs(vs[q] - vs[NQ] * q / NQ)); if (mx > sag) { sag = mx; sagSec = m.secKey; } }
        return { y, span: tw.wAt ? tw.wAt(y) : tw.W, dropMm: drop * 1e3, sagMm: sag * 1e3, totalMm: (drop + sag) * 1e3, sagSection: sagSec };
      }).filter(Boolean),
      // axial force at mid-length of every member in each primary load case (kg, tension positive), for the load path view
      axial: { cases: primary.filter((p) => p !== "T" || true), N: Object.fromEntries(tw.members.map((m) => { const nA = tw.nodes.get(m.i), nB = tw.nodes.get(m.j); const Lm = Math.hypot(nB[0] - nA[0], nB[1] - nA[1], nB[2] - nA[2]); const s0 = st(m.id, Lm / 2); return [m.id, primary.map((p) => +(s0[p]?.[0] ?? 0).toFixed(1))]; })) },
      zones, gratingArea: shares.reduce((s, x) => s + x.area, 0),
      wsReactions: wsReac, lsReactions: lsReac, wsEnvelope: envelope(wsReac), lsEnvelope: envelope(lsReac), designEnvelope: envelope(LS ? lsReac : wsReac),
      memberRows, worstWS: worst("ws"), worstLS: worst("ls"), slenderFails: memberRows.filter((r) => !r.slOk),
      fieldS, fieldG, fieldEQ, seismic: seis ? seis.summary : null, topDeflectionCm: topDefl, towerTopDeflectionCm: towerTopDefl, modes,
      bolts, steelKg, steelKgWithFactor: steelKg * T.selfWeightFactor, groupsKg, weak: fa.weak, pDelta, collarLoads, dlReactions: dlReac
    };
    // STAAD file of this frame, built only when asked for (kept off the saved result: not enumerable)
    Object.defineProperty(outT, "staadFile", { enumerable: false, value: () => towerStaadText(input, tw, cases, combos, {
      title: `${input.project?.title || input.project?.name || "Stack"}: ${input.geometry.totalHeight} m stack in a ${tw.W} m ${tw.tri ? "three-leg (triangular)" : "square"} tower`, stackBase: towerConfig(input).stackBase, Estack: E_stack, segments, seismic: !!seis,
      windNote: (tw.tri ? "8 directions (270, 150, 30 square onto a face; 90, 330, 210 onto a leg; 0, 180 along the front face); the tower load is the same for every direction (IS 875-3 cl 7.4.3.5 (c), (e))" : "8 directions (0, 90, 180, 270 on a face; 45, 135, 225, 315 onto a corner)") + (windG.length ? "; set S = static wind, set G = gust-factor wind on the stack" : "") }) });
    return outT;
  }
  /** STAAD.Pro input file (.std) of the stack + tower frame exactly as analysed here: joints, members, sections, materials, supports,
   *  releases, every primary load case as explicit member and joint loads (no SELFWEIGHT, so the reactions can be compared one to one)
   *  and the working and factored combinations as REPEAT LOAD cases (valid for a P-delta run). Units metre and kg (force).
   *  Seismic is by response spectrum in this tool and is not written: add it in STAAD. */
  function towerStaadText(input, tw, cases, combos, info) {
    const T = tw.T, L = [];
    const f = (v, d = 4) => { const s = (Math.abs(v) < 5e-10 ? 0 : v).toFixed(d); return s.includes(".") ? s.replace(/0+$/, "").replace(/\.$/, "") : s; };
    const ranges = (ids) => { const a = [...ids].sort((p, q) => p - q), out = []; for (let i = 0; i < a.length; i++) { let j = i; while (j + 1 < a.length && a[j + 1] === a[j] + 1) j++; out.push(j - i >= 2 ? `${a[i]} TO ${a[j]}` : j > i ? `${a[i]} ${a[j]}` : `${a[i]}`); i = j; } return out; };
    // STAAD reads at most 79 characters a line; a trailing hyphen continues the command
    const wrap = (tokens, tail = "") => { let line = ""; const body = [...tokens]; if (tail) body.push(tail); body.forEach((tk, k) => { if (line && (line + " " + tk).length > 74) { L.push(line + " -"); line = tk; } else line = line ? line + " " + tk : tk; }); if (line) L.push(line); };
    const semi = (items) => { let line = ""; for (const it of items) { if (line && (line + " " + it).length > 76) { L.push(line); line = it; } else line = line ? line + " " + it : it; } if (line) L.push(line); };
    L.push("STAAD SPACE");
    L.push("START JOB INFORMATION", `ENGINEER DATE ${new Date().toISOString().slice(0, 10)}`, "END JOB INFORMATION");
    const cmt = (txt) => { for (const part of String(txt).match(/.{1,74}(\s|$)/g) || []) L.push("* " + part.trim()); };
    cmt(info.title);
    cmt(`Written by Stack Studio engine ${ENGINE_VERSION}: the same frame model the tool analyses.`);
    cmt("Y is vertical; elevations are from the stack base. Leg 1 at (0,0,0); the tower runs to x = +W, z = -W.");
    cmt(`Stack base: ${info.stackBase}. Legs: ${T.legSupport}. Stack sections use the corroded shell thickness.`);
    cmt("Loads are written explicitly (no SELFWEIGHT) so that support reactions match the tool case by case.");
    cmt("Tower self weight is the section mass x " + f(T.selfWeightFactor, 3) + " (connections).");
    cmt("Bracing members are MEMBER TRUSS. Struts are released at the stack (FY MX MY MZ) so the stack can slide up.");
    if (info.seismic) cmt("SEISMIC IS NOT INCLUDED: the tool uses a response spectrum (IS 1893). Add it in STAAD if it governs.");
    cmt("Wind cases: " + info.windNote);
    cmt("Load numbers: primary cases from 1; working combinations from 101; factored combinations from 201.");
    L.push("UNIT METER KG");
    L.push("JOINT COORDINATES");
    semi([...tw.nodes].sort((p, q) => p[0] - q[0]).map(([id, p]) => `${id} ${f(p[0])} ${f(p[1])} ${f(p[2])};`));
    L.push("MEMBER INCIDENCES");
    semi(tw.members.map((m) => `${m.id} ${m.i} ${m.j};`));
    const truss = tw.members.filter((m) => m.truss).map((m) => m.id);
    if (truss.length) { L.push("MEMBER TRUSS"); wrap(ranges(truss)); }
    // materials: tower steel and the stack shell (modulus reduced for temperature); real densities, though no SELFWEIGHT is used
    const Es = T.E * 1e4, Est = (info.Estack || T.E) * 1e4;
    L.push("DEFINE MATERIAL START", "ISOTROPIC TOWERSTEEL", `E ${f(Es, 0)}`, "POISSON 0.3", "DENSITY 7850", "ALPHA 1.2E-05", "DAMP 0.02",
      "ISOTROPIC STACKSHELL", `E ${f(Est, 0)}`, "POISSON 0.3", "DENSITY 7850", "ALPHA 1.2E-05", "DAMP 0.02", "END DEFINE MATERIAL");
    L.push("MEMBER PROPERTY INDIAN");
    const bySec = new Map();
    for (const m of tw.members) {
      let spec;
      if (m.group === "stack") { const sg = info.segments[m.segIndex - 1]; const od = sg.avgOd / 1e3, tc = sg.corrodedThickness / 1e3; spec = `TABLE ST PIPE OD ${f(od, 5)} ID ${f(od - 2 * tc, 5)}`; }
      else { const s = m.sec;
        if (s.type === "pipe") spec = `TABLE ST PIPE OD ${f(s.D / 1e3, 5)} ID ${f((s.D - 2 * s.t) / 1e3, 5)}`;
        else if (s.type === "shs") spec = `TABLE ST TUBE TH ${f(s.t / 1e3, 5)} WT ${f(s.D / 1e3, 5)} DT ${f(s.D / 1e3, 5)}`;
        else if (s.type === "angle") spec = `TABLE ST ISA${s.b}X${s.b}X${s.t}`;
        else if (s.type === "dangle") spec = `TABLE LD ISA${s.b}X${s.b}X${s.t} SP ${f((T.joints?.bracing?.t ?? 8) / 1e3, 4)}`;
        else if (s.type === "channel") spec = `TABLE ST ${m.secKey}`;
        else spec = `PRIS AX ${f(m.A, 8)} IX ${f(m.J, 10)} IY ${f(m.Iy, 10)} IZ ${f(m.Iz, 10)}`;
      }
      const arr = bySec.get(spec) || []; arr.push(m.id); bySec.set(spec, arr);
    }
    for (const [spec, ids] of bySec) wrap(ranges(ids), spec);
    L.push("CONSTANTS");
    const stackIds = tw.members.filter((m) => m.group === "stack").map((m) => m.id), towerIds = tw.members.filter((m) => m.group !== "stack").map((m) => m.id);
    wrap(["MATERIAL TOWERSTEEL MEMB", ...ranges(towerIds)]);
    wrap(["MATERIAL STACKSHELL MEMB", ...ranges(stackIds)]);
    // releases: local dof order of the tool = FX FY FZ MX MY MZ at the start (0-5) and the end (6-11)
    const relBy = new Map(); const DOF = ["FX", "FY", "FZ", "MX", "MY", "MZ"];
    for (const m of tw.members) if (m.rel && !m.truss) for (const [end, o] of [["START", 0], ["END", 6]]) { const r = DOF.filter((_, k) => m.rel[o + k]); if (r.length) { const key = `${end} ${r.join(" ")}`; const arr = relBy.get(key) || []; arr.push(m.id); relBy.set(key, arr); } }
    if (relBy.size) { L.push("MEMBER RELEASE"); for (const [spec, ids] of relBy) wrap(ranges(ids), spec); }
    L.push("SUPPORTS");
    const supBy = new Map();
    for (const [id, fl] of tw.supports) { const all = fl.every(Boolean), pin = fl[0] && fl[1] && fl[2] && !fl[3] && !fl[4] && !fl[5]; const spec = all ? "FIXED" : pin ? "PINNED" : "FIXED BUT " + DOF.filter((_, k) => !fl[k]).join(" "); const arr = supBy.get(spec) || []; arr.push(id); supBy.set(spec, arr); }
    for (const [spec, ids] of supBy) wrap(ranges(ids), spec);
    // primary load cases
    const AX = ["GX", "GY", "GZ"], num = new Map();
    cases.forEach((lc, k) => {
      const no = k + 1; num.set(lc.id, no);
      const title = lc.id === "DL" ? "DEAD LOAD (STEEL, GRATING, RAILING, LADDERS, STACK)" : lc.id === "LL" ? "IMPOSED LOAD ON DECKS AND STACK PLATFORMS" : lc.id === "T" ? "DUCT LOAD ON THE STACK" : `WIND ${lc.dir} DEG${lc.corner ? " (CORNER)" : ""}${lc.set === "G" ? " GUST SET" : ""}`;
      L.push(`LOAD ${no} LOADTYPE ${lc.id === "DL" ? "Dead" : lc.id === "LL" ? "Live" : lc.set ? "Wind" : "None"} TITLE ${title}`);
      const nl = (lc.nodal || []).filter((x) => x.F.some((v) => Math.abs(v) > 1e-9));
      if (nl.length) { L.push("JOINT LOAD"); for (const x of nl) L.push(`${x.node} ` + ["FX", "FY", "FZ", "MX", "MY", "MZ"].map((nm, d) => Math.abs(x.F[d] || 0) > 1e-9 ? `${nm} ${f(x.F[d], 3)}` : "").filter(Boolean).join(" ")); }
      // member loads: sum what lands on one member in one direction, then group members that carry the same value
      const uni = new Map(), con = [];
      for (const ml of lc.member || []) for (let d = 0; d < 3; d++) { const c = ml.vec[d] * (ml.type === "UNI" ? ml.w : ml.P); if (Math.abs(c) < 1e-9) continue;
        if (ml.type === "UNI") { const key = ml.member + "|" + d; uni.set(key, (uni.get(key) || 0) + c); }
        else { const mm = tw.members.find((q) => q.id === ml.member), p = tw.nodes.get(mm.i), q2 = tw.nodes.get(mm.j), len = Math.hypot(q2[0] - p[0], q2[1] - p[1], q2[2] - p[2]); con.push({ member: ml.member, d, P: c, a: ml.a == null ? len / 2 : ml.a }); } }
      const lines = new Map();
      for (const [key, w] of uni) { if (Math.abs(w) < 1e-9) continue; const [id, d] = key.split("|").map(Number); const spec = `UNI ${AX[d]} ${f(w, 4)}`; const arr = lines.get(spec) || []; arr.push(id); lines.set(spec, arr); }
      if (lines.size || con.length) { L.push("MEMBER LOAD"); for (const [spec, ids] of lines) wrap(ranges(ids), spec); for (const c of con) L.push(`${c.member} CON ${AX[c.d]} ${f(c.P, 3)} ${f(c.a, 4)}`); }
    });
    // combinations as REPEAT LOAD primary cases (seismic ones left out)
    const writeCombos = (list, start, tag) => { const map = []; list.filter((c) => !c.seismic).forEach((c, k) => { const no = start + k; map.push({ no, id: c.id, name: c.name });
      L.push(`LOAD ${no} LOADTYPE None TITLE ${tag} ${c.name.replace(/°/g, " DEG").replace(/−/g, "-").replace(/[^\x20-\x7E]/g, "").toUpperCase()}`); L.push("REPEAT LOAD");
      wrap(Object.entries(c.f).filter(([k2]) => num.has(k2)).map(([k2, v]) => `${num.get(k2)} ${f(v, 3)}`)); }); return map; };
    const wsMap = writeCombos(combos.ws, 101, "WORKING"), lsMap = writeCombos(combos.ls, 201, "FACTORED");
    L.push(T.secondOrder !== false ? "PDELTA 10 ANALYSIS" : "PERFORM ANALYSIS");
    L.push("LOAD LIST " + ranges([...cases.map((_, k) => k + 1), ...wsMap.map((x) => x.no)]).join(" "));
    L.push("PRINT SUPPORT REACTION");
    L.push("LOAD LIST " + ranges(lsMap.map((x) => x.no)).join(" "));
    L.push("PRINT SUPPORT REACTION");
    // code check on the factored cases (IS 800:2007 limit state); yield stresses as used by the tool
    const tubes = tw.members.filter((m) => m.group !== "stack" && (m.sec.type === "pipe" || m.sec.type === "shs")).map((m) => m.id), rolled = tw.members.filter((m) => m.group !== "stack" && !(m.sec.type === "pipe" || m.sec.type === "shs")).map((m) => m.id);
    cmt("Member check to IS 800:2007 (limit state) on the factored cases. Delete from here to FINISH if only the analysis is wanted.");
    L.push("PARAMETER 1", "CODE IS800 LSD");
    if (tubes.length) wrap([`FYLD ${f(T.fy * 1e4, 0)} MEMB`, ...ranges(tubes)]);
    if (rolled.length) wrap([`FYLD ${f((T.fyRolled || 2549) * 1e4, 0)} MEMB`, ...ranges(rolled)]);
    if (towerIds.length) wrap(["CHECK CODE MEMB", ...ranges(towerIds)]);
    L.push("FINISH");
    return { text: L.join("\r\n") + "\r\n", caseNumbers: Object.fromEntries(num), ws: wsMap, ls: lsMap, joints: tw.nodes.size, members: tw.members.length };
  }
  /** Stack base "envelope": the frame is solved with the stack base fixed and again pinned; each member, the stack shell,
   *  the legs and their bolts are designed for the worse of the two. */
  function towerAnalysisEnvelope(input, segments, loads, stackWind, ka, E_stack, ctx, seisParams) {
    const T0 = towerConfig(input);
    if (T0.stackBase !== "envelope") return towerAnalysis(input, segments, loads, stackWind, ka, E_stack, ctx, seisParams);
    const withBase = (b) => ({ ...input, support: { ...input.support, tower: { ...(input.support?.tower || {}), stackBase: b } } });
    const A = towerAnalysis(withBase("fixed"), segments, loads, stackWind, ka, E_stack, ctx, seisParams);
    const B = towerAnalysis(withBase("pinned"), segments, loads, stackWind, ka, E_stack, null, seisParams);
    const tag = (rows, sfx, lbl) => rows.map((r) => ({ ...r, id: r.id + "-" + sfx, name: r.name + " \u00B7 " + lbl, base: lbl }));
    const LS = A.method === "LS";
    const wsReac = [...tag(A.wsReactions, "F", "fixed stack base"), ...tag(B.wsReactions, "P", "pinned stack base")];
    const lsReac = [...tag(A.lsReactions, "F", "fixed stack base"), ...tag(B.lsReactions, "P", "pinned stack base")];
    const envelope = (rows) => {
      let comp = { v: -1e99 }, upl = { v: 1e99 }, shear = { v: 0 };
      for (const r of rows) r.legs.forEach((x, L) => { if (x[1] > comp.v) comp = { v: x[1], combo: r.id, name: r.name, leg: L }; if (x[1] < upl.v) upl = { v: x[1], combo: r.id, name: r.name, leg: L }; const h = Math.hypot(x[0], x[2]); if (h > shear.v) shear = { v: h, combo: r.id, name: r.name, leg: L }; });
      return { compression: comp, uplift: upl, shear };
    };
    const bRows = new Map(B.memberRows.map((r) => [r.id, r]));
    const memberRows = A.memberRows.map((a) => {
      const b = bRows.get(a.id); if (!b) return { ...a, base: "fixed" };
      const pick = (k) => (b[k]?.ratio ?? 0) > (a[k]?.ratio ?? 0) ? { ...b[k], comboName: b[k].comboName + " (pinned stack base)" } : { ...a[k], comboName: a[k].comboName + " (fixed stack base)" };
      const ws = pick("ws"), ls = pick("ls");
      const ne = { wsT: Math.max(a.nEnv.wsT, b.nEnv.wsT), wsC: Math.min(a.nEnv.wsC, b.nEnv.wsC), lsT: Math.max(a.nEnv.lsT, b.nEnv.lsT), lsC: Math.min(a.nEnv.lsC, b.nEnv.lsC), lsV: Math.max(a.nEnv.lsV, b.nEnv.lsV), lsTcombo: a.nEnv.lsT >= b.nEnv.lsT ? a.nEnv.lsTcombo : b.nEnv.lsTcombo + " (pinned)", lsCcombo: a.nEnv.lsC <= b.nEnv.lsC ? a.nEnv.lsCcombo : b.nEnv.lsCcombo + " (pinned)" };
      return { ...a, ws, ls, design: LS ? ls : ws, nEnv: ne, compDLLL: a.compDLLL || b.compDLLL, slOk: a.slOk && b.slOk, base: (LS ? ls : ws).comboName.includes("pinned") ? "pinned" : "fixed" };
    });
    const maxField = (f1, f2) => f1 && f2 ? { moment: f1.moment.map((v, i) => Math.max(v, f2.moment[i])), shear: f1.shear.map((v, i) => Math.max(v, f2.shear[i])) } : (f1 || f2);
    const worst = (k) => memberRows.reduce((b, r) => r[k].ratio > (b?.[k].ratio ?? -1) ? r : b, null);
    const T = { ...A.config, stackBase: "envelope" };
    const outE = {
      ...A, deckDefl: (A.deckDefl || []).map((d, k) => { const e = (B.deckDefl || [])[k]; return e && e.totalMm > d.totalMm ? e : d; }), config: T, ms: A.ms + B.ms, collarLoads: A.collarLoads.map((cl, k) => ({ ...cl, rows: [...cl.rows, ...(B.collarLoads[k]?.rows || []).map((r) => ({ ...r, name: r.name + " (pinned)" }))] })), modes: (B.modes[0]?.frequency ?? 1e9) < (A.modes[0]?.frequency ?? 1e9) ? B.modes : A.modes,
      wsReactions: wsReac, lsReactions: lsReac, wsEnvelope: envelope(wsReac), lsEnvelope: envelope(lsReac), designEnvelope: envelope(LS ? lsReac : wsReac),
      memberRows, worstWS: worst("ws"), worstLS: worst("ls"), slenderFails: memberRows.filter((r) => !r.slOk),
      fieldS: maxField(A.fieldS, B.fieldS), fieldG: maxField(A.fieldG, B.fieldG), fieldEQ: maxField(A.fieldEQ, B.fieldEQ),
      topDeflectionCm: Math.max(A.topDeflectionCm, B.topDeflectionCm), towerTopDeflectionCm: Math.max(A.towerTopDeflectionCm, B.towerTopDeflectionCm),
      bolts: legBoltCheck(input, T, LS ? lsReac : wsReac, LS),
      pDelta: A.pDelta && B.pDelta ? { ...A.pDelta, ampStackTop: Math.max(A.pDelta.ampStackTop, B.pDelta.ampStackTop), ampTowerTop: Math.max(A.pDelta.ampTowerTop, B.pDelta.ampTowerTop), ampLegReaction: Math.max(A.pDelta.ampLegReaction, B.pDelta.ampLegReaction) } : (A.pDelta || B.pDelta),
      envelope: { fixed: { topDeflectionCm: A.topDeflectionCm, f1: A.modes[0]?.frequency, stackBaseMoment: A.fieldS.moment[A.fieldS.moment.length - 1], worst: (LS ? A.worstLS?.ls : A.worstWS?.ws)?.ratio }, pinned: { topDeflectionCm: B.topDeflectionCm, f1: B.modes[0]?.frequency, stackBaseMoment: B.fieldS.moment[B.fieldS.moment.length - 1], worst: (LS ? B.worstLS?.ls : B.worstWS?.ws)?.ratio } }
    };
    // STAAD files of both frames: the fixed-base one by default, the pinned-base one on request
    Object.defineProperty(outE, "staadFile", { enumerable: false, value: (base) => (base === "pinned" ? B : A).staadFile() });
    return outE;
  }

  /** STAAD.Pro input of a solved structurally supported design: { text, caseNumbers, ws, ls, joints, members } or null. */
  function staadFile(result, base) { return result && result.tower && typeof result.tower.staadFile === "function" ? result.tower.staadFile(base) : null; }
  // ======== Step 3: leg base plates, raft under the tower and stack, bolted joints, tie collars ========
  var MPA = 10.19716;   // kg/cm2 per MPa
  /** IS 800:2007 cl 7.4: square slab base under each leg, factored (limit state) leg reactions. */
  function towerLegPlates(input, T, tw) {
    const P = T.legPlate, legSec = towerSection((T.legSections[0] || {}).section || "100M");
    const fck = input.footing?.fck || 25, fyp = P.fyMpa * MPA, Dp = legSec.D / 10, tw0 = legSec.t / 10;   // cm
    const B = P.B / 10, a = Math.max(0, (B - Dp) / 2), gm0 = 1.1;
    const nb = T.legBolts.count, pcd = T.legBolts.pcd * 100, e = Math.max(0.5, pcd / 2 - Dp / 2);   // cm, bolt to pipe face
    let worst = null;
    for (const r of tw.lsReactions) r.legs.forEach((x, L) => {
      const Pu = Math.max(0, x[1]), Tu = Math.max(0, -x[1]), Mu = Math.hypot(x[3], x[5]) * 100, Vu = Math.hypot(x[0], x[2]);
      const w = Pu / (B * B) + (Mu > 0 ? 6 * Mu / (B * B * B) : 0);             // kg/cm2, bearing incl. any base moment
      const bearAll = 0.6 * fck * MPA;                                             // cl 7.4.1: 0.6 fck
      const tsComp = Math.sqrt(2.5 * w * (a * a - 0.3 * a * a) * gm0 / fyp);         // cl 7.4.3.1, a = b (square plate, round leg)
      const Tb = Tu / nb + (pcd > 0 ? 4 * Mu / (nb * pcd) : 0);                     // kg per bolt
      const beff = Math.min(2 * e, Math.PI * pcd / nb);
      const tsUpl = Tb > 0 ? Math.sqrt(4 * Tb * e * gm0 / (beff * fyp)) : 0;       // plastic plate strip (cl 8.2.1.2 Zp = b t^2 / 4)
      const tReq = Math.max(tsComp, tsUpl, tw0) * 10;                               // mm, not less than the leg wall (cl 7.4.3.1)
      // pipe-to-plate fillet weld all round (cl 10.5.7.1.1, shop weld gamma_mw 1.25)
      const sq = legSec.type === "shs", sw = P.weld / 10, Lw = sq ? 4 * Dp : Math.PI * Dp, thr = 0.7 * sw, fwd = P.fuMpa * MPA / Math.sqrt(3) / 1.25;
      const Zw = sq ? 4 / 3 * Dp * Dp * thr : Math.PI * Dp * Dp / 4 * thr;      // weld all round a square or a round leg
      const fw = Math.hypot((Math.max(Pu, Tu) / (Lw * thr)) + Mu / Zw, Vu / (Lw * thr));
      const ratio = Math.max(w / bearAll, tReq / P.t, fw / fwd);
      if (!worst || ratio > worst.ratio) worst = { ratio, combo: r.name, leg: L, Pu, Tu, Mu: Mu / 100, Vu, w, bearAll, tsComp: tsComp * 10, tsUpl: tsUpl * 10, tReq, Tb, e: e * 10, beff: beff * 10, fw, fwd, a: a * 10 };
    });
    return { B: P.B, t: P.t, fyMpa: P.fyMpa, weld: P.weld, legOD: legSec.D, worst, status: worst ? (worst.ratio > 1 ? "CHECK" : worst.ratio > 0.9 ? "REVIEW" : "PASS") : "PASS", basis: "IS 800:2007 cl 7.4.1, 7.4.3.1 (compression), plate strip in bending under the bolt pull (cl 8.2.1.2), fillet weld cl 10.5.7.1.1; factored leg reactions" };
  }
  /** Bolted end connections (IS 800:2007 cl 10.3), bolts in single shear on a gusset; gusset by Whitmore width (cl 6.2, 6.3, 7.1.2). */
  function towerJoints(T, tw) {
    const J = T.joints, gm0 = 1.1, gm1 = 1.25, gmb = 1.25;
    const fyg = J.gussetFyMpa * MPA, fug = J.gussetFuMpa * MPA;
    const grpOf = (g) => g === "bracing" ? "bracing" : g === "horizontal" || g === "topPerimeter" ? "horizontal" : g === "strut" ? "strut" : g === "leg" ? null : "grid";
    const rows = [];
    for (const key of ["bracing", "horizontal", "grid", "strut"]) {
      const c = J[key]; const ms = tw.memberRows.filter((m) => grpOf(m.group) === key); if (!ms.length) continue;
      const crit = ms.reduce((b, m) => Math.max(m.nEnv.lsT, -m.nEnv.lsC) > Math.max(b.nEnv.lsT, -b.nEnv.lsC) ? m : b, ms[0]);
      const Nt = crit.nEnv.lsT, Nc = -crit.nEnv.lsC, Nmax = Math.max(Nt, Nc);
      const d = c.d / 10, d0 = d + (c.d <= 14 ? 0.1 : c.d <= 24 ? 0.2 : 0.3), Asb = Math.PI * d * d / 4, Anb = 0.78 * Asb, t = c.t / 10;
      const fub = (BOLT_FUB_MPA[c.grade] ?? 400) * MPA;
      const dbl = crit && towerSection(crit.section).type === "dangle";               // double angles either side of the gusset: two shear planes
      const Vdsb = (dbl ? 2 : 1) * fub / Math.sqrt(3) * Anb / gmb;                 // cl 10.3.3, threads in the shear plane
      const kb = Math.min(1.5 * d0 / (3 * d0), 2.5 * d0 / (3 * d0) - 0.25, fub / fug, 1);   // e = 1.5 d0, p = 2.5 d0 (minimum pitch / edge, cl 10.2)
      const tb = dbl ? Math.min(t, 2 * towerSection(crit.section).t / 10) : t;
      const Vdpb = 2.5 * kb * d * tb * fug / gmb;                                  // cl 10.3.4 (bearing on the thinner of gusset and the two angle legs)
      const perBolt = Math.min(Vdsb, Vdpb), bolts = Nmax / c.n;
      const lg = (c.n - 1) * 2.5 * d0, bw = Math.max(3 * d0, 2 * lg * Math.tan(Math.PI / 6) + 2 * d0);   // Whitmore width (cm)
      const Tdg = Math.min(bw * t * fyg / gm0, 0.9 * (bw - d0) * t * fug / gm1);   // cl 6.2, 6.3.1
      const lam = Math.sqrt(fyg / (Math.PI ** 2 * 2.0394e6 / ((0.65 * J.gussetFreeLength / 10) / (t / Math.sqrt(12))) ** 2));
      const phi = 0.5 * (1 + 0.49 * (lam - 0.2) + lam * lam), chi = Math.min(1, 1 / (phi + Math.sqrt(Math.max(phi * phi - lam * lam, 0))));
      const Pdg = bw * t * chi * fyg / gm0;                                        // cl 7.1.2, curve c (plates), K = 0.65 on the free length
      const ratio = Math.max(bolts / perBolt, Nt / Tdg, Nc / Pdg);
      rows.push({ key, n: c.n, d: c.d, grade: c.grade, t: c.t, member: crit.id, group: crit.group, section: crit.section, Nt, Nc, perBolt, Vdsb, Vdpb, kb, bolts, bw: bw * 10, Tdg, Pdg, ratio, combo: Nt >= Nc ? crit.nEnv.lsTcombo : crit.nEnv.lsCcombo });
    }
    // leg splices: flange splices in tension (uplift) with shear, cl 10.3.6
    const ls = J.legSplice; const legs = tw.memberRows.filter((m) => m.group === "leg");
    if (legs.length) {
      const Tmax = Math.max(...legs.map((m) => m.nEnv.lsT)), Vmax = Math.max(...legs.map((m) => m.nEnv.lsV));
      const d = ls.d / 10, Asb = Math.PI * d * d / 4, An = 0.78 * Asb, fub = (BOLT_FUB_MPA[ls.grade] ?? 400) * MPA, fyb = (BOLT_FYB_MPA[ls.grade] ?? 240) * MPA;
      const Tdb = Math.min(0.9 * fub * An, fyb * Asb * 1.25 / 1.1) / 1.25, Vdsb = fub / Math.sqrt(3) * An / 1.25;
      const r2 = (Vmax / ls.n / Vdsb) ** 2 + (Tmax / ls.n / Tdb) ** 2;
      rows.push({ key: "legSplice", n: ls.n, d: ls.d, grade: ls.grade, t: null, member: null, group: "leg", section: null, Nt: Tmax, Nc: 0, V: Vmax, Tdb, Vdsb, ratio: r2, clause: "10.3.6" });
    }
    const worst = rows.reduce((b, r) => (!b || r.ratio > b.ratio ? r : b), null);
    return { rows, worst, status: worst ? (worst.ratio > 1 ? "CHECK" : worst.ratio > 0.9 ? "REVIEW" : "PASS") : "PASS", basis: "IS 800:2007 cl 10.3.3 (bolt shear), 10.3.4 (bearing, e = 1.5 d0, p = 2.5 d0), 10.3.6 (shear + tension); gusset by Whitmore width, cl 6.2 / 6.3.1 (tension), cl 7.1.2 curve c with K = 0.65 on the free length (compression); factored member forces" };
  }
  /** Connection detailing (step 4): geometry of every bolted end connection of the tower, checked to IS 800:2007.
   *  Bolt holes Table 19 (cl 10.2.1); pitch cl 10.2.2 / 10.2.3.2; edge and end distances cl 10.2.4.2 / 10.2.4.3; angle gauge from the toe
   *  edge distance and the nut clearance at the heel; block shear of the member end cl 6.4.1; tube members by a knife plate slotted into the
   *  tube (fillet welds cl 10.5.2.3 Table 21, 10.5.4.1, 10.5.7.1.1) with the net section of the slotted tube (cl 6.3.1); gusset to leg weld. */
  var NUT_AF = { 12: 18, 16: 24, 20: 30, 22: 32, 24: 36, 27: 41, 30: 46, 36: 55 };   // IS 1364-1 hexagon nut width across flats (mm)
  var CHANNEL_TW = Object.fromEntries(Object.entries(TOWER_CHANNELS).map(([k, c]) => [k, c.tw]));   // web thickness (mm)
  function twHoleDia(d) { return d + (d <= 14 ? 1 : d <= 24 ? 2 : 3); }   // IS 800:2007 Table 19, standard clearance
  function twMinFillet(tThick, tThin) { const s = tThick <= 10 ? 3 : tThick <= 20 ? 5 : tThick <= 32 ? 6 : 8; return Math.min(s, tThin); }   // Table 21 and its Note 1
  function towerConnectionDetails(input, T, tw) {
    const J = T.joints, gm0 = 1.1, gm1 = 1.25, gmw = 1.25;   // Table 5: shop welds 1.25
    const fug = J.gussetFuMpa, fyg = J.gussetFyMpa, fwd = Math.min(fug, 410) / (Math.sqrt(3) * gmw);   // cl 10.5.7.1.1, weld metal fu 410 MPa (E41 electrodes)
    const fyRolled = (T.fyRolled || 2549) / KGCM2_PER_MPA, fyTube = T.fy / KGCM2_PER_MPA, fuRolled = 410, fuTube = 330;
    const ceil5 = (x) => Math.ceil(x / 5 - 1e-9) * 5, floor5 = (x) => Math.floor(x / 5 + 1e-9) * 5;
    const grpOf = (g) => g === "bracing" ? "bracing" : g === "horizontal" || g === "topPerimeter" ? "horizontal" : g === "strut" ? "strut" : g === "leg" ? null : "grid";
    const yOf = new Map(tw.model.members.map((m) => { const ni = tw.model.nodes.find((q) => q.id === m.i), nj = tw.model.nodes.find((q) => q.id === m.j); return [m.id, Math.min(ni.y, nj.y)]; }));
    const legAt = (y) => { const ls = T.legSections.find((s) => y < s.toEl - 1e-9) || T.legSections[T.legSections.length - 1]; return towerSection(ls.section); };
    const rows = [];
    const pairs = new Map();
    for (const m of tw.memberRows) {
      const key = grpOf(m.group); if (!key || !J[key]) continue;
      const k2 = key + "|" + m.section, N = Math.max(m.nEnv.lsT, -m.nEnv.lsC);
      const cur = pairs.get(k2); if (!cur || N > cur.N) pairs.set(k2, { key, m, N });
    }
    for (const { key, m } of pairs.values()) {
      const c = J[key], sec = towerSection(m.section), d = c.d, d0 = twHoleDia(d), n = c.n, tg = c.t;
      const Nt = m.nEnv.lsT * 9.80665, Nc = -m.nEnv.lsC * 9.80665, Nmax = Math.max(Nt, Nc);   // N, factored
      const checks = [];
      const chk = (what, value, limit, ok, clause, unit = "mm") => checks.push({ what, value, limit, ok, clause, unit });
      const rolled = ["angle", "dangle", "channel"].includes(sec.type);
      const tMem = sec.type === "channel" ? (CHANNEL_TW[m.section] || 5) : sec.t;
      const tThin = rolled ? Math.min(tMem * (sec.type === "dangle" ? 2 : 1), tg) : tg;   // plies in contact at the bolts
      // pitch, end and edge distances
      const pMin = 2.5 * d, p = ceil5(Math.max(pMin, 3 * d)), pMax = Math.min(12 * tThin, 200);
      const eMinSheared = 1.7 * d0, e = ceil5(eMinSheared);
      if (n > 1) { chk("Pitch", p, pMin, p >= pMin - 1e-9, "cl 10.2.2 (>= 2.5 d)"); chk("Pitch, compression member", p, pMax, p <= pMax + 1e-9, "cl 10.2.3.2 (<= 12 t, 200 mm)"); }
      chk("End distance (sheared or hand-cut end)", e, eMinSheared, true, "cl 10.2.4.2 (>= 1.7 d0)");
      let g = null, gMin = null, gMax = null, edgeToe = null, bs = null;
      if (sec.type === "angle" || sec.type === "dangle") {
        const b = sec.b, t = sec.t;
        gMin = t + (NUT_AF[d] || 1.5 * d) / 2;          // nut clears the other leg (assumption: no washer under the nut on that side)
        gMax = b - 1.5 * d0;                           // rolled toe: cl 10.2.4.2, 1.5 d0
        g = gMax >= gMin ? Math.max(gMin, Math.min(floor5(gMax), Math.round(0.55 * b))) : gMin;
        edgeToe = b - g;
        chk("Edge distance, rolled toe of the angle", edgeToe, 1.5 * d0, edgeToe >= 1.5 * d0 - 1e-9, "cl 10.2.4.2 (>= 1.5 d0)");
        chk("Gauge: nut clear of the other leg", g, gMin, g >= gMin - 1e-9, "cl 10.1.3 (erection clearance; assumption t + s/2)");
        chk("Edge distance, maximum", edgeToe, 12 * t * Math.sqrt(250 / fyRolled), edgeToe <= 12 * t * Math.sqrt(250 / fyRolled), "cl 10.2.4.3 (<= 12 t e)");
        // block shear of the angle end (cl 6.4.1), single line of n bolts; double angles: both angles
        const plies = sec.type === "dangle" ? 2 : 1, Lv = (n - 1) * p + e;
        const Avg = plies * t * Lv, Avn = plies * t * (Lv - (n - 0.5) * d0), Atg = plies * t * edgeToe, Atn = plies * t * (edgeToe - 0.5 * d0);
        const Tdb1 = Avg * fyRolled / (Math.sqrt(3) * gm0) + 0.9 * Atn * fuRolled / gm1, Tdb2 = 0.9 * Avn * fuRolled / (Math.sqrt(3) * gm1) + Atg * fyRolled / gm0;
        bs = { Tdb: Math.min(Tdb1, Tdb2), N: Nt, ratio: Nt / Math.min(Tdb1, Tdb2) };
        chk("Block shear of the angle end", Math.round(bs.Tdb / 1e3 * 10) / 10, Math.round(Nt / 1e3 * 10) / 10, bs.ratio <= 1, "cl 6.4.1", "kN");
      }
      // tube members: knife plate (thickness of the gusset) slotted into the tube and fillet welded, 4 welds
      let knife = null;
      if (sec.type === "pipe" || sec.type === "shs") {
        const tt = sec.t, s = twMinFillet(Math.max(tt, tg), Math.min(tt, tg)), s2 = Math.max(s, Math.min(tt, 6));   // Table 21; practical up to the tube wall (<= 6)
        const Lw = Math.max(Nmax / (4 * 0.7 * s2 * fwd), 4 * s2) + 2 * s2;   // cl 10.5.4.1: effective + 2 s, >= 4 s
        const slot = ceil5(Math.max(Lw, sec.D)), An = (sec.A * 100) - 2 * tt * (tg + 2), U = Math.min(0.9, 1 - (sec.D / Math.PI) / slot);   // slot through both walls; shear lag of the slotted end (assumption: 1 - x/L, at most 0.9)
        const Tdn = 0.9 * An * fuTube * Math.max(U, 0.5) / gm1;
        knife = { t: tg, weld: s2, slot, Lw, An, U, Tdn, ratio: Nt / Tdn };
        chk("Knife plate weld (4 fillets " + s2 + " mm), slot length", slot, Lw, true, "cl 10.5.7.1.1, 10.5.4.1; slot at least one tube diameter (assumption, for shear lag)");
        chk("Slotted tube end, net section", Math.round(Tdn / 1e3 * 10) / 10, Math.round(Nt / 1e3 * 10) / 10, knife.ratio <= 1, "cl 6.3.1 with shear lag (assumption U = 1 - x/L)", "kN");
        chk("Knife plate edge distance across", ceil5(1.5 * d0) * 2, ceil5(1.5 * d0) * 2, true, "cl 10.2.4.2");
      }
      // gusset plate on the leg and its weld (bracing and horizontals only; grids and struts frame into beams and the collar)
      let gusset = null;
      if (key === "bracing" || key === "horizontal") {
        const leg = legAt(yOf.get(m.id) ?? 0);
        const Lb = (n - 1) * p + 2 * e, bw = Math.max(3 * d0, 2 * (n - 1) * p * Math.tan(Math.PI / 6) + 2 * d0);
        const Lg = ceil5(J.gussetFreeLength + Lb), Wg = ceil5(Math.max(bw + 2 * 1.7 * d0, 2 * 1.7 * d0 + (rolled ? 0 : sec.D)));
        if (leg.type === "pipe" || leg.type === "shs") {
          const s = Math.max(twMinFillet(Math.max(leg.t, tg), Math.min(leg.t, tg)), Math.min(6, leg.t));
          const Lw = Math.max(Nmax / (2 * 0.7 * s * fwd), 4 * s) + 2 * s;   // two fillets, one each side of the gusset
          gusset = { t: tg, L: Lg, W: Wg, legSection: leg.key, weld: s, weldLength: ceil5(Lw), Lw };
          chk("Gusset to leg weld length (2 fillets " + s + " mm)", ceil5(Lw), Lw, ceil5(Lw) <= Lg + 1e-9 || ceil5(Lw) <= Wg + 1e-9, "cl 10.5.7.1.1; weld fits the gusset");
        } else gusset = { t: tg, L: Lg, W: Wg, legSection: leg.key };
      }
      const ok = checks.every((x) => x.ok);
      rows.push({ key, section: m.section, member: m.id, type: sec.type, n, d, d0, grade: c.grade, p, e, g, edgeToe, gMin, gMax, Nt: Nt / 1e3, Nc: Nc / 1e3, blockShear: bs, knife, gusset, checks, status: ok ? "PASS" : "CHECK" });
    }
    rows.sort((a, b) => ["bracing", "horizontal", "grid", "strut"].indexOf(a.key) - ["bracing", "horizontal", "grid", "strut"].indexOf(b.key));
    const status = rows.some((r) => r.status === "CHECK") ? "CHECK" : "PASS";
    return { rows, status, fwd, basis: "IS 800:2007 Table 19 (holes), cl 10.2.2 / 10.2.3.2 (pitch), 10.2.4.2 / 10.2.4.3 (edge and end distances), 6.4.1 (block shear), 6.3.1 (net section), 10.5.2.3 Table 21, 10.5.4.1, 10.5.7.1.1 (fillet welds, shop gamma_mw 1.25)" };
  }
  /** Tie guides (step 5): the struts hold the stack sideways but must let it grow upwards when hot. Detail assumed: two vertical guide
   *  plates welded to the shell above the collar, one each side of the strut-end lug; a pin through the lug runs in a vertical slot in the
   *  guide plates. Thermal growth from IS 800:2007 cl 2.2.4.1(e) (alpha = 12 x 10^-6 /degC), stack held vertically at its base. Pin in double
   *  shear cl 10.3.3, bearing cl 10.3.4 (edge distance cl 10.2.4.2), guide-plate welds cl 10.5.7.1.1 / Table 21. */
  function towerTieGuides(input, T, tw, segments) {
    const G0 = T.guide || {}, J = T.joints, c = J.strut;
    const Te = G0.erectionTemp ?? 30, tol = G0.tolerance ?? 10, tp = G0.plateT ?? 12, mu = G0.friction ?? 0.3;
    const Ts = input.materials.shellDesignTemp ?? 250, dT = Math.max(0, Ts - Te), alpha = 12e-6;
    const gmb = 1.25, fu = J.gussetFuMpa, fy = J.gussetFyMpa, fwd = Math.min(fu, 410) / (Math.sqrt(3) * 1.25);
    const d = c.d, d0 = twHoleDia(d), fub = BOLT_FUB_MPA[c.grade] ?? 400, Anb = 0.78 * Math.PI * d * d / 4;
    const e = Math.ceil(1.7 * d0 / 5 - 1e-9) * 5;   // edge distance from the slot to the plate edge, cl 10.2.4.2 (sheared or hand-cut)
    const rows = [];
    for (const cl of tw.collarLoads || []) {
      const seg = segments.find((sg) => cl.level <= sg.elTop + 1e-9 && cl.level >= sg.elBottom - 1e-9) || segments[segments.length - 1];
      let Pt = 0, Pc = 0, combo = "";
      for (const r of cl.rows) for (const N of r.N) { if (N > Pt) { Pt = N; if (N >= Pc) combo = r.name; } if (-N > Pc) { Pc = -N; if (-N >= Pt) combo = r.name; } }
      const P = Math.max(Pt, Pc) * 9.80665;   // N, factored, largest strut force at this tie
      const dv = alpha * dT * cl.level * 1e3, dr = alpha * dT * seg.avgOd / 2;   // mm
      const slot = Math.ceil((d0 + dv + 2 * tol) / 5 - 1e-9) * 5, W = d0 + 2 * e, Hp = slot + 2 * e;
      const Vdsb = 2 * fub / Math.sqrt(3) * Anb / gmb;                                  // pin in double shear (threads in the shear planes)
      const kb = Math.min(e / (3 * d0), fub / fu, 1);
      const Vdpb = 2 * 2.5 * kb * d * tp * fu / gmb, Vdpl = 2.5 * kb * d * c.t * fu / gmb;   // two guide plates; the strut lug (gusset thickness)
      const ts = seg.corrodedThickness, s = Math.max(twMinFillet(Math.max(tp, ts), Math.min(tp, ts)), 3);
      const Lw = Hp - 2 * s, Vw = 2 * 0.7 * s * Lw * fwd;                                  // each plate: two fillets to the shell along its height, P / 2 per plate
      const play = d0 - d;                                                               // radial play of the pin in its hole
      const ratio = Math.max(P / Vdsb, P / Vdpb, P / Vdpl, (P / 2) / Vw);
      const checks = [
        { what: "Pin in double shear", value: Vdsb / 1e3, limit: P / 1e3, ok: P <= Vdsb, clause: "cl 10.3.3" },
        { what: "Bearing on the two guide plates", value: Vdpb / 1e3, limit: P / 1e3, ok: P <= Vdpb, clause: "cl 10.3.4" },
        { what: "Bearing on the strut lug", value: Vdpl / 1e3, limit: P / 1e3, ok: P <= Vdpl, clause: "cl 10.3.4" },
        { what: "Guide plate welds (per plate)", value: Vw / 1e3, limit: P / 2e3, ok: P / 2 <= Vw, clause: "cl 10.5.7.1.1, Table 21" },
        { what: "Radial play for the shell's radial growth", value: play, limit: dr, ok: play >= dr, clause: "IS 800 cl 2.2.4.1(e); hole clearance Table 19" }
      ];
      rows.push({ level: cl.level, dT, dv, dr, slot, W, Hp, tp, s, d, d0, grade: c.grade, tLug: c.t, P: P / 1e3, Pt: Pt * 9.80665 / 1e3, Pc: Pc * 9.80665 / 1e3, combo, friction: mu * P / 1e3, Vdsb, Vdpb, Vdpl, Vw, ratio, checks, status: checks.every((x) => x.ok) ? (ratio > 0.9 ? "REVIEW" : "PASS") : "CHECK" });
    }
    const w = rows.reduce((b, r) => (!b || r.ratio > b.ratio ? r : b), null);
    return { rows, worst: w, status: rows.some((r) => r.status === "CHECK") ? "CHECK" : rows.some((r) => r.status === "REVIEW") ? "REVIEW" : "PASS", erectionTemp: Te, shellTemp: Ts, tolerance: tol, friction: mu,
      basis: `Thermal growth of the stack from its base, alpha = 12 x 10^-6 /degC (IS 800:2007 cl 2.2.4.1(e)), shell ${Ts} degC against ${Te} degC at erection (assumption). Guide: two ${tp} mm plates welded to the shell above the collar, either side of the strut-end lug, with a vertical slot = hole + growth + 2 x ${tol} mm tolerance (assumption). Pin = the strut bolt (${c.n} x M${d} ${c.grade} joint; one pin per strut at the guide). Factored strut forces. Sliding friction ${mu} (steel on steel, assumption) gives a vertical drag on the strut, shown for information.` };
  }
  /** Layout review of the tower (step 6): looks at the arrangement the user typed, not at member strength. Each row says whether it rests
   *  on a code clause or on common practice; practice rows never fail the design, they only advise. */
  /** Serviceability and code minimums of the supporting tower:
   *  sway of the tower top; deck deflection under imposed load (IS 800:2007 Table 6); lateral restraint of the deck beams
   *  (IS 800 cl 8.2.1); minimum thickness of the steelwork (IS 6533-2 cl 7.3.3); imposed load on platforms (IS 6533-2 cl 6.2);
   *  handrail post under the horizontal load of IS 875 (Part 2):1987 cl 5.1, Table 3. */
  function towerService(input, T, tw) {
    const rows = [], LS = tw.method === "LS", g = tw.geometry;
    const add = (what, value, limit, ok, clause, note, kind = "check") => rows.push({ what, value, limit, ok, clause, note, kind, status: ok ? "PASS" : "CHECK" });
    // 1. sway
    const swayAllow = g.top * 100 / T.swayLimit;
    add("Tower top sway under wind", `${round2(tw.towerTopDeflectionCm, 2)} cm`, `${round2(swayAllow, 2)} cm (height / ${T.swayLimit})`, tw.towerTopDeflectionCm <= swayAllow + 1e-9, "IS 6533 (Part 2):1989 cl 7.4, applied to the tower", "The code limits the chimney top to h/200 and gives no separate value for its supporting tower; the same ratio is used here. Change it under Tower > Design if your practice differs.");
    // 2. deck deflection
    for (const d of tw.deckDefl || []) { const allow = d.span * 1e3 / T.deckDeflectionLimit;
      add(`Deck at ${round2(d.y, 2)} m, deflection under imposed load`, `${round2(d.totalMm, 1)} mm (joints ${round2(d.dropMm, 1)} + beam sag ${round2(d.sagMm, 1)})`, `${round2(allow, 1)} mm (span ${round2(d.span, 2)} m / ${T.deckDeflectionLimit})`, d.totalMm <= allow + 1e-9, "IS 800:2007 Table 6 (floor, live load)", "Relative to the leg joints at that level; span taken as the tower width."); }
    // 3. lateral restraint of the deck beams
    const deckGroups = ["topGrid", "deckGrid", "topPerimeter"], used = new Map();
    for (const m of tw.model.members) if (deckGroups.includes(m.group)) used.set(m.section, towerSection(m.section));
    const open = [...used.values()].filter((sec) => sec.type !== "pipe" && sec.type !== "shs").map((sec) => sec.key);
    if (T.deckRestrained) add("Deck beams: lateral restraint", "grating fixed to every deck beam", "required", true, "IS 800:2007 cl 8.2.1", "The bending check takes the compression flange as held by the grating. The grating must be clipped or welded to every beam; show this on the drawing.", "assumption");
    else add("Deck beams: lateral restraint", open.length ? `none; open sections ${open.join(", ")}` : "none; closed sections only", "restraint, or closed sections", open.length === 0, "IS 800:2007 cl 8.2.1, 8.2.2", open.length ? "Without restraint an angle or channel beam can buckle sideways before its bending strength is reached, and IS 800 gives no simple rule for these shapes as unrestrained beams. Fix the grating to the beams or use hollow sections." : "Hollow sections have a high torsional stiffness and are not governed by lateral buckling at these spans.");
    // 4. minimum thickness, IS 6533-2 cl 7.3.3
    const secs = new Map(); for (const m of tw.model.members) { if (m.group === "stack") continue; const e = secs.get(m.section) || { groups: new Set() }; e.groups.add(m.group); secs.set(m.section, e); }
    const thinBad = [];
    for (const [key, e] of secs) { const sec = towerSection(key), hollow = sec.type === "pipe" || sec.type === "shs";
      const tmm = sec.type === "channel" ? sec.tf : sec.t;   // mm
      const need = hollow ? (T.exposed ? 4 : 3) : (T.exposed ? 8 : 6); if (!(tmm > 0)) continue;
      if (tmm < need - 1e-9) thinBad.push(`${key} (${round2(tmm, 1)} mm, ${[...e.groups].join(" / ")})`); }
    add("Minimum thickness of tower steel", thinBad.length ? thinBad.join("; ") : "all sections comply", T.exposed ? "hot rolled 8 mm, sealed hollow 4 mm (exposed to weather)" : "hot rolled 6 mm, sealed hollow 3 mm (not exposed)", thinBad.length === 0, "IS 6533 (Part 2):1989 cl 7.3.3", "Flange thickness for channels (the clause excludes webs of rolled sections). Hollow sections must be sealed at the ends for the lower value to apply.");
    // 5. imposed load on platforms
    add("Imposed load on platforms", `${round2(T.gratingLive, 0)} kg/m\u00B2`, "300 kg/m\u00B2", T.gratingLive >= 300 - 1e-9, "IS 6533 (Part 2):1989 cl 6.2", "The code sets 300 kg/m\u00B2. A lower value needs the purchaser's written agreement.");
    // 6. handrail post
    const R = T.railing, ps = towerSection(R.post), fyP = twFyFor(ps, T), wKg = R.load * 101.9716;            // kg/m
    const Mp = wKg * R.postSpacing * R.height * 100 * (LS ? 1.5 : 1);                                         // kg cm
    const cap = LS ? ps.Ze * fyP / 1.1 : 0.66 * fyP * ps.Ze, ratio = Mp / cap;
    add("Handrail post", `${R.post}, ${round2(R.height, 2)} m high at ${round2(R.postSpacing, 2)} m: moment ${round2(Mp / 100, 1)} kg\u00B7m, ratio ${round2(ratio, 2)}`, `${round2(R.load, 2)} kN/m at handrail level`, ratio <= 1 + 1e-9, "IS 875 (Part 2):1987 cl 5.1, Table 3; " + (LS ? "IS 800:2007 cl 8.2.1.2" : "IS 800:2007 cl 11.4.1"), "Post as a cantilever from the deck beam. The post-to-beam connection and the twist it puts into the edge beam are not checked. Post size, height and spacing are inputs: confirm them on the drawing.");
    const bad = rows.filter((r) => !r.ok);
    return { rows, flagged: bad, status: bad.length ? "CHECK" : "PASS" };
  }
  function towerLayoutChecks(input, T, tw, segments) {
    const g = tw.geometry, W = g.W, H = input.geometry.totalHeight, rows = [];
    const add = (what, value, guide, level, basis, note) => rows.push({ what, value, guide, level, basis, note });   // level: ok | advice | warning | error
    const lv = [0, ...g.levels], panels = lv.slice(1).map((y, k) => ({ y0: lv[k], y1: y, h: y - lv[k] }));
    // 1. bracing angle to the horizontal, panel by panel
    // brace run across the face: the full mean width of the panel for X and single diagonals, half of it for V and inverted V
    const wOf = (y) => { const ws = g.widths || []; if (!ws.length) return W; let k = 0; while (k < ws.length - 2 && ws[k + 1].y < y) k++; const p0 = ws[k], p1 = ws[Math.min(k + 1, ws.length - 1)]; return p1.y > p0.y ? p0.w + (p1.w - p0.w) * Math.min(1, Math.max(0, (y - p0.y) / (p1.y - p0.y))) : p0.w; };
    const patOf = (k) => (g.panelPattern || [])[k] || T.bracing;
    const ang = panels.map((p, k) => { const wm = wOf((p.y0 + p.y1) / 2), run = patOf(k) === "X" || patOf(k) === "diagonal" ? wm : wm / 2; return Math.atan2(p.h, run) * 180 / Math.PI; });
    const aMin = Math.min(...ang), aMax = Math.max(...ang), flat = panels.filter((_, k) => ang[k] < 30), steep = panels.filter((_, k) => ang[k] > 60);
    add("Bracing angle to the horizontal", `${aMin.toFixed(0)}° to ${aMax.toFixed(0)}°`, "30° to 60°", flat.length || steep.length ? "advice" : "ok", "Practice (no IS clause)",
      flat.length ? `Flat in ${flat.length === panels.length ? "every panel" : "the panel" + (flat.length > 1 ? "s" : "") + " from " + flat.map((p) => p.y0).join(", ") + " m"}: the brace is long for the height it braces; use a taller panel or X bracing.` : steep.length ? `Steep in ${steep.length === panels.length ? "every panel" : "the panel" + (steep.length > 1 ? "s" : "") + " from " + steep.map((p) => p.y0).join(", ") + " m"}: the brace carries a large axial force for the shear it resists and the leg's unbraced length is long; add a level or use X bracing there.` : "");
    // 2. panel regularity
    const hMin = Math.min(...panels.map((p) => p.h)), hMax = Math.max(...panels.map((p) => p.h));
    add("Panel heights", `${round2(hMin, 2)} to ${round2(hMax, 2)} m`, "largest not over twice the smallest", hMax > 2 * hMin + 1e-9 ? "advice" : "ok", "Practice (no IS clause)", hMax > 2 * hMin + 1e-9 ? "Uneven panels give uneven brace angles and leg lengths; check that the short panel is intended." : "");
    // 3. tower proportions (information: deflection and frequency checks govern)
    if (g.tapered) add("Taper", `${round2(W, 2)} m at the base to ${round2(g.Wtop, 2)} m at EL ${round2(g.taperTopEl, 2)} m`, "leg slope up to about 1 in 8", (W - g.Wtop) / 2 / g.taperTopEl > 1 / 8 + 1e-9 ? "advice" : "ok", "Practice (no IS clause)", (W - g.Wtop) / 2 / g.taperTopEl > 1 / 8 + 1e-9 ? `Each leg leans 1 in ${round2(g.taperTopEl / ((W - g.Wtop) / 2), 1)}: a strong taper puts more of the wind shear into the legs as bending at the kinks and makes the bracing lengths vary a lot.` : `Each leg leans 1 in ${round2(g.taperTopEl / ((W - g.Wtop) / 2), 1)}.`);
    add("Tower height / width", round2(g.top / W, 1), "no limit in IS", "ok", "Information", `Slender towers are governed by the deflection (${round2(tw.towerTopDeflectionCm ?? 0, 1)} cm at the tower top) and frequency (${round2(tw.modes?.[0]?.frequency ?? 0, 2)} Hz) checks.`);
    // 4. stack against the tie frame, collar and tower
    const topSeg = segments[0], odMax = Math.max(...g.ties.map((t) => (segments.find((s) => t <= s.elTop + 1e-9 && t >= s.elBottom - 1e-9) || topSeg).avgOd)) / 1e3;
    const ins = (input.allowances?.insulationThickness ?? 0) / 1e3, a = g.tieHalfSize;
    const dT = Math.max(0, (input.materials.shellDesignTemp ?? 250) - (T.guide?.erectionTemp ?? 30)), grow = 12e-6 * dT * odMax / 2;
    const gap = a - odMax / 2 - ins - grow;
    if (g.ties.length) {
      add("Clear gap, stack (hot, with insulation) to tie frame", `${round2(gap * 1e3, 0)} mm`, "> 0", gap <= 0 ? "error" : "ok", "Geometry", gap <= 0 ? "The tie frame is inside the stack surface. Increase the tie frame half-size." : "");
      const cb = (T.collar?.b ?? 150) / 1e3;
      add("Collar ring width against that gap", `${round2(cb * 1e3, 0)} mm ring in a ${round2((a - odMax / 2) * 1e3, 0)} mm gap`, "ring narrower than the gap, or set clear of the frame", cb > a - odMax / 2 + 1e-9 ? "advice" : "ok", "Practice (no IS clause)", cb > a - odMax / 2 + 1e-9 ? "In plan the collar ring reaches past the tie frame beams. Detail it just above or below the frame so the stack can slide, or narrow the ring, or increase the tie frame half-size." : "");
      const wTie = Math.min(...g.ties.map((t) => wOf(t)));   // narrowest tower width at a tie level
      const aLim = g.tri ? wTie / 4.732 : wTie / 2;   // triangle: the frame must fit between the front face and the two inclined faces
      add("Tie frame inside the tower", `half-size ${round2(a, 3)} m in a ${round2(wTie, 2)} m tower${g.tapered ? " (at the narrowest tie)" : ""}`, `< ${round2(aLim, 3)} m`, a >= aLim - 1e-9 ? "error" : "ok", "Geometry", a >= wTie / 2 - 1e-9 ? "The tie frame is as wide as the tower. Reduce the half-size or widen the tower." : "");
      // 5. stack spans between ties and the cantilever above the top tie
      const sp = [g.ties[0], ...g.ties.slice(1).map((t, k) => t - g.ties[k])], spans = g.ties.slice(1).map((t, k) => t - g.ties[k]);
      const avg = spans.length ? spans.reduce((s, x) => s + x, 0) / spans.length : g.ties[0], cant = H - g.ties[g.ties.length - 1];
      add("Stack span between ties / diameter", spans.length ? `${round2(Math.min(...spans) / odMax, 1)} to ${round2(Math.max(...spans) / odMax, 1)}` : "one tie", "no limit in IS", "ok", "Information", "Long spans lower the span frequency: see the vortex screening and the Fatigue sheet.");
      add("Stack cantilever above the top tie", `${round2(cant, 2)} m`, `not over the tie spacing (${round2(avg, 2)} m)`, cant > avg + 1e-9 ? "advice" : "ok", "Practice (no IS clause)", cant > avg + 1e-9 ? "The free top is longer than a span between ties: it sways and sheds vortices like a short self-supported stack. Add a tie nearer the top or raise the tower." : "");
      const topGap = g.top - g.ties[g.ties.length - 1];
      add("Top tie below the tower top", `${round2(topGap, 2)} m`, "within one panel", topGap > hMax + 1e-9 ? "advice" : "ok", "Practice (no IS clause)", topGap > hMax + 1e-9 ? "The upper part of the tower holds nothing; tie the stack at or near the top platform." : "");
    }
    // 6. leg sections should not grow with height
    const ls = T.legSections.map((z) => ({ ...z, A: towerSection(z.section).A }));
    const up = ls.slice(1).filter((z, k) => z.A > ls[k].A + 1e-9);
    add("Leg sections by height", ls.map((z) => z.section).join(" / "), "same or lighter going up", up.length ? "advice" : "ok", "Practice (no IS clause)", up.length ? `${up.map((z) => z.section).join(", ")} is heavier than the zone below it. Check the zone order.` : "");
    // 7. site wind speed is one of the IS 875 zone values
    const vb = input.wind.basicWindSpeed, zonesV = [33, 39, 44, 47, 50, 55];
    add("Basic wind speed", `${vb} m/s`, zonesV.join(", ") + " m/s", zonesV.includes(vb) ? "ok" : "warning", "IS 875 (Part 3):2015 cl 6.2, Fig. 1 / Annex A", zonesV.includes(vb) ? "" : "Not one of the six zone speeds of IS 875-3. Confirm the value against the wind map for the site, or note the source if it is site-specific.");
    const worst = rows.some((r) => r.level === "error") ? "CHECK" : rows.some((r) => r.level === "warning") ? "REVIEW" : "PASS";
    return { rows, status: worst, flagged: rows.filter((r) => r.level !== "ok") };
  }
  /** Tie collar: flat ring round the stack loaded by the radial strut forces and held by tangential shear from the shell.
   *  Thin ring (Roark, ring supported by tangential shear): M(th) = PR[-3/(4pi) - 3/(4pi)(1 - cos th) + sin(th)/2 + (1 - cos th - th sin(th)/2)/pi], th from the load. */
  function towerCollars(input, T, tw, segments) {
    const C = T.collar, gm0 = 1.1, fy = C.fyMpa * MPA, fwd = C.fuMpa * MPA / Math.sqrt(3) / 1.25;
    const mUnit = (th) => { th = ((th % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); if (th > Math.PI) th = 2 * Math.PI - th; return -3 / (4 * Math.PI) * (2 - Math.cos(th)) + Math.sin(th) / 2 + (1 - Math.cos(th) - th * Math.sin(th) / 2) / Math.PI; };
    const nUnit = (th) => { th = ((th % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); const sgn = th > Math.PI ? -1 : 1; if (th > Math.PI) th = 2 * Math.PI - th; const fx = 3 / (4 * Math.PI) - Math.sin(th) ** 2 / (2 * Math.PI), fy2 = -0.5 + (th / 2 - Math.sin(2 * th) / 4) / Math.PI; return sgn * 0 + (fx * Math.cos(th) - fy2 * Math.sin(th)); };
    const out = [];
    for (const cl of tw.collarLoads || []) {
      const seg = segments.find((sg) => cl.level <= sg.elTop + 1e-9 && cl.level >= sg.elBottom - 1e-9) || segments[segments.length - 1];
      const ODs = seg.avgOd / 10, ts = seg.corrodedThickness / 10;               // cm
      const R = ODs / 2 + C.b / 20;                                               // ring centroid radius, cm
      const A = C.b / 10 * C.t / 10, Z = (C.t / 10) * (C.b / 10) ** 2 / 6;        // in-plane bending about the ring's own axis
      let worst = null;
      for (const r of cl.rows) {
        const Ps = r.N.map((n0) => -n0);                                          // radial inward load = - strut tension
        let Mx = 0, Nx = 0, qx = 0;
        for (let k = 0; k < 360; k += 2) {
          const th = k * Math.PI / 180; let M = 0, N0 = 0, q = 0;
          cl.struts.forEach((sm, i) => { const d = th - sm.ang * Math.PI / 180; M += Ps[i] * R * mUnit(d); N0 += Ps[i] * nUnit(d); q += Math.abs(Ps[i]) * Math.abs(Math.sin(d)) / (Math.PI * R); });
          Mx = Math.max(Mx, Math.abs(M)); Nx = Math.max(Nx, Math.abs(N0)); qx = Math.max(qx, q);
        }
        const ratioRing = Nx / (A * fy / gm0) + Mx / (Z * fy / gm0);              // cl 9.3.1.3 (simplified, elastic section)
        const weld = qx / (2 * 0.7 * C.weld / 10);                                 // two fillets ring-to-shell, kg/cm2
        const shell = qx / ts;                                                     // shear stress in the corroded shell
        const ratio = Math.max(ratioRing, weld / fwd, shell / (fy / Math.sqrt(3) / gm0));
        if (!worst || ratio > worst.ratio) worst = { ratio, combo: r.name, Pmax: Math.max(...Ps.map(Math.abs)), M: Mx / 100, N: Nx, q: qx, ratioRing, weld, fwd, shell, shellAll: fy / Math.sqrt(3) / gm0 };
      }
      out.push({ level: cl.level, R: R * 10, ODmm: seg.avgOd, tShell: seg.corrodedThickness, ...(worst || { ratio: 0 }) });
    }
    const w = out.reduce((b, r) => (!b || r.ratio > b.ratio ? r : b), null);
    return { b: C.b, t: C.t, weld: C.weld, rows: out, worst: w, status: w ? (w.ratio > 1 ? "CHECK" : w.ratio > 0.9 ? "REVIEW" : "PASS") : "PASS", basis: "Thin ring held by tangential shear from the shell under the four radial strut forces (Roark, ring supported by tangential shear: M at the load = 3PR/(4π)), ring checked to IS 800:2007 cl 9.3.1.3; ring-to-shell fillet welds cl 10.5.7.1.1; shell shear on the corroded thickness; factored strut forces" };
  }
  /** Raft under the tower and the stack (IS 456:2000): soil pressure and stability on unfactored (working) reactions, RC design on factored ones. */
  function towerRaftDesign(input, T, tw, stackBasePlateOdMm, embedmentMm) {
    // three-leg tower: the square raft is centred on the stack (the centroid) and reaches the back leg, so its reference width is 2 w / sqrt(3)
    const f = input.footing || {}, G = 9.80665, triR = !!tw.geometry.tri, nL = tw.geometry.nLegs || 4, c0 = tw.geometry.W / 2, W = triR ? 2 * tw.geometry.W / Math.sqrt(3) : tw.geometry.W;
    const sbc = f.allowableBearingKpa || 0, fck = f.fck || 25, fyr = f.fy || 500, cover = f.coverMm || 50, dBar = f.padBarDia || 16;
    const rhoC = (f.concreteDensity || 2400) * G / 1e3, rhoS = (f.soilDensity || 1800) * G / 1e3, backH = f.backfillDepthM ?? 0.5, hp = f.pedestalHeightM || 0.5;
    const R = T.raft, cl = R.legPedestal, cs = Math.ceil((stackBasePlateOdMm + 300) / 50) * 50 / 1e3;
    const fosReq = input.assumptions.overturningFosRequired, fosSl = input.assumptions.slidingFosRequired, mu = input.assumptions.slidingFriction;
    const legXY = (triR ? tw.geometry.legPlan : [[0, 0], [W, 0], [W, -W], [0, -W]]).map(([x, z]) => [x - c0, z + c0]);
    const kN = (kg) => kg * G / 1e3;
    // resultant of one reaction row at the raft base centre (kN, kN m): V down, e_x, e_z
    const resultant = (row, Dm) => {
      let V = 0, Mx = 0, Mz = 0, Hx = 0, Hz = 0; const hb = hp + Dm;
      row.legs.forEach((x, L) => { V += x[1]; Mz += x[1] * legXY[L][0] + x[5] - x[0] * hb; Mx += x[1] * legXY[L][1] - x[3] - x[2] * hb; Hx += x[0]; Hz += x[2]; });
      const s = row.stack; V += s[1]; Mz += s[5] - s[0] * hb; Mx += -s[3] - s[2] * hb; Hx += s[0]; Hz += s[2];
      return { V: kN(V), Mz: kN(Mz), Mx: kN(Mx), H: kN(Math.hypot(Hx, Hz)) };
    };
    const tauC = (pt) => { const p = Math.min(Math.max(pt, 0.15), 3); const beta = Math.max(1, 0.8 * fck / (6.89 * p)); return 0.85 * Math.sqrt(0.8 * fck) * (Math.sqrt(1 + 5 * beta) - 1) / (6 * beta); };
    const xuMax = fyr <= 250 ? 0.53 : fyr <= 415 ? 0.48 : fyr <= 500 ? 0.46 : 0.44, muCoef = 0.36 * xuMax * (1 - 0.42 * xuMax);
    const ast = (Mu, b, d) => { const k = Mu / (fck * b * d * d); if (k > muCoef) return Infinity; return 0.5 * fck / fyr * b * d * (1 - Math.sqrt(Math.max(0, 1 - 4.6 * k))); };
    // soilOnly: when the soil / overturning / sliding check already fails (ratio > 1) the trial can never be
    // chosen (its full ratio is at least the soil ratio), so the moment grid below is skipped. Used only for
    // trials whose result is thrown away; the returned raft is always fully evaluated.
    const evalRaft = (L, Dmm, soilOnly) => {
      const Dm = Dmm / 1e3, A = L * L;
      const Wself = A * Dm * rhoC + (nL * cl * cl + cs * cs) * hp * rhoC + (A - nL * cl * cl - cs * cs) * backH * rhoS;
      const dl = resultant(tw.dlReactions, Dm);
      // working (unfactored) combinations: soil pressure, overturning, sliding
      let soil = null;
      for (const row of tw.wsReactions) {
        const r = resultant(row, Dm), V = r.V + Wself, ex = Math.abs(r.Mz) / V, ez = Math.abs(r.Mx) / V;
        const full = ex / L + ez / L <= 1 / 6 + 1e-9;
        const q = full ? V / A * (1 + 6 * ex / L + 6 * ez / L) : (L > 2 * ex && L > 2 * ez ? V / ((L - 2 * ex) * (L - 2 * ez)) : Infinity);   // full contact, else effective area (Meyerhof)
        const Mot = Math.max(Math.abs(r.Mz), Math.abs(r.Mx)), fos = Mot > 0 ? (dl.V + Wself) * L / 2 / Mot : Infinity;   // IS 456 cl 20.1: dead load restoring
        const fsl = r.H > 0 ? mu * (dl.V + Wself) / r.H : Infinity;                                                          // IS 456 cl 20.2
        const ratio = Math.max(sbc > 0 ? q / sbc : 0, fosReq / fos, fosSl / fsl, full ? 0 : 1.0001 * 0 );
        if (!soil || ratio > soil.ratio) soil = { ratio, combo: row.name, V, ex, ez, full, q, fos, fsl, Mot, H: r.H };
      }
      if (soilOnly && soil.ratio > 1) return { L, Dmm, Wself, soil, ratio: soil.ratio, ok: false, soilOnly: true };
      // factored combinations: net upward pressure from the structure loads (raft, pedestals and backfill weigh on the soil directly)

      // Rigid raft statics under each factored combination: linear soil pressure (or Meyerhof's uniform pressure on the
      // effective area when it lifts off), the leg and stack loads and the raft's own weight; moment and shear across the
      // whole width at sections parallel to each face, spread over the width with the column-strip concentration 1.5
      // (IS 456 cl 31.5.3.4: column strip takes 75 % of the moment on half the width).
      const NG = 40, cellA = (L / NG) ** 2, half = L / 2;
      const d = Dmm - cover - 1.5 * dBar;                                          // mm, mean of the two layers
      const wself = Wself / A;
      let MposMax = 0, MnegMax = 0, Vmax = 0, gov = null, qu = 0;
      const ov = Math.max(0, (L - W) / 2 - cl / 2);
      const legPu = Math.max(...tw.lsReactions.flatMap((row) => row.legs.map((x) => x[1]))), Pu = kN(legPu);
      const b0 = Math.min(4 * (cl * 1e3 + d), 2 * (ov * 1e3 + cl * 1e3 + d / 2) + 2 * (cl * 1e3 + d));   // punching perimeter, edge-limited
      const tauP = Pu * 1e3 / (b0 * d), tauPall = 0.25 * Math.sqrt(fck);   // soil reaction inside the perimeter conservatively ignored; ks = 1 (square pedestal)   // IS 456 cl 31.6.3.1
      // uplift: anchor bolt bond length in the pedestal + raft (IS 456 cl 26.2.1, plain bar tau_bd, bolts treated as plain)
      const tauBd = { 20: 1.2, 25: 1.4, 30: 1.5, 35: 1.7, 40: 1.9 }[Math.min(40, Math.max(20, Math.round(fck / 5) * 5))] ?? 1.4;
      const Tb = tw.bolts?.worst?.Tb ? kN(tw.bolts.worst.Tb) * (tw.method === "LS" ? 1 : 1.5) : 0;   // factored pull per bolt
      const Ld = Tb > 0 ? Tb * 1e3 / (Math.PI * T.legBolts.dia * tauBd) : 0, Lavail = hp * 1e3 + Dmm - cover;
      // A trial that already fails on punching or bolt bond (neither uses the bending grid) can never be chosen,
      // so a trial that is only being tried (soilOnly) skips the grid. The raft that is returned is evaluated in full.
      if (soilOnly && (tauP / tauPall > 1 + 1e-9 || (Lavail > 0 ? Ld / Lavail : 9) > 1 + 1e-9)) return { L, Dmm, Wself, soil, ratio: Math.max(soil.ratio, tauP / tauPall, Lavail > 0 ? Ld / Lavail : 9), ok: false, soilOnly: true };
      const legFace = [W / 2 + cl / 2 + d / 1e3, W / 2 - cl / 2 - d / 1e3];
      for (const row of tw.lsReactions) {
        const r = resultant(row, Dm), V = r.V + Wself, exs = r.Mz / V, ezs = r.Mx / V, ex = Math.abs(exs), ez = Math.abs(ezs);
        const full = ex / L + ez / L <= 1 / 6 + 1e-9, Bx = L - 2 * ex, Bz = L - 2 * ez;
        if (!full && (Bx <= 0 || Bz <= 0)) { qu = Infinity; gov = row.name; continue; }
        const q = (x, z) => full ? V / A * (1 + 12 * exs * x / (L * L) + 12 * ezs * z / (L * L)) : (Math.abs(x - exs) <= Bx / 2 && Math.abs(z - ezs) <= Bz / 2 ? V / (Bx * Bz) : 0);
        const pts = []; row.legs.forEach((x, k) => pts.push([legXY[k][0], legXY[k][1], kN(x[1])])); pts.push([0, 0, kN(row.stack[1])]);
        for (const axis of [0, 1]) {
          const col = new Float64Array(NG);
          for (let u = 0; u < NG; u++) { const xc = -half + (u + 0.5) * L / NG; let sq = 0; for (let v = 0; v < NG; v++) { const zc = -half + (v + 0.5) * L / NG; sq += (axis === 0 ? q(xc, zc) : q(zc, xc)) - wself; } col[u] = sq * cellA; }
          for (let k = 1; k < NG; k++) {
            const xs = -half + L * k / NG; let M = 0, Vs = 0;
            for (let u = k; u < NG; u++) { const xc = -half + (u + 0.5) * L / NG; M += col[u] * (xc - xs); Vs += col[u]; }
            for (const pnt of pts) { const xp = axis === 0 ? pnt[0] : pnt[1]; if (xp > xs) { M -= pnt[2] * (xp - xs); Vs -= pnt[2]; } }
            if (M > MposMax) { MposMax = M; gov = row.name; } MnegMax = Math.max(MnegMax, -M);
            if (legFace.some((xf) => Math.abs(Math.abs(xs) - xf) <= L / NG)) Vmax = Math.max(Vmax, Math.abs(Vs));
          }
        }
        let qmax = 0; for (let u = 0; u < NG; u++) for (let v = 0; v < NG; v++) qmax = Math.max(qmax, q(-half + (u + 0.5) * L / NG, -half + (v + 0.5) * L / NG) - wself); qu = Math.max(qu, qmax);
      }
      const Mov = 1.5 * MposMax / L, Mspan = 1.5 * MnegMax / L;                    // kN m per metre: bottom (soil up) / top steel
      const astB = Math.max(ast(Mov * 1e6, 1000, d), 0.0012 * 1000 * Dmm), astT = Math.max(ast(Mspan * 1e6, 1000, d), 0.0012 * 1000 * Dmm);
      const sp = (a0) => Number.isFinite(a0) ? Math.min(Math.floor(Math.PI / 4 * dBar * dBar * 1000 / a0 / 10) * 10, 300, 3 * d) : 0;
      const spB = sp(astB), spT = sp(astT);
      const pt = 100 * (spB > 0 ? Math.PI / 4 * dBar * dBar * 1000 / Math.min(spB, spT || spB) : 0) / (1000 * d);
      const kS = Dmm >= 300 ? 1 : 1.1;
      const Vone = 1.5 * Vmax / L, tauV = Vone * 1e3 / (1000 * d), tc = kS * tauC(pt);   // kN per metre at d from the leg pedestal faces
      const flexOver = !Number.isFinite(astB) || !Number.isFinite(astT) || (spB > 0 && spB < 100) || (spT > 0 && spT < 100);   // bars closer than 100 mm: deepen the raft
      const ratio = Math.max(soil.ratio, flexOver ? 9 : 0, tauV / tc, tauP / tauPall, Lavail > 0 ? Ld / Lavail : 9);
      return { L, Dmm, Wself, soil, qu, quCombo: gov, d, ov, Mov, Mspan, astB, astT, spB, spT, tauV, tauC: tc, Pu, b0, tauP, tauPall, Tb, Ld, Lavail, ratio, ok: ratio <= 1 + 1e-9, flexOver, legPed: cl, stackPed: cs, hp };
    };
    const userL = R.L > 0 ? R.L : 0, userD = R.D > 0 ? R.D : 0;
    let res = null;
    const Lmin = Math.ceil((W + 2 * R.overhang) * 10) / 10;
    // keep: the result may be returned (last width tried), so evaluate it fully
    const sizeD = (L, keep) => { let last = null; for (let D = 400; D <= 2500; D += 50) { last = evalRaft(L, D, !(keep && D + 50 > 2500)); if (last.ok || last.soil.ratio > 1) { if (last.soil.ratio <= 1 && last.ok) return last; } } return last; };
    if (userL && userD) res = evalRaft(userL, userD);
    else { for (let L = userL || Lmin; L <= (userL || Lmin + 12); L = Math.round((L + 0.1) * 10) / 10) { const keep = !!userL || !(Math.round((L + 0.1) * 10) / 10 <= Lmin + 12); res = userD ? evalRaft(L, userD, !keep) : sizeD(L, keep); if (res.ok) break; if (userL) break; } }
    const specified = sbc > 0;
    const status = !res.ok ? (specified ? "CHECK" : "REVIEW") : specified ? "PASS" : "REVIEW";
    return { ...res, specified, sbc, fck, fy: fyr, cover, dBar, autoL: !userL, autoD: !userD, status, basis: "IS 456:2000 cl 20.1 / 20.2 (overturning, sliding: dead load restoring), soil pressure full contact or Meyerhof effective area; flexure Annex G with the two-way moment from the flat-slab analogy (column strip, cl 31.4.2.2 / 31.5.3.4), one-way shear Table 19, punching cl 31.6.3.1, anchor bond cl 26.2.1.1" };
  }
  function legBoltCheck(input, T, reacRows, LS) {
    const b = T.legBolts; const grade = String(b.grade);
    const fub = (BOLT_FUB_MPA[grade] ?? 400) * KGCM2_PER_MPA, fyb = (BOLT_FYB_MPA[grade] ?? 240) * KGCM2_PER_MPA;
    const CA = input.materials?.foundationBoltCA ?? 0, dEff = Math.max(0.1, (b.dia - 2.2 * CA) / 10);   // corroded, as for the stack anchors
    const d = b.dia / 10, Asb = Math.PI * dEff * dEff / 4, An = 0.78 * Math.PI * d * d / 4 * (dEff * dEff) / (d * d);   // An: tensile stress area (cl 10.3.2 note) on the corroded diameter
    const fWS = LS ? 1 : 1.5;   // working stress: Veda convention of 1.5 on the bolt pull, as for the stack anchor bolts
    const Tnb = Math.min(0.9 * fub * An, fyb * Asb * 1.25 / 1.1);                 // cl 10.3.5
    const Vnsb = fub / Math.sqrt(3) * An;                                          // cl 10.3.3, threads in the shear plane
    let worst = null;
    for (const r of reacRows) r.legs.forEach((x, L) => {
      const uplift = Math.max(0, -x[1]); const Mres = Math.hypot(x[3], x[5]);
      const Tb = fWS * (uplift / b.count + (b.pcd > 0 ? 4 * Mres / (b.count * b.pcd) : 0));
      const Vb = Math.hypot(x[0], x[2]) / b.count;
      let ratio, detail;
      if (LS) { const Tdb = Tnb / 1.25, Vdsb = Vnsb / 1.25; ratio = (Vb / Vdsb) ** 2 + (Tb / Tdb) ** 2; detail = { Tdb, Vdsb, clause: "10.3.6" }; }
      else { const inc = 1.25 * 0 + 1; const fatb = 0.6 * Tnb / Asb * inc, fasb = 0.6 * Vnsb / Asb * inc; const ftb = Tb / Asb, fsb = Vb / Asb; ratio = (fsb / fasb) ** 2 + (ftb / fatb) ** 2; detail = { fatb, fasb, ftb, fsb, clause: "11.6.2.5" }; }
      if (!worst || ratio > worst.ratio) worst = { ratio, combo: r.id, name: r.name, leg: L, uplift, Tb, Vb, ...detail };
    });
    return { count: b.count, dia: b.dia, grade, pcd: b.pcd, Asb, An, Tnb, Vnsb, worst, corrosion: CA, wsFactor: fWS };
  }

  var defaultInput = {
    project: { name: "\u2014", consultant: "\u2014", site: "Nellore", servedBy: "Boiler 1 No" },
    geometry: {
      totalHeight: 30,
      baseElevation: 0.5,
      topId: 650,
      flareBottomId: 1900,
      ladderFromEl: 30,
      ladderToEl: 15.5,
      staircaseFromEl: 0,
      staircaseToEl: 0,
      cylindricalZones: 3,
      conicalZones: 3,
      minZoneLength: 1.5,
      /* The source workbook's own courses, carried explicitly now that lengths
         are chosen rather than derived from a target. */
      zoneOverrides: [
        { length: 6, thickness: 10 },
        { length: 6, thickness: 10.8 },
        { length: 1, thickness: 14 },
        { length: 6, thickness: 12 },
        { length: 6, thickness: 12.1 },
        { length: 5, thickness: 12 }
      ],
      platforms: [
        { el: 28.5, sweep: 360, type: "Service" },
        { el: 15, sweep: 360, type: "Service" }
      ]
    },
    wind: {
      basicWindSpeed: 50,
      designLife: 25,
      terrainCategory: 2,
      upwindSlopeDeg: 0,
      k3: 1,
      cyclonic: true,
      interferenceNearby: false
    },
    seismic: {
      zone: "III",
      customZ: 0.2,
      soil: "Medium",
      foundation: "Raft on Soil",
      codeEdition: "IS 1893:2002",
      soilFoundationBeta: 1.5,
      dampingPct: 5,
      performanceK: 1
    },
    materials: {
      shellGrade: "E250",
      shellDesignTemp: 275,
      corrosionInternal: 4,
      corrosionExternal: 0,
      basePartsGrade: "E250",
      basePartsDesignTemp: 55,
      basePlateCA: 1,
      topPlateCA: 1,
      gussetCA: 1,
      foundationBoltGrade: "4.6",
      foundationBoltCA: 3,
      flangeGrade: "E250",
      flangeDesignTemp: 30,
      flangeCA: 1.5,
      flangeBoltGrade: "8.8",
      flangeBoltCA: 3,
      steelDensity: 7.85
    },
    dynamics: { dampingBeta: 0.02 },
    allowances: {
      platformUnitWeight: 160,
      liveLoadService: 300,
      liveLoadLanding: 150,
      ladderUnitWeight: 45,
      staircaseUnitWeight: 130,
      miscAllowance: 1200,
      liningDensity: 0,
      liningThickness: 0,
      insulationDensity: 0,
      insulationThickness: 0,
      strakeThickness: 6
    },
    base: { foundationBoltDia: 52, concreteGrade: "M20", overrides: {} },
    // Trial concrete footing -- sizes against the SAME governing moment
    // and FOS threshold as the global stability check above, but adds the
    // footing's own weight and backfill as resisting mass instead of
    // relying on the steel chimney alone. allowableBearingKpa <= 0 means
    // "no soil report yet" -- the check stays visible but inert until a
    // real site value is entered; nothing here is a guessed default for
    // that one field on purpose.
    footing: { allowableBearingKpa: 0, backfillDepthM: 0.5, concreteDensity: 2400, soilDensity: 1800, padSideM: 0, padThicknessMm: 0, pedestalSideM: 0, pedestalHeightM: 0.5, fck: 25, fy: 500, coverMm: 50, padBarDia: 16, pedestalBarDia: 20 },
    flanges: { boltSize: 24, overrides: [] },
    design: { method: "WS" },
    support: { type: "self", tower: defaultTower },
    combinations: defaultCombinations,
    assumptions: defaultAssumptions
  };

  function towerModal(input, segments, loads, E_stack, refStackForces) {
    const tw = buildTower(input, segments, E_stack);
    const fa = frameAnalyse({ nodes: tw.nodes, members: tw.members, supports: tw.supports, twistLock: tw.twistLock });
    const { cases } = towerLoadCases(input, tw, loads, {}, 1);
    fa.run(cases.find((c3) => c3.id === "DL"));
    const Fdl = fa.results.get("DL").applied; const mass = new Map();
    fa.ids.forEach((id, k) => { const w = Math.abs(Fdl[k * 6 + 1]); if (w) mass.set(id, w / 9.80665); });
    // first modes with the share of their (translational) kinetic energy carried by the stack, for the vortex screening
    const stackSet = new Set(tw.stackNodes);
    const screen = (fa0, ms) => ms.map((m) => { let a = 0, b = 0; for (let k = 0; k < m.phi.length; k++) { const dd = ms.dofOf(k); if (dd > 2 || dd === 1) continue; const e = ms.Md[k] * m.phi[k] * m.phi[k]; b += e; if (stackSet.has(ms.nodeOf(k))) a += e; } return { frequency: m.frequency, period: m.period, stackShare: b > 0 ? a / b : 0 }; });
    const ms6 = fa.modes(mass, 6);
    const mode = ms6[0];
    let modesAcross = screen(fa, ms6);
    // frames kept for the vortex fatigue check (stack base as configured; "envelope" adds the pinned frame below)
    const vortexSets = [{ base: towerConfig(input).stackBase === "pinned" ? "pinned" : "fixed", tw, fa, mass }];
    let refDeflectionCm;
    if (refStackForces) {
      const ref = { id: "REF", member: tw.stackMembers.map((sm) => ({ member: sm.id, type: "UNI", vec: [1, 0, 0], w: refStackForces[sm.segIndex - 1] || 0 })), nodal: [] };
      fa.run(ref); refDeflectionCm = fa.disp("REF", tw.stackNodes[tw.stackNodes.length - 1])[0] * 100;
    }
    // stack base envelope: the pinned base is the more flexible frame; its lower frequency governs gust and vortex checks
    if (towerConfig(input).stackBase === "envelope") {
      const inP = { ...input, support: { ...input.support, tower: { ...(input.support?.tower || {}), stackBase: "pinned" } } };
      const twP = buildTower(inP, segments, E_stack); const faP = frameAnalyse({ nodes: twP.nodes, members: twP.members, supports: twP.supports, twistLock: twP.twistLock });
      const casesP = towerLoadCases(inP, twP, loads, {}, 1).cases; faP.run(casesP.find((c3) => c3.id === "DL"));
      const FdP = faP.results.get("DL").applied; const massP = new Map(); faP.ids.forEach((id, k) => { const w = Math.abs(FdP[k * 6 + 1]); if (w) massP.set(id, w / 9.80665); });
      const msP = faP.modes(massP, 6), modeP = msP[0];
      vortexSets.push({ base: "pinned", tw: twP, fa: faP, mass: massP });
      const stackSetP = new Set(twP.stackNodes);
      modesAcross = [...modesAcross.map((x) => ({ ...x, base: "fixed" })), ...msP.map((m) => { let a = 0, b = 0; for (let k = 0; k < m.phi.length; k++) { const dd = msP.dofOf(k); if (dd > 2 || dd === 1) continue; const e = msP.Md[k] * m.phi[k] * m.phi[k]; b += e; if (stackSetP.has(msP.nodeOf(k))) a += e; } return { frequency: m.frequency, period: m.period, stackShare: b > 0 ? a / b : 0, base: "pinned" }; })];
      if (modeP.frequency < mode.frequency) {
        let refP = refDeflectionCm;
        if (refStackForces) { faP.run({ id: "REF", member: twP.stackMembers.map((sm) => ({ member: sm.id, type: "UNI", vec: [1, 0, 0], w: refStackForces[sm.segIndex - 1] || 0 })), nodal: [] }); refP = Math.max(refDeflectionCm ?? 0, faP.disp("REF", twP.stackNodes[twP.stackNodes.length - 1])[0] * 100); }
        return { ...modeP, refDeflectionCm: refP, governingBase: "pinned", modesAcross, ctx: { tw, fa }, vortexSets };
      }
    }
    return { ...mode, refDeflectionCm, modesAcross, ctx: { tw, fa }, vortexSets };
  }
  // ======== Guyed stack ========
  // IS 6533 (Part 2):1989 cl 5.7 (ropes to IS 2266 / IS 2141, galvanized), 7.13 (factor of safety 3 on guy ropes and fittings),
  // 7.13.1 (temperature effects), 10.11.1 (not less than three guys to a set, radial in plan, not steeper than 60 degrees to the
  // horizontal, 3 m below the outlet recommended), 11.6 (tension after erection 15 to 30 % of the calculated maximum wind tension).
  // Rope properties: EN 1993-1-11:2006 Annex C Table C.2 (metallic area factor C, minimum breaking force factor K, nominal values
  // to EN 12385-2), Table 3.1 (modulus), Table 2.2 (unit weight 930e-7 N/mm3), Table 6.3 (termination loss factor), eq. 6.4/6.5
  // (Fmin = K d2 Rr / 1000 kN). The cable sag is the parabolic form behind the Ernst modulus of EN 1993-1-11 cl 5.4.2.
  var ROPE_CLASSES = {
    "6x36WS CWR": { C: 0.455, K: 0.355, E: 100, label: "6x36WS, steel core (CWR)" },
    "6x19 CWS": { C: 0.414, K: 0.332, E: 100, label: "6x19, steel core (CWS)" },
    "6x36WS CF": { C: 0.393, K: 0.329, E: 80, label: "6x36WS, fibre core (CF)" },
    "6x19 CF": { C: 0.357, K: 0.307, E: 80, label: "6x19, fibre core (CF)" }
  };
  var ROPE_TERMINATIONS = { socket: { kc: 1, label: "Metal or resin filled socket" }, ferrule: { kc: 0.9, label: "Ferrule-secured eye or swaged socket" }, grips: { kc: 0.8, label: "U-bolt (bulldog) grips" } };
  var defaultGuyed = {
    levels: [],                    // [{ el (m above the stack base), radius (m, anchor circle), dia (mm, 0 = common diameter) }]
    guysPerSet: 3,                 // IS 6533-2 cl 10.11.1: not less than three
    azimuth0: 0,                   // degrees, plan direction of the first guy from +x
    anchorEl: 0,                   // m, anchor level relative to the stack base
    rope: "6x36WS CWR", ropeDia: 16, ropeGrade: 1770, ropeE: 0,   // ropeE 0 = Table 3.1 value for the rope class (kN/mm2)
    breakingLoadKn: 0,             // 0 = K d2 Rr / 1000; else the maker's certified minimum breaking force
    termination: "grips",
    pretensionPct: 20,             // % of the calculated maximum wind tension (cl 11.6: 15 to 30)
    pretensionKg: 0,               // > 0 = a set erection tension per guy instead
    fos: 3,                        // cl 7.13
    stackBase: "pinned",
    erectionTemp: 30,              // degC at which the guys are tensioned
    guyCf: 1.3                     // IS 875-3:2015 Table 30, thick stranded cables, D Vd < 6 m2/s
  };
  function isGuyed(input) { return input.support?.type === "guyed"; }
  function guyedConfig(input) {
    const g = { ...defaultGuyed, ...(input.support?.guyed || {}) }, H = input.geometry.totalHeight;
    let lv = (g.levels || []).map((x) => ({ el: Number(x.el), radius: Number(x.radius), dia: Number(x.dia) || 0 })).filter((x) => x.el > 0);
    if (!lv.length) { const el = Math.round(Math.min(0.75 * H, H - 3) * 2) / 2; lv = [{ el, radius: el, dia: 0 }]; }
    lv.forEach((x) => { if (!(x.radius > 0)) x.radius = x.el; });
    lv.sort((p, q) => p.el - q.el);
    return { ...g, levels: lv, guysPerSet: Math.max(3, Math.round(Number(g.guysPerSet) || 3)) };
  }
  function ropeProps(G, dia) {
    const rc = ROPE_CLASSES[G.rope] || ROPE_CLASSES["6x36WS CWR"], d = dia || G.ropeDia, kc = (ROPE_TERMINATIONS[G.termination] || ROPE_TERMINATIONS.grips).kc;
    const Am = rc.C * d * d;                                  // mm2
    const FminKn = G.breakingLoadKn > 0 && !dia ? G.breakingLoadKn : rc.K * d * d * G.ropeGrade / 1e3;
    const Ekn = G.ropeE > 0 ? G.ropeE : rc.E;
    return { d, cls: G.rope in ROPE_CLASSES ? G.rope : "6x36WS CWR", label: rc.label, Am, FminKn, Fmin: FminKn * 101.9716, kc, E: Ekn, EA: Ekn * 1e3 * Am / 9.80665 /* kg */, w: 930e-7 * Am * 1e3 / 9.80665 /* kg/m */ };
  }
  /** Tension of a guy whose chord is longer by delta (m) than at the erection tension T0: elastic stretch plus the take-up of sag
   *  (parabolic cable, load normal to the chord w cos(theta)): delta = (T - T0) L / EA + (w lh)^2 L / 24 x (1/T0^2 - 1/T^2). */
  function guyTension(q, delta) {
    const f = (T) => (T - q.T0) * q.L / q.EA + q.c * (1 / (q.T0 * q.T0) - 1 / (T * T)) - delta;
    let lo = 1e-3, hi = q.T0 + Math.max(0, delta) * q.EA / q.L + 1;
    for (let k = 0; k < 80; k++) { const m = 0.5 * (lo + hi); if (f(m) > 0) hi = m; else lo = m; }
    return 0.5 * (lo + hi);
  }
  var guyTangent = (q, T) => 1 / (q.L / q.EA + 2 * q.c / (T * T * T));
  function guyedAnalysis(input, segments, loads, stackWind, E_stack, seisParams) {
    const t0 = Date.now(), G = guyedConfig(input), H = input.geometry.totalHeight, n = G.guysPerSet, grav = 9.80665;
    const nodes = new Map(); let nid = 1; const node = (x, y, z) => { nodes.set(nid, [x, y, z]); return nid++; };
    const els0 = new Set([0, H]); segments.forEach((s) => { els0.add(+s.elTop.toFixed(6)); els0.add(+s.elBottom.toFixed(6)); });
    for (const lv of G.levels) { if (lv.el > H + 1e-9) throw new Error(`Guy level ${lv.el} m is above the stack top (${H} m).`); els0.add(+lv.el.toFixed(6)); }
    const els = [...els0].filter((e) => e >= 0 && e <= H + 1e-9).sort((p, q) => p - q);
    const stackNodes = els.map((e) => node(0, e, 0));
    const segAt = (y) => segments.find((s) => y <= s.elTop + 1e-9 && y >= s.elBottom - 1e-9) || segments[segments.length - 1];
    const Es = E_stack * 1e4; const stackMembers = []; let mid = 1;
    for (let k = 0; k < els.length - 1; k++) { const s = segAt((els[k] + els[k + 1]) / 2); const D = (s.avgOd - s.corrodedThickness) / 1e3, t = s.corrodedThickness / 1e3; const A = Math.PI * D * t, I = Math.PI * D ** 3 * t / 8;
      stackMembers.push({ id: mid++, i: stackNodes[k], j: stackNodes[k + 1], group: "stack", E: Es, G: Es / 2.6, A, Iz: I, Iy: I, J: 2 * I, massPerM: 0, segIndex: s.index, y0: els[k], y1: els[k + 1], segLen: Math.max(1e-6, s.elTop - s.elBottom) }); }
    // guys
    const guys = []; const sets = G.levels.map((lv, li) => {
      const rp = ropeProps(G, lv.dia), sn = stackNodes[els.findIndex((e) => Math.abs(e - lv.el) < 1e-6)];
      const dy = lv.el - G.anchorEl; if (!(dy > 0)) throw new Error(`Guy level ${lv.el} m is not above the anchor level (${G.anchorEl} m).`);
      const L = Math.hypot(lv.radius, dy), ang = Math.atan2(dy, lv.radius);
      const list = [];
      for (let k = 0; k < n; k++) { const az = (G.azimuth0 + k * 360 / n) * Math.PI / 180; const an = node(lv.radius * Math.cos(az), G.anchorEl, lv.radius * Math.sin(az));
        const e = [lv.radius * Math.cos(az) / L, -dy / L, lv.radius * Math.sin(az) / L];
        const q = { id: mid++, set: li, k, az, azDeg: (G.azimuth0 + k * 360 / n) % 360, i: sn, j: an, e, L, lh: lv.radius, EA: rp.EA, c: (rp.w * lv.radius) ** 2 * L / 24, w: rp.w, T0: 0 }; guys.push(q); list.push(q); }
      return { ...lv, index: li, rope: rp, L, angleDeg: ang * 180 / Math.PI, sin: dy / L, cos: lv.radius / L, node: sn, guys: list };
    });
    const supports = new Map(); supports.set(stackNodes[0], G.stackBase === "fixed" ? [1, 1, 1, 1, 1, 1] : [1, 1, 1, 0, 1, 0]);
    for (const q of guys) supports.set(q.j, [1, 1, 1, 1, 1, 1]);
    const ERef = 1e10;   // kg/m2, carrier modulus of the guy elements: only EA / L enters
    const model = (kts) => ({ nodes, supports, members: [...stackMembers, ...guys.map((q, a) => ({ id: q.id, i: q.i, j: q.j, group: "guy", truss: true, E: ERef, G: ERef / 2.6, A: kts[a] * q.L / ERef, Iz: 1e-12, Iy: 1e-12, J: 1e-12, massPerM: 0 }))] });
    const down = [0, -1, 0];
    const deadLoads = () => { const mem = []; for (const sm of stackMembers) { const l = loads[sm.segIndex - 1]; if (l) mem.push({ member: sm.id, type: "UNI", vec: down, w: l.totalWithStrakes / sm.segLen }); } return mem; };
    const liveLoads = () => { const mem = []; for (const sm of stackMembers) { const l = loads[sm.segIndex - 1]; if (l && l.imposed) mem.push({ member: sm.id, type: "UNI", vec: down, w: l.imposed / sm.segLen }); } return mem; };
    // weight carried at each stack node from above (kg), for the erection state
    const wAbove = (y) => { let w = 0; for (const sm of stackMembers) { const l = loads[sm.segIndex - 1]; if (!l) continue; const a = Math.max(sm.y0, y), b = sm.y1; if (b > a) w += l.totalWithStrakes / sm.segLen * (b - a); } return w; };
    const dTshell = Math.max(0, (input.materials.shellDesignTemp ?? 250) - G.erectionTemp), alpha = 12e-6;
    const dirs = []; for (let k = 0; k < 2 * n; k++) dirs.push(((G.azimuth0 + k * 180 / n) % 360 + 360) % 360);
    const pdS = designPressures(input, segments, stackWind.ka ?? 1, "gust");
    /** One non-linear solve. spec: { wind: {deg, set} | null, hot: bool, live: bool } */
    const solve = (spec) => {
      // erection reference: vertical shortening of the stack at each guy level under dead load + erection tensions
      const Nerect = (y) => wAbove(y) + sets.reduce((s, st) => s + (st.el > y + 1e-9 ? st.guys.reduce((a, q) => a + q.T0 * st.sin, 0) : 0), 0);
      const shortAt = (y) => { let d = 0; for (const sm of stackMembers) { if (sm.y0 >= y - 1e-9) break; const b = Math.min(sm.y1, y); d += Nerect((sm.y0 + b) / 2) * (b - sm.y0) / (sm.E * sm.A); } return d; };
      const ue = sets.map((st) => -shortAt(st.el));               // m, vertical displacement of the attachment at erection (down)
      const mem = deadLoads(); if (spec.live) mem.push(...liveLoads()); const nodal0 = [];
      if (spec.wind) { const th = spec.wind.deg * Math.PI / 180, dir = [Math.cos(th), 0, Math.sin(th)], sw = stackWind[spec.wind.set];
        for (const sm of stackMembers) { const f3 = sw[sm.segIndex - 1] || 0; if (f3) mem.push({ member: sm.id, type: "UNI", vec: dir, w: f3 / sm.segLen }); }
        // wind on the ropes: IS 875-3 Table 30, on the length seen across the wind; half goes to the stack, half to the anchor
        for (const st of sets) { let F = 0; const si = segAt(Math.max(0, (st.el + G.anchorEl) / 2)).index - 1; const ratio = stackWind.S[si] > 0 ? sw[si] / stackWind.S[si] : 1;
          for (const q of st.guys) { const cosw = q.e[0] * dir[0] + q.e[2] * dir[2]; F += G.guyCf * (pdS[si]?.pd ?? 0) * ratio * st.rope.d / 1e3 * q.L * Math.sqrt(Math.max(0, 1 - cosw * cosw)) / 2; }
          if (F) nodal0.push({ node: st.node, F: [F * dir[0], 0, F * dir[2], 0, 0, 0] }); }
      }
      let T = guys.map((q) => q.T0), up = guys.map((q, a) => q.e[1] * ue[q.set]), geoN = null, fa = null, it = 0, err = 1e9, relax = 1;
      const delta = (q, uproj) => -(uproj - q.e[1] * ue[q.set]) - (spec.hot ? alpha * dTshell * sets[q.set].el * q.e[1] : 0);
      let prevErr = 1e9;
      for (it = 0; it < 80; it++) {
        const kts = guys.map((q, a) => guyTangent(q, T[a]));
        try { fa = frameAnalyse(model(kts), geoN ? { geoN } : {}); }
        catch (e) { throw new Error("The stack buckles under the pull of the guys (the second-order analysis is unstable). Reduce the rope size or erection tension, add a guy set to shorten the unbraced length, or thicken the shell."); }
        const nodal = nodal0.slice();
        guys.forEach((q, a) => { const f3 = T[a] + kts[a] * up[a]; nodal.push({ node: q.i, F: [f3 * q.e[0], f3 * q.e[1], f3 * q.e[2], 0, 0, 0] }); });
        fa.run({ id: "C", member: mem, nodal });
        const upN = guys.map((q) => { const u = fa.disp("C", q.i); return u[0] * q.e[0] + u[1] * q.e[1] + u[2] * q.e[2]; });
        const Tn = guys.map((q, a) => guyTension(q, delta(q, upN[a])));
        err = Math.max(...Tn.map((v, a) => Math.abs(v - T[a])));
        if (err > prevErr * 0.95 && it > 4) relax = Math.max(0.2, relax * 0.6);
        prevErr = err;
        T = T.map((v, a) => v + relax * (Tn[a] - v)); up = up.map((v, a) => v + relax * (upN[a] - v));
        geoN = new Map(); for (const sm of stackMembers) geoN.set(sm.id, -Math.abs(fa.station("C", sm.id, 0)[0]));
        if (err < 0.05 + 1e-5 * Math.max(...T) && it > 1) break;
      }
      const mom = segments.map(() => 0), shr = segments.map(() => 0), ax = segments.map(() => 0);
      segments.forEach((s, i) => { const y = s.elBottom; const sm = stackMembers.find((q) => y >= q.y0 - 1e-9 && y < q.y1 - 1e-9) || stackMembers[0]; const f3 = fa.station("C", sm.id, Math.max(0, y - sm.y0));
        mom[i] = Math.hypot(f3[4], f3[5]); shr[i] = Math.hypot(f3[1], f3[2]);
        ax[i] = sets.reduce((a, st) => a + (st.el > y + 1e-9 ? st.guys.reduce((b, q) => b + T[guys.indexOf(q)] * st.sin, 0) : 0), 0); });
      let defl = 0, deflEl = 0; for (let k = 0; k < stackNodes.length; k++) { const u = fa.disp("C", stackNodes[k]); const h = Math.hypot(u[0], u[2]); if (h > defl) { defl = h; deflEl = els[k]; } }
      const uTop = fa.disp("C", stackNodes[stackNodes.length - 1]);
      const rb = fa.results.get("C").reactions.get(stackNodes[0]);
      return { spec, T, mom, shr, ax, defl, deflEl, topDefl: Math.hypot(uTop[0], uTop[2]), base: rb, iterations: it + 1, converged: err < 0.5 + 1e-4 * Math.max(...T), fa, kts: guys.map((q, a) => guyTangent(q, T[a])), geoN };
    };
    // erection tension: a set value, or the cl 11.6 share of the calculated maximum wind tension (fixed-point)
    const windSpecs = (set, hot) => dirs.map((deg) => ({ wind: { deg, set }, hot, live: false }));
    const setT0 = (vals) => sets.forEach((st, li) => st.guys.forEach((q) => { q.T0 = vals[li]; }));
    const maxWindT = (res) => sets.map((st) => Math.max(...res.map((r) => Math.max(...st.guys.map((q) => r.T[guys.indexOf(q)])))));
    let pretIter = 0, coldS;
    if (G.pretensionKg > 0) { setT0(sets.map(() => G.pretensionKg)); coldS = windSpecs("S", false).map(solve); }
    else {
      const pct = Math.max(1, G.pretensionPct) / 100; let cur = sets.map((st) => 0.05 * st.rope.Fmin); let damp = 1, prevCh = 1e9;
      for (pretIter = 0; pretIter < 40; pretIter++) { setT0(cur); coldS = windSpecs("S", false).map(solve); const mx = maxWindT(coldS); const nxt = mx.map((v) => pct * v);
        const ch = Math.max(...nxt.map((v, i) => Math.abs(v - cur[i]) / Math.max(v, 1)));
        // direct substitution settles in a few passes; fall back to averaging if the change stops shrinking
        if (ch > 0.7 * prevCh) damp = 0.5; prevCh = ch; cur = nxt.map((v, i) => damp * v + (1 - damp) * cur[i]); if (ch < 3e-4) break; }
      setT0(cur); coldS = windSpecs("S", false).map(solve);
    }
    const hasG = stackWind.G && stackWind.G.some((v) => v > 0);
    const runs = [...coldS, ...windSpecs("S", true).map(solve), ...(hasG ? [...windSpecs("G", false).map(solve), ...windSpecs("G", true).map(solve)] : [])];
    const still = [solve({ wind: null, hot: false, live: true }), solve({ wind: null, hot: true, live: true })];
    const envField = (set) => { const rs = runs.filter((r) => r.spec.wind.set === set); return { moment: segments.map((_, i) => Math.max(...rs.map((r) => r.mom[i]))), shear: segments.map((_, i) => Math.max(...rs.map((r) => r.shr[i]))) }; };
    const fieldS = envField("S"), fieldG = hasG ? envField("G") : fieldS;
    const all = [...runs, ...still];
    const guyAxial = segments.map((_, i) => Math.max(...all.map((r) => r.ax[i])));
    // linearised frame at the erection state: frequencies and the response spectrum
    const ref = still[0]; const fa0 = frameAnalyse(model(guys.map((q) => guyTangent(q, q.T0))), ref.geoN ? { geoN: ref.geoN } : {});
    fa0.run({ id: "DL", member: deadLoads(), nodal: [] }); fa0.run({ id: "LL", member: liveLoads(), nodal: [] });
    const Fdl = fa0.results.get("DL").applied; const mass = new Map(); fa0.ids.forEach((id, k) => { const w = Math.abs(Fdl[k * 6 + 1]); if (w) mass.set(id, w / grav); });
    for (const st of sets) mass.set(st.node, (mass.get(st.node) || 0) + st.guys.length * st.rope.w * st.L / 2 / grav);   // half of each rope rides on the stack
    const ms = fa0.modes(mass, 6, 60, [0, 2]);
    const modes = ms.map((m) => ({ frequency: m.frequency, period: m.period }));
    let fieldEQ = null, seismic = null, eqT = guys.map(() => 0);
    if (seisParams && seisParams.Z > 0) {
      const seis = towerSeismic(input, { T: { seismicLiveFraction: 0, seismicModes: 12, responseReductionR: input.assumptions.responseReductionR ?? 2 }, legBase: guys.map((q) => q.j), stackNodes }, fa0, seisParams);
      if (seis) { const mom = segments.map(() => 0), shr = segments.map(() => 0);
        segments.forEach((s, i) => { const y = s.elBottom; const sm = stackMembers.find((q) => y >= q.y0 - 1e-9 && y < q.y1 - 1e-9) || stackMembers[0]; for (const d of ["EX", "EZ"]) { const f3 = seis.station[d](sm.id, Math.max(0, y - sm.y0)); mom[i] = Math.max(mom[i], Math.hypot(f3[4], f3[5])); shr[i] = Math.max(shr[i], Math.hypot(f3[1], f3[2])); } });
        fieldEQ = { moment: mom, shear: shr }; seismic = seis.summary;
        eqT = guys.map((q) => Math.max(Math.abs(seis.station.EX(q.id, 0)[0]), Math.abs(seis.station.EZ(q.id, 0)[0]))); }
    }
    // results per set
    const label = (r) => r.spec.wind ? `Wind ${r.spec.wind.deg}° (${r.spec.wind.set === "S" ? "3 s gust" : "gust factor"})${r.spec.hot ? ", hot" : ", cold"}` : `No wind${r.spec.hot ? ", hot" : ", cold"}`;
    const setRows = sets.map((st) => {
      let Tmax = 0, cmax = "", Tmin = 1e99; for (const r of all) for (const q of st.guys) { const v = r.T[guys.indexOf(q)]; if (v > Tmax) { Tmax = v; cmax = label(r); } Tmin = Math.min(Tmin, v); }
      const TwCold = Math.max(...coldS.map((r) => Math.max(...st.guys.map((q) => r.T[guys.indexOf(q)]))));
      const Teq = st.guys[0].T0 + Math.max(...st.guys.map((q) => eqT[guys.indexOf(q)]));
      // the solve gives the tension on the chord (mid-length); the top end carries half the rope weight over the rise more
      const dTop = st.rope.w * (st.el - G.anchorEl) / 2;
      const Tdes = Math.max(Tmax, Teq) + dTop, cdes = Teq > Tmax ? "Seismic (response spectrum) + erection tension" : cmax;
      const cap = st.rope.Fmin * st.rope.kc / G.fos, T0 = st.guys[0].T0, hotT = Math.max(...st.guys.map((q) => still[1].T[guys.indexOf(q)]));
      const pct = TwCold > 0 ? T0 / TwCold * 100 : 0;
      const sagErect = st.rope.w * st.cos * st.L * st.L / (8 * T0);
      const checks = [
        { what: "Rope tension", value: Tdes, limit: cap, unit: "kg", ok: Tdes <= cap + 1e-6, clause: "IS 6533-2 cl 7.13", ratio: Tdes / cap },
        { what: "Erection tension, % of the maximum wind tension", value: pct, limit: "15 to 30", unit: "%", ok: pct >= 15 - 0.05 && pct <= 30 + 0.05, clause: "IS 6533-2 cl 11.6" },
        { what: "Guy angle to the horizontal", value: st.angleDeg, limit: 60, unit: "°", ok: st.angleDeg <= 60 + 1e-6, clause: "IS 6533-2 cl 10.11.1" },
        { what: "Guys in the set", value: n, limit: 3, unit: "nos", ok: n >= 3, clause: "IS 6533-2 cl 10.11.1" }
      ];
      return { level: st.el, radius: st.radius, L: st.L, angleDeg: st.angleDeg, n, rope: st.rope, T0, T0pctBreak: T0 / st.rope.Fmin * 100, erectPct: pct, sagErect, Tmax, TmaxCase: cmax, Thot: hotT, Teq, Tdes, TdesCase: cdes, Tmin, slack: Tmin < 0.02 * T0, TwCold,
        capacity: cap, ratio: Tdes / cap, fosActual: st.rope.Fmin * st.rope.kc / Tdes, fittingMbl: G.fos * Tdes, topExtra: dTop, belowTop: H - st.el, anchor: { tension: Tdes, horizontal: Tdes * st.cos, uplift: Tdes * st.sin, combo: cdes },
        checks, status: checks.every((c3) => c3.ok) ? "PASS" : "CHECK" };
    });
    const caseRows = all.map((r) => ({ name: label(r), wind: r.spec.wind, hot: r.spec.hot, tensions: sets.map((st) => st.guys.map((q) => r.T[guys.indexOf(q)])), topDeflCm: r.topDefl * 100, maxDeflCm: r.defl * 100, maxDeflEl: r.deflEl, baseMoment: r.mom[r.mom.length - 1], baseShear: r.shr[r.shr.length - 1], baseV: r.base[1], guyAxialBase: r.ax[r.ax.length - 1], iterations: r.iterations, converged: r.converged }));
    const topDeflectionCm = Math.max(...runs.map((r) => r.defl)) * 100;
    const notConverged = all.filter((r) => !r.converged).length;
    const baseEnv = { vertical: Math.max(...all.map((r) => r.base[1])), verticalMin: Math.min(...all.map((r) => r.base[1])), shear: Math.max(...runs.map((r) => Math.hypot(r.base[0], r.base[2]))), moment: Math.max(...runs.map((r) => r.mom[r.mom.length - 1])) };
    const layout = { plan: guys.map((q) => ({ set: q.set, k: q.k, azDeg: q.azDeg, top: nodes.get(q.i), anchor: nodes.get(q.j) })), dirs };
    const status = setRows.some((r) => r.status === "CHECK") || notConverged ? "CHECK" : "PASS";
    return { config: G, sets: setRows, cases: caseRows, fieldS, fieldG, fieldEQ, seismic, guyAxial, topDeflectionCm, modes, modesAcross: modes.map((m) => ({ ...m, stackShare: 1 })), baseEnv, layout, dTshell, pretIter, notConverged, status,
      nodes: nodes.size, members: stackMembers.length + guys.length, solves: all.length, ms: Date.now() - t0, refFa: { fa: fa0, stackNodes, stackMembers, mass } };
  }
  // src/engine/validation.ts
  var f = (severity, id, title, detail, where, clause) => ({ id, severity, title, detail, where, clause });
  var round2 = (v, d = 1) => Number(v.toFixed(d));
  function validate(r) {
    const out = [];
    const i = r.input;
    const g = i.geometry;
    const H = g.totalHeight;
    if (r.designMethod === "LS") out.push(f("info", "method-LS", "Limit-state design method selected",
      "Foundation bolts, base / top / anchor plates, gussets, concrete bearing and bond, cone breakout and shell flange joints are checked on factored loads (IS 800:2007 Table 4) against IS 800:2007 design strengths. The shell stability check (IS 6533-2 cl 9.1.1), deflection, frequency, footing stability and lifting lugs keep their working-stress / code basis. Anchor bolts and embedment come out lighter than under working stress because IS 800:2007 carries a lower overall factor of safety on bolts than the 1.5 on bolt moment used in the reference reports; the 1.5 is not applied again in limit state (assumption lsBoltMomentFactor = 1).",
      "Design method", "IS 800:2007 cl 10.3, 8.2, 7.1.2; IS 456:2000 cl 26.2.1.1, 34.4"));
    if (r.guyed) {
      const gy = r.guyed, Gc = gy.config;
      out.push(f("advice", "guyed-scope", "Guyed stack: what the tool covers",
        `Stack and ${gy.sets.length} set(s) of ${Gc.guysPerSet} guys analysed together as a non-linear model (${gy.nodes} nodes, ${gy.solves} load cases: ${gy.layout.dirs.length} wind directions, 3 s gust and gust factor, guys cold and with the shell at ${r.input.materials.shellDesignTemp ?? 250} \u00B0C, plus no wind). Each rope carries tension only and its sag is included; the stack carries the vertical pull of the guys and the second-order (P-delta) moments. ` +
        `Not designed by the tool: the guy band and lugs on the shell, shackles, rigging screws and thimbles (their required minimum breaking load is listed), the anchor blocks (loads listed for the client), and the erection sequence. With a ${Gc.stackBase} base the stack ${Gc.stackBase === "pinned" ? "cannot stand without its guys: it needs temporary guys or a crane until all ropes are tensioned" : "must be checked as a free-standing stack for the erection wind until the ropes are tensioned"}. Fatigue under vortex shedding is not evaluated for a guyed stack in this version. Rope area, breaking force and modulus are the nominal values of EN 1993-1-11 Annex C / Table 3.1; confirm them against the rope maker's certificate to IS 2266.`,
        "Guys", "IS 6533 (Part 2):1989 cl 5.7, 7.13, 10.11.1, 11.6; EN 1993-1-11:2006"));
      if (gy.notConverged) out.push(f("error", "guyed-converge", "Guy analysis did not converge", `${gy.notConverged} load case(s) did not settle. Raise the erection tension or the rope size; a very slack guy system has no stable solution.`, "Guys", "non-linear analysis"));
      for (const st of gy.sets) {
        const bad = st.checks.filter((c3) => !c3.ok);
        out.push(f(bad.length ? "error" : "info", "guyed-set", bad.length ? `Guys at ${round2(st.level, 2)} m fail: ${bad.map((c3) => c3.what.toLowerCase()).join(", ")}` : `Guys at ${round2(st.level, 2)} m pass (rope ratio ${round2(st.ratio, 2)})`,
          `${st.n} x ${st.rope.d} mm ${st.rope.label}, grade ${Gc.ropeGrade}, ${round2(st.L, 2)} m long at ${round2(st.angleDeg, 1)}\u00B0 to the horizontal, anchors on a ${round2(st.radius, 2)} m radius. Minimum breaking force ${round2(st.rope.Fmin, 0)} kg; with the termination factor ${st.rope.kc} and a factor of safety of ${Gc.fos} the rope may carry ${round2(st.capacity, 0)} kg. Largest tension ${round2(st.Tdes, 0)} kg (${st.TdesCase}); actual factor of safety ${round2(st.fosActual, 2)}. Erection tension ${round2(st.T0, 0)} kg per guy = ${round2(st.erectPct, 1)} % of the largest wind tension with the guys cold (${round2(st.TwCold, 0)} kg); the limits are 15 to 30 %. With the shell hot and no wind the tension is ${round2(st.Thot, 0)} kg.` +
          (bad.length ? " Failing: " + bad.map((c3) => `${c3.what} ${round2(c3.value, 1)} ${c3.unit} against ${typeof c3.limit === "number" ? round2(c3.limit, 1) : c3.limit} ${c3.unit} (${c3.clause})`).join("; ") + "." : ""), "Guys", "IS 6533 (Part 2):1989 cl 7.13, 7.13.1, 10.11.1, 11.6"));
        if (st.belowTop < 3 - 1e-9) out.push(f("advice", "guyed-top", `Guys at ${round2(st.level, 2)} m are ${round2(st.belowTop, 2)} m below the outlet`, "A distance of at least 3 m below the outlet is recommended, to keep the ropes out of the flue gas.", "Guys", "IS 6533 (Part 2):1989 cl 10.11.1"));
        if (st.Thot > 1.5 * st.T0) out.push(f("advice", "guyed-hot", `Guys at ${round2(st.level, 2)} m tighten from ${round2(st.T0, 0)} to ${round2(st.Thot, 0)} kg when the stack is hot`, `The shell grows ${round2(12e-6 * gy.dTshell * st.level * 1e3, 0)} mm at this level between ${Gc.erectionTemp} \u00B0C and the design temperature, and stretches the ropes. The hot cases are included in the rope and shell checks. Set the erection tension with the stack cold; do not re-tension with the stack hot.`, "Guys", "IS 6533 (Part 2):1989 cl 7.13.1"));
      }
    }
    if (r.tower && r.tower.editLog && (r.tower.editLog.removed || r.tower.editLog.resized || r.tower.editLog.added || r.tower.editLog.unmatched.length)) {
      const eg = r.tower.editLog;
      out.push(f(eg.unmatched.length ? "warning" : "info", "tower-edits", `Tower edited member by member: ${eg.removed} removed, ${eg.resized} resized, ${eg.added} added`,
        "These changes were made in the 3D builder on top of the tower generated from the Tower tab. The analysis, member checks, joints, weights, drawings and STAAD file use the edited tower. Wind on an added member is counted when both its ends lie on one face." +
        (eg.unmatched.length ? ` ${eg.unmatched.length} edit(s) could not be placed because the tower geometry was changed afterwards; clear the edits or redo them in the 3D builder.` : ""), "Supporting structure", "3D builder"));
    }
    if (r.tower) {
      const tw = r.tower, T = tw.config, m = tw.method;
      out.push(f("advice", "tower-detailing", "Confirm on the drawings", "Every check in the tool is on a structurally supported basis, and the bolted connections are now detailed (pitch, edge and end distances, gauge, gussets, knife plates, welds). Still to confirm on the drawings: the final gusset shapes and the guide arrangement (the tool sizes a pin-in-slot guide). Pedestals and the concrete footing are by the client from the support reactions. Analysis validated against two STAAD jobs (Ankleshwar, Chakan).", "Supporting structure"));
      const TD = r.towerDesign;
      if (TD) {
        const lp = TD.legPlates.worst;
        if (lp) out.push(f(lp.ratio > 1 ? "error" : "info", "tower-legplate", lp.ratio > 1 ? `Leg base plate fails: ratio ${round2(lp.ratio, 2)}` : `Leg base plates ${TD.legPlates.B} x ${TD.legPlates.B} x ${TD.legPlates.t} mm pass (ratio ${round2(lp.ratio, 2)})`, `Worst leg ${lp.leg + 1} in ${lp.combo}: bearing ${round2(lp.w, 1)} of ${round2(lp.bearAll, 1)} kg/cm2; plate needs ${round2(lp.tReq, 1)} mm (compression ${round2(lp.tsComp, 1)}, bolt pull ${round2(lp.tsUpl, 1)}); weld ${round2(lp.fw, 0)} of ${round2(lp.fwd, 0)} kg/cm2 for a ${TD.legPlates.weld} mm fillet.`, "Supporting structure", "IS 800:2007 cl 7.4.1, 7.4.3.1, 10.5.7.1.1"));
        const jw = TD.joints.worst;
        const SV = TD.service;
        if (SV) {
          for (const x of SV.flagged) out.push(f("error", "tower-service", `${x.what}: ${x.value}`, `Limit: ${x.limit}. ${x.note}`, "Supporting structure", x.clause));
          if (!SV.flagged.length) out.push(f("info", "tower-service", "Tower serviceability and code minimums pass", SV.rows.map((x) => `${x.what}: ${x.value}`).join("; ") + ".", "Supporting structure", "IS 6533 (Part 2):1989 cl 6.2, 7.3.3, 7.4; IS 800:2007 Table 6, cl 8.2.1; IS 875 (Part 2):1987 cl 5.1"));
        }
        const LY = TD.layout;
        if (LY) for (const x of LY.flagged) out.push(f(x.level === "error" ? "error" : x.level === "warning" ? "warning" : "advice", "tower-layout", `Layout: ${x.what.toLowerCase()} ${x.value}`, `${x.note} Guide: ${x.guide}.`, "Supporting structure", x.basis));
        const GT = TD.guides;
        if (GT && GT.rows.length) {
          const top = GT.rows.reduce((a, x) => (x.dv > a.dv ? x : a), GT.rows[0]);
          out.push(f(GT.status === "CHECK" ? "error" : "advice", "tower-guides", GT.status === "CHECK" ? "Tie guide fails" : `Tie guides must let the stack slide ${round2(top.dv, 0)} mm at the top tie`,
            `The stack grows ${GT.rows.map((x) => `${round2(x.dv, 0)} mm at ${x.level} m`).join(", ")} between ${GT.erectionTemp} \u00B0C and ${GT.shellTemp} \u00B0C. Each strut must slide vertically on the stack (the analysis releases it there): guide slot ${GT.rows.map((x) => x.slot).join(" / ")} mm long. A strut bolted solid to the collar would restrain this growth.` + (GT.status === "CHECK" ? " Failing: " + GT.rows.filter((x) => x.status === "CHECK").map((x) => `${x.level} m: ` + x.checks.filter((c) => !c.ok).map((c) => c.what).join(", ")).join("; ") + "." : ""), "Supporting structure", "IS 800:2007 cl 2.2.4.1(e), 10.3.3, 10.3.4, 10.5.7.1.1"));
        }
        const DT = TD.details;
        if (DT) {
          const badD = DT.rows.filter((x) => x.status === "CHECK");
          out.push(f(badD.length ? "error" : "info", "tower-details", badD.length ? `Connection detailing fails: ${badD.map((x) => `${x.key} ${x.section}`).join(", ")}` : "Connection detailing passes",
            badD.length ? badD.map((x) => `${x.key} ${x.section} with ${x.n} x M${x.d}: ` + x.checks.filter((c) => !c.ok).map((c) => `${c.what} ${c.value} ${c.unit} against ${round2(c.limit, 1)} ${c.unit} (${c.clause})`).join("; ")).join(". ") + ". Use a smaller bolt, a wider angle leg or a larger section; see Connection detailing on the Tower sheet."
              : DT.rows.map((x) => `${x.key} ${x.section}: ${x.n} x M${x.d}, pitch ${x.p}, end ${x.e}` + (x.g ? `, gauge ${x.g}` : "") + (x.gusset ? `, gusset ${x.gusset.L} x ${x.gusset.W} x ${x.gusset.t}` : "")).join("; ") + ".", "Supporting structure", "IS 800:2007 cl 10.2, 6.4.1, 10.5"));
        }
        if (jw) out.push(f(jw.ratio > 1 ? "error" : "info", "tower-joints", jw.ratio > 1 ? `Bolted joints fail: ${TD.joints.rows.filter((x) => x.ratio > 1).map((x) => `${x.key} ${round2(x.ratio, 2)}`).join(", ")}` : `Bolted joints pass (worst ${jw.key} ${round2(jw.ratio, 2)})`, TD.joints.rows.map((x) => `${x.key}: ${x.n} x M${x.d} ${x.grade}${x.t ? ` on ${x.t} mm gusset` : ""}, ratio ${round2(x.ratio, 2)}`).join("; ") + ".", "Supporting structure", "IS 800:2007 cl 10.3.3, 10.3.4, 10.3.6"));
        const cw = TD.collars.worst;
        if (cw) out.push(f(cw.ratio > 1 ? "error" : "info", "tower-collars", cw.ratio > 1 ? `Tie collar fails at ${round2(cw.level, 2)} m: ratio ${round2(cw.ratio, 2)}` : `Tie collars ${TD.collars.b} x ${TD.collars.t} mm pass (ratio ${round2(cw.ratio, 3)})`, `Largest strut force ${round2(cw.Pmax, 0)} kg; ring moment ${round2(cw.M, 1)} kg\u00B7m; ring-to-shell weld ${round2(cw.weld, 1)} of ${round2(cw.fwd, 0)} kg/cm2; shell shear ${round2(cw.shell, 1)} kg/cm2.`, "Supporting structure", "Roark thin ring; IS 800:2007 cl 9.3.1.3, 10.5.7.1.1"));
        const rf = TD.raft;
        out.push(f(!rf.ok ? (rf.specified ? "error" : "warning") : rf.specified ? "info" : "advice", "tower-raft", !rf.ok ? `Raft ${round2(rf.L, 2)} x ${round2(rf.L, 2)} x ${rf.Dmm} mm does not pass` : `Raft ${round2(rf.L, 2)} x ${round2(rf.L, 2)} m x ${rf.Dmm} mm under the tower and stack`, `Soil ${round2(rf.soil.q, 1)} kPa${rf.specified ? ` of ${rf.sbc}` : " (enter the safe bearing capacity on the Footing tab)"}${rf.soil.full ? "" : ", partial lift-off (effective area)"}; overturning FOS ${round2(rf.soil.fos, 2)}, sliding ${round2(rf.soil.fsl, 2)}; bottom steel \u00D8${rf.dBar} @ ${rf.spB}, top \u00D8${rf.dBar} @ ${rf.spT} each way; one-way shear ${round2(rf.tauV, 3)} of ${round2(rf.tauC, 3)} N/mm2; punching ${round2(rf.tauP, 3)} of ${round2(rf.tauPall, 3)}; anchor bond ${round2(rf.Ld, 0)} of ${round2(rf.Lavail, 0)} mm. Replaces the stack-alone pad and overturning checks.`, "Footing", "IS 456:2000 cl 20.1, 20.2, 31.6.3.1, 26.2.1.1, Annex G"));
      }
      if (r.across.tied) { const bad = r.across.modeScreen.filter((m) => m.stackMode && m.inBand); out.push(f(bad.length ? "warning" : "info", "tower-vortex", bad.length ? `Vortex shedding: ${bad.length} stack mode(s) in the dangerous band` : "No stack mode in the vortex danger band", bad.length ? bad.map((m) => `${round2(m.frequency, 2)} Hz (${m.base || "fixed"} base, stack share ${round2(m.stackShare * 100, 0)} %), Vcr ${round2(m.Vcr, 1)} m/s`).join("; ") + `; band ${round2(r.across.dangerLow, 1)}\u2013${round2(r.across.dangerHigh, 1)} m/s. These are mostly the stack spans between ties. Inside a tower, strakes clash with the tie collars, struts and ladder cages, so the better fix is usually another tie level (or a closer tie spacing) to lift the span frequency above the band; otherwise fit strakes over the spans that move, cut back at every collar (the tool fits the upper third).` : `Every stack mode's critical speed (5 D f) lies outside ${round2(r.across.dangerLow, 1)}\u2013${round2(r.across.dangerHigh, 1)} m/s.`, "Wind", "IS 6533 (Part 2) cl 8.4, Annex A")); }
      if (r.tower.pDelta) out.push(f("info", "tower-pdelta", "Second-order (P-delta) analysis included", `Wind cases solved with the geometric stiffness of the gravity axial forces. Amplification of the tower top deflection ${round2(r.tower.pDelta.ampTowerTop, 3)}, stack top ${round2(r.tower.pDelta.ampStackTop, 3)}, leg reactions ${round2(r.tower.pDelta.ampLegReaction, 3)}. Member moments already include it; member checks keep the IS 800 interaction factors of cl 9.3.2.2.`, "Supporting structure", "IS 800:2007 cl 4.4.3.1(b), Annex B"));
      if (r.tower.envelope) out.push(f("info", "tower-envelope", "Stack base designed for fixed and pinned", `The frame was solved twice. Fixed base: stack base moment ${round2(r.tower.envelope.fixed.stackBaseMoment, 0)} kg\u00B7m, worst member ratio ${round2(r.tower.envelope.fixed.worst, 3)}. Pinned base: stack top deflection ${round2(r.tower.envelope.pinned.topDeflectionCm, 2)} cm, f1 ${round2(r.tower.envelope.pinned.f1, 3)} Hz, worst member ratio ${round2(r.tower.envelope.pinned.worst, 3)}. Every member, the shell, the legs and the bolts use the worse of the two; gust and vortex checks use the lower frequency.`, "Supporting structure"));
      const worstM = m === "LS" ? tw.worstLS : tw.worstWS, wr = worstM ? (m === "LS" ? worstM.ls : worstM.ws) : null;
      out.push(f("info", "tower-model", "Structurally supported stack: 3D frame analysis", `Stack and ${tw.geometry.tapered ? round2(T.baseWidth, 2) + " m to " + round2(tw.geometry.Wtop, 2) + " m tapered" : round2(T.baseWidth, 2) + " m"} ${tw.geometry.tri ? "three-leg (equilateral triangular)" : "square"} tower analysed as one frame (${tw.nodes} nodes, ${tw.members} members), 8 wind directions including wind onto a ${tw.geometry.tri ? "leg" : "corner"}. The stack's wind moments and shears, its top deflection and the first frequency come from this model instead of the free-standing cantilever.`, "Supporting structure", "IS 875 (Part 3):2015 cl 7.4.3.5; IS 800:2007"));
      if (wr && wr.ratio > 1) out.push(f("error", "tower-member", `Tower member over-stressed: ratio ${round2(wr.ratio, 2)}`, `${worstM.group} member ${worstM.id} (${worstM.section}) in ${wr.comboName}, clause ${wr.clause}. ${tw.memberRows.filter((x) => x.design.ratio > 1).length} member(s) exceed 1.0.`, "Supporting structure", m === "LS" ? "IS 800:2007 Sections 7-9" : "IS 800:2007 Section 11"));
      if (tw.slenderFails.length) out.push(f("error", "tower-slender", `${tw.slenderFails.length} member(s) exceed the slenderness limit`, `Worst KL/r ${round2(Math.max(...tw.slenderFails.map((x) => x.KLr)), 1)} (${tw.slenderFails[0].group}). Limit 180 where the member is in compression under dead + imposed load, 250 where compression comes only from wind. Effective length factor K = ${T.kFactor}; cl 7.2.4 allows 0.7 to 1.0 for members of braced frames.`, "Supporting structure", "IS 800:2007 cl 3.8, Table 3"));
      if ((tw.bolts.worst?.ratio ?? 0) > 1) out.push(f("error", "tower-bolts", "Leg anchor bolts over-stressed", `Interaction ${round2(tw.bolts.worst.ratio, 2)} in ${tw.bolts.worst.name}.`, "Supporting structure", "IS 800:2007 cl 11.6.2.5 / 10.3.6"));
      const isCorner = (x) => /^S-S(45|135|225|315)[ab](-[FP])?$/.test(x.id); const face = tw.wsReactions.filter((x) => !isCorner(x)); const corner = tw.wsReactions.filter(isCorner);
      const maxC = (rows) => Math.max(...rows.flatMap((x) => x.legs.map((l) => l[1])));
      if (corner.length && maxC(corner) > 1.05 * maxC(face)) out.push(f("warning", "tower-corner", "Wind onto a corner governs the legs", `Largest leg compression ${Math.round(maxC(corner))} kg with wind onto a corner against ${Math.round(maxC(face))} kg with wind onto a face. A design checked for face wind only would miss this.`, "Supporting structure", "IS 875 (Part 3):2015 cl 7.4.3.5, Table 34"));
      out.push(f(T.fy > 2141 + 1 ? "warning" : "info", "tower-fy", `Tower tube yield strength taken as ${T.fy} kg/cm2 (${round2(T.fy / 10.1972, 0)} MPa)`, T.fy > 2141 + 1 ? "Above 210 MPa. IS 1239 (Part 1) gives a minimum tensile strength (320 MPa) but no yield strength, and IS 800 cl 2.2.3 allows other steels only with suitably modified design strengths backed by mill test results (cl 2.2.3.1). Use this value only with mill certificates or tubes bought to IS 1161." : "210 MPa: IS 1239 gives no yield strength, so the tubes are taken at IS 1161 grade YSt 210 (fu 330 MPa, matching IS 1239's 320 MPa). Use a higher value only with mill certificates or tubes bought to IS 1161.", "Supporting structure", "IS 1239 (Part 1):2004 cl 14.1; IS 800:2007 cl 2.2.3; IS 1161"));
      if (tw.seismic) {
        const sz = tw.seismic;
        out.push(f("info", "tower-seismic", "Seismic by response spectrum on the stack + tower frame", `${sz.nModes} modes, SRSS, plus the missing-mass residual at zero period. R = ${sz.R} (braced frame), I = ${sz.I}, Z = ${sz.Z}, seismic weight ${Math.round(sz.seismicWeight)} kg (dead + ${Math.round(sz.liveFraction * 100)} % imposed). Base shear ${Math.round(sz.baseShearX)} kg (x) / ${Math.round(sz.baseShearZ)} kg (z). The stack's seismic moments for the shell, flanges and base come from this analysis.`, "Supporting structure", "IS 1893 (Part 1):2016 cl 7.7.5; Table 9"));
        if (Math.min(sz.participationX, sz.participationZ) < 0.9) out.push(f("advice", "tower-mass", `Modal mass participation ${Math.round(Math.min(sz.participationX, sz.participationZ) * 100)} %`, "Below 90 % in the modes computed; the missing mass is added as a rigid residual at Sa/g = 1, as IS 1893 allows.", "Supporting structure", "IS 1893 (Part 1):2016 cl 7.7.5.2"));
        if (sz.legacyEdition) out.push(f("warning", "tower-seis-edition", "Tower seismic uses the IS 1893:2002/2016 spectrum", "IS 1893:1984 is selected for the stack; the supporting tower is analysed with the current spectrum and R from Table 9.", "Supporting structure"));
      } else out.push(f("warning", "tower-seismic", "Seismic not analysed for the supporting tower", "No seismic zone factor available.", "Supporting structure", "IS 1893"));
      if (tw.modes[0].frequency < 1) out.push(f("warning", "tower-dynamic", `First frequency ${round2(tw.modes[0].frequency, 2)} Hz is below 1 Hz`, "Structures below 1 Hz must be examined for dynamic wind effects. The tower is analysed with static (3 s gust) wind only.", "Supporting structure", "IS 875 (Part 3):2015 cl 9.1"));
      if (tw.zones.some((z) => z.phiOutside)) out.push(f("warning", "tower-phi", "Solidity ratio above 0.5", "Table 34 stops at 0.5; the last row has been used.", "Supporting structure", "IS 875 (Part 3):2015 Table 34"));
      if (tw.members && JSON.stringify(T).includes("ISMC")) out.push(f("advice", "tower-channel", "Strut channel properties to confirm", "Channel struts use SP 6 section properties; confirm against the purchase standard. Channels are checked with buckling class c.", "Supporting structure"));
      if (tw.config.uniformDiameter ?? true) out.push(f("info", "tower-uniform", "Uniform stack diameter (no flare)", `Structurally supported: the stack is one cylinder, ID ${g.topId} mm from base to top. The flare inputs on the Geometry tab are not used.`, "Supporting structure"));
      const acc = tw.access, lp = tw.geometry.ladderPos;
      if (lp === "outside") out.push(f("info", "tower-ladder", "Cat ladder on the tower, outside", `The ladder runs outside the tower face from ground to the top platform (EL ${round2(tw.geometry.top, 2)} m). Its weight and wind act on the two legs of that face; the stack ladder inputs on the Geometry tab are not used.`, "Supporting structure"));
      if (lp === "inside" && acc) out.push(f("info", "tower-ladder", "Cat ladders inside the tower, switching sides at each deck", acc.flights.map((fl) => `Flight ${fl.index}: ${round2(fl.y0, 2)} to ${round2(fl.y1, 2)} m, ${fl.side} front bay, hatch ${round2(fl.hatch.x1 - fl.hatch.x0, 2)} x ${round2(fl.hatch.z1 - fl.hatch.z0, 2)} m with guard rail and self-closing gate${fl.hatch.trimmed ? `, ${fl.hatch.trimmed} deck beam(s) trimmed round it` : ""}`).join("; ") + ". Each flight's weight and wind act on the leg at its corner bay.", "Supporting structure"));
      if (lp === "outsideAlternate" && acc) out.push(f("info", "tower-ladder", "Cat ladders outside the tower, alternating faces", acc.flights.map((fl) => `Flight ${fl.index}: ${round2(fl.y0, 2)} to ${round2(fl.y1, 2)} m on the ${fl.side}`).join("; ") + ". The climber steps on and off each deck through a gap in the railing; each flight's weight and wind act on the leg beside it.", "Supporting structure"));
      const wTopT = tw.geometry.Wtop ?? tw.config.baseWidth;
      if (tw.geometry.tapered && tw.config.ladderPosition === "outsideAlternate") out.push(f("warning", "tower-ladder-taper", "Ladders moved inside the tapered tower", "Vertical flights cannot run outside an inclined face, so they are placed inside the tower, in the footprint of the tower top. For a ladder on the outside choose the single outside ladder: it follows the slope of the face.", "Supporting structure", "Geometry"));
      if (tw.geometry.tapered && tw.config.ladderPosition === "outside") out.push(f("advice", "tower-ladder-taper", "Outside ladder follows the inclined face", "On a tapered tower the outside ladder runs up the sloping face (its weight and wind are included). The 3D view still draws it vertical.", "Supporting structure", "Geometry"));
      if (lp === "inside" && wTopT / 2 - tw.config.tieHalfSize < 1.0) out.push(f("error", "tower-ladder-fit", "No room for a caged ladder inside the tower", `Only ${round2(wTopT / 2 - tw.config.tieHalfSize, 2)} m between the legs and the tie frame${tw.geometry.tapered ? " at the tower top" : ""}; a caged ladder needs about 1.0 m. Choose "Outside, alternating faces" for the ladder (Tower tab) or widen the tower.`, "Supporting structure"));
      if (acc && acc.decks) out.push(f("info", "tower-decks", "Platforms are tower decks", `Grating on tower beams, railing on the tower faces: ${(tw.geometry.deckInfo || []).map((d) => `EL ${round2(d.y, 2)} m ${d.type ? d.type.toLowerCase() : "tower deck"} ${d.live} kg/m2`).join("; ")}. Grating ${tw.config.gratingDead} kg/m2 (the deck beams are in the model). The stack carries no platform load.`, "Supporting structure"));
      if (acc && acc.deckMiss.length) out.push(f("error", "tower-deck-level", "Platform not on a tower level", `Platform(s) at ${acc.deckMiss.join(", ")} m do not match a tower horizontal level, so no deck is built there. A platform must sit on the tower beams: move it to a tower level or add a level (Tower tab).`, "Platforms"));
      if (acc) for (const h of acc.headroom.filter((x) => !x.ok)) out.push(f("error", "tower-headroom", `Low headroom above the deck at ${round2(h.deck, 2)} m`, `${round2(h.clear, 2)} m clear to ${h.group} member ${h.member}; ${tw.config.headroomMin} m required. Move the deck or the member above it.`, "Supporting structure", "Assumption: plant-access headroom"));
      if (acc && acc.clashes.length) out.push(f("error", "tower-ladder-clash", "Steel in the ladder path", acc.clashes.map((c3) => c3.member ? `flight ${c3.flight}: ${c3.group} member ${c3.member} at (${c3.at.join(", ")}) m` : `flight ${c3.flight}: ${c3.note}`).slice(0, 8).join("; ") + (acc.clashes.length > 8 ? ` and ${acc.clashes.length - 8} more` : "") + ". Reroute the member or move the ladder bay.", "Supporting structure"));
      if (acc && acc.entry && !acc.entry.ok) out.push(f("error", "tower-entry", "No walk-in entry to the first ladder", `Clear height ${round2(acc.entry.clear, 2)} m through the front face bottom panel (${round2(acc.entry.x0, 2)} to ${round2(acc.entry.x1, 2)} m from the left leg); ${acc.entry.required} m needed. Raise the first tower level to at least ${round2(acc.entry.required + 0.7, 2)} m or set the entry panel to the single diagonal (Tower tab).`, "Supporting structure", "Assumption: walk-in access"));
      if (acc) for (const fl of acc.flights.filter((x) => x.y1 - x.y0 > 20)) out.push(f("warning", "tower-flight", `Ladder flight ${fl.index} is ${round2(fl.y1 - fl.y0, 2)} m long`, "A run over 20 m needs an intermediate landing: add a deck in between.", "Supporting structure", "IS 6533-2 cl.10.10.2.2"));
      if (tw.geometry.top > H + 1e-9) out.push(f("error", "tower-tall", "Tower is taller than the stack", `Top platform at ${round2(tw.geometry.top, 2)} m is above the stack top at ${H} m. Lower the tower levels.`, "Supporting structure"));
      const askedTies = (T.tieLevels || []).map(Number); const usedTies = tw.geometry.ties;
      if (askedTies.some((v) => !usedTies.some((u) => Math.abs(u - v) < 1e-6))) out.push(f("warning", "tower-ties", "Some tie levels were not used", `Tie levels must be horizontal levels and not above the stack top. Entered: ${askedTies.join(", ")} m; used: ${usedTies.join(", ") || "none"} m.`, "Supporting structure"));
      if (!usedTies.length) out.push(f("error", "tower-noties", "The stack is not tied to the tower", "No usable tie level: the stack is analysed as a free cantilever inside the tower.", "Supporting structure"));
      if (tw.weak.length) out.push(f("error", "tower-weak", "Unrestrained degrees of freedom in the tower model", `${tw.weak.length} free degree(s) of freedom had no stiffness.`, "Supporting structure"));
    }
    if (H <= 0) out.push(f("error", "H-zero", "Total height must be greater than zero", "Nothing can be calculated until a height is set.", "Geometry"));
    else if (H < 6) out.push(f("warning", "H-small", `Total height of ${H} m is unusually short`, "Below about 6 m a self-supporting stack is rarely the right form \u2014 check whether a guyed or braced stack is intended.", "Geometry"));
    if (g.flareBottomId < g.topId) {
      out.push(f("error", "flare-inverted", "Flare bottom is narrower than the top", `Bottom ID ${g.flareBottomId} mm is less than top ID ${g.topId} mm, which inverts the taper.`, "Geometry"));
    } else {
      const min = minimumFlareBottomId(i);
      if (g.flareBottomId < min && !(r.tower && (r.tower.config.uniformDiameter ?? true))) {
        out.push(f("warning", "flare-min", "Flare bottom diameter below the code minimum", `${g.flareBottomId} mm against a minimum of ${min} mm derived from the top-plate sizing chain.`, "Geometry", "IS 6533-2 cl.7.2.4(c)"));
      }
    }
    const flareH = r.geometryInfo.flareHeight;
    {
      const coneLen = r.zones.filter((z) => z.type === "cone").reduce((a, z) => a + z.length, 0);
      if (flareH > 0 && Math.abs(coneLen - flareH) > 0.01) out.push(f("error", "flare-cone-mismatch", "Conical zones do not match the flare height", `The conical zones add up to ${round2(coneLen, 2)} m but the flare height is ${round2(flareH, 2)} m. The analysis tapers the shell over ${round2(flareH, 2)} m while the fabrication zones assume ${round2(coneLen, 2)} m, so the drawings and the calculation describe different shells. Make the conical zone lengths add up to the flare height (or set the flare height to ${round2(coneLen, 2)} m).`, "Geometry", "IS 6533-2 cl 7.2.4"));
    }
    if (flareH > H) out.push(f("error", "flare-tall", "Flare height exceeds the total height", `Flare of ${flareH} m in a ${H} m stack leaves no cylindrical section.`, "Geometry"));
    else if (!r.tower && flareH < H / 3 - 1e-6) out.push(f("warning", "flare-third", "Flare height is less than H/3", `${flareH} m against the ${round2(H / 3, 2)} m the clause sets as the lower bound. Auto value would be ${autoFlareHeight(i)} m.`, "Geometry", "IS 6533-2 cl.7.2.4(a)"));
    const baseOd = r.segments[r.segments.length - 1]?.avgOd ?? 0;
    const slenderness = baseOd > 0 ? H * 1e3 / baseOd : 0;
    if (!r.tower && slenderness > 30) out.push(f("advice", "slender", "Very slender stack", `Height-to-base-diameter ratio of ${round2(slenderness, 1)}. Expect deflection and vortex shedding to govern rather than stress.`, "Geometry"));
    if (Math.abs(r.geometryInfo.zoneLengthSum - H) > 1e-6) {
      out.push(f("error", "zone-sum", "Zone lengths do not sum to the total height", `Zones total ${round2(r.geometryInfo.zoneLengthSum, 3)} m against H = ${H} m.`, "Shell zones"));
    }
    const stubs = r.zones.filter((z) => z.length < g.minZoneLength);
    if (stubs.length) {
      out.push(f("warning", "zone-stub", "Very short shell course", `Zone ${stubs.map((z) => `${z.index} (${z.length} m)`).join(", ")} \u2014 shorter than the ${g.minZoneLength} m minimum you set. A stub is awkward to roll and buys an extra circumferential seam for nothing. Reduce the course count for that run, or set the lengths by hand.`, "Shell fabrication zones"));
    }
    for (const z of r.zones) {
      const floor = codeFloorThickness(z.bottomId, i);
      if (z.thickness < floor - 1e-9) {
        out.push(f("error", `t-floor-${z.index}`, `Zone ${z.index} is below the code minimum thickness`, `${z.thickness} mm nominal against a floor of ${floor} mm \u2014 max(6, OD/500), which the corrosion allowance sits inside rather than on top of.`, "Shell zones", "IS 6533-2 cl.7.3.1"));
      } else if (z.thickness < z.governingThickness - 1e-9) {
        const rows = r.stability.filter((row) => row.zoneIndex === z.index);
        const worst2 = rows.length ? rows.reduce((a, b) => b.ratio > a.ratio ? b : a) : null;
        out.push(f(
          "warning",
          `t-gov-${z.index}`,
          `Zone ${z.index} thickness does not satisfy the buckling check`,
          worst2?.diagnosis.note || `${z.thickness} mm fitted; ${z.governingThickness} mm needed to bring utilisation inside the allowable.`,
          "Shell zones",
          "IS 6533-2 Annex C"
        ));
      }
    }
    const thinFlanges = r.flanges.filter((fl) => fl.thickness < 6);
    if (thinFlanges.length) {
      out.push(f("error", "flange-min", "Flange plate below the 6 mm minimum", `Flange ${thinFlanges.map((x) => x.index).join(", ")} at ${thinFlanges.map((x) => x.thickness).join(", ")} mm. The minimum applies to the nominal plate, corrosion allowance included.`, "Shell flange joints", "IS 6533-2 cl.7.3.4"));
    }
    if (r.base.slopingAngleStatus !== "PASS") {
      out.push(f(r.base.slopingAngle < 58 ? "error" : "warning", "chair-angle", "Gusset sloping edge below 60\xB0", `${round2(r.base.slopingAngle, 1)}\xB0 to the horizontal. Raise the chair height or narrow the gusset \u2014 at a fixed 60\xB0 the chair must be at least gusset width \xD7 tan 60\xB0.`, "Base design", "IS 6533-2 cl.10.2"));
    }
    // the cantilever P-delta figures do not describe a tied or guyed stack: those models carry their own second-order analysis
    if (r.tower || r.guyed) { /* nothing */ } else if (r.pDelta && r.pDelta.anyDiverged) {
      out.push(f("error", "pdelta-diverged", "P-delta iteration did not settle", `The second-order iteration did not converge for at least one load case. The vertical load is close to the elastic critical load (P/Pcr about ${round2(r.pDelta.pOverPcr, 2)}). The shell is too slender or too heavy for this analysis; stiffen it before relying on any result.`, "Stability", "Second-order analysis"));
    } else if (r.pDelta && r.pDelta.significant) {
      const w = r.pDelta.rows.find((x) => x.key === "WLG");
      out.push(f(r.pDelta.applied ? "advice" : "warning", "pdelta-significant", r.pDelta.applied ? "P-delta effect is significant (included)" : "P-delta effect is significant and not included", `Second-order effects raise the base moment by ${round2(w ? w.increasePct : 0, 1)} % under wind (P/Pcr about ${round2(r.pDelta.pOverPcr, 3)}). ${r.pDelta.applied ? "It is included in the design moments." : "Switch P-delta on under Assumptions to include it in the design."}`, "Stability", "Second-order analysis"));
    }
    if (r.ovalling && r.ovalling.anyNeeded) {
      const bad = r.ovalling.rows.filter((x) => x.ringsNeeded).map((x) => `zone ${x.index} (t ${round2(x.thicknessMm, 1)} mm against D/300 = ${round2(x.minThicknessMm, 1)} mm)`).join(", ");
      out.push(f("warning", "ovalling", "Stiffening rings required against ovalling", `${bad}. IS 6533 Part 2 cl. A-9: add stiffening rings at the top${r.ovalling.ringsLowerDown ? " and lower down (height exceeds 20 diameters)" : ""}, at most 1500 \xD7 shell thickness apart, with circumferential stiffness at least that of a shell D/200 thick. A ring design is in the Stability section of the report (${round2(r.ovalling.ringWeightKg, 0)} kg of rings, not yet included in the loads).`, "Shell", "IS 6533-2 cl. A-9"));
    }
    if (r.base.geometry.gussetHeight < r.base.minClearGap - 1e-6) {
      out.push(f("warning", "chair-gap", "Clear gap between plates is small", `The gap between base plate and top plate is ${r.base.geometry.gussetHeight} mm against the minimum of ${round2(r.base.minClearGap, 0)} mm set under Base design. Welding and nut access get tight. Raise the chair height or clear the chair-height entry to let it size itself.`, "Base design", "Shop practice (assumed minimum)"));
    }
    if (!r.base.gussetReachesEdge) {
      out.push(f("warning", "chair-reach", "Gussets do not reach the base plate edge", `Gusset width ${r.base.geometry.gussetAvgWidth} mm against an overhang of ${round2((r.base.geometry.basePlateOd - (r.zones[r.zones.length - 1].bottomId + 2 * r.zones[r.zones.length - 1].thickness)) / 2, 0)} mm. The plate is unsupported beyond the gusset.`, "Base design", "IS 6533-2 cl.10.2"));
    }
    if (r.base.skirtAtChairStatus !== "PASS") {
      out.push(f(r.base.skirtUtilisation > 1 ? "error" : "warning", "skirt-chair", "Skirt too thin for local bending at the chair", `Eq 10.59 asks for ${round2(r.base.skirtRequiredAtChair, 2)} mm of sound wall; ${round2(r.base.skirtFitted, 1)} mm is fitted less corrosion allowance. Raising the chair helps only as 1/\u221Ah \u2014 adding gussets is usually the better move, since it cuts both the bolt load and the arc between them.`, "Base design", "B&Y Eq 10.59"));
    }
    if (r.base.geometry.gussetThickness < r.base.gussetRequiredThickness) {
      out.push(f("warning", "gusset-column", "Gusset thinner than the column check requires", `${r.base.geometry.gussetThickness} mm fitted against ${round2(r.base.gussetRequiredThickness, 2)} mm required, corrosion allowance included. No credit is taken for the shell-to-gusset weld.`, "Base design", "Brownell & Young Ch.10"));
    }
    if (r.base.embedmentStatus !== "PASS") {
      out.push(f("error", "bolt-embedment", "Anchor bolt embedment below the required length", `${round2(r.base.embedmentProvided, 0)} mm provided against ${round2(r.base.embedmentRequired, 0)} mm required, the larger of bond ${round2(r.base.embedmentBondRequired, 0)} mm (IS 456:2000 cl 26.2.1) and concrete cone breakout ${round2(r.base.embedmentConeRequired, 0)} mm (ACI 318 Ch 17; IS has no cone provision). Clear the override to let the tool size it, or lengthen the bolt.`, "Base design", "IS 456 cl 26.2.1 / ACI 318 Ch 17"));
    }
    const bg = r.base.geometry;
    const thinParts = [];
    if (bg.basePlateThickness < 8) thinParts.push(`base plate ${bg.basePlateThickness} mm`);
    if (bg.topPlateThickness < 8) thinParts.push(`top plate ${bg.topPlateThickness} mm`);
    if (bg.gussetThickness < 8) thinParts.push(`gusset ${bg.gussetThickness} mm`);
    if (thinParts.length) {
      out.push(f("warning", "support-min", "Supporting steelwork below the 8 mm minimum", `${thinParts.join(", ")}. Steelwork exposed to weather takes 8 mm rather than the 6 mm that applies to the shell.`, "Base design", "IS 6533-2 cl.7.3"));
    }
    const allowance = i.materials.corrosionInternal + i.materials.corrosionExternal;
    for (const z of r.zones) {
      const sound = z.thickness - allowance;
      if (sound <= 0) {
        out.push(f("error", `t-sound-${z.index}`, `Zone ${z.index} has no wall left after corrosion`, `${z.thickness} mm nominal less ${allowance} mm allowance leaves ${round2(sound, 1)} mm to carry load.`, "Shell zones"));
      } else if (sound < 3) {
        out.push(f("warning", `t-thin-${z.index}`, `Zone ${z.index} has a very thin corroded wall`, `${z.thickness} mm nominal less ${allowance} mm allowance leaves ${round2(sound, 1)} mm. The stability check runs on that, not on the plate you buy.`, "Shell zones", "IS 6533-2 Annex C"));
      }
    }
    const hotBolts = r.flanges.filter((fl) => fl.boltRatio > 1);
    if (hotBolts.length) {
      out.push(f("error", "flange-bolt", "Flange bolts are overstressed", `Joint ${hotBolts.map((x) => x.index).join(", ")} at ${hotBolts.map((x) => Math.round(x.boltRatio * 100) + " %").join(", ")} of allowable. Thickening the plate will not help \u2014 increase the bolt count or size.`, "Shell flange joints"));
    }
    const run = g.ladderFromEl - g.ladderToEl;
    if (run < 0) out.push(f("error", "ladder-inverted", "Ladder runs downwards", `From EL ${g.ladderFromEl} m to EL ${g.ladderToEl} m.`, "Geometry"));
    else if (run > 20) {
      const cuts = [g.ladderToEl, ...g.platforms.map((p) => p.el).filter((e) => e > g.ladderToEl && e < g.ladderFromEl), g.ladderFromEl].sort((a, b) => a - b);
      let longest = 0;
      for (let k = 1; k < cuts.length; k++) longest = Math.max(longest, cuts[k] - cuts[k - 1]);
      if (longest > 20) out.push(f("warning", "ladder-long", "Ladder section exceeds 20 m without an intermediate landing", `Longest unbroken section is ${round2(longest, 1)} m (ladder EL ${g.ladderFromEl} to ${g.ladderToEl} m, ${run > 20 ? "total " + round2(run, 1) + " m" : ""}). Add a landing platform inside the ladder range to break it.`, "Geometry", "IS 6533-2 cl.10.10.2.2"));
    }
    const outside = g.platforms.filter((p) => p.el < 0 || p.el > H);
    if (outside.length) out.push(f("error", "plat-range", "Platform outside the stack", `${outside.length} platform(s) at an elevation below 0 or above ${H} m.`, "Platforms"));
    const els = g.platforms.map((p) => p.el);
    if (new Set(els).size !== els.length) out.push(f("warning", "plat-dup", "Two platforms share an elevation", "Their loads and wind areas will both be applied to the same segment.", "Platforms"));
    const ca = allowance;
    if (ca === 0) out.push(f("warning", "ca-zero", "No corrosion allowance", "A flue-gas stack with no allowance on either face is unusual \u2014 confirm the service is genuinely dry and non-corrosive.", "Materials"));
    const ktRef = temperatureFactorKtReference(i.materials.shellDesignTemp);
    if (i.assumptions.ktMode === "manual" && Math.abs(i.assumptions.ktAnnexC - ktRef) > 0.02) {
      const generous = i.assumptions.ktAnnexC > ktRef;
      out.push(f(
        generous ? "warning" : "advice",
        "kt-mismatch",
        `Kt is set by hand${generous ? ", above the code table" : ""}`,
        `Using ${i.assumptions.ktAnnexC} against ${round2(ktRef, 3)} interpolated from Table 4 at ${i.materials.shellDesignTemp} \xB0C \u2014 ${generous ? `${round2((i.assumptions.ktAnnexC / ktRef - 1) * 100, 1)} % more allowable stress than the clause permits` : "more conservative than the clause requires"}. Allowable buckling stress scales directly with this. Switch Kt to "from table" to follow the code.`,
        "Assumptions",
        "IS 6533-2 Annex C Table 4"
      ));
    }
    if (i.materials.shellDesignTemp > 400) out.push(f("warning", "temp-high", "Design temperature beyond the tabulated range", `Table 4 ends at 400 \xB0C; ${i.materials.shellDesignTemp} \xB0C requires creep-range design data.`, "Materials"));
    if (i.materials.steelDensity < 7.6 || i.materials.steelDensity > 8) {
      out.push(f("warning", "density", "Steel density outside the usual range", `${i.materials.steelDensity} g/cc \u2014 structural steel is 7.85.`, "Materials"));
    }
    if (i.wind.basicWindSpeed < 33 || i.wind.basicWindSpeed > 55) {
      out.push(f("warning", "vb-range", "Basic wind speed outside the mapped range", `${i.wind.basicWindSpeed} m/s. IS 875-3 Fig. 1 covers 33 to 55 m/s.`, "Wind", "IS 875-3 Fig. 1"));
    }
    if (![5, 25, 50, 100].includes(i.wind.designLife)) {
      out.push(f("advice", "life-snap", "Design life snapped to the nearest tabulated row", `${i.wind.designLife} years is not a row in Table 1; k\u2081 = ${round2(r.wind.factors.k1, 3)} was taken from the closest.`, "Wind", "IS 875-3 Table 1"));
    }
    {
      const k3v = Number(i.wind.k3 ?? 1);
      if (!(k3v >= 1 && k3v <= 1.36)) out.push(f("error", "k3-range", "Topography factor k3 outside the code range", `k3 = ${k3v}. IS 875-3:2015 cl 6.3.3 gives k3 between 1.0 and 1.36.`, "Wind", "IS 875-3 cl 6.3.3"));
      else if (i.wind.upwindSlopeDeg > 3 && k3v === 1) out.push(f("warning", "k3", "Upwind slope above 3\xB0 but k3 is still 1.0", `Upwind slope of ${i.wind.upwindSlopeDeg}\xB0 exceeds 3\xB0, so k3 must be worked out from IS 875-3 Annex C (hill or escarpment height, slope length and site position) and entered.`, "Wind", "IS 875-3 cl 6.3.3, Annex C"));
      else if (i.wind.upwindSlopeDeg <= 3 && k3v > 1) out.push(f("advice", "k3-flat", "k3 above 1.0 on a flat site", `k3 = ${k3v} is entered but the upwind slope is ${i.wind.upwindSlopeDeg}\xB0. IS 875-3 cl 6.3.3 gives 1.0 at 3\xB0 or less \u2014 the higher value is conservative; record the reason for it.`, "Wind", "IS 875-3 cl 6.3.3"));
    }
    if (i.seismic.zone === "Custom" && (i.seismic.customZ < 0.1 || i.seismic.customZ > 0.36)) {
      out.push(f("warning", "z-range", "Custom zone factor outside the code range", `Z = ${i.seismic.customZ}; the tabulated values run 0.10 to 0.36.`, "Seismic", "IS 1893-1 Table 2"));
    }
    if (i.assumptions.importanceFactorI < 1.5) {
      out.push(f("advice", "imp-factor", "Importance factor below 1.5", `I = ${i.assumptions.importanceFactorI}. Table 9 gives 1.5 for a steel stack.`, "Assumptions", "IS 1893 (Part 4):2015 Table 9"));
    }
    if (i.dynamics.dampingBeta < 0.01 || i.dynamics.dampingBeta > 0.05) {
      out.push(f("warning", "damping", "Damping outside the usual range", `\u03B2 = ${i.dynamics.dampingBeta}. Welded steel is normally 0.02; the gust factor is sensitive to this.`, "Dynamic data"));
    }
    const pair = (d, t, name, where) => {
      if (d > 0 !== t > 0) {
        out.push(f("warning", `${name}-half`, `${name} is only half specified`, `Density ${d} and thickness ${t} \u2014 one is zero and the other is not, so the weight comes out as zero.`, where));
      }
    };
    pair(i.allowances.liningDensity, i.allowances.liningThickness, "Lining", "Unit weights & allowances");
    pair(i.allowances.insulationDensity, i.allowances.insulationThickness, "Insulation", "Unit weights & allowances");
    if (r.across.required && i.allowances.strakeThickness <= 0) {
      out.push(f("error", "strake-t", "Strakes are required but have no thickness", "The across-wind check calls for helical strakes; their weight and wind area are being taken as zero.", "Unit weights & allowances"));
    }
    const assumed = i.assumptions.assumedBasePartsKg;
    const computed = r.base.computedWeight;
    const drift = assumed > 0 ? Math.abs(computed - assumed) / assumed : 1;
    if (drift > 0.2) {
      out.push(f("warning", "base-parts", "Assumed base-parts weight is out of step with the detail", `Assumed ${round2(assumed, 0)} kg; the plates, gussets and bolts as detailed come to ${round2(computed, 0)} kg. This is a fixed point rather than a judgement \u2014 use "Resolve base parts from the detail" under Assumptions to settle it. It feeds the total weight, the frequency and the seismic base shear.`, "Assumptions"));
    }
    if (!r.padFooting.specified) {
      out.push(f("advice", "footing-unspecified", "Concrete footing not yet checked against real soil data", `The overturning check above (FOS ${round2(r.globalStability.fosOverturning, 2)}) uses only the chimney's own steel weight, which cannot resist overturning on its own on a stack this tall. A pad ${round2(r.padFooting.L, 1)} m square \xD7 ${round2(r.padFooting.Dmm, 0)} mm is shown for reference, but the pass/fail check stays inactive until your site's allowable soil bearing capacity is entered under Concrete footing.`, "10b \xB7 Concrete footing"));
    } else if (r.padFooting.status === "CHECK") {
      const p = r.padFooting, reasons = [];
      if (p.fos < p.requiredFos) reasons.push(`FOS ${round2(p.fos, 2)} against ${round2(p.requiredFos, 2)} required`);
      if (p.e > p.kern) reasons.push(`eccentricity ${round2(p.e, 2)} m exceeds the ${round2(p.kern, 2)} m kern limit \u2014 the far edge would see soil tension`);
      if (p.qMax > p.allowableBearingKpa) reasons.push(`peak bearing pressure ${round2(p.qMax, 0)} kPa exceeds the ${round2(p.allowableBearingKpa, 0)} kPa allowable`);
      if (!p.flexOk) reasons.push("pad flexure exceeds the limiting moment of the section");
      if (!p.shearOk) reasons.push(`one-way shear ${round2(p.tauV, 2)} N/mm\xB2 exceeds ${round2(p.tauC, 2)}`);
      if (!p.punchOk) reasons.push(`punching shear ${round2(p.tauPunch, 2)} N/mm\xB2 exceeds ${round2(p.tauPunchAll, 2)}`);
      if (!p.embedOk) reasons.push(`anchor bolt embedment ${round2(p.embedmentMm, 0)} mm does not fit in ${round2(p.embedAvail, 0)} mm of pedestal and pad`);
      if (!p.pedestal.ok) reasons.push("pedestal bending exceeds the limiting moment of the section");
      out.push(f("warning", "footing-fail", "RC pad footing does not clear one or more checks", `${reasons.join("; ")}. Enlarge the pad or pedestal, or leave the sizes at 0 to size them automatically.`, "10b \xB7 Concrete footing"));
    }
    if (r.base.anchorPlateOverrideWasTooSmall) {
      out.push(f("warning", "anchor-plate-floor", "Anchor plate override was too small to be physically meaningful", `The entered side length didn't clear the nut across-flats and left no positive net bearing area once the bolt hole is subtracted. Raised to ${round2(r.base.anchorPlateSide, 0)} mm, the smallest geometrically valid size \u2014 the bearing and bending checks below reflect that corrected size, not the value entered.`, "10 \xB7 Base design"));
    }
    if (r.base.anchorPlateThicknessIsAutoSized) {
      out.push(f("warning", "anchor-plate-thickness-unverified", "Anchor plate thickness is an interpolated estimate, not a verified design value", `${round2(r.base.anchorPlateThickness, 0)} mm is a quadratic interpolation through the only three real, independently documented thicknesses available (25 mm at a 30 mm bolt, 32 mm at a 42 mm bolt, 45 mm at a 56 mm bolt), floored by this tool's own cantilever-plate bending check as a lower bound. That fit matches all three real designs exactly, but three points fit to three unknowns leaves no spare data to confirm it with \u2014 it's the same limitation an earlier linear (two-point) version of this estimate had, and that version was directly disproven by a third real design once it appeared (predicted ~21 mm at a 30 mm bolt; the real design used 25 mm). Reliable within 30-56 mm bolts, unconfirmed further out. Confirm this thickness against a structural engineer's own calculation, a vendor standard, or more reference designs before fabrication.`, "10 \xB7 Base design"));
    }
    if (r.base.anchorPlateBearingStatus === "CHECK" || r.base.anchorPlateBendingStatus === "CHECK") {
      out.push(f("warning", "anchor-plate-check", "Anchor plate does not clear its own bearing or bending check", `Bearing ${round2(r.base.anchorPlateBearingStress, 1)} vs ${round2(r.base.anchorPlateBearingAllowable, 1)} kg/cm\xB2, bending ${round2(r.base.anchorPlateBendingStress, 1)} vs ${round2(r.base.allowableBending, 1)} kg/cm\xB2. Side length is set to 3\xD7 the bolt diameter, verified against two real designs; the bending check itself is the known-incomplete one flagged separately above. A full concrete cone-breakout check (IS 2911 or ACI 318 Appendix D) is not implemented.`, "10 \xB7 Base design"));
    } else if (r.base.anchorPlateBearingStatus === "REVIEW" || r.base.anchorPlateBendingStatus === "REVIEW") {
      out.push(f("advice", "anchor-plate-review", "Anchor plate is close to its own bearing or bending limit", `Bearing at ${round2(r.base.anchorPlateBearingStress / r.base.anchorPlateBearingAllowable * 100, 0)} % of allowable, bending at ${round2(r.base.anchorPlateBendingStress / r.base.allowableBending * 100, 0)} % \u2014 within margin, but close enough that a reviewer will ask about it.`, "10 \xB7 Base design"));
    }
    const flangeRings = r.flanges.reduce((s, fl) => s + flangeRingMassKg(fl, i.materials.steelDensity), 0);
    if (flangeRings > 0.01 * r.summary.totalWeight) {
      out.push(f("advice", "flange-mass", "Flange weight included via a second load pass", `The ${r.flanges.length} bolted joints weigh about ${round2(flangeRings, 0)} kg (${round2(flangeRings / r.summary.totalWeight * 100, 1)} % of the total). This is now folded into total weight, frequency and seismic base shear at each joint's real elevation -- see the Assumptions note on scope for what this second pass does and doesn't re-touch.`, "Unit weights & allowances"));
    }
    const crit = r.summary.criticalSection;
    if (!crit.atBase && crit.baseVsPeak < 0.85) {
      const junction = round2(H - r.geometryInfo.flareHeight, 1);
      out.push(f("advice", "critical-not-base", "The base is not the critical section", `Peak utilisation is ${round2(crit.ratio * 100, 1)} % at EL ${round2(crit.el, 1)} m, near the flare junction at EL ${junction} m; the base runs at ${round2(crit.baseRatio * 100, 1)} %, only ${round2(crit.baseVsPeak * 100, 0)} % of the peak. Below the junction the section modulus grows faster than the moment, so plate added at the bottom does little for stability \u2014 check whether the base thickness is being driven by the anchorage, rolling or handling instead.`, "Stability", "IS 6533-2 Annex C"));
    }
    if (r.summary.status.deflection === "CHECK") {
      out.push(f("warning", "deflection", "Deflection at the top exceeds the serviceability limit", `${round2(r.summary.topDeflectionCm, 2)} cm against ${round2(r.wind.allowableDeflectionCm, 2)} cm \u2014 H/${i.assumptions.deflectionLimitRatio} per cl.7.4.`, "Wind"));
    } else if (r.summary.status.deflection === "REVIEW") {
      out.push(f("advice", "deflection-near", "Deflection at the top is within 10 % of the serviceability limit", `${round2(r.summary.topDeflectionCm, 2)} cm against ${round2(r.wind.allowableDeflectionCm, 2)} cm (${round2(r.summary.topDeflectionCm / r.wind.allowableDeflectionCm * 100, 0)} %) \u2014 H/${i.assumptions.deflectionLimitRatio} per cl.7.4. Within the limit, so this passes.`, "Wind"));
    }
    out.push(f("advice", "gust-edition", "Gust factor follows the newer IS 875 (Part 3) method", `G = ${round2(r.gust.G, 3)}. The gust effectiveness factor is computed from the equations (turbulence intensity, length scale, background, size and energy factors), not read from the 1987 charts that older Dynastac-style reports use. Against four reference designs the tool's G ranged from 14 % below to 15 % above those reports, and the sign changes with height and terrain, so the two methods are not interchangeable. The terrain 2 and 3 turbulence intensity is interpolated between the category 1 and 4 expressions and has not been checked against the code text (LOOKUP). Treat gust-governed moments, bolt loads and base plate stresses accordingly, and compare with an older report only with this in mind.`, "Wind", "IS 875-3"));
    const T = r.frequency.period;
    const corner = i.seismic.soil === "Hard/Rock" ? 0.4 : i.seismic.soil === "Medium" ? 0.55 : 0.67;
    if (T > corner) {
      out.push(f("advice", "spectrum-branch", "Period is beyond the spectrum corner", `T = ${round2(T, 3)} s against a corner of ${corner} s, so Sa/g uses the descending branch. A source design that held the 2.5 plateau would give higher seismic forces.`, "Seismic", "IS 1893-1 Annex B"));
    }
    if (r.frequency.f1 < 0.5) {
      out.push(f("advice", "flexible", "Flexible stack", `f\u2081 = ${round2(r.frequency.f1, 3)} Hz. Dynamic response will dominate; check the gust-factor result carefully against the static case.`, "Load cases"));
    }
    const cRatio = r.across.slendernessC / r.across.allowableC;
    if (!r.across.required && cRatio > 0.9) {
      out.push(f("advice", "across-margin", "Across-wind check passes by a narrow margin", `C = ${round2(r.across.slendernessC, 3)} against an allowable of ${r.across.allowableC}. A small change in mass or stiffness will call for strakes.`, "Wind", "BS 4076 cl.B3.3"));
    }
    if (i.strakesOverride === "No" && r.across.computed === "Yes") {
      out.push(f("error", "strake-override-unsafe", "Strakes suppressed against the across-wind result", `The check calls for strakes \u2014 C = ${round2(r.across.slendernessC, 3)} against an allowable of ${r.across.allowableC}${r.across.check1 ? ", and the critical wind speed sits inside the dangerous range" : ""}. Setting the override to "No" removes them from the model but does not remove the vortex-shedding response.`, "Unit weights & allowances", "IS 6533-2 Annex A / BS 4076 cl.B3.3"));
    } else if (i.strakesOverride) {
      out.push(f("advice", "strake-override", `Strake decision manually set to "${i.strakesOverride}"`, `The computed decision was "${r.across.computed}".`, "Unit weights & allowances"));
    }
    const FT = r.fatigue;
    if (FT && FT.on !== false) {
      if (FT.error) out.push(f("error", "fatigue-error", "Fatigue check could not run", FT.error, "Fatigue", "IS 800:2007 Section 13"));
      const bad = (FT.rows || []).filter((x) => x.status === "CHECK");
      const exc = (FT.modes || []).filter((m) => m.excited && m.yF > 0);
      const gov = exc.reduce((a, m) => (!a || m.yF > a.yF ? m : a), null);
      if (bad.length) {
        const w = FT.worst;
        out.push(f("error", "fatigue", "Fatigue under vortex shedding fails", `${bad.length} detail${bad.length > 1 ? "s" : ""} exceed${bad.length > 1 ? "" : "s"} the IS 800 Section 13 fatigue strength. Worst: ${w.group}, ${w.location} (${w.detail}, category ${w.fn}): Miner sum ${round2(w.D, 2)}, largest stress range ${round2(w.maxRange, 1)} MPa. ` +
          (gov ? `Governing response: ${gov.label}${r.tower ? " (" + gov.base + " base)" : ""} at ${round2(gov.frequency, 2)} Hz, vcrit ${round2(gov.vcrit, 1)} m/s, amplitude ${round2(gov.yF * 1e3, 1)} mm, ${gov.N.toExponential(1)} cycles in ${FT.life} years. ` : "") +
          "Remedies: strakes over the antinode of that mode, a tie level near it (structurally supported), more damping, a thicker shell, or better details (preloaded bolts, ground butt welds, no long welded attachments there). See the Fatigue sheet.", "Fatigue", "IS 800:2007 cl 13.6(a)(3), 13.5; EN 1991-1-4 Annex E"));
      } else if (exc.length) {
        out.push(f("info", "fatigue-ok", "Fatigue under vortex shedding checked", `${exc.length} mode${exc.length > 1 ? "s" : ""} can lock in below 1.25 vm; the largest amplitude is ${round2(gov.yF * 1e3, 1)} mm (${gov.label}, ${round2(gov.frequency, 2)} Hz). Every detail checked is within IS 800 Section 13 (worst Miner sum ${round2(FT.worst?.D ?? 0, 3)}).`, "Fatigue", "IS 800:2007 Section 13"));
      }
      if ((FT.notes || []).length) out.push(f("warning", "fatigue-modes", "Fatigue: not every excitable mode was computed", FT.notes.join(" "), "Fatigue", "EN 1991-1-4 E.1.3"));
    }
    const enabled = i.combinations.filter((c) => c.enabled);
    if (enabled.length === 0) out.push(f("error", "no-combos", "No load combination is enabled", "Every section will report zero utilisation.", "Load combinations"));
    if (!enabled.some((c) => c.foundation)) out.push(f("warning", "no-found-combo", "No combination feeds the foundation envelope", "The base design is being sized against zero moment.", "Load combinations"));
    const order = { error: 0, warning: 1, advice: 2 };
    return out.sort((a, b) => order[a.severity] - order[b.severity]);
  }
  var countBySeverity = (findings) => ({
    error: findings.filter((x) => x.severity === "error").length,
    warning: findings.filter((x) => x.severity === "warning").length,
    advice: findings.filter((x) => x.severity === "advice").length
  });

  // src/engine/modal.ts
  function unitLoadDeflections(segments, nodeCount, loadNode) {
    const nodeMoment = [];
    for (let i = 0; i < nodeCount; i += 1) {
      const lever = i - loadNode;
      nodeMoment.push(lever > 0 ? lever : 0);
    }
    const field = curvature(segments, nodeMoment);
    const out = [];
    for (let n2 = 0; n2 < nodeCount; n2 += 1) {
      let d = 0;
      for (let s = n2; s < field.phi.length; s += 1) {
        d += field.phi[s] * 100 * (field.x[s] - n2 * 100);
      }
      out.push(d);
    }
    return out;
  }
  function modalAnalysis(segments, nodes, maxModes = 3) {
    const n2 = nodes.length;
    const masses = nodes.map((x) => x.mass);
    const F = [];
    for (let j = 0; j < n2; j += 1) F.push(unitLoadDeflections(segments, n2, j));
    const Fij = Array.from({ length: n2 }, (_, i) => Array.from({ length: n2 }, (_2, j) => F[j][i]));
    let maxAbs = 0;
    let recipErr = 0;
    for (let i = 0; i < n2; i += 1) {
      for (let j = 0; j < n2; j += 1) {
        maxAbs = Math.max(maxAbs, Math.abs(Fij[i][j]));
        recipErr = Math.max(recipErr, Math.abs(Fij[i][j] - Fij[j][i]));
      }
    }
    const reciprocityError = maxAbs > 0 ? recipErr / maxAbs : 0;
    const D = Fij.map((row) => row.map((v, j) => v * masses[j]));
    const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
    const massDot = (a, b) => a.reduce((s, v, i) => s + masses[i] * v * b[i], 0);
    const modes = [];
    const found = [];
    let converged = true;
    for (let m = 0; m < Math.min(maxModes, n2 - 1); m += 1) {
      let v = Array.from({ length: n2 }, (_, i) => Math.sin((m + 1) * Math.PI * (n2 - 1 - i) / (2 * (n2 - 1))) || 1e-3);
      let lambda = 0;
      let ok = false;
      for (let iter = 0; iter < 2e3; iter += 1) {
        for (const f2 of found) {
          const c = massDot(v, f2) / massDot(f2, f2);
          v = v.map((x, i) => x - c * f2[i]);
        }
        const w = D.map((row) => dot(row, v));
        const norm = Math.sqrt(dot(w, w));
        if (!Number.isFinite(norm) || norm === 0) {
          ok = false;
          break;
        }
        const next = w.map((x) => x / norm);
        const delta = Math.max(...next.map((x, i) => Math.abs(Math.abs(x) - Math.abs(v[i]))));
        v = next;
        lambda = norm;
        if (delta < 1e-12) {
          ok = true;
          break;
        }
      }
      if (!ok) converged = false;
      const omega = lambda > 0 ? Math.sqrt(G_ACCEL / lambda) : 0;
      const top = v[0] || 1;
      const shape = v.map((x) => x / top);
      const sumMPhi = shape.reduce((s, p, i) => s + masses[i] * p, 0);
      const sumMPhi2 = shape.reduce((s, p, i) => s + masses[i] * p * p, 0);
      const totalMass = masses.reduce((s, x) => s + x, 0);
      modes.push({
        index: m + 1,
        frequency: omega / (2 * Math.PI),
        period: omega > 0 ? 2 * Math.PI / omega : 0,
        shape,
        participation: sumMPhi2 > 0 ? sumMPhi / sumMPhi2 : 0,
        massParticipation: sumMPhi2 > 0 && totalMass > 0 ? sumMPhi * sumMPhi / (sumMPhi2 * totalMass) : 0
      });
      found.push(v);
    }
    return {
      modes,
      cumulativeMass: modes.reduce((s, x) => s + x.massParticipation, 0),
      reciprocityError,
      converged
    };
  }

  // src/engine/fatigue.ts
  // Fatigue under vortex-induced (across-wind) oscillation of the stack.
  //   Need:        IS 800:2007 cl 13.6(a)(3): members subjected to wind-induced oscillations of a large number of cycles.
  //   Response:    IS 875 (Part 3):2015 cl 9.2.1 Note 1 sends the vortex response to "special publications"; EN 1991-1-4:2005 Annex E,
  //                method 1 (E.1.5.2) is used as a whole: St = 0.18 (Table E.1), clat (Fig E.2, Table E.3), correlation length (Table E.4),
  //                y_F,max (E.7) written for any mode shape with the generalised mass of the whole frame, cycles N (E.10).
  //   Resistance:  IS 800:2007 Section 13: gamma_mft Table 25, detail categories Table 26, S-N curves cl 13.4, thickness factor cl 13.2.1,
  //                exemptions cl 13.6(b), stress limit cl 13.5.2.2, Miner sum cl 13.5.2.4.
  var FAT_ST = 0.18, FAT_RHO = 1.25, FAT_NU = 1.5e-5, FAT_EPS0 = 0.3, FAT_SEC_PER_YEAR = 3.2e7;
  // EN 1991-1-4 Table F.2 logarithmic decrement of structural damping, steel stacks
  var FAT_DAMPING = { unlined: 0.012, insulated: 0.020, twoLiners: 0.025, gunite: 0.030, brick: 0.070 };
  function fatClat0(Re) {   // EN 1991-1-4 Fig E.2, circular cylinder (log-linear between the plotted points)
    if (Re <= 3e5) return 0.7;
    if (Re < 5e5) return 0.7 - 0.5 * Math.log10(Re / 3e5) / Math.log10(5e5 / 3e5);
    if (Re <= 5e6) return 0.2;
    if (Re < 1e7) return 0.2 + 0.1 * Math.log10(Re / 5e6) / Math.log10(2);
    return 0.3;
  }
  function fatClatFactor(r) { return r <= 0.83 ? 1 : r < 1.25 ? 3 - 2.4 * r : 0; }   // EN 1991-1-4 Table E.3, r = vcrit / vm,Lj
  function fatLjOverB(yb) { return yb < 0.1 ? 6 : yb <= 0.6 ? 4.8 + 12 * yb : 12; }   // EN 1991-1-4 Table E.4
  function fatGamma(input) {   // IS 800:2007 Table 25
    const a = input.assumptions || {};
    const poor = (a.fatigueInspection ?? "poor") === "poor", failSafe = !!a.fatigueFailSafe;
    return failSafe ? (poor ? 1.15 : 1.0) : (poor ? 1.35 : 1.25);
  }
  function fatDelta(input) {
    const a = input.assumptions || {};
    if (Number(a.fatigueDelta) > 0) return { delta: Number(a.fatigueDelta), source: "entered" };
    const lined = (input.allowances?.liningDensity ?? 0) > 0 && (input.allowances?.liningThickness ?? 0) > 0;
    return lined ? { delta: FAT_DAMPING.gunite, source: "EN 1991-1-4 Table F.2, steel stack with internal lining (gunite value, the lower of the lined values)" }
      : { delta: FAT_DAMPING.unlined, source: "EN 1991-1-4 Table F.2, steel stack without liner" };
  }
  // characteristic hourly mean wind speed at height el above the stack base: IS 875-3:2015 cl 6.4 with k1 = 1.0 (50-year return, Table 1,
  // the "characteristic" mean of EN 1991-1-4), k2 hourly (Table 2, z >= 10 m), k3 and k4 kept (k4 raises vm, which raises the cycle count)
  function fatVm(input, el) {
    const f2 = windFactors(input);
    const z = Math.max(10, el + (input.geometry.baseElevation || 0));
    return input.wind.basicWindSpeed * k2HourlyMean(z, input.wind.terrainCategory) * f2.k3 * f2.k4;
  }
  /** Vortex amplitude of one mode (EN 1991-1-4 E.1.5.2, general mode shape).
   *  p.z (m, ascending, along the stack), p.phi (stack displacement in the mode, max |phi| = 1), p.f (Hz), p.Mgen (kg, whole structure with that
   *  normalisation), p.delta, p.bAt(z) (m), p.vmAt(z) (m/s), p.straked(z), p.life (years). */
  function fatModeAmplitude(p) {
    const { z, phi, f } = p, n = z.length, ab = phi.map(Math.abs);
    const z0 = z[0], z1 = z[n - 1];
    const at = (zz) => { if (zz <= z0) return ab[0]; if (zz >= z1) return ab[n - 1]; let k = 0; while (k < n - 2 && z[k + 1] < zz) k++; const t = (zz - z[k]) / ((z[k + 1] - z[k]) || 1); return ab[k] + t * (ab[k + 1] - ab[k]); };
    const NS = 600, dz = (z1 - z0) / NS, samples = [];
    for (let k = 0; k < NS; k++) { const zz = z0 + (k + 0.5) * dz; samples.push({ z: zz, a: at(zz) }); }
    const intAbs = samples.reduce((s, q) => s + q.a * dz, 0), intSq = samples.reduce((s, q) => s + q.a * q.a * dz, 0);
    // antinodes: local maxima of |phi| of at least 0.3
    const anti = [];
    for (let k = 0; k < n; k++) {
      const l = k > 0 ? ab[k - 1] : -1, r = k < n - 1 ? ab[k + 1] : -1;
      if (ab[k] >= 0.3 && ab[k] >= l && ab[k] >= r && !anti.some((q) => Math.abs(q.z - z[k]) < 0.5)) anti.push({ z: z[k], a: ab[k] });
    }
    const rows = anti.map((q) => {
      const b = p.bAt(q.z), vcrit = f * b / FAT_ST, vm = p.vmAt(q.z), Re = b * vcrit / FAT_NU;
      const straked = p.straked(q.z), above = vcrit > 1.25 * vm;
      const clat = straked || above ? 0 : fatClat0(Re) * fatClatFactor(vcrit / vm);
      return { ...q, b, vcrit, vm, Re, clat, straked, above };
    });
    const exc = rows.filter((q) => q.clat > 0);
    const base = { antinodes: rows, intAbs, intSq, K: intSq > 0 ? intAbs / (4 * Math.PI * intSq) : 0 };
    if (!exc.length) {
      const why = rows.length && rows.every((q) => q.straked) ? "antinode in the straked length" : rows.length && rows.every((q) => q.straked || q.above) ? "vcrit above 1.25 vm (EN 1991-1-4 E.1.3)" : "no antinode on the stack";
      return { ...base, excited: false, reason: why, yF: 0, yb: 0, N: 0 };
    }
    const gov = exc.reduce((a, q) => q.a * q.clat > a.a * a.clat ? q : a, exc[0]);
    const b = gov.b;
    let yb = 0, LjB = 6, S = 0, Kw = 0, Lj = 0;
    for (let it = 0; it < 30; it++) {
      LjB = fatLjOverB(yb); Lj = LjB * b;
      const wins = exc.map((q) => { let a0 = q.z - Lj / 2, a1 = q.z + Lj / 2; if (a0 < z0) { a1 += z0 - a0; a0 = z0; } if (a1 > z1) { a0 -= a1 - z1; a1 = z1; } return { a0: Math.max(z0, a0), a1, clat: q.clat }; });
      let sClat = 0, sAbs = 0;
      for (const q of samples) { let c = 0; for (const w of wins) if (q.z >= w.a0 && q.z <= w.a1) c = Math.max(c, w.clat); if (c > 0) { sClat += c * q.a * dz; sAbs += q.a * dz; } }
      Kw = intAbs > 0 ? sAbs / intAbs : 0;
      const cap = Kw > 0.6 ? 0.6 / Kw : 1;   // EN 1991-1-4 Table E.5: Kw <= 0.6
      Kw = Math.min(Kw, 0.6); S = sClat * cap;
      const ybNew = FAT_RHO * b * b * S / (8 * Math.PI * p.delta * FAT_ST * FAT_ST * p.Mgen);
      if (Math.abs(ybNew - yb) < 1e-7) { yb = ybNew; break; }
      yb = ybNew;
    }
    const me = intSq > 0 ? p.Mgen / intSq : 0, Sc = 2 * p.delta * me / (FAT_RHO * b * b);
    const v0 = 0.2 * gov.vm, x = gov.vcrit / v0;
    const N = 2 * FAT_SEC_PER_YEAR * p.life * f * FAT_EPS0 * x * x * Math.exp(-x * x);   // EN 1991-1-4 (E.10)
    return { ...base, excited: true, gov, b, vcrit: gov.vcrit, vm: gov.vm, Re: gov.Re, clat: gov.clat, Lj, LjB, Kw, Sc, me, yb, yF: yb * b, v0, N };
  }
  // IS 800:2007 cl 13.4 / 13.5: design endurance for a constant range (MPa), detail category fn, thickness factor mu, gamma_mft
  function fatEndurance(range, fn, mu, gamma, shear) {
    const fd = mu * fn / gamma;
    if (!(range > 0)) return Infinity;
    if (shear) return range < 0.55 * fd ? Infinity : 5e6 * Math.pow(fd / range, 5);
    if (range >= fd) return 5e6 * Math.pow(fd / range, 3);
    if (range >= 0.55 * fd) return 5e6 * Math.pow(fd / range, 5);   // cl 13.5.2.4: ranges below 0.55 mu fn / gamma may be disregarded
    return Infinity;
  }
  function fatRow(d, modes, gamma, fyMpa) {
    // d: { group, location, el, detail, clause, fn, t, transverseWeld, shear, ranges: [MPa per mode], unclassified }
    const mu = d.transverseWeld && d.t > 25 ? Math.pow(25 / d.t, 0.25) : 1;   // cl 13.2.1
    const ranges = d.ranges.map((x) => Math.abs(x));
    const maxRange = Math.max(0, ...ranges);
    // Miner sum over the modes of one frame; with a stack-base envelope the fixed and pinned frames are alternatives, so the worse sum governs
    const byBase = {}; const parts = ranges.map((rg, k) => { const NR = fatEndurance(rg, d.fn, mu, gamma, d.shear); const n = modes[k]?.N || 0; const di = isFinite(NR) ? n / NR : 0; const bk = modes[k]?.base || "-"; byBase[bk] = (byBase[bk] || 0) + di; return { range: rg, n, NR, D: di, base: bk }; });
    const D = Math.max(0, ...Object.values(byBase));
    const exemptLimit = (d.shear ? 67 : 27) * mu / gamma;   // cl 13.6(b)(1), (2)
    const exempt = maxRange <= exemptLimit;
    const limit = d.shear ? 1.5 * fyMpa / Math.sqrt(3) : 1.5 * fyMpa;   // cl 13.5.2.2
    // The exemptions of cl 13.5.1 / 13.6(b) are not used to pass a detail: vortex shedding gives far more than 5 x 10^6 cycles and
    // cl 13.5.2.3 / 13.4 then lower the strength along the slope-5 branch, which the exemptions would skip. They are reported only.
    let ratio = D, status;
    if (d.preloaded) { ratio = 0; status = "PASS"; }
    else if (d.unclassified) { ratio = Math.max(D, maxRange / exemptLimit); status = ratio > 1 ? "CHECK" : ratio > 0.9 ? "REVIEW" : "PASS"; }
    else if (maxRange > limit) { ratio = Math.max(D, maxRange / limit); status = "CHECK"; }
    else status = ratio > 1 ? "CHECK" : ratio > 0.9 ? "REVIEW" : "PASS";
    return { ...d, mu, gamma, fd5: mu * d.fn / gamma, maxRange, exemptLimit, exempt, parts, D, ratio, status };
  }
  /** Stack-shell detail categories (IS 800:2007 Table 26). */
  function fatShellCats(tMm) {
    return [
      { detail: "Circumferential butt weld of the shell", clause: "Table 26(d)(ii), detail 44", fn: tMm >= 8 ? 66 : 52, transverseWeld: true }
    ];
  }
  /** Fatigue of the stack and (structurally supported) the tower under vortex-induced oscillation. */
  function vortexFatigue(input, ctx) {
    const a = input.assumptions || {};
    if (a.fatigueOn === 0 || a.fatigueOn === false) return { on: false, status: "PASS", rows: [], modes: [] };
    const H = input.geometry.totalHeight;
    const gamma = fatGamma(input), dmp = fatDelta(input);
    const life = Number(a.fatigueLife) > 0 ? Number(a.fatigueLife) : 50;
    const { segments, zones, across, flanges, base, structural } = ctx;
    const segAt = (el) => segments.find((s) => el <= s.elTop + 1e-9 && el >= s.elBottom - 1e-9) || segments[segments.length - 1];
    const bAt = (el) => segAt(el).avgOd / 1e3;
    const strakeFrom = across.required ? H - (across.topThirdSegments || 0) : Infinity;
    const straked = (el) => el >= strakeFrom - 1e-9;
    const vmAt = (el) => fatVm(input, el);
    const fyShell = (STEEL_GRADES[input.materials.shellGrade] || 2549) / KGCM2_PER_MPA;
    const sets = [];   // { label, modes: [...], fields: (modeIndex) => { stations: [{el, M}], tower?: {...} } }
    const KGM_TO_NMM = 9.80665e3, KGF_TO_N = 9.80665;
    const shellZ = (s) => { const t = s.corrodedThickness / 1e3, D = (s.avgOd - s.corrodedThickness) / 1e3; return Math.PI * D * D * t / 4; };   // m3, mean diameter (as the frame)
    const out = { on: true, gamma, delta: dmp.delta, deltaSource: dmp.source, life, St: FAT_ST, eps0: FAT_EPS0, modes: [], rows: [], notes: [] };
    if (!structural) {
      const nodes = ctx.nodes, fem = ctx.femModes;   // nodes[0] = top (el H), last = base
      const els = nodes.map((nd) => nd.el);
      const fMax = 1.25 * vmAt(H) * FAT_ST / Math.min(...segments.map((s) => s.avgOd / 1e3));
      fem.modes.forEach((m, k) => {
        const sh = m.shape.slice(0, nodes.length); const mx = Math.max(...sh.map(Math.abs)) || 1; const phi = sh.map((v) => v / mx);
        const Mgen = nodes.reduce((s, nd, i) => s + nd.mass * phi[i] * phi[i], 0);   // kg (base node has phi = 0)
        const zA = els.slice().reverse(), pA = phi.slice().reverse();
        const amp = fatModeAmplitude({ z: zA, phi: pA, f: m.frequency, Mgen, delta: dmp.delta, bAt, vmAt, straked, life });
        const w2 = (2 * Math.PI * m.frequency) ** 2;
        const F = nodes.map((nd, i) => nd.mass * w2 * phi[i] * amp.yF / 9.80665);   // kgf, inertia force of the mode at amplitude
        const Mz = els.map((e) => F.reduce((s, Fi, i) => s + (els[i] > e ? Fi * (els[i] - e) : 0), 0));   // kgf.m
        out.modes.push({ label: `Mode ${k + 1}`, base: "fixed", frequency: m.frequency, Mgen, ...amp, stations: els.map((e, i) => ({ el: e, M: Math.abs(Mz[i]) })) });
      });
      if (fem.modes.length && fem.modes[fem.modes.length - 1].frequency < fMax) out.notes.push(`Only the first ${fem.modes.length} modes were computed; modes up to ${fMax.toFixed(1)} Hz could be excited below 1.25 vm.`);
    } else {
      for (const vs of ctx.vortexSets || []) {
        const { tw, fa, mass, base: bl } = vs;
        let ms = fa.modes(mass, 12);
        const fMax0 = 1.25 * vmAt(H) * FAT_ST / bAt(H);
        if (ms[ms.length - 1].frequency < fMax0) ms = fa.modes(mass, 24);   // more modes when the 12th is still within reach of the wind
        const stackIdx = new Map(tw.stackNodes.map((id, i) => [id, i]));
        const fMax = 1.25 * vmAt(H) * FAT_ST / bAt(H);
        ms.forEach((m, k) => {
          const u = tw.stackNodes.map(() => [0, 0, 0]);
          for (let q = 0; q < m.phi.length; q++) { const d = ms.dofOf(q); if (d > 2) continue; const i = stackIdx.get(ms.nodeOf(q)); if (i !== void 0) u[i][d] = m.phi[q]; }
          let im = 0, nm = 0; u.forEach((v, i) => { const h = Math.hypot(v[0], v[2]); if (h > nm) { nm = h; im = i; } });
          if (!(nm > 0)) return;
          const ex = u[im][0] / nm, ez = u[im][2] / nm, c = 1 / nm;
          const phi = u.map((v) => (v[0] * ex + v[2] * ez) * c);
          let Mgen = 0, Mstack = 0; const stackSet = new Set(tw.stackNodes);
          for (let q = 0; q < m.phi.length; q++) if (ms.dofOf(q) <= 2 && ms.dofOf(q) !== 1) { const e = ms.Md[q] * (m.phi[q] * c) ** 2; Mgen += e; if (stackSet.has(ms.nodeOf(q))) Mstack += e; }
          const stackShare = Mgen > 0 ? Mstack / Mgen : 0;   // horizontal kinetic energy carried by the stack
          for (let q = 0; q < m.phi.length; q++) if (ms.dofOf(q) === 1) Mgen += ms.Md[q] * (m.phi[q] * c) ** 2;
          Mgen *= 9.80665;   // kgf.s2/m -> kg
          if (stackShare < 0.01) { out.modes.push({ label: `Mode ${k + 1}`, base: bl, frequency: m.frequency, Mgen, stackShare, excited: false, reason: "a tower mode: the stack carries under 1 % of the modal energy", yF: 0, yb: 0, N: 0, K: 0, stations: [], memberForces: [], legReac: [], stackBaseMoment: 0 }); return; }
          const amp = fatModeAmplitude({ z: tw.stackEls, phi, f: m.frequency, Mgen, delta: dmp.delta, bAt, vmAt, straked, life });
          const id = `VTX${bl}${k}`, w2 = (2 * Math.PI * m.frequency) ** 2, sc = c * amp.yF;
          const nodal = []; const acc = new Map();
          for (let q = 0; q < m.phi.length; q++) { const d = ms.dofOf(q); if (d > 2 || !ms.Md[q]) continue; const nd = ms.nodeOf(q); const F = acc.get(nd) || [0, 0, 0, 0, 0, 0]; F[d] += ms.Md[q] * w2 * m.phi[q] * sc; acc.set(nd, F); }
          for (const [node, F] of acc) nodal.push({ node, F });
          fa.run({ id, nodal, member: [] });
          // self-check: the inertia load of an exact mode must give back the mode shape, i.e. y_F,max at the stack antinode
          const uA = fa.disp(id, tw.stackNodes[im]); const selfCheck = amp.yF > 0 ? Math.hypot(uA[0], uA[2]) / amp.yF : 1;
          const stations = [];
          for (const sm of tw.stackMembers) { const e = fa.members.get(sm.id); for (const x of [0, e.L]) { const f3 = fa.station(id, sm.id, x); stations.push({ el: sm.y0 + x, M: Math.hypot(f3[4], f3[5]), seg: sm.segIndex }); } }
          const res = fa.results.get(id);
          const memberForces = tw.members.filter((mm) => mm.group !== "stack").map((mm) => { const e = fa.members.get(mm.id); const s0 = fa.station(id, mm.id, 0), s1 = fa.station(id, mm.id, e.L); return { id: mm.id, group: mm.group, section: mm.secKey, N: Math.max(Math.abs(s0[0]), Math.abs(s1[0])), M: Math.max(Math.hypot(s0[4], s0[5]), Math.hypot(s1[4], s1[5])), truss: !!mm.truss, y: (tw.nodes.get(mm.i)[1] + tw.nodes.get(mm.j)[1]) / 2 }; });
          const legReac = tw.legBase.map((nd) => res.reactions.get(nd) || [0, 0, 0, 0, 0, 0]);
          const stackBaseReac = res.reactions.get(tw.stackNodes[0]) || [0, 0, 0, 0, 0, 0];
          out.modes.push({ label: `Mode ${k + 1}`, base: bl, frequency: m.frequency, Mgen, stackShare, selfCheck, ...amp, stations, memberForces, legReac, stackBaseMoment: Math.hypot(stackBaseReac[3], stackBaseReac[5]) });
          fa.results.delete(id);
        });
        if (ms.length && ms[ms.length - 1].frequency < fMax) out.notes.push(`Stack base ${bl}: only the first ${ms.length} frame modes were computed; modes up to ${fMax.toFixed(1)} Hz could be excited below 1.25 vm.`);
      }
    }
    const modes = out.modes;
    // ---- stress ranges per detail (range = 2 x amplitude for reversing stresses; one-sided for bolts in tension) ----
    const rows = [];
    const mStationAt = (md, el) => {   // moment amplitude (kgf.m) at elevation el, largest of the stations within 1 mm, else interpolated
      const st = md.stations; let best = null;
      for (const s of st) if (Math.abs(s.el - el) < 1e-3) best = best == null ? s.M : Math.max(best, s.M);
      if (best != null) return best;
      const sorted = st.slice().sort((p, q) => p.el - q.el);
      for (let i = 0; i < sorted.length - 1; i++) if (el >= sorted[i].el && el <= sorted[i + 1].el) { const t = (el - sorted[i].el) / ((sorted[i + 1].el - sorted[i].el) || 1); return sorted[i].M + t * (sorted[i + 1].M - sorted[i].M); }
      return 0;
    };
    // 1. shell: every segment boundary (any course joint may sit there), each side's own section
    const shellPts = [];
    segments.forEach((s) => { shellPts.push({ el: s.elBottom, s }); shellPts.push({ el: s.elTop, s }); });
    let shellWorst = null;
    for (const pt of shellPts) {
      const Z = shellZ(pt.s), t = pt.s.corrodedThickness;
      for (const cat of fatShellCats(pt.s.thickness)) {
        const ranges = modes.map((md) => 2 * mStationAt(md, pt.el) / Z / 1e6 * KGF_TO_N);
        const r = fatRow({ group: "Stack shell", location: `El ${pt.el.toFixed(2)} m`, el: pt.el, t: pt.s.thickness, tCorroded: t, ...cat, ranges }, modes, gamma, fyShell);
        if (!shellWorst || r.ratio > shellWorst.ratio || (r.ratio === shellWorst.ratio && r.maxRange > shellWorst.maxRange)) shellWorst = r;
      }
    }
    if (shellWorst) rows.push(shellWorst);
    // 2. welded attachments on the shell: platform brackets on the stack, tie collars
    const att = [];
    for (const p of input.geometry.platforms || []) if (p.el > 0 && p.el < H) att.push({ el: p.el, what: `Platform bracket at El ${p.el} m`, fn: 37, clause: "Table 26(b)(xvi), detail 32: longitudinal attachment longer than 100 mm" });
    if (structural && ctx.tower) for (const tl of ctx.tower.geometry.ties || []) if (tl > 0 && tl < H) { const tc = ctx.tower.config?.collar?.t ?? 16; att.push({ el: tl, what: `Tie collar at El ${tl} m`, fn: tc > 12 ? 52 : 59, clause: `Table 26(b)(xviii), detail 35: transverse fillet weld round the shell, attachment ${tc > 12 ? "> 12" : "<= 12"} mm` }); }
    for (const at0 of att) {
      const s = segAt(at0.el), Z = shellZ(s);
      const ranges = modes.map((md) => 2 * mStationAt(md, at0.el) / Z / 1e6 * KGF_TO_N);
      rows.push(fatRow({ group: "Stack shell attachments", location: at0.what, el: at0.el, t: s.thickness, detail: at0.what.replace(/ at El.*/, "") + " welded to the shell", clause: at0.clause, fn: at0.fn, transverseWeld: true, ranges }, modes, gamma, fyShell));
    }
    // 3. bolted flange joints of the stack
    for (const fl of flanges || []) {
      const s = segAt(fl.el), Z = shellZ(s);
      const Mr = modes.map((md) => mStationAt(md, fl.el));
      rows.push(fatRow({ group: "Flange joints", location: `Flange at El ${fl.el.toFixed(2)} m`, el: fl.el, t: s.thickness, detail: "Flange-to-shell fillet weld (shell through an intermediate plate)", clause: "Table 26(d)(vii), detail 49", fn: s.thickness >= 8 ? 33 : 29, transverseWeld: true, ranges: Mr.map((M) => 2 * M / Z / 1e6 * KGF_TO_N) }, modes, gamma, fyShell));
      // kgf per bolt: tension half-cycle less the minimum (corroded shell) weight above the joint, as in the static flange check; bolts not preloaded
      const T = Mr.map((M) => Math.max(0, 4 * M / (fl.boltCount * fl.pcd / 1e3) - (fl.wDeadMin || 0) / fl.boltCount));
      const pre = !!a.fatigueBoltsPreloaded;
      rows.push(fatRow({ group: "Flange joints", location: `Flange bolts at El ${fl.el.toFixed(2)} m (${fl.boltCount} x M${fl.boltSize})`, el: fl.el, t: 0, preloaded: pre,
        detail: pre ? "Preloaded bolts in tension: fatigue allowance not normally required (Table 26(c), note to detail 42); range shown for an untensioned bolt" : "Bolts in tension (not preloaded), tensile stress area less corrosion", clause: "Table 26(c)(ii), detail 42", fn: 27, ranges: T.map((x) => x * KGF_TO_N / fl.boltArea) }, modes, gamma, BOLT_FYB_MPA[input.materials.flangeBoltGrade] ?? 240));
    }
    // 4. stack base: gussets of the base chair on the shell, anchor bolts
    const baseM = modes.map((md) => structural ? (md.stackBaseMoment || 0) : md.stations.reduce((b, st) => (st.el < b.el ? st : b), md.stations[0]).M);
    if (baseM.some((x) => x > 0)) {
      const s = segments[segments.length - 1], Z = shellZ(s), g = base.geometry;
      rows.push(fatRow({ group: "Stack base", location: "Shell at the base chair gussets", el: 0, t: s.thickness, detail: "Gusset welded to the shell (longitudinal attachment, l > 100 mm)", clause: "Table 26(b)(xvi), detail 32", fn: 37, transverseWeld: true, ranges: baseM.map((M) => 2 * M / Z / 1e6 * KGF_TO_N) }, modes, gamma, fyShell));
      const minorDia = g.boltDia - 0.9382 * threadPitch(g.boltDia) - input.materials.foundationBoltCA, As = Math.PI / 4 * minorDia * minorDia;
      const wMin = 0.9 * (ctx.minDeadWeight || 0);   // 0.9 x minimum (corroded) dead weight of the stack, as for uplift
      rows.push(fatRow({ group: "Stack base", location: `Anchor bolts (${g.boltCount} x M${g.boltDia}, PCD ${g.pcd} mm)`, el: 0, t: 0, detail: "Anchor bolts in tension (tension half-cycle less 0.9 x minimum dead weight), tensile stress area less corrosion", clause: "Table 26(c)(ii), detail 42", fn: 27, ranges: baseM.map((M) => Math.max(0, 4 * M / (g.boltCount * g.pcd / 1e3) - wMin / g.boltCount) * KGF_TO_N / As) }, modes, gamma, BOLT_FYB_MPA[input.materials.foundationBoltGrade] ?? 240));
    }
    // 5. tower (structurally supported)
    if (structural && ctx.tower && modes.some((md) => md.memberForces && md.memberForces.length)) {
      const T = ctx.tower.config, J = T.joints;
      const fyTube = T.fy / KGCM2_PER_MPA, fyRolled = (T.fyRolled || 2549) / KGCM2_PER_MPA;
      const byId = new Map(); modes.forEach((md, k) => (md.memberForces || []).forEach((mf) => { const e = byId.get(mf.id) || { ...mf, N: [], M: [] }; e.N[k] = mf.N; e.M[k] = mf.M; byId.set(mf.id, e); }));
      const grpName = { leg: "Tower legs", bracing: "Tower bracing", horizontal: "Tower horizontals", topPerimeter: "Tower horizontals", grid: "Deck grid beams", topGrid: "Deck grid beams", tieFrame: "Tie frame", strut: "Tie struts" };
      const worstBy = new Map();
      for (const e of byId.values()) {
        const sec = towerSection(e.section), rolled = ["angle", "dangle", "channel"].includes(sec.type);
        const isLeg = e.group === "leg";
        const fn = isLeg ? 37 : rolled ? 103 : 37;
        const clause = isLeg ? "Table 26(b)(xvi), detail 32: gusset welded to the leg (l > 100 mm)" : rolled ? "Table 26(a)(ii), detail 4/5: bolted end, gross section" : "Table 26(b)(xvi), detail 32, by cl 13.3: gusset welded into the tube end";
        const ranges = modes.map((_, k) => 2 * ((e.N[k] || 0) / sec.A + (e.truss ? 0 : (e.M[k] || 0) * 100 / sec.Ze)) / KGCM2_PER_MPA);
        const r = fatRow({ group: grpName[e.group] || e.group, location: `Member ${e.id} (${e.section}) at El ${e.y.toFixed(1)} m`, el: e.y, t: sec.t || 0, detail: isLeg ? "Leg with welded gusset" : rolled ? "Bolted member" : "Tube with welded end gusset", clause, fn, transverseWeld: !rolled || isLeg, ranges }, modes, gamma, rolled ? fyRolled : fyTube);
        const key = r.group; const w = worstBy.get(key); if (!w || r.ratio > w.ratio || (r.ratio === w.ratio && r.maxRange > w.maxRange)) worstBy.set(key, r);
        // bolts in shear at the member ends
        const jk = e.group === "bracing" ? "bracing" : e.group === "horizontal" || e.group === "topPerimeter" ? "horizontal" : e.group === "strut" ? "strut" : e.group === "leg" ? null : "grid";
        if (jk && J[jk]) {
          const c = J[jk], planes = sec.type === "dangle" ? 2 : 1, Anb = 0.78 * Math.PI * c.d * c.d / 4;
          const tau = modes.map((_, k) => 2 * (e.N[k] || 0) * KGF_TO_N / (c.n * planes * Anb));
          const hs = String(c.grade) === "8.8";
          const rb = fatRow({ group: "Tower joint bolts", location: `${jk} joint, member ${e.id} (${c.n} x M${c.d} ${c.grade})`, el: e.y, t: 0, detail: hs ? "Bolts in shear (8.8)" : `Bolts in shear (${c.grade}): not classified in Table 26(c), held to the exemption limit`, clause: hs ? "Table 26(c)(i), detail 41" : "Table 26(c)(i) covers 8.8 bolts only; cl 13.6(b)(2) exemption", fn: 83, shear: true, unclassified: !hs, ranges: tau }, modes, gamma, BOLT_FYB_MPA[String(c.grade)] ?? 240);
          const kb = "Tower joint bolts"; const wb = worstBy.get(kb); if (!wb || rb.ratio > wb.ratio || (rb.ratio === wb.ratio && rb.maxRange > wb.maxRange)) worstBy.set(kb, rb);
        }
      }
      for (const r of worstBy.values()) rows.push(r);
      // leg anchor bolts and leg splice bolts (tension half-cycle)
      const lb = T.legBolts, CA = input.materials?.foundationBoltCA ?? 0;
      const dEff = Math.max(1, lb.dia - 0.9382 * threadPitch(lb.dia) - CA), AsL = Math.PI / 4 * dEff * dEff;
      // tension half-cycle less 0.9 x the smallest dead-load compression of a leg (bolts are not preloaded; compression goes through the grout)
      const dlLegs = (ctx.tower.dlReactions?.legs || []).map((x) => Math.max(0, x[1])), relief = dlLegs.length ? 0.9 * Math.min(...dlLegs) / lb.count : 0;
      const legT = modes.map((md) => Math.max(0, ...(md.legReac || []).map((x) => Math.abs(x[1]) / lb.count + (lb.pcd > 0 ? 4 * Math.hypot(x[3], x[5]) / (lb.count * lb.pcd) : 0) - relief)));
      rows.push(fatRow({ group: "Tower base", location: `Leg anchor bolts (${lb.count} x M${lb.dia} ${lb.grade} per leg)`, el: 0, t: 0, detail: "Anchor bolts in tension, tensile stress area less corrosion", clause: "Table 26(c)(ii), detail 42", fn: 27, ranges: legT.map((x) => x * KGF_TO_N / AsL) }, modes, gamma, BOLT_FYB_MPA[String(lb.grade)] ?? 240));
      const ls = J.legSplice;
      if (ls) {
        const legN = modes.map((_, k) => Math.max(0, ...[...byId.values()].filter((e) => e.group === "leg").map((e) => e.N[k] || 0)));
        const dS = ls.d - 0.9382 * threadPitch(ls.d), AsS = Math.PI / 4 * dS * dS;
        const pre = !!a.fatigueBoltsPreloaded;
        rows.push(fatRow({ group: "Tower legs", location: `Leg splice bolts (${ls.n} x M${ls.d} ${ls.grade})`, el: 0, t: 0, preloaded: pre,
          detail: pre ? "Preloaded bolts in tension: fatigue allowance not normally required (Table 26(c), note to detail 42); range shown for an untensioned bolt" : "Bolts in tension (not preloaded), tensile stress area", clause: "Table 26(c)(ii), detail 42", fn: 27, ranges: legN.map((N) => N / ls.n * KGF_TO_N / AsS) }, modes, gamma, BOLT_FYB_MPA[String(ls.grade)] ?? 240));
      }
    }
    out.rows = rows;
    const worst = rows.reduce((b, r) => (!b || r.ratio > b.ratio ? r : b), null);
    out.worst = worst;
    out.status = rows.reduce((s, r) => worst2(s, r.status), "PASS");
    out.excitedModes = modes.filter((m) => m.excited).length;
    // strip the bulky per-mode fields from the result
    out.modes = modes.map(({ stations, memberForces, legReac, ...m }) => m);
    out.basis = "Need: IS 800:2007 cl 13.6(a)(3). Response: IS 875-3:2015 cl 9.2.1 Note 1 refers to special publications; EN 1991-1-4:2005 Annex E method 1 (St 0.18, clat Fig E.2 / Table E.3, Lj Table E.4, y_F,max (E.7) with the generalised mass of the frame, cycles (E.10), v0 = 0.2 vm). Resistance: IS 800:2007 Section 13 (Table 25, Table 26, cl 13.2.1, 13.4, 13.5.2.2, 13.5.2.3, 13.5.2.4). The exemptions of cl 13.5.1 and 13.6(b) are reported but not used to pass a detail: vortex shedding gives far more than 5 x 10^6 cycles, where cl 13.4 lowers the strength along the slope-5 branch.";
    return out;
  }
  var worst2 = (a, b) => a === "CHECK" || b === "CHECK" ? "CHECK" : a === "REVIEW" || b === "REVIEW" ? "REVIEW" : "PASS";

  // src/engine/solve.ts
  var worst = (a, b) => a === "CHECK" || b === "CHECK" ? "CHECK" : a === "REVIEW" || b === "REVIEW" ? "REVIEW" : "PASS";
  function solve(input0) {
    progress("Stack model and wind", 0);
    // Structurally supported with the ladder on the tower (default): the stack carries no ladder; the cat ladder
    // runs outside one tower face from ground to the top platform and its weight and wind go to the tower legs.
    let input = (input0.support?.type === "structural" && towerLadderPosition({ ...defaultTower, ...(input0.support?.tower || {}) }) !== "stack")
      ? { ...input0, geometry: { ...input0.geometry, ladderFromEl: 0, ladderToEl: 0 }, stackLadderMoved: { fromEl: input0.geometry.ladderFromEl, toEl: input0.geometry.ladderToEl } }
      : input0;
    // Structurally supported with platforms on the tower (default): the Platforms-tab platforms become tower decks
    // (grating on tower beams, railing on the tower faces); the stack carries no platform weight, live load or wind.
    if (input.support?.type === "structural" && (input.support?.tower?.platformsOn ?? "tower") === "tower" && (input.geometry.platforms || []).length) {
      const pl = input.geometry.platforms.filter((p) => p.el > 0).map((p) => p.el);
      const types = input.geometry.platforms.filter((p) => p.el > 0).map((p) => ({ el: p.el, type: p.type === "Landing" ? "Landing" : "Service" }));
      input = { ...input, geometry: { ...input.geometry, platforms: [] }, stackPlatformsMoved: input.geometry.platforms, support: { ...input.support, tower: { ...(input.support.tower || {}), deckLevels: [...new Set([...(input.support.tower?.deckLevels || []), ...pl])], deckTypes: types } } };
    }
    // Structurally supported stacks are a uniform cylinder (top diameter = bottom diameter, no flare): the tower,
    // not a flared base, takes the overturning. The flare inputs are kept but not used unless "flared" is chosen
    // (for example an existing flared stack that is being extended and braced, as at Ankleshwar).
    if (input.support?.type === "structural" && (input.support?.tower?.uniformDiameter ?? true)) {
      const g0 = input.geometry;
      input = { ...input, geometry: { ...g0, flareHeightOverride: 0, flareBottomId: g0.topId, cylindricalZones: Math.max(1, Math.round(g0.cylindricalZones || 1)) + Math.max(0, Math.round(g0.conicalZones || 0)), conicalZones: 0 } };
    }
    E_ACTIVE = femElasticModulus(input);
    const useFem = !!input.assumptions.femSolver;
    const zones = buildZones(input);
    const segments = buildSegments(input, zones);
    const flareH = flareHeight(input);
    const noStrakes = { required: false, topSegments: 0, widthMm: 0 };
    const preLoads = computeLoads(input, zones, segments, noStrakes);
    const nodes1 = lumpedMasses(input, segments, preLoads);
    let frequency1 = naturalFrequency(segments, nodes1);
    if (useFem) {
      const m1 = femModal(input, segments, nodes1, 1).modes[0];
      frequency1 = { ...frequency1, f1: m1.frequency, period: m1.period };
    }
    const structural = isStructural(input);
    let towerRefDeflCm, towerCtx, towerModesAcross, towerVortexSets;
    if (structural) {
      // Structurally supported: the first frequency comes from the stack + tower frame model, not the free cantilever.
      progress("Tower model and natural frequency", 0.1);
      const tm = towerModal(input, segments, preLoads, E_ACTIVE, lateralForces(input, zones, segments, segments.map(() => 101.9716), {}));
      frequency1 = { ...frequency1, f1: tm.frequency, period: tm.period };
      towerRefDeflCm = tm.refDeflectionCm; towerCtx = tm.ctx; towerModesAcross = tm.modesAcross; towerVortexSets = tm.vortexSets;
    }
    const guyed = isGuyed(input);
    if (guyed) {
      // Guyed stack: the first frequency comes from the stack + guys model at the erection tension. The erection tension follows the
      // static wind (cl 11.6), so a first pass is made on the 3 s gust forces before the gust factor and vortex checks.
      progress("Guys: first analysis", 0.1);
      const pre = guyedAnalysis(input, segments, preLoads, { S: lateralForces(input, zones, segments, designPressures(input, segments, 1, "gust").map((p) => p.pd), {}), G: [], ka: 1 }, E_ACTIVE, null);
      frequency1 = { ...frequency1, f1: pre.modes[0].frequency, period: pre.modes[0].period };
      const rf = pre.refFa, refF = lateralForces(input, zones, segments, segments.map(() => 101.9716), {});
      rf.fa.run({ id: "REF", member: rf.stackMembers.map((sm) => ({ member: sm.id, type: "UNI", vec: [1, 0, 0], w: (refF[sm.segIndex - 1] || 0) / sm.segLen })), nodal: [] });
      towerRefDeflCm = Math.max(...rf.stackNodes.map((id) => Math.abs(rf.fa.disp("REF", id)[0]))) * 100; towerModesAcross = pre.modesAcross;
    }
    let across = acrossWind(input, zones, segments, preLoads, frequency1.f1, structural || guyed ? towerRefDeflCm : void 0);
    if ((structural || guyed) && towerModesAcross) {
      // Tied stack: the vortex screening of IS 6533 (Part 2) cl 8.4 (critical speed 5 D f against the band from 0.33 (0.5 lined) to
      // 0.8 of the hourly design speed) is applied to every frame mode in which the stack carries at least 30 % of the kinetic energy.
      // The BS 4076 slenderness factor C is a free-cantilever measure and is not used for a tied stack.
      const D = across.avgTopOd;
      const modeScreen = towerModesAcross.map((m) => ({ ...m, Vcr: 5 * D * m.frequency, stackMode: m.stackShare >= 0.3, inBand: 5 * D * m.frequency >= across.dangerLow && 5 * D * m.frequency <= across.dangerHigh }));
      const check1 = modeScreen.some((m) => m.stackMode && m.inBand);
      const computed = check1 ? "Yes" : "No";
      const decision = input.strakesOverride ?? computed;
      across = { ...across, check1, check2: false, computed, required: decision === "Yes", modeScreen, tied: true, criticalSpeed: Math.min(...modeScreen.filter((m) => m.stackMode).map((m) => m.Vcr).concat([across.criticalSpeed])) };
    }
    const loads1 = computeLoads(input, zones, segments, {
      required: across.required,
      topSegments: across.topThirdSegments,
      widthMm: across.strakeWidthMm
    });
    const grandTotal1 = loads1.reduce((s, l) => s + l.totalWithStrakes, 0) + input.assumptions.assumedBasePartsKg;
    const totalImposed = loads1.reduce((s, l) => s + l.imposed, 0);
    const area = projectedArea(input, segments);
    const ka = areaAveragingKa(area);
    const gustPressures = designPressures(input, segments, ka, "gust");
    const sf = input.assumptions.shapeFactors;
    const deflectionForces = lateralForces(
      input,
      zones,
      segments,
      gustPressures.map((p) => p.pd),
      { uniform: sf.deflectionUniform || void 0 }
    );
    const momentAreaDeflectionCm = topDeflection(segments, deflectionForces);
    const femDeflection = femStatic(input, segments, deflectionForces);
    let topDeflectionCm = useFem ? femDeflection.topDeflectionCm : momentAreaDeflectionCm;
    const deflectionCase = assembleCase(deflectionForces);
    const strakeOpt = { required: across.required, topSegments: across.topThirdSegments };
    const staticComponents = lateralForceComponents(
      input,
      zones,
      segments,
      gustPressures.map((p) => p.pd),
      { strakes: strakeOpt, includeDuct: true }
    );
    const staticWind = assembleCase(staticComponents.map((f2) => f2.total));
    const gust = gustFactor(input, segments, frequency1.f1);
    const hourlyPressures = designPressures(input, segments, ka, "hourly");
    const gefComponents = lateralForceComponents(
      input,
      zones,
      segments,
      hourlyPressures.map((p) => p.pd),
      { strakes: strakeOpt, gain: gust.G, includeDuct: true }
    );
    const gefWind = assembleCase(gefComponents.map((f2) => f2.total));
    let tower = null;
    if (structural) {
      // Stack wind fields come from the 3D frame (stack tied to the tower), worst of 8 wind directions.
      progress("Tower analysis: wind directions and combinations", 0.25);
      tower = towerAnalysisEnvelope(input, segments, loads1, { S: staticComponents.map((c3) => c3.total), G: gefComponents.map((c3) => c3.total) }, ka, E_ACTIVE, towerCtx, (() => {
        const legacy = (input.seismic.codeEdition ?? "IS 1893:2002") === "IS 1893:1984";
        return { Z: input.seismic.zone === "Custom" ? input.seismic.customZ : ZONE_FACTORS[input.seismic.zone], I: input.assumptions.importanceFactorI, soil: input.seismic.soil, dampingFactor: dampingFactorPart4(input.seismic.dampingPct), legacy };
      })());
      staticWind.moment = tower.fieldS.moment; staticWind.shear = tower.fieldS.shear;
      staticWind.baseMoment = tower.fieldS.moment[tower.fieldS.moment.length - 1] ?? 0; staticWind.baseShear = tower.fieldS.shear[tower.fieldS.shear.length - 1] ?? 0;
      gefWind.moment = tower.fieldG.moment; gefWind.shear = tower.fieldG.shear;
      gefWind.baseMoment = tower.fieldG.moment[tower.fieldG.moment.length - 1] ?? 0; gefWind.baseShear = tower.fieldG.shear[tower.fieldG.shear.length - 1] ?? 0;
      topDeflectionCm = tower.topDeflectionCm;
    }
    let guyedRes = null;
    if (guyed) {
      // Stack wind fields come from the non-linear stack + guys model: worst wind direction, cold and hot
      progress("Guyed analysis", 0.25);
      guyedRes = guyedAnalysis(input, segments, loads1, { S: staticComponents.map((c3) => c3.total), G: gefComponents.map((c3) => c3.total), ka }, E_ACTIVE, (() => {
        const legacy = (input.seismic.codeEdition ?? "IS 1893:2002") === "IS 1893:1984";
        return { Z: input.seismic.zone === "Custom" ? input.seismic.customZ : ZONE_FACTORS[input.seismic.zone], I: input.assumptions.importanceFactorI, soil: input.seismic.soil, dampingFactor: dampingFactorPart4(input.seismic.dampingPct), legacy };
      })());
      staticWind.moment = guyedRes.fieldS.moment; staticWind.shear = guyedRes.fieldS.shear;
      staticWind.baseMoment = guyedRes.fieldS.moment[guyedRes.fieldS.moment.length - 1] ?? 0; staticWind.baseShear = guyedRes.fieldS.shear[guyedRes.fieldS.shear.length - 1] ?? 0;
      gefWind.moment = guyedRes.fieldG.moment; gefWind.shear = guyedRes.fieldG.shear;
      gefWind.baseMoment = guyedRes.fieldG.moment[guyedRes.fieldG.moment.length - 1] ?? 0; gefWind.baseShear = guyedRes.fieldG.shear[guyedRes.fieldG.shear.length - 1] ?? 0;
      topDeflectionCm = guyedRes.topDeflectionCm;
      delete guyedRes.refFa;
    }
    progress("Seismic", 0.55);
    const seismic1 = seismicLoads(input, segments, nodes1, grandTotal1, frequency1.period, frequency1.cgHeight);
    const nSegAll = segments.length;
    const axialDL1 = [];
    const axialLL = [];
    let accDL1 = 0;
    let accLL = 0;
    for (let i = 0; i < nSegAll; i += 1) {
      accDL1 += loads1[i].totalWithStrakes;
      accLL += loads1[i].imposed;
      axialDL1.push(accDL1);
      axialLL.push(accLL);
    }
    const fields1 = {
      DL: axialDL1,
      LL: axialLL,
      EQV: axialDL1.map((w) => 2 / 3 * seismic1.Ah * w),
      moment: {
        WLS: staticWind.moment,
        WLG: gefWind.moment,
        EQ: segments.map((_, i) => seismic1.distribution[i + 1]?.moment ?? 0)
      },
      shear: {
        WLS: staticWind.shear,
        WLG: gefWind.shear,
        EQ: segments.map((_, i) => seismic1.distribution[i + 1]?.shear ?? 0)
      }
    };
    const flanges1 = flangeDesign(input, zones, loads1, fields1);
    const flangeMassBySegment = new Array(segments.length).fill(0);
    for (const fl of flanges1) {
      const mass = flangeRingMassKg(fl, input.materials.steelDensity);
      const idx = segments.findIndex((s, i) => fl.el >= s.elBottom && fl.el < s.elTop + (i === 0 ? 1e-4 : 0));
      const target = idx >= 0 ? idx : 0;
      flangeMassBySegment[target] += mass;
    }
    const loads = loads1.map((l, i) => ({
      ...l,
      totalMass: l.totalMass + flangeMassBySegment[i],
      totalWithStrakes: l.totalWithStrakes + flangeMassBySegment[i]
    }));
    const nodes = lumpedMasses(input, segments, loads);
    const frequencySimple = naturalFrequency(segments, nodes);
    const femModes = femModal(input, segments, nodes, 10);
    const frequency = guyedRes ? { ...frequencySimple, f1: guyedRes.modes[0].frequency, period: guyedRes.modes[0].period, source: "stack + guys model" }
      : structural && tower ? { ...frequencySimple, f1: tower.modes[0].frequency, period: tower.modes[0].period, source: "stack + tower frame" }
      : useFem ? { ...frequencySimple, f1: femModes.modes[0].frequency, period: femModes.modes[0].period } : frequencySimple;
    const grandTotal = loads.reduce((s, l) => s + l.totalWithStrakes, 0) + input.assumptions.assumedBasePartsKg;
    const seismicStatic = seismicLoads(input, segments, nodes, grandTotal, frequency.period, frequency.cgHeight);
    const rsSpectrum = seismicSpectrum(input, segments, nodes, femModes, seismicStatic);
    const useSpectrum = (input.assumptions.seismicMethod ?? 0) === 1;
    const seismic = useSpectrum
      ? { ...seismicStatic, method: rsSpectrum.method, baseShear: rsSpectrum.baseShear, baseMoment: rsSpectrum.baseMoment, distribution: rsSpectrum.distribution, staticBaseShear: seismicStatic.baseShear, staticBaseMoment: seismicStatic.baseMoment, spectrum: rsSpectrum }
      : { ...seismicStatic, method: "IS 1893 equivalent static (Cv, Dm, Dv)", staticBaseShear: seismicStatic.baseShear, staticBaseMoment: seismicStatic.baseMoment, spectrum: rsSpectrum };
    const axialDL = [];
    let accDL = 0;
    for (let i = 0; i < nSegAll; i += 1) {
      accDL += loads[i].totalWithStrakes;
      axialDL.push(accDL);
    }
    const fields = {
      ...fields1,
      DL: axialDL,
      EQV: axialDL.map((w) => 2 / 3 * seismic.Ah * w),
      moment: { ...fields1.moment, EQ: segments.map((_, i) => seismic.distribution[i + 1]?.moment ?? 0) },
      shear: { ...fields1.shear, EQ: segments.map((_, i) => seismic.distribution[i + 1]?.shear ?? 0) }
    };
    if (guyedRes) {
      // Guyed: the vertical pull of the guys is carried by the shell below each guy level, in every combination (largest of all cases)
      for (const fl of [fields, fields1]) { fl.GUY = guyedRes.guyAxial.slice(); if (guyedRes.fieldEQ) { fl.moment.EQ = guyedRes.fieldEQ.moment.slice(); fl.shear.EQ = guyedRes.fieldEQ.shear.slice(); } }
    }
    if (tower && tower.fieldEQ) {
      // Structurally supported: the stack's seismic moments and shears come from the response spectrum on the stack + tower frame
      for (const fl of [fields, fields1]) { fl.moment.EQ = tower.fieldEQ.moment.slice(); fl.shear.EQ = tower.fieldEQ.shear.slice(); }
    }
    const pdCases = [["WLS", "Wind, 3 s gust (static)"], ["WLG", "Wind, gust factor method"], ["EQ", "Seismic"]];
    const pdRows = [];
    const pdMode = input.assumptions.pDeltaMode ?? 0;
    for (const [key, label] of pdCases) {
      const res = pDeltaSolve(segments, loads, fields.moment[key], fields.shear[key]);
      if (!res) continue;
      pdRows.push({ key, label, ...res, moment2: void 0, extra: void 0 });
      if (pdMode === 1 && res.converged) fields.moment[key] = res.moment2;
    }
    const pdWind = pdRows.find((x) => x.key === "WLG");
    const pDelta = {
      mode: pdMode,
      applied: pdMode === 1,
      rows: pdRows,
      pOverPcr: pdWind && pdWind.amplification > 1 ? 1 - 1 / pdWind.amplification : 0,
      weightKg: loads.reduce((s2, l) => s2 + l.totalWithStrakes, 0),
      significant: pdRows.some((x) => x.increasePct > 5),
      anyDiverged: pdRows.some((x) => x.diverged || !x.converged)
    };
    const stability = stabilityCheck(input, segments, fields);
    for (const z of zones) {
      const maxRatio = Math.max(0, ...stability.filter((r) => r.zoneIndex === z.index).map((r) => r.ratio));
      z.governingThickness = Math.round(Math.max(z.thickness, z.thickness * maxRatio * 1.05) * 10) / 10;
      z.status = z.thickness >= z.governingThickness ? "PASS" : "CHECK";
    }
    const nSeg = segments.length;
    const foundationCombos = activeCombinations(input.combinations).filter((c) => c.foundation);
    // Minimum dead weight for uplift / overturning: corroded shell (end of life) with everything else as built -- the "minimum dead
    // load" of IS 6533-2 cl 9.1.1 and the dead load IS 456 cl 20.1 lets you count as restoring.
    const corrosionLoss = loads.reduce((s2, l) => s2 + (l.shellUncorroded - l.shellCorroded), 0);
    const grandTotalMin = grandTotal - corrosionLoss;
    const eqvBase = fields.EQV ? fields.EQV[nSeg - 1] ?? 0 : 0;
    let designShear = 0;
    let designMoment = 0;
    let governingCombo = foundationCombos[0]?.id ?? "\u2014";
    const foundationSets = foundationCombos.map((c) => {
      const lateralFactor = Math.max(1, c.factors.WLS ?? 0, c.factors.WLG ?? 0, c.factors.EQ ?? 0);
      const m = comboMoment(c, fields, nSeg - 1) / lateralFactor;
      const v = comboShear(c, fields, nSeg - 1) / lateralFactor;
      if (m > designMoment) { designMoment = m; governingCombo = c.id; }
      if (v > designShear) designShear = v;
      const fDL = c.factors.DL ?? 0, fLL = c.factors.LL ?? 0, fEV = c.factors.EQV ?? 0;
      // With imposed load: as-built dead weight (largest compression). Without it: minimum (corroded) dead weight (largest uplift).
      const deadW = fDL * (fLL > 0 ? grandTotal : grandTotalMin);
      const vertical = deadW + fLL * totalImposed + fEV * (fLL > 0 ? eqvBase : eqvBase * grandTotalMin / Math.max(grandTotal, 1));
      return { id: c.id, name: c.name, clause: c.clause, W: vertical, Wdead: Math.min(deadW, vertical), M: m, V: v, lateralFactor };
    });
    if (!foundationSets.length) foundationSets.push({ id: "\u2014", name: "none", W: grandTotal + totalImposed, Wdead: grandTotal, M: 0, V: 0, lateralFactor: 1 });
    // Limit state: base chair, bolts and plates are designed on FACTORED combinations (no division by the lateral factor). Footing stability and
    // soil pressure stay on the unfactored sets above (IS 456 cl 20 uses factors of safety); the RC footing factors its own loads.
    const designIsLS = isLimitState(input);
    const baseLoadSets = designIsLS ? lsCombinations.filter((c) => c.enabled).map((c) => {
      const fDL = c.factors.DL ?? 0, fLL = c.factors.LL ?? 0, fEV = c.factors.EQV ?? 0;
      const asBuilt = fDL >= 1;   // DL factor >= 1: largest compression, as-built weight; 0.9: minimum (corroded) weight for uplift
      const deadW = fDL * (asBuilt ? grandTotal : grandTotalMin);
      const vertical = deadW + fLL * totalImposed + fEV * (asBuilt ? eqvBase : eqvBase * grandTotalMin / Math.max(grandTotal, 1));
      return { id: c.id, name: c.name, clause: c.clause, W: vertical, Wdead: Math.min(deadW, vertical), M: comboMoment(c, fields, nSeg - 1), V: comboShear(c, fields, nSeg - 1), lateralFactor: 1 };
    }) : foundationSets;
    // Base chair, bolts and concrete: designed for every foundation combination; the governing one (highest utilisation) is reported.
    const baseRatio = (b) => Math.max(b.boltTensileStress / b.allowableBoltTensile, b.concreteStressOuter / b.allowableConcrete, b.boltShearStress / b.allowableBoltShear,
      b.basePlateStress / b.allowableBending, b.topPlateStress / b.allowableBending, b.gussetStress / b.gussetAllowable);
    // Guyed: the vertical pull of the guys bears on the base (largest value, working; x 1.5 in limit state). It is not counted
    // against uplift: Wdead keeps the stack's own minimum weight.
    const guyBaseV = guyedRes ? (guyedRes.guyAxial[nSeg - 1] ?? 0) * (designIsLS ? 1.5 : 1) : 0;
    const basePerCombination = (guyBaseV ? baseLoadSets.map((st) => ({ ...st, Wdead: Math.min(st.Wdead ?? st.W, st.W), W: st.W + guyBaseV })) : baseLoadSets).map((st) => {
      progress("Base and anchor bolts", 0.65);
      const b = baseDesign(input, zones, st.W, st.V, st.M, st.Wdead);
      return { set: st, b, ratio: baseRatio(b) };
    });
    let baseGov = basePerCombination[0];
    basePerCombination.forEach((x) => { if (x.ratio > baseGov.ratio) baseGov = x; });
    const base = {
      ...baseGov.b,
      governingCombo: baseGov.set.id,
      perCombination: basePerCombination.map((x) => ({ id: x.set.id, name: x.set.name, clause: x.set.clause, W: x.set.W, Wdead: x.set.Wdead, V: x.set.V, M: x.set.M,
        boltStress: x.b.boltTensileStress, concreteStress: x.b.concreteStressOuter, basePlateStress: x.b.basePlateStress, topPlateStress: x.b.topPlateStress,
        gussetStress: x.b.gussetStress, boltLoad: x.b.boltLoad, ratio: x.ratio }))
    };
    // Steel stack alone: lightest dead weight against the largest moment and shear (IS 456 cl 20.1 / 20.2 basis).
    const globalStability = globalStabilityCheck(
      grandTotalMin,
      base.geometry.basePlateOd,
      designMoment,
      designShear,
      input.assumptions.slidingFriction,
      input.assumptions.overturningFosRequired,
      input.assumptions.slidingFosRequired
    );
    const padFooting = padFootingDesign(foundationSets, base.geometry.basePlateOd, input.footing, input.assumptions.overturningFosRequired, base.embedmentProvided);
    const footing = padFooting;
    // structurally supported: leg base plates, raft under the tower and stack, bolted joints, tie collars (step 3)
    let towerDesign = null;
    progress("Tower base plates, joints, collars and raft", 0.72);
    if (tower) {
      towerDesign = {
        legPlates: towerLegPlates(input, tower.config, tower),
        joints: towerJoints(tower.config, tower),
        collars: towerCollars(input, tower.config, tower, segments),
        details: towerConnectionDetails(input, tower.config, tower),
        guides: towerTieGuides(input, tower.config, tower, segments),
        layout: towerLayoutChecks(input, tower.config, tower, segments),
        service: towerService(input, tower.config, tower),
        raft: towerRaftDesign(input, tower.config, tower, base.geometry.basePlateOd, base.embedmentProvided)
      };
    }
    progress("Flanges", 0.86);
    const flanges = flangeDesign(input, zones, loads, fields);
    // fatigue under vortex-induced oscillation (IS 800:2007 cl 13.6(a)(3))
    let fatigue;
    progress("Fatigue under vortex shedding", 0.9);
    try { fatigue = vortexFatigue(input, { segments, zones, across, flanges, base, structural, nodes, femModes, vortexSets: towerVortexSets, tower, minDeadWeight: grandTotalMin }); }
    catch (e) { fatigue = { on: true, status: "CHECK", rows: [], modes: [], error: String(e && e.message || e) }; }
    // guyed: the fatigue routine works on the free cantilever or the tower frame; it is not applied to a guyed stack in this version
    if (guyed) fatigue = { on: false, status: "PASS", rows: [], modes: [], notEvaluated: "guyed" };
    const stabilityStatus = stability.reduce((a, r) => worst(a, r.status), "PASS");
    const flangeStatus = flanges.reduce((a, r) => worst(a, r.status), "PASS");
    const baseStatus = Object.values(base.checks).reduce((a, s) => worst(a, s), "PASS");
    const allowableDeflectionCm = input.geometry.totalHeight * 100 / input.assumptions.deflectionLimitRatio;
    const deflectionStatus = topDeflectionCm > allowableDeflectionCm ? "CHECK" : topDeflectionCm > 0.9 * allowableDeflectionCm ? "REVIEW" : "PASS";
    const thicknessStatus = zones.reduce((a, z) => worst(a, z.status), "PASS");
    const ovalling = ovallingCheck(input, zones);
    const clause911 = clause911Check(stability, fields);
    const liftingLugs = liftingLugCheck(input, segments, loads, flanges);
    const globalStabilityStatus = worst(globalStability.overturningStatus, globalStability.slidingStatus);
    const band = (x) => x > 1 ? "CHECK" : x > 0.9 ? "REVIEW" : "PASS";
    const towerStatus = tower ? [band(Math.max(...tower.memberRows.map((r3) => r3.design.ratio))), tower.slenderFails.length ? "CHECK" : "PASS", band(tower.bolts.worst?.ratio ?? 0)].reduce(worst, "PASS") : "PASS";
    const towerDesignStatus = towerDesign ? [towerDesign.legPlates.status, towerDesign.joints.status, towerDesign.collars.status, towerDesign.raft.status, towerDesign.details.status, towerDesign.guides.status, towerDesign.layout.status === "CHECK" ? "CHECK" : "PASS", towerDesign.service.status].reduce(worst, "PASS") : "PASS";
    // structurally supported: the raft replaces the stack-alone pad and the stack-alone overturning check
    const overall = (towerDesign
      ? [stabilityStatus, flangeStatus, baseStatus, deflectionStatus, thicknessStatus, ovalling.status, liftingLugs.status, clause911.status, towerStatus, towerDesignStatus, fatigue.status]
      : [stabilityStatus, flangeStatus, baseStatus, deflectionStatus, thicknessStatus, globalStabilityStatus, footing.status, padFooting.specified ? padFooting.status : "PASS", ovalling.status, liftingLugs.status, clause911.status, towerStatus, fatigue.status, guyedRes ? guyedRes.status : "PASS"]).reduce(worst, "PASS");
    const governingName = input.combinations.find((c) => c.id === governingCombo)?.name ?? governingCombo;
    const governingCase = `${governingCombo} \u2014 ${governingName}`;
    const result = {
      input,
      zones,
      segments,
      loads,
      nodes,
      frequency,
      /** Mode shapes and higher frequencies. Rayleigh remains the reported f₁
          for continuity with the workbook; the modal f₁ sits alongside it. */
      modal: modalAnalysis(segments, nodes, 3),
      fem: {
        active: useFem,
        E: femDeflection.E,
        topDeflectionCm: femDeflection.topDeflectionCm,
        momentAreaDeflectionCm,
        deflectionDiffPct: momentAreaDeflectionCm > 0 ? (femDeflection.topDeflectionCm / momentAreaDeflectionCm - 1) * 100 : 0,
        modes: femModes.modes,
        cumulativeParticipation: femModes.modes.reduce((a, m) => { a.push((a[a.length - 1] ?? 0) + m.massParticipation); return a; }, []),
        modesFor90: (() => { let c = 0; for (let k = 0; k < femModes.modes.length; k += 1) { c += femModes.modes[k].massParticipation; if (c >= 0.9) return k + 1; } return femModes.modes.length; })(),
        momentAreaF1: frequencySimple.f1,
        f1DiffPct: frequencySimple.f1 > 0 ? (femModes.modes[0].frequency / frequencySimple.f1 - 1) * 100 : 0
      },
      across,
      gust,
      seismic,
      stability,
      base,
      globalStability,
      ovalling,
      liftingLugs,
      clause911,
      pDelta,
      footing,
      padFooting,
      flanges,
      cases: fields,
      combinations: input.combinations,
      designMethod: designIsLS ? "LS" : "WS",
      geometryInfo: {
        flareHeight: flareH,
        autoFlareHeight: autoFlareHeight(input),
        minFlareBottomId: minimumFlareBottomId(input),
        zoneLengthSum: zones.reduce((s, z) => s + z.length, 0),
        platformDims: input.geometry.platforms.map((p) => ({
          ...p,
          id: p.id ?? odAtElevation(zones, input.geometry.totalHeight, p.el) / 1e3,
          od: p.od ?? odAtElevation(zones, input.geometry.totalHeight, p.el) / 1e3 + 1.6,
          area: platformArea(input, zones, p)
        }))
      },
      wind: {
        factors: windFactors(input),
        projectedArea: area,
        ka,
        gustPressures,
        hourlyPressures,
        staticWind,
        gefWind,
        staticComponents,
        gefComponents,
        deflectionCase,
        nodeDisplacementCm: femDeflection.displacement,
        nodeRotationRad: femDeflection.rotation,
        topDeflectionCm,
        allowableDeflectionCm
      },
      summary: {
        totalHeight: input.geometry.totalHeight,
        totalWeight: grandTotal,
        totalImposed,
        naturalFrequency: frequency.f1,
        period: frequency.period,
        cgHeight: frequency.cgHeight,
        strakesRequired: across.required,
        topDeflectionCm,
        designShear,
        designMoment,
        governingCase,
        governingCombo,
        foundationSets,
        minimumDeadWeight: grandTotalMin,
        /**
         * Where the shell is actually working hardest. On a flared stack this is
         * rarely the base: the moment grows monotonically downwards, but once the
         * cone opens out Z ∝ D²t grows faster still, so the peak sits near the
         * flare junction and the stress falls away below it.
         */
        criticalSection: (() => {
          const worst2 = stability.reduce((a, b) => b.ratio > a.ratio ? b : a, stability[0]);
          const base2 = stability[stability.length - 1];
          return {
            segment: worst2.segment,
            el: worst2.el,
            ratio: worst2.ratio,
            zoneIndex: worst2.zoneIndex,
            baseRatio: base2.ratio,
            /** Base demand as a fraction of the peak. Well below 1 means the base is not critical. */
            baseVsPeak: worst2.ratio > 0 ? base2.ratio / worst2.ratio : 1,
            atBase: worst2.segment === base2.segment
          };
        })(),
        status: {
          overall,
          stability: stabilityStatus,
          flange: flangeStatus,
          base: baseStatus,
          deflection: deflectionStatus,
          thickness: thicknessStatus,
          globalStability: globalStabilityStatus,
          footing: padFooting.specified ? padFooting.status : "PASS",
          ovalling: ovalling.status,
          liftingLugs: liftingLugs.status,
          clause911: clause911.status,
          tower: towerStatus,
          guys: guyedRes ? guyedRes.status : void 0,
          towerDesign: towerDesignStatus,
          legPlates: towerDesign?.legPlates.status, joints: towerDesign?.joints.status, collars: towerDesign?.collars.status, raft: towerDesign?.raft.status, details: towerDesign?.details.status, guides: towerDesign?.guides.status,
          fatigue: fatigue.status
        }
      },
      support: { type: structural ? "structural" : guyed ? "guyed" : "self" },
      tower, towerDesign, fatigue, guyed: guyedRes
    };
    return { ...result, findings: validate(result) };
  }

  // src/engine/units.ts
  var G = 9.80665;
  var SPEC = {
    force: { mks: "kg", si: "kN", factor: G / 1e3, dpMks: 2, dpSi: 3 },
    moment: { mks: "kg\xB7m", si: "kN\xB7m", factor: G / 1e3, dpMks: 2, dpSi: 3 },
    stress: { mks: "kg/cm\xB2", si: "MPa", factor: G / 100, dpMks: 2, dpSi: 3 },
    pressure: { mks: "kg/m\xB2", si: "kN/m\xB2", factor: G / 1e3, dpMks: 2, dpSi: 4 },
    lineload: { mks: "kg/m", si: "kN/m", factor: G / 1e3, dpMks: 2, dpSi: 4 },
    area: { mks: "cm\xB2", si: "mm\xB2", factor: 100, dpMks: 2, dpSi: 0 },
    sectionMod: { mks: "cm\xB3", si: "mm\xB3", factor: 1e3, dpMks: 1, dpSi: 0 },
    inertia: { mks: "cm\u2074", si: "mm\u2074", factor: 1e4, dpMks: 0, dpSi: 0 },
    len_cm: { mks: "cm", si: "mm", factor: 10, dpMks: 3, dpSi: 2 },
    none: { mks: "", si: "", factor: 1, dpMks: 3, dpSi: 3 }
  };
  function units(system) {
    const si = system === "SI";
    const label = (d) => si ? SPEC[d].si : SPEC[d].mks;
    const v = (value, d) => si ? value * SPEC[d].factor : value;
    const q = (value, d, dp) => {
      const out = v(value, d);
      const places = dp ?? (si ? SPEC[d].dpSi : SPEC[d].dpMks);
      return Number.isFinite(out) ? Number(out.toFixed(places)) : NaN;
    };
    const col = (heading, d) => {
      const u = label(d);
      return u ? `${heading} (${u})` : heading;
    };
    return { system, label, v, q, col };
  }
  var MKS = units("MKS");

  // src/engine/version.ts
  var ENGINE_VERSION = "4.20.0";
  var ENGINE_DATE = "2026-11-10";
  var ENGINE_CHANGELOG = [
    { version: "4.20.0", change: "SOLIDWORKS link: cage ladder (Veda standard A23 1067 members: ISA 75 stiles, 20 NB rungs at 300, ISA 75 brackets to the shell at 1500, ISF 50 x 6 hoops and verticals) over the ladder run of the design. Gussets, platform brackets and hexagon now drawn in planes through the stack axis (no pattern features). No calculation change." },
    { version: "4.19.0", change: "SOLIDWORKS link: platforms. One part per platform to Veda standard A23 1067: chequered plate deck, rolled ISMC 100 outer ring, 6 radial ISMC 100 brackets, ISMC 100 hexagon round the shell, handrail (32 NB posts and top rail, 20 NB mid rail) and 100 x 6 toe flat; deck size from the design. Mass checked against the exact model geometry. No calculation change." },
    { version: "4.18.0", change: "SOLIDWORKS link: the base. A base part is added to the chimney model: base plate under the shell, chair gussets from the shell to the plate edge following the shell, top plate clearing the shell, foundation bolts on the PCD midway between gussets with the design projection and embedment, and anchor plates. Flange and base bolt holes are set out from one shared direction so the holes at each joint line up. Mass checked against the exact model geometry; differences from the bill of materials (holes, gusset width, top plate ID) are listed. No calculation change." },
    { version: "4.17.1", change: "SOLIDWORKS link fixes from the first run on SOLIDWORKS 2025 SP5 (Veda Z-up part template): flange rings are checked along whichever axis the template uses as up; the material library is written in the layout of the installed SOLIDWORKS libraries and found through SOLIDWORKS material folders; SOLIDWORKS stays open for the user after the build. Kandla design: 6 sections, every part mass equal to the design to 0.0000 %, shell + rings + holes = bill of materials (9,177 kg). No calculation change." },
    { version: "4.17.0", change: "SOLIDWORKS link (desktop program): SolidWorks > Build chimney model in SOLIDWORKS builds one weldment part per shell section (split at the flange joints), each with its shell (plate thickness square to the plate) and flange rings with bolt holes (IS 800 Table 19 clearance), material IS 2062 E250 at the design density, a described cut list, and an assembly of all sections. Every part mass is checked against the design; shell, rings and holes together equal the bill of materials. No calculation change." },
    { version: "4.16.0", change: "SOLIDWORKS link (desktop program, trial): SolidWorks > Build 3D shell in SOLIDWORKS builds the analysed shell (all zones, inside diameters and thicknesses) as one revolved part in SOLIDWORKS through its own API, saves the .SLDPRT and checks the part volume against the zones. Refuses when the results are out of date or failed. No calculation change." },
    { version: "4.15.0", change: "Background calculation: Run analysis runs in a separate worker, so the screen stays usable (scroll, change tabs, read the inputs) while a progress panel shows the run, the stage (tower model, tower analysis, seismic, base, raft, flanges, fatigue) and the elapsed time, with Cancel (or Esc). Editing during a run keeps the results marked out of date; reports wait until the run ends. Where a worker cannot start, the analysis runs as before. No calculation change: the background result is identical to the same calculation run on the screen thread, including the STAAD file." },
    { version: "4.14.0", change: "Guided steps: the tabs are numbered steps with a status dot (hollow not done, green done, amber warnings, red errors) and a Back / Next bar with a short note; checks appear for the steps that are done, each failure links to the step that fixes it and names the automatic sizing tool there. Changing the height of a structure supported stack refits the tower (extends it as well as shortening it; member sizes are left for the user) and a guyed stack refits guy levels that end up above the top. Speed: the raft sizing skips the bending grid for trial sizes that already fail on punching or bolt bond; a 50 m tower design calculates about 10 times faster. No calculation change (every result identical to 4.13.0 on all saved jobs and a new 50 m design)." },
    { version: "4.13.0", change: "Run analysis, as in STAAD: on structure supported and guyed designs an edit no longer recalculates the whole tower straight away. The change is kept, the results, tables and 3D are greyed and marked out of date (yellow bar, status bar), and Word, print, STAAD and GA outputs are blocked until the analysis is run (Run analysis button, F5, or Analyze > Run analysis in the desktop program). Switching to structure supported is now instant. \"Calculate after every change\" brings back the old behaviour. Self-supported designs still update live. No calculation change." },
    { version: "4.12.1", change: "Fix: a structure supported stack with a pinned stack base could stop calculating (\"Tower model is unstable\") after the height or diameter was changed. With a pinned base nothing held the stack against twisting about its own axis; the twist carries no load and is now held at the base in the analysis only (the support stays PINNED in the report and the STAAD file). Saved jobs give the same results (differences only in the 6th significant figure or in values that are effectively zero). Screen: when values cannot be calculated, a red notice now says so, offers to go back to the last values that worked, and blocks the Word and printed report; before, the screen silently kept the previous results." },
    { version: "4.12.0", change: "Desktop program: start screen (new design by type, open, recent designs) and a New design window where the user names the design, enters job details and chooses the folder to save it in. Web page: the desktop connector can start a new design with project details or as a copy of a saved one. No calculation change." },
    { version: "4.11.1", change: "Speed: structure supported jobs recalculate faster (about 2 times on Chakan) after every change, including switching the support type. The raft sizing no longer works out the bending grid for trial sizes that already fail on soil pressure, overturning or sliding (they can never be chosen), and the base-parts weight iteration reuses its first run instead of repeating it. Every result is identical to 4.11.0 (checked on all saved jobs)." },
    { version: "4.11.0", change: "Structure supported stacks: tap any tower member in the 3D model to identify it. The member turns yellow and a card shows its number, type, section, position (leg or face), level, joints, length, slenderness, largest tension and compression, governing case and stress ratio. The numbers are the same as report Appendix A." },
    { version: "4.10.0", change: "Word report: a new button beside Print report downloads the report as an editable Word file (.docx) with the same sections, tables, figures, landscape pages for wide tables, page header and page numbers. The numbers are read from the report; nothing is recalculated." },
    { version: "4.9.1", change: "The Fabrication tab is removed from all support types (self-supported, tied, structure supported, three-leg, guyed). The analysis, results and printed report are unchanged." },
    { version: "4.9.0", change: "Printed report, tower jobs: Appendix A lists every tower member. Elevation of each face with the member numbers marked; a summary by group, level band and section with the worst ratio; a schedule of all members (number, group, section, joints, levels, length, slenderness, largest tension and compression, governing combination, ratio, status); and a joint list with coordinates." },
    { version: "4.8.0", change: "Printed report: (1) general arrangement figures drawn from the model: elevation with levels and ties (or guys, or shell zones), plan with leg numbers and wind directions, stack base plan; (2) an assumptions and exclusions page; (3) worked checks for the governing items, with the numbers put into the formula: design wind pressure at the top, the governing shell segment, and the governing tower member or guy rope; (4) tables of 10 to 15 columns print whole on a landscape page, wider ones in landscape bands." },
    { version: "4.7.2", change: "Printed report: the design summary page no longer lists the failing checks and review items from the validation findings; it shows the verdict, key figures and the check roll-up." },
    { version: "4.7.1", change: "Printed report: the validation findings table is no longer printed (it stays on screen under Results), and the tab icons that printed after it are gone; only the report itself prints." },
    { version: "4.7.0", change: "Printed report: front section and page furniture. Cover page with client, document number, revision, date, design codes, engine version, status stamp, revision table and a prepared / checked / approved signature block. Design summary page straight after the cover: verdict, key figures, every failing check with its clause, items to review, check roll-up. Contents page. Every page after the cover carries the company and project in the header, document number and revision, and 'Page n of N'. The app menu bar no longer prints, the PDF takes the document number and project as its title, calculation sheets are numbered 11.1 onward, and the notes about the source workbook are removed. New project fields: client, document number, revision, revision description, order number, prepared, checked, approved." },
    { version: "4.6.0", change: "Supporting tower: six open audit items closed. (1) Deck deflection under imposed load against IS 800:2007 Table 6 (span/300, editable): drop of the deck joints below the leg joints plus beam sag. (2) Lateral restraint of the deck beams made explicit (IS 800 cl 8.2.1): grating fixed to every beam, or closed sections; unrestrained open sections fail. (3) Tower top sway judged against height/200 (IS 6533-2 cl 7.4 applied to the tower, an assumption; editable). (4) Minimum thickness of tower steel, IS 6533-2 cl 7.3.3: hot rolled 8 mm exposed / 6 mm not, sealed hollow 4 mm / 3 mm; the tower optimiser no longer offers thinner sections. (5) Channels ISMC 75 to 400 added from IS 808:1989 Table 4.1 (ISMC100 left out, row not legible), so channel struts can be resized. (6) Handrail post under the horizontal load of IS 875 (Part 2):1987 cl 5.1 Table 3. Also flagged: platform imposed load below the 300 kg/m2 of IS 6533-2 cl 6.2." },
    { version: "4.5.0", change: "Tower in 3D. Load path view: every tower member coloured by its axial force in the chosen load case (red compression, blue tension), thicker the more it carries, with leg forces at the base and the largest members listed. Build tower view: click a member to change its section or remove it, click two joints to add a bracing member or a beam; every edit is a full re-solve and an edit the frame cannot carry is refused; undo and clear. The edits are stored with the design and flow into the checks, weights, GA drawing and STAAD file. Audit fix: the net area of angle members now deducts the hole of the joint's own bolt (IS 800 Table 19) instead of a fixed M16 hole." },
    { version: "4.4.0", change: "Tower optimiser upgraded. Each member group now keeps its present shape (IS 1239 tube, SHS to IS 4923, single angle, double angle) and is sized within that shape; sizing everything as tubes remains an option. Bracing zones by height and the tie struts are now sized as their own groups. The prediction uses the same strength and buckling basis as the solve, and a group still failing after a solve is stepped up one size so the loop cannot stall. The result lists every group with its present and suggested section and names any check that newly fails. Channels are not resized: the section list holds one channel size." },
    { version: "4.3.0", change: "Guy system optimiser for guyed stacks. Tries the present layout and one, two and three sets (top set 3 m below the outlet, IS 6533-2 cl 10.11.1; anchors at the present slope), each at the present erection tension percentage and at 30 % (cl 11.6 ceiling), and finds by bisection the smallest stocked rope (8 to 40 mm) that passes the rope checks and the deflection limit without making any other passing check fail. Every trial is a full solve. Suggests the lightest total rope (fewer anchors within 5 %); never applies on its own." },
    { version: "4.2.0", change: "Base chair and anchor bolt optimisers now work for tower-supported and guyed stacks. The base forces come from one full solve of the stack with its tower or guys and do not depend on the chair plates or bolts, so each trial re-runs the base design only; the suggestion is confirmed by a second full solve with the base parts weight updated. A pinned stack base is flagged, since it leaves the base with no moment. Guyed stack: the vertical pull of the guys is now added to the compression on the base chair and concrete (not counted against uplift). Self-supported optimisers unchanged." },
    { version: "4.1.0", change: "Shell thickness optimiser now works for tower-supported and guyed stacks. Every trial is a full solve of the stack with its tower or guys. Zones failing shell stability are thickened; a zone is thinned (lowest plate first, then bisection) only while every stability ratio stays within the target, no passing check starts to fail, no failing check (tower members, guy ropes, deflection, fatigue, tie collars) gets worse by more than 1 %, and strakes do not newly become necessary. Plate is not added to cure a deflection governed by the tower or the guys. Self-supported optimiser unchanged." },
    { version: "4.0.0", change: "New support type: guyed stack. Stack and sets of wire-rope guys analysed together as a non-linear model: each rope carries tension only and follows the elastic stretch plus the take-up of sag (parabolic cable, the form behind the Ernst modulus of EN 1993-1-11 cl 5.4.2; within 0.4 % of the exact elastic catenary), with second-order (P-delta) effects in the stack. Wind along each guy and midway between guys, 3 s gust and gust factor, guys cold and with the shell at design temperature (IS 6533 (Part 2):1989 cl 7.13.1); wind on the ropes from IS 875 (Part 3):2015 Table 30. Checks to IS 6533 (Part 2):1989: factor of safety 3 on the rope (cl 7.13), erection tension 15 to 30 % of the largest wind tension (cl 11.6), not less than three guys to a set and not steeper than 60 degrees (cl 10.11.1). Rope area, breaking force and modulus from EN 1993-1-11:2006 Annex C, Table 3.1 and Table 6.3. Frequencies and response spectrum on the model linearised at the erection tension. The shell checks take the model's moments and shears plus the vertical pull of the guys. Anchor and fitting loads listed for the client. Not covered: guy band and lugs, anchor blocks, fatigue of a guyed stack. Also: the cantilever P-delta finding is no longer shown for tied or guyed stacks." },
    { version: "3.9.0", change: "Structurally supported: three-leg (equilateral triangular) tower as an alternative to the square tower. Legs 1 and 2 on the front face, leg 3 at the back, stack at the centroid; same tie frame, struts, decks, taper and bracing patterns. Wind on the tower from IS 875 (Part 3):2015 Table 33 (flat-sided members, triangular column) or Table 35 (all circular members), the same load for every wind direction (cl 7.4.3.5 (c), (e)), shared by the three legs; 8 directions (square onto each face, onto each leg, along the front face). Ladder: one outside ladder on a face, or on the stack. Foundation loads, STAAD file, tower GA, bill of materials and 3D model follow the three legs; the reference raft is a square centred on the stack. Square towers are unchanged." },
    { version: "3.8.0", change: "Structurally supported: tapered square tower (base width narrowing in a straight line to a top width at a chosen elevation, centred on the stack) and bracing pattern by height zone (inverted V, X, V, single alternating diagonal). Deck loads, wind solidity, access checks, layout review, STAAD export, GA drawing and the 3D view follow the width at each level. On a tapered tower the ladders go inside (a vertical ladder cannot run outside an inclined face). A straight tower with one pattern gives the same results as before." },
    { version: "3.7.0", change: "Structurally supported: tower general arrangement as an editable DXF from the Fabrication tab: elevations on two faces (levels, panel heights, leg and bracing sizes, stack and collars), plans at the tower top, a deck, a tie level and the base (base plates, anchor bolts), member schedule, connection schedule, tie guides, anchor bolts and foundation loads, design data, notes and title block. A drafting aid: ladders, railing and grating are not drawn." },
    { version: "3.6.0", change: "Structurally supported: layout review of the tower arrangement: bracing angle, panel regularity, stack-to-tie-frame gap (hot, with insulation), collar ring against that gap, tie frame inside the tower, stack spans and the cantilever above the top tie, top tie position, leg sections by height, and the basic wind speed against the IS 875-3 zone values. Each row is marked as a code clause, a geometric clash or practice; practice rows only advise. Tower inputs a saved design does not carry now show the engine defaults instead of 0." },
    { version: "3.5.0", change: "Structurally supported: STAAD.Pro export. The Tower tab writes a .std file of the frame exactly as analysed: joints, members, sections, materials, supports, truss members and strut releases, every primary load case as explicit member and joint loads, and the working and factored combinations as REPEAT LOAD cases, with a P-delta or linear analysis command and an IS 800:2007 code check block. Seismic (response spectrum) is not written. Verified by reading the file back and solving it: support reactions equal the tool's within 0.05 kg. Tower inputs are now in seven sub-tabs." },
    { version: "3.4.0", change: "Structurally supported: tie guides sized for the stack's thermal growth (IS 800 cl 2.2.4.1(e), alpha 12 x 10^-6 /degC from the stack base): slot length, guide plates, pin shear and bearing (cl 10.3.3, 10.3.4), plate welds (cl 10.5.7.1.1), radial play; friction drag shown. New 'Foundation loads (for the client)' sheet on the Base / Footing tabs: loads on the foundation per support (legs and stack base, or the stack base for a self-supported stack), working and factored, envelope and every combination, with the anchor bolts and base plates to cast in." },
    { version: "3.3.0", change: "Structurally supported: connection detailing of every bolted tower joint (one row per joint type and section): hole size (IS 800 Table 19), pitch (cl 10.2.2, 10.2.3.2), end and edge distances (cl 10.2.4.2, 10.2.4.3), angle gauge (toe edge and nut clearance), block shear of angle ends (cl 6.4.1), knife plates for tube members with their welds and the slotted-end net section (cl 6.3.1, 10.5), minimum gusset size and the gusset-to-leg weld (Table 21, cl 10.5.4.1, 10.5.7.1.1). Counts in the tower design status." },
    { version: "3.2.0", change: "New fatigue check under vortex shedding (IS 800:2007 cl 13.6(a)(3), Section 13). Every mode the wind can lock into below 1.25 vm gets its amplitude and cycle count from EN 1991-1-4 Annex E method 1 (IS 875-3 cl 9.2.1 Note 1 refers vortex response to special publications), written for the actual mode shape and the generalised mass of the stack or of the stack + tower frame. Stress ranges come from the inertia load of each mode; shell butt welds, platform brackets, tie collars, flange welds and bolts, the base chair and anchor bolts, and (structurally supported) every tower member, joint bolt, leg anchor and splice bolt are checked against IS 800 Table 26 categories with a Miner sum. Counts in the overall status. New inputs on the Wind tab; new Fatigue sheet." },
    { version: "2.3.0", change: "Load combinations now follow IS 6533-2 cl 6.5 (a) to (d), each tagged with its clause: DL + WL and DL + EQ without imposed load added (C10, C11, C12); C5 removed (a wind stress increase that cl 7.10 does not allow); C6 0.9 DL + 1.5 WL kept but off, as it has no IS 6533 basis. Foundation is designed for every foundation combination, the way STAAD support reactions feed a foundation design: anchor bolts, chair, concrete and RC pad are checked per combination and the governing one reported, with new per-combination tables. Combinations without imposed load use the minimum (corroded) dead weight. Overturning and sliding now use IS 456 cl 20.1 / 20.2 (only dead load restoring, FOS 1.4/0.9 = 1.56) instead of an un-cited 1.5 that counted the imposed load as restoring. Old design files are upgraded on opening, with a note." },
    { version: "2.2.2", change: "Topography factor k3 is now an input (IS 875-3 cl 6.3.3, 1.0 to 1.36 from Annex C) and is applied to both the 3-second gust and hourly-mean speeds; it was fixed at 1.0. New error when the conical zone lengths do not add up to the flare height (the analysis and the fabrication zones described different shells). Flange thickness optimiser no longer throws. Deflection between 90 % and 100 % of the limit is now reported as near the limit, not as exceeding it." },
    { version: "2.2.1", change: "Auto-sized anchor bolt embedment is now the larger of bond length (IS 456:2000 cl 26.2.1) and concrete cone breakout depth (ACI 318 Ch 17, used because IS has no cone provision). Embedment and cone checks now count in the base and overall status. Previously only bond sized the embedment and the cone result was information-only, so a design could show PASS while failing its own cone check (Kandla 11 m x 400: 261 mm auto against 322 mm needed)." },
    { version: "2.2.0", change: "Foundation anchor bolt embedment and total bolt length now checked, not assumed. A rebar-style straight-bond formula was tried first and rejected \u2014 it returned ~39\xD7 diameter (2 m for a 52 mm bolt), the wrong physical model for a smooth shank; replaced with the 20\xD7dia + nut/washer EPC convention, clearly labelled as such. Total bolt length (embedment + chair run + nut/washer projection) replaces a flat, unchecked 300 mm that had been silently feeding bolt weight and the bolt schedule." },
    { version: "2.1.0", change: "Kt (Annex C temperature factor) now shipped correctly derived from IS 6533-2 Table 4 at the shell design temperature \u2014 a fix from an earlier session had been made in the working copy but never reached the shipped build. Peak stability utilisation on the reference design moves from 63.2% to 71.6% (still PASS) as a result. Added per-section stability diagnosis: for any failing or near-failing section, reports which stress dominates (bending vs direct), which slenderness factor is limiting (He/D or D/t), and the thickness that would clear the check \u2014 verified by applying the suggestion to a full re-solve, not just trusted from the formula." },
    { version: "2.0.1", change: "Design files record the engine version and migrate pre-v2 course lengths, so an older file reopens with its geometry unchanged instead of being silently re-divided." },
    { version: "2.0.0", change: "Zone division is now by COURSE COUNT per run, not by a target length. Lengths default to an equal division and are individually editable. The target-length input and the fill/even strategy are gone; the reference design carries its courses explicitly." },
    { version: "1.9.0", change: 'Zone lengths editable per course; "even" division strategy added to avoid unbuildable stubs; stub warning. Override slots now keyed to the zone index rather than array position.' },
    { version: "1.8.0", change: "Across-wind cliff comparison: optimises both configurations and refuses to recommend suppressing strakes when the check calls for them. Unsafe strake override upgraded from advice to error." },
    { version: "1.7.0", change: "Shell section properties selectable: exact annulus (default) or thin-shell A = \u03C0Dt, Z = (\u03C0/4)D\xB2t. Under 0.3 % apart on stress." },
    { version: "1.6.0", change: "Modal eigenanalysis added (3 modes, verified to 0.02% against the closed-form cantilever). IS 1893:1984 seismic edition selectable \u2014 reproduces the Dynastac coefficient to 0.077. Shape-factor presets." },
    { version: "1.5.0", change: "Allowable deflection corrected from a hardcoded 15 cm to H/200 (cl.7.4). Found by comparison against a 15 m Dynastac reference, where the limit is 7.50 cm." },
    { version: "1.4.0", change: "Base-parts weight resolvable as a fixed point rather than a typed assumption." },
    { version: "1.3.0", change: "Base chair: Eq 10.59 skirt check, gusset column check, cl.10.2 sloping-edge and plate-edge geometry. B&Y imperial constants converted explicitly." },
    { version: "1.2.0", change: "Flange bolt tensile stress checked (previously the plate only). Table 10.3 reading made an explicit setting." },
    { version: "1.1.0", change: "cl.7.3.1 minimum corrected to nominal-inclusive; OD limb as closed form t \u2265 ID/498. Annex C factor A curve replaces the 0.5 step; He measured from the top; factor B clamped at zero." },
    { version: "1.0.0", change: "Ported from chimney_design_tool.xlsx; 37 quantities reconciled." }
  ];

  // src/engine/fabrication.ts
  var rho = (r) => r.input.materials.steelDensity * 1e3;
  function developZone(r, zoneIndex) {
    const z = r.zones[zoneIndex];
    const t = z.thickness;
    const dTop = z.topId + t;
    const dBot = z.bottomId + t;
    const lengthMm = z.length * 1e3;
    const maxW = r.input.assumptions.plateWidthLimit;
    const maxL = r.input.assumptions.plateLengthLimit;
    const isCone = Math.abs(dBot - dTop) > 1e-6;
    const rTop = dTop / 2;
    const rBot = dBot / 2;
    const slant = isCone ? Math.hypot(rBot - rTop, lengthMm) : lengthMm;
    let developedLength;
    let developedWidth;
    let innerRadius;
    let outerRadius;
    let includedAngle;
    if (isCone) {
      outerRadius = slant * rBot / (rBot - rTop);
      innerRadius = outerRadius - slant;
      includedAngle = 360 * rBot / outerRadius;
      developedLength = Math.PI * outerRadius * 2 * includedAngle / 360;
      developedWidth = slant;
    } else {
      developedLength = Math.PI * dTop;
      developedWidth = lengthMm;
    }
    const nest = (long, across) => Math.ceil(long / maxL) * Math.ceil(across / maxW);
    const plateCount = Math.max(1, Math.min(nest(developedLength, developedWidth), nest(developedWidth, developedLength)));
    const areaM2 = isCone ? Math.PI * (rTop + rBot) * slant / 1e6 : Math.PI * dTop * lengthMm / 1e6;
    const massKg = areaM2 * (t / 1e3) * rho(r);
    return {
      zone: z.index,
      type: isCone ? "Conical" : "Cylindrical",
      thickness: t,
      meanDiaTop: dTop,
      meanDiaBottom: dBot,
      slant,
      developedLength,
      developedWidth,
      innerRadius,
      outerRadius,
      includedAngle,
      plateCount,
      longitudinalSeams: plateCount,
      areaM2,
      massKg
    };
  }
  var developAll = (r) => r.zones.map((_, i) => developZone(r, i));
  function billOfMaterials(r) {
    const items = [];
    const grade = r.input.materials.shellGrade;
    const d = rho(r);
    developAll(r).forEach((p) => {
      items.push({
        item: `Shell zone ${p.zone}`,
        description: `${p.type} course, ${Math.round(p.meanDiaTop)}\u2192${Math.round(p.meanDiaBottom)} mm mean dia \xD7 ${Math.round(p.developedWidth)} mm`,
        material: `${grade} plate ${p.thickness} mm`,
        qty: p.plateCount,
        unit: "plate",
        unitMass: p.massKg / p.plateCount,
        totalMass: p.massKg
      });
    });
    r.flanges.forEach((fl) => {
      const area = Math.PI / 4 * (Math.pow(fl.outerDia / 1e3, 2) - Math.pow(fl.innerDia / 1e3, 2));
      const mass = area * (fl.thickness / 1e3) * d;
      items.push({
        item: `Flange ${fl.index}`,
        description: `Ring at EL ${fl.el.toFixed(1)} m, OD ${fl.outerDia} / ID ${fl.innerDia} mm`,
        material: `${r.input.materials.flangeGrade} plate ${fl.thickness} mm`,
        qty: 2,
        unit: "ring",
        unitMass: mass,
        totalMass: mass * 2
      });
    });
    const b = r.base.geometry;
    const ring = (od, id, t) => Math.PI / 4 * (Math.pow(od / 1e3, 2) - Math.pow(id / 1e3, 2)) * (t / 1e3) * d;
    items.push({
      item: "Base plate",
      description: `OD ${b.basePlateOd} / ID ${b.basePlateId} mm`,
      material: `${r.input.materials.basePartsGrade} plate ${b.basePlateThickness} mm`,
      qty: 1,
      unit: "no",
      unitMass: ring(b.basePlateOd, b.basePlateId, b.basePlateThickness),
      totalMass: ring(b.basePlateOd, b.basePlateId, b.basePlateThickness)
    });
    items.push({
      item: "Top plate",
      description: `OD ${b.topPlateOd} / ID ${b.topPlateId} mm`,
      material: `${r.input.materials.basePartsGrade} plate ${b.topPlateThickness} mm`,
      qty: 1,
      unit: "no",
      unitMass: ring(b.topPlateOd, b.topPlateId, b.topPlateThickness),
      totalMass: ring(b.topPlateOd, b.topPlateId, b.topPlateThickness)
    });
    const gussetMass = b.gussetAvgWidth / 1e3 * (b.gussetHeight / 1e3) * (b.gussetThickness / 1e3) * d;
    items.push({
      item: "Gusset",
      description: `${b.gussetAvgWidth} \xD7 ${b.gussetHeight} mm chair plate`,
      material: `${r.input.materials.basePartsGrade} plate ${b.gussetThickness} mm`,
      qty: b.gussetCount,
      unit: "no",
      unitMass: gussetMass,
      totalMass: gussetMass * b.gussetCount
    });
    const boltMass = Math.PI / 4 * Math.pow(b.boltDia / 1e3, 2) * (r.base.foundationBoltTotalLength / 1e3) * d;
    items.push({
      item: "Foundation bolt",
      description: `M${b.boltDia} \xD7 ${r.base.foundationBoltTotalLength} mm with nut and washer (${r.base.embedmentProvided} mm embedded)`,
      material: `Grade ${r.input.materials.foundationBoltGrade}`,
      qty: b.boltCount,
      unit: "no",
      unitMass: boltMass,
      totalMass: boltMass * b.boltCount
    });
    const anchorPlateHoleAreaM2 = Math.PI / 4 * Math.pow(b.boltDia / 1e3, 2);
    const anchorPlateMass = ((r.base.anchorPlateSide / 1e3) ** 2 - anchorPlateHoleAreaM2) * (r.base.anchorPlateThickness / 1e3) * d;
    items.push({
      item: "Anchor plate",
      description: `${r.base.anchorPlateSide} \xD7 ${r.base.anchorPlateSide} mm square, ${b.boltDia} mm centre hole, at buried end of each bolt`,
      material: `${r.input.materials.basePartsGrade} plate ${r.base.anchorPlateThickness} mm`,
      qty: b.boltCount,
      unit: "no",
      unitMass: anchorPlateMass,
      totalMass: anchorPlateMass * b.boltCount
    });
    r.geometryInfo.platformDims.filter((p) => p.el > 0).forEach((p, k) => {
      const mass = platformArea(r.input, r.zones, p) * r.input.allowances.platformUnitWeight;
      items.push({
        item: `Platform ${k + 1}`,
        description: `EL ${p.el.toFixed(1)} m, ID ${p.id.toFixed(2)} / OD ${p.od.toFixed(2)} m, ${p.sweep}\xB0`,
        material: "Grating, handrail and supports",
        qty: 1,
        unit: "no",
        unitMass: mass,
        totalMass: mass
      });
    });
    const g = r.input.geometry;
    const ladderRun = Math.max(g.ladderFromEl - g.ladderToEl, 0);
    if (r.tower && r.tower.geometry.ladderPos === "outside") {
      const run2 = r.tower.geometry.top;
      items.push({ item: "Cat ladder on tower", description: `Outside the tower face, EL 0 to ${run2} m (top platform), with safety cage`, material: "Fabricated steel", qty: Math.round(run2 * 10) / 10, unit: "m", unitMass: r.input.allowances.ladderUnitWeight, totalMass: run2 * r.input.allowances.ladderUnitWeight });
    }
    if (r.tower && (r.tower.geometry.ladderPos === "inside" || r.tower.geometry.ladderPos === "outsideAlternate")) {
      for (const fl of r.tower.geometry.flights) { const run2 = fl.y1 - fl.y0 + 1.1; items.push({ item: `Cat ladder flight ${fl.index}`, description: `${fl.inside ? `Inside the tower, ${fl.side} front bay` : `Outside the tower, ${fl.side}`}, EL ${fl.y0} to ${fl.y1} m, stiles 1.1 m above the deck, safety cage`, material: "Fabricated steel", qty: Math.round(run2 * 10) / 10, unit: "m", unitMass: r.input.allowances.ladderUnitWeight, totalMass: run2 * r.input.allowances.ladderUnitWeight }); }
      const T2 = r.tower.config, nh = r.tower.geometry.hatches.length;
      if (nh) items.push({ item: "Hatch guard rail and self-closing gate", description: `${nh} hatch(es), ${T2.hatchDepth} x ${T2.hatchWidth} m opening, rails on two sides plus gate`, material: "Fabricated steel", qty: nh, unit: "set", unitMass: T2.railingWeight * (2 * T2.hatchDepth + T2.hatchWidth), totalMass: nh * T2.railingWeight * (2 * T2.hatchDepth + T2.hatchWidth) });
    }
    if (r.tower && r.tower.model) {
      // tower steel by section (lengths from the model), connections allowance shown separately
      const tw2 = r.tower, nodeMap = new Map(tw2.model.nodes.map((q) => [q.id, q])), bySec = new Map();
      for (const m of tw2.model.members) { if (m.group === "stack") continue; const a = nodeMap.get(m.i), b = nodeMap.get(m.j); const L = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z); const k = m.section; const o = bySec.get(k) || { L: 0, n: 0, groups: new Set() }; o.L += L; o.n += 1; o.groups.add(m.group); bySec.set(k, o); }
      for (const [k, o] of bySec) { let sec; try { sec = towerSection(k); } catch (e) { sec = null; } const mpm = sec ? sec.massPerM : 0; items.push({ item: `Tower ${(towerSectionList().find((x) => x.key === k) || {}).label || k}`, description: `${o.n} members (${[...o.groups].join(", ")})`, material: k.startsWith("ISMC") ? "IS 2062 E250" : "IS 1239 (Part 1) tube", qty: Math.round(o.L * 10) / 10, unit: "m", unitMass: mpm, totalMass: o.L * mpm }); }
      const T3 = tw2.config;
      const nLg = tw2.geometry.nLegs || 4;
      items.push({ item: "Tower connections allowance", description: `Gussets, splice plates, bolts: ${Math.round((T3.selfWeightFactor - 1) * 100)} % of the tower member steel (as in the dead load)`, material: "IS 2062 E250", qty: 1, unit: "lot", unitMass: tw2.steelKg * (T3.selfWeightFactor - 1), totalMass: tw2.steelKg * (T3.selfWeightFactor - 1) });
      const td = r.towerDesign;
      if (td) {
        const lp = td.legPlates, mP = lp.B / 1000 * lp.B / 1000 * lp.t / 1000 * 7850;
        items.push({ item: "Leg base plates", description: `${lp.B} x ${lp.B} x ${lp.t} mm, ${T3.legBolts.count} holes for M${T3.legBolts.dia}`, material: "IS 2062 E250", qty: nLg, unit: "nos", unitMass: mP, totalMass: nLg * mP });
        items.push({ item: "Leg anchor bolts", description: `M${T3.legBolts.dia} grade ${T3.legBolts.grade}, bond length ${Math.round(td.raft.Ld)} mm minimum`, material: `Grade ${T3.legBolts.grade}`, qty: nLg * T3.legBolts.count, unit: "nos", unitMass: 0, totalMass: 0 });
        const col = td.collars; for (const c3 of col.rows) { const mC = Math.PI * 2 * c3.R / 1000 * col.b / 1000 * col.t / 1000 * 7850; items.push({ item: `Tie collar EL ${c3.level}`, description: `Flat ring ${col.b} x ${col.t} mm round the stack, ${col.weld} mm fillet welds both faces`, material: "IS 2062 E250", qty: 1, unit: "nos", unitMass: mC, totalMass: mC }); }
        const nb = {}; const grpOf = (g) => g === "bracing" ? "bracing" : g === "horizontal" || g === "topPerimeter" ? "horizontal" : g === "strut" ? "strut" : g === "leg" ? null : "grid";
        for (const m of tw2.model.members) { const k = grpOf(m.group); if (!k) continue; const c3 = T3.joints[k]; const key2 = `M${c3.d} grade ${c3.grade}`; nb[key2] = (nb[key2] || 0) + 2 * c3.n; }
        for (const [k, q] of Object.entries(nb)) items.push({ item: `Joint bolts ${k}`, description: "End connections, 2 ends per member, with nut and washer", material: "IS 1367", qty: q, unit: "nos", unitMass: 0, totalMass: 0 });
        const rf = td.raft, vol = rf.L * rf.L * rf.Dmm / 1000 + (nLg * rf.legPed * rf.legPed + rf.stackPed * rf.stackPed) * rf.hp;
        const steelKg = (rf.astB + rf.astT) * 2 * rf.L / 1e6 * rf.L * 7850;   // two layers each face, both ways
        items.push({ item: "Raft and pedestals (concrete)", description: `Raft ${rf.L} x ${rf.L} x ${rf.Dmm} mm, ${nLg} leg pedestals ${rf.legPed} m and a stack pedestal ${rf.stackPed} m square, ${rf.hp} m high; M${rf.fck}`, material: `M${rf.fck} concrete`, qty: Math.round(vol * 100) / 100, unit: "m3", unitMass: 0, totalMass: 0 });
        items.push({ item: "Raft reinforcement", description: `\u00D8${rf.dBar} @ ${rf.spB} bottom and @ ${rf.spT} top, both ways (pedestal steel not included)`, material: `Fe ${rf.fy}`, qty: Math.round(steelKg), unit: "kg", unitMass: 1, totalMass: 0 });
      }
    }
    if (r.tower && r.tower.geometry.decks) {
      const T2 = r.tower.config, gW = r.tower.geometry, wOf = (y) => ((gW.widths || []).find((q) => Math.abs(q.y - y) < 1e-6) || { w: gW.W }).w, n2 = gW.decks.length;
      const W2 = gW.tapered ? gW.decks.map((y) => round2(wOf(y), 2)).join(" / ") : gW.W, areaD = gW.decks.reduce((s, y) => s + (gW.tri ? Math.sqrt(3) / 4 : 1) * wOf(y) ** 2, 0), perimD = gW.decks.reduce((s, y) => s + (gW.tri ? 3 : 4) * wOf(y), 0);
      items.push({ item: "Tower deck grating", description: `${n2} deck(s) at EL ${r.tower.geometry.decks.join(", ")} m, ${gW.tri ? "triangular, side " + W2 + " m," : gW.tapered ? "square, side " + W2 + " m," : W2 + " x " + W2 + " m"} less the stack opening and hatches`, material: "Grating", qty: Math.round(areaD * 10) / 10, unit: "m2", unitMass: T2.gratingDead, totalMass: areaD * T2.gratingDead });
      items.push({ item: "Tower deck railing", description: `Round the tower faces at every deck, 1.0 m with mid-rail and toe plate`, material: "Fabricated steel", qty: Math.round(perimD * 10) / 10, unit: "m", unitMass: T2.railingWeight, totalMass: perimD * T2.railingWeight });
    }
    if (ladderRun > 0) {
      items.push({
        item: "Cat ladder",
        description: `EL ${g.ladderToEl} to ${g.ladderFromEl} m with safety cage`,
        material: "Fabricated steel",
        qty: Math.round(ladderRun * 10) / 10,
        unit: "m",
        unitMass: r.input.allowances.ladderUnitWeight,
        totalMass: ladderRun * r.input.allowances.ladderUnitWeight
      });
    }
    if (r.across.required) {
      const strakeMass = r.loads.reduce((s, l) => s + l.strakes, 0);
      items.push({
        item: "Helical strakes",
        description: `3 strips, ${r.across.strakeWidthMm} mm projection over the upper ${r.across.topThirdSegments} m`,
        material: `${grade} flat ${r.input.allowances.strakeThickness} mm`,
        qty: 3,
        unit: "strip",
        unitMass: strakeMass / 3,
        totalMass: strakeMass
      });
    }
    items.push({
      item: "Miscellaneous",
      description: "Cleats, stiffeners, lugs and fixings allowance",
      material: "\u2014",
      qty: 1,
      unit: "lot",
      unitMass: r.input.allowances.miscAllowance,
      totalMass: r.input.allowances.miscAllowance
    });
    return items;
  }
  function reconcileBom(r) {
    const items = billOfMaterials(r);
    const bomTotal = items.reduce((s, x) => s + x.totalMass, 0);
    const flangeMass = items.filter((x) => x.item.startsWith("Flange")).reduce((s, x) => s + x.totalMass, 0);
    const baseItems = ["Base plate", "Top plate", "Gusset", "Foundation bolt", "Anchor plate"];
    const baseComputed = items.filter((x) => baseItems.includes(x.item)).reduce((s, x) => s + x.totalMass, 0);
    const baseAssumed = r.input.assumptions.assumedBasePartsKg;
    const difference = bomTotal - r.summary.totalWeight;
    const explained = baseComputed - baseAssumed;
    return {
      bomTotal,
      analysisTotal: r.summary.totalWeight,
      flangeMass,
      baseAssumed,
      baseComputed,
      difference,
      explained,
      unexplained: difference - explained
    };
  }
  function boltSchedule(r) {
    const b = r.base.geometry;
    const rows = [{
      location: "Foundation",
      qty: b.boltCount,
      size: `M${b.boltDia}`,
      grade: r.input.materials.foundationBoltGrade,
      pcd: b.pcd,
      gripLength: b.basePlateThickness + b.topPlateThickness + b.chairHeight,
      boltLength: r.base.foundationBoltTotalLength,
      nutAcrossFlats: b.nutAcrossFlats
    }];
    r.flanges.forEach((f2) => {
      const grip = f2.thickness * 2;
      rows.push({
        location: `Flange ${f2.index} \u2014 EL ${f2.el.toFixed(1)} m`,
        qty: f2.boltCount,
        size: `M${f2.boltSize}`,
        grade: r.input.materials.flangeBoltGrade,
        pcd: f2.pcd,
        gripLength: grip,
        // Grip + nut + washer + two threads clear, rounded up to 5 mm.
        boltLength: Math.ceil((grip + 0.8 * f2.boltSize + 2 * 3 + 5) / 5) * 5,
        nutAcrossFlats: Math.round(1.73 * f2.boltSize)
      });
    });
    return rows;
  }
  function weldSchedule(r) {
    const dev = developAll(r);
    const rows = [];
    dev.forEach((p) => {
      rows.push({
        location: `Zone ${p.zone} longitudinal`,
        type: "Full penetration butt",
        qty: p.longitudinalSeams,
        lengthEach: p.developedWidth / 1e3,
        totalLength: p.longitudinalSeams * p.developedWidth / 1e3
      });
    });
    r.zones.slice(1).forEach((z, i) => {
      const dia = z.topId + 2 * z.thickness;
      rows.push({
        location: `Zone ${r.zones[i].index}\u2013${z.index} circumferential`,
        type: "Full penetration butt",
        qty: 1,
        lengthEach: Math.PI * dia / 1e3,
        totalLength: Math.PI * dia / 1e3
      });
    });
    const b = r.base.geometry;
    rows.push({
      location: "Shell to base plate",
      type: "Double fillet",
      qty: 2,
      lengthEach: Math.PI * (r.zones[r.zones.length - 1].bottomId + 2 * r.zones[r.zones.length - 1].thickness) / 1e3,
      totalLength: 2 * Math.PI * (r.zones[r.zones.length - 1].bottomId + 2 * r.zones[r.zones.length - 1].thickness) / 1e3
    });
    rows.push({
      location: "Gusset to shell and plates",
      type: "Fillet",
      qty: b.gussetCount * 3,
      lengthEach: b.chairHeight / 1e3,
      totalLength: b.gussetCount * 3 * b.chairHeight / 1e3
    });
    return rows;
  }

  // src/engine/sheets.ts
  var n = (v, d = 0) => Number.isFinite(v) ? Number(v.toFixed(d)) : "\u2014";
  function buildSheets(r, system = "MKS") {
    const H = r.input.geometry.totalHeight;
    const nSeg = r.segments.length;
    const u = units(system);
    const comboMomentAt = (c, i) => (c.factors.WLS ?? 0) * (r.cases.moment.WLS[i] ?? 0) + (c.factors.WLG ?? 0) * (r.cases.moment.WLG[i] ?? 0) + (c.factors.EQ ?? 0) * (r.cases.moment.EQ[i] ?? 0);
    const comboShearAt = (c, i) => (c.factors.WLS ?? 0) * (r.cases.shear.WLS[i] ?? 0) + (c.factors.WLG ?? 0) * (r.cases.shear.WLG[i] ?? 0) + (c.factors.EQ ?? 0) * (r.cases.shear.EQ[i] ?? 0);
    const q = (value, d, dp) => u.q(value, d, dp);
    const col = (heading, d) => u.col(heading, d);
    const zoneTable = {
      title: "Zone geometry \u2014 fabrication zones",
      note: "Workbook sheet: ZoneGeometry. Thickness floor per IS 6533-2 cl.7.3.1.",
      columns: ["Zone", "Type", "EL top (m)", "EL bottom (m)", "Length (m)", "Cum top (m)", "Cum bottom (m)", "Top ID (mm)", "Bottom ID (mm)", "Bottom OD (mm)", "t (mm)", "Code floor (mm)", "Governing (mm)", "Result"],
      rows: r.zones.map((z) => [
        z.index,
        z.type === "cyl" ? "Cylindrical" : "Conical",
        n(z.elTop, 2),
        n(z.elBottom, 2),
        n(z.length, 2),
        n(H - z.elTop, 2),
        n(H - z.elBottom, 2),
        n(z.topId, 1),
        n(z.bottomId, 1),
        n(z.bottomId + 2 * z.thickness, 1),
        n(z.thickness, 1),
        n(z.codeFloorThickness, 1),
        n(z.governingThickness, 1),
        z.status
      ]),
      status: r.zones.map((z) => z.status),
      total: [
        "",
        "Total",
        "",
        "",
        n(r.geometryInfo.zoneLengthSum, 2),
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        r.geometryInfo.zoneLengthSum === H ? "OK \u2014 matches H" : "CHECK"
      ]
    };
    const segmentTable = {
      title: "Analysis segments \u2014 1 m subdivision",
      note: "Workbook sheet: ZoneGeometry (lower block). Diameters interpolate through each tapered zone.",
      columns: ["Seg", "Zone", "EL top (m)", "EL bot (m)", "ID top (mm)", "ID bot (mm)", "Avg ID (mm)", "Avg OD (mm)", "t (mm)", "t corroded (mm)"],
      rows: r.segments.map((s) => [
        s.index,
        s.zoneIndex,
        n(s.elTop, 1),
        n(s.elBottom, 1),
        n(s.idTop, 1),
        n(s.idBottom, 1),
        n(s.avgId, 1),
        n(s.avgOd, 1),
        n(s.thickness, 1),
        n(s.corrodedThickness, 1)
      ])
    };
    const platformTable = {
      title: "Platforms",
      note: "Inner diameter follows the shell OD at that elevation; width per cl.10.4.",
      columns: ["No", "EL (m)", "Type", "ID (m)", "OD (m)", "Sweep (deg)", "Area (m\xB2)"],
      rows: r.geometryInfo.platformDims.map((p, i) => [
        i + 1,
        n(p.el, 2),
        p.type,
        n(p.id, 3),
        n(p.od, 3),
        p.sweep,
        n(p.area, 3)
      ])
    };
    const loadsTable = {
      title: "Loads \u2014 dead and imposed, per segment",
      note: `Workbook sheet: Loads. All values in ${u.label("force")}.`,
      columns: [
        "Seg",
        col("Shell uncorr.", "force"),
        col("Shell corr.", "force"),
        col("Ladder/stair", "force"),
        col("Platform steel", "force"),
        col("Lining", "force"),
        col("Insulation", "force"),
        col("Misc", "force"),
        col("Total Wu", "force"),
        col("Imposed", "force"),
        col("Strakes", "force"),
        col("Total P", "force")
      ],
      rows: r.loads.map((l, i) => [
        i + 1,
        q(l.shellUncorroded, "force"),
        q(l.shellCorroded, "force"),
        q(l.ladderStair, "force"),
        q(l.platformSteel, "force"),
        q(l.lining, "force"),
        q(l.insulation, "force"),
        q(l.misc, "force"),
        q(l.totalMass, "force"),
        q(l.imposed, "force"),
        q(l.strakes, "force"),
        q(l.totalWithStrakes, "force")
      ]),
      total: [
        "\u03A3",
        ...["shellUncorroded", "shellCorroded", "ladderStair", "platformSteel", "lining", "insulation", "misc", "totalMass"].map((k) => q(r.loads.reduce((s2, l) => s2 + l[k], 0), "force")),
        q(r.summary.totalImposed, "force"),
        q(r.loads.reduce((s2, l) => s2 + l.strakes, 0), "force"),
        q(r.loads.reduce((s2, l) => s2 + l.totalWithStrakes, 0), "force")
      ]
    };
    const weightTable = {
      title: "Weight roll-up",
      note: "Workbook sheet: Loads (footer). Base parts are an assumption \u2014 see the assumptions list.",
      columns: ["Item", col("Weight", "force")],
      rows: [
        ["Total Wu (all segments, excluding strakes)", q(r.loads.reduce((s2, l) => s2 + l.totalMass, 0), "force", 3)],
        ["Helical strakes", q(r.loads.reduce((s2, l) => s2 + l.strakes, 0), "force", 3)],
        ["Total P (including strakes)", q(r.loads.reduce((s2, l) => s2 + l.totalWithStrakes, 0), "force", 3)],
        ["+ Base parts (assumed)", q(r.input.assumptions.assumedBasePartsKg, "force", 3)],
        ["GRAND TOTAL", q(r.summary.totalWeight, "force", 3)],
        ["Imposed (platform live) load", q(r.summary.totalImposed, "force", 3)],
        ["Dead + imposed, for foundation", q(r.base.deadPlusImposed, "force", 3)]
      ]
    };
    const massTable = {
      title: "Lumped mass, cantilever action and deflected shape",
      note: "Workbook sheets: LumpedMass, NaturalFrequency. The stack is laid on its side as a cantilever under its own mass; \u0394 is the resulting moment-area deflection that Rayleigh needs.",
      columns: ["Node", "EL (m)", "Mass M\u2099 (kg)", "h\xB7M\u2099 (kg\xB7m)", "Shear (kg)", "BM (kg\xB7m)", "\u0394\u2099 (cm)", "M\u2099\xB7\u0394\u2099", "M\u2099\xB7\u0394\u2099\xB2"],
      rows: r.nodes.map((nd, i) => {
        const d = r.frequency.deflection[i] ?? 0;
        return [
          nd.index,
          n(nd.el, 1),
          n(nd.mass, 2),
          n(nd.el * nd.mass, 1),
          n(r.frequency.nodeShear[i] ?? 0, 2),
          n(r.frequency.nodeMoment[i] ?? 0, 2),
          n(d, 4),
          n(nd.mass * d, 2),
          n(nd.mass * d * d, 2)
        ];
      }),
      total: [
        "\u03A3",
        "",
        n(r.frequency.totalWeight, 2),
        n(r.nodes.reduce((s, nd) => s + nd.el * nd.mass, 0), 1),
        "",
        "",
        "",
        n(r.frequency.sumMd, 2),
        n(r.frequency.sumMd2, 2)
      ]
    };
    const rayleighTable = {
      title: "Natural frequency \u2014 Rayleigh method",
      note: "Workbook sheet: NaturalFrequency. IS 1893 (Part 4) cl.14.2:  f\u2081 = (1/2\u03C0)\xB7\u221A( g\xB7\u03A3(M\u2099\u0394\u2099) / \u03A3(M\u2099\u0394\u2099\xB2) )",
      columns: ["Quantity", "Symbol", "Value", "Unit"],
      rows: [
        ["Young's modulus of steel", "E", n(r.fem.E, 0), "kg/cm\xB2"],
        ["Acceleration due to gravity", "g", 980, "cm/s\xB2"],
        ["Number of lumped masses", "n", r.nodes.length, "nodes"],
        ["Total lumped weight", "\u03A3M\u2099", n(r.frequency.totalWeight, 2), "kg"],
        ["Height of CG above base", "h\u0304", n(r.frequency.cgHeight, 4), "m"],
        ["Deflection at top (own weight)", "\u0394\u2081", n(r.frequency.deflection[0] ?? 0, 4), "cm"],
        ["Rayleigh numerator", "\u03A3(M\u2099\u0394\u2099)", n(r.frequency.sumMd, 3), "kg\xB7cm"],
        ["Rayleigh denominator", "\u03A3(M\u2099\u0394\u2099\xB2)", n(r.frequency.sumMd2, 3), "kg\xB7cm\xB2"],
        ["g \xB7 \u03A3(M\u2099\u0394\u2099) / \u03A3(M\u2099\u0394\u2099\xB2)", "\u03C9\xB2", n(980 * r.frequency.sumMd / (r.frequency.sumMd2 || 1), 4), "1/s\xB2"],
        ["Circular frequency", "\u03C9", n(Math.sqrt(980 * r.frequency.sumMd / (r.frequency.sumMd2 || 1)), 4), "rad/s"],
        ["Fundamental frequency", "f\u2081 = \u03C9/2\u03C0", n(r.frequency.f1, 5), "Hz"],
        ["Period of oscillation", "T = 1/f\u2081", n(r.frequency.period, 5), "s"]
      ]
    };
    const pDeltaTable = {
      title: "Second-order (P-delta) effects",
      note: "Dead weight acting through the sway deflection adds moment. For each load case the first-order moment profile is taken, the extra moment W\u00B7(\u03B4 above \u2212 \u03B4 at section) is added, the deflection is recomputed with the same moment-area stiffness, and this repeats until it settles. Dead weight only (no imposed load). " + (r.pDelta.applied ? "INCLUDED in the design moments and stresses." : "Shown for information; NOT included in the design moments (set 'P-delta' in Assumptions to include it). STAAD, in the Hyderabad report, was run without P-delta.") + " Estimated P/Pcr from the wind amplification: " + n(r.pDelta.pOverPcr, 4) + ".",
      columns: ["Load case", "Top deflection 1st order (cm)", "Top deflection 2nd order (cm)", "Base moment 1st order (kg\u00B7m)", "Base moment 2nd order (kg\u00B7m)", "Increase %", "Iterations", "Converged"],
      rows: r.pDelta.rows.map((x) => [x.label, n(x.topDeflection1Cm, 3), n(x.topDeflection2Cm, 3), n(x.baseMoment1, 0), n(x.baseMoment2, 0), n(x.increasePct, 2), x.iterations, x.converged ? "Yes" : "No"])
    };
    const femTable = {
      title: "Beam FEM cross-check (stiffness-matrix solver, as STAAD)",
      note: "Every 1 m segment is a Timoshenko beam element on the same corroded section, mass and load used elsewhere. It runs alongside the moment-area method and the two are compared. When 'Beam FEM solver' is switched on in Assumptions, the deflection and frequencies below drive the rest of the design.",
      columns: ["Quantity", "Moment-area / Rayleigh", "Beam FEM", "Difference %", "Used in design"],
      rows: [
        ["Young's modulus E (kg/cm\xB2)", n(r.fem.E, 0), n(r.fem.E, 0), "", ""],
        ["Top deflection, wind (cm)", n(r.fem.momentAreaDeflectionCm, 3), n(r.fem.topDeflectionCm, 3), n(r.fem.deflectionDiffPct, 2), r.fem.active ? "FEM" : "Moment-area"],
        ["Fundamental frequency f\u2081 (Hz)", n(r.fem.momentAreaF1, 4), n(r.fem.modes[0].frequency, 4), n(r.fem.f1DiffPct, 2), r.fem.active ? "FEM" : "Rayleigh"],
        ["Mode 2 (Hz)", "", n(r.fem.modes[1]?.frequency ?? 0, 3), "", ""],
        ["Mode 3 (Hz)", "", n(r.fem.modes[2]?.frequency ?? 0, 3), "", ""],
        ["Modes needed for 90 % mass", "", r.fem.modesFor90, "", r.fem.cumulativeParticipation[r.fem.modesFor90 - 1] >= 0.9 ? "reached" : "not reached in 10 modes"],
        ["Mass captured by first 3 modes (%)", "", n((r.fem.cumulativeParticipation[2] ?? 0) * 100, 1), "", ""],
        ["Mass captured by modes used for 90 % (%)", "", n((r.fem.cumulativeParticipation[r.fem.modesFor90 - 1] ?? 0) * 100, 1), "", ""]
      ]
    };
    const spectrumTable = {
      title: "Seismic: response spectrum vs equivalent static",
      note: "Response spectrum on the beam-FEM mode shapes with the IS 1893 spectrum, modal forces Ah\u2096\u00B7\u0393\u2096\u00B7\u03C6\u00B7W, SRSS combination and a missing-mass term at the zero-period acceleration (STAAD: SPECTRUM SRSS). Static is the IS 1893 hand method with Cv. 'Seismic method' in Assumptions picks which one feeds the load combinations.",
      columns: ["Mode", "T (s)", "Sa/g", "Mass part. %", "Base shear (kg)", "Base moment (kg\u00B7m)"],
      rows: r.seismic.spectrum.modes.map((m) => [m.index, n(m.period, 3), n(m.sa, 3), n(m.massParticipation * 100, 1), n(m.baseShear, 1), n(m.baseMoment, 0)]).concat([
        ["Missing mass (ZPA)", "", n(r.seismic.spectrum.zpaSa, 3), n((1 - r.seismic.spectrum.massCaptured) * 100, 1), n(r.seismic.spectrum.zpaBaseShear, 1), ""],
        ["Response spectrum, SRSS", "", "", n(r.seismic.spectrum.massCaptured * 100, 1), n(r.seismic.spectrum.baseShear, 1), n(r.seismic.spectrum.baseMoment, 0)],
        ["IS 1893 equivalent static", n(r.seismic.T, 3), n(r.seismic.saOverG, 3), "", n(r.seismic.staticBaseShear, 1), n(r.seismic.staticBaseMoment, 0)],
        ["Used in design", "", "", "", r.seismic.method, ""]
      ])
    };
    const modalTable = {
      title: "Modal analysis",
      note: "Flexibility-matrix eigenanalysis on the corroded section. Rayleigh (above) gives f\u2081 only and over-estimates by construction; this gives mode shapes and higher modes. Verified against the closed-form uniform cantilever to 0.02 % on the first three modes.",
      columns: ["Mode", "Frequency (Hz)", "Period (s)", "Participation Cr", "Mass participation %", "Shape at top", "Shape at mid"],
      rows: r.modal.modes.map((mm) => [
        mm.index,
        n(mm.frequency, 4),
        n(mm.period, 4),
        n(mm.participation, 4),
        n(mm.massParticipation * 100, 1),
        n(mm.shape[0], 3),
        n(mm.shape[Math.floor(mm.shape.length / 2)], 3)
      ]),
      total: ["\u03A3", "", "", "", n(r.modal.cumulativeMass * 100, 1), "", ""]
    };
    const modeShapeTable = {
      title: "First mode shape",
      note: "Deflection normalised to the top. Drives the seismic distribution and the deflected-shape display.",
      columns: ["Node", "EL (m)", "x/h", "\u0394\u2099 (cm)", "\u0394\u2099 / \u0394_top"],
      rows: r.nodes.map((nd, i) => {
        const d = r.frequency.deflection[i] ?? 0;
        const top = r.frequency.deflection[0] || 1;
        return [nd.index, n(nd.el, 1), n((H - nd.el) / H, 4), n(d, 4), n(d / top, 5)];
      })
    };
    const stiffnessTable = {
      title: "Section stiffness",
      note: "Workbook sheet: NaturalFrequency (helper block). I = \u03C0\xB7(D/2)\xB3\xB7t on the corroded section.",
      columns: ["Seg", "Mean dia (cm)", "t corr. (cm)", "I (cm\u2074)", "x from top (cm)", "\u03C6 = M/EI (1/cm)"],
      rows: r.segments.map((s, i) => [
        s.index,
        n((s.avgOd - s.corrodedThickness) / 10, 3),
        n(s.corrodedThickness / 10, 3),
        n(r.frequency.curvature.inertia[i], 0),
        n(r.frequency.curvature.x[i], 0),
        Number(r.frequency.curvature.phi[i].toExponential(3))
      ])
    };
    const staticWindTable = {
      title: "Static wind \u2014 3-second gust",
      note: "Workbook sheet: WindLoad. Pd includes Ka and the interference factor.",
      columns: [
        "Seg",
        "EL mid (m)",
        "k\u2082",
        "Vz (m/s)",
        col("Pz", "pressure"),
        col("Pd", "pressure"),
        col("Shell", "force"),
        col("Platform", "force"),
        col("Ladder/stair", "force"),
        col("Duct", "force"),
        col("Wind load", "force"),
        col("Shear", "force"),
        col("BM", "moment")
      ],
      rows: r.wind.gustPressures.map((p, i) => {
        const c = r.wind.staticComponents[i];
        return [
          p.segment,
          n(p.elMid, 1),
          n(p.k2, 4),
          n(p.vz, 2),
          q(p.pz, "pressure"),
          q(p.pd, "pressure"),
          q(c.shell, "force"),
          q(c.platform, "force"),
          q(c.ladderStair, "force"),
          q(c.duct, "force"),
          q(r.wind.staticWind.force[i], "force"),
          q(r.wind.staticWind.shear[i], "force"),
          q(r.wind.staticWind.moment[i], "moment")
        ];
      })
    };
    const gefWindTable = {
      title: "Gust-factor wind \u2014 dynamic method",
      note: `Workbook sheet: WindLoadGEF. Hourly-mean k\u2082; every force multiplied by G = ${n(r.gust.G, 4)}.`,
      columns: [
        "Seg",
        "EL mid (m)",
        "k\u2082 hourly",
        "Vz (m/s)",
        col("Pz", "pressure"),
        col("Pd", "pressure"),
        col("Shell", "force"),
        col("Platform", "force"),
        col("Ladder/stair", "force"),
        col("Duct", "force"),
        col("Wind load", "force"),
        col("Shear", "force"),
        col("BM", "moment")
      ],
      rows: r.wind.hourlyPressures.map((p, i) => {
        const c = r.wind.gefComponents[i];
        return [
          p.segment,
          n(p.elMid, 1),
          n(p.k2, 4),
          n(p.vz, 2),
          q(p.pz, "pressure"),
          q(p.pd, "pressure"),
          q(c.shell, "force"),
          q(c.platform, "force"),
          q(c.ladderStair, "force"),
          q(c.duct, "force"),
          q(r.wind.gefWind.force[i], "force"),
          q(r.wind.gefWind.shear[i], "force"),
          q(r.wind.gefWind.moment[i], "moment")
        ];
      })
    };
    const gustTable = {
      title: "Gust factor derivation",
      note: "IS 875-3 cl.10.2.",
      columns: ["Quantity", "Symbol", "Value"],
      rows: [
        ["Turbulence intensity", "I\u2095", n(r.gust.Ih, 5)],
        ["Roughness factor", "r", n(r.gust.r, 5)],
        ["Peak factor", "g\u1D65", r.gust.gv],
        ["Turbulence length scale", "L\u2095", n(r.gust.Lh, 3)],
        ["Effective breadth", "b", n(r.gust.breadth, 4)],
        ["Background factor", "B\u209B", n(r.gust.Bs, 5)],
        ["Factor", "\u03C6", n(r.gust.phi, 5)],
        ["Reduced frequency", "N", n(r.gust.N, 5)],
        ["Spectrum of turbulence", "E", n(r.gust.E, 5)],
        ["Size reduction factor", "S", n(r.gust.S, 5)],
        ["Height factor", "H\u209B", n(r.gust.Hs, 3)],
        ["Peak factor, resonant", "g_R", n(r.gust.gR, 5)],
        ["Damping", "\u03B2", n(r.gust.beta, 4)],
        ["Gust factor", "G", n(r.gust.G, 5)]
      ]
    };
    const speedTable = {
      title: "Design wind speed at the top of the stack",
      note: "Workbook sheet: AcrossWind, Part A. Hourly-mean basis, used by the across-wind and gust-factor work.",
      columns: ["Quantity", "Symbol", "Value", "Unit"],
      rows: [
        ["Height for wind calculation, H + base elevation", "H_wind", n(r.wind.factors.hWind, 2), "m"],
        ["Aerodynamic roughness length (terrain " + r.input.wind.terrainCategory + ")", "z\u2080", r.wind.factors.z0, "m"],
        ["Basic wind speed", "Vb", r.input.wind.basicWindSpeed, "m/s"],
        ["Risk coefficient (Table 1, nearest tabulated Vb)", "k\u2081", n(r.wind.factors.k1, 4), ""],
        ["Height multiplier, hourly mean", "k\u2082", n(0.1423 * Math.log(r.wind.factors.hWind / r.wind.factors.z0) * Math.pow(r.wind.factors.z0, 0.0706), 6), ""],
        ["Topography factor (IS 875-3 cl 6.3.3; 1.0 unless upwind slope > 3\xB0, then Annex C)", "k\u2083", n(r.wind.factors.k3, 3), ""],
        ["Cyclonic importance factor", "k\u2084", n(r.wind.factors.k4, 3), ""],
        ["Offshore factor", "k\u209B", n(r.wind.factors.ks, 3), ""],
        ["Design speed at top", "Vmax = Vb\xB7k\u2081\xB7k\u2082\xB7k\u2083\xB7k\u2084\xB7k\u209B", n(r.wind.factors.vMax, 5), "m/s"]
      ]
    };
    const acrossTable = {
      title: "Across-wind response",
      note: "Workbook sheet: AcrossWind. IS 6533-2 Annex A and BS 4076 cl.B3.3.",
      columns: ["Quantity", "Value", "Basis"],
      rows: [
        ["Segments in upper third, N\u2083", r.across.topThirdSegments, "ROUNDUP(H/3)"],
        ["Mean OD over upper third (m)", n(r.across.avgTopOd, 4), "geometry"],
        ["Design hourly-mean speed Vmax (m/s)", n(r.across.vMax, 3), "Vb\xB7k\u2081\xB7k\u2082\xB7k\u2083\xB7k\u2084"],
        ["Critical wind speed Vcr (m/s)", n(r.across.criticalSpeed, 3), "5\xB7D\xB7f\u2081"],
        ["Dangerous range (m/s)", `${n(r.across.dangerLow, 2)} \u2013 ${n(r.across.dangerHigh, 2)}`, "Annex A"],
        ["Check 1 \u2014 Vcr inside range", r.across.check1 ? "YES \u2014 strakes" : "No", "Annex A"],
        ["Support-condition constant k", r.input.assumptions.bs4076K, "BS 4076 Table 4"],
        ["OD at top of chimney, Dt (m)", n(r.segments[0].avgOd / 1e3, 4), "geometry"],
        ["Mass per metre, upper third (kg/m)", n(r.across.massPerMetre, 2), "Loads"],
        ["Deflection under 1 kN/m\xB2 (cm)", n(r.across.referenceDeflection, 4), "moment-area"],
        ["Deflection as used in C (m)", n(r.across.referenceDeflection / 100, 6), "\u0394/100"],
        ["Slenderness factor C", n(r.across.slendernessC, 5), "BS 4076 B3.3"],
        ["Allowable C", r.across.allowableC, "assumption"],
        ["Check 2 \u2014 C above allowable", r.across.check2 ? "YES \u2014 strakes" : "No", "BS 4076"],
        ["Computed decision", r.across.computed, "either check"],
        ["Applied decision", r.across.required ? "Strakes fitted" : "No strakes", r.input.strakesOverride ? "manual override" : "computed"]
      ]
    };
    const deflectionCaseTable = {
      title: "Static deflection case \u2014 uniform shape factor",
      note: `Workbook sheet: WindLoad, Part B. Same moment-area method as the frequency calculation, with ${r.input.assumptions.shapeFactors.deflectionUniform ? `a uniform force coefficient of ${r.input.assumptions.shapeFactors.deflectionUniform}` : "the actual shell, ladder and platform force coefficients (as STAAD)"}.`,
      columns: ["Seg", col("Force", "force"), col("Shear", "force"), col("BM", "moment")],
      rows: r.wind.deflectionCase.force.map((f2, i) => [
        i + 1,
        q(f2, "force", 3),
        q(r.wind.deflectionCase.shear[i], "force", 3),
        q(r.wind.deflectionCase.moment[i], "moment", 3)
      ])
    };
    const deflectionTable = {
      title: "Deflection check",
      columns: ["Quantity", "Value", "Allowable", "Result"],
      rows: [[
        "Deflection at top (cm)",
        n(r.wind.topDeflectionCm, 3),
        r.wind.allowableDeflectionCm,
        r.summary.status.deflection
      ]],
      status: [r.summary.status.deflection]
    };
    const seismicParams = {
      title: "Seismic parameters",
      note: "Workbook sheet: SeismicLoads, Part A. IS 1893 Part 1 and Part 4.",
      columns: ["Quantity", "Symbol", "Value"],
      rows: [
        ["Code edition", "", r.seismic.edition],
        ["Zone factor", r.seismic.edition === "IS 1893:1984" ? "F\u2080" : "Z", n(r.seismic.Z, 3)],
        ["Importance factor", "I", r.seismic.I],
        ["Response reduction factor", "R", r.seismic.R],
        ["Period of oscillation (s)", "T", n(r.seismic.T, 5)],
        ["Spectral acceleration", "Sa/g", n(r.seismic.saOverG, 5)],
        ...r.seismic.edition === "IS 1893:1984" ? [
          ["Soil-foundation coefficient", "\u03B2", n(r.seismic.beta ?? 0, 3)],
          ["Performance factor", "K", n(r.seismic.K ?? 0, 3)]
        ] : [["Response reduction factor", "R", r.seismic.R]],
        ["Design horizontal coefficient", r.seismic.edition === "IS 1893:1984" ? "\u03B1\u2095 = K\xB7\u03B2\xB7I\xB7F\u2080\xB7(Sa/g)" : "A\u2095 = (Z/2)(I/R)(Sa/g)", n(r.seismic.Ah, 6)],
        ["Base OD (cm)", "D", n(r.seismic.baseOd, 3)],
        ["Base ID corroded (cm)", "d", n(r.seismic.baseIdCorroded, 3)],
        ["Second moment of area (cm\u2074)", "I", n(r.seismic.momentOfInertia, 0)],
        ["Sectional area (cm\xB2)", "A", n(r.seismic.area, 2)],
        ["Radius of gyration (cm)", "r\u2091", n(r.seismic.radiusOfGyration, 3)],
        ["Slenderness ratio", "\u03BB = h/r\u2091", n(r.seismic.slenderness, 3)],
        ["Coefficient (Table 6)", "C\u1D65", n(r.seismic.Cv, 5)],
        ["Total weight (kg)", "W", n(r.frequency.totalWeight, 2)],
        ["Base shear (kg)", "V = C\u1D65\xB7A\u2095\xB7W", n(r.seismic.baseShear, 2)],
        ["Height of CG (m)", "h\u0304", n(r.seismic.cgHeight, 4)],
        ["Base moment (kg\xB7m)", "M = V\xB7h\u0304", n(r.seismic.baseMoment, 2)]
      ]
    };
    const seismicDist = {
      title: "Seismic distribution along height",
      note: `Workbook sheet: SeismicLoads, Part B. Table 10 factors for ${r.input.seismic.foundation}.`,
      columns: ["Node", "EL (m)", "X (m)", "X/h", "Dm", col("Moment", "moment"), "Dv", col("Shear", "force")],
      rows: r.seismic.distribution.map((d) => [
        d.node,
        n(d.el, 1),
        n(H - d.el, 1),
        n(d.xOverH, 4),
        n(d.Dm, 4),
        q(d.moment, "moment"),
        n(d.Dv, 4),
        q(d.shear, "force")
      ])
    };
    const stabilityBasis = {
      title: "Stability check basis",
      note: "Workbook sheet: StabilityCheck, header block. Kt is the ratio of the shell yield stress at design temperature to its room-temperature value.",
      columns: ["Quantity", "Symbol", "Value", "Unit"],
      rows: [
        ["Shell material grade", "", r.input.materials.shellGrade, ""],
        ["Room-temperature yield stress", "f_yo", STEEL_GRADES[r.input.materials.shellGrade], "kg/cm\xB2"],
        ["Shell design temperature", "", r.input.materials.shellDesignTemp, "\xB0C"],
        [r.input.assumptions.ktMode === "manual" ? "Temperature factor used (manual entry, Annex C)" : "Temperature factor used (IS 6533-2 Table 4, from design temperature)", "Kt", n(r.input.assumptions.ktMode === "manual" ? r.input.assumptions.ktAnnexC : temperatureFactorKtReference(r.input.materials.shellDesignTemp), 4), ""],
        [
          "Reference Kt from IS 6533-2 Table 4 at this temperature",
          "Kt_ref",
          n(temperatureFactorKtReference(r.input.materials.shellDesignTemp), 4),
          ""
        ],
        ["Allowable stress expression", "\u03C3_all", "0.5 \xB7 f_yo \xB7 Kt \xB7 A \xB7 B", "kg/cm\xB2"],
        [
          "Base allowable before A and B",
          "0.5\xB7f_yo\xB7Kt",
          n(0.5 * STEEL_GRADES[r.input.materials.shellGrade] * (r.input.assumptions.ktMode === "manual" ? r.input.assumptions.ktAnnexC : temperatureFactorKtReference(r.input.materials.shellDesignTemp)), 2),
          "kg/cm\xB2"
        ],
        ["He/D threshold for factor A = 1.0", "", r.input.assumptions.factorAThreshold, ""],
        ["Factor A above that threshold", "A", "1 / [0.84 + (0.019\xB7He/D)\xB2]", ""],
        ["He basis", "", "Height from the top of the stack to the section", ""],
        ["D/t threshold for factor B = 1.0", "", 130, ""],
        ["Sections checked", "n", r.stability.length, "nos"]
      ]
    };
    const stabilityTable = {
      title: "Shell stability \u2014 every 1 m section",
      note: `Workbook sheet: StabilityCheck. \u03C3_all = 0.5\xB7f_yo\xB7Kt\xB7A\xB7B, IS 6533-2 Annex C. Stresses in ${u.label("stress")}. "Combo" names the load combination that governs that section.`,
      columns: [
        "Seg",
        "EL (m)",
        "Zone",
        "Combo",
        col("Axial", "force"),
        col("Area", "area"),
        col("\u03C3 direct", "stress"),
        col("Design BM", "moment"),
        col("Z", "sectionMod"),
        col("\u03C3 bending", "stress"),
        col("\u03C3 combined", "stress"),
        "He (m)",
        col("Mean dia D", "len_cm"),
        "He/D",
        "Factor A",
        col("Corr. t", "len_cm"),
        "D/t",
        "Factor B",
        col("\u03C3 allowable", "stress"),
        "Util. %",
        "Result"
      ],
      rows: r.stability.map((s) => [
        s.segment,
        n(s.el, 1),
        s.zoneIndex,
        s.governingCombo,
        q(s.axialLoad, "force"),
        q(s.area, "area"),
        q(s.directStress, "stress"),
        q(s.designMoment, "moment"),
        q(s.sectionModulus, "sectionMod"),
        q(s.bendingStress, "stress"),
        q(s.combinedStress, "stress"),
        n(s.He, 2),
        q(s.meanDia, "len_cm"),
        n(s.heOverD, 4),
        n(s.factorA, 3),
        q(s.corrodedThickness, "len_cm"),
        n(s.dOverT, 2),
        n(s.factorB, 4),
        q(s.allowableStress, "stress"),
        n(s.ratio * 100, 2),
        s.status
      ]),
      status: r.stability.map((s) => s.status)
    };
    const notPassing = r.stability.filter((s) => s.status !== "PASS");
    const stabilityDiagnosisTable = {
      title: "Sections needing attention",
      note: 'Required thickness holds the current governing axial load and moment fixed \u2014 thickening a zone shifts total weight and therefore the real wind and seismic loads slightly, so re-run after applying it. "\u2014" means thickness alone cannot resolve it within a practical range; the load itself needs to change.',
      columns: [
        "Seg",
        "EL (m)",
        "Zone",
        "Result",
        "Dominant stress",
        "Limiting factor",
        "Required thickness (mm)",
        "What to change"
      ],
      rows: notPassing.length ? notPassing.map((s) => [
        s.segment,
        n(s.el, 1),
        s.zoneIndex,
        s.status,
        s.diagnosis.dominantStress === "bending" ? "Bending (wind/seismic)" : "Direct (self-weight)",
        { none: "\u2014", A: "Slenderness (He/D)", B: "Shell thinness (D/t)", both: "Both He/D and D/t" }[s.diagnosis.limitingFactor],
        Number.isFinite(s.diagnosis.requiredThicknessMm) ? n(s.diagnosis.requiredThicknessMm, 1) : "\u2014",
        s.diagnosis.note
      ]) : [["\u2014", "\u2014", "\u2014", "PASS", "\u2014", "\u2014", "\u2014", "Every section clears the check \u2014 nothing to change."]]
    };
    const b = r.base.geometry;
    const baseGeom = {
      title: "Base assembly geometry",
      note: "Workbook Input section 10. Auto-sized from the shell unless overridden.",
      columns: ["Item", "Value", "Unit"],
      rows: [
        ["Base plate outer diameter", b.basePlateOd, "mm"],
        ["Base plate inner diameter", b.basePlateId, "mm"],
        ["Base plate thickness", b.basePlateThickness, "mm"],
        ["Top plate outer diameter", b.topPlateOd, "mm"],
        ["Top plate inner diameter", b.topPlateId, "mm"],
        ["Top plate thickness", b.topPlateThickness, "mm"],
        ["Chair height", b.chairHeight, "mm"],
        ["Gusset height", b.gussetHeight, "mm"],
        ["Gusset average width", b.gussetAvgWidth, "mm"],
        ["Gusset thickness", b.gussetThickness, "mm"],
        ["Number of gussets", b.gussetCount, "nos"],
        ["Foundation bolt diameter", b.boltDia, "mm"],
        ["Nut width across flats", b.nutAcrossFlats, "mm"],
        ["Number of foundation bolts", b.boltCount, "nos"],
        ["Bolt circle diameter (PCD)", b.pcd, "mm"],
        ["Embedment required by bond — IS 456:2000 cl 26.2.1", n(r.base.embedmentBondRequired, 0), "mm"],
        ["Embedment required by concrete cone breakout — ACI 318 Ch 17 (no IS provision)", n(r.base.embedmentConeRequired, 0), "mm"],
        ["Embedment required (larger of the two; governed by " + (r.base.embedmentGoverning === "cone" ? "cone breakout" : "bond") + ")", n(r.base.embedmentRequired, 0), "mm"],
        ["Embedment provided", n(r.base.embedmentProvided, 0), "mm"],
        ["Nut + washer projection above top plate", r.base.boltTopProjection, "mm"],
        ["Total foundation bolt length (embedment + chair + projection)", n(r.base.foundationBoltTotalLength, 0), "mm"],
        ["Anchor plate side (square, at buried end of each bolt)", n(r.base.anchorPlateSide, 0), "mm"],
        ["Anchor plate thickness", n(r.base.anchorPlateThickness, 0), "mm"]
      ]
    };
    const baseCalc = {
      title: "Foundation bolt design",
      note: "Workbook sheet: BaseDesign. Brownell & Young Ch.10, two-pass neutral-axis iteration.",
      columns: ["Quantity", "Symbol", "Value"],
      rows: [
        ["Dead + imposed load (kg)", "W_D+I", n(r.base.deadPlusImposed, 2)],
        ["Design shear (kg)", "V", n(r.base.designShear, 2)],
        ["Design moment (kg\xB7m)", "M", n(r.base.designMoment, 2)],
        ["Moment for bolt design (kg\xB7m)", r.base.designMethod === "LS" ? "\u03B3_f\xB7M (factored)" : "1.5\xB7M", n(r.base.boltDesignMoment, 2)],
        ["Bolt tensile stress area, corroded (mm\xB2)", "A_b", n(r.base.boltArea, 3)],
        [r.base.designMethod === "LS" ? "Design tension strength of bolt, IS 800:2007 cl 10.3.5 (kg/cm\xB2)" : "Allowable tensile stress in bolt (kg/cm\xB2)", "\u03C3_allow", r.base.allowableBoltTensile],
        ["Bolt circle diameter (cm)", "d", n(r.base.boltCircleDia, 2)],
        ["Modular ratio (Es/Ec)", "n", r.base.modularRatio],
        ["Equivalent tension band (cm)", "t\u2081", n(r.base.t1, 5)],
        ["Equivalent compression band (cm)", "t\u2082", n(r.base.t2, 5)],
        ["Neutral axis ratio (converged)", "k", n(r.base.k, 6)],
        ["Coefficient", "C_c", n(r.base.Cc, 5)],
        ["Coefficient", "C_t", n(r.base.Ct, 5)],
        ["Coefficient", "z", n(r.base.z, 5)],
        ["Coefficient", "j", n(r.base.j, 5)]
      ]
    };
    const passRow = (label, key, dp) => [label, n(r.base.pass1[key], dp), n(r.base.pass2[key], dp)];
    const baseIteration = {
      title: "Neutral-axis iteration",
      note: "Workbook sheet: BaseDesign, Part B. Pass 1 assumes the allowable bolt stress; pass 2 re-solves from pass 1's induced stresses. Pass 2 is the design value.",
      columns: ["Quantity", "Pass 1", "Pass 2 (converged)"],
      rows: [
        passRow("Assumed bolt stress fa (kg/cm\xB2)", "fa", 2),
        passRow("Assumed concrete stress fc (kg/cm\xB2)", "fc", 3),
        passRow("Neutral axis ratio k", "k", 6),
        passRow("Coefficient Cc", "Cc", 6),
        passRow("Coefficient Ct", "Ct", 6),
        passRow("Coefficient z", "z", 6),
        passRow("Coefficient j", "j", 6),
        passRow("Tensile resultant Ft (kg)", "Ft", 3),
        passRow("Induced bolt tensile stress fs (kg/cm\xB2)", "fs", 4),
        passRow("Compressive resultant Fc (kg)", "Fc", 3),
        passRow("Induced concrete stress at PCD (kg/cm\xB2)", "fcInduced", 4)
      ]
    };
    const basePartD = {
      title: "Base plate, top plate and gusset working",
      note: "Workbook sheet: BaseDesign, Part D. Base plate: Brownell & Young Table 10.3 with 2/3 fc(max), fitted to four reports. Top plate: Brownell & Young Ch.10 expression, as in the Hyderabad report. The Brownell & Young chair expressions carry imperial constants (72 000 and 961); they are evaluated in lb/in/psi and converted back, since feeding them kg and mm understates the requirement by roughly 47\xD7.",
      columns: ["Quantity", "Value", "Unit"],
      rows: [
        [r.base.designMethod === "LS" ? "Design bending strength (fy / \u03B3m0, IS 800:2007 cl 8.2)" : "Allowable bending stress (0.66\xB7fy)", n(r.base.allowableBending, 2), "kg/cm\xB2"],
        ["Base plate free length l (skirt OD to plate OD, fitted), l/b", n(r.base.basePlateOverhang, 3) + ", " + n(r.base.basePlateOverhang / r.base.gussetSpacing, 3), "cm"],
        ["Base plate corroded thickness", n(r.base.basePlateCorrodedT, 3), "cm"],
        ["BM in base plate = |My|\xB7(2/3)\xB7fc(max)\xB7l\xB2 (B&Y Table 10.3)", n(r.base.basePlateMoment, 4), "kg\xB7cm/cm"],
        ["Induced bending stress in base plate", n(r.base.basePlateStress, 4), "kg/cm\xB2"],
        ["Top plate overhang beyond bolt circle, l", n(r.base.topPlateOverhang, 3), "cm"],
        ["Top plate corroded thickness", n(r.base.topPlateCorrodedT, 3), "cm"],
        ["Bolt load P (per bolt, at induced stress)", n(r.base.boltLoad, 4), "kg"],
        ["Gusset spacing b = \u03C0\xB7PCD / N gussets", n(r.base.gussetSpacing, 4), "cm"],
        ["Gusset design load = bolt load \xD7 gusset load factor (B&Y Eq. 10.44: P / 2lt)", n(r.base.gussetLoadKg, 1), "kg"],
        ["Top plate design load = bolt load \xD7 top plate load factor (B&Y Eq. 10.40: P is the whole bolt load)", n(r.base.topPlateLoadKg, 1), "kg"],
        ["Top plate l (skirt OD to plate OD), b/l ratio, \u03B31", n(r.base.topPlateL, 1) + " mm, " + n(Math.max(r.base.topPlateL / (r.base.gussetSpacing * 10), (r.base.gussetSpacing * 10) / r.base.topPlateL), 3) + ", " + n(r.base.topPlateGamma1, 3), ""],
        ["BM in top plate = P/(4\u03C0)\u00B7[1.3\u00B7ln(2l/(\u03C0c)) + 1 \u2212 \u03B31], c = 0.865\u00B7d (B&Y Ch.10)", n(r.base.topPlateMoment, 4), "kg\xB7cm/cm"],
        ["Induced bending stress in top plate", n(r.base.topPlateStress, 4), "kg/cm\xB2"],
        ["Gusset corroded thickness", n(r.base.gussetCorrodedT, 3), "cm"],
        ["Gusset compressive stress", n(r.base.gussetStress, 4), "kg/cm\xB2"],
        ["Gusset radius of gyration ry = t/\u221A12", n(r.base.gussetRadiusGyration, 6), "cm"],
        ["Gusset slenderness \u03BB = height/ry", n(r.base.gussetSlenderness, 4), ""],
        ["Allowable compressive stress (IS 800:1984 cl. 5.1, n = 1.4)", n(r.base.gussetAllowable, 4), "kg/cm\xB2"],
        ["\u2014 chair and gusset, Brownell & Young Ch.10 \u2014", "", ""],
        ["Radial distance skirt OD to bolt circle, a", n(r.base.boltOffset, 1), "mm"],
        ["Arc between gussets, m = 2 \xD7 bolt spacing", n(r.base.gussetArc, 1), "mm"],
        ["Chair height, h", r.base.geometry.chairHeight, "mm"],
        ["Skirt thickness required at chair (Eq 10.59)", n(r.base.skirtRequiredAtChair, 3), "mm"],
        ["Skirt thickness fitted", n(r.base.skirtFitted, 1), "mm"],
        ["Skirt utilisation at the chair", n(r.base.skirtUtilisation * 100, 1), "%"],
        ["Gusset thickness required as a column", n(r.base.gussetRequiredThickness, 3), "mm"],
        ["Gusset thickness fitted", r.base.geometry.gussetThickness, "mm"],
        ["Sloping edge to horizontal (cl.10.2 \u2265 60\xB0)", n(r.base.slopingAngle, 2), "\xB0"],
        ["Gusset reaches the base plate edge", r.base.gussetReachesEdge ? "Yes" : "No", ""]
      ]
    };
    const baseChecks = {
      title: "Foundation checks",
      columns: ["Check", "Induced", "Allowable", "Unit", "Util. %", "Result"],
      rows: [
        ...[
          ["Bolt tensile stress", r.base.boltTensileStress, r.base.allowableBoltTensile, r.base.checks.bolt],
          ["Concrete bearing at outer fibre", r.base.concreteStressOuter, r.base.allowableConcrete, r.base.checks.concrete],
          ["Bolt shear stress", r.base.boltShearStress, r.base.allowableBoltShear, r.base.checks.shear],
          ["Base plate bending", r.base.basePlateStress, r.base.allowableBending, r.base.checks.basePlate],
          ["Top plate bending", r.base.topPlateStress, r.base.allowableBending, r.base.checks.topPlate],
          ["Gusset compression", r.base.gussetStress, r.base.gussetAllowable, r.base.checks.gusset],
          ["Anchor plate bearing on concrete", r.base.anchorPlateBearingStress, r.base.anchorPlateBearingAllowable, r.base.anchorPlateBearingStatus],
          ["Anchor plate bending", r.base.anchorPlateBendingStress, r.base.allowableBending, r.base.anchorPlateBendingStatus]
        ].map(([label, induced, allow, status]) => [label, q(induced, "stress"), q(allow, "stress"), u.label("stress"), n(induced / allow * 100, 1), status]),
        // Interaction ratio, not a stress: ft/Ft + fs/Fs <= 1 (IS 800 cl. 8.9.4.5, as in the Hyderabad report).
        [r.base.designMethod === "LS" ? "Bolt tension + shear interaction (Tb/Tdb)\u00B2 + (Vsb/Vdb)\u00B2, IS 800:2007 cl 10.3.6" : "Bolt tension + shear interaction (ft/Ft)\u00B2 + (fs/Fs)\u00B2, IS 800 cl 8.9.4.5", n(r.base.boltInteraction, 3), r.base.interactionLimit, "\u2014", n(r.base.boltInteraction / r.base.interactionLimit * 100, 1), r.base.checks.interaction],
        // Length check, not a stress ratio — kept out of the map above so it
        // isn't run through the stress unit conversion.
        [
          "Anchor bolt embedment",
          n(r.base.embedmentProvided, 0),
          n(r.base.embedmentRequired, 0),
          "mm",
          n(r.base.embedmentProvided / r.base.embedmentRequired * 100, 1),
          r.base.embedmentStatus
        ],
        [
          "Concrete cone breakout — ACI 318 Ch 17, no IS provision (demand / φNcb, kg)",
          n(r.base.coneDemandKg, 0),
          n(r.base.coneCapacityKg, 0),
          "kg",
          n(r.base.coneRatio * 100, 1),
          r.base.coneStatus
        ]
      ],
      status: [r.base.checks.bolt, r.base.checks.concrete, r.base.checks.shear, r.base.checks.interaction, r.base.checks.basePlate, r.base.checks.topPlate, r.base.checks.gusset, r.base.anchorPlateBearingStatus, r.base.anchorPlateBendingStatus, r.base.embedmentStatus, r.base.coneStatus]
    };
    const flangeTable = {
      title: "Shell flange joints",
      note: `Workbook sheet: ShellFlangeDesign. Bolt tension per B&Y Eq 10.40; compressive side from Table 10.3 read on the "${r.input.assumptions.plateMomentConvention}" convention. Allowable plate stress ${r.input.assumptions.flangeAllowableFactor} \xB7 f_y. Bolt and plate are checked separately \u2014 thickness cures the plate and does nothing for the bolt.`,
      columns: [
        "No",
        "EL (m)",
        "Zone idx",
        "OD (mm)",
        "ID (mm)",
        "PCD (mm)",
        "Bolts",
        "Size",
        "t (mm)",
        "Radial width b (mm)",
        "Bolt pitch l (mm)",
        "Design BM (kg\xB7m)",
        "Wh dead max (kg)",
        "Wl dead min, corroded shell (kg)",
        col("Bolt tension P", "force"),
        "My tension",
        "Mx,My comp",
        "Governing M",
        col("\u03C3 bolt", "stress"),
        col("\u03C3 bolt allow", "stress"),
        "Bolt util. %",
        col("\u03C3 induced", "stress"),
        col("\u03C3 allow", "stress"),
        "Plate util. %",
        "Result"
      ],
      rows: r.flanges.map((f2) => [
        f2.index,
        n(f2.el, 2),
        f2.zoneIndex,
        f2.outerDia,
        f2.innerDia,
        f2.pcd,
        f2.boltCount,
        `M${f2.boltSize}`,
        f2.thickness,
        n(f2.radialWidth, 2),
        n(f2.boltPitch, 2),
        n(f2.designMoment, 2),
        n(f2.wDeadMax, 2),
        n(f2.wDeadMin, 2),
        q(f2.boltTension, "force"),
        n(f2.myTension, 2),
        n(f2.mComp, 2),
        f2.governingMoment,
        q(f2.boltStress, "stress"),
        q(f2.allowableBoltStress, "stress"),
        n(f2.boltRatio * 100, 1),
        q(f2.inducedStress, "stress"),
        q(f2.allowableStress, "stress"),
        n(f2.ratio * 100, 1),
        f2.status
      ]),
      status: r.flanges.map((f2) => f2.status)
    };
    const nSegLast = nSeg - 1;
    const caseTable = {
      title: "Primary load cases",
      note: "Base values are at the bottom of the lowest segment. Axial cases carry no lateral force and lateral cases carry no axial load; the combinations below mix them.",
      columns: ["Case", "Description", "Type", col("Base axial", "force"), col("Base shear", "force"), col("Base moment", "moment")],
      rows: PRIMARY_CASES.map((c) => {
        const axial = c.id === "DL" ? r.cases.DL[nSegLast] : c.id === "LL" ? r.cases.LL[nSegLast] : 0;
        const shear = c.kind === "lateral" ? r.cases.shear[c.id][nSegLast] ?? 0 : 0;
        const moment = c.kind === "lateral" ? r.cases.moment[c.id][nSegLast] ?? 0 : 0;
        return [
          c.id,
          c.name,
          c.kind === "axial" ? "Axial" : "Lateral",
          q(axial, "force"),
          q(shear, "force"),
          q(moment, "moment")
        ];
      })
    };
    const baseJoint = nSeg + 1;
    const enabledCombos = r.combinations.filter((c) => c.enabled);
    const reactionRows = [];
    PRIMARY_CASES.forEach((c) => {
      const lat = c.kind === "lateral";
      const ax = c.id === "DL" ? r.cases.DL[nSegLast] : c.id === "LL" ? r.cases.LL[nSegLast] : c.id === "EQV" ? (r.cases.EQV ? r.cases.EQV[nSegLast] ?? 0 : 0) : 0;
      reactionRows.push([baseJoint, c.id, q(lat ? -(r.cases.shear[c.id][nSegLast] ?? 0) : 0, "force"), q(ax, "force"), q(0, "force"), q(0, "moment"), q(0, "moment"), q(lat ? r.cases.moment[c.id][nSegLast] ?? 0 : 0, "moment")]);
    });
    enabledCombos.forEach((c) => {
      reactionRows.push([baseJoint, c.id, q(-comboShearAt(c, nSegLast), "force"), q(comboAxial(c, r.cases, nSegLast), "force"), q(0, "force"), q(0, "moment"), q(0, "moment"), q(comboMomentAt(c, nSegLast), "moment")]);
    });
    const fsets = r.summary.foundationSets || [];
    const foundationComboTable = {
      title: "Foundation design per combination",
      note: `Same basis as taking the STAAD support reactions for each load combination into a foundation design. Every combination marked Foundation is carried to the base. Vertical load: as-built dead weight plus imposed load where the combination has it; minimum dead weight (shell corroded, ${n(r.summary.minimumDeadWeight, 0)} kg) where it does not, since less weight means more uplift. ${r.designMethod === "LS" ? "Limit state: moment and shear are the FACTORED combination values (IS 800:2007 Table 4), compared with design strengths; combinations with a dead-load factor of 0.9 use the minimum dead weight, the others the as-built weight." : "Moment and shear are the combination values divided by their lateral factor (a combination with 1.5 WL is not used at 1.5 in working stress)."} Ratio = largest of bolt tension, concrete bearing, bolt shear, base plate, top plate and gusset stress over their allowables. The governing combination is the one reported in Foundation checks.`,
      columns: ["Combo", "Code basis", col("Vertical W", "force"), col("Shear V", "force"), col("Moment M", "moment"), "Bolt load (kg)", col("Bolt stress", "stress"), col("Concrete", "stress"), col("Base plate", "stress"), "Ratio", "Governs"],
      rows: (r.base.perCombination || []).map((x) => [x.id, x.clause || "user defined", q(x.W, "force"), q(x.V, "force"), q(x.M, "moment"), n(x.boltLoad, 0), q(x.boltStress, "stress"), q(x.concreteStress, "stress"), q(x.basePlateStress, "stress"), n(x.ratio, 3), x.id === r.base.governingCombo ? "governs" : ""])
    };
    const reactionTable = {
      title: "Support reactions (base joint)",
      note: `Same layout as the STAAD SUPPORT REACTIONS listing. Joint ${baseJoint} is the fixed base. Reactions are the forces the foundation exerts on the stack: FORCE-Y is vertical (up positive), FORCE-X is opposite to the wind or seismic direction, MOM-Z is the overturning moment. The model is two-dimensional, so FORCE-Z, MOM-X and MOM-Y are zero. Primary cases are unfactored; C1 and the other combination ids are those of the Load combinations table.`,
      columns: ["Joint", "Load", col("FORCE-X", "force"), col("FORCE-Y", "force"), col("FORCE-Z", "force"), col("MOM-X", "moment"), col("MOM-Y", "moment"), col("MOM-Z", "moment")],
      rows: reactionRows
    };
    let govCombo = enabledCombos[0];
    let govRatio = -1;
    enabledCombos.filter((c) => Object.values(c.factors).every((f) => Math.abs(f) <= 1)).forEach((c) => {
      const mx = Math.max(...r.stability.map((x) => x.comboRatios[c.id] ?? 0));
      if (mx > govRatio) { govRatio = mx; govCombo = c; }
    });
    const memberRows = [];
    if (govCombo) {
      const fmtAx = (v) => (v === 0 ? "0.0" : `${n(u.v(Math.abs(v), "stress"), u.system === "SI" ? 3 : 1)} ${v < 0 ? "T" : "C"}`);
      r.stability.forEach((row, i) => {
        const A = row.area, Z = row.sectionModulus;
        const sect = (axial, moment, shear) => {
          const direct = A > 0 ? axial / A : 0;
          const bend = Z > 0 ? moment * 100 / Z : 0;
          const shr = A > 0 ? shear / (0.5 * A) : 0;
          return [fmtAx(direct), n(u.v(0, "stress"), 1), n(u.v(bend, "stress"), u.system === "SI" ? 3 : 1), n(u.v(direct + bend, "stress"), u.system === "SI" ? 3 : 1), n(u.v(shr, "stress"), u.system === "SI" ? 3 : 1), n(0, 1)];
        };
        const topAxial = i > 0 ? comboAxial(govCombo, r.cases, i - 1) : 0;
        const topMoment = i > 0 ? comboMomentAt(govCombo, i - 1) : 0;
        const topShear = i > 0 ? comboShearAt(govCombo, i - 1) : 0;
        memberRows.push([i + 1, govCombo.id, ".0", ...sect(topAxial, topMoment, topShear)]);
        memberRows.push(["", "", "1.0", ...sect(comboAxial(govCombo, r.cases, i), comboMomentAt(govCombo, i), comboShearAt(govCombo, i))]);
      });
    }
    const memberStressTable = {
      title: `Member stresses, combination ${govCombo ? govCombo.id : "-"} (${govCombo ? govCombo.name : ""})`,
      note: `Same layout as the STAAD MEMBER STRESSES listing, for the unfactored combination that gives the highest utilisation (combinations with load factors above 1, such as the uplift check, are left out so the stresses are service stresses like STAAD's). Member 1 is the top segment; SECT .0 is the top of the segment and 1.0 the bottom. Stresses in ${u.label("stress")}: AXIAL is the dead load over the corroded area (C compression, T tension), BEND-Z is M/Z, COMBINED is their sum (the same value the Shell stability table checks), SHEAR-Y is V divided by the shear area A/2, as in the beam model. BEND-Y and SHEAR-Z are zero in this two-dimensional model. Not a local buckling check.`,
      columns: ["Memb", "Ld", "Sect", "AXIAL", "BEND-Y", "BEND-Z", "COMBINED", "SHEAR-Y", "SHEAR-Z"],
      rows: memberRows
    };
    const forceRows = [];
    enabledCombos.forEach((c) => {
      r.stability.forEach((row, i) => {
        const tAx = i > 0 ? comboAxial(c, r.cases, i - 1) : 0;
        const tSh = i > 0 ? comboShearAt(c, i - 1) : 0;
        const tMo = i > 0 ? comboMomentAt(c, i - 1) : 0;
        forceRows.push([i + 1, i + 1, c.id, q(tAx, "force"), q(tSh, "force"), q(tMo, "moment")]);
        forceRows.push(["", i + 2, "", q(comboAxial(c, r.cases, i), "force"), q(comboShearAt(c, i), "force"), q(comboMomentAt(c, i), "moment")]);
      });
    });
    const memberForcesTable = {
      title: "Member end forces, every enabled combination",
      note: "Same idea as the STAAD MEMBER END FORCES listing: for each member (1 m segment, numbered from the top), the force at its start joint and at its end joint, for every enabled load combination. Axial is positive in compression, shear and moment are the values the section below the joint resists. Joint 1 is the free top; the last joint is the fixed base.",
      columns: ["Memb", "Joint", "Load", col("AXIAL", "force"), col("SHEAR", "force"), col("MOMENT", "moment")],
      rows: forceRows
    };
    const comboTable = {
      title: "Load combinations",
      note: "Default set = IS 6533 (Part 2):1989 cl 6.5 (a) to (d): dead + wind and dead + earthquake, each with and without the platform imposed load; wind and earthquake are never combined. Every section is checked against each enabled combination and reports the worst. Combinations marked Foundation are each carried to the base: anchor bolts, chair, concrete, overturning and the RC footing are checked for every one of them (see Foundation > Foundation design per combination). Those without imposed load use the minimum (corroded) dead weight, which is what governs uplift. Stress increase (cl 7.10) is allowed only with earthquake and is off by default.",
      columns: [
        "Combo",
        "Expression",
        "Name",
        "Code basis",
        "Allow. factor",
        "Enabled",
        "Foundation",
        col("Base shear", "force"),
        col("Base moment", "moment"),
        "Governs at"
      ],
      rows: r.combinations.map((c) => {
        const enabled = c.enabled;
        const shear = enabled ? comboShearAt(c, nSegLast) : 0;
        const moment = enabled ? comboMomentAt(c, nSegLast) : 0;
        const governs = r.stability.filter((row) => row.governingCombo === c.id).length;
        return [
          c.id,
          comboExpression(c),
          c.name,
          c.clause || "user defined",
          n(c.allowableFactor, 2),
          enabled ? "Yes" : "No",
          c.foundation ? "Yes" : "No",
          enabled ? q(shear, "force") : "\u2014",
          enabled ? q(moment, "moment") : "\u2014",
          enabled ? `${governs} of ${r.stability.length} sections` : "\u2014"
        ];
      })
    };
    const dev = developAll(r);
    const devTable = {
      title: "Plate development",
      note: `Neutral-axis development. A cone unrolls into an annular sector; radii and included angle are given for marking out. Nested against ${r.input.assumptions.plateLengthLimit} \xD7 ${r.input.assumptions.plateWidthLimit} mm stock.`,
      columns: [
        "Zone",
        "Type",
        "t (mm)",
        "Mean dia top (mm)",
        "Mean dia bottom (mm)",
        "Slant (mm)",
        "Developed length (mm)",
        "Developed width (mm)",
        "R inner (mm)",
        "R outer (mm)",
        "Sector angle (\xB0)",
        "Plates",
        "Long. seams",
        "Area (m\xB2)",
        col("Mass", "force")
      ],
      rows: dev.map((p) => [
        p.zone,
        p.type,
        p.thickness,
        n(p.meanDiaTop, 1),
        n(p.meanDiaBottom, 1),
        n(p.slant, 1),
        n(p.developedLength, 1),
        n(p.developedWidth, 1),
        p.innerRadius ? n(p.innerRadius, 0) : "\u2014",
        p.outerRadius ? n(p.outerRadius, 0) : "\u2014",
        p.includedAngle ? n(p.includedAngle, 3) : "360",
        p.plateCount,
        p.longitudinalSeams,
        n(p.areaM2, 3),
        q(p.massKg, "force")
      ]),
      total: [
        "",
        "Total",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        dev.reduce((s2, p) => s2 + p.plateCount, 0),
        dev.reduce((s2, p) => s2 + p.longitudinalSeams, 0),
        n(dev.reduce((s2, p) => s2 + p.areaM2, 0), 3),
        q(dev.reduce((s2, p) => s2 + p.massKg, 0), "force")
      ]
    };
    const bom = billOfMaterials(r);
    const bomTable = {
      title: "Bill of materials",
      columns: ["Item", "Description", "Material", "Qty", "Unit", col("Unit mass", "force"), col("Total mass", "force")],
      rows: bom.map((b2) => [b2.item, b2.description, b2.material, n(b2.qty, 1), b2.unit, q(b2.unitMass, "force"), q(b2.totalMass, "force")]),
      total: ["", "TOTAL", "", "", "", "", q(bom.reduce((s2, b2) => s2 + b2.totalMass, 0), "force")]
    };
    const rec = reconcileBom(r);
    const recTable = {
      title: "BOM against the analysis mass",
      note: "The two will not agree, and the reasons are worth stating rather than hiding.",
      columns: ["Line", col("Mass", "force")],
      rows: [
        ["Bill of materials total", q(rec.bomTotal, "force")],
        ["Analysis total weight", q(rec.analysisTotal, "force")],
        ["Difference", q(rec.difference, "force")],
        [
          `\u2014 flange rings (${n(rec.flangeMass, 0)}), already included in both totals above \u2014 not a source of the gap`,
          q(0, "force")
        ],
        [
          `\u2014 base parts as detailed (${n(rec.baseComputed, 0)}) less the assumption (${n(rec.baseAssumed, 0)})`,
          q(rec.baseComputed - rec.baseAssumed, "force")
        ],
        ["Unexplained residue", q(rec.unexplained, "force")]
      ]
    };
    const bolts = boltSchedule(r);
    const boltTable = {
      title: "Bolt schedule",
      note: "Flange bolt length is grip + nut + washer + two threads clear, rounded up to 5 mm.",
      columns: ["Location", "Qty", "Size", "Grade", "PCD (mm)", "Grip (mm)", "Bolt length (mm)", "Nut A/F (mm)"],
      rows: bolts.map((b2) => [b2.location, b2.qty, b2.size, b2.grade, b2.pcd, n(b2.gripLength, 0), b2.boltLength, b2.nutAcrossFlats]),
      total: ["TOTAL", bolts.reduce((s2, b2) => s2 + b2.qty, 0), "", "", "", "", "", ""]
    };
    const welds = weldSchedule(r);
    const weldTable = {
      title: "Weld schedule",
      columns: ["Location", "Type", "Qty", "Length each (m)", "Total length (m)"],
      rows: welds.map((w) => [w.location, w.type, w.qty, n(w.lengthEach, 3), n(w.totalLength, 3)]),
      total: ["TOTAL", "", welds.reduce((s2, w) => s2 + w.qty, 0), "", n(welds.reduce((s2, w) => s2 + w.totalLength, 0), 2)]
    };
    const findingsTable = {
      title: "Validation findings",
      note: "Errors mean the design is not buildable or breaches a code minimum. Warnings mean the result is suspect. Advice is legitimate but a reviewer will ask about it.",
      columns: ["Severity", "Finding", "Detail", "Clause", "Where"],
      rows: r.findings.length ? r.findings.map((x) => [x.severity.toUpperCase(), x.title, x.detail, x.clause ?? "\u2014", x.where]) : [["\u2014", "No findings", "Every check passed without comment.", "\u2014", "\u2014"]],
      status: r.findings.map((x) => x.severity === "error" ? "CHECK" : x.severity === "warning" ? "REVIEW" : "PASS")
    };
    const summaryTable = {
      title: "Design summary",
      note: "Workbook sheet: Summary.",
      columns: ["Quantity", "Value", "Unit"],
      rows: [
        ["Total height", n(H, 2), "m"],
        ["Calculation engine", `${ENGINE_VERSION} (${ENGINE_DATE})`, ""],
        ["Stack type", r.zones.some((z) => z.type === "cone") ? "Flared" : "Straight", ""],
        ["Number of fabrication zones", r.zones.length, "nos"],
        ["Zone length check", r.geometryInfo.zoneLengthSum === H ? "OK \u2014 matches H" : "CHECK", ""],
        ["Sections checked (stability)", r.stability.length, "nos"],
        ["Flanges checked", r.flanges.length, "nos"],
        ["Number of analysis segments", nSeg, "nos"],
        ["Flare height", n(r.geometryInfo.flareHeight, 2), "m"],
        ["Total weight including base parts", n(r.summary.totalWeight, 2), "kg"],
        ["Imposed load", n(r.summary.totalImposed, 2), "kg"],
        ["Height of CG above base", n(r.summary.cgHeight, 3), "m"],
        ["Fundamental frequency f\u2081", n(r.summary.naturalFrequency, 5), "Hz"],
        ["Period T", n(r.summary.period, 5), "s"],
        ["Helical strakes", r.summary.strakesRequired ? "Required" : "Not required", ""],
        ["Total projected area", n(r.wind.projectedArea, 3), "m\xB2"],
        ["Area averaging factor Ka", n(r.wind.ka, 5), ""],
        ["Gust factor G", n(r.gust.G, 5), ""],
        ["Wind base shear \u2014 static", n(r.wind.staticWind.baseShear, 2), "kg"],
        ["Wind base shear \u2014 GEF", n(r.wind.gefWind.baseShear, 2), "kg"],
        ["Seismic base shear", n(r.seismic.baseShear, 2), "kg"],
        ["Wind base moment \u2014 static", n(r.wind.staticWind.baseMoment, 2), "kg\xB7m"],
        ["Wind base moment \u2014 GEF", n(r.wind.gefWind.baseMoment, 2), "kg\xB7m"],
        ["Seismic base moment", n(r.seismic.baseMoment, 2), "kg\xB7m"],
        ["Critical section", `EL ${n(r.summary.criticalSection.el, 1)} m (segment ${r.summary.criticalSection.segment})`, ""],
        ["Peak utilisation", n(r.summary.criticalSection.ratio * 100, 1), "%"],
        ["Base utilisation", n(r.summary.criticalSection.baseRatio * 100, 1), "%"],
        ["Governing combination", r.summary.governingCase, ""],
        ["Combinations evaluated", r.combinations.filter((c) => c.enabled).length + " of " + r.combinations.length, ""],
        ["Design base shear", n(r.summary.designShear, 2), "kg"],
        ["Design base moment", n(r.summary.designMoment, 2), "kg\xB7m"],
        ["Deflection at top", n(r.summary.topDeflectionCm, 3), "cm"]
      ]
    };
    const statusTable = {
      title: "Check roll-up",
      columns: ["Check", "Result"],
      rows: [
        ["Shell thickness \u2014 cl.7.3.1", r.summary.status.thickness],
        ["Shell stability \u2014 Annex C", r.summary.status.stability],
        ["Overturning & sliding", r.summary.status.globalStability],
        ["Concrete footing (RC pad)", r.padFooting.specified ? r.summary.status.footing : "Not specified"],
        ["Deflection \u2014 serviceability", r.summary.status.deflection],
        ["Foundation", r.summary.status.base],
        ["Flange joints", r.summary.status.flange],
        ["Fatigue under vortex shedding \u2014 IS 800 Section 13", r.fatigue?.on === false ? "Not checked" : r.summary.status.fatigue ?? "PASS"],
        ["FINAL STATUS", r.summary.status.overall]
      ],
      status: [
        r.summary.status.thickness,
        r.summary.status.stability,
        r.summary.status.globalStability,
        r.padFooting.specified ? r.summary.status.footing : "PASS",
        r.summary.status.deflection,
        r.summary.status.base,
        r.summary.status.flange,
        r.fatigue?.on === false ? "PASS" : r.summary.status.fatigue ?? "PASS",
        r.summary.status.overall
      ]
    };
    // ---- foundation loads handed to the client (pedestals and footing are by the client) ----
    const fdnTables = (() => {
      const fF = (v, d = 0) => system === "SI" ? n(v * G / 1e3, Math.max(d, 2)) : n(v, d), uF = system === "SI" ? "kN" : "kg";
      const fM = (v, d = 0) => system === "SI" ? n(v * G / 1e3, Math.max(d, 2)) : n(v, d), uM = system === "SI" ? "kN\u00B7m" : "kg\u00B7m";
      const out = [];
      const B = r.base, bg = B.geometry;
      if (r.tower) {
        const tw = r.tower, T = tw.config;
        // loads ON the foundation: reaction reversed for the horizontal forces and moments; FY + = downward (compression), \u2212 = uplift
        const onF = (x) => ({ V: x[1], Hx: -x[0], Hz: -x[2], Mx: -x[3], Mz: -x[5] });
        const sup = (rows) => [...r.tower.wsReactions[0].legs.map((_, L) => L).map((L) => ({ name: "Leg " + (L + 1), get: (row) => row.legs[L] })), { name: "Stack base", get: (row) => row.stack }].map((s) => {
          let comp = null, upl = null, sh = null, mo = null;
          for (const row of rows) { const f = onF(s.get(row)); const H = Math.hypot(f.Hx, f.Hz), M = Math.hypot(f.Mx, f.Mz);
            if (!comp || f.V > comp.v) comp = { v: f.V, c: row.name, H }; if (!upl || f.V < upl.v) upl = { v: f.V, c: row.name, H }; if (!sh || H > sh.v) sh = { v: H, c: row.name, V: f.V }; if (!mo || M > mo.v) mo = { v: M, c: row.name }; }
          return [s.name, `${fF(comp.v)} (${comp.c})`, upl.v < 0 ? `${fF(-upl.v)} (${upl.c})` : "none", `${fF(sh.v)} (${sh.c}), with V ${fF(sh.V)}`, mo.v > 1e-6 ? `${fM(mo.v)} (${mo.c})` : "0 (pinned)"];
        });
        const legPos = r.tower.geometry.tri ? r.tower.geometry.legPlan.map(([x, z]) => `(${n(x - r.tower.geometry.legPlan[0][0], 3)}, ${n(-z + r.tower.geometry.legPlan[0][1], 3)})`) : ["(0, 0)", `(${n(T.baseWidth, 3)}, 0)`, `(${n(T.baseWidth, 3)}, ${n(T.baseWidth, 3)})`, `(0, ${n(T.baseWidth, 3)})`];
        out.push({ title: "Support positions and axes", note: "Plan coordinates in m from leg 1, x along face 1, z across. Y is vertical. Loads below are the loads ON the foundation: V positive = downward (compression), negative = uplift; horizontal forces and moments are the support reactions reversed.", columns: ["Support", "Plan position x, z (m)", "Support condition"],
          rows: [...legPos.map((p, L) => ["Leg " + (L + 1), p, T.legSupport]), ["Stack base", `(${n(T.baseWidth / 2, 3)}, ${n(r.tower.geometry.tri ? T.baseWidth / (2 * Math.sqrt(3)) : T.baseWidth / 2, 3)})`, T.stackBase === "envelope" ? "fixed and pinned (envelope)" : T.stackBase]] });
        const WSn = "Working (unfactored) loads: for soil pressure, overturning and sliding (IS 456 cl 20). Includes wind on every one of the 8 directions.", LSn = "Factored loads (IS 800 Table 4 / IS 875-5 combinations): for the RC design of the pedestals, footing and anchorage (IS 456 limit state).";
        for (const [lab, rows, note] of [["working (unfactored)", tw.wsReactions, WSn], ["factored", tw.lsReactions, LSn]]) {
          out.push({ title: `Design loads per support \u2014 ${lab}`, note, columns: ["Support", `Largest compression V (${uF})`, `Largest uplift (${uF})`, `Largest horizontal shear H (${uF})`, `Largest moment (${uM})`], rows: sup(rows) });
          out.push({ title: `All combinations \u2014 ${lab} (${uF}, ${uM})`, note: "One row per combination and support. V + down; Hx, Hz and Mx, Mz as loads on the foundation.", columns: ["Combination", "Support", "V", "Hx", "Hz", "Mx", "Mz"],
            rows: rows.flatMap((row) => [...row.legs.map((x, L) => ["Leg " + (L + 1), x]), ["Stack base", row.stack]].map(([s, x]) => { const f = onF(x); return [row.name, s, fF(f.V), fF(f.Hx), fF(f.Hz), fM(f.Mx), fM(f.Mz)]; })) });
        }
        const lb = tw.bolts, lp = r.towerDesign?.legPlates;
        out.push({ title: "Anchor bolts and base plates to be cast in", note: "Bolts and plates are designed by Veda; the client designs the pedestal round them. Keep at least the edge distance shown from each bolt to the pedestal face, and the projection above the concrete for grout, plate, washer and nuts.", columns: ["Item", "Leg anchors (each leg)", "Stack base anchors"], rows: [
          ["Bolts", `${lb.count} x M${lb.dia}, grade ${lb.grade}`, `${bg.boltCount} x M${bg.boltDia}, grade ${r.input.materials.foundationBoltGrade}`],
          ["Layout", `PCD ${n(lb.pcd * 1e3, 0)} mm, square round the leg`, `PCD ${n(bg.pcd, 0)} mm`],
          ["Base plate", lp ? `${lp.B} x ${lp.B} x ${lp.t} mm` : "\u2014", `ring OD ${n(bg.basePlateOd, 0)} / ID ${n(bg.basePlateId, 0)}, ${n(bg.basePlateThickness, 0)} mm`],
          ["Embedment (below top of concrete)", r.towerDesign?.raft?.embed ? `${n(r.towerDesign.raft.embed, 0)} mm` : "by the client for the uplift above (IS 456 cl 26.2.1)",
            [...tw.wsReactions, ...tw.lsReactions].some((x) => x.stack[1] < 0) ? `${n(B.embedmentProvided, 0)} mm (IS 456 cl 26.2.1 / cone)` : "no uplift at the stack base in any combination: locating anchorage only, length by the client"],
          ["Corrosion allowance on bolts", `${n(r.input.materials.foundationBoltCA ?? 0, 1)} mm`, `${n(r.input.materials.foundationBoltCA ?? 0, 1)} mm`],
          ["Edge distance, bolt to pedestal face", "by the client's anchorage design (concrete breakout governs; IS 456 has no provision)", "by the client's anchorage design"]
        ] });
      } else {
        const fs = r.summary.foundationSets || [];
        out.push({ title: "Design loads at the stack base \u2014 working (unfactored)", note: "Loads ON the foundation at the underside of the base plate: W downward, M overturning, V horizontal shear. W with imposed load uses the as-built dead weight; without it, the minimum (corroded) weight for uplift. For soil pressure, overturning and sliding (IS 456 cl 20).", columns: ["Combination", "Clause", `W (${uF})`, `Minimum dead W (${uF})`, `M (${uM})`, `V (${uF})`],
          rows: fs.map((s) => [s.id + " \u2014 " + s.name, s.clause || "", fF(s.W), fF(s.Wdead), fM(s.M), fF(s.V)]) });
        if (r.designMethod === "LS") out.push({ title: "Design loads at the stack base \u2014 factored", note: "For the RC design of the pedestal, footing and anchorage (IS 456 limit state).", columns: ["Combination", `W (${uF})`, `M (${uM})`, `V (${uF})`], rows: (B.perCombination || []).map((x) => [x.id + " \u2014 " + x.name, fF(x.W), fM(x.M), fF(x.V)]) });
        out.push({ title: "Anchor bolts and base plate to be cast in", note: "Bolts and plates are designed by Veda; the client designs the pedestal round them.", columns: ["Item", "Value"], rows: [
          ["Bolts", `${bg.boltCount} x M${bg.boltDia}, grade ${r.input.materials.foundationBoltGrade}, PCD ${n(bg.pcd, 0)} mm`],
          ["Base plate", `ring OD ${n(bg.basePlateOd, 0)} / ID ${n(bg.basePlateId, 0)}, ${n(bg.basePlateThickness, 0)} mm`],
          ["Embedment / total bolt length", `${n(B.embedmentProvided, 0)} mm / ${n(B.foundationBoltTotalLength ?? 0, 0)} mm`],
          ["Corrosion allowance on bolts", `${n(r.input.materials.foundationBoltCA ?? 0, 1)} mm`],
          ["Edge distance, bolt to pedestal face", "by the client's anchorage design (concrete breakout governs; IS 456 has no provision)"]
        ] });
      }
      return out;
    })();
    // ---- fatigue under vortex shedding ----
    const FT = r.fatigue || { on: false, rows: [], modes: [] };
    const fatBasisTable = {
      title: "Fatigue under vortex shedding \u2014 basis",
      note: FT.on === false ? "Fatigue check switched off in Assumptions." : (FT.basis || "") + (FT.error ? " ERROR: " + FT.error : ""),
      columns: ["Quantity", "Value", "Source"],
      rows: FT.on === false ? [] : [
        ["Structural damping, logarithmic decrement \u03b4s", n(FT.delta, 3), FT.deltaSource],
        ["Partial safety factor for fatigue strength \u03b3mft", n(FT.gamma, 2), `IS 800:2007 Table 25: ${(r.input.assumptions.fatigueFailSafe ? "fail-safe" : "non-fail-safe")}, inspection and access ${(r.input.assumptions.fatigueInspection ?? "poor")}`],
        ["Partial safety factor for loads \u03b3mf", "1.00", "IS 800:2007 cl 13.2.3.1"],
        ["Fatigue life", n(FT.life, 0) + " years", "IS 875-3:2015 Table 1 (general structures, 50 years) unless entered"],
        ["Strouhal number St (circular)", n(FT.St, 2), "EN 1991-1-4 Table E.1"],
        ["Air density / kinematic viscosity", "1.25 kg/m\u00b3 / 15 \u00d7 10\u207b\u2076 m\u00b2/s", "EN 1991-1-4 E.1.5.2.2, E.1.3.4"],
        ["Bandwidth factor \u03b50", n(FT.eps0, 1), "EN 1991-1-4 E.1.5.2.6 (recommended 0.3)"],
        ["Wind speed for vm and v0 = 0.2 vm", "Vb \u00b7 k2 (hourly, Table 2) \u00b7 k3 \u00b7 k4 at the antinode, k1 = 1.0", "IS 875-3:2015 cl 6.4; 50-year characteristic mean as EN 1991-1-4 E.1.5.2.6"],
        ["Strakes", r.across.required ? `fitted from El ${n(r.input.geometry.totalHeight - r.across.topThirdSegments, 1)} m: a mode whose antinode lies there is taken as suppressed` : "none", "IS 6533-2 Annex A"],
        ["Flange and leg-splice bolts", r.input.assumptions.fatigueBoltsPreloaded ? "preloaded (tensioned)" : "not preloaded: tension half-cycle less the minimum dead weight", "IS 800:2007 Table 26(c), note to detail 42"],
        ...(FT.notes || []).map((x) => ["Note", x, ""])
      ]
    };
    const fatModeTable = {
      title: "Vortex response of each mode (EN 1991-1-4 Annex E, method 1)",
      note: "y_F,max/b = (1/St\u00b2)(1/Sc) K Kw clat, written for the actual mode shape: the generalised mass is that of the whole " + (r.tower ? "stack + tower frame" : "stack") + " with the stack's largest displacement taken as 1, so Sc uses me = Mgen / \u222b\u03a6\u00b2 over the stack. Kw is capped at 0.6. Cycles N = 2 T f \u03b50 (vcrit/v0)\u00b2 exp(\u2212(vcrit/v0)\u00b2). A mode is not excited when vcrit > 1.25 vm (E.1.3), when its antinode is in the straked length, or when the stack carries under 1 % of its energy.",
      columns: ["Mode", "f (Hz)", "Excited", "vcrit (m/s)", "vm (m/s)", "Re", "clat", "Sc", "K", "Kw", "Lj/b", "y_F,max (mm)", "y/b", "Cycles N"],
      rows: (FT.modes || []).map((m) => [m.label + (r.tower ? " (" + m.base + ")" : ""), n(m.frequency, 3), m.excited ? "yes" : "no \u2014 " + (m.reason || ""), m.excited ? n(m.vcrit, 2) : "\u2014", m.excited ? n(m.vm, 1) : "\u2014", m.excited ? m.Re.toExponential(2) : "\u2014", m.excited ? n(m.clat, 3) : "\u2014", m.excited ? n(m.Sc, 1) : "\u2014", n(m.K || 0, 3), m.excited ? n(m.Kw, 3) : "\u2014", m.excited ? n(m.LjB, 2) : "\u2014", m.excited ? n(m.yF * 1e3, 2) : "0", m.excited ? n(m.yb, 4) : "0", m.excited ? m.N.toExponential(2) : "0"])
    };
    const fatDetailTable = {
      title: "Fatigue of details (IS 800:2007 Section 13)",
      note: "Stress range = twice the amplitude stress of each mode (reversing), or the tension half-cycle for bolts. Design strength fd = \u03bcr ffn / \u03b3mft with ffn the detail category (Table 26) and \u03bcr = (25/t)^0.25 for transverse welds in plates over 25 mm (cl 13.2.1). Endurance from cl 13.4: slope 3 up to 5 \u00d7 10\u2076 cycles, slope 5 beyond; ranges below 0.55 fd ignored (cl 13.5.2.4). D is the Miner sum over the excited modes (worse stack-base frame where both are analysed) and must not exceed 1.0. The exemptions of cl 13.5.1 / 13.6(b) are shown but not used to pass a detail: vortex shedding gives far more than 5 \u00d7 10\u2076 cycles. For each shell, tower group and bolt type only the governing location is listed.",
      columns: ["Part", "Location", "Detail", "Clause", "Category ffn (MPa)", "\u03bcr", "fd at 5\u00d710\u2076 (MPa)", "Largest range (MPa)", "Within cl 13.6(b) limit", "Miner D", "Status"],
      rows: (FT.rows || []).map((x) => [x.group, x.location, x.detail, x.clause, n(x.fn, 0), n(x.mu, 3), n(x.fd5, 1), n(x.maxRange, 2), x.exempt ? "yes" : "no", x.preloaded ? "\u2014" : x.D < 1e-3 ? x.D.toExponential(1) : n(x.D, 3), x.status]),
      status: (FT.rows || []).map((x) => x.status)
    };
    const globalStabilityTable = {
      title: "Overturning & sliding \u2014 global stability at base",
      note: "Rigid-body check of the steel stack alone against the largest foundation-combination moment and shear. IS 456:2000 cl 20.1 / 20.2: the restoring effect of dead load is taken at 0.9 and must be at least 1.4 x the overturning (or sliding) effect, i.e. dead-load FOS >= 1.4/0.9 = 1.56. Only the minimum dead weight (shell corroded, no imposed load, no lining credit beyond what is built in) is counted as restoring. The RC pad footing, with its own weight, backfill and soil pressure, is checked per combination further down this section.",
      columns: ["Quantity", "Value", "Unit"],
      rows: [
        ["Governing combination", r.summary.governingCase, ""],
        ["Minimum dead weight, W (shell corroded, no imposed load)", n(r.globalStability.weightKg, 0), "kg"],
        ["Lever arm (base-plate OD / 2)", n(r.globalStability.leverArmM, 3), "m"],
        ["Resisting moment, Mr = W\xB7lever", n(r.globalStability.resistingMomentKgM, 0), "kg\xB7m"],
        ["Overturning moment, Mo (governing combo)", n(r.globalStability.overturningMomentKgM, 0), "kg\xB7m"],
        ["FOS against overturning = Mr / Mo (stack weight only; anchor bolts resist the rest)", n(r.globalStability.fosOverturning, 2), ""],
        ["FOS required (overturning), IS 456 cl 20.1: 1.4 / 0.9", n(r.globalStability.overturningRequired, 2), ""],
        ["Assumed friction coefficient, \u03BC", n(r.globalStability.frictionCoefficient, 2), ""],
        ["Resisting force, \u03BC\xB7W", n(r.globalStability.resistingForceKg, 0), "kg"],
        ["Sliding force (governing base shear)", n(r.globalStability.slidingForceKg, 0), "kg"],
        ["FOS against sliding = \u03BC\xB7W / V", n(r.globalStability.fosSliding, 2), ""],
        ["FOS required (sliding), IS 456 cl 20.2: 1.4 / 0.9", n(r.globalStability.slidingRequired, 2), ""],
        ["Note", "Sliding is additionally carried by the anchor bolts in shear \u2014 see Foundation > Anchor bolt shear", ""]
      ],
      status: [r.summary.status.globalStability]
    };
    const ovallingTable = {
      title: "Ovalling check (IS 6533 Part 2, Annex A cl. A-9)",
      note: "A shell whose gross thickness is below 1/300 of its diameter, and that is not stiffened by a lining or encasing, needs stiffening rings at the top (and lower down if the height exceeds 20 diameters). Rings at most 1500 \xD7 shell thickness apart, each with circumferential stiffness at least that of a uniform shell D/200 thick. Rings are not modelled in this tool; the check reports whether they are needed.",
      columns: ["Zone", "Outer dia (mm)", "Gross t (mm)", "D/300 (mm)", "D/t", "Rings needed?", "Max ring spacing 1500 t (mm)", "Ring stiffness ref. D/200 (mm)"],
      rows: r.ovalling.rows.map((x) => [x.index, n(x.outerDiaMm, 0), n(x.thicknessMm, 1), n(x.minThicknessMm, 2), n(x.dOverT, 0), x.ringsNeeded ? "Yes" : "No", n(x.maxRingSpacingMm, 0), n(x.ringEquivThicknessMm, 1)])
    };
    const clause911Table = {
      title: "Stability stress check (IS 6533 Part 2, cl. 9.1.1)",
      note: "1.6(σw + σm) − 0.9σd ≤ 1.8σa. σw is the wind bending stress (larger of the 3 s static and gust factor cases), σm is taken as zero (no stress-increasing load besides wind), σd is the axial dead stress with imposed load left out, and σa is the shell allowable from the stability check at the design temperature. The worst section in each zone is shown. Seismic is outside this clause and is covered by the load combinations.",
      columns: ["Zone", "Section El (m)", "σw (kg/cm²)", "σd (kg/cm²)", "1.6σw − 0.9σd", "1.8σa", "Ratio", "Status"],
      rows: Object.values(r.clause911.rows.reduce((o, x) => { if (!o[x.zoneIndex] || x.ratio > o[x.zoneIndex].ratio) o[x.zoneIndex] = x; return o; }, {})).map((x) => [x.zoneIndex, n(x.el, 1), n(x.sw, 0), n(x.sd, 0), n(x.lhs, 0), n(x.rhs, 0), n(x.ratio, 2), x.status]),
      status: [r.clause911.status]
    };
    const nodeDispTable = {
      title: "Joint displacement, 3 s wind deflection case (cm, radians)",
      note: "Same layout as the STAAD JOINT DISPLACEMENT listing. Joint 1 is the top of the stack and the last joint is the fixed base. X is the wind direction, Y vertical, Z across. The model carries lateral wind load only, so Y-TRANS and Z-TRANS are zero; only Z-ROTAN is non-zero. Z-ROTAN is negative for a cantilever bending towards +X, as in STAAD. Solved with the beam model used for the top deflection check.",
      columns: ["Joint", "El (m)", "Load", "X-TRANS", "Y-TRANS", "Z-TRANS", "X-ROTAN", "Y-ROTAN", "Z-ROTAN"],
      rows: (r.wind.nodeDisplacementCm || []).map((d, k) => [k + 1, n(k < r.segments.length ? r.segments[k].elTop : 0, 2), "Defl", n(d, 4), n(0, 4), n(0, 4), n(0, 4), n(0, 4), n(r.wind.nodeRotationRad[k] || 0, 5)])
    };
    const liftingLugTable = {
      title: "Lifting lugs (per erection piece)",
      note: `${r.liftingLugs.clause}. Pieces run between bolted flange joints (the whole stack if there are none). Weight excludes lining and imposed load. ${r.liftingLugs.lugsPerPiece} lugs per piece, dynamic factor ${r.liftingLugs.dynamicFactor} and sling angle ${r.liftingLugs.slingAngleDeg}° from horizontal are ASSUMPTIONS (LOOKUP: confirm with the erection method). Shackle pin sizes are approximate catalogue values (LOOKUP). Each lug is sized as the thinnest standard plate that passes; hole edge distance 1.5 d, plate width 3 d, hole centre 2 d above the weld. Allowable: bearing 0.75 fy, tension 0.6 fy, shear 0.4 fy (fy ${n(r.liftingLugs.fyMpa, 0)} MPa), fillet weld ${n(r.liftingLugs.rows[0] ? r.liftingLugs.rows[0].allowWeld : 0, 0)} MPa (LOOKUP). The shell wall shear under the lug is a simple first-pass check, not a local shell analysis.`,
      columns: ["Piece", "El top (m)", "El bottom (m)", "Weight (kg)", "Load / lug (kN)", "Shackle (t)", "Pin / hole (mm)", "Plate t (mm)", "Plate width (mm)", "Bearing (MPa)", "Net tension (MPa)", "Tear-out (MPa)", "Weld leg (mm)", "Weld stress (MPa)", "Shell shear (MPa)", "Status"],
      rows: r.liftingLugs.rows.map((x) => [x.piece, n(x.elTop, 1), n(x.elBottom, 1), n(x.massKg, 0), n(x.loadPerLugKN, 1), n(x.shackleWllT, 2), `${x.pinDiaMm} / ${x.holeDiaMm}`, x.t, n(x.plateWidthMm, 0), n(x.bearing, 0), n(x.net, 0), n(x.tear, 0), x.weld ? x.weld.s : "-", x.weld ? n(x.weld.fw, 0) : "-", n(x.shellShear, 0), x.status]),
      status: [r.liftingLugs.status]
    };
    const ringDesignTable = {
      title: "Stiffening ring design (cl. A-9), zones that need rings",
      note: "Ring = flat bar welded to the shell, acting with an effective strip of shell 1.56\u221A(R\u00B7t) long (assumption; the code gives no effective width). Required: composite I \u2265 s\u00B7(D/200)\u00B3/12 with s = 1500\u00B7t. Smallest flat bar that satisfies it is shown. Ring weight is listed but is NOT added to the loads or to the shell weight used in the design: add it and re-run if the rings are significant.",
      columns: ["Zone", "Spacing s = 1500 t (mm)", "Rings in zone", "Required I (cm\u2074)", "Effective shell strip (mm)", "Flat bar (mm)", "Composite I (cm\u2074)", "Weight each (kg)", "Zone total (kg)"],
      rows: r.ovalling.rows.filter((x) => x.ring).map((x) => [x.index, n(x.ring.spacingMm, 0), x.ring.count, n(x.ring.requiredIMm4 / 1e4, 1), n(x.ring.effectiveShellLengthMm, 0), x.ring.barDepthMm ? `${x.ring.barDepthMm} \u00D7 ${x.ring.barThicknessMm}` : "none up to 400 \u00D7 25", n((x.ring.compositeIMm4 ?? 0) / 1e4, 1), n(x.ring.weightEachKg, 1), n(x.ring.weightKg, 1)])
    };
    const pf = r.padFooting;
    const padTable = {
      title: "RC pad footing and pedestal \u2014 IS 456:2000 (limit state)",
      columns: ["Quantity", "Value", "Unit"],
      note: "Square pad under a central square pedestal. Soil pressure uses service loads including pad, pedestal and backfill; structural checks use factored loads (x1.5) with the weight of pad and backfill removed from the upward pressure. Flexure at the pedestal face (cl 34.2.3.1), one-way shear at d from the face against Table 19, punching at d/2 (cl 31.6.3) using the peak pressure over the whole outer area (conservative). The pedestal is checked for bending only, ignoring axial compression (conservative). Side and thickness are chosen automatically when left at 0: the smallest side that clears the soil checks and the smallest thickness that clears flexure and shear. Anchor bolt embedment must fit within pedestal height plus pad thickness less cover, and the auto thickness allows for it. Development length of the pad bars, the load path from the anchor bolts into the pad, and soil settlement are not checked.",
      rows: [
        ["Governing combination (all foundation combinations checked, see table below)", pf.governingCombo || "\u2014", ""],
        ["Pad side L" + (pf.autoSide ? " (auto)" : ""), n(pf.L, 2), "m"],
        ["Pad thickness D" + (pf.autoThickness ? " (auto)" : ""), n(pf.Dmm, 0), "mm"],
        ["Pedestal side c" + (pf.pedestalAutoSide ? " (auto: base plate OD + 300)" : ""), n(pf.pedestalSideM, 2), "m"],
        ["Pedestal height", n(pf.pedestalHeightM, 2), "m"],
        ["Concrete / steel", "M" + pf.fck + " / Fe" + pf.fy, ""],
        ["Total vertical load W (steel + pad + pedestal + backfill)", n(pf.W, 0), "kN"],
        ["Moment at underside of pad, M = M0 + V (h + D)", n(pf.M, 0), "kN\u00B7m"],
        ["Eccentricity e = M / W", n(pf.e, 3), "m"],
        ["Kern limit L/6", n(pf.kern, 3), "m"],
        ["FOS overturning, dead load only restoring (IS 456 cl 20.1, required " + n(pf.requiredFos, 2) + ")", n(pf.fos, 2), ""],
        ["Peak soil pressure", n(pf.qMax, 1), "kPa"],
        ["Minimum soil pressure", n(pf.qMin, 1), "kPa"],
        ["Allowable bearing capacity", pf.specified ? n(pf.allowableBearingKpa, 1) : "Not yet specified", pf.specified ? "kPa" : ""],
        ["Cantilever from pedestal face, a", n(pf.a, 2), "m"],
        ["Effective depth d", n(pf.d, 0), "mm"],
        ["Factored moment at face, Mu", n(pf.Mu / 1e6, 1), "kN\u00B7m/m"],
        ["Limiting moment, Mu,lim", n(pf.muLim / 1e6, 1), "kN\u00B7m/m"],
        ["Steel required (flexure / minimum)", n(pf.astReq, 0) + " / " + n(pf.astMin, 0), "mm\u00B2/m"],
        ["Bars provided, \u00D8" + pf.padBarDia + " both ways", pf.spacing > 0 ? "@ " + n(pf.spacing, 0) + " c/c (" + n(pf.astProv, 0) + " mm\u00B2/m, pt " + n(pf.pt, 2) + " %)" : "No solution", ""],
        ["One-way shear stress \u03C4v / allowable \u03C4c", n(pf.tauV, 3) + " / " + n(pf.tauC, 3), "N/mm\u00B2"],
        ["Punching shear stress / allowable ks\u00D70.25\u221Afck", n(pf.tauPunch, 3) + " / " + n(pf.tauPunchAll, 3), "N/mm\u00B2"],
        ["Anchor bolt embedment required / available (pedestal height + pad thickness \u2212 cover)", n(pf.embedmentMm, 0) + " / " + n(pf.embedAvail, 0) + (pf.embedOk ? "" : "  \u2014 does not fit"), "mm"],
        ["Pedestal Mu (M + V h, x1.5)", n(pf.pedestal.Mu / 1e6, 0), "kN\u00B7m"],
        ["Pedestal steel per face (flexure)", n(pf.pedestal.astFace, 0), "mm\u00B2"],
        ["Pedestal total vertical steel (2 faces / minimum 0.12 %)", n(pf.pedestal.astTotal, 0) + " = " + n(pf.pedestal.nBars, 0) + " nos \u00D8" + pf.pedestalBarDia, "mm\u00B2"]
      ],
      status: [pf.specified ? pf.status : "PASS"]
    };
    const padComboTable = {
      title: "RC pad footing \u2014 soil and overturning per combination",
      note: "Each foundation combination on the chosen pad. W includes pad, pedestal and backfill. Combinations without imposed load use the minimum (corroded) dead weight. FOS counts only dead load as restoring (IS 456 cl 20.1). No-tension rule: e <= L/6.",
      columns: ["Combo", "W (kN)", "M (kN\u00B7m)", "e (m)", "L/6 (m)", "qmax (kPa)", "qmin (kPa)", "FOS", "Result"],
      rows: (pf.perCombination || []).map((x) => [x.id, n(x.W, 0), n(x.M, 0), n(x.e, 3), n(x.kern, 3), n(x.qMax, 1), n(x.qMin, 1), n(x.fos, 2), (x.ok ? "PASS" : pf.specified ? "CHECK" : "REVIEW") + (x.id === pf.governingCombo ? " (governs)" : "")])
    };
    const towerTables = r.tower ? (() => {
      const fF = (v, d = 0) => system === "SI" ? n(v * G / 1e3, Math.max(d, 2)) : n(v, d), uF = system === "SI" ? "kN" : "kg";
      const fM = (v, d = 0) => system === "SI" ? n(v * G / 1e3, Math.max(d, 2)) : n(v, d), uM = system === "SI" ? "kN\u00B7m" : "kg\u00B7m";
      const fS = (v, d = 0) => system === "SI" ? n(v * G / 100, Math.max(d, 1)) : n(v, d), uS = system === "SI" ? "MPa" : "kg/cm\u00B2";
      const tw = r.tower, T = tw.config, LSm = tw.method === "LS";
      const basis = { title: "Supporting tower \u2014 model and design basis", note: (tw.geometry.tri ? "Three-leg (equilateral triangular) lattice tower" : "Square lattice tower") + " and stack analysed as one linear-elastic 3D frame (6 degrees of freedom per node). Struts are released at the stack end so the stack carries its own weight to its own base. Wind from 8 directions: " + (tw.geometry.tri ? "square onto each face, onto each leg, and along the front face." : "onto each face and onto each corner."), columns: ["Item", "Value", "Basis"], rows: [
        ["Tower plan", tw.geometry.tri ? "Equilateral triangle, three legs; leg 1 and leg 2 on the front face, leg 3 at the back; stack at the centroid" : "Square, four legs; stack at the centre", "input"],
        ["Tower width (c/c of legs)", r.tower.geometry.tapered ? `${n(T.baseWidth, 3)} m at the base tapering to ${n(r.tower.geometry.Wtop, 3)} m at EL ${n(r.tower.geometry.taperTopEl, 2)} m` : n(T.baseWidth, 3) + " m", "input"],
        ["Bracing pattern by panel (bottom to top)", [...new Set(r.tower.geometry.panelPattern || [])].length > 1 ? (r.tower.geometry.panelPattern || []).join(", ") : (r.tower.geometry.panelPattern || [T.bracing])[0], "input"],
        ["Horizontal levels", tw.geometry.levels.map((v) => n(v, 3)).join(", ") + " m", "input"],
        ["Bracing", T.bracing === "X" ? "X bracing" : "inverted V (chevron) to the mid-point of each horizontal", "input"],
        ["Stack tie levels", tw.geometry.ties.map((v) => n(v, 3)).join(", ") + " m; tie frame half-size " + n(T.tieHalfSize, 3) + " m", "input"],
        ["Leg supports / stack base", T.legSupport + " / " + (T.stackBase === "envelope" ? "envelope of fixed and pinned (each part designed for the worse)" : T.stackBase), "input"],
        ...(tw.envelope ? [["Fixed vs pinned stack base", `stack top deflection ${n(tw.envelope.fixed.topDeflectionCm, 2)} / ${n(tw.envelope.pinned.topDeflectionCm, 2)} cm; f1 ${n(tw.envelope.fixed.f1, 3)} / ${n(tw.envelope.pinned.f1, 3)} Hz; stack base moment ${n(tw.envelope.fixed.stackBaseMoment, 0)} / ${n(tw.envelope.pinned.stackBaseMoment, 0)} kg\u00B7m; worst member ratio ${n(tw.envelope.fixed.worst, 3)} / ${n(tw.envelope.pinned.worst, 3)}`, "both solved"]] : []),
        ...(tw.pDelta ? [["Second-order (P-delta)", `wind cases solved with the geometric stiffness of ${tw.pDelta.gravityFactor === 1 ? "DL + LL" : "1.5 (DL + LL)"} axial forces. Amplification: stack top ${n(tw.pDelta.ampStackTop, 3)}, tower top ${n(tw.pDelta.ampTowerTop, 3)}, leg reactions ${n(tw.pDelta.ampLegReaction, 3)}`, "IS 800:2007 cl 4.4.3.1(b), Annex B"]] : [["Second-order (P-delta)", "not included (first-order analysis)", "input"]]),
        ["Model size", tw.nodes + " nodes, " + tw.members + " members, " + tw.dof + " free degrees of freedom", ""],
        ["Tower steel (take-off)", n(tw.steelKg, 0) + " kg (x " + n(T.selfWeightFactor, 2) + " for connections in the dead load = " + n(tw.steelKgWithFactor, 0) + " kg)", "IS 1239 (Part 1):2004 Tables 3-5"],
        ["Grating dead / imposed", n(T.gratingDead, 0) + " kg/m\u00B2 grating; imposed by deck: " + (tw.geometry.deckInfo || []).map((d) => "EL " + n(d.y, 2) + " " + (d.type ? d.type.toLowerCase() : "tower deck") + " " + n(d.live, 0)).join(", ") + " kg/m\u00B2 on " + n(tw.gratingArea, 2) + " m\u00B2, shared to the beams by the 45\u00B0 (nearest beam) rule", "Platforms tab type; Unit weights tab loads"],
        ["Railing", n(T.railingWeight, 1) + " kg/m; wind area " + n(T.railingArea, 2) + " m\u00B2/m, Cf " + n(T.railingCf, 2), "input"],
        ["Tower steel fy / E", n(T.fy, 0) + " / " + n(T.E, 0) + " kg/cm\u00B2", "IS 1239 gives no yield strength: confirm from the purchase specification; IS 800 cl 2.2.4.1"],
        ["Buckling class / effective length", "curve " + T.bucklingClass + "; KL = " + n(T.kFactor, 2) + " x member length" + (Object.keys(T.effLengths).length ? " (fixed lengths: " + Object.entries(T.effLengths).map(([k, v]) => k + " " + v + " m").join(", ") + ")" : ""), "IS 800:2007 Table 10; cl 7.2.4"],
        ["Design method for members", LSm ? "Limit state, IS 800:2007 Sections 7-9 (Table 4 factors)" : "Working stress, IS 800:2007 Section 11" + (T.windIncrease > 1 ? " (wind increase " + n(T.windIncrease, 2) + " on combinations with imposed load)" : ""), "Project \u2192 Design method"],
        ["Natural frequencies (stack + tower)", tw.modes.map((m) => n(m.frequency, 3)).join(" / ") + " Hz", "subspace iteration, masses = dead load"],
        ["Stack top / tower top deflection, static wind", n(tw.topDeflectionCm, 2) + " / " + n(tw.towerTopDeflectionCm, 2) + " cm", ""]
      ] };
      const windT = { title: "Wind on the tower, per panel (IS 875 (Part 3):2015 cl 7.4.3.5, " + (tw.geometry.tri ? "Tables 33 and 35)" : "Table 34)"), note: "Ae = projected area of one face (legs, horizontal, bracing). Solidity = Ae / enclosed area. Flow regime from D x hourly mean speed (6 m\u00B2/s). " + (tw.geometry.tri ? "Triangular tower: the load is the same for any inclination of the wind to a face (cl 7.4.3.5 (c), (e)), so one coefficient serves every direction; it is shared by the three legs." : "Face wind is applied on the two windward legs; corner wind is shared by the four legs."), columns: ["Panel (m)", "Ae (m\u00B2)", "Enclosed (m\u00B2)", "Solidity", "D\u00B7Vd (m\u00B2/s)", "Regime", "pd (kg/m\u00B2)", "Cf face", "Cf corner", "F face (kg)", "F corner (kg)"],
        rows: tw.zones.map((z) => [n(z.y0, 3) + " \u2013 " + n(z.y1, 3), n(z.Ae, 3), n(z.enclosed, 3), n(z.phi, 3), n(z.DVd, 2), z.regime, n(z.pd, 2), n(z.cfFace, 3), n(z.cfCorner, 3), n(z.faceForce, 1), n(z.cornerForce, 1)]) };
      const rows = LSm ? tw.lsReactions : tw.wsReactions;
      const reacT = { title: "Leg and stack base reactions per combination (" + (LSm ? "factored" : "unfactored") + ", " + uF + " and " + uM + ")", note: "FY positive = compression into the foundation, negative = uplift. Wind direction in degrees from +x" + (tw.geometry.tri ? "; 270, 150, 30 = square onto a face; 90, 330, 210 = onto a leg." : "; 45, 135, 225, 315 = onto a corner.") + "", columns: ["Combination", ...Array.from({ length: tw.geometry.nLegs || 4 }, (_, L) => `Leg ${L + 1} FY`), "Max leg shear", "Stack FY", "Stack shear", "Stack moment"],
        rows: rows.map((x) => [x.name, ...x.legs.map((l) => fF(l[1])), fF(Math.max(...x.legs.map((l) => Math.hypot(l[0], l[2])))), fF(x.stack[1]), fF(Math.hypot(x.stack[0], x.stack[2])), fM(Math.hypot(x.stack[3], x.stack[5]))]) };
      const groups = [...new Set(tw.memberRows.map((m) => m.group))];
      const grpT = { title: "Member checks by group (IS 800:2007)", note: "Each member is checked at 13 points along its length in every combination. Ratio <= 0.90 PASS, 0.90-1.00 REVIEW, > 1.00 CHECK.", columns: ["Group", "Sections", "Members", "Worst WS ratio", "Worst LS ratio", "Governing (" + (LSm ? "LS" : "WS") + ")", "Max KL/r", "Slenderness"],
        rows: groups.map((g) => { const ms = tw.memberRows.filter((m) => m.group === g); const w = ms.reduce((a, b) => b.ws.ratio > a.ws.ratio ? b : a); const l = ms.reduce((a, b) => b.ls.ratio > a.ls.ratio ? b : a); const d = LSm ? l.ls : w.ws; const sl = ms.filter((m) => !m.slOk).length;
          return [g, [...new Set(ms.map((m) => m.section))].join(", "), ms.length, n(w.ws.ratio, 3), n(l.ls.ratio, 3), d.comboName + ", cl " + d.clause, n(Math.max(...ms.map((m) => m.KLr)), 1), sl ? sl + " over limit" : "OK"]; }) };
      const top = tw.memberRows.slice().sort((a, b) => b.design.ratio - a.design.ratio).slice(0, 25);
      const memT = { title: "Most utilised members (" + (LSm ? "limit state" : "working stress") + ")", note: "P: + tension, \u2212 compression. M: resultant bending moment at the governing point.", columns: ["Member", "Group", "Section", "L (m)", "KL (m)", "KL/r", "Combination", "x (m)", "P (" + uF + ")", "M (" + uM + ")", "Ratio", "Clause", "Result"],
        rows: top.map((m) => [m.id, m.group, m.section, n(m.L, 3), n(m.KL, 3), n(m.KLr, 1), m.design.comboName, n(m.design.x, 2), fF(m.design.P), fM(m.design.M / 100, 1), n(m.design.ratio, 3), m.design.clause, m.design.ratio > 1 ? "CHECK" : m.design.ratio > 0.9 ? "REVIEW" : "PASS"]) };
      const b = tw.bolts, bw = b.worst || {};
      const boltT = { title: "Leg anchor bolts", note: LSm ? "IS 800:2007 cl 10.3.5, 10.3.3, interaction cl 10.3.6." : "IS 800:2007 cl 11.6.2: permissible tension 0.6 Tnb / Asb, shear 0.6 Vnsb / Asb, interaction cl 11.6.2.5. Bolt tension = uplift / n + 4 M / (n PCD).", columns: ["Item", "Value"], rows: [
        ["Bolts per leg", b.count + " x M" + b.dia + ", grade " + b.grade + ", PCD " + n(b.pcd, 3) + " m"],
        ["Governing combination / leg", (bw.name || "\u2014") + " / leg " + ((bw.leg ?? -1) + 1)],
        ["Uplift on the leg", fF(bw.uplift ?? 0) + " " + uF],
        ["Tension per bolt / shear per bolt", fF(bw.Tb ?? 0) + " / " + fF(bw.Vb ?? 0) + " " + uF],
        ["Interaction", n(bw.ratio ?? 0, 3) + (bw.ratio > 1 ? "  CHECK" : "  PASS")]
      ] };
      const sz = tw.seismic;
      const seisT = sz ? { title: "Seismic on the stack + tower frame (IS 1893 (Part 1):2016 response spectrum)", note: `Ah = (Z/2)(I/R)(Sa/g) x damping factor per mode; SRSS of ${sz.nModes} modes plus the missing-mass residual at Sa/g = 1; each result signed by its largest mode. Seismic weight = dead + ${Math.round(sz.liveFraction * 100)} % imposed. Applied in x and z, both signs, in the combinations.`, columns: ["Mode", "Period (s)", "Frequency (Hz)", "Ah", "Mass participation x", "Mass participation z"],
        rows: [...sz.modes.filter((m) => m.dir === "EX").map((m) => { const mz = sz.modes.find((q) => q.dir === "EZ" && q.mode === m.mode); return [m.mode, n(m.period, 3), n(m.frequency, 3), n(m.Ah, 4), n(m.participation * 100, 1) + " %", n((mz?.participation ?? 0) * 100, 1) + " %"]; }),
          ["Total", "", "", "", n(sz.participationX * 100, 1) + " %", n(sz.participationZ * 100, 1) + " %"],
          ["Z / I / R / soil", n(sz.Z, 3) + " / " + n(sz.I, 2) + " / " + n(sz.R, 1) + " / " + sz.soil, "", "", "", ""],
          ["Seismic weight", n(sz.seismicWeight, 0) + " kg", "", "", "", ""],
          ["Base shear x / z", fF(sz.baseShearX) + " / " + fF(sz.baseShearZ) + " " + uF, "", "", "", ""]] } : null;
      const TD = r.towerDesign, step3 = [];
      if (TD) {
        const lp = TD.legPlates, w0 = lp.worst || {};
        step3.push({ title: "Leg base plates (IS 800:2007 cl 7.4)", note: lp.basis, columns: ["Quantity", "Value", "Limit / note"], rows: [
          ["Plate", `${lp.B} x ${lp.B} x ${lp.t} mm, fy ${lp.fyMpa} MPa, leg OD ${n(lp.legOD, 1)} mm`, "input"],
          ["Governing", `leg ${(w0.leg ?? 0) + 1}, ${w0.combo || "\u2014"}`, ""],
          ["Factored compression / uplift / shear", `${fF(w0.Pu)} / ${fF(w0.Tu)} / ${fF(w0.Vu)} ${uF}; base moment ${fM(w0.Mu, 1)} ${uM}`, ""],
          ["Bearing pressure w", `${fS(w0.w, 2)} ${uS}`, `0.6 fck = ${fS(w0.bearAll, 1)} (cl 7.4.1)`],
          ["Thickness for bearing, ts = \u221A(2.5 w (a\u00B2 \u2212 0.3 b\u00B2) \u03B3m0 / fy)", `${n(w0.tsComp, 1)} mm (a = b = ${n(w0.a, 1)} mm)`, "cl 7.4.3.1"],
          ["Thickness for bolt pull", `${n(w0.tsUpl, 1)} mm (${fF(w0.Tb)} ${uF} per bolt at ${n(w0.e, 0)} mm from the leg, strip ${n(w0.beff, 0)} mm)`, "plastic strip, cl 8.2.1.2"],
          ["Plate required / provided", `${n(w0.tReq, 1)} / ${lp.t} mm`, lp.status],
          ["Leg-to-plate fillet weld", `${lp.weld} mm: ${fS(w0.fw)} ${uS}`, `${fS(w0.fwd)} (cl 10.5.7.1.1)`]
        ], status: [null, null, null, null, null, null, lp.status, null] });
        if (TD.service) step3.push({ title: "Serviceability and code minimums", note: "Sway of the tower, deflection of the decks under imposed load, lateral restraint of the deck beams, minimum thickness of the steelwork, platform imposed load, and the handrail post.",
          columns: ["Check", "Value", "Limit", "Clause", "Note", "Status"], rows: TD.service.rows.map((x) => [x.what, x.value, x.limit, x.clause, x.note, x.kind === "assumption" ? "ASSUMED" : x.status]), status: TD.service.rows.map((x) => x.status) });
        if (TD.layout) step3.push({ title: "Layout review", note: "A review of the arrangement entered, not of member strength. 'Practice' rows have no IS clause behind them: they advise and never fail the design. 'Geometry' rows are physical clashes and do fail it.",
          columns: ["Item", "This design", "Guide", "Basis", "Comment", "Result"],
          rows: TD.layout.rows.map((x) => [x.what, String(x.value), x.guide, x.basis, x.note || "\u2014", x.level === "ok" ? "OK" : x.level === "error" ? "CHECK" : x.level === "warning" ? "REVIEW" : "ADVICE"]),
          status: TD.layout.rows.map((x) => x.level === "error" ? "CHECK" : x.level === "warning" ? "REVIEW" : "PASS") });
        if (TD.details) step3.push({ title: "Connection detailing (IS 800:2007 cl 10.2, 6.4, 10.5)", note: TD.details.basis + ". One row per joint type and section, for its most heavily loaded member (factored forces). Gauge: from the back of the angle, chosen so the rolled toe keeps 1.5 d0 and the nut clears the other leg (t + nut width / 2, an assumption). Tube members: a knife plate of the gusset thickness slotted into the tube, 4 fillet welds; slot at least one tube diameter. Gusset size is the minimum for the bolt group and the free length used in its buckling check; final shape on the drawing.",
          columns: ["Joint", "Section", "Bolts (hole)", "Pitch / end / gauge / toe edge (mm)", "Nt / Nc (kN)", "Block shear or slotted-end Tdn (kN)", "Gusset L x W x t (mm), weld to leg", "Failing checks", "Status"],
          rows: TD.details.rows.map((x) => [x.key, x.section, `${x.n} x M${x.d} ${x.grade} (${x.d0})`, `${x.p} / ${x.e} / ${x.g ?? "\u2014"} / ${x.edgeToe ?? "\u2014"}`, `${n(x.Nt, 1)} / ${n(x.Nc, 1)}`, x.blockShear ? n(x.blockShear.Tdb / 1e3, 1) : x.knife ? `${n(x.knife.Tdn / 1e3, 1)} (knife ${x.knife.t} mm, slot ${x.knife.slot}, weld ${x.knife.weld})` : "\u2014", x.gusset ? `${x.gusset.L} x ${x.gusset.W} x ${x.gusset.t}` + (x.gusset.weld ? `, ${x.gusset.weld} mm fillet ${x.gusset.weldLength} long each side on ${x.gusset.legSection}` : "") : "\u2014", x.checks.filter((c) => !c.ok).map((c) => `${c.what}: ${c.value} vs ${round2(c.limit, 1)} ${c.unit}`).join("; ") || "none", x.status]),
          status: TD.details.rows.map((x) => x.status) });
        step3.push({ title: "Bolted joints (IS 800:2007 cl 10.3)", note: TD.joints.basis, columns: ["Joint", "Bolts", "Gusset (mm)", "Critical member", "Nt / Nc (" + uF + ")", "Bolt capacity (" + uF + ")", "Gusset Tdg / Pdg (" + uF + ")", "Ratio"], rows: TD.joints.rows.map((x) => [x.key, `${x.n} x M${x.d} ${x.grade}`, x.t ?? "flange splice", x.member ? `${x.group} ${x.member} (${x.section})` : "legs", `${fF(x.Nt)} / ${fF(x.Nc)}`, x.perBolt ? fF(x.perBolt) : `Tdb ${fF(x.Tdb)}, Vdsb ${fF(x.Vdsb)}`, x.Tdg ? `${fF(x.Tdg)} / ${fF(x.Pdg)}` : "\u2014", n(x.ratio, 3)]), status: TD.joints.rows.map((x) => x.ratio > 1 ? "CHECK" : x.ratio > 0.9 ? "REVIEW" : "PASS") });
        if (TD.guides) step3.push({ title: "Tie guides (sliding for the stack's thermal growth)", note: TD.guides.basis, columns: ["Tie level (m)", "\u0394T (\u00B0C)", "Vertical growth (mm)", "Radial growth (mm)", "Slot length (mm)", "Guide plates W x H x t (mm), weld", "Pin", "Strut force, factored (kN)", "Friction drag (kN)", "Ratio", "Status"],
          rows: TD.guides.rows.map((x) => [n(x.level, 2), n(x.dT, 0), n(x.dv, 1), n(x.dr, 2), x.slot, `2 No. ${x.W} x ${x.Hp} x ${x.tp}, ${x.s} mm fillets`, `M${x.d} ${x.grade} in ${x.d0} hole`, `${n(x.P, 2)} (${x.combo})`, n(x.friction, 2), n(x.ratio, 3), x.status]), status: TD.guides.rows.map((x) => x.status) });
        step3.push({ title: "Tie collars round the stack", note: TD.collars.basis, columns: ["Tie level (m)", "Ring b x t (mm)", "Shell OD / t (mm)", "Largest strut force (" + uF + ")", "Ring M (" + uM + ") / N (" + uF + ")", "Ring ratio", "Weld (" + uS + ")", "Shell shear (" + uS + ")", "Ratio"], rows: TD.collars.rows.map((x) => [n(x.level, 2), `${TD.collars.b} x ${TD.collars.t}`, `${n(x.ODmm, 0)} / ${n(x.tShell, 1)}`, fF(x.Pmax), `${fM(x.M, 1)} / ${fF(x.N)}`, n(x.ratioRing, 3), `${fS(x.weld, 1)} of ${fS(x.fwd)}`, `${fS(x.shell, 1)} of ${fS(x.shellAll)}`, n(x.ratio, 3)]), status: TD.collars.rows.map((x) => x.ratio > 1 ? "CHECK" : x.ratio > 0.9 ? "REVIEW" : "PASS") });
        const rf = TD.raft;
        step3.push({ title: "Raft under the tower and stack (IS 456:2000)", note: rf.basis, columns: ["Quantity", "Value", "Limit / note"], rows: [
          ["Raft", `${n(rf.L, 2)} x ${n(rf.L, 2)} m x ${rf.Dmm} mm${rf.autoL || rf.autoD ? " (sized automatically)" : ""}; leg pedestals ${n(rf.legPed, 2)} m, stack pedestal ${n(rf.stackPed, 2)} m, ${n(rf.hp, 2)} m high`, `fck ${rf.fck}, fy ${rf.fy} MPa, cover ${rf.cover} mm`],
          ["Raft, pedestals and backfill weight", `${n(rf.Wself, 0)} kN`, ""],
          ["Soil pressure (working loads)", `${n(rf.soil.q, 1)} kPa${rf.soil.full ? " (full contact)" : " (lifts off: uniform on the effective area)"}, ${rf.soil.combo}`, rf.specified ? `SBC ${rf.sbc} kPa` : "SBC not entered"],
          ["Overturning FOS (dead load restoring)", n(rf.soil.fos, 2), `${n(r.input.assumptions.overturningFosRequired, 2)} (IS 456 cl 20.1)`],
          ["Sliding FOS", n(rf.soil.fsl, 2), `${n(r.input.assumptions.slidingFosRequired, 2)} (cl 20.2, \u03BC = ${r.input.assumptions.slidingFriction})`],
          ["Moment per metre, bottom / top (factored)", `${n(rf.Mov, 1)} / ${n(rf.Mspan, 1)} kN\u00B7m/m`, "rigid raft statics x 1.5 column-strip concentration"],
          ["Steel bottom / top, each way", `${n(rf.astB, 0)} / ${n(rf.astT, 0)} mm\u00B2/m: \u00D8${rf.dBar} @ ${rf.spB} / @ ${rf.spT}`, "Annex G; minimum 0.12 %"],
          ["One-way shear at d from the leg pedestals", `${n(rf.tauV, 3)} N/mm\u00B2`, `\u03C4c ${n(rf.tauC, 3)} (Table 19)`],
          ["Punching round a leg pedestal", `${n(rf.tauP, 3)} N/mm\u00B2 (Pu ${n(rf.Pu, 0)} kN, b0 ${n(rf.b0, 0)} mm)`, `0.25 \u221Afck = ${n(rf.tauPall, 3)} (cl 31.6.3.1)`],
          ["Anchor bolt bond length", `${n(rf.Ld, 0)} mm needed`, `${n(rf.Lavail, 0)} mm in pedestal + raft (cl 26.2.1.1)`],
          ["Result", rf.status, ""]
        ], status: [null, null, null, null, null, null, null, null, null, null, rf.status] });
      }
      return [basis, windT, ...(seisT ? [seisT] : []), grpT, memT, reacT, boltT, ...step3];
    })() : [];
    const guyTables = r.guyed ? (() => {
      const gy = r.guyed, Gc = gy.config, k = (v, d = 0) => n(v, d);
      const basis = { title: "Guyed stack: basis", note: "Stack and guys analysed together. Each rope carries tension only; its tension follows the chord length by the elastic stretch plus the take-up of sag (parabolic cable, the form behind the Ernst modulus of EN 1993-1-11 cl 5.4.2). Second-order (P-delta) effects of the stack's weight and the guys' vertical pull are included. Wind directions: along each guy and midway between guys.",
        columns: ["Item", "Value", "Basis"], rows: [
          ["Guy sets", `${gy.sets.length} (${gy.sets.map((s2) => k(s2.level, 2) + " m").join(", ")})`, "input"],
          ["Guys in each set", String(Gc.guysPerSet), "IS 6533 (Part 2):1989 cl 10.11.1: not less than three, radial in plan"],
          ["Stack base", Gc.stackBase, "input"],
          ["Rope", `${(ROPE_CLASSES[Gc.rope] || ROPE_CLASSES["6x36WS CWR"]).label}, grade ${Gc.ropeGrade} N/mm\u00B2, galvanized`, "IS 6533 (Part 2):1989 cl 5.7 (IS 2266); EN 1993-1-11 Annex C"],
          ["Minimum breaking force", Gc.breakingLoadKn > 0 ? `${k(Gc.breakingLoadKn, 1)} kN (entered)` : "K d\u00B2 Rr / 1000 kN", "EN 1993-1-11 eq. 6.4, 6.5, Table C.2"],
          ["Termination", `${(ROPE_TERMINATIONS[Gc.termination] || ROPE_TERMINATIONS.grips).label}, factor ${(ROPE_TERMINATIONS[Gc.termination] || ROPE_TERMINATIONS.grips).kc}`, "EN 1993-1-11 Table 6.3"],
          ["Factor of safety on ropes and fittings", String(Gc.fos), "IS 6533 (Part 2):1989 cl 7.13"],
          ["Erection tension", Gc.pretensionKg > 0 ? `${k(Gc.pretensionKg, 0)} kg per guy (entered)` : `${k(Gc.pretensionPct, 0)} % of the largest wind tension`, "IS 6533 (Part 2):1989 cl 11.6: 15 to 30 %"],
          ["Shell temperature rise", `${k(gy.dTshell, 0)} \u00B0C (erection at ${Gc.erectionTemp} \u00B0C)`, "IS 6533 (Part 2):1989 cl 7.13.1; \u03B1 = 12e-6 /\u00B0C"],
          ["Wind on the ropes", `Cf = ${Gc.guyCf}; half to the stack, half to the anchor`, "IS 875 (Part 3):2015 Table 30"],
          ["First frequencies", gy.modes.slice(0, 4).map((m2) => k(m2.frequency, 3)).join(", ") + " Hz", "linearised at the erection tension"],
          ["Largest deflection of the stack", `${k(gy.topDeflectionCm, 1)} cm`, "worst wind case"]
        ] };
      const setT = { title: "Guy ropes", note: "Tension at the top end of the rope. Capacity = minimum breaking force x termination factor / factor of safety.",
        columns: ["Level (m)", "Anchor radius (m)", "Angle (\u00B0)", "Length (m)", "Rope dia (mm)", "Area (mm\u00B2)", "Mass (kg/m)", "Breaking force (kg)", "Erection tension (kg)", "% of wind tension", "Sag at erection (m)", "Hot, no wind (kg)", "Largest tension (kg)", "Governing case", "Capacity (kg)", "Ratio", "Status"],
        rows: gy.sets.map((s2) => [k(s2.level, 2), k(s2.radius, 2), k(s2.angleDeg, 1), k(s2.L, 2), s2.rope.d, k(s2.rope.Am, 1), k(s2.rope.w, 3), k(s2.rope.Fmin, 0), k(s2.T0, 0), k(s2.erectPct, 1), k(s2.sagErect, 3), k(s2.Thot, 0), k(s2.Tdes, 0), s2.TdesCase, k(s2.capacity, 0), k(s2.ratio, 3), s2.status]), status: gy.sets.map((s2) => s2.status) };
      const chkT = { title: "Guy checks (IS 6533 (Part 2):1989)", columns: ["Level (m)", "Check", "Value", "Limit", "Clause", "Status"],
        rows: gy.sets.flatMap((s2) => s2.checks.map((c3) => [k(s2.level, 2), c3.what, `${k(c3.value, c3.unit === "kg" || c3.unit === "nos" ? 0 : 1)} ${c3.unit}`, `${typeof c3.limit === "number" ? k(c3.limit, 0) : c3.limit} ${c3.unit}`, c3.clause, c3.ok ? "PASS" : "CHECK"])), status: gy.sets.flatMap((s2) => s2.checks.map((c3) => c3.ok ? "PASS" : "CHECK")) };
      const anchT = { title: "Guy anchors and fittings: loads for the client", note: "Working loads at each anchor, along the rope. The anchor block, its uplift and sliding checks, and the fittings are by others. Fittings (shackles, rigging screws to IS 3121, thimbles) need a minimum breaking load of not less than the value shown.",
        columns: ["Level (m)", "Anchors", "Radius (m)", "Rope tension (kg)", "Horizontal pull (kg)", "Uplift (kg)", "Case", "Fittings: minimum breaking load (kg)"],
        rows: gy.sets.map((s2) => [k(s2.level, 2), s2.n, k(s2.radius, 2), k(s2.anchor.tension, 0), k(s2.anchor.horizontal, 0), k(s2.anchor.uplift, 0), s2.anchor.combo, k(s2.fittingMbl, 0)]) };
      const caseT = { title: "Load cases: guy tensions and stack response", note: "Tension in each guy of each set, in plan order from the first guy. Wind direction in degrees from +x. Stack base vertical includes the guys' pull.",
        columns: ["Case", ...gy.sets.map((s2) => `Tensions at ${k(s2.level, 2)} m (kg)`), "Top deflection (cm)", "Largest deflection (cm) at (m)", "Base moment (kg\u00B7m)", "Base shear (kg)", "Base vertical (kg)", "Iterations"],
        rows: gy.cases.map((c3) => [c3.name, ...c3.tensions.map((t2) => t2.map((v) => k(v, 0)).join(" / ")), k(c3.topDeflCm, 2), `${k(c3.maxDeflCm, 2)} at ${k(c3.maxDeflEl, 1)}`, k(c3.baseMoment, 0), k(c3.baseShear, 0), k(c3.baseV, 0), c3.iterations]) };
      return [basis, setT, chkT, anchT, caseT];
    })() : [];
    if (r.tower) {
      // Structurally supported: preliminary basis flagged in the roll-up, tower row added.
      const twSt = r.summary.status.tower ?? "PASS";
      const P = " (preliminary: cantilever basis)";
      const TD = r.towerDesign;
      const keep = statusTable.rows.map((row, k) => [row, statusTable.status[k]]).filter(([row]) => !/^(Overturning|Concrete footing)/.test(row[0]));
      statusTable.rows = keep.map((x) => x[0]); statusTable.status = keep.map((x) => x[1]);
      if (TD) [["Raft under tower and stack (IS 456)", TD.raft.status], ["Leg base plates (IS 800 cl 7.4)", TD.legPlates.status], ["Bolted joints (IS 800 cl 10.3)", TD.joints.status], ["Connection detailing (IS 800 cl 10.2, 6.4, 10.5)", TD.details ? TD.details.status : "PASS"], ["Tie guides (thermal sliding)", TD.guides ? TD.guides.status : "PASS"], ["Tower serviceability and code minimums (deck deflection, sway, thickness, platform load, handrail)", TD.service ? TD.service.status : "PASS"], ["Tie collars", TD.collars.status]].forEach((x) => { statusTable.rows.splice(statusTable.rows.length - 1, 0, x); statusTable.status.splice(statusTable.status.length - 1, 0, x[1]); });
      statusTable.rows.splice(statusTable.rows.length - 1, 0, ["Supporting tower \u2014 IS 800:2007 members, slenderness, leg bolts", twSt]);
      statusTable.status.splice(statusTable.status.length - 1, 0, twSt);
      statusTable.rows[statusTable.rows.length - 1] = ["FINAL STATUS (independent check required before issue)", statusTable.rows[statusTable.rows.length - 1][1]];
      statusTable.note = "Structurally supported stack: validated against one STAAD job so far (Ankleshwar). Have the design checked independently (STAAD or a checking engineer) before issue for construction.";
    }
    const sheetsOut = [
      ...(r.tower ? [{ id: "tower", title: "Supporting tower", tables: towerTables }] : []),
      ...(r.guyed ? [{ id: "guys", title: "Guys", tables: guyTables }] : []),
      { id: "geometry", title: "Geometry", tables: [zoneTable, segmentTable, platformTable] },
      { id: "loads", title: "Loads & dynamics", tables: [loadsTable, weightTable, massTable, stiffnessTable, rayleighTable, modalTable, femTable, pDeltaTable, spectrumTable, modeShapeTable] },
      { id: "wind", title: "Wind", tables: [speedTable, acrossTable, gustTable, staticWindTable, gefWindTable, deflectionCaseTable, nodeDispTable, deflectionTable] },
      { id: "seismic", title: "Seismic", tables: [seismicParams, seismicDist] },
      { id: "stability", title: "Stability", tables: [stabilityBasis, stabilityTable, stabilityDiagnosisTable, globalStabilityTable, clause911Table, ovallingTable, ...(r.ovalling.anyNeeded ? [ringDesignTable] : []), padTable, padComboTable] },
      { id: "foundation", title: "Foundation", tables: [foundationComboTable, baseGeom, baseCalc, baseIteration, basePartD, baseChecks] },
      { id: "flanges", title: "Flanges", tables: [flangeTable] },
      { id: "fatigue", title: "Fatigue", tables: [fatBasisTable, fatModeTable, fatDetailTable] },
      { id: "fdnloads", title: "Foundation loads (for the client)", tables: r.guyed ? [...fdnTables, guyTables[3]] : fdnTables },
      { id: "cases", title: "Load cases", tables: [caseTable, comboTable, reactionTable, memberStressTable, memberForcesTable] },
      { id: "fabrication", title: "Fabrication", tables: [devTable, bomTable, recTable, boltTable, weldTable, liftingLugTable] },
      { id: "summary", title: "Summary", tables: [summaryTable, statusTable, findingsTable] }
    ];
    if (!r.tower) return sheetsOut;
    // Structurally supported: hide tables that describe the free-standing cantilever only
    // (the 3D frame replaces them), and flag the ones still on the cantilever basis.
    const hideT = new Set([massTable, rayleighTable, modalTable, femTable, modeShapeTable, deflectionCaseTable, nodeDispTable, reactionTable, spectrumTable, seismicDist, pDeltaTable].filter(Boolean));
    const prelimNote = "PRELIMINARY for a structurally supported stack: this table still uses the free-standing cantilever basis. ";
    const prelimT = new Set([].filter(Boolean));
    gustTable.note = "Structurally supported: IS 875 (Part 3):2015 cl 10.2 with the first frequency of the stack + tower frame (lower of fixed and pinned stack base), breadth = the stack's projected width (smaller than the tower's, so B and S are on the safe side) and the stack's damping (lower than a bolted tower's). " + (gustTable.note || "");
    if (r.across.tied) {
      acrossTable.title = "Across-wind (vortex) screening of every stack mode";
      acrossTable.note = "Tied stack: IS 6533 (Part 2) cl 8.4 / Annex A screening (critical speed 5 D f against the dangerous band) applied to every mode of the stack + tower frame in which the stack carries at least 30 % of the kinetic energy, for both stack-base conditions. The BS 4076 slenderness factor C measures a free cantilever and is not used.";
      acrossTable.columns = ["Mode (stack base)", "Frequency (Hz)", "Stack share of kinetic energy", "Vcr = 5 D f (m/s)", "Inside the dangerous band"];
      acrossTable.rows = [
        ...r.across.modeScreen.map((m, k) => [`${k + 1} (${m.base || "fixed"})`, n(m.frequency, 3), n(m.stackShare * 100, 0) + " %", n(m.Vcr, 2), !m.stackMode ? "not a stack mode" : m.inBand ? "YES" : "no"]),
        ["Dangerous band", `${n(r.across.dangerLow, 2)} \u2013 ${n(r.across.dangerHigh, 2)} m/s`, `Vmax ${n(r.across.vMax, 2)} m/s`, `D = ${n(r.across.avgTopOd, 3)} m`, ""],
        ["Decision", r.across.required ? "Strakes fitted" : "No strakes", r.input.strakesOverride ? "manual override" : "computed", "", ""]
      ];
      acrossTable.status = [...r.across.modeScreen.map((m) => m.stackMode && m.inBand ? "REVIEW" : null), null, null];
    }
    [globalStabilityTable, padTable, padComboTable].forEach((t) => t && hideT.add(t));   // replaced by the raft under the whole tower and stack
    deflectionTable.note = "Structurally supported: stack top deflection from the 3D frame (second-order, worst of 8 wind directions" + (r.tower.config.stackBase === "envelope" ? ", worse of fixed and pinned stack base" : "") + ") under unfactored wind, against H/" + r.input.assumptions.deflectionLimitRatio + " of IS 6533 (Part 2) cl 7.4.";
    return sheetsOut.map((sh) => ({ ...sh, tables: sh.tables.filter((t) => t && !hideT.has(t)).map((t) => prelimT.has(t) ? { ...t, title: t.title + " \u2014 preliminary", note: prelimNote + (t.note || "") } : t) }));
  }

  // src/engine/dxfWriter.ts
  var ACI = {
    RED: 1,
    YELLOW: 2,
    GREEN: 3,
    CYAN: 4,
    BLUE: 5,
    MAGENTA: 6,
    WHITE: 7
  };
  var ACI_TO_SVG = {
    [ACI.RED]: "#e04040",
    [ACI.YELLOW]: "#c9a227",
    [ACI.GREEN]: "#3a9d5d",
    [ACI.CYAN]: "#2a9fb0",
    [ACI.BLUE]: "#3a6fd0",
    [ACI.MAGENTA]: "#c93aa8",
    [ACI.WHITE]: "#1a1a1a"
  };
  var DxfWriter = class {
    layers = [{ name: "0", colorIndex: ACI.WHITE }];
    textStyles = [{ name: "Standard", font: "txt.shx" }];
    entities = [];
    handleCounter = 256;
    // arbitrary start clear of any reserved low handles
    nextHandle() {
      this.handleCounter += 1;
      return this.handleCounter.toString(16).toUpperCase();
    }
    addLayer(layer) {
      const existingIdx = this.layers.findIndex((l) => l.name === layer.name);
      if (existingIdx >= 0) this.layers[existingIdx] = layer;
      else this.layers.push(layer);
    }
    addTextStyle(style) {
      const existingIdx = this.textStyles.findIndex((s) => s.name === style.name);
      if (existingIdx >= 0) this.textStyles[existingIdx] = style;
      else this.textStyles.push(style);
    }
    layerColor(name) {
      return this.layers.find((l) => l.name === name)?.colorIndex ?? ACI.WHITE;
    }
    ltName(lt) {
      return lt ?? "CONTINUOUS";
    }
    addLine(layer, a, b) {
      this.entities.push({ kind: "line", layer, a, b });
    }
    addCircle(layer, center, radius) {
      this.entities.push({ kind: "circle", layer, center, radius });
    }
    addArc(layer, center, radius, startAngleDeg, endAngleDeg) {
      this.entities.push({ kind: "arc", layer, center, radius, startAngleDeg, endAngleDeg });
    }
    /** closed=true draws a closed polygon (flag 70 = 1); otherwise an open
     * polyline through the given points, in order. */
    addLWPolyline(layer, points, closed = false) {
      this.entities.push({ kind: "polyline", layer, points, closed });
    }
    /** height in drawing units (mm). rotationDeg default 0. style, if given,
     * must be a name already registered via addTextStyle -- falls back to
     * 'Standard' (always present) if omitted or unregistered, rather than
     * reference a style name AutoCAD can't resolve. */
    addText(layer, pos, text, height, rotationDeg = 0, hAlign = "left", style) {
      const resolvedStyle = style && this.textStyles.some((s) => s.name === style) ? style : void 0;
      this.entities.push({ kind: "text", layer, pos, text, height, rotationDeg, hAlign, style: resolvedStyle });
    }
    /** Draws a straight leader (a simple two/three-point pointer line) with
     * text at the end — used for callouts. Not an ACAD LEADER entity (which
     * R12 doesn't support natively); a plain line + text reads identically
     * on any DXF viewer and is simpler to get right. */
    addLeader(layer, points, text, textHeight, style) {
      for (let i = 0; i < points.length - 1; i++) this.addLine(layer, points[i], points[i + 1]);
      const last = points[points.length - 1];
      this.addText(layer, { x: last.x + 1, y: last.y }, text, textHeight, 0, "left", style);
    }
    serialize() {
      let out = "";
      out += `0\r
SECTION\r
2\r
HEADER\r
`;
      out += `9\r
$ACADVER\r
1\r
AC1015\r
`;
      out += `9\r
$INSUNITS\r
70\r
4\r
`;
      out += `9\r
$HANDSEED\r
5\r
FFFF\r
`;
      out += `0\r
ENDSEC\r
`;
      out += `0\r
SECTION\r
2\r
TABLES\r
`;
      const usedLinetypes = new Set(this.layers.map((l) => this.ltName(l.lineType)));
      const LTYPE_PATTERNS = {
        CONTINUOUS: { desc: "Solid line", elements: [] },
        CENTER: { desc: "Center ____ _ ____ _ ____", elements: [12.5, -3, 3, -3] },
        HIDDEN: { desc: "Hidden ---- ---- ----", elements: [6, -3] },
        HIDDEN2: { desc: "Hidden (2x) __ __ __ __", elements: [3, -1.5] },
        ACAD_ISO02W100: { desc: "ISO dash ____ ____ ____", elements: [12, -3] }
      };
      const definedLinetypes = [...usedLinetypes].filter((lt) => LTYPE_PATTERNS[lt]);
      out += `0\r
TABLE\r
2\r
LTYPE\r
5\r
1\r
100\r
AcDbSymbolTable\r
70\r
${definedLinetypes.length}\r
`;
      for (const lt of definedLinetypes) {
        const p = LTYPE_PATTERNS[lt];
        const totalLen = p.elements.reduce((s, e) => s + Math.abs(e), 0);
        out += `0\r
LTYPE\r
5\r
${this.nextHandle()}\r
100\r
AcDbSymbolTableRecord\r
100\r
AcDbLinetypeTableRecord\r
2\r
${lt}\r
70\r
0\r
3\r
${p.desc}\r
72\r
65\r
73\r
${p.elements.length}\r
40\r
${fmt(totalLen)}\r
`;
        for (const el of p.elements) out += `49\r
${fmt(el)}\r
74\r
0\r
`;
      }
      out += `0\r
ENDTAB\r
`;
      out += `0\r
TABLE\r
2\r
LAYER\r
5\r
2\r
100\r
AcDbSymbolTable\r
70\r
${this.layers.length}\r
`;
      for (const l of this.layers) {
        out += `0\r
LAYER\r
5\r
${this.nextHandle()}\r
100\r
AcDbSymbolTableRecord\r
100\r
AcDbLayerTableRecord\r
2\r
${l.name}\r
70\r
0\r
62\r
${l.colorIndex}\r
6\r
${this.ltName(l.lineType)}\r
`;
      }
      out += `0\r
ENDTAB\r
`;
      out += `0\r
TABLE\r
2\r
STYLE\r
5\r
3\r
100\r
AcDbSymbolTable\r
70\r
${this.textStyles.length}\r
`;
      for (const s of this.textStyles) {
        out += `0\r
STYLE\r
5\r
${this.nextHandle()}\r
100\r
AcDbSymbolTableRecord\r
100\r
AcDbTextStyleTableRecord\r
2\r
${s.name}\r
70\r
0\r
40\r
${fmt(s.height ?? 0)}\r
41\r
${fmt(s.widthFactor ?? 1)}\r
50\r
0.0\r
71\r
0\r
42\r
${fmt(s.height ?? 0.2)}\r
3\r
${s.font}\r
4\r
\r
`;
      }
      out += `0\r
ENDTAB\r
`;
      out += `0\r
ENDSEC\r
`;
      out += `0\r
SECTION\r
2\r
ENTITIES\r
`;
      for (const e of this.entities) out += this.entityToDxf(e);
      out += `0\r
ENDSEC\r
`;
      out += `0\r
EOF\r
`;
      return out;
    }
    entityToDxf(e) {
      switch (e.kind) {
        case "line":
          return `0\r
LINE\r
5\r
${this.nextHandle()}\r
100\r
AcDbEntity\r
8\r
${e.layer}\r
100\r
AcDbLine\r
10\r
${fmt(e.a.x)}\r
20\r
${fmt(e.a.y)}\r
30\r
0.0\r
11\r
${fmt(e.b.x)}\r
21\r
${fmt(e.b.y)}\r
31\r
0.0\r
`;
        case "circle":
          return `0\r
CIRCLE\r
5\r
${this.nextHandle()}\r
100\r
AcDbEntity\r
8\r
${e.layer}\r
100\r
AcDbCircle\r
10\r
${fmt(e.center.x)}\r
20\r
${fmt(e.center.y)}\r
30\r
0.0\r
40\r
${fmt(e.radius)}\r
`;
        case "arc":
          return `0\r
ARC\r
5\r
${this.nextHandle()}\r
100\r
AcDbEntity\r
8\r
${e.layer}\r
100\r
AcDbCircle\r
10\r
${fmt(e.center.x)}\r
20\r
${fmt(e.center.y)}\r
30\r
0.0\r
40\r
${fmt(e.radius)}\r
100\r
AcDbArc\r
50\r
${fmt(e.startAngleDeg)}\r
51\r
${fmt(e.endAngleDeg)}\r
`;
        case "polyline": {
          let s = `0\r
LWPOLYLINE\r
5\r
${this.nextHandle()}\r
100\r
AcDbEntity\r
8\r
${e.layer}\r
100\r
AcDbPolyline\r
90\r
${e.points.length}\r
70\r
${e.closed ? 1 : 0}\r
`;
          for (const p of e.points) s += `10\r
${fmt(p.x)}\r
20\r
${fmt(p.y)}\r
`;
          return s;
        }
        case "text": {
          const escaped = sanitizeDxfText(e.text);
          let s = `0\r
TEXT\r
5\r
${this.nextHandle()}\r
100\r
AcDbEntity\r
8\r
${e.layer}\r
100\r
AcDbText\r
10\r
${fmt(e.pos.x)}\r
20\r
${fmt(e.pos.y)}\r
30\r
0.0\r
40\r
${fmt(e.height)}\r
1\r
${escaped}\r
`;
          if (e.rotationDeg !== 0) s += `50\r
${fmt(e.rotationDeg)}\r
`;
          if (e.style) s += `7\r
${e.style}\r
`;
          if (e.hAlign === "center") {
            s += `72\r
1\r
11\r
${fmt(e.pos.x)}\r
21\r
${fmt(e.pos.y)}\r
31\r
0.0\r
`;
          }
          return s;
        }
      }
    }
    /**
     * Renders the same entities as an inline SVG string for display inside
     * the web app (Requirement: SVG/PNG preview). Not a substitute for the
     * DXF -- a lightweight, approximate view for on-screen checking before
     * opening the real file in CAD software. Y is flipped (SVG grows
     * downward; DXF/CAD grows upward) and layer colours use the ACI->sRGB
     * approximation table above; a legend is deliberately not attempted
     * here (font metrics/kerning inside an SVG text element don't reliably
     * match how a CAD viewer lays out TEXT, so exact overlap-free positions
     * aren't guaranteed to look identical -- this preview is for a
     * reader to sanity-check shapes and values, not to replace opening the
     * DXF itself).
     */
    toSVG(padding = 200) {
      if (this.entities.length === 0) return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"></svg>`;
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      const extend = (p) => {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      };
      for (const e of this.entities) {
        if (e.kind === "line") {
          extend(e.a);
          extend(e.b);
        } else if (e.kind === "circle" || e.kind === "arc") {
          extend({ x: e.center.x - e.radius, y: e.center.y - e.radius });
          extend({ x: e.center.x + e.radius, y: e.center.y + e.radius });
        } else if (e.kind === "polyline") {
          e.points.forEach(extend);
        } else if (e.kind === "text") {
          extend(e.pos);
        }
      }
      minX -= padding;
      minY -= padding;
      maxX += padding;
      maxY += padding;
      const w = maxX - minX, h = maxY - minY;
      const fy = (y) => maxY - y;
      const fx = (x) => x - minX;
      let body = "";
      for (const e of this.entities) {
        const color = ACI_TO_SVG[this.layerColor(e.layer)] ?? "#1a1a1a";
        if (e.kind === "line") {
          body += `<line x1="${fx(e.a.x).toFixed(1)}" y1="${fy(e.a.y).toFixed(1)}" x2="${fx(e.b.x).toFixed(1)}" y2="${fy(e.b.y).toFixed(1)}" stroke="${color}" stroke-width="${strokeFor(e.layer)}"/>`;
        } else if (e.kind === "circle") {
          body += `<circle cx="${fx(e.center.x).toFixed(1)}" cy="${fy(e.center.y).toFixed(1)}" r="${e.radius.toFixed(1)}" fill="none" stroke="${color}" stroke-width="${strokeFor(e.layer)}"/>`;
        } else if (e.kind === "arc") {
          const steps = 24;
          let d = "";
          for (let i = 0; i <= steps; i++) {
            const a = (e.startAngleDeg + (e.endAngleDeg - e.startAngleDeg) * i / steps) * (Math.PI / 180);
            const px = fx(e.center.x + e.radius * Math.cos(a));
            const py = fy(e.center.y + e.radius * Math.sin(a));
            d += (i === 0 ? "M" : "L") + px.toFixed(1) + "," + py.toFixed(1) + " ";
          }
          body += `<path d="${d}" fill="none" stroke="${color}" stroke-width="${strokeFor(e.layer)}"/>`;
        } else if (e.kind === "polyline") {
          const pts = e.points.map((p) => `${fx(p.x).toFixed(1)},${fy(p.y).toFixed(1)}`).join(" ");
          body += e.closed ? `<polygon points="${pts}" fill="none" stroke="${color}" stroke-width="${strokeFor(e.layer)}"/>` : `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="${strokeFor(e.layer)}"/>`;
        } else if (e.kind === "text") {
          const anchor = e.hAlign === "center" ? "middle" : "start";
          const safe = e.text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
          body += `<text x="${fx(e.pos.x).toFixed(1)}" y="${fy(e.pos.y).toFixed(1)}" font-size="${e.height.toFixed(1)}" text-anchor="${anchor}" fill="${color}" font-family="monospace">${safe}</text>`;
        }
      }
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w.toFixed(1)} ${h.toFixed(1)}" style="background:#ffffff">${body}</svg>`;
    }
  };
  function strokeFor(layer) {
    return layer === "FRAME" ? 6 : 3;
  }
  function fmt(n2) {
    if (!Number.isFinite(n2)) return "0.0";
    return n2.toFixed(4);
  }
  function sanitizeDxfText(text) {
    return text.replace(/\r?\n/g, " ").replace(/→/g, "->").replace(/[Øø⌀]/g, "%%c").replace(/°/g, "%%d").replace(/±/g, "%%p").replace(/×/g, "x").replace(/[^\x20-\x7E]/g, "?");
  }

  // src/engine/dxfFabrication.ts
  var LAYERS = {
    ZERO: "0",
    CEN: "CEN",
    DEFPOINTS: "DEFPOINTS",
    DIM: "dim",
    HID: "hid",
    T: "T",
    TXT: "TXT",
    TEXT: "TEXT",
    OBJ: "OBJ",
    ONE: "1",
    H: "H",
    LINE: "LINE",
    SPIRAL: "SPIRAL",
    FRAME: "FRAME"
  };
  var TEXT_STYLES = {
    STANDARD: "Standard",
    RS2: "RS2",
    ROMANS: "ROMANS",
    S4: "S4",
    S1: "S1"
  };
  function mmField(label, value, unit = "") {
    if (value === void 0 || value === null || value === "" || typeof value === "number" && !Number.isFinite(value)) {
      return `${label}: TBD`;
    }
    return `${label}: ${value}${unit}`;
  }
  function tbdOr(value) {
    if (value === void 0 || value === null || value === "") return "TBD";
    return String(value);
  }
  /** General arrangement of a structurally supported stack as an editable DXF (model space, 1:1 in mm): elevations on two faces, plans at
   *  the base, a tie level, a deck and the top, member schedule, connection schedule, tie guides, anchor bolts, design data, notes, title
   *  block. A drafting aid built from the solved design: geometry and data are the tool's, the final detailing is the draughtsman's. */
  function generateTowerGA(result, meta) {
    const warnings = [];
    const tw = result.tower, TD = result.towerDesign;
    if (!tw) throw new Error("Not a structurally supported design: there is no tower to draw.");
    const T = tw.config, g = tw.geometry, W = g.W * 1e3, H = result.input.geometry.totalHeight * 1e3;
    const dxf = new DxfWriter();
    dxf.addLayer({ name: LAYERS.ZERO, colorIndex: ACI.GREEN });
    dxf.addLayer({ name: LAYERS.CEN, colorIndex: ACI.RED, lineType: "CENTER" });
    dxf.addLayer({ name: LAYERS.DIM, colorIndex: ACI.MAGENTA });
    dxf.addLayer({ name: LAYERS.HID, colorIndex: ACI.YELLOW, lineType: "ACAD_ISO02W100" });
    dxf.addLayer({ name: LAYERS.TEXT, colorIndex: ACI.WHITE });
    dxf.addLayer({ name: LAYERS.OBJ, colorIndex: ACI.CYAN });
    dxf.addLayer({ name: LAYERS.LINE, colorIndex: ACI.YELLOW });
    dxf.addLayer({ name: LAYERS.FRAME, colorIndex: 15 });
    dxf.addLayer({ name: "TOWER-LEG", colorIndex: ACI.CYAN });
    dxf.addLayer({ name: "TOWER-BRACING", colorIndex: ACI.GREEN });
    dxf.addLayer({ name: "TOWER-BEAM", colorIndex: ACI.YELLOW });
    dxf.addLayer({ name: "STACK", colorIndex: ACI.WHITE });
    dxf.addTextStyle({ name: TEXT_STYLES.STANDARD, font: "txt", height: 0, widthFactor: 1 });
    dxf.addTextStyle({ name: TEXT_STYLES.ROMANS, font: "romans.shx", height: 80, widthFactor: 0.8 });
    dxf.addTextStyle({ name: TEXT_STYLES.RS2, font: "romans.shx", height: 100, widthFactor: 0.75 });
    const txt = (x, y, s, h = 70, al = "left", rot = 0) => dxf.addText(LAYERS.TEXT, { x, y }, String(s), h, rot, al, TEXT_STYLES.ROMANS);
    const nodes = new Map(tw.model.nodes.map((nd) => [nd.id, nd]));
    const mem = tw.model.members.map((m) => { const a = nodes.get(m.i), b = nodes.get(m.j); return { ...m, a, b, L: Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) }; });
    const layerOf = (grp) => grp === "leg" ? "TOWER-LEG" : grp === "bracing" ? "TOWER-BRACING" : grp === "stack" ? "STACK" : "TOWER-BEAM";
    const segAt = (el) => result.segments.find((s) => el <= s.elTop + 1e-9 && el >= s.elBottom - 1e-9) || result.segments[result.segments.length - 1];
    const cx = g.W / 2, eps = 1e-6;
    const legSecAt = (y) => (T.legSections.find((z) => y < z.toEl - 1e-9) || T.legSections[T.legSections.length - 1]).section;
    const brSecAt = (y) => { const face = mem.find((m) => m.group === "bracing" && Math.min(m.a.y, m.b.y) <= y + eps && Math.max(m.a.y, m.b.y) > y + eps); return face ? face.section : T.bracingSection; };
    const wOf = (y) => { const ws = g.widths || []; if (!ws.length) return g.W; let k = 0; while (k < ws.length - 2 && ws[k + 1].y < y) k++; const p0 = ws[k], p1 = ws[Math.min(k + 1, ws.length - 1)]; return p1.y > p0.y ? p0.w + (p1.w - p0.w) * Math.min(1, Math.max(0, (y - p0.y) / (p1.y - p0.y))) : p0.w; };
    const lv = [0, ...g.levels];
    // ---------- elevations ----------
    const elevation = (ox, title, faceNo, hx) => {
      // members of the face: its horizontals and bracing by their face number, and its two legs (the faces of a tapered tower are inclined)
      const legsOf = (g.tri ? [[0, 1], [1, 2], [2, 0]] : [[0, 1], [1, 2], [2, 3], [3, 0]])[faceNo];
      for (const m of mem) { if (m.group === "stack") continue; if (!(m.group === "leg" ? legsOf.includes(m.legIndex) : m.face === faceNo)) continue;
        const p = { x: ox + hx(m.a) * 1e3, y: m.a.y * 1e3 }, q = { x: ox + hx(m.b) * 1e3, y: m.b.y * 1e3 };
        if (m.group === "leg") { const d = towerSection(m.section).D / 2 || 30; dxf.addLine("TOWER-LEG", { x: p.x - d, y: p.y }, { x: q.x - d, y: q.y }); dxf.addLine("TOWER-LEG", { x: p.x + d, y: p.y }, { x: q.x + d, y: q.y }); }
        else dxf.addLine(layerOf(m.group), p, q);
      }
      // stack behind the face: outline by segment, centre line, collars at the ties
      for (const s of result.segments) { const r = s.avgOd / 2; for (const sg of [-1, 1]) dxf.addLine("STACK", { x: ox + cx * 1e3 + sg * r, y: s.elBottom * 1e3 }, { x: ox + cx * 1e3 + sg * r, y: s.elTop * 1e3 }); }
      const rTop = result.segments[0].avgOd / 2, rBot = result.segments[result.segments.length - 1].avgOd / 2;
      dxf.addLine("STACK", { x: ox + cx * 1e3 - rTop, y: H }, { x: ox + cx * 1e3 + rTop, y: H }); dxf.addLine("STACK", { x: ox + cx * 1e3 - rBot, y: 0 }, { x: ox + cx * 1e3 + rBot, y: 0 });
      dxf.addLine(LAYERS.CEN, { x: ox + cx * 1e3, y: -400 }, { x: ox + cx * 1e3, y: H + 400 });
      const cb = T.collar?.b ?? 150;
      for (const t of g.ties) { const r = segAt(t).avgOd / 2; for (const sg of [-1, 1]) dxf.addLWPolyline(LAYERS.OBJ, [{ x: ox + cx * 1e3 + sg * r, y: t * 1e3 }, { x: ox + cx * 1e3 + sg * (r + cb), y: t * 1e3 }, { x: ox + cx * 1e3 + sg * (r + cb), y: t * 1e3 + (T.collar?.t ?? 16) }, { x: ox + cx * 1e3 + sg * r, y: t * 1e3 + (T.collar?.t ?? 16) }], true); }
      // ground line, levels on the right, panel heights and sizes on the left
      dxf.addLine(LAYERS.FRAME, { x: ox - 900, y: 0 }, { x: ox + W + 900, y: 0 });
      const xr = ox + W + 500, xl = ox - 500;
      lv.forEach((y, k) => {
        const isTie = g.ties.some((t) => Math.abs(t - y) < eps), isDeck = (g.decks || []).some((d) => Math.abs(d - y) < eps), isTop = Math.abs(y - g.top) < eps;
        dxf.addLine(LAYERS.DIM, { x: ox + W + 150, y: y * 1e3 }, { x: xr + 120, y: y * 1e3 });
        txt(xr + 160, y * 1e3 - 30, `EL +${(y).toFixed(3)}` + (isTie ? "  TIE" : "") + (isDeck ? "  DECK" : "") + (isTop ? "  TOWER TOP" : ""), 70);
        if (k > 0) { const y0 = lv[k - 1] * 1e3, y1 = y * 1e3, ym = (y0 + y1) / 2;
          dxf.addLine(LAYERS.DIM, { x: xl, y: y0 }, { x: xl, y: y1 }); dxf.addLine(LAYERS.DIM, { x: xl - 60, y: y0 }, { x: xl + 60, y: y0 }); dxf.addLine(LAYERS.DIM, { x: xl - 60, y: y1 }, { x: xl + 60, y: y1 });
          txt(xl - 90, ym + 20, `${Math.round(y1 - y0)}`, 70, "right");
          txt(xl - 90, ym - 90, `LEG ${legSecAt((lv[k - 1] + y) / 2)}  BR ${brSecAt(lv[k - 1])}`, 50, "right");
        }
      });
      dxf.addLine(LAYERS.DIM, { x: ox + W + 150, y: H }, { x: xr + 120, y: H }); txt(xr + 160, H - 30, `EL +${(H / 1e3).toFixed(3)}  STACK TOP`, 70);
      // width
      dxf.addLine(LAYERS.DIM, { x: ox, y: -500 }, { x: ox + W, y: -500 }); for (const xx of [ox, ox + W]) dxf.addLine(LAYERS.DIM, { x: xx, y: -560 }, { x: xx, y: -440 });
      txt(ox + W / 2, -470, `${Math.round(W)} C/C OF LEGS${g.tapered ? " AT BASE" : ""}`, 70, "center");
      if (g.tapered) txt(ox + W / 2, g.top * 1e3 + 250, `${Math.round(g.Wtop * 1e3)} AT TOP`, 70, "center");
      txt(ox + W / 2, -900, title, 110, "center");
    };
    const gapX = Math.max(W + 4200, 6000);
    elevation(0, "ELEVATION ON FACE 1 (LEGS L1-L2)", 0, (p) => p.x);
    // three-leg tower: face 2 is inclined at 60 degrees in plan, so it is drawn in its own plane (true lengths), centred on the stack
    elevation(gapX, g.tri ? "ELEVATION ON FACE 2 (LEGS L2-L3), TRUE VIEW" : "ELEVATION ON FACE 2 (LEGS L2-L3)", 1, g.tri ? (p) => cx - 0.5 * (p.x - cx) - Math.sqrt(3) / 2 * (p.z + cx) : (p) => -p.z);
    // ---------- plans (x to the right, -z up) ----------
    const plansX = 2 * gapX + 600; let py = H - W - 600;
    const plan = (y, title, opt = {}) => {
      const ox = plansX, oy = py, P = (p) => ({ x: ox + p.x * 1e3, y: oy + (-p.z) * 1e3 });
      for (const m of mem) { if (m.group === "stack" || m.group === "leg") continue; if (Math.abs(m.a.y - y) > eps || Math.abs(m.b.y - y) > eps) continue; dxf.addLine(layerOf(m.group), P(m.a), P(m.b)); }
      // legs
      const sec = towerSection(legSecAt(Math.max(0, y - 1e-3)));
      const wl = wOf(y), l0 = cx - wl / 2, h0 = cx + wl / 2;
      const legXY = g.tri ? [[l0, -(cx - wl / (2 * Math.sqrt(3)))], [h0, -(cx - wl / (2 * Math.sqrt(3)))], [cx, -(cx + wl / Math.sqrt(3))]] : [[l0, -l0], [h0, -l0], [h0, -h0], [l0, -h0]];
      for (const [lx, lz] of legXY) { const c = P({ x: lx, z: lz });
        if (sec.type === "shs") { const h = sec.D / 2; dxf.addLWPolyline("TOWER-LEG", [{ x: c.x - h, y: c.y - h }, { x: c.x + h, y: c.y - h }, { x: c.x + h, y: c.y + h }, { x: c.x - h, y: c.y + h }], true); } else dxf.addCircle("TOWER-LEG", c, (sec.D || 60) / 2);
        if (opt.base) { const lp = T.legPlate, lb = T.legBolts, B = (TD?.legPlates?.B ?? lp.B) / 2; dxf.addLWPolyline(LAYERS.OBJ, [{ x: c.x - B, y: c.y - B }, { x: c.x + B, y: c.y - B }, { x: c.x + B, y: c.y + B }, { x: c.x - B, y: c.y + B }], true);
          for (let k = 0; k < lb.count; k++) { const a = Math.PI / 4 + 2 * Math.PI * k / lb.count; dxf.addCircle(LAYERS.OBJ, { x: c.x + lb.pcd * 500 * Math.cos(a), y: c.y + lb.pcd * 500 * Math.sin(a) }, (lb.dia + 3) / 2); } }
      }
      // stack
      const sc = P({ x: cx, z: -cx }), r = segAt(y).avgOd / 2;
      dxf.addCircle("STACK", sc, r); dxf.addLine(LAYERS.CEN, { x: sc.x - r - 250, y: sc.y }, { x: sc.x + r + 250, y: sc.y }); dxf.addLine(LAYERS.CEN, { x: sc.x, y: sc.y - r - 250 }, { x: sc.x, y: sc.y + r + 250 });
      if (opt.tie) dxf.addCircle(LAYERS.OBJ, sc, r + (T.collar?.b ?? 150));
      if (opt.base) { const bg = result.base.geometry; dxf.addCircle(LAYERS.OBJ, sc, bg.basePlateOd / 2); dxf.addCircle(LAYERS.CEN, sc, bg.pcd / 2); for (let k = 0; k < bg.boltCount; k++) { const a = 2 * Math.PI * k / bg.boltCount; dxf.addCircle(LAYERS.OBJ, { x: sc.x + bg.pcd / 2 * Math.cos(a), y: sc.y + bg.pcd / 2 * Math.sin(a) }, (bg.boltDia + 3) / 2); } }
      // overall dimension and title
      const xa = ox + l0 * 1e3, xb = ox + h0 * 1e3, ya = oy + Math.min(...legXY.map((q) => -q[1])) * 1e3, yb = oy + Math.max(...legXY.map((q) => -q[1])) * 1e3;
      dxf.addLine(LAYERS.DIM, { x: xa, y: oy - 450 }, { x: xb, y: oy - 450 }); for (const xx of [xa, xb]) dxf.addLine(LAYERS.DIM, { x: xx, y: oy - 510 }, { x: xx, y: oy - 390 });
      txt(ox + W / 2, oy - 420, `${Math.round(wl * 1e3)}`, 70, "center");
      dxf.addLine(LAYERS.DIM, { x: ox - 450, y: ya }, { x: ox - 450, y: yb }); for (const yy of [ya, yb]) dxf.addLine(LAYERS.DIM, { x: ox - 510, y: yy }, { x: ox - 390, y: yy });
      txt(ox - 480, (ya + yb) / 2, `${Math.round(yb - ya)}`, 70, "center", 90);
      txt(ox + W / 2, oy - 800, title, 100, "center");
      for (const [k, [lx, lz]] of legXY.entries()) { const c = P({ x: lx, z: lz }); txt(c.x + (k === 1 || k === 2 ? 160 : -160), c.y + (k >= 2 ? 160 : -230), `L${k + 1}`, 60, k === 1 || k === 2 ? "left" : "right"); }
      py -= W + 2000;
    };
    plan(g.top, `PLAN AT TOWER TOP, EL +${g.top.toFixed(3)}`, { tie: g.ties.some((t) => Math.abs(t - g.top) < eps) });
    const deck = (g.decks || []).find((d) => Math.abs(d - g.top) > eps);
    if (deck != null) plan(deck, `PLAN AT DECK, EL +${deck.toFixed(3)}`, { tie: g.ties.some((t) => Math.abs(t - deck) < eps) });
    const tieP = g.ties.find((t) => Math.abs(t - g.top) > eps && (deck == null || Math.abs(t - deck) > eps)) ?? g.ties[0];
    if (tieP != null) plan(tieP, `PLAN AT TIE LEVEL, EL +${tieP.toFixed(3)} (TYPICAL)`, { tie: true });
    plan(0, "PLAN AT BASE: BASE PLATES AND ANCHOR BOLTS", { base: true });
    // ---------- tables ----------
    const tabX = plansX + W + 2600; let ty = H;
    const table = (title, cols, rows, rowH = 110, th = 55) => {
      const wAll = cols.reduce((s, c) => s + c.w, 0); txt(tabX, ty + 60, title, 90);
      const top = ty - 40, bot = top - (rows.length + 1) * rowH; let x = tabX;
      dxf.addLine(LAYERS.FRAME, { x, y: top }, { x, y: bot }); for (const c of cols) { x += c.w; dxf.addLine(LAYERS.FRAME, { x, y: top }, { x, y: bot }); }
      for (let k = 0; k <= rows.length + 1; k++) dxf.addLine(LAYERS.FRAME, { x: tabX, y: top - k * rowH }, { x: tabX + wAll, y: top - k * rowH });
      x = tabX; for (const c of cols) { txt(x + 25, top - rowH / 2 - th / 2, c.label, th); x += c.w; }
      rows.forEach((r, k) => { x = tabX; cols.forEach((c, j) => { txt(x + 25, top - (k + 1) * rowH - rowH / 2 - th / 2, String(r[j] ?? "").slice(0, Math.floor(c.w / (th * 0.62))), th); x += c.w; }); });
      ty = bot - 450; return wAll;
    };
    // member schedule
    const grpName = { leg: "LEGS", bracing: "BRACING", horizontal: "HORIZONTALS", topPerimeter: "TOP PERIMETER", grid: "DECK GRID BEAMS", topGrid: "TOP GRID BEAMS", tieFrame: "TIE FRAME", strut: "STACK STRUTS" };
    const sched = new Map();
    for (const m of mem) { if (m.group === "stack") continue; const k = m.group + "|" + m.section; const e = sched.get(k) || { group: m.group, section: m.section, n: 0, L: 0 }; e.n++; e.L += m.L; sched.set(k, e); }
    const order = Object.keys(grpName); let totalKg = 0;
    const schedRows = [...sched.values()].sort((p, q) => order.indexOf(p.group) - order.indexOf(q.group)).map((e) => { const kgm = towerSection(e.section).massPerM, kg = kgm * e.L; totalKg += kg; return [grpName[e.group] || e.group.toUpperCase(), e.section, e.n, e.L.toFixed(1), kgm.toFixed(2), Math.round(kg)]; });
    schedRows.push(["TOTAL (CENTRE-LINE LENGTHS)", "", "", "", "", Math.round(totalKg)], [`WITH CONNECTIONS x ${T.selfWeightFactor}`, "", "", "", "", Math.round(totalKg * T.selfWeightFactor)]);
    table("MEMBER SCHEDULE (TOWER STEEL)", [{ label: "MEMBER", w: 1500 }, { label: "SECTION", w: 900 }, { label: "PIECES", w: 420 }, { label: "LENGTH (m)", w: 620 }, { label: "kg/m", w: 480 }, { label: "WEIGHT (kg)", w: 640 }], schedRows);
    // connection schedule
    if (TD?.details) table("CONNECTION SCHEDULE (IS 800:2007 cl 10.2, 6.4, 10.5)", [{ label: "JOINT", w: 700 }, { label: "SECTION", w: 800 }, { label: "BOLTS", w: 900 }, { label: "HOLE", w: 320 }, { label: "PITCH", w: 360 }, { label: "END", w: 320 }, { label: "GAUGE", w: 400 }, { label: "GUSSET L x W x t", w: 950 }, { label: "WELD TO LEG / KNIFE PLATE", w: 1700 }, { label: "CHECK", w: 420 }],
      TD.details.rows.map((x) => [x.key.toUpperCase(), x.section, `${x.n} x M${x.d} GR ${x.grade}`, x.d0, x.p, x.e, x.g ?? "-", x.gusset ? `${x.gusset.L} x ${x.gusset.W} x ${x.gusset.t}` : "-", x.knife ? `KNIFE PL ${x.knife.t}, SLOT ${x.knife.slot}, ${x.knife.weld} FILLET x 4` : x.gusset?.weld ? `${x.gusset.weld} FILLET x ${x.gusset.weldLength} EACH SIDE` : "-", x.status]));
    if (TD?.guides?.rows.length) table("TIE GUIDES (STACK SLIDES UP WHEN HOT; IS 800:2007 cl 2.2.4.1(e))", [{ label: "TIE EL (m)", w: 620 }, { label: "GROWTH (mm)", w: 700 }, { label: "SLOT (mm)", w: 580 }, { label: "GUIDE PLATES 2 Nos (mm)", w: 1300 }, { label: "PIN", w: 700 }, { label: "COLLAR RING (mm)", w: 950 }],
      TD.guides.rows.map((x) => [x.level.toFixed(2), x.dv.toFixed(0), x.slot, `${x.W} x ${x.Hp} x ${x.tp}`, `M${x.d} GR ${x.grade}`, `${T.collar.b} x ${T.collar.t}`]));
    const lb = tw.bolts, lp = TD?.legPlates, bg = result.base.geometry, kN = (v) => (v * 9.80665 / 1e3).toFixed(1);
    table("ANCHOR BOLTS AND BASE PLATES (PEDESTALS AND FOOTING BY THE CLIENT)", [{ label: "ITEM", w: 1500 }, { label: "EACH LEG", w: 1800 }, { label: "STACK BASE", w: 1900 }], [
      ["BOLTS", `${lb.count} x M${lb.dia} GR ${lb.grade}, PCD ${Math.round(lb.pcd * 1e3)}`, `${bg.boltCount} x M${bg.boltDia} GR ${result.input.materials.foundationBoltGrade}, PCD ${Math.round(bg.pcd)}`],
      ["BASE PLATE", lp ? `${lp.B} x ${lp.B} x ${lp.t}` : "-", `RING OD ${Math.round(bg.basePlateOd)} / ID ${Math.round(bg.basePlateId)} x ${Math.round(bg.basePlateThickness)}`],
      ["MAX COMPRESSION, WORKING / FACTORED (kN)", `${kN(tw.wsEnvelope.compression.v)} / ${kN(tw.lsEnvelope.compression.v)}`, `${kN(Math.max(...tw.wsReactions.map((x) => x.stack[1])))} / ${kN(Math.max(...tw.lsReactions.map((x) => x.stack[1])))}`],
      ["MAX UPLIFT, WORKING / FACTORED (kN)", `${kN(Math.max(0, -tw.wsEnvelope.uplift.v))} / ${kN(Math.max(0, -tw.lsEnvelope.uplift.v))}`, `${kN(Math.max(0, -Math.min(...tw.wsReactions.map((x) => x.stack[1]))))} / ${kN(Math.max(0, -Math.min(...tw.lsReactions.map((x) => x.stack[1]))))}`]
    ]);
    const i = result.input;
    table("DESIGN DATA", [{ label: "ITEM", w: 2100 }, { label: "VALUE", w: 3100 }], [
      ["CODES", "IS 6533-2, IS 875-3:2015, IS 800:2007, IS 1893"],
      ["BASIC WIND SPEED / TERRAIN", `${i.wind.basicWindSpeed} m/s / CATEGORY ${i.wind.terrainCategory}`],
      ["STACK", `${i.geometry.totalHeight} m HIGH, OD ${Math.round(result.segments[0].avgOd)} mm AT TOP, ${i.materials.shellGrade}`],
      ["SHELL DESIGN TEMPERATURE", `${i.materials.shellDesignTemp} DEG C`],
      ["TOWER", `${g.tapered ? g.W + " m TAPERING TO " + g.Wtop + " m" : g.W + " m"} ${g.tri ? "TRIANGULAR (THREE LEGS)" : "SQUARE"}, TOP AT EL +${g.top.toFixed(3)}, ${[...new Set(g.panelPattern || [T.bracing])].map((x) => x === "invertedV" ? "INVERTED V" : x.toUpperCase()).join(" / ")} BRACING`],
      ["TIE LEVELS (m)", g.ties.join(", ")],
      ["TOWER STEEL fy: TUBES / ROLLED", `${Math.round(T.fy / KGCM2_PER_MPA)} / ${Math.round((T.fyRolled || 2549) / KGCM2_PER_MPA)} MPa`],
      ["LEG SUPPORTS / STACK BASE", `${T.legSupport.toUpperCase()} / ${String(T.stackBase).toUpperCase()}`],
      ["DESIGN STATUS IN STACK STUDIO", `${result.summary.status.overall} (ENGINE ${ENGINE_VERSION})`]
    ]);
    const notes = [
      "1. ALL DIMENSIONS IN MM, LEVELS IN M FROM THE STACK BASE. GEOMETRY IS DRAWN 1:1.",
      "2. MEMBERS ARE DRAWN ON THEIR CENTRE LINES; LEGS SHOWN AT SECTION WIDTH. LENGTHS IN THE",
      "   SCHEDULE ARE NODE-TO-NODE: DEDUCT FOR GUSSETS AND CLEARANCES WHEN DETAILING.",
      "3. EACH STRUT MUST SLIDE VERTICALLY ON THE STACK (TIE GUIDE TABLE). DO NOT BOLT A STRUT",
      "   SOLID TO THE COLLAR.",
      "4. CONNECTION DIMENSIONS ARE THE MINIMUM CHECKED VALUES. GUSSET SHAPES, WELD ALLOCATION",
      "   (SHOP / SITE), SURFACE PREPARATION AND COATING ARE NOT DESIGNED HERE: TBD.",
      "5. LADDERS, CAGES, RAILING AND GRATING ARE NOT DRAWN: TO VEDA STANDARD DETAILS.",
      "6. THIS DRAWING IS A DRAFTING AID GENERATED FROM CALCULATED DESIGN VALUES. IT MUST BE",
      "   COMPLETED, CHECKED AND APPROVED BY A QUALIFIED ENGINEER BEFORE FABRICATION."
    ];
    txt(tabX, ty + 60, "NOTES", 90); notes.forEach((s, k) => txt(tabX, ty - 80 - k * 100, s, 55)); ty -= notes.length * 100 + 600;
    table("TITLE BLOCK", [{ label: "FIELD", w: 1500 }, { label: "ENTRY", w: 3700 }], [
      ["TITLE", `GENERAL ARRANGEMENT: ${i.geometry.totalHeight} m STACK IN ${g.W} m TOWER`], ["PROJECT", i.project?.title || i.project?.name || "TBD"], ["CLIENT", meta.client || "TBD"], ["DRG NO", meta.drawingNo || "TBD"], ["REVISION", meta.revision || "TBD"],
      ["DATE", meta.date || "TBD"], ["SCALE", meta.scale || "NTS"], ["DRAWN BY", meta.drawnBy || "TBD"], ["CHECKED BY", meta.checkedBy || "TBD"], ["APPROVED BY", meta.approvedBy || "TBD"]]);
    for (const [label, v] of [["CLIENT", meta.client], ["DRG NO", meta.drawingNo], ["DRAWN BY", meta.drawnBy], ["CHECKED BY", meta.checkedBy], ["APPROVED BY", meta.approvedBy]]) if (!v) warnings.push({ severity: "warning", message: `${label} not provided -- shown as TBD in the title block.` });
    warnings.push({ severity: "info", message: "Ladders, cages, railing and grating are not drawn; gusset shapes, weld allocation and coating are marked TBD rather than invented." });
    for (const f2 of result.findings ?? []) if (f2.severity === "error" || f2.severity === "warning") warnings.push({ severity: "warning", message: `Design finding (${f2.where}): ${f2.title} — ${f2.detail}` });
    return { dxf: dxf.serialize(), svg: dxf.toSVG(), warnings, counts: { members: mem.filter((m) => m.group !== "stack").length, scheduleRows: schedRows.length - 2, steelKg: totalKg } };
  }
  function generateFabricationDrawing(result, meta) {
    const warnings = [];
    const dxf = new DxfWriter();
    dxf.addLayer({ name: LAYERS.ZERO, colorIndex: ACI.GREEN });
    dxf.addLayer({ name: LAYERS.CEN, colorIndex: ACI.RED, lineType: "CENTER" });
    dxf.addLayer({ name: LAYERS.DEFPOINTS, colorIndex: ACI.WHITE });
    dxf.addLayer({ name: LAYERS.DIM, colorIndex: ACI.MAGENTA });
    dxf.addLayer({ name: LAYERS.HID, colorIndex: ACI.YELLOW, lineType: "ACAD_ISO02W100" });
    dxf.addLayer({ name: LAYERS.T, colorIndex: ACI.GREEN });
    dxf.addLayer({ name: LAYERS.TXT, colorIndex: ACI.GREEN });
    dxf.addLayer({ name: LAYERS.TEXT, colorIndex: ACI.WHITE });
    dxf.addLayer({ name: LAYERS.OBJ, colorIndex: ACI.CYAN });
    dxf.addLayer({ name: LAYERS.ONE, colorIndex: ACI.MAGENTA });
    dxf.addLayer({ name: LAYERS.H, colorIndex: ACI.CYAN, lineType: "HIDDEN2" });
    dxf.addLayer({ name: LAYERS.LINE, colorIndex: ACI.YELLOW });
    dxf.addLayer({ name: LAYERS.SPIRAL, colorIndex: ACI.GREEN });
    dxf.addLayer({ name: LAYERS.FRAME, colorIndex: 15 });
    dxf.addTextStyle({ name: TEXT_STYLES.STANDARD, font: "txt", height: 0, widthFactor: 1 });
    dxf.addTextStyle({ name: TEXT_STYLES.RS2, font: "romans.shx", height: 100, widthFactor: 0.75 });
    dxf.addTextStyle({ name: TEXT_STYLES.ROMANS, font: "romans.shx", height: 80, widthFactor: 0.8 });
    dxf.addTextStyle({ name: TEXT_STYLES.S4, font: "COMPLEX", height: 120, widthFactor: 0.8 });
    dxf.addTextStyle({ name: TEXT_STYLES.S1, font: "SIMPLEX", height: 75, widthFactor: 0.8 });
    const zones = result.zones;
    const H = result.input.geometry.totalHeight * 1e3;
    const baseEl = result.input.geometry.baseElevation * 1e3;
    if (zones.length === 0) {
      warnings.push({ severity: "warning", message: "No shell zones in the solved design -- elevation view will be empty." });
    }
    const elevOriginX = 0;
    const elevOriginY = 0;
    const leftPts = [];
    const rightPts = [];
    for (const z of zones) {
      const yBottom = elevOriginY + baseEl + z.elBottom * 1e3;
      const yTop = elevOriginY + baseEl + z.elTop * 1e3;
      const idBottom = z.bottomId;
      const idTop = z.topId;
      const odBottom = idBottom + 2 * z.thickness;
      const odTop = idTop + 2 * z.thickness;
      leftPts.push({ x: elevOriginX - odBottom / 2, y: yBottom }, { x: elevOriginX - odTop / 2, y: yTop });
      rightPts.push({ x: elevOriginX + odBottom / 2, y: yBottom }, { x: elevOriginX + odTop / 2, y: yTop });
      dxf.addLine(LAYERS.OBJ, { x: elevOriginX - odBottom / 2, y: yBottom }, { x: elevOriginX + odBottom / 2, y: yBottom });
    }
    if (leftPts.length > 0) {
      dxf.addLWPolyline(LAYERS.OBJ, leftPts);
      dxf.addLWPolyline(LAYERS.OBJ, rightPts);
    }
    dxf.addLine(LAYERS.CEN, { x: elevOriginX, y: elevOriginY }, { x: elevOriginX, y: elevOriginY + baseEl + H });
    for (const z of zones) {
      const yMid = elevOriginY + baseEl + (z.elTop + z.elBottom) * 500;
      const odAtMid = ((z.topId + z.bottomId) / 2 + 2 * z.thickness) / 2;
      const calloutX = elevOriginX + odAtMid + 300;
      dxf.addLeader(
        LAYERS.DIM,
        [{ x: elevOriginX + odAtMid, y: yMid }, { x: calloutX, y: yMid }],
        `ZONE ${z.index}: ${z.thickness}mm THK, ${(z.elTop - z.elBottom).toFixed(2)}m LG`,
        60
      );
    }
    const baseDetailOriginX = 4e3;
    const baseDetailOriginY = 0;
    const bg = result.base.geometry;
    dxf.addCircle(LAYERS.OBJ, { x: baseDetailOriginX, y: baseDetailOriginY }, bg.basePlateOd / 2);
    dxf.addCircle(LAYERS.OBJ, { x: baseDetailOriginX, y: baseDetailOriginY }, bg.basePlateId / 2);
    dxf.addCircle(LAYERS.CEN, { x: baseDetailOriginX, y: baseDetailOriginY }, bg.pcd / 2);
    const datumArmMm = Math.min(150, bg.basePlateOd / 8);
    dxf.addLine(LAYERS.CEN, { x: baseDetailOriginX - datumArmMm, y: baseDetailOriginY }, { x: baseDetailOriginX + datumArmMm, y: baseDetailOriginY });
    dxf.addLine(LAYERS.CEN, { x: baseDetailOriginX, y: baseDetailOriginY - datumArmMm }, { x: baseDetailOriginX, y: baseDetailOriginY + datumArmMm });
    const boltCount = Math.max(0, Math.round(bg.boltCount));
    const boltPositions = [];
    if (boltCount > 0) {
      for (let i = 0; i < boltCount; i++) {
        const angle = 2 * Math.PI * i / boltCount;
        const bx = baseDetailOriginX + bg.pcd / 2 * Math.cos(angle);
        const by = baseDetailOriginY + bg.pcd / 2 * Math.sin(angle);
        boltPositions.push({ n: i + 1, x: bx - baseDetailOriginX, y: by - baseDetailOriginY, angleDeg: angle * 180 / Math.PI });
        dxf.addCircle(LAYERS.OBJ, { x: bx, y: by }, bg.boltDia / 2);
      }
    } else {
      warnings.push({ severity: "warning", message: "Base bolt count resolved to 0 -- base detail bolt circle omitted." });
    }
    dxf.addText(
      LAYERS.TEXT,
      { x: baseDetailOriginX, y: baseDetailOriginY - bg.basePlateOd / 2 - 300 },
      "BASE PLATE DETAIL",
      100,
      0,
      "center"
    );
    dxf.addLeader(
      LAYERS.DIM,
      [{ x: baseDetailOriginX + bg.basePlateOd / 2, y: baseDetailOriginY }, { x: baseDetailOriginX + bg.basePlateOd / 2 + 300, y: baseDetailOriginY }],
      `${mmField("OD", bg.basePlateOd, "mm")}  ${mmField("ID", bg.basePlateId, "mm")}  ${mmField("THK", bg.basePlateThickness, "mm")}`,
      60
    );
    dxf.addLeader(
      LAYERS.DIM,
      [{ x: baseDetailOriginX + bg.pcd / 2, y: baseDetailOriginY + bg.pcd / 4 }, { x: baseDetailOriginX + bg.basePlateOd / 2 + 300, y: baseDetailOriginY + bg.pcd / 4 }],
      `${mmField("PCD", bg.pcd, "mm")}  ${mmField("BOLTS", boltCount)} x M${mmField("", bg.boltDia).replace(": ", "")}`,
      60
    );
    if (boltPositions.length > 0) {
      const tableX = baseDetailOriginX + bg.basePlateOd / 2 + 2200;
      const tableY = baseDetailOriginY + boltPositions.length * 45 / 2;
      dxf.addText(LAYERS.TEXT, { x: tableX, y: tableY + 180 }, "BOLT COORDINATES FROM PLATE CENTRE (DATUM)", 70);
      dxf.addText(
        LAYERS.TEXT,
        { x: tableX, y: tableY + 90 },
        "BOLT 1 AT 0 DEG (LOCAL +X), NUMBERED CCW -- LOCAL DRAWING FRAME ONLY, NOT A TRUE-NORTH REFERENCE",
        45
      );
      dxf.addText(LAYERS.TEXT, { x: tableX, y: tableY }, "NO.   X (MM)      Y (MM)      ANGLE", 55);
      boltPositions.forEach((b, i) => {
        const line = `${String(b.n).padEnd(5)} ${b.x.toFixed(1).padStart(10)} ${b.y.toFixed(1).padStart(11)} ${b.angleDeg.toFixed(1).padStart(8)}deg`;
        dxf.addText(LAYERS.TEXT, { x: tableX, y: tableY - (i + 1) * 45 }, line, 50);
      });
      const holeNoteY = tableY - (boltPositions.length + 1) * 45 - 60;
      dxf.addText(
        LAYERS.TEXT,
        { x: tableX, y: holeNoteY },
        `HOLE DIA: TBD (bolt dia shown is ${bg.boltDia}mm; clearance hole is larger -- confirm with fabricator)`,
        45
      );
      dxf.addText(LAYERS.TEXT, { x: tableX, y: holeNoteY - 60 }, "HOLE TYPE/TOLERANCE: TBD -- not modeled, confirm before release", 45);
      warnings.push({ severity: "info", message: "Hole diameter (distinct from bolt diameter), hole type, and tolerance are not modeled by this tool and are marked TBD on the drawing rather than invented." });
      const anchorNoteY = holeNoteY - 60 - 90;
      dxf.addText(
        LAYERS.TEXT,
        { x: tableX, y: anchorNoteY },
        "ANCHOR PLATE AT BURIED END OF EACH BOLT (NOT VISIBLE THIS VIEW)",
        45
      );
      dxf.addText(
        LAYERS.TEXT,
        { x: tableX, y: anchorNoteY - 55 },
        `SQUARE ${result.base.anchorPlateSide}mm x ${result.base.anchorPlateSide}mm, THK ${result.base.anchorPlateThickness}mm, ${bg.boltDia}mm CENTRE HOLE`,
        45
      );
      dxf.addText(
        LAYERS.TEXT,
        { x: tableX, y: anchorNoteY - 110 },
        `SIDE = 3x BOLT DIA (VERIFIED VS 2 REAL DESIGNS). BEARING ${result.base.anchorPlateBearingStatus} PER IS 456.`,
        42
      );
      if (result.base.anchorPlateThicknessIsAutoSized) {
        dxf.addText(
          LAYERS.TEXT,
          { x: tableX, y: anchorNoteY - 165 },
          "THK IS INTERPOLATED FROM 3 REAL DESIGNS, NOT DERIVED -- CONFIRM WITH A STRUCTURAL ENGINEER BEFORE FABRICATION",
          42
        );
      }
    }
    const flangeDetailOriginX = 4e3;
    const flangeDetailOriginY = -(bg.basePlateOd / 2 + 2500);
    const typicalFlange = result.flanges[0];
    if (typicalFlange) {
      dxf.addCircle(LAYERS.OBJ, { x: flangeDetailOriginX, y: flangeDetailOriginY }, typicalFlange.outerDia / 2);
      dxf.addCircle(LAYERS.OBJ, { x: flangeDetailOriginX, y: flangeDetailOriginY }, typicalFlange.innerDia / 2);
      dxf.addCircle(LAYERS.CEN, { x: flangeDetailOriginX, y: flangeDetailOriginY }, typicalFlange.pcd / 2);
      const fBoltCount = Math.max(0, Math.round(typicalFlange.boltCount));
      for (let i = 0; i < fBoltCount; i++) {
        const angle = 2 * Math.PI * i / fBoltCount;
        const bx = flangeDetailOriginX + typicalFlange.pcd / 2 * Math.cos(angle);
        const by = flangeDetailOriginY + typicalFlange.pcd / 2 * Math.sin(angle);
        dxf.addCircle(LAYERS.OBJ, { x: bx, y: by }, typicalFlange.boltSize / 2);
      }
      dxf.addText(
        LAYERS.TEXT,
        { x: flangeDetailOriginX, y: flangeDetailOriginY - typicalFlange.outerDia / 2 - 300 },
        "FLANGE DETAIL (TYPICAL) - SEE SCHEDULE FOR ALL JOINTS",
        100,
        0,
        "center"
      );
    } else {
      warnings.push({ severity: "info", message: "No flange joints in this design -- flange detail omitted." });
    }
    const tbX = baseDetailOriginX;
    const tbY = flangeDetailOriginY - 3900;
    const tbW = 4e3, tbH = 2200;
    const topId = result.input.geometry.topId;
    const heightM = result.input.geometry.totalHeight;
    const computedTitle = `CHIMNEY %%C${topId} x ${heightM} mtr. Ht.`;
    dxf.addLWPolyline(LAYERS.FRAME, [
      { x: tbX - tbW / 2, y: tbY },
      { x: tbX + tbW / 2, y: tbY },
      { x: tbX + tbW / 2, y: tbY + tbH },
      { x: tbX - tbW / 2, y: tbY + tbH }
    ], true);
    const titleRowH = 320;
    dxf.addLine(LAYERS.FRAME, { x: tbX - tbW / 2, y: tbY + tbH - titleRowH }, { x: tbX + tbW / 2, y: tbY + tbH - titleRowH });
    dxf.addText(LAYERS.TEXT, { x: tbX, y: tbY + tbH - titleRowH / 2 - 45 }, computedTitle, 130, 0, "center", TEXT_STYLES.RS2);
    const fieldRows = [
      ["PROJECT", tbdOr(result.input.project.name)],
      ["CLIENT", tbdOr(meta.client)],
      ["SITE", tbdOr(result.input.project.site)],
      ["EQUIPMENT SERVED", tbdOr(result.input.project.servedBy)],
      ["DRG NO", tbdOr(meta.drawingNo)],
      ["REV", tbdOr(meta.revision)],
      ["DATE", tbdOr(meta.date)],
      ["SCALE", tbdOr(meta.scale)],
      ["DRAWN", tbdOr(meta.drawnBy)],
      ["CHECKED", tbdOr(meta.checkedBy)],
      ["APPROVED", tbdOr(meta.approvedBy)]
    ];
    const fieldAreaTop = tbY + tbH - titleRowH;
    const rowH = (fieldAreaTop - tbY) / fieldRows.length;
    const labelColW = 1150;
    dxf.addLine(LAYERS.FRAME, { x: tbX - tbW / 2 + labelColW, y: tbY }, { x: tbX - tbW / 2 + labelColW, y: fieldAreaTop });
    fieldRows.forEach(([label, value], i) => {
      const rowTop = fieldAreaTop - i * rowH;
      if (i > 0) dxf.addLine(LAYERS.FRAME, { x: tbX - tbW / 2, y: rowTop }, { x: tbX + tbW / 2, y: rowTop });
      dxf.addText(LAYERS.TEXT, { x: tbX - tbW / 2 + 60, y: rowTop - rowH / 2 - 30 }, label, 60, 0, "left", TEXT_STYLES.ROMANS);
      dxf.addText(LAYERS.TEXT, { x: tbX - tbW / 2 + labelColW + 60, y: rowTop - rowH / 2 - 30 }, value, 60, 0, "left", TEXT_STYLES.ROMANS);
    });
    for (const [label, v] of [
      ["CLIENT", meta.client],
      ["DRG NO", meta.drawingNo],
      ["REVISION", meta.revision],
      ["DATE", meta.date],
      ["DRAWN BY", meta.drawnBy],
      ["CHECKED BY", meta.checkedBy],
      ["APPROVED BY", meta.approvedBy]
    ]) {
      if (!v) warnings.push({ severity: "warning", message: `${label} not provided -- shown as TBD in the title block.` });
    }
    const ddX = tbX;
    const ddY = tbY - 1400;
    dxf.addText(LAYERS.TEXT, { x: ddX, y: ddY + 260 }, "DESIGN DATA", 100, 0, "center");
    const designLines = [
      mmField("DESIGN CODE", "IS 6533 (PART 2) 1989"),
      mmField("BASIC WIND SPEED", result.input.wind.basicWindSpeed, " m/s"),
      mmField("SHELL DESIGN TEMP", result.input.materials.shellDesignTemp, " DEG C"),
      mmField("SHELL MATERIAL", result.input.materials.shellGrade),
      mmField("BASE PARTS MATERIAL", result.input.materials.basePartsGrade),
      mmField("CORROSION ALLOW (INT/EXT)", `${result.input.materials.corrosionInternal}/${result.input.materials.corrosionExternal}`, " mm")
    ];
    designLines.forEach((line, i) => dxf.addText(LAYERS.TEXT, { x: ddX - 1900, y: ddY - i * 130 }, line, 70));
    const fdX = ddX;
    const fdY = ddY - designLines.length * 130 - 400;
    dxf.addText(LAYERS.TEXT, { x: fdX, y: fdY + 260 }, "DATA FOR FOUNDATION DESIGN", 100, 0, "center");
    const foundationLines = [
      mmField("TOTAL WEIGHT OF CHIMNEY", Math.round(result.summary.totalWeight), " KGS"),
      mmField("SHEAR FORCE AT BASE", Math.round(result.summary.designShear), " KG"),
      mmField("BENDING MOMENT AT BASE", Math.round(result.summary.designMoment), " KG-M")
    ];
    foundationLines.forEach((line, i) => dxf.addText(LAYERS.TEXT, { x: fdX - 1900, y: fdY - i * 130 }, line, 70));
    const bom = billOfMaterials(result);
    const bomX = fdX;
    const bomY = fdY - foundationLines.length * 130 - 500;
    dxf.addText(LAYERS.TEXT, { x: bomX, y: bomY + 200 }, "BILL OF MATERIALS", 100, 0, "center", TEXT_STYLES.RS2);
    const bomCols = [
      { label: "SR", w: 150, get: (_r) => "" },
      // filled per-row with the row index below
      { label: "ITEM", w: 650, get: (r) => r.item.slice(0, 20) },
      { label: "DESCRIPTION", w: 1700, get: (r) => r.description.slice(0, 38) },
      { label: "MATERIAL", w: 700, get: (r) => r.material.slice(0, 20) },
      { label: "QTY", w: 200, get: (r) => String(r.qty) },
      { label: "UNIT", w: 200, get: (r) => r.unit },
      { label: "MASS(KG)", w: 460, get: (r) => r.unitMass.toFixed(1) },
      { label: "TOTAL(KG)", w: 420, get: (r) => r.totalMass.toFixed(1) }
    ];
    const bomTableLeft = bomX - 2400;
    const bomTableW = bomCols.reduce((s, c) => s + c.w, 0);
    const bomRowH = 90;
    const bomHeaderTop = bomY - 30;
    const bomTableBottom = bomHeaderTop - (bom.length + 1) * bomRowH;
    let colX = bomTableLeft;
    dxf.addLine(LAYERS.FRAME, { x: colX, y: bomHeaderTop }, { x: colX, y: bomTableBottom });
    for (const c of bomCols) {
      colX += c.w;
      dxf.addLine(LAYERS.FRAME, { x: colX, y: bomHeaderTop }, { x: colX, y: bomTableBottom });
    }
    dxf.addLine(LAYERS.FRAME, { x: bomTableLeft, y: bomHeaderTop }, { x: bomTableLeft + bomTableW, y: bomHeaderTop });
    for (let i = 0; i <= bom.length; i++) {
      const y = bomHeaderTop - (i + 1) * bomRowH;
      dxf.addLine(LAYERS.FRAME, { x: bomTableLeft, y }, { x: bomTableLeft + bomTableW, y });
    }
    colX = bomTableLeft;
    for (const c of bomCols) {
      dxf.addText(LAYERS.TEXT, { x: colX + 20, y: bomHeaderTop - bomRowH / 2 - 20 }, c.label, 45, 0, "left", TEXT_STYLES.ROMANS);
      colX += c.w;
    }
    bom.forEach((row, i) => {
      const rowTop = bomHeaderTop - (i + 1) * bomRowH;
      colX = bomTableLeft;
      for (const c of bomCols) {
        const text = c.label === "SR" ? String(i + 1) : c.get(row);
        dxf.addText(LAYERS.TEXT, { x: colX + 20, y: rowTop - bomRowH / 2 - 20 }, text, 45, 0, "left", TEXT_STYLES.ROMANS);
        colX += c.w;
      }
    });
    if (bom.length === 0) {
      warnings.push({ severity: "warning", message: "Bill of materials is empty -- check that the design solved with real zones, flanges, and base geometry." });
    }
    const notesX = bomX;
    const notesY = bomY - (bom.length + 2) * 90 - 400;
    dxf.addText(LAYERS.TEXT, { x: notesX, y: notesY + 200 }, "NOTES", 100, 0, "center");
    const notes = [
      `1. DESIGN AS PER IS 6533 (PART 2) 1989, WIND LOAD PER IS 875 (PART 3).`,
      `2. ALL DIMENSIONS IN MM UNLESS NOTED OTHERWISE.`,
      `3. MATERIAL GRADES AND CORROSION ALLOWANCES AS PER DESIGN DATA ABOVE.`,
      `4. THIS DRAWING IS A DRAFTING AID GENERATED FROM CALCULATED DESIGN VALUES.`,
      `   IT MUST BE REVIEWED AND APPROVED BY A QUALIFIED ENGINEER OR`,
      `   RESPONSIBLE FABRICATOR BEFORE ANY MANUFACTURING PROCEEDS.`,
      `5. WELD SIZES, SITE-VS-SHOP WELD ALLOCATION, SURFACE PREPARATION AND`,
      `   COATING SPECIFICATION ARE TBD -- NOT DERIVABLE FROM THE DESIGN INPUT`,
      `   AND NOT INVENTED HERE. CONFIRM WITH FABRICATION ENGINEERING.`
    ];
    notes.forEach((line, i) => dxf.addText(LAYERS.TEXT, { x: notesX - 2400, y: notesY - i * 90 }, line, 55));
    warnings.push({ severity: "info", message: "Weld sizing, site/shop weld allocation, and coating specification are not modeled by this tool and are marked TBD in the notes rather than invented." });
    for (const f2 of result.findings ?? []) {
      if (f2.severity === "error" || f2.severity === "warning") {
        warnings.push({ severity: "warning", message: `Design finding (${f2.where}): ${f2.title} \u2014 ${f2.detail}` });
      }
    }
    return { dxf: dxf.serialize(), svg: dxf.toSVG(), warnings };
  }

  // src/engine/branding.ts
  var brand = {
    /** Product name, as displayed. */
    product: "Stack Studio",
    /** Uppercase wordmark for the nav and footer, beside the logo. */
    wordmark: "VEDA ENGINEERING PVT LTD",
    /** Second line under the wordmark, beside the logo. */
    wordmarkSince: "Since 1995",
    /** One-line descriptor beside the wordmark inside the tool. */
    strapline: "IS 6533-2 \xB7 self-supporting steel",
    /** Registered company name, in full. Used wherever the document is formal. */
    company: "Veda Engineering Pvt. Ltd.",
    /** Short form, for tight spaces like the hero eyebrow. */
    companyShort: "Veda Engineering",
    established: 1995,
    location: "Pune",
    /** Browser tab and printed-report title. */
    documentTitle: "Stack Studio \u2014 self-supporting steel chimney design",
    /** Line under the footer wordmark and on the report cover. */
    get footerLine() {
      return `${this.company} \xB7 ${this.location} \xB7 Established ${this.established} \xB7 Designed to IS 6533 (Part 2):1989`;
    },
    /** Hero eyebrow. */
    get eyebrow() {
      return `${this.company} \xB7 Since ${this.established}`;
    },
    /** Report attribution line. */
    get reportAttribution() {
      return `${this.company}, ${this.location} \xB7 Established ${this.established}`;
    }
  };

  // src/engine/persistence.ts
  var FILE_VERSION = 2;
  var KEY = "stackstudio.designs";
  var slug = (s) => s.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "design";
  /** Everything the manufacturing drawing needs from a solved design, as plain JSON (mm, m for elevations, kg).
   * Used by the desktop SOLIDWORKS link (page -> main process) and by the offline drawing tests. No new numbers are
   * made here: each value is a design input or a result already shown in the report. */
  // Bolt hole as in the SOLIDWORKS model: IS 800:2007 Table 19 standard clearance (the same rule as shellForCad)
  /* Helical strakes as fabricated (Veda practice, 600 x 30 m and 700 x 30 m chimney drawings): 3 rails wound equally
   * spaced, projection = the design's strake width, thickness = the strake thickness allowance, pitch = 5 x the
   * top diameter (Veda: 3000 for 600, 3500 for 700; IS 6533-2 Annex A-2.2 pitch 5D), rounded to 50 mm. The rails stop
   * STRAKE_CLEAR short of each flange joint (bolting access) and of the top. Lengths in mm, elevations in m.
   * Rail k at elevation z sits at STRAKE_A0 + k*120 + 360 (z - from) / pitch degrees from the ladder line, clockwise seen
   * from above (the Veda plan sense, as part platforms). */
  const STRAKE_CLEAR = 150, STRAKE_A0 = 0;
  function strakeLayout(result) {
    const a = result.across;
    if (!a || !a.required || !(a.topThirdSegments > 0)) return null;
    const zones = result.zones.slice().sort((p, q) => p.elBottom - q.elBottom);
    const top = zones[zones.length - 1].elTop, from = Math.max(zones[0].elBottom, top - a.topThirdSegments);
    const odAt = (el) => {
      const z = zones.find((q) => el >= q.elBottom - 1e-9 && el <= q.elTop + 1e-9) || (el < zones[0].elBottom ? zones[0] : zones[zones.length - 1]);
      const f = (el - z.elBottom) / Math.max(z.elTop - z.elBottom, 1e-9);
      return z.bottomId + (z.topId - z.bottomId) * f + 2 * z.thickness;
    };
    const dTop = zones[zones.length - 1].topId;
    const pitch = Math.round(5 * dTop / 50) * 50;
    const width = a.strakeWidthMm, t = result.input.allowances.strakeThickness;
    const joints = (result.flanges || []).map((f) => f.el).filter((e) => e > from + 1e-6 && e < top - 1e-6).sort((x, y) => x - y);
    const bounds = [from].concat(joints, [top]), pieces = [], c = STRAKE_CLEAR / 1000;
    for (let i = 0; i + 1 < bounds.length; i++) {
      const z0 = bounds[i] + (i > 0 ? c : 0), z1 = bounds[i + 1] - c;
      if (z1 - z0 < 1) continue;   // no rail under 1 m (a short stub below a flange is left plain)
      const od0 = odAt(z0), od1 = odAt(z1), h = (z1 - z0) * 1000, dm = (od0 + od1) / 2;
      pieces.push({ z0, z1, od0, od1,
        lengthAtShell: h * Math.sqrt(1 + (Math.PI * dm / pitch) ** 2),             // cut length of each rail (welded edge)
        lengthMid: h * Math.sqrt(1 + (Math.PI * (dm + width) / pitch) ** 2) });  // for the weight
    }
    if (!pieces.length) return null;
    return { starts: 3, width, t, pitch, from, top, clear: STRAKE_CLEAR, a0: STRAKE_A0, pieces,
      angleAt: (z, k) => STRAKE_A0 + 120 * k + 360 * (z - from) * 1000 / pitch };
  }
  /* Spiral staircase ("spiral ladder") as Veda A27 1008 sheet 2: cantilever steps bolted to brackets welded on the
   * shell, one every 250 mm of rise, wound so that the steps climb at 60 deg on the development of the shell at its
   * bottom OD (A27 1008: 6045 = pi x 1924 for 360 deg); start at 270 deg (A27 1008 plan). Each step: bracket 6 THK bent
   * 50-250-50 x 50 W, ISA 50 x 6 frame 800 long, 300 wide outside and 200 at the shell, two ISA 50 x 6 legs 244 long,
   * chequered plate 790 x 290/190 x 5, 2 M16 x 50 bolts. Handrail outside: 40 NB posts 1000 high on every second step,
   * 32 NB top rail, 25 NB mid rail, 150 x 6 toe flat. Steps from the bottom level up to one rise below the top level
   * (the top platform is the last step). Plan angles in the Veda sense (0 = ladder line, clockwise seen from above). */
  const STAIR = { rise: 250, slope: 60, start: 270, bracket: 50, frameL: 800, wOut: 300, wIn: 200, plateL: 790, plateWOut: 290, plateWIn: 190,
    plateT: 5, ang: 50, angT: 6, legL: 244, brW: 250, brH: 50, brT: 6, postEvery: 2, postH: 1000, midH: 500, toeH: 150, toeT: 6 };
  function stairLayout(result) {
    const g = result.input.geometry, top = Math.max(g.staircaseFromEl || 0, g.staircaseToEl || 0), bot = Math.min(g.staircaseFromEl || 0, g.staircaseToEl || 0);
    if (!(top - bot > 0.5)) return null;
    const zones = result.zones.slice().sort((p, q) => p.elBottom - q.elBottom);
    const odAt = (el) => {
      const z = zones.find((q) => el >= q.elBottom - 1e-9 && el <= q.elTop + 1e-9) || (el < zones[0].elBottom ? zones[0] : zones[zones.length - 1]);
      const f = (el - z.elBottom) / Math.max(z.elTop - z.elBottom, 1e-9);
      return z.bottomId + (z.topId - z.bottomId) * f + 2 * z.thickness;
    };
    const n = Math.max(1, Math.round((top - bot) * 1000 / STAIR.rise)), rise = (top - bot) * 1000 / n;
    const devD = odAt(Math.max(bot, zones[0].elBottom));                                 // development diameter (A27 1008: bottom OD 1924)
    const dA = (rise / Math.tan(STAIR.slope * Math.PI / 180)) / (devD / 2) * 180 / Math.PI;   // deg per step
    const steps = [];
    for (let i = 0; i < n; i++) { const z = bot + i * rise / 1000; steps.push({ z, a: STAIR.start + i * dA, od: odAt(z) }); }
    return { ...STAIR, bottom: bot, topEl: top, n, riseAdj: rise, devD, dA, sweep: dA * (n - 1), steps,
      posts: steps.filter((q, i) => i % STAIR.postEvery === 0 || i === n - 1).length };
  }
  function clearanceHole(d) { return d + (d <= 14 ? 1 : d <= 24 ? 2 : 3); }
  function drawingData(result) {
    const i = result.input, g = i.geometry, m = i.materials, b = result.base, bg = b.geometry;
    const grade = { E250: "IS 2062", E350: "IS 2062", E410: "IS 2062" }[m.shellGrade] || m.shellGrade;
    return {
      project: { ...i.project },
      totalHeight: g.totalHeight,
      baseElevation: g.baseElevation,
      zones: result.zones.map((z) => ({ index: z.index, elBottom: z.elBottom, elTop: z.elTop, idBottom: z.bottomId, idTop: z.topId, t: z.thickness, type: z.type })),
      flanges: (result.flanges || []).map((f) => ({ el: f.el, od: f.outerDia, id: f.innerDia, t: f.thickness, pcd: f.pcd, n: f.boltCount, bolt: f.boltSize, hole: clearanceHole(f.boltSize) })),
      stair: stairLayout(result),
      strakes: (() => { const L = strakeLayout(result); if (!L) return null; const { angleAt, ...rest } = L; return rest; })(),
      base: {
        plateOd: bg.basePlateOd, plateId: bg.basePlateId, plateT: bg.basePlateThickness,
        topOd: bg.topPlateOd, topId: bg.topPlateId, topT: bg.topPlateThickness,
        chair: bg.chairHeight, gussetH: bg.gussetHeight, gussetW: bg.gussetAvgWidth, gussetT: bg.gussetThickness, gussetN: bg.gussetCount,
        boltD: bg.boltDia, boltN: bg.boltCount, pcd: bg.pcd, boltL: b.foundationBoltTotalLength, boltProj: b.boltTopProjection,
        embed: b.embedmentProvided, anchorSide: b.anchorPlateSide, anchorT: b.anchorPlateThickness, boltGrade: m.foundationBoltGrade,
        hole: clearanceHole(bg.boltDia)
      },
      platforms: ((result.geometryInfo && result.geometryInfo.platformDims) || []).filter((p) => p.el > 0)
        .map((p) => ({ el: p.el, id: p.id * 1e3, od: p.od * 1e3, sweep: p.sweep, at: Number(p.at) || 0, type: p.type })),
      ladder: (() => { const a = Number(g.ladderFromEl) || 0, c = Number(g.ladderToEl) || 0; return Math.abs(a - c) > 0.5 && !result.tower ? { bottom: Math.min(a, c), top: Math.max(a, c) } : null; })(),
      design: {
        windSpeed: i.wind.basicWindSpeed, designTemp: m.shellDesignTemp, corrosion: (m.corrosionInternal || 0) + (m.corrosionExternal || 0),
        code: "IS 6533 (PART 2)", material: grade, flangeBoltGrade: m.flangeBoltGrade
      },
      foundation: { deadWeight: result.summary.totalWeight, shear: result.summary.designShear, moment: result.summary.designMoment },
      selfSupported: !result.tower && !result.guyed
    };
  }
  function toFile(input, name) {
    return {
      format: "stack-studio-design",
      version: FILE_VERSION,
      savedAt: (/* @__PURE__ */ new Date()).toISOString(),
      engineVersion: ENGINE_VERSION,
      name,
      input
    };
  }
  function fromFile(raw) {
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new Error("That file is not valid JSON.");
    }
    const file = parsed;
    if (file.format !== "stack-studio-design") {
      throw new Error("That is not a Stack Studio design file.");
    }
    if (!file.input || typeof file.input !== "object") {
      throw new Error("The file has no design data in it.");
    }
    const notes = [];
    if (file.engineVersion && file.engineVersion !== ENGINE_VERSION) {
      notes.push(`Saved by engine v${file.engineVersion}; this is v${ENGINE_VERSION}. Results may differ \u2014 see the changelog.`);
    }
    if ((file.version ?? 0) < FILE_VERSION) {
      notes.push(`Saved by an earlier file format (v${file.version ?? 0}); missing settings have been defaulted.`);
    }
    const geo = file.input.geometry;
    if (geo && geo.targetZoneLength !== void 0 && geo.cylindricalZones === void 0) {
      const H = Number(geo.totalHeight ?? 0);
      const target = Math.max(Number(geo.targetZoneLength) || 6, 0.5);
      const lined = Number(file.input.allowances?.liningDensity ?? 0) > 0;
      const flareH = geo.flareHeightOverride !== void 0 ? Number(geo.flareHeightOverride) : Math.max(H / 3, H - (lined ? 25 : 20) * (Number(geo.topId ?? 0) / 1e3));
      const cylH = Math.max(H - flareH, 0);
      const run = (len) => {
        const n2 = Math.ceil(len / target - 1e-9);
        const out = [];
        let cum = 0;
        for (let k = 1; k <= n2; k += 1) {
          const L = k === n2 ? Number((len - cum).toFixed(4)) : target;
          out.push(L);
          cum += L;
        }
        return out;
      };
      const lengths = [...run(cylH), ...run(flareH)];
      const existing = geo.zoneOverrides ?? [];
      geo.cylindricalZones = run(cylH).length;
      geo.conicalZones = run(flareH).length;
      geo.zoneOverrides = lengths.map((L, k) => ({ ...existing[k] ?? {}, length: existing[k]?.length ?? L }));
      delete geo.targetZoneLength;
      delete geo.zoneLengthStrategy;
      notes.push(
        `Course lengths were derived from a ${target} m target in this file. They have been written in explicitly (${lengths.join(", ")} m) so the geometry is unchanged.`
      );
    }
    const merged = { ...defaultInput };
    const incoming = file.input;
    for (const key of Object.keys(defaultInput)) {
      const dv = defaultInput[key];
      const iv = incoming[key];
      if (iv === void 0) {
        notes.push(`"${key}" was missing and has been defaulted.`);
        continue;
      }
      merged[key] = Array.isArray(dv) || typeof dv !== "object" || dv === null ? iv : { ...dv, ...iv };
    }
    migrateCombinations(merged, file.engineVersion, notes);
    return { input: merged, name: file.name || "Untitled design", notes };
  }
  /** 2.3.0: files that still carry the old default combination list (C1-C9) or the old 1.5 FOS get the IS 6533 cl 6.5 set and
      the IS 456 cl 20.1/20.2 FOS. A list the user has changed (different ids or factors) is kept, with clauses filled in where the id matches. */
  function migrateCombinations(merged, savedVersion, notes) {
    const older = !savedVersion || String(savedVersion).localeCompare("2.3.0", void 0, { numeric: true }) < 0;
    if (!older) return;
    const list = Array.isArray(merged.combinations) ? merged.combinations : [];
    const ids = list.map((c) => c.id).join(",");
    const legacyFactors = { C1: "DL1LL1WLS1", C2: "DL1LL1WLG1", C3: "DL1EQ1LL1", C4: "DL1LL1", C5: "DL1WLS1", C6: "DL0.9WLS1.5", C7: "DL1EQ1LL1", C8: "DL1EQ1EQV1LL1", C9: "DL1EQ1EQV-1LL1" };
    const sig = (c) => Object.keys(c.factors || {}).sort().map((k) => k + c.factors[k]).join("");
    const untouched = ids === LEGACY_COMBO_IDS.join(",") && list.every((c) => legacyFactors[c.id] === sig(c));
    if (untouched) {
      merged.combinations = defaultCombinations.map((c) => ({ ...c, factors: { ...c.factors } }));
      notes.push("Load combinations upgraded to the IS 6533-2 cl 6.5 set (v2.3.0): added DL + WL and DL + EQ without imposed load, removed C5, and C6 (0.9 DL + 1.5 WL, not an IS 6533 combination) is now off. Foundation results may change.");
    } else {
      list.forEach((c) => { const d = defaultCombinations.find((x) => x.id === c.id && sig(x) === sig(c)); if (d && !c.clause) c.clause = d.clause; });
      notes.push("This file has its own load combinations, kept as saved. The IS 6533-2 cl 6.5 set now also checks DL + WL and DL + EQ without imposed load; add them from Load combinations if they are missing.");
    }
    const a = merged.assumptions || {};
    if (a.overturningFosRequired === 1.5 && a.slidingFosRequired === 1.5) {
      a.overturningFosRequired = 1.4 / 0.9;
      a.slidingFosRequired = 1.4 / 0.9;
      notes.push("Overturning and sliding FOS changed from 1.5 (old default, no code basis) to 1.4/0.9 = 1.56 per IS 456 cl 20.1 / 20.2.");
    }
  }
  var fileName = (name) => `${slug(name)}.stack.json`;
  function listDesigns() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return [];
      const all = JSON.parse(raw);
      return Object.entries(all).map(([id, d]) => ({
        id,
        name: d.name,
        savedAt: d.savedAt,
        summary: {
          height: d.input.geometry.totalHeight,
          topId: d.input.geometry.topId,
          flareBottomId: d.input.geometry.flareBottomId,
          site: d.input.project.site
        }
      })).sort((a, b) => b.savedAt.localeCompare(a.savedAt));
    } catch {
      return [];
    }
  }
  function saveDesign(input, name) {
    const id = slug(name) + "-" + Date.now().toString(36);
    try {
      const raw = localStorage.getItem(KEY);
      const all = raw ? JSON.parse(raw) : {};
      all[id] = toFile(input, name);
      localStorage.setItem(KEY, JSON.stringify(all));
    } catch {
      throw new Error("Could not save \u2014 browser storage is unavailable or full.");
    }
    return id;
  }
  function openDesign(id) {
    const raw = localStorage.getItem(KEY);
    if (!raw) throw new Error("No saved designs.");
    const all = JSON.parse(raw);
    if (!all[id]) throw new Error("That design is no longer saved.");
    return fromFile(JSON.stringify(all[id]));
  }
  function deleteDesign(id) {
    const raw = localStorage.getItem(KEY);
    if (!raw) return;
    const all = JSON.parse(raw);
    delete all[id];
    localStorage.setItem(KEY, JSON.stringify(all));
  }

  // src/engine/optimise.ts
  var COMMERCIAL_PLATES = [
    5,
    6,
    8,
    10,
    12,
    14,
    16,
    18,
    20,
    22,
    25,
    28,
    32,
    36,
    40,
    45,
    50,
    56,
    63,
    70,
    80
  ];
  function snapToPlate(t) {
    return COMMERCIAL_PLATES.find((p) => p >= t - 1e-9) ?? Math.ceil(t);
  }
  var defaultOptimiseOptions = {
    increment: 2,
    snapToCommercial: true,
    targetUtilisation: 1,
    maxPasses: 60
  };
  var ceilTo = (v, step) => Math.ceil(v / step - 1e-9) * step;
  const STRUCT_OPT_MSG = "Not available for a structurally supported or guyed stack in this version: this optimiser targets the free-standing cantilever (base moment, H/200 deflection, cantilever anchors). Size these by hand from the 3D frame results.";
  /** Shell thickness for a tower-supported or guyed stack. The whole design is solved again for every trial, because a thinner
   *  shell changes how the load is shared with the tower or the guys. A zone is thinned only while (a) every shell stability ratio
   *  stays within the target, (b) no check that passes now starts to fail, (c) a check that already fails (tower members, guy
   *  ropes, deflection, fatigue) does not get worse by more than 1 %, and (d) helical strakes do not newly become necessary.
   *  Zones that fail shell stability now are thickened first. It suggests; it never applies on its own. */
  function optimiseThicknessesTied(input, options = {}) {
    const opt = { ...defaultOptimiseOptions, ...options };
    const base = solve(input); let solves = 1;
    const weightBefore = base.summary.totalWeight, current = base.zones.map((z) => z.thickness);
    const round1 = (v) => Math.round(v * 10) / 10;
    const step = (v) => opt.snapToCommercial ? snapToPlate(v) : round1(ceilTo(v, opt.increment));
    const floors = base.zones.map((z) => codeFloorThickness(z.bottomId, input));
    const withThickness = (t) => { const overrides = [...input.geometry.zoneOverrides ?? []]; base.zones.forEach((z, k) => { overrides[z.index - 1] = { ...overrides[z.index - 1] ?? {}, thickness: t[k] }; }); return { ...input, geometry: { ...input.geometry, zoneOverrides: overrides } }; };
    const zoneUtil = (res, z) => { const rows = res.stability.filter((row) => row.zoneIndex === z.index); return rows.length ? Math.max(...rows.map((row) => row.ratio)) : 0; };
    let trial = current.map((t, i) => Math.max(t, step(floors[i])));
    // 1. thicken any zone whose stability ratio is over the target
    let last = base, passes = 0, converged = false;
    if (trial.some((t, i) => t !== current[i])) { last = solve(withThickness(trial)); solves++; }
    while (passes < 20) {
      passes++; let changed = false;
      last.zones.forEach((z, i) => { const u = zoneUtil(last, z); if (u > opt.targetUtilisation) { const next = step(Math.max(trial[i] * Math.min(u / opt.targetUtilisation, 2), trial[i] + opt.increment)); if (next > trial[i]) { trial[i] = next; changed = true; } } });
      if (!changed) { converged = true; break; }
      last = solve(withThickness(trial)); solves++;
    }
    const thickened = trial.map((t, i) => t > Math.max(current[i], step(floors[i])) + 1e-9);
    // 2. measures of the checks that may already be failing
    const LABEL = { flange: "Flange joints", base: "Base design", thickness: "Minimum thickness (cl 7.3.1)", globalStability: "Overturning and sliding", footing: "Footing", ovalling: "Ovalling", liftingLugs: "Lifting lugs", clause911: "Shell stress (cl 9.1.1)", tower: "Tower members (the stack sheds load to the tower)", towerDesign: "Tower connections", legPlates: "Leg base plates", joints: "Tower bolted joints", collars: "Tie collars on the shell", raft: "Raft", details: "Connection detailing", guides: "Tie guides", fatigue: "Fatigue under vortex shedding", guys: "Guy ropes", deflection: "Deflection limit" };
    const measures = (res) => ({
      tower: res.tower ? Math.max(...res.tower.memberRows.map((r3) => r3.design.ratio)) : 0,
      guys: res.guyed ? Math.max(...res.guyed.sets.map((s2) => s2.ratio)) : 0,
      deflection: res.summary.topDeflectionCm / Math.max(res.wind.allowableDeflectionCm, 1e-9),
      fatigue: res.fatigue && res.fatigue.rows.length ? Math.max(...res.fatigue.rows.map((r3) => r3.ratio ?? 0)) : 0,
      collars: res.towerDesign?.collars?.worst?.ratio ?? 0
    });
    const ref = last, refSt = ref.summary.status, refM = measures(ref), strakesAtStart = ref.across.computed === "Yes";
    /** null when the trial is acceptable, else the reason it is not */
    const reject = (res) => {
      if (!res.stability.every((row) => row.ratio <= opt.targetUtilisation)) return "Annex C buckling / stress";
      if (!strakesAtStart && res.across.computed === "Yes") return "Across-wind (strakes would be required)";
      const st = res.summary.status, m = measures(res);
      for (const k of Object.keys(st)) { if (k === "overall" || k === "stability") continue; if (st[k] === "CHECK" && refSt[k] !== "CHECK") return LABEL[k] || k; }
      for (const k of Object.keys(m)) if (m[k] > 1 && m[k] > refM[k] * 1.01 + 1e-9) return (LABEL[k] || k) + " (already failing, would get worse)";
      return null;
    };
    // 3. thin each zone: lowest plate first, then bisect between the lowest (fails) and the present (passes)
    const why = trial.map(() => null);
    if (converged) for (let i = trial.length - 1; i >= 0; i--) {
      const cand = (opt.snapToCommercial ? COMMERCIAL_PLATES : Array.from({ length: 80 }, (_, k) => round1(step(floors[i]) + k * opt.increment))).filter((p) => p >= step(floors[i]) - 1e-9 && p <= trial[i] + 1e-9);
      if (cand.length < 2) { why[i] = "cl.7.3.1 minimum"; continue; }
      const test = (idx) => { const t = [...trial]; t[i] = cand[idx]; const res = solve(withThickness(t)); solves++; return { res, bad: reject(res) }; };
      const first = test(0);
      if (!first.bad) { trial[i] = cand[0]; last = first.res; why[i] = "cl.7.3.1 minimum"; continue; }
      let lo = 0, hi = cand.length - 1, loWhy = first.bad, hiRes = null;
      while (hi - lo > 1) { const mid = Math.floor((lo + hi) / 2); const r3 = test(mid); if (r3.bad) { lo = mid; loWhy = r3.bad; } else { hi = mid; hiRes = r3.res; } }
      if (hiRes) { trial[i] = cand[hi]; last = hiRes; }
      why[i] = loWhy;
    }
    if (solves > 1) { last = solve(withThickness(trial)); solves++; }
    const deflectionMet = last.summary.status.deflection !== "CHECK";
    const zones = last.zones.map((z, i) => ({ zone: z.index, current: current[i], suggested: trial[i], delta: round1(trial[i] - current[i]), codeFloor: floors[i], utilisation: zoneUtil(last, z), governedBy: thickened[i] ? "Annex C buckling / stress" : why[i] || "not changed" }));
    const kind = last.guyed ? "guys" : "tower", stillFailing = Object.keys(last.summary.status).filter((k) => k !== "overall" && last.summary.status[k] === "CHECK").map((k) => LABEL[k] || k);
    return {
      zones, passes, converged, tied: true, strakeFlip: base.across.required !== last.across.required, strakesBefore: base.across.required, strakesAfter: last.across.required,
      strakeMargin: last.across.slendernessC / last.across.allowableC,
      weightBefore, weightAfter: last.summary.totalWeight, weightDelta: last.summary.totalWeight - weightBefore, solves,
      deflectionCm: last.summary.topDeflectionCm, allowableDeflectionCm: last.wind.allowableDeflectionCm, deflectionMet, deflectionFixed: false,
      frequencyHz: last.frequency.f1, criticalSpeedInDangerBand: last.across.check1,
      measuresBefore: measures(base), measuresAfter: measures(last),
      note: `Every trial is a full solve of the stack with its ${kind}. A zone is thinned only while the shell stays within ${Math.round(opt.targetUtilisation * 100)} % in stability, no passing check starts to fail, and no failing check gets worse by more than 1 %. ` +
        (deflectionMet ? "" : `Deflection is over the limit and is governed by the ${kind}, not the plate: the optimiser does not add plate for it. `) +
        (stillFailing.length ? `Still failing and not curable by shell thickness here: ${stillFailing.join(", ")}. ` : "") + "Suggested, not applied."
    };
  }
  function optimiseThicknesses(input, options = {}) {
    if (input?.support?.type === "structural" || input?.support?.type === "guyed") return optimiseThicknessesTied(input, options);
    const opt = { ...defaultOptimiseOptions, ...options };
    const base = solve(input);
    const weightBefore = base.summary.totalWeight;
    const current = base.zones.map((z) => z.thickness);
    const round1 = (v) => Math.round(v * 10) / 10;
    const step = (v) => opt.snapToCommercial ? snapToPlate(v) : round1(ceilTo(v, opt.increment));
    let trial = base.zones.map((z) => step(codeFloorThickness(z.bottomId, input)));
    const floors = base.zones.map((z) => codeFloorThickness(z.bottomId, input));
    const withThickness = (t) => {
      const overrides = [...input.geometry.zoneOverrides ?? []];
      base.zones.forEach((z, k) => {
        overrides[z.index - 1] = { ...overrides[z.index - 1] ?? {}, thickness: t[k] };
      });
      return { ...input, geometry: { ...input.geometry, zoneOverrides: overrides } };
    };
    let passes = 0;
    let solves = 1;
    let converged = false;
    let last = base;
    while (passes < opt.maxPasses) {
      passes += 1;
      last = solve(withThickness(trial));
      solves += 1;
      let changed = false;
      last.zones.forEach((z, i) => {
        const rows = last.stability.filter((row) => row.zoneIndex === z.index);
        const worst2 = rows.length ? Math.max(...rows.map((row) => row.ratio)) : 0;
        if (worst2 > opt.targetUtilisation) {
          const scale = Math.min(worst2 / opt.targetUtilisation, 2);
          const next = step(Math.max(trial[i] * scale, trial[i] + opt.increment));
          if (next > trial[i]) {
            trial[i] = next;
            changed = true;
          }
        }
      });
      if (!changed) {
        converged = true;
        break;
      }
    }
    const deflOk = (res) => res.summary.status.deflection !== "CHECK";
    const strakesNeeded = (res) => res.across.computed === "Yes";
    let deflectionFixed = false;
    if (converged) {
      /* Serviceability: stress alone can leave the top deflecting more than the limit. Add thickness where one more step buys the most
         stiffness for the least weight, until the limit is met (or no zone can help). */
      last = solve(withThickness(trial));
      solves += 1;
      for (let guard = 0; guard < 40 && !deflOk(last); guard += 1) {
        const d0 = last.summary.topDeflectionCm;
        const w0 = last.summary.totalWeight;
        let bestI = -1, bestScore = 0, bestRes = null, bestT = 0;
        for (let i = 0; i < trial.length; i += 1) {
          const up = step(trial[i] + opt.increment);
          if (!(up > trial[i])) continue;
          const test = [...trial];
          test[i] = up;
          const res = solve(withThickness(test));
          solves += 1;
          const gain = d0 - res.summary.topDeflectionCm;
          const score = gain / Math.max(res.summary.totalWeight - w0, 1);
          if (gain > 0 && score > bestScore) { bestScore = score; bestI = i; bestRes = res; bestT = up; }
        }
        if (bestI < 0) break;
        trial[bestI] = bestT;
        last = bestRes;
        deflectionFixed = true;
      }
    }
    const deflectionMet = deflOk(last);
    const strakesAtStart = strakesNeeded(last);
    const startDeflection = last.summary.topDeflectionCm;
    if (converged) {
      for (let i = 0; i < trial.length; i += 1) {
        for (; ; ) {
          const lower = opt.snapToCommercial ? COMMERCIAL_PLATES.filter((p) => p < trial[i]).pop() : round1(trial[i] - opt.increment);
          if (lower === void 0 || lower < floors[i]) break;
          const test = [...trial];
          test[i] = lower;
          const check = solve(withThickness(test));
          solves += 1;
          const stressOk = check.stability.every((row) => row.ratio <= opt.targetUtilisation);
          // Thinner must not break deflection, nor newly call for helical strakes (a ~20-30 % wind-load jump).
          const deflGood = deflOk(check) || (!deflectionMet && check.summary.topDeflectionCm <= startDeflection + 1e-9);
          const strakeGood = strakesAtStart || !strakesNeeded(check);
          const ok = stressOk && deflGood && strakeGood;
          if (!ok) break;
          trial[i] = lower;
          last = check;
        }
      }
      last = solve(withThickness(trial));
      solves += 1;
    }
    const zones = last.zones.map((z, i) => {
      const rows = last.stability.filter((row) => row.zoneIndex === z.index);
      const utilisation = rows.length ? Math.max(...rows.map((row) => row.ratio)) : 0;
      const atFloor = Math.abs(trial[i] - step(floors[i])) < 1e-9;
      let governedBy = atFloor ? "cl.7.3.1 minimum" : null;
      if (!governedBy) {
        const lower = opt.snapToCommercial ? COMMERCIAL_PLATES.filter((p) => p < trial[i]).pop() : round1(trial[i] - opt.increment);
        if (lower === void 0 || lower < floors[i]) governedBy = "cl.7.3.1 minimum";
        else {
          const test = [...trial];
          test[i] = lower;
          const chk = solve(withThickness(test));
          solves += 1;
          if (!chk.stability.every((row) => row.ratio <= opt.targetUtilisation)) governedBy = "Annex C buckling / stress";
          else if (!deflOk(chk) && chk.summary.topDeflectionCm > startDeflection + 1e-9) governedBy = "Top deflection limit";
          else if (!strakesAtStart && strakesNeeded(chk)) governedBy = "Across-wind (strakes would be required)";
          else governedBy = "commercial plate size";
        }
      }
      return {
        zone: z.index,
        current: current[i],
        suggested: trial[i],
        delta: round1(trial[i] - current[i]),
        codeFloor: floors[i],
        utilisation,
        governedBy
      };
    });
    const strakesBefore = base.across.required;
    const strakesAfter = last.across.required;
    return {
      zones,
      passes,
      converged,
      strakeFlip: strakesBefore !== strakesAfter,
      strakesBefore,
      strakesAfter,
      strakeMargin: last.across.slendernessC / last.across.allowableC,
      weightBefore,
      weightAfter: last.summary.totalWeight,
      weightDelta: last.summary.totalWeight - weightBefore,
      solves,
      deflectionCm: last.summary.topDeflectionCm,
      allowableDeflectionCm: last.wind.allowableDeflectionCm,
      deflectionMet,
      deflectionFixed,
      frequencyHz: last.frequency.f1,
      criticalSpeedInDangerBand: last.across.check1,
      note: (!deflectionMet ? "Deflection still exceeds the limit and no single plate step helps -- stiffen the stack another way (larger base diameter or flare) rather than the plate. " : deflectionFixed ? `Thickness was raised beyond the stress requirement to bring the top deflection to ${last.summary.topDeflectionCm.toFixed(2)} cm (limit ${last.wind.allowableDeflectionCm.toFixed(2)} cm). ` : "") + (last.across.check1 ? "The critical wind speed falls in the danger band of IS 6533 cl. 8.4.1 -- strakes are called for. " : "") + (!converged ? "Did not settle. The design is chasing its own weight; check the loads rather than the plate." : strakesBefore !== strakesAfter ? `Converged, but the helical-strake decision changes from ${strakesBefore ? "required" : "not required"} to ${strakesAfter ? "required" : "not required"}. That moves the wind load by tens of percent \u2014 read the across-wind check before accepting this.` : last.across.slendernessC / last.across.allowableC > 0.95 ? `Converged, but the across-wind factor C sits at ${Math.round(last.across.slendernessC / last.across.allowableC * 100)} % of its allowable. One step thinner may call for strakes and change the wind load sharply.` : opt.snapToCommercial ? "Converged and snapped to stocked plate sizes." : `Converged on ${opt.increment} mm steps \u2014 check these against what your fabricator stocks.`)
    };
  }
  /** Base forces of a tower-supported or guyed stack do not depend on the chair plates or the anchor bolts: the stack base is a
   *  fixed or pinned support of the frame / guy model. So the design is solved once, its base load sets are kept, and each trial
   *  only re-runs the base design on them. The result is confirmed by one more full solve with the base parts weight updated. */
  function frozenBase(input) {
    const r = solve(input), sets = r.base.perCombination;
    const ratioOf = (b) => Math.max(b.boltTensileStress / b.allowableBoltTensile, b.concreteStressOuter / b.allowableConcrete, b.boltShearStress / b.allowableBoltShear, b.basePlateStress / b.allowableBending, b.topPlateStress / b.allowableBending, b.gussetStress / b.gussetAllowable);
    const evalB = (inp) => { let best = null, br = -1; for (const st of sets) { const b = baseDesign(inp, r.zones, st.W, st.V, st.M, st.Wdead ?? st.W); const q = ratioOf(b); if (q > br) { br = q; best = b; } } return best; };
    return { r, evalB };
  }
  function optimiseBaseChairTied(input, options = {}, frozen) {
    const margin = options.margin ?? 0.9, minPlate = options.minPlate ?? 8;
    const fz = frozen || frozenBase(input), start = fz.r;
    const withOv = (ov) => ({ ...input, base: { ...input.base, overrides: { ...(input.base.overrides ?? {}), ...ov } } });
    const PARTS = [
      { key: "basePlateThickness", name: "Base plate", ratio: (b) => b.basePlateStress / b.allowableBending },
      { key: "topPlateThickness", name: "Top plate", ratio: (b) => b.topPlateStress / b.allowableBending },
      { key: "gussetThickness", name: "Gusset", ratio: (b) => b.gussetStress / b.gussetAllowable }
    ];
    const b0 = fz.evalB(input), cur = {}, first = {}, ratioBefore = {};
    PARTS.forEach((p) => { cur[p.key] = b0.geometry[p.key]; first[p.key] = cur[p.key]; ratioBefore[p.key] = p.ratio(b0); });
    const sizes = COMMERCIAL_PLATES.filter((t) => t >= minPlate);
    let trials = 0, settled = false;
    for (let round = 0; round < 8 && !settled; round += 1) {
      settled = true;
      for (const p of PARTS) {
        let chosen = null;
        for (const t of sizes) { const b = fz.evalB(withOv({ ...cur, [p.key]: t })); trials += 1; if (p.ratio(b) <= margin) { chosen = t; break; } }
        if (chosen === null) chosen = sizes[sizes.length - 1];
        if (chosen !== cur[p.key]) { cur[p.key] = chosen; settled = false; }
      }
    }
    // confirm with a full solve, base parts weight updated to the new plates
    let solves = frozen ? 0 : 1, b = fz.evalB(withOv({ ...cur })), confirmed = null;
    if (!options.noConfirm) { const y = withOv({ ...cur }); y.assumptions = { ...y.assumptions, assumedBasePartsKg: b.computedWeight }; confirmed = solve(y); solves += 1; b = confirmed.base; }
    const parts = PARTS.map((p) => { const r2 = p.ratio(b); return { part: p.name, key: p.key, current: first[p.key], suggested: cur[p.key], delta: cur[p.key] - first[p.key], ratioBefore: ratioBefore[p.key], ratioAfter: r2,
      governedBy: r2 > 1 ? "Still over allowable at the thickest stocked plate" : cur[p.key] === minPlate ? "minimum practical plate" : "stress margin " + Math.round(margin * 100) + " %" }; });
    const nonPlate = [["Anchor bolt tension", b.checks.bolt], ["Concrete bearing", b.checks.concrete], ["Bolt shear", b.checks.shear], ["Bolt tension + shear interaction", b.checks.interaction]].filter((x) => x[1] !== "PASS");
    const kind = start.guyed ? "guys" : "tower";
    return { parts, margin, solves, trials, settled, tied: true, basePartsKgBefore: start.base.computedWeight, basePartsKgAfter: b.computedWeight, nonPlateIssues: nonPlate.map((x) => x[0] + " " + x[1]),
      note: `Stack with its ${kind}: the base forces come from one full solve and do not change with the chair plates, so each trial re-runs the base design only (${trials} trials)` + (confirmed ? "; the result is confirmed by a second full solve with the base parts weight updated. " : ". ") +
        (nonPlate.length ? "Not fixable by plate thickness: " + nonPlate.map((x) => x[0] + " (" + x[1] + ")").join(", ") + ". Change the bolt size, bolt count or PCD instead. " : "") + (settled ? "Plates snapped to stocked sizes at " + Math.round(margin * 100) + " % of allowable." : "The sizing did not fully settle; the parts interact through the chair height, so review the result.") + pinnedBaseNote(start) };
  }
  function pinnedBaseNote(r) {
    return Math.max(0, ...r.base.perCombination.map((c) => c.M)) > 1e-6 ? "" : " The stack base is modelled as pinned, so the base carries no moment and these are the smallest practical sizes. A base detailed with a stiff chair and many bolts will attract moment: run the base as fixed (or the fixed / pinned envelope for a tower) before thinning it.";
  }
  function optimiseAnchorBoltsTied(input, options = {}) {
    const margin = options.margin ?? 0.9, minSize = options.minSize ?? 24;
    const sizes = (options.sizes ?? ANCHOR_BOLT_SIZES).filter((d) => d >= minSize);
    const fz = frozenBase(input); let solves = 1; const rows = [];
    for (const dia of sizes) {
      let out;
      try {
        const x = { ...input, base: { ...input.base, foundationBoltDia: dia } };
        const o = optimiseBaseChairTied(x, { margin, minPlate: options.minPlate, noConfirm: true }, fz);
        const y = { ...x, base: { ...x.base, overrides: { ...(x.base.overrides ?? {}) } } };
        o.parts.forEach((pt) => { y.base.overrides[pt.key] = pt.suggested; });
        const b = fz.evalB(y);
        y.assumptions = { ...y.assumptions, assumedBasePartsKg: b.computedWeight };
        const ratios = { bolt: b.boltTensileStress / b.allowableBoltTensile, shear: b.boltShearStress / b.allowableBoltShear, interaction: b.boltInteraction / b.interactionLimit, concrete: b.concreteStressOuter / b.allowableConcrete };
        const worst = Math.max(...Object.values(ratios)), checksOk = Object.values(b.checks).every((st) => st !== "CHECK");
        out = { boltDia: dia, boltCount: b.geometry.boltCount, pcd: b.geometry.pcd, basePlateOd: b.geometry.basePlateOd, plates: o.parts.map((pt) => pt.suggested), embedment: b.embedmentProvided, weightKg: b.computedWeight, ratios, worst, ok: checksOk && worst <= margin, input: JSON.parse(JSON.stringify(y)) };
      } catch (e) { out = { boltDia: dia, error: String(e && e.message || e), ok: false }; }
      rows.push(out);
    }
    // lightest passing size, confirmed by a full solve; if the confirmation fails, the next lightest is tried
    let best = null; const passing = rows.filter((r) => r.ok).sort((a, b) => a.weightKg - b.weightKg);
    for (const cand of passing) {
      const r = solve(cand.input); solves += 1; const b = r.base;
      const ratios = { bolt: b.boltTensileStress / b.allowableBoltTensile, shear: b.boltShearStress / b.allowableBoltShear, interaction: b.boltInteraction / b.interactionLimit, concrete: b.concreteStressOuter / b.allowableConcrete };
      const worst = Math.max(...Object.values(ratios));
      Object.assign(cand, { ratios, worst, weightKg: b.computedWeight, embedment: b.embedmentProvided, confirmed: true, ok: Object.values(b.checks).every((st) => st !== "CHECK") && worst <= margin });
      if (cand.ok) { best = cand; break; }
    }
    const kind = fz.r.guyed ? "guys" : "tower";
    return { method: isLimitState(input) ? "LS" : "WS", margin, minSize, rows, best, tied: true, solves,
      note: `Stack with its ${kind}: the base forces come from one full solve and do not change with the bolts, so each size re-runs the base design only; the chosen size is confirmed by a full solve. ` + (best ? "Lightest stocked anchor bolt size whose bolt tension, shear, interaction and concrete bearing are all within " + Math.round(margin * 100) + " % of the " + (isLimitState(input) ? "design strength" : "allowable") + ", with base plate, top plate and gussets re-sized for it. Smallest size tried: M" + minSize + " (a practical floor, an assumption, not a code clause)." : "No stocked bolt size passed at this margin; check the bolt count, PCD or concrete grade.") + pinnedBaseNote(fz.r) };
  }
  /** Guy system for a guyed stack. Layouts tried: the present one, and one, two and three sets with the top set 3 m below the
   *  outlet (IS 6533-2 cl 10.11.1) and the others equally spaced below it, anchors at the same slope as the present top set.
   *  Erection tension at the present percentage and at 30 % (the cl 11.6 ceiling). For each, the smallest stocked rope diameter is
   *  found (bisection: rope ratio and deflection both fall as the rope grows) that passes the rope checks and the deflection limit
   *  without making any other passing check fail. Every trial is a full solve. The lightest total rope is suggested, not applied. */
  var GUY_ROPE_DIAS = [8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 32, 36, 40];   // EN 1993-1-11 Table C.2 range for strand ropes: 6 to 40 mm
  function optimiseGuys(input, options = {}) {
    if (input?.support?.type !== "guyed") throw new Error("Guy optimiser: the support type is not guyed.");
    const target = options.target ?? 1, dias = options.dias ?? GUY_ROPE_DIAS;
    const base = solve(input); let solves = 1;
    const G = guyedConfig(input), H = input.geometry.totalHeight, half = (v) => Math.round(v * 2) / 2;
    const topNow = G.levels[G.levels.length - 1], slope = topNow.radius / Math.max(topNow.el - G.anchorEl, 1e-6);   // radius per metre of rise
    const topEl = Math.floor((H - 3) * 2) / 2;
    const mk = (els) => els.map((el) => ({ el, radius: half(Math.max((el - G.anchorEl) * slope, (el - G.anchorEl) / Math.tan(60 * Math.PI / 180) + 0.5)), dia: 0 }));
    const layouts = [{ label: "As now", levels: G.levels.map((x) => ({ el: x.el, radius: x.radius, dia: 0 })) }];
    for (let k = 1; k <= (options.maxSets ?? 3); k++) { const els = Array.from({ length: k }, (_, j) => half(topEl * (j + 1) / k)); if (els[0] - G.anchorEl > 1) layouts.push({ label: `${k} set${k > 1 ? "s" : ""}, top at ${topEl} m`, levels: mk(els) }); }
    const seen = new Set(); const uniq = layouts.filter((l) => { const k = l.levels.map((x) => x.el + "/" + x.radius).join(","); if (seen.has(k)) return false; seen.add(k); return true; });
    const pcts = [...new Set([Math.min(30, Math.max(15, G.pretensionPct)), 30])];
    const refSt = base.summary.status;
    const withG = (levels, pct, dia) => ({ ...input, support: { ...input.support, guyed: { ...(input.support.guyed || {}), levels: levels.map((x) => ({ ...x })), ropeDia: dia, pretensionPct: pct, pretensionKg: 0, breakingLoadKn: 0 } } });
    const LABEL = { deflection: "Deflection limit", guys: "Guy rope checks", stability: "Shell stability", flange: "Flange joints", base: "Base design", clause911: "Shell stress (cl 9.1.1)", ovalling: "Ovalling", footing: "Footing", globalStability: "Overturning and sliding" };
    const judge = (res) => {
      const st = res.summary.status, gy = res.guyed, ratio = Math.max(...gy.sets.map((s2) => s2.ratio));
      let why = null;
      if (gy.notConverged) why = "analysis did not converge";
      else if (ratio > target || st.guys === "CHECK") why = ratio > target ? "Rope tension" : "Guy rope checks: " + gy.sets.flatMap((s2) => s2.checks.filter((c3) => !c3.ok).map((c3) => c3.what.toLowerCase())).join(", ");
      else if (st.deflection === "CHECK") why = "Deflection limit";
      else for (const k of Object.keys(st)) { if (k === "overall" || k === "guys" || k === "deflection") continue; if (st[k] === "CHECK" && refSt[k] !== "CHECK") { why = LABEL[k] || k; break; } }
      return { why, ratio, deflCm: res.summary.topDeflectionCm, ropeKg: gy.sets.reduce((a, s2) => a + s2.n * s2.L * s2.rope.w, 0), f1: res.frequency.f1, T0: gy.sets.map((s2) => s2.T0), Tdes: gy.sets.map((s2) => s2.Tdes), anchors: gy.sets.length * gy.config.guysPerSet, shellMax: Math.max(...res.stability.map((r3) => r3.ratio)) };
    };
    // Rope size and deflection do not fall steadily with the diameter: a heavier rope sags more at the same tension and can be
    // softer. So the diameters are scanned upwards. Each is first screened on the stack + guys model alone with the wind and dead
    // loads of the present design; the first one to pass the screen is confirmed by a full solve, and the scan goes on if that fails.
    const sw = { S: base.wind.staticComponents.map((c3) => c3.total), G: base.wind.gefComponents.map((c3) => c3.total), ka: base.wind.ka }, allowCm = base.wind.allowableDeflectionCm;
    let screens = 0;
    const screen = (levels, pct, dia) => { screens++; let gy; try { gy = guyedAnalysis(withG(levels, pct, dia), base.segments, base.loads, sw, E_ACTIVE, null); } catch (e) { return { why: String(e && e.message || e).split(" (")[0], ratio: NaN, deflCm: NaN, ropeKg: NaN }; }
      const ratio = Math.max(...gy.sets.map((s2) => s2.ratio)), bad = gy.sets.flatMap((s2) => s2.checks.filter((c3) => !c3.ok && c3.what !== "Rope tension").map((c3) => c3.what.toLowerCase()));
      return { ratio, deflCm: gy.topDeflectionCm, ropeKg: gy.sets.reduce((a2, s2) => a2 + s2.n * s2.L * s2.rope.w, 0), why: gy.notConverged ? "analysis did not converge" : ratio > target ? "Rope tension" : bad.length ? "Guy rope checks: " + [...new Set(bad)].join(", ") : gy.topDeflectionCm > allowCm ? "Deflection limit" : null }; };
    const rows = [];
    for (const lay of uniq) for (const pct of pcts) {
      let found = null, closest = null, below = "smallest rope in the list";
      for (const dia of dias) {
        const sc = screen(lay.levels, pct, dia);
        if (sc.why) { below = sc.why; if (!closest || (sc.deflCm || 1e9) < (closest.deflCm || 1e9)) closest = { dia, ...sc }; continue; }
        let res; try { res = solve(withG(lay.levels, pct, dia)); } catch (e) { solves++; below = String(e && e.message || e).split(" (")[0]; continue; }
        solves++; const jd = judge(res);
        if (!jd.why) { found = { dia, ...jd }; break; }
        below = jd.why; if (!closest || jd.deflCm < (closest.deflCm || 1e9)) closest = { dia, ...jd };
      }
      if (found) rows.push({ layout: lay.label, levels: lay.levels, pct, ...found, ok: true, belowWhy: below, input: withG(lay.levels, pct, found.dia) });
      else rows.push({ layout: lay.label, levels: lay.levels, pct, ...(closest || { dia: dias[dias.length - 1], why: below }), ok: false, input: null, anchors: lay.levels.length * G.guysPerSet });
    }
    const passing = rows.filter((r) => r.ok);
    // lightest rope; within 5 % of it, fewer anchors win
    let best = null; if (passing.length) { const minKg = Math.min(...passing.map((r) => r.ropeKg)); best = passing.filter((r) => r.ropeKg <= minKg * 1.05).sort((a, b) => a.anchors - b.anchors || a.ropeKg - b.ropeKg)[0]; }
    const now = judge(base);
    return { rows, best, solves, target, now: { ...now, dia: G.ropeDia, pct: G.pretensionPct, sets: G.levels.length, ok: !now.why }, guysPerSet: G.guysPerSet, stackBase: G.stackBase,
      note: `Each row is the smallest stocked rope (${dias[0]} to ${dias[dias.length - 1]} mm) that passes the rope checks (IS 6533-2 cl 7.13, 10.11.1, 11.6) and the deflection limit for that layout, without making any other passing check fail. A heavier rope is not always stiffer (it sags more), so every diameter is tried in turn: ${screens} screening runs of the stack + guys model, ${solves} full analyses. Anchors keep the slope of the present top set. ` +
        (best ? `Lightest: ${best.layout}, ${best.dia} mm rope, erection tension ${best.pct} %: ${Math.round(best.ropeKg)} kg of rope on ${best.anchors} anchors.` : `No layout passes with any rope from ${dias[0]} to ${dias[dias.length - 1]} mm: ${[...new Set(rows.map((r) => r.why))].join("; ")}. ` + (G.stackBase === "pinned" ? "A fixed base, or anchors further out, reduces the deflection." : "Move the anchors further out or add a set.")) +
        (G.pretensionKg > 0 ? " Your set erection tension was replaced by the percentage rule for these trials." : "") + (G.breakingLoadKn > 0 ? " The certified breaking force entered applies to one diameter only, so the trials use the calculated value." : "") + " Suggested, not applied." };
  }
  /* Base chair sizing. For the base plate, top plate and gussets, find the thinnest stocked plate whose induced stress is within the margin of its
     allowable (default 90 %), using the forces already worked out for the foundation combinations. Bolts, concrete bearing and embedment are NOT
     cured by plate thickness; they are reported separately. It suggests; it never applies on its own. */
  function optimiseBaseChair(input, options = {}) {
    if (input?.support?.type === "structural" || input?.support?.type === "guyed") return optimiseBaseChairTied(input, options);
    const margin = options.margin ?? 0.9;
    const minPlate = options.minPlate ?? 8;
    const clone = (x) => JSON.parse(JSON.stringify(x));
    const withOv = (ov) => {
      const x = clone(input);
      x.base.overrides = { ...(input.base.overrides ?? {}), ...ov };
      return x;
    };
    const run = (ov) => {
      const x = withOv(ov);
      const res = resolveBasePartsWeight(x);
      if (res.converged) x.assumptions.assumedBasePartsKg = res.resolved;
      return solve(x);
    };
    const PARTS = [
      { key: "basePlateThickness", name: "Base plate", ratio: (b) => b.basePlateStress / b.allowableBending },
      { key: "topPlateThickness", name: "Top plate", ratio: (b) => b.topPlateStress / b.allowableBending },
      { key: "gussetThickness", name: "Gusset", ratio: (b) => b.gussetStress / b.gussetAllowable }
    ];
    const start = run({});
    const cur = {};
    PARTS.forEach((p) => { cur[p.key] = start.base.geometry[p.key]; });
    const first = {};
    PARTS.forEach((p) => { first[p.key] = cur[p.key]; });
    const ratioBefore = {};
    PARTS.forEach((p) => { ratioBefore[p.key] = p.ratio(start.base); });
    const sizes = COMMERCIAL_PLATES.filter((t) => t >= minPlate);
    let solves = 1;
    let settled = false;
    for (let round = 0; round < 8 && !settled; round += 1) {
      settled = true;
      for (const p of PARTS) {
        let chosen = null;
        for (const t of sizes) {
          const res = run({ ...cur, [p.key]: t });
          solves += 1;
          if (p.ratio(res.base) <= margin) { chosen = t; break; }
        }
        if (chosen === null) chosen = sizes[sizes.length - 1];
        if (chosen !== cur[p.key]) { cur[p.key] = chosen; settled = false; }
      }
    }
    const end = run({ ...cur });
    solves += 1;
    const b = end.base;
    const parts = PARTS.map((p) => {
      const r2 = p.ratio(b);
      return {
        part: p.name,
        key: p.key,
        current: first[p.key],
        suggested: cur[p.key],
        delta: cur[p.key] - first[p.key],
        ratioBefore: ratioBefore[p.key],
        ratioAfter: r2,
        governedBy: r2 > 1 ? "Still over allowable at the thickest stocked plate" : cur[p.key] === minPlate ? "minimum practical plate" : "stress margin " + Math.round(margin * 100) + " %"
      };
    });
    const nonPlate = [
      ["Anchor bolt tension", b.checks.bolt],
      ["Concrete bearing", b.checks.concrete],
      ["Bolt shear", b.checks.shear],
      ["Bolt tension + shear interaction", b.checks.interaction]
    ].filter((x) => x[1] !== "PASS");
    return {
      parts,
      margin,
      solves,
      settled,
      basePartsKgBefore: start.base.computedWeight,
      basePartsKgAfter: b.computedWeight,
      nonPlateIssues: nonPlate.map((x) => x[0] + " " + x[1]),
      note: (nonPlate.length ? "Not fixable by plate thickness: " + nonPlate.map((x) => x[0] + " (" + x[1] + ")").join(", ") + ". Change the bolt size, bolt count or PCD instead. " : "") + (settled ? "Plates snapped to stocked sizes at " + Math.round(margin * 100) + " % of allowable. The weight of the base parts was re-resolved with the new plates." : "The sizing did not fully settle; the parts interact through the chair height, so review the result.")
    };
  }
  /** Anchor bolt size sweep. Tries each stocked metric bolt size (bolt count and PCD follow the tool's own rules unless pinned by overrides),
      sizes the base plate / top plate / gussets for it with optimiseBaseChair, and keeps the lightest set of base parts whose bolt tension,
      shear, interaction and concrete bearing all stay within the margin. Works in both design methods, because every check reads
      input.design.method (WS: IS 800:1984 allowables; LS: IS 800:2007 design strengths on factored loads). */
  var ANCHOR_BOLT_SIZES = [20, 24, 27, 30, 33, 36, 39, 42, 45, 48, 52, 56, 64];
  function optimiseAnchorBolts(input, options = {}) {
    if (input?.support?.type === "structural" || input?.support?.type === "guyed") return optimiseAnchorBoltsTied(input, options);
    const margin = options.margin ?? 0.9;
    const minSize = options.minSize ?? 24;   // practical floor, an assumption (not a code clause): very small anchor bolts at a large count are impractical on a chimney base
    const sizes = (options.sizes ?? ANCHOR_BOLT_SIZES).filter((d) => d >= minSize);
    const rows = [];
    for (const dia of sizes) {
      const x = JSON.parse(JSON.stringify(input));
      x.base.foundationBoltDia = dia;
      let out;
      try {
        const o = optimiseBaseChair(x, { margin, minPlate: options.minPlate });
        const y = JSON.parse(JSON.stringify(x));
        y.base.overrides = { ...(y.base.overrides ?? {}) };
        o.parts.forEach((pt) => { y.base.overrides[pt.key] = pt.suggested; });
        const res = resolveBasePartsWeight(y);
        if (res.converged) y.assumptions.assumedBasePartsKg = res.resolved;
        const r = solve(y);
        const b = r.base;
        const ratios = {
          bolt: b.boltTensileStress / b.allowableBoltTensile,
          shear: b.boltShearStress / b.allowableBoltShear,
          interaction: b.boltInteraction / b.interactionLimit,
          concrete: b.concreteStressOuter / b.allowableConcrete
        };
        const worst = Math.max(...Object.values(ratios));
        const checksOk = Object.values(b.checks).every((st) => st !== "CHECK");
        out = {
          boltDia: dia, boltCount: b.geometry.boltCount, pcd: b.geometry.pcd, basePlateOd: b.geometry.basePlateOd,
          plates: o.parts.map((pt) => pt.suggested), embedment: b.embedmentProvided, weightKg: b.computedWeight,
          ratios, worst, ok: checksOk && worst <= margin, input: y
        };
      } catch (e) {
        out = { boltDia: dia, error: String(e && e.message || e), ok: false };
      }
      rows.push(out);
    }
    const passing = rows.filter((r) => r.ok);
    const best = passing.length ? passing.reduce((m, r) => (r.weightKg < m.weightKg ? r : m)) : null;
    return { method: isLimitState(input) ? "LS" : "WS", margin, minSize, rows, best, note: best ? "Lightest stocked anchor bolt size whose bolt tension, shear, interaction and concrete bearing are all within " + Math.round(margin * 100) + " % of the " + (isLimitState(input) ? "design strength" : "allowable") + ", with base plate, top plate and gussets re-sized for it. Smallest size tried: M" + minSize + " (a practical floor, an assumption, not a code clause)." : "No stocked bolt size passed at this margin; check the PCD, bolt grade or loads." };
  }
  /** Structurally supported: lightest section for each tower member group so that every member is at or below the target ratio
   *  and within its slenderness limit. By default each group keeps its present shape (IS 1239 tube, SHS, single angle, double
   *  angle); options.family = "pipe" sizes everything as IS 1239 tubes. Groups: each leg zone, each bracing zone by height, the
   *  entry diagonal, horizontals, top perimeter, deck and top grid, tie frame, tie struts. Sections are predicted on the member
   *  forces of the last analysis with the same check the solve uses; the frame is solved again with the new sections (forces move
   *  as stiffness and self weight change) and this repeats until nothing changes. A group that still fails after the solve is
   *  stepped up one size, so the loop cannot stall. */
  function towerFamily(key) { const k = String(key || ""); return /^SHS/.test(k) ? "SHS" : /^2ISA/.test(k) ? "2ISA" : /^ISA/.test(k) ? "ISA" : /^ISMC/.test(k) ? "ISMC" : /^\d+[LMH]$/.test(k) ? "pipe" : "other"; }
  var TOWER_FAMILY_NAME = { pipe: "IS 1239 tube", SHS: "square hollow section (IS 4923)", ISA: "single angle", "2ISA": "double angle", ISMC: "channel", other: "section" };
  function optimiseTower(input, options = {}) {
    if (input?.support?.type !== "structural") throw new Error("Tower optimiser: the support type is not structurally supported.");
    const target = options.target ?? 0.9, maxIter = options.maxIter ?? 8, mode = options.family ?? "same";
    const minOD = options.minOD ?? 48.3;   // practical floor (assumption): 40 NB tube / 45 mm angle leg / 40 mm SHS, so every member can take a bolted gusset
    const minLeg = options.minAngleLeg ?? 45;
    const all = towerSectionList().map((x) => towerSection(x.key));
    const famList = {};
    const T00 = towerConfig(input), expo = T00.exposed !== false;
    const tmmOf = (sec) => sec.type === "channel" ? sec.tf : sec.t;   // mm
    for (const sec of all) { const fm = towerFamily(sec.key); if (fm === "pipe" && sec.D < minOD - 1e-6) continue; if ((fm === "ISA" || fm === "2ISA") && sec.D < minLeg - 1e-6) continue;
      // IS 6533-2 cl 7.3.3 minimum thickness: sections thinner than the rule are not offered
      const hollow = sec.type === "pipe" || sec.type === "shs"; if (tmmOf(sec) > 0 && tmmOf(sec) < (hollow ? (expo ? 4 : 3) : (expo ? 8 : 6)) - 1e-9) continue;
      (famList[fm] = famList[fm] || []).push(sec); }
    for (const fm of Object.keys(famList)) famList[fm].sort((a, b) => a.massPerM - b.massPerM);
    const listFor = (cur) => { const fm = mode === "pipe" ? "pipe" : towerFamily(cur); return famList[fm] && famList[fm].length ? famList[fm] : [towerSection(cur)]; };
    let inp = JSON.parse(JSON.stringify(input));
    inp.support.tower = { ...JSON.parse(JSON.stringify(defaultTower)), ...(inp.support.tower || {}) };
    const t0 = Date.now(), history = [];
    let r0 = solve(inp), first = r0, converged = false;
    const midY = (tw, row) => { const m = tw.model.members.find((q) => q.id === row.id); const a = tw.model.nodes.find((n2) => n2.id === m.i), b = tw.model.nodes.find((n2) => n2.id === m.j); return (a.y + b.y) / 2; };
    const keyOf = (tw, T, row) => {
      if (row.group === "leg") { const y = midY(tw, row), zi = T.legSections.findIndex((z) => y <= z.toEl + 1e-9); return "leg#" + (zi < 0 ? T.legSections.length - 1 : zi); }
      if (row.group === "bracing") { if (row.entry && T.entryBracingSection) return "entryBracingSection"; const bz = T.bracingSections || []; if (!bz.length) return "bracingSection"; const y = midY(tw, row), zi = bz.findIndex((z) => y <= z.toEl + 1e-9); return zi < 0 ? "bracingSection" : "brz#" + zi; }
      return { horizontal: "horizontalSection", topPerimeter: "topPerimeterSection", topGrid: "topGridSection", deckGrid: "topGridSection", tieFrame: "tieFrameSection", strut: "strutSection" }[row.group] || null;
    };
    const getSec = (T, k) => k.startsWith("leg#") ? T.legSections[+k.slice(4)].section : k.startsWith("brz#") ? T.bracingSections[+k.slice(4)].section : T[k];
    const setSec = (T, k, v) => { if (k.startsWith("leg#")) T.legSections[+k.slice(4)].section = v; else if (k.startsWith("brz#")) T.bracingSections[+k.slice(4)].section = v; else T[k] = v; };
    const labelOf = (T, k) => k.startsWith("leg#") ? `Legs to EL ${T.legSections[+k.slice(4)].toEl}` : k.startsWith("brz#") ? `Bracing to EL ${T.bracingSections[+k.slice(4)].toEl}` : ({ bracingSection: "Bracing", entryBracingSection: "Entry diagonal", horizontalSection: "Horizontals", topPerimeterSection: "Top perimeter", topGridSection: "Deck and top grid", tieFrameSection: "Tie frame", strutSection: "Tie struts" }[k] || k);
    let groupKeys = [];
    for (let it = 0; it < maxIter; it++) {
      const tw = r0.tower, T = { ...tw.config }, LS = tw.method === "LS", E = T.E;
      const groups = new Map();
      for (const row of tw.memberRows) { const k = keyOf(tw, T, row); if (!k) continue; (groups.get(k) || groups.set(k, []).get(k)).push(row); }
      groupKeys = [...groups.keys()];
      const passes = (sec, rows) => {
        const fyM = twFyFor(sec, T);
        for (const row of rows) {
          const KL = row.KL * 100; if (KL / sec.r > row.slLimit) return false;
          const bk = twBuckleFor(sec, KL, fyM, E, T, 1.1);
          const d = row.design, sets = [{ P: d.P, M: d.M, V: d.V }, { P: LS ? row.nEnv.lsC : row.nEnv.wsC, M: 0, V: 0 }, { P: LS ? row.nEnv.lsT : row.nEnv.wsT, M: 0, V: 0 }];
          for (const f3 of sets) { const c = LS ? memberCheckLS(sec, f3, { fy: fyM, E, KL, cls: T.bucklingClass, b: bk }) : memberCheckWS(sec, f3, { fy: fyM, E, KL, cls: T.bucklingClass, b: bk }); if (c.ratio > target) return false; }
        }
        return true;
      };
      const next = JSON.parse(JSON.stringify(inp.support.tower)); let changed = false;
      for (const [k, rows] of groups) {
        const cur = getSec(next, k), list = listFor(cur);
        let idx = list.findIndex((sec) => passes(sec, rows)); if (idx < 0) idx = list.length - 1;
        // the solve is the judge: a group still over the target, or over its slenderness limit, moves at least one size up
        const failing = rows.some((row) => row.design.ratio > target + 1e-9 || !row.slOk), ci = list.findIndex((sec) => sec.key === cur);
        if (failing && ci >= 0 && idx <= ci) idx = Math.min(ci + 1, list.length - 1);
        const sk = list[idx].key;
        if (sk !== cur) { setSec(next, k, sk); changed = true; }
      }
      history.push({ iteration: it + 1, steelKg: tw.steelKg, worst: (LS ? tw.worstLS?.ls : tw.worstWS?.ws)?.ratio, changed });
      if (!changed) { converged = true; break; }
      inp = { ...inp, support: { ...inp.support, tower: next } };
      r0 = solve(inp);
    }
    const tw = r0.tower, LS = tw.method === "LS", Tn = inp.support.tower, T0 = { ...JSON.parse(JSON.stringify(defaultTower)), ...(input.support.tower || {}) };
    const worstOf = (t) => (LS ? t.worstLS?.ls : t.worstWS?.ws)?.ratio;
    const keys = ["bracingSection", "entryBracingSection", "horizontalSection", "topPerimeterSection", "topGridSection", "tieFrameSection", "strutSection"];
    const changes = groupKeys.map((k) => { const now = getSec(T0, k), sug = getSec(Tn, k), list = listFor(now); return { key: k, group: labelOf(Tn, k), family: TOWER_FAMILY_NAME[mode === "pipe" ? "pipe" : towerFamily(now)], current: now, suggested: sug, atLargest: sug === list[list.length - 1].key && list.length > 1, fixed: list.length <= 1 }; });
    const maxed = changes.filter((c) => c.atLargest).map((c) => `${c.group} (${c.suggested})`);
    const okAll = (worstOf(tw) ?? 9) <= target + 1e-6 && tw.slenderFails.length === 0;
    const st0 = first.summary.status, st1 = r0.summary.status;
    const newlyFailing = ["joints", "details", "legPlates", "collars", "guides", "raft", "fatigue", "stability", "deflection", "base", "flange"].filter((k) => st1[k] === "CHECK" && st0[k] !== "CHECK");
    return {
      proposal: { legSections: Tn.legSections, ...(Tn.bracingSections && Tn.bracingSections.length ? { bracingSections: Tn.bracingSections } : {}), ...Object.fromEntries(keys.map((k) => [k, Tn[k]])) },
      changes, family: mode,
      before: { steelKg: first.tower.steelKg, worst: worstOf(first.tower), status: first.summary.status.overall },
      after: { steelKg: tw.steelKg, worst: worstOf(tw), slenderFails: tw.slenderFails.length, status: r0.summary.status.overall, joints: r0.towerDesign?.joints.status, raft: r0.towerDesign?.raft.status, details: r0.towerDesign?.details.status, newlyFailing },
      history, converged, ms: Date.now() - t0, target, ok: okAll, maxedOut: maxed,
      note: (okAll ? (converged ? "Converged" : `Stopped after ${maxIter} rounds`) + `: every tower member at or below ${target} of its IS 800 capacity and within its slenderness limit.`
        : `Not every member passes: worst ratio ${(worstOf(tw) ?? 0).toFixed(2)}, ${tw.slenderFails.length} member(s) over the slenderness limit.` + (maxed.length ? ` Already at the largest ${mode === "pipe" ? "tube" : "section of its shape"}: ${maxed.join(", ")}.` : "") + " Widen the tower base, add levels to shorten the members, or change the shape of the failing group.") +
        (mode === "pipe" ? " Every group sized as an IS 1239 tube." : " Each group keeps its present shape.") + (changes.some((c) => c.fixed) ? ` Not resized (only one size of that shape in the list): ${changes.filter((c) => c.fixed).map((c) => c.group + " " + c.current).join(", ")}.` : "") +
        (newlyFailing.length ? ` With the new sections these checks now fail and need attention before applying: ${newlyFailing.join(", ")}.` : "") + " Joints, connection detailing, base plates and the raft are re-checked with the new sections and forces but not resized: read their status before applying."
    };
  }
  function compareStrakeOptions(input, options = {}) {
    if (input?.support?.type === "structural" || input?.support?.type === "guyed") throw new Error(STRUCT_OPT_MSG);
    const build = (override) => {
      const trial = { ...input, strakesOverride: override };
      const opt = optimiseThicknesses(trial, options);
      const applied = {
        ...trial,
        geometry: { ...trial.geometry, zoneOverrides: opt.zones.map((z) => ({ thickness: z.suggested })) }
      };
      const r = solve(applied);
      const shellWeight = r.loads.reduce((s, l) => s + l.shellUncorroded, 0);
      const strakeWeight = r.loads.reduce((s, l) => s + l.strakes, 0);
      const suppressed = override === "No" && r.across.computed === "Yes";
      return {
        label: override === "Yes" ? "With strakes" : "Without strakes",
        admissible: !suppressed && r.summary.status.stability !== "CHECK",
        reason: suppressed ? `The across-wind check calls for strakes (C = ${r.across.slendernessC.toFixed(3)} against ${r.across.allowableC}). Removing them from the model does not remove the vortex-shedding response.` : r.summary.status.stability === "CHECK" ? "No thickness set satisfies the stability check in this configuration." : void 0,
        thicknesses: opt.zones.map((z) => z.suggested),
        shellWeight,
        strakeWeight,
        steelWeight: shellWeight + strakeWeight,
        totalWeight: r.summary.totalWeight,
        baseMoment: r.summary.designMoment,
        slendernessC: r.across.slendernessC
      };
    };
    const opts = [build("No"), build("Yes")];
    const admissible = opts.filter((o) => o.admissible);
    const recommended = admissible.length ? admissible.reduce((a, b) => b.steelWeight < a.steelWeight ? b : a) : null;
    return {
      options: opts,
      recommended,
      note: !recommended ? "Neither configuration is admissible \u2014 the design needs more than a thickness change." : admissible.length === 1 ? `Only the "${recommended.label.toLowerCase()}" configuration is admissible.` : `"${recommended.label}" is lighter by ${Math.abs(opts[0].steelWeight - opts[1].steelWeight).toFixed(0)} kg of steel. The across-wind decision is a cliff, so the cheaper side is not always the one the automatic check lands on.`
    };
  }
  function optimiseFlanges(input, options = {}) {
    const opt = { ...defaultOptimiseOptions, ...options };
    const base = solve(input);
    const current = base.flanges.map((f2) => f2.thickness);
    const MIN = 6;
    const round1 = (v) => Math.round(v * 10) / 10;
    const step = (v) => opt.snapToCommercial ? snapToPlate(Math.max(v, MIN)) : round1(ceilTo(Math.max(v, MIN), opt.increment));
    const withFlanges = (t) => ({
      ...input,
      flanges: {
        ...input.flanges,
        overrides: t.map((v, i) => ({ ...input.flanges.overrides?.[i] ?? {}, thickness: v }))
      }
    });
    let trial = base.flanges.map(() => step(MIN));
    let solves = 1;
    let passes = 0;
    let converged = false;
    let last = base;
    while (passes < opt.maxPasses) {
      passes += 1;
      last = solve(withFlanges(trial));
      solves += 1;
      let changed = false;
      last.flanges.forEach((f2, i) => {
        if (f2.ratio > opt.targetUtilisation) {
          const scale = Math.min(Math.sqrt(f2.ratio / opt.targetUtilisation), 2);
          const next = step(Math.max(trial[i] * scale, trial[i] + opt.increment));
          if (next > trial[i]) {
            trial[i] = next;
            changed = true;
          }
        }
      });
      if (!changed) {
        converged = true;
        break;
      }
    }
    /* Flange thickness does not change the shell stiffness, so there is no serviceability pass here. (Before 2.2.2 a
       deflection block copied from optimiseThicknesses called a helper that only exists in the thickness optimiser, so this one always threw.) */
    if (converged) {
      for (let i = 0; i < trial.length; i += 1) {
        for (; ; ) {
          const lower = opt.snapToCommercial ? COMMERCIAL_PLATES.filter((p) => p < trial[i] && p >= MIN).pop() : round1(trial[i] - opt.increment);
          if (lower === void 0 || lower < MIN) break;
          const test = [...trial];
          test[i] = lower;
          const check = solve(withFlanges(test));
          solves += 1;
          if (check.flanges[i].ratio > opt.targetUtilisation) break;
          trial[i] = lower;
        }
      }
      last = solve(withFlanges(trial));
      solves += 1;
    }
    const flanges = last.flanges.map((f2, i) => {
      const atMin = trial[i] <= step(MIN) + 1e-9;
      return {
        index: f2.index,
        el: f2.el,
        current: current[i],
        suggested: trial[i],
        delta: round1(trial[i] - current[i]),
        utilisation: f2.ratio,
        boltUtilisation: f2.boltRatio,
        governedBy: atMin ? "cl.7.3.4 minimum" : f2.ratio < 0.75 ? "commercial plate size" : "plate bending",
        boltProblem: f2.boltRatio > 1 ? `Bolts are at ${Math.round(f2.boltRatio * 100)} % of allowable. Thickness will not help \u2014 increase the bolt count or size.` : void 0
      };
    });
    const boltsGovern = flanges.some((f2) => f2.boltProblem);
    return {
      flanges,
      converged,
      solves,
      boltsGovern,
      note: !converged ? "Did not settle \u2014 check the joint moment rather than the plate." : boltsGovern ? "Plate thicknesses converged, but one or more joints are limited by BOLT stress, which thickness cannot fix." : opt.snapToCommercial ? "Converged and snapped to stocked plate sizes. Every joint meets the cl.7.3.4 6 mm minimum." : `Converged on ${opt.increment} mm steps.`
    };
  }
  /* Progress reporting for the background calculation (desktop and web): solve() names each stage as it starts.
     Reporting only; nothing here changes a result. */
  let progressHook = null;
  function progress(stage, frac) { if (progressHook) { try { progressHook(stage, frac); } catch (e) { /* never let reporting stop a calculation */ } } }
  function resolveBasePartsWeight(input, tolerance = 0.5, maxIterations = 25) {
    const before = solve(input);
    const trace = [];
    let assumed = input.assumptions.assumedBasePartsKg;
    let iterations = 0;
    let converged = false;
    let last = before;
    while (iterations < maxIterations) {
      iterations += 1;
      const trial = {
        ...input,
        assumptions: { ...input.assumptions, assumedBasePartsKg: assumed }
      };
      // the first trial is the input itself (same assumed weight), already solved as "before"
      last = iterations === 1 && assumed === input.assumptions.assumedBasePartsKg ? before : solve(trial);
      const computed = last.base.computedWeight;
      trace.push(Number(computed.toFixed(2)));
      if (Math.abs(computed - assumed) <= tolerance) {
        converged = true;
        break;
      }
      assumed = computed;
    }
    return {
      assumed: input.assumptions.assumedBasePartsKg,
      resolved: Number(assumed.toFixed(2)),
      iterations,
      converged,
      trace,
      effect: {
        totalWeightBefore: before.summary.totalWeight,
        totalWeightAfter: last.summary.totalWeight,
        f1Before: before.frequency.f1,
        f1After: last.frequency.f1,
        seismicShearBefore: before.seismic.baseShear,
        seismicShearAfter: last.seismic.baseShear
      }
    };
  }
  return __toCommonJS(engine_exports);
})();

