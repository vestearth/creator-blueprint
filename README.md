# Creator Blueprint

`creator-blueprint` is the operating system for an AI-assisted, content-first
creator workflow. It owns channel direction, production workflows, platform
profiles, templates, and the working state of each content item. All work here
is independent creator work, separate from company work, and must not use
SparqLab internal data.

It does **not** own reusable AI capabilities or durable cross-project knowledge:

- Reusable capability belongs in the sibling `ai-skills` repository.
- Validated, reusable knowledge belongs in the sibling `knowledge-base` repository.
- Drafts, production notes, and publishing state stay here.

## Version 0 scope

Choose the destination using the [Tech channel plan](channels/tech/content-pillars.md).
Both formats start from a verified, platform-independent narrative.

- Lemon8 carousels cover keyboards only, including layout, switches and profiles.
- X Articles cover AI, including agents, MCP and AI in developer workflows.
- Deferred adapters: YouTube, TikTok, Instagram Reels, blog, podcast, and music

Video is deferred, not removed. The existing YouTube experiment and render tools
remain as reference material, but they do not drive v0 complexity.

## Architecture

```text
Idea → Canonical Content → Verification → Platform Adaptation → Production
                                      │
                                      ├── Keyboards → Lemon8 carousel
                                      └── AI → X Article draft → Human review
```

Every content item keeps this boundary:

```text
content/<id>-<slug>/
├── core/                 # platform-independent brief, research, narrative
└── outputs/<platform>/   # adaptation, production, package, review state
```

## Repository map

```text
channels/                 Channel identity, editorial rules, and design system
                          (renderable card themes in channels/tech/design/themes/)
platforms/                Platform behavior profiles; no canonical content
workflows/                Repeatable production processes
templates/core/           Platform-independent starting documents
templates/lemon8/         Lemon8 adaptation and card/package templates
content/<id>-<slug>/       State and artifacts for one content item
assets/ and exports/       Existing production assets and generated exports
```

## Draft an AI article for X

1. Start with the item's verified core or use `templates/core/` for a new item.
   Recheck changing facts and record sources before drafting.
2. Follow [the X Article profile](platforms/x-article.yaml). Keep the draft and
   images under `content/<id>-<slug>/outputs/x-article/`. Link material claims
   to sources and record image usage rights.
3. AI may draft only. The operator makes the final editorial decision, publishes
   the article and handles replies. Each article needs its own review.

The earlier Lemon8 packages for #002 AI Agent and #003 MCP are archived.
Use their existing core directories when drafting for X.

## Start a keyboard carousel for Lemon8

1. Create `content/<id>-<slug>/core/` from `templates/core/`.
2. Complete the brief, research, and platform-independent canonical narrative.
3. Pass the verification gate before adapting the content.
4. Follow `workflows/lemon8-carousel.md` and `platforms/lemon8.yaml`.
5. Create `outputs/lemon8/` from `templates/lemon8/`; keep canonical card-facing
   content in `cards.json` and visual plans in `cards/`.
6. Render with `npm run render:lemon8 -- <id>-<slug>`, then run
   `npm run validate:lemon8 -- content/<id>-<slug>`; a human must make the
   final editorial decision before the state can become `ready-to-publish`.
7. After publishing, record observations and promote only durable findings to
   the existing `knowledge-base` creator namespace.

Generic repeatable capabilities should continue to come from `ai-skills` (for
example research, verification, adaptation, design review, and analytics review).
This repository has no dependency on `AI-office-agency`.

## Definition of a successful v0

The framework has succeeded when the pilot can move from a sourced canonical
narrative through verification into a complete, rights-reviewed Lemon8 carousel
package without putting Lemon8-specific rules into the core content.

## Creator Studio (local)

Use Node 24.14+ and npm. From this checkout, install the locked fonts and
start the local server. If dependencies are already installed, just run
`npm run studio`. The install below skips unrelated video binary downloads.

```sh
npm ci --ignore-scripts
npm run studio
```

