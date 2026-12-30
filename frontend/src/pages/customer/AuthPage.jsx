import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft, Check, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../context/LanguageContext';
import { auth as authApi } from '../../utils/api';
import toast from 'react-hot-toast';
import './AuthPage.css';

const rules = [
  { id: 'len',   test: p => p.length >= 8,          en: 'At least 8 characters',              hi: 'कम से कम 8 अक्षर' },
  { id: 'upper', test: p => /[A-Z]/.test(p),         en: 'One uppercase letter (A-Z)',           hi: 'एक बड़ा अक्षर (A-Z)' },
  { id: 'lower', test: p => /[a-z]/.test(p),         en: 'One lowercase letter (a-z)',           hi: 'एक छोटा अक्षर (a-z)' },
  { id: 'num',   test: p => /[0-9]/.test(p),         en: 'One number (0-9)',                     hi: 'एक नंबर (0-9)' },
  { id: 'spec',  test: p => /[@#$%^&*!]/.test(p),    en: 'One special character (@#$%^&*!)',     hi: 'एक विशेष अक्षर (@#$%^&*!)' },
];

function PasswordStrength({ password, isHindi }) {
  if (!password) return null;
  const passed = rules.filter(r => r.test(password)).length;
  const color = ['#EF4444','#EF4444','#F59E0B','#3B82F6','#22C55E'][passed - 1] || '#E5E7EB';
  const label = [null,'Weak / कमज़ोर','Fair / ठीक','Good / अच्छा','Strong / मज़बूत'][passed] || '';
  return (
    <div className="pwd-strength">
      <div className="pwd-bars">
        {[1,2,3,4,5].map(i => (
          <div key={i} className="pwd-bar" style={{ background: i <= passed ? color : '#E5E7EB' }} />
        ))}
        <span className="pwd-label" style={{ color }}>{label}</span>
      </div>
      <div className="pwd-rules">
        {rules.map(r => (
          <div key={r.id} className={`pwd-rule ${r.test(password) ? 'ok' : ''}`}>
            {r.test(password) ? <Check size={11} /> : <X size={11} />}
            <span>{isHindi ? r.hi : r.en}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AuthPage({ mode = 'login' }) {
  const { login, register } = useAuth();
  const { t, isHindi } = useLang();
  const navigate = useNavigate();
  const location = useLocation();
  const redirect = location.state?.from || '/';

  const [isLogin, setIsLogin] = useState(mode === 'login');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error(isHindi ? 'ईमेल और पासवर्ड जरूरी है।' : 'Email and password are required.');
      return;
    }
    if (!isLogin) {
      if (!form.name.trim()) { toast.error(isHindi ? 'नाम जरूरी है।' : 'Name is required.'); return; }
      const failed = rules.filter(r => !r.test(form.password));
      if (failed.length > 0) {
        toast.error((isHindi ? 'पासवर्ड में होना चाहिए: ' : 'Password needs: ') + failed.map(r => isHindi ? r.hi : r.en).join(', '));
        return;
      }
    }
    setLoading(true);
    try {
      if (isLogin) {
        await login(form.email, form.password);
        toast.success(isHindi ? 'स्वागत है! 🙏' : 'Welcome back!');
      } else {
        await register(form);
        toast.success(isHindi ? 'अकाउंट बन गया! 🎉' : 'Account created! Welcome! 🎉');
      }
      navigate(redirect, { replace: true });
    } catch (err) {
      toast.error(err.message || (isLogin ? 'Login failed.' : 'Registration failed.'));
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authApi.forgotPassword({ email: forgotEmail });
      setForgotSent(true);
    } catch (err) {
      toast.error(err.message || 'Failed.');
    } finally { setLoading(false); }
  };

  if (forgotMode) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <button className="auth-back" onClick={() => setForgotMode(false)}><ArrowLeft size={18}/> {t('back')}</button>
          <div className="auth-brand">
            <div className="auth-logo">ॐ</div>
            <h1>{isHindi ? 'पासवर्ड रीसेट' : 'Reset Password'}</h1>
          </div>
          {forgotSent ? (
            <div className="forgot-sent">
              <p>✉️ {isHindi ? 'रीसेट लिंक भेजा गया (अगर ईमेल रजिस्टर है)।' : 'Reset link sent if email is registered.'}</p>
              <button className="btn btn-primary btn-full" onClick={() => { setForgotMode(false); setForgotSent(false); }}>
                {isHindi ? 'लॉगिन पर वापस' : 'Back to Login'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleForgot} className="auth-form">
              <div className="form-field">
                <label>{isHindi ? 'ईमेल पता' : 'Email Address'}</label>
                <input type="email" placeholder={isHindi ? 'ईमेल डालें' : 'Enter your email'}
                  value={forgotEmail} onChange={e => setForgotEmail(e.target.value)} required />
              </div>
              <button className="btn btn-primary btn-full" type="submit" disabled={loading}>
                {loading ? '...' : (isHindi ? 'लिंक भेजें' : 'Send Reset Link')}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-logo">ॐ</div>
          <h1>{t('appName')}</h1>
          <p>{t('tagline')}</p>
        </div>

        <div className="auth-tabs">
          <button className={`auth-tab ${isLogin ? 'active' : ''}`} onClick={() => setIsLogin(true)}>{t('login')}</button>
          <button className={`auth-tab ${!isLogin ? 'active' : ''}`} onClick={() => setIsLogin(false)}>{t('register')}</button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {!isLogin && (
            <div className="form-field">
              <label>{isHindi ? 'पूरा नाम *' : 'Full Name *'}</label>
              <input type="text" placeholder={isHindi ? 'अपना नाम डालें' : 'Enter your full name'}
                value={form.name} onChange={e => set('name', e.target.value)} autoComplete="name" />
            </div>
          )}

          <div className="form-field">
            <label>{isHindi ? 'ईमेल *' : 'Email *'}</label>
            <input type="email" placeholder={isHindi ? 'ईमेल डालें' : 'Enter your email'}
              value={form.email} onChange={e => set('email', e.target.value)} autoComplete="email" required />
          </div>

          {!isLogin && (
            <div className="form-field">
              <label>{isHindi ? 'फोन नंबर' : 'Phone Number'}</label>
              <input type="tel" placeholder="+91 XXXXX XXXXX"
                value={form.phone} onChange={e => set('phone', e.target.value)} />
            </div>
          )}

          <div className="form-field">
            <label>{isHindi ? 'पासवर्ड *' : 'Password *'}</label>
            <div className="password-wrap">
              <input type={showPass ? 'text' : 'password'}
                placeholder={isLogin ? (isHindi ? 'पासवर्ड डालें' : 'Enter password') : (isHindi ? 'मजबूत पासवर्ड बनाएं' : 'Create strong password')}
                value={form.password} onChange={e => set('password', e.target.value)}
                autoComplete={isLogin ? 'current-password' : 'new-password'} required />
              <button type="button" className="pass-toggle" onClick={() => setShowPass(!showPass)}>
                {showPass ? <EyeOff size={18}/> : <Eye size={18}/>}
              </button>
            </div>
            {!isLogin && <PasswordStrength password={form.password} isHindi={isHindi} />}
          </div>

          {isLogin && (
            <button type="button" className="forgot-link" onClick={() => setForgotMode(true)}>
              {isHindi ? 'पासवर्ड भूल गए?' : 'Forgot Password?'}
            </button>
          )}

          <button className="btn btn-primary btn-full" type="submit" disabled={loading}>
            {loading ? (isHindi ? 'कृपया प्रतीक्षा करें...' : 'Please wait...') : (isLogin ? t('login') : t('register'))}
          </button>
        </form>

        <p className="auth-switch">
          {isLogin ? (isHindi ? 'अकाउंट नहीं है? ' : "Don't have an account? ") : (isHindi ? 'पहले से अकाउंट है? ' : 'Already have an account? ')}
          <button className="auth-switch-btn" onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? t('register') : t('login')}
          </button>
        </p>

        <p className="auth-note">
          {isHindi ? 'जारी रखने से आप हमारी ' : 'By continuing, you agree to our '}
          <Link to="/terms">{isHindi ? 'शर्तें' : 'Terms'}</Link>
          {isHindi ? ' मानते हैं।' : ' & '}
          <Link to="/privacy">{isHindi ? '' : 'Privacy Policy'}</Link>
        </p>
      </div>
    </div>
  );
}
