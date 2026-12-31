import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import rawManifest from "../../public/amalgamation-manifest.json";
import { eoy2026 } from "@/data/eoy2026";

const PUBLIC_DIR = path.resolve(process.cwd(), "public");

function collectLocalAssetPaths(): string[] {
  const paths = new Set<string>();

  for (const seat of rawManifest.seats) {
    if (seat.image && !/^https:\/\//i.test(seat.image)) paths.add(seat.image);
  }
  if (rawManifest.collage?.jpg && !/^https:\/\//i.test(rawManifest.collage.jpg)) {
    paths.add(rawManifest.collage.jpg);
  }
  for (const seat of eoy2026.fleets["blaze-sc"]) {
    if (seat.portrait && !/^https:\/\//i.test(seat.portrait)) paths.add(seat.portrait);
  }
  if (eoy2026.media_slots.collage && !/^https:\/\//i.test(eoy2026.media_slots.collage)) {
    paths.add(eoy2026.media_slots.collage);
  }

  return [...paths];
}

describe("Self-hosted public assets", () => {
  it("contains zero Lovable /__l5e/ proxy paths and every referenced asset exists under public/", () => {
    const assetPaths = collectLocalAssetPaths();
    expect(assetPaths.length).toBeGreaterThanOrEqual(16);

    for (const assetPath of assetPaths) {
      expect(assetPath).not.toContain("/__l5e/");
      expect(assetPath.startsWith("/assets/")).toBe(true);
      const diskPath = path.join(PUBLIC_DIR, assetPath.replace(/^\/+/, ""));
      expect(fs.existsSync(diskPath), `Missing self-hosted asset on disk: ${assetPath}`).toBe(true);
      expect(fs.statSync(diskPath).size, `Empty self-hosted asset: ${assetPath}`).toBeGreaterThan(
        0,
      );
    }
  });
});
