import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../App';

// ─── Shelf config ─────────────────────────────────────────────────────────────
const SHELVES = [
  { key: 'educational', heading: 'Educational Essentials', match: ['Educational', 'Geography', 'General Knowledge', 'Science', 'Technology'], coverShape: 'square' },
  { key: 'fictional', heading: 'Fictional Escapes', match: ['Fiction', 'Fantasy', 'Adventure', 'Crime', 'Thriller', 'Dark Fiction', 'History', 'War'], coverShape: 'portrait' },
  { key: 'soul', heading: 'Devotional & Soul Soothing', match: ['Soul Soothing', 'Motivational', 'Comedy', 'Devotional', 'Spiritual', 'Poetry', 'Rom-Com', 'Romantic'], coverShape: 'circle' },
];

const PILLS = {
  // Theme 1: Geo / Edu
  Educational: { bg: '#FFEFB3', color: '#013E37' }, Geography: { bg: '#FFEFB3', color: '#013E37' }, 'General Knowledge': { bg: '#FFEFB3', color: '#013E37' },
  // Theme 2: History / War
  History: { bg: '#F1EFD8', color: '#1D3EC1' }, War: { bg: '#F1EFD8', color: '#1D3EC1' }, Fighting: { bg: '#F1EFD8', color: '#1D3EC1' },
  // Theme 3: Science / Tech (Split from History for better color variety)
  Science: { bg: '#D0E7E5', color: '#0A1F1E' }, Technology: { bg: '#D0E7E5', color: '#0A1F1E' },
  // Theme 4: Soul / Motivational
  Motivational: { bg: '#E6D0AD', color: '#00778A' }, Devotional: { bg: '#E6D0AD', color: '#00778A' }, 'Soul Soothing': { bg: '#E6D0AD', color: '#00778A' },
  // Theme 5: Romantic / Emotional
  Romantic: { bg: '#E6D4C7', color: '#273B3A' }, 'Love Story': { bg: '#E6D4C7', color: '#273B3A' }, Emotional: { bg: '#E6D4C7', color: '#273B3A' },
  // Theme 6: Comedy / Rom-Com (Split from Soul)
  Comedy: { bg: '#FFF3C4', color: '#B36B00' }, 'Rom-Com': { bg: '#FFF3C4', color: '#B36B00' },
  // Theme 7: Dark / Thriller
  Crime: { bg: '#1A1A1A', color: '#D6CCD0' }, Thriller: { bg: '#1A1A1A', color: '#D6CCD0' }, 'Dark Fiction': { bg: '#1A1A1A', color: '#D6CCD0' },
  // Theme 8: Fantasy / Adventure (Bonus distinct colors)
  Fantasy: { bg: '#E2D8F1', color: '#3A1D7A' }, Adventure: { bg: '#F5D0C5', color: '#8A2D14' }, Fiction: { bg: '#E2D8F1', color: '#3A1D7A' }, Poetry: { bg: '#F4E1E8', color: '#8C3B5E' }
};
const getPill = (cat) => PILLS[cat] || { bg: '#eae0e4', color: '#524345' };

const GRADIENTS = {
  Educational: 'linear-gradient(145deg,#013E37,#025e52)', Science: 'linear-gradient(145deg,#1D3EC1,#3456d4)',
  Technology: 'linear-gradient(145deg,#1a3080,#2848b8)', History: 'linear-gradient(145deg,#3d2c1e,#6b4a30)',
  Fiction: 'linear-gradient(145deg,#3b1f40,#6a3060)', Fantasy: 'linear-gradient(145deg,#1e1045,#3d2080)',
  Adventure: 'linear-gradient(145deg,#8B4513,#c06030)', Crime: 'linear-gradient(145deg,#1A1A1A,#3d2020)',
  Thriller: 'linear-gradient(145deg,#0d0d0d,#8B0000)', Devotional: 'linear-gradient(145deg,#00778A,#009db8)',
  Motivational: 'linear-gradient(145deg,#695e2f,#b09050)', Romantic: 'linear-gradient(145deg,#763948,#a05870)',
};
const getGrad = (cat) => GRADIENTS[cat] || 'linear-gradient(145deg,#5a2332,#763948)';

