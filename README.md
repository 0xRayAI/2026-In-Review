# Blaze🔥 — 2026 Year in Review & Fleet Amalgamation

Public-safe, receipt-linked interactive report tracking Blaze🔥’s 2026 progression from single CLI coding harnesses to verified autonomous multi-agent fleets (**Blaze🔥 SC Fleet**, **0xRayAI Fleet**, and **Arch1 Local**).

## Tech Stack
- **Framework:** TanStack Start + TanStack Router (React 19, Vite 8, Nitro)
- **Visual System:** Canonical 0xRay cast-iron & cyan-stencil industrial console (`#08090B` void, `#16171A` slab, `#5AD6DE` HUD cyan, `#E45809` hazard orange, `#F5C518` brass, 6-color Bifrost rail)
- **Charts & Validation:** Recharts, Zod, Vitest
- **Package Manager:** Bun (`bun.lock`)

## Quickstart

```bash
bun install --frozen-lockfile
npm run dev
```

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start local Vite dev server |
| `npm run build` | Build client + SSR + Nitro bundle into `.output/` |
| `npm run preview` | Serve the built `.output/` SSR + static bundle locally (default `http://127.0.0.1:4173`) |
| `npx tsc --noEmit` | TypeScript strict typecheck |
| `npm run lint` | ESLint + Prettier verification |
| `npm test` | Run Vitest suite (report logic, SSR query coercion, Wave-1 manifest contract, self-hosted assets) |
| `npm run sync:amalgamation` | Sync a Wave-1 `0xRayAI/xray` amalgamation drop into `public/` |
| `npm run check:privacy` | Verify zero secrets, zero local paths, zero broken manifest assets, and optional private-repo leak check |

## Wave-1 Amalgamation Drop Sync

To ingest a new multi-fleet drop built by `0xRayAI/xray` Amalgamation Wave 1:

```bash
npm run sync:amalgamation -- \
  --manifest /path/to/out/amalgamation-manifest.json \
  --root /path/to/amalgamation-root \
  --out public
```

The sync script validates that every referenced portrait, member report, seat receipt, collage, and media file exists inside `--root`, copies them under `public/amalgamation/` with clean web-relative paths, preserves `bundle_root`, `builderCodeHash`, `itemHash`, and `artifactHash`, and updates `public/amalgamation-manifest.json`.

## Public-Safe Privacy Gate

Before publishing or opening a PR, run:

```bash
npm run check:privacy
```

When a local private-repo index is available off-repo, pass `--private-repos-index <path>` to verify zero private repository names appear anywhere in `public/` or `src/`. Never commit private repository indexes or local workspace paths to this repository.
