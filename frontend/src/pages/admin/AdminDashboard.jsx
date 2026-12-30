import React, { useState, useEffect } from 'react';
import { Link, useNavigate, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Package, Grid, ShoppingBag, Users,
  Tag, MessageSquare, Settings, LogOut, Menu, X,
  TrendingUp, AlertTriangle, CheckCircle, Clock
} from 'lucide-react';
import { adminApi } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { formatPrice } from '../../utils/helpers';
import toast from 'react-hot-toast';
import './AdminDashboard.css';

const NAV_ITEMS = [
  { to: '/admin', icon: <LayoutDashboard size={18} />, label: 'Dashboard', exact: true },
  { to: '/admin/products', icon: <Package size={18} />, label: 'Products' },
  { to: '/admin/categories', icon: <Grid size={18} />, label: 'Categories' },
  { to: '/admin/orders', icon: <ShoppingBag size={18} />, label: 'Orders' },
  { to: '/admin/customers', icon: <Users size={18} />, label: 'Customers' },
  { to: '/admin/coupons', icon: <Tag size={18} />, label: 'Coupons' },
  { to: '/admin/reviews', icon: <MessageSquare size={18} />, label: 'Reviews' },
  { to: '/admin/settings', icon: <Settings size={18} />, label: 'Settings' },
];

function StatCard({ title, value, icon, color, sub }) {
  return (
    <div className="stat-card" style={{ borderLeft: `4px solid ${color}` }}>
      <div className="stat-icon" style={{ background: color + '15', color }}>{icon}</div>
      <div className="stat-info">
        <p className="stat-value">{value}</p>
        <p className="stat-title">{title}</p>
        {sub && <p className="stat-sub">{sub}</p>}
      </div>
    </div>
  );
}

function AdminHome() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getStats()
      .then(res => setStats(res.stats))
      .catch(() => toast.error('Could not load stats.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="admin-loading"><div className="spinner" /></div>;

  return (
    <div className="admin-home">
      <h1 className="admin-page-title">Dashboard Overview</h1>

      <div className="stats-grid">
        <StatCard title="Total Revenue" value={formatPrice(stats?.totalRevenue || 0)} icon={<TrendingUp size={22} />} color="#22C55E" />
        <StatCard title="Total Orders" value={stats?.totalOrders || 0} icon={<ShoppingBag size={22} />} color="#3B82F6" />
        <StatCard title="Pending Orders" value={stats?.pendingOrders || 0} icon={<Clock size={22} />} color="#F59E0B" />
        <StatCard title="Delivered" value={stats?.deliveredOrders || 0} icon={<CheckCircle size={22} />} color="#10B981" />
        <StatCard title="Customers" value={stats?.totalCustomers || 0} icon={<Users size={22} />} color="#8B5CF6" />
        <StatCard title="Total Products" value={stats?.totalProducts || 0} icon={<Package size={22} />} color="#06B6D4" />
        <StatCard title="Cancelled" value={stats?.cancelledOrders || 0} icon={<X size={22} />} color="#EF4444" />
        <StatCard title="Low Stock" value={stats?.lowStockProducts || 0} icon={<AlertTriangle size={22} />} color="#F97316" sub="items ≤ 10 units" />
      </div>

      <div className="admin-quick-actions">
        <h2>Quick Actions</h2>
        <div className="quick-action-grid">
          <Link to="/admin/products/new" className="quick-action">
            <Package size={20} /> Add Product
          </Link>
          <Link to="/admin/orders" className="quick-action">
            <ShoppingBag size={20} /> View Orders
          </Link>
          <Link to="/admin/reviews" className="quick-action">
            <MessageSquare size={20} /> Review Approvals
          </Link>
          <Link to="/admin/settings" className="quick-action">
            <Settings size={20} /> Store Settings
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!user || user.role !== 'admin') {
    navigate('/login');
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/');
    toast.success('Logged out.');
  };

  const isActive = (path, exact) => exact
    ? location.pathname === path
    : location.pathname.startsWith(path);

  const isRoot = location.pathname === '/admin';

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-header">
          <div className="admin-logo">
            <div className="admin-logo-icon">ॐ</div>
            <div>
              <p className="admin-logo-title">Admin Panel</p>
              <p className="admin-logo-sub">Omi Bhaiya Ki Dukan</p>
            </div>
          </div>
          <button className="sidebar-close" onClick={() => setSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <nav className="admin-nav">
          {NAV_ITEMS.map(item => (
            <Link
              key={item.to}
              to={item.to}
              className={`admin-nav-item ${isActive(item.to, item.exact) ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-user">
            <div className="admin-user-avatar">{user.name.charAt(0)}</div>
            <div>
              <p className="admin-user-name">{user.name}</p>
              <p className="admin-user-role">Administrator</p>
            </div>
          </div>
          <button className="admin-logout" onClick={handleLogout}>
            <LogOut size={16} /> Logout
          </button>
          <Link to="/" className="admin-view-site">← View Site</Link>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && <div className="admin-overlay" onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <div className="admin-main">
        <header className="admin-topbar">
          <button className="admin-menu-btn" onClick={() => setSidebarOpen(true)}>
            <Menu size={22} />
          </button>
          <h1 className="admin-topbar-title">
            {NAV_ITEMS.find(n => isActive(n.to, n.exact))?.label || 'Admin'}
          </h1>
          <Link to="/" className="admin-site-link">View Site ↗</Link>
        </header>

        <div className="admin-content">
          {isRoot ? <AdminHome /> : <Outlet />}
        </div>
      </div>
    </div>
  );
}
