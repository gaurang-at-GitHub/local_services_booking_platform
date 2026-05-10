import { useState, useEffect } from 'react';
import { init } from './store.js';
import LoginPage from './pages/LoginPage.jsx';
import CustomerDashboard from './pages/CustomerDashboard.jsx';
import ProviderDashboard from './pages/ProviderDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

init();

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = sessionStorage.getItem('current_user');
    return saved ? JSON.parse(saved) : null;
  });

  function handleLogin(u) {
    setUser(u);
    sessionStorage.setItem('current_user', JSON.stringify(u));
  }

  function handleLogout() {
    setUser(null);
    sessionStorage.removeItem('current_user');
  }

  function handleUserUpdate(updated) {
    setUser(updated);
    sessionStorage.setItem('current_user', JSON.stringify(updated));
  }

  if (!user) return <LoginPage onLogin={handleLogin} />;

  return (
    <div>
      <nav className="navbar">
        <span className="logo">LocalServe</span>
        <div>
          <span style={{fontSize:14}}>{user.name} ({user.role})</span>
          <a href="#" onClick={e => { e.preventDefault(); handleLogout(); }}>Logout</a>
        </div>
      </nav>

      {user.role === 'customer' && <CustomerDashboard user={user} />}
      {user.role === 'provider' && <ProviderDashboard user={user} onUserUpdate={handleUserUpdate} />}
      {user.role === 'admin' && <AdminDashboard />}
    </div>
  );
}
