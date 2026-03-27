import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import ErrorBoundary from './components/ErrorBoundary'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import FacilityDetail from './pages/FacilityDetail'
import Dashboard from './pages/Dashboard'
import MyBookings from './pages/MyBookings';
import BookingDetail from './pages/BookingDetail';
import PaymentPage from './pages/PaymentPage';
import AdminDashboard from './pages/admin/AdminDashboard';

function App() {
    return (
        <div className="min-h-screen bg-[#0B0B0B] text-white selection:bg-primary selection:text-black">
            <Navbar />
            <main className="max-w-7xl mx-auto">
                <ErrorBoundary>
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/facility/:id" element={<FacilityDetail />} />
                        <Route path="/payment/:id" element={<PaymentPage />} />
                        <Route path="/my-bookings" element={<MyBookings />} />
                        <Route path="/booking/:id" element={<BookingDetail />} />
                        <Route path="/owner/dashboard" element={<Dashboard />} />
                        <Route path="/admin" element={<AdminDashboard />} />
                    </Routes>
                </ErrorBoundary>
            </main>
        </div>
    )
}

export default App;
