import { useState, useEffect } from 'react';
import { productAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const CATEGORIES = ['cameras','lenses','accessories','tripods','bags','lighting','filters','memory'];
const BRANDS = ['Canon','Sony','Nikon','Fujifilm','Sigma','Tamron','Godox','Lowepro','Peak Design','Gitzo','SanDisk','B+W','Other'];

const emptyProduct = { name:'', slug:'', brand:'', category:'cameras', description:'', shortDescription:'', price:'', originalPrice:'', discount:0, stock:0, sku:'', isFeatured:false, isNew:false, isBestSeller:false, warranty:'1 Year', images:[{url:'',alt:''}], specs:[] };

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'add' | 'edit'
  const [form, setForm] = useState(emptyProduct);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const toast = useToast();
  const LIMIT = 15;

  const load = async () => {
    setLoading(true);
    try {
      const params = { page, limit: LIMIT };
      if (search) params.search = search;
      const d = await productAPI.getProducts(params);
      setProducts(d.products);
      setTotal(d.total);
    } catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [page, search]);

  const openAdd = () => { setForm({ ...emptyProduct, images: [{ url: '', alt: '' }], specs: [] }); setModal('add'); };
  const openEdit = (p) => {
    setForm({
      ...p,
      price: p.price?.toString(),
      originalPrice: p.originalPrice?.toString() || '',
      discount: p.discount?.toString() || '0',
      stock: p.stock?.toString(),
    });
    setModal('edit');
  };

  const handleSave = async () => {
    if (!form.name || !form.slug || !form.price || !form.brand || !form.category) {
      toast.error('Please fill all required fields'); return;
    }
    try {
      setSaving(true);
      const payload = {
        ...form,
        price: Number(form.price),
        originalPrice: form.originalPrice ? Number(form.originalPrice) : undefined,
        discount: Number(form.discount) || 0,
        stock: Number(form.stock) || 0,
        images: form.images.filter(i => i.url),
      };
      if (modal === 'add') { await productAPI.createProduct(payload); toast.success('Product created!'); }
      else { await productAPI.updateProduct(form._id, payload); toast.success('Product updated!'); }
      setModal(null);
      load();
    } catch (e) { toast.error(e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try { await productAPI.deleteProduct(id); toast.success('Product deleted'); load(); }
    catch (e) { toast.error(e.message); }
  };

  const addImage = () => setForm(f => ({ ...f, images: [...f.images, { url: '', alt: '' }] }));
  const updateImage = (i, key, val) => setForm(f => { const imgs = [...f.images]; imgs[i] = { ...imgs[i], [key]: val }; return { ...f, images: imgs }; });
  const removeImage = (i) => setForm(f => ({ ...f, images: f.images.filter((_, idx) => idx !== i) }));
  const addSpec = () => setForm(f => ({ ...f, specs: [...(f.specs||[]), { key: '', value: '' }] }));
  const updateSpec = (i, key, val) => setForm(f => { const specs = [...(f.specs||[])]; specs[i] = { ...specs[i], [key]: val }; return { ...f, specs }; });
  const removeSpec = (i) => setForm(f => ({ ...f, specs: f.specs.filter((_, idx) => idx !== i) }));

  const autoSlug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  return (
    <div style={{ paddingTop: 'calc(var(--header-height) + 32px)', paddingBottom: 64, minHeight: '100vh' }}>
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem,4vw,3rem)', letterSpacing: '0.05em' }}>PRODUCT MANAGER</h1>
          <button className="btn btn-primary" onClick={openAdd}>+ Add Product</button>
        </div>

        <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
          <input className="form-input" style={{ maxWidth: 320 }} placeholder="Search products..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          <span style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>{total} total products</span>
        </div>

        {loading ? <div className="page-loader"><div className="spinner" /></div> : (
          <div className="card" style={{ overflow: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  {['Image','Name','Category','Brand','Price','Stock','Status','Actions'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '12px 16px' }}>
                      <img src={p.images?.[0]?.url || ''} alt={p.name} style={{ width: 48, height: 48, borderRadius: 8, objectFit: 'cover', background: 'var(--color-bg-elevated)' }} />
                    </td>
                    <td style={{ padding: '12px 16px', maxWidth: 220 }}>
                      <div style={{ fontWeight: 600 }} className="truncate">{p.name}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>{p.sku}</div>
                    </td>
                    <td style={{ padding: '12px 16px', textTransform: 'capitalize' }}>{p.category}</td>
                    <td style={{ padding: '12px 16px' }}>{p.brand}</td>
                    <td style={{ padding: '12px 16px', fontWeight: 700 }}>₹{p.price?.toLocaleString('en-IN')}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ color: p.stock === 0 ? 'var(--color-error)' : p.stock <= 5 ? 'var(--color-warning)' : 'var(--color-success)', fontWeight: 600 }}>{p.stock}</span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        {p.isFeatured && <span className="badge badge-primary" style={{ fontSize: '0.6rem' }}>Featured</span>}
                        {p.isNew && <span className="badge badge-info" style={{ fontSize: '0.6rem' }}>New</span>}
                        {p.isBestSeller && <span className="badge badge-success" style={{ fontSize: '0.6rem' }}>Best Seller</span>}
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(p)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p._id)}>Del</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {products.length === 0 && <div style={{ textAlign: 'center', padding: '48px', color: 'var(--color-text-muted)' }}>No products found</div>}
          </div>
        )}

        {/* Pagination */}
        {Math.ceil(total / LIMIT) > 1 && (
          <div className="pagination">
            <button className="pagination-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>←</button>
            {Array.from({ length: Math.min(Math.ceil(total / LIMIT), 5) }, (_, i) => i + 1).map(p => (
              <button key={p} className={`pagination-btn ${p === page ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
            ))}
            <button className="pagination-btn" disabled={page >= Math.ceil(total / LIMIT)} onClick={() => setPage(p => p + 1)}>→</button>
          </div>
        )}

        {/* Product Modal */}
        {modal && (
          <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
            <div className="modal" style={{ maxWidth: 720, maxHeight: '90vh' }}>
              <div className="modal-header">
                <h2>{modal === 'add' ? 'Add Product' : 'Edit Product'}</h2>
                <button className="modal-close" onClick={() => setModal(null)}>×</button>
              </div>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {/* Basic Info */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="form-group">
                    <label className="form-label">Name *</label>
                    <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value, slug: autoSlug(e.target.value) }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Slug *</label>
                    <input className="form-input" value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Brand *</label>
                    <select className="form-input" value={form.brand} onChange={e => setForm(f => ({ ...f, brand: e.target.value }))}>
                      <option value="">Select Brand</option>
                      {BRANDS.map(b => <option key={b}>{b}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Category *</label>
                    <select className="form-input" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                      {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase()+c.slice(1)}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Price (₹) *</label>
                    <input type="number" className="form-input" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Original Price (₹)</label>
                    <input type="number" className="form-input" value={form.originalPrice} onChange={e => setForm(f => ({ ...f, originalPrice: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Discount (%)</label>
                    <input type="number" className="form-input" value={form.discount} onChange={e => setForm(f => ({ ...f, discount: e.target.value }))} min="0" max="100" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Stock *</label>
                    <input type="number" className="form-input" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} min="0" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">SKU</label>
                    <input className="form-input" value={form.sku} onChange={e => setForm(f => ({ ...f, sku: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Warranty</label>
                    <input className="form-input" value={form.warranty} onChange={e => setForm(f => ({ ...f, warranty: e.target.value }))} />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Short Description</label>
                  <input className="form-input" value={form.shortDescription} onChange={e => setForm(f => ({ ...f, shortDescription: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Description *</label>
                  <textarea className="form-input" rows="3" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
                </div>

                {/* Flags */}
                <div style={{ display: 'flex', gap: 24 }}>
                  {[['isFeatured','Featured'],['isNew','New Arrival'],['isBestSeller','Best Seller']].map(([key,lbl]) => (
                    <label key={key} style={{ display:'flex', alignItems:'center', gap:8, cursor:'pointer', fontSize:'0.875rem' }}>
                      <input type="checkbox" checked={!!form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.checked }))} style={{ accentColor:'var(--color-primary)' }} />
                      {lbl}
                    </label>
                  ))}
                </div>

                {/* Images */}
                <div>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                    <label className="form-label" style={{ margin:0 }}>Images</label>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={addImage}>+ Add Image</button>
                  </div>
                  {(form.images||[]).map((img, i) => (
                    <div key={i} style={{ display:'flex', gap:8, marginBottom:8 }}>
                      <input className="form-input" placeholder="Image URL" value={img.url} onChange={e => updateImage(i,'url',e.target.value)} style={{ flex:2 }} />
                      <input className="form-input" placeholder="Alt text" value={img.alt} onChange={e => updateImage(i,'alt',e.target.value)} style={{ flex:1 }} />
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => removeImage(i)}>✕</button>
                    </div>
                  ))}
                </div>

                {/* Specs */}
                <div>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                    <label className="form-label" style={{ margin:0 }}>Specifications</label>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={addSpec}>+ Add Spec</button>
                  </div>
                  {(form.specs||[]).map((spec, i) => (
                    <div key={i} style={{ display:'flex', gap:8, marginBottom:8 }}>
                      <input className="form-input" placeholder="Specification" value={spec.key} onChange={e => updateSpec(i,'key',e.target.value)} />
                      <input className="form-input" placeholder="Value" value={spec.value} onChange={e => updateSpec(i,'value',e.target.value)} />
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => removeSpec(i)}>✕</button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : modal === 'add' ? 'Create Product' : 'Update Product'}</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminProducts;
