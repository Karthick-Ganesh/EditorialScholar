import React, { useState, useEffect, useContext, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';

// ═══════════════════════════════════════════════════════════════════════════════
//  THEME & CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════
const CATEGORY_THEME = {
  Educational:  { bg: '#FFEFB3', text: '#013E37', border: 'rgba(1,62,55,0.15)' },
  Science:      { bg: '#FFEFB3', text: '#013E37', border: 'rgba(1,62,55,0.15)' },
  Technology:   { bg: '#F1EFD8', text: '#1D3EC1', border: 'rgba(29,62,193,0.15)' },
  History:      { bg: '#F1EFD8', text: '#1D3EC1', border: 'rgba(29,62,193,0.15)' },
  Romantic:     { bg: '#E6D4C7', text: '#273B3A', border: 'rgba(39,59,58,0.15)' },
  Fiction:      { bg: '#E6D4C7', text: '#273B3A', border: 'rgba(39,59,58,0.15)' },
  Crime:        { bg: '#1A1A1A', text: '#8B0000', border: 'rgba(255,255,255,0.1)' },
  Thriller:     { bg: '#1A1A1A', text: '#8B0000', border: 'rgba(255,255,255,0.1)' },
  Motivational: { bg: '#E6D0AD', text: '#00778A', border: 'rgba(0,119,138,0.15)' },
  Devotional:   { bg: '#E6D0AD', text: '#00778A', border: 'rgba(0,119,138,0.15)' },
  default:      { bg: '#f0e5e9', text: '#5a2332', border: 'rgba(90,35,50,0.15)' }
};

const COVER_GRADS = {
  Educational:  'linear-gradient(145deg,#013E37,#025e52)',
  Science:      'linear-gradient(145deg,#1D3EC1,#3456d4)',
  Technology:   'linear-gradient(145deg,#1a3080,#2848b8)',
  History:      'linear-gradient(145deg,#3d2c1e,#6b4a30)',
  Fiction:      'linear-gradient(145deg,#3b1f40,#6a3060)',
  Crime:        'linear-gradient(145deg,#1A1A1A,#3d2020)',
  Thriller:     'linear-gradient(145deg,#0d0d0d,#8B0000)',
  Romantic:     'linear-gradient(145deg,#763948,#a05870)',
};

const getTheme = (cat) => CATEGORY_THEME[cat] || CATEGORY_THEME.default;
const getGrad  = (cat) => COVER_GRADS[cat] || 'linear-gradient(145deg,#5a2332,#763948)';

// ═══════════════════════════════════════════════════════════════════════════════
//  COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════════

const MiniCover = ({ book }) => {
  const [err, setErr] = useState(false);
  const hasUrl = book?.coverUrl && book.coverUrl !== 'url_here' && !err;
  return (
    <div style={{ width: '80px', height: '116px', borderRadius: '6px', flexShrink: 0, overflow: 'hidden', background: getGrad(book?.category), display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
      <div style={{ position: 'absolute', inset: 0, opacity: 0.08, backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 18px,rgba(255,255,255,.5) 18px,rgba(255,255,255,.5) 19px)' }} />
      {hasUrl
        ? <img src={book.coverUrl} alt={book.title} onError={() => setErr(true)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        : <span style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', color: 'rgba(255,255,255,.65)', fontSize: '2rem', zIndex: 1, userSelect: 'none' }}>{book?.title?.[0]}</span>
      }
    </div>
  );
};

const LendingCard = ({ item }) => {
  const [showContact, setShowContact] = useState(false);
  const theme = getTheme(item.book.category);
  const isDarkTheme = item.book.category === 'Crime' || item.book.category === 'Thriller';

  return (
    <div style={{
      display: 'flex', gap: '1.25rem', backgroundColor: '#FFFFFF', borderRadius: '1rem', padding: '1.25rem',
      border: `1px solid rgba(214,204,208,0.4)`, boxShadow: '0 2px 12px rgba(31,26,29,0.05)',
      transition: 'transform 0.25s ease, box-shadow 0.25s ease',
    }}
    onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 12px 32px rgba(31,26,29,0.11)'; }}
    onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(31,26,29,0.05)'; }}
    >
      <Link to={`/books/${item.book.id}`}>
        <MiniCover book={item.book} />
      </Link>
      
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.25rem' }}>
            <span style={{ fontSize: '0.55rem', fontWeight: 700, fontFamily: 'var(--font-sans)', letterSpacing: '0.12em', textTransform: 'uppercase', color: theme.text, backgroundColor: theme.bg, padding: '0.2rem 0.6rem', borderRadius: '9999px' }}>
              {item.book.category}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#847375' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>location_on</span>
              <span style={{ fontSize: '0.65rem', fontWeight: 600, fontFamily: 'var(--font-sans)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{item.owner.city}</span>
            </div>
          </div>
          <Link to={`/books/${item.book.id}`} style={{ textDecoration: 'none' }}>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.05rem', color: '#1f1a1d', lineHeight: 1.25, marginBottom: '0.25rem' }}>{item.book.title}</h3>
          </Link>
          <p style={{ fontSize: '0.75rem', color: '#847375', fontFamily: 'var(--font-sans)', marginBottom: '0.5rem' }}>By {item.book.author}</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid rgba(214,204,208,0.3)', paddingTop: '0.75rem' }}>
          <span style={{ fontSize: '0.7rem', color: '#524345', fontFamily: 'var(--font-sans)', fontWeight: 500 }}>
            Lent by <strong style={{ color: '#1f1a1d' }}>{item.owner.name}</strong>
          </span>
          
          {!showContact ? (
            <button 
              onClick={() => setShowContact(true)}
              style={{ background: 'none', border: `1px solid ${theme.border}`, backgroundColor: theme.bg, color: theme.text, padding: '0.35rem 0.8rem', borderRadius: '9999px', fontSize: '0.65rem', fontWeight: 700, fontFamily: 'var(--font-sans)', letterSpacing: '0.05em', cursor: 'pointer', textTransform: 'uppercase' }}
            >
              Request
            </button>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: theme.bg, padding: '0.35rem 0.6rem', borderRadius: '0.5rem', border: `1px solid ${theme.border}` }}>
              <span style={{ fontSize: '0.65rem', color: theme.text, fontFamily: 'var(--font-sans)', fontWeight: 600 }}>
                {item.passItOn.contactMethod}
              </span>
              <button onClick={() => setShowContact(false)} style={{ background: 'none', border: 'none', color: theme.text, cursor: 'pointer', fontSize: '1rem', lineHeight: 1, padding: 0, opacity: isDarkTheme ? 0.7 : 0.5 }}>×</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  MAIN PAGE COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
const CampusLendingMapPage = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Data State
  const [lendings, setLendings] = useState([]);
  
  // Filter State
  const [selectedCity, setSelectedCity] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    if (!user) {
      navigate('/login', { replace: true });
      return;
    }

    let cancelled = false;
    setLoading(true);

    Promise.all([
      fetch('http://localhost:3001/books').then(r => r.json()),
      fetch('http://localhost:3001/users').then(r => r.json()),
      fetch('http://localhost:3001/reviews').then(r => r.json())
    ]).then(([booksData, usersData, reviewsData]) => {
      if (cancelled) return;

      // 1. Find all reviews offering to lend
      const lendingReviews = reviewsData.filter(r => r.passItOn?.willingToLend === true);

      // 2. Map data together
      const mappedLendings = lendingReviews.map(review => {
        const book = booksData.find(b => String(b.id) === String(review.bookId));
        const owner = usersData.find(u => String(u.id) === String(review.userId));
        return {
          ...review,
          book,
          owner
        };
      }).filter(item => item.book && item.owner); // Ensure data integrity

      setLendings(mappedLendings);
      
      // Default city to user's city if they have one and if there are books there
      if (user.city && mappedLendings.some(l => l.owner.city === user.city)) {
        setSelectedCity(user.city);
      }

      setLoading(false);
    }).catch(err => {
      if (!cancelled) {
        setError("Failed to consult the archives. Ensure json-server is running.");
        setLoading(false);
      }
    });

    return () => { cancelled = true; };
  }, [user, navigate]);

  // Derived filter lists
  const availableCities = useMemo(() => {
    const cities = new Set(lendings.map(l => l.owner.city));
    return ['All', ...Array.from(cities).sort()];
  }, [lendings]);

  const availableCategories = useMemo(() => {
    const categories = new Set(lendings.map(l => l.book.category));
    return ['All', ...Array.from(categories).sort()];
  }, [lendings]);

  // Apply filters
  const displayedLendings = useMemo(() => {
    return lendings.filter(l => {
      const cityMatch = selectedCity === 'All' || l.owner.city === selectedCity;
      const catMatch = selectedCategory === 'All' || l.book.category === selectedCategory;
      // Don't show the user's own books that they are lending
      const notOwnBook = String(l.owner.id) !== String(user?.id);
      return cityMatch && catMatch && notOwnBook;
    });
  }, [lendings, selectedCity, selectedCategory, user]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#fff7f9] font-['Inter'] text-[#1f1a1d] pb-16">
      
      {/* ── HEADER ── */}
      <header className="bg-[#0f0e0e] pt-24 pb-16 px-8 relative overflow-hidden">
        {/* Subtle Map Background Pattern */}
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#b9ab75 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
        
        <div className="max-w-7xl mx-auto relative z-10 text-center">
          <div className="inline-flex items-center gap-2 mb-4">
            <span className="w-8 h-[1px] bg-[#b9ab75]"></span>
            <span className="text-[0.6rem] font-bold font-sans tracking-[0.25em] uppercase text-[#b9ab75]">
              Peer-to-Peer Network
            </span>
            <span className="w-8 h-[1px] bg-[#b9ab75]"></span>
          </div>
          
          <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold italic text-white leading-tight mb-4 tracking-tight">
            The Campus Lending Map
          </h1>
          
          <p className="font-sans text-[#A0A0A0] max-w-2xl mx-auto leading-relaxed">
            Locate physical volumes offered by fellow scholars in your vicinity. Knowledge is meant to be shared, not shelved.
          </p>
        </div>
      </header>

      {/* ── MAIN CONTENT ── */}
      <main className="max-w-7xl mx-auto px-6 -mt-8 relative z-20">
        
        {/* Filter Bar */}
        <div className="bg-white rounded-2xl p-6 shadow-[0_8px_32px_rgba(31,26,29,0.06)] border border-[#eae0e4] flex flex-wrap gap-6 items-center justify-between mb-10">
          
          <div className="flex flex-wrap gap-6 items-center w-full md:w-auto">
            {/* City Filter */}
            <div className="flex flex-col gap-1 w-full md:w-auto">
              <label className="text-[0.6rem] font-bold text-[#847375] uppercase tracking-[0.15em]">Location</label>
              <select 
                value={selectedCity} 
                onChange={(e) => setSelectedCity(e.target.value)}
                className="bg-[#fcf1f5] border border-[#d7c1c4] text-[#1f1a1d] text-sm rounded-lg px-4 py-2 outline-none focus:border-[#5a2332] min-w-[160px]"
              >
                {availableCities.map(city => (
                  <option key={city} value={city}>{city === user?.city ? `${city} (Near Me)` : city}</option>
                ))}
              </select>
            </div>

            {/* Category Filter */}
            <div className="flex flex-col gap-1 w-full md:w-auto">
              <label className="text-[0.6rem] font-bold text-[#847375] uppercase tracking-[0.15em]">Discipline</label>
              <select 
                value={selectedCategory} 
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-[#fcf1f5] border border-[#d7c1c4] text-[#1f1a1d] text-sm rounded-lg px-4 py-2 outline-none focus:border-[#5a2332] min-w-[160px]"
              >
                {availableCategories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Result Count */}
          <div className="text-right">
            <span className="font-serif text-3xl font-bold italic text-[#5a2332]">{displayedLendings.length}</span>
            <span className="block text-[0.6rem] font-bold text-[#847375] uppercase tracking-[0.1em]">Volumes Available</span>
          </div>
        </div>

        {/* State Handling */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 opacity-50">
             <span className="material-symbols-outlined text-4xl text-[#5a2332] animate-spin mb-4">hourglass_empty</span>
             <p className="font-serif italic text-[#5a2332]">Scanning local archives...</p>
          </div>
        ) : error ? (
          <div className="bg-[#ffdad6] text-[#93000a] px-6 py-4 rounded-xl text-sm text-center">
            {error}
          </div>
        ) : displayedLendings.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-[#d7c1c4]">
            <div className="text-4xl mb-4">🧭</div>
            <h3 className="font-serif text-2xl italic text-[#5a2332] mb-2">No Volumes Found</h3>
            <p className="text-sm text-[#847375] max-w-md mx-auto leading-relaxed">
              It seems there are no scholars lending books in this specific sector right now. Try expanding your search parameters.
            </p>
            {(selectedCity !== 'All' || selectedCategory !== 'All') && (
              <button 
                onClick={() => { setSelectedCity('All'); setSelectedCategory('All'); }}
                className="mt-6 px-6 py-2 bg-[#fcf1f5] text-[#5a2332] border border-[#d7c1c4] rounded-full text-xs font-bold uppercase tracking-wider hover:bg-[#5a2332] hover:text-white transition-colors"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedLendings.map(item => (
              <LendingCard key={item.id} item={item} />
            ))}
          </div>
        )}

      </main>
    </div>
  );
};

export default CampusLendingMapPage;