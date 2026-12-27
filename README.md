# ZEP นกสายลับ
รันในเครื่อง: `npm install && npm run build && npm start` แล้วเปิด http://localhost:3000

## ขึ้น GitHub และ Render
1. สร้าง repo บน GitHub แล้วอัปโหลดไฟล์ทั้งหมดในโฟลเดอร์นี้ (ให้ package.json อยู่ชั้นบนสุด)
2. ที่ dashboard.render.com กด New > Blueprint แล้วเลือก repo
3. ใส่ DISCORD_CLIENT_ID และ DISCORD_CLIENT_SECRET (ถ้าเล่นแค่บนเว็บ เว้นว่างได้)

## Discord Activity
1. ที่ discord.com/developers/applications สร้างแอป คัดลอก Client ID และ Client Secret ไปใส่ใน Render
2. OAuth2 > Redirects เพิ่ม `https://127.0.0.1`
3. Activities > URL Mappings ตั้ง `/` เป็นโดเมน Render (ไม่ต้องมี https://)
4. Activities > Settings เปิด Enable Activities แล้วเปิดจากห้องเสียง

ไมค์: เข้าเกมแล้วกด Alt (หรือปุ่มมุมขวาล่าง) เพื่อเปิดปิด ต้องอนุญาตไมค์ในเบราว์เซอร์

ทุกคนอยู่ห้องเดียวกัน รองรับ 20 คน เล่น 2 คนขึ้นไป: ไม่มีศัตรู NPC ยิงกันเอง คนสุดท้ายที่รอดชนะ ไม่มีป้ายชื่อ ฝูงนกพลเรือนและสภาพอากาศตรงกันทุกจอ
มีดอยู่ช่อง 3 เลื่อนลูกกลิ้งเมาส์เพื่อสลับ ตายแล้วดูช็อตย้อนหลัง 3 วินาที แล้วคลิกดูผู้เล่นที่รอด
เล่นคนเดียว: สู้กับสายลับ NPC ตามเดิม แต่ละคนเล่นภารกิจของตัวเอง และเห็นผลแพ้ชนะของเพื่อนในรายชื่อ
