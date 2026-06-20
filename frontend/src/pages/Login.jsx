import { useGoogleLogin } from '@react-oauth/google';
import { useAuth } from '@/lib/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { GraduationCap, Sparkles, ShieldCheck } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [adminLoading, setAdminLoading] = useState(false);
  const [error, setError] = useState('');

  const from = location.state?.from || '/';

  const handleGoogleToken = async (accessToken, endpoint) => {
    const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!profileRes.ok) throw new Error('Không lấy được thông tin từ Google');

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id_token: accessToken }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Đăng nhập thất bại');
    }

    const data = await res.json();
    localStorage.setItem('heulwen_token', data.access_token);
    localStorage.setItem('heulwen_user', JSON.stringify(data.user));
    return data;
  };

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      setError('');
      try {
        await handleGoogleToken(tokenResponse.access_token, '/api/auth/google');
        window.location.href = from;
      } catch (err) {
        setError(err.message || 'Đã có lỗi xảy ra');
      } finally {
        setLoading(false);
      }
    },
    onError: () => setError('Đăng nhập Google thất bại. Vui lòng thử lại.'),
    flow: 'implicit',
  });

  const adminLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setAdminLoading(true);
      setError('');
      try {
        await handleGoogleToken(tokenResponse.access_token, '/api/auth/admin-login');
        window.location.href = '/admin';
      } catch (err) {
        setError(err.message || 'Đã có lỗi xảy ra');
      } finally {
        setAdminLoading(false);
      }
    },
    onError: () => setError('Đăng nhập Google thất bại. Vui lòng thử lại.'),
    flow: 'implicit',
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0A1931] to-[#1A3A6B] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 rounded-full bg-[#C8A951] flex items-center justify-center mx-auto mb-4">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <h1 className="font-playfair text-3xl font-bold text-white mb-2">Heulwen</h1>
          <p className="font-inter text-white/60 text-sm">Hệ thống tư vấn tuyển sinh Đại học Vinh</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl p-8 shadow-2xl">
          <h2 className="font-playfair text-xl font-bold text-[#0A1931] mb-2 text-center">Đăng nhập</h2>
          <p className="font-inter text-sm text-gray-500 text-center mb-8">
            Sử dụng tài khoản Google để tiếp tục
          </p>

          {error && (
            <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl font-inter text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Nút đăng nhập thường */}
          <button
            onClick={() => googleLogin()}
            disabled={loading || adminLoading}
            className="w-full flex items-center justify-center gap-3 px-6 py-3.5 border-2 border-gray-200 rounded-2xl font-inter font-medium text-[#0A1931] hover:border-[#C8A951] hover:bg-[#C8A951]/5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-gray-300 border-t-[#1A3A6B] rounded-full animate-spin" />
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
            )}
            {loading ? 'Đang đăng nhập...' : 'Đăng nhập với Google'}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 my-4">
            <div className="flex-1 h-px bg-gray-100" />
            <span className="font-inter text-xs text-gray-300">hoặc</span>
            <div className="flex-1 h-px bg-gray-100" />
          </div>

          {/* Nút đăng nhập quản trị viên */}
          <button
            onClick={() => adminLogin()}
            disabled={loading || adminLoading}
            className="w-full flex items-center justify-center gap-2.5 px-6 py-3 border-2 border-[#1A3A6B] rounded-2xl font-inter font-semibold text-sm text-[#1A3A6B] hover:bg-[#1A3A6B] hover:text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            {adminLoading ? (
              <div className="w-4 h-4 border-2 border-[#1A3A6B] border-t-transparent group-hover:border-white group-hover:border-t-transparent rounded-full animate-spin" />
            ) : (
              <ShieldCheck className="w-4 h-4" />
            )}
            {adminLoading ? 'Đang xác thực...' : 'Đăng nhập với tư cách quản trị viên'}
          </button>

          <div className="mt-5 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#C8A951] shrink-0" />
            <p className="font-inter text-xs text-gray-400">
              Thí sinh đăng nhập để chat và theo dõi tư vấn. Cán bộ và admin liên hệ quản trị viên để được cấp quyền.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
