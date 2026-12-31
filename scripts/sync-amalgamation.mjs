#!/usr/bin/env node
/**
 * Syncs an 0xRayAI/xray Amalgamation Wave-1 output directory into this app's public/ directory.
 *
 * Usage:
 *   node scripts/sync-amalgamation.mjs --manifest <path/to/amalgamation-manifest.json> [--root <source-root>] [--out public] [--assets-prefix amalgamation]
 */
import fs from "node:fs";
import path from "node:path";

function parseArgs(argv) {
  const args = { manifest: "", root: "", out: "public", assetsPrefix: "amalgamation" };
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    const next = argv[i + 1];
    if (flag === "--manifest" && next) {
      args.manifest = next;
      i++;
    } else if (flag === "--root" && next) {
      args.root = next;
      i++;
    } else if (flag === "--out" && next) {
      args.out = next;
      i++;
    } else if (flag === "--assets-prefix" && next) {
      args.assetsPrefix = next.replace(/^\/+|\/+$/g, "");
      i++;
    } else if (flag === "-h" || flag === "--help") {
      console.log(
        "Usage: node scripts/sync-amalgamation.mjs --manifest <manifest.json> [--root <dir>] [--out public] [--assets-prefix amalgamation]",
      );
      process.exit(0);
    }
  }
  if (!args.manifest) {
    console.error("Error: --manifest <path> is required.");
    process.exit(1);
  }
  return args;
}

function isRemoteHttps(value) {
  return typeof value === "string" && /^https:\/\//i.test(value.trim());
}

function resolveInsideRoot(relOrPath, rootReal, manifestDirReal) {
  if (!relOrPath || typeof relOrPath !== "string") return null;
  if (relOrPath.includes("\0") || relOrPath.split(/[\\/]/).includes("..")) {
    throw new Error(`Refusing path with traversal or control bytes: ${relOrPath}`);
  }
  const candidates = path.isAbsolute(relOrPath)
    ? [relOrPath]
    : [path.resolve(rootReal, relOrPath), path.resolve(manifestDirReal, relOrPath)];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      const real = fs.realpathSync(candidate);
      const allowedRoots = [rootReal, manifestDirReal];
      const within = allowedRoots.some((base) => real === base || real.startsWith(base + path.sep));
      if (!within) {
        throw new Error(`Refusing file outside allowed root: ${relOrPath} -> ${real}`);
      }
      return real;
    }
  }
  throw new Error(`Missing referenced asset: ${relOrPath}`);
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const manifestPath = path.resolve(args.manifest);
  if (!fs.existsSync(manifestPath)) {
    console.error(`Error: manifest not found at ${manifestPath}`);
    process.exit(1);
  }

  const manifestDirReal = fs.realpathSync(path.dirname(manifestPath));
  const rootReal = args.root ? fs.realpathSync(path.resolve(args.root)) : manifestDirReal;
  const outDir = path.resolve(args.out);
  const assetsRoot = path.join(outDir, args.assetsPrefix);

  const raw = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const copied = new Map();

  function stageAsset(ref, destSubdir, preferredName) {
    if (!ref || typeof ref !== "string") return undefined;
    if (isRemoteHttps(ref)) return ref;

    const srcReal = resolveInsideRoot(ref, rootReal, manifestDirReal);
    const cacheKey = `${srcReal}::${destSubdir}::${preferredName || ""}`;
    if (copied.has(cacheKey)) return copied.get(cacheKey);

    const fileName = preferredName || path.basename(srcReal);
    const destDir = path.join(assetsRoot, destSubdir);
    fs.mkdirSync(destDir, { recursive: true });
    const destPath = path.join(destDir, fileName);
    fs.copyFileSync(srcReal, destPath);

    const webPath = `/${[args.assetsPrefix, destSubdir, fileName].filter(Boolean).join("/")}`;
    copied.set(cacheKey, webPath);
    return webPath;
  }

  const seats = Array.isArray(raw.seats)
    ? raw.seats.map((seat) => {
        const fleetDir = String(seat.fleetId || "unknown").replace(/[^a-zA-Z0-9._-]/g, "-");
        const slugSafe = String(seat.slug || "seat").replace(/[^a-zA-Z0-9._-]/g, "-");
        const image = seat.image
          ? stageAsset(
              seat.image,
              path.posix.join("portraits", fleetDir),
              `${slugSafe}${path.extname(seat.image) || ".png"}`,
            )
          : undefined;
        const report = seat.report
          ? stageAsset(
              seat.report,
              path.posix.join("reports", fleetDir),
              `${slugSafe}${path.extname(seat.report) || ".md"}`,
            )
          : undefined;
        const receipt = seat.receipt
          ? stageAsset(
              seat.receipt,
              path.posix.join("receipts", fleetDir),
              `${slugSafe}${path.extname(seat.receipt) || ".json"}`,
            )
          : undefined;
        return {
          ...seat,
          ...(image ? { image } : {}),
          ...(report ? { report } : {}),
          ...(receipt ? { receipt } : {}),
        };
      })
    : [];

  let collage = null;
  if (raw.collage && typeof raw.collage === "object") {
    const jpg = raw.collage.jpg
      ? stageAsset(raw.collage.jpg, "collage", path.basename(raw.collage.jpg))
      : undefined;
    const png = raw.collage.png
      ? stageAsset(raw.collage.png, "collage", path.basename(raw.collage.png))
      : undefined;
    collage = {
      ...raw.collage,
      ...(jpg ? { jpg } : {}),
      ...(png ? { png } : {}),
    };
  }

  const media = Array.isArray(raw.media)
    ? raw.media.map((item) => {
        const stagedPath = item.path
          ? stageAsset(item.path, "media", path.basename(item.path))
          : "";
        const poster = item.poster
          ? stageAsset(item.poster, "media", path.basename(item.poster))
          : undefined;
        return {
          ...item,
          path: stagedPath,
          ...(poster ? { poster } : {}),
        };
      })
    : [];

  const synced = {
    ...raw,
    seats,
    collage,
    media,
    fleets_present: Array.isArray(raw.fleets_present) ? raw.fleets_present : ["blaze-sc"],
    missing_fleets: Array.isArray(raw.missing_fleets) ? raw.missing_fleets : [],
    bundle_root: raw.bundle_root ?? null,
    builderCodeHash: raw.builderCodeHash ?? null,
  };

  fs.mkdirSync(outDir, { recursive: true });
  const outManifest = path.join(outDir, "amalgamation-manifest.json");
  fs.writeFileSync(outManifest, JSON.stringify(synced, null, 2) + "\n");

  console.log(
    JSON.stringify(
      {
        ok: true,
        manifest: outManifest,
        seats: seats.length,
        media: media.length,
        filesCopied: copied.size,
        bundle_root: synced.bundle_root,
        builderCodeHash: synced.builderCodeHash,
      },
      null,
      2,
    ),
  );
}

main();
