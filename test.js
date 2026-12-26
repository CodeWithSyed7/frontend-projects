// Smoke test: landing page links and each mini-app's basic structure.
// Run: node test.js
const fs = require("fs");
const path = require("path");
const root = __dirname;
let checks = 0;
function check(name, ok) {
  checks++;
  if (!ok) throw new Error("FAIL: " + name);
  console.log("ok -", name);
}
const landing = fs.readFileSync(path.join(root, "index.html"), "utf8");
check("landing has title", /<title>Frontend Projects/.test(landing));
check("landing has viewport", /name="viewport"/.test(landing));
const apps = [
  ["calculator", "Calculator"],
  ["todo", "Todo List"],
  ["color-palette", "Color Palette"],
];
for (const [dir, title] of apps) {
  check(`landing links to ${dir}/`, landing.includes(`href="${dir}/"`));
  const file = path.join(root, dir, "index.html");
  check(`${dir}/index.html exists`, fs.existsSync(file));
  const html = fs.readFileSync(file, "utf8");
  check(`${dir} has title`, html.includes(`<title>${title}`));
  check(`${dir} has viewport`, /name="viewport"/.test(html));
  check(`${dir} links back home`, html.includes('href="../"'));
  check(`${dir} has a button`, /<button|createElement\("button"\)/.test(html));
}
check("todo uses localStorage", fs.readFileSync(path.join(root, "todo/index.html"), "utf8").includes("localStorage"));
console.log(`frontend-projects smoke test PASS (${checks} checks)`);
