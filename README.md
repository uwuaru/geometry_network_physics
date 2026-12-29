PRIMAL TENSION SIMULATIONS - MATHEMATICAL REFERENCE
Version 0.25 (28 December 2026) - volume energy for the solids (m7.x)
Matches: primal-tension v6.0 (index.html, geometry.js, math.js, ui.js)
Change from 0.24 (volume):
  - Every enclosed space holds energy under the selected area law: a FACE by its area (dimension 2, as before) and a SOLID by its volume (dimension 3).
    Same kT, no ratio, no starting size in any energy or force. Wave law: U = kT / size^(1/dimension), i.e. kT / sqrt(A) for a face and kT / V^(1/3) for a
    solid. The other laws are applied to the size itself (Section 4.3a). m7.1-m7.6 only; m1-m6 are unchanged (m3 and m4 have no closed surfaces).
  - Solids per model: m7.1 1, m7.2 1, m7.3 5, m7.4 10, m7.5 5, m7.6 22. In a compound every solid holds its own volume energy, even where solids overlap.
    A face shared by two solids is one cell (its area energy is counted once); no such face occurs in the current models.
  - Volume = signed sum over the faces of each solid, every face oriented outward, each face split into triangles from the average of its corners, or from
    its own middle point (m7.1). The force is the exact gradient (4.7). The same absolute guard 1e-12 as for area. The solid thickness (3 V / surface) enters the
    automatic step (8.5).
  - New switch 'Solids hold energy in' (Physics folder, m7.x only): faces + volume (default), faces only, volume only (setting solidsMode; saved and in the URL).
  - Nothing else in the physics changed. The verification record (Section 12) has the numbers, including the failures.
Changes in 0.24 (the area law; "Change from 0.23" in that version):
  - PRESSURE IS GONE. There is no pressure setting, no rho, no P = rho kT, no per-model pressure and no "pressure that suits this model" button.
    Tension kT is the only strength. Every cell, in every model, follows ONE area law of the cell's current area A (unit area = 1) and kT only:
        off      U = 0                 dU/dA = 0
        gas      U = -kT ln A          dU/dA = -kT / A
        wave     U = kT / sqrt(A)      dU/dA = -kT / (2 A^1.5)        (default)
        inverse  U = kT / A            dU/dA = -kT / A^2
        invsq    U = kT / A^2          dU/dA = -2 kT / A^3
    A dropdown 'Area law' (Physics folder) chooses it, like the link law. It is saved and restored with the other settings (sessionStorage and URL
    parameter areaLaw) and kept when the model is switched. An old saved 'pressure' value is ignored.
  - The starting area A0 of a cell no longer appears in any energy or force. It is kept only for the 'smallest cell (x start)' readout and for the
    start-geometry buttons. The cut-off FACE_AMIN = 0.002 A0 is gone; see 4.3 for the single absolute numerical guard AREA_MIN = 1e-12.
  - m2.1 (the loop) uses the same function as every other model (code: areaTU(A, kT)).
  - Every 'pressure > 0' test (cells needed, automatic step) is now 'area law is not off'.
  - The drift readout divides by |E_ref| (the gas law can make the total energy negative); the absolute drift is used only when |E_ref| < 1e-6.
  - The old equilibrium tables and force-free pressures (1.6b, 1.7, 1.7b, 1.9, 1.10) belonged to the pressure law. They are removed (1.7, 1.7b, 1.9,
    1.10) or kept and clearly marked OLD (1.6b record, Section 12). Models now start out of balance, on purpose; nothing was rescaled or tuned.
  - (0.24 left the volume energy for later; it is added in 0.25.) No change to link laws, inertia, anchors, geometry or start positions.
  - Section 12 has the new verification record, with the failures.
Changes in 0.23:
  - m7.3 is the compound of five cubes and m7.4 the compound of ten tetrahedra (five star tetrahedra); every crossing of two edges of different solids is a point (Section 1.10e).
  - Model Settings switches (each rebuilds the model): core lines (m7.1, m7.4, m7.5), the +30 dodecahedron strings (m7.5), anchors (every m7.x: one per corner of the platonic solids).
Changes in 0.22:
Change from 0.21:
  - m7.1 (icosahedron) now has a point on the middle of every edge (30) and every face (20) and the strings of a disdyakis triacontahedron: 62 points, 180 strings, 20 cells (Section 1.10d).
  - Starting-geometry buttons (Model Settings): m7.1 icosahedron / rhombic triacontahedron / triakis icosahedron / disdyakis triacontahedron; m7.5 octahedron compound / pentakis dodecahedron / deltoidal hexecontahedron (1.10d).
  - m7.5 always carries the 30 dodecahedron strings (210 strings; 3-fold points have 9 strings).
  - Interface only (no physics change): one Physics folder (substeps moved into it), Model Settings (anchors, start geometry), General Settings (display + locks); Label Mode has a 'none' option that replaces the Show Node Labels switch.
Change from 0.20 (in 0.21):
Change from 0.20:
  - m7.5 (was one octahedron with core lines) is now the octahedron compound (Section 1.10c), with the 30 dodecahedron strings always present (210 strings).
  - New 'Start geometry' buttons under the model selection: three for m7.5 (compound, pentakis dodecahedron, deltoidal hexecontahedron), 'TBD' for every other model.
  - The 'Forces' and 'Primal Tension model' folders are one folder, 'Physics'. Physics rules, link laws and settings are unchanged.
Changes in 0.20 (bounded spring link law):
  - Z anchors (lattices): two, at (0, +1, z) and (0, -1, z), like the corner anchors but on the z axis (z = zAnchorOffset), both joined to the centre. Replaces the two points on one line at z and 2z.
  - m2.3: ring spacing 1/7, so ring 7 sits on the unit circle (r = 1); the lens ring and areas scale with it.
  - Bounded spring: the straight-line cut-off distance from a wall is a setting (wallGap, default 0.02, slider 0.001 .. 0.1).
  - New link law 'bounded' (bounded spring, Section 2.3): the string wants its starting length, and the energy goes to infinity at length 0 and at twice the starting length.
  - Auto step size also watches the distance of every string to its nearer wall when this law is on (Section 3a).
