import React, { useEffect, useState } from 'react';
import API_URL from '../config';
import { FileText, Calendar, Compass, ArrowRight, Plus, Sparkles, Loader } from 'lucide-react';

export default function Dashboard({ token, onNavigate }) {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await fetch(`${API_URL}/api/resumes/history`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Failed to fetch history');
        }

        setResumes(data.resumes || []);
      } catch (err) {
        console.error('History Fetch Error:', err.message);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [token]);

  return (
    <div className="container" style={{ paddingBottom: '60px' }}>
      <div className="dashboard-header">
        <div className="dashboard-title">
          <h2>Your Resume Workspace</h2>
          <p>Analyze, align, and review matching options</p>
        </div>
        <button className="btn btn-primary" onClick={() => onNavigate('upload')}>
          <Plus size={18} />
          New Analysis
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <Loader className="spinner" />
          <p style={{ color: 'var(--text-secondary)' }}>Loading your workspace...</p>
        </div>
      ) : error ? (
        <div className="alert alert-error" style={{ margin: '40px 0' }}>
          <span>{error}</span>
        </div>
      ) : resumes.length === 0 ? (
        <div 
          className="glass-panel" 
          style={{ 
            textAlign: 'center', 
            padding: '80px 40px', 
            maxWidth: '600px', 
            margin: '40px auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '24px' 
          }}
        >
          <div 
            style={{ 
              background: 'rgba(6, 182, 212, 0.1)', 
              color: 'var(--primary)', 
              width: '72px', 
              height: '72px', 
              borderRadius: '50%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center' 
            }}
          >
            <Compass size={36} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.4rem', fontWeight: '700', marginBottom: '8px' }}>No Resumes Found</h3>
            <p style={{ color: 'var(--text-secondary)' }}>
              Let's analyze your skills! Upload your resume and match it against our job database to find suitable career roles.
            </p>
          </div>
          <button className="btn btn-primary" onClick={() => onNavigate('upload')}>
            Upload Your First Resume
            <ArrowRight size={16} />
          </button>
        </div>
      ) : (
        <div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={18} color="var(--primary)" />
            Recent Uploads ({resumes.length})
          </h3>
          
          <div className="history-grid">
            {resumes.map((resume) => (
              <div key={resume.id} className="glass-panel history-card">
                <div className="history-meta">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--primary)', marginBottom: '8px' }}>
                    <FileText size={20} />
                    <h3 title={resume.filename}>{resume.filename}</h3>
                  </div>
                  <span>
                    <Calendar size={12} style={{ marginRight: '4px', display: 'inline', verticalAlign: 'middle' }} />
                    {new Date(resume.uploaded_at).toLocaleDateString(undefined, { 
                      year: 'numeric', 
                      month: 'short', 
                      day: 'numeric', 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </span>
                  
                  <div className="skills-list">
                    {resume.extracted_skills && resume.extracted_skills.length > 0 ? (
                      resume.extracted_skills.slice(0, 5).map((skill, idx) => (
                        <span key={idx} className="skill-tag">{skill}</span>
                      ))
                    ) : (
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No skills extracted</span>
                    )}
                    {resume.extracted_skills && resume.extracted_skills.length > 5 && (
                      <span className="skill-tag" style={{ background: 'rgba(255,255,255,0.08)' }}>
                        +{resume.extracted_skills.length - 5} more
                      </span>
                    )}
                  </div>
                </div>

                <button 
                  className="btn btn-secondary" 
                  style={{ width: '100%', marginTop: '16px' }}
                  onClick={() => onNavigate('results', { resumeId: resume.id, filename: resume.filename })}
                >
                  View Job Matches
                  <ArrowRight size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
