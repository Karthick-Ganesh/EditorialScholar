import React, {
  useState, useEffect, useContext, useMemo, useCallback,
} from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';

// ═══════════════════════════════════════════════════════════════════════════════
//  ① THEME SYSTEM
//  Maps book.category → theme class name → resolved colour tokens.
//  The class name is applied to .book-details-container so themes.css cascades.
//  The token object drives all inline styles so the component works even if
//  the CSS file has not loaded yet.
// ═══════════════════════════════════════════════════════════════════════════════

const CATEGORY_THEME_MAP = {
  // .theme-edu ─ Geography, Educational, General Knowledge, Science
  Educational:       'theme-edu',
  Geography:         'theme-edu',
  'General Knowledge': 'theme-edu',
  Science:           'theme-edu',
  // .theme-war ─ Fighting, War, History, Technology
  Fighting:          'theme-war',
  War:               'theme-war',
  History:           'theme-war',
  Technology:        'theme-war',
  // .theme-soul ─ Soul Soothing, Rom-Com, Motivational, Comedy
  'Soul Soothing':   'theme-soul',
  'Rom-Com':         'theme-soul',
  Motivational:      'theme-soul',
  Comedy:            'theme-soul',
  Devotional:        'theme-soul',
  Poetry:            'theme-soul',
  // .theme-romance ─ Romantic, Love Story, Emotional
  Romantic:          'theme-romance',
  'Love Story':      'theme-romance',
  Emotional:         'theme-romance',
  // .theme-dark ─ Crime, Thriller, Dark Fiction
  Crime:             'theme-dark',
  Thriller:          'theme-dark',
  'Dark Fiction':    'theme-dark',
};

/** Colour tokens per theme — drives all inline styles. */
const THEME_TOKENS = {
  'theme-edu': {
    accentBg:     '#FFEFB3',
    accentText:   '#013E37',
    accentBorder: '#FFEFB3',
    pageBg:       '#01221e', // Deep library green
    textMain:     '#FFEFB3',
    textMuted:    '#9cc4c0',
    textSubtle:   '#64948f',
    cardBg:       '#02302a', // Slightly lighter card
    cardBorder:   'rgba(255,239,179,0.12)',
    trackBg:      'rgba(255,239,179,0.08)',
    heroOverlay:  'linear-gradient(to top, #01221e 0%, transparent 60%)',
    tagBg:        'rgba(255,239,179,0.12)',
    tagColor:     '#FFEFB3',
    isDark:       true,
  },
  'theme-war': {
    accentBg:     '#F1EFD8',
    accentText:   '#1D3EC1',
    accentBorder: '#F1EFD8',
    pageBg:       '#06112e', // Deep midnight blueprint
    textMain:     '#F1EFD8',
    textMuted:    '#a1b6f0',
    textSubtle:   '#6680c4',
    cardBg:       '#09183d',
    cardBorder:   'rgba(241,239,216,0.12)',
    trackBg:      'rgba(241,239,216,0.08)',
    heroOverlay:  'linear-gradient(to top, #06112e 0%, transparent 60%)',
    tagBg:        'rgba(241,239,216,0.12)',
    tagColor:     '#F1EFD8',
    isDark:       true,
  },
  'theme-soul': {
    accentBg:     '#E6D0AD',
    accentText:   '#00778A',
    accentBorder: '#E6D0AD',
    pageBg:       '#00282e', // Deep oceanic teal
    textMain:     '#E6D0AD',
    textMuted:    '#8db8c0',
    textSubtle:   '#528d96',
    cardBg:       '#003840',
    cardBorder:   'rgba(230,208,173,0.12)',
    trackBg:      'rgba(230,208,173,0.08)',
    heroOverlay:  'linear-gradient(to top, #00282e 0%, transparent 60%)',
    tagBg:        'rgba(230,208,173,0.12)',
    tagColor:     '#E6D0AD',
    isDark:       true,
  },
  'theme-romance': {
    accentBg:     '#E6D4C7',
    accentText:   '#273B3A',
    accentBorder: '#E6D4C7',
    pageBg:       '#291d19', // Rich warm mahogany
    textMain:     '#E6D4C7',
    textMuted:    '#baa398',
    textSubtle:   '#8f7364',
    cardBg:       '#362621',
    cardBorder:   'rgba(230,212,199,0.12)',
    trackBg:      'rgba(230,212,199,0.08)',
    heroOverlay:  'linear-gradient(to top, #291d19 0%, transparent 60%)',
    tagBg:        'rgba(230,212,199,0.12)',
    tagColor:     '#E6D4C7',
    isDark:       true,
  },
  'theme-dark': {
    accentBg:     '#8B0000',
    accentText:   '#FFFFFF',
    accentBorder: '#8B0000',
    pageBg:       '#111111', // Pure dark mode
    textMain:     '#D6CCD0',
    textMuted:    '#A0A0A0',
    textSubtle:   '#6e6e6e',
    cardBg:       '#1a1a1a',
    cardBorder:   'rgba(139,0,0,0.35)',
    trackBg:      'rgba(255,255,255,0.05)',
    heroOverlay:  'linear-gradient(to top, #111111 0%, transparent 55%)',
    tagBg:        'rgba(139,0,0,0.15)',
    tagColor:     '#ff8080',
    isDark:       true,
  },
  '': {
    accentBg:     '#763948',
    accentText:   '#FFFFFF',
    accentBorder: '#763948',
    pageBg:       '#1f1517', // Fallback dark mode
    textMain:     '#f0e5e9',
    textMuted:    '#baa6ac',
    textSubtle:   '#8a757b',
    cardBg:       '#2b1e21',
    cardBorder:   'rgba(118,57,72,0.3)',
    trackBg:      'rgba(118,57,72,0.15)',
    heroOverlay:  'linear-gradient(to top, #1f1517 0%, transparent 60%)',
    tagBg:        'rgba(118,57,72,0.2)',
    tagColor:     '#e8b3c1',
    isDark:       true,
  }
};

