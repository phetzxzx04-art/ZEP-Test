# ZEP ครัวแก๊ง
เกมทำอาหาร 1–4 คน เล่นบนเว็บและ Discord Activity

## ตัวละคร
เชฟทุกคนทำได้เหมือนกัน: เดิน หยิบ/วาง หั่น ปรุง จัดจาน เสิร์ฟ ล้างจาน ดับไฟ ทิ้งของ โยน พุ่ง
ฟ้า = คนที่ 1 (หัวห้อง), ชมพู = 2, เขียว = 3, ส้ม = 4

## ขึ้น GitHub
สร้าง repo ใหม่ แล้วอัปโหลดทุกไฟล์ในโฟลเดอร์นี้ (คง public/ และ src/ ไว้)

## Deploy บน Render (dashboard.render.com)
New > Web Service > เลือก repo
- Build Command: `npm install && npm run build`
- Start Command: `npm start`
- Environment: `DISCORD_CLIENT_ID` = Application ID ของคุณ

## Discord Activity (discord.com/developers/applications)
1. New Application แล้วคัดลอก Application ID
2. Activities > Settings: เปิด Enable Activities และเลือกแพลตฟอร์ม
3. Activities > URL Mappings: prefix `/` target `ชื่อแอป.onrender.com` (ไม่ใส่ https://)
4. เปิด Developer Mode เข้าห้องเสียง แล้วเปิด Activity

## หมายเหตุ
- หัวห้อง (คนแรก) เป็นคนเปิดร้านและอัปร้าน เงินเก็บในเครื่องหัวห้อง
- หัวห้องออก ห้องจะปิด
