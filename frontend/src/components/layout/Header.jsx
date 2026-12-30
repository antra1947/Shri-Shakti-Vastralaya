import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Bell, Heart, ShoppingBag, MapPin, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useLang } from '../../context/LanguageContext';
import { products as productsApi } from '../../utils/api';
import './Header.css';

export default function Header() {
  const { itemCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { t, lang, switchLang } = useLang();
  const navigate = useNavigate();
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [recentSearches, setRecentSearches] = useState(() => {
    try { return JSON.parse(localStorage.getItem('recentSearches') || '[]'); } catch { return []; }
  });

  useEffect(() => {
    if (!query.trim() || query.length < 2) { setSuggestions([]); return; }
    const timer = setTimeout(async () => {
      try { const res = await productsApi.search(query); setSuggestions(res.suggestions || []); }
      catch { setSuggestions([]); }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSearch = (term) => {
    if (!term.trim()) return;
    const updated = [term, ...recentSearches.filter(s => s !== term)].slice(0, 8);
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
    navigate(`/products?search=${encodeURIComponent(term)}`);
    setShowSearch(false); setQuery('');
  };

  const popularSearches = lang === 'hi'
    ? ['सिल्क साड़ी','ब्राइडल लहंगा','कॉटन कुर्ती','किड्स फ्रॉक','शर्ट','कुर्ता']
    : ['Silk Saree','Bridal Lehenga','Cotton Kurti','Kids Frock','Men Shirt','Kurta'];

  return (
    <>
      <header className="app-header">
        <div className="header-top">
          <Link to="/" className="brand-logo">
            <div className="logo-icon"><span className="logo-o">ॐ</span></div>
            <div className="brand-text">
              <span className="brand-name">{t('appName')}</span>
              <span className="brand-sub">SHRI SHAKTI VASTRALAYA</span>
            </div>
          </Link>

          <div className="header-actions">
            {/* Language switcher */}
            <div className="lang-switch">
              <button className={`lang-btn ${lang==='en'?'active':''}`} onClick={() => switchLang('en')}>EN</button>
              <span className="lang-sep">|</span>
              <button className={`lang-btn ${lang==='hi'?'active':''}`} onClick={() => switchLang('hi')}>हिं</button>
            </div>
            <button className="icon-btn" onClick={() => setShowSearch(true)}><Search size={21}/></button>
            <Link to="/notifications" className="icon-btn"><Bell size={21}/></Link>
            <Link to="/wishlist" className="icon-btn">
              <Heart size={21}/>
              {wishlistCount > 0 && <span className="badge-count">{wishlistCount}</span>}
            </Link>
            <Link to="/cart" className="icon-btn">
              <ShoppingBag size={21}/>
              {itemCount > 0 && <span className="badge-count">{itemCount}</span>}
            </Link>
          </div>
        </div>

        <div className="header-location" onClick={() => navigate('/store')}>
          <MapPin size={13} className="pin-icon"/>
          <span>{t('location')}</span>
        </div>
      </header>

      {showSearch && (
        <div className="search-overlay fade-in">
          <div className="search-box">
            <div className="search-input-wrap">
              <Search size={20} className="search-icon"/>
              <input autoFocus type="text" placeholder={t('search')} value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => e.key==='Enter' && handleSearch(query)}
                className="search-input"/>
              {query && <button onClick={() => setQuery('')} className="clear-btn"><X size={16}/></button>}
              <button onClick={() => { setShowSearch(false); setQuery(''); }} className="close-search">
                {lang==='hi' ? 'बंद करें' : 'Cancel'}
              </button>
            </div>
            <div className="search-results">
              {suggestions.length > 0 ? (
                <div>
                  <p className="search-section-title">{lang==='hi' ? 'सुझाव' : 'Suggestions'}</p>
                  {suggestions.map(s => (
                    <div key={s._id} className="suggestion-item" onClick={() => handleSearch(s.name)}>
                      {s.thumbnail && <img src={s.thumbnail} alt={s.name} className="suggestion-img" referrerPolicy="no-referrer"/>}
                      <div>
                        <p className="suggestion-name">{s.name}</p>
                        <p className="suggestion-price">₹{s.sellingPrice}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  {recentSearches.length > 0 && (
                    <div>
                      <div className="search-section-header">
                        <p className="search-section-title">{lang==='hi' ? 'हाल की खोज' : 'Recent Searches'}</p>
                        <button onClick={() => { setRecentSearches([]); localStorage.removeItem('recentSearches'); }} className="clear-link">
                          {lang==='hi' ? 'हटाएं' : 'Clear'}
                        </button>
                      </div>
                      {recentSearches.map(s => (
                        <div key={s} className="search-chip" onClick={() => handleSearch(s)}>
                          <Search size={14}/> {s}
                        </div>
                      ))}
                    </div>
                  )}
                  <div>
                    <p className="search-section-title">{lang==='hi' ? 'लोकप्रिय खोज' : 'Popular Searches'}</p>
                    <div className="popular-searches">
                      {popularSearches.map(s => <span key={s} className="chip" onClick={() => handleSearch(s)}>{s}</span>)}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
