import React, { createContext, useContext, useState, useEffect } from 'react';
import { orderAPI } from '../services/api';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('nexus_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [discountCode, setDiscountCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);

  useEffect(() => {
    localStorage.setItem('nexus_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product, quantity = 1) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id || item.product_id === product.id);
      if (existing) {
        return prev.map(item =>
          (item.id === product.id || item.product_id === product.id)
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, {
        id: product.id || product.product_id,
        product_id: product.id || product.product_id,
        name: product.name || product.product_name,
        price: parseFloat(product.price),
        category: product.category,
        image_url: product.image_url,
        quantity
      }];
    });
    setIsDrawerOpen(true);
  };

  const removeFromCart = (productId) => {
    setCartItems(prev => prev.filter(item => item.id !== productId && item.product_id !== productId));
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCartItems(prev => prev.map(item =>
      (item.id === productId || item.product_id === productId)
        ? { ...item, quantity }
        : item
    ));
  };

  const clearCart = () => {
    setCartItems([]);
    setDiscountAmount(0);
    setDiscountCode('');
  };

  const applyDiscount = (code) => {
    if (code.trim().toUpperCase() === 'SAVE15') {
      setDiscountAmount(subtotal * 0.15);
      setDiscountCode('SAVE15');
      return { success: true, message: '15% discount applied!' };
    } else if (code.trim().toUpperCase() === 'VIP20') {
      setDiscountAmount(subtotal * 0.20);
      setDiscountCode('VIP20');
      return { success: true, message: '20% VIP discount applied!' };
    }
    return { success: false, message: 'Invalid promo code' };
  };

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const total = Math.max(0, subtotal - discountAmount);
  const totalItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const checkout = async (shippingAddress) => {
    if (cartItems.length === 0) return;
    setIsCheckingOut(true);
    try {
      const itemsPayload = cartItems.map(it => ({
        product_id: it.product_id || it.id,
        quantity: it.quantity
      }));
      const res = await orderAPI.createOrder({
        items: itemsPayload,
        discount_amount: discountAmount,
        shipping_address: shippingAddress || '123 Main St, Tech City'
      });
      if (res.data.success) {
        clearCart();
        setIsDrawerOpen(false);
        return res.data;
      }
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      isDrawerOpen,
      setIsDrawerOpen,
      subtotal,
      total,
      totalItemCount,
      discountAmount,
      discountCode,
      applyDiscount,
      checkout,
      isCheckingOut
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
