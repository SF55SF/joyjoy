# JOY2 V49 — Marketing

No external measurement requests until configuration and opt-in. Set public build environment variables in Cloudflare Workers Builds and rebuild:

- `PUBLIC_JOY2_GA4_ID`: Google Analytics measurement ID (`G-...`).
- `PUBLIC_JOY2_ADS_ID`: Google Ads ID (`AW-...`).
- `PUBLIC_JOY2_ADS_LEAD_LABEL`: Google Ads lead conversion label.

Empty IDs disable Google measurement; the existing form works and captures allowlisted UTM from the current URL. With opt-in, attribution is preserved in sessionStorage. A footer control appears only after valid IDs are configured. Review the privacy notice and local requirements before enabling tracking. Review Google enhanced measurement settings (disable automatic form tracking and other unneeded collection; avoid PII in campaign URLs). No raw form fields, phone numbers, or arbitrary query strings are deliberately sent to Google. The Ads event is dispatched only after the server confirms successful Telegram delivery. A phone/Telegram click is intent, not a confirmed lead; opening PDF is not a confirmed download. GA and Ads must be verified in DebugView / Tag Assistant after configuration. No tracking on admin or login pages.
