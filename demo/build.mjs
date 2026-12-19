// Assembles the static demo site into demo/dist from the repo's own files,
// so the demo never drifts from the skill. Run: node demo/build.mjs
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { buildCoverage } from "./coverage.mjs";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "demo", "dist");
const ref = join(root, "skills", "ingenium-ux-design-skill", "references");

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, "ingenium"), { recursive: true });

cpSync(join(root, "demo", "index.html"), join(out, "index.html"));
cpSync(join(root, "mockups", "page-layout-sidebar.html"), join(out, "page-layout.html"));
cpSync(join(root, "mockups", "sidebar-harvey-style.html"), join(out, "sidebar.html"));
cpSync(join(ref, "token-preview.html"), join(out, "token-preview.html"));
cpSync(join(ref, "ingenium", "tokens.css"), join(out, "ingenium", "tokens.css"));
console.log("coverage:", JSON.stringify(buildCoverage(root, out)));
console.log("demo built in", out);
