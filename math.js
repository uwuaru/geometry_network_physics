'use strict';
/* math.js - the physics (the same for every model)
   The parameters (params), the link laws, the cell (area / volume) energy, the energy U and its gradient, the forces, the time step (fixed and automatic),
   the conserved quantities (momentum, spin, energy), and the saved settings. Reads the points, strings and cells built in geometry.js. No drawing here.
*/

/* ============================================================
   PARAMETERS
   ============================================================ */
// ONE strength variable: the tension kT. Everything else that pushes or pulls is a multiple of it.
const FORCE_BASE = {
  tension: 0.05, tensionLo: 0.0, tensionHi: 0.40
};
function mapNorm(norm, lo, base, hi) {
  if (norm >= 0) return base + norm * (hi - base);
  return base + norm * (base - lo);
}
function getForces() {
  return {
    tension: mapNorm(params.tensionN, FORCE_BASE.tensionLo, FORCE_BASE.tension, FORCE_BASE.tensionHi)
  };
}
// Flat models stay on the plane unless 'Allow 3D motion' is on; models that start in 3D are always free in 3D.
const is3D = () => params.allow3D || !GEO.flat || ZANCH.length > 0;   // z anchors need the third direction
// There is no pressure setting. A cell's energy follows the AREA LAW chosen in the menu, and its strength is the tension kT, the only strength there is.
const params = {
  geometryVersion: selectedVersion,
  anchorsOn: ANCHORS_ON,   // two anchors at every corner of a line or lattice (rebuilds the model)
  zAnchorsOn: ZANCHORS_ON, // two anchors on the z axis at y = +1 and y = -1, joined to the centre of a lattice (rebuilds the model)
  dodEdgesOn: DODEDGES_ON, coreLinesOn: CORE_ON,   // rebuild switches (m7.5 extra strings; core lines of m7.1, m7.4, m7.5)
  zAnchorOffset: 1.0,      // how far the z anchors sit from the centre
  run: false,              // physics starts OFF (also after every version switch)
  tensionN: 0,
  substeps: 20,
  freezeShell: false,
  lockOuter: false,
  showEdges: true,
  showLabels: true,
  showSphere: true,
  showAxes: true,
  labelMode: 'names',
  showTrail: true,
  linkLaw: 'hooke',        // 'hooke' | 'constant' | 'soft' | 'double' | 'lj' | 'bounded'
  wallGap: 0.02,           // bounded spring only: inside this distance of a wall (d < wallGap or d > 2 - wallGap) the energy continues as a straight line
  lawScale: 0.5,           // double well and Lennard-Jones only: the law's own length = lawScale x the string's starting length
  wellGap: 0.3,            // double well: second well sits at (1 - wellGap) x the law's own length
  softWidth: 0.05,         // width w of the constant-tension law: it pulls with about kT at every length above a few w
  massByStrings: true,     // true = a point's inertia starts at its number of strings (degree); false = starts at 1
  stringInertia: 1.0,      // mu: every string adds mu * (its starting length) / 2 of inertia to each end point (0 = off)
  anchorOffset: 1.0,       // line only: how far the fixed anchors sit beyond the end points
  allow3D: false,          // false = a flat model is held on the z = 0 plane; true = every point may move in all three directions (3D models always do)
  colorByTension: false,   // colour strings red (stretched) / blue (compressed)
  areaLaw: 'wave',         // 'off' | 'gas' | 'wave' | 'inverse' | 'invsq': the energy of a cell as a function of its area A (unit area = 1) and kT. No other setting.
  autoStep: true,          // with an area law on, or a double-well / Lennard-Jones / bounded-spring law: shrink the time step automatically whenever cells or strings get tight (keeps the walls from exploding)
  lockCamera: false,       // camera follows the cluster
  lockTarget: 'com',       // 'com' = centre of mass, 'centre' = the centre point
  wrapBox: false,          // Pac-Man box: when the cluster leaves the box it re-enters on the opposite side
  wrapHalf: 6,             // half the box edge length
  logDegrees: () => {
    console.table(physNodes.map((n, i) => ({ node: i, degree: degree[i], r_rest: +n.rest.length().toFixed(4) })));
  },
  scramble: () => {
    physNodes.forEach(n => {
      if (n.fixed) return;
      const r = 0.3 + Math.random() * 1.1;
      const theta = Math.random() * Math.PI * 2;
      const phiA = Math.acos(2 * Math.random() - 1);
      n.pos.set(
        n.rest.x + Math.sin(phiA)*Math.cos(theta)*r,
        n.rest.y + Math.sin(phiA)*Math.sin(theta)*r,
        n.rest.z + Math.cos(phiA)*r
      );
      n.v.set(0, 0, 0);
    });
    if (!is3D()) flattenToPlane();
    clearTrail();
    computeForces();
    E_ref = computeEnergy().E;
  },
  reset: () => {
    physNodes.forEach(n => { n.pos.copy(n.rest); n.v.set(0, 0, 0); });
    clearTrail();
    computeForces();
    E_ref = computeEnergy().E;
    camera.position.set(0, 0, GEO.camZ);
    controls.target.set(0, 0, 0);
    controls.update();
    lastFollow = null;
  }
};

/* ============================================================
   INERTIA AND LINK LAWS
   Inertia:   m_i = (degree_i if massByStrings else 1) + mu * (half the starting length of every string at the point).
   ============================================================ */
