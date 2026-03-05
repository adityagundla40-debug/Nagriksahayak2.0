// ============================================
// NAGRIK SAHAYAK - Interactive 3D Landing Page
// ============================================

// === GLOBALS ===
let scene, camera, renderer, clock;
let cityGroup, garbageGroup, cleanGroup;
const mouse = { x: 0, y: 0 };

// === INIT THREE.JS ===
function initThree() {
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a0a0f, 0.015);
    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 8, 25);
    renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('three-canvas'), antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    clock = new THREE.Clock();

    // Lights
    const ambient = new THREE.AmbientLight(0x1a1a2e, 0.5);
    scene.add(ambient);
    const dirLight = new THREE.DirectionalLight(0x00f0ff, 0.4);
    dirLight.position.set(10, 20, 10);
    scene.add(dirLight);
    const pointLight1 = new THREE.PointLight(0x00f0ff, 1, 50);
    pointLight1.position.set(-10, 10, 5);
    scene.add(pointLight1);
    const pointLight2 = new THREE.PointLight(0x00ff88, 0.8, 50);
    pointLight2.position.set(10, 8, -5);
    scene.add(pointLight2);

    buildCity();
    buildGarbage();
    buildCleanElements();
    animate();
}

// === BUILD CITY ===
function buildCity() {
    cityGroup = new THREE.Group();
    const buildingMat = (color) => new THREE.MeshPhongMaterial({ color, emissive: color, emissiveIntensity: 0.05, flatShading: true });
    const colors = [0x1a1a2e, 0x16213e, 0x0f3460, 0x252540, 0x1b1b3a];
    // Ground
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), new THREE.MeshPhongMaterial({ color: 0x0a0a12 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    cityGroup.add(ground);
    // Road
    const road = new THREE.Mesh(new THREE.PlaneGeometry(6, 100), new THREE.MeshPhongMaterial({ color: 0x1a1a1a }));
    road.rotation.x = -Math.PI / 2; road.position.y = 0.01;
    cityGroup.add(road);
    // Road lines
    for (let i = -45; i < 45; i += 4) {
        const line = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 1.5), new THREE.MeshBasicMaterial({ color: 0x333333 }));
        line.rotation.x = -Math.PI / 2; line.position.set(0, 0.02, i);
        cityGroup.add(line);
    }
    // Buildings
    for (let i = 0; i < 40; i++) {
        const w = 1.5 + Math.random() * 3, h = 3 + Math.random() * 12, d = 1.5 + Math.random() * 3;
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), buildingMat(colors[Math.floor(Math.random() * colors.length)]));
        const side = i % 2 === 0 ? -1 : 1;
        b.position.set(side * (5 + Math.random() * 15), h / 2, -40 + Math.random() * 80);
        b.castShadow = true;
        // Windows
        const winMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.2 + Math.random() * 0.3 });
        for (let wy = 1; wy < h - 1; wy += 1.5) {
            for (let wx = -w / 3; wx <= w / 3; wx += w / 3) {
                if (Math.random() > 0.4) {
                    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.6), winMat);
                    win.position.set(b.position.x + wx, wy, b.position.z + d / 2 + 0.01);
                    cityGroup.add(win);
                }
            }
        }
        cityGroup.add(b);
    }
    scene.add(cityGroup);
}

