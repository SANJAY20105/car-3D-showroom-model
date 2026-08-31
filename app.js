/* ==========================================================================
   VELORA 3D LUXURY AUTOMOTIVE SHOWROOM - REAL ROAD ENVIRONMENT & SUPERCAR
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ------------------------------------------------------------------------
  // 1. GLOBAL STATE & SCENE SETUP
  // ------------------------------------------------------------------------
  const canvas = document.getElementById('webgl-canvas');
  let scene, camera, renderer, controls;
  let carGroup, carBodyMesh, hoodMesh, engineGroup, doorLeftGroup, doorRightGroup, spoilerMesh;
  let wheels = [];
  let headlights = [];
  let ambientLightsInside = [];
  let spotlightKey, spotlightFill, spotlightRim, groundReflection;
  let smokeParticles;

  // Car Paint Materials & Interior Materials
  let carPaintMaterial, glassMaterial, rimMaterial, brakeCaliperMaterial, carbonMaterial;
  let interiorAmbientMaterial, dashboardDisplayMaterial;

  // Animation & Interactive State
  let isExploded = false;
  let doorsOpen = false;
  let headlightsOn = true;
  let is360Mode = false;
  let inCockpitView = false;
  let currentModel = 'gt';

  // Audio Context (Synthesizer)
  let audioCtx = null;

  // ------------------------------------------------------------------------
  // 2. THREE.JS INITIALIZATION
  // ------------------------------------------------------------------------
  function initThree() {
    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070709);
    scene.fog = new THREE.FogExp2(0x070709, 0.035);

    // Camera
    camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(3.8, 1.8, 6.8);

    // Renderer
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      powerPreference: "high-performance",
      alpha: false
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    // Orbit Controls
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 + 0.02; // Prevent going under ground
    controls.minDistance = 0.5;
    controls.maxDistance = 12.0;
    controls.target.set(0, 0.6, 0);
    controls.enabled = false;

    // Lighting Setup
    setupStudioLighting();

    // Environment Real-World Asphalt Road Surface
    setupRealRoadEnvironment();

    // Smoke Particles
    setupSmokeParticles();

    // Build Real-World Hyper-Realistic 3D Supercar
    buildRealWorldSupercar();

    // Window Resize Listener
    window.addEventListener('resize', onWindowResize);

    // Hide Loader Screen
    setTimeout(() => {
      document.getElementById('loader-screen').classList.add('fade-out');
      animateHeroStats();
    }, 1000);
  }

  // ------------------------------------------------------------------------
  // 3. STUDIO & ROAD LIGHTING
  // ------------------------------------------------------------------------
  function setupStudioLighting() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    spotlightKey = new THREE.SpotLight(0xfff5e6, 3.8);
    spotlightKey.position.set(0, 9, 2);
    spotlightKey.angle = Math.PI / 3;
    spotlightKey.penumbra = 0.8;
    spotlightKey.castShadow = true;
    spotlightKey.shadow.mapSize.width = 2048;
    spotlightKey.shadow.mapSize.height = 2048;
    spotlightKey.shadow.bias = -0.0001;
    scene.add(spotlightKey);

    spotlightFill = new THREE.SpotLight(0xd4af37, 2.2);
    spotlightFill.position.set(5, 4, 5);
    spotlightFill.angle = Math.PI / 4;
    spotlightFill.penumbra = 0.9;
    scene.add(spotlightFill);

    spotlightRim = new THREE.DirectionalLight(0x00f0ff, 1.8);
    spotlightRim.position.set(-6, 5, -6);
    scene.add(spotlightRim);

    const underGlow = new THREE.PointLight(0xd4af37, 1.4, 6);
    underGlow.position.set(0, 0.1, 0);
    scene.add(underGlow);
  }

  // ------------------------------------------------------------------------
  // REAL-WORLD ASPHALT ROAD ENVIRONMENT & STREETLIGHTS
  // ------------------------------------------------------------------------
  function setupRealRoadEnvironment() {
    // Dark Asphalt Pavement Road Ground
    const floorGeo = new THREE.PlaneGeometry(60, 60);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x111115,
      roughness: 0.85,
      metalness: 0.25,
    });

    groundReflection = new THREE.Mesh(floorGeo, floorMat);
    groundReflection.rotation.x = -Math.PI / 2;
    groundReflection.receiveShadow = true;
    scene.add(groundReflection);

    // Yellow Shoulder Lines (Left & Right Road Edges)
    const lineMatYellow = new THREE.MeshBasicMaterial({ color: 0xffcc00 });
    const lineGeoSide = new THREE.PlaneGeometry(0.12, 50);

    const sideLineLeft = new THREE.Mesh(lineGeoSide, lineMatYellow);
    sideLineLeft.rotation.x = -Math.PI / 2;
    sideLineLeft.position.set(-2.8, 0.008, 0);

    const sideLineRight = new THREE.Mesh(lineGeoSide, lineMatYellow);
    sideLineRight.rotation.x = -Math.PI / 2;
    sideLineRight.position.set(2.8, 0.008, 0);

    scene.add(sideLineLeft, sideLineRight);

    // Glowing White Dashed Center Road Lines
    const lineMatWhite = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xcccccc, emissiveIntensity: 0.5 });
    const dashGeo = new THREE.PlaneGeometry(0.18, 1.8);

    for (let z = -24; z <= 24; z += 4.5) {
      const dashMesh = new THREE.Mesh(dashGeo, lineMatWhite);
      dashMesh.rotation.x = -Math.PI / 2;
      dashMesh.position.set(0, 0.009, z);
      scene.add(dashMesh);
    }

    // Streetlight Posts lining the road
    for (let z = -18; z <= 18; z += 12) {
      const postGeo = new THREE.CylinderGeometry(0.06, 0.08, 5.0, 16);
      const postMat = new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.8 });
      const postLeft = new THREE.Mesh(postGeo, postMat);
      postLeft.position.set(-3.8, 2.5, z);
      scene.add(postLeft);

      const streetSpot = new THREE.SpotLight(0xfffae6, 2.5, 12, Math.PI / 4, 0.6);
      streetSpot.position.set(-3.8, 4.8, z);
      streetSpot.target.position.set(0, 0.1, z);
      scene.add(streetSpot, streetSpot.target);
    }
  }

  function setupSmokeParticles() {
    const particleCount = 140;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 16;
      positions[i * 3 + 1] = Math.random() * 1.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 16;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: 0xd4af37,
      size: 0.08,
      transparent: true,
      opacity: 0.25,
      blending: THREE.AdditiveBlending
    });

    smokeParticles = new THREE.Points(geometry, material);
    scene.add(smokeParticles);
  }

  // ------------------------------------------------------------------------
  // 4. BUILD REAL-WORLD ULTRA-REALISTIC 3D SUPERCAR
  // ------------------------------------------------------------------------
  function buildRealWorldSupercar() {
    carGroup = new THREE.Group();
    scene.add(carGroup);

    carPaintMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x800c14,
      metalness: 0.82,
      roughness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 1.0,
    });

    glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x0c1018,
      metalness: 0.1,
      roughness: 0.02,
      transmission: 0.92,
      transparent: true,
      opacity: 0.5,
      ior: 1.52
    });

    rimMaterial = new THREE.MeshStandardMaterial({ color: 0xdcdcdc, metalness: 0.95, roughness: 0.12 });
    brakeCaliperMaterial = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.85, roughness: 0.2 });
    const tireMaterial = new THREE.MeshStandardMaterial({ color: 0x121212, metalness: 0.05, roughness: 0.92 });
    carbonMaterial = new THREE.MeshStandardMaterial({ color: 0x181818, roughness: 0.35, metalness: 0.65 });
    interiorAmbientMaterial = new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x00f0ff, emissiveIntensity: 2.0 });

    const headlightEmissiveMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe8f4ff, emissiveIntensity: 4.5 });
    const taillightEmissiveMat = new THREE.MeshStandardMaterial({ color: 0xff0011, emissive: 0xff0011, emissiveIntensity: 4.0 });

    const bodyShape = new THREE.BoxGeometry(2.12, 0.58, 4.45);
    carBodyMesh = new THREE.Mesh(bodyShape, carPaintMaterial);
    carBodyMesh.position.y = 0.54;
    carBodyMesh.castShadow = true;
    carBodyMesh.receiveShadow = true;
    carGroup.add(carBodyMesh);

    const noseGeo = new THREE.BoxGeometry(2.04, 0.44, 0.65);
    const noseMesh = new THREE.Mesh(noseGeo, carPaintMaterial);
    noseMesh.position.set(0, 0.48, 2.18);
    carGroup.add(noseMesh);

    const splitterGeo = new THREE.BoxGeometry(2.2, 0.08, 0.9);
    const splitterMesh = new THREE.Mesh(splitterGeo, carbonMaterial);
    splitterMesh.position.set(0, 0.22, 2.22);
    carGroup.add(splitterMesh);

    const skirtGeo = new THREE.BoxGeometry(0.16, 0.2, 2.7);
    const skirtLeft = new THREE.Mesh(skirtGeo, carbonMaterial); skirtLeft.position.set(-1.1, 0.32, 0);
    const skirtRight = new THREE.Mesh(skirtGeo, carbonMaterial); skirtRight.position.set(1.1, 0.32, 0);
    carGroup.add(skirtLeft, skirtRight);

    const rearBumperGeo = new THREE.BoxGeometry(2.14, 0.52, 0.55);
    const rearBumperMesh = new THREE.Mesh(rearBumperGeo, carPaintMaterial);
    rearBumperMesh.position.set(0, 0.54, -2.18);
    carGroup.add(rearBumperMesh);

    const diffuserGeo = new THREE.BoxGeometry(2.18, 0.24, 0.7);
    const diffuserMesh = new THREE.Mesh(diffuserGeo, carbonMaterial);
    diffuserMesh.position.set(0, 0.26, -2.2);
    carGroup.add(diffuserMesh);

    const exhaustGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.4, 16);
    exhaustGeo.rotateX(Math.PI / 2);
    const exhaustMat = new THREE.MeshStandardMaterial({ color: 0xaaaaaa, metalness: 0.95, roughness: 0.1 });
    
    const ex1 = new THREE.Mesh(exhaustGeo, exhaustMat); ex1.position.set(-0.35, 0.36, -2.32);
    const ex2 = new THREE.Mesh(exhaustGeo, exhaustMat); ex2.position.set(-0.12, 0.36, -2.32);
    const ex3 = new THREE.Mesh(exhaustGeo, exhaustMat); ex3.position.set(0.12, 0.36, -2.32);
    const ex4 = new THREE.Mesh(exhaustGeo, exhaustMat); ex4.position.set(0.35, 0.36, -2.32);
    carGroup.add(ex1, ex2, ex3, ex4);

    const taillightBarGeo = new THREE.BoxGeometry(2.05, 0.07, 0.08);
    const taillightBarMesh = new THREE.Mesh(taillightBarGeo, taillightEmissiveMat);
    taillightBarMesh.position.set(0, 0.72, -2.4);
    carGroup.add(taillightBarMesh);

    const cabinGeo = new THREE.BoxGeometry(1.7, 0.6, 2.2);
    const cabinMesh = new THREE.Mesh(cabinGeo, glassMaterial);
    cabinMesh.position.set(0, 1.08, -0.2);
    carGroup.add(cabinMesh);

    const roofGeo = new THREE.BoxGeometry(1.6, 0.06, 1.8);
    const roofMesh = new THREE.Mesh(roofGeo, carbonMaterial);
    roofMesh.position.set(0, 1.36, -0.2);
    carGroup.add(roofMesh);

    const mirrorGeo = new THREE.BoxGeometry(0.28, 0.12, 0.16);
    const mirrorLeft = new THREE.Mesh(mirrorGeo, carbonMaterial); mirrorLeft.position.set(-1.05, 0.98, 0.6);
    const mirrorRight = new THREE.Mesh(mirrorGeo, carbonMaterial); mirrorRight.position.set(1.05, 0.98, 0.6);
    carGroup.add(mirrorLeft, mirrorRight);

    const interiorGroup = new THREE.Group();
    interiorGroup.position.set(0, 0.7, -0.2);

    const dashGeo = new THREE.BoxGeometry(1.5, 0.3, 0.58);
    const dashMat = new THREE.MeshStandardMaterial({ color: 0x111116, roughness: 0.55 });
    const dashMesh = new THREE.Mesh(dashGeo, dashMat); dashMesh.position.set(0, 0.22, 0.62);
    interiorGroup.add(dashMesh);

    const screenGeo = new THREE.PlaneGeometry(0.8, 0.28);
    dashboardDisplayMaterial = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const screenMesh = new THREE.Mesh(screenGeo, dashboardDisplayMaterial);
    screenMesh.position.set(-0.35, 0.32, 0.88);
    interiorGroup.add(screenMesh);

    const ambientStripGeo = new THREE.BoxGeometry(1.4, 0.02, 0.02);
    const ambientStrip = new THREE.Mesh(ambientStripGeo, interiorAmbientMaterial);
    ambientStrip.position.set(0, 0.35, 0.6);
    interiorGroup.add(ambientStrip);
    ambientLightsInside.push(ambientStrip);

    const wheelRingGeo = new THREE.TorusGeometry(0.17, 0.025, 12, 24);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.35 });
    const steeringWheel = new THREE.Mesh(wheelRingGeo, wheelMat);
    steeringWheel.position.set(-0.4, 0.26, 0.5);
    steeringWheel.rotation.x = -Math.PI / 6;
    interiorGroup.add(steeringWheel);

    const seatBackGeo = new THREE.BoxGeometry(0.5, 0.7, 0.14);
    const seatBaseGeo = new THREE.BoxGeometry(0.5, 0.15, 0.54);
    const seatMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.35 });

    const dSeatBack = new THREE.Mesh(seatBackGeo, seatMat); dSeatBack.position.set(-0.4, 0.34, -0.28); dSeatBack.rotation.x = Math.PI / 16;
    const dSeatBase = new THREE.Mesh(seatBaseGeo, seatMat); dSeatBase.position.set(-0.4, 0.06, -0.08);
    const pSeatBack = new THREE.Mesh(seatBackGeo, seatMat); pSeatBack.position.set(0.4, 0.34, -0.28); pSeatBack.rotation.x = Math.PI / 16;
    const pSeatBase = new THREE.Mesh(seatBaseGeo, seatMat); pSeatBase.position.set(0.4, 0.06, -0.08);

    interiorGroup.add(dSeatBack, dSeatBase, pSeatBack, pSeatBase);
    carGroup.add(interiorGroup);

    engineGroup = new THREE.Group();
    engineGroup.position.set(0, 0.78, 1.25);

    const engineBlockGeo = new THREE.BoxGeometry(0.98, 0.44, 1.1);
    const engineBlockMat = new THREE.MeshStandardMaterial({ color: 0x28282d, metalness: 0.9, roughness: 0.18 });
    const engineBlock = new THREE.Mesh(engineBlockGeo, engineBlockMat);
    engineGroup.add(engineBlock);

    const intakeGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.88, 16);
    intakeGeo.rotateZ(Math.PI / 2);
    const intakeMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.94, roughness: 0.1 });
    const intakeLeft = new THREE.Mesh(intakeGeo, intakeMat); intakeLeft.position.set(-0.26, 0.28, 0);
    const intakeRight = new THREE.Mesh(intakeGeo, intakeMat); intakeRight.position.set(0.26, 0.28, 0);
    engineGroup.add(intakeLeft, intakeRight);

    carGroup.add(engineGroup);

    const hoodGeo = new THREE.BoxGeometry(1.98, 0.1, 1.48);
    hoodMesh = new THREE.Mesh(hoodGeo, carPaintMaterial);
    hoodMesh.position.set(0, 0.94, 1.26);
    carGroup.add(hoodMesh);

    doorLeftGroup = new THREE.Group();
    doorLeftGroup.position.set(-0.96, 0.92, 0.4);

    const doorGeo = new THREE.BoxGeometry(0.1, 0.62, 1.42);
    const doorLeftMesh = new THREE.Mesh(doorGeo, carPaintMaterial);
    doorLeftMesh.position.set(0, -0.15, -0.5);
    doorLeftGroup.add(doorLeftMesh);
    carGroup.add(doorLeftGroup);

    doorRightGroup = new THREE.Group();
    doorRightGroup.position.set(0.96, 0.92, 0.4);

    const doorRightMesh = new THREE.Mesh(doorGeo, carPaintMaterial);
    doorRightMesh.position.set(0, -0.15, -0.5);
    doorRightGroup.add(doorRightMesh);
    carGroup.add(doorRightGroup);

    const headlightGeo = new THREE.BoxGeometry(0.48, 0.14, 0.18);
    const headlightLeft = new THREE.Mesh(headlightGeo, headlightEmissiveMat); headlightLeft.position.set(-0.72, 0.64, 2.24);
    const headlightRight = new THREE.Mesh(headlightGeo, headlightEmissiveMat); headlightRight.position.set(0.72, 0.64, 2.24);
    carGroup.add(headlightLeft, headlightRight);

    const beamLeft = new THREE.SpotLight(0xffffff, 4.5, 18, Math.PI / 6, 0.5);
    beamLeft.position.set(-0.72, 0.64, 2.26); beamLeft.target.position.set(-0.72, 0.2, 10);
    const beamRight = new THREE.SpotLight(0xffffff, 4.5, 18, Math.PI / 6, 0.5);
    beamRight.position.set(0.72, 0.64, 2.26); beamRight.target.position.set(0.72, 0.2, 10);
    scene.add(beamLeft, beamRight, beamLeft.target, beamRight.target);

    headlights.push(beamLeft, beamRight);

    const spoilerGeo = new THREE.BoxGeometry(2.0, 0.07, 0.48);
    spoilerMesh = new THREE.Mesh(spoilerGeo, carbonMaterial);
    spoilerMesh.position.set(0, 1.1, -2.12);
    carGroup.add(spoilerMesh);

    const wheelPositions = [
      { x: -1.08, y: 0.42, z: 1.42 },
      { x: 1.08, y: 0.42, z: 1.42 },
      { x: -1.08, y: 0.44, z: -1.42 },
      { x: 1.08, y: 0.44, z: -1.42 }
    ];

    wheels = [];
    wheelPositions.forEach((pos) => {
      const wheelGroup = new THREE.Group();
      wheelGroup.position.set(pos.x, pos.y, pos.z);

      const tireGeo = new THREE.CylinderGeometry(0.44, 0.44, 0.34, 32); tireGeo.rotateZ(Math.PI / 2);
      const tireMesh = new THREE.Mesh(tireGeo, tireMaterial); tireMesh.castShadow = true;
      wheelGroup.add(tireMesh);

      const rimGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.36, 5); rimGeo.rotateZ(Math.PI / 2);
      const rimMesh = new THREE.Mesh(rimGeo, rimMaterial);
      wheelGroup.add(rimMesh);

      const discGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.06, 24); discGeo.rotateZ(Math.PI / 2);
      const discMat = new THREE.MeshStandardMaterial({ color: 0x666666, metalness: 0.94, roughness: 0.2 });
      const discMesh = new THREE.Mesh(discGeo, discMat);
      wheelGroup.add(discMesh);

      const caliperGeo = new THREE.BoxGeometry(0.13, 0.25, 0.16);
      const caliperMesh = new THREE.Mesh(caliperGeo, brakeCaliperMaterial);
      caliperMesh.position.set(pos.x > 0 ? -0.09 : 0.09, 0.13, 0);
      wheelGroup.add(caliperMesh);

      carGroup.add(wheelGroup);
      wheels.push(wheelGroup);
    });
  }

  // ------------------------------------------------------------------------
  // 5. SCROLL-DRIVEN GSAP ANIMATION & CAMERA PATH CHOREOGRAPHY
  // ------------------------------------------------------------------------
  function setupScrollAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    gsap.timeline({
      scrollTrigger: {
        trigger: '#design',
        start: 'top bottom',
        end: 'top top',
        scrub: 1.2
      }
    })
    .to(camera.position, { x: 6.5, y: 1.2, z: 0.1, ease: 'power2.inOut' })
    .to(controls.target, { x: 0, y: 0.6, z: 0, ease: 'power2.inOut' }, 0);

    gsap.timeline({
      scrollTrigger: {
        trigger: '#disassembly',
        start: 'top bottom',
        end: 'top top',
        scrub: 1.2,
        onEnter: () => triggerExplosionAnimation(true),
        onLeaveBack: () => triggerExplosionAnimation(false)
      }
    })
    .to(camera.position, { x: 4.2, y: 3.5, z: 4.2, ease: 'power2.inOut' });

    gsap.timeline({
      scrollTrigger: {
        trigger: '#performance',
        start: 'top bottom',
        end: 'top top',
        scrub: 1.2,
        onEnter: () => triggerExplosionAnimation(false)
      }
    })
    .to(camera.position, { x: -3.8, y: 0.8, z: -5.2, ease: 'power2.inOut' })
    .to(controls.target, { x: 0, y: 0.5, z: 0, ease: 'power2.inOut' }, 0);

    gsap.timeline({
      scrollTrigger: {
        trigger: '#interior',
        start: 'top bottom',
        end: 'top top',
        scrub: 1.2
      }
    })
    .to(camera.position, { x: -0.38, y: 0.95, z: 0.25, ease: 'power2.inOut' })
    .to(controls.target, { x: -0.38, y: 0.92, z: 1.2, ease: 'power2.inOut' }, 0);

    gsap.timeline({
      scrollTrigger: {
        trigger: '#models',
        start: 'top bottom',
        end: 'top top',
        scrub: 1.2
      }
    })
    .to(camera.position, { x: 4.8, y: 2.2, z: 6.0, ease: 'power2.inOut' })
    .to(controls.target, { x: 0, y: 0.6, z: 0, ease: 'power2.inOut' }, 0);
  }

  // ------------------------------------------------------------------------
  // 6. ENGINE START & SPEEDOMETER RPM SWEEP ANIMATION
  // ------------------------------------------------------------------------
  function triggerEngineStartAndRev() {
    inCockpitView = true;

    gsap.to(camera.position, {
      x: -0.38,
      y: 0.95,
      z: 0.35,
      duration: 1.4,
      ease: 'power2.inOut'
    });

    gsap.to(controls.target, {
      x: -0.38,
      y: 0.92,
      z: 1.2,
      duration: 1.4,
      ease: 'power2.inOut'
    });

    document.getElementById('cockpit-hud').classList.add('active');

    const tachoProgress = document.getElementById('tacho-progress');
    const hudSpeed = document.getElementById('hud-speed');
    const hudGear = document.getElementById('hud-gear');

    tachoProgress.style.strokeDashoffset = '502';
    tachoProgress.classList.remove('redline');
    hudSpeed.textContent = '0';
    hudGear.textContent = '1';

    playAudioSynth('rev');

    gsap.timeline()
      .to(tachoProgress, {
        strokeDashoffset: 135,
        duration: 0.7,
        ease: 'power2.in',
        onStart: () => {
          tachoProgress.classList.add('redline');
        }
      })
      .to({ speed: 0 }, {
        speed: 185,
        duration: 1.4,
        ease: 'power2.out',
        onUpdate: function () {
          hudSpeed.textContent = Math.floor(this.targets()[0].speed);
          const currentSpd = Math.floor(this.targets()[0].speed);
          if (currentSpd > 140) hudGear.textContent = '4';
          else if (currentSpd > 90) hudGear.textContent = '3';
          else if (currentSpd > 40) hudGear.textContent = '2';
        }
      }, 0)
      .to(tachoProgress, {
        strokeDashoffset: 380,
        duration: 0.8,
        ease: 'power2.out',
        onComplete: () => {
          tachoProgress.classList.remove('redline');
        }
      }, 0.7);
  }

  function exitCockpitView() {
    inCockpitView = false;
    document.getElementById('cockpit-hud').classList.remove('active');

    gsap.to(camera.position, {
      x: 3.8,
      y: 1.8,
      z: 6.8,
      duration: 1.2,
      ease: 'power2.inOut'
    });

    gsap.to(controls.target, {
      x: 0,
      y: 0.6,
      z: 0,
      duration: 1.2
    });
  }

  // ------------------------------------------------------------------------
  // 7. INTERACTIVE 3D ANIMATIONS (EXPLODE, DOORS)
  // ------------------------------------------------------------------------
  function triggerExplosionAnimation(explode) {
    isExploded = explode;
    const duration = 1.2;

    gsap.to(hoodMesh.position, {
      y: explode ? 1.68 : 0.94,
      z: explode ? 1.68 : 1.26,
      duration: duration,
      ease: 'back.out(1.2)'
    });

    gsap.to(engineGroup.position, {
      y: explode ? 1.38 : 0.78,
      duration: duration,
      ease: 'back.out(1.2)'
    });

    gsap.to(doorLeftGroup.rotation, {
      z: explode ? Math.PI / 3 : 0,
      x: explode ? -Math.PI / 8 : 0,
      duration: duration,
      ease: 'power2.out'
    });
    gsap.to(doorRightGroup.rotation, {
      z: explode ? -Math.PI / 3 : 0,
      x: explode ? -Math.PI / 8 : 0,
      duration: duration,
      ease: 'power2.out'
    });

    gsap.to(spoilerMesh.position, {
      y: explode ? 1.42 : 1.1,
      duration: duration,
      ease: 'power2.out'
    });

    wheels.forEach((w, index) => {
      const isLeft = index % 2 === 0;
      gsap.to(w.position, {
        x: explode ? (isLeft ? -1.38 : 1.38) : (isLeft ? -1.08 : 1.08),
        duration: duration,
        ease: 'power2.out'
      });
    });

    playAudioSynth('click');
  }

  function toggleDoors() {
    doorsOpen = !doorsOpen;
    const angleLeft = doorsOpen ? Math.PI / 3 : 0;
    const angleRight = doorsOpen ? -Math.PI / 3 : 0;

    gsap.to(doorLeftGroup.rotation, { z: angleLeft, duration: 0.8, ease: 'back.out(1.4)' });
    gsap.to(doorRightGroup.rotation, { z: angleRight, duration: 0.8, ease: 'back.out(1.4)' });

    playAudioSynth('door');
  }

  function toggleHeadlights() {
    headlightsOn = !headlightsOn;
    headlights.forEach(light => {
      light.intensity = headlightsOn ? 4.5 : 0.0;
    });
    playAudioSynth('click');
  }

  // ------------------------------------------------------------------------
  // 8. CONFIGURATOR & UI EVENT HANDLERS
  // ------------------------------------------------------------------------
  function setupConfigurator() {
    const colorBtns = document.querySelectorAll('.color-btn');
    const colorNameSpan = document.getElementById('selected-color-name');

    colorBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        colorBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const hexColor = btn.getAttribute('data-color');
        const colorName = btn.getAttribute('data-name');
        colorNameSpan.textContent = `Selected: ${colorName}`;

        gsap.to(carPaintMaterial.color, {
          r: new THREE.Color(hexColor).r,
          g: new THREE.Color(hexColor).g,
          b: new THREE.Color(hexColor).b,
          duration: 0.8
        });

        playAudioSynth('click');
      });
    });

    const wheelBtns = document.querySelectorAll('.wheel-btn');
    wheelBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        wheelBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const style = btn.getAttribute('data-wheel');
        let newColor = 0xdcdcdc;
        if (style === 'matte') newColor = 0x222222;
        if (style === 'gold') newColor = 0xd4af37;

        gsap.to(rimMaterial.color, {
          r: new THREE.Color(newColor).r,
          g: new THREE.Color(newColor).g,
          b: new THREE.Color(newColor).b,
          duration: 0.6
        });

        playAudioSynth('click');
      });
    });

    const ambientBtns = document.querySelectorAll('.ambient-btn');
    ambientBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        ambientBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const hexColor = btn.getAttribute('data-color');
        ambientLightsInside.forEach(lightStrip => {
          gsap.to(lightStrip.material.color, {
            r: new THREE.Color(hexColor).r,
            g: new THREE.Color(hexColor).g,
            b: new THREE.Color(hexColor).b,
            duration: 0.6
          });
          gsap.to(lightStrip.material.emissive, {
            r: new THREE.Color(hexColor).r,
            g: new THREE.Color(hexColor).g,
            b: new THREE.Color(hexColor).b,
            duration: 0.6
          });
        });

        playAudioSynth('click');
      });
    });

    const modeBtns = document.querySelectorAll('.mode-btn');
    modeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        modeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        playAudioSynth('click');
      });
    });

    const lightBtns = document.querySelectorAll('.light-btn');
    lightBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        lightBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const preset = btn.getAttribute('data-light');
        if (preset === 'asphalt') {
          gsap.to(spotlightFill.color, { r: 0.83, g: 0.68, b: 0.21, duration: 0.8 });
          gsap.to(scene.fog, { density: 0.035, duration: 0.8 });
        } else if (preset === 'neon') {
          gsap.to(spotlightFill.color, { r: 0.0, g: 0.94, b: 1.0, duration: 0.8 });
          gsap.to(scene.fog, { density: 0.02, duration: 0.8 });
        } else if (preset === 'sunset') {
          gsap.to(spotlightFill.color, { r: 1.0, g: 0.35, b: 0.1, duration: 0.8 });
          gsap.to(scene.fog, { density: 0.04, duration: 0.8 });
        }

        playAudioSynth('click');
      });
    });

    document.getElementById('toggle-headlights-btn').addEventListener('click', toggleHeadlights);
    document.getElementById('toggle-doors-btn').addEventListener('click', toggleDoors);
  }

  // ------------------------------------------------------------------------
  // 9. FLOATING CONTROLS & UI EVENT HANDLERS
  // ------------------------------------------------------------------------
  function setupUIControls() {
    const btnRotate = document.getElementById('ctrl-rotate');
    const btnExplode = document.getElementById('ctrl-explode');
    const btnLights = document.getElementById('ctrl-lights');
    const btnDoors = document.getElementById('ctrl-doors');
    const btnReset = document.getElementById('ctrl-reset');

    // Rev Engine & Speedometer Focus Buttons
    document.getElementById('rev-engine-btn').addEventListener('click', triggerEngineStartAndRev);
    document.getElementById('btn-enter-cockpit').addEventListener('click', triggerEngineStartAndRev);
    document.getElementById('hud-rev-trigger').addEventListener('click', triggerEngineStartAndRev);
    document.getElementById('exit-cockpit-btn').addEventListener('click', exitCockpitView);

    // 360 Rotate Mode Toggle
    btnRotate.addEventListener('click', () => {
      is360Mode = !is360Mode;
      controls.enabled = is360Mode;
      btnRotate.classList.toggle('active', is360Mode);
      playAudioSynth('click');
    });

    document.getElementById('hero-360-btn').addEventListener('click', () => {
      is360Mode = true;
      controls.enabled = true;
      btnRotate.classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      playAudioSynth('click');
    });

    // Hero Explode Button
    document.getElementById('hero-explode-btn').addEventListener('click', () => {
      triggerExplosionAnimation(!isExploded);
      btnExplode.classList.toggle('active', isExploded);
    });

    // Section 3 Disassembly Buttons
    document.getElementById('btn-explode').addEventListener('click', () => {
      triggerExplosionAnimation(true);
    });
    document.getElementById('btn-open-doors').addEventListener('click', toggleDoors);
    document.getElementById('btn-rejoint').addEventListener('click', () => {
      triggerExplosionAnimation(false);
      gsap.to(carPaintMaterial.color, { r: 0.5, g: 0.04, b: 0.07, duration: 1.0 });
      gsap.to(carGroup.position, { y: -0.08, duration: 0.8 });
    });

    // Control Bar Action Triggers
    btnExplode.addEventListener('click', () => {
      triggerExplosionAnimation(!isExploded);
      btnExplode.classList.toggle('active', isExploded);
    });

    btnLights.addEventListener('click', toggleHeadlights);
    btnDoors.addEventListener('click', toggleDoors);

    btnReset.addEventListener('click', () => {
      isExploded = false;
      doorsOpen = false;
      is360Mode = false;
      inCockpitView = false;
      controls.enabled = false;
      document.getElementById('cockpit-hud').classList.remove('active');

      triggerExplosionAnimation(false);
      gsap.to(carGroup.position, { x: 0, y: 0, z: 0, duration: 0.8 });
      gsap.to(carGroup.rotation, { x: 0, y: 0, z: 0, duration: 0.8 });
      gsap.to(camera.position, { x: 3.8, y: 1.8, z: 6.8, duration: 1.2, ease: 'power2.inOut' });
      gsap.to(controls.target, { x: 0, y: 0.6, z: 0, duration: 1.2 });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Model Selector Trim Cards
    const selectModelBtns = document.querySelectorAll('.select-model-btn');
    selectModelBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const model = btn.getAttribute('data-model');
        currentModel = model;
        
        if (model === 'sport') {
          gsap.to(carPaintMaterial.color, { r: 0.5, g: 0.04, b: 0.07, duration: 0.8 });
        } else if (model === 'gt') {
          gsap.to(carPaintMaterial.color, { r: 0.04, g: 0.04, b: 0.05, duration: 0.8 });
        } else if (model === 'lx') {
          gsap.to(carPaintMaterial.color, { r: 0.83, g: 0.68, b: 0.21, duration: 0.8 });
        }

        document.getElementById('test-drive-modal').classList.add('active');
        playAudioSynth('click');
      });
    });

    // Test Drive Modal Logic
    const modalOverlay = document.getElementById('test-drive-modal');
    const openModalBtns = document.querySelectorAll('.trigger-test-drive, #open-test-drive-btn');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const form = document.getElementById('test-drive-form');
    const successMsg = document.getElementById('modal-success-msg');

    openModalBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        modalOverlay.classList.add('active');
      });
    });

    closeModalBtn.addEventListener('click', () => {
      modalOverlay.classList.remove('active');
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      form.style.display = 'none';
      successMsg.classList.remove('hidden');
      playAudioSynth('rev');
    });

    document.getElementById('close-success-btn').addEventListener('click', () => {
      modalOverlay.classList.remove('active');
      setTimeout(() => {
        form.style.display = 'block';
        successMsg.classList.add('hidden');
      }, 500);
    });

    // Mobile Menu Drawer
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const closeMobileBtn = document.getElementById('close-mobile-menu');

    mobileBtn.addEventListener('click', () => mobileMenu.classList.add('active'));
    closeMobileBtn.addEventListener('click', () => mobileMenu.classList.remove('active'));
    document.querySelectorAll('.mobile-link').forEach(link => {
      link.addEventListener('click', () => mobileMenu.classList.remove('active'));
    });
  }

  // ------------------------------------------------------------------------
  // 10. WEB AUDIO API SYNTHESIZER (ENGINE REV & SOUND FX)
  // ------------------------------------------------------------------------
  function playAudioSynth(type) {
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      const now = audioCtx.currentTime;

      if (type === 'rev') {
        const osc1 = audioCtx.createOscillator();
        const osc2 = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const filter = audioCtx.createBiquadFilter();

        osc1.type = 'sawtooth';
        osc2.type = 'square';

        osc1.frequency.setValueAtTime(80, now);
        osc1.frequency.exponentialRampToValueAtTime(360, now + 0.6);
        osc1.frequency.exponentialRampToValueAtTime(90, now + 1.8);

        osc2.frequency.setValueAtTime(40, now);
        osc2.frequency.exponentialRampToValueAtTime(180, now + 0.6);
        osc2.frequency.exponentialRampToValueAtTime(45, now + 1.8);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(300, now);
        filter.frequency.exponentialRampToValueAtTime(1800, now + 0.6);
        filter.frequency.exponentialRampToValueAtTime(350, now + 1.8);

        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.45, now + 0.4);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.9);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 1.9);
        osc2.stop(now + 1.9);
      } else if (type === 'click') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.08);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.08);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.08);
      } else if (type === 'door') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.linearRampToValueAtTime(60, now + 0.3);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.35);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.35);
      }
    } catch (e) {
      console.warn("Audio Context init blocked until user interaction.");
    }
  }

  // ------------------------------------------------------------------------
  // 11. ANIMATED STAT COUNTERS
  // ------------------------------------------------------------------------
  function animateHeroStats() {
    const specValues = document.querySelectorAll('.spec-value');
    specValues.forEach(el => {
      const target = parseFloat(el.getAttribute('data-target'));
      const isDecimal = el.getAttribute('data-decimal') === '1';

      gsap.to({ val: 0 }, {
        val: target,
        duration: 2.0,
        ease: 'power2.out',
        onUpdate: function () {
          el.textContent = isDecimal ? this.targets()[0].val.toFixed(1) : Math.floor(this.targets()[0].val);
        }
      });
    });
  }

  // ------------------------------------------------------------------------
  // 12. RENDER LOOP & WINDOW RESIZE
  // ------------------------------------------------------------------------
  function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  function animate() {
    requestAnimationFrame(animate);

    if (!is360Mode && !inCockpitView && carGroup) {
      wheels.forEach(w => {
        w.children[0].rotation.x += 0.002;
      });
    }

    if (controls.enabled) {
      controls.update();
    }

    renderer.render(scene, camera);
  }

  // ------------------------------------------------------------------------
  // START SHOWROOM ENGINE
  // ------------------------------------------------------------------------
  initThree();
  setupScrollAnimations();
  setupConfigurator();
  setupUIControls();
  animate();

});
