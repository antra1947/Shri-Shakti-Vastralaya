import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Grid, Heart, ShoppingBag, User } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useLang } from '../../context/LanguageContext';
import './BottomNav.css';

export default function BottomNav() {
  const { itemCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { t } = useLang();
  const location = useLocation();

  const navItems = [
    { to:'/', icon:Home, labelKey:'home', exact:true },
    { to:'/categories', icon:Grid, labelKey:'categories' },
    { to:'/wishlist', icon:Heart, labelKey:'wishlist', badge:wishlistCount },
    { to:'/cart', icon:ShoppingBag, labelKey:'cart', badge:itemCount },
    { to:'/profile', icon:User, labelKey:'profile' },
  ];

  return (
    <nav className="bottom-nav safe-bottom">
      {navItems.map(({ to, icon:Icon, labelKey, exact, badge }) => {
        const isActive = exact ? location.pathname===to : location.pathname.startsWith(to);
        return (
          <NavLink key={to} to={to} className={`nav-item ${isActive?'active':''}`}>
            <div className="nav-icon-wrap">
              <Icon size={22} strokeWidth={isActive?2.5:1.75}/>
              {badge > 0 && <span className="nav-badge">{badge>99?'99+':badge}</span>}
            </div>
            <span className="nav-label">{t(labelKey)}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
