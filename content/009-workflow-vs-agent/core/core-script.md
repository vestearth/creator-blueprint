# Canonical Narrative

Status: `recorded-from-approved-draft`

This narrative is reconstructed from the approved X Article draft so the
content item has a platform-independent core. The draft wording remains in
`outputs/x-article/article-draft.md`. Claim IDs point to `research.md`.

This item is approved and not published.

## Working title

workflow กับ agent ต่างกันอย่างไร และควรเริ่มจากแบบไหน

## Audience promise

เมื่ออ่านจบ จะแยก workflow กับ agent ตามบทความของ Anthropic ได้ และรู้ว่าควรเริ่ม
จากทางที่ง่ายกว่าเมื่อไร

## Hook concept

ถ้ากำลังจะสร้างระบบด้วย AI แล้วลังเลว่าต้องทำเป็น agent ที่ตัดสินใจเองหรือเปล่า คำตอบสั้น ๆ
คือให้เริ่มจากทางที่ง่ายที่สุดก่อน และค่อยเพิ่มความซับซ้อนเมื่อทางที่ง่ายกว่าไม่พอ

ความต่างหลักคือ workflow เดินตามเส้นทางที่กำหนดไว้ล่วงหน้า ส่วน agent ให้โมเดลตัดสินใจเอง
ว่าจะทำงานให้สำเร็จอย่างไร

## Reasoning order

นิยามสองแบบ → เริ่มจากทางที่ง่ายที่สุด → รูปแบบ workflow → เมื่อไรที่ agent เหมาะ →
คำถามก่อนเลือก

## Main explanation

บทความ Building effective agents เรียกระบบเหล่านี้ว่า agentic systems แต่แยก
โครงสร้างของ workflow กับ agent: workflow จัดลำดับผ่านเส้นทางโค้ดที่กำหนดไว้
ส่วน agent ให้ LLM กำกับการทำงานและการใช้เครื่องมือแบบไดนามิก [C-001, C-002]

Anthropic แนะนำให้หาทางที่ง่ายที่สุดก่อน และเพิ่มความซับซ้อนเมื่อจำเป็น เพราะระบบ
แบบ agentic มักแลกความหน่วงและต้นทุนกับผลงาน [C-003, C-004] เมื่อความซับซ้อนคุ้ม
workflow ให้ความคาดเดาได้ ส่วน agent เหมาะเมื่อต้องการความยืดหยุ่น [C-005]

บทความเริ่มจาก augmented LLM แล้วไล่ prompt chaining, routing, parallelization,
orchestrator-workers และ evaluator-optimizer [C-006, C-007, C-008, C-009, C-010, C-011]

agent เริ่มจากคำสั่งผู้ใช้ วางแผน รับข้อมูลจริงจากสภาพแวดล้อม และอาจหยุดรอคน
เหมาะกับปัญหาปลายเปิด แต่มีต้นทุนและความผิดพลาดที่สะสมได้ จึงแนะนำให้ทดสอบใน
sandbox พร้อม guardrail [C-012, C-013] รูปแบบเหล่านี้ไม่ใช่ข้อบังคับ และควรเพิ่ม
ความซับซ้อนเมื่อพิสูจน์ได้ว่าผลดีขึ้น [C-014]

## Recommendation or conclusion

ถ้ายังลังเลว่าควรเริ่มจาก workflow หรือ agent ให้เริ่มจาก workflow หรือพรอมป์ต์ง่าย ๆ ก่อน
แล้วลองถามว่างานนี้บอกเส้นทางล่วงหน้าได้ไหม ถ้าได้ เส้นทางที่กำหนดไว้ก็อาจให้ความสม่ำเสมอ
ที่ต้องการอยู่แล้ว แต่ถ้าทำนายขั้นตอนไม่ได้ จึงค่อยพิจารณา agent และเตรียมการทดสอบกับ
guardrail ไปพร้อมกัน [C-015]

## Caveats

- ข้อความนี้สรุปจากร่างที่อนุมัติแล้ว ไม่ได้เปิดแหล่งต้นทางซ้ำในรอบบันทึกนี้
- ไม่มีบันทึกว่าผู้เขียนทดลองสร้าง workflow หรือ agent ตามรูปแบบเหล่านี้เอง
- บทความนี้ยังไม่ได้เผยแพร่

## CTA intent

ชวนถามตัวเองว่างานนี้บอกเส้นทางล่วงหน้าได้ไหม ก่อนเลือก workflow หรือ agent

## Claim references

Material factual statements use C-001 through C-014. The closing question is
C-015.
