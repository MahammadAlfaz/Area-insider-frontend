import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import BottomNav from './BottomNav'

const MainLayout = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20">
      <Navbar />
      <main className="pt-20 pb-24 sm:pb-8">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}

export default MainLayout