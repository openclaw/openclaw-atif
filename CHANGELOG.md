# Changelog

## Unreleased

## 0.1.9 — 2026-12-22

**Highlights:** `convert --session-key <key>` ignored the filter, exported the graph root and exited 0, so you could share a different session than you requested. It now rejects the option before writing output. CodeQL also fixes token redaction in debug artifacts.

[npm 0.1.9](https://www.npmjs.com/package/@openclaw/openclaw-atif/v/0.1.9) · [tarball](https://registry.npmjs.org/@openclaw/openclaw-atif/-/openclaw-atif-0.1.9.tgz) · [integrity metadata](https://registry.npmjs.org/@openclaw%2Fopenclaw-atif/0.1.9) · [CI](https://github.com/openclaw/openclaw-atif/actions/workflows/ci.yml)

- Reject whitespace-only CLI values and options for the wrong command before starting OpenClaw or writing output. A session filter passed to `convert` now fails instead of silently replaying the graph root.
- Use CodeQL Action 4.39.7 for the upstream fix to token redaction in debug artifacts.
- Refresh typescript-eslint and eligible locked development tools within the seven-day cooldown.

Use `export --session-key <key>` to select a session (#82). Thanks @vincentkoc for the CodeQL update (#81).

## 0.1.8 — 2026-12-21

**Highlights:** Exports now flag unresolved subagent links and load large session families faster. Development tools use Minimatch 11.0.13, which includes the cache security fix.

[npm 0.1.8](https://www.npmjs.com/package/@openclaw/openclaw-atif/v/0.1.8) · [tarball](https://registry.npmjs.org/@openclaw/openclaw-atif/-/openclaw-atif-0.1.8.tgz) · [integrity metadata](https://registry.npmjs.org/@openclaw%2Fopenclaw-atif/0.1.8) · [CI](https://github.com/openclaw/openclaw-atif/actions/workflows/ci.yml)

- Mark subagent exports partial when a spawn result lacks the entry ID needed to attach its reference. Strict exports now reject these unresolved links before writing output.
- Load and replay graphs with many sibling sessions faster by reading each parent’s spawn evidence once per graph.
- Shrink the npm download by omitting JavaScript and declaration maps that point to unpublished TypeScript files. The CLI, library types and exported trajectories are unchanged.
- Patch the development-tooling Minimatch cache-weighting advisory with the 11.0.12 security override.
- Refresh Node 24, CodeQL, Harbor validation, and the Minimatch and qs development overrides.
- Refresh Biome, ESLint, TypeScript ESLint, Node 24 declarations, and setup-node while retaining the Node 24 and TypeScript 6 compatibility boundaries and security overrides. Thanks @dependabot! #67 #68
- Give routine dependency updates a seven-day Dependabot cooldown.
- Synchronize PR author guidance with core while retaining ATIF compatibility and privacy requirements.

Thanks @vincentkoc for the smaller package, faster graph loading, and Dependabot cooldown (#72, #73, #74) and @dependabot for the Biome update (#75).

## 0.1.7 — 2026-12-05

**Highlights:** Preserve unavailable usage and failed-export source bundles, and patch development-tooling denial-of-service advisories.

[npm 0.1.7](https://www.npmjs.com/package/@openclaw/openclaw-atif/v/0.1.7) · [tarball](https://registry.npmjs.org/@openclaw/openclaw-atif/-/openclaw-atif-0.1.7.tgz) · [integrity metadata](https://registry.npmjs.org/@openclaw%2Fopenclaw-atif/0.1.7) · [CI](https://github.com/openclaw/openclaw-atif/actions/workflows/ci.yml)

- Keep explicitly unavailable OpenClaw usage out of observed token and cost totals; preserve measured zeros and mark incomplete trajectory and family costs.
- Honor `--keep-source-bundles` on failed exports and report the retained path for diagnosis, while still removing temporary private migration state.
- Upgrade the Minimatch security override to 11.0.8 to fix wildcard-pattern denial of service and literal escaping advisories across development tooling.
- Refresh Biome, Node 24 declarations, paired Vitest/coverage, and TypeScript ESLint while retaining the TypeScript 6 and Node 24 compatibility boundaries. Thanks @dependabot. #63
- Align the contributor template with the shared four-part review outline while retaining ATIF compatibility and privacy guidance. Thanks @hannesrudolph. #59

## 0.1.6 — 2026-11-26

**Highlights:** Preserve nested tool-call lineage in ATIF exports and refresh release validation tooling.

- Record `parent_tool_call_id` on tool calls that OpenClaw bundles mark with `parentToolCallId`, so Code Mode's nested calls keep their link to the outer `exec` call in standard ATIF steps.

- Update the Harbor fixture validator to Pydantic 2.14.3 without changing the pinned Harbor revision.

- Refresh Biome, ESLint, TypeScript ESLint, paired Vitest/coverage tooling, CodeQL, and the Node.js 24/npm 11 CI pins while preserving TypeScript 6 compatibility. Thanks @dependabot[bot].

- Update CodeQL initialization and analysis together to the same pinned action revision. Thanks @dependabot[bot].

- Enable the Slophammer mutation gate explicitly for slophammer-ts 0.6.0 while retaining the separate Stryker mutation check, and apply Biome 2.6.5 Markdown formatting.

- Patch development-tooling denial-of-service advisories with Minimatch 11.0.1 and qs 6.16.1 overrides.

- Update Biome, TypeScript ESLint, and the paired Vitest/coverage tools; keep Node declarations on the supported Node.js 24 release line. Thanks @dependabot[bot].

- Keep full weekly CodeQL analysis without duplicate main-push scans and isolate scheduled and manual runs while preserving PR analysis.

- Let publish-verification tests outlive their 30-second subprocess timeout so coverage and loaded runners do not fail at Vitest's five-second default.
- Update Biome to 2.6.3 and remove the obsolete Vitest major-update block now that the Stryker-compatible Vitest 5 toolchain is in use.
- Upgrade Biome to 2.6.2 and format Markdown with YAML frontmatter parsing enabled, retaining the existing validation gates.
- Update setup-python to 7.1.0 in CI and publishing validation while retaining Python 3.12.
- Update the development-only fast-uri override to 3.1.9 to address four URI parsing and normalization advisories.
- Upgrade Vitest and V8 coverage together to 5.0.5 with Stryker 10.1.1's Vitest 5 test-selection fix, retaining the existing coverage and mutation thresholds.
- Use fixed Node.js patches for build, CI, and release tooling to reject the disclosed eMudhra incident keys.

## 0.1.5 — 2026-10-20

**Highlights:** More reliable native Codex exports and retained-bundle replay, patched development dependencies, and safer release verification.

[npm 0.1.5](https://www.npmjs.com/package/@openclaw/openclaw-atif/v/0.1.5) · [tarball](https://registry.npmjs.org/@openclaw/openclaw-atif/-/openclaw-atif-0.1.5.tgz) · [integrity metadata](https://registry.npmjs.org/@openclaw%2Fopenclaw-atif/0.1.5) · [CI](https://github.com/openclaw/openclaw-atif/actions/workflows/ci.yml)

- Recognize historical native Codex tool outcomes, retained running processes, and terminal-tool release metadata without changing their source fields or marking valid exports partial.
- Canonicalize retained source staging so exports and replay work through temporary-directory aliases, including macOS temporary paths. Thanks @SebTardif.
- Update fast-uri and brace-expansion to patched releases, clearing development dependency security advisories.
- Add a manual release dry run that also supports already-published versions and tolerate npm registry propagation delays when verifying published packages.
- Update Vitest and V8 coverage together to 4.1.12, ESLint to 10.13.0, typescript-eslint to 8.72.0, and Node.js 24 declarations; defer Vitest 5 while it fails the Stryker mutation gate. Thanks @dependabot.
- Refresh Zod to 4.6.7, retaining the existing public validation schemas. Thanks @dependabot.
- Refresh Biome, ESLint, typescript-eslint, and Node.js 24 declarations while preserving the compatible Vitest 4 and TypeScript 6 toolchain. Thanks @dependabot.
- Use one shared autoreview installation from `openclaw/agent-skills`; repository entrypoints now receive upstream fixes without copied helpers or test suites.
- Refresh ESLint, typescript-eslint, and Node.js 24 declarations while retaining compatible TypeScript and Vitest tooling. Thanks @dependabot.
- Update setup-node to 7.1.0 in CI and publishing validation while retaining Node.js 24 and the existing publish trigger. Thanks @dependabot.

## 0.1.4 — 2026-09-22

- Recognize valid runtime tool calls and results as retained evidence without
  duplicating transcript steps or usage. Malformed tool records and source
  truncation still produce a partial export.
- Keep runtime tool records out of transcript spawn-lineage extraction so they
  cannot overwrite child visibility/runtime metadata or create phantom children.

## 0.1.3 — 2026-09-22

- Add receipt accounting coverage by node, model, and observed assistant message,
  preserving missing values versus zero independently of capture completeness.
- Retain a relocatable, checksum-verified conversion graph with public source
  bundles, including capture diagnostics and stability for offline replay.

## 0.1.2 — 2026-09-21

- Prepare the first functional `@openclaw/openclaw-atif` release from the OpenClaw
  organization while retaining the `openclaw-atif` CLI command.
- Add CodeQL analysis and publish the exact smoke-tested npm tarball with provenance
  and registry integrity verification.
- Stop the owned OpenClaw process group on POSIX cancellation, timeout, or output
  overflow, and wait for inherited pipes to close before removing private staging.
- Omit unobserved LLM call counts instead of treating every assistant transcript
  entry, including local delivery mirrors, as a model call.
- Add repository ownership, contribution and security guidance, issue and pull
  request templates, dependency-update configuration, and the canonical autoreview skill.
- Update checkout to v7.0.1 in CI, CodeQL analysis, and publishing.
- Resume interrupted legacy journal adoption when both marker names identify the same verified file.
- Preserve implicit empty legacy agent rosters for OpenClaw's main-agent migration.
- Recover verified v0.1.1 transactions created with trailing-slash destinations without touching ambiguous backups.
- Confine legacy migration and subsequent capture to a private config and environment,
  parse JSON5 selectors, validate public migration reports, and require targeted migration support.
- Serialize file and directory writers through a canonical destination lock, preserve recovery
  state during contention, and prevent no-force file commits from replacing concurrent output.
- Preserve own `__proto__` JSON keys through bundle loading, tool arguments, validation, and serialization.
- Update TypeScript to 6.0.3, retaining the compiler API used by lint and mutation checks.
- Align agent-only reasoning effort and zero-call dispatch validation with the pinned Harbor schema.
- Update Zod to 4.6.5 while preserving minute-precision timestamps in the public ATIF validator.
- Preserve media references with mixed-case HTTP, HTTPS, and data URI schemes.
- Accept contained paths whose components begin with two dots without allowing parent traversal.
- Reject capture cycles back to the selected root for every relationship kind.
- Skip non-file PATH entries when resolving the OpenClaw executable.
- Refresh Node.js declarations to 24.13.6 while retaining the supported Node.js 24 API boundary.
- Preserve cancellation during OpenClaw capability probing instead of reporting missing export support.
- Read bundle and media files through one bounded descriptor lifecycle, rejecting leaf replacement and detected file mutations
  and enforcing the bundle's aggregate byte limit before each read.
- Stop Harbor validation when fixture discovery fails, including after partial results.
- Update setup-python to v7.0.0 for CI and publishing validation with Python 3.12.
- Encode real-OpenClaw smoke fixture paths safely as JSON.
- Serialize npm publication and reject stale release versions before they can move `latest` backwards.
- Update setup-node to v7.0.0 in CI and publishing while retaining the Node.js 24 runtime.
- Preserve leading and trailing whitespace in CLI paths, including forced output replacement.
- Report invalid CLI arguments as concise errors with exit code 1 and no leaked signal listeners.
- Refresh Biome, ESLint, typescript-eslint, and slophammer development validation tools.

## 0.1.1 — 2026-09-18

- Preserve provider prompt observations from OpenClaw public trajectory bundles.

This tag predates the move to `@openclaw/openclaw-atif`; it is retained unchanged.
