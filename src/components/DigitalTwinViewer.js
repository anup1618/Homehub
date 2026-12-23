import * as THREE from 'three';

const LIGHTING_PRESETS = {
  day: {
    bg: 0x1a1917,
    fogColor: 0x1a1917,
    fogDensity: 0.022,
    hemiSky: 0xfff7ea,
    hemiGround: 0x2c2822,
    hemiIntensity: 0.95,
    sunColor: 0xfff1d6,
    sunIntensity: 2.3,
    sunPos: [14, 18, 12],
    fillColor: 0xbcd0e0,
    fillIntensity: 0.55,
    interiorEmissive: 0.25,
    bollardIntensity: 0.15
  },
  dusk: {
    bg: 0x141210,
    fogColor: 0x16120f,
    fogDensity: 0.028,
    hemiSky: 0xc99662,
    hemiGround: 0x1a1614,
    hemiIntensity: 0.6,
    sunColor: 0xffa861,
    sunIntensity: 1.9,
    sunPos: [-16, 7, 10],
    fillColor: 0x4c627a,
    fillIntensity: 0.7,
    interiorEmissive: 1.1,
    bollardIntensity: 1.1
  },
  night: {
    bg: 0x0c0b0a,
    fogColor: 0x0c0b0a,
    fogDensity: 0.032,
    hemiSky: 0x3b4859,
    hemiGround: 0x0e0d0c,
    hemiIntensity: 0.42,
    sunColor: 0x9ab4d6,
    sunIntensity: 0.65,
    sunPos: [10, 16, -12],
    fillColor: 0x28323e,
    fillIntensity: 0.4,
    interiorEmissive: 1.85,
    bollardIntensity: 2.0
  }
};

const CAMERA_PRESETS = {
  hero: { rotY: 0.58, rotX: 0.26, dist: 18.5 },
  aerial: { rotY: 0.72, rotX: 0.78, dist: 21.0 },
  pool: { rotY: -0.52, rotX: 0.18, dist: 15.5 },
  rear: { rotY: 3.1, rotX: 0.28, dist: 18.5 }
};

