#!/usr/bin/env node
/**
 * Serves the built TanStack Start + Nitro (.output/) bundle locally:
 * - Static files from .output/public/
 * - SSR requests via .output/server/index.mjs fetch handler
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, ".output", "public");
const SERVER_ENTRY = path.join(ROOT, ".output", "server", "index.mjs");
const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || "127.0.0.1";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

if (!fs.existsSync(SERVER_ENTRY)) {
  console.error("Missing .output/server/index.mjs — run `npm run build` first.");
  process.exit(1);
}

const workerMod = await import(pathToFileURL(SERVER_ENTRY).href);
const worker = workerMod.default ?? workerMod;
if (typeof worker?.fetch !== "function") {
  console.error("Built server entry does not export a fetch(request) handler.");
  process.exit(1);
}

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || "/", `http://${req.headers.host || `${HOST}:${PORT}`}`);
    const decodedPath = decodeURIComponent(reqUrl.pathname);

    if (req.method === "GET" || req.method === "HEAD") {
      const candidate = path.resolve(PUBLIC_DIR, "." + decodedPath);
      if (
        (candidate === PUBLIC_DIR || candidate.startsWith(PUBLIC_DIR + path.sep)) &&
        fs.existsSync(candidate) &&
        fs.statSync(candidate).isFile()
      ) {
        const ext = path.extname(candidate).toLowerCase();
        res.writeHead(200, { "content-type": MIME_TYPES[ext] || "application/octet-stream" });
        if (req.method === "HEAD") {
          res.end();
          return;
        }
        fs.createReadStream(candidate).pipe(res);
        return;
      }
    }

    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (Array.isArray(v)) {
        for (const item of v) headers.append(k, item);
      } else if (typeof v === "string") {
        headers.set(k, v);
      }
    }

    const hasBody = req.method !== "GET" && req.method !== "HEAD";
    const body = hasBody
      ? await new Promise((resolve, reject) => {
          const chunks = [];
          req.on("data", (c) => chunks.push(c));
          req.on("end", () => resolve(Buffer.concat(chunks)));
          req.on("error", reject);
        })
      : undefined;

    const webReq = new Request(reqUrl.toString(), {
      method: req.method,
      headers,
      body,
    });

    const webRes = await worker.fetch(webReq, {}, { waitUntil() {}, passThroughOnException() {} });
    const outHeaders = {};
    webRes.headers.forEach((value, key) => {
      outHeaders[key] = value;
    });
    res.writeHead(webRes.status, outHeaders);
    const buf = Buffer.from(await webRes.arrayBuffer());
    res.end(buf);
  } catch (err) {
    console.error(err);
    res.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
    res.end("Internal Server Error");
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Preview server listening at http://${HOST}:${PORT}`);
});