const nodeMass = new Float64Array(N);
const cmW = new Float64Array(N);     // weight in centre-of-mass sums (0 for fixed anchor points)
let totalMass = N;
const stringHalfRest = new Float64Array(N);   // sum over a point's strings of (starting length)/2
for (const ed of physEdges) { stringHalfRest[ed.a] += 0.5 * ed.len0; stringHalfRest[ed.b] += 0.5 * ed.len0; }
// m2.1 (one continuous string): the whole loop is ONE string of starting length C0 = 2 pi R0, closed on itself, round one cell;
// the only motion is the radius R (stored as the x position of the single node). Counted as one point with a
// string leaving and re-entering it: degree 2, and half the string's starting length at each of its two ends.
const CONT = GEO.continuum || null;
const ringC0 = CONT ? 2 * Math.PI * CONT.R0 : 0;
if (CONT) { degree[0] = 2; stringHalfRest[0] = ringC0; }
/* ---- Anchor offset: move the fixed anchors; their strings' starting length becomes the new distance ---- */
function applyAnchorOffset() {
  if (!anchorNodes.length) return;
  const off = params.anchorOffset;
  for (const n of anchorNodes) {
    if (n.zAnchor) { const z = n.zAnchor * params.zAnchorOffset; n.rest.z = z; n.pos.z = z; n.v.set(0, 0, 0); continue; }
    if (n.anchor.dir3) { const c = physNodes[n.anchor.ci].rest, d = n.anchor.dir3; n.rest.set(c.x + off * d[0], c.y + off * d[1], c.z + off * d[2]); n.pos.copy(n.rest); n.v.set(0, 0, 0); continue; }
    const q = anchorPos(n.anchor, off);
    n.rest.x = q[0]; n.rest.y = q[1]; n.pos.x = q[0]; n.pos.y = q[1]; n.v.set(0, 0, 0);
  }
  for (const ed of physEdges) {
    if (ed.isAnchor) {
      const d = physNodes[ed.a].rest.distanceTo(physNodes[ed.b].rest);
      ed.len0 = d;
    }
  }
  stringHalfRest.fill(0);
  for (const ed of physEdges) { stringHalfRest[ed.a] += 0.5 * ed.len0; stringHalfRest[ed.b] += 0.5 * ed.len0; }
}
function refreshMass() {
  totalMass = 0;
  for (let i = 0; i < N; i++) {
    // inertia = (number of strings, if switched on, else 1) + mu * (half the starting length of every attached string)
    nodeMass[i] = (params.massByStrings ? Math.max(1, degree[i]) : 1) + params.stringInertia * stringHalfRest[i];
    cmW[i] = physNodes[i].fixed ? 0 : nodeMass[i];
    totalMass += cmW[i];
  }
}
/* ---- Link laws. d = string length, k = kT, ell = the law's own length (double well and Lennard-Jones only) ----
   hooke     U = k d^2 / 2                          T = k d                      (wants length 0)
   constant  U = k w ln cosh(d/w)                   T = k tanh(d/w)              (wants length 0; w = softWidth)
   soft      U = k d^2 / (2 (1 + d^2))              T = k d / (1 + d^2)^2        (wants length 0)
   double    U = A x^2 (x + h)^2, x = d - ell, A = k/(2 h^2), h = wellGap ell    (wells at d = ell and d = ell - h)
   lj        U = e [(ell/d)^12 - 2 (ell/d)^6 + 1], e = k ell^2 / 72              (minimum at d = ell; straight-line
             continuation below d = 0.45 ell)
   The first three pull all the way down to length 0 (their zero is never reached while the area pushes back).
   Double well and LJ have a built-in length instead: they push below it and pull above it, so a string never reaches 0.
   bounded   x = d - 1 (the rest length is the absolute number 1 for every string in every model; walls at 0 and 2)
             U = k x^2 / (2 (1 - x^2))          T = k x / (1 - x^2)^2
             a spring near d = 1, with walls at d = 0 and d = 2 where the energy goes to infinity (a string can be neither squeezed to nothing
             nor stretched to twice the unit). Inside |x| > 0.999 (d < 0.001 or d > 1.999) the energy continues as a straight line (constant T)
             so the numbers stay finite.
   T = dU/dd is the tension; the pull on each end is T along the string. */
function lawTU(d, kT, ell, l0) {
  switch (params.linkLaw) {
    case 'constant': {
      const w = params.softWidth;
      return [kT * Math.tanh(d / w), linkEnergyConstant(d, kT, w)];
    }
    case 'soft': {
      const q = 1 + d * d;
      return [kT * d / (q * q), 0.5 * kT * d * d / q];
    }
    case 'double': {
      const x = d - ell, h = Math.max(1e-6, params.wellGap * ell), A = kT / (2 * h * h);
      return [2 * A * x * (x + h) * (2 * x + h), A * x * x * (x + h) * (x + h)];
    }
    case 'lj': {
      const eps = kT * ell * ell / 72, rmin = 0.45 * ell;
      const f = (r) => { const u = ell / r, u6 = u * u * u * u * u * u; return [eps * (u6 * u6 - 2 * u6 + 1), eps * 12 * (u6 - u6 * u6) / r]; };
      if (d >= rmin) { const [U, T] = f(d); return [T, U]; }
      const [U0, T0] = f(rmin);
      return [T0, U0 + T0 * (d - rmin)];
    }
    case 'bounded': {
      const XM = 1 - params.wallGap, g = (x) => { const q = 1 - x * x; return [kT * x / (q * q), 0.5 * kT * x * x / q]; };
      const x = d - 1;   // rest length = the number 1, the same for every string in every model
      if (Math.abs(x) <= XM) { const r = g(x); return [r[0], r[1]]; }
      const xe = x > 0 ? XM : -XM, r = g(xe);
      return [r[0], r[1] + r[0] * (x - xe)];
    }
    default:
      return [kT * d, 0.5 * kT * d * d];
  }
}
function linkEnergyConstant(x, T, w) {
  const a = Math.abs(x) / w;
  return T * w * (a + Math.log1p(Math.exp(-2 * a)) - Math.LN2);
}

