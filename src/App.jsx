import { Routes, Route } from 'react-router-dom'
import MainLayout from './components/layout/MainLayout'
import AuthLayout from './components/layout/AuthLayout'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Home from './pages/home/Home'
import Search from './pages/home/Search'
import AreaDetails from './pages/area/AreaDetails'
import AddReview from './pages/area/AddReview'
import AddComplaint from './pages/area/AddComplaint'
import AddListing from './pages/area/AddListing'
import Profile from './pages/profile/Profile'
import MyReviews from './pages/profile/MyReviews'
import MyComplaints from './pages/profile/MyComplaints'
import MyListings from './pages/profile/MyListings'
import NotFound from './pages/errors/NotFound'
import ProtectedRoute from './components/common/ProtectedRoute'
import AdminDashboard from './pages/admin/AdminDashboard'
import StaffDashboard from './pages/staff/StaffDashboard'

function App() {
  return (
    <Routes>
      {/* Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* Main Layout Routes */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/search" element={<Search />} />
        <Route path="/area/:areaId" element={<AreaDetails />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/area/:areaId/add-review" element={<AddReview />} />
          <Route path="/area/:areaId/add-complaint" element={<AddComplaint />} />
          <Route path="/area/:areaId/add-listing" element={<AddListing />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/my-reviews" element={<MyReviews />} />
          <Route path="/my-complaints" element={<MyComplaints />} />
          <Route path="/my-listings" element={<MyListings />} />
        </Route>
      </Route>

      {/* ✅ Admin — path: /admin/dashboard */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* ✅ Staff — path: /staff/dashboard */}
      <Route
        path="/staff/dashboard"
        element={
          <ProtectedRoute allowedRoles={['STAFF', 'ADMIN']}>
            <StaffDashboard />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App