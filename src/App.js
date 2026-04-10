import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';

// ─── Pages (stub imports — swap with real pages as you build them) ───────────
import Navbar       from './components/Navbar';
import HomePage     from './pages/HomePage';
import LoginPage    from './pages/LoginPage';
import SignupPage   from './pages/SignupPage';
import BookDetailsPage from './pages/BookDetailsPage';
import ProfilePage  from './pages/ProfilePage';
import ArchiveOraclePage from './pages/ArchiveOraclePage';
import SkillTreePage     from './pages/SkillTreePage';
import CampusLendingMapPage from './pages/CampusLendingMapPage';

// ─────────────────────────────────────────────────────────────────────────────
//  Auth Context
//  Exported so any component can consume it via: useContext(AuthContext)
//  or the custom hook in hooks/useAuth.js
// ─────────────────────────────────────────────────────────────────────────────
export const AuthContext = createContext(null);

// ─────────────────────────────────────────────────────────────────────────────
//  ProtectedRoute
//  Wraps any route that requires an authenticated session.
//  Redirects unauthenticated users to /login and restores the
//  originally-requested path after successful login via `state`.
// ─────────────────────────────────────────────────────────────────────────────
const ProtectedRoute = ({ children }) => {
  const { user } = useContext(AuthContext);
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// ─────────────────────────────────────────────────────────────────────────────
//  Conditional Navbar
//  Hides the global Navbar on pages that have their own custom headers
// ─────────────────────────────────────────────────────────────────────────────
const ConditionalNavbar = () => {
  const location = useLocation();
  const path = location.pathname.toLowerCase();

  // Hide global navbar on auth pages
  if (path.includes('/login') || path.includes('/signup')) {
    return null;
  }
  
  return <Navbar />;
};
// ─────────────────────────────────────────────────────────────────────────────
//  ScrollToTop
//  Ensures every page navigation starts at the very top of the window.
// ─────────────────────────────────────────────────────────────────────────────
const ScrollToTop = () => {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);
  return null;
};

// ─────────────────────────────────────────────────────────────────────────────
//  App
// ─────────────────────────────────────────────────────────────────────────────
function App() {
  /**
   * Lazy initialiser: reads from localStorage once on mount so that
   * refreshing the page never causes an unauthenticated flash.
   */
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('scholar_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      // Corrupt localStorage value — start fresh.
      localStorage.removeItem('scholar_user');
      return null;
    }
  });

  // ── Auth helpers passed via context ────────────────────────────────────────

  /**
   * Persist a user object to both React state and localStorage.
   * Called by LoginPage and SignupPage after a successful auth flow.
   */
  const login = (userData) => {
    localStorage.setItem('scholar_user', JSON.stringify(userData));
    setUser(userData);
  };

  /**
   * Clear session from both React state and localStorage.
   * Called by Navbar logout button.
   */
  const logout = () => {
    localStorage.removeItem('scholar_user');
    setUser(null);
  };

  /**
   * Update specific fields on the stored user without a full re-login.
   * Useful for profile edits (e.g., change city/name).
   */
  const updateUser = (patch) => {
    setUser((prev) => {
      const updated = { ...prev, ...patch };
      localStorage.setItem('scholar_user', JSON.stringify(updated));
      return updated;
    });
  };

  // ── Context value ───────────────────────────────────────────────────────────
  const authValue = { user, login, logout, updateUser };

  return (
    <AuthContext.Provider value={authValue}>
      <BrowserRouter>
        <ScrollToTop />
        {/*
         * Navbar is rendered outside <Routes> so it appears on every page.
         * Pages that need a completely custom header (Login, Signup) render
         * their own header internally and should hide the global Navbar —
         * pass a `noNav` prop or use a layout route pattern if needed.
         */}
        <ConditionalNavbar />

        <Routes>
          {/* ── Public routes ─────────────────────────────────────────────── */}
          <Route path="/"         element={<HomePage />} />
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/signup"   element={<SignupPage />} />
          <Route path="/books/:id" element={<BookDetailsPage />} />
          <Route path="/oracle"      element={<ArchiveOraclePage />} />

          {/* ── Protected routes ──────────────────────────────────────────── */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/skill-tree"
            element={
              <ProtectedRoute>
                <SkillTreePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lending-map"
            element={
              <ProtectedRoute>
                <CampusLendingMapPage />
              </ProtectedRoute>
            }
          />

          {/* ── 404 fallback ───────────────────────────────────────────────── */}
        </Routes>
      </BrowserRouter>
    </AuthContext.Provider>
  );
}

export default App;