Change from 0.18 (in 0.19):
Change from 0.18:
  - Core lines (the centre point joined to every corner) added to m7.4 (8 lines), m7.5 (6) and m7.6 (dodecahedron 20 and octahedra 30, beside the icosahedron's 12) (1.10).
Change from 0.17 (in 0.18):
  - Z anchors: both on the +z side (at z and 2z), so that together they pull the centre point one way (1.3).
  - m2.3: the space between neighbouring circuits is a cell of its own, so the circuits no longer collapse into each other (1.6b, 4.1, 4.3).
  - m7.4: the 6 crossings of the two tetrahedra are points; the 12 edges are split there (14 points, 24 strings).
  - m7.6: the icosahedron's 30 chords and 12 core lines are included (63 points, 372 strings, 142 cells).
Change from 0.16 (in 0.17):
  - Six new models m7.1-m7.6: the five platonic solids with their corners on the unit sphere, and the nested platonic compound (1.10). 22 models.
  - Z anchors for the lattices (m6.x): two fixed anchors on the z axis joined to the centre point, own switch and distance slider (1.3).
Change from 0.15 (in 0.16):
  - New models: m1.1 (one-segment line; the old m1.1 and m1.2 are now m1.2 and m1.3) and m2.3 (seven circuits, the electron shells, 1.6b). 16 models.
  - Anchors (fixed points) are now a general feature: two at every corner of a line end or of a lattice's outer polygon, with an on/off switch and
    the distance slider (1.3).
  - Settings are the same for every model and are remembered when the model is switched (Section 3). Per-model starting pressure is replaced by a
    button that computes the pressure that suits the model on screen (3.1).
  - allow3D: flat models stay flat unless it is on; models that start in 3D always move in 3D (8.4).
  - Line colouring: only one option, by length against starting length: red < 1, green = 1, blue > 1; off = grey (Section 9). Overlay (sphere) lines are pink.
  - Automatic step: the cell inradius now includes the curved segments (8.5), which a two-point cell (a lens) needs.
Change from 0.14 (in 0.15): ONE universal engine. Every model is points + strings + cells (Section 1.0) and every rule below applies to every model.
  - m3.1 and m3.2 are REDEFINED: free 3D points joined by fixed-bend arc strings, the same as m4.x (1.7, 1.7b). The axis-constrained ellipse
    arcs (m3.1) and the circumcircle arcs (m3.2) are gone, and so are their old equilibrium formulas; new numerical equilibria are in 1.7.
  - Arc strings have a smooth continuation beyond a sweep of 1.4 rad (1.0). Before this, energy blew up near chord = 2 rho.
  - m4.x inertia fixed: v0.14 used the CHORD length of an arc in the inertia sum, now the arc length (Section 5).
  - pent21: the 52 zero-length self-link strings left by merging points are dropped (1.5): 4298 strings, not 4350.
  - Universal defaults (Section 3): massByStrings on, mu = 1, allow3D derived from the geometry, tension colouring on.
  - Automatic step uses the smallest cell inradius or the smallest chord (8.5), and also runs for the double well / LJ laws on every model.
  - Section 1.8 now comes before 1.9 and the model list includes m4.x. Version header and model count corrected.
Earlier changes: 0.14 added m4.1-m4.3 and renumbered triangles (m5.x) and lattices (m6.x); 0.13 added m3.2; 0.10 removed damping and added Section 7
(Noether); 0.9 brought back the double-well and Lennard-Jones laws, each with its own built-in length.

Scope. The mathematics the code implements: what is computed, in what units, what is guaranteed.
Not the hypothesis, the interface or the motivation. Plain ASCII, so it can be pasted into code comments.
"code:" lines name the function or variable that implements a formula.

What the model is (everything else was removed, see 11). Every model uses all of it:
  1. ONE strength variable: the tension kT.
  2. A link law: how the pull of a string depends on its length (five laws; Section 2).
  3. An area law: every cell has an energy that grows as its area shrinks, a function of the area and kT only (Section 4).
  4. Inertia (Section 5; marked "to be reworked").
The logic of the circle (m2.1): a string under tension tries to shrink to a point, and the energy of the area
inside it grows without limit as that area is squeezed, which stops the collapse.

--------------------------------------------------------------------------------------------------
0. NOTATION AND CODE INDEX
--------------------------------------------------------------------------------------------------
  N            number of nodes                          code: N = physNodes.length
  x_i, v_i, a_i position, velocity, acceleration        code: physNodes[i].pos, .v, .a
  m_i          inertia of node i                        code: nodeMass[i]
  deg_i        number of strings at node i              code: degree[i]
  e = (a,b)    string; d_e = |x_b - x_a| its length     code: physEdges[e]
  len0_e       starting length of string e              code: physEdges[e].len0
  V(d), T(d)   link energy and tension, T = dV/dd       code: lawTU(d, kT, ell) -> [T, V]
  ell_e        own length of a string (double well, LJ)  code: params.lawScale * physEdges[e].len0
  kT           tension strength                         code: getForces().tension
  w            softening width of the constant law      code: params.softWidth
  f(A, kT)     area law, the energy of a cell of area A  code: params.areaLaw, areaTU(A, kT)
  A_c          current area of cell c (unit area = 1)   code: vecArea(), evalAll();  A0_c (starting area) only for the readout cellStats()
  K, U, E      kinetic, potential, total energy         code: computeEnergy() -> {T, U, E}   (U = evalAll())
  mu           string inertia per unit starting length  code: params.stringInertia
  S            fixed (anchor) nodes                     code: physNodes[i].fixed
Sign convention: F_i = -dU/dx_i, a_i = F_i / m_i.

--------------------------------------------------------------------------------------------------
1. THE NETWORK AND THE FOURTEEN MODELS
--------------------------------------------------------------------------------------------------
1.0 The universal model. Every model is a set of points, a set of strings between them, and a set of cells (closed loops of points and the
curved strings between them). The one energy is
      U = sum over strings of V(L_e)  +  sum over cells of f(A_c, kT)          (f = the area law, 4.3)
(cell term with the numerical guard of 4.3). Force = -dU/dx. A string is STRAIGHT (length L = chord c = |x_b - x_a|) or a circular ARC of fixed radius
rho_arc that keeps its starting bend (its own radius is stored; a string with no radius is straight). Models differ only in their starting
points, strings, cells and default settings, never in the physics. Anything stated for one model (a law, a conservation rule, the step rule,
a diagnostic) holds for all. Exception: m2.1 has one coordinate (R) but uses the same V and the same cell term.
Arc string with chord c: half angle a = asin(c / 2 rho_arc), sweep th = 2a (2 pi - 2a for a major arc), L = rho_arc th,
      dL/dc = sg / cos a,    sg = +1 minor arc, -1 major arc.
Cell area A = |polygon vector area| + sum over its arcs of the circular segment rho_arc^2 (th - sin th)/2 (sign: added for the bulge outward;
segment d/dc = 0.5 rho_arc (1 - cos th) sg / cos a). Forces on the polygon follow from the polygon area, and on each arc end from dL/dc and
dseg/dc, so the arcs are exact functions of the chord and everything stays a gradient (code: evalAll()).
Smooth continuation (ARC_AMAX = 1.4 rad, a 160 degree sweep): beyond the chord cm = 2 rho_arc sin(1.4) the length L and the segment area
continue along their tangent lines (slope dL/dc = sg / cos 1.4 = about 5.9 sg). The energy stays C1, with no singularity at c = 2 rho_arc
(code: ARC_AMAX). Without it the energy blew up in the curved models (up to 1e4) when a chord reached 2 rho_arc.
1.1 Graph G = (V, E), state (x_i, v_i) in R^3 x R^3. A model whose starting points all lie on z = 0 (flat) stays on the plane unless params.allow3D is
on; a model that starts in 3D (m3.x, m4.x) always moves in 3D (Section 8.4).
1.2 Models (dropdown order; model code, key):
  m1.1 line1      ONE unit segment on the x axis (2 chain points, plus 4 fixed anchors)
  m1.2 line100    100 unit segments on the x axis, centred on 0, 101 chain points (plus 4 fixed anchors)
  m1.3 line1000   1000 unit segments
  m2.1 loop1      ONE string closed on itself, one degree of freedom, its radius R (Section 1.4)
  m2.2 ring100    "circuit": 100 points on a circle, joined in a cycle, 100 strings
  m2.3 ring7      seven concentric circuits (electron shells) of 2, 8, 18, 32, 32, 18, 8 points (Section 1.6b)
  m3.1 sphere6    six points on the axes, three circles (xy, yz, zx) of four quarter arcs each, radius 1 (Section 1.7)
  m3.2 sphere8    the same six points, eight circles of three arcs each (Section 1.7b)
  m4.1 sph13ico   seam circles of 13 spheres, icosahedron at distance 1 (Section 1.9)
  m4.2 sph13ico1  same, icosahedron with edge 1
  m4.3 sph13cubo  same, cuboctahedron with edge 1
  m5.1 tri3       triangle, 3 points, 3 strings (side 1)
  m5.2 tri7       triangle with centre: 3 corners + 3 side midpoints + centre, 12 strings, 6 cells
  m6.1 hex25, m6.2 pent21, m6.3 dec21   planar lattices (1.5)
  m7.1 ico12      icosahedron          m7.2 dod20     dodecahedron        m7.3 hex8     hexahedron (cube)
  m7.4 stella8    star tetrahedron     m7.5 oct6      octahedron          m7.6 compound   the nested platonic compound (1.10)
1.3 Lines and anchors. Chain points x_k = -N_s/2 + k (N_s = 1, 100, 1000 segments), plus FOUR anchors: two at each end. An anchor is a FIXED node placed at
      corner + s * out + side,       s = anchorOffset (default 1, slider 0.2 .. 5), joined to the corner by one string.
Lines: corner = (x_0, 0) or (x_Ns, 0), out = (-1, 0) or (+1, 0), side = (0, +-1). Counts: m1.1 6 nodes / 5 strings; m1.2 105 / 104; m1.3 1005 / 1004.
Lattices (m6.x, new): the corners are the vertices of the convex hull of the outer points (hexagon 6, pentagon 5, decagon 10; points on a side
are not corners); at each corner two anchors, out = the unit vector from the origin through the corner, side = +-0.5 t (t = the unit vector
across it). Added nodes / strings: hex25 12 (1813 / 4356), pent21 10 (2005 / 4308), dec21 20 (1911 / 4190). The anchors do not take part in the
lattice construction of 1.5; they are added afterwards.
Z anchors (lattices only, params.zAnchorsOn, default on, own distance slider zAnchorOffset = z, default 1): two more FIXED nodes on the +z axis, at
(0, 0, z) and (0, 0, 2z), each joined to the CENTRE point (the node at the origin) by one string. They are on the same side, so they pull the centre
one way. With the spring law (T = kT d) a centre at (u_x, u_y, h) feels F = kT [ -2 u_x, -2 u_y, 3z - 2h ]: a constant pull of 3 kT z toward +z at the
start (so a lattice with z anchors is not force-free at the start: the centre rises, held back by its other strings, which with the spring law pull it down
with -kT d_c h for its d_c other strings) and a restoring pull toward the axis in the plane; the other laws differ. The z anchors need the third direction, so a lattice with z anchors on always moves in 3D (8.4). Counts: hex25
1815 nodes / 4358 strings, pent21 2007 / 4310, dec21 1913 / 4192 (both kinds of anchor included); with both kinds off they return to 1801 / 4344,
1995 / 4298, 1891 / 4170.
Anchor strings follow the same laws as any string; moving the slider sets each anchor string's starting length to its new length (so the slider
adds no force) and recomputes the inertia. Fixed nodes never move (skipped in the updates, reset each step) and have weight 0 in the centre of
mass. The anchors switch (params.anchorsOn, default on) decides how the graph is BUILT, so switching it rebuilds the model (the page reloads,
like a model switch) and the setting is remembered. No cells exist on the lines.
1.4 Loop (m2.1). One string of starting length C0 = 2 pi R0 whose ends meet. State: R and R'. R0 is the radius of m2.2,
R0 = 1 / (2 sin(pi/100)) = 15.92 (so that the 100 chords have length 1).
      U(R) = V(2 pi R) + f(pi R^2, kT)
      F_R  = -dU/dR = -2 pi T(2 pi R) - f'(A) 2 pi R,     f'(A) = dU/dA of the area law (4.3)
(the area term has the numerical guard of 4.3). Kinetic energy K = m R'^2 / 2, with m from Section 5
(one node with degree 2 and starting half-length C0 at each of its two ends; the inertia still uses the starting length). code: ringTU(R).
Equilibrium (spring law V = kT d^2 / 2, so T = kT 2 pi R): both terms scale with kT, so kT cancels and the balance reads
      -f'(A) / kT = 2 pi          with A = pi R^2.
Closed forms: gas A = 1/(2 pi), R = 0.2251;  wave A = (4 pi)^(-2/3), R = 0.2427;  inverse A = (2 pi)^(-1/2), R = 0.3564;  invsq A = pi^(-1/3), R = 0.4662.
The loop starts at R0 = 15.92 (the radius of m2.2), far outside these radii, so it starts hugely out of balance and is pulled in hard: expected.
Small oscillations (Hooke, no area law): angular frequency omega = 2 pi sqrt(kT / m).
1.5 Lattices. From the origin O, OUTER_XY and INNER_XY points (z = 0): (a) deduplicate at 1e-6; (b) candidate strings are all pairs
with no point strictly between them; (c) every proper crossing of two candidates becomes a node; (d) strings are split at nodes
lying on them. Strings are then converted to physics nodes, merging points closer than 1e-3.
      model    geometry  nodes  strings  cells
      m6.1     hex25     1801   4344     2544
      m6.2     pent21    1995   4298     2270    (46 points merged; the 52 strings that became zero-length self-links are dropped)
      m6.3     dec21     1891   4170     2280
