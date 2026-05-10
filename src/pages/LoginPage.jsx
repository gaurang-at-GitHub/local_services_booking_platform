import { useState } from 'react';
import { login, register, CATEGORIES } from '../store.js';

export default function LoginPage({ onLogin }) {
  const [tab, setTab] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regRole, setRegRole] = useState('customer');
  const [regCat, setRegCat] = useState('Plumbing');
  const [regCity, setRegCity] = useState('');
  const [regArea, setRegArea] = useState('');
  const [regPrice, setRegPrice] = useState('');
  const [regBio, setRegBio] = useState('');

  function handleLogin(e) {
    e.preventDefault();
    const user = login(email, password);
    if (!user) { setErr('Invalid email or password'); return; }
    onLogin(user);
  }

  function handleRegister(e) {
    e.preventDefault();
    const data = { name: regName, email: regEmail, password: regPass, role: regRole };
    if (regRole === 'provider') {
      data.category = regCat;
      data.city = regCity;
      data.area = regArea;
      data.price = parseInt(regPrice) || 500;
      data.bio = regBio;
      data.available = true;
    }
    const user = register(data);
    if (!user) { setErr('Email already exists'); return; }
    if (regRole === 'provider') {
      alert('Registration submitted! Wait for admin approval.');
      setTab('login');
    } else {
      onLogin(user);
    }
  }

  return (
    <div style={{minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center'}}>
      <div className="card" style={{width:400, maxWidth:'95vw'}}>
        <h2>LocalServe</h2>
        <p className="muted" style={{marginBottom:16}}>Book trusted local professionals</p>

        <div className="tabs">
          <button className={`tab-btn ${tab==='login'?'active':''}`} onClick={() => { setTab('login'); setErr(''); }}>Login</button>
          <button className={`tab-btn ${tab==='register'?'active':''}`} onClick={() => { setTab('register'); setErr(''); }}>Register</button>
        </div>

        {err && <p className="msg-error">{err}</p>}

        {tab === 'login' && (
          <form onSubmit={handleLogin}>
            <label>Email</label>
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="amit@test.com" />
            <label>Password</label>
            <input type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
            <button type="submit" style={{width:'100%'}}>Login</button>
            <p className="muted" style={{marginTop:10, fontSize:12}}>
              Demo: amit@test.com / pass123 &nbsp;|&nbsp; admin@test.com / admin123 &nbsp;|&nbsp; ramesh@test.com / pass123
            </p>
          </form>
        )}

        {tab === 'register' && (
          <form onSubmit={handleRegister}>
            <label>Name</label>
            <input value={regName} onChange={e=>setRegName(e.target.value)} required />
            <label>Email</label>
            <input type="email" value={regEmail} onChange={e=>setRegEmail(e.target.value)} required />
            <label>Password</label>
            <input type="password" value={regPass} onChange={e=>setRegPass(e.target.value)} required />
            <label>Register as</label>
            <select value={regRole} onChange={e=>setRegRole(e.target.value)}>
              <option value="customer">Customer</option>
              <option value="provider">Service Provider</option>
            </select>
            {regRole === 'provider' && (
              <>
                <label>Category</label>
                <select value={regCat} onChange={e=>setRegCat(e.target.value)}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
                <label>City</label>
                <input value={regCity} onChange={e=>setRegCity(e.target.value)} required />
                <label>Area</label>
                <input value={regArea} onChange={e=>setRegArea(e.target.value)} required />
                <label>Price per visit (₹)</label>
                <input type="number" value={regPrice} onChange={e=>setRegPrice(e.target.value)} required />
                <label>Bio</label>
                <textarea rows={2} value={regBio} onChange={e=>setRegBio(e.target.value)} />
              </>
            )}
            <button type="submit" style={{width:'100%'}}>Register</button>
          </form>
        )}
      </div>
    </div>
  );
}
