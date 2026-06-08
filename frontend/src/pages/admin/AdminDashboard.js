import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const fmtPrice = p => `₹${(p||0).toLocaleString('en-IN')}`;
const fmtNum = n => (n||0).toLocaleString('en-IN');

const STATUS_COLORS = { pending:'warning', confirmed:'info', processing:'info', shipped:'primary', delivered:'success', cancelled:'error', refunded:'secondary' };

const StatCard = ({ icon, label, value, sub, color }) => (
  <div className="card" style={{ padding: 24, display: 'flex', alignItems: 'flex-start', gap: 16 }}>
    <div style={{ width: 52, height: 52, borderRadius: 'var(--radius-lg)', background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', flexShrink: 0 }}>{icon}</div>
    <div>
      <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', marginBottom: 4 }}>{label}</p>
      <p style={{ fontSize: '1.6rem', fontWeight: 700 }}>{value}</p>
      {sub && <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: 2 }}>{sub}</p>}
    </div>
  </div>
);

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    adminAPI.getDashboard()
      .then(d => setData(d))
      .catch(e => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  if (!data) return null;

  const { stats, recentOrders, ordersByStatus, monthlyRevenue, lowStockProducts } = data;

  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  return (
    <div style={{ paddingTop: 'calc(var(--header-height) + 32px)', paddingBottom: 64, minHeight: '100vh' }}>
      <div className="container">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem,4vw,3rem)', letterSpacing: '0.05em' }}>ADMIN DASHBOARD</h1>
            <p style={{ color: 'var(--color-text-secondary)', marginTop: 4 }}>Welcome back, Administrator</p>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/admin/products" className="btn btn-primary">+ Add Product</Link>
            <Link to="/admin/orders" className="btn btn-secondary">Manage Orders</Link>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
          <StatCard icon="💰" label="Total Revenue" value={fmtPrice(stats.totalRevenue)} sub="From paid orders" color="#22c55e" />
          <StatCard icon="📦" label="Total Orders" value={fmtNum(stats.totalOrders)} sub="All time" color="#3b82f6" />
          <StatCard icon="👥" label="Customers" value={fmtNum(stats.totalUsers)} sub="Registered users" color="#f59e0b" />
          <StatCard icon="📷" label="Products" value={fmtNum(stats.totalProducts)} sub="Active listings" color="#ff6b2b" />
          <StatCard icon="⭐" label="Reviews" value={fmtNum(stats.totalReviews)} sub="Customer reviews" color="#a855f7" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24, marginBottom: 24 }}>
          {/* Monthly Revenue Chart */}
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ marginBottom: 20, fontWeight: 700 }}>Revenue (Last 6 Months)</h3>
            {monthlyRevenue.length === 0 ? (
              <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '40px 0' }}>No revenue data yet</p>
            ) : (
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 180 }}>
                {monthlyRevenue.map((m, i) => {
                  const maxRev = Math.max(...monthlyRevenue.map(x => x.revenue));
                  const h = maxRev > 0 ? (m.revenue / maxRev) * 140 : 0;
                  return (
                    <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                      <div style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)' }}>{fmtPrice(m.revenue).replace('₹','₹')}</div>
                      <div style={{ width: '100%', height: h, background: 'var(--color-primary)', borderRadius: '4px 4px 0 0', minHeight: 4, transition: 'height 0.5s ease', position: 'relative' }} title={`${MONTHS[m._id.month-1]}: ${fmtPrice(m.revenue)}`} />
                      <div style={{ fontSize: '0.65rem', color: 'var(--color-text-secondary)' }}>{MONTHS[m._id.month-1]}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Orders by Status */}
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ marginBottom: 20, fontWeight: 700 }}>Orders by Status</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {ordersByStatus.map(s => (
                <div key={s._id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span className={`badge badge-${STATUS_COLORS[s._id]||'secondary'}`} style={{ minWidth: 90, textAlign: 'center', textTransform: 'capitalize' }}>{s._id}</span>
                  <div style={{ flex: 1, height: 6, background: 'var(--color-border)', borderRadius: 3 }}>
                    <div style={{ height: '100%', background: 'var(--color-primary)', borderRadius: 3, width: `${Math.min(100, (s.count / stats.totalOrders) * 100)}%` }} />
                  </div>
                  <span style={{ fontSize: '0.875rem', fontWeight: 600, minWidth: 24, textAlign: 'right' }}>{s.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          {/* Recent Orders */}
          <div className="card" style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontWeight: 700 }}>Recent Orders</h3>
              <Link to="/admin/orders" style={{ fontSize: '0.8rem', color: 'var(--color-primary)' }}>View All →</Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {recentOrders.map(order => (
                <div key={order._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--color-border)' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.85rem', truncate: true }}>#{order.orderNumber}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{order.user?.name}</div>
                  </div>
                  <span className={`badge badge-${STATUS_COLORS[order.orderStatus]||'secondary'}`} style={{ fontSize: '0.65rem', textTransform: 'capitalize' }}>{order.orderStatus}</span>
                  <span style={{ fontWeight: 700, fontSize: '0.875rem', flexShrink: 0 }}>{fmtPrice(order.totalPrice)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Low Stock */}
          <div className="card" style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontWeight: 700 }}>⚠️ Low Stock Alert</h3>
              <Link to="/admin/inventory" style={{ fontSize: '0.8rem', color: 'var(--color-primary)' }}>Manage →</Link>
            </div>
            {lowStockProducts.length === 0 ? (
              <p style={{ color: 'var(--color-success)', fontSize: '0.875rem' }}>✓ All products are well stocked!</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {lowStockProducts.map(p => (
                  <div key={p._id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600 }} className="truncate">{p.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'capitalize' }}>{p.category} · {p.brand}</div>
                    </div>
                    <span style={{ fontWeight: 700, fontSize: '0.875rem', color: p.stock === 0 ? 'var(--color-error)' : 'var(--color-warning)', flexShrink: 0 }}>{p.stock === 0 ? 'Out of Stock' : `${p.stock} left`}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
