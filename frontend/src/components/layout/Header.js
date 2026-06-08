import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import './Header.css';

const Header = () => {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); setSearchOpen(false); }, [location]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    navigate('/');
  };

  const navLinks = [
    { label: 'Cameras', to: '/products?category=cameras' },
    { label: 'Lenses', to: '/products?category=lenses' },
    { label: 'Accessories', to: '/products?category=accessories' },
    { label: 'Tripods', to: '/products?category=tripods' },
    { label: 'Lighting', to: '/products?category=lighting' },
  ];

  return (
    <header className={`header ${scrolled ? 'header-scrolled' : ''}`}>
      <div className="header-inner">
        {/* Logo */}
        <Link to="/" className="header-logo">
          <span className="logo-icon">📷</span>
          <span className="logo-text">
            <span className="logo-camera">Camera</span>
            <span className="logo-store">Store</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="header-nav hide-mobile">
          {navLinks.map(link => (
            <Link key={link.label} to={link.to} className="header-nav-link">{link.label}</Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="header-actions">
          {/* Search */}
          <div className={`header-search ${searchOpen ? 'search-open' : ''}`}>
            {searchOpen ? (
              <form onSubmit={handleSearch} className="search-form">
                <input
                  ref={searchRef}
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search cameras, lenses..."
                  className="search-input"
                />
                <button type="submit" className="search-btn">⌕</button>
                <button type="button" onClick={() => setSearchOpen(false)} className="search-close">✕</button>
              </form>
            ) : (
              <button className="action-btn" onClick={() => setSearchOpen(true)} title="Search">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              </button>
            )}
          </div>

          {/* Wishlist */}
          <Link to="/wishlist" className="action-btn action-badge-wrap" title="Wishlist">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
            {wishlistCount > 0 && <span className="action-badge">{wishlistCount}</span>}
          </Link>

          {/* Cart */}
          <Link to="/cart" className="action-btn action-badge-wrap" title="Cart">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
            {cartCount > 0 && <span className="action-badge">{cartCount}</span>}
          </Link>

          {/* User Menu */}
          {user ? (
            <div className="user-menu-wrap">
              <button className="user-avatar-btn" onClick={() => setUserMenuOpen(!userMenuOpen)}>
                <span className="user-avatar">
                  {user.name?.charAt(0).toUpperCase()}
                </span>
              </button>
              {userMenuOpen && (
                <div className="user-dropdown" onClick={() => setUserMenuOpen(false)}>
                  <div className="user-dropdown-header">
                    <span className="user-name">{user.name}</span>
                    <span className="user-email">{user.email}</span>
                  </div>
                  <div className="dropdown-divider" />
                  <Link to="/profile" className="dropdown-item">👤 My Profile</Link>
                  <Link to="/orders" className="dropdown-item">📦 My Orders</Link>
                  <Link to="/wishlist" className="dropdown-item">❤️ Wishlist</Link>
                  {user.role === 'admin' && (
                    <>
                      <div className="dropdown-divider" />
                      <Link to="/admin" className="dropdown-item dropdown-item-admin">⚙️ Admin Dashboard</Link>
                    </>
                  )}
                  <div className="dropdown-divider" />
                  <button className="dropdown-item dropdown-item-logout" onClick={handleLogout}>🚪 Sign Out</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm hide-mobile">Sign In</Link>
          )}

          {/* Mobile Menu Toggle */}
          <button
            className="mobile-menu-btn show-mobile"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <span className={`hamburger ${menuOpen ? 'open' : ''}`}>
              <span /><span /><span />
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="mobile-menu">
          <nav className="mobile-nav">
            {navLinks.map(link => (
              <Link key={link.label} to={link.to} className="mobile-nav-link">{link.label}</Link>
            ))}
            <div className="mobile-divider" />
            {user ? (
              <>
                <Link to="/profile" className="mobile-nav-link">My Profile</Link>
                <Link to="/orders" className="mobile-nav-link">My Orders</Link>
                {user.role === 'admin' && <Link to="/admin" className="mobile-nav-link">Admin Dashboard</Link>}
                <button className="mobile-nav-link mobile-logout" onClick={handleLogout}>Sign Out</button>
              </>
            ) : (
              <>
                <Link to="/login" className="mobile-nav-link">Sign In</Link>
                <Link to="/register" className="mobile-nav-link">Create Account</Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
