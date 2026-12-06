// Prepare dist/ for Netlify: only the files the site needs (no logo kit, shots or node_modules).
import { cp, mkdir, rm } from "node:fs/promises";
import { existsSync } from "node:fs";

const OUT = "dist";
const FILES = [
  "index.html",
  "admin.html",
  "script.js",
  "supabase-client.js",
  "favicon.ico",
  "robots.txt",
  "assets"
];

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

for (const f of FILES) {
  if (!existsSync(f)) throw new Error(`Missing file for the build: ${f}`);
  await cp(f, `${OUT}/${f}`, { recursive: true });
}

console.log(`dist ready: ${FILES.join(", ")}`);
