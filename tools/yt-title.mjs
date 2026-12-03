#!/usr/bin/env node
/*
 * Looks up the real title of YouTube videos with YouTube's public oEmbed API
 * (no key needed). Run it on your own computer (Node 18+), not in the browser:
 *
 *   node tools/yt-title.mjs fqJt9btQbp4      -> prints the title of one video
 *   node tools/yt-title.mjs                  -> checks every data-yt / data-title
 *                                               pair in the site's pages and lists
 *                                               the ones whose title differs
 */
import { readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

async function title(id) {
  const url = "https://www.youtube.com/oembed?format=json&url=" +
    encodeURIComponent("https://www.youtube.com/watch?v=" + id);
  const r = await fetch(url);
  if (!r.ok) throw new Error("HTTP " + r.status);
  return (await r.json()).title;
}

const arg = process.argv[2];
if (arg) {
  console.log(await title(arg));
} else {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const re = /data-yt="([\w-]{11})"[^>]*?data-title="([^"]*)"/g;
  for (const file of readdirSync(root).filter((f) => f.endsWith(".html"))) {
    const html = readFileSync(join(root, file), "utf8");
    for (const m of html.matchAll(re)) {
      try {
        const real = await title(m[1]);
        console.log((real === m[2] ? "OK       " : "DIFFERENT ") + file + "  " + m[1] + "\n   page:    " + m[2] + "\n   YouTube: " + real);
      } catch (e) {
        console.log("ERROR    " + file + "  " + m[1] + "  " + e.message);
      }
    }
  }
}
