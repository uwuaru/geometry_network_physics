'use strict';
/* ui.js - everything you see and click
   The status panel (HUD) and the model info panel, the point labels, the drawn strings (colour by tension, curved strings), the overlays (sphere lines, xyz circles),
   and the menu (dat.GUI): Physics, Model Settings (anchors, core lines, +30, starting-geometry buttons), Camera & Pac-Man box, General Settings.
*/

/* ============================================================
   HUD
   ============================================================ */
const hudE   = document.getElementById('hudE');
const hudT   = document.getElementById('hudT');
const hudU   = document.getElementById('hudU');
const hudDE  = document.getElementById('hudDE');
const hudLc  = document.getElementById('hudLc');
const hudLt  = document.getElementById('hudLt');
const hudP   = document.getElementById('hudP');
const hudR   = document.getElementById('hudR');
const hudFr  = document.getElementById('hudFr');
const hudSub = document.getElementById('hudSub');
const hudStretch = document.getElementById('hudStretch');
const hudDeg = document.getElementById('hudDeg');
const hudMass = document.getElementById('hudMass');
const hudLaw = document.getElementById('hudLaw');
const hudFaces = document.getElementById('hudFaces');
const hudFaceMin = document.getElementById('hudFaceMin');
const hudMinLen = document.getElementById('hudMinLen');
const hudSigma = document.getElementById('hudSigma');
const hudShort = document.getElementById('hudShort');
const hudInv = document.getElementById('hudInv');
const spinHud = document.getElementById('spinHud');
const hudMinBtn = document.getElementById('hudMin');
hudMinBtn.addEventListener('click', () => {
  const minimized = spinHud.classList.toggle('minimized');
  hudMinBtn.textContent = minimized ? '▸' : '▾';
  hudMinBtn.title = minimized ? 'Expand panel' : 'Minimize panel';
});
const infoHud = document.getElementById('infoHud');
const infoMinBtn = document.getElementById('infoMin');
infoMinBtn.addEventListener('click', () => {
  const minimized = infoHud.classList.toggle('minimized');
  infoMinBtn.textContent = minimized ? '▸' : '▾';
  infoMinBtn.title = minimized ? 'Expand panel' : 'Minimize panel';
});
{
  // INFO: only the model on screen, described from the graph that was actually built
  const lab = GEO.label || ['', selectedVersion, ''];
  const anchorEdges = physEdges.filter(ed => ed.isAnchor).length;
  const freeN = physNodes.filter(n => !n.fixed).length, ownEdges = physEdges.length - anchorEdges;
  const fmt = x => x.toLocaleString('en-US');
  const rows = [];
  if (CONT) rows.push(['Points', '1 (the radius)'], ['Strings', '1, closed on itself'], ['Cells', '1 (the disc)'], ['Motion', 'radius only']);
  else {
    rows.push(['Points', fmt(freeN)]);
    if (GEO.ANCHORS) rows.push(['Anchors (fixed)', ANCH.length ? fmt(ANCH.length) + ', two at every corner' : 'off']);
    if (GEO.anchors3) rows.push(['Anchors (fixed)', ANCH3.length ? fmt(ANCH3.length) + ', one at every corner of the platonic solids' : 'off']);
    if (GEO.coreOK) rows.push(['Core lines', CORE_ON ? 'on: the centre point joined to every corner' : 'off']);
    if (GEO.extraOK) rows.push(['Dodecahedron strings (+30)', DODEDGES_ON ? 'on' : 'off']);
    if (GEO.zAnchor) rows.push(['Z anchors (fixed)', ZANCH.length ? '2, at y = +1 and y = -1 on the z axis, joined to the centre' : 'off']);
    rows.push(['Strings', fmt(ownEdges)]);
    if (anchorEdges) rows.push(['Anchor strings', fmt(anchorEdges)]);
    const curved = physEdges.filter(ed => ed.rho).length;
    if (curved) rows.push(['Curved strings', fmt(curved)]);
    if (cells.length) rows.push(['Cells', fmt(cells.length)]);
    if (GEO.rings) rows.push(['Points per circuit', GEO.rings.join(' · ')]);
    const degs = [...new Set(physNodes.filter(n => !n.fixed).map(n => n.degree))].sort((a, b) => a - b);
    if (degs.length === 1) rows.push(['Strings per point', String(degs[0])]);
    if (centerNodeIdx >= 0) rows.push(['Centre strings', String(degree[centerNodeIdx])]);
    const lens0 = new Set(physEdges.filter(ed => !ed.isAnchor).map(ed => ed.len0.toFixed(6)));
    if (lens0.size > 1 || physEdges.length > 1) rows.push(['Distinct lengths', lens0.size > 150 ? '≈ ' + lens0.size : String(lens0.size)]);
    if (GEO.overlay) rows.push(['Spheres (overlay)', fmt(GEO.overlay.centres.length) + ', radius 1']);
  }
  document.getElementById('infoBody').innerHTML =
    '<div class="name">' + lab[0] + ' — ' + lab[1] + '</div><div class="note">' + lab[2] + '</div>' +
    rows.map(r => '<div class="row"><span class="dim">' + r[0] + '</span><b>' + r[1] + '</b></div>').join('');
  // CONSERVED QUANTITIES: hide the rows that mean nothing for this model
  const show = { 'need-centre': centerNodeIdx >= 0, 'need-cells': cells.length > 0 || !!CONT, 'need-line': !!GEO.chain, 'need-multi': !CONT && physEdges.length > 1 };
  for (const [cls, ok] of Object.entries(show)) spinHud.querySelectorAll('.' + cls).forEach(el => el.classList.toggle('hide', !ok));
}

