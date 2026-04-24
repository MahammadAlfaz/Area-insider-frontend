import { useState } from 'react'

const StarRating = ({ rating = 0, maxRating = 5, readOnly = false, onChange, size = 'md' }) => {
  const [hoverRating, setHoverRating] = useState(0)

  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' }

  return (
    <div className="flex items-center gap-1">
      {[...Array(maxRating)].map((_, index) => {
        const starValue = index + 1
        const isFilled = starValue <= (hoverRating || rating)

        return (
          <button
            key={index}
            type="button"
            className={`${readOnly ? 'cursor-default' : 'cursor-pointer'} focus:outline-none`}
            onClick={() => !readOnly && onChange && onChange(starValue)}
            onMouseEnter={() => !readOnly && setHoverRating(starValue)}
            onMouseLeave={() => !readOnly && setHoverRating(0)}
            disabled={readOnly}
          >
            <svg
              className={`${sizes[size]} ${isFilled ? 'text-yellow-400' : 'text-gray-300'}`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          </button>
        )
      })}
      {rating > 0 && <span className="ml-2 text-sm text-gray-600">{rating}/5</span>}
    </div>
  )
}

export default StarRating