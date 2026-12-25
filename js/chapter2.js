/* ==========================================
   CHAPTER 2 — 3D PREMIUM LUXURY HAIR STUDIO (v15)
   ========================================== */
(function () {
  const mount = document.getElementById('ch2-canvas-mount');
  const wrap3d = document.getElementById('ch2-3d-wrap');
  const speechEl = document.getElementById('ch2-speech');
  const flashEl = document.getElementById('salon-flash');
  const billEl = document.getElementById('salon-bill');
  const dock = document.getElementById('salon-dock');
  const ch2Banana = document.getElementById('ch2-banana');
  const nextCh3Btn = document.getElementById('to-ch3-btn');

  const polaroidModal = document.getElementById('polaroid-modal');
  const polaroidImg = document.getElementById('polaroid-img');
  const polaroidCaption = document.getElementById('polaroid-caption');
  const polaroidClose = document.getElementById('polaroid-close');

  let billTotal = 0;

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
    billEl.textContent = `$${billTotal}`;
  }

  function triggerFlash() {
    flashEl.classList.remove('boom');
    void flashEl.offsetWidth;
    flashEl.classList.add('boom');
  }

  ch2Banana.addEventListener('click', () => window.STH.app.collectBanana('ch2', ch2Banana));
  nextCh3Btn.addEventListener('click', () => window.STH.app.goToScene('ch-3', true));
  polaroidClose.addEventListener('click', () => polaroidModal.classList.remove('open'));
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

  [-0.2, 0.2].forEach((lx) => {
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.12, 0.46, 16), robeMat);
    thigh.rotation.x = Math.PI / 2;
    thigh.position.set(lx, 0.11, 0.26);
    sthRoot.add(thigh);

    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.082, 0.078, 0.42, 14),
      new THREE.MeshStandardMaterial({ color: 0x353840, roughness: 0.72 })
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

  const hairContainer = new THREE.Group();
  headGroup.add(hairContainer);

  const HAIR_COLORS = {
    black: [0x2a2e3d, 0x212430, 0x343a4d],
    blue: [0x5ab8f0, 0x3b8fd4],
    pink: [0xff7eb6, 0xf25ca2],
    lavender: [0xb48cff, 0x8e66eb],
    gold: [0xf4c45c, 0xdba038],
    brown: [0x6b4028, 0x573320],
    red: [0xc8453c, 0xa8332c],
    mint: [0x72e0c0, 0x4fc4a4],
    silver: [0xd6dbe6, 0xb9c0d0],
    rainbow: [0x6bb9e8, 0xff85c0, 0xb892ff, 0xffd166, 0x72efdd]
  };

  let currentStyle = 'signature';
  let currentColor = 'black';
  let currentGlasses = 'black';
  let currentExtra = 'none';
  let hairGlossy = false;
  let hairStrands = [];

  function makeHairMat(idx) {
    const palette = HAIR_COLORS[currentColor] || HAIR_COLORS.black;
    const hex = palette[idx % palette.length];
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: hairGlossy ? 0.14 : 0.32,
      metalness: hairGlossy ? 0.28 : 0.16
    });
  }

  function addStrand(points, radius, idx) {
    const curve = new THREE.CatmullRomCurve3(points);
    const geo = new THREE.TubeGeometry(curve, 18, radius, 10, false);
    const mesh = new THREE.Mesh(geo, makeHairMat(idx));
    mesh.castShadow = true;
    mesh.userData.phase = idx * 0.7;
    hairContainer.add(mesh);
    hairStrands.push(mesh);
  }

  function rebuildHair() {
    while (hairContainer.children.length > 0) {
      const child = hairContainer.children[0];
      if (child.geometry) child.geometry.dispose();
      if (child.material) child.material.dispose();
      hairContainer.remove(child);
    }
    hairStrands = [];

    [-0.14, 0.14].forEach((cx, i) => {
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.39, 20, 16), makeHairMat(i));
      crown.scale.set(0.95, 0.85, 1.05);
      crown.position.set(cx, 0.2, -0.04);
      hairContainer.add(crown);
    });

    const backDome = new THREE.Mesh(new THREE.SphereGeometry(0.49, 22, 18), makeHairMat(2));
    backDome.scale.set(1.04, 1.0, 0.96);
    backDome.position.set(0, 0.06, -0.12);
    hairContainer.add(backDome);

    if (currentStyle === 'signature') {
      const angles = [-1.45, -1.15, -0.82, -0.45, 0, 0.45, 0.82, 1.15, 1.45];
      angles.forEach((a, idx) => {
        const s = Math.sin(a), c = -Math.cos(a);
        addStrand([
          new THREE.Vector3(s * 0.22, 0.43, c * 0.16),
          new THREE.Vector3(s * 0.54, 0.14, c * 0.46),
          new THREE.Vector3(s * 0.56, -0.25, c * 0.45),
          new THREE.Vector3(s * 0.44, -0.58, c * 0.36)
        ], 0.115, idx);
      });
      [-1, 1].forEach((side, i) => {
        addStrand([
          new THREE.Vector3(side * 0.05, 0.44, 0.24),
          new THREE.Vector3(side * 0.36, 0.26, 0.36),
          new THREE.Vector3(side * 0.47, -0.14, 0.26),
          new THREE.Vector3(side * 0.37, -0.46, 0.22)
        ], 0.095, i + 1);
      });
    } else if (currentStyle === 'bob') {
      const angles = [-1.5, -1.15, -0.75, -0.35, 0, 0.35, 0.75, 1.15, 1.5];
      angles.forEach((a, idx) => {
        const s = Math.sin(a), c = -Math.cos(a);
        addStrand([
          new THREE.Vector3(s * 0.22, 0.44, c * 0.16),
          new THREE.Vector3(s * 0.62, 0.14, c * 0.52),
          new THREE.Vector3(s * 0.54, -0.22, c * 0.44)
        ], 0.135, idx);
      });
      [-1, 1].forEach((side, i) => {
        addStrand([
          new THREE.Vector3(side * 0.06, 0.45, 0.26),
          new THREE.Vector3(side * 0.44, 0.24, 0.38),
          new THREE.Vector3(side * 0.48, -0.14, 0.26)
        ], 0.11, i);
      });
    } else if (currentStyle === 'buns') {
      [-0.44, 0.44].forEach((bx, i) => {
        const bun = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 16), makeHairMat(i));
        bun.position.set(bx, 0.48, -0.05);
        hairContainer.add(bun);
        hairStrands.push(bun);

        const tie = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.032, 10, 18), goldGlowMat);
        tie.position.set(bx * 0.88, 0.38, -0.04);
        tie.rotation.y = bx > 0 ? -0.4 : 0.4;
        tie.rotation.x = 1.2;
        hairContainer.add(tie);
      });
      [-1, 1].forEach((side, i) => {
        addStrand([
          new THREE.Vector3(side * 0.05, 0.43, 0.25),
          new THREE.Vector3(side * 0.35, 0.22, 0.38),
          new THREE.Vector3(side * 0.44, -0.12, 0.28)
        ], 0.088, i + 2);
      });
    } else if (currentStyle === 'wavy') {
      const angles = [-1.42, -1.08, -0.72, -0.35, 0, 0.35, 0.72, 1.08, 1.42];
      angles.forEach((a, idx) => {
        const s = Math.sin(a), c = -Math.cos(a);
        const wave = (idx % 2 === 0 ? 1 : -1) * 0.08;
        addStrand([
          new THREE.Vector3(s * 0.22, 0.44, c * 0.16),
          new THREE.Vector3(s * 0.56, 0.12, c * 0.48),
          new THREE.Vector3(s * 0.62 + wave, -0.3, c * 0.5),
          new THREE.Vector3(s * 0.52 - wave, -0.68, c * 0.44),
          new THREE.Vector3(s * 0.58 + wave, -0.95, c * 0.42)
        ], 0.115, idx);
      });
      [-1, 1].forEach((side, i) => {
        addStrand([
          new THREE.Vector3(side * 0.05, 0.44, 0.25),
          new THREE.Vector3(side * 0.4, 0.24, 0.36),
          new THREE.Vector3(side * 0.48, -0.25, 0.26),
          new THREE.Vector3(side * 0.42, -0.78, 0.24)
        ], 0.095, i);
      });
    } else if (currentStyle === 'wild') {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const dx = Math.cos(a), dz = Math.sin(a) * 0.7;
        addStrand([
          new THREE.Vector3(dx * 0.18, 0.36, dz * 0.18),
          new THREE.Vector3(dx * 0.58 + 0.18, 0.42 + (i % 3) * 0.12, dz * 0.4),
          new THREE.Vector3(dx * 0.85 + 0.38, 0.25 + (i % 2) * 0.25, dz * 0.45)
        ], 0.095, i);
      }
    }
  }

  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.045, 0.515);
  headGroup.add(glassesGroup);

  function rebuildGlasses() {
    while (glassesGroup.children.length > 0) glassesGroup.remove(glassesGroup.children[0]);
    if (currentGlasses === 'none') return;

    const frameColor = { gold: 0xf4c97a, pink: 0xff7eb6, red: 0xd93845, blue: 0x3b82f6 }[currentGlasses] || 0x161922;
    const frameMat = new THREE.MeshStandardMaterial({ color: frameColor, roughness: 0.24, metalness: 0.48 });
    const lensMat = new THREE.MeshStandardMaterial({
      color: currentGlasses === 'pink' ? 0xff9ec9 : 0xd8f3ff,
      transparent: true,
      opacity: currentGlasses === 'pink' ? 0.28 : 0.11,
      roughness: 0.05
    });

    [-0.175, 0.175].forEach((gx) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.021, 10, 24), frameMat);
      rim.scale.set(1.12, 0.94, 1);
      rim.position.x = gx;
      glassesGroup.add(rim);

      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.122, 20), lensMat);
      lens.scale.set(1.1, 0.92, 1);
      lens.position.set(gx, 0, -0.005);
      glassesGroup.add(lens);
    });

    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.026, 0.024), frameMat);
    bridge.position.y = 0.02;
    glassesGroup.add(bridge);
  }

  const extraGroup = new THREE.Group();
  headGroup.add(extraGroup);

  function rebuildExtra() {
    while (extraGroup.children.length > 0) extraGroup.remove(extraGroup.children[0]);
    if (currentExtra === 'none') return;

    if (currentExtra === 'santa') {
      const redMat = new THREE.MeshStandardMaterial({ color: 0xd93838, roughness: 0.62 });
      const fluffyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
      const brim = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.082, 12, 24), fluffyMat);
      brim.rotation.x = Math.PI / 2;
      brim.position.set(0, 0.44, 0.02);
      extraGroup.add(brim);

      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.62, 18), redMat);
      cone.position.set(0.08, 0.74, -0.02);
      cone.rotation.z = -0.28;
      extraGroup.add(cone);

      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 12), fluffyMat);
      pom.position.set(0.24, 1.02, -0.02);
      extraGroup.add(pom);
    } else if (currentExtra === 'bow') {
      const bowMat = new THREE.MeshStandardMaterial({ color: 0x6bb9e8, roughness: 0.35 });
      const g = new THREE.Group();
      g.position.set(0.28, 0.47, 0.12);
      g.rotation.z = -0.35;
      [-0.12, 0.12].forEach((bx) => {
        const loop = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 12), bowMat);
        loop.scale.set(1.2, 0.75, 0.5);
        loop.position.x = bx;
        g.add(loop);
      });
      g.add(new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), satinMat));
      extraGroup.add(g);
    } else if (currentExtra === 'tiara') {
      const tiara = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.028, 10, 24, Math.PI), goldGlowMat);
      tiara.rotation.x = -0.35;
      tiara.position.set(0, 0.43, 0.16);
      extraGroup.add(tiara);

      [-0.14, 0, 0.14].forEach((tx, idx) => {
        const peak = new THREE.Mesh(new THREE.ConeGeometry(0.04, idx === 1 ? 0.2 : 0.13, 6), goldGlowMat);
        peak.position.set(tx, 0.56 + (idx === 1 ? 0.05 : 0), 0.26);
        extraGroup.add(peak);
      });
    } else if (currentExtra === 'antlers') {
      const antlerMat = new THREE.MeshStandardMaterial({ color: 0x9a6a3c, roughness: 0.6 });
      [-1, 1].forEach((side) => {
        [[0.22, 0.68, -0.3, 0.46], [0.33, 0.72, -1.0, 0.22], [0.2, 0.86, 0.35, 0.2]].forEach(([x, y, tilt, len]) => {
          const part = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.04, len, 8), antlerMat);
          part.position.set(side * x, y, 0.04);
          part.rotation.z = side * tilt;
          extraGroup.add(part);
        });
      });
    } else if (currentExtra === 'flowers') {
      const leaf = new THREE.MeshStandardMaterial({ color: 0x3f8458, roughness: 0.6 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.03, 8, 30), leaf);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(0, 0.42, 0);
      extraGroup.add(ring);
      const petals = [0xff85b3, 0xffffff, 0xffd166, 0xb48cff];
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), new THREE.MeshStandardMaterial({ color: petals[i % 4], roughness: 0.5 }));
        bloom.position.set(Math.sin(a) * 0.4, 0.44, Math.cos(a) * 0.4);
        extraGroup.add(bloom);
      }
    } else if (currentExtra === 'music') {
      const phoneMat = new THREE.MeshStandardMaterial({ color: 0xff7eb6, roughness: 0.3, metalness: 0.2 });
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.038, 10, 32, Math.PI), phoneMat);
      band.position.set(0, 0.04, 0);
      extraGroup.add(band);
      [-0.6, 0.6].forEach((x) => {
        const cup = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), phoneMat);
        cup.scale.set(0.6, 1, 1);
        cup.position.set(x, 0.02, 0);
        extraGroup.add(cup);
      });
    }
  }

  const fxList = [];

  function spawn3DFx(kind) {
    const count = kind === 'wind' ? 14 : 16;
    for (let i = 0; i < count; i++) {
      let geo, mat;
      if (kind === 'wind') {
        geo = new THREE.BoxGeometry(0.28, 0.02, 0.02);
        mat = new THREE.MeshBasicMaterial({ color: 0xbde3fa, transparent: true, opacity: 0.85 });
      } else if (kind === 'snip') {
        geo = new THREE.BoxGeometry(0.09, 0.028, 0.028);
        const pal = HAIR_COLORS[currentColor] || HAIR_COLORS.black;
        mat = new THREE.MeshBasicMaterial({ color: pal[i % pal.length] });
      } else {
        geo = new THREE.OctahedronGeometry(0.045);
        const cols = [0xffd94a, 0x6bb9e8, 0xff85c0, 0xffffff];
        mat = new THREE.MeshBasicMaterial({ color: cols[i % cols.length] });
      }

      const m = new THREE.Mesh(geo, mat);
      if (kind === 'wind') {
        m.position.set(-1.6 + Math.random() * 0.5, 1.1 + Math.random() * 1.1, (Math.random() - 0.5) * 0.8);
      } else {
        m.position.set((Math.random() - 0.5) * 1.1, 1.3 + Math.random() * 0.8, (Math.random() - 0.5) * 0.7);
      }
      scene.add(m);
      fxList.push({
        mesh: m,
        kind,
        vx: kind === 'wind' ? 3.8 + Math.random() * 1.5 : (Math.random() - 0.5) * 1.4,
        vy: kind === 'snip' ? 0.5 + Math.random() * 0.5 : kind === 'wind' ? (Math.random() - 0.5) * 0.3 : 1.0 + Math.random() * 1.1,
        vz: (Math.random() - 0.5) * 1.1,
        life: 0.9 + Math.random() * 0.45
      });
    }
  }

  rebuildHair();
  rebuildGlasses();
  rebuildExtra();

  let targetSwivel = 0;
  let currentSwivel = 0;
  let targetPitch = 0.1;
  let currentPitch = 0.1;
  let targetDist = 4.55;
  let currentDist = 4.55;
  let autoSpin = false;

  let isPoseMode = false;
  let activePose = 'idle';
  let actionTimer = 0;
  let time = 0;
  let nextBlink = 2.4;
  let blinkTime = 0;

  function setSwivelTarget(angle) {
    const twoPi = Math.PI * 2;
    const diff = (((angle - currentSwivel) + Math.PI) % twoPi + twoPi) % twoPi - Math.PI;
    targetSwivel = currentSwivel + diff;
  }

  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  mount.addEventListener('pointerdown', (e) => {
    dragging = true;
    autoSpin = false;
    lastX = e.clientX;
    lastY = e.clientY;
    mount.setPointerCapture(e.pointerId);
  });

  mount.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    targetSwivel += dx * 0.012;
    targetPitch = Math.max(-0.08, Math.min(0.45, targetPitch + dy * 0.004));
  });

  function stopDrag() { dragging = false; }
  mount.addEventListener('pointerup', stopDrag);
  mount.addEventListener('pointercancel', stopDrag);

  const camBtns = document.querySelectorAll('.cam-btn');
  camBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-cam');
      camBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      autoSpin = false;

      if (mode === 'front') { setSwivelTarget(0); targetPitch = 0.1; }
      else if (mode === 'side') { setSwivelTarget(-1.25); targetPitch = 0.1; }
      else if (mode === 'back') { setSwivelTarget(Math.PI); targetPitch = 0.14; }
      else if (mode === 'spin') { autoSpin = true; }
      window.STH.audio.play('peek');
    });
  });

  const tabs = document.querySelectorAll('.salon-tab');
  const panels = document.querySelectorAll('.salon-tab-panel');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const t = tab.getAttribute('data-tab');
      tabs.forEach((b) => b.classList.remove('active'));
      panels.forEach((p) => p.classList.remove('active'));
      tab.classList.add('active');
      const targetPanel = document.getElementById(`tab-${t}`);
      if (targetPanel) targetPanel.classList.add('active');
      window.STH.audio.play('chime');
    });
  });

  const styleBtns = document.querySelectorAll('[data-hair-style]');
  styleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentStyle = btn.getAttribute('data-hair-style');
      styleBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      rebuildHair();
      spawn3DFx('sparkle');
      addBill(85);
      window.STH.audio.play('dye');
      const msgs = {
        signature: 'Classic STH perfection.',
        bob: 'Wait... this fluffy bob is actually cute.',
        buns: 'Double monkey buns unlocked.',
        wavy: 'Main character energy activated.',
        wild: 'WHO TURNED ON THE TORNADO?!'
      };
      showSpeech(msgs[currentStyle] || 'New hairstyle applied.');
    });
  });

  const colorBtns = document.querySelectorAll('[data-hair-color]');
  colorBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentColor = btn.getAttribute('data-hair-color');
      colorBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      rebuildHair();
      spawn3DFx('sparkle');
      addBill(120);
      window.STH.audio.play('dye');
      showSpeech(currentColor === 'rainbow' ? 'Expensive? Yes. Worth it? 100%.' : 'Love this new color.');
    });
  });

  const glassBtns = document.querySelectorAll('[data-glasses]');
  glassBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentGlasses = btn.getAttribute('data-glasses');
      glassBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      rebuildGlasses();
      window.STH.audio.play('chime');
      showSpeech(currentGlasses === 'none' ? 'Wait... I cannot see anything now.' : 'Stylish frames secured.');
    });
  });

  const extraBtns = document.querySelectorAll('[data-extra]');
  extraBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentExtra = btn.getAttribute('data-extra');
      extraBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      rebuildExtra();
      spawn3DFx('sparkle');
      addBill(currentExtra === 'none' ? 0 : 45);
      window.STH.audio.play('chime');
      showSpeech(currentExtra === 'santa' ? 'Christmas Queen mode.' : currentExtra === 'tiara' ? 'Bow down to Princess STH.' : 'Cute upgrade.');
    });
  });

  document.querySelectorAll('[data-salon-tool]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tool = btn.getAttribute('data-salon-tool');
      window.STH.audio.unlock();
      window.STH.app.updateAudioIcon();

      if (tool === 'blow') {
        activePose = 'blow';
        actionTimer = 1.8;
        spawn3DFx('wind');
        addBill(65);
        window.STH.audio.play('dryer');
        window.STH.app.shakeScreen(wrap3d);
        showSpeech('MY GLASSES! TURN IT DOWN!');
      } else if (tool === 'cut') {
        const order = ['signature', 'bob', 'wild'];
        currentStyle = order[(order.indexOf(currentStyle) + 1) % order.length];
        styleBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-hair-style') === currentStyle));
        rebuildHair();
        activePose = 'shock';
        actionTimer = 1.6;
        spawn3DFx('snip');
        addBill(145);
        window.STH.audio.play('snip');
        window.STH.app.shakeScreen(wrap3d);
        showSpeech('I SAID JUST A TINY TRIM!');
      } else if (tool === 'shine') {
        hairGlossy = true;
        rebuildHair();
        spawn3DFx('sparkle');
        addBill(40);
        window.STH.audio.play('brush');
        showSpeech('Silky luxury shine restored.');
      } else if (tool === 'random') {
        const styles = ['signature', 'bob', 'buns', 'wavy', 'wild'];
        const colors = Object.keys(HAIR_COLORS);
        const glasses = ['black', 'gold', 'pink', 'red', 'blue', 'none'];
        const extras = ['none', 'santa', 'bow', 'tiara', 'antlers', 'flowers', 'music'];
        applyLook({
          ...getLook(),
          outfit: Object.keys(OUTFITS)[Math.floor(Math.random() * Object.keys(OUTFITS).length)]
        });
        currentStyle = styles[Math.floor(Math.random() * styles.length)];
        currentColor = colors[Math.floor(Math.random() * colors.length)];
        currentGlasses = glasses[Math.floor(Math.random() * glasses.length)];
        currentExtra = extras[Math.floor(Math.random() * extras.length)];

        styleBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-hair-style') === currentStyle));
        colorBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-hair-color') === currentColor));
        glassBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-glasses') === currentGlasses));
        extraBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-extra') === currentExtra));

        rebuildHair();
        rebuildGlasses();
        rebuildExtra();
        spawn3DFx('sparkle');
        addBill(150);
        window.STH.audio.play('dye');
        showSpeech("Today's appointment: Total chaos.");
      }
    });
  });

  // ---------- Outfit, room, saved look ----------
  const OUTFITS = { sky: 0x6bb9e8, red: 0xd93845, pink: 0xff8fc0, mint: 0x5fd0a8, lilac: 0xa98bea, navy: 0x34508f };
  const ROOMS = {
    cozy: [0x634f41, 0xd9c6b0, 0x5c473a],
    xmas: [0x173a2c, 0x3d7a5e, 0x7a1f2b],
    pink: [0x7a4a58, 0xf6c9d6, 0xb96a82],
    night: [0x101a33, 0x3d5485, 0x1d2745]
  };
  let currentOutfit = 'sky';
  let currentRoom = 'cozy';

  function applyOutfit() {
    robeMat.color.setHex(OUTFITS[currentOutfit] || OUTFITS.sky);
  }

  function applyRoom() {
    const [bg, wallHex, lowerHex] = ROOMS[currentRoom] || ROOMS.cozy;
    scene.background.setHex(bg);
    scene.fog.color.setHex(bg);
    creamWallMat.color.setHex(wallHex);
    wainscotMat.color.setHex(lowerHex);
  }

  const LOOK_BUTTONS = [
    ['style', 'data-hair-style'], ['color', 'data-hair-color'], ['glasses', 'data-glasses'],
    ['extra', 'data-extra'], ['outfit', 'data-outfit'], ['room', 'data-room']
  ];

  function getLook() {
    return { style: currentStyle, color: currentColor, glasses: currentGlasses, extra: currentExtra, outfit: currentOutfit, room: currentRoom };
  }

  function applyLook(look) {
    currentStyle = look.style; currentColor = look.color; currentGlasses = look.glasses;
    currentExtra = look.extra; currentOutfit = look.outfit; currentRoom = look.room;
    LOOK_BUTTONS.forEach(([key, attr]) => {
      document.querySelectorAll(`[${attr}]`).forEach((b) => b.classList.toggle('active', b.getAttribute(attr) === look[key]));
    });
    rebuildHair(); rebuildGlasses(); rebuildExtra(); applyOutfit(); applyRoom();
  }

  document.querySelectorAll('[data-outfit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyLook({ ...getLook(), outfit: btn.getAttribute('data-outfit') });
      spawn3DFx('sparkle'); addBill(95); window.STH.audio.play('chime');
      showSpeech('New dress, who is this?');
    });
  });

  document.querySelectorAll('[data-room]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyLook({ ...getLook(), room: btn.getAttribute('data-room') });
      addBill(60); window.STH.audio.play('chime');
      showSpeech('The whole salon got a makeover.');
    });
  });

  const LOOK_KEY = 'sth_salon_look_v1';
  document.querySelectorAll('[data-look]').forEach((btn) => {
    btn.addEventListener('click', () => {
      try {
        if (btn.getAttribute('data-look') === 'save') {
          localStorage.setItem(LOOK_KEY, JSON.stringify(getLook()));
          showSpeech('Saved. Your design is safe with me.');
        } else {
          const saved = JSON.parse(localStorage.getItem(LOOK_KEY) || 'null');
          if (saved) { applyLook(saved); spawn3DFx('sparkle'); showSpeech('Your saved design is back.'); }
          else showSpeech('Nothing saved yet. Tap Save first.');
        }
      } catch (e) {
        showSpeech('This browser would not let me save.');
      }
      window.STH.audio.play('chime');
    });
  });

  // ---------- Monkey's design challenge ----------
  const WISHES = [
    { title: 'Christmas Eve party', text: 'Red dress, Santa hat, Xmas room', need: { outfit: 'red', extra: 'santa', room: 'xmas' } },
    { title: 'Snowy night walk', text: 'Wavy hair, silver color, Night room', need: { style: 'wavy', color: 'silver', room: 'night' } },
    { title: 'Birthday princess', text: 'Pink dress, tiara, pink hair', need: { outfit: 'pink', extra: 'tiara', color: 'pink' } },
    { title: 'Busy work day', text: 'Buns, headphones, blue glasses', need: { style: 'buns', extra: 'music', glasses: 'blue' } },
    { title: 'Garden picnic', text: 'Bob hair, flower crown, mint dress', need: { style: 'bob', extra: 'flowers', outfit: 'mint' } }
  ];
  const challengeBtn = document.getElementById('salon-challenge-btn');
  const challengeCard = document.getElementById('salon-challenge');
  const challengeTitle = document.getElementById('salon-wish-title');
  const challengeText = document.getElementById('salon-wish-text');
  const challengeCheck = document.getElementById('salon-wish-check');
  let wishIndex = 0;

  function showWish() {
    const wish = WISHES[wishIndex];
    challengeTitle.textContent = `WISH ${wishIndex + 1}/${WISHES.length}: ${wish.title}`;
    challengeText.textContent = wish.text;
  }

  challengeBtn.addEventListener('click', () => {
    const open = challengeCard.classList.toggle('open');
    wrap3d.classList.toggle('challenging', open);
    if (open) showWish();
    window.STH.audio.play('peek');
  });

  challengeCheck.addEventListener('click', () => {
    const need = Object.entries(WISHES[wishIndex].need);
    const look = getLook();
    const hits = need.filter(([key, value]) => look[key] === value).length;
    const stars = '★'.repeat(hits) + '☆'.repeat(need.length - hits);
    if (hits < need.length) {
      showSpeech(`${stars}  Almost! Check the wish again.`);
      window.STH.audio.play('peek');
      return;
    }
    spawn3DFx('sparkle'); triggerFlash(); window.STH.audio.play('camera');
    if (wishIndex === WISHES.length - 1) {
      showSpeech(`${stars}  All wishes done. Monkey, Master Designer!`);
      spawn3DFx('sparkle');
      wishIndex = 0;
      challengeCard.classList.remove('open');
      wrap3d.classList.remove('challenging');
    } else {
      showSpeech(`${stars}  Perfect design! Next wish.`);
      wishIndex += 1;
      showWish();
    }
  });

  // ---------- Tap her to get a reaction ----------
  let tapStart = null;
  let pokes = 0;
  mount.addEventListener('pointerdown', (e) => { tapStart = { x: e.clientX, y: e.clientY }; });
  mount.addEventListener('pointerup', (e) => {
    if (!tapStart || isPoseMode) return;
    const moved = Math.hypot(e.clientX - tapStart.x, e.clientY - tapStart.y);
    tapStart = null;
    if (moved > 6) return;
    const reactions = [
      ['shy', 'Stop poking me, I am being styled.'],
      ['wink', 'Yes, I know. I look amazing.'],
      ['shock', 'Hey! That tickles!']
    ];
    const [pose, line] = reactions[pokes++ % reactions.length];
    activePose = pose;
    actionTimer = 1.4;
    spawn3DFx('sparkle');
    window.STH.audio.play('peek');
    showSpeech(line);
  });

  const doneBtn = document.getElementById('salon-done-btn');
  const editBtn = document.getElementById('salon-edit-btn');
  const snapBtn = document.getElementById('salon-snap-btn');
  const poseBtns = document.querySelectorAll('.pose-btn');

  function setCelebrityPose(poseName) {
    activePose = poseName;
    actionTimer = 99;
    poseBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-pose') === poseName));

    if (poseName === 'wink') {
      autoSpin = false; setSwivelTarget(-0.1); targetPitch = 0.08;
      triggerFlash(); spawn3DFx('sparkle');
      window.STH.audio.play('camera');
      showSpeech('Bad hair day? Not my problem.');
    } else if (poseName === 'flip') {
      autoSpin = false; setSwivelTarget(0.24); targetPitch = 0.09;
      spawn3DFx('sparkle');
      window.STH.audio.play('brush');
      showSpeech('Slow-mo shampoo commercial moment.');
    } else if (poseName === 'spin') {
      autoSpin = true;
      spawn3DFx('sparkle');
      window.STH.audio.play('chime');
      showSpeech('Look at it from every angle.');
    } else if (poseName === 'shy') {
      autoSpin = false; setSwivelTarget(0); targetPitch = 0.1;
      window.STH.audio.play('peek');
      showSpeech('Okay stop staring... I know I look good.');
    }
  }

  doneBtn.addEventListener('click', () => {
    isPoseMode = true;
    dock.classList.add('pose-mode');
    targetDist = 3.95;
    divaSpot.intensity = 1.4;
    setCelebrityPose('wink');
  });

  editBtn.addEventListener('click', () => {
    isPoseMode = false;
    dock.classList.remove('pose-mode');
    autoSpin = false;
    targetDist = 4.55;
    divaSpot.intensity = 0;
    activePose = 'idle';
    setSwivelTarget(0);
    showSpeech('Back to the chair — change anything you want.');
  });

  poseBtns.forEach((btn) => {
    btn.addEventListener('click', () => setCelebrityPose(btn.getAttribute('data-pose')));
  });

  snapBtn.addEventListener('click', () => {
    triggerFlash();
    window.STH.audio.play('camera');
    renderer.render(scene, camera);
    try {
      polaroidImg.src = renderer.domElement.toDataURL('image/png');
      polaroidCaption.textContent = `Designed by Monkey • Bill: $${billTotal}`;
      polaroidModal.classList.add('open');
    } catch (e) {
      showSpeech('Photo snapped!');
    }
  });

  let isActive = false;
  let rafId = null;
  let lastTs = 0;

  function renderOneFrame(dt) {
    time += dt;

    if (!isPoseMode && actionTimer > 0) {
      actionTimer -= dt;
      if (actionTimer <= 0) activePose = 'idle';
    }

    if (autoSpin) targetSwivel += dt * 1.35;
    currentSwivel += (targetSwivel - currentSwivel) * Math.min(1, dt * 8);
    currentPitch += (targetPitch - currentPitch) * Math.min(1, dt * 8);
    currentDist += (targetDist - currentDist) * Math.min(1, dt * 7);

    swivelGroup.rotation.y = currentSwivel;

    const lookY = 1.5;
    camera.position.set(
      0,
      lookY + Math.sin(currentPitch) * currentDist,
      Math.cos(currentPitch) * currentDist
    );
    camera.lookAt(0, lookY, 0);

    fairyBulbs.forEach((fb) => {
      fb.mat.emissiveIntensity = 0.55 + Math.sin(time * 3.2 + fb.phase) * 0.45;
    });
    dustMotes.forEach((dm) => {
      dm.mesh.position.y = dm.base.y + Math.sin(time * 0.9 + dm.base.phase) * 0.14;
      dm.mesh.position.x = dm.base.x + Math.cos(time * 0.7 + dm.base.phase) * 0.1;
    });
    treeStar.rotation.y = time * 1.4;

    bodyGroup.position.y = 0.48 + Math.sin(time * 2.5) * 0.014;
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
    shockMouth.visible = false;
    smileMouth.visible = true;
    blushMat.opacity = 0.45;

    if (activePose === 'blow') {
      headRotZ = 0.14 + Math.sin(time * 28) * 0.04;
      rShX = -0.65; rShZ = 1.05; rElbX = -0.95;
      lShX = -0.45; lShZ = -0.8; lElbX = -0.45;
      lEyeShut = false; rEyeShut = false;
      shockMouth.visible = true; smileMouth.visible = false;
      hairStrands.forEach((s) => {
        s.rotation.z = 0.28 + Math.sin(time * 24 + (s.userData.phase || 0)) * 0.1;
      });
    } else if (activePose === 'shock') {
      headRotZ = Math.sin(time * 20) * 0.05;
      lShX = -0.6; lShZ = -1.35; lElbX = -0.65;
      rShX = -0.6; rShZ = 1.35; rElbX = -0.65;
      lEyeShut = false; rEyeShut = false;
      shockMouth.visible = true; smileMouth.visible = false;
      hairStrands.forEach((s) => { s.rotation.z *= 0.85; });
    } else if (activePose === 'wink') {
      headRotZ = -0.1;
      headRotY = 0.14;
      lEyeShut = false;
      rEyeShut = true;
      rShX = -0.35; rShZ = 1.48 + Math.sin(time * 6) * 0.14; rElbX = -0.38;
      lShX = -0.42; lShZ = -0.26; lElbX = -0.62;
      blushMat.opacity = 0.68;
      hairStrands.forEach((s) => { s.rotation.z = Math.sin(time * 2.2) * 0.03; });
    } else if (activePose === 'flip') {
      const wave = Math.sin(time * 4.2);
      headRotY = wave * 0.38;
      headRotZ = -wave * 0.15;
      lShX = -0.45; lShZ = -1.05; lElbX = -0.55;
      rShX = -0.45; rShZ = 0.65; rElbX = -0.55;
      hairStrands.forEach((s) => { s.rotation.z = -wave * 0.18; });
    } else if (activePose === 'spin') {
      lShX = -0.45; lShZ = -1.42 + Math.sin(time * 6) * 0.18; lElbX = -0.4;
      rShX = -0.45; rShZ = 1.42 - Math.sin(time * 6) * 0.18; rElbX = -0.4;
      hairStrands.forEach((s) => { s.rotation.z = 0.14; });
    } else if (activePose === 'shy') {
      headRotZ = 0.13;
      headRotY = Math.sin(time * 2.2) * 0.1;
      lEyeShut = true; rEyeShut = true;
      lShX = -0.55; lShZ = -0.32; lElbX = -0.75;
      rShX = -0.55; rShZ = 0.32; rElbX = -0.75;
      blushMat.opacity = 0.85;
      hairStrands.forEach((s) => { s.rotation.z *= 0.88; });
    } else {
      hairStrands.forEach((s) => { s.rotation.z *= 0.86; });
    }

    setEyeClosed(leftEye, lEyeShut);
    setEyeClosed(rightEye, rEyeShut);

    const k = Math.min(1, dt * 10);
    headGroup.rotation.y += (headRotY - headGroup.rotation.y) * k;
    headGroup.rotation.z += (headRotZ - headGroup.rotation.z) * k;
    leftArm.shoulder.rotation.x += (lShX - leftArm.shoulder.rotation.x) * k;
    leftArm.shoulder.rotation.z += (lShZ - leftArm.shoulder.rotation.z) * k;
    leftArm.elbow.rotation.x += (lElbX - leftArm.elbow.rotation.x) * k;
    rightArm.shoulder.rotation.x += (rShX - rightArm.shoulder.rotation.x) * k;
    rightArm.shoulder.rotation.z += (rShZ - rightArm.shoulder.rotation.z) * k;
    rightArm.elbow.rotation.x += (rElbX - rightArm.elbow.rotation.x) * k;

    for (let i = fxList.length - 1; i >= 0; i--) {
      const f = fxList[i];
      f.life -= dt;
      if (f.kind === 'snip') f.vy -= 4.2 * dt;
      f.mesh.position.x += f.vx * dt;
      f.mesh.position.y += f.vy * dt;
      f.mesh.position.z += f.vz * dt;
      f.mesh.rotation.x += 5 * dt;
      f.mesh.rotation.y += 4 * dt;
      if (f.life <= 0) {
        scene.remove(f.mesh);
        f.mesh.geometry.dispose();
        f.mesh.material.dispose();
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

  window.STH.warmup3D = function () {
    resize3D();
    renderOneFrame(0.016);
  };

  let greeted = false;
  window.STH.app.onSceneEnter('ch-2', () => {
    isActive = true;
    requestAnimationFrame(() => {
      resize3D();
      lastTs = 0;
      if (!rafId) rafId = requestAnimationFrame(animate);
    });
    if (!greeted) {
      greeted = true;
      showSpeech("Today's appointment: Financial damage. Drag to spin the chair.");
    }
  });

  window.STH.app.onSceneLeave('ch-2', () => {
    isActive = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  });
})();