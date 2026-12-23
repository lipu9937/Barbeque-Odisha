# Barbeque Odisha: Restaurant Booking (MERN)

MongoDB, Express, React (Vite), Node.js, Tailwind CSS and JWT login, laid out like the Qubix project.

## How to run
You need Node.js 18+ and MongoDB (installed and running, or a MongoDB Atlas link).

```
npm run seed    # first time only: adds the sample data
npm run dev     # every time: starts the site
```

Both commands install missing packages and create `server/.env` if needed. `npm run dev` never changes your data. Website: http://localhost:5173, login: http://localhost:5173/admin

Using Atlas? Copy `server/.env.example` to `server/.env` first, then set `MONGO_URI` and `JWT_SECRET`.

Careful: `npm run seed` resets everything: it **deletes all data** and adds the samples again.

## Demo logins (password `Admin@12345`, change before going live)
| Email | Can do |
|---|---|
| admin@demo.com | Everything, plus create and remove employee and manager logins |
| manager@demo.com | Bookings, capacity, branches, website text and photos, menu, offers |
| employee@demo.com | Bookings for one branch |

## Capacity
Each branch has a number of seats per time slot. Pending, confirmed and checked-in guests count towards it. When it is full, that time closes automatically. A manager can also close a branch's booking by hand.

## Not yet included
Chatbot, WhatsApp, Calendly, customer accounts, notifications, online payments, password reset.
