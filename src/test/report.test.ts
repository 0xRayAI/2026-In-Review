import { describe, expect, it } from "vitest";
import { adaptManifest, safePath, type Manifest } from "@/lib/adaptManifest";
import { filterArc, normalizeSearchParams } from "@/lib/report";

const base: Manifest = {
  seats: [],
  collage: null,
  media: [],
  fleets_present: ["blaze-sc"],
  missing_fleets: ["xray-ai", "arch1"],
  bundle_root: null,
  builderCodeHash: null,
};

describe("Report rules", () => {
  it("keeps editorial highlights, lessons, and fallback portraits on partial drops", () => {
    const result = adaptManifest({
      ...base,
      seats: [
        {
          id: "blaze-sc:bity",
          fleetId: "blaze-sc",
          slug: "bity",
          image: "assets/portraits/bity.png",
        },
      ],
    });
    expect(result.fleets["blaze-sc"]?.find((s) => s.id === "blaze-sc:bity")).toMatchObject({
      portrait: "/assets/portraits/bity.png",
      lesson: "Coordinate specialists instead of soloing every lane.",
    });
    // Omitted Blaze SC seats must preserve their editorial local portraits
    expect(result.fleets["blaze-sc"]?.find((s) => s.id === "blaze-sc:forge")).toMatchObject({
      portrait: "/assets/portraits/forge.png",
    });
    expect(result.fleets["blaze-sc"]).toHaveLength(15);
  });

  it("groups incoming seats by fleet and preserves supplied status and hashes", () => {
    const result = adaptManifest({
      ...base,
      seats: [{ id: "arch1:a", fleetId: "arch1", slug: "a" }],
      fleets_present: ["blaze-sc", "arch1"],
      missing_fleets: ["xray-ai"],
      bundle_root: "receipt-root",
      builderCodeHash: "code-hash",
    });
    expect(result.fleets["arch1"]).toHaveLength(1);
    expect(result.missing_fleets).toEqual(["xray-ai"]);
    expect(result.bundle_root).toBe("receipt-root");
    expect(result.builderCodeHash).toBe("code-hash");
  });

  it("retains natural collage dimensions instead of cropping multi-fleet grids", () => {
    expect(
      adaptManifest({
        ...base,
        collage: { jpg: "/assets/collage.jpg", dimensions: { width: 1600, height: 2500 } },
      }).collage,
    ).toEqual({ src: "/assets/collage.jpg", width: 1600, height: 2500 });
  });

  it("separates recap art from playable video and sanitizes video posters", () => {
    const result = adaptManifest({
      ...base,
      media: [
        { kind: "image", path: "/art.png" },
        { kind: "video", path: "/recap.mp4", poster: "/poster.jpg" },
        { kind: "video", path: "/recap2.mp4", poster: "javascript:alert(1)" },
      ],
    });
    expect(result.doodle_images.map((m) => m.path)).toEqual(["/art.png"]);
    expect(result.video_clips).toEqual([
      expect.objectContaining({ path: "/recap.mp4", poster: "/poster.jpg" }),
      expect.objectContaining({ path: "/recap2.mp4", poster: undefined }),
    ]);
  });

  it("filters the 18 events into 8 pinnacles and 10 failures and pivots", () => {
    expect(filterArc("all", "")).toHaveLength(18);
    expect(filterArc("pinnacle", "")).toHaveLength(8);
    expect(filterArc("failure", "")).toHaveLength(10);
    expect(filterArc("failure", "MERKLE")).toHaveLength(1);
  });

  it("handles numeric search queries like /?q=2026 without crashing", () => {
    expect(normalizeSearchParams({ q: 2026, arc: "all", metric: "unique_commits" })).toEqual({
      q: "2026",
      arc: "all",
      metric: "unique_commits",
    });
    expect(() => filterArc("all", 2026 as unknown as string)).not.toThrow();
    expect(filterArc("all", 2026 as unknown as string)).toEqual(filterArc("all", "2026"));
  });

  it("rejects active URLs, traversal paths, control chars, and local filesystem paths", () => {
    expect(safePath("javascript:alert(1)")).toBe("");
    expect(safePath("data:text/html,<script>alert(1)</script>")).toBe("");
    expect(safePath("//unknown.example/a")).toBe("");
    expect(safePath("../private")).toBe("");
    expect(safePath("/assets/../private")).toBe("");
    expect(safePath("/workspace/reports/eoy-2026/images/forge.png")).toBe("");
    expect(safePath("/Users/blaze/secret.png")).toBe("");
    expect(safePath("/home/box/.env")).toBe("");
    expect(safePath("assets/foo\nbar.png")).toBe("");
    expect(safePath("https://github.com/0xRayAI/xray")).toBe("https://github.com/0xRayAI/xray");
    expect(safePath("/assets/portraits/forge.png")).toBe("/assets/portraits/forge.png");
  });

  it("adapts a full Wave-1 amalgamation manifest with multi-fleet colliding slugs, media, and hashes", () => {
    const wave1Fixture = {
      title: "Blaze 2026 Multi-Fleet Amalgamation",
      generatedAt: "2026-12-31T10:15:00.000Z",
      dedupeMode: "badge",
      builderCodeHash: "aaaa1111bbbb2222cccc3333dddd4444eeee5555ffff66667777888899990000",
      bundle_root: "9999888877776666555544443333222211110000aaaabbbbccccddddeeeeffff",
      fleets_present: ["blaze-sc", "xray-ai", "arch1"],
      missing_fleets: [],
      seats: [
        {
          id: "blaze-sc:forge",
          fleetId: "blaze-sc",
          slug: "forge",
          image: "/amalgamation/portraits/blaze-sc/forge.png",
          report: "/amalgamation/reports/blaze-sc/forge.md",
          receipt: "/amalgamation/receipts/blaze-sc/forge.json",
          itemHash: "1111itemhash",
          artifactHash: "1111artifacthash",
          builderCodeHash: "aaaa1111",
        },
        {
          id: "xray-ai:forge",
          fleetId: "xray-ai",
          slug: "forge",
          image: "/amalgamation/portraits/xray-ai/forge.png",
          report: "/amalgamation/reports/xray-ai/forge.md",
          receipt: "/amalgamation/receipts/xray-ai/forge.json",
          itemHash: "2222itemhash",
          artifactHash: "2222artifacthash",
          builderCodeHash: "aaaa1111",
        },
        {
          id: "arch1:arch1",
          fleetId: "arch1",
          slug: "arch1",
          image: "/amalgamation/portraits/arch1/arch1.png",
          report: "/amalgamation/reports/arch1/arch1.md",
          itemHash: "3333itemhash",
          artifactHash: "3333artifacthash",
        },
      ],
      collage: {
        jpg: "/amalgamation/collage/amalgamation-collage.jpg",
        dimensions: [3200, 2400] as [number, number],
      },
      media: [
        {
          kind: "doodle",
          path: "/amalgamation/media/doodle-2026.png",
          alt: "Doodle celebration",
          caption: "2026 fleet toast",
        },
        {
          kind: "video",
          path: "/amalgamation/media/fleet-recap-2026.mp4",
          poster: "/amalgamation/media/fleet-recap-poster.jpg",
          caption: "2026 year-in-review film",
        },
      ],
    };

    const adapted = adaptManifest(wave1Fixture);
    expect(adapted.fleets_present).toEqual(["blaze-sc", "xray-ai", "arch1"]);
    expect(adapted.missing_fleets).toEqual([]);
    expect(adapted.bundle_root).toBe(wave1Fixture.bundle_root);
    expect(adapted.builderCodeHash).toBe(wave1Fixture.builderCodeHash);

    // Colliding slug "forge" stays distinct across blaze-sc and xray-ai
    const blazeForge = adapted.fleets["blaze-sc"]?.find((s) => s.id === "blaze-sc:forge");
    const xrayForge = adapted.fleets["xray-ai"]?.find((s) => s.id === "xray-ai:forge");
    expect(blazeForge).toMatchObject({
      id: "blaze-sc:forge",
      name: "Forge",
      portrait: "/amalgamation/portraits/blaze-sc/forge.png",
      itemHash: "1111itemhash",
      artifactHash: "1111artifacthash",
    });
    expect(xrayForge).toMatchObject({
      id: "xray-ai:forge",
      name: "forge",
      portrait: "/amalgamation/portraits/xray-ai/forge.png",
      itemHash: "2222itemhash",
      artifactHash: "2222artifacthash",
    });
    expect(adapted.fleets["arch1"]).toHaveLength(1);
    expect(adapted.collage).toEqual({
      src: "/amalgamation/collage/amalgamation-collage.jpg",
      width: 3200,
      height: 2400,
    });
    expect(adapted.doodle_images).toHaveLength(1);
    expect(adapted.video_clips).toHaveLength(1);
    expect(adapted.video_clips[0]?.poster).toBe("/amalgamation/media/fleet-recap-poster.jpg");
  });

  it("falls back safely when given a malformed manifest", () => {
    const adapted = adaptManifest({ seats: "not-an-array", collage: 123 });
    expect(adapted.fleets["blaze-sc"]).toHaveLength(15);
    expect(adapted.fleets["blaze-sc"]?.[0]?.portrait).toBe("/assets/portraits/bity.png");
    expect(adapted.collage).toBeNull();
  });
});