function updateHud(E) {
  hudE.textContent = E.E.toFixed(4);
  hudT.textContent = E.T.toFixed(4);
  hudU.textContent = E.U.toFixed(4);
  const dE = E.E - E_ref;
  const relDrift = Math.abs(E_ref) > 1e-6 ? Math.abs(dE / E_ref) : Math.abs(dE);   // the gas law can make the energy negative: divide by |E_ref|; use the absolute drift only when |E_ref| is tiny
  hudDE.textContent = (dE >= 0 ? '+' : '') + dE.toFixed(4) +
    ' (' + (relDrift * 100).toFixed(2) + '%)';
  hudDE.className = relDrift < 0.02 ? 'good' : 'warn';
  hudLc.textContent = LcNow.toFixed(4);
  hudLt.textContent = LtNow.toFixed(4);
  hudP.textContent = PtNow.toExponential(2);
  hudR.textContent  = rNow.toFixed(4);
  hudFr.textContent = (FrNow >= 0 ? '+' : '') + FrNow.toFixed(4);
  hudSub.textContent = useAdaptive() ? stepsThisFrame : params.substeps;
  hudDeg.textContent = centerNodeIdx >= 0 ? degree[centerNodeIdx] : 'n/a';
  hudMass.textContent = centerNodeIdx >= 0 ? nodeMass[centerNodeIdx] : 'n/a';
  hudLaw.textContent = { hooke: 'spring', constant: 'constant T', soft: 'soft spring', double: 'double well', lj: 'Lennard-Jones', bounded: 'bounded spring' }[params.linkLaw];
  // string statistics, in terms of each string's length L relative to its starting length len0
  if (CONT) {
    const C = 2 * Math.PI * Math.abs(physNodes[0].pos.x);
    hudStretch.textContent = (C / ringC0).toFixed(4);
    hudMinLen.textContent = C.toFixed(4); hudSigma.textContent = 'n/a';
    hudShort.textContent = C < 0.88 * ringC0 ? '100%' : '0%';
  } else {
    let mn = Infinity, sm = 0, sq = 0, nShort = 0;
    for (const ed of physEdges) {
      const r = ed.L / ed.len0;
      if (ed.L < mn) mn = ed.L;
      sm += r; sq += r * r;
      if (r < 0.88) nShort++;
    }
    const ne = physEdges.length, mean = sm / ne;
    hudStretch.textContent = ne ? mean.toFixed(4) : 'n/a';
    hudMinLen.textContent = ne ? mn.toFixed(4) : 'n/a';
    hudSigma.textContent = ne ? Math.sqrt(Math.max(0, sq / ne - mean * mean)).toFixed(4) : 'n/a';
    hudShort.textContent = ne ? (100 * nShort / ne).toFixed(1) + '%' : 'n/a';
  }
  const cs = CONT ? { count: 1, flipped: 0, minRatio: Math.pow(physNodes[0].pos.x / CONT.R0, 2) } : cellStats();
  hudFaces.textContent = cs.count ? cs.count + ' (' + cs.flipped + ')' : 'n/a';
  hudFaceMin.textContent = cs.count ? cs.minRatio.toFixed(3) : 'n/a';
  if (GEO.chain) {
    let inv = 0;
    for (let k = 1; k < chainOrder.length; k++)
      if (physNodes[chainOrder[k]].pos.x < physNodes[chainOrder[k - 1]].pos.x) inv++;
    hudInv.textContent = inv;
  } else hudInv.textContent = 'n/a';
}

/* ============================================================
   DRAWING
   ============================================================ */
