import React, { useState, useEffect, useContext, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../App';

// ═══════════════════════════════════════════════════════════════════════════════
//  CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════

const AVAILABLE_TAGS = [
  'Easy to Read', 'Dense Vocabulary', 'Technical', 'Academic',
  'Rare', 'Beginner-Friendly', 'Jargon-Heavy', 'Illustrated',
  'Fast-Paced', 'Slow Burn',
];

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

// Maximum possible Euclidean distance on the 2-dimension (0–5) rating space
const MAX_RATING_DIST = Math.sqrt(5 ** 2 + 5 ** 2); // ≈ 7.07

// Score colour thresholds
const getScoreColor = (score) => {
  if (score >= 82) return '#2e7d32';   // rich green
  if (score >= 66) return '#558b2f';   // lime
  if (score >= 50) return '#a07020';   // amber
  if (score >= 35) return '#8a5a00';   // dark amber
  return '#847375';                    // muted grey
};

const getScoreLabel = (score) => {
  if (score >= 82) return 'Excellent Match';
  if (score >= 66) return 'Good Match';
  if (score >= 50) return 'Partial Match';
  if (score >= 35) return 'Weak Match';
  return 'Poor Match';
};

const SORT_MODES = [
  { key: 'match',      label: 'Best Match'    },
  { key: 'engagement', label: 'Engagement'    },
  { key: 'reviews',    label: 'Most Reviewed' },
];

// ═══════════════════════════════════════════════════════════════════════════════
//  PRIMITIVE COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════════

const Shimmer = ({ w = '100%', h = '20px', r = '8px' }) => (
  <div style={{ width: w, height: h, borderRadius: r, flexShrink: 0, background: 'linear-gradient(90deg,#1f1a1d 25%,#2d2629 50%,#1f1a1d 75%)', backgroundSize: '300% 100%', animation: 'oracleShimmer 1.6s ease-in-out infinite' }} />
);

const MiniCover = ({ book }) => {
  const [err, setErr] = useState(false);
  const hasUrl = book.coverUrl && book.coverUrl !== 'url_here' && !err;
  return (
    <div style={{ width: '80px', height: '116px', borderRadius: '8px', flexShrink: 0, overflow: 'hidden', background: getCoverGrad(book.category), display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', boxShadow: '0 4px 14px rgba(0,0,0,0.14)' }}>
      <div style={{ position: 'absolute', inset: 0, opacity: 0.08, backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 18px,rgba(255,255,255,.5) 18px,rgba(255,255,255,.5) 19px)' }} />
      {hasUrl
        ? <img src={book.coverUrl} alt={book.title} onError={() => setErr(true)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        : <span style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', color: 'rgba(255,255,255,.65)', fontSize: '2.25rem', zIndex: 1, userSelect: 'none' }}>{book.title?.[0]}</span>
      }
    </div>
  );
};

// ── MatchRing — SVG radial progress indicator ─────────────────────────────────
const MatchRing = ({ score, size = 70 }) => {
  const strokeW  = 6;
  const r        = (size / 2) - strokeW - 1;
  const circ     = 2 * Math.PI * r;
  const dash     = Math.max(0, (score / 100)) * circ;
  const color    = getScoreColor(score);
  const cx       = size / 2;
  const cy       = size / 2;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ flexShrink: 0 }}>
      {/* Track ring */}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(214,204,208,0.25)" strokeWidth={strokeW} />
      {/* Filled arc — starts from top (strokeDashoffset rotates 90deg CCW) */}
      <circle
        cx={cx} cy={cy} r={r}
        fill="none"
        stroke={color}
        strokeWidth={strokeW}
        strokeDasharray={`${dash} ${circ - dash}`}
        strokeDashoffset={circ * 0.25}
        strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 0.9s cubic-bezier(0.16,1,0.3,1), stroke 0.4s ease' }}
      />
      {/* Score number */}
      <text
        x={cx} y={cy + 4}
        textAnchor="middle"
        style={{ fontSize: '12px', fontWeight: 800, fill: color, fontFamily: 'var(--font-sans)', letterSpacing: '-0.02em' }}
      >
        {score}%
      </text>
    </svg>
  );
};

// ── DimBar — shows a book's actual value vs the user's target ─────────────────
//  The golden tick marker = target. The coloured fill = book's actual value.
// ── DimBar — shows a book's actual value vs the user's target ─────────────────
const DimBar = ({ label, bookVal, target }) => {
  const diff      = Math.abs(bookVal - target);
  const proximity = Math.max(0, 100 - (diff / 5) * 100);
  const barColor  = getScoreColor(proximity);
  const targetPct = (target / 5) * 100;
  const valuePct  = (bookVal / 5) * 100;

  return (
    <div style={{ marginBottom: '0.625rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
        <span style={{ fontSize: '0.58rem', color: '#A0A0A0', textTransform: 'uppercase', letterSpacing: '0.12em', fontFamily: 'var(--font-sans)', fontWeight: 600 }}>{label}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
          <span style={{ fontSize: '0.65rem', fontFamily: 'var(--font-sans)', fontWeight: 700, color: barColor }}>{bookVal.toFixed(1)}</span>
          <span style={{ fontSize: '0.58rem', color: '#6e6e6e', fontFamily: 'var(--font-sans)' }}>vs {target.toFixed(1)}</span>
        </div>
      </div>
      {/* Bar track */}
      <div style={{ position: 'relative', height: '5px', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: '9999px', overflow: 'visible' }}>
        {/* Book value fill */}
        <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${valuePct}%`, backgroundColor: barColor, borderRadius: '9999px', opacity: 0.85, transition: 'width 0.7s cubic-bezier(0.16,1,0.3,1)' }} />
        {/* Target position tick — gold diamond */}
        <div style={{ position: 'absolute', top: '50%', left: `${targetPct}%`, transform: 'translate(-50%, -50%) rotate(45deg)', width: '7px', height: '7px', backgroundColor: '#b9ab75', borderRadius: '1px', zIndex: 2, boxShadow: '0 1px 4px rgba(0,0,0,0.4)' }} />
      </div>
    </div>
  );
};

// ── OracleBookCard — a single result card ─────────────────────────────────────
const OracleBookCard = ({ book, targetAdvice, targetShift, selectedTags }) => {
  const [hovered, setHovered] = useState(false);
  const { matchScore, stats } = book;
  const hasData = matchScore !== null && stats;

  const matchedTags = useMemo(() =>
    selectedTags.filter(tag => stats?.tagCounts?.[tag] > 0),
    [selectedTags, stats]
  );

  return (
    <Link
      to={`/books/${book.id}`}
      style={{ textDecoration: 'none', color: 'inherit' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={{
        display: 'flex', gap: '1.25rem',
        backgroundColor: '#1A1A1A', // Dark Background
        borderRadius: '1rem',
        padding: '1.375rem',
        border: `1px solid ${hovered ? 'rgba(185,171,117,0.4)' : 'rgba(255,255,255,0.06)'}`, // Gold border on hover
        boxShadow: hovered ? '0 12px 32px rgba(0,0,0,0.6)' : '0 4px 12px rgba(0,0,0,0.2)', // Darker shadows
        transform: hovered ? 'translateY(-3px)' : 'none',
        transition: 'transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease',
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Left accent bar matching score colour */}
        {hasData && (
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '3px', backgroundColor: getScoreColor(matchScore), borderRadius: '3px 0 0 3px', transition: 'background-color 0.5s ease' }} />
        )}

        {/* Book cover */}
        <div style={{ paddingLeft: hasData ? '4px' : 0 }}>
          <MiniCover book={book} />
        </div>

        {/* Main info */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            {/* Category + Match ring row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
              <span style={{ display: 'inline-block', padding: '0.18rem 0.6rem', borderRadius: '9999px', backgroundColor: 'rgba(185,171,117,0.1)', color: '#b9ab75', border: '1px solid rgba(185,171,117,0.25)', fontSize: '0.55rem', fontWeight: 700, fontFamily: 'var(--font-sans)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                {book.category}
              </span>
              {hasData
                ? <MatchRing score={matchScore} size={64} />
                : (
                  <div style={{ width: '64px', height: '64px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '2px' }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#6e6e6e" strokeWidth="1.5" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>
                    <span style={{ fontSize: '0.52rem', color: '#6e6e6e', fontFamily: 'var(--font-sans)', textAlign: 'center', lineHeight: 1.2 }}>No data</span>
                  </div>
                )
              }
            </div>

            {/* Title */}
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.05rem', color: '#D6CCD0', lineHeight: 1.25, marginBottom: '0.25rem', paddingRight: '0.5rem' }}>
              {book.title}
            </h3>
            <p style={{ fontSize: '0.75rem', color: '#A0A0A0', fontFamily: 'var(--font-sans)', marginBottom: hasData ? '1rem' : '0' }}>
              {book.author}
            </p>
          </div>

          {/* Dimension proximity bars */}
          {hasData && stats.avgAdvice != null && stats.avgShift != null && (
            <div style={{ marginBottom: '0.75rem' }}>
              <DimBar label="Advice"        bookVal={stats.avgAdvice} target={targetAdvice} />
              <DimBar label="Perspective"   bookVal={stats.avgShift}  target={targetShift}  />
            </div>
          )}

          {/* Footer: matched tags + score label + review count */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem' }}>
            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
              {matchedTags.slice(0, 2).map(tag => (
                <span key={tag} style={{ padding: '0.18rem 0.55rem', borderRadius: '9999px', backgroundColor: 'rgba(185,171,117,0.15)', color: '#b9ab75', fontSize: '0.55rem', fontWeight: 700, fontFamily: 'var(--font-sans)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  ✓ {tag}
                </span>
              ))}
              {!hasData && (
                <span style={{ fontSize: '0.7rem', color: '#6e6e6e', fontStyle: 'italic', fontFamily: 'var(--font-sans)' }}>
                  No reviews yet
                </span>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {hasData && (
                <>
                  <span style={{ fontSize: '0.6rem', color: getScoreColor(matchScore), fontWeight: 700, fontFamily: 'var(--font-sans)', letterSpacing: '0.08em' }}>
                    {getScoreLabel(matchScore)}
                  </span>
                  <span style={{ fontSize: '0.58rem', color: '#6e6e6e', fontFamily: 'var(--font-sans)' }}>
                    · {stats.reviewCount} {stats.reviewCount === 1 ? 'review' : 'reviews'}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

// ── EmptyState ─────────────────────────────────────────────────────────────────
const EmptyState = ({ onReset }) => (
  <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '5rem 2rem', backgroundColor: '#1A1A1A', borderRadius: '1.25rem', border: '1px dashed rgba(255,255,255,0.1)' }}>
    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔮</div>
    <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontStyle: 'italic', color: '#b9ab75', marginBottom: '0.5rem' }}>
      The Oracle finds no matches.
    </h3>
    <p style={{ fontSize: '0.875rem', color: '#A0A0A0', fontFamily: 'var(--font-sans)', marginBottom: '2rem', maxWidth: '380px', margin: '0 auto 2rem', lineHeight: 1.6 }}>
      No books match your current filters. Try adjusting your target ratings or deselecting some tags.
    </p>
    <button onClick={onReset} style={{ padding: '0.75rem 2rem', borderRadius: '9999px', backgroundColor: '#b9ab75', color: '#111', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '0.78rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
      Reset Oracle
    </button>
  </div>
);

// ═══════════════════════════════════════════════════════════════════════════════
//  ARCHIVE ORACLE PAGE
// ═══════════════════════════════════════════════════════════════════════════════
const ArchiveOraclePage = () => {
  const { user } = useContext(AuthContext);

  // ── Server data ─────────────────────────────────────────────────────────────
  const [allBooks,   setAllBooks]   = useState([]);
  const [allReviews, setAllReviews] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);
  const [retryKey,   setRetryKey]   = useState(0);

  // ── Oracle controls ─────────────────────────────────────────────────────────
  const [targetAdvice, setTargetAdvice] = useState(3.5);   // 0–5
  const [targetShift,  setTargetShift]  = useState(3.5);   // 0–5
  const [selectedTags, setSelectedTags] = useState([]);
  const [sortMode,     setSortMode]     = useState('match');
  const [hideUnrated,  setHideUnrated]  = useState(false);

  // ── Fetch books + reviews in parallel ───────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([
      fetch('http://localhost:3001/books').then((r) => { if (!r.ok) throw new Error(`Books: server error ${r.status}`); return r.json(); }),
      fetch('http://localhost:3001/reviews').then((r) => { if (!r.ok) throw new Error(`Reviews: server error ${r.status}`); return r.json(); }),
    ])
      .then(([books, reviews]) => {
        if (cancelled) return;
        setAllBooks(books);
        setAllReviews(reviews);
      })
      .catch((e) => {
        if (!cancelled) setError(
          e.message.includes('fetch') ? 'Cannot reach json-server on port 3001. Make sure it is running.' : e.message
        );
      })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [retryKey]);

  // ── Aggregate review data per book ──────────────────────────────────────────
  //    Output: { [bookId]: { avgAdvice, avgShift, tagCounts, reviewCount, avgDims } }
  const bookStats = useMemo(() => {
    const stats = {};

    allReviews.forEach(({ bookId, knowledgeRating, accessibilityTags = [] }) => {
      if (!stats[bookId]) {
        stats[bookId] = { dims: {}, tagCounts: {}, reviewCount: 0 };
      }
      stats[bookId].reviewCount++;

      // Accumulate each rating dimension
      if (knowledgeRating) {
        Object.entries(knowledgeRating).forEach(([dim, val]) => {
          if (typeof val !== 'number') return;
          if (!stats[bookId].dims[dim]) stats[bookId].dims[dim] = { sum: 0, count: 0 };
          stats[bookId].dims[dim].sum   += val;
          stats[bookId].dims[dim].count += 1;
        });
      }

      // Accumulate accessibility tags
      accessibilityTags.forEach((tag) => {
        stats[bookId].tagCounts[tag] = (stats[bookId].tagCounts[tag] || 0) + 1;
      });
    });

    // Finalise: compute averages
    Object.keys(stats).forEach((id) => {
      const { dims } = stats[id];
      stats[id].avgDims   = Object.fromEntries(Object.entries(dims).map(([k, { sum, count }]) => [k, sum / count]));
      stats[id].avgAdvice = stats[id].avgDims.actionableAdvice ?? null;
      stats[id].avgShift  = stats[id].avgDims.perspectiveShift  ?? null;
    });

    return stats;
  }, [allReviews]);

  // ── Score every book against current Oracle settings ────────────────────────
  const scoredBooks = useMemo(() => {
    return allBooks.map((book) => {
      const stats = bookStats[book.id];

      // Book has no reviews — can't compute a match score
      if (!stats || stats.reviewCount === 0 || stats.avgAdvice == null || stats.avgShift == null) {
        return { ...book, matchScore: null, stats: stats ?? null };
      }

      // ① Rating proximity (70% weight)
      //    Euclidean distance in the 2D advice × shift space, normalised to 0–100
      const adviceDiff  = stats.avgAdvice - targetAdvice;
      const shiftDiff   = stats.avgShift  - targetShift;
      const dist        = Math.sqrt(adviceDiff ** 2 + shiftDiff ** 2);
      const ratingScore = Math.max(0, (1 - dist / MAX_RATING_DIST) * 100);

      // ② Tag match (30% weight)
      //    Fraction of user-selected tags that appear in the book's aggregated reviews
      let tagScore = 100; // full credit when no tags are selected
      if (selectedTags.length > 0) {
        const matched = selectedTags.filter((tag) => (stats.tagCounts[tag] ?? 0) > 0).length;
        tagScore = (matched / selectedTags.length) * 100;
      }

      const finalScore = Math.round(ratingScore * 0.70 + tagScore * 0.30);

      return { ...book, matchScore: finalScore, stats };
    });
  }, [allBooks, bookStats, targetAdvice, targetShift, selectedTags]);

  // ── Apply sort + optional "hide unrated" filter ────────────────────────────
  const displayBooks = useMemo(() => {
    let list = [...scoredBooks];

    // If tags are selected, surface only books that have ≥1 matching tag
    if (selectedTags.length > 0) {
      list = list.filter((b) =>
        b.stats && selectedTags.some((tag) => (b.stats.tagCounts[tag] ?? 0) > 0)
      );
    }

    if (hideUnrated) {
      list = list.filter((b) => b.matchScore !== null);
    }

    list.sort((a, b) => {
      if (sortMode === 'engagement') return (b.engagementScore ?? 0) - (a.engagementScore ?? 0);
      if (sortMode === 'reviews')    return (b.stats?.reviewCount ?? 0) - (a.stats?.reviewCount ?? 0);
      // Default: best match — books with no data always go last
      const sa = a.matchScore ?? -1;
      const sb = b.matchScore ?? -1;
      return sb - sa;
    });

    return list;
  }, [scoredBooks, sortMode, selectedTags, hideUnrated]);

  // ── Controls ────────────────────────────────────────────────────────────────
  const toggleTag = useCallback((tag) => {
    setSelectedTags((prev) => prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]);
  }, []);

  const resetOracle = useCallback(() => {
    setTargetAdvice(3.5);
    setTargetShift(3.5);
    setSelectedTags([]);
    setSortMode('match');
    setHideUnrated(false);
  }, []);

  // ── Derived UI values ───────────────────────────────────────────────────────
  const ratedCount   = displayBooks.filter((b) => b.matchScore !== null).length;
  const topMatch     = displayBooks.find((b) => b.matchScore !== null);
  const avgScore     = ratedCount > 0
    ? Math.round(displayBooks.filter((b) => b.matchScore !== null).reduce((s, b) => s + b.matchScore, 0) / ratedCount)
    : 0;

  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#fff7f9' }}>

      {/* ═══════════════════════════════════════════════════════════════════════
          HERO HEADER — dark, editorial, atmospheric
      ═══════════════════════════════════════════════════════════════════════ */}
      <header style={{ backgroundColor: '#0f0e0e', padding: '4.5rem 2rem 4rem', position: 'relative', overflow: 'hidden' }}>
        {/* Decorative constellation SVG */}
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.06, pointerEvents: 'none' }} viewBox="0 0 1200 280" preserveAspectRatio="xMidYMid slice">
          {/* Nodes */}
          {[[120,60],[340,140],[580,80],[820,180],[1050,90],[200,220],[700,230],[960,200],[150,150],[460,190],[680,50],[900,130]].map(([cx,cy],i) => (
            <circle key={i} cx={cx} cy={cy} r="3" fill="#b9ab75" />
          ))}
          {/* Connections */}
          {[[120,60,340,140],[340,140,580,80],[580,80,820,180],[820,180,1050,90],[200,220,460,190],[460,190,700,230],[700,230,960,200],[340,140,200,220],[580,80,460,190],[820,180,700,230],[1050,90,960,200],[150,150,340,140],[150,150,200,220]].map(([x1,y1,x2,y2],i) => (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#b9ab75" strokeWidth="0.75" />
          ))}
        </svg>

        <div style={{ maxWidth: '1200px', margin: '0 auto', position: 'relative', zIndex: 1, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {/* Eyebrow */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div style={{ height: '1px', width: '40px', backgroundColor: '#b9ab75' }} />
            <span style={{ fontSize: '0.6rem', fontWeight: 700, fontFamily: 'var(--font-sans)', letterSpacing: '0.25em', textTransform: 'uppercase', color: '#b9ab75' }}>
              AI Recommendation Engine
            </span>
            <div style={{ height: '1px', width: '40px', backgroundColor: '#b9ab75' }} />
          </div>

          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2.5rem, 5vw, 4.5rem)', fontWeight: 700, fontStyle: 'italic', color: '#FFFFFF', lineHeight: 1.05, marginBottom: '1.25rem', letterSpacing: '-0.02em' }}>
            The Archive Oracle
          </h1>

          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '1rem', color: '#A0A0A0', lineHeight: 1.75, maxWidth: '560px', marginBottom: '3rem' }}>
            Calibrate your intellectual appetite. The Oracle analyses aggregate review data across{' '}
            <strong style={{ color: '#D6CCD0', fontWeight: 600 }}>{allBooks.length} volumes</strong> to surface your closest mathematical matches.
          </p>

          {/* Live stats row */}
          {!loading && !error && (
            <div style={{ display: 'flex', gap: '3.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              {[
                { label: 'Volumes Analysed', value: allBooks.length },
                { label: 'Reviews Processed', value: allReviews.length },
                { label: 'Top Match Score',   value: topMatch ? `${topMatch.matchScore}%` : '—' },
                { label: 'Avg Match Quality', value: ratedCount ? `${avgScore}%` : '—' },
              ].map(({ label, value }) => (
                <div key={label}>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', fontWeight: 700, color: '#b9ab75', lineHeight: 1 }}>{value}</div>
                  <div style={{ fontSize: '0.6rem', fontFamily: 'var(--font-sans)', color: '#6e6e6e', textTransform: 'uppercase', letterSpacing: '0.15em', marginTop: '0.4rem' }}>{label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* ═══════════════════════════════════════════════════════════════════════
          TWO-COLUMN BODY
      ═══════════════════════════════════════════════════════════════════════ */}
      <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', minHeight: 'calc(100vh - 300px)', alignItems: 'start' }}>

        {/* ══ LEFT: CONTROL PANEL (sticky) ═══════════════════════════════════ */}
        <aside style={{
          backgroundColor: '#111111',
          position: 'sticky',
          top: '72px',
          height: 'calc(100vh - 72px)',
          overflowY: 'auto',
          padding: '2.5rem 1.75rem',
          borderRight: '1px solid rgba(255,255,255,0.04)',
          scrollbarWidth: 'thin',
          scrollbarColor: '#333 transparent',
        }}>
          {/* Panel title */}
          <div style={{ marginBottom: '2.5rem' }}>
            <p style={{ fontSize: '0.6rem', fontWeight: 700, fontFamily: 'var(--font-sans)', letterSpacing: '0.25em', textTransform: 'uppercase', color: '#b9ab75', marginBottom: '0.5rem' }}>Calibrate</p>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', fontStyle: 'italic', color: '#D6CCD0', lineHeight: 1.2 }}>
              Set Your Intellectual Targets
            </h2>
          </div>

          {/* ── Sliders ───────────────────────────────────────────────────── */}
          <div style={{ marginBottom: '2.5rem' }}>
            <p style={{ fontSize: '0.58rem', fontWeight: 700, fontFamily: 'var(--font-sans)', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#6e6e6e', marginBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '0.75rem' }}>
              Rating Targets
            </p>

            {/* Slider: Actionable Advice */}
            <div style={{ marginBottom: '2.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <label style={{ fontSize: '0.78rem', fontFamily: 'var(--font-sans)', color: '#D6CCD0', fontWeight: 500 }}>
                  Actionable Advice
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <span style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', fontWeight: 700, color: '#b9ab75', lineHeight: 1 }}>{targetAdvice.toFixed(1)}</span>
                  <span style={{ fontSize: '0.65rem', color: '#6e6e6e', fontFamily: 'var(--font-sans)' }}>/5</span>
                </div>
              </div>
              <input
                type="range" min="0" max="5" step="0.1"
                value={targetAdvice}
                onChange={(e) => setTargetAdvice(Number(e.target.value))}
                className="oracle-range"
                style={{ '--pct': `${(targetAdvice / 5) * 100}%` }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
                <span style={{ fontSize: '0.55rem', color: '#4a4a4a', fontFamily: 'var(--font-sans)' }}>Theoretical</span>
                <span style={{ fontSize: '0.55rem', color: '#4a4a4a', fontFamily: 'var(--font-sans)' }}>Highly Practical</span>
              </div>
            </div>

            {/* Slider: Perspective Shift */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <label style={{ fontSize: '0.78rem', fontFamily: 'var(--font-sans)', color: '#D6CCD0', fontWeight: 500 }}>
                  Perspective Shift
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <span style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', fontWeight: 700, color: '#b9ab75', lineHeight: 1 }}>{targetShift.toFixed(1)}</span>
                  <span style={{ fontSize: '0.65rem', color: '#6e6e6e', fontFamily: 'var(--font-sans)' }}>/5</span>
                </div>
              </div>
              <input
                type="range" min="0" max="5" step="0.1"
                value={targetShift}
                onChange={(e) => setTargetShift(Number(e.target.value))}
                className="oracle-range"
                style={{ '--pct': `${(targetShift / 5) * 100}%` }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
                <span style={{ fontSize: '0.55rem', color: '#4a4a4a', fontFamily: 'var(--font-sans)' }}>Confirming</span>
                <span style={{ fontSize: '0.55rem', color: '#4a4a4a', fontFamily: 'var(--font-sans)' }}>Mind-Expanding</span>
              </div>
            </div>
          </div>

          {/* ── Tag Toggles ───────────────────────────────────────────────── */}
          <div style={{ marginBottom: '2.5rem' }}>
            <p style={{ fontSize: '0.58rem', fontWeight: 700, fontFamily: 'var(--font-sans)', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#6e6e6e', marginBottom: '1.25rem', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '0.75rem' }}>
              Content Filters{selectedTags.length > 0 && ` · ${selectedTags.length} active`}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {AVAILABLE_TAGS.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    style={{
                      padding: '0.4rem 0.85rem',
                      borderRadius: '9999px',
                      border: `1.5px solid ${active ? '#b9ab75' : 'rgba(255,255,255,0.1)'}`,
                      backgroundColor: active ? 'rgba(185,171,117,0.18)' : 'rgba(255,255,255,0.03)',
                      color: active ? '#b9ab75' : '#6e6e6e',
                      fontSize: '0.68rem',
                      fontWeight: active ? 700 : 400,
                      fontFamily: 'var(--font-sans)',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      letterSpacing: '0.03em',
                    }}
                  >
                    {active && '✓ '}{tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Sort Mode ────────────────────────────────────────────────── */}
          <div style={{ marginBottom: '2.5rem' }}>
            <p style={{ fontSize: '0.58rem', fontWeight: 700, fontFamily: 'var(--font-sans)', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#6e6e6e', marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '0.75rem' }}>
              Sort Results
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {SORT_MODES.map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setSortMode(key)}
                  style={{
                    padding: '0.625rem 1rem',
                    borderRadius: '0.625rem',
                    border: `1px solid ${sortMode === key ? '#b9ab75' : 'rgba(255,255,255,0.06)'}`,
                    backgroundColor: sortMode === key ? 'rgba(185,171,117,0.12)' : 'transparent',
                    color: sortMode === key ? '#b9ab75' : '#6e6e6e',
                    fontSize: '0.78rem',
                    fontFamily: 'var(--font-sans)',
                    fontWeight: sortMode === key ? 700 : 400,
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: sortMode === key ? '#b9ab75' : 'transparent', border: `1px solid ${sortMode === key ? '#b9ab75' : '#4a4a4a'}`, flexShrink: 0, transition: 'all 0.2s' }} />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* ── Toggles ──────────────────────────────────────────────────── */}
          <div style={{ marginBottom: '2rem' }}>
            <button
              onClick={() => setHideUnrated((v) => !v)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '100%', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
            >
              <div style={{ width: '32px', height: '18px', borderRadius: '9999px', backgroundColor: hideUnrated ? '#b9ab75' : 'rgba(255,255,255,0.1)', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}>
                <div style={{ position: 'absolute', top: '2px', left: hideUnrated ? '16px' : '2px', width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#fff', transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.3)' }} />
              </div>
              <span style={{ fontSize: '0.75rem', color: '#A0A0A0', fontFamily: 'var(--font-sans)' }}>Hide unreviewed books</span>
            </button>
          </div>

          {/* ── Reset ────────────────────────────────────────────────────── */}
          <button
            onClick={resetOracle}
            style={{ width: '100%', padding: '0.875rem', borderRadius: '9999px', border: '1.5px solid rgba(185,171,117,0.3)', backgroundColor: 'transparent', color: '#b9ab75', fontSize: '0.72rem', fontWeight: 700, fontFamily: 'var(--font-sans)', letterSpacing: '0.12em', textTransform: 'uppercase', cursor: 'pointer', transition: 'background 0.2s, border-color 0.2s' }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(185,171,117,0.1)'; e.currentTarget.style.borderColor = '#b9ab75'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.borderColor = 'rgba(185,171,117,0.3)'; }}
          >
            ↺ Reset Oracle
          </button>
        </aside>

        {/* ══ RIGHT: RESULTS ════════════════════════════════════════════════ */}
        <main style={{ padding: '2.5rem 2rem', backgroundColor: '#111111' }}>

          {/* Results bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', color: '#5a2332', margin: 0, lineHeight: 1.2 }}>
                {loading ? 'Consulting the Oracle…' : `${displayBooks.length} ${displayBooks.length === 1 ? 'volume' : 'volumes'} found`}
              </h2>
              {!loading && !error && (
                <p style={{ fontSize: '0.7rem', color: '#847375', fontFamily: 'var(--font-sans)', marginTop: '0.3rem' }}>
                  {ratedCount > 0 ? `${ratedCount} scored · Avg match ${avgScore}%` : 'No scored books yet — add reviews to books'}
                </p>
              )}
            </div>
            {/* Score legend */}
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
              {[['#2e7d32','≥80%'], ['#a07020','≥50%'], ['#847375','<50%']].map(([color, label]) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: color }} />
                  <span style={{ fontSize: '0.6rem', color: '#847375', fontFamily: 'var(--font-sans)', letterSpacing: '0.06em' }}>{label}</span>
                </div>
              ))}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <div style={{ width: '8px', height: '8px', transform: 'rotate(45deg)', backgroundColor: '#b9ab75' }} />
                <span style={{ fontSize: '0.6rem', color: '#847375', fontFamily: 'var(--font-sans)', letterSpacing: '0.06em' }}>Your target</span>
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div style={{ padding: '1.25rem 1.5rem', backgroundColor: '#ffdad6', borderRadius: '0.875rem', color: '#93000a', fontFamily: 'var(--font-sans)', fontSize: '0.875rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
              <span>⚠ {error}</span>
              <button onClick={() => setRetryKey((k) => k + 1)} style={{ background: '#5a2332', color: '#fff', border: 'none', padding: '0.4rem 1rem', borderRadius: '9999px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600, fontFamily: 'var(--font-sans)', whiteSpace: 'nowrap' }}>Retry</button>
            </div>
          )}

          {/* Loading skeleton grid */}
          {loading && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '1.25rem' }}>
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} style={{ backgroundColor: '#fff', borderRadius: '1rem', padding: '1.375rem', display: 'flex', gap: '1.25rem', border: '1px solid rgba(214,204,208,0.4)' }}>
                  <Shimmer w="80px" h="116px" r="8px" />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Shimmer w="80px" h="18px" r="9999px" />
                      <Shimmer w="64px" h="64px" r="50%" />
                    </div>
                    <Shimmer h="20px" w="75%" />
                    <Shimmer h="14px" w="50%" />
                    <Shimmer h="5px" r="9999px" />
                    <Shimmer h="5px" r="9999px" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && displayBooks.length === 0 && (
            <EmptyState onReset={resetOracle} />
          )}

          {/* Results grid */}
          {!loading && !error && displayBooks.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '1.25rem' }}>
              {displayBooks.map((book) => (
                <OracleBookCard
                  key={book.id}
                  book={book}
                  targetAdvice={targetAdvice}
                  targetShift={targetShift}
                  selectedTags={selectedTags}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          GLOBAL STYLES — slider + shimmer
      ═══════════════════════════════════════════════════════════════════════ */}
      <style>{`
        /* Custom Oracle slider ─────────────────────────────────────────────── */
        .oracle-range {
          -webkit-appearance: none;
          appearance: none;
          width: 100%;
          height: 6px;
          border-radius: 9999px;
          outline: none;
          cursor: pointer;
          background: linear-gradient(
            to right,
            #b9ab75 0%,
            #b9ab75 var(--pct, 70%),
            rgba(255,255,255,0.08) var(--pct, 70%),
            rgba(255,255,255,0.08) 100%
          );
        }
        .oracle-range::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 20px; height: 20px;
          border-radius: 50%;
          background: linear-gradient(135deg, #b9ab75, #695e2f);
          border: 2.5px solid #111111;
          box-shadow: 0 0 0 3px rgba(185,171,117,0.25), 0 2px 10px rgba(0,0,0,0.4);
          cursor: grab;
          transition: transform 0.15s, box-shadow 0.15s;
        }
        .oracle-range::-webkit-slider-thumb:active {
          transform: scale(1.2);
          box-shadow: 0 0 0 5px rgba(185,171,117,0.3), 0 4px 16px rgba(0,0,0,0.5);
          cursor: grabbing;
        }
        .oracle-range::-moz-range-thumb {
          width: 20px; height: 20px;
          border-radius: 50%;
          background: linear-gradient(135deg, #b9ab75, #695e2f);
          border: 2.5px solid #111111;
          cursor: grab;
        }
        .oracle-range::-moz-range-track {
          background: transparent;
          height: 6px;
        }

        /* Shimmer animation ───────────────────────────────────────────────── */
        @keyframes oracleShimmer {
          0%   { background-position: 100% 0; }
          100% { background-position: -100% 0; }
        }

        /* Hide scrollbar on aside */
        aside::-webkit-scrollbar { width: 4px; }
        aside::-webkit-scrollbar-track { background: transparent; }
        aside::-webkit-scrollbar-thumb { background: #333; border-radius: 2px; }
      `}</style>
    </div>
  );
};

export default ArchiveOraclePage;
