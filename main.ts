// Deliver the four X quote posts for the make.fun boost bounty.
// The posts themselves live on X; this program validates the list in
// POSTS.json beside it and copies that list to the output directory.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? process.cwd();
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const sourcePath = join(botDir, "POSTS.json");

const parsed: unknown = JSON.parse(readFileSync(sourcePath, "utf8"));
const posts =
  parsed !== null && typeof parsed === "object" && "posts" in parsed
    ? (parsed as { posts?: unknown }).posts
    : undefined;

if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  console.error("POSTS.json must list between 1 and 4 post addresses");
  process.exit(1);
}
for (const post of posts) {
  if (typeof post !== "string" || !/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(post)) {
    console.error(`not an X post address: ${String(post)}`);
    process.exit(1);
  }
}
if (new Set(posts).size !== posts.length) {
  console.error("POSTS.json lists a post twice");
  process.exit(1);
}

// Guard: never deliver an empty list even if validation above changes.
if (posts.length === 0) {
  console.error("POSTS.json lists no posts");
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(sourcePath, join(outputDir, "POSTS.json"));
console.log(`delivered ${posts.length} post addresses to ${outputDir}`);
