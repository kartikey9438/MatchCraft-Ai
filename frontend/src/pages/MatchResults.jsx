import React, { useEffect, useState } from 'react';
import { ArrowLeft, Sparkles, MapPin, DollarSign, Briefcase, ChevronDown, ChevronUp, CheckCircle2, XCircle, FileText, Info } from 'lucide-react';
import API_URL from '../config';

export default function MatchResults({ token, resumeId, filename, initialMatches, onNavigate }) {
  const [matches, setMatches] = useState(initialMatches || []);
  const [loading, setLoading] = useState(!initialMatches);
  const [error, setError] = useState('');
  const [expandedJobId, setExpandedJobId] = useState(null);

  useEffect(() => {
    if (initialMatches) return;

    const fetchMatches = async () => {
      try {
        const response = await fetch(`${API_URL}/api/resumes/match/${resumeId}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Failed to fetch match details');
        }

        setMatches(data.matches || []);
      } catch (err) {
        console.error('Fetch Matches Error:', err.message);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMatches();
  }, [resumeId, token, initialMatches]);

  const toggleExpand = (jobId) => {
    setExpandedJobId(expandedJobId === jobId ? null : jobId);
  };

  // Compute metrics
  const bestMatch = matches.length > 0 ? matches[0] : null;
  const bestScore = bestMatch ? bestMatch.score : 0;
  
  const highFitsCount = matches.filter(m => m.score >= 75).length;
  const midFitsCount = matches.filter(m => m.score >= 50 && m.score < 75).length;

  const getMatchClass = (score) => {
    if (score >= 75) return 'high';
    if (score >= 50) return 'mid';
    return 'low';
  };

  // SVGs for circular progress
  const strokeDasharray = 2 * Math.PI * 60; // radius is 60
  const strokeDashoffset = strokeDasharray - (bestScore / 100) * strokeDasharray;

  return (
    <div className="container" style={{ paddingBottom: '80px' }}>
      <div style={{ marginTop: '32px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button 
          className="btn btn-secondary" 
          onClick={() => onNavigate('dashboard')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </button>
        <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <FileText size={16} />
          Analyzing: <strong>{filename}</strong>
        </span>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '100px 0' }}>
          <div className="spinner" />
          <p style={{ color: 'var(--text-secondary)' }}>Matching skills against target job profiles...</p>
        </div>
      ) : error ? (
        <div className="alert alert-error">
          <span>{error}</span>
        </div>
      ) : matches.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '60px 40px' }}>
          <p style={{ color: 'var(--text-secondary)' }}>No jobs found in database to evaluate.</p>
        </div>
      ) : (
        <div className="results-grid">
          {/* Left Column: Summary Card */}
          <div className="glass-panel match-summary-card">
            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '24px', textAlign: 'center' }}>Match Performance</h3>
            
            <div className="score-radial">
              <svg width="140" height="140">
                <defs>
                  <linearGradient id="score-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="var(--primary)" />
                    <stop offset="100%" stopColor="var(--secondary)" />
                  </linearGradient>
                </defs>
                <circle className="bg" cx="70" cy="70" r="60" />
                <circle 
                  className="progress" 
                  cx="70" 
                  cy="70" 
                  r="60" 
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
              <div className="score-number">
                {bestScore}%
                <span>Match Fit</span>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Best Alignment:</span>
                <span style={{ fontWeight: '700', color: 'var(--primary)' }}>{bestMatch ? bestMatch.job_title : 'N/A'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>High Suitability Fits:</span>
                <span style={{ fontWeight: '700', color: 'var(--success)' }}>{highFitsCount} roles</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Moderate Fits:</span>
                <span style={{ fontWeight: '700', color: 'var(--warning)' }}>{midFitsCount} roles</span>
              </div>
            </div>
            
            <div style={{ marginTop: '24px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px', fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', gap: '8px' }}>
              <Info size={28} style={{ flexShrink: 0, color: 'var(--primary)' }} />
              <p>Score is based on matching direct required skills (85%) and general description context (15%).</p>
            </div>
          </div>

          {/* Right Column: Matched Job Cards */}
          <div>
            <h2 className="job-matches-title">
              <Sparkles size={24} color="var(--primary)" />
              Suitable Job Alignments
            </h2>

            {matches.map((match) => {
              const jobId = match.job.id;
              const isExpanded = expandedJobId === jobId;
              const matchClass = getMatchClass(match.score);
              const scoreLabel = match.score >= 75 ? 'Strong Fit' : match.score >= 50 ? 'Moderate Fit' : 'Low Alignment';

              return (
                <div key={jobId} className={`glass-panel job-card match-${matchClass}`}>
                  <div className="job-header">
                    <div className="job-title">
                      <h3>{match.job.title}</h3>
                      <div className="job-company">
                        <Briefcase size={16} />
                        {match.job.company}
                      </div>
                    </div>
                    <div className={`job-badge match-${matchClass}`}>
                      {match.score}% - {scoreLabel}
                    </div>
                  </div>

                  <div className="job-details-meta">
                    <span>
                      <MapPin size={14} />
                      {match.job.location}
                    </span>
                    <span>
                      <DollarSign size={14} />
                      {match.job.salary_range}
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px' }}>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <span className="skill-tag matched" style={{ fontSize: '0.75rem' }}>
                        {match.matched_skills.length} Skills Matched
                      </span>
                      {match.missing_skills.length > 0 && (
                        <span className="skill-tag missing" style={{ fontSize: '0.75rem' }}>
                          {match.missing_skills.length} Skills to Gain
                        </span>
                      )}
                    </div>
                    <button 
                      className="btn btn-secondary" 
                      onClick={() => toggleExpand(jobId)}
                      style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      {isExpanded ? 'Collapse Details' : 'View Requirements'}
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>

                  {isExpanded && (
                    <div style={{ marginTop: '24px', borderTop: '1px solid var(--border-color)', paddingTop: '24px' }}>
                      <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>About the Role</h4>
                      <p className="job-description">{match.job.description}</p>
                      
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px', marginTop: '20px' }}>
                        <div>
                          <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <CheckCircle2 size={16} color="var(--success)" />
                            Your Matching Skills ({match.matched_skills.length})
                          </h4>
                          <div className="skills-list">
                            {match.matched_skills.length > 0 ? (
                              match.matched_skills.map((skill, i) => (
                                <span key={i} className="skill-tag matched">{skill}</span>
                              ))
                            ) : (
                              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>None. Add these to your resume to increase visibility.</span>
                            )}
                          </div>
                        </div>

                        {match.missing_skills.length > 0 && (
                          <div>
                            <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <XCircle size={16} color="var(--warning)" />
                              Skills to Gain for this Role ({match.missing_skills.length})
                            </h4>
                            <div className="skills-list">
                              {match.missing_skills.map((skill, i) => (
                                <span key={i} className="skill-tag missing">{skill}</span>
                              ))}
                            </div>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '8px' }}>
                              💡 <em>Tip: Acquire these skills or add keywords representing them to improve your matching score!</em>
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
