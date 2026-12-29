'use strict';
/* geometry.js - the models (the geometry of every model)
   Every model is a list of points and strings (and cells). This file defines them (m1.x lines, m2.x rings, m3.x/m4.x sphere networks, m5.x triangles,
   m6.x lattices, m7.x polyhedra and their compounds), picks the model chosen in the menu (GEO), reads the rebuild switches (anchors, core lines, +30),
   and turns the model into the points, strings, labels and drawn objects the other files work on (physNodes, physEdges, physLines, the dots, the trail).
   Loaded after the scene exists (index.html) and before math.js. No physics here.
*/

/* ---- the models. Each one is a list of points and strings; the physics below is identical for all of them.
   The model is chosen from the 'Geometry Version' dropdown (stored in sessionStorage, the page reloads),
   or with ?geometry=line100 | line1000 | loop1 | ring100 | sphere6 | sphere8 | sph13ico | sph13ico1 | sph13cubo | tri3 | tri7 | hex25 | pent21 | dec21
   in the URL.
   m6.x (below): planar lattices. From the origin and the OUTER_XY / INNER_XY points every pair with no point in between is a
   string, every crossing of two strings becomes a point, and strings are split at the points on them. ---- */
const GEOMETRIES = {
  hex25: {
    title: '25-Node Hex Lattice',
    INNER_XY: [
    [0.5, 0.0],
    [0.25000000000000006, 0.4330127018922193],
    [-0.2499999999999999, 0.43301270189221935],
    [-0.5, 6.123233995736766e-17],
    [-0.2500000000000002, -0.4330127018922192],
    [0.25000000000000006, -0.4330127018922193],
    [0.375, 0.21650635094610962],
    [2.651438096812267e-17, 0.4330127018922193],
    [-0.3749999999999999, 0.2165063509461098],
    [-0.37500000000000006, -0.21650635094610954],
    [-7.954314290436801e-17, -0.4330127018922193],
    [0.37500000000000006, -0.2165063509461095]
  ],
    OUTER_XY: [
    [1.0, 0.0],
    [0.5000000000000001, 0.8660254037844386],
    [-0.4999999999999998, 0.8660254037844387],
    [-1.0, 1.2246467991473532e-16],
    [-0.5000000000000004, -0.8660254037844384],
    [0.5000000000000001, -0.8660254037844386],
    [0.75, 0.43301270189221924],
    [5.302876193624534e-17, 0.8660254037844386],
    [-0.7499999999999998, 0.4330127018922196],
    [-0.7500000000000001, -0.4330127018922191],
    [-1.5908628580873602e-16, -0.8660254037844386],
    [0.7500000000000001, -0.433012701892219]
  ]
  },
  pent21: {
    title: '21-Node Pentagon Lattice',
    INNER_XY: [
    [2.476900181542729e-17, -0.4045084971874737],
    [0.29389262614623657, -0.4045084971874737],
    [0.38471044214690664, -0.125],
    [0.4755282581475767, 0.1545084971874737],
    [0.2377641290737884, 0.32725424859373686],
    [3.061616997868383e-17, 0.5],
    [-0.23776412907378836, 0.32725424859373686],
    [-0.4755282581475767, 0.15450849718747373],
    [-0.38471044214690675, -0.12499999999999994],
    [-0.2938926261462366, -0.4045084971874736]
  ],
    OUTER_XY: [
    [4.953800363085458e-17, -0.8090169943749475],
    [0.5877852522924731, -0.8090169943749475],
    [0.7694208842938133, -0.25],
    [0.9510565162951534, 0.3090169943749474],
    [0.4755282581475768, 0.6545084971874737],
    [6.123233995736766e-17, 1.0],
    [-0.4755282581475767, 0.6545084971874737],
    [-0.9510565162951534, 0.30901699437494745],
    [-0.7694208842938135, -0.2499999999999999],
    [-0.5877852522924732, -0.8090169943749472]
  ]
  },
  dec21: {
    title: '21-Node Pentagon/Decagon Lattice',
    INNER_XY: [
    [3.061616997868383e-17, -0.5],
    [0.29389262614623657, -0.4045084971874737],
    [0.4755282581475767, -0.1545084971874737],
    [0.4755282581475767, 0.1545084971874737],
    [0.29389262614623657, 0.4045084971874737],
    [3.061616997868383e-17, 0.5],
    [-0.2938926261462365, 0.4045084971874737],
    [-0.4755282581475767, 0.15450849718747373],
    [-0.4755282581475768, -0.15450849718747364],
    [-0.2938926261462366, -0.4045084971874736]
  ],
    OUTER_XY: [
    [6.123233995736766e-17, -1.0],
    [0.5877852522924731, -0.8090169943749475],
    [0.9510565162951534, -0.3090169943749474],
    [0.9510565162951534, 0.3090169943749474],
    [0.5877852522924731, 0.8090169943749475],
    [6.123233995736766e-17, 1.0],
    [-0.587785252292473, 0.8090169943749475],
    [-0.9510565162951534, 0.30901699437494745],
    [-0.9510565162951536, -0.3090169943749473],
    [-0.5877852522924732, -0.8090169943749472]
  ]
  }
};
/* ---- Every model is a list of points and strings; the physics is the same for all of them (math doc, Section 1).
   A model only says: where its points are, which pairs are strings, whether a string is straight or an arc of a
   circle, which loops of strings enclose an area (cells), and a few starting values. ---- */
const UNIVERSAL_DEFAULTS = { massByStrings: true, stringInertia: 1.0, linkLaw: 'hooke', areaLaw: 'wave', solidsMode: 'both',
                             colorByTension: true, showSphere: true, showAxes: true, anchorOffset: 1.0, anchorsOn: true, zAnchorsOn: true, zAnchorOffset: 1.0, allow3D: false };
/* Anchors: fixed points that pull on a corner of the model. Each anchor is { corner, out, side }: its position is
   corner + offset * out + side, so the anchor-offset slider moves it along 'out'. Lines: two anchors at each end (as before);
   lattices: two anchors at each outer corner of the polygon. */
const anchorPos = (a, off) => [a.corner[0] + off * a.out[0] + a.side[0], a.corner[1] + off * a.out[1] + a.side[1]];
/* ---- m1.x: a chain of unit segments on the x axis, centred on 0, plus four FIXED anchor points joined to the two end points ---- */
function makeLineGeometry(nSeg, title) {
  const x0 = -nSeg / 2, x1 = nSeg / 2;
  const inner = [];
  for (let i = 1; i < nSeg; i++) inner.push([x0 + i, 0]);
  return {
    title,
    chain: { segments: nSeg, x0, x1 },
    OUTER_XY: [[x0, 0], [x1, 0]],
    INNER_XY: inner,
    ANCHORS: [[x0, 0, -1, -1], [x0, 0, -1, 1], [x1, 0, 1, -1], [x1, 0, 1, 1]].map(([cx, cy, o, sd]) => ({ corner: [cx, cy], out: [o, 0], side: [0, sd] })),
    camZ: Math.max(3.2, nSeg * 0.95),
    noOrigin: nSeg === 1
  };
}
GEOMETRIES.line1 = makeLineGeometry(1, '1-Segment Line');
GEOMETRIES.line100 = makeLineGeometry(100, '100-Segment Line');
GEOMETRIES.line1000 = makeLineGeometry(1000, '1,000-Segment Line');
/* ---- m2.1 (one string closed on itself, one coordinate: its radius) and m2.2 (100 points on a circle) ---- */
const LOOP_N = 100;
const LOOP_R = 1 / (2 * Math.sin(Math.PI / LOOP_N));        // chord = 1: the ring starts exactly relaxed in length
GEOMETRIES.loop1 = {
  title: 'Single Continuous Loop', continuum: { R0: LOOP_R },
  noOrigin: true, OUTER_XY: [], INNER_XY: [[LOOP_R, 0]], pairsXY: [], camZ: LOOP_R * 2.6, tiny: true
};
{
  const pts = [];
  for (let k = 0; k < LOOP_N; k++) pts.push([LOOP_R * Math.cos(2 * Math.PI * k / LOOP_N), LOOP_R * Math.sin(2 * Math.PI * k / LOOP_N)]);
  GEOMETRIES.ring100 = {
    title: '100-Segment Circuit', noOrigin: true, OUTER_XY: [], INNER_XY: pts,
    pairsXY: pts.map((q, k) => [q, pts[(k + 1) % LOOP_N]]), camZ: LOOP_R * 2.6, tiny: true
  };
}
/* ---- m2.3: seven concentric circuits (the electron shells): 2, 8, 18, 32, 32, 18, 8 points. Every circuit is its own cell
   (a loop of strings round an area); the circuits are not joined to each other. Ring k has radius RING_DR * k. A circuit of
   n >= 3 points is a cycle of straight strings (like m2.2). A circuit of 2 points cannot be made of straight strings, so ring 1
   is two curved strings (arcs of 120 degrees) between its two points: a lens. ---- */
{
  const COUNTS = [2, 8, 18, 32, 32, 18, 8], RING_DR = 1 / 7;   // outer circuit (ring 7) sits on the unit circle, r = 1
  const pts = [], circles = [];
  COUNTS.forEach((n, k) => {
    const r = RING_DR * (k + 1), first = pts.length;
    for (let j = 0; j < n; j++) { const t = Math.PI / 2 + 2 * Math.PI * j / n; pts.push([r * Math.cos(t), r * Math.sin(t), 0]); }
    const nodes = Array.from({ length: n }, (_, j) => first + j);
    if (n === 2) {
      const a = Math.PI / 3, rho = (2 * r) / (2 * Math.sin(a)), th = 2 * a;   // half angle 60 degrees: chord 2r
      circles.push({ rho, nodes, gaps: [th, th], A0: rho * rho * (th - Math.sin(th)) });
    } else {
      circles.push({ rho: 0, straight: true, nodes, gaps: nodes.map(() => 0), A0: 0.5 * n * r * r * Math.sin(2 * Math.PI / n) });
    }
  });
  const net = circleNetSpec(pts, circles);
  GEOMETRIES.ring7 = {
    title: 'Seven Circuits (Electron Shells)', sphereNet: net, noOrigin: true, OUTER_XY: [], INNER_XY: pts, pairsXY: net.arcPairs,
    camZ: RING_DR * 7 * 2.6, tiny: true, rings: COUNTS, annuli: true
  };
}
/* ---- m5.x: triangles (side 1) ---- */
{
  const r = 1 / Math.sqrt(3);
  const C = [0, 1, 2].map(k => [r * Math.cos(Math.PI / 2 + 2 * Math.PI * k / 3), r * Math.sin(Math.PI / 2 + 2 * Math.PI * k / 3)]);
  GEOMETRIES.tri3 = {
    title: 'Triangle, 3 Points', noOrigin: true, OUTER_XY: C, INNER_XY: [],
    pairsXY: [[C[0], C[1]], [C[1], C[2]], [C[2], C[0]]], camZ: 2.2
  };
  const M = [0, 1, 2].map(k => [(C[k][0] + C[(k + 1) % 3][0]) / 2, (C[k][1] + C[(k + 1) % 3][1]) / 2]);   // M[k] = midpoint of side k -> k+1
  const O = [0, 0];   // the medians (corner -> opposite midpoint) cross here (the centroid)
  const pairs = [];
  for (let k = 0; k < 3; k++) {
    pairs.push([C[k], M[k]], [M[k], C[(k + 1) % 3]]);         // each side, split at its midpoint
    pairs.push([C[k], O], [O, M[(k + 1) % 3]]);               // median from corner k to the midpoint of the opposite side, split at the crossing
  }
  GEOMETRIES.tri7 = { title: 'Triangle with Centre', OUTER_XY: C, INNER_XY: M, pairsXY: pairs, camZ: 2.2 };
}
/* ---- m3.x and m4.x: networks of circular-arc strings. A circle of radius rho through some of the points is cut by
   those points into arc strings; the circle encloses an area (a cell). Each arc keeps its starting bend (radius rho),
   so its length follows from the distance between its two end points. circles: [{rho, nodes: point indices in order
   round the circle, gaps: angle swept from node k to node k+1}] ---- */
