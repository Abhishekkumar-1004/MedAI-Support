import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, Button } from './UI';
import { ChevronLeft, TrendingUp, Download } from 'lucide-react';

const TrendsDashboard = ({ onBack }) => {
  const [trends, setTrends] = useState({});
  const [loading, setLoading] = useState(true);
  const [showStaticReport, setShowStaticReport] = useState(false);

  useEffect(() => {
    const fetchTrends = async () => {
      try {
        const response = await axios.get('http://localhost:8001/analysis/trends/1');
        setTrends(response.data);
      } catch (err) {
        console.error('Failed to fetch trends:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTrends();
  }, []);

  if (loading) return (
    <div className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '50vh' }}>
      <TrendingUp size={64} className="pulse" color="var(--primary)" style={{ opacity: 0.5, marginBottom: '2rem' }} />
      <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Aggregating historical biomarkers...</h2>
    </div>
  );

  const parameters = Object.keys(trends);

  return (
    <div className="container" style={{ paddingBottom: '5rem' }}>
      <header style={{ 
        marginBottom: '3rem', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        paddingBottom: '1.5rem',
        borderBottom: '1px solid var(--glass-border)'
      }}>
        <button 
          onClick={onBack} 
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.6rem', 
            background: 'none', 
            border: 'none', 
            color: 'var(--text-muted)',
            cursor: 'pointer',
            fontSize: '1rem',
            fontWeight: 600,
            transition: 'color 0.2s'
          }}
          onMouseEnter={e => e.target.style.color = '#fff'}
          onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}
        >
          <ChevronLeft size={20} /> Back to Dashboard
        </button>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Button variant="secondary" onClick={() => setShowStaticReport(!showStaticReport)} style={{ padding: '0.75rem 1.5rem' }}>
            {showStaticReport ? 'Interactive Flow' : 'Downloadable Report'}
          </Button>
          <a href="http://localhost:8001/analysis/trends/report/1" target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
            <Button style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.75rem 1.5rem', boxShadow: '0 8px 24px var(--primary-glow)' }}>
              <Download size={18} /> Export PNG
            </Button>
          </a>
        </div>
      </header>

      {showStaticReport ? (
        <Card className="glass-card" style={{ padding: '2rem', textAlign: 'center' }}>
          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.5rem', margin: '0 0 0.5rem 0' }}>Official Clinical Analysis</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>High-fidelity report generated for official clinical records</p>
          </div>
          <div style={{ 
            padding: '2rem', 
            background: 'rgba(255,255,255,0.02)', 
            borderRadius: '24px', 
            border: '1px solid var(--glass-border)',
            display: 'inline-block',
            maxWidth: '100%'
          }}>
            <img 
              src="http://localhost:8001/analysis/trends/report/1" 
              alt="Clinical Trends Report" 
              style={{ maxWidth: '100%', borderRadius: '12px' }} 
            />
          </div>
        </Card>
      ) : (
        <div>
          <div style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>Biometric <span style={{ color: 'var(--secondary)' }}>Trends</span></h2>
            <p style={{ color: 'var(--text-muted)' }}>Longitudinal analysis of your extracted blood markers over time</p>
          </div>
          
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(450px, 1fr))', gap: '2rem' }}>
            {parameters.length === 0 ? (
              <div style={{ padding: '5rem', textAlign: 'center', gridColumn: '1/-1', background: 'rgba(255,255,255,0.02)', borderRadius: '24px', border: '1px dashed var(--glass-border)' }}>
                <TrendingUp size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem', opacity: 0.3 }} />
                <p style={{ color: 'var(--text-muted)' }}>Historical trends require at least two analyzed reports.</p>
              </div>
            ) : (
              parameters.map(param => (
                <Card key={param} className="glass-card" style={{ padding: '2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>{param} Progression</h3>
                    <div style={{ padding: '0.4rem 0.8rem', background: 'rgba(45, 212, 191, 0.1)', color: 'var(--secondary)', borderRadius: '8px', fontSize: '0.7rem', fontWeight: 800 }}>LIVE ANALYTICS</div>
                  </div>
                  <div style={{ height: '300px', width: '100%' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={trends[param]}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                        <XAxis 
                          dataKey="date" 
                          stroke="var(--text-muted)" 
                          fontSize={11} 
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(val) => new Date(val).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        />
                        <YAxis 
                          stroke="var(--text-muted)" 
                          fontSize={11} 
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'rgba(23, 23, 23, 0.95)', 
                            border: '1px solid var(--glass-border)', 
                            borderRadius: '12px',
                            boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                            backdropFilter: 'blur(10px)'
                          }}
                          itemStyle={{ color: 'var(--secondary)', fontWeight: 700 }}
                          labelStyle={{ color: 'var(--text-muted)', marginBottom: '0.5rem', fontSize: '0.8rem' }}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="value" 
                          stroke="var(--secondary)" 
                          strokeWidth={4} 
                          dot={{ fill: 'var(--secondary)', stroke: 'var(--bg-dark)', strokeWidth: 2, r: 5 }} 
                          activeDot={{ r: 8, strokeWidth: 0 }}
                          animationDuration={1500}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TrendsDashboard;