function applyLabelMode() {
  params.showLabels = params.labelMode !== 'none';   // 'none' hides the points and labels (this replaces the old Show Node Labels switch)
  for (let i = 0; i < N; i++) {
    const n = physNodes[i];
    if (!n.label || !n.label.element) continue;
    if (params.labelMode === 'connections') {
      n.label.element.textContent = String(n.degree);
    } else {
      n.label.element.textContent = n.label.userData.originalText || n.label.element.textContent;
    }
  }
}
let ringLine = null;
if (CONT) {
  const pts = []; for (let k = 0; k <= 256; k++) pts.push(new THREE.Vector3(Math.cos(2 * Math.PI * k / 256), Math.sin(2 * Math.PI * k / 256), 0));
  ringLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffffff }));
  ringLine.frustumCulled = false; scene.add(ringLine);
}
// Curved strings (arcs of a circle of radius rho) are drawn as polylines; straight strings use their own two-point lines.
const ARC_SEG = 16, curvedLine = [];
let hasCurved = false;
physEdges.forEach((ed, e) => {
  if (!ed.rho) return;
  hasCurved = true;
  const pts = []; for (let k = 0; k <= ARC_SEG; k++) pts.push(new THREE.Vector3());
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffffff }));
  line.frustumCulled = false; scene.add(line); curvedLine[e] = line;
});
// Overlay (drawing only, no physics): a translucent unit sphere round each centre, and (m4.x) grey xyz circles round each centre
const overlayShells = new THREE.Group(), overlayAxes = new THREE.Group();
if (GEO.overlay) {
  const shellMat = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(0xff7ab8) }, uOpacity: { value: 0.12 } },
    vertexShader: `varying vec3 vN; varying vec3 vV;
      void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uOpacity;
      varying vec3 vN; varying vec3 vV;
      void main() { float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
        f = pow(clamp(f, 0.0, 1.0), 2.2); float a = uOpacity * (0.06 + 0.94 * f);
        if (a < 0.002) discard; gl_FragColor = vec4(uColor, a); }`,
    transparent: true, depthWrite: false, side: THREE.FrontSide
  });
  const shellGeo = new THREE.SphereGeometry(1, 32, 24);
  for (const q of GEO.overlay.centres) {
    const mesh = new THREE.Mesh(shellGeo, shellMat); mesh.position.set(q[0], q[1], q[2]); overlayShells.add(mesh);
    if (!GEO.overlay.axes) continue;
    for (let plane = 0; plane < 3; plane++) {
      const pts = [];
      for (let k = 0; k <= 64; k++) {
        const t = 2 * Math.PI * k / 64, c = Math.cos(t), s2 = Math.sin(t);
        if (plane === 0) pts.push(new THREE.Vector3(q[0] + c, q[1] + s2, q[2]));        // xy circle
        else if (plane === 1) pts.push(new THREE.Vector3(q[0], q[1] + c, q[2] + s2));  // yz circle
        else pts.push(new THREE.Vector3(q[0] + s2, q[1], q[2] + c));                     // zx circle
      }
      overlayAxes.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xff7ab8, transparent: true, opacity: 0.6 })));
    }
  }
  scene.add(overlayShells); scene.add(overlayAxes);
}
// Colour of a line: its length against its starting length, r = L / L0.  r < 1 red, r = 1 green, r > 1 blue
// (the colour fades from green as r moves away from 1 and is fully red or blue at 20% off). Switched off: every line is grey.
const GREY = [0.62, 0.62, 0.62];
function lengthColor(mat, r) {
  if (!params.colorByTension) { mat.color.setRGB(GREY[0], GREY[1], GREY[2]); return; }
  const u = Math.max(-1, Math.min(1, (r - 1) / 0.2)), a = Math.abs(u);
  const end = u < 0 ? [0.95, 0.2, 0.2] : [0.25, 0.5, 1.0], mid = [0.2, 0.9, 0.3];
  mat.color.setRGB(mid[0] + (end[0] - mid[0]) * a, mid[1] + (end[1] - mid[1]) * a, mid[2] + (end[2] - mid[2]) * a);
}
function updateCurvedLines() {
  for (const cell of cells) {
    if (!cell.arcs.length) continue;
    vecArea(cell.idx, _fa);
    const S0 = Math.hypot(_fa[0], _fa[1], _fa[2]), Sl = S0 || 1, lens = cell.idx.length === 2;
    const nx = lens ? cell.n0[0] : _fa[0] / Sl, ny = lens ? cell.n0[1] : _fa[1] / Sl, nz = lens ? cell.n0[2] : _fa[2] / Sl;
    let cx = 0, cy = 0, cz = 0;
    for (const i of cell.idx) { const p = physNodes[i].pos; cx += p.x; cy += p.y; cz += p.z; }
    cx /= cell.idx.length; cy /= cell.idx.length; cz /= cell.idx.length;
    for (const e of cell.arcs) {
      const ed = physEdges[e], A = physNodes[ed.a].pos, B = physNodes[ed.b].pos, ln = curvedLine[e];
      if (!ln) continue;   // a straight string of this cell is drawn with the other straight strings
      const dx = B.x - A.x, dy = B.y - A.y, dz = B.z - A.z, c = Math.max(1e-9, Math.hypot(dx, dy, dz));
      const e1 = [dx / c, dy / c, dz / c];
      let w = [ny * e1[2] - nz * e1[1], nz * e1[0] - nx * e1[2], nx * e1[1] - ny * e1[0]];
      const wl = Math.hypot(w[0], w[1], w[2]) || 1; w = w.map(x => x / wl);
      const mx = 0.5 * (A.x + B.x), my = 0.5 * (A.y + B.y), mz = 0.5 * (A.z + B.z);
      if (!lens && w[0] * (mx - cx) + w[1] * (my - cy) + w[2] * (mz - cz) < 0) w = w.map(x => -x);   // a lens: its two strings run opposite ways, so they bulge to opposite sides
      if (c >= 2 * ed.rho * Math.sin(ARC_AMAX)) {   // pulled past the largest bend: drawn straight
        const arr = ln.geometry.attributes.position.array;
        for (let k = 0; k <= ARC_SEG; k++) { const f = k / ARC_SEG; arr[3 * k] = A.x + f * dx; arr[3 * k + 1] = A.y + f * dy; arr[3 * k + 2] = A.z + f * dz; }
        ln.geometry.attributes.position.needsUpdate = true;
        ln.visible = params.showEdges;
        lengthColor(ln.material, ed.L / ed.len0);
        continue;
      }
      const th = ed.L / ed.rho, h = ed.rho * Math.cos(th / 2);
      const Ox = mx - w[0] * h, Oy = my - w[1] * h, Oz = mz - w[2] * h, arr = ln.geometry.attributes.position.array;
      for (let k = 0; k <= ARC_SEG; k++) {
        const phi = th * (k / ARC_SEG - 0.5), cp = Math.cos(phi) * ed.rho, sp = Math.sin(phi) * ed.rho;
        arr[3 * k] = Ox + cp * w[0] + sp * e1[0]; arr[3 * k + 1] = Oy + cp * w[1] + sp * e1[1]; arr[3 * k + 2] = Oz + cp * w[2] + sp * e1[2];
      }
      ln.geometry.attributes.position.needsUpdate = true;
      ln.visible = params.showEdges;
      lengthColor(ln.material, ed.L / ed.len0);
    }
  }
}
function updateGeometry() {
  // Always keep the group itself visible; per-string visibility is decided below
  // so that core / important edges can stay on when "Show Strings" is off.
  linesGroup.visible = true;
  sphere.visible = params.showSphere && !GEO.overlay && !GEO.chain && centerNodeIdx >= 0;
  for (let i = 0; i < N; i++) {
    if (physNodes[i].label) physNodes[i].label.visible = params.showLabels;
  }
  centerLabel.visible = params.showLabels && !GEO.noOrigin;
  outerGroup.visible = params.showLabels;
  intersectionGroup.visible = params.showLabels;

  if (ringLine) {
    const R = physNodes[0].pos.x;
    ringLine.scale.setScalar(Math.abs(R)); ringLine.visible = params.showEdges;
    lengthColor(ringLine.material, Math.abs(R) / CONT.R0);
  }
  if (GEO.overlay) { overlayShells.visible = params.showSphere; overlayAxes.visible = params.showAxes && !!GEO.overlay.axes; }
  if (hasCurved) updateCurvedLines();
  for (let i = 0; i < physLines.length; i++) {
    const pl = physLines[i];
    const ed = physEdges[pl.edgeIdx];
    if (ed.rho) { pl.line.visible = false; continue; }
    const p1 = physNodes[pl.i1].pos, p2 = physNodes[pl.i2].pos;
    const a = pl.line.geometry.attributes.position.array;
    a[0] = p1.x; a[1] = p1.y; a[2] = p1.z;
    a[3] = p2.x; a[4] = p2.y; a[5] = p2.z;
    pl.line.geometry.attributes.position.needsUpdate = true;

    pl.line.visible = params.showEdges;
    lengthColor(pl.line.material, ed.L / ed.len0);
  }
  for (let i = 0; i < N; i++)
    if (physNodes[i].label) physNodes[i].label.position.copy(physNodes[i].pos);
  {
    const da = dotGeom.attributes.position.array;
    for (let k = 0; k < dotIdx.length; k++) {
      const p = physNodes[dotIdx[k]].pos;
      da[3*k] = p.x; da[3*k+1] = p.y; da[3*k+2] = p.z;
    }
    dotGeom.attributes.position.needsUpdate = true;
    dots.visible = params.showLabels;
  }
  if (centerNodeIdx >= 0) {
    sphere.position.copy(physNodes[centerNodeIdx].pos);
    if (params.showTrail) pushTrail(physNodes[centerNodeIdx].pos);
  }
  trailLine.visible = params.showTrail;
}

