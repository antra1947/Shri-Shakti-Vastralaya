import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cart as cartApi } from '../utils/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cartData, setCartData] = useState({ items: [], subtotal: 0, deliveryCharge: 0, total: 0, couponDiscount: 0 });
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!user) { setCartData({ items: [], subtotal: 0, deliveryCharge: 0, total: 0 }); return; }
    try {
      setLoading(true);
      const res = await cartApi.get();
      setCartData(res.cart);
    } catch (err) {
      console.error('Cart fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const addToCart = async (productId, quantity = 1, size, color) => {
    try {
      await cartApi.add({ productId, quantity, size, color });
      await fetchCart();
      toast.success('Added to cart!');
    } catch (err) {
      toast.error(err.message || 'Could not add to cart.');
    }
  };

  const updateItem = async (itemId, quantity) => {
    try {
      await cartApi.update(itemId, { quantity });
      await fetchCart();
    } catch (err) {
      toast.error(err.message || 'Could not update cart.');
    }
  };

  const removeItem = async (itemId) => {
    try {
      await cartApi.remove(itemId);
      await fetchCart();
      toast.success('Item removed.');
    } catch (err) {
      toast.error(err.message || 'Could not remove item.');
    }
  };

  const applyCoupon = async (code) => {
    try {
      const res = await cartApi.applyCoupon({ couponCode: code });
      await fetchCart();
      toast.success(res.message);
      return true;
    } catch (err) {
      toast.error(err.message || 'Invalid coupon.');
      return false;
    }
  };

  const removeCoupon = async () => {
    try {
      await cartApi.removeCoupon();
      await fetchCart();
    } catch (err) {
      toast.error('Could not remove coupon.');
    }
  };

  const itemCount = cartData.items?.reduce((sum, i) => sum + i.quantity, 0) || 0;

  return (
    <CartContext.Provider value={{
      cart: cartData, loading, itemCount,
      fetchCart, addToCart, updateItem, removeItem,
      applyCoupon, removeCoupon,
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