function circleNetSpec(pts, circles) {
  const arcPairs = [], arcMeta = [];
  circles.forEach((c, ci) => c.nodes.forEach((k, j) => {
    const nx = c.nodes[(j + 1) % c.nodes.length], gap = c.gaps[j];
    arcPairs.push([pts[k], pts[nx]]);
    if (c.straight) arcMeta.push({ circ: ci, rho: 0, major: false, L0: Math.hypot(pts[k][0] - pts[nx][0], pts[k][1] - pts[nx][1], (pts[k][2] || 0) - (pts[nx][2] || 0)) });
    else arcMeta.push({ circ: ci, rho: c.rho, major: gap > Math.PI + 1e-9, L0: c.rho * gap });
  }));
  return { pts, circles, arcPairs, arcMeta };
}
/* m3.1: three circles of radius 1, one in each coordinate plane (xy, yz, zx), joined at six points (+-x, +-y, +-z);
   each circle is four quarter-arc strings. m3.2: eight circles, each through one point on each axis; each point is on four circles. */
{
  const pts = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];   // X, Xm, Y, Ym, Z, Zm
  const [X, Xm, Y, Ym, Z, Zm] = [0, 1, 2, 3, 4, 5];
  const q = Math.PI / 2;
  const net6 = circleNetSpec(pts, [[X, Y, Xm, Ym], [Y, Z, Ym, Zm], [Z, X, Zm, Xm]].map(nodes => ({ rho: 1, nodes, gaps: [q, q, q, q] })));
  GEOMETRIES.sphere6 = {
    title: 'Sphere from Three Circles', sphereNet: net6, noOrigin: true, OUTER_XY: pts, INNER_XY: [], pairsXY: net6.arcPairs,
    camZ: 4.2, overlay: { centres: [[0, 0, 0]], axes: false }, look: { showSphere: true }
  };
  const circ8 = [];
  for (const sx of [0, 1]) for (const sy of [2, 3]) for (const sz of [4, 5]) {
    const [a, b, c] = [sx, sy, sz];
    circ8.push({ rho: Math.sqrt(2 / 3), nodes: [a, b, c], gaps: [2 * Math.PI / 3, 2 * Math.PI / 3, 2 * Math.PI / 3] });
  }
  const net8 = circleNetSpec(pts, circ8);
  GEOMETRIES.sphere8 = {
    title: 'Sphere from Eight Circles', sphereNet: net8, noOrigin: true, OUTER_XY: pts, INNER_XY: [], pairsXY: net8.arcPairs,
    camZ: 4.2, overlay: { centres: [[0, 0, 0]], axes: false }, look: { showSphere: true }
  };
}
/* ---- m4.1-m4.3: 13 spheres of radius 1 (one in the middle, 12 round it). Two spheres whose centres are less than 2 apart meet in a seam
   circle; three spheres meet in points (a point shared by four or more spheres is one point). The spheres are only an overlay.
   The network is: nodes = the triple points; each seam circle is cut at its nodes into curved strings (arcs of that seam circle). ---- */
