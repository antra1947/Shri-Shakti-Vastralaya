import React, { useState, useEffect } from 'react';
import { useLang } from '../../context/LanguageContext';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Heart, ShoppingBag, Share2, Star, ChevronRight, MessageCircle, Phone, Package, RotateCcw, Shield } from 'lucide-react';
import { products as productsApi, reviews as reviewsApi } from '../../utils/api';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { formatPrice, buildWhatsAppMessage, getWhatsAppLink, getFloorContact, getFloorWhatsApp } from '../../utils/helpers';
import ProductCard from '../../components/product/ProductCard';
import toast from 'react-hot-toast';
import './ProductDetailPage.css';

function ImageGallery({ images, name }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);

  return (
    <div className="product-gallery">
      {/* Main image */}
      <div className="gallery-main" onClick={() => setZoom(!zoom)}>
        <img
          src={images[active] || '/placeholder-product.jpg'}
          alt={`${name} - view ${active + 1}`}
          className="gallery-main-img"
        />
        {images.length > 1 && (
          <div className="gallery-counter">{active + 1} / {images.length}</div>
        )}
        <div className="gallery-hint">Tap to zoom</div>
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="gallery-thumbs">
          {images.map((img, i) => (
            <button
              key={i}
              className={`gallery-thumb ${i === active ? 'active' : ''}`}
              onClick={() => setActive(i)}
            >
              <img src={img} alt={`${name} ${i + 1}`} />
            </button>
          ))}
        </div>
      )}

      {/* Zoom modal */}
      {zoom && (
        <div className="zoom-modal" onClick={() => setZoom(false)}>
          <img src={images[active]} alt={name} />
        </div>
      )}
    </div>
  );
}

