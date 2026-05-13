import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    if (user) fetchCart();
    else { setCartItems([]); setCartCount(0); }
  }, [user]);

  const fetchCart = async () => {
    try {
      const res = await axios.get('/api/cart');
      setCartItems(res.data);
      setCartCount(res.data.reduce((sum, i) => sum + i.quantity, 0));
    } catch {}
  };

  const addToCart = async (productId, qty = 1) => {
    await axios.post('/api/cart', { product_id: productId, quantity: qty });
    await fetchCart();
  };

  const updateCart = async (productId, qty) => {
    await axios.put(`/api/cart/${productId}`, { quantity: qty });
    await fetchCart();
  };

  const removeFromCart = async (productId) => {
    await axios.delete(`/api/cart/${productId}`);
    await fetchCart();
  };

  const clearCart = () => { setCartItems([]); setCartCount(0); };

  return (
    <CartContext.Provider value={{ cartItems, cartCount, addToCart, updateCart, removeFromCart, clearCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
