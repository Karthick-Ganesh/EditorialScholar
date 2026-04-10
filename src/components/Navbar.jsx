import React, { useState, useContext, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../App';

// ─── Inline styles — scoped to this component ─────────────────────────────────
// We use inline styles here because Navbar lives outside any page-level theme
// wrapper, so CSS variable overrides from genre themes must not bleed in.
const S = {
  header: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    height: '72px',
    backgroundColor: 'rgba(255, 247, 249, 0.72)',
    backdropFilter: 'blur(14px)',
    WebkitBackdropFilter: 'blur(14px)',
    borderBottom: '1px solid rgba(214, 204, 208, 0.35)',
    display: 'flex',
    alignItems: 'center',
  },
  inner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '0 2rem',
    gap: '1.5rem',
  },
  logo: {
    fontSize: '1.25rem',
    fontFamily: 'var(--font-serif)',
    fontWeight: 700,
    color: '#5a2332',
    textDecoration: 'none',
    letterSpacing: '-0.01em',
    flexShrink: 0,
    whiteSpace: 'nowrap',
  },
  navLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '2.25rem',
    listStyle: 'none',
    margin: 0,
    padding: 0,
  },
  navLinkBase: {
    fontSize: '0.8125rem',
    fontFamily: 'var(--font-sans)',
    fontWeight: 500,
    color: '#524345',
    textDecoration: 'none',
    letterSpacing: '0.02em',
    paddingBottom: '2px',
    borderBottom: '2px solid transparent',
    transition: 'color 0.2s, border-color 0.2s',
  },
  navLinkActive: {
    color: '#5a2332',
    borderBottomColor: '#5a2332',
    fontWeight: 600,
  },
  rightCluster: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    flexShrink: 0,
  },
  searchWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  searchInput: {
    height: '36px',
    padding: '0 2.25rem 0 0.875rem',
    borderRadius: '9999px',
    border: '1px solid rgba(215, 193, 196, 0.5)',
    backgroundColor: 'rgba(255,255,255,0.6)',
    fontSize: '0.8125rem',
    fontFamily: 'var(--font-sans)',
    color: '#1f1a1d',
    outline: 'none',
    width: '180px',
    transition: 'width 0.25s ease, border-color 0.2s',
  },
  searchIcon: {
    position: 'absolute',
    right: '0.625rem',
    top: '50%',
    transform: 'translateY(-50%)',
    width: '15px',
    height: '15px',
    color: '#847375',
    pointerEvents: 'none',
  },
  btnLogin: {
    background: 'none',
    border: 'none',
    padding: '0 0.25rem',
    fontSize: '0.8125rem',
    fontFamily: 'var(--font-sans)',
    fontWeight: 500,
    color: '#5a2332',
    cursor: 'pointer',
    textDecoration: 'none',
    letterSpacing: '0.01em',
    transition: 'opacity 0.2s',
  },
  btnJoin: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0 1.25rem',
    height: '36px',
    borderRadius: '9999px',
    background: 'linear-gradient(135deg, #5a2332 0%, #763948 100%)',
    color: '#ffffff',
    fontSize: '0.8125rem',
    fontFamily: 'var(--font-sans)',
    fontWeight: 600,
    letterSpacing: '0.03em',
    textDecoration: 'none',
    border: 'none',
    cursor: 'pointer',
    boxShadow: '0 2px 12px rgba(90,35,50,0.22)',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  userMenu: {
    position: 'relative',
  },
  avatarBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.625rem',
    background: 'none',
    border: '1px solid rgba(215,193,196,0.5)',
    borderRadius: '9999px',
    padding: '0.25rem 0.75rem 0.25rem 0.25rem',
    cursor: 'pointer',
    fontFamily: 'var(--font-sans)',
    fontSize: '0.8125rem',
    fontWeight: 500,
    color: '#1f1a1d',
    transition: 'background 0.2s',
  },
  avatarCircle: {
    width: '28px',
    height: '28px',
    borderRadius: '9999px',
    background: 'linear-gradient(135deg, #5a2332 0%, #763948 100%)',
    color: '#fff',
    fontSize: '0.7rem',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
  },
  dropdown: {
    position: 'absolute',
    top: 'calc(100% + 8px)',
    right: 0,
    minWidth: '180px',
    backgroundColor: '#fff',
    border: '1px solid rgba(215,193,196,0.4)',
    borderRadius: '0.75rem',
    boxShadow: '0 8px 24px rgba(31,26,29,0.10)',
    padding: '0.5rem',
    zIndex: 200,
  },
  dropdownItem: {
    display: 'block',
    width: '100%',
    padding: '0.625rem 0.875rem',
    fontSize: '0.8125rem',
    fontFamily: 'var(--font-sans)',
    fontWeight: 500,
    color: '#1f1a1d',
    textDecoration: 'none',
    border: 'none',
    background: 'none',
    cursor: 'pointer',
    borderRadius: '0.5rem',
    textAlign: 'left',
    transition: 'background 0.15s',
  },
  dropdownDivider: {
    height: '1px',
    backgroundColor: 'rgba(215,193,196,0.3)',
    margin: '0.375rem 0',
  },
  dropdownLogout: {
    color: '#ba1a1a',
  },
  // Spacer so page content doesn't hide under the fixed bar
  spacer: {
    height: '72px',
  },
};