function ReviewItem({ review }) {
  return (
    <div className="review-item">
      <div className="review-header">
        <div>
          <p className="reviewer-name">{review.customerName || 'Customer'}</p>
          {review.verifiedPurchase && <span className="verified-badge">✓ Verified Purchase</span>}
        </div>
        <div className="review-stars">
          {[1,2,3,4,5].map(n => (
            <Star key={n} size={12} fill={n <= review.rating ? '#C9A84C' : 'none'} color="#C9A84C" />
          ))}
        </div>
      </div>
      {review.title && <p className="review-title-text">{review.title}</p>}
      <p className="review-body">{review.comment}</p>
      <p className="review-date">{new Date(review.createdAt).toLocaleDateString('en-IN')}</p>
    </div>
  );
}

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggle, isInWishlist } = useWishlist();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState('');
  const [pincodeMsg, setPincodeMsg] = useState('');
  const [addingToCart, setAddingToCart] = useState(false);
  const [activeTab, setActiveTab] = useState('description');

  useEffect(() => {
    setLoading(true);
    setError(null);
    Promise.all([
      productsApi.get(slug),
      reviewsApi.getStore({ }),
    ])
      .then(([prodRes, reviewRes]) => {
        setProduct(prodRes.product);
        setSelectedColor(prodRes.product.colors?.[0] || '');
        setSelectedSize(prodRes.product.sizes?.[0] || '');
        return Promise.all([
          productsApi.getAll({ category: prodRes.product.category?._id, limit: 10 }).catch(() => ({ products: [] })),
          reviewsApi.getForProduct(prodRes.product._id).catch(() => ({ reviews: [] })),
        ]);
      })
      .then(([simRes, revRes]) => {
        setSimilar(simRes.products?.filter(p => p.slug !== slug) || []);
        setReviews(revRes.reviews || []);
      })
      .catch(err => setError(err.message || 'Product not found.'))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleAddToCart = async (buyNow = false) => {
    if (!product) return;
    if (product.sizes?.length > 0 && !selectedSize) {
      toast.error('Please select a size.');
      return;
    }
    setAddingToCart(true);
    try {
      await addToCart(product._id, quantity, selectedSize, selectedColor);
      if (buyNow) navigate('/cart');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleWishlist = () => { if (product) toggle(product._id); };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, url: window.location.href });
      } catch {}
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied!');
    }
  };

  const checkPincode = () => {
    if (!/^\d{6}$/.test(pincode)) {
      setPincodeMsg('Please enter a valid 6-digit PIN code.');
      return;
    }
    // Simple simulation – admin can configure real delivery zones
    setPincodeMsg('✓ Delivery available to this area. Contact the store to confirm.');
  };

  const whatsappMsg = product ? buildWhatsAppMessage({
    customerName: user?.name,
    productName: product.name,
    productId: product._id,
    size: selectedSize,
    color: selectedColor,
    quantity,
    price: product.sellingPrice,
    floor: product.floor,
  }) : '';

  const floorPhone = product ? getFloorWhatsApp(product.floor) : '';

  if (loading) {
    return (
      <div className="page-container">
        <div className="pd-skeleton">
          <div className="pd-img-skeleton shimmer" />
          <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div className="shimmer" style={{ height: 20, borderRadius: 8, width: '70%' }} />
            <div className="shimmer" style={{ height: 16, borderRadius: 8, width: '50%' }} />
            <div className="shimmer" style={{ height: 24, borderRadius: 8, width: '40%' }} />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="page-container">
        <div className="error-state">
          <p>{error || 'Product not found.'}</p>
          <button className="btn btn-secondary" onClick={() => navigate(-1)}>Go Back</button>
        </div>
      </div>
    );
  }

  const inWishlist = isInWishlist(product._id);
  const inStock = product.stock > 0;
  const rating = product.reviewSummary?.averageRating || 0;

  return (
    <div className="product-detail-page page-container">
      {/* Back button */}
      <div className="pd-topbar">
        <button className="back-btn" onClick={() => navigate(-1)}><ArrowLeft size={20} /></button>
        <div className="pd-topbar-actions">
          <button className={`icon-btn ${inWishlist ? 'in-wishlist' : ''}`} onClick={handleWishlist}>
            <Heart size={20} fill={inWishlist ? 'currentColor' : 'none'} />
          </button>
          <button className="icon-btn" onClick={handleShare}><Share2 size={20} /></button>
        </div>
      </div>

      {/* Images */}
      <ImageGallery images={product.images?.length > 0 ? product.images : ['/placeholder-product.jpg']} name={product.name} />

      {/* Product info */}
      <div className="pd-info">
        {/* Floor badge */}
        <div className="pd-floor-badge">
          {product.floor === 'ground' ? '🏪 Shri Shakti Vastralaya • Ground Floor' : '🏬 Arpit Gupta Parivar Collections • First Floor'}
        </div>

        {/* Labels */}
        <div className="pd-labels">
          {product.isNewArrival && <span className="badge badge-new">New</span>}
          {product.isBestseller && <span className="badge badge-bestseller">Bestseller</span>}
          {product.isTrending && <span className="badge badge-trending">Trending</span>}
          {product.isSpecialOffer && <span className="badge badge-offer">Special Offer</span>}
          {!inStock && <span className="badge" style={{ background: '#FEE2E2', color: '#991B1B' }}>Out of Stock</span>}
        </div>

        <h1 className="pd-name">{product.name}</h1>

        {/* Rating */}
        {rating > 0 && (
          <div className="pd-rating">
            <div className="stars-row">
              {[1,2,3,4,5].map(n => (
                <Star key={n} size={14} fill={n <= rating ? '#C9A84C' : 'none'} color="#C9A84C" />
              ))}
            </div>
            <span>{rating.toFixed(1)}</span>
            <span className="text-muted">({product.reviewSummary?.totalReviews || 0} reviews)</span>
          </div>
        )}

        {/* Price */}
        <div className="pd-price-block">
          <span className="pd-price">{formatPrice(product.sellingPrice)}</span>
          {product.originalPrice > product.sellingPrice && (
            <>
              <span className="pd-original">{formatPrice(product.originalPrice)}</span>
              <span className="pd-discount">{product.discount}% OFF</span>
            </>
          )}
        </div>

        {/* Color selection */}
        {product.colors?.length > 0 && (
          <div className="pd-option-group">
            <p className="pd-option-label">Colour: <strong>{selectedColor}</strong></p>
            <div className="option-chips">
              {product.colors.map(c => (
                <button
                  key={c}
                  className={`chip ${selectedColor === c ? 'active' : ''}`}
                  onClick={() => setSelectedColor(c)}
                >{c}</button>
              ))}
            </div>
          </div>
        )}

        {/* Size selection */}
        {product.sizes?.length > 0 && (
          <div className="pd-option-group">
            <p className="pd-option-label">Size: <strong>{selectedSize}</strong></p>
            <div className="option-chips">
              {product.sizes.map(s => (
                <button
                  key={s}
                  className={`chip ${selectedSize === s ? 'active' : ''}`}
                  onClick={() => setSelectedSize(s)}
                >{s}</button>
              ))}
            </div>
          </div>
        )}

        {/* Quantity */}
        <div className="pd-option-group">
          <p className="pd-option-label">Quantity</p>
          <div className="quantity-selector">
            <button
              className="qty-btn"
              onClick={() => setQuantity(q => Math.max(1, q - 1))}
              disabled={quantity <= 1}
            >−</button>
            <span className="qty-display">{quantity}</span>
            <button
              className="qty-btn"
              onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
              disabled={quantity >= product.stock}
            >+</button>
            <span className="stock-info">
              {inStock ? `${product.stock} in stock` : 'Out of stock'}
            </span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="pd-actions">
          <button
            className="btn btn-secondary"
            onClick={() => handleAddToCart(false)}
            disabled={!inStock || addingToCart}
          >
            <ShoppingBag size={18} />
            Add to Cart
          </button>
          <button
            className="btn btn-primary"
            onClick={() => handleAddToCart(true)}
            disabled={!inStock || addingToCart}
          >
            Buy Now
          </button>
        </div>

        {/* WhatsApp enquiry */}
        <div className="pd-whatsapp">
          <a
            href={getWhatsAppLink(floorPhone, whatsappMsg)}
            target="_blank"
            rel="noopener noreferrer"
            className="whatsapp-btn"
          >
            <MessageCircle size={18} />
            Enquire on WhatsApp
          </a>
          <a href={`tel:${getFloorContact(product.floor)[0]}`} className="btn btn-secondary btn-sm">
            <Phone size={16} />
            Call
          </a>
        </div>

        {/* Tabs */}
        <div className="pd-tabs">
          {['description', 'details', 'delivery', 'reviews'].map(tab => (
            <button
              key={tab}
              className={`pd-tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
              {tab === 'reviews' && reviews.length > 0 && ` (${reviews.length})`}
            </button>
          ))}
        </div>

        <div className="pd-tab-content">
          {activeTab === 'description' && (
            <p className="pd-description">{product.description}</p>
          )}

          {activeTab === 'details' && (
            <div className="pd-details-table">
              {product.fabric && <div className="detail-row"><span>Fabric</span><span>{product.fabric}</span></div>}
              {product.occasion?.length > 0 && <div className="detail-row"><span>Occasion</span><span>{product.occasion.join(', ')}</span></div>}
              {product.sku && <div className="detail-row"><span>SKU</span><span>{product.sku}</span></div>}
              {product.subcategory && <div className="detail-row"><span>Category</span><span style={{ textTransform: 'capitalize' }}>{product.subcategory.replace(/-/g, ' ')}</span></div>}
              <div className="detail-row">
                <span>Floor</span>
                <span>{product.floor === 'ground' ? 'Ground Floor – Shri Shakti Vastralaya' : 'First Floor – Arpit Gupta Parivar Collections'}</span>
              </div>
            </div>
          )}

          {activeTab === 'delivery' && (
            <div className="pd-delivery">
              <div className="policy-item">
                <Package size={18} />
                <div>
                  <p className="policy-title">Delivery</p>
                  <p className="policy-desc">Local delivery available. Contact the store for delivery details to your area.</p>
                </div>
              </div>
              <div className="policy-item">
                <RotateCcw size={18} />
                <div>
                  <p className="policy-title">7-Day Returns</p>
                  <p className="policy-desc">Unused items with original tags can be returned within 7 days of delivery.</p>
                </div>
              </div>
              <div className="policy-item">
                <Shield size={18} />
                <div>
                  <p className="policy-title">Secure Shopping</p>
                  <p className="policy-desc">Your payments and personal information are always secure.</p>
                </div>
              </div>

              {/* Pincode checker */}
              <div className="pincode-checker">
                <p className="policy-title">Check Delivery Availability</p>
                <div className="pincode-input">
                  <input
                    type="text"
                    placeholder="Enter PIN code (e.g. 229001)"
                    value={pincode}
                    onChange={e => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    maxLength={6}
                  />
                  <button className="btn btn-primary btn-sm" onClick={checkPincode}>Check</button>
                </div>
                {pincodeMsg && <p className="pincode-msg">{pincodeMsg}</p>}
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="pd-reviews">
              {reviews.length === 0 ? (
                <div className="empty-state" style={{ padding: '1.5rem' }}>
                  <p>No reviews yet. Be the first to review!</p>
                  {user && (
                    <Link to={`/review/product/${product._id}`} className="btn btn-secondary btn-sm">
                      Write a Review
                    </Link>
                  )}
                </div>
              ) : (
                <>
                  <div className="reviews-summary">
                    <span className="big-rating">{rating.toFixed(1)}</span>
                    <div>
                      <div className="stars-row">
                        {[1,2,3,4,5].map(n => (
                          <Star key={n} size={18} fill={n <= rating ? '#C9A84C' : 'none'} color="#C9A84C" />
                        ))}
                      </div>
                      <p className="text-muted" style={{ fontSize: '0.8rem' }}>{reviews.length} reviews</p>
                    </div>
                  </div>
                  {reviews.map(r => <ReviewItem key={r._id} review={r} />)}
                  {user && (
                    <Link to={`/review/product/${product._id}`} className="btn btn-secondary btn-full" style={{ marginTop: '1rem', display: 'flex' }}>
                      Write a Review
                    </Link>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Similar products */}
      {similar.length > 0 && (
        <div className="pd-similar">
          <div className="section-header">
            <h2 className="section-title">Similar Products</h2>
          </div>
          <div className="scroll-row">
            {similar.map(p => (
              <div key={p._id} style={{ width: 160, flexShrink: 0 }}>
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

