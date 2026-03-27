import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Loader2 } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useGoogleLogin } from '@react-oauth/google';
import FacebookLogin from 'react-facebook-login/dist/facebook-login-render-props';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLoginSuccess = (data) => {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify({
            email: data.email,
            role: data.role,
            isEmailVerified: data.isEmailVerified
        }));
        toast.success('Đăng nhập thành công!');

        if (data.role === 'Owner') {
            navigate('/owner/dashboard');
        } else if (data.role === 'Admin') {
            navigate('/admin');
        } else {
            navigate('/');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await api.post('/Auth/login', { email, password });
            handleLoginSuccess(data);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Đăng nhập thất bại');
        } finally {
            setLoading(false);
        }
    };

    const loginGoogle = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            setLoading(true);
            try {
                // Send access token directly to backend
                const { data } = await api.post('/Auth/external-login', {
                    idToken: tokenResponse.access_token,
                    provider: 'Google'
                });
                handleLoginSuccess(data);
            } catch (error) {
                // api.js handles error toast
                console.error('Google login error:', error);
            } finally {
                setLoading(false);
            }
        },
        onError: () => toast.error('Đăng nhập Google thất bại'),
        prompt: 'select_account'
    });

    const responseFacebook = async (response) => {
        if (response.accessToken) {
            setLoading(true);
            try {
                const { data } = await api.post('/Auth/external-login', {
                    idToken: response.accessToken,
                    provider: 'Facebook'
                });
                handleLoginSuccess(data);
            } catch (error) {
                toast.error('Đăng nhập Facebook thất bại');
            } finally {
                setLoading(false);
            }
        }
    };

    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-80px)] p-6">
            <div className="w-full max-w-md p-8 rounded-2xl glass animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h2 className="text-3xl font-bold mb-2 text-center">Chào mừng trở lại</h2>
                <p className="text-gray-400 text-center mb-8">Đăng nhập để đặt sân cầu lông yêu thích của bạn</p>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Email</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                            <input
                                type="email"
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all outline-none"
                                placeholder="email@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Mật khẩu</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                            <input
                                type="password"
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all outline-none"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-primary text-black font-bold py-3 rounded-xl hover:bg-primary-dark transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        {loading ? <Loader2 className="animate-spin" /> : 'Đăng nhập'}
                    </button>
                </form>

                <div className="mt-8 pt-6 border-t border-white/10 space-y-4 flex flex-col items-center">
                    <button
                        onClick={() => loginGoogle()}
                        className="w-full py-2.5 glass rounded-xl hover:bg-white/10 transition-all text-sm font-medium flex items-center justify-center gap-2"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path fill="#EA4335" d="M5.266 9.765A7.077 7.077 0 0 1 12 4.909c1.69 0 3.218.6 4.418 1.582L19.91 3C17.782 1.145 15.055 0 12 0 7.27 0 3.198 2.698 1.24 6.65l4.026 3.115z" />
                            <path fill="#34A853" d="M16.04 18.013c-1.09.303-2.245.496-3.44.496-2.541 0-4.756-1.396-5.934-3.454l-4.133 3.193C5.035 22.036 8.3 24 12 24c3.055 0 5.864-1.127 8.01-3l-3.97-2.987z" />
                            <path fill="#4285F4" d="M19.344 13c.12-.66.196-1.336.196-2.031 0-1.036-.316-1.428-1.058-1.428H12v3.744h4.418c-.19 1.011-.75 1.866-1.582 2.454l3.968 2.986c2.316-2.14 3.736-5.289 3.736-8.725z" />
                            <path fill="#FBBC05" d="M5.04 14.654C4.814 13.987 4.69 13.277 4.69 12.532c0-.77.135-1.507.375-2.193L1.039 7.224C.376 8.847 0 10.636 0 12.532c0 1.956.398 3.796 1.107 5.463l3.933-3.34z" />
                        </svg>
                        Đăng nhập Google
                    </button>

                    <FacebookLogin
                        appId="841314302301346"
                        autoLoad={false}
                        fields="name,email,picture"
                        authType="reauthenticate"
                        isMobile={false}
                        callback={responseFacebook}
                        render={renderProps => (
                            <button
                                onClick={renderProps.onClick}
                                className="w-full py-2.5 glass rounded-xl hover:bg-white/10 transition-all text-sm font-medium flex items-center justify-center gap-2"
                            >
                                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                </svg>
                                Đăng nhập Facebook
                            </button>
                        )}
                    />
                    <p className="text-center text-sm text-gray-400 pt-2">
                        Chưa có tài khoản? <Link to="/register" className="text-primary hover:underline">Đăng ký ngay</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
