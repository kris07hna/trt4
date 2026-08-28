import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { hologramShader, energyGridShader } from '../shaders/customShaders.js';

export default function ThreeCanvas({
  shape,
  materialType,
  roughness,
  metalness,
  wireframe,
  lightPreset,
  enableBloom,
  rotationSpeed,
  showHelpers,
  onObjectClick,
  setHoverInfo,
  onTakeScreenshot,
}) {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const composerRef = useRef(null);
  const bloomPassRef = useRef(null);
  const mainMeshRef = useRef(null);
  const particleSystemRef = useRef(null);
  const dirLightRef = useRef(null);
  const pointLightRef = useRef(null);
  const spotLightRef = useRef(null);
  const dirLightHelperRef = useRef(null);
  const shaderMaterialRef = useRef(null);
  const gridShaderMaterialRef = useRef(null);
  const raycasterRef = useRef(new THREE.Raycaster());
  const mouseRef = useRef(new THREE.Vector2());
  const clockRef = useRef(new THREE.Clock());

  const propsRef = useRef({ rotationSpeed, enableBloom });
  useEffect(() => {
    propsRef.current = { rotationSpeed, enableBloom };
  }, [rotationSpeed, enableBloom]);

  const screenshotRef = useRef(onTakeScreenshot);

  useEffect(() => {
    screenshotRef.current = onTakeScreenshot;
    const target = screenshotRef.current;
    if (target && typeof target === 'object' && 'current' in target) {
      target.current = () => {
        if (rendererRef.current && sceneRef.current) {
          const camera = sceneRef.current.children.find(c => c.isCamera);
          if (camera) rendererRef.current.render(sceneRef.current, camera);
          return rendererRef.current.domElement.toDataURL('image/png');
        }
        return '';
      };
    }
  }, [onTakeScreenshot]);

  // Setup Three.js Scene, Camera, Renderer & Postprocessing (threejs-fundamentals)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060810);
    scene.fog = new THREE.FogExp2(0x060810, 0.025);
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.set(0, 3, 9);

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Orbit Controls (threejs-interaction)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 + 0.1;
    controls.minDistance = 3;
    controls.maxDistance = 25;

    // 5. Postprocessing Bloom (threejs-postprocessing)
    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.8, // Strength
      0.4, // Radius
      0.85 // Threshold
    );
    composer.addPass(bloomPass);
    composerRef.current = composer;
    bloomPassRef.current = bloomPass;

    // 6. Lighting Studio (threejs-lighting)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0x00f2fe, 1.5);
    dirLight.position.set(6, 10, 6);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.bias = -0.0001;
    scene.add(dirLight);
    dirLightRef.current = dirLight;

    const pointLight = new THREE.PointLight(0xff2a85, 2, 20);
    pointLight.position.set(-5, 4, -3);
    scene.add(pointLight);
    pointLightRef.current = pointLight;

    const spotLight = new THREE.SpotLight(0x9d4edd, 3, 30, Math.PI / 4, 0.5);
    spotLight.position.set(0, 12, 0);
    spotLight.castShadow = true;
    scene.add(spotLight);
    spotLightRef.current = spotLight;

    // Light Helper (threejs-lighting)
    const dirHelper = new THREE.DirectionalLightHelper(dirLight, 1, 0x00f2fe);
    dirHelper.visible = false;
    scene.add(dirHelper);
    dirLightHelperRef.current = dirHelper;

    // 7. Grid & Ground Shadow Receiver (threejs-geometry)
    const shadowPlaneGeo = new THREE.PlaneGeometry(50, 50);
    const shadowPlaneMat = new THREE.ShadowMaterial({ opacity: 0.4 });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -2;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // Energy Wave Floor Shader (threejs-shaders)
    const gridShaderMat = new THREE.ShaderMaterial({
      vertexShader: energyGridShader.vertexShader,
      fragmentShader: energyGridShader.fragmentShader,
      uniforms: energyGridShader.uniforms,
      transparent: true,
      depthWrite: false,
    });
    const gridMesh = new THREE.Mesh(new THREE.PlaneGeometry(30, 30, 60, 60), gridShaderMat);
    gridMesh.rotation.x = -Math.PI / 2;
    gridMesh.position.y = -1.98;
    scene.add(gridMesh);
    gridShaderMaterialRef.current = gridShaderMat;

    // 8. Particle System Cloud (threejs-geometry & threejs-animation)
    const particleCount = 400;
    const particleGeo = new THREE.BufferGeometry();
    const particlePos = new Float32Array(particleCount * 3);
    const particleScales = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      particlePos[i * 3] = (Math.random() - 0.5) * 20;
      particlePos[i * 3 + 1] = Math.random() * 10 - 2;
      particlePos[i * 3 + 2] = (Math.random() - 0.5) * 20;
      particleScales[i] = Math.random() * 0.05 + 0.02;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePos, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x00f2fe,
      size: 0.08,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);
    particleSystemRef.current = particleSystem;

    // 9. Animation Loop (threejs-animation)
    let animationFrameId;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const delta = clockRef.current.getDelta();
      const elapsedTime = clockRef.current.getElapsedTime();

      // Update shader uniforms
      if (shaderMaterialRef.current) {
        shaderMaterialRef.current.uniforms.uTime.value = elapsedTime;
      }
      if (gridShaderMaterialRef.current) {
        gridShaderMaterialRef.current.uniforms.uTime.value = elapsedTime;
      }

      // Rotate Main Mesh
      if (mainMeshRef.current) {
        mainMeshRef.current.rotation.y += delta * propsRef.current.rotationSpeed;
        mainMeshRef.current.rotation.x += delta * (propsRef.current.rotationSpeed * 0.5);
        mainMeshRef.current.position.y = Math.sin(elapsedTime * 1.5) * 0.25;
      }

      // Animate Particles
      if (particleSystemRef.current) {
        particleSystemRef.current.rotation.y = elapsedTime * 0.03;
      }

      controls.update();

      if (propsRef.current.enableBloom) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
    };
    animate();

    // 10. Window Resize Handler
    const handleResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Cleanup (threejs-fundamentals)
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      composer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Update Geometry Mesh when shape changes (threejs-geometry)
  useEffect(() => {
    if (!sceneRef.current) return;
    const scene = sceneRef.current;

    if (mainMeshRef.current) {
      scene.remove(mainMeshRef.current);
      mainMeshRef.current.geometry.dispose();
    }

    let geometry;
    switch (shape) {
      case 'sphere':
        geometry = new THREE.SphereGeometry(1.5, 64, 64);
        break;
      case 'torusKnot':
        geometry = new THREE.TorusKnotGeometry(1.1, 0.4, 128, 32);
        break;
      case 'icosahedron':
        geometry = new THREE.IcosahedronGeometry(1.6, 2);
        break;
      case 'cube':
      default:
        geometry = new THREE.BoxGeometry(2, 2, 2, 16, 16, 16);
        break;
    }

    // Create Material based on materialType (threejs-materials & threejs-shaders)
    let material;
    if (materialType === 'hologram') {
      const holoMat = new THREE.ShaderMaterial({
        vertexShader: hologramShader.vertexShader,
        fragmentShader: hologramShader.fragmentShader,
        uniforms: hologramShader.uniforms,
        transparent: true,
        wireframe: wireframe,
        side: THREE.DoubleSide,
      });
      shaderMaterialRef.current = holoMat;
      material = holoMat;
    } else if (materialType === 'glass') {
      material = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0.1,
        roughness: roughness,
        transmission: 0.9, // Glass transparency
        ior: 1.5,
        thickness: 1.2,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
        wireframe: wireframe,
      });
      shaderMaterialRef.current = null;
    } else if (materialType === 'metallic') {
      material = new THREE.MeshStandardMaterial({
        color: 0x00f2fe,
        metalness: Math.max(metalness, 0.8),
        roughness: Math.min(roughness, 0.2),
        wireframe: wireframe,
      });
      shaderMaterialRef.current = null;
    } else {
      // Standard PBR
      material = new THREE.MeshStandardMaterial({
        color: 0x9d4edd,
        roughness: roughness,
        metalness: metalness,
        wireframe: wireframe,
      });
      shaderMaterialRef.current = null;
    }

    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData = { name: `${shape.toUpperCase()} Mesh`, shape, materialType };
    scene.add(mesh);
    mainMeshRef.current = mesh;
  }, [shape, materialType, roughness, metalness, wireframe]);

  // Update Lighting Preset (threejs-lighting)
  useEffect(() => {
    if (!dirLightRef.current || !pointLightRef.current || !spotLightRef.current) return;

    switch (lightPreset) {
      case 'cyberpunk':
        dirLightRef.current.color.setHex(0x00f2fe);
        pointLightRef.current.color.setHex(0xff2a85);
        spotLightRef.current.color.setHex(0x9d4edd);
        break;
      case 'sunset':
        dirLightRef.current.color.setHex(0xffa07a);
        pointLightRef.current.color.setHex(0xff4500);
        spotLightRef.current.color.setHex(0xffd700);
        break;
      case 'matrix':
        dirLightRef.current.color.setHex(0x00ff66);
        pointLightRef.current.color.setHex(0x003311);
        spotLightRef.current.color.setHex(0x00cc44);
        break;
      case 'studio':
      default:
        dirLightRef.current.color.setHex(0xffffff);
        pointLightRef.current.color.setHex(0x4facfe);
        spotLightRef.current.color.setHex(0xffffff);
        break;
    }
  }, [lightPreset]);

  // Light Helper visibility (threejs-lighting)
  useEffect(() => {
    if (dirLightHelperRef.current) {
      dirLightHelperRef.current.visible = showHelpers;
    }
  }, [showHelpers]);

  // Bloom threshold/strength update (threejs-postprocessing)
  useEffect(() => {
    if (bloomPassRef.current) {
      bloomPassRef.current.enabled = enableBloom;
    }
  }, [enableBloom]);

  // Interactive Raycasting (threejs-interaction)
  const handlePointerMove = (e) => {
    const container = mountRef.current;
    if (!container || !mainMeshRef.current || !sceneRef.current) return;

    const rect = container.getBoundingClientRect();
    mouseRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouseRef.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    // Raycast check
    const camera = sceneRef.current.children.find(c => c.isCamera);
    if (!camera) return;

    raycasterRef.current.setFromCamera(mouseRef.current, camera);
    const intersects = raycasterRef.current.intersectObject(mainMeshRef.current);

    if (intersects.length > 0) {
      container.style.cursor = 'pointer';
      setHoverInfo({
        name: mainMeshRef.current.userData.name,
        distance: intersects[0].distance.toFixed(2),
        faceCount: mainMeshRef.current.geometry.attributes.position.count / 3,
        point: `${intersects[0].point.x.toFixed(1)}, ${intersects[0].point.y.toFixed(1)}, ${intersects[0].point.z.toFixed(1)}`,
      });
    } else {
      container.style.cursor = 'default';
      setHoverInfo(null);
    }
  };

  const handlePointerDown = () => {
    if (mainMeshRef.current && setHoverInfo) {
      // Pulse animation trigger on click
      mainMeshRef.current.scale.set(1.2, 1.2, 1.2);
      setTimeout(() => {
        if (mainMeshRef.current) mainMeshRef.current.scale.set(1, 1, 1);
      }, 150);
      if (onObjectClick) onObjectClick(mainMeshRef.current.userData);
    }
  };

  return (
    <div
      ref={mountRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 }}
    />
  );
}
