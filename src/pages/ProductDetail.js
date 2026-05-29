import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { useCart } from '../context/AppContext';
import ProductCard from '../components/ProductCard';
import toast from 'react-hot-toast';
import '../pages/ProductDetail.css';

const getImageUrl = (img) => {
  if (!img) return 'https://via.placeholder.com/400x400?text=No+Image';
  if (img.startsWith('/uploads')) return `http://localhost:5000${img}`;
  return img;
};

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [activeImg, setActiveImg] = useState(0);
  const [tab, setTab] = useState('description');

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data.product);
        // Fetch related
        const rel = await api.get('/products', { params: { category: data.product.category, limit: 3 } });
        setRelated(rel.data.products.filter(p => p._id !== id).slice(0, 3));
      } catch {
        toast.error('Product not found.');
        navigate('/shop');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!selectedSize || !selectedColor) { toast.error('Please select a size and color.'); return; }
    addItem(product, selectedSize, selectedColor);
  };

  const handleBuyNow = () => {
    if (!selectedSize || !selectedColor) { toast.error('Please select a size and color.'); return; }
    addItem(product, selectedSize, selectedColor);
    navigate('/cart');
  };

  if (loading) return (
    <div className="product-detail container" style={{ paddingTop: 120 }}>
      <div className="pd-skeleton">Loading product...</div>
    </div>
  );

  if (!product) return null;

  const discount = product.originalPrice > product.price
    ? Math.round((1 - product.price / product.originalPrice) * 100) : null;

  const images = product.images?.length ? product.images : [product.image];

  return (
    <div className="product-detail page-enter">
      <div className="pd-breadcrumb container">
        <Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / <span>{product.name}</span>
      </div>

      <div className="pd-main container">
        {/* Gallery */}
        <div className="pd-gallery">
          <div className="pd-thumbnails">
            {images.map((img, i) => (
              <button key={i} className={`thumb ${activeImg === i ? 'active' : ''}`} onClick={() => setActiveImg(i)}>
                <img src={getImageUrl(img)} alt={`View ${i + 1}`} />
              </button>
            ))}
          </div>
          <div className="pd-main-img">
            <img src={getImageUrl(images[activeImg])} alt={product.name} />
            {discount && <div className="pd-discount-badge">-{discount}%</div>}
          </div>
        </div>

        {/* Info */}
        <div className="pd-info">
          <div className="pd-meta">
            <span className="pd-brand">{product.brand}</span>
            <span className="pd-category">{product.category}</span>
          </div>
          <h1 className="pd-title">{product.name}</h1>
          <div className="pd-rating">
            <span className="stars">{'★'.repeat(Math.floor(product.rating || 0))}{'☆'.repeat(5 - Math.floor(product.rating || 0))}</span>
            <span>{product.rating || 0} ({product.reviewCount || 0} reviews)</span>
          </div>
          <div className="pd-price">
            <span className="pd-price-current">GH₵ {product.price?.toFixed(2)}</span>
            {discount && <span className="pd-price-original">GH₵ {product.originalPrice?.toFixed(2)}</span>}
          </div>

          {/* Color */}
          <div className="pd-option">
            <label>Color: <strong>{selectedColor || 'Select'}</strong></label>
            <div className="option-pills">
              {product.colors?.map(c => (
                <button key={c} className={`pill ${selectedColor === c ? 'selected' : ''}`} onClick={() => setSelectedColor(c)}>{c}</button>
              ))}
            </div>
          </div>

          {/* Size */}
          <div className="pd-option">
            <label>Size (EU): <strong>{selectedSize || 'Select'}</strong></label>
            <div className="size-grid">
              {product.sizes?.map(s => (
                <button key={s} className={`size-btn ${selectedSize === s ? 'selected' : ''}`} onClick={() => setSelectedSize(s)}>{s}</button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="pd-actions">
            {product.inStock ? (
              <>
                <button className="btn-primary add-cart" onClick={handleAddToCart}>🛒 Add to Cart</button>
                <button className="btn-outline buy-now" onClick={handleBuyNow}>Buy Now</button>
              </>
            ) : (
              <button className="btn-outline" disabled>Out of Stock</button>
            )}
          </div>

          <div className="momo-note">
            <span>📱</span>
            <span>Pay securely with <strong>MTN Mobile Money</strong> at checkout</span>
          </div>

          {/* Tabs */}
          <div className="pd-tabs">
            {['description', 'features'].map(t => (
              <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
          <div className="tab-content">
            {tab === 'description' && <p>{product.description}</p>}
            {tab === 'features' && (
              <ul className="feature-list">
                {product.features?.map((f, i) => <li key={i}>✓ {f}</li>)}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="related container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">You might also like</span>
              <h2 className="section-title">Related Products</h2>
            </div>
          </div>
          <div className="related-grid">
            {related.map(p => (
              <ProductCard key={p._id} product={{ ...p, image: getImageUrl(p.image) }} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
