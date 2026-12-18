// Boost entry runner: hand the house the addresses of the quote posts.
// POSTS.json sits beside this file; the output copy is what gets read.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const here = process.env.MAKEFUN_BOT_DIR ?? process.cwd();
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

type PostsFile = { posts?: unknown };
const raw = readFileSync(resolve(here, "POSTS.json"), "utf8");
const data = JSON.parse(raw) as PostsFile;
const list = Array.isArray(data.posts) ? data.posts : [];

const seen = new Set<string>();
for (const item of list) {
  const ok =
    typeof item === "string" &&
    item.startsWith("https://x.com/") &&
    /\/status\/[0-9]+$/.test(item);
  if (!ok) throw new Error(`bad post address: ${String(item)}`);
  if (seen.has(item)) throw new Error(`duplicate post: ${item}`);
  seen.add(item);
}
if (list.length === 0 || list.length > 4) {
  throw new Error("POSTS.json must name 1 to 4 posts");
}

mkdirSync(out, { recursive: true });
writeFileSync(resolve(out, "POSTS.json"), JSON.stringify({ posts: list }));
// Report each address so a human run shows exactly what was handed in.
for (const item of list) console.log(`post: ${item}`);
console.log(`wrote ${list.length} post addresses`);