/* ============================================================
   CELLS: closed loops of strings that enclose an area
   A cell is a loop of points (in order round the loop) and, for curved strings, the arcs of the loop.
   Its area is  A = |vector area of the polygon through its points| + sum of the circular segments between each arc and its chord.
   Energy  U_c = f(A, kT): the AREA LAW (areaTU below). A is the cell's current area in absolute units (unit area = 1), kT is the tension.
   The same rule for every cell of every model: no per-cell or per-model size, no ratio to tune. The starting area A0 appears in NO energy and NO force;
   it is kept only for the 'smallest cell (x start)' readout.
   Below the absolute area AREA_MIN the energy continues as a straight line: a numerical guard so numbers stay finite, not physics.
   ============================================================ */
const AREA_MIN = 1e-12;   // numerical guard (one tiny absolute area, the same for every cell): below it the energy continues as a straight line
const SOLIDS = [];      // m7.x: the closed solids of the model, each { faces: [{ idx: Int32Array of point indices, apex: point index or -1, s: +1/-1 }] }
const cells = [];       // { idx: Int32Array (points in order), arcs: [indices of its curved strings], A0 (starting area: readout only), n0: starting unit normal }
const _fa = [0, 0, 0];
function vecArea(idx, out) {
  let ax = 0, ay = 0, az = 0;
  for (let k = 0; k < idx.length; k++) {
    const p = physNodes[idx[k]].pos, q = physNodes[idx[(k + 1) % idx.length]].pos;
    ax += p.y * q.z - p.z * q.y;
    ay += p.z * q.x - p.x * q.z;
    az += p.x * q.y - p.y * q.x;
  }
  out[0] = 0.5 * ax; out[1] = 0.5 * ay; out[2] = 0.5 * az;
}
// vector area of a cell: its outer loop minus its hole (a region between two circuits); the polygon part only
function cellVec(cell, out) {
  vecArea(cell.idx, out);
  if (cell.hole) { const t = [0, 0, 0]; vecArea(cell.hole, t); out[0] -= t[0]; out[1] -= t[1]; out[2] -= t[2]; }
}
function cellSegSum(cell) {
  let seg = 0;
  for (let q = 0; q < cell.arcs.length; q++) seg += physEdges[cell.arcs[q]].seg;
  if (cell.arcsNeg) for (let q = 0; q < cell.arcsNeg.length; q++) seg -= physEdges[cell.arcsNeg[q]].seg;
  return seg;
}
(function buildCells() {
  if (NET) {
    // curved-string models list their circles: each circle is one cell
    NET.circles.forEach(ci => cells.push({ idx: [], arcs: [], A0: ci.A0 || Math.PI * ci.rho * ci.rho, n0: [0, 0, 1] }));
    physEdges.forEach((ed, e) => { const c = cells[ed.circ]; c.arcs.push(e); c.idx.push(ed.a); });
    for (const c of cells) {
      c.idx = Int32Array.from(c.idx);
      vecArea(c.idx, _fa);
      const l = Math.hypot(_fa[0], _fa[1], _fa[2]);
      c.n0 = l > 1e-12 ? [_fa[0] / l, _fa[1] / l, _fa[2] / l] : [0, 0, 1];   // a two-point cell (a lens) has no polygon area: it lies in the xy plane
    }
    if (GEO.annuli) {
      // the space BETWEEN circuits is a cell too: the disc of ring 1, then the region between ring k and ring k+1.
      // Its area is the area of the outer circuit minus that of the inner one, so squeezing the circuits together is resisted.
      const disc = cells.slice(); cells.length = 0; cells.push(disc[0]);
      for (let k = 1; k < disc.length; k++) {
        const c = { idx: disc[k].idx, hole: disc[k - 1].idx, arcs: [], arcsNeg: disc[k - 1].arcs, A0: disc[k].A0 - disc[k - 1].A0, n0: [0, 0, 1] };
        cells.push(c);
      }
    }
    return;
  }
  if (GEO.faces) {
    // solids: each face is one cell (its corners, in order, including points that split its sides)
    const nodeAt = q => physNodes.findIndex(n => Math.abs(n.pos.x - q[0]) < 1e-3 && Math.abs(n.pos.y - q[1]) < 1e-3 && Math.abs(n.pos.z - (q[2] || 0)) < 1e-3);
    for (const f of GEO.faces) {
      const idx = Int32Array.from(f.map(i => nodeAt(GEO.INNER_XY[i])));
      vecArea(idx, _fa);
      const l = Math.hypot(_fa[0], _fa[1], _fa[2]);
      if (l > 1e-9) cells.push({ idx, arcs: [], A0: l, n0: [_fa[0] / l, _fa[1] / l, _fa[2] / l] });
    }
    return;
  }
  // planar graphs: the cells are the bounded faces of the graph at t = 0
  const nb = Array.from({ length: N }, () => []);
  for (const ed of physEdges) { nb[ed.a].push(ed.b); nb[ed.b].push(ed.a); }
  for (let i = 0; i < N; i++) {
    const p = physNodes[i].pos;
    nb[i].sort((u, v) =>
      Math.atan2(physNodes[u].pos.y - p.y, physNodes[u].pos.x - p.x) -
      Math.atan2(physNodes[v].pos.y - p.y, physNodes[v].pos.x - p.x));
  }
  const seen = new Set();
  for (let u = 0; u < N; u++) {
    for (const v0 of nb[u]) {
      if (seen.has(u * N + v0)) continue;
      const loop = [];
      let a = u, b = v0, guard = 0;
      while (!seen.has(a * N + b) && guard++ < 100000) {
        seen.add(a * N + b);
        loop.push(a);
        const list = nb[b];
        const k = list.indexOf(a);
        const w = list[(k - 1 + list.length) % list.length];   // keep the cell on the left
        a = b; b = w;
      }
      if (loop.length < 3) continue;
      let area = 0;
      for (let k = 0; k < loop.length; k++) {
        const p = physNodes[loop[k]].pos, q = physNodes[loop[(k + 1) % loop.length]].pos;
        area += p.x * q.y - q.x * p.y;
      }
      area *= 0.5;
      if (area > 1e-6) cells.push({ idx: Int32Array.from(loop), arcs: [], A0: area, n0: [0, 0, 1] });   // the outer boundary has negative area
    }
  }
  console.log('Cells found:', cells.length);
})();

