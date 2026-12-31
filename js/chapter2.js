/* ==========================================
   CHAPTER 2 — 3D LUXURY STUDIO
   ========================================== */
(function () {
  const $ = (id) => document.getElementById(id);
  const mount = $('ch2-canvas-mount');
  const wrap3d = $('ch2-3d-wrap');
  const speechEl = $('ch2-speech');
  const flashEl = $('salon-flash');
  const billEl = $('salon-bill');
  const dock = $('salon-dock');
  const panel = $('salon-panel');
  const ch2Banana = $('ch2-banana');
  const polaroidModal = $('polaroid-modal');
  const polaroidImg = $('polaroid-img');
  const polaroidCaption = $('polaroid-caption');

  let billTotal = 0;

  function sound(name) { window.STH.audio.play(name); }

  function showSpeech(text) {
    speechEl.textContent = text;
    speechEl.classList.remove('pop');
    void speechEl.offsetWidth;
    speechEl.classList.add('pop');
    setTimeout(() => speechEl.classList.remove('pop'), 260);
  }

  function addBill(amount) {
    if (!amount) return;
    billTotal += amount;
    billEl.textContent = `$${billTotal.toLocaleString('en-US')}`;
  }

  function triggerFlash() {
    flashEl.classList.remove('boom');
    void flashEl.offsetWidth;
    flashEl.classList.add('boom');
  }

  ch2Banana.addEventListener('click', () => window.STH.app.collectBanana('ch2', ch2Banana));
  $('to-ch3-btn').addEventListener('click', () => window.STH.app.goToScene('ch-3', true));
  $('polaroid-close').addEventListener('click', () => polaroidModal.classList.remove('open'));
  polaroidModal.addEventListener('click', (e) => {
    if (e.target === polaroidModal) polaroidModal.classList.remove('open');
  });

  if (!window.THREE || !mount) {
    mount.innerHTML = '<div style="padding:30px;text-align:center;color:#fff8eb;">3D Salon needs internet to load Three.js!</div>';
    return;
  }

  const THREE = window.THREE;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x634f41);
  scene.fog = new THREE.FogExp2(0x634f41, 0.024);

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 45);
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  } else {
    renderer.outputEncoding = THREE.sRGBEncoding;
  }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  mount.appendChild(renderer.domElement);

  function resize3D() {
    const w = mount.clientWidth || 360;
    const h = mount.clientHeight || 380;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize3D();
  window.addEventListener('resize', resize3D);

  scene.add(new THREE.HemisphereLight(0xfffaf2, 0x7a5f4c, 1.35));

  const keyLight = new THREE.DirectionalLight(0xfff2df, 1.55);
  keyLight.position.set(2.4, 4.6, 4.4);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(512, 512);
  scene.add(keyLight);

  const hairSheenLight = new THREE.DirectionalLight(0xeaf6ff, 1.05);
  hairSheenLight.position.set(-1.8, 5.0, 2.2);
  scene.add(hairSheenLight);

  const rimLight = new THREE.PointLight(0x8fd6ff, 1.35, 12);
  rimLight.position.set(-2.4, 2.6, -1.4);
  scene.add(rimLight);

  const mirrorGlow = new THREE.PointLight(0xffe1ab, 2.0, 10);
  mirrorGlow.position.set(0, 2.1, -2.0);
  scene.add(mirrorGlow);

  const divaSpot = new THREE.PointLight(0xfff2c9, 0, 12);
  divaSpot.position.set(0, 3.5, 2.9);
  scene.add(divaSpot);

  const roomGroup = new THREE.Group();
  scene.add(roomGroup);

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6bc6c, metalness: 0.8, roughness: 0.24 });
  const goldGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffe3a8,
    emissive: 0xffca70,
    emissiveIntensity: 0.95,
    roughness: 0.25
  });
  const warmWoodMat = new THREE.MeshStandardMaterial({ color: 0x876043, roughness: 0.56 });
  const darkWalnutMat = new THREE.MeshStandardMaterial({ color: 0x4b3223, roughness: 0.6 });
  const creamWallMat = new THREE.MeshStandardMaterial({ color: 0xd9c6b0, roughness: 0.84 });
  const wainscotMat = new THREE.MeshStandardMaterial({ color: 0x5c473a, roughness: 0.72 });
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf7f0e6, roughness: 0.2, metalness: 0.05 });

  const floor = new THREE.Mesh(new THREE.CylinderGeometry(6.6, 6.6, 0.1, 36), warmWoodMat);
  floor.position.y = -0.05;
  floor.receiveShadow = true;
  roomGroup.add(floor);

  const rug = new THREE.Mesh(
    new THREE.CylinderGeometry(1.6, 1.63, 0.025, 36),
    new THREE.MeshStandardMaterial({ color: 0xf0e7db, roughness: 0.95 })
  );
  rug.position.y = 0.012;
  rug.receiveShadow = true;
  roomGroup.add(rug);

  const wall = new THREE.Mesh(new THREE.PlaneGeometry(13, 7.2), creamWallMat);
  wall.position.set(0, 3.5, -2.95);
  roomGroup.add(wall);

  const lowerWall = new THREE.Mesh(new THREE.BoxGeometry(13, 1.35, 0.08), wainscotMat);
  lowerWall.position.set(0, 0.67, -2.92);
  roomGroup.add(lowerWall);

  const wallTrim = new THREE.Mesh(new THREE.BoxGeometry(13, 0.07, 0.12), goldMat);
  wallTrim.position.set(0, 1.36, -2.89);
  roomGroup.add(wallTrim);

  const archGroup = new THREE.Group();
  archGroup.position.set(0, 1.92, -2.85);
  roomGroup.add(archGroup);

  const mirrorGlassMat = new THREE.MeshStandardMaterial({
    color: 0xfff5e8,
    emissive: 0xfff0d9,
    emissiveIntensity: 0.42,
    metalness: 0.25,
    roughness: 0.12
  });

  archGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.08), mirrorGlassMat));
  const mirrorTop = new THREE.Mesh(new THREE.CircleGeometry(1.0, 32, 0, Math.PI), mirrorGlassMat);
  mirrorTop.position.y = 1.04;
  archGroup.add(mirrorTop);

  const rimArch = new THREE.Mesh(new THREE.TorusGeometry(1.03, 0.055, 12, 32, Math.PI), goldGlowMat);
  rimArch.position.y = 1.04;
  archGroup.add(rimArch);
  const rimLeft = new THREE.Mesh(new THREE.BoxGeometry(0.095, 2.12, 0.09), goldGlowMat);
  rimLeft.position.set(-1.03, 0, 0);
  archGroup.add(rimLeft);
  const rimRight = rimLeft.clone();
  rimRight.position.x = 1.03;
  archGroup.add(rimRight);

  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.12, 0.64), marbleMat);
  counter.position.set(0, 0.92, -2.62);
  roomGroup.add(counter);

  const counterDrawer = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.24, 0.56), darkWalnutMat);
  counterDrawer.position.set(0, 0.74, -2.64);
  roomGroup.add(counterDrawer);

  [-1.38, 1.38].forEach((sx) => {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.34, 12), goldMat);
    base.position.set(sx, 2.4, -2.84);
    roomGroup.add(base);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.092, 14, 12), goldGlowMat);
    bulb.position.set(sx, 2.58, -2.8);
    roomGroup.add(bulb);
  });

  const pendantCord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.8, 8), goldMat);
  pendantCord.position.set(0, 3.7, -0.45);
  roomGroup.add(pendantCord);
  const pendantGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), goldGlowMat);
  pendantGlobe.position.set(0, 3.3, -0.45);
  roomGroup.add(pendantGlobe);

  const artFrame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.92, 0.05), goldMat);
  artFrame.position.set(-2.15, 2.45, -2.89);
  roomGroup.add(artFrame);
  const artCanvas = new THREE.Mesh(
    new THREE.PlaneGeometry(0.66, 0.82),
    new THREE.MeshStandardMaterial({ color: 0xf6efe6, roughness: 0.7 })
  );
  artCanvas.position.set(-2.15, 2.45, -2.86);
  roomGroup.add(artCanvas);
  const artCircle = new THREE.Mesh(
    new THREE.CircleGeometry(0.18, 20),
    new THREE.MeshStandardMaterial({ color: 0x6bb9e8, roughness: 0.6 })
  );
  artCircle.position.set(-2.15, 2.48, -2.85);
  roomGroup.add(artCircle);

  const fairyBulbs = [];
  const fairyPalette = [0xffdf80, 0x7fd2ff, 0xffa8c5, 0xfff5db];
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const fx = -2.55 + t * 5.1;
    const fy = 3.3 - Math.sin(t * Math.PI) * 0.3;
    const bMat = new THREE.MeshStandardMaterial({
      color: fairyPalette[i % fairyPalette.length],
      emissive: fairyPalette[i % fairyPalette.length],
      emissiveIntensity: 0.9
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), bMat);
    bulb.position.set(fx, fy, -2.75);
    roomGroup.add(bulb);
    fairyBulbs.push({ mat: bMat, phase: i * 0.8 });
  }

  const bottleCols = [0xfff6e8, 0x6bb9e8, 0xf2b3c6, 0xe8c47a];
  [2.56, 1.86].forEach((sy, sIdx) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.07, 0.34), darkWalnutMat);
    shelf.position.set(2.15, sy, -2.72);
    roomGroup.add(shelf);
    for (let i = 0; i < 4; i++) {
      const b = new THREE.Mesh(
        new THREE.CylinderGeometry(0.068, 0.072, 0.28 + (i % 2) * 0.07, 14),
        new THREE.MeshStandardMaterial({ color: bottleCols[(i + sIdx) % 4], roughness: 0.25 })
      );
      b.position.set(1.69 + i * 0.28, sy + 0.18, -2.7);
      roomGroup.add(b);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.06, 10), goldMat);
      cap.position.set(1.69 + i * 0.28, sy + 0.35 + (i % 2) * 0.03, -2.7);
      roomGroup.add(cap);
    }
  });

  const plantGroup = new THREE.Group();
  plantGroup.position.set(2.05, 0, -1.95);
  roomGroup.add(plantGroup);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.42, 16), marbleMat);
  pot.position.y = 0.21;
  plantGroup.add(pot);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x3f8458, roughness: 0.58 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), leafMat);
    leaf.scale.set(0.65, 1.45, 0.28);
    leaf.position.set(Math.cos(a) * 0.16, 0.56 + (i % 2) * 0.12, Math.sin(a) * 0.16);
    leaf.rotation.set(Math.sin(a) * 0.4, -a, Math.cos(a) * 0.45);
    plantGroup.add(leaf);
  }

  const trolley = new THREE.Group();
  trolley.position.set(-1.55, 0, -0.75);
  roomGroup.add(trolley);
  [0.14, 0.58, 0.98].forEach((ty) => {
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.36), darkWalnutMat);
    tray.position.y = ty;
    trolley.add(tray);
  });
  [[-0.2, -0.15], [0.2, -0.15], [-0.2, 0.15], [0.2, 0.15]].forEach(([px, pz]) => {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.96, 8), goldMat);
    rod.position.set(px, 0.52, pz);
    trolley.add(rod);
  });
  const miniDryer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.035, 0.18, 12),
    new THREE.MeshStandardMaterial({ color: 0xff85b3, roughness: 0.3 })
  );
  miniDryer.rotation.z = Math.PI / 2;
  miniDryer.position.set(-0.08, 1.05, 0);
  trolley.add(miniDryer);
  const dyeBowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.05, 0.07, 14),
    new THREE.MeshStandardMaterial({ color: 0x6bb9e8, roughness: 0.2 })
  );
  dyeBowl.position.set(0.11, 1.04, 0.04);
  trolley.add(dyeBowl);

  const treeGroup = new THREE.Group();
  treeGroup.position.set(-1.95, 0, -2.15);
  roomGroup.add(treeGroup);
  const treePot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.32, 14), darkWalnutMat);
  treePot.position.y = 0.16;
  treeGroup.add(treePot);
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x2a694d, roughness: 0.72 });
  [0.64, 0.5, 0.34].forEach((r, idx) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, 0.72, 16), pineMat);
    cone.position.y = 0.62 + idx * 0.44;
    treeGroup.add(cone);
  });
  const treeStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.12), goldGlowMat);
  treeStar.position.y = 1.98;
  treeGroup.add(treeStar);

  const ornCols = [0xff5e6c, 0xffd966, 0x6bb9e8, 0xffffff];
  for (let i = 0; i < 10; i++) {
    const a = i * 1.3;
    const h = 0.55 + i * 0.12;
    const rad = Math.max(0.14, 0.56 - (h - 0.55) * 0.32);
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.048, 10, 8),
      new THREE.MeshStandardMaterial({ color: ornCols[i % 4], emissive: ornCols[i % 4], emissiveIntensity: 0.48, roughness: 0.2 })
    );
    orb.position.set(Math.cos(a) * rad, h, Math.sin(a) * rad);
    treeGroup.add(orb);
  }
  const miniGift = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.24, 0.28),
    new THREE.MeshStandardMaterial({ color: 0xd94545, roughness: 0.45 })
  );
  miniGift.position.set(0.38, 0.12, 0.28);
  miniGift.rotation.y = 0.4;
  treeGroup.add(miniGift);

  const dustMotes = [];
  const moteGeo = new THREE.SphereGeometry(0.018, 6, 6);
  const moteMat = new THREE.MeshBasicMaterial({ color: 0xffecc0, transparent: true, opacity: 0.68 });
  for (let i = 0; i < 20; i++) {
    const m = new THREE.Mesh(moteGeo, moteMat);
    const base = {
      x: (Math.random() - 0.5) * 4.4,
      y: 0.6 + Math.random() * 2.6,
      z: -2.0 + Math.random() * 2.8,
      phase: Math.random() * Math.PI * 2
    };
    m.position.set(base.x, base.y, base.z);
    scene.add(m);
    dustMotes.push({ mesh: m, base });
  }

  const chairGroup = new THREE.Group();
  scene.add(chairGroup);

  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x523e33, roughness: 0.4, metalness: 0.12 });

  const chairBase = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.08, 28), goldMat);
  chairBase.position.y = 0.04;
  chairGroup.add(chairBase);

  const chairPole = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.62, 18), goldMat);
  chairPole.position.y = 0.36;
  chairGroup.add(chairPole);

  const swivelGroup = new THREE.Group();
  swivelGroup.position.y = 0.7;
  chairGroup.add(swivelGroup);

  const seatCushion = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.2, 1.04), leatherMat);
  seatCushion.castShadow = true;
  seatCushion.receiveShadow = true;
  swivelGroup.add(seatCushion);

  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.72, 0.16), leatherMat);
  chairBack.position.set(0, 0.38, -0.45);
  chairBack.rotation.x = -0.1;
  swivelGroup.add(chairBack);

  [-0.62, 0.62].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 0.9), goldMat);
    arm.position.set(ax, 0.36, -0.02);
    swivelGroup.add(arm);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.33, 10), goldMat);
    post.position.set(ax, 0.19, 0.34);
    swivelGroup.add(post);
  });

  const sthRoot = new THREE.Group();
  sthRoot.position.set(0, 0.11, 0.02);
  swivelGroup.add(sthRoot);

  const furMat = new THREE.MeshStandardMaterial({ color: 0x7d4f34, roughness: 0.7 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf7cead, roughness: 0.54 });
  const robeMat = new THREE.MeshStandardMaterial({ color: 0x6bb9e8, roughness: 0.32, metalness: 0.08 });
  const satinMat = new THREE.MeshStandardMaterial({ color: 0xfff6e3, roughness: 0.28 });
  const blushMat = new THREE.MeshStandardMaterial({ color: 0xf27d8d, transparent: true, opacity: 0.45, roughness: 0.65 });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.12 });
  const eyeIrisMat = new THREE.MeshStandardMaterial({ color: 0x261208, roughness: 0.08 });
  const lashMat = new THREE.MeshStandardMaterial({ color: 0x24130c, roughness: 0.35 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xe5d2b5, roughness: 0.65 });

  const legMat = new THREE.MeshStandardMaterial({ color: 0x353840, roughness: 0.72 });

  [-0.2, 0.2].forEach((lx) => {
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.12, 0.46, 16), robeMat);
    thigh.rotation.x = Math.PI / 2;
    thigh.position.set(lx, 0.11, 0.26);
    sthRoot.add(thigh);

    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.082, 0.078, 0.42, 14),
      legMat
    );
    shin.position.set(lx, -0.1, 0.49);
    sthRoot.add(shin);

    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.025, 8, 16), satinMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(lx, -0.24, 0.49);
    sthRoot.add(cuff);

    const boot = new THREE.Mesh(new THREE.SphereGeometry(0.108, 16, 12), shoeMat);
    boot.scale.set(0.95, 0.75, 1.32);
    boot.position.set(lx, -0.34, 0.55);
    sthRoot.add(boot);
  });

  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.48, 0.02);
  sthRoot.add(bodyGroup);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.7, 24), robeMat);
  torso.castShadow = true;
  bodyGroup.add(torso);

  const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.034, 10, 24), satinMat);
  collarRing.rotation.x = Math.PI / 2 + 0.18;
  collarRing.position.set(0, 0.32, 0.02);
  bodyGroup.add(collarRing);

  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.042, 10, 24), satinMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = -0.1;
  bodyGroup.add(belt);

  const beltBow = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), satinMat);
  beltBow.position.set(0.06, -0.1, 0.32);
  bodyGroup.add(beltBow);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.135, 0.2, 14), furMat);
  neck.position.y = 0.42;
  bodyGroup.add(neck);

  function createArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.3, 0.24, 0.02);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.092, 0.27, 14), robeMat);
    upper.position.y = -0.135;
    shoulder.add(upper);

    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.024, 8, 16), satinMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.265;
    shoulder.add(cuff);

    const elbow = new THREE.Group();
    elbow.position.y = -0.27;
    shoulder.add(elbow);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.056, 0.23, 12), furMat);
    forearm.position.y = -0.115;
    elbow.add(forearm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 12), skinMat);
    hand.position.y = -0.25;
    elbow.add(hand);

    bodyGroup.add(shoulder);
    return { shoulder, elbow };
  }

  const leftArm = createArm(-1);
  const rightArm = createArm(1);

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.08, -0.24),
    new THREE.Vector3(0.42, 0.06, -0.4),
    new THREE.Vector3(0.76, 0.38, -0.3),
    new THREE.Vector3(0.84, 0.74, -0.14),
    new THREE.Vector3(0.68, 0.85, -0.1)
  ]);
  const tailPivot = new THREE.Group();
  sthRoot.add(tailPivot);
  tailPivot.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 24, 0.055, 10, false), furMat));
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), furMat);
  tailTip.position.set(0.68, 0.85, -0.1);
  tailPivot.add(tailTip);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.84, 0.05);
  bodyGroup.add(headGroup);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.47, 28, 24), furMat);
  cranium.scale.set(1.04, 0.96, 0.98);
  cranium.castShadow = true;
  headGroup.add(cranium);

  const upperMask = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 18), skinMat);
  upperMask.scale.set(1.08, 0.74, 0.65);
  upperMask.position.set(0, 0.04, 0.27);
  headGroup.add(upperMask);

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.31, 24, 20), skinMat);
  snout.scale.set(1.16, 0.76, 0.72);
  snout.position.set(0, -0.15, 0.31);
  headGroup.add(snout);

  [-0.5, 0.5].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), furMat);
    ear.scale.set(0.85, 1.05, 0.5);
    ear.position.set(ex, -0.02, -0.02);
    headGroup.add(ear);
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), skinMat);
    inner.scale.set(0.8, 1.0, 0.45);
    inner.position.set(ex, -0.02, 0.03);
    headGroup.add(inner);
  });

  function createEye(side) {
    const root = new THREE.Group();
    root.position.set(side * 0.165, 0.045, 0.44);

    const openGroup = new THREE.Group();
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.106, 20, 16), eyeWhiteMat);
    sclera.scale.set(1, 1.06, 0.68);
    openGroup.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.072, 18, 14), eyeIrisMat);
    iris.scale.set(1, 1.06, 0.55);
    iris.position.z = 0.048;
    openGroup.add(iris);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 10), eyeWhiteMat);
    glint.position.set(0.025, 0.028, 0.088);
    openGroup.add(glint);
    root.add(openGroup);

    const closedArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.072, 0.017, 10, 18, Math.PI),
      lashMat
    );
    closedArc.position.set(0, -0.015, 0.065);
    closedArc.visible = false;
    root.add(closedArc);

    headGroup.add(root);
    return { openGroup, closedArc };
  }

  const leftEye = createEye(-1);
  const rightEye = createEye(1);

  function setEyeClosed(eyeObj, closed) {
    eyeObj.openGroup.visible = !closed;
    eyeObj.closedArc.visible = closed;
  }

  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xe69588, roughness: 0.42 })
  );
  nose.scale.set(1.25, 0.75, 0.85);
  nose.position.set(0, -0.078, 0.53);
  headGroup.add(nose);

  [-0.25, 0.25].forEach((cx) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), blushMat);
    cheek.scale.set(1.2, 0.75, 0.4);
    cheek.position.set(cx, -0.1, 0.46);
    headGroup.add(cheek);
  });

  const smileCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.14, -0.19, 0.51),
    new THREE.Vector3(0, -0.25, 0.545),
    new THREE.Vector3(0.14, -0.19, 0.51)
  );
  const smileMouth = new THREE.Mesh(
    new THREE.TubeGeometry(smileCurve, 16, 0.016, 8, false),
    new THREE.MeshStandardMaterial({ color: 0x7c3e32, roughness: 0.48 })
  );
  headGroup.add(smileMouth);

  const shockMouth = new THREE.Mesh(
    new THREE.SphereGeometry(0.092, 16, 14),
    new THREE.MeshStandardMaterial({ color: 0x451218, roughness: 0.4 })
  );
  shockMouth.scale.set(1.05, 1.22, 0.55);
  shockMouth.position.set(0, -0.22, 0.51);
  shockMouth.visible = false;
  headGroup.add(shockMouth);

  // ==========================================
  // CATALOG
  // ==========================================
  const O = (id, label, extra) => Object.assign({ id, label }, extra);

  const STYLES = [
    O('signature', 'Classic', { icon: '💇‍♀️' }), O('bob', 'Bob', { icon: '🍄' }), O('buns', 'Buns', { icon: '🐭' }),
    O('wavy', 'Wavy', { icon: '🌊' }), O('long', 'Long', { icon: '👸' }), O('pony', 'Ponytail', { icon: '🎀' }),
    O('twin', 'Twin Tails', { icon: '👯' }), O('braids', 'Braids', { icon: '🪢' }), O('topknot', 'Top Knot', { icon: '🧅' }),
    O('curly', 'Curly', { icon: '🐑' }), O('sweep', 'Side Swept', { icon: '🌬️' }), O('wild', 'Wild', { icon: '🌪️' })
  ];

  const HAIR = {
    black: ['Black', [0x2a2e3d, 0x212430, 0x343a4d]], brown: ['Brown', [0x6b4028, 0x573320]],
    choco: ['Choco', [0x45291c, 0x382015]], auburn: ['Auburn', [0x8a3b28, 0x722d1e]],
    red: ['Red', [0xc8453c, 0xa8332c]], ginger: ['Ginger', [0xe0772f, 0xc46220]],
    gold: ['Gold', [0xf4c45c, 0xdba038]], platinum: ['Platinum', [0xf6e7bd, 0xe6d29c]],
    silver: ['Silver', [0xd6dbe6, 0xb9c0d0]], white: ['Snow', [0xfbfbff, 0xe6e9f4]],
    pink: ['Pink', [0xff7eb6, 0xf25ca2]], rose: ['Rose', [0xe0a0a0, 0xc98585]],
    lavender: ['Lilac', [0xb48cff, 0x8e66eb]], purple: ['Purple', [0x7a45c9, 0x6434ab]],
    blue: ['Blue', [0x5ab8f0, 0x3b8fd4]], navy: ['Navy', [0x2d4a8a, 0x243c72]],
    teal: ['Teal', [0x1f9e9a, 0x17817e]], mint: ['Mint', [0x72e0c0, 0x4fc4a4]],
    green: ['Pine', [0x3f8f55, 0x317344]], rainbow: ['Rainbow', [0x6bb9e8, 0xff85c0, 0xb892ff, 0xffd166, 0x72efdd]],
    sunset: ['Sunset', [0xff8a5c, 0xff5e8a, 0xffc15c, 0xb65cff]], candy: ['Candy', [0xd93845, 0xfff6ef]]
  };
  const HIGHLIGHTS = { none: null, pink: 0xff7eb6, blue: 0x5ab8f0, gold: 0xf4c45c, purple: 0xb48cff, mint: 0x72e0c0, red: 0xd93845, white: 0xfbfbff };

  const DRESS = {
    sky: 0x6bb9e8, red: 0xd93845, pink: 0xff8fc0, mint: 0x5fd0a8, lilac: 0xa98bea, navy: 0x34508f,
    white: 0xf4f1ea, black: 0x2a2a33, emerald: 0x1f8a5f, wine: 0x8c2440, gold: 0xe2b04a, coral: 0xff7f66,
    lemon: 0xf7dc5a, orange: 0xf29a3a, teal: 0x22a6a0, cocoa: 0x8a5a40
  };
  const PATTERNS = [O('plain', 'Plain', { icon: '⬜' }), O('snow', 'Snow', { icon: '❄️' }), O('hearts', 'Hearts', { icon: '💗' }),
    O('stars', 'Stars', { icon: '⭐' }), O('dots', 'Dots', { icon: '🔵' }), O('stripes', 'Stripes', { icon: '🦓' }),
    O('plaid', 'Plaid', { icon: '🏁' }), O('banana', 'Bananas', { icon: '🍌' })];
  const TRIM = { cream: 0xfff6e3, gold: 0xf4c97a, pink: 0xff85b3, red: 0xd93845, black: 0x23232b, mint: 0x7fe3c3 };
  const LEGS = { charcoal: 0x353840, black: 0x16161b, navy: 0x27375f, red: 0x9c2a36, white: 0xeeeae2, pink: 0xe58bb0 };
  const BOOTS = { cream: 0xe5d2b5, brown: 0x7a4f34, black: 0x2a2626, red: 0xc23b3b, pink: 0xf59ac0, white: 0xf7f5f0 };
  const EYES = { brown: 0x261208, black: 0x0b0b0e, blue: 0x2f7fd0, green: 0x2f8f5a, hazel: 0x8a6a22, violet: 0x7a52c4, grey: 0x6d7886 };
  const LIPS = { natural: 0x7c3e32, rose: 0xc8556a, red: 0xc2202f, berry: 0x8e2458, coral: 0xe8694f, pink: 0xf0649c };
  const BLUSH = { pink: 0xf27d8d, peach: 0xff9d6e, rose: 0xe2566f, red: 0xd93845, lilac: 0xc58be0, none: null };
  const STICKERS = [O('none', 'None', { icon: '🚫' }), O('heart', 'Heart', { icon: '❤️' }), O('star', 'Star', { icon: '⭐' }), O('snow', 'Snow', { icon: '❄️' })];

  const GSHAPES = [O('round', 'Round', { icon: '👓' }), O('square', 'Square', { icon: '🟦' }), O('cat', 'Cat Eye', { icon: '🐱' }),
    O('heart', 'Heart', { icon: '💖' }), O('star', 'Star', { icon: '🌟' }), O('none', 'No Glasses', { icon: '🚫' })];
  const GCOLORS = { black: 0x161922, gold: 0xf4c97a, pink: 0xff7eb6, red: 0xd93845, blue: 0x3b82f6, white: 0xf5f5f5, purple: 0x8b5cf6, mint: 0x45d0a5 };
  const LENSES = { clear: [0xd8f3ff, 0.11], sun: [0x141821, 0.78], rose: [0xff7fae, 0.34], blue: [0x4aa8ff, 0.34], gold: [0xffc14d, 0.4] };

  const HATS = [O('none', 'No Hat', { icon: '🚫' }), O('santa', 'Santa', { icon: '🎅' }), O('elf', 'Elf', { icon: '🧝' }),
    O('beanie', 'Beanie', { icon: '🧶' }), O('party', 'Party', { icon: '🥳' }), O('crown', 'Crown', { icon: '👑' }),
    O('tiara', 'Tiara', { icon: '💎' }), O('bow', 'Bow', { icon: '🎀' }), O('flowers', 'Flowers', { icon: '🌸' }),
    O('antlers', 'Antlers', { icon: '🦌' }), O('cat', 'Cat Ears', { icon: '🐈' }), O('halo', 'Halo', { icon: '😇' }),
    O('music', 'Headphones', { icon: '🎧' })];
  const HATCOLORS = { red: 0xd93838, green: 0x2f8f5a, blue: 0x6bb9e8, pink: 0xff7eb6, purple: 0x9b6be0, gold: 0xe8b84a, black: 0x2a2a33, white: 0xf4f1ea };

  const EXTRAS = [O('earrings', 'Earrings', { icon: '✨' }), O('necklace', 'Necklace', { icon: '📿' }), O('scarf', 'Scarf', { icon: '🧣' }),
    O('wings', 'Wings', { icon: '🪽' }), O('cocoa', 'Hot Cocoa', { icon: '☕' }), O('banana', 'Banana', { icon: '🍌' }),
    O('gift', 'Gift', { icon: '🎁' }), O('wand', 'Magic Wand', { icon: '🪄' })];

  const ROOMS = {
    cozy: ['Cozy', '🛋️', 0x634f41, 0xd9c6b0, 0x5c473a], xmas: ['Xmas', '🎄', 0x173a2c, 0x3d7a5e, 0x7a1f2b],
    pink: ['Pink', '🌷', 0x7a4a58, 0xf6c9d6, 0xb96a82], night: ['Night', '🌙', 0x101a33, 0x3d5485, 0x1d2745],
    ocean: ['Ocean', '🐳', 0x1b4a5c, 0x8fd0d8, 0x2b6f80], royal: ['Royal', '🏰', 0x2b1a45, 0x6b4a9c, 0x3a2260],
    sunset: ['Sunset', '🌇', 0x6e3a35, 0xf4b08a, 0xa34e54], ice: ['Ice', '🧊', 0x50677e, 0xe8f3fb, 0x8fb3cf]
  };
  const FLOORS = { wood: 0x876043, walnut: 0x4f3524, marble: 0xd9d4cc, rose: 0xc98a92, pine: 0x3d5c47 };
  const AMBIENCE = [O('none', 'Calm', { icon: '🕯️' }), O('snow', 'Snow', { icon: '❄️' }), O('hearts', 'Hearts', { icon: '💕' }),
    O('bubbles', 'Bubbles', { icon: '🫧' }), O('confetti', 'Confetti', { icon: '🎊' }), O('sparkle', 'Sparkles', { icon: '✨' })];
  const BUDDIES = [O('none', 'No Buddy', { icon: '🚫' }), O('snowman', 'Snowman', { icon: '⛄' }), O('penguin', 'Penguin', { icon: '🐧' }), O('duck', 'Ducky', { icon: '🦆' })];

  // The starting look matches the original character
  const DEFAULT_LOOK = Object.freeze({
    style: 'signature', color: 'black', hi: 'none', finish: 'soft',
    dress: 'sky', pattern: 'plain', trim: 'cream', legs: 'charcoal', boots: 'cream',
    eyes: 'brown', lips: 'natural', blush: 'pink', sticker: 'none',
    gShape: 'round', gColor: 'black', lens: 'clear',
    hat: 'none', hatColor: 'auto', extras: [],
    room: 'cozy', floor: 'wood', fx: 'none', buddy: 'none'
  });
  const cloneLook = (l) => ({ ...l, extras: [...l.extras] });
  let look = cloneLook(DEFAULT_LOOK);
  const history = [];

  const isHex = (v) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
  const toHex = (v) => parseInt(v.slice(1), 16);
  const std = (color, opts) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.4 }, opts));

  // Removes a group's children and frees their memory
  const shared = new Set([goldMat, goldGlowMat, satinMat, skinMat, furMat]);
  function clearGroup(group) {
    group.traverse((node) => {
      if (node === group) return;
      if (node.geometry && !node.geometry.userData.keep) node.geometry.dispose();
      if (node.material && !shared.has(node.material)) node.material.dispose();
    });
    while (group.children.length) group.remove(group.children[0]);
  }

  function add(parent, geo, mat, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  const sphere = (r, w = 14, h = 12) => new THREE.SphereGeometry(r, w, h);
  const cyl = (a, b, h, s = 16, open = false) => new THREE.CylinderGeometry(a, b, h, s, 1, open);
  const cone = (r, h, s = 18) => new THREE.ConeGeometry(r, h, s);
  const torus = (r, t, a = 8, b = 24, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, a, b, arc);
  const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

  // ---------- Flat shapes (glasses, stickers, particles) ----------
  function shapePoints(kind, side = 1, n = 40) {
    const pts = [];
    if (kind === 'star') {
      for (let i = 0; i < 10; i++) {
        const a = Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 === 0 ? 1.32 : 0.74;
        pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r));
      }
      return pts;
    }
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2;
      const c = Math.cos(t), s = Math.sin(t);
      let x = c, y = s;
      if (kind === 'square') {
        x = Math.sign(c) * Math.pow(Math.abs(c), 0.45);
        y = Math.sign(s) * Math.pow(Math.abs(s), 0.45);
      } else if (kind === 'cat') {
        y = s * 0.85 + 0.55 * Math.pow(Math.max(0, c * side), 2) * Math.max(0, s);
        x = c * 1.04;
      } else if (kind === 'heart') {
        x = (16 * Math.pow(Math.sin(t), 3)) / 13.5;
        y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 13.5 + 0.12;
      }
      pts.push(new THREE.Vector2(x, y));
    }
    return pts;
  }
  const flatShape = (kind, size, side) => {
    const g = new THREE.ShapeGeometry(new THREE.Shape(shapePoints(kind, side)));
    g.scale(size, size, size);
    return g;
  };

  // ==========================================
  // HAIR
  // ==========================================
  const hairContainer = new THREE.Group();
  headGroup.add(hairContainer);
  let hairStrands = [];
  const tipGeo = sphere(1, 12, 10);
  tipGeo.userData.keep = true;

  function rebuildHair() {
    clearGroup(hairContainer);
    hairStrands = [];

    const palette = isHex(look.color) ? [toHex(look.color)] : (HAIR[look.color] || HAIR.black)[1];
    const glossy = look.finish !== 'soft';
    const cache = new Map();
    const matFor = (hex) => {
      if (!cache.has(hex)) {
        cache.set(hex, std(hex, {
          roughness: glossy ? 0.14 : 0.32,
          metalness: glossy ? 0.28 : 0.16,
          emissive: look.finish === 'glow' ? hex : 0x000000,
          emissiveIntensity: look.finish === 'glow' ? 0.35 : 1
        }));
      }
      return cache.get(hex);
    };
    const mat = (idx) => {
      const hi = HIGHLIGHTS[look.hi];
      return matFor(hi !== null && hi !== undefined && idx % 3 === 1 ? hi : palette[Math.abs(idx) % palette.length]);
    };

    // A strand is a tube with rounded tips
    function strand(points, radius, idx) {
      const curve = new THREE.CatmullRomCurve3(points.map((p) => v3(...p)));
      const material = mat(idx);
      const mesh = add(hairContainer, new THREE.TubeGeometry(curve, 18, radius, 10, false), material);
      mesh.castShadow = true;
      mesh.userData.phase = idx * 0.7;
      [0, 1].forEach((t) => {
        const tip = new THREE.Mesh(tipGeo, material);
        tip.position.copy(curve.getPoint(t));
        tip.scale.setScalar(radius);
        mesh.add(tip);
      });
      hairStrands.push(mesh);
    }
    const ball = (r, x, y, z, idx) => {
      const m = add(hairContainer, sphere(r, 16, 14), mat(idx), x, y, z);
      m.castShadow = true;
      return m;
    };
    const tie = (x, y, z, r, rx, ry) => {
      const t = add(hairContainer, torus(r, 0.032, 10, 18), goldGlowMat, x, y, z);
      t.rotation.set(rx, ry, 0);
    };
    const ring = (angles, fn) => angles.forEach((a, i) => strand(fn(Math.sin(a), -Math.cos(a), i), fn.r, i));
    const fringe = (pts, r, base) => [-1, 1].forEach((side, i) => strand(pts.map(([x, y, z]) => [side * x, y, z]), r, base + i));
    const backAngles = [-1.45, -1.15, -0.82, -0.45, 0, 0.45, 0.82, 1.15, 1.45];
    const curtain = (radius, fn) => { fn.r = radius; ring(backAngles, fn); };
    const softFringe = () => fringe([[0.05, 0.44, 0.25], [0.35, 0.24, 0.37], [0.46, -0.1, 0.27]], 0.088, 2);

    [-0.14, 0.14].forEach((cx, i) => {
      const crown = add(hairContainer, sphere(0.39, 20, 16), mat(i * 2), cx, 0.2, -0.04);
      crown.scale.set(0.95, 0.85, 1.05);
    });
    const backDome = add(hairContainer, sphere(0.49, 22, 18), mat(2), 0, 0.06, -0.12);
    backDome.scale.set(1.04, 1.0, 0.96);

    const style = look.style;
    if (style === 'bob') {
      [-1.5, -1.15, -0.75, -0.35, 0, 0.35, 0.75, 1.15, 1.5].forEach((a, i) => {
        const s = Math.sin(a), c = -Math.cos(a);
        strand([[s * 0.22, 0.44, c * 0.16], [s * 0.62, 0.14, c * 0.52], [s * 0.54, -0.22, c * 0.44]], 0.135, i);
      });
      fringe([[0.06, 0.45, 0.26], [0.44, 0.24, 0.38], [0.48, -0.14, 0.26]], 0.11, 0);
    } else if (style === 'buns') {
      [-0.44, 0.44].forEach((bx, i) => {
        hairStrands.push(ball(0.24, bx, 0.48, -0.05, i));
        tie(bx * 0.88, 0.38, -0.04, 0.18, 1.2, bx > 0 ? -0.4 : 0.4);
      });
      softFringe();
    } else if (style === 'wavy') {
      [-1.42, -1.08, -0.72, -0.35, 0, 0.35, 0.72, 1.08, 1.42].forEach((a, i) => {
        const s = Math.sin(a), c = -Math.cos(a), w = (i % 2 === 0 ? 1 : -1) * 0.08;
        strand([[s * 0.22, 0.44, c * 0.16], [s * 0.56, 0.12, c * 0.48], [s * 0.62 + w, -0.3, c * 0.5],
          [s * 0.52 - w, -0.68, c * 0.44], [s * 0.58 + w, -0.95, c * 0.42]], 0.115, i);
      });
      fringe([[0.05, 0.44, 0.25], [0.4, 0.24, 0.36], [0.48, -0.25, 0.26], [0.42, -0.78, 0.24]], 0.095, 0);
    } else if (style === 'long') {
      curtain(0.11, (s, c) => [[s * 0.22, 0.43, c * 0.16], [s * 0.55, 0.12, c * 0.46], [s * 0.52, -0.5, c * 0.46], [s * 0.5, -1.18, c * 0.4]]);
      fringe([[0.05, 0.44, 0.25], [0.4, 0.22, 0.37], [0.46, -0.4, 0.27], [0.45, -1.0, 0.24]], 0.092, 1);
    } else if (style === 'pony') {
      tie(0, 0.46, -0.45, 0.17, 0.75, 0);
      [-2, -1, 0, 1, 2].forEach((k, i) => {
        strand([[k * 0.05, 0.42, -0.4], [k * 0.12, 0.66, -0.68], [k * 0.19, 0.32, -0.92], [k * 0.2, -0.22, -0.82], [k * 0.14, -0.66, -0.72]], 0.11, i);
      });
      softFringe();
    } else if (style === 'twin') {
      [-1, 1].forEach((side) => {
        tie(side * 0.47, 0.24, -0.1, 0.13, 0, Math.PI / 2);
        [-1, 0, 1].forEach((k, i) => {
          strand([[side * 0.44, 0.22, -0.1], [side * (0.72 + k * 0.03), 0.16, -0.1 + k * 0.09],
            [side * (0.78 + k * 0.06), -0.3, k * 0.13], [side * (0.68 + k * 0.08), -0.72, 0.04 + k * 0.14]], 0.105, i);
        });
      });
      softFringe();
    } else if (style === 'braids') {
      [-1, 1].forEach((side) => {
        for (let i = 0; i < 8; i++) {
          const t = i / 7;
          const m = ball(0.135 - t * 0.055, side * (0.47 - t * 0.05) + (i % 2 ? 0.035 : -0.035), -0.02 - i * 0.12, 0.08 + t * 0.2, i % 3);
          m.scale.set(1, 1.15, 0.9);
        }
        add(hairContainer, torus(0.072, 0.024, 8, 16), satinMat, side * 0.42, -0.94, 0.28).rotation.x = Math.PI / 2;
        ball(0.07, side * 0.415, -1.03, 0.29, 0);
      });
      fringe([[0.05, 0.44, 0.25], [0.36, 0.24, 0.37], [0.47, 0.0, 0.2]], 0.1, 0);
    } else if (style === 'topknot') {
      // under a tall hat the knot moves to the back so it does not poke through
      if (['santa', 'elf', 'beanie', 'party', 'crown'].includes(look.hat)) {
        ball(0.27, 0, 0.2, -0.6, 0);
        ball(0.19, 0.03, 0.2, -0.84, 1);
        tie(0, 0.2, -0.48, 0.2, 0, 0);
      } else {
        ball(0.27, 0, 0.66, -0.06, 0);
        ball(0.19, 0.03, 0.88, -0.05, 1);
        tie(0, 0.52, -0.05, 0.2, Math.PI / 2, 0);
      }
      fringe([[0.05, 0.43, 0.25], [0.36, 0.22, 0.37], [0.45, -0.08, 0.26], [0.42, -0.32, 0.22]], 0.085, 2);
    } else if (style === 'curly') {
      const total = 96;
      for (let i = 0; i < total; i++) {
        const y = 1 - (i / (total - 1)) * 1.6;
        const r = Math.sqrt(1 - y * y);
        const a = i * 2.39996;
        const x = Math.cos(a) * r * 0.54, yy = y * 0.5 + 0.04, z = Math.sin(a) * r * 0.5 - 0.06;
        if (z > 0.16 && yy < 0.3) continue; // keep the face clear
        ball(0.125 + (i % 3) * 0.012, x, yy, z, i);
      }
    } else if (style === 'sweep') {
      curtain(0.115, (s, c) => [[s * 0.22, 0.43, c * 0.16], [s * 0.55, 0.12, c * 0.46], [s * 0.55, -0.3, c * 0.45], [s * 0.5, -0.62, c * 0.36]]);
      [0, 1, 2].forEach((i) => {
        strand([[-0.32, 0.45 - i * 0.02, 0.16 + i * 0.04], [0.05, 0.47 - i * 0.04, 0.34 + i * 0.02],
          [0.4 + i * 0.02, 0.28 - i * 0.04, 0.35], [0.53, -0.14, 0.25], [0.49, -0.6 - i * 0.08, 0.2]], 0.085, i);
      });
      strand([[-0.28, 0.44, 0.22], [-0.46, 0.14, 0.28], [-0.48, -0.3, 0.2]], 0.085, 2);
    } else if (style === 'wild') {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const dx = Math.cos(a), dz = Math.sin(a) * 0.7;
        strand([[dx * 0.18, 0.36, dz * 0.18], [dx * 0.58 + 0.18, 0.42 + (i % 3) * 0.12, dz * 0.4],
          [dx * 0.85 + 0.38, 0.25 + (i % 2) * 0.25, dz * 0.45]], 0.095, i);
      }
    } else {
      curtain(0.115, (s, c) => [[s * 0.22, 0.43, c * 0.16], [s * 0.54, 0.14, c * 0.46], [s * 0.56, -0.25, c * 0.45], [s * 0.44, -0.58, c * 0.36]]);
      fringe([[0.05, 0.44, 0.24], [0.36, 0.26, 0.36], [0.47, -0.14, 0.26], [0.37, -0.46, 0.22]], 0.095, 1);
    }
  }

  // ==========================================
  // CLOTHES + FACE
  // ==========================================
  const patternCache = new Map();

  function patternTexture(kind, hex) {
    const key = `${kind}:${hex}`;
    if (patternCache.has(key)) return patternCache.get(key);
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const css = `#${hex.toString(16).padStart(6, '0')}`;
    g.fillStyle = css;
    g.fillRect(0, 0, 128, 128);
    const lum = ((hex >> 16) * 0.3 + ((hex >> 8) & 255) * 0.59 + (hex & 255) * 0.11) / 255;
    const ink = lum > 0.7 ? 'rgba(190,60,90,0.85)' : 'rgba(255,255,255,0.92)';
    g.fillStyle = ink;
    g.strokeStyle = ink;
    const spots = [[32, 32], [96, 96]];
    if (kind === 'stripes') {
      for (let y = 8; y < 128; y += 32) g.fillRect(0, y, 128, 11);
    } else if (kind === 'plaid') {
      g.globalAlpha = 0.45;
      for (let p = 12; p < 128; p += 42) { g.fillRect(0, p, 128, 14); g.fillRect(p, 0, 14, 128); }
      g.globalAlpha = 0.8;
      for (let p = 33; p < 128; p += 42) { g.fillRect(0, p, 128, 3); g.fillRect(p, 0, 3, 128); }
    } else if (kind === 'dots') {
      [[32, 32], [96, 96], [96, 32], [32, 96]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); });
    } else {
      spots.forEach(([x, y]) => {
        g.save();
        g.translate(x, y);
        if (kind === 'snow') {
          g.lineWidth = 4;
          g.lineCap = 'round';
          for (let i = 0; i < 3; i++) {
            g.rotate(Math.PI / 3);
            g.beginPath(); g.moveTo(-19, 0); g.lineTo(19, 0); g.stroke();
          }
        } else if (kind === 'banana') {
          g.strokeStyle = '#ffd84a';
          g.lineWidth = 9;
          g.lineCap = 'round';
          g.beginPath(); g.arc(0, -9, 18, 0.45, 2.4); g.stroke();
        } else {
          const pts = shapePoints(kind === 'hearts' ? 'heart' : 'star');
          g.beginPath();
          pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p.x * 16, -p.y * 16));
          g.fill();
        }
        g.restore();
      });
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    patternCache.set(key, tex);
    return tex;
  }

  const pupils = [leftEye, rightEye].map((eye) => {
    const p = add(eye.openGroup, sphere(0.038, 12, 10), std(0x08080a, { roughness: 0.1 }), 0, 0, 0.072);
    p.scale.z = 0.5;
    p.visible = false;
    return p;
  });

  const stickerGroup = new THREE.Group();
  headGroup.add(stickerGroup);
  let blushStrength = 0.45;

  function applyColors() {
    const dressHex = isHex(look.dress) ? toHex(look.dress) : (DRESS[look.dress] ?? DRESS.sky);
    const map = look.pattern === 'plain' ? null : patternTexture(look.pattern, dressHex);
    if (robeMat.map !== map) { robeMat.map = map; robeMat.needsUpdate = true; }
    robeMat.color.setHex(map ? 0xffffff : dressHex);
    satinMat.color.setHex(TRIM[look.trim] ?? TRIM.cream);
    legMat.color.setHex(LEGS[look.legs] ?? LEGS.charcoal);
    shoeMat.color.setHex(BOOTS[look.boots] ?? BOOTS.cream);
    eyeIrisMat.color.setHex(EYES[look.eyes] ?? EYES.brown);
    pupils.forEach((p) => { p.visible = look.eyes !== 'brown' && look.eyes !== 'black'; });
    smileMouth.material.color.setHex(LIPS[look.lips] ?? LIPS.natural);
    const blush = BLUSH[look.blush];
    blushStrength = blush === null ? 0 : 0.45;
    if (blush) blushMat.color.setHex(blush);

    clearGroup(stickerGroup);
    if (look.sticker !== 'none') {
      const spec = { heart: ['heart', 0xe8344e], star: ['star', 0xffc83d], snow: ['star', 0xbfe8ff] }[look.sticker];
      const s = add(stickerGroup, flatShape(spec[0], 0.042), new THREE.MeshBasicMaterial({ color: spec[1] }), -0.27, -0.09, 0.505);
      s.rotation.y = -0.4;
    }
  }

  // ==========================================
  // GLASSES, HATS, EXTRAS
  // ==========================================
  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.045, 0.515);
  headGroup.add(glassesGroup);

  function rebuildGlasses() {
    clearGroup(glassesGroup);
    if (look.gShape === 'none') return;
    const frameMat = std(GCOLORS[look.gColor] ?? GCOLORS.black, { roughness: 0.24, metalness: 0.48 });
    const [lensHex, opacity] = LENSES[look.lens] || LENSES.clear;
    const lensMat = std(lensHex, { transparent: true, opacity, roughness: 0.05 });

    [-1, 1].forEach((side) => {
      const gx = side * 0.175;
      if (look.gShape === 'round') {
        add(glassesGroup, torus(0.132, 0.021, 10, 24), frameMat, gx).scale.set(1.12, 0.94, 1);
        add(glassesGroup, new THREE.CircleGeometry(0.122, 20), lensMat, gx, 0, -0.005).scale.set(1.1, 0.92, 1);
        return;
      }
      const size = look.gShape === 'heart' ? 0.145 : look.gShape === 'star' ? 0.135 : 0.14;
      const pts = shapePoints(look.gShape, side).map((p) => v3(p.x * size, p.y * size * 0.94, 0));
      const path = new THREE.CurvePath();
      pts.forEach((p, i) => path.add(new THREE.LineCurve3(p, pts[(i + 1) % pts.length])));
      add(glassesGroup, new THREE.TubeGeometry(path, 80, 0.019, 8, true), frameMat, gx);
      const lens = add(glassesGroup, flatShape(look.gShape, size, side), lensMat, gx, 0, -0.005);
      lens.scale.y = 0.94;
    });
    add(glassesGroup, box(0.1, 0.026, 0.024), frameMat, 0, 0.02);
  }

  const hatGroup = new THREE.Group();
  headGroup.add(hatGroup);

  function rebuildHat() {
    clearGroup(hatGroup);
    const hat = look.hat;
    if (hat === 'none') return;
    const color = (fallback) => (look.hatColor === 'auto' ? fallback : HATCOLORS[look.hatColor] ?? fallback);
    const white = std(0xffffff, { roughness: 0.9 });
    const g = hatGroup;

    if (hat === 'santa' || hat === 'elf') {
      const felt = std(color(hat === 'santa' ? 0xd93838 : 0x2f8f5a), { roughness: 0.62 });
      const brimMat = hat === 'santa' ? white : std(0xd93838, { roughness: 0.6 });
      add(g, torus(0.37, 0.082, 12, 28), brimMat, 0, 0.45, 0.0).rotation.x = Math.PI / 2 - 0.08;
      add(g, cone(0.34, 0.66), felt, 0.08, 0.76, -0.04).rotation.z = -0.28;
      add(g, sphere(0.1), hat === 'santa' ? white : goldMat, 0.27, 1.06, -0.04);
    } else if (hat === 'beanie') {
      const wool = std(color(0x6bb9e8), { roughness: 0.95 });
      const dome = new THREE.Group();
      dome.position.set(0, 0.24, -0.08);
      dome.rotation.x = -0.2;
      g.add(dome);
      add(dome, new THREE.SphereGeometry(0.55, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), wool).scale.set(1.02, 0.95, 1);
      add(dome, torus(0.54, 0.062, 10, 36), white, 0, 0.03).rotation.x = Math.PI / 2;
      add(dome, sphere(0.13), white, 0, 0.6, 0);
    } else if (hat === 'party') {
      const paper = std(color(0x9b6be0), { roughness: 0.4 });
      const p = new THREE.Group();
      p.position.set(-0.1, 0.5, 0.02);
      p.rotation.z = 0.2;
      g.add(p);
      add(p, cone(0.25, 0.56), paper, 0, 0.28, 0);
      [0.1, 0.25, 0.4].forEach((y) => add(p, torus(0.25 * (1 - y / 0.56), 0.018, 8, 28), goldGlowMat, 0, y, 0).rotation.x = Math.PI / 2);
      add(p, sphere(0.072), white, 0, 0.59, 0);
    } else if (hat === 'crown') {
      const gold = std(color(0xf2c14e), { metalness: 0.75, roughness: 0.22, side: THREE.DoubleSide });
      const c = new THREE.Group();
      c.position.set(0, 0.55, 0);
      c.rotation.x = -0.1;
      g.add(c);
      add(c, cyl(0.27, 0.25, 0.14, 28, true), gold);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        add(c, cone(0.055, 0.15, 8), gold, Math.sin(a) * 0.265, 0.14, Math.cos(a) * 0.265);
        add(c, sphere(0.032, 8, 8), std([0xe8344e, 0x3b82f6, 0x2fbf71][i % 3], { roughness: 0.1, metalness: 0.3 }),
          Math.sin(a) * 0.268, 0, Math.cos(a) * 0.268);
      }
    } else if (hat === 'bow') {
      const bowMat = std(color(0x6bb9e8), { roughness: 0.35 });
      const b = new THREE.Group();
      b.position.set(0.28, 0.49, 0.14);
      b.rotation.z = -0.35;
      g.add(b);
      [-0.13, 0.13].forEach((x) => add(b, sphere(0.125), bowMat, x, 0, 0).scale.set(1.2, 0.78, 0.5));
      add(b, sphere(0.06), satinMat);
    } else if (hat === 'tiara') {
      const tiara = add(g, torus(0.28, 0.028, 10, 24, Math.PI), goldGlowMat, 0, 0.5, 0.27);
      tiara.rotation.x = -0.35;
      [-0.14, 0, 0.14].forEach((x, i) => add(g, cone(0.04, i === 1 ? 0.2 : 0.13, 6), goldGlowMat, x, 0.63 + (i === 1 ? 0.05 : 0), 0.37));
      add(g, sphere(0.04, 10, 10), std(color(0x6bb9e8), { roughness: 0.05, metalness: 0.4 }), 0, 0.61, 0.41);
    } else if (hat === 'antlers') {
      const wood = std(0x9a6a3c, { roughness: 0.6 });
      [-1, 1].forEach((side) => {
        [[0.22, 0.68, -0.3, 0.46], [0.33, 0.72, -1.0, 0.22], [0.2, 0.86, 0.35, 0.2]].forEach(([x, y, tilt, len]) => {
          add(g, cyl(0.028, 0.04, len, 8), wood, side * x, y, 0.04).rotation.z = side * tilt;
        });
      });
    } else if (hat === 'flowers') {
      add(g, torus(0.42, 0.032, 8, 34), std(0x3f8458, { roughness: 0.6 }), 0, 0.43, 0).rotation.x = Math.PI / 2;
      const petals = [color(0xff85b3), 0xffffff, 0xffd166, 0xb48cff];
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * Math.PI * 2;
        const x = Math.sin(a) * 0.43, z = Math.cos(a) * 0.43;
        add(g, sphere(0.07, 10, 8), std(petals[i % 4], { roughness: 0.5 }), x, 0.45, z);
        add(g, sphere(0.03, 8, 8), std(0xffd84a), x * 1.13, 0.46, z * 1.13);
      }
    } else if (hat === 'cat') {
      const ear = std(color(0x2a2a33), { roughness: 0.6 });
      [-1, 1].forEach((side) => {
        add(g, cone(0.16, 0.3, 4), ear, side * 0.3, 0.62, 0.02).rotation.z = -side * 0.42;
        add(g, cone(0.08, 0.18, 4), std(0xff9ec4), side * 0.3, 0.6, 0.1).rotation.z = -side * 0.42;
      });
    } else if (hat === 'halo') {
      add(g, torus(0.3, 0.035, 10, 36), goldGlowMat, 0, 0.78, -0.02).rotation.x = Math.PI / 2 + 0.42;
    } else if (hat === 'music') {
      const phones = std(color(0xff7eb6), { roughness: 0.3, metalness: 0.2 });
      add(g, torus(0.61, 0.038, 10, 36, Math.PI), phones, 0, 0.04, 0);
      [-0.6, 0.6].forEach((x) => add(g, sphere(0.15), phones, x, 0.02, 0).scale.set(0.6, 1, 1));
    }
  }

  const headExtras = new THREE.Group();
  headGroup.add(headExtras);
  const bodyExtras = new THREE.Group();
  bodyGroup.add(bodyExtras);
  const rightHandGroup = new THREE.Group();
  rightHandGroup.position.set(0, -0.27, 0.07);
  rightArm.elbow.add(rightHandGroup);
  const leftHandGroup = new THREE.Group();
  leftHandGroup.position.set(0, -0.27, 0.07);
  leftArm.elbow.add(leftHandGroup);
  let wings = [];

  function rebuildExtras() {
    [headExtras, bodyExtras, rightHandGroup, leftHandGroup].forEach(clearGroup);
    wings = [];
    const has = (id) => look.extras.includes(id);

    if (has('earrings')) {
      [-1, 1].forEach((side) => {
        add(headExtras, sphere(0.028, 10, 10), goldGlowMat, side * 0.55, -0.15, 0.05);
        add(headExtras, new THREE.OctahedronGeometry(0.05), goldGlowMat, side * 0.56, -0.23, 0.05);
      });
    }
    if (has('necklace')) {
      for (let i = 0; i <= 14; i++) {
        const a = -Math.PI * 0.62 + (i / 14) * Math.PI * 1.24;
        const front = Math.cos(a);
        add(bodyExtras, sphere(0.028, 8, 8), goldGlowMat, Math.sin(a) * 0.27, 0.31 - front * front * 0.12, front * 0.29);
      }
      add(bodyExtras, flatShape('heart', 0.055), std(0xe8344e, { roughness: 0.15, metalness: 0.4, side: THREE.DoubleSide }), 0, 0.13, 0.315);
    }
    if (has('scarf')) {
      const wool = std(look.hatColor === 'auto' ? 0xd93845 : HATCOLORS[look.hatColor], { roughness: 0.95 });
      add(bodyExtras, torus(0.21, 0.085, 12, 30), wool, 0, 0.36, 0.02).rotation.x = Math.PI / 2 + 0.1;
      add(bodyExtras, box(0.15, 0.4, 0.06), wool, -0.12, 0.13, 0.31).rotation.z = 0.08;
      [0.04, -0.02].forEach((y) => add(bodyExtras, box(0.155, 0.022, 0.065), satinMat, -0.11 - y * 0.02, y, 0.312));
    }
    if (has('wings')) {
      const feather = std(0xf4f9ff, { transparent: true, opacity: 0.88, side: THREE.DoubleSide, emissive: 0x6f8fb8, emissiveIntensity: 0.35 });
      [-1, 1].forEach((side) => {
        const w = new THREE.Group();
        w.position.set(side * 0.12, 0.12, -0.36);
        bodyExtras.add(w);
        [[0.4, 0.18, 0.5, 0.2], [0.46, -0.04, 0.45, 0.16], [0.36, -0.22, 0.34, 0.12]].forEach(([x, y, len, hgt], i) => {
          const f = add(w, sphere(0.5, 16, 10), feather, side * x, y, -i * 0.01);
          f.scale.set(len * 1.5, hgt, 0.05);
          f.rotation.z = side * (0.5 - i * 0.35);
        });
        wings.push({ group: w, side });
      });
    }
    if (has('cocoa')) {
      add(rightHandGroup, cyl(0.085, 0.072, 0.15, 18), std(0xd93845, { roughness: 0.25 }));
      add(rightHandGroup, cyl(0.072, 0.072, 0.012, 18), std(0x6b3d25), 0, 0.078, 0);
      add(rightHandGroup, torus(0.045, 0.014, 8, 16), std(0xd93845), 0.095, 0, 0);
      [-0.02, 0.025].forEach((x) => add(rightHandGroup, box(0.035, 0.028, 0.035), std(0xffffff), x, 0.09, 0));
    }
    if (has('wand') && !has('cocoa')) {
      add(rightHandGroup, cyl(0.016, 0.016, 0.4, 8), std(0x8b5cf6), 0, 0.14, 0);
      add(rightHandGroup, flatShape('star', 0.09), std(0xffd84a, { emissive: 0xffb300, emissiveIntensity: 0.6, side: THREE.DoubleSide }), 0, 0.39, 0);
    } else if (has('wand')) {
      add(leftHandGroup, cyl(0.016, 0.016, 0.4, 8), std(0x8b5cf6), -0.07, 0.14, 0);
      add(leftHandGroup, flatShape('star', 0.09), std(0xffd84a, { emissive: 0xffb300, emissiveIntensity: 0.6, side: THREE.DoubleSide }), -0.07, 0.39, 0);
    }
    if (has('banana')) {
      const curve = new THREE.QuadraticBezierCurve3(v3(-0.13, 0.1, 0), v3(0, -0.09, 0.03), v3(0.14, 0.09, 0));
      add(leftHandGroup, new THREE.TubeGeometry(curve, 14, 0.042, 8, false), std(0xffd84a, { roughness: 0.5 }));
      add(leftHandGroup, sphere(0.03, 8, 8), std(0x5a4020), -0.13, 0.1, 0);
      add(leftHandGroup, sphere(0.042, 8, 8), std(0xffd84a), 0.14, 0.09, 0);
    }
    if (has('gift')) {
      const g = new THREE.Group();
      g.position.set(0, 0.04, 0.6);
      bodyExtras.add(g);
      const ribbon = std(0xffd166, { metalness: 0.5 });
      add(g, box(0.24, 0.2, 0.2), std(0xd93845, { roughness: 0.45 }), 0, -0.14, 0);
      add(g, box(0.05, 0.205, 0.205), ribbon, 0, -0.14, 0);
      [-0.05, 0.05].forEach((x) => add(g, torus(0.045, 0.016, 8, 16), ribbon, x, -0.01, 0));
    }
  }

  // ---------- Buddy beside the chair ----------
  const buddyGroup = new THREE.Group();
  buddyGroup.position.set(1.0, 0, 0.55);
  buddyGroup.rotation.y = -0.45;
  scene.add(buddyGroup);

  function rebuildBuddy() {
    clearGroup(buddyGroup);
    const b = buddyGroup;
    const white = std(0xffffff, { roughness: 0.8 });
    const black = std(0x1c1e28, { roughness: 0.5 });
    const orange = std(0xff9a2f, { roughness: 0.5 });
    const eyes = (y, z, gap) => [-gap, gap].forEach((x) => add(b, sphere(0.026, 8, 8), black, x, y, z));
    if (look.buddy === 'snowman') {
      add(b, sphere(0.25, 20, 16), white, 0, 0.24, 0);
      add(b, sphere(0.17, 20, 16), white, 0, 0.6, 0);
      add(b, torus(0.13, 0.035, 8, 20), std(0xd93845), 0, 0.47, 0).rotation.x = Math.PI / 2;
      add(b, cone(0.035, 0.16, 8), orange, 0, 0.6, 0.22).rotation.x = Math.PI / 2;
      add(b, cyl(0.1, 0.1, 0.15, 16), black, 0, 0.82, 0);
      add(b, cyl(0.16, 0.16, 0.02, 16), black, 0, 0.745, 0);
      eyes(0.66, 0.155, 0.06);
    } else if (look.buddy === 'penguin') {
      add(b, sphere(0.25, 20, 16), black, 0, 0.34, 0).scale.set(1, 1.35, 0.9);
      add(b, sphere(0.2, 20, 16), white, 0, 0.3, 0.09).scale.set(0.95, 1.25, 0.75);
      add(b, cone(0.055, 0.12, 8), orange, 0, 0.51, 0.27).rotation.x = Math.PI / 2;
      [-0.27, 0.27].forEach((x) => add(b, sphere(0.09), black, x, 0.36, 0).scale.set(0.35, 1.4, 0.7));
      [-0.1, 0.1].forEach((x) => add(b, sphere(0.08), orange, x, 0.03, 0.12).scale.set(1, 0.35, 1.3));
      eyes(0.57, 0.22, 0.075);
    } else if (look.buddy === 'duck') {
      const yellow = std(0xffd84a, { roughness: 0.45 });
      add(b, sphere(0.25, 20, 16), yellow, 0, 0.22, 0).scale.set(1, 0.85, 1.15);
      add(b, sphere(0.17, 20, 16), yellow, 0, 0.52, 0.11);
      add(b, sphere(0.08), orange, 0, 0.48, 0.28).scale.set(1.2, 0.45, 0.9);
      add(b, cone(0.09, 0.18, 10), yellow, 0, 0.3, -0.29).rotation.x = -1.0;
      eyes(0.57, 0.26, 0.07);
    }
  }

  // ==========================================
  // ROOM, AMBIENCE, BURSTS
  // ==========================================
  function applyRoom() {
    const room = ROOMS[look.room] || ROOMS.cozy;
    scene.background.setHex(room[2]);
    scene.fog.color.setHex(room[2]);
    creamWallMat.color.setHex(room[3]);
    wainscotMat.color.setHex(room[4]);
    floor.material.color.setHex(FLOORS[look.floor] ?? FLOORS.wood);
  }

  const keep = (g) => { g.userData.keep = true; return g; };
  const PARTICLE_GEO = {
    snow: keep(sphere(0.022, 6, 6)),
    hearts: keep(flatShape('heart', 0.065)),
    bubbles: keep(sphere(0.06, 12, 10)),
    confetti: keep(box(0.07, 0.04, 0.008)),
    sparkle: keep(new THREE.OctahedronGeometry(0.036)),
    wind: keep(box(0.28, 0.018, 0.018)),
    snip: keep(box(0.09, 0.028, 0.028))
  };
  const PARTICLE_COLORS = {
    snow: [0xffffff], hearts: [0xff5e86, 0xff9ec4, 0xe8344e], bubbles: [0xcfeeff, 0xffe3f3],
    confetti: [0xff5e6c, 0xffd166, 0x6bb9e8, 0x72efdd, 0xb892ff], sparkle: [0xffd94a, 0x6bb9e8, 0xff85c0, 0xffffff], wind: [0xbde3fa]
  };
  const particleMats = new Map();
  function particleMat(color, opacity) {
    const key = `${color}:${opacity}`;
    if (!particleMats.has(key)) {
      particleMats.set(key, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide }));
    }
    return particleMats.get(key);
  }

  const ambience = new THREE.Group();
  scene.add(ambience);
  let ambienceKind = 'none';

  function rebuildAmbience() {
    if (ambienceKind === look.fx) return;
    ambienceKind = look.fx;
    while (ambience.children.length) ambience.remove(ambience.children[0]);
    if (look.fx === 'none') return;
    const cols = PARTICLE_COLORS[look.fx];
    const count = look.fx === 'snow' ? 70 : look.fx === 'confetti' ? 45 : 26;
    for (let i = 0; i < count; i++) {
      const m = add(ambience, PARTICLE_GEO[look.fx], particleMat(cols[i % cols.length], look.fx === 'bubbles' ? 0.42 : 0.85),
        (Math.random() - 0.5) * 4, Math.random() * 3.4, -1.8 + Math.random() * 3);
      m.userData = { phase: Math.random() * 7, speed: 0.22 + Math.random() * 0.35 };
    }
  }

  function moveAmbience(dt) {
    const rising = ambienceKind === 'hearts' || ambienceKind === 'bubbles';
    ambience.children.forEach((m) => {
      const d = m.userData;
      if (ambienceKind === 'sparkle') {
        m.scale.setScalar(0.3 + Math.abs(Math.sin(time * 2.4 + d.phase)) * 1.1);
        m.rotation.y += dt * 2;
        return;
      }
      m.position.y += (rising ? 1 : -1) * d.speed * dt;
      m.position.x += Math.sin(time * 1.3 + d.phase) * dt * 0.12;
      if (ambienceKind === 'confetti') { m.rotation.x += dt * 3; m.rotation.z += dt * 2; }
      if (m.position.y < 0.05) m.position.y = 3.4;
      if (m.position.y > 3.4) m.position.y = 0.1;
    });
  }

  const fxList = [];

  function spawn3DFx(kind, count = 16) {
    const type = kind === 'wind' || kind === 'snip' ? kind : kind === 'hearts' || kind === 'bubbles' || kind === 'confetti' ? kind : 'sparkle';
    const hair = isHex(look.color) ? [toHex(look.color)] : (HAIR[look.color] || HAIR.black)[1];
    for (let i = 0; i < count && fxList.length < 120; i++) {
      const cols = type === 'snip' ? hair : PARTICLE_COLORS[type];
      const m = add(scene, PARTICLE_GEO[type], particleMat(cols[i % cols.length], type === 'bubbles' ? 0.5 : 0.9));
      if (type === 'wind') m.position.set(-1.6 + Math.random() * 0.5, 1.1 + Math.random() * 1.1, (Math.random() - 0.5) * 0.8);
      else m.position.set((Math.random() - 0.5) * 1.3, 1.2 + Math.random(), 0.2 + (Math.random() - 0.5) * 0.9);
      fxList.push({
        mesh: m,
        type,
        vx: type === 'wind' ? 3.8 + Math.random() * 1.5 : (Math.random() - 0.5) * 1.4,
        vy: type === 'snip' ? 0.5 + Math.random() * 0.5 : type === 'wind' ? (Math.random() - 0.5) * 0.3 : 0.7 + Math.random() * 1.1,
        vz: (Math.random() - 0.5) * 0.9,
        life: 0.9 + Math.random() * 0.45
      });
    }
  }

  // Apply only the parts of the look that changed
  let drawn = {};
  function render3DLook() {
    const changed = (...keys) => keys.some((k) => String(drawn[k]) !== String(look[k]));
    if (changed('style', 'color', 'hi', 'finish', 'hat')) rebuildHair();
    if (changed('gShape', 'gColor', 'lens')) rebuildGlasses();
    if (changed('hat', 'hatColor')) rebuildHat();
    if (changed('extras', 'hatColor')) rebuildExtras();
    if (changed('buddy')) rebuildBuddy();
    if (changed('dress', 'pattern', 'trim', 'legs', 'boots', 'eyes', 'lips', 'blush', 'sticker')) applyColors();
    if (changed('room', 'floor')) applyRoom();
    rebuildAmbience();
    drawn = cloneLook(look);
  }

  // ==========================================
  // MENU
  // ==========================================
  let currentTab = 'hair';

  const dot = (hex) => {
    const css = (h) => `#${h.toString(16).padStart(6, '0')}`;
    if (Array.isArray(hex)) return `linear-gradient(135deg,${hex.map(css).join(',')})`;
    return css(hex);
  };

  const getSalonIcon = (name, fallback = '') =>
    (window.STH && typeof window.STH.salonIcon === 'function' ? window.STH.salonIcon(name, fallback) : fallback);

  function tiles(key, list) {
    return `<div class="sl-strip">${list.map((o) => {
      const on = key === 'extras' ? look.extras.includes(o.id) : look[key] === o.id;
      return `<button class="sl-tile${on ? ' active' : ''}" data-k="${key}" data-v="${o.id}" aria-pressed="${on}"><em>${getSalonIcon(`${key}:${o.id}`, o.icon)}</em><span>${o.label}</span></button>`;
    }).join('')}</div>`;
  }

  function swatches(key, table, opts = {}) {
    const items = Object.entries(table).map(([id, val]) => {
      const label = opts.labels ? val[0] : id[0].toUpperCase() + id.slice(1);
      const hex = opts.labels ? val[1] : val;
      const on = look[key] === id;
      const face = hex === null ? '<i class="sl-dot sl-off">✕</i>' : `<i class="sl-dot" style="background:${dot(hex)}"></i>`;
      return `<button class="sl-swatch${on ? ' active' : ''}" data-k="${key}" data-v="${id}" aria-label="${label}" aria-pressed="${on}">${face}<span>${label}</span></button>`;
    });
    if (opts.custom) {
      const val = isHex(look[key]) ? look[key] : '#ff66cc';
      items.unshift(`<label class="sl-swatch sl-custom${isHex(look[key]) ? ' active' : ''}"><i class="sl-dot" style="background:${isHex(look[key]) ? val : 'conic-gradient(#f55,#fd5,#5d8,#5bf,#b7f,#f55)'}"></i><span>Any</span><input type="color" data-custom="${key}" value="${val}" aria-label="Pick any color" /></label>`);
    }
    if (opts.auto) {
      items.unshift(`<button class="sl-swatch${look[key] === 'auto' ? ' active' : ''}" data-k="${key}" data-v="auto"><i class="sl-dot sl-off">A</i><span>Auto</span></button>`);
    }
    return `<div class="sl-strip">${items.join('')}</div>`;
  }

  const lookCards = () => `<div class="sl-strip sl-looks">${[0, 1, 2].map((i) => {
    const s = slots[i];
    return `<div class="sl-look">${s && s.img ? `<img src="${s.img}" alt="Saved look ${i + 1}" />` : `<span class="sl-empty">${s ? 'Old look' : 'Empty'}</span>`}
      <div><button data-save="${i}">Save</button><button data-wear="${i}"${s ? '' : ' disabled'}>Wear</button></div></div>`;
  }).join('')}</div>`;

  const toolTiles = () => `<div class="sl-strip">${[
    ['random', '🎲', 'Surprise'], ['blow', '💨', 'Dryer'], ['cut', '✂️', 'Trim'], ['wash', '🫧', 'Wash'],
    ['shine', '✨', 'Shine'], ['undo', '↩️', 'Undo'], ['reset', '🔄', 'Start Over'], ['rate', '💯', 'Rate Me']
  ].map(([id, icon, label]) => `<button class="sl-tile" data-tool="${id}"><em>${getSalonIcon(`tool:${id}`, icon)}</em><span>${label}</span></button>`).join('')}</div>`;

  // every tab is a few groups; each group is one row you swipe sideways
  const TABS = {
    hair: [['Hairstyle', () => tiles('style', STYLES)]],
    color: [['Color', () => swatches('color', HAIR, { labels: true, custom: true })], ['Highlights', () => swatches('hi', HIGHLIGHTS)],
      ['Finish', () => tiles('finish', [O('soft', 'Soft', { icon: '☁️' }), O('glossy', 'Glossy', { icon: '💧' }), O('glow', 'Glow', { icon: '🌟' })])]],
    dress: [['Color', () => swatches('dress', DRESS, { custom: true })], ['Pattern', () => tiles('pattern', PATTERNS)],
      ['Trim', () => swatches('trim', TRIM)], ['Leggings', () => swatches('legs', LEGS)], ['Boots', () => swatches('boots', BOOTS)]],
    face: [['Eyes', () => swatches('eyes', EYES)], ['Lips', () => swatches('lips', LIPS)], ['Blush', () => swatches('blush', BLUSH)],
      ['Sticker', () => tiles('sticker', STICKERS)]],
    specs: [['Shape', () => tiles('gShape', GSHAPES)], ['Frame color', () => swatches('gColor', GCOLORS)],
      ['Lenses', () => swatches('lens', Object.fromEntries(Object.entries(LENSES).map(([k, v]) => [k, v[0]])))]],
    hats: [['Hat', () => tiles('hat', HATS)], ['Hat & scarf color', () => swatches('hatColor', HATCOLORS, { auto: true })]],
    extras: [['Pick as many as you like', () => tiles('extras', EXTRAS)]],
    room: [['Room', () => tiles('room', Object.entries(ROOMS).map(([id, r]) => O(id, r[0], { icon: r[1] })))],
      ['Floor', () => swatches('floor', FLOORS)], ['Falling', () => tiles('fx', AMBIENCE)], ['Buddy', () => tiles('buddy', BUDDIES)]],
    play: [['Stylist tools', toolTiles]],
    looks: [['Your saved designs', lookCards]]
  };
  const groupOf = {};
  const scrollOf = {};

  function renderPanel(keepScroll) {
    const groups = TABS[currentTab];
    const g = groupOf[currentTab] || 0;
    const chips = groups.map(([name], i) => `<button class="sl-sub${i === g ? ' active' : ''}" data-group="${i}">${name}</button>`).join('');
    panel.innerHTML = `<div class="sl-subs">${chips}<span class="sl-swipe">swipe ›</span></div>${groups[g][1]()}`;
    const strip = panel.querySelector('.sl-strip');
    const key = `${currentTab}:${g}`;
    const chosen = strip.querySelector('.active');
    if (keepScroll && scrollOf[key] !== undefined) strip.scrollLeft = scrollOf[key];
    else if (chosen) strip.scrollLeft = chosen.offsetLeft - (strip.clientWidth - chosen.offsetWidth) / 2;
    strip.addEventListener('scroll', () => { scrollOf[key] = strip.scrollLeft; markScroll(); }, { passive: true });
    scrollOf[key] = strip.scrollLeft;
    markScroll();
  }

  // fades the edge of a row when there is more to swipe to
  function markScroll() {
    const strip = panel.querySelector('.sl-strip');
    if (!strip) return;
    const rest = strip.scrollWidth - strip.clientWidth - strip.scrollLeft;
    strip.classList.toggle('more-left', strip.scrollLeft > 4);
    strip.classList.toggle('more-right', rest > 4);
    panel.querySelector('.sl-swipe').hidden = strip.scrollWidth - strip.clientWidth <= 4;
  }
  // mouse wheel moves the row sideways on a computer
  panel.addEventListener('wheel', (e) => {
    const strip = panel.querySelector('.sl-strip');
    if (!strip || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    strip.scrollLeft += e.deltaY;
  }, { passive: false });

  const tabs = document.querySelectorAll('.salon-tab');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      currentTab = tab.getAttribute('data-tab');
      tabs.forEach((b) => b.classList.toggle('active', b === tab));
      tab.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      renderPanel(false);
      if (currentTab === 'face' || currentTab === 'specs') setCamera('face');
      else if (camMode === 'face') setCamera('front');
      sound('chime');
    });
  });

  // ---------- Changing the look ----------
  function remember() {
    history.push(cloneLook(look));
    if (history.length > 40) history.shift();
  }

  function refresh() {
    render3DLook();
    renderPanel(true);
    checkWish();
  }

  let popT = 1;
  const pop = () => { popT = 0; };

  const PRICE = { style: 85, color: 120, hi: 60, finish: 30, dress: 95, pattern: 70, trim: 20, legs: 25, boots: 55, eyes: 40, lips: 18, blush: 15, sticker: 5, gShape: 90, gColor: 25, lens: 35, hat: 45, hatColor: 10, extras: 30, room: 60, floor: 80, fx: 25, buddy: 50 };
  const LINES = {
    style: { signature: 'Classic STH perfection.', bob: 'Wait... this fluffy bob is actually cute.', buns: 'Double monkey buns unlocked.', wavy: 'Main character energy activated.', long: 'Princess hair. No shower time added, promise.', pony: 'Ponytail on. Ready to run late.', twin: 'Twice the tails, twice the drama.', braids: 'Braids! Very organised. Suspicious.', topknot: 'Busy boss monkey bun.', curly: 'She is now 60% curls.', sweep: 'One eyebrow of mystery.', wild: 'WHO TURNED ON THE TORNADO?!' },
    hat: { none: 'Hat off. Hair free!', santa: 'Christmas Queen mode.', elf: 'Santa has hired you.', beanie: 'Cozy head, happy monkey.', party: 'Is it your birthday again?', crown: 'All hail Queen Monkey.', tiara: 'Bow down to Princess STH.', bow: 'Cute. Too cute.', flowers: 'Garden monkey has bloomed.', antlers: 'Rudolph would be jealous.', cat: 'A monkey-cat. Science is worried.', halo: 'Angel? We have questions.', music: 'Cannot hear you. Do not care.' },
    buddy: { none: 'Your buddy went home.', snowman: 'A snowman! Do not bonk into him.', penguin: 'Penguin approves this look.', duck: 'The emotional support ducky is back.' },
    hi: 'Highlights! Very fancy.', finish: 'So shiny. So expensive.', color: 'Love this new color.', dress: 'New dress, who is this?', pattern: 'Fashion week is calling.', trim: 'Small detail, big difference.', legs: 'Matching game: strong.', boots: 'New boots, same clumsy feet.', eyes: 'Those eyes could get free snacks.', lips: 'Lip check: passed.', blush: 'Rosy and ready.', sticker: 'Cheek sticker applied.', gShape: 'Stylish frames secured.', gColor: 'Stylish frames secured.', lens: 'The future is bright.', hatColor: 'Colour coordinated.', extras: 'Accessorised!', room: 'The whole salon got a makeover.', floor: 'Fresh floor. Please do not slip.', fx: 'Setting the mood.'
  };

  function choose(key, value, { record = true } = {}) {
    if (key === 'extras') {
      if (record) remember();
      const has = look.extras.includes(value);
      look.extras = has ? look.extras.filter((x) => x !== value) : [...look.extras, value];
    } else {
      if (look[key] === value) return;
      if (record) remember();
      look[key] = value;
      if (key === 'gShape' && value === 'none') showSpeech('Wait... I cannot see anything now.');
    }
    refresh();
    if (key !== 'room' && key !== 'floor' && key !== 'fx') { spawn3DFx(key === 'sticker' ? 'hearts' : 'sparkle', 10); pop(); }
    addBill(value === 'none' ? 0 : PRICE[key]);
    sound(key === 'color' || key === 'style' || key === 'hi' ? 'dye' : key === 'dress' || key === 'pattern' ? 'bagRustle' : 'chime');
    if (!(key === 'gShape' && value === 'none')) {
      const line = typeof LINES[key] === 'string' ? LINES[key] : LINES[key] && LINES[key][value];
      if (line) showSpeech(line);
    }
  }

  let customStart = null;
  panel.addEventListener('input', (e) => {
    const key = e.target.getAttribute('data-custom');
    if (!key) return;
    if (!customStart) customStart = cloneLook(look);
    look[key] = e.target.value;
    render3DLook();
    e.target.parentNode.querySelector('.sl-dot').style.background = e.target.value;
  });
  panel.addEventListener('change', (e) => {
    if (!e.target.getAttribute('data-custom')) return;
    const key = e.target.getAttribute('data-custom');
    look[key] = e.target.value;
    if (customStart) { history.push(customStart); customStart = null; }
    render3DLook();
    checkWish();
    // keep the picker itself on screen: only move the highlight
    const chosen = e.target.parentNode;
    [...chosen.parentNode.children].forEach((el) => el.classList.toggle('active', el === chosen));
    addBill(PRICE[key]);
    spawn3DFx('sparkle'); sound('dye');
    showSpeech('A colour nobody else has. Exclusive!');
  });

  panel.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !panel.contains(b)) return;
    if (b.dataset.group) { groupOf[currentTab] = Number(b.dataset.group); renderPanel(false); sound('chime'); }
    else if (b.dataset.k) choose(b.dataset.k, b.dataset.v);
    else if (b.dataset.tool) useTool(b.dataset.tool);
    else if (b.dataset.save) saveSlot(Number(b.dataset.save));
    else if (b.dataset.wear) wearSlot(Number(b.dataset.wear));
  });

  // ---------- Saved looks ----------
  const SLOTS_KEY = 'sth_salon_slots_v2';
  let slots = [null, null, null];

  function cleanLook(raw) {
    const l = cloneLook(DEFAULT_LOOK);
    Object.keys(l).forEach((k) => {
      if (k === 'extras') { if (Array.isArray(raw.extras)) l.extras = raw.extras.filter((x) => EXTRAS.some((o) => o.id === x)); }
      else if (typeof raw[k] === 'string' && /^#?[a-z0-9]+$/i.test(raw[k])) l[k] = raw[k];
    });
    return l;
  }

  try {
    const saved = JSON.parse(localStorage.getItem(SLOTS_KEY) || 'null');
    if (Array.isArray(saved)) {
      slots = [0, 1, 2].map((i) => (saved[i] && saved[i].look ? { look: cleanLook(saved[i].look), img: String(saved[i].img || '').startsWith('data:image/') ? saved[i].img : '' } : null));
    } else {
      // keep a design saved in the previous salon
      const old = JSON.parse(localStorage.getItem('sth_salon_look_v1') || 'null');
      if (old) {
        slots[0] = {
          img: '',
          look: cleanLook({
            style: old.style, color: old.color, dress: old.outfit, room: old.room,
            gShape: old.glasses === 'none' ? 'none' : 'round', gColor: old.glasses === 'none' ? 'black' : old.glasses, hat: old.extra
          })
        };
      }
    }
  } catch (e) { /* private browsing */ }

  function thumbnail() {
    renderer.render(scene, camera);
    const src = renderer.domElement;
    const c = document.createElement('canvas');
    c.width = c.height = 150;
    const side = Math.min(src.width, src.height);
    c.getContext('2d').drawImage(src, (src.width - side) / 2, (src.height - side) * 0.3, side, side, 0, 0, 150, 150);
    return c.toDataURL('image/jpeg', 0.8);
  }

  function saveSlot(i) {
    slots[i] = { look: cloneLook(look), img: thumbnail() };
    let stored = true;
    try { localStorage.setItem(SLOTS_KEY, JSON.stringify(slots)); } catch (e) { stored = false; }
    renderPanel(true);
    sound('waxSeal');
    showSpeech(stored ? `Saved to slot ${i + 1}. Your design is safe.` : 'Saved until you close this page.');
  }

  function wearSlot(i) {
    if (!slots[i]) return;
    remember();
    look = cloneLook(slots[i].look);
    refresh(); pop(); spawn3DFx('sparkle'); sound('dye');
    showSpeech('Your saved design is back.');
  }

  // ---------- Tools ----------
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  function useTool(tool) {
    window.STH.audio.unlock();
    window.STH.app.updateAudioIcon();
    if (tool === 'blow') {
      startAction('blow', 1.8); spawn3DFx('wind'); addBill(65); sound('dryer');
      window.STH.app.shakeScreen(wrap3d);
      showSpeech('MY GLASSES! TURN IT DOWN!');
    } else if (tool === 'cut') {
      remember();
      const order = ['long', 'wavy', 'signature', 'sweep', 'bob', 'curly', 'wild'];
      look.style = order[(order.indexOf(look.style) + 1) % order.length];
      refresh(); startAction('shock', 1.6); spawn3DFx('snip', 30); addBill(145); sound('snip');
      window.STH.app.shakeScreen(wrap3d);
      showSpeech('I SAID JUST A TINY TRIM!');
    } else if (tool === 'wash') {
      startAction('shy', 2.0); spawn3DFx('bubbles', 45); addBill(55); sound('shower');
      showSpeech('Only 3 minutes? A new record.');
    } else if (tool === 'shine') {
      if (look.finish === 'soft') { remember(); look.finish = 'glossy'; refresh(); }
      spawn3DFx('sparkle', 30); addBill(40); sound('brush');
      showSpeech('Silky luxury shine restored.');
    } else if (tool === 'random') {
      remember();
      const keys = (t) => Object.keys(t);
      look = {
        ...look,
        style: pick(STYLES).id, color: pick(keys(HAIR)), hi: pick([...keys(HIGHLIGHTS), 'none', 'none']),
        dress: pick(keys(DRESS)), pattern: pick(PATTERNS).id, trim: pick(keys(TRIM)), legs: pick(keys(LEGS)), boots: pick(keys(BOOTS)),
        eyes: pick(keys(EYES)), lips: pick(keys(LIPS)), blush: pick(['pink', 'peach', 'rose']), sticker: pick(STICKERS).id,
        gShape: pick(GSHAPES).id, gColor: pick(keys(GCOLORS)), lens: pick(keys(LENSES)),
        hat: pick(HATS).id, hatColor: 'auto', extras: EXTRAS.filter(() => Math.random() < 0.18).map((o) => o.id),
        room: pick(keys(ROOMS)), floor: pick(keys(FLOORS)), fx: pick(AMBIENCE).id, buddy: pick(BUDDIES).id
      };
      refresh(); pop(); spawn3DFx('confetti', 40); addBill(150); sound('confettiPop');
      showSpeech("Today's appointment: Total chaos.");
    } else if (tool === 'undo') {
      if (!history.length) { showSpeech('Nothing to undo yet.'); return; }
      look = history.pop();
      refresh(); sound('pageFlip');
      showSpeech('Undone. We never saw that.');
    } else if (tool === 'reset') {
      remember();
      look = cloneLook(DEFAULT_LOOK);
      billTotal = 0; billEl.textContent = '$0';
      refresh(); pop(); sound('windChime');
      showSpeech('Back to the original monkey.');
    } else if (tool === 'rate') {
      rateLook();
    }
  }

  function rateLook() {
    const changes = Object.keys(DEFAULT_LOOK).filter((k) => String(look[k]) !== String(DEFAULT_LOOK[k])).length;
    const score = changes === 0 ? 100 : 82 + ((changes * 7 + JSON.stringify(look).length) % 19);
    const stars = '★'.repeat(score >= 95 ? 5 : score >= 88 ? 4 : 3);
    const line = changes === 0 ? 'The original is unbeatable.' : score >= 97 ? 'Vogue is on the phone!' : score >= 90 ? 'Gorgeous. Jungle CEO approves.' : 'Bold choice. Still cute.';
    spawn3DFx(score >= 95 ? 'confetti' : 'hearts', 35);
    startAction('wink', 1.6);
    sound('wishChime');
    showSpeech(`${stars} ${score}/100 · ${line}`);
  }

  // ==========================================
  // DESIGN CHALLENGE
  // ==========================================
  const W = (title, need) => ({ title, need });
  const WISHES = [
    W('Christmas Eve party', [['dress', 'red'], ['hat', 'santa'], ['room', 'xmas']]),
    W('Snowy night walk', [['style', 'wavy'], ['color', 'silver'], ['room', 'night']]),
    W('Birthday princess', [['dress', 'pink'], ['hat', 'tiara'], ['color', 'pink']]),
    W('Busy work day', [['style', 'topknot'], ['hat', 'music'], ['gShape', 'square']]),
    W('Garden picnic', [['style', 'braids'], ['hat', 'flowers'], ['dress', 'mint']]),
    W('Movie star', [['gShape', 'cat'], ['lens', 'sun'], ['lips', 'red']]),
    W('Santa’s helper', [['hat', 'elf'], ['dress', 'emerald'], ['extras', 'gift']]),
    W('Cozy cocoa morning', [['pattern', 'snow'], ['extras', 'cocoa'], ['fx', 'snow']]),
    W('Banana festival', [['pattern', 'banana'], ['extras', 'banana'], ['dress', 'lemon']]),
    W('Ice queen', [['color', 'white'], ['hat', 'crown'], ['room', 'ice']]),
    W('Love letter day', [['sticker', 'heart'], ['gShape', 'heart'], ['fx', 'hearts']]),
    W('Ocean dream', [['style', 'long'], ['color', 'teal'], ['room', 'ocean']]),
    W('Little angel', [['hat', 'halo'], ['extras', 'wings'], ['dress', 'white']])
  ];
  const NEED_LABEL = { dress: 'dress', hat: '', room: 'room', style: 'hair', color: 'hair color', gShape: 'glasses', lens: 'lenses', lips: 'lips', extras: '', pattern: 'pattern', fx: '', sticker: 'sticker' };

  function needText([key, value]) {
    const list = { style: STYLES, hat: HATS, gShape: GSHAPES, extras: EXTRAS, pattern: PATTERNS }[key];
    let name = list ? list.find((o) => o.id === value).label : key === 'color' ? HAIR[value][0] : value[0].toUpperCase() + value.slice(1);
    if (key === 'fx') name = `${name} falling`;
    if (key === 'fx' && value === 'hearts') name = 'Floating hearts';
    if (key === 'lens' && value === 'sun') name = 'Sunny';
    return `${name} ${NEED_LABEL[key] || ''}`.trim();
  }
  const meets = ([key, value]) => (key === 'extras' ? look.extras.includes(value) : look[key] === value);

  const challengeBtn = $('salon-challenge-btn');
  const card = $('salon-challenge');
  const wishTitle = $('salon-wish-title');
  const wishList = $('salon-wish-text');
  const wishNext = $('salon-wish-check');
  let wishIndex = 0;
  let wishDone = false;
  let wishStars = 0;

  function drawWish() {
    const wish = WISHES[wishIndex];
    wishTitle.textContent = `${wish.title} · ★ ${wishStars}`;
    wishList.innerHTML = wish.need.map((n) => `<span class="${meets(n) ? 'ok' : ''}">${meets(n) ? '✓' : '○'} ${needText(n)}</span>`).join('');
    wishNext.textContent = wishDone ? 'NEXT ▶' : 'SKIP';
  }

  function checkWish() {
    if (!card.classList.contains('open')) return;
    if (!wishDone && WISHES[wishIndex].need.every(meets)) {
      wishDone = true;
      wishStars += 1;
      setTimeout(() => {
        spawn3DFx('confetti', 45); triggerFlash(); sound('chaChing'); startAction('wink', 1.8);
        showSpeech(wishStars % 5 === 0 ? `${wishStars} wishes done. Monkey, Master Designer!` : 'Perfect design! Tap NEXT for another wish.');
      }, 60);
    }
    drawWish();
  }

  function setChallenge(open) {
    card.classList.toggle('open', open);
    wrap3d.classList.toggle('challenging', open);
    challengeBtn.classList.toggle('active', open);
  }

  challengeBtn.addEventListener('click', () => {
    const open = !card.classList.contains('open');
    setChallenge(open);
    sound('peek');
    if (open) checkWish();
  });

  wishNext.addEventListener('click', () => {
    wishIndex = (wishIndex + 1) % WISHES.length;
    wishDone = WISHES[wishIndex].need.every(meets); // already wearing it: no free star
    sound('pageFlip');
    drawWish();
  });

  // ==========================================
  // FULL SCREEN
  // ==========================================
  const scene2 = $('ch-2');
  const fullBtn = $('salon-full-btn');
  const menuBtn = $('salon-menu-btn');

  function setFull(on) {
    scene2.classList.toggle('full', on);
    document.body.classList.toggle('salon-full', on);
    if (!on) setMenu(true);
    fullBtn.querySelector('span').textContent = on ? 'Exit' : 'Full';
    fullBtn.querySelector('em').textContent = on ? '✕' : '⛶';
  }

  function setMenu(show) {
    scene2.classList.toggle('nomenu', !show);
    menuBtn.querySelector('span').textContent = show ? 'Hide menu' : 'Menu';
    menuBtn.querySelector('em').textContent = show ? '▾' : '▴';
  }

  fullBtn.addEventListener('click', () => { setFull(!scene2.classList.contains('full')); sound('peek'); });
  menuBtn.addEventListener('click', () => { setMenu(scene2.classList.contains('nomenu')); sound('chime'); });

  // ==========================================
  // CAMERA + TOUCH
  // ==========================================
  let targetSwivel = 0;
  let currentSwivel = 0;
  let targetPitch = 0.1;
  let currentPitch = 0.1;
  const FULL = { dist: 5.35, y: 1.61 };
  const CLOSE = { dist: 2.95, y: 2.04 };
  let targetDist = FULL.dist, currentDist = FULL.dist;
  let targetLookY = FULL.y, currentLookY = FULL.y;
  let zoom = 1;
  let spinSpeed = 0;
  let autoSpin = false;
  let camMode = 'front';
  const camBtns = document.querySelectorAll('.cam-btn');

  function setSwivelTarget(angle) {
    const twoPi = Math.PI * 2;
    const diff = (((angle - currentSwivel) + Math.PI) % twoPi + twoPi) % twoPi - Math.PI;
    targetSwivel = currentSwivel + diff;
    spinSpeed = 0;
  }

  function setCamera(mode) {
    camMode = mode;
    camBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-cam') === mode));
    autoSpin = mode === 'spin';
    zoom = 1;
    const view = mode === 'face' ? CLOSE : FULL;
    targetDist = view.dist;
    targetLookY = view.y;
    if (mode === 'front' || mode === 'face') { setSwivelTarget(0); targetPitch = 0.08; }
    else if (mode === 'side') { setSwivelTarget(-1.25); targetPitch = 0.1; }
    else if (mode === 'back') { setSwivelTarget(Math.PI); targetPitch = 0.14; }
  }
  camBtns.forEach((btn) => btn.addEventListener('click', () => { setCamera(btn.getAttribute('data-cam')); sound('peek'); }));

  const pointers = new Map();
  let tapStart = null;
  let pinchStart = 0;
  let lastMove = 0;
  const hint = wrap3d.querySelector('.orbit-hint');
  const pinchSize = () => {
    const [a, b] = [...pointers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };

  mount.addEventListener('pointerdown', (e) => {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    mount.setPointerCapture(e.pointerId);
    autoSpin = false;
    spinSpeed = 0;
    if (pointers.size === 1) tapStart = { x: e.clientX, y: e.clientY };
    else { tapStart = null; pinchStart = pinchSize() / zoom; }
  });

  mount.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    if (pointers.size > 1) {
      zoom = Math.max(0.75, Math.min(1.8, pinchSize() / (pinchStart || 1)));
      return;
    }
    targetSwivel += dx * 0.012;
    spinSpeed = dx * 0.012 * 40;
    lastMove = e.timeStamp;
    targetPitch = Math.max(-0.08, Math.min(0.45, targetPitch + dy * 0.004));
    if (Math.abs(dx) > 3) hint.classList.add('gone');
  });

  function release(e) {
    pointers.delete(e.pointerId);
    if (e.timeStamp - lastMove > 90) spinSpeed = 0; // finger rested before lifting
    if (tapStart && e.type === 'pointerup' && Math.hypot(e.clientX - tapStart.x, e.clientY - tapStart.y) <= 6) poke();
    if (!pointers.size) tapStart = null;
  }
  mount.addEventListener('pointerup', release);
  mount.addEventListener('pointercancel', release);
  mount.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoom = Math.max(0.75, Math.min(1.8, zoom - e.deltaY * 0.001));
  }, { passive: false });

  let pokes = 0;
  function poke() {
    if (isPoseMode) return;
    const reactions = [
      ['shy', 'Stop poking me, I am being styled.'],
      ['wink', 'Yes, I know. I look amazing.'],
      ['shock', 'Hey! That tickles!'],
      ['dance', 'Fine. One little dance.'],
      ['heart', 'Aww. Okay, you get a heart.']
    ];
    const [pose, line] = reactions[pokes++ % reactions.length];
    startAction(pose, 1.6);
    spawn3DFx(pose === 'heart' ? 'hearts' : 'sparkle');
    sound('peek');
    showSpeech(line);
  }

  // ==========================================
  // POSES + PHOTOS
  // ==========================================
  let isPoseMode = false;
  let activePose = 'idle';
  let actionTimer = 0;
  let time = 0;
  let nextBlink = 2.4;
  let blinkTime = 0;
  let frame = 'xmas';

  function startAction(pose, seconds) {
    activePose = pose;
    actionTimer = seconds;
  }

  const poseBtns = document.querySelectorAll('.pose-btn');
  const POSES = {
    wink: [-0.1, 0.08, 'camera', 'Bad hair day? Not my problem.'],
    flip: [0.24, 0.09, 'brush', 'Slow-mo shampoo commercial moment.'],
    spin: [null, 0.1, 'chime', 'Look at it from every angle.'],
    shy: [0, 0.1, 'peek', 'Okay stop staring... I know I look good.'],
    dance: [0, 0.1, 'wishChime', 'Dance like the shower can wait.'],
    jump: [0, 0.06, 'yeet', 'Do not slip. Do not slip. Do not slip.'],
    wave: [-0.18, 0.08, 'chime', 'Hi! Yes, you. Merry Christmas!'],
    heart: [0, 0.08, 'windChime', 'This one is for you.']
  };

  function setCelebrityPose(name) {
    const [angle, pitch, snd, line] = POSES[name];
    startAction(name, 9999);
    poseBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-pose') === name));
    autoSpin = angle === null;
    if (angle !== null) setSwivelTarget(angle);
    targetPitch = pitch;
    if (name === 'wink') triggerFlash();
    spawn3DFx(name === 'heart' ? 'hearts' : name === 'jump' || name === 'dance' ? 'confetti' : 'sparkle', 18);
    sound(snd);
    showSpeech(line);
  }

  $('salon-done-btn').addEventListener('click', () => {
    isPoseMode = true;
    dock.classList.add('pose-mode');
    setChallenge(false);
    setCamera('front');
    divaSpot.intensity = 1.4;
    setCelebrityPose('wink');
  });

  $('salon-edit-btn').addEventListener('click', () => {
    isPoseMode = false;
    dock.classList.remove('pose-mode');
    divaSpot.intensity = 0;
    startAction('idle', 0);
    setCamera('front');
    showSpeech('Back to the chair — change anything you want.');
  });

  poseBtns.forEach((btn) => btn.addEventListener('click', () => setCelebrityPose(btn.getAttribute('data-pose'))));

  const frameBtns = document.querySelectorAll('[data-frame-pick]');
  frameBtns.forEach((btn) => btn.addEventListener('click', () => {
    frame = btn.getAttribute('data-frame-pick');
    frameBtns.forEach((b) => {
      b.classList.toggle('active', b === btn);
      b.setAttribute('aria-pressed', String(b === btn));
    });
    previewFrame();
    sound('chime');
  }));

  // show the chosen border over the salon for a moment, so it's clear what it changes
  let previewTimer = null;
  function previewFrame() {
    const el = $('salon-frame-preview');
    const [color, , title] = FRAMES[frame];
    el.style.setProperty('--frame', color);
    el.firstElementChild.textContent = title;
    el.classList.add('show');
    clearTimeout(previewTimer);
    previewTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }
  $('salon-rate-btn').addEventListener('click', rateLook);

  const FRAMES = {
    xmas: ['#8f1f2d', ['🎄', '❄️', '🎁', '⭐'], 'Merry Christmas'],
    hearts: ['#e8688f', ['💗', '💕', '💖', '🎀'], 'So much love'],
    gold: ['#b8892f', ['✨', '👑', '✨', '💎'], 'Superstar'],
    jungle: ['#2f7a4d', ['🍌', '🌿', '🐒', '🌺'], 'Jungle Queen']
  };

  function composePhoto() {
    renderer.render(scene, camera);
    const src = renderer.domElement;
    const w = 720;
    const h = Math.round(Math.min(900, Math.max(600, (w * src.height) / src.width)));
    const c = document.createElement('canvas');
    c.width = w + 56;
    c.height = h + 150;
    const g = c.getContext('2d');
    const [color, stamps, title] = FRAMES[frame];
    g.fillStyle = color;
    g.fillRect(0, 0, c.width, c.height);
    // crop the scene to fill the photo window
    const scale = Math.max(w / src.width, h / src.height);
    const sw = w / scale, sh = h / scale;
    g.drawImage(src, (src.width - sw) / 2, (src.height - sh) / 2, sw, sh, 28, 28, w, h);
    g.strokeStyle = '#fff8eb';
    g.lineWidth = 6;
    g.strokeRect(28, 28, w, h);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '50px sans-serif';
    [[50, 50], [c.width - 50, 50], [50, h + 6], [c.width - 50, h + 6]].forEach(([x, y], i) => g.fillText(stamps[i], x, y));
    g.fillStyle = '#fff8eb';
    g.font = 'bold 46px Georgia, serif';
    g.fillText(title, c.width / 2, h + 74);
    g.font = '26px Georgia, serif';
    g.fillText(`Designed by Monkey  •  Bill: $${billTotal.toLocaleString('en-US')}`, c.width / 2, h + 118);
    return c.toDataURL('image/jpeg', 0.92);
  }

  let photoFile = null;

  // built ahead of time so the phone's save sheet opens straight from the tap
  function toFile(dataUrl) {
    const bytes = atob(dataUrl.split(',')[1]);
    const buffer = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) buffer[i] = bytes.charCodeAt(i);
    return new File([buffer], 'monkey-salon.jpg', { type: 'image/jpeg' });
  }

  function snapPhoto() {
    triggerFlash();
    sound('camera');
    try {
      const data = composePhoto();
      photoFile = toFile(data);
      polaroidImg.src = data;
      polaroidCaption.textContent = 'Tap Save Photo, or hold the picture';
      polaroidModal.classList.add('open');
    } catch (e) {
      showSpeech('Could not take the photo. Please try again.');
    }
  }
  $('salon-snap-btn').addEventListener('click', () => $('salon-frame-preview').classList.remove('show'));
  $('salon-snap-btn').addEventListener('click', snapPhoto);
  $('salon-photo-btn').addEventListener('click', snapPhoto);

  $('polaroid-save').addEventListener('click', async () => {
    if (!photoFile) return;
    if (navigator.canShare && navigator.canShare({ files: [photoFile] })) {
      try {
        await navigator.share({ files: [photoFile] }); // iPhone: choose "Save Image"
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
    }
    const url = URL.createObjectURL(photoFile);
    const a = document.createElement('a');
    a.href = url;
    a.download = photoFile.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    polaroidCaption.textContent = 'Saved! You can also hold the picture.';
  });

  // ==========================================
  // ANIMATION LOOP
  // ==========================================
  let isActive = false;
  let rafId = null;
  let lastTs = 0;

  function renderOneFrame(dt) {
    time += dt;

    if (actionTimer > 0 && !isPoseMode) {
      actionTimer -= dt;
      if (actionTimer <= 0) activePose = 'idle';
    }

    if (autoSpin) targetSwivel += dt * 1.35;
    else if (!pointers.size && Math.abs(spinSpeed) > 0.02) {
      targetSwivel += spinSpeed * dt;
      spinSpeed *= Math.exp(-4 * dt);
    }
    const ease = 1 - Math.exp(-9 * dt);
    currentSwivel += (targetSwivel - currentSwivel) * ease;
    currentPitch += (targetPitch - currentPitch) * ease;
    const fit = targetDist === FULL.dist ? Math.max(1, 0.72 / camera.aspect) : 1;
    currentDist += ((targetDist * fit) / zoom - currentDist) * ease;
    currentLookY += (targetLookY - currentLookY) * ease;

    swivelGroup.rotation.y = currentSwivel;

    camera.position.set(0, currentLookY + Math.sin(currentPitch) * currentDist, Math.cos(currentPitch) * currentDist);
    camera.lookAt(0, currentLookY, 0);

    fairyBulbs.forEach((fb) => {
      fb.mat.emissiveIntensity = 0.55 + Math.sin(time * 3.2 + fb.phase) * 0.45;
    });
    dustMotes.forEach((dm) => {
      dm.mesh.position.y = dm.base.y + Math.sin(time * 0.9 + dm.base.phase) * 0.14;
      dm.mesh.position.x = dm.base.x + Math.cos(time * 0.7 + dm.base.phase) * 0.1;
    });
    treeStar.rotation.y = time * 1.4;
    moveAmbience(dt);
    buddyGroup.position.y = Math.abs(Math.sin(time * 2)) * 0.03;
    wings.forEach((w) => { w.group.rotation.y = w.side * Math.sin(time * 4) * 0.22; });

    let bodyY = 0.48 + Math.sin(time * 2.5) * 0.014;
    let bodyZ = 0;
    let rootY = 0.11;
    tailPivot.rotation.z = Math.sin(time * 3.4) * 0.14;
    tailPivot.rotation.y = Math.cos(time * 2.2) * 0.1;

    nextBlink -= dt;
    if (nextBlink <= 0) {
      blinkTime = 0.14;
      nextBlink = 2.6 + Math.random() * 2.5;
    }
    if (blinkTime > 0) blinkTime -= dt;
    const isBlinking = blinkTime > 0;

    let headRotY = Math.sin(time * 1.1) * 0.06;
    let headRotZ = Math.sin(time * 1.5) * 0.025;
    let lShX = -0.35, lShZ = -0.22, lElbX = -0.62;
    let rShX = -0.35, rShZ = 0.22, rElbX = -0.62;
    let lEyeShut = isBlinking;
    let rEyeShut = isBlinking;
    let hairZ = 0;
    let hairEase = 8;
    shockMouth.visible = false;
    smileMouth.visible = true;
    blushMat.opacity = blushStrength;
    const boost = (v) => (blushStrength ? v : 0);

    if (activePose === 'blow') {
      headRotZ = 0.14 + Math.sin(time * 28) * 0.04;
      rShX = -0.65; rShZ = 1.05; rElbX = -0.95;
      lShX = -0.45; lShZ = -0.8; lElbX = -0.45;
      lEyeShut = false; rEyeShut = false;
      shockMouth.visible = true; smileMouth.visible = false;
      hairZ = 0.26; hairEase = 30;
    } else if (activePose === 'shock') {
      headRotZ = Math.sin(time * 20) * 0.05;
      lShX = -0.6; lShZ = -1.35; lElbX = -0.65;
      rShX = -0.6; rShZ = 1.35; rElbX = -0.65;
      lEyeShut = false; rEyeShut = false;
      shockMouth.visible = true; smileMouth.visible = false;
    } else if (activePose === 'wink') {
      headRotZ = -0.1;
      headRotY = 0.14;
      lEyeShut = false;
      rEyeShut = true;
      rShX = -0.35; rShZ = 1.48 + Math.sin(time * 6) * 0.14; rElbX = -0.38;
      lShX = -0.42; lShZ = -0.26;
      blushMat.opacity = boost(0.68);
      hairZ = Math.sin(time * 2.2) * 0.03;
    } else if (activePose === 'flip') {
      const wave = Math.sin(time * 4.2);
      headRotY = wave * 0.38;
      headRotZ = -wave * 0.15;
      lShX = -0.45; lShZ = -1.05; lElbX = -0.55;
      rShX = -0.45; rShZ = 0.65; rElbX = -0.55;
      hairZ = -wave * 0.18; hairEase = 20;
    } else if (activePose === 'spin') {
      lShX = -0.45; lShZ = -1.42 + Math.sin(time * 6) * 0.18; lElbX = -0.4;
      rShX = -0.45; rShZ = 1.42 - Math.sin(time * 6) * 0.18; rElbX = -0.4;
      hairZ = 0.14;
    } else if (activePose === 'shy') {
      headRotZ = 0.13;
      headRotY = Math.sin(time * 2.2) * 0.1;
      lEyeShut = true; rEyeShut = true;
      lShX = -0.55; lShZ = -0.32; lElbX = -0.75;
      rShX = -0.55; rShZ = 0.32; rElbX = -0.75;
      blushMat.opacity = boost(0.85);
    } else if (activePose === 'dance') {
      const beat = Math.sin(time * 7);
      bodyZ = beat * 0.11;
      headRotZ = -beat * 0.14;
      lShX = -0.5; lShZ = -1.1 - beat * 0.8; lElbX = -0.7;
      rShX = -0.5; rShZ = 1.1 - beat * 0.8; rElbX = -0.7;
      bodyY += Math.abs(beat) * 0.05;
      hairZ = beat * 0.1; hairEase = 20;
      blushMat.opacity = boost(0.7);
    } else if (activePose === 'jump') {
      const hop = Math.abs(Math.sin(time * 5));
      rootY += hop * 0.3;
      lShX = -0.6; lShZ = -1.6 - hop * 0.25; lElbX = -0.5;
      rShX = -0.6; rShZ = 1.6 + hop * 0.25; rElbX = -0.5;
      lEyeShut = true; rEyeShut = true;
      blushMat.opacity = boost(0.75);
    } else if (activePose === 'wave') {
      headRotZ = 0.09;
      headRotY = -0.12;
      rShX = -0.75; rShZ = 1.5 + Math.sin(time * 9) * 0.35; rElbX = -0.8;
      lEyeShut = false; rEyeShut = false;
    } else if (activePose === 'heart') {
      headRotZ = -0.12;
      lShX = -0.95; lShZ = 0.3; lElbX = -1.35;
      rShX = -0.95; rShZ = -0.3; rElbX = -1.35;
      lEyeShut = true; rEyeShut = true;
      blushMat.opacity = boost(0.85);
    }

    setEyeClosed(leftEye, lEyeShut);
    setEyeClosed(rightEye, rEyeShut);

    const k = 1 - Math.exp(-11 * dt);
    sthRoot.position.y = rootY;
    bodyGroup.position.y = bodyY;
    bodyGroup.rotation.z += (bodyZ - bodyGroup.rotation.z) * k;
    headGroup.rotation.y += (headRotY - headGroup.rotation.y) * k;
    headGroup.rotation.z += (headRotZ - headGroup.rotation.z) * k;
    leftArm.shoulder.rotation.x += (lShX - leftArm.shoulder.rotation.x) * k;
    leftArm.shoulder.rotation.z += (lShZ - leftArm.shoulder.rotation.z) * k;
    leftArm.elbow.rotation.x += (lElbX - leftArm.elbow.rotation.x) * k;
    rightArm.shoulder.rotation.x += (rShX - rightArm.shoulder.rotation.x) * k;
    rightArm.shoulder.rotation.z += (rShZ - rightArm.shoulder.rotation.z) * k;
    rightArm.elbow.rotation.x += (rElbX - rightArm.elbow.rotation.x) * k;
    // held things stay upright while the arms move
    rightHandGroup.rotation.x = -(rightArm.shoulder.rotation.x + rightArm.elbow.rotation.x);
    leftHandGroup.rotation.x = -(leftArm.shoulder.rotation.x + leftArm.elbow.rotation.x);
    rightHandGroup.rotation.z = -rightArm.shoulder.rotation.z;
    leftHandGroup.rotation.z = -leftArm.shoulder.rotation.z;

    const hk = 1 - Math.exp(-hairEase * dt);
    hairStrands.forEach((s) => {
      const jitter = activePose === 'blow' ? Math.sin(time * 24 + (s.userData.phase || 0)) * 0.1 : 0;
      s.rotation.z += (hairZ + jitter - s.rotation.z) * hk;
    });

    // little bounce when something new is put on
    if (popT < 1) {
      popT = Math.min(1, popT + dt * 3.2);
      headGroup.scale.setScalar(1 + Math.sin(popT * Math.PI) * 0.07 * (1 - popT * 0.4));
    }

    for (let i = fxList.length - 1; i >= 0; i--) {
      const f = fxList[i];
      f.life -= dt;
      if (f.type === 'snip') f.vy -= 4.2 * dt;
      f.mesh.position.x += f.vx * dt;
      f.mesh.position.y += f.vy * dt;
      f.mesh.position.z += f.vz * dt;
      if (f.type !== 'hearts') { f.mesh.rotation.x += 5 * dt; f.mesh.rotation.y += 4 * dt; }
      f.mesh.scale.setScalar(Math.min(1, f.life * 3));
      if (f.life <= 0) {
        scene.remove(f.mesh);
        fxList.splice(i, 1);
      }
    }

    renderer.render(scene, camera);
  }

  function animate(ts) {
    if (!isActive) { rafId = null; return; }
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    renderOneFrame(dt);
    rafId = requestAnimationFrame(animate);
  }

  // Keep the picture sharp whenever its box changes size
  function sizeAndDraw() {
    if (!mount.clientWidth || !mount.clientHeight) return;
    resize3D();
    renderer.render(scene, camera);
  }
  if (window.ResizeObserver) new ResizeObserver(sizeAndDraw).observe(mount);

  render3DLook();
  renderPanel(false);

  window.STH.warmup3D = function () {
    resize3D();
    renderOneFrame(0.016);
  };

  let greeted = false;
  window.STH.app.onSceneEnter('ch-2', () => {
    isActive = true;
    requestAnimationFrame(() => {
      resize3D();
      markScroll();
      lastTs = 0;
      if (!rafId) rafId = requestAnimationFrame(animate);
    });
    if (!greeted) {
      greeted = true;
      setTimeout(() => hint.classList.add('gone'), 7000);
      showSpeech("Today's appointment: Financial damage. Drag to spin the chair.");
    }
  });

  window.STH.app.onSceneLeave('ch-2', () => {
    isActive = false;
    setFull(false);
    pointers.clear();
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  });
})();
