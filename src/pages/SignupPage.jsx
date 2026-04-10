import React, { useState, useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';

// ─── Library image (same panel as Login for brand consistency) ────────────────
const LIBRARY_IMG =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBqtRR9356ozrgyTedVNPIXH4d3S7KjaqbTH5AIuw6lChDmRZcH6HeT-bCT1hoyRsaR4K5G5gjIWAd8vwy969to8L4C1Nw4jwsFOyc14gy9ZeFoojYp_9OemT2Xbfmkv0D8PAAQIDEkmSiU0W_4XOmTcYwssz0X4AqOV7d-dKPO8v51Abf-08CZZUJZyN9PLAH6EMAN58kEunilOJClKaa1fuTeEp2D4ctOkMuUGgV-fAd6nnuokAs_uz2S7i5nBfntDt-jbmvf68Tg';

// ─── Input base + focus styles ────────────────────────────────────────────────
const inputBase = {
  width: '100%',
  padding: '0.875rem 1.25rem',
  borderRadius: '0.75rem',
  border: '1.5px solid transparent',
  backgroundColor: '#fcf1f5',
  color: '#1f1a1d',
  fontFamily: 'var(--font-sans)',
  fontSize: '0.875rem',
  outline: 'none',
  boxSizing: 'border-box',
  transition: 'border-color 0.2s, background-color 0.2s',
};

// ─── Reusable labelled field ──────────────────────────────────────────────────
const Field = ({ label, id, children, error }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
    <label htmlFor={id} style={{
      fontSize: '0.6rem', fontWeight: 700, color: '#524345',
      textTransform: 'uppercase', letterSpacing: '0.18em', paddingLeft: '0.25rem',
    }}>
      {label}
    </label>
    {children}
    {error && (
      <span style={{ fontSize: '0.72rem', color: '#ba1a1a', paddingLeft: '0.25rem' }}>
        {error}
      </span>
    )}
  </div>
);

// ─── Controlled focusable input ───────────────────────────────────────────────
const FocusInput = ({ id, name, type = 'text', placeholder, value, onChange, required, autoComplete, min, max }) => {
  const [focused, setFocused] = useState(false);
  return (
    <input
      id={id} name={name} type={type}
      placeholder={placeholder} value={value}
      onChange={onChange} required={required}
      autoComplete={autoComplete} min={min} max={max}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        ...inputBase,
        borderColor: focused ? 'rgba(90,35,50,0.3)' : 'transparent',
        backgroundColor: focused ? '#ffffff' : '#fcf1f5',
      }}
    />
  );
};

// ─── Password strength meter ───────────────────────────────────────────────────
const strengthLabel = (p) => {
  if (!p) return null;
  if (p.length < 6) return { label: 'Too short', color: '#ba1a1a', width: '20%' };
  if (p.length < 8) return { label: 'Weak',      color: '#e8821a', width: '40%' };
  if (!/[A-Z]/.test(p) || !/[0-9]/.test(p)) return { label: 'Fair', color: '#e8c01a', width: '65%' };
  return { label: 'Strong', color: '#2e7d32', width: '100%' };
};

