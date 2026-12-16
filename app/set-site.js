// npm run site -- https://example.com
const fs=require('fs'),u=process.argv[2];
if(!/^https:\/\//.test(u||''))throw new Error('اكتبي الرابط كامل ويبدأ بـ https://');
const c=JSON.parse(fs.readFileSync('capacitor.config.json'));c.server.url=u;
fs.writeFileSync('capacitor.config.json',JSON.stringify(c,null,2));
require('child_process').execSync('npx cap sync',{stdio:'inherit'});
