const { model, Schema } = require("mongoose");
const s = (o) => new Schema(o, { timestamps: true });
exports.Branch = model("Branch", s({ name: { type: String, required: true }, address: String, phone: String, capacity: { type: Number, default: 30, min: 0 }, bookingOpen: { type: Boolean, default: true } }));
exports.User = model("User", s({ name: String, email: { type: String, unique: true }, password: String, role: { type: String, enum: ["admin", "manager", "employee"] }, branch: String }));
exports.Booking = model("Booking", s({ ref: { type: String, unique: true }, branch: String, date: String, time: String, guests: Number, name: String, phone: String, note: String, status: { type: String, default: "Pending" }, paid: { type: Number, default: 0 } }));
exports.Offer = model("Offer", s({ title: { type: String, required: true }, text: String, until: { type: String, required: true } }));
exports.Content = model("Content", s({
  title: { type: String, default: "Barbeque Odisha" },
  tagline: { type: String, default: "Odia and North Indian cooking in Bhubaneswar." },
  storyTitle: { type: String, default: "Cooking that takes its time" },
  story: { type: String, default: "Dalma simmered with vegetables and chhena poda baked until the edges caramelise." },
  heroImage: { type: String, default: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1800" },
  storyImage: { type: String, default: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=900" },
  footer: { type: String, default: "Open daily 12:00 to 23:00." },
  slots: { type: [String], default: ["12:00", "13:30", "15:00", "18:00", "19:30", "21:00"] },
  menu: { type: [{ category: String, name: String, price: Number, image: String }], default: [
    { category: "Starters", name: "Paneer tikka", price: 260 }, { category: "Mains", name: "Dalma with rice", price: 220 }, { category: "Mains", name: "Butter chicken", price: 380 }, { category: "Desserts", name: "Chhena poda", price: 140 }] },
}));
