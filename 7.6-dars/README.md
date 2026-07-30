# Matematik Test Bot (NestJS + TypeScript + Telegraf)

Telegram orqali foydalanuvchiga oddiy matematik misollarni beruvchi test bot.
Har bir **paket** — 10 ta savol. Paket tugagach natija chiqadi va foydalanuvchi
"Yana 10 ta savol" tugmasi orqali keyingi paketga o'tishi mumkin. Umumiy
natija (barcha paketlar bo'yicha) doim eslab qolinadi.

## 1. Botni BotFather orqali yaratish

1. Telegram'da **@BotFather** ga o'ting.
2. `/newbot` buyrug'ini yuboring.
3. Botga nom bering (masalan: `Matematik Test Bot`).
4. Botga username bering, u `bot` bilan tugashi kerak (masalan: `math_quiz_uz_bot`).
5. BotFather sizga **token** beradi, masalan:
   `123456789:AAExxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`
   — shu tokenni saqlab qo'ying, keyingi qadamda kerak bo'ladi.

## 2. Loyihani o'rnatish

```bash
npm install
```

`.env.example` faylidan nusxa oling va tokeningizni kiriting:

```bash
cp .env.example .env
```

`.env` faylini oching va quyidagicha to'ldiring:

```
BOT_TOKEN=123456789:AAExxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
MONGO_URI=mongodb://localhost:27017/matbot
```

`MONGO_URI` — MongoDB manzili. Lokal kompyuteringizda MongoDB o'rnatilgan bo'lsa
yuqoridagi qiymat ishlaydi. Agar [MongoDB Atlas](https://www.mongodb.com/atlas)
(bepul bulutli MongoDB) ishlatsangiz, ulanish satrini o'sha yerdan olib shu
o'zgaruvchiga qo'ying, masalan:

```
MONGO_URI=mongodb+srv://foydalanuvchi:parol@cluster0.xxxxx.mongodb.net/matbot
```

## 3. Botni ishga tushirish

Development rejimida (fayl o'zgarganda avtomatik qayta ishga tushadi):

```bash
npm run start:dev
```

Oddiy ishga tushirish:

```bash
npm run start
```

Terminalda `🤖 Matematik test bot ishga tushdi...` deb chiqsa, bot ishga tushgan.
Endi Telegram'da botingizni toping va `/start` bosing.

## 4. Botning ishlash mantiqi

- `/start` — yangi sessiya boshlanadi, 1-paket (10 ta savol) generatsiya qilinadi
  va birinchi savol yuboriladi.
- Har bir savol ostida 4 ta tugma (variant) chiqadi, foydalanuvchi birini bosadi.
- Bosilgan javob to'g'ri yoki xato ekanligi darhol bildiriladi (popup xabar orqali),
  so'ng keyingi savol yuboriladi.
- 10 ta savol tugagach: shu paket bo'yicha (to'g'ri/xato/foiz) va umumiy statistika
  ko'rsatiladi, hamda ikkita tugma chiqadi:
  - **➡️ Yana 10 ta savol** — keyingi paket boshlanadi (2-paket, 3-paket, ...),
    umumiy statistika saqlanib qoladi.
  - **🏁 Tugatish** — test yakunlanadi, umumiy yakuniy natija chiqariladi va
    aktiv sessiya tozalanadi (lekin umrbod statistika saqlanib qoladi).
- `/stats` — foydalanuvchi istalgan vaqt o'zining **umrbod** (barcha o'tgan
  testlar bo'yicha, hatto "Tugatish" bosilgan yoki bot qayta ishga
  tushirilgan bo'lsa ham) statistikasini ko'rishi mumkin.

## 5. Loyiha tuzilishi

```
src/
├── main.ts                     # Ilova kirish nuqtasi
├── app.module.ts                # Root module (MongoDB ulanishi shu yerda)
└── bot/
    ├── bot.module.ts             # Telegraf konfiguratsiyasi + Mongoose modellari
    ├── bot.update.ts             # Barcha bot handlerlari (/start, /stats, javoblar, tugmalar)
    ├── interfaces/
    │   └── session.interface.ts  # Question va UserSession tiplari
    ├── schemas/
    │   ├── session.schema.ts     # Aktiv sessiya uchun Mongoose sxemasi
    │   └── user-stat.schema.ts   # Umrbod statistika uchun Mongoose sxemasi
    └── services/
        ├── question.service.ts   # Tasodifiy matematik savollar generatsiyasi
        └── session.service.ts    # Sessiya va statistikani MongoDB'da saqlash
```

## 6. MongoDB haqida

Endi foydalanuvchi ma'lumotlari xotirada emas, **MongoDB**'da saqlanadi:

- **`sessions` kolleksiyasi** — har bir foydalanuvchining aktiv (davom etayotgan)
  testi. Bot qayta ishga tushirilsa ham, foydalanuvchi qayerda to'xtagan bo'lsa
  o'sha yerdan davom etadi.
- **`user_stats` kolleksiyasi** — har bir foydalanuvchining **umrbod** natijasi
  (`lifetimeCorrect`, `lifetimeWrong`, `packagesCompleted`). "Tugatish" bosilganda
  aktiv sessiya shu yerga qo'shiladi va o'chmaydi.

MongoDB'ni lokal ishga tushirish (agar kompyuteringizda o'rnatilmagan bo'lsa):

```bash
# Docker orqali eng oson yo'l
docker run -d --name matbot-mongo -p 27017:27017 mongo:7
```

Yoki bepul bulutli variant uchun [MongoDB Atlas](https://www.mongodb.com/atlas)'dan
foydalanishingiz mumkin — ulanish satrini `.env` faylidagi `MONGO_URI`ga qo'ying.
