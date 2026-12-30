import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, Tag, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../context/LanguageContext';
import { formatPrice } from '../../utils/helpers';
import './CartPage.css';

export default function CartPage() {
  const { cart, updateItem, removeItem, applyCoupon, removeCoupon, loading } = useCart();
  const { user } = useAuth();
  const { t } = useLang();
  const navigate = useNavigate();
  const [couponInput, setCouponInput] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setApplyingCoupon(true);
    await applyCoupon(couponInput.trim());
    setApplyingCoupon(false);
  };

  const items = cart.items || [];

  if (!user) {
    return (
      <div className="cart-page page-container">
        <div className="page-header"><h1>{t('myCart')}</h1></div>
        <div className="empty-state">
          <ShoppingBag size={56} />
          <h3>{t('pleaseLogin')}</h3>
          <p>{t('loginToView')}</p>
          <Link to="/login" className="btn btn-primary">{t('login')}</Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="cart-page page-container">
        <div className="page-header"><h1>{t('myCart')}</h1></div>
        <div className="empty-state">
          <ShoppingBag size={56} />
          <h3>{t('cartEmpty')}</h3>
          <p>{t('startShopping')}</p>
          <Link to="/products" className="btn btn-primary">{t('startShopping')}</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page page-container">
      <div className="page-header">
        <h1>{t('myCart')}</h1>
        <span className="cart-count">{items.reduce((s, i) => s + i.quantity, 0)} {t('itemsLabel')}</span>
      </div>

      <div className="cart-items">
        {items.map(item => {
          const product = item.product;
          if (!product) return null;
          return (
            <div key={item._id} className="cart-item card">
              <Link to={`/product/${product.slug}`} className="cart-item-img">
                {product.thumbnail
                  ? <img src={product.thumbnail} alt={product.name} referrerPolicy="no-referrer" onError={e => { e.target.style.display = 'none'; }} />
                  : <div className="cart-img-placeholder">{product.name?.charAt(0)}</div>}
              </Link>
              <div className="cart-item-info">
                <Link to={`/product/${product.slug}`} className="cart-item-name">{product.name}</Link>
                {(item.size || item.color) && (
                  <p className="cart-item-variant">
                    {item.size && `${t('sizeLabel')}: ${item.size}`}
                    {item.size && item.color && ' • '}
                    {item.color && `${t('colourLabel')}: ${item.color}`}
                  </p>
                )}
                <div className="cart-item-price">
                  <span className="price-current">{formatPrice(product.sellingPrice)}</span>
                  {product.originalPrice > product.sellingPrice && (
                    <span className="price-original">{formatPrice(product.originalPrice)}</span>
                  )}
                </div>
                <div className="cart-item-actions">
                  <div className="qty-control">
                    <button className="qty-btn-sm" onClick={() => item.quantity > 1 ? updateItem(item._id, item.quantity - 1) : removeItem(item._id)}><Minus size={12} /></button>
                    <span className="qty-num">{item.quantity}</span>
                    <button className="qty-btn-sm" onClick={() => updateItem(item._id, item.quantity + 1)} disabled={item.quantity >= product.stock}><Plus size={12} /></button>
                  </div>
                  <button className="remove-btn" onClick={() => removeItem(item._id)}><Trash2 size={16} /></button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="coupon-section card">
        <div className="coupon-header"><Tag size={18} /><span>{t('applyCoupon')}</span></div>
        {cart.couponCode ? (
          <div className="coupon-applied">
            <div>
              <p className="coupon-code">{cart.couponCode}</p>
              <p className="coupon-savings">{t('couponDiscount')}: {formatPrice(cart.couponDiscount || 0)}</p>
            </div>
            <button className="remove-coupon" onClick={removeCoupon}>{t('removeCoupon')}</button>
          </div>
        ) : (
          <div className="coupon-input">
            <input type="text" placeholder={t('enterCoupon')} value={couponInput}
              onChange={e => setCouponInput(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()} />
            <button className="btn btn-primary btn-sm" onClick={handleApplyCoupon} disabled={applyingCoupon || !couponInput.trim()}>
              {applyingCoupon ? '...' : t('applyBtn')}
            </button>
          </div>
        )}
      </div>

      <div className="price-summary card">
        <h3>{t('priceSummary')}</h3>
        <div className="price-row">
          <span>{t('subtotal')} ({items.reduce((s, i) => s + i.quantity, 0)} {t('itemsLabel')})</span>
          <span>{formatPrice(cart.subtotal || 0)}</span>
        </div>
        {(cart.couponDiscount || 0) > 0 && (
          <div className="price-row discount-row">
            <span>{t('couponDiscount')}</span>
            <span>– {formatPrice(cart.couponDiscount)}</span>
          </div>
        )}
        <div className="price-row">
          <span>{t('deliveryCharge')}</span>
          <span className={cart.deliveryCharge === 0 ? 'free-delivery' : ''}>
            {cart.deliveryCharge === 0 ? t('free') : formatPrice(cart.deliveryCharge)}
          </span>
        </div>
        {cart.deliveryCharge === 0 && cart.subtotal > 0 && <p className="delivery-note">{t('freeDeliveryMsg')}</p>}
        <div className="divider" />
        <div className="price-row total-row">
          <span>{t('totalAmount')}</span>
          <span>{formatPrice(cart.total || 0)}</span>
        </div>
        {(cart.subtotal || 0) > (cart.total || 0) && (
          <p className="total-savings">{t('savingsMsg')} {formatPrice((cart.subtotal || 0) - (cart.total || 0) + (cart.deliveryCharge || 0))} {t('onOrder')}</p>
        )}
      </div>

      <div className="cart-checkout-wrap">
        <button className="btn btn-primary btn-full btn-lg" onClick={() => navigate('/checkout')} disabled={loading}>
          {t('proceedCheckout')} <ArrowRight size={18} />
        </button>
        <Link to="/products" className="continue-shopping">{t('continueShopping')}</Link>
      </div>
    </div>
  );
}
