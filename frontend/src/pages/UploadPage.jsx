import React, { useState, useRef } from 'react';
import API_URL from '../config';
import { Upload, FileText, AlertTriangle, ArrowLeft, Loader } from 'lucide-react';

export default function UploadPage({ token, onNavigate }) {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const validateFile = (selectedFile) => {
    setError('');
    const allowedExtensions = ['.pdf', '.txt'];
    const extension = selectedFile.name.substring(selectedFile.name.lastIndexOf('.')).toLowerCase();
    
    if (!allowedExtensions.includes(extension)) {
      setError('Unsupported file type. Please upload a PDF or TXT resume.');
      return false;
    }

    if (selectedFile.size > 2 * 1024 * 1024) {
      setError('File is too large. Max file size is 2MB.');
      return false;
    }

    return true;
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (validateFile(droppedFile)) {
        setFile(droppedFile);
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (validateFile(selectedFile)) {
        setFile(selectedFile);
      }
    }
  };

  const handleUploadSubmit = async () => {
    if (!file) return;

    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const response = await fetch(`${API_URL}/api/resumes/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to analyze resume');
      }

      // Navigate to results with new data
      onNavigate('results', { 
        resumeId: data.resume.id, 
        filename: data.resume.filename,
        initialMatches: data.matches
      });

    } catch (err) {
      console.error('Upload Error:', err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div style={{ marginTop: '32px' }}>
        <button 
          className="btn btn-secondary" 
          onClick={() => onNavigate('dashboard')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </button>
      </div>

      <div className="glass-panel upload-wrapper">
        <div className="upload-header">
          <h2>Upload Resume</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Choose a document to begin job alignment scoring</p>
        </div>

        {error && (
          <div className="alert alert-error">
            <AlertTriangle size={20} />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div style={{ padding: '40px 0' }}>
            <Loader className="spinner" />
            <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginTop: '20px', marginBottom: '8px' }}>Analyzing Resume Structure</h3>
            <p style={{ color: 'var(--text-secondary)' }}>Extracting skills and computing career alignments. Please wait...</p>
          </div>
        ) : (
          <>
            <div 
              className={`upload-dropzone ${dragActive ? 'active' : ''}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                style={{ display: 'none' }}
                onChange={handleFileChange}
                accept=".pdf,.txt"
              />
              
              <div className="upload-icon">
                <Upload size={48} />
              </div>
              
              {file ? (
                <div>
                  <p style={{ fontWeight: '600', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                    <FileText size={18} />
                    {file.name}
                  </p>
                  <p className="upload-hint" style={{ marginTop: '4px' }}>
                    {(file.size / 1024).toFixed(1)} KB — Click or drag to change file
                  </p>
                </div>
              ) : (
                <div>
                  <p style={{ fontWeight: '600' }}>Drag & Drop your resume here</p>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>or click to browse local files</p>
                </div>
              )}
              
              <span className="upload-hint">Supported Formats: PDF, TXT (Max 2MB)</span>
            </div>

            {file && (
              <button 
                className="btn btn-primary" 
                style={{ width: '100%', marginTop: '24px', padding: '14px' }}
                onClick={handleUploadSubmit}
              >
                Analyze & Match Resume
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
