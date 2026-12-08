// Real Ozana neighborhood context (Esri z18 satellite + real OSM 3D blocks + animated traffic + astronomical sun/shadows)
// Plan coords: x_m (0..10.31) -> THREE.X, y_m (0..11.22) -> -THREE.Z, height -> THREE.Y (Etaj 2 floor = 0.0).

export function buildOzanaBlock(THREE, opts) {
  // Backward-compatible signature: buildOzanaBlock(THREE, scene) or buildOzanaBlock(THREE, { scene, sun, hemi, mediaBase })
  const scene = opts && opts.isScene ? opts : opts.scene;
  const sun = opts && !opts.isScene ? opts.sun : null;
  const hemi = opts && !opts.isScene ? opts.hemi : null;
  const mediaBase = (opts && !opts.isScene && opts.mediaBase) ? opts.mediaBase : '/web/ozana_media/';

  const FH = 2.804;
  const y0 = -2 * FH;
  const LAT = 44.4102;
  const LON = 26.1748;
  const HERO_Z = -5.6;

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

  // Materials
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
  const mSidewalk = new THREE.MeshLambertMaterial({ color: 0xbec2c7 });
  const mTrunk = new THREE.MeshLambertMaterial({ color: 0x5c4230 });
  const mLeaf1 = new THREE.MeshLambertMaterial({ color: 0x4e8a3c });
  const mLeaf2 = new THREE.MeshLambertMaterial({ color: 0x5da045 });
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

  // ---- 1. Fallback Ground + Concrete Apron + Entrance + Trees around our Hero P+4E Block
  const fallbackGroundMat = new THREE.MeshStandardMaterial({ color: 0x4c5d41, roughness: 0.95, metalness: 0.0 });
  const fallbackGround = new THREE.Mesh(new THREE.PlaneGeometry(460, 460), fallbackGroundMat);
  fallbackGround.rotation.x = -Math.PI / 2;
  fallbackGround.position.set(0, y0 - 0.06, HERO_Z);
  fallbackGround.receiveShadow = true;
  root.add(fallbackGround);

  // Concrete perimeter sidewalk apron directly under our P+4E block
  box(root, -12.4, 11.9, y0 - 0.01, y0 + 0.06, -1.6, 12.8, mSidewalk);
  box(root, -2.5, -0.3, y0 + 2.35, y0 + 2.52, 11.22, 12.35, mPlinth);
  box(root, -2.3, -0.5, y0, y0 + 2.35, 11.22, 11.30, mPlinth);
  box(root, -1.9, -0.9, y0 + 0.10, y0 + 2.15, 11.28, 11.34, mGlass, false);

  const addTree = (tx, tz, h) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, h * 0.52, 8), mTrunk);
    trunk.position.set(tx, y0 + h * 0.26, -tz);
    trunk.castShadow = true;
    root.add(trunk);
    const r = h * 0.32;
    const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), mLeaf1);
    c1.position.set(tx, y0 + h * 0.68, -tz);
    c1.castShadow = true; c1.receiveShadow = true;
    const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(r * 0.78, 1), mLeaf2);
    c2.position.set(tx + r * 0.42, y0 + h * 0.80, -tz + r * 0.3);
    c2.castShadow = true; c2.receiveShadow = true;
    root.add(c1, c2);
  };
  [
    [4.6, 17.5, 9.8], [9.2, 17.0, 10.4], [0.8, 16.8, 9.2], [-7.2, 16.8, 10.2],
    [-6.0, -5.5, 9.5], [15.4, 4.8, 9.4], [15.8, 11.5, 8.8], [-14.5, 5.5, 9.8],
  ].forEach(([tx, tz, th]) => addTree(tx, tz, th));

  // ---- 2. Main P+4E Thermally-Rehabilitated Block Housing Our Etaj 2 Apartment
  const roofY = y0 + 5 * FH;
  box(root, -10.8, -2.8, y0, y0 + 0.75, 0.0, 11.22, mPlinth);
  box(root, -10.8, -2.8, y0 + 0.75, roofY, 0.0, 11.22, mCream);
  box(root, -2.8, -0.04, y0, y0 + 0.75, 5.56, 11.22, mPlinth);
  box(root, -2.8, -0.04, y0 + 0.75, roofY, 5.56, 11.22, mCreamSide);
  box(root, -10.95, -0.04, roofY, roofY + 0.25, -0.1, 11.35, mRoof);
  box(root, -10.95, -0.04, roofY + 0.25, roofY + 0.78, 11.10, 11.35, mParapet);
  box(root, -10.95, -2.8, roofY + 0.25, roofY + 0.78, -0.1, 0.15, mParapet);
  box(root, -10.95, -10.70, roofY + 0.25, roofY + 0.78, -0.1, 11.35, mParapet);

  box(root, -2.82, -2.20, y0 + 0.75, roofY + 0.05, 11.18, 11.30, mAccent);
  box(root, -0.60, -0.04, y0 + 0.75, roofY + 0.05, 11.18, 11.30, mAccent);
  box(root, -10.82, -10.10, y0 + 0.75, roofY + 0.05, 11.18, 11.30, mAccent);

  for (let fl = 0; fl < 5; fl++) {
    const yb = y0 + fl * FH;
    addBayWindows(root, yb, false);
    if (fl > 0) addWindow(root, -1.42, yb + 0.55, 11.23, 1.15, 1.85, true, true);
    addWindow(root, -1.42, yb + 0.55, 5.55, 1.15, 1.85, true, true);
    box(root, -10.84, -0.04, yb - 0.04, yb + 0.04, 11.21, 11.27, mParapet, false);
  }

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

  box(markers, -0.04, 10.35, -0.02, 0.05, 11.22, 11.29, mRim, false);
  box(markers, 10.29, 10.36, -0.02, 0.05, 0.0, 11.29, mRim, false);
  box(markers, 6.74, 10.35, -0.02, 0.05, -0.05, 0.02, mRim, false);
  box(markers, -0.04, 6.78, -0.02, 0.05, 5.51, 5.57, mRim, false);
  box(markers, 6.72, 6.78, -0.02, 0.05, 0.0, 5.57, mRim, false);
  for (const [cx, cz] of [[10.33, 11.25], [10.33, -0.02], [6.75, -0.02]]) {
    box(markers, cx - 0.04, cx + 0.04, 0.0, 2.75, cz - 0.04, cz + 0.04, mRim, false);
  }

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
  const makeTag = (parent, text, bg, fg, xPos, yPos, zThree, scaleW = 3.2, fontSize = 44) => {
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
  makeTag(markers, 'PARTER', 'rgba(15,23,42,0.90)', '#cbd5e1', 11.9, y0 + FH * 0.5, 0.4, 2.5);
  makeTag(markers, 'ETAJ 1', 'rgba(15,23,42,0.90)', '#cbd5e1', 11.9, y0 + FH * 1.5, 0.4, 2.5);
  makeTag(markers, '★ ETAJ 2 · 63.1 m²', 'rgba(17,24,39,0.96)', '#ffb703', 12.6, FH * 0.52, 0.4, 4.1);
  makeTag(markers, 'ETAJ 3', 'rgba(15,23,42,0.78)', '#94a3b8', 11.9, FH * 1.52, 0.4, 2.4);
  makeTag(markers, 'ETAJ 4', 'rgba(15,23,42,0.78)', '#94a3b8', 11.9, FH * 2.52, 0.4, 2.4);

  // ---- 3. 3D Compass Rose (N / E / S / V) around Hero Block
  const compRadius = 19.5;
  const ringPts = [];
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    ringPts.push(new THREE.Vector3(Math.cos(a) * compRadius, y0 + 0.14, HERO_Z + Math.sin(a) * compRadius));
  }
  compassGroup.add(new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(ringPts),
    new THREE.LineBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.6 })
  ));
  makeTag(compassGroup, 'N · NORD', 'rgba(220,38,38,0.92)', '#ffffff', 0, y0 + 1.2, HERO_Z - compRadius - 2.2, 4.2, 44);
  makeTag(compassGroup, 'S · SUD', 'rgba(15,23,42,0.88)', '#ffb703', 0, y0 + 1.2, HERO_Z + compRadius + 2.2, 4.0, 44);
  makeTag(compassGroup, 'E · EST', 'rgba(15,23,42,0.88)', '#cbd5e1', compRadius + 2.2, y0 + 1.2, HERO_Z, 3.8, 44);
  makeTag(compassGroup, 'V · VEST', 'rgba(15,23,42,0.88)', '#cbd5e1', -compRadius - 2.2, y0 + 1.2, HERO_Z, 3.8, 44);

  // Neighborhood Landmark Sprites in Ozana context
  makeTag(compassGroup, '🚇 Metrou 1 Decembrie', 'rgba(15,23,42,0.88)', '#38bdf8', -29, y0 + 17, 34, 14, 34);
  makeTag(compassGroup, '🛣️ Bd. Th. Pallady', 'rgba(15,23,42,0.84)', '#f8fafc', -46, y0 + 10, -56, 13, 36);
  makeTag(compassGroup, '🏫 Școala nr. 20', 'rgba(15,23,42,0.88)', '#4ade80', 5, y0 + 15, 224, 12, 36);
  makeTag(compassGroup, '🧺 Piața Trapezului', 'rgba(15,23,42,0.86)', '#fbbf24', -154, y0 + 15, -26, 13, 36);

  // ---- 4. Real Satellite Ground + Real Extruded OSM Buildings + Animated Traffic Cars
  const trafficRoads = []; // { cls, pts, ribbonMesh, len }
  const cars = []; // { roadIdx, t, dir, speed, mesh }
  let currentSec = 10 * 3600 + 30 * 60;
  let trafficWanted = true;

  function rushLevel(sec, cls) {
    const hr = sec / 3600;
    if (cls === 'residential') return { level: 0, color: 0x22c55e, speed: 7.5 };
    if ((hr >= 7.5 && hr <= 9.5) || (hr >= 16.5 && hr <= 19.5)) {
      return { level: 2, color: 0xef4444, speed: 3.4 }; // peak rush hour -> red, slower cars
    }
    if (hr > 9.5 && hr < 16.5) {
      return { level: 1, color: 0xf59e0b, speed: 6.2 }; // daytime moderate -> amber
    }
    return { level: 0, color: 0x22c55e, speed: 10.5 }; // evening/night fluid -> green
  }

  function updateTrafficColors() {
    for (const r of trafficRoads) {
      const info = rushLevel(currentSec, r.cls);
      r.ribbonMat.color.setHex(info.color);
      r.speed = info.speed;
    }
  }

  // Load real Esri z18 satellite texture + OSM 3D context JSON
  const texLoader = new THREE.TextureLoader();
  fetch(mediaBase + 'ozana_context.json').then((r) => r.json()).then((ctx) => {
    const g = ctx.ground;
    texLoader.load(mediaBase + 'ozana_sat_ground.jpg', (satTex) => {
      satTex.colorSpace = THREE.SRGBColorSpace;
      satTex.anisotropy = 8;
      const satMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(g.width, g.depth),
        new THREE.MeshStandardMaterial({ map: satTex, roughness: 0.94, metalness: 0.0 })
      );
      satMesh.rotation.x = -Math.PI / 2;
      satMesh.position.set(g.centerX, y0 - 0.02, g.centerZ);
      satMesh.receiveShadow = true;
      contextGroup.add(satMesh);
      fallbackGround.visible = false;
    });

    // Extrude 51 real OSM buildings around Ozana
    const bColors = [0xdcd4c6, 0xcfc7b8, 0xe2dad0, 0xc6beb0, 0xd4cbc0];
    const mRoofReal = new THREE.MeshLambertMaterial({ color: 0x5c616a });
    (ctx.buildings || []).forEach((b, bi) => {
      if (!b.pts || b.pts.length < 3) return;
      const shape = new THREE.Shape();
      // Shape in (x, y_2d) rotated by -PI/2 around X maps (x, y_2d) -> (x, 0, -y_2d), so pass (px, -pz) -> Three (px, 0, pz)!
      shape.moveTo(b.pts[0][0], -b.pts[0][1]);
      for (let i = 1; i < b.pts.length; i++) shape.lineTo(b.pts[i][0], -b.pts[i][1]);
      shape.closePath();

      const h = Math.max(2.8, b.h || 12.5);
      const geom = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
      geom.rotateX(-Math.PI / 2);
      const wallCol = b.kind === 'school' ? 0xd9cbb4 : bColors[bi % bColors.length];
      const wallMat = new THREE.MeshLambertMaterial({ color: wallCol });
      const mesh = new THREE.Mesh(geom, [mRoofReal, wallMat]);
      mesh.position.y = y0;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      contextGroup.add(mesh);
    });

    // Build real OSM road traffic ribbons & animated miniature 3D cars
    const major = (ctx.roads || []).filter((r) => r.pts && r.pts.length >= 2 && (r.cls === 'primary' || r.cls === 'secondary' || r.cls === 'tertiary' || (r.pts.length >= 2 && Math.hypot(r.pts[r.pts.length - 1][0] - r.pts[0][0], r.pts[r.pts.length - 1][1] - r.pts[0][1]) > 45)));
    major.forEach((r) => {
      const pts = r.pts;
      let totalLen = 0;
      const cum = [0];
      for (let i = 1; i < pts.length; i++) {
        totalLen += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        cum.push(totalLen);
      }
      if (totalLen < 18) return;

      const halfW = r.cls === 'primary' ? 2.1 : (r.cls === 'secondary' ? 1.7 : 1.15);
      const positions = [];
      const indices = [];
      for (let i = 0; i < pts.length; i++) {
        const pPrev = pts[Math.max(0, i - 1)];
        const pNext = pts[Math.min(pts.length - 1, i + 1)];
        const dx = pNext[0] - pPrev[0], dz = pNext[1] - pPrev[1];
        const l = Math.hypot(dx, dz) || 1;
        const nx = -dz / l, nz = dx / l;
        positions.push(pts[i][0] + nx * halfW, y0 + 0.08, pts[i][1] + nz * halfW);
        positions.push(pts[i][0] - nx * halfW, y0 + 0.08, pts[i][1] - nz * halfW);
        if (i < pts.length - 1) {
          const k = i * 2;
          indices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
        }
      }
      const rGeom = new THREE.BufferGeometry();
      rGeom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      rGeom.setIndex(indices);
      const rMat = new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide });
      const rMesh = new THREE.Mesh(rGeom, rMat);
      trafficGroup.add(rMesh);

      const roadIdx = trafficRoads.length;
      trafficRoads.push({ cls: r.cls, pts, cum, totalLen, ribbonMat: rMat, speed: 6.5 });

      // Spawn animated miniature 3D cars on arteries (primary/secondary) & key residential links
      const nCars = r.cls === 'primary' ? 4 : (r.cls === 'secondary' ? 2 : 1);
      const carPalette = [0xf8fafc, 0x1e293b, 0x3b82f6, 0x94a3b8, 0xdc2626, 0xfbbf24];
      for (let c = 0; c < nCars && cars.length < 32; c++) {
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
    updateTrafficColors();
  }).catch(() => {});

  // ---- 5. Astronomical Sun & Shadow Simulator (Bucharest 44.4102 N, 26.1748 E)
  const sunOrb = new THREE.Mesh(
    new THREE.SphereGeometry(4.2, 20, 16),
    new THREE.MeshBasicMaterial({ color: 0xffe484 })
  );
  const sunGlow = new THREE.Mesh(
    new THREE.SphereGeometry(6.8, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.28, depthWrite: false })
  );
  sunOrb.add(sunGlow);
  sunGroup.add(sunOrb);

  let solarArcLine = null;
  let lastArcDay = -1;

  function calcSunAngles(dayOfYear, secOfDay) {
    const rad = Math.PI / 180;
    const decl = 23.44 * rad * Math.sin(((2 * Math.PI) / 365) * (dayOfYear - 81));
    // Romania DST: ~day 86 (late March) to ~day 299 (late October) => UTC+3 else UTC+2
    const tz = (dayOfYear >= 86 && dayOfYear <= 299) ? 3 : 2;
    const B = ((2 * Math.PI) / 365) * (dayOfYear - 81);
    const eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B); // minutes
    const localMin = secOfDay / 60.0;
    const solarMin = localMin + 4 * LON - 60 * tz + eot;
    const hourAngle = ((solarMin / 4.0) - 180.0) * rad;
    const latR = LAT * rad;
    const sinAlt = Math.sin(latR) * Math.sin(decl) + Math.cos(latR) * Math.cos(decl) * Math.cos(hourAngle);
    const alt = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
    const cosAlt = Math.max(1e-5, Math.cos(alt));
    const cosAz = (Math.sin(decl) - Math.sin(latR) * sinAlt) / (Math.cos(latR) * cosAlt);
    let az = Math.acos(Math.max(-1, Math.min(1, cosAz)));
    if (Math.sin(hourAngle) > 0) az = 2 * Math.PI - az; // 0=N, PI/2=E, PI=S, 3PI/2=W
    return { alt, az };
  }

  function rebuildSolarArc(dayOfYear) {
    if (solarArcLine) { sunGroup.remove(solarArcLine); solarArcLine.geometry.dispose(); }
    const pts = [];
    const R = 78;
    for (let m = 0; m <= 1440; m += 15) {
      const { alt, az } = calcSunAngles(dayOfYear, m * 60);
      if (alt > -0.02) {
        const y = Math.max(y0 + 0.5, R * Math.sin(alt));
        const rH = R * Math.cos(Math.max(0, alt));
        pts.push(new THREE.Vector3(rH * Math.sin(az), y, HERO_Z - rH * Math.cos(az)));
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

    const R = 140;
    const orbR = 78;
    const clampAlt = Math.max(0.06, alt);
    const sx = R * Math.cos(clampAlt) * Math.sin(az);
    const sy = R * Math.sin(clampAlt);
    const sz = HERO_Z - R * Math.cos(clampAlt) * Math.cos(az);

    if (sun) {
      sun.position.set(sx, sy, sz);
      sun.target.position.set(0, 0, HERO_Z);
    }

    const ox = orbR * Math.cos(Math.max(0, alt)) * Math.sin(az);
    const oy = orbR * Math.sin(Math.max(0, alt));
    const oz = HERO_Z - orbR * Math.cos(Math.max(0, alt)) * Math.cos(az);
    sunOrb.position.set(ox, oy, oz);
    sunOrb.visible = alt > -0.03;

    // Sky tint & lighting intensity across dawn / day / golden hour / night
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
      const laneOff = 0.85 * car.dir;
      const nx = (-vz / vLen) * laneOff, nz = (vx / vLen) * laneOff;
      car.mesh.position.x = p0[0] + vx * frac + nx;
      car.mesh.position.z = p0[1] + vz * frac + nz;
      car.mesh.rotation.y = Math.atan2(vx * car.dir, vz * car.dir);
    }
  }

  // Initialize default sunny 21 June 10:30:00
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
    update,
  };
}
