const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys')
const pino = require('pino')
const { handle } = require('./commands')
const PHONE = '201557364723'
let warns = {}
let asked = false
const BAD = ['كس','متناك','عرص','شرموط','خول','احا','زبي','نيك']
async function start(){
const { state, saveCreds } = await useMultiFileAuthState('session')
const sock = makeWASocket({ auth: state, logger: pino({level:'silent'}), printQRInTerminal: false, browser: ['ABDO PRIME','Chrome','1.0'] })
sock.ev.on('creds.update', saveCreds)
sock.ev.on('connection.update', async (u)=>{
if(u.connection==='open') console.log('ABDO PRIME ONLINE')
if(!state.creds.registered && !asked){
asked = true
setTimeout(async ()=>{
try{ let code = await sock.requestPairingCode(PHONE); console.log('CODE:', code) }catch(e){ console.log('ERR', e); asked = false }
}, 3000)
}
})
sock.ev.on('messages.upsert', async ({messages})=>{
let m = messages[0]
if(!m.message || m.key.fromMe) return
let text = m.message.conversation || m.message.extendedTextMessage?.text || ''
let chat = m.key.remoteJid
let isGroup = chat.endsWith('@g.us')
let sender = m.key.participant || m.key.remoteJid
let low = text.toLowerCase()
if(BAD.some(w => low.includes(w))){
try{ await sock.sendMessage(chat,{delete:m.key}) }catch{}
warns[sender]=(warns[sender]||0)+1
let c=warns[sender]
if(c>=3){
if(isGroup){ try{ await sock.groupParticipantsUpdate(chat,[sender],'remove') }catch{} }
warns[sender]=0
return sock.sendMessage(chat,{text:'Kicked - 3 warns'})
}
return sock.sendMessage(chat,{text:'Warn '+c+'/3'}, {quoted:m})
}
if(!text.startsWith('.')) return
let parts = text.slice(1).trim().split(' ')
let cmd = parts[0].toLowerCase()
let q = parts.slice(1).join(' ')
await handle({sock,m,chat,isGroup,sender,cmd,q,text,warns})
})
}
start()