// === BUILD GARBAGE ===
function buildGarbage() {
    garbageGroup = new THREE.Group();
    const garbageColors = [0x4a3728, 0x3d3d00, 0x2d4a1e, 0x5a3a1a, 0x4a4a30];
    // Garbage piles — placed on sidewalks, not on the road
    for (let i = 0; i < 15; i++) {
        const pile = new THREE.Group();
        for (let j = 0; j < 3 + Math.floor(Math.random() * 4); j++) {
            const g = new THREE.Mesh(
                Math.random() > 0.5 ? new THREE.BoxGeometry(0.3 + Math.random() * 0.5, 0.2 + Math.random() * 0.4, 0.3 + Math.random() * 0.5)
                    : new THREE.SphereGeometry(0.15 + Math.random() * 0.2, 6, 6),
                new THREE.MeshPhongMaterial({ color: garbageColors[Math.floor(Math.random() * garbageColors.length)], flatShading: true })
            );
            g.position.set((Math.random() - 0.5) * 1.2, Math.random() * 0.3, (Math.random() - 0.5) * 1.2);
            g.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
            pile.add(g);
        }
        // Place on sidewalks: x between 3.5-6 on either side
        const side = i % 2 === 0 ? 1 : -1;
        const xPos = side * (3.8 + Math.random() * 2.5);
        pile.position.set(xPos, 0, -30 + Math.random() * 60);
        pile.visible = false;
        garbageGroup.add(pile);
    }
    // Bins
    for (let i = 0; i < 6; i++) {
        const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.35, 0.8, 8), new THREE.MeshPhongMaterial({ color: 0x2a4a2a, flatShading: true }));
        bin.position.set(3.5 * (i % 2 === 0 ? 1 : -1), 0.4, -20 + i * 8);
        const overflow = new THREE.Mesh(new THREE.SphereGeometry(0.25, 6, 6), new THREE.MeshPhongMaterial({ color: 0x4a3728, flatShading: true }));
        overflow.position.y = 0.5;
        bin.add(overflow);
        bin.visible = false;
        garbageGroup.add(bin);
    }
    scene.add(garbageGroup);
}

// === BUILD CLEAN ELEMENTS ===
function buildCleanElements() {
    cleanGroup = new THREE.Group();
    // Trees — placed along sidewalks, evenly on both sides of the road
    for (let i = 0; i < 20; i++) {
        const tree = new THREE.Group();
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 1.5, 6), new THREE.MeshPhongMaterial({ color: 0x4a3020, flatShading: true }));
        trunk.position.y = 0.75;
        tree.add(trunk);
        const leaves = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2, 6), new THREE.MeshPhongMaterial({ color: 0x00aa44, flatShading: true, emissive: 0x004422, emissiveIntensity: 0.2 }));
        leaves.position.y = 2.2;
        tree.add(leaves);
        // Place trees on sidewalks: alternating sides, x between 4-10
        const side = i % 2 === 0 ? 1 : -1;
        const xPos = side * (4 + Math.random() * 6);
        tree.position.set(xPos, 0, -35 + i * 3.5);
        tree.visible = false;
        tree.scale.set(0, 0, 0);
        cleanGroup.add(tree);
    }
    // Flowers — placed on sidewalks next to buildings
    for (let i = 0; i < 30; i++) {
        const flower = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 6), new THREE.MeshBasicMaterial({ color: [0xff6699, 0xffcc00, 0xff6b35, 0xaa55ff][Math.floor(Math.random() * 4)] }));
        // Place flowers on sidewalks: x between 3.5-8 on either side
        const side = i % 2 === 0 ? 1 : -1;
        const xPos = side * (3.8 + Math.random() * 4);
        flower.position.set(xPos, 0.1, -30 + Math.random() * 60);
        flower.visible = false;
        flower.scale.set(0, 0, 0);
        cleanGroup.add(flower);
    }
    scene.add(cleanGroup);
}

// === ANIMATE LOOP ===
function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    // Subtle camera sway
    camera.position.x += (mouse.x * 2 - camera.position.x) * 0.02;
    camera.position.y += (8 + mouse.y * 1 - camera.position.y) * 0.02;
    camera.lookAt(0, 3, 0);
    // Animate windows glow
    cityGroup.children.forEach(c => {
        if (c.material && c.material.opacity && c.material.color.getHex() === 0x00f0ff) {
            c.material.opacity = 0.2 + Math.sin(t * 2 + c.position.x) * 0.15;
        }
    });
    renderer.render(scene, camera);
}

