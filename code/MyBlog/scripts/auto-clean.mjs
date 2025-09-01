/* STUDY: import the file watcher from chokidar to detect file changes */
import { watch as chokidarWatch } from "chokidar";
/* STUDY: fs/promises gives async file + folder helpers (read/write/mkdir) */
import fs from "node:fs/promises";
/* STUDY: path helps build safe cross-platform file paths */
import path from "node:path";
/* STUDY: url helper to locate THIS script’s absolute path */
import { fileURLToPath } from "node:url";

/* STUDY: resolve absolute paths based on where THIS script lives */
const __filename = fileURLToPath(import.meta.url);      /* STUDY: current file path */
const __dirname  = path.dirname(__filename);            /* STUDY: current folder */

/* STUDY: PROJECT_ROOT = Study project root (folder that contains /src, /public, package.json) */
const PROJECT_ROOT = path.resolve(__dirname, "..");     /* STUDY: parent of /scripts */

/* STUDY: SUPERVISOR_ROOT = sibling folder where clean files will be written */
const SUPERVISOR_ROOT = path.resolve(PROJECT_ROOT, "..", "Supervisor");

/* STUDY: normalize extension sets to decide which transform to apply */
const JS_EXT = new Set([".js", ".jsx", ".ts", ".tsx"]);
const CSS_EXT = new Set([".css"]);
const HTML_EXT = new Set([".html", ".htm"]);

/* STUDY: tiny utility – ensure target folder exists before writing a file */
async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });  /* STUDY: creates nested folders if needed */
}

/* STUDY: remove all block comments from JS/TS/JSX/TSX, keep // lines */
function transformJS(source) {
  /* STUDY: /\/\*[\s\S]*?\*\//g  matches any /* ... *\/ block non-greedily */
  return source
    .replace(/\/\*[\s\S]*?\*\//g, "")          /* STUDY: strip heavy study comments */
    .replace(/\n{3,}/g, "\n\n");               /* STUDY: tidy excessive blank lines */
}

/* STUDY: remove only STUDY blocks, keep SUMMARY blocks */
function transformCSS(source) {
  return source
    .replace(/\/\*\s*STUDY:[\s\S]*?\*\//gi, "")  /* STUDY: drop study notes */
    .replace(/\n{3,}/g, "\n\n");                 /* STUDY: collapse blank lines */
}

/* STUDY: remove only STUDY comments, keep SUMMARY */
function transformHTML(source) {
  return source
    .replace(/<!--\s*STUDY:[\s\S]*?-->/gi, "")   /* STUDY: drop study notes */
    .replace(/\n{3,}/g, "\n\n");
}

/* STUDY: choose the right transformer based on file extension */
function cleanContents(ext, text) {
  if (JS_EXT.has(ext))   return transformJS(text);
  if (CSS_EXT.has(ext))  return transformCSS(text);
  if (HTML_EXT.has(ext)) return transformHTML(text);
  return text; /* STUDY: non-code assets are copied as-is */
}

/* STUDY: copy a changed/created file from Study → Supervisor, transforming if needed */
async function processFile(absStudyPath) {
  /* STUDY: compute relative path within the Study project */
  const rel = path.relative(PROJECT_ROOT, absStudyPath);
  /* STUDY: Supervisor path mirrors the same relative path */
  const absOut = path.join(SUPERVISOR_ROOT, rel);
  const outDir = path.dirname(absOut);
  const ext = path.extname(absStudyPath).toLowerCase();

  await ensureDir(outDir);

  try {
    const buf = await fs.readFile(absStudyPath);
    const textable = JS_EXT.has(ext) || CSS_EXT.has(ext) || HTML_EXT.has(ext);

    if (textable) {
      const src = buf.toString("utf8");
      const cleaned = cleanContents(ext, src);
      await fs.writeFile(absOut, cleaned, "utf8");
    } else {
      await fs.writeFile(absOut, buf); /* STUDY: binary copy (images, etc.) */
    }
    console.log("[supervisor] updated:", rel);
  } catch (e) {
    console.error("[supervisor] failed:", rel, e.message);
  }
}

/* STUDY: delete counterpart if file is removed in Study */
async function removeFile(absStudyPath) {
  const rel = path.relative(PROJECT_ROOT, absStudyPath);
  const absOut = path.join(SUPERVISOR_ROOT, rel);
  try {
    await fs.rm(absOut, { force: true, recursive: false });
    console.log("[supervisor] removed:", rel);
  } catch (e) {
    console.error("[supervisor] remove failed:", rel, e.message);
  }
}

/* STUDY: build once (scan everything under Study root) */
async function buildAll() {
  /* STUDY: simple recursive walk */
  async function walk(dir) {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const ent of entries) {
      const p = path.join(dir, ent.name);
      /* STUDY: skip output directory to avoid loops */
      if (p.startsWith(SUPERVISOR_ROOT)) continue;
      if (ent.isDirectory()) {
        await walk(p);
      } else {
        await processFile(p);
      }
    }
  }
  await walk(PROJECT_ROOT);
}

/* STUDY: if run with --once build everything and exit; with --watch keep watching */
const args = new Set(process.argv.slice(2));
if (args.has("--once")) {
  buildAll().then(() => {
    console.log("[supervisor] full build complete");
  });
} else {
  /* STUDY: watch all files under Study project; ignore the Supervisor output */
  const watcher = chokidarWatch(PROJECT_ROOT, {
    ignored: (p) => p.startsWith(SUPERVISOR_ROOT),
    ignoreInitial: false,     /* STUDY: also process existing files at start */
    persistent: true,
  });

  watcher
    .on("add",    (p) => processFile(p))
    .on("change", (p) => processFile(p))
    .on("unlink", (p) => removeFile(p))
    .on("error",  (e) => console.error("[supervisor] watcher error:", e.message));

  console.log("[supervisor] watching for changes…");
}
