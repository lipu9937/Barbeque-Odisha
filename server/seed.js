require("dotenv").config();
const mongoose = require("mongoose"), bcrypt = require("bcryptjs");
const { Branch, User, Offer, Booking, Content } = require("./models");
(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  if (process.argv.includes("--if-empty") && (await User.exists({}))) return mongoose.disconnect();
  await Promise.all([Branch, User, Offer, Booking, Content].map((m) => m.deleteMany()));
  const [first] = await Branch.create(["Saheed Nagar", "Patia", "Cuttack Road"].map((name) => ({ name, address: `${name}, Bhubaneswar`, phone: "+91 90000 00000" })));
  const password = await bcrypt.hash("Admin@12345", 10);
  await User.create([{ name: "Admin", email: "admin@demo.com", password, role: "admin" }, { name: "Manager", email: "manager@demo.com", password, role: "manager" }, { name: "Employee", email: "employee@demo.com", password, role: "employee", branch: first.id }]);
  await Offer.create({ title: "Weekday lunch", text: "15% off, Monday to Friday", until: "2027-12-31" });
  await Content.create({});
  console.log("Seeded"); await mongoose.disconnect();
})().catch((e) => { console.error(e.message); process.exit(1); });
