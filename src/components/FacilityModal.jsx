import { useState, useEffect } from 'react';
import { X, Plus } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

const FacilityModal = ({ isOpen, onClose, onSave, initialData }) => {
    const [formData, setFormData] = useState({
        name: '',
        address: '',
        description: '',
        openTime: '08:00',
        closeTime: '22:00',
        imageUrl: ''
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
            // Error handled by api interceptor
        } finally {
            setIsUploading(false);
        }
    };

    useEffect(() => {
        if (initialData) {
            setFormData({
                ...initialData,
                openTime: initialData.openTime?.slice(0, 5) || '08:00',
                closeTime: initialData.closeTime?.slice(0, 5) || '22:00'
            });
        } else {
            setFormData({
                name: '',
                address: '',
                description: '',
                openTime: '08:00',
                closeTime: '22:00',
                imageUrl: ''
            });
        }
    }, [initialData, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
            {/* THAY ĐỔI: Thêm max-h-[90vh] và flex-col */}
            <div className="w-full max-w-lg glass rounded-3xl border-white/10 overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">

                {/* Header: Giữ cố định */}
                <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5 shrink-0">
                    <h3 className="text-xl font-bold flex items-center gap-2">
                        {initialData ? 'Chỉnh sửa cơ sở' : 'Thêm cơ sở mới'}
                    </h3>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Body: Thêm overflow-y-auto để cuộn */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto custom-scrollbar">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-400">Tên cơ sở</label>
                        <input
                            required
                            className="w-full glass bg-white/5 border-white/10 rounded-xl py-3 px-4 outline-none focus:border-primary transition-all"
                            placeholder="VD: Badminton Center A"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-400">Địa chỉ</label>
                        <input
                            required
                            className="w-full glass bg-white/5 border-white/10 rounded-xl py-3 px-4 outline-none focus:border-primary transition-all"
                            placeholder="123 Đường ABC, Quận X"
                            value={formData.address}
                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-400">Mô tả</label>
                        <textarea
                            className="w-full glass bg-white/5 border-white/10 rounded-xl py-3 px-4 outline-none focus:border-primary transition-all h-24 resize-none"
                            placeholder="Giới thiệu ngắn gọn về cơ sở của bạn..."
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400">Giờ mở cửa</label>
                            <input
                                type="time"
                                required
                                className="w-full glass bg-white/5 border-white/10 rounded-xl py-3 px-4 outline-none focus:border-primary transition-all"
                                value={formData.openTime}
                                onChange={(e) => setFormData({ ...formData, openTime: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-400">Giờ đóng cửa</label>
                            <input
                                type="time"
                                required
                                className="w-full glass bg-white/5 border-white/10 rounded-xl py-3 px-4 outline-none focus:border-primary transition-all"
                                value={formData.closeTime}
                                onChange={(e) => setFormData({ ...formData, closeTime: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-400">Ảnh cơ sở</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            disabled={isUploading}
                            className="w-full glass bg-white/5 border-white/10 rounded-xl py-3 px-4 outline-none transition-all file:mr-4 file:py-1 file:px-4 file:rounded-full file:border-0 file:text-sm file:bg-primary file:text-black hover:file:bg-primary-dark"
                        />
                        {isUploading && <p className="text-xs text-primary animate-pulse">Đang tải ảnh lên...</p>}
                        {formData.imageUrl && (
                            <div className="relative group">
                                <img src={formData.imageUrl} alt="Preview" className="h-40 w-full rounded-lg object-cover mt-2 border border-white/10" />
                            </div>
                        )}
                    </div>

                    {/* Footer: Nằm trong form nhưng ở cuối cùng */}
                    <div className="pt-4 flex gap-3 bg-transparent backdrop-blur-md pb-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 rounded-xl border border-white/10 hover:bg-white/5 transition-all font-medium bg-black/20"
                        >
                            Hủy
                        </button>
                        <button
                            type="submit"
                            disabled={isUploading}
                            className="flex-grow py-3 rounded-xl bg-primary text-black font-bold hover:bg-primary-dark transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                            <Plus size={18} /> {initialData ? 'Cập nhật' : 'Lưu cơ sở'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default FacilityModal;