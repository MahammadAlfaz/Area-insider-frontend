import React, { useState, useEffect } from 'react';
import Navbar from '../../components/layout/Navbar';
import api from '../../services/api';

const statusConfig = {
  OPEN:        { label: '🟡 Open',        bg: 'bg-yellow-100 text-yellow-700' },
  IN_PROGRESS: { label: '🔧 In Progress', bg: 'bg-blue-100 text-blue-700' },
  RESOLVED:    { label: '✅ Resolved',    bg: 'bg-green-100 text-green-700' },
  REJECTED:    { label: '❌ Rejected',    bg: 'bg-red-100 text-red-700' },
  CLOSED:      { label: '🔒 Closed',      bg: 'bg-gray-100 text-gray-700' },
};

const StaffDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(null);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => { fetchComplaints(); }, []);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/complaints/recent');
      let data = [];
      if (Array.isArray(response)) data = response;
      else if (Array.isArray(response?.data)) data = response.data;
      else if (Array.isArray(response?.content)) data = response.content;
      setComplaints(data);
    } catch (err) {
      setError('Failed to load complaints.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    setUpdating(id);
    try {
      await api({
        method: 'PATCH',
        url: `/complaints/${id}/status`,
        data: { status: newStatus, adminResponse: `Updated to ${newStatus} by staff` },
      });
      setComplaints(prev => prev.map(c => c.id === id ? { ...c, status: newStatus } : c));
    } catch (err) {
      alert('Failed to update status.');
    } finally {
      setUpdating(null);
    }
  };

  const filtered = filter === 'ALL' 
    ? complaints 
    : complaints.filter(c => c.status === filter);

  const counts = {
    OPEN: complaints.filter(c => c.status === 'OPEN').length,
    IN_PROGRESS: complaints.filter(c => c.status === 'IN_PROGRESS').length,
    RESOLVED: complaints.filter(c => c.status === 'RESOLVED').length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen 
        bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="text-center">
          <div className="relative w-16 h-16 mx-auto mb-4">
            <div className="absolute inset-0 rounded-full border-4 border-blue-200" />
            <div className="absolute inset-0 rounded-full border-4 border-blue-600 
              border-t-transparent animate-spin" />
          </div>
          <p className="text-lg font-semibold text-gray-600 animate-pulse">
            Loading Staff Portal...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center bg-white p-8 rounded-2xl shadow-lg">
          <span className="text-4xl block mb-3">⚠️</span>
          <p className="text-red-600 font-bold text-lg">{error}</p>
          <button onClick={fetchComplaints}
            className="mt-4 bg-blue-600 text-white px-6 py-2.5 rounded-xl 
              font-semibold hover:bg-blue-700 transition">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-3xl font-bold text-gray-900">Staff Portal</h1>
            <span className="bg-blue-100 text-blue-700 text-xs font-bold 
              px-2.5 py-1 rounded-lg">STAFF</span>
          </div>
          <p className="text-gray-500">Review and manage community complaints</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Open', count: counts.OPEN, 
              color: 'yellow', icon: '🟡' },
            { label: 'In Progress', count: counts.IN_PROGRESS, 
              color: 'blue', icon: '🔧' },
            { label: 'Resolved', count: counts.RESOLVED, 
              color: 'green', icon: '✅' },
          ].map(stat => (
            <div key={stat.label} 
              className="bg-white rounded-2xl p-5 shadow-sm border 
                border-gray-100 hover:shadow-md transition cursor-pointer"
              onClick={() => setFilter(
                stat.label === 'In Progress' ? 'IN_PROGRESS' : stat.label.toUpperCase()
              )}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">{stat.icon}</span>
                <span className={`text-xs font-bold px-2 py-1 rounded-lg 
                  bg-${stat.color}-50 text-${stat.color}-600`}>
                  {stat.label}
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.count}</p>
            </div>
          ))}
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1 mb-6 bg-white p-1.5 rounded-2xl 
          shadow-sm border border-gray-100 w-fit overflow-x-auto">
          {['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'REJECTED'].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold 
                transition whitespace-nowrap ${
                filter === s
                  ? 'bg-gray-900 text-white shadow-md'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}>
              {s === 'IN_PROGRESS' ? 'In Progress' : 
               s.charAt(0) + s.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        {/* Complaint List */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 
          overflow-hidden">
          <div className="divide-y divide-gray-50 max-h-[650px] overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="p-12 text-center">
                <span className="text-4xl block mb-3">📭</span>
                <p className="font-semibold text-gray-600">No complaints found</p>
                <p className="text-sm text-gray-400 mt-1">
                  {filter !== 'ALL' ? 'Try a different filter' : 'All clear!'}
                </p>
              </div>
            ) : (
              filtered.map(complaint => (
                <div key={complaint.id} 
                  className="p-5 hover:bg-gray-50/50 transition">
                  
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-gray-800">
                          {complaint.title}
                        </h3>
                        <span className={`text-xs px-2.5 py-1 rounded-full 
                          font-bold whitespace-nowrap ${
                          statusConfig[complaint.status]?.bg || 
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {statusConfig[complaint.status]?.label || 
                           complaint.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        {complaint.description?.substring(0, 200)}
                        {complaint.description?.length > 200 ? '...' : ''}
                      </p>
                      <p className="text-xs text-gray-400 mt-2">
                        📅 {new Date(complaint.createdAt).toLocaleDateString()}
                        {complaint.userName && ` • by ${complaint.userName}`}
                      </p>
                    </div>

                    {/* Actions — only for non-terminal states */}
                    {['OPEN', 'IN_PROGRESS'].includes(complaint.status) && (
                      <div className="flex flex-col gap-2 flex-shrink-0">
                        {complaint.status === 'OPEN' && (
                          <button 
                            disabled={updating === complaint.id}
                            onClick={() => handleStatusUpdate(
                              complaint.id, 'IN_PROGRESS'
                            )}
                            className="text-xs bg-blue-600 hover:bg-blue-700 
                              text-white px-4 py-2 rounded-xl font-semibold 
                              transition shadow-sm disabled:opacity-50">
                            {updating === complaint.id 
                              ? '⏳' : '🔧 Start Working'}
                          </button>
                        )}
                        <button
                          disabled={updating === complaint.id}
                          onClick={() => handleStatusUpdate(
                            complaint.id, 'RESOLVED'
                          )}
                          className="text-xs bg-green-600 hover:bg-green-700 
                            text-white px-4 py-2 rounded-xl font-semibold 
                            transition shadow-sm disabled:opacity-50">
                          {updating === complaint.id 
                            ? '⏳' : '✅ Resolve'}
                        </button>
                        <button
                          disabled={updating === complaint.id}
                          onClick={() => handleStatusUpdate(
                            complaint.id, 'REJECTED'
                          )}
                          className="text-xs bg-gray-200 hover:bg-red-100 
                            text-gray-600 hover:text-red-700 px-4 py-2 
                            rounded-xl font-semibold transition 
                            disabled:opacity-50">
                          {updating === complaint.id 
                            ? '⏳' : '❌ Reject'}
                        </button>
                      </div>
                    )}

                    {/* Terminal state badges */}
                    {complaint.status === 'RESOLVED' && (
                      <div className="bg-green-50 px-3 py-2 rounded-xl">
                        <span className="text-green-600 text-xs font-semibold">
                          ✅ Done
                        </span>
                      </div>
                    )}
                    {complaint.status === 'REJECTED' && (
                      <div className="bg-red-50 px-3 py-2 rounded-xl">
                        <span className="text-red-600 text-xs font-semibold">
                          ❌ Rejected
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;