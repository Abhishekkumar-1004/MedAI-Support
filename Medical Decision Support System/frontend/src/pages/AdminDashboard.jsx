import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, UserPlus, Activity, FileText, BarChart2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { token } = useAuth();
  
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get('http://localhost:8001/admin/stats', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(res.data);
      } catch (err) {
        setError('Failed to load platform statistics. You may not have administrative privileges.');
      } finally {
        setLoading(false);
      }
    };
    
    if (token) fetchStats();
  }, [token]);

  if (loading) return <div className="p-8 text-center text-gray-400">Loading admin statistics...</div>;

  return (
    <div className="max-w-6xl mx-auto mt-10 px-4">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <Activity className="h-8 w-8 text-blue-400" />
            Platform Dashboard
          </h1>
          <p className="text-gray-400 mt-2">Overview of system metrics and user activity.</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/40 text-red-200 px-4 py-3 rounded-xl mb-6">
          {error}
        </div>
      )}

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard icon={<Users className="h-6 w-6 text-gray-400" />} title="Total Users" value={stats.users} />
          <StatCard icon={<UserPlus className="h-6 w-6 text-indigo-400" />} title="Total Patients" value={stats.patients} />
          <StatCard icon={<Activity className="h-6 w-6 text-cyan-400" />} title="Total Doctors" value={stats.doctors} />
          <StatCard icon={<FileText className="h-6 w-6 text-green-400" />} title="Processed Reports" value={stats.reports} />
          <StatCard icon={<BarChart2 className="h-6 w-6 text-purple-400" />} title="AI Analyses Generated" value={stats.analyses} />
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, title, value }) {
  return (
    <div className="bg-[#1e2336] border border-gray-700/50 rounded-2xl p-6 shadow-xl backdrop-blur-sm transition-transform hover:-translate-y-1">
      <div className="flex items-center gap-4 mb-4">
        <div className="p-3 bg-gray-800/50 rounded-xl">
          {icon}
        </div>
        <h3 className="text-gray-400 font-medium">{title}</h3>
      </div>
      <p className="text-4xl font-bold text-white tracking-tight">{value}</p>
    </div>
  );
}

export default AdminDashboard;
