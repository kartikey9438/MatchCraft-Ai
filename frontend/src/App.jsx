import React, { useState, useEffect } from 'react';
import API_URL from './config';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import UploadPage from './pages/UploadPage';
import MatchResults from './pages/MatchResults';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState('landing');
  const [navigationArgs, setNavigationArgs] = useState({});

  // Verify token on load
  useEffect(() => {
    const verifyUser = async () => {
      if (!token) {
        setLoading(false);
        setCurrentPage('landing');
        return;
      }

      try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (response.ok) {
          setUser(data.user);
          setCurrentPage('dashboard');
        } else {
          // Token is expired/invalid
          handleLogout();
        }
      } catch (err) {
        console.error('Failed to verify token:', err.message);
        handleLogout();
      } finally {
        setLoading(false);
      }
    };

    verifyUser();
  }, [token]);

  const handleAuthSuccess = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setToken('');
    setCurrentPage('landing');
  };

  const handleNavigate = (page, args = {}) => {
    setNavigationArgs(args);
    setCurrentPage(page);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'landing':
        return <LandingPage onNavigate={handleNavigate} />;
      case 'auth':
        return (
          <AuthPage 
            initialMode={navigationArgs.mode || 'login'} 
            onAuthSuccess={handleAuthSuccess} 
            onNavigate={handleNavigate} 
          />
        );
      case 'dashboard':
        return <Dashboard token={token} onNavigate={handleNavigate} />;
      case 'upload':
        return <UploadPage token={token} onNavigate={handleNavigate} />;
      case 'results':
        return (
          <MatchResults 
            token={token} 
            resumeId={navigationArgs.resumeId} 
            filename={navigationArgs.filename}
            initialMatches={navigationArgs.initialMatches}
            onNavigate={handleNavigate} 
          />
        );
      default:
        return <LandingPage onNavigate={handleNavigate} />;
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', gap: '16px' }}>
        <div className="spinner" />
        <p style={{ color: 'var(--text-secondary)' }}>Verifying credentials...</p>
      </div>
    );
  }

  return (
    <div>
      <Navbar 
        user={user} 
        currentPage={currentPage}
        onNavigate={handleNavigate} 
        onLogout={handleLogout} 
      />
      <main style={{ minHeight: 'calc(100vh - 80px)' }}>
        {renderPage()}
      </main>
    </div>
  );
}
