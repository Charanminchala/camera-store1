// Orders.js
import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { orderAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import StarRating from '../components/common/StarRating';

const STATUS_COLORS = { pending:'warning', confirmed:'info', processing:'info', shipped:'primary', delivered:'success', cancelled:'error', refunded:'secondary' };
const fmtPrice = (p) => `₹${(p||0).toLocaleString('en-IN')}`;
const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' });

export const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    orderAPI.getMyOrders().then(d => setOrders(d.orders)).catch(e => toast.error(e.message)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div style={{ paddingTop: 'calc(var(--header-height) + 32px)', paddingBottom: '64px', minHeight: '100vh' }}>
      <div className="container">
        <h1 className="display" style={{ fontSize: 'clamp(2rem,5vw,3.5rem)', marginBottom: 32 }}>MY ORDERS</h1>
        {orders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <h3>No orders yet</h3>
            <p>Start shopping to see your orders here</p>
            <Link to="/products" className="btn btn-primary">Shop Now</Link>
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            {orders.map(order => (
              <Link key={order._id} to={`/orders/${order._id}`} style={{ textDecoration:'none', color:'inherit' }}>
                <div className="card" style={{ padding: 20, display:'flex', alignItems:'center', gap:20, flexWrap:'wrap' }}>
                  <div style={{ flex:1, minWidth:200 }}>
                    <div style={{ fontSize:'0.75rem', color:'var(--color-text-muted)', fontFamily:'var(--font-mono)' }}>#{order.orderNumber}</div>
                    <div style={{ fontWeight:700, marginTop:4 }}>{fmtDate(order.createdAt)}</div>
                    <div style={{ fontSize:'0.85rem', color:'var(--color-text-secondary)', marginTop:2 }}>{order.items.length} item{order.items.length>1?'s':''}</div>
                  </div>
                  <span className={`badge badge-${STATUS_COLORS[order.orderStatus]||'secondary'}`} style={{ textTransform:'capitalize' }}>{order.orderStatus}</span>
                  <div style={{ fontWeight:700, fontSize:'1.1rem' }}>{fmtPrice(order.totalPrice)}</div>
                  <div style={{ fontSize:'0.85rem', color:'var(--color-primary)' }}>View →</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    orderAPI.getOrder(id).then(d => setOrder(d.order)).catch(e => toast.error(e.message)).finally(() => setLoading(false));
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Cancel this order?')) return;
    try {
      await orderAPI.cancelOrder(id);
      toast.success('Order cancelled');
      const d = await orderAPI.getOrder(id);
      setOrder(d.order);
    } catch (e) { toast.error(e.message); }
  };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  if (!order) return <div className="empty-state"><h3>Order not found</h3><Link to="/orders" className="btn btn-primary">My Orders</Link></div>;

  const STEPS = ['pending','confirmed','processing','shipped','delivered'];
  const stepIdx = STEPS.indexOf(order.orderStatus);

  return (
    <div style={{ paddingTop: 'calc(var(--header-height) + 32px)', paddingBottom: '64px', minHeight: '100vh' }}>
      <div className="container" style={{ maxWidth: 900 }}>
        <nav className="breadcrumb"><Link to="/orders">My Orders</Link><span className="breadcrumb-sep">/</span><span>#{order.orderNumber}</span></nav>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:32, flexWrap:'wrap', gap:16 }}>
          <h1 className="display" style={{ fontSize:'clamp(1.8rem,4vw,3rem)' }}>ORDER #{order.orderNumber}</h1>
          <span className={`badge badge-${STATUS_COLORS[order.orderStatus]||'secondary'}`} style={{ fontSize:'0.85rem', padding:'6px 16px' }}>{order.orderStatus}</span>
        </div>

        {/* Progress */}
        {!['cancelled','refunded'].includes(order.orderStatus) && (
          <div style={{ background:'var(--color-bg-card)', border:'1px solid var(--color-border)', borderRadius:'var(--radius-lg)', padding:24, marginBottom:24 }}>
            <div style={{ display:'flex', alignItems:'center' }}>
              {STEPS.map((s, i) => (
                <div key={s} style={{ display:'flex', alignItems:'center', flex: i < STEPS.length-1 ? 1 : 'none' }}>
                  <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:6 }}>
                    <div style={{ width:32, height:32, borderRadius:'50%', background: i<=stepIdx ? 'var(--color-primary)' : 'var(--color-bg-elevated)', border:`2px solid ${i<=stepIdx?'var(--color-primary)':'var(--color-border)'}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.75rem', fontWeight:700, color: i<=stepIdx?'white':'var(--color-text-muted)' }}>{i<stepIdx?'✓':i+1}</div>
                    <span style={{ fontSize:'0.65rem', color: i<=stepIdx?'var(--color-text-primary)':'var(--color-text-muted)', textTransform:'capitalize', whiteSpace:'nowrap' }}>{s}</span>
                  </div>
                  {i < STEPS.length-1 && <div style={{ flex:1, height:2, background: i<stepIdx?'var(--color-primary)':'var(--color-border)', margin:'0 4px', marginBottom:20 }} />}
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ display:'grid', gridTemplateColumns:'1fr 280px', gap:24, alignItems:'start' }}>
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            {/* Items */}
            <div className="card" style={{ padding:20 }}>
              <h3 style={{ marginBottom:16 }}>Items ({order.items.length})</h3>
              {order.items.map((item, i) => (
                <div key={i} style={{ display:'flex', gap:16, padding:'12px 0', borderTop: i>0?'1px solid var(--color-border)':'none', alignItems:'center' }}>
                  <img src={item.image} alt={item.name} style={{ width:60, height:60, borderRadius:8, objectFit:'cover', background:'var(--color-bg-elevated)' }} />
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:600, fontSize:'0.9rem' }}>{item.name}</div>
                    <div style={{ fontSize:'0.8rem', color:'var(--color-text-secondary)' }}>×{item.quantity} @ {fmtPrice(item.price)}</div>
                  </div>
                  <div style={{ fontWeight:700 }}>{fmtPrice(item.price * item.quantity)}</div>
                </div>
              ))}
            </div>
            {/* Address */}
            <div className="card" style={{ padding:20 }}>
              <h3 style={{ marginBottom:12 }}>Shipping Address</h3>
              <p style={{ fontSize:'0.875rem', lineHeight:1.8, color:'var(--color-text-secondary)' }}>
                <strong style={{ color:'var(--color-text-primary)' }}>{order.shippingAddress?.fullName}</strong><br />
                {order.shippingAddress?.addressLine1}{order.shippingAddress?.addressLine2?', '+order.shippingAddress.addressLine2:''}<br />
                {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}<br />
                📞 {order.shippingAddress?.phone}
              </p>
            </div>
          </div>

          {/* Summary */}
          <div className="card" style={{ padding:20, display:'flex', flexDirection:'column', gap:12 }}>
            <h3>Order Summary</h3>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.875rem', color:'var(--color-text-secondary)' }}><span>Subtotal</span><span>{fmtPrice(order.itemsPrice)}</span></div>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.875rem', color:'var(--color-text-secondary)' }}><span>Shipping</span><span>{order.shippingPrice===0?'FREE':fmtPrice(order.shippingPrice)}</span></div>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.875rem', color:'var(--color-text-secondary)' }}><span>Tax</span><span>{fmtPrice(order.taxPrice)}</span></div>
            {order.discount>0 && <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.875rem', color:'var(--color-success)' }}><span>Discount</span><span>-{fmtPrice(order.discount)}</span></div>}
            <div style={{ borderTop:'1px solid var(--color-border)', paddingTop:12, display:'flex', justifyContent:'space-between', fontWeight:700, fontSize:'1.1rem' }}><span>Total</span><span>{fmtPrice(order.totalPrice)}</span></div>
            <div style={{ fontSize:'0.8rem', color: order.isPaid?'var(--color-success)':'var(--color-warning)', fontWeight:600 }}>{order.isPaid ? `✓ Paid on ${fmtDate(order.paidAt)}` : '⏳ Payment Pending'}</div>
            {['pending','confirmed'].includes(order.orderStatus) && (
              <button className="btn btn-danger btn-sm" onClick={handleCancel}>Cancel Order</button>
            )}
            <Link to="/orders" className="btn btn-secondary btn-sm">← All Orders</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

// Profile.js
export const Profile = () => {
  const { useAuth } = require('../context/AuthContext');
  const { useToast } = require('../context/ToastContext');
  const { authAPI } = require('../services/api');
  // Implemented inline via App
  return null;
};

// Wishlist.js
export const Wishlist = () => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    import('../services/api').then(({ userAPI }) => {
      userAPI.getWishlist().then(d => setWishlist(d.wishlist||[])).finally(() => setLoading(false));
    });
  }, []);

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div style={{ paddingTop:'calc(var(--header-height)+32px)', paddingBottom:64, minHeight:'100vh' }}>
      <div className="container">
        <h1 className="display" style={{ fontSize:'clamp(2rem,5vw,3.5rem)', marginBottom:32 }}>MY WISHLIST</h1>
        {wishlist.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">❤️</div>
            <h3>Your wishlist is empty</h3>
            <p>Save items you love to your wishlist</p>
            <Link to="/products" className="btn btn-primary">Browse Products</Link>
          </div>
        ) : (
          <div className="product-grid">
            {wishlist.map(p => {
              const ProductCard = require('../components/product/ProductCard').default;
              return <ProductCard key={p._id} product={p} />;
            })}
          </div>
        )}
      </div>
    </div>
  );
};
