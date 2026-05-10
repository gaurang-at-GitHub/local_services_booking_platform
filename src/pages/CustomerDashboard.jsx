import { useState } from 'react';
import { getProviders, createBooking, getBookings, updateBooking, getReviews, addReview, CATEGORIES } from '../store.js';

export default function CustomerDashboard({ user }) {
  const [tab, setTab] = useState('browse');

  return (
    <div className="container">
      <div className="tabs" style={{marginTop:10}}>
        <button className={`tab-btn ${tab==='browse'?'active':''}`} onClick={()=>setTab('browse')}>Browse</button>
        <button className={`tab-btn ${tab==='bookings'?'active':''}`} onClick={()=>setTab('bookings')}>My Bookings</button>
      </div>
      {tab === 'browse' && <BrowseTab user={user} />}
      {tab === 'bookings' && <BookingsTab user={user} />}
    </div>
  );
}

function BrowseTab({ user }) {
  const [cat, setCat] = useState('');
  const [city, setCity] = useState('');
  const [area, setArea] = useState('');
  const [selected, setSelected] = useState(null);

  const providers = getProviders().filter(p => p.approved && p.available);
  const filtered = providers.filter(p => {
    if (cat && p.category !== cat) return false;
    if (city && !p.city.toLowerCase().includes(city.toLowerCase())) return false;
    if (area && !p.area.toLowerCase().includes(area.toLowerCase())) return false;
    return true;
  });

  if (selected) return <BookingForm user={user} provider={selected} onBack={() => setSelected(null)} />;

  return (
    <div>
      <h2>Find Services</h2>
      <div className="filter-bar">
        <select value={cat} onChange={e=>setCat(e.target.value)}>
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
        <input placeholder="City" value={city} onChange={e=>setCity(e.target.value)} />
        <input placeholder="Area" value={area} onChange={e=>setArea(e.target.value)} />
      </div>
      {filtered.length === 0 && <p className="muted">No providers found.</p>}
      <div className="grid-2">
        {filtered.map(p => (
          <div className="card" key={p.id}>
            <strong>{p.name}</strong>
            <span className="badge Confirmed" style={{marginLeft:6}}>{p.category}</span>
            <p className="muted">{p.city}, {p.area}</p>
            <p style={{margin:'6px 0', fontSize:14}}>{p.bio}</p>
            <p><strong>₹{p.price}</strong> per visit</p>
            {p.reviewCount > 0 && <p className="muted">⭐ {p.rating} ({p.reviewCount} reviews)</p>}
            <button style={{marginTop:8}} onClick={() => setSelected(p)}>Book Now</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function BookingForm({ user, provider, onBack }) {
  const [address, setAddress] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [done, setDone] = useState(false);

  function submit(e) {
    e.preventDefault();
    createBooking({
      customerId: user.id,
      customerName: user.name,
      providerId: provider.id,
      providerName: provider.name,
      category: provider.category,
      price: provider.price,
      address, date, time, notes
    });
    setDone(true);
  }

  if (done) return (
    <div className="card">
      <p className="msg-success">Booking submitted! The provider will confirm shortly.</p>
      <button onClick={onBack}>Back to Browse</button>
    </div>
  );

  return (
    <div>
      <button className="secondary small" onClick={onBack} style={{marginBottom:12}}>← Back</button>
      <div className="card">
        <h3>Book: {provider.name} – {provider.category}</h3>
        <p className="muted" style={{marginBottom:12}}>Price: ₹{provider.price} per visit</p>
        <form onSubmit={submit}>
          <label>Address</label>
          <input value={address} onChange={e=>setAddress(e.target.value)} required />
          <label>Date</label>
          <input type="date" value={date} onChange={e=>setDate(e.target.value)} required />
          <label>Time</label>
          <input type="time" value={time} onChange={e=>setTime(e.target.value)} required />
          <label>Notes (optional)</label>
          <textarea rows={2} value={notes} onChange={e=>setNotes(e.target.value)} />
          <button type="submit">Confirm Booking (₹{provider.price})</button>
        </form>
      </div>
    </div>
  );
}

function BookingsTab({ user }) {
  const [refresh, setRefresh] = useState(0);
  const bookings = getBookings().filter(b => b.customerId === user.id);
  const reviews = getReviews();

  const [rescheduleId, setRescheduleId] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');

  const [reviewBookingId, setReviewBookingId] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  function cancel(id) {
    updateBooking(id, { status: 'Cancelled' });
    setRefresh(r => r + 1);
  }

  function reschedule(e) {
    e.preventDefault();
    updateBooking(rescheduleId, { date: newDate, time: newTime, status: 'Requested' });
    setRescheduleId(null);
    setRefresh(r => r + 1);
  }

  function submitReview(e) {
    e.preventDefault();
    const bk = bookings.find(b => b.id === reviewBookingId);
    addReview({ bookingId: reviewBookingId, providerId: bk.providerId, customerId: user.id, customerName: user.name, rating: parseInt(rating), comment });
    setReviewBookingId(null);
    setRefresh(r => r + 1);
  }

  if (bookings.length === 0) return <p className="muted">No bookings yet.</p>;

  return (
    <div>
      <h2>My Bookings</h2>
      {bookings.sort((a,b) => b.createdAt.localeCompare(a.createdAt)).map(b => {
        const hasReview = reviews.find(r => r.bookingId === b.id);
        return (
          <div className="card" key={b.id}>
            <div style={{display:'flex', justifyContent:'space-between', flexWrap:'wrap'}}>
              <div>
                <strong>{b.category}</strong> with {b.providerName}
                <span className={`badge ${b.status.replace(' ','-')}`}>{b.status}</span>
              </div>
              <span className="muted" style={{fontSize:12}}>{b.date} {b.time}</span>
            </div>
            <p className="muted" style={{marginTop:4}}>{b.address}</p>
            {b.notes && <p style={{fontSize:13}}>Notes: {b.notes}</p>}
            {b.workNotes && <p style={{fontSize:13, color:'#555'}}>Provider notes: {b.workNotes}</p>}
            <p style={{marginTop:4}}><strong>₹{b.price}</strong></p>

            {rescheduleId === b.id && (
              <form onSubmit={reschedule} style={{marginTop:8}}>
                <div style={{display:'flex', gap:8}}>
                  <input type="date" value={newDate} onChange={e=>setNewDate(e.target.value)} required />
                  <input type="time" value={newTime} onChange={e=>setNewTime(e.target.value)} required />
                </div>
                <button type="submit" className="small" style={{marginTop:4}}>Save</button>
                <button type="button" className="secondary small" onClick={()=>setRescheduleId(null)} style={{marginLeft:6}}>Cancel</button>
              </form>
            )}

            {reviewBookingId === b.id && (
              <form onSubmit={submitReview} style={{marginTop:8}}>
                <select value={rating} onChange={e=>setRating(e.target.value)}>
                  {[1,2,3,4,5].map(n => <option key={n} value={n}>{n} ⭐</option>)}
                </select>
                <textarea rows={2} value={comment} onChange={e=>setComment(e.target.value)} placeholder="Your review..." />
                <button type="submit" className="small success">Submit Review</button>
                <button type="button" className="secondary small" onClick={()=>setReviewBookingId(null)} style={{marginLeft:6}}>Cancel</button>
              </form>
            )}

            <div style={{display:'flex', gap:8, marginTop:8, flexWrap:'wrap'}}>
              {(b.status === 'Requested' || b.status === 'Confirmed') && (
                <>
                  <button className="small secondary" onClick={() => { setRescheduleId(b.id); setNewDate(b.date); setNewTime(b.time); }}>Reschedule</button>
                  <button className="small danger" onClick={() => cancel(b.id)}>Cancel</button>
                </>
              )}
              {b.status === 'Completed' && !hasReview && !reviewBookingId && (
                <button className="small success" onClick={() => setReviewBookingId(b.id)}>Leave Review</button>
              )}
              {hasReview && <span className="muted" style={{fontSize:12}}>⭐ Review submitted</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
