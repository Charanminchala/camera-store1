import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { userAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import ProductCard from '../components/product/ProductCard';

const Wishlist = () => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    userAPI.getWishlist()
      .then(d => setWishlist(d.wishlist || []))
      .catch(e => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div style={{ paddingTop: 'calc(var(--header-height) + 32px)', paddingBottom: 64, minHeight: '100vh' }}>
      <div className="container">
        <div className="section-heading">
          <h1 className="display" style={{ fontSize: 'clamp(2rem,5vw,3.5rem)' }}>MY <span>WISHLIST</span></h1>
          <Link to="/products" className="section-link">Browse Products →</Link>
        </div>
        {wishlist.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">❤️</div>
            <h3>Your wishlist is empty</h3>
            <p>Save items you love by clicking the heart icon on any product</p>
            <Link to="/products" className="btn btn-primary btn-lg">Discover Products</Link>
          </div>
        ) : (
          <>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: 24 }}>{wishlist.length} saved item{wishlist.length !== 1 ? 's' : ''}</p>
            <div className="product-grid">
              {wishlist.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Wishlist;
