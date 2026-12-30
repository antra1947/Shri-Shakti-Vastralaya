import React, { useState, useEffect } from 'react';
import { useLang } from '../../context/LanguageContext';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Package, ChevronRight, ArrowLeft, Phone, MessageCircle } from 'lucide-react';
import { orders as ordersApi } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { formatPrice, formatDate, getOrderStatusColor, getOrderStatusLabel, buildWhatsAppMessage, getWhatsAppLink } from '../../utils/helpers';
import toast from 'react-hot-toast';
import './OrdersPage.css';

function OrderCard({ order }) {
  const statusColor = getOrderStatusColor(order.status);
  const statusLabel = getOrderStatusLabel(order.status);

  return (
    <Link to={`/orders/${order.orderId}`} className="order-card card">
      <div className="order-card-header">
        <div>
          <p className="order-id">{order.orderId}</p>
          <p className="order-date">{formatDate(order.createdAt)}</p>
        </div>
        <span className="order-status-badge" style={{ background: statusColor + '20', color: statusColor }}>
          {statusLabel}
        </span>
      </div>

      <div className="order-items-preview">
        {order.items?.slice(0, 3).map((item, i) => (
          <img
            key={i}
            src={item.image || '/placeholder-product.jpg'}
            alt={item.name}
            className="order-item-thumb"
          />
        ))}
        {order.items?.length > 3 && (
          <div className="order-item-more">+{order.items.length - 3}</div>
        )}
      </div>

      <div className="order-card-footer">
        <span className="order-total">{formatPrice(order.totalAmount)}</span>
        <span className="order-items-count">{order.items?.length} item(s)</span>
        <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
      </div>
    </Link>
  );
}

