import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Phone, Loader2, ArrowRight } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

const Register = () => {
    const [formData, setFormData] = useState({ fullName: '', email: '', phone: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMsg('');
        try {
            await api.post('/Auth/register', formData);
            toast.success('Đăng ký tài khoản thành công! Vui lòng đăng nhập.');
            setTimeout(() => navigate('/login'), 2000);
        } catch (error) {
            // Catching backend validation errors to show directly on UI
            if (error.response && error.response.data) {
                const msg = typeof error.response.data === 'string' 
                            ? error.response.data 
                            : (error.response.data.title || "Có lỗi xảy ra, vui lòng thử lại.");
                setErrorMsg(msg);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-80px)] p-6">
            <div className="w-full max-w-md p-8 rounded-[2rem] glass animate-in fade-in slide-in-from-bottom-4 duration-500 shadow-2xl overflow-hidden relative">
                {/* Decorative Background */}
                <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 blur-[80px] rounded-full" />
                <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-blue-500/10 blur-[80px] rounded-full" />

                <div className="relative">
                    <h2 className="text-3xl font-bold mb-2 text-center">Tạo tài khoản</h2>
                    <p className="text-gray-400 text-center mb-8 text-sm">Bắt đầu trải nghiệm đặt sân hiện đại nhất</p>

                    {errorMsg && (
                        <div className="bg-red-500/10 border border-red-500/50 text-red-500 font-medium text-sm p-4 rounded-xl mb-6 text-center animate-in fade-in zoom-in duration-300">
                            {errorMsg}
                        </div>
                    )}

                    <form onSubmit={handleRegister} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300 ml-1">Họ và tên</label>
                            <div className="relative group">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-primary transition-colors" size={18} />
                                <input
                                    name="fullName"
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                                    placeholder="Nguyễn Văn A"
                                    onChange={handleChange}
                                    value={formData.fullName}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300 ml-1">Email</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-primary transition-colors" size={18} />
                                <input
                                    name="email"
                                    type="email"
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                                    placeholder="email@example.com"
                                    onChange={handleChange}
                                    value={formData.email}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300 ml-1">Số điện thoại</label>
                            <div className="relative group">
                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-primary transition-colors" size={18} />
                                <input
                                    name="phone"
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                                    placeholder="09xx xxx xxx"
                                    onChange={handleChange}
                                    value={formData.phone}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300 ml-1">Mật khẩu</label>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-primary transition-colors" size={18} />
                                <input
                                    name="password"
                                    type="password"
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                                    placeholder="••••••••"
                                    onChange={handleChange}
                                    value={formData.password}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-primary text-black font-bold py-4 rounded-2xl hover:bg-primary-dark transition-all flex items-center justify-center gap-2 mt-6 active:scale-[0.98]"
                        >
                            {loading ? <Loader2 className="animate-spin" /> : <>Đăng ký ngay <ArrowRight size={18} /></>}
                        </button>
                    </form>

                    <p className="mt-8 text-center text-sm text-gray-400">
                        Đã có tài khoản? <Link to="/login" className="text-primary hover:underline font-medium">Đăng nhập</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
