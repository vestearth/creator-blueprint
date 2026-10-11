# YouTube Shorts pilot — MCP

State: `reviewing` (human editorial approval of this adaptation pending).
Language: Thai. Runtime: 42 seconds. Format: caption-led motion explainer, original
instrumental bed; no synthetic voice or cloned likeness.

Uses the canonical narrative in `../../core/core-script.md`, whose human
verification was approved by Earth on 2026-10-09. Freshness checked against the
official intro, architecture, and tools pages on 2026-10-12. Stale status labels
elsewhere in the canonical documents were not rewritten.

## Editorial promise

Follow a tool request and understand the distinct jobs of Agent, Host, MCP, and
Tool. The calculation is a conceptual illustration, not a recording of a live
MCP session.

## Optional narration / spoken reading guide

AI ไปใช้เครื่องมือได้ยังไง? ลองตามหนึ่งคำขอไปด้วยกัน

MCP เป็นมาตรฐานเปิดที่เชื่อมแอป AI กับข้อมูลและเครื่องมือ

Server บอกว่ามี Tool อะไรให้ใช้ ส่วน Host เลือกว่าจะเปิดอะไรให้ Agent เห็น

เมื่อ Agent เลือก Tool และเตรียมข้อมูล Client จะส่งคำขอผ่าน MCP ให้ Server
เรียกเครื่องมือ เช่น คำนวณสิบสองคูณแปด

ได้เก้าสิบหกแล้ว Host นำผลกลับให้ Agent ตรวจและเลือกขั้นถัดไป

จำไว้ว่า Agent เลือก Host คุม MCP เชื่อม และ Tool ลงมือ

ตอนต่อไป Permission และ Approval ควรอยู่ตรงไหน?

This is a reading guide for a future voice pass. The current export is timed to
the on-screen copy in `scenes.json`, not a recorded narration track.

## Claim mapping and storyboard

| Time | Visual | Claim basis |
| --- | --- | --- |
| 0–5 | Agent → MCP → Tool inside Host | C-001, C-011 |
| 5–11 | MCP title and application ↔ server bridge | C-001, C-002 |
| 11–20 | Server tool list; Calculate highlighted | C-002, C-004, C-006 |
| 20–28 | Calculate input 12 × 8; Client → Server → Tool | C-004, C-011; original illustrative example |
| 28–35 | Result 96 → Observe → next step | C-005, C-011; exact arithmetic |
| 35–42 | Four responsibility rows; approved continuation CTA | C-002, C-006, C-011, C-012 |

## Originality and rights

- Original diagrams, layout, motion, and illustrative calculation authored for this project.
- Original procedural audio synthesized without third-party samples.
- Noto Sans Thai and JetBrains Mono: existing OFL-1.1 dependencies.
- No external screenshots, logos, product footage, music, or real-person likenesses.

## Reproduce

`npm run render:short -- 003-mcp`

Use `--stills` to generate the six layout review frames first. A Chromium browser
is discovered locally; `CHROME_PATH` may select a different executable. No remote
media API is called by this renderer.

Render outputs: `exports/003-mcp/youtube-short/`.
