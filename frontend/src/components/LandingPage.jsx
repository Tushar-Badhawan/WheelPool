import React from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/LandingPage.css'

export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <div className="lp-root">

      {/* NAV */}
      <nav className="lp-nav">
        <div className="lp-nav-logo">
          <span className="lp-nav-logo-dot" />
          WheelPool
        </div>
        <div className="lp-nav-actions">
          <button className="lp-btn-ghost" onClick={() => navigate('/login')}>Sign in</button>
          <button className="lp-btn-accent" onClick={() => navigate('/register-choice')}>Get Started</button>
        </div>
      </nav>

      {/* HERO */}
      <section className="lp-hero">
        <div className="lp-hero-bg">
          <div className="lp-hero-glow1" />
          <div className="lp-hero-glow2" />
          <div className="lp-hero-grid" />
        </div>

        <div className="lp-hero-badge">
          <span className="lp-hero-badge-dot" />
          Exclusively for College Students
        </div>

        <h1 className="lp-hero-title">
          Ride smarter,<br />
          <span className="lp-hero-title-line2">travel <span className="lp-hero-title-accent">together</span></span>
        </h1>

        <p className="lp-hero-sub">
          WheelPool connects students heading the same way — share the ride, split the cost, and arrive greener.
        </p>

        <div className="lp-hero-cta">
          <button className="lp-btn-primary" onClick={() => navigate('/register-choice')}>
            Find a Ride →
          </button>
          <button className="lp-btn-secondary" onClick={() => navigate('/login')}>
            Sign In
          </button>
        </div>
      </section>

      {/* STATS */}
      <div className="lp-stats">
        <div className="lp-stat">
          <div className="lp-stat-num">70<span>%</span></div>
          <div className="lp-stat-label">Average cost savings</div>
        </div>
        <div className="lp-stat">
          <div className="lp-stat-num">100<span>%</span></div>
          <div className="lp-stat-label">Verified students only</div>
        </div>
        <div className="lp-stat">
          <div className="lp-stat-num">0<span> CO₂</span></div>
          <div className="lp-stat-label">Extra emissions per shared ride</div>
        </div>
        <div className="lp-stat">
          <div className="lp-stat-num">24<span>/7</span></div>
          <div className="lp-stat-label">Ride availability</div>
        </div>
      </div>

      {/* HOW IT WORKS */}
      <div className="lp-section">
        <span className="lp-section-tag">How it works</span>
        <h2 className="lp-section-title">Three steps to your next ride</h2>
        <p className="lp-section-sub">
          No complexity, no hassle. Post or find a ride in under a minute.
        </p>

        <div className="lp-steps">
          <div className="lp-step">
            <div className="lp-step-num">01</div>
            <div className="lp-step-icon">🎓</div>
            <h3>Create Your Profile</h3>
            <p>Register with your college email to get verified instantly. Your campus ID keeps the community safe and trusted.</p>
          </div>
          <div className="lp-step">
            <div className="lp-step-num">02</div>
            <div className="lp-step-icon">🗺️</div>
            <h3>Post or Find a Ride</h3>
            <p>Browse rides heading your way or post your own route. Filter by date, time, gender preference, and available seats.</p>
          </div>
          <div className="lp-step">
            <div className="lp-step-num">03</div>
            <div className="lp-step-icon">🚗</div>
            <h3>Ride & Split Costs</h3>
            <p>Coordinate with your co-riders, share fuel costs fairly, and enjoy the journey with fellow students.</p>
          </div>
        </div>
      </div>

      {/* FEATURES */}
      <div className="lp-features-wrap">
        <div className="lp-section">
          <span className="lp-section-tag">Why WheelPool</span>
          <h2 className="lp-section-title">Built for the way students actually travel</h2>
          <p className="lp-section-sub">Every feature was designed around the real needs of college commuters.</p>

          <div className="lp-features">
            <div className="lp-feature">
              <div className="lp-feature-icon-wrap yellow">💰</div>
              <div>
                <h3>Save Up to 70%</h3>
                <p>Split fuel and toll costs across co-riders. The more you pool, the more everyone saves — it's that simple.</p>
              </div>
            </div>
            <div className="lp-feature">
              <div className="lp-feature-icon-wrap pink">🛡️</div>
              <div>
                <h3>Girls-Only Ride Option</h3>
                <p>Female students can opt into women-only rides for an extra layer of comfort and security on every journey.</p>
              </div>
            </div>
            <div className="lp-feature">
              <div className="lp-feature-icon-wrap green">🌱</div>
              <div>
                <h3>Reduce Your Footprint</h3>
                <p>Fewer cars on the road means lower emissions for everyone. Every shared ride makes a measurable difference.</p>
              </div>
            </div>
            <div className="lp-feature">
              <div className="lp-feature-icon-wrap blue">👥</div>
              <div>
                <h3>Connect With Your Campus</h3>
                <p>Ride with people from your own college. Build friendships, discover study partners, and strengthen your campus community.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <section className="lp-cta">
        <div className="lp-cta-glow" />
        <div className="lp-cta-inner">
          <h2>Your next ride is waiting.</h2>
          <p>Join thousands of students already sharing rides, cutting costs, and making commutes worth it.</p>
          <div className="lp-cta-btns">
            <button className="lp-btn-primary" onClick={() => navigate('/register-choice')}>
              Get Started — It's Free →
            </button>
            <button className="lp-btn-secondary" onClick={() => navigate('/login')}>
              Already have an account?
            </button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="lp-footer">
        <div className="lp-footer-logo">
          <span className="lp-nav-logo-dot" />
          WheelPool
        </div>
        <div className="lp-footer-copy">© {new Date().getFullYear()} WheelPool. Built for students, by students.</div>
        <div className="lp-footer-links">
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
          <a href="#">Contact</a>
        </div>
      </footer>

    </div>
  )
}