import { useCallback } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import './App.css';
import Dashboard from './components/Dashboard.jsx';
import Login from './components/Login.jsx';
import AuthGuard from './components/AuthGuard.jsx';
import { useLocalStorage } from './hooks/useLocalStorage.js';
import { DashboardStateProvider } from './context/DashboardState.jsx';

export default function App() {
  const navigate = useNavigate();
  const [session, setSession] = useLocalStorage('session', null);

  const handleLogin = useCallback(
    (user) => {
      setSession(user);
      navigate('/', { replace: true });
    },
    [navigate, setSession]
  );

  const handleLogout = useCallback(() => {
    setSession(null);
    navigate('/login');
  }, [navigate, setSession]);

  const isAuthed = Boolean(session);

  return (
    <DashboardStateProvider>
      <div className="app-shell">
        <header className="app-header">
          <div className="brand">
            <div className="brand-mark">A</div>
            <div>Anchor Analytics</div>
          </div>
          {isAuthed ? (
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <div className="tag">{session.email}</div>
              <button className="button secondary" onClick={handleLogout}>
                Logout
              </button>
            </div>
          ) : (
            <div className="tag">Guest</div>
          )}
        </header>

        <Routes>
          <Route
            path="/login"
            element={isAuthed ? <Navigate to="/" replace /> : <Login onLogin={handleLogin} />}
          />
          <Route
            path="/"
            element={
              <AuthGuard isAuthed={isAuthed}>
                <Dashboard />
              </AuthGuard>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </DashboardStateProvider>
  );
}

