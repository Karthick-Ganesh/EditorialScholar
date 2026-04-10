import React, { useState, useContext, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../App';

// ─── Library image (same as HTML mockup) ──────────────────────────────────────
const LIBRARY_IMG =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBqtRR9356ozrgyTedVNPIXH4d3S7KjaqbTH5AIuw6lChDmRZcH6HeT-bCT1hoyRsaR4K5G5gjIWAd8vwy969to8L4C1Nw4jwsFOyc14gy9ZeFoojYp_9OemT2Xbfmkv0D8PAAQIDEkmSiU0W_4XOmTcYwssz0X4AqOV7d-dKPO8v51Abf-08CZZUJZyN9PLAH6EMAN58kEunilOJClKaa1fuTeEp2D4ctOkMuUGgV-fAd6nnuokAs_uz2S7i5nBfntDt-jbmvf68Tg';

// ─── Shared form input style ──────────────────────────────────────────────────
const inputStyle = {
  width: '100%',
  padding: '1rem 1.5rem',
  borderRadius: '0.75rem',
  border: '1.5px solid transparent',
  backgroundColor: '#fcf1f5',
  color: '#1f1a1d',
  fontFamily: 'var(--font-sans)',
  fontSize: '0.9rem',
  outline: 'none',
  boxSizing: 'border-box',
  transition: 'border-color 0.2s, background-color 0.2s',
};

const inputFocusStyle = {
  borderColor: 'rgba(90,35,50,0.3)',
  backgroundColor: '#ffffff',
};

// ─────────────────────────────────────────────────────────────────────────────
//  Controlled input with focus styling
// ─────────────────────────────────────────────────────────────────────────────
const FormInput = ({ id, name, type = 'text', placeholder, value, onChange, required, autoComplete }) => {
  const [focused, setFocused] = useState(false);
  return (
    <input
      id={id}
      name={name}
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      required={required}
      autoComplete={autoComplete}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{ ...inputStyle, ...(focused ? inputFocusStyle : {}) }}
    />
  );
};

