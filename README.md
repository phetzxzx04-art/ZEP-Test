# ชีวิตวุ่นเมืองป่วน
เกมจำลองชีวิต 1–6 คน (เติมบอทได้) เล่น 10 วัน คะแนนสูงสุดชนะ

## กติกา
เลือก 10/30/50 รอบ สมัครงานที่ศูนย์งาน เรียนและซื้อชุดเพื่อเลื่อนตำแหน่ง ค่าเช่า 300 ทุก 4 รอบ เครียดระดับ 4 ขึ้นไปโดนลงโทษ
คะแนน: ค่าสถานะ การศึกษา งาน เฟอร์นิเจอร์ สัตว์เลี้ยง หุ้น เควสต์และสัญญา

## ตัวละคร
- 🧑‍💼 พี่โอที: ทำงานติดกันในวันเดียว กะที่ 2 ได้เงิน +50%
- 🧤 ป้าคุ้ยคุ้ม: คุ้ยของขายได้ที่สวน
- 💻 น้องแฮ็ก: แฮ็กเงินได้ แต่เสี่ยงโดนจับ
- 👴 ลุงบำนาญ: บำนาญ 150 ทุกรอบ มีเวลา 8 ชม.
- 🛍️ เจ๊ช้อป: ซื้อของถูกลง 30%
- 🧭 นักลุย: เดินทางไม่เสียเวลา
- 🧘 สายมู: เครียดลด 10 ทุกรอบ
- 📚 เด็กเนิร์ด: เรียนเร็วขึ้น 1 ชม.
- 🎨 ศิลปิน: ไม่ทำงานประจำ วาดภาพขายเลี้ยงชีพ

## รันในเครื่อง
`npm install && npm run build && npm start` แล้วเปิด http://localhost:3000

## ขึ้น GitHub และ Render
1. อัปโหลดไฟล์ทั้งหมดขึ้น repo (ไม่ต้องมี node_modules)
2. dashboard.render.com → New → Web Service → เลือก repo
3. Build: `npm install && npm run build` / Start: `npm start`
4. Environment: `DISCORD_CLIENT_ID` = Application ID ของแอป Discord

## Discord Activity
1. discord.com/developers/applications → New Application
2. Activities → Settings → เปิด Enable Activities
3. Activities → URL Mappings: `/` → `ชื่อแอป.onrender.com` (ไม่ใส่ https://)
4. เข้าห้องเสียง → กดปุ่ม Activities → เลือกแอป
