// Prefix root-relative public files when the site is exported under a subpath.
export function publicAsset(path: string): string {
  const base = import.meta.env.BASE_URL || "/";
  if (base === "/" || !path.startsWith("/") || path.startsWith("//")) return path;
  return base.replace(/\/$/, "") + path;
}
