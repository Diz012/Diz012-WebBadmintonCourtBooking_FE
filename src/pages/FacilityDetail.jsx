import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Clock, Calendar, Star, Info, ChevronRight, Loader2, MessageSquare, Send, Wallet } from 'lucide-react';
import api from '../services/api';
import DragBookingSelector from '../components/DragBookingSelector';
import toast from 'react-hot-toast';

const FacilityDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [facility, setFacility] = useState(null);
    const [courts, setCourts] = useState([]);
    const [selectedCourt, setSelectedCourt] = useState(null);
    const [loading, setLoading] = useState(true);
    const [bookingLoading, setBookingLoading] = useState(false);
    const [selectedSlots, setSelectedSlots] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [newRating, setNewRating] = useState(5);
    const [newComment, setNewComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const user = JSON.parse(localStorage.getItem('user') || 'null');

    const formatDateToYYYYMMDD = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const [selectedDate, setSelectedDate] = useState(formatDateToYYYYMMDD(new Date()));
    const [availableDates, setAvailableDates] = useState([]);

    const fetchFacility = async () => {
        try {
            const { data } = await api.get(`/Facilities/${id}`);
            setFacility(data);
            setCourts(data.courts || []);
            if (data.courts?.length > 0) {
                setSelectedCourt(data.courts[0]);
            }
        } catch (error) {
            toast.error('Không tìm thấy cơ sở.');
            navigate('/');
        } finally {
            setLoading(false);
        }
    };

    const fetchReviews = async () => {
        try {
            const { data } = await api.get(`/Reviews/facility/${id}`);
            setReviews(data);
        } catch (error) {
            console.error('Error fetching reviews:', error);
        }
    };

    useEffect(() => {
        // Generate next 30 days
        const dates = [];
        const today = new Date();
        for (let i = 0; i < 30; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() + i);
            dates.push(date);
        }
        setAvailableDates(dates);
        fetchFacility();
        fetchReviews();
    }, [id]);

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        if (!user) {
            toast.error('Vui lòng đăng nhập để đánh giá.');
            return;
        }
        setIsSubmitting(true);
        try {
            await api.post('/Reviews', {
                FacilityID: id,
                Rating: newRating,
                Comment: newComment
            });
            toast.success('Đã gửi đánh giá của bạn!');
            setNewComment('');
            fetchReviews();
        } catch (error) {
            toast.error('Lỗi khi gửi đánh giá.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleBooking = async () => {
        if (!selectedCourt) return;
        if (selectedSlots.length === 0) {
            toast.error('Vui lòng chọn khung giờ!');
            return;
        }
        if (!user) {
            toast.error('Vui lòng đăng nhập để đặt sân!');
            navigate('/login');
            return;
        }

        setBookingLoading(true);
        try {
            const response = await api.post('/Bookings', {
                courtID: selectedCourt.courtID,
                playDate: selectedDate,
                slotIDs: selectedSlots
            });
            toast.success('Đã tạo đơn đặt sân. Đang chuyển tới trang thanh toán...');

            // Redirect to payment page with the new booking ID
            const bookingId = response.data.bookingID || response.data.bookingId;
            navigate(`/payment/${bookingId}`);
        } catch (error) {
            toast.error('Đặt sân thất bại.');
        } finally {
            setBookingLoading(false);
        }
    };

    const formatVNWeekDay = (date) => {
        const days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
        return days[date.getDay()];
    };

    const filteredSlots = selectedCourt?.timeSlots?.filter(slot =>
        slot.slotDate.split('T')[0] === selectedDate
    ) || [];

    if (loading) return (
        <div className="flex flex-col h-[70vh] items-center justify-center gap-4">
            <Loader2 className="animate-spin text-primary" size={48} />
            <p className="text-gray-500 animate-pulse">Đang tải thông tin sân...</p>
        </div>
    );

    if (!facility) return (
        <div className="p-12 text-center space-y-4">
            <div className="text-gray-400 text-6xl">?</div>
            <p className="text-gray-400">Không tìm thấy cơ sở hoặc ID không hợp lệ.</p>
            <button onClick={() => navigate('/')} className="text-primary hover:underline">Quay lại trang chủ</button>
        </div>
    );

    return (
        <div className="p-0 animate-in fade-in duration-700">
            {/* Hero Section */}
            <div className="relative h-[400px] overflow-hidden">
                <img
                    src={facility.imageUrl || 'https://images.unsplash.com/photo-1626225967045-97aabc84662c?q=80&w=1200&auto=format&fit=crop'}
                    alt={facility.name}
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-dark-950/40 to-transparent" />
                <div className="absolute bottom-0 left-0 w-full p-8 md:p-12">
                    <div className="max-w-7xl mx-auto space-y-4">
                        <div className="flex gap-4">
                            <div className="bg-primary/20 backdrop-blur-md border border-primary/30 px-4 py-1.5 rounded-full text-primary text-xs font-black tracking-widest uppercase">
                                Cơ sở tiêu chuẩn
                            </div>
                        </div>
                        <h1 className="text-5xl md:text-7xl font-black text-white">{facility.name}</h1>
                        <p className="text-gray-300 flex items-center gap-2 text-lg">
                            <MapPin className="text-primary" size={20} />
                            {facility.address}
                        </p>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                    {/* Left Sidebar: Info */}
                    <div className="lg:col-span-4 space-y-8">
                        <div className="glass p-8 rounded-[2.5rem] space-y-6">
                            <h3 className="text-xl font-black flex items-center gap-2 border-b border-white/10 pb-4">
                                <Info size={20} className="text-primary" /> Thông tin cơ sở
                            </h3>
                            <p className="text-gray-400 leading-relaxed">
                                {facility.description || "Cơ sở cầu lông chuyên nghiệp với hệ thống thảm đạt tiêu chuẩn quốc tế, hệ thống ánh sáng chống lóa và không gian thoáng đãng."}
                            </p>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                                    <p className="text-[10px] text-gray-500 uppercase font-black tracking-tighter mb-1">Mở cửa</p>
                                    <p className="text-lg font-black text-white">{facility.openTime?.slice(0, 5)}</p>
                                </div>
                                <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                                    <p className="text-[10px] text-gray-500 uppercase font-black tracking-tighter mb-1">Đóng cửa</p>
                                    <p className="text-lg font-black text-white">{facility.closeTime?.slice(0, 5)}</p>
                                </div>
                            </div>

                            <div className="space-y-4 pt-4">
                                <h4 className="font-bold text-sm text-gray-300">Tiện ích đi kèm</h4>
                                <div className="flex flex-wrap gap-2">
                                    {['Wifi miễn phí', 'Gửi xe', 'Nước uống', 'Căng tin'].map(item => (
                                        <span key={item} className="px-3 py-1 bg-white/5 rounded-full text-[10px] font-bold text-gray-400 border border-white/10">
                                            {item}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Main: Booking */}
                    <div className="lg:col-span-8 space-y-12">
                        {/* Court Selection */}
                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <h2 className="text-3xl font-black flex items-center gap-3">
                                    Chọn sân chơi <ChevronRight className="text-primary" />
                                </h2>
                                <span className="text-sm font-bold text-gray-500">{courts.length} sân khả dụng</span>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {courts.map(court => (
                                    <button
                                        key={court.courtID}
                                        onClick={() => { setSelectedCourt(court); setSelectedSlots([]); }}
                                        className={`p-4 rounded-3xl font-black transition-all border-2 text-center relative overflow-hidden group ${selectedCourt?.courtID === court.courtID
                                            ? 'bg-primary text-black border-primary'
                                            : 'bg-white/5 border-white/10 text-gray-400 hover:border-primary/50'
                                            }`}
                                    >
                                        <span className="relative z-10">{court.courtName}</span>
                                        {selectedCourt?.courtID === court.courtID && (
                                            <div className="absolute inset-0 bg-white/20 animate-pulse" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {selectedCourt && (
                            <div className="glass p-8 md:p-10 rounded-[3rem] space-y-10">
                                {/* Court Image Selection */}
                                <div className="space-y-4">
                                    <h3 className="text-xl font-black flex items-center gap-2">
                                        <Info size={20} className="text-primary" /> Hình ảnh {selectedCourt.courtName}
                                    </h3>
                                    <div className="w-full h-64 md:h-80 rounded-[2rem] overflow-hidden border border-white/10 relative group bg-white/5">
                                        {selectedCourt.imageUrl ? (
                                            <img
                                                src={selectedCourt.imageUrl}
                                                alt={selectedCourt.courtName}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-gray-500">
                                                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-2">
                                                    <span className="text-3xl opacity-50">🏸</span>
                                                </div>
                                                <p className="text-sm font-medium">Chưa có hình ảnh cho sân này</p>
                                            </div>
                                        )}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                                    </div>
                                </div>

                                {/* Date Selection */}
                                <div className="space-y-6">
                                    <h3 className="text-xl font-black flex items-center gap-2">
                                        <Calendar size={20} className="text-primary" /> Lịch thi đấu
                                    </h3>
                                    <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
                                        {availableDates.map((date, idx) => {
                                            const dateStr = formatDateToYYYYMMDD(date);
                                            const isSelected = selectedDate === dateStr;
                                            return (
                                                <button
                                                    key={idx}
                                                    onClick={() => { setSelectedDate(dateStr); setSelectedSlots([]); }}
                                                    className={`flex flex-col items-center min-w-[100px] p-5 rounded-[2rem] border-2 transition-all ${isSelected
                                                        ? 'bg-primary text-black border-primary scale-105 shadow-[0_10px_20px_rgba(0,240,255,0.2)]'
                                                        : 'bg-white/5 border-white/10 text-gray-500 hover:border-primary/30'
                                                        }`}
                                                >
                                                    <span className="text-[10px] font-black uppercase tracking-widest mb-1 opacity-70">
                                                        {formatVNWeekDay(date)}
                                                    </span>
                                                    <span className="text-2xl font-black">
                                                        {date.getDate()}/{date.getMonth() + 1}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Slot Selector */}
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-xl font-black flex items-center gap-2">
                                            <Clock size={20} className="text-primary" /> Chọn khung giờ
                                        </h3>
                                        <div className="flex gap-4 text-[10px] font-black uppercase tracking-widest text-gray-500">
                                            <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-primary" /> Trống</div>
                                            <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-white/10" /> Đã đặt</div>
                                        </div>
                                    </div>

                                    <DragBookingSelector
                                        slots={filteredSlots}
                                        onSelect={(ids) => setSelectedSlots(ids)}
                                    />
                                </div>

                                {/* Summary & Actions */}
                                <div className="pt-8 border-t border-white/10 flex flex-wrap gap-8 items-end">
                                    <div className="flex-1 space-y-1">
                                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Tạm tính ({selectedSlots.length} giờ)</p>
                                        <div className="flex items-baseline gap-2">
                                            <span className="text-4xl font-black text-primary">
                                                {((selectedCourt.hourlyRate || 0) * selectedSlots.length).toLocaleString()}
                                            </span>
                                            <span className="text-lg font-black text-primary/70 italic">VNĐ</span>
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleBooking}
                                        disabled={bookingLoading}
                                        className="w-full md:w-auto px-12 py-5 bg-primary text-black font-black rounded-2xl hover:bg-primary-dark transition-all disabled:opacity-50 flex items-center justify-center gap-3 shadow-[0_20px_40px_rgba(0,240,255,0.15)] group"
                                    >
                                        {bookingLoading ? (
                                            <Loader2 className="animate-spin" size={24} />
                                        ) : (
                                            <>
                                                <Wallet size={24} className="group-hover:rotate-12 transition-transform" />
                                                <span>Xác nhận đặt sân</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Reviews Section */}
                <div className="mt-24 space-y-12">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8">
                        <div className="space-y-2">
                            <h2 className="text-5xl font-black">Khách hàng phản hồi</h2>
                            <p className="text-gray-400">Những trải nghiệm chân thực nhất từ cộng đồng.</p>
                        </div>
                        <div className="flex items-center gap-6 px-8 py-4 glass rounded-[2rem] border-white/10">
                            <div className="flex items-center gap-2">
                                <Star className="text-primary fill-primary" size={24} />
                                <span className="text-3xl font-black">4.9</span>
                            </div>
                            <div className="w-px h-8 bg-white/10" />
                            <div className="text-sm font-bold text-gray-500">{reviews.length} đánh giá</div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                        {/* Review Form */}
                        <div className="lg:col-span-4">
                            <div className="glass p-8 rounded-[2.5rem] space-y-8 sticky top-32">
                                <div className="space-y-4 text-center">
                                    <h3 className="text-2xl font-black">Viết đánh giá</h3>
                                    <p className="text-xs text-gray-500">Giúp người khác đưa ra lựa chọn tốt hơn.</p>
                                </div>

                                <form onSubmit={handleReviewSubmit} className="space-y-8">
                                    <div className="space-y-4">
                                        <div className="flex justify-center gap-3">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <button
                                                    key={star}
                                                    type="button"
                                                    onClick={() => setNewRating(star)}
                                                    className={`transition-all duration-300 ${newRating >= star ? 'scale-125' : 'opacity-20 grayscale'}`}
                                                >
                                                    <Star
                                                        size={32}
                                                        className={newRating >= star ? 'text-primary fill-primary drop-shadow-[0_0_8px_rgba(0,240,255,0.5)]' : 'text-gray-400'}
                                                    />
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <textarea
                                            className="w-full bg-white/5 border border-white/10 rounded-3xl p-6 min-h-[150px] focus:ring-2 focus:ring-primary/40 outline-none transition-all resize-none text-sm leading-relaxed"
                                            placeholder="Sân ở đây có thảm rất êm, ánh sáng không bị chói mắt..."
                                            value={newComment}
                                            onChange={(e) => setNewComment(e.target.value)}
                                            required
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isSubmitting || !user}
                                        className="w-full py-5 bg-white text-black font-black rounded-2xl hover:bg-gray-100 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                                    >
                                        {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                                        {user ? 'Gửi cảm nhận' : 'Đăng nhập để gửi'}
                                    </button>
                                </form>
                            </div>
                        </div>

                        {/* Review List */}
                        <div className="lg:col-span-8">
                            {reviews.length === 0 ? (
                                <div className="glass p-20 rounded-[3rem] text-center space-y-6">
                                    <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <MessageSquare className="text-gray-600" size={40} />
                                    </div>
                                    <h4 className="text-2xl font-black text-gray-500">Cơ sở chưa có đánh giá</h4>
                                    <p className="text-gray-600 max-w-sm mx-auto italic">Trở thành những người chơi đầu tiên để lại dấu ấn của bạn tại đây.</p>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {reviews.map((rev) => (
                                        <div key={rev.reviewID} className="glass p-8 rounded-[2.5rem] border-transparent hover:border-white/10 transition-all group relative overflow-hidden">
                                            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                                                <MessageSquare size={80} />
                                            </div>

                                            <div className="flex flex-wrap justify-between items-start gap-4 mb-6 relative z-10">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/30 to-blue-600/30 border border-primary/40 flex items-center justify-center text-primary text-xl font-black shadow-lg shadow-primary/10">
                                                        {rev.userName?.[0] || 'U'}
                                                    </div>
                                                    <div>
                                                        <h4 className="text-lg font-black text-white group-hover:text-primary transition-colors">
                                                            {rev.userName || rev.userEmail?.split('@')[0]}
                                                        </h4>
                                                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-tighter">
                                                            {new Date(rev.createdAt).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex gap-1.5 px-3 py-1.5 bg-white/5 rounded-xl border border-white/5">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star
                                                            key={i}
                                                            size={14}
                                                            className={i < rev.rating ? 'text-primary fill-primary shadow-[0_0_5px_rgba(0,240,255,0.3)]' : 'text-white/10'}
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                            <p className="text-gray-300 text-lg leading-relaxed relative z-10 italic">"{rev.comment}"</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FacilityDetail;