(function buildSolids() {
  if (!GEO.solids || !GEO.faces) return;
  const nodeAt = q => physNodes.findIndex(n => Math.abs(n.pos.x - q[0]) < 1e-3 && Math.abs(n.pos.y - q[1]) < 1e-3 && Math.abs(n.pos.z - (q[2] || 0)) < 1e-3);
  for (const sol of GEO.solids) {
    SOLIDS.push({ faces: sol.map(r => ({ idx: Int32Array.from(GEO.faces[r.f].map(i => nodeAt(GEO.INNER_XY[i]))), apex: r.apex >= 0 ? nodeAt(GEO.INNER_XY[r.apex]) : -1, s: r.s })) });
  }
})();

/* ---- Auto step size (used while an area law is on, or the law has a stiff short-range push: double well, Lennard-Jones) ----
   The walls are very stiff when a cell is nearly squeezed shut or a string is nearly squeezed to nothing, and a fixed time step can
   overshoot them and blow the network up. Each frame still covers the same stretch of simulated time, but it is cut into as many steps
   as needed so that no point can move more than a fraction of the smallest cell (or shortest string) in one step. If a frame would
   need more than AUTO_STEP_CAP steps, the simulation runs in slow motion for that frame instead of exploding. */
const AUTO_STEP_CAP = 600;
let stepsThisFrame = 0;
const needStr = () => params.linkLaw === 'lj' || params.linkLaw === 'double' || params.linkLaw === 'bounded';
const needCells = () => params.areaLaw !== 'off' && getForces().tension > 0 && (cells.length > 0 || SOLIDS.length > 0 || !!CONT);
const useAdaptive = () => params.autoStep && (needCells() || needStr());
function adaptiveFrame() {
  const hmax = 1 / params.substeps;
  let t = 0, steps = 0;
  while (t < 1 - 1e-12 && steps < AUTO_STEP_CAP) {
    let amax = 0, vmax = 0;
    for (let i = 0; i < N; i++) {
      if (isLocked(i)) continue;
      const n = physNodes[i];
      amax = Math.max(amax, Math.hypot(n.a.x, n.a.y, n.a.z));
      vmax = Math.max(vmax, Math.hypot(n.v.x, n.v.y, n.v.z));
    }
    let L = Infinity;
    if (needCells()) L = Math.min(L, CONT ? Math.abs(physNodes[0].pos.x) : lastMinR);
    if (needStr()) L = Math.min(L, CONT ? Math.abs(physNodes[0].pos.x) : lastMinChord);
    if (params.linkLaw === 'bounded' && !CONT) L = Math.min(L, lastMinGap);
    L = Math.max(L, 1e-6);
    let h = hmax;
    if (amax > 0) h = Math.min(h, Math.sqrt(0.25 * L / amax));
    if (vmax > 0) h = Math.min(h, 0.25 * L / vmax);
    h = Math.min(h, 1 - t);
    physicsStep(h);
    t += h; steps++;
  }
  return steps;
}

// ---- Settings kept across version switches (and page reloads in this tab) ----
// 'run' is deliberately NOT saved: physics always starts off.
Object.assign(params, UNIVERSAL_DEFAULTS, { anchorsOn: ANCHORS_ON, zAnchorsOn: ZANCHORS_ON });   // one set of starting values for every model; saved settings (below) override them
const LAWS = ['hooke', 'constant', 'soft', 'double', 'lj', 'bounded'];
const AREA_LAWS = ['off', 'gas', 'wave', 'inverse', 'invsq'];
const SOLIDS_MODES = ['both', 'faces', 'volume'];
const PERSIST_NUM = ['tensionN',
  'substeps', 'wrapHalf', 'softWidth',
  'stringInertia', 'lawScale', 'wallGap', 'wellGap', 'anchorOffset', 'zAnchorOffset'];   // an old saved 'pressure' is ignored
const PERSIST_BOOL = ['freezeShell', 'lockOuter', 'showEdges', 'showLabels', 'showSphere', 'showAxes',
  'showTrail', 'lockCamera', 'wrapBox', 'massByStrings', 'autoStep', 'colorByTension', 'allow3D', 'anchorsOn', 'zAnchorsOn', 'dodEdgesOn', 'coreLinesOn'];
