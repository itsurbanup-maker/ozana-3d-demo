// Pure 3D 500m-diameter Ozana architectural diorama centered on Bl. PM25 (Bd. Theodor Pallady nr. 22)
// Rotated +12.3 deg CCW so Bl. PM25 aligns cleanly with our 4K Cycles Etaj 2 cutaway (X: 0..10.31, Y: 0..11.22 -> -Z).

export function buildOzanaBlock(THREE, opts) {
  const scene = opts && opts.isScene ? opts : opts.scene;
  const sun = opts && !opts.isScene ? opts.sun : null;
  const hemi = opts && !opts.isScene ? opts.hemi : null;
  const mediaBase = (opts && !opts.isScene && opts.mediaBase) ? opts.mediaBase : '/web/ozana_media/';

  const FH = 2.804;
  const y0 = -2 * FH;
  const LAT = 44.410264;
  const LON = 26.173594;
  const HERO_X = 5.15;
  const HERO_Z = -6.10;
  const WORLD_ROT = 12.3 * Math.PI / 180; // true North is rotated +12.3 deg relative to Three.js -Z

  const root = new THREE.Group();
  root.name = 'ozana_p4e_block';
  const upperSolid = new THREE.Group();
  const upperGhost = new THREE.Group();
  const markers = new THREE.Group();
  const contextGroup = new THREE.Group();
  const trafficGroup = new THREE.Group();
  const sunGroup = new THREE.Group();
  const compassGroup = new THREE.Group();
  root.add(upperSolid, upperGhost, markers, contextGroup, trafficGroup, sunGroup, compassGroup);

  // Studio maquette materials
  const mCream = new THREE.MeshLambertMaterial({ color: 0xf1e8d9 });
  const mCreamSide = new THREE.MeshLambertMaterial({ color: 0xe6dac7 });
  const mAccent = new THREE.MeshLambertMaterial({ color: 0xc56e45 });
  const mPlinth = new THREE.MeshLambertMaterial({ color: 0x454a52 });
  const mRoof = new THREE.MeshLambertMaterial({ color: 0x626770 });
  const mParapet = new THREE.MeshLambertMaterial({ color: 0xd9cfc0 });
  const mFrame = new THREE.MeshLambertMaterial({ color: 0xf4f6f8 });
  const mGlass = new THREE.MeshBasicMaterial({ color: 0x263a4d, transparent: true, opacity: 0.88 });
  const mStairGlass = new THREE.MeshBasicMaterial({ color: 0x89aac4, transparent: true, opacity: 0.72 });
  const mRim = new THREE.MeshBasicMaterial({ color: 0xffb703 });
  const mSidewalk = new THREE.MeshLambertMaterial({ color: 0xd8dde3 });
  const mTrunk = new THREE.MeshLambertMaterial({ color: 0x5c4230 });
  const mLeaf1 = new THREE.MeshLambertMaterial({ color: 0x4f8c41 });
  const mLeaf2 = new THREE.MeshLambertMaterial({ color: 0x63a34e });
  const mLeaf3 = new THREE.MeshLambertMaterial({ color: 0x3f7536 });
  const mLeaf4 = new THREE.MeshLambertMaterial({ color: 0x739c4c });
  const mGhostFill = new THREE.MeshBasicMaterial({ color: 0xfff5e4, transparent: true, opacity: 0.06, depthWrite: false });
  const mGhostLine = new THREE.LineBasicMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.28 });

  const box = (parent, x0, x1, y0b, y1b, z0, z1, mat, shadow = true) => {
    const w = x1 - x0, h = y1b - y0b, d = z1 - z0;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set((x0 + x1) / 2, (y0b + y1b) / 2, -(z0 + z1) / 2);
    if (shadow) { mesh.castShadow = true; mesh.receiveShadow = true; }
    parent.add(mesh);
    return mesh;
  };

  const addWindow = (parent, cx, ySill, zPlane, w, h, alongX = true, isStair = false) => {
    const g = isStair ? mStairGlass : mGlass;
    const d = 0.08;
    if (alongX) {
      box(parent, cx - w / 2, cx + w / 2, ySill, ySill + h, zPlane - d / 2, zPlane + d / 2, mFrame, false);
      box(parent, cx - w / 2 + 0.08, cx + w / 2 - 0.08, ySill + 0.08, ySill + h - 0.08, zPlane - d * 0.7, zPlane + d * 0.7, g, false);
      if (w > 1.3) box(parent, cx - 0.03, cx + 0.03, ySill, ySill + h, zPlane - d * 0.8, zPlane + d * 0.8, mFrame, false);
    } else {
      box(parent, cx - d / 2, cx + d / 2, ySill, ySill + h, zPlane - w / 2, zPlane + w / 2, mFrame, false);
      box(parent, cx - d * 0.7, cx + d * 0.7, ySill + 0.08, ySill + h - 0.08, zPlane - w / 2 + 0.08, zPlane + w / 2 - 0.08, g, false);
    }
  };

  const addBayWindows = (parent, yBase, isOurSide) => {
    const sill = yBase + 0.92;
    const wh = 1.25;
    if (isOurSide) {
      addWindow(parent, 1.32, sill, 11.23, 1.25, wh, true);
      addWindow(parent, 5.15, sill, 11.23, 2.35, wh, true);
      addWindow(parent, 8.55, sill, 11.23, 1.60, wh, true);
      addWindow(parent, 8.65, sill - 0.05, -0.01, 2.55, 1.35, true);
    } else {
      addWindow(parent, -9.2, sill, 11.23, 1.60, wh, true);
      addWindow(parent, -6.4, sill, 11.23, 2.35, wh, true);
      addWindow(parent, -4.1, sill, 11.23, 1.25, wh, true);
      addWindow(parent, -9.2, sill - 0.05, -0.01, 2.55, 1.35, true);
      addWindow(parent, -5.2, sill, -0.01, 1.80, wh, true);
    }
  };

  // ---- 1. 500m Diameter Architectural Diorama Plinth + Studio Horizon Floor
  const studioFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(1800, 1800),
    new THREE.MeshStandardMaterial({ color: 0xb7c4cf, roughness: 0.98, metalness: 0.0 })
  );
  studioFloor.rotation.x = -Math.PI / 2;
  studioFloor.position.set(HERO_X, y0 - 4.6, HERO_Z);
  root.add(studioFloor);

  // Circular Ø 500m urban disk (top at y0 - 0.04)
  const diskTopMat = new THREE.MeshStandardMaterial({ color: 0xcfd7c7, roughness: 0.95, metalness: 0.0 });
  const diskSideMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
  const diskGeom = new THREE.CylinderGeometry(254, 257, 4.5, 96);
  const diskMesh = new THREE.Mesh(diskGeom, [diskSideMat, diskTopMat, diskSideMat]);
  diskMesh.position.set(HERO_X, y0 - 2.29, HERO_Z);
  diskMesh.receiveShadow = true;
  root.add(diskMesh);

  // Subtle amber Ø 500m architectural scale ring around perimeter
  const perimPts = [];
  for (let i = 0; i <= 128; i++) {
    const a = (i / 128) * Math.PI * 2;
    perimPts.push(new THREE.Vector3(HERO_X + Math.cos(a) * 253.5, y0 + 0.05, HERO_Z + Math.sin(a) * 253.5));
  }
  compassGroup.add(new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(perimPts),
    new THREE.LineBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.45 })
  ));

  // Courtyard concrete apron around the full 81.8m Bl. PM25 building (-33..52, -1.8..13.8)
  box(root, -33.2, 52.0, y0 - 0.01, y0 + 0.07, -1.8, 13.4, mSidewalk, true);

  let treeCounter = 0;
  const addTree = (parent, tx, zThree, h, shadow = true) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, h * 0.52, 6), mTrunk);
    trunk.position.set(tx, y0 + h * 0.26, zThree);
    if (shadow) trunk.castShadow = true;
    parent.add(trunk);
    const r = h * 0.32;
    const leafPairs = [[mLeaf1, mLeaf2], [mLeaf3, mLeaf1], [mLeaf4, mLeaf2]];
    const [lm1, lm2] = leafPairs[(treeCounter++) % leafPairs.length];
    const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), lm1);
    c1.position.set(tx, y0 + h * 0.68, zThree);
    if (shadow) { c1.castShadow = true; c1.receiveShadow = true; }
    const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(r * 0.78, 1), lm2);
    c2.position.set(tx + r * 0.42, y0 + h * 0.80, zThree + r * 0.3);
    if (shadow) { c2.castShadow = true; c2.receiveShadow = true; }
    parent.add(c1, c2);
  };
  [
    [-16.0, -16.2, 9.5], [-6.5, -16.5, 10.2], [4.5, -16.5, 9.8], [16.5, -16.2, 10.0], [28.0, -16.0, 9.6], [40.0, -16.2, 9.4],
    [-22.0, 4.2, 9.2], [-6.0, 4.2, 9.5], [16.5, 4.2, 9.4], [31.5, 4.2, 9.8], [45.0, 4.0, 9.2],
  ].forEach(([tx, tz, th]) => addTree(root, tx, tz, th, true));

  // ---- 2. Full 81.8m Bl. PM25 Thermally-Rehabilitated Block (West Wing + Central Our Apartment + East Wing)
  const roofY = y0 + 5 * FH;

  // Helper to build a generic multi-staircase Section of Bl. PM25 matching our hero P+4E wing
  const addPM25Section = (x0, x1, zBack = 0.0, zFront = 11.22, hasStairAtX0 = false) => {
    box(root, x0, x1, y0, y0 + 0.75, zBack, zFront, mPlinth);
    box(root, x0, x1, y0 + 0.75, roofY, zBack, zFront, mCream);
    box(root, x0 - 0.08, x1 + 0.08, roofY, roofY + 0.25, zBack - 0.1, zFront + 0.13, mRoof);
    box(root, x0 - 0.08, x1 + 0.08, roofY + 0.25, roofY + 0.78, zFront - 0.1, zFront + 0.13, mParapet);
    box(root, x0 - 0.08, x1 + 0.08, roofY + 0.25, roofY + 0.78, zBack - 0.1, zBack + 0.13, mParapet);

    // Windows evenly spaced every 3.6m on North & South facades across all 5 floors
    for (let fl = 0; fl < 5; fl++) {
      const yb = y0 + fl * FH;
      box(root, x0, x1, yb - 0.04, yb + 0.04, zFront - 0.02, zFront + 0.05, mParapet, false);
      for (let wx = x0 + 2.4; wx < x1 - 1.8; wx += 3.6) {
        addWindow(root, wx, yb + 0.92, zFront + 0.01, 1.85, 1.25, true);
        addWindow(root, wx, yb + 0.92, zBack - 0.01, 1.85, 1.25, true);
      }
    }
    if (hasStairAtX0) {
      const sx = x0 + 2.6;
      box(root, sx - 0.35, sx + 0.35, y0 + 0.75, roofY + 0.05, zFront - 0.02, zFront + 0.08, mAccent);
      for (let fl = 0; fl < 5; fl++) {
        addWindow(root, sx + 1.1, y0 + fl * FH + 0.55, zFront + 0.01, 1.15, 1.85, true, true);
      }
    }
  };

  // West Wing of Bl. PM25 (-31.5 .. -10.8) + East Wing of Bl. PM25 (10.35 .. 50.35)
  addPM25Section(-31.5, -10.8, 0.0, 11.22, true);
  box(root, -31.55, -31.30, roofY + 0.25, roofY + 0.78, -0.1, 11.35, mParapet); // West end parapet
  box(root, -31.52, -30.90, y0 + 0.75, roofY + 0.05, 11.18, 11.30, mAccent);

  addPM25Section(10.35, 50.35, 0.0, 11.22, true);
  box(root, 29.8, 30.5, y0 + 0.75, roofY + 0.05, 11.18, 11.30, mAccent); // Additional East staircase pilaster
  for (let fl = 0; fl < 5; fl++) addWindow(root, 31.4, y0 + fl * FH + 0.55, 11.23, 1.15, 1.85, true, true);
  box(root, 50.15, 50.42, roofY + 0.25, roofY + 0.78, -0.1, 11.35, mParapet); // East end parapet
  box(root, 49.70, 50.38, y0 + 0.75, roofY + 0.05, 11.18, 11.30, mAccent);

  // Immediately adjacent West bay (-10.8..-0.04) & Stairwell to our Etaj 2 apartment
  box(root, -10.8, -2.8, y0, y0 + 0.75, 0.0, 11.22, mPlinth);
  box(root, -10.8, -2.8, y0 + 0.75, roofY, 0.0, 11.22, mCream);
  box(root, -2.8, -0.04, y0, y0 + 0.75, 5.56, 11.22, mPlinth);
  box(root, -2.8, -0.04, y0 + 0.75, roofY, 5.56, 11.22, mCreamSide);
  box(root, -10.8, -0.04, roofY, roofY + 0.25, -0.1, 11.35, mRoof);
  box(root, -10.8, -0.04, roofY + 0.25, roofY + 0.78, 11.10, 11.35, mParapet);
  box(root, -10.8, -2.8, roofY + 0.25, roofY + 0.78, -0.1, 0.15, mParapet);
  box(root, -2.82, -2.20, y0 + 0.75, roofY + 0.05, 11.18, 11.30, mAccent);
  box(root, -0.60, -0.04, y0 + 0.75, roofY + 0.05, 11.18, 11.30, mAccent);

  for (let fl = 0; fl < 5; fl++) {
    const yb = y0 + fl * FH;
    addBayWindows(root, yb, false);
    if (fl > 0) addWindow(root, -1.42, yb + 0.55, 11.23, 1.15, 1.85, true, true);
    addWindow(root, -1.42, yb + 0.55, 5.55, 1.15, 1.85, true, true);
    box(root, -10.84, -0.04, yb - 0.04, yb + 0.04, 11.21, 11.27, mParapet, false);
  }

  // Parter & Etaj 1 below our Etaj 2 apartment (X: 0..10.31)
  for (let fl = 0; fl < 2; fl++) {
    const yb = y0 + fl * FH;
    const yt = fl === 1 ? -0.03 : yb + FH;
    const plinthBand = fl === 0 ? y0 + 0.75 : yb;
    if (fl === 0) {
      box(root, 0.0, 10.31, yb, plinthBand, 5.56, 11.22, mPlinth);
      box(root, 6.78, 10.31, yb, plinthBand, 0.00, 5.56, mPlinth);
    }
    box(root, 0.0, 10.31, plinthBand, yt, 5.56, 11.22, mCream);
    box(root, 6.78, 10.31, plinthBand, yt, 0.00, 5.56, mCream);
    box(root, 9.75, 10.33, plinthBand, yt, 11.18, 11.26, mAccent);
    box(root, 9.75, 10.33, plinthBand, yt, -0.04, 0.04, mAccent);
    box(root, 6.76, 10.33, yb - 0.04, yb + 0.04, -0.03, 5.58, mParapet, false);
    box(root, 0.0, 10.33, yb - 0.04, yb + 0.04, 11.20, 11.26, mParapet, false);
    addBayWindows(root, yb, true);
  }

  // Etaj 2 amber highlight perimeter + vertical framing posts
  box(markers, -0.04, 10.35, -0.02, 0.05, 11.22, 11.29, mRim, false);
  box(markers, 10.29, 10.36, -0.02, 0.05, 0.0, 11.29, mRim, false);
  box(markers, 6.74, 10.35, -0.02, 0.05, -0.05, 0.02, mRim, false);
  box(markers, -0.04, 6.78, -0.02, 0.05, 5.51, 5.57, mRim, false);
  box(markers, 6.72, 6.78, -0.02, 0.05, 0.0, 5.57, mRim, false);
  for (const [cx, cz] of [[10.33, 11.25], [10.33, -0.02], [6.75, -0.02]]) {
    box(markers, cx - 0.04, cx + 0.04, 0.0, 2.75, cz - 0.04, cz + 0.04, mRim, false);
  }

  // Etaj 3 & 4 above our Etaj 2 apartment (solid in Walk, wireframe ghost in Machetă Bloc)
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

  // Sprite helper
  const makeTag = (parent, text, bg, fg, xPos, yPos, zThree, scaleW = 3.2, fontSize = 42) => {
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
    ctx.font = `bold ${fontSize}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 66);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sp.position.set(xPos, yPos, zThree);
    sp.scale.set(scaleW, scaleW * 0.25, 1);
    sp.renderOrder = 20;
    parent.add(sp);
    return sp;
  };
  makeTag(markers, 'PARTER', 'rgba(15,23,42,0.90)', '#cbd5e1', 5.2, y0 + FH * 0.5, 2.2, 2.5);
  makeTag(markers, 'ETAJ 1', 'rgba(15,23,42,0.90)', '#cbd5e1', 5.2, y0 + FH * 1.5, 2.2, 2.5);
  makeTag(markers, '★ ETAJ 2 · 63.1 m²', 'rgba(17,24,39,0.96)', '#ffb703', 5.2, FH * 0.52, 2.2, 4.2);
  makeTag(markers, 'ETAJ 3', 'rgba(15,23,42,0.78)', '#94a3b8', 5.2, FH * 1.52, 2.2, 2.4);
  makeTag(markers, 'ETAJ 4', 'rgba(15,23,42,0.78)', '#94a3b8', 5.2, FH * 2.52, 2.2, 2.4);

  // Interactive developer floor focus highlight band across the full 81.8m Bl. PM25 block
  const floorBandGeom = new THREE.BoxGeometry(82.4, FH * 0.92, 12.2);
  const floorBandFill = new THREE.Mesh(floorBandGeom, new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.14, depthWrite: false }));
  const floorBandWire = new THREE.LineSegments(new THREE.EdgesGeometry(floorBandGeom), new THREE.LineBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.85 }));
  const floorBand = new THREE.Group();
  floorBand.add(floorBandFill, floorBandWire);
  floorBand.position.set(9.4, y0 + 2 * FH + FH * 0.48, -5.61);
  floorBand.visible = false; // shown only when developer selects a floor != 2 or picks a unit
  markers.add(floorBand);

  function setHighlightedFloor(floorIdx) {
    const fl = Math.max(0, Math.min(4, Math.round(floorIdx)));
    floorBand.position.y = y0 + fl * FH + FH * 0.48;
    floorBand.visible = true;
  }

  // ---- 3. True-North Compass Rose (+12.3 deg aligned!) & Scale Label
  const compRadius = 49.0;
  const ringPts = [];
  for (let i = 0; i <= 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    ringPts.push(new THREE.Vector3(HERO_X + Math.cos(a) * compRadius, y0 + 0.16, HERO_Z + Math.sin(a) * compRadius));
  }
  compassGroup.add(new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(ringPts),
    new THREE.LineBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.60 })
  ));
  const cardinalPos = (azDeg, radM) => {
    const az = azDeg * Math.PI / 180 - WORLD_ROT;
    return [HERO_X + radM * Math.sin(az), HERO_Z - radM * Math.cos(az)];
  };
  [
    ['N · NORD', 'rgba(220,38,38,0.92)', '#ffffff', 0, 5.0],
    ['S · SUD', 'rgba(15,23,42,0.88)', '#ffb703', 180, 4.8],
    ['E · EST', 'rgba(15,23,42,0.88)', '#cbd5e1', 90, 4.5],
    ['V · VEST', 'rgba(15,23,42,0.88)', '#cbd5e1', 270, 4.5],
  ].forEach(([lbl, bg, fg, deg, sw]) => {
    const [cx, cz] = cardinalPos(deg, compRadius + 4.5);
    makeTag(compassGroup, lbl, bg, fg, cx, y0 + 1.4, cz, sw, 42);
  });

  // ---- 4. Architectural 3D Urban Context (500m Diameter OSM Scan, 4 distinct Bucharest facades)
  function createFacadeTexture(style) {
    const cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 256;
    const c = cv.getContext('2d');
    const pal = {
      rehab:      { wall: '#ebe6dc', band: '#d1c8b8', frame: '#f8fafc', glass: '#455b70', wide: false },
      classic:    { wall: '#e2d2b5', band: '#c4ad8d', frame: '#ece6da', glass: '#3e4d5c', wide: false },
      school:     { wall: '#f2e8d5', band: '#d6a47c', frame: '#ffffff', glass: '#4b6b84', wide: true },
      commercial: { wall: '#e2e8f0', band: '#94a3b8', frame: '#1e293b', glass: '#2c4a63', wide: true },
    }[style] || { wall: '#ebe4d6', band: '#d3cab8', frame: '#f8fafc', glass: '#475e75', wide: false };

    c.fillStyle = pal.wall;
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = pal.band;
    c.fillRect(0, 0, 256, 15);
    c.fillRect(0, 128, 256, 15);
    for (let ry = 0; ry < 2; ry++) {
      if (pal.wide) {
        const y = ry * 128 + 26;
        c.fillStyle = pal.frame;
        c.fillRect(10, y - 4, 236, 78);
        c.fillStyle = pal.glass;
        c.fillRect(14, y, 228, 70);
        c.fillStyle = pal.frame;
        c.fillRect(88, y, 4, 70);
        c.fillRect(164, y, 4, 70);
      } else {
        for (let cx = 0; cx < 2; cx++) {
          const x = cx * 128 + 24;
          const y = ry * 128 + 28;
          c.fillStyle = pal.frame;
          c.fillRect(x - 4, y - 4, 88, 74);
          c.fillStyle = pal.glass;
          c.fillRect(x, y, 80, 66);
          c.fillStyle = pal.frame;
          c.fillRect(x + 38, y, 4, 66);
          if (style === 'classic') {
            c.fillStyle = pal.band;
            c.fillRect(x - 6, y + 54, 92, 16); // concrete balcony parapet accent
          }
        }
      }
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1 / 3.4, 1 / 5.9);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  function polyShape(pts) {
    const shape = new THREE.Shape();
    pts.forEach((p, idx) => {
      if (idx === 0) shape.moveTo(p[0], -p[1]);
      else shape.lineTo(p[0], -p[1]);
    });
    shape.closePath();
    return shape;
  }

  function buildRoadRibbon(pts, halfW, yLev, mat) {
    const positions = [];
    const indices = [];
    for (let i = 0; i < pts.length; i++) {
      const pPrev = pts[Math.max(0, i - 1)];
      const pNext = pts[Math.min(pts.length - 1, i + 1)];
      const dx = pNext[0] - pPrev[0], dz = pNext[1] - pPrev[1];
      const l = Math.hypot(dx, dz) || 1;
      const nx = -dz / l, nz = dx / l;
      positions.push(pts[i][0] + nx * halfW, yLev, pts[i][1] + nz * halfW);
      positions.push(pts[i][0] - nx * halfW, yLev, pts[i][1] - nz * halfW);
      if (i < pts.length - 1) {
        const k = i * 2;
        indices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat);
    m.receiveShadow = true;
    return m;
  }

  function pointToSegDist(px, pz, ax, az, bx, bz) {
    const vx = bx - ax, vz = bz - az;
    const lenSq = vx * vx + vz * vz || 1e-6;
    const t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / lenSq));
    return Math.hypot(px - (ax + t * vx), pz - (az + t * vz));
  }

  const trafficRoads = [];
  const cars = [];
  let currentSec = 10 * 3600 + 30 * 60;
  let trafficWanted = true;

  function rushLevel(sec, cls) {
    const hr = sec / 3600;
    if (cls === 'residential' || cls === 'service' || cls === 'unclassified') return { color: 0x22c55e, speed: 7.5 };
    if ((hr >= 7.5 && hr <= 9.5) || (hr >= 16.5 && hr <= 19.5)) return { color: 0xef4444, speed: 3.4 };
    if (hr > 9.5 && hr < 16.5) return { color: 0xf59e0b, speed: 6.2 };
    return { color: 0x22c55e, speed: 10.5 };
  }

  function updateTrafficColors() {
    for (const r of trafficRoads) {
      const info = rushLevel(currentSec, r.cls);
      r.ribbonMat.color.setHex(info.color);
      r.speed = info.speed;
    }
  }

  fetch(mediaBase + 'ozana_context.json').then((r) => r.json()).then((ctx) => {
    const texRehab = createFacadeTexture('rehab');
    const texClassic = createFacadeTexture('classic');
    const texSchool = createFacadeTexture('school');
    const texComm = createFacadeTexture('commercial');
    const mRoofReal = new THREE.MeshLambertMaterial({ color: 0x767d87 });
    const mEdgeReal = new THREE.LineBasicMaterial({ color: 0x475569, transparent: true, opacity: 0.22 });
    const tints = [0xffffff, 0xf8f3eb, 0xf0ece3, 0xf5efe6];
    const bBoxes = [[-33, 52, -14, 1.5]]; // include full hero Bl. PM25 footprint!

    // Landmarks from projected OSM coordinates
    (ctx.landmarks || []).forEach((lm) => {
      makeTag(compassGroup, lm.label, 'rgba(15,23,42,0.88)', lm.color, lm.x, y0 + lm.yOff, lm.z, 13.0, 34);
    });

    // 1) Real OSM Greens & Parks
    const mPark = new THREE.MeshLambertMaterial({ color: 0x8fb076 });
    (ctx.greens || []).forEach((gr) => {
      if (!gr.pts || gr.pts.length < 3) return;
      const geom = new THREE.ExtrudeGeometry(polyShape(gr.pts), { depth: 0.07, bevelEnabled: false });
      geom.rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(geom, mPark);
      m.position.y = y0;
      m.receiveShadow = true;
      const mParkingDash = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
      const ang = Math.atan2(pk.pts[1][0] - pk.pts[0][0], pk.pts[1][1] - pk.pts[0][1]);
      const pCx = pk.pts.reduce((s, p) => s + p[0], 0) / pk.pts.length;
      const pCz = pk.pts.reduce((s, p) => s + p[1], 0) / pk.pts.length;
      for (let d = -6; d <= 6; d += 2.6) {
        const st = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.015, 3.2), mParkingDash);
        st.position.set(pCx + Math.cos(ang) * d, y0 + 0.036, pCz - Math.sin(ang) * d);
        st.rotation.y = ang;
        contextGroup.add(st);
      }
      contextGroup.add(m);
    });

    // 2) Real OSM Parking Lots
    const mParking = new THREE.MeshLambertMaterial({ color: 0xb6bec7 });
    (ctx.parkings || []).forEach((pk) => {
      if (!pk.pts || pk.pts.length < 3) return;
      const geom = new THREE.ShapeGeometry(polyShape(pk.pts));
      geom.rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(geom, mParking);
      m.position.y = y0 + 0.025;
      m.receiveShadow = true;
      const mParkingDash = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
      const ang = Math.atan2(pk.pts[1][0] - pk.pts[0][0], pk.pts[1][1] - pk.pts[0][1]);
      const pCx = pk.pts.reduce((s, p) => s + p[0], 0) / pk.pts.length;
      const pCz = pk.pts.reduce((s, p) => s + p[1], 0) / pk.pts.length;
      for (let d = -6; d <= 6; d += 2.6) {
        const st = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.015, 3.2), mParkingDash);
        st.position.set(pCx + Math.cos(ang) * d, y0 + 0.036, pCz - Math.sin(ang) * d);
        st.rotation.y = ang;
        contextGroup.add(st);
      }
      contextGroup.add(m);
    });

    // 3) Real OSM Surrounding Buildings (with true heights up to P+10E + Church Dome + Piața Trapezului)
    (ctx.buildings || []).forEach((b, bi) => {
      if (!b.pts || b.pts.length < 3) return;
      let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
      b.pts.forEach((p) => {
        minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]);
        minZ = Math.min(minZ, p[1]); maxZ = Math.max(maxZ, p[1]);
      });
      bBoxes.push([minX - 2.0, maxX + 2.0, minZ - 2.0, maxZ + 2.0]);

      const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2;
      const h = Math.max(3.0, b.h || 12.5);
      const geom = new THREE.ExtrudeGeometry(polyShape(b.pts), { depth: h, bevelEnabled: false });
      geom.rotateX(-Math.PI / 2);

      if (b.isChurch) {
        const mCh = new THREE.MeshLambertMaterial({ color: 0xf7efe0 });
        const mChRoof = new THREE.MeshLambertMaterial({ color: 0xb86b43 });
        const mesh = new THREE.Mesh(geom, [mChRoof, mCh]);
        mesh.position.y = y0;
        mesh.castShadow = true; mesh.receiveShadow = true;
        contextGroup.add(mesh);
        // Octagonal drum + terracotta dome + golden cross
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 3.8, 8), mCh);
        drum.position.set(cx, y0 + h + 1.9, cz);
        drum.castShadow = true;
        const dome = new THREE.Mesh(new THREE.SphereGeometry(2.75, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), mChRoof);
        dome.position.set(cx, y0 + h + 3.6, cz);
        dome.castShadow = true;
        const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.5, 0.18), mRim);
        crossV.position.set(cx, y0 + h + 7.0, cz);
        const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.18, 0.18), mRim);
        crossH.position.set(cx, y0 + h + 7.25, cz);
        contextGroup.add(drum, dome, crossV, crossH);
        return;
      }

      if (b.isMarket) {
        const mMkRoof = new THREE.MeshLambertMaterial({ color: 0x475569 });
        const mMkWall = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
        const mesh = new THREE.Mesh(geom, [mMkRoof, mMkWall]);
        mesh.position.y = y0;
        mesh.castShadow = true; mesh.receiveShadow = true;
        contextGroup.add(mesh);
        return;
      }

      const fTex = b.kind === 'school' || b.kind === 'public' ? texSchool
        : (b.kind === 'commercial' || b.kind === 'retail' ? texComm
        : ((bi % 3 === 1) ? texClassic : texRehab));
      const tint = tints[bi % tints.length];
      const wallMat = new THREE.MeshLambertMaterial({ map: fTex, color: tint });
      const mesh = new THREE.Mesh(geom, [mRoofReal, wallMat]);
      mesh.position.y = y0;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      contextGroup.add(mesh);

      if (Math.max(maxX - minX, maxZ - minZ) > 6) {
        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geom, 24), mEdgeReal);
        edges.position.y = y0;
        contextGroup.add(edges);
      }
    });

    // 4) Real OSM Footways
    const mFoot = new THREE.MeshLambertMaterial({ color: 0xe3e7ec, side: THREE.DoubleSide });
    (ctx.footways || []).forEach((fw) => {
      if (!fw.pts || fw.pts.length < 2) return;
      contextGroup.add(buildRoadRibbon(fw.pts, 0.85, y0 + 0.032, mFoot));
    });

    // 5) Real OSM Roads (Sidewalks -> Asphalt -> Dashed White Center Lines) + Traffic
    const mWalkRoad = new THREE.MeshLambertMaterial({ color: 0xd9dee4, side: THREE.DoubleSide });
    const mAsphalt = new THREE.MeshStandardMaterial({ color: 0x3b4049, roughness: 0.92, metalness: 0.0, side: THREE.DoubleSide });
    const mDash = new THREE.MeshBasicMaterial({ color: 0xeff3f8 });
    const roadSegs = [];
    const blvdTreeSpots = [];

    (ctx.roads || []).forEach((r) => {
      const pts = r.pts;
      if (!pts || pts.length < 2) return;
      for (let i = 0; i < pts.length - 1; i++) roadSegs.push([pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]]);

      const halfW = r.cls === 'primary' ? 6.4 : (r.cls === 'secondary' ? 4.6 : (r.cls === 'tertiary' ? 3.5 : (r.cls === 'residential' ? 2.7 : 1.9)));
      contextGroup.add(buildRoadRibbon(pts, halfW + 1.8, y0 + 0.02, mWalkRoad));
      contextGroup.add(buildRoadRibbon(pts, halfW, y0 + 0.05, mAsphalt));

      if (r.cls === 'primary' || r.cls === 'secondary') {
        for (let i = 0; i < pts.length - 1; i++) {
          const ax = pts[i][0], az = pts[i][1], bx = pts[i + 1][0], bz = pts[i + 1][1];
          const segLen = Math.hypot(bx - ax, bz - az);
          const ang = Math.atan2(bx - ax, bz - az);
          const nx = -(bz - az) / (segLen || 1), nz = (bx - ax) / (segLen || 1);
          for (let d = 1.5; d < segLen - 1.5; d += 5.0) {
            const mx = ax + ((bx - ax) * d) / segLen;
            const mz = az + ((bz - az) * d) / segLen;
            const dash = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 2.2), mDash);
            dash.position.set(mx, y0 + 0.075, mz);
            dash.rotation.y = ang;
            contextGroup.add(dash);
          }
          // Plant boulevard avenue trees every 18m on outer sidewalks
          if (r.cls === 'primary') {
            for (let d = 9.0; d < segLen - 6.0; d += 18.0) {
              const bxT = ax + ((bx - ax) * d) / segLen;
              const bzT = az + ((bz - az) * d) / segLen;
              blvdTreeSpots.push([bxT + nx * (halfW + 3.2), bzT + nz * (halfW + 3.2)]);
              blvdTreeSpots.push([bxT - nx * (halfW + 3.2), bzT - nz * (halfW + 3.2)]);
            }
          }
        }
      }

      let totalLen = 0;
      const cum = [0];
      for (let i = 1; i < pts.length; i++) {
        totalLen += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        cum.push(totalLen);
      }
      if (totalLen < 24) return;
      if (r.cls !== 'primary' && r.cls !== 'secondary' && r.cls !== 'tertiary' && totalLen < 55) return;

      const tMat = new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide });
      trafficGroup.add(buildRoadRibbon(pts, r.cls === 'primary' ? 1.5 : 1.0, y0 + 0.095, tMat));

      const roadIdx = trafficRoads.length;
      trafficRoads.push({ cls: r.cls, pts, cum, totalLen, ribbonMat: tMat, speed: 6.5 });

      const nCars = r.cls === 'primary' ? 4 : (r.cls === 'secondary' ? 2 : 1);
      const carPalette = [0xf8fafc, 0x1e293b, 0x3b82f6, 0x94a3b8, 0xdc2626, 0xfbbf24];
      for (let c = 0; c < nCars && cars.length < 36; c++) {
        const carGrp = new THREE.Group();
        const bodyMat = new THREE.MeshLambertMaterial({ color: carPalette[(cars.length + c) % carPalette.length] });
        const body = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 2.25), bodyMat);
        body.position.y = 0.45;
        body.castShadow = true;
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.50, 1.25), new THREE.MeshBasicMaterial({ color: 0x1e293b }));
        cabin.position.set(0, 0.92, -0.1);
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.16, 0.1), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
        hl.position.set(0, 0.45, 1.15);
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.16, 0.1), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
        tl.position.set(0, 0.45, -1.15);
        carGrp.add(body, cabin, hl, tl);
        carGrp.position.y = y0 + 0.12;
        trafficGroup.add(carGrp);
        cars.push({ roadIdx, t: (c + 0.3) / nCars, dir: c % 2 === 0 ? 1 : -1, mesh: carGrp });
      }
    });

    // 6) Plant Boulevard Avenues + 70 Courtyard 3D Trees inside the Ø 500m disk
    const safeTreeSpot = (tx, tz) => {
      if (Math.hypot(tx - HERO_X, tz - HERO_Z) > 246) return false;
      for (const bb of bBoxes) {
        if (tx >= bb[0] && tx <= bb[1] && tz >= bb[2] && tz <= bb[3]) return false;
      }
      for (const rs of roadSegs) {
        if (pointToSegDist(tx, tz, rs[0], rs[1], rs[2], rs[3]) < 7.8) return false;
      }
      return true;
    };

    blvdTreeSpots.forEach(([tx, tz], idx) => {
      if (safeTreeSpot(tx, tz)) addTree(contextGroup, tx, tz, 8.8 + (idx % 3) * 0.9, true);
    });

    let seed = 42;
    const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    let placed = 0;
    for (let tries = 0; tries < 420 && placed < 75; tries++) {
      const a = rand() * Math.PI * 2;
      const rr = 22 + Math.sqrt(rand()) * 220;
      const tx = HERO_X + Math.cos(a) * rr;
      const tz = HERO_Z + Math.sin(a) * rr;
      if (!safeTreeSpot(tx, tz)) continue;
      addTree(contextGroup, tx, tz, 7.6 + rand() * 3.4, true);
      placed++;
    }

    updateTrafficColors();
  }).catch(() => {});

  // ---- 5. Astronomical Sun & Shadow Simulator (Bucharest 44.410264 N, 26.173594 E, +12.3 deg world-aligned!)
  const sunOrb = new THREE.Mesh(
    new THREE.SphereGeometry(5.2, 20, 16),
    new THREE.MeshBasicMaterial({ color: 0xffe484 })
  );
  const sunGlow = new THREE.Mesh(
    new THREE.SphereGeometry(8.2, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.28, depthWrite: false })
  );
  sunOrb.add(sunGlow);
  sunGroup.add(sunOrb);

  let solarArcLine = null;
  let lastArcDay = -1;

  function calcSunAngles(dayOfYear, secOfDay) {
    const rad = Math.PI / 180;
    const decl = 23.44 * rad * Math.sin(((2 * Math.PI) / 365) * (dayOfYear - 81));
    const tz = (dayOfYear >= 86 && dayOfYear <= 299) ? 3 : 2;
    const B = ((2 * Math.PI) / 365) * (dayOfYear - 81);
    const eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
    const localMin = secOfDay / 60.0;
    const solarMin = localMin + 4 * LON - 60 * tz + eot;
    const hourAngle = ((solarMin / 4.0) - 180.0) * rad;
    const latR = LAT * rad;
    const sinAlt = Math.sin(latR) * Math.sin(decl) + Math.cos(latR) * Math.cos(decl) * Math.cos(hourAngle);
    const alt = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
    const cosAlt = Math.max(1e-5, Math.cos(alt));
    const cosAz = (Math.sin(decl) - Math.sin(latR) * sinAlt) / (Math.cos(latR) * cosAlt);
    let az = Math.acos(Math.max(-1, Math.min(1, cosAz)));
    if (Math.sin(hourAngle) > 0) az = 2 * Math.PI - az;
    return { alt, az: az - WORLD_ROT };
  }

  function rebuildSolarArc(dayOfYear) {
    if (solarArcLine) { sunGroup.remove(solarArcLine); solarArcLine.geometry.dispose(); }
    const pts = [];
    const R = 115;
    for (let m = 0; m <= 1440; m += 15) {
      const { alt, az } = calcSunAngles(dayOfYear, m * 60);
      if (alt > -0.02) {
        const y = Math.max(y0 + 0.5, R * Math.sin(alt));
        const rH = R * Math.cos(Math.max(0, alt));
        pts.push(new THREE.Vector3(HERO_X + rH * Math.sin(az), y, HERO_Z - rH * Math.cos(az)));
      }
    }
    if (pts.length >= 2) {
      solarArcLine = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.65 })
      );
      sunGroup.add(solarArcLine);
    }
    lastArcDay = dayOfYear;
  }

  function setSun(dayOfYear, secondsOfDay) {
    currentSec = secondsOfDay;
    const { alt, az } = calcSunAngles(dayOfYear, secondsOfDay);
    if (dayOfYear !== lastArcDay) rebuildSolarArc(dayOfYear);

    const R = 210;
    const orbR = 115;
    const clampAlt = Math.max(0.06, alt);
    const sx = HERO_X + R * Math.cos(clampAlt) * Math.sin(az);
    const sy = R * Math.sin(clampAlt);
    const sz = HERO_Z - R * Math.cos(clampAlt) * Math.cos(az);

    if (sun) {
      sun.position.set(sx, sy, sz);
      sun.target.position.set(HERO_X, 0, HERO_Z);
    }

    const ox = HERO_X + orbR * Math.cos(Math.max(0, alt)) * Math.sin(az);
    const oy = orbR * Math.sin(Math.max(0, alt));
    const oz = HERO_Z - orbR * Math.cos(Math.max(0, alt)) * Math.cos(az);
    sunOrb.position.set(ox, oy, oz);
    sunOrb.visible = alt > -0.03;

    const altDeg = alt * 180 / Math.PI;
    const sky = new THREE.Color();
    const sunCol = new THREE.Color();
    if (altDeg <= -4) {
      sky.setHex(0x0b1222);
      sunCol.setHex(0x3b82f6);
      if (sun) sun.intensity = 0.08;
      if (hemi) { hemi.intensity = 0.38; hemi.color.setHex(0x334155); }
    } else if (altDeg <= 14) {
      const k = Math.max(0, (altDeg + 4) / 18);
      sky.setHex(0x1f2b49).lerp(new THREE.Color(0xf6b885), k);
      sunCol.setHex(0xff7b39).lerp(new THREE.Color(0xffe1a8), k);
      if (sun) sun.intensity = 0.25 + 1.15 * k;
      if (hemi) { hemi.intensity = 0.55 + 0.5 * k; hemi.color.setHex(0xffdfc2); }
    } else {
      const k = Math.min(1, (altDeg - 14) / 40);
      sky.setHex(0xa8cce8).lerp(new THREE.Color(0xc5def2), k);
      sunCol.setHex(0xfff1d6).lerp(new THREE.Color(0xfffaf0), k);
      if (sun) sun.intensity = 1.45 + 0.55 * k;
      if (hemi) { hemi.intensity = 1.05 + 0.25 * k; hemi.color.setHex(0xdfefff); }
    }
    if (sun) sun.color.copy(sunCol);
    scene.background.copy(sky);
    if (scene.fog) scene.fog.color.copy(sky);
    updateTrafficColors();
  }

  function update(dt) {
    if (!trafficGroup.visible || !trafficRoads.length) return;
    for (const car of cars) {
      const road = trafficRoads[car.roadIdx];
      const len = road.totalLen || 1;
      car.t += (car.dir * road.speed * dt) / len;
      if (car.t > 1) car.t -= 1;
      if (car.t < 0) car.t += 1;

      const targetD = car.t * len;
      let segI = 0;
      while (segI < road.cum.length - 2 && road.cum[segI + 1] < targetD) segI++;
      const d0 = road.cum[segI], d1 = road.cum[segI + 1] || (d0 + 1);
      const frac = Math.max(0, Math.min(1, (targetD - d0) / Math.max(0.01, d1 - d0)));
      const p0 = road.pts[segI], p1 = road.pts[segI + 1];
      const vx = p1[0] - p0[0], vz = p1[1] - p0[1];
      const vLen = Math.hypot(vx, vz) || 1;
      const laneOff = 1.1 * car.dir;
      const nx = (-vz / vLen) * laneOff, nz = (vx / vLen) * laneOff;
      car.mesh.position.x = p0[0] + vx * frac + nx;
      car.mesh.position.z = p0[1] + vz * frac + nz;
      car.mesh.rotation.y = Math.atan2(vx * car.dir, vz * car.dir);
    }
  }

  setSun(172, 10 * 3600 + 30 * 60);

  upperSolid.visible = true;
  upperGhost.visible = false;
  markers.visible = false;
  compassGroup.visible = false;
  sunGroup.visible = false;
  trafficGroup.visible = false;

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
      compassGroup.visible = !!isTop;
      sunGroup.visible = !!isTop;
      trafficGroup.visible = !!isTop && trafficWanted;
    },
    setSun,
    setTrafficVisible(vis) {
      trafficWanted = !!vis;
      trafficGroup.visible = markers.visible && trafficWanted;
    },
    setHighlightedFloor,
    update,
  };
}
