import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { oceanShader } from '../shaders/oceanShader.js';

// Camera waypoints for Scrollytelling transitions (Section 0 to 4)
const CAMERA_WAYPOINTS = [
  // Section 0: Hero Overview (Panoramic Side Profile)
  { pos: new THREE.Vector3(12, 6, 16), target: new THREE.Vector3(0, 1, 0) },
  // Section 1: Naval Architecture (Close-up Hull & Bow)
  { pos: new THREE.Vector3(7, 3, 6), target: new THREE.Vector3(2, 1, 0) },
  // Section 2: Luxury Deck Lounge (Overhead Angle)
  { pos: new THREE.Vector3(0, 12, 6), target: new THREE.Vector3(0, 2, 0) },
  // Section 3: Interactive 3D Customizer Studio (Orbit Mode)
  { pos: new THREE.Vector3(-10, 4, 12), target: new THREE.Vector3(0, 1, 0) },
  // Section 4: Twilight Charter Reservation (Stern Engine & LED Glow)
  { pos: new THREE.Vector3(-8, 3, -12), target: new THREE.Vector3(0, 1, -2) },
];

export default function OceanCanvas({
  scrollProgress,
  activeSection,
  hullColor,
  underwaterLed,
  engineSpeed,
  onModelLoaded,
}) {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const composerRef = useRef(null);
  const controlsRef = useRef(null);
  const boatGroupRef = useRef(null);
  const oceanMaterialRef = useRef(null);
  const ledLightsRef = useRef([]);
  const clockRef = useRef(new THREE.Clock());

  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  const stateRef = useRef({ scrollProgress, activeSection, engineSpeed });
  useEffect(() => {
    stateRef.current = { scrollProgress, activeSection, engineSpeed };
  }, [scrollProgress, activeSection, engineSpeed]);

  // Initialize WebGL Stage (threejs-fundamentals & threejs-lighting)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene & Sky Fog
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060b14);
    scene.fog = new THREE.FogExp2(0x060b14, 0.015);
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.copy(CAMERA_WAYPOINTS[0].pos);
    camera.lookAt(CAMERA_WAYPOINTS[0].target);
    cameraRef.current = camera;

    // 3. WebGLRenderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Orbit Controls for Customizer Mode (threejs-interaction)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enabled = false; // Enabled only on Section 3 (Customizer)
    controls.maxPolarAngle = Math.PI / 2 - 0.02;
    controlsRef.current = controls;

    // 5. Postprocessing Bloom (threejs-postprocessing)
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.6, 0.4, 0.85);
    composer.addPass(bloomPass);
    composerRef.current = composer;

    // 6. Atmospheric Lighting (threejs-lighting)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfffaed, 2.2);
    sunLight.position.set(20, 30, 15);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.bias = -0.0001;
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0x00f2fe, 0.8);
    fillLight.position.set(-15, 10, -10);
    scene.add(fillLight);

    // Underwater LED Lights (threejs-lighting)
    const leds = [];
    const ledPositions = [
      new THREE.Vector3(-3, -0.5, 4),
      new THREE.Vector3(3, -0.5, 4),
      new THREE.Vector3(-3, -0.5, -4),
      new THREE.Vector3(3, -0.5, -4),
    ];
    ledPositions.forEach((pos) => {
      const led = new THREE.PointLight(0x00f2fe, 3, 12);
      led.position.copy(pos);
      scene.add(led);
      leds.push(led);
    });
    ledLightsRef.current = leds;

    // 7. Ocean Water Surface (threejs-shaders)
    const oceanMat = new THREE.ShaderMaterial({
      vertexShader: oceanShader.vertexShader,
      fragmentShader: oceanShader.fragmentShader,
      uniforms: oceanShader.uniforms,
      transparent: true,
      depthWrite: true,
    });
    const oceanGeo = new THREE.PlaneGeometry(300, 300, 120, 120);
    const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
    oceanMesh.rotation.x = -Math.PI / 2;
    oceanMesh.position.y = -0.2;
    oceanMesh.receiveShadow = true;
    scene.add(oceanMesh);
    oceanMaterialRef.current = oceanMat;

    // 8. Load GLB Model (threejs-loaders skill)
    const loader = new GLTFLoader();
    loader.load(
      '/frigate.glb',
      (gltf) => {
        const boat = gltf.scene;

        // Auto-center and scale model
        const box = new THREE.Box3().setFromObject(boat);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 14 / maxDim; // Scale to ~14 units

        boat.position.sub(center.multiplyScalar(scale));
        boat.scale.set(scale, scale, scale);
        boat.position.y += 0.8; // Align hull with waterline

        // Enable shadows and configure materials
        boat.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            if (child.material) {
              child.material.envMapIntensity = 1.5;
            }
          }
        });

        const boatGroup = new THREE.Group();
        boatGroup.add(boat);
        scene.add(boatGroup);
        boatGroupRef.current = boatGroup;

        setIsLoaded(true);
        if (onModelLoaded) onModelLoaded();
      },
      (xhr) => {
        if (xhr.lengthComputable) {
          const percent = Math.round((xhr.loaded / xhr.total) * 100);
          setLoadingProgress(percent);
        }
      },
      (error) => {
        console.error('Error loading frigate.glb:', error);
      }
    );

    // 9. Render & Animation Loop (threejs-animation)
    let animId;
    const currentCamPos = new THREE.Vector3().copy(CAMERA_WAYPOINTS[0].pos);
    const currentTarget = new THREE.Vector3().copy(CAMERA_WAYPOINTS[0].target);

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clockRef.current.getElapsedTime();
      const { scrollProgress: currentScroll, activeSection: currentSection, engineSpeed: currentSpeed } = stateRef.current;

      // Update Ocean Shader Uniforms
      if (oceanMaterialRef.current) {
        oceanMaterialRef.current.uniforms.uTime.value = elapsed;
      }

      // Gentle Boat Pitch & Yaw Swaying Motion
      if (boatGroupRef.current) {
        boatGroupRef.current.position.y = Math.sin(elapsed * 1.5) * 0.12 + 0.8;
        boatGroupRef.current.rotation.z = Math.sin(elapsed * 1.2) * 0.02; // Roll
        boatGroupRef.current.rotation.x = Math.cos(elapsed * 1.0) * 0.015; // Pitch

        // Forward motion effect if engine speed > 0
        if (currentSpeed > 0) {
          boatGroupRef.current.position.z = Math.sin(elapsed * (currentSpeed * 0.8)) * 0.15;
        }
      }

      // Scrollytelling Camera Interpolation (Lerp)
      if (currentSection !== 3 && cameraRef.current) {
        const totalSections = CAMERA_WAYPOINTS.length - 1;
        const rawIndex = currentScroll * totalSections;
        const baseIndex = Math.floor(rawIndex);
        const nextIndex = Math.min(baseIndex + 1, totalSections);
        const factor = rawIndex - baseIndex;

        const targetPos = new THREE.Vector3().lerpVectors(
          CAMERA_WAYPOINTS[baseIndex].pos,
          CAMERA_WAYPOINTS[nextIndex].pos,
          factor
        );
        const targetLookAt = new THREE.Vector3().lerpVectors(
          CAMERA_WAYPOINTS[baseIndex].target,
          CAMERA_WAYPOINTS[nextIndex].target,
          factor
        );

        currentCamPos.lerp(targetPos, 0.05);
        currentTarget.lerp(targetLookAt, 0.05);

        cameraRef.current.position.copy(currentCamPos);
        cameraRef.current.lookAt(currentTarget);
      } else if (controlsRef.current && controlsRef.current.enabled) {
        controlsRef.current.update();
      }

      composer.render();
    };
    animate();

    // Window Resize Handler
    const handleResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      composer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onModelLoaded]);

  // Update Controls state based on Active Section
  useEffect(() => {
    if (!controlsRef.current) return;
    if (activeSection === 3) {
      controlsRef.current.enabled = true; // Enable 360 Orbiting in Section 3
    } else {
      controlsRef.current.enabled = false;
    }
  }, [activeSection]);

  // Update Hull Color (threejs-materials)
  useEffect(() => {
    if (!boatGroupRef.current) return;
    boatGroupRef.current.traverse((child) => {
      if (child.isMesh && child.material) {
        // Target main hull mesh
        if (child.name.toLowerCase().includes('hull') || child.name.toLowerCase().includes('body') || child.material.name.toLowerCase().includes('hull')) {
          child.material.color.setStyle(hullColor);
          child.material.needsUpdate = true;
        }
      }
    });
  }, [hullColor]);

  // Toggle Underwater LED Lights (threejs-lighting)
  useEffect(() => {
    ledLightsRef.current.forEach((led) => {
      led.intensity = underwaterLed ? 4.5 : 0;
    });
  }, [underwaterLed]);

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: 0 }}>
      {/* WebGL Mount */}
      <div ref={mountRef} style={{ width: '100%', height: '100%' }} />

      {/* Loading Progress Screen */}
      {!isLoaded && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: '#04070d',
          zIndex: 50,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '20px',
        }}>
          <div style={{
            width: '64px',
            height: '64px',
            border: '4px solid rgba(0, 242, 254, 0.2)',
            borderTopColor: 'var(--accent-cyan)',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
          }} />
          <div style={{ textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '700', letterSpacing: '1px', color: '#fff' }}>
              PREPARING NAVARCH FRIGATE 3D ENGINE
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--accent-cyan)', marginTop: '6px', fontFamily: 'JetBrains Mono' }}>
              Loading 3D Vessel Geometry: {loadingProgress}%
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