/* ============================================================
   GUI
   ============================================================ */
const gui = new dat.GUI({ width: 320 });
gui.add(params, 'geometryVersion', {
  'm1.1 — Line (1 segment)': 'line1',
  'm1.2 — Line (100 segments)': 'line100',
  'm1.3 — Line (1,000 segments)': 'line1000',
  'm2.1 — Loop (1 segment circle)': 'loop1',
  'm2.2 — Circuit (100 segment circle)': 'ring100',
  'm2.3 — Seven circuits (electron shells)': 'ring7',
  'm3.1 — Sphere from 3 circles (6 points)': 'sphere6',
  'm3.2 — Sphere from 8 circles (6 points)': 'sphere8',
  'm4.1 — Icosahedron spheres, radius = 1': 'sph13ico',
  'm4.2 — Icosahedron spheres, edge = 1': 'sph13ico1',
  'm4.3 — Cuboctahedron spheres': 'sph13cubo',
  'm5.1 — Triangle (3 points)': 'tri3',
  'm5.2 — Triangle with centre (7 points)': 'tri7',
  'm6.1 — Hexagon (25 points)': 'hex25',
  'm6.2 — Pentagon (21 points)': 'pent21',
  'm6.3 — Decagon (21 points)': 'dec21',
  'm7.1 — Icosahedron': 'ico12',
  'm7.2 — Dodecahedron': 'dod20',
  'm7.3 — Hexahedron compound': 'hex8',
  'm7.4 — Tetrahedron compound': 'stella8',
  'm7.5 — Octahedron compound': 'oct6',
  'm7.6 — Platonic compound': 'compound'
}).name('Geometry Version').onChange(version => {
  try { sessionStorage.setItem('planck2DGeometryVersion', version); } catch (e) {}
  saveSettings();   // every setting stays as it is when the model changes
  window.location.reload();
});
gui.add(params, 'run').name('▶ Run Physics');
gui.add(params, 'allow3D').name('🧊 Allow 3D motion (flat models only)').onChange(v => {
  if (!v && GEO.flat) {
    flattenToPlane();
  }
  computeForces(); E_ref = computeEnergy().E; saveSettings();
});
const f1 = gui.addFolder('Physics');
f1.add(params, 'tensionN', -1, 1, 0.01).name('Tension kT (the one strength)')
  .onChange(() => { computeForces(); E_ref = computeEnergy().E; });
