import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productAPI } from '../services/api';
import ProductCard from '../components/product/ProductCard';
import './Products.css';

const SORT_OPTIONS = [
  { label: 'Newest First', value: 'createdAt_desc' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Top Rated', value: 'rating_desc' },
  { label: 'Most Popular', value: 'numReviews_desc' },
  { label: 'Biggest Discount', value: 'discount_desc' },
];

const CATEGORIES = ['cameras','lenses','accessories','tripods','bags','lighting','filters','memory'];

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [filterMeta, setFilterMeta] = useState({ brands: [], categories: [], priceRange: { min: 0, max: 500000 } });
  const [filtersOpen, setFiltersOpen] = useState(false);

  const page = parseInt(searchParams.get('page') || '1');
  const category = searchParams.get('category') || '';
  const brand = searchParams.get('brand') || '';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'createdAt_desc';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const featured = searchParams.get('featured') || '';
  const newArrival = searchParams.get('newArrival') || '';
  const bestSeller = searchParams.get('bestSeller') || '';

  const [localMin, setLocalMin] = useState('');
  const [localMax, setLocalMax] = useState('');

  useEffect(() => { setLocalMin(minPrice); setLocalMax(maxPrice); }, [minPrice, maxPrice]);

  useEffect(() => {
    productAPI.getFilterMeta().then(d => setFilterMeta(d)).catch(() => {});
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const [sortField, sortOrder] = sort.split('_');
      const params = { page, limit: 12, sort: sortField, order: sortOrder };
      if (category) params.category = category;
      if (brand) params.brand = brand;
      if (search) params.search = search;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;
      if (featured) params.featured = featured;
      if (newArrival) params.newArrival = newArrival;
      if (bestSeller) params.bestSeller = bestSeller;
      const data = await productAPI.getProducts(params);
      setProducts(data.products);
      setTotal(data.total);
      setPages(data.pages);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [page, category, brand, search, sort, minPrice, maxPrice, featured, newArrival, bestSeller]);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); fetchProducts(); }, [fetchProducts]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value); else next.delete(key);
    next.delete('page');
    setSearchParams(next);
  };

  const toggleBrand = (b) => {
    const brands = brand.split(',').filter(Boolean);
    const idx = brands.indexOf(b);
    if (idx >= 0) brands.splice(idx, 1); else brands.push(b);
    updateParam('brand', brands.join(','));
  };

  const applyPrice = () => {
    const next = new URLSearchParams(searchParams);
    if (localMin) next.set('minPrice', localMin); else next.delete('minPrice');
    if (localMax) next.set('maxPrice', localMax); else next.delete('maxPrice');
    next.delete('page');
    setSearchParams(next);
  };

  const clearAllFilters = () => setSearchParams({});

  const activeFiltersCount = [category, brand, minPrice, maxPrice, featured, newArrival, bestSeller].filter(Boolean).length;

  const pageTitle = search ? `Results for "${search}"`
    : category ? category.charAt(0).toUpperCase() + category.slice(1)
    : featured ? 'Featured Products'
    : newArrival ? 'New Arrivals'
    : bestSeller ? 'Best Sellers'
    : 'All Products';

  return (
    <div className="products-page">
      <div className="products-header">
        <div className="container products-header-inner">
          <div>
            <h1 className="display products-title">{pageTitle.toUpperCase()}</h1>
            <p className="products-count">{total} products found</p>
          </div>
          <div className="products-controls">
            <button className="btn btn-secondary btn-sm filter-toggle-btn" onClick={() => setFiltersOpen(!filtersOpen)}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
              Filters {activeFiltersCount > 0 && <span className="filter-count-badge">{activeFiltersCount}</span>}
            </button>
            <select className="sort-select" value={sort} onChange={e => updateParam('sort', e.target.value)}>
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="container products-layout">
        {/* Sidebar Filters */}
        <aside className={`filters-sidebar ${filtersOpen ? 'filters-open' : ''}`}>
          <div className="filters-header">
            <h3>Filters</h3>
            {activeFiltersCount > 0 && <button className="btn-ghost btn-sm" onClick={clearAllFilters}>Clear All</button>}
          </div>

          {/* Category */}
          <div className="filter-section">
            <h4 className="filter-section-title">Category</h4>
            <div className="filter-options">
              {CATEGORIES.map(c => (
                <label key={c} className="filter-option">
                  <input type="radio" name="category" checked={category === c} onChange={() => updateParam('category', category === c ? '' : c)} />
                  <span>{c.charAt(0).toUpperCase() + c.slice(1)}</span>
                </label>
              ))}
              {category && <button className="filter-clear-link" onClick={() => updateParam('category', '')}>Clear</button>}
            </div>
          </div>

          {/* Brands */}
          <div className="filter-section">
            <h4 className="filter-section-title">Brand</h4>
            <div className="filter-options">
              {filterMeta.brands.map(b => (
                <label key={b} className="filter-option">
                  <input type="checkbox" checked={brand.split(',').includes(b)} onChange={() => toggleBrand(b)} />
                  <span>{b}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Price */}
          <div className="filter-section">
            <h4 className="filter-section-title">Price Range</h4>
            <div className="price-inputs">
              <input type="number" placeholder="Min ₹" value={localMin} onChange={e => setLocalMin(e.target.value)} className="form-input price-input" />
              <span>–</span>
              <input type="number" placeholder="Max ₹" value={localMax} onChange={e => setLocalMax(e.target.value)} className="form-input price-input" />
            </div>
            <button className="btn btn-secondary btn-sm w-full mt-sm" onClick={applyPrice}>Apply</button>
          </div>

          {/* Quick Filters */}
          <div className="filter-section">
            <h4 className="filter-section-title">Quick Filters</h4>
            <div className="filter-options">
              <label className="filter-option"><input type="checkbox" checked={!!featured} onChange={() => updateParam('featured', featured ? '' : 'true')} /><span>Featured</span></label>
              <label className="filter-option"><input type="checkbox" checked={!!newArrival} onChange={() => updateParam('newArrival', newArrival ? '' : 'true')} /><span>New Arrivals</span></label>
              <label className="filter-option"><input type="checkbox" checked={!!bestSeller} onChange={() => updateParam('bestSeller', bestSeller ? '' : 'true')} /><span>Best Sellers</span></label>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <main className="products-main">
          {/* Active filter chips */}
          {activeFiltersCount > 0 && (
            <div className="active-filters">
              {category && <span className="filter-chip">{category} <button onClick={() => updateParam('category','')}>×</button></span>}
              {brand && brand.split(',').map(b => <span key={b} className="filter-chip">{b} <button onClick={() => toggleBrand(b)}>×</button></span>)}
              {(minPrice || maxPrice) && <span className="filter-chip">₹{minPrice||'0'} – ₹{maxPrice||'∞'} <button onClick={()=>{updateParam('minPrice','');updateParam('maxPrice','')}}>×</button></span>}
              {featured && <span className="filter-chip">Featured <button onClick={()=>updateParam('featured','')}>×</button></span>}
              {newArrival && <span className="filter-chip">New Arrivals <button onClick={()=>updateParam('newArrival','')}>×</button></span>}
              {bestSeller && <span className="filter-chip">Best Sellers <button onClick={()=>updateParam('bestSeller','')}>×</button></span>}
            </div>
          )}

          {loading ? (
            <div className="product-grid">
              {Array(12).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 380 }} />)}
            </div>
          ) : products.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📷</div>
              <h3>No products found</h3>
              <p>Try adjusting your filters or search query</p>
              <button className="btn btn-primary" onClick={clearAllFilters}>Clear Filters</button>
            </div>
          ) : (
            <div className="product-grid">
              {products.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div className="pagination">
              <button className="pagination-btn" disabled={page === 1} onClick={() => updateParam('page', page - 1)}>←</button>
              {Array.from({ length: Math.min(pages, 7) }, (_, i) => {
                const p = i + 1;
                return <button key={p} className={`pagination-btn ${p === page ? 'active' : ''}`} onClick={() => updateParam('page', p)}>{p}</button>;
              })}
              <button className="pagination-btn" disabled={page === pages} onClick={() => updateParam('page', page + 1)}>→</button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Products;
