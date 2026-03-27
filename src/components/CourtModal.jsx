import { useState, useEffect } from 'react';
import { X, Plus, Image as ImageIcon } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

const CourtModal = ({ isOpen, onClose, onSave, initialData, facilityID }) => {
    const [formData, setFormData] = useState({
        courtID: '',
        courtName: '',
        imageUrl: '',
        hourlyRate: 50000
    });
    const [isUploading, setIsUploading] = useState(false);

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const uploadData = new FormData();
        uploadData.append('file', file);

        setIsUploading(true);
        try {
            const response = await api.post('/images/upload', uploadData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setFormData(prev => ({ ...prev, imageUrl: response.data.url }));
            toast.success('Tải ảnh lên thành công!');
        } catch (error) {
            // Error is handled by interceptor
        } finally {
            setIsUploading(false);
        }
    };

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
        } else {
            setFormData({
                courtID: 'C' + Math.floor(Math.random() * 1000),
                courtName: '',
                imageUrl: '',
                hourlyRate: 50000
            });
        }
    }, [initialData, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ ...formData, facilityID });
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="w-full max-w-md glass rounded-3xl border-white/10 overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
                <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
                    <h3 className="text-xl font-bold flex items-center gap-2">
                        {initialData ? 'Chỉnh sửa sân' : 'Thêm sân mới'}
                    </h3>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-400">Mã sân</label>
                        <input
                            required
                            disabled={!!initialData}
                            className="w-full glass bg-white/5 border-white/10 rounded-xl py-3 px-4 outline-none focus:border-primary transition-all disabled:opacity-50"
                            placeholder="VD: C01"
                            value={formData.courtID}
                            onChange={(e) => setFormData({ ...formData, courtID: e.target.value })}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-400">Tên sân</label>
                        <input
                            required
                            className="w-full glass bg-white/5 border-white/10 rounded-xl py-3 px-4 outline-none focus:border-primary transition-all"
                            placeholder="VD: Sân số 1 - Thảm Yonex"
                            value={formData.courtName}
                            onChange={(e) => setFormData({ ...formData, courtName: e.target.value })}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-400">Giá theo giờ (VNĐ)</label>
                        <input
                            type="number"
                            required
                            step="1000"
                            className="w-full glass bg-white/5 border-white/10 rounded-xl py-3 px-4 outline-none focus:border-primary transition-all text-primary font-bold"
                            value={formData.hourlyRate}
                            onChange={(e) => setFormData({ ...formData, hourlyRate: parseInt(e.target.value) })}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-400">Ảnh sân</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            disabled={isUploading}
                            className="w-full glass bg-white/5 border-white/10 rounded-xl py-3 px-4 outline-none transition-all"
                        />
                        {isUploading && <p className="text-xs text-primary">Đang tải ảnh lên...</p>}
                        {formData.imageUrl && (
                            <img src={formData.imageUrl} alt="Preview" className="h-32 w-full rounded-lg object-cover mt-2" />
                        )}
                    </div>

                    <div className="pt-4 flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 rounded-xl border border-white/10 hover:bg-white/5 transition-all font-medium"
                        >
                            Hủy
                        </button>
                        <button
                            type="submit"
                            className="flex-grow py-3 rounded-xl bg-primary text-black font-bold hover:bg-primary-dark transition-all flex items-center justify-center gap-2"
                        >
                            <Plus size={18} /> {initialData ? 'Cập nhật' : 'Thêm sân'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CourtModal;
