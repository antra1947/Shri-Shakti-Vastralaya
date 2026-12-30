import React, { useState, useEffect } from 'react';
import { adminApi } from '../../utils/api';
import { formatPrice, formatDate, getOrderStatusColor, getOrderStatusLabel } from '../../utils/helpers';
import toast from 'react-hot-toast';
import './AdminOrders.css';

const STATUS_OPTIONS = [
  'placed', 'confirmed', 'processing', 'packed',
  'shipped', 'out_for_delivery', 'delivered',
  'cancelled', 'return_requested', 'returned',
  'refund_initiated', 'refunded'
];

function OrderDetail({ order, onBack, onStatusUpdate }) {
  const [newStatus, setNewStatus] = useState(order.status);
  const [trackingNumber, setTrackingNumber] = useState(order.trackingNumber || '');
  const [updating, setUpdating] = useState(false);

  const handleUpdate = async () => {
    setUpdating(true);
    try {
      await adminApi.updateOrderStatus(order._id, { status: newStatus, trackingNumber });
      toast.success('Order status updated!');
      onStatusUpdate();
    } catch (err) {
      toast.error(err.message || 'Failed to update.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="order-detail-admin">
      <div className="admin-section-header">
        <button className="btn btn-secondary btn-sm" onClick={onBack}>← Back</button>
        <h2>Order: {order.orderId}</h2>
      </div>

      <div className="order-admin-grid">
        {/* Customer */}
        <div className="admin-card">
          <h3>Customer</h3>
          <p>{order.customer?.name}</p>
          <p className="text-muted">{order.customer?.email}</p>
          <p className="text-muted">{order.customer?.phone}</p>
        </div>

        {/* Address */}
        <div className="admin-card">
          <h3>Delivery Address</h3>
          <p>{order.deliveryAddress?.fullName}</p>
          <p className="text-muted">{order.deliveryAddress?.addressLine1}</p>
          <p className="text-muted">{order.deliveryAddress?.city}, {order.deliveryAddress?.state} – {order.deliveryAddress?.pincode}</p>
          <p className="text-muted">{order.deliveryAddress?.phone}</p>
        </div>

        {/* Payment */}
        <div className="admin-card">
          <h3>Payment</h3>
          <p>Method: <strong>{order.paymentMethod?.toUpperCase()}</strong></p>
          <p>Status: <span style={{ color: order.paymentStatus === 'paid' ? 'var(--success)' : 'var(--warning)', fontWeight: 600 }}>{order.paymentStatus}</span></p>
          <p>Total: <strong>{formatPrice(order.totalAmount)}</strong></p>
        </div>

        {/* Update Status */}
        <div className="admin-card">
          <h3>Update Status</h3>
          <select value={newStatus} onChange={e => setNewStatus(e.target.value)}>
            {STATUS_OPTIONS.map(s => (
              <option key={s} value={s}>{getOrderStatusLabel(s)}</option>
            ))}
          </select>
          <input
            placeholder="Tracking number (optional)"
            value={trackingNumber}
            onChange={e => setTrackingNumber(e.target.value)}
            style={{ marginTop: '0.5rem' }}
          />
          <button className="btn btn-primary btn-sm" onClick={handleUpdate} disabled={updating} style={{ marginTop: '0.5rem' }}>
            {updating ? 'Updating...' : 'Update Status'}
          </button>
        </div>
      </div>

      {/* Items */}
      <div className="admin-card" style={{ marginTop: '1rem' }}>
        <h3>Order Items</h3>
        {order.items?.map((item, i) => (
          <div key={i} className="admin-order-item">
            <img src={item.image || '/placeholder-product.jpg'} alt={item.name} />
            <div>
              <p>{item.name}</p>
              <p className="text-muted">Qty: {item.quantity} {item.size && `• Size: ${item.size}`} {item.color && `• Colour: ${item.color}`}</p>
            </div>
            <span>{formatPrice(item.sellingPrice * item.quantity)}</span>
          </div>
        ))}
        <div className="order-admin-totals">
          <div className="price-row"><span>Subtotal</span><span>{formatPrice(order.itemsTotal)}</span></div>
          {order.couponDiscount > 0 && <div className="price-row"><span>Coupon</span><span>– {formatPrice(order.couponDiscount)}</span></div>}
          <div className="price-row"><span>Delivery</span><span>{order.deliveryCharge === 0 ? 'FREE' : formatPrice(order.deliveryCharge)}</span></div>
          <div className="price-row total-row"><span>Total</span><span>{formatPrice(order.totalAmount)}</span></div>
        </div>
      </div>
    </div>
  );
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getOrders({ page, limit: 20, status: statusFilter || undefined });
      setOrders(res.orders || []);
      setTotal(res.total || 0);
    } catch {
      toast.error('Could not load orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, [page, statusFilter]);

  if (selected) {
    return (
      <OrderDetail
        order={selected}
        onBack={() => { setSelected(null); fetchOrders(); }}
        onStatusUpdate={() => { fetchOrders(); }}
      />
    );
  }

  return (
    <div>
      <div className="admin-section-header">
        <h2>Orders ({total})</h2>
      </div>

      <div className="admin-filters">
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{getOrderStatusLabel(s)}</option>)}
        </select>
      </div>

      <div className="admin-table-wrap">
        {loading ? (
          <div className="admin-loading"><div className="spinner" /></div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr><th>Order ID</th><th>Customer</th><th>Date</th><th>Total</th><th>Payment</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order._id}>
                  <td><span className="order-id-cell">{order.orderId}</span></td>
                  <td>
                    <p>{order.customer?.name || 'Guest'}</p>
                    <p className="text-muted" style={{ fontSize: '0.72rem' }}>{order.customer?.phone}</p>
                  </td>
                  <td>{formatDate(order.createdAt)}</td>
                  <td><strong>{formatPrice(order.totalAmount)}</strong></td>
                  <td>
                    <span className={`status-pill ${order.paymentStatus === 'paid' ? 'active' : 'inactive'}`}>
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td>
                    <span className="order-status-badge" style={{ background: getOrderStatusColor(order.status) + '20', color: getOrderStatusColor(order.status), fontSize: '0.72rem', padding: '0.2rem 0.5rem', borderRadius: '999px', fontWeight: 700 }}>
                      {getOrderStatusLabel(order.status)}
                    </span>
                  </td>
                  <td>
                    <button className="btn btn-secondary btn-sm" onClick={() => setSelected(order)}>View</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {total > 20 && (
        <div className="admin-pagination">
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="btn btn-secondary btn-sm">← Prev</button>
          <span>Page {page} of {Math.ceil(total / 20)}</span>
          <button disabled={page >= Math.ceil(total / 20)} onClick={() => setPage(p => p + 1)} className="btn btn-secondary btn-sm">Next →</button>
        </div>
      )}
    </div>
  );
}
