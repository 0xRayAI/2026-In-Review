#!/usr/bin/env node
/**
 * Pre-publish privacy, secret, local-path, and manifest asset integrity gate.
 *
 * Usage:
 *   node scripts/prepublish-check.mjs [--private-repos-index /path/to/repos-index.json]
 *   PRIVATE_REPOS_FILE=/path/to/private-repos.txt FORBIDDEN_TERMS=term1,term2 npm run check:privacy
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SCAN_DIRS = ["public", "src", ".output"];
const TEXT_EXTS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".mjs",
  ".cjs",
  ".json",
  ".md",
  ".txt",
  ".html",
  ".css",
  ".svg",
  ".yml",
  ".yaml",
]);

const SECRET_PATTERNS = [
  { name: "GitHub classic token", re: /\bgh[pousr]_[A-Za-z0-9]{20,}\b/g },
  { name: "GitHub fine-grained PAT", re: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/g },
  { name: "OpenAI/API sk- key", re: /\bsk-(?:live-|proj-)?[A-Za-z0-9_-]{20,}\b/g },
  { name: "AWS access key", re: /\bAKIA[0-9A-Z]{16}\b/g },
  { name: "PEM private key", re: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/g },
  { name: "Slack token", re: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g },
  { name: "npm token", re: /\bnpm_[A-Za-z0-9]{20,}\b/g },
  { name: "Bearer token", re: /\bBearer\s+[A-Za-z0-9._-]{24,}\b/g },
];

const LOCAL_PATH_RE = /(?:^|[^a-zA-Z0-9_])(\/workspace\/|\/Users\/|\/home\/)/g;
const LOVABLE_PROXY_RE = /\/__l5e\/assets-v1\//g;
// Forbidden terms come from the environment (comma-separated) so the denylist itself is never published.
const FORBIDDEN_TERMS = (process.env.FORBIDDEN_TERMS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean)
  .map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
const FORBIDDEN_HOUSE_JARGON_RE = FORBIDDEN_TERMS.length
  ? new RegExp(`\\b(?:${FORBIDDEN_TERMS.join("|")})\\b`, "gi")
  : /(?!)/g;

// Files that legitimately contain literal local-path prefixes as negative-test assertions or blocklist constants.
const LOCAL_PATH_ALLOWLIST = new Set([
  "src/lib/adaptManifest.ts",
  "src/test/report.test.ts",
  "src/test/assets.test.ts",
]);

function parseArgs(argv) {
  let privateReposIndex = "";
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--private-repos-index" && argv[i + 1]) {
      privateReposIndex = argv[i + 1];
      i++;
    }
  }
  return { privateReposIndex };
}

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, out);
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

function loadPrivateReposFile(filePath) {
  if (!filePath) return [];
  const abs = path.resolve(filePath);
  if (!fs.existsSync(abs)) {
    throw new Error(`PRIVATE_REPOS_FILE not found: ${abs}`);
  }
  return fs
    .readFileSync(abs, "utf8")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));
}

function containsRepoName(text, repo) {
  const hay = text.toLowerCase();
  const needle = repo.toLowerCase();
  let from = 0;
  while (from <= hay.length - needle.length) {
    const idx = hay.indexOf(needle, from);
    if (idx < 0) return false;
    const before = idx === 0 ? "" : hay[idx - 1];
    const after = idx + needle.length >= hay.length ? "" : hay[idx + needle.length];
    const cont = /[a-z0-9._-]/;
    if (!cont.test(before) && !cont.test(after)) return true;
    from = idx + 1;
  }
  return false;
}

function loadPrivateRepos(indexPath) {
  if (!indexPath) return [];
  const abs = path.resolve(indexPath);
  if (!fs.existsSync(abs)) {
    throw new Error(`--private-repos-index file not found: ${abs}`);
  }
  const parsed = JSON.parse(fs.readFileSync(abs, "utf8"));
  const list = Array.isArray(parsed.repos)
    ? parsed.repos
    : Array.isArray(parsed.repositories)
      ? parsed.repositories
      : [];
  return list
    .filter(
      (r) =>
        r && (r.visibility === "private" || r.private === true) && typeof r.full_name === "string",
    )
    .map((r) => r.full_name);
}

function checkManifestAssets(errors) {
  const manifestPath = path.join(ROOT, "public", "amalgamation-manifest.json");
  if (!fs.existsSync(manifestPath)) {
    errors.push("Missing public/amalgamation-manifest.json");
    return;
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const refs = [];
  if (Array.isArray(manifest.seats)) {
    for (const s of manifest.seats) {
      if (s.image) refs.push(s.image);
      if (s.report) refs.push(s.report);
      if (s.receipt) refs.push(s.receipt);
    }
  }
  if (manifest.collage?.jpg) refs.push(manifest.collage.jpg);
  if (manifest.collage?.png) refs.push(manifest.collage.png);
  if (Array.isArray(manifest.media)) {
    for (const m of manifest.media) {
      if (m.path) refs.push(m.path);
      if (m.poster) refs.push(m.poster);
    }
  }

  for (const ref of refs) {
    if (typeof ref !== "string" || /^https:\/\//i.test(ref)) continue;
    if (ref.startsWith("/__l5e/")) {
      errors.push(`Manifest references disallowed Lovable proxy path: ${ref}`);
      continue;
    }
    const rel = ref.replace(/^\/+/, "");
    const target = path.join(ROOT, "public", rel);
    if (!fs.existsSync(target)) {
      errors.push(`Manifest asset missing on disk: ${ref} (expected public/${rel})`);
    }
  }
}

function main() {
  const { privateReposIndex } = parseArgs(process.argv.slice(2));
  const privateRepos = [
    ...loadPrivateRepos(privateReposIndex),
    ...loadPrivateReposFile(process.env.PRIVATE_REPOS_FILE || ""),
  ];
  const errors = [];
  let filesScanned = 0;

  for (const dir of SCAN_DIRS) {
    const absDir = path.join(ROOT, dir);
    for (const file of walk(absDir)) {
      const ext = path.extname(file).toLowerCase();
      if (!TEXT_EXTS.has(ext)) continue;
      filesScanned++;
      const rel = path.relative(ROOT, file).split(path.sep).join("/");
      const text = fs.readFileSync(file, "utf8");

      for (const { name, re } of SECRET_PATTERNS) {
        re.lastIndex = 0;
        if (re.test(text)) {
          errors.push(`Secret pattern (${name}) detected in ${rel}`);
        }
      }

      if (!LOCAL_PATH_ALLOWLIST.has(rel)) {
        LOCAL_PATH_RE.lastIndex = 0;
        let m;
        let leaked = false;
        while ((m = LOCAL_PATH_RE.exec(text))) {
          const at = m.index + m[0].length - m[1].length;
          const around = text.slice(Math.max(0, at - 48), at + 80);
          const denylist =
            around.includes("/workspace/") &&
            around.includes("/users/") &&
            around.includes("/home/");
          const generatedRoutePath =
            rel.startsWith(".output/") && /filePath:\s*["']\/workspace\//.test(around);
          if (!denylist && !generatedRoutePath) leaked = true;
        }
        if (leaked) {
          errors.push(`Local filesystem path detected in ${rel}`);
        }
      }

      LOVABLE_PROXY_RE.lastIndex = 0;
      if (LOVABLE_PROXY_RE.test(text)) {
        errors.push(`Lovable proxy asset URL (/__l5e/assets-v1/) detected in ${rel}`);
      }

      FORBIDDEN_HOUSE_JARGON_RE.lastIndex = 0;
      const jargon = FORBIDDEN_HOUSE_JARGON_RE.exec(text);
      if (jargon) {
        errors.push(`Disallowed house jargon (${jargon[0]}) detected in ${rel}`);
      }

      if (privateRepos.length > 0) {
        const lower = text.toLowerCase();
        for (const repo of privateRepos) {
          if (containsRepoName(text, repo)) {
            errors.push(`Private repo name leaked in ${rel}`);
          }
        }
      }
    }
  }

  checkManifestAssets(errors);

  if (errors.length > 0) {
    console.error(`prepublish-check FAILED (${errors.length} issue(s)):`);
    for (const err of errors) console.error(`  - ${err}`);
    process.exit(1);
  }

  console.log(
    JSON.stringify({
      ok: true,
      filesScanned,
      privateReposChecked: privateRepos.length,
      scannedDirs: SCAN_DIRS.filter((dir) => fs.existsSync(path.join(ROOT, dir))),
      errors: 0,
    }),
  );
}

main();