// === PRELOADER ===
function initPreloader() {
    const bar = document.getElementById('loader-bar');
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress >= 100) { progress = 100; clearInterval(interval); }
        bar.style.width = progress + '%';
        if (progress >= 100) {
            setTimeout(() => {
                gsap.to('#preloader', {
                    opacity: 0, duration: 0.8, onComplete: () => {
                        document.getElementById('preloader').style.display = 'none';
                        initHeroAnimations();
                    }
                });
            }, 400);
        }
    }, 100);
}

// === HERO ANIMATIONS ===
function initHeroAnimations() {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.to('.hero-tag', { opacity: 1, y: 0, duration: 1 })
        .to('.hero-title', { opacity: 1, y: 0, duration: 1.2 }, '-=0.6')
        .to('.hero-subtitle', { opacity: 1, y: 0, duration: 1 }, '-=0.6')
        .to('.hero-cta', { opacity: 1, y: 0, duration: 0.8 }, '-=0.4')
        .to('.scroll-indicator', { opacity: 1, duration: 1 }, '-=0.2');
    // Particles
    const particleContainer = document.getElementById('hero-particles');
    for (let i = 0; i < 30; i++) {
        const p = document.createElement('div');
        p.className = 'hero-particle';
        p.style.left = Math.random() * 100 + '%';
        p.style.top = Math.random() * 100 + '%';
        p.style.setProperty('--dur', (3 + Math.random() * 4) + 's');
        p.style.animationDelay = Math.random() * 3 + 's';
        if (Math.random() > 0.5) p.style.background = 'rgba(0, 255, 136, 0.3)';
        particleContainer.appendChild(p);
    }
}

