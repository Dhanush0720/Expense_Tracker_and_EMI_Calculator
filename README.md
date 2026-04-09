# FinTrack — Expense Tracker & EMI Calculator

## Tech Stack
- **Frontend**: Pure HTML + CSS (no frameworks)
- **Backend**: Node.js + Express
- **Database**: MongoDB (via Mongoose)

---

## Setup & Run

### Prerequisites
- Node.js 18+
- MongoDB running locally (or a MongoDB Atlas URI)

### Steps

```bash
# 1. Install dependencies
npm install

# 2. Start MongoDB (if running locally)
mongod --dbpath /data/db

# 3. Start the server
npm start

# 4. Open in browser
http://localhost:3000/index.html
```

### Using MongoDB Atlas
Set the MONGO_URI environment variable:
```bash
MONGO_URI="mongodb+srv://user:pass@cluster.mongodb.net/fintrack" npm start
```

---

## Features

### Expense Tracker
- Add expenses and income with category, date, payment mode
- Filter by category, month, or search by description
- Delete any transaction
- Color-coded categories (Food, Transport, Shopping, Health, Utility, EMI, Other)

### EMI Calculator
- Slider-based inputs for Principal, Rate, Tenure
- Real-time monthly EMI calculation
- Interest vs principal breakdown with progress bars
- Amortization schedule (first 24 months shown)
- Save calculated EMIs to your loan list

### Dashboard
- Monthly income, expenses, active EMI count, net savings
- Category-wise spending breakdown with progress bars
- 6-month spending bar chart
- Recent transactions and EMI summary

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | DB connection status |
| GET | /api/expenses | All expenses (query: cat, month, type, search) |
| POST | /api/expenses | Create expense |
| DELETE | /api/expenses/:id | Delete expense |
| GET | /api/expenses/summary | Monthly stats + category breakdown |
| GET | /api/emis | All saved EMIs |
| POST | /api/emis | Save EMI |
| DELETE | /api/emis/:id | Delete EMI |

---

## Notes
- Frontend works **offline** using localStorage as fallback
- When the backend is running, data syncs to MongoDB automatically
- The green dot in the sidebar shows live DB status
