import React, { useEffect, useRef, useState, useCallback } from 'react';
import './index.css';
import { NavarchEngine } from './engine/NavarchEngine.js';

const SECTIONS = ['Overview', 'Engineering', 'Amenities', 'Customizer', 'Reserve'];
const TOTAL_SECTIONS = 5;

const HULL_COLORS = [
  { hex: '#0c1e35', label: 'Midnight Navy' },
  { hex: '#0d2b1a', label: 'Admiralty Green' },
  { hex: '#1a1510', label: 'Obsidian Black' },
  { hex: '#d8d8d2', label: 'Arctic White' },
];

const DESTINATIONS = [
  { label: 'Mediterranean Riviera', nights: 7, base: 48000 },
  { label: 'Amalfi & Capri, Italy', nights: 5, base: 38000 },
  { label: 'Norwegian Fjords', nights: 10, base: 56000 },
  { label: 'Maldives Private Atoll', nights: 8, base: 64000 },
  { label: 'Caribbean Island Hop', nights: 6, base: 42000 },
];

export default function App() {
  const engineRef = useRef(null);

  // Loading
  const [loadPct, setLoadPct] = useState(0);
  const [loaded, setLoaded] = useState(false);

  // Scroll
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState(0);

  // Visible section cards
  const [visibleCards, setVisibleCards] = useState(new Set());

  // Customizer
  const [hullColor, setHullColor] = useState('#0c1e35');
  const [ledOn, setLedOn] = useState(true);
  const [speed, setSpeed] = useState(0.5);

  // Booking
  const [bookingOpen, setBookingOpen] = useState(false);
  const [destIdx, setDestIdx] = useState(0);
  const [nights, setNights] = useState(DESTINATIONS[0].nights);
  const [guests, setGuests] = useState(6);
  const [booked, setBooked] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  // Cursor
  const cursorRef = useRef(null);

  // Day/Night mode
  const [isDay, setIsDay] = useState(false);

  // Orbit hint
  const [showOrbitHint, setShowOrbitHint] = useState(true);

  // ── Boot engine once ────────────────────────────────────────────────────────
  useEffect(() => {
    const eng = new NavarchEngine(
      'main-canvas',
      (pct) => setLoadPct(pct),
      () => {
        setLoaded(true);
        // Trigger first card visible after load
        setTimeout(() => setVisibleCards(s => new Set([...s, 0])), 400);
      }
    );
    engineRef.current = eng;

    // Hide orbit hint after first drag
    const hideHint = () => { setShowOrbitHint(false); window.removeEventListener('mousedown', hideHint); };
    window.addEventListener('mousedown', hideHint);

    return () => {
      window.removeEventListener('mousedown', hideHint);
      eng.destroy();
    };
  }, []);

  // ── Scroll handler ─────────────────────────────────────────────────────────
  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const total = document.body.scrollHeight - window.innerHeight;
      const progress = total > 0 ? Math.max(0, Math.min(scrollTop / total, 1)) : 0;
      const section = Math.min(Math.floor(progress * TOTAL_SECTIONS), TOTAL_SECTIONS - 1);

      setScrollProgress(progress);
      setActiveSection(section);
      engineRef.current?.setScroll(progress);

      // Show card for current section
      setVisibleCards(s => {
        if (!s.has(section)) return new Set([...s, section]);
        return s;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // ── Cursor tracking ────────────────────────────────────────────────────────
  useEffect(() => {
    const onMove = (e) => {
      if (cursorRef.current) {
        cursorRef.current.style.left = e.clientX + 'px';
        cursorRef.current.style.top = e.clientY + 'px';
      }
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  // ── Customizer → engine ────────────────────────────────────────────────────
  useEffect(() => { engineRef.current?.setHullColor(hullColor); }, [hullColor]);
  useEffect(() => { engineRef.current?.setUnderwaterLed(ledOn); }, [ledOn]);
  useEffect(() => { engineRef.current?.setEngineSpeed(speed); }, [speed]);
  useEffect(() => { engineRef.current?.setDayMode(isDay); }, [isDay]);

  // ── Scroll to section ──────────────────────────────────────────────────────
  const scrollToSection = useCallback((idx) => {
    const total = document.body.scrollHeight - window.innerHeight;
    const y = (idx / (TOTAL_SECTIONS - 1)) * total;
    window.scrollTo({ top: y, behavior: 'smooth' });
  }, []);

  // ── Price calculation ──────────────────────────────────────────────────────
  const dest = DESTINATIONS[destIdx];
  const totalPrice = (dest.base * nights).toLocaleString();

  return (
    <>
      {/* ── Fixed canvas (WebGL) ── */}
      <canvas id="main-canvas" />

      {/* ── Custom cursor ── */}
      <div id="cursor" ref={cursorRef} />

      {/* ── Loading screen ── */}
      <div id="loading-screen" className={loaded ? 'hidden' : ''}>
        <div className="loading-title">Navarch</div>
        <div className="loading-bar-track">
          <div className="loading-bar-fill" style={{ width: loadPct + '%' }} />
        </div>
        <div className="loading-percent">{loadPct}% — Preparing vessel</div>
      </div>

      {/* ── Navbar ── */}
      <nav id="navbar">
        <a className="nav-logo" href="#">Navarch</a>
        <ul className="nav-links">
          {SECTIONS.map((s, i) => (
            <li key={s}>
              <a href="#" onClick={e => { e.preventDefault(); scrollToSection(i); }}
                style={{ color: activeSection === i ? 'var(--cream)' : undefined }}>
                {s}
              </a>
            </li>
          ))}
        </ul>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Day/Night toggle */}
          <button
            onClick={() => setIsDay(d => !d)}
            title={isDay ? 'Switch to Night' : 'Switch to Day'}
            style={{
              width: '68px', height: '32px',
              borderRadius: '16px',
              background: isDay
                ? 'linear-gradient(135deg, #87ceeb, #ffd700)'
                : 'linear-gradient(135deg, #0a0e1a, #1a2a4a)',
              border: '1px solid rgba(255,255,255,0.18)',
              cursor: 'none',
              position: 'relative',
              transition: 'background 0.5s',
              flexShrink: 0,
            }}
          >
            {/* Sun/Moon icon */}
            <span style={{
              position: 'absolute',
              top: '4px',
              left: isDay ? '38px' : '4px',
              width: '22px', height: '22px',
              borderRadius: '50%',
              background: isDay ? '#ffd700' : '#c8d8f0',
              transition: 'left 0.4s cubic-bezier(0.4,0,0.2,1)',
              boxShadow: isDay ? '0 0 8px #ffd70088' : '0 0 6px #c8d8f066',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '12px',
            }}>
              {isDay ? '☀' : '☽'}
            </span>
          </button>
          <button className="nav-cta" onClick={() => setBookingOpen(true)}
            onMouseEnter={() => cursorRef.current?.classList.add('grow')}
            onMouseLeave={() => cursorRef.current?.classList.remove('grow')}>
            Reserve
          </button>
        </div>
      </nav>

      {/* ── Scroll progress ── */}
      <div id="progress-bar" style={{ width: (scrollProgress * 100) + '%' }} />

      {/* ── Section nav dots ── */}
      <div id="section-dots">
        {SECTIONS.map((_, i) => (
          <div key={i}
            className={`section-dot${activeSection === i ? ' active' : ''}`}
            onClick={() => scrollToSection(i)} />
        ))}
      </div>

      {/* ── Hero overlay (fixed, fades as scroll advances) ── */}
      <div id="hero-content" style={{ opacity: Math.max(0, 1 - scrollProgress * 8) }}>
        <div id="hero-eyebrow">Imperial Flagship Charter · Est. 1947</div>
        <h1 id="hero-title">
          Navarch<br />
          <em>Frigate IX</em>
        </h1>
        <p id="hero-sub">
          85 metres of pure naval mastery. Designed for those who demand nothing less than the exceptional — on waters that never stand still.
        </p>
      </div>

      {/* ── Scroll hint ── */}
      <div id="scroll-hint" className={scrollProgress > 0.05 ? 'hidden' : ''}>
        <div className="scroll-hint-line" />
        <span className="scroll-hint-text">Scroll to explore</span>
      </div>

      {/* ── Orbit drag hint (fades after first mousedown) ── */}
      {loaded && showOrbitHint && (
        <div style={{
          position: 'fixed',
          bottom: '80px',
          right: '48px',
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          opacity: 1,
          animation: 'fadeIn 1s 1s both',
          pointerEvents: 'none',
        }}>
          <div className="scroll-hint-line" />
          <div style={{ textAlign: 'right' }}>
            <div className="scroll-hint-text">Drag to orbit 360°</div>
            <div style={{ fontSize: '0.58rem', letterSpacing: '0.12em', color: 'var(--text-dim)', marginTop: '2px', textTransform: 'uppercase' }}>
              {isDay ? '☀ Day Mode' : '☽ Night Mode'} — toggle top right
            </div>
          </div>
        </div>
      )}

      {/* ── Scrollable spacer that creates depth (5 × 100vh) ── */}
      <div id="scroll-wrapper" style={{ height: `${TOTAL_SECTIONS * 100}vh` }}>

        {/* Section 0 is hero — content injected above as fixed overlay */}
        <div className="content-section" style={{ height: '100vh' }} />

        {/* Section 1 — Naval Engineering */}
        <div className="content-section right" style={{ height: '100vh' }}>
          <div className={`section-card${visibleCards.has(1) ? ' visible' : ''}`}>
            <div className="section-eyebrow">Naval Engineering</div>
            <h2 className="section-title">Hull forged for<br /><em>the deepest seas</em></h2>
            <p className="section-body">
              Built on a high-tensile marine steel hull with carbon composite superstructure, the Navarch Frigate IX achieves exceptional strength-to-weight ratios that conventional shipbuilders consider impossible.
            </p>
            <div className="stat-grid">
              <div className="stat-item">
                <div className="stat-num">85<span style={{ fontSize: '1rem' }}>m</span></div>
                <div className="stat-label">Overall Length</div>
              </div>
              <div className="stat-item">
                <div className="stat-num">32</div>
                <div className="stat-label">Max Knots</div>
              </div>
              <div className="stat-item">
                <div className="stat-num">4,500</div>
                <div className="stat-label">nm Range</div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2 — Amenities */}
        <div className="content-section" style={{ height: '100vh' }}>
          <div className={`section-card${visibleCards.has(2) ? ' visible' : ''}`}>
            <div className="section-eyebrow">Seven-Star Amenities</div>
            <h2 className="section-title">Life aboard,<br /><em>redefined</em></h2>
            <p className="section-body">
              Owner's penthouse suite with private 360° wraparound terrace. Glass-bottomed infinity pool cantilevered over the main deck. Michelin-level private dining with a rotating chef residency programme.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '12px' }}>
              {[
                ['Helipad', 'Touch-and-go certified stern deck'],
                ['Infinity Pool', 'Glass-bottom cantilevered design'],
                ['Owner\'s Deck', '140 m² private penthouse terrace'],
                ['Sub-Aquatic Lounge', 'Below-waterline observation room'],
              ].map(([t, d]) => (
                <div key={t} style={{ borderTop: '1px solid rgba(240,232,216,0.12)', paddingTop: '14px' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: '500', color: 'var(--cream)', marginBottom: '4px' }}>{t}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', lineHeight: '1.5' }}>{d}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Section 3 — Customizer (card hidden, fixed panel appears) */}
        <div className="content-section" style={{ height: '100vh' }} />

        {/* Section 4 — Booking CTA */}
        <div className="content-section center" style={{ height: '100vh' }}>
          <div className={`section-card${visibleCards.has(4) ? ' visible' : ''}`}
            style={{ maxWidth: '560px', textAlign: 'center' }}>
            <div className="section-eyebrow" style={{ justifyContent: 'center' }}>
              <span>Exclusive Charter</span>
            </div>
            <h2 className="section-title">
              Begin your<br /><em>voyage</em>
            </h2>
            <p className="section-body">
              Tailored itineraries. Fourteen-strong crew. Complete privacy. Your charter departs on your terms, to waters of your choosing.
            </p>
            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
              <button className="btn-primary" onClick={() => setBookingOpen(true)}
                onMouseEnter={() => cursorRef.current?.classList.add('grow')}
                onMouseLeave={() => cursorRef.current?.classList.remove('grow')}>
                Reserve Charter →
              </button>
              <button className="btn-ghost" onClick={() => scrollToSection(0)}>
                View Vessel
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* ── Customizer panel (only in section 3) ── */}
      <div id="customizer" className={activeSection === 3 ? 'visible' : ''}>
        <div className="customizer-title">Vessel Studio</div>

        <div className="customizer-group">
          <div className="customizer-label">Hull Livery</div>
          <div className="hull-swatches">
            {HULL_COLORS.map(c => (
              <div key={c.hex}
                className={`hull-swatch${hullColor === c.hex ? ' active' : ''}`}
                style={{ background: c.hex }}
                title={c.label}
                onClick={() => setHullColor(c.hex)} />
            ))}
          </div>
        </div>

        <div className="customizer-group">
          <div className="toggle-row">
            <span className="toggle-label">Underwater LEDs</span>
            <div className={`toggle${ledOn ? ' on' : ''}`} onClick={() => setLedOn(v => !v)} />
          </div>
        </div>

        <div className="customizer-group">
          <div className="customizer-label">Engine Throttle: {Math.round(speed * 32)} knots</div>
          <input type="range" min="0" max="1" step="0.01" value={speed}
            onChange={e => setSpeed(parseFloat(e.target.value))}
            className="speed-slider" />
        </div>
      </div>

      {/* ── Booking overlay ── */}
      <div id="booking-overlay" className={bookingOpen ? 'open' : ''}>
        <div id="booking-panel">
          <button className="booking-close" onClick={() => { setBookingOpen(false); setBooked(false); }}>×</button>

          {booked ? (
            <div style={{ textAlign: 'center', paddingTop: '40px' }}>
              <div style={{ fontFamily: 'Instrument Serif, serif', fontSize: '0.8rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--text-dim)', marginBottom: '16px' }}>
                Voyage Confirmed
              </div>
              <div style={{ fontFamily: 'Instrument Serif, serif', fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', lineHeight: 1.0, color: 'var(--cream)', marginBottom: '24px' }}>
                Welcome aboard,<br /><em style={{ color: 'var(--gold)' }}>{name || 'honoured guest'}</em>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)', lineHeight: '1.7', maxWidth: '380px', margin: '0 auto 36px' }}>
                Your charter itinerary for <strong style={{ color: 'var(--cream)' }}>{dest.label}</strong> has been confirmed. 
                A private briefing from our captain will follow within 24 hours.
              </p>
              <button className="btn-primary" onClick={() => { setBookingOpen(false); setBooked(false); }}>
                Close →
              </button>
            </div>
          ) : (
            <>
              <div className="booking-eyebrow">Exclusive Charter Reservation</div>
              <h2 className="booking-title">Plan your<br /><em style={{ color: 'var(--gold)', fontStyle: 'italic' }}>voyage</em></h2>

              <div className="booking-grid-2">
                <div className="booking-field">
                  <label className="booking-field-label">First Name</label>
                  <input className="booking-input" placeholder="Alexandre" value={name} onChange={e => setName(e.target.value)} />
                </div>
                <div className="booking-field">
                  <label className="booking-field-label">Email Address</label>
                  <input className="booking-input" type="email" placeholder="—@navarch.com" value={email} onChange={e => setEmail(e.target.value)} />
                </div>
              </div>

              <div className="booking-field">
                <label className="booking-field-label">Destination</label>
                <select className="booking-input booking-input-select"
                  value={destIdx} onChange={e => { setDestIdx(+e.target.value); setNights(DESTINATIONS[+e.target.value].nights); }}>
                  {DESTINATIONS.map((d, i) => <option key={d.label} value={i}>{d.label}</option>)}
                </select>
              </div>

              <div className="booking-grid-2">
                <div className="booking-field">
                  <label className="booking-field-label">Duration (nights): {nights}</label>
                  <input type="range" min="3" max="21" value={nights} onChange={e => setNights(+e.target.value)}
                    className="speed-slider" style={{ marginTop: '14px' }} />
                </div>
                <div className="booking-field">
                  <label className="booking-field-label">Guests: {guests}</label>
                  <input type="range" min="2" max="18" value={guests} onChange={e => setGuests(+e.target.value)}
                    className="speed-slider" style={{ marginTop: '14px' }} />
                </div>
              </div>

              <div className="booking-divider" />

              <div className="booking-price-row">
                <span className="booking-price-label">{dest.label} — {nights} nights</span>
                <span className="booking-price-val">${(dest.base * nights).toLocaleString()}</span>
              </div>
              <div className="booking-price-row">
                <span className="booking-price-label">Crew & provisioning</span>
                <span className="booking-price-val">Included</span>
              </div>
              <div className="booking-price-row">
                <span className="booking-price-label">Private chef residency</span>
                <span className="booking-price-val">Included</span>
              </div>

              <div className="booking-divider" />

              <div className="booking-total">
                <span className="booking-total-label">Voyage Total</span>
                <span className="booking-total-val">${totalPrice}</span>
              </div>

              <div style={{ marginTop: '40px' }}>
                <button className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() => setBooked(true)}>
                  Confirm Charter →
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── Footer ── */}
      <div id="footer">
        <span className="footer-copy">© 2026 Navarch Imperial Charters</span>
        <span className="footer-copy">Frigate IX · 85 m · 32 knots</span>
      </div>
    </>
  );
}
