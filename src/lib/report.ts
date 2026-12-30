import { eoy2026 } from "@/data/eoy2026";

export function filterArc(kind: string, query: string) {
  return eoy2026.arc_nodes.filter(
    (n) =>
      (kind === "all" || n.kind === kind) &&
      `${n.title} ${n.detail} ${n.tag} ${n.receipt_label}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
}
export const formatNumber = (n: number) => n.toLocaleString("en-US");
export const shortDate = (date: string) =>
  new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    timeZone: "America/Chicago",
  }).format(new Date(`${date}T12:00:00-06:00`));
