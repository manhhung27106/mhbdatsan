# Court Booking System - Setup & Run Guide

Nếu bạn muốn xem bản chú thích tiếng Việt theo luồng frontend/backend, mở [VIETNAMESE_CODE_MAP.md](VIETNAMESE_CODE_MAP.md).

## Project Structure
```
court-booking-system/
├── server/       # Backend (Express.js + MySQL)
├── client/       # Frontend user app (React + Vite)
└── admin/        # Admin panel (React + Vite + FullCalendar)
```

## Prerequisites
- Node.js (v18+)
- MySQL Server (running locally on localhost:3306)
- npm or yarn

## Database Setup

### 1. Create MySQL Database
```sql
CREATE DATABASE court_booking_demo;
```

### 2. Seed Demo Data (20 Courts)
From `server/` folder:
```bash
cd server
node seed.js
```

This will:
- Create `courts` table
- Create `bookings` table  
- Insert 20 demo courts (15 regular, 5 VIP with varying prices)
- Populate with realistic images from Unsplash

## Running the Application

### Terminal 1: Backend Server
```bash
cd server
npm install
npm run dev
# Server runs on http://localhost:3000
```

### Terminal 2: Client App
```bash
cd client
npm install
npm run dev
# Client runs on http://localhost:5173
```

### Terminal 3: Admin App
```bash
cd admin
npm install
npm install @fullcalendar/react @fullcalendar/timegrid @fullcalendar/interaction
npm run dev
# Admin runs on http://localhost:5174 (or 5173 alternate port)
```

## Features

### Client App (User Interface)
- **Home Page**: Dashboard with stats (optional)
- **Courts Page** (`/courts`): Browse all courts with VIP/Standard grouping
  - Filter by search, status, sports type
  - Card with price tag, status badge, hover effects
  - Pagination (6 per page)
- **Find Court** (`/find-court`): Same as Courts page with category tags
- **Checkout** (`/checkout`): Payment form with:
  - Multiple payment methods (card, wallet, transfer)
  - Customer details, booking date/time
  - Order summary with discounts
- **Booking History** (`/history`): View all bookings as card grid
  - Status badges (confirmed/pending/cancelled)
  - Quick actions (view details, cancel)

**Navigation**: Sidebar with MHB logo, menu items (Sân, Đặt chỗ, Lịch đặt), Logout

### Admin Panel
- **Dashboard** (`/`): 
  - 4 stat cards (revenue, bookings, active courts, maintenance)
  - Booking analytics chart (FullCalendar support)
  - Recent bookings table
- **Schedule** (`/schedule`): FullCalendar time grid
  - Drag/drop to reschedule bookings
  - Real-time sync with database
  - Day view with 6:00 AM - 11:00 PM slots
- **Courts** (`/courts`):
  - Add new court (name, price, status, image upload)
  - List all courts in table with image preview
  - Delete courts

**Navigation**: Sidebar with MHB logo, menu items (Tổng quan, Lịch trình, Sân), Logout

## API Endpoints

### Courts
- `GET /api/courts` - List all courts
- `POST /api/courts` - Create court (admin)
- `DELETE /api/courts/:id` - Delete court (admin)

### Bookings
- `GET /api/bookings` - List all bookings
- `POST /api/bookings` - Create booking
- `PUT /api/bookings/:id` - Update booking (status, start, end for drag/drop)
 k
### Admin
- `GET /api/admin/stats` - Dashboard statistics

### Uploads
- `POST /api/upload` - Upload court image

## Database Schema

### Courts Table
```sql
CREATE TABLE courts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  price INT NOT NULL,
  status VARCHAR(50) DEFAULT 'available',
  image VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Bookings Table
```sql
CREATE TABLE bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(255) NOT NULL,
  court_id INT NOT NULL,
  booking_date DATE,
  booking_time VARCHAR(10),
  total_price INT,
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (court_id) REFERENCES courts(id)
);
```

## Theme Colors
- Primary Blue: `#0b63d8`
- Dark Text: `#0b1220`
- Muted: `#64748b` / `#f5f7fb`
- Success Green: `#10b981`
- Red (Cancel): `#ef4444`

## Styling
- Font: Inter, Segoe UI
- Card shadow: `0 6px 20px rgba(2,6,23,0.06)`
- Border radius: `10px - 12px`
- Spacing: 6px to 28px grid

## No Authentication
- All routes are open (no login required)
- Demo mode for testing

## Troubleshooting

**MySQL Connection Error**
- Ensure MySQL is running
- Check credentials in `server/config/db.js`
- Verify database exists: `court_booking_demo`

**Port Already in Use**
- Client: Change in `vite.config.js`
- Admin: Change in `vite.config.js`  
- Server: Change port in `server.js`

**FullCalendar Not Working**
- Ensure admin app has all dependencies:
  ```bash
  npm install @fullcalendar/react @fullcalendar/timegrid @fullcalendar/interaction
  ```

**File Upload Issues**
- Check `server/uploads/` directory exists and has write permissions
- Restart server after creating directory

## Development Notes
- React 19, Vite 8, Express 5, MySQL2
- Hot reload enabled on all frontends
- CORS enabled on server
- Toast notifications via react-hot-toast
