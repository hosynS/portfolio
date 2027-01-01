import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Generative dot-matrix / halftone noise-wave hero background.
 *
 * Ported from the standalone `hero-demo` artifact. Renders a full-bleed LED
 * grid driven by a domain-warped FBM simplex-noise field, with a dithered
 * muted emerald/teal/slate/off-white palette. Motion reacts to the cursor and
 * to scroll, and the loop pauses while off-screen or when the tab is hidden.
 */

const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const fragmentShader = `
varying vec2 vUv;

uniform float uTime;
uniform float uAnimationOffset;
uniform vec2  uMouse;
uniform float uScroll;
uniform float uAspect;
uniform vec2  uResolution;
uniform vec2  uGrid;
uniform float uGap;
uniform float uScale;
uniform float uWarp;
uniform float uDither;
uniform float uMouseStrength;
uniform float uScrollShift;
uniform vec3  uColorBg;
uniform vec3  uColorIdle;
uniform vec3  uColorSlate;
uniform vec3  uColorTeal;
uniform vec3  uColorWhite;
uniform float uT1;
uniform float uT2;
uniform float uT3;

// --- 3D simplex noise (Ashima / Stefan Gustavson) ---
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
             i.z + vec4(0.0, i1.z, i2.z, 1.0))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

// 3 octaves keeps the per-fragment cost low enough for full-bleed, high-DPR rendering.
float fbm(vec3 p) {
  float value = 0.0;
  float amplitude = 0.5;
  mat3 rot = mat3(0.80, -0.60, 0.0, 0.60, 0.80, 0.0, 0.0, 0.0, 1.0);
  for (int i = 0; i < 3; i++) {
    value += amplitude * snoise(p);
    p = rot * p * 2.02;
    amplitude *= 0.5;
  }
  return value;
}

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  // crisp LED grid: one flat value sampled per cell
  vec2 gridUv = vUv * uGrid;
  vec2 cell = floor(gridUv);
  vec2 local = fract(gridUv);
  vec2 cellUv = (cell + 0.5) / uGrid;

  // interaction: direction shift, cursor warp, scroll shift
  vec2 coord = (cellUv - 0.5) * vec2(uAspect, 1.0) * uScale;
  float angle = uMouse.x * 0.6 + uScroll * 1.2;
  float ca = cos(angle);
  float sa = sin(angle);
  coord = mat2(ca, -sa, sa, ca) * coord;
  coord += uMouse * uMouseStrength;
  coord.y -= uScroll * uScrollShift;

  // domain-warped fbm -> ribbon-like organic waves
  vec3 q = vec3(coord, uAnimationOffset + uTime * 0.05);
  vec3 warp = vec3(fbm(q), fbm(q + vec3(5.2, 1.3, 1.7)), 0.0);
  float field = fbm(q + warp * uWarp);
  float value = clamp(field * 0.5 + 0.5, 0.0, 1.0);

  // dithering + palette quantisation -> speckled edges
  float rnd = hash21(cell + 1.0);
  float dithered = value + (rnd - 0.5) * uDither;
  vec3 square = uColorIdle;
  square = mix(square, uColorSlate, step(uT1, dithered));
  square = mix(square, uColorTeal,  step(uT2, dithered));
  square = mix(square, uColorWhite, step(uT3, dithered));

  // anti-aliased square mask with thin dark gaps
  vec2 d = abs(local - 0.5);
  float box = max(d.x, d.y);
  float halfCell = 0.5 - uGap;
  float aa = clamp(0.9 * uGrid.x / uResolution.x, 0.0, 0.25);
  float mask = 1.0 - smoothstep(halfCell - aa, halfCell + aa, box);

  vec3 color = mix(uColorBg, square, mask);
  gl_FragColor = vec4(color, 1.0);
}
`;

const CELL_SIZE = 12; // target LED cell size in CSS pixels

