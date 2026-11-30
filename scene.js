/* ======================================================================
 *  StudyPath AI — Three.js Scene  (scene.js)
 *  White Studio Theme (Transparent overlay on Iridescent Metaballs)
 *
 *  Public API (attached to window.StudyScene):
 *    init(containerId)              — create renderer, scene, camera
 *    buildStaircase(topics)         — create step meshes from topic data
 *    setStrategy(strategy)          — 'crash' | 'balanced' | 'relaxed'
 *    animateOrb(callback)           — walk the orb up active steps
 *    setDim(bool)                   — dim / brighten overlay
 *    enableInteraction(bool)        — allow drag rotation
 *    reset()                        — restore default state
 * ====================================================================== */

(function () {
  /* ── constants ─────────────────────────────────────────────────────── */
  const GOLD        = 0xd97706;  // rich amber gold
  const TEAL        = 0x0d9488;  // rich teal
  const DIM_GREY    = 0xd1d5db;  // clean light slate
  const STEP_W      = 2.2;
  const STEP_H      = 0.45;
  const STEP_D      = 1.4;
  const PARTICLE_N  = 200;

  /* ── state ─────────────────────────────────────────────────────────── */
  let renderer, scene, camera, controls;
  let steps = [];          // { mesh, label, topic, glowing }
  let orbMesh, trophyMesh;
  let robotGroup, teacherGroup;
  let particlesMesh;
  let animatingOrb = false;
  let orbPath = [];
  let orbT = 0;
  let orbSegment = 0;
  let orbCallback = null;
  let clock;

  /* ── helpers ───────────────────────────────────────────────────────── */
  function makeCanvasTexture(text, w, h, bgHex, fgHex) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d");

    // rounded pill background for readability
    if (bgHex) {
      ctx.fillStyle = bgHex;
      const r = 16;
      ctx.beginPath();
      ctx.moveTo(r, 0);
      ctx.lineTo(w - r, 0);
      ctx.quadraticCurveTo(w, 0, w, r);
      ctx.lineTo(w, h - r);
      ctx.quadraticCurveTo(w, h, w - r, h);
      ctx.lineTo(r, h);
      ctx.quadraticCurveTo(0, h, 0, h - r);
      ctx.lineTo(0, r);
      ctx.quadraticCurveTo(0, 0, r, 0);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = fgHex || "#0f172a";
    ctx.font = "bold " + Math.floor(h * 0.34) + "px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // word wrap for long names
    const words = text.split(" ");
    let lines = [], line = "";
    words.forEach(word => {
      const test = line ? line + " " + word : word;
      if (ctx.measureText(test).width > w * 0.85 && line) {
        lines.push(line);
        line = word;
      } else { line = test; }
    });
    if (line) lines.push(line);

    const lineH = h * 0.38;
    const startY = h / 2 - ((lines.length - 1) * lineH) / 2;
    if (lines.length > 1) ctx.font = "bold " + Math.floor(h * 0.26) + "px sans-serif";
    lines.forEach((l, i) => ctx.fillText(l, w / 2, startY + i * lineH));

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function chunkColor(chunk) {
    if (chunk === "A") return GOLD;
    if (chunk === "B") return TEAL;
    return DIM_GREY;
  }

  /* ── build figures ─────────────────────────────────────────────────── */
  function buildRobot(x, y, z) {
    const g = new THREE.Group();
    // body
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.4, 1, 12),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.4, roughness: 0.3 })
    );
    body.position.y = 0.5;
    g.add(body);
    // head
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0x7dd3fc, metalness: 0.3, roughness: 0.3 })
    );
    head.position.y = 1.3;
    g.add(head);
    // eyes
    [[-0.1, 1.35, 0.22], [0.1, 1.35, 0.22]].forEach(p => {
      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.05, 8, 8),
        new THREE.MeshStandardMaterial({ color: GOLD, emissive: GOLD, emissiveIntensity: 0.8 })
      );
      eye.position.set(...p);
      g.add(eye);
    });
    // arms / books
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 0.15, 0.4),
      new THREE.MeshStandardMaterial({ color: 0xf97316 })
    );
    arm.position.set(0, 0.5, 0.5);
    g.add(arm);
    // label
    const labelTex = makeCanvasTexture("AI", 128, 64, "rgba(255,255,255,0.9)", "#0284c7");
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex, transparent: true }));
    sprite.position.set(0, 1.8, 0);
    sprite.scale.set(0.9, 0.45, 1);
    g.add(sprite);

    g.position.set(x, y, z);
    g.scale.set(0.7, 0.7, 0.7);
    return g;
  }

  function buildTeacher(x, y, z) {
    const g = new THREE.Group();
    // body
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.45, 1.1, 12),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 })
    );
    body.position.y = 0.55;
    g.add(body);
    // head
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.4 })
    );
    head.position.y = 1.4;
    g.add(head);
    // light bulb
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 12, 12),
      new THREE.MeshStandardMaterial({ color: GOLD, emissive: GOLD, emissiveIntensity: 1.0 })
    );
    bulb.position.set(0.5, 1.4, 0);
    g.add(bulb);
    const bulbLight = new THREE.PointLight(GOLD, 0.8, 4);
    bulbLight.position.copy(bulb.position);
    g.add(bulbLight);
    // label
    const labelTex = makeCanvasTexture("Guru", 128, 64, "rgba(255,255,255,0.9)", "#b45309");
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex, transparent: true }));
    sprite.position.set(0, 2.0, 0);
    sprite.scale.set(1.0, 0.5, 1);
    g.add(sprite);

    g.position.set(x, y, z);
    g.scale.set(0.7, 0.7, 0.7);
    return g;
  }

  /* ── particles ─────────────────────────────────────────────────────── */
  function buildParticles() {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(PARTICLE_N * 3);
    const vel = new Float32Array(PARTICLE_N * 3);
    for (let i = 0; i < PARTICLE_N; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 26;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 18;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 26;
      vel[i * 3]     = (Math.random() - 0.5) * 0.003;
      vel[i * 3 + 1] = (Math.random() - 0.5) * 0.003;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.003;
    }
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo._vel = vel;

    const mat = new THREE.PointsMaterial({
      color: 0x94a3b8,
      size: 0.09,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      sizeAttenuation: true
    });
    return new THREE.Points(geo, mat);
  }

  function animateParticles() {
    if (!particlesMesh) return;
    const pos = particlesMesh.geometry.attributes.position.array;
    const vel = particlesMesh.geometry._vel;
    for (let i = 0; i < PARTICLE_N; i++) {
      pos[i * 3]     += vel[i * 3];
      pos[i * 3 + 1] += vel[i * 3 + 1];
      pos[i * 3 + 2] += vel[i * 3 + 2];
      for (let j = 0; j < 3; j++) {
        if (Math.abs(pos[i * 3 + j]) > 14) vel[i * 3 + j] *= -1;
      }
    }
    particlesMesh.geometry.attributes.position.needsUpdate = true;
  }

  /* ── staircase builder ─────────────────────────────────────────────── */
  function createStep(topic, index, total) {
    const angle = (index / total) * Math.PI * 1.3 - Math.PI * 0.4;
    const radius = 3.2;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const y = index * (STEP_H + 0.35);

    const geo = new THREE.BoxGeometry(STEP_W, STEP_H, STEP_D);
    const mat = new THREE.MeshStandardMaterial({
      color: DIM_GREY,
      emissive: 0x000000,
      emissiveIntensity: 0,
      metalness: 0.1,
      roughness: 0.5
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.lookAt(0, y, 0);

    // label sprite floating above step
    const labelTex = makeCanvasTexture(topic.name, 256, 96, "rgba(255,255,255,0.85)", "#0f172a");
    const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex, transparent: true, opacity: 0.9 }));
    label.position.set(x, y + STEP_H * 0.5 + 0.35, z);
    label.scale.set(1.6, 0.6, 1);

    return { mesh, label, topic, glowing: false, pos: new THREE.Vector3(x, y + STEP_H * 0.5 + 0.15, z) };
  }

  function createTrophy(lastStep) {
    const y = lastStep ? lastStep.pos.y + 1.0 : 5;
    const x = lastStep ? lastStep.pos.x : 0;
    const z = lastStep ? lastStep.pos.z : 0;

    const geo = new THREE.IcosahedronGeometry(0.42, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.8,
      metalness: 0.5, roughness: 0.2
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    const light = new THREE.PointLight(0xf59e0b, 0.9, 8);
    light.position.copy(mesh.position);
    scene.add(light);
    return mesh;
  }

  /* ── orb (the student) ─────────────────────────────────────────────── */
  function createOrb() {
    const geo = new THREE.SphereGeometry(0.2, 16, 16);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.1,
      metalness: 0.2, roughness: 0.3
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.visible = false;
    const glow = new THREE.PointLight(0xf59e0b, 0.8, 4);
    mesh.add(glow);
    return mesh;
  }

  /* ── step glow control ─────────────────────────────────────────────── */
  function setStepGlow(step, on) {
    const c = chunkColor(step.topic.chunk);
    step.glowing = on;
    step.mesh.material.color.setHex(on ? c : DIM_GREY);
    step.mesh.material.emissive.setHex(on ? c : 0x000000);
    step.mesh.material.emissiveIntensity = on ? 0.35 : 0;
    step.label.material.opacity = on ? 1 : 0.6;
  }

  /* ── animation loop ────────────────────────────────────────────────── */
  function tick() {
    requestAnimationFrame(tick);
    const dt = clock.getDelta();

    if (controls) controls.update();
    animateParticles();

    const t = performance.now() * 0.001;
    steps.forEach(s => {
      if (s.glowing) {
        s.mesh.material.emissiveIntensity = 0.3 + Math.sin(t * 2 + s.topic.id) * 0.1;
      }
    });

    if (trophyMesh) {
      trophyMesh.rotation.y += dt * 0.8;
      trophyMesh.rotation.x = Math.sin(t * 0.7) * 0.15;
    }

    if (animatingOrb && orbPath.length >= 2) {
      orbT += dt * 0.8;
      if (orbT >= 1) {
        orbT = 0;
        orbSegment++;
        if (orbSegment >= orbPath.length - 1) {
          animatingOrb = false;
          orbMesh.visible = false;
          if (orbCallback) orbCallback();
          orbCallback = null;
        }
      }
      if (animatingOrb) {
        const a = orbPath[orbSegment];
        const b = orbPath[orbSegment + 1];
        orbMesh.position.lerpVectors(a, b, orbT);
        orbMesh.position.y += Math.sin(orbT * Math.PI) * 0.5;
      }
    }

    renderer.render(scene, camera);
  }

  /* ── PUBLIC API ─────────────────────────────────────────────────────── */
  window.StudyScene = {

    init: function (containerId) {
      const container = document.getElementById(containerId);
      clock = new THREE.Clock();

      // Renderer with alpha: true for transparent background over metaballs
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setClearColor(0x000000, 0); // fully transparent
      container.appendChild(renderer.domElement);

      scene = new THREE.Scene();

      camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
      camera.position.set(6, 6, 8);
      camera.lookAt(0, 2.5, 0);

      controls = new THREE.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.autoRotate = true;
      controls.autoRotateSpeed = 0.6;
      controls.enableZoom = false;
      controls.enablePan = false;
      controls.maxPolarAngle = Math.PI * 0.65;
      controls.minPolarAngle = Math.PI * 0.2;
      controls.target.set(0, 2.5, 0);

      // Studio white lighting
      const ambient = new THREE.AmbientLight(0xffffff, 0.75);
      scene.add(ambient);
      const dir = new THREE.DirectionalLight(0xffffff, 0.8);
      dir.position.set(5, 12, 7);
      scene.add(dir);

      particlesMesh = buildParticles();
      scene.add(particlesMesh);

      orbMesh = createOrb();
      scene.add(orbMesh);

      window.addEventListener("resize", () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      });

      tick();
    },

    buildStaircase: function (topics) {
      steps.forEach(s => { scene.remove(s.mesh); scene.remove(s.label); });
      if (trophyMesh) scene.remove(trophyMesh);
      if (robotGroup) scene.remove(robotGroup);
      if (teacherGroup) scene.remove(teacherGroup);
      steps = [];

      const ordered = [...topics].sort((a, b) => {
        const rank = { C: 0, B: 1, A: 2 };
        return rank[a.chunk] - rank[b.chunk];
      });

      ordered.forEach((topic, i) => {
        const s = createStep(topic, i, ordered.length);
        steps.push(s);
        scene.add(s.mesh);
        scene.add(s.label);
        setStepGlow(s, false);
      });

      const last = steps[steps.length - 1];
      trophyMesh = createTrophy(last);
      scene.add(trophyMesh);

      robotGroup = buildRobot(-4, 0, 2);
      teacherGroup = buildTeacher(4, 0, -2);
      scene.add(robotGroup);
      scene.add(teacherGroup);
    },

    setStrategy: function (strategy) {
      steps.forEach(s => {
        let active = false;
        if (strategy === "crash")    active = s.topic.chunk === "A";
        if (strategy === "balanced") active = s.topic.chunk === "A" || s.topic.chunk === "B";
        if (strategy === "relaxed")  active = true;
        setStepGlow(s, active);
      });
    },

    animateOrb: function (callback) {
      const activeSteps = steps.filter(s => s.glowing);
      if (activeSteps.length < 1) { if (callback) callback(); return; }

      orbPath = activeSteps.map(s => s.pos.clone());
      if (trophyMesh) orbPath.push(trophyMesh.position.clone());

      orbSegment = 0;
      orbT = 0;
      orbMesh.visible = true;
      orbMesh.position.copy(orbPath[0]);
      animatingOrb = true;
      orbCallback = callback;
    },

    enableInteraction: function (enabled) {
      if (!controls) return;
      const container = document.getElementById("three-container");
      container.style.pointerEvents = enabled ? "auto" : "none";
    },

    setDim: function (dim) {
      document.getElementById("scene-dimmer").classList.toggle("dim", dim);
    },

    reset: function () {
      steps.forEach(s => setStepGlow(s, false));
      if (orbMesh) { orbMesh.visible = false; animatingOrb = false; }
      controls.autoRotateSpeed = 0.6;
    }
  };
})();
