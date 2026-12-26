'use client';

import { useEffect, useState } from 'react';
import { Icon, IconSprite } from '@/components/Icons';
import { Storage, formatPKR } from '@/lib/storage';
import './landing.css';

const IMG = {
  hero: 'https://images.unsplash.com/photo-1593079831268-3381b0db4a77?auto=format&fit=crop&w=2000&q=80',
  aboutMain: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=1200&q=80',
  aboutSmall: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=800&q=80',
  programStrength: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80',
  programCardio: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=80',
  programCoaching: 'https://images.unsplash.com/photo-1546483875-ad9014c88eba?auto=format&fit=crop&w=900&q=80',
  cta: 'https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?auto=format&fit=crop&w=1800&q=80'
};

const GALLERY = [
  { src: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=80', label: 'Free Weights Zone' },
  { src: 'https://images.unsplash.com/photo-1558611848-73f7eb4001a1?auto=format&fit=crop&w=900&q=80', label: 'Strength Area' },
  { src: 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=900&q=80', label: 'Functional Training' },
  { src: 'https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?auto=format&fit=crop&w=900&q=80', label: 'Pull-Up Rig' },
  { src: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=80', label: 'Dumbbell Rack' },
  { src: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=900&q=80', label: 'Cardio Floor' }
];

// Local, on-brand editorial shots (dark floor + lime rim light) for the aesthetic image band.
const VIBE = [
  { src: '/images/vibe/vibe-1.jpg', label: 'Heavy Lifting', alt: 'Athlete deadlifting a loaded barbell in a dark gym with lime rim light' },
  { src: '/images/vibe/vibe-2.jpg', label: 'Battle Ropes', alt: 'Athlete training with battle ropes in a moody industrial gym' },
  { src: '/images/vibe/vibe-3.jpg', label: 'Chalk & Steel', alt: 'Chalked hands gripping a knurled dumbbell handle' },
  { src: '/images/vibe/vibe-4.jpg', label: 'Shadow Work', alt: 'Boxer shadow boxing with wrapped hands in a dark warehouse gym' },
  { src: '/images/vibe/vibe-5.jpg', label: 'One-on-One Coaching', alt: 'Trainer coaching a member on a cable machine' },
  { src: '/images/vibe/vibe-6.jpg', label: 'Night Miles', alt: 'Athlete running on a treadmill beside a rain-streaked window at night' }
];

const PROGRAMS = [
  {
    title: 'Strength & Weight Training',
    img: IMG.programStrength,
    text: 'Free weights, squat racks and modern machines for every muscle group — build real strength with proper form.'
  },
  {
    title: 'Cardio & HIIT',
    img: IMG.programCardio,
    text: 'Treadmills, cycles and high-energy sessions that get your heart rate up and burn fat fast.'
  },
  {
    title: 'Personal Coaching',
    img: IMG.programCoaching,
    text: 'One-on-one guidance and custom workout plans from certified trainers who keep you accountable.'
  }
];

const FEATURES = [
  { icon: 'dumbbell', title: 'Modern Equipment', text: 'Premium machines, free weights and cardio gear — all maintained and ready to use.' },
  { icon: 'users', title: 'Expert Trainers', text: 'Certified coaches who help you train safely and hit your goals faster.' },
  { icon: 'plans', title: 'Flexible Plans', text: 'Monthly, quarterly and yearly memberships that fit your budget and routine.' },
  { icon: 'clock', title: 'Open 24/7', text: 'Early morning or late night — the gym is open whenever you are ready.' }
];

const TESTIMONIALS = [
  { initials: 'AR', name: 'Ahmed R.', role: 'Member since 2023', quote: 'Great equipment and a really clean environment. The trainers actually care about your progress.' },
  { initials: 'SK', name: 'Sara K.', role: 'Member since 2024', quote: 'The cardio area and group sessions are amazing. I feel stronger and more confident every week.' },
  { initials: 'BH', name: 'Bilal H.', role: 'Member since 2022', quote: 'Best value gym in the area. Friendly staff, flexible timings and a motivating atmosphere.' }
];

const DEFAULT_PLANS = [
  { id: 'monthly', name: 'Monthly', price: 3000, durationDays: 30 },
  { id: 'quarterly', name: 'Quarterly', price: 8000, durationDays: 90 },
  { id: 'yearly', name: 'Yearly', price: 28000, durationDays: 365 }
];

const PLAN_NOTES = {
  monthly: 'Flexible month-to-month access',
  quarterly: 'Most popular — save PKR 1,000',
  yearly: 'Best value — save PKR 8,000'
};

const PLAN_FEATURES = [
  'Full gym floor access',
  'Cardio & strength equipment',
  'Locker room access',
  'Free orientation session'
];

export default function LandingClient() {
  const [gymName, setGymName] = useState('FitZone Gym');
  const [plans, setPlans] = useState(DEFAULT_PLANS);
  const [menuOpen, setMenuOpen] = useState(false);

  // Reflect the current gym name & plans saved by the admin (same localStorage keys).
  useEffect(() => {
    try {
      const savedName = Storage.getGymName();
      if (savedName) setGymName(savedName);
      const savedPlans = Storage.getPlans();
      if (Array.isArray(savedPlans) && savedPlans.length > 0) setPlans(savedPlans);
    } catch (err) {
      // Keep default marketing content if storage is unavailable.
    }
  }, []);

  const closeMenu = () => setMenuOpen(false);
  const year = new Date().getFullYear();

  return (
    <div className="lp" id="top">
      <IconSprite />

      {/* ---------- Navigation ---------- */}
      <header className="lp-nav">
        <div className="lp-nav-inner">
          <a className="lp-brand" href="#top" onClick={closeMenu} aria-label={`${gymName} home`}>
            <span className="brand-mark"><Icon name="dumbbell" /></span>
            <span className="lp-brand-name">{gymName}</span>
          </a>

          <nav className="lp-links" aria-label="Landing navigation">
            <a href="#why">Why Us</a>
            <a href="#programs">Programs</a>
            <a href="#gallery">Gallery</a>
            <a href="#vibe">Vibe</a>
            <a href="#plans">Plans</a>
            <a href="#contact">Contact</a>
          </nav>

          <div className="lp-nav-cta">
            <a className="lp-btn lp-btn--primary lp-btn--sm" href="/admin" id="landing-admin-login">
              <Icon name="lock" />
              <span>Admin Login</span>
            </a>
            <button
              type="button"
              className={`lp-menu-btn ${menuOpen ? 'is-open' : ''}`}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? (
                <Icon name="close" />
              ) : (
                <span className="lp-hamburger" aria-hidden="true"><span /><span /><span /></span>
              )}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="lp-mobile-menu" aria-label="Mobile navigation">
            <a href="#why" onClick={closeMenu}>Why Us</a>
            <a href="#programs" onClick={closeMenu}>Programs</a>
            <a href="#gallery" onClick={closeMenu}>Gallery</a>
            <a href="#vibe" onClick={closeMenu}>Vibe</a>
            <a href="#plans" onClick={closeMenu}>Plans</a>
            <a href="#contact" onClick={closeMenu}>Contact</a>
          </nav>
        )}
      </header>

      {/* ---------- Hero ---------- */}
      <section className="lp-hero" aria-labelledby="lp-hero-title">
        <div className="lp-hero-bg" aria-hidden="true">
          <img src={IMG.hero} alt="" onError={(e) => e.currentTarget.classList.add('is-hidden')} />
        </div>
        <div className="lp-hero-inner">
          <div className="lp-hero-copy">
            <span className="lp-eyebrow"><span className="lp-dot" /> {gymName} &middot; Pakistan</span>
            <h1 id="lp-hero-title">BUILD A <span>STRONGER</span> <br />YOU EVERY SINGLE DAY</h1>
            <p className="lp-hero-lead">
              Modern equipment, certified trainers and flexible membership plans — everything you need to
              reach your fitness goals, right here in your neighbourhood.
            </p>
            <div className="lp-hero-actions">
              <a className="lp-btn lp-btn--primary lp-btn--lg" href="/admin">
                <Icon name="lock" />
                <span>Admin Login</span>
                <Icon name="arrow-right" />
              </a>
              <a className="lp-btn lp-btn--ghost lp-btn--lg" href="#plans">
                <span>Explore Plans</span>
              </a>
            </div>
            <div className="lp-hero-stats">
              <div className="lp-hero-stat"><strong>500+</strong><span>Active Members</span></div>
              <div className="lp-hero-stat"><strong>12+</strong><span>Expert Trainers</span></div>
              <div className="lp-hero-stat"><strong>24/7</strong><span>Open Hours</span></div>
              <div className="lp-hero-stat"><strong>4.9</strong><span>Member Rating</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Why Us ---------- */}
      <section className="lp-section" id="why" aria-labelledby="lp-why-title">
        <div className="lp-why-grid">
          <div className="lp-why-media">
            <div className="lp-why-main">
              <img
                src={IMG.aboutMain}
                alt="Bright modern FitZone gym floor with strength and cardio equipment"
                onError={(e) => e.currentTarget.classList.add('is-hidden')}
              />
            </div>
            <div className="lp-why-small">
              <img
                src={IMG.aboutSmall}
                alt="Member training with dumbbells at FitZone Gym"
                onError={(e) => e.currentTarget.classList.add('is-hidden')}
              />
            </div>
            <div className="lp-why-badge">
              <strong>10+</strong>
              <span>Years of experience</span>
            </div>
          </div>

          <div className="lp-why-copy">
            <span className="lp-eyebrow">Why {gymName}</span>
            <h2 className="lp-display" id="lp-why-title">MORE THAN A GYM.<br />A COMMUNITY.</h2>
            <p className="lp-lead">
              At {gymName} we believe fitness should feel welcoming, not intimidating. Whether you are
              lifting your first dumbbell or chasing a new personal best, our team and equipment are here
              to help you succeed.
            </p>
            <div className="lp-feature-grid">
              {FEATURES.map((f) => (
                <div className="lp-feature" key={f.title}>
                  <span className="lp-feature-icon"><Icon name={f.icon} /></span>
                  <div>
                    <h3>{f.title}</h3>
                    <p>{f.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Programs ---------- */}
      <section className="lp-section lp-section--tight" id="programs" aria-labelledby="lp-programs-title">
        <div className="lp-section-head">
          <span className="lp-eyebrow">What we offer</span>
          <h2 className="lp-display" id="lp-programs-title">TRAIN YOUR WAY</h2>
          <p>Three focused programs designed to match every level — from first-timers to seasoned athletes.</p>
        </div>
        <div className="lp-programs-grid">
          {PROGRAMS.map((p) => (
            <article className="lp-program" key={p.title}>
              <div className="lp-program-media">
                <img
                  src={p.img}
                  alt={p.title}
                    onError={(e) => e.currentTarget.classList.add('is-hidden')}
                />
              </div>
              <div className="lp-program-body">
                <h3>{p.title}</h3>
                <p>{p.text}</p>
                <span className="lp-program-link">
                  <span>Included with every membership</span>
                  <Icon name="check" />
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ---------- Gallery ---------- */}
      <section className="lp-section lp-section--tight" id="gallery" aria-labelledby="lp-gallery-title">
        <div className="lp-section-head">
          <span className="lp-eyebrow">Inside the gym</span>
          <h2 className="lp-display" id="lp-gallery-title">OUR FACILITY</h2>
          <p>A clean, spacious and fully equipped floor built to make every workout count.</p>
        </div>
        <div className="lp-gallery">
          {GALLERY.map((g) => (
            <figure className="lp-gallery-item" key={g.label}>
              <img
                src={g.src}
                alt={`${gymName} — ${g.label}`}
                onError={(e) => e.currentTarget.classList.add('is-hidden')}
              />
              <figcaption>{g.label}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ---------- Vibe / aesthetic image band ---------- */}
      <section className="lp-vibe" id="vibe" aria-labelledby="lp-vibe-title">
        <div className="lp-vibe-head">
          <span className="lp-eyebrow">The atmosphere</span>
          <h2 className="lp-display" id="lp-vibe-title">SWEAT. FOCUS. <span>RESULTS.</span></h2>
          <p>
            Low light, loud music and a floor full of people chasing something better. This is what
            training at {gymName} feels like.
          </p>
        </div>

        <div className="lp-marquee">
          {[0, 1].map((row) => {
            const items = row === 0 ? VIBE : [...VIBE].reverse();
            const track = [...items, ...items, ...items];
            return (
              <div className={`lp-marquee-row ${row === 1 ? 'lp-marquee-row--reverse' : ''}`} key={row}>
                <div className="lp-marquee-track">
                  {track.map((v, i) => {
                    const clone = i >= items.length;
                    return (
                      <figure
                        className="lp-marquee-card"
                        key={`${row}-${v.label}-${i}`}
                        aria-hidden={clone ? 'true' : undefined}
                      >
                        <img
                          src={v.src}
                          alt={clone ? '' : v.alt}
                          width="900"
                          height="1233"
                          loading="lazy"
                          decoding="async"
                          onError={(e) => e.currentTarget.classList.add('is-hidden')}
                        />
                        <figcaption>{v.label}</figcaption>
                      </figure>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ---------- Plans ---------- */}
      <section className="lp-section" id="plans" aria-labelledby="lp-plans-title">
        <div className="lp-section-head lp-section-head--center">
          <span className="lp-eyebrow">Membership</span>
          <h2 className="lp-display" id="lp-plans-title">SIMPLE PLANS, REAL RESULTS</h2>
          <p>Pick the plan that suits your routine. Every membership includes full access to the gym floor.</p>
        </div>
        <div className="lp-plans-grid">
          {plans.map((p, idx) => {
            const featured = p.id === 'quarterly' || (plans.length >= 3 && idx === 1);
            return (
              <article className={`lp-plan ${featured ? 'lp-plan--featured' : ''}`} key={p.id || p.name}>
                {featured && <span className="lp-plan-tag">Most Popular</span>}
                <h3>{p.name}</h3>
                <p className="lp-plan-price">
                  <strong>{formatPKR(p.price)}</strong>
                  <span>/ {p.durationDays} days</span>
                </p>
                <p className="lp-plan-note">{PLAN_NOTES[p.id] || `${p.durationDays} days of full gym access`}</p>
                <ul className="lp-plan-list">
                  {PLAN_FEATURES.map((f) => (
                    <li key={f}><Icon name="check" /><span>{f}</span></li>
                  ))}
                </ul>
                <a className={`lp-btn ${featured ? 'lp-btn--primary' : 'lp-btn--ghost'} lp-btn--block`} href="#contact">
                  Get Started
                </a>
              </article>
            );
          })}
        </div>
      </section>

      {/* ---------- Testimonials ---------- */}
      <section className="lp-section lp-section--tight" aria-labelledby="lp-testimonials-title">
        <div className="lp-section-head">
          <span className="lp-eyebrow">Member stories</span>
          <h2 className="lp-display" id="lp-testimonials-title">WHAT OUR MEMBERS SAY</h2>
        </div>
        <div className="lp-testimonials">
          {TESTIMONIALS.map((t) => (
            <figure className="lp-testimonial" key={t.name}>
              <div className="lp-stars" aria-label="5 out of 5 stars">★★★★★</div>
              <blockquote>&ldquo;{t.quote}&rdquo;</blockquote>
              <figcaption>
                <span className="lp-avatar">{t.initials}</span>
                <span>
                  <strong>{t.name}</strong>
                  <em>{t.role}</em>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ---------- CTA banner ---------- */}
      <section className="lp-cta" aria-labelledby="lp-cta-title">
        <div className="lp-cta-bg" aria-hidden="true">
          <img src={IMG.cta} alt="" onError={(e) => e.currentTarget.classList.add('is-hidden')} />
        </div>
        <div className="lp-cta-inner">
          <h2 className="lp-display" id="lp-cta-title">READY TO START YOUR FITNESS JOURNEY?</h2>
          <p>Walk in today or talk to our team about the right membership for you.</p>
          <div className="lp-hero-actions lp-hero-actions--center">
            <a className="lp-btn lp-btn--primary lp-btn--lg" href="/admin">
              <Icon name="lock" />
              <span>Admin Login</span>
              <Icon name="arrow-right" />
            </a>
            <a className="lp-btn lp-btn--ghost lp-btn--lg" href="#contact">Visit Us</a>
          </div>
        </div>
      </section>

      {/* ---------- Footer / Contact ---------- */}
      <footer className="lp-footer" id="contact">
        <div className="lp-footer-grid">
          <div className="lp-footer-brand">
            <a className="lp-brand" href="#top">
              <span className="brand-mark"><Icon name="dumbbell" /></span>
              <span className="lp-brand-name">{gymName}</span>
            </a>
            <p>
              Your neighbourhood gym for strength, cardio and community. Train hard, stay consistent and
              live strong.
            </p>
          </div>

          <div className="lp-footer-col">
            <h4>Explore</h4>
            <a href="#why">Why Us</a>
            <a href="#programs">Programs</a>
            <a href="#gallery">Gallery</a>
            <a href="#vibe">Vibe</a>
            <a href="#plans">Plans</a>
          </div>

          <div className="lp-footer-col">
            <h4>Visit Us</h4>
            <span><Icon name="user" /> Main Boulevard, Gulberg, Lahore</span>
            <span><Icon name="attendance" /> Mon – Sun &middot; 6:00 AM – 11:00 PM</span>
            <span><Icon name="rupee" /> Reception: 0300-1234567</span>
          </div>
        </div>

        <div className="lp-footer-bottom">
          <span>&copy; {year} {gymName}. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
