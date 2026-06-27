const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());

// ----------------------------------------------------
// 1. PRICE LIST / PRODUCTS CRUD
// ----------------------------------------------------

// Get all products
app.get('/api/price-lists', (req, res) => {
  db.all('SELECT * FROM price_lists ORDER BY category, product_name', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Add new product price list
app.post('/api/price-lists', (req, res) => {
  const { category, product_name, base_price, unit } = req.body;
  if (!category || !product_name || base_price === undefined || !unit) {
    return res.status(400).json({ error: 'Missing required product fields' });
  }

  const query = `INSERT INTO price_lists (category, product_name, base_price, unit) VALUES (?, ?, ?, ?)`;
  db.run(query, [category, product_name, base_price, unit], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ id: this.lastID, category, product_name, base_price, unit });
  });
});

// Update product price list
app.put('/api/price-lists/:id', (req, res) => {
  const { id } = req.params;
  const { category, product_name, base_price, unit } = req.body;

  const query = `UPDATE price_lists SET category = ?, product_name = ?, base_price = ?, unit = ? WHERE id = ?`;
  db.run(query, [category, product_name, base_price, unit, id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ id: Number(id), category, product_name, base_price, unit });
  });
});

// Delete product price list
app.delete('/api/price-lists/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM price_lists WHERE id = ?', id, function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ message: 'Product deleted successfully', id: Number(id) });
  });
});

// ----------------------------------------------------
// 2. DISCOUNT SCHEMES CRUD
// ----------------------------------------------------

// Get all schemes
app.get('/api/discount-schemes', (req, res) => {
  db.all('SELECT * FROM discount_schemes ORDER BY id DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Add new scheme
app.post('/api/discount-schemes', (req, res) => {
  const { scheme_name, category, discount_percentage, start_date, end_date, min_quantity } = req.body;
  if (!scheme_name || !category || discount_percentage === undefined || !start_date || !end_date) {
    return res.status(400).json({ error: 'Missing required discount scheme fields' });
  }

  const query = `INSERT INTO discount_schemes (scheme_name, category, discount_percentage, start_date, end_date, min_quantity, status) VALUES (?, ?, ?, ?, ?, ?, 'Active')`;
  db.run(query, [scheme_name, category, discount_percentage, start_date, end_date, min_quantity || 1], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ id: this.lastID, scheme_name, category, discount_percentage, start_date, end_date, min_quantity: min_quantity || 1, status: 'Active' });
  });
});

// Patch status of discount scheme
app.patch('/api/discount-schemes/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  if (!status || (status !== 'Active' && status !== 'Inactive')) {
    return res.status(400).json({ error: 'Invalid status value' });
  }

  db.run('UPDATE discount_schemes SET status = ? WHERE id = ?', [status, id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Discount scheme not found' });
    }
    res.json({ id: Number(id), status });
  });
});

// Delete discount scheme
app.delete('/api/discount-schemes/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM discount_schemes WHERE id = ?', id, function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Discount scheme not found' });
    }
    res.json({ message: 'Discount scheme deleted successfully', id: Number(id) });
  });
});

// ----------------------------------------------------
// 3. CUSTOMERS & TIERS GET/POST
// ----------------------------------------------------

