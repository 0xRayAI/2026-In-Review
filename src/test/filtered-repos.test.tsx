import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import * as rollupLib from "@/lib/rollup";
import rollup from "@/data/repos-rollup.json";
import { routeTree } from "@/routeTree.gen";

describe("Filtered repository leaderboard and totals", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
    vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(() => Promise.resolve());
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("excludes filtered repositories from the leaderboard and totals", async () => {
    const router = createRouter({
      routeTree,
      context: { queryClient: new QueryClient() },
      history: createMemoryHistory({ initialEntries: ["/"] }),
    });
    await router.load();
    render(
      <QueryClientProvider client={new QueryClient()}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    );

    await screen.findByText("Interactive report ready");

    const excluded = rollupLib.orgListExcluded;
    const leaderboard = document.querySelector("#velocity .repos-card")!;
    expect(leaderboard).toBeTruthy();

    const velocity = document.querySelector("#velocity")!;
    const checks = [
      { label: "Unique commits", key: "unique_shas_2026" },
      { label: "Merged PRs", key: "merged_prs_2026" },
      { label: "Releases", key: "releases_2026" },
    ] as const;

    for (const check of checks) {
      const button = Array.from(velocity.querySelectorAll("button")).find(
        (b) => b.textContent === check.label,
      )!;
      fireEvent.click(button);
      const expected = rollup.public_repos
        .filter((r) => !excluded.has(r.full_name))
        .sort((a, b) => b[check.key] - a[check.key])
        .slice(0, 6);
      const initialNames = Array.from(leaderboard.querySelectorAll(".repo-row")).map((row) =>
        row.getAttribute("href")!.replace("https://github.com/", ""),
      );
      expect(initialNames.filter((name) => excluded.has(name))).toEqual([]);
      await waitFor(() => {
        const rows = Array.from(leaderboard.querySelectorAll(".repo-row"));
        const names = rows.map((row) =>
          row.getAttribute("href")!.replace("https://github.com/", ""),
        );
        expect(names).toEqual(expected.map((r) => r.full_name));
        expect(names.filter((name) => excluded.has(name))).toEqual([]);
        const max = Math.max(
          ...rollup.public_repos.filter((r) => !excluded.has(r.full_name)).map((r) => r[check.key]),
        );
        rows.forEach((row, i) => {
          const width = (row.querySelector(".bar-fill") as HTMLElement).style.width;
          const wanted = max > 0 ? Math.max((expected[i]![check.key] / max) * 100, 2) : 0;
          expect(parseFloat(width)).toBeCloseTo(wanted, 3);
        });
      });
    }

    // The KPI grid is removed, so inspect the constant the page uses for its totals.
    const sourcePath = path.resolve(process.cwd(), "src/routes/index.tsx");
    const source = ts.createSourceFile(
      sourcePath,
      fs.readFileSync(sourcePath, "utf8"),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    let totalName = "";
    const visit = (node: ts.Node) => {
      if (
        ts.isVariableDeclaration(node) &&
        ts.isIdentifier(node.name) &&
        node.name.text === "totals" &&
        node.initializer &&
        ts.isIdentifier(node.initializer)
      ) {
        totalName = node.initializer.text;
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
    const totals = (rollupLib as unknown as Record<string, typeof rollupLib.rollupTotals>)[
      totalName
    ]!;
    expect(totals).toBeTruthy();
    const removed = rollup.public_repos.filter((r) => excluded.has(r.full_name));
    expect(removed.length).toBeGreaterThan(0);
    expect(totals.public_repos).toBe(rollup.totals.public_repos - removed.length);
    expect(totals.unique_commits).toBe(
      rollup.totals.unique_commits - removed.reduce((n, r) => n + r.unique_shas_2026, 0),
    );
    expect(totals.commits_2026).toBe(
      rollup.totals.commits_2026 - removed.reduce((n, r) => n + r.commits_2026, 0),
    );
  });
});
