const router = require("express").Router(), bcrypt = require("bcryptjs"), jwt = require("jsonwebtoken"), crypto = require("crypto");
const rateLimit = require("express-rate-limit");
const auth = require("../middleware/auth"), wrap = require("../utils/asyncHandler");
const { Branch, User, Booking, Offer, Content } = require("../models");
const fail = (message, status = 400) => { throw Object.assign(new Error(message), { status }); };
const limit = rateLimit({ windowMs: 15 * 60000, max: 30 });
const ACTIVE = ["Pending", "Confirmed", "Checked In"];
const now = () => new Date().toLocaleString("sv-SE", { timeZone: "Asia/Kolkata" }); // YYYY-MM-DD HH:mm:ss
const content = async () => {
  await Content.updateMany({ title: "Saffron Table" }, { title: "Barbeque Odisha" });
  return (await Content.findOne()) || Content.create({});
};
// Re-read the account on every request, so a removed employee loses access at once
const allow = (...roles) => [auth, wrap(async (req, res, next) => {
  req.account = await User.findById(req.user.id);
  if (!req.account) fail("Please log in again.", 401);
  if (!roles.includes(req.account.role)) fail("You do not have permission.", 403);
  next();
})];
const staff = allow("admin", "manager", "employee"), editors = allow("admin", "manager"), admin = allow("admin");
// Handle one booking at a time so capacity cannot be oversold (single server)
let queue = Promise.resolve();
const locked = (fn) => { const run = queue.then(fn); queue = run.catch(() => {}); return run; };

const seatsTaken = async (branch, date) => {
  const taken = {};
  for (const b of await Booking.find({ branch, date, status: { $in: ACTIVE } })) taken[b.time] = (taken[b.time] || 0) + b.guests;
  return taken;
};
const availability = async (branchId, date) => {
  const branch = await Branch.findById(String(branchId));
  if (!branch) fail("Choose a branch.");
  const [taken, { slots }, current] = [await seatsTaken(branch.id, String(date)), await content(), now()];
  return slots.map((time) => {
    const past = `${date} ${time}` <= current.slice(0, 16);
    return { time, left: !branch.bookingOpen || past ? 0 : Math.max(0, branch.capacity - (taken[time] || 0)) };
  });
};

router.get("/site", wrap(async (req, res) => res.json({ content: await content(), branches: await Branch.find(), offers: await Offer.find({ until: { $gte: now().slice(0, 10) } }) })));
router.get("/availability", wrap(async (req, res) => res.json(await availability(req.query.branch, req.query.date))));
router.post("/bookings", limit, wrap((req, res) => locked(async () => {
  const { branch, date, time, name, phone, note } = req.body, guests = Number(req.body.guests);
  if (!/^\d{4}-\d\d-\d\d$/.test(date)) fail("Choose a date.");
  if (!Number.isInteger(guests) || guests < 1 || guests > 20) fail("Enter 1 to 20 guests.");
  if (!String(name || "").trim() || !/^\+?[\d ]{10,15}$/.test(phone)) fail("Enter your name and a valid mobile number.");
  const slot = (await availability(branch, date)).find((x) => x.time === time);
  if (!slot?.left) fail("Booking is closed for that time.", 409);
  if (guests > slot.left) fail(`Only ${slot.left} seats are left at that time.`, 409);
  const ref = "BK" + crypto.randomBytes(4).toString("hex").toUpperCase();
  await Booking.create({ ref, branch, date, time, guests, name, phone, note });
  res.json({ ref });
})));

const mine = async (req) => (await Booking.findOne({ ref: String(req.body.ref).trim().toUpperCase(), phone: String(req.body.phone) })) || fail("No booking matches that reference and number.", 404);
router.post("/lookup", limit, wrap(async (req, res) => { const { date, time, guests, status } = await mine(req); res.json({ date, time, guests, status }); }));
router.post("/cancel", limit, wrap(async (req, res) => {
  const b = await mine(req);
  if (!["Pending", "Confirmed"].includes(b.status)) fail("This booking can no longer be cancelled.");
  b.status = "Cancelled"; await b.save(); res.json({ status: b.status });
}));

router.post("/login", limit, wrap(async (req, res) => {
  const u = await User.findOne({ email: String(req.body.email).toLowerCase() });
  if (!u || !(await bcrypt.compare(String(req.body.password), u.password))) fail("Wrong email or password.", 401);
  res.json({ token: jwt.sign({ id: u.id }, process.env.JWT_SECRET, { expiresIn: "1d" }) });
}));

const scope = (u) => (u.role === "employee" ? { branch: u.branch } : {});
router.get("/dashboard", staff, wrap(async (req, res) => {
  const u = req.account;
  res.json({ role: u.role, name: u.name, branches: await Branch.find(), bookings: await Booking.find(scope(u)).sort({ date: -1, time: -1 }),
    ...(u.role !== "employee" && { content: await content(), offers: await Offer.find() }),
    ...(u.role === "admin" && { users: await User.find().select("-password") }) });
}));
const NEXT = { Pending: ["Confirmed", "Rejected"], Confirmed: ["Checked In", "No Show", "Cancelled"], "Checked In": ["Completed"] };
router.patch("/bookings/:id", staff, wrap(async (req, res) => {
  const b = await Booking.findOne({ _id: req.params.id, ...scope(req.account) });
  if (!b) fail("Booking not found.", 404);
  const { status, paid } = req.body;
  if (status) { if (!NEXT[b.status]?.includes(status)) fail("That change is not allowed."); b.status = status; }
  if (paid !== undefined) { if (!(Number(paid) >= 0)) fail("Enter a valid amount."); b.paid = Number(paid); }
  await b.save(); res.json(b);
}));

router.put("/content", editors, wrap(async (req, res) => {
  const doc = await content();
  const { _id, createdAt, updatedAt, __v, ...data } = req.body;
  if (data.slots && !data.slots.every((t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t))) fail("Write times like 12:00, 19:30.");
  doc.set(data); await doc.save(); res.json(doc);
}));
for (const [path, Model] of [["branches", Branch], ["offers", Offer]]) {
  router.post(`/${path}`, editors, wrap(async (req, res) => res.json(await Model.create(req.body))));
  router.put(`/${path}/:id`, editors, wrap(async (req, res) => res.json(await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }))));
  router.delete(`/${path}/:id`, editors, wrap(async (req, res) => {
    if (Model === Branch && (await Booking.exists({ branch: req.params.id, status: { $in: ACTIVE } }))) fail("This branch still has active bookings.");
    await Model.findByIdAndDelete(req.params.id); res.json({});
  }));
}

router.post("/users", admin, wrap(async (req, res) => {
  const { name, email, password, role, branch } = req.body;
  if (!name || !/^\S+@\S+$/.test(email) || String(password).length < 8) fail("Enter a name, email and 8+ character password.");
  if (!["employee", "manager"].includes(role)) fail("Choose a role.");
  if (role === "employee" && !branch) fail("Choose a branch.");
  await User.create({ name, email: email.toLowerCase(), role, branch, password: await bcrypt.hash(String(password), 10) });
  res.json({});
}));
router.delete("/users/:id", admin, wrap(async (req, res) => {
  await User.deleteOne({ _id: req.params.id, role: { $ne: "admin" } }); res.json({});
}));
module.exports = router;
