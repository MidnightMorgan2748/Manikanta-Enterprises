const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, '../pricing.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database.');
  }
});

// Initialize schema and seed data
db.serialize(() => {
  // 1. Price Lists
  db.run(`CREATE TABLE IF NOT EXISTS price_lists (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT NOT NULL,
    product_name TEXT NOT NULL,
    base_price REAL NOT NULL,
    unit TEXT NOT NULL
  )`);

  // 2. Discount Schemes
  db.run(`CREATE TABLE IF NOT EXISTS discount_schemes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    scheme_name TEXT NOT NULL,
    category TEXT NOT NULL,
    discount_percentage REAL NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    min_quantity INTEGER DEFAULT 1,
    status TEXT NOT NULL CHECK (status IN ('Active', 'Inactive'))
  )`);

  // 3. Customer Tiers
  db.run(`CREATE TABLE IF NOT EXISTS customer_tiers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tier_name TEXT NOT NULL UNIQUE,
    discount_percentage REAL NOT NULL
  )`);

  // 4. Customers
  db.run(`CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT,
    tier_id INTEGER,
    FOREIGN KEY(tier_id) REFERENCES customer_tiers(id)
  )`);

  // 5. Sales Quotes (Audit / Log)
  db.run(`CREATE TABLE IF NOT EXISTS sales_quotes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_name TEXT NOT NULL,
    customer_tier TEXT NOT NULL,
    product_name TEXT NOT NULL,
    category TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    base_price REAL NOT NULL,
    discount_applied REAL NOT NULL,
    final_price REAL NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Seed default customer tiers if table is empty
  db.get("SELECT COUNT(*) as count FROM customer_tiers", (err, row) => {
    if (row && row.count === 0) {
      const stmt = db.prepare("INSERT INTO customer_tiers (tier_name, discount_percentage) VALUES (?, ?)");
      stmt.run("Retailer", 2.0); // 2% discount
      stmt.run("Wholesaler", 7.5); // 7.5% discount
      stmt.run("Institutional Buyer", 12.0); // 12% discount
      stmt.finalize();
      console.log('Seeded customer tiers.');
    }
  });

  // Seed default price lists (products) if table is empty
  db.get("SELECT COUNT(*) as count FROM price_lists", (err, row) => {
    if (row && row.count === 0) {
      const stmt = db.prepare("INSERT INTO price_lists (category, product_name, base_price, unit) VALUES (?, ?, ?, ?)");
      // Rice Category
      stmt.run("Rice", "Basmati Premium Rice", 1.80, "kg");
      stmt.run("Rice", "Sona Masoori Rice", 1.10, "kg");
      // Dal Category
      stmt.run("Dal", "Toor Dal (Pigeon Peas)", 2.20, "kg");
      stmt.run("Dal", "Moong Dal (Yellow)", 2.40, "kg");
      // Edible Oils Category
      stmt.run("Oils", "Sunflower Cooking Oil", 3.50, "Litre");
      stmt.run("Oils", "Refined Peanut Oil", 4.20, "Litre");
      // Flour Category
      stmt.run("Flour", "Chakki Atta Premium", 0.95, "kg");
      stmt.run("Flour", "Maida (All Purpose)", 0.85, "kg");
      stmt.finalize();
      console.log('Seeded initial product price list.');
    }
  });

  // Seed default active discount scheme if table is empty
  db.get("SELECT COUNT(*) as count FROM discount_schemes", (err, row) => {
    if (row && row.count === 0) {
      const stmt = db.prepare("INSERT INTO discount_schemes (scheme_name, category, discount_percentage, start_date, end_date, min_quantity, status) VALUES (?, ?, ?, ?, ?, ?, ?)");
      stmt.run("Monsoon Rice Special", "Rice", 5.0, "2026-06-01", "2026-08-31", 1, "Active");
      stmt.run("Bulk Dal Promo", "Dal", 8.0, "2026-06-15", "2026-07-31", 50, "Active");
      stmt.finalize();
      console.log('Seeded default discount schemes.');
    }
  });

  // Seed default customers if empty
  db.get("SELECT COUNT(*) as count FROM customers", (err, row) => {
    if (row && row.count === 0) {
      const stmt = db.prepare("INSERT INTO customers (name, phone, tier_id) VALUES (?, ?, ?)");
      stmt.run("Hyderabad Supermarkets", "+91-9988776655", 2); // Wholesaler
      stmt.run("Annapurna Mess", "+91-9876543210", 3); // Institutional
      stmt.run("Krishna Kirana Store", "+91-9123456789", 1); // Retailer
      stmt.finalize();
      console.log('Seeded default customers.');
    }
  });
});

module.exports = db;
