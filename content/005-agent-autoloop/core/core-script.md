# Canonical Narrative

Status: `recorded-from-published-article`

This narrative is reconstructed from the published X Article so the content item
has a platform-independent core. The published wording remains in
`outputs/x-article/article-draft.md`. Claim IDs point to `research.md`.

## Working title

ให้สิทธิ์ AI agent แค่ไหน ถึงจะปล่อยให้ทำงานเองได้: บทเรียนจาก agent-autoloop กับ Claude Code

## Audience promise

เมื่ออ่านจบ จะรู้ว่าควรเริ่มที่สิทธิ์ระดับใดก่อนปล่อย agent ทำงานเอง และจุดไหนที่
`read`, `full` หรือ `askFirst` ไม่ได้กันอย่างที่คิด

## Hook concept

คนที่ใช้ Claude Code หรือ agent บนบรรทัดคำสั่งอยากให้งานเดินต่อเบื้องหลัง โดยไม่ต้อง
เฝ้าเทอร์มินัล คำถามคือควรเริ่มจากสิทธิ์อ่านอย่างเดียว สิทธิ์แก้ไฟล์ หรือสิทธิ์เต็ม

## Reasoning order

นิยาม agent-autoloop → ระดับสิทธิ์และการแปลงเป็นโหมด Claude Code → เริ่มที่ `edit` →
เลี่ยง `full` และอย่าพึ่ง `askFirst` อย่างเดียว → `read` ไม่กันคีย์ลับ → เช็กลิสต์

## Main explanation

README ของโปรเจกต์อธิบายว่าการใช้ agent บนบรรทัดคำสั่งแบบปกติต้องคอยดูเทอร์มินัล
และงานหยุดเมื่อปิดหน้าต่าง [C-001] agent-autoloop ให้ agent ทำงานเป็นวงวนเบื้องหลัง
เงียบเมื่อจัดการเองได้ และส่งการ์ดเมื่อต้องให้ผู้ใช้ตัดสินใจ [C-002]

ค่า `access` มี `read`, `edit` และ `full`; ค่าเริ่มต้นคือ `edit` [C-003] เมื่อใช้กับ
Claude Code ปลั๊กอินแปลงเป็น `plan`, `acceptEdits` และ `bypassPermissions` [C-004]
สิทธิ์ตั้งจาก `rules.json` บนเครื่อง และเหตุการณ์ที่มีฟิลด์ `cwd`, `agent` หรือ
`access` ถูกปฏิเสธ [C-005] ตัวอย่างในบทความให้ `browser-owner` ใช้สิทธิ์ `edit` [C-006]

เอกสารความปลอดภัยอธิบายว่าการแยกข้อความของคนอื่นออกจากพรอมป์ต์ยังกัน prompt
injection ได้ไม่ทั้งหมด จึงใช้ `edit` เป็นค่าเริ่มต้น [C-007] คู่มือ skill ให้บอกผู้ใช้
ชัดเจนก่อนใช้ `full` [C-008] `askFirst` เป็นข้อกำหนดในพรอมป์ต์ สิ่งที่กันได้จริงคือ
`access` และแซนด์บ็อกซ์ [C-009] `read` ไม่ได้หมายความว่าอ่านคีย์ลับบนเครื่องไม่ได้
ถ้าต้องแยกคีย์ลับ ให้ใช้บัญชีระบบแยกหรือคอนเทนเนอร์ [C-010, C-011]

## Recommendation or conclusion

เริ่มที่ `edit` ยังไม่ใช้ `full` จนกว่าจะพิจารณาว่า agent เข้าถึงอะไรได้บ้าง อย่าพึ่ง
`askFirst` อย่างเดียว และอย่าคิดว่า `read` กันการอ่านคีย์ลับ [C-012]

## Caveats

- ข้อความนี้สรุปจากร่างที่เผยแพร่ ไม่ได้เปิดเอกสารต้นทางซ้ำในรอบบันทึกนี้
- ไม่มีบันทึกว่าผู้เขียนทดลองการตั้งค่าเหล่านี้เอง

## CTA intent

ชวนเปิด `rules.json` ของตนเองแล้วดูว่า agent แต่ละตัวใช้สิทธิ์ระดับไหนอยู่

## Claim references

Material factual statements use C-001 through C-011. The starting recommendation
and checklist are C-012.
