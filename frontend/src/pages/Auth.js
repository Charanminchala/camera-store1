// Login.js
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import './Auth.css';

export const Login = () => {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
    try { setLoading(true); await login(form); toast.success('Welcome back!'); navigate(from, { replace: true }); }
    catch (err) { toast.error(err.message || 'Invalid credentials'); }
    finally { setLoading(false); }
  };
  const fillDemo = (type) => {
    if (type === 'user') setForm({ email: 'user@camerastore.com', password: 'user123' });
    else setForm({ email: 'admin@camerastore.com', password: 'admin123' });
  };
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <Link to="/" className="auth-logo">📷 CameraStore</Link>
          <h1 className="auth-title">Welcome Back</h1>
          <p className="auth-subtitle">Sign in to your account</p>
        </div>
        <div className="demo-accounts">
          <p className="demo-label">Quick Demo Access</p>
          <div className="demo-btns">
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => fillDemo('user')}>👤 User Demo</button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => fillDemo('admin')}>⚙️ Admin Demo</button>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group"><label className="form-label">Email</label><input type="email" className="form-input" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} placeholder="you@example.com" required /></div>
          <div className="form-group"><label className="form-label">Password</label><input type="password" className="form-input" value={form.password} onChange={e => setForm(f => ({...f, password: e.target.value}))} placeholder="••••••••" required /></div>
          <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>{loading ? <><span className="spinner" /> Signing in...</> : 'Sign In'}</button>
        </form>
        <p className="auth-switch">Don't have an account? <Link to="/register">Create one</Link></p>
      </div>
    </div>
  );
};

export const Register = () => {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    try { setLoading(true); await register(form); toast.success('Account created! Welcome to CameraStore!'); navigate('/'); }
    catch (err) { toast.error(err.message || 'Registration failed'); }
    finally { setLoading(false); }
  };
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <Link to="/" className="auth-logo">📷 CameraStore</Link>
          <h1 className="auth-title">Create Account</h1>
          <p className="auth-subtitle">Join the CameraStore community</p>
        </div>
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="Your name" required /></div>
          <div className="form-group"><label className="form-label">Email</label><input type="email" className="form-input" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} placeholder="you@example.com" required /></div>
          <div className="form-group"><label className="form-label">Phone (optional)</label><input className="form-input" value={form.phone} onChange={e => setForm(f => ({...f, phone: e.target.value}))} placeholder="+91 98765 43210" /></div>
          <div className="form-group"><label className="form-label">Password</label><input type="password" className="form-input" value={form.password} onChange={e => setForm(f => ({...f, password: e.target.value}))} placeholder="Min 6 characters" required /></div>
          <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>{loading ? <><span className="spinner" /> Creating Account...</> : 'Create Account'}</button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </div>
    </div>
  );
};
