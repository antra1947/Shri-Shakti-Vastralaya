import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useLang } from '../../context/LanguageContext';
import { formatPrice } from '../../utils/helpers';
import './ProductCard.css';

function ProductImage({ src, alt, className }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className="product-img-placeholder">
        <span className="placeholder-initial">{alt ? alt.charAt(0).toUpperCase() : '?'}</span>
        <span className="placeholder-name">{alt && alt.length > 16 ? alt.slice(0,14)+'…' : alt}</span>
      </div>
    );
  }
  return (
    <img src={src} alt={alt} className={className} loading="lazy"
      referrerPolicy="no-referrer" crossOrigin="anonymous"
      onError={() => setFailed(true)} />
  );
}

export default function ProductCard({ product, layout = 'grid' }) {
  const { addToCart } = useCart();
  const { toggle, isInWishlist } = useWishlist();
  const { t, isHindi } = useLang();

  if (!product) return null;

  const { _id, name, slug, thumbnail, images, sellingPrice, originalPrice, discount,
    stock, reviewSummary, isNewArrival, isBestseller, isTrending, isSpecialOffer, floor } = product;

  const imgSrc = thumbnail || images?.[0] || null;
  const inStock = stock > 0;
  const inWishlist = isInWishlist(_id);
  const rating = reviewSummary?.averageRating || 0;
  const reviewCount = reviewSummary?.totalReviews || 0;

  const handleAddToCart = (e) => { e.preventDefault(); e.stopPropagation(); if (!inStock) return; addToCart(_id, 1); };
  const handleWishlist = (e) => { e.preventDefault(); e.stopPropagation(); toggle(_id); };

  const labels = [
    isNewArrival && { text: isHindi ? 'नया' : 'New', cls: 'badge-new' },
    isBestseller && { text: isHindi ? 'बेस्टसेलर' : 'Bestseller', cls: 'badge-bestseller' },
    isTrending && { text: isHindi ? 'ट्रेंडिंग' : 'Trending', cls: 'badge-trending' },
    isSpecialOffer && { text: isHindi ? 'ऑफर' : 'Offer', cls: 'badge-offer' },
    !inStock && { text: isHindi ? 'खत्म' : 'Sold Out', cls: 'badge-soldout' },
  ].filter(Boolean);

  if (layout === 'list') {
    return (
      <Link to={`/product/${slug}`} className="product-card-list card fade-in">
        <div className="product-list-img-wrap">
          <ProductImage src={imgSrc} alt={name} />
          {!inStock && <div className="soldout-overlay">{t('outOfStock')}</div>}
        </div>
        <div className="product-list-info">
          <p className="product-floor-tag">{floor==='ground' ? 'Shri Shakti' : 'Parivar Collections'}</p>
          <h3 className="product-list-name">{name}</h3>
          {rating > 0 && (
            <div className="product-rating">
              <Star size={12} fill="#C9A84C" color="#C9A84C"/>
              <span>{rating.toFixed(1)}</span>
              <span className="review-count">({reviewCount})</span>
            </div>
          )}
          <div className="product-pricing">
            <span className="price-current">{formatPrice(sellingPrice)}</span>
            {originalPrice > sellingPrice && (
              <><span className="price-original">{formatPrice(originalPrice)}</span>
              <span className="price-discount">{discount}{t('off')}</span></>
            )}
          </div>
          <div className="product-list-actions">
            <button className={`btn btn-primary btn-sm ${!inStock?'btn-disabled':''}`}
              onClick={handleAddToCart} disabled={!inStock}>
              <ShoppingBag size={14}/>
              {inStock ? t('addToCart') : t('outOfStock')}
            </button>
            <button className={`wishlist-btn-list ${inWishlist?'in-wishlist':''}`} onClick={handleWishlist}>
              <Heart size={18} fill={inWishlist?'currentColor':'none'}/>
            </button>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link to={`/product/${slug}`} className="product-card card fade-in">
      <div className="product-img-wrap">
        <ProductImage src={imgSrc} alt={name} className="product-img" />
        {labels.length > 0 && (
          <div className="product-labels">
            <span className={`badge ${labels[0].cls}`}>{labels[0].text}</span>
          </div>
        )}
        <button className={`wishlist-btn ${inWishlist?'in-wishlist':''}`} onClick={handleWishlist}>
          <Heart size={16} fill={inWishlist?'currentColor':'none'}/>
        </button>
        {inStock && (
          <button className="quick-add-btn" onClick={handleAddToCart}>
            <ShoppingBag size={15}/>
          </button>
        )}
        {!inStock && <div className="soldout-overlay">{t('outOfStock')}</div>}
      </div>
      <div className="product-info">
        <p className="product-floor-tag">
          {floor==='ground' ? '🏪 Ground Floor' : '🏬 First Floor'}
        </p>
        <h3 className="product-name">{name}</h3>
        {rating > 0 && (
          <div className="product-rating">
            <Star size={11} fill="#C9A84C" color="#C9A84C"/>
            <span>{rating.toFixed(1)}</span>
            {reviewCount > 0 && <span className="review-count">({reviewCount})</span>}
          </div>
        )}
        <div className="product-pricing">
          <span className="price-current">{formatPrice(sellingPrice)}</span>
          {originalPrice > sellingPrice && <span className="price-original">{formatPrice(originalPrice)}</span>}
        </div>
        {discount > 0 && <span className="price-discount">{discount}{t('off')}</span>}
      </div>
    </Link>
  );
}
