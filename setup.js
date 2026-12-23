// Runs before "npm run dev". Safe to run every time: it only adds what is missing.
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const { execSync } = require("child_process");
const run = (cmd, dir = ".") => execSync(cmd, { cwd: path.join(__dirname, dir), stdio: "inherit" });
const has = (p) => fs.existsSync(path.join(__dirname, p));

try {
  if (!has("node_modules/concurrently")) run("npm install");
  if (!has("server/node_modules")) run("npm install", "server");
  if (!has("client/node_modules")) run("npm install", "client");
  if (!has("server/.env")) {
    const text = fs.readFileSync(path.join(__dirname, "server/.env.example"), "utf8");
    fs.writeFileSync(path.join(__dirname, "server/.env"), text.replace("replace-with-a-long-random-text", crypto.randomBytes(32).toString("hex")));
  }
  run("node seed.js --if-empty", "server");
} catch {
  console.error("\nSetup failed. Check that MongoDB is running and MONGO_URI in server/.env is correct.");
  process.exit(1);
}
