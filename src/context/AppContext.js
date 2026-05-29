import React, { createContext, useContext, useReducer, useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

// ─── CART CONTEXT ────────────────────────────────────────────
const CartContext = createContext();

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existing = state.items.find(
        i => i._id === action.payload._id &&
             i.selectedSize === action.payload.selectedSize &&
             i.selectedColor === action.payload.selectedColor
      );
      if (existing) {
        return {
          ...state,
          items: state.items.map(i =>
            i._id === action.payload._id &&
            i.selectedSize === action.payload.selectedSize &&
            i.selectedColor === action.payload.selectedColor
              ? { ...i, quantity: i.quantity + 1 } : i
          ),
        };
      }
      return { ...state, items: [...state.items, { ...action.payload, quantity: 1 }] };
    }
    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter(i =>
          !(i._id === action.payload._id &&
            i.selectedSize === action.payload.selectedSize &&
            i.selectedColor === action.payload.selectedColor)
        ),
      };
    case 'UPDATE_QTY':
      return {
        ...state,
        items: state.items
          .map(i =>
            i._id === action.payload._id &&
            i.selectedSize === action.payload.selectedSize &&
            i.selectedColor === action.payload.selectedColor
              ? { ...i, quantity: action.payload.quantity } : i
          )
          .filter(i => i.quantity > 0),
      };
    case 'CLEAR_CART':
      return { ...state, items: [] };
    default:
      return state;
  }
};

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });

  const addItem = (product, selectedSize, selectedColor) => {
    dispatch({ type: 'ADD_ITEM', payload: { ...product, selectedSize, selectedColor } });
    toast.success('Added to cart!', { icon: '🛒' });
  };
  const removeItem = (_id, selectedSize, selectedColor) =>
    dispatch({ type: 'REMOVE_ITEM', payload: { _id, selectedSize, selectedColor } });
  const updateQty = (_id, selectedSize, selectedColor, quantity) =>
    dispatch({ type: 'UPDATE_QTY', payload: { _id, selectedSize, selectedColor, quantity } });
  const clearCart = () => dispatch({ type: 'CLEAR_CART' });

  const totalItems = state.items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = state.items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items: state.items, addItem, removeItem, updateQty, clearCart, totalItems, totalPrice }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);

// ─── AUTH CONTEXT ────────────────────────────────────────────
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ka_user')) || null; } catch { return null; }
  });

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    setUser(data.user);
    localStorage.setItem('ka_user', JSON.stringify(data.user));
    localStorage.setItem('ka_token', data.token);
    return data.user;
  };

  const register = async (name, email, phone, password) => {
    const { data } = await api.post('/auth/register', { name, email, phone, password });
    setUser(data.user);
    localStorage.setItem('ka_user', JSON.stringify(data.user));
    localStorage.setItem('ka_token', data.token);
    return data.user;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('ka_user');
    localStorage.removeItem('ka_token');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isLoggedIn: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
