# LifeAfterLogic website release rules

- Test: `tmoreno-01/test`; live: `tmoreno-01/lifeafterlogic`.
- Every change to shared website design, CSS, typography, spacing, navigation, existing experiment pages, media presentation, and fixes MUST be replicated in both repositories during the same task. Shared pages must match visually and functionally. Preserve environment-specific routes, asset paths and deployment configuration.
- Unreleased experiments are an explicit exception: keep their page, tiles, navigation entries and artwork content on test only until the owner explicitly approves release. An Unlikely Continuum was explicitly approved for publication and is live; keep it in sync across both repositories. Do not copy the test repository wholesale to production.
- Preserve existing canonical and compatibility routes, including Reset's live .html route. Update duplicate route snapshots consistently.
- Use high-quality original-resolution stills and tile imagery; do not substitute low-resolution contact-sheet crops or unnecessary technical captions.
- Before completing a change, compare shared page content, shared CSS and scripts, check the changed routes and media on desktop/mobile where available, and report both commit IDs and any unverified deployment or mismatch. Do not claim parity if only one repository was updated.

- Responsive QA is mandatory for every experiment-page change on both repositories: check 390px and 430px phone widths, 768px tablet, and 1440px desktop. Verify no horizontal overflow, stable title/summary order, deliberate media aspect ratios, visible controls, and consistent spacing between and around related media. A continuous media sequence must use one spacing token for both its outer margin and internal grid/flex gap at every breakpoint. Do not mark visual QA complete when only source inspection was possible; report any viewport or device check that could not be run.

- All experiment headers must bottom-align the date and description with the title block on desktop, particularly for two-line titles. Use the shared generic `.study .study-heading > .study-summary` grid rule in `experiment-layout.css`, never hardcoded vertical offsets; preserve natural stacked order on mobile. Future experiment pages must inherit this rule.

- Artwork overlay close buttons must use a plain unboxed X, without a filled background, across both sites.

- Every artwork image, still and motion-study tile must open native browser fullscreen directly from its activation where supported, with an uncropped, aspect-ratio-preserving viewport fallback when native fullscreen is unavailable. Use the shared artwork-fullscreen helper for image viewers. Keep experiment index tiles as navigation and preserve native controls for main films. Escape and the plain close X must exit image viewers.

- Native fullscreen artwork uses the same small, responsive dark surround on all experiment pages: `--artwork-screen-gutter: clamp(12px,2.5vmin,36px)` in `artwork-fullscreen.css`. Preserve original aspect ratios, do not crop, and retain the fullscreen viewport fallback. OS-managed video players may override webpage styling.

- Keep experiment headings meaningful. Do not add generic visible “Stills” or “Film stills” headings to artwork galleries; preserve accessible gallery labels and intentional spacing.

- Experiment pages should use only the main artwork title and Process as visible headings, with Variations allowed on RESET. No generic gallery headings such as Motion studies, Inside the studio or Stills. Keep descriptive copy and accessible labels.

- Every animated text caret, on all current and future Projects, Experiment, About and other pages, must remain on its original line and baseline throughout typing, including the completely empty state. Reserve fixed line height and stable layout; test empty, partial and full strings at desktop and mobile widths. No vertical jumping, wrapping or artwork displacement.

- Every MP4 preview, poster and motion-tile fallback on all Experiment and future Projects pages must come from the exact video being played, at its native resolution (prefer the high-resolution desktop master for static WebP posters). Never use unrelated gallery stills or experiment index covers as video placeholders. Keep posters optimised and avoid extra video copies or requests. If a verified static poster is unavailable, use the video's own decoded frame rather than an incorrect image. Verify video-to-poster correspondence on both sites before release.


- On the live Cloudflare Pages deployment, `_headers` must apply `X-Robots-Tag: noindex` to `/*.js` and `/*.mjs` so JavaScript resources are not search-result pages. Keep these files crawlable in `robots.txt` so Google can still fetch them to render HTML pages. `_headers` is a Cloudflare Pages feature and is not enforced by the GitHub Pages test mirror.

## URL routing

- Experiment pages use `/experiments/<slug>` as their canonical URL. Experiment tiles must link to the long route; root-level `/<slug>` URLs are short aliases that redirect to the canonical route. Canonical tags always point to the live long route.
- Project detail pages use `/projects/<slug>` as their canonical URL. Project tiles must link to that long route. Add future project pages under `projects/<slug>/index.html`, add the matching tile inside `#projects`, then run `node scripts/render-route-aliases.mjs`. The test mirror creates a root-level redirect stub at `/<slug>/index.html` because GitHub Pages does not support Cloudflare redirects.
- Do not use project slugs that conflict with reserved root routes or existing experiment aliases. Keep the test mirror's `/test/` prefix and trailing slashes; all test pages remain noindex.

## Editorial voice and collaboration

- LifeAfterLogic copy should sound like it comes from an artist-run experimental studio: natural, considered and specific, with room for art-critical ideas. Do not flatten everything into generic plain English or make every sentence sound like technical documentation.
- Prefer concrete observations about what the work looks like, does or is made from. Keep conceptual language when it expresses a real idea; avoid generic AI/art phrases, formulaic lists, inflated claims, filler and forced philosophical conclusions.
- Be ruthless with repetition. Remove sentences that add no new information, but preserve strong existing lines. Do not rewrite good copy just to make it different.
- Keep technical explanations accurate and relevant to the actual implementation. Do not describe features, behaviours or methods the work does not have.
- When reviewing page copy with the owner, reproduce the existing text in page order and place concise **bold bracketed suggestions** immediately after the sentences to change or remove. Explain the reason briefly. Do not edit the website copy until the owner approves the proposed changes.
- In conversation about LifeAfterLogic work, be direct, natural and specific. Explain what changed and why without generic progress language or robotic summaries.
