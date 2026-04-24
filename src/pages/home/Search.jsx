import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../../services/api'
import AreaCard from '../../components/area/AreaCard'

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  useEffect(() => {
    const q = searchParams.get('q')
    if (q) {
      setQuery(q)
      performSearch(q)
    }
  }, [searchParams])

  const performSearch = async (keyword) => {
    if (!keyword.trim()) return
    setLoading(true)
    setSearched(true)
    try {
      const response = await api.get(`/areas/search?keyword=${encodeURIComponent(keyword)}`)
      let data = []
      if (Array.isArray(response)) data = response
      else if (Array.isArray(response?.content)) data = response.content
      else if (Array.isArray(response?.data?.content)) data = response.data.content
      else if (Array.isArray(response?.data)) data = response.data
      setResults(data)
    } catch (err) {
      console.error('Search failed:', err)
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (query.trim()) {
      setSearchParams({ q: query })
      performSearch(query)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      {/* Search Header */}
      <div className="max-w-2xl mx-auto mb-10">
        <h1 className="text-3xl font-bold text-gray-900 text-center mb-2">🔍 Search Areas</h1>
        <p className="text-gray-500 text-center mb-6">Find neighborhoods, cities, and localities</p>

        <form onSubmit={handleSearch} className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by area name, city, or state..."
            className="w-full pl-12 pr-24 py-4 bg-white border border-gray-200 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:shadow-md transition text-sm"
          />
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <button type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:shadow-md transition">
            Search
          </button>
        </form>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-gray-200 rounded-2xl h-48 mb-3" />
              <div className="bg-gray-200 rounded-lg h-4 w-3/4 mb-2" />
              <div className="bg-gray-200 rounded-lg h-3 w-1/2" />
            </div>
          ))}
        </div>
      ) : searched ? (
        results.length > 0 ? (
          <>
            <p className="text-sm text-gray-500 mb-4">{results.length} results found</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {results.map(area => (
                <AreaCard key={area.id} area={area} />
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-16">
            <span className="text-5xl block mb-4">🔍</span>
            <p className="text-xl font-semibold text-gray-600">No areas found</p>
            <p className="text-gray-400 mt-2">Try a different search term</p>
          </div>
        )
      ) : (
        <div className="text-center py-16">
          <span className="text-5xl block mb-4">🗺️</span>
          <p className="text-xl font-semibold text-gray-600">Start searching</p>
          <p className="text-gray-400 mt-2">Enter a city, area, or state name above</p>
        </div>
      )}
    </div>
  )
}

export default Search