const COVER_GRADS = {
  Educational:  'linear-gradient(145deg,#013E37,#025e52)',
  Science:      'linear-gradient(145deg,#1D3EC1,#3456d4)',
  Technology:   'linear-gradient(145deg,#1a3080,#2848b8)',
  History:      'linear-gradient(145deg,#3d2c1e,#6b4a30)',
  Fiction:      'linear-gradient(145deg,#3b1f40,#6a3060)',
  Fantasy:      'linear-gradient(145deg,#1e1045,#3d2080)',
  Adventure:    'linear-gradient(145deg,#8B4513,#c06030)',
  Crime:        'linear-gradient(145deg,#1A1A1A,#3d2020)',
  Thriller:     'linear-gradient(145deg,#0d0d0d,#8B0000)',
  Devotional:   'linear-gradient(145deg,#00778A,#009db8)',
  Motivational: 'linear-gradient(145deg,#695e2f,#b09050)',
  Romantic:     'linear-gradient(145deg,#763948,#a05870)',
};
const getCoverGrad = (cat) => COVER_GRADS[cat] || 'linear-gradient(145deg,#5a2332,#763948)';

// ── Accessibility tag icons (SVG path data) ────────────────────────────────────
const TAG_ICON_PATHS = {
  'Easy to Read':      'M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z',
  'Academic':          'M12 14l9-5-9-5-9 5 9 5zM12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z',
  'Technical':         'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z',
  'Dense Vocabulary':  'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
  'Rare':              'M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z',
  'Beginner-Friendly': 'M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064',
  'Fast-Paced':        'M13 10V3L4 14h7v7l9-11h-7z',
  'Slow Burn':         'M15.536 8.464a5 5 0 010 7.072M12 18a6 6 0 010-12 6 6 0 010 12zm0 0v1',
  'Jargon-Heavy':      'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4',
  'Illustrated':       'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z',
};
const DEFAULT_TAG_PATH = 'M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z';

const TAG_ICON_SVG = ({ tag, color, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d={TAG_ICON_PATHS[tag] || DEFAULT_TAG_PATH} />
  </svg>
);

// ── Predefined tags for the review form ───────────────────────────────────────
const AVAILABLE_TAGS = [
  'Easy to Read', 'Dense Vocabulary', 'Technical', 'Academic',
  'Rare', 'Beginner-Friendly', 'Jargon-Heavy', 'Illustrated',
  'Fast-Paced', 'Slow Burn',
];

const DIMENSION_LABELS = {
  actionableAdvice: 'Actionable Advice',
  perspectiveShift: 'Perspective Shift',
};
const formatDimKey = (key) =>
  DIMENSION_LABELS[key] ||
  key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());

// ═══════════════════════════════════════════════════════════════════════════════
//  ② PRIMITIVE COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════════

const Shimmer = ({ w = '100%', h = '20px', r = '8px', mb = '0' }) => (
  <div style={{ width: w, height: h, borderRadius: r, marginBottom: mb, flexShrink: 0, background: 'linear-gradient(90deg,#2a2a2a 25%,#3a3a3a 50%,#2a2a2a 75%)', backgroundSize: '300% 100%', animation: 'bdShimmer 1.6s ease-in-out infinite' }} />
);

