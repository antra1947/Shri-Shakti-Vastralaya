import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { LanguageProvider } from './context/LanguageContext';
import Header from './components/layout/Header';
import BottomNav from './components/layout/BottomNav';
import FloatingButtons from './components/layout/FloatingButtons';
import './styles/globals.css';

// Lazy-load pages for performance
const HomePage = lazy(() => import('./pages/customer/HomePage'));
const ProductListPage = lazy(() => import('./pages/customer/ProductListPage'));
const ProductDetailPage = lazy(() => import('./pages/customer/ProductDetailPage'));
const CartPage = lazy(() => import('./pages/customer/CartPage'));
const CheckoutPage = lazy(() => import('./pages/customer/CheckoutPage'));
const OrdersPage = lazy(() => import('./pages/customer/OrdersPage'));
const OrderDetailPage = lazy(() => import('./pages/customer/OrdersPage').then(m => ({ default: m.OrderDetailPage })));
const WishlistPage = lazy(() => import('./pages/customer/WishlistPage'));
const ProfilePage = lazy(() => import('./pages/customer/ProfilePage'));
const AuthPage = lazy(() => import('./pages/customer/AuthPage'));
const ReviewPage = lazy(() => import('./pages/customer/ReviewPage'));
const StorePage = lazy(() => import('./pages/customer/StorePage'));

// Admin
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts'));
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders'));
const AdminReviews = lazy(() => import('./pages/admin/AdminReviews'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));

// Simple pages
const SimplePage = ({ title, content }) => (
  <div className="page-container" style={{ padding: '1.5rem' }}>
    <h1 style={{ fontFamily: 'var(--font-heading)', color: 'var(--maroon)', marginBottom: '1rem' }}>{title}</h1>
    <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
      {content || <p>This information will be provided by the store admin.</p>}
    </div>
  </div>
);

const LoadingFallback = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
    <div className="spinner" />
  </div>
);

// Layout wrapper - shows header + bottom nav for customer pages
function CustomerLayout() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  const isAuth = ['/login', '/register'].includes(location.pathname);

  if (isAdmin || isAuth) return null;
  return (
    <>
      <Header />
    </>
  );
}

function BottomNavWrapper() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  const isAuth = ['/login', '/register'].includes(location.pathname);
  if (isAdmin || isAuth) return null;
  return <BottomNav />;
}

function FloatingWrapper() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  const isAuth = ['/login', '/register'].includes(location.pathname);
  if (isAdmin || isAuth) return null;
  return <FloatingButtons />;
}

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <CustomerLayout />
            <Suspense fallback={<LoadingFallback />}>
              <Routes>
                {/* Customer Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/products" element={<ProductListPage />} />
                <Route path="/floor/:floor" element={<ProductListPage />} />
                <Route path="/product/:slug" element={<ProductDetailPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/orders" element={<OrdersPage />} />
                <Route path="/orders/:orderId" element={<OrderDetailPage />} />
                <Route path="/wishlist" element={<WishlistPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/login" element={<AuthPage mode="login" />} />
                <Route path="/register" element={<AuthPage mode="register" />} />
                <Route path="/review/:type/:id?" element={<ReviewPage />} />
                <Route path="/review/store" element={<ReviewPage />} />
                <Route path="/store" element={<StorePage />} />
                <Route path="/categories" element={<ProductListPage />} />

                {/* Info Pages */}
                <Route path="/about" element={<SimplePage title="About Us – Our Story" />} />
                <Route path="/contact" element={<SimplePage title="Contact Us" />} />
                <Route path="/privacy" element={<SimplePage title="Privacy Policy" />} />
                <Route path="/terms" element={<SimplePage title="Terms & Conditions" />} />
                <Route path="/returns" element={<SimplePage title="Return & Exchange Policy" />} />
                <Route path="/faq" element={<SimplePage title="Frequently Asked Questions" />} />
                <Route path="/notifications" element={<SimplePage title="Notifications" />} />
                <Route path="/addresses" element={<ProfilePage />} />

                {/* Admin Routes */}
                <Route path="/admin" element={<AdminDashboard />}>
                  <Route path="products" element={<AdminProducts />} />
                  <Route path="products/new" element={<AdminProducts />} />
                  <Route path="orders" element={<AdminOrders />} />
                  <Route path="reviews" element={<AdminReviews />} />
                  <Route path="settings" element={<AdminSettings />} />
                  <Route path="categories" element={<SimplePage title="Category Management" content={<p>Category management coming soon. Use the seed script to initialize categories, then manage via API.</p>} />} />
                  <Route path="customers" element={<SimplePage title="Customer Management" />} />
                  <Route path="coupons" element={<SimplePage title="Coupon Management" />} />
                </Route>

                {/* 404 */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
            <BottomNavWrapper />
            <FloatingWrapper />

            <Toaster
              position="top-center"
              toastOptions={{
                duration: 3000,
                style: {
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '0.9rem',
                  borderRadius: '12px',
                  maxWidth: '360px',
                },
                success: {
                  style: { background: '#DCFCE7', color: '#15803D', border: '1px solid #BBF7D0' },
                  iconTheme: { primary: '#15803D', secondary: '#DCFCE7' },
                },
                error: {
                  style: { background: '#FEE2E2', color: '#991B1B', border: '1px solid #FECACA' },
                  iconTheme: { primary: '#991B1B', secondary: '#FEE2E2' },
                },
              }}
            />
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}
