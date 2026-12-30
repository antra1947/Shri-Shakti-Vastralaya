import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../context/LanguageContext';
import ProductCard from '../../components/product/ProductCard';
import './WishlistPage.css';

export default function WishlistPage() {
  const { wishlist, loading } = useWishlist();
  const { user } = useAuth();
  const { t, isHindi } = useLang();

  if (!user) {
    return (
      <div className="wishlist-page page-container">
        <div className="page-header"><h1>{t('wishlist')}</h1></div>
        <div className="empty-state">
          <Heart size={48}/>
          <h3>{t('pleaseLogin')}</h3>
          <p>{isHindi ? 'पसंद देखने के लिए लॉगिन करें।' : 'Log in to view your saved products.'}</p>
          <Link to="/login" className="btn btn-primary">{t('login')}</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="wishlist-page page-container">
      <div className="page-header">
        <h1>{t('wishlist')}</h1>
        <span className="cart-count">{wishlist.length} {isHindi ? 'उत्पाद' : 'items'}</span>
      </div>
      {loading ? (
        <div className="product-grid">
          {[1,2,3,4].map(i => <div key={i} className="shimmer" style={{height:280,borderRadius:12}}/>)}
        </div>
      ) : wishlist.length === 0 ? (
        <div className="empty-state">
          <Heart size={48}/>
          <h3>{t('wishlistEmpty')}</h3>
          <p>{t('wishlistDesc')}</p>
          <Link to="/products" className="btn btn-primary">{t('exploreProducts')}</Link>
        </div>
      ) : (
        <div className="product-grid" style={{padding:'0.75rem 1rem'}}>
          {wishlist.map(product => <ProductCard key={product._id} product={product}/>)}
        </div>
      )}
    </div>
  );
}
