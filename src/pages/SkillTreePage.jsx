import React, { useState, useEffect, useContext, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';

// ═══════════════════════════════════════════════════════════════════════════════
//  THEME CONSTANTS (Expanded Chameleon UI)
// ═══════════════════════════════════════════════════════════════════════════════
const CATEGORY_THEME = {
  Educational:       { bg: '#FFEFB3', text: '#013E37', border: 'rgba(1,62,55,0.2)' },
  Geography:         { bg: '#FFEFB3', text: '#013E37', border: 'rgba(1,62,55,0.2)' },
  History:           { bg: '#F1EFD8', text: '#1D3EC1', border: 'rgba(29,62,193,0.2)' },
  War:               { bg: '#F1EFD8', text: '#1D3EC1', border: 'rgba(29,62,193,0.2)' },
  Science:           { bg: '#D0E7E5', text: '#0A1F1E', border: 'rgba(10,31,30,0.2)' },
  Technology:        { bg: '#D0E7E5', text: '#0A1F1E', border: 'rgba(10,31,30,0.2)' },
  Motivational:      { bg: '#E6D0AD', text: '#00778A', border: 'rgba(0,119,138,0.2)' },
  Devotional:        { bg: '#E6D0AD', text: '#00778A', border: 'rgba(0,119,138,0.2)' },
  Romantic:          { bg: '#E6D4C7', text: '#273B3A', border: 'rgba(39,59,58,0.2)' },
  Emotional:         { bg: '#E6D4C7', text: '#273B3A', border: 'rgba(39,59,58,0.2)' },
  Comedy:            { bg: '#FFF3C4', text: '#B36B00', border: 'rgba(179,107,0,0.2)' },
  Crime:             { bg: '#1A1A1A', text: '#D6CCD0', border: '#8B0000' },
  Thriller:          { bg: '#1A1A1A', text: '#D6CCD0', border: '#8B0000' },
  Fantasy:           { bg: '#E2D8F1', text: '#3A1D7A', border: 'rgba(58,29,122,0.2)' },
  Fiction:           { bg: '#E2D8F1', text: '#3A1D7A', border: 'rgba(58,29,122,0.2)' },
  Adventure:         { bg: '#F5D0C5', text: '#8A2D14', border: 'rgba(138,45,20,0.2)' },
  default:           { bg: '#f0e5e9', text: '#5a2332', border: 'rgba(90,35,50,0.2)' }
};

const COVER_GRADS = {
  Educational:  'linear-gradient(145deg,#013E37,#025e52)',
  Science:      'linear-gradient(145deg,#0A1F1E,#1a4a48)',
  Technology:   'linear-gradient(145deg,#0A1F1E,#1a4a48)',
  History:      'linear-gradient(145deg,#1D3EC1,#3456d4)',
  War:          'linear-gradient(145deg,#1D3EC1,#3456d4)',
  Fiction:      'linear-gradient(145deg,#3A1D7A,#5c30b8)',
  Fantasy:      'linear-gradient(145deg,#3A1D7A,#5c30b8)',
  Adventure:    'linear-gradient(145deg,#8A2D14,#bd401e)',
  Crime:        'linear-gradient(145deg,#1A1A1A,#3d2020)',
  Thriller:     'linear-gradient(145deg,#0d0d0d,#8B0000)',
  Motivational: 'linear-gradient(145deg,#00778A,#009db8)',
  Romantic:     'linear-gradient(145deg,#273B3A,#3d5c5a)',
};

const getTheme = (cat) => CATEGORY_THEME[cat] || CATEGORY_THEME.default;
const getGrad  = (cat) => COVER_GRADS[cat] || 'linear-gradient(145deg,#5a2332,#763948)';

// Groupings for Sidebar Analytics (Idea C)
const CURRICULUM_GROUPS = [
  { id: 'sci_tech', name: 'Science & Tech', match: ['Science', 'Technology'] },
  { id: 'humanities', name: 'Humanities & Arts', match: ['Educational', 'History', 'Geography', 'General Knowledge'] },
  { id: 'narrative', name: 'Narrative Fiction', match: ['Fiction', 'Fantasy', 'Adventure', 'Comedy', 'Romantic', 'Love Story', 'Emotional', 'Rom-Com'] },
  { id: 'dark', name: 'Dark & Suspense', match: ['Crime', 'Thriller', 'Dark Fiction'] },
  { id: 'philosophy', name: 'Philosophy & Soul', match: ['Motivational', 'Devotional', 'Soul Soothing'] }
];

// ═══════════════════════════════════════════════════════════════════════════════
//  COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════════

const MiniCover = ({ book }) => {
  const [err, setErr] = useState(false);
  const hasUrl = book.coverUrl && book.coverUrl !== 'url_here' && !err;
  return (
    <div style={{ width: '100%', height: '128px', borderRadius: '6px', overflow: 'hidden', marginBottom: '12px', background: getGrad(book.category), display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
      <div style={{ position: 'absolute', inset: 0, opacity: 0.08, backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 18px,rgba(255,255,255,.5) 18px,rgba(255,255,255,.5) 19px)' }} />
      {hasUrl
        ? <img src={book.coverUrl} alt={book.title} onError={() => setErr(true)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        : <span style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', color: 'rgba(255,255,255,.65)', fontSize: '2.5rem', zIndex: 1, userSelect: 'none' }}>{book.title?.[0]}</span>
      }
    </div>
  );
};

const TreeNode = ({ node, isFocused }) => {
  const theme = getTheme(node.category);
  const isLocked = node.status === 'locked';
  const isCompleted = node.status === 'completed';

  return (
    <div 
      className={`absolute z-10 transition-all duration-500 hover:scale-105 cursor-pointer ${isFocused ? 'opacity-100' : 'opacity-15 grayscale'}`}
      style={{ 
        left: `${node.x}%`, top: `${node.y}%`, 
        transform: 'translate(-50%, -50%)',
        width: '200px',
        pointerEvents: isFocused ? 'auto' : 'none'
      }}
    >
      <Link to={`/books/${node.id}`} style={{ textDecoration: 'none' }}>
        <div 
          style={{ 
            backgroundColor: theme.bg, 
            padding: '1rem', 
            borderRadius: '0.75rem', 
            border: `1.5px solid ${theme.border}`,
            boxShadow: isCompleted ? `0 0 24px ${theme.border}` : '0 10px 25px rgba(31,26,29,0.15)'
          }}
        >
          {isLocked ? (
            <div className="w-full h-32 bg-stone-300/40 rounded-md mb-3 flex items-center justify-center border border-stone-400/20">
              <span className="material-symbols-outlined text-stone-500">lock</span>
            </div>
          ) : (
            <MiniCover book={node} />
          )}
          
          <h4 className="serif font-bold text-sm leading-tight mb-1" style={{ color: theme.text }}>
            {node.title}
          </h4>
          <p className="text-[10px] uppercase tracking-tighter" style={{ color: theme.text, opacity: 0.7 }}>
            {node.author}
          </p>

          <div className="mt-3 flex justify-between items-center">
            {isCompleted ? (
              <div className="flex w-full justify-between items-center">
                <span className="text-[9px] font-bold uppercase tracking-widest" style={{ color: theme.text, opacity: 0.8 }}>Mastered</span>
                <span className="material-symbols-outlined text-sm" style={{ color: theme.text }}>check_circle</span>
              </div>
            ) : !isLocked ? (
              <>
                <span className="text-[10px] italic font-semibold" style={{ color: theme.text, opacity: 0.8 }}>Available</span>
                <span className="material-symbols-outlined text-sm" style={{ color: theme.text }}>pending</span>
              </>
            ) : (
               <span className="text-[10px] italic font-semibold" style={{ color: theme.text, opacity: 0.6 }}>Prerequisites Required</span>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
const SkillTreePage = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Graph State
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  
  // Feature State
  const [activeDiscipline, setActiveDiscipline] = useState('All');
  const [curriculumStats, setCurriculumStats] = useState([]);
  const [overallProgress, setOverallProgress] = useState(0);

  useEffect(() => {
    if (!user) {
      navigate('/login', { replace: true });
      return;
    }

    let cancelled = false;

    Promise.all([
      fetch('http://localhost:3001/books').then(r => r.json()),
      fetch('http://localhost:3001/reviews').then(r => r.json())
    ]).then(([booksData, reviewsData]) => {
      if (cancelled) return;

      const readBookIds = new Set(
        reviewsData.filter(r => String(r.userId) === String(user.id)).map(r => String(r.bookId))
      );

      const prereqMap = {}; 
      booksData.forEach(b => prereqMap[b.id] = new Set());
      
      reviewsData.forEach(rev => {
        if (rev.prerequisites && rev.prerequisites.length > 0) {
          rev.prerequisites.forEach(pre => prereqMap[rev.bookId].add(String(pre)));
        }
      });

      const isConnected = (id) => {
        if (prereqMap[id].size > 0) return true;
        return Object.values(prereqMap).some(prereqs => prereqs.has(String(id)));
      };
      
      const connectedBooks = booksData.filter(b => isConnected(b.id));

      if (connectedBooks.length === 0) {
        setLoading(false);
        return; 
      }

      // --- Calculate Idea C: Sidebar Analytics ---
      const stats = CURRICULUM_GROUPS.map(group => {
        const groupBooks = connectedBooks.filter(b => group.match.includes(b.category));
        const total = groupBooks.length;
        const read = groupBooks.filter(b => readBookIds.has(String(b.id))).length;
        return { ...group, total, read, pct: total > 0 ? Math.round((read / total) * 100) : 0 };
      }).filter(g => g.total > 0);
      
      setCurriculumStats(stats);

      // --- Build Map Coordinates ---
      const depths = {};
      const getDepth = (id, visited = new Set()) => {
        if (visited.has(id)) return 0; 
        if (prereqMap[id].size === 0) return 0;
        
        let maxDepth = 0;
        prereqMap[id].forEach(preId => {
          maxDepth = Math.max(maxDepth, getDepth(preId, new Set([...visited, id])));
        });
        return maxDepth + 1;
      };

      connectedBooks.forEach(b => depths[b.id] = getDepth(String(b.id)));

      const processedNodes = [];
      const maxDepth = Math.max(0, ...Object.values(depths));
      let completedCount = 0;

      for (let d = 0; d <= maxDepth; d++) {
        const rowBooks = connectedBooks.filter(b => depths[b.id] === d);
        
        rowBooks.forEach((book, idx) => {
          const strId = String(book.id);
          const isCompleted = readBookIds.has(strId);
          const prereqsMet = Array.from(prereqMap[strId]).every(preId => readBookIds.has(preId));
          
          if (isCompleted) completedCount++;

          processedNodes.push({
            ...book,
            depth: d,
            x: ((idx + 1) * 100) / (rowBooks.length + 1),
            y: ((d + 1) * 100) / (maxDepth + 2), 
            status: isCompleted ? 'completed' : (prereqsMet ? 'available' : 'locked')
          });
        });
      }

      const processedEdges = [];
      processedNodes.forEach(targetNode => {
        const prereqs = prereqMap[targetNode.id];
        prereqs.forEach(preId => {
          const sourceNode = processedNodes.find(n => String(n.id) === String(preId));
          if (sourceNode) {
            processedEdges.push({
              id: `${sourceNode.id}-${targetNode.id}`,
              sourceNode, targetNode,
              x1: sourceNode.x, y1: sourceNode.y,
              x2: targetNode.x, y2: targetNode.y
            });
          }
        });
      });

      setNodes(processedNodes);
      setEdges(processedEdges);
      setOverallProgress(Math.round((completedCount / connectedBooks.length) * 100));
      setLoading(false);

    }).catch(err => {
      if (!cancelled) {
        setError("Failed to consult the archives.");
        setLoading(false);
      }
    });

    return () => { cancelled = true; };
  }, [user, navigate]);

  const uniqueDisciplines = useMemo(() => {
    const cats = new Set(nodes.map(n => n.category));
    return ['All', ...Array.from(cats).sort()];
  }, [nodes]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#fff7f9] font-['Inter'] text-[#1f1a1d]">
      
      <main className="pt-8 pb-12 flex flex-col md:flex-row max-w-[1600px] mx-auto px-6 gap-8 relative z-10">
        
        {/* ══ SIDEBAR LEGEND (Idea C: Analytics) ════════════════════════════ */}
        <aside className="w-full md:w-[320px] flex-shrink-0">
          <div className="sticky top-28 space-y-8 bg-[#fcf1f5] p-8 rounded-2xl border border-[rgba(215,193,196,0.3)] shadow-[0_8px_32px_rgba(90,35,50,0.04)]">
            <div>
              <h2 className="text-3xl mb-1 text-[#5a2332] font-serif italic font-bold tracking-tight">Scholar's Desk</h2>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#847375] font-bold">Prerequisite Mapping</p>
            </div>

            <div className="space-y-6">
               {/* Overall Progress */}
              <div className="pt-2">
                <div className="flex justify-between items-end mb-3">
                  <h3 className="text-[11px] font-bold text-[#1f1a1d] uppercase tracking-[0.15em]">Overall Core</h3>
                  <span className="text-[#5a2332] font-serif italic font-bold">{overallProgress}%</span>
                </div>
                <div className="w-full bg-[#eae0e4] rounded-full h-2 mb-2 overflow-hidden shadow-inner">
                  <div className="bg-gradient-to-r from-[#5a2332] to-[#763948] h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${overallProgress}%` }}></div>
                </div>
              </div>

              {/* Idea C: Curriculum Breakdown */}
              {curriculumStats.length > 0 && (
                <div className="pt-6 border-t border-[rgba(215,193,196,0.4)]">
                  <h3 className="text-[11px] font-bold text-[#1f1a1d] mb-4 uppercase tracking-[0.15em]">Curriculum Breakdown</h3>
                  <div className="space-y-4">
                    {curriculumStats.map(stat => (
                      <div key={stat.id}>
                        <div className="flex justify-between items-center mb-1.5">
                          <span className="text-xs font-semibold text-[#524345]">{stat.name}</span>
                          <span className="text-[10px] font-bold text-[#847375] bg-white px-2 py-0.5 rounded-md border border-[#d7c1c4]">{stat.read} / {stat.total}</span>
                        </div>
                        <div className="w-full bg-[#eae0e4] rounded-full h-1.5 overflow-hidden">
                          <div className="bg-[#b9ab75] h-full rounded-full transition-all duration-1000" style={{ width: `${stat.pct}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Link to="/" className="w-full bg-gradient-to-br from-[#5a2332] to-[#763948] text-white py-3.5 rounded-full flex items-center justify-center gap-2 text-sm font-semibold hover:shadow-lg transition-all decoration-none mt-6">
                <span className="material-symbols-outlined text-base">explore</span>
                Explore Archive
              </Link>
            </div>
          </div>
        </aside>

        {/* ══ SKILL TREE CANVAS ═════════════════════════════════════════════ */}
        <section 
          className="flex-grow bg-[#fcf1f5] rounded-2xl p-8 min-h-[800px] relative overflow-hidden border border-[rgba(215,193,196,0.4)] shadow-[inset_0_4px_24px_rgba(90,35,50,0.04)]"
          style={{ backgroundImage: 'radial-gradient(rgba(215,193,196,0.6) 1.5px, transparent 1.5px)', backgroundSize: '24px 24px' }}
        >
          
          {/* Idea B: Focus Discipline Highlight Bar */}
          {!loading && !error && nodes.length > 0 && (
            <div className="absolute top-6 left-1/2 -translate-x-1/2 z-30 flex gap-2 bg-white/80 backdrop-blur-md px-4 py-2 rounded-full border border-[rgba(215,193,196,0.5)] shadow-sm">
              {uniqueDisciplines.map(disc => {
                const isActive = activeDiscipline === disc;
                return (
                  <button 
                    key={disc}
                    onClick={() => setActiveDiscipline(disc)} 
                    className={`px-4 py-1.5 rounded-full text-[10px] uppercase tracking-wider font-bold transition-all ${isActive ? 'bg-[#5a2332] text-white shadow-md' : 'bg-transparent text-[#847375] hover:bg-[#eae0e4]'}`}
                  >
                    {disc}
                  </button>
                )
              })}
            </div>
          )}

          {loading ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center opacity-50">
               <span className="material-symbols-outlined text-4xl text-[#5a2332] animate-spin mb-4">hourglass_empty</span>
               <p className="font-serif italic text-[#5a2332]">Mapping the archives...</p>
            </div>
          ) : error ? (
             <div className="absolute inset-0 flex flex-col items-center justify-center">
               <div className="bg-[#ffdad6] text-[#93000a] px-6 py-4 rounded-xl text-sm border border-[#ba1a1a]/20 shadow-lg">{error}</div>
            </div>
          ) : nodes.length === 0 ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8">
              <div className="text-4xl mb-4">🕸️</div>
              <h3 className="font-serif text-2xl italic text-[#5a2332] mb-2">The Tree is Barren</h3>
              <p className="text-sm text-[#847375] max-w-md mx-auto leading-relaxed">
                No prerequisite paths have been forged in the archive yet.
              </p>
            </div>
          ) : (
            <>
              {/* SVG LAYER */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" preserveAspectRatio="none" viewBox="0 0 100 100">
                <defs>
                  <marker id="arrowhead" markerWidth="6" markerHeight="4" refX="5" refY="2" orient="auto">
                    <polygon points="0 0, 6 2, 0 4" fill="#5a2332" opacity="0.5" />
                  </marker>
                </defs>
                {edges.map(edge => {
                  const midY = (edge.y1 + edge.y2) / 2;
                  const pathD = `M ${edge.x1} ${edge.y1} C ${edge.x1} ${midY}, ${edge.x2} ${midY}, ${edge.x2} ${edge.y2}`;
                  
                  // Idea B Check: Is this path relevant to the active discipline?
                  const isFocused = activeDiscipline === 'All' || edge.sourceNode.category === activeDiscipline || edge.targetNode.category === activeDiscipline;
                  
                  return (
                    <path 
                      key={edge.id}
                      d={pathD}
                      fill="none" 
                      stroke="#5a2332" 
                      strokeWidth="0.3" 
                      strokeDasharray="1.5 1.5"
                      markerEnd={isFocused ? "url(#arrowhead)" : ""}
                      opacity={isFocused ? 0.6 : 0.05}
                      className="transition-opacity duration-500"
                    />
                  )
                })}
              </svg>

              {/* HTML NODES LAYER */}
              {nodes.map(node => (
                <TreeNode 
                  key={node.id} 
                  node={node} 
                  isFocused={activeDiscipline === 'All' || node.category === activeDiscipline} 
                />
              ))}
            </>
          )}
        </section>
      </main>
    </div>
  );
};

export default SkillTreePage;