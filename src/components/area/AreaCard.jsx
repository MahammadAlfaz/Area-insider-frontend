import { Link } from 'react-router-dom'

const AreaCard = ({ area }) => {
  const renderStars = (rating) => {
    const stars = Math.round(rating || 0)
    return '★'.repeat(stars) + '☆'.repeat(5 - stars)
  }

  return (
    <Link to={`/area/${area.id}`}
      className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all duration-300">

      {/* Image */}
      <div className="relative h-40 bg-gradient-to-br from-blue-100 to-indigo-100 overflow-hidden">
        {area.imageUrl ? (
          <img src={area.imageUrl} alt={area.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-5xl opacity-50">🏘️</span>
          </div>
        )}
        {area.averageRating > 0 && (
          <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg shadow-sm">
            <span className="text-yellow-500 text-xs font-bold">★ {area.averageRating?.toFixed(1)}</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <h3 className="font-bold text-gray-800 group-hover:text-blue-600 transition">{area.name}</h3>
        <p className="text-sm text-gray-500 mt-0.5">{area.city}, {area.state}</p>

        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
          <div className="flex items-center gap-3 text-xs text-gray-400">
            {area.totalReviews > 0 && (
              <span className="flex items-center gap-1">
                ⭐ {area.totalReviews} reviews
              </span>
            )}
            {area.totalComplaints > 0 && (
              <span className="flex items-center gap-1">
                📢 {area.totalComplaints}
              </span>
            )}
          </div>
          <span className="text-xs font-semibold text-blue-600 opacity-0 group-hover:opacity-100 transition">
            View →
          </span>
        </div>
      </div>
    </Link>
  )
}

export default AreaCard