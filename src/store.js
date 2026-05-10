const CATEGORIES = ['Plumbing', 'Electrical', 'Cleaning', 'Carpentry', 'Painting', 'AC Repair', 'Pest Control', 'Gardening'];

const SEED_PROVIDERS = [
  {id: 'p1', name: 'Ramesh Kumar', email: 'ramesh@test.com', password: 'pass123', role: 'provider', category: 'Plumbing', city: 'Mumbai', area: 'Andheri', bio: 'Experienced plumber with 8 years.', price: 500, approved: true, available: true, rating: 4.2, reviewCount: 14},
  {id: 'p2', name: 'Suresh Mehta', email: 'suresh@test.com', password: 'pass123', role: 'provider', category: 'Electrical', city: 'Delhi', area: 'Rohini', bio: 'Certified electrician.', price: 600, approved: true, available: true, rating: 4.5, reviewCount: 22},
  {id: 'p3', name: 'Priya Singh', email: 'priya@test.com', password: 'pass123', role: 'provider', category: 'Cleaning', city: 'Bangalore', area: 'Koramangala', bio: 'Professional cleaning services.', price: 400, approved: false, available: true, rating: 0, reviewCount: 0},
];

const SEED_CUSTOMERS = [
  {id: 'c1', name: 'Amit Shah', email: 'amit@test.com', password: 'pass123', role: 'customer'},
];

const ADMIN = {id: 'admin1', name: 'Admin', email: 'admin@test.com', password: 'admin123', role: 'admin'};

function init() {
  if (!localStorage.getItem('ls_init')) {
    localStorage.setItem('users', JSON.stringify([...SEED_PROVIDERS, ...SEED_CUSTOMERS, ADMIN]));
    localStorage.setItem('bookings', JSON.stringify([]));
    localStorage.setItem('reviews', JSON.stringify([]));
    localStorage.setItem('ls_init', '1');
  }
}

function getUsers() {
  return JSON.parse(localStorage.getItem('users') || '[]');
}

function saveUsers(users) {
  localStorage.setItem('users', JSON.stringify(users));
}

function getBookings() {
  return JSON.parse(localStorage.getItem('bookings') || '[]');
}

function saveBookings(b) {
  localStorage.setItem('bookings', JSON.stringify(b));
}

function getReviews() {
  return JSON.parse(localStorage.getItem('reviews') || '[]');
}

function saveReviews(r) {
  localStorage.setItem('reviews', JSON.stringify(r));
}

function login(email, password) {
  const users = getUsers();
  return users.find(u => u.email === email && u.password === password) || null;
}

function register(data) {
  const users = getUsers();
  if (users.find(u => u.email === data.email)) return null;
  const id = 'u' + Date.now();
  const newUser = {...data, id, rating: 0, reviewCount: 0, approved: false};
  saveUsers([...users, newUser]);
  return newUser;
}

function getProviders() {
  return getUsers().filter(u => u.role === 'provider');
}

function updateUser(id, updates) {
  const users = getUsers();
  const updated = users.map(u => u.id === id ? {...u, ...updates} : u);
  saveUsers(updated);
  return updated.find(u => u.id === id);
}

function createBooking(booking) {
  const bookings = getBookings();
  const newB = {...booking, id: 'b' + Date.now(), status: 'Requested', createdAt: new Date().toISOString(), notes: booking.notes || '', workNotes: ''};
  saveBookings([...bookings, newB]);
  return newB;
}

function updateBooking(id, updates) {
  const bookings = getBookings();
  const updated = bookings.map(b => b.id === id ? {...b, ...updates} : b);
  saveBookings(updated);
  return updated.find(b => b.id === id);
}

function addReview(review) {
  const reviews = getReviews();
  const r = {...review, id: 'r' + Date.now(), createdAt: new Date().toISOString()};
  saveReviews([...reviews, r]);

  const users = getUsers();
  const provider = users.find(u => u.id === review.providerId);
  if (provider) {
    const provReviews = [...reviews, r].filter(x => x.providerId === review.providerId);
    const avg = provReviews.reduce((s, x) => s + x.rating, 0) / provReviews.length;
    updateUser(provider.id, {rating: Math.round(avg * 10) / 10, reviewCount: provReviews.length});
  }
  return r;
}

function deleteReview(id) {
  const reviews = getReviews().filter(r => r.id !== id);
  saveReviews(reviews);
}

export {init, login, register, getProviders, getUsers, updateUser, createBooking, updateBooking, getBookings, getReviews, addReview, deleteReview, CATEGORIES};
