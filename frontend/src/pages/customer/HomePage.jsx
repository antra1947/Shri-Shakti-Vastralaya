import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, Star, Phone, MapPin, MessageCircle, ArrowRight, ShieldCheck, Heart, Truck } from 'lucide-react';
import { products as productsApi, reviews as reviewsApi, store as storeApi } from '../../utils/api';
import ProductCard from '../../components/product/ProductCard';
import { formatPrice } from '../../utils/helpers';
import './HomePage.css';

// Banner Carousel Component
function BannerCarousel({ banners }) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setCurrent(c => (c + 1) % Math.max(banners.length, 1)), 4000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const defaults = [
    {
      title: '30+ Years of Family Shopping',
      subtitle: 'Sarees • Lehengas • Dress Materials',
      cta: 'Shop Ground Floor',
      link: '/floor/ground',
      bg: 'linear-gradient(135deg, #7B1D1D 0%, #A83232 50%, #C9A84C 100%)',
    },
    {
      title: 'Readymade for Every Family',
      subtitle: 'Men • Women • Kids',
      cta: 'Shop First Floor',
      link: '/floor/first',
      bg: 'linear-gradient(135deg, #5C1414 0%, #7B1D1D 50%, #9B2525 100%)',
    },
    {
      title: 'New Arrivals Every Week',
      subtitle: 'Fresh styles for every occasion',
      cta: 'Explore New',
      link: '/products?isNewArrival=true',
      bg: 'linear-gradient(135deg, #2D1B1B 0%, #7B1D1D 60%, #C9A84C 100%)',
    },
  ];

  const slides = banners.length > 0 ? banners : defaults;

  return (
    <div className="banner-carousel">
      <div className="banner-track" style={{ transform: `translateX(-${current * 100}%)` }}>
        {slides.map((b, i) => (
          <Link
            key={i}
            to={b.link || '/products'}
            className="banner-slide"
            style={{ background: b.image ? undefined : (b.bg || defaults[i % defaults.length].bg) }}
          >
            {b.image && <img src={b.image} alt={b.title} className="banner-bg-img" />}
            <div className="banner-overlay">
              <div className="banner-content">
                <p className="banner-eyebrow">✨ Omi Bhaiya Ki Dukan</p>
                <h2 className="banner-title">{b.title}</h2>
                <p className="banner-subtitle">{b.subtitle}</p>
                <span className="banner-cta">{b.cta || 'Shop Now'} →</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="banner-dots">
        {slides.map((_, i) => (
          <button
            key={i}
            className={`banner-dot ${i === current ? 'active' : ''}`}
            onClick={() => setCurrent(i)}
          />
        ))}
      </div>
    </div>
  );
}

// Section wrapper
function Section({ title, subtitle, link, children, className = '' }) {
  return (
    <section className={`home-section ${className}`}>
      <div className="section-header">
        <div>
          <h2 className="section-title">{title}</h2>
          {subtitle && <p className="section-subtitle">{subtitle}</p>}
        </div>
        {link && (
          <Link to={link} className="section-link">
            View All <ChevronRight size={14} />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

// Star rating display
function Stars({ rating, count }) {
  return (
    <div className="stars-row">
      {[1, 2, 3, 4, 5].map(n => (
        <Star key={n} size={12} fill={n <= rating ? '#C9A84C' : 'none'} color="#C9A84C" />
      ))}
      {count > 0 && <span className="review-count">({count})</span>}
    </div>
  );
}

// Product Row
function ProductRow({ products, loading }) {
  if (loading) {
    return (
      <div className="scroll-row">
        {[1, 2, 3].map(i => (
          <div key={i} className="product-card-skeleton shimmer" />
        ))}
      </div>
    );
  }
  if (!products || products.length === 0) return null;
  return (
    <div className="scroll-row">
      {products.map(p => (
        <div key={p._id} className="product-card-wrap">
          <ProductCard product={p} />
        </div>
      ))}
    </div>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState(null);
  const [newArrivals, setNewArrivals] = useState([]);
  const [bestsellers, setBestsellers] = useState([]);
  const [trending, setTrending] = useState([]);
  const [sarees, setSarees] = useState([]);
  const [readymade, setReadymade] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [settingsRes, newRes, bestRes, trendRes, sareeRes, readyRes, reviewRes] = await Promise.allSettled([
          storeApi.getSettings(),
          productsApi.getAll({ isNewArrival: 'true', limit: 10 }),
          productsApi.getAll({ isBestseller: 'true', limit: 10 }),
          productsApi.getAll({ isTrending: 'true', limit: 10 }),
          productsApi.getAll({ floor: 'ground', limit: 10 }),
          productsApi.getAll({ floor: 'first', limit: 10 }),
          reviewsApi.getStore({ featured: 'true' }),
        ]);

        if (settingsRes.status === 'fulfilled') setSettings(settingsRes.value.settings);
        if (newRes.status === 'fulfilled') setNewArrivals(newRes.value.products || []);
        if (bestRes.status === 'fulfilled') setBestsellers(bestRes.value.products || []);
        if (trendRes.status === 'fulfilled') setTrending(trendRes.value.products || []);
        if (sareeRes.status === 'fulfilled') setSarees(sareeRes.value.products || []);
        if (readyRes.status === 'fulfilled') setReadymade(readyRes.value.products || []);
        if (reviewRes.status === 'fulfilled') setReviews(reviewRes.value.reviews || []);
      } catch (err) {
        console.error('Homepage load error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  return (
    <div className="home-page page-container">
      {/* Banner Carousel */}
      <BannerCarousel banners={settings?.homeBanners?.filter(b => b.isActive) || []} />

      {/* Welcome Message */}
      <div className="welcome-strip">
        <p className="welcome-text">
          🙏 <strong>Jagatpur's trusted family store</strong> — 30+ years of bringing families closer through fashion, trust and tradition.
        </p>
      </div>

      {/* Shop by Floor */}
      <Section title="Shop by Floor" subtitle="Two floors, one family">
        <div className="floor-cards">
          <Link to="/floor/ground" className="floor-card floor-ground">
            <div className="floor-card-inner">
              <div className="floor-emoji">🏪</div>
              <div className="floor-badge">Ground Floor</div>
              <h3 className="floor-name">Shri Shakti Vastralaya</h3>
              <p className="floor-desc">Sarees • Lehengas • Dress Materials</p>
              <div className="floor-owner">Owner: Omi Gupta</div>
              <span className="floor-cta">Shop Now →</span>
            </div>
          </Link>

          <Link to="/floor/first" className="floor-card floor-first">
            <div className="floor-card-inner">
              <div className="floor-emoji">🏬</div>
              <div className="floor-badge">First Floor</div>
              <h3 className="floor-name">Arpit Gupta Parivar Collections</h3>
              <p className="floor-desc">Men • Women • Kids Readymade</p>
              <div className="floor-owner">Owner: Arpit Gupta</div>
              <span className="floor-cta">Shop Now →</span>
            </div>
          </Link>
        </div>
      </Section>

      {/* Shop by Category */}
      <Section title="Shop by Category" subtitle="Find exactly what you need">
        <div className="scroll-row">
          {[
            { label: 'Sarees', emoji: '🥻', link: '/products?category=sarees' },
            { label: 'Lehengas', emoji: '👘', link: '/products?category=lehengas' },
            { label: 'Kurtis', emoji: '👗', link: '/products?subcategory=kurtis' },
            { label: "Men's Shirts", emoji: '👔', link: '/products?subcategory=shirts' },
            { label: 'Kids', emoji: '🧒', link: '/products?category=kids-clothing' },
            { label: 'Dress Material', emoji: '🧵', link: '/products?category=dress-materials' },
            { label: 'Bridal', emoji: '💍', link: '/products?subcategory=bridal-lehengas' },
            { label: 'Towels', emoji: '🛁', link: '/products?category=towels' },
          ].map(cat => (
            <Link key={cat.label} to={cat.link} className="cat-pill">
              <span className="cat-emoji">{cat.emoji}</span>
              <span className="cat-label">{cat.label}</span>
            </Link>
          ))}
        </div>
      </Section>

      {/* New Arrivals */}
      {(loading || newArrivals.length > 0) && (
        <Section title="✨ New Arrivals" subtitle="Fresh stock every week" link="/products?isNewArrival=true">
          <ProductRow products={newArrivals} loading={loading} />
        </Section>
      )}

      {/* Best Sellers */}
      {(loading || bestsellers.length > 0) && (
        <Section title="🏆 Best Sellers" subtitle="Most loved by our customers" link="/products?isBestseller=true">
          <ProductRow products={bestsellers} loading={loading} />
        </Section>
      )}

      {/* Trending */}
      {(loading || trending.length > 0) && (
        <Section title="🔥 Trending Now" link="/products?isTrending=true">
          <ProductRow products={trending} loading={loading} />
        </Section>
      )}

      {/* Saree Collection Banner */}
      <div className="collection-banner saree-banner">
        <div className="collection-banner-content">
          <p className="collection-eyebrow">Ground Floor</p>
          <h3>Saree Collection</h3>
          <p>From daily wear to bridal — sarees for every occasion</p>
          <Link to="/floor/ground" className="btn btn-gold btn-sm">Explore Sarees</Link>
        </div>
      </div>

      {/* Ground Floor Sarees */}
      {(loading || sarees.length > 0) && (
        <Section title="🥻 Sarees & Textiles" subtitle="Shri Shakti Vastralaya" link="/floor/ground">
          <ProductRow products={sarees} loading={loading} />
        </Section>
      )}

      {/* Budget Shopping */}
      <Section title="💰 Budget Shopping" subtitle="Quality clothing under ₹499">
        <div className="budget-grid">
          {[
            { label: 'Sarees Under ₹499', link: '/products?floor=ground&maxPrice=499', emoji: '🥻' },
            { label: 'Kurtis Under ₹499', link: '/products?subcategory=kurtis&maxPrice=499', emoji: '👗' },
            { label: 'T-Shirts Under ₹299', link: '/products?subcategory=t-shirts&maxPrice=299', emoji: '👕' },
            { label: 'Kids Under ₹399', link: '/products?floor=first&maxPrice=399', emoji: '🧒' },
          ].map(item => (
            <Link key={item.label} to={item.link} className="budget-card">
              <span className="budget-emoji">{item.emoji}</span>
              <span>{item.label}</span>
              <ChevronRight size={14} />
            </Link>
          ))}
        </div>
      </Section>

      {/* Bridal Collection Banner */}
      <div className="collection-banner bridal-banner">
        <div className="collection-banner-content">
          <p className="collection-eyebrow">✨ Wedding Special</p>
          <h3>Bridal Collection</h3>
          <p>Your perfect bridal look awaits</p>
          <Link to="/products?subcategory=bridal-lehengas" className="btn btn-gold btn-sm">View Collection</Link>
        </div>
      </div>

      {/* First Floor Readymade */}
      {(loading || readymade.length > 0) && (
        <Section title="👔 Readymade Clothing" subtitle="Arpit Gupta Parivar Collections" link="/floor/first">
          <ProductRow products={readymade} loading={loading} />
        </Section>
      )}

      {/* Features Strip */}
      <div className="features-strip">
        {[
          { icon: <Truck size={22} />, title: 'Local Delivery', desc: 'Delivered to your door' },
          { icon: <ShieldCheck size={22} />, title: '7-Day Return', desc: 'Easy return policy' },
          { icon: <Heart size={22} />, title: '30+ Years Trust', desc: 'Trusted by generations' },
        ].map(f => (
          <div key={f.title} className="feature-item">
            <div className="feature-icon">{f.icon}</div>
            <div>
              <p className="feature-title">{f.title}</p>
              <p className="feature-desc">{f.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Customer Love Wall */}
      {reviews.length > 0 && (
        <Section title="💬 Customer Love" subtitle="What our customers say">
          <div className="reviews-row scroll-row">
            {reviews.map(r => (
              <div key={r._id} className="review-card">
                <Stars rating={r.rating} />
                <p className="review-comment">"{r.comment}"</p>
                <p className="review-author">— {r.customerName || 'Happy Customer'}</p>
                {r.floor && (
                  <p className="review-floor">
                    {r.floor === 'ground' ? 'Shri Shakti Vastralaya' : 'Parivar Collections'}
                  </p>
                )}
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '0.75rem' }}>
            <Link to="/review/store" className="btn btn-secondary btn-sm" style={{ display: 'inline-flex' }}>
              Share Your Experience
            </Link>
          </div>
        </Section>
      )}

      {/* 30+ Years of Trust */}
      <section className="trust-section">
        <div className="trust-content">
          <div className="ornament">🕌</div>
          <h2 className="trust-title">30+ Years of Trust and Family Tradition</h2>
          <p className="trust-text">
            More than 30 years of bringing families closer through fashion, trust and tradition. 
            Generations of families from Jagatpur and beyond have trusted Omi Bhaiya Ki Dukan 
            for their most precious moments — weddings, festivals, and everyday life.
          </p>
          <p className="trust-text">
            From the finest sarees and bridal lehengas on the ground floor to the complete 
            readymade collection for men, women, and kids on the first floor — we are your 
            family's one-stop clothing destination.
          </p>
          <div className="trust-values">
            <div className="trust-value">
              <span className="trust-value-icon">🤝</span>
              <span>Trusted by Families</span>
            </div>
            <div className="trust-value">
              <span className="trust-value-icon">⭐</span>
              <span>Premium Quality</span>
            </div>
            <div className="trust-value">
              <span className="trust-value-icon">💎</span>
              <span>Personal Service</span>
            </div>
          </div>
          <Link to="/about" className="btn btn-secondary" style={{ marginTop: '1rem' }}>
            Our Story →
          </Link>
        </div>
      </section>

      {/* Visit Our Store */}
      <Section title="📍 Visit Our Store">
        <div className="store-info-card card">
          <div className="store-map-placeholder">
            <MapPin size={32} color="#7B1D1D" />
            <p>Jagatpur, near Raebareli Chauraha</p>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Uttar Pradesh, India</p>
          </div>

          <div className="store-floors">
            <div className="store-floor">
              <h4>🏪 Ground Floor – Shri Shakti Vastralaya</h4>
              <p>Sarees, Lehengas, Dress Materials & More</p>
              <div className="store-contacts">
                <a href="tel:+919140473977" className="contact-link">
                  <Phone size={14} /> +91 9140473977
                </a>
                <a href="tel:+919415953951" className="contact-link">
                  <Phone size={14} /> +91 9415953951
                </a>
                <a href="https://wa.me/919140473977" target="_blank" rel="noopener noreferrer" className="contact-link whatsapp">
                  <MessageCircle size={14} /> WhatsApp
                </a>
              </div>
            </div>

            <div className="divider" />

            <div className="store-floor">
              <h4>🏬 First Floor – Arpit Gupta Parivar Collections</h4>
              <p>Men's, Women's & Kids' Readymade Clothing</p>
              <div className="store-contacts">
                <a href="tel:+917651090588" className="contact-link">
                  <Phone size={14} /> +91 7651090588
                </a>
                <a href="https://wa.me/917651090588" target="_blank" rel="noopener noreferrer" className="contact-link whatsapp">
                  <MessageCircle size={14} /> WhatsApp
                </a>
              </div>
            </div>
          </div>

          <div className="store-hours">
            <p>🕐 <strong>Open:</strong> Monday to Sunday, 9:00 AM – 9:00 PM</p>
          </div>

          <Link to="/store" className="btn btn-primary btn-full" style={{ margin: '1rem 0 0' }}>
            Get Directions
          </Link>
        </div>
      </Section>

      {/* Footer */}
      <footer className="app-footer">
        <div className="footer-logo">
          <span className="footer-brand">Omi Bhaiya Ki Dukan</span>
          <p className="footer-tagline">"30+ Years of Trust, Love and Family Shopping."</p>
        </div>

        <div className="ornament divider-gold">✦</div>

        <div className="footer-stores">
          <div>
            <p className="footer-store-name">🏪 Shri Shakti Vastralaya</p>
            <p className="footer-store-sub">Ground Floor • Textiles & Traditional Wear</p>
          </div>
          <div>
            <p className="footer-store-name">🏬 Arpit Gupta Parivar Collections</p>
            <p className="footer-store-sub">First Floor • Readymade Clothing</p>
          </div>
        </div>

        <div className="footer-links">
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/returns">Returns</Link>
          <Link to="/faq">FAQ</Link>
        </div>

        <div className="footer-address">
          <MapPin size={12} /> Jagatpur, near Raebareli Chauraha, Uttar Pradesh, India
        </div>

        <p className="footer-copy">© {new Date().getFullYear()} Omi Bhaiya Ki Dukan. All rights reserved.</p>

        <div className="footer-review-cta">
          <Link to="/review/store">📱 Scan QR to Leave a Review</Link>
        </div>
      </footer>
    </div>
  );
}
