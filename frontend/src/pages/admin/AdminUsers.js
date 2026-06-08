import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const fmtDate = d => new Date(d).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const toast = useToast();
  const LIMIT = 20;

  const load = async () => {
    setLoading(true);
    try {
      const d = await adminAPI.getAllUsers({ page, limit: LIMIT });
      setUsers(d.users);
      setTotal(d.total);
    } catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [page]);

  const handleToggle = async (id) => {
    try {
      const d = await adminAPI.toggleUserStatus(id);
      toast.success(d.message);
      load();
    } catch (e) { toast.error(e.message); }
  };

  return (
    <div style={{ paddingTop:'calc(var(--header-height) + 32px)', paddingBottom:64, minHeight:'100vh' }}>
      <div className="container">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:32, flexWrap:'wrap', gap:16 }}>
          <h1 style={{ fontFamily:'var(--font-display)', fontSize:'clamp(2rem,4vw,3rem)', letterSpacing:'0.05em' }}>USER MANAGER</h1>
          <span style={{ color:'var(--color-text-muted)', fontSize:'0.875rem' }}>{total} total users</span>
        </div>

        {loading ? <div className="page-loader"><div className="spinner" /></div> : (
          <div className="card" style={{ overflow:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.875rem' }}>
              <thead>
                <tr style={{ borderBottom:'1px solid var(--color-border)' }}>
                  {['User','Email','Phone','Role','Joined','Status','Action'].map(h => (
                    <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:'0.7rem', fontWeight:700, letterSpacing:'0.08em', textTransform:'uppercase', color:'var(--color-text-secondary)', whiteSpace:'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id} style={{ borderBottom:'1px solid var(--color-border)' }}>
                    <td style={{ padding:'12px 16px' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                        <div style={{ width:36, height:36, borderRadius:'50%', background:'linear-gradient(135deg,var(--color-primary),#ff9a6b)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:700, fontSize:'0.85rem', flexShrink:0 }}>{u.name?.charAt(0).toUpperCase()}</div>
                        <span style={{ fontWeight:600 }}>{u.name}</span>
                      </div>
                    </td>
                    <td style={{ padding:'12px 16px', color:'var(--color-text-secondary)' }}>{u.email}</td>
                    <td style={{ padding:'12px 16px', color:'var(--color-text-secondary)' }}>{u.phone||'—'}</td>
                    <td style={{ padding:'12px 16px' }}>
                      <span className={`badge ${u.role==='admin'?'badge-primary':'badge-secondary'}`} style={{ textTransform:'capitalize' }}>{u.role}</span>
                    </td>
                    <td style={{ padding:'12px 16px', whiteSpace:'nowrap', color:'var(--color-text-secondary)' }}>{fmtDate(u.createdAt)}</td>
                    <td style={{ padding:'12px 16px' }}>
                      <span className={`badge ${u.isActive?'badge-success':'badge-error'}`}>{u.isActive?'Active':'Inactive'}</span>
                    </td>
                    <td style={{ padding:'12px 16px' }}>
                      {u.role !== 'admin' && (
                        <button className={`btn btn-sm ${u.isActive?'btn-danger':'btn-secondary'}`} onClick={() => handleToggle(u._id)}>
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && <div style={{ textAlign:'center', padding:48, color:'var(--color-text-muted)' }}>No users found</div>}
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
      </div>
    </div>
  );
};

export default AdminUsers;
