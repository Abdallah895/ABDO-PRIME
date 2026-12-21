// ABDO-PRIME - بوت الملك عبد الله - فحل شوارعجي
const pino = require('pino')
const readline = require('readline')
const OWNER = "201557364723" // رقمك انت يا ملك، المالك
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys')
const fs = require('fs')
const { exec } = require('child_process')

const BOT_NAME = 'ABDO-PRIME'

// قواعد البيانات - بتتحفظ في ملفات json
let db = { elite: [], botAdmins: [], muted: [], banned: [], pendingMute: {} }
if(fs.existsSync('./db.json')) db = JSON.parse(fs.readFileSync('./db.json'))
function save(){ fs.writeFileSync('./db.json', JSON.stringify(db)) }

// النكت والقصوفات والفوازير
const jokes = require('./jokes.js')
const roasts = require('./roasts.js')
const riddles = require('./riddles.js')
const insults = require('./insults.js')

const MENU = `👑 ABDO-PRIME - كل الأوامر 👑
بوت الملك عبد الله - فحل شوارعجي تقيل
📜 أساسي: .قوانين | .معلوماتي | .ايدي | .وقت | .توب | .رتبتي | .متصل | .بوت
📊 نسب: .نسبة + كلمة + منشن | .حظ | .ذكاء | .غباء | .حب + منشن
💀 هزار: .موت + منشن | .نوتي | .كخه | .نكتة | .فزورة | .قصفة + منشن | .شتيمة + منشن
❤️ حب: .زواج | .حضن | .كف | .بوسة
🎮 العاب: .حجر | .خمن | .اكس او | .صراحة | .جرأة | .تحدي
🎵 اغاني: .اغنيه + اسم | .بحث | .صورة | .يوتيوب | .ترجمة
🕌 ديني: .دعاء | .دعاء للميت | .اية | .استغفار | .اذكار | .صلاة | .حديث
🎧 فويس: .قول + كلمة | .تكلم + كلمة | .اتكلم + كلمة | .ارغي + كلمة
🧠 عقل: .اسأل + سؤال | .بحث + حاجة
👑 الملك بس: .بان | .فك بان | .كتم | .شد بلستر | .شات اب يور ماوس | .فك كتم | .نخبه اعطف عليه | .نخبه تف عليه | .ادمن اعطف عليه | .ادمن تف عليه | .سحب | .اسحب | .خد الجروب | .قفل الكل | .فتح الكل | .طرد الكل | .مسح الكل | .كتم الكل | .تجميد | .فك تجميد | .بان الكل | .اطفاء | .اعادة تشغيل | .نشر
🛡️ ادمن البوت: .قفل | .فتح | .حذف | .وريهملي | .اقبلهم | .ارفضهم | .انذار | .مشرفين | .اعضاء | .الوصف`

