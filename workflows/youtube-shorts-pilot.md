# YouTube Shorts pilot

Status: `pilot-reference`. Explicitly requested 2026-10-12. Lemon8 remains the
primary v0 adapter; this adds a small video experiment without changing the core.

1. Choose canonical content with traceable claims and recorded human verification.
2. Read channel identity and editorial policy. Recheck facts that need freshness.
3. Put the video adaptation in `content/<id>/outputs/youtube-short/`.
4. Write `scenes.json`, `script.md`, `caption.md`, and `package.yaml`. Keep claim IDs
   and the usage basis of every asset. Keep the canonical source platform-independent.
5. Author the original motion template at `assets/<id>/youtube-short.html`.
6. Run `npm run render:short -- <id> --stills`; inspect all scenes at phone scale.
7. Run `npm run render:short -- <id>`; inspect the video, audio, and export metadata.
8. Complete `qa-checklist.md`. Leave state `reviewing` until the operator approves
   the actual video adaptation. Canonical approval does not imply video approval.
9. Publish only after account and upload settings are selected; record the final
   URL and timestamp. Then collect actual results before expanding automation.

First pilot: `003-mcp`, 42 seconds, original diagrams, procedural instrumental
audio, no narration. OpenArt was connected separately for one optional visual
trial; its watermarked low-resolution sample was not integrated.

Motion variant, 2026-10-12: Earth prefers video that shows system interaction
and cause/effect over a moving carousel. `--variant=motion` uses independent
scene and template files, leaving the original export available for comparison.
The 34-second version keeps the host/client, server, and task board visible while
discovery, calls, and results move through them. Track it in `package-motion.yaml`
and `motion-direction.md`; it still needs human review before publication.

The renderer checks contiguous timing, claim IDs, Thai font loading, and text
bounds, and records input/output hashes. Its generated frame and browser-profile
directories are intermediate exports. The generated WAV is reproducible from
the renderer's synthesis code.

Second motion pilot: `002-ai-agent`, requested 2026-10-12 after Earth accepted
the MCP motion prototype. Show an incomplete report, verification feedback,
correction, recheck, and a stop for human content review. This demonstrates why
the agent loop matters and leads into the MCP episode.

Package a portable review after rendering:
`npm run package:short-review -- <id-slug> [output-directory]`.
The review embeds local fonts, supports play/pause, seeking, and scene jumps,
and ships beside the exported MP4. Default output: `exports/<id-slug>/review/`.