// === SCROLL ANIMATIONS ===
function initScrollAnimations() {
    gsap.registerPlugin(ScrollTrigger);
    // Navbar
    ScrollTrigger.create({
        start: 'top -80', onUpdate: self => {
            document.getElementById('navbar').classList.toggle('scrolled', self.progress > 0);
        }
    });
    // Scroll progress
    gsap.to('#scroll-progress', { width: '100%', ease: 'none', scrollTrigger: { trigger: 'body', start: 'top top', end: 'bottom bottom', scrub: 0.3 } });
    // Camera movement on scroll
    gsap.to(camera.position, { z: 5, y: 12, scrollTrigger: { trigger: '#problem', start: 'top bottom', end: 'bottom top', scrub: 1 } });

    // === PROBLEM SECTION ===
    gsap.from('.problem-text > *', { opacity: 0, y: 60, stagger: 0.15, duration: 1, scrollTrigger: { trigger: '#problem', start: 'top 70%' } });
    gsap.from('.problem-visual', { opacity: 0, x: 60, duration: 1.2, scrollTrigger: { trigger: '#problem', start: 'top 60%' } });
    gsap.from('.stat-card', { opacity: 0, y: 30, stagger: 0.2, scrollTrigger: { trigger: '.stat-card', start: 'top 80%' } });

    // Show garbage
    ScrollTrigger.create({
        trigger: '#problem', start: 'top 50%', onEnter: () => {
            garbageGroup.children.forEach((g, i) => {
                setTimeout(() => { g.visible = true; gsap.from(g.scale, { x: 0, y: 0, z: 0, duration: 0.6, ease: 'back.out(2)' }); }, i * 100);
            });
        }
    });

    // Hotspots
    gsap.to('.hotspot-1', { opacity: 1, duration: 0.5, scrollTrigger: { trigger: '#problem', start: 'top 40%' } });
    gsap.to('.hotspot-2', { opacity: 1, duration: 0.5, delay: 0.3, scrollTrigger: { trigger: '#problem', start: 'top 40%' } });
    gsap.to('.hotspot-3', { opacity: 1, duration: 0.5, delay: 0.6, scrollTrigger: { trigger: '#problem', start: 'top 40%' } });

    // === DETECTION SECTION ===
    const detTl = gsap.timeline({ scrollTrigger: { trigger: '#detection', start: 'top 60%' } });
    detTl.from('.detection-viewport', { opacity: 0, y: 80, duration: 1 })
        .add(() => document.querySelector('.scan-line').classList.add('active'))
        .to('.bbox-1', { opacity: 1, duration: 0.4 }, '+=0.5')
        .to('.bbox-2', { opacity: 1, duration: 0.4 }, '-=0.1')
        .to('.bbox-3', { opacity: 1, duration: 0.4 }, '-=0.1');
    gsap.from('.detection-stat', { opacity: 0, y: 30, stagger: 0.1, scrollTrigger: { trigger: '.detection-stat', start: 'top 85%' } });

    // Counters
    ScrollTrigger.create({
        trigger: '#detection', start: 'top 60%', once: true, onEnter: () => {
            document.querySelectorAll('.counter').forEach(el => {
                const target = parseInt(el.dataset.target);
                gsap.to({ val: 0 }, { val: target, duration: 2, ease: 'power2.out', onUpdate: function () { el.textContent = Math.floor(this.targets()[0].val); } });
            });
        }
    });

    // === MAP SECTION ===
    gsap.from('#map .section-tag, #map h2', { opacity: 0, y: 40, stagger: 0.15, scrollTrigger: { trigger: '#map', start: 'top 70%' } });
    gsap.from('#map-canvas-container', { opacity: 0, scale: 0.9, duration: 1.2, scrollTrigger: { trigger: '#map', start: 'top 60%' } });

    // Map markers
    document.querySelectorAll('.map-marker').forEach((m, i) => {
        gsap.to(m, { opacity: 1, duration: 0.3, delay: i * 0.3, scrollTrigger: { trigger: '#map', start: 'top 50%' } });
    });

    // Alert cards
    gsap.to('.alert-1', { opacity: 1, y: 0, duration: 0.8, scrollTrigger: { trigger: '#map', start: 'top 50%' } });
    gsap.to('.alert-2', { opacity: 1, y: 0, duration: 0.8, delay: 0.5, scrollTrigger: { trigger: '#map', start: 'top 50%' } });
    gsap.to('.alert-3', { opacity: 1, y: 0, duration: 0.8, delay: 1, scrollTrigger: { trigger: '#map', start: 'top 50%' } });

    // === ROUTE SECTION ===
    gsap.from('.route-visual', { opacity: 0, y: 60, duration: 1.2, scrollTrigger: { trigger: '#route', start: 'top 60%' } });
    // Route path draw
    const routePath = document.getElementById('route-path');
    if (routePath) {
        const len = routePath.getTotalLength();
        routePath.style.strokeDasharray = len;
        routePath.style.strokeDashoffset = len;
        gsap.to(routePath, { strokeDashoffset: 0, duration: 3, ease: 'power2.inOut', scrollTrigger: { trigger: '#route', start: 'top 50%' } });
    }
    // Route stops
    gsap.to('.route-stop', { opacity: 1, stagger: 0.5, scrollTrigger: { trigger: '#route', start: 'top 50%' } });
    // Truck
    gsap.to('#truck-icon', { opacity: 1, left: '90%', top: '30%', duration: 3, ease: 'power2.inOut', scrollTrigger: { trigger: '#route', start: 'top 50%' } });

    // === TRANSFORM SECTION ===
    gsap.from('.transform-title', { opacity: 0, y: 60, duration: 1.2, scrollTrigger: { trigger: '#transform', start: 'top 60%' } });
    gsap.from('.transform-stat', { opacity: 0, y: 40, stagger: 0.15, scrollTrigger: { trigger: '.transform-stat', start: 'top 85%' } });

    // Transformation: hide garbage, show clean
    ScrollTrigger.create({
        trigger: '#transform', start: 'top 50%', onEnter: () => {
            garbageGroup.children.forEach((g, i) => {
                gsap.to(g.scale, { x: 0, y: 0, z: 0, duration: 0.5, delay: i * 0.05, onComplete: () => g.visible = false });
            });
            cleanGroup.children.forEach((c, i) => {
                setTimeout(() => {
                    c.visible = true;
                    gsap.to(c.scale, { x: 1, y: 1, z: 1, duration: 0.8, ease: 'back.out(2)' });
                }, 500 + i * 80);
            });
            // Brighten scene
            gsap.to(scene.fog, { density: 0.008, duration: 2 });
        }
    });

    // === DEMO SECTION ===
    gsap.from('.demo-text > *', { opacity: 0, y: 50, stagger: 0.15, scrollTrigger: { trigger: '#demo', start: 'top 70%' } });
    gsap.from('.demo-ui', { opacity: 0, x: 60, duration: 1.2, scrollTrigger: { trigger: '#demo', start: 'top 60%' } });
}

