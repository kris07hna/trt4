import { Anchor, Menu, X, Calendar } from 'lucide-react';

const SECTIONS = ['Overview', 'Engineering', 'Amenities', 'Customizer', 'Reserve'];

export default function Navbar({ activeSection, scrollProgress, onReserveClick }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (idx) => {
    const totalHeight = document.body.scrollHeight - window.innerHeight;
    const target = (idx / (SECTIONS.length - 1)) * totalHeight;
    window.scrollTo({ top: target, behavior: 'smooth' });
    setMobileOpen(false);
  };

  return (
    <>
      <nav style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        padding: '0 6vw',
        height: '70px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: scrolled ? 'rgba(3, 6, 12, 0.92)' : 'transparent',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(255,255,255,0.07)' : 'none',
        transition: 'background 0.4s, backdrop-filter 0.4s, border-color 0.4s',
      }}>
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #00c6ff, #0072ff)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 18px rgba(0, 198, 255, 0.45)',
          }}>
            <Anchor size={18} color="#fff" strokeWidth={2.5} />
          </div>
          <div>
            <span style={{
              fontFamily: 'Playfair Display, serif',
              fontSize: '1.2rem',
              fontWeight: '700',
              letterSpacing: '0.5px',
              background: 'linear-gradient(90deg, #ffffff, #00f2fe)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              NAVARCH
            </span>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block', letterSpacing: '2px', marginTop: '-2px' }}>
              LUXURY CHARTERS
            </span>
          </div>
        </div>

        {/* Desktop Section Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }} className="desktop-nav">
          {SECTIONS.map((s, i) => (
            <button
              key={s}
              onClick={() => scrollToSection(i)}
              className="btn btn-ghost"
              style={{
                fontSize: '0.78rem',
                padding: '7px 16px',
                fontWeight: activeSection === i ? '700' : '500',
                color: activeSection === i ? 'var(--accent-cyan)' : 'var(--text-muted)',
                borderColor: activeSection === i ? 'rgba(0, 242, 254, 0.3)' : 'transparent',
                background: activeSection === i ? 'rgba(0, 242, 254, 0.08)' : 'transparent',
                letterSpacing: '0.5px',
                textTransform: 'uppercase',
              }}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Reserve CTA */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button className="btn btn-gold" onClick={onReserveClick} style={{ fontSize: '0.82rem', padding: '9px 22px' }}>
            <Calendar size={14} />
            Book Charter
          </button>
          <button
            className="btn btn-ghost"
            onClick={() => setMobileOpen(!mobileOpen)}
            style={{ padding: '8px', display: 'none' }}
            id="mobile-menu-btn"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Scroll Progress Bar */}
      <div style={{
        position: 'fixed',
        top: '70px',
        left: 0,
        width: `${scrollProgress * 100}%`,
        height: '2px',
        background: 'linear-gradient(90deg, var(--accent-blue), var(--accent-cyan))',
        zIndex: 101,
        transition: 'width 0.05s linear',
        boxShadow: '0 0 8px var(--accent-cyan)',
      }} />

      {/* Section Indicator Dots */}
      <div style={{
        position: 'fixed',
        right: '28px',
        top: '50%',
        transform: 'translateY(-50%)',
        zIndex: 100,
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}>
        {SECTIONS.map((s, i) => (
          <button
            key={i}
            onClick={() => scrollToSection(i)}
            title={s}
            style={{
              width: activeSection === i ? '10px' : '7px',
              height: activeSection === i ? '10px' : '7px',
              borderRadius: '50%',
              background: activeSection === i ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.25)',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: activeSection === i ? '0 0 10px var(--accent-cyan)' : 'none',
              padding: 0,
            }}
          />
        ))}
      </div>

      {/* Mobile Navigation Overlay */}
      {mobileOpen && (
        <div className="glass-panel" style={{
          position: 'fixed',
          top: '70px',
          left: '16px',
          right: '16px',
          zIndex: 99,
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}>
          {SECTIONS.map((s, i) => (
            <button
              key={s}
              onClick={() => scrollToSection(i)}
              className="btn"
              style={{ justifyContent: 'flex-start', fontSize: '0.9rem' }}
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
