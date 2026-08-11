import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, StatusBadge, Button } from './UI';
import { FileText, Brain, Activity, User, ChevronLeft } from 'lucide-react';
import SpecialistFinder from './SpecialistFinder';

const AnalysisView = ({ reportId, onBack }) => {
  const [analysis, setAnalysis] = useState(null);
  const [params, setParams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const config = { headers: { Authorization: `Bearer ${token}` } };
        
        // 1. Try to get existing analysis first
        let analysisRes;
        try {
          analysisRes = await axios.get(`http://localhost:8001/analysis/${reportId}`, config);
        } catch (getErr) {
          // 2. If not found, trigger the analysis run
          if (getErr.response?.status === 404) {
             console.log("Analysis not found, triggering run...");
             await axios.post(`http://localhost:8001/analysis/run/${reportId}`, {}, config);
             analysisRes = await axios.get(`http://localhost:8001/analysis/${reportId}`, config);
          } else {
            throw getErr;
          }
        }

        const paramsRes = await axios.get(`http://localhost:8001/analysis/parameters/${reportId}`, config);
        
        setAnalysis(analysisRes.data);
        setParams(Array.isArray(paramsRes.data) ? paramsRes.data : []);
      } catch (err) {
        console.error('Failed to fetch analysis:', err);
        setAnalysis({ error: true, message: err.response?.data?.detail || err.message });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [reportId]);

  if (loading) return (
    <div className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <Brain size={64} className="pulse" color="var(--primary)" style={{ marginBottom: '2rem' }} />
      <h2 style={{ fontSize: '1.75rem', fontWeight: 700 }}>AI is processing your clinical data...</h2>
      <p style={{ color: 'var(--text-muted)' }}>Extracting biomarkers and generating insights</p>
    </div>
  );
  
  if (analysis?.error || !analysis) return (
    <div className="container" style={{ textAlign: 'center', padding: '5rem 2rem' }}>
      <Activity size={48} color="var(--danger)" style={{ marginBottom: '1.5rem' }} />
      <h2 style={{ color: '#fff', marginBottom: '1rem' }}>Analysis Unavailable</h2>
      <p style={{ color: 'var(--text-muted)', maxWidth: '500px', margin: '0 auto 2rem auto' }}>
        {analysis?.message || "We encountered an issue while retrieving your clinical insights. Please try refreshing or check back in a few moments."}
      </p>
      <Button onClick={onBack} variant="secondary">Back to Dashboard</Button>
    </div>
  );

  return (
    <div className="container" style={{ paddingBottom: '5rem' }}>
      <button 
        onClick={onBack} 
        className="glass-link" 
        style={{ 
          marginBottom: '2.5rem', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.6rem', 
          background: 'none', 
          border: 'none', 
          color: 'var(--text-muted)',
          cursor: 'pointer',
          padding: '0.5rem 0',
          fontSize: '0.95rem',
          fontWeight: 600,
          transition: 'color 0.2s'
        }}
        onMouseEnter={e => e.target.style.color = '#fff'}
        onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}
      >
        <ChevronLeft size={18} /> Back to Dashboard
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.8fr) 1fr', gap: '2.5rem', alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
          <Card className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
            <div style={{ padding: '2rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Extracted Clinical Biomarkers</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', fontWeight: 700, fontSize: '0.8rem' }}>
                <Activity size={16} /> DATA VERIFIED
              </div>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.02)', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                    <th style={{ padding: '1rem 2rem' }}>Parameter</th>
                    <th style={{ padding: '1rem 2rem' }}>Result</th>
                    <th style={{ padding: '1rem 2rem' }}>Reference Range</th>
                    <th style={{ padding: '1rem 2rem', textAlign: 'right' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {params.map(p => (
                    <tr key={p.id} style={{ borderBottom: '1px solid var(--glass-border)', transition: 'background 0.2s' }}>
                      <td style={{ padding: '1.25rem 2rem', fontWeight: 600 }}>{p.parameter_name}</td>
                      <td style={{ padding: '1.25rem 2rem', color: 'var(--text-main)' }}>
                        <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>{p.value}</span>
                        <span style={{ marginLeft: '0.4rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{p.unit}</span>
                      </td>
                      <td style={{ padding: '1.25rem 2rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>{p.normal_range}</td>
                      <td style={{ padding: '1.25rem 2rem', textAlign: 'right' }}><StatusBadge status={p.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card title="Expert Clinician Perspective" className="glass-card" style={{ 
            borderLeft: '4px solid var(--primary)',
            background: 'linear-gradient(to right, rgba(99, 102, 241, 0.05), transparent)'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <div style={{ display: 'flex', gap: '1.5rem' }}>
                <div style={{ 
                  flexShrink: 0, 
                  width: '44px', 
                  height: '44px', 
                  borderRadius: '12px', 
                  background: 'rgba(99, 102, 241, 0.15)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  border: '1px solid rgba(99, 102, 241, 0.3)'
                }}>
                  <Brain size={24} color="var(--primary)" />
                </div>
                <div style={{ lineHeight: '1.7', fontSize: '1rem', color: 'var(--text-main)', whiteSpace: 'pre-wrap' }}>
                  {analysis?.doctor_explanation}
                </div>
              </div>
              
              {analysis?.differential_diagnosis && (
                <div style={{ 
                  padding: '1.5rem', 
                  background: 'rgba(255,255,255,0.03)', 
                  borderRadius: '16px', 
                  border: '1px solid var(--glass-border)',
                  boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.05)'
                }}>
                  <h4 style={{ margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.95rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--primary)' }}>
                    <Activity size={18} /> Differential Diagnosis Insights
                  </h4>
                  <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.6 }}>{analysis.differential_diagnosis}</p>
                </div>
              )}
            </div>
          </Card>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <Card className="glass-card" style={{ 
            borderLeft: '4px solid var(--secondary)',
            background: 'linear-gradient(to right, rgba(45, 212, 191, 0.05), transparent)'
          }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <User size={20} color="var(--secondary)" /> Simple Patient Insight
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <p style={{ fontSize: '1rem', color: 'var(--text-main)', lineHeight: '1.7', margin: 0 }}>
                {analysis?.patient_explanation}
              </p>

              {analysis?.lifestyle_playbook && (
                <div style={{ 
                  padding: '1.5rem', 
                  background: 'rgba(45, 212, 191, 0.08)', 
                  borderRadius: '16px', 
                  border: '1px solid rgba(45, 212, 191, 0.1)'
                }}>
                  <h4 style={{ margin: '0 0 0.75rem 0', color: 'var(--secondary)', fontSize: '1rem', fontWeight: 800 }}>📋 Recommended Playbook</h4>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', fontStyle: 'italic', margin: 0, lineHeight: 1.6 }}>{analysis.lifestyle_playbook}</p>
                </div>
              )}
            </div>
          </Card>
          
          <Card className="glass-card" style={{ textAlign: 'center', padding: '2.5rem' }}>
            <h4 style={{ margin: '0 0 1.5rem 0', fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Confidence Score</h4>
            <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="120" height="120">
                <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                <circle cx="60" cy="60" r="54" fill="none" stroke="var(--secondary)" strokeWidth="8" 
                  strokeDasharray={339} 
                  strokeDashoffset={339 - (339 * (analysis?.confidence_score || 0))} 
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dashoffset 1s ease-out' }} 
                />
              </svg>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <h2 style={{ fontSize: '2.5rem', fontWeight: 800, margin: 0, color: '#fff' }}>
                  {Math.round((analysis?.confidence_score || 0) * 100)}%
                </h2>
              </div>
            </div>
            <p style={{ marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500 }}>AI Accuracy Projection</p>
          </Card>
        </div>
      </div>

      <SpecialistFinder reportId={reportId} />
    </div>
  );
};

export default AnalysisView;
