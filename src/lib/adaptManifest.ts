import { z } from "zod";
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
  itemHash?: string;
  artifactHash?: string;
  builderCodeHash?: string;
};

const manifestSeatSchema = z.object({
  id: z.string().min(1),
  fleetId: z.string().min(1),
  slug: z.string().min(1),
  image: z.string().optional(),
  report: z.string().optional(),
  receipt: z.string().optional(),
  imageSha256: z.string().optional(),
  reportSha256: z.string().optional(),
  itemHash: z.string().optional(),
  artifactHash: z.string().optional(),
  builderCodeHash: z.string().optional(),
});

const collageDimensionsSchema = z.union([
  z.object({ width: z.number(), height: z.number() }),
  z.tuple([z.number(), z.number()]),
]);

const manifestCollageSchema = z
  .object({
    jpg: z.string(),
    dimensions: collageDimensionsSchema,
  })
  .nullable()
  .optional();

const manifestMediaSchema = z.object({
  kind: z.string(),
  path: z.string(),
  sha256: z.string().optional(),
  bytes: z.number().optional(),
  alt: z.string().optional(),
  caption: z.string().optional(),
  poster: z.string().optional(),
});

export const manifestSchema = z.object({
  seats: z.array(manifestSeatSchema).default([]),
  collage: manifestCollageSchema.default(null),
  media: z.array(manifestMediaSchema).default([]),
  fleets_present: z.array(z.string()).default(["blaze-sc"]),
  missing_fleets: z.array(z.string()).default(["xray-ai", "arch1"]),
  bundle_root: z.string().nullable().default(null),
  builderCodeHash: z.string().nullable().default(null),
});

export type Manifest = z.input<typeof manifestSchema>;

const FORBIDDEN_LOCAL_PREFIXES = [
  "/workspace/",
  "/users/",
  "/home/",
  "/tmp/",
  "/var/",
  "/etc/",
  "/private/",
];

function hasControlOrBackslash(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f || code === 0x5c) {
      return true;
    }
  }
  return false;
}

// Only public HTTPS links and safe web-relative local media paths can be rendered by the report.
export function safePath(path: string | undefined): string {
  if (!path || typeof path !== "string") return "";
  const trimmed = path.trim();
  if (!trimmed || trimmed.startsWith("//") || hasControlOrBackslash(trimmed)) return "";
  if (trimmed.split("/").includes("..")) return "";
  if (/^[a-z]:/i.test(trimmed)) return "";

  const lower = trimmed.toLowerCase();
  if (FORBIDDEN_LOCAL_PREFIXES.some((prefix) => lower.startsWith(prefix))) return "";

  if (trimmed.startsWith("/")) return trimmed;
  if (/^https:\/\//i.test(trimmed)) return trimmed;
  if (!/^[a-z][a-z\d+.-]*:/i.test(trimmed)) {
    const normalized = `/${trimmed}`;
    const normalizedLower = normalized.toLowerCase();
    if (FORBIDDEN_LOCAL_PREFIXES.some((prefix) => normalizedLower.startsWith(prefix))) return "";
    return normalized;
  }
  return "";
}

const FALLBACK_MANIFEST = manifestSchema.parse({});

export function adaptManifest(rawManifest: unknown) {
  const parsed = manifestSchema.safeParse(rawManifest);
  const manifest = parsed.success ? parsed.data : FALLBACK_MANIFEST;

  const fleets: Record<string, Seat[]> = {
    "blaze-sc": eoy2026.fleets["blaze-sc"].map((s) => ({
      ...s,
      portrait: safePath(s.portrait),
    })),
    "xray-ai": [],
    arch1: [],
  };

  for (const seat of manifest.seats) {
    const group = fleets[seat.fleetId] ?? (fleets[seat.fleetId] = []);
    const editorial = group.find((s) => s.id === seat.id);
    const portrait = safePath(seat.image) || editorial?.portrait || "";
    const report = safePath(seat.report);
    const receipt = safePath(seat.receipt);

    const merged: Seat = {
      id: seat.id,
      name: editorial?.name ?? seat.slug,
      group: editorial?.group ?? "other",
      role: editorial?.role ?? "Fleet seat",
      highlight: editorial?.highlight ?? "Member report available with this fleet drop.",
      lesson: editorial?.lesson ?? "Editorial recap not supplied.",
      portrait,
      ...(report ? { report } : {}),
      ...(receipt ? { receipt } : {}),
      ...(seat.imageSha256 ? { imageSha256: seat.imageSha256 } : {}),
      ...(seat.reportSha256 ? { reportSha256: seat.reportSha256 } : {}),
      ...(seat.itemHash ? { itemHash: seat.itemHash } : {}),
      ...(seat.artifactHash ? { artifactHash: seat.artifactHash } : {}),
      ...(seat.builderCodeHash ? { builderCodeHash: seat.builderCodeHash } : {}),
    };
    const index = group.findIndex((s) => s.id === seat.id);
    if (index >= 0) group[index] = merged;
    else group.push(merged);
  }

  const d = manifest.collage?.dimensions;
  const width = Array.isArray(d) ? d[0] : d?.width;
  const height = Array.isArray(d) ? d[1] : d?.height;
  const collageSrc = manifest.collage ? safePath(manifest.collage.jpg) : "";

  return {
    fleets,
    collage:
      manifest.collage && collageSrc && width && height && width > 0 && height > 0
        ? { src: collageSrc, width, height }
        : null,
    doodle_images: manifest.media
      .filter(
        (m) =>
          ["image", "png", "doodle", "doodle_image"].includes(m.kind) ||
          /\.(png|jpe?g|webp)$/i.test(m.path),
      )
      .map((m) => ({ ...m, path: safePath(m.path) }))
      .filter((m) => Boolean(m.path)),
    video_clips: manifest.media
      .filter((m) => ["video", "mp4", "video_clip"].includes(m.kind) || /\.mp4$/i.test(m.path))
      .map((m) => {
        const poster = safePath(m.poster);
        return {
          ...m,
          path: safePath(m.path),
          ...(poster ? { poster } : { poster: undefined }),
        };
      })
      .filter((m) => Boolean(m.path)),
    fleets_present: manifest.fleets_present,
    missing_fleets: manifest.missing_fleets,
    bundle_root: manifest.bundle_root,
    builderCodeHash: manifest.builderCodeHash,
  };
}
