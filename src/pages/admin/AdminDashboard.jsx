import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'

const AdminDashboard = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [areas, setAreas] = useState([])
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('overview')
  const [showAreaForm, setShowAreaForm] = useState(false)

  // ✅ FIXED: Area form state now matches backend AreaRequest DTO
  const [newArea, setNewArea] = useState({
    name: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
    latitude: 0,
    longitude: 0,
    description: '',
    landmarks: [],
    photos: []
  })

  // Staff management
  const [searchEmail, setSearchEmail] = useState('')
  const [searchResult, setSearchResult] = useState(null)
  const [searchError, setSearchError] = useState('')
  const [searchLoading, setSearchLoading] = useState(false)
  const [staffList, setStaffList] = useState([])

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)
      const [areasRes, complaintsRes] = await Promise.all([
        api.get('/areas?size=1000'),
        api.get('/complaints/recent')
      ])

      let areaData = []
      if (Array.isArray(areasRes)) areaData = areasRes
      else if (Array.isArray(areasRes?.content)) areaData = areasRes.content
      else if (Array.isArray(areasRes?.data?.content)) areaData = areasRes.data.content
      else if (Array.isArray(areasRes?.data)) areaData = areasRes.data

      let complaintData = []
      if (Array.isArray(complaintsRes)) complaintData = complaintsRes
      else if (Array.isArray(complaintsRes?.data)) complaintData = complaintsRes.data
      else if (Array.isArray(complaintsRes?.content)) complaintData = complaintsRes.content

      setAreas(areaData)
      setComplaints(complaintData)
      await fetchStaffList()
    } catch (err) {
      console.error('Error fetching admin data:', err)
      setError('Failed to load dashboard data.')
    } finally {
      setLoading(false)
    }
  }

  const fetchStaffList = async () => {
    try {
      const response = await api.get('/users/admin/staff')
      const data = response?.data || response || []
      setStaffList(Array.isArray(data) ? data : [])
    } catch (err) {
      setStaffList([])
    }
  }

  const handleSearchUser = async (e) => {
    e.preventDefault()
    if (!searchEmail.trim()) return
    setSearchLoading(true)
    setSearchError('')
    setSearchResult(null)
    try {
      const response = await api.get(`/users/admin/search?email=${encodeURIComponent(searchEmail.trim())}`)
      const userData = response?.data || response
      if (userData && userData.id) {
        setSearchResult(userData)
      } else {
        setSearchError('User not found')
      }
    } catch (err) {
      setSearchError(err?.message || 'User not found with this email')
      setSearchResult(null)
    } finally {
      setSearchLoading(false)
    }
  }

  const handlePromoteToStaff = async (userId) => {
    if (!window.confirm('Promote this user to STAFF?')) return
    try {
      await api.patch(`/users/admin/${userId}/role`, { role: 'STAFF' })
      setSearchResult(prev => prev ? { ...prev, role: 'STAFF' } : null)
      await fetchStaffList()
    } catch (err) {
      alert('Failed to promote user. ' + (err?.message || ''))
    }
  }

  const handleDemoteToUser = async (userId) => {
    if (!window.confirm('Demote this user back to USER?')) return
    try {
      await api.patch(`/users/admin/${userId}/role`, { role: 'USER' })
      setSearchResult(prev => prev ? { ...prev, role: 'USER' } : null)
      await fetchStaffList()
    } catch (err) {
      alert('Failed to demote user. ' + (err?.message || ''))
    }
  }

  const handleCreateArea = async (e) => {
    e.preventDefault()

    try {
      // Ensure latitude/longitude are numbers, not strings
      const payload = {
        ...newArea,
        latitude: parseFloat(newArea.latitude) || 0,
        longitude: parseFloat(newArea.longitude) || 0,
        country: newArea.country || 'India',
      }

      await api.post('/areas', payload)

      // Reset form
      setNewArea({
        name: '',
        city: '',
        state: '',
        pincode: '',
        country: 'India',
        latitude: 0,
        longitude: 0,
        description: '',
        landmarks: [],
        photos: []
      })

      setShowAreaForm(false)
      fetchData()
    } catch (err) {
      console.error('Area creation error:', err)
      alert('Failed to add area: ' + (err?.message || 'Unknown error'))
    }
  }

  const handleDeleteArea = async (id) => {
    if (!window.confirm('Delete this area permanently?')) return
    try {
      await api.delete(`/areas/${id}`)
      setAreas(areas.filter(a => a.id !== id))
    } catch (err) {
      alert('Failed to delete area.')
    }
  }

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await api.patch(`/complaints/${id}/status`, { status: newStatus, adminResponse: '' })
      fetchData()
    } catch (err) {
      alert('Failed to update status.')
    }
  }

  // Stats
  const openComplaints = complaints.filter(c => c.status === 'OPEN').length
  const inProgressComplaints = complaints.filter(c => c.status === 'IN_PROGRESS').length
  const resolvedComplaints = complaints.filter(c => c.status === 'RESOLVED').length

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="text-center">
          <div className="relative w-16 h-16 mx-auto mb-4">
            <div className="absolute inset-0 rounded-full border-4 border-blue-200" />
            <div className="absolute inset-0 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
          </div>
          <p className="text-lg font-semibold text-gray-600 animate-pulse">Loading Dashboard...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-red-50">
        <div className="text-center bg-white p-8 rounded-2xl shadow-lg max-w-md">
          <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
            <span className="text-3xl">⚠️</span>
          </div>
          <p className="text-red-600 font-bold text-lg mb-2">Something went wrong</p>
          <p className="text-gray-500 text-sm mb-6">{error}</p>
          <button onClick={fetchData}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-xl hover:bg-blue-700 transition font-semibold shadow-md hover:shadow-lg">
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">

      {/* ═══════════════ NAVBAR ═══════════════ */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-200/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <Link to="/" className="flex items-center gap-2 group">
                <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-md group-hover:shadow-lg transition">
                  <span className="text-white font-bold text-sm">AI</span>
                </div>
                <span className="text-lg font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent hidden sm:block">
                  AreaInsider
                </span>
              </Link>
              <div className="flex items-center gap-1.5 bg-red-50 border border-red-200 px-2.5 py-1 rounded-lg">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                <span className="text-xs font-bold text-red-700">ADMIN</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg">
                <div className="w-7 h-7 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-bold">
                    {user?.fullName?.charAt(0)?.toUpperCase() || 'A'}
                  </span>
                </div>
                <span className="text-sm font-medium text-gray-700">{user?.fullName?.split(' ')[0] || 'Admin'}</span>
              </div>
              <Link to="/"
                className="text-sm text-gray-500 hover:text-gray-700 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition hidden sm:block">
                ← Back
              </Link>
              <button onClick={() => { logout(); navigate('/') }}
                className="bg-gray-900 hover:bg-gray-800 text-white px-4 py-2 rounded-xl text-sm font-semibold transition shadow-md hover:shadow-lg">
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* ═══════════════ MAIN CONTENT ═══════════════ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {user?.fullName?.split(' ')[0] || 'Admin'} 👋
          </h1>
          <p className="text-gray-500 mt-1">Here's what's happening with your platform today.</p>
        </div>

        {/* ═══════════════ STATS CARDS ═══════════════ */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition group cursor-pointer"
            onClick={() => setActiveTab('areas')}>
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition">
                <span className="text-xl">🏘️</span>
              </div>
              <span className="text-xs text-blue-600 font-semibold bg-blue-50 px-2 py-1 rounded-lg">Areas</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{areas.length}</p>
            <p className="text-xs text-gray-500 mt-1">Total areas managed</p>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition group cursor-pointer"
            onClick={() => setActiveTab('complaints')}>
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-yellow-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition">
                <span className="text-xl">🟡</span>
              </div>
              <span className="text-xs text-yellow-600 font-semibold bg-yellow-50 px-2 py-1 rounded-lg">Open</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{openComplaints}</p>
            <p className="text-xs text-gray-500 mt-1">Need attention</p>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition group cursor-pointer"
            onClick={() => setActiveTab('complaints')}>
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition">
                <span className="text-xl">🔧</span>
              </div>
              <span className="text-xs text-blue-600 font-semibold bg-blue-50 px-2 py-1 rounded-lg">In Progress</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{inProgressComplaints}</p>
            <p className="text-xs text-gray-500 mt-1">Being worked on</p>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition group cursor-pointer"
            onClick={() => setActiveTab('staff')}>
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition">
                <span className="text-xl">👥</span>
              </div>
              <span className="text-xs text-purple-600 font-semibold bg-purple-50 px-2 py-1 rounded-lg">Staff</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{staffList.length}</p>
            <p className="text-xs text-gray-500 mt-1">Team members</p>
          </div>
        </div>

        {/* ═══════════════ TAB NAVIGATION ═══════════════ */}
        <div className="flex gap-1 mb-8 bg-white p-1.5 rounded-2xl shadow-sm border border-gray-100 w-fit overflow-x-auto max-w-full">
          {[
            { id: 'overview', label: 'Overview', icon: '📊' },
            { id: 'areas', label: 'Areas', icon: '🏘️' },
            { id: 'complaints', label: 'Complaints', icon: '📢' },
            { id: 'staff', label: 'Staff', icon: '👥' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${activeTab === tab.id
                  ? 'bg-gray-900 text-white shadow-md'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
            >
              <span>{tab.icon}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* ═══════════════ OVERVIEW TAB ═══════════════ */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Recent Complaints */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="flex items-center justify-between p-5 border-b border-gray-100">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <span className="text-lg">📢</span> Recent Complaints
                </h3>
                <button onClick={() => setActiveTab('complaints')}
                  className="text-xs text-blue-600 hover:text-blue-800 font-semibold">
                  View All →
                </button>
              </div>
              <div className="divide-y divide-gray-50">
                {complaints.slice(0, 5).map(complaint => (
                  <div key={complaint.id} className="p-4 hover:bg-gray-50 transition">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-800 text-sm truncate">{complaint.title}</p>
                        <p className="text-xs text-gray-500 mt-0.5 truncate">{complaint.description?.substring(0, 80)}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full font-bold ml-3 whitespace-nowrap ${complaint.status === 'RESOLVED' ? 'bg-green-100 text-green-700' :
                          complaint.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-700' :
                            complaint.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                              'bg-yellow-100 text-yellow-700'
                        }`}>
                        {complaint.status === 'IN_PROGRESS' ? '🔧 Progress' :
                          complaint.status === 'RESOLVED' ? '✅ Done' :
                            complaint.status === 'REJECTED' ? '❌ Rejected' :
                              '🟡 Open'}
                      </span>
                    </div>
                  </div>
                ))}
                {complaints.length === 0 && (
                  <div className="p-8 text-center text-gray-400">
                    <span className="text-3xl block mb-2">📭</span>
                    No complaints yet
                  </div>
                )}
              </div>
            </div>

            {/* Areas Overview */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="flex items-center justify-between p-5 border-b border-gray-100">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <span className="text-lg">🏘️</span> Areas
                </h3>
                <button onClick={() => setActiveTab('areas')}
                  className="text-xs text-blue-600 hover:text-blue-800 font-semibold">
                  Manage →
                </button>
              </div>
              <div className="divide-y divide-gray-50">
                {areas.slice(0, 5).map(area => (
                  <div key={area.id} className="p-4 hover:bg-gray-50 transition flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl flex items-center justify-center">
                        <span className="text-sm font-bold text-blue-600">
                          {area.name?.charAt(0)?.toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800 text-sm">{area.name}</p>
                        <p className="text-xs text-gray-500">{area.city}, {area.state}</p>
                      </div>
                    </div>
                  </div>
                ))}
                {areas.length === 0 && (
                  <div className="p-8 text-center text-gray-400">
                    <span className="text-3xl block mb-2">🗺️</span>
                    No areas added yet
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ═══════════════ AREAS TAB ═══════════════ */}
        {activeTab === 'areas' && (
          <div className="space-y-6">

            {/* Add Area Button / Form */}
            {!showAreaForm ? (
              <button
                onClick={() => setShowAreaForm(true)}
                className="w-full bg-white rounded-2xl border-2 border-dashed border-gray-300 hover:border-blue-400 p-6 text-center transition group"
              >
                <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition">
                  <span className="text-2xl">+</span>
                </div>
                <p className="font-semibold text-gray-600 group-hover:text-blue-600 transition">Add New Area</p>
                <p className="text-xs text-gray-400 mt-1">Click to add a new location to the platform</p>
              </button>
            ) : (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="flex items-center justify-between p-5 border-b border-gray-100">
                  <h3 className="font-bold text-gray-900 flex items-center gap-2">
                    <span className="text-lg">➕</span> Add New Area
                  </h3>
                  <button onClick={() => setShowAreaForm(false)}
                    className="text-gray-400 hover:text-gray-600 transition p-1">
                    ✕
                  </button>
                </div>
                <form onSubmit={handleCreateArea} className="p-5 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                    {/* Name */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                        Area Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Lanka"
                        className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition"
                        value={newArea.name}
                        onChange={e => setNewArea({ ...newArea, name: e.target.value })}
                      />
                    </div>

                    {/* City */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                        City *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Varanasi"
                        className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition"
                        value={newArea.city}
                        onChange={e => setNewArea({ ...newArea, city: e.target.value })}
                      />
                    </div>

                    {/* State */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                        State *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Uttar Pradesh"
                        className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition"
                        value={newArea.state}
                        onChange={e => setNewArea({ ...newArea, state: e.target.value })}
                      />
                    </div>

                    {/* Pincode */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                        Pincode
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 221005"
                        className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition"
                        value={newArea.pincode}
                        onChange={e => setNewArea({ ...newArea, pincode: e.target.value })}
                      />
                    </div>

                    {/* Country */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                        Country
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. India"
                        className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition"
                        value={newArea.country}
                        onChange={e => setNewArea({ ...newArea, country: e.target.value })}
                      />
                    </div>

                    {/* Latitude */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                        Latitude *
                      </label>
                      <input
                        type="number"
                        step="any"
                        required
                        placeholder="e.g. 25.2820"
                        className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition"
                        value={newArea.latitude}
                        onChange={e => setNewArea({ ...newArea, latitude: e.target.value })}
                      />
                    </div>

                    {/* Longitude */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                        Longitude *
                      </label>
                      <input
                        type="number"
                        step="any"
                        required
                        placeholder="e.g. 82.9534"
                        className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition"
                        value={newArea.longitude}
                        onChange={e => setNewArea({ ...newArea, longitude: e.target.value })}
                      />
                    </div>

                    {/* Photo URL */}
                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                        Photo URL (Optional)
                      </label>
                      <input
                        type="url"
                        placeholder="https://example.com/image.jpg"
                        className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition"
                        onChange={e => {
                          const url = e.target.value.trim()
                          setNewArea({ ...newArea, photos: url ? [url] : [] })
                        }}
                      />
                      <p className="text-xs text-gray-400 mt-1">
                        Enter a single image URL (you can add more later)
                      </p>
                    </div>

                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                      Description *
                    </label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Describe this area..."
                      className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition resize-none"
                      value={newArea.description}
                      onChange={e => setNewArea({ ...newArea, description: e.target.value })}
                    />
                  </div>

                  {/* Landmarks */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                      Landmarks (comma-separated, optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. BHU, Assi Ghat, Tulsi Manas Temple"
                      className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition"
                      onChange={e => {
                        const landmarks = e.target.value.split(',').map(l => l.trim()).filter(Boolean)
                        setNewArea({ ...newArea, landmarks })
                      }}
                    />
                  </div>

                  {/* Buttons */}
                  <div className="flex gap-3 pt-2">
                    <button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition shadow-md hover:shadow-lg">
                      Create Area
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAreaForm(false)
                        setNewArea({
                          name: '',
                          city: '',
                          state: '',
                          pincode: '',
                          country: 'India',
                          latitude: 0,
                          longitude: 0,
                          description: '',
                          landmarks: [],
                          photos: []
                        })
                      }}
                      className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-2.5 rounded-xl text-sm font-semibold transition">
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Area List */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-5 border-b border-gray-100">
                <h3 className="font-bold text-gray-900">All Areas ({areas.length})</h3>
              </div>
              <div className="divide-y divide-gray-50">
                {areas.length === 0 && (
                  <div className="p-12 text-center">
                    <span className="text-4xl block mb-3">🗺️</span>
                    <p className="font-semibold text-gray-600">No areas yet</p>
                    <p className="text-sm text-gray-400 mt-1">Add your first area to get started</p>
                  </div>
                )}
                {areas.map(area => (
                  <div key={area.id} className="p-4 hover:bg-gray-50 transition flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center shadow-md">
                        <span className="text-white font-bold">
                          {area.name?.charAt(0)?.toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">{area.name}</p>
                        <p className="text-sm text-gray-500">{area.city}, {area.state}</p>
                      </div>
                    </div>
                    <button onClick={() => handleDeleteArea(area.id)}
                      className="opacity-0 group-hover:opacity-100 bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-xl text-xs font-semibold transition-all">
                      🗑️ Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ═══════════════ COMPLAINTS TAB ═══════════════ */}
        {activeTab === 'complaints' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between flex-wrap gap-3">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <span className="text-lg">📢</span> All Complaints ({complaints.length})
              </h3>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded-lg font-semibold">
                  {openComplaints} Open
                </span>
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-lg font-semibold">
                  {inProgressComplaints} In Progress
                </span>
                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-lg font-semibold">
                  {resolvedComplaints} Resolved
                </span>
              </div>
            </div>

            <div className="divide-y divide-gray-50 max-h-[650px] overflow-y-auto">
              {complaints.length === 0 && (
                <div className="p-12 text-center">
                  <span className="text-4xl block mb-3">🎉</span>
                  <p className="font-semibold text-gray-600">No complaints!</p>
                  <p className="text-sm text-gray-400 mt-1">Everything looks good</p>
                </div>
              )}
              {complaints.map(complaint => (
                <div key={complaint.id} className="p-5 hover:bg-gray-50/50 transition">
                  {/* Title + Badge */}
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-800">{complaint.title}</h4>
                      <p className="text-xs text-gray-400 mt-0.5">
                        by {complaint.userName || 'Anonymous'}
                      </p>
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-bold whitespace-nowrap ${complaint.status === 'RESOLVED' ? 'bg-green-100 text-green-700' :
                        complaint.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                          complaint.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-700' :
                            complaint.status === 'CLOSED' ? 'bg-gray-100 text-gray-700' :
                              'bg-yellow-100 text-yellow-700'
                      }`}>
                      {complaint.status === 'IN_PROGRESS' ? '🔧 In Progress' :
                        complaint.status === 'RESOLVED' ? '✅ Resolved' :
                          complaint.status === 'REJECTED' ? '❌ Rejected' :
                            complaint.status === 'CLOSED' ? '🔒 Closed' :
                              '🟡 Open'}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-gray-600 mb-4 leading-relaxed">
                    {complaint.description?.substring(0, 200)}
                    {complaint.description?.length > 200 ? '...' : ''}
                  </p>

                  {/* Action Buttons */}
                  {(() => {
                    switch (complaint.status) {
                      case 'OPEN':
                        return (
                          <div className="flex flex-wrap gap-2">
                            <button onClick={() => handleStatusUpdate(complaint.id, 'IN_PROGRESS')}
                              className="inline-flex items-center gap-1.5 text-xs bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl transition font-semibold shadow-sm hover:shadow">
                              🔧 Working on it
                            </button>
                            <button onClick={() => handleStatusUpdate(complaint.id, 'RESOLVED')}
                              className="inline-flex items-center gap-1.5 text-xs bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl transition font-semibold shadow-sm hover:shadow">
                              ✅ Resolve
                            </button>
                            <button onClick={() => handleStatusUpdate(complaint.id, 'REJECTED')}
                              className="inline-flex items-center gap-1.5 text-xs bg-gray-200 hover:bg-red-100 text-gray-600 hover:text-red-700 px-4 py-2 rounded-xl transition font-semibold">
                              ❌ Reject
                            </button>
                          </div>
                        )
                      case 'IN_PROGRESS':
                        return (
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs text-blue-600 font-semibold bg-blue-50 px-3 py-2 rounded-xl">
                              <span className="animate-spin inline-block w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full" />
                              Working on it...
                            </span>
                            <button onClick={() => handleStatusUpdate(complaint.id, 'RESOLVED')}
                              className="inline-flex items-center gap-1.5 text-xs bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl transition font-semibold shadow-sm hover:shadow">
                              ✅ Mark Resolved
                            </button>
                            <button onClick={() => handleStatusUpdate(complaint.id, 'REJECTED')}
                              className="inline-flex items-center gap-1.5 text-xs bg-gray-200 hover:bg-red-100 text-gray-600 hover:text-red-700 px-4 py-2 rounded-xl transition font-semibold">
                              ❌ Reject
                            </button>
                          </div>
                        )
                      case 'RESOLVED':
                        return (
                          <div className="flex items-center gap-2 bg-green-50 px-3 py-2 rounded-xl">
                            <span className="text-green-600 text-xs font-semibold">✅ This complaint has been resolved</span>
                          </div>
                        )
                      case 'REJECTED':
                        return (
                          <div className="flex items-center gap-2 bg-red-50 px-3 py-2 rounded-xl">
                            <span className="text-red-600 text-xs font-semibold">❌ This complaint was rejected</span>
                          </div>
                        )
                      case 'CLOSED':
                        return (
                          <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-xl">
                            <span className="text-gray-600 text-xs font-semibold">🔒 This complaint is closed</span>
                          </div>
                        )
                      default:
                        return null
                    }
                  })()}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ═══════════════ STAFF TAB ═══════════════ */}
        {activeTab === 'staff' && (
          <div className="space-y-6">

            {/* Search Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-5 border-b border-gray-100">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <span className="text-lg">🔍</span> Find User by Email
                </h3>
                <p className="text-sm text-gray-500 mt-1">Search any registered user to manage their role</p>
              </div>
              <div className="p-5">
                <form onSubmit={handleSearchUser} className="flex gap-3">
                  <div className="flex-1 relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">📧</span>
                    <input
                      type="email" required placeholder="Enter email address..."
                      className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition"
                      value={searchEmail}
                      onChange={e => setSearchEmail(e.target.value)}
                    />
                  </div>
                  <button type="submit" disabled={searchLoading}
                    className="bg-gray-900 hover:bg-gray-800 text-white px-6 py-3 rounded-xl text-sm font-semibold transition shadow-md hover:shadow-lg disabled:opacity-50 whitespace-nowrap">
                    {searchLoading ? (
                      <span className="flex items-center gap-2">
                        <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                        Searching...
                      </span>
                    ) : 'Search'}
                  </button>
                </form>

                {/* Search Error */}
                {searchError && (
                  <div className="mt-4 bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
                    <span>❌</span> {searchError}
                  </div>
                )}

                {/* Search Result */}
                {searchResult && (
                  <div className="mt-4 bg-gray-50 rounded-xl p-5 border border-gray-200">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-2xl flex items-center justify-center shadow-md">
                          <span className="text-white font-bold text-xl">
                            {searchResult.fullName?.charAt(0)?.toUpperCase() || '?'}
                          </span>
                        </div>
                        <div>
                          <p className="font-bold text-gray-800 text-lg">{searchResult.fullName}</p>
                          <p className="text-sm text-gray-500">{searchResult.email}</p>
                          {searchResult.phone && (
                            <p className="text-sm text-gray-400">📞 {searchResult.phone}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1.5 rounded-xl text-xs font-bold ${searchResult.role === 'ADMIN' ? 'bg-red-100 text-red-700' :
                            searchResult.role === 'STAFF' ? 'bg-blue-100 text-blue-700' :
                              'bg-gray-100 text-gray-700'
                          }`}>
                          {searchResult.role === 'ADMIN' ? '🛡️ ADMIN' :
                            searchResult.role === 'STAFF' ? '👔 STAFF' :
                              '👤 USER'}
                        </span>

                        {searchResult.role === 'USER' && (
                          <button onClick={() => handlePromoteToStaff(searchResult.id)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition shadow-md hover:shadow-lg">
                            ⬆️ Promote to Staff
                          </button>
                        )}
                        {searchResult.role === 'STAFF' && (
                          <button onClick={() => handleDemoteToUser(searchResult.id)}
                            className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition shadow-md hover:shadow-lg">
                            ⬇️ Demote to User
                          </button>
                        )}
                        {searchResult.role === 'ADMIN' && (
                          <span className="text-sm text-gray-400 italic">Cannot modify admin</span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Staff List */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="flex items-center justify-between p-5 border-b border-gray-100">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <span className="text-lg">👥</span> Current Staff ({staffList.length})
                </h3>
                <button onClick={fetchStaffList}
                  className="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition">
                  🔄 Refresh
                </button>
              </div>

              {staffList.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl">👥</span>
                  </div>
                  <p className="font-semibold text-gray-600">No staff members yet</p>
                  <p className="text-sm text-gray-400 mt-1">Search a user by email above to promote them</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {staffList.map(staff => (
                    <div key={staff.id} className="p-4 hover:bg-gray-50 transition flex items-center justify-between group">
                      <div className="flex items-center gap-4">
                        <div className="w-11 h-11 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-xl flex items-center justify-center shadow-sm">
                          <span className="text-white font-bold">
                            {staff.fullName?.charAt(0)?.toUpperCase() || '?'}
                          </span>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800">{staff.fullName}</p>
                          <p className="text-sm text-gray-500">{staff.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2.5 py-1 rounded-lg">
                          👔 STAFF
                        </span>
                        <button onClick={() => handleDemoteToUser(staff.id)}
                          className="opacity-0 group-hover:opacity-100 bg-orange-50 hover:bg-orange-100 text-orange-600 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all">
                          ⬇️ Demote
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

export default AdminDashboard