const fNew = f1;   // one 'Physics' folder: tension, link law, area law, inertia
const resetRef = () => { refreshMass(); computeForces(); E_ref = computeEnergy().E; saveSettings(); };
fNew.add(params, 'linkLaw', {
  'Spring (pull grows with stretch)': 'hooke',
  'Constant tension (pull stays ≈ T)': 'constant',
  'Soft spring (pull fades at large length)': 'soft',
  'Double well (two preferred lengths)': 'double',
  'Lennard-Jones (hard core, weak tail)': 'lj',
  'Bounded spring (rests at 1, walls at 0 and 2)': 'bounded'
}).name('Link law').onChange(resetRef);
fNew.add(params, 'wallGap', 0.001, 0.1, 0.001).name('Bounded spring: wall cut-off distance');
fNew.add(params, 'lawScale', 0.05, 1.5, 0.01).name('Double well / LJ: own length ÷ start length').onChange(resetRef);
fNew.add(params, 'wellGap', 0.05, 0.9, 0.01).name('Double-well gap (× own length)').onChange(resetRef);
fNew.add(params, 'softWidth', 0.005, 0.5, 0.005).name('Constant-law softening').onChange(resetRef);
fNew.add(params, 'massByStrings').name('Inertia = number of strings').onChange(resetRef);
fNew.add(params, 'stringInertia', 0, 3, 0.05).name('String inertia μ (per starting length)').onChange(resetRef);
fNew.add(params, 'areaLaw', {
  'Off (cells have no energy)': 'off',
  'Gas: U = -kT ln A': 'gas',
  'Trapped wave: U = kT / √A': 'wave',
  'Inverse area: U = kT / A': 'inverse',
  'Inverse square: U = kT / A²': 'invsq'
}).name('Area law (solids: the same law on the volume)').onChange(resetRef);
if (GEO.solids) fNew.add(params, 'solidsMode', { 'Faces + volume': 'both', 'Faces only': 'faces', 'Volume only': 'volume' }).name('Solids hold energy in').onChange(resetRef);
fNew.add(params, 'autoStep').name('Auto step size (area law / double well / LJ / bounded)');
fNew.add(params, 'substeps', 4, 60, 1).name('Substeps');
const refreshGui = (g) => { g.__controllers.forEach(c => c.updateDisplay()); Object.values(g.__folders).forEach(refreshGui); };
// ---- Model Settings: the model's own switches (anchors) and the starting-geometry buttons ----
const fModel = gui.addFolder('Model Settings');
// Starting geometry. A button moves every point to its place in the chosen solid (each point keeps its direction from the centre, only its distance from the
// centre changes), makes the new distances the strings' starting lengths and the new face areas the cells' starting areas, and stops all motion.
// m7.1 (icosahedron) and m7.5 (octahedron compound) have such buttons; every other model: to be decided (TBD).
{
  const PH = (1 + Math.sqrt(5)) / 2, nrm = v => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }, dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // dual solids (Catalan solids): a point of the dual sits on the axis of a face of the Archimedean original, at distance R = (midradius)^2 / (distance of that face from the centre)
  const cycVerts = base => {
    const V = []; for (const [a, b, c] of base) for (const sa of [1, -1]) for (const sb of [1, -1]) for (const sc of [1, -1]) for (const v of [[a * sa, b * sb, c * sc], [c * sc, a * sa, b * sb], [b * sb, c * sc, a * sa]])
      if (!V.some(o => Math.abs(o[0] - v[0]) + Math.abs(o[1] - v[1]) + Math.abs(o[2] - v[2]) < 1e-9)) V.push(v);
    return V;
  };
  const midradius = V => {   // every edge (the shortest distances) of an Archimedean solid touches the same sphere
    let e = Infinity; for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) e = Math.min(e, Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1], V[i][2] - V[j][2]));
    for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) if (Math.abs(Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1], V[i][2] - V[j][2]) - e) < 1e-7) return Math.hypot(V[i][0] + V[j][0], V[i][1] + V[j][1], V[i][2] + V[j][2]) / 2;
    return 0;
  };
  const dualR = (base, dirs) => {   // dirs: kind -> a direction along which the original has a face
    const V = cycVerts(base), m = midradius(V), r = {};
    for (const [k, d] of Object.entries(dirs)) r[k] = m * m / Math.max(...V.map(v => dt(v, d)));
    return r;
  };
  // the three kinds of axes of an icosahedron: 5-fold (12 corners), 3-fold (20 face middles), 2-fold (30 edge middles); in both orientations of the coordinates
  const AX5 = [], AX3 = [], AX2 = [];
  for (const [a, b] of [[1, PH], [PH, 1]]) for (const s1 of [1, -1]) for (const s2 of [1, -1]) AX5.push(nrm([0, s1 * a, s2 * b]), nrm([s1 * a, s2 * b, 0]), nrm([s2 * b, 0, s1 * a]));
  for (const sg of [[1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1], [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1]]) AX3.push(nrm(sg));
  for (const [a, b] of [[1 / PH, PH], [PH, 1 / PH]]) for (const s1 of [1, -1]) for (const s2 of [1, -1]) AX3.push(nrm([0, s1 * a, s2 * b]), nrm([s1 * a, s2 * b, 0]), nrm([s2 * b, 0, s1 * a]));
  for (const a of AX5) for (const b of AX5) { const m = [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; if (Math.hypot(...m) > 1.5) AX2.push(nrm(m)); }
  const faceDir = (V, cands, n) => cands.find(d => { const m = Math.max(...V.map(v => dt(v, d))); return V.filter(v => Math.abs(dt(v, d) - m) < 1e-7).length === n; });
  const SOL = GEO.startSolids;
  let SOLID = null, home = null, buttons = [];
  if (SOL) {
    // f = the 12 points on 5-fold axes (10 strings), t = the 20 on 3-fold axes (6 strings; 9 in m7.5), c = the 30 on 2-fold axes (4 strings)
    // the kind of a point follows from its distance from the centre in the starting model (anchors and the centre point are left out)
    const kindOf = r => SOL === 'oct6' ? (r > 0.999 ? 'c' : r > 0.75 ? 't' : 'f') : (r > 0.999 ? 'f' : r > 0.82 ? 'c' : 't');
    home = physNodes.map(n => { const r = n.rest.length(); return (n.anchor || r < 1e-9) ? null : { dir: n.rest.clone().multiplyScalar(1 / r), kind: kindOf(r), r }; });
  }
  if (home && SOL === 'oct6') {
    // radii of the three kinds of point in each solid, scaled so the outermost point is at radius 1
    const dl = dualR([[1, 1, PH ** 3], [PH * PH, PH, 2 * PH], [2 + PH, 0, PH * PH]], { f: nrm([0, PH, 1]), t: nrm([1, 1, 1]), c: [1, 0, 0] });      // rhombicosidodecahedron -> deltoidal hexecontahedron
    const pk = dualR([[0, 1, 3 * PH], [1, 2 + PH, 2 * PH], [PH, 2, 2 * PH + 1]], { f: nrm([0, 1, PH]), t: nrm([1, 1, 1]) });                         // truncated icosahedron -> pentakis dodecahedron
    const k1 = 1 / Math.max(dl.f, dl.t, dl.c), k2 = 1 / Math.max(pk.f, pk.t);
    const cosHalf = Math.sqrt((1 + Math.sqrt(5) / 3) / 2);   // a corner sits on the middle of the dodecahedron edge between its two neighbouring 3-fold points
    SOLID = {
      compound: { c: 1, t: home.find(h => h && h.kind === 't').r, f: home.find(h => h && h.kind === 'f').r },
      pentakis: { c: pk.t * k2 * cosHalf, t: pk.t * k2, f: pk.f * k2 },
      deltoidal: { c: dl.c * k1, t: dl.t * k1, f: dl.f * k1 }
    };
    buttons = [['Octahedron compound', 'compound'], ['Pentakis dodecahedron', 'pentakis'], ['Deltoidal hexecontahedron', 'deltoidal']];
  }
  if (home && SOL === 'ico12') {
    const ab = Math.sqrt(2 + 2 / Math.sqrt(5)), cd = Math.sqrt(2 + 2 * Math.sqrt(5) / 3);   // |a+b| for two neighbouring corners, |c+d| for two neighbouring face middles (unit vectors)
    const TD = cycVerts([[0, 1 / PH, 2 + PH], [1 / PH, PH, 2 * PH], [PH, 2, PH * PH]]);                                                          // truncated dodecahedron -> triakis icosahedron
    const TI = cycVerts([[1 / PH, 1 / PH, 3 + PH], [2 / PH, PH, 1 + 2 * PH], [1 / PH, PH * PH, -1 + 3 * PH], [-1 + 2 * PH, 2, 2 + PH], [PH, 3, 2 * PH]]);   // truncated icosidodecahedron -> disdyakis triacontahedron
    const tk = dualR2(TD, { f: faceDir(TD, AX5, 10), t: faceDir(TD, AX3, 3) });
    const dk = dualR2(TI, { f: faceDir(TI, AX5, 10), t: faceDir(TI, AX3, 6), c: faceDir(TI, AX2, 4) });
    const k3 = 1 / Math.max(tk.f, tk.t), k4 = 1 / Math.max(dk.f, dk.t, dk.c);
    SOLID = {
      icosahedron: { f: 1, t: Math.sqrt((5 + 2 * Math.sqrt(5)) / 15), c: ab / 2 },      // face middles and edge middles lie flat in the faces and edges
      rhombic: { f: 1, t: ab / cd, c: ab / 2 },                                         // a rhombus: its two diagonals cross at the edge middle of the icosahedron
      triakis: { f: tk.f * k3, t: tk.t * k3, c: ab / 2 * tk.f * k3 },                   // a low pyramid on every face; the edge middles stay on the icosahedron's edges
      disdyakis: { f: dk.f * k4, t: dk.t * k4, c: dk.c * k4 }
    };
    buttons = [['Icosahedron', 'icosahedron'], ['Rhombic triacontahedron', 'rhombic'], ['Triakis icosahedron', 'triakis'], ['Disdyakis triacontahedron', 'disdyakis']];
  }
  function dualR2(V, dirs) { const m = midradius(V), r = {}; for (const [k, d] of Object.entries(dirs)) r[k] = m * m / Math.max(...V.map(v => dt(v, d))); return r; }
  const setStart = key => {
    const R = SOLID[key];
    physNodes.forEach((n, i) => { const h = home[i]; if (!h) return; n.rest.copy(h.dir).multiplyScalar(R[h.kind]); n.pos.copy(n.rest); n.v.set(0, 0, 0); });
    applyAnchorOffset();   // the anchors follow their corners
    for (const ed of physEdges) { const d = physNodes[ed.a].pos.distanceTo(physNodes[ed.b].pos); ed.len0 = d; ed.L = d; ed.c = d; }
    stringHalfRest.fill(0);
    for (const ed of physEdges) { stringHalfRest[ed.a] += 0.5 * ed.len0; stringHalfRest[ed.b] += 0.5 * ed.len0; }
    for (const cell of cells) { vecArea(cell.idx, _fa); const l = Math.hypot(_fa[0], _fa[1], _fa[2]); if (l > 1e-9) { cell.A0 = l; cell.n0 = [_fa[0] / l, _fa[1] / l, _fa[2] / l]; } }
    resetRef();
  };
  if (SOLID) for (const [label, key] of buttons) fModel.add({ go: () => setStart(key) }, 'go').name('Start geometry: ' + label);
  else fModel.add({ go: () => {} }, 'go').name('Start geometry: TBD');
  window.__startGeometry = SOLID ? { setStart, SOLID } : null;
}
if (GEO.coreOK) fModel.add(params, 'coreLinesOn').name('Core lines: centre to every corner (rebuilds the model)').onChange(() => { saveSettings(); window.location.reload(); });
if (GEO.extraOK) fModel.add(params, 'dodEdgesOn').name('+30 dodecahedron strings (rebuilds the model)').onChange(() => { saveSettings(); window.location.reload(); });
if (GEO.anchors3) {
  fModel.add(params, 'anchorsOn').name('⚓ Anchors on: one per corner (rebuilds the model)').onChange(() => { saveSettings(); window.location.reload(); });
  if (ANCH3.length) fModel.add(params, 'anchorOffset', 0.2, 5, 0.05).name('Anchor distance')
    .onChange(() => { applyAnchorOffset(); resetRef(); });
}
if (GEO.ANCHORS) {
  fModel.add(params, 'anchorsOn').name('⚓ Anchors on (rebuilds the model)').onChange(() => { saveSettings(); window.location.reload(); });
  if (ANCH.length) fModel.add(params, 'anchorOffset', 0.2, 5, 0.05).name('Anchor distance')
    .onChange(() => { applyAnchorOffset(); resetRef(); });
}
if (GEO.zAnchor) {
  fModel.add(params, 'zAnchorsOn').name('⚓ Z anchors on (rebuilds the model)').onChange(() => { saveSettings(); window.location.reload(); });
  if (ZANCH.length) fModel.add(params, 'zAnchorOffset', 0.2, 5, 0.05).name('Z anchor distance')
    .onChange(() => { applyAnchorOffset(); resetRef(); });
}
const fCam = gui.addFolder('Camera & Pac-Man box');
fCam.add(params, 'lockCamera').name('🎥 Lock camera (follow)')
  .onChange(() => { lastFollow = null; });
