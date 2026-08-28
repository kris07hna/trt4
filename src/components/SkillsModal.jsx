import { X, CheckCircle, Cpu } from 'lucide-react';

export default function SkillsModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const skillsList = [
    {
      name: 'threejs-fundamentals',
      title: 'Scene, Camera & WebGLRenderer',
      desc: 'Configures Scene, PerspectiveCamera, WebGLRenderer, tone mapping, color space, and animation loops.',
      code: `const scene = new THREE.Scene();\nconst camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);\nconst renderer = new THREE.WebGLRenderer({ antialias: true });`,
      status: 'Active',
    },
    {
      name: 'threejs-geometry',
      title: 'Geometries & BufferGeometry',
      desc: 'Creates standard primitives (Box, Sphere, TorusKnot) and custom buffer attribute point grids.',
      code: `const geo = new THREE.BoxGeometry(2, 2, 2);\nconst bufferGeo = new THREE.BufferGeometry();`,
      status: 'Active',
    },
    {
      name: 'threejs-materials',
      title: 'PBR & Physical Glass Materials',
      desc: 'Implements Standard PBR materials with metalness, roughness, clearcoat, and physical transmission glass.',
      code: `const mat = new THREE.MeshPhysicalMaterial({\n  transmission: 0.9, ior: 1.5, roughness: 0.1\n});`,
      status: 'Active',
    },
    {
      name: 'threejs-lighting',
      title: 'Lighting & Shadow Maps',
      desc: 'Configures Directional Light, Point Light, Spot Light, PCF Soft Shadow Maps, and Light Helpers.',
      code: `const light = new THREE.DirectionalLight(0x00f2fe, 1.5);\nlight.castShadow = true;`,
      status: 'Active',
    },
    {
      name: 'threejs-shaders',
      title: 'GLSL Custom ShaderMaterial',
      desc: 'Creates custom GLSL vertex & fragment shaders with uTime uniforms for holograms & energy wave floors.',
      code: `const shaderMat = new THREE.ShaderMaterial({\n  vertexShader, fragmentShader, uniforms\n});`,
      status: 'Active',
    },
    {
      name: 'threejs-postprocessing',
      title: 'EffectComposer & Unreal Bloom',
      desc: 'Chains post-processing render passes with UnrealBloomPass for glowing visual bloom effects.',
      code: `const composer = new EffectComposer(renderer);\ncomposer.addPass(new UnrealBloomPass(res, 0.8, 0.4, 0.85));`,
      status: 'Active',
    },
    {
      name: 'threejs-interaction',
      title: 'OrbitControls & Raycasting',
      desc: 'Enables 3D Orbit camera interaction, Raycaster object picking, hover state tooltips, and click events.',
      code: `const controls = new OrbitControls(camera, domElement);\nraycaster.setFromCamera(mouse, camera);`,
      status: 'Active',
    },
    {
      name: 'threejs-animation',
      title: 'Clock Delta & Particle Motion',
      desc: 'Uses THREE.Clock delta time for frame-rate independent rotation and floating particle position updates.',
      code: `const delta = clock.getDelta();\nmesh.rotation.y += delta * speed;`,
      status: 'Active',
    },
    {
      name: 'threejs-textures',
      title: 'Texture & Environment Maps',
      desc: 'Manages texture loading, UV mapping coordinates, and skybox/environment background color maps.',
      code: `const texture = new THREE.TextureLoader().load(url);\nscene.environment = envMap;`,
      status: 'Active',
    },
    {
      name: 'threejs-loaders',
      title: 'Asset & Model Loaders',
      desc: 'Provides patterns for asynchronous 3D model loading (GLTF/GLB) with LoadingManager tracking.',
      code: `const manager = new THREE.LoadingManager();\nconst loader = new GLTFLoader(manager);`,
      status: 'Active',
    },
  ];

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      backgroundColor: 'rgba(4, 6, 12, 0.85)',
      backdropFilter: 'blur(12px)',
      zIndex: 100,
      display: 'flex',
      alignItems: 'center',
      justify: 'center',
      padding: '20px',
    }}>
      <div className="glass-panel" style={{
        width: '900px',
        maxWidth: '95vw',
        maxHeight: '85vh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        border: '1px solid rgba(0, 242, 254, 0.3)',
        boxShadow: '0 0 40px rgba(0, 242, 254, 0.2)',
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(0, 242, 254, 0.05)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Cpu size={24} color="var(--accent-cyan)" />
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>Installed Three.js Agent Skills</h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Loaded from <code style={{ color: 'var(--accent-cyan)' }}>https://github.com/CloudAI-X/threejs-skills.git</code> into global config (<code style={{ color: 'var(--text-main)' }}>~/.gemini/config/skills</code>).
              </p>
            </div>
          </div>
          <button className="btn btn-icon" onClick={onClose} style={{ padding: '8px' }}>
            <X size={18} />
          </button>
        </div>

        {/* Skills Grid */}
        <div style={{
          padding: '24px',
          overflowY: 'auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))',
          gap: '16px',
        }}>
          {skillsList.map((skill) => (
            <div
              key={skill.name}
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: 'var(--radius-md)',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                transition: 'border-color 0.2s',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: '700', fontFamily: 'JetBrains Mono', color: 'var(--accent-cyan)' }}>
                  {skill.name}
                </span>
                <span style={{
                  fontSize: '0.7rem',
                  fontWeight: '600',
                  padding: '2px 8px',
                  borderRadius: '12px',
                  background: 'rgba(0, 242, 254, 0.15)',
                  color: 'var(--accent-cyan)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}>
                  <CheckCircle size={10} /> {skill.status}
                </span>
              </div>

              <h4 style={{ fontSize: '0.9rem', fontWeight: '600' }}>{skill.title}</h4>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>{skill.desc}</p>

              <div style={{
                background: '#040508',
                padding: '10px',
                borderRadius: '6px',
                border: '1px solid rgba(255, 255, 255, 0.05)',
                fontFamily: 'JetBrains Mono',
                fontSize: '0.7rem',
                color: '#a0aabf',
                whiteSpace: 'pre-wrap',
              }}>
                {skill.code}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div style={{
          padding: '16px 24px',
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(0, 0, 0, 0.4)',
        }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            All 10 Three.js skills active & ready for agent workflows.
          </span>
          <button className="btn btn-primary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
