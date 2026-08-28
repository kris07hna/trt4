/**
 * NavarchEngine — single Three.js engine that owns the fixed canvas.
 * Exposes an EventEmitter-like API so React can feed scroll/state changes.
 * Uses threejs-fundamentals, threejs-loaders, threejs-shaders, threejs-animation,
 * threejs-lighting, threejs-postprocessing, threejs-interaction skills.
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { oceanVert, oceanFrag, skyVert, skyFrag } from '../shaders/oceanShader.js';

// ─── BoatController: Keyboard + Joystick Input with naval physics ────────────
// Uses the threejs-interaction skill keyboard pattern: poll a keys{} map per frame.
export class BoatController {
  constructor() {
    // Live key state (skill pattern: keydown/keyup map)
    this.keys = {};
    // Virtual joystick axes fed from the React Joystick component
    this.joystick = { x: 0, y: 0 }; // x = steer [-1,1], y = throttle [-1,1]

    // Physics state
    this.heading   = 0;      // radians, world Y rotation of the boat
    this.speed     = 0;      // current forward speed (units/s)
    this.turnRate  = 0;      // current yaw rate (rad/s)

    // Tuning
    this.MAX_SPEED       = 22;    // units per second
    this.ACCELERATION    = 14;    // units/s²
    this.DRAG            = 0.88;  // velocity multiplier per frame (< 1 = drag)
    this.MAX_TURN_RATE   = 1.1;   // rad/s
    this.TURN_ACCEL      = 2.8;   // how fast turn rate builds
    this.TURN_DRAG       = 0.82;  // turn-rate damping

    // Is the player actively steering?
    this.active = false;
    this._idleTimer = 0;

    // Callbacks
    this.onChange = null;  // (state) => void  — used to update React HUD

    this._onKeyDown = (e) => {
      this.keys[e.code] = true;
      // Prevent page scroll on arrow keys only when actively driving
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) {
        e.preventDefault();
        this.active = true;
        this._idleTimer = 0;
      }
    };
    this._onKeyUp = (e) => {
      this.keys[e.code] = false;
    };

    this._bindKeys();
  }

  _bindKeys() {
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
  }

  setJoystick(x, y) {
    this.joystick.x = x;
    this.joystick.y = y;
    if (Math.abs(x) > 0.05 || Math.abs(y) > 0.05) {
      this.active = true;
      this._idleTimer = 0;
    }
  }

  // Called every frame from the engine animate loop
  // Returns { dx, dz, headingDelta } world-space movement this frame
  update(dt) {
    // ── Throttle input: ArrowUp / W = forward, ArrowDown / S = reverse ──
    const fwd = (this.keys['ArrowUp']    || this.keys['KeyW']) ? 1
              : (this.keys['ArrowDown']  || this.keys['KeyS']) ? -0.5
              : this.joystick.y * -1; // joystick Y: up = forward

    // ── Steer input: ArrowLeft / A = left, ArrowRight / D = right ──
    const steer = (this.keys['ArrowLeft']  || this.keys['KeyA']) ? -1
                : (this.keys['ArrowRight'] || this.keys['KeyD']) ?  1
                : this.joystick.x;

    // ── Idle detection ──
    if (Math.abs(fwd) < 0.05 && Math.abs(steer) < 0.05) {
      this._idleTimer += dt;
      if (this._idleTimer > 3.0) this.active = false;
    } else {
      this._idleTimer = 0;
      this.active = true;
    }

    // ── Speed physics ──
    const targetSpeed = fwd * this.MAX_SPEED;
    this.speed += (targetSpeed - this.speed) * this.ACCELERATION * dt * 0.15;
    this.speed *= Math.pow(this.DRAG, dt * 60);
    if (Math.abs(this.speed) < 0.01) this.speed = 0;

    // ── Turn physics: harder to turn at low speed (naval feel) ──
    const speedFactor = Math.min(Math.abs(this.speed) / this.MAX_SPEED, 1);
    const targetTurn = steer * this.MAX_TURN_RATE * Math.max(speedFactor, 0.15);
    this.turnRate += (targetTurn - this.turnRate) * this.TURN_ACCEL * dt;
    this.turnRate *= Math.pow(this.TURN_DRAG, dt * 60);
    if (Math.abs(this.turnRate) < 0.001) this.turnRate = 0;

    // ── Integrate heading ──
    this.heading -= this.turnRate * dt;

    // ── World-space delta ──
    const dx = Math.sin(this.heading) * this.speed * dt;
    const dz = Math.cos(this.heading) * this.speed * dt;

    // Notify React HUD
    if (this.onChange) {
      this.onChange({
        speed:   Math.abs(this.speed),
        heading: ((this.heading * 180 / Math.PI) % 360 + 360) % 360,
        active:  this.active,
      });
    }

    return { dx, dz };
  }

  dispose() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup',   this._onKeyUp);
  }
}

// ─── Camera Cinematic Waypoints (one per section) ───────────────────────────
const WAYPOINTS = [
  // 0 – Hero: wide port-side panoramic
  { pos: [18, 7, 22], target: [0, 1.5, 0], fov: 40 },
  // 1 – Naval Specs: low bow angle
  { pos: [10, 2.5, 8], target: [4, 1, -2], fov: 50 },
  // 2 – Luxury Deck: overhead spiral
  { pos: [0, 18, 8], target: [0, 3, 0], fov: 45 },
  // 3 – Customizer: orbit starboard
  { pos: [-14, 5, 14], target: [0, 2, 0], fov: 42 },
  // 4 – Booking: dramatic stern dusk
  { pos: [-10, 4, -18], target: [0, 2, -4], fov: 48 },
];

// ─── Gerstner wave sampling (mirrors GPU shader) for CPU boat physics ────────
function gerstnerCPU(px, pz, dir, amp, freq, phase, t) {
  const k = freq;
  const x = (dir[0] * px + dir[1] * pz) * k + t * phase;
  return amp * Math.sin(x);
}

function sampleOceanY(px, pz, t) {
  const a1 = gerstnerCPU(px, pz, [1.0, 0.2], 0.6, 0.12, 2.1, t);
  const a2 = gerstnerCPU(px, pz, [0.3, 1.0], 0.36, 0.22, 1.7, t);
  const a3 = gerstnerCPU(px, pz, [-0.6, 0.8], 0.24, 0.35, 3.1, t);
  const a4 = gerstnerCPU(px, pz, [0.8, -0.3], 0.18, 0.55, 2.5, t);
  return a1 + a2 + a3 + a4;
}

export class NavarchEngine {
  constructor(canvasId, onProgress, onLoaded) {
    this.canvas = document.getElementById(canvasId);
    this.onProgress = onProgress;
    this.onLoaded = onLoaded;

    // State
    this.scrollProgress = 0;
    this.activeSection = 0;
    this.hullColor = '#0c1e35';
    this._startTime = performance.now() / 1000;
    this._lastTime = 0;
    this.underwaterLed = true;
    this.engineSpeed = 0.5;

    // Internal
    this.boatGroup = null;
    this.ledLights = [];
    this.currentCamPos = new THREE.Vector3();
    this.currentTarget = new THREE.Vector3();
    this.currentFov = 40;

    // ── Navigation controller ──
    this.controller = new BoatController();
    // Chase camera arm offset (boat-relative)
    this._chaseCamOffset = new THREE.Vector3(0, 9, 28);
    this._chaseLookOffset = new THREE.Vector3(0, 2, 0);
    this._chaseBlend = 0;  // 0 = cinematic scroll, 1 = chase cam

    // ── Mouse parallax state ──
    // Raw mouse in NDC [-1, 1], smoothed separately for lag feel
    this._mouseRaw    = new THREE.Vector2(0, 0);
    this._mouseSmooth = new THREE.Vector2(0, 0);  // slow-lag (camera parallax)
    this._mouseFast   = new THREE.Vector2(0, 0);  // fast-lag (boat rotation)

    // ── Orbit drag state ──
    // Full 360° spherical orbit around the boat, activated on mouse drag.
    // Spherical coords: theta = azimuth, phi = polar angle from top.
    this._orbit = {
      active:      false,    // currently dragging?
      blend:       0,        // 0 = cinematic/parallax, 1 = full orbit control
      theta:       Math.PI / 6,  // initial azimuth (radians)
      phi:         Math.PI / 3,  // initial polar angle
      radius:      32,           // distance from boat
      thetaTarget: Math.PI / 6,
      phiTarget:   Math.PI / 3,
      prevX:       0,
      prevY:       0,
      isDragging:  false,
    };

    // ── Day/Night state ──
    this._isDay = false;  // starts in night mode

    this._init();
  }

  _init() {
    const W = window.innerWidth, H = window.innerHeight;

    // ── Scene ──────────────────────────────────────────────────────────────
    this.scene = new THREE.Scene();

    // ── Camera ─────────────────────────────────────────────────────────────
    this.camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 2000);
    const wp0 = WAYPOINTS[0];
    this.camera.position.set(...wp0.pos);
    this.camera.lookAt(...wp0.target);
    this.currentCamPos.set(...wp0.pos);
    this.currentTarget.set(...wp0.target);
    this.currentFov = wp0.fov;

    // ── Renderer ────────────────────────────────────────────────────────────
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(W, H);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    // ── Postprocessing: subtle bloom ────────────────────────────────────────
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(W, H), 0.4, 0.6, 0.9);
    this.composer.addPass(this.bloomPass);

    // ── Sky (atmospheric background) ────────────────────────────────────────
    const skyGeo = new THREE.SphereGeometry(800, 32, 16);
    skyGeo.scale(-1, 1, 1);
    const skyMat = new THREE.ShaderMaterial({
      vertexShader: skyVert,
      fragmentShader: skyFrag,
      uniforms: {
        uHorizonColor: { value: new THREE.Color(0x101c2e) },
        uZenithColor:  { value: new THREE.Color(0x020608) },
        uSunDir:       { value: new THREE.Vector3(0.5, 0.25, 0.8).normalize() },
      },
      side: THREE.BackSide,
      depthWrite: false,
    });
    this.skyMesh = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(this.skyMesh);
    this.skyMat = skyMat;

    // ── Ocean (optimized vertex density for smooth 60fps) ─────────────────────
    const oceanGeo = new THREE.PlaneGeometry(600, 600, 120, 120);
    oceanGeo.rotateX(-Math.PI / 2);
    this.oceanMat = new THREE.ShaderMaterial({
      vertexShader: oceanVert,
      fragmentShader: oceanFrag,
      uniforms: {
        uTime:         { value: 0 },
        uWaveAmp:      { value: 0.65 },
        uDeepColor:    { value: new THREE.Color(0x010d1e) },
        uShallowColor: { value: new THREE.Color(0x0c3060) },
        uSunDir:       { value: new THREE.Vector3(0.5, 0.25, 0.8).normalize() },
        uSunColor:     { value: new THREE.Color(0xfff5e0) },
      },
      transparent: true,
    });
    const ocean = new THREE.Mesh(oceanGeo, this.oceanMat);
    ocean.position.y = 0;
    ocean.receiveShadow = true;
    this.scene.add(ocean);

    // ── Lighting ─────────────────────────────────────────────────────────────
    this._ambientLight = new THREE.AmbientLight(0x0d1525, 1.5);
    this.scene.add(this._ambientLight);

    this._sunLight = new THREE.DirectionalLight(0xfff5e0, 3.5);
    this._sunLight.position.set(30, 40, 30);
    this._sunLight.castShadow = true;
    this._sunLight.shadow.mapSize.set(1024, 1024);
    this._sunLight.shadow.camera.near   = 0.5;
    this._sunLight.shadow.camera.far    = 200;
    this._sunLight.shadow.camera.left   = -50;
    this._sunLight.shadow.camera.right  =  50;
    this._sunLight.shadow.camera.top    =  50;
    this._sunLight.shadow.camera.bottom = -50;
    this._sunLight.shadow.bias = -0.0005;
    this.scene.add(this._sunLight);

    // Subtle blue fill from horizon
    this._fillLight = new THREE.HemisphereLight(0x4080c0, 0x010c18, 0.6);
    this.scene.add(this._fillLight);

    // Underwater LED array (disabled by default)
    const ledPositions = [[-3,-0.6,5],[3,-0.6,5],[0,-0.6,0],[-3,-0.6,-5],[3,-0.6,-5]];
    this.ledLights = ledPositions.map(p => {
      const l = new THREE.PointLight(0x40a0ff, 0, 15);
      l.position.set(...p);
      this.scene.add(l);
      return l;
    });

    // ── GLTF Load ────────────────────────────────────────────────────────────
    const loader = new GLTFLoader();
    loader.load('/frigate.glb',
      (gltf) => this._onModelLoad(gltf),
      (xhr) => {
        if (xhr.lengthComputable) {
          this.onProgress(Math.round(xhr.loaded / xhr.total * 100));
        }
      },
      (err) => console.error('[NavarchEngine] GLTF load error:', err)
    );

    // ── Fog ──────────────────────────────────────────────────────────────────
    this.scene.fog = new THREE.FogExp2(0x020608, 0.005);

    // ── Mouse & Touch Handlers ────────────────────────────────────────────────
    this._orbitTimer = null;

    this._onMouseMove = (e) => {
      this._mouseRaw.x =  (e.clientX / window.innerWidth)  * 2 - 1;
      this._mouseRaw.y = -(e.clientY / window.innerHeight) * 2 + 1;

      if (this._orbit.isDragging) {
        const dx = e.clientX - this._orbit.prevX;
        const dy = e.clientY - this._orbit.prevY;
        this._orbit.prevX = e.clientX;
        this._orbit.prevY = e.clientY;
        this._orbit.thetaTarget -= dx * 0.005;
        this._orbit.phiTarget   -= dy * 0.005;
        this._orbit.phiTarget = Math.max(0.12, Math.min(Math.PI * 0.88, this._orbit.phiTarget));
      }
    };

    this._onMouseDown = (e) => {
      if (e.button !== 0) return;
      if (this._orbitTimer) { clearTimeout(this._orbitTimer); this._orbitTimer = null; }
      this._orbit.isDragging = true;
      this._orbit.active     = true;
      this._orbit.prevX = e.clientX;
      this._orbit.prevY = e.clientY;
    };

    this._onMouseUp = () => {
      this._orbit.isDragging = false;
      if (this._orbitTimer) clearTimeout(this._orbitTimer);
      this._orbitTimer = setTimeout(() => {
        this._orbit.active = false;
      }, 2200);
    };

    this._onTouchStart = (e) => {
      if (e.touches.length === 1) {
        if (this._orbitTimer) { clearTimeout(this._orbitTimer); this._orbitTimer = null; }
        this._orbit.isDragging = true;
        this._orbit.active     = true;
        this._orbit.prevX = e.touches[0].clientX;
        this._orbit.prevY = e.touches[0].clientY;
      }
    };

    this._onTouchMove = (e) => {
      if (!this._orbit.isDragging || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - this._orbit.prevX;
      const dy = e.touches[0].clientY - this._orbit.prevY;
      this._orbit.prevX = e.touches[0].clientX;
      this._orbit.prevY = e.touches[0].clientY;
      this._orbit.thetaTarget -= dx * 0.005;
      this._orbit.phiTarget   -= dy * 0.005;
      this._orbit.phiTarget = Math.max(0.12, Math.min(Math.PI * 0.88, this._orbit.phiTarget));
    };

    this._onTouchEnd = () => {
      this._orbit.isDragging = false;
      if (this._orbitTimer) clearTimeout(this._orbitTimer);
      this._orbitTimer = setTimeout(() => {
        this._orbit.active = false;
      }, 2200);
    };

    this._onWheel = (e) => {
      if (this._orbit.active || this._orbit.isDragging || this.activeSection === 3) {
        this._orbit.radius = Math.max(14, Math.min(50, this._orbit.radius + e.deltaY * 0.03));
        this._orbit.active = true;
        if (this._orbitTimer) clearTimeout(this._orbitTimer);
        this._orbitTimer = setTimeout(() => {
          this._orbit.active = false;
        }, 2200);
      }
    };

    this._onResizeBound = () => this._onResize();

    window.addEventListener('mousemove', this._onMouseMove);
    if (this.canvas) {
      this.canvas.addEventListener('mousedown', this._onMouseDown);
      this.canvas.addEventListener('touchstart', this._onTouchStart, { passive: true });
      this.canvas.addEventListener('wheel', this._onWheel, { passive: true });
    }
    window.addEventListener('mouseup', this._onMouseUp);
    window.addEventListener('touchmove', this._onTouchMove, { passive: true });
    window.addEventListener('touchend', this._onTouchEnd);
    window.addEventListener('resize', this._onResizeBound);

    // ── Start loop ───────────────────────────────────────────────────────────
    this._animate();
  }

  _onModelLoad(gltf) {
    const boat = gltf.scene;

    // Auto-scale & center, then lift so bottom of hull sits above waterline
    const box = new THREE.Box3().setFromObject(boat);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 16 / Math.max(size.x, size.y, size.z);

    boat.scale.setScalar(scale);
    // Center the boat, then shift down by half its scaled height so the bottom
    // of the hull is at local Y=0 — boatBaseY then lifts it clear of the water.
    boat.position.sub(center.clone().multiplyScalar(scale));
    const scaledMin = box.min.y * scale;
    boat.position.y -= scaledMin; // bottom of hull at Y=0

    // Enable shadows, collect hull meshes
    this.hullMeshes = [];
    boat.traverse(child => {
      if (!child.isMesh) return;
      child.castShadow = true;
      child.receiveShadow = true;

      // Enhance materials
      if (child.material) {
        child.material.envMapIntensity = 1.2;
        child.material.needsUpdate = true;
      }

      const name = (child.name + (child.material?.name || '')).toLowerCase();
      if (name.includes('hull') || name.includes('body') || name.includes('ship') || name.includes('main')) {
        this.hullMeshes.push(child);
      }
    });

    this.boatGroup = new THREE.Group();
    this.boatGroup.add(boat);
    this.scene.add(this.boatGroup);

    // Sit the boat 3.5 units above the mean water surface so it
    // floats clearly above the waves rather than being half-submerged.
    this._boatBaseY = 3.5;

    this.onLoaded();
  }

  // ─── Public APIs ──────────────────────────────────────────────────────────────

  setScroll(progress) {
    this.scrollProgress = progress;
    const total = WAYPOINTS.length - 1;
    const raw = progress * total;
    this.activeSection = Math.min(Math.floor(raw), total);

    // Reset orbit lock on scroll so camera seamlessly transitions
    this._orbit.isDragging = false;
    this._orbit.active = false;
    if (this._orbitTimer) {
      clearTimeout(this._orbitTimer);
      this._orbitTimer = null;
    }
  }

  setHullColor(hex) {
    this.hullColor = hex;
    if (!this.hullMeshes) return;
    const color = new THREE.Color(hex);
    this.hullMeshes.forEach(m => {
      if (m.material) { m.material.color.set(color); m.material.needsUpdate = true; }
    });
  }

  setUnderwaterLed(on) {
    this.underwaterLed = on;
    this.ledLights.forEach(l => { l.intensity = on ? 4 : 0; });
  }

  setEngineSpeed(v) { this.engineSpeed = v; }
  setJoystick(x, y) { this.controller.setJoystick(x, y); }
  setHUDCallback(fn) { this.controller.onChange = fn; }

  /** Switch between day and night modes — rewires sky, ocean, lights, fog */
  setDayMode(isDay) {
    this._isDay = isDay;
    if (isDay) {
      // ── DAY ──
      // Sky: blue gradient with bright sun near horizon
      this.skyMat.uniforms.uHorizonColor.value.set(0x87ceeb); // sky blue
      this.skyMat.uniforms.uZenithColor.value.set(0x1a6bcc);  // deep azure
      this.skyMat.uniforms.uSunDir.value.set(0.3, 0.7, 0.6).normalize();

      // Ocean: tropical turquoise
      this.oceanMat.uniforms.uDeepColor.value.set(0x006994);    // deep blue
      this.oceanMat.uniforms.uShallowColor.value.set(0x40c8e0); // turquoise
      this.oceanMat.uniforms.uSunDir.value.set(0.3, 0.7, 0.6).normalize();
      this.oceanMat.uniforms.uSunColor.value.set(0xfffbe8);
      this.oceanMat.uniforms.uWaveAmp.value = 0.55;

      // Lights
      this._ambientLight.color.set(0x8ab0d0);
      this._ambientLight.intensity = 2.2;
      this._sunLight.color.set(0xfff5d8);
      this._sunLight.intensity = 5.5;
      this._sunLight.position.set(60, 80, 40);
      this._fillLight.color.set(0x87ceeb);
      this._fillLight.groundColor.set(0x1a5c2a); // green ocean reflection
      this._fillLight.intensity = 1.4;

      // Scene
      this.scene.fog.color.set(0xadd8e6);
      this.scene.fog.density = 0.003;
      this.renderer.toneMappingExposure = 1.4;
      this.bloomPass.strength = 0.2;  // subtle in daylight
    } else {
      // ── NIGHT ──
      this.skyMat.uniforms.uHorizonColor.value.set(0x101c2e);
      this.skyMat.uniforms.uZenithColor.value.set(0x020608);
      this.skyMat.uniforms.uSunDir.value.set(0.5, 0.25, 0.8).normalize();

      this.oceanMat.uniforms.uDeepColor.value.set(0x010d1e);
      this.oceanMat.uniforms.uShallowColor.value.set(0x0c3060);
      this.oceanMat.uniforms.uSunDir.value.set(0.5, 0.25, 0.8).normalize();
      this.oceanMat.uniforms.uSunColor.value.set(0xfff5e0);
      this.oceanMat.uniforms.uWaveAmp.value = 0.65;

      this._ambientLight.color.set(0x0d1525);
      this._ambientLight.intensity = 1.5;
      this._sunLight.color.set(0xfff5e0);
      this._sunLight.intensity = 3.5;
      this._sunLight.position.set(30, 40, 30);
      this._fillLight.color.set(0x4080c0);
      this._fillLight.groundColor.set(0x010c18);
      this._fillLight.intensity = 0.6;

      this.scene.fog.color.set(0x020608);
      this.scene.fog.density = 0.005;
      this.renderer.toneMappingExposure = 1.1;
      this.bloomPass.strength = 0.4;
    }
  }

  // ─── Animation loop ──────────────────────────────────────────────────────────

  _animate() {
    this._rafId = requestAnimationFrame(() => this._animate());
    const now = performance.now() / 1000;
    const t   = now - this._startTime;
    const dt  = Math.min(now - this._lastTime, 0.05); // capped delta, seconds
    this._lastTime = now;

    // Ocean shader time
    if (this.oceanMat) this.oceanMat.uniforms.uTime.value = t;

    if (this.boatGroup) {
      // ── Navigation physics (threejs-interaction keyboard skill pattern) ──
      const { dx, dz } = this.controller.update(dt);
      this.boatGroup.position.x += dx;
      this.boatGroup.position.z += dz;

      // Apply heading to boat's world Y rotation (smooth lerp prevents snap)
      const headingTarget = this.controller.heading;
      const currentY = this.boatGroup.rotation.y;
      // Shortest-path angle lerp
      let diff = headingTarget - currentY;
      while (diff >  Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.boatGroup.rotation.y += diff * 0.12;

      // ── Buoyancy: sample Gerstner wave at hull world position ────────────
      const bx = this.boatGroup.position.x;
      const bz = this.boatGroup.position.z;
      const waveY = sampleOceanY(bx, bz, t);
      const targetY = this._boatBaseY + waveY;
      this.boatGroup.position.y += (targetY - this.boatGroup.position.y) * 0.08;

      // ── Hull pitch & roll from wave slope ────────────────────────────────
      const dy_dx = sampleOceanY(bx + 0.5, bz, t) - sampleOceanY(bx - 0.5, bz, t);
      const dy_dz = sampleOceanY(bx, bz + 0.5, t) - sampleOceanY(bx, bz - 0.5, t);
      // Roll also responds to turning speed
      const turnRoll = -this.controller.turnRate * 0.25;
      this.boatGroup.rotation.z += (dy_dx * 0.10 + turnRoll - this.boatGroup.rotation.z) * 0.05;
      this.boatGroup.rotation.x += (-dy_dz * 0.07 - this.boatGroup.rotation.x) * 0.04;

      // ── Mouse → boat lazy face-toward-cursor (only when cinematic/idle) ───
      // When not actively driving, the boat slowly yaws to face the mouse
      // creating a premium 3D product-showcase feel (like Apple/oryzo.ai)
      if (!this.controller.active) {
        // _mouseFast is the quicker-smoothed mouse position
        const targetYaw = this._mouseFast.x * 0.55;  // ±0.55 rad max
        const yawDiff   = targetYaw - this.boatGroup.rotation.y;
        // Clamp diff to avoid spinning all the way around
        this.boatGroup.rotation.y += Math.max(-0.02, Math.min(0.02, yawDiff * 0.04));

        // Subtle pitch toward mouse Y (bow lifts/dips)
        const targetPitch = this._mouseFast.y * 0.06;
        this.boatGroup.rotation.x += (targetPitch - this.boatGroup.rotation.x) * 0.03;
      }

      // ── Chase camera blend ───────────────────────────────────────────────
      // Blend towards 1 when controller is active, towards 0 when idle
      const blendTarget = this.controller.active ? 1 : 0;
      this._chaseBlend += (blendTarget - this._chaseBlend) * 2.5 * dt;
      this._chaseBlend = Math.max(0, Math.min(1, this._chaseBlend));
    }

    // ── Camera: blend between cinematic/parallax, orbit, and chase cam ───────
    {
      // Smooth mouse
      const mx = this._mouseRaw.x, my = this._mouseRaw.y;
      this._mouseSmooth.x += (mx - this._mouseSmooth.x) * 0.025;
      this._mouseSmooth.y += (my - this._mouseSmooth.y) * 0.025;
      this._mouseFast.x   += (mx - this._mouseFast.x)   * 0.08;
      this._mouseFast.y   += (my - this._mouseFast.y)   * 0.08;

      // ── Orbit: smooth spherical angles toward target ──
      const orb = this._orbit;
      orb.theta += (orb.thetaTarget - orb.theta) * 0.10;
      orb.phi   += (orb.phiTarget   - orb.phi)   * 0.10;

      // Lerp radius back to base 32 when not active or dragging
      if (!orb.isDragging && !orb.active) {
        orb.radius += (32 - orb.radius) * 0.04;
      }

      // Orbit blend: blend toward 1 while dragging or active, fade to 0 after release
      const orbitBlendTarget = (orb.isDragging || orb.active) ? 1 : 0;
      orb.blend += (orbitBlendTarget - orb.blend) * (orb.isDragging ? 0.08 : 0.025);
      if (!orb.isDragging && !orb.active && orb.blend < 0.005) { orb.blend = 0; }

      // Chase cam blend (boat control)
      const chaseBlend = this._chaseBlend;
      // Orbit wins over parallax, chase wins over orbit
      const parallaxScale = (1 - orb.blend) * (1 - chaseBlend);

      // — Cinematic base from scroll waypoints —
      const total = WAYPOINTS.length - 1;
      const raw   = this.scrollProgress * total;
      const i0    = Math.min(Math.floor(raw), total);
      const i1    = Math.min(i0 + 1, total);
      const alpha = raw - i0;
      const ease  = alpha * alpha * (3 - 2 * alpha);
      const wp0   = WAYPOINTS[i0], wp1 = WAYPOINTS[i1];

      const cinPos = new THREE.Vector3().lerpVectors(
        new THREE.Vector3(...wp0.pos), new THREE.Vector3(...wp1.pos), ease
      );
      const cinTarget = new THREE.Vector3().lerpVectors(
        new THREE.Vector3(...wp0.target), new THREE.Vector3(...wp1.target), ease
      );
      const cinFov = wp0.fov + (wp1.fov - wp0.fov) * ease;

      // ── Mouse parallax offset (only active when not orbiting/chasing) ──
      const camDir   = cinTarget.clone().sub(cinPos).normalize();
      const camRight = new THREE.Vector3().crossVectors(camDir, new THREE.Vector3(0,1,0)).normalize();
      const camUp    = new THREE.Vector3().crossVectors(camRight, camDir).normalize();
      const parX = this._mouseSmooth.x * 3.0 * parallaxScale;
      const parY = this._mouseSmooth.y * 1.5 * parallaxScale;
      const cinPosP    = cinPos.clone()
                          .addScaledVector(camRight, parX)
                          .addScaledVector(camUp, parY);
      const cinTargetP = cinTarget.clone()
                          .addScaledVector(camRight, -parX * 0.35)
                          .addScaledVector(camUp, -parY * 0.35);

      // ── Orbit camera: spherical around boat center ──
      let orbitPos    = cinPosP.clone();
      let orbitTarget = cinTargetP.clone();
      if (this.boatGroup) {
        const center = this.boatGroup.position.clone().add(new THREE.Vector3(0, 2, 0));
        const r = orb.radius;
        orbitPos = new THREE.Vector3(
          center.x + r * Math.sin(orb.phi) * Math.sin(orb.theta),
          center.y + r * Math.cos(orb.phi),
          center.z + r * Math.sin(orb.phi) * Math.cos(orb.theta)
        );
        orbitTarget = center.clone();
      }

      // ── Chase camera (boat driving) ──
      let chasePos    = cinPosP.clone();
      let chaseTarget = cinTargetP.clone();
      if (this.boatGroup) {
        const h = this.boatGroup.rotation.y;
        const off = this._chaseCamOffset.clone();
        const rotOff = new THREE.Vector3(
           Math.sin(h) * off.z + Math.cos(h) * off.x,
           off.y,
           Math.cos(h) * off.z - Math.sin(h) * off.x
        );
        const peekRight = camRight.clone().multiplyScalar(this._mouseFast.x * 1.5 * (1 - parallaxScale));
        chasePos    = this.boatGroup.position.clone().add(rotOff).add(peekRight);
        chaseTarget = this.boatGroup.position.clone().add(this._chaseLookOffset);
      }

      // ── Compose: cin → orbit → chase ──
      const afterOrbit  = cinPosP.clone().lerp(orbitPos, orb.blend);
      const afterLookO  = cinTargetP.clone().lerp(orbitTarget, orb.blend);
      const targetPos   = afterOrbit.lerp(chasePos, chaseBlend);
      const targetLook  = afterLookO.lerp(chaseTarget, chaseBlend);
      const orbitFov    = 55 - (orb.phi - Math.PI / 2) * 8; // zoom feeling as phi changes
      const targetFov   = cinFov
                          + (orbitFov - cinFov) * orb.blend
                          + (50       - cinFov) * chaseBlend;

      const lerpSpd = (chaseBlend > 0.5 || orb.isDragging) ? 0.07 : 0.045;
      this.currentCamPos.lerp(targetPos,  lerpSpd);
      this.currentTarget.lerp(targetLook, lerpSpd);
      this.currentFov += (targetFov - this.currentFov) * 0.05;

      this.camera.position.copy(this.currentCamPos);
      this.camera.lookAt(this.currentTarget);
      this.camera.fov = this.currentFov;
      this.camera.updateProjectionMatrix();
    }

    // ── Render ───────────────────────────────────────────────────────────────
    this.composer.render();
  }

  _onResize() {
    const W = window.innerWidth, H = window.innerHeight;
    this.camera.aspect = W / H;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(W, H);
    this.composer.setSize(W, H);
  }

  destroy() {
    cancelAnimationFrame(this._rafId);
    if (this._orbitTimer) {
      clearTimeout(this._orbitTimer);
      this._orbitTimer = null;
    }

    window.removeEventListener('mousemove', this._onMouseMove);
    if (this.canvas) {
      this.canvas.removeEventListener('mousedown', this._onMouseDown);
      this.canvas.removeEventListener('touchstart', this._onTouchStart);
      this.canvas.removeEventListener('wheel', this._onWheel);
    }
    window.removeEventListener('mouseup', this._onMouseUp);
    window.removeEventListener('touchmove', this._onTouchMove);
    window.removeEventListener('touchend', this._onTouchEnd);
    window.removeEventListener('resize', this._onResizeBound);

    this.controller.dispose();

    if (this.skyMesh) {
      this.skyMesh.geometry.dispose();
      this.skyMat.dispose();
    }
    if (this.oceanMat) {
      this.oceanMat.dispose();
    }
    if (this.renderer) {
      this.renderer.dispose();
    }
    if (this.composer) {
      this.composer.dispose();
    }
  }
}
