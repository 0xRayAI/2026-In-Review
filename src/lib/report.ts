import { eoy2026 } from "@/data/eoy2026";

export type SearchState = {
  metric?: string;
  arc?: string;
  q?: string;
  account?: string;
  fleet?: string;
  group?: string;
};

const SEARCH_KEYS: (keyof SearchState)[] = ["metric", "arc", "q", "account", "fleet", "group"];

export function normalizeSearchParams(raw: Record<string, unknown>): SearchState {
  const out: SearchState = {};
  for (const key of SEARCH_KEYS) {
    const value = raw[key];
    if (typeof value === "string" && value.length > 0) {
      out[key] = value;
    } else if (typeof value === "number" && Number.isFinite(value)) {
      out[key] = String(value);
    } else if (typeof value === "boolean") {
      out[key] = String(value);
    }
  }
  return out;
}

export function filterArc(kind: string, query: unknown) {
  const normalizedKind = String(kind ?? "all");
  const normalizedQuery = String(query ?? "")
    .trim()
    .toLowerCase();
  return eoy2026.arc_nodes.filter(
    (n) =>
      (normalizedKind === "all" || n.kind === normalizedKind) &&
      `${n.title} ${n.detail} ${n.tag} ${n.receipt_label}`.toLowerCase().includes(normalizedQuery),
  );
}

export const formatNumber = (n: number) => n.toLocaleString("en-US");

export const shortDate = (date: string) =>
  new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    timeZone: "America/Chicago",
  }).format(new Date(`${date}T12:00:00-06:00`));
