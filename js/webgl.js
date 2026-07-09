/* ============================================================
   WebGL background — flowing data-wave particle field
   Three.js via CDN (ES module)
   ============================================================ */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const canvas = document.getElementById('bg-canvas');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (canvas && !reduceMotion) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    canvas.remove();
  }

  if (renderer) {
    const isMobile = window.innerWidth < 760;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 120);
    camera.position.set(0, 7.5, 16);
    camera.lookAt(0, 0, 0);

    /* --- particle grid --- */
    const COLS = isMobile ? 90 : 170;
    const ROWS = isMobile ? 60 : 95;
    const W = 60, D = 34;
    const count = COLS * ROWS;
    const positions = new Float32Array(count * 3);

    let i = 0;
    for (let x = 0; x < COLS; x++) {
      for (let z = 0; z < ROWS; z++) {
        positions[i * 3] = (x / (COLS - 1) - 0.5) * W;
        positions[i * 3 + 1] = 0;
        positions[i * 3 + 2] = (z / (ROWS - 1) - 0.5) * D;
        i++;
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const uniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 1.5) },
      uColorA: { value: new THREE.Color('#22d3ee') },
      uColorB: { value: new THREE.Color('#8b5cf6') },
      uColorC: { value: new THREE.Color('#e879f9') }
    };

    const material = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        uniform float uTime;
        uniform vec2 uMouse;
        uniform float uPixelRatio;
        varying float vElev;
        varying float vDist;

        void main() {
          vec3 p = position;
          float t = uTime * 0.55;

          float wave = sin(p.x * 0.32 + t) * 0.55
                     + cos(p.z * 0.42 + t * 0.8) * 0.45
                     + sin((p.x + p.z) * 0.18 + t * 0.6) * 0.6;

          /* ripple around mouse */
          vec2 m = uMouse * vec2(30.0, 17.0);
          float md = distance(p.xz, m);
          wave += smoothstep(7.0, 0.0, md) * sin(md * 1.6 - uTime * 3.0) * 0.8;

          p.y = wave;
          vElev = wave;

          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vDist = -mv.z;
          gl_Position = projectionMatrix * mv;
          gl_PointSize = (1.6 + wave * 0.7) * uPixelRatio * (18.0 / -mv.z);
        }
      `,
      fragmentShader: `
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        uniform vec3 uColorC;
        varying float vElev;
        varying float vDist;

        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;
          float alpha = smoothstep(0.5, 0.1, d);

          float mixv = clamp((vElev + 1.6) / 3.2, 0.0, 1.0);
          vec3 col = mix(uColorA, uColorB, mixv);
          col = mix(col, uColorC, smoothstep(0.75, 1.0, mixv) * 0.7);

          float fog = smoothstep(46.0, 12.0, vDist);
          gl_FragColor = vec4(col, alpha * fog * 0.75);
        }
      `
    });

    const points = new THREE.Points(geometry, material);
    points.position.y = -2.2;
    scene.add(points);

    /* --- mouse parallax --- */
    let targetMX = 0, targetMY = 0, curMX = 0, curMY = 0;
    window.addEventListener('mousemove', (e) => {
      targetMX = (e.clientX / window.innerWidth) * 2 - 1;
      targetMY = -(e.clientY / window.innerHeight) * 2 + 1;
    }, { passive: true });

    /* --- resize --- */
    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 1.5);
    });

    /* --- render loop (paused when out of view / tab hidden) --- */
    const clock = new THREE.Clock();
    let running = true;

    document.addEventListener('visibilitychange', () => {
      running = document.visibilityState === 'visible';
    });

    function animate() {
      requestAnimationFrame(animate);
      if (!running) return;
      /* skip rendering when hero is far off-screen (canvas nearly invisible) */
      if (window.scrollY > window.innerHeight * 2.2) return;

      curMX += (targetMX - curMX) * 0.045;
      curMY += (targetMY - curMY) * 0.045;
      uniforms.uTime.value = clock.getElapsedTime();
      uniforms.uMouse.value.set(curMX, curMY);

      camera.position.x = curMX * 1.4;
      camera.position.y = 7.5 + curMY * 0.8;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    }
    animate();
  }
}