function saveSettings() {
  try {
    const o = {};
    for (const k of [...PERSIST_NUM, ...PERSIST_BOOL, 'labelMode', 'lockTarget', 'linkLaw', 'areaLaw', 'solidsMode']) o[k] = params[k];
    sessionStorage.setItem('planck2DSettings', JSON.stringify(o));
  } catch (e) {}
}
try {
  const o = JSON.parse(sessionStorage.getItem('planck2DSettings') || 'null');
  if (o) {
    for (const k of PERSIST_NUM)  if (typeof o[k] === 'number' && Number.isFinite(o[k])) params[k] = o[k];
    for (const k of PERSIST_BOOL) if (typeof o[k] === 'boolean') params[k] = o[k];
    if (o.labelMode === 'names' || o.labelMode === 'connections' || o.labelMode === 'none') params.labelMode = o.labelMode;
    if (o.lockTarget === 'com' || o.lockTarget === 'centre') params.lockTarget = o.lockTarget;
    if (LAWS.includes(o.linkLaw)) params.linkLaw = o.linkLaw;
    if (AREA_LAWS.includes(o.areaLaw)) params.areaLaw = o.areaLaw;
    if (SOLIDS_MODES.includes(o.solidsMode)) params.solidsMode = o.solidsMode;
  }
} catch (e) {}
window.addEventListener('beforeunload', saveSettings);

const saved = new URLSearchParams(window.location.search);
const numericSettings = ['tensionN',
  'substeps', 'wrapHalf', 'softWidth',
  'stringInertia', 'lawScale', 'wallGap', 'wellGap', 'anchorOffset', 'zAnchorOffset'];
for (const key of numericSettings) {
  const value = Number(saved.get(key));
  if (saved.has(key) && Number.isFinite(value)) params[key] = value;
}
const booleanSettings = ['run', 'freezeShell', 'lockOuter', 'showEdges', 'showLabels', 'showSphere', 'showAxes',
  'showTrail', 'lockCamera', 'wrapBox', 'massByStrings', 'autoStep', 'colorByTension', 'allow3D', 'anchorsOn', 'zAnchorsOn', 'dodEdgesOn', 'coreLinesOn'];
for (const key of booleanSettings) {
  if (saved.has(key)) params[key] = saved.get(key) === 'true';
}
if (saved.has('labelMode') && (saved.get('labelMode') === 'names' || saved.get('labelMode') === 'connections' || saved.get('labelMode') === 'none')) {
  params.labelMode = saved.get('labelMode');
}

if (saved.has('linkLaw') && LAWS.includes(saved.get('linkLaw'))) {
  params.linkLaw = saved.get('linkLaw');
}
if (saved.has('areaLaw') && AREA_LAWS.includes(saved.get('areaLaw'))) {
  params.areaLaw = saved.get('areaLaw');
}
if (saved.has('solidsMode') && SOLIDS_MODES.includes(saved.get('solidsMode'))) params.solidsMode = saved.get('solidsMode');
if (!params.showLabels && params.labelMode !== 'none') params.labelMode = 'none';   // an old saved 'labels off' becomes the label mode 'none'
params.showLabels = params.labelMode !== 'none';
applyAnchorOffset();
refreshMass();

/* ============================================================
   FORCES AND ENERGY: one engine for every model
       U = sum over strings V(L)  +  sum over cells f(A, kT)
   L is the length of a string (the distance between its end points if it is straight, the arc length if it is curved),
   V is the link law (lawTU), f the area law (areaTU), A the area of a cell (CELLS above). Every force is minus the gradient of U.
   ============================================================ */
/* ---- Area laws: [energy, dU/dA] of a cell of area A (absolute units, unit area = 1) with tension kT. Nothing else enters. ----
     off      U = 0                 dU/dA = 0
     gas      U = -kT ln(A)         dU/dA = -kT / A
     wave     U = kT / sqrt(A)      dU/dA = -kT / (2 A^1.5)
     inverse  U = kT / A            dU/dA = -kT / A^2
     invsq    U = kT / A^2          dU/dA = -2 kT / A^3
   Below AREA_MIN the energy continues as the straight line through (AREA_MIN, U(AREA_MIN)) with slope dU/dA(AREA_MIN): a numerical guard only. */
/* ---- The same laws for every enclosed space: its SIZE S (area of a face, dimension 2; volume of a solid, dimension 3; unit size = 1) and kT, nothing else.
     gas      U = -kT ln S           dU/dS = -kT / S
     wave     U = kT / S^(1/dim)     dU/dS = -kT / (dim S^(1/dim + 1))      (dim = 2: kT / sqrt(A); dim = 3: kT / V^(1/3))
     inverse  U = kT / S             dU/dS = -kT / S^2
     invsq    U = kT / S^2           dU/dS = -2 kT / S^3
   (For gas, inverse and invsq the dimension does not enter: the law is applied to the size itself. Only the wave law has a dimension in it.)
   Below SIZE_MIN the energy continues as the straight line through (SIZE_MIN, U(SIZE_MIN)) with slope dU/dS(SIZE_MIN): a numerical guard only. */
