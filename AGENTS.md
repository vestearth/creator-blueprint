# Creator Blueprint Agent Guide

## Ownership

This repository owns creator workflow, channel configuration, templates, and
per-content working state. All work in this repository is independent creator
work, separate from company work.

- Keep drafts, canonical narratives, platform adaptations, asset notes, and
  publishing metadata here.
- Put reusable capabilities in the sibling `ai-skills` repository only after a
  repeated need is demonstrated.
- Put validated, durable knowledge in the sibling `knowledge-base` repository.
- Do not add creator work to `AI-office-agency`.
- Do not use SparqLab internal data.

## Working principles

1. Read the channel files and the active workflow before changing content.
2. Treat AI as a production assistant; retain a clear human editorial angle.
3. Record sources and distinguish sourced facts from opinion or experience.
4. Do not use media, music, voices, brands, or likenesses without a documented
   usage basis.
5. Do not optimize for publishing volume at the expense of originality.
6. Prefer a small manual workflow before adding automation or dependencies.
7. Keep one content item in one `content/<id>-<slug>/` directory.
8. Promote lessons only after evidence from actual production or analytics.

## X Content

- AI may draft only. It must not post or reply on the operator's behalf.
- Keep X article drafts and images under `content/<id>-<slug>/outputs/x-article/`.

## Required checks

Before a content item is ready to publish:

- Its brief identifies the audience, audience promise, and original angle.
- Factual claims are traceable to research entries.
- Every asset has a recorded source or usage basis.
- Canonical content, platform output, and packaging promise the same outcome.
- The applicable disclosure and copyright checks are complete.
- A human has performed the final editorial review.
