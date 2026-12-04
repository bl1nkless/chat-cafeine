// Chat Caféiné — Studio 3D procédural interactif (Three.js auto-hébergé, chargement paresseux, 4 parfums en temps réel).
(() => {
  const stage = document.querySelector('[data-cake-3d]');
  if (!stage) return;

  const PRESETS = {
    armstrong: {
      model: 'armstrong',
      name: 'Armstrong Chocolat 70 %',
      sponge: 0x3f2114,
      cream: 0x5c3420,
      glaze: 0x261108,
      rosette: 0xf4e3cc,
      berry: 0x7e1d26,
      crumb: 0xc9965b,
      leaf: 0x5d7640,
      stand: 0xfaf2e8,
    },
    marta: {
      model: 'marta',
      name: 'Marta Pistache & Framboise',
      sponge: 0xe8c48d,
      cream: 0xfdf4e7,
      glaze: 0x8ea667,
      rosette: 0xfff9f0,
      berry: 0xc92c46,
      crumb: 0x6f874a,
      leaf: 0x5a773e,
      stand: 0xfbf5ec,
    },
    medoviks: {
      model: 'medoviks',
      name: 'Médovik Miel & Vanille',
      sponge: 0xc27b3c,
      cream: 0xfff4e0,
      glaze: 0xd9984a,
      rosette: 0xfff8ec,
      berry: 0xb93c35,
      crumb: 0xb36a2c,
      leaf: 0x667f45,
      stand: 0xfaf2e8,
    },
    monastere: {
      model: 'monastere',
      name: 'Le Monastère Griottes',
      sponge: 0xdfb882,
      cream: 0xfffaf2,
      glaze: 0xf6eee3,
      rosette: 0xffffff,
      berry: 0x8a1728,
      crumb: 0xf2e8da,
      leaf: 0x5c7740,
      stand: 0xf7eee2,
    },
  };

  let activeKey = 'marta';
  const orderBtn = stage.querySelector('[data-cake3d-order]');
  const labelEl = stage.querySelector('[data-cake3d-label]');
  const pills = [...stage.querySelectorAll('[data-cake3d-preset]')];

  function updateUI(key) {
    activeKey = PRESETS[key] ? key : 'marta';
    const pr = PRESETS[activeKey];
    pills.forEach((b) => {
      const on = b.dataset.cake3dPreset === activeKey;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (labelEl) labelEl.textContent = pr.name;
    if (orderBtn) orderBtn.dataset.openCakeCfg = pr.model;
  }

  let applyPresetColors = () => {};
  pills.forEach((b) => b.addEventListener('click', () => {
    updateUI(b.dataset.cake3dPreset);
    applyPresetColors(PRESETS[activeKey]);
  }));
  updateUI(activeKey);

  // Respecte prefers-reduced-motion et charge Three.js uniquement quand le studio approche du viewport.
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const host = stage.querySelector('[data-cake3d-canvas]');
  if (!host) return;

  let started = false;
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((ents) => {
        if (ents.some((e) => e.isIntersecting)) {
          io.disconnect();
          boot();
        }
      }, { rootMargin: '240px 0px' })
    : null;
  if (io) io.observe(stage); else boot();

  async function boot() {
    if (started) return;
    started = true;
    let THREE;
    try {
      THREE = await import('/js/vendor/three.module.min.js');
    } catch {
      return; // Fallback SVG déjà visible
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const w = host.clientWidth || 340;
    const h = host.clientHeight || 300;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.className = 'cake3d__gl';
    renderer.domElement.setAttribute('aria-hidden', 'true');

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 40);
    camera.position.set(0, 3.05, 6.2);
    camera.lookAt(0, 0.35, 0);

    // Éclairage studio pâtisserie (chaud + rim doux + rebond)
    scene.add(new THREE.HemisphereLight(0xfff7ec, 0xc9a37d, 1.05));
    const key = new THREE.DirectionalLight(0xfff4e0, 2.2);
    key.position.set(4.2, 6.8, 4.4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 18;
    key.shadow.camera.left = -3.2;
    key.shadow.camera.right = 3.2;
    key.shadow.camera.top = 3.2;
    key.shadow.camera.bottom = -3.2;
    key.shadow.bias = -0.0005;
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xffe0c4, 0.9);
    rim.position.set(-4.5, 3.5, -3.5);
    scene.add(rim);

    const fill = new THREE.PointLight(0xffcb9a, 0.7, 12);
    fill.position.set(-2.2, 1.6, 3.2);
    scene.add(fill);

    // Texture procédurale de mie de biscuit (CanvasTexture légère, zéro image externe)
    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = 128; bumpCanvas.height = 128;
    const bctx = bumpCanvas.getContext('2d');
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 1600; i++) {
      const v = 90 + Math.floor(Math.random() * 85);
      bctx.fillStyle = `rgb(${v},${v},${v})`;
      bctx.fillRect(Math.random() * 128, Math.random() * 128, 2 + Math.random() * 2, 2 + Math.random() * 2);
    }
    const crumbTex = new THREE.CanvasTexture(bumpCanvas);
    crumbTex.wrapS = crumbTex.wrapT = THREE.RepeatWrapping;
    crumbTex.repeat.set(4, 2);

    // Matériaux PBR
    const pr0 = PRESETS[activeKey];
    const mats = {
      stand: new THREE.MeshPhysicalMaterial({ color: pr0.stand, roughness: 0.16, metalness: 0.04, clearcoat: 0.85, clearcoatRoughness: 0.14 }),
      sponge: new THREE.MeshStandardMaterial({ color: pr0.sponge, roughness: 0.82, bumpMap: crumbTex, bumpScale: 0.035 }),
      cream: new THREE.MeshPhysicalMaterial({ color: pr0.cream, roughness: 0.42, clearcoat: 0.18, sheen: 0.4, sheenColor: new THREE.Color(0xfff5e6) }),
      glaze: new THREE.MeshPhysicalMaterial({ color: pr0.glaze, roughness: 0.14, metalness: 0.03, clearcoat: 1.0, clearcoatRoughness: 0.08 }),
      rosette: new THREE.MeshPhysicalMaterial({ color: pr0.rosette, roughness: 0.36, clearcoat: 0.22 }),
      berry: new THREE.MeshPhysicalMaterial({ color: pr0.berry, roughness: 0.18, clearcoat: 0.95, clearcoatRoughness: 0.1 }),
      crumb: new THREE.MeshStandardMaterial({ color: pr0.crumb, roughness: 0.88 }),
      leaf: new THREE.MeshStandardMaterial({ color: pr0.leaf, roughness: 0.55, side: THREE.DoubleSide }),
    };

    const root = new THREE.Group();
    scene.add(root);

    // Sol d'ombre douce sous le présentoir
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 9),
      new THREE.ShadowMaterial({ opacity: 0.16 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.96;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // 1. Présentoir en porcelaine sur pied (LatheGeometry)
    const standPts = [
      new THREE.Vector2(0.0, -0.95),
      new THREE.Vector2(0.92, -0.95),
      new THREE.Vector2(0.95, -0.88),
      new THREE.Vector2(0.52, -0.78),
      new THREE.Vector2(0.32, -0.58),
      new THREE.Vector2(0.28, -0.32),
      new THREE.Vector2(0.55, -0.22),
      new THREE.Vector2(1.88, -0.18),
      new THREE.Vector2(1.94, -0.11),
      new THREE.Vector2(1.86, -0.06),
      new THREE.Vector2(0.0, -0.06),
    ];
    const standMesh = new THREE.Mesh(new THREE.LatheGeometry(standPts, 56), mats.stand);
    standMesh.castShadow = true;
    standMesh.receiveShadow = true;
    root.add(standMesh);

    // 2. Étages du gâteau (3 couches de biscuit + 2 couches de crème onctueuse)
    const cakeGroup = new THREE.Group();
    root.add(cakeGroup);

    const layers = [
      { y: 0.13, h: 0.36, r: 1.42, mat: mats.sponge },
      { y: 0.37, h: 0.13, r: 1.445, mat: mats.cream },
      { y: 0.62, h: 0.36, r: 1.41, mat: mats.sponge },
      { y: 0.86, h: 0.13, r: 1.435, mat: mats.cream },
      { y: 1.09, h: 0.34, r: 1.40, mat: mats.sponge },
    ];
    layers.forEach((l) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(l.r, l.r * 1.008, l.h, 52), l.mat);
      m.position.y = l.y;
      m.castShadow = true;
      m.receiveShadow = true;
      cakeGroup.add(m);
    });

    // 3. Nappage glacé sur le dessus (LatheGeometry arrondi) + 15 coulures organiques
    const capPts = [
      new THREE.Vector2(0.0, 1.33),
      new THREE.Vector2(1.26, 1.33),
      new THREE.Vector2(1.40, 1.30),
      new THREE.Vector2(1.45, 1.24),
      new THREE.Vector2(1.445, 1.13),
      new THREE.Vector2(1.38, 1.13),
    ];
    const capMesh = new THREE.Mesh(new THREE.LatheGeometry(capPts, 56), mats.glaze);
    capMesh.castShadow = true;
    capMesh.receiveShadow = true;
    cakeGroup.add(capMesh);

    const dripCount = 15;
    for (let i = 0; i < dripCount; i++) {
      const a = (i / dripCount) * Math.PI * 2 + (i % 2 ? 0.08 : -0.05);
      const len = 0.22 + ((i * 37) % 10) * 0.042;
      const rad = 0.068 + ((i * 19) % 5) * 0.008;
      const drip = new THREE.Mesh(new THREE.CapsuleGeometry(rad, len, 8, 14), mats.glaze);
      drip.position.set(Math.cos(a) * 1.425, 1.17 - len * 0.45, Math.sin(a) * 1.425);
      drip.castShadow = true;
      cakeGroup.add(drip);
    }

    // 4. Couronne de 8 rosettes de crème pochée (TubeGeometry hélicoïdale)
    class RosetteCurve extends THREE.Curve {
      getPoint(t, target = new THREE.Vector3()) {
        const ang = t * Math.PI * 4.2;
        const r = 0.22 * (1 - t * 0.82);
        return target.set(Math.cos(ang) * r, t * 0.22, Math.sin(ang) * r);
      }
    }
    const rosetteGeo = new THREE.TubeGeometry(new RosetteCurve(), 34, 0.068, 10, false);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const rMesh = new THREE.Mesh(rosetteGeo, mats.rosette);
      rMesh.position.set(Math.cos(a) * 1.02, 1.33, Math.sin(a) * 1.02);
      rMesh.rotation.y = -a;
      rMesh.castShadow = true;
      rMesh.receiveShadow = true;
      cakeGroup.add(rMesh);
    }

    // 5. Bouquet central de baies brillantes + feuilles de menthe + éclats gourmands
    const berryPositions = [
      [0, 1.47, 0, 0.21],
      [0.26, 1.44, 0.14, 0.17],
      [-0.25, 1.44, 0.18, 0.17],
      [0.06, 1.43, -0.27, 0.16],
      [-0.22, 1.42, -0.20, 0.15],
      [0.32, 1.42, -0.14, 0.14],
    ];
    berryPositions.forEach(([bx, by, bz, br]) => {
      const bGeo = new THREE.SphereGeometry(br, 20, 16);
      bGeo.scale(1, 0.92, 1);
      const b = new THREE.Mesh(bGeo, mats.berry);
      b.position.set(bx, by, bz);
      b.castShadow = true;
      cakeGroup.add(b);
    });

    // Feuilles de menthe courbées
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.quadraticCurveTo(0.16, 0.14, 0.04, 0.36);
    leafShape.quadraticCurveTo(-0.14, 0.18, 0, 0);
    const leafGeo = new THREE.ShapeGeometry(leafShape, 10);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      const lf = new THREE.Mesh(leafGeo, mats.leaf);
      lf.position.set(Math.cos(a) * 0.32, 1.38, Math.sin(a) * 0.32);
      lf.rotation.set(1.15, a, 0.35);
      lf.castShadow = true;
      cakeGroup.add(lf);
    }

    // Éclats de pistache / noix / miettes dorées sur le sommet
    const crumbGeo = new THREE.DodecahedronGeometry(0.045, 0);
    for (let i = 0; i < 24; i++) {
      const a = i * 2.39996; // Angle d'or pour une dispersion naturelle
      const rad = 0.42 + ((i * 13) % 10) * 0.072;
      const cr = new THREE.Mesh(crumbGeo, mats.crumb);
      cr.position.set(Math.cos(a) * rad, 1.345, Math.sin(a) * rad);
      cr.rotation.set(i, i * 0.7, i * 1.3);
      cr.scale.set(1.2, 0.55, 0.9);
      cakeGroup.add(cr);
    }

    // Transition douce de parfum + petit rebond ludique
    let popT = 0;
    applyPresetColors = (pr) => {
      mats.sponge.color.setHex(pr.sponge);
      mats.cream.color.setHex(pr.cream);
      mats.glaze.color.setHex(pr.glaze);
      mats.rosette.color.setHex(pr.rosette);
      mats.berry.color.setHex(pr.berry);
      mats.crumb.color.setHex(pr.crumb);
      mats.leaf.color.setHex(pr.leaf);
      popT = 1;
    };

    // Interaction tactile / souris fluide sans bloquer le scroll vertical sur mobile
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let velY = 0;
    let targetRotX = 0.08;
    let curRotX = 0.08;

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      dom.setPointerCapture?.(e.pointerId);
      stage.classList.add('is-dragging');
    });
    dom.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      root.rotation.y += dx * 0.012;
      velY = dx * 0.008;
      targetRotX = Math.max(-0.22, Math.min(0.45, targetRotX + dy * 0.004));
    });
    const endDrag = () => {
      dragging = false;
      stage.classList.remove('is-dragging');
    };
    dom.addEventListener('pointerup', endDrag);
    dom.addEventListener('pointercancel', endDrag);

    // Remplace le poster SVG par le canvas 3D dès le premier rendu prêt
    host.appendChild(dom);
    renderer.render(scene, camera);
    stage.classList.add('is-ready');

    // Redimensionnement réactif
    const ro = 'ResizeObserver' in window ? new ResizeObserver(() => {
      const nw = host.clientWidth || 340;
      const nh = host.clientHeight || 300;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh, false);
    }) : null;
    if (ro) ro.observe(host);

    // Pause automatique hors écran ou onglet masqué (économie batterie mobile)
    let visible = true;
    const visIo = 'IntersectionObserver' in window
      ? new IntersectionObserver((ents) => { visible = ents[0].isIntersecting; }, { threshold: 0.05 })
      : null;
    if (visIo) visIo.observe(stage);

    let t = 0;
    let lastTs = performance.now();
    function tick(now) {
      requestAnimationFrame(tick);
      if (!visible || document.hidden) { lastTs = now; return; }
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      t += dt;

      if (!dragging) {
        if (!reduced) root.rotation.y += dt * 0.34;
        root.rotation.y += velY;
        velY *= 0.92;
      }
      curRotX += (targetRotX - curRotX) * 0.1;
      root.rotation.x = curRotX;
      root.position.y = reduced ? 0 : Math.sin(t * 1.4) * 0.045;

      if (popT > 0.001) {
        popT *= 0.86;
        const s = 1 + Math.sin(popT * Math.PI) * 0.065;
        cakeGroup.scale.set(s, 1 + Math.sin(popT * Math.PI) * 0.09, s);
      } else {
        cakeGroup.scale.set(1, 1, 1);
      }

      renderer.render(scene, camera);
    }
    requestAnimationFrame(tick);
  }
})();
