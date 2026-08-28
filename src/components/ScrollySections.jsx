import React from 'react';
import { 
  ShieldCheck, 
  Sliders, 
  ArrowRight, 
  Sparkles 
} from 'lucide-react';

export default function ScrollySections({
  activeSection: _activeSection,
  hullColor,
  setHullColor,
  underwaterLed,
  setUnderwaterLed,
  engineSpeed,
  setEngineSpeed,
  onOpenBookingModal,
}) {
  const hullColorsList = [
    { id: '#0d2238', label: 'Midnight Sapphire' },
    { id: '#0b3d32', label: 'Emerald Pearl' },
    { id: '#1a1a24', label: 'Obsidian Gold' },
    { id: '#d9e2ec', label: 'Titanium White' },
  ];

  return (
    <div style={{ position: 'relative', zIndex: 10, pointerEvents: 'none' }}>
      {/* SECTION 0: HERO OVERVIEW */}
      <section style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',
        padding: '0 8vw',
      }}>
        <div className="glass-panel" style={{
          maxWidth: '560px',
          padding: '36px',
          pointerEvents: 'auto',
          animation: 'floatAnim 4s ease-in-out infinite',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <span style={{
              fontSize: '0.75rem',
              fontWeight: '700',
              padding: '4px 12px',
              borderRadius: '20px',
              background: 'rgba(0, 242, 254, 0.15)',
              color: 'var(--accent-cyan)',
              letterSpacing: '1.5px',
              textTransform: 'uppercase',
            }}>
              IMPERIAL FLAGSHIP CHARTER
            </span>
          </div>

          <h1 style={{
            fontSize: '3rem',
            fontWeight: '800',
            lineHeight: '1.1',
            letterSpacing: '-1px',
            marginBottom: '16px',
            background: 'linear-gradient(135deg, #ffffff 30%, var(--accent-cyan))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            NAVARCH FRIGATE IX
          </h1>

          <p style={{ fontSize: '1rem', color: 'var(--text-muted)', lineHeight: '1.6', marginBottom: '28px' }}>
            Experience uncompromised luxury and tactical naval engineering. Designed for high-seas expeditions, private coastal charters, and royal summits.
          </p>

          {/* Key Stat Badges */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '28px' }}>
            <div style={{ background: 'rgba(255,255,255,0.04)', padding: '12px', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
              <span style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--accent-cyan)' }}>85m</span>
              <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>OVERALL LENGTH</p>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.04)', padding: '12px', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
              <span style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--accent-pink)' }}>32 Knots</span>
              <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>MAX SPEED</p>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.04)', padding: '12px', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
              <span style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--accent-purple)' }}>4,500 nm</span>
              <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>CRUISING RANGE</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '14px' }}>
            <button className="btn btn-primary" onClick={onOpenBookingModal} style={{ padding: '14px 28px', fontSize: '0.95rem' }}>
              Reserve Charter <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 1: NAVAL ARCHITECTURE & SPECS */}
      <section style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        padding: '0 8vw',
      }}>
        <div className="glass-panel" style={{
          maxWidth: '520px',
          padding: '36px',
          pointerEvents: 'auto',
          borderColor: 'rgba(0, 242, 254, 0.3)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <ShieldCheck size={18} color="var(--accent-cyan)" />
            <span style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--accent-cyan)', letterSpacing: '1px' }}>
              NAVAL ENGINEERING & PROPULSION
            </span>
          </div>

          <h2 style={{ fontSize: '2.2rem', fontWeight: '800', marginBottom: '16px' }}>
            Stealth Hull Architecture
          </h2>

          <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', lineHeight: '1.6', marginBottom: '24px' }}>
            Built with reinforced titanium composite hull geometry, dual hydro-dynamic rudders, and whisper-quiet hybrid turbine propulsion for effortless transatlantic voyages.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              { label: 'Displacement', val: '2,400 Gross Tons' },
              { label: 'Propulsion', val: 'Twin MTU 16V 4000 M93L Turbines' },
              { label: 'Stabilization', val: 'Zero-Speed Gyroscopic Stabilizers' },
              { label: 'Hull Material', val: 'High-Tensile Marine Steel & Carbon Composite' },
            ].map((spec, idx) => (
              <div key={idx} style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '10px 14px',
                background: 'rgba(0, 0, 0, 0.3)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.85rem',
              }}>
                <span style={{ color: 'var(--text-muted)' }}>{spec.label}</span>
                <span style={{ fontWeight: '700', color: '#fff', fontFamily: 'JetBrains Mono' }}>{spec.val}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2: LUXURY AMENITIES & DECK */}
      <section style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',
        padding: '0 8vw',
      }}>
        <div className="glass-panel" style={{
          maxWidth: '540px',
          padding: '36px',
          pointerEvents: 'auto',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Sparkles size={18} color="var(--accent-pink)" />
            <span style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--accent-pink)', letterSpacing: '1px' }}>
              LUXURY ONBOARD EXPERIENCE
            </span>
          </div>

          <h2 style={{ fontSize: '2.2rem', fontWeight: '800', marginBottom: '16px' }}>
            Seven-Star Royal Amenities
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '20px' }}>
            {[
              { title: 'Touch-and-Go Helipad', desc: 'Fully certified stern helipad for rapid guest arrivals.' },
              { title: 'Owner’s Master Suite', desc: 'Panoramic 180° ocean balcony with private jacuzzi.' },
              { title: 'Glass Infinity Pool', desc: 'Custom glass-bottom pool overlooking the main deck.' },
              { title: 'Sub-aquatic Lounge', desc: 'Underwater observation glass room with LED illumination.' },
            ].map((item, i) => (
              <div key={i} style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                padding: '16px',
                borderRadius: 'var(--radius-md)',
              }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--accent-cyan)', marginBottom: '6px' }}>
                  {item.title}
                </h4>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: INTERACTIVE 3D CUSTOMIZER STUDIO */}
      <section style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',
        padding: '0 8vw',
      }}>
        <div className="glass-panel" style={{
          maxWidth: '460px',
          padding: '32px',
          pointerEvents: 'auto',
          borderColor: 'rgba(0, 242, 254, 0.4)',
          boxShadow: 'var(--shadow-glow)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Sliders size={18} color="var(--accent-cyan)" />
            <span style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--accent-cyan)', letterSpacing: '1px' }}>
              LIVE 360° VESSEL CUSTOMIZER
            </span>
          </div>

          <h2 style={{ fontSize: '1.8rem', fontWeight: '800', marginBottom: '12px' }}>
            Personalize Your Frigate
          </h2>

          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
            Drag around in 3D to inspect the vessel. Adjust hull color livery and underwater lighting options in real-time.
          </p>

          {/* Hull Color Selector */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>
              HULL LIVERY PAINT
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {hullColorsList.map((color) => (
                <button
                  key={color.id}
                  onClick={() => setHullColor(color.id)}
                  className="btn"
                  style={{
                    justify: 'flex-start',
                    fontSize: '0.75rem',
                    border: hullColor === color.id ? '2px solid var(--accent-cyan)' : '1px solid var(--panel-border)',
                    background: 'rgba(0,0,0,0.3)',
                  }}
                >
                  <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: color.id }} />
                  {color.label}
                </button>
              ))}
            </div>
          </div>

          {/* Underwater LED Glow */}
          <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(0,0,0,0.3)', padding: '12px', borderRadius: 'var(--radius-sm)' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>Underwater Hull LEDs</span>
            <input
              type="checkbox"
              checked={underwaterLed}
              onChange={(e) => setUnderwaterLed(e.target.checked)}
              style={{ accentColor: 'var(--accent-cyan)', width: '18px', height: '18px', cursor: 'pointer' }}
            />
          </div>

          {/* Engine Speed Slider */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '6px' }}>
              <span>Turbine Throttle</span>
              <span style={{ fontFamily: 'JetBrains Mono', color: 'var(--accent-cyan)' }}>{engineSpeed * 10} Knots</span>
            </div>
            <input
              type="range"
              min="0"
              max="3"
              step="0.5"
              value={engineSpeed}
              onChange={(e) => setEngineSpeed(parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent-cyan)' }}
            />
          </div>
        </div>
      </section>

      {/* SECTION 4: CHARTER RESERVATION SUITE */}
      <section style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 8vw',
      }}>
        <div className="glass-panel" style={{
          maxWidth: '680px',
          width: '100%',
          padding: '40px',
          pointerEvents: 'auto',
          textAlign: 'center',
          borderColor: 'rgba(0, 242, 254, 0.5)',
          background: 'rgba(10, 14, 26, 0.85)',
          boxShadow: '0 0 50px rgba(0, 242, 254, 0.25)',
        }}>
          <span style={{
            fontSize: '0.75rem',
            fontWeight: '700',
            padding: '4px 14px',
            borderRadius: '20px',
            background: 'rgba(0, 242, 254, 0.15)',
            color: 'var(--accent-cyan)',
            letterSpacing: '1.5px',
            textTransform: 'uppercase',
          }}>
            EXCLUSIVE VOYAGE RESERVATION
          </span>

          <h2 style={{ fontSize: '2.5rem', fontWeight: '800', marginTop: '14px', marginBottom: '16px' }}>
            Book Your Custom Frigate Charter
          </h2>

          <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', maxWidth: '500px', margin: '0 auto 32px', lineHeight: '1.6' }}>
            Tailored itineraries across Mediterranean rivieras, Caribbean keys, and Arctic fjords with 14 full-service crew members.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '20px' }}>
            <button className="btn btn-primary" onClick={onOpenBookingModal} style={{ padding: '16px 36px', fontSize: '1rem' }}>
              Launch Booking Portal <ArrowRight size={20} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
