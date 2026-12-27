# ZEP FIGHTER
แต่งตัวได้: ทรงผม สีผม สีผิว ชุด สีชุด กางเกง เครื่องประดับ
เกมต่อสู้ 2D เล่นในเว็บและ Discord Activity (โหมดบอท, 2 คนเครื่องเดียว, ออนไลน์ 2 คน)

## ตัวละคร
| ตัว | เลือด | จุดเด่น | ท่าพิเศษ | ท่าไม้ตาย (เกจเต็ม) |
|---|---|---|---|---|
| อัคคี | 100 | สมดุล | ลูกไฟ: ยิงไกล | ดวงอาทิตย์ระเบิด: ลูกไฟยักษ์ ดาเมจสูง |
| วายุ | 85 | เร็ว กระโดดสูง | พุ่งเตะสายลม: พุ่งเข้าประชิด | พายุทะลวง: พุ่งไกลกว่าและแรง |
| คชา | 125 | ถึก ตีแรง ช้า | ทุบดิน: โจมตีรอบตัวระยะใกล้ (กระโดดหลบได้) | แผ่นดินถล่ม: โดนทั้งฉาก (กระโดดหลบได้) |
| วารี | 95 | คุมระยะ | คลื่นผลัก: กระแทกศัตรูออกไกล | กระแสน้ำคืนชีพ: คลื่นยักษ์ + ฟื้นเลือด 20 |

ทุกตัวเดิน กระโดด กันได้ (ลดดาเมจเหลือ 20%) หมัดเร็ว เตะช้ากว่าแต่ไกลและแรง
ตีโดนหรือโดนตีจะสะสมเกจ เต็ม 100 ใช้ท่าไม้ตายได้ หมดเวลา 99 วินาที ใครเหลือเลือด % มากกว่าชนะ

## ปุ่ม
P1: A D W S (เดิน/โดด/กัน), คลิกซ้าย/F หมัด, คลิกขวา/G เตะ, E/H พิเศษ, T ไม้ตาย
P2: ลูกศร, J หมัด, K เตะ, L พิเศษ, I ไม้ตาย

## รันในเครื่อง
    npm install && npm run build && npm start
เปิด http://localhost:3000 (ห้องออนไลน์แยกได้ด้วย ?room=ชื่อห้อง)

## ขึ้น GitHub
แตก zip แล้วในโฟลเดอร์นี้:

    git init && git add . && git commit -m "first"
    git branch -M main
    git remote add origin https://github.com/ชื่อคุณ/zep-fighter.git
    git push -u origin main

## Deploy บน dashboard.render.com
1. New > Web Service แล้วเลือก repo
2. Build Command: `npm install && npm run build`  Start Command: `npm start`
3. Environment: เพิ่ม `DISCORD_CLIENT_ID` = Application ID ของคุณ
4. Deploy แล้วจะได้ URL เช่น https://zep-fighter.onrender.com

## Discord Activity
1. discord.com/developers/applications > New Application แล้วคัดลอก Application ID
2. เปิด Activities > Settings > Enable Activities
3. Activities > URL Mappings: Prefix `/` ชี้ไปที่ `zep-fighter.onrender.com` (ไม่ใส่ https://)
4. ติดตั้งแอปเข้าเซิร์ฟเวอร์ เข้าห้องเสียง แล้วเปิด Activity จากปุ่มจรวด
5. ให้ 2 คนกด "ออนไลน์" (คนแรกเป็น P1)

แพ็กเกจฟรีของ Render จะหลับเมื่อไม่มีคนใช้ ครั้งแรกอาจโหลดช้า
ฟอนต์จาก Google อาจถูก Discord บล็อก เกมจะใช้ฟอนต์สำรองแทน
