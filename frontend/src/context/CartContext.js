import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartAPI } from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [], itemsPrice: 0, shippingPrice: 0, taxPrice: 0, totalPrice: 0 });
  const [cartLoading, setCartLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!user) { setCart({ items: [], itemsPrice: 0, shippingPrice: 0, taxPrice: 0, totalPrice: 0 }); return; }
    try {
      setCartLoading(true);
      const data = await cartAPI.getCart();
      setCart(data.cart);
    } catch (e) {
      console.error('Cart fetch error:', e);
    } finally {
      setCartLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const addToCart = async (productId, quantity = 1) => {
    const data = await cartAPI.addToCart(productId, quantity);
    await fetchCart();
    return data;
  };

  const updateItem = async (productId, quantity) => {
    await cartAPI.updateCartItem(productId, quantity);
    await fetchCart();
  };

  const removeItem = async (productId) => {
    await cartAPI.removeFromCart(productId);
    await fetchCart();
  };

  const clearCart = async () => {
    await cartAPI.clearCart();
    await fetchCart();
  };

  const applyCoupon = async (code) => {
    const data = await cartAPI.applyCoupon(code);
    await fetchCart();
    return data;
  };

  const cartCount = cart.items?.reduce((t, i) => t + i.quantity, 0) || 0;

  return (
    <CartContext.Provider value={{ cart, cartLoading, cartCount, addToCart, updateItem, removeItem, clearCart, applyCoupon, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
