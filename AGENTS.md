<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Cursor Cloud specific instructions

- Install dependencies with Bun, not npm. The lockfile is `bun.lock`. Put `bun` on the default PATH (`/usr/local/bin`) because login shells do not load `~/.bashrc`.
- Dev server: `bun run dev` (Next.js 16). It listens on `0.0.0.0:3000`.
- `bun x tsc --noEmit` and `bun run lint` pass cleanly (run `bun run build` or `bunx next typegen` first if `next-env.d.ts` has not been generated yet).
- All routes and `bun run build` run without extra credentials. PostHog stays off unless `NEXT_PUBLIC_POSTHOG_KEY` is set.
