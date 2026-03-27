import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Calendar, Clock, MapPin, User, ChevronLeft,
    Download, ShieldCheck, QrCode, Loader2, Zap
} from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

const BookingDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isPaying, setIsPaying] = useState(false);

    const fetchBooking = async () => {
        try {
            const { data } = await api.get(`/Bookings/${id}`);
            setBooking(data);
        } catch (error) {
            toast.error('Không tìm thấy thông tin đặt sân.');
            navigate('/my-bookings');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBooking();
    }, [id, navigate]);

    const handlePayment = async () => {
        setIsPaying(true);
        try {
            await api.post(`/Bookings/${id}/pay`);
            toast.success('Thanh toán thành công! Trận đấu của bạn đã được xác nhận.');
            await fetchBooking(); // Refresh data
        } catch (error) {
            toast.error(error.response?.data || 'Thanh toán thất bại. Vui lòng thử lại.');
        } finally {
            setIsPaying(false);
        }
    };

    if (loading) return (
        <div className="flex flex-col h-[70vh] items-center justify-center gap-4">
            <Loader2 className="animate-spin text-primary" size={48} />
            <p className="text-gray-500 animate-pulse">Đang lấy thông tin vé...</p>
        </div>
    );

    if (!booking) return null;

    const statusColors = {
        'Pending': 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20',
        'Confirmed': 'text-green-500 bg-green-500/10 border-green-500/20',
        'Cancelled': 'text-red-500 bg-red-500/10 border-red-500/20',
        'Completed': 'text-primary bg-primary/10 border-primary/20'
    };

    return (
        <div className="p-6 md:p-12 max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group"
            >
                <ChevronLeft className="group-hover:-translate-x-1 transition-transform" /> Quay lại
            </button>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="space-y-1">
                    <h1 className="text-4xl font-black tracking-tight">Chi tiết đặt sân</h1>
                    <p className="text-gray-500 font-medium">Mã đặt sân: #{booking.bookingID.toString().padStart(5, '0')}</p>
                </div>
                <div className="flex gap-3">
                    <div className={`px-4 py-2 rounded-xl border text-sm font-bold ${statusColors[booking.bookingStatus] || statusColors.Pending}`}>
                        {booking.bookingStatus === 'Pending' ? 'Đang chờ' :
                            booking.bookingStatus === 'Confirmed' ? 'Đã xác nhận' :
                                booking.bookingStatus === 'Cancelled' ? 'Đã hủy' : 'Hoàn thành'}
                    </div>
                    {(booking.bookingStatus === 'Pending' || booking.bookingStatus === 'Confirmed') && (
                        <button
                            onClick={async () => {
                                if (window.confirm('Bạn có chắc chắn muốn hủy đơn đặt sân này không? Khung giờ này sẽ được mở lại cho người khác.')) {
                                    try {
                                        await api.post(`/Bookings/${id}/cancel`);
                                        toast.success('Đã hủy đơn đặt sân.');
                                        await fetchBooking(); // Refresh
                                    } catch (error) {
                                        toast.error('Lỗi khi hủy đơn.');
                                    }
                                }
                            }}
                            className="px-4 py-2 rounded-xl border border-red-500/20 bg-red-500/10 text-red-500 text-sm font-bold hover:bg-red-500/20 transition-all"
                        >
                            Hủy đặt sân
                        </button>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Ticket */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="glass rounded-[2.5rem] overflow-hidden border-white/5 shadow-2xl relative">
                        {/* Ticket Perforation Effect */}
                        <div className="absolute top-1/2 -left-3 w-6 h-6 bg-dark-950 rounded-full border border-white/5" />
                        <div className="absolute top-1/2 -right-3 w-6 h-6 bg-dark-950 rounded-full border border-white/5" />

                        <div className="p-8 md:p-12 space-y-12">
                            {/* Section 1: Facility & Court */}
                            <div className="flex flex-col md:flex-row gap-8 items-start">
                                {booking.court?.imageUrl && (
                                    <img
                                        src={booking.court.imageUrl}
                                        className="w-full md:w-32 h-32 object-cover rounded-3xl border border-white/10"
                                        alt={booking.court.courtName}
                                    />
                                )}
                                <div className="space-y-4">
                                    <h2 className="text-2xl font-bold">{booking.court?.courtName}</h2>
                                    <div className="space-y-2">
                                        <p className="flex items-center gap-2 text-gray-400 text-sm">
                                            <Zap size={16} className="text-primary" />
                                            {booking.court?.facility?.name}
                                        </p>
                                        <p className="flex items-start gap-2 text-gray-400 text-sm">
                                            <MapPin size={16} className="text-primary shrink-0 mt-0.5" />
                                            {booking.court?.facility?.address}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-8 border-t border-dashed border-white/10 pt-12">
                                <div className="space-y-1">
                                    <p className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Ngày chơi</p>
                                    <p className="font-bold flex items-center gap-2">
                                        <Calendar size={16} className="text-primary" />
                                        {new Date(booking.playDate).toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Tổng thời gian</p>
                                    <p className="font-bold flex items-center gap-2">
                                        <Clock size={16} className="text-primary" />
                                        {booking.totalHours} giờ
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-4 border-t border-dashed border-white/10 pt-12">
                                <p className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Thông tin người thuê</p>
                                <div className="bg-white/5 p-6 rounded-3xl border border-white/5 flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xl">
                                        {booking.user?.fullName?.[0]}
                                    </div>
                                    <div>
                                        <p className="font-bold">{booking.user?.fullName}</p>
                                        <p className="text-xs text-gray-400">{booking.user?.email}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white/5 p-8 flex flex-col md:flex-row justify-between items-center gap-6 border-t border-white/10">
                            <div>
                                <p className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1">Mã xác nhận</p>
                                <p className="text-2xl font-mono font-black tracking-[0.3em] text-primary">BCB-{booking.bookingID}X9</p>
                            </div>
                            <button className="flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl transition-all text-sm font-bold">
                                <Download size={18} /> Tải vé PDF
                            </button>
                        </div>
                    </div>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-8">
                    {/* Payment Card */}
                    <div className="glass p-8 rounded-[2.5rem] border-white/5 space-y-6">
                        <div className="flex justify-between items-center">
                            <h3 className="font-bold">Thanh toán</h3>
                            <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold uppercase ${booking.paymentStatus === 'Paid' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
                                {booking.paymentStatus === 'Paid' ? 'Đã trả' : 'Chưa trả'}
                            </span>
                        </div>
                        <div className="space-y-3 pt-4 border-t border-white/10">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-400">Đơn giá</span>
                                <span>{booking.court?.hourlyRate.toLocaleString()}đ/giờ</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-400">Sân</span>
                                <span>{booking.court?.courtName}</span>
                            </div>
                            <div className="flex justify-between text-lg font-black pt-4 border-t border-white/10 text-primary">
                                <span>Tổng cộng: {booking.totalPrice.toLocaleString()}đ</span>
                            </div>
                        </div>
                        {booking.bookingStatus !== 'Cancelled' && (
                            <button
                                onClick={handlePayment}
                                disabled={isPaying || booking.paymentStatus === 'Paid'}
                                className="w-full py-4 bg-primary text-black font-black rounded-2xl hover:bg-primary-dark transition-all shadow-[0_10px_30px_rgba(0,240,255,0.2)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isPaying ? (
                                    <>
                                        <Loader2 className="animate-spin" size={20} />
                                        Đang xử lý...
                                    </>
                                ) : booking.paymentStatus === 'Paid' ? (
                                    'Đã thanh toán'
                                ) : (
                                    'Thanh toán ngay'
                                )}
                            </button>
                        )}
                        {booking.bookingStatus === 'Cancelled' && (
                            <div className="w-full py-4 bg-red-500/10 border border-red-500/20 text-red-500 text-center font-black rounded-2xl">
                                Đơn đã bị hủy
                            </div>
                        )}
                    </div>

                    {/* QR Section */}
                    <div className="glass p-8 rounded-[2.5rem] border-white/5 flex flex-col items-center text-center space-y-4">
                        <div className="p-4 bg-white rounded-3xl shadow-2xl">
                            <QrCode size={120} className="text-black" />
                        </div>
                        <div className="space-y-2">
                            <p className="font-bold text-sm">Check-in nhanh</p>
                            <p className="text-xs text-gray-500 leading-relaxed px-4">
                                Đưa mã QR này cho nhân viên tại quầy để xác nhận nhận sân.
                            </p>
                        </div>
                    </div>

                    {/* Security Info */}
                    <div className="flex items-center gap-3 px-6 text-gray-500">
                        <ShieldCheck size={20} className="text-green-500" />
                        <span className="text-xs font-medium">Thông tin được bảo mật bởi Antigravity</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BookingDetail;
