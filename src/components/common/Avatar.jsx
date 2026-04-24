import { getInitials } from '../../utils/helpers'

const Avatar = ({ src, name, size = 'md', className = '', showBorder = false, status = null }) => {
  const sizes = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-lg',
    xl: 'w-20 h-20 text-2xl',
  }

  // Deterministic gradient based on name
  const gradients = [
    'from-blue-500 to-indigo-500',
    'from-emerald-500 to-teal-500',
    'from-orange-500 to-red-500',
    'from-purple-500 to-pink-500',
    'from-cyan-500 to-blue-500',
    'from-amber-500 to-orange-500',
    'from-rose-500 to-pink-500',
    'from-violet-500 to-purple-500',
  ]

  const colorIndex = name
    ? name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % gradients.length
    : 0

  const borderClass = showBorder ? 'ring-2 ring-white shadow-sm' : ''

  const statusColors = {
    online: 'bg-green-400',
    offline: 'bg-gray-300',
    busy: 'bg-red-400',
    away: 'bg-yellow-400',
  }

  const statusSizes = {
    xs: 'w-1.5 h-1.5',
    sm: 'w-2 h-2',
    md: 'w-2.5 h-2.5',
    lg: 'w-3 h-3',
    xl: 'w-4 h-4',
  }

  return (
    <div className="relative inline-flex flex-shrink-0">
      {src ? (
        <img
          src={src}
          alt={name || 'Avatar'}
          className={`${sizes[size]} rounded-2xl object-cover ${borderClass} ${className}`}
          onError={(e) => {
            // Fallback to initials if image fails to load
            e.target.style.display = 'none'
            e.target.nextSibling?.classList?.remove('hidden')
          }}
        />
      ) : null}

      {/* Initials Fallback (shown if no src OR if image fails) */}
      <div
        className={`
          ${src ? 'hidden' : ''}
          ${sizes[size]} 
          rounded-2xl 
          bg-gradient-to-br ${gradients[colorIndex]} 
          text-white font-bold 
          flex items-center justify-center 
          ${borderClass} 
          ${className}
        `}
      >
        {getInitials(name)}
      </div>

      {/* Status Indicator */}
      {status && statusColors[status] && (
        <span
          className={`
            absolute -bottom-0.5 -right-0.5 
            ${statusSizes[size]} 
            ${statusColors[status]} 
            rounded-full 
            ring-2 ring-white
          `}
        />
      )}
    </div>
  )
}

export default Avatar