function sizeLawRaw(S, kT, dim) {
  switch (params.areaLaw) {
    case 'gas': return [-kT * Math.log(S), -kT / S];
    case 'wave': { const q = Math.pow(S, -1 / dim); return [kT * q, -kT * q / (dim * S)]; }
    case 'inverse': return [kT / S, -kT / (S * S)];
    case 'invsq': return [kT / (S * S), -2 * kT / (S * S * S)];
    default: return [0, 0];
  }
}
function sizeTU(S, kT, dim) {
  if (S >= AREA_MIN) return sizeLawRaw(S, kT, dim);
  const e = sizeLawRaw(AREA_MIN, kT, dim);
  return [e[0] + e[1] * (S - AREA_MIN), e[1]];
}
const areaTU = (A, kT) => sizeTU(A, kT, 2);     // a face or cell: dimension 2
const volTU = (V, kT) => sizeTU(V, kT, 3);      // a solid: dimension 3 (the same tiny absolute guard 1e-12)
/* ---- m2.1: the single loop of radius R (one coordinate): the same law and the same cell energy, applied to one string
   of length 2 pi R round one cell of area pi R^2 ---- */
function ringTU(R) {
  const kT = getForces().tension, C = 2 * Math.PI * Math.abs(R);
  const [T, U1] = lawTU(C, kT, params.lawScale * ringC0, 1);
  let U = U1, dUdA = 0;
  if (params.areaLaw !== 'off') {
    const cu = areaTU(Math.PI * R * R, kT);
    U += cu[0]; dUdA = cu[1];
  }
  return { T, U, F: -2 * Math.PI * T - dUdA * 2 * Math.PI * Math.abs(R) };
}
const ARC_AMAX = 1.4;   // largest half-angle of a curved string (radians) before it continues as a straight-line extension
const G = new Float64Array(3 * N);   // gradient of U with respect to every coordinate
let lastMinThick = Infinity;
let lastMinR = Infinity, lastMinChord = Infinity, lastMinGap = Infinity;
function evalAll() {
  const kT = getForces().tension;
  const areaOn = params.areaLaw !== 'off';
  const faceE = areaOn && !(SOLIDS.length && params.solidsMode === 'volume');   // faces carry energy (not in 'volume only')
  const volE = areaOn && SOLIDS.length > 0 && params.solidsMode !== 'faces';
  G.fill(0);
  let U = 0, minChord = Infinity, minGap = Infinity;
  for (let e = 0; e < physEdges.length; e++) {
    const ed = physEdges[e];
    const pa = physNodes[ed.a].pos, pb = physNodes[ed.b].pos;
    const dx = pa.x - pb.x, dy = pa.y - pb.y, dz = pa.z - pb.z;
    const c = Math.sqrt(dx * dx + dy * dy + dz * dz);
    ed.c = c;
    if (c < minChord) minChord = c;
    let L = c, dLdc = 1;
    if (ed.rho) {
      // arc of a circle of radius rho with chord c: half-angle as, sweep th, length rho th, circular segment area seg
      // Beyond a sweep of 2 ARC_AMAX (160 degrees) the arc would turn into a half circle with an infinite slope, so past that point
      // L and seg continue along their tangent lines (a string pulled this tight straightens out); the energy stays smooth.
      const rho = ed.rho, sg = ed.major ? -1 : 1, cm = 2 * rho * Math.sin(ARC_AMAX);
      const as = Math.asin(Math.min(c, cm) / (2 * rho)), cs = Math.cos(as);
      const th = ed.major ? 2 * Math.PI - 2 * as : 2 * as;
      const x = c > cm ? c - cm : 0;
      dLdc = sg / cs;
      L = rho * th + dLdc * x;
      ed.dseg = 0.5 * rho * (1 - Math.cos(th)) * sg / cs;
      ed.seg = 0.5 * rho * rho * (th - Math.sin(th)) + ed.dseg * x;
    }
    ed.L = L;
    if (params.linkLaw === 'bounded') {   // distance to the nearer wall (0 or 2): the step must not carry a string through it
      const gp = Math.max(Math.min(L, 2 - L), params.wallGap);
      if (gp < minGap) minGap = gp;
    }
    const tv = lawTU(L, kT, params.lawScale * ed.len0, 1);   // [tension, energy]
    ed.T = tv[0]; U += tv[1];
    if (c > 1e-9) {
      const g = tv[0] * dLdc / c, gx = g * dx, gy = g * dy, gz = g * dz;
      G[3 * ed.a] += gx; G[3 * ed.a + 1] += gy; G[3 * ed.a + 2] += gz;
      G[3 * ed.b] -= gx; G[3 * ed.b + 1] -= gy; G[3 * ed.b + 2] -= gz;
    }
  }
  let minR = Infinity;
  if (areaOn) {
    for (let ci = 0; ci < cells.length; ci++) {
      const cell = cells[ci], idx = cell.idx, n = idx.length;
      cellVec(cell, _fa);
      const Sl = Math.hypot(_fa[0], _fa[1], _fa[2]);
      const seg = cellSegSum(cell);
      let per = 0;
      for (let k = 0; k < n; k++) {
        const p = physNodes[idx[k]].pos, q = physNodes[idx[(k + 1) % n]].pos;
        per += Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z);
      }
      if (cell.hole) for (let k = 0; k < cell.hole.length; k++) {
        const p = physNodes[cell.hole[k]].pos, q = physNodes[cell.hole[(k + 1) % cell.hole.length]].pos;
        per += Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z);
      }
      const r = per > 0 ? 2 * (Sl + seg) / per : 0;   // inradius proxy (area incl. the curved segments), used by the automatic step
      if (r < minR) minR = r;
      const cu = faceE ? areaTU(Sl + seg, kT) : [0, 0];
      U += cu[0];
      const Uc1 = cu[1];
      const ux = Sl > 1e-12 ? _fa[0] / Sl : cell.n0[0], uy = Sl > 1e-12 ? _fa[1] / Sl : cell.n0[1], uz = Sl > 1e-12 ? _fa[2] / Sl : cell.n0[2];
      const loopForce = (L, sgn) => {
        const m = L.length;
        for (let k = 0; k < m; k++) {
          const pm = physNodes[L[(k + m - 1) % m]].pos, pp = physNodes[L[(k + 1) % m]].pos, i = L[k];
          const wx = pm.x - pp.x, wy = pm.y - pp.y, wz = pm.z - pp.z, f = sgn * Uc1 * 0.5;
          G[3 * i] += f * (uy * wz - uz * wy);
          G[3 * i + 1] += f * (uz * wx - ux * wz);
          G[3 * i + 2] += f * (ux * wy - uy * wx);
        }
      };
      const arcForce = (list, sgn) => {   // the segments of the arcs also change with the chord
        for (let q = 0; q < list.length; q++) {
          const ed = physEdges[list[q]];
          if (ed.c < 1e-9) continue;
          const pa = physNodes[ed.a].pos, pb = physNodes[ed.b].pos;
          const g = sgn * Uc1 * ed.dseg / ed.c, gx = g * (pa.x - pb.x), gy = g * (pa.y - pb.y), gz = g * (pa.z - pb.z);
          G[3 * ed.a] += gx; G[3 * ed.a + 1] += gy; G[3 * ed.a + 2] += gz;
          G[3 * ed.b] -= gx; G[3 * ed.b + 1] -= gy; G[3 * ed.b + 2] -= gz;
        }
      };
      loopForce(idx, 1); arcForce(cell.arcs, 1);
      if (cell.hole) loopForce(cell.hole, -1);
      if (cell.arcsNeg) arcForce(cell.arcsNeg, -1);
    }
  }
  if (volE) {
    // the volume of each closed solid = signed sum over its faces of the tetrahedra (0, apex, p_k, p_k+1) with every face oriented outward;
    // the apex is the face's own middle point (m7.1) or the average of its corners. Force = -dU/dV x exact gradient of V.
    for (let si = 0; si < SOLIDS.length; si++) {
      const faces = SOLIDS[si].faces;
      let V = 0, S = 0;
      for (let fi = 0; fi < faces.length; fi++) {
        const fc = faces[fi], idx = fc.idx, n = idx.length;
        let cx, cy, cz;
        if (fc.apex >= 0) { const c = physNodes[fc.apex].pos; cx = c.x; cy = c.y; cz = c.z; }
        else { cx = cy = cz = 0; for (let k = 0; k < n; k++) { const p = physNodes[idx[k]].pos; cx += p.x; cy += p.y; cz += p.z; } cx /= n; cy /= n; cz /= n; }
        let wx = 0, wy = 0, wz = 0;
        for (let k = 0; k < n; k++) {
          const p = physNodes[idx[k]].pos, q = physNodes[idx[(k + 1) % n]].pos;
          wx += p.y * q.z - p.z * q.y; wy += p.z * q.x - p.x * q.z; wz += p.x * q.y - p.y * q.x;
          const ax = p.x - cx, ay = p.y - cy, az = p.z - cz, bx = q.x - cx, by = q.y - cy, bz = q.z - cz;
          S += 0.5 * Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx);
        }
        V += fc.s * (cx * wx + cy * wy + cz * wz) / 6;
      }
      const vu = volTU(V, kT);
      U += vu[0];
      const dUdV = vu[1], thick = S > 0 ? Math.max(3 * V / S, 0) : 0;   // solid thickness (3 volume / surface), used by the automatic step
      if (thick < minR) minR = thick;
      for (let fi = 0; fi < faces.length; fi++) {
        const fc = faces[fi], idx = fc.idx, n = idx.length, f6 = dUdV * fc.s / 6;
        let cx, cy, cz;
        if (fc.apex >= 0) { const c = physNodes[fc.apex].pos; cx = c.x; cy = c.y; cz = c.z; }
        else { cx = cy = cz = 0; for (let k = 0; k < n; k++) { const p = physNodes[idx[k]].pos; cx += p.x; cy += p.y; cz += p.z; } cx /= n; cy /= n; cz /= n; }
        let wx = 0, wy = 0, wz = 0;
        for (let k = 0; k < n; k++) {
          const p = physNodes[idx[k]].pos, q = physNodes[idx[(k + 1) % n]].pos;
          wx += p.y * q.z - p.z * q.y; wy += p.z * q.x - p.x * q.z; wz += p.x * q.y - p.y * q.x;
        }
        const own = fc.apex >= 0 ? 0 : 1 / n;
        for (let k = 0; k < n; k++) {
          const i = idx[k], pm = physNodes[idx[(k + n - 1) % n]].pos, pp = physNodes[idx[(k + 1) % n]].pos;
          const dx = pm.x - pp.x, dy = pm.y - pp.y, dz = pm.z - pp.z;
          G[3 * i] += f6 * (cy * dz - cz * dy + own * wx);
          G[3 * i + 1] += f6 * (cz * dx - cx * dz + own * wy);
          G[3 * i + 2] += f6 * (cx * dy - cy * dx + own * wz);
        }
        if (fc.apex >= 0) { const a = fc.apex; G[3 * a] += f6 * wx; G[3 * a + 1] += f6 * wy; G[3 * a + 2] += f6 * wz; }
      }
    }
  }
  lastMinR = minR; lastMinChord = minChord; lastMinGap = minGap;
  return U;
}
// readouts only (no gradient): number of cells, cells turned inside out, smallest cell relative to its start
function cellStats() {
  let flipped = 0, minRatio = Infinity;
  for (const cell of cells) {
    cellVec(cell, _fa);
    const seg = cellSegSum(cell);
    if (_fa[0] * cell.n0[0] + _fa[1] * cell.n0[1] + _fa[2] * cell.n0[2] < 0) flipped++;
    const r = (Math.hypot(_fa[0], _fa[1], _fa[2]) + seg) / cell.A0;
    if (r < minRatio) minRatio = r;
  }
  return { count: cells.length, flipped, minRatio };
}
function computeForces() {
  if (CONT) { physNodes[0].a.x = ringTU(physNodes[0].pos.x).F / nodeMass[0]; return; }
  evalAll();
  for (let k = 0; k < N; k++) {
    const m = nodeMass[k];
    physNodes[k].a.set(-G[3 * k] / m, -G[3 * k + 1] / m, -G[3 * k + 2] / m);
  }
  if (!is3D()) for (let i = 0; i < N; i++) physNodes[i].a.z = 0;
}

