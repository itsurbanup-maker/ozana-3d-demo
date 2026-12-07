// Procedural P+4E Bucharest Sector 3 thermally-rehabilitated apartment block surrounding the 4K Cycles Etaj 2 apartment.
// Plan coords: x_m (0..10.31) -> THREE.X, y_m (0..11.22) -> -THREE.Z, height -> THREE.Y (Etaj 2 floor = 0.0).

export function buildOzanaBlock(THREE, scene) {
  const FH = 2.804; // floor-to-floor metres matching meta.roof_z
  const root = new THREE.Group();
  root.name = 'ozana_p4e_block';
  const upperSolid = new THREE.Group();
  const upperGhost = new THREE.Group();
  const markers = new THREE.Group();
  root.add(upperSolid, upperGhost, markers);

  // Materials (Sector 3 reabilitat termic palette: cream plaster, terracotta accents, dark plinth, PVC windows)
  const mCream = new THREE.MeshLambertMaterial({ color: 0xefe5d4 });
  const mCreamSide = new THREE.MeshLambertMaterial({ color: 0xe4d8c5 });
  const mAccent = new THREE.MeshLambertMaterial({ color: 0xc56e45 });
  const mPlinth = new THREE.MeshLambertMaterial({ color: 0x454a52 });
  const mRoof = new THREE.MeshLambertMaterial({ color: 0x626770 });
  const mParapet = new THREE.MeshLambertMaterial({ color: 0xd9cfc0 });
  const mFrame = new THREE.MeshLambertMaterial({ color: 0xf4f6f8 });
  const mGlass = new THREE.MeshBasicMaterial({ color: 0x263a4d, transparent: true, opacity: 0.88 });
  const mStairGlass = new THREE.MeshBasicMaterial({ color: 0x89aac4, transparent: true, opacity: 0.72 });
  const mRim = new THREE.MeshBasicMaterial({ color: 0xffb703 });
  const mGrass = new THREE.MeshLambertMaterial({ color: 0x769a4c });
  const mSidewalk = new THREE.MeshLambertMaterial({ color: 0xbec2c7 });
  const mRoad = new THREE.MeshLambertMaterial({ color: 0x3b3f46 });
  const mLane = new THREE.MeshBasicMaterial({ color: 0xe6e8eb });
  const mTrunk = new THREE.MeshLambertMaterial({ color: 0x5c4230 });
  const mLeaf1 = new THREE.MeshLambertMaterial({ color: 0x4e8a3c });
  const mLeaf2 = new THREE.MeshLambertMaterial({ color: 0x5da045 });
  const mGhostFill = new THREE.MeshBasicMaterial({ color: 0xfff5e4, transparent: true, opacity: 0.06, depthWrite: false });
  const mGhostLine = new THREE.LineBasicMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.28 });

  const box = (parent, x0, x1, y0, y1, z0, z1, mat) => {
    // x0..x1 = plan X, y0..y1 = height (THREE.Y), z0..z1 = plan Y (mapped to -Z!)
    const w = x1 - x0, h = y1 - y0, d = z1 - z0;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, -(z0 + z1) / 2);
    parent.add(mesh);
    return mesh;
  };

  const addWindow = (parent, cx, ySill, zPlane, w, h, alongX = true, isStair = false) => {
    const g = isStair ? mStairGlass : mGlass;
    const d = 0.08;
    if (alongX) {
      box(parent, cx - w / 2, cx + w / 2, ySill, ySill + h, zPlane - d / 2, zPlane + d / 2, mFrame);
      box(parent, cx - w / 2 + 0.08, cx + w / 2 - 0.08, ySill + 0.08, ySill + h - 0.08, zPlane - d * 0.7, zPlane + d * 0.7, g);
      if (w > 1.3) box(parent, cx - 0.03, cx + 0.03, ySill, ySill + h, zPlane - d * 0.8, zPlane + d * 0.8, mFrame);
    } else {
      box(parent, cx - d / 2, cx + d / 2, ySill, ySill + h, zPlane - w / 2, zPlane + w / 2, mFrame);
      box(parent, cx - d * 0.7, cx + d * 0.7, ySill + 0.08, ySill + h - 0.08, zPlane - w / 2 + 0.08, zPlane + w / 2 - 0.08, g);
    }
  };

  const addBayWindows = (parent, yBase, isOurSide) => {
    const sill = yBase + 0.92;
    const wh = 1.25;
    if (isOurSide) {
      // Align windows vertically beneath/above Bucatarie, Living, Dormitor 2 on North facade (z=11.22) + Balcon on South (z=0.00)
      addWindow(parent, 1.32, sill, 11.23, 1.25, wh, true);
      addWindow(parent, 5.15, sill, 11.23, 2.35, wh, true);
      addWindow(parent, 8.55, sill, 11.23, 1.60, wh, true);
      addWindow(parent, 8.65, sill - 0.05, -0.01, 2.55, 1.35, true);
    } else {
      // Symmetrical neighboring apartment windows on West wing (X = -10.8 .. -2.8)
      addWindow(parent, -9.2, sill, 11.23, 1.60, wh, true);
      addWindow(parent, -6.4, sill, 11.23, 2.35, wh, true);
      addWindow(parent, -4.1, sill, 11.23, 1.25, wh, true);
      addWindow(parent, -9.2, sill - 0.05, -0.01, 2.55, 1.35, true);
      addWindow(parent, -5.2, sill, -0.01, 1.80, wh, true);
    }
  };

  // ---- 1. Ground, streets, greenery, mature trees & nearby blocks (base y = -2 * FH = -5.608 m)
  const y0 = -2 * FH;
  box(root, -48, 56, y0 - 0.12, y0, -30, 46, mGrass);
  // Concrete perimeter sidewalk apron around the P+4E block
  box(root, -12.4, 11.9, y0 - 0.02, y0 + 0.06, -1.6, 12.8, mSidewalk);
  // Boulevard street South & North courtyards
  box(root, -48, 56, y0 - 0.04, y0 + 0.02, -14.5, -7.5, mRoad);
  for (let lx = -40; lx <= 48; lx += 5.5) {
    box(root, lx, lx + 2.4, y0 + 0.021, y0 + 0.03, -11.1, -10.9, mLane);
  }
  // Entrance steps + canopy on North-West stairwell (x=-2.8..0.0, z=11.22) & South access
  box(root, -2.5, -0.3, y0 + 2.35, y0 + 2.52, 11.22, 12.35, mPlinth);
  box(root, -2.3, -0.5, y0, y0 + 2.35, 11.22, 11.30, mPlinth);
  box(root, -1.9, -0.9, y0 + 0.10, y0 + 2.15, 11.28, 11.34, mGlass);

  // Mature Sector 3 deciduous trees reaching Etaj 2-3 outside North & South windows (matching real photos)
  const addTree = (tx, tz, h) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, h * 0.52, 8), mTrunk);
    trunk.position.set(tx, y0 + h * 0.26, -tz);
    root.add(trunk);
    const r = h * 0.32;
    const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), mLeaf1);
    c1.position.set(tx, y0 + h * 0.68, -tz);
    const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(r * 0.78, 1), mLeaf2);
    c2.position.set(tx + r * 0.42, y0 + h * 0.80, -tz + r * 0.3);
    root.add(c1, c2);
  };
  [
    [4.6, 17.5, 9.8], [9.2, 17.0, 10.4], [0.8, 16.8, 9.2], [-7.2, 16.8, 10.2],
    [-6.0, -5.5, 9.5], [15.4, 4.8, 9.4], [15.8, 11.5, 8.8], [-14.5, 5.5, 9.8],
  ].forEach(([tx, tz, th]) => addTree(tx, tz, th));

  // Neighboring P+4E Sector 3 blocks visible across courtyard/windows
  const addNeighborBlock = (x0, x1, z0, z1) => {
    const top = y0 + 5 * FH;
    box(root, x0, x1, y0, y0 + 0.75, z0, z1, mPlinth);
    box(root, x0, x1, y0 + 0.75, top, z0, z1, mCreamSide);
    box(root, x0 - 0.05, x1 + 0.05, top, top + 0.55, z0 - 0.05, z1 + 0.05, mParapet);
    const faceZ = z0 > 0 ? z0 : z1;
    for (let fl = 0; fl < 5; fl++) {
      for (let wx = x0 + 2.2; wx < x1 - 1.5; wx += 3.8) {
        addWindow(root, wx, y0 + fl * FH + 0.92, faceZ + (z0 > 0 ? -0.02 : 0.02), 1.65, 1.25, true);
      }
    }
  };
  addNeighborBlock(-14, 15, 25, 34);
  addNeighborBlock(-12, 16, -24, -16);

  // ---- 2. Main P+4E Thermally-Rehabilitated Block Housing Our Apartment
  // West neighboring apartment bay: X = -10.8 .. -2.8, Z = 0.0 .. 11.22 (all 5 floors: P, E1, E2, E3, E4)
  // Central stairwell bay (Scara): X = -2.8 .. -0.04, Z = 5.56 .. 11.22 (all 5 floors)
  // East / Our bay: X = 0.0 .. 10.31 (North wing Z=5.56..11.22 + Dorm3/Balcon L-wing X=6.78..10.31, Z=0.0..5.56)

  // West Wing + Stairwell full P+4E solid mass (y0 -> y0 + 5 * FH)
  const roofY = y0 + 5 * FH;
  box(root, -10.8, -2.8, y0, y0 + 0.75, 0.0, 11.22, mPlinth);
  box(root, -10.8, -2.8, y0 + 0.75, roofY, 0.0, 11.22, mCream);
  box(root, -2.8, -0.04, y0, y0 + 0.75, 5.56, 11.22, mPlinth);
  box(root, -2.8, -0.04, y0 + 0.75, roofY, 5.56, 11.22, mCreamSide);
  // Roof slab + parapet over West wing & stairwell
  box(root, -10.95, -0.04, roofY, roofY + 0.25, -0.1, 11.35, mRoof);
  box(root, -10.95, -0.04, roofY + 0.25, roofY + 0.78, 11.10, 11.35, mParapet);
  box(root, -10.95, -2.8, roofY + 0.25, roofY + 0.78, -0.1, 0.15, mParapet);
  box(root, -10.95, -10.70, roofY + 0.25, roofY + 0.78, -0.1, 11.35, mParapet);

  // Terracotta reabilitare vertical accent pilaster on stairwell & corners
  box(root, -2.82, -2.20, y0 + 0.75, roofY + 0.05, 11.18, 11.30, mAccent);
  box(root, -0.60, -0.04, y0 + 0.75, roofY + 0.05, 11.18, 11.30, mAccent);
  box(root, -10.82, -10.10, y0 + 0.75, roofY + 0.05, 11.18, 11.30, mAccent);

  // Stairwell vertical glass panels + West Wing windows across all 5 levels
  for (let fl = 0; fl < 5; fl++) {
    const yb = y0 + fl * FH;
    addBayWindows(root, yb, false);
    if (fl > 0) addWindow(root, -1.42, yb + 0.55, 11.23, 1.15, 1.85, true, true);
    addWindow(root, -1.42, yb + 0.55, 5.55, 1.15, 1.85, true, true);
    // Horizontal slab drip band between floors on West wing
    box(root, -10.84, -0.04, yb - 0.04, yb + 0.04, 11.21, 11.27, mParapet);
  }

  // ---- 3. Parter & Etaj 1 directly BELOW our Etaj 2 apartment (y0 = -5.608 -> -0.03)
  for (let fl = 0; fl < 2; fl++) {
    const yb = y0 + fl * FH;
    const yt = fl === 1 ? -0.03 : yb + FH;
    const plinthBand = fl === 0 ? y0 + 0.75 : yb;
    if (fl === 0) {
      box(root, 0.0, 10.31, yb, plinthBand, 5.56, 11.22, mPlinth);
      box(root, 6.78, 10.31, yb, plinthBand, 0.00, 5.56, mPlinth);
    }
    // North wing body & Dormitor 3 / Balcon L-wing body
    box(root, 0.0, 10.31, plinthBand, yt, 5.56, 11.22, mCream);
    box(root, 6.78, 10.31, plinthBand, yt, 0.00, 5.56, mCream);
    // Terracotta thermal-rehab corner accent on East edge (matching neighboring bay)
    box(root, 9.75, 10.33, plinthBand, yt, 11.18, 11.26, mAccent);
    box(root, 9.75, 10.33, plinthBand, yt, -0.04, 0.04, mAccent);
    box(root, 6.76, 10.33, yb - 0.04, yb + 0.04, -0.03, 5.58, mParapet);
    box(root, 0.0, 10.33, yb - 0.04, yb + 0.04, 11.20, 11.26, mParapet);
    addBayWindows(root, yb, true);
  }

  // Highlight amber perimeter band framing our Etaj 2 apartment (63.1 m2) cleanly at floor/top rim
  const rimPts = [
    [0.0, 10.31, 11.25], [0.0, 10.31, 5.53], [6.75, 10.31, 0.0],
  ];
  box(markers, -0.04, 10.35, -0.02, 0.05, 11.22, 11.29, mRim);
  box(markers, 10.29, 10.36, -0.02, 0.05, 0.0, 11.29, mRim);
  box(markers, 6.74, 10.35, -0.02, 0.05, -0.05, 0.02, mRim);
  box(markers, -0.04, 6.78, -0.02, 0.05, 5.51, 5.57, mRim);
  box(markers, 6.72, 6.78, -0.02, 0.05, 0.0, 5.57, mRim);
  // Subtle vertical corner glowing posts for Etaj 2 highlight
  for (const [cx, cz] of [[10.33, 11.25], [10.33, -0.02], [6.75, -0.02]]) {
    box(markers, cx - 0.04, cx + 0.04, 0.0, 2.75, cz - 0.04, cz + 0.04, mRim);
  }

  // ---- 4. Etaj 3 & Etaj 4 directly ABOVE our Etaj 2 apartment (y = +2.81 -> +8.412 + roof parapet)
  // A) Solid facade version (shown in Free Roam so window exteriors & sunlight make total sense)
  for (let fl = 0; fl < 2; fl++) {
    const yb = (fl + 1) * FH + 0.02;
    const yt = (fl + 2) * FH;
    box(upperSolid, 0.0, 10.31, yb, yt, 5.56, 11.22, mCream);
    box(upperSolid, 6.78, 10.31, yb, yt, 0.00, 5.56, mCream);
    box(upperSolid, 9.75, 10.33, yb, yt, 11.18, 11.26, mAccent);
    box(upperSolid, 9.75, 10.33, yb, yt, -0.04, 0.04, mAccent);
    addBayWindows(upperSolid, yb, true);
  }
  box(upperSolid, -0.04, 10.42, roofY, roofY + 0.25, 5.54, 11.35, mRoof);
  box(upperSolid, 6.76, 10.42, roofY, roofY + 0.25, -0.10, 5.56, mRoof);
  box(upperSolid, -0.04, 10.42, roofY + 0.25, roofY + 0.78, 11.10, 11.35, mParapet);
  box(upperSolid, 10.10, 10.42, roofY + 0.25, roofY + 0.78, -0.10, 11.35, mParapet);
  box(upperSolid, 6.76, 10.42, roofY + 0.25, roofY + 0.78, -0.10, 0.14, mParapet);

  // B) Ghost wireframe version for Machetă 3D (transparent outline of Etaj 3 & 4 above our cut-open Etaj 2 apartment!)
  const addGhostVolume = (x0, x1, y0g, y1g, z0, z1) => {
    const geom = new THREE.BoxGeometry(x1 - x0, y1g - y0g, z1 - z0);
    const fill = new THREE.Mesh(geom, mGhostFill);
    fill.position.set((x0 + x1) / 2, (y0g + y1g) / 2, -(z0 + z1) / 2);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geom), mGhostLine);
    edges.position.copy(fill.position);
    upperGhost.add(fill, edges);
  };
  for (let fl = 0; fl < 2; fl++) {
    const yb = (fl + 1) * FH + 0.05;
    const yt = (fl + 2) * FH;
    addGhostVolume(0.0, 10.31, yb, yt, 5.56, 11.22);
    addGhostVolume(6.78, 10.31, yb, yt, 0.00, 5.56);
  }

  // ---- 5. Crisp floor-level label sprites in Machetă 3D (Parter -> Etaj 4)
  const makeTag = (text, bg, fg, yPos, xPos = 11.55, zPos = 0.2, scaleW = 3.2) => {
    const cv = document.createElement('canvas');
    cv.width = 512;
    cv.height = 128;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(12, 16, 488, 96, 28);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = fg;
    ctx.stroke();
    ctx.fillStyle = fg;
    ctx.font = 'bold 46px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 66);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sp.position.set(xPos, yPos, -zPos);
    sp.scale.set(scaleW, scaleW * 0.25, 1);
    sp.renderOrder = 20;
    markers.add(sp);
  };
  makeTag('PARTER', 'rgba(15,23,42,0.90)', '#cbd5e1', y0 + FH * 0.5, 11.9, -0.4, 2.5);
  makeTag('ETAJ 1', 'rgba(15,23,42,0.90)', '#cbd5e1', y0 + FH * 1.5, 11.9, -0.4, 2.5);
  makeTag('★ ETAJ 2 · 63.1 m²', 'rgba(17,24,39,0.96)', '#ffb703', FH * 0.52, 12.6, -0.4, 4.1);
  makeTag('ETAJ 3', 'rgba(15,23,42,0.78)', '#94a3b8', FH * 1.52, 11.9, -0.4, 2.4);
  makeTag('ETAJ 4', 'rgba(15,23,42,0.78)', '#94a3b8', FH * 2.52, 11.9, -0.4, 2.4);

  upperSolid.visible = true;
  upperGhost.visible = false;
  markers.visible = false;

  scene.add(root);
  return {
    root,
    upperSolid,
    upperGhost,
    markers,
    setTopMode(isTop) {
      upperSolid.visible = !isTop;
      upperGhost.visible = !!isTop;
      markers.visible = !!isTop;
    },
  };
}