// ─── Components ─────────────────────────────────────────────────────────────
const BookCover = ({ book }) => {
  const [imgErr, setImgErr] = useState(false);
  const hasUrl = book.coverUrl && book.coverUrl !== 'url_here' && !imgErr;
  return (
    <div style={{ width: '100%', height: '100%', background: getGrad(book.category), position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {!hasUrl && <div style={{ position: 'absolute', inset: 0, opacity: 0.1, backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 20px,rgba(255,255,255,.5) 20px,rgba(255,255,255,.5) 21px)' }} />}
      {hasUrl
        ? <img src={book.coverUrl} alt={book.title} onError={() => setImgErr(true)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        : <span style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', color: 'rgba(255,255,255,.65)', fontSize: '2.5rem', userSelect: 'none', zIndex: 1 }}>{book.title?.[0]?.toUpperCase()}</span>
      }
    </div>
  );
};

const Shimmer = ({ w = '100%', h = '240px', r = '12px' }) => (
  <div style={{ width: w, height: h, borderRadius: r, flexShrink: 0, background: 'linear-gradient(90deg,#f0e5e9 25%,#faf0f3 50%,#f0e5e9 75%)', backgroundSize: '300% 100%', animation: 'shimmer 1.6s ease-in-out infinite' }} />
);

const TrendingCard = ({ book }) => {
  const [hovered, setHovered] = useState(false);
  const pill = getPill(book.category);
  return (
    <Link to={`/books/${book.id}`} style={{ textDecoration: 'none', color: 'inherit', flex: '1 1 0', minWidth: '190px' }}>
      <div onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} style={{ backgroundColor: '#fff', borderRadius: '1rem', overflow: 'hidden', boxShadow: hovered ? '0 16px 40px rgba(31,26,29,.14)' : '0 4px 20px rgba(31,26,29,.07)', transform: hovered ? 'translateY(-6px)' : 'none', transition: 'transform .28s ease, box-shadow .28s ease', cursor: 'pointer' }}>
        <div style={{ position: 'relative', height: '240px' }}>
          <BookCover book={book} />
          <div style={{ position: 'absolute', top: '10px', right: '10px', background: 'rgba(26,26,26,.72)', backdropFilter: 'blur(6px)', color: '#fff', fontSize: '0.58rem', fontWeight: 700, fontFamily: 'var(--font-sans)', letterSpacing: '0.06em', padding: '0.28rem 0.65rem', borderRadius: '9999px' }}>
            Score: {book.engagementScore || 0}
          </div>
          <div style={{ position: 'absolute', bottom: '10px', left: '10px', backgroundColor: pill.bg, color: pill.color, fontSize: '0.53rem', fontWeight: 700, fontFamily: 'var(--font-sans)', letterSpacing: '0.12em', textTransform: 'uppercase', padding: '0.25rem 0.65rem', borderRadius: '9999px' }}>
            {book.category}
          </div>
        </div>
        <div style={{ padding: '1rem 1.25rem 1.375rem' }}>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.05rem', color: '#1f1a1d', lineHeight: 1.3, marginBottom: '0.3rem' }}>{book.title}</h3>
          <p style={{ fontSize: '0.78rem', color: '#524345', fontFamily: 'var(--font-sans)' }}>{book.author}</p>
        </div>
      </div>
    </Link>
  );
};

const ShelfItem = ({ book, shape, isFirst }) => {
  const [hovered, setHovered] = useState(false);
  const isCircle = shape === 'circle';
  const isPortrait = shape === 'portrait';
  const W = isCircle ? '120px' : isPortrait ? '138px' : '130px';
  const H = isCircle ? '120px' : isPortrait ? '196px' : '130px';
  return (
    <Link to={`/books/${book.id}`} style={{ textDecoration: 'none', color: 'inherit', flexShrink: 0, width: W }}>
      <div onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} style={{ cursor: 'pointer' }}>
        <div style={{ width: W, height: H, borderRadius: isCircle ? '9999px' : '10px', overflow: 'hidden', boxShadow: hovered ? '0 12px 28px rgba(31,26,29,.18)' : '0 4px 14px rgba(31,26,29,.09)', transform: hovered ? 'scale(1.04)' : 'scale(1)', transition: 'transform .22s ease, box-shadow .22s ease', position: 'relative' }}>
          <BookCover book={book} />
        </div>
        <div style={{ marginTop: '0.75rem' }}>
          <p style={{ fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: '0.78rem', color: '#1f1a1d', lineHeight: 1.35, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{book.title}</p>
          {isCircle ? <p style={{ fontSize: '0.63rem', color: '#847375', marginTop: '0.15rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{book.category}</p> : <p style={{ fontSize: '0.7rem', color: '#524345', marginTop: '0.15rem' }}>{book.author}</p>}
        </div>
      </div>
    </Link>
  );
};

const CategoryShelf = ({ shelf }) => {
  if (!shelf.books.length) return null;
  return (
    <section style={{ marginBottom: '3.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '4px', height: '28px', backgroundColor: 'var(--base-secondary)', borderRadius: '2px', flexShrink: 0 }} />
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', color: 'var(--base-secondary)', margin: 0 }}>{shelf.heading}</h2>
        </div>
      </div>
      <div style={{ display: 'flex', gap: '1.5rem', overflowX: 'auto', paddingBottom: '0.75rem', scrollbarWidth: 'none' }}>
        {shelf.books.map((b, idx) => <ShelfItem key={b.id} book={b} shape={shelf.coverShape} isFirst={idx === 0} />)}
      </div>
    </section>
  );
};

// ─── Main Page ─────────────────────────────────────────────────────────────
const HomePage = () => {
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('search')?.toLowerCase() || '';

  const [trending, setTrending] = useState([]);
  const [allBooks, setAllBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch all books and sort client-side
  useEffect(() => {
    fetch('http://localhost:3001/books')
      .then((r) => r.json())
      .then((data) => {
        setAllBooks(data);
        
        // Sort top 3 for trending
        const topTrending = [...data]
          .sort((a, b) => (b.engagementScore || 0) - (a.engagementScore || 0))
          .slice(0, 3);
        setTrending(topTrending);
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  // Filter books if user typed in Search Bar
  const displayedBooks = searchQuery 
    ? allBooks.filter(b => b.title.toLowerCase().includes(searchQuery) || b.author.toLowerCase().includes(searchQuery))
    : allBooks;

  // Map to shelves
  const shelves = SHELVES
    .map((s) => ({ ...s, books: displayedBooks.filter((b) => s.match.includes(b.category)) }))
    .filter((s) => s.books.length > 0);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#D6CCD0' }}>
      {/* ── HERO ── */}
      <section style={{ backgroundColor: '#fff7f9', padding: '4rem 2rem 5rem', overflow: 'hidden' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', alignItems: 'center', gap: '4rem' }}>
          <div>
            <span style={{ display: 'inline-block', marginBottom: '1.75rem', fontSize: '0.6rem', fontWeight: 700, fontFamily: 'var(--font-sans)', letterSpacing: '0.22em', textTransform: 'uppercase', color: '#847375', border: '1px solid rgba(215,193,196,0.55)', padding: '0.3rem 0.85rem', borderRadius: '9999px' }}>
              Est. 2024
            </span>
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(3rem,6vw,5.5rem)', fontWeight: 700, color: '#5a2332', lineHeight: 1.08, marginBottom: '1.5rem', letterSpacing: '-0.02em' }}>
              Read.<br />Learn.<br />Share.
            </h1>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '1rem', color: '#524345', lineHeight: 1.75, maxWidth: '28rem', marginBottom: '2.5rem' }}>
              Curating the world's knowledge through university-grade book sharing. Join a scholarly community where every volume has a voice.
            </p>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative' }}>
            <div style={{ position: 'absolute', bottom: '-30px', right: '-10px', width: '260px', height: '260px', borderRadius: '9999px', backgroundColor: '#D6CCD0', zIndex: 0 }} />
            <div style={{ width: '320px', height: '370px', borderRadius: '1.5rem', overflow: 'hidden', transform: 'rotate(3deg)', boxShadow: '0 32px 64px rgba(90,35,50,.16)', position: 'relative', zIndex: 1 }}>
              <img src="https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=680&q=80" alt="Library" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          </div>
        </div>
      </section>

      {/* ── TRENDING ── */}
      {!searchQuery && (
        <section id="trending-section" style={{ backgroundColor: '#fcf1f5', padding: '4.5rem 2rem' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ marginBottom: '2.25rem' }}>
              <p style={{ fontSize: '0.58rem', fontWeight: 700, fontFamily: 'var(--font-sans)', letterSpacing: '0.22em', textTransform: 'uppercase', color: '#847375', marginBottom: '0.4rem' }}>Curation Spotlight</p>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', color: '#5a2332', margin: 0 }}>Trending Now</h2>
            </div>
            <div style={{ display: 'flex', gap: '1.5rem' }}>
              {loading
                ? Array.from({ length: 3 }).map((_, i) => <div key={i} style={{ flex: '1 1 0', backgroundColor: '#fff', borderRadius: '1rem', overflow: 'hidden' }}><Shimmer h="240px" r="0" /></div>)
                : trending.map((b) => <TrendingCard key={b.id} book={b} />)
              }
            </div>
          </div>
        </section>
      )}

      {/* ── SHELVES ── */}
      <section style={{ backgroundColor: '#fff7f9', padding: '4.5rem 2rem 5rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          
          {searchQuery && (
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', color: '#5a2332', marginBottom: '2rem' }}>
              Search Results for "{searchQuery}"
            </h2>
          )}

          {loading && <Shimmer h="28px" w="220px" r="6px" />}
          
          {!loading && shelves.length === 0 && (
            <div style={{ textAlign: 'center', padding: '4rem', color: '#847375' }}>
              <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.3rem', color: '#5a2332', marginBottom: '0.75rem' }}>No volumes found.</p>
            </div>
          )}

          {!loading && shelves.map((shelf) => <CategoryShelf key={shelf.key} shelf={shelf} />)}
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ backgroundColor: '#f5f5f4', padding: '3.5rem 2rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: '1.15rem', color: '#1c1917', marginBottom: '0.75rem' }}>The Editorial Scholar.</div>
          <p style={{ fontSize: '0.875rem', color: '#57534e' }}>© 2024 The Editorial Scholar. Pass It On: Curating knowledge, one book at a time.</p>
        </div>
      </footer>

      <style>{`
        @keyframes shimmer { 0%{background-position:100% 0} 100%{background-position:-100% 0} }
        section div::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
};

export default HomePage;