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

## Deploy on Render (one Web Service)
| Setting | Value |
|---|---|
| Root Directory | the folder that holds this README (empty if it is the top of your repo) |
| Build Command | `npm run build` |
| Start Command | `npm start` |
| Environment | `MONGO_URI` = your Atlas link, `JWT_SECRET` = a long random text |

In Atlas, under Network Access, allow Render to connect (`0.0.0.0/0` allows any address).

To add the sample data to a new Atlas database, put the same `MONGO_URI` in `server/.env` on your computer and run `npm run seed` once. It **deletes all data** in that database first.

### Blank page or "cannot reach its database"
The server is running but is not connected to MongoDB. Open your Render service, then **Logs**, and find `MongoDB connection failed` or `MONGO_URI is missing`.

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
