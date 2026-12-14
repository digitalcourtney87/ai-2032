// Package the current Vite build for offline play. Fail on unfamiliar asset output
// rather than producing a file that silently loses artwork or debrief calculations.
import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import { strict as assert } from "node:assert";
import { Script } from "node:vm";

const dist = new URL("../dist/", import.meta.url);
const assets = new URL("assets/", dist);
const output = new URL("../preview.local/", import.meta.url);
const files = await readdir(assets);
const readAsset = (name, encoding) => readFile(new URL(name, assets), encoding);
let html = await readFile(new URL("index.html", dist), "utf8");
const script = html.match(/<script type="module"[^>]* src="\.\/assets\/([^"]+)"><\/script>/);
const style = html.match(/<link rel="stylesheet"[^>]* href="\.\/assets\/([^"]+)">/);
assert(script && style, "Expected a single Vite entry point and stylesheet");
let js = await readAsset(script[1], "utf8");
let css = await readAsset(style[1], "utf8");
assert(js.includes("data-meeting-preview"), "Build the interactive prototype first");

for (const file of files) {
  if (file === script[1] || file === style[1]) continue;
  const encoded = await readAsset(file, "base64");
  if (file.endsWith(".woff2")) {
    assert(css.includes("./" + file), file);
    css = css.replaceAll("./" + file, "data:font/woff2;base64," + encoded);
  } else if (file.endsWith(".webp") || file.endsWith(".jpg") || file.endsWith(".mp3")) {
    const mime = file.endsWith(".mp3") ? "audio/mpeg" : file.endsWith(".jpg") ? "image/jpeg" : "image/webp";
    const ref = "new URL(`" + file + "`,import.meta.url).href";
    assert(js.includes(ref), file);
    js = js.replaceAll(ref, JSON.stringify("data:" + mime + ";base64," + encoded));
  } else if (file.startsWith("counterfactual.worker-") && file.endsWith(".js")) {
    const ref = "new URL(new URL(`" + file + "`,import.meta.url).href,``+import.meta.url)";
    // Chrome blocks module workers from file URLs. Only use a classic worker
    // if the emitted bundle parses as a self-contained script.
    new Script(await readAsset(file, "utf8"), { filename: file });
    const constructor = "new Worker(" + ref + ",{type:`module`})";
    assert(js.includes(constructor), file);
    const blob = 'const embeddedWorkerURL=URL.createObjectURL(new Blob([Uint8Array.from(atob("' +
      encoded + '"), c=>c.charCodeAt(0))],{type:"text/javascript"}));\n';
    js = blob + js.replace(constructor, "new Worker(embeddedWorkerURL)");
  } else {
    throw new Error("Unrecognised asset " + file);
  }
}

assert(js.includes("embeddedWorkerURL") && !js.includes("import.meta.url"), "Unresolved script assets");
assert(!css.includes("url(./"), "Unresolved stylesheet assets");
html = html.replace("<html ", "<html data-meeting-preview ")
  .replace(script[0], "")
  .replace(style[0], () => "<style>" + css + "</style>")
  .replace("</body>", () => '<script type="module">' + js.replace(/<\/script/gi, "<\\/script") + "</script>\n</body>");
await mkdir(output, { recursive: true });
// A separate candidate can be rebuilt while an opening study is in progress.
if (process.argv.includes("--full-game")) {
  await writeFile(new URL("AI-2032-Full-Game.html", output), html);
  console.log("Created preview.local/AI-2032-Full-Game.html");
  process.exit(0);
}
await writeFile(new URL("AI-2032.html", output), html);
console.log("Created preview.local/AI-2032.html");

// This folder can be served on its own. Never put moderator notes in it.
const player = new URL("players/", output);
await mkdir(player, { recursive: true });
const study = html.replace("<html data-meeting-preview ", "<html data-playtest ");
assert(study !== html && study.includes("data-playtest"));
await writeFile(new URL("AI-2032-Playtest.html", player), study);
const source = name => readFile(new URL("./playtest/" + name, import.meta.url), "utf8");
const facilitator = await source("moderator.html");
const code = (await source("round.mjs")).replaceAll("export function ", "function ") + "\n" + await source("moderator.mjs");
assert(!code.includes("</script>") && facilitator.includes("<!-- SCRIPT -->"));
await writeFile(new URL("AI-2032-Moderator.html", output), facilitator.replace("<!-- SCRIPT -->", () => "<script>" + code + "</script>"));
console.log("Created player and moderator files");
