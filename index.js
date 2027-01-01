const express = require('express');
const pino = require('pino');
const QRCode = require('qrcode');
const config = require('./config');
const { handleMessage } = require('./lib/handler');
const { homePage, pairPage } = require('./lib/pairPage');

let sock = null;
let lastQr = null;
let connected = false;

async function startBot() {
  const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason,
    fetchLatestBaileysVersion
  } = require('@whiskeysockets/baileys');

  const { state, saveCreds } = await useMultiFileAuthState(config.sessionDir);
  const { version } = await fetchLatestBaileysVersion();

  sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    browser: [config.botName, 'Chrome', '1.0.0'],
    // Bot number hamesha online show na ho
    markOnlineOnConnect: false
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;
    if (qr) lastQr = qr;
    if (connection === 'open') {
      connected = true;
      lastQr = null;
      console.log(`${config.botName} connected.`);
    }
    if (connection === 'close') {
      connected = false;
      const code = lastDisconnect?.error?.output?.statusCode;
      console.log('Connection closed, code:', code);
      if (code !== DisconnectReason.loggedOut) {
        setTimeout(() => startBot().catch(console.error), 3000);
      } else {
        console.log('Logged out. Session folder delete karke dobara pair karo.');
      }
    }
  });

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    for (const msg of messages) {
      if (msg.key.fromMe) continue;
      await handleMessage(sock, msg).catch((e) => console.error(e));
    }
  });
}

// ---------- Pairing site ----------
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

app.get('/', (req, res) => res.type('html').send(homePage(config)));
app.get('/pair', (req, res) => res.type('html').send(pairPage(config)));
app.get('/api/status', (req, res) => res.json({ bot: config.botName, connected }));
app.get('/health', (req, res) => res.json({ bot: config.botName, connected }));

app.get('/api/qr', async (req, res) => {
  if (connected) return res.status(409).json({ error: 'Bot pehle se connected hai.' });
  if (!lastQr) return res.status(503).json({ error: 'QR abhi available nahi, pairing code use karo.' });
  try {
    res.json({ qr: await QRCode.toDataURL(lastQr, { width: 320, margin: 1 }) });
  } catch {
    res.status(500).json({ error: 'QR nahi ban saka.' });
  }
});

// Abuse guard: har IP se 10 minute mein zyada se zyada 3 code requests,
// aur poori site par 20 second ka cooldown. Number/code kahin log/save nahi hota.
const pairHits = new Map();
let lastPairAt = 0;

app.post('/api/pair', async (req, res) => {
  const number = String(req.body?.number || '').replace(/\D/g, '');
  if (!/^\d{10,15}$/.test(number)) {
    return res.status(400).json({ error: 'Number ghalat hai. Country code ke saath 10-15 digits likho, masalan 923001234567' });
  }
  if (connected) return res.status(409).json({ error: 'Bot pehle se connected hai.' });
  if (!sock) return res.status(503).json({ error: 'Bot abhi start ho raha hai, thodi dair baad try karo.' });
  if (sock.authState?.creds?.registered) {
    return res.status(409).json({ error: 'Session pehle se registered hai. Naya pair karne ke liye session reset karna hoga.' });
  }
  const now = Date.now();
  if (now - lastPairAt < 20000) {
    return res.status(429).json({ error: 'Thoda ruko, 20 second baad dobara try karo.' });
  }
  const ip = req.ip || 'unknown';
  const hits = (pairHits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  if (hits.length >= 3) {
    return res.status(429).json({ error: 'Bohat zyada try ho gaya. 10 minute baad dobara try karo.' });
  }
  hits.push(now);
  pairHits.set(ip, hits);
  lastPairAt = now;
  try {
    const code = await sock.requestPairingCode(number);
    const pretty = String(code).replace(/(.{4})(?=.)/g, '$1-');
    res.json({ code: pretty });
  } catch {
    res.status(500).json({ error: 'Pairing code nahi ban saka. Number check karke dobara try karo.' });
  }
});

app.listen(config.port, () => console.log(`Pairing site port ${config.port} par hai.`));
// PAIR_SITE_ONLY=1 sirf site preview/test ke liye hai, WhatsApp connect nahi hota
if (process.env.PAIR_SITE_ONLY !== '1') {
  startBot().catch((e) => { console.error(e); process.exit(1); });
}
