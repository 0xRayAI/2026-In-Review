import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowUpRight, Github } from "lucide-react";
import {
  chronosData,
  chronosMonthly,
  orgListOwners,
  orgListRepos,
  orgListTotals,
  publicReposForOwner,
  publicReposOutsideOwners,
  repoUrl,
  rollupNote,
} from "@/lib/rollup";
import { formatNumber, shortDate } from "@/lib/report";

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

function kindLabel(url: string) {
  if (url.includes("/issues/")) return "ISSUE";
  if (url.includes("/pull/")) return "PULL REQUEST";
  if (url.includes("/releases/")) return "RELEASE";
  return "RECEIPT";
}

export function ChronosDeepDive() {
  const monthly = chronosMonthly();
  const readme = chronosData.readme;
  return (
    <section id="chronos-deep-dive" className="report-section chronos-section">
      <div className="section-heading">
        <div>
          <div className="eyebrow">
            <span>FEATURED</span> / DEEP DIVE
          </div>
          <h2>Chronos · Temporal Resonance Engine</h2>
          <p className="chronos-tagline">
            {readme.tagline_verbatim
              .split(/(\*\*[^*]+\*\*)/g)
              .map((part, i) =>
                part.startsWith("**") && part.endsWith("**") ? (
                  <strong key={i}>{part.slice(2, -2)}</strong>
                ) : (
                  part
                ),
              )}
          </p>
        </div>
        <span className="section-tag mono">{chronosData.repository}</span>
      </div>
      <div className="chronos-panel xray-console-bezel">
        <CornerRivets />
        <div className="chronos-inner xray-tray">
          <p className="chronos-lede">{readme.first_section_verbatim}</p>
          <div className="chronos-stats">
            {[
              [chronosData.commits_2026, "2026 commits"],
              [chronosData.merged_prs_2026, "Merged PRs"],
              [chronosData.releases_2026, "Releases"],
            ].map(([value, label]) => (
              <div className="xray-plate chronos-stat" key={String(label)}>
                <span className="kpi-number">{formatNumber(Number(value))}</span>
                <span className="mono">{label}</span>
              </div>
            ))}
          </div>
          <div className="chronos-links">
            <a className="receipt" href={chronosData.url} target="_blank" rel="noreferrer">
              <Github size={14} /> {chronosData.repository} <ArrowUpRight size={13} />
            </a>
            <a
              className="receipt"
              href={`${chronosData.url}/releases`}
              target="_blank"
              rel="noreferrer"
            >
              Releases <ArrowUpRight size={13} />
            </a>
          </div>
          <div
            className="chart-wrap xray-tray chronos-chart"
            role="img"
            aria-label={`${chronosData.repository} monthly 2026 commits`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthly} margin={{ top: 16, right: 12, bottom: 0, left: -18 }}>
                <defs>
                  <linearGradient id="chronos-fill" x1="0" y1="0" x2="0" y2="1">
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
                  formatter={(value: number) => [formatNumber(value), "Commits"]}
                />
                <Area
                  type="monotone"
                  dataKey="commits"
                  stroke="#3DE0E8"
                  strokeWidth={2.5}
                  fill="url(#chronos-fill)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <ol className="chronos-timeline">
            {chronosData.milestones.map((m) => (
              <li key={`${m.date}-${m.url}`} className="chronos-milestone xray-plate">
                <span className="mono chronos-date">{shortDate(m.date).toUpperCase()} / 2026</span>
                <span className="mono chronos-kind">{kindLabel(m.url)}</span>
                <p>{m.what}</p>
                <a className="receipt" href={m.url} target="_blank" rel="noreferrer">
                  {m.url.replace("https://github.com/", "")} <ArrowUpRight size={13} />
                </a>
              </li>
            ))}
          </ol>
          <div className="chronos-case xray-tray">
            <div>
              <span className="mono chronos-kind">ISSUE #{chronosData.issue_33.number}</span>
              <h3>{chronosData.issue_33.title}</h3>
              <p>{chronosData.issue_33.summary}</p>
              <a
                className="receipt"
                href={chronosData.issue_33.url}
                target="_blank"
                rel="noreferrer"
              >
                Issue #{chronosData.issue_33.number} <ArrowUpRight size={13} />
              </a>
            </div>
            <div>
              <span className="mono chronos-kind">PULL REQUEST #{chronosData.pull_34.number}</span>
              <h3>{chronosData.pull_34.title}</h3>
              <p>{chronosData.pull_34.summary}</p>
              <a
                className="receipt"
                href={chronosData.pull_34.url}
                target="_blank"
                rel="noreferrer"
              >
                PR #{chronosData.pull_34.number} <ArrowUpRight size={13} />
              </a>
            </div>
          </div>
          <div className="chronos-releases">
            {chronosData.releases.map((rel) => (
              <a key={rel.tag} className="receipt" href={rel.url} target="_blank" rel="noreferrer">
                {rel.tag} <ArrowUpRight size={12} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function RepoList({ repos }: { repos: ReturnType<typeof publicReposForOwner> }) {
  if (repos.length === 0) return null;
  return (
    <ul className="org-repo-list">
      {repos.map((repo) => (
        <li key={repo.full_name}>
          <a href={repoUrl(repo.full_name)} target="_blank" rel="noreferrer">
            {repo.full_name}
          </a>
          {repo.new_in_2026 && <span className="new-badge mono">NEW 2026</span>}
          <span className="mono org-repo-meta">
            {formatNumber(repo.unique_shas_2026)} commits · {formatNumber(repo.merged_prs_2026)} PRs
            · {formatNumber(repo.releases_2026)} releases
          </span>
        </li>
      ))}
    </ul>
  );
}

export function OrgRollup() {
  const outside = orgListRepos(publicReposOutsideOwners());
  return (
    <section id="orgs" className="report-section">
      <div className="section-heading">
        <div>
          <div className="eyebrow">
            <span>ALL REPOS</span> / BY ORG
          </div>
          <h2>All the work, by org.</h2>
          <p>
            {formatNumber(orgListTotals.repos)} repositories ·{" "}
            {formatNumber(orgListTotals.public_repos)} public ·{" "}
            {formatNumber(orgListTotals.private_repos)} private ·{" "}
            {formatNumber(orgListTotals.active_repos)} active ·{" "}
            {formatNumber(orgListTotals.new_in_2026)} new in 2026.
          </p>
        </div>
      </div>
      <div className="org-grid">
        {orgListOwners.map((org) => (
          <article className="org-card xray-plate" key={org.owner}>
            <CornerRivets />
            <h3>{org.owner}</h3>
            <dl className="org-stats">
              <div>
                <dt>Repos</dt>
                <dd className="mono">{formatNumber(org.repos)}</dd>
              </div>
              <div>
                <dt>Public / private</dt>
                <dd className="mono">
                  {formatNumber(org.public_repos)} / {formatNumber(org.private_repos)}
                </dd>
              </div>
              <div>
                <dt>Active</dt>
                <dd className="mono">{formatNumber(org.active_repos)}</dd>
              </div>
              <div>
                <dt>New in 2026</dt>
                <dd className="mono">{formatNumber(org.new_in_2026)}</dd>
              </div>
              <div>
                <dt>Unique commits</dt>
                <dd className="mono">{formatNumber(org.unique_commits)}</dd>
              </div>
              <div>
                <dt>Merged PRs</dt>
                <dd className="mono">{formatNumber(org.merged_prs)}</dd>
              </div>
              <div>
                <dt>Releases</dt>
                <dd className="mono">{formatNumber(org.releases)}</dd>
              </div>
            </dl>
            {org.private_repos > 0 && (
              <p className="org-private mono">
                Private work: {formatNumber(org.private_repos)} repositories, shown only as this
                aggregate.
              </p>
            )}
            <RepoList repos={orgListRepos(publicReposForOwner(org.owner))} />
          </article>
        ))}
      </div>
      {outside.length > 0 && (
        <div className="org-outside xray-plate">
          <h3>Other public repositories</h3>
          <RepoList repos={outside} />
        </div>
      )}
      <p className="public-note mono">{rollupNote}</p>
    </section>
  );
}