// ─── NAV LINKS config ─────────────────────────────────────────────────────────
// To add / remove links: edit this array only. Each entry needs { label, to }.
// "Browse" uses `end` prop so it only activates on exactly "/".
const NAV_LINKS = [
  { label: 'Browse',       to: '/'            },
  { label: 'Oracle',       to: '/oracle'       },
  { label: 'Lending Map',  to: '/lending-map'  },
  { label: 'Skill Tree',   to: '/skill-tree'   },
];

// ─────────────────────────────────────────────────────────────────────────────
//  Navbar
// ─────────────────────────────────────────────────────────────────────────────
const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const isOracle = location.pathname === '/oracle';
  const isBookPage = location.pathname.startsWith('/books/');
  const isDarkTheme = isOracle || isBookPage;

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const dropdownRef = useRef(null);

  // ── Close dropdown when clicking outside ───────────────────────────────────
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    setDropdownOpen(false);
    logout();
    navigate('/');
  };

  // ── Avatar initials ─────────────────────────────────────────────────────────
  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).slice(0, 2).join('')
    : '?';

  return (
    <>
      <header style={{
        ...S.header,
        backgroundColor: isDarkTheme ? 'rgba(15, 14, 14, 0.4)' : S.header.backgroundColor,
        borderBottom: isDarkTheme ? '1px solid rgba(255,255,255,0.05)' : S.header.borderBottom,
      }}>
        <div style={S.inner}>

          {/* ── Logo ─────────────────────────────────────────────────────── */}
          <Link to="/" style={{ ...S.logo, color: isDarkTheme ? '#b9ab75' : S.logo.color }}>
            The Editorial Scholar
          </Link>

          {/* ── Centre Nav Links ─────────────────────────────────────────── */}
          <nav aria-label="Main navigation">
            <ul style={S.navLinks}>
              {NAV_LINKS.map(({ label, to }) => (
                <li key={label}>
                  <NavLink
                    to={to}
                    end={to === '/'}
                    style={({ isActive }) => ({
                      ...S.navLinkBase,
                      color: isDarkTheme ? (isActive ? '#b9ab75' : '#D6CCD0') : (isActive ? S.navLinkActive.color : S.navLinkBase.color),
                      borderBottomColor: isActive ? (isDarkTheme ? '#b9ab75' : S.navLinkActive.borderBottomColor) : 'transparent',
                      fontWeight: isActive ? 600 : 500,
                    })}
                  >
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* ── Right Cluster ─────────────────────────────────────────────── */}
          <div style={S.rightCluster}>

            {/* Search */}
            <form onSubmit={handleSearchSubmit} style={S.searchWrapper}>
              <input
                type="search"
                placeholder="Search books…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                aria-label="Search books"
                style={{
                  ...S.searchInput,
                  width: searchFocused ? '220px' : '180px',
                  borderColor: searchFocused
                    ? 'rgba(90,35,50,0.45)'
                    : 'rgba(215,193,196,0.5)',
                  backgroundColor: searchFocused
                    ? 'rgba(255,255,255,0.9)'
                    : 'rgba(255,255,255,0.6)',
                }}
              />
              {/* Search icon (inline SVG — no external dependency) */}
              <svg style={S.searchIcon} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="8.5" cy="8.5" r="5.5" />
                <line x1="13.5" y1="13.5" x2="18" y2="18" />
              </svg>
            </form>

            {/* ── Auth-conditional right section ──────────────────────────── */}
            {user ? (
              /* Logged-in: avatar + dropdown */
              <div style={S.userMenu} ref={dropdownRef}>
                <button
                  style={{
                    ...S.avatarBtn,
                    color: isDarkTheme ? '#D6CCD0' : '#1f1a1d',
                    borderColor: isDarkTheme ? 'rgba(255,255,255,0.15)' : 'rgba(215,193,196,0.5)',
                    backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.05)' : 'transparent',
                  }}
                  onClick={() => setDropdownOpen((v) => !v)}
                  aria-haspopup="true"
                  aria-expanded={dropdownOpen}
                  aria-label="User menu"
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = isDarkTheme ? 'rgba(255,255,255,0.1)' : '#fcf1f5')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = isDarkTheme ? 'rgba(255,255,255,0.05)' : 'transparent')}
                >
                  <span style={S.avatarCircle}>{initials}</span>
                  <span>{user.name?.split(' ')[0]}</span>
                  {/* Chevron */}
                  <svg
                    width="12" height="12" viewBox="0 0 12 12"
                    fill="none" stroke="currentColor" strokeWidth="1.75"
                    strokeLinecap="round" strokeLinejoin="round"
                    style={{
                      transition: 'transform 0.2s',
                      transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      color: isDarkTheme ? '#b9ab75' : '#847375',
                    }}
                  >
                    <polyline points="2 4 6 8 10 4" />
                  </svg>
                </button>

                {dropdownOpen && (
                  <div style={S.dropdown} role="menu">
                    {/* Greeting */}
                    <div style={{ padding: '0.5rem 0.875rem 0.75rem', borderBottom: '1px solid rgba(215,193,196,0.3)', marginBottom: '0.375rem' }}>
                      <p style={{ fontSize: '0.7rem', color: '#847375', fontFamily: 'var(--font-sans)', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                        Signed in as
                      </p>
                      <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#1f1a1d', fontFamily: 'var(--font-sans)' }}>
                        {user.name}
                      </p>
                    </div>

                    <Link
                      to="/profile"
                      style={S.dropdownItem}
                      onClick={() => setDropdownOpen(false)}
                      role="menuitem"
                    >
                      My Profile
                    </Link>
                    <Link
                      to="/profile?tab=reviews"
                      style={S.dropdownItem}
                      onClick={() => setDropdownOpen(false)}
                      role="menuitem"
                    >
                      My Reviews
                    </Link>
                    <Link
                      to="/profile?tab=lending"
                      style={S.dropdownItem}
                      onClick={() => setDropdownOpen(false)}
                      role="menuitem"
                    >
                      Pass It On
                    </Link>

                    <div style={S.dropdownDivider} />

                    <button
                      style={{ ...S.dropdownItem, ...S.dropdownLogout }}
                      onClick={handleLogout}
                      role="menuitem"
                    >
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Logged-out: Login + Join */
              <>
                <Link to="/login" style={S.btnLogin}>
                  Login
                </Link>
                <Link
                  to="/signup"
                  style={S.btnJoin}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-1px)';
                    e.currentTarget.style.boxShadow = '0 4px 18px rgba(90,35,50,0.30)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 2px 12px rgba(90,35,50,0.22)';
                  }}
                >
                  Join
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Push page content below the fixed bar */}
      <div style={S.spacer} aria-hidden="true" />
    </>
  );
};

export default Navbar;