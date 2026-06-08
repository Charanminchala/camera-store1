import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { orderAPI, paymentAPI } from '../services/api';
import './Checkout.css';

const STEPS = ['Address', 'Payment', 'Review'];

const Checkout = () => {
  const { cart, clearCart } = useCart();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [placing, setPlacing] = useState(false);

  const [address, setAddress] = useState(
    user?.addresses?.find(a => a.isDefault) || {
      fullName: user?.name || '', phone: user?.phone || '',
      addressLine1: '', addressLine2: '', city: '', state: '', pincode: '', country: 'India'
    }
  );
  const [paymentMethod, setPaymentMethod] = useState('mock');

  const formatPrice = (p) => `₹${(p || 0).toLocaleString('en-IN')}`;

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    const required = ['fullName', 'phone', 'addressLine1', 'city', 'state', 'pincode'];
    for (const f of required) {
      if (!address[f]) { toast.error(`Please fill in ${f}`); return; }
    }
    setStep(1);
  };

  const handlePaymentSubmit = (e) => { e.preventDefault(); setStep(2); };

  const handlePlaceOrder = async () => {
    try {
      setPlacing(true);
      let paymentResult = null;
      if (paymentMethod !== 'mock' && paymentMethod !== 'cod') {
        const intent = await paymentAPI.createIntent(cart.totalPrice);
        paymentResult = { id: intent.paymentId || 'mock', status: 'succeeded', provider: intent.provider };
      }
      const order = await orderAPI.createOrder({ shippingAddress: address, paymentMethod, paymentResult });
      toast.success('Order placed successfully! 🎉');
      navigate(`/orders/${order.order._id}`);
    } catch (e) {
      toast.error(e.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  if (!cart.items?.length) return (
    <div className="checkout-page">
      <div className="container">
        <div className="empty-state" style={{ paddingTop: 120 }}>
          <div className="empty-icon">🛒</div>
          <h3>Your cart is empty</h3>
          <Link to="/products" className="btn btn-primary">Browse Products</Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="checkout-page">
      <div className="container">
        <h1 className="display checkout-title">CHECKOUT</h1>

        {/* Progress */}
        <div className="checkout-steps">
          {STEPS.map((s, i) => (
            <div key={s} className={`step-item ${i === step ? 'active' : i < step ? 'done' : ''}`}>
              <div className="step-circle">{i < step ? '✓' : i + 1}</div>
              <span className="step-label">{s}</span>
              {i < STEPS.length - 1 && <div className="step-line" />}
            </div>
          ))}
        </div>

        <div className="checkout-layout">
          <div className="checkout-main">
            {/* Step 0: Address */}
            {step === 0 && (
              <form onSubmit={handleAddressSubmit} className="checkout-form">
                <h2 className="checkout-section-title">Shipping Address</h2>
                {user?.addresses?.length > 0 && (
                  <div className="saved-addresses">
                    <p className="form-label">Saved Addresses</p>
                    {user.addresses.map(a => (
                      <label key={a._id} className="saved-address-option">
                        <input type="radio" name="savedAddr" onChange={() => setAddress(a)} />
                        <div className="saved-address-body">
                          <strong>{a.fullName}</strong>
                          <p>{a.addressLine1}, {a.city}, {a.state} - {a.pincode}</p>
                        </div>
                      </label>
                    ))}
                    <div className="divider" />
                    <p className="form-label">Or Enter New Address</p>
                  </div>
                )}
                <div className="form-row-2">
                  <div className="form-group"><label className="form-label">Full Name *</label><input className="form-input" value={address.fullName} onChange={e => setAddress(a => ({...a, fullName: e.target.value}))} required /></div>
                  <div className="form-group"><label className="form-label">Phone *</label><input className="form-input" value={address.phone} onChange={e => setAddress(a => ({...a, phone: e.target.value}))} required /></div>
                </div>
                <div className="form-group"><label className="form-label">Address Line 1 *</label><input className="form-input" value={address.addressLine1} onChange={e => setAddress(a => ({...a, addressLine1: e.target.value}))} placeholder="Street address" required /></div>
                <div className="form-group"><label className="form-label">Address Line 2</label><input className="form-input" value={address.addressLine2} onChange={e => setAddress(a => ({...a, addressLine2: e.target.value}))} placeholder="Apartment, suite, etc." /></div>
                <div className="form-row-3">
                  <div className="form-group"><label className="form-label">City *</label><input className="form-input" value={address.city} onChange={e => setAddress(a => ({...a, city: e.target.value}))} required /></div>
                  <div className="form-group"><label className="form-label">State *</label><input className="form-input" value={address.state} onChange={e => setAddress(a => ({...a, state: e.target.value}))} required /></div>
                  <div className="form-group"><label className="form-label">Pincode *</label><input className="form-input" value={address.pincode} onChange={e => setAddress(a => ({...a, pincode: e.target.value}))} required /></div>
                </div>
                <button type="submit" className="btn btn-primary btn-lg">Continue to Payment →</button>
              </form>
            )}

            {/* Step 1: Payment */}
            {step === 1 && (
              <form onSubmit={handlePaymentSubmit} className="checkout-form">
                <h2 className="checkout-section-title">Payment Method</h2>
                <div className="payment-options">
                  {[
                    { id: 'mock', label: 'Demo / Test Payment', icon: '🧪', desc: 'No real charge — for testing' },
                    { id: 'cod', label: 'Cash on Delivery', icon: '💵', desc: 'Pay when your order arrives' },
                    { id: 'stripe', label: 'Credit / Debit Card', icon: '💳', desc: 'Powered by Stripe (test mode)' },
                    { id: 'razorpay', label: 'UPI / Net Banking', icon: '📱', desc: 'Powered by Razorpay' },
                  ].map(opt => (
                    <label key={opt.id} className={`payment-option ${paymentMethod === opt.id ? 'selected' : ''}`}>
                      <input type="radio" name="payment" value={opt.id} checked={paymentMethod === opt.id} onChange={() => setPaymentMethod(opt.id)} />
                      <span className="payment-icon">{opt.icon}</span>
                      <div>
                        <div className="payment-label">{opt.label}</div>
                        <div className="payment-desc">{opt.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
                <div className="checkout-nav">
                  <button type="button" className="btn btn-secondary" onClick={() => setStep(0)}>← Back</button>
                  <button type="submit" className="btn btn-primary btn-lg">Review Order →</button>
                </div>
              </form>
            )}

            {/* Step 2: Review */}
            {step === 2 && (
              <div className="checkout-review">
                <h2 className="checkout-section-title">Review Your Order</h2>
                <div className="review-address-card">
                  <h4>Shipping to:</h4>
                  <p>{address.fullName} · {address.phone}</p>
                  <p>{address.addressLine1}{address.addressLine2 ? ', '+address.addressLine2 : ''}</p>
                  <p>{address.city}, {address.state} - {address.pincode}</p>
                </div>
                <div className="review-payment-card">
                  <h4>Payment:</h4>
                  <p>{paymentMethod === 'mock' ? '🧪 Demo Payment' : paymentMethod === 'cod' ? '💵 Cash on Delivery' : paymentMethod === 'stripe' ? '💳 Card (Stripe)' : '📱 UPI (Razorpay)'}</p>
                </div>
                <div className="review-items">
                  {cart.items.map(item => item.product && (
                    <div key={item.product._id} className="review-item">
                      <img src={item.product.images?.[0]?.url || ''} alt={item.product.name} className="review-item-img" />
                      <span className="review-item-name">{item.product.name}</span>
                      <span className="review-item-qty">×{item.quantity}</span>
                      <span className="review-item-price">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="checkout-nav">
                  <button className="btn btn-secondary" onClick={() => setStep(1)}>← Back</button>
                  <button className="btn btn-primary btn-lg" onClick={handlePlaceOrder} disabled={placing}>
                    {placing ? <><span className="spinner" /> Placing Order...</> : '✓ Place Order'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Summary Sidebar */}
          <div className="checkout-summary">
            <h3>Order Summary</h3>
            <div className="checkout-items-list">
              {cart.items.map(item => item.product && (
                <div key={item.product._id} className="checkout-item">
                  <img src={item.product.images?.[0]?.url || ''} alt={item.product.name} />
                  <div className="checkout-item-info">
                    <span>{item.product.name}</span>
                    <span className="text-muted text-sm">×{item.quantity}</span>
                  </div>
                  <span>{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="divider" />
            <div className="checkout-totals">
              <div className="total-row"><span>Subtotal</span><span>{formatPrice(cart.itemsPrice)}</span></div>
              <div className="total-row"><span>Shipping</span><span>{cart.shippingPrice === 0 ? 'FREE' : formatPrice(cart.shippingPrice)}</span></div>
              <div className="total-row"><span>Tax</span><span>{formatPrice(cart.taxPrice)}</span></div>
              {cart.discountAmount > 0 && <div className="total-row text-success"><span>Discount</span><span>-{formatPrice(cart.discountAmount)}</span></div>}
              <div className="divider" />
              <div className="total-row total-final"><strong>Total</strong><strong>{formatPrice(cart.totalPrice)}</strong></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
