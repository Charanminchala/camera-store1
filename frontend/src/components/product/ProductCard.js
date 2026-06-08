import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import StarRating from '../common/StarRating';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const toast = useToast();
  const { user } = useAuth();
  const [adding, setAdding] = useState(false);
  const [imgError, setImgError] = useState(false);

  const inWishlist = isInWishlist(product._id);
  const imageUrl = !imgError && product.images?.[0]?.url
    ? product.images[0].url
    : `https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&auto=format`;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { toast.error('Please sign in to add to cart'); return; }
    if (product.stock === 0) return;
    try {
      setAdding(true);
      await addToCart(product._id, 1);
      toast.success(`${product.name.split(' ').slice(0,3).join(' ')} added to cart!`);
    } catch (err) {
      toast.error(err.message || 'Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { toast.error('Please sign in to save to wishlist'); return; }
    try {
      const res = await toggleWishlist(product._id);
      toast.success(res.action === 'added' ? 'Added to wishlist' : 'Removed from wishlist');
    } catch (err) {
      toast.error('Failed to update wishlist');
    }
  };

  const formatPrice = (p) => `₹${p?.toLocaleString('en-IN')}`;

  return (
    <Link to={`/products/${product.slug}`} className="product-card">
      <div className="product-card-image-wrap">
        <img
          src={imageUrl}
          alt={product.images?.[0]?.alt || product.name}
          className="product-card-image"
          loading="lazy"
          onError={() => setImgError(true)}
        />
        <div className="product-card-badges">
          {product.isNew && <span className="badge badge-info">New</span>}
          {product.isBestSeller && <span className="badge badge-primary">Best Seller</span>}
          {product.discount > 0 && <span className="badge badge-success">-{product.discount}%</span>}
          {product.stock === 0 && <span className="badge badge-error">Out of Stock</span>}
        </div>
        <button
          className={`product-wishlist-btn ${inWishlist ? 'wishlisted' : ''}`}
          onClick={handleWishlist}
          title={inWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
        >
          {inWishlist ? '❤️' : '🤍'}
        </button>
        <div className="product-card-overlay">
          <button
            className="btn btn-primary btn-sm product-quick-add"
            onClick={handleAddToCart}
            disabled={adding || product.stock === 0}
          >
            {adding ? <span className="spinner" style={{width:14,height:14}} /> : product.stock === 0 ? 'Out of Stock' : '+ Add to Cart'}
          </button>
        </div>
      </div>

      <div className="product-card-body">
        <div className="product-card-brand">{product.brand}</div>
        <h3 className="product-card-name">{product.name}</h3>
        <div className="product-card-rating">
          <StarRating rating={product.rating} size="sm" />
          <span className="product-card-reviews">({product.numReviews})</span>
        </div>
        <div className="product-card-price-row">
          <span className="price-current">{formatPrice(product.price)}</span>
          {product.originalPrice > product.price && (
            <span className="price-original">{formatPrice(product.originalPrice)}</span>
          )}
        </div>
        {product.stock > 0 && product.stock <= 5 && (
          <p className="product-card-stock-warn">Only {product.stock} left!</p>
        )}
      </div>
    </Link>
  );
};

export default ProductCard;
