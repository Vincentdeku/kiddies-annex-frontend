import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';
import './Shop.css';

export default function Shop() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [category, setCategory] = useState(params.get('category') || 'all');
  const [brand, setBrand] = useState('All');
  const [sort, setSort] = useState('default');
  const [search, setSearch] = useState('');
  const [maxPrice, setMaxPrice] = useState(1000);
  const [filterOpen, setFilterOpen] = useState(false);
  const [brands, setBrands] = useState(['All']);

  useEffect(() => {
    const cat = new URLSearchParams(location.search).get('category');
    if (cat) setCategory(cat);
  }, [location.search]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const query = {};
        if (category !== 'all') query.category = category;
        if (brand !== 'All') query.brand = brand;
        if (search) query.search = search;
        if (maxPrice < 1000) query.maxPrice = maxPrice;
        if (sort !== 'default') query.sort = sort;

        const { data } = await api.get('/products', { params: query });
        setProducts(data.products);
        setTotal(data.total);

        const uniqueBrands = ['All', ...new Set(data.products.map(p => p.brand))];
        setBrands(uniqueBrands);
      } catch (err) {
        console.error('Failed to load products:', err.message);
        setProducts([]);
        setTotal(0);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [category, brand, sort, search, maxPrice]);

  const getImageUrl = (img) => {
    if (!img) return 'https://via.placeholder.com/400x400?text=No+Image';
    if (img.startsWith('/uploads')) return `http://localhost:5000${img}`;
    return img;
  };

  return (
    <div className="shop-page page-enter">
      <div className="shop-header">
        <div className="container">
          <span className="section-eyebrow">Browse our collection</span>
          <h1 className="shop-title">
            {category === 'all' ? 'All Shoes' : category === 'kids' ? 'Kids Collection' : 'Adults Collection'}
          </h1>
          <p>{loading ? 'Loading...' : `${total} product${total !== 1 ? 's' : ''} found`}</p>
        </div>
      </div>

      <div className="shop-body container">
        {/* Sidebar */}
        <aside className={`shop-sidebar ${filterOpen ? 'open' : ''}`}>
          <div className="filter-section">
            <h3>Category</h3>
            {['all', 'kids', 'adults'].map(c => (
              <label key={c} className={`filter-radio ${category === c ? 'checked' : ''}`}>
                <input type="radio" name="category" value={c} checked={category === c} onChange={() => setCategory(c)} />
                {c === 'all' ? 'All Shoes' : c.charAt(0).toUpperCase() + c.slice(1)}
              </label>
            ))}
          </div>

          <div className="filter-section">
            <h3>Brand</h3>
            {brands.map(b => (
              <label key={b} className={`filter-radio ${brand === b ? 'checked' : ''}`}>
                <input type="radio" name="brand" value={b} checked={brand === b} onChange={() => setBrand(b)} />
                {b}
              </label>
            ))}
          </div>

          <div className="filter-section">
            <h3>Max Price: GH₵ {maxPrice}</h3>
            <input
              type="range" min={0} max={1000} step={50} value={maxPrice}
              onChange={e => setMaxPrice(Number(e.target.value))}
              className="price-slider"
            />
            <div className="price-labels"><span>GH₵ 0</span><span>GH₵ 1,000</span></div>
          </div>

          <button className="btn-outline clear-btn" onClick={() => {
            setCategory('all'); setBrand('All'); setMaxPrice(1000); setSearch('');
          }}>
            Clear Filters
          </button>
        </aside>

        {/* Main */}
        <div className="shop-main">
          <div className="shop-toolbar">
            <div className="search-wrap">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
              <input
                type="text" placeholder="Search shoes..." value={search}
                onChange={e => setSearch(e.target.value)} className="search-input"
              />
            </div>
            <div className="toolbar-right">
              <select value={sort} onChange={e => setSort(e.target.value)} className="sort-select">
                <option value="default">Sort: Default</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="new">New Arrivals</option>
              </select>
              <button className="filter-toggle" onClick={() => setFilterOpen(!filterOpen)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="4" y1="6" x2="20" y2="6"/>
                  <line x1="8" y1="12" x2="16" y2="12"/>
                  <line x1="11" y1="18" x2="13" y2="18"/>
                </svg>
                Filters
              </button>
            </div>
          </div>

          {loading ? (
            <div className="shop-loading">
              {[1,2,3,4,5,6].map(i => <div key={i} className="skeleton-card" />)}
            </div>
          ) : products.length > 0 ? (
            <div className="shop-grid">
              {products.map(p => (
                <ProductCard key={p._id} product={{ ...p, image: getImageUrl(p.image) }} />
              ))}
            </div>
          ) : (
            <div className="no-results">
              <span>👟</span>
              <h3>No shoes found</h3>
              <p>
                {search || brand !== 'All' || category !== 'all' || maxPrice < 1000
                  ? 'Try adjusting your filters or search term.'
                  : 'No products yet. Check back soon!'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
