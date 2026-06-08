import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import './Cart.css';

const Cart = () => {
  const { cart, updateItem, removeItem, applyCoupon, cartLoading } = useCart();
  const toast = useToast();
  const navigate = useNavigate();
  const [couponInput, setCouponInput] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const handleUpdate = async (productId, quantity) => {
    setUpdatingId(productId);
    try { await updateItem(productId, quantity); }
    catch (e) { toast.error(e.message); }
    finally { setUpdatingId(null); }
  };

  const handleRemove = async (productId) => {
    try { await removeItem(productId); toast.success('Item removed'); }
    catch (e) { toast.error(e.message); }
  };

  const handleCoupon = async () => {
    if (!couponInput.trim()) return;
    try {
      setCouponLoading(true);
      const data = await applyCoupon(couponInput.trim());
      toast.success(data.message);
    } catch (e) { toast.error(e.message); }
    finally { setCouponLoading(false); }
  };

  const formatPrice = (p) => `₹${(p || 0).toLocaleString('en-IN')}`;

  if (cartLoading) return <div className="page-loader"><div className="spinner" /><p>Loading cart...</p></div>;

  if (!cart.items?.length) return (
    <div className="cart-page">
      <div className="container">
        <div className="empty-state" style={{ paddingTop: 120 }}>
          <div className="empty-icon">🛒</div>
          <h3>Your cart is empty</h3>
          <p>Discover our amazing collection of cameras and equipment</p>
          <Link to="/products" className="btn btn-primary btn-lg">Start Shopping</Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="cart-page">
      <div className="container">
        <h1 className="display cart-title">YOUR CART</h1>
        <p className="cart-subtitle">{cart.items.length} item{cart.items.length !== 1 ? 's' : ''}</p>

        <div className="cart-layout">
          {/* Items */}
          <div className="cart-items">
            {cart.items.map(item => {
              const p = item.product;
              if (!p) return null;
              return (
                <div key={item._id || p._id} className="cart-item">
                  <Link to={`/products/${p.slug}`} className="cart-item-img-wrap">
                    <img src={p.images?.[0]?.url || 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=200'} alt={p.name} className="cart-item-img" />
                  </Link>
                  <div className="cart-item-details">
                    <div className="cart-item-brand">{p.brand}</div>
                    <Link to={`/products/${p.slug}`} className="cart-item-name">{p.name}</Link>
                    <div className="cart-item-price">{formatPrice(item.price)}</div>
                    {p.stock <= 5 && <div className="cart-item-stock-warn">Only {p.stock} left!</div>}
                  </div>
                  <div className="cart-item-controls">
                    <div className="qty-control">
                      <button className="qty-btn" onClick={() => handleUpdate(p._id, item.quantity - 1)} disabled={item.quantity <= 1 || updatingId === p._id}>−</button>
                      <span className="qty-value">{updatingId === p._id ? <span className="spinner" style={{width:12,height:12}} /> : item.quantity}</span>
                      <button className="qty-btn" onClick={() => handleUpdate(p._id, item.quantity + 1)} disabled={item.quantity >= p.stock || updatingId === p._id}>+</button>
                    </div>
                    <div className="cart-item-subtotal">{formatPrice(item.price * item.quantity)}</div>
                    <button className="btn-ghost btn-sm cart-remove-btn" onClick={() => handleRemove(p._id)}>🗑</button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="cart-summary">
            <h3 className="summary-title">Order Summary</h3>

            <div className="summary-rows">
              <div className="summary-row"><span>Subtotal</span><span>{formatPrice(cart.itemsPrice)}</span></div>
              <div className="summary-row"><span>Shipping</span><span>{cart.shippingPrice === 0 ? <span className="text-success">FREE</span> : formatPrice(cart.shippingPrice)}</span></div>
              <div className="summary-row"><span>Tax (18% GST)</span><span>{formatPrice(cart.taxPrice)}</span></div>
              {cart.discountAmount > 0 && <div className="summary-row summary-discount"><span>Coupon ({cart.couponCode})</span><span>-{formatPrice(cart.discountAmount)}</span></div>}
            </div>
            <div className="divider" />
            <div className="summary-row summary-total"><strong>Total</strong><strong>{formatPrice(cart.totalPrice)}</strong></div>

            {/* Coupon */}
            <div className="coupon-section">
              <p className="coupon-label">Have a coupon?</p>
              <div className="coupon-input-row">
                <input className="form-input" value={couponInput} onChange={e => setCouponInput(e.target.value.toUpperCase())} placeholder="Enter coupon code" />
                <button className="btn btn-secondary" onClick={handleCoupon} disabled={couponLoading}>{couponLoading ? '...' : 'Apply'}</button>
              </div>
              <p className="coupon-hint">Try: CAMERA10, LENS20, FIRSTBUY, CSTORE5</p>
            </div>

            <button className="btn btn-primary btn-full btn-lg" onClick={() => navigate('/checkout')}>Proceed to Checkout →</button>
            <Link to="/products" className="btn btn-secondary btn-full mt-sm">Continue Shopping</Link>

            {cart.shippingPrice > 0 && (
              <p className="free-shipping-hint">Add {formatPrice(5000 - cart.itemsPrice)} more for FREE shipping!</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
