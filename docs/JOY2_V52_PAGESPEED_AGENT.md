# JOY2 V52 — PageSpeed and agent readiness

Addresses the mobile PageSpeed report (69 performance, CLS 0.602, agent checks 1/3). This is a targeted change, not a new performance measurement.

- Reserve the initial mobile featured-card/spacer geometry; initialize the hero without a frame delay and measure when its real card is ready. The V33 25/75 overlap, V42 spring, V46 catalog clipping, and final responsive geometry remain in control.
- Select one H.264 variant for the initial viewport. Only a confirmed decoder/unsupported-source error can switch to the WebM alternative; autoplay policy, stalls and aborted requests never trigger a chain of downloads. The primary MP4 files are unchanged. A browser without H.264 uses WebM directly; if playback fails the poster remains.
- Remove the invalid link role and extra tabindex from the article. Existing real anchors, forms, links and pointer card navigation remain.
- Optional build-time WebP thumbnails (480/800 widths) for marked catalog photographs, with original fallback on unsupported Sharp, unavailable sources or no savings. The original source files and media in detail pages are preserved. Only approved HTTPS CMWP preview URLs or local images are used. Cache only hashed generated variants. No new dependency installation.
- Prioritize the existing font stylesheet; keep IBM Plex Sans and its existing fallback. CSS changes are scoped to the reservation. Aggressive CSS purging is intentionally excluded: the CSS is shared across layout states and languages, and safe rule-by-rule browser coverage is not yet available.
- Optional WebMCP `search_joy2_properties` reads the already public JSON catalog only on invocation, validates inputs, returns per-unit prices, never sends leads or touches admin. Chrome support is experimental; no additional permissions are required and unsupported browsers are unchanged.

The installer backs up edited source files, runs V51 checks plus V52 checks, stages explicit paths and pushes main. No Git index cleanup or package upgrades. Verify actual CLS, network requests, page layout, video playback and agent score on production after deployment. No guarantee of a 90+ score or 3/3 agent checks.