The self-links of v0.14 contributed a constant energy and forced the automatic step to its floor (1e-6, so frames hit the 600-step cap);
dropping them changes no force.
1.6b m2.3, seven circuits. Seven concentric circuits (the electron shells), ring k (k = 1..7) with n_k = 2, 8, 18, 32, 32, 18, 8 points on a circle of
radius 1.5 k (first point at the top). The circuits are not joined to each other by strings, but the space between them is part of the model:
  cells: cell 0 = the disc inside ring 1; cell k (k = 1..6) = the REGION BETWEEN ring k and ring k+1, its area = area of ring k+1 minus area of ring k.
  Each region carries the area-law energy f(A, kT) (4.3) like any cell. The regions tile the disc of ring 7 without overlap.
Squeezing two neighbouring circuits together, or collapsing all of them, shrinks a region and is resisted. (In 0.16-0.17 every circuit had only the
pressure inside itself: nothing opposed the circuits collapsing onto each other; there each ring simply fell to a point under tension.)
Ring k >= 2: n_k straight strings in a cycle, like m2.2; polygon area (n/2) r^2 sin(2 pi / n). 118 points, 118 strings, 7 cells.
Ring 1 (2 points): a cycle of two points cannot be made of straight strings (both would lie on the same line and enclose no area), so it is two
curved strings of 120 degrees each (sweep th = 2 pi/3, half angle pi/3, radius rho_arc = chord / (2 sin(pi/3)), chord = 2 r = 3): a lens.
Its area is the two segments, 3.685; the region between ring 1 and ring 2 is the polygon of ring 2 minus this lens area (the lens's segments enter that
cell with a minus sign, and so do their forces). The two strings join the same two points and bulge to opposite sides. The lens cell has no polygon
area; its normal is fixed to z.
OLD (removed in 0.24): the force balance with ONE pressure rho for all regions, the staircase of pressures and the table of damped equilibrium radii
for rho = 0.828, 1, 5, 20 belonged to the pressure law P = rho kT and no longer apply. They have NOT been recomputed for the area laws: with the area
law the pressure of a region is -f'(A), which depends on its own area, so the rings no longer need one common number. How the seven circuits settle
under each area law has not been measured.
1.6 Triangles. Corners on a circle of radius 1/sqrt 3 (side 1). m5.2: each side is split at its midpoint, and each median
(corner to opposite midpoint) is split at the centroid (the origin), 12 strings, 6 cells; no midpoint-to-midpoint strings.
1.7 m3.1, sphere from three circles. Six points +-x, +-y, +-z (radius 1) and three circles, one in each coordinate plane (xy, yz, zx),
each through four of the points. Each circle is made of four CURVED strings (quarter arcs of radius 1), 12 arcs in all, each point on two
circles (degree 4). Every point is a FREE 3D point (no axis constraint); the arcs are fixed-bend arc strings as in 1.0. Each circle is one cell
(four arcs), starting area A0 = pi; no solid, no triangular faces. (v0.14 held the points on their axes and used quarter ellipses; that is gone.)
      U = sum over the 12 arcs of V(L)  +  sum over the 3 circles of f(A, kT),   A = polygon + 4 segments (1.0)
Starting state: chords sqrt 2, a = pi/4, L0 = pi/2, A = 2 + 4 (pi/4 - 1/2) = pi. With the area law the start is NOT force-free in general (the
v0.23 pressure pi/2 that made it exactly force-free is gone). OLD (removed): the table of equilibrium radii r for rho = 0.5 .. 6; not recomputed.
Links with built-in length use ell = lawScale x L0, L0 = pi/2.

1.7b m3.2, sphere from eight circles. Same six points, all free in 3D. Circle c is one of the eight triples (sx x, sy y, sz z), sx, sy, sz = +-1:
each circle passes through three points and is cut into three arc strings of radius rho_arc = sqrt(2/3) (the starting circle through three
points at distance sqrt 2): 24 strings, each point on four circles (degree 8 comes out of the network, nothing is set by hand). Each circle is one
cell (starting area pi (2/3) = 2.0944, used only for the readout). Arcs keep their starting bend; there is no longer a circle recomputed through the three moving points.
Starting arcs: chord sqrt 2, a = asin(sqrt 2 / (2 sqrt(2/3))) = asin(sqrt 3 / 2) = pi/3, L0 = 2 pi rho_arc / 3 = 1.7101. The start is not force-free under the
area laws. OLD (removed): the default rho = 2 pi/3 that made it force-free and the table of equilibrium radii for rho = 0.5 .. 6; not recomputed.
Links with built-in length use ell = lawScale x L0. Honest limit
only approximated by the polygon plus three fixed-radius segments.

1.9 m4.1, m4.2, m4.3: network from the seam circles of 13 spheres. Thirteen spheres of radius 1: one at the origin and twelve round it.
  m4.1 outer centres = icosahedron vertices at distance 1 (outer neighbours 1.0515 apart); m4.2 icosahedron with edge 1 (distance 0.9511);
  m4.3 cuboctahedron with edge 1 (distance 1). The spheres are a fixed overlay: they are drawn (translucent shells; grey xyz circles
  round each centre) and nothing in the physics depends on them.
  Seam circle: two spheres with centres d < 2 apart meet in a circle of radius rho_arc = sqrt(1 - d^2/4). Triple points: three spheres meet in
  two points; a point shared by four or more spheres is one point (so in m4.1 and m4.3 the origin is one point on 120 strings).
  Network: nodes = triple points (free in 3D); each seam circle is cut at its nodes into arc strings (1.0); each seam circle is one cell.
  m4.1: 173 points, 72 seam circles (7 or 20 points each), 660 strings. m4.2: 254, 78, 1,020. m4.3: 99, 72, 456.
  Starting area pi rho_arc^2 per seam circle (readout only). Links with built-in length: ell = lawScale x (starting arc length).
  OLD (removed in 0.24): the least-squares default pressure ratios (m3.1 pi/2, m3.2 2 pi/3, m4.1 1.440916, m4.2 1.259892, m4.3 1.189599) and the
  starting-force figures that went with them. There is no pressure to tune any more; the m4.x networks start out of balance and move when run.
  Honest limits: strings keep their starting bend and lie in the circle's mean plane (drawing only); arcs past a 160 degree sweep follow the
  tangent continuation of 1.0.

1.10 m7.x, platonic solids. Every solid is a network: corners are points, edges are strings (straight), faces are cells (the face's corners in
order, including any point that splits one of its sides; starting normal n0 from its starting vector area). Under the area law each face resists shrinking,
and the same law on the VOLUME of each solid holds it open (4.7). No centre point, no anchors in the plain models (switches add them). A fixed unit-sphere overlay (pink shell and xyz circles) is drawn.
  m7.1 icosahedron   12 points, 30 strings, 20 triangles; edge 1.0515; one orientation as in the 'Inner Solids' file (rotation atan2(1, phi)).
  m7.2 dodecahedron  20 points, 30 strings, 12 pentagons; edge 0.7136; the inner dodecahedron of the compound (the crossings of the icosahedron's
                     next-nearest chords) scaled to radius 1; each pentagon = the five corners nearest an icosahedron corner direction.
  m7.3 hexahedron    8 points, 12 strings, 6 squares; edge 2/sqrt 3 = 1.1547; one of the five cubes of the compound, scaled to radius 1.
  m7.4 star tetra.   the 8 corners of that cube, two tetrahedra (corner parity 0 and 1), and the 6 points where their edges cross (the cube's face
                     centres, radius 0.5774) as points of their own: 14 points, each of the 12 edges split in two (24 strings of length 0.8165), 8 faces
                     (each triangle's sides are split too, so a face is a loop of 6 points), plus core lines from a centre point to the 8 corners: 15 points,
                     32 strings.
  m7.5 octahedron    the face centres of that cube, scaled to radius 1: 6 points, 12 strings, 8 triangles; edge sqrt 2; plus core lines from a centre
                     point to the 6 corners: 7 points, 18 strings (centre degree 6).
  m7.6 compound      as in the 'Inner Solids' file: the icosahedron (radius 1, 12 points, 30 strings, 20 faces) and, nested inside, the dodecahedron
                     (radius 0.5628), five cubes and ten tetrahedra (their corners are corners of the dodecahedron, so they are shared points) and five
                     octahedra (corners at the cube face centres, radius 0.3249). Only the icosahedron's corners are on the unit sphere. Strings are
                     split where they pass through a corner of another solid (each tetrahedron edge, a cube face diagonal, passes through a face
                     centre = an octahedron corner). Also the icosahedron's 30 chords (next-nearest corners, split where they pass through the
                     dodecahedron corners) and core lines from the centre (an extra point at the origin) to every corner of the icosahedron (12), the dodecahedron (20; the cube
                     and tetrahedron corners are the same points) and the octahedra (30): 62 strings, so the centre has degree 62. 63 points (12 + 20 + 30
                     + the origin), 422 strings, 142 cells (20 + 12 + 30 + 40 + 40; chords and core have no faces).
  OLD (removed in 0.24): the force-free pressures per solid (m7.1 1.7321 ... m7.6 1.2026) belonged to the pressure law. With the area law no value is set.
1.8 Cells. m2.2 and m3.1 to m6.3 (not m1.1, m1.2) have cells; m2.1 is one cell. Planar models: the bounded faces of the planar graph at
t = 0 (Section 4.1). Circle models (m3.x, m4.x): one cell per circle (Section 4.1). Solids (m7.x): one cell per face (1.10). m2.3: a disc and six regions between circuits (1.6b).

--------------------------------------------------------------------------------------------------
2. LINK LAWS
--------------------------------------------------------------------------------------------------
A string of length d has energy V(d) and tension T = dV/dd (> 0 pulls the ends together). Force on its ends:
      F_a = + T(d) n,   F_b = - T(d) n,   n = (x_b - x_a)/d        code: computeForces(): f = T/d, F_a = f (x_b - x_a).