// === DEMO INTERACTION ===
function initDemoInteraction() {
    const uploadArea = document.getElementById('upload-area');
    const analyzeBtn = document.getElementById('analyze-btn');
    const steps = ['step-upload', 'step-detect', 'step-map'];

    uploadArea.addEventListener('click', () => {
        uploadArea.innerHTML = `
            <div class="w-16 h-16 mx-auto rounded-2xl bg-accent-green/20 flex items-center justify-center mb-4">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" class="text-accent-green">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M5 13l4 4L19 7"/>
                </svg>
            </div>
            <p class="text-sm text-accent-green font-space">garbage_photo_01.jpg uploaded</p>
            <p class="text-xs text-gray-500 mt-1">2.4 MB • Ready for analysis</p>`;
        document.getElementById(steps[0]).classList.add('active', 'completed');
        document.getElementById(steps[0]).querySelector('.step-check').style.display = 'block';
    });

    ['dragover', 'dragenter'].forEach(e => uploadArea.addEventListener(e, (ev) => { ev.preventDefault(); uploadArea.classList.add('dragover'); }));
    ['dragleave', 'drop'].forEach(e => uploadArea.addEventListener(e, () => uploadArea.classList.remove('dragover')));

    analyzeBtn.addEventListener('click', () => {
        analyzeBtn.disabled = true;
        analyzeBtn.innerHTML = '<span class="inline-block animate-spin mr-2">⚡</span> Analyzing...';
        // Step 1
        document.getElementById(steps[0]).classList.add('active', 'completed');
        document.getElementById(steps[0]).querySelector('.step-check').style.display = 'block';
        // Step 2
        setTimeout(() => {
            document.getElementById(steps[1]).classList.add('active');
            document.getElementById(steps[1]).querySelector('.step-check').style.display = 'block';
            setTimeout(() => document.getElementById(steps[1]).classList.add('completed'), 500);
        }, 1200);
        // Step 3
        setTimeout(() => {
            document.getElementById(steps[2]).classList.add('active', 'completed');
            document.getElementById(steps[2]).querySelector('.step-check').style.display = 'block';
            analyzeBtn.innerHTML = '✓ Analysis Complete';
            analyzeBtn.style.background = 'linear-gradient(135deg, #00ff88, #00f0ff)';
        }, 2500);
    });
}

// === COMPARISON SLIDER ===
function initComparisonSlider() {
    const slider = document.getElementById('comparison-slider');
    const cleanCanvas = document.getElementById('clean-city-canvas');
    if (!slider || !cleanCanvas) return;
    let dragging = false;
    const container = slider.parentElement;

    function updateSlider(x) {
        const rect = container.getBoundingClientRect();
        let pct = ((x - rect.left) / rect.width) * 100;
        pct = Math.max(5, Math.min(95, pct));
        slider.style.left = pct + '%';
        cleanCanvas.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
    }

    slider.addEventListener('mousedown', () => dragging = true);
    slider.addEventListener('touchstart', () => dragging = true);
    window.addEventListener('mouseup', () => dragging = false);
    window.addEventListener('touchend', () => dragging = false);
    window.addEventListener('mousemove', e => dragging && updateSlider(e.clientX));
    window.addEventListener('touchmove', e => dragging && updateSlider(e.touches[0].clientX));
}

