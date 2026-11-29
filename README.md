# 🌱 FarmConnect – Direct Farmer-to-Consumer Marketplace

> **"From Farmers to Your Table. No Unnecessary Middlemen."**

FarmConnect is a full-stack, direct agricultural marketplace web application built to eliminate unnecessary intermediaries in the agricultural supply chain. By directly connecting verified farmers with consumers, restaurants, and retailers, FarmConnect increases farmer profit margins by up to 40% while providing consumers with chemical-free, farm-fresh produce at fair, transparent prices.

---

## 🎨 Premium UI & Design Direction

Crafted to meet startup-grade aesthetic standards with modern SaaS sensibilities:

- **Primary Brand Color**: Forest Green (`#164B35`)
- **Secondary Accent**: Emerald (`#22A06B`)
- **Card Backgrounds**: Crisp White (`#FFFFFF`) with subtle border lines (`#E2E8F0`)
- **Background**: Soft Sand/Mint (`#F7F9F4`)
- **Highlights**: Warm Harvest Gold (`#F4C76B`)
- **Typography**: Plus Jakarta Sans & Inter
- **Interactions**: Smooth hover elevations, interactive status trackers, responsive charts.

---

## 🛠️ Mandatory Technology Stack

| Layer | Technology | Details |
| :--- | :--- | :--- |
| **Frontend** | React 19 + Vite | Blazing fast build & HMR |
| **Styling** | Tailwind CSS v4 | Clean modular utility styles |
| **Icons** | Lucide React | Modern minimalist icons |
| **Charts** | Recharts | Interactive area and bar charts |
| **Database** | MongoDB | Native document collections via **PyMongo** (No SQLite/Postgres) |
| **Backend** | Python Django 6.1 + DRF | REST API micro-services |
| **Authentication** | JWT (PyJWT + bcrypt) | Secure role-based tokens |
| **HTTP Client** | Axios | Interceptors for auto-token injection |
| **Notifications** | React Hot Toast | Real-time feedback alerts |

---

## 🌟 Key Standout Features

### 1. Interactive Middleman Margin Calculator (Feature A)
- Real-time comparison between **Farmer Direct Selling Price** vs **Traditional Multi-Tier Mandi Retail**.
- Interactive volume slider to see compounding savings on individual or restaurant-scale orders.
- Clear visual disclaimer that market prices are illustrative typical estimates.

### 2. Complete Transparent Pricing Breakdown (Feature B)
Every crop page explicitly details where every rupee goes:
- **Farmer Direct Selling Price**: 100% credited to the farmer.
- **Platform Fee (3%)**: Maintenance and quality lab screening.
- **Cold-Chain Logistics**: Direct farm gate dispatch.
- **Eliminated Broker Cut**: Highlights money saved from mandi commission agents.

### 3. Farmer Verification Accreditation Queue (Feature C)
- Farmers submit land acreage, farming method (Organic, Permaculture, ZBNF), and certification numbers.
- Platform Admin reviews credentials and approves/rejects with a single click.
- Verified badge displayed across product listings and profiles.

### 4. Location & Organic Filtering (Feature D)
- Consumers can filter harvests by state/region (Maharashtra, Tamil Nadu, Punjab, Karnataka) and toggle 100% Certified Organic.

### 5. Multi-Step Live Order Tracking (Feature E)
Consumers track their harvest delivery through an animated 5-step stepper:
1. **Order Placed** → Submitted directly to the grower.
2. **Accepted** → Farmer accepts order and allocates field harvest lot.
3. **Preparing** → Picking produce fresh from fields in morning mist.
4. **Shipped** → Dispatched in temperature-controlled express vans.
5. **Delivered** → Handed over at doorstep with verified freshness.

---

## 👥 Demo Accounts (1-Click Instant Login)

Use the **"1-Click Demo"** button on the top navbar or these credentials:

| Role | Email | Password | Access |
| :--- | :--- | :--- | :--- |
| **Farmer (Producer)** | `ramesh@farmconnect.org` | `farmer123` | Farmer Dashboard, Product Management, Order Dispatch |
| **Consumer (Buyer)** | `priya@gmail.com` | `consumer123` | Marketplace, Cart, Live Order Tracking, Wishlist |
| **Administrator** | `admin@farmconnect.org` | `admin123` | Verification Queue, User Moderation, GMV Analytics |

---

## 🚀 Running the Project Locally

### Prerequisites
- Node.js (v18+ or v22+)
- Python 3.10+
- MongoDB running on `mongodb://127.0.0.1:27017/`

### 1. Start the Django REST Backend
```powershell
cd FarmConnect/backend
# Python virtual env or global python
python manage.py runserver 127.0.0.1:8000
```
*(Or simply double click `run_backend.bat`)*

### 2. Start the Vite React Frontend
```powershell
cd FarmConnect/frontend
npm run dev
```
*(Or simply double click `run_frontend.bat`)*

Open your browser at: **`http://localhost:5173`**
