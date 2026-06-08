import { useState, useEffect, lazy, Suspense } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { productAPI, aiAPI } from '../services/api';
import ProductCard from '../components/product/ProductCard';
import './Home.css';

const HERO_SLIDES = [
  {
    title: 'CAPTURE THE\nIMPOSSIBLE',
    subtitle: 'Canon EOS R5 — 45MP Full-Frame. 8K Video. Zero Compromise.',
    cta: 'Shop Cameras',
    link: '/products?category=cameras',
    tag: 'NEW ARRIVAL',
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=1400&auto=format',
    accent: '#ff6b2b',
  },
  {
    title: 'SEE FURTHER\nSHOOT SHARPER',
    subtitle: 'Sony G Master Lenses — Engineered for Perfection.',
    cta: 'Explore Lenses',
    link: '/products?category=lenses',
    tag: 'PROFESSIONAL',
    image: 'https://images.unsplash.com/photo-1606923829579-0cb981a83e2e?w=1400&auto=format',
    accent: '#3b82f6',
  },
  {
    title: 'YOUR STORY\nIN EVERY FRAME',
    subtitle: 'Fujifilm X-T5 — Classic Design. Modern Performance.',
    cta: 'Shop Now',
    link: '/products?category=cameras',
    tag: 'BEST SELLER',
    image: 'https://images.unsplash.com/photo-1589802829985-817e51171b92?w=1400&auto=format',
    accent: '#f5c842',
  },
];

