import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/AppContext';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const productId = product._id || product.id;
  const discount = product.originalPrice > product.price
    ? Math.round((1 - product.price / product.originalPrice) * 100) : null;

  return (
    <div className="product-card">
      <Link to={`/product/${productId}`} className="card-img-wrap">
        <img src={product.image} alt={product.name} loading="lazy" />
        <div className="card-badges">
          {product.isNew && <span className="badge badge-new">New</span>}
          {discount && <span className="badge badge-sale">-{discount}%</span>}
          {!product.inStock && <span className="badge badge-out">Sold Out</span>}
        </div>
        <div className="card-overlay"><span>View Details</span></div>
      </Link>
      <div className="card-body">
        <div className="card-meta">
          <span className="card-brand">{product.brand}</span>
          <span className="card-category">{product.category}</span>
        </div>
        <Link to={`/product/${productId}`}><h3 className="card-name">{product.name}</h3></Link>
        <div className="card-rating">
          <span className="stars">{'★'.repeat(Math.floor(product.rating || 0))}{'☆'.repeat(5 - Math.floor(product.rating || 0))}</span>
          <span className="review-count">({product.reviewCount || product.reviews || 0})</span>
        </div>
        <div className="card-footer">
          <div className="card-price">
            <span className="price-current">GH₵ {product.price?.toFixed(2)}</span>
            {discount && <span className="price-original">GH₵ {product.originalPrice?.toFixed(2)}</span>}
          </div>
          {product.inStock ? (
            <button className="quick-add"
              onClick={() => addItem(product, product.sizes?.[0], product.colors?.[0])}
              title="Quick add to cart">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
            </button>
          ) : (
            <span className="sold-out-label">Out of Stock</span>
          )}
        </div>
      </div>
    </div>
  );
}
