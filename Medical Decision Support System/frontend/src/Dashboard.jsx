import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Navbar, Card, Button, StatusBadge } from './components/UI';
import ReportUploader from './components/ReportUploader';
import AnalysisView from './components/AnalysisView';
import TrendsDashboard from './components/TrendsDashboard';
import { useAuth } from './context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [view, setView] = useState('dashboard'); // dashboard, upload, analysis, trends
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReportId, setSelectedReportId] = useState(null);

  const fetchReports = async () => {
    try {
      const token = localStorage.getItem('token');
      const patientId = user?.patients?.id;
      if (!patientId) return;
      
      const response = await axios.get(`http://localhost:8001/reports/list/${patientId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReports(response.data);
    } catch (err) {
      console.error('Failed to fetch reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      if (user.role === 'doctor') {
        navigate('/doctor/portal');
      } else if (user.role === 'admin') {
        navigate('/admin');
      } else {
        fetchReports();
      }
    }
  }, [user]);

  const handleUploadSuccess = (report) => {
    setView('analysis');
    setSelectedReportId(report.id);
    fetchReports();
  };

  if (view === 'upload') return <div className="min-h-screen"><Navbar /><main className="container"><ReportUploader patientId={user?.patients?.id} onUploadSuccess={handleUploadSuccess} /></main></div>;
  if (view === 'analysis') return <div className="min-h-screen"><Navbar /><AnalysisView reportId={selectedReportId} onBack={() => setView('dashboard')} /></div>;
  if (view === 'trends') return <div className="min-h-screen"><Navbar /><TrendsDashboard onBack={() => setView('dashboard')} /></div>;

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container">
        <header style={{ 
          marginBottom: '3rem', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'flex-end',
          paddingBottom: '2rem',
          borderBottom: '1px solid var(--glass-border)'
        }}>
          <div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>
              Welcome, <span style={{ color: 'var(--primary)' }}>{user.role === 'doctor' ? 'Dr. ' : ''}{user.name}</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
              {user.role === 'doctor' ? 'Patient overview and deep clinical insights' : 'Overview of your personal medical insights'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <Button variant="secondary" onClick={() => setView('trends')}>Analytics Trends</Button>
            <Button onClick={() => setView('upload')}>Upload Report</Button>
          </div>
        </header>

        <div className="grid">
          <Card className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
            <div style={{ padding: '2rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}>Recent Medical Reports</h3>
              <StatusBadge status="Normal" />
            </div>
            {loading ? (
              <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading reports...</div>
            ) : reports.length === 0 ? (
              <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No reports uploaded yet. Click "Upload Report" to start.
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: 'rgba(255,255,255,0.02)', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      <th style={{ padding: '1rem 2rem' }}>Report ID</th>
                      <th style={{ padding: '1rem 2rem' }}>Date Uploaded</th>
                      <th style={{ padding: '1rem 2rem', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.map(report => (
                      <tr key={report.id} style={{ borderBottom: '1px solid var(--glass-border)', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.01)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <td style={{ padding: '1.25rem 2rem', fontWeight: 700, color: 'var(--secondary)' }}>#{report.id}</td>
                        <td style={{ padding: '1.25rem 2rem', color: 'var(--text-main)' }}>{new Date(report.upload_date).toLocaleDateString(undefined, { dateStyle: 'long' })}</td>
                        <td style={{ padding: '1.25rem 2rem', textAlign: 'right' }}>
                          <Button 
                            variant="secondary" 
                            style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}
                            onClick={() => {
                              setSelectedReportId(report.id);
                              setView('analysis');
                            }}
                          >
                            View Insights
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
