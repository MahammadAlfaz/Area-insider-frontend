import React, { useState } from 'react'

const UpvoteButton = ({ 
  upvotes = 0, 
  isUpvoted = false, 
  onUpvote, 
  disabled = false 
}) => {
  const [animating, setAnimating] = useState(false)
  const [count, setCount] = useState(upvotes)
  const [voted, setVoted] = useState(isUpvoted)
  const [particles, setParticles] = useState([])

  const handleClick = async () => {
    if (disabled) return

    // Trigger animation
    setAnimating(true)

    // Toggle vote
    const newVoted = !voted
    setVoted(newVoted)
    setCount(prev => newVoted ? prev + 1 : prev - 1)

    // Spawn particles on upvote
    if (newVoted) {
      spawnParticles()
    }

    // Call parent handler
    try {
      if (onUpvote) {
        await onUpvote()
      }
    } catch (err) {
      // Revert on error
      setVoted(!newVoted)
      setCount(prev => newVoted ? prev - 1 : prev + 1)
    }

    // Remove animation class
    setTimeout(() => setAnimating(false), 600)
  }

  const spawnParticles = () => {
    const newParticles = Array.from({ length: 6 }, (_, i) => ({
      id: Date.now() + i,
      angle: (360 / 6) * i + Math.random() * 30,
    }))
    setParticles(newParticles)

    // Remove particles after animation
    setTimeout(() => setParticles([]), 800)
  }

  return (
    <div className="relative inline-flex items-center">
      {/* Particles */}
      {particles.map(particle => (
        <span
          key={particle.id}
          className="absolute pointer-events-none"
          style={{
            left: '50%',
            top: '50%',
            animation: 'particle-burst 0.6s ease-out forwards',
            transform: `rotate(${particle.angle}deg)`,
          }}
        >
          <span
            className="block w-1.5 h-1.5 rounded-full bg-orange-500"
            style={{
              animation: 'particle-fade 0.6s ease-out forwards',
            }}
          />
        </span>
      ))}

      {/* Upvote Button */}
      <button
        onClick={handleClick}
        disabled={disabled}
        className={`
          group relative flex items-center gap-1.5 px-3 py-1.5 rounded-full
          transition-all duration-200 ease-out
          border-2 select-none
          ${voted
            ? 'bg-orange-50 border-orange-400 text-orange-600'
            : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300 hover:text-gray-700'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          ${animating ? 'scale-95' : 'hover:scale-105 active:scale-95'}
        `}
      >
        {/* Arrow Icon */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={`
            w-5 h-5 transition-all duration-300 ease-out
            ${animating && voted ? 'upvote-bounce' : ''}
            ${voted
              ? 'text-orange-500 fill-orange-500 drop-shadow-sm'
              : 'text-gray-400 group-hover:text-gray-600'
            }
          `}
          stroke="currentColor"
          strokeWidth={voted ? 0 : 2}
        >
          {voted ? (
            // Filled arrow (upvoted)
            <path d="M12 4L3 15h6v5h6v-5h6L12 4z" fill="currentColor" />
          ) : (
            // Outline arrow (not upvoted)
            <path
              d="M12 4L3 15h6v5h6v-5h6L12 4z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </svg>

        {/* Count */}
        <span
          className={`
            text-sm font-bold transition-all duration-300
            ${animating ? 'count-pop' : ''}
            ${voted ? 'text-orange-600' : 'text-gray-500'}
          `}
        >
          {count}
        </span>

        {/* Ripple effect on click */}
        {animating && voted && (
          <span className="absolute inset-0 rounded-full animate-ping-once bg-orange-400 opacity-20" />
        )}
      </button>

      {/* Inline styles for animations */}
      <style>{`
        @keyframes upvote-bounce {
          0% { transform: scale(1) translateY(0); }
          20% { transform: scale(1.3) translateY(-6px); }
          40% { transform: scale(0.9) translateY(2px); }
          60% { transform: scale(1.1) translateY(-2px); }
          80% { transform: scale(0.95) translateY(1px); }
          100% { transform: scale(1) translateY(0); }
        }

        .upvote-bounce {
          animation: upvote-bounce 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }

        @keyframes count-pop {
          0% { transform: scale(1); }
          30% { transform: scale(1.4); }
          60% { transform: scale(0.9); }
          100% { transform: scale(1); }
        }

        .count-pop {
          animation: count-pop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }

        @keyframes particle-burst {
          0% { transform: rotate(var(--angle, 0deg)) translateX(0); opacity: 1; }
          100% { transform: rotate(var(--angle, 0deg)) translateX(20px); opacity: 0; }
        }

        @keyframes particle-fade {
          0% { transform: scale(1); opacity: 1; }
          100% { transform: scale(0); opacity: 0; }
        }

        @keyframes ping-once {
          0% { transform: scale(1); opacity: 0.3; }
          100% { transform: scale(2); opacity: 0; }
        }

        .animate-ping-once {
          animation: ping-once 0.5s cubic-bezier(0, 0, 0.2, 1) forwards;
        }
      `}</style>
    </div>
  )
}

export default UpvoteButton