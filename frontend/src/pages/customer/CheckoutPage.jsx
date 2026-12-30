import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Package, CreditCard, CheckCircle, MessageCircle, Truck, Store, Zap } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../context/LanguageContext';
import { orders as ordersApi, payments as paymentsApi } from '../../utils/api';
import { formatPrice, buildWhatsAppMessage, getWhatsAppLink } from '../../utils/helpers';
import toast from 'react-hot-toast';
import './CheckoutPage.css';

const STEPS = ['Address', 'Delivery', 'Payment', 'Confirm'];

const DELIVERY_OPTIONS = [
  {
    id: 'standard',
    icon: <Truck size={20} />,
    labelKey: 'standardDelivery',
    descKey: 'deliveryIn3Days',
    price: 0,
    days: '3–5 days',
    labelHi: 'सामान्य डिलीवरी',
    descHi: '3–5 दिन में डिलीवरी',
  },
  {
    id: 'express',
    icon: <Zap size={20} />,
    labelKey: 'expressDelivery',
    descKey: 'deliveryIn1Day',
    price: 100,
    days: '1–2 days',
    labelHi: 'एक्सप्रेस डिलीवरी',
    descHi: '1–2 दिन में डिलीवरी (₹100 अतिरिक्त)',
  },
  {
    id: 'pickup',
    icon: <Store size={20} />,
    labelKey: 'storePickup',
    descKey: 'pickupFree',
    price: -999, // override delivery to 0
    days: 'Visit store',
    labelHi: 'दुकान से उठाएं',
    descHi: 'दुकान से खुद उठाएं (मुफ्त)',
  },
];

const PAYMENT_METHODS = [
  { id: 'cod', label: 'Cash on Delivery', labelHi: 'कैश ऑन डिलीवरी', desc: 'Pay when order arrives', descHi: 'सामान आने पर भुगतान करें', icon: '💵' },
  { id: 'upi', label: 'UPI', labelHi: 'UPI', desc: 'PhonePe, GPay, Paytm', descHi: 'PhonePe, GPay, Paytm', icon: '📱' },
  { id: 'razorpay', label: 'Card / Net Banking', labelHi: 'कार्ड / नेट बैंकिंग', desc: 'Debit/Credit Card', descHi: 'डेबिट/क्रेडिट कार्ड', icon: '💳' },
  { id: 'whatsapp', label: 'WhatsApp Order', labelHi: 'WhatsApp ऑर्डर', desc: 'Complete order on WhatsApp', descHi: 'WhatsApp पर ऑर्डर पूरा करें', icon: '💬' },
];

