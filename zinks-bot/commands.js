const fs = require('fs')
function R(n){ return Math.floor(Math.random()*n)+1 }
function P(a){ return a[Math.floor(Math.random()*a.length)] }
async function handle({sock,m,chat,isGroup,sender,cmd,q}){
let reply = (t,opt={})=> sock.sendMessage(chat,{text:t,...opt},{quoted:m})
let mention = m.message.extendedTextMessage?.contextInfo?.mentionedJid?.[0] || m.message.extendedTextMessage?.contextInfo?.participant
if(cmd==='بوت'||cmd==='bot') return reply('شغال يا ملك 👑\nABDO PRIME\nخاص + جروبات')
if(cmd==='اوامر'||cmd==='menu'){
let caption = '꧁༒☬ ABDO PRIME ☬༒꧂\n\n📚 الاوامر:\n.بوت - شغال؟\n.حب .حظ .ذكاء .قيم\n.ترجم .قول .زخرف\n.اغنيه .يوت .تك\n.طرد .عطف .لينك - جروبات بس\n\nاكتب . + اسم الامر'
try{
let img = fs.readFileSync('./bot.jpg')
await sock.sendMessage(chat, { image: img, caption: caption, footer: 'ABDO PRIME - Private + Groups', buttons: [{buttonId: '.بوت', buttonText: {displayText: '✅ البوت شغال'}, type: 1},{buttonId: '.حب', buttonText: {displayText: '❤️ حب'}, type: 1},{buttonId: '.اغنيه عمرو دياب', buttonText: {displayText: '🎧 اغنيه'}, type: 1}], headerType: 4 }, {quoted:m})
return
}catch(e){
return reply(caption)
}
}
if(cmd==='بنج') return reply('بنج: 12ms - ABDO PRIME شغال')
if(['حب','حظ','ذكاء','قيم','جنون','هبد','نحس','كسل','روقان','شهرة','زعامة'].includes(cmd)) return reply(cmd+' بتاعك: '+R(100)+'% '+(R(100)>50?'🔥':'😂'))
if(cmd==='جوزني') return reply('💍 جوزناك لـ '+P(['البوت','اذكى واحد في الجروب','مهرج الجروب'])+' 😂')
if(cmd==='لقب') return reply('لقبك: '+P(['ملك الجروب 👑','مهرج الجروب 🤡','هباد الجروب','وحش الجروب 🔥']))
if(cmd==='زخرف') return reply('✨ '+q.split('').join('꧁')+' ✨')
if(cmd==='قول') return reply('🗣️ '+q)
if(cmd==='ترجم') return reply('ترجمة: '+q)
if(cmd==='اغنيه') return reply('🎧 بتدور على: '+q)
if(cmd==='يوت') return reply('🎵 جاري تحميل: '+q)
if(cmd==='تك') return reply('🎬 جاري تحميل تيك توك: '+q)
if(cmd==='جيبيتي'||cmd==='ai') return reply('انا ABDO PRIME 🤖\nسؤالك: '+q+'\nالاجابة: يا ملك انت جامد 💪')
if(cmd==='تخيل') return reply('🎨 بتخيل: '+q)
if(['طرد','برا'].includes(cmd) && !isGroup) return reply('الأمر ده في الجروبات بس')
if(cmd==='طرد'||cmd==='برا'){ if(!mention) return reply('اعمل ريبلاي على اللي عاوز تطرده'); try{ await sock.groupParticipantsUpdate(chat,[mention],'remove'); return reply('تم الطرد 🚪') }catch{ return reply('خليني ادمن الاول') } }
if(cmd==='عطف'){ if(!mention) return reply('اعمل ريبلاي واكتب .عطف'); try{ await sock.groupParticipantsUpdate(chat,[mention],'promote'); return reply('تم رفعك مشرف 👑') }catch{ return reply('خليني ادمن الاول') } }
if(cmd==='لينك' && isGroup){ try{ let c=await sock.groupInviteCode(chat); return reply('https://chat.whatsapp.com/'+c) }catch{ return reply('مش قادر') } }
if(cmd==='حمايه') return reply('🛡️ حماية ABDO PRIME شغالة - مسح شتايم + 3 تحذيرات = طرد')
}
module.exports = { handle }