// Get all customer tiers
app.get('/api/customer-tiers', (req, res) => {
  db.all('SELECT * FROM customer_tiers ORDER BY discount_percentage ASC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Get all customers (with joined tier details)
app.get('/api/customers', (req, res) => {
  const query = `
    SELECT c.*, t.tier_name, t.discount_percentage as tier_discount 
    FROM customers c 
    LEFT JOIN customer_tiers t ON c.tier_id = t.id 
    ORDER BY c.name
  `;
  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Add new customer
app.post('/api/customers', (req, res) => {
  const { name, phone, tier_id } = req.body;
  if (!name || !tier_id) {
    return res.status(400).json({ error: 'Missing name or tier ID' });
  }

  const query = `INSERT INTO customers (name, phone, tier_id) VALUES (?, ?, ?)`;
  db.run(query, [name, phone || '', tier_id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ id: this.lastID, name, phone, tier_id });
  });
});

// ----------------------------------------------------
// 4. CORE PRICING CALCULATION ENGINE
// ----------------------------------------------------

// POST /api/calculate-price
// Calculates pricing by applying active seasonal discounts and customer tier discounts
app.post('/api/calculate-price', (req, res) => {
  const { customer_id, product_id, quantity } = req.body;

  if (!customer_id || !product_id || !quantity || quantity <= 0) {
    return res.status(400).json({ error: 'Missing customer_id, product_id, or valid quantity' });
  }

  // 1. Fetch customer details and tier discount
  const customerQuery = `
    SELECT c.name, t.tier_name, t.discount_percentage 
    FROM customers c 
    JOIN customer_tiers t ON c.tier_id = t.id 
    WHERE c.id = ?
  `;

  db.get(customerQuery, [customer_id], (err, customer) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    // 2. Fetch product details
    db.get('SELECT * FROM price_lists WHERE id = ?', [product_id], (err, product) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      // 3. Find active seasonal discount schemes matching the product's category
      // Current local date in YYYY-MM-DD
      const today = new Date().toISOString().split('T')[0];
      const discountQuery = `
        SELECT * FROM discount_schemes 
        WHERE category = ? AND status = 'Active' 
          AND start_date <= ? AND end_date >= ?
          AND min_quantity <= ?
        ORDER BY discount_percentage DESC
      `;

      db.all(discountQuery, [product.category, today, today, quantity], (err, schemes) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        // Apply highest discount percentage scheme if found, otherwise 0
        const activeScheme = schemes.length > 0 ? schemes[0] : null;
        const seasonalDiscountPercent = activeScheme ? activeScheme.discount_percentage : 0;
        const tierDiscountPercent = customer.discount_percentage;

        // Perform calculation logic
        const basePrice = product.base_price;
        const totalBase = basePrice * quantity;

        // Apply seasonal discount first
        const seasonalDiscountAmount = totalBase * (seasonalDiscountPercent / 100);
        const priceAfterSeasonal = totalBase - seasonalDiscountAmount;

        // Apply tier discount next
        const tierDiscountAmount = priceAfterSeasonal * (tierDiscountPercent / 100);
        const finalPrice = priceAfterSeasonal - tierDiscountAmount;

        const totalDiscountAmount = totalBase - finalPrice;
        const effectiveDiscountPercent = totalBase > 0 ? (totalDiscountAmount / totalBase) * 100 : 0;

        res.json({
          customer_name: customer.name,
          customer_tier: customer.tier_name,
          product_name: product.product_name,
          category: product.category,
          quantity: Number(quantity),
          unit: product.unit,
          base_price: basePrice,
          total_base: Number(totalBase.toFixed(2)),
          seasonal_discount_scheme: activeScheme ? activeScheme.scheme_name : 'None',
          seasonal_discount_percentage: seasonalDiscountPercent,
          seasonal_discount_amount: Number(seasonalDiscountAmount.toFixed(2)),
          tier_discount_percentage: tierDiscountPercent,
          tier_discount_amount: Number(tierDiscountAmount.toFixed(2)),
          final_price: Number(finalPrice.toFixed(2)),
          total_discount_amount: Number(totalDiscountAmount.toFixed(2)),
          effective_discount_percentage: Number(effectiveDiscountPercent.toFixed(2))
        });
      });
    });
  });
});

// POST /api/quotes
// Saves a quote log in database
app.post('/api/quotes', (req, res) => {
  const { customer_name, customer_tier, product_name, category, quantity, base_price, discount_applied, final_price } = req.body;

  if (!customer_name || !product_name || quantity === undefined || base_price === undefined || final_price === undefined) {
    return res.status(400).json({ error: 'Missing required quote logs' });
  }

  const query = `
    INSERT INTO sales_quotes (customer_name, customer_tier, product_name, category, quantity, base_price, discount_applied, final_price) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;
  db.run(query, [
    customer_name,
    customer_tier || 'N/A',
    product_name,
    category || 'General',
    quantity,
    base_price,
    discount_applied,
    final_price
  ], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ id: this.lastID, message: 'Quote logged successfully' });
  });
});

// GET all quotes (Recent first)
app.get('/api/quotes', (req, res) => {
  db.all('SELECT * FROM sales_quotes ORDER BY created_at DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// ----------------------------------------------------
// 5. REPORTS & ANALYTICS SUMMARY
// ----------------------------------------------------

app.get('/api/reports/summary', (req, res) => {
  const summary = {};

  // Fetch counts
  db.get('SELECT COUNT(*) as count FROM price_lists', (err, productRes) => {
    if (err) return res.status(500).json({ error: err.message });
    summary.total_products = productRes.count;

    db.get("SELECT COUNT(*) as count FROM discount_schemes WHERE status = 'Active'", (err, schemeRes) => {
      if (err) return res.status(500).json({ error: err.message });
      summary.total_active_schemes = schemeRes.count;

      db.get('SELECT COUNT(*) as count FROM customers', (err, custRes) => {
        if (err) return res.status(500).json({ error: err.message });
        summary.total_customers = custRes.count;

        db.get('SELECT COUNT(*) as count, SUM(final_price) as total_sales FROM sales_quotes', (err, quoteRes) => {
          if (err) return res.status(500).json({ error: err.message });
          summary.total_quotes = quoteRes.count;
          summary.total_sales = Number((quoteRes.total_sales || 0).toFixed(2));

          // Fetch recent 5 quotes
          db.all('SELECT * FROM sales_quotes ORDER BY created_at DESC LIMIT 5', [], (err, recentQuotes) => {
            if (err) return res.status(500).json({ error: err.message });
            summary.recent_quotes = recentQuotes;

            // Fetch average base price and final price by category to show chart data
            const chartQuery = `
              SELECT category, AVG(base_price) as avg_base, AVG(final_price) as avg_final, COUNT(*) as count 
              FROM sales_quotes 
              GROUP BY category
            `;
            db.all(chartQuery, [], (err, chartData) => {
              if (err) return res.status(500).json({ error: err.message });
              summary.category_distribution = chartData;
              res.json(summary);
            });
          });
        });
      });
    });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
