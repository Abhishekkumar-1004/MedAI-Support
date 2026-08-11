import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Navbar, Card, Button } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { User, MapPin, Briefcase, Calendar, Save, Loader } from 'lucide-react';

const ProfileEdit = () => {
  const { user, loading: authLoading } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (!authLoading && user) {
      fetchProfile();
    }
  }, [authLoading, user]);

  const fetchProfile = async () => {
    if (!user) return;
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const endpoint = user.role === 'patient' ? '/patients/me' : '/doctors/me';
      const res = await axios.get(`http://localhost:8001${endpoint}`, config);
      setProfile(res.data);
      setFormData(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching profile", err);
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const endpoint = user.role === 'patient' ? '/patients/me' : '/doctors/me';
      await axios.put(`http://localhost:8001${endpoint}`, formData, config);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      fetchProfile();
    } catch (err) {
      setMessage({ type: 'error', text: 'Error updating profile. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dots">
        <Navbar />
        <div className="container py-20 flex justify-center">
          <Loader className="animate-spin text-primary" size={40} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dots pb-20">
      <Navbar />
      <div className="container py-12">
        <div className="max-w-3xl mx-auto">
          {/* Main Card */}
          <Card className="p-0 overflow-hidden shadow-2xl border-indigo-500/10">
            {/* Gradient Header Section */}
            <div style={{ 
              background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.2), rgba(16, 185, 129, 0.1))',
              padding: '2.5rem 2rem',
              borderBottom: '1px solid var(--glass-border)'
            }}>
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 rounded-3xl bg-indigo-600/20 flex items-center justify-center border border-indigo-500/30 backdrop-blur-md shadow-inner">
                  <User size={44} className="text-indigo-400" />
                </div>
                <div>
                  <h2 className="text-4xl font-extrabold tracking-tight mb-1">Account <span className="text-indigo-400">Settings</span></h2>
                  <p className="text-muted text-lg font-medium opacity-80">Manage your medical profile and clinical preferences</p>
                </div>
              </div>
            </div>

            <div className="p-8 md:p-10">
              {message.text && (
                <div className={`p-4 rounded-xl mb-8 flex items-center gap-3 border animate-in fade-in slide-in-from-top-4 duration-300 ${
                  message.type === 'success' 
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                }`}>
                  <div className={`w-2 h-2 rounded-full ${message.type === 'success' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                  <span className="font-semibold">{message.text}</span>
                </div>
              )}

              <form onSubmit={handleUpdate} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {user.role === 'patient' ? (
                    <>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-indigo-300/80 uppercase tracking-widest pl-1">Age</label>
                        <div className="relative group">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted group-focus-within:text-indigo-400 transition-colors">
                            <Calendar size={18} />
                          </span>
                          <input 
                            type="number" 
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 transition-all placeholder:text-white/20"
                            placeholder="Years"
                            value={formData.age || ''} 
                            onChange={e => setFormData({...formData, age: e.target.value})}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-bold text-indigo-300/80 uppercase tracking-widest pl-1">Gender</label>
                        <div className="relative group">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted group-focus-within:text-indigo-400 transition-colors">
                            <User size={18} />
                          </span>
                          <select 
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white appearance-none focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                            value={formData.gender || ''} 
                            onChange={e => setFormData({...formData, gender: e.target.value})}
                          >
                            <option value="Male" className="bg-slate-900">Male</option>
                            <option value="Female" className="bg-slate-900">Female</option>
                            <option value="Other" className="bg-slate-900">Other</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-2 md:col-span-2">
                        <label className="text-sm font-bold text-indigo-300/80 uppercase tracking-widest pl-1">Current City</label>
                        <div className="relative group">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted group-focus-within:text-indigo-400 transition-colors">
                            <MapPin size={18} />
                          </span>
                          <input 
                            type="text" 
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                            placeholder="e.g., New York, NY"
                            value={formData.location_city || ''} 
                            onChange={e => setFormData({...formData, location_city: e.target.value})}
                          />
                        </div>
                      </div>

                      <div className="space-y-2 md:col-span-2">
                        <label className="text-sm font-bold text-indigo-300/80 uppercase tracking-widest pl-1">Medical History Summary</label>
                        <div className="relative">
                          <span className="absolute left-4 top-4 text-muted">
                            <Activity size={18} />
                          </span>
                          <textarea 
                            rows="5"
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 transition-all resize-none"
                            placeholder="Describe any chronic conditions or past procedures..."
                            value={formData.medical_history || ''} 
                            onChange={e => setFormData({...formData, medical_history: e.target.value})}
                          />
                        </div>
                        <p className="text-xs text-muted/60 mt-2 px-1">This context helps our AI provide more tailored clinical insights.</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="space-y-2 md:col-span-2">
                        <label className="text-sm font-bold text-indigo-300/80 uppercase tracking-widest pl-1">Medical Specialty</label>
                        <div className="relative group">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted group-focus-within:text-indigo-400 transition-colors">
                            <Briefcase size={18} />
                          </span>
                          <input 
                            type="text" 
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                            placeholder="e.g., Cardiologist"
                            value={formData.specialty || ''} 
                            onChange={e => setFormData({...formData, specialty: e.target.value})}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-bold text-indigo-300/80 uppercase tracking-widest pl-1">Years of Experience</label>
                        <div className="relative group">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted group-focus-within:text-indigo-400 transition-colors">
                            <Activity size={18} />
                          </span>
                          <input 
                            type="number" 
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                            value={formData.experience_years || ''} 
                            onChange={e => setFormData({...formData, experience_years: e.target.value})}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-bold text-indigo-300/80 uppercase tracking-widest pl-1">Clinic City</label>
                        <div className="relative group">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted group-focus-within:text-indigo-400 transition-colors">
                            <MapPin size={18} />
                          </span>
                          <input 
                            type="text" 
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                            value={formData.location_city || ''} 
                            onChange={e => setFormData({...formData, location_city: e.target.value})}
                          />
                        </div>
                      </div>

                      <div className="space-y-2 md:col-span-2">
                        <label className="text-sm font-bold text-indigo-300/80 uppercase tracking-widest pl-1">Clinic Address</label>
                        <textarea 
                          rows="3"
                          className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 transition-all resize-none"
                          value={formData.clinic_address || ''} 
                          onChange={e => setFormData({...formData, clinic_address: e.target.value})}
                        />
                      </div>
                    </>
                  )}
                </div>

                <div className="pt-6">
                  <Button 
                    type="submit" 
                    className="w-full py-4 text-lg font-bold flex items-center justify-center gap-3 shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/40 transition-shadow rounded-2xl"
                    disabled={saving}
                  >
                    {saving ? <Loader className="animate-spin" size={24} /> : <Save size={24} />}
                    {saving ? 'Updating your portal...' : 'Save Changes'}
                  </Button>
                </div>
              </form>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ProfileEdit;
