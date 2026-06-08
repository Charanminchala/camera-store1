import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { productAPI, reviewAPI, aiAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StarRating from '../components/common/StarRating';
import ProductCard from '../components/product/ProductCard';
import './ProductDetail.css';

const ProductDetail = () => {
  const { slug } = useParams();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { user } = useAuth();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [tab, setTab] = useState('specs');
  const [zoomStyle, setZoomStyle] = useState({});
  const [showZoom, setShowZoom] = useState(false);

  // Review form state
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await productAPI.getProduct(slug);
        setProduct(data.product);
        const [relData, revData] = await Promise.all([
          productAPI.getRelated(data.product._id),
          reviewAPI.getProductReviews(data.product._id),
        ]);
        setRelated(relData.products);
        setReviews(revData.reviews);
      } catch (e) {
        toast.error('Product not found');
      } finally {
        setLoading(false);
      }
    };
    load();
    window.scrollTo(0, 0);
  }, [slug]);

  const handleZoom = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomStyle({ transformOrigin: `${x}% ${y}%`, transform: 'scale(2)' });
  };

  const handleAddToCart = async () => {
    if (!user) { toast.error('Please sign in to add to cart'); return; }
    try {
      setAdding(true);
      await addToCart(product._id, qty);
      toast.success('Added to cart!');
    } catch (e) { toast.error(e.message); }
    finally { setAdding(false); }
  };

  const handleWishlist = async () => {
    if (!user) { toast.error('Please sign in'); return; }
    const res = await toggleWishlist(product._id);
    toast.success(res.action === 'added' ? 'Added to wishlist' : 'Removed from wishlist');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please sign in to write a review'); return; }
    try {
      setSubmittingReview(true);
      await reviewAPI.createReview({ productId: product._id, ...reviewForm });
      toast.success('Review submitted!');
      const revData = await reviewAPI.getProductReviews(product._id);
      setReviews(revData.reviews);
      setReviewForm({ rating: 5, title: '', comment: '' });
    } catch (e) { toast.error(e.message); }
    finally { setSubmittingReview(false); }
  };

  const formatPrice = (p) => `₹${p?.toLocaleString('en-IN')}`;

  if (loading) return (
    <div className="product-detail-page">
      <div className="container">
        <div className="product-detail-skeleton">
          <div className="skeleton" style={{ height: 500, borderRadius: 12 }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[80, 40, 60, 100, 200].map((h, i) => <div key={i} className="skeleton" style={{ height: h, borderRadius: 8 }} />)}
          </div>
        </div>
      </div>
    </div>
  );

  if (!product) return <div className="empty-state"><div className="empty-icon">📷</div><h3>Product not found</h3><Link to="/products" className="btn btn-primary">Browse Products</Link></div>;

  const images = product.images?.length ? product.images : [{ url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800', alt: product.name }];
  const inWishlist = isInWishlist(product._id);

  return (
    <div className="product-detail-page">
      <div className="container">
        {/* Breadcrumb */}
        <nav className="breadcrumb">
          <Link to="/">Home</Link><span className="breadcrumb-sep">/</span>
          <Link to="/products">Products</Link><span className="breadcrumb-sep">/</span>
          <Link to={`/products?category=${product.category}`}>{product.category}</Link><span className="breadcrumb-sep">/</span>
          <span className="breadcrumb-current">{product.name}</span>
        </nav>

        <div className="product-detail-grid">
          {/* Gallery */}
          <div className="product-gallery">
            <div
              className="gallery-main"
              onMouseMove={showZoom ? handleZoom : undefined}
              onMouseEnter={() => setShowZoom(true)}
              onMouseLeave={() => { setShowZoom(false); setZoomStyle({}); }}
            >
              <img
                src={images[activeImg]?.url}
                alt={images[activeImg]?.alt || product.name}
                style={showZoom ? zoomStyle : {}}
                className="gallery-main-img"
              />
              {product.discount > 0 && <span className="gallery-discount-badge">-{product.discount}%</span>}
            </div>
            {images.length > 1 && (
              <div className="gallery-thumbs">
                {images.map((img, i) => (
                  <button key={i} className={`gallery-thumb ${i === activeImg ? 'active' : ''}`} onClick={() => setActiveImg(i)}>
                    <img src={img.url} alt={img.alt || `View ${i+1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="product-info">
            <div className="product-info-brand">{product.brand}</div>
            <h1 className="product-info-name">{product.name}</h1>
            <div className="product-info-meta">
              <StarRating rating={product.rating} size="md" />
              <span className="meta-reviews">({product.numReviews} reviews)</span>
              <span className="meta-sku">SKU: {product.sku}</span>
            </div>

            <div className="product-info-price">
              <span className="info-price-current">{formatPrice(product.price)}</span>
              {product.originalPrice > product.price && (
                <span className="info-price-original">{formatPrice(product.originalPrice)}</span>
              )}
              {product.discount > 0 && <span className="info-price-save">Save {formatPrice(product.originalPrice - product.price)}</span>}
            </div>

            <p className="product-info-desc">{product.shortDescription || product.description?.substring(0, 180) + '...'}</p>

            {/* Stock status */}
            <div className={`stock-status ${product.stock > 5 ? 'in-stock' : product.stock > 0 ? 'low-stock' : 'out-of-stock'}`}>
              {product.stock > 5 ? '✓ In Stock' : product.stock > 0 ? `⚠ Only ${product.stock} left!` : '✕ Out of Stock'}
            </div>

            {/* Qty + Add to Cart */}
            {product.stock > 0 && (
              <div className="product-info-actions">
                <div className="qty-control">
                  <button onClick={() => setQty(q => Math.max(1, q - 1))} className="qty-btn">−</button>
                  <span className="qty-value">{qty}</span>
                  <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} className="qty-btn">+</button>
                </div>
                <button className="btn btn-primary btn-lg product-add-btn" onClick={handleAddToCart} disabled={adding}>
                  {adding ? <><span className="spinner" />Adding...</> : '🛒 Add to Cart'}
                </button>
                <button className={`btn btn-secondary btn-icon wishlist-btn ${inWishlist ? 'wishlisted' : ''}`} onClick={handleWishlist} title="Wishlist">
                  {inWishlist ? '❤️' : '🤍'}
                </button>
              </div>
            )}

            {/* Features */}
            <div className="product-trust-badges">
              {[['🚚','Free Delivery','On orders above ₹5,000'],['↩️','30-Day Returns','Easy returns'],['🛡️',`${product.warranty} Warranty`,'Manufacturer warranty'],['✓','Genuine Product','100% authentic']].map(([icon,title,desc])=>(
                <div key={title} className="trust-badge">
                  <span className="trust-icon">{icon}</span>
                  <div><div className="trust-title">{title}</div><div className="trust-desc">{desc}</div></div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs: Specs / Description / Reviews */}
        <div className="product-tabs-section">
          <div className="tabs">
            {['specs','description','reviews'].map(t => (
              <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
                {t.charAt(0).toUpperCase() + t.slice(1)} {t === 'reviews' && `(${reviews.length})`}
              </button>
            ))}
          </div>

          {tab === 'specs' && (
            <div className="specs-grid">
              {product.specs?.map((s, i) => (
                <div key={i} className="spec-row">
                  <span className="spec-key">{s.key}</span>
                  <span className="spec-value">{s.value}</span>
                </div>
              ))}
            </div>
          )}

          {tab === 'description' && (
            <div className="product-description">
              <p>{product.description}</p>
            </div>
          )}

          {tab === 'reviews' && (
            <div className="reviews-section">
              {user && (
                <form className="review-form" onSubmit={handleReviewSubmit}>
                  <h3 className="review-form-title">Write a Review</h3>
                  <div className="form-group">
                    <label className="form-label">Your Rating</label>
                    <StarRating rating={reviewForm.rating} size="lg" interactive onChange={r => setReviewForm(f => ({ ...f, rating: r }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Title</label>
                    <input className="form-input" value={reviewForm.title} onChange={e => setReviewForm(f => ({ ...f, title: e.target.value }))} placeholder="Summarise your experience" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Review</label>
                    <textarea className="form-input" rows="4" value={reviewForm.comment} onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))} placeholder="Share your thoughts..." required />
                  </div>
                  <button className="btn btn-primary" type="submit" disabled={submittingReview}>
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              )}
              <div className="reviews-list">
                {reviews.length === 0 ? <p className="text-muted">No reviews yet. Be the first!</p> : reviews.map(r => (
                  <div key={r._id} className="review-card">
                    <div className="review-header">
                      <div className="reviewer-avatar">{r.user?.name?.charAt(0)}</div>
                      <div className="reviewer-info">
                        <span className="reviewer-name">{r.user?.name}</span>
                        {r.isVerifiedPurchase && <span className="badge badge-success" style={{fontSize:'0.6rem'}}>Verified Purchase</span>}
                        <span className="review-date">{new Date(r.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</span>
                      </div>
                      <StarRating rating={r.rating} size="sm" />
                    </div>
                    <h4 className="review-title">{r.title}</h4>
                    <p className="review-comment">{r.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="related-section">
            <div className="section-heading">
              <h2 className="display">YOU MAY ALSO <span>LIKE</span></h2>
            </div>
            <div className="product-grid">
              {related.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
