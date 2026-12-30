import { eoy2026 } from "@/data/eoy2026";

export type Seat = {
  id: string;
  name: string;
  group: string;
  role: string;
  highlight: string;
  lesson: string;
  portrait: string;
  report?: string;
  receipt?: string;
  imageSha256?: string;
  reportSha256?: string;
};
export type Manifest = {
  seats: {
    id: string;
    fleetId: string;
    slug: string;
    image?: string;
    report?: string;
    receipt?: string;
    imageSha256?: string;
    reportSha256?: string;
  }[];
  collage: { jpg: string; dimensions: { width: number; height: number } | [number, number] } | null;
  media: {
    kind: string;
    path: string;
    sha256?: string;
    bytes?: number;
    alt?: string;
    caption?: string;
    poster?: string;
  }[];
  fleets_present: string[];
  missing_fleets: string[];
  bundle_root: string | null;
  builderCodeHash: string | null;
};

// Only public HTTPS links and local media paths can be rendered by the report.
export function safePath(path: string | undefined): string {
  if (!path || path.startsWith("//") || /[\\\u0000-\u001f]/.test(path)) return "";
  if (path.split("/").includes("..")) return "";
  if (path.startsWith("/")) return path;
  if (/^https:\/\//i.test(path)) return path;
  if (!/^[a-z][a-z\d+.-]*:/i.test(path) && !path.split("/").includes("..")) return `/${path}`;
  return "";
}

export function adaptManifest(manifest: Manifest) {
  const fleets: Record<string, Seat[]> = {
    "blaze-sc": eoy2026.fleets["blaze-sc"].map((s) => ({ ...s, portrait: "" })),
    "xray-ai": [],
    arch1: [],
  };
  for (const seat of manifest.seats) {
    const group = fleets[seat.fleetId] ?? (fleets[seat.fleetId] = []);
    const editorial = group.find((s) => s.id === seat.id);
    const merged: Seat = {
      id: seat.id,
      name: editorial?.name ?? seat.slug,
      group: editorial?.group ?? "other",
      role: editorial?.role ?? "Fleet seat",
      highlight: editorial?.highlight ?? "Member report available with this fleet drop.",
      lesson: editorial?.lesson ?? "Editorial recap not supplied.",
      portrait: safePath(seat.image),
      ...(seat.report ? { report: safePath(seat.report) } : {}),
      ...(seat.receipt ? { receipt: safePath(seat.receipt) } : {}),
      ...(seat.imageSha256 ? { imageSha256: seat.imageSha256 } : {}),
      ...(seat.reportSha256 ? { reportSha256: seat.reportSha256 } : {}),
    };
    const index = group.findIndex((s) => s.id === seat.id);
    if (index >= 0) group[index] = merged;
    else group.push(merged);
  }
  const d = manifest.collage?.dimensions;
  const width = Array.isArray(d) ? d[0] : d?.width;
  const height = Array.isArray(d) ? d[1] : d?.height;
  return {
    fleets,
    collage:
      manifest.collage && width && height && width > 0 && height > 0
        ? { src: safePath(manifest.collage.jpg), width, height }
        : null,
    doodle_images: manifest.media
      .filter(
        (m) =>
          ["image", "png", "doodle", "doodle_image"].includes(m.kind) ||
          /\.(png|jpe?g|webp)$/i.test(m.path),
      )
      .map((m) => ({ ...m, path: safePath(m.path) })),
    video_clips: manifest.media
      .filter((m) => ["video", "mp4", "video_clip"].includes(m.kind) || /\.mp4$/i.test(m.path))
      .map((m) => ({ ...m, path: safePath(m.path) })),
    fleets_present: manifest.fleets_present,
    missing_fleets: manifest.missing_fleets,
    bundle_root: manifest.bundle_root,
    builderCodeHash: manifest.builderCodeHash,
  };
}
