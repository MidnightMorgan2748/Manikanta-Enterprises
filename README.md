# Manikanta Enterprises — Price & Discount Manager

A full-stack enterprise pricing operations dashboard built for **Manikanta Enterprises** — a goods distribution & supply business.

## 🚀 Features

- **📊 Price Lists** — Live product catalog with category filters, search, and edit/delete
- **🧮 Quote Calculator** — Compound dealer tier + seasonal discount calculator with PDF receipt export
- **📅 Seasonal Schemes** — Configure promotional campaigns by category and date range
- **👥 Customer Management** — Register dealers with pricing tier assignment
- **📈 Analytics & Audits** — Interactive donut chart, 7-day trend line, CSV export
- **🔍 Global Search** — Smart search bar in navbar
- **🕐 Live Clock** — Real-time session clock
- **🔔 Toast Notifications** — Smooth glassmorphism toast alerts

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, TailwindCSS 4 |
| Charts | Recharts |
| Animations | Framer Motion |
| PDF Export | jsPDF + html2canvas |
| Notifications | react-hot-toast |
| Backend | Python Flask |
| Database | SQLite |

## 📦 Setup & Run

### Backend
```bash
cd backend
pip install -r requirements.txt
python app.py
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## 📁 Project Structure

```
Akhil Project/
├── backend/          # Flask API server
│   ├── app.py
│   └── requirements.txt
└── frontend/         # React Vite app
    ├── src/
    │   ├── components/
    │   │   ├── Dashboard.jsx    # Price Lists view
    │   │   ├── EntryForm.jsx    # Quote & Entry Hub
    │   │   ├── Reports.jsx      # Analytics
    │   │   ├── LiveClock.jsx    # Real-time clock
    │   │   └── GlobalSearch.jsx # Search bar
    │   ├── App.jsx
    │   └── index.css
    └── index.html
```

---

© 2026 Manikanta Enterprises · Goods Distribution & Supply System
