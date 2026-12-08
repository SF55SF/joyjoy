# JOY2 V51 — Production stability

- Run `npm run verify:release` before deployment; it runs security, finance, video/map, Google/Yandex/consent, build, release and SEO checks.
- Run `npm run repo:check` to ensure generated and patch-backup files are not tracked.
- Build workflow runs the repository check in explicit report-only mode until the legacy tracked artifacts are removed, and runs all release tests as hard requirements. Separate release and SEO jobs remain for existing branch protections; weekly backup and IndexNow workflows remain unchanged.
- V51.2 does not execute any index removal in StackBlitz. It may commit already-staged, verified deletions of generated or recognized backup files from the previous interrupted installer. No source or active media deletion is allowed. The remaining legacy tracked files require a separate cleanup in standard Git; .gitignore does not untrack them. Run `npm run repo:check -- --report-only` for the current report and `npm run repo:check` for the strict check. Do not stage dist, .astro, or local patch backups.
- No production credentials, property data, active media or visual styles are changed.
- Tests do not replace actual browser tests, production performance measurements, secret/configuration checks, or real ad conversion verification. Dependency audit is separate (npm run security:audit); no automatic dependency upgrades.
