import React from 'react';
import { 
  Box, 
  Sun, 
  Sparkles, 
  Sliders, 
  Layers, 
  Camera
} from 'lucide-react';

export default function ControlPanel({
  shape,
  setShape,
  materialType,
  setMaterialType,
  roughness,
  setRoughness,
  metalness,
  setMetalness,
  wireframe,
  setWireframe,
  lightPreset,
  setLightPreset,
  enableBloom,
  setEnableBloom,
  rotationSpeed,
  setRotationSpeed,
  showHelpers,
  setShowHelpers,
  onCaptureScreenshot,
}) {
  return (
    <div className="glass-panel" style={{
      position: 'absolute',
      right: '20px',
      top: '80px',
      width: '320px',
      maxHeight: 'calc(100vh - 100px)',
      overflowY: 'auto',
      padding: '20px',
      zIndex: 10,
      display: 'flex',
      flexDirection: 'column',
      gap: '20px',
    }}>
      {/* Title */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sliders size={18} color="var(--accent-cyan)" />
          <h3 style={{ fontSize: '1rem', fontWeight: '700', letterSpacing: '0.5px' }}>Studio Controls</h3>
        </div>
        <button 
          className="btn btn-icon" 
          onClick={onCaptureScreenshot}
          title="Capture Canvas Screenshot"
          style={{ padding: '6px', background: 'rgba(0, 242, 254, 0.15)' }}
        >
          <Camera size={16} color="var(--accent-cyan)" />
        </button>
      </div>

      {/* 1. Geometry Selection */}
      <div>
        <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
          <Box size={14} color="var(--accent-cyan)" /> 3D GEOMETRY (threejs-geometry)
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          {[
            { id: 'cube', label: 'Cube' },
            { id: 'sphere', label: 'Sphere' },
            { id: 'torusKnot', label: 'Torus Knot' },
            { id: 'icosahedron', label: 'Icosahedron' },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setShape(item.id)}
              className={`btn ${shape === item.id ? 'btn-primary' : ''}`}
              style={{ justifyContent: 'center', fontSize: '0.8rem', padding: '8px' }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Material System */}
      <div>
        <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
          <Layers size={14} color="var(--accent-purple)" /> MATERIAL TYPE (threejs-materials & shaders)
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
          {[
            { id: 'standard', label: 'Standard PBR' },
            { id: 'metallic', label: 'Metallic' },
            { id: 'glass', label: 'Physical Glass' },
            { id: 'hologram', label: 'GLSL Hologram' },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setMaterialType(item.id)}
              className={`btn ${materialType === item.id ? 'btn-accent' : ''}`}
              style={{ justifyContent: 'center', fontSize: '0.75rem', padding: '8px' }}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* PBR Sliders */}
        {materialType !== 'hologram' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: 'var(--radius-md)' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '4px' }}>
                <span>Roughness</span>
                <span style={{ fontFamily: 'JetBrains Mono', color: 'var(--accent-cyan)' }}>{roughness.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={roughness}
                onChange={(e) => setRoughness(parseFloat(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--accent-cyan)' }}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '4px' }}>
                <span>Metalness</span>
                <span style={{ fontFamily: 'JetBrains Mono', color: 'var(--accent-pink)' }}>{metalness.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={metalness}
                onChange={(e) => setMetalness(parseFloat(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--accent-pink)' }}
              />
            </div>
          </div>
        )}

        <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-main)' }}>Wireframe Mode</span>
          <input
            type="checkbox"
            checked={wireframe}
            onChange={(e) => setWireframe(e.target.checked)}
            style={{ accentColor: 'var(--accent-cyan)', width: '16px', height: '16px', cursor: 'pointer' }}
          />
        </div>
      </div>

      {/* 3. Lighting Studio */}
      <div>
        <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
          <Sun size={14} color="#ffd700" /> LIGHTING STUDIO (threejs-lighting)
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
          {[
            { id: 'studio', label: 'Studio' },
            { id: 'cyberpunk', label: 'Cyberpunk' },
            { id: 'sunset', label: 'Sunset' },
            { id: 'matrix', label: 'Matrix' },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setLightPreset(item.id)}
              className={`btn ${lightPreset === item.id ? 'btn-primary' : ''}`}
              style={{ justifyContent: 'center', fontSize: '0.75rem', padding: '6px' }}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.8rem' }}>Show Light Helpers</span>
          <input
            type="checkbox"
            checked={showHelpers}
            onChange={(e) => setShowHelpers(e.target.checked)}
            style={{ accentColor: 'var(--accent-cyan)', width: '16px', height: '16px', cursor: 'pointer' }}
          />
        </div>
      </div>

      {/* 4. Motion & Effects */}
      <div>
        <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
          <Sparkles size={14} color="var(--accent-pink)" /> MOTION & POSTPROCESSING (threejs-postprocessing)
        </label>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.8rem' }}>Unreal Bloom FX</span>
            <input
              type="checkbox"
              checked={enableBloom}
              onChange={(e) => setEnableBloom(e.target.checked)}
              style={{ accentColor: 'var(--accent-pink)', width: '16px', height: '16px', cursor: 'pointer' }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '4px' }}>
              <span>Rotation Speed</span>
              <span style={{ fontFamily: 'JetBrains Mono', color: 'var(--accent-cyan)' }}>{rotationSpeed.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0"
              max="3"
              step="0.1"
              value={rotationSpeed}
              onChange={(e) => setRotationSpeed(parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent-cyan)' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
