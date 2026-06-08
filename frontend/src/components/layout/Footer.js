import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="container footer-grid">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <span>📷</span>
              <span className="footer-logo-text">CameraStore</span>
            </Link>
            <p className="footer-tagline">
              Your trusted destination for professional cameras, lenses, and photography equipment since 2010.
            </p>
            <div className="footer-social">
              {['Instagram','YouTube','Facebook','Twitter'].map(s => (
                <a key={s} href="#!" className="social-link" title={s}>
                  {s[0]}
                </a>
              ))}
            </div>
          </div>

          <div className="footer-links-col">
            <h4>Shop</h4>
            <ul>
              {[['Cameras','/products?category=cameras'],['Lenses','/products?category=lenses'],['Accessories','/products?category=accessories'],['Tripods','/products?category=tripods'],['Lighting','/products?category=lighting'],['Memory Cards','/products?category=memory']].map(([l,h])=>(
                <li key={l}><Link to={h}>{l}</Link></li>
              ))}
            </ul>
          </div>

          <div className="footer-links-col">
            <h4>Brands</h4>
            <ul>
              {['Canon','Sony','Nikon','Fujifilm','Sigma','Tamron','Godox','Lowepro'].map(b=>(
                <li key={b}><Link to={`/products?brand=${b}`}>{b}</Link></li>
              ))}
            </ul>
          </div>

          <div className="footer-links-col">
            <h4>Support</h4>
            <ul>
              {[['About Us','#!'],['Contact Us','#!'],['FAQs','#!'],['Return Policy','#!'],['Shipping Info','#!'],['Track Order','/orders'],['Privacy Policy','#!'],['Terms of Service','#!']].map(([l,h])=>(
                <li key={l}><Link to={h}>{l}</Link></li>
              ))}
            </ul>
          </div>

          <div className="footer-contact-col">
            <h4>Contact</h4>
            <ul className="footer-contact-list">
              <li><span>📍</span><span>123 Lens Lane, Camera District<br/>Mumbai, Maharashtra 400001</span></li>
              <li><span>📞</span><span>+91-800-CAMERA-1<br/>Mon–Sat, 9am–7pm</span></li>
              <li><span>✉️</span><span>support@camerastore.in</span></li>
            </ul>
            <div className="footer-newsletter">
              <p>Get deals & photography tips</p>
              <form className="newsletter-form" onSubmit={e=>e.preventDefault()}>
                <input type="email" placeholder="your@email.com" className="newsletter-input"/>
                <button type="submit" className="btn btn-primary btn-sm">Subscribe</button>
              </form>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p>© {year} CameraStore. All rights reserved.</p>
          <div className="footer-payments">
            {['VISA','MC','UPI','PayTM','RazorPay'].map(p=>(
              <span key={p} className="payment-badge">{p}</span>
            ))}
          </div>
          <p className="footer-made">Made with ❤️ in India</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
