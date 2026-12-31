#!/usr/bin/env node
// Build a static export for https://0xray.dev/2026/ without changing the default Worker build.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const intermediate = path.join(root, ".static-build");
const destination = path.join(root, "dist-static");

try {
  fs.rmSync(intermediate, { recursive: true, force: true });
  fs.rmSync(destination, { recursive: true, force: true });
  const result = spawnSync(
    process.execPath,
    [path.join(root, "node_modules", "vite", "bin", "vite.js"), "build"],
    {
      cwd: root,
      stdio: "inherit",
      env: { ...process.env, STATIC_EXPORT: "1" },
    },
  );
  if (result.error) throw result.error;
  if (result.status !== 0)
    throw new Error("Static export build failed with exit code " + result.status);

  const mod = await import(pathToFileURL(path.join(intermediate, "server", "index.mjs")).href);
  const worker = mod.default ?? mod;
  fs.cpSync(path.join(intermediate, "public"), destination, { recursive: true });

  const url = "http://localhost/2026/";
  const response = await worker.fetch(new Request(url), {}, { waitUntil() {} });
  const html = await response.text();
  if (response.status !== 200 || !html.includes("<main")) {
    throw new Error("Prerendering " + url + " failed with HTTP " + response.status);
  }
  fs.writeFileSync(path.join(destination, "index.html"), html);
  console.log("Prerendered /2026/ -> dist-static/index.html");

  const manifestPath = path.join(destination, "amalgamation-manifest.json");
  const prefix = (value) => {
    if (Array.isArray(value)) return value.map(prefix);
    if (value && typeof value === "object") {
      return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, prefix(item)]));
    }
    if (typeof value === "string" && /^\/(assets|amalgamation)\//.test(value)) {
      return "/2026" + value;
    }
    return value;
  };
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  fs.writeFileSync(manifestPath, JSON.stringify(prefix(manifest), null, 2) + "\n");
} catch (error) {
  console.error(error);
  process.exitCode = 1;
}

process.exit(process.exitCode ?? 0);
