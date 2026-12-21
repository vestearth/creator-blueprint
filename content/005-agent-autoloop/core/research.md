# Research

Status: `recorded-from-published-article`

Research completed: `not-recorded`

This ledger is filled only from the published article draft and the sources
listed in that draft. The linked pages were not reopened while recording this
item. Access dates were not recorded.

## Research question

ถ้าจะปล่อยให้ agent ทำงานวนไปจนจบ ควรเริ่มจากสิทธิ์ระดับใด และข้อจำกัดของ
`read`, `edit`, `full`, `askFirst` ตามเอกสารของ agent-autoloop คืออะไร?

## Claim ledger

| ID | Claim | Source | Accessed | Source type | Confidence | Intended use |
| --- | --- | --- | --- | --- | --- | --- |
| C-001 | README ของโปรเจกต์อธิบายว่า ปกติใช้ agent บนบรรทัดคำสั่งอย่าง Claude Code หรือ Codex โดยคอยดูเทอร์มินัล; ถ้าปิดหน้าต่างหรือเดินออกไป งานก็หยุด | [README.en.md](https://github.com/KKKKhazix/agent-autoloop/blob/main/README.en.md) | not-recorded | Primary — project documentation, as cited in the article | not-rechecked | เปิดเรื่องว่าทำไมจึงอยากให้ agent ทำงานเบื้องหลัง |
| C-002 | agent-autoloop เปลี่ยน agent เหล่านั้นให้ทำงานเป็นวงวนเบื้องหลัง เงียบเมื่อจัดการเองได้ และส่งการ์ดเมื่อมีเรื่องที่ต้องให้ผู้ใช้ตัดสินใจ | [README.en.md](https://github.com/KKKKhazix/agent-autoloop/blob/main/README.en.md) | not-recorded | Primary — project documentation, as cited in the article | not-rechecked | นิยามโปรเจกต์ |
| C-003 | ค่า `access` ของ agent มีได้ 3 ค่า คือ `read`, `edit` และ `full`; ถ้าไม่ได้ระบุ ระบบใช้ `edit` เป็นค่าเริ่มต้น | Sources listed in the article; the draft does not map this sentence to one URL | not-recorded | As stated in the published article | not-rechecked | อธิบายระดับสิทธิ์ |
| C-004 | เมื่อใช้กับ Claude Code ปลั๊กอินแปลง `read` เป็น `plan`, `edit` เป็น `acceptEdits` และ `full` เป็น `bypassPermissions` | [plugins/claude/agent.ts](https://github.com/KKKKhazix/agent-autoloop/blob/main/plugins/claude/agent.ts); ภาพ `permissions.png` อ้างอิงไฟล์นี้และ SECURITY.md | not-recorded | Primary — project source, as cited in the article | not-rechecked | ตารางสิทธิ์และภาพประกอบ |
| C-005 | สิทธิ์กำหนดได้จาก `rules.json` บนเครื่องเท่านั้น; เหตุการณ์ที่เข้ามาซึ่งมีฟิลด์ `cwd`, `agent` หรือ `access` จะถูกปฏิเสธทันที | บทความระบุว่าเป็นคู่มือของโปรเจกต์; URL ที่ตรงกับประโยคนี้ไม่ได้แยกไว้ในร่าง | not-recorded | As stated in the published article | not-rechecked | ข้อจำกัดว่าข้อความภายนอกเปลี่ยนสิทธิ์ไม่ได้ |
| C-006 | ตัวอย่างการตั้งค่าให้ agent ชื่อ `browser-owner` ใช้ Claude Code ด้วยสิทธิ์ `edit` ปรับจากเทมเพลตของโปรเจกต์ | [examples/recipes/browser-handoff/rules.json](https://github.com/KKKKhazix/agent-autoloop/blob/main/examples/recipes/browser-handoff/rules.json) | not-recorded | Primary — project example, as cited in the article | not-rechecked | ตัวอย่าง `rules.json` |
| C-007 | เอกสารความปลอดภัยอธิบายว่าข้อความที่คนอื่นเขียนถูกแยกไปไว้ในไฟล์ที่ระบุว่าเป็นข้อมูลและไม่ถูกใส่ในพรอมป์ต์โดยตรง แต่กัน prompt injection ได้ไม่ทั้งหมด จึงตั้งค่าเริ่มต้นเป็น `edit` และควรคิดก่อนให้ `full` | [SECURITY.md](https://github.com/KKKKhazix/agent-autoloop/blob/main/SECURITY.md) | not-recorded | Primary — project documentation, as cited in the article | not-rechecked | เหตุผลให้เริ่มที่ `edit` |
| C-008 | คู่มือ skill ระบุว่า ถ้าต้องการสิทธิ์เต็มที่ไม่มีการอนุมัติ ให้เขียน `full` และต้องบอกผู้ใช้ให้ชัดเจนก่อน | [SKILL.md](https://github.com/KKKKhazix/agent-autoloop/blob/main/skills/agent-autoloop/SKILL.md) | not-recorded | Primary — project documentation, as cited in the article | not-rechecked | คำเตือนก่อนใช้ `full` |
| C-009 | `askFirst` เป็นข้อกำหนดที่เขียนไว้ในพรอมป์ต์; ถ้า agent ไม่ทำตาม ระบบกลางหยุดมันไม่ได้ สิ่งที่กันได้จริงคือ `access` และแซนด์บ็อกซ์ของ agent เอง | [SECURITY.md](https://github.com/KKKKhazix/agent-autoloop/blob/main/SECURITY.md) | not-recorded | Primary — project documentation, as cited in the article | not-rechecked | ข้อจำกัดของรายการที่ให้ถามก่อน |
| C-010 | `read` ของ agent ทั่วไปไม่ได้หมายความว่ามันอ่านคีย์ลับบนเครื่องนี้ไม่ได้ | [SECURITY.md](https://github.com/KKKKhazix/agent-autoloop/blob/main/SECURITY.md) | not-recorded | Primary — project documentation, as cited in the article | not-rechecked | แก้ความเข้าใจผิดเรื่อง `read` |
| C-011 | ถ้าต้องการแยกคีย์ลับออกจาก agent เอกสารแนะนำให้ใช้บัญชีระบบแยกต่างหาก หรือใช้คอนเทนเนอร์ | [SECURITY.md](https://github.com/KKKKhazix/agent-autoloop/blob/main/SECURITY.md) | not-recorded | Primary — project documentation, as cited in the article | not-rechecked | ทางแยกคีย์ลับ |
| C-012 | คำแนะนำให้เริ่มที่ `edit` และเช็กลิสต์ท้ายบทความเป็นข้อสรุปเชิงบรรณาธิการจากเอกสารข้างต้น ไม่ใช่ผลการทดลองที่บันทึกในร่าง | Inference from C-003, C-007–C-011 as presented in the article | not-recorded | Editorial guidance in the published article | not-rechecked | คำตอบสั้นและเช็กลิสต์ |

## Definitions and comparisons

- **`read`:** โหมดที่บทความระบุว่าแปลงเป็น `plan` ของ Claude Code; เอกสารความปลอดภัยตามบทความบอกว่าไม่ได้กันการอ่านคีย์ลับบนเครื่องเดียวกัน [C-004, C-010]
- **`edit`:** ค่าเริ่มต้นของโปรเจกต์; แปลงเป็น `acceptEdits` [C-003, C-004]
- **`full`:** แปลงเป็น `bypassPermissions`; คู่มือ skill ให้บอกผู้ใช้ให้ชัดเจนก่อน [C-004, C-008]
- **`askFirst`:** รายการเรื่องที่ต้องการให้ agent ถามก่อน; ตามบทความเป็นข้อกำหนดในพรอมป์ต์ ไม่ใช่ตัวกันที่ระบบกลางบังคับได้ [C-009]

## Conflicting evidence or uncertainty

- ร่างบทความไม่ได้ระบุว่าแต่ละประโยคมาจากไฟล์ใดในรายการแหล่งที่มาทั้งหมด จึงบันทึกตามที่ร่างอ้างถึงเมื่อมี และทำเครื่องหมายเมื่อไม่ได้แยก URL
- หน้าแหล่งที่มาไม่ได้ถูกเปิดซ้ำในรอบบันทึกรายการนี้
- ไม่มีหลักฐานในร่างว่าผู้เขียนทดลองสิทธิ์เหล่านี้บนเครื่องของตนเอง

## Facts requiring a pre-publish freshness check

- พฤติกรรม `access`, การแปลงโหมด Claude Code, `askFirst` และคำแนะนำเรื่องคีย์ลับขึ้นกับเอกสารของ agent-autoloop ซึ่งอาจเปลี่ยนได้
- การตรวจความสดของแหล่งก่อนเผยแพร่ไม่ได้ถูกบันทึก

## Sources considered but not used

ไม่มีรายการแหล่งที่พิจารณาแล้วไม่ใช้ในร่างที่เผยแพร่
