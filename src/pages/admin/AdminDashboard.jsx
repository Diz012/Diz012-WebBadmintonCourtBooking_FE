import { useState } from 'react';
import UserManagement from './UserManagement';
import ReviewModeration from './ReviewModeration';
import { ShieldCheck, Users, MessageSquare } from 'lucide-react';
import { Navigate } from 'react-router-dom';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('users');

    const userInfo = JSON.parse(localStorage.getItem('user') || '{}');
    if (userInfo.role !== 'Admin') {
        return <Navigate to="/" replace />;
    }

    return (
        <div className="min-h-screen bg-black text-white relative flex flex-col">
            <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none"></div>
            <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-black to-black pointer-events-none"></div>

            <main className="flex-grow container mx-auto px-4 py-8 relative z-10 animate-in fade-in duration-500">
                <div className="flex items-center gap-3 mb-8">
                    <ShieldCheck className="text-red-500" size={32} />
                    <h1 className="text-3xl md:text-4xl font-black">Bảng Điều Khiển <span className="text-red-500">Quản Trị Viên</span></h1>
                </div>

                <div className="flex gap-4 border-b border-white/10 pb-4 mb-4 overflow-x-auto hide-scrollbar">
                    <button
                        onClick={() => setActiveTab('users')}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all whitespace-nowrap ${activeTab === 'users' ? 'bg-primary text-black' : 'glass hover:bg-white/10 text-gray-300'
                            }`}
                    >
                        <Users size={18} /> Quản Lý Người Dùng
                    </button>
                    <button
                        onClick={() => setActiveTab('reviews')}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all whitespace-nowrap ${activeTab === 'reviews' ? 'bg-primary text-black' : 'glass hover:bg-white/10 text-gray-300'
                            }`}
                    >
                        <MessageSquare size={18} /> Kiểm Duyệt Bình Luận
                    </button>
                </div>

                <div className="animate-in slide-in-from-bottom-4 duration-500">
                    {activeTab === 'users' && <UserManagement />}
                    {activeTab === 'reviews' && <ReviewModeration />}
                </div>
            </main>
        </div>
    );
};

export default AdminDashboard;
