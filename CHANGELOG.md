# Changelog

## [1.3.0] - Unreleased

### Added

- Ranked sample key suggestions with identifier names, cross-source value overlap and integer/text evidence; amount/date/time-like values are marked as unlikely keys without dropping their fields.
- Explicit vocabulary/stale-snapshot alternatives in value-change summaries, charts and optional JSON causeAlternatives; the evaluation reports uncertainty separately while retaining strict legacy-label scoring and its regression guard.
- Offline `logiparity suggest` drafts from bounded local CSV/TSV, XLSX and saved JSON samples, with key candidates, alias matching, every unmatched column and explicit type-evidence/TODO review markers.
- Seeded mixed-defect cause evaluation, a guard for previously correct labels, an unfilled 50-group FMCSA review sample and an unfilled setup-time measurement protocol. Measured tables and limitations are in docs/evaluation.
- Contributor rules, architecture documentation, concern-based core layout and an enforced dependency-direction check.
- A generic local example before the preserved delivery/freight example packs, with README-verified comparisons including Reconlify and duckdiff.

### Changed

- Draft YAML comments use a space after `#`. Synthetic evaluation documentation keeps the per-family table before aggregate figures and makes no real-data accuracy claim.
- Core implementation paths are grouped by concern; public package exports and source compatibility entries retain behavior. The refactor was verified with unchanged existing tests and byte-identical controlled JSON reports.
- The README leads with the domain-agnostic engine and treats logistics as example packs. Existing published example paths remain valid.

## [1.2.1] - 2026-11-08

### Fixed

- Reports no longer stop with "Cannot convert null to a BigInt" when a `type: number` field is blank in one source and numeric in the other. The difference is shown as "—", as for other blank values. Found while running 1.2.0 on public FMCSA data.

## [1.2.0] - 2026-11-08

### Added

- Calendar-day comparisons with `type: date`, per-source `dateFormat`/field `format`, and a fixed 1969–2068 two-digit-year window.
- Opt-in REST `absentAsNull: true` and per-field `missing: null`, retaining strict extraction by default.
- Exact decimal reconciliation for number sums in every report format; additive `exactValues` retains totals beyond combined JavaScript-number precision.
- Separate formatting and repeated numeric-change patterns; opt-in `whitespaceFold` for string/enum fields.
- A warning when page/offset pagination has no completeness metadata, including later short pages, and a Socrata recipe.

### Fixed

- Case/whitespace-only differences retain actual candidate spelling and no longer become stale or vocabulary diagnoses. Numeric fields never receive a vocabulary cause.
- Consistent enum changes name the field and compare timing/definitions in both sources without assigning blame to the candidate.
- Validation rejects datetime formats without a time and points to `type: date`.
- Package verification pins optional peers to the recorded tested versions, matching the browser installed by CI and the offline kit.
- Local checks permit only this version's exact development changelog heading; release preparation and publication still reject that heading.

## [1.1.0] - 2026-11-03

### Added

- Composite keys and rollups, scalar/list/negated filters, non-key uniqueness, reassignment invariants and scenario validation; a synthetic 120-load freight settlement fixture with facility zones and cancelled TONU loads.
- Optional browser/PostgreSQL peers, installed demo and optional `demo login`, exact patchable runtime dependencies, offline kits and public JSON Schema exports for parity and scenario reports.
- Per-source locale/number/datetime formatting, currencyField partitions, opt-in half-up/half-even money rounding, caseSensitive filters, configurable maxRows/maxFindings/maxResponseBytes, report.fileMode and datetime displayTimezoneField.
- Per-row invalid findings, invalid-row limits, invalid failure selection, configurable pattern support and display timezone; provenance verification and constrained version-bump tooling.

### Changed

- Reports group supported causes, reconcile each currency separately, trace filter changes, list uncertain keys and accurate excluded rows, and share labels/counts across console, Markdown, HTML, JSON and JUnit.
- Clean runs say that all records match; uncertain totals stay in review. Charts use complete page-loss evidence, local facility time, readable labels and contained scrolling. Dispatcher mobile pages contain 50 orders.
- Playwright range is >=1.63.0 <2.0.0 with runtime validation. Node 22+ is required; CI tests 22, 24 and 26. New commits use Conventional Commits.

### Fixed

- Mapping causes now distinguish lagging values from vocabularies using matched rows; known page sizes constrain page-boundary causes; uncertain totals retain explanations in every format. AI explain validates real reports with the shipped schema.
- Release text and schema-version gates, safe pasted tag recipes, reused-asset downstream jobs, quoted octal file modes and report-directory symlink refusal.
- Corrupted diagnostic text from field-label substitution; untyped CSV/XLSX/REST equality; explicit offsets in XLSX date cells; duplicated currency findings and mixed-currency reconciliation; duplicate totals and tolerated changes across filters.
- Interrupted page-boundary patterns, missing post-scenario parity counts, invalid-reference details, bounded timezone advice and scenario/fixture realism.
- Configuration diagnostics, invalid failOn starters, stale demo ports, installed browser checks, CLI argument handling, report layout and documentation consistency.
- Release jobs isolate write authority from npm builds, verify reused artifact/image provenance, attest only artifacts built by the current run, guard refs before checkout, normalize gzip headers and avoid historical version rewrites.

### Security

- SQL URL host-override rejection and effective-port host guards; atomic no-follow bounded report/artifact writers; REST row scanning before array materialization and bounded findings.
- Normalized URL/credential redaction, AI credential tokenization, invisible/control-character removal and redirect refusal.
- Bounded XLSX XML/shared-string/decompression resources and cleanup on exit, SIGINT, SIGTERM and SIGHUP. Scenario fixtures stay inside their directory tree.

### Upgrading from 1.0.x

Install UI/SQL optional peers when needed. Use Node 22+. Text `where` is now case-insensitive by default (`caseSensitive: true` restores exact matching); the first duplicate row counts once in totals. New defaults cap each source at 100,000 physical rows and reports at 10,000 findings, returning exit 2 instead of a former exit 0/1. Raise source maxRows or root maxFindings together with Node heap capacity (for example NODE_OPTIONS=--max-old-space-size=6144). Include the new `invalid` category in explicit failOn lists. Move `../fixtures` beneath the scenario directory; realpaths must stay inside it. Mutation targets require allowedHosts; interpolated environment values are secret unless listed in publicEnv. Money rounding remains explicit. The 21 restored core helpers and AI/scenario compatibility helpers are deprecated until 2.0; see [public API notes](docs/public-api.md#deprecated-compatibility-exports).

## [1.0.0] - 2026-11-02

### Added

- Keyed REST, CSV, XLSX, browser-table and PostgreSQL comparisons with exact money, explicit timezones, aggregates and failure thresholds.
- Console, HTML, Markdown, JSON and JUnit reports, disruption scenarios and local AI draft previews.
- Synthetic delivery fixtures, public APIs, container images and staging CI examples.

[1.1.0]: https://github.com/Nutts5796/logiparity/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/Nutts5796/logiparity/releases/tag/v1.0.0
