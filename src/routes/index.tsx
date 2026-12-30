import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  ArrowDown,
  ArrowRight,
  CheckCheck,
  CircleDot,
  Code2,
  GitCommitHorizontal,
  GitPullRequest,
  Layers3,
  Radio,
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trophy,
  Users,
  Image as ImageIcon,
  Play,
  Maximize2,
  Github,
  X,
  Menu,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceDot,
} from "recharts";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { eoy2026 as data } from "@/data/eoy2026";
import rawManifest from "../../public/amalgamation-manifest.json";
import { adaptManifest, type Manifest, type Seat } from "@/lib/adaptManifest";
import { filterArc, formatNumber, shortDate } from "@/lib/report";

type SearchState = {
  metric?: string;
  arc?: string;
  q?: string;
  account?: string;
  fleet?: string;
  group?: string;
};
export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): SearchState =>
    Object.fromEntries(
      ["metric", "arc", "q", "account", "fleet", "group"].flatMap((k) =>
        typeof s[k] === "string" && s[k] ? [[k, s[k]]] : [],
      ),
    ),
  head: () => ({
    meta: [
      { title: "Blaze — 2026 Year in Review & Fleet Amalgamation" },
      {
        name: "description",
        content:
          "From single CLI agents to verified autonomous fleets. Explore Blaze’s 2026 shipping velocity, pivotal lessons, public receipts, and multi-fleet year in review.",
      },
      { property: "og:title", content: "Blaze — 2026 Year in Review" },
      {
        property: "og:description",
        content:
          "9,172 unique commits. 1,269 merged PRs. One year of building verified autonomous fleets.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Report,
});

const fleetData = adaptManifest(rawManifest as Manifest);
const nav = [
  ["overview", "Overview"],
  ["landscape", "AI Landscape"],
  ["velocity", "Velocity"],
  ["arc", "Arc Graph"],
  ["pinnacles", "Pinnacles"],
  ["x-footprint", "X Footprint"],
  ["fleet", "Fleet Collage"],
];
const metrics = [
  { key: "unique_commits", label: "Unique commits", total: 9172 },
  { key: "merged_prs", label: "Merged PRs", total: 1269 },
  { key: "releases", label: "Releases", total: 90 },
];
const fleetNames: Record<string, string> = {
  "blaze-sc": "Blaze SC Fleet",
  "xray-ai": "0xRayAI Fleet",
  arch1: "Arch1 Local",
};

function Receipt({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="receipt" href={href} target="_blank" rel="noreferrer">
      {children}
      <ArrowUpRight size={13} />
    </a>
  );
}
function SectionTitle({
  number,
  label,
  title,
  text,
  right,
}: {
  number: string;
  label: string;
  title: string;
  text: string;
  right?: ReactNode;
}) {
  return (
    <div className="section-heading">
      <div>
        <div className="eyebrow">
          <span>{number}</span> / {label}
        </div>
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
      {right}
    </div>
  );
}
function Pills({
  label,
  items,
  value,
  change,
}: {
  label: string;
  items: { key: string; label: string }[];
  value: string;
  change: (value: string) => void;
}) {
  return (
    <div className="pills" role="group" aria-label={label}>
      {items.map((i) => (
        <button
          key={i.key}
          className={value === i.key ? "pill selected" : "pill"}
          aria-pressed={value === i.key}
          onClick={() => change(i.key)}
        >
          {i.label}
        </button>
      ))}
    </div>
  );
}

function Report() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [ready, setReady] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    setReady(true);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActiveSection(e.target.id);
      },
      { rootMargin: "-15% 0px -65% 0px" },
    );
    document.querySelectorAll("main > section[id]").forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);
  const update = (key: keyof SearchState, value: string) => {
    void navigate({
      to: ".",
      search: (prev) => ({ ...prev, [key]: value }),
      replace: key === "q",
      resetScroll: false,
    });
  };
  const metric = metrics.find((m) => m.key === search.metric) ?? metrics[0]!;
  const arc = ["failure", "pinnacle"].includes(search.arc ?? "") ? search.arc! : "all";
  const account = search.account ?? "all";
  const fleet = search.fleet ?? "all";
  const group = search.group ?? "all";
  const nodes = filterArc(arc, search.q ?? "");
  const seats = Object.entries(fleetData.fleets)
    .flatMap(([id, members]) => (fleet === "all" || id === fleet ? members : []))
    .filter((s) => group === "all" || s.group === group);
  return (
    <div className="report-shell">
      <a className="skip-link" href="#overview">
        Skip to report
      </a>
      <header className="topbar">
        <a href="#overview" className="brand">
          <span className="brand-mark">
            <Layers3 size={21} />
          </span>
          BLAZE
          <span className="brand-divider" />
          <span className="brand-sub">YEAR IN REVIEW</span>
        </a>
        <nav
          aria-label="Report navigation"
          className={menuOpen ? "desktop-nav open" : "desktop-nav"}
        >
          {nav.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className={activeSection === id ? "active" : ""}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </a>
          ))}
        </nav>
        <span className="year-tag">
          2026 <ArrowUpRight size={12} />
        </span>
        <button
          className="mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </header>
      <main className="container">
        <section id="overview" className="overview">
          <div className="hero-grid">
            <div className="hero-copy">
              <div className="edition-badge">
                <span className="status-dot" />
                2026 YEAR IN REVIEW
                <span className="badge-rule" />
                JAN 1 – DEC 30 · CT
              </div>
              <h1>
                From single CLI agents
                <br />
                to{" "}
                <span>
                  verified autonomous
                  <br className="desktop-break" /> fleets.
                </span>
              </h1>
              <p className="hero-description">
                A year of shipping. A year of hard lessons. A new operating system for autonomous
                work.
              </p>
              <p className="hero-detail">
                From StringRay’s first coding-agent harness to wearable 0xRay Suits, live Bifrost
                coordination, a 68-second NEAR mainnet payout, and compiled eXo verification gates.
              </p>
              <div className="hero-actions">
                <a className="primary-button" href="#arc">
                  Explore the 2026 arc <ArrowDown size={15} />
                </a>
                <a className="text-button" href="#fleet">
                  Meet the fleets <ArrowUpRight size={15} />
                </a>
              </div>
              <div className="hero-note">
                <ShieldCheck size={14} />
                <span>Public-safe. Receipt-linked. Built to be verified.</span>
              </div>
            </div>
            <div className="hero-system" aria-label="2026 fleet system illustration">
              <div className="system-top mono">
                <span>
                  <span className="status-dot" /> SYSTEM EVOLUTION
                </span>
                <span>V.2026</span>
              </div>
              <div className="year-outline">2026</div>
              <div className="orbital-grid">
                <div className="orbit orbit-one" />
                <div className="orbit orbit-two" />
                <div className="orbit orbit-three" />
                <div className="orbit-line horizontal" />
                <div className="orbit-line vertical" />
                <div className="system-core">
                  <Layers3 size={31} />
                  <span>0xRay</span>
                </div>
                <div className="system-node node-one">
                  <Terminal size={17} />
                  <span>HARNESS</span>
                </div>
                <div className="system-node node-two">
                  <Users size={17} />
                  <span>FLEETS</span>
                </div>
                <div className="system-node node-three">
                  <ShieldCheck size={17} />
                  <span>eXo GATES</span>
                </div>
                <div className="system-node node-four">
                  <Radio size={17} />
                  <span>BIFROST</span>
                </div>
                <span className="orbit-coordinate">32° / AUTONOMY</span>
              </div>
              <div className="system-bottom">
                <span className="mono">
                  SINGLE AGENT <ArrowRight size={12} /> VERIFIED FLEET
                </span>
                <span className="system-pass">
                  <CheckCheck size={13} /> EVOLUTION COMPLETE
                </span>
              </div>
            </div>
          </div>
          <div className="kpi-grid">
            {[
              {
                value: "9,172",
                label: "Unique commits",
                icon: GitCommitHorizontal,
                detail: "14,408 incl. forks · 98 indexed repos",
                note: "55 public / 43 private · 44 active",
              },
              {
                value: "1,269",
                label: "Merged pull requests",
                icon: GitPullRequest,
                detail: "Across the 2026 shipping window",
                note: "427 in October · peak velocity",
              },
              {
                value: "90",
                label: "Releases shipped",
                icon: Code2,
                detail: "89 published · 68 on 0xRayAI/xray",
                note: "From first harness to Suit v5",
              },
              {
                value: "109,423",
                label: "Authored X impressions",
                icon: Radio,
                detail: "1,630 posts · two public accounts",
                note: "@Blaze0x1 + @0xRayAI",
              },
            ].map((k) => (
              <div className="kpi-card" key={k.label}>
                <div className="kpi-label">
                  {k.label}
                  <k.icon size={17} />
                </div>
                <div className="kpi-number">{k.value}</div>
                <p>{k.detail}</p>
                <span className="kpi-note">{k.note}</span>
              </div>
            ))}
          </div>
          <div className="collage-panel">
            {fleetData.collage?.src ? (
              <Dialog>
                <DialogTrigger asChild>
                  <button
                    className="collage-trigger"
                    aria-label="Expand fleet amalgamation collage"
                  >
                    <img
                      src={fleetData.collage.src}
                      width={fleetData.collage.width}
                      height={fleetData.collage.height}
                      alt={`${fleetData.fleets_present.map((id) => fleetNames[id] ?? id).join(", ")} — 2026 fleet amalgamation`}
                      fetchPriority="high"
                    />
                    <span>
                      <Maximize2 size={16} /> Expand collage
                    </span>
                  </button>
                </DialogTrigger>
                <DialogContent className="lightbox">
                  <DialogTitle>2026 Fleet Amalgamation</DialogTitle>
                  <DialogDescription>
                    {fleetData.fleets_present.map((id) => fleetNames[id] ?? id).join(" · ")}. Full,
                    uncropped fleet collage.
                  </DialogDescription>
                  <img src={fleetData.collage.src} alt="Full fleet amalgamation collage" />
                </DialogContent>
              </Dialog>
            ) : (
              <div className="collage-pending">
                <div className="collage-symbol">
                  <Layers3 size={27} />
                </div>
                <div>
                  <div className="eyebrow">THREE FLEETS. ONE SHARED YEAR.</div>
                  <h3>The 2026 fleet amalgamation</h3>
                  <p>Blaze SC · 0xRayAI · Arch1 — the next chapter, together.</p>
                </div>
                <a href="#fleet" className="collage-link">
                  Explore {Object.values(fleetData.fleets).reduce((s, a) => s + a.length, 0)} seats{" "}
                  <ArrowUpRight size={15} />
                </a>
              </div>
            )}
            <div className="collage-caption">
              <span>
                <ImageIcon size={12} />{" "}
                {fleetData.collage
                  ? `${fleetData.fleets_present.map((id) => fleetNames[id] ?? id).join(" · ")} · natural dimensions preserved`
                  : "Original collage awaiting asset drop"}
              </span>
              <span className="mono">
                <span className="status-dot" /> {fleetData.fleets_present.length}{" "}
                {fleetData.fleets_present.length === 1 ? "FLEET" : "FLEETS"} PRESENT{" "}
                <span className="caption-separator">/</span> {fleetData.missing_fleets.length}{" "}
                FLEETS INCOMING
              </span>
            </div>
          </div>
        </section>
        <section id="landscape" className="report-section">
          <SectionTitle
            number="01"
            label="ADAPTATION"
            title="The landscape changed. So did we."
            text="Four quarters of shifting AI frontiers — and the decisions that kept us moving."
            right={
              <span className="section-tag">
                <CircleDot size={13} /> Q1 → Q4 / 2026
              </span>
            }
          />
          <div className="quarter-grid">
            {data.landscape_quarters.map((q, i) => (
              <article key={q.era} className="quarter-card">
                <div className="quarter-top">
                  <span className="quarter-number">Q{i + 1}</span>
                  <span className="mono">
                    {["JAN — MAR", "APR — JUN", "JUL — SEP", "OCT — DEC"][i]}
                  </span>
                </div>
                <div className="quarter-copy">
                  <div className="small-label">THE LANDSCAPE</div>
                  <p>{q.shift}</p>
                </div>
                <div className="quarter-adaptation">
                  <div className="small-label">
                    <ArrowRight size={12} /> OUR RESPONSE
                  </div>
                  <p>{q.adaptation}</p>
                  <Receipt href={q.receipt_url}>{q.receipt_label}</Receipt>
                </div>
              </article>
            ))}
          </div>
          <div className="takeaway">
            <div className="takeaway-heading">
              <Sparkles size={18} />
              <h3>What we’re taking into 2027</h3>
              <span className="mono">POSITIONING, NOT PREDICTIONS</span>
            </div>
            <div className="takeaway-grid">
              {[
                {
                  title: "Stateful suits, not disposable chats.",
                  text: "Constitution, roles, and memory that survive killed chats, compactions, and model switches.",
                },
                {
                  title: "Hard gates over soft reviews.",
                  text: "Compiled eXo checks, Merkle receipts, five overlays, break-it probes, and Lean 4 invariants.",
                },
                {
                  title: "Receipted payment rails.",
                  text: "Mainnet settlement, gas-before-payment checks, and owner-approved spend caps on NEAR & x402.",
                },
                {
                  title: "Two fleets. Clear ownership.",
                  text: "Product and brand operations for 0xRayAI. A dedicated 15-seat personal fleet for Blaze.",
                },
              ].map((t, i) => (
                <div key={t.title}>
                  <span className="takeaway-index">0{i + 1}</span>
                  <h4>{t.title}</h4>
                  <p>{t.text}</p>
                </div>
              ))}
            </div>
            <div className="version-note">
              <Terminal size={12} />
              {data.meta.npm_latest_note}
            </div>
          </div>
        </section>
        <section id="velocity" className="report-section">
          <SectionTitle
            number="02"
            label="SHIPPING TELEMETRY"
            title="A year in motion."
            text="The quiet rebuild. The October breakout. Every month, accounted for."
            right={
              <Pills
                label="Shipping metric"
                items={metrics}
                value={metric.key}
                change={(v) => update("metric", v)}
              />
            }
          />
          <div className="velocity-grid">
            <div className="chart-card">
              <div className="chart-title">
                <div>
                  <span className="small-label">MONTHLY {metric.label.toUpperCase()}</span>
                  <div className="chart-total">
                    {formatNumber(metric.total)}
                    <span>in 2026</span>
                  </div>
                </div>
                <span className="chart-legend">
                  <span /> {metric.label}
                </span>
              </div>
              <div
                className="chart-wrap"
                role="img"
                aria-label={`Monthly ${metric.label}: October ${formatNumber(data.monthly_velocity[9]?.[metric.key as "unique_commits"] ?? 0)}`}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={data.monthly_velocity}
                    margin={{ top: 28, right: 18, bottom: 0, left: -18 }}
                  >
                    <defs>
                      <linearGradient id="velocity-fill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="var(--border)" vertical={false} strokeDasharray="3 5" />
                    <XAxis
                      dataKey="label"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                      interval={0}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                      tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : `${v}`)}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: 6,
                        fontSize: 12,
                        color: "var(--foreground)",
                      }}
                      formatter={(value: number) => [formatNumber(value), metric.label]}
                    />
                    <Area
                      type="monotone"
                      dataKey={metric.key}
                      stroke="var(--primary)"
                      strokeWidth={2}
                      fill="url(#velocity-fill)"
                      animationDuration={400}
                    />
                    <ReferenceDot
                      x="Oct"
                      y={data.monthly_velocity[9]?.[metric.key as "unique_commits"] ?? 0}
                      r={4}
                      fill="var(--primary)"
                      stroke="var(--background)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="chart-milestones">
                <div>
                  <span className="mono">MAR</span>
                  <span>StringRay peak</span>
                  <strong>1,339 commits</strong>
                </div>
                <div>
                  <span className="mono">JUL</span>
                  <span>Quiet summer rebuild</span>
                  <strong>26 commits</strong>
                </div>
                <div>
                  <span className="mono">OCT</span>
                  <span>Autonomous fleet explosion</span>
                  <strong>1,861 / 427 PRs / 34 releases</strong>
                </div>
              </div>
            </div>
            <div className="repos-card">
              <div className="repos-title">
                <h3>Top public repositories</h3>
                <span className="small-label">{metric.label.toUpperCase()}</span>
              </div>
              <div className="repo-bars">
                {[...data.top_public_repos]
                  .sort((a, b) => {
                    const k =
                      metric.key === "unique_commits"
                        ? "commits"
                        : (metric.key as "merged_prs" | "releases");
                    return b[k] - a[k];
                  })
                  .map((r, i) => {
                    const k =
                      metric.key === "unique_commits"
                        ? "commits"
                        : (metric.key as "merged_prs" | "releases");
                    const max = Math.max(...data.top_public_repos.map((a) => a[k]));
                    return (
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noreferrer"
                        className="repo-row"
                        key={r.name}
                      >
                        <div>
                          <span className="repo-rank mono">0{i + 1}</span>
                          <span>{r.name}</span>
                          <strong className="mono">{formatNumber(r[k])}</strong>
                          <ArrowUpRight size={12} />
                        </div>
                        <div className="bar-track">
                          <span style={{ width: `${max ? (r[k] / max) * 100 : 0}%` }} />
                        </div>
                      </a>
                    );
                  })}
              </div>
              <div className="public-note">
                <ShieldCheck size={13} /> Only public repository names are shown.
              </div>
            </div>
          </div>
        </section>
        <section id="arc" className="report-section">
          <SectionTitle
            number="03"
            label="FAILURES → TRIUMPHS → PINNACLES"
            title="Progress wasn’t a straight line."
            text="18 pivotal moments. The failures that made the guardrails. The breakthroughs that followed."
          />
          <div className="arc-controls">
            <Pills
              label="Arc filters"
              items={[
                { key: "all", label: "All (18)" },
                { key: "pinnacle", label: "Pinnacles (8)" },
                { key: "failure", label: "Failures & Pivots (10)" },
              ]}
              value={arc}
              change={(v) => update("arc", v)}
            />
            <label className="search-box">
              <Search size={15} />
              <input
                aria-label="Search the 2026 arc"
                placeholder="Search the arc…"
                value={search.q ?? ""}
                onChange={(e) => update("q", e.target.value)}
              />
              {search.q && (
                <button aria-label="Clear arc search" onClick={() => update("q", "")}>
                  <X size={14} />
                </button>
              )}
            </label>
          </div>
          <div className="arc-table">
            <div className="arc-table-header">
              <span>DATE / CT</span>
              <span>TURNING POINT</span>
              <span>GUARDRAIL / OUTCOME</span>
              <span>RECEIPT</span>
            </div>
            {nodes.map((n) => (
              <article key={`${n.date}${n.title}`} className="arc-row">
                <div className="arc-date">
                  <span className={`timeline-dot ${n.kind}`} />
                  {shortDate(n.date)}
                  <span className="date-year">2026</span>
                </div>
                <div className="arc-event">
                  <span
                    className={`event-badge ${n.kind} ${n.tag.includes("Pivot") || n.tag.includes("Dead-End") ? "pivot" : ""}`}
                  >
                    {n.kind === "pinnacle" ? <Trophy size={10} /> : <CircleDot size={10} />} {n.tag}
                  </span>
                  <h3>{n.title}</h3>
                </div>
                <p>{n.detail}</p>
                <Receipt href={n.receipt_url}>{n.receipt_label}</Receipt>
              </article>
            ))}
            {nodes.length === 0 && (
              <div className="empty-state">
                <Search size={22} />
                <h3>No matching moments</h3>
                <p>Try “NEAR”, “Bifrost”, or clear your filters.</p>
                <button
                  className="text-button"
                  onClick={() => {
                    void navigate({
                      to: ".",
                      search: (prev) => ({ ...prev, arc: "all", q: "" }),
                      resetScroll: false,
                    });
                  }}
                >
                  Reset filters <ArrowRight size={13} />
                </button>
              </div>
            )}
          </div>
          <div className="table-foot mono">
            SHOWING {nodes.length} OF 18 VERIFIED MOMENTS
            <span>FAILURE IS DATA. GUARDRAILS ARE PROGRESS.</span>
          </div>
        </section>
        <section id="pinnacles" className="report-section">
          <SectionTitle
            number="04"
            label="THE HIGH WATER MARKS"
            title="Eight pinnacles. One extraordinary year."
            text="The moments that moved the system forward — distilled from the 41-milestone ledger."
            right={
              <span className="section-tag gold">
                <Trophy size={14} /> 8 PINNACLES / 33 TRIUMPHS
              </span>
            }
          />
          <div className="pinnacle-grid">
            {data.arc_nodes
              .filter((n) => n.kind === "pinnacle")
              .map((n, i) => (
                <article className="pinnacle-card" key={n.title}>
                  <div className="pinnacle-top">
                    <span>P{i + 1}</span>
                    <span className="mono">{shortDate(n.date).toUpperCase()} / 2026</span>
                    <Trophy size={16} />
                  </div>
                  <h3>{n.title}</h3>
                  <p>{n.detail}</p>
                  <Receipt href={n.receipt_url}>View the receipt</Receipt>
                </article>
              ))}
          </div>
        </section>
        <section id="x-footprint" className="report-section">
          <SectionTitle
            number="05"
            label="PUBLIC SIGNAL"
            title="Building in public. Leaving a footprint."
            text="Authored output across @Blaze0x1 and @0xRayAI. Real posts, public receipts."
          />
          <div className="x-stat-grid">
            {[
              ["109,423", "Authored impressions"],
              ["1,630", "Authored posts"],
              ["1,266", "Authored likes"],
              ["81%", "@0xRayAI output after Sep 13"],
            ].map(([v, l]) => (
              <div key={l}>
                <span className="mono">{v}</span>
                <p>{l}</p>
              </div>
            ))}
          </div>
          <div className="x-controls">
            <Pills
              label="X account"
              items={[
                { key: "all", label: "All accounts" },
                { key: "@Blaze0x1", label: "@Blaze0x1" },
                { key: "@0xRayAI", label: "@0xRayAI" },
              ]}
              value={account}
              change={(v) => update("account", v)}
            />
            <span className="small-label">TOP PUBLIC POSTS / 2026</span>
          </div>
          <div className="x-post-grid">
            {data.x_highlights
              .filter((p) => account === "all" || p.account === account)
              .map((p) => (
                <a className="x-post" href={p.url} target="_blank" rel="noreferrer" key={p.url}>
                  <div className="x-post-top">
                    <span className="account-avatar">{p.account === "@Blaze0x1" ? "B" : "0x"}</span>
                    <strong>{p.account}</strong>
                    <span className="mono">{shortDate(p.date)}</span>
                    <ArrowUpRight size={14} />
                  </div>
                  <p>{p.note}</p>
                  <div className="x-post-bottom">
                    <Radio size={13} />
                    <strong className="mono">{formatNumber(p.impressions)}</strong>
                    <span>impressions</span>
                    <span className="post-link">
                      View on X <ArrowUpRight size={12} />
                    </span>
                  </div>
                </a>
              ))}
          </div>
          <div className="ecosystem">
            <span className="small-label">ECOSYSTEM CONVERSATIONS</span>
            <a href="https://x.com/grok" target="_blank" rel="noreferrer">
              @grok <span>236 replies</span>
            </a>
            <a href="https://x.com/aixbt_agent" target="_blank" rel="noreferrer">
              @aixbt_agent <span>23 mentions</span>
            </a>
            <a href="https://x.com/boardyai" target="_blank" rel="noreferrer">
              @boardyai <span>8-post Q&A</span>
            </a>
            <a href="https://x.com/brunovolpato" target="_blank" rel="noreferrer">
              @brunovolpato <ArrowUpRight size={12} />
            </a>
          </div>
        </section>
        <section id="fleet" className="report-section">
          <SectionTitle
            number="06"
            label="THE PEOPLE BEHIND THE PROGRESS"
            title="One year. A whole fleet of stories."
            text="The specialists, builders, and scouts — and the lessons each seat carries into 2027."
            right={
              <span className="section-tag">
                <Users size={14} /> MULTI-FLEET AMALGAMATION
              </span>
            }
          />
          <div className="fleet-tabs" role="group" aria-label="Fleet selection">
            {[
              { id: "all", title: "All seats" },
              ...Object.entries(fleetNames).map(([id, title]) => ({ id, title })),
            ].map((f) => (
              <button
                key={f.id}
                className={fleet === f.id ? "fleet-tab selected" : "fleet-tab"}
                aria-pressed={fleet === f.id}
                onClick={() => update("fleet", f.id)}
              >
                {f.title}
                <span
                  className={
                    f.id !== "all" && fleetData.missing_fleets.includes(f.id)
                      ? "incoming"
                      : "fleet-count"
                  }
                >
                  {f.id === "all"
                    ? Object.values(fleetData.fleets).reduce((s, a) => s + a.length, 0)
                    : fleetData.missing_fleets.includes(f.id)
                      ? "Incoming"
                      : (fleetData.fleets[f.id]?.length ?? 0)}
                </span>
              </button>
            ))}
          </div>
          <div className="group-controls">
            <Pills
              label="Seat group"
              items={[
                { key: "all", label: "All groups" },
                { key: "core", label: "Core & Eng" },
                { key: "dist", label: "Dist & Research" },
                { key: "trade", label: "Personal & Trade" },
              ]}
              value={group}
              change={(v) => update("group", v)}
            />
            <span className="mono">{seats.length} SEATS</span>
          </div>
          <div className="seat-grid">
            {seats.map((s) => (
              <SeatCard key={s.id} seat={s} />
            ))}
          </div>
          {seats.length === 0 && (
            <div className="empty-state fleet-empty">
              <Layers3 size={32} />
              <div className="eyebrow">
                {fleetData.missing_fleets.includes(fleet)
                  ? "FLEET DROP INCOMING"
                  : "NO SEATS IN THIS GROUP"}
              </div>
              <h3>
                {fleetNames[fleet] ?? "Fleet"} is{" "}
                {fleetData.missing_fleets.includes(fleet)
                  ? "ready for its next chapter."
                  : "waiting for matching seats."}
              </h3>
              <p>
                {fleetData.missing_fleets.includes(fleet)
                  ? "The manifest slot is ready. Member reports and portraits will appear when the fleet drop is added."
                  : "Choose All groups to see available member reports."}
              </p>
            </div>
          )}
        </section>
        <section id="media" className="report-section media-section">
          <SectionTitle
            number="07"
            label="THE RECAP"
            title="The year, brought to life."
            text="Fleet celebration art and video recaps — all in one place."
          />
          <div className="media-grid">
            {fleetData.doodle_images.map((m, i) => (
              <figure key={m.path}>
                <img
                  src={m.path}
                  alt={m.alt ?? `Fleet recap illustration ${i + 1}`}
                  loading="lazy"
                />
                <figcaption>{m.caption ?? "Fleet recap artwork"}</figcaption>
              </figure>
            ))}
            {fleetData.video_clips.map((m) => (
              <figure key={m.path}>
                <video
                  src={m.path}
                  controls
                  playsInline
                  preload="metadata"
                  {...(m.poster ? { poster: m.poster } : {})}
                />
                <figcaption>{m.caption ?? "2026 fleet video recap"}</figcaption>
              </figure>
            ))}
            {!fleetData.doodle_images.length && !fleetData.video_clips.length && (
              <>
                <div className="media-pending">
                  <ImageIcon size={25} />
                  <div>
                    <h3>Doodle’s celebration gallery</h3>
                    <p>Recap artwork will appear with the media drop.</p>
                  </div>
                  <span className="incoming">Incoming</span>
                </div>
                <div className="media-pending">
                  <Play size={25} />
                  <div>
                    <h3>The 2026 fleet film</h3>
                    <p>A place for the year’s H.264 / AAC video recaps.</p>
                  </div>
                  <span className="incoming">Incoming</span>
                </div>
              </>
            )}
          </div>
        </section>
        <div className="closing-statement">
          <span className="eyebrow">THE NEXT CHAPTER STARTS HERE.</span>
          <h2>
            Less noise. More receipts.
            <br />
            <span>See you in 2027.</span>
          </h2>
          <a
            href="https://github.com/0xRayAI/xray"
            className="primary-button"
            target="_blank"
            rel="noreferrer"
          >
            Follow the next chapter <ArrowUpRight size={15} />
          </a>
        </div>
      </main>
      <footer className="footer container">
        <div className="footer-top">
          <a className="brand" href="#overview">
            <span className="brand-mark">
              <Layers3 size={19} />
            </span>
            BLAZE
          </a>
          <p>2026 Year in Review & Fleet Amalgamation</p>
          <Receipt href="https://github.com/0xRayAI/xray">
            <Github size={14} /> Public receipts
          </Receipt>
        </div>
        <div className="verification-bar">
          <ShieldCheck size={15} />
          <span className="verification-label">MANIFEST RECEIPTS</span>
          <span>
            bundle_root <code>{fleetData.bundle_root ?? "awaiting manifest"}</code>
          </span>
          <span>
            builderCodeHash <code>{fleetData.builderCodeHash ?? "awaiting manifest"}</code>
          </span>
        </div>
        <div className="footer-bottom">
          <span>Jan 1 – Dec 30, 2026 · America/Chicago</span>
          <span>Source: supplied public-safe report packet · Dec 30, 2026</span>
          <a href="#overview">Back to top ↑</a>
        </div>
      </footer>
      {ready && (
        <span className="sr-only" data-testid="report-ready">
          Interactive report ready
        </span>
      )}
    </div>
  );
}

