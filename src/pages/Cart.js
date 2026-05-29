import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/AppContext';
import './Cart.css';

export default function Cart() {
  const { items, removeItem, updateQty, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) return (
    <div className="cart-empty page-enter">
      <span>🛒</span>
      <h2>Your cart is empty</h2>
      <p>Looks like you haven't added any shoes yet.</p>
      <Link to="/shop" className="btn-primary">Start Shopping</Link>
    </div>
  );

  return (
    <div className="cart-page page-enter">
      <div className="container">
        <div className="cart-header">
          <h1>Your Cart</h1>
          <button className="clear-all" onClick={clearCart}>Clear All</button>
        </div>

        <div className="cart-layout">
          {/* Items */}
          <div className="cart-items">
            {items.map((item, idx) => (
              <div className="cart-item" key={idx}>
                <img src={item.image} alt={item.name} className="item-img" />
                <div className="item-details">
                  <div className="item-top">
                    <div>
                      <span className="item-brand">{item.brand}</span>
                      <h3 className="item-name">{item.name}</h3>
                      <div className="item-options">
                        <span>Size: {item.selectedSize}</span>
                        <span>·</span>
                        <span>Color: {item.selectedColor}</span>
                      </div>
                    </div>
                    <button
                      className="remove-btn"
                      onClick={() => removeItem(item.id, item.selectedSize, item.selectedColor)}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                      </svg>
                    </button>
                  </div>
                  <div className="item-bottom">
                    <div className="qty-control">
                      <button onClick={() => updateQty(item.id, item.selectedSize, item.selectedColor, item.quantity - 1)}>−</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQty(item.id, item.selectedSize, item.selectedColor, item.quantity + 1)}>+</button>
                    </div>
                    <span className="item-price">GH₵ {(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="cart-summary">
            <h2>Order Summary</h2>
            <div className="summary-rows">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>GH₵ {totalPrice.toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Delivery</span>
                <span className="free">Free</span>
              </div>
              <div className="summary-row total">
                <span>Total</span>
                <span>GH₵ {totalPrice.toFixed(2)}</span>
              </div>
            </div>
            <button className="btn-primary checkout-btn" onClick={() => navigate('/checkout')}>
              Proceed to Checkout
            </button>
            <Link to="/shop" className="continue-shopping">← Continue Shopping</Link>
            <div className="momo-note">
              <span>📱</span>
              <span>Pay with <strong>MTN MoMo</strong> at checkout</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