const HeroWave = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setClearColor(0x010302, 1);
    // LED squares are flat colour, so a capped DPR keeps the full-bleed noise cheap.
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    camera.position.z = 1;

    const uniforms = {
      uTime: { value: 0 },
      uAnimationOffset: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uScroll: { value: 0 },
      uAspect: { value: 1 },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uGrid: { value: new THREE.Vector2(1, 1) },
      uGap: { value: 0.12 },
      uScale: { value: 2.8 },
      uWarp: { value: 1.5 },
      uDither: { value: 0.15 },
      uMouseStrength: { value: 0.5 },
      uScrollShift: { value: 1.0 },
      uColorBg: { value: new THREE.Color("#010302") },
      uColorIdle: { value: new THREE.Color("#070C09") },
      uColorSlate: { value: new THREE.Color("#141F17") },
      uColorTeal: { value: new THREE.Color("#2D4A1E") },
      uColorWhite: { value: new THREE.Color("#C7FC63") },
      uT1: { value: 0.52 },
      uT2: { value: 0.63 },
      uT3: { value: 0.78 },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      depthTest: false,
      depthWrite: false,
    });

    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const resize = () => {
      const width = canvas.clientWidth || 1;
      const height = canvas.clientHeight || 1;
      renderer.setSize(width, height, false);

      const dpr = renderer.getPixelRatio();
      uniforms.uResolution.value.set(width * dpr, height * dpr);
      uniforms.uGrid.value.set(
        Math.max(8, Math.round(width / CELL_SIZE)),
        Math.max(8, Math.round(height / CELL_SIZE))
      );
      uniforms.uAspect.value = width / height;
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    /* ------------------ Input: cursor + scroll -------------------- */
    const pointer = { x: 0, y: 0 };
    let pointerEnergy = 0;

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = (event.clientY / window.innerHeight) * 2 - 1;
      pointerEnergy = Math.min(
        1,
        pointerEnergy + Math.hypot(nx - pointer.x, ny - pointer.y) * 5
      );
      pointer.x = nx;
      pointer.y = ny;
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    /* ------------------- Render loop (lerp) ----------------------- */
    // Smoothed values so every transition feels fluid rather than jittery.
    const smooth = { x: 0, y: 0, scroll: 0, offset: 0, speed: 0 };

    let rafId = 0;
    let running = false;
    let last = performance.now();

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const rect = canvas.getBoundingClientRect();
      const scrollTarget = Math.min(
        Math.max(-rect.top / Math.max(rect.height, 1), 0),
        1
      );

      const pointerEase = 1 - Math.pow(0.0012, dt);
      const scrollEase = 1 - Math.pow(0.02, dt);

      smooth.x +=
        ((prefersReduced ? 0 : pointer.x) - smooth.x) * pointerEase;
      smooth.y +=
        ((prefersReduced ? 0 : pointer.y) - smooth.y) * pointerEase;
      smooth.scroll +=
        ((prefersReduced ? 0 : scrollTarget) - smooth.scroll) * scrollEase;

      const energy = prefersReduced ? 0 : pointerEnergy;
      // Slow baseline + gentle cursor response so the field drifts quietly.
      const targetSpeed = 0.05 + energy * 0.6;
      smooth.speed += (targetSpeed - smooth.speed) * (1 - Math.pow(0.05, dt));
      smooth.offset += dt * smooth.speed;

      pointerEnergy *= Math.pow(0.1, dt);

      uniforms.uTime.value += dt;
      uniforms.uAnimationOffset.value = smooth.offset;
      uniforms.uMouse.value.set(smooth.x, smooth.y);
      uniforms.uScroll.value = smooth.scroll;

      renderer.render(scene, camera);
    };

    const start = () => {
      if (running) return;
      running = true;
      last = performance.now();
      rafId = requestAnimationFrame(render);
    };
    const stop = () => {
      if (!running) return;
      running = false;
      cancelAnimationFrame(rafId);
    };

    // Pause the loop while the hero is off-screen or the tab is hidden.
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => (entry.isIntersecting ? start() : stop()));
      },
      { threshold: 0 }
    );
    intersectionObserver.observe(canvas);

    const handleVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", handleVisibility);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      stop();
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);

    start();

    return () => {
      stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("visibilitychange", handleVisibility);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />
  );
};

export default HeroWave;
