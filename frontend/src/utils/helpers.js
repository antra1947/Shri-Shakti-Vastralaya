export const formatPrice = (price) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price);

export const formatDate = (date) =>
  new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(date));

export const truncate = (str, n) => str?.length > n ? str.slice(0, n) + '…' : str;

export const getDiscountPercentage = (original, selling) =>
  original > selling ? Math.round(((original - selling) / original) * 100) : 0;

export const buildWhatsAppMessage = ({ customerName, productName, productId, size, color, quantity, price, floor }) => {
  const lines = [
    `🛍️ *Order Enquiry - Omi Bhaiya Ki Dukan*`,
    ``,
    `👤 Customer: ${customerName || 'Guest'}`,
    `📦 Product: ${productName}`,
    productId ? `🆔 Product ID: ${productId}` : '',
    size ? `📏 Size: ${size}` : '',
    color ? `🎨 Colour: ${color}` : '',
    quantity ? `🔢 Quantity: ${quantity}` : '',
    price ? `💰 Price: ₹${price}` : '',
    floor ? `🏬 Floor: ${floor === 'ground' ? 'Ground Floor - Shri Shakti Vastralaya' : 'First Floor - Arpit Gupta Parivar Collections'}` : '',
    ``,
    `Please confirm availability and delivery details.`,
  ].filter(Boolean);
  return encodeURIComponent(lines.join('\n'));
};

export const getWhatsAppLink = (phone, message) => {
  const cleaned = phone.replace(/\D/g, '');
  return `https://wa.me/${cleaned}?text=${message}`;
};

export const getCallLink = (phone) => `tel:${phone.replace(/\s/g, '')}`;

export const getOrderStatusColor = (status) => {
  const colors = {
    placed: '#F59E0B',
    confirmed: '#3B82F6',
    processing: '#8B5CF6',
    packed: '#06B6D4',
    shipped: '#10B981',
    out_for_delivery: '#F97316',
    delivered: '#22C55E',
    cancelled: '#EF4444',
    return_requested: '#F59E0B',
    returned: '#6B7280',
    refund_initiated: '#8B5CF6',
    refunded: '#6B7280',
  };
  return colors[status] || '#6B7280';
};

export const getOrderStatusLabel = (status) => {
  const labels = {
    placed: 'Order Placed',
    confirmed: 'Order Confirmed',
    processing: 'Processing',
    packed: 'Packed',
    shipped: 'Shipped',
    out_for_delivery: 'Out for Delivery',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
    return_requested: 'Return Requested',
    returned: 'Returned',
    refund_initiated: 'Refund Initiated',
    refunded: 'Refunded',
  };
  return labels[status] || status;
};

export const validatePincode = (pin) => /^\d{6}$/.test(pin);

export const slugify = (text) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const getFloorName = (floor) =>
  floor === 'ground' ? 'Shri Shakti Vastralaya' : 'Arpit Gupta Parivar Collections';

export const getFloorContact = (floor) =>
  floor === 'ground'
    ? ['+91 9140473977', '+91 9415953951']
    : ['+91 7651090588'];

export const getFloorWhatsApp = (floor) =>
  floor === 'ground' ? '+919140473977' : '+917651090588';
