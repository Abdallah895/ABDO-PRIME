const m=require('@whiskeysockets/baileys');
const pino=require('pino');
let asked=false;
async function p(){
const v=await m.fetchLatestBaileysVersion();
const a=await m.useMultiFileAuthState('auth');
const s=m.default({version:v.version,logger:pino({level:'silent'}),auth:a.state,browser:m.Browsers.ubuntu('Chrome'),syncFullHistory:false,markOnlineOnConnect:false});
s.ev.on('creds.update',a.saveCreds);
s.ev.on('connection.update',async(u)=>{
console.log('حالة:',u.connection);
if(u.connection=='connecting' && !asked && !a.state.creds.registered){
asked=true;
try{let c=await s.requestPairingCode('201557364723');console.log('الكود:',c);console.log('حطه في واتساب بسرعة');}catch(e){console.log('هحاول تاني');asked=false;}
}
if(u.connection=='open'){console.log('اتربط يا ملك');process.exit(0);}
if(u.connection=='close'){asked=false;console.log('قفل - هعيد');setTimeout(p,4000);}
});
}
p();
