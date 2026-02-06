# 🍽️ SaaS Food Ordering System - MVP

A modern, multi-tenant food ordering platform with QR code table ordering, real-time order management, and subscription-based restaurant access.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Database Setup](#database-setup)
- [Environment Configuration](#environment-configuration)
- [Running the Application](#running-the-application)
- [Project Structure](#project-structure)
- [Usage Guide](#usage-guide)
- [API Documentation](#api-documentation)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Overview

A comprehensive SaaS solution for restaurants to manage digital menus and accept orders via QR code scanning. The platform features three separate dashboards:

- **Admin Dashboard**: Manage restaurant accounts and subscriptions
- **Restaurant Dashboard**: Manage menus, categories, and real-time orders
- **Customer Interface**: Scan QR codes and place orders seamlessly

## ✨ Features

### Admin Dashboard
- ✅ Create and manage restaurant accounts
- ✅ Assign subscription plans (Free, Basic, Pro)
- ✅ Set subscription expiry dates
- ✅ Activate/deactivate restaurant accounts
- ✅ Manual invoice and payment tracking
- ✅ Dashboard analytics overview

### Restaurant Dashboard
- ✅ Custom category management
- ✅ Menu item management (name, price, description, image, availability)
- ✅ QR code generation for table ordering
- ✅ Real-time order notifications
- ✅ Order status management (New → Preparing → Ready → Completed)
- ✅ Table-based order tracking
- ✅ Optional taxes and service charges
- ✅ Quantity controls for menu items

### Customer Interface
- ✅ QR code scanning for instant menu access
- ✅ Table number entry
- ✅ Category-based menu browsing
- ✅ Floating cart with live total
- ✅ Quantity controls (+ / -)
- ✅ Order placement and confirmation
- ✅ Mobile-first responsive design

## 🛠️ Tech Stack

### Frontend
- **React 18+** - UI library
- **TailwindCSS** - Styling framework
- **React Router** - Navigation
- **Axios** - HTTP client
- **QRCode.react** - QR code generation
- **React Hot Toast** - Notifications

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Bcrypt** - Password hashing
- **JWT** - Authentication
- **CORS** - Cross-origin resource sharing

### Database & Services
- **Supabase** - PostgreSQL database, authentication, and real-time subscriptions
- **Supabase Storage** - Image hosting

## 🏗️ System Architecture

```
┌─────────────────┐
│  Admin Portal   │
│   (Dashboard)   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐      ┌──────────────────┐
│  Node.js API    │◄────►│    Supabase      │
│   (Express)     │      │   (PostgreSQL)   │
└────────┬────────┘      └──────────────────┘
         │                        ▲
         ▼                        │
┌─────────────────┐               │
│   Restaurant    │───────────────┘
│    Dashboard    │    Real-time Updates
└─────────────────┘
         │
         ▼
┌─────────────────┐
│    Customer     │
│   (QR Scan)     │
└─────────────────┘
```

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **Git**
- **Supabase Account** (free tier available)

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/saas-food-ordering.git
cd saas-food-ordering
```

### 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 3. Install Backend Dependencies

```bash
cd ../backend
npm install
```

## 🗄️ Database Setup

### 1. Create Supabase Project

1. Go to [Supabase](https://supabase.com)
2. Create a new project
3. Note your project URL and anon key

### 2. Run Database Migrations

Execute the following SQL in your Supabase SQL Editor:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Restaurants table
CREATE TABLE restaurants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    subscription_plan VARCHAR(50) DEFAULT 'free',
    subscription_active BOOLEAN DEFAULT false,
    subscription_expiry TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Categories table
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Menu items table
CREATE TABLE menu_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    description TEXT,
    image_url TEXT,
    available BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Tables table
CREATE TABLE tables (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    table_number VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(restaurant_id, table_number)
);

-- Orders table
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    table_number VARCHAR(50) NOT NULL,
    status VARCHAR(50) DEFAULT 'new',
    total_amount DECIMAL(10, 2) NOT NULL,
    tax_amount DECIMAL(10, 2) DEFAULT 0,
    service_charge DECIMAL(10, 2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Order items table
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    menu_item_id UUID REFERENCES menu_items(id),
    quantity INTEGER NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    item_name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_restaurants_username ON restaurants(username);
CREATE INDEX idx_categories_restaurant ON categories(restaurant_id);
CREATE INDEX idx_menu_items_restaurant ON menu_items(restaurant_id);
CREATE INDEX idx_menu_items_category ON menu_items(category_id);
CREATE INDEX idx_orders_restaurant ON orders(restaurant_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_order_items_order ON order_items(order_id);

-- Enable Row Level Security (RLS)
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies (Public read for customer access)
CREATE POLICY "Public can view menu items" ON menu_items
    FOR SELECT USING (available = true);

CREATE POLICY "Public can view categories" ON categories
    FOR SELECT USING (true);

CREATE POLICY "Public can insert orders" ON orders
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Public can insert order items" ON order_items
    FOR INSERT WITH CHECK (true);
```

### 3. Set Up Supabase Storage

1. Go to **Storage** in Supabase Dashboard
2. Create a new bucket called `menu-images`
3. Set the bucket to **Public**
4. Configure CORS if needed

## ⚙️ Environment Configuration

### Frontend Environment Variables

Create `.env` file in the `frontend` directory:

```env
REACT_APP_SUPABASE_URL=your_supabase_project_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
REACT_APP_API_URL=http://localhost:5000/api
```

### Backend Environment Variables

Create `.env` file in the `backend` directory:

```env
PORT=5000
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_KEY=your_supabase_service_role_key
JWT_SECRET=your_super_secret_jwt_key_here
NODE_ENV=development
```

## 🏃 Running the Application

### Development Mode

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

### Production Build

**Frontend:**
```bash
cd frontend
npm run build
```

**Backend:**
```bash
cd backend
npm start
```

## 📁 Project Structure

```
saas-food-ordering/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/
│   │   │   │   ├── AdminDashboard.jsx
│   │   │   │   ├── RestaurantManagement.jsx
│   │   │   │   └── SubscriptionManagement.jsx
│   │   │   ├── restaurant/
│   │   │   │   ├── RestaurantDashboard.jsx
│   │   │   │   ├── CategoryManagement.jsx
│   │   │   │   ├── MenuManagement.jsx
│   │   │   │   ├── OrderManagement.jsx
│   │   │   │   └── QRCodeGenerator.jsx
│   │   │   └── customer/
│   │   │       ├── MenuView.jsx
│   │   │       ├── Cart.jsx
│   │   │       └── OrderConfirmation.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── supabase.js
│   │   ├── utils/
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   └── tailwind.config.js
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── adminController.js
│   │   │   ├── restaurantController.js
│   │   │   └── orderController.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   └── errorHandler.js
│   │   ├── routes/
│   │   │   ├── admin.js
│   │   │   ├── restaurant.js
│   │   │   └── orders.js
│   │   ├── utils/
│   │   │   └── supabase.js
│   │   └── server.js
│   ├── package.json
│   └── .env
│
└── README.md
```

## 📖 Usage Guide

### Admin Access

1. Navigate to `/admin/login`
2. Default credentials (first setup):
   - Username: `admin`
   - Password: `admin123` (change immediately!)

### Restaurant Setup

1. Admin creates restaurant account
2. Admin assigns subscription plan
3. Restaurant receives login credentials
4. Restaurant logs in at `/restaurant/login`
5. Restaurant sets up:
   - Categories
   - Menu items
   - Table QR codes

### Customer Ordering

1. Customer scans QR code at table
2. Menu loads automatically
3. Customer selects items and quantities
4. Customer enters table number (if single QR)
5. Customer places order
6. Restaurant receives real-time notification

## 🔌 API Documentation

### Admin Endpoints

```
POST   /api/admin/login                  - Admin login
POST   /api/admin/restaurants            - Create restaurant
GET    /api/admin/restaurants            - List all restaurants
PUT    /api/admin/restaurants/:id        - Update restaurant
DELETE /api/admin/restaurants/:id        - Delete restaurant
PUT    /api/admin/restaurants/:id/subscription - Update subscription
```

### Restaurant Endpoints

```
POST   /api/restaurant/login             - Restaurant login
GET    /api/restaurant/dashboard         - Get dashboard data
POST   /api/restaurant/categories        - Create category
GET    /api/restaurant/categories        - List categories
PUT    /api/restaurant/categories/:id    - Update category
DELETE /api/restaurant/categories/:id    - Delete category
POST   /api/restaurant/menu-items        - Create menu item
GET    /api/restaurant/menu-items        - List menu items
PUT    /api/restaurant/menu-items/:id    - Update menu item
DELETE /api/restaurant/menu-items/:id    - Delete menu item
```

### Order Endpoints

```
GET    /api/orders/:restaurantId         - Get restaurant orders
POST   /api/orders                       - Create order
PUT    /api/orders/:id/status            - Update order status
```

### Public Endpoints

```
GET    /api/menu/:restaurantId           - Get public menu
POST   /api/orders/place                 - Place customer order
```

## 🚀 Deployment

### Frontend Deployment (Vercel/Netlify)

1. **Build the app:**
   ```bash
   npm run build
   ```

2. **Deploy to Vercel:**
   ```bash
   npm i -g vercel
   vercel --prod
   ```

3. **Set environment variables** in Vercel dashboard

### Backend Deployment (Railway/Render)

1. **Push to GitHub**

2. **Connect to Railway/Render**

3. **Set environment variables**

4. **Deploy**

### Environment-Specific Notes

- Update `REACT_APP_API_URL` to production backend URL
- Enable CORS for production domains
- Use HTTPS for all production endpoints
- Configure Supabase RLS policies for production

## 🐛 Troubleshooting

### Common Issues

**Issue: Orders not appearing in real-time**
- Check Supabase real-time is enabled for `orders` table
- Verify WebSocket connection in browser console
- Ensure RLS policies allow read access

**Issue: Images not uploading**
- Verify Supabase storage bucket is public
- Check file size limits (max 5MB recommended)
- Ensure correct MIME types are allowed

**Issue: Authentication errors**
- Verify JWT_SECRET is set correctly
- Check token expiration settings
- Clear browser localStorage and cookies

**Issue: Database connection errors**
- Verify Supabase credentials in .env
- Check Supabase project is not paused
- Ensure service role key has proper permissions

### Debug Mode

Enable debug logging:

```env
NODE_ENV=development
DEBUG=true
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Coding Standards

- Use ESLint and Prettier configurations
- Write meaningful commit messages
- Add comments for complex logic
- Update documentation for new features
- Write tests for critical functionality

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Authors

- Your Name - Initial work

## 🙏 Acknowledgments

- Supabase for backend infrastructure
- TailwindCSS for styling framework
- React community for excellent tools and libraries

## 📞 Support

For support, email support@yourcompany.com or create an issue in the repository.

## 🗺️ Roadmap

- [ ] Online payment integration (Stripe/PayPal)
- [ ] Multi-language support
- [ ] Kitchen display system (KDS)
- [ ] Customer feedback and ratings
- [ ] Analytics dashboard
- [ ] Email notifications
- [ ] SMS notifications
- [ ] Loyalty program
- [ ] Inventory management
- [ ] Staff management
- [ ] Reservation system

## 📊 Version History

- **v1.0.0** (2024-02) - Initial MVP release
  - Admin dashboard
  - Restaurant dashboard
  - Customer ordering interface
  - QR code generation
  - Real-time order management

---

Made with ❤️ for restaurants everywhere