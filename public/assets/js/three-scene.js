/**
 * THREE.JS 3D SCENE:
 * 1. Interactive Interlocking 3D Golden Wedding Rings with Diamond
 * 2. 3D Floating & Fluttering Rose Petals background across viewport
 */

(function () {
  'use strict';

  // --- 1. HERO 3D RINGS SCENE ---
  const ringCanvas = document.getElementById('hero-rings-canvas');
  if (ringCanvas && typeof THREE !== 'undefined') {
    initRingsScene(ringCanvas);
  }

  // --- 2. GLOBAL 3D FLOATING PETALS SCENE ---
  const petalsCanvasContainer = document.getElementById('three-canvas-container');
  if (petalsCanvasContainer && typeof THREE !== 'undefined') {
    initPetalsScene(petalsCanvasContainer);
  }

  function initRingsScene(canvas) {
    const rect = canvas.getBoundingClientRect();
    const width = rect.width || 360;
    const height = rect.height || 240;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 7.5);

    const renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xfff6ea, 1.2);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xfff2cc, 2.5);
    dirLight1.position.set(5, 8, 6);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xd4af37, 2.0);
    dirLight2.position.set(-5, -4, 4);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0xffffff, 3.0, 15);
    pointLight.position.set(0, 2, 4);
    scene.add(pointLight);

    // Group for both rings
    const ringsGroup = new THREE.Group();
    scene.add(ringsGroup);

    // Gold Material
    const goldMaterial = new THREE.MeshStandardMaterial({
      color: 0xdeb841,
      metalness: 0.92,
      roughness: 0.18,
      envMapIntensity: 1.5
    });

    const innerBandMaterial = new THREE.MeshStandardMaterial({
      color: 0xf3e5ab,
      metalness: 0.85,
      roughness: 0.25
    });

    // Ring 1 (Jon - Groom's Band, slightly wider, classic beveled comfort fit)
    const ringGeo1 = new THREE.TorusGeometry(1.4, 0.22, 32, 100);
    const ring1 = new THREE.Mesh(ringGeo1, goldMaterial);
    ring1.position.set(-0.65, 0, 0);
    ring1.rotation.set(0.6, 0.4, 0.2);
    ringsGroup.add(ring1);

    // Ring 2 (Mega - Bride's Ring, interlocking with sparkling solitaire diamond)
    const ringGeo2 = new THREE.TorusGeometry(1.3, 0.18, 32, 100);
    const ring2 = new THREE.Mesh(ringGeo2, goldMaterial);
    ring2.position.set(0.65, 0, 0);
    ring2.rotation.set(-0.5, -0.6, 0.3);
    ringsGroup.add(ring2);

    // Diamond Crown Mount on Ring 2
    const diamondGroup = new THREE.Group();
    
    // Prongs
    const prongGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.3, 8);
    for (let i = 0; i < 4; i++) {
      const prong = new THREE.Mesh(prongGeo, goldMaterial);
      const angle = (i * Math.PI) / 2;
      prong.position.set(Math.cos(angle) * 0.15, 1.45, Math.sin(angle) * 0.15);
      prong.rotation.x = 0.1;
      diamondGroup.add(prong);
    }

    // Diamond Gem
    const diamondGeo = new THREE.OctahedronGeometry(0.28, 2);
    const diamondMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.9,
      opacity: 1,
      transparent: true,
      roughness: 0.05,
      ior: 2.4, // Diamond IOR
      metalness: 0.1,
      reflectivity: 0.95,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1
    });
    const diamond = new THREE.Mesh(diamondGeo, diamondMat);
    diamond.position.set(0, 1.52, 0);
    diamondGroup.add(diamond);

    ring2.add(diamondGroup);

    // Sparkles around rings
    const sparkleGeo = new THREE.BufferGeometry();
    const sparkleCount = 45;
    const sparklePos = new Float32Array(sparkleCount * 3);
    for (let i = 0; i < sparkleCount * 3; i += 3) {
      sparklePos[i] = (Math.random() - 0.5) * 5;
      sparklePos[i + 1] = (Math.random() - 0.5) * 4;
      sparklePos[i + 2] = (Math.random() - 0.5) * 3;
    }
    sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sparklePos, 3));
    const sparkleMat = new THREE.PointsMaterial({
      color: 0xffe6a2,
      size: 0.08,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });
    const sparkles = new THREE.Points(sparkleGeo, sparkleMat);
    ringsGroup.add(sparkles);

    // Mouse / Touch Interaction
    let targetRotX = 0;
    let targetRotY = 0;
    let mouseX = 0;
    let mouseY = 0;

    window.addEventListener('mousemove', (e) => {
      mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
      targetRotY = mouseX * 0.5;
      targetRotX = mouseY * 0.4;
    });

    let touchStartX = 0;
    canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length > 0) touchStartX = e.touches[0].clientX;
    }, { passive: true });

    canvas.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) {
        const delta = (e.touches[0].clientX - touchStartX) * 0.01;
        ringsGroup.rotation.y += delta;
        touchStartX = e.touches[0].clientX;
      }
    }, { passive: true });

    // Handle Resize
    function onResize() {
      const newRect = canvas.getBoundingClientRect();
      const w = newRect.width || canvas.clientWidth || 360;
      const h = newRect.height || canvas.clientHeight || 240;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    window.addEventListener('resize', onResize);

    // Animation Loop
    let clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Gentle floating oscillation
      ringsGroup.position.y = Math.sin(elapsedTime * 1.5) * 0.12;

      // Slow rotation
      ringsGroup.rotation.y += (targetRotY - ringsGroup.rotation.y) * 0.04 + 0.005;
      ringsGroup.rotation.x += (targetRotX - ringsGroup.rotation.x) * 0.04;
      ringsGroup.rotation.z = Math.sin(elapsedTime * 0.8) * 0.06;

      // Solitaire Diamond shimmer
      diamond.rotation.y = elapsedTime * 0.8;
      diamond.rotation.x = Math.sin(elapsedTime) * 0.2;

      renderer.render(scene, camera);
    }
    animate();
  }

  function initPetalsScene(container) {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 20;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    container.appendChild(renderer.domElement);

    // Light for petals
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffe4d9, 1.5);
    dirLight.position.set(2, 5, 5);
    scene.add(dirLight);

    // Curved Petal Geometry using Parametric curved plane
    const petalGeo = new THREE.PlaneGeometry(0.65, 0.9, 4, 4);
    // Curve vertices to mimic organic rose/sakura petal
    const pos = petalGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = -Math.sin((y + 0.45) * Math.PI) * 0.18 - Math.abs(x) * 0.08;
      pos.setZ(i, z);
    }
    petalGeo.computeVertexNormals();

    // Rose & Gold Materials
    const rosePetalMat = new THREE.MeshStandardMaterial({
      color: 0xdf828c, // Soft romantic rose blush
      roughness: 0.6,
      metalness: 0.1,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.82
    });

    const goldPetalMat = new THREE.MeshStandardMaterial({
      color: 0xe6ca75, // Golden sparkle petal
      roughness: 0.4,
      metalness: 0.5,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75
    });

    // Create 45 Petal Meshes
    const petalCount = 40;
    const petals = [];

    for (let i = 0; i < petalCount; i++) {
      const mat = (i % 5 === 0) ? goldPetalMat : rosePetalMat;
      const mesh = new THREE.Mesh(petalGeo, mat);
      
      mesh.position.x = (Math.random() - 0.5) * 30;
      mesh.position.y = (Math.random() - 0.5) * 35;
      mesh.position.z = (Math.random() - 0.5) * 15;

      mesh.rotation.x = Math.random() * Math.PI * 2;
      mesh.rotation.y = Math.random() * Math.PI * 2;
      mesh.rotation.z = Math.random() * Math.PI * 2;

      const scale = 0.6 + Math.random() * 0.7;
      mesh.scale.set(scale, scale, scale);

      // Random drift velocities
      mesh.userData = {
        speedY: 0.02 + Math.random() * 0.035,
        speedX: (Math.random() - 0.5) * 0.015,
        rotSpeedX: (Math.random() - 0.5) * 0.03,
        rotSpeedY: (Math.random() - 0.5) * 0.025,
        rotSpeedZ: (Math.random() - 0.5) * 0.02,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 1 + Math.random() * 2
      };

      scene.add(mesh);
      petals.push(mesh);
    }

    // Scroll reaction
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;
    window.addEventListener('scroll', () => {
      const currentScrollY = window.scrollY;
      scrollVelocity = (currentScrollY - lastScrollY) * 0.02;
      lastScrollY = currentScrollY;
    }, { passive: true });

    // Window Resize
    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Petal Animation Loop
    let clock = new THREE.Clock();
    function animatePetals() {
      requestAnimationFrame(animatePetals);
      const delta = clock.getDelta();
      const time = clock.getElapsedTime();

      // Dampen scroll velocity
      scrollVelocity *= 0.95;

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        const u = p.userData;

        // Fall down with wind sway
        p.position.y -= (u.speedY + Math.abs(scrollVelocity) * 0.05);
        p.position.x += Math.sin(time * u.swaySpeed + u.swayPhase) * 0.02 + u.speedX;

        // Tumble rotation
        p.rotation.x += u.rotSpeedX;
        p.rotation.y += u.rotSpeedY;
        p.rotation.z += u.rotSpeedZ;

        // Reset if fell below bottom
        if (p.position.y < -18) {
          p.position.y = 18;
          p.position.x = (Math.random() - 0.5) * 30;
          p.position.z = (Math.random() - 0.5) * 15;
        }
      }

      renderer.render(scene, camera);
    }
    animatePetals();
  }
})();
