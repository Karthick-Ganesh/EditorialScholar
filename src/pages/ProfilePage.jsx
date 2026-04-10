import React, { useState, useEffect, useContext, useCallback } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { AuthContext } from '../App';

// ─────────────────────────────────────────────────────────────────────────────
//  Helpers
// ─────────────────────────────────────────────────────────────────────────────
const GRADIENTS = {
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
const getGrad = (cat) => GRADIENTS[cat] || 'linear-gradient(145deg,#5a2332,#763948)';

const avgRating = (knowledgeRating) => {
  if (!knowledgeRating) return 0;
  const vals = Object.values(knowledgeRating).filter((v) => typeof v === 'number');
  if (!vals.length) return 0;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
};

const relativeDate = (iso) => {
  if (!iso) return '';
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'today';
  if (days === 1) return '1 day ago';
  if (days < 7)  return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} week${Math.floor(days / 7) > 1 ? 's' : ''} ago`;
  return `${Math.floor(days / 30)} month${Math.floor(days / 30) > 1 ? 's' : ''} ago`;
};

const CATEGORIES = [
  'Educational', 'Science', 'Technology', 'History', 'Fiction',
  'Fantasy', 'Adventure', 'Crime', 'Thriller', 'Devotional',
  'Motivational', 'Romantic', 'Poetry', 'Soul Soothing', 'Comedy',
];

// ─────────────────────────────────────────────────────────────────────────────
//  Components (StarRating, MiniCover, Shimmer, StatCard, AddBookModal, ReviewCard, AddedBookCard)
// ─────────────────────────────────────────────────────────────────────────────
const StarRating = ({ value }) => {
  const full  = Math.floor(value);
  const half  = value - full >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);
  return (
    <div style={{ display: 'flex', gap: '2px' }}>
      {Array.from({ length: full  }).map((_, i) => <Star key={`f${i}`} fill="#b9ab75" />)}
      {half && <Star key="h" fill="#b9ab75" half />}
      {Array.from({ length: empty }).map((_, i) => <Star key={`e${i}`} fill="none" />)}
    </div>
  );
};
const Star = ({ fill, half }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
    <defs>
      {half && (
        <linearGradient id="half-grad">
          <stop offset="50%" stopColor="#b9ab75" /><stop offset="50%" stopColor="none" />
        </linearGradient>
      )}
    </defs>
    <polygon
      points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
      fill={half ? 'url(#half-grad)' : fill}
      stroke="#b9ab75" strokeWidth="1.5" strokeLinejoin="round"
    />
  </svg>
);

const MiniCover = ({ book, width = '110px', height = '160px', radius = '8px' }) => {
  const [err, setErr] = useState(false);
  const hasUrl = book?.coverUrl && book.coverUrl !== 'url_here' && !err;
  return (
    <div style={{ width, height, borderRadius: radius, overflow: 'hidden', flexShrink: 0, background: getGrad(book?.category), display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
      {!hasUrl && <div style={{ position: 'absolute', inset: 0, opacity: 0.08, backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 18px,rgba(255,255,255,.5) 18px,rgba(255,255,255,.5) 19px)' }} />}
      {hasUrl
        ? <img src={book.coverUrl} alt={book.title} onError={() => setErr(true)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        : <span style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', color: 'rgba(255,255,255,.65)', fontSize: '2rem', zIndex: 1, userSelect: 'none' }}>{book?.title?.[0]}</span>
      }
    </div>
  );
};

const Shimmer = ({ w = '100%', h = '20px', r = '6px', mb = '0' }) => (
  <div style={{ width: w, height: h, borderRadius: r, marginBottom: mb, background: 'linear-gradient(90deg,#f0e5e9 25%,#faf0f3 50%,#f0e5e9 75%)', backgroundSize: '300% 100%', animation: 'shimmer 1.6s ease-in-out infinite', flexShrink: 0 }} />
);

const StatCard = ({ value, label, loading }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ backgroundColor: '#fcf1f5', padding: '2rem', borderRadius: '0.875rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: '1 1 0', transform: hovered ? 'translateY(-4px)' : 'none', transition: 'transform .28s ease', boxShadow: hovered ? '0 8px 24px rgba(90,35,50,.10)' : '0 2px 8px rgba(90,35,50,.04)' }}
    >
      {loading
        ? <><Shimmer h="42px" w="60px" /><Shimmer h="12px" w="80%" /></>
        : <>
            <span style={{ fontFamily: 'var(--font-serif)', fontSize: '2.75rem', fontWeight: 700, color: '#5a2332', lineHeight: 1 }}>{String(value).padStart(2, '0')}</span>
            <span style={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.18em', color: '#847375', fontFamily: 'var(--font-sans)' }}>{label}</span>
          </>
      }
    </div>
  );
};

const EMPTY_BOOK = { title: '', author: '', category: 'Educational', coverUrl: '' };

const AddBookModal = ({ userId, onClose, onAdded }) => {
  const [form,    setForm]    = useState(EMPTY_BOOK);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.author.trim()) { setError('Title and Author are required.'); return; }
    setLoading(true);
    setError('');
    try {
      const newBook = { ...form, title: form.title.trim(), author: form.author.trim(), engagementScore: 0, userId };
      const res = await fetch('http://localhost:3001/books', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newBook) });
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const created = await res.json();
      onAdded(created);
      onClose();
    } catch (err) {
      setError(err.message.includes('fetch') ? 'Cannot reach json-server on port 3001.' : err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = { width: '100%', padding: '0.75rem 1rem', borderRadius: '0.625rem', border: '1.5px solid rgba(215,193,196,.4)', backgroundColor: '#fcf1f5', color: '#1f1a1d', fontFamily: 'var(--font-sans)', fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' };
  const labelStyle = { display: 'block', fontSize: '0.6rem', fontWeight: 700, color: '#524345', textTransform: 'uppercase', letterSpacing: '0.18em', marginBottom: '0.4rem' };

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(31,26,29,.45)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
    >
      <div style={{ backgroundColor: '#fff', borderRadius: '1.5rem', padding: '2.5rem', width: '100%', maxWidth: '480px', boxShadow: '0 24px 64px rgba(31,26,29,.15)', animation: 'modalIn .3s ease' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', color: '#5a2332', margin: 0 }}>Add a New Volume</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#847375', fontSize: '1.5rem', lineHeight: 1, padding: '0.25rem' }}>×</button>
        </div>

        {error && <div style={{ padding: '.75rem 1rem', backgroundColor: '#ffdad6', borderRadius: '.625rem', color: '#93000a', fontSize: '.8125rem', marginBottom: '1.25rem' }}>⚠ {error}</div>}

        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <div>
            <label style={labelStyle}>Book Title *</label>
            <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. Clean Code" required style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Author *</label>
            <input name="author" value={form.author} onChange={handleChange} placeholder="e.g. Robert C. Martin" required style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Category</label>
            <select name="category" value={form.category} onChange={handleChange} style={{ ...inputStyle, cursor: 'pointer' }}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Cover Image URL <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0, color: '#b0a0a4' }}>(optional)</span></label>
            <input name="coverUrl" value={form.coverUrl} onChange={handleChange} placeholder="https://..." style={inputStyle} />
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: '0.875rem', borderRadius: '9999px', border: '1.5px solid rgba(215,193,196,.5)', backgroundColor: 'transparent', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: '0.8rem', color: '#524345' }}>
              Cancel
            </button>
            <button type="submit" disabled={loading} style={{ flex: 2, padding: '0.875rem', borderRadius: '9999px', border: 'none', background: loading ? 'rgba(90,35,50,.45)' : 'linear-gradient(135deg,#5a2332,#763948)', color: '#fff', cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '0.8rem', letterSpacing: '0.1em', textTransform: 'uppercase', transition: 'opacity .2s' }}>
              {loading ? 'Adding…' : 'Add to Archive'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const ReviewCard = ({ review, bookTitle, onDelete }) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting,      setDeleting]      = useState(false);
  const rating = avgRating(review.knowledgeRating);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`http://localhost:3001/reviews/${review.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      onDelete(review.id);
    } catch (err) {
      alert('Failed to delete review: ' + err.message);
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <article className="review-card" style={{ marginBottom: '1.5rem', position: 'relative', transition: 'box-shadow .2s' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
        <div>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', color: '#1f1a1d', fontStyle: 'italic', marginBottom: '0.3rem' }}>
            {review.content.split(' ').slice(0, 5).join(' ')}…
          </h3>
          {bookTitle && (
            <p style={{ fontSize: '0.62rem', fontWeight: 700, color: '#4e6261', fontFamily: 'var(--font-sans)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
              Reviewing: {bookTitle}
            </p>
          )}
        </div>
        <StarRating value={rating} />
      </div>

      <p style={{ color: '#1f1a1d', lineHeight: 1.7, fontSize: '0.9rem', fontFamily: 'var(--font-sans)', marginBottom: '1rem', maxWidth: '680px' }}>
        {review.content}
      </p>

      {review.accessibilityTags?.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1rem' }}>
          {review.accessibilityTags.map((t) => (
            <span key={t} style={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', padding: '0.2rem 0.6rem', borderRadius: '9999px', backgroundColor: '#f0e5e9', color: '#763948', fontFamily: 'var(--font-sans)' }}>{t}</span>
          ))}
        </div>
      )}

      {review.passItOn?.willingToLend && (
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 0.85rem', borderRadius: '9999px', backgroundColor: '#FFEFB3', color: '#013E37', fontSize: '0.68rem', fontWeight: 700, fontFamily: 'var(--font-sans)', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>
          📚 Willing to Lend — {review.passItOn.contactMethod}
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', paddingTop: '0.875rem', borderTop: '1px solid rgba(215,193,196,.25)' }}>
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
          {review.createdAt && (
            <span style={{ fontSize: '0.65rem', fontWeight: 600, color: 'rgba(82,67,69,.55)', fontFamily: 'var(--font-sans)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Posted {relativeDate(review.createdAt)}
            </span>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'rgba(82,67,69,.55)' }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z" />
              <path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
            </svg>
            <span style={{ fontSize: '0.65rem', fontWeight: 600, fontFamily: 'var(--font-sans)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              {review.upvotes ?? 0} Appreciations
            </span>
          </div>
        </div>

        {!confirmDelete
          ? <button onClick={() => setConfirmDelete(true)} style={{ background: 'none', border: '1px solid rgba(186,26,26,.3)', color: '#ba1a1a', fontSize: '0.65rem', fontWeight: 700, fontFamily: 'var(--font-sans)', letterSpacing: '0.1em', textTransform: 'uppercase', padding: '0.3rem 0.85rem', borderRadius: '9999px', cursor: 'pointer', transition: 'background .2s' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#ffdad6')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >Delete</button>
          : <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <span style={{ fontSize: '0.7rem', color: '#93000a', fontFamily: 'var(--font-sans)' }}>Sure?</span>
              <button onClick={handleDelete} disabled={deleting} style={{ background: '#ba1a1a', color: '#fff', border: 'none', fontSize: '0.65rem', fontWeight: 700, fontFamily: 'var(--font-sans)', letterSpacing: '0.1em', textTransform: 'uppercase', padding: '0.3rem 0.85rem', borderRadius: '9999px', cursor: deleting ? 'not-allowed' : 'pointer' }}>
                {deleting ? '…' : 'Yes, delete'}
              </button>
              <button onClick={() => setConfirmDelete(false)} style={{ background: 'none', border: '1px solid rgba(215,193,196,.5)', color: '#524345', fontSize: '0.65rem', fontWeight: 700, fontFamily: 'var(--font-sans)', letterSpacing: '0.1em', textTransform: 'uppercase', padding: '0.3rem 0.85rem', borderRadius: '9999px', cursor: 'pointer' }}>
                Cancel
              </button>
            </div>
        }
      </div>
    </article>
  );
};

const AddedBookCard = ({ book, onDelete }) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting,      setDeleting]      = useState(false);
  const [hovered,       setHovered]       = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`http://localhost:3001/books/${book.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      onDelete(book.id);
    } catch (err) {
      alert('Failed to remove book: ' + err.message);
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ display: 'flex', gap: '1.25rem', backgroundColor: '#fff', borderRadius: '1rem', padding: '1.25rem', boxShadow: hovered ? '0 8px 24px rgba(31,26,29,.1)' : '0 2px 10px rgba(31,26,29,.05)', transition: 'box-shadow .22s, transform .22s', transform: hovered ? 'translateY(-2px)' : 'none' }}
    >
      <Link to={`/books/${book.id}`} style={{ flexShrink: 0 }}>
        <MiniCover book={book} width="72px" height="100px" />
      </Link>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <Link to={`/books/${book.id}`} style={{ textDecoration: 'none' }}>
            <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1rem', color: '#1f1a1d', lineHeight: 1.3, marginBottom: '0.25rem' }}>{book.title}</h4>
          </Link>
          <p style={{ fontSize: '0.78rem', color: '#524345', fontFamily: 'var(--font-sans)', marginBottom: '0.5rem' }}>{book.author}</p>
          <span style={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', padding: '0.2rem 0.6rem', borderRadius: '9999px', backgroundColor: '#eae0e4', color: '#524345', fontFamily: 'var(--font-sans)' }}>{book.category}</span>
        </div>
        <div style={{ marginTop: '0.75rem' }}>
          {!confirmDelete
            ? <button onClick={() => setConfirmDelete(true)} style={{ background: 'none', border: '1px solid rgba(186,26,26,.3)', color: '#ba1a1a', fontSize: '0.6rem', fontWeight: 700, fontFamily: 'var(--font-sans)', letterSpacing: '0.1em', textTransform: 'uppercase', padding: '0.25rem 0.75rem', borderRadius: '9999px', cursor: 'pointer' }}>Remove</button>
            : <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.68rem', color: '#93000a', fontFamily: 'var(--font-sans)' }}>Remove from archive?</span>
                <button onClick={handleDelete} disabled={deleting} style={{ background: '#ba1a1a', color: '#fff', border: 'none', fontSize: '0.6rem', fontWeight: 700, padding: '0.25rem 0.75rem', borderRadius: '9999px', cursor: deleting ? 'not-allowed' : 'pointer', fontFamily: 'var(--font-sans)' }}>
                  {deleting ? '…' : 'Yes'}
                </button>
                <button onClick={() => setConfirmDelete(false)} style={{ background: 'none', border: '1px solid rgba(215,193,196,.5)', color: '#524345', fontSize: '0.6rem', fontWeight: 700, padding: '0.25rem 0.75rem', borderRadius: '9999px', cursor: 'pointer', fontFamily: 'var(--font-sans)' }}>No</button>
              </div>
          }
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
//  ProfilePage
// ─────────────────────────────────────────────────────────────────────────────
const ProfilePage = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // ── State ──────────────────────────────────────────────────────────────────
  const [reviews,       setReviews]       = useState([]);
  const [addedBooks,    setAddedBooks]    = useState([]);
  const [reviewBooks,   setReviewBooks]   = useState({});
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [loadingBooks,   setLoadingBooks]   = useState(true);
  const [reviewsErr,     setReviewsErr]     = useState(null);
  const [booksErr,       setBooksErr]       = useState(null);
  const [showAddBook,    setShowAddBook]    = useState(false);

  // ── Redirect if not logged in ──────────────────────────────────────────────
  useEffect(() => {
    if (!user) {
      navigate('/login', { replace: true });
    }
  }, [user, navigate]);

  // ── Fetch user's reviews ──────────────────────────────────────────────────
  useEffect(() => {
    if (!user) return; // Wait until user is loaded

    let cancelled = false;
    setLoadingReviews(true);
    setReviewsErr(null);

    fetch(`http://localhost:3001/reviews?userId=${user.id}`)
      .then((r) => { if (!r.ok) throw new Error(`Server error ${r.status}`); return r.json(); })
      .then(async (userReviews) => {
        if (cancelled) return;
        setReviews(userReviews);

        const uniqueBookIds = [...new Set(userReviews.map((r) => r.bookId))];
        const bookMap = {};
        await Promise.allSettled(
          uniqueBookIds.map((id) =>
            fetch(`http://localhost:3001/books/${id}`)
              .then((r) => r.json())
              .then((b) => { bookMap[id] = b; })
              .catch(() => {})
          )
        );
        if (!cancelled) setReviewBooks(bookMap);
      })
      .catch((e) => { if (!cancelled) setReviewsErr(e.message.includes('fetch') ? 'Cannot reach json-server.' : e.message); })
      .finally(() => { if (!cancelled) setLoadingReviews(false); });

    return () => { cancelled = true; };
  }, [user]);

  // ── Fetch books added by this user ────────────────────────────────────────
  useEffect(() => {
    if (!user) return; // Wait until user is loaded

    let cancelled = false;
    setLoadingBooks(true);
    setBooksErr(null);

    fetch(`http://localhost:3001/books?userId=${user.id}`)
      .then((r) => { if (!r.ok) throw new Error(`Server error ${r.status}`); return r.json(); })
      .then((d) => { if (!cancelled) setAddedBooks(d); })
      .catch((e) => { if (!cancelled) setBooksErr(e.message.includes('fetch') ? 'Cannot reach json-server.' : e.message); })
      .finally(() => { if (!cancelled) setLoadingBooks(false); });

    return () => { cancelled = true; };
  }, [user]);

  // ── Callbacks ─────────────────────────────────────────────────────────────
  const handleReviewDeleted  = useCallback((id) => setReviews((prev) => prev.filter((r) => r.id !== id)), []);
  const handleBookDeleted    = useCallback((id) => setAddedBooks((prev) => prev.filter((b) => b.id !== id)), []);
  const handleBookAdded      = useCallback((book) => setAddedBooks((prev) => [book, ...prev]), []);

  // ── Protection check for rendering ────────────────────────────────────────
  if (!user) return null; // Safe to return null here, after all hooks!

  // ── Derived stats ─────────────────────────────────────────────────────────
  const reviewsWritten = reviews.length;
  const booksAdded     = addedBooks.length;
  const booksLending   = reviews.filter((r) => r.passItOn?.willingToLend).length;
  const readingShelfBooks = Object.values(reviewBooks);
  const initials = user.name ? user.name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase() : '?';

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#fff7f9' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '3rem 2rem', display: 'grid', gridTemplateColumns: '220px 1fr', gap: '4rem', alignItems: 'start' }}>

        <aside style={{ position: 'sticky', top: '96px' }}>
          <div style={{ width: '112px', height: '112px', borderRadius: '0.875rem', overflow: 'hidden', marginBottom: '1.25rem', boxShadow: '0 8px 24px rgba(90,35,50,.14)', background: 'linear-gradient(135deg,#5a2332,#763948)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontFamily: 'var(--font-serif)', fontSize: '2.5rem', color: 'rgba(255,255,255,.8)', fontStyle: 'italic', userSelect: 'none' }}>{initials}</span>
          </div>

          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', color: '#5a2332', fontWeight: 700, lineHeight: 1.1, marginBottom: '0.5rem' }}>{user.name}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#4e6261', fontSize: '0.78rem', fontFamily: 'var(--font-sans)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '1rem' }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
            </svg>
            {user.city || 'Unknown City'}
          </div>

          <span style={{ display: 'inline-block', padding: '0.3rem 1rem', borderRadius: '9999px', backgroundColor: 'rgba(185,171,117,.2)', color: '#493f13', fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: 'var(--font-sans)', border: '1px solid rgba(185,171,117,.25)', marginBottom: '2rem' }}>
            Reader
          </span>

          {reviews.length > 0 && (() => {
            const genreCount = {};
            reviews.forEach((r) => { const b = reviewBooks[r.bookId]; if (b?.category) genreCount[b.category] = (genreCount[b.category] || 0) + 1; });
            const top3 = Object.entries(genreCount).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([g]) => g);
            return top3.length > 0 ? (
              <div>
                <p style={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.2em', color: '#847375', fontFamily: 'var(--font-sans)', marginBottom: '0.875rem' }}>Favourite Genres</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {top3.map((g) => (
                    <span key={g} style={{ display: 'inline-block', padding: '0.45rem 1rem', backgroundColor: '#f0e5e9', color: '#524345', fontSize: '0.8rem', borderRadius: '0.5rem', fontFamily: 'var(--font-sans)', fontWeight: 500 }}>{g}</span>
                  ))}
                </div>
              </div>
            ) : null;
          })()}

          <button
            onClick={() => setShowAddBook(true)}
            style={{ marginTop: '2rem', width: '100%', padding: '0.875rem', borderRadius: '9999px', border: 'none', background: 'linear-gradient(135deg,#5a2332,#763948)', color: '#fff', fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.12em', textTransform: 'uppercase', cursor: 'pointer', boxShadow: '0 4px 16px rgba(90,35,50,.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', transition: 'transform .2s, box-shadow .2s' }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(90,35,50,.35)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(90,35,50,.25)'; }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add a Volume
          </button>
        </aside>

        <main style={{ display: 'flex', flexDirection: 'column', gap: '4rem' }}>
          <section style={{ display: 'flex', gap: '1.25rem' }}>
            <StatCard value={reviewsWritten} label="Reviews Written" loading={loadingReviews} />
            <StatCard value={booksAdded}     label="Books Added"     loading={loadingBooks} />
            <StatCard value={booksLending}   label="Books Lending"   loading={loadingReviews} />
          </section>

          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', color: '#5a2332', margin: 0 }}>Reading Shelf</h2>
              <a href="#" style={{ fontSize: '0.78rem', fontWeight: 600, color: '#4e6261', textDecoration: 'underline', textUnderlineOffset: '4px', textDecorationColor: 'rgba(215,193,196,.5)', fontFamily: 'var(--font-sans)' }}>View all</a>
            </div>

            {loadingReviews ? (
              <div style={{ display: 'flex', gap: '2rem', overflowX: 'auto', paddingBottom: '1rem' }}>
                {[0, 1, 2].map((i) => (
                  <div key={i} style={{ flexShrink: 0, width: '110px' }}>
                    <Shimmer w="110px" h="160px" r="8px" mb="0.75rem" />
                    <Shimmer h="14px" mb="0.3rem" /><Shimmer h="12px" w="70%" />
                  </div>
                ))}
              </div>
            ) : readingShelfBooks.length > 0 ? (
              <div style={{ display: 'flex', gap: '2rem', overflowX: 'auto', paddingBottom: '1rem', scrollbarWidth: 'none' }}>
                {readingShelfBooks.map((book) => (
                  <Link key={book.id} to={`/books/${book.id}`} style={{ textDecoration: 'none', color: 'inherit', flexShrink: 0, width: '110px' }}>
                    <div style={{ transition: 'transform .2s' }}
                      onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-4px)')}
                      onMouseLeave={(e) => (e.currentTarget.style.transform = 'none')}
                    >
                      <MiniCover book={book} />
                      <h4 style={{ marginTop: '0.875rem', fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: '0.85rem', color: '#1f1a1d', lineHeight: 1.3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{book.title}</h4>
                      <p style={{ fontSize: '0.7rem', color: '#524345', marginTop: '0.2rem' }}>{book.author}</p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div style={{ padding: '2.5rem', backgroundColor: '#fcf1f5', borderRadius: '1rem', textAlign: 'center' }}>
                <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', color: '#5a2332', marginBottom: '0.4rem' }}>Your shelf is empty.</p>
                <p style={{ fontSize: '0.85rem', color: '#847375', fontFamily: 'var(--font-sans)' }}>Write your first review to populate your Reading Shelf.</p>
              </div>
            )}
          </section>

          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', color: '#5a2332', margin: 0 }}>My Contributions</h2>
              <button onClick={() => setShowAddBook(true)} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'none', border: '1.5px solid rgba(90,35,50,.35)', color: '#5a2332', padding: '0.45rem 1.1rem', borderRadius: '9999px', cursor: 'pointer', fontSize: '0.72rem', fontWeight: 700, fontFamily: 'var(--font-sans)', letterSpacing: '0.1em', textTransform: 'uppercase', transition: 'background .2s' }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(90,35,50,.06)')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                Add Book
              </button>
            </div>

            {booksErr && <div style={{ padding: '.75rem 1rem', backgroundColor: '#ffdad6', borderRadius: '.625rem', color: '#93000a', fontSize: '.8125rem', marginBottom: '1rem' }}>⚠ {booksErr}</div>}

            {loadingBooks ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: '1rem' }}>
                {[0, 1].map((i) => <div key={i} style={{ backgroundColor: '#fff', borderRadius: '1rem', padding: '1.25rem', display: 'flex', gap: '1.25rem' }}><Shimmer w="72px" h="100px" r="8px" /><div style={{ flex: 1 }}><Shimmer h="16px" mb=".5rem" /><Shimmer h="13px" w="60%" mb=".5rem" /><Shimmer h="20px" w="80px" r="9999px" /></div></div>)}
              </div>
            ) : addedBooks.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: '1rem' }}>
                {addedBooks.map((b) => <AddedBookCard key={b.id} book={b} onDelete={handleBookDeleted} />)}
              </div>
            ) : (
              <div style={{ padding: '2.5rem', backgroundColor: '#fcf1f5', borderRadius: '1rem', textAlign: 'center' }}>
                <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', color: '#5a2332', marginBottom: '0.4rem' }}>No volumes added yet.</p>
                <p style={{ fontSize: '0.85rem', color: '#847375', fontFamily: 'var(--font-sans)' }}>Use the "Add a Volume" button to contribute to the archive.</p>
              </div>
            )}
          </section>

          <section>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', color: '#5a2332', marginBottom: '2rem' }}>Recent Critiques</h2>

            {reviewsErr && <div style={{ padding: '.75rem 1rem', backgroundColor: '#ffdad6', borderRadius: '.625rem', color: '#93000a', fontSize: '.8125rem', marginBottom: '1.5rem' }}>⚠ {reviewsErr}</div>}

            {loadingReviews ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {[0, 1].map((i) => (
                  <div key={i} style={{ backgroundColor: '#fff', borderRadius: '0.75rem', padding: '2rem', borderLeft: '4px solid #eae0e4' }}>
                    <Shimmer h="24px" w="55%" mb="0.75rem" /><Shimmer h="14px" w="35%" mb="1.25rem" />
                    <Shimmer h="14px" mb="0.4rem" /><Shimmer h="14px" mb="0.4rem" /><Shimmer h="14px" w="70%" />
                  </div>
                ))}
              </div>
            ) : reviews.length > 0 ? (
              reviews.map((review) => (
                <ReviewCard key={review.id} review={review} bookTitle={reviewBooks[review.bookId]?.title} onDelete={handleReviewDeleted} />
              ))
            ) : (
              <div style={{ padding: '2.5rem', backgroundColor: '#fcf1f5', borderRadius: '1rem', textAlign: 'center' }}>
                <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', color: '#5a2332', marginBottom: '0.4rem' }}>No critiques yet.</p>
                <p style={{ fontSize: '0.85rem', color: '#847375', fontFamily: 'var(--font-sans)' }}>Visit a book's detail page to write your first review.</p>
              </div>
            )}
          </section>

        </main>
      </div>

      {showAddBook && (
        <AddBookModal userId={user.id} onClose={() => setShowAddBook(false)} onAdded={handleBookAdded} />
      )}

      <style>{`
        @keyframes shimmer { 0%{background-position:100% 0} 100%{background-position:-100% 0} }
        @keyframes modalIn { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        main div::-webkit-scrollbar { display:none; }
      `}</style>
    </div>
  );
};

export default ProfilePage;