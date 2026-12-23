# หนูขโมยชีส (Cheese Thief) — เว็บ + Discord Activity

## รันในเครื่อง
    npm install && npm run build && npm start   # http://localhost:3000

## ขึ้น GitHub
    git init && git add . && git commit -m "cheese thief"
    git branch -M main
    git remote add origin https://github.com/<ชื่อคุณ>/cheese-thief.git
    git push -u origin main

## Render (dashboard.render.com)
New > Blueprint > เลือก repo นี้ (ใช้ render.yaml) แล้วกรอก DISCORD_CLIENT_ID และ DISCORD_CLIENT_SECRET

## Discord Activity (discord.com/developers/applications)
1. New Application แล้วคัดลอก Client ID / Client Secret จากหน้า OAuth2 ไปใส่ใน Render
2. OAuth2 > Redirects เพิ่ม https://127.0.0.1
3. Activities > Settings เปิด Enable Activities
4. Activities > URL Mappings: Prefix `/` , Target `ชื่อบริการ.onrender.com` (ไม่ต้องใส่ https://)
5. Installation: ติดตั้งแอปเข้าเซิร์ฟเวอร์ แล้วเข้าห้องเสียง กดปุ่ม Activities เลือกเกม

## กติกาที่กำหนดเพิ่ม (คู่มือต้นฉบับไม่ได้ระบุ)
- ผู้เล่น 4–8 คน, เวลาตื่นตี 1–6 (ซ้ำกันได้), นายอำเภอ +3 ชั่วโมงแบบวนรอบ
- คนที่ตื่นเวลาเดียวกันจะเห็นกัน
- โหวตเสมอ = หัวขโมยรอด, หนูบ้าชนะคนเดียวและได้ 1 คะแนน

## หมายเหตุ
ข้อมูลห้องเก็บในหน่วยความจำ รีสตาร์ตแล้วคะแนนหาย และ Render แพ็กเกจฟรีจะหลับเมื่อไม่มีคนใช้ (เปิดครั้งแรกช้า)
