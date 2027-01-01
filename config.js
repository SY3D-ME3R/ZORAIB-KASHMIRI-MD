require('dotenv').config();

module.exports = {
  botName: process.env.BOT_NAME || 'ZORAIB KASHMIRI',
  ownerName: process.env.OWNER_NAME || 'SYED MEER',
  ownerNumber: (process.env.OWNER_NUMBER || '').replace(/\D/g, ''),
  prefix: process.env.PREFIX || '.',
  phoneNumber: (process.env.PHONE_NUMBER || '').replace(/\D/g, ''),
  port: Number(process.env.PORT || 3000),
  sessionDir: process.env.SESSION_DIR || './session',
  mode: process.env.MODE || 'public'
};