function buildSphereNet(kind) {
  const PHI = (1 + Math.sqrt(5)) / 2;
  const RAW = [[0, 1, PHI], [0, 1, -PHI], [0, -1, PHI], [0, -1, -PHI], [1, PHI, 0], [1, -PHI, 0], [-1, PHI, 0], [-1, -PHI, 0], [PHI, 0, 1], [PHI, 0, -1], [-PHI, 0, 1], [-PHI, 0, -1]];
  const ROT = Math.atan2(1, PHI), CR = Math.cos(ROT), SR = Math.sin(ROT);
  const nrm = v => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
  const ico = RAW.map(v => nrm([v[0] * CR - v[1] * SR, v[0] * SR + v[1] * CR, v[2]]));
  let outer;
  if (kind === 'ico') outer = ico;
  else if (kind === 'ico1') outer = ico.map(v => v.map(x => x * Math.sin(2 * Math.PI / 5)));   // edge = 1, circumradius 0.9511
  else { outer = []; for (const a of [1, -1]) for (const b of [1, -1]) outer.push(nrm([a, b, 0]), nrm([a, 0, b]), nrm([0, a, b])); }   // cuboctahedron, edge = 1
  const c = [[0, 0, 0], ...outer];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const n = c.length, pairs = [], adj = Array.from({ length: n }, () => []);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const d = Math.hypot(...sub(c[j], c[i]));
    if (d < 2 - 1e-6) { pairs.push([i, j]); adj[i].push(j); adj[j].push(i); }
  }
  const seen = new Set(), pts = [];
  for (const [i, j] of pairs) {
    for (const k of adj[i].filter(k => k > j && adj[j].includes(k))) {
      const a = c[i], ab = sub(c[j], a), ac = sub(c[k], a), nr = cr(ab, ac), nn2 = dot(nr, nr);
      if (nn2 < 1e-18) continue;
      const aa = dot(ab, ab), cc = dot(ac, ac), nab = cr(nr, ab), acn = cr(ac, nr);
      const off = [0, 1, 2].map(q => (cc * nab[q] + aa * acn[q]) / (2 * nn2)), r2 = dot(off, off);
      if (r2 > 1 - 1e-9) continue;
      const h = Math.sqrt(Math.max(0, 1 - r2)), nl = Math.sqrt(nn2);
      for (const sg of (h > 1e-7 ? [1, -1] : [1])) {
        const q = [0, 1, 2].map(t => a[t] + off[t] + sg * h * nr[t] / nl);
        const key = q.map(x => Math.round(x * 1e5)).join(',');
        if (!seen.has(key)) { seen.add(key); pts.push(q); }
      }
    }
  }
  const circles = [];
  for (const [i, j] of pairs) {
    const a = c[i], b = c[j], d = Math.hypot(...sub(b, a)), ax = sub(b, a).map(x => x / d), rho = Math.sqrt(Math.max(0, 1 - d * d / 4));
    const m = [0, 1, 2].map(t => 0.5 * (a[t] + b[t]));
    const t0 = Math.abs(ax[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
    let u = cr(ax, t0); const ul = Math.hypot(...u); u = u.map(x => x / ul);
    const v = cr(ax, u);
    const on = [];
    pts.forEach((p, k) => { if (Math.abs(Math.hypot(...sub(p, a)) - 1) < 1e-6 && Math.abs(Math.hypot(...sub(p, b)) - 1) < 1e-6) { const r = sub(p, m); on.push([Math.atan2(dot(r, v), dot(r, u)), k]); } });
    on.sort((p, q) => p[0] - q[0]);
    if (on.length < 3) continue;
    const gaps = on.map((o, k) => { let gap = on[(k + 1) % on.length][0] - o[0]; if (gap <= 0) gap += 2 * Math.PI; return gap; });
    circles.push({ rho, nodes: on.map(o => o[1]), gaps });
  }
  return { centres: c, ...circleNetSpec(pts, circles) };
}
{
  const NET_DEFS = [
    ['sph13ico', 'ico', 'Icosahedron Spheres, Radius 1'],
    ['sph13ico1', 'ico1', 'Icosahedron Spheres, Edge 1'],
    ['sph13cubo', 'cubo', 'Cuboctahedron Spheres']
  ];
  for (const [key, kind, title] of NET_DEFS) {
    const net = buildSphereNet(kind);
    GEOMETRIES[key] = {
      title, sphereNet: net, noOrigin: true, OUTER_XY: [], INNER_XY: net.pts, pairsXY: net.arcPairs, camZ: 6.5,
      overlay: { centres: net.centres, axes: true }, look: { showSphere: true, showAxes: true }
    };
  }
}

/* ---- m7.x: platonic solids. Every solid is a network: its corners are points, its edges are strings, its faces are cells
   (the area law of a face resists shrinking, and the same law on the VOLUME of every closed solid holds it open like a ball; the switch 'Solids hold energy in' chooses faces + volume, faces only or volume only). m7.1 - m7.5 have their corners on the unit sphere.
   m7.6 is the nested compound of the 'Inner Solids' diagram: only the icosahedron's corners are on the unit sphere; the dodecahedron
   (from the chord crossings), five cubes, ten tetrahedra and five octahedra sit inside it. Where two strings cross at a corner of another
   solid the string is split there (as in the lattices), and corners that coincide are one point. ---- */
const POLY = (() => {
  class V3 {   // a small 3-vector (only what this block needs)
    constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
    clone() { return new V3(this.x, this.y, this.z); }
    add(o) { this.x += o.x; this.y += o.y; this.z += o.z; return this; }
    sub(o) { this.x -= o.x; this.y -= o.y; this.z -= o.z; return this; }
    multiplyScalar(k) { this.x *= k; this.y *= k; this.z *= k; return this; }
    divideScalar(k) { return this.multiplyScalar(1 / k); }
    dot(o) { return this.x * o.x + this.y * o.y + this.z * o.z; }
    cross(o) { return new V3(this.y * o.z - this.z * o.y, this.z * o.x - this.x * o.z, this.x * o.y - this.y * o.x); }
    length() { return Math.hypot(this.x, this.y, this.z); }
    normalize() { return this.divideScalar(this.length() || 1); }
    distanceToSquared(o) { const dx = this.x - o.x, dy = this.y - o.y, dz = this.z - o.z; return dx * dx + dy * dy + dz * dz; }
    distanceTo(o) { return Math.sqrt(this.distanceToSquared(o)); }
  }
  const PHI = (1 + Math.sqrt(5)) / 2;
  const RAW = [[0, 1, PHI], [0, 1, -PHI], [0, -1, PHI], [0, -1, -PHI], [1, PHI, 0], [1, -PHI, 0], [-1, PHI, 0], [-1, -PHI, 0], [PHI, 0, 1], [PHI, 0, -1], [-PHI, 0, 1], [-PHI, 0, -1]];
  const ROT = Math.atan2(1, PHI), CR = Math.cos(ROT), SR = Math.sin(ROT);
  const ico = RAW.map(v => { const x = v[0] * CR - v[1] * SR, y = v[0] * SR + v[1] * CR, l = Math.hypot(x, y, v[2]); return new V3(x / l, y / l, v[2] / l); });
  const dist = (a, b) => a.distanceTo(b);
  let dIco = Infinity;
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) dIco = Math.min(dIco, dist(ico[i], ico[j]));
  const icoEdges = [];
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) if (Math.abs(dist(ico[i], ico[j]) - dIco) < 1e-6) icoEdges.push([i, j]);
  const adj = Array.from({ length: 12 }, () => new Array(12).fill(false));
  for (const [i, j] of icoEdges) { adj[i][j] = adj[j][i] = true; }
  const icoFaces = [];
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) if (adj[i][j] && adj[j][k] && adj[i][k]) icoFaces.push([i, j, k]);
  // dodecahedron: the crossings of the ico's next-nearest chords
  const segInt = (p1, p2, p3, p4) => {
    const v1 = p2.clone().sub(p1), v2 = p4.clone().sub(p3), v3 = p1.clone().sub(p3);
    const a = v1.dot(v1), b = v1.dot(v2), c = v2.dot(v2), d = v1.dot(v3), e = v2.dot(v3), den = a * c - b * b;
    if (Math.abs(den) < 1e-12) return null;
    const t1 = (b * e - c * d) / den, t2 = (a * e - b * d) / den;
    if (t1 >= -0.001 && t1 <= 1.001 && t2 >= -0.001 && t2 <= 1.001) {
      const pA = p1.clone().add(v1.clone().multiplyScalar(Math.max(0, Math.min(1, t1)))), pB = p3.clone().add(v2.clone().multiplyScalar(Math.max(0, Math.min(1, t2))));
      if (pA.distanceTo(pB) < 0.001) return pA.add(pB).multiplyScalar(0.5);
    }
    return null;
  };
  const pairsAll = [];
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) pairsAll.push({ i, j, d: dist(ico[i], ico[j]) });
  const dists = [...new Set(pairsAll.map(p => p.d.toFixed(6)))].map(Number).sort((a, b) => a - b);
  const nextD = dists.find(d => d > dists[0] + 0.001 && d < 1.999);
  const nextPairs = pairsAll.filter(p => Math.abs(p.d - nextD) < 1e-6);
  const intMap = new Map();
  for (let a = 0; a < nextPairs.length; a++) for (let b = a + 1; b < nextPairs.length; b++) {
    const A = nextPairs[a], B = nextPairs[b];
    if (A.i === B.i || A.i === B.j || A.j === B.i || A.j === B.j) continue;
    const I = segInt(ico[A.i], ico[A.j], ico[B.i], ico[B.j]);
    if (!I || ico.some(v => v.distanceTo(I) < 0.01)) continue;
    const key = `${Math.round(I.x * 1000)},${Math.round(I.y * 1000)},${Math.round(I.z * 1000)}`;
    if (!intMap.has(key)) intMap.set(key, I.clone());
  }
  const dod = [...intMap.values()];
  let dDod = Infinity;
  for (let i = 0; i < dod.length; i++) for (let j = i + 1; j < dod.length; j++) dDod = Math.min(dDod, dist(dod[i], dod[j]));
  const dodEdges = [];
  for (let i = 0; i < dod.length; i++) for (let j = i + 1; j < dod.length; j++) if (Math.abs(dist(dod[i], dod[j]) - dDod) < 1e-6) dodEdges.push([i, j]);
  // pentagon faces: the five dodecahedron corners nearest each icosahedron corner direction, in order round that axis
  const dodFaces = ico.map(c => {
    const mx = Math.max(...dod.map(v => v.dot(c)));
    const f = dod.map((v, i) => ({ v, i })).filter(o => o.v.dot(c) > mx - 1e-6);
    const u = Math.abs(c.x) < 0.9 ? new V3(1, 0, 0) : new V3(0, 1, 0);
    const e1 = u.clone().sub(c.clone().multiplyScalar(u.dot(c))).normalize(), e2 = c.clone().cross(e1);
    return f.sort((p, q) => Math.atan2(p.v.dot(e2), p.v.dot(e1)) - Math.atan2(q.v.dot(e2), q.v.dot(e1))).map(o => o.i);
  });
  // cubes: the cubes whose corners are corners of the dodecahedron (cube edge = PHI x dodecahedron edge)
  const cubeE = [];
  for (let i = 0; i < dod.length; i++) for (let j = i + 1; j < dod.length; j++) if (Math.abs(dist(dod[i], dod[j]) - PHI * dDod) < 1e-4) cubeE.push([dod[i], dod[j]]);
  const nodes = [], idx = p => { let i = nodes.findIndex(q => q.distanceToSquared(p) < 1e-12); if (i < 0) { nodes.push(p); i = nodes.length - 1; } return i; };
  const pr = cubeE.map(e => [idx(e[0]), idx(e[1])]);
  const ek = (i, j) => (i < j ? i + '-' + j : j + '-' + i), hasE = new Set(pr.map(([i, j]) => ek(i, j)));
  const nb = nodes.map(() => []); pr.forEach(([i, j]) => { nb[i].push(j); nb[j].push(i); });
  const cubes = [], seen = new Set();
  for (let v = 0; v < nodes.length; v++) for (let x = 0; x < nb[v].length; x++) for (let y = x + 1; y < nb[v].length; y++) for (let z = y + 1; z < nb[v].length; z++) {
    const A = nodes[nb[v][x]].clone().sub(nodes[v]), B = nodes[nb[v][y]].clone().sub(nodes[v]), C = nodes[nb[v][z]].clone().sub(nodes[v]);
    if (Math.abs(A.dot(B)) > 1e-6 || Math.abs(A.dot(C)) > 1e-6 || Math.abs(B.dot(C)) > 1e-6) continue;
    const corner = [];
    for (let m = 0; m < 8; m++) {
      const q = nodes[v].clone(); if (m & 1) q.add(A); if (m & 2) q.add(B); if (m & 4) q.add(C);
      const i = nodes.findIndex(n => n.distanceTo(q) < 1e-6); if (i < 0) break; corner.push(i);
    }
    if (corner.length !== 8) continue;
    let ok = true;
    for (let m = 0; m < 8 && ok; m++) for (const bit of [1, 2, 4]) if (!(m & bit) && !hasE.has(ek(corner[m], corner[m | bit]))) ok = false;
    const ck = corner.slice().sort((a, b) => a - b).join(',');
    if (!ok || seen.has(ck)) continue;
    seen.add(ck); cubes.push(corner.map(i => nodes[i]));
  }
  // solids as { V: corners, E: [[i,j]], F: [[i,...]] } (corner lists in order round the face)
  const arr = v => [v.x, v.y, v.z];
  const cubeSolid = V => {
    const E = [], F = [];
    for (let m = 0; m < 8; m++) for (const bit of [1, 2, 4]) if (!(m & bit)) E.push([m, m | bit]);
    for (const b of [1, 2, 4]) { const [o1, o2] = [1, 2, 4].filter(x => x !== b); for (const base of [0, b]) F.push([base, base | o1, base | o1 | o2, base | o2]); }
    return { V, E, F };
  };
  const par = m => (m & 1) ^ ((m >> 1) & 1) ^ ((m >> 2) & 1);
  const tetSolid = (V, p) => {
    const ids = [0, 1, 2, 3, 4, 5, 6, 7].filter(m => par(m) === p), E = [], F = [];
    for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) E.push([ids[a], ids[b]]);
    for (let a = 0; a < 4; a++) F.push(ids.filter((_, k) => k !== a));
    return { V, E, F };
  };
  const octSolid = V => {   // corners at the face centres of a cube
    const C = [];
    for (const b of [1, 2, 4]) for (const val of [0, 1]) {
      const f = V.filter((_, m) => (((m & b) !== 0) ? 1 : 0) === val);
      C.push(f.reduce((acc, v) => acc.add(v.clone()), new V3()).divideScalar(f.length));
    }
    const anti = (i, j) => (i >> 1) === (j >> 1), E = [], F = [];
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) if (!anti(i, j)) E.push([i, j]);
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) for (let k = j + 1; k < 6; k++) if (!anti(i, j) && !anti(j, k) && !anti(i, k)) F.push([i, j, k]);
    return { V: C, E, F };
  };
  const scaleTo1 = S => { const k = 1 / S.V[0].length(); return { ...S, V: S.V.map(v => v.clone().multiplyScalar(k)) }; };
  // turn a list of solids into one network: pts, pairs (as point arrays), faces (indices into pts)
  function network(solids) {
    const pts = [], at = p => pts.findIndex(q => Math.abs(q[0] - p[0]) < 1e-6 && Math.abs(q[1] - p[1]) < 1e-6 && Math.abs(q[2] - p[2]) < 1e-6);
    const add = p => { let i = at(p); if (i < 0) { pts.push(p); i = pts.length - 1; } return i; };
    for (const S of solids) S.V.forEach(v => add(arr(v)));
    const chain = (a, b) => {   // a -> b with every point strictly between them, in order
      const A = pts[a], B = pts[b], d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2], on = [];
      pts.forEach((P, k) => {
        if (k === a || k === b) return;
        const t = ((P[0] - A[0]) * d[0] + (P[1] - A[1]) * d[1] + (P[2] - A[2]) * d[2]) / l2;
        if (t <= 1e-9 || t >= 1 - 1e-9) return;
        const q = [A[0] + t * d[0] - P[0], A[1] + t * d[1] - P[1], A[2] + t * d[2] - P[2]];
        if (q[0] * q[0] + q[1] * q[1] + q[2] * q[2] < 1e-12) on.push([t, k]);
      });
      return [a, ...on.sort((u, v) => u[0] - v[0]).map(o => o[1]), b];
    };
    const seen = new Set(), pairs = [], faces = [], faceKey = new Map(), solidList = [];
    const pushPair = (i, j) => { const k = i < j ? i + '-' + j : j + '-' + i; if (!seen.has(k)) { seen.add(k); pairs.push([pts[i], pts[j]]); } };
    for (const S of solids) {
      const id = S.V.map(v => at(arr(v)));
      for (const [i, j] of S.E) { const c = chain(id[i], id[j]); for (let k = 0; k + 1 < c.length; k++) pushPair(c[k], c[k + 1]); }
      // every solid keeps the list of its faces: { f: index into faces, apex: the point the volume triangles start from (-1 = the average of the face's corners), s: +1/-1 so that the face is oriented outward }
      const sc = [0, 1, 2].map(a => S.V.reduce((t, v) => t + arr(v)[a], 0) / S.V.length), mine = [];
      S.F.forEach((f, fi) => {
        const loop = [];
        for (let k = 0; k < f.length; k++) { const c = chain(id[f[k]], id[f[(k + 1) % f.length]]); loop.push(...c.slice(0, -1)); }
        const key = loop.slice().sort((a, b) => a - b).join(',');   // a face shared by two solids is ONE cell (its area energy is counted once)
        let fx = faceKey.get(key);
        if (fx === undefined) { fx = faces.length; faceKey.set(key, fx); faces.push(loop); }
        let w = [0, 0, 0], cc = [0, 0, 0];
        for (let k = 0; k < loop.length; k++) {
          const p = pts[loop[k]], q = pts[loop[(k + 1) % loop.length]];
          w[0] += p[1] * q[2] - p[2] * q[1]; w[1] += p[2] * q[0] - p[0] * q[2]; w[2] += p[0] * q[1] - p[1] * q[0];
          for (let a = 0; a < 3; a++) cc[a] += p[a] / loop.length;
        }
        const out = w[0] * (cc[0] - sc[0]) + w[1] * (cc[1] - sc[1]) + w[2] * (cc[2] - sc[2]);
        mine.push({ f: fx, apex: S.apex ? at(arr(S.apex[fi])) : -1, s: out >= 0 ? 1 : -1 });
      });
      if (mine.length) solidList.push(mine);
    }
    return { pts, pairs, faces, solids: solidList };
  }
  const icoS = { V: ico, E: icoEdges, F: icoFaces }, dodS = { V: dod, E: dodEdges, F: dodFaces };
  const cube0 = cubeSolid(cubes[0]);
  const icoChords = { V: ico, E: pairsAll.filter(p => Math.abs(p.d - PHI * dIco) < 1e-6).map(p => [p.i, p.j]), F: [] };
  const coreOf = V => ({ V: [new V3(0, 0, 0), ...V], E: V.map((_, i) => [0, i + 1]), F: [] });   // core lines: the centre joined to every corner
  const icoCore = coreOf(ico);
  // ---- m7.5: five octahedra, all with circumradius 1, centred on the origin. Their 30 corners are the 30 two-fold-axis points of an icosahedron
  // (the midpoints of its 30 edges, pushed out to radius 1: the corners of an icosidodecahedron). The 15 axes through them split into 5 sets of three
  // mutually perpendicular axes; each set is one octahedron. Every point where two edges of DIFFERENT octahedra cross inside both edges is a node.
  const OCT5 = (() => {
    const nrm3 = v => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
    const dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sb = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], ln = a => Math.hypot(a[0], a[1], a[2]);
    const IV = [];
    for (const a of [1, -1]) for (const b of [1, -1]) IV.push([0, a, b * PHI], [a, b * PHI, 0], [b * PHI, 0, a]);
    const mids = [];
    for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) if (Math.abs(ln(sb(IV[i], IV[j])) - 2) < 1e-9) mids.push(nrm3([IV[i][0] + IV[j][0], IV[i][1] + IV[j][1], IV[i][2] + IV[j][2]]));
    const axes = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];   // the first octahedron stays on the x, y and z axes
    for (const m of mids) if (!axes.some(a => Math.abs(Math.abs(dt(a, m)) - 1) < 1e-9)) axes.push(m);
    const perp = (i, j) => Math.abs(dt(axes[i], axes[j])) < 1e-9;
    const split = (used, groups) => {
      if (groups.length === 5) return groups;
      let f = 0; while (used.has(f)) f++;
      for (let j = f + 1; j < axes.length; j++) if (!used.has(j) && perp(f, j))
        for (let k = j + 1; k < axes.length; k++) if (!used.has(k) && perp(f, k) && perp(j, k)) {
          const r = split(new Set([...used, f, j, k]), [...groups, [f, j, k]]); if (r) return r;
        }
      return null;
    };
    const trip = split(new Set(), []);
    const sol = trip.map(g => { const V = g.flatMap(i => [new V3(...axes[i]), new V3(...axes[i].map(x => -x))]), o = octSolid(V); return { V, E: o.E, F: o.F }; });
    const EDG = [];
    sol.forEach((S, o) => S.E.forEach(([i, j]) => EDG.push({ o, a: arr(S.V[i]), b: arr(S.V[j]) })));
    const X = [];
    for (let p = 0; p < EDG.length; p++) for (let q = p + 1; q < EDG.length; q++) {
      if (EDG[p].o === EDG[q].o) continue;
      const d1 = sb(EDG[p].b, EDG[p].a), d2 = sb(EDG[q].b, EDG[q].a), w = sb(EDG[q].a, EDG[p].a);
      const A = dt(d1, d1), B = dt(d1, d2), C = dt(d2, d2), D = dt(d1, w), Ee = dt(d2, w), den = A * C - B * B;
      if (Math.abs(den) < 1e-12) continue;
      const t = (D * C - B * Ee) / den, u = (B * D - A * Ee) / den, e = 1e-7;
      if (t <= e || t >= 1 - e || u <= e || u >= 1 - e) continue;
      const P = [0, 1, 2].map(k => EDG[p].a[k] + t * d1[k]), Q = [0, 1, 2].map(k => EDG[q].a[k] + u * d2[k]);
      if (ln(sb(P, Q)) > 1e-7) continue;
      if (!X.some(x => ln(sb(x, P)) < 1e-6)) X.push(P);
    }
    const perpOK = trip.every(g => g.every((a, i) => g.every((b, j) => i === j || perp(a, b))));
    return { solids: [{ V: X.map(x => new V3(...x)), E: [], F: [] }, ...sol], X, edges: EDG.length, octs: sol.length, corners: sol.length * 6, perpOK, icosidodecahedron: mids.length };
  })();
  // m7.1: the icosahedron with a point at the middle of every edge (2-fold axis) and at the middle of every face (3-fold axis), and strings from each face
  // middle to the three corners and the three edge middles of its face: 12 + 30 + 20 = 62 points, 60 + 60 + 60 = 180 strings (the strings of a disdyakis triacontahedron).
  // The start is the plain icosahedron (the extra points lie flat on its edges and faces); the buttons reshape it into the other solids.
  const ico12Extra = (() => {
    const mid = new Map(), mids = [], centres = [], E = [];
    const mk = (i, j) => { const k = i < j ? i + '-' + j : j + '-' + i; if (!mid.has(k)) { mid.set(k, mids.length); mids.push(ico[i].clone().add(ico[j]).multiplyScalar(0.5)); } return mid.get(k); };
    icoFaces.forEach(([i, j, k]) => mk(i, j) + mk(j, k) + mk(i, k));
    icoFaces.forEach(([i, j, k]) => centres.push(ico[i].clone().add(ico[j]).add(ico[k]).multiplyScalar(1 / 3)));
    const V = [...ico, ...mids, ...centres], M0 = 12, C0 = 12 + mids.length;
    icoFaces.forEach(([i, j, k], f) => { for (const c of [i, j, k]) E.push([C0 + f, c]); for (const [a, b] of [[i, j], [j, k], [i, k]]) E.push([C0 + f, M0 + mk(a, b)]); });
    return { V, E, F: [] };
  })();
  const icoS12 = { V: ico, E: icoEdges, F: icoFaces, apex: ico12Extra.V.slice(12 + 30) };   // m7.1: the volume triangles of face f start from its own middle point
  // ---- m7.3 / m7.4: the compounds of five cubes and five tetrahedra (all corners are the 20 corners of the dodecahedron, on the unit sphere) ----
  const crossNodes = solids => {   // every point where two edges of DIFFERENT solids cross inside both edges
    const sb = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], ln = a => Math.hypot(a[0], a[1], a[2]);
    const EDG = []; solids.forEach((S, o) => S.E.forEach(([i, j]) => EDG.push({ o, a: arr(S.V[i]), b: arr(S.V[j]) })));
    const X = [];
    for (let p = 0; p < EDG.length; p++) for (let q = p + 1; q < EDG.length; q++) {
      if (EDG[p].o === EDG[q].o) continue;
      const d1 = sb(EDG[p].b, EDG[p].a), d2 = sb(EDG[q].b, EDG[q].a), w = sb(EDG[q].a, EDG[p].a);
      const A = dt(d1, d1), B = dt(d1, d2), C = dt(d2, d2), D = dt(d1, w), Ee = dt(d2, w), den = A * C - B * B;
      if (Math.abs(den) < 1e-12) continue;
      const t = (D * C - B * Ee) / den, u = (B * D - A * Ee) / den, e = 1e-7;
      if (t <= e || t >= 1 - e || u <= e || u >= 1 - e) continue;
      const P = [0, 1, 2].map(k => EDG[p].a[k] + t * d1[k]), Q = [0, 1, 2].map(k => EDG[q].a[k] + u * d2[k]);
      if (ln(sb(P, Q)) > 1e-7) continue;
      if (!X.some(x => ln(sb(x, P)) < 1e-6)) X.push(P);
    }
    return X;
  };
  const uniqV = list => { const r = []; for (const v of list) if (!r.some(o => o.distanceTo(v) < 1e-6)) r.push(v); return r; };
  const cubes5 = cubes.map(V => scaleTo1(cubeSolid(V)));
  const tet4 = (V, p) => {   // one tetrahedron of a cube: only its own 4 corners
    const ids = [0, 1, 2, 3, 4, 5, 6, 7].filter(m => par(m) === p), E = [], F = [];
    for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) E.push([a, b]);
    for (let a = 0; a < 4; a++) F.push([0, 1, 2, 3].filter(k => k !== a));
    return { V: ids.map(m => V[m]), E, F };
  };
  const tets5 = cubes.flatMap(V => [scaleTo1(tet4(V, 0)), scaleTo1(tet4(V, 1))]);   // both tetrahedra of every cube: ten tetrahedra (five star tetrahedra); every corner belongs to two of them
  const crossSolid = list => ({ V: crossNodes(list).map(x => new V3(...x)), E: [], F: [] });
  const sets = {
    ico12: [icoS12, ico12Extra],
    dod20: [scaleTo1(dodS)],
    hex8: [crossSolid(cubes5), ...cubes5],   // m7.3: five cubes, every crossing of two edges is a point
    stella8: [crossSolid(tets5), ...tets5],   // m7.4: ten tetrahedra (five star tetrahedra), every crossing of two edges is a point
    oct6: OCT5.solids,   // the octahedron compound (m7.5): 5 octahedra on the unit sphere with every crossing a node
    // the icosahedron's chords (next-nearest corners) and core lines (centre to every corner) are strings too
    // core lines to the corners of every solid: icosahedron (12), dodecahedron (20, which are also the cube and tetrahedron corners) and the octahedra (30)
    compound: [icoS, icoChords, icoCore, coreOf(dod), coreOf(cubes.flatMap(V => octSolid(V).V)), dodS, ...cubes.flatMap(V => [cubeSolid(V), tetSolid(V, 0), tetSolid(V, 1), octSolid(V)])]
  };
  const out = {};
  for (const [k, v] of Object.entries(sets)) out[k] = network(v);
  // the corners of the platonic solids of each model (anchors sit on these), and builders that add the optional core lines
  const dod1 = scaleTo1(dodS);
  const CORNERS = { ico12: ico, dod20: dod1.V, hex8: uniqV(cubes5.flatMap(S => S.V)), stella8: uniqV(tets5.flatMap(S => S.V)), oct6: uniqV(OCT5.solids.slice(1).flatMap(S => S.V)), compound: ico };
  for (const k of Object.keys(sets)) {
    out[k].corners = CORNERS[k].map(arr);
    out[k].build = (core) => core ? network([...sets[k], coreOf(CORNERS[k])]) : out[k];
  }
  {
    const N = out.oct6, ln = a => Math.hypot(a[0], a[1], a[2]), kind = p => Math.abs(ln(p) - 1) < 1e-6 ? 'c' : (ln(p) > 0.75 ? 't' : 'f');   // corner, 3-fold crossing (0.7746), 5-fold crossing (0.7265)
    // groups, one bit each: 1 = octahedron compound (every string), 2 = pentakis dodecahedron (inside chords), 4 = deltoidal hexecontahedron (outside sections)
    N.groups = N.pairs.map(([p, q]) => (kind(p) !== 'c' && kind(q) !== 'c') ? 1 | 2 : 1 | 4);
    const T3 = N.pts.filter(p => kind(p) === 't'), dd = (p, q) => ln([p[0] - q[0], p[1] - q[1], p[2] - q[2]]);
    let dmin = Infinity; for (let i = 0; i < T3.length; i++) for (let j = i + 1; j < T3.length; j++) dmin = Math.min(dmin, dd(T3[i], T3[j]));
    N.extra = [];   // the 30 edges of the dodecahedron on the 20 three-fold crossings: optional extra strings (they are not part of the compound)
    for (let i = 0; i < T3.length; i++) for (let j = i + 1; j < T3.length; j++) if (Math.abs(dd(T3[i], T3[j]) - dmin) < 1e-6) N.extra.push([T3[i], T3[j]]);
    const cnt = { c: 0, t: 0, f: 0 }; N.pts.forEach(p => cnt[kind(p)]++);
    const dup = N.pts.some((p, i) => N.pts.some((q, j) => j > i && dd(p, q) < 1e-6));
    const deg = new Map(N.pts.map(p => [p, 0])); N.pairs.forEach(([p, q]) => { deg.set(p, deg.get(p) + 1); deg.set(q, deg.get(q) + 1); });
    const degOf = k => [...new Set(N.pts.filter(p => kind(p) === k).map(p => deg.get(p)))].join(',');
    const sec = { c3: [], c5: [], chord: [] };
    N.pairs.forEach(([p, q]) => { const a = [kind(p), kind(q)].sort().join(''); (a === 'ft' ? sec.chord : a.includes('t') ? sec.c3 : sec.c5).push(dd(p, q)); });
    const rg = a => a.length ? [+Math.min(...a).toFixed(4), +Math.max(...a).toFixed(4), a.length] : [];
    const sumPath = (sec.c3.length && sec.c5.length && sec.chord.length) ? +(sec.c3[0] + sec.chord[0] + sec.c5[0]).toFixed(4) : null;
    N.report = { octahedra: OCT5.octs, corners: OCT5.corners, icosidodecahedronPoints: OCT5.icosidodecahedron, axesMutuallyPerpendicular: OCT5.perpOK, fullEdges: OCT5.edges,
      crossings: OCT5.X.length, nodes: N.pts.length, strings: N.pairs.length, cornerNodes: cnt.c, threeFoldNodes: cnt.t, fiveFoldNodes: cnt.f, duplicateNodes: dup,
      stringsPerCorner: degOf('c'), stringsPerThreeFold: degOf('t'), stringsPerFiveFold: degOf('f'),
      sectionCornerToThreeFold: rg(sec.c3), sectionInsideChord: rg(sec.chord), sectionCornerToFiveFold: rg(sec.c5), sectionsAddUpTo: sumPath,
      extraDodecahedronStrings: N.extra.length, stringsInCompound: N.groups.filter(g => g & 1).length, stringsInPentakis: N.groups.filter(g => g & 2).length, stringsInDeltoidal: N.groups.filter(g => g & 4).length,
      cells: N.faces.length };
    console.log('m7.5 octahedron compound:', JSON.stringify(N.report));
    // the 30 dodecahedron strings are always part of the structure (they complete the pentakis dodecahedron): 180 + 30 = 210 strings
    N.build = (core, extra) => {   // optional core lines (centre to the 30 corners) and the optional 30 dodecahedron strings
      const net = core ? network([...OCT5.solids, coreOf(CORNERS.oct6)]) : { pts: N.pts, pairs: N.pairs.slice(), faces: N.faces, solids: N.solids };
      const groups = net.pairs.map(([p, q]) => (ln(p) < 1e-9 || ln(q) < 1e-9) ? 8 : (kind(p) !== 'c' && kind(q) !== 'c') ? 3 : 5);
      if (extra) { net.pairs.push(...N.extra); groups.push(...N.extra.map(() => 2)); }
      return { pts: net.pts, pairs: net.pairs, faces: net.faces, solids: net.solids, groups };
    };
  }
  out.counts = { dod: dod.length, dodEdges: dodEdges.length, cubes: cubes.length };
  return out;
})();
{
  const defs = { ico12: 'Icosahedron', dod20: 'Dodecahedron', hex8: 'Hexahedron Compound', stella8: 'Tetrahedron Compound', oct6: 'Octahedron Compound', compound: 'Platonic Compound' };
  for (const [k, title] of Object.entries(defs)) {
    const N = POLY[k];
    GEOMETRIES[k] = { title, noOrigin: true, OUTER_XY: [], INNER_XY: N.pts, pairsXY: N.pairs, faces: N.faces, solids: N.solids,
                      overlay: { centres: [[0, 0, 0]], axes: true }, camZ: 4.2, tiny: true, groups: N.groups, startSolids: (k === 'ico12' || k === 'oct6') ? k : undefined,
                      build: N.build, coreOK: ['ico12', 'stella8', 'oct6'].includes(k), extraOK: k === 'oct6', anchors3: N.corners };
  }
}

