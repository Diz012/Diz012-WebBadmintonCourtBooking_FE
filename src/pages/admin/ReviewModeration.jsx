import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Trash2, CheckCircle, AlertTriangle } from 'lucide-react';

const ReviewModeration = () => {
    const [flaggedReviews, setFlaggedReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchFlaggedReviews = async () => {
        try {
            const response = await api.get('/reviews/flagged');
            setFlaggedReviews(response.data);
        } catch (error) {
            console.error('Lỗi khi tải bình luận bị đánh dấu:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFlaggedReviews();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm('Bạn có chắc chắn muốn xóa bình luận này?')) return;
        try {
            await api.delete(`/reviews/${id}`);
            toast.success('Đã xóa bình luận');
            setFlaggedReviews(prev => prev.filter(r => r.reviewID !== id));
        } catch (error) {
            console.error(error);
        }
    };

    const handleUnflag = async (id) => {
        try {
            await api.put(`/reviews/${id}/unflag`);
            toast.success('Đã bỏ đánh dấu bình luận');
            setFlaggedReviews(prev => prev.filter(r => r.reviewID !== id));
        } catch (error) {
            console.error(error);
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-400">Đang tải...</div>;

    if (flaggedReviews.length === 0) {
        return (
            <div className="p-8 text-center glass rounded-3xl border-white/10 mt-6">
                <CheckCircle className="mx-auto text-green-500 mb-4" size={48} />
                <h3 className="text-xl font-bold">Không có bình luận nào bị đánh dấu!</h3>
                <p className="text-gray-400 mt-2">Hệ thống Chatbot chưa phát hiện bình luận spam nào mới.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 mt-6">
            <div className="flex items-center gap-3">
                <AlertTriangle className="text-yellow-500" size={28} />
                <h2 className="text-2xl font-bold">Bình Luận Đang Chờ Duyệt (Auto-flagged)</h2>
            </div>

            <div className="grid gap-4">
                {flaggedReviews.map(review => (
                    <div key={review.reviewID} className="glass border-white/10 p-5 rounded-2xl flex flex-col md:flex-row gap-4 items-start md:items-center justify-between transition-all hover:bg-white/5">
                        <div className="space-y-2 flex-grow">
                            <div className="flex items-center gap-2">
                                <span className="font-bold text-primary">{review.userName}</span>
                                <span className="text-sm text-gray-400">({review.userEmail})</span>
                                <span className="text-xs px-2 py-1 rounded bg-white/10">{new Date(review.createdAt).toLocaleDateString()}</span>
                            </div>
                            <div className="text-sm text-gray-300">
                                <span className="font-medium text-white">Tại cơ sở:</span> {review.facilityName}
                            </div>
                            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-200">
                                "{review.comment}"
                            </div>
                        </div>

                        <div className="flex gap-2 w-full md:w-auto mt-4 md:mt-0">
                            <button
                                onClick={() => handleUnflag(review.reviewID)}
                                className="flex-1 md:flex-none px-4 py-2 bg-green-500/20 text-green-400 hover:bg-green-500/30 rounded-xl font-medium transition-all flex items-center justify-center gap-2"
                            >
                                <CheckCircle size={18} /> Bỏ qua
                            </button>
                            <button
                                onClick={() => handleDelete(review.reviewID)}
                                className="flex-1 md:flex-none px-4 py-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-xl font-medium transition-all flex items-center justify-center gap-2"
                            >
                                <Trash2 size={18} /> Xóa
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ReviewModeration;