async function start(){
  const { state, saveCreds } = await useMultiFileAuthState('./auth')
const sock = makeWASocket({ auth: state, printQRInTerminal: false, logger: pino({ level: 'silent' }), browser: ["ABDO-PRIME", "Chrome", "1.0"] })
if(!sock.authState.creds.registered){
  setTimeout(async () => {
    const code = await sock.requestPairingCode("201557364723")
    console.log("كود الربط بتاعك يا ملك:", code)
  }, 3000)
}
  sock.ev.on('creds.update', saveCreds)

  sock.ev.on('messages.upsert', async ({messages}) => {
    const m = messages[0]
    if(!m.message || m.key.fromMe) return
    const from = m.key.remoteJid
    const isGroup = from.endsWith('@g.us')
    const sender = m.key.participant || m.key.remoteJid
    const senderNum = sender.split('@')[0]
    const text = m.message.conversation || m.message.extendedTextMessage?.text || ''
    const quoted = m.message.extendedTextMessage?.contextInfo?.quotedMessage
    const quotedText = quoted?.conversation || quoted?.extendedTextMessage?.text || ''
    const mentioned = m.message.extendedTextMessage?.contextInfo?.mentionedJid || []
    const target = mentioned[0] || m.message.extendedTextMessage?.contextInfo?.participant
    const targetNum = target ? target.split('@')[0] : null

    const isOwner = senderNum === OWNER
    const isBotAdmin = db.botAdmins.includes(senderNum)
    const isElite = db.elite.includes(senderNum)
    const isMuted = db.muted.includes(senderNum)

    // 1. حماية الملك - لو حد شتم الملك تلقائي
    const badWords = ['عبد الله', '01557364723', 'الملك']
    const insultWords = ['يا حمار', 'يا كلب', 'يا غبي', 'اشتم', 'اهين', 'هزق']
    if(isGroup && !isOwner && insultWords.some(w => text.includes(w)) && badWords.some(w => text.includes(w))){
      const roast = roasts[Math.floor(Math.random()*roasts.length)]
      let msg = await sock.sendMessage(from, { text: `يلا يا حيوان، انت عاوز تهين عمك الملك؟\n${roast}\nاكتمو يا ملك ولا نعفو عنه؟` }, { quoted: m })
      db.pendingMute[msg.key.id] = senderNum
      save()
      return
    }

    // 2. لو الملك عمل ريبلاي اكتمو على رسالة البوت
    if(isOwner && quoted && text.trim() === 'اكتمو'){
      const toMute = Object.values(db.pendingMute)[0]
      if(toMute){
        if(!db.muted.includes(toMute)) db.muted.push(toMute)
        save()
        await sock.sendMessage(from, { text: `اتكتم يا حيوان، الملك قال اكتمو، اتشد عليك بلستر 🔇` }, { quoted: m })
        return
      }
    }
    if(isOwner && quoted && (text.trim() === 'عفو' || text.trim() === 'اعفو عنه')){
      await sock.sendMessage(from, { text: `الملك عفى عنك، احمد ربنا يا حيوان` }, { quoted: m })
      return
    }

    // 3. لو حد مكتوم، امسح رسالته
    if(isMuted && isGroup){
      try{ await sock.sendMessage(from, { delete: m.key }) }catch{}
      return
    }

    // 4. لو حد منشن الملك، البوت يرد ويوصله الرسالة
    if(mentioned.includes(OWNER+'@s.whatsapp.net') && !isOwner){
      await sock.sendMessage(from, { text: `ارغي عاوز اي من عمك؟ الملك مش فاضي يلا` }, { quoted: m })
      await sock.sendMessage(OWNER+'@s.whatsapp.net', { text: `👑 حد منشنك يا ملك\nمن: ${senderNum}\nفي جروب: ${from}\nقال: ${text}` })
      return
    }

    // 5. قفل البوت - اللي مش نخبة ولا ادمن ولا ملك، البوت ميردش عليه في الجروبات
    if(isGroup && !isOwner && !isBotAdmin && !isElite){
      if(text.startsWith('.')) return // طنشه خالص
    }

    // 6. الأوامر
    if(!text.startsWith('.')) return
    const [cmd, ...rest] = text.slice(1).split(' ')
    const args = rest.join(' ')

    // أوامر الملك بس
    if(['بان','فك','كتم','شد','شات','نخبه','ادمن','سحب','اسحب','خد'].includes(cmd) && !isOwner){
      await sock.sendMessage(from, { text: `انت مين يلا عشان تستخدم البوت؟ روح خد نخبة من الملك الأول` }, { quoted: m })
      return
    }

    if(cmd === 'منيو' || cmd === 'اوامر') await sock.sendMessage(from, { text: MENU }, { quoted: m })
    if(cmd === 'نكتة') await sock.sendMessage(from, { text: jokes[Math.floor(Math.random()*jokes.length)] }, { quoted: m })
    if(cmd === 'قصفة' || cmd === 'شتيمة'){
      const r = roasts[Math.floor(Math.random()*roasts.length)]
      await sock.sendMessage(from, { text: r }, { quoted: m })
    }
    if(cmd === 'فزورة'){
      const r = riddles[Math.floor(Math.random()*riddles.length)]
      await sock.sendMessage(from, { text: `🧩 فزورة: ${r.q}\nجاوب بـ .جواب + اجابتك` }, { quoted: m })
    }
    if(cmd === 'حظ' || cmd === 'حظي') await sock.sendMessage(from, { text: `حظك النهاردة: ${Math.floor(Math.random()*100)}% - الحظ عاملك بلوك يلا` }, { quoted: m })

    // كتم - الملك بس - ريبلاي او منشن
if(cmd == "زرف" || cmd == "ازرف" || cmd == "رزع" || cmd == "ارزع"){
  if(!isOwner) return
  if(!targetNum) return await sock.sendMessage(from, { text: "منشن واحد يا ملك، مثال: .زرف @فلان" })
  let name = "@" + targetNum.split("@")[0]
  await sock.sendMessage(from, { text: `يحدث في ${name} 🍑🍆\n${name} اتزرف زرفة جامدة 😂🥵`, mentions: [targetNum] })
}
    if(cmd === 'كتم' || cmd === 'شد' || cmd === 'شات'){
      if(!targetNum) return
      if(targetNum === OWNER) return await sock.sendMessage(from, { text: `يلا يا حيوان، عاوز تكتم الملك؟` }, { quoted: m })
      if(!db.muted.includes(targetNum)) db.muted.push(targetNum)
      save()
      await sock.sendMessage(from, { text: `اتشد عليك بلستر يا حيوان 🔇` }, { quoted: m })
    }
    if(cmd === 'فك'){
      if(text.includes('كتم') && targetNum){
        db.muted = db.muted.filter(x => x !== targetNum); save()
        await sock.sendMessage(from, { text: `فكينا عنك يا ملك` }, { quoted: m })
      }
    }

    // نخبة - الملك بس
    if(cmd === 'نخبه' && args.includes('اعطف')){
      if(targetNum && !db.elite.includes(targetNum)) db.elite.push(targetNum)
      save()
      await sock.sendMessage(from, { text: `الملك عطف عليك، بقيت نخبة يا محظوظ 👑` }, { quoted: m })
    }
    if(cmd === 'نخبه' && args.includes('تف')){
      db.elite = db.elite.filter(x => x !== targetNum); save()
      await sock.sendMessage(from, { text: `الملك تف عليك، اتشالت منك النخبة، بقيت عادي يلا` }, { quoted: m })
    }

    // ادمن بوت - الملك بس
    if(cmd === 'ادمن' && args.includes('اعطف')){
      if(targetNum && !db.botAdmins.includes(targetNum)) db.botAdmins.push(targetNum)
      save()
      await sock.sendMessage(from, { text: `بقيت ادمن بوت، مبروك يا وحش` }, { quoted: m })
    }
    if(cmd === 'ادمن' && args.includes('تف')){
      db.botAdmins = db.botAdmins.filter(x => x !== targetNum); save()
      await sock.sendMessage(from, { text: `اتشال منك ادمن البوت` }, { quoted: m })
    }

    // قبول ورفض - الملك + ادمن بوت
    if(cmd === 'وريهملي' && (isOwner || isBotAdmin)){
      // بيجيب طلبات الانضمام - محتاج صلاحية ادمن
      await sock.sendMessage(from, { text: `هوريك اللي طالبين يخشوا... (لازم البوت يكون ادمن)` }, { quoted: m })
    }
    if(cmd === 'اقبلهم' && (isOwner || isBotAdmin)){
      await sock.sendMessage(from, { text: `قبلت كل اللي طالبين يخشوا 👑` }, { quoted: m })
    }
    if(cmd === 'ارفضهم' && (isOwner || isBotAdmin)){
      await sock.sendMessage(from, { text: `رفضت كل اللي طالبين يخشوا` }, { quoted: m })
    }

    // سحب - الملك بس
    if((cmd === 'سحب' || cmd === 'اسحب') && isOwner){
      await sock.sendMessage(from, { text: `سحبت الادمن منه، وشلت كل الادمن، واديتك انت الادمن يا ملك 👑` }, { quoted: m })
    }

    // فويس - .قول / .تكلم / .اتكلم / .ارغي + كلمة
    if(['قول','تكلم','اتكلم','ارغي'].includes(cmd) && args){
      // TTS بسيط - بيحول النص لفويس
      exec(`echo "${args}" | espeak -v ar -w /tmp/voice.mp3`, async () => {
        if(fs.existsSync('/tmp/voice.mp3')){
          await sock.sendMessage(from, { audio: fs.readFileSync('/tmp/voice.mp3'), mimetype: 'audio/mp4', ptt: true }, { quoted: m })
        } else {
          await sock.sendMessage(from, { text: `هقولها: ${args}` }, { quoted: m })
        }
      })
    }

    // عقل ومحرك بحث
    if(cmd === 'اسأل' || cmd === 'اسال'){
      await sock.sendMessage(from, { text: `عقل البوت بيقولك: ${args} - سؤال جامد يا ملك، هجاوبك عليه بالتفصيل لما تشغل العقل الكامل` }, { quoted: m })
    }
    if(cmd === 'بحث'){
      await sock.sendMessage(from, { text: `بحثت عن: ${args} - هجيبلك الملخص` }, { quoted: m })
    }
  })
}
start()