// Lattices: two anchors at every outer corner (the corners of the convex hull of the outer points): one step OUT from the corner by the
// anchor offset, and half a unit to either side.
function hullCorners(P) {
  const p = P.map(q => [q[0], q[1]]).sort((u, v) => u[0] - v[0] || u[1] - v[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 1e-9) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 1e-9) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
for (const k of ['hex25', 'pent21', 'dec21']) {
  const G = GEOMETRIES[k];
  G.camZ = 4.2;
  G.zAnchor = true;   // may have two anchors on the +z axis, joined to the centre point
  G.ANCHORS = [];
  for (const c of hullCorners(G.OUTER_XY)) {
    const l = Math.hypot(c[0], c[1]), u = [c[0] / l, c[1] / l], t = [-u[1], u[0]];
    for (const sd of [-1, 1]) G.ANCHORS.push({ corner: c, out: u, side: [0.5 * sd * t[0], 0.5 * sd * t[1]] });
  }
}
// each model: is it flat (all points on z = 0)? Flat models stay flat unless 'Allow 3D motion' is on; 3D models are always free in 3D.
const MODEL_LABELS = {
  line1: ['m1.1', 'Line (1 segment)', 'One unit segment on the x axis, two anchors at each end.'],
  line100: ['m1.2', 'Line (100 segments)', 'A chain of 100 unit segments, two anchors at each end.'],
  line1000: ['m1.3', 'Line (1,000 segments)', 'A chain of 1,000 unit segments, two anchors at each end.'],
  loop1: ['m2.1', 'Loop (1 segment circle)', 'One string closed on itself. The only motion is its radius.'],
  ring100: ['m2.2', 'Circuit (100 segment circle)', '100 points on a circle, joined in a cycle.'],
  ring7: ['m2.3', 'Seven circuits (electron shells)', 'Seven concentric circuits with 2, 8, 18, 32, 32, 18, 8 points. Each circuit is its own cell. Ring 1 (2 points) is two curved strings (a lens).'],
  sphere6: ['m3.1', 'Sphere from 3 circles', 'Six points on the axes and three circles of four curved strings.'],
  sphere8: ['m3.2', 'Sphere from 8 circles', 'The same six points with eight circles of three curved strings.'],
  sph13ico: ['m4.1', 'Icosahedron spheres, radius = 1', 'Seam circles of 13 spheres (icosahedron at distance 1); the spheres are only an overlay.'],
  sph13ico1: ['m4.2', 'Icosahedron spheres, edge = 1', 'Seam circles of 13 spheres (icosahedron with edge 1).'],
  sph13cubo: ['m4.3', 'Cuboctahedron spheres', 'Seam circles of 13 spheres (cuboctahedron with edge 1).'],
  tri3: ['m5.1', 'Triangle (3 points)', 'Three points and three strings.'],
  tri7: ['m5.2', 'Triangle with centre (7 points)', 'Corners, side midpoints and the centre; 12 strings, 6 cells.'],
  hex25: ['m6.1', 'Hexagon', 'Planar lattice built from a hexagon; two anchors at every corner.'],
  pent21: ['m6.2', 'Pentagon', 'Planar lattice built from a pentagon; two anchors at every corner.'],
  dec21: ['m6.3', 'Decagon', 'Planar lattice built from a decagon; two anchors at every corner.'],
  ico12: ['m7.1', 'Icosahedron', '12 corners on the unit sphere, plus a point on the middle of every edge (30) and every face (20): 62 points, 180 strings, 20 triangular faces (cells). Buttons reshape it into the icosahedron, rhombic triacontahedron, triakis icosahedron or disdyakis triacontahedron.'],
  dod20: ['m7.2', 'Dodecahedron', '20 corners on the unit sphere, 30 strings, 12 pentagonal faces (cells).'],
  hex8: ['m7.3', 'Hexahedron compound', 'Five cubes (the 20 corners of a dodecahedron on the unit sphere, 60 edges); every crossing of two edges is a point, and every edge is split there. Square faces are the cells.'],
  stella8: ['m7.4', 'Tetrahedron compound', 'Ten tetrahedra (five star tetrahedra: both tetrahedra of each of the five cubes; the 20 corners of a dodecahedron on the unit sphere, 60 edges); every crossing of two edges is a point, and every edge is split there. Triangular faces are the cells.'],
  oct6: ['m7.5', 'Octahedron compound', 'Five octahedra (corners on the unit sphere, 60 edges); every crossing of two edges is a point: 62 points, 210 strings (180 of the compound + 30 dodecahedron strings; a switch in Model Settings removes or restores these 30), 40 triangular faces (cells). Inside the network: the pentakis dodecahedron (inside chords + dodecahedron strings) and the deltoidal hexecontahedron (outside sections). The buttons under the model selection set the starting geometry.'],
  compound: ['m7.6', 'Platonic compound', 'The nested compound: the icosahedron (with its chords) on the unit sphere, with the dodecahedron, five cubes, ten tetrahedra and five octahedra inside it; core lines from the centre to the corners of the icosahedron, dodecahedron and octahedra. Strings are split where they cross a corner of another solid.']
};
for (const [key, G] of Object.entries(GEOMETRIES)) {
  G.flat = [...G.OUTER_XY, ...G.INNER_XY].every(q => !q[2]);
  G.label = MODEL_LABELS[key];
}
const GEOMETRY_KEYS = Object.keys(GEOMETRIES);
let selectedVersion = 'line100';
// Anchors on/off is a setting that decides how the graph is BUILT, so it is read before the model is built
// (switching it reloads the page, like switching the model; the setting is remembered).
const readFlag = (key, dflt) => {
  try {
    const q = new URLSearchParams(window.location.search);
    if (q.has(key)) return q.get(key) === 'true';
    const o = JSON.parse(sessionStorage.getItem('planck2DSettings') || 'null');
    if (o && typeof o[key] === 'boolean') return o[key];
  } catch (e) {}
  return dflt;
};
const ANCHORS_ON = readFlag('anchorsOn', true);
const ZANCHORS_ON = readFlag('zAnchorsOn', true);
const DODEDGES_ON = readFlag('dodEdgesOn', true);   // m7.5: the 30 dodecahedron strings between neighbouring 3-fold points; rebuilds the model
const CORE_ON = readFlag('coreLinesOn', false);    // m7.1, m7.4, m7.5: core lines (the centre point joined to every corner); rebuilds the model
//   // the two anchors on the z axis (lattices); also rebuilds the model
try {
  const stored = sessionStorage.getItem('planck2DGeometryVersion');
  const g = new URLSearchParams(window.location.search).get('geometry');
  if (GEOMETRY_KEYS.includes(stored)) selectedVersion = stored;
  else if (GEOMETRY_KEYS.includes(g)) selectedVersion = g;
} catch (e) {
  const g = new URLSearchParams(window.location.search).get('geometry');
  if (GEOMETRY_KEYS.includes(g)) selectedVersion = g;
}
const GEO = GEOMETRIES[selectedVersion];
if (GEO.build) {   // the optional strings of the polyhedra
  const v = GEO.build(CORE_ON && GEO.coreOK, DODEDGES_ON && GEO.extraOK);
  GEO.INNER_XY = v.pts; GEO.pairsXY = v.pairs; GEO.faces = v.faces; if (v.solids) GEO.solids = v.solids; if (v.groups) GEO.groups = v.groups;
}
// extra strings belong to the pentakis dodecahedron only
const INNER_XY = GEO.INNER_XY;
const OUTER_XY = GEO.OUTER_XY;
const ANCH = ANCHORS_ON ? (GEO.ANCHORS || []) : [];                       // the anchors this build has
const ZANCH = (ZANCHORS_ON && GEO.zAnchor) ? [{ s: 1, y: 1 }, { s: 1, y: -1 }] : [];   // z anchors: (0, +1, z) and (0, -1, z), like the corner anchors but on the z axis; z = s * offset                 // z anchors: (0, 0, z) and (0, 0, 2z), both on the +z side, each joined to the centre point
// m7.x: one anchor per corner of the platonic solids, straight out from the centre (distance = the anchor distance slider, 1 at the start)
const ANCH3 = ANCHORS_ON ? (GEO.anchors3 || []).map(c => { const r = Math.hypot(c[0], c[1], c[2]); return { corner: c, dir: [c[0] / r, c[1] / r, c[2] / r] }; }) : [];
const ANCH_XY = ANCH.map(a => anchorPos(a, 1.0));                         // where they are first built (the offset slider moves them)
document.title = GEO.title + ' · Primal Tension v6.0';
camera.position.set(0, 0, GEO.camZ);
camera.lookAt(0, 0, 0);
controls.target.set(0, 0, 0);
controls.update();
const sphereGeom = new THREE.CircleGeometry(1.0, 96);
const sphere = new THREE.Mesh(
  sphereGeom,
  new THREE.MeshBasicMaterial({ color: 0xff7ab8, transparent: true, opacity: 0.12, side: THREE.DoubleSide })
);
scene.add(sphere);
sphere.add(new THREE.LineSegments(
  new THREE.EdgesGeometry(sphereGeom),
  new THREE.LineBasicMaterial({ color: 0xff7ab8, transparent: true, opacity: 0.6 })
));
const centerLabelDiv = document.createElement('div');
centerLabelDiv.textContent = 'O';
centerLabelDiv.className = 'point-label centre-label' + (GEO.chain || GEO.tiny ? ' tiny' : '');
const centerLabel = new CSS2DObject(centerLabelDiv);
centerLabel.position.set(0, 0, 0);
scene.add(centerLabel);
const intersectionPoints = INNER_XY.map(([x, y, z]) => new THREE.Vector3(x, y, z || 0));
const basePositions = OUTER_XY.map(([x, y, z]) => new THREE.Vector3(x, y, z || 0));
const positions = basePositions;
const outerGroup = new THREE.Group();
const intersectionGroup = new THREE.Group();
scene.add(outerGroup, intersectionGroup);
function makeLabel(pos, text, extra, group) {
  const div = document.createElement('div');
  div.textContent = text;
  div.className = 'point-label' + extra;
  const label = new CSS2DObject(div);
  label.position.copy(pos);
  group.add(label);
}
intersectionPoints.forEach((p, i) => makeLabel(p, String(i + 1), (GEO.chain || GEO.tiny) ? ' tiny' : ' intersection-label', intersectionGroup));
positions.forEach((p, i) => makeLabel(p, String(intersectionPoints.length + i + 1), (GEO.chain || GEO.tiny) ? ' tiny' : '', outerGroup));
const anchorPoints = GEO.chain ? ANCH_XY.map(([x, y]) => new THREE.Vector3(x, y, 0)) : [];   // lines build their anchors with the chain; lattices add theirs afterwards

const linesGroup = new THREE.Group();
scene.add(linesGroup);
const origin = new THREE.Vector3(0, 0, 0);
function addLine(p1, p2, returnLine = false) {
  const geom = new THREE.BufferGeometry().setFromPoints([p1, p2]);
  const line = new THREE.Line(geom, new THREE.LineBasicMaterial({ color: 0xffffff }));
  line.frustumCulled = false; // string vertices move every frame; the cached bounding sphere would go stale
  linesGroup.add(line);
  if (returnLine) return line;
}

// -----------------------------------------------------------------
// STRING CONSTRUCTION
//   Lines, loops, triangles and the circle networks list their strings explicitly. The lattices (m6.x) use:
//   1. All points: origin + outer + inner, deduped at 1e-6.
//   2. Every pair is a candidate string.
//   3. A candidate is dropped iff some other point is strictly between
//      (perpendicular distance < 1e-6, projection t strictly inside).
//      The sub-segments are separate candidate pairs, so no explicit
//      split step is needed — dropping the parent is the split.
//   4. Strings with the same two endpoints are one string (i < j loop).
// -----------------------------------------------------------------
const rawPoints = [...(GEO.noOrigin ? [] : [origin]), ...positions, ...intersectionPoints, ...anchorPoints];
const dedupedPoints = [];
const dedupedKeySeen = new Set();
for (const p of rawPoints) {
  const k = `${Math.round(p.x * 1e6)},${Math.round(p.y * 1e6)},${Math.round(p.z * 1e6)}`;
  if (!dedupedKeySeen.has(k)) {
    dedupedKeySeen.add(k);
    dedupedPoints.push(p.clone());
  }
}

function isStrictlyBetween(P, A, B) {
  const abx = B.x - A.x, aby = B.y - A.y, abz = B.z - A.z;
  const apx = P.x - A.x, apy = P.y - A.y, apz = P.z - A.z;
  const ab2 = abx*abx + aby*aby + abz*abz;
  if (ab2 < 1e-20) return false;
  const t = (apx*abx + apy*aby + apz*abz) / ab2;
  if (t <= 1e-9 || t >= 1 - 1e-9) return false;
  const projx = A.x + t*abx, projy = A.y + t*aby, projz = A.z + t*abz;
  const dx = P.x - projx, dy = P.y - projy, dz = P.z - projz;
  return (dx*dx + dy*dy + dz*dz) < 1e-12;
}

let Np = 0;
const stringPairs = [];
if (GEO.chain) {
  // Line: consecutive chain points are joined; each anchor is joined to its nearest end point.
  const idxAt = (x, y) => dedupedPoints.findIndex(p => Math.abs(p.x - x) < 1e-6 && Math.abs(p.y - y) < 1e-6);
  for (let i = 0; i < GEO.chain.segments; i++)
    stringPairs.push([idxAt(GEO.chain.x0 + i, 0), idxAt(GEO.chain.x0 + i + 1, 0)]);
  ANCH.forEach((a, i) => stringPairs.push([idxAt(ANCH_XY[i][0], ANCH_XY[i][1]), idxAt(a.corner[0], a.corner[1])]));
  Np = dedupedPoints.length;
} else if (GEO.pairsXY) {
  // Explicit list of strings (loops and triangles), given by the coordinates of their two ends.
  const idxAt = (q) => dedupedPoints.findIndex(p => Math.abs(p.x - q[0]) < 1e-6 && Math.abs(p.y - q[1]) < 1e-6 && Math.abs(p.z - (q[2] || 0)) < 1e-6);
  for (const [q1, q2] of GEO.pairsXY) stringPairs.push([idxAt(q1), idxAt(q2)]);
  Np = dedupedPoints.length;
} else {
  // 2D: every crossing of two strings becomes a node, and strings are split there.
  const Np0 = dedupedPoints.length;
  const baseStrings = [];
  for (let i = 0; i < Np0; i++) for (let j = i + 1; j < Np0; j++) {
    let blocked = false;
    for (let k = 0; k < Np0 && !blocked; k++)
      if (k !== i && k !== j && isStrictlyBetween(dedupedPoints[k], dedupedPoints[i], dedupedPoints[j])) blocked = true;
    if (!blocked) baseStrings.push([i, j]);
  }
  const crossKeys = new Set(dedupedPoints.map(p => `${Math.round(p.x*1e5)},${Math.round(p.y*1e5)}`));
  for (let a = 0; a < baseStrings.length; a++) {
    const [i1, j1] = baseStrings[a]; const A = dedupedPoints[i1], B = dedupedPoints[j1];
    for (let b = a + 1; b < baseStrings.length; b++) {
      const [i2, j2] = baseStrings[b];
      if (i1 === i2 || i1 === j2 || j1 === i2 || j1 === j2) continue;
      const C = dedupedPoints[i2], D = dedupedPoints[j2];
      const den = (B.x-A.x)*(D.y-C.y) - (B.y-A.y)*(D.x-C.x);
      if (Math.abs(den) < 1e-12) continue;
      const s = ((C.x-A.x)*(D.y-C.y) - (C.y-A.y)*(D.x-C.x)) / den;
      const t = ((C.x-A.x)*(B.y-A.y) - (C.y-A.y)*(B.x-A.x)) / den;
      if (s > 1e-9 && s < 1-1e-9 && t > 1e-9 && t < 1-1e-9) {
        const x = A.x + s*(B.x-A.x), y = A.y + s*(B.y-A.y);
        const key = `${Math.round(x*1e5)},${Math.round(y*1e5)}`;
        if (!crossKeys.has(key)) { crossKeys.add(key); dedupedPoints.push(new THREE.Vector3(x, y, 0)); }
      }
    }
  }
  Np = dedupedPoints.length;
  for (const [i, j] of baseStrings) {
    const A = dedupedPoints[i], B = dedupedPoints[j];
    const dx = B.x - A.x, dy = B.y - A.y, L2 = dx*dx + dy*dy;
    const on = [];
    for (let k = 0; k < Np; k++)
      if (k !== i && k !== j && isStrictlyBetween(dedupedPoints[k], A, B))
        on.push([((dedupedPoints[k].x-A.x)*dx + (dedupedPoints[k].y-A.y)*dy) / L2, k]);
    on.sort((p, q) => p[0] - q[0]);
    let prev = i;
    for (const [, k] of on) { stringPairs.push([prev, k]); prev = k; }
    stringPairs.push([prev, j]);
  }
}

if (!GEO.chain && (ANCH.length || ZANCH.length || ANCH3.length)) {
  // lattice anchors: new points, each joined to its outer corner
  ANCH.forEach((a, k) => {
    const ci = dedupedPoints.findIndex(p => Math.abs(p.x - a.corner[0]) < 1e-6 && Math.abs(p.y - a.corner[1]) < 1e-6);
    dedupedPoints.push(new THREE.Vector3(ANCH_XY[k][0], ANCH_XY[k][1], 0));
    stringPairs.push([dedupedPoints.length - 1, ci]);
  });
  ANCH3.forEach(a => {
    const ci = dedupedPoints.findIndex(p => Math.hypot(p.x - a.corner[0], p.y - a.corner[1], p.z - a.corner[2]) < 1e-6);
    dedupedPoints.push(new THREE.Vector3(a.corner[0] + a.dir[0], a.corner[1] + a.dir[1], a.corner[2] + a.dir[2]));
    stringPairs.push([dedupedPoints.length - 1, ci]);
  });
  const c0 = dedupedPoints.findIndex(p => p.lengthSq() < 1e-12);
  for (const za of ZANCH) { dedupedPoints.push(new THREE.Vector3(0, za.y, za.s)); stringPairs.push([dedupedPoints.length - 1, c0]); }
  Np = dedupedPoints.length;
}
for (const [i, j] of stringPairs) {
  addLine(dedupedPoints[i], dedupedPoints[j]);
}

// Reporting
{
  let originCount = 0;
  for (const [i, j] of stringPairs) {
    if (dedupedPoints[i].lengthSq() < 1e-12 || dedupedPoints[j].lengthSq() < 1e-12) originCount++;
  }
  const lens = stringPairs.map(([i, j]) => dedupedPoints[i].distanceTo(dedupedPoints[j]));
  const uniqLens = [...new Set(lens.map(l => l.toFixed(6)))]
    .map(Number).sort((a, b) => a - b);
  console.log(
    `[Version ${selectedVersion}] Points: ${Np} | Strings: ${stringPairs.length} | ` +
    `At origin: ${originCount} | Distinct lengths: ${uniqLens.length}`
  );
  console.log('  Lengths:', uniqLens);
}

linesGroup.children.forEach(child => {
  if (child.isLine) child.material.color.setRGB(0.62, 0.62, 0.62);
});

/* ============================================================
   PHYSICS GRAPH
   ============================================================ */
const physNodes = [];
const physEdges = [];
const physLines = [];
const NET = GEO.sphereNet || null;   // models whose strings are circular arcs (m3.x, m4.x)
function getOrCreateNode(p) {
  for (let i = 0; i < physNodes.length; i++)
    if (physNodes[i].pos.distanceTo(p) < 0.001) return i;
  physNodes.push({
    pos: p.clone(),
    v: new THREE.Vector3(),
    a: new THREE.Vector3(),
    rest: p.clone(),
    label: null
  });
  return physNodes.length - 1;
}
{
  // A string: len0 = its starting length (the arc length for a curved string, the distance for a straight one).
  // rho = radius of the circle a curved string lies on (0 = straight); major = the arc is longer than half a circle.
  const dead = [];
  let lineNo = 0;
  linesGroup.children.forEach(child => {
    if (!child.isLine) return;
    const k = lineNo++;
    const arr = child.geometry.attributes.position.array;
    const p1 = new THREE.Vector3(arr[0], arr[1], arr[2]);
    const p2 = new THREE.Vector3(arr[3], arr[4], arr[5]);
    const i1 = getOrCreateNode(p1), i2 = getOrCreateNode(p2);
    if (i1 === i2) { dead.push(child); return; }   // two points closer than 1e-3 became one node: the string has no length left and is dropped
    const startLen = p1.distanceTo(p2);
    const ed = { a: i1, b: i2, len0: startLen, L: startLen, c: startLen, rho: 0, major: false, T: 0, seg: 0, dseg: 0 };
    if (NET) { const m = NET.arcMeta[k]; ed.rho = m.rho; ed.major = m.major; ed.len0 = m.L0; ed.L = m.L0; ed.circ = m.circ; }
    if (GEO.groups) ed.grp = GEO.groups[k];
    const edgeIdx = physEdges.length;
    physEdges.push(ed);
    physLines.push({ line: child, i1, i2, edgeIdx });
  });
  for (const l of dead) linesGroup.remove(l);
  if (dead.length) console.log('Dropped', dead.length, 'zero-length strings (merged points)');
}

if (GEO.continuum) for (const q of dedupedPoints) getOrCreateNode(q);   // the loop has no strings to create its node
let centerNodeIdx = -1;
for (let i = 0; i < physNodes.length; i++)
  if (physNodes[i].pos.lengthSq() < 0.001) { centerNodeIdx = i; break; }

// Fixed anchor points (line only): never move, whatever the lock switches say.
for (const n of physNodes) n.fixed = false;
ANCH.forEach((a, k) => {
  for (const n of physNodes) if (Math.abs(n.rest.x - ANCH_XY[k][0]) < 1e-6 && Math.abs(n.rest.y - ANCH_XY[k][1]) < 1e-6) { n.fixed = true; n.anchor = a; }
});
ANCH3.forEach(a => {
  const q = [a.corner[0] + a.dir[0], a.corner[1] + a.dir[1], a.corner[2] + a.dir[2]];
  const ci = physNodes.findIndex(n => Math.hypot(n.rest.x - a.corner[0], n.rest.y - a.corner[1], n.rest.z - a.corner[2]) < 1e-6);
  for (const n of physNodes) if (!n.anchor && Math.hypot(n.rest.x - q[0], n.rest.y - q[1], n.rest.z - q[2]) < 1e-6) { n.fixed = true; n.anchor = { dir3: a.dir, ci }; }
});
for (const za of ZANCH)
  for (const n of physNodes) if (Math.abs(n.rest.x) < 1e-6 && Math.abs(n.rest.y - za.y) < 1e-6 && Math.abs(n.rest.z - za.s) < 1e-6) { n.fixed = true; n.anchor = { z: za.s }; n.zAnchor = za.s; }
const anchorNodes = physNodes.filter(n => n.anchor);
for (const ed of physEdges) ed.isAnchor = !!(physNodes[ed.a].anchor || physNodes[ed.b].anchor);
// Chain order (line only), left to right, for the order-inversion count.
const chainOrder = GEO.chain
  ? physNodes.map((n, i) => i).filter(i => !physNodes[i].fixed).sort((p, q) => physNodes[p].rest.x - physNodes[q].rest.x)
  : [];

const icoNodeIdx = [];
const dodecaNodeIdx = [];
for (let i = 0; i < physNodes.length; i++) {
  const n = physNodes[i];
  n.isCenter = (i === centerNodeIdx);
  n.isIcosa = false;
  n.isDodeca = false;
  if (n.isCenter) continue;
  for (let k = 0; k < basePositions.length; k++) {
    if (n.rest.distanceTo(basePositions[k]) < 0.01) {
      n.isIcosa = true;
      icoNodeIdx.push(i);
      break;
    }
  }
  if (!n.isIcosa) {
    for (let k = 0; k < intersectionPoints.length; k++) {
      if (n.rest.distanceTo(intersectionPoints[k]) < 0.01) {
        n.isDodeca = true;
        dodecaNodeIdx.push(i);
        break;
      }
    }
  }
}

let icoNearest = Infinity;
for (let a = 0; a < icoNodeIdx.length; a++)
  for (let b = a + 1; b < icoNodeIdx.length; b++) {
    const d = physNodes[icoNodeIdx[a]].rest.distanceTo(physNodes[icoNodeIdx[b]].rest);
    if (d < icoNearest) icoNearest = d;
  }
let dodecaNearest = Infinity;
for (let a = 0; a < dodecaNodeIdx.length; a++)
  for (let b = a + 1; b < dodecaNodeIdx.length; b++) {
    const d = physNodes[dodecaNodeIdx[a]].rest.distanceTo(physNodes[dodecaNodeIdx[b]].rest);
    if (d < dodecaNearest) dodecaNearest = d;
  }

for (let e = 0; e < physEdges.length; e++) {
  const ed = physEdges[e];
  const na = physNodes[ed.a], nb = physNodes[ed.b];
  ed.isCore = na.isCenter || nb.isCenter;
  ed.isIcosaEdge = false;
  ed.isDodecaEdge = false;
  if (na.isIcosa && nb.isIcosa) {
    const d = na.rest.distanceTo(nb.rest);
    if (Math.abs(d - icoNearest) < 1e-4) ed.isIcosaEdge = true;
  }
  if (na.isDodeca && nb.isDodeca) {
    const d = na.rest.distanceTo(nb.rest);
    if (Math.abs(d - dodecaNearest) < 1e-4) ed.isDodecaEdge = true;
  }
}

for (let i = 0; i < physNodes.length; i++) physNodes[i].degree = 0;
for (let e = 0; e < physEdges.length; e++) {
  physNodes[physEdges[e].a].degree++;
  physNodes[physEdges[e].b].degree++;
}

scene.traverse(obj => {
  if (!obj.isCSS2DObject) return;
  let best = -1, bestD = 0.01;
  for (let i = 0; i < physNodes.length; i++) {
    const d = physNodes[i].pos.distanceTo(obj.position);
    if (d < bestD) { bestD = d; best = i; }
  }
  if (best >= 0) {
    physNodes[best].label = obj;
    if (obj.element) {
      obj.userData.originalText = obj.element.textContent;
    }
  }
});

const N = physNodes.length;
// degree = number of strings at each point
const degree = new Array(N).fill(0);
physEdges.forEach(e => { degree[e.a]++; degree[e.b]++; });

// Crossing nodes have no label, so draw them as small dots that follow the physics.
const dotIdx = [];
for (let i = 0; i < physNodes.length; i++) if (!physNodes[i].label) dotIdx.push(i);
const dotGeom = new THREE.BufferGeometry();
dotGeom.setAttribute('position', new THREE.BufferAttribute(new Float32Array(dotIdx.length * 3), 3));
const dots = new THREE.Points(dotGeom, new THREE.PointsMaterial({ color: 0xaaccff, size: 3, sizeAttenuation: false }));
dots.frustumCulled = false;
scene.add(dots);

/* ============================================================
   TRAIL
   ============================================================ */
const TRAIL_MAX = 800;
const trailPositions = new Float32Array(TRAIL_MAX * 3);
const trailGeom = new THREE.BufferGeometry();
trailGeom.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
trailGeom.setDrawRange(0, 0);
const trailLine = new THREE.Line(
  trailGeom,
  new THREE.LineBasicMaterial({ color: 0xffcc44, transparent: true, opacity: 0.9 })
);
trailLine.frustumCulled = false;
scene.add(trailLine);
let trailCount = 0;
function pushTrail(p) {
  if (trailCount >= TRAIL_MAX) {
    trailPositions.copyWithin(0, 3);
    trailCount = TRAIL_MAX - 1;
  }
  const o = trailCount * 3;
  trailPositions[o] = p.x; trailPositions[o+1] = p.y; trailPositions[o+2] = p.z;
  trailCount++;
  trailGeom.setDrawRange(0, trailCount);
  trailGeom.attributes.position.needsUpdate = true;
}
function clearTrail() {
  trailCount = 0;
  trailGeom.setDrawRange(0, 0);
}
