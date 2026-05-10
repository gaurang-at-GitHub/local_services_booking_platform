import { useState } from 'react';
import { getBookings, updateBooking, updateUser } from '../store.js';

export default function ProviderDashboard({ user, onUserUpdate }) {
  const [tab, setTab] = useState('jobs');
  const [refresh, setRefresh] = useState(0);

  const bookings = getBookings().filter(b => b.providerId === user.id);

  function toggleAvailability() {
    const updated = updateUser(user.id, { available: !user.available });
    onUserUpdate(updated);
  }

  function updateStatus(id, status) {
    updateBooking(id, { status });
    setRefresh(r => r+1);
  }

  function saveWorkNotes(id, workNotes) {
    updateBooking(id, { workNotes });
    setRefresh(r => r+1);
  }

  const pending = bookings.filter(b => b.status === 'Requested');
  const active = bookings.filter(b => ['Confirmed','In-progress'].includes(b.status));
  const done = bookings.filter(b => ['Completed','Cancelled'].includes(b.status));

  return (
    <div className="container">
      {!user.approved && (
        <div className="card" style={{background:'#fff3e0', borderLeft:'4px solid #fb8c00'}}>
          <strong>Account pending approval.</strong> Admin needs to approve your profile before bookings appear.
        </div>
      )}

      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12}}>
        <h2>Hello, {user.name}</h2>
        <button className={user.available ? 'success' : 'danger'} onClick={toggleAvailability}>
          {user.available ? 'Available' : 'Unavailable'}
        </button>
      </div>

      <div className="tabs">
        <button className={`tab-btn ${tab==='jobs'?'active':''}`} onClick={()=>setTab('jobs')}>Jobs</button>
        <button className={`tab-btn ${tab==='profile'?'active':''}`} onClick={()=>setTab('profile')}>Profile</button>
      </div>

      {tab === 'profile' && (
        <ProfileEdit user={user} onUserUpdate={onUserUpdate} />
      )}

      {tab === 'jobs' && (
        <div>
          {pending.length > 0 && (
            <div>
              <h3>Pending Requests ({pending.length})</h3>
              {pending.map(b => <JobCard key={b.id} booking={b} onStatus={updateStatus} onNotes={saveWorkNotes} />)}
            </div>
          )}
          {active.length > 0 && (
            <div style={{marginTop:14}}>
              <h3>Active</h3>
              {active.map(b => <JobCard key={b.id} booking={b} onStatus={updateStatus} onNotes={saveWorkNotes} />)}
            </div>
          )}
          {done.length > 0 && (
            <div style={{marginTop:14}}>
              <h3>History</h3>
              {done.map(b => <JobCard key={b.id} booking={b} onStatus={updateStatus} onNotes={saveWorkNotes} />)}
            </div>
          )}
          {bookings.length === 0 && <p className="muted">No bookings yet.</p>}
        </div>
      )}
    </div>
  );
}

function JobCard({ booking: b, onStatus, onNotes }) {
  const [editNotes, setEditNotes] = useState(false);
  const [notes, setNotes] = useState(b.workNotes || '');

  return (
    <div className="card">
      <div style={{display:'flex', justifyContent:'space-between', flexWrap:'wrap'}}>
        <div>
          <strong>{b.customerName}</strong>
          <span className={`badge ${b.status.replace(' ','-')}`}>{b.status}</span>
        </div>
        <span className="muted" style={{fontSize:12}}>{b.date} {b.time}</span>
      </div>
      <p className="muted">{b.address}</p>
      {b.notes && <p style={{fontSize:13}}>Customer notes: {b.notes}</p>}
      {b.workNotes && !editNotes && <p style={{fontSize:13, color:'#555'}}>Your notes: {b.workNotes}</p>}

      {editNotes && (
        <div style={{marginTop:8}}>
          <textarea rows={2} value={notes} onChange={e=>setNotes(e.target.value)} />
          <button className="small success" onClick={() => { onNotes(b.id, notes); setEditNotes(false); }}>Save</button>
          <button className="small secondary" onClick={()=>setEditNotes(false)} style={{marginLeft:6}}>Cancel</button>
        </div>
      )}

      <div style={{display:'flex', gap:8, marginTop:8, flexWrap:'wrap'}}>
        {b.status === 'Requested' && (
          <>
            <button className="small success" onClick={()=>onStatus(b.id,'Confirmed')}>Accept</button>
            <button className="small danger" onClick={()=>onStatus(b.id,'Cancelled')}>Reject</button>
          </>
        )}
        {b.status === 'Confirmed' && (
          <button className="small" onClick={()=>onStatus(b.id,'In-progress')}>Mark In-Progress</button>
        )}
        {b.status === 'In-progress' && (
          <button className="small success" onClick={()=>onStatus(b.id,'Completed')}>Mark Completed</button>
        )}
        {!editNotes && b.status !== 'Cancelled' && (
          <button className="small secondary" onClick={()=>setEditNotes(true)}>Add Notes</button>
        )}
      </div>
    </div>
  );
}

function ProfileEdit({ user, onUserUpdate }) {
  const [bio, setBio] = useState(user.bio || '');
  const [price, setPrice] = useState(user.price || '');
  const [city, setCity] = useState(user.city || '');
  const [area, setArea] = useState(user.area || '');
  const [msg, setMsg] = useState('');

  function save(e) {
    e.preventDefault();
    const updated = updateUser(user.id, { bio, price: parseInt(price), city, area });
    onUserUpdate(updated);
    setMsg('Profile updated!');
    setTimeout(() => setMsg(''), 2000);
  }

  return (
    <div className="card">
      <h3>Your Profile</h3>
      {msg && <p className="msg-success">{msg}</p>}
      <form onSubmit={save}>
        <label>Bio</label>
        <textarea rows={3} value={bio} onChange={e=>setBio(e.target.value)} />
        <label>Price (₹ per visit)</label>
        <input type="number" value={price} onChange={e=>setPrice(e.target.value)} required />
        <label>City</label>
        <input value={city} onChange={e=>setCity(e.target.value)} required />
        <label>Area</label>
        <input value={area} onChange={e=>setArea(e.target.value)} required />
        <p className="muted" style={{marginBottom:8}}>Category: {user.category} (cannot change)</p>
        <button type="submit">Save Profile</button>
      </form>
    </div>
  );
}
