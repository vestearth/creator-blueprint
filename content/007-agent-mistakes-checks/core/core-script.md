# Canonical Narrative

Status: `recorded-from-published-article`

This narrative is reconstructed from the published X Article so the content item
has a platform-independent core. The published wording remains in
`outputs/x-article/article-draft.md`. Claim IDs point to `research.md`.

## Working title

Published title: Agent ทำผิดซ้ำ อย่าแค่เติมคำห้าม - เปลี่ยนบทเรียนให้เป็นกฎที่เครื่องตรวจได้

Draft heading: agent ทำผิดซ้ำ อย่าแค่เติมคำห้าม: เปลี่ยนบทเรียนให้เป็นกฎที่เครื่องตรวจได้

## Audience promise

เมื่ออ่านจบ จะเห็นว่าทำไมการเติมคำห้ามอย่างเดียวถึงไม่พอเมื่อ agent ทำผิดซ้ำ และ
จุดเริ่มต้นคือเปลี่ยนความผิดพลาดที่ต้องแก้ซ้ำให้เป็นการตรวจ

## Hook concept

ถ้าเคยใช้ AI agent เขียนโค้ด อาจเคยเพิ่มคำเตือนลงในไฟล์กฎหรือพรอมป์ต์ แล้ววันต่อมา
มันก็พลาดแบบเดิมอีก

## Reasoning order

ที่มาของแนวคิด → ทำไมคำเตือนไม่พอ → สองวงวน → ลำดับที่ควรลงแรง → ตัวอย่าง →
จุดเริ่มต้นของเรา

## Main explanation

โพสต์ภาษาไทยสรุปคลิปว่าทุกข้อผิดพลาดของ agent ต้องกลายเป็น lint/check และบอกว่า
คลิปยาว 17 นาที [C-001] โพสต์ต้นทางภาษาอังกฤษอ้าง Lauren Tan ในทำนองเดียวกัน และ
เรียง Mistake → Lint Rule → Automated Proof → Clean Codebase → Self-Merging Agents
[C-002] Hexis ระบุชื่อทอล์ก เวที และวันที่ 11 พฤศจิกายน 2026 [C-003]

Hexis สรุปว่าคำเตือนไม่ได้รับประกันว่าจะมีคนทำตาม และทางแก้เฉพาะหน้าใน repo กลายเป็น
ตัวอย่างที่ agent ตัวถัดไปเลียนแบบ [C-004] ตัวอย่าง `setTimeout` ถูกเล่าในทอล์กตามสไลด์
[C-005] ทีมของเธอจึงห้ามคอมเมนต์เกือบทั้งหมดและใช้ lint rule ให้แก้ที่ต้นเหตุ [C-006]

ทอล์กแบ่งวงวนความเชื่อใจต่ำที่คนเป็นผู้ตรวจ กับวงวนที่ agent ตรวจเอง [C-007] Hexis
จัดลำดับสิ่งที่ควรลงแรงจากตัวโค้ด ไปสู่การตรวจแบบคงที่ แล้วจึงการยืนยันผล ข้อความกฎ
และการตรวจโดยคน [C-008] หลักคือถามก่อนว่าสิ่งที่แก้จะเป็นการตรวจแบบ deterministic
ได้ไหม [C-009]

ตัวอย่างในทอล์กรวมการจำกัด `useEffect` และการห้าม import ข้าม `electron-main` กับ
`electron-renderer` [C-010, C-011] Hexis ให้เริ่มจากความผิดพลาดหนึ่งอย่างโดยไม่คัดลอก
กฎทั้งชุด [C-012]

## Recommendation or conclusion

เลือกความผิดพลาดหนึ่งอย่างที่ต้องแก้ซ้ำ แล้วลองเปลี่ยนเป็นการตรวจ กฎของทีมในทอล์ก
เป็นทางเลือกของทีมนั้น [C-012]

## Caveats

- ข้อความนี้สรุปจากร่างที่เผยแพร่ ไม่ได้เปิดแหล่งต้นทางซ้ำในรอบบันทึกนี้
- รายละเอียดทอล์กมาจากโพสต์และบทความที่ร่างอ้าง ไม่ใช่การถอดคลิปในรอบนี้

## CTA intent

ชวนย้อนดูว่าสัปดาห์นี้ต้องบอก agent เรื่องเดิมซ้ำกี่ครั้ง [C-013]

## Claim references

Material factual statements use C-001 through C-012. The closing question is C-013.