// ─────────────────────────────────────────────────────────────────────────────
//  SignupPage
// ─────────────────────────────────────────────────────────────────────────────
const SignupPage = () => {
  const { login, user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Redirect if already authenticated
  useEffect(() => {
    if (user) navigate('/', { replace: true });
  }, [user, navigate]);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    dob: '',
    city: '',
    password: '',
    confirmPassword: '',
  });

  // Per-field validation errors
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const strength = strengthLabel(formData.password);

  // ── Change handler ──────────────────────────────────────────────────────────
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear field-level error on change
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) setServerError('');
  };

  // ── Client-side validation ──────────────────────────────────────────────────
  const validate = () => {
    const errs = {};

    if (!formData.name.trim() || formData.name.trim().length < 2) {
      errs.name = 'Full name must be at least 2 characters.';
    }

    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(formData.email)) {
      errs.email = 'Please enter a valid email address.';
    }

    if (!formData.dob) {
      errs.dob = 'Date of birth is required.';
    } else {
      const age = Math.floor(
        (Date.now() - new Date(formData.dob).getTime()) / (365.25 * 24 * 3600 * 1000)
      );
      if (age < 13) errs.dob = 'You must be at least 13 years old to register.';
    }

    if (!formData.city.trim()) {
      errs.city = 'City is required.';
    }

    if (formData.password.length < 6) {
      errs.password = 'Passphrase must be at least 6 characters.';
    }

    if (formData.password !== formData.confirmPassword) {
      errs.confirmPassword = 'Passphrases do not match.';
    }

    if (!agreed) {
      errs.agreed = 'You must accept the Academic Integrity Agreement.';
    }

    return errs;
  };

  // ── Submit: check duplicate email, then POST new user ──────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setLoading(true);
    try {
      // 1. Check if email is already registered
      const checkRes = await fetch(
        `http://localhost:3001/users?email=${encodeURIComponent(formData.email)}`
      );
      if (!checkRes.ok) throw new Error(`Server responded with ${checkRes.status}`);
      const existing = await checkRes.json();

      if (existing.length > 0) {
        setFieldErrors((prev) => ({
          ...prev,
          email: 'This email is already registered. Try logging in instead.',
        }));
        return;
      }

      // 2. POST new user (omit confirmPassword from persisted object)
      const newUser = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        dob: formData.dob,
        city: formData.city.trim(),
        password: formData.password,   // In production this would be hashed server-side.
      };

      const createRes = await fetch('http://localhost:3001/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser),
      });

      if (!createRes.ok) throw new Error(`Failed to create account (${createRes.status})`);

      const createdUser = await createRes.json();  // json-server returns the created object with id

      // 3. Auto-login and redirect
      login(createdUser);
      navigate('/');

    } catch (err) {
      if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
        setServerError('Cannot reach the server. Make sure json-server is running on port 3001.');
      } else {
        setServerError(err.message || 'Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#D6CCD0', display: 'flex', flexDirection: 'column' }}>

      {/* ── Header ───────────────────────────────────────────────────────────── */}
      <header style={{
        position: 'fixed', top: 0, width: '100%', zIndex: 50,
        backgroundColor: 'rgba(255,255,255,0.4)',
        backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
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
          width: '100%', maxWidth: '980px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          backgroundColor: '#FFFFFF',
          borderRadius: '2rem',
          overflow: 'hidden',
          boxShadow: '0 24px 64px rgba(31,26,29,0.10)',
        }}>

          {/* ── Visual / Aesthetic Side ───────────────────────────────────── */}
          <div style={{ position: 'relative', overflow: 'hidden', minHeight: '520px', backgroundColor: '#f0e5e9' }}>
            <img
              src={LIBRARY_IMG}
              alt="Sunlit library with tall windows and leather-bound books"
              style={{
                position: 'absolute', inset: 0, width: '100%', height: '100%',
                objectFit: 'cover', mixBlendMode: 'multiply', opacity: 0.82,
              }}
            />
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(to top, rgba(90,35,50,0.65) 0%, rgba(90,35,50,0.1) 55%, transparent 100%)',
            }} />

            <div style={{ position: 'absolute', bottom: '3rem', left: '3rem', right: '3rem' }}>
              <span style={{
                display: 'inline-block', padding: '0.3rem 0.85rem',
                borderRadius: '9999px', backgroundColor: '#F2E2A7',
                color: '#221b00', fontSize: '0.6rem', fontFamily: 'var(--font-sans)',
                fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.18em', marginBottom: '1.25rem',
              }}>
                New Enrolment — Session 2024
              </span>
              <h2 style={{
                fontSize: '1.6rem', fontFamily: 'var(--font-serif)',
                color: '#FFFFFF', lineHeight: 1.35, fontStyle: 'italic', fontWeight: 400,
              }}>
                "A reader lives a thousand lives before he dies. The man who never reads lives only one."
              </h2>
              <p style={{ marginTop: '1.25rem', color: 'rgba(255,255,255,0.72)', fontSize: '0.8rem', fontFamily: 'var(--font-sans)' }}>
                — George R.R. Martin, via The Archive
              </p>
            </div>
          </div>

          {/* ── Form Side ─────────────────────────────────────────────────── */}
          <div style={{
            padding: '3rem 2.75rem',
            display: 'flex', flexDirection: 'column', justifyContent: 'center',
            overflowY: 'auto',
          }}>

            {/* Heading */}
            <div style={{ marginBottom: '1.75rem' }}>
              <h1 style={{
                fontSize: '2rem', fontFamily: 'var(--font-serif)', fontWeight: 500,
                color: '#1f1a1d', marginBottom: '0.4rem', lineHeight: 1.2,
              }}>
                Begin Your Chronicle
              </h1>
              <p style={{ color: '#524345', fontFamily: 'var(--font-sans)', fontSize: '0.875rem', lineHeight: 1.5 }}>
                Create your scholar account to start reviewing and sharing books.
              </p>
            </div>

            {/* ── Tabs ──────────────────────────────────────────────────── */}
            <div style={{
              display: 'flex', gap: '2rem', marginBottom: '2rem',
              borderBottom: '1px solid rgba(215,193,196,0.35)',
            }}>
              <Link to="/login" style={{
                paddingBottom: '0.875rem',
                fontSize: '0.8125rem', fontFamily: 'var(--font-sans)', fontWeight: 500,
                color: '#524345', textDecoration: 'none',
                borderBottom: '2px solid transparent', marginBottom: '-1px',
                transition: 'color 0.2s',
              }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#1f1a1d')}
                onMouseLeave={(e) => (e.currentTarget.style.color = '#524345')}
              >
                Login
              </Link>
              <button style={{
                paddingBottom: '0.875rem', paddingTop: 0,
                fontSize: '0.8125rem', fontFamily: 'var(--font-sans)', fontWeight: 700,
                color: '#5a2332', background: 'none', border: 'none',
                borderBottom: '2px solid #5a2332', cursor: 'default',
                marginBottom: '-1px',
              }}>
                Create Account
              </button>
            </div>

            {/* ── Server error banner ───────────────────────────────────── */}
            {/* ── Server error banner (Reserved Space) ───────────────────── */}
            <div style={{ minHeight: '3.5rem', marginBottom: '0.5rem' }}>
              {serverError && (
                <div role="alert" style={{
                  padding: '0.75rem 1rem', backgroundColor: '#ffdad6',
                  borderRadius: '0.625rem', color: '#93000a',
                  fontSize: '0.8125rem', fontFamily: 'var(--font-sans)',
                  lineHeight: 1.4,
                  display: 'flex', alignItems: 'flex-start', gap: '0.5rem',
                }}>
                  <span style={{ flexShrink: 0, marginTop: '1px' }}>⚠</span>
                  <span>{serverError}</span>
                </div>
              )}
            </div>

            {/* ── Registration Form ─────────────────────────────────────── */}
            <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>

              {/* ── Row: Full Name ──────────────────────────────────────── */}
              <Field label="Full Name" id="name" error={fieldErrors.name}>
                <FocusInput
                  id="name" name="name" type="text"
                  placeholder="Your full name"
                  value={formData.name} onChange={handleChange}
                  required autoComplete="name"
                />
              </Field>

              {/* ── Email ──────────────────────────────────────────────── */}
              <Field label="Institutional Email" id="email" error={fieldErrors.email}>
                <FocusInput
                  id="email" name="email" type="email"
                  placeholder="scholar@university.edu"
                  value={formData.email} onChange={handleChange}
                  required autoComplete="email"
                />
              </Field>

              {/* ── Row: DOB + City ─────────────────────────────────────── */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
                <Field label="Date of Birth" id="dob" error={fieldErrors.dob}>
                  <FocusInput
                    id="dob" name="dob" type="date"
                    value={formData.dob} onChange={handleChange}
                    required max={new Date().toISOString().split('T')[0]}
                  />
                </Field>
                <Field label="City" id="city" error={fieldErrors.city}>
                  <FocusInput
                    id="city" name="city" type="text"
                    placeholder="e.g. Vellore"
                    value={formData.city} onChange={handleChange}
                    required autoComplete="address-level2"
                  />
                </Field>
              </div>

              {/* ── Passphrase ──────────────────────────────────────────── */}
              <Field label="Choose a Passphrase" id="password" error={fieldErrors.password}>
                <FocusInput
                  id="password" name="password" type="password"
                  placeholder="Min. 6 characters"
                  value={formData.password} onChange={handleChange}
                  required autoComplete="new-password"
                />
                {/* Strength bar */}
                {strength && (
                  <div style={{ marginTop: '0.35rem', paddingLeft: '0.25rem' }}>
                    <div style={{ height: '3px', borderRadius: '9999px', backgroundColor: '#eae0e4', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', width: strength.width,
                        backgroundColor: strength.color,
                        transition: 'width 0.3s ease, background-color 0.3s ease',
                        borderRadius: '9999px',
                      }} />
                    </div>
                    <span style={{ fontSize: '0.65rem', color: strength.color, fontFamily: 'var(--font-sans)', fontWeight: 600 }}>
                      {strength.label}
                    </span>
                  </div>
                )}
              </Field>

              {/* ── Confirm Passphrase ──────────────────────────────────── */}
              <Field label="Confirm Passphrase" id="confirmPassword" error={fieldErrors.confirmPassword}>
                <FocusInput
                  id="confirmPassword" name="confirmPassword" type="password"
                  placeholder="Repeat your passphrase"
                  value={formData.confirmPassword} onChange={handleChange}
                  required autoComplete="new-password"
                />
              </Field>

              {/* ── Academic Integrity Agreement ────────────────────────── */}
              <div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem' }}>
                  <input
                    type="checkbox" id="agree"
                    checked={agreed} onChange={(e) => setAgreed(e.target.checked)}
                    style={{ accentColor: '#5a2332', width: '14px', height: '14px', cursor: 'pointer', marginTop: '2px', flexShrink: 0 }}
                  />
                  <label htmlFor="agree" style={{
                    fontSize: '0.8125rem', color: '#524345', fontFamily: 'var(--font-sans)',
                    lineHeight: 1.45, cursor: 'pointer',
                  }}>
                    I agree to the{' '}
                    <a href="#" style={{ color: '#5a2332', textDecoration: 'underline' }}>Academic Integrity Agreement</a>
                    {' '}and{' '}
                    <a href="#" style={{ color: '#5a2332', textDecoration: 'underline' }}>Community Standards</a>.
                  </label>
                </div>
                {fieldErrors.agreed && (
                  <span style={{ fontSize: '0.72rem', color: '#ba1a1a', marginTop: '0.3rem', display: 'block', paddingLeft: '1.4rem' }}>
                    {fieldErrors.agreed}
                  </span>
                )}
              </div>

              {/* ── Submit ──────────────────────────────────────────────── */}
              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%', padding: '1.125rem',
                  borderRadius: '9999px', border: 'none',
                  background: loading
                    ? 'rgba(90,35,50,0.45)'
                    : 'linear-gradient(135deg, #5a2332 0%, #763948 100%)',
                  color: '#FFFFFF',
                  fontFamily: 'var(--font-sans)', fontWeight: 700,
                  letterSpacing: '0.15em', textTransform: 'uppercase', fontSize: '0.75rem',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  boxShadow: loading ? 'none' : '0 4px 20px rgba(90,35,50,0.25)',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  marginTop: '0.5rem',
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
                {loading ? 'Creating Account…' : 'Join The Archive'}
              </button>

            </form>

            {/* ── Already a member? ─────────────────────────────────────── */}
            <p style={{
              marginTop: '1.5rem', textAlign: 'center',
              fontSize: '0.8125rem', color: '#524345', fontFamily: 'var(--font-sans)',
            }}>
              Already a member?{' '}
              <Link to="/login" style={{ color: '#5a2332', fontWeight: 600, textDecoration: 'none' }}>
                Sign in here
              </Link>
            </p>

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
              { heading: 'Journal',   links: ['Mission Statement', 'Academic Integrity', 'Archive'] },
              { heading: 'Community', links: ['Member Directory', 'Help Desk'] },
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
    </div>
  );
};

export default SignupPage;
