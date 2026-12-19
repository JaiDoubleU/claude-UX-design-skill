// Builds demo/dist/coverage.html: which skill docs the evals exercise.
// Reads evals/coverage-map.json plus both evals.json files. Fails the build if the
// map names a missing doc or eval id, or if an eval has no map entry.
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function buildCoverage(root, out) {
  const skill = join(root, "skills", "ingenium-ux-design-skill");
  const cfg = JSON.parse(readFileSync(join(root, "evals", "coverage-map.json"), "utf8"));

  const docs = [];
  (function walk(dir) {
    for (const f of readdirSync(dir)) {
      const p = join(dir, f);
      if (statSync(p).isDirectory()) { if (f !== "evals" && f !== "node_modules") walk(p); }
      else if (f.endsWith(".md")) docs.push(relative(skill, p).split("\\").join("/"));
    }
  })(skill);
  docs.sort();

  const problems = [];
  const evals = []; // {suite, id, prompt, assertions, docs}
  const coverage = new Map(docs.map((d) => [d, []]));

  for (const [key, s] of Object.entries(cfg.suites)) {
    const data = JSON.parse(readFileSync(join(root, s.file), "utf8")).evals;
    for (const d of s.always) if (!coverage.has(d)) problems.push(`${key}: always-doc missing: ${d}`);
    const ids = new Set(data.map((e) => String(e.id)));
    for (const id of Object.keys(s.map)) if (!ids.has(id)) problems.push(`${key}: map has unknown eval id ${id}`);
    for (const e of data) {
      const mapped = s.map[String(e.id)];
      if (!mapped) { problems.push(`${key}: eval ${e.id} has no map entry`); continue; }
      const list = [...new Set([...s.always, ...mapped])];
      for (const d of list) {
        if (!coverage.has(d)) problems.push(`${key} eval ${e.id}: doc not found: ${d}`);
        else coverage.get(d).push(`${key === "ingenium" ? "S" : "C"}${e.id}`);
      }
      const n = (e.assertions || e.expectations || []).length;
      evals.push({ key, id: e.id, prompt: e.prompt, n, docs: list });
    }
  }
  if (problems.length) throw new Error("coverage-map.json problems:\n  " + problems.join("\n  "));

  const covered = docs.filter((d) => coverage.get(d).length);
  const totalAssertions = evals.reduce((a, e) => a + e.n, 0);
  const pct = Math.round((covered.length / docs.length) * 100);
  const gaps = docs.filter((d) => !coverage.get(d).length);

  const docRows = docs.map((d) => {
    const ids = coverage.get(d);
    return `<tr><th scope="row"><code>${esc(d)}</code></th><td>${ids.length ? "Covered" : "<strong>Not covered</strong>"}</td><td>${ids.length}</td><td>${ids.length ? esc(ids.join(", ")) : "&mdash;"}</td></tr>`;
  }).join("\n");
  const evalRows = evals.map((e) => {
    const p = e.prompt.length > 150 ? e.prompt.slice(0, 147).trimEnd() + "..." : e.prompt;
    return `<tr><th scope="row">${e.key === "ingenium" ? "S" : "C"}${e.id}</th><td>${esc(p)}</td><td>${e.n}</td><td>${e.docs.length}</td></tr>`;
  }).join("\n");

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Eval coverage: Ingenium UX design skill</title>
<style>
:root{color-scheme:light dark;--bg:#fff;--fg:#0a0a0a;--muted:#52525b;--card:#fafafa;--border:#d4d4d8;--focus:#1d4ed8;--accent:#56BC2F}
@media (prefers-color-scheme:dark){:root{--bg:#0a0a0a;--fg:#fafafa;--muted:#a1a1aa;--card:#171717;--border:#3f3f46;--focus:#93c5fd}}
*,*::before,*::after{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.skip{position:absolute;left:-999px;top:8px;background:var(--fg);color:var(--bg);padding:8px 12px;border-radius:6px}.skip:focus{left:8px;z-index:10}
main{max-width:980px;margin:0 auto;padding:32px 24px 56px}
a{color:inherit}a:focus-visible{outline:3px solid var(--focus);outline-offset:3px}
h1{font-size:2rem;line-height:1.2;margin:16px 0 8px;letter-spacing:-.02em}h2{font-size:1.25rem;margin:40px 0 12px}
.lead{color:var(--muted);max-width:68ch;margin:0 0 24px}
.stats{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));margin:0 0 8px;padding:0;list-style:none}
.stats li{background:var(--card);border:1px solid var(--border);border-radius:12px;padding:16px}
.stats b{display:block;font-size:1.75rem;line-height:1.2}.stats span{color:var(--muted);font-size:.875rem}
.bar{height:10px;background:var(--border);border-radius:99px;overflow:hidden;margin:12px 0 4px}.bar i{display:block;height:100%;background:var(--accent)}
.wrap{overflow-x:auto;border:1px solid var(--border);border-radius:12px}
table{border-collapse:collapse;width:100%;font-size:.9375rem}caption{text-align:left;padding:12px 16px;color:var(--muted);font-size:.875rem}
th,td{text-align:left;padding:10px 16px;border-top:1px solid var(--border);vertical-align:top}thead th{background:var(--card);font-weight:600}
code{font:.875em ui-monospace,SFMono-Regular,Menlo,monospace;word-break:break-all}
.note{color:var(--muted);font-size:.875rem;max-width:72ch}
</style></head><body>
<a class="skip" href="#main">Skip to content</a>
<main id="main">
<p><a href="index.html">&larr; Live demo</a></p>
<h1>Eval coverage</h1>
<p class="lead">Which of the skill's reference docs its evals exercise. Generated at build time from <code>evals/coverage-map.json</code> and the two <code>evals.json</code> files, so it updates with every push.</p>
<ul class="stats">
<li><b>${evals.length}</b><span>evals (${evals.filter((e) => e.key === "ingenium").length} skill, ${evals.filter((e) => e.key === "shadcn").length} shadcn)</span></li>
<li><b>${totalAssertions}</b><span>assertions in total</span></li>
<li><b>${covered.length} of ${docs.length}</b><span>skill docs exercised (${pct}%)</span></li>
<li><b>${gaps.length}</b><span>docs with no eval</span></li>
</ul>
<div class="bar" role="img" aria-label="${pct}% of skill docs are covered by at least one eval"><i style="width:${pct}%"></i></div>
<h2>Gaps</h2>
<p class="note">${gaps.length ? "No eval exercises: " + gaps.map((g) => `<code>${esc(g)}</code>`).join(", ") + "." : "Every doc is exercised by at least one eval."} The mapping is a judgement from the routing table in <code>SKILL.md</code> and each eval's prompt, not a trace of an actual run, and it measures which docs are exercised, not whether the evals pass. Treat gaps as questions to answer, not a score to maximise: some docs are reference material that an eval should not need to test.</p>
<h2>Skill docs</h2>
<div class="wrap"><table><caption>Every Markdown doc in the skill, with the evals that exercise it. S = skill eval, C = shadcn eval.</caption>
<thead><tr><th scope="col">Doc</th><th scope="col">Status</th><th scope="col">Evals</th><th scope="col">Which</th></tr></thead><tbody>
${docRows}
</tbody></table></div>
<h2>Evals</h2>
<div class="wrap"><table><caption>Each eval, its assertion count and the number of docs it exercises.</caption>
<thead><tr><th scope="col">ID</th><th scope="col">Prompt</th><th scope="col">Assertions</th><th scope="col">Docs</th></tr></thead><tbody>
${evalRows}
</tbody></table></div>
</main></body></html>
`;
  writeFileSync(join(out, "coverage.html"), html);
  return { evals: evals.length, assertions: totalAssertions, docs: docs.length, covered: covered.length, gaps };
}
