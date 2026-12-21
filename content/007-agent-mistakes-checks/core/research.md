# Research

Status: `recorded-from-published-article`

Research completed: `not-recorded`

This ledger is filled only from the published article draft and the sources
listed in that draft. The linked pages were not reopened while recording this
item. Access dates were not recorded.

## Research question

ตามแหล่งที่บทความอ้าง เมื่อ agent ทำผิดซ้ำ ทำไมการเติมคำห้ามในพรอมป์ต์จึงไม่พอ
และทอล์กของ Lauren Tan เสนอให้เปลี่ยนบทเรียนเป็นการตรวจแบบใด?

## Claim ledger

| ID | Claim | Source | Accessed | Source type | Confidence | Intended use |
| --- | --- | --- | --- | --- | --- | --- |
| C-001 | โพสต์ภาษาไทยที่แชร์คลิปสรุปว่า "ทุกข้อผิดพลาดของ agent ต้องกลายเป็น lint/check ไม่ใช่ยัด prompt" และบอกว่าคลิปยาว 17 นาที แสดงการตั้งค่าที่ให้ agent ตรวจงานของตัวเองด้วยวิดีโอ ภาพหน้าจอ และเทสต์ | [โพสต์ภาษาไทย](https://x.com/hahanohaha666/status/2132818752282767518) | not-recorded | Secondary — social post summarizing a clip, as cited in the article | not-rechecked | เปิดที่มาของแนวคิด |
| C-002 | โพสต์ต้นทางภาษาอังกฤษอ้างคำพูดของ Lauren Tan ว่าทุกความผิดพลาดของ agent ควรกลายเป็น lint rule หรือ check อัตโนมัติ ไม่ใช่ย่อหน้าเพิ่มในพรอมป์ต์ และเรียงลำดับ Mistake → Lint Rule → Automated Proof → Clean Codebase → Self-Merging Agents | [โพสต์ต้นทางภาษาอังกฤษ](https://x.com/omnisc1entt/status/2132686811432468790) | not-recorded | Secondary — social post quoting the talk, as cited in the article | not-rechecked | คำพูดและลำดับจากโพสต์ต้นทาง |
| C-003 | บทความของ Hexis ระบุว่าทอล์กชื่อ "All Code Is Slop (Except Mine)" จัดขึ้นบนเวทีหลักของ AI Engineer CODE 2026 เมื่อวันที่ 11 พฤศจิกายน 2026 | [Hexis article](https://hexis.ltd/en/articles/all-code-is-slop) | not-recorded | Secondary — article summarizing the talk from notes and slides, as cited | not-rechecked | ชื่อทอล์ก เวที และวันที่ |
| C-004 | Hexis สรุปว่าคำเตือนที่เขียนไว้ไม่ได้รับประกันว่าจะมีใครทำตาม และทางแก้เฉพาะหน้าที่ค้างอยู่ใน repo จะกลายเป็นตัวอย่างที่ agent ตัวถัดไปเลียนแบบ | [Hexis article](https://hexis.ltd/en/articles/all-code-is-slop) | not-recorded | Secondary — as cited in the article | not-rechecked | เหตุผลว่าคำเตือนไม่พอ |
| C-005 | ในทอล์กมีตัวอย่างที่ agent ใช้ `setTimeout` เป็นทางแก้เฉพาะหน้าเพื่อแก้ภาพกระพริบ พร้อมคอมเมนต์อธิบาย ต่อมาแพตเทิร์นถูกคัดลอกไปไว้ในโมดูลที่ใช้ร่วมกันและแพร่กระจาย ตามสไลด์ | บทความระบุว่าเป็นตัวอย่างในทอล์กและสไลด์; แหล่งที่ร่างลิสต์คือโพสต์และบทความ Hexis | not-recorded | As stated in the published article | not-rechecked | ตัวอย่างทางแก้เฉพาะหน้าที่แพร่ |
| C-006 | Hexis เล่าว่าทีมของเธอห้ามคอมเมนต์เกือบทั้งหมด และใช้ lint rule ที่ข้อความ error บอกให้ agent แก้ที่ต้นเหตุแทน | [Hexis article](https://hexis.ltd/en/articles/all-code-is-slop) | not-recorded | Secondary — as cited in the article | not-rechecked | ตัวอย่างการเปลี่ยนจากคอมเมนต์เป็นการตรวจ |
| C-007 | ทอล์กแบ่งเป็นสองวงวน: ความเชื่อใจต่ำที่ agent เขียนโค้ดและคนเป็นผู้ตรวจ กับความเชื่อใจสูงที่ agent ทั้งเขียนและตรวจงานเอง; สไลด์ระบุว่าคนส่วนใหญ่ติดอยู่ที่วงวนแรก | บทความและภาพ `loops.png` อ้างสไลด์ทอล์กตามที่บทความของ Hexis สรุป | not-recorded | As stated in the published article | not-rechecked | ภาพสองวงวน |
| C-008 | Hexis อธิบายลำดับที่ควรลงแรงเป็นพีระมิดกลับหัว: ชั้นบนกว้างและเป็นแบบ deterministic ได้แก่ตัวโค้ด เช่น การออกแบบ API สถาปัตยกรรม และการรีแฟกเตอร์; ถัดมาคือการตรวจแบบคงที่ เช่น lint rule, type system, compiler และเทสต์; ชั้นล่างคือการยืนยันผล ข้อความอย่างกฎ skill และ AGENTS.md และการตรวจโดยคน | [Hexis article](https://hexis.ltd/en/articles/all-code-is-slop); ภาพ `layers.png` | not-recorded | Secondary — as cited in the article | not-rechecked | ลำดับชั้นที่ควรลงแรง |
| C-009 | หลักที่ Hexis สรุปคือ ทุกครั้งที่ต้องแก้ agent ให้ถามก่อนว่าสิ่งที่แก้จะกลายเป็นการตรวจแบบ deterministic ได้ไหม ก่อนจะเพิ่มบรรทัดลงในไฟล์กฎ | [Hexis article](https://hexis.ltd/en/articles/all-code-is-slop) | not-recorded | Secondary — as cited in the article | not-rechecked | หลักก่อนเพิ่มไฟล์กฎ |
| C-010 | ตัวอย่างในทอล์กคือ React `useEffect` ซึ่งมีประโยชน์แต่ถูกใช้ผิดบ่อย; ทีมของเธอห้ามใช้ในโค้ดผลิตภัณฑ์ และอนุญาตเฉพาะบางจุดใน API ของเฟรมเวิร์กของทีม; เธอบอกว่าวิธีนี้ทำให้ปัญหานี้หายไป | บทความระบุว่าเป็นตัวอย่างในทอล์ก; แหล่งที่ร่างลิสต์รวมบทความ Hexis | not-recorded | As stated in the published article | not-rechecked | ตัวอย่างทำให้ความผิดพลาดเขียนไม่ได้ |
| C-011 | อีกตัวอย่างคือแบ่งโฟลเดอร์แอป Electron เป็น `electron-main` กับ `electron-renderer` แล้วใช้เครื่องมือวิเคราะห์ dependency graph กับ lint rule ห้าม import ข้ามกัน แม้แต่ type import เพราะการ import โค้ดฝั่ง main เข้า renderer ทำให้แอปกระตุก | บทความระบุว่าเป็นตัวอย่างในทอล์ก | not-recorded | As stated in the published article | not-rechecked | ตัวอย่างขอบเขตโฟลเดอร์ |
| C-012 | Hexis เสนอให้เลือกความผิดพลาดหนึ่งอย่างที่ต้องแก้ซ้ำ แล้วเปลี่ยนเป็นการตรวจ โดยไม่ต้องคัดลอกกฎของทีมเธอมาทั้งหมด เพราะการห้าม `useEffect` หรือห้ามคอมเมนต์เป็นทางเลือกที่เหมาะกับทีมนั้น | [Hexis article](https://hexis.ltd/en/articles/all-code-is-slop) | not-recorded | Secondary — as cited in the article | not-rechecked | จุดเริ่มต้นสำหรับผู้อ่าน |
| C-013 | คำถามปิดท้ายให้ย้อนดูว่าสัปดาห์นี้ต้องบอก agent เรื่องเดิมซ้ำกี่ครั้ง เป็นข้อชวนคิดเชิงบรรณาธิการของบทความ | Published article close | not-recorded | Editorial prompt | not-rechecked | CTA |

## Definitions and comparisons

- **วงวนความเชื่อใจต่ำ:** agent เขียนโค้ด คนตรวจ แล้วส่งปัญหาที่เจอกลับไป [C-007]
- **วงวนความเชื่อใจสูง:** agent ทั้งเขียนและตรวจงานเอง [C-007]
- **การตรวจแบบ deterministic ตามที่ Hexis สรุป:** ให้ผลเหมือนเดิมทุกครั้ง เช่นตัวโค้ดและการตรวจแบบคงที่ [C-008]
- **ทางเลือกของทีมในทอล์ก:** การห้าม `useEffect` หรือห้ามคอมเมนต์ถูกระบุว่าเหมาะกับทีมนั้น ไม่ใช่กฎที่ต้องคัดลอก [C-012]

## Conflicting evidence or uncertainty

- บทความพึ่งโพสต์สรุปและบทความ Hexis ที่อ่านทอล์กจากบันทึกและสไลด์ ไม่ได้อ้างว่าผู้เขียนถอดความคลิปทั้งเรื่องเอง
- ความยาวคลิป 17 นาทีมาจากโพสต์ภาษาไทยตามที่ร่างระบุ
- หน้าแหล่งที่มาไม่ได้ถูกเปิดซ้ำในรอบบันทึกรายการนี้
- ชื่อทอล์ก วันที่ และรายละเอียดตัวอย่างเป็นไปตามที่ร่างระบุจากแหล่งเหล่านั้น

## Facts requiring a pre-publish freshness check

- โพสต์บน X และบทความ Hexis อาจถูกแก้หรือลบได้
- การตรวจความสดของแหล่งก่อนเผยแพร่ไม่ได้ถูกบันทึก

## Sources considered but not used

ไม่มีรายการแหล่งที่พิจารณาแล้วไม่ใช้ในร่างที่เผยแพร่
