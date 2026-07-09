import React from 'react';
import { Briefcase, LogOut, User, LayoutDashboard, UploadCloud } from 'lucide-react';

export default function Navbar({ user, currentPage, onNavigate, onLogout }) {
  return (
    <header className="navbar">
      <div className="container nav-container">
        <div 
          className="logo" 
          style={{ cursor: 'pointer' }} 
          onClick={() => onNavigate(user ? 'dashboard' : 'landing')}
        >
          <Briefcase size={28} />
          <span>MatchCraft AI</span>
        </div>
        
        <nav className="nav-links">
          {user ? (
            <>
              <button 
                className={`btn btn-secondary ${currentPage === 'dashboard' ? 'active' : ''}`}
                onClick={() => onNavigate('dashboard')}
                style={{ background: currentPage === 'dashboard' ? 'rgba(6, 182, 212, 0.1)' : 'transparent', border: 'none' }}
              >
                <LayoutDashboard size={18} />
                Dashboard
              </button>
              <button 
                className={`btn btn-primary`}
                onClick={() => onNavigate('upload')}
                style={{ padding: '8px 16px' }}
              >
                <UploadCloud size={18} />
                Match Resume
              </button>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginLeft: '12px', borderLeft: '1px solid var(--border-color)', paddingLeft: '20px' }}>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <User size={16} />
                  {user.email}
                </span>
                <button 
                  className="btn btn-accent" 
                  onClick={onLogout}
                  style={{ padding: '8px 12px' }}
                  title="Sign Out"
                >
                  <LogOut size={16} />
                </button>
              </div>
            </>
          ) : (
            <>
              <button className="btn btn-secondary" onClick={() => onNavigate('auth', { mode: 'login' })}>
                Log In
              </button>
              <button className="btn btn-primary" onClick={() => onNavigate('auth', { mode: 'register' })}>
                Get Started
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
