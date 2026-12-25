# Canonical Narrative

Status: `recorded-from-approved-draft`

This narrative is reconstructed from the approved X Article draft so the
content item has a platform-independent core. The draft wording remains in
`outputs/x-article/article-draft.md`. Claim IDs point to `research.md`.

This item is approved and not published.

## Working title

ให้คนยังคุม AI agent ได้ เริ่มจากดูว่า agent ประกอบด้วยอะไร

## Audience promise

เมื่ออ่านจบ จะเห็นว่า agent ประกอบด้วยอะไร และคนยังตั้งขอบเขตกับการอนุมัติได้อย่างไร
ไม่ว่าจะใช้ Claude, Codex หรือ Grok

## Hook concept

ถ้าปล่อยให้ AI agent ทำงานแทนเรามากขึ้น แล้วกังวลว่าจะยังตรวจและหยุดงานได้หรือเปล่า
ให้เริ่มดูว่า agent ประกอบด้วยอะไร ไม่ใช่ดูแค่ตัวโมเดล

คนยังควบคุม agent ได้ผ่านการกำหนดว่าเครื่องมือใดใช้ได้ การตั้งให้ขออนุมัติก่อนทำสิ่งสำคัญ
และการให้ตรวจแผนก่อนลงมือ

## Reasoning order

ความเสี่ยงของความอิสระ → agent ทำงานอย่างไร → สี่ส่วน → การควบคุมของ Claude →
Codex และ Grok → เมื่อไรที่ agent ควรถาม

## Main explanation

Anthropic ชี้ว่าความอิสระของ agent นำความเสี่ยงใหม่มาด้วย รวมถึงการเข้าใจเจตนาผิด
และ prompt injection [C-001] บทความนิยาม agent ว่าเป็นโมเดลที่กำกับการทำงานและ
การใช้เครื่องมือของตัวเอง และทำงานเป็นวงวนที่กำกับตัวเอง [C-002, C-003] ตัวอย่าง
ใบเสร็จใน Claude Cowork แสดงการวางแผน การเจอข้อจำกัด และการหยุดถาม [C-004]

agent สร้างจากโมเดล harness เครื่องมือ และสภาพแวดล้อม แต่ละส่วนเป็นทั้งความสามารถ
และจุดที่กำกับดูแลได้ [C-005] พฤติกรรมขึ้นกับทั้งสี่ชั้น [C-006]

ผู้ใช้ควบคุม Claude ได้ด้วยการเลือกเครื่องมือและสิทธิ์ของการกระทำ Plan Mode ย้าย
การกำกับไปที่แผนทั้งก้อน และ subagent ทำให้เกิดคำถามเรื่องการประสานงาน [C-007, C-008, C-009]

Codex ใช้ sandbox กับ approval ร่วมกัน [C-010, C-011] Grok แยก permission จาก
sandbox และมี plan mode ที่จำกัดเฉพาะเครื่องมือแก้ไขไฟล์ [C-012, C-013]

Anthropic ฝึกให้ Claude หยุดถามแทนการเดาในสถานการณ์ที่กำกวม และยกผลการวิจัยเรื่อง
อัตราการหยุดถาม [C-014]

## Recommendation or conclusion

ถ้าจะให้ AI agent ทำงานแทนเรามากขึ้น ให้ดูทั้งสี่ส่วนที่ประกอบเป็น agent คือโมเดล harness
เครื่องมือ และสภาพแวดล้อม ไม่ใช่ดูแค่ตัวโมเดล ลองเช็กหนึ่งเรื่องว่าสิทธิ์ของเครื่องมือและ
การอนุมัติที่ตั้งไว้ ยังให้คุณตรวจและหยุดงานสำคัญได้หรือเปล่า ไม่ว่าจะใช้ Claude, Codex
หรือ Grok [C-015]

## Caveats

- ข้อความนี้สรุปจากร่างที่อนุมัติแล้ว ไม่ได้เปิดแหล่งต้นทางซ้ำในรอบบันทึกนี้
- ไม่มีบันทึกว่าผู้เขียนทดลองตั้งค่าผลิตภัณฑ์เหล่านี้เอง
- บทความนี้ยังไม่ได้เผยแพร่

## CTA intent

ชวนดูว่าชุดคำสั่ง เครื่องมือ และสภาพแวดล้อมที่ให้ agent ยังเปิดทางให้ตรวจและหยุดงาน
ได้ในจุดที่สำคัญหรือไม่

## Claim references

Material factual statements use C-001 through C-014. The closing recommendation
is C-015.
