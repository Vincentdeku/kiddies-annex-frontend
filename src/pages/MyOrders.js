import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AppContext';
import './Orders.css';

const STATUS_COLORS = {
  pending: 'badge-pending', confirmed: 'badge-confirmed',
  processing: 'badge-processing', shipped: 'badge-shipped',
  delivered: 'badge-delivered', cancelled: 'badge-cancelled',
};

export default function MyOrders() {
  const { isLoggedIn } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (!isLoggedIn) return;
    api.get('/orders/my')
      .then(r => setOrders(r.data.orders))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isLoggedIn]);

  if (!isLoggedIn) return (
    <div className="orders-page page-enter">
      <div className="container orders-empty">
        <h2>Please sign in to view your orders</h2>
        <Link to="/login" className="btn-primary">Sign In</Link>
      </div>
    </div>
  );

  return (
    <div className="orders-page page-enter">
      <div className="container">
        <div className="orders-header">
          <h1>My Orders</h1>
          <p>{orders.length} order{orders.length !== 1 ? 's' : ''}</p>
        </div>

        {loading ? (
          <p className="loading-text">Loading your orders...</p>
        ) : orders.length === 0 ? (
          <div className="orders-empty">
            <span>📦</span>
            <h3>No orders yet</h3>
            <p>Once you place an order, it'll show up here.</p>
            <Link to="/shop" className="btn-primary">Start Shopping</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map(order => (
              <div className="order-card" key={order._id} onClick={() => setSelected(order)}>
                <div className="order-top">
                  <div>
                    <span className="order-id">#{order._id.slice(-6).toUpperCase()}</span>
                    <span className="order-date">{new Date(order.createdAt).toLocaleDateString('en-GH', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  </div>
                  <span className={`badge ${STATUS_COLORS[order.status]}`}>{order.status}</span>
                </div>
                <div className="order-items-preview">
                  {order.items?.slice(0, 3).map((item, i) => (
                    <img
                      key={i}
                      src={item.image?.startsWith('/uploads') ? `http://localhost:5000${item.image}` : item.image}
                      alt={item.name}
                      className="order-item-img"
                    />
                  ))}
                  {order.items?.length > 3 && <span className="more-items">+{order.items.length - 3}</span>}
                </div>
                <div className="order-bottom">
                  <span>{order.items?.length} item{order.items?.length !== 1 ? 's' : ''}</span>
                  <strong>GH₵ {order.total?.toFixed(2)}</strong>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="order-detail-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-head">
              <h2>Order #{selected._id.slice(-6).toUpperCase()}</h2>
              <button onClick={() => setSelected(null)}>✕</button>
            </div>
            <div className="modal-content">
              <div className="detail-row"><span>Status</span><span className={`badge ${STATUS_COLORS[selected.status]}`}>{selected.status}</span></div>
              <div className="detail-row"><span>Payment</span><span className={`badge badge-${selected.payment?.status}`}>{selected.payment?.status}</span></div>
              <div className="detail-row"><span>Total</span><strong>GH₵ {selected.total?.toFixed(2)}</strong></div>
              <div className="detail-row"><span>Delivery</span><span>{selected.deliveryAddress?.address}, {selected.deliveryAddress?.city}</span></div>
              <hr />
              <h4>Items</h4>
              {selected.items?.map((item, i) => (
                <div className="detail-item" key={i}>
                  <img src={item.image?.startsWith('/uploads') ? `http://localhost:5000${item.image}` : item.image} alt={item.name} />
                  <div>
                    <p>{item.name}</p>
                    <p>Size {item.selectedSize} · {item.selectedColor} · Qty {item.quantity}</p>
                  </div>
                  <strong>GH₵ {(item.price * item.quantity).toFixed(2)}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
