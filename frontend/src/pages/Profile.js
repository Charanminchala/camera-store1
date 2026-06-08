import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authAPI, userAPI } from '../services/api';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState('profile');
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);
  const [addrForm, setAddrForm] = useState({ fullName:'', phone:'', addressLine1:'', addressLine2:'', city:'', state:'', pincode:'', country:'India', isDefault:false });
  const [addingAddr, setAddingAddr] = useState(false);
  const [showAddrForm, setShowAddrForm] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const data = await authAPI.updateProfile(profileForm);
      updateUser(data.user);
      toast.success('Profile updated!');
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (pwForm.newPassword.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    try {
      setSaving(true);
      await authAPI.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      setAddingAddr(true);
      await userAPI.addAddress(addrForm);
      toast.success('Address added!');
      setShowAddrForm(false);
      setAddrForm({ fullName:'', phone:'', addressLine1:'', addressLine2:'', city:'', state:'', pincode:'', country:'India', isDefault:false });
    } catch (err) { toast.error(err.message); }
    finally { setAddingAddr(false); }
  };

  const handleDeleteAddress = async (id) => {
    if (!window.confirm('Delete this address?')) return;
    try {
      await userAPI.deleteAddress(id);
      toast.success('Address deleted');
    } catch (err) { toast.error(err.message); }
  };

  return (
    <div style={{ paddingTop: 'calc(var(--header-height) + 32px)', paddingBottom: 64, minHeight: '100vh' }}>
      <div className="container" style={{ maxWidth: 900 }}>
        <div style={{ display:'flex', alignItems:'center', gap:20, marginBottom:32 }}>
          <div style={{ width:70, height:70, borderRadius:'50%', background:'linear-gradient(135deg, var(--color-primary), #ff9a6b)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.8rem', fontWeight:700, color:'white', flexShrink:0 }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 style={{ fontSize:'clamp(1.5rem,3vw,2.5rem)', fontFamily:'var(--font-display)', letterSpacing:'0.05em' }}>{user?.name}</h1>
            <p style={{ color:'var(--color-text-secondary)', fontSize:'0.9rem' }}>{user?.email}</p>
          </div>
        </div>

        <div className="tabs" style={{ marginBottom:32 }}>
          {[['profile','👤 Profile'],['password','🔒 Password'],['addresses','📍 Addresses']].map(([t,l])=>(
            <button key={t} className={`tab ${tab===t?'active':''}`} onClick={()=>setTab(t)}>{l}</button>
          ))}
        </div>

        {tab === 'profile' && (
          <form onSubmit={handleProfileSave} className="card" style={{ padding:32, display:'flex', flexDirection:'column', gap:0 }}>
            <h2 style={{ fontSize:'1.1rem', fontWeight:700, marginBottom:24 }}>Personal Information</h2>
            <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" value={profileForm.name} onChange={e=>setProfileForm(f=>({...f,name:e.target.value}))} required /></div>
            <div className="form-group"><label className="form-label">Email</label><input className="form-input" value={user?.email} disabled style={{opacity:0.5}} /></div>
            <div className="form-group"><label className="form-label">Phone</label><input className="form-input" value={profileForm.phone} onChange={e=>setProfileForm(f=>({...f,phone:e.target.value}))} placeholder="+91 98765 43210" /></div>
            <div className="form-group"><label className="form-label">Account Role</label><input className="form-input" value={user?.role?.toUpperCase()} disabled style={{opacity:0.5}} /></div>
            <button type="submit" className="btn btn-primary" disabled={saving} style={{alignSelf:'flex-start'}}>{saving?'Saving...':'Save Changes'}</button>
          </form>
        )}

        {tab === 'password' && (
          <form onSubmit={handlePasswordChange} className="card" style={{ padding:32, display:'flex', flexDirection:'column', gap:0 }}>
            <h2 style={{ fontSize:'1.1rem', fontWeight:700, marginBottom:24 }}>Change Password</h2>
            <div className="form-group"><label className="form-label">Current Password</label><input type="password" className="form-input" value={pwForm.currentPassword} onChange={e=>setPwForm(f=>({...f,currentPassword:e.target.value}))} required /></div>
            <div className="form-group"><label className="form-label">New Password</label><input type="password" className="form-input" value={pwForm.newPassword} onChange={e=>setPwForm(f=>({...f,newPassword:e.target.value}))} required /></div>
            <div className="form-group"><label className="form-label">Confirm New Password</label><input type="password" className="form-input" value={pwForm.confirmPassword} onChange={e=>setPwForm(f=>({...f,confirmPassword:e.target.value}))} required /></div>
            <button type="submit" className="btn btn-primary" disabled={saving} style={{alignSelf:'flex-start'}}>{saving?'Changing...':'Change Password'}</button>
          </form>
        )}

        {tab === 'addresses' && (
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            {user?.addresses?.map(addr => (
              <div key={addr._id} className="card" style={{ padding:20, display:'flex', alignItems:'flex-start', gap:16 }}>
                <div style={{ flex:1 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
                    <span style={{ fontWeight:700 }}>{addr.fullName}</span>
                    {addr.isDefault && <span className="badge badge-primary">Default</span>}
                  </div>
                  <p style={{ fontSize:'0.875rem', color:'var(--color-text-secondary)', lineHeight:1.7 }}>
                    {addr.addressLine1}{addr.addressLine2?', '+addr.addressLine2:''}<br/>
                    {addr.city}, {addr.state} - {addr.pincode}<br/>
                    📞 {addr.phone}
                  </p>
                </div>
                <button className="btn btn-danger btn-sm" onClick={()=>handleDeleteAddress(addr._id)}>Delete</button>
              </div>
            ))}
            {!showAddrForm ? (
              <button className="btn btn-secondary" onClick={()=>setShowAddrForm(true)} style={{alignSelf:'flex-start'}}>+ Add New Address</button>
            ) : (
              <form onSubmit={handleAddAddress} className="card" style={{ padding:24 }}>
                <h3 style={{ marginBottom:20, fontWeight:600 }}>New Address</h3>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
                  <div className="form-group"><label className="form-label">Full Name *</label><input className="form-input" value={addrForm.fullName} onChange={e=>setAddrForm(f=>({...f,fullName:e.target.value}))} required /></div>
                  <div className="form-group"><label className="form-label">Phone *</label><input className="form-input" value={addrForm.phone} onChange={e=>setAddrForm(f=>({...f,phone:e.target.value}))} required /></div>
                </div>
                <div className="form-group"><label className="form-label">Address Line 1 *</label><input className="form-input" value={addrForm.addressLine1} onChange={e=>setAddrForm(f=>({...f,addressLine1:e.target.value}))} required /></div>
                <div className="form-group"><label className="form-label">Address Line 2</label><input className="form-input" value={addrForm.addressLine2} onChange={e=>setAddrForm(f=>({...f,addressLine2:e.target.value}))} /></div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:16 }}>
                  <div className="form-group"><label className="form-label">City *</label><input className="form-input" value={addrForm.city} onChange={e=>setAddrForm(f=>({...f,city:e.target.value}))} required /></div>
                  <div className="form-group"><label className="form-label">State *</label><input className="form-input" value={addrForm.state} onChange={e=>setAddrForm(f=>({...f,state:e.target.value}))} required /></div>
                  <div className="form-group"><label className="form-label">Pincode *</label><input className="form-input" value={addrForm.pincode} onChange={e=>setAddrForm(f=>({...f,pincode:e.target.value}))} required /></div>
                </div>
                <label style={{ display:'flex', alignItems:'center', gap:8, fontSize:'0.875rem', cursor:'pointer', marginBottom:16 }}>
                  <input type="checkbox" checked={addrForm.isDefault} onChange={e=>setAddrForm(f=>({...f,isDefault:e.target.checked}))} style={{accentColor:'var(--color-primary)'}} />
                  Set as default address
                </label>
                <div style={{ display:'flex', gap:12 }}>
                  <button type="submit" className="btn btn-primary" disabled={addingAddr}>{addingAddr?'Saving...':'Save Address'}</button>
                  <button type="button" className="btn btn-secondary" onClick={()=>setShowAddrForm(false)}>Cancel</button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
