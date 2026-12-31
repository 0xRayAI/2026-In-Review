import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ChronosDeepDive, OrgRollup } from "@/components/ReviewSections";
import rollup from "@/data/repos-rollup.json";
import chronos from "@/data/chronos.json";
import { monthlySeries, orgListExcluded, publicRepos, rollupTotals } from "@/lib/rollup";

describe("All-repos rollup", () => {
  it("reads hero totals from the rollup JSON", () => {
    expect(rollupTotals).toEqual(rollup.totals);
    expect(rollupTotals.repos).toBe(rollup.totals.repos);
    expect(rollupTotals.active_repos).toBe(rollup.totals.active_repos);
    expect(rollupTotals.new_in_2026).toBe(rollup.totals.new_in_2026);
    expect(rollupTotals.unique_commits).toBe(rollup.totals.unique_commits);
    expect(rollupTotals.merged_prs).toBe(rollup.totals.merged_prs);
    expect(rollupTotals.releases).toBe(rollup.totals.releases);
    expect(monthlySeries.map((m) => m.unique_commits)).toEqual(
      rollup.monthly.map((m) => m.unique_commits),
    );
  });

  it("renders org totals and the public repo list from the rollup JSON", () => {
    render(<OrgRollup />);
    expect(screen.getByRole("heading", { name: "All the work, by org." })).toBeTruthy();
    expect(document.getElementById("orgs")).toBeTruthy();
    for (const org of rollup.owners) {
      expect(screen.getByText(org.owner)).toBeTruthy();
    }
    for (const repo of rollup.public_repos) {
      if (orgListExcluded.has(repo.full_name)) {
        expect(screen.queryByText(repo.full_name)).toBeNull();
      } else {
        expect(screen.getByText(repo.full_name)).toBeTruthy();
      }
    }
    expect(screen.getAllByText("NEW 2026").length).toBe(
      rollup.public_repos.filter((r) => r.new_in_2026 && !orgListExcluded.has(r.full_name)).length,
    );
  });

  it("keeps fixture private names out of the public repo list", () => {
    const fixturePrivate = ["example/forbiddenterm-private", "example/another-private"];
    const names = publicRepos.map((r) => r.full_name.toLowerCase());
    for (const name of fixturePrivate) {
      expect(names).not.toContain(name);
    }
    render(<OrgRollup />);
    const text = document.body.textContent?.toLowerCase() ?? "";
    for (const name of fixturePrivate) {
      expect(text).not.toContain(name);
    }
  });
});

describe("Chronos deep dive", () => {
  it("renders the featured title, stats, and milestone links from chronos JSON", () => {
    render(<ChronosDeepDive />);
    expect(
      screen.getByRole("heading", { name: "Chronos · Temporal Resonance Engine" }),
    ).toBeTruthy();
    expect(screen.getByText(chronos.readme.tagline_verbatim)).toBeTruthy();
    expect(document.getElementById("chronos")).toBeTruthy();
    for (const milestone of chronos.milestones) {
      const links = screen
        .getAllByRole("link")
        .filter((a) => a.getAttribute("href") === milestone.url);
      expect(links.length).toBeGreaterThan(0);
    }
    expect(
      screen.getAllByRole("link").some((a) => a.getAttribute("href") === chronos.issue_33.url),
    ).toBe(true);
    expect(
      screen.getAllByRole("link").some((a) => a.getAttribute("href") === chronos.pull_34.url),
    ).toBe(true);
    expect(screen.getByText(/ISSUE #33/)).toBeTruthy();
    expect(screen.getByText(/PULL REQUEST #34/)).toBeTruthy();
  });
});
