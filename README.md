# LocalServe – Local Services Booking Platform

A platform to connect customers with local service professionals.

## Tech Stack

- React + Vite (frontend only)
- localStorage for data persistence (no backend/database needed)

## Features

**Customer**
- Browse service providers by category, city, area
- Book a service with address, date/time, notes
- See price before confirming
- Track booking status (Requested → Confirmed → In-progress → Completed → Cancelled)
- Reschedule or cancel bookings
- Submit rating and review after completion

**Service Provider**
- Register and manage professional profile
- Toggle availability status
- Accept/reject bookings
- Update job status and add work notes

**Admin**
- Approve or revoke service providers
- Moderate and delete reviews
- View service categories

## Demo Credentials

| Role     | Email               | Password  |
|----------|---------------------|-----------|
| Customer | amit@test.com       | pass123   |
| Provider | ramesh@test.com     | pass123   |
| Admin    | admin@test.com      | admin123  |

## Deploy

### Netlify
1. Push to GitHub
2. Connect repo on Netlify
3. Build command: `npm run build`
4. Publish directory: `dist`

### Render (Static Site)
1. Connect repo
2. Build command: `npm run build`
3. Publish dir: `dist`

## Local Dev

```bash
npm install
npm run dev
```
