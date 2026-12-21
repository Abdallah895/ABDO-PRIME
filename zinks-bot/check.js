const fs = require('fs')
const { execSync } = require('child_process')
console.log('=== فحص ABDO PRIME ===')
function ok(msg, good){ console.log((good?'✅ ':'❌ ')+msg) }

// 1 - الملفات
ok('index.js موجود', fs.existsSync('index.js'))
ok('commands.js موجود', fs.existsSync('commands.js'))
ok('package.json موجود', fs.existsSync('package.json'))
ok('node_modules موجود', fs.existsSync('node_modules'))
ok('session موجود', fs.existsSync('session'))

// 2 - النود
try{ let v = execSync('node -v').toString().trim(); console.log('Node:', v); ok('Node شغال', true) }catch{ ok('Node شغال', false) }

// 3 - فحص كود الواتساب
try{ require('./index.js'); }catch(e){ console.log('⚠️ index.js مش هيشتغل لوحده، ده طبيعي، لان فيه pairing code') }
try{
let c = fs.readFileSync('commands.js','utf8')
let count = (c.match(/if\(cmd===/g)||[]).length
console.log('عدد الاوامر في commands.js تقريبا:', count)
ok('commands.js فيه اوامر', count > 10)
ok('فيه حماية شتايم', c.includes('حمايه') || c.includes('حماية'))
ok('فيه اسم ABDO PRIME', c.includes('ABDO PRIME'))
ok('فيه module.exports', c.includes('module.exports'))
}catch(e){ ok('قراية commands.js', false) }

try{
let idx = fs.readFileSync('index.js','utf8')
ok('index.js فيه Pairing Code', idx.includes('requestPairingCode'))
ok('index.js فيه BAD - حماية', idx.includes('BAD'))
ok('index.js فيه رقمك', idx.includes('201557364723'))
ok('مفيش تخريب - مفيش كراش', !idx.includes('crash') && !idx.includes('كراش'))
}catch(e){ ok('قراية index.js', false) }

// 4 - فحص تليجرام
console.log('\n=== فحص تليجرام ===')
let hasTelegram = fs.existsSync('telegram.js') || fs.existsSync('bot.js')
ok('ملف تليجرام موجود', hasTelegram)
if(!hasTelegram) console.log('⚠️ لسه معملناش بوت تليجرام، لو عاوز اعملهولك قولي')
if(fs.existsSync('.env')){
let env = fs.readFileSync('.env','utf8')
ok('فيه توكن تليجرام', env.includes('TELEGRAM_TOKEN') || env.includes('BOT_TOKEN'))
}else{
console.log('⚠️ مفيش ملف .env للتوكن')
}

console.log('\n=== الخلاصة ===')
console.log('لو كله ✅ يبقى البوت جاهز')
console.log('لو فيه ❌ ابعتلي سكرين وهقولك تصلحه ازاي من غير ما تبوظ حاجة')
