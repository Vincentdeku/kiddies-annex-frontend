import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/AppContext';
import { useAuth } from '../context/AppContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import '../pages/Checkout.css';

export default function Checkout() {
  const { items, totalPrice, clearCart } = useCart();
  const { user, isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: '',
    city: 'Accra',
    region: 'Greater Accra',
  });
  const [momoNumber, setMomoNumber] = useState('');
  const [processing, setProcessing] = useState(false);
  const [promptSent, setPromptSent] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [referenceId, setReferenceId] = useState(null);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderDetails, setOrderDetails] = useState(null);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  // Not logged in — redirect to login
  if (!isLoggedIn) {
    return (
      <div className="checkout-page page-enter">
        <div className="container" style={{ textAlign: 'center', paddingTop: 60 }}>
          <h2>Please sign in to checkout</h2>
          <p style={{ color: 'var(--gray-400)', margin: '16px 0 28px' }}>You need an account to place an order.</p>
          <Link to="/login" className="btn-primary">Sign In</Link>
        </div>
      </div>
    );
  }

  if (items.length === 0 && !orderPlaced) {
    return (
      <div className="checkout-page page-enter">
        <div className="container" style={{ textAlign: 'center', paddingTop: 60 }}>
          <h2>Your cart is empty</h2>
          <Link to="/shop" className="btn-primary" style={{ marginTop: 20, display: 'inline-flex' }}>Go Shopping</Link>
        </div>
      </div>
    );
  }

  // Step 1 → Step 2: Create order in backend
  const handleProceedToPayment = async () => {
    if (!form.name || !form.phone || !form.address) { toast.error('Please fill in all required fields.'); return; }
    setProcessing(true);
    try {
      const orderItems = items.map(item => ({
        product: item._id,
        quantity: item.quantity,
        selectedSize: item.selectedSize,
        selectedColor: item.selectedColor,
      }));

      const { data } = await api.post('/orders', {
        items: orderItems,
        deliveryAddress: { address: form.address, city: form.city, region: form.region },
        momoNumber,
      });

      setOrderId(data.order._id);
      setOrderDetails(data.order);
      setStep(2);
      toast.success('Order created! Now complete payment.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create order.');
    } finally {
      setProcessing(false);
    }
  };

  // Send MoMo payment prompt
  const handleSendPrompt = async () => {
    if (!momoNumber || momoNumber.replace(/\s/g, '').length < 10) {
      toast.error('Please enter a valid MTN MoMo number.'); return;
    }
    setProcessing(true);
    try {
      const { data } = await api.post('/payment/request', { orderId, momoNumber });
      setReferenceId(data.referenceId);
      setPromptSent(true);
      toast.success('Payment prompt sent! Check your phone. 📱');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send payment prompt.');
    } finally {
      setProcessing(false);
    }
  };

  // Verify payment after customer approves on phone
  const handleVerifyPayment = async () => {
    setProcessing(true);
    try {
      const { data } = await api.get(`/payment/verify/${referenceId}?orderId=${orderId}`);
      if (data.status === 'SUCCESSFUL') {
        clearCart();
        setOrderPlaced(true);
        toast.success('Payment confirmed! Order placed! 🎉');
      } else if (data.status === 'FAILED') {
        toast.error('Payment failed. Please try again.');
        setPromptSent(false);
      } else {
        toast('Payment still pending. Please approve on your phone first.', { icon: '⏳' });
      }
    } catch (err) {
      toast.error('Could not verify payment. Try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (orderPlaced) return (
    <div className="order-success page-enter">
      <div className="success-card">
        <div className="success-icon">✓</div>
        <h1>Order Confirmed!</h1>
        <p>Thank you, <strong>{form.name}</strong>! Your order has been placed successfully.</p>
        <div className="order-info">
          <div className="order-row"><span>Order ID</span><strong>#{orderId?.slice(-6).toUpperCase()}</strong></div>
          <div className="order-row"><span>Amount Paid</span><strong>GH₵ {orderDetails?.total?.toFixed(2)}</strong></div>
          <div className="order-row"><span>Delivery to</span><strong>{form.city}</strong></div>
          <div className="order-row"><span>Payment</span><strong>MTN MoMo ✓</strong></div>
        </div>
        <p className="sms-note">📱 A confirmation SMS will be sent to {form.phone}</p>
        <button className="btn-primary" onClick={() => navigate('/shop')}>Continue Shopping</button>
      </div>
    </div>
  );

  return (
    <div className="checkout-page page-enter">
      <div className="container">
        <h1 className="checkout-title">Checkout</h1>

        {/* Stepper */}
        <div className="stepper">
          {['Delivery Details', 'Payment', 'Confirm'].map((s, i) => (
            <React.Fragment key={i}>
              <div className={`step ${step > i + 1 ? 'done' : ''} ${step === i + 1 ? 'active' : ''}`}>
                <div className="step-circle">{step > i + 1 ? '✓' : i + 1}</div>
                <span>{s}</span>
              </div>
              {i < 2 && <div className={`step-line ${step > i + 1 ? 'done' : ''}`} />}
            </React.Fragment>
          ))}
        </div>

        <div className="checkout-layout">
          <div className="checkout-main">
            {/* Step 1 — Delivery */}
            {step === 1 && (
              <div className="checkout-card">
                <h2>Delivery Information</h2>
                <div className="form-grid">
                  <div className="form-field full"><label>Full Name</label><input name="name" value={form.name} onChange={handleChange} placeholder="John Doe" /></div>
                  <div className="form-field"><label>Email</label><input name="email" type="email" value={form.email} onChange={handleChange} placeholder="john@example.com" /></div>
                  <div className="form-field"><label>Phone Number</label><input name="phone" value={form.phone} onChange={handleChange} placeholder="024 XXX XXXX" /></div>
                  <div className="form-field full"><label>Delivery Address</label><input name="address" value={form.address} onChange={handleChange} placeholder="Street, Landmark, Area" /></div>
                  <div className="form-field"><label>City</label><input name="city" value={form.city} onChange={handleChange} /></div>
                  <div className="form-field">
                    <label>Region</label>
                    <select name="region" value={form.region} onChange={handleChange}>
                      {['Greater Accra','Ashanti','Central','Eastern','Western','Northern','Volta','Upper East','Upper West','Bono'].map(r => <option key={r}>{r}</option>)}
                    </select>
                  </div>
                </div>
                <button className="btn-primary next-btn" onClick={handleProceedToPayment} disabled={processing}>
                  {processing ? '⏳ Creating Order...' : 'Continue to Payment →'}
                </button>
              </div>
            )}

            {/* Step 2 — MoMo */}
            {step === 2 && (
              <div className="checkout-card">
                <h2>MTN Mobile Money Payment</h2>
                <div className="momo-panel">
                  <div className="momo-header">
                    <div className="momo-logo"><span>📱</span><div><strong>MTN MoMo</strong><small>Mobile Money Ghana</small></div></div>
                    <span className="momo-amount">GH₵ {orderDetails?.total?.toFixed(2) || totalPrice.toFixed(2)}</span>
                  </div>
                  {!promptSent ? (
                    <>
                      <p className="momo-instruction">Enter your MTN MoMo number to receive a payment prompt on your phone.</p>
                      <div className="form-field">
                        <label>MTN MoMo Number</label>
                        <div className="momo-input-wrap">
                          <span className="momo-prefix">🇬🇭 +233</span>
                          <input type="tel" value={momoNumber} onChange={e => setMomoNumber(e.target.value)} placeholder="024 XXX XXXX" maxLength={11} />
                        </div>
                      </div>
                      <button className="btn-primary momo-btn" onClick={handleSendPrompt} disabled={processing}>
                        {processing ? <><span className="spinner" /> Sending...</> : '📲 Send Payment Prompt'}
                      </button>
                    </>
                  ) : (
                    <div className="prompt-sent">
                      <div className="prompt-sent-icon">📳</div>
                      <h3>Prompt Sent!</h3>
                      <p>Check your phone and approve the payment of <strong>GH₵ {orderDetails?.total?.toFixed(2)}</strong> from <strong>Kiddies Annex</strong>.</p>
                      <p className="prompt-sent-note">After approving on your phone, click below.</p>
                      <button className="btn-primary momo-btn" onClick={handleVerifyPayment} disabled={processing}>
                        {processing ? <><span className="spinner" /> Verifying...</> : "✓ I've Approved the Payment"}
                      </button>
                    </div>
                  )}
                </div>
                <button className="back-btn" onClick={() => setStep(1)}>← Back to Details</button>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="checkout-sidebar">
            <div className="checkout-summary">
              <h3>Order Summary</h3>
              <div className="summary-items">
                {items.map((item, i) => (
                  <div className="summary-item" key={i}>
                    <img src={item.image?.startsWith('/uploads') ? `http://localhost:5000${item.image}` : item.image} alt={item.name} />
                    <div>
                      <p className="sum-name">{item.name}</p>
                      <p className="sum-meta">Size {item.selectedSize} · {item.selectedColor} · Qty {item.quantity}</p>
                    </div>
                    <span className="sum-price">GH₵ {(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="summary-totals">
                <div className="summary-row"><span>Subtotal</span><span>GH₵ {totalPrice.toFixed(2)}</span></div>
                <div className="summary-row"><span>Delivery</span><span style={{ color: '#22c55e' }}>Free</span></div>
                <div className="summary-row total"><span>Total</span><span>GH₵ {totalPrice.toFixed(2)}</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
