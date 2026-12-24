# Research

Status: `recorded-from-approved-draft`

Research completed: `not-recorded`

This ledger is filled only from the approved article draft and the sources
listed in that draft. The linked page was not reopened while recording this
item. Access dates were not recorded.

This item is approved and not published.

## Research question

ตามบทความ Building effective agents ของ Anthropic ที่ร่างอ้าง workflow กับ
agent ต่างกันอย่างไร และควรเริ่มจากแบบไหน?

## Claim ledger

| ID | Claim | Source | Accessed | Source type | Confidence | Intended use |
| --- | --- | --- | --- | --- | --- | --- |
| C-001 | บทความ Building effective agents ของ Anthropic เรียกระบบเหล่านี้ว่า agentic systems แต่แยกโครงสร้างของ workflow กับ agent ออกจากกัน | [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) | not-recorded | Primary — Anthropic engineering article, as cited in the draft | not-rechecked | เปิดเรื่องการแยกสองแบบ |
| C-002 | Workflow คือระบบที่ LLM และเครื่องมือถูกจัดลำดับการทำงานผ่านเส้นทางของโค้ดที่กำหนดไว้ล่วงหน้า; Agent คือระบบที่ LLM กำกับการทำงานและการใช้เครื่องมือของตัวเองแบบไดนามิก และควบคุมเองว่าจะทำงานให้สำเร็จอย่างไร | [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents); ภาพ `compare.png` | not-recorded | Primary — as cited in the draft | not-rechecked | นิยามสองแบบ |
| C-003 | Anthropic แนะนำว่าเมื่อสร้างแอปด้วย LLM ให้หาทางที่ง่ายที่สุดก่อน และเพิ่มความซับซ้อนเมื่อจำเป็นเท่านั้น ซึ่งอาจหมายถึงไม่ต้องสร้างระบบแบบ agentic เลยก็ได้ | [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) | not-recorded | Primary — as cited in the draft | not-rechecked | คำแนะนำให้เริ่มจากทางที่ง่าย |
| C-004 | เหตุผลที่บทความให้ไว้คือ ระบบแบบ agentic มักแลกความหน่วงและต้นทุนกับผลงานที่ดีขึ้น จึงควรพิจารณาว่าการแลกแบบนี้คุ้มเมื่อไร | [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) | not-recorded | Primary — as cited in the draft | not-rechecked | เหตุผลเรื่องความหน่วงและต้นทุน |
| C-005 | เมื่อความซับซ้อนนั้นคุ้มค่า workflow ให้ความคาดเดาได้และความสม่ำเสมอสำหรับงานที่กำหนดไว้ชัด ส่วน agent เหมาะกว่าเมื่อต้องการความยืดหยุ่นและการตัดสินใจที่ขับเคลื่อนโดยโมเดลในงานขนาดใหญ่ แต่สำหรับหลายแอป การปรับการเรียก LLM ครั้งเดียวด้วยการดึงข้อมูลและตัวอย่างใน context ก็มักเพียงพอแล้ว | [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) | not-recorded | Primary — as cited in the draft | not-rechecked | เมื่อไรที่แต่ละแบบเหมาะ |
| C-006 | บทความเริ่มจากหน่วยพื้นฐานที่เรียกว่า augmented LLM คือ LLM ที่เสริมความสามารถด้วยการดึงข้อมูล เครื่องมือ และหน่วยความจำ | [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) | not-recorded | Primary — as cited in the draft | not-rechecked | หน่วยพื้นฐานก่อนรูปแบบที่ซับซ้อนขึ้น |
| C-007 | Prompt chaining แบ่งงานออกเป็นลำดับขั้น โดยการเรียก LLM แต่ละครั้งประมวลผลผลลัพธ์ของขั้นก่อนหน้า และใส่การตรวจด้วยโปรแกรมระหว่างขั้นได้ เหมาะเมื่องานแบ่งเป็นงานย่อยที่ตายตัวได้ง่าย | [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents); ภาพ `patterns.png` | not-recorded | Primary — as cited in the draft | not-rechecked | รูปแบบ prompt chaining |
| C-008 | Routing จัดประเภทของอินพุต แล้วส่งต่อไปยังงานถัดไปที่ทำมาเฉพาะทาง เหมาะกับงานซับซ้อนที่มีหมวดหมู่แยกจากกันชัดเจน และจัดประเภทได้อย่างแม่นยำ | [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) | not-recorded | Primary — as cited in the draft | not-rechecked | รูปแบบ routing |
| C-009 | Parallelization ให้ LLM หลายตัวทำงานพร้อมกัน แล้วรวมผลลัพธ์ด้วยโปรแกรม มีสองแบบ คือ sectioning และ voting | [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) | not-recorded | Primary — as cited in the draft | not-rechecked | รูปแบบ parallelization |
| C-010 | Orchestrator-workers มี LLM กลางที่แบ่งงานแบบไดนามิก ส่งงานย่อยให้ LLM ที่เป็นผู้ทำงาน แล้วรวมผลลัพธ์; ต่างจาก parallelization ตรงที่งานย่อยไม่ได้ถูกกำหนดไว้ก่อน | [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) | not-recorded | Primary — as cited in the draft | not-rechecked | รูปแบบ orchestrator-workers |
| C-011 | Evaluator-optimizer มีการเรียก LLM หนึ่งตัวสร้างคำตอบ ขณะที่อีกตัวประเมินและให้ข้อเสนอแนะ วนเป็นวง เหมาะเมื่อมีเกณฑ์ประเมินที่ชัดเจน และการปรับซ้ำช่วยให้ดีขึ้นอย่างวัดผลได้ | [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) | not-recorded | Primary — as cited in the draft | not-rechecked | รูปแบบ evaluator-optimizer |
| C-012 | บทความอธิบายว่า agent เริ่มงานจากคำสั่งของผู้ใช้หรือจากการคุยกับผู้ใช้ วางแผนและทำงานเอง ต้องได้รับข้อมูลจริงจากสภาพแวดล้อมในแต่ละขั้น และอาจหยุดรอความเห็นจากคนที่จุดตรวจหรือเมื่อเจออุปสรรค งานมักจบเมื่องานเสร็จ แต่ก็มักมีการใส่เงื่อนไขหยุด เช่น จำนวนรอบสูงสุด | [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) | not-recorded | Primary — as cited in the draft | not-rechecked | วิธีที่ agent ทำงาน |
| C-013 | agent เหมาะกับปัญหาปลายเปิดที่ทำนายจำนวนขั้นตอนได้ยากหรือทำนายไม่ได้ แต่ความอิสระหมายถึงต้นทุนที่สูงขึ้น และความผิดพลาดที่อาจสะสม จึงแนะนำให้ทดสอบอย่างละเอียดในสภาพแวดล้อมแบบ sandbox พร้อม guardrail ที่เหมาะสม | [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) | not-recorded | Primary — as cited in the draft | not-rechecked | เมื่อไรที่ agent เหมาะและข้อควรระวัง |
| C-014 | รูปแบบทั้งหมดนี้ไม่ใช่ข้อบังคับ เป็นรูปแบบที่พบได้บ่อย ซึ่งนักพัฒนาปรับและผสมได้ และควรเพิ่มความซับซ้อนเมื่อพิสูจน์ได้ว่าผลลัพธ์ดีขึ้นจริง ในบทสรุป Anthropic แนะนำให้เริ่มจากพรอมป์ต์ง่าย ๆ แล้วเพิ่มระบบแบบ agentic หลายขั้นตอนเมื่อทางที่ง่ายกว่าไม่พอ | [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) | not-recorded | Primary — as cited in the draft | not-rechecked | รูปแบบไม่ใช่ข้อบังคับ |
| C-015 | คำถามปิดท้ายให้ถามว่างานนี้บอกเส้นทางล่วงหน้าได้ไหม เป็นข้อสรุปเชิงบรรณาธิการจากบทความข้างต้น | Inference from C-002, C-003, C-013 as presented in the draft | not-recorded | Editorial guidance in the approved draft | not-rechecked | ปิดท้าย |

