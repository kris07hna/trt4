import React, { useState } from 'react';
import { X, Users, MapPin, Ship, Check, ChevronRight, Star, Clock } from 'lucide-react';

const DESTINATIONS = [
  { id: 'mediterranean', label: 'Mediterranean Riviera', flag: '🇫🇷', duration: '7–14 days', base: 42000 },
  { id: 'caribbean', label: 'Caribbean Islands', flag: '🌴', duration: '5–10 days', base: 36000 },
  { id: 'amalfi', label: 'Amalfi Coast, Italy', flag: '🇮🇹', duration: '4–8 days', base: 38000 },
  { id: 'fjords', label: 'Norwegian Fjords', flag: '🇳🇴', duration: '8–16 days', base: 48000 },
  { id: 'maldives', label: 'Maldives Private Atolls', flag: '🇲🇻', duration: '5–12 days', base: 52000 },
];

const CABIN_TIERS = [
  { id: 'standard', label: 'Grand Cabin', desc: '45 m² private balcony suite', price: 0 },
  { id: 'executive', label: 'Admiral Suite', desc: '80 m² panoramic ocean-view terrace', price: 18000 },
  { id: 'owner', label: "Owner's Penthouse", desc: '140 m² split-level private deck & plunge pool', price: 40000 },
];

