require("dotenv").config();
const path = require("path");
const express = require("express"), helmet = require("helmet");
if (!process.env.JWT_SECRET) throw new Error("Create server/.env (copy server/.env.example)");
const app = express();
app.set("trust proxy", 1); // Render sits in front, so rate limits see each visitor's own IP
// img-src allows https photos (Unsplash and any photo link added by a manager)
app.use(helmet({ contentSecurityPolicy: { directives: { "img-src": ["'self'", "data:", "https:"] } } }), express.json({ limit: "20kb" }));
app.use("/api", require("./routes"), require("./middleware/errorHandler"));
// Serve the built website (client/dist). Every non-API address gets index.html, so /admin works too.
const dist = path.join(__dirname, "../client/dist");
app.use(express.static(dist));
app.get(/^(?!\/api).*/, (req, res) => res.sendFile(path.join(dist, "index.html")));
require("./config/db")();
app.listen(process.env.PORT || 5000, () => console.log("API running"));
