import React, { useState } from 'react';
import axios from 'axios';
import { Button, Card } from './UI';
import { Upload, FileText, CheckCircle, AlertCircle } from 'lucide-react';

const ReportUploader = ({ patientId, onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError(null);
  };

  const handleUpload = async () => {
    if (!file) return;
    if (!patientId) {
      setError('System Error: Patient ID is missing. Please try logging out and back in.');
      return;
    }
    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`http://localhost:8001/reports/upload?patient_id=${patientId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });
      onUploadSuccess(response.data);
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || 'Analysis failed. Please ensure the file is a valid medical report.';
      setError(msg);
      console.error('Upload Error:', err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Card className="glass-card" style={{ padding: '2rem' }}>
      <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Upload size={20} color="var(--primary)" /> Smart Report Analysis
      </h3>
      
      <div 
        style={{ 
          border: '2px dashed var(--glass-border)', 
          borderRadius: '1.25rem', 
          padding: '3rem 1.5rem', 
          textAlign: 'center',
          background: 'rgba(255,255,255,0.01)',
          marginBottom: '1.5rem',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          cursor: 'pointer',
          position: 'relative'
        }}
        className="upload-dropzone"
        onMouseEnter={e => {
          e.currentTarget.style.borderColor = 'var(--primary)';
          e.currentTarget.style.background = 'rgba(99, 102, 241, 0.05)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.borderColor = 'var(--glass-border)';
          e.currentTarget.style.background = 'rgba(255,255,255,0.01)';
        }}
        onClick={() => document.getElementById('fileInput').click()}
      >
        <div style={{ 
          width: '64px', 
          height: '64px', 
          background: 'rgba(99, 102, 241, 0.1)', 
          borderRadius: '50%', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          margin: '0 auto 1.5rem',
          border: '1px solid rgba(99, 102, 241, 0.2)'
        }}>
          <FileText size={32} color="var(--primary)" />
        </div>
        
        <p style={{ color: '#fff', fontWeight: 600, fontSize: '1rem', marginBottom: '0.5rem' }}>
          {file ? file.name : 'Click to select medical report'}
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          PDF, PNG, or Word Documents • Max 10MB
        </p>
        
        <input 
          type="file" 
          accept=".pdf,.doc,.docx,.png" 
          onChange={handleFileChange} 
          style={{ display: 'none' }} 
          id="fileInput"
        />
      </div>

      {error && (
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.75rem', 
          padding: '1rem', 
          background: 'rgba(244, 63, 94, 0.1)', 
          borderRadius: '12px', 
          color: 'var(--danger)',
          fontSize: '0.875rem',
          marginBottom: '1.5rem',
          border: '1px solid rgba(244, 63, 94, 0.2)'
        }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <Button 
        onClick={(e) => { e.stopPropagation(); handleUpload(); }} 
        disabled={!file || uploading} 
        style={{ 
          width: '100%', 
          padding: '1rem', 
          fontSize: '1rem',
          boxShadow: file ? '0 10px 20px -5px var(--primary-glow)' : 'none'
        }}
      >
        {uploading ? (
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="spinner-small" /> Initializing AI Analysis...
          </span>
        ) : (
          <>Generate Clinical Insights</>
        )}
      </Button>
    </Card>
  );
};

export default ReportUploader;
