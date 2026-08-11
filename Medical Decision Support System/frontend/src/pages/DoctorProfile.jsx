import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Card, Button, Navbar, StatusBadge } from '../components/UI';
import AnalysisView from '../components/AnalysisView';
import { Stethoscope, Users, Clipboard, Clock, ChevronRight, FileText, MessageSquare, Activity } from 'lucide-react';

const DoctorProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReportId, setSelectedReportId] = useState(null);

  useEffect(() => {
    fetchProfile();
    fetchCases();
  }, []);

  const fetchProfile = async () => {
    try {
      // Mocked profile data for now - could be fetched from backend later
      setProfile({ specialty: 'Cardiologist', experience: 12, city: 'London' });
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCases = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8001/networking/referred-cases', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCases(response.data);
    } catch (err) {
      console.error('Failed to fetch cases:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="min-h-screen"><Navbar /><main className="container"><h2>Loading Dr. Portal...</h2></main></div>;

  if (selectedReportId) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <main style={{ marginTop: '2rem' }}>
          <AnalysisView 
            reportId={selectedReportId} 
            onBack={() => setSelectedReportId(null)} 
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container" style={{ marginTop: '2rem' }}>
        <header style={{ 
          marginBottom: '3.5rem', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'flex-end',
          paddingBottom: '2.5rem',
          borderBottom: '1px solid var(--glass-border)'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <div style={{ 
                padding: '0.75rem', 
                background: 'rgba(99, 102, 241, 0.1)', 
                borderRadius: '16px', 
                border: '1px solid rgba(99, 102, 241, 0.2)' 
              }}>
                <Stethoscope size={32} color="var(--primary)" />
              </div>
              <h1 style={{ fontSize: '2.5rem', fontWeight: 800, margin: 0 }}>
                Welcome, <span style={{ color: 'var(--primary)' }}>Dr. {user.name}</span>
              </h1>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', fontWeight: 500 }}>
              Expert in <span style={{ color: 'var(--secondary)' }}>{profile?.specialty}</span> • {profile?.experience} Years Experience
            </p>
          </div>
          
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <div style={{ 
              padding: '1.25rem 2rem', 
              background: 'rgba(255,255,255,0.02)', 
              borderRadius: '20px', 
              border: '1px solid var(--glass-border)',
              textAlign: 'center',
              boxShadow: '0 8px 32px rgba(0,0,0,0.2)'
            }}>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)', lineHeight: 1 }}>{cases.length}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '0.5rem', fontWeight: 700 }}>Active Referrals</div>
            </div>
          </div>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) 1fr', gap: '2.5rem', alignItems: 'start' }}>
          <section>
            <Card className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
              <div style={{ padding: '2rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontSize: '1.5rem' }}>Patient Referrals & Cases</h3>
                <StatusBadge status="Active" />
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {cases.map((item, index) => (
                  <div key={item.id} style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    padding: '1.75rem 2rem', 
                    background: index % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)',
                    borderBottom: index === cases.length - 1 ? 'none' : '1px solid var(--glass-border)',
                    transition: 'background 0.2s'
                  }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'} 
                     onMouseLeave={e => e.currentTarget.style.background = index % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)'}>
                    <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                      <div style={{ 
                        width: '54px', 
                        height: '54px', 
                        borderRadius: '16px', 
                        background: 'rgba(255,255,255,0.03)', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        border: '1px solid var(--glass-border)'
                      }}>
                        <FileText size={26} color="var(--primary)" />
                      </div>
                      <div>
                        <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>Case Report #{item.report_id}</h4>
                        <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', display: 'flex', gap: '1.25rem', marginTop: '0.4rem' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Clock size={16} style={{ opacity: 0.7 }}/> {new Date(item.referral_date).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Users size={16} style={{ opacity: 0.7 }}/> Referred Patient</span>
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
                      <span style={{ 
                        padding: '0.4rem 0.8rem', 
                        background: 'rgba(245, 158, 11, 0.1)', 
                        color: '#f59e0b', 
                        borderRadius: '8px', 
                        fontSize: '0.75rem', 
                        fontWeight: 700, 
                        textTransform: 'uppercase',
                        border: '1px solid rgba(245, 158, 11, 0.2)'
                      }}>Pending Review</span>
                      <Button 
                        variant="secondary" 
                        style={{ padding: '0.6rem 1.25rem', fontSize: '0.875rem' }}
                        onClick={() => setSelectedReportId(item.report_id)}
                      >
                        Open Analysis
                      </Button>
                    </div>
                  </div>
                ))}
                
                {cases.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '5rem 2rem', color: 'var(--text-muted)' }}>
                    <div style={{ 
                      width: '80px', 
                      height: '80px', 
                      background: 'rgba(255,255,255,0.02)', 
                      borderRadius: '50%', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      margin: '0 auto 1.5rem' 
                    }}>
                      <Clipboard size={40} style={{ opacity: 0.2 }} />
                    </div>
                    <h4 style={{ color: 'var(--text-main)', marginBottom: '0.5rem' }}>No Referrals Yet</h4>
                    <p style={{ maxWidth: '300px', margin: '0 auto', fontSize: '0.95rem' }}>Patients will be referred to you automatically based on your specialty and location.</p>
                  </div>
                )}
              </div>
            </Card>
          </section>

          <aside style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <Card className="glass-card">
              <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Quick Intelligence</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <Button style={{ justifyContent: 'flex-start', padding: '1.25rem', borderRadius: '16px', background: 'rgba(99, 102, 241, 0.08)', color: '#fff', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
                   <MessageSquare size={20} style={{ marginRight: '1rem' }} /> Consult Patient
                </Button>
                <Button variant="secondary" style={{ justifyContent: 'flex-start', padding: '1.25rem', borderRadius: '16px' }}>
                   <Activity size={20} style={{ marginRight: '1rem' }} /> Clinical Guidelines
                </Button>
              </div>
            </Card>

            <Card className="glass-card">
               <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Today's Insights</h3>
               <div style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px dotted var(--glass-border)' }}>
                 <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', textAlign: 'center', margin: 0, padding: '1rem 0' }}>
                   Your clinical schedule is clear for today.
                 </p>
               </div>
            </Card>
          </aside>
        </div>
      </main>
    </div>
  );
};

export default DoctorProfile;
