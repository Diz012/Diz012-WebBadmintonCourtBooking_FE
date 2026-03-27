import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Wallet, CreditCard, ChevronRight, Loader2, Info, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

const PaymentPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isPaying, setIsPaying] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    useEffect(() => {
        const fetchBooking = async () => {
            try {
                const { data } = await api.get(`/Bookings/${id}`);
                setBooking(data);
                if (data.paymentStatus === 'Paid') {
                    setIsSuccess(true);
                }
            } catch (error) {
                toast.error('Không tìm thấy thông tin đặt sân.');
                navigate('/');
            } finally {
                setLoading(false);
            }
        };
        fetchBooking();
    }, [id, navigate]);

    const handlePay = async () => {
        setIsPaying(true);
        try {
            // Simulated delay for payment processing
            await new Promise(resolve => setTimeout(resolve, 2000));
            await api.post(`/Bookings/${id}/pay`);
            toast.success('Thanh toán thành công!');
            setIsSuccess(true);
        } catch (error) {
            toast.error(error.response?.data || 'Có lỗi xảy ra khi thanh toán.');
        } finally {
            setIsPaying(false);
        }
    };

    if (loading) return (
        <div className="flex flex-col h-[70vh] items-center justify-center gap-4">
            <Loader2 className="animate-spin text-primary" size={48} />
            <p className="text-gray-500 animate-pulse">Đang tải thông tin thanh toán...</p>
        </div>
    );

    if (isSuccess) return (
        <div className="min-h-[70vh] flex items-center justify-center p-6">
            <div className="glass p-12 rounded-[3rem] max-w-lg w-full text-center space-y-6 animate-in zoom-in duration-500">
                <div className="w-24 h-24 bg-primary/20 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 size={48} />
                </div>
                <h1 className="text-3xl font-black">Thanh Toán Thành Công</h1>
                <p className="text-gray-400 leading-relaxed">
                    Cảm ơn bạn đã đặt sân. Giao dịch của bạn đã được xác nhận và hoá đơn đã được lưu trữ.
                </p>
                <div className="pt-6 border-t border-white/10 flex flex-col gap-4">
                    <button
                        onClick={() => navigate('/my-bookings')}
                        className="w-full py-4 bg-primary text-black font-bold rounded-2xl hover:bg-primary-dark transition-all"
                    >
                        Xem Lịch Đặt Của Tôi
                    </button>
                    <button
                        onClick={() => navigate('/')}
                        className="w-full py-4 bg-white/5 text-white font-bold rounded-2xl hover:bg-white/10 transition-all border border-white/10"
                    >
                        Về Trang Chủ
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto p-6 md:p-12 animate-in fade-in duration-500 mt-6">
            <div className="flex items-center gap-4 mb-10">
                <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-white transition-colors">Trở lại</button>
                <ChevronRight className="text-gray-600" size={16} />
                <span className="font-bold">Thanh Toán</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
                {/* Order Summary */}
                <div className="md:col-span-5 space-y-6">
                    <div className="glass p-8 rounded-[2rem] border-white/10 space-y-6">
                        <h3 className="text-xl font-black border-b border-white/10 pb-4">Tóm Tắt Đơn</h3>

                        <div className="space-y-4">
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-400">Mã đơn</span>
                                <span className="font-bold">#{booking?.bookingID?.toString().padStart(5, '0')}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-400">Ngày chơi</span>
                                <span className="font-bold">{new Date(booking?.playDate).toLocaleDateString('vi-VN')}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-400">Thời lượng</span>
                                <span className="font-bold">{booking?.totalHours} giờ</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-400">Cơ sở / Sân</span>
                                <span className="font-bold text-right max-w-[150px] truncate">{booking?.court?.courtName}</span>
                            </div>
                        </div>

                        <div className="pt-6 border-t border-white/10">
                            <div className="flex justify-between items-end">
                                <span className="text-gray-400">Tổng cộng</span>
                                <span className="text-3xl font-black text-primary">
                                    {booking?.totalPrice?.toLocaleString()} <span className="text-lg">đ</span>
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="p-4 bg-primary/10 border border-primary/20 rounded-2xl flex gap-3 text-primary text-sm leading-relaxed">
                        <Info className="flex-shrink-0 mt-0.5" size={18} />
                        <p>Vui lòng thanh toán trong vòng 15 phút để giữ chỗ. Quá thời gian hệ thống sẽ tự động hủy đơn đặt của bạn.</p>
                    </div>
                </div>

                {/* Payment Form (Mock) */}
                <div className="md:col-span-7">
                    <div className="glass p-8 rounded-[2rem] border-white/10 space-y-8 h-full">
                        <h2 className="text-2xl font-black flex items-center gap-3">
                            <CreditCard className="text-primary" size={28} /> Nhập thông tin thanh toán (Giả Lập)
                        </h2>

                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-gray-400">Tên in trên thẻ</label>
                                <input
                                    type="text"
                                    defaultValue={JSON.parse(localStorage.getItem('user') || '{}')?.fullName || "NGUYEN VAN A"}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors text-white uppercase"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-gray-400">Số thẻ</label>
                                <input
                                    type="text"
                                    defaultValue="4502 1109 0300 0000"
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors text-white font-mono tracking-widest"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-gray-400">Ngày hết hạn</label>
                                    <input
                                        type="text"
                                        defaultValue="12/28"
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors text-white"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-gray-400">Mã CVV</label>
                                    <input
                                        type="password"
                                        defaultValue="123"
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors text-white font-mono"
                                    />
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={handlePay}
                            disabled={isPaying || isSuccess}
                            className="w-full py-5 bg-primary text-black font-black rounded-2xl hover:bg-primary-dark transition-all flex items-center justify-center gap-3 disabled:opacity-50 mt-8"
                        >
                            {isPaying ? (
                                <>
                                    <Loader2 className="animate-spin" size={20} />
                                    <span>Đang xử lý giao dịch...</span>
                                </>
                            ) : (
                                <>
                                    <Wallet size={20} />
                                    <span>Thanh Toán Mẫu {booking?.totalPrice?.toLocaleString()} đ</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentPage;
