const {Client, LocalAuth}=require('whatsapp-web.js');
const client=new Client({
authStrategy:new LocalAuth({clientId:'abdo-prime'}),
puppeteer:{headless:true,executablePath:'/data/data/com.termux/files/usr/bin/chromium',args:['--no-sandbox','--disable-setuid-sandbox','--disable-dev-shm-usage','--disable-gpu']},
webVersionCache:{type:'remote',remotePath:'https://raw.githubusercontent.com/wppconnect-team/wa-version/main/html/2.3000.1017052318-alpha.html'}
});
client.on('ready',()=>console.log('اتربط يا ملك ✅'));
client.on('auth_failure',(m)=>console.log('فشل:',m));
client.on('message',async(m)=>{
if(m.body=='.') await m.reply('شغال يا ملك 👑');
if(m.body=='.القايمة') await m.reply('القايمة شغالة');
});
(async()=>{
await client.initialize();
console.log('بطلب الكود...');
try{
let code=await client.requestPairingCode('201515571078');
console.log('CODE:',code);
console.log('ادخله في واتساب الأعمال بسرعة، من غير QR');
}catch(e){console.log('غلطة الكود:',e.message)}
})();
