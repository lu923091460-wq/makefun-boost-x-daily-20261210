import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const postsPath = join(root, "POSTS.json");
const raw = readFileSync(postsPath, "utf8");
const data = JSON.parse(raw) as { posts?: unknown };
if (!data || !Array.isArray(data.posts)) {
  throw new Error("POSTS.json must contain a posts array");
}
const posts = data.posts as unknown[];
if (posts.length < 1 || posts.length > 4) {
  throw new Error(`expected 1 to 4 posts, got ${posts.length}`);
}
const pattern = /^https:\/\/(x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/([0-9]+)$/;
const handles = new Set<string>();
const ids = new Set<string>();
const entries = posts.map((p, i) => {
  if (typeof p !== "string") throw new Error(`post ${i} is not a string`);
  const m = pattern.exec(p);
  if (!m) throw new Error(`post ${i} is not an X status URL: ${p}`);
  if (ids.has(m[3])) throw new Error(`post ${i} repeats status ${m[3]}`);
  ids.add(m[3]);
  handles.add(m[2].toLowerCase());
  return { handle: m[2], id: m[3], url: p };
});
if (handles.size !== 1) {
  throw new Error("all posts must be by one X account");
}
let outDir = "/output";
try {
  if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
} catch {
  outDir = join(root, "output");
  if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
}
const summary = {
  competition: "boost-x-daily-20261210-2000",
  account: [...handles][0],
  posts: entries,
  count: entries.length,
};
writeFileSync(join(outDir, "entry.json"), JSON.stringify(summary, null, 2) + "\n", "utf8");
console.log(JSON.stringify(summary, null, 2));
