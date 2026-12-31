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
  Radio,
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trophy,
  Users,
  Layers3,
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
import { XRayLogo } from "@/components/XRayLogo";
import { eoy2026 as data } from "@/data/eoy2026";
import { ChronosDeepDive, OrgRollup } from "@/components/ReviewSections";
import { monthlySeries, publicRepos, rollupTotals } from "@/lib/rollup";
import rawManifest from "../../public/amalgamation-manifest.json";
import { adaptManifest, type Seat } from "@/lib/adaptManifest";
import {
  filterArc,
  formatNumber,
  normalizeSearchParams,
  shortDate,
  type SearchState,
} from "@/lib/report";

const kpis = data.meta.kpis;
const totals = rollupTotals;
const fleetData = adaptManifest(rawManifest);

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): SearchState => normalizeSearchParams(s),
  head: () => ({
    meta: [
      { title: "Blaze🔥 — 2026 Year in Review & Fleet Amalgamation" },
      {
        name: "description",
        content:
          "From single CLI agents to verified autonomous fleets. Explore Blaze🔥’s 2026 shipping velocity, pivotal lessons, public receipts, and multi-fleet year in review.",
      },
      { property: "og:title", content: "Blaze🔥 — 2026 Year in Review" },
      {
        property: "og:description",
        content: `${formatNumber(totals.unique_commits)} unique commits. ${formatNumber(totals.merged_prs)} merged PRs. One year of building verified autonomous fleets.`,
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/assets/fleet-collage-2026.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/assets/fleet-collage-2026.jpg" },
    ],
  }),
  component: Report,
});

const nav = [
  ["overview", "Overview"],
  ["chronos", "Chronos"],
  ["landscape", "AI Landscape"],
  ["velocity", "Velocity"],
  ["arc", "Arc Graph"],
  ["pinnacles", "Pinnacles"],
  ["x-footprint", "X Footprint"],
  ["fleet", "Fleet Collage"],
  ["orgs", "By Org"],
  ["media", "Media"],
];

type VelocityMetricKey = "unique_commits" | "merged_prs" | "releases";

const metrics: { key: VelocityMetricKey; label: string; unit: string; total: number }[] = [
  {
    key: "unique_commits",
    label: "Unique commits",
    unit: "commits",
    total: totals.unique_commits,
  },
  {
    key: "merged_prs",
    label: "Merged PRs",
    unit: "PRs",
    total: totals.merged_prs,
  },
  {
    key: "releases",
    label: "Releases",
    unit: "releases",
    total: totals.releases,
  },
];

const fleetNames: Record<string, string> = {
  "blaze-sc": "Blaze🔥 SC Fleet",
  "xray-ai": "0xRayAI Fleet",
  arch1: "Arch1 Local",
};

const totalArcCount = data.arc_nodes.length;
const pinnacleNodes = data.arc_nodes.filter((n) => n.kind === "pinnacle");
const pinnacleCount = pinnacleNodes.length;
const failureCount = data.arc_nodes.filter((n) => n.kind === "failure").length;
const totalSeatCount = Object.values(fleetData.fleets).reduce((sum, list) => sum + list.length, 0);
const marVelocity = monthlySeries.find((m) => m.label === "Mar");
const julVelocity = monthlySeries.find((m) => m.label === "Jul");
const octVelocity = monthlySeries.find((m) => m.label === "Oct");

function Receipt({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="receipt" href={href} target="_blank" rel="noreferrer">
      {children}
      <ArrowUpRight size={13} />
    </a>
  );
}

