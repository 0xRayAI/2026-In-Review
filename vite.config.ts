// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

const isStatic = process.env["STATIC_EXPORT"] === "1";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    ...(isStatic ? { router: { basepath: "/2026" } } : {}),
  },
  ...(isStatic
    ? {
        vite: { base: "/2026/" },
        nitro: {
          preset: "cloudflare-module",
          output: {
            dir: ".static-build",
            publicDir: ".static-build/public",
            serverDir: ".static-build/server",
          },
        },
        plugins: [
          {
            name: "static-export-public-css",
            enforce: "pre" as const,
            transform(code: string, id: string) {
              if (!id.split("?")[0]?.endsWith("/src/styles.css")) return null;
              return {
                code: code.replace(
                  /url\((["']?)\/(assets\/[^)"']*)\1\)/g,
                  (_match, quote: string, asset: string) =>
                    "url(" + quote + "/2026/" + asset + quote + ")",
                ),
                map: null,
              };
            },
          },
        ],
      }
    : {}),
});