// ─────────────────────────────────────────────────────────────────────────────
//  LoginPage
// ─────────────────────────────────────────────────────────────────────────────
const LoginPage = () => {
  const { login, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  // If already logged in, redirect away immediately
  useEffect(() => {
    if (user) navigate('/', { replace: true });
  }, [user, navigate]);

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showStatus, setShowStatus] = useState(true);

  // Where to send the user after login (supports redirect-back-after-auth)
  const from = location.state?.from?.pathname || '/';

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  // ── Submit: verify credentials against json-server ─────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const url = `http://localhost:3001/users?email=${encodeURIComponent(
        formData.email
      )}&password=${encodeURIComponent(formData.password)}`;

      const res = await fetch(url);

      if (!res.ok) {
        throw new Error(`Server responded with ${res.status}`);
      }

      const users = await res.json();

      if (!users || users.length === 0) {
        setError('Invalid credentials. Please check your email and passphrase.');
        return;
      }

      // ── Successful auth ──────────────────────────────────────────────────
      login(users[0]);
      navigate(from, { replace: true });

    } catch (err) {
      if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
        setError('Cannot reach the server. Make sure json-server is running on port 3001.');
      } else {
        setError(err.message || 'An unexpected error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#D6CCD0', display: 'flex', flexDirection: 'column' }}>

      {/* ── Auth-specific header (replaces global Navbar on this page) ──────── */}
      <header style={{
        position: 'fixed', top: 0, width: '100%', zIndex: 50,
        backgroundColor: 'rgba(255,255,255,0.4)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '1.5rem 2rem', maxWidth: '1400px', margin: '0 auto',
        }}>
          <Link to="/" style={{
            fontSize: '1.5rem', fontFamily: 'var(--font-serif)', fontWeight: 700,
            color: '#5a2332', textDecoration: 'none',
          }}>
            The Editorial Scholar
          </Link>
          <Link to="/" style={{
            fontSize: '0.7rem', fontFamily: 'var(--font-sans)', letterSpacing: '0.18em',
            textTransform: 'uppercase', color: '#5a2332', textDecoration: 'none',
            opacity: 0.75, transition: 'opacity 0.2s',
          }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = '0.75')}
          >
            Return to Catalog
          </Link>
        </div>
      </header>

      {/* ── Main ─────────────────────────────────────────────────────────────── */}
      <main style={{
        flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '7rem 1.5rem 3rem',
      }}>
        <div style={{
          width: '100%', maxWidth: '920px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          backgroundColor: '#FFFFFF',
          borderRadius: '2rem',
          overflow: 'hidden',
          boxShadow: '0 24px 64px rgba(31,26,29,0.10)',
        }}>

          {/* ── Visual / Aesthetic Side ───────────────────────────────────── */}
          <div style={{
            position: 'relative', overflow: 'hidden',
            minHeight: '520px', backgroundColor: '#f0e5e9',
          }}>
            <img
              src={LIBRARY_IMG}
              alt="Sunlit library with tall windows and leather-bound books"
              style={{
                position: 'absolute', inset: 0,
                width: '100%', height: '100%',
                objectFit: 'cover', mixBlendMode: 'multiply', opacity: 0.82,
              }}
            />
            {/* Gradient overlay */}
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(to top, rgba(90,35,50,0.65) 0%, rgba(90,35,50,0.1) 55%, transparent 100%)',
            }} />

            {/* Quote block */}
            <div style={{ position: 'absolute', bottom: '3rem', left: '3rem', right: '3rem' }}>
              <span style={{
                display: 'inline-block', padding: '0.3rem 0.85rem',
                borderRadius: '9999px', backgroundColor: '#F2E2A7',
                color: '#221b00', fontSize: '0.6rem', fontFamily: 'var(--font-sans)',
                fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.18em', marginBottom: '1.25rem',
              }}>
                Volume IV: The Winter Issue
              </span>
              <h2 style={{
                fontSize: '1.75rem', fontFamily: 'var(--font-serif)',
                color: '#FFFFFF', lineHeight: 1.35, fontStyle: 'italic', fontWeight: 400,
              }}>
                "Reading is a conversation. All books talk. But a good book listens as well."
              </h2>
              <p style={{
                marginTop: '1.25rem', color: 'rgba(255,255,255,0.72)',
                fontSize: '0.8rem', fontFamily: 'var(--font-sans)',
              }}>
                — Mark Haddon, via The Curator's Notes
              </p>
            </div>
          </div>

          {/* ── Form Side ─────────────────────────────────────────────────── */}
          <div style={{
            padding: '3.5rem 3rem', display: 'flex', flexDirection: 'column', justifyContent: 'center',
          }}>
            {/* Heading */}
            <div style={{ marginBottom: '2.25rem' }}>
              <h1 style={{
                fontSize: '2.25rem', fontFamily: 'var(--font-serif)', fontWeight: 500,
                color: '#1f1a1d', marginBottom: '0.5rem', lineHeight: 1.2,
              }}>
                Welcome back, Scholar
              </h1>
              <p style={{ color: '#524345', fontFamily: 'var(--font-sans)', fontSize: '0.875rem', lineHeight: 1.5 }}>
                Join our collective of literary archivists and curators.
              </p>
            </div>

            {/* ── Tabs: Login / Create Account ──────────────────────────── */}
            <div style={{
              display: 'flex', gap: '2rem', marginBottom: '2.25rem',
              borderBottom: '1px solid rgba(215,193,196,0.35)',
            }}>
              {/* Login tab — active */}
              <button style={{
                paddingBottom: '0.875rem', paddingTop: 0,
                fontSize: '0.8125rem', fontFamily: 'var(--font-sans)', fontWeight: 700,
                color: '#5a2332', background: 'none', border: 'none',
                borderBottom: '2px solid #5a2332', cursor: 'default',
                marginBottom: '-1px',
              }}>
                Login
              </button>
              <Link to="/signup" style={{
                paddingBottom: '0.875rem',
                fontSize: '0.8125rem', fontFamily: 'var(--font-sans)', fontWeight: 500,
                color: '#524345', textDecoration: 'none',
                borderBottom: '2px solid transparent',
                marginBottom: '-1px',
                transition: 'color 0.2s',
              }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#1f1a1d')}
                onMouseLeave={(e) => (e.currentTarget.style.color = '#524345')}
              >
                Create Account
              </Link>
            </div>

            {/* ── Error banner ──────────────────────────────────────────── */}
            {/* ── Error banner (Reserved Space) ──────────────────────────── */}
            <div style={{ minHeight: '3.5rem', marginBottom: '0.5rem' }}>
              {error && (
                <div role="alert" style={{
                  padding: '0.75rem 1rem',
                  backgroundColor: '#ffdad6',
                  borderRadius: '0.625rem',
                  color: '#93000a',
                  fontSize: '0.8125rem',
                  fontFamily: 'var(--font-sans)',
                  lineHeight: 1.4,
                  display: 'flex', alignItems: 'flex-start', gap: '0.5rem',
                }}>
                  <span style={{ flexShrink: 0, marginTop: '1px' }}>⚠</span>
                  <span>{error}</span>
                </div>
              )}
            </div>

            {/* ── Form ──────────────────────────────────────────────────── */}
            <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

              {/* Email */}
              <div>
                <label htmlFor="email" style={{
                  display: 'block', fontSize: '0.6rem', fontWeight: 700,
                  color: '#524345', textTransform: 'uppercase',
                  letterSpacing: '0.18em', marginBottom: '0.5rem', paddingLeft: '0.25rem',
                }}>
                  Institutional Email
                </label>
                <FormInput
                  id="email" name="email" type="email"
                  placeholder="scholar@university.edu"
                  value={formData.email}
                  onChange={handleChange}
                  required autoComplete="email"
                />
              </div>

              {/* Password */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', paddingLeft: '0.25rem' }}>
                  <label htmlFor="password" style={{
                    fontSize: '0.6rem', fontWeight: 700, color: '#524345',
                    textTransform: 'uppercase', letterSpacing: '0.18em',
                  }}>
                    Passphrase
                  </label>
                  <a href="#" style={{
                    fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.1em',
                    color: '#847375', textDecoration: 'none',
                  }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = '#5a2332')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = '#847375')}
                  >
                    Lost credentials?
                  </a>
                </div>
                <FormInput
                  id="password" name="password" type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  required autoComplete="current-password"
                />
              </div>

              {/* Remember me */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', paddingLeft: '0.25rem' }}>
                <input
                  type="checkbox" id="remember"
                  style={{ accentColor: '#5a2332', width: '14px', height: '14px', cursor: 'pointer' }}
                />
                <label htmlFor="remember" style={{
                  fontSize: '0.8125rem', color: '#524345', fontFamily: 'var(--font-sans)', cursor: 'pointer',
                }}>
                  Keep me authenticated across sessions
                </label>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%', padding: '1.125rem',
                  borderRadius: '9999px', border: 'none',
                  background: loading
                    ? 'rgba(90,35,50,0.5)'
                    : 'linear-gradient(135deg, #5a2332 0%, #763948 100%)',
                  color: '#FFFFFF',
                  fontFamily: 'var(--font-sans)', fontWeight: 700,
                  letterSpacing: '0.15em', textTransform: 'uppercase', fontSize: '0.75rem',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  boxShadow: loading ? 'none' : '0 4px 20px rgba(90,35,50,0.25)',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  marginTop: '0.25rem',
                }}
                onMouseEnter={(e) => {
                  if (!loading) {
                    e.currentTarget.style.transform = 'translateY(-1px)';
                    e.currentTarget.style.boxShadow = '0 6px 24px rgba(90,35,50,0.35)';
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 20px rgba(90,35,50,0.25)';
                }}
              >
                {loading ? 'Authenticating…' : 'Enter The Archive'}
              </button>
            </form>

            {/* ── Social / Alternative Auth ──────────────────────────────── */}
            <div style={{ marginTop: '2rem', paddingTop: '1.75rem', borderTop: '1px solid rgba(215,193,196,0.2)' }}>
              <p style={{
                textAlign: 'center', fontSize: '0.6rem', fontFamily: 'var(--font-sans)',
                color: '#847375', textTransform: 'uppercase', letterSpacing: '0.22em', marginBottom: '1.25rem',
              }}>
                Or authenticate via
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
                {[
                  { label: 'Google Registry', initial: 'G' },
                  { label: 'ORCID iD',        initial: 'O' },
                ].map(({ label, initial }) => (
                  <button
                    key={label}
                    type="button"
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.625rem',
                      padding: '0.7rem 1rem',
                      borderRadius: '0.75rem',
                      border: '1px solid rgba(215,193,196,0.4)',
                      backgroundColor: 'transparent',
                      cursor: 'pointer', fontFamily: 'var(--font-sans)',
                      fontSize: '0.75rem', fontWeight: 700, color: '#1f1a1d',
                      transition: 'background 0.2s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#fcf1f5')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <span style={{
                      width: '20px', height: '20px', backgroundColor: '#1f1a1d',
                      borderRadius: '9999px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: '#fff', fontSize: '0.6rem', fontWeight: 700, flexShrink: 0,
                    }}>
                      {initial}
                    </span>
                    {label}
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* ── Footer ───────────────────────────────────────────────────────────── */}
      <footer style={{ backgroundColor: '#f5f5f4', padding: '3rem 2rem' }}>
        <div style={{
          maxWidth: '1400px', margin: '0 auto',
          display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '2rem',
        }}>
          <div style={{ maxWidth: '22rem' }}>
            <div style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: '1.1rem', color: '#1c1917', marginBottom: '0.75rem' }}>
              The Editorial Scholar.
            </div>
            <p style={{ fontSize: '0.875rem', color: '#57534e', lineHeight: 1.65 }}>
              Curating knowledge, one book at a time. A private sanctuary for academic reflection and literary exchange.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '3.5rem', flexWrap: 'wrap' }}>
            {[
              {
                heading: 'Journal',
                links: ['Mission Statement', 'Academic Integrity', 'Archive'],
              },
              {
                heading: 'Community',
                links: ['Member Directory', 'Help Desk'],
              },
            ].map(({ heading, links }) => (
              <div key={heading}>
                <span style={{
                  display: 'block', fontSize: '0.6rem', fontWeight: 700,
                  textTransform: 'uppercase', letterSpacing: '0.18em',
                  color: '#847375', marginBottom: '1rem',
                }}>
                  {heading}
                </span>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {links.map((l) => (
                    <li key={l}>
                      <a href="#" style={{ fontSize: '0.875rem', color: '#57534e', textDecoration: 'none', transition: 'color 0.2s' }}
                        onMouseEnter={(e) => (e.currentTarget.style.color = '#1c1917')}
                        onMouseLeave={(e) => (e.currentTarget.style.color = '#57534e')}
                      >
                        {l}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div style={{ maxWidth: '1400px', margin: '2.5rem auto 0', paddingTop: '1.5rem', borderTop: '1px solid #e7e5e4' }}>
          <p style={{ fontSize: '0.75rem', color: '#57534e' }}>
            © 2024 The Editorial Scholar. Pass It On: Curating knowledge, one book at a time.
          </p>
        </div>
      </footer>

      {/* ── Digital Librarian Status Toast ───────────────────────────────────── */}
      {showStatus && (
        <div style={{
          position: 'fixed', bottom: '2rem', right: '2rem',
          display: 'flex', alignItems: 'center', gap: '1rem',
          backgroundColor: '#eae0e4', padding: '1rem 1.25rem',
          borderRadius: '1rem',
          boxShadow: '0 8px 32px rgba(31,26,29,0.12)',
          borderLeft: '4px solid #5a2332',
          zIndex: 999,
          animation: 'slideIn 0.35s ease',
        }}>
          {/* Book icon */}
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5a2332" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
          </svg>
          <div>
            <p style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#1f1a1d', fontFamily: 'var(--font-sans)', marginBottom: '0.125rem' }}>
              Digital Librarian Status
            </p>
            <p style={{ fontSize: '0.75rem', color: '#524345', fontFamily: 'var(--font-sans)' }}>
              Ready to catalogue your next find.
            </p>
          </div>
          <button
            onClick={() => setShowStatus(false)}
            aria-label="Dismiss"
            style={{
              marginLeft: '0.5rem', background: 'none', border: 'none',
              cursor: 'pointer', color: '#847375', fontSize: '1rem', lineHeight: 1,
              padding: '0.25rem',
            }}
          >
            ×
          </button>
        </div>
      )}

      <style>{`
        @keyframes slideIn {
          from { transform: translateY(16px); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default LoginPage;