/* ============================================================
   ENERGY
   ============================================================ */
let E_ref = 0;
function computeEnergy() {
  let K = 0;
  for (let i = 0; i < N; i++) K += 0.5 * nodeMass[i] * physNodes[i].v.lengthSq();
  const U = CONT ? ringTU(physNodes[0].pos.x).U : evalAll();
  return { T: K, U, E: K + U };
}

/* ============================================================
   VELOCITY VERLET SUBSTEP
   ============================================================ */
for (let i = 0; i < N; i++) {
  physNodes[i].isOuter = physNodes[i].isIcosa;
}
function isLocked(i) {
  if (physNodes[i].fixed) return true;
  if (params.freezeShell && i !== centerNodeIdx) return true;
  if (params.lockOuter && physNodes[i].isOuter) return true;
  return false;
}
// Plane constraint: with 'Allow 3D motion' off, every point sits on z = 0 and has no z velocity.
function flattenToPlane() {
  for (let i = 0; i < N; i++) { physNodes[i].pos.z = 0; physNodes[i].v.z = 0; physNodes[i].a.z = 0; }
}
function physicsStep(dt) {
  for (let i = 0; i < N; i++) {
    if (isLocked(i)) continue;
    const n = physNodes[i];
    n.v.x += n.a.x * dt * 0.5;
    n.v.y += n.a.y * dt * 0.5;
    n.v.z += n.a.z * dt * 0.5;
  }
  for (let i = 0; i < N; i++) {
    if (isLocked(i)) continue;
    const n = physNodes[i];
    n.pos.x += n.v.x * dt;
    n.pos.y += n.v.y * dt;
    n.pos.z += n.v.z * dt;
  }
  if (!is3D()) flattenToPlane();
  computeForces();
  for (let i = 0; i < N; i++) {
    if (isLocked(i)) {
      const n = physNodes[i];
      n.pos.copy(n.rest);
      n.v.set(0, 0, 0);
      continue;
    }
    const n = physNodes[i];
    n.v.x += n.a.x * dt * 0.5;
    n.v.y += n.a.y * dt * 0.5;
    n.v.z += n.a.z * dt * 0.5;
  }
}

