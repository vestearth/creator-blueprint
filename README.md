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
