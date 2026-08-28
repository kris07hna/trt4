import { Box, Cpu, Code2 } from 'lucide-react';

export default function Header({ onOpenSkills, activeShape, activeMaterial }) {
  return (
    <header className="glass-panel" style={{
      position: 'absolute',
      top: '16px',
      left: '20px',
      right: '20px',
      height: '56px',
      padding: '0 20px',
      zIndex: 10,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderRadius: 'var(--radius-md)',
    }}>
      {/* Brand / Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          width: '32px',
          height: '32px',
          borderRadius: '8px',
          background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-purple))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 15px rgba(0, 242, 254, 0.4)',
        }}>
          <Box size={18} color="#000" />
        </div>
        <div>
          <h1 style={{ fontSize: '1.05rem', fontWeight: '700', letterSpacing: '0.5px', background: 'linear-gradient(90deg, #fff, #a0c4ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            ThreeJS Studio & Skill Showcase
          </h1>
        </div>
      </div>

      {/* Center Active Badges */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{
          fontSize: '0.75rem',
          fontWeight: '600',
          padding: '4px 12px',
          borderRadius: '20px',
          background: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
        }}>
          <span style={{ color: 'var(--text-muted)' }}>Geometry:</span>
          <span style={{ color: 'var(--accent-cyan)', textTransform: 'capitalize' }}>{activeShape}</span>
        </div>

        <div style={{
          fontSize: '0.75rem',
          fontWeight: '600',
          padding: '4px 12px',
          borderRadius: '20px',
          background: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
        }}>
          <span style={{ color: 'var(--text-muted)' }}>Material:</span>
          <span style={{ color: 'var(--accent-pink)', textTransform: 'capitalize' }}>{activeMaterial}</span>
        </div>
      </div>

      {/* Right Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <button
          className="btn btn-accent"
          onClick={onOpenSkills}
          style={{ fontSize: '0.8rem', padding: '6px 14px' }}
        >
          <Cpu size={14} /> View 10 Agent Skills
        </button>

        <a
          href="https://github.com/CloudAI-X/threejs-skills.git"
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-icon"
          title="GitHub Repository"
          style={{ textDecoration: 'none', color: 'inherit' }}
        >
          <Code2 size={16} />
        </a>
      </div>
    </header>
  );
}
