import React, { useState, useEffect } from 'react';
import { Search, Tag, Trash2, Edit3, RefreshCw, AlertTriangle, ShoppingBag, Plus, X, DollarSign, Filter, Package } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const rise = {
  hidden: { opacity: 0, y: 10 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] } },
};

const slideOver = {
  hidden: { x: '100%' },
  show:   { x: 0, transition: { type: 'spring', damping: 28, stiffness: 240 } },
  exit:   { x: '100%', transition: { duration: 0.2, ease: 'easeIn' } },
};

export default function Dashboard({ userRole, onEditProduct, refreshTrigger }) {
  const [products, setProducts]           = useState([]);
  const [schemes, setSchemes]             = useState([]);
  const [loading, setLoading]             = useState(true);
  const [search, setSearch]               = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [categories, setCategories]       = useState([]);
  const [error, setError]                 = useState('');
  const [isDrawerOpen, setIsDrawerOpen]   = useState(false);
  const [drawerProduct, setDrawerProduct] = useState(null);
  const [prodName, setProdName]           = useState('');
  const [prodCategory, setProdCategory]   = useState('');
  const [prodPrice, setProdPrice]         = useState('');
  const [prodUnit, setProdUnit]           = useState('kg');
  const [submitLoading, setSubmitLoading] = useState(false);
  const [drawerError, setDrawerError]     = useState('');

  const API_URL = 'http://localhost:5000/api';

  useEffect(() => { fetchData(); }, [refreshTrigger]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [pRes, sRes] = await Promise.all([
        fetch(`${API_URL}/price-lists`),
        fetch(`${API_URL}/discount-schemes`),
      ]);
      const pData = await pRes.json();
      const sData = await sRes.json();
      setProducts(pData);
      setSchemes(sData);
      setCategories(['All', ...new Set(pData.map(p => p.category))]);
      setError('');
    } catch {
      setError('Could not connect to backend. Verify it is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  const getActiveScheme = (category) => {
    const today = new Date().toISOString().split('T')[0];
    return schemes.find(s =>
      s.category === category &&
      s.status === 'Active' &&
      s.start_date <= today &&
      s.end_date >= today
    );
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this product from the catalog?')) return;
    try {
      const res = await fetch(`${API_URL}/price-lists/${id}`, { method: 'DELETE' });
      if (res.ok) fetchData();
    } catch { /* ignore */ }
  };

  const openAddDrawer = () => {
    setDrawerProduct(null);
    setProdName(''); setProdCategory(''); setProdPrice(''); setProdUnit('kg');
    setDrawerError(''); setIsDrawerOpen(true);
  };

  const openEditDrawer = (product, e) => {
    e.stopPropagation();
    setDrawerProduct(product);
    setProdName(product.product_name);
    setProdCategory(product.category);
    setProdPrice(product.base_price.toString());
    setProdUnit(product.unit);
    setDrawerError(''); setIsDrawerOpen(true);
  };

  const handleDrawerSubmit = async (e) => {
    e.preventDefault();
    if (!prodName || !prodCategory || !prodPrice) { setDrawerError('All fields are required.'); return; }
    setSubmitLoading(true); setDrawerError('');
    const payload = { category: prodCategory, product_name: prodName, base_price: parseFloat(prodPrice), unit: prodUnit };
    try {
      const url = drawerProduct ? `${API_URL}/price-lists/${drawerProduct.id}` : `${API_URL}/price-lists`;
      const method = drawerProduct ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (res.ok) { setIsDrawerOpen(false); fetchData(); }
      else setDrawerError(data.error || 'Failed to save product.');
    } catch { setDrawerError('Connection error.'); }
    finally { setSubmitLoading(false); }
  };

  const filtered = products.filter(p => {
    const matchSearch = p.product_name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase());
    const matchCat = categoryFilter === 'All' || p.category === categoryFilter;
    return matchSearch && matchCat;
  });

  const activeSchemeCount = schemes.filter(s => s.status === 'Active').length;

  return (
    <div>
      {/* ── Page Header ── */}
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
        <div>
          <div className="page-eyebrow">INVENTORY</div>
          <h1 className="page-title">Price Lists</h1>
          <p className="page-subtitle">Live product catalog with active seasonal discount schemes.</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexShrink: 0, marginTop: 8 }}>
          <button onClick={fetchData} className="btn btn-ghost">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
          {userRole === 'admin' && (
            <button onClick={openAddDrawer} className="btn btn-primary">
              <Plus size={15} /> Add Product
            </button>
          )}
        </div>
      </div>

      {/* ── Stat Cards ── */}
      {!loading && !error && (
        <div className="stat-grid">
          <div className="stat-card indigo">
            <div className="stat-card-icon"><ShoppingBag size={16} /></div>
            <div className="stat-card-label">Total Products</div>
            <div className="stat-card-value">{products.length}</div>
            <div className="stat-card-sub">In active catalog</div>
          </div>
          <div className="stat-card violet">
            <div className="stat-card-icon"><Package size={16} /></div>
            <div className="stat-card-label">Categories</div>
            <div className="stat-card-value">{Math.max(categories.length - 1, 0)}</div>
            <div className="stat-card-sub">Product segments</div>
          </div>
          <div className="stat-card amber">
            <div className="stat-card-icon"><Tag size={16} /></div>
            <div className="stat-card-label">Active Schemes</div>
            <div className="stat-card-value">{activeSchemeCount}</div>
            <div className="stat-card-sub">Seasonal discounts live</div>
          </div>
          <div className="stat-card emerald">
            <div className="stat-card-icon"><Search size={16} /></div>
            <div className="stat-card-label">Filtered Results</div>
            <div className="stat-card-value">{filtered.length}</div>
            <div className="stat-card-sub">Matching current filters</div>
          </div>
        </div>
      )}

      {/* ── Error Banner ── */}
      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', background: 'var(--rose-soft)', border: '1px solid rgba(244,63,94,0.25)', borderRadius: 'var(--radius-md)', color: 'var(--rose)', marginBottom: 20, fontSize: 13 }}>
          <AlertTriangle size={16} /> {error}
        </div>
      )}

      {/* ── Panel ── */}
      <div className="panel">
        {/* Panel Header / Filter Bar */}
        <div className="panel-header" style={{ gap: 12, flexWrap: 'wrap' }}>
          <div className="panel-title">
            <div className="panel-title-icon"><ShoppingBag size={14} /></div>
            Product Catalog
          </div>

          <div style={{ display: 'flex', gap: 10, marginLeft: 'auto', alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Search */}
            <div className="input-group" style={{ padding: '7px 12px', gap: 8, minWidth: 220 }}>
              <Search size={14} color="var(--text-muted)" />
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ fontSize: 12 }}
              />
            </div>

            {/* Category filter */}
            <div className="input-group" style={{ padding: '7px 12px', gap: 8, minWidth: 140 }}>
              <Filter size={14} color="var(--text-muted)" />
              <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} style={{ fontSize: 12 }}>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, whiteSpace: 'nowrap' }}>
              {filtered.length} / {products.length} items
            </span>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div style={{ padding: '24px 22px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[1,2,3,4,5].map(i => <div key={i} className="skeleton" style={{ height: 44 }} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><Search size={22} /></div>
            <p>No products found. Try adjusting your search or filters.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Base Price</th>
                  <th>Unit</th>
                  <th>Active Scheme</th>
                  <th>Net Price</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence mode="popLayout">
                  {filtered.map((p, idx) => {
                    const scheme = getActiveScheme(p.category);
                    const net = scheme ? p.base_price * (1 - scheme.discount_percentage / 100) : p.base_price;
                    return (
                      <motion.tr key={p.id} variants={rise} initial="hidden" animate="show" exit={{ opacity: 0, y: -4 }} transition={{ delay: idx * 0.012 }}>
                        <td>
                          <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 13 }}>{p.product_name}</span>
                        </td>
                        <td>
                          <span className="badge badge-indigo">{p.category}</span>
                        </td>
                        <td>
                          <span style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, color: 'var(--text-secondary)', fontSize: 13 }}>
                            ${p.base_price.toFixed(2)}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>per {p.unit}</span>
                        </td>
                        <td>
                          {scheme ? (
                            <span className="scheme-tag">
                              <Tag size={11} /> {scheme.scheme_name} ({scheme.discount_percentage}% off)
                            </span>
                          ) : (
                            <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>—</span>
                          )}
                        </td>
                        <td>
                          {scheme ? (
                            <span className="price-discounted" style={{ fontSize: 14 }}>${net.toFixed(2)}</span>
                          ) : (
                            <span className="price-value" style={{ fontSize: 14 }}>${p.base_price.toFixed(2)}</span>
                          )}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          {userRole === 'admin' ? (
                            <div style={{ display: 'inline-flex', gap: 6 }}>
                              <button className="btn btn-icon" onClick={e => openEditDrawer(p, e)} title="Edit"><Edit3 size={14} /></button>
                              <button className="btn btn-icon danger" onClick={e => handleDelete(p.id, e)} title="Delete"><Trash2 size={14} /></button>
                            </div>
                          ) : (
                            <span className="badge badge-muted">View Only</span>
                          )}
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Add/Edit Drawer ── */}
      <AnimatePresence>
        {isDrawerOpen && (
          <>
            <motion.div
              className="drawer-overlay"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsDrawerOpen(false)}
            />
            <motion.div
              className="drawer-panel"
              variants={slideOver} initial="hidden" animate="show" exit="exit"
            >
              <div className="drawer-header">
                <div>
                  <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: 'var(--indigo)', marginBottom: 4 }}>
                    {drawerProduct ? 'Edit Product' : 'New Product'}
                  </div>
                  <h3 style={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 18, color: 'var(--text-primary)' }}>
                    {drawerProduct ? 'Update Catalog Item' : 'Add to Catalog'}
                  </h3>
                </div>
                <button className="btn btn-icon" onClick={() => setIsDrawerOpen(false)}>
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleDrawerSubmit} className="drawer-body">
                {drawerError && (
                  <div style={{ padding: '10px 14px', background: 'var(--rose-soft)', border: '1px solid rgba(244,63,94,0.25)', borderRadius: 'var(--radius-sm)', color: 'var(--rose)', fontSize: 12 }}>
                    {drawerError}
                  </div>
                )}

                <div>
                  <label className="form-label">Category</label>
                  <div className="input-group">
                    <Tag size={15} color="var(--indigo)" />
                    <input type="text" placeholder="e.g. Grains, Oils, Dal" value={prodCategory} onChange={e => setProdCategory(e.target.value)} />
                  </div>
                </div>

                <div>
                  <label className="form-label">Product Name</label>
                  <div className="input-group">
                    <ShoppingBag size={15} color="var(--indigo)" />
                    <input type="text" placeholder="e.g. Basmati Rice Premium" value={prodName} onChange={e => setProdName(e.target.value)} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div>
                    <label className="form-label">Base Price ($)</label>
                    <div className="input-group">
                      <DollarSign size={15} color="var(--indigo)" />
                      <input type="number" step="0.01" min="0" placeholder="0.00" value={prodPrice} onChange={e => setProdPrice(e.target.value)} />
                    </div>
                  </div>
                  <div>
                    <label className="form-label">Unit</label>
                    <div className="input-group">
                      <select value={prodUnit} onChange={e => setProdUnit(e.target.value)}>
                        {['kg','Litre','Bag','Packet','Box'].map(u => <option key={u} value={u}>per {u}</option>)}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="drawer-footer" style={{ marginTop: 'auto', padding: 0 }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }} disabled={submitLoading}>
                    {submitLoading ? 'Saving...' : drawerProduct ? 'Save Changes' : 'Add to Catalog'}
                  </button>
                  <button type="button" className="btn btn-ghost" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setIsDrawerOpen(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
