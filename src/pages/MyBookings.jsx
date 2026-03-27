import { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, CheckCircle2, XCircle, Clock4, ChevronRight } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBookings = async () => {
            try {
                const { data } = await api.get('/Bookings/my');
                setBookings(data);
            } catch (error) {
                console.error('Failed to fetch bookings:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchBookings();
    }, []);

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Confirmed': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20 shadow-[0_0_15px_rgba(52,211,153,0.1)]';
            case 'Cancelled': return 'text-rose-400 bg-rose-400/10 border-rose-400/20 shadow-[0_0_15px_rgba(251,113,133,0.1)]';
            case 'Completed': return 'text-sky-400 bg-sky-400/10 border-sky-400/20 shadow-[0_0_15px_rgba(56,189,248,0.1)]';
            default: return 'text-amber-400 bg-amber-400/10 border-amber-400/20 shadow-[0_0_15px_rgba(251,191,36,0.1)]';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Confirmed': return <CheckCircle2 size={16} />;
            case 'Cancelled': return <XCircle size={16} />;
            case 'Completed': return <CheckCircle2 size={16} />;
            default: return <Clock4 size={16} />;
        }
    };

    if (loading) return <div className="p-12 text-center text-primary animate-pulse">Đang tải lịch sử đặt sân...</div>;

    return (
        <div className="max-w-4xl mx-auto p-6 md:p-12 space-y-8 animate-in fade-in duration-500">
            <div>
                <h1 className="text-3xl font-bold">Lịch sử đặt sân</h1>
                <p className="text-gray-400">Xem và quản lý các trận đấu của bạn.</p>
            </div>

            {bookings.length === 0 ? (
                <div className="glass p-12 rounded-3xl border-white/10 text-center space-y-4">
                    <Calendar className="mx-auto text-gray-600" size={48} />
                    <p className="text-gray-400">Bạn chưa có lịch đặt sân nào.</p>
                    <button onClick={() => window.location.href = '/'} className="text-primary hover:underline">Đặt sân ngay</button>
                </div>
            ) : (
                <div className="space-y-4">
                    {bookings.filter(b => b.bookingStatus !== 'Cancelled').map((booking) => (
                        <div key={booking.bookingID} className="bg-white/5 border border-white/10 rounded-3xl p-6 flex flex-wrap md:flex-nowrap items-center gap-6 hover:bg-white/10 transition-all group backdrop-blur-sm">
                            <div className="w-full md:w-32 aspect-video md:aspect-square rounded-xl overflow-hidden bg-white/5 flex-shrink-0">
                                <img
                                    src={booking.court?.imageUrl || 'https://images.unsplash.com/photo-1626225967045-97aabc84662c?q=80&w=400&auto=format&fit=crop'}
                                    alt={booking.court?.courtName}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                />
                            </div>

                            <div className="flex-grow space-y-2">
                                <div className="flex justify-between items-start">
                                    <h3 className="text-xl font-bold group-hover:text-primary transition-colors">
                                        {booking.court?.courtName || 'Court'}
                                    </h3>
                                    <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${getStatusStyle(booking.bookingStatus)}`}>
                                        {getStatusIcon(booking.bookingStatus)}
                                        {booking.bookingStatus}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-400">
                                    <div className="flex items-center gap-2">
                                        <Calendar size={16} className="text-primary" />
                                        {new Date(booking.playDate).toLocaleDateString('vi-VN')}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Clock size={16} className="text-primary" />
                                        {booking.totalHours} giờ
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <MapPin size={16} className="text-primary" />
                                        Sân {booking.courtID}
                                    </div>
                                </div>
                            </div>

                            <div className="w-full md:w-auto pt-4 md:pt-0 border-t md:border-t-0 md:border-l border-white/10 md:pl-6 text-right space-y-1">
                                <p className="text-xs text-gray-500">Tổng cộng</p>
                                <p className="text-xl font-black text-white">{booking.totalPrice.toLocaleString()}đ</p>
                                <div className="flex flex-col gap-2">
                                    <Link
                                        to={`/booking/${booking.bookingID}`}
                                        className="text-xs text-primary hover:underline flex items-center gap-1 justify-end ml-auto"
                                    >
                                        Chi tiết <ChevronRight size={14} />
                                    </Link>
                                    {(booking.bookingStatus === 'Pending' || booking.bookingStatus === 'Confirmed') && (
                                        <button
                                            onClick={async (e) => {
                                                e.preventDefault();
                                                if (window.confirm('Bạn có chắc chắn muốn hủy đơn đặt sân này không?')) {
                                                    try {
                                                        await api.post(`/Bookings/${booking.bookingID}/cancel`);
                                                        toast.success('Đã hủy đơn đặt sân thành công.');
                                                        // Refresh list
                                                        const { data } = await api.get('/Bookings/my');
                                                        setBookings(data);
                                                    } catch (error) {
                                                        toast.error('Không thể hủy đơn. Vui lòng thử lại.');
                                                    }
                                                }
                                            }}
                                            className="text-[10px] text-red-500 hover:text-red-400 font-bold uppercase tracking-wider text-right"
                                        >
                                            Hủy đặt
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyBookings;
