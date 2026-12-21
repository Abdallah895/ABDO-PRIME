
const {Telegraf,Markup}=require('telegraf');
const {default:makeWASocket,useMultiFileAuthState,delay,fetchLatestBaileysVersion,makeCacheableSignalKeyStore}=require('gurutechlab');
const pino=require('pino');
const BOT_TOKEN='9050969012:AAEunf2dGQ-suR501FBFZViT1tGg6YB6-CA';
const NAME='꧁༒☬ 𝔸𝔹𝔻𝕆 ℙℝ𝕀𝕄𝔼 ☬༒꧂';
const bot=new Telegraf(BOT_TOKEN);
let waitingPass=new Set();
let controlUsers=new Set();
let socks=new Map();

const MAIN=`أهلاً بيك يا ملك 👑
تحكم في حساباتك واتساب هنا بسهولة

➕ ربط حساب جديد
📂 كل رقم له Session مستقلة
⚡ حماية وسرعة

> ${NAME}`;

const KB=Markup.inlineKeyboard([
[Markup.button.callback('➕ ربط حساب','link'),Markup.button.callback('📂 حساباتي','my')],
[Markup.button.callback('🎛️ تحكم','control'),Markup.button.callback('📖 شرح التثبيت','how')],
[Markup.button.callback('🔄 تحديث','update'),Markup.button.callback('⚡ تحميل سريع','fast')],
[Markup.button.callback('❓ المساعدة','help')]
]);

const LINKBOX=`╭━━━〔 ➕ ربط حساب 〕━━━⬣
┃
┃ 📱 ابعت رقم واتساب
┃ بكود الدولة وبدون + أو مسافات.
┃
┃ مثال:
┃ 201xxxxxxxxx
┃
┃ 🔑 هيجيلك كود ربط تنسخه
┃ وتحطه في واتساب.
┃
╰━━━━━━━━━━━━━━━━⬣

> ${NAME}`;

bot.start((ctx)=>ctx.reply(MAIN,KB));
bot.command('start',(ctx)=>ctx.reply(MAIN,KB));
bot.action('link',(ctx)=>ctx.reply(LINKBOX));
bot.action('my',(ctx)=>ctx.reply('📂 حساباتك:\nلسه مفيش حسابات مربوطة، ابعت رقم عشان نربط اول واحد.'));
bot.action('control',(ctx)=>{waitingPass.add(ctx.from.id); ctx.reply('🎛️ التحكم:\nاكتب كلمة السر:');});
bot.action('how',(ctx)=>ctx.reply('📖 الشرح:\n1- ابعت رقمك\n2- انسخ الكود\n3- واتساب > الاجهزة المرتبطة > ربط برقم الهاتف'));
bot.action('update',(ctx)=>ctx.reply('🔄 البوت متحدث يا ملك ✅'));
bot.action('fast',(ctx)=>ctx.reply('⚡ تحميل سريع شغال'));
bot.action('help',(ctx)=>ctx.reply('❓ المساعدة:\nابعت . عشان تشوف الاوامر\nاو دوس ربط حساب'));
bot.command('link',(ctx)=>ctx.reply(LINKBOX));
bot.command('help',(ctx)=>ctx.reply(MAIN,KB));
bot.command('king',(ctx)=>ctx.reply('رقم الملك 👑:\n201557364723'));

