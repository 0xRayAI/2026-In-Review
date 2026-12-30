import { describe, expect, it } from "vitest";
import { adaptManifest, safePath, type Manifest } from "@/lib/adaptManifest";
import { filterArc } from "@/lib/report";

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
  it("keeps editorial highlights and lessons when a fleet drop adds media", () => {
    const result = adaptManifest({
      ...base,
      seats: [{ id: "blaze-sc:bity", fleetId: "blaze-sc", slug: "bity", image: "assets/bity.png" }],
    });
    expect(result.fleets["blaze-sc"]?.find((s) => s.id === "blaze-sc:bity")).toMatchObject({
      portrait: "/assets/bity.png",
      lesson: "Coordinate specialists instead of soloing every lane.",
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
  it("separates recap art from playable video", () => {
    const result = adaptManifest({
      ...base,
      media: [
        { kind: "image", path: "/art.png" },
        { kind: "video", path: "/recap.mp4" },
      ],
    });
    expect(result.doodle_images.map((m) => m.path)).toEqual(["/art.png"]);
    expect(result.video_clips.map((m) => m.path)).toEqual(["/recap.mp4"]);
  });
  it("filters the 18 events into 8 pinnacles and 10 failures and pivots", () => {
    expect(filterArc("all", "")).toHaveLength(18);
    expect(filterArc("pinnacle", "")).toHaveLength(8);
    expect(filterArc("failure", "")).toHaveLength(10);
    expect(filterArc("failure", "MERKLE")).toHaveLength(1);
  });
  it("rejects active URLs and traversal paths", () => {
    expect(safePath("javascript:alert(1)")).toBe("");
    expect(safePath("//unknown.example/a")).toBe("");
    expect(safePath("../private")).toBe("");
    expect(safePath("/assets/../private")).toBe("");
    expect(safePath("https://github.com/0xRayAI/xray")).toBe("https://github.com/0xRayAI/xray");
  });
});
