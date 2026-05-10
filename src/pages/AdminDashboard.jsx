import { useState } from 'react';
import { getUsers, updateUser, getReviews, deleteReview, CATEGORIES } from '../store.js';

export default function AdminDashboard() {
  const [tab, setTab] = useState('providers');

  return (
    <div className="container">
      <h2>Admin Panel</h2>
      <div className="tabs">
        <button className={`tab-btn ${tab==='providers'?'active':''}`} onClick={()=>setTab('providers')}>Providers</button>
        <button className={`tab-btn ${tab==='reviews'?'active':''}`} onClick={()=>setTab('reviews')}>Reviews</button>
        <button className={`tab-btn ${tab==='categories'?'active':''}`} onClick={()=>setTab('categories')}>Categories</button>
      </div>
      {tab === 'providers' && <ProvidersTab />}
      {tab === 'reviews' && <ReviewsTab />}
      {tab === 'categories' && <CategoriesTab />}
    </div>
  );
}

function ProvidersTab() {
  const [refresh, setRefresh] = useState(0);
  const providers = getUsers().filter(u => u.role === 'provider');

  function approve(id, val) {
    updateUser(id, { approved: val });
    setRefresh(r => r+1);
  }

  return (
    <div>
      <h3>Service Providers</h3>
      {providers.length === 0 && <p className="muted">No providers yet.</p>}
      {providers.map(p => (
        <div className="card" key={p.id} style={{display:'flex', justifyContent:'space-between', flexWrap:'wrap', alignItems:'center', gap:10}}>
          <div>
            <strong>{p.name}</strong> – {p.category}
            <span className={`badge ${p.approved ? 'Confirmed' : 'Requested'}`}>{p.approved ? 'Approved' : 'Pending'}</span>
            <p className="muted">{p.city}, {p.area} | ₹{p.price}</p>
            <p style={{fontSize:13}}>{p.bio}</p>
          </div>
          <div style={{display:'flex', gap:8}}>
            {!p.approved
              ? <button className="small success" onClick={()=>approve(p.id, true)}>Approve</button>
              : <button className="small danger" onClick={()=>approve(p.id, false)}>Revoke</button>
            }
          </div>
        </div>
      ))}
    </div>
  );
}

function ReviewsTab() {
  const [refresh, setRefresh] = useState(0);
  const reviews = getReviews();

  function remove(id) {
    deleteReview(id);
    setRefresh(r => r+1);
  }

  return (
    <div>
      <h3>All Reviews</h3>
      {reviews.length === 0 && <p className="muted">No reviews yet.</p>}
      {reviews.map(r => (
        <div className="card" key={r.id} style={{display:'flex', justifyContent:'space-between', flexWrap:'wrap', alignItems:'center', gap:10}}>
          <div>
            <strong>{r.customerName}</strong> → Provider ID: {r.providerId}
            <span className="star" style={{marginLeft:6}}>{'⭐'.repeat(r.rating)}</span>
            <p style={{fontSize:13}}>{r.comment}</p>
            <p className="muted" style={{fontSize:12}}>{r.createdAt?.slice(0,10)}</p>
          </div>
          <button className="small danger" onClick={()=>remove(r.id)}>Delete</button>
        </div>
      ))}
    </div>
  );
}

function CategoriesTab() {
  return (
    <div>
      <h3>Service Categories</h3>
      <div className="grid-2">
        {CATEGORIES.map(c => (
          <div className="card" key={c} style={{padding:'12px 16px'}}>
            {c}
          </div>
        ))}
      </div>
      <p className="muted" style={{marginTop:8, fontSize:12}}>Categories are managed in the codebase (src/store.js → CATEGORIES).</p>
    </div>
  );
}
