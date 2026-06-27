import React, { useState, useEffect } from 'react';
import { Calculator, Plus, Percent, UserPlus, User, Tag, Calendar, DollarSign, ShoppingBag, Phone, CheckCircle2, FileText, Download } from 'lucide-react';
import { toast } from 'react-hot-toast';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function EntryForm({ editingProduct, onCancelEdit, onSaveSuccess }) {
  const [activeTab, setActiveTab] = useState(editingProduct ? 'product' : 'calculator');
  const [products, setProducts]   = useState([]);
  const [customers, setCustomers] = useState([]);
  const [tiers, setTiers]         = useState([]);

  const [prodCategory, setProdCategory] = useState(editingProduct?.category || '');
  const [prodName, setProdName]         = useState(editingProduct?.product_name || '');
  const [prodPrice, setProdPrice]       = useState(editingProduct?.base_price || '');
  const [prodUnit, setProdUnit]         = useState(editingProduct?.unit || 'kg');

  const [schemeName, setSchemeName]     = useState('');
  const [schemeCat, setSchemeCat]       = useState('');
  const [schemePercent, setSchemePercent] = useState('');
  const [schemeStart, setSchemeStart]   = useState('');
  const [schemeEnd, setSchemeEnd]       = useState('');
  const [schemeMinQty, setSchemeMinQty] = useState('1');

  const [custName, setCustName]         = useState('');
  const [custPhone, setCustPhone]       = useState('');
  const [custTierId, setCustTierId]     = useState('');

  const [calcCustId, setCalcCustId]     = useState('');
  const [calcProdId, setCalcProdId]     = useState('');
  const [calcQty, setCalcQty]           = useState('1');
  const [calculationResult, setCalculationResult] = useState(null);
  const [loading, setLoading]           = useState(false);

  const API_URL = 'http://localhost:5000/api';

  useEffect(() => { fetchFormData(); }, []);
  useEffect(() => {
    if (editingProduct) {
      setActiveTab('product');
      setProdCategory(editingProduct.category);
      setProdName(editingProduct.product_name);
      setProdPrice(editingProduct.base_price);
      setProdUnit(editingProduct.unit);
    }
  }, [editingProduct]);

  const fetchFormData = async () => {
    try {
      const [pRes, cRes, tRes] = await Promise.all([
        fetch(`${API_URL}/price-lists`),
        fetch(`${API_URL}/customers`),
        fetch(`${API_URL}/customer-tiers`),
      ]);
      setProducts(await pRes.json());
      setCustomers(await cRes.json());
      setTiers(await tRes.json());
    } catch { /* ignore */ }
  };

  const showToast = (text, type) => type === 'error' ? toast.error(text) : toast.success(text);

  const handleDownloadPDF = async () => {
    const el = document.getElementById('pdf-receipt');
    if (!el) return;
    const id = toast.loading('Generating PDF...');
    try {
      const canvas = await html2canvas(el, { backgroundColor: '#141720', scale: 2 });
      const pdf = new jsPDF('p', 'mm', 'a4');
      const w = pdf.internal.pageSize.getWidth();
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 10, 10, w - 20, (canvas.height * (w - 20)) / canvas.width);
      pdf.save(`Quote_${calculationResult.customer_name.replace(/\s+/g, '_')}_${Date.now()}.pdf`);
      toast.success('PDF downloaded!', { id });
    } catch { toast.error('PDF generation failed.', { id }); }
  };

  const handleCalculate = async (e) => {
    e.preventDefault();
    if (!calcCustId || !calcProdId || !calcQty) { showToast('Fill all calculator fields', 'error'); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/calculate-price`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customer_id: parseInt(calcCustId), product_id: parseInt(calcProdId), quantity: parseFloat(calcQty) }),
      });
      const data = await res.json();
      if (res.ok) setCalculationResult(data);
      else showToast(data.error || 'Failed to calculate', 'error');
    } catch { showToast('Connection error', 'error'); }
    finally { setLoading(false); }
  };

  const handleLogQuote = async () => {
    if (!calculationResult) return;
    try {
      const res = await fetch(`${API_URL}/quotes`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: calculationResult.customer_name, customer_tier: calculationResult.customer_tier,
          product_name: calculationResult.product_name, category: calculationResult.category,
          quantity: calculationResult.quantity, base_price: calculationResult.base_price,
          discount_applied: calculationResult.effective_discount_percentage, final_price: calculationResult.final_price,
        }),
      });
      if (res.ok) {
        showToast('Quote logged successfully!', 'success');
        setCalculationResult(null); setCalcCustId(''); setCalcProdId(''); setCalcQty('1');
        if (onSaveSuccess) onSaveSuccess();
      } else showToast('Failed to log quote', 'error');
    } catch { showToast('Connection error', 'error'); }
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    if (!prodCategory || !prodName || !prodPrice) { showToast('Fill all product fields', 'error'); return; }
    setLoading(true);
    const payload = { category: prodCategory, product_name: prodName, base_price: parseFloat(prodPrice), unit: prodUnit };
    try {
      const url = editingProduct ? `${API_URL}/price-lists/${editingProduct.id}` : `${API_URL}/price-lists`;
      const res = await fetch(url, { method: editingProduct ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (res.ok) {
        showToast(editingProduct ? 'Product updated!' : 'Product added!', 'success');
        if (!editingProduct) { setProdName(''); setProdPrice(''); }
        fetchFormData(); if (onSaveSuccess) onSaveSuccess();
      } else showToast(data.error || 'Failed', 'error');
    } catch { showToast('Connection error', 'error'); }
    finally { setLoading(false); }
  };

  const handleSubmitScheme = async (e) => {
    e.preventDefault();
    if (!schemeName || !schemeCat || !schemePercent || !schemeStart || !schemeEnd) { showToast('Fill all scheme fields', 'error'); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/discount-schemes`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scheme_name: schemeName, category: schemeCat, discount_percentage: parseFloat(schemePercent), start_date: schemeStart, end_date: schemeEnd, min_quantity: parseFloat(schemeMinQty) }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast('Scheme registered!', 'success');
        setSchemeName(''); setSchemeCat(''); setSchemePercent(''); setSchemeStart(''); setSchemeEnd(''); setSchemeMinQty('1');
        if (onSaveSuccess) onSaveSuccess();
      } else showToast(data.error || 'Failed', 'error');
    } catch { showToast('Connection error', 'error'); }
    finally { setLoading(false); }
  };

  const handleSubmitCustomer = async (e) => {
    e.preventDefault();
    if (!custName || !custPhone || !custTierId) { showToast('Fill all customer fields', 'error'); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/customers`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: custName, phone: custPhone, tier_id: parseInt(custTierId) }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast('Customer registered!', 'success');
        setCustName(''); setCustPhone(''); setCustTierId('');
        fetchFormData(); if (onSaveSuccess) onSaveSuccess();
      } else showToast(data.error || 'Failed', 'error');
    } catch { showToast('Connection error', 'error'); }
    finally { setLoading(false); }
  };

  const TABS = [
    { id: 'calculator', label: 'Live Quote Calculator', icon: Calculator },
    { id: 'product',    label: editingProduct ? 'Edit Product' : 'Add Product', icon: Plus },
    { id: 'scheme',     label: 'Seasonal Schemes', icon: Percent },
    { id: 'customer',   label: 'Register Customer', icon: UserPlus },
  ];

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div className="page-eyebrow">QUOTE & ENTRY</div>
        <h1 className="page-title">Quote & Entry Hub</h1>
        <p className="page-subtitle">Calculate dealer pricing, configure campaigns, and register customers.</p>
      </div>

      {/* Tab Strip */}
      <div className="tab-strip">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => { setActiveTab(id); if (id !== 'product') onCancelEdit?.(); }}
            className={`tab-item ${activeTab === id ? 'active' : ''}`}
          >
            <Icon size={13} /> {label}
          </button>
        ))}
      </div>

      {/* ── CALCULATOR TAB ── */}
      {activeTab === 'calculator' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* Left: Form */}
          <div className="panel">
            <div className="panel-header">
              <div className="panel-title">
                <div className="panel-title-icon"><Calculator size={14} /></div>
                Calculate Discounted Quote
              </div>
            </div>
            <form onSubmit={handleCalculate} className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div>
                <label className="form-label">Select Customer</label>
                <div className="input-group">
                  <User size={15} color="var(--indigo)" />
                  <select value={calcCustId} onChange={e => setCalcCustId(e.target.value)}>
                    <option value="">-- Choose Customer --</option>
                    {customers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.tier_name})</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="form-label">Select Product</label>
                <div className="input-group">
                  <ShoppingBag size={15} color="var(--indigo)" />
                  <select value={calcProdId} onChange={e => setCalcProdId(e.target.value)}>
                    <option value="">-- Choose Product --</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.product_name} — ${p.base_price.toFixed(2)} / {p.unit}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="form-label">Quantity</label>
                <div className="input-group">
                  <Calculator size={15} color="var(--indigo)" />
                  <input type="number" min="1" value={calcQty} onChange={e => setCalcQty(e.target.value)} />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center', marginTop: 4 }} disabled={loading}>
                <Calculator size={15} /> {loading ? 'Calculating...' : 'Calculate Pricing'}
              </button>
            </form>
          </div>

          {/* Right: Receipt Card */}
          <div id="pdf-receipt" className="panel" style={{ display: 'flex', flexDirection: 'column' }}>
            <div className="panel-header">
              <div className="panel-title">
                <div className="panel-title-icon"><FileText size={14} /></div>
                Pricing Breakdown
              </div>
              {calculationResult && (
                <span className="badge badge-indigo">{calculationResult.customer_tier}</span>
              )}
            </div>

            {calculationResult ? (
              <div className="panel-body" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 0 }}>
                <div className="receipt-card" style={{ flex: 1 }}>
                  <div className="receipt-row"><span className="label">Customer</span><span className="value">{calculationResult.customer_name}</span></div>
                  <div className="receipt-row"><span className="label">Product</span><span className="value">{calculationResult.product_name}</span></div>
                  <div className="receipt-row"><span className="label">Category</span><span className="value">{calculationResult.category}</span></div>
                  <div className="receipt-row"><span className="label">Quantity</span><span className="value">{calculationResult.quantity} {calculationResult.unit}(s)</span></div>
                  <div className="receipt-row"><span className="label">Base Price/Unit</span><span className="value">${calculationResult.base_price.toFixed(2)}</span></div>
                  <div className="receipt-row"><span className="label">Base Subtotal</span><span className="value">${calculationResult.total_base.toFixed(2)}</span></div>
                  <div className="receipt-row">
                    <span className="label">Seasonal Discount ({calculationResult.seasonal_discount_scheme})</span>
                    <span className="discount">−{calculationResult.seasonal_discount_percentage}% (−${calculationResult.seasonal_discount_amount.toFixed(2)})</span>
                  </div>
                  <div className="receipt-row">
                    <span className="label">Tier Discount ({calculationResult.tier_discount_percentage}%)</span>
                    <span className="discount">−${calculationResult.tier_discount_amount.toFixed(2)}</span>
                  </div>
                  <div className="receipt-row">
                    <span className="label">Combined Discount</span>
                    <span className="value">{calculationResult.effective_discount_percentage}%</span>
                  </div>
                  <div className="receipt-row" style={{ paddingTop: 16, marginTop: 8, borderTop: '2px solid var(--border-soft)' }}>
                    <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>Final Net Price</span>
                    <span className="total">${calculationResult.final_price.toFixed(2)}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 20 }}>
                  <button onClick={handleLogQuote} className="btn btn-primary" style={{ justifyContent: 'center' }}>
                    <CheckCircle2 size={15} /> Confirm & Log Quote
                  </button>
                  <button onClick={handleDownloadPDF} className="btn btn-ghost" style={{ justifyContent: 'center' }}>
                    <Download size={14} /> Download PDF Receipt
                  </button>
                </div>
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-state-icon"><FileText size={22} /></div>
                <p>Select a customer and product, then click Calculate to see the pricing breakdown here.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── ADD/EDIT PRODUCT TAB ── */}
      {activeTab === 'product' && (
        <div className="panel" style={{ maxWidth: 700 }}>
          <div className="panel-header">
            <div className="panel-title">
              <div className="panel-title-icon"><Plus size={14} /></div>
              {editingProduct ? 'Update Product Price' : 'Add New Product'}
            </div>
          </div>
          <form onSubmit={handleSubmitProduct} className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label className="form-label">Category</label>
                <div className="input-group"><Tag size={15} color="var(--indigo)" /><input type="text" placeholder="e.g. Grains, Oils" value={prodCategory} onChange={e => setProdCategory(e.target.value)} /></div>
              </div>
              <div>
                <label className="form-label">Product Name</label>
                <div className="input-group"><ShoppingBag size={15} color="var(--indigo)" /><input type="text" placeholder="e.g. Basmati Rice" value={prodName} onChange={e => setProdName(e.target.value)} /></div>
              </div>
              <div>
                <label className="form-label">Base Price ($)</label>
                <div className="input-group"><DollarSign size={15} color="var(--indigo)" /><input type="number" step="0.01" min="0" placeholder="0.00" value={prodPrice} onChange={e => setProdPrice(e.target.value)} /></div>
              </div>
              <div>
                <label className="form-label">Unit</label>
                <div className="input-group"><select value={prodUnit} onChange={e => setProdUnit(e.target.value)}>{['kg','Litre','Bag','Packet','Box'].map(u => <option key={u} value={u}>per {u}</option>)}</select></div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }} disabled={loading}>
                {editingProduct ? 'Save Changes' : 'Add to Catalog'}
              </button>
              {editingProduct && (
                <button type="button" className="btn btn-ghost" onClick={onCancelEdit}>Cancel</button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* ── SEASONAL SCHEMES TAB ── */}
      {activeTab === 'scheme' && (
        <div className="panel" style={{ maxWidth: 800 }}>
          <div className="panel-header">
            <div className="panel-title">
              <div className="panel-title-icon" style={{ background: 'var(--amber-soft)', color: 'var(--amber)' }}><Percent size={14} /></div>
              Register Seasonal Discount Scheme
            </div>
          </div>
          <form onSubmit={handleSubmitScheme} className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label className="form-label">Scheme Name</label>
                <div className="input-group"><Percent size={15} color="var(--amber)" /><input type="text" placeholder="e.g. Festival Special Offer" value={schemeName} onChange={e => setSchemeName(e.target.value)} /></div>
              </div>
              <div>
                <label className="form-label">Product Category</label>
                <div className="input-group"><Tag size={15} color="var(--amber)" /><input type="text" placeholder="e.g. Rice, Dal" value={schemeCat} onChange={e => setSchemeCat(e.target.value)} /></div>
              </div>
              <div>
                <label className="form-label">Discount %</label>
                <div className="input-group"><Percent size={15} color="var(--amber)" /><input type="number" step="0.1" min="0" max="100" placeholder="e.g. 10" value={schemePercent} onChange={e => setSchemePercent(e.target.value)} /></div>
              </div>
              <div>
                <label className="form-label">Min. Order Quantity</label>
                <div className="input-group"><Calculator size={15} color="var(--amber)" /><input type="number" min="1" value={schemeMinQty} onChange={e => setSchemeMinQty(e.target.value)} /></div>
              </div>
              <div>
                <label className="form-label">Start Date</label>
                <div className="input-group"><Calendar size={15} color="var(--amber)" /><input type="date" value={schemeStart} onChange={e => setSchemeStart(e.target.value)} /></div>
              </div>
              <div>
                <label className="form-label">End Date</label>
                <div className="input-group"><Calendar size={15} color="var(--amber)" /><input type="date" value={schemeEnd} onChange={e => setSchemeEnd(e.target.value)} /></div>
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center', background: 'var(--amber)', borderColor: 'var(--amber)', marginTop: 4 }} disabled={loading}>
              <Percent size={15} /> Register Campaign
            </button>
          </form>
        </div>
      )}

      {/* ── REGISTER CUSTOMER TAB ── */}
      {activeTab === 'customer' && (
        <div className="panel" style={{ maxWidth: 700 }}>
          <div className="panel-header">
            <div className="panel-title">
              <div className="panel-title-icon" style={{ background: 'var(--emerald-soft)', color: 'var(--emerald)' }}><UserPlus size={14} /></div>
              Register New Dealer / Buyer
            </div>
          </div>
          <form onSubmit={handleSubmitCustomer} className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label className="form-label">Company / Customer Name</label>
                <div className="input-group"><User size={15} color="var(--emerald)" /><input type="text" placeholder="e.g. Hyderabad Retailers" value={custName} onChange={e => setCustName(e.target.value)} /></div>
              </div>
              <div>
                <label className="form-label">Phone Number</label>
                <div className="input-group"><Phone size={15} color="var(--emerald)" /><input type="text" placeholder="+91-9988776655" value={custPhone} onChange={e => setCustPhone(e.target.value)} /></div>
              </div>
            </div>
            <div>
              <label className="form-label">Pricing Tier</label>
              <div className="input-group">
                <Percent size={15} color="var(--emerald)" />
                <select value={custTierId} onChange={e => setCustTierId(e.target.value)}>
                  <option value="">-- Select Tier --</option>
                  {tiers.map(t => <option key={t.id} value={t.id}>{t.tier_name} ({t.discount_percentage}% discount)</option>)}
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center', background: 'var(--emerald)', borderColor: 'var(--emerald)', marginTop: 4 }} disabled={loading}>
              <UserPlus size={15} /> Register Customer
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
