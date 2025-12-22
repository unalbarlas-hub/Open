import React, { useState } from 'react';
import { X, Mail, Lock, User, Phone, Eye, EyeOff, Loader2 } from 'lucide-react';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { Button } from './ui/button';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

const API_URL = process.env.REACT_APP_BACKEND_URL;
const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID;

const LoginModal = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const { login, register, googleLogin } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [googleClientId, setGoogleClientId] = useState(GOOGLE_CLIENT_ID || '');
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    phone: '',
    confirmPassword: '',
  });

  // Fetch Google client ID from backend if not in env
  React.useEffect(() => {
    const fetchGoogleConfig = async () => {
      if (GOOGLE_CLIENT_ID) {
        setGoogleClientId(GOOGLE_CLIENT_ID);
        return;
      }
      try {
        const response = await fetch(`${API_URL}/api/auth/google-config`);
        const data = await response.json();
        if (data.client_id) {
          setGoogleClientId(data.client_id);
        }
      } catch (err) {
        console.log('Google OAuth not configured');
      }
    };
    if (isOpen) {
      fetchGoogleConfig();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        const result = await login(formData.email, formData.password);
        if (result.success) {
          onClose();
        } else {
          setError(result.error);
        }
      } else {
        if (formData.password !== formData.confirmPassword) {
          setError('Passwords do not match');
          setLoading(false);
          return;
        }
        const result = await register(
          formData.name,
          formData.email,
          formData.password,
          formData.phone || null
        );
        if (result.success) {
          onClose();
        } else {
          setError(result.error);
        }
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setLoading(true);
    setError('');
    try {
      const result = await googleLogin(credentialResponse.credential);
      if (result.success) {
        onClose();
      } else {
        setError(result.error || 'Google login failed');
      }
    } catch (err) {
      setError('Google login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    setError('Google login failed');
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError('');
    setFormData({
      email: '',
      password: '',
      name: '',
      phone: '',
      confirmPassword: '',
    });
  };

  const renderContent = () => (
    <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b">
        <h2 className="text-xl font-bold text-gray-900">
          {isLogin ? t('logIn') : t('register')}
        </h2>
        <button
          onClick={onClose}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Google Login Button */}
        {googleClientId && (
          <>
            <div className="flex justify-center">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleError}
                theme="outline"
                size="large"
                text={isLogin ? "signin_with" : "signup_with"}
                shape="rectangular"
                width="100%"
              />
            </div>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500">{t('orContinueWith')}</span>
              </div>
            </div>
          </>
        )}

        {!isLogin && (
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder={t('name')}
              required={!isLogin}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-100 border-none focus:bg-white focus:ring-2 focus:ring-[#00A082] outline-none transition-all"
            />
          </div>
        )}

        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder={t('email')}
            required
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-100 border-none focus:bg-white focus:ring-2 focus:ring-[#00A082] outline-none transition-all"
          />
        </div>

        {!isLogin && (
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder={`${t('phone')} (${t('optional') || 'optional'})`}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-100 border-none focus:bg-white focus:ring-2 focus:ring-[#00A082] outline-none transition-all"
            />
          </div>
        )}

        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type={showPassword ? 'text' : 'password'}
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder={t('password')}
            required
            className="w-full pl-10 pr-12 py-3 rounded-xl bg-gray-100 border-none focus:bg-white focus:ring-2 focus:ring-[#00A082] outline-none transition-all"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>

        {!isLogin && (
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type={showPassword ? 'text' : 'password'}
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder={t('confirmPassword')}
              required={!isLogin}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-100 border-none focus:bg-white focus:ring-2 focus:ring-[#00A082] outline-none transition-all"
            />
          </div>
        )}

        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-[#00A082] hover:bg-[#008c6f] text-white py-3 rounded-xl font-semibold transition-colors"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin mx-auto" />
          ) : (
            isLogin ? t('logIn') : t('register')
          )}
        </Button>
      </form>

      {/* Footer */}
      <div className="px-6 pb-6 text-center">
        <p className="text-gray-600">
          {isLogin ? t('noAccount') : t('haveAccount')}{' '}
          <button
            onClick={toggleMode}
            className="text-[#00A082] font-semibold hover:underline"
          >
            {isLogin ? t('register') : t('logIn')}
          </button>
        </p>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      {googleClientId ? (
        <GoogleOAuthProvider clientId={googleClientId}>
          {renderContent()}
        </GoogleOAuthProvider>
      ) : (
        renderContent()
      )}
    </div>
  );
};

export default LoginModal;