const CATEGORIES = [
  { name: 'Cameras', slug: 'cameras', icon: '📷', desc: 'DSLR & Mirrorless', img: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600' },
  { name: 'Lenses', slug: 'lenses', icon: '🔭', desc: 'Prime & Zoom', img: 'https://images.unsplash.com/photo-1606923829579-0cb981a83e2e?w=600' },
  { name: 'Tripods', slug: 'tripods', icon: '🎬', desc: 'Stability & Precision', img: 'https://images.unsplash.com/photo-1617984753438-7c56b1e37e69?w=600' },
  { name: 'Lighting', slug: 'lighting', icon: '💡', desc: 'Flash & Continuous', img: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600' },
  { name: 'Bags', slug: 'bags', icon: '🎒', desc: 'Carry & Protect', img: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600' },
  { name: 'Accessories', slug: 'accessories', icon: '⚡', desc: 'Clips & Filters & More', img: 'https://images.unsplash.com/photo-1608889825205-eebdb9fc5806?w=600' },
];

const BRANDS = [
  { name: 'Canon', logo: '🔴' },
  { name: 'Sony', logo: '🔵' },
  { name: 'Nikon', logo: '🟡' },
  { name: 'Fujifilm', logo: '🟢' },
  { name: 'Sigma', logo: '⚫' },
  { name: 'Tamron', logo: '🟠' },
  { name: 'Godox', logo: '🟣' },
  { name: 'Lowepro', logo: '⚪' },
];

const FEATURES = [
  { icon: '🚀', title: 'Free Shipping', desc: 'On orders above ₹5,000 across India' },
  { icon: '🔒', title: 'Secure Payments', desc: 'Stripe, Razorpay & UPI supported' },
  { icon: '↩️', title: '30-Day Returns', desc: 'Hassle-free returns guaranteed' },
  { icon: '🛡️', title: 'Genuine Products', desc: '100% authentic, manufacturer warranty' },
];

const Home = () => {
  const [heroIdx, setHeroIdx] = useState(0);
  const [featured, setFeatured] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => setHeroIdx(i => (i + 1) % HERO_SLIDES.length), 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        const [f, n, b] = await Promise.all([
          productAPI.getProducts({ featured: true, limit: 4 }),
          productAPI.getProducts({ newArrival: true, limit: 4 }),
          productAPI.getProducts({ bestSeller: true, limit: 4 }),
        ]);
        setFeatured(f.products);
        setNewArrivals(n.products);
        setBestSellers(b.products);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const slide = HERO_SLIDES[heroIdx];

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero" style={{ '--accent': slide.accent }}>
        <div className="hero-bg" key={heroIdx}>
          <img src={slide.image} alt="Hero" className="hero-bg-img" />
          <div className="hero-overlay" />
        </div>
        <div className="container hero-content">
          <div className="hero-text">
            <span className="hero-tag">{slide.tag}</span>
            <h1 className="hero-title display">
              {slide.title.split('\n').map((line, i) => (
                <span key={i} className="hero-title-line">{line}</span>
              ))}
            </h1>
            <p className="hero-subtitle">{slide.subtitle}</p>
            <div className="hero-ctas">
              <Link to={slide.link} className="btn btn-primary btn-lg hero-cta-primary">{slide.cta}</Link>
              <Link to="/products" className="btn btn-secondary btn-lg">Browse All</Link>
            </div>
          </div>
        </div>
        <div className="hero-dots">
          {HERO_SLIDES.map((_, i) => (
            <button key={i} className={`hero-dot ${i === heroIdx ? 'active' : ''}`} onClick={() => setHeroIdx(i)} />
          ))}
        </div>
      </section>

      {/* Features strip */}
      <section className="features-strip">
        <div className="container features-grid">
          {FEATURES.map(f => (
            <div key={f.title} className="feature-item">
              <span className="feature-icon">{f.icon}</span>
              <div>
                <h4 className="feature-title">{f.title}</h4>
                <p className="feature-desc">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="section">
        <div className="container">
          <div className="section-heading">
            <h2 className="display">SHOP BY <span>CATEGORY</span></h2>
            <Link to="/products" className="section-link">All Products →</Link>
          </div>
          <div className="categories-grid">
            {CATEGORIES.map(cat => (
              <Link key={cat.slug} to={`/products?category=${cat.slug}`} className="category-card">
                <div className="category-card-img">
                  <img src={cat.img} alt={cat.name} loading="lazy" />
                  <div className="category-card-overlay" />
                </div>
                <div className="category-card-body">
                  <span className="category-icon">{cat.icon}</span>
                  <h3 className="category-name">{cat.name}</h3>
                  <p className="category-desc">{cat.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="section section-dark">
        <div className="container">
          <div className="section-heading">
            <h2 className="display">FEATURED <span>PICKS</span></h2>
            <Link to="/products?featured=true" className="section-link">View All →</Link>
          </div>
          {loading ? (
            <div className="product-grid">
              {Array(4).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 380 }} />)}
            </div>
          ) : (
            <div className="product-grid">
              {featured.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* Promo Banner */}
      <section className="promo-banner">
        <div className="container promo-inner">
          <div className="promo-text">
            <span className="promo-tag">LIMITED TIME OFFER</span>
            <h2 className="display promo-title">UP TO 20% OFF<br/>ON ALL LENSES</h2>
            <p>Use code <strong className="promo-code">LENS20</strong> at checkout</p>
            <Link to="/products?category=lenses" className="btn btn-primary btn-lg">Shop Lenses</Link>
          </div>
          <div className="promo-img-wrap">
            <img src="https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=700&auto=format" alt="Lens Sale" className="promo-img" />
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="section">
        <div className="container">
          <div className="section-heading">
            <h2 className="display">NEW <span>ARRIVALS</span></h2>
            <Link to="/products?newArrival=true" className="section-link">View All →</Link>
          </div>
          {loading ? (
            <div className="product-grid">
              {Array(4).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 380 }} />)}
            </div>
          ) : (
            <div className="product-grid">
              {newArrivals.length ? newArrivals.map(p => <ProductCard key={p._id} product={p} />) : featured.slice(0,4).map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* Brand Strip */}
      <section className="brands-section">
        <div className="container">
          <p className="brands-label">Authorised Dealer For</p>
          <div className="brands-row">
            {BRANDS.map(b => (
              <Link key={b.name} to={`/products?brand=${b.name}`} className="brand-chip">
                <span>{b.logo}</span>
                <span>{b.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="section section-dark">
        <div className="container">
          <div className="section-heading">
            <h2 className="display">BEST <span>SELLERS</span></h2>
            <Link to="/products?bestSeller=true" className="section-link">View All →</Link>
          </div>
          {loading ? (
            <div className="product-grid">
              {Array(4).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 380 }} />)}
            </div>
          ) : (
            <div className="product-grid">
              {bestSellers.length ? bestSellers.map(p => <ProductCard key={p._id} product={p} />) : featured.slice(0,4).map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="cta-banner">
        <div className="container cta-inner">
          <h2 className="display cta-title">NEED HELP CHOOSING<br/>THE RIGHT <span>CAMERA?</span></h2>
          <p>Our AI assistant is here 24/7 to guide you to your perfect shot</p>
          <button className="btn btn-primary btn-lg" onClick={() => document.querySelector('.chatbot-trigger')?.click()}>
            Chat with CameraBot 🤖
          </button>
        </div>
      </section>
    </div>
  );
};

export default Home;
