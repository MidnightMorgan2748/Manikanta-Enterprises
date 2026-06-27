import React, { useState } from 'react';
import { LayoutGrid, PlusCircle, BarChart3, Settings, HelpCircle, Search, ChevronRight } from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import Dashboard from './components/Dashboard';
import EntryForm from './components/EntryForm';
import Reports from './components/Reports';
import LiveClock from './components/LiveClock';

const NAV_ITEMS = [
  { id: 'dashboard',  label: 'Price Lists',   icon: LayoutGrid },
  { id: 'entry-form', label: 'Quote & Entry', icon: PlusCircle },
  { id: 'reports',    label: 'Analytics',     icon: BarChart3 },
];

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [editingProduct, setEditingProduct] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const MOCK_SEARCH = [
    { type: 'Product',  text: 'Basmati Rice (Grains)' },
    { type: 'Customer', text: 'Rajesh Distributors (Tier 1)' },
    { type: 'Scheme',   text: 'Festival Special – Grains –10%' },
  ];

  const searchResults = searchQuery.length > 0
    ? MOCK_SEARCH.filter(r => r.text.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setCurrentView('entry-form');
  };

  const triggerRefresh = () => {
    setRefreshTrigger(p => p + 1);
    setEditingProduct(null);
  };

  const navigateTo = (view) => {
    setCurrentView(view);
    if (view !== 'entry-form') setEditingProduct(null);
  };

  return (
    <div className="app-shell">
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--bg-elevated)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-soft)',
            fontSize: '13px',
            fontWeight: '500',
          },
          success: { iconTheme: { primary: '#10B981', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#F43F5E', secondary: '#fff' } },
        }}
      />

      {/* ── Left Sidebar ── */}
      <aside className="sidebar">
        {/* Logo pinned at top */}
        <div className="sidebar-logo">M</div>

        {/* Nav buttons centered in remaining height */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, width: '100%' }}>
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => navigateTo(id)}
              className={`sidebar-nav-item ${currentView === id ? 'active' : ''}`}
              style={{ background: 'none', border: currentView === id ? undefined : '1px solid transparent' }}
            >
              <Icon size={20} strokeWidth={1.8} />
              <span className="sidebar-tooltip">{label}</span>
            </button>
          ))}
        </div>

        {/* Settings/Help at bottom */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, paddingBottom: 8 }}>
          <div className="sidebar-divider" />
          <button className="sidebar-nav-item" style={{ background: 'none', border: '1px solid transparent' }}>
            <Settings size={18} strokeWidth={1.8} />
            <span className="sidebar-tooltip">Settings</span>
          </button>
          <button className="sidebar-nav-item" style={{ background: 'none', border: '1px solid transparent' }}>
            <HelpCircle size={18} strokeWidth={1.8} />
            <span className="sidebar-tooltip">Help</span>
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <div className="main-content">

        {/* Top Header */}
        <header className="top-header">
          <div className="top-header-brand">
            <span className="brand-label">Manikanta Enterprises</span>
            <span className="brand-name">Price &amp; Discount Manager</span>
          </div>

          {/* Search */}
          <div className="header-search" style={{ position: 'relative' }}>
            <Search size={14} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Search products, customers, quotes..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
            />
            {searchFocused && searchResults.length > 0 && (
              <div className="search-dropdown">
                {searchResults.map((r, i) => (
                  <div key={i} className="search-dropdown-item">
                    <div>
                      <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: 2 }}>{r.type}</div>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>{r.text}</div>
                    </div>
                    <ChevronRight size={14} color="var(--text-muted)" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginLeft: '16px' }}>
            <div className="live-badge">
              <span className="live-dot" />
              LIVE
            </div>
            <LiveClock />
            <div className="avatar-btn" title="System Administrator">AD</div>
          </div>
        </header>

        {/* Page Content */}
        <main className="page-wrapper">
          {currentView === 'dashboard' && (
            <Dashboard
              userRole="admin"
              onEditProduct={handleEditProduct}
              refreshTrigger={refreshTrigger}
            />
          )}
          {currentView === 'entry-form' && (
            <EntryForm
              editingProduct={editingProduct}
              onCancelEdit={() => setEditingProduct(null)}
              onSaveSuccess={triggerRefresh}
            />
          )}
          {currentView === 'reports' && (
            <Reports refreshTrigger={refreshTrigger} />
          )}
        </main>

        <footer className="app-footer">
          © 2026 Manikanta Enterprises · Goods Distribution &amp; Supply System
        </footer>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="mobile-bottom-nav">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => navigateTo(id)}
            className={`mobile-nav-btn ${currentView === id ? 'active' : ''}`}
          >
            <Icon size={20} strokeWidth={1.8} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

export default App;