## Definitions and comparisons

- **Workflow:** ระบบที่ LLM และเครื่องมือถูกจัดลำดับผ่านเส้นทางของโค้ดที่กำหนดไว้ล่วงหน้า [C-002]
- **Agent:** ระบบที่ LLM กำกับการทำงานและการใช้เครื่องมือของตัวเองแบบไดนามิก [C-002]
- **Agentic systems:** คำที่บทความของ Anthropic ใช้เรียกระบบทั้งสองแบบ [C-001]
- **Augmented LLM:** LLM ที่เสริมด้วยการดึงข้อมูล เครื่องมือ และหน่วยความจำ [C-006]

## Conflicting evidence or uncertainty

- ร่างอ้างแหล่งเดียว คือบทความ Building effective agents ของ Anthropic
- หน้าแหล่งที่มาไม่ได้ถูกเปิดซ้ำในรอบบันทึกรายการนี้
- ไม่มีหลักฐานในร่างว่าผู้เขียนทดลองสร้างระบบตามรูปแบบเหล่านี้เอง
- บทความนี้ยังไม่ได้เผยแพร่

## Facts requiring a pre-publish freshness check

- นิยาม รูปแบบ และคำแนะนำในบทความของ Anthropic อาจถูกแก้ได้
- การตรวจความสดของแหล่งก่อนเผยแพร่ไม่ได้ถูกบันทึก

## Sources considered but not used

ไม่มีรายการแหล่งที่พิจารณาแล้วไม่ใช้ในร่างที่อนุมัติ
