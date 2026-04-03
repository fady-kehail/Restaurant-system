# Restaurant & Café Management System

A complete, production-ready POS and management system built for modern restaurants and cafés. Features role-based access for Admins, Waiters, and Kitchen Staff.

## Tech Stack Overview
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Recharts, Lucide UI Icons
- **Backend**: Node.js, Express, TypeScript, Prisma ORM
- **Database**: PostgreSQL (Neon for serverless production deployment)
- **Security**: JWT Authentication, Bcrypt Password Hashing, Helmet, CORS, Express Rate Limit, Zod Validations.

---

## 🚀 Quick Start / Installation

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL database (Local or Cloud)

### 1. Database Setup
1. Create a local PostgreSQL database (e.g., `restaurant_db`).
2. Open `/backend/.env.example` and rename to `/backend/.env`.
3. Update `DATABASE_URL` with your exact connection string.

### 2. Backend Initialization
```bash
cd backend
npm install
npx prisma db push
npm run dev
```
*Note: If `DEMO_MODE=true` is set in your `.env`, the database will automatically seed upon first successful startup with tables, categories, menu items, and the demo users below.*

### 3. Frontend Initialization
```bash
cd frontend
npm install
npm run dev
```
The application will be accessible at `http://localhost:5173`.

---

## 🔑 Demo Credentials

Once seeded, you can log in with:

| Role       | Email                | Password    | Access                            |
| ---------- | -------------------- | ----------- | --------------------------------- |
| **Admin**  | `admin@demo.com`     | `Demo123!`  | Full system settings, metrics     |
| **Waiter** | `waiter@demo.com`    | `Demo123!`  | Start orders, view tables         |
| **Kitchen**| `kitchen@demo.com`   | `Demo123!`  | KDS, mark items as preparing/ready |

---

## 📊 Core Features

**Admin Dashboard**
- Real-time performance metrics (Today's revenue, Order count).
- Data visualization using Recharts (Revenue by day, Top selling items, Order status breakdown).
- Staff (User) management.
- Menu creation (Categories + Items with images).
- Table layout mapping.

**Waiter POS**
- Table visualization colored by occupancy state.
- Intuitive grid-based menu selection cart.
- Live tracker parsing existing order statuses.
- Real-time submission directly to the kitchen display.

**Kitchen Display System (KDS)**
- Auto-polling KDS screen (Updates every 5s).
- Split item management (Cook multiple items inside an order independently).
- Instant UI notifications and late-order highlighting for delays over 15 minutes.

---

## 🛡️ API Architecture

The fully typed backend Express application provides the following REST resources prefixed with `/api`:

- **Auth**: POST `/auth/login`, `/auth/register` (Admin restricted), `/auth/refresh`
- **Users**: CRUD operations for Staff (Admin restricted)
- **Categories**: Category Management
- **Menu Items**: Item CRUD + Fast Status toggling
- **Tables**: Layout sizing and status tracking
- **Orders**: Creation and lifecycle management (Pending -> In Progress -> Ready -> Completed)
- **Dashboard / Reports**: Aggregate pipeline generation for frontend Recharts.

All responses conform to a strict interface:
```typescript
{
  success: boolean;
  data: unknown;
  message: string;
}
```

## screenshots
*(Replace with production screenshots once deployed)*
![Login Page](./assets/sign%20in%20page.png)
![Admin Dashboard](./assets/admin%20dashboard.png)
![Admin Menu](./assets/admin%20menu.png)
![Admin Tables](./assets/admin%20tabels.png)
![Waiter POS](./assets/waiter%20pos.png)
![Kitchen Display System](./assets/staffPage.jpg.png)



---
© 2026 RestaurantOS. Built for high-volume service architectures.
