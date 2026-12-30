import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Package, Heart, MapPin, Bell, Shield, ChevronRight, LogOut, Phone, MessageCircle, Info, FileText, RotateCcw, HelpCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../context/LanguageContext';
import { auth as authApi } from '../../utils/api';
import toast from 'react-hot-toast';
import './ProfilePage.css';

export default function ProfilePage() {
  const { user, logout, updateUser } = useAuth();
  const { t, isHindi } = useLang();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [loading, setLoading] = useState(false);

  if (!user) {
    return (
      <div className="profile-page page-container">
        <div className="profile-guest">
          <div className="profile-guest-logo">ॐ</div>
          <h2>{isHindi ? 'ओमी भैया की दुकान में स्वागत है' : 'Welcome to Omi Bhaiya Ki Dukan'}</h2>
          <p>{isHindi ? 'ऑर्डर, पसंद और प्रोफाइल देखने के लिए लॉगिन करें।' : 'Log in to access your orders, wishlist, and profile.'}</p>
          <Link to="/login" className="btn btn-primary btn-full">{t('login')}</Link>
          <Link to="/register" className="btn btn-secondary btn-full">{t('register')}</Link>
        </div>
      </div>
    );
  }

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error(isHindi ? 'नाम खाली नहीं हो सकता।' : 'Name cannot be empty.'); return; }
    setLoading(true);
    try {
      const res = await authApi.updateProfile(form);
      updateUser(res.user);
      toast.success(isHindi ? 'प्रोफाइल अपडेट हो गई!' : 'Profile updated!');
      setEditing(false);
    } catch (err) {
      toast.error(err.message || 'Update failed.');
    } finally { setLoading(false); }
  };

  const handleLogout = () => {
    if (window.confirm(isHindi ? 'क्या आप लॉग आउट करना चाहते हैं?' : 'Are you sure you want to log out?')) {
      logout(); navigate('/');
      toast.success(isHindi ? 'लॉग आउट हो गए।' : 'Logged out successfully.');
    }
  };

  const menuItems = [
    { icon: <Package size={20} />, labelKey: 'myOrders', link: '/orders', descHi: 'ऑर्डर ट्रैक और प्रबंधित करें', descEn: 'Track and manage your orders' },
    { icon: <Heart size={20} />, labelKey: 'wishlist', link: '/wishlist', descHi: 'आपके सेव उत्पाद', descEn: 'Your saved products' },
    { icon: <MapPin size={20} />, labelKey: 'savedAddresses', link: '/addresses', descHi: 'डिलीवरी पते प्रबंधित करें', descEn: 'Manage delivery addresses' },
    { icon: <Bell size={20} />, labelKey: 'notifications', link: '/notifications', descHi: 'ऑर्डर अपडेट और ऑफर', descEn: 'Order updates and offers' },
  ];

  const supportItems = [
    { icon: <Phone size={20} />, labelKey: 'contactUs', link: '/contact' },
    { icon: <Info size={20} />, labelKey: 'aboutUs', link: '/about' },
    { icon: <FileText size={20} />, labelKey: 'privacyPolicy', link: '/privacy' },
    { icon: <FileText size={20} />, labelKey: 'termsConditions', link: '/terms' },
    { icon: <RotateCcw size={20} />, labelKey: 'returnPolicy2', link: '/returns' },
    { icon: <HelpCircle size={20} />, labelKey: 'faq', link: '/faq' },
    { icon: <MessageCircle size={20} />, labelKey: 'whatsappSupport', href: 'https://wa.me/919140473977' },
  ];

  return (
    <div className="profile-page page-container">
      <div className="profile-header">
        <div className="profile-avatar">{user.name.charAt(0).toUpperCase()}</div>
        <div className="profile-info">
          {editing ? (
            <div className="profile-edit">
              <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder={isHindi ? 'पूरा नाम' : 'Full name'} />
              <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} placeholder={isHindi ? 'फोन नंबर' : 'Phone number'} type="tel" />
              <div className="profile-edit-actions">
                <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={loading}>{loading ? '...' : t('save')}</button>
                <button className="btn btn-secondary btn-sm" onClick={() => setEditing(false)}>{t('cancel')}</button>
              </div>
            </div>
          ) : (
            <>
              <h2 className="profile-name">{user.name}</h2>
              <p className="profile-email">{user.email}</p>
              {user.phone && <p className="profile-phone">{user.phone}</p>}
              <button className="edit-profile-btn" onClick={() => setEditing(true)}>{t('editProfile')}</button>
            </>
          )}
        </div>
      </div>

      {user.role === 'admin' && (
        <div className="admin-badge-banner">
          <Shield size={16} />
          <span>{isHindi ? 'एडमिन अकाउंट' : 'Admin Account'}</span>
          <Link to="/admin" className="admin-link">{isHindi ? 'डैशबोर्ड जाएं →' : 'Go to Dashboard →'}</Link>
        </div>
      )}

      <div className="profile-section">
        <p className="profile-section-title">{t('myAccount')}</p>
        {menuItems.map(item => (
          <Link key={item.labelKey} to={item.link} className="profile-menu-item">
            <div className="menu-icon">{item.icon}</div>
            <div className="menu-text">
              <span className="menu-label">{t(item.labelKey)}</span>
              <span className="menu-desc">{isHindi ? item.descHi : item.descEn}</span>
            </div>
            <ChevronRight size={16} className="menu-arrow" />
          </Link>
        ))}
      </div>

      <div className="profile-section">
        <Link to="/review/store" className="qr-review-banner">
          <span style={{ fontSize: '1.5rem' }}>📱</span>
          <div>
            <p className="qr-title">{t('leaveReview')}</p>
            <p className="qr-desc">{t('leaveReviewDesc')}</p>
          </div>
          <ChevronRight size={16} />
        </Link>
      </div>

      <div className="profile-section">
        <p className="profile-section-title">{t('helpSupport')}</p>
        {supportItems.map(item => (
          item.href ? (
            <a key={item.labelKey} href={item.href} target="_blank" rel="noopener noreferrer" className="profile-menu-item">
              <div className="menu-icon" style={{ color: '#25D366' }}>{item.icon}</div>
              <div className="menu-text"><span className="menu-label">{t(item.labelKey)}</span></div>
              <ChevronRight size={16} className="menu-arrow" />
            </a>
          ) : (
            <Link key={item.labelKey} to={item.link} className="profile-menu-item">
              <div className="menu-icon">{item.icon}</div>
              <div className="menu-text"><span className="menu-label">{t(item.labelKey)}</span></div>
              <ChevronRight size={16} className="menu-arrow" />
            </Link>
          )
        ))}
      </div>

      <div className="profile-section">
        <button className="logout-btn" onClick={handleLogout}>
          <LogOut size={18} /> {t('logout')}
        </button>
      </div>

      <p className="app-version">Omi Bhaiya Ki Dukan v1.0.0</p>
    </div>
  );
}
