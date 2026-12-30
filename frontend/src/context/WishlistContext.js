import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { wishlist as wishlistApi } from '../utils/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchWishlist = useCallback(async () => {
    if (!user) { setWishlist([]); return; }
    try {
      setLoading(true);
      const res = await wishlistApi.get();
      setWishlist(res.wishlist || []);
    } catch {
      // silent fail
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchWishlist(); }, [fetchWishlist]);

  const toggle = async (productId) => {
    if (!user) {
      toast.error('Please log in to save to wishlist.');
      return false;
    }
    try {
      const res = await wishlistApi.toggle(productId);
      await fetchWishlist();
      toast.success(res.message);
      return res.action;
    } catch (err) {
      toast.error(err.message || 'Could not update wishlist.');
      return false;
    }
  };

  const isInWishlist = (productId) =>
    wishlist.some(p => (p._id || p) === productId);

  const moveToCart = async (productId) => {
    try {
      await wishlistApi.moveToCart(productId);
      await fetchWishlist();
      toast.success('Moved to cart!');
    } catch (err) {
      toast.error(err.message || 'Could not move to cart.');
    }
  };

  return (
    <WishlistContext.Provider value={{
      wishlist, loading, wishlistCount: wishlist.length,
      toggle, isInWishlist, moveToCart, fetchWishlist,
    }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
};
