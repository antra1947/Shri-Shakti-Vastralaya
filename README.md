# Omi Bhaiya Ki Dukan 🛍️
### Shri Shakti Vastralaya & Arpit Gupta Parivar Collections

> **"30+ Years of Trust, Love and Family Shopping."**

A complete, production-ready mobile-first shopping application for the family business in Jagatpur, UP.

---

## Project Structure

```
shri shakti vastralaya/
├── backend/          ← Node.js + Express + MongoDB API
└── frontend/         ← React PWA (mobile-first shopping app)
```

---

## Quick Start

### Prerequisites
- Node.js 18+ and npm
- MongoDB Atlas account (free tier works fine)
- Cloudinary account (free tier for image storage)

---

## Step 1 – Backend Setup

### 1.1 Create your `.env` file
```bash
cd backend
copy .env.example .env
```
Open `.env` and fill in:
- **MONGODB_URI** – your MongoDB Atlas connection string
- **JWT_SECRET** – any long random string (32+ characters)
- **ADMIN_EMAIL** – your admin login email
- **ADMIN_PASSWORD** – strong password (change after first login!)
- **CLOUDINARY_*** – from your Cloudinary dashboard

### 1.2 Install and seed the database
```bash
npm install
npm run seed
```
This creates:
- The admin account
- All product categories (Sarees, Lehengas, Kurtis, Shirts, Kids, etc.)
- Initial store settings

### 1.3 Start the backend
```bash
npm run dev        # development (auto-restarts)
npm start          # production
```
API runs at: `http://localhost:5000`
Health check: `http://localhost:5000/health`

---

## Step 2 – Frontend Setup

### 2.1 Create your `.env` file
```bash
cd frontend
copy .env.example .env
```
Set `REACT_APP_API_URL=http://localhost:5000/api`

### 2.2 Install and start
```bash
npm install
npm start          # development server on http://localhost:3000
npm run build      # production build
```

---

## Admin Panel

Navigate to: `http://localhost:3000/admin`

Default credentials (from your `.env`):
- Email: `admin@omibhaiyadukan.com`
- Password: `Admin@2024Secure`

**⚠️ Change the password immediately after first login via Profile → Change Password.**

### What you can manage from the Admin Panel:
| Section | Capabilities |
|---|---|
| **Products** | Add, edit, delete, upload images, set prices, manage stock, assign floor |
| **Orders** | View all orders, update status, add tracking numbers |
| **Reviews** | Approve, reject, feature customer reviews before they go public |
| **Settings** | Update phone numbers, store hours, delivery charges, policies |

---

## QR Code for Store Reviews

Generate printable QR codes for your physical store:
```bash
cd backend
npm install qrcode
node src/utils/generateQR.js
```
QR images are saved in `backend/qrcodes/`. Print and place them in your store. Customers scan the code → rate their experience → admin approves before it appears publicly.

---

## Payment Setup (Razorpay)

1. Create a free Razorpay account at razorpay.com
2. Get your Key ID and Key Secret from the dashboard
3. Add to `backend/.env`:
   ```
   RAZORPAY_KEY_ID=rzp_test_...
   RAZORPAY_KEY_SECRET=...
   ```
4. Add to `frontend/.env`:
   ```
   REACT_APP_RAZORPAY_KEY_ID=rzp_test_...
   ```
Until configured, the app shows Cash on Delivery and WhatsApp order as alternatives — no fake payment success is ever shown.

---

## Store Location (Google Maps)

The app currently shows the address as text with a Google Maps search link.

To add an exact map pin:
1. Find your exact shop on Google Maps
2. Right-click the pin → Copy coordinates
3. In Admin Panel → Settings → Store Address → enter Latitude and Longitude

**Do not enter coordinates until you have verified the exact pin on Google Maps.**

---

## Installing as an Android App (PWA)

The app is built as a **Progressive Web App**. To install on Android:

1. Open the app URL in **Chrome** on Android
2. Chrome shows an **"Add to Home Screen"** banner — tap it
3. The app installs on the home screen with the Omi Bhaiya Ki Dukan icon
4. Opens in full-screen mode like a native app

### To generate a real Android APK
Use [PWABuilder](https://www.pwabuilder.com/):
1. Paste your deployed app URL
2. Click "Package for Stores" → Android
3. Download the APK or upload to Play Store

---

## Deployment

### Backend (Render / Railway / VPS)
```bash
# Set all environment variables from .env on the host
# Start command:
npm start
```

### Frontend (Vercel / Netlify)
```bash
npm run build
# Deploy the /build folder
# Set REACT_APP_API_URL to your backend URL
```

---

## Business Details in the App

| Detail | Value |
|---|---|
| Ground Floor | Shri Shakti Vastralaya |
| Ground Floor Owner | Omi Gupta |
| Ground Floor Phone 1 | +91 9140473977 |
| Ground Floor Phone 2 | +91 9415953951 |
| First Floor | Arpit Gupta Parivar Collections |
| First Floor Phone | +91 7651090588 |
| Location | Jagatpur, near Raebareli Chauraha, UP |

All these are editable from **Admin Panel → Settings** without touching any code.

---

## Bugs Fixed

The following bugs were identified and fixed before this build:

1. **`/floor/:floor` route** — `ProductListPage` was reading `floor` only from query params. Fixed to also read from URL params via `useParams()`.
2. **`OrderDetailPage`** — used `require('react-router-dom').useParams()` inside a component (React hooks cannot be called via dynamic `require`). Fixed with a proper top-level import.
3. **`StorePage`** — used `require('react-hot-toast').default.success()` inline in an event handler. Fixed with a top-level `import toast from 'react-hot-toast'`.
4. **`OrdersPage`** — same inline `require('react-hot-toast')` pattern in cancel/error handlers. Fixed with proper imports.
5. **`useCallback` dependency array** — `floorParam` was missing from `getParams`'s dependency array, causing stale closures on floor navigation. Fixed.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router 6, React Hot Toast |
| Styling | Pure CSS with CSS custom properties |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (bcryptjs password hashing) |
| Images | Cloudinary |
| Payments | Razorpay |
| PWA | Create React App with Workbox |

---

*Built for Omi Bhaiya Ki Dukan — Jagatpur, Uttar Pradesh, India 🇮🇳*
