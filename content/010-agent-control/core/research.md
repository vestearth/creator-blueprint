# Research

Status: `recorded-from-approved-draft`

Research completed: `not-recorded`

This ledger is filled only from the approved article draft and the sources
listed in that draft. The linked pages were not reopened while recording this
item. Access dates were not recorded.

This item is approved and not published.

## Research question

ตามแหล่งที่ร่างอ้าง agent ทำงานอย่างไร ประกอบด้วยอะไร และคนยังควบคุม Claude,
Codex และ Grok ได้อย่างไร?

## Claim ledger

| ID | Claim | Source | Accessed | Source type | Confidence | Intended use |
| --- | --- | --- | --- | --- | --- | --- |
| C-001 | Anthropic ชี้ว่าความอิสระที่ทำให้ agent มีประโยชน์ ก็นำความเสี่ยงใหม่มาด้วย เพราะ agent ทำงานโดยมีคนดูแลน้อยลง จึงมีโอกาสมากขึ้นที่จะเข้าใจเจตนาของผู้ใช้ผิด และ agent ยังเป็นเป้าของ prompt injection | [Trustworthy agents in practice](https://www.anthropic.com/research/trustworthy-agents) | not-recorded | Primary — Anthropic research article, as cited in the draft | not-rechecked | เปิดเรื่องความเสี่ยงของความอิสระ |
| C-002 | บทความนิยาม agent ว่าเป็นโมเดล AI ที่กำกับการทำงานและการใช้เครื่องมือของตัวเองเมื่อทำงานให้สำเร็จ คือตัดสินใจเองว่าจะทำสิ่งที่ผู้ใช้ต้องการให้สำเร็จอย่างไร แทนที่จะเดินตามสคริปต์ที่ตายตัว | [Trustworthy agents in practice](https://www.anthropic.com/research/trustworthy-agents) | not-recorded | Primary — as cited in the draft | not-rechecked | นิยาม agent |
| C-003 | ความต่างจากแชทบอตในทางปฏิบัติคือ agent ทำงานเป็นวงวนที่กำกับตัวเอง โดยวางแผน ลงมือ ดูผล ปรับ แล้วทำซ้ำ จนงานเสร็จ หรือจนกว่าจะต้องหยุดถามคน | [Trustworthy agents in practice](https://www.anthropic.com/research/trustworthy-agents) | not-recorded | Primary — as cited in the draft | not-rechecked | วงวนการทำงาน |
| C-004 | ตัวอย่างในบทความคือการขอให้ Claude ใน Claude Cowork ส่งใบเสร็จจากทริปธุรกิจ; ถ้าค่าโรงแรมถูกตีกลับ Claude อาจหยุดถามว่าควรไปดึงนโยบายค่าใช้จ่ายก่อนลองใหม่หรือไม่ แล้วจึงปรับแผนเมื่อได้รับอนุญาต | [Trustworthy agents in practice](https://www.anthropic.com/research/trustworthy-agents) | not-recorded | Primary — as cited in the draft | not-rechecked | ตัวอย่างวงวนและการหยุดถาม |
| C-005 | บทความบอกว่า agent สร้างจากสี่ส่วน คือ โมเดล, harness, เครื่องมือ และสภาพแวดล้อม และแต่ละส่วนเป็นทั้งแหล่งของความสามารถและจุดที่กำกับดูแลได้ | [Trustworthy agents in practice](https://www.anthropic.com/research/trustworthy-agents); ภาพ `parts.png` | not-recorded | Primary — as cited in the draft | not-rechecked | สี่ส่วนของ agent |
| C-006 | บทความตั้งข้อสังเกตว่าการพูดคุยเรื่องนโยบาย AI ส่วนใหญ่เน้นที่โมเดล แต่พฤติกรรมของ agent ขึ้นกับทั้งสี่ชั้น โมเดลที่ฝึกมาดีก็ยังถูกใช้ในทางที่ไม่ดีได้ผ่าน harness เครื่องมือ หรือสภาพแวดล้อม | [Trustworthy agents in practice](https://www.anthropic.com/research/trustworthy-agents) | not-recorded | Primary — as cited in the draft | not-rechecked | เหตุผลที่ต้องดูทุกส่วน |
| C-007 | ใน Claude.ai และ Claude Desktop ผู้ใช้เลือกได้ว่าจะเปิดใช้เครื่องมือใด และตั้งค่าสิทธิ์ของการกระทำแต่ละอย่างได้ เช่น อนุญาตเสมอ ต้องขออนุมัติ หรือบล็อก | [Trustworthy agents in practice](https://www.anthropic.com/research/trustworthy-agents) | not-recorded | Primary — as cited in the draft | not-rechecked | การควบคุมด้วยสิทธิ์ของ Claude |
| C-008 | ใน Claude Code มี Plan Mode ให้ Claude แสดงแผนให้ผู้ใช้ตรวจ แก้ไข และอนุมัติก่อนที่อะไรจะเกิดขึ้น และผู้ใช้ยังเข้าไปแทรกได้ระหว่างที่แผนทำงาน; บทความบอกว่าวิธีนี้ย้ายการกำกับจากขั้นตอนย่อยไปอยู่ที่กลยุทธ์โดยรวม | [Trustworthy agents in practice](https://www.anthropic.com/research/trustworthy-agents) | not-recorded | Primary — as cited in the draft | not-rechecked | Plan Mode ของ Claude Code |
| C-009 | บทความพูดถึง subagent คือกรณีที่ agent ในผลิตภัณฑ์อย่าง Claude Code ส่งงานบางส่วนให้ Claude ตัวอื่นทำงานขนานกัน และ Anthropic ระบุว่ากำลังสำรวจรูปแบบการประสานงานเพื่อให้ผู้ใช้เข้าใจและกำกับการทำงานที่ไม่ได้เห็นเป็นเส้นเดียว | [Trustworthy agents in practice](https://www.anthropic.com/research/trustworthy-agents) | not-recorded | Primary — as cited in the draft | not-rechecked | คำถามเรื่อง subagent |
| C-010 | บทความ Running Codex safely at OpenAI อธิบายว่า sandbox กำหนดขอบเขตทางเทคนิค เช่น Codex เขียนไฟล์ได้ที่ไหน เข้าถึงเครือข่ายได้หรือไม่ ส่วน approval policy กำหนดว่าเมื่อไร Codex ต้องขออนุญาตก่อนทำ และ OpenAI ใช้หลักว่าการกระทำประจำวันที่มีความเสี่ยงต่ำควรทำได้โดยไม่ติดขัด ส่วนการกระทำที่เสี่ยงสูงกว่าควรหยุดให้ตรวจก่อน | [Running Codex safely at OpenAI](https://openai.com/index/running-codex-safely/); ภาพ `control-three.png` | not-recorded | Primary — OpenAI article, as cited in the draft | not-rechecked | sandbox กับ approval ของ Codex |
| C-011 | เอกสาร Agent approvals and security ของ Codex อธิบายว่า ในค่าตั้งแบบ Auto เช่น `--sandbox workspace-write --ask-for-approval on-request` Codex อ่านไฟล์ แก้ไขไฟล์ และรันคำสั่งใน working directory ได้เอง แต่จะขออนุมัติเมื่อต้องแก้ไฟล์นอก workspace หรือรันคำสั่งที่ต้องใช้เครือข่าย และถ้าต้องการคุยหรือวางแผนโดยไม่แก้ไขอะไร ให้สลับเป็นโหมด read-only ด้วยคำสั่ง `/permissions` | [Agent approvals and security ของ Codex](https://developers.openai.com/codex/agent-approvals-security) | not-recorded | Primary — product documentation, as cited in the draft | not-rechecked | ค่าตั้ง Auto และโหมด read-only ของ Codex |
| C-012 | เอกสาร Permissions ของ Grok Build บอกว่า permission เป็นตัวกำหนดว่าการเรียกเครื่องมือใดรันได้ ส่วน sandbox จำกัดว่าการเรียกที่ได้รับอนุมัติแล้วทำอะไรได้บ้างกับไฟล์และเครือข่าย โหมดมี Ask, Auto และ Always-approve และ deny ชนะ allow เสมอ | [Permissions ของ Grok Build](https://docs.grok.com/build/features/permissions) | not-recorded | Primary — product documentation, as cited in the draft | not-rechecked | permission และ sandbox ของ Grok |
| C-013 | เอกสาร Plan mode ของ Grok Build บอกว่าใน plan mode agent จะสำรวจโค้ดและร่างแผนให้ผู้ใช้อนุมัติก่อนแก้ไขอะไร โหมด Auto กับ Always-approve จะไม่ข้ามการตรวจแผนนี้ แต่ plan mode จำกัดเฉพาะเครื่องมือแก้ไขไฟล์ ไม่ได้จำกัด shell โดย bash ยังเขียนไฟล์ผ่านการ redirect ได้ | [Plan mode ของ Grok Build](https://docs.grok.com/build/features/plan-mode) | not-recorded | Primary — product documentation, as cited in the draft | not-rechecked | ข้อจำกัดของ plan mode ของ Grok |
| C-014 | บทความบอกว่า Anthropic ฝึกให้ Claude หยุดถามแทนการเดาเองในสถานการณ์ที่กำกวม และยกผลการวิจัยว่าในงานที่ซับซ้อน ผู้ใช้ขัดจังหวะ Claude บ่อยกว่างานง่ายเพียงเล็กน้อย แต่อัตราที่ Claude หยุดถามเองเพิ่มขึ้นเกือบเท่าตัว | [Trustworthy agents in practice](https://www.anthropic.com/research/trustworthy-agents) | not-recorded | Primary — as cited in the draft | not-rechecked | เมื่อไรที่ agent ควรถาม |
| C-015 | คำแนะนำปิดท้ายให้ดูชุดคำสั่ง เครื่องมือ และสภาพแวดล้อมด้วยว่ายังเปิดทางให้ตรวจและหยุดงานได้ เป็นข้อสรุปเชิงบรรณาธิการจากแหล่งข้างต้น | Inference from C-005–C-013 as presented in the draft | not-recorded | Editorial guidance in the approved draft | not-rechecked | ปิดท้าย |

## Definitions and comparisons

- **Agent ตามบทความของ Anthropic:** โมเดลที่กำกับการทำงานและการใช้เครื่องมือของตัวเอง [C-002]
- **Harness:** ชุดคำสั่งและข้อจำกัดที่โมเดลทำงานอยู่ภายใต้ [C-005]
- **Sandbox ของ Codex:** ขอบเขตทางเทคนิคของการทำงาน แยกจาก approval policy [C-010]
- **Permission กับ sandbox ของ Grok Build:** permission กำหนดว่าการเรียกเครื่องมือใดรันได้; sandbox จำกัดสิ่งที่การเรียกที่อนุมัติแล้วทำได้ [C-012]

## Conflicting evidence or uncertainty

- ตัวอย่าง Claude มาจากบทความของ Anthropic ที่เล่าถึงผลิตภัณฑ์ของ Claude; ส่วน Codex และ Grok มาจากเอกสารของแต่ละผลิตภัณฑ์ตามที่ร่างระบุ
- หน้าแหล่งที่มาไม่ได้ถูกเปิดซ้ำในรอบบันทึกรายการนี้
- ไม่มีหลักฐานในร่างว่าผู้เขียนทดลองตั้งค่าผลิตภัณฑ์เหล่านี้เอง
- บทความนี้ยังไม่ได้เผยแพร่

## Facts requiring a pre-publish freshness check

- พฤติกรรมสิทธิ์, sandbox, approval และ plan mode ของ Claude, Codex และ Grok ขึ้นกับเอกสารผลิตภัณฑ์ซึ่งอาจเปลี่ยนได้
- การตรวจความสดของแหล่งก่อนเผยแพร่ไม่ได้ถูกบันทึก

## Sources considered but not used

ไม่มีรายการแหล่งที่พิจารณาแล้วไม่ใช้ในร่างที่อนุมัติ
