# 🛍️ BargainHub - AI-Driven E-Commerce Platform

BargainHub is a next-generation marketplace that empowers shoppers to **Name Their Price**. By combining real-time AI negotiation with a premium shopping experience, it brings the thrill of bargaining to the digital age.

---

## 🏛️ Project Structure

The platform is divided into four main independent applications:

*   **[`/backend`](./backend)**: Node.js/Express API with MongoDB and Stripe integration.
*   **[`/customer-app`](./customer-app)**: React/Vite store where users browse, negotiate, and buy.
*   **[`/seller-app`](./seller-app)**: Dashboard for sellers to manage products, view negotiations, and track earnings.
*   **[`/admin-app`](./admin-app)**: Administrative portal to manage user accounts, platform stats, and approve products.

---

## ⚡ Quick Start

### 1. Prerequisite
*   **Node.js v16+**
*   **MongoDB Atlas** account (or local MongoDB)
*   **Stripe Account** (for test mode payments)

### 2. Setup Backend
```bash
cd backend
npm install
cp .env.example .env
# Open .env and add your MONGO_URI, STRIPE_SECRET_KEY, and other configs.
npm run dev
```

### 3. Setup Frontend Apps
For each of the three apps (`customer-app`, `admin-app`, `seller-app`), follow these steps:
```bash
cd [folder-name]
npm install
npm run dev
```
By default:
*   Customer App: `http://localhost:3000`
*   Seller App: `http://localhost:3001`
*   Admin App: `http://localhost:3002`

---

## 🔥 Key Features

### 👤 Customer Features
*   **AI Negotiation**: "Name Your Price" on any product. Our AI agent reacts instantly based on inventory and seller floors.
*   **Secure Stripe Payments**: Dynamic checkout sessions for online payments.
*   **Real-time Order Status**: Track your deal's progress and delivery status.
*   **Interactive Cart & Wishlist**: Curated shopping experience with sleek micro-animations.

### 🏢 Seller Features
*   **Product Management**: Upload products and set "Floor Prices" (the lowest you'll go).
*   **Negotiation Insights**: View active deals and historical bargaining trends.
*   **Earnings Dashboard**: Track your total revenue and sales volume.

### 👑 Admin Features
*   **Moderation Control**: Approve or reject new product submissions from sellers.
*   **Global Stats**: Overview of platform-wide users, orders, and total earnings.
*   **System Notifications**: Real-time alerts for product submissions and critical events.

---

## 🔒 Configuration (.env)

Each app requires its own `.env` configuration.

### Backend (`/backend/.env`)
| Key | Description |
| :--- | :--- |
| `PORT` | API Port (Default: 5000) |
| `MONGO_URI` | Your MongoDB Connection String |
| `JWT_SECRET` | Secret key for auth tokens |
| `STRIPE_SECRET_KEY` | Your sk_test Stripe Key |
| `CLIENT_URL` | Frontend URL for Stripe redirects (Default: `http://localhost:3000`) |

### Frontend Apps (`.env` in each)
| Key | Description |
| :--- | :--- |
| `VITE_API_URL` | Backend URL (e.g., `http://localhost:5000/api`) |

---

## 🤝 Contributing
Feel free to fork this project and submit PRs for new features or bug fixes!

## 📜 License
MIT License.
