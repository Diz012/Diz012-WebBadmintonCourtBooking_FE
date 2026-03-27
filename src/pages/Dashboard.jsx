import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Plus, Users, Calendar, TrendingUp, Edit2, Trash2, ChevronRight, LayoutGrid, BarChart3 } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';
import FacilityModal from '../components/FacilityModal';
import CourtModal from '../components/CourtModal';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const mockRevenueData = [
    { Date: 'Tuần 1', Amount: 4000000 },
    { Date: 'Tuần 2', Amount: 3000000 },
    { Date: 'Tuần 3', Amount: 5000000 },
    { Date: 'Tuần 4', Amount: 4500000 },
];

const Dashboard = () => {
    const userInfo = JSON.parse(localStorage.getItem('user') || '{}');
    if (userInfo.role !== 'Owner') {
        return <Navigate to="/" replace />;
    }

    const [facilities, setFacilities] = useState([]);
    const [stats, setStats] = useState({ bookings: 0, revenue: 0, courts: 0 });
    const [loading, setLoading] = useState(true);

    // UI State
    const [isFacilityModalOpen, setIsFacilityModalOpen] = useState(false);
    const [isCourtModalOpen, setIsCourtModalOpen] = useState(false);
    const [editingFacility, setEditingFacility] = useState(null);
    const [editingCourt, setEditingCourt] = useState(null);
    const [selectedFacilityID, setSelectedFacilityID] = useState(null);

    const fetchDashboardData = async () => {
        try {
            const [facRes, statsRes] = await Promise.all([
                api.get('/Facilities/my'),
                api.get('/Facilities/stats')
            ]);
            setFacilities(facRes.data);
            setStats({
                bookings: statsRes.data?.totalBookings || 0,
                revenue: statsRes.data?.totalRevenue || 0,
                courts: statsRes.data?.totalCourts || 0,
                revenueHistory: statsRes.data?.revenueHistory || []
            });
        } catch (error) { }
        finally { setLoading(false); }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const handleSaveFacility = async (data) => {
        try {
            if (editingFacility) {
                await api.put(`/Facilities/${editingFacility.facilityID}`, data);
                toast.success('Cập nhật cơ sở thành công!');
            } else {
                await api.post('/Facilities', { ...data, facilityID: 'FAC' + Math.floor(Math.random() * 1000) });
                toast.success('Thêm cơ sở mới thành công!');
            }
            setIsFacilityModalOpen(false);
            fetchDashboardData();
        } catch (error) { }
    };

    const handleDeleteFacility = async (id) => {
        if (!window.confirm('Bạn có chắc chắn muốn xóa cơ sở này? Tất cả sân thuộc cơ sở cũng sẽ bị xóa.')) return;
        try {
            await api.delete(`/Facilities/${id}`);
            toast.success('Đã xóa cơ sở.');
            fetchDashboardData();
        } catch (error) { }
    };

    const handleSaveCourt = async (data) => {
        try {
            if (editingCourt) {
                await api.put(`/Courts/${editingCourt.courtID}`, data);
                toast.success('Cập nhật sân thành công!');
            } else {
                await api.post('/Courts', data);
                toast.success('Thêm sân mới thành công!');
            }
            setIsCourtModalOpen(false);
            fetchDashboardData();
        } catch (error) { }
    };

    const handleDeleteCourt = async (id) => {
        if (!window.confirm('Bạn có chắc chắn muốn xóa sân này?')) return;
        try {
            await api.delete(`/Courts/${id}`);
            toast.success('Đã xóa sân.');
            fetchDashboardData();
        } catch (error) { }
    };

    if (loading) return <div className="p-12 text-center text-primary animate-pulse">Đang tải dữ liệu...</div>;

    return (
        <div className="p-6 md:p-12 space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Tổng quan</h1>
                    <p className="text-gray-400">Quản lý cơ sở và doanh thu của bạn.</p>
                </div>
                <button
                    onClick={() => { setEditingFacility(null); setIsFacilityModalOpen(true); }}
                    className="bg-primary text-black font-bold px-5 py-2.5 rounded-xl flex items-center gap-2 hover:bg-primary-dark hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/20"
                >
                    <Plus size={18} /> Thêm Cơ Sở
                </button>
            </div>

            {/* Stats Cards (remain same) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass p-6 rounded-3xl border-white/10 space-y-4 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                        <TrendingUp size={80} />
                    </div>
                    <p className="text-gray-400 font-medium">Doanh thu tháng này</p>
                    <h2 className="text-3xl font-black text-primary">{stats.revenue.toLocaleString()}đ</h2>
                </div>

                <div className="glass p-6 rounded-3xl border-white/10 space-y-4 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Calendar size={80} />
                    </div>
                    <p className="text-gray-400 font-medium">Lượt đặt sân</p>
                    <h2 className="text-3xl font-black">{stats.bookings}</h2>
                </div>

                <div className="glass p-6 rounded-3xl border-white/10 space-y-4 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Users size={80} />
                    </div>
                    <p className="text-gray-400 font-medium">Số sân đang quản lý</p>
                    <h2 className="text-3xl font-black">{stats.courts}</h2>
                </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 gap-6">
                <div className="glass p-6 rounded-3xl border-white/10 space-y-6">
                    <div className="flex justify-between items-center">
                        <h3 className="font-bold text-lg flex items-center gap-2">
                            <BarChart3 size={20} className="text-primary" /> Phân tích doanh thu
                        </h3>
                        <select className="bg-white/5 border border-white/10 rounded-lg px-3 py-1 text-xs outline-none">
                            <option>30 ngày qua</option>
                            <option>6 tháng qua</option>
                        </select>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={stats.revenueHistory?.length > 0 ? stats.revenueHistory : mockRevenueData}>
                                <defs>
                                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#31E1F7" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#31E1F7" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                                <XAxis dataKey="Date" axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontSize: 12 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontSize: 12 }} tickFormatter={(val) => `${val / 1000000} M`} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                                    itemStyle={{ color: '#31E1F7' }}
                                />
                                <Area type="monotone" dataKey="Amount" stroke="#31E1F7" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Facilities & Courts Management */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <div className="glass rounded-[2rem] border-white/10 overflow-hidden">
                        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
                            <h3 className="font-bold text-lg flex items-center gap-2"><LayoutGrid size={20} className="text-primary" /> Cơ sở của bạn</h3>
                        </div>
                        <div className="p-0 overflow-x-auto">
                            {facilities.length === 0 ? (
                                <div className="p-12 text-center text-gray-500 italic">Bạn chưa có cơ sở nào. Hãy thêm mới!</div>
                            ) : (
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="text-gray-500 text-xs uppercase tracking-wider border-b border-white/5 bg-white/5">
                                            <th className="p-4 font-semibold">Tên & Địa chỉ</th>
                                            <th className="p-4 font-semibold">Quy mô</th>
                                            <th className="p-4 font-semibold text-right">Thao tác</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5 text-sm">
                                        {facilities.map(fac => (
                                            <tr key={fac.facilityID}
                                                className={`hover:bg-white/5 transition-colors group cursor-pointer ${selectedFacilityID === fac.facilityID ? 'bg-primary/5' : ''}`}
                                                onClick={() => setSelectedFacilityID(fac.facilityID)}
                                            >
                                                <td className="p-4">
                                                    <div className="font-bold group-hover:text-primary transition-colors">{fac.name}</div>
                                                    <div className="text-xs text-gray-400 truncate max-w-[250px]">{fac.address}</div>
                                                </td>
                                                <td className="p-4 text-gray-300 font-medium">{fac.courts?.length || 0} sân</td>
                                                <td className="p-4 text-right">
                                                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); setEditingFacility(fac); setIsFacilityModalOpen(true); }}
                                                            className="p-2 hover:bg-blue-400/20 text-blue-400 rounded-lg transition-colors"
                                                            title="Sửa cơ sở"
                                                        >
                                                            <Edit2 size={16} />
                                                        </button>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); handleDeleteFacility(fac.facilityID); }}
                                                            className="p-2 hover:bg-red-400/20 text-red-400 rounded-lg transition-colors"
                                                            title="Xóa cơ sở"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                        <button className="p-2 hover:bg-primary/20 text-primary rounded-lg transition-colors">
                                                            <ChevronRight size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>

                {/* Courts Management Panel */}
                <div className="space-y-6">
                    <div className="glass rounded-[2rem] border-white/10 overflow-hidden flex flex-col h-full min-h-[400px]">
                        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
                            <h3 className="font-bold text-lg">Quản lý Sân</h3>
                            {selectedFacilityID && (
                                <button
                                    onClick={() => { setEditingCourt(null); setIsCourtModalOpen(true); }}
                                    className="p-1.5 bg-primary text-black rounded-full hover:bg-primary-dark transition-colors"
                                >
                                    <Plus size={18} />
                                </button>
                            )}
                        </div>
                        <div className="p-4 flex-grow">
                            {!selectedFacilityID ? (
                                <div className="h-full flex flex-col items-center justify-center text-center text-gray-500 p-6 space-y-4">
                                    <LayoutGrid size={48} className="opacity-20" />
                                    <p className="text-sm">Chọn một cơ sở bên trái để bắt đầu quản lý các sân.</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {facilities.find(f => f.facilityID === selectedFacilityID)?.courts?.map(court => (
                                        <div key={court.courtID} className="glass bg-white/5 p-4 rounded-2xl border-white/5 flex justify-between items-center group">
                                            <div>
                                                <div className="font-bold text-sm">{court.courtName}</div>
                                                <div className="text-xs text-primary">{court.hourlyRate.toLocaleString()}đ/giờ</div>
                                            </div>
                                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => { setEditingCourt(court); setIsCourtModalOpen(true); }}
                                                    className="p-1.5 hover:bg-white/10 text-gray-400 hover:text-white rounded-lg transition-colors"
                                                >
                                                    <Edit2 size={14} />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteCourt(court.courtID)}
                                                    className="p-1.5 hover:bg-red-400/10 text-red-400/60 hover:text-red-400 rounded-lg transition-colors"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                    {(!facilities.find(f => f.facilityID === selectedFacilityID)?.courts?.length) && (
                                        <div className="text-center text-gray-500 text-xs py-12">Chưa có sân nào. Nhấn "+" để thêm.</div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modals */}
            <FacilityModal
                isOpen={isFacilityModalOpen}
                onClose={() => setIsFacilityModalOpen(false)}
                onSave={handleSaveFacility}
                initialData={editingFacility}
            />
            <CourtModal
                isOpen={isCourtModalOpen}
                onClose={() => setIsCourtModalOpen(false)}
                onSave={handleSaveCourt}
                initialData={editingCourt}
                facilityID={selectedFacilityID}
            />
        </div>
    );
};

export default Dashboard;