function SeatCard({ seat: s }: { seat: Seat }) {
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <article className="seat-card">
      <div className={`seat-portrait group-${s.group}`}>
        {s.portrait && !imageFailed ? (
          <img
            src={s.portrait}
            alt={`${s.name} celebration portrait`}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="seat-monogram">
            <span>{s.name === "NEAR Scout" ? "N" : s.name.slice(0, 2).toUpperCase()}</span>
            <span className="portrait-note">PORTRAIT PENDING</span>
          </div>
        )}
        <span className="seat-id mono">{s.id}</span>
        <span className="seat-group">
          {s.group === "core" ? (
            <Code2 size={13} />
          ) : s.group === "dist" ? (
            <Radio size={13} />
          ) : (
            <ShieldCheck size={13} />
          )}
        </span>
      </div>
      <div className="seat-copy">
        <h3>{s.name}</h3>
        <span className="seat-role">{s.role}</span>
        <div className="small-label">2026 HIGHLIGHT</div>
        <p>{s.highlight}</p>
        <div className="seat-lesson">
          <span className="small-label">THE HARD LESSON</span>
          <p>“{s.lesson}”</p>
        </div>
        {s.report && <Receipt href={s.report}>Read member report</Receipt>}
        {s.receipt && <Receipt href={s.receipt}>Public receipt</Receipt>}
      </div>
    </article>
  );
}
