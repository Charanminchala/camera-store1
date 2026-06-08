// AdminOrders.js
import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const fmtPrice = p => `₹${(p||0).toLocaleString('en-IN')}`;
const fmtDate = d => new Date(d).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
const STATUS_COLORS = { pending:'warning', confirmed:'info', processing:'info', shipped:'primary', delivered:'success', cancelled:'error', refunded:'secondary' };
const STATUSES = ['pending','confirmed','processing','shipped','delivered','cancelled','refunded'];

export const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [trackingNo, setTrackingNo] = useState('');
  const [updating, setUpdating] = useState(false);
  const toast = useToast();
  const LIMIT = 20;

  const load = async () => {
    setLoading(true);
    try {
      const params = { page, limit: LIMIT };
      if (filterStatus) params.status = filterStatus;
      const d = await adminAPI.getAllOrders(params);
      setOrders(d.orders);
      setTotal(d.total);
    } catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [page, filterStatus]);

  const openOrder = (order) => { setSelectedOrder(order); setNewStatus(order.orderStatus); setTrackingNo(order.trackingNumber || ''); };

  const handleUpdateStatus = async () => {
    try {
      setUpdating(true);
      await adminAPI.updateOrderStatus(selectedOrder._id, { status: newStatus, trackingNumber: trackingNo });
      toast.success('Order status updated!');
      setSelectedOrder(null);
      load();
    } catch (e) { toast.error(e.message); }
    finally { setUpdating(false); }
  };

  return (
    <div style={{ paddingTop:'calc(var(--header-height) + 32px)', paddingBottom:64, minHeight:'100vh' }}>
      <div className="container">
        <h1 style={{ fontFamily:'var(--font-display)', fontSize:'clamp(2rem,4vw,3rem)', letterSpacing:'0.05em', marginBottom:32 }}>ORDER MANAGER</h1>

        <div style={{ display:'flex', gap:12, marginBottom:24, flexWrap:'wrap', alignItems:'center' }}>
          <select className="form-input" style={{ maxWidth:180 }} value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}>
            <option value="">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s} style={{ textTransform:'capitalize' }}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
          </select>
          <span style={{ color:'var(--color-text-muted)', fontSize:'0.875rem' }}>{total} orders</span>
        </div>

        {loading ? <div className="page-loader"><div className="spinner" /></div> : (
          <div className="card" style={{ overflow:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.875rem' }}>
              <thead>
                <tr style={{ borderBottom:'1px solid var(--color-border)' }}>
                  {['Order #','Date','Customer','Items','Total','Status','Actions'].map(h => (
                    <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:'0.7rem', fontWeight:700, letterSpacing:'0.08em', textTransform:'uppercase', color:'var(--color-text-secondary)', whiteSpace:'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o._id} style={{ borderBottom:'1px solid var(--color-border)' }}>
                    <td style={{ padding:'12px 16px', fontFamily:'var(--font-mono)', fontSize:'0.8rem' }}>#{o.orderNumber}</td>
                    <td style={{ padding:'12px 16px', whiteSpace:'nowrap' }}>{fmtDate(o.createdAt)}</td>
                    <td style={{ padding:'12px 16px' }}><div style={{ fontWeight:600 }}>{o.user?.name}</div><div style={{ fontSize:'0.75rem', color:'var(--color-text-muted)' }}>{o.user?.email}</div></td>
                    <td style={{ padding:'12px 16px' }}>{o.items?.length} item{o.items?.length!==1?'s':''}</td>
                    <td style={{ padding:'12px 16px', fontWeight:700 }}>{fmtPrice(o.totalPrice)}</td>
                    <td style={{ padding:'12px 16px' }}><span className={`badge badge-${STATUS_COLORS[o.orderStatus]||'secondary'}`} style={{ textTransform:'capitalize' }}>{o.orderStatus}</span></td>
                    <td style={{ padding:'12px 16px' }}><button className="btn btn-secondary btn-sm" onClick={() => openOrder(o)}>Manage</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {orders.length === 0 && <div style={{ textAlign:'center', padding:48, color:'var(--color-text-muted)' }}>No orders found</div>}
          </div>
        )}

        {Math.ceil(total/LIMIT)>1 && (
          <div className="pagination">
            <button className="pagination-btn" disabled={page===1} onClick={()=>setPage(p=>p-1)}>←</button>
            {Array.from({length:Math.min(Math.ceil(total/LIMIT),5)},(_,i)=>i+1).map(p=>(
              <button key={p} className={`pagination-btn ${p===page?'active':''}`} onClick={()=>setPage(p)}>{p}</button>
            ))}
            <button className="pagination-btn" disabled={page>=Math.ceil(total/LIMIT)} onClick={()=>setPage(p=>p+1)}>→</button>
          </div>
        )}

        {/* Update Status Modal */}
        {selectedOrder && (
          <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setSelectedOrder(null)}>
            <div className="modal">
              <div className="modal-header">
                <h2>Order #{selectedOrder.orderNumber}</h2>
                <button className="modal-close" onClick={() => setSelectedOrder(null)}>×</button>
              </div>
              <div className="modal-body" style={{ display:'flex', flexDirection:'column', gap:16 }}>
                <div style={{ background:'var(--color-bg-elevated)', borderRadius:'var(--radius-md)', padding:16 }}>
                  <p style={{ fontSize:'0.85rem', color:'var(--color-text-secondary)', marginBottom:4 }}>Customer: <strong style={{ color:'var(--color-text-primary)' }}>{selectedOrder.user?.name}</strong></p>
                  <p style={{ fontSize:'0.85rem', color:'var(--color-text-secondary)', marginBottom:4 }}>Total: <strong style={{ color:'var(--color-text-primary)' }}>{fmtPrice(selectedOrder.totalPrice)}</strong></p>
                  <p style={{ fontSize:'0.85rem', color:'var(--color-text-secondary)' }}>Items: {selectedOrder.items?.length}</p>
                </div>
                <div className="form-group"><label className="form-label">Update Status</label>
                  <select className="form-input" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                    {STATUSES.map(s => <option key={s} value={s} style={{textTransform:'capitalize'}}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
                  </select>
                </div>
                <div className="form-group"><label className="form-label">Tracking Number</label>
                  <input className="form-input" value={trackingNo} onChange={e => setTrackingNo(e.target.value)} placeholder="Enter tracking number" />
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setSelectedOrder(null)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleUpdateStatus} disabled={updating}>{updating?'Updating...':'Update Status'}</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// AdminInventory.js
export const AdminInventory = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [editStock, setEditStock] = useState({});
  const [saving, setSaving] = useState({});
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const d = await adminAPI.getInventory(lowStockOnly ? { lowStock: true } : {});
      setProducts(d.products);
    } catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [lowStockOnly]);

  const handleStockUpdate = async (id) => {
    const newStock = editStock[id];
    if (newStock === undefined || newStock === '') return;
    try {
      setSaving(s => ({ ...s, [id]: true }));
      await adminAPI.updateStock(id, Number(newStock));
      toast.success('Stock updated!');
      setEditStock(s => { const next = { ...s }; delete next[id]; return next; });
      load();
    } catch (e) { toast.error(e.message); }
    finally { setSaving(s => ({ ...s, [id]: false })); }
  };

  return (
    <div style={{ paddingTop:'calc(var(--header-height) + 32px)', paddingBottom:64, minHeight:'100vh' }}>
      <div className="container">
        <h1 style={{ fontFamily:'var(--font-display)', fontSize:'clamp(2rem,4vw,3rem)', letterSpacing:'0.05em', marginBottom:32 }}>INVENTORY</h1>

        <div style={{ display:'flex', gap:16, marginBottom:24, alignItems:'center', flexWrap:'wrap' }}>
          <label style={{ display:'flex', alignItems:'center', gap:8, cursor:'pointer', fontSize:'0.875rem' }}>
            <input type="checkbox" checked={lowStockOnly} onChange={e => setLowStockOnly(e.target.checked)} style={{ accentColor:'var(--color-primary)' }} />
            Show Low Stock Only (≤ 10)
          </label>
          <span style={{ color:'var(--color-text-muted)', fontSize:'0.875rem' }}>{products.length} products</span>
        </div>

        {loading ? <div className="page-loader"><div className="spinner" /></div> : (
          <div className="card" style={{ overflow:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.875rem' }}>
              <thead>
                <tr style={{ borderBottom:'1px solid var(--color-border)' }}>
                  {['Product','SKU','Category','Brand','Price','Current Stock','Update Stock'].map(h => (
                    <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:'0.7rem', fontWeight:700, letterSpacing:'0.08em', textTransform:'uppercase', color:'var(--color-text-secondary)', whiteSpace:'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p._id} style={{ borderBottom:'1px solid var(--color-border)' }}>
                    <td style={{ padding:'12px 16px', maxWidth:240 }}><div style={{ fontWeight:600 }} className="truncate">{p.name}</div></td>
                    <td style={{ padding:'12px 16px', fontFamily:'var(--font-mono)', fontSize:'0.75rem', color:'var(--color-text-muted)' }}>{p.sku||'—'}</td>
                    <td style={{ padding:'12px 16px', textTransform:'capitalize' }}>{p.category}</td>
                    <td style={{ padding:'12px 16px' }}>{p.brand}</td>
                    <td style={{ padding:'12px 16px', fontWeight:700 }}>₹{p.price?.toLocaleString('en-IN')}</td>
                    <td style={{ padding:'12px 16px' }}>
                      <span style={{ fontWeight:700, color: p.stock===0?'var(--color-error)':p.stock<=5?'var(--color-error)':p.stock<=10?'var(--color-warning)':'var(--color-success)' }}>{p.stock}</span>
                      {p.stock===0 && <span className="badge badge-error" style={{ marginLeft:8, fontSize:'0.6rem' }}>Out</span>}
                      {p.stock>0 && p.stock<=5 && <span className="badge badge-error" style={{ marginLeft:8, fontSize:'0.6rem' }}>Critical</span>}
                      {p.stock>5 && p.stock<=10 && <span className="badge badge-warning" style={{ marginLeft:8, fontSize:'0.6rem' }}>Low</span>}
                    </td>
                    <td style={{ padding:'12px 16px' }}>
                      <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                        <input type="number" min="0" className="form-input" style={{ width:80, padding:'6px 10px' }} value={editStock[p._id] !== undefined ? editStock[p._id] : p.stock} onChange={e => setEditStock(s => ({ ...s, [p._id]: e.target.value }))} />
                        <button className="btn btn-primary btn-sm" onClick={() => handleStockUpdate(p._id)} disabled={saving[p._id]}>{saving[p._id] ? '...' : 'Save'}</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {products.length === 0 && <div style={{ textAlign:'center', padding:48, color:'var(--color-text-muted)' }}>No products found</div>}
          </div>
        )}
      </div>
    </div>
  );
};
