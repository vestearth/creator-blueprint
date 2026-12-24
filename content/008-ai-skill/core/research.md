# Research

Status: `recorded-from-stored-draft`

Research completed: `not-recorded`

This ledger is filled only from the stored article draft and the sources
listed in that draft. The linked pages were not reopened while recording this
item. Access dates were not recorded.

The stored draft is the local draft. The X API exposed the same five source
links as the draft's แหล่งที่มา section. The full published body was not
retrieved, so claims below follow the stored draft only.

## Research question

ตามเอกสารที่บทความอ้าง Agent Skills คืออะไร ไฟล์ `SKILL.md` ต้องมีอะไร agent
โหลด skill เมื่อไร และต่างจากพรอมป์ต์ครั้งเดียวอย่างไร?

## Claim ledger

| ID | Claim | Source | Accessed | Source type | Confidence | Intended use |
| --- | --- | --- | --- | --- | --- | --- |
| C-001 | หน้า Agent Skills Overview อธิบายว่า Agent Skills เป็นรูปแบบเปิดที่น้ำหนักเบา ใช้เพิ่มความสามารถและความเชี่ยวชาญให้ AI agent โดยแกนของ skill คือโฟลเดอร์ที่มีไฟล์ `SKILL.md` และรูปแบบนี้พัฒนาขึ้นโดย Anthropic ก่อน แล้วจึงเผยแพร่เป็นมาตรฐานเปิด | [Agent Skills Overview](https://agentskills.io/home) | not-recorded | Primary — open standard overview, as cited in the article | not-rechecked | นิยาม skill |
| C-002 | เอกสาร Build skills ของ Codex บอกว่า skill ใช้เพิ่มความสามารถเฉพาะงานให้ ChatGPT และ Codex และ skill สร้างอยู่บนมาตรฐานเปิดของ agent skills | [Build skills ของ Codex](https://developers.openai.com/codex/skills) | not-recorded | Primary — product documentation, as cited in the article | not-rechecked | นิยามฝั่ง Codex |
| C-003 | เอกสาร Agent skills ของ Grok Build บอกว่า Agent Skills เป็นมาตรฐานเปิดสำหรับเพิ่มความสามารถเฉพาะทางให้ AI agent | [Agent skills ของ Grok Build](https://docs.grok.com/build/agents-window/skills) | not-recorded | Primary — product documentation, as cited in the article | not-rechecked | นิยามฝั่ง Grok Build |
| C-004 | ไฟล์ `SKILL.md` มี metadata ซึ่งอย่างน้อยต้องมี `name` กับ `description` และมีคำสั่งที่บอก agent ว่าจะทำงานนั้นอย่างไร นอกจากนี้ skill ยังรวมสคริปต์ เอกสารอ้างอิง เทมเพลต และทรัพยากรอื่นไว้ด้วยได้ | [Agent Skills Overview](https://agentskills.io/home) | not-recorded | Primary — as cited in the article | not-rechecked | สิ่งที่อยู่ใน skill |
| C-005 | เอกสาร Agent Skills ของ Claude อธิบายว่า แต่ละ skill รวมคำสั่ง metadata และทรัพยากรเสริม เช่น สคริปต์และเทมเพลต ไว้ด้วยกัน และ Claude จะใช้ skill นั้นเองเมื่อเกี่ยวข้องกับงาน | [Agent Skills ของ Claude](https://docs.claude.com/en/docs/agents-and-tools/agent-skills/overview) | not-recorded | Primary — product documentation, as cited in the article | not-rechecked | นิยามฝั่ง Claude |
| C-006 | หน้า Overview ยกโครงโฟลเดอร์ตัวอย่าง `my-skill/` ซึ่งมี `SKILL.md` ที่ต้องมี และมี `scripts/`, `references/`, `assets/` เป็นส่วนไม่บังคับ | [Agent Skills Overview](https://agentskills.io/home); ภาพ `folder.png` | not-recorded | Primary — as cited in the article | not-rechecked | โครงโฟลเดอร์และภาพประกอบ |
| C-007 | เอกสารของ Claude ระบุว่าทุก skill ต้องมีไฟล์ `SKILL.md` ที่ขึ้นต้นด้วย YAML frontmatter และฟิลด์ที่ต้องมีคือ `name` กับ `description` | [Agent Skills ของ Claude](https://docs.claude.com/en/docs/agents-and-tools/agent-skills/overview) | not-recorded | Primary — as cited in the article | not-rechecked | ฟิลด์ที่ต้องมี |
| C-008 | ข้อกำหนดของ `name` ตามเอกสารของ Claude คือยาวได้ไม่เกิน 64 ตัวอักษร ใช้ได้เฉพาะตัวพิมพ์เล็ก ตัวเลข และขีดกลาง ห้ามมีแท็ก XML และห้ามใช้คำสงวนคือ anthropic และ claude | [Agent Skills ของ Claude](https://docs.claude.com/en/docs/agents-and-tools/agent-skills/overview) | not-recorded | Primary — as cited in the article | not-rechecked | ข้อกำหนด `name` |
| C-009 | `description` ตามเอกสารของ Claude ต้องไม่ว่าง ยาวได้ไม่เกิน 1,024 ตัวอักษร และห้ามมีแท็ก XML ต้องบอกทั้งว่า skill ทำอะไร และเมื่อไรที่ Claude ควรใช้ เพราะเป็นข้อความที่ Claude ใช้เทียบกับคำขอ | [Agent Skills ของ Claude](https://docs.claude.com/en/docs/agents-and-tools/agent-skills/overview) | not-recorded | Primary — as cited in the article | not-rechecked | ข้อกำหนด `description` |
| C-010 | เอกสารของ Codex ระบุว่า `SKILL.md` ต้องมี `name` และ `description` และแนะนำให้เขียน description ให้กระชับ โดยบอกว่าควรใช้ skill นั้นเมื่อไรและควรข้ามเมื่อไร | [Build skills ของ Codex](https://developers.openai.com/codex/skills) | not-recorded | Primary — as cited in the article | not-rechecked | ข้อกำหนดฝั่ง Codex |
| C-011 | เอกสารของ Grok Build ระบุว่า `name` และ `description` เป็นฟิลด์ที่ต้องมี และ description ใช้อธิบายว่า skill ทำอะไรและใช้เมื่อไร เพื่อให้ agent ใช้ตัดสินว่า skill นั้นเกี่ยวข้องกับงานหรือไม่ | [Agent skills ของ Grok Build](https://docs.grok.com/build/agents-window/skills) | not-recorded | Primary — as cited in the article | not-rechecked | ข้อกำหนดฝั่ง Grok Build |
| C-012 | หน้า Overview เรียกวิธีโหลดนี้ว่า progressive disclosure และแบ่งเป็น Discovery, Activation และ Execution โดยตอนเริ่มต้นโหลดเฉพาะชื่อและคำอธิบาย อ่านคำสั่งทั้งหมดเมื่องานตรงกับคำอธิบาย แล้วจึงทำตามคำสั่ง | [Agent Skills Overview](https://agentskills.io/home); ภาพ `stages.png` | not-recorded | Primary — as cited in the article | not-rechecked | สามขั้นของการโหลด |
| C-013 | เอกสารของ Codex บอกว่า skill ใช้ progressive disclosure เช่นกัน แต่ Codex CLI ตั้งแต่เวอร์ชัน 0.176.0 จะไม่ใส่คำอธิบายของ skill ไว้ในรายการ skill เริ่มต้นของโมเดลโดยค่าเริ่มต้น และแนะนำให้เรียก skill โดยตรงหรือตั้งชื่อให้บอกงาน ถ้างานปรากฏอยู่แค่ในคำอธิบาย | [Build skills ของ Codex](https://developers.openai.com/codex/skills) | not-recorded | Primary — as cited in the article | not-rechecked | ข้อควรรู้ของ Codex CLI |
| C-014 | เอกสารของ Grok Build บอกว่าเมื่อเริ่มทำงาน จะค้นหา skill จากโฟลเดอร์ skill โดยอัตโนมัติ และเพื่อความเข้ากันได้ โหลด skill จาก `.claude/skills/`, `.codex/skills/`, `~/.claude/skills/` และ `~/.codex/skills/` ได้ด้วย | [Agent skills ของ Grok Build](https://docs.grok.com/build/agents-window/skills) | not-recorded | Primary — as cited in the article | not-rechecked | การค้นหา skill ของ Grok Build |
| C-015 | เอกสารของ Claude อธิบายการโหลดเป็นระดับ: ระดับ 1 Metadata ประมาณ 100 tokens ต่อ skill ระดับ 2 Instructions ต่ำกว่า 5k tokens และระดับ 3 ขึ้นไปไม่มีต้นทุนจนกว่าจะถูกเข้าถึง | [Agent Skills ของ Claude](https://docs.claude.com/en/docs/agents-and-tools/agent-skills/overview) | not-recorded | Primary — as cited in the article | not-rechecked | ระดับการโหลดของ Claude |
| C-016 | เอกสารของ Claude ยกตัวอย่าง skill ชื่อ pdf-processing ว่า ตอนเริ่มต้นมีแค่ชื่อและคำอธิบาย เมื่อผู้ใช้ขอให้ดึงข้อความจาก PDF แล้วสรุป Claude จึงอ่าน `SKILL.md` และถ้าไม่ต้องกรอกฟอร์มก็จะไม่อ่าน `FORMS.md` | [Agent Skills ของ Claude](https://docs.claude.com/en/docs/agents-and-tools/agent-skills/overview) | not-recorded | Primary — as cited in the article | not-rechecked | ตัวอย่างการโหลดเมื่อจำเป็น |
| C-017 | เอกสารของ Claude เทียบว่า พรอมป์ต์เป็นคำสั่งระดับบทสนทนาสำหรับงานครั้งเดียว ส่วน skill โหลดเมื่อต้องการ จึงไม่ต้องเขียนคำแนะนำเดิมซ้ำ และระบุประโยชน์ว่าทำให้เชี่ยวชาญงานเฉพาะด้าน ลดการทำซ้ำ และประกอบ skill หลายตัวได้ | [Agent Skills ของ Claude](https://docs.claude.com/en/docs/agents-and-tools/agent-skills/overview) | not-recorded | Primary — as cited in the article | not-rechecked | ความต่างจากพรอมป์ต์ครั้งเดียว |
| C-018 | หน้า Overview บอกว่า skill เก็บความรู้เชิงขั้นตอนและบริบทเฉพาะของบริษัท ทีม หรือผู้ใช้ ไว้ในโฟลเดอร์ที่พกพาได้และเก็บในระบบควบคุมเวอร์ชันได้ โดย agent โหลดเมื่อต้องการ | [Agent Skills Overview](https://agentskills.io/home) | not-recorded | Primary — as cited in the article | not-rechecked | skill เป็นโฟลเดอร์ที่พกพาได้ |
| C-019 | เอกสารของ Claude แนะนำให้ใช้ skill จากแหล่งที่เชื่อถือได้ และถ้าจำเป็นต้องใช้จากแหล่งที่ไม่รู้จัก ให้ตรวจทุกไฟล์อย่างละเอียดและคิดเหมือนการติดตั้งซอฟต์แวร์ | [Agent Skills ของ Claude](https://docs.claude.com/en/docs/agents-and-tools/agent-skills/overview) | not-recorded | Primary — as cited in the article | not-rechecked | ข้อควรรู้ก่อนใช้ skill ของคนอื่น |
| C-020 | คำแนะนำปิดท้ายให้ดูว่างานที่อธิบายซ้ำเขียนเป็น `SKILL.md` ได้ไหม และให้ description บอกงานที่ใช้ skill นั้น เป็นข้อสรุปเชิงบรรณาธิการจากเอกสารข้างต้น | Inference from C-007–C-014 as presented in the article | not-recorded | Editorial guidance in the stored article | not-rechecked | ปิดท้าย |

## Definitions and comparisons

- **Agent Skills:** รูปแบบเปิดที่น้ำหนักเบา แกนคือโฟลเดอร์ที่มี `SKILL.md` [C-001]
- **`name` / `description`:** metadata ที่เอกสารของ Claude, Codex และ Grok Build ระบุว่าต้องมี [C-007, C-010, C-011]
- **progressive disclosure:** โหลดชื่อและคำอธิบายก่อน แล้วจึงอ่านคำสั่งและทรัพยากรเมื่อจำเป็น [C-012, C-015]
- **พรอมป์ต์ครั้งเดียว:** คำสั่งระดับบทสนทนาสำหรับงานครั้งเดียว ตามที่เอกสารของ Claude เทียบกับ skill [C-017]

## Conflicting evidence or uncertainty

- ร่างบทความลิสต์แหล่งที่มาห้าแหล่ง รวม Skills ในศูนย์ช่วยเหลือของ Grok ที่ https://grok.com/help/customization/skills แต่ไม่ได้ผูกประโยคในเนื้อหากับ URL นั้น
- หน้าแหล่งที่มาไม่ได้ถูกเปิดซ้ำในรอบบันทึกรายการนี้
- X API ส่ง `plain_text` ของบทความที่เผยแพร่เป็นสตริงว่าง จึงเทียบเนื้อหาทั้งบทกับร่างที่เก็บไว้ไม่ได้
- ไม่มีหลักฐานในร่างว่าผู้เขียนทดลองสร้าง skill บนเครื่องของตนเอง

## Facts requiring a pre-publish freshness check

- ข้อกำหนด `name`/`description`, เวอร์ชัน Codex CLI 0.176.0, ค่าประมาณ token และโฟลเดอร์ที่ Grok Build อ่านได้ ขึ้นกับเอกสารผลิตภัณฑ์ซึ่งอาจเปลี่ยนได้
- การตรวจความสดของแหล่งก่อนเผยแพร่ไม่ได้ถูกบันทึก

## Sources considered but not used

ร่างลิสต์ Skills ในศูนย์ช่วยเหลือของ Grok ไว้ในแหล่งที่มา แต่เนื้อหาที่เก็บไว้ไม่ได้อ้างข้อความจากหน้านั้นโดยตรง