Strings with d^2 < 1e-10 are skipped. U_link = sum over strings of V(d_e). There is no rest-length switch.
2.1 Laws that pull all the way to length 0 (T >= 0):
      spring    ('hooke')    V = kT d^2 / 2                       T = kT d
      constant  ('constant') V = kT w ln cosh(d/w)                T = kT tanh(d/w)         w = softWidth (default 0.05)
      soft      ('soft')     V = kT d^2 / (2 (1 + d^2))           T = kT d / (1 + d^2)^2
Spring: pull grows with length. Constant: for d >> w the pull is about kT at any length (near 0 it is a spring of stiffness kT/w; code:
linkEnergyConstant). Soft: pull peaks at d = 1/sqrt 3 with T_max = 3 sqrt 3 kT / 16 = 0.325 kT, then fades to 0.
2.2 Laws with a built-in length ell (a string of these laws never reaches length 0, because they push back below ell):
      ell_e = lawScale * len0_e   (lawScale default 0.5, slider 0.05 .. 1.5; len0 = the string's starting length;
                                    for the loop m2.1, ell = lawScale * C0)
      double well ('double'):  x = d - ell, h = wellGap * ell (wellGap default 0.3), A = kT / (2 h^2)
                               V = A x^2 (x + h)^2,   T = 2 A x (x + h)(2 x + h)
                               wells at d = ell and d = ell - h (both V = 0), hump at d = ell - h/2 of height kT h^2 / 32;
                               near d = ell it is a spring of stiffness kT.
      Lennard-Jones ('lj'):    V = eps [ (ell/d)^12 - 2 (ell/d)^6 + 1 ],  eps = kT ell^2 / 72,   T = 12 eps (u^6 - u^12)/d,  u = ell/d
                               minimum V = 0 at d = ell with stiffness kT; below d = 0.45 ell the energy continues as a straight line
                               with the slope it has there (about 5300 kT / ell... for ell = 1), so numbers stay finite.
      With lawScale = 1 every string starts at its own length (zero force); below 1 a string wants to be shorter than it starts.
2.3 Bounded spring ('bounded'): ONE rest length for every string in every model - the number 1 (unit length). No per-string or per-model length.
      x = d - 1
      V = kT x^2 / (2 (1 - x^2)),     T = dV/dd = kT x / (1 - x^2)^2
      Near d = 1 it is a spring of stiffness kT. V -> infinity at d = 0 and d = 2 (the walls). lawScale and len0 are NOT used.
      For |x| > 1 - wallGap (d < wallGap or d > 2 - wallGap; wallGap default 0.02) the energy continues as a straight line with the tension it has at |x| = 0.98 (constant; about 625 kT at wallGap 0.02, 2.5e5 kT at 0.001),
      the same idea as the Lennard-Jones continuation; T is continuous at the join.
      Consequence of universality: a string that STARTS outside (0.02, 1.98) begins in the straight-line zone and is pulled in hard. Starting lengths:
      most models lie inside (m2.3 now: 0.11 .. 0.77); the lattices m6.1-m6.3 have many tiny strings below 0.02 (hex25 1338, pent21 2152, dec21 1390).
      A smaller wallGap is a harder wall but a much stiffer one: the time step must shrink about like wallGap^(3/2). Tested (OLD pressure runs, v0.20):
      wallGap 0.02 is workable, 0.01 and 0.005 exceed the 600-step cap on m2.3, m4.1 and the lattices and drift grows.
      The auto step size limits h by the distance of every string to the nearer wall (3a).
All six satisfy T = dV/dd exactly (checked numerically, Section 12).

--------------------------------------------------------------------------------------------------
3. THE TENSION SLIDER AND OTHER PARAMETERS
--------------------------------------------------------------------------------------------------
Tension slider s in [-1, 1] maps piecewise linearly through (lo, base, hi) = (0, 0.05, 0.40):
      kT = base + s (hi - base) for s >= 0,   kT = base + s (base - lo) for s < 0.        code: mapNorm(), getForces()
Default kT = 0.05. kT is the only strength: the area law (4.3) is proportional to kT for every law, so changing kT
changes the cell energy with it (kT x 8 gives cell energy x 8.00; the gas law is -kT ln A, also proportional to kT). The equilibrium
of the loop and of every other balance in which only link and area energy act does not depend on kT (1.4).
Other parameters: area law wave, substeps 20 (4..60), softWidth 0.05, lawScale 0.5, wellGap 0.3, anchorOffset 1, autoStep on.
Settings are the SAME for every model (code: UNIVERSAL_DEFAULTS gives the first values: linkLaw spring, areaLaw wave, massByStrings on, mu = 1, line
colouring on, pink overlays on, anchors on, anchor distance 1, allow3D off). They are saved in the browser tab (sessionStorage) when changed or
when the page unloads and read back after a model switch or reload, so nothing has to be set again. 'run' is never saved. In v0.15 each model
loaded its own defaults (a model's pressure, colouring and 3D setting); that is gone, and so is the pressure itself.
3.1 (removed in 0.24) The button that set the pressure to suit the model on screen, and the function idealPressure(), are gone: there is no pressure to set.

--------------------------------------------------------------------------------------------------
4. CELL AREA ENERGY (the area law; everything from kT)
--------------------------------------------------------------------------------------------------
4.1 Cells. Bounded faces of the planar graph at t = 0, found once at load: sort neighbours of each node by angle, follow half-edges
(u -> v) taking at v the neighbour just clockwise of u. Faces with signed area > 1e-6 are kept (the outer face is negative).
Each cell stores its corners (counter-clockwise), its arcs and its starting area A0 (used ONLY for the readout of 4.5 and for the start-geometry buttons; it is in no energy and no force). No topology change during the run. code: buildCells().
Circle models (m3.x, m4.x): one cell per circle, its corners being the circle's points in order and its edges the circle's arcs; the starting
normal n0 comes from the starting vector area. Cell area with arcs is polygon + segments (1.0). A region between two circuits (m2.3) has an outer loop and a hole loop (the inner circuit): its vector area
is S_outer - S_hole, its arc segments are those of the outer loop minus those of the hole; the force on a corner of the hole loop is the negative of the usual
one. The step estimate 2A / perimeter uses both loops (for a thin region it gives the width).
Euler's formula gives 2310 inner faces for pent21 (the finder returns 2270 here: 20 tiny faces of area 3.5e-7 fall below the
threshold and carry no area energy, plus the merged points of 1.5; see open issue 10.9).
4.2 Area. A_vec = 1/2 sum_k x_k cross x_{k+1}, A = |A_vec|: depends only on shape, and a cell bent out of the plane keeps its area.
4.3 Energy. One function of the current area A and kT, the same for every cell of every model (A in absolute units, unit area = 1):
      law      U = f(A, kT)       dU/dA
      off      0                  0
      gas      -kT ln A           -kT / A
      wave     kT / sqrt(A)       -kT / (2 A^1.5)            (default)
      inverse  kT / A            -kT / A^2
      invsq    kT / A^2          -2 kT / A^3
Nothing depends on the starting area, a cell's size or the model. The 'pressure' of a cell is -dU/dA (> 0 resists shrinking).
Numerical guard (NOT physics): below one tiny absolute area AREA_MIN = 1e-12, the same for every cell, the energy continues as the straight line
through (AREA_MIN, f(AREA_MIN)) with slope f'(AREA_MIN), so that the energy and force stay finite if an area reaches zero. Normal runs never get there.
The gas law is negative for A > 1 and unbounded below as A grows, so the total energy can be negative; the laws have no upper limit on area except
that the link energy then grows. code: sizeLawRaw(), sizeTU(), areaTU().
4.3a The same laws for every enclosed space. Let S be the size of the space (area A of a face, dimension 2; volume V of a solid, dimension 3; unit size = 1):
      law      U(S, dim)             dU/dS
      gas      -kT ln S              -kT / S
      wave     kT / S^(1/dim)        -kT / (dim S^(1/dim + 1))          (dim 2: kT / sqrt(A); dim 3: kT / V^(1/3))
      inverse  kT / S                -kT / S^2
      invsq    kT / S^2              -2 kT / S^3
