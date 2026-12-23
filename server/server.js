require("dotenv").config();
const express = require("express"), helmet = require("helmet");
if (!process.env.JWT_SECRET) throw new Error("Create server/.env (copy server/.env.example)");
const app = express();
app.use(helmet(), express.json({ limit: "20kb" }));
app.use("/api", require("./routes"), require("./middleware/errorHandler"));
require("./config/db")();
app.listen(process.env.PORT || 5000, () => console.log("API running"));