const ErrorBanner = ({ msg, onRetry, t }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', padding: '1rem 1.5rem', borderRadius: '0.75rem', backgroundColor: '#ffdad6', color: '#93000a', fontFamily: 'var(--font-sans)', fontSize: '0.875rem' }}>
    <span>⚠ {msg}</span>
    {onRetry && (
      <button onClick={onRetry} style={{ background: '#5a2332', color: '#fff', border: 'none', padding: '0.4rem 1rem', borderRadius: '9999px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600, fontFamily: 'var(--font-sans)', whiteSpace: 'nowrap' }}>
        Retry
      </button>
    )}
  </div>
);

// ── BookCover ─────────────────────────────────────────────────────────────────
const BookCover = ({ book, style = {} }) => {
  const [imgErr, setImgErr] = useState(false);
  const hasUrl = book.coverUrl && book.coverUrl !== 'url_here' && !imgErr;
  return (
    <div style={{ width: '100%', height: '100%', background: getCoverGrad(book.category), position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', ...style }}>
      <div style={{ position: 'absolute', inset: 0, opacity: 0.08, backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 22px,rgba(255,255,255,.4) 22px,rgba(255,255,255,.4) 23px)' }} />
      {hasUrl
        ? <img src={book.coverUrl} alt={book.title} onError={() => setImgErr(true)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        : <span style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', color: 'rgba(255,255,255,.65)', fontSize: '5rem', userSelect: 'none', zIndex: 1, textShadow: '0 2px 12px rgba(0,0,0,.4)' }}>{book.title?.[0]}</span>
      }
    </div>
  );
};

// ── StarPicker — interactive, used in the review form ─────────────────────────
const StarPicker = ({ value, onChange, t }) => {
  const [hover, setHover] = useState(0);
  return (
    <div style={{ display: 'flex', gap: '4px' }}>
      {[1, 2, 3, 4, 5].map((n) => {
        const active = (hover || value) >= n;
        return (
          <button key={n} type="button" onClick={() => onChange(n)} onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(0)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', lineHeight: 1 }}>
            <svg width="22" height="22" viewBox="0 0 24 24">
              <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
                fill={active ? t.accentBorder : 'none'}
                stroke={t.accentBorder} strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
          </button>
        );
      })}
    </div>
  );
};

// ── StarDisplay — read-only ───────────────────────────────────────────────────
const StarDisplay = ({ value, t, size = 16 }) => {
  const full  = Math.floor(value);
  const empty = 5 - full;
  return (
    <div style={{ display: 'flex', gap: '2px', flexShrink: 0 }}>
      {Array.from({ length: full  }).map((_, i) => <StarSVG key={`f${i}`} filled size={size} color={t.accentBorder} />)}
      {Array.from({ length: empty }).map((_, i) => <StarSVG key={`e${i}`} size={size} color={t.accentBorder} />)}
    </div>
  );
};
const StarSVG = ({ filled, size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
      fill={filled ? color : 'none'} stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

// ── RatingBar — single dimension bar ─────────────────────────────────────────
const RatingBar = ({ label, value, t, animate }) => {
  const pct = Math.round((value / 5) * 100);
  return (
    <div style={{ marginBottom: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.375rem' }}>
        <span style={{ fontSize: '0.7rem', fontFamily: 'var(--font-sans)', color: t.textMuted, textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 600 }}>{label}</span>
        <span style={{ fontSize: '0.7rem', fontFamily: 'var(--font-sans)', fontWeight: 700, color: t.accentBorder }}>{value.toFixed(1)}<span style={{ opacity: 0.5 }}>/5</span></span>
      </div>
      <div style={{ height: '5px', backgroundColor: t.trackBg, borderRadius: '9999px', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: animate ? `${pct}%` : '0%', backgroundColor: t.accentBorder, borderRadius: '9999px', transition: 'width 1.2s cubic-bezier(0.16,1,0.3,1)' }} />
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  ③ REVIEW CARD
// ═══════════════════════════════════════════════════════════════════════════════
const ReviewCard = ({ review, t, onUpvote, upvoted }) => {
  const [showContact, setShowContact] = useState(false);
  const [hoveredUpvote, setHoveredUpvote] = useState(false);
  const initials = review.username ? review.username.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase() : '?';
  const avgKnowledge = useMemo(() => {
    if (!review.knowledgeRating) return 0;
    const vals = Object.values(review.knowledgeRating).filter((v) => typeof v === 'number');
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  }, [review.knowledgeRating]);

  return (
    <div style={{ backgroundColor: t.cardBg, borderRadius: '1rem', padding: '2.5rem', position: 'relative', overflow: 'hidden', border: `1px solid ${t.cardBorder}`, boxShadow: t.isDark ? '0 4px 24px rgba(0,0,0,.3)' : '0 4px 20px rgba(31,26,29,.06)', transition: 'transform .25s ease, box-shadow .25s ease' }}
      onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = t.isDark ? '0 12px 32px rgba(0,0,0,.4)' : '0 12px 32px rgba(31,26,29,.10)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = t.isDark ? '0 4px 24px rgba(0,0,0,.3)' : '0 4px 20px rgba(31,26,29,.06)'; }}
    >
      {/* Decorative quote mark */}
      <div style={{ position: 'absolute', top: '-10px', right: '16px', fontSize: '9rem', lineHeight: 1, fontFamily: 'var(--font-serif)', color: t.accentBorder, opacity: 0.06, userSelect: 'none', pointerEvents: 'none' }}>"</div>

      {/* Author row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ width: '48px', height: '48px', borderRadius: '9999px', backgroundColor: t.isDark ? '#333' : '#f0e5e9', border: `1px solid ${t.cardBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <span style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: '1rem', color: t.accentBorder }}>{initials}</span>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', color: t.textMain, lineHeight: 1, marginBottom: '0.25rem' }}>{review.username}</h4>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <StarDisplay value={avgKnowledge} t={t} size={13} />
            <span style={{ fontSize: '0.62rem', color: t.textSubtle, fontFamily: 'var(--font-sans)', fontWeight: 600, letterSpacing: '0.08em' }}>
              {avgKnowledge.toFixed(1)}/5
            </span>
          </div>
        </div>
      </div>

      {/* Review body */}
      <p style={{ color: t.textMuted, lineHeight: 1.75, fontStyle: 'italic', marginBottom: '1.5rem', fontFamily: 'var(--font-sans)', fontSize: '0.9rem', position: 'relative', zIndex: 1 }}>
        "{review.content}"
      </p>

      {/* Accessibility tags */}
      {review.accessibilityTags?.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1.25rem' }}>
          {review.accessibilityTags.map((tag) => (
            <span key={tag} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.25rem 0.7rem', borderRadius: '9999px', backgroundColor: t.tagBg, color: t.tagColor, fontSize: '0.62rem', fontWeight: 700, fontFamily: 'var(--font-sans)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              <TAG_ICON_SVG tag={tag} color={t.tagColor} size={11} />
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Pass It On — borrow reveal */}
      {review.passItOn?.willingToLend && (
        <div style={{ marginBottom: '1.25rem' }}>
          {!showContact ? (
            <button
              onClick={() => setShowContact(true)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.55rem 1.1rem', borderRadius: '9999px', backgroundColor: t.accentBg, color: t.accentText, border: `1px solid ${t.accentBorder}`, fontSize: '0.72rem', fontWeight: 700, fontFamily: 'var(--font-sans)', letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'pointer', transition: 'transform .2s, opacity .2s' }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.opacity = '0.9'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.opacity = '1'; }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5A2.5 2.5 0 016.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
              </svg>
              Request to Borrow
            </button>
          ) : (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', padding: '0.55rem 1.1rem', borderRadius: '0.625rem', backgroundColor: t.accentBg, border: `1px solid ${t.accentBorder}`, animation: 'fadeIn .25s ease' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={t.accentText} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <span style={{ fontSize: '0.78rem', color: t.accentText, fontFamily: 'var(--font-sans)', fontWeight: 600 }}>
                {review.passItOn.contactMethod}
              </span>
              <button onClick={() => setShowContact(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: t.accentText, opacity: 0.6, fontSize: '1rem', lineHeight: 1, padding: '0 0 0 0.25rem' }}>×</button>
            </div>
          )}
        </div>
      )}

      {/* Footer: upvote */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', paddingTop: '1rem', borderTop: `1px solid ${t.isDark ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.06)'}` }}>
        <button
          onClick={() => !upvoted && onUpvote(review.id, review.upvotes)}
          onMouseEnter={() => setHoveredUpvote(true)}
          onMouseLeave={() => setHoveredUpvote(false)}
          disabled={upvoted}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'none', border: 'none', cursor: upvoted ? 'default' : 'pointer', color: upvoted ? t.accentBorder : (hoveredUpvote ? t.accentBorder : t.textSubtle), transition: 'color .2s', padding: 0 }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill={upvoted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 9V5a3 3 0 00-3-3l-4 9v11h11.28a2 2 0 002-1.7l1.38-9a2 2 0 00-2-2.3H14z" />
            <path d="M7 22H4a2 2 0 01-2-2v-7a2 2 0 012-2h3" />
          </svg>
          <span style={{ fontSize: '0.72rem', fontWeight: 700, fontFamily: 'var(--font-sans)', letterSpacing: '0.06em' }}>
            {review.upvotes ?? 0}
          </span>
        </button>
        {upvoted && (
          <span style={{ fontSize: '0.62rem', color: t.accentBorder, fontFamily: 'var(--font-sans)', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', animation: 'fadeIn .3s ease' }}>
            Appreciated ✓
          </span>
        )}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  ④ REVIEW FORM (collapsible)
// ═══════════════════════════════════════════════════════════════════════════════
const EMPTY_REVIEW_FORM = {
  content: '',
  knowledgeRating: { actionableAdvice: 0, perspectiveShift: 0 },
  accessibilityTags: [],
  prerequisites: [],
  passItOn: { willingToLend: false, contactMethod: '' },
};

const ReviewForm = ({ bookId, user, t, onSuccess, onCancel }) => {
  const [form,    setForm]    = useState(EMPTY_REVIEW_FORM);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const setRating   = (dim, val) => setForm((p) => ({ ...p, knowledgeRating: { ...p.knowledgeRating, [dim]: val } }));
  const toggleTag   = (tag) => setForm((p) => ({ ...p, accessibilityTags: p.accessibilityTags.includes(tag) ? p.accessibilityTags.filter((t) => t !== tag) : [...p.accessibilityTags, tag] }));
  const setPassItOn = (k, v) => setForm((p) => ({ ...p, passItOn: { ...p.passItOn, [k]: v } }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.content.trim()) { setError('Review content is required.'); return; }
    if (form.knowledgeRating.actionableAdvice === 0 || form.knowledgeRating.perspectiveShift === 0) {
      setError('Please rate both knowledge dimensions.'); return;
    }
    if (form.passItOn.willingToLend && !form.passItOn.contactMethod.trim()) {
      setError('Please provide a contact method for lending.'); return;
    }
    setLoading(true);
    setError('');
    try {
      const payload = {
        bookId,
        userId: user.id,
        username: user.name,
        content: form.content.trim(),
        knowledgeRating: form.knowledgeRating,
        accessibilityTags: form.accessibilityTags,
        prerequisites: form.prerequisites,
        passItOn: form.passItOn,
        upvotes: 0,
        createdAt: new Date().toISOString(),
      };
      const res = await fetch('http://localhost:3001/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const created = await res.json();
      onSuccess(created);
    } catch (err) {
      setError(err.message.includes('fetch') ? 'Cannot reach json-server on port 3001.' : err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputSt = { width: '100%', padding: '0.875rem 1.1rem', borderRadius: '0.625rem', border: `1.5px solid ${t.cardBorder}`, backgroundColor: t.isDark ? 'rgba(0,0,0,0.2)' : '#fcf1f5', color: t.textMain, fontFamily: 'var(--font-sans)', fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box', resize: 'vertical' };
  const labelSt = { display: 'block', fontSize: '0.62rem', fontWeight: 700, color: t.textMuted, textTransform: 'uppercase', letterSpacing: '0.18em', marginBottom: '0.5rem' };

  return (
    <div style={{ backgroundColor: t.cardBg, borderRadius: '1.25rem', border: `1px solid ${t.accentBorder}`, padding: '2.5rem', marginTop: '2rem', animation: 'formSlideIn .35s ease' }}>
      <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.75rem', fontStyle: 'italic', color: t.textMain, marginBottom: '2rem' }}>Write Your Critique</h3>

      {error && (
        <div style={{ padding: '0.75rem 1rem', backgroundColor: '#ffdad6', borderRadius: '0.625rem', color: '#93000a', fontSize: '0.8125rem', marginBottom: '1.5rem' }}>
          ⚠ {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>

        {/* Review text */}
        <div>
          <label style={labelSt}>Your Review *</label>
          <textarea rows={5} value={form.content} onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))} placeholder="Share your scholarly perspective on this volume…" style={{ ...inputSt, resize: 'vertical' }} />
        </div>

        {/* Knowledge Rating */}
        <div>
          <label style={{ ...labelSt, marginBottom: '1.1rem' }}>Knowledge Rating *</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            {['actionableAdvice', 'perspectiveShift'].map((dim) => (
              <div key={dim}>
                <p style={{ fontSize: '0.78rem', color: t.textMuted, fontFamily: 'var(--font-sans)', marginBottom: '0.5rem' }}>{formatDimKey(dim)}</p>
                <StarPicker value={form.knowledgeRating[dim]} onChange={(v) => setRating(dim, v)} t={t} />
              </div>
            ))}
          </div>
        </div>

        {/* Accessibility Tags */}
        <div>
          <label style={{ ...labelSt, marginBottom: '0.875rem' }}>Accessibility Tags <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0, color: t.textSubtle }}>(optional)</span></label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {AVAILABLE_TAGS.map((tag) => {
              const active = form.accessibilityTags.includes(tag);
              return (
                <button key={tag} type="button" onClick={() => toggleTag(tag)}
                  style={{ padding: '0.4rem 0.9rem', borderRadius: '9999px', border: `1.5px solid ${active ? t.accentBorder : t.cardBorder}`, backgroundColor: active ? t.accentBg : 'transparent', color: active ? t.accentText : t.textMuted, fontSize: '0.7rem', fontWeight: 600, fontFamily: 'var(--font-sans)', cursor: 'pointer', transition: 'all .2s' }}>
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Pass It On */}
        <div style={{ borderTop: `1px solid ${t.cardBorder}`, paddingTop: '1.5rem' }}>
          <label style={{ ...labelSt, marginBottom: '0.875rem' }}>Pass It On</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: form.passItOn.willingToLend ? '1rem' : 0 }}>
            <input type="checkbox" id="lend" checked={form.passItOn.willingToLend} onChange={(e) => setPassItOn('willingToLend', e.target.checked)} style={{ accentColor: t.accentBorder, width: '16px', height: '16px', cursor: 'pointer', flexShrink: 0 }} />
            <label htmlFor="lend" style={{ fontSize: '0.85rem', color: t.textMuted, fontFamily: 'var(--font-sans)', cursor: 'pointer' }}>I'm willing to lend this book to fellow scholars</label>
          </div>
          {form.passItOn.willingToLend && (
            <input type="text" value={form.passItOn.contactMethod} onChange={(e) => setPassItOn('contactMethod', e.target.value)} placeholder="Your email or preferred contact method" style={inputSt} />
          )}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '0.875rem' }}>
          <button type="button" onClick={onCancel} style={{ flex: 1, padding: '0.875rem', borderRadius: '9999px', border: `1.5px solid ${t.cardBorder}`, backgroundColor: 'transparent', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: '0.8rem', color: t.textMuted }}>
            Cancel
          </button>
          <button type="submit" disabled={loading} style={{ flex: 2, padding: '0.875rem', borderRadius: '9999px', border: 'none', backgroundColor: loading ? 'rgba(90,35,50,.4)' : t.accentBg, color: t.accentText, cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '0.8rem', letterSpacing: '0.1em', textTransform: 'uppercase', transition: 'opacity .2s', border: `1.5px solid ${t.accentBorder}` }}>
            {loading ? 'Publishing…' : 'Publish Critique'}
          </button>
        </div>
      </form>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  ⑤ PREREQUISITE BOOK CARD
// ═══════════════════════════════════════════════════════════════════════════════
const PrereqCard = ({ book, t }) => {
  const [imgErr, setImgErr] = useState(false);
  const [hovered, setHovered] = useState(false);
  const hasUrl = book.coverUrl && book.coverUrl !== 'url_here' && !imgErr;
  return (
    <Link to={`/books/${book.id}`} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '1.25rem' }}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <div style={{ width: '56px', height: '76px', borderRadius: '6px', overflow: 'hidden', flexShrink: 0, background: getCoverGrad(book.category), boxShadow: hovered ? `0 6px 18px rgba(0,0,0,.25)` : '0 3px 10px rgba(0,0,0,.15)', transition: 'box-shadow .2s, opacity .2s', opacity: hovered ? 1 : 0.72 }}>
        {hasUrl && <img src={book.coverUrl} alt={book.title} onError={() => setImgErr(true)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
      </div>
      <div>
        <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '0.95rem', color: hovered ? t.accentBorder : t.textMain, lineHeight: 1.3, marginBottom: '0.25rem', transition: 'color .2s' }}>{book.title}</h4>
        <p style={{ fontSize: '0.65rem', color: t.textSubtle, fontFamily: 'var(--font-sans)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{book.author}</p>
      </div>
    </Link>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  ⑥ MAIN PAGE COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
const BookDetailsPage = () => {
  const { id }     = useParams();
  const { user }   = useContext(AuthContext);
  const navigate   = useNavigate();

  // ── Data state ───────────────────────────────────────────────────────────
  const [book,        setBook]        = useState(null);
  const [reviews,     setReviews]     = useState([]);
  const [prereqBooks, setPrereqBooks] = useState({});   // { bookId: bookObj }
  const [upvotedIds,  setUpvotedIds]  = useState(new Set());

  // ── Loading / error state ────────────────────────────────────────────────
  const [loadingBook,    setLoadingBook]    = useState(true);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [bookErr,        setBookErr]        = useState(null);
  const [reviewsErr,     setReviewsErr]     = useState(null);

  // ── UI state ─────────────────────────────────────────────────────────────
  const [showForm,      setShowForm]      = useState(false);
  const [animateBars,   setAnimateBars]   = useState(false);
  const [retryKey,      setRetryKey]      = useState(0);

  // ── Theme derivation ─────────────────────────────────────────────────────
  const themeClass = useMemo(() => book ? (CATEGORY_THEME_MAP[book.category] || '') : '', [book]);
  const t          = useMemo(() => THEME_TOKENS[themeClass] || THEME_TOKENS[''], [themeClass]);

  // ── Set body background to match theme (dark mode bleed prevention) ─────
  useEffect(() => {
    if (!book) return;
    document.body.style.backgroundColor = t.pageBg;
    document.body.style.color           = t.textMain;
    return () => {
      document.body.style.backgroundColor = '';
      document.body.style.color           = '';
    };
  }, [book, t]);

  // ── Trigger bar animation after book loads ────────────────────────────────
  useEffect(() => {
    if (book) { const timer = setTimeout(() => setAnimateBars(true), 400); return () => clearTimeout(timer); }
  }, [book]);

  // ── Fetch book ────────────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    setLoadingBook(true);
    setBookErr(null);
    fetch(`http://localhost:3001/books/${id}`)
      .then((r) => { if (r.status === 404) throw new Error('Book not found.'); if (!r.ok) throw new Error(`Server error ${r.status}`); return r.json(); })
      .then((d) => { if (!cancelled) setBook(d); })
      .catch((e) => { if (!cancelled) setBookErr(e.message.includes('fetch') ? 'Cannot reach json-server on port 3001.' : e.message); })
      .finally(() => { if (!cancelled) setLoadingBook(false); });
    return () => { cancelled = true; };
  }, [id, retryKey]);

  // ── Fetch reviews ────────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    setLoadingReviews(true);
    setReviewsErr(null);
    fetch(`http://localhost:3001/reviews?bookId=${id}`)
      .then((r) => { if (!r.ok) throw new Error(`Server error ${r.status}`); return r.json(); })
      .then((d) => { if (!cancelled) setReviews(d); })
      .catch((e) => { if (!cancelled) setReviewsErr(e.message.includes('fetch') ? 'Cannot reach json-server on port 3001.' : e.message); })
      .finally(() => { if (!cancelled) setLoadingReviews(false); });
    return () => { cancelled = true; };
  }, [id, retryKey]);

  // ── Derive unique prerequisite IDs from all reviews ───────────────────────
  const uniquePrereqIds = useMemo(() => {
    const ids = new Set();
    reviews.forEach((r) => (r.prerequisites || []).forEach((pid) => { if (pid !== Number(id)) ids.add(pid); }));
    return [...ids];
  }, [reviews, id]);

  // ── Fetch prerequisite books ──────────────────────────────────────────────
  useEffect(() => {
    if (!uniquePrereqIds.length) return;
    Promise.allSettled(
      uniquePrereqIds.map((pid) => fetch(`http://localhost:3001/books/${pid}`).then((r) => r.json()))
    ).then((results) => {
      const map = {};
      results.forEach((res, i) => { if (res.status === 'fulfilled' && res.value?.id) map[uniquePrereqIds[i]] = res.value; });
      setPrereqBooks(map);
    });
  }, [uniquePrereqIds]);

  // ── Aggregate knowledge ratings ───────────────────────────────────────────
  const aggregatedRating = useMemo(() => {
    if (!reviews.length) return { overall: 0, dimensions: {} };
    const sums = {}, counts = {};
    reviews.forEach((r) => {
      if (!r.knowledgeRating) return;
      Object.entries(r.knowledgeRating).forEach(([k, v]) => {
        if (typeof v !== 'number') return;
        sums[k]   = (sums[k]   || 0) + v;
        counts[k] = (counts[k] || 0) + 1;
      });
    });
    const dimensions = {};
    let totalSum = 0, totalCount = 0;
    Object.keys(sums).forEach((k) => {
      const avg = sums[k] / counts[k];
      dimensions[k] = avg;
      totalSum += sums[k]; totalCount += counts[k];
    });
    const overall = totalCount > 0 ? Math.round((totalSum / totalCount / 5) * 100) : 0;
    return { overall, dimensions };
  }, [reviews]);

  // ── Aggregate accessibility tags ──────────────────────────────────────────
  const aggregatedTags = useMemo(() => {
    const counts = {};
    reviews.forEach((r) => (r.accessibilityTags || []).forEach((tag) => { counts[tag] = (counts[tag] || 0) + 1; }));
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([tag, count]) => ({ tag, count }));
  }, [reviews]);

  // ── Upvote handler (optimistic PATCH) ────────────────────────────────────
  const handleUpvote = useCallback(async (reviewId, currentUpvotes) => {
    const prev = currentUpvotes;
    setUpvotedIds((s) => new Set([...s, reviewId]));
    setReviews((rs) => rs.map((r) => r.id === reviewId ? { ...r, upvotes: r.upvotes + 1 } : r));
    try {
      const res = await fetch(`http://localhost:3001/reviews/${reviewId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ upvotes: prev + 1 }),
      });
      if (!res.ok) throw new Error();
    } catch {
      // Rollback
      setUpvotedIds((s) => { const next = new Set(s); next.delete(reviewId); return next; });
      setReviews((rs) => rs.map((r) => r.id === reviewId ? { ...r, upvotes: prev } : r));
    }
  }, []);

  // ── Review submission handler ─────────────────────────────────────────────
  const handleReviewSuccess = useCallback((newReview) => {
    setReviews((prev) => [newReview, ...prev]);
    setShowForm(false);
  }, []);

  // ─────────────────────────────────────────────────────────────────────────
  //  RENDER: Loading skeleton
  // ─────────────────────────────────────────────────────────────────────────
  if (loadingBook) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#1A1A1A', padding: '8rem 2rem 4rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 3fr', gap: '5rem', marginBottom: '4rem' }}>
            <Shimmer h="480px" r="1rem" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', paddingTop: '2rem' }}>
              <Shimmer h="20px" w="120px" r="9999px" />
              <Shimmer h="80px" w="90%" r="8px" />
              <Shimmer h="28px" w="50%" r="8px" />
              <Shimmer h="56px" w="220px" r="9999px" />
            </div>
          </div>
        </div>
        <style>{`@keyframes bdShimmer { 0%{background-position:100% 0} 100%{background-position:-100% 0} }`}</style>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  //  RENDER: Error state
  // ─────────────────────────────────────────────────────────────────────────
  if (bookErr) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#D6CCD0', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', color: '#5a2332', marginBottom: '1rem' }}>Volume Not Found</h2>
          <p style={{ color: '#575757', marginBottom: '2rem', fontFamily: 'var(--font-sans)' }}>{bookErr}</p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => setRetryKey((k) => k + 1)} style={{ padding: '0.75rem 1.5rem', borderRadius: '9999px', background: '#5a2332', color: '#fff', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontWeight: 600 }}>Retry</button>
            <button onClick={() => navigate(-1)} style={{ padding: '0.75rem 1.5rem', borderRadius: '9999px', background: 'transparent', border: '1.5px solid rgba(90,35,50,.35)', color: '#5a2332', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontWeight: 600 }}>Go Back</button>
          </div>
        </div>
      </div>
    );
  }

  if (!book) return null;

  // ─────────────────────────────────────────────────────────────────────────
  //  RENDER: Full page
  // ─────────────────────────────────────────────────────────────────────────
  const prereqBooksList = uniquePrereqIds.map((pid) => prereqBooks[pid]).filter(Boolean);

  return (
    <div
      className={`book-details-container ${themeClass}`}
      style={{ minHeight: '100vh', backgroundColor: t.pageBg, color: t.textMain, transition: 'background-color .6s ease, color .6s ease' }}
    >
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '4rem 2rem 6rem' }}>

        {/* ════════════════════════════════════════════════════════════════════
            HERO: Cover + Title + Actions
        ════════════════════════════════════════════════════════════════════ */}
        <header style={{ display: 'grid', gridTemplateColumns: '2fr 3fr', gap: '5rem', alignItems: 'flex-start', marginBottom: '5rem' }}>

          {/* Left — Cover */}
          <div style={{ position: 'relative' }}>
            <div style={{ borderRadius: '1.25rem', overflow: 'hidden', aspectRatio: '3/4', boxShadow: t.isDark ? '0 32px 64px rgba(0,0,0,.6)' : '0 24px 56px rgba(31,26,29,.20)', transition: 'transform .5s ease' }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.02)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
            >
              <BookCover book={book} />
              <div style={{ position: 'absolute', inset: 0, background: t.heroOverlay, pointerEvents: 'none' }} />
            </div>
            {/* Engagement score badge */}
            <div style={{ position: 'absolute', top: '1.25rem', left: '1.25rem', backgroundColor: t.accentBg, color: t.accentText, border: `1px solid ${t.accentBorder}`, borderRadius: '9999px', padding: '0.35rem 0.9rem', fontSize: '0.62rem', fontWeight: 700, fontFamily: 'var(--font-sans)', letterSpacing: '0.12em', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" /></svg>
              Score: {book.engagementScore ?? 0}
            </div>
          </div>

          {/* Right — Info */}
          <div style={{ paddingTop: '1rem' }}>
            {/* Category pill */}
            <span style={{ display: 'inline-block', padding: '0.3rem 0.9rem', borderRadius: '0.375rem', backgroundColor: t.isDark ? 'rgba(139,0,0,0.15)' : t.accentBg, color: t.accentText, border: `1px solid ${t.accentBorder}`, fontSize: '0.6rem', fontWeight: 700, fontFamily: 'var(--font-sans)', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '1.75rem', display: 'block', width: 'fit-content' }}>
              {book.category}
            </span>

            {/* Title */}
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2.5rem, 5vw, 5rem)', fontWeight: 700, color: t.textMain, lineHeight: 1.05, letterSpacing: '-0.02em', fontStyle: 'italic', marginBottom: '1.5rem' }}>
              {book.title}
            </h1>

            {/* Author byline */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '3rem' }}>
              <div style={{ height: '1px', width: '48px', backgroundColor: t.accentBorder, flexShrink: 0 }} />
              <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.375rem', fontStyle: 'italic', color: t.textMuted }}>by {book.author}</p>
            </div>

            {/* Review count + aggregate star */}
            {!loadingReviews && reviews.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2.5rem', padding: '0.875rem 1.25rem', borderRadius: '0.75rem', backgroundColor: t.isDark ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.04)', border: `1px solid ${t.cardBorder}`, width: 'fit-content' }}>
                <StarDisplay value={aggregatedRating.overall / 20} t={t} size={18} />
                <span style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', color: t.textMain, fontWeight: 700 }}>{(aggregatedRating.overall / 20).toFixed(1)}</span>
                <span style={{ color: t.textSubtle, fontSize: '0.8rem', fontFamily: 'var(--font-sans)' }}>({reviews.length} {reviews.length === 1 ? 'critique' : 'critiques'})</span>
              </div>
            )}

            {/* Action buttons */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              {/* Pass It On — primary CTA */}
              {reviews.some((r) => r.passItOn?.willingToLend) && (
                <button
                  onClick={() => document.getElementById('reviews-section')?.scrollIntoView({ behavior: 'smooth' })}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', padding: '1.1rem 2rem', borderRadius: '9999px', backgroundColor: t.accentBg, color: t.accentText, border: `1.5px solid ${t.accentBorder}`, fontSize: '1rem', fontWeight: 600, fontFamily: 'var(--font-serif)', fontStyle: 'italic', cursor: 'pointer', boxShadow: `0 4px 20px ${t.isDark ? 'rgba(139,0,0,.4)' : 'rgba(0,0,0,.12)'}`, transition: 'transform .2s, box-shadow .2s' }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.04)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 19.5A2.5 2.5 0 016.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
                  </svg>
                  Pass It On
                </button>
              )}
              {/* Write a critique */}
              <button
                onClick={() => { if (!user) navigate('/login'); else { setShowForm(true); setTimeout(() => document.getElementById('review-form-anchor')?.scrollIntoView({ behavior: 'smooth' }), 50); } }}
                style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', padding: '1.1rem 2rem', borderRadius: '9999px', backgroundColor: t.isDark ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.05)', color: t.textMain, border: `1.5px solid ${t.isDark ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.12)'}`, fontSize: '1rem', fontWeight: 600, fontFamily: 'var(--font-serif)', fontStyle: 'italic', cursor: 'pointer', transition: 'background .2s' }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = t.isDark ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.08)')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = t.isDark ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.05)')}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
                {user ? 'Write a Critique' : 'Sign in to Review'}
              </button>
            </div>
          </div>
        </header>

        {/* ════════════════════════════════════════════════════════════════════
            BENTO GRID: Knowledge Rating + Accessibility Tags
        ════════════════════════════════════════════════════════════════════ */}
        <section style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '5rem' }}>

          {/* ── Left: Knowledge Rating card ─────────────────────────────── */}
          <div style={{ backgroundColor: t.cardBg, borderRadius: '1.25rem', padding: '2.5rem', border: `1px solid ${t.cardBorder}`, boxShadow: t.isDark ? '0 4px 24px rgba(0,0,0,.25)' : '0 4px 20px rgba(31,26,29,.05)', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <p style={{ fontSize: '0.62rem', fontWeight: 700, color: t.textSubtle, textTransform: 'uppercase', letterSpacing: '0.2em', fontFamily: 'var(--font-sans)', marginBottom: '1rem' }}>
                Knowledge Rating
              </p>
              {loadingReviews ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <Shimmer h="64px" w="140px" r="8px" /><Shimmer h="6px" r="9999px" />
                </div>
              ) : reviews.length === 0 ? (
                <p style={{ color: t.textSubtle, fontFamily: 'var(--font-sans)', fontSize: '0.875rem', fontStyle: 'italic' }}>No ratings yet — be the first to critique this volume.</p>
              ) : (
                <>
                  {/* Big overall number */}
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    <span style={{ fontFamily: 'var(--font-serif)', fontSize: '4.5rem', fontWeight: 700, color: t.textMain, lineHeight: 1 }}>
                      {aggregatedRating.overall}%
                    </span>
                    <span style={{ color: t.textSubtle, fontSize: '1.05rem', fontStyle: 'italic', fontFamily: 'var(--font-serif)', marginBottom: '0.75rem' }}>Curated Academic Value</span>
                  </div>
                  {/* Overall bar */}
                  <div style={{ width: '100%', height: '6px', backgroundColor: t.trackBg, borderRadius: '9999px', overflow: 'hidden', marginBottom: '2rem' }}>
                    <div style={{ height: '100%', width: animateBars ? `${aggregatedRating.overall}%` : '0%', backgroundColor: t.accentBorder, borderRadius: '9999px', transition: 'width 1.4s cubic-bezier(0.16,1,0.3,1)' }} />
                  </div>
                  {/* Per-dimension bars */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    {Object.entries(aggregatedRating.dimensions).map(([dim, val]) => (
                      <RatingBar key={dim} label={formatDimKey(dim)} value={val} t={t} animate={animateBars} />
                    ))}
                  </div>
                  {/* Review count footnote */}
                  <p style={{ fontSize: '0.65rem', color: t.textSubtle, fontFamily: 'var(--font-sans)', marginTop: '1rem', letterSpacing: '0.08em' }}>
                    Aggregated from {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
                  </p>
                </>
              )}
            </div>
          </div>

          {/* ── Right: Accessibility Tags card ──────────────────────────── */}
          <div style={{ backgroundColor: t.cardBg, borderRadius: '1.25rem', padding: '2.5rem', border: `1px solid ${t.cardBorder}`, boxShadow: t.isDark ? '0 4px 24px rgba(0,0,0,.25)' : '0 4px 20px rgba(31,26,29,.05)', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <p style={{ fontSize: '0.62rem', fontWeight: 700, color: t.textSubtle, textTransform: 'uppercase', letterSpacing: '0.2em', fontFamily: 'var(--font-sans)' }}>
              Accessibility Tags
            </p>

            {loadingReviews ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {[0, 1, 2].map((i) => <Shimmer key={i} h="48px" r="0.75rem" />)}
              </div>
            ) : aggregatedTags.length === 0 ? (
              <p style={{ color: t.textSubtle, fontFamily: 'var(--font-sans)', fontSize: '0.875rem', fontStyle: 'italic' }}>No accessibility tags yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                {aggregatedTags.map(({ tag, count }) => (
                  <div key={tag} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', backgroundColor: t.isDark ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.03)', borderRadius: '0.75rem', border: `1px solid ${t.cardBorder}` }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                      <TAG_ICON_SVG tag={tag} color={t.accentBorder} size={15} />
                      <span style={{ color: t.textMuted, fontSize: '0.85rem', fontFamily: 'var(--font-sans)' }}>{tag}</span>
                    </div>
                    <span style={{ fontSize: '0.65rem', fontWeight: 700, color: t.accentBorder, fontFamily: 'var(--font-sans)', backgroundColor: t.tagBg, padding: '0.15rem 0.5rem', borderRadius: '9999px' }}>×{count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════════════
            REVIEW FEED
        ════════════════════════════════════════════════════════════════════ */}
        <section id="reviews-section" style={{ marginBottom: '4rem' }}>

          {/* Section header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem' }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.5rem', fontStyle: 'italic', color: t.textMain }}>
              Scholarly Critiques
            </h2>
            {!loadingReviews && (
              <p style={{ fontSize: '0.62rem', fontWeight: 700, color: t.textSubtle, fontFamily: 'var(--font-sans)', textTransform: 'uppercase', letterSpacing: '0.2em' }}>
                {reviews.length} {reviews.length === 1 ? 'Review' : 'Reviews'}
              </p>
            )}
          </div>

          {reviewsErr && (
            <div style={{ marginBottom: '2rem' }}>
              <ErrorBanner msg={reviewsErr} onRetry={() => setRetryKey((k) => k + 1)} t={t} />
            </div>
          )}

          {loadingReviews ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
              {[0, 1].map((i) => (
                <div key={i} style={{ backgroundColor: t.cardBg, borderRadius: '1rem', padding: '2.5rem', border: `1px solid ${t.cardBorder}` }}>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <Shimmer w="48px" h="48px" r="9999px" /><div style={{ flex: 1 }}><Shimmer h="16px" mb=".5rem" /><Shimmer h="12px" w="60%" /></div>
                  </div>
                  <Shimmer h="14px" mb=".5rem" /><Shimmer h="14px" mb=".5rem" /><Shimmer h="14px" w="70%" />
                </div>
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem', backgroundColor: t.cardBg, borderRadius: '1.25rem', border: `1px solid ${t.cardBorder}` }}>
              <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.3rem', fontStyle: 'italic', color: t.textMain, marginBottom: '0.5rem' }}>The first critique awaits.</p>
              <p style={{ fontSize: '0.875rem', color: t.textSubtle, fontFamily: 'var(--font-sans)', marginBottom: '1.5rem' }}>No one has reviewed this volume yet. Be the inaugural scholar.</p>
              {user && !showForm && (
                <button onClick={() => { setShowForm(true); setTimeout(() => document.getElementById('review-form-anchor')?.scrollIntoView({ behavior: 'smooth' }), 50); }}
                  style={{ padding: '0.875rem 2rem', borderRadius: '9999px', backgroundColor: t.accentBg, color: t.accentText, border: `1.5px solid ${t.accentBorder}`, cursor: 'pointer', fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '0.8rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  Write First Critique
                </button>
              )}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '2rem' }}>
              {reviews.map((review) => (
                <ReviewCard key={review.id} review={review} t={t} onUpvote={handleUpvote} upvoted={upvotedIds.has(review.id)} />
              ))}
            </div>
          )}

          {/* ── Write Review Toggle / Form ──────────────────────────────── */}
          <div id="review-form-anchor" style={{ marginTop: '2.5rem' }}>
            {!showForm && !loadingReviews && reviews.length > 0 && (
              <div style={{ textAlign: 'center' }}>
                <button
                  onClick={() => { if (!user) navigate('/login'); else setShowForm(true); }}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.625rem', padding: '0.875rem 2.25rem', borderRadius: '9999px', backgroundColor: 'transparent', color: t.accentBorder, border: `2px solid ${t.accentBorder}`, cursor: 'pointer', fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '0.8rem', letterSpacing: '0.12em', textTransform: 'uppercase', transition: 'background .2s, color .2s' }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = t.accentBg; e.currentTarget.style.color = t.accentText; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = t.accentBorder; }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                  {user ? 'Add Your Critique' : 'Sign in to Critique'}
                </button>
              </div>
            )}

            {showForm && user && (
              <ReviewForm bookId={Number(id)} user={user} t={t} onSuccess={handleReviewSuccess} onCancel={() => setShowForm(false)} />
            )}
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════════════
            PREREQUISITES (Contextual Foundations)
        ════════════════════════════════════════════════════════════════════ */}
        {(prereqBooksList.length > 0 || uniquePrereqIds.length > 0) && (
          <section style={{ backgroundColor: t.cardBg, borderRadius: '1.25rem', padding: '3rem', borderLeft: `4px solid ${t.accentBorder}`, border: `1px solid ${t.cardBorder}`, boxShadow: t.isDark ? '0 4px 24px rgba(0,0,0,.25)' : '0 4px 20px rgba(31,26,29,.05)' }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', fontStyle: 'italic', color: t.textMain, marginBottom: '0.5rem' }}>
              Contextual Foundations
            </h2>
            <p style={{ fontSize: '0.78rem', color: t.textSubtle, fontFamily: 'var(--font-sans)', marginBottom: '2.5rem' }}>
              Volumes recommended by reviewers as helpful prerequisites for this book.
            </p>
            {prereqBooksList.length === 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {uniquePrereqIds.map((pid) => <Shimmer key={pid} h="56px" r="8px" />)}
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '2rem' }}>
                {prereqBooksList.map((preBook) => (
                  <PrereqCard key={preBook.id} book={preBook} t={t} />
                ))}
              </div>
            )}
          </section>
        )}

      </div>

      {/* ════════════════════════════════════════════════════════════════════
          FOOTER
      ════════════════════════════════════════════════════════════════════ */}
      <footer style={{ backgroundColor: t.isDark ? '#0d0d0d' : '#f5f5f4', padding: '3.5rem 2rem', marginTop: '4rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '2.5rem' }}>
          <div style={{ maxWidth: '22rem' }}>
            <div style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: '1.15rem', color: t.textMain, marginBottom: '0.75rem' }}>
              The Editorial Scholar.
            </div>
            <p style={{ fontSize: '0.875rem', color: t.textMuted, lineHeight: 1.7 }}>
              © 2024 The Editorial Scholar. Pass It On: Curating knowledge, one book at a time.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '4rem', flexWrap: 'wrap' }}>
            {[{ h: 'Platform', ls: ['Mission Statement', 'Academic Integrity'] }, { h: 'Explore', ls: ['Archive', 'Help Desk'] }].map(({ h, ls }) => (
              <div key={h}>
                <span style={{ display: 'block', fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.2em', color: t.textSubtle, marginBottom: '1rem' }}>{h}</span>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {ls.map((l) => (
                    <li key={l}><a href="#" style={{ fontSize: '0.875rem', color: t.textMuted, textDecoration: 'none', transition: 'color .2s' }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = t.textMain)}
                      onMouseLeave={(e) => (e.currentTarget.style.color = t.textMuted)}
                    >{l}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </footer>

      {/* Global keyframes */}
      <style>{`
        @keyframes bdShimmer { 0%{background-position:100% 0} 100%{background-position:-100% 0} }
        @keyframes fadeIn    { from{opacity:0;transform:translateY(4px)} to{opacity:1;transform:none} }
        @keyframes formSlideIn { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:none} }
        main div::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
};

export default BookDetailsPage;