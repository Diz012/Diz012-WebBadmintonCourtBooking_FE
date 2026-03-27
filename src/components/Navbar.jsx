import { Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, User, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <nav className="sticky top-0 z-50 glass border-b border-white/10">
            <div className="max-w-7xl mx-auto flex justify-between items-center px-6 py-4">
                <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-transparent">
                    WebBCB
                </Link>

                {/* Desktop Menu */}
                <div className="hidden md:flex items-center gap-8">
                    <Link to="/" className="hover:text-primary transition-colors">Sân bãi</Link>
                    {user && <Link to="/my-bookings" className="hover:text-primary transition-colors">Lịch sử</Link>}
                    {user ? (
                        <>
                            {user && (user.role === 'Owner') && (
                                <Link
                                    to={"/owner/dashboard"}
                                    className="flex items-center gap-2 hover:text-primary transition-colors"
                                >
                                    <LayoutDashboard size={18} /> Quản lý sân
                                </Link>
                            )}
                            {user && (user.role === 'Admin') && (
                                <Link
                                    to={"/admin"}
                                    className="flex items-center gap-2 hover:text-red-500 transition-colors"
                                >
                                    <LayoutDashboard size={18} /> Quản trị viên
                                </Link>
                            )}
                            <div className="flex items-center gap-4 pl-4 border-l border-white/10">
                                <span className="text-sm text-gray-400 flex items-center gap-2">
                                    <User size={16} /> {user.email}
                                </span>
                                <button onClick={handleLogout} className="text-red-400 hover:text-red-300 transition-colors">
                                    <LogOut size={18} />
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="flex items-center gap-4">
                            <Link to="/login" className="px-4 py-2 hover:text-primary transition-colors">Đăng nhập</Link>
                            <Link to="/register" className="px-4 py-2 bg-primary text-black rounded-lg font-semibold hover:bg-primary-dark transition-all">
                                Đăng ký
                            </Link>
                        </div>
                    )}
                </div>

                {/* Mobile Toggle */}
                <button className="md:hidden" onClick={() => setIsOpen(!isOpen)}>
                    {isOpen ? <X /> : <Menu />}
                </button>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="md:hidden absolute top-full left-0 w-full glass border-b border-white/10 p-6 flex flex-col gap-4"
                    >
                        <Link to="/" onClick={() => setIsOpen(false)}>Sân bãi</Link>
                        {user && <Link to="/my-bookings" onClick={() => setIsOpen(false)}>Lịch sử đặt sân</Link>}
                        {user ? (
                            <>
                                {user && (user.role === 'Owner' || user.role === 'Admin') && (
                                    <Link to={user.role === 'Owner' ? "/owner/dashboard" : "/admin"} onClick={() => setIsOpen(false)}>Dashboard</Link>
                                )}
                                <button onClick={handleLogout} className="text-left text-red-400">Đăng xuất</button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" onClick={() => setIsOpen(false)}>Đăng nhập</Link>
                                <Link to="/register" onClick={() => setIsOpen(false)} className="text-primary font-bold">Đăng ký</Link>
                            </>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};

export default Navbar;
