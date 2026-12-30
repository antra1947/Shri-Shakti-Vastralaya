import React, { useState, useEffect } from 'react';
import { adminApi } from '../../utils/api';
import toast from 'react-hot-toast';

export default function AdminSettings() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi.getSettings()
      .then(res => setSettings(res.settings))
      .catch(() => toast.error('Could not load settings.'))
      .finally(() => setLoading(false));
  }, []);

  const set = (path, value) => {
    setSettings(prev => {
      const updated = { ...prev };
      const parts = path.split('.');
      let obj = updated;
      for (let i = 0; i < parts.length - 1; i++) {
        obj[parts[i]] = { ...obj[parts[i]] };
        obj = obj[parts[i]];
      }
      obj[parts[parts.length - 1]] = value;
      return updated;
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await adminApi.updateSettings(settings);
      toast.success('Settings saved!');
    } catch (err) {
      toast.error(err.message || 'Failed to save.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) return <div className="admin-loading"><div className="spinner" /></div>;

  const Field = ({ label, path, type = 'text', placeholder }) => (
    <div className="form-field" style={{ marginBottom: '0.75rem' }}>
      <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{label}</label>
      {type === 'textarea' ? (
        <textarea
          value={path.split('.').reduce((o, k) => o?.[k], settings) || ''}
          onChange={e => set(path, e.target.value)}
          placeholder={placeholder}
          rows={3}
          style={{ width: '100%', padding: '0.6rem', borderRadius: 8, border: '1.5px solid var(--border)', fontFamily: 'var(--font-body)', fontSize: '0.88rem', resize: 'vertical' }}
        />
      ) : (
        <input
          type={type}
          value={path.split('.').reduce((o, k) => o?.[k], settings) || ''}
          onChange={e => set(path, e.target.value)}
          placeholder={placeholder}
        />
      )}
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="admin-section-header">
        <h2>Store Settings</h2>
        <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save All Settings'}
        </button>
      </div>

      {/* Ground Floor */}
      <div className="admin-card">
        <h3 style={{ color: 'var(--maroon)', marginBottom: '1rem' }}>🏪 Ground Floor – Shri Shakti Vastralaya</h3>
        <Field label="Business Name" path="groundFloor.businessName" placeholder="Shri Shakti Vastralaya" />
        <Field label="Popular Name" path="groundFloor.popularName" placeholder="Omi Bhaiya Ki Dukan" />
        <Field label="Owner Name" path="groundFloor.ownerName" placeholder="Omi Gupta" />
        <Field label="Phone 1" path="groundFloor.phone1" placeholder="+91 9140473977" />
        <Field label="Phone 2" path="groundFloor.phone2" placeholder="+91 9415953951" />
        <Field label="WhatsApp (without spaces, with country code)" path="groundFloor.whatsapp" placeholder="919140473977" />
        <Field label="Description" path="groundFloor.description" type="textarea" />
      </div>

      {/* First Floor */}
      <div className="admin-card">
        <h3 style={{ color: 'var(--maroon)', marginBottom: '1rem' }}>🏬 First Floor – Arpit Gupta Parivar Collections</h3>
        <Field label="Business Name" path="firstFloor.businessName" placeholder="Arpit Gupta Parivar Collections" />
        <Field label="Owner Name" path="firstFloor.ownerName" placeholder="Arpit Gupta" />
        <Field label="Phone" path="firstFloor.phone" placeholder="+91 7651090588" />
        <Field label="WhatsApp (without spaces, with country code)" path="firstFloor.whatsapp" placeholder="917651090588" />
        <Field label="Description" path="firstFloor.description" type="textarea" />
      </div>

      {/* Store Address */}
      <div className="admin-card">
        <h3 style={{ color: 'var(--maroon)', marginBottom: '1rem' }}>📍 Store Address & Location</h3>
        <Field label="Address Line 1" path="address.line1" placeholder="Jagatpur, near Raebareli Chauraha" />
        <Field label="City" path="address.city" placeholder="Jagatpur" />
        <Field label="State" path="address.state" placeholder="Uttar Pradesh" />
        <Field label="Google Maps URL (paste the full URL to your store)" path="address.googleMapsUrl" placeholder="https://maps.google.com/..." />
        <div className="form-field" style={{ marginBottom: '0.75rem' }}>
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--error)' }}>
            ⚠️ GPS Coordinates (DO NOT set until you have verified the exact pin on Google Maps)
          </label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="number"
              placeholder="Latitude (e.g. 26.218)"
              value={settings.address?.latitude || ''}
              onChange={e => set('address.latitude', e.target.value ? Number(e.target.value) : undefined)}
              step="0.000001"
            />
            <input
              type="number"
              placeholder="Longitude (e.g. 81.004)"
              value={settings.address?.longitude || ''}
              onChange={e => set('address.longitude', e.target.value ? Number(e.target.value) : undefined)}
              step="0.000001"
            />
          </div>
        </div>
      </div>

      {/* Store Hours */}
      <div className="admin-card">
        <h3 style={{ color: 'var(--maroon)', marginBottom: '1rem' }}>🕐 Store Hours</h3>
        <Field label="Weekdays" path="openingHours.weekdays" placeholder="9:00 AM – 9:00 PM" />
        <Field label="Weekends" path="openingHours.weekends" placeholder="9:00 AM – 10:00 PM" />
        <Field label="Holidays" path="openingHours.holidays" placeholder="Open on most holidays" />
        <Field label="Closed On (if any)" path="openingHours.closedOn" placeholder="Leave blank if always open" />
      </div>

      {/* Brand */}
      <div className="admin-card">
        <h3 style={{ color: 'var(--maroon)', marginBottom: '1rem' }}>🎨 Brand</h3>
        <Field label="Tagline" path="tagline" placeholder="30+ Years of Trust, Love and Family Shopping." />
        <Field label="Brand Story" path="brandStory" type="textarea" placeholder="Write your brand story here..." />
      </div>

      {/* Delivery */}
      <div className="admin-card">
        <h3 style={{ color: 'var(--maroon)', marginBottom: '1rem' }}>🚚 Delivery Settings</h3>
        <Field label="Free Delivery Above (₹)" path="delivery.freeDeliveryAbove" type="number" placeholder="500" />
        <Field label="Standard Delivery Charge (₹)" path="delivery.standardCharge" type="number" placeholder="50" />
      </div>

      {/* Policies */}
      <div className="admin-card">
        <h3 style={{ color: 'var(--maroon)', marginBottom: '1rem' }}>📋 Store Policies</h3>
        <Field label="Return Policy" path="policies.return" type="textarea" />
        <Field label="Exchange Policy" path="policies.exchange" type="textarea" />
        <Field label="Shipping Policy" path="policies.shipping" type="textarea" />
        <Field label="Refund Policy" path="policies.refund" type="textarea" />
        <Field label="Privacy Policy" path="policies.privacy" type="textarea" />
        <Field label="Terms & Conditions" path="policies.terms" type="textarea" />
      </div>

      <button className="btn btn-primary btn-full" onClick={handleSave} disabled={saving}>
        {saving ? 'Saving...' : 'Save All Settings'}
      </button>
    </div>
  );
}
