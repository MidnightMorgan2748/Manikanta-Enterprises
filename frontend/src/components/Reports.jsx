import React, { useState, useEffect } from 'react';
import { FileText, Percent, ShoppingBag, Tag, Users, DollarSign, RefreshCw, Download, BarChart3, TrendingUp } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';

const COLORS = ['#6366F1', '#F59E0B', '#10B981', '#8B5CF6', '#F43F5E'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="chart-tooltip">
        {label && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{label}</div>}
        {payload.map((p, i) => (
          <div key={i} style={{ color: p.color || 'var(--text-primary)', fontWeight: 600, fontSize: 12 }}>
            {p.name}: {p.value}
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function Reports({ refreshTrigger }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(false);

  const API_URL = 'http://localhost:5000/api';

  useEffect(() => { fetchSummary(); }, [refreshTrigger]);

  const fetchSummary = async () => {
    setLoading(true); setError(false);
    try {
      const res = await fetch(`${API_URL}/analytics/summary`);
      if (!res.ok) throw new Error();
      setSummary(await res.json());
    } catch { setError(true); }
    finally { setLoading(false); }
  };

  const handleExportCSV = () => {
    if (!summary?.recent_quotes?.length) return;
    const headers = ['Customer', 'Tier', 'Product', 'Category', 'Quantity', 'Discount(%)', 'Net Quote($)'];
    const rows = summary.recent_quotes.map(q => [q.customer_name, q.customer_tier, q.product_name, q.category, q.quantity, q.discount_applied, q.final_price]);
    const csv = 'data:text/csv;charset=utf-8,' + headers.join(',') + '\n' + rows.map(r => r.join(',')).join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csv));
    link.setAttribute('download', `Sales_Quotes_${Date.now()}.csv`);
    document.body.appendChild(link); link.click(); link.remove();
  };

  // Mock 7-day trend data
  const trendData = [
    { day: 'Mon', quotes: 3, revenue: 1200 },
    { day: 'Tue', quotes: 5, revenue: 2800 },
    { day: 'Wed', quotes: 2, revenue: 900 },
    { day: 'Thu', quotes: 8, revenue: 4200 },
    { day: 'Fri', quotes: 6, revenue: 3100 },
    { day: 'Sat', quotes: 4, revenue: 1900 },
    { day: 'Sun', quotes: 1, revenue: 600 },
  ];

  if (loading) return (
    <div>
      <div className="page-header">
        <div className="page-eyebrow">ANALYTICS</div>
        <h1 className="page-title">Analytics & Audits</h1>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height: 120, borderRadius: 'var(--radius-lg)' }} />)}
      </div>
    </div>
  );

  if (error) return (
    <div>
      <div className="page-header">
        <div className="page-eyebrow">ANALYTICS</div>
        <h1 className="page-title">Analytics & Audits</h1>
      </div>
      <div style={{ padding: '20px 24px', background: 'var(--rose-soft)', border: '1px solid rgba(244,63,94,0.25)', borderRadius: 'var(--radius-md)', color: 'var(--rose)', fontSize: 13 }}>
        Could not load analytics. Ensure the backend is running.
      </div>
    </div>
  );

  return (
    <div>
      {/* Page Header */}
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <div className="page-eyebrow">ANALYTICS</div>
          <h1 className="page-title">Analytics & Audits</h1>
          <p className="page-subtitle">Sales summary, pricing distribution, and quote audit logs.</p>
        </div>
        <button onClick={fetchSummary} className="btn btn-ghost" style={{ marginTop: 8 }}>
          <RefreshCw size={14} /> Refresh Analytics
        </button>
      </div>

      {/* ── Stat Cards ── */}
      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="stat-card indigo">
          <div className="stat-card-icon"><ShoppingBag size={16} /></div>
          <div className="stat-card-label">Total Products</div>
          <div className="stat-card-value">{summary?.total_products ?? 0}</div>
          <div className="stat-card-sub">In active catalog</div>
        </div>
        <div className="stat-card amber">
          <div className="stat-card-icon"><Tag size={16} /></div>
          <div className="stat-card-label">Active Schemes</div>
          <div className="stat-card-value">{summary?.active_schemes ?? 0}</div>
          <div className="stat-card-sub">Live promotions</div>
        </div>
        <div className="stat-card emerald">
          <div className="stat-card-icon"><Users size={16} /></div>
          <div className="stat-card-label">Customers</div>
          <div className="stat-card-value">{summary?.total_customers ?? 0}</div>
          <div className="stat-card-sub">Registered accounts</div>
        </div>
        <div className="stat-card violet">
          <div className="stat-card-icon"><DollarSign size={16} /></div>
          <div className="stat-card-label">Total Sales Volume</div>
          <div className="stat-card-value">${(summary?.total_sales_volume ?? 0).toFixed(0)}</div>
          <div className="stat-card-sub">Across {summary?.total_quotes ?? 0} quotes</div>
        </div>
      </div>

      {/* ── Charts Row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* 7-Day Trend Line Chart */}
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">
              <div className="panel-title-icon"><TrendingUp size={14} /></div>
              7-Day Quote Activity
            </div>
            <span className="badge badge-indigo">This Week</span>
          </div>
          <div className="panel-body">
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="day" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="quotes" stroke="#6366F1" strokeWidth={2} dot={{ fill: '#6366F1', r: 3 }} name="Quotes" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Donut Chart */}
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">
              <div className="panel-title-icon" style={{ background: 'var(--amber-soft)', color: 'var(--amber)' }}><Percent size={14} /></div>
              Quotes by Category
            </div>
          </div>
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {!summary?.category_distribution?.length ? (
              <div className="empty-state" style={{ padding: '32px 16px' }}>
                <div className="empty-state-icon"><BarChart3 size={20} /></div>
                <p>No category data yet.</p>
              </div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie data={summary.category_distribution} dataKey="count" nameKey="category" cx="50%" cy="50%" innerRadius={55} outerRadius={75} paddingAngle={4} stroke="none">
                      {summary.category_distribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 16px', justifyContent: 'center', marginTop: 8 }}>
                  {summary.category_distribution.map((cat, i) => (
                    <div key={cat.category} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-secondary)' }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                      {cat.category} ({cat.count})
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── Recent Quotes Log ── */}
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">
            <div className="panel-title-icon"><FileText size={14} /></div>
            Recent Sales Quotes Log
          </div>
          <button onClick={handleExportCSV} className="btn btn-ghost" style={{ fontSize: 12, padding: '6px 14px' }}>
            <Download size={13} /> Export CSV
          </button>
        </div>

        {!summary?.recent_quotes?.length ? (
          <div className="empty-state">
            <div className="empty-state-icon"><FileText size={22} /></div>
            <p>No quotes generated yet. Use the Quote Calculator to generate logs.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Tier</th>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Qty</th>
                  <th>Discount</th>
                  <th>Net Quote</th>
                </tr>
              </thead>
              <tbody>
                {summary.recent_quotes.map(q => (
                  <tr key={q.id}>
                    <td style={{ fontWeight: 700 }}>{q.customer_name}</td>
                    <td><span className="badge badge-indigo">{q.customer_tier}</span></td>
                    <td style={{ color: 'var(--text-secondary)' }}>{q.product_name}</td>
                    <td><span className="badge badge-muted">{q.category}</span></td>
                    <td style={{ color: 'var(--text-muted)', fontFamily: 'Space Grotesk' }}>{q.quantity}</td>
                    <td><span className="badge badge-emerald">{q.discount_applied}%</span></td>
                    <td>
                      <span style={{ fontFamily: 'Space Grotesk', fontWeight: 700, color: 'var(--indigo)', fontSize: 14 }}>
                        ${q.final_price.toFixed(2)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
