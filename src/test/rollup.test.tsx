import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ChronosDeepDive, OrgRollup } from "@/components/ReviewSections";
import rollup from "@/data/repos-rollup.json";
import chronos from "@/data/chronos.json";
import {
  monthlySeries,
  orgListExcluded,
  orgListOwners,
  orgListTotals,
  publicRepos,
  rollupTotals,
} from "@/lib/rollup";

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

  it("derives By Org counts from the same filtered repository list", () => {
    for (const org of orgListOwners) {
      if (org.owner === "outside") continue;
      const listed = rollup.public_repos.filter(
        (r) => r.owner === org.owner && !orgListExcluded.has(r.full_name),
      );
      expect(org.public_repos).toBe(listed.length);
    }
    expect(orgListTotals.public_repos).toBe(
      rollup.public_repos.filter((r) => !orgListExcluded.has(r.full_name)).length,
    );
    const owner = orgListOwners.find((o) => o.owner === "htafolla")!;
    expect(owner.public_repos).toBe(17);
    render(<OrgRollup />);
    const card = screen.getByRole("heading", { name: "htafolla" }).closest("article")!;
    expect(card.querySelectorAll(".org-repo-list a")).toHaveLength(owner.public_repos);
    expect(card.textContent).toContain("17 / 40");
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
    expect(
      screen.getByText((_, el) =>
        Boolean(
          el?.classList.contains("chronos-tagline") &&
          el.textContent === chronos.readme.tagline_verbatim.replaceAll("**", ""),
        ),
      ),
    ).toBeTruthy();
    expect(screen.getByText("v5.1").tagName).toBe("STRONG");
    expect(document.getElementById("chronos-deep-dive")).toBeTruthy();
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
