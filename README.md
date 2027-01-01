# ZORAIB KASHMIRI

Full WhatsApp bot (Baileys) — menu, group tools, sticker, antilink aur zyada.
DESTROYER-MD style mein banaya gaya, saaf naye code ke saath.

**Owner:** SYED MEER
**Powered by SY3D-ME3R**

## Features
- `.menu` `.alive` `.ping` `.owner` `.runtime`
- Group: `.tagall` `.hidetag` `.kick` `.promote` `.demote` `.groupinfo` `.antilink on/off`
- Media: image par reply karke `.sticker`
- Fun: `.calc` `.quote` `.joke` `.fact` `.time`
- Pairing site: stylish dark mobile-friendly page (`/` home, `/pair` pairing)
  — number likho, pairing code lo, copy karo; QR scan ka option bhi hai
- Bot number hamesha online show nahi hota (`markOnlineOnConnect: false`)

## Pairing site
Bot start karo aur browser mein site kholo:
- `/` — home page, connection status aur pairing ka button
- `/pair` — apna WhatsApp number country code ke saath likho
  (masalan `923001234567`), **Pairing Code Lo** dabao, code copy karke
  WhatsApp → Settings → Linked Devices → Link a Device →
  **Link with phone number instead** mein laga do.
- QR se pair karna ho to `/pair` par QR wala option bhi hai.
- Number/code server par log ya save nahi hota; code requests par
  rate-limit lagi hai.

## Run locally
```bash
npm install
cp .env.example .env   # PHONE_NUMBER aur OWNER_NUMBER set karo
npm start
```
Phir `http://localhost:3000/pair` kholo, QR scan karo ya pairing code lagao.

## Heroku deploy
1. Is repo ko Heroku app se connect karo, `main` branch deploy karo.
2. Config Vars set karo: `OWNER_NUMBER`, `BOT_NAME=ZORAIB KASHMIRI`.
3. App kholo, pairing site par number likh kar code se pair karo.

> Note: Heroku dyno restart par local session folder reset ho sakta hai;
> permanent session ke liye session ko kahin persist karna hoga.

Node 20+ required.
