/* ==========================================
   CHAPTER 2 — 3D INTERACTIVE HAIR SALON STUDIO
   Real Three.js 3D STH sitting in her chair!
   Full 360° orbit + live custom hair + 3D Pose Showcase + Polaroid Snap
   ========================================== */
(function () {
  const ch2Scene = document.getElementById('ch-2');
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
  let speechTimer = null;

  function showSpeech(text, ms = 3000) {
    if (speechTimer) clearTimeout(speechTimer);
    speechEl.textContent = text;
    speechEl.classList.add('show');
    speechTimer = setTimeout(() => speechEl.classList.remove('show'), ms);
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

  // ==========================================
  // 1. RENDERER, SCENE & LIGHTING
  // ==========================================
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x19120e);
  scene.fog = new THREE.FogExp2(0x19120e, 0.065);

  const camera = new THREE.PerspectiveCamera(37, 1, 0.1, 40);
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true // Enables Polaroid Photo Snapshot on iPhone!
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  mount.appendChild(renderer.domElement);

  function resize3D() {
    const w = mount.clientWidth || 360;
    const h = mount.clientHeight || 320;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize3D();
  window.addEventListener('resize', resize3D);

  // Luxury Warm Salon Lighting + Cool Blue Rim Light
  const hemiLight = new THREE.HemisphereLight(0xfff1dc, 0x2b2019, 0.9);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffe8c7, 1.35);
  keyLight.position.set(2.4, 4.2, 3.6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(512, 512);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0x6bb9e8, 0.9, 10);
  rimLight.position.set(-2.5, 2.4, -1.6);
  scene.add(rimLight);

  const mirrorGlow = new THREE.PointLight(0xffcb77, 1.2, 8);
  mirrorGlow.position.set(0, 2.0, -2.0);
  scene.add(mirrorGlow);

  const divaSpot = new THREE.PointLight(0xffe599, 0, 10);
  divaSpot.position.set(0, 3.2, 2.4);
  scene.add(divaSpot);

  // ==========================================
  // 2. 3D LUXURY SALON ENVIRONMENT + CHAIR
  // ==========================================
  const roomGroup = new THREE.Group();
  scene.add(roomGroup);

  // Floor
  const floor = new THREE.Mesh(
    new THREE.CylinderGeometry(5.5, 5.5, 0.1, 32),
    new THREE.MeshStandardMaterial({ color: 0x3b271a, roughness: 0.65 })
  );
  floor.position.y = -0.05;
  floor.receiveShadow = true;
  roomGroup.add(floor);

  // Back Wall
  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 6.5),
    new THREE.MeshStandardMaterial({ color: 0x2a201b, roughness: 0.9 })
  );
  wall.position.set(0, 3.0, -2.55);
  roomGroup.add(wall);

  // Glowing Backlit Arched Mirror (Inspired by STH's real salon photo!)
  const archGroup = new THREE.Group();
  archGroup.position.set(0, 1.8, -2.46);
  roomGroup.add(archGroup);

  const goldGlowMat = new THREE.MeshStandardMaterial({
    color: 0xf4c97a,
    emissive: 0xf4b95a,
    emissiveIntensity: 0.9,
    metalness: 0.5,
    roughness: 0.3
  });
  const mirrorGlassMat = new THREE.MeshStandardMaterial({
    color: 0x4b3f37,
    metalness: 0.82,
    roughness: 0.15
  });

  // Mirror inner glass
  const mirrorRect = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.0), mirrorGlassMat);
  archGroup.add(mirrorRect);
  const mirrorTop = new THREE.Mesh(new THREE.CircleGeometry(0.875, 28, 0, Math.PI), mirrorGlassMat);
  mirrorTop.position.y = 1.0;
  archGroup.add(mirrorTop);

  // Mirror glowing rim
  const rimArch = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.045, 10, 28, Math.PI), goldGlowMat);
  rimArch.position.y = 1.0;
  archGroup.add(rimArch);
  const rimLeft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.05, 0.08), goldGlowMat);
  rimLeft.position.set(-0.9, 0, 0);
  archGroup.add(rimLeft);
  const rimRight = rimLeft.clone();
  rimRight.position.x = 0.9;
  archGroup.add(rimRight);

  // Floating Shampoo Shelves (Right side)
  const shelfMat = new THREE.MeshStandardMaterial({ color: 0x221712, roughness: 0.7 });
  const bottleColors = [0xf4e8d4, 0x6bb9e8, 0xd8a657, 0xfff8eb];
  [2.55, 1.85].forEach((sy) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.06, 0.32), shelfMat);
    shelf.position.set(1.9, sy, -2.32);
    roomGroup.add(shelf);
    for (let i = 0; i < 4; i++) {
      const bottle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.065, 0.28 + (i % 2) * 0.06, 12),
        new THREE.MeshStandardMaterial({ color: bottleColors[i], roughness: 0.25 })
      );
      bottle.position.set(1.45 + i * 0.28, sy + 0.18, -2.3);
      roomGroup.add(bottle);
    }
  });

  // Mini Glowing Frosted Christmas Tree (Left side)
  const miniTree = new THREE.Group();
  miniTree.position.set(-1.75, 0.85, -2.15);
  roomGroup.add(miniTree);
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x1e4d3a, roughness: 0.8 });
  [0.52, 0.4, 0.28].forEach((r, idx) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, 0.58, 12), pineMat);
    cone.position.y = 0.35 + idx * 0.35;
    miniTree.add(cone);
  });
  const treeStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.1), goldGlowMat);
  treeStar.position.y = 1.42;
  miniTree.add(treeStar);

  // 3D Luxury Salon Chair (Swivel Base + Plush Leather + Brushed Gold Arms)
  const chairGroup = new THREE.Group();
  scene.add(chairGroup);

  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.42, metalness: 0.15 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xdba959, metalness: 0.82, roughness: 0.25 });

  const chairBase = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.08, 24), brassMat);
  chairBase.position.y = 0.04;
  chairGroup.add(chairBase);

  const chairPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.65, 16), brassMat);
  chairPole.position.y = 0.38;
  chairGroup.add(chairPole);

  // Swivel upper assembly (rotates BOTH chair AND STH together!)
  const swivelGroup = new THREE.Group();
  swivelGroup.position.y = 0.72;
  chairGroup.add(swivelGroup);

  const seatCushion = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.2, 1.05), leatherMat);
  seatCushion.castShadow = true;
  seatCushion.receiveShadow = true;
  swivelGroup.add(seatCushion);

  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.05, 0.18), leatherMat);
  chairBack.position.set(0, 0.52, -0.45);
  chairBack.rotation.x = -0.1;
  swivelGroup.add(chairBack);

  [-0.6, 0.6].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.09, 0.92), brassMat);
    arm.position.set(ax, 0.38, -0.02);
    swivelGroup.add(arm);
    const armPost = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.35, 10), brassMat);
    armPost.position.set(ax, 0.2, 0.35);
    swivelGroup.add(armPost);
  });

  // ==========================================
  // 3. 3D CUTE STYLIZED MONKEY STH (SITTING IN CHAIR!)
  // ==========================================
  const sthRoot = new THREE.Group();
  sthRoot.position.set(0, 0.12, 0.02);
  swivelGroup.add(sthRoot);

  const furMat = new THREE.MeshStandardMaterial({ color: 0x6f442c, roughness: 0.78 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4c7a6, roughness: 0.62 });
  const robeMat = new THREE.MeshStandardMaterial({ color: 0x6bb9e8, roughness: 0.38, metalness: 0.08 });
  const satinMat = new THREE.MeshStandardMaterial({ color: 0xfff3db, roughness: 0.35 });
  const blushMat = new THREE.MeshStandardMaterial({ color: 0xf07b8a, transparent: true, opacity: 0.42, roughness: 0.7 });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15 });
  const eyeIrisMat = new THREE.MeshStandardMaterial({ color: 0x261208, roughness: 0.08 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xdcc7aa, roughness: 0.75 });

  // Seated Legs + Boots
  [-0.2, 0.2].forEach((lx) => {
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.12, 0.48, 14), robeMat);
    thigh.rotation.x = Math.PI / 2;
    thigh.position.set(lx, 0.12, 0.28);
    sthRoot.add(thigh);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.08, 0.44, 12), new THREE.MeshStandardMaterial({ color: 0x2e3138, roughness: 0.75 }));
    shin.position.set(lx, -0.1, 0.52);
    sthRoot.add(shin);

    const boot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), shoeMat);
    boot.scale.set(0.95, 0.75, 1.35);
    boot.position.set(lx, -0.34, 0.58);
    sthRoot.add(boot);
  });

  // Torso (Silky Sky-Blue Luxury Salon Robe + Cream Satin Lapels)
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.48, 0.02);
  sthRoot.add(bodyGroup);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.72, 20), robeMat);
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Cream satin V-lapels + waist tie
  const lapelL = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.48, 0.06), satinMat);
  lapelL.position.set(-0.08, 0.14, 0.24);
  lapelL.rotation.z = -0.24;
  bodyGroup.add(lapelL);

  const lapelR = lapelL.clone();
  lapelR.position.x = 0.08;
  lapelR.rotation.z = 0.24;
  bodyGroup.add(lapelR);

  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.045, 10, 24), satinMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = -0.12;
  bodyGroup.add(belt);

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.2, 14), furMat);
  neck.position.y = 0.42;
  bodyGroup.add(neck);

  // Animated Left & Right Arms (Pivoted at shoulders!)
  function createArm(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.28, 0.26, 0.02);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.36, 12), robeMat);
    sleeve.position.y = -0.16;
    pivot.add(sleeve);

    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.025, 8, 16), satinMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.34;
    pivot.add(cuff);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.06, 0.22, 10), furMat);
    forearm.position.y = -0.44;
    pivot.add(forearm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), skinMat);
    hand.position.y = -0.56;
    pivot.add(hand);

    bodyGroup.add(pivot);
    return pivot;
  }

  const leftArm = createArm(-1);
  const rightArm = createArm(1);

  // Animated Curved Monkey Tail poking behind the chair!
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.08, -0.25),
    new THREE.Vector3(0.42, 0.05, -0.42),
    new THREE.Vector3(0.75, 0.35, -0.35),
    new THREE.Vector3(0.84, 0.72, -0.18),
    new THREE.Vector3(0.68, 0.84, -0.14)
  ]);
  const tailPivot = new THREE.Group();
  sthRoot.add(tailPivot);
  const tailMesh = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 24, 0.055, 10, false), furMat);
  tailPivot.add(tailMesh);
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), furMat);
  tailTip.position.set(0.68, 0.84, -0.14);
  tailPivot.add(tailTip);

  // ==========================================
  // 4. EXPRESSIVE 3D HEAD (BLINK, WINK, SHOCKED, SMIRK)
  // ==========================================
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.84, 0.05);
  bodyGroup.add(headGroup);

  // Head Base
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.47, 28, 24), furMat);
  cranium.scale.set(1.04, 0.96, 0.98);
  cranium.castShadow = true;
  headGroup.add(cranium);

  // Cute Monkey Peach Face Mask + Snout
  const upperMask = new THREE.Mesh(new THREE.SphereGeometry(0.34, 22, 18), skinMat);
  upperMask.scale.set(1.08, 0.72, 0.65);
  upperMask.position.set(0, 0.04, 0.27);
  headGroup.add(upperMask);

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.31, 24, 20), skinMat);
  snout.scale.set(1.16, 0.76, 0.72);
  snout.position.set(0, -0.15, 0.31);
  headGroup.add(snout);

  // Cute Monkey Ears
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

  // Big Glossy Eyes + Eyelids for Blinking & Winking
  function createEye(side) {
    const g = new THREE.Group();
    g.position.set(side * 0.165, 0.04, 0.44);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.108, 18, 16), eyeWhiteMat);
    sclera.scale.set(1, 1.06, 0.7);
    g.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 14), eyeIrisMat);
    iris.scale.set(1, 1.06, 0.6);
    iris.position.z = 0.045;
    g.add(iris);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), eyeWhiteMat);
    glint.position.set(0.025, 0.028, 0.088);
    g.add(glint);

    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.116, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
      skinMat
    );
    lid.scale.set(1, 1.06, 0.74);
    lid.rotation.x = -1.35; // Open by default
    g.add(lid);

    headGroup.add(g);
    return { group: g, lid };
  }

  const leftEye = createEye(-1);
  const rightEye = createEye(1);

  // Cute Nose & Rosy Cheeks
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), new THREE.MeshStandardMaterial({ color: 0xe69588, roughness: 0.45 }));
  nose.scale.set(1.25, 0.75, 0.85);
  nose.position.set(0, -0.08, 0.53);
  headGroup.add(nose);

  [-0.25, 0.25].forEach((cx) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), blushMat);
    cheek.scale.set(1.2, 0.75, 0.4);
    cheek.position.set(cx, -0.1, 0.46);
    headGroup.add(cheek);
  });

  // Mouths (Swap between Cute Smile and Shocked Open-O)
  const smileCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.14, -0.19, 0.51),
    new THREE.Vector3(0, -0.25, 0.545),
    new THREE.Vector3(0.14, -0.19, 0.51)
  );
  const smileMouth = new THREE.Mesh(
    new THREE.TubeGeometry(smileCurve, 16, 0.016, 8, false),
    new THREE.MeshStandardMaterial({ color: 0x7c3e32, roughness: 0.5 })
  );
  headGroup.add(smileMouth);

  const shockMouth = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 16, 14),
    new THREE.MeshStandardMaterial({ color: 0x451218, roughness: 0.4 })
  );
  shockMouth.scale.set(1.05, 1.25, 0.55);
  shockMouth.position.set(0, -0.22, 0.51);
  shockMouth.visible = false;
  headGroup.add(shockMouth);

  // ==========================================
  // 5. CUSTOMIZABLE 3D HAIR ENGINE (5 STYLES + 6 COLORS!)
  // ==========================================
  const hairContainer = new THREE.Group();
  headGroup.add(hairContainer);

  const HAIR_COLORS = {
    black: [0x171822],
    blue: [0x5ab8f0, 0x3b8fd4],
    pink: [0xff7eb6, 0xf25ca2],
    lavender: [0xb48cff, 0x8e66eb],
    gold: [0xf4c45c, 0xdba038],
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
      roughness: hairGlossy ? 0.16 : 0.42,
      metalness: hairGlossy ? 0.25 : 0.08
    });
  }

  function addStrand(points, radius, idx) {
    const curve = new THREE.CatmullRomCurve3(points);
    const geo = new THREE.TubeGeometry(curve, 18, radius, 10, false);
    const mesh = new THREE.Mesh(geo, makeHairMat(idx));
    mesh.castShadow = true;
    mesh.userData.baseRotZ = 0;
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

    // Scalp Hair Cap (Middle-Part Volume)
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
      // STH's iconic middle-part shoulder-length hair with softly inward-curved ends!
      const angles = [-1.45, -1.15, -0.82, -0.45, 0, 0.45, 0.82, 1.15, 1.45];
      angles.forEach((a, idx) => {
        const s = Math.sin(a);
        const c = -Math.cos(a);
        const pts = [
          new THREE.Vector3(s * 0.22, 0.43, c * 0.16),
          new THREE.Vector3(s * 0.54, 0.14, c * 0.46),
          new THREE.Vector3(s * 0.56, -0.25, c * 0.45),
          new THREE.Vector3(s * 0.44, -0.58, c * 0.36) // Soft inward curve!
        ];
        addStrand(pts, 0.115, idx);
      });
      // Soft middle-part front face-framing bangs
      [-1, 1].forEach((side, i) => {
        addStrand(
          [
            new THREE.Vector3(side * 0.05, 0.44, 0.24),
            new THREE.Vector3(side * 0.36, 0.26, 0.36),
            new THREE.Vector3(side * 0.47, -0.14, 0.26),
            new THREE.Vector3(side * 0.37, -0.46, 0.22)
          ],
          0.095,
          i + 1
        );
      });
    } else if (currentStyle === 'bob') {
      // Cute Ultra-Fluffy Chin-Length Mushroom Bob
      const angles = [-1.5, -1.15, -0.75, -0.35, 0, 0.35, 0.75, 1.15, 1.5];
      angles.forEach((a, idx) => {
        const s = Math.sin(a);
        const c = -Math.cos(a);
        addStrand(
          [
            new THREE.Vector3(s * 0.22, 0.44, c * 0.16),
            new THREE.Vector3(s * 0.62, 0.14, c * 0.52),
            new THREE.Vector3(s * 0.54, -0.22, c * 0.44)
          ],
          0.135,
          idx
        );
      });
      [-1, 1].forEach((side, i) => {
        addStrand(
          [
            new THREE.Vector3(side * 0.06, 0.45, 0.26),
            new THREE.Vector3(side * 0.44, 0.24, 0.38),
            new THREE.Vector3(side * 0.48, -0.14, 0.26)
          ],
          0.11,
          i
        );
      });
    } else if (currentStyle === 'buns') {
      // Adorable Space Twin Buns + Cute Framing Bangs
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
        addStrand(
          [
            new THREE.Vector3(side * 0.05, 0.43, 0.25),
            new THREE.Vector3(side * 0.35, 0.22, 0.38),
            new THREE.Vector3(side * 0.44, -0.12, 0.28)
          ],
          0.088,
          i + 2
        );
      });
    } else if (currentStyle === 'wavy') {
      // Glamorous Long Wavy Hair
      const angles = [-1.42, -1.08, -0.72, -0.35, 0, 0.35, 0.72, 1.08, 1.42];
      angles.forEach((a, idx) => {
        const s = Math.sin(a);
        const c = -Math.cos(a);
        const wave = (idx % 2 === 0 ? 1 : -1) * 0.08;
        addStrand(
          [
            new THREE.Vector3(s * 0.22, 0.44, c * 0.16),
            new THREE.Vector3(s * 0.56, 0.12, c * 0.48),
            new THREE.Vector3(s * 0.62 + wave, -0.3, c * 0.5),
            new THREE.Vector3(s * 0.52 - wave, -0.68, c * 0.44),
            new THREE.Vector3(s * 0.58 + wave, -0.95, c * 0.42)
          ],
          0.115,
          idx
        );
      });
      [-1, 1].forEach((side, i) => {
        addStrand(
          [
            new THREE.Vector3(side * 0.05, 0.44, 0.25),
            new THREE.Vector3(side * 0.4, 0.24, 0.36),
            new THREE.Vector3(side * 0.48, -0.25, 0.26),
            new THREE.Vector3(side * 0.42, -0.78, 0.24)
          ],
          0.095,
          i
        );
      });
    } else if (currentStyle === 'wild') {
      // Hilarious Wind-Blasted Gravity-Defying Hair!
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const dx = Math.cos(a);
        const dz = Math.sin(a) * 0.7;
        addStrand(
          [
            new THREE.Vector3(dx * 0.18, 0.36, dz * 0.18),
            new THREE.Vector3(dx * 0.58 + 0.18, 0.42 + (i % 3) * 0.12, dz * 0.4),
            new THREE.Vector3(dx * 0.85 + 0.38, 0.25 + (i % 2) * 0.25, dz * 0.45)
          ],
          0.095,
          i
        );
      }
    }
  }

  // ==========================================
  // 6. CUSTOMIZABLE 3D GLASSES & ACCESSORIES
  // ==========================================
  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.04, 0.5);
  headGroup.add(glassesGroup);

  function rebuildGlasses() {
    while (glassesGroup.children.length > 0) glassesGroup.remove(glassesGroup.children[0]);
    if (currentGlasses === 'none') return;

    const frameColor = currentGlasses === 'gold' ? 0xf4c97a : currentGlasses === 'pink' ? 0xff7eb6 : 0x101218;
    const frameMat = new THREE.MeshStandardMaterial({ color: frameColor, roughness: 0.25, metalness: 0.45 });
    const lensMat = new THREE.MeshStandardMaterial({
      color: currentGlasses === 'pink' ? 0xff9ec9 : 0xd8f3ff,
      transparent: true,
      opacity: currentGlasses === 'pink' ? 0.38 : 0.14,
      roughness: 0.05
    });

    [-0.175, 0.175].forEach((gx) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.022, 10, 24), frameMat);
      rim.scale.set(1.12, 0.94, 1);
      rim.position.x = gx;
      glassesGroup.add(rim);

      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.125, 20), lensMat);
      lens.scale.set(1.1, 0.92, 1);
      lens.position.set(gx, 0, -0.005);
      glassesGroup.add(lens);
    });

    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.028, 0.025), frameMat);
    bridge.position.y = 0.02;
    glassesGroup.add(bridge);
  }

  const extraGroup = new THREE.Group();
  headGroup.add(extraGroup);

  function rebuildExtra() {
    while (extraGroup.children.length > 0) extraGroup.remove(extraGroup.children[0]);
    if (currentExtra === 'none') return;

    if (currentExtra === 'santa') {
      const redMat = new THREE.MeshStandardMaterial({ color: 0xd93838, roughness: 0.65 });
      const fluffyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
      const brim = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.085, 12, 24), fluffyMat);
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
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), satinMat);
      g.add(knot);
      extraGroup.add(g);
    } else if (currentExtra === 'antlers') {
      const antMat = new THREE.MeshStandardMaterial({ color: 0x5c3721, roughness: 0.7 });
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.032, 8, 24, Math.PI), new THREE.MeshStandardMaterial({ color: 0xc84b4b }));
      band.position.set(0, 0.14, 0.04);
      extraGroup.add(band);

      [-1, 1].forEach((s) => {
        const main = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.44, 10), antMat);
        main.position.set(s * 0.28, 0.66, 0.04);
        main.rotation.z = -s * 0.32;
        extraGroup.add(main);

        const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.22, 8), antMat);
        branch.position.set(s * 0.38, 0.74, 0.04);
        branch.rotation.z = -s * 0.95;
        extraGroup.add(branch);
      });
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
    }
  }

  // ==========================================
  // 7. 3D FLOATING PARTICLE FX (SPARKLES, WIND, HAIR SNIPS)
  // ==========================================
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

  // Initial Build
  rebuildHair();
  rebuildGlasses();
  rebuildExtra();

  // ==========================================
  // 8. CAMERA ORBIT & ANIMATION STATE MACHINE
  // ==========================================
  let targetYaw = 0;
  let currentYaw = 0;
  let targetPitch = 0.14;
  let currentPitch = 0.14;
  let targetDist = 4.3;
  let currentDist = 4.3;
  let autoSpin = false;

  let isPoseMode = false;
  let activePose = 'idle'; // idle | blow | shock | wink | flip | spin | shy
  let actionTimer = 0;
  let time = 0;
  let nextBlink = 2.4;
  let blinkVal = 0;

  // Touch & Mouse 360° Orbit inside 3D Canvas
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
    targetYaw -= dx * 0.011;
    targetPitch = Math.max(-0.22, Math.min(0.65, targetPitch + dy * 0.006));
  });

  function stopDrag() {
    dragging = false;
  }
  mount.addEventListener('pointerup', stopDrag);
  mount.addEventListener('pointercancel', stopDrag);

  // Camera View Preset Buttons
  const camBtns = document.querySelectorAll('.cam-btn');
  camBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-cam');
      camBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      autoSpin = false;

      if (mode === 'front') { targetYaw = 0; targetPitch = 0.14; }
      else if (mode === 'side') { targetYaw = 1.25; targetPitch = 0.12; }
      else if (mode === 'back') { targetYaw = Math.PI; targetPitch = 0.15; }
      else if (mode === 'spin') { autoSpin = true; }
      window.STH.audio.play('peek');
    });
  });

  // ==========================================
  // 9. SALON TABS, CUSTOMIZATION & POSE MODE UI
  // ==========================================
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

  // Hair Style Picker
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
        signature: 'Classic STH perfection! 💇‍♀️',
        bob: 'Wait… this fluffy bob is kinda cute?!',
        buns: 'Double monkey buns unlocked! 🐵',
        wavy: 'Main character energy activated ✨',
        wild: 'WHO TURNED ON THE TORNADO?! 💨'
      };
      showSpeech(msgs[currentStyle] || 'New hairstyle!');
    });
  });

  // Hair Color Picker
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
      showSpeech(currentColor === 'rainbow' ? 'Expensive? Yes. Worth it? 100%! 🌈' : 'Ooh, love this color! ✨');
    });
  });

  // Glasses Picker
  const glassBtns = document.querySelectorAll('[data-glasses]');
  glassBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentGlasses = btn.getAttribute('data-glasses');
      glassBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      rebuildGlasses();
      window.STH.audio.play('chime');
      showSpeech(currentGlasses === 'none' ? 'Wait… I cannot see anything now 👀' : 'Stylish frames secured 😎');
    });
  });

  // Extras / Accessories Picker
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
      showSpeech(currentExtra === 'santa' ? 'Christmas Queen mode 🎅✨' : currentExtra === 'tiara' ? 'Bow down to Princess STH 👑' : 'Cute upgrade!');
    });
  });

  // Interactive Live Tools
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
        showSpeech('MY GLASSES!! TURN IT DOWN!! 💨');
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
        showSpeech('I SAID JUST A TINY TRIM!! ✂️😱');
      } else if (tool === 'shine') {
        hairGlossy = true;
        rebuildHair();
        spawn3DFx('sparkle');
        addBill(40);
        window.STH.audio.play('brush');
        showSpeech('Silky luxury shine restored! ✨');
      } else if (tool === 'random') {
        const styles = ['signature', 'bob', 'buns', 'wavy', 'wild'];
        const colors = ['black', 'blue', 'pink', 'lavender', 'gold', 'rainbow'];
        const glasses = ['black', 'gold', 'pink', 'none'];
        const extras = ['none', 'santa', 'bow', 'antlers', 'tiara'];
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
        showSpeech("Today's appointment: Total chaos! 🎲✨");
      }
    });
  });

  // DONE ✨ -> Switch to Custom 3D Pose Showcase (Keeping 100% of your custom STH!)
  const doneBtn = document.getElementById('salon-done-btn');
  const editBtn = document.getElementById('salon-edit-btn');
  const snapBtn = document.getElementById('salon-snap-btn');
  const poseBtns = document.querySelectorAll('.pose-btn');

  function setCelebrityPose(poseName) {
    activePose = poseName;
    actionTimer = 99;
    poseBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-pose') === poseName));

    if (poseName === 'wink') {
      autoSpin = false; targetYaw = 0.08; targetPitch = 0.12;
      triggerFlash(); spawn3DFx('sparkle');
      window.STH.audio.play('camera');
      showSpeech('Bad hair day? Not my problem. 😉📸');
    } else if (poseName === 'flip') {
      autoSpin = false; targetYaw = -0.25; targetPitch = 0.14;
      spawn3DFx('sparkle');
      window.STH.audio.play('brush');
      showSpeech('Slow-mo shampoo commercial moment 💁‍♀️✨');
    } else if (poseName === 'spin') {
      autoSpin = true;
      spawn3DFx('sparkle');
      window.STH.audio.play('chime');
      showSpeech('Look at it from EVERY angle! 💃');
    } else if (poseName === 'shy') {
      autoSpin = false; targetYaw = 0; targetPitch = 0.16;
      window.STH.audio.play('peek');
      showSpeech('Okay stop staring… I know I look good 🙈');
    }
  }

  doneBtn.addEventListener('click', () => {
    isPoseMode = true;
    dock.classList.add('pose-mode');
    targetDist = 3.55;
    divaSpot.intensity = 1.6;
    setCelebrityPose('wink');
  });

  editBtn.addEventListener('click', () => {
    isPoseMode = false;
    dock.classList.remove('pose-mode');
    autoSpin = false;
    targetDist = 4.3;
    divaSpot.intensity = 0;
    activePose = 'idle';
    swivelGroup.rotation.y = 0;
    showSpeech('Back to the chair! Change anything you want 💇‍♀️');
  });

  poseBtns.forEach((btn) => {
    btn.addEventListener('click', () => setCelebrityPose(btn.getAttribute('data-pose')));
  });

  // Polaroid Snapshot of Custom 3D STH!
  snapBtn.addEventListener('click', () => {
    triggerFlash();
    window.STH.audio.play('camera');
    renderer.render(scene, camera);
    try {
      polaroidImg.src = renderer.domElement.toDataURL('image/png');
      polaroidCaption.textContent = `STH's VIP Makeover • Bill: $${billTotal} 💅✨`;
      polaroidModal.classList.add('open');
    } catch (e) {
      showSpeech('Photo snapped! 📸');
    }
  });

  // ==========================================
  // 10. 60FPS ANIMATION LOOP (AUTO-PAUSES OFF-SCREEN!)
  // ==========================================
  let isVisible = false;
  let rafId = null;
  let lastTs = 0;

  function animate(ts) {
    if (!isVisible) {
      rafId = null;
      return;
    }

    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    time += dt;

    if (!isPoseMode && actionTimer > 0) {
      actionTimer -= dt;
      if (actionTimer <= 0) activePose = 'idle';
    }

    // Smooth camera orbit
    if (autoSpin) targetYaw += dt * 1.1;
    currentYaw += (targetYaw - currentYaw) * Math.min(1, dt * 8);
    currentPitch += (targetPitch - currentPitch) * Math.min(1, dt * 8);
    currentDist += (targetDist - currentDist) * Math.min(1, dt * 7);

    const lookY = 1.55;
    camera.position.set(
      Math.sin(currentYaw) * Math.cos(currentPitch) * currentDist,
      lookY + Math.sin(currentPitch) * currentDist,
      Math.cos(currentYaw) * Math.cos(currentPitch) * currentDist
    );
    camera.lookAt(0, lookY, 0);

    // Living Breathing + Wagging Tail
    bodyGroup.position.y = 0.48 + Math.sin(time * 2.5) * 0.014;
    tailPivot.rotation.z = Math.sin(time * 3.4) * 0.14;
    tailPivot.rotation.y = Math.cos(time * 2.2) * 0.1;

    // Natural Eye Blinking
    nextBlink -= dt;
    if (nextBlink <= 0) {
      blinkVal = 1;
      nextBlink = 2.4 + Math.random() * 2.6;
    }
    blinkVal = Math.max(0, blinkVal - dt * 7);
    const blinkRot = -1.35 + blinkVal * 1.35;

    // Reset default facial/arm targets
    let headRotY = Math.sin(time * 1.1) * 0.07;
    let headRotZ = Math.sin(time * 1.5) * 0.03;
    let lArmX = -0.55, lArmZ = 0.22;
    let rArmX = -0.55, rArmZ = -0.22;
    let lLid = blinkRot, rLid = blinkRot;
    shockMouth.visible = false;
    smileMouth.visible = true;
    blushMat.opacity = 0.42;

    if (activePose === 'blow') {
      headRotZ = 0.14 + Math.sin(time * 28) * 0.04;
      rArmX = -2.25; rArmZ = -0.25; // Holding glasses!
      shockMouth.visible = true; smileMouth.visible = false;
      hairStrands.forEach((s) => {
        s.rotation.z = 0.28 + Math.sin(time * 24 + (s.userData.phase || 0)) * 0.1;
      });
    } else if (activePose === 'shock') {
      headRotZ = Math.sin(time * 20) * 0.06;
      lArmX = -2.3; lArmZ = 0.45;
      rArmX = -2.3; rArmZ = -0.45;
      shockMouth.visible = true; smileMouth.visible = false;
      hairStrands.forEach((s) => { s.rotation.z *= 0.85; });
    } else if (activePose === 'wink') {
      headRotZ = -0.14;
      headRotY = 0.16;
      rLid = 0.05; // Cheeky Wink!
      lArmX = -2.35; lArmZ = 0.42; // Peace / Diva hand up!
      rArmX = -2.1; rArmZ = -0.22; // Touching glasses!
      blushMat.opacity = 0.65;
      hairStrands.forEach((s) => { s.rotation.z = Math.sin(time * 2.2) * 0.03; });
    } else if (activePose === 'flip') {
      const wave = Math.sin(time * 4.5);
      headRotY = wave * 0.42;
      headRotZ = -wave * 0.18;
      lArmX = -1.9; lArmZ = 0.5;
      rArmX = -0.7; rArmZ = -0.4;
      hairStrands.forEach((s) => { s.rotation.z = -wave * 0.2; });
    } else if (activePose === 'spin') {
      swivelGroup.rotation.y += dt * 1.4;
      lArmX = -2.2 + Math.sin(time * 6) * 0.25; lArmZ = 0.55;
      rArmX = -2.2 - Math.sin(time * 6) * 0.25; rArmZ = -0.55;
      hairStrands.forEach((s) => { s.rotation.z = 0.14; });
    } else if (activePose === 'shy') {
      headRotZ = 0.16;
      headRotY = Math.sin(time * 2) * 0.12;
      lArmX = -1.55; lArmZ = -0.18;
      rArmX = -1.55; rArmZ = 0.18;
      blushMat.opacity = 0.85;
      hairStrands.forEach((s) => { s.rotation.z *= 0.88; });
    } else {
      swivelGroup.rotation.y *= 0.9;
      hairStrands.forEach((s) => { s.rotation.z *= 0.86; });
    }

    // Smoothly interpolate head, arms & eyelids
    const k = Math.min(1, dt * 10);
    headGroup.rotation.y += (headRotY - headGroup.rotation.y) * k;
    headGroup.rotation.z += (headRotZ - headGroup.rotation.z) * k;
    leftArm.rotation.x += (lArmX - leftArm.rotation.x) * k;
    leftArm.rotation.z += (lArmZ - leftArm.rotation.z) * k;
    rightArm.rotation.x += (rArmX - rightArm.rotation.x) * k;
    rightArm.rotation.z += (rArmZ - rightArm.rotation.z) * k;
    leftEye.lid.rotation.x += (lLid - leftEye.lid.rotation.x) * Math.min(1, dt * 18);
    rightEye.lid.rotation.x += (rLid - rightEye.lid.rotation.x) * Math.min(1, dt * 18);

    // Update 3D FX particles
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
    rafId = requestAnimationFrame(animate);
  }

  let greeted = false;
  const visObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          resize3D();
          lastTs = 0;
          if (!rafId) rafId = requestAnimationFrame(animate);
          if (!greeted) {
            greeted = true;
            setTimeout(() => showSpeech("Today's appointment: Financial damage. Drag me to look around! 💇‍♀️", 3400), 400);
          }
        }
      });
    },
    { threshold: 0.15 }
  );
  visObserver.observe(ch2Scene);
})();