import React, { useState, useEffect } from 'react';
import { Check, X, Star, Trash2 } from 'lucide-react';
import { adminApi } from '../../utils/api';
import { formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending'); // 'pending', 'approved', 'all'

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filter === 'pending') params.isApproved = 'false';
      if (filter === 'approved') params.isApproved = 'true';
      const res = await adminApi.getReviews(params);
      setReviews(res.reviews || []);
    } catch {
      toast.error('Could not load reviews.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReviews(); }, [filter]);

  const handleUpdate = async (id, updates) => {
    try {
      await adminApi.updateReview(id, updates);
      toast.success('Review updated!');
      fetchReviews();
    } catch (err) {
      toast.error(err.message || 'Failed.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this review permanently?')) return;
    try {
      await adminApi.deleteReview(id);
      toast.success('Review deleted.');
      fetchReviews();
    } catch (err) {
      toast.error(err.message || 'Failed.');
    }
  };

  return (
    <div>
      <div className="admin-section-header">
        <h2>Customer Reviews</h2>
      </div>

      <div className="admin-filters">
        {['pending', 'approved', 'all'].map(f => (
          <button key={f} className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)} style={{ textTransform: 'capitalize' }}>
            {f === 'pending' ? '⏳ Pending Approval' : f === 'approved' ? '✅ Approved' : '📋 All'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="admin-loading"><div className="spinner" /></div>
      ) : reviews.length === 0 ? (
        <div className="empty-state"><p>No reviews in this category.</p></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {reviews.map(review => (
            <div key={review._id} className="admin-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <p style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{review.customerName || 'Anonymous'}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{formatDate(review.createdAt)}</p>
                  {review.product && (
                    <p style={{ fontSize: '0.75rem', color: 'var(--maroon)' }}>Product: {review.product?.name || 'Unknown'}</p>
                  )}
                  {review.isQRReview && (
                    <span className="badge badge-new" style={{ marginTop: '0.25rem', display: 'inline-block' }}>📱 QR Store Review – {review.floor}</span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 2 }}>
                  {[1,2,3,4,5].map(n => (
                    <Star key={n} size={14} fill={n <= review.rating ? '#C9A84C' : 'none'} color="#C9A84C" />
                  ))}
                </div>
              </div>

              {review.title && <p style={{ fontWeight: 600, margin: '0.5rem 0 0.25rem', color: 'var(--text-primary)' }}>{review.title}</p>}
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>"{review.comment}"</p>

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                {!review.isApproved && (
                  <button className="btn btn-primary btn-sm" onClick={() => handleUpdate(review._id, { isApproved: true, isRejected: false })}>
                    <Check size={14} /> Approve
                  </button>
                )}
                {review.isApproved && (
                  <button className="btn btn-secondary btn-sm" onClick={() => handleUpdate(review._id, { isFeatured: !review.isFeatured })}>
                    {review.isFeatured ? '★ Featured' : '☆ Feature'}
                  </button>
                )}
                <button
                  className="btn btn-sm"
                  style={{ background: '#FEE2E2', color: '#991B1B', border: 'none' }}
                  onClick={() => handleUpdate(review._id, { isApproved: false, isRejected: true })}
                >
                  <X size={14} /> Reject
                </button>
                <button
                  className="btn btn-sm"
                  style={{ background: '#F3F4F6', color: '#6B7280', border: 'none' }}
                  onClick={() => handleDelete(review._id)}
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
