# Canonical Narrative

Status: `recorded-from-stored-draft`

This narrative is reconstructed from the stored X Article draft so the content
item has a platform-independent core. The stored wording remains in
`outputs/x-article/article-draft.md`. Claim IDs point to `research.md`.

The X API returned an empty published `plain_text`, so this narrative follows
the local draft. Title, opening preview, code block, source links, and images
were consistent with what the API exposed. The full published body was not
verified.

## Working title

AI skill คืออะไร และไฟล์ SKILL.md มีอะไรบ้าง

## Audience promise

เมื่ออ่านจบ จะรู้ว่า skill คือโฟลเดอร์ที่มี `SKILL.md` agent โหลดมันทีละขั้นอย่างไร
และต่างจากพรอมป์ต์ครั้งเดียวตรงไหน

## Hook concept

ถ้าเคยใช้ AI agent ทำงานเดิมซ้ำ ๆ คงเคยต้องพิมพ์วิธีทำแบบเดิมอธิบายให้มันฟังใหม่
ทุกครั้ง ทั้งที่งานก็เหมือนเดิม

## Reasoning order

นิยาม skill และโครงโฟลเดอร์ → `name` กับ `description` → การโหลดทีละขั้น →
ต่างจากพรอมป์ต์ครั้งเดียว → ข้อควรรู้ก่อนใช้ skill ของคนอื่น

## Main explanation

หน้า Agent Skills Overview อธิบายว่า Agent Skills เป็นรูปแบบเปิดที่น้ำหนักเบา
แกนของ skill คือโฟลเดอร์ที่มีไฟล์ `SKILL.md` และรูปแบบนี้พัฒนาขึ้นโดย Anthropic
ก่อนแล้วจึงเผยแพร่เป็นมาตรฐานเปิด [C-001] เอกสารของ Codex และ Grok Build อธิบาย
ไปทางเดียวกันว่า skill เพิ่มความสามารถเฉพาะงานหรือเฉพาะทางให้ agent [C-002, C-003]

ไฟล์มี metadata อย่างน้อย `name` กับ `description` และมีคำสั่ง รวมถึงสคริปต์
เอกสาร เทมเพลต และทรัพยากรอื่นได้ [C-004, C-005] หน้า Overview ยกโครงโฟลเดอร์
ตัวอย่าง `my-skill/` [C-006]

เอกสารของ Claude ระบุว่า `SKILL.md` ขึ้นต้นด้วย YAML frontmatter ฟิลด์ที่ต้องมีคือ
`name` กับ `description` พร้อมข้อจำกัดความยาว ชุดอักขระ และคำสงวน [C-007, C-008, C-009]
Codex และ Grok Build ก็กำหนด `name` กับ `description` และให้ description บอกว่า
ใช้ skill เมื่อไร [C-010, C-011]

Overview เรียกการโหลดนี้ว่า progressive disclosure แบ่งเป็น Discovery, Activation
และ Execution [C-012] Codex ใช้วิธีเดียวกัน แต่ Codex CLI ตั้งแต่ 0.176.0 ไม่ใส่
คำอธิบายในรายการเริ่มต้นโดยค่าเริ่มต้น [C-013] Grok Build ค้นหา skill อัตโนมัติ
และอ่านโฟลเดอร์ของ Claude กับ Codex ได้ [C-014] Claude โหลดเป็นระดับพร้อมค่า
ประมาณของ token และยกตัวอย่าง pdf-processing [C-015, C-016]

Claude เทียบว่าพรอมป์ต์เป็นคำสั่งสำหรับงานครั้งเดียว ส่วน skill โหลดเมื่อต้องการ
[C-017] Overview บอกว่า skill เก็บความรู้เชิงขั้นตอนไว้ในโฟลเดอร์ที่พกพาได้ [C-018]
เอกสารของ Claude แนะนำให้ใช้ skill จากแหล่งที่เชื่อถือได้ และตรวจทุกไฟล์ถ้าแหล่ง
ไม่รู้จัก [C-019]

## Recommendation or conclusion

ถ้ามีงานที่ต้องอธิบายวิธีทำให้ agent ฟังซ้ำ ลองดูว่าวิธีนั้นเขียนเป็นคำสั่งใน
`SKILL.md` ได้ไหม และให้ description บอกว่า skill ใช้กับงานแบบไหน ถ้าใช้ทั้ง
Claude, Codex และ Grok ให้ดูเอกสารของแต่ละตัวว่ามันเลือก skill จากข้อมูลส่วนไหน
[C-020]

## Caveats

- ข้อความนี้สรุปจากร่างที่เก็บไว้ ไม่ได้เปิดเอกสารต้นทางซ้ำในรอบบันทึกนี้
- เนื้อหาที่เผยแพร่ทั้งบทความไม่ได้ถูกดึงมาเทียบ เพราะ X API ส่ง `plain_text` ว่าง
- ไม่มีบันทึกว่าผู้เขียนทดลองสร้างหรือใช้ skill เหล่านี้เอง
- ลิงก์ศูนย์ช่วยเหลือของ Grok อยู่ในส่วนแหล่งที่มา แต่ร่างไม่ได้ผูกประโยคในเนื้อหากับ URL นั้น

## CTA intent

ชวนดูว่างานที่ต้องอธิบายซ้ำเขียนเป็น `SKILL.md` ได้ไหม และให้ description บอกงาน
ที่ใช้ skill นั้น

## Claim references

Material factual statements use C-001 through C-019. The closing recommendation
is C-020.
