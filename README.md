<<<<<<< HEAD
# 📷 CameraStore — Advanced E-Commerce Platform

A **production-grade, MNC-quality** full-stack e-commerce application for a premium camera store. Built with React, Node.js, Express, and MongoDB.

---

## 🚀 Features

### Customer
- 🛍️ Product catalog with filter by category, brand, price range
- 🔍 Full-text search across products
- 📷 Detailed product pages with image gallery & zoom
- 🛒 Persistent cart with coupon support
- ❤️ Wishlist with save/remove
- 📦 Full checkout flow with address & payment
- 💳 Mock / Stripe / Razorpay payment integration
- 📋 Order history & real-time order tracking
- ⭐ Verified product reviews & ratings
- 👤 User profile with saved addresses

### Admin
- 📊 Dashboard with revenue analytics & charts
- 📦 Full order management with status updates
- ➕ Product CRUD (Add/Edit/Delete)
- 📈 Inventory tracking with low-stock alerts
- 👥 User management & account control

### AI Powered
- 🤖 CameraBot AI assistant (OpenAI GPT or rule-based fallback)
- 🎯 AI product recommendations engine

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Context API |
| Styling | Pure CSS (no frameworks), CSS Variables |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose ODM |
| Auth | JWT (JSON Web Tokens) |
| Security | bcryptjs, Helmet, Rate Limiting, CORS |
| AI | OpenAI API (GPT-3.5) with rule-based fallback |
| Payments | Stripe / Razorpay / Mock payment |

---

## ⚡ Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas cloud)
- npm or yarn

### Option 1: Automated Setup (Recommended)
```bash
chmod +x setup.sh
./setup.sh
```

### Option 2: Manual Setup

#### 1. Clone & Install
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

#### 2. Configure Environment Variables

**Backend** (`backend/.env`):
```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:3000
MONGO_URI=mongodb://localhost:27017/camera-store
JWT_SECRET=your_super_secret_jwt_key_change_this_minimum_32_characters
JWT_EXPIRE=30d

# Optional - AI Chatbot
OPENAI_API_KEY=sk-your-openai-key

# Optional - Payment (choose one or both)
STRIPE_SECRET_KEY=sk_test_your_stripe_key
RAZORPAY_KEY_ID=rzp_test_your_key
RAZORPAY_KEY_SECRET=your_razorpay_secret
```

**Frontend** (`frontend/.env`):
```env
REACT_APP_API_URL=http://localhost:5000/api
```

#### 3. Seed the Database
```bash
cd backend
npm run seed
```

#### 4. Start Development Servers

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm start
```

#### 5. Open in Browser
- 🌐 Frontend: http://localhost:3000
- 🔌 Backend API: http://localhost:5000/api/health

---

## 👤 Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@camerastore.com | admin123 |
| Customer | user@camerastore.com | user123 |

---

## 📁 Project Structure

```
camera-store/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js     # Auth logic
│   │   ├── productController.js  # Product CRUD
│   │   ├── cartController.js     # Cart management
│   │   ├── orderController.js    # Order processing
│   │   ├── adminController.js    # Admin operations
│   │   ├── reviewController.js   # Reviews
│   │   ├── userController.js     # User profile
│   │   ├── aiController.js       # AI chatbot & recommendations
│   │   └── paymentController.js  # Payment gateway
│   ├── middleware/
│   │   └── authMiddleware.js     # JWT & role guard
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Order.js
│   │   ├── Cart.js
│   │   └── Review.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── cartRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── adminRoutes.js
│   │   ├── userRoutes.js
│   │   ├── reviewRoutes.js
│   │   ├── paymentRoutes.js
│   │   └── aiRoutes.js
│   ├── utils/
│   │   └── seeder.js             # Sample data seeder
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── components/
│       │   ├── common/
│       │   │   ├── Chatbot.js/.css
│       │   │   ├── ProtectedRoute.js
│       │   │   └── StarRating.js
│       │   ├── layout/
│       │   │   ├── Header.js/.css
│       │   │   └── Footer.js/.css
│       │   └── product/
│       │       └── ProductCard.js/.css
│       ├── context/
│       │   ├── AuthContext.js
│       │   ├── CartContext.js
│       │   ├── WishlistContext.js
│       │   └── ToastContext.js
│       ├── pages/
│       │   ├── Home.js/.css
│       │   ├── Products.js/.css
│       │   ├── ProductDetail.js/.css
│       │   ├── Cart.js/.css
│       │   ├── Checkout.js/.css
│       │   ├── Auth.js/.css
│       │   ├── Orders.js
│       │   ├── Profile.js
│       │   ├── Wishlist.js
│       │   └── admin/
│       │       ├── AdminDashboard.js
│       │       ├── AdminProducts.js
│       │       ├── AdminOrders.js  (+ AdminInventory)
│       │       └── AdminUsers.js
│       ├── services/
│       │   └── api.js             # All API calls
│       ├── styles/
│       │   └── globals.css        # Design system
│       ├── App.js
│       └── index.js
│
├── setup.sh                       # One-click setup script
└── README.md
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |
| PUT | /api/auth/update-profile | Update profile |
| PUT | /api/auth/change-password | Change password |

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/products | List products (with filters) |
| GET | /api/products/:slug | Product details |
| GET | /api/products/filters/meta | Filter metadata |
| POST | /api/products | Create (Admin) |
| PUT | /api/products/:id | Update (Admin) |
| DELETE | /api/products/:id | Delete (Admin) |

### Cart
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/cart | Get cart |
| POST | /api/cart/add | Add item |
| PUT | /api/cart/update | Update quantity |
| DELETE | /api/cart/remove/:id | Remove item |
| POST | /api/cart/coupon | Apply coupon |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/orders | Place order |
| GET | /api/orders/my | My orders |
| GET | /api/orders/:id | Order detail |
| PUT | /api/orders/:id/cancel | Cancel order |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/admin/dashboard | Dashboard stats |
| GET | /api/admin/orders | All orders |
| PUT | /api/admin/orders/:id/status | Update order status |
| GET | /api/admin/users | All users |
| GET | /api/admin/inventory | Inventory |
| PUT | /api/admin/inventory/:id | Update stock |

### AI
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/ai/chat | AI chatbot |
| POST | /api/ai/recommendations | Product recommendations |

---

## 🎁 Sample Coupon Codes

| Code | Discount |
|------|----------|
| CAMERA10 | 10% off |
| LENS20 | 20% off |
| FIRSTBUY | 15% off |
| CSTORE5 | 5% off |

---

## 🚢 Deployment

### Frontend (Vercel/Netlify)
```bash
cd frontend
npm run build
# Deploy /build folder
```

### Backend (Render/Railway/Heroku)
```bash
# Set environment variables in your hosting dashboard
# Deploy the /backend folder
```

---

## 📝 License
MIT — Free for commercial and personal use.

---

Made with ❤️ by the CameraStore Team
=======
# camera-store1
>>>>>>> 4450e685425a43c173a49d9692207eb54fe05795
