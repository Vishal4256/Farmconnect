import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartAPI } from '../services/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { isAuthenticated, role } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [summary, setSummary] = useState({
    item_count: 0,
    direct_total: 0,
    traditional_total: 0,
    platform_fee: 0,
    delivery_fee: 0,
    total_amount: 0,
    total_savings: 0,
    savings_percent: 0,
  });
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated || role !== 'consumer') return;
    try {
      setLoading(true);
      const res = await cartAPI.get();
      if (res.data) {
        setCartItems(res.data.items || []);
        setSummary(res.data.summary || {});
      }
    } catch (err) {
      console.error('Failed to fetch cart:', err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, role]);

  useEffect(() => {
    if (isAuthenticated && role === 'consumer') {
      fetchCart();
    } else {
      setCartItems([]);
      setSummary({
        item_count: 0,
        direct_total: 0,
        traditional_total: 0,
        platform_fee: 0,
        delivery_fee: 0,
        total_amount: 0,
        total_savings: 0,
        savings_percent: 0,
      });
    }
  }, [isAuthenticated, role, fetchCart]);

  const addToCart = async (product, quantity = 1) => {
    if (!isAuthenticated) {
      toast.error('Please log in to add items to your cart.');
      return false;
    }
    if (role !== 'consumer') {
      toast.error('Only consumer accounts can add items to the cart. Please sign in with a consumer account.');
      return false;
    }
    try {
      await cartAPI.add(product.id || product._id, quantity);
      toast.success(`Added ${quantity} ${product.unit || 'unit'} of ${product.title} to cart!`);
      await fetchCart();
      return true;
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not add to cart.');
      return false;
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      await cartAPI.update(itemId, quantity);
      await fetchCart();
    } catch (err) {
      toast.error('Failed to update quantity.');
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      await cartAPI.remove(itemId);
      toast.success('Item removed from cart');
      await fetchCart();
    } catch (err) {
      toast.error('Failed to remove item.');
    }
  };

  const clearCart = async () => {
    try {
      await cartAPI.clear();
      setCartItems([]);
      await fetchCart();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        summary,
        cartCount: summary.item_count || cartItems.reduce((acc, i) => acc + (i.quantity || 1), 0),
        loading,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        refreshCart: fetchCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