export default function BookingModal({ isOpen, onClose }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    destination: 'mediterranean',
    startDate: '',
    endDate: '',
    guests: 6,
    cabinTier: 'standard',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    requests: '',
  });
  const [confirmed, setConfirmed] = useState(false);

  if (!isOpen) return null;

  const selectedDest = DESTINATIONS.find(d => d.id === form.destination);
  const selectedCabin = CABIN_TIERS.find(c => c.id === form.cabinTier);
  const nightCount = form.startDate && form.endDate
    ? Math.max(1, Math.ceil((new Date(form.endDate) - new Date(form.startDate)) / 86400000))
    : 7;
  const totalPrice = ((selectedDest?.base || 42000) + (selectedCabin?.price || 0)) * nightCount;

  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const handleConfirm = () => {
    setConfirmed(true);
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 200,
      background: 'rgba(0, 3, 10, 0.88)',
      backdropFilter: 'blur(14px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
    }}>
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '760px',
        maxHeight: '90vh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        border: '1px solid rgba(212, 168, 67, 0.35)',
        boxShadow: '0 0 60px rgba(212, 168, 67, 0.15)',
      }}>
        {/* Header */}
        <div style={{
          padding: '24px 28px',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'linear-gradient(135deg, rgba(212,168,67,0.08), rgba(0,242,254,0.04))',
          flexShrink: 0,
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
              <Ship size={20} color="var(--accent-gold)" />
              <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.4rem', fontWeight: '700' }}>
                NAVARCH Charter Reservation
              </h2>
            </div>
            {!confirmed && (
              <div style={{ display: 'flex', gap: '20px' }}>
                {[1, 2, 3].map(s => (
                  <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{
                      width: '22px',
                      height: '22px',
                      borderRadius: '50%',
                      background: step >= s ? 'linear-gradient(135deg, var(--accent-blue), var(--accent-cyan))' : 'rgba(255,255,255,0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.72rem',
                      fontWeight: '800',
                      color: step >= s ? '#000' : 'var(--text-muted)',
                    }}>
                      {step > s ? <Check size={12} /> : s}
                    </div>
                    <span style={{ fontSize: '0.75rem', color: step >= s ? 'var(--text-main)' : 'var(--text-muted)', fontWeight: step >= s ? '600' : '400' }}>
                      {['Itinerary', 'Cabin', 'Details'][s - 1]}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: '8px', borderRadius: '50%' }}>
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div style={{ overflowY: 'auto', padding: '28px', flexGrow: 1 }}>
          {confirmed ? (
            /* Confirmation Screen */
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-cyan))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
                boxShadow: '0 0 30px rgba(0,242,254,0.4)',
              }}>
                <Check size={36} color="#000" strokeWidth={3} />
              </div>
              <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', fontWeight: '700', marginBottom: '12px' }}>
                Voyage Confirmed
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '24px', lineHeight: '1.6' }}>
                Your NAVARCH Frigate IX charter reservation has been confirmed. A digital itinerary will be sent to <strong style={{ color: '#fff' }}>{form.email}</strong>.
              </p>

              <div className="glass-panel" style={{ textAlign: 'left', padding: '20px', marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Destination</span>
                  <span style={{ fontWeight: '700' }}>{selectedDest?.flag} {selectedDest?.label}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Duration</span>
                  <span style={{ fontWeight: '700' }}>{nightCount} Nights</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Cabin Class</span>
                  <span style={{ fontWeight: '700' }}>{selectedCabin?.label}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '10px', marginTop: '4px' }}>
                  <span style={{ color: 'var(--accent-gold)', fontWeight: '700' }}>Total Charter Value</span>
                  <span style={{ fontWeight: '800', color: 'var(--accent-gold)', fontFamily: 'JetBrains Mono' }}>
                    ${totalPrice.toLocaleString()}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                <button className="btn btn-primary" onClick={onClose} style={{ padding: '14px 32px' }}>
                  Done
                </button>
              </div>
            </div>
          ) : step === 1 ? (
            /* Step 1: Itinerary */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: '700', color: 'var(--text-muted)', letterSpacing: '1px', display: 'block', marginBottom: '10px' }}>
                  <MapPin size={12} style={{ display: 'inline', marginRight: '4px' }} />
                  SELECT DESTINATION
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {DESTINATIONS.map(dest => (
                    <button
                      key={dest.id}
                      onClick={() => update('destination', dest.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '14px 18px',
                        borderRadius: 'var(--radius-md)',
                        border: form.destination === dest.id ? '2px solid var(--accent-cyan)' : '1px solid rgba(255,255,255,0.08)',
                        background: form.destination === dest.id ? 'rgba(0, 242, 254, 0.06)' : 'rgba(255,255,255,0.02)',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontSize: '1.4rem' }}>{dest.flag}</span>
                        <div style={{ textAlign: 'left' }}>
                          <p style={{ fontWeight: '700', fontSize: '0.9rem', color: 'var(--text-main)' }}>{dest.label}</p>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Clock size={11} /> {dest.duration}
                          </p>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ fontFamily: 'JetBrains Mono', fontWeight: '700', color: 'var(--accent-gold)', fontSize: '0.95rem' }}>
                          ${dest.base.toLocaleString()}
                        </p>
                        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>per night</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: '700', color: 'var(--text-muted)', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>
                    DEPARTURE DATE
                  </label>
                  <input
                    type="date"
                    className="input-field"
                    value={form.startDate}
                    onChange={e => update('startDate', e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: '700', color: 'var(--text-muted)', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>
                    RETURN DATE
                  </label>
                  <input
                    type="date"
                    className="input-field"
                    value={form.endDate}
                    onChange={e => update('endDate', e.target.value)}
                    min={form.startDate || new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: '700', color: 'var(--text-muted)', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>
                  <Users size={12} style={{ display: 'inline', marginRight: '4px' }} />
                  NUMBER OF GUESTS: {form.guests}
                </label>
                <input
                  type="range" min="2" max="18" step="1"
                  value={form.guests}
                  onChange={e => update('guests', parseInt(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--accent-cyan)' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  <span>2 Guests</span>
                  <span>18 Guests (Full Vessel)</span>
                </div>
              </div>
            </div>
          ) : step === 2 ? (
            /* Step 2: Cabin Tier */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.2rem', fontWeight: '700', marginBottom: '4px' }}>
                Select Your Stateroom Class
              </h3>
              {CABIN_TIERS.map((tier, i) => (
                <button
                  key={tier.id}
                  onClick={() => update('cabinTier', tier.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '20px 22px',
                    borderRadius: 'var(--radius-md)',
                    border: form.cabinTier === tier.id ? '2px solid var(--accent-gold)' : '1px solid rgba(255,255,255,0.08)',
                    background: form.cabinTier === tier.id ? 'rgba(212, 168, 67, 0.07)' : 'rgba(255,255,255,0.02)',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    textAlign: 'left',
                  }}
                >
                  <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: '2px' }}>
                      {[...Array(i + 1)].map((_, j) => <Star key={j} size={14} fill="var(--accent-gold)" color="var(--accent-gold)" />)}
                    </div>
                    <div>
                      <p style={{ fontWeight: '700', fontSize: '1rem', color: 'var(--text-main)' }}>{tier.label}</p>
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{tier.desc}</p>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: '12px' }}>
                    {tier.price > 0 ? (
                      <>
                        <p style={{ fontFamily: 'JetBrains Mono', fontWeight: '700', color: 'var(--accent-gold)', fontSize: '0.95rem' }}>
                          +${tier.price.toLocaleString()}
                        </p>
                        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>premium upgrade</p>
                      </>
                    ) : (
                      <p style={{ fontFamily: 'JetBrains Mono', color: 'var(--accent-cyan)', fontSize: '0.9rem' }}>Included</p>
                    )}
                  </div>
                </button>
              ))}

              {/* Price Summary */}
              <div className="glass-panel" style={{ padding: '18px', marginTop: '8px' }}>
                <p style={{ fontSize: '0.78rem', fontWeight: '700', color: 'var(--text-muted)', letterSpacing: '1px', marginBottom: '12px' }}>VOYAGE COST SUMMARY</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '8px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>{selectedDest?.label} × {nightCount} nights</span>
                  <span style={{ fontFamily: 'JetBrains Mono' }}>${(selectedDest?.base * nightCount).toLocaleString()}</span>
                </div>
                {selectedCabin?.price > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '8px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>{selectedCabin.label} upgrade</span>
                    <span style={{ fontFamily: 'JetBrains Mono' }}>+${selectedCabin.price.toLocaleString()}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.05rem', fontWeight: '800', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '10px', marginTop: '4px' }}>
                  <span style={{ color: 'var(--accent-gold)' }}>Estimated Total</span>
                  <span style={{ fontFamily: 'JetBrains Mono', color: 'var(--accent-gold)' }}>${totalPrice.toLocaleString()}</span>
                </div>
              </div>
            </div>
          ) : (
            /* Step 3: Personal Details */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.2rem', fontWeight: '700', marginBottom: '4px' }}>
                Guest Information
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: '700', color: 'var(--text-muted)', letterSpacing: '1px', display: 'block', marginBottom: '6px' }}>FIRST NAME</label>
                  <input className="input-field" placeholder="Alexandre" value={form.firstName} onChange={e => update('firstName', e.target.value)} />
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: '700', color: 'var(--text-muted)', letterSpacing: '1px', display: 'block', marginBottom: '6px' }}>LAST NAME</label>
                  <input className="input-field" placeholder="Vanderbilt" value={form.lastName} onChange={e => update('lastName', e.target.value)} />
                </div>
              </div>
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: '700', color: 'var(--text-muted)', letterSpacing: '1px', display: 'block', marginBottom: '6px' }}>EMAIL ADDRESS</label>
                <input className="input-field" type="email" placeholder="charter@navarch.com" value={form.email} onChange={e => update('email', e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: '700', color: 'var(--text-muted)', letterSpacing: '1px', display: 'block', marginBottom: '6px' }}>CONTACT NUMBER</label>
                <input className="input-field" type="tel" placeholder="+1 (800) 000-0000" value={form.phone} onChange={e => update('phone', e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: '700', color: 'var(--text-muted)', letterSpacing: '1px', display: 'block', marginBottom: '6px' }}>SPECIAL REQUESTS OR NOTES</label>
                <textarea
                  className="input-field"
                  placeholder="Dietary restrictions, VIP preferences, private events, helicopter transfers..."
                  value={form.requests}
                  onChange={e => update('requests', e.target.value)}
                  rows={3}
                  style={{ resize: 'vertical' }}
                />
              </div>

              {/* Final Price Box */}
              <div style={{
                padding: '18px 22px',
                borderRadius: 'var(--radius-md)',
                background: 'linear-gradient(135deg, rgba(212,168,67,0.12), rgba(0,242,254,0.06))',
                border: '1px solid rgba(212,168,67,0.3)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
                <div>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', letterSpacing: '1px' }}>TOTAL VOYAGE VALUE</p>
                  <p style={{ fontFamily: 'JetBrains Mono', fontSize: '1.6rem', fontWeight: '800', color: 'var(--accent-gold)' }}>
                    ${totalPrice.toLocaleString()}
                  </p>
                </div>
                <div style={{ textAlign: 'right', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  <p>{nightCount} nights</p>
                  <p>{form.guests} guests</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Buttons */}
        {!confirmed && (
          <div style={{
            padding: '20px 28px',
            borderTop: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            justifyContent: step > 1 ? 'space-between' : 'flex-end',
            gap: '12px',
            flexShrink: 0,
            background: 'rgba(0,0,0,0.3)',
          }}>
            {step > 1 && (
              <button className="btn btn-ghost" onClick={() => setStep(s => s - 1)}>
                Back
              </button>
            )}
            {step < 3 ? (
              <button className="btn btn-primary" onClick={() => setStep(s => s + 1)}>
                Continue <ChevronRight size={16} />
              </button>
            ) : (
              <button className="btn btn-gold" onClick={handleConfirm} style={{ padding: '12px 28px' }}>
                <Check size={16} /> Confirm Charter
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