function CornerRivets() {
  return (
    <>
      <span className="rivet tl" aria-hidden="true" />
      <span className="rivet tr" aria-hidden="true" />
      <span className="rivet bl" aria-hidden="true" />
      <span className="rivet br" aria-hidden="true" />
    </>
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
  const [collageFailed, setCollageFailed] = useState(false);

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

  const marValue = marVelocity?.[metric.key] ?? 0;
  const julValue = julVelocity?.[metric.key] ?? 0;
  const octValue = octVelocity?.[metric.key] ?? 0;

  return (
    <div className="report-shell">
      <a className="skip-link" href="#overview">
        Skip to report
      </a>
      <header className="topbar">
        <a href="#overview" className="brand">
          <XRayLogo width={96} className="brand-wordmark" />
          <span className="brand-divider" />
          <span className="brand-blaze">
            BLAZE
            <span className="blaze-fire" aria-hidden="true">
              🔥
            </span>
          </span>
          <span className="brand-sub">2026 YEAR IN REVIEW</span>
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
        <span className="year-tag mono">⚡ 2026</span>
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
              <div className="edition-badge mono">
                <span className="status-dot" />
                BLAZE🔥
                <span className="badge-rule" />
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
            <div
              className="hero-system xray-console-bezel"
              aria-label="2026 fleet system illustration"
            >
              <CornerRivets />
              <div className="hero-system-inner xray-tray">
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
                    <XRayLogo variant="mark" width={42} />
                    <span className="mono">0xRay</span>
                  </div>
                  <div className="system-node node-one xray-plate">
                    <Terminal size={16} />
                    <span>HARNESS</span>
                  </div>
                  <div className="system-node node-two xray-plate">
                    <Users size={16} />
                    <span>FLEETS</span>
                  </div>
                  <div className="system-node node-three xray-plate">
                    <ShieldCheck size={16} />
                    <span>eXo GATES</span>
                  </div>
                  <div className="system-node node-four xray-plate">
                    <Radio size={16} />
                    <span>BIFROST</span>
                    <span className="bifrost-underline node-bifrost-rail" aria-hidden="true" />
                  </div>
                  <span className="orbit-coordinate mono">32° / AUTONOMY</span>
                </div>
                <div className="system-bottom">
                  <span className="mono">
                    SINGLE AGENT <ArrowRight size={12} /> VERIFIED FLEET
                  </span>
                  <span className="system-pass mono">
                    <CheckCheck size={13} /> EVOLUTION COMPLETE
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="kpi-grid kpi-grid-six">
            {[
              {
                value: formatNumber(totals.repos),
                label: "Repositories",
                icon: Layers3,
                detail: `${formatNumber(totals.public_repos)} public / ${formatNumber(totals.private_repos)} private`,
                note: "All indexed owners",
              },
              {
                value: formatNumber(totals.active_repos),
                label: "Active in 2026",
                icon: Radio,
                detail: "Repositories with recorded 2026 activity",
                note: `${formatNumber(totals.new_in_2026)} new in 2026`,
              },
              {
                value: formatNumber(totals.new_in_2026),
                label: "New in 2026",
                icon: Sparkles,
                detail: "Repositories created during 2026",
                note: `${formatNumber(totals.repos)} repositories indexed`,
              },
              {
                value: formatNumber(totals.unique_commits),
                label: "Unique commits",
                icon: GitCommitHorizontal,
                detail: `${formatNumber(totals.commits_2026)} commits including duplicates`,
                note: "Deduplicated across the rollup",
              },
              {
                value: formatNumber(totals.merged_prs),
                label: "Merged pull requests",
                icon: GitPullRequest,
                detail: "Across the 2026 shipping window",
                note: `${formatNumber(octVelocity?.merged_prs ?? 0)} in October · peak velocity`,
              },
              {
                value: formatNumber(totals.releases),
                label: "Releases shipped",
                icon: Code2,
                detail: "Across the all-repos rollup",
                note: "From first harness to Suit v5",
              },
            ].map((k) => (
              <div className="kpi-card xray-plate" key={k.label}>
                <div className="kpi-top">
                  <span className="kpi-label mono">{k.label}</span>
                  <k.icon size={15} />
                </div>
                <div className="kpi-number">{k.value}</div>
                <p>{k.detail}</p>
                <span className="kpi-note mono">{k.note}</span>
              </div>
            ))}
          </div>
          <div className="collage-panel xray-console-bezel">
            <CornerRivets />
            <div className="collage-well xray-tray">
              {fleetData.collage?.src && !collageFailed ? (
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
                        onError={() => setCollageFailed(true)}
                      />
                      <span>
                        <Maximize2 size={16} /> Expand collage
                      </span>
                    </button>
                  </DialogTrigger>
                  <DialogContent className="lightbox">
                    <DialogTitle>2026 Fleet Amalgamation</DialogTitle>
                    <DialogDescription>
                      {fleetData.fleets_present.map((id) => fleetNames[id] ?? id).join(" · ")}.
                      Full, uncropped fleet collage.
                    </DialogDescription>
                    <img src={fleetData.collage.src} alt="Full fleet amalgamation collage" />
                  </DialogContent>
                </Dialog>
              ) : (
                <div className="collage-pending">
                  <div className="collage-symbol">
                    <XRayLogo variant="mark" width={40} />
                  </div>
                  <div>
                    <div className="eyebrow">THREE FLEETS. ONE SHARED YEAR.</div>
                    <h3>The 2026 fleet amalgamation</h3>
                    <p>Blaze🔥 SC · 0xRayAI · Arch1 — the next chapter, together.</p>
                  </div>
                  <a href="#fleet" className="collage-link">
                    Explore {totalSeatCount} seats <ArrowUpRight size={15} />
                  </a>
                </div>
              )}
            </div>
            <div className="bifrost-underline collage-bifrost-rail" aria-hidden="true" />
            <div className="collage-caption">
              <span>
                <ImageIcon size={12} />{" "}
                {fleetData.collage
                  ? `${fleetData.fleets_present.map((id) => fleetNames[id] ?? id).join(" · ")} · ${fleetData.collage.width}×${fleetData.collage.height} natural dimensions preserved`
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
        <ChronosDeepDive />
        <section id="landscape" className="report-section">
          <SectionTitle
            number="01"
            label="ADAPTATION"
            title="The landscape changed. So did we."
            text="Four quarters of shifting AI frontiers — and the decisions that kept us moving."
            right={
              <span className="section-tag mono">
                <CircleDot size={13} /> Q1 → Q4 / 2026
              </span>
            }
          />
          <div className="quarter-grid">
            {data.landscape_quarters.map((q, i) => (
              <article key={q.era} className="quarter-card xray-plate">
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
                <div className="quarter-adaptation xray-tray">
                  <div className="small-label">
                    <ArrowRight size={12} /> OUR RESPONSE
                  </div>
                  <p>{q.adaptation}</p>
                  <Receipt href={q.receipt_url}>{q.receipt_label}</Receipt>
                </div>
              </article>
            ))}
          </div>
          <div className="takeaway xray-plate">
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
                  text: "Product and brand operations for 0xRayAI. A dedicated 15-seat personal fleet for Blaze🔥.",
                },
              ].map((t, i) => (
                <div key={t.title} className="takeaway-item xray-tray">
                  <span className="takeaway-index mono">0{i + 1}</span>
                  <h4>{t.title}</h4>
                  <p>{t.text}</p>
                </div>
              ))}
            </div>
            <div className="version-note mono">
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
            <div className="chart-card xray-plate">
              <div className="chart-title">
                <div>
                  <span className="small-label">MONTHLY {metric.label.toUpperCase()}</span>
                  <div className="chart-total">
                    {formatNumber(metric.total)}
                    <span className="mono">in 2026</span>
                  </div>
                </div>
                <span className="chart-legend mono">
                  <span /> {metric.label}
                </span>
              </div>
              <div
                className="chart-wrap xray-tray"
                role="img"
                aria-label={`Monthly ${metric.label}: October ${formatNumber(octValue)}`}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={monthlySeries}
                    margin={{ top: 28, right: 18, bottom: 0, left: -18 }}
                  >
                    <defs>
                      <linearGradient id="velocity-fill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3DE0E8" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3DE0E8" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      stroke="rgba(90, 214, 222, 0.12)"
                      vertical={false}
                      strokeDasharray="3 5"
                    />
                    <XAxis
                      dataKey="label"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#8F96A3", fontSize: 10, fontFamily: "JetBrains Mono" }}
                      interval={0}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#8F96A3", fontSize: 10, fontFamily: "JetBrains Mono" }}
                      tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : `${v}`)}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "#16171A",
                        border: "1px solid rgba(90, 214, 222, 0.35)",
                        borderRadius: 6,
                        fontSize: 12,
                        fontFamily: "JetBrains Mono, monospace",
                        color: "#EBEBEB",
                      }}
                      formatter={(value: number) => [formatNumber(value), metric.label]}
                    />
                    <Area
                      type="monotone"
                      dataKey={metric.key}
                      stroke="#3DE0E8"
                      strokeWidth={2.5}
                      fill="url(#velocity-fill)"
                      isAnimationActive={false}
                    />
                    <ReferenceDot
                      x="Oct"
                      y={octValue}
                      r={5}
                      fill="#E45809"
                      stroke="#F5C518"
                      strokeWidth={2.5}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="chart-milestones">
                <div className="xray-tray">
                  <span className="mono milestone-month">MAR</span>
                  <span>StringRay peak</span>
                  <strong className="mono">
                    {formatNumber(marValue)} {metric.unit}
                  </strong>
                </div>
                <div className="xray-tray">
                  <span className="mono milestone-month">JUL</span>
                  <span>Quiet summer rebuild</span>
                  <strong className="mono">
                    {formatNumber(julValue)} {metric.unit}
                  </strong>
                </div>
                <div className="xray-tray milestone-peak">
                  <span className="mono milestone-month">OCT</span>
                  <span>Autonomous fleet explosion</span>
                  <strong className="mono">
                    {formatNumber(octValue)} {metric.unit} · peak
                  </strong>
                </div>
              </div>
            </div>
            <div className="repos-card xray-plate">
              <div className="repos-title">
                <h3>Top public repositories</h3>
                <span className="small-label">{metric.label.toUpperCase()}</span>
              </div>
              <div className="repo-bars">
                {[...publicRepos]
                  .sort((a, b) => {
                    const k =
                      metric.key === "unique_commits"
                        ? "unique_shas_2026"
                        : metric.key === "merged_prs"
                          ? "merged_prs_2026"
                          : "releases_2026";
                    return b[k] - a[k];
                  })
                  .slice(0, 6)
                  .map((r, i) => {
                    const k =
                      metric.key === "unique_commits"
                        ? "unique_shas_2026"
                        : metric.key === "merged_prs"
                          ? "merged_prs_2026"
                          : "releases_2026";
                    const max = Math.max(...publicRepos.map((a) => a[k]));
                    return (
                      <a
                        key={r.full_name}
                        href={`https://github.com/${r.full_name}`}
                        target="_blank"
                        rel="noreferrer"
                        className="repo-row"
                      >
                        <div className="repo-row-top">
                          <span>
                            <span className="repo-rank mono">0{i + 1}</span>
                            {r.full_name}
                          </span>
                          <span className="mono">{formatNumber(r[k])}</span>
                        </div>
                        <div className="bar-track">
                          <div
                            className="bar-fill"
                            style={{ width: `${max > 0 ? Math.max((r[k] / max) * 100, 2) : 0}%` }}
                          />
                        </div>
                      </a>
                    );
                  })}
              </div>
              <div className="public-note mono">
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
            text={`${totalArcCount} pivotal moments. The failures that made the guardrails. The breakthroughs that followed.`}
          />
          <div className="arc-controls xray-tray">
            <Pills
              label="Arc filters"
              items={[
                { key: "all", label: `All (${totalArcCount})` },
                { key: "pinnacle", label: `Pinnacles (${pinnacleCount})` },
                { key: "failure", label: `Failures & Pivots (${failureCount})` },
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
            <div className="arc-table-header mono">
              <span>DATE / CT</span>
              <span>TURNING POINT</span>
              <span>GUARDRAIL / OUTCOME</span>
              <span>RECEIPT</span>
            </div>
            {nodes.map((n) => (
              <article key={`${n.date}${n.title}`} className={`arc-row xray-plate kind-${n.kind}`}>
                <div className="arc-date mono">
                  <span className={`timeline-dot ${n.kind}`} />
                  {shortDate(n.date)}
                  <span className="date-year">2026</span>
                </div>
                <div className="arc-event">
                  <span
                    className={`event-badge mono ${n.kind} ${n.tag.includes("Pivot") || n.tag.includes("Dead-End") ? "pivot" : ""}`}
                  >
                    {n.kind === "pinnacle" ? <Trophy size={10} /> : <CircleDot size={10} />}{" "}
                    {n.kind === "failure" ? `LESSON / ${n.tag.toUpperCase()}` : n.tag.toUpperCase()}
                  </span>
                  <h3>{n.title}</h3>
                </div>
                <p className="arc-detail xray-tray">{n.detail}</p>
                <Receipt href={n.receipt_url}>{n.receipt_label}</Receipt>
              </article>
            ))}
            {nodes.length === 0 && (
              <div className="empty-state xray-plate">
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
            SHOWING {nodes.length} OF {totalArcCount} VERIFIED MOMENTS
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
              <span className="section-tag gold mono">
                <Trophy size={14} /> {pinnacleCount} PINNACLES / 33 TRIUMPHS
              </span>
            }
          />
          <div className="pinnacle-grid">
            {pinnacleNodes.map((n, i) => (
              <article className="pinnacle-card xray-plate" key={n.title}>
                <div className="pinnacle-top">
                  <span className="pinnacle-serial">P{i + 1}</span>
                  <span className="mono pinnacle-date">
                    {shortDate(n.date).toUpperCase()} / 2026
                  </span>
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
              [formatNumber(kpis.x_authored_impressions_2026), "Authored impressions"],
              [formatNumber(kpis.x_authored_posts_2026), "Authored posts"],
              ["1,266", "Authored likes"],
              ["81%", "@0xRayAI output after Sep 13"],
            ].map(([v, l]) => (
              <div key={l} className="xray-plate">
                <span className="x-stat-value">{v}</span>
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
                <a
                  className="x-post xray-plate"
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  key={p.url}
                >
                  <div className="x-post-top">
                    <span
                      className={
                        p.account === "@Blaze0x1"
                          ? "account-avatar is-blaze"
                          : "account-avatar is-xray mono"
                      }
                    >
                      {p.account === "@Blaze0x1" ? "🔥" : "0x"}
                    </span>
                    <strong>{p.account}</strong>
                    <span className="mono">{shortDate(p.date)}</span>
                    <ArrowUpRight size={14} />
                  </div>
                  <p>{p.note}</p>
                  <div className="x-post-bottom">
                    <Radio size={13} />
                    <strong className="mono">{formatNumber(p.impressions)}</strong>
                    <span>impressions</span>
                    <span className="post-link mono">
                      View on X <ArrowUpRight size={12} />
                    </span>
                  </div>
                </a>
              ))}
          </div>
          <div className="ecosystem xray-tray">
            <span className="small-label">ECOSYSTEM CONVERSATIONS</span>
            <a href="https://x.com/grok" target="_blank" rel="noreferrer">
              @grok <span className="mono">236 replies</span>
            </a>
            <a href="https://x.com/aixbt_agent" target="_blank" rel="noreferrer">
              @aixbt_agent <span className="mono">23 mentions</span>
            </a>
            <a href="https://x.com/boardyai" target="_blank" rel="noreferrer">
              @boardyai <span className="mono">8-post Q&A</span>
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
              <span className="section-tag mono">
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
                      ? "incoming mono"
                      : "fleet-count mono"
                  }
                >
                  {f.id === "all"
                    ? totalSeatCount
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
                { key: "dist", label: "Outreach & Research" },
                { key: "trade", label: "Personal & Trade" },
              ]}
              value={group}
              change={(v) => update("group", v)}
            />
            <span className="mono seat-counter">{seats.length} SEATS</span>
          </div>
          <div className="seat-grid">
            {seats.map((s) => (
              <SeatCard key={s.id} seat={s} />
            ))}
          </div>
          {seats.length === 0 && (
            <div className="empty-state fleet-empty xray-plate">
              <XRayLogo variant="mark" width={40} />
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
        <OrgRollup />
        <section id="media" className="report-section media-section">
          <SectionTitle
            number="07"
            label="THE RECAP"
            title="The year, brought to life."
            text="Fleet celebration art and video recaps — all in one place."
          />
          <div className="media-grid">
            {fleetData.doodle_images.length > 0 ? (
              fleetData.doodle_images.map((m, i) => (
                <figure key={m.path} className="xray-plate">
                  <img
                    src={m.path}
                    alt={m.alt ?? `Fleet recap illustration ${i + 1}`}
                    loading="lazy"
                  />
                  <figcaption>{m.caption ?? "Fleet recap artwork"}</figcaption>
                </figure>
              ))
            ) : (
              <div className="media-pending xray-plate">
                <ImageIcon size={25} />
                <div>
                  <h3>Doodle’s celebration gallery</h3>
                  <p>Recap artwork will appear with the media drop.</p>
                </div>
                <span className="incoming mono">Incoming</span>
              </div>
            )}
            {fleetData.video_clips.length > 0 ? (
              fleetData.video_clips.map((m) => (
                <figure key={m.path} className="xray-plate">
                  <video
                    src={m.path}
                    controls
                    playsInline
                    preload="metadata"
                    {...(m.poster ? { poster: m.poster } : {})}
                  />
                  <figcaption>{m.caption ?? "2026 fleet video recap"}</figcaption>
                </figure>
              ))
            ) : (
              <div className="media-pending xray-plate">
                <Play size={25} />
                <div>
                  <h3>The 2026 fleet film</h3>
                  <p>A place for the year’s H.264 / AAC video recaps.</p>
                </div>
                <span className="incoming mono">Incoming</span>
              </div>
            )}
          </div>
        </section>
        <div className="closing-statement">
          <div className="bifrost-underline closing-bifrost-rail" aria-hidden="true" />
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
            <XRayLogo width={84} className="brand-wordmark" />
            <span className="brand-divider" />
            <span className="brand-blaze">BLAZE🔥</span>
          </a>
          <p>2026 Year in Review & Fleet Amalgamation</p>
          <Receipt href="https://github.com/0xRayAI/xray">
            <Github size={14} /> Public receipts
          </Receipt>
        </div>
        <div className="verification-bar xray-tray">
          <ShieldCheck size={16} className="verification-shield" />
          <span className="verification-label mono">MANIFEST RECEIPTS</span>
          <span className="mono">
            bundle_root <code>{fleetData.bundle_root ?? "awaiting manifest"}</code>
          </span>
          <span className="mono">
            builderCodeHash <code>{fleetData.builderCodeHash ?? "awaiting manifest"}</code>
          </span>
        </div>
        <div className="footer-bottom mono">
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
    <article className="seat-card xray-plate">
      <CornerRivets />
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
            <span className="portrait-note mono">PORTRAIT PENDING</span>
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
        <span className="seat-role mono">{s.role}</span>
        <div className="small-label">2026 HIGHLIGHT</div>
        <p>{s.highlight}</p>
        <div className="seat-lesson xray-tray">
          <span className="small-label">THE HARD LESSON</span>
          <p>“{s.lesson}”</p>
        </div>
        {s.report && <Receipt href={s.report}>Read member report</Receipt>}
        {s.receipt && <Receipt href={s.receipt}>Public receipt</Receipt>}
      </div>
    </article>
  );
}
