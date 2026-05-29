import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';
import '../pages/Home.css';

const getImageUrl = (img) => {
  if (!img) return 'https://via.placeholder.com/400x400?text=No+Image';
  if (img.startsWith('/uploads')) return `http://localhost:5000${img}`;
  return img;
};

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const [featRes, newRes] = await Promise.all([
          api.get('/products', { params: { featured: true, limit: 4 } }),
          api.get('/products', { params: { sort: 'new', limit: 3 } }),
        ]);
        setFeatured(featRes.data.products);
        setNewArrivals(newRes.data.products);
      } catch (err) {
        console.error('Failed to load products:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  return (
    <div className="home page-enter">
      {/* HERO */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-blob hero-blob-1" />
          <div className="hero-blob hero-blob-2" />
        </div>
        <div className="hero-content container">
          <div className="hero-text">
            <span className="hero-eyebrow">New Collection 2025</span>
            <h1 className="hero-title">
              Step Into<br />
              <span className="hero-title-accent">Style &</span><br />
              Comfort
            </h1>
            <p className="hero-desc">
              Premium footwear for every member of the family. From the smallest feet to the biggest steps — we've got you covered.
            </p>
            <div className="hero-actions">
              <Link to="/shop" className="btn-primary">Shop Now</Link>
              <Link to="/shop?category=kids" className="btn-outline">Kids Collection</Link>
            </div>
            <div className="hero-stats">
              <div className="stat"><strong>500+</strong><span>Shoe Styles</span></div>
              <div className="stat-divider" />
              <div className="stat"><strong>10k+</strong><span>Happy Customers</span></div>
              <div className="stat-divider" />
              <div className="stat"><strong>100%</strong><span>Authentic</span></div>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-img-wrap">
              <img src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700&q=85" alt="Featured Shoe" className="hero-img" />
              <div className="hero-img-badge">
                <span className="badge-label">Best Seller</span>
                <span className="badge-name">Nike Air Max 270</span>
                <span className="badge-price">GH₵ 450</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="categories container">
        <div className="category-card category-kids">
          <div className="cat-content">
            <span className="cat-eyebrow">For Little Legends</span>
            <h2>Kids</h2>
            <p>Fun, comfy & durable shoes built for adventure.</p>
            <Link to="/shop?category=kids" className="btn-outline">Shop Kids</Link>
          </div>
          <img src="https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=500&q=80" alt="Kids shoes" />
        </div>
        <div className="category-card category-adults">
          <div className="cat-content">
            <span className="cat-eyebrow">For the Bold</span>
            <h2>Adults</h2>
            <p>Premium brands, latest styles, unmatched quality.</p>
            <Link to="/shop?category=adults" className="btn-primary">Shop Adults</Link>
          </div>
          <img src="https://images.unsplash.com/photo-1556906781-9a412961a28d?w=500&q=80" alt="Adults shoes" />
        </div>
      </section>

      {/* FEATURED */}
      <section className="section container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Handpicked for you</span>
            <h2 className="section-title">Featured Picks</h2>
          </div>
          <Link to="/shop" className="see-all">See All →</Link>
        </div>
        {loading ? (
          <div className="products-grid">
            {[1,2,3,4].map(i => <div key={i} className="skeleton-card" />)}
          </div>
        ) : featured.length > 0 ? (
          <div className="products-grid">
            {featured.map(p => <ProductCard key={p._id} product={{ ...p, image: getImageUrl(p.image) }} />)}
          </div>
        ) : (
          <p style={{ color: 'var(--gray-400)', textAlign: 'center', padding: '40px 0' }}>
            No featured products yet. Add some from the admin dashboard!
          </p>
        )}
      </section>

      {/* PROMO BANNER */}
      <section className="promo-banner">
        <div className="container">
          <div className="promo-content">
            <div>
              <h2>📱 Pay with MTN Mobile Money</h2>
              <p>Fast, secure, and 100% Ghanaian. No card needed — just your MoMo number.</p>
            </div>
            <Link to="/shop" className="btn-primary">Start Shopping</Link>
          </div>
        </div>
      </section>

      {/* NEW ARRIVALS */}
      <section className="section container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Just dropped</span>
            <h2 className="section-title">New Arrivals</h2>
          </div>
          <Link to="/shop?sort=new" className="see-all">See All →</Link>
        </div>
        {loading ? (
          <div className="products-grid products-grid-3">
            {[1,2,3].map(i => <div key={i} className="skeleton-card" />)}
          </div>
        ) : newArrivals.length > 0 ? (
          <div className="products-grid products-grid-3">
            {newArrivals.map(p => <ProductCard key={p._id} product={{ ...p, image: getImageUrl(p.image) }} />)}
          </div>
        ) : (
          <p style={{ color: 'var(--gray-400)', textAlign: 'center', padding: '40px 0' }}>No new arrivals yet.</p>
        )}
      </section>

      {/* WHY US */}
      <section className="why-us container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">Why Kiddies Annex?</span>
            <h2 className="section-title">Built for Ghana</h2>
          </div>
        </div>
        <div className="why-grid">
          {[
            { icon: '🏅', title: '100% Authentic', desc: 'Every shoe is sourced from verified suppliers. No fakes, no compromises.' },
            { icon: '📱', title: 'MoMo Payments', desc: 'Pay easily with MTN Mobile Money. Quick, safe, no hustle.' },
            { icon: '🚚', title: 'Accra Delivery', desc: 'Fast delivery right to your door across Accra and beyond.' },
            { icon: '↩️', title: 'Easy Returns', desc: "7-day return policy. If it doesn't fit, we'll sort it out." },
          ].map((item, i) => (
            <div className="why-card" key={i}>
              <span className="why-icon">{item.icon}</span>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
