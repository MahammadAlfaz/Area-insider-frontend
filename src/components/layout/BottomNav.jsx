import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const BottomNav = () => {
  const location = useLocation()
  const { isAuthenticated } = useAuth()

  const isActive = (path) => location.pathname === path

  const navItems = [
    { path: '/', label: 'Home', icon: '🏠' },
    { path: '/search', label: 'Search', icon: '🔍' },
    ...(isAuthenticated ? [
      { path: '/profile', label: 'Profile', icon: '👤' },
    ] : [
      { path: '/login', label: 'Login', icon: '🔑' },
    ]),
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-t border-gray-200/50 sm:hidden">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map(item => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition ${
              isActive(item.path)
                ? 'text-blue-600'
                : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span className="text-[10px] font-semibold">{item.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  )
}

export default BottomNav