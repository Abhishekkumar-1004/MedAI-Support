import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Network, Star, MapPin, Send, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from './UI';

const SpecialistFinder = ({ reportId }) => {
  const [specialists, setSpecialists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [referrals, setReferrals] = useState({});
  const { token } = useAuth();

  useEffect(() => {
    const fetchSpecialists = async () => {
      try {
        const res = await axios.get(`http://localhost:8001/networking/suggested-for-report/${reportId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSpecialists(res.data);
      } catch (err) {
        console.error('Error fetching specialists', err);
      } finally {
        setLoading(false);
      }
    };
    if (token && reportId) fetchSpecialists();
  }, [reportId, token]);

  const handleRefer = async (doctorId) => {
    try {
      setReferrals(prev => ({ ...prev, [doctorId]: 'loading' }));
      await axios.post('http://localhost:8001/networking/refer', {
        report_id: reportId,
        doctor_id: doctorId,
        message: 'I would like to consult with you regarding these recent medical findings.'
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReferrals(prev => ({ ...prev, [doctorId]: 'success' }));
    } catch (err) {
      console.error('Referral failed', err);
      setReferrals(prev => ({ ...prev, [doctorId]: 'error' }));
    }
  };

  if (loading) return <div className="p-4 text-gray-400 text-center">Finding matches...</div>;
  if (!specialists.length) return null;

  return (
    <div className="mt-8 pt-8 border-t border-gray-700/50">
      <div className="flex items-center gap-3 mb-6">
        <Network className="text-indigo-400 h-6 w-6" />
        <h3 className="text-xl font-bold text-white tracking-tight">AI-Matched Specialists</h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {specialists.map((doc) => (
          <div key={doc.id} className="bg-[#1e2336] border border-gray-700/50 rounded-2xl p-6 shadow-xl backdrop-blur-sm transition-transform hover:-translate-y-1">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h4 className="text-lg font-bold text-white">Dr. {doc.user?.name || 'Unknown'}</h4>
                <p className="text-indigo-400 font-medium text-sm">{doc.specialty}</p>
              </div>
              <div className="flex items-center gap-1 bg-yellow-500/10 text-yellow-500 px-2 py-1 rounded text-xs font-bold">
                <Star size={12} fill="currentColor" /> {doc.rating}
              </div>
            </div>
            
            <div className="flex items-center gap-2 text-gray-400 text-sm mb-6">
              <MapPin size={14} />
              {doc.user?.location_city || 'Remote'}
            </div>
            
            {referrals[doc.id] === 'success' ? (
              <div className="w-full bg-green-500/10 text-green-400 py-2 rounded-lg flex items-center justify-center gap-2 font-medium border border-green-500/20">
                <CheckCircle2 size={16} /> Request Sent
              </div>
            ) : (
              <Button 
                variant="primary" 
                style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '0.5rem' }}
                onClick={() => handleRefer(doc.id)}
                disabled={referrals[doc.id] === 'loading'}
              >
                <Send size={16} /> {referrals[doc.id] === 'loading' ? 'Sending...' : 'Refer Case for Review'}
              </Button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default SpecialistFinder;