Only the wave law has the dimension in it (the user's rule: kT / size^(1/dimension)). For gas, inverse and invsq the law is applied to the size itself,
so a solid follows -kT ln V, kT / V, kT / V^2. THIS IS MY CHOICE where the rule was not given: see open issue 10.13. Guard: S below 1e-12 continues as a
straight line (the same absolute number for area and volume); numerical guard, not physics. code: sizeTU(S, kT, dim); areaTU = dim 2; volTU = dim 3.
4.4 Force. u = A_vec / A,   F_k = -f'(A_eff) (1/2) u cross (x_{k-1} - x_{k+1}),   A_eff = max(A, AREA_MIN)  (sign: the area law pushes the corners outward).
The forces on one cell sum to zero; linear and angular momentum are conserved by this term. code: evalAll() (the cell loop; only when the area law is not off).
4.5 A cell is counted flipped when the z component of A_vec is negative. "Smallest cell" = min A_c / A0_c (a readout only, the one place A0 is used). code: cellStats().
4.7 Volume energy of a solid (m7.x). A solid is a list of faces (loops of points, including the points that split their sides), each with a sign s = +1 or -1
that makes it outward (fixed once at the start from the face's start normal against the vector from the solid's own centre; a solid's centre is the mean of its
corners). For a face with loop p_0 .. p_{n-1} and apex c (the face's own middle point, or the mean of its corners if it has none):
      W = sum_k p_k cross p_{k+1},      V_face = s c . W / 6,      V = sum over the faces of the solid.
(the tetrahedra 0, c, p_k, p_{k+1}; for a closed surface V does not depend on the origin, and bent faces work because the apex is a point of the face's own
middle). Surface S = sum of the triangle areas (c, p_k, p_{k+1}); thickness t = 3 V / S (for a sphere: the radius). Energy U = f(V, kT, 3) (4.3a).
Force: F = -(dU/dV) grad V with, for the corner p_k of a face,
      grad_k V = s/6 [ c cross (p_{k-1} - p_{k+1}) + W / n ]     (the W/n term is the apex c = mean of the corners; for an own middle point the apex gets s W / 6)
Each solid holds its own volume, also where solids overlap (compounds). Linear and angular momentum are conserved (the gradient sums to zero over a closed surface).
Orientation sign s is fixed at the start: a solid turned inside out has V < 0 and is pushed back out by the guard line. code: SOLIDS, evalAll() (volE).
Modes ('Solids hold energy in'): faces + volume (default); faces only (identical to 0.24); volume only (the faces carry no energy, but still enter the step estimate).
4.6 Limits. Topology is fixed: nothing stops a node from crossing a string of a non-adjacent cell with all areas still positive.
The face term exists for planar graphs, circle networks and the faces of the m7.x solids; the volume term (4.7) only for the m7.x solids (m3.x and m4.x have circles, not closed surfaces, so no volume).

--------------------------------------------------------------------------------------------------
5. INERTIA (to be reworked)
--------------------------------------------------------------------------------------------------
      m_i = [ max(1, deg_i) if massByStrings else 1 ] + mu sum over strings e at i of (len0_e / 2)
len0 is the STARTING string length (arc length for an arc string; a constant), so m_i is a constant. (v0.14 used the chord for the m4.x arcs: fixed.) Total string inertia = mu sum_e len0_e (a string of linear density
mu). Examples: line interior node m = 2 + 1 = 3, end node 3 + (1 + 2 sqrt 2)/2 = 4.91; loop m = 2 + mu C0 = 102.0 (massByStrings and mu = 1). Defaults are now the same everywhere: massByStrings on, mu = 1 (v0.14: mu = 0 on lattices and triangles)..
Kinetic energy K = 1/2 sum m_i |v_i|^2. Centre of mass weights are m_i for free nodes and 0 for fixed ones (code: cmW).
Property (Hooke law, massByStrings, mu = 0): the link force on node i is kT deg_i (c_i - x_i), c_i = mean neighbour position, so
a_i = kT (c_i - x_i), independent of deg_i, and every angular frequency satisfies omega^2 <= 2 kT.
Open question: what inertia the hypothesis requires. The two terms here (number of strings, string mass) are placeholders.

--------------------------------------------------------------------------------------------------
6. TOTAL ENERGY
--------------------------------------------------------------------------------------------------
      U = U_link + U_cells,   E = K + U.
Every force is -dU/dx, so E is conserved by the continuous dynamics, as are linear momentum sum m_i v_i and
angular momentum about the centre of mass (when no node is fixed). The drift readout is |E - E_ref| / |E_ref| (the gas law can give a negative E; absolute if
|E_ref| < 1e-6), E_ref being the energy at the last reset (reset, scramble, parameter change).

--------------------------------------------------------------------------------------------------
7. SYMMETRIES AND CONSERVATION (Noether's theorem)
--------------------------------------------------------------------------------------------------
Noether's theorem: every continuous symmetry of the action gives a conserved quantity. Applied to U(x_1..x_N) with kinetic energy K:
  time translation   (U does not depend on t)            ->  energy E = K + U
  space translation  (U unchanged by x_i -> x_i + c)     ->  linear momentum P = sum m_i v_i
  rotation           (U unchanged by rotating all x_i)   ->  angular momentum L = sum m_i x_i cross v_i
U here is built only from string lengths d_e (translation- and rotation-invariant) and cell areas |A_vec| (also invariant), plus
constants (len0, kT); nothing depends on time, position or direction, so all three symmetries hold and E, P and L are conserved.
Where the code breaks a symmetry, the matching quantity is NOT conserved (by design):
  - fixed anchors (lines), freezeShell, lockOuter: fixed points are an external frame -> P and L are not conserved (energy still is,
    since the constraint is static). Measured on line100: |dP| 0.2, |dL| 10 over 200 frames (LJ: 0.002 and 0.03).
  - plane constraint (allow3D off): rotations about the x and y axes are no longer symmetries (only L_z is); P_z = 0.
  - Pac-Man box (wrapBox): a boundary at fixed positions -> P and L change at the wrap.
  - Loop (m2.1) has one coordinate, the radius R: translation and rotation do not exist for it; only E is conserved.
  - Damping would break time-translation (a friction term is not derived from any time-independent U); it was removed in 0.11.
The integrator (velocity Verlet, 8.1): E is conserved only approximately, with a bounded oscillation (order h^2); P and L are conserved to
rounding, because the scheme preserves momentum maps of linear symmetries.
Measured in v0.15 with the OLD pressure law (kept as history; node, 200 frames, random starting displacement and velocity, pressure rho = 3, free nodes only). The new measurement is in Section 12:
      version  law      max |dE/E|    |dP|        |dL| (about origin)
      ring100  spring   1.1e-6        1.1e-13     1.1e-12     (planar and 3D)
      ring100  LJ       1.1e-6        2.2e-13     1.8e-11
      tri3     spring   9.4e-7        1.2e-16     9.5e-17
      tri3     LJ       4.4e-5        2.1e-15     1.3e-14
      tri7     spring   3.5e-5        6.1e-16     5.2e-16
      tri7     LJ       5.6e-5        3.0e-15     1.4e-14
      hex25    spring   4.3e-5        8.8e-15     3.6e-15
      hex25    LJ       7.1e-5        2.6e-14     2.3e-14
      line100  spring   2.8e-6        1.9e-1      1.5e+1      (4 fixed anchors break P and L)
The side-panel shows E, the drift |E - E_ref|/E_ref, |P| (free nodes) and |L| (about the centre of mass).

--------------------------------------------------------------------------------------------------
8. TIME INTEGRATION
--------------------------------------------------------------------------------------------------
8.1 Velocity Verlet (kick-drift-kick), step h: v += (h/2) a;  x += h v;  recompute a;  v += (h/2) a. code: physicsStep(dt).
Symplectic and second order: energy error stays bounded (order h^2). Locked nodes (fixed anchors, freezeShell, lockOuter) are
skipped and reset to their rest position each step with v = 0.
8.2 Frame: simulated time 1.0 per displayed frame, substeps steps of h = 1/substeps (default 20) unless 8.5 applies.
8.3 (removed in 0.11) There is no damping: the motion is conservative, so nothing leaves or enters the system.
8.4 Plane constraint (allow3D, default off, applies to FLAT models only: effective3D = allow3D, or the model starts in 3D, or the lattice has z anchors). Not effective3D: after every drift z = 0, v_z = 0, and the z acceleration is set to 0, so the motion
is exactly planar. On: all three components evolve. Nothing is added when it is switched on, so a state that is exactly flat has no
force out of the plane and stays flat until the planar motion itself breaks the symmetry. Switching off sets z = 0, v_z = 0.
8.5 Stability and automatic step (active when autoStep and ((the area law is not off and cells exist) or the law is double well, LJ or bounded); every model). Linearisation
M x'' = -K x, K = sum over strings B^T [ V'' n n^T + (V'/d)(I - n n^T) ] B. For the spring law the string part is positive; the stiff part is the
cell wall: stiffness near a small area f''(A) (dA/dx)^2 plus f'(A) (d2A/dx2); f'' = kT/A^2 (gas), 3 kT/(4 A^2.5) (wave), 2 kT/A^3 (inverse), 6 kT/A^4 (invsq), so the
steeper the law the stiffer a thinning cell. A fixed h then fails. Rule: inside one frame, repeat until time 1.0 or 600 steps (AUTO_STEP_CAP):
      a_max, v_max over unlocked nodes;  r_min = min of lastMinR (smallest cell 2 A / perimeter, A = polygon area + curved segments) and lastMinChord
      (smallest chord, all strings); floor 1e-6 (the loop: R).
      h = min( 1/substeps, sqrt(0.25 r_min / a_max), 0.25 r_min / v_max, remaining time ).
For a solid the thickness 3 V / S (4.7) also enters r_min (never below 1e-6 through the floor). (The area-law case and the double well / LJ / bounded case share this one rule for every model.)
At the cap the frame ends early (slow motion instead of blow-up). This is a heuristic, not a stability proof.
Spring bound without cells: omega^2 <= 2 kT deg_max / m (constant masses).

--------------------------------------------------------------------------------------------------
9. DIAGNOSTICS
--------------------------------------------------------------------------------------------------
Shortest string, standard deviation of d_e / len0_e, share of strings below 0.88 len0, order inversions of the chain (lines only),
mean string length (x start), cells (flipped) and smallest cell. The side panels show only what exists for the model on screen (centre rows
need a centre point, cell rows need cells, the inversion count needs a line), and the INFO panel describes only the model shown.
Line colouring (one option, 'colour lines by tension'): r = L / L0 (current over starting length). r < 1 red, r = 1 green, r > 1 blue; the colour
fades from green with |r - 1| and is fully red or blue at 20% off. Off: every line grey. The loop uses r = R / R0. (v0.15 coloured by the tension T
and had more colour options; they are removed.) The overlay lines (spheres, xyz circles, the lattice disc) are pink.

--------------------------------------------------------------------------------------------------
10. OPEN MATHEMATICAL ISSUES
--------------------------------------------------------------------------------------------------
  1. Inertia is a placeholder (5).
  2. Lines (m1.1, m1.2, m1.3) have no cells: with the first three link laws they simply contract; only double well / LJ / bounded stop them.
  3. Cell topology is fixed; non-adjacent crossings are not prevented (4.6). The cell term exists only for planar graphs and circle networks.
  4. The automatic step rule has no stability proof (8.5). Section 12 lists the models and laws that hit the 600-step cap.
  5. The constant law is a spring of stiffness kT/w near d = 0, so its stiff region depends on w.
  6. Arc strings keep their starting bend (1.0): the shape of an arc is assumed, not relaxed; beyond a 160 degree sweep the energy is a tangent-line
     continuation, not a derived law.
  7. WHICH AREA LAW IS CORRECT IS UNDECIDED. The dropdown exists to rule laws out against each other, not to pick the best-looking one. The four
     laws give different balance sizes (m2.1 radius 0.2251 / 0.2427 / 0.3564 / 0.4662, m5.1 side 0.8165 / 0.7972 / 1.1139 / 1.3867) and different stability.
  8. m6.x lattices and other models with tiny cells start far out of balance and push outward hard; this was not corrected (no rescaling).
  9. The cell finder (4.1) skips cells with area below 1e-6, so those cells do NOT follow the area law: the known case is 20 cells in pent21 (m6.2,
     area 3.5e-7). (Not every cell below 1e-6 is a defect of the model; but they carry no energy, which breaks the "every cell, same rule" statement.)
  10. 3D solids (m7.x) hold face-area AND volume energy since 0.25 (4.7). The sphere models m3.x and m4.x are circles, not closed surfaces: no volume energy.
  11. Inertia still uses each string's STARTING length (5), which is a per-string size, against the universality rule.
  13. The volume law for gas, inverse and invsq was not specified: only wave (kT / V^(1/3)) was. I applied each of them to V itself (4.3a). UNDECIDED.
  14. OVERLAPPING SOLIDS EACH HOLD THEIR OWN ENERGY (m7.3 five cubes, m7.4 ten tetrahedra, m7.5 five octahedra, m7.6 22 solids). The energy of the space
      where several solids overlap is counted once per solid. UNDECIDED whether that is right.
  15. Volume of the nested m7.6 solids: the inner solids are tiny (volumes down to 0.046); with faces + volume the m7.6 starts with the energy raised from
      18.5 to 20.8 (wave) and, with the inverse laws, to 51 and 461 (inverse, invsq); the invsq drift is 2.9e-2.
  16. The orientation sign of a face is fixed at the start from a convex start; if a model were started inside out, the sign would be wrong.
  12. The gas law makes the total energy negative for areas above 1; it has no minimum in area, only the link energy stops large areas.

--------------------------------------------------------------------------------------------------
11. REMOVED (and why)
--------------------------------------------------------------------------------------------------
Pressure (P = rho kT), the per-model pressure, the pressure slider, the ideal-pressure button, cellPressure(), idealPressure(), the A0-based energy and the FACE_AMIN cut-off (0.24); Damping; pair repulsion; quantized tension and repulsion (the energy readout was not the potential of the quantized force); the rest-length
toggle (strings now always want length 0); the string-length wall; kicks, jitter and the pulse (nothing is injected); the 1e-4 out-of-plane offset; the axis-constrained ellipse arcs of m3.1 and the circumcircle arcs of m3.2 (0.14); zero-length self-link strings (1.5); the per-model
energy and step code (everything runs through evalAll()).

--------------------------------------------------------------------------------------------------
--------------------------------------------------------------------------------------------------
12. VERIFICATION RECORD, 0.25 (28 December 2026; node, with THREE / DOM stand-ins running the page's own code; NOT run in a real browser)
--------------------------------------------------------------------------------------------------
Method as in 12.0 below. Link law spring (hooke), kT 0.05, area law = volume law as chosen.
12.A Solids and starting volumes (radius 1). PASSED. Solids per model: m7.1 1, m7.2 1, m7.3 5, m7.4 10, m7.5 5, m7.6 22 (as required). Cells unchanged
   (20, 12, 30, 40, 40, 142): no face is shared by two solids in these models, so no face was merged.
      icosahedron 2.5362   dodecahedron 2.7852   cube 1.5396   octahedron 1.3333   tetrahedron 0.5132
   (m7.6 holds the solids at their own nested radii: 2.5362, 0.4964, 0.2744, 0.0915, 0.0457 = the unit-radius volumes times radius^3.)
12.B Force = -dU/dx (central differences h = 1e-6, 40 random coordinates, random 3D displacement 0.04), every m7.x model, every area law, all three
   modes (faces + volume, volume only, faces only). PASSED. Worst relative error: 4.1e-5 (m7.1, faces only, gas); every other case <= 6e-6; the volume
   term alone <= 3.8e-6. m7.1 includes the face middle points as apex.
12.C Dynamics, 60 frames, 20 substeps, auto step on, hooke link law, from the start state of each model (faces + volume, default):
      energy drift, anchors on:   m7.1 <= 3.4e-5 (invsq), m7.2 <= 1.2e-5, m7.3 <= 1.3e-5, m7.4 <= 2.9e-5, m7.5 <= 1.4e-5,
                                   m7.6: gas 1.9e-5, wave 2.0e-5, inverse 4.9e-4, invsq 2.9e-2.   No 600-step cap hit in any of them.
      energy drift, anchors off:  same sizes (m7.6 invsq 2.9e-2, inverse 4.9e-4); momentum |p| / (sum m |v|) between 2e-17 and 1e-15 on every model and law
                                   (conserved).
      volume only, anchors off:   m7.1 wave 3.5e-4 (26 steps a frame), gas 4.2e-4 with ONE frame at the 600-step cap; m7.6 wave 2.6e-4, gas 1.6e-4 with ONE
                                   frame at the cap, invsq 1.7e-2; everything else <= 7e-5; momentum conserved (<= 8e-15).
      faces only:                  identical to v0.24 (m7.6 E0 18.519, drift 1.7e-5): the new code changes nothing when the volume is switched off.
   Nothing blew up. The starting energy rose (faces + volume against faces only: m7.1 2.59 against 2.55 for wave with anchors off; m7.6 20.8 against 18.5).
12.D One cube (8 points, 12 strings, 6 faces, 1 solid; spring + wave; a test model added to a COPY of the geometry file, not in the sim). Balance side by
   bisection of the force along the scale, at kT 0.05 and kT 0.26 (identical):
      faces only 0.7937 (expected 0.794)   volume only 0.4368 (0.437)   faces + volume 0.8355 (0.836; exactly (7/12)^(1/3) = 0.83546)
   Closed forms: 12 s = 6 / s^2 (faces), 12 s = 1 / s^2 (volume), 12 s = 7 / s^2 (both). The gradient at the balance is 1e-17 (all components).
12.E Damped relaxation, damping in the TEST only (exp(-0.4 h) on the velocities, 60000 steps of h = 0.05), starting from a 2 x 1 x 0.5 box and from a cube of
   side 0.8 with one face twisted by 25 degrees. In all six runs the shape returned to a cube (all 12 sides equal to 1e-4, twist 0.00 degrees):
      faces only: side 0.7937 | volume only: side 0.4368 | faces + volume: side 0.8355.   Both starts, all three settings.
   (This single cube has no neighbours; it says nothing about the compounds.)
12.F Settings: solidsMode saved and restored with the other settings (checked: 'volume' came back, an invalid value falls back to 'both') and read from the
   URL (solidsMode=faces). The switch is added only when the model has solids (m7.x). m1-m6 unchanged: energy and accelerations of 11 models identical to v0.24
   (differences <= 2e-11, rounding of the new power function). All 22 models load. 
12.G Not checked: a real browser (drawing, the new dropdown), GitHub upload. The m7.6 inverse and inverse-square laws drift more (4.9e-4, 2.9e-2): see 10.

The record of 0.24 (area law) follows unchanged.

12. VERIFICATION RECORD, 0.24 (28 December 2026; node, with THREE / DOM stand-ins running the page's own code; NOT run in a real browser)
--------------------------------------------------------------------------------------------------
Method: the real files (geometry.js, math.js, ui.js) loaded in one script context; spring link law unless stated; kT 0.05 unless stated.
12.1 Force = -dU/dx (central differences, h = 1e-6, 40 random coordinates per case, random 3D displacement). PASSED, worst relative error:
      model   gas      wave     inverse  invsq
      m2.1    1.3e-9   2.1e-9   1.5e-9   2.2e-9
      m2.2    1.1e-6   2.2e-6   1.3e-5   5.7e-7
      m2.3    2.4e-7   1.2e-6   7.1e-7   9.9e-7
      m3.1    1.5e-7   1.0e-7   8.3e-8   3.5e-8
      m4.1    1.4e-6   3.9e-7   6.0e-8   6.0e-7
      m5.1    5.1e-9   5.2e-9   3.8e-9   7.2e-9
      m5.2    5.2e-9   1.5e-8   2.5e-9   8.7e-10
      m6.1    4.3e-7   6.1e-7   2.5e-6   1.4e-5
      m7.1    5.8e-7   1.6e-7   7.0e-6   2.0e-7
      m7.6    8.2e-7   3.3e-7   5.6e-7   6.0e-5
   (The larger values come from large forces and the finite-difference step, not from a disagreement: all are far below 1e-3.)
12.2 Balance sizes (spring link law, bisection of the force). PASSED:
      m2.1 radius      gas 0.2251   wave 0.2427   inverse 0.3564   invsq 0.4662
      m5.1 side length gas 0.8165   wave 0.7972   inverse 1.1139   invsq 1.3867
   (The inverse m2.1 value is 0.35637, i.e. 0.3564 rounded; 0.3563 was expected, a difference in the last rounded digit only.)
   Closed forms: m2.1 -f'(A)/kT = 2 pi with A = pi R^2 (1.4); m5.1 -f'(A)/kT = 2 sqrt 3 with A = (sqrt 3 / 4) s^2.
12.3 The same sizes at different kT (0.05, 0.26, 0.025): identical to the digits above. PASSED.
12.4 Dynamics (60 frames, 20 substeps, spring link law, auto step on, random perturbation not used: each model runs from its own start).
   Energy drift |dE|/|E_ref| over the run and cap hits (frames in which the 600-step cap was reached); momentum on the free models (anchors off):
      NO PROBLEM (drift <= 1e-4, no cap, any law): line1, line100, line1000, ring100 (about 1e-8), sphere6, sphere8, sph13ico, sph13ico1, sph13cubo, tri3,
        ico12, dod20, hex8, stella8, oct6 (m7.1-m7.5 and the m3 / m4 / m5 models). Momentum |dP| about 1e-16 on every free model.
      tri3 invsq 1.6e-4; sph13ico1 invsq 8.1e-5.
      NOT CLEAN:
        loop1 (m2.1): starts at R0 = 15.9, far out of balance (E0 about 250). Gas BLOWS UP at frame 47. Drift 1.4e-2 (wave), 1.0e-2 (inverse), 1.5e-1 (invsq).
        ring7 (m2.3): gas 9.0e-4, wave 3.2e-3, inverse 0.40 (up to 67 steps a frame), INVSQ UNSTABLE: drift 1.8e+4, 600-step cap in 27 of 60 frames.
        tri7: gas 2.2e-5, wave 5.6e-5, inverse 1.9e-3, invsq 1.5e-2 (92 steps a frame).
        compound (m7.6): gas 1.4e-5, wave 1.7e-5, inverse 2.9e-4, invsq 1.8e-2.
        LATTICES hex25, pent21, dec21 (15 frames each, anchors off): AT THE 600-STEP CAP IN EVERY FRAME UNDER EVERY LAW (see list below). Drift 2e-5 .. 8e-3.
   Lattice detail (frames at the cap / frames run; E0 = starting energy; drift):
      hex25   gas E0 984      drift 3.9e-5   cap 15/15 | wave: not finished (harness time limit at frame 14, capped) | inverse E0 6.1e+5 drift 1.8e-3 cap 15/15 | invsq E0 1.0e+10 drift 7.6e-3 cap 15/15
      pent21  gas E0 947      drift 2.4e-5   cap 15/15 | wave E0 1.1e+4 drift 3.9e-4 cap 15/15 | inverse E0 2.5e+6 drift 1.4e-3 cap 15/15 | invsq E0 4.6e+11 drift 5.9e-3 cap 15/15
      dec21   gas E0 871      drift 8.8e-5   cap 15/15 | wave E0 6.6e+3 drift 9.2e-4 cap 15/15 | inverse E0 5.8e+5 drift 3.3e-3 cap 15/15 | invsq E0 1.0e+10 drift 9.8e-3 cap 15/15
   The lattices have thousands of tiny cells (areas far below 1): f grows to huge values (hex25 E0 984 gas, 1e+4 wave, 6e+5 inverse, 1e+10 invsq), they
   push outward violently, and the time step needed is tiny. This is the expected result of the unit-area rule on tiny cells and was NOT tweaked away.
   hex25 under the wave law did not finish 15 frames inside the test time limit (my test harness stopped it at frame 14), which is the same symptom.
12.5 Settings. Old saved 'pressure' value ignored (checked); areaLaw saved and restored (gas came back as gas) and kept across a model switch; an
   invalid saved value falls back to wave; the URL parameter areaLaw=invsq is read. PASSED.
12.6 All 22 models load with the default wave law and give a finite energy (m1.1, m1.2, m1.3, m2.1, m2.2, m2.3, m3.1, m3.2, m4.1-m4.3, m5.1, m5.2,
   m6.1-m6.3, m7.1-m7.6). PASSED.
12.7 Not checked: the page in a real browser (drawing, dropdown behaviour, the three.js scripts on unpkg); GitHub upload.


OLD RECORDS (v0.15 - v0.20; they used the PRESSURE law, which is gone; kept as history only, none of their pressure numbers apply now).
VERIFICATION RECORD (v0.19; 22 December 2026; node, with THREE / DOM stand-ins running the page's own module code)
--------------------------------------------------------------------------------------------------
Added in 0.19 (same method; m7.4, m7.5, m7.6, m7.1; random 3D displacement, pressure 1.5):
  - Force = -dU/dx: error / largest force <= 1.4e-8 on every law; |dP|, |dL| <= 5e-14; energy drift <= 2.7e-5.
  - Counts read back from the page: m7.4 15 / 32 / 8, m7.5 7 / 18 / 8, m7.6 63 / 422 / 142. Not checked in a browser.
Added in 0.18 (same method; m2.3 with regions, m7.4, m7.6, hex25 with the new z anchors; random 3D displacement, pressure 1.5 or 1):
  - Force = -dU/dx: error / largest force <= 1.6e-8 on m2.3, m7.4, m7.6 and <= 2.1e-9 on the hexagon, every law.
  - Free models: |dP| <= 8e-14, |dL| <= 4.6e-13 (m2.3), <= 5e-14 (m7.4, m7.6); energy drift <= 6.4e-6 (m2.3), <= 2.9e-5 (m7.4), <= 8.5e-6 (m7.6).
    With z and xy anchors the hexagon is not momentum-free (fixed nodes) and its drift is <= 2.5e-6.
  - Counts read back from the page: m7.4 14 / 24 / 8; m7.6 63 / 372 / 142; m2.3 118 / 118 / 7 cells; hexagon with z anchors at z = 1 and 2.
  - m2.3 damped runs: the table in 1.6b (no circuit flipped, smallest region 37% to 189% of its start).
  - Not checked in a browser: drawing of the regions, the star tetrahedron and compound strings.
Added in 0.17 (same method; m7.1-m7.6, hex25 and dec21 with z anchors; random 3D displacement, pressure 1.5 or 1):
  - Force = -dU/dx: error / largest force <= 3.2e-8 on the six solids, <= 3.1e-9 (hexagon) and 2.1e-8 (decagon) with z anchors, every law.
  - Free solids: |dP|, |dL| <= 9e-14 (rounding); energy drift <= 1.1e-5 (solids), <= 2.2e-6 (lattices).
  - Geometry read back from the loaded page: m7.1-m7.5 every point at radius 1.0000; m7.6 12 points at radius 1, the rest at 0.5628 and 0.3249;
    degrees ico 5, dod 3, cube 3, stella 3, oct 4; one edge length each on m7.1-m7.5; counts as in 1.10; z anchors at z = +1 and -1, fixed.
  - Not checked in a browser (see below): drawing of the solids and the z anchors.
Added in 0.16 (same method, 9 models x 5 laws: m1.1, m1.2, m2.3, m2.2, m3.1, m4.1, m6.1-m6.3; random 3D displacement, pressure 1.5 (1 on lattices; none on lines)):
  - Force = -dU/dx: error / largest force <= 1.5e-7 on every model and law, including the lens ring, the one-segment line and the lattices with
    anchors, except pent21 with Lennard-Jones (1.2e-6, large forces).
  - Momentum with free nodes only: m2.3 |dL| <= 1.1e-12 over 60 frames; anchored models break P and L as they should (m1.1 |dP| 0.09-0.17,
    lattices 0.004-0.4 in 15 frames).
  - Energy drift: <= 3.6e-5 (lines), <= 3.1e-6 (m2.3), <= 4.9e-6 (lattices with anchors).
  - All 16 models load; counts: m1.1 6/5, m2.3 118/118/7 cells, lattices 1813/4356, 2005/4308, 1911/4190 (nodes / strings including anchors).
  - Ideal pressure (3.1) reproduces every value of 0.15 to the digits listed there.
  - Colour function: r = 0.8 red, 1 green, 1.2 blue; off grey.
  - Not checked: the page in a real browser (the three.js CDN is not reachable from the test machine). In particular the lens drawing of m2.3, the anchor
    drawing on the lattices, the pink overlays and the hidden panel rows were only exercised without a renderer; the settings carry-over relies on sessionStorage
    and is checked by reading the code, not by switching models.
Universal test of 0.15 (12 models x 5 laws; random 3D displacement; pressure >= 1.5 (1 on lattices); lawScale 0.8; 15-60 frames):
  - Force = -dU/dx by central finite differences: error / largest force <= 1.5e-7 for every model and law.
  - Linear and angular momentum conserved to <= 4e-13 on ring100, tri3, tri7, sphere6, sphere8, m4.1-m4.3, hex25, pent21 and dec21;
    line100 (four fixed anchors): |dP| 0.04-0.18, |dL| 0.8-4, as expected (7).
  - Energy drift |dE/E|: <= 3.6e-5 on the line, ring and triangle models, <= 7.5e-5 on sphere6, sphere8 and m4.x, <= 2.4e-6 on the lattices.
    (Before the arc continuation, constant / soft / LJ on the curved models drifted up to 2.6e4.)
Parity with v4.0 (random 3D perturbation, pressure 2.5, lawScale 0.6; line100, loop1, ring100, tri3, tri7, hex25, dec21, m4.1-m4.3 x 5 laws):
  worst relative energy difference 4.1e-15; forces and short trajectories identical to 1e-7 or better on the non-m4 models. For m4.x the forces are
  identical to 1e-17 once the inertia is the same; the v0.14 inertia (chord instead of arc length) differed by 1.7, 0.23 and 2.8 in total mass.
  A few long m4 runs with strong random perturbation diverge from v4.0 afterwards because the step rule changed (8.5); they are unbound runs.
Starting state (loaded page): m3.1 and m3.2 start force-free (largest acceleration 9e-9 and 3e-9); m4.1-m4.3 largest starting force per kT
  0.159, 0.135, 0.099 with the default pressure.
Equilibria: loop (1.4): bisection and a damped simulation agree, R/R0 = 0.6316, 0.9445, 1.3357 for rho = 1, 5, 20, equal to (rho/2 pi)^(1/4);
  the 100-point ring (m2.2) settles at R/R0 = 1.997, 2.987, 4.224 for the same rho (a different model from m2.1: with the spring law 100 strings of
  length 1 hold 50 kT, one string of length 100 holds 5000 kT, so (R/R0)^4 is 100 times larger and R/R0 is sqrt 10 = 3.162 times larger; the three ratios above are exactly that). m3.1 and m3.2: tables in 1.7 and 1.7b; damped runs (rho = 6) give r = 1.2445
  and 1.1203, equal to the bisection.
  - Loop equilibrium (1.4): damped simulation vs bisection of F(R) = 0: R/R0 = 0.6316, 0.9445, 1.3357 for rho = 1, 5, 20, both agree
    to 4 digits; (R/R0)^4 = rho/(2 pi) reproduces them.
  - Loop oscillation period without pressure: 45.171 simulated vs 45.170 analytic (Hooke); energy drift 7.5e-6.
  - Collapse without pressure and support with it (300 damped frames): ring100 area 698 (rho 0) vs 3508 (rho 5); tri3 0.0000 vs 0.52;
    tri7 0.0000 vs 0.64; hex25 0.11 vs 3.48. (rho 0 areas shrink to ~0; hex25 0.11 is the not-yet-settled lattice.)
  - Counts (1.5 table; pent21 now 1995 / 4298 / 2270): checked on the loaded page, all 14 models load.
  - Not checked: the page in a real browser (the three.js CDN is not reachable from the test machine); no frame-rate or visual check.
  - Older checks kept from 0.14 (they use code that did not change): loop oscillation period 45.171 simulated vs 45.170 analytic; collapse without
    pressure and support with it (ring100 area 698 vs 3508 at rho 5; tri3 0.0 vs 0.52; tri7 0.0 vs 0.64; hex25 0.11 vs 3.48, 300 damped frames).


--------------------------------------------------------------------------------------------------
3a. AUTO STEP SIZE WITH THE BOUNDED LAW (added in 0.20)
--------------------------------------------------------------------------------------------------
The rule h = min(1/substeps, sqrt(0.25 L/a_max), 0.25 L/v_max) uses L = min(cell inradius proxy, shortest chord). With the bounded law L is also
limited by g = min(d, 2 - d) over all strings (never below wallGap), so no step can carry a string through a wall.

VERIFICATION RECORD (v0.20; node with THREE / DOM stand-ins; bounded law)
  - T = dV/dd: matches a numerical derivative to 1.8e-9; the joins at d = 0.02 l0 and 1.98 l0 are continuous to 1e-7.
  - Force against energy gradient, 12 models: relative error <= 1.3e-7. Momentum conserved on the free models.
  - Energy drift (random perturbation): <= 9.6e-5 (ring100 7e-4).
  - Pressure runs with the universal law (300 frames, 20 substeps, auto step): ring100 rho 2 drift 2.4e-2; ico12 5.5e-5; compound 7e-5;
    hex25 (no pressure) 8e-4; ring7 rho 3 9.7e-3 but at the 600-step cap per frame (slow); sph13ico rho 3 drift 2.1 (strings 0.04..2.02: the pressure
    pushes strings onto the walls). Strings that start beyond the walls stay in the straight-line zone for a while (ring7 reaches 7.9).
  - The page was not run in a real browser.


--------------------------------------------------------------------------------------------------
1.10c M7.5: THE OCTAHEDRON COMPOUND (added in 0.21)
--------------------------------------------------------------------------------------------------
Corners: the 30 two-fold-axis points of an icosahedron (midpoints of its 30 edges, pushed to radius 1; the corners of an icosidodecahedron).
The 15 axes through them split into 5 sets of 3 mutually perpendicular axes; each set is one octahedron of circumradius 1 (the first lies on x, y, z).
5 x 12 = 60 edges of length sqrt 2. Every point where two edges of DIFFERENT octahedra cross inside both edges is a node, and both strings split there:
      20 crossings on the 3-fold axes, radius sqrt(3/5) = 0.7746 (3 edges through each, 6 strings at the node)
      12 crossings on the 5-fold axes, radius 0.7265 (5 edges through each, 10 strings at the node)
Each edge splits into corner - 3-fold (0.3909), 3-fold - 5-fold (0.4832, the "inside chord"), 5-fold - corner (0.5402); sum 1.4142.
62 nodes (30 corners with 4 strings each), 180 strings, 40 cells (the triangular faces of the five octahedra, split at the crossings). No core lines, no centre point.
Groups (tags only; nothing is hidden): octahedron compound = the 180 strings above; pentakis dodecahedron = the 60 inside chords + 30 dodecahedron strings;
deltoidal hexecontahedron = the 120 outside sections (60 faces, 3-fold / 2-fold / 5-fold / 2-fold).
The 30 dodecahedron strings (edge 0.5528 at the compound's radii) join neighbouring 3-fold crossings and are always built: 210 strings in all, 3-fold nodes then have 9 strings.
The compound alone (before those 30): 62 nodes, 180 strings, 30/20/12 nodes at radius 1 / 0.7746 / 0.7265, degrees 4 / 6 / 10, sections 0.3909 / 0.4832 / 0.5402.
All strings follow the same link law; no string has a special rest length. The solids are concave and slightly non-planar in the compound start.

START GEOMETRY (buttons). Each point keeps its direction from the centre; only its distance changes. The new distances become the strings' starting lengths, the new
face areas the cells' starting areas, all motion stops. Three kinds of point: corner (2-fold axis, 30), 3-fold crossing (20), 5-fold crossing (12). Radii:
      octahedron compound        corner 1       3-fold 0.7746   5-fold 0.7265
      pentakis dodecahedron      corner 0.9342  3-fold 1        5-fold 0.9742      (dual of the truncated icosahedron: 3-fold points are the 20 dodecahedron corners, 5-fold the 12 apexes)
      deltoidal hexecontahedron  corner 0.9748  3-fold 0.9571   5-fold 1           (dual of the rhombicosidodecahedron: 62 points, 60 kite faces)
A dual's point on the axis of a face of the original sits at R = (midradius)^2 / (distance of that face from the centre); the three radii are then scaled so the outermost is 1.
Pentakis: the 30 corner points are not points of that solid; each is placed on the middle of the dodecahedron edge it lies over (radius 3-fold x cos(20.9 degrees)),
so the dodecahedron strings pass through them. Chords 0.6330, dodecahedron strings 0.7136 (ratio 0.887, the Catalan ratio).
Deltoidal: kite edges 3-fold to 2-fold 0.3509, 5-fold to 2-fold 0.5402 (all 120 equal within each kind); the 60 chords and 30 dodecahedron strings are then interior strings.


--------------------------------------------------------------------------------------------------
1.10d STARTING GEOMETRY BUTTONS (m7.1, m7.5; added in 0.22)
--------------------------------------------------------------------------------------------------
Both models are the same graph: 12 points on 5-fold axes (10 strings each), 20 on 3-fold axes, 30 on 2-fold axes (4 strings each), 180 strings.
(m7.5 adds 30 dodecahedron strings between neighbouring 3-fold points.) A button gives every point a new distance from the centre, depending only on the kind of
point (the point keeps its direction), then sets every string's starting length to its new length, every cell's starting area to its new vector area and all velocities to 0.
The radii are scaled so that the outermost point is at 1:
   m7.1  icosahedron              5-fold 1,  3-fold 0.7947 (face middle), 2-fold 0.8507 (edge middle)
         rhombic triacontahedron  5-fold 1,  3-fold 0.9106, 2-fold 0.8507   (the two diagonals of every rhombus cross at the icosahedron's edge middle: R5 |a+b| = R3 |c+d|)
         triakis icosahedron      5-fold 1,  3-fold 0.8548, 2-fold 0.8507   (Catalan dual of the truncated dodecahedron: R = midradius^2 / face distance; edge middles stay flat)
         disdyakis triacontahedron 5-fold 1, 3-fold 0.9380, 2-fold 0.9210   (dual of the truncated icosidodecahedron)
   m7.5  octahedron compound      2-fold 1, 3-fold 0.7746, 5-fold 0.7265
         pentakis dodecahedron    2-fold 0.9342, 3-fold 1, 5-fold 0.9742
         deltoidal hexecontahedron 2-fold 0.9748, 3-fold 0.9571, 5-fold 1
Checked in code: for disdyakis all 180 strings are at the same distance (0.9129) from the centre (tangent to one sphere, as for a Catalan solid); for the other solids all true edges
(icosahedron 60 half-edges 0.5257; rhombic 60 edges, all 0.6180; triakis 60 apex edges, all 0.6100) are equal and tangent to one sphere. Strings that are not edges of the solid
(diagonals, lines inside faces) simply take the length the points give them. No string has a special rest length: the physics is the same afterwards.


--------------------------------------------------------------------------------------------------
1.10e M7.3, M7.4 COMPOUNDS, CORE LINES, +30 STRINGS, ANCHORS OF THE m7.x MODELS (added in 0.23)
--------------------------------------------------------------------------------------------------
The 5 cubes of the dodecahedron (corners = its 20 corners, scaled to radius 1) and the 10 tetrahedra (both tetrahedra of each cube; every corner is in two tetrahedra) are built the
same way as the octahedron compound: every point where two edges of DIFFERENT solids cross inside both edges is a point, and both strings are split there.
   m7.3 (5 cubes, 60 edges):       20 corners (6 strings each) + 60 crossings (4 strings each, at radius 0.8278) = 80 points; 180 strings (lengths 0.2726 and 0.4411); 30 square cells.
   m7.4 (10 tetrahedra, 60 edges): 20 corners (6 strings) + 150 crossings (4 strings each: 60 at radius 0.6831, 60 at 0.6087, 30 at 0.5774) = 170 points; 360 strings
                                   (lengths 0.1724, 0.1927, 0.4513); 40 triangular cells.
Core lines (switch; off by default; m7.1, m7.4, m7.5): one extra point at the centre, joined by a string to every corner of the platonic solid(s): 12 (icosahedron),
20 (the tetrahedra's corners), 30 (the octahedra's corners). Crossing points are not corners and get no core line. m7.6 keeps its own built-in core lines.
+30 strings (switch; on by default; m7.5): the 30 strings of the dodecahedron on the 20 three-fold points (Section 1.10d).
Anchors (every m7.x; the same switch and distance slider as the other models, on by default): ONE fixed point per corner of the platonic solids (icosahedron 12, dodecahedron 20,
cube compound 20, tetrahedron compound 20, octahedron compound 30; m7.6: the 12 icosahedron corners), straight out from the centre at distance s (slider, 1 at the start), joined to its corner.
When a starting-geometry button moves a corner, its anchor moves with it (the string keeps the length s).
Nothing in the physics changed: every string, anchor string and core line follows the same link law.
