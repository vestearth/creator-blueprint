# Research

Status: `complete-human-verified`

Accessed: 2026-12-21 (Asia/Bangkok)

## Research question

Low-profile mechanical keyboard ต่างจาก normal-profile อย่างไรในมิติของความสูง ระยะกด และ compatibility แล้วเราควรใช้ข้อมูลใดเลือกให้เหมาะกับการใช้งาน?

## Sources

| ID | Source | Evidence |
| --- | --- | --- |
| S-01 | [Keychron K2 Max product specifications](https://www.keychron.com/products/keychron-k2-max-qmk-wireless-mechanical-keyboard?variant=41767535738969) | Physical Unit, Specification |
| S-02 | [Keychron K3 Max product specifications](https://www.keychron.com/products/keychron-k3-max-qmk-via-wireless-custom-mechanical-keyboard?page=1) | Physical Unit, Specification, compatible switches |
| S-03 | [Gateron G Pro 2.0 comparison](https://www.gateron.com/pages/g-pro-20) | Red and Silver specification rows |
| S-04 | [Gateron KS-33 2.0 Red, white bottom housing engineering drawing](https://gateron.com/u_file/2311/10/file/GATERONKS-33LowProfileRed20SwitchWhiteBottomHousingKS-33H10B050NN-Y31.pdf#page=6) | Part KS-33H10B050NN-Y31, version 5, 2023-09-05, force and travel |
| S-05 | [Gateron KS-33 2.0 white bottom housing](https://www.gateron.com/products/gateron-ks-33-low-profile-20-switch-set) | Family height, model compatibility, 3-pin |
| S-06 | [Gateron KS-33 2.0 versus 3.0](https://www.gateron.com/blog/detail/low-profile-mechanical-switches) | Generation and SKU-specific mounting, travel, mechanical interference |
| S-07 | [Keychron keycap compatibility guide](https://www.keychron.com/blogs/news/are-keycaps-universal) | Stem, profile, bottom-row sizes, stabilizers |
| S-08 | [OSHA computer workstation keyboard guidance](https://www.osha.gov/etools/computer-workstations/components/keyboards) | Desk/chair/keyboard height, angle, wrist alignment |
| S-09 | [Tom's Hardware Drop CTRL High Profile review](https://www.tomshardware.com/reviews/drop-ctrl-high-profile) | Secondary evidence for case-wall terminology; optional aside |
| S-10 | [Gateron KS-33 2.0 Red, black bottom housing engineering drawing](https://gateron.com/u_file/2311/10/file/GATERONKS-33LowProfile20RedSwitchBlackBottomHousing-KS-33H10B050NN-Y24.pdf#page=6) | Part KS-33H10B050NN-Y24, force and travel; product-specific definitions |
| S-11 | [Gateron product catalogue, p. 46](https://www.gateron.com/u_file/2407/02/file/GATERON.pdf#page=26) | Family-level travel values and tolerance |
| S-12 | [Gateron Normal versus Low Profile](https://www.gateron.com/blog/detail/low-profile-vs-normal-profile-mechanical-switches) | Terminology and product examples |

## Claim ledger

All sources accessed on 2026-12-21. Product specifications are manufacturer-reported, and the comparisons are illustrative.

| ID | Claim | Source | Accessed | Source type | Confidence | Intended use |
| --- | --- | --- | --- | --- | --- | --- |
| C-001 | K2 Max และ K3 Max มี 84 ปุ่ม (75%) ทั้งคู่ แต่ความสูงรวม keycap ด้านหน้า/หลังคือ 32.06/41.54 mm กับ 17/22 mm ตามลำดับ | S-01, S-02 | 2026-12-21 | Primary specs | High for these models | เปรียบเทียบด้านข้างกับ #001 |
| C-002 | Typing angle ที่ผู้ผลิตระบุของ K2 Max คือ 5/9/12° และ K3 Max คือ 2.5/4.2/6.5° | S-01, S-02 | 2026-12-21 | Primary specs | High for these models | แยกมุมพิมพ์จากความสูง |
| C-003 | KS-33 2.0 Red SKU KS-33H10B050NN-Y31 มี operating force 50±15 gf, pre-travel 1.7±0.4 mm, total travel 3.2±0.2 mm | S-04 | 2026-12-21 | Primary drawing | High for exact SKU | ตัวอย่าง low-profile |
| C-004 | G Pro 2.0 Red เป็น Linear, operating force 45±15 gf, pre-travel 2.0±0.6 mm, total travel 4.0 mm max; Silver เป็น Linear 45±15 gf, 1.2±0.3 mm, 3.4 mm max | S-03 | 2026-12-21 | Primary specs | High for listed variants | เทียบ travel กับ C-003 และแสดงว่ารุ่น standard มี pre-travel สั้นกว่า low-profile บางรุ่นได้ |
| C-005 | ผู้ผลิตระบุ KS-33 2.0 สูง 12.2 mm เทียบ KS-27 ที่ 11.75 mm; ต้องตรวจ reference points หากวาด dimension แบบมีสเกล | S-05 | 2026-12-21 | Primary specs | Medium for geometry, high for reported numbers | optional example; ความสูงของ switch เป็นคนละค่ากับ travel |
| C-006 | K3 Max รองรับ low-profile mechanical switches ตามรุ่นที่ผู้ผลิตกำหนด; KS-33 2.0 ไม่รองรับ low-profile ทุกระบบ ผู้ผลิตระบุว่า 3.0 มีทั้ง 3/5-pin ตาม SKU | S-02, S-05, S-06, S-12 | 2026-12-21 | Primary manufacturer | High for documented models | ตรวจ hot-swap, PCB footprint, plate และ SKU |
| C-007 | Keycap profile คือรูปทรงและความสูงของ cap; เปลี่ยน keycap ที่เข้ากันได้บน switch เดิมโดยลำพังไม่เปลี่ยนจุด actuation ของ switch | S-07 | 2026-12-21 | Primary vendor guide | High with clearance caveat | แยก cap กับ switch travel |
| C-008 | แม้ stem เป็นทรงกากบาทเหมือนกัน ต้องเช็ก clearance ขนาดปุ่ม stabilizer และรายการรองรับของคีย์บอร์ด | S-06, S-07 | 2026-12-21 | Primary vendor guidance | High for practical check | checklist compatibility |
| C-009 | การจัดความสูงและมุมของคีย์บอร์ดสัมพันธ์กับโต๊ะ เก้าอี้ และแนวข้อมือ/แขน; ควรปรับให้ข้อมืออยู่ในแนวตรงและไหล่ผ่อนคลาย | S-08 | 2026-12-21 | Primary public agency guidance | High for general guidance | diagram posture; ไม่รับประกันลดอาการหรือป้องกันโรค |
| C-010 | K2 Max รุ่น plastic/aluminum frame ระบุ 940/1080 g; K3 Max 525 g และมีขนาด 306 × 116 mm | S-01, S-02 | 2026-12-21 | Primary specs | High for these variants | พกพาโดยดูขนาด/น้ำหนักจริง |
| C-011 | คำว่า high-profile ยังใช้กับ case ที่ขอบสูงบังตัว switch ในบางรุ่น เช่น Drop CTRL | S-09 | 2026-12-21 | Secondary product review | Medium; confirm if used prominently | คำเตือนเรื่องชื่อเรียก |
| C-012 | เริ่มจากระดับมือที่โต๊ะ, feedback/ระยะกดที่ชอบ, แล้วดูอะไหล่และน้ำหนักจริง เป็นลำดับตัดสินใจสำหรับโพสต์ | C-001–C-011 | 2026-12-21 | Editorial guidance | Proposed | practical selection checklist |

## Concrete comparison

| Manufacturer-listed spec | K2 Max (standard mechanical) | K3 Max (low-profile mechanical) |
| --- | --- | --- |
| Layout | 84, 75% | 84, 75% |
| Front height incl. keycap | 32.06 mm | 17 mm |
| Rear height incl. keycap | 41.54 mm | 22 mm |
| Typing angle options | 5°, 9°, 12° | 2.5°, 4.2°, 6.5° |
| Weight | 940 g plastic / 1080 g aluminum frame | 525 g |

Use the same reported measurement labels. Do not infer every 75% or low-profile model has these dimensions. These keyboards illustrate whole-board geometry; the Gateron switches below are a separate component comparison, not claims about the switches shipped in these boards.

| Switch (manufacturer specs) | Profile | Force | Pre-travel | Total travel |
| --- | --- | --- | --- | --- |
| G Pro 2.0 Red | Normal | 45±15 gf | 2.0±0.6 mm | 4.0 mm max |
| KS-33 2.0 Red, white-bottom SKU | Low | 50±15 gf | 1.7±0.4 mm | 3.2±0.2 mm |
| G Pro 2.0 Silver | Normal | 45±15 gf | 1.2±0.3 mm | 3.4 mm max |

## Definitions and editorial direction

- Keyboard height: ระดับตัวเครื่องและผิวปุ่มจากโต๊ะ รวมถึงมุมพิมพ์
- Switch profile: ความสูงและโครงสร้างของสวิตช์; travel เป็นระยะการเคลื่อนที่อีกมิติหนึ่ง (S-10, S-12)
- Keycap profile: ความสูงและรูปทรงของฝาปุ่ม เช่น OEM, Cherry, SA, XDA; เก็บไว้เป็นตัวอย่างคำศัพท์ ไม่ต้องทำ taxonomy เต็ม
- Feedback: Linear/Tactile/Clicky ยังมีความหมายตาม #004; ความรู้สึกจากการพิมพ์ต้องดูรุ่นจริง
- แกนการเล่าเรื่อง: 75% เหมือนกัน → มองด้านข้าง → แยก 3 ส่วน → ระยะกด → ข้อมือและโต๊ะ → อะไหล่ → checklist

## Conflicting evidence and uncertainty

- Gateron มี KS-33 2.0 หลาย SKU; เอกสาร black-bottom Y24 (S-10) ที่เปิดตรวจแล้วระบุ total travel 3.0±0.2 mm ส่วน white-bottom Y31 (S-04) ระบุ 3.2±0.2 mm จึงต้องกำกับ SKU ของตัวอย่าง ไม่อนุมานว่าสี housing เพียงอย่างเดียวเป็นสาเหตุของความต่าง
- Gateron catalogue (S-11) ระบุ pre-travel tolerance แบบ +0.4/-0.3 mm; เอกสาร Y31 ระบุ ±0.4 mm ใช้เอกสารเฉพาะ SKU เป็นหลัก ไม่ผสมค่า
- ค่า max กับ nominal ± tolerance ต้องรักษาป้ายกำกับ; ช่วงแรงกดทับซ้อนกัน จึงไม่จัดอันดับหนัก/เบาหรือเร็ว/ช้าจากตัวเลขเดียว
- ความสบาย เสียง ความคุ้นมือ และความเหมาะกับ laptop users เป็นประสบการณ์ที่แตกต่างกัน ยังไม่มีการทดสอบ hands-on โดยผู้เขียน
- ระยะ pre-travel ไม่ใช่ผลทดสอบ end-to-end latency; ไม่อ้างว่า profile ใดพิมพ์หรือเล่นเกมได้เร็วกว่า
- High/low-profile case terminology มีตัวอย่าง secondary เท่านั้น เก็บเป็น caveat สั้นจนกว่าจะยืนยันแหล่งผู้ผลิตเพิ่มเติม

## Before adaptation

- Human verification completed on 2026-12-21 with all nine caveats accepted.
- Recheck exact model/SKU specs and supported accessories before publication.
- Use original diagrams with distinct labels for board height, switch profile and travel. A factual scale requires consistent reference points.
- Avoid claims of injury prevention, general price advantage, universal compatibility, or measured performance without supporting evidence.

## Verification decisions

- C-005 is retained as background evidence. The switch-height numbers are omitted from the narrative because the measurement reference points are not established for a comparable drawing.
- C-011 stays as a one-sentence terminology caveat. Drop's former product pages now redirect to its new store, so the independent review remains the evidence for this historical example.
- C-003 and C-004 use the specific manufacturer specifications, including tolerance and maximum annotations. The comparison is descriptive rather than a controlled performance experiment.