function createBox(w, h, d, mat, x, y, z, cast = true, receive = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

/**
 * Architectural 3D residence viewer built with Three.js.
 * Supports lighting modes (day/dusk/night), exploded floor layers,
 * camera presets, CAD wireframe mode, and interactive hotspot selection.
 */
export function createDigitalTwinViewer(containerElement, options = {}) {
  if (!containerElement) return null;

  const compact = Boolean(options.compact);
  const initialMode = options.lighting || 'dusk';
  const onHotspotSelect = typeof options.onHotspotSelect === 'function' ? options.onHotspotSelect : null;

  const width = containerElement.clientWidth || 800;
  const height = containerElement.clientHeight || (compact ? 360 : 520);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(LIGHTING_PRESETS[initialMode].fogColor, LIGHTING_PRESETS[initialMode].fogDensity);

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 200);
  camera.position.set(0, 5.2, 18.5);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  containerElement.replaceChildren(renderer.domElement);

  const rootGroup = new THREE.Group();
  rootGroup.position.y = -1.6;
  scene.add(rootGroup);

  // Architectural PBR material palette
  const limestoneMat = new THREE.MeshStandardMaterial({ color: 0xd9d1c5, roughness: 0.78, metalness: 0.04 });
  const warmConcreteMat = new THREE.MeshStandardMaterial({ color: 0x3b3732, roughness: 0.85, metalness: 0.05 });
  const darkSlateMat = new THREE.MeshStandardMaterial({ color: 0x1d1b19, roughness: 0.72, metalness: 0.12 });
  const walnutMat = new THREE.MeshStandardMaterial({ color: 0x5c432c, roughness: 0.62, metalness: 0.05 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xc6a56e, roughness: 0.3, metalness: 0.85 });
  const mullionMat = new THREE.MeshStandardMaterial({ color: 0x171514, roughness: 0.35, metalness: 0.7 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x262d33,
    roughness: 0.08,
    metalness: 0.1,
    transparent: true,
    opacity: 0.42,
    reflectivity: 0.9
  });
  const interiorGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffe4b8,
    emissive: 0xffb869,
    emissiveIntensity: LIGHTING_PRESETS[initialMode].interiorEmissive,
    roughness: 0.9
  });
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x2a4e56,
    roughness: 0.08,
    metalness: 0.25,
    transparent: true,
    opacity: 0.86
  });
  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x3e5240, roughness: 0.92, metalness: 0.0 });
  const solarMat = new THREE.MeshStandardMaterial({ color: 0x1a222b, roughness: 0.22, metalness: 0.65 });
  const wireframeMat = new THREE.MeshBasicMaterial({ color: 0xc6a56e, wireframe: true, transparent: true, opacity: 0.38 });
  const solidMaterials = [limestoneMat, warmConcreteMat, darkSlateMat, walnutMat, glassMat, interiorGlowMat, waterMat, foliageMat, solarMat];

  // Site / landscaped terrace base
  const siteGroup = new THREE.Group();
  rootGroup.add(siteGroup);

  siteGroup.add(createBox(18, 0.55, 14, darkSlateMat, 0, -0.28, 0, false, true));
  siteGroup.add(createBox(15.6, 0.32, 11.4, warmConcreteMat, -0.3, 0.16, 0.2, false, true));

  // Stepping stone path along front
  for (let i = 0; i < 4; i++) {
    siteGroup.add(createBox(1.5, 0.08, 0.85, limestoneMat, -4.8 + i * 1.9, 0.34, 4.3, false, true));
  }

  // Subtle architectural datum grid underneath
  const grid = new THREE.GridHelper(28, 28, 0x4f4331, 0x23201c);
  grid.position.y = -0.55;
  siteGroup.add(grid);

  // Subtle warm garden bollards
  const bollardLights = [];
  const bollardCoords = [[-5.6, 4.8], [-2.2, 4.8], [1.4, 4.8], [6.4, 4.1], [6.4, 0.4]];
  bollardCoords.forEach(([bx, bz]) => {
    siteGroup.add(createBox(0.12, 0.55, 0.12, mullionMat, bx, 0.55, bz));
    const cap = createBox(0.14, 0.12, 0.14, brassMat, bx, 0.85, bz, false, false);
    siteGroup.add(cap);
    const l = new THREE.PointLight(0xffcb80, LIGHTING_PRESETS[initialMode].bollardIntensity, 4.2);
    l.position.set(bx, 1.0, bz);
    siteGroup.add(l);
    bollardLights.push(l);
  });

  // Minimalist cypress / olive trees
  function addTree(x, z, scale = 1) {
    const t = new THREE.Group();
    t.position.set(x, 0.32, z);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * scale, 0.16 * scale, 1.4 * scale, 7), walnutMat);
    trunk.position.y = 0.7 * scale;
    trunk.castShadow = true;
    t.add(trunk);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95 * scale, 1), foliageMat);
    crown.position.y = 1.9 * scale;
    crown.scale.set(0.9, 1.25, 0.9);
    crown.castShadow = true;
    crown.receiveShadow = true;
    t.add(crown);
    siteGroup.add(t);
  }
  addTree(-7.2, -3.5, 1.15);
  addTree(-6.7, 1.6, 0.9);
  addTree(6.8, -3.8, 1.05);
  addTree(-2.8, -5.2, 0.85);

  // ---------------- LEVEL 1: Living Pavilion & Pool ----------------
  const level1Group = new THREE.Group();
  rootGroup.add(level1Group);

  // Main structural plinth & back limestone wall
  level1Group.add(createBox(8.6, 0.25, 6.2, limestoneMat, -1.6, 0.44, -0.4));
  level1Group.add(createBox(8.6, 2.75, 0.36, limestoneMat, -1.6, 1.92, -3.32));
  level1Group.add(createBox(0.36, 2.75, 6.2, warmConcreteMat, -5.72, 1.92, -0.4));

  // Interior warm illuminated volume
  level1Group.add(createBox(6.8, 2.35, 4.4, interiorGlowMat, -1.8, 1.72, -0.7, false, false));

  // Walnut feature slats on left wing
  for (let i = 0; i < 6; i++) {
    level1Group.add(createBox(0.14, 2.72, 0.38, walnutMat, -5.1 + i * 0.42, 1.92, 2.52));
  }

  // Floor-to-ceiling glazing & thin mullions
  level1Group.add(createBox(5.6, 2.65, 0.1, glassMat, -0.2, 1.88, 2.55, false, false));
  level1Group.add(createBox(0.1, 2.65, 5.6, glassMat, 2.6, 1.88, -0.3, false, false));
  for (let x = -2.9; x <= 2.6; x += 1.38) {
    level1Group.add(createBox(0.08, 2.75, 0.16, mullionMat, x, 1.92, 2.56));
  }
  for (let z = -3.0; z <= 2.4; z += 1.8) {
    level1Group.add(createBox(0.16, 2.75, 0.08, mullionMat, 2.62, 1.92, z));
  }

  // Brass entry overhang detail
  level1Group.add(createBox(9.2, 0.12, 0.12, brassMat, -1.4, 3.22, 2.95, false, false));

  // Infinity pool deck + animated water surface
  level1Group.add(createBox(5.1, 0.45, 4.2, limestoneMat, 4.65, 0.42, 1.35));
  const poolWater = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.16, 3.6), waterMat);
  poolWater.position.set(4.65, 0.62, 1.35);
  poolWater.receiveShadow = true;
  level1Group.add(poolWater);

  // Subtle brass pool coping edge
  level1Group.add(createBox(4.6, 0.06, 0.08, brassMat, 4.65, 0.69, 3.2, false, false));

  // Poolside loungers
  [3.6, 5.2].forEach(lx => {
    level1Group.add(createBox(0.65, 0.18, 1.5, walnutMat, lx, 0.72, -1.65));
    level1Group.add(createBox(0.6, 0.12, 0.55, limestoneMat, lx, 0.88, -2.08));
  });

  // ---------------- LEVEL 2: Cantilevered Primary Suite ----------------
  const level2Group = new THREE.Group();
  rootGroup.add(level2Group);

  // Cantilevered concrete slab
  level2Group.add(createBox(10.4, 0.34, 6.4, limestoneMat, 0.4, 3.45, -0.35));
  level2Group.add(createBox(10.5, 0.08, 0.1, brassMat, 0.4, 3.3, 2.86, false, false));

  // Recessed warm interior core + exterior side walls
  level2Group.add(createBox(8.2, 2.25, 4.5, interiorGlowMat, 0.4, 4.72, -0.5, false, false));
  level2Group.add(createBox(9.2, 2.55, 0.32, darkSlateMat, 0.4, 4.88, -3.12));
  level2Group.add(createBox(0.32, 2.55, 5.6, warmConcreteMat, -4.15, 4.88, -0.35));
  level2Group.add(createBox(0.32, 2.55, 3.6, walnutMat, 4.95, 4.88, -1.35));

  // Panoramic glazing + brass fins
  level2Group.add(createBox(8.9, 2.45, 0.1, glassMat, 0.4, 4.85, 2.15, false, false));
  level2Group.add(createBox(0.1, 2.45, 2.1, glassMat, 4.95, 4.85, 1.15, false, false));
  for (let x = -3.8; x <= 4.7; x += 1.7) {
    level2Group.add(createBox(0.08, 2.5, 0.18, mullionMat, x, 4.86, 2.18));
  }

  // Front glass terrace balustrade
  level2Group.add(createBox(10.2, 0.65, 0.06, glassMat, 0.4, 3.94, 2.75, false, false));
  level2Group.add(createBox(10.25, 0.05, 0.08, brassMat, 0.4, 4.28, 2.75, false, false));

  // ---------------- LEVEL 3: Rooftop Pergola & Solar Array ----------------
  const level3Group = new THREE.Group();
  rootGroup.add(level3Group);

  // Roof deck slab
  level3Group.add(createBox(10.6, 0.32, 6.6, limestoneMat, 0.4, 6.28, -0.35));
  level3Group.add(createBox(10.65, 0.06, 0.1, brassMat, 0.4, 6.46, 2.95, false, false));

  // Architectural louvered pergola on right side
  const pCols = [[1.2, -2.0], [4.9, -2.0], [1.2, 1.8], [4.9, 1.8]];
  pCols.forEach(([px, pz]) => {
    level3Group.add(createBox(0.16, 1.9, 0.16, mullionMat, px, 7.35, pz));
  });
  level3Group.add(createBox(4.0, 0.14, 4.1, darkSlateMat, 3.05, 8.32, -0.1));
  for (let z = -1.9; z <= 1.7; z += 0.45) {
    level3Group.add(createBox(3.8, 0.08, 0.12, walnutMat, 3.05, 8.32, z, true, false));
  }

  // Tilted rooftop solar array on left wing
  for (let i = 0; i < 3; i++) {
    const panel = createBox(3.2, 0.08, 1.15, solarMat, -2.3, 6.82, -1.8 + i * 1.45);
    panel.rotation.x = 0.24;
    level3Group.add(panel);
    const frame = createBox(3.26, 0.04, 1.2, brassMat, -2.3, 6.79, -1.8 + i * 1.45, false, false);
    frame.rotation.x = 0.24;
    level3Group.add(frame);
  }

  // Optional CAD wireframe overlay clones (hidden until wireframe mode enabled)
  const wireframeGroup = new THREE.Group();
  wireframeGroup.visible = false;
  rootGroup.add(wireframeGroup);
  const wfBoxes = [
    [8.6, 2.8, 6.2, -1.6, 1.92, -0.4],
    [5.1, 0.45, 4.2, 4.65, 0.42, 1.35],
    [10.4, 2.6, 6.4, 0.4, 4.78, -0.35],
    [4.0, 1.9, 4.1, 3.05, 7.35, -0.1]
  ];
  wfBoxes.forEach(([w, h, d, x, y, z]) => {
    wireframeGroup.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wireframeMat).translateX(x).translateY(y).translateZ(z));
  });

  // ---------------- Interactive Brass Hotspot Markers ----------------
  const hotspots = [
    { id: 'pool', name: 'Infinity Lap Pool', pos: new THREE.Vector3(4.65, 1.3, 1.35), parent: level1Group, stat: '82 F · Ozone filtration · 140 GPM' },
    { id: 'salon', name: 'Grand Salon', pos: new THREE.Vector3(-1.4, 2.1, 2.85), parent: level1Group, stat: '71.4 F · Humidity 42% · Acoustic glass' },
    { id: 'primary', name: 'Cantilevered Primary Suite', pos: new THREE.Vector3(0.4, 4.9, 2.45), parent: level2Group, stat: '22 dB quiet · Floor-to-ceiling glazing' },
    { id: 'solar', name: 'Solar Array & Pergola', pos: new THREE.Vector3(-2.3, 7.4, -0.35), parent: level3Group, stat: '14.2 kW peak · A+ envelope rating' }
  ];

  const hotspotMeshes = [];
  const hotspotRings = [];
  hotspots.forEach(h => {
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 18, 18),
      new THREE.MeshBasicMaterial({ color: 0xd7ba87 })
    );
    dot.position.copy(h.pos);
    dot.userData = h;
    h.parent.add(dot);
    hotspotMeshes.push(dot);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.3, 0.38, 28),
      new THREE.MeshBasicMaterial({ color: 0xc6a56e, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
    );
    ring.position.copy(h.pos);
    ring.lookAt(0, 6, 18);
    h.parent.add(ring);
    hotspotRings.push(ring);
  });

  // ---------------- Studio Lighting ----------------
  const hemiLight = new THREE.HemisphereLight(
    LIGHTING_PRESETS[initialMode].hemiSky,
    LIGHTING_PRESETS[initialMode].hemiGround,
    LIGHTING_PRESETS[initialMode].hemiIntensity
  );
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(
    LIGHTING_PRESETS[initialMode].sunColor,
    LIGHTING_PRESETS[initialMode].sunIntensity
  );
  sunLight.position.set(...LIGHTING_PRESETS[initialMode].sunPos);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 55;
  sunLight.shadow.camera.left = -14;
  sunLight.shadow.camera.right = 14;
  sunLight.shadow.camera.top = 14;
  sunLight.shadow.camera.bottom = -14;
  sunLight.shadow.bias = -0.0008;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(
    LIGHTING_PRESETS[initialMode].fillColor,
    LIGHTING_PRESETS[initialMode].fillIntensity
  );
  fillLight.position.set(-12, 8, -10);
  scene.add(fillLight);

  camera.lookAt(0, 2.2, 0);

  // ---------------- Interaction & Smooth Camera ----------------
  let isDragging = false;
  let prevX = 0;
  let prevY = 0;
  let targetRotY = CAMERA_PRESETS.hero.rotY;
  let targetRotX = CAMERA_PRESETS.hero.rotX;
  let targetDist = compact ? 20.5 : CAMERA_PRESETS.hero.dist;
  let currentRotY = targetRotY;
  let currentRotX = targetRotX;
  let currentDist = targetDist;
  let autoRotate = true;
  let exploded = false;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const dom = renderer.domElement;
  dom.style.cursor = 'grab';

  let pointerDownTime = 0;
  const onPointerDown = e => {
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
    pointerDownTime = performance.now();
    dom.style.cursor = 'grabbing';
  };

  const onPointerMove = e => {
    if (!isDragging) return;
    const dx = e.clientX - prevX;
    const dy = e.clientY - prevY;
    prevX = e.clientX;
    prevY = e.clientY;
    targetRotY += dx * 0.0075;
    targetRotX = Math.max(0.06, Math.min(1.05, targetRotX + dy * 0.006));
  };

  const onPointerUp = e => {
    isDragging = false;
    dom.style.cursor = 'grab';
    if (performance.now() - pointerDownTime < 220 && onHotspotSelect) {
      const rect = dom.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hotspotMeshes, false);
      if (hits.length > 0) {
        onHotspotSelect(hits[0].object.userData);
      }
    }
  };

  const onWheel = e => {
    e.preventDefault();
    targetDist = Math.max(10.5, Math.min(30, targetDist + e.deltaY * 0.014));
  };

  const onResize = () => {
    const w = containerElement.clientWidth || 800;
    const h = containerElement.clientHeight || (compact ? 360 : 520);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };

  dom.addEventListener('pointerdown', onPointerDown);
  dom.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('resize', onResize);

  const clock = new THREE.Clock();
  let animId;

  function animate() {
    animId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    if (!isDragging && autoRotate) {
      targetRotY += 0.0022;
    }

    currentRotY += (targetRotY - currentRotY) * 0.07;
    currentRotX += (targetRotX - currentRotX) * 0.07;
    currentDist += (targetDist - currentDist) * 0.08;

    rootGroup.rotation.y = currentRotY;
    rootGroup.rotation.x = currentRotX;
    camera.position.z = currentDist;
    camera.position.y = 4.6 + currentDist * 0.06;
    camera.lookAt(0, exploded ? 2.8 : 1.7, 0);

    // Smooth exploded floor separation
    const l2TargetY = exploded ? 2.4 : 0;
    const l3TargetY = exploded ? 4.8 : 0;
    level2Group.position.y += (l2TargetY - level2Group.position.y) * 0.08;
    level3Group.position.y += (l3TargetY - level3Group.position.y) * 0.08;

    // Gentle pool surface shimmer
    poolWater.position.y = 0.61 + Math.sin(t * 2.1) * 0.015;

    // Subtle hotspot ring breathe
    hotspotRings.forEach((ring, idx) => {
      const s = 1 + 0.22 * Math.sin(t * 2.8 + idx * 1.1);
      ring.scale.set(s, s, s);
      ring.material.opacity = 0.45 + 0.3 * Math.cos(t * 2.8 + idx);
    });

    renderer.render(scene, camera);
  }

  animate();

  return {
    setFloorFocus(floor) {
      level1Group.visible = true;
      level2Group.visible = floor !== 'ground';
      level3Group.visible = floor === 'all' || floor === 'rooftop';
    },
    setExploded(enabled) {
      exploded = Boolean(enabled);
    },
    setLighting(mode) {
      const p = LIGHTING_PRESETS[mode] || LIGHTING_PRESETS.dusk;
      scene.fog.color.setHex(p.fogColor);
      scene.fog.density = p.fogDensity;
      hemiLight.color.setHex(p.hemiSky);
      hemiLight.groundColor.setHex(p.hemiGround);
      hemiLight.intensity = p.hemiIntensity;
      sunLight.color.setHex(p.sunColor);
      sunLight.intensity = p.sunIntensity;
      sunLight.position.set(...p.sunPos);
      fillLight.color.setHex(p.fillColor);
      fillLight.intensity = p.fillIntensity;
      interiorGlowMat.emissiveIntensity = p.interiorEmissive;
      bollardLights.forEach(l => { l.intensity = p.bollardIntensity; });
    },
    setCameraPreset(preset) {
      const c = CAMERA_PRESETS[preset];
      if (!c) return;
      autoRotate = false;
      targetRotY = c.rotY;
      targetRotX = c.rotX;
      targetDist = c.dist;
    },
    setAutoRotate(enabled) {
      autoRotate = Boolean(enabled);
    },
    toggleWireframe(wireframeOnly) {
      const on = Boolean(wireframeOnly);
      wireframeGroup.visible = on;
      solidMaterials.forEach(m => {
        m.wireframe = on && m !== glassMat;
      });
    },
    destroy() {
      cancelAnimationFrame(animId);
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    }
  };
}