// === CANVAS BACKGROUNDS ===
function initCanvasBackgrounds() {
    // Problem canvas - dirty city
    drawSceneCanvas('problem-canvas-container', (ctx, w, h) => {
        ctx.fillStyle = '#12121a'; ctx.fillRect(0, 0, w, h);
        // Sky
        const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.5);
        skyGrad.addColorStop(0, '#1a1020'); skyGrad.addColorStop(1, '#251525');
        ctx.fillStyle = skyGrad; ctx.fillRect(0, 0, w, h * 0.5);
        // Buildings silhouette
        ctx.fillStyle = '#1a1a2e';
        for (let i = 0; i < 12; i++) {
            const bw = 30 + Math.random() * 50, bh = 60 + Math.random() * 120;
            ctx.fillRect(i * (w / 12), h * 0.5 - bh, bw, bh + h * 0.5);
        }
        // Road
        ctx.fillStyle = '#151518'; ctx.fillRect(0, h * 0.65, w, h * 0.35);
        // Garbage
        ctx.fillStyle = '#4a3728';
        for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(50 + i * 90, h * 0.75, 8 + Math.random() * 12, 0, Math.PI * 2); ctx.fill(); }
        // Smog overlay
        ctx.fillStyle = 'rgba(80, 60, 40, 0.15)'; ctx.fillRect(0, 0, w, h);
    });

    // Detection canvas
    drawSceneCanvas('detection-canvas-container', (ctx, w, h) => {
        ctx.fillStyle = '#0d0d15'; ctx.fillRect(0, 0, w, h);
        // Grid
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.05)'; ctx.lineWidth = 1;
        for (let x = 0; x < w; x += 30) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        for (let y = 0; y < h; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
        // Street scene
        ctx.fillStyle = '#1a1a2e';
        for (let i = 0; i < 8; i++) { const bw = 40 + Math.random() * 60; ctx.fillRect(i * (w / 8), h * 0.25, bw, h); }
        ctx.fillStyle = '#151518'; ctx.fillRect(0, h * 0.6, w, h * 0.4);
        // Garbage objects
        ctx.fillStyle = '#3d3520';
        [[w * 0.15, h * 0.45, 35], [w * 0.65, h * 0.55, 28], [w * 0.45, h * 0.72, 30]].forEach(([x, y, r]) => {
            ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        });
    });

    // Map canvas
    drawSceneCanvas('map-canvas-container', (ctx, w, h) => {
        ctx.fillStyle = '#0a0f14'; ctx.fillRect(0, 0, w, h);
        // Roads
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.1)'; ctx.lineWidth = 2;
        [[0, h * 0.3, w, h * 0.3], [0, h * 0.6, w, h * 0.6], [w * 0.3, 0, w * 0.3, h], [w * 0.7, 0, w * 0.7, h]].forEach(([x1, y1, x2, y2]) => {
            ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        });
        // Blocks
        ctx.fillStyle = 'rgba(26, 26, 46, 0.5)';
        [[20, 20, w * 0.25, h * 0.22], [w * 0.35, 20, w * 0.3, h * 0.22], [w * 0.35, h * 0.38, w * 0.3, h * 0.17], [20, h * 0.38, w * 0.25, h * 0.17], [20, h * 0.68, w * 0.25, h * 0.25]].forEach(r => ctx.fillRect(...r));
    });

    // Route canvas
    drawSceneCanvas('route-canvas-container', (ctx, w, h) => {
        ctx.fillStyle = '#0a0f14'; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.08)'; ctx.lineWidth = 1;
        for (let x = 0; x < w; x += 25) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        for (let y = 0; y < h; y += 25) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
        ctx.fillStyle = 'rgba(26, 26, 46, 0.4)';
        for (let i = 0; i < 15; i++) ctx.fillRect(Math.random() * w, Math.random() * h, 30 + Math.random() * 40, 20 + Math.random() * 30);
    });

    // Dirty/Clean city for transform
    drawSceneCanvas('dirty-city-canvas', (ctx, w, h) => {
        ctx.fillStyle = '#15121a'; ctx.fillRect(0, 0, w, h);
        const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.4);
        skyGrad.addColorStop(0, '#2a1a1a'); skyGrad.addColorStop(1, '#1a1520');
        ctx.fillStyle = skyGrad; ctx.fillRect(0, 0, w, h * 0.4);
        ctx.fillStyle = '#1a1a2e';
        for (let i = 0; i < 15; i++) { const bw = 25 + Math.random() * 45, bh = 40 + Math.random() * 100; ctx.fillRect(i * (w / 15), h * 0.4 - bh, bw, bh + h); }
        ctx.fillStyle = '#151518'; ctx.fillRect(0, h * 0.55, w, h * 0.45);
        ctx.fillStyle = '#4a3728';
        for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(30 + i * 70, h * 0.65, 6 + Math.random() * 10, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = 'rgba(100, 70, 50, 0.12)'; ctx.fillRect(0, 0, w, h);
    });

    drawSceneCanvas('clean-city-canvas', (ctx, w, h) => {
        ctx.fillStyle = '#0a1a15'; ctx.fillRect(0, 0, w, h);
        const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.4);
        skyGrad.addColorStop(0, '#0a2a1a'); skyGrad.addColorStop(1, '#0f1f2a');
        ctx.fillStyle = skyGrad; ctx.fillRect(0, 0, w, h * 0.4);
        ctx.fillStyle = '#1a2a3e';
        for (let i = 0; i < 15; i++) { const bw = 25 + Math.random() * 45, bh = 40 + Math.random() * 100; ctx.fillRect(i * (w / 15), h * 0.4 - bh, bw, bh + h); }
        ctx.fillStyle = '#1a2a1a'; ctx.fillRect(0, h * 0.55, w, h * 0.45);
        // Trees
        ctx.fillStyle = '#00aa44';
        for (let i = 0; i < 10; i++) {
            const tx = 40 + i * 80, ty = h * 0.52;
            ctx.fillStyle = '#4a3020'; ctx.fillRect(tx - 3, ty, 6, 20);
            ctx.fillStyle = '#00aa44'; ctx.beginPath(); ctx.moveTo(tx, ty - 25); ctx.lineTo(tx - 15, ty + 5); ctx.lineTo(tx + 15, ty + 5); ctx.fill();
        }
        ctx.fillStyle = 'rgba(0, 255, 136, 0.04)'; ctx.fillRect(0, 0, w, h);
    });
}

function drawSceneCanvas(containerId, drawFn) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const canvas = document.createElement('canvas');
    const w = 800, h = 450;
    canvas.width = w; canvas.height = h;
    canvas.style.width = '100%'; canvas.style.height = '100%'; canvas.style.display = 'block';
    const ctx = canvas.getContext('2d');
    drawFn(ctx, w, h);
    container.appendChild(canvas);
}

// === MOUSE TRACKING ===
window.addEventListener('mousemove', e => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

// === RESIZE ===
window.addEventListener('resize', () => {
    if (camera && renderer) {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }
});

// === SMOOTH SCROLL NAV ===
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
        e.preventDefault();
        const target = document.querySelector(anchor.getAttribute('href'));
        if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
});

// === INIT ===
document.addEventListener('DOMContentLoaded', () => {
    initThree();
    initPreloader();
    initScrollAnimations();
    initDemoInteraction();
    initComparisonSlider();
    initCanvasBackgrounds();
});
