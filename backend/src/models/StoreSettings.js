const mongoose = require('mongoose');

const storeSettingsSchema = new mongoose.Schema({
  // Ground Floor
  groundFloor: {
    businessName: { type: String, default: 'Shri Shakti Vastralaya' },
    popularName: { type: String, default: 'Omi Bhaiya Ki Dukan' },
    ownerName: { type: String, default: 'Omi Gupta' },
    phone1: { type: String, default: '+91 9140473977' },
    phone2: { type: String, default: '+91 9415953951' },
    whatsapp: { type: String, default: '+919140473977' },
    description: { type: String, default: 'Traditional Wear & Textiles - Sarees, Lehengas, Dress Materials & More' },
  },

  // First Floor
  firstFloor: {
    businessName: { type: String, default: 'Arpit Gupta Parivar Collections' },
    ownerName: { type: String, default: 'Arpit Gupta' },
    phone: { type: String, default: '+91 7651090588' },
    whatsapp: { type: String, default: '+917651090588' },
    description: { type: String, default: 'Modern & Traditional Readymade Clothing for Men, Women & Kids' },
  },

  // Address
  address: {
    line1: { type: String, default: 'Jagatpur, near Raebareli Chauraha' },
    city: { type: String, default: 'Jagatpur' },
    state: { type: String, default: 'Uttar Pradesh' },
    country: { type: String, default: 'India' },
    googleMapsUrl: { type: String, default: '' },
    // Admin must set actual coordinates after verifying on Google Maps
    latitude: { type: Number },
    longitude: { type: Number },
    placeId: { type: String },
  },

  // Business Hours
  openingHours: {
    weekdays: { type: String, default: '9:00 AM – 9:00 PM' },
    weekends: { type: String, default: '9:00 AM – 10:00 PM' },
    holidays: { type: String, default: 'Open on most holidays' },
    closedOn: { type: String, default: '' },
  },

  // Brand
  logo: { type: String },
  appIcon: { type: String },
  tagline: { type: String, default: '30+ Years of Trust, Love and Family Shopping.' },
  brandStory: { type: String },

  // Banners
  homeBanners: [{
    image: { type: String },
    title: { type: String },
    subtitle: { type: String },
    link: { type: String },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  }],

  // Social media
  social: {
    facebook: { type: String },
    instagram: { type: String },
    youtube: { type: String },
    twitter: { type: String },
  },

  // Delivery
  delivery: {
    freeDeliveryAbove: { type: Number, default: 500 },
    standardCharge: { type: Number, default: 50 },
    deliveryAreas: [{ type: String }],
  },

  // Policies (editable from admin)
  policies: {
    return: { type: String, default: '7-day return policy for unused items with original tags.' },
    exchange: { type: String, default: 'Exchange within 7 days of delivery.' },
    shipping: { type: String, default: 'We deliver locally. Contact us for delivery details.' },
    refund: { type: String, default: 'Refunds processed within 5-7 business days.' },
    privacy: { type: String, default: 'We respect your privacy and never share your data.' },
    terms: { type: String, default: 'By using our app you agree to our terms and conditions.' },
  },

  // Maintenance
  maintenanceMode: { type: Boolean, default: false },
  maintenanceMessage: { type: String },
}, {
  timestamps: true,
});

module.exports = mongoose.model('StoreSettings', storeSettingsSchema);
