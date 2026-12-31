import rollup from "@/data/repos-rollup.json";
import chronos from "@/data/chronos.json";

export type RollupTotals = {
  repos: number;
  public_repos: number;
  private_repos: number;
  active_repos: number;
  new_in_2026: number;
  commits_2026: number;
  unique_commits: number;
  merged_prs: number;
  releases: number;
};

export type OwnerRollup = RollupTotals & { owner: string };

export type PublicRepo = {
  name: string;
  full_name: string;
  owner: string;
  new_in_2026: boolean;
  active_in_2026: boolean;
  commits_2026: number;
  unique_shas_2026: number;
  merged_prs_2026: number;
  releases_2026: number;
};

const MONTH_LABELS: Record<string, string> = {
  "01": "Jan",
  "02": "Feb",
  "03": "Mar",
  "04": "Apr",
  "05": "May",
  "06": "Jun",
  "07": "Jul",
  "08": "Aug",
  "09": "Sep",
  "10": "Oct",
  "11": "Nov",
  "12": "Dec",
};

export const rollupTotals: RollupTotals = rollup.totals;
export const rollupOwners: OwnerRollup[] = rollup.owners;
export const rollupNote: string = rollup.note;

export const monthlySeries = rollup.monthly.map((m) => ({
  month: m.month,
  label: MONTH_LABELS[m.month.slice(5)] ?? m.month,
  unique_commits: m.unique_commits,
  merged_prs: m.merged_prs,
  releases: m.releases,
  commits: m.commits,
}));

export const publicRepos: PublicRepo[] = rollup.public_repos.map((r) => ({
  name: r.name,
  full_name: r.full_name,
  owner: r.owner,
  new_in_2026: r.new_in_2026,
  active_in_2026: r.active_in_2026,
  commits_2026: r.commits_2026,
  unique_shas_2026: r.unique_shas_2026,
  merged_prs_2026: r.merged_prs_2026,
  releases_2026: r.releases_2026,
}));

export function publicReposForOwner(owner: string): PublicRepo[] {
  return publicRepos
    .filter((r) => r.owner === owner)
    .sort(
      (a, b) => b.unique_shas_2026 - a.unique_shas_2026 || a.full_name.localeCompare(b.full_name),
    );
}

/** Repositories left out of the By Org list: forks, or repositories that were private or unavailable when checked. */
export const orgListExcluded: ReadonlySet<string> = new Set([
  "alpha-fi/cheddar-auth",
  "alpha-fi/cheddar-checkers",
  "alpha-fi/cheddar-checkers-ui",
  "alpha-fi/cheddar-draw",
  "alpha-fi/cheddar-marketcap",
  "alpha-fi/cheddar-nft-farming-contract",
  "alpha-fi/cheddar-nft-minter",
  "alpha-fi/cheddar-tic-tac-toe-ui",
  "alpha-fi/linkdrop-proxy",
  "alpha-fi/nearkat",
  "alpha-fi/nft-frontend-starter",
  "htafolla/WordPress",
  "htafolla/antigravity-awesome-skills",
  "htafolla/awesome-opencode",
  "htafolla/cheddar",
  "htafolla/color-names",
  "htafolla/crypto-ecosystems",
  "htafolla/cucumberswap",
  "htafolla/diversifying-staking-pool",
  "htafolla/docs",
  "htafolla/docs-1",
  "htafolla/initial-contracts",
  "htafolla/litecoin",
  "htafolla/loafwallet-android",
  "htafolla/near-cli",
  "htafolla/near-contract-helper",
  "htafolla/near-validators-scoreboard",
  "htafolla/near-wallet",
  "htafolla/nearup",
  "htafolla/next-sdk",
  "htafolla/open-shards-faucet",
  "htafolla/phase2-validator-votes",
  "htafolla/place",
  "htafolla/plugin-marketplace",
  "htafolla/stakewars",
  "htafolla/stakewars-iii",
  "htafolla/wait-for-it",
  "htafolla/web-starter-kit",
  "near-ndc/astra",
]);
const listedByOrg = (r: PublicRepo) => !orgListExcluded.has(r.full_name);

/** Public repos whose owner is not one of the rollup owner buckets (for example a single outside repo). */
export function publicReposOutsideOwners(): PublicRepo[] {
  const owners = new Set(rollupOwners.map((o) => o.owner));
  return publicRepos.filter((r) => !owners.has(r.owner));
}

/** The By Org list shows only repositories verified as public and not forks. */
export function orgListRepos(repos: PublicRepo[]): PublicRepo[] {
  return repos.filter(listedByOrg);
}

/** Owner aggregates without the repositories hidden from the By Org list.
 * Public counts come from the retained repositories; private work remains an aggregate. */
function withoutHiddenRepos(base: RollupTotals, excluded: PublicRepo[]): RollupTotals {
  const sum = (f: (r: PublicRepo) => number) => excluded.reduce((n, r) => n + f(r), 0);
  return {
    ...base,
    repos: base.repos - excluded.length,
    public_repos: base.public_repos - excluded.length,
    active_repos: base.active_repos - sum((r) => Number(r.active_in_2026)),
    new_in_2026: base.new_in_2026 - sum((r) => Number(r.new_in_2026)),
    commits_2026: base.commits_2026 - sum((r) => r.commits_2026),
    unique_commits: base.unique_commits - sum((r) => r.unique_shas_2026),
    merged_prs: base.merged_prs - sum((r) => r.merged_prs_2026),
    releases: base.releases - sum((r) => r.releases_2026),
  };
}

export const orgListOwners: OwnerRollup[] = rollupOwners.map((org) => ({
  ...withoutHiddenRepos(
    org,
    publicReposForOwner(org.owner).filter((r) => !listedByOrg(r)),
  ),
  owner: org.owner,
}));

export const orgListTotals: RollupTotals = withoutHiddenRepos(
  rollupTotals,
  publicRepos.filter((r) => !listedByOrg(r)),
);

export const chronosData = chronos;

export function chronosMonthly() {
  return chronos.monthly_2026_utc.map((m) => ({
    month: m.month,
    label: MONTH_LABELS[m.month.slice(5)] ?? m.month,
    commits: m.commits,
    merged_prs: m.merged_prs,
    releases: m.releases,
  }));
}

export function repoUrl(fullName: string) {
  return `https://github.com/${fullName}`;
}
