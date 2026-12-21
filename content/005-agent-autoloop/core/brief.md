---
id: "005"
title: "ให้สิทธิ์ AI agent แค่ไหน ถึงจะปล่อยให้ทำงานเองได้: บทเรียนจาก agent-autoloop กับ Claude Code"
channel: tech
state: published
owner: vestearth
created: "not-recorded"
published_platform: x-article
---

# Content Brief

Filled after publication from the published X Article draft and its sources
section only. Pre-publication brief dates and earlier workflow states were not
recorded in this repository.

## Objective

อธิบายว่าถ้าจะปล่อยให้ agent ทำงานวนไปจนจบ ควรเริ่มจากสิทธิ์ระดับไหน และทำไม
`read`, `edit` และ `full` จึงไม่เท่ากันเมื่อใช้กับ Claude Code ผ่าน agent-autoloop

## Target audience and question

คนที่ใช้ Claude Code หรือ agent บนบรรทัดคำสั่ง และอยากให้มันรับงานไปทำต่อเอง
เบื้องหลัง โดยไม่ต้องนั่งเฝ้าหน้าต่างเทอร์มินัลตลอด

คำถามในบทความ: ถ้าจะปล่อยให้ agent ทำงานวนไปจนจบ ควรเริ่มจากสิทธิ์อ่านอย่างเดียว
หรือสิทธิ์แก้ไฟล์ และควรให้สิทธิ์เต็มไหม

## Audience promise

เมื่ออ่านจบ ผู้อ่านจะรู้ว่าควรเริ่มที่ `edit` ซึ่งเป็นค่าเริ่มต้นของโปรเจกต์ ยังไม่ใช้
`full` จนกว่าจะพิจารณาว่า agent เข้าถึงอะไรได้บ้าง และไม่คิดว่า `read` กันการอ่าน
คีย์ลับบนเครื่องเดียวกันได้

## Original angle

ใช้ระดับสิทธิ์ `access` ของ agent-autoloop เป็นกรอบตัดสินใจ แล้วชี้จุดที่คนมักเข้าใจผิด:
`askFirst` เป็นเพียงข้อกำหนดในพรอมป์ต์ และ `read` ไม่ได้กันการอ่านคีย์ลับ

## Scope

### Included

- agent-autoloop ในฐานะวงวนเบื้องหลังของ agent บนบรรทัดคำสั่ง
- ค่า `access`: `read`, `edit`, `full` และค่าเริ่มต้น `edit`
- การแปลงสิทธิ์เป็นโหมดของ Claude Code: `plan`, `acceptEdits`, `bypassPermissions`
- ข้อจำกัดของ `askFirst` และของ `read` ต่อคีย์ลับ
- เช็กลิสต์ก่อนปล่อย agent ทำงานเอง ตามที่บทความสรุปจากเอกสารโปรเจกต์

### Excluded

- สอนติดตั้งหรือเขียนปลั๊กอิน agent-autoloop
- เปรียบเทียบผลิตภัณฑ์ agent อื่นนอกเหนือจากที่บทความกล่าวถึง
- อ้างผลลัพธ์การใช้งานจริงที่ไม่ได้บันทึกในบทความ

## Key questions

1. agent-autoloop เปลี่ยนการทำงานของ agent บนบรรทัดคำสั่งอย่างไร?
2. สิทธิ์ `read`, `edit` และ `full` ต่างกันอย่างไรเมื่อใช้กับ Claude Code?
3. ทำไมค่าเริ่มต้นจึงเป็น `edit`?
4. ทำไม `full` และ `askFirst` จึงไม่ใช่เกราะที่พอ?
5. ทำไม `read` จึงไม่ได้กันการอ่านคีย์ลับ?

## Expected platform outputs

X Article ภาษาไทย พร้อมภาพปกและภาพประกอบ ตามที่เผยแพร่แล้วบนบัญชี @vestearth
ร่างและภาพเก็บที่ `outputs/x-article/`

## Rights-safe production approach

ภาพปกและภาพประกอบถูกเก็บเป็นไฟล์ PNG ในแพ็กเกจที่เผยแพร่ แหล่งที่มาและฐานการใช้
ของไฟล์ภาพยังไม่ได้บันทึกในรอบการผลิตก่อนเผยแพร่ ข้อความในบทความอ้างเอกสารของ
agent-autoloop ตามส่วนแหล่งที่มา

## Success hypothesis

ไม่มีการบันทึกสมมติฐานความสำเร็จหรือตัวชี้วัดก่อนเผยแพร่

## Validation decision

- [ ] Specific audience
- [ ] One clear promise
- [ ] Original contribution
- [ ] Feasible production
- [ ] Rights-safe direction

Decision: `not-recorded`

The article was already published. These brief checks were not recorded before
publication, so they are left unchecked rather than marked as passed.
