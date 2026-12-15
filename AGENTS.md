# Repository guidance

- Use TypeScript and Node.js 24.11 or newer in the Node.js 24 release line.
- Keep OpenClaw storage interpretation inside OpenClaw. Do not parse private JSONL or SQLite layouts.
- Map only observed public bundle facts. Do not invent timestamps, messages, retries, rewards, or lineage.
- Omit explanatory source comments by default. Use clear names and code to express intent. Test important invariants
  such as deterministic event output from observed public bundle facts.
- When removing comments, preserve documentation, licenses, legal notices, shebangs and machine-readable directives,
  including compiler, build, lint, type and coverage annotations. Keep provenance records and synthetic fixture data
  intact. Remove blank lines and trailing spaces left by the deleted comments.
- Keep output deterministic and owner-only.
- Run `npm run check`, `npm run mutate`, `npm run slophammer`, `npm run validate:harbor`, and `npm run smoke:cli` before release.
- Read `CONTRIBUTING.md` before changing code. Use npm and preserve `package-lock.json`.
- Add an `Unreleased` changelog entry for user-visible or operational changes.
- Keep fixtures synthetic. Never commit real session bundles, credentials, or private paths.
- Use the shared [autoreview skill](.agents/skills/autoreview/SKILL.md) when an independent review is requested; keep repo-specific validation here and shared fixes in `openclaw/agent-skills`.
- Hosted CI runs the release gates. Do not invent a Crabbox runner or add credentials without configuring and verifying the integration.
- Publish only through `.github/workflows/publish.yml`; keep its npm trusted-publisher identity aligned with the package settings.
