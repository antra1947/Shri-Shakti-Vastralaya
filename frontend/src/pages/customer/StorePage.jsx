import React from 'react';
import { Phone, MessageCircle, MapPin, Clock, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLang } from '../../context/LanguageContext';
import toast from 'react-hot-toast';
import './StorePage.css';

export default function StorePage() {
  const navigate = useNavigate();
  const { t, isHindi } = useLang();

  const copyAddress = () => {
    navigator.clipboard?.writeText('Jagatpur, near Raebareli Chauraha, Uttar Pradesh, India');
    toast.success(t('addressCopied'));
  };

  return (
    <div className="store-page page-container">
      <div className="page-topbar">
        <button className="back-btn" onClick={() => navigate(-1)}><ArrowLeft size={20} /></button>
        <h1>{t('visitOurStore')}</h1>
      </div>

      <div className="store-map-section">
        <div className="map-frame">
          <MapPin size={40} color="#7B1D1D" />
          <h3>{isHindi ? 'जगतपुर, रायबरेली चौराहे के पास' : 'Jagatpur, near Raebareli Chauraha'}</h3>
          <p>{isHindi ? 'उत्तर प्रदेश, भारत' : 'Uttar Pradesh, India'}</p>
          <a href="https://www.google.com/maps/search/Shri+Shakti+Vastralaya+Jagatpur+Raebareli+Uttar+Pradesh"
            target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
            {t('getDirections')}
          </a>
        </div>
        <p className="map-note">{t('mapNote')}</p>
      </div>

      <div className="store-identity card">
        <div className="store-title-block">
          <div className="store-main-logo">ॐ</div>
          <div>
            <h2 className="store-main-name">{t('appName')}</h2>
            <p className="store-tagline">"{t('tagline')}"</p>
          </div>
        </div>
      </div>

      {/* Ground Floor */}
      <div className="floor-info-card card ground-card">
        <div className="floor-info-header">
          <span className="floor-emoji-lg">🏪</span>
          <div>
            <h3>{isHindi ? 'श्री शक्ति वस्त्रालय' : 'Shri Shakti Vastralaya'}</h3>
            <p className="floor-floor-label">{t('groundFloor')}</p>
          </div>
        </div>
        <p className="floor-info-desc">{t('groundFloorDesc')}</p>
        <div className="floor-info-owner">👤 {t('ownerLabel')}: Omi Gupta</div>
        <div className="contact-buttons">
          <a href="tel:+919140473977" className="contact-btn call-btn"><Phone size={16} /> +91 9140473977</a>
          <a href="tel:+919415953951" className="contact-btn call-btn"><Phone size={16} /> +91 9415953951</a>
          <a href="https://wa.me/919140473977?text=Hello%2C%20I%20want%20to%20enquire%20about%20Ground%20Floor%20products."
            target="_blank" rel="noopener noreferrer" className="contact-btn whatsapp-contact">
            <MessageCircle size={16} /> {t('whatsapp')}
          </a>
        </div>
      </div>

      {/* First Floor */}
      <div className="floor-info-card card first-card">
        <div className="floor-info-header">
          <span className="floor-emoji-lg">🏬</span>
          <div>
            <h3>{isHindi ? 'अर्पित गुप्ता परिवार कलेक्शन' : 'Arpit Gupta Parivar Collections'}</h3>
            <p className="floor-floor-label">{t('firstFloor')}</p>
          </div>
        </div>
        <p className="floor-info-desc">{t('firstFloorDesc')}</p>
        <div className="floor-info-owner">👤 {t('ownerLabel')}: Arpit Gupta</div>
        <div className="contact-buttons">
          <a href="tel:+917651090588" className="contact-btn call-btn"><Phone size={16} /> +91 7651090588</a>
          <a href="https://wa.me/917651090588?text=Hello%2C%20I%20want%20to%20enquire%20about%20First%20Floor%20products."
            target="_blank" rel="noopener noreferrer" className="contact-btn whatsapp-contact">
            <MessageCircle size={16} /> {t('whatsapp')}
          </a>
        </div>
      </div>

      {/* Store Hours */}
      <div className="store-hours-card card">
        <div className="hours-header"><Clock size={20} /><h3>{t('storeHours')}</h3></div>
        <div className="hours-row">
          <span>{isHindi ? 'सोमवार – रविवार' : 'Monday – Sunday'}</span>
          <span>{isHindi ? 'सुबह ९ – रात ९ बजे' : '9:00 AM – 9:00 PM'}</span>
        </div>
        <div className="hours-row">
          <span>{isHindi ? 'त्योहार / विशेष दिन' : 'Festivals / Special Days'}</span>
          <span>{isHindi ? 'सुबह ९ – रात १० बजे' : '9:00 AM – 10:00 PM'}</span>
        </div>
        <p className="hours-note">🎉 {isHindi ? 'अधिकांश छुट्टियों पर खुले। विशेष समय के लिए संपर्क करें।' : 'Open on most holidays. Contact for special hours.'}</p>
      </div>

      {/* Address */}
      <div className="address-info-card card">
        <MapPin size={18} color="#7B1D1D" />
        <div>
          <p className="address-info-title">{isHindi ? 'जगतपुर, रायबरेली चौराहे के पास' : 'Jagatpur, near Raebareli Chauraha'}</p>
          <p className="address-info-sub">{isHindi ? 'उत्तर प्रदेश, भारत' : 'Uttar Pradesh, India'}</p>
          <button className="btn btn-secondary btn-sm" style={{ marginTop: '0.5rem' }} onClick={copyAddress}>
            {t('copyAddress')}
          </button>
        </div>
      </div>
    </div>
  );
}