/* ============================================================
   MOMENTUM AND ANGULAR MOMENTUM
   ============================================================ */
const _cm = new THREE.Vector3();
let LcNow = 0, LtNow = 0, PtNow = 0, rNow = 0, FrNow = 0;

function measureSpin() {
  _cm.set(0, 0, 0);
  for (let i = 0; i < N; i++) _cm.addScaledVector(physNodes[i].pos, cmW[i]);
  _cm.multiplyScalar(1 / totalMass);

  let Ltx = 0, Lty = 0, Ltz = 0;
  for (let i = 0; i < N; i++) {
    const n = physNodes[i];
    const rx = n.pos.x - _cm.x, ry = n.pos.y - _cm.y, rz = n.pos.z - _cm.z;
    const mi = cmW[i];
    Ltx += mi * (ry*n.v.z - rz*n.v.y);
    Lty += mi * (rz*n.v.x - rx*n.v.z);
    Ltz += mi * (rx*n.v.y - ry*n.v.x);
  }
  LtNow = Math.sqrt(Ltx*Ltx + Lty*Lty + Ltz*Ltz);
  // total linear momentum of the free nodes (fixed anchors are external and are left out)
  let Px = 0, Py = 0, Pz = 0;
  for (let i = 0; i < N; i++) { const n = physNodes[i]; Px += cmW[i] * n.v.x; Py += cmW[i] * n.v.y; Pz += cmW[i] * n.v.z; }
  PtNow = Math.sqrt(Px*Px + Py*Py + Pz*Pz);

  if (centerNodeIdx < 0) { LcNow = rNow = FrNow = 0; return; }
  const c = physNodes[centerNodeIdx];
  const rx = c.pos.x - _cm.x, ry = c.pos.y - _cm.y, rz = c.pos.z - _cm.z;
  const mc = nodeMass[centerNodeIdx];
  const Lcx = mc * (ry*c.v.z - rz*c.v.y);
  const Lcy = mc * (rz*c.v.x - rx*c.v.z);
  const Lcz = mc * (rx*c.v.y - ry*c.v.x);
  LcNow = Math.sqrt(Lcx*Lcx + Lcy*Lcy + Lcz*Lcz);
  rNow = Math.sqrt(rx*rx + ry*ry + rz*rz);
  FrNow = rNow > 1e-6 ? nodeMass[centerNodeIdx] * (c.a.x*rx + c.a.y*ry + c.a.z*rz) / rNow : 0;

}
