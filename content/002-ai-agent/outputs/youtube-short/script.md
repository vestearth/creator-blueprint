# Screen sequence / optional future narration

The exported prototype has procedural instrumental audio, no narration.
These lines document the intended reasoning, not an existing voice recording.

| Time | Screen action | Claim basis |
| --- | --- | --- |
| 0–4 | Type a report goal with three sources | C-002, C-010, C-011 |
| 4–9 | Agent selects search as the next step | C-002, C-005, C-011 |
| 9–14 | Tool call travels out; two-source result returns | C-005, C-011 |
| 14–18 | Report draft appears; state retains progress | C-004, C-010, C-011 |
| 18–24 | Check runs, then returns a missing-source finding; feedback loops back | C-005, C-011, C-012 |
| 24–30 | Agent searches for the missing source and updates the draft | C-005, C-007, C-011 |
| 30–35 | Recheck runs, then source-count pass appears | C-005, C-011, C-012 |
| 35–40 | Stop and await human content review; bridge to MCP | C-008, C-009, C-010 |

## Optional narration draft

ลองให้ Agent ทำรายงานจาก 3 แหล่งข้อมูล
มันเลือกค้นข้อมูล แล้วรับผลจากเครื่องมือกลับมา
รอบแรกได้มา 2 แหล่ง จึงเก็บผลแล้วเขียนร่าง
พอตรวจตามเป้าหมาย ก็พบว่ายังขาดอีก 1 แหล่ง
Agent เลยค้นเพิ่ม แก้รายงาน และตรวจซ้ำ
เมื่อจำนวนแหล่งครบ ก็หยุดให้คนตรวจเนื้อหาต่อ
การครบจำนวนยังไม่รับรองความถูกต้องทั้งหมด
นี่คือวงจรของ Agent ส่วน MCP ช่วยเชื่อมเครื่องมือและข้อมูล

All displayed source and file details are illustrative; assets and rights are
documented in motion-direction.md. Narration needs a timing pass if produced.
