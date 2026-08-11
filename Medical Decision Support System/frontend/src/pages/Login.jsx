import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Card, Button } from '../components/UI';
import { User, Shield, Stethoscope, Mail, Lock, AlertCircle, ArrowRight } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isAdminPath = location.pathname === '/admin/login';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(isAdminPath ? 'admin' : 'patient');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { login } = useAuth();
  const from = location.state?.from?.pathname;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    
    try {
      const { user } = await login(email, password);
      let target = from;
      if (!target) {
        if (isAdminPath) target = "/admin";
        else if (user?.role === 'doctor') target = "/doctor/portal";
        else target = "/dashboard";
      }
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid credentials. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const allRoles = [
    { id: 'patient', label: 'Patient', icon: <User size={18} />, color: 'var(--secondary)' },
    { id: 'doctor', label: 'Doctor', icon: <Stethoscope size={18} />, color: 'var(--primary)' },
    { id: 'admin', label: 'Admin', icon: <Shield size={18} />, color: '#6366f1' },
  ];

  const visibleRoles = isAdminPath ? [] : allRoles.filter(r => r.id !== 'admin');

  return (
    <div className="login-page" style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      padding: '2rem',
      position: 'relative',
      overflow: 'hidden'
    }}>
      <div style={{ width: '100%', maxWidth: '440px', position: 'relative', zIndex: 1 }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div style={{ 
            display: 'inline-flex', 
            padding: '1rem', 
            background: 'rgba(99, 102, 241, 0.1)', 
            borderRadius: '24px', 
            marginBottom: '1.5rem',
            border: '1px solid rgba(99, 102, 241, 0.2)'
          }}>
            <Shield size={40} color="var(--primary)" />
          </div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '0.5rem', letterSpacing: '-0.04em' }}>
            Welcome<span style={{ color: 'var(--primary)' }}>Back</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>Enter your credentials to access the platform</p>
        </div>

        <Card className="glass-card" style={{ padding: '2.5rem' }}>
          {!isAdminPath && (
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem', padding: '0.4rem', background: 'rgba(255,255,255,0.03)', borderRadius: '14px', border: '1px solid var(--glass-border)' }}>
              {visibleRoles.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setRole(r.id)}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.6rem',
                    padding: '0.8rem',
                    borderRadius: '10px',
                    border: 'none',
                    background: role === r.id ? 'rgba(255,255,255,0.08)' : 'transparent',
                    color: role === r.id ? '#fff' : 'var(--text-muted)',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    fontWeight: '600',
                    fontSize: '0.875rem'
                  }}
                >
                  {React.cloneElement(r.icon, { size: 16, color: role === r.id ? r.color : 'currentColor' })}
                  <span>{r.label}</span>
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.6rem', fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-main)' }}>Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} style={{ position: 'absolute', left: '1.1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.9rem 1rem 0.9rem 3rem',
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '1rem',
                    outline: 'none',
                    transition: 'border-color 0.2s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--glass-border)'}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.6rem', fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-main)' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} style={{ position: 'absolute', left: '1.1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.9rem 1rem 0.9rem 3rem',
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '1rem',
                    outline: 'none',
                    transition: 'border-color 0.2s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--glass-border)'}
                />
              </div>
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
                border: '1px solid rgba(244, 63, 94, 0.2)'
              }}>
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <Button 
              type="submit" 
              disabled={isSubmitting}
              style={{ 
                marginTop: '0.5rem', 
                padding: '1.1rem', 
                fontSize: '1rem'
              }}
            >
              {isSubmitting ? 'Authenticating...' : (
                <>
                  Sign in as {role.charAt(0).toUpperCase() + role.slice(1)}
                  <ArrowRight size={18} />
                </>
              )}
            </Button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '2.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Don't have an account? <Link to="/signup" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: '700' }}>Create an account</Link>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Login;
