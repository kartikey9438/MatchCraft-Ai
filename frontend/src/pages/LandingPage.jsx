import React from 'react';
import { UploadCloud, Shield, CheckCircle, Award } from 'lucide-react';

export default function LandingPage({ onNavigate }) {
  return (
    <div className="container">
      <section className="hero">
        <span className="hero-tag">Automated Talent Alignment</span>
        <h1>
          Find Your Perfect Career Path with <span className="gradient-text">MatchCraft AI</span>
        </h1>
        <p className="hero-subtitle">
          Upload your resume in seconds. Our parsing system instantly matches your skills against top-tier tech roles, showing you exactly where you stand and what skills you need.
        </p>
        <div style={{ display: 'flex', gap: '16px' }}>
          <button className="btn btn-primary" onClick={() => onNavigate('auth', { mode: 'register' })}>
            Upload Resume Now
          </button>
          <button className="btn btn-secondary" onClick={() => onNavigate('auth', { mode: 'login' })}>
            Sign In
          </button>
        </div>
      </section>

      <section className="features-grid">
        <div className="glass-panel feature-card">
          <div className="feature-icon-wrapper">
            <UploadCloud size={24} />
          </div>
          <h3>Secure In-Memory Parsing</h3>
          <p>
            Upload PDF or TXT files. Resumes are parsed instantly in-memory. We do not store raw document files on disk, ensuring absolute data privacy.
          </p>
        </div>

        <div className="glass-panel feature-card">
          <div className="feature-icon-wrapper">
            <Award size={24} />
          </div>
          <h3>Detailed Skill Matching</h3>
          <p>
            Compare your skillset against active job requirements. Get immediate transparency on matching score percentages and missing competencies.
          </p>
        </div>

        <div className="glass-panel feature-card">
          <div className="feature-icon-wrapper">
            <Shield size={24} />
          </div>
          <h3>Hardened Security Standards</h3>
          <p>
            Equipped with parameter protection, encrypted authentication tokens, Helmet security headers, and rate limits to block brute-forcing.
          </p>
        </div>
      </section>
    </div>
  );
}
