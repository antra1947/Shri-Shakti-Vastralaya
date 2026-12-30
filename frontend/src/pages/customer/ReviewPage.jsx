import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star, ArrowLeft } from 'lucide-react';
import { reviews as reviewsApi } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../context/LanguageContext';
import toast from 'react-hot-toast';
import './ReviewPage.css';

// Admin should set the real Google Place ID in settings
// For now we link to Google search for the store
const GOOGLE_REVIEW_URL = 'https://search.google.com/local/writereview?placeid=ChIJN1t_tDeuEmsRUsoyG83frY4';
const GOOGLE_MAPS_SEARCH = 'https://www.google.com/maps/search/Shri+Shakti+Vastralaya+Jagatpur+Raebareli+Uttar+Pradesh';

export default function ReviewPage() {
  const { type, id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t, isHindi } = useLang();

  const [floor, setFloor] = useState('ground');
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [title, setTitle] = useState('');
  const [name, setName] = useState(user?.name || '');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const isStoreReview = !type || type === 'store';
  const ratingLabels = { en: ['','Poor','Fair','Good','Very Good','Excellent'], hi: ['','खराब','ठीक','अच्छा','बहुत अच्छा','बेहतरीन'] };
  const labels = isHindi ? ratingLabels.hi : ratingLabels.en;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) { toast.error(isHindi ? 'रेटिंग देना जरूरी है।' : 'Please select a rating.'); return; }
    if (!comment.trim()) { toast.error(isHindi ? 'समीक्षा लिखना जरूरी है।' : 'Please write your review.'); return; }
    setLoading(true);
    try {
      await reviewsApi.create({
        productId: isStoreReview ? undefined : id,
        floor: isStoreReview ? floor : undefined,
        rating, title: title.trim(), comment: comment.trim(),
        customerName: name.trim() || 'Anonymous',
        isQRReview: isStoreReview,
      });
      setSubmitted(true);
    } catch (err) {
      toast.error(err.message || 'Could not submit review.');
    } finally { setLoading(false); }
  };

  if (submitted) {
    return (
      <div className="review-page page-container">
        <div className="review-submitted">
          <div style={{fontSize:'4rem'}}>🙏</div>
          <h2>{t('thankYou')}</h2>
          <p>{isHindi
            ? 'आपकी समीक्षा भेज दी गई है। एडमिन की मंजूरी के बाद यह दिखेगी।'
            : 'Your review has been submitted and will appear after admin approval.'}</p>

          {/* Google Reviews CTA */}
          <div className="google-review-box">
            <p className="google-review-title">
              {isHindi ? '⭐ Google पर भी समीक्षा दें' : '⭐ Also share on Google Reviews'}
            </p>
            <p className="google-review-desc">
              {isHindi
                ? 'आपकी Google समीक्षा से दूसरे लोग हमें Google Maps पर ढूंढ सकते हैं!'
                : 'Your Google review helps other customers find us on Google Maps!'}
            </p>
            <a href={GOOGLE_MAPS_SEARCH} target="_blank" rel="noopener noreferrer" className="btn btn-gold">
              {isHindi ? 'Google पर समीक्षा दें ⭐' : 'Leave Google Review ⭐'}
            </a>
            <p style={{fontSize:'0.72rem',color:'var(--text-muted)',marginTop:'0.5rem'}}>
              {isHindi
                ? 'Google Maps पर "Shri Shakti Vastralaya" खोजें और समीक्षा दें।'
                : 'Search "Shri Shakti Vastralaya Jagatpur" on Google Maps and leave a review.'}
            </p>
          </div>

          <button className="btn btn-secondary" onClick={() => navigate('/')}>
            {isHindi ? 'होम पर जाएं' : 'Back to Home'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="review-page page-container">
      <div className="page-topbar">
        <button className="back-btn" onClick={() => navigate(-1)}><ArrowLeft size={20}/></button>
        <h1>{isStoreReview ? t('rateExperience') : t('writeReview')}</h1>
      </div>

      <form className="review-form" onSubmit={handleSubmit}>
        {/* Floor selector */}
        {isStoreReview && (
          <div className="form-section">
            <p className="form-section-title">{t('selectFloor')}</p>
            <div className="floor-select-wrap">
              {[
                { val:'ground', emoji:'🏪', name: isHindi?'ग्राउंड फ्लोर':'Ground Floor', sub: isHindi?'श्री शक्ति वस्त्रालय':'Shri Shakti Vastralaya' },
                { val:'first',  emoji:'🏬', name: isHindi?'पहला मंजिल':'First Floor',    sub: isHindi?'अर्पित गुप्ता परिवार':'Arpit Gupta Parivar Collections' },
                { val:'both',   emoji:'🏢', name: t('bothFloors'),                         sub: t('bothFloorsDesc') },
              ].map(opt => (
                <label key={opt.val} className={`floor-option ${floor===opt.val?'selected':''}`}>
                  <input type="radio" value={opt.val} checked={floor===opt.val} onChange={() => setFloor(opt.val)}/>
                  <span className="floor-opt-emoji">{opt.emoji}</span>
                  <div>
                    <p className="floor-opt-name">{opt.name}</p>
                    <p className="floor-opt-sub">{opt.sub}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Stars */}
        <div className="form-section">
          <p className="form-section-title">{t('yourRating')}</p>
          <div className="star-selector">
            {[1,2,3,4,5].map(n => (
              <button key={n} type="button" className="star-btn"
                onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(0)}
                onClick={() => setRating(n)}>
                <Star size={42} fill={n<=(hover||rating)?'#C9A84C':'none'} color={n<=(hover||rating)?'#C9A84C':'#D1D5DB'} strokeWidth={1.5}/>
              </button>
            ))}
          </div>
          {(hover||rating) > 0 && <p className="rating-label">{labels[hover||rating]}</p>}
        </div>

        {/* Review text */}
        <div className="form-section">
          <div className="form-field">
            <label>{isHindi ? 'शीर्षक (वैकल्पिक)' : 'Title (Optional)'}</label>
            <input type="text" placeholder={isHindi ? 'अपना अनुभव संक्षेप में बताएं' : 'Summarize your experience'}
              value={title} onChange={e => setTitle(e.target.value)} maxLength={100}/>
          </div>
          <div className="form-field" style={{marginTop:'0.75rem'}}>
            <label>{t('yourReview')}</label>
            <textarea placeholder={isHindi
              ? 'उत्पाद, सेवा और दुकान के बारे में विस्तार से बताएं...'
              : 'Share details about products, service, and your experience...'}
              value={comment} onChange={e => setComment(e.target.value)} rows={5} maxLength={1000}/>
            <p style={{fontSize:'0.72rem',color:'var(--text-muted)',textAlign:'right'}}>{comment.length}/1000</p>
          </div>
        </div>

        {/* Name */}
        <div className="form-section">
          <div className="form-field">
            <label>{t('yourName')}</label>
            <input type="text" placeholder={isHindi ? 'Anonymous' : 'Anonymous'}
              value={name} onChange={e => setName(e.target.value)} maxLength={50}/>
          </div>
        </div>

        <div className="review-note">
          <p>⚡ {t('reviewPending')}</p>
        </div>

        <button className="btn btn-primary btn-full btn-lg" type="submit" disabled={loading}>
          {loading ? (isHindi ? 'भेज रहे हैं...' : 'Submitting...') : t('submitReview')}
        </button>
      </form>
    </div>
  );
}
