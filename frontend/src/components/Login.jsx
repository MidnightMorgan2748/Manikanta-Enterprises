import React, { useState } from 'react';
import { Lock, User } from 'lucide-react';

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (username === 'admin' && password === 'admin') {
      onLogin({ username: 'Admin User', role: 'admin' });
    } else if (username === 'agent' && password === 'agent') {
      onLogin({ username: 'Sales Agent', role: 'agent' });
    } else {
      setError('Invalid credentials. Use admin/admin or agent/agent');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[#0A0A0F]">
      {/* Background glow effects matching the app */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#8B5CF6]/10 rounded-full blur-[100px]" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#22D3EE]/10 rounded-full blur-[100px]" />
      
      <div className="dashboard-glass-panel relative w-full max-w-md p-10 z-10 flex flex-col items-center" style={{ padding: '40px' }}>
        <div className="pointer-events-none absolute -inset-px rounded-2xl bg-gradient-to-b from-[#22D3EE]/20 to-[#8B5CF6]/20 opacity-50 blur-lg" />
        
        <div className="brand-logo-cyber w-16 h-16 text-2xl mb-6 relative z-10">M</div>
        
        <h2 className="text-2xl font-bold text-white mb-2 relative z-10">Terminal Access</h2>
        <p className="text-[#A8A3C7] text-sm mb-8 text-center relative z-10">Manikanta Enterprises<br/>Price &amp; Discount Manager</p>

        <form onSubmit={handleSubmit} className="w-full space-y-5 relative z-10">
          <div className="space-y-1">
            <div className="input-wrapper-glass-icon">
              <User size={18} className="text-[#A8A3C7]" />
              <input 
                type="text" 
                placeholder="Username (admin or agent)" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="space-y-1">
            <div className="input-wrapper-glass-icon">
              <Lock size={18} className="text-[#A8A3C7]" />
              <input 
                type="password" 
                placeholder="Password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>
          
          {error && <div className="text-red-400 text-sm text-center bg-red-900/20 py-2 rounded border border-red-500/20">{error}</div>}
          
          <button type="submit" className="action-btn-glass text-white w-full py-3 mt-4 hover:bg-[#8B5CF6]/20 hover:border-[#8B5CF6]/50 transition-all font-semibold tracking-wide">
            AUTHENTICATE
          </button>
        </form>
        
        <div className="mt-8 text-xs text-slate-500 relative z-10 flex flex-col items-center gap-1">
          <span>Demo Accounts:</span>
          <span className="font-mono bg-white/5 px-2 py-1 rounded">admin / admin</span>
          <span className="font-mono bg-white/5 px-2 py-1 rounded">agent / agent</span>
        </div>
      </div>
    </div>
  );
};

export default Login;
