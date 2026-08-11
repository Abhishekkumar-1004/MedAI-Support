import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Card, Button } from '../components/UI';
import { User, Stethoscope, Mail, Lock, AlertCircle, ArrowRight, UserPlus, Calendar, Activity } from 'lucide-react';

const SignUp = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'patient',
    age: '',
    gender: 'Male',
    location_city: '',
    specialty: 'General Physician',
    experience_years: ''
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsSubmitting(true);
    
    try {
      await axios.post('http://localhost:8001/auth/register', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        age: formData.role === 'patient' ? parseInt(formData.age) : null,
        gender: formData.role === 'patient' ? formData.gender : null,
        location_city: formData.location_city,
        specialty: formData.role === 'doctor' ? formData.specialty : null,
        experience_years: formData.role === 'doctor' ? parseInt(formData.experience_years) : null
      });
      navigate('/login', { state: { message: 'Registration successful! Please log in.' } });
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const roles = [
    { id: 'patient', label: 'Patient', icon: <User size={18} />, color: 'var(--secondary)' },
    { id: 'doctor', label: 'Doctor', icon: <Stethoscope size={18} />, color: 'var(--primary)' },
  ];

  const inputStyle = {
    width: '100%',
    padding: '0.875rem 1rem 0.875rem 3rem',
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid var(--glass-border)',
    borderRadius: '12px',
    color: '#fff',
    fontSize: '0.95rem',
    outline: 'none',
    transition: 'border-color 0.2s'
  };

  const labelStyle = { 
    display: 'block', 
    marginBottom: '0.6rem', 
    fontSize: '0.875rem', 
    fontWeight: '600', 
    color: 'var(--text-main)' 
  };

  return (
    <div className="signup-page" style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      padding: '3rem 2rem'
    }}>
      <div style={{ width: '100%', maxWidth: '540px' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div style={{ 
            display: 'inline-flex', 
            padding: '1rem', 
            background: 'rgba(45, 212, 191, 0.1)', 
            borderRadius: '24px', 
            marginBottom: '1.5rem',
            border: '1px solid rgba(45, 212, 191, 0.2)'
          }}>
            <UserPlus size={40} color="var(--secondary)" />
          </div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '0.5rem', letterSpacing: '-0.04em' }}>
            Get<span style={{ color: 'var(--secondary)' }}>Started</span>
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Create your account to unlock personalized insights</p>
        </div>

        <Card className="glass-card" style={{ padding: '2.5rem' }}>
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem', padding: '0.4rem', background: 'rgba(255,255,255,0.03)', borderRadius: '14px', border: '1px solid var(--glass-border)' }}>
            {roles.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setFormData({ ...formData, role: r.id })}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.6rem',
                  padding: '0.8rem',
                  borderRadius: '10px',
                  border: 'none',
                  background: formData.role === r.id ? 'rgba(255,255,255,0.08)' : 'transparent',
                  color: formData.role === r.id ? '#fff' : 'var(--text-muted)',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  fontWeight: '600',
                  fontSize: '0.875rem'
                }}
              >
                {React.cloneElement(r.icon, { size: 16, color: formData.role === r.id ? r.color : 'currentColor' })}
                <span>{r.label}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>Full Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={18} style={{ position: 'absolute', left: '1.1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    name="name"
                    required
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={handleChange}
                    style={inputStyle}
                  />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>Email Address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} style={{ position: 'absolute', left: '1.1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    name="email"
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    style={inputStyle}
                  />
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>City</label>
                <div style={{ position: 'relative' }}>
                  <Activity size={18} style={{ position: 'absolute', left: '1.1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    name="location_city"
                    required
                    placeholder="New York"
                    value={formData.location_city}
                    onChange={handleChange}
                    style={inputStyle}
                  />
                </div>
              </div>
            </div>

            {formData.role === 'doctor' && (
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Specialty</label>
                  <select
                    name="specialty"
                    value={formData.specialty}
                    onChange={handleChange}
                    style={{ ...inputStyle, paddingLeft: '1rem', appearance: 'none' }}
                  >
                    <option value="General Physician" style={{ background: 'var(--bg-dark)' }}>General Physician</option>
                    <option value="Cardiologist" style={{ background: 'var(--bg-dark)' }}>Cardiologist</option>
                    <option value="Dermatologist" style={{ background: 'var(--bg-dark)' }}>Dermatologist</option>
                    <option value="Neurologist" style={{ background: 'var(--bg-dark)' }}>Neurologist</option>
                    <option value="Pediatrician" style={{ background: 'var(--bg-dark)' }}>Pediatrician</option>
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Exp (Years)</label>
                  <input
                    name="experience_years"
                    type="number"
                    required
                    placeholder="5"
                    value={formData.experience_years}
                    onChange={handleChange}
                    style={{ ...inputStyle, paddingLeft: '1rem' }}
                  />
                </div>
              </div>
            )}

            {formData.role === 'patient' && (
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Age</label>
                  <div style={{ position: 'relative' }}>
                    <Calendar size={18} style={{ position: 'absolute', left: '1.1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      name="age"
                      type="number"
                      required
                      placeholder="25"
                      value={formData.age}
                      onChange={handleChange}
                      style={inputStyle}
                    />
                  </div>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Gender</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    style={{ ...inputStyle, paddingLeft: '1rem', appearance: 'none' }}
                  >
                    <option value="Male" style={{ background: 'var(--bg-dark)' }}>Male</option>
                    <option value="Female" style={{ background: 'var(--bg-dark)' }}>Female</option>
                    <option value="Other" style={{ background: 'var(--bg-dark)' }}>Other</option>
                  </select>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} style={{ position: 'absolute', left: '1.1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    name="password"
                    type="password"
                    required
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    style={inputStyle}
                  />
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>Confirm</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} style={{ position: 'absolute', left: '1.1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    name="confirmPassword"
                    type="password"
                    required
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    style={inputStyle}
                  />
                </div>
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
                fontSize: '1rem',
                boxShadow: `0 10px 20px -5px ${formData.role === 'doctor' ? 'var(--primary-glow)' : 'rgba(45, 212, 191, 0.2)'}`
              }}
            >
              {isSubmitting ? 'Creating Account...' : (
                <>
                  Complete Registration
                  <ArrowRight size={18} />
                </>
              )}
            </Button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '2.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: '700' }}>Sign In</Link>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default SignUp;