Open [Creator Studio](http://127.0.0.1:4317) using the numeric loopback address.
Set `STUDIO_PORT` to change the port. Stop with Ctrl+C. Use a trusted checkout
on a private machine. The server checks host and origin but has no user login.
Other local processes can read the catalog and submit draft and activity changes. Do not proxy it onto a network.

Switch light themes in the header without leaving the selected item.
[A · Crystal](http://127.0.0.1:4317/#a) starts with 3 px blur and 24% white tint.
[B · Cream](http://127.0.0.1:4317/#b) uses 11 px blur and 40% warm tint.
B is the default. Previously saved A preferences switch to B once on upgrade.
Select A again to keep it on future visits. Direct theme links take precedence.
Use **Adjust glass** (the sliders icon on phones) for fine tuning or to
return to Clear dark or [Glass Dark UI](http://127.0.0.1:4317/#dark). Clear dark starts at 4 px blur and 14% tint opacity.
Glass Dark UI replaces Frosted, preserving its saved sliders and 26 px / 60% defaults.
The dark navy surfaces and masked outlines follow [Meng To’s Aura reference](https://www.aura.build/skills/35ee149a-f31b-48d3-aa0e-6796354963dc/glass-dark-ui).
Select B to return to Cream.
Each mode remembers its own values in this browser. Reset defaults affects
only the selected mode. The system reduced transparency setting takes priority. The lounge photograph is an
AI-generated Studio background served locally. It never enters content exports.

- **Content Board** reads the current checkout. Filter by platform or archive,
  press `/` to search, click a title for preview or the next action for review.
  Package stage comes from YAML. A published or approved item can still have
  missing evidence. Needs attention includes these historical gaps. Use ↻
  after editing the source files. Escape returns to the board.
- **Kanban** groups the same filtered records by the recorded stage. Empty
  stages show their counts above the lanes. Switching to Table keeps the
  search and filters. Neither view moves items through approval.
- **Series numbers** group Keyboard (KB) and AI on the board, highest number
  first within each series. Search for `KB-002`, `#004` or `004-keyboard-switch`
  to find the same story. Use Archived for archived packages. Multiple outputs
  share one story number. Publication history stays in date order.
- **New Content** takes a title, platform, optional series and unique lowercase ASCII slug.
  Choose the series independently of the platform. No series keeps just the global ID.
  Save as new draft takes the next number in the original series.
  Create draft writes a new numbered content folder immediately. It uses
  templates/core and the platform templates for X Article or Lemon8.
  Closing the editor leaves this starter on disk. Complete the source ledger,
  canonical narrative and verification in the files before adapting the story.
- **Live Preview** edits platform Markdown or card text. Use Save draft to
  replace only the selected file in an unchecked draft. A conflict keeps
  edits visible for copying. Approved, checked and published packages offer
  Save as new draft with a new ID, fresh core templates and no inherited
  approval, images or claim references. Reconcile image markers, captions
  and sources before use. Only standard carousels support adding cards.
  The immediate card preview approximates typography. Finish the references,
  metadata and visual plan on disk and run Render for the actual artwork.
- **Copy** writes saved article Markdown (including image markers), feed post
  or caption text to the clipboard. The caption template includes Publish
  copy, Hashtags and Disclosure or attribution copy in the clipboard and
  excludes Claim/source notes. Check these sections before manual posting.
  Copying a draft never counts as review or authorization to publish.
- **Preview Studio** shows ordered Lemon8 PNGs with manifest checks. Use the
  arrow keys or thumbnails to change cards. Choose Original for a live
  preview of the package artwork. Templates that support alternate styles
  also offer B Keycap Pop and C Graphite. Use Back to
  PNGs to cancel or Render cards to generate a temporary set. B and C are
  review-only and cannot inherit approval or be exported as a publication ZIP.
  The choice is scoped to this item and tab until render or reload.
  X Article preview handles headings,
  basic emphasis, inline code and the repository's Thai image markers. Links
  and raw HTML stay inert. Expand the original Markdown for other syntax.
- **Review & Export** shows recorded checks, source files and usage notes.
  X review is manual. Lemon8 Render and Validate run the existing npm scripts
  on a temporary snapshot. Render needs Chrome (or set `CHROME_PATH`).
  Temporary previews are shared by tabs until Use original, a change to the
  source snapshot, or server shutdown. Inspect new images yourself. Package
  checks describe the recorded files and do not confer new human approval.
- **Export ZIP** uses /usr/bin/zip on macOS. It requires ready-to-publish
  Lemon8 metadata, no outstanding Studio issues and a fresh successful
  validation of the exact snapshot. It downloads PNGs, the render manifest,
  caption and package YAML for local use. YAML may contain private notes.
  Archived packages are read-only. Studio never records approval, publishes,
  replies, changes repository exports or fetches remote metrics.

### Publication history, performance and calendar

- **Publishing History** combines existing YAML publication records with new
  manual records, including posts from archived items. Use **Record post**
  here or in Review & Export. Confirm the account, package version, actual
  time and full HTTPS post URL. Use an X status link or the expanded
  Lemon8 /@handle/number link. Short links are not resolved. Open a post
  link only if you want to visit the platform. Reposting the same story
  with a new post ID creates an independent record. Reusing an ID on the
  same platform is rejected. Recording history protects the original draft
  from edits and leaves the board stage and outstanding checks intact.
- **Performance** shows a reminder dot and outstanding 7- and 30-day
  check-ins when you open or refresh Studio. No background notifications
  are sent. For Lemon8, choose a post in **กรอกสถิติ** and click **กรอกยอด**.
  Enter totals manually and confirm the observation time. The picker lists
  active Lemon8 posts and follows the platform filter. No screenshot,
  account connection or API credit is needed. Use **+ Snapshot** at any time for cumulative counts. Leave
  unknown values blank. A later snapshot clears elapsed reminders for
  that post but keeps its actual observation time. Select a metric for
  latest totals and growth charts. Archived items have no active reminders.
- **Calendar** uses Bangkok time (UTC+7). Select a day, schedule a post,
  then drag the planned entry or use Edit to change the date and time.
  Switch between Month and Week. A blue mark denotes a plan, green a post
  and amber a check-in. Select the planned date and choose Record post
  to link the actual publication, even when posted late. Only plans move.

[studio/series.json](studio/series.json) reserves original folder IDs and
display numbers for the initial 18 stories, including drafts and archives.
Numbers follow the original editorial sequence, independent of publication dates.
Keep the pairs stable even in partial checkouts. For later stories Studio writes
`series_id: "KB-005"` (for example) in the new core brief's front matter.
Use that field for manual additions too. Assign each story once. Duplicate
numbers or invalid assignments show a warning and block new drafts until corrected.
Use one working checkout for allocation. Separate checkouts cannot see each
other's new drafts. Keep the original folder ID for paths, CLI commands, public
references and history. Series numbers never rewrite covers, captions or exports.

Studio stores new entries in an ordered JSON array in each platform's
`content/<id>-<slug>/outputs/<platform>/activity.json`. Existing package YAML
and review notes remain unchanged. Back up the activity files alongside
your drafts. They contain personal data. Each save checks the current
package and activity revisions before replacing the file. Refresh and
reopen the form after a conflict. Use a single Studio server per checkout.
There is no automatic import of historical metrics from free-form notes.

Scope is the current numeric ID and lowercase slug layout, package YAML
subset, standard file names, PNG images and trusted repository render tools
and themes. Unrecognized paths, linked files and card data containing
`<` or `$` are restricted. The Studio reads files synchronously and keeps
temporary renders in memory for a small personal library. X checks are
displayed from package records without an automated X publication validator.

Run `npm test` for existing and Studio API tests (requires zip and unzip).
Run `node --test studio/chrome.test.mjs` for a separate headless Chrome test
with a temporary browser profile and fixture copies of the current ten
items. It exercises draft creation, editing, the browser clipboard, real
rendering and validation. It expects the original
sample IDs, states and counts. Set `STUDIO_SHOTS` to an existing local
directory to save screenshots.
