import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { User, Mail, MapPin, FileText, Search, UserPlus, Star, Clock, Activity, Stethoscope } from 'lucide-react';
import { Card, Button, Navbar, StatusBadge } from '../components/UI';
import ReportUploader from '../components/ReportUploader';

const PatientProfile = () => {
  const { user, loading: authLoading } = useAuth();
  const [profile, setProfile] = useState(null);
  const [specialists, setSpecialists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [healthData, setHealthData] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (!authLoading && user) {
      const init = async () => {
        await fetchProfile();
        fetchSpecialists();
      };
      init();
    }
  }, [authLoading, user?.id]);

  useEffect(() => {
    if (profile?.id) {
      fetchHealthScore();
    }
  }, [profile?.id]);

  const fetchHealthScore = async () => {
    try {
      const response = await axios.get(`http://localhost:8001/analysis/health-score/${profile.id}`);
      setHealthData(response.data);
    } catch (err) {
      console.error('Failed to fetch health score:', err);
    }
  };

  const handleRefer = async (doctorId) => {
    if (!healthData?.report_id) {
      alert("Please upload and analyze a report first to refer its insights.");
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:8001/networking/refer', {
        report_id: healthData.report_id,
        doctor_id: doctorId,
        notes: `Clinical Referral: ${healthData.clinical_summary?.substring(0, 100)}...`
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccessMessage("Referral sent successfully!");
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Failed to refer report:', err);
      alert("Failed to send referral. Please try again.");
    }
  };

  const fetchProfile = async () => {
    if (!user) return;
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:8001/patients/${user.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(response.data);
    } catch (err) {
      console.error('Failed to fetch profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSpecialists = async (specialty = '') => {
    try {
      const response = await axios.get(`http://localhost:8001/networking/specialists?specialty=${specialty}`);
      setSpecialists(response.data);
    } catch (err) {
      console.error('Failed to fetch specialists:', err);
    }
  };

  if (loading) return <div className="min-h-screen"><Navbar /><main className="container"><h2>Loading Profile...</h2></main></div>;

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container" style={{ marginTop: '2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '2.5rem', alignItems: 'start' }}>
          {/* Sidebar: Profile Info */}
          <aside style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <Card className="glass-card">
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <div style={{ 
                  width: '100px', 
                  height: '100px', 
                  borderRadius: '30px', 
                  background: 'rgba(45, 212, 191, 0.1)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  margin: '0 auto 1.5rem', 
                  border: '1px solid rgba(45, 212, 191, 0.2)',
                  transform: 'rotate(5deg)'
                }}>
                  <div style={{ transform: 'rotate(-5deg)' }}>
                    <User size={48} color="var(--secondary)" />
                  </div>
                </div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.25rem' }}>{user.name}</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 600 }}>PATIENT ID: #{profile?.id}</p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', padding: '1.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px solid var(--glass-border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ color: 'var(--text-muted)' }}><Mail size={18} /></div>
                  <span style={{ fontSize: '0.9rem' }}>{user.email}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ color: 'var(--text-muted)' }}><MapPin size={18} /></div>
                  <span style={{ fontSize: '0.9rem' }}>{profile?.location_city || 'Not specified'}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ color: 'var(--text-muted)' }}><Activity size={18} /></div>
                  <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--secondary)' }}>{profile?.age} Years • {profile?.gender}</span>
                </div>
                
                {profile?.medical_history && (
                  <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--glass-border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem', color: 'var(--text-muted)' }}>
                      <FileText size={16} />
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Medical History</span>
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#e2e8f0', lineHeight: '1.5', maxHeight: '150px', overflowY: 'auto' }}>
                      {profile.medical_history.split('\n').map((line, i) => (
                        <p key={i} style={{ marginBottom: '0.5rem' }}>{line}</p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              <Button variant="secondary" style={{ width: '100%', marginTop: '2rem' }}>Settings</Button>
            </Card>

            <ReportUploader patientId={profile?.id} onUploadSuccess={() => window.location.reload()} />
          </aside>

          {/* Main Content: Specialists & Reports */}
          <section style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {successMessage && (
              <div style={{ 
                padding: '1rem', 
                background: 'rgba(45, 212, 191, 0.1)', 
                border: '1px solid var(--secondary)', 
                borderRadius: '12px', 
                color: 'var(--secondary)',
                fontWeight: 600,
                textAlign: 'center'
              }}>
                {successMessage}
              </div>
            )}
            {healthData && (
              <Card className="glass-card" style={{ 
                background: 'linear-gradient(135deg, rgba(45, 212, 191, 0.1), rgba(99, 102, 241, 0.1))',
                border: '1px solid rgba(45, 212, 191, 0.2)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Clinical Health Score</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Aggregate assessment based on your clinical biomarkers</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--secondary)' }}>{healthData.score}%</div>
                    <StatusBadge status={healthData.score > 80 ? "Normal" : "Warning"} />
                  </div>
                </div>
                
                <div style={{ marginTop: '2rem', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ 
                    width: `${healthData.score}%`, 
                    height: '100%', 
                    background: 'linear-gradient(90deg, var(--primary), var(--secondary))',
                    borderRadius: '4px'
                  }} />
                </div>

                <div style={{ marginTop: '2rem', padding: '1.25rem', background: 'rgba(255,255,255,0.03)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <h4 style={{ fontSize: '0.9rem', color: 'var(--primary)', marginBottom: '0.75rem', fontWeight: 700 }}>AI Clinical Insights</h4>
                  <p style={{ fontSize: '0.95rem', color: '#e2e8f0', lineHeight: '1.6', margin: 0 }}>
                    {healthData.clinical_summary}
                  </p>
                </div>

                {healthData.deductions?.length > 0 && (
                  <div style={{ marginTop: '2rem' }}>
                    <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Biometric Alerts</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      {healthData.deductions.map((d, i) => (
                        <div key={i} style={{ 
                          padding: '0.75rem 1rem', 
                          background: 'rgba(244, 63, 94, 0.05)', 
                          border: '1px solid rgba(244, 63, 94, 0.1)', 
                          borderRadius: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.75rem',
                          fontSize: '0.875rem'
                        }}>
                          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--danger)' }} />
                          <span style={{ color: '#ffb9c6' }}>{d.factor}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            )}

            <Card className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1.5rem' }}>Specialists Near You</h3>
                <StatusBadge status="Normal" />
              </div>
              
              <div style={{ position: 'relative', marginBottom: '2.5rem' }}>
                <Search size={20} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="text" 
                  placeholder="Search by specialty (e.g. Cardiologist)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && fetchSpecialists(searchQuery)}
                  style={{ 
                    width: '100%', 
                    padding: '1rem 1.25rem 1rem 3.5rem', 
                    background: 'rgba(255,255,255,0.03)', 
                    border: '1px solid var(--glass-border)', 
                    borderRadius: '16px', 
                    color: '#fff',
                    fontSize: '1rem',
                    outline: 'none',
                    transition: 'border-color 0.2s'
                  }}
                  onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                  onBlur={e => e.target.style.borderColor = 'var(--glass-border)'}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                {specialists.map(doc => (
                  <div key={doc.id} style={{ 
                    padding: '1.5rem', 
                    background: 'rgba(255,255,255,0.02)', 
                    borderRadius: '20px', 
                    border: '1px solid var(--glass-border)',
                    transition: 'transform 0.2s, background 0.2s',
                    cursor: 'pointer'
                  }} onMouseEnter={e => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                  }} onMouseLeave={e => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '1.5rem' }}>
                      <div style={{ 
                        width: '50px', 
                        height: '50px', 
                        borderRadius: '14px', 
                        background: 'rgba(99, 102, 241, 0.1)', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        border: '1px solid rgba(99, 102, 241, 0.2)'
                      }}>
                        <Stethoscope size={24} color="var(--primary)" />
                      </div>
                      <div>
                        <h4 style={{ margin: 0, fontSize: '1.1rem' }}>Dr. {doc.user_name || 'Specialist'}</h4>
                        <span style={{ fontSize: '0.8rem', color: 'var(--secondary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{doc.specialty}</span>
                      </div>
                    </div>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
                        <Clock size={16}/> {doc.experience_years}y Exp
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
                        <MapPin size={16}/> {doc.location_city}
                      </div>
                    </div>
                    
                    <Button 
                      onClick={() => handleRefer(doc.id)}
                      style={{ width: '100%', padding: '0.75rem', fontSize: '0.875rem' }}
                    >
                      Connect & Refer
                    </Button>
                  </div>
                ))}
                {specialists.length === 0 && (
                  <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)', gridColumn: '1/-1' }}>
                    No specialists found matching your search.
                  </div>
                )}
              </div>
            </Card>

            <Card className="glass-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <Activity size={24} color="var(--secondary)" />
                <h3 style={{ margin: 0 }}>Historical Intelligence</h3>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: '1.6' }}>
                AI-driven diagnostic trends and historical health markers will be aggregated here. 
                Upload more reports to improve multi-report longitudinal analysis accuracy.
              </p>
            </Card>
          </section>
        </div>
      </main>
    </div>
  );
};

export default PatientProfile;
