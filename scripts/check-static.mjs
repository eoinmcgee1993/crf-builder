import fs from "node:fs";
import vm from "node:vm";

const files = [
  "public/index.html",
  "public/apparel.html",
  "public/approve.html",
  "public/desk.html",
  "public/ecu.html",
  "public/mods.html",
  "public/sprockets.html",
  "public/studio.html",
  "public/home.html",
  "public/designs.html",
  "public/kit.html",
  "public/help.html",
];

let checked = 0;
for (const file of files) {
  const html = fs.readFileSync(file, "utf8");
  const scripts = html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi);
  let index = 0;
  for (const match of scripts) {
    const attrs = match[1] || "";
    const code = match[2] || "";
    if (/\bsrc\s*=/i.test(attrs) || !code.trim()) continue;
    const type = attrs.match(/\btype\s*=\s*["']([^"']+)["']/i)?.[1]?.toLowerCase();
    if (type && !["text/javascript", "application/javascript", "module"].includes(type)) continue;
    if (type === "module" && /\bimport\s/.test(code)) {
      console.log("Skipped module imports in " + file);
      continue;
    }
    new vm.Script(code, { filename: file + "#inline-" + (++index) });
    checked++;
  }
}
console.log("Parsed " + checked + " inline JavaScript blocks across " + files.length + " storefront pages.");