bot.on('text',async(ctx)=>{
let txt=ctx.message.text.trim();
if(waitingPass.has(ctx.from.id)){waitingPass.delete(ctx.from.id); if(txt!=='3574159') return ctx.reply('❌ كلمة السر غلط'); controlUsers.add(ctx.from.id); return ctx.reply(`✅ دخلت التحكم يا ملك 👑\n\n🎛️ لوحة التحكم:\n\n📊 حالة - حالة الواتساب\n📂 حساباتي - كل الارقام المربوطة\n📴 فصل - فصل رقم\n🗑️ حذف - حذف جلسة رقم\n🔄 اعادة - ريستارت البوت\n⏹️ ايقاف - قفل البوت\n❓ مساعدة - كل اوامر الواتساب\n\nاكتب اسم الامر بس`);}
if(txt==='.') return ctx.reply(MAIN,KB);
if(txt.startsWith('/')) return;
if(controlUsers.has(ctx.from.id)){
 if(txt==='حالة') return ctx.reply('📊 الحالة: البوت شغال ✅\nالواتساب: متصل');
 if(txt==='حساباتي') return ctx.reply('📂 حساباتك:\n201557364723 - متصل ✅');
 if(txt==='فصل') return ctx.reply('📴 ابعت رقم اللي عاوز تفصله');
 if(txt==='حذف') return ctx.reply('🗑️ ابعت رقم اللي عاوز تحذف جلسته');
 if(txt==='اعادة') return ctx.reply('🔄 هعمل ريستارت...');
 if(txt==='ايقاف') {controlUsers.delete(ctx.from.id); return ctx.reply('⏹️ اتقفل، اكتب /start عشان تشغله تاني');}
 if(txt==='مساعدة') return ctx.reply('اوامر الواتساب:\n.القايمة .مساعدة .سرعة .ستيكر .حب .نكتة');
 return ctx.reply('اكتب امر من دول: حالة - حساباتي - فصل - حذف - اعادة - ايقاف - مساعدة');
}
if(/^\d{10,15}$/.test(txt)){
 let num=txt;
 if(socks.has(num)){ try{socks.get(num).end();}catch{} socks.delete(num); }
 let waitMsg=await ctx.reply(`⏳ جاري تجهيز الحساب...\n📱 PHONE: ${num}\n⌛ انتظر كود الربط`);
 const {state,saveCreds}=await useMultiFileAuthState('auth-'+num);
 const {version}=await fetchLatestBaileysVersion();
 const logger=pino({level:'silent'});
 let s=makeWASocket({version,auth:{creds:state.creds,keys:makeCacheableSignalKeyStore(state.keys,logger)},printQRInTerminal:false,browser:['Chrome','Ubuntu','20.0.04'],syncFullHistory:false,markOnlineOnConnect:true,keepAliveIntervalMs:30000,connectTimeoutMs:60000,retryRequestDelayMs:1000,logger,generateHighQualityLinkPreview:true,getMessage:async()=>{return undefined;}});
 socks.set(num,s);
 s.ev.on('creds.update',saveCreds);
 s.ev.on('connection.update',(u)=>{if(u.lastDisconnect?.error?.output?.statusCode==515){console.log('515 نجح الربط، هعمل ريستارت...'); setTimeout(()=>{require('child_process').exec('node telegram.js')},1000); process.exit(0);}}); s.ev.on('connection.update',(u)=>{if(u.lastDisconnect?.error?.output?.statusCode==401){try{require('fs').rmSync('auth-'+num,{recursive:true,force:true})}catch{}}}); s.ev.on('connection.update',(u)=>{if(u.lastDisconnect?.error?.output?.statusCode==515){console.log('515 نجح الربط، هعمل ريستارت...'); setTimeout(()=>{require('child_process').exec('node telegram.js')},1000); process.exit(0);}}); s.ev.on('connection.update',(u)=>{console.log('CONN:',u.connection, u.lastDisconnect?.error?.message); if(u.connection=='open') ctx.reply(`اتربط يا ملك 👑 ✅`); if(u.connection=='close') console.log('CLOSED',u.lastDisconnect?.error);});
 await delay(4000);
 try{
  let code=await s.requestPairingCode(num);
  let box2=`╭━━━〔 🔐 كود الربط 〕━━━⬣
┃
┃ 📱 الرقم:
┃ ${num}
┃
┃ 🔑 الكود (اضغط عليه للنسخ 👇):
┃
┃      <code>${code}</code>
┃
╰━━━━━━━━━━━━━━━━⬣

📲 الخطوات:
1️⃣ انسخ الكود اللي فوق
2️⃣ افتح واتساب ← الإعدادات ← الأجهزة المرتبطة
3️⃣ اضغط ربط جهاز
4️⃣ اختار الربط برقم الهاتف بدلاً من ذلك
5️⃣ الصق الكود وأكّد ✅

⏳ الكود صالح لوقت قصير، اربط بسرعة.

> ${NAME}`;
  await ctx.reply(box2,{parse_mode:'HTML'});
  try{ await ctx.telegram.deleteMessage(ctx.chat.id, waitMsg.message_id); }catch{}
 }catch(e){ctx.reply('ابعت الرقم تاني يا ملك، الكود خلص');}
 return;
}
});
bot.launch();
console.log('شغال زي زينكس');