function OrderTimeline({ history }) {
  const steps = [
    { status: 'placed', label: 'Order Placed' },
    { status: 'confirmed', label: 'Confirmed' },
    { status: 'processing', label: 'Processing' },
    { status: 'packed', label: 'Packed' },
    { status: 'shipped', label: 'Shipped' },
    { status: 'out_for_delivery', label: 'Out for Delivery' },
    { status: 'delivered', label: 'Delivered' },
  ];

  const completedStatuses = history?.map(h => h.status) || [];
  const currentStatus = completedStatuses[completedStatuses.length - 1];
  const isNegative = ['cancelled', 'returned', 'refunded'].includes(currentStatus);

  if (isNegative) {
    return (
      <div className="timeline-cancelled">
        <span style={{ color: 'var(--error)', fontSize: '1.5rem' }}>✕</span>
        <p style={{ color: 'var(--error)', fontWeight: 600 }}>{getOrderStatusLabel(currentStatus)}</p>
      </div>
    );
  }

  return (
    <div className="order-timeline">
      {steps.map((step, i) => {
        const done = completedStatuses.includes(step.status);
        const current = step.status === currentStatus;
        return (
          <div key={step.status} className={`timeline-step ${done ? 'done' : ''} ${current ? 'current' : ''}`}>
            <div className="timeline-dot">
              {done ? <span>✓</span> : <span>{i + 1}</span>}
            </div>
            {i < steps.length - 1 && <div className={`timeline-line ${done ? 'done' : ''}`} />}
            <p className="timeline-label">{step.label}</p>
            {current && (
              <p className="timeline-time">
                {formatDate(history?.find(h => h.status === step.status)?.timestamp || new Date())}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function OrderDetailPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    ordersApi.get(orderId)
      .then(res => setOrder(res.order))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [orderId]);

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    setCancelling(true);
    try {
      const res = await ordersApi.cancel(orderId, 'Customer requested cancellation');
      setOrder(res.order);
      toast.success('Order cancelled.');
    } catch (err) {
      toast.error(err.message || 'Could not cancel order.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <div className="page-container"><div className="empty-state"><div className="spinner" /></div></div>;
  if (error || !order) return (
    <div className="page-container">
      <div className="error-state"><p>{error || 'Order not found.'}</p><button className="btn btn-secondary" onClick={() => navigate(-1)}>Go Back</button></div>
    </div>
  );

  const canCancel = ['placed', 'confirmed', 'processing'].includes(order.status);
  const canReturn = order.status === 'delivered';

  const whatsappMsg = buildWhatsAppMessage({
    customerName: user?.name,
    productName: `Order ${order.orderId}`,
    productId: order.orderId,
  });

  return (
    <div className="page-container orders-page">
      <div className="page-topbar">
        <button className="back-btn" onClick={() => navigate('/orders')}><ArrowLeft size={20} /></button>
        <h1>Order Details</h1>
      </div>

      <div className="order-detail-wrap">
        <div className="order-detail-header card">
          <div>
            <p className="detail-label">Order ID</p>
            <p className="detail-value">{order.orderId}</p>
          </div>
          <div>
            <p className="detail-label">Date</p>
            <p className="detail-value">{formatDate(order.createdAt)}</p>
          </div>
          <div>
            <p className="detail-label">Status</p>
            <span className="order-status-badge" style={{ background: getOrderStatusColor(order.status) + '20', color: getOrderStatusColor(order.status) }}>
              {getOrderStatusLabel(order.status)}
            </span>
          </div>
        </div>

        {/* Timeline */}
        <div className="card" style={{ padding: '1rem' }}>
          <h3 className="section-label">Order Timeline</h3>
          <OrderTimeline history={order.statusHistory} />
        </div>

        {/* Items */}
        <div className="card">
          <h3 className="section-label" style={{ padding: '1rem 1rem 0' }}>Items Ordered</h3>
          {order.items?.map((item, i) => (
            <div key={i} className="order-detail-item">
              <img src={item.image || '/placeholder-product.jpg'} alt={item.name} />
              <div>
                <p className="item-name">{item.name}</p>
                {(item.size || item.color) && (
                  <p className="item-variant">{item.size && `Size: ${item.size}`} {item.color && `Colour: ${item.color}`}</p>
                )}
                <p className="item-qty">Qty: {item.quantity}</p>
              </div>
              <span className="item-price">{formatPrice(item.sellingPrice * item.quantity)}</span>
            </div>
          ))}
        </div>

        {/* Address */}
        <div className="card" style={{ padding: '1rem' }}>
          <h3 className="section-label">Delivery Address</h3>
          <p>{order.deliveryAddress?.fullName}</p>
          <p className="text-muted">{order.deliveryAddress?.addressLine1}</p>
          {order.deliveryAddress?.addressLine2 && <p className="text-muted">{order.deliveryAddress.addressLine2}</p>}
          <p className="text-muted">{order.deliveryAddress?.city}, {order.deliveryAddress?.state} – {order.deliveryAddress?.pincode}</p>
          <p className="text-muted">{order.deliveryAddress?.phone}</p>
        </div>

        {/* Payment Summary */}
        <div className="card order-totals" style={{ padding: '1rem' }}>
          <h3 className="section-label">Payment Summary</h3>
          <div className="price-row"><span>Subtotal</span><span>{formatPrice(order.itemsTotal)}</span></div>
          {order.couponDiscount > 0 && <div className="price-row"><span>Coupon ({order.couponCode})</span><span style={{ color: 'var(--success)' }}>– {formatPrice(order.couponDiscount)}</span></div>}
          <div className="price-row"><span>Delivery</span><span>{order.deliveryCharge === 0 ? 'FREE' : formatPrice(order.deliveryCharge)}</span></div>
          <div className="price-row total-row"><span>Total Paid</span><span>{formatPrice(order.totalAmount)}</span></div>
          <div className="price-row"><span>Payment Method</span><span style={{ textTransform: 'capitalize' }}>{order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentMethod}</span></div>
          <div className="price-row"><span>Payment Status</span><span style={{ textTransform: 'capitalize', color: order.paymentStatus === 'paid' ? 'var(--success)' : 'var(--warning)' }}>{order.paymentStatus}</span></div>
        </div>

        {/* Actions */}
        <div className="order-actions">
          {canCancel && (
            <button className="btn btn-secondary" onClick={handleCancel} disabled={cancelling}>
              {cancelling ? 'Cancelling...' : 'Cancel Order'}
            </button>
          )}
          {canReturn && (
            <button
              className="btn btn-secondary"
              onClick={() => navigate(`/orders/${orderId}/return`)}
            >
              Request Return
            </button>
          )}
          <a
            href={getWhatsAppLink('919140473977', whatsappMsg)}
            target="_blank"
            rel="noopener noreferrer"
            className="whatsapp-btn"
          >
            <MessageCircle size={18} /> Contact Store
          </a>
        </div>
      </div>
    </div>
  );
}

export default function OrdersPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    if (!user) { navigate('/login', { state: { from: '/orders' } }); return; }
    ordersApi.getMy({ status: statusFilter || undefined })
      .then(res => setOrders(res.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, statusFilter, navigate]);

  return (
    <div className="orders-page page-container">
      <div className="page-header"><h1>My Orders</h1></div>

      <div className="scroll-row" style={{ padding: '0.5rem 1rem' }}>
        {['', 'placed', 'delivered', 'cancelled'].map(s => (
          <button
            key={s}
            className={`chip ${statusFilter === s ? 'active' : ''}`}
            onClick={() => setStatusFilter(s)}
          >
            {s ? getOrderStatusLabel(s) : 'All Orders'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="empty-state"><div className="spinner" /></div>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          <Package size={48} />
          <h3>No orders yet</h3>
          <p>Your placed orders will appear here.</p>
          <Link to="/products" className="btn btn-primary">Start Shopping</Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map(order => <OrderCard key={order._id} order={order} />)}
        </div>
      )}
    </div>
  );
}

