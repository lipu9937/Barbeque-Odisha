// Runs before "npm run dev" and "npm run seed". Installs packages and creates server/.env if missing.
// It never touches the database.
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
} catch {
  console.error("\nSetup failed. See the error above.");
  process.exit(1);
}