export default function CheckoutPage() {
  const { cart, fetchCart } = useCart();
  const { user } = useAuth();
  const { t, isHindi } = useLang();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [address, setAddress] = useState(
    user?.addresses?.find(a => a.isDefault) || user?.addresses?.[0] || null
  );
  const [newAddress, setNewAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    addressLine1: '', addressLine2: '',
    city: '', state: 'Uttar Pradesh', pincode: '',
  });
  const [useNewAddress, setUseNewAddress] = useState(!address);
  const [deliveryOption, setDeliveryOption] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const items = cart.items || [];

  const selectedDelivery = DELIVERY_OPTIONS.find(d => d.id === deliveryOption);
  const deliveryCharge = selectedDelivery?.id === 'pickup'
    ? 0
    : selectedDelivery?.id === 'express'
      ? 100
      : (cart.deliveryCharge || 0);

  const finalTotal = Math.max(0, (cart.subtotal || 0) + deliveryCharge - (cart.couponDiscount || 0));

  const validateAddress = (addr) => {
    if (!addr.fullName || !addr.phone || !addr.addressLine1 || !addr.city || !addr.state || !addr.pincode) {
      toast.error(isHindi ? 'कृपया सभी जरूरी फील्ड भरें।' : 'Please fill all required address fields.');
      return false;
    }
    if (!/^\d{6}$/.test(addr.pincode)) {
      toast.error(isHindi ? 'सही 6 अंकों का PIN कोड डालें।' : 'Please enter a valid 6-digit PIN code.');
      return false;
    }
    return true;
  };

  const nextStep = () => {
    if (step === 0) {
      if (deliveryOption !== 'pickup') {
        const addr = useNewAddress ? newAddress : address;
        if (!addr || !validateAddress(addr)) return;
      }
    }
    setStep(s => Math.min(s + 1, STEPS.length - 1));
  };

  const placeOrder = async () => {
    if (!user) { navigate('/login'); return; }

    if (paymentMethod === 'whatsapp') {
      const msg = buildWhatsAppMessage({
        customerName: user.name,
        productName: `Order of ${items.length} item(s)`,
        price: finalTotal,
      });
      window.open(getWhatsAppLink('919140473977', msg), '_blank');
      return;
    }

    const finalAddress = deliveryOption === 'pickup'
      ? { fullName: user.name, phone: user.phone || '+91 9140473977', addressLine1: 'Jagatpur, near Raebareli Chauraha', city: 'Jagatpur', state: 'Uttar Pradesh', pincode: '229001' }
      : (useNewAddress ? newAddress : address);

    if (!finalAddress) { toast.error('Please select a delivery address.'); return; }

    setLoading(true);
    try {
      const res = await ordersApi.create({
        items: items.map(i => ({
          product: i.product._id,
          quantity: i.quantity,
          size: i.size,
          color: i.color,
        })),
        deliveryAddress: finalAddress,
        paymentMethod,
        couponCode: cart.couponCode,
        deliveryType: deliveryOption,
      });

      setOrderId(res.order.orderId);
      setStep(3);
      await fetchCart();
    } catch (err) {
      toast.error(err.message || 'Could not place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0 && step !== 3) {
    navigate('/cart');
    return null;
  }

  const stepLabels = isHindi
    ? ['पता', 'डिलीवरी', 'भुगतान', 'पुष्टि']
    : ['Address', 'Delivery', 'Payment', 'Confirm'];

  return (
    <div className="checkout-page page-container">
      <div className="checkout-header">
        <button className="back-btn" onClick={() => step > 0 ? setStep(s => s - 1) : navigate('/cart')}>
          <ArrowLeft size={20} />
        </button>
        <h1 className="checkout-title">{t('checkout')}</h1>
      </div>

      {/* Steps */}
      <div className="steps-bar">
        {stepLabels.map((s, i) => (
          <div key={s} className={`step-item ${i <= step ? 'active' : ''} ${i === step ? 'current' : ''}`}>
            <div className="step-num">{i < step ? '✓' : i + 1}</div>
            <span className="step-label">{s}</span>
          </div>
        ))}
      </div>

      {/* STEP 0: Address */}
      {step === 0 && (
        <div className="checkout-step fade-in">
          <h2 className="step-title"><MapPin size={18} /> {t('deliveryAddress')}</h2>

          {user?.addresses?.length > 0 && (
            <>
              <p className="step-subtitle">{isHindi ? 'सेव पते' : 'Saved Addresses'}</p>
              {user.addresses.map(addr => (
                <div
                  key={addr._id}
                  className={`address-card ${!useNewAddress && address?._id === addr._id ? 'selected' : ''}`}
                  onClick={() => { setAddress(addr); setUseNewAddress(false); }}
                >
                  <div className="address-radio">
                    <div className={`radio-dot ${!useNewAddress && address?._id === addr._id ? 'active' : ''}`} />
                  </div>
                  <div className="address-details">
                    <p className="address-name">{addr.fullName} • {addr.label}</p>
                    <p className="address-line">{addr.addressLine1}{addr.addressLine2 && ', ' + addr.addressLine2}</p>
                    <p className="address-line">{addr.city}, {addr.state} – {addr.pincode}</p>
                    <p className="address-line">{addr.phone}</p>
                  </div>
                </div>
              ))}
            </>
          )}

          <div className={`new-address-toggle ${useNewAddress ? 'expanded' : ''}`}
            onClick={() => !useNewAddress && setUseNewAddress(true)}>
            <div className={`radio-dot ${useNewAddress ? 'active' : ''}`} />
            <span>+ {isHindi ? 'नया पता जोड़ें' : 'Add New Address'}</span>
          </div>

          {useNewAddress && (
            <div className="address-form fade-in">
              {[
                { key: 'fullName', label: isHindi ? 'पूरा नाम *' : 'Full Name *', placeholder: isHindi ? 'पूरा नाम डालें' : 'Enter full name' },
                { key: 'phone', label: isHindi ? 'फोन नंबर *' : 'Phone Number *', placeholder: '+91 XXXXX XXXXX' },
                { key: 'addressLine1', label: isHindi ? 'पता लाइन 1 *' : 'Address Line 1 *', placeholder: isHindi ? 'मकान नं., गली' : 'House No., Street' },
                { key: 'addressLine2', label: isHindi ? 'पता लाइन 2' : 'Address Line 2', placeholder: isHindi ? 'क्षेत्र, लैंडमार्क' : 'Area, Landmark (optional)' },
                { key: 'city', label: isHindi ? 'शहर *' : 'City *', placeholder: isHindi ? 'शहर' : 'City' },
                { key: 'state', label: isHindi ? 'राज्य *' : 'State *', placeholder: isHindi ? 'राज्य' : 'State' },
                { key: 'pincode', label: isHindi ? 'PIN कोड *' : 'PIN Code *', placeholder: '6-digit PIN', maxLength: 6 },
              ].map(field => (
                <div key={field.key} className="form-field">
                  <label>{field.label}</label>
                  <input
                    type="text"
                    placeholder={field.placeholder}
                    value={newAddress[field.key] || ''}
                    onChange={e => setNewAddress(p => ({ ...p, [field.key]: e.target.value }))}
                    maxLength={field.maxLength}
                  />
                </div>
              ))}
            </div>
          )}

          <button className="btn btn-primary btn-full" onClick={nextStep}>
            {isHindi ? 'डिलीवरी चुनें →' : 'Choose Delivery →'}
          </button>
        </div>
      )}

      {/* STEP 1: Delivery Options */}
      {step === 1 && (
        <div className="checkout-step fade-in">
          <h2 className="step-title"><Truck size={18} /> {isHindi ? 'डिलीवरी विकल्प' : 'Delivery Option'}</h2>

          <div className="delivery-options">
            {DELIVERY_OPTIONS.map(opt => (
              <div
                key={opt.id}
                className={`delivery-card ${deliveryOption === opt.id ? 'selected' : ''}`}
                onClick={() => setDeliveryOption(opt.id)}
              >
                <div className="delivery-radio">
                  <div className={`radio-dot ${deliveryOption === opt.id ? 'active' : ''}`} />
                </div>
                <div className="delivery-icon">{opt.icon}</div>
                <div className="delivery-info">
                  <p className="delivery-label">{isHindi ? opt.labelHi : t(opt.labelKey)}</p>
                  <p className="delivery-desc">{isHindi ? opt.descHi : t(opt.descKey)}</p>
                </div>
                <div className="delivery-price">
                  {opt.id === 'pickup' || opt.price === 0
                    ? <span className="free-tag">{isHindi ? 'मुफ्त' : 'FREE'}</span>
                    : <span>+{formatPrice(opt.price)}</span>
                  }
                </div>
              </div>
            ))}
          </div>

          {/* Store pickup info */}
          {deliveryOption === 'pickup' && (
            <div className="pickup-info">
              <p>🏪 {isHindi ? 'दुकान का पता:' : 'Store Address:'}</p>
              <p><strong>Jagatpur, near Raebareli Chauraha, UP</strong></p>
              <p>{isHindi ? 'समय: सोमवार–रविवार, सुबह 9 बजे – रात 9 बजे' : 'Hours: Mon–Sun, 9:00 AM – 9:00 PM'}</p>
            </div>
          )}

          {/* Order summary mini */}
          <div className="delivery-summary">
            <div className="price-row"><span>{isHindi ? 'सामान' : 'Items'}</span><span>{formatPrice(cart.subtotal || 0)}</span></div>
            {(cart.couponDiscount || 0) > 0 && (
              <div className="price-row"><span>{isHindi ? 'कूपन छूट' : 'Coupon'}</span><span style={{ color: 'var(--success)' }}>– {formatPrice(cart.couponDiscount)}</span></div>
            )}
            <div className="price-row">
              <span>{isHindi ? 'डिलीवरी' : 'Delivery'}</span>
              <span className={deliveryCharge === 0 ? 'free-delivery' : ''}>
                {deliveryCharge === 0 ? (isHindi ? 'मुफ्त' : 'FREE') : formatPrice(deliveryCharge)}
              </span>
            </div>
            <div className="price-row total-row">
              <span>{isHindi ? 'कुल' : 'Total'}</span>
              <span>{formatPrice(finalTotal)}</span>
            </div>
          </div>

          <button className="btn btn-primary btn-full" onClick={nextStep}>
            {isHindi ? 'भुगतान चुनें →' : 'Choose Payment →'}
          </button>
        </div>
      )}

      {/* STEP 2: Payment */}
      {step === 2 && (
        <div className="checkout-step fade-in">
          <h2 className="step-title"><CreditCard size={18} /> {t('selectPayment')}</h2>

          <div className="payment-methods">
            {PAYMENT_METHODS.map(method => (
              <div
                key={method.id}
                className={`payment-option ${paymentMethod === method.id ? 'selected' : ''}`}
                onClick={() => setPaymentMethod(method.id)}
              >
                <div className="payment-radio">
                  <div className={`radio-dot ${paymentMethod === method.id ? 'active' : ''}`} />
                </div>
                <span className="payment-icon">{method.icon}</span>
                <div>
                  <p className="payment-label">{isHindi ? method.labelHi : method.label}</p>
                  <p className="payment-desc">{isHindi ? method.descHi : method.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="order-total-bar">
            {isHindi ? 'कुल राशि:' : 'Total:'} <strong>{formatPrice(finalTotal)}</strong>
          </div>

          <button
            className="btn btn-primary btn-full btn-lg"
            onClick={placeOrder}
            disabled={loading}
          >
            {loading ? (isHindi ? 'ऑर्डर हो रहा है...' : 'Placing Order...') : (
              paymentMethod === 'whatsapp'
                ? <><MessageCircle size={18} /> {isHindi ? 'WhatsApp पर ऑर्डर करें' : 'Order via WhatsApp'}</>
                : `${isHindi ? 'ऑर्डर करें' : 'Place Order'} • ${formatPrice(finalTotal)}`
            )}
          </button>

          <p className="checkout-note">
            🔒 {isHindi ? 'आपका भुगतान और जानकारी पूरी तरह सुरक्षित है।' : 'Your payment and personal information are secure.'}
          </p>
        </div>
      )}

      {/* STEP 3: Confirmation */}
      {step === 3 && (
        <div className="checkout-step order-confirmed fade-in">
          <div className="confirm-icon"><CheckCircle size={64} /></div>
          <h2>{isHindi ? 'ऑर्डर हो गया! 🎉' : 'Order Placed! 🎉'}</h2>
          <p>{isHindi ? 'आपका ऑर्डर नंबर है:' : 'Your Order ID is:'}</p>
          <div className="order-id-box">{orderId}</div>
          {deliveryOption === 'pickup' && (
            <div className="pickup-confirm">
              <p>🏪 {isHindi ? 'दुकान से उठाने का पता:' : 'Pickup from:'}</p>
              <p><strong>Jagatpur, near Raebareli Chauraha, UP</strong></p>
              <p>{isHindi ? 'समय: सुबह 9 बजे – रात 9 बजे' : '9:00 AM – 9:00 PM'}</p>
            </div>
          )}
          <p className="confirm-note">
            {isHindi
              ? 'आप अपने ऑर्डर को "मेरे ऑर्डर" सेक्शन में ट्रैक कर सकते हैं।'
              : 'Track your order in the Orders section of your profile.'}
          </p>
          <div className="confirm-actions">
            <button className="btn btn-primary" onClick={() => navigate('/orders')}>
              {t('trackOrder')}
            </button>
            <button className="btn btn-secondary" onClick={() => navigate('/')}>
              {t('continueShopping')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
