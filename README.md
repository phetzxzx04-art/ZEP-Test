# ZEP Dead Last
เกมโหวตหักหลัง 6–12 คน (ห้องเดียว) ใช้กลไกแบบ Dead Last ชื่อ ตัวละคร และหน้าตาทำขึ้นใหม่

## รันในเครื่อง
npm install && npm run build && npm start  → http://localhost:3000

## ขึ้น GitHub
git init && git add . && git commit -m "first" && git branch -M main
git remote add origin <URL ของ repo> && git push -u origin main

## Render (dashboard.render.com)
New > Web Service > เลือก repo
Build: npm install && npm run build
Start: npm start
Environment: DISCORD_CLIENT_ID = Application ID ของดิส

## Discord Activity
1. discord.com/developers/applications > New Application
2. Activities > Settings > Enable
3. Activities > URL Mappings: Prefix "/" ชี้ไปที่ xxx.onrender.com (ไม่ต้องใส่ https://)
4. เปิดจากปุ่มกิจกรรมในห้องเสียง (ระหว่างพัฒนาต้องเป็นสมาชิกทีมของแอป)
