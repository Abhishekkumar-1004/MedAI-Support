import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, User as UserIcon, Shield, Stethoscope, Activity, LayoutDashboard, UserCircle, Bell, Check } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

export const Card = ({ children, title, className = "", style = {} }) => (
  <div className={`glass-card ${className}`} style={style}>
    {title && <h3 className="text-xl mb-4 font-bold">{title}</h3>}
    {children}
  </div>
);

export const Button = ({ children, onClick, variant = "primary", className = "", type = "button", style = {}, disabled = false }) => (
  <button 
    type={type}
    onClick={onClick} 
    disabled={disabled}
    className={`btn btn-${variant} ${className}`}
    style={style}
  >
    {children}
  </button>
);

export const StatusBadge = ({ status }) => {
  if (!status) return null;
  const statusClass = `status-${status.toLowerCase()}`;
  return (
    <span className={`status-badge ${statusClass}`}>
      {status}
    </span>
  );
};

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:8001/networking/notifications', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications(res.data);
    } catch (err) {
      console.error("Error fetching notifications", err);
    }
  };

  const markAsRead = async (id) => {
    try {
      await axios.patch(`http://localhost:8001/networking/notifications/${id}/read`);
      fetchNotifications();
    } catch (err) {
      console.error("Error marking notification as read", err);
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <nav style={{ 
      padding: '1rem 2rem', 
      borderBottom: '1px solid var(--glass-border)', 
      backgroundColor: 'rgba(11, 15, 25, 0.8)', 
      backdropFilter: 'blur(20px)', 
      position: 'sticky', 
      top: 0, 
      zIndex: 1000,
      display: 'flex',
      justifyContent: 'center'
    }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 1rem', width: '100%' }}>
        <h2 
          onClick={() => navigate('/dashboard')}
          style={{ 
            cursor: 'pointer', 
            margin: 0, 
            color: '#fff', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.75rem', 
            fontSize: '1.25rem', 
            fontWeight: 800,
            letterSpacing: '-0.03em'
          }}
        >
          <div style={{ padding: '0.4rem', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', borderRadius: '10px', display: 'flex' }}>
            <Shield size={20} color="#fff" />
          </div>
          MedAI<span style={{ color: 'var(--primary)', fontWeight: 400 }}>Support</span>
        </h2>
        
        <div style={{ display: 'flex', gap: '2.5rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '2rem', color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 600 }}>
            <Link to="/dashboard" style={{ color: 'inherit', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = '#fff'} onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}>
              Dashboard
            </Link>
            
            <Link to="/profile/edit" style={{ color: 'inherit', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = '#fff'} onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}>
              Account
            </Link>

            {user?.role === 'patient' && (
              <Link to="/profile" style={{ color: 'inherit', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = '#fff'} onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}>
                My Health
              </Link>
            )}

            {user?.role === 'doctor' && (
              <Link to="/doctor/portal" style={{ color: 'inherit', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = '#fff'} onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}>
                Dr. Portal
              </Link>
            )}
          </div>

          {user && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', paddingLeft: '1.5rem', borderLeft: '1px solid var(--glass-border)' }}>
              
              <div style={{ position: 'relative' }}>
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  style={{ 
                    background: unreadCount > 0 ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                    border: unreadCount > 0 ? '1px solid rgba(99, 102, 241, 0.2)' : 'none',
                    color: unreadCount > 0 ? 'var(--primary)' : 'var(--text-muted)',
                    padding: '0.5rem',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    display: 'flex',
                    position: 'relative'
                  }}
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span style={{ 
                      position: 'absolute', 
                      top: '-2px', 
                      right: '-2px', 
                      background: 'var(--primary)', 
                      color: '#fff', 
                      fontSize: '0.6rem', 
                      borderRadius: '50%', 
                      width: '14px', 
                      height: '14px', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      fontWeight: 800
                    }}>
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div style={{ 
                    position: 'absolute', 
                    top: 'calc(100% + 1rem)', 
                    right: 0, 
                    width: '300px', 
                    background: 'rgba(11, 15, 25, 0.95)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '16px',
                    boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
                    padding: '1rem',
                    maxHeight: '400px',
                    overflowY: 'auto',
                    zIndex: 2000
                  }}>
                    <h4 style={{ fontSize: '0.9rem', marginBottom: '1rem', color: '#fff' }}>Notifications</h4>
                    {notifications.length === 0 ? (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center' }}>No notifications</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {notifications.map(n => (
                          <div key={n.id} style={{ 
                            padding: '0.75rem', 
                            borderRadius: '12px', 
                            background: n.is_read ? 'transparent' : 'rgba(99, 102, 241, 0.05)',
                            border: `1px solid ${n.is_read ? 'var(--glass-border)' : 'rgba(99, 102, 241, 0.2)'}`,
                            fontSize: '0.8rem',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            gap: '0.5rem'
                          }}>
                            <span style={{ color: n.is_read ? 'var(--text-muted)' : '#fff' }}>{n.message}</span>
                            {!n.is_read && (
                              <button 
                                onClick={() => markAsRead(n.id)}
                                style={{ background: 'transparent', border: 'none', color: 'var(--primary)', cursor: 'pointer' }}
                              >
                                <Check size={14} />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#fff' }}>{user.name}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>{user.role}</div>
              </div>
              <button 
                onClick={logout}
                style={{ 
                  background: 'rgba(244, 63, 94, 0.1)', 
                  border: '1px solid rgba(244, 63, 94, 0.2)', 
                  color: 'var(--danger)', 
                  padding: '0.5rem', 
                  borderRadius: '10px', 
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  transition: 'all 0.2s'
                }}
                title="Logout"
                onMouseEnter={e => e.target.style.background = 'rgba(244, 63, 94, 0.2)'}
                onMouseLeave={e => e.target.style.background = 'rgba(244, 63, 94, 0.1)'}
              >
                <LogOut size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("React Error Boundary caught:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ 
          height: '100vh', 
          width: '100vw', 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center',
          backgroundColor: '#0b0f19',
          color: '#fff',
          padding: '2rem',
          textAlign: 'center'
        }}>
          <Shield size={64} color="var(--danger)" style={{ marginBottom: '2rem' }} />
          <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Something went wrong</h1>
          <p style={{ color: 'var(--text-muted)', maxWidth: '500px', marginBottom: '2rem' }}>
            The application encountered an unexpected error. This usually happens due to a temporary connection issue.
          </p>
          <Button onClick={() => window.location.href = '/dashboard'}>Return to Dashboard</Button>
        </div>
      );
    }

    return this.props.children;
  }
}