fCam.add(params, 'lockTarget', { 'Centre of mass': 'com', 'Centre point': 'centre' }).name('Follow')
  .onChange(() => { lastFollow = null; });
fCam.add(params, 'wrapBox').name('📦 Pac-Man box (wrap)');
fCam.add(params, 'wrapHalf', 1, 50, 0.5).name('Box half-size');
const fApp = gui.addFolder('General Settings');
fApp.add(params, 'showEdges').name('Show Strings');
fApp.add(params, 'labelMode', {
  'None (hide points and labels)': 'none',
  'Hardcoded names': 'names',
  'Connection count': 'connections'
}).name('Label Mode').onChange(() => applyLabelMode());
fApp.add(params, 'colorByTension').name('Color lines by tension (red < 1, green = 1, blue > 1)');
fApp.add(params, 'showSphere').name('Show sphere lines (pink)');
if (GEO.overlay && GEO.overlay.axes) fApp.add(params, 'showAxes').name('Show xyz circles (pink)');
fApp.add(params, 'showTrail').name('Show Centre Trail');
const f4 = fApp;   // one folder: what is drawn, then the point locks, scramble and reset
f4.add(params, 'freezeShell').name('❄ Freeze points').onChange(v => {
  if (v) {
    for (let i = 0; i < physNodes.length; i++) {
      if (i !== centerNodeIdx) {
        physNodes[i].pos.copy(physNodes[i].rest);
        physNodes[i].v.set(0, 0, 0);
      }
    }
    computeForces();
  }
});
f4.add(params, 'lockOuter').name('🔒 Lock Shell').onChange(v => {
  if (v) {
    for (let i = 0; i < physNodes.length; i++) {
      if (physNodes[i].isOuter) {
        physNodes[i].pos.copy(physNodes[i].rest);
        physNodes[i].v.set(0, 0, 0);
      }
    }
    computeForces();
  }
});
f4.add(params, 'logDegrees').name('Log degree of every point (console)');
f4.add(params, 'scramble').name('🔀 Scramble Nodes');
f4.add(params, 'reset').name('↺ Reset to Ideal');

/* ============================================================
   INIT + LOOP
   ============================================================ */
computeForces();
E_ref = computeEnergy().E;
applyLabelMode();
