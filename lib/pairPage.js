// ZORAIB KASHMIRI pairing site pages (dark, mobile-friendly, no external assets)
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:#070b14;color:#e8eefc;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:18px;background-image:radial-gradient(600px 300px at 50% -50px,rgba(0,229,160,.18),transparent),radial-gradient(500px 260px at 90% 110%,rgba(0,140,255,.15),transparent)}
.card{width:100%;max-width:430px;background:rgba(15,23,42,.92);border:1px solid rgba(0,229,160,.25);border-radius:22px;padding:28px 22px;box-shadow:0 20px 60px rgba(0,0,0,.55);text-align:center}
.logo{font-size:44px;line-height:1}
h1{font-size:27px;letter-spacing:1px;margin:10px 0 2px;background:linear-gradient(90deg,#00e5a0,#00b4ff);-webkit-background-clip:text;background-clip:text;color:transparent}
.sub{color:#93a4c3;font-size:13px;margin-bottom:16px}
.status{display:inline-block;padding:6px 14px;border-radius:999px;font-size:13px;font-weight:600;background:rgba(255,190,0,.12);color:#ffcf4d;border:1px solid rgba(255,190,0,.35);margin-bottom:18px}
.status.on{background:rgba(0,229,160,.12);color:#00e5a0;border-color:rgba(0,229,160,.4)}
label{display:block;text-align:left;font-size:13px;color:#b9c6e2;margin-bottom:6px}
input{width:100%;padding:14px;font-size:18px;letter-spacing:1px;border-radius:12px;border:1px solid #26365c;background:#0b1326;color:#fff;outline:none}
input:focus{border-color:#00e5a0}
.hint{text-align:left;font-size:12px;color:#7d8db1;margin:6px 0 14px}
button{width:100%;padding:15px;font-size:16px;font-weight:700;border:0;border-radius:12px;cursor:pointer;background:linear-gradient(90deg,#00c853,#00b4ff);color:#04140c}
button:disabled{opacity:.55;cursor:wait}
.codebox{display:none;margin-top:18px;padding:16px;border:1px dashed rgba(0,229,160,.5);border-radius:14px;background:rgba(0,229,160,.06)}
.code{font-size:38px;font-weight:800;letter-spacing:4px;color:#00e5a0;margin:4px 0 10px;word-break:break-all}
.copy{background:#16233f;color:#cfe0ff;border:1px solid #2b3f6b;padding:10px;font-size:14px}
.msg{display:none;margin-top:14px;font-size:14px;padding:11px;border-radius:10px}
.msg.err{display:block;background:rgba(255,80,80,.12);color:#ff9a9a;border:1px solid rgba(255,80,80,.35)}
.msg.ok{display:block;background:rgba(0,229,160,.1);color:#7dffd4;border:1px solid rgba(0,229,160,.35)}
.steps{text-align:left;margin:20px 0 4px;font-size:14px;color:#c4d2ef;line-height:1.55}
.steps b{color:#fff}
.steps li{margin:6px 0 6px 20px}
.qr{display:none;margin-top:16px}
.qr img{width:240px;max-width:80%;border-radius:14px;background:#fff;padding:8px}
.linkbtn{display:inline-block;margin-top:14px;color:#00b4ff;font-size:14px;text-decoration:none;cursor:pointer;background:none;border:0;width:auto;padding:4px}
.bigbtn{display:block;text-decoration:none;padding:15px;font-size:16px;font-weight:700;border-radius:12px;background:linear-gradient(90deg,#00c853,#00b4ff);color:#04140c;margin-top:6px}
.credit{margin-top:20px;font-size:12px;color:#66779c}
`;

function shell(title, body) {
  return `<!DOCTYPE html><html lang="ur"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><style>${CSS}</style></head>
<body><main class="card">${body}</main></body></html>`;
}

function homePage(config) {
  return shell(`${config.botName} — WhatsApp Bot`, `
  <div class="logo">🤖</div>
  <h1>${esc(config.botName)}</h1>
  <p class="sub">Full WhatsApp Bot • Menu • Group Tools • Sticker • Antilink</p>
  <div class="status" id="status">Status check ho raha hai…</div>
  <a class="bigbtn" href="/pair">📲 Pairing Code Lo</a>
  <ol class="steps">
    <li><b>Pairing Code Lo</b> par tap karo</li>
    <li>Apna WhatsApp number country code ke saath likho</li>
    <li>Code WhatsApp mein laga do, bot connect ho jayega</li>
  </ol>
  <p class="credit">Owner: ${esc(config.ownerName)} • Powered by SY3D-ME3R</p>
  <script>
  fetch('/api/status').then(r=>r.json()).then(s=>{
    var el=document.getElementById('status');
    if(s.connected){el.textContent='✅ Bot Connected Hai';el.classList.add('on');}
    else el.textContent='⏳ Pairing Pending Hai';
  }).catch(()=>{document.getElementById('status').textContent='Status nahi mila';});
  </script>`);
}

function pairPage(config) {
  return shell(`${config.botName} — Pairing`, `
  <div class="logo">🔗</div>
  <h1>${esc(config.botName)}</h1>
  <p class="sub">WhatsApp Pairing Site</p>
  <div class="status" id="status">Status check ho raha hai…</div>
  <form id="pairForm">
    <label for="number">WhatsApp Number (country code ke saath)</label>
    <input id="number" inputmode="numeric" autocomplete="tel" placeholder="923001234567" maxlength="16">
    <p class="hint">Sirf digits likho, + ya space nahi. Pakistan ke liye 92 se shuru karo.</p>
    <button id="btn" type="submit">Pairing Code Lo</button>
  </form>
  <div class="msg" id="msg"></div>
  <div class="codebox" id="codebox">
    <div style="font-size:13px;color:#93a4c3">Tumhara Pairing Code</div>
    <div class="code" id="code"></div>
    <button class="copy" id="copyBtn" type="button">📋 Code Copy Karo</button>
  </div>
  <div class="qr" id="qrBox">
    <p style="font-size:14px;color:#c4d2ef;margin-bottom:8px">Ya ye QR scan karo:</p>
    <img id="qrImg" alt="WhatsApp QR">
  </div>
  <button class="linkbtn" id="qrBtn" type="button">QR code se pair karna hai?</button>
  <ol class="steps">
    <li>Upar apna number likh kar <b>Pairing Code Lo</b> dabao</li>
    <li>WhatsApp kholo → <b>Settings</b> (ya ⋮ menu) → <b>Linked Devices</b></li>
    <li><b>Link a Device</b> → <b>Link with phone number instead</b></li>
    <li>Yahan wala code wahan likh do — bot connect ho jayega ✅</li>
  </ol>
  <p class="credit">Owner: ${esc(config.ownerName)} • Powered by SY3D-ME3R</p>
  <script>
  var msg=document.getElementById('msg'),btn=document.getElementById('btn');
  function showMsg(t,ok){msg.textContent=t;msg.className='msg '+(ok?'ok':'err');}
  function refreshStatus(){
    fetch('/api/status').then(r=>r.json()).then(s=>{
      var el=document.getElementById('status');
      if(s.connected){el.textContent='✅ Bot Connected Hai';el.classList.add('on');
        showMsg('Bot pehle se connected hai, pair karne ki zaroorat nahi.',true);btn.disabled=true;}
      else{el.textContent='⏳ Pairing Pending Hai';el.classList.remove('on');}
    }).catch(function(){});
  }
  refreshStatus();setInterval(refreshStatus,8000);
  document.getElementById('pairForm').addEventListener('submit',function(e){
    e.preventDefault();
    var num=document.getElementById('number').value.replace(/\\D/g,'');
    if(num.length<10||num.length>15){showMsg('Number ghalat hai. Country code ke saath 10-15 digits likho, masalan 923001234567',false);return;}
    btn.disabled=true;btn.textContent='Code ban raha hai…';msg.className='msg';
    fetch('/api/pair',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({number:num})})
    .then(r=>r.json().then(d=>({ok:r.ok,d:d})))
    .then(function(x){
      if(x.ok&&x.d.code){
        document.getElementById('code').textContent=x.d.code;
        document.getElementById('codebox').style.display='block';
        showMsg('Code mil gaya! Neeche diye steps se WhatsApp mein laga do. Code thodi dair mein expire ho jata hai.',true);
      }else showMsg(x.d.error||'Code nahi ban saka, dobara try karo.',false);
    }).catch(function(){showMsg('Server se rabta nahi hua, dobara try karo.',false);})
    .finally(function(){btn.disabled=false;btn.textContent='Pairing Code Lo';});
  });
  document.getElementById('copyBtn').addEventListener('click',function(){
    var c=document.getElementById('code').textContent;
    if(navigator.clipboard)navigator.clipboard.writeText(c).then(function(){showMsg('Code copy ho gaya ✅',true);});
  });
  document.getElementById('qrBtn').addEventListener('click',function(){
    fetch('/api/qr').then(r=>r.json()).then(function(d){
      if(d.qr){document.getElementById('qrImg').src=d.qr;document.getElementById('qrBox').style.display='block';}
      else showMsg(d.error||'QR abhi available nahi, pairing code use karo.',false);
    }).catch(function(){showMsg('QR nahi mila, pairing code use karo.',false);});
  });
  </script>`);
}

module.exports = { homePage, pairPage };
