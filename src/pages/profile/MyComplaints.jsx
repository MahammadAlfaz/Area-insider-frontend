import React, { useState, useEffect } from 'react'
import api from '../../services/api'
import ComplaintCard from '../../components/area/ComplaintCard'

const MyComplaints = () => {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMyComplaints()
  }, [])

  const fetchMyComplaints = async () => {
    try {
      const response = await api.get('/complaints/my-complaints?page=0&size=50')
      let data = []
      if (Array.isArray(response)) data = response
      else if (Array.isArray(response?.content)) data = response.content
      else if (Array.isArray(response?.data?.content)) data = response.data.content
      else if (Array.isArray(response?.data)) data = response.data
      setComplaints(data)
    } catch (err) {
      console.error('Failed to fetch complaints:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">📢 My Complaints</h1>
        <p className="text-gray-500 text-sm mt-1">Issues you've reported in different areas</p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse bg-gray-200 rounded-2xl h-40" />
          ))}
        </div>
      ) : complaints.length === 0 ? (
        <div className="bg-white rounded-2xl border p-12 text-center">
          <span className="text-5xl block mb-3">🎉</span>
          <p className="font-semibold text-gray-600 text-lg">No complaints</p>
          <p className="text-gray-400 mt-1">You haven't reported any issues yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {complaints.map(complaint => (
            <ComplaintCard key={complaint.id} complaint={complaint} onUpdate={fetchMyComplaints} />
          ))}
        </div>
      )}
    </div>
  )
}

export default MyComplaints