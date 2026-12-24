const fs=require('fs'),cp=require('child_process'),path=require('path');
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
const all=process.argv[2]==='all';
(async()=>{const br=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const [n,T] of [['goblet',12],['rdl',7.2]]){const pg=await br.newPage({viewport:{width:720,height:720}});pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.route('http://rig/**',r=>{const p=path.join(__dirname,new URL(r.request().url()).pathname);if(!fs.existsSync(p))return r.fulfill({status:404});r.fulfill({body:fs.readFileSync(p),contentType:p.endsWith('.html')?'text/html':p.endsWith('.js')?'text/javascript':'application/octet-stream'})});
await pg.goto('http://rig/i.html');await pg.waitForFunction(()=>window.load);await pg.evaluate(n=>load(n),n);fs.mkdirSync(n,{recursive:true});
const P=n==='goblet'?4:3.6;
const ts=all?[...Array(Math.round(T*30)).keys()].map(k=>k/30):[0,.3,.45,.57].map(u=>u*P);
for(const [j,t] of ts.entries()){const u=await pg.evaluate(t=>draw(t),t);fs.writeFileSync(`${n}/${all?'f':'s'}${String(j).padStart(3,'0')}.jpg`,Buffer.from(u.split(',')[1],'base64'))}
if(all)cp.execSync(`ffmpeg -y -loglevel error -framerate 30 -i ${n}/f%03d.jpg -c:v libx264 -pix_fmt yuv420p -crf 26 -movflags +faststart ${n}.mp4`);
else cp.execSync(`ffmpeg -y -loglevel error -i ${n}/s%03d.jpg -vf scale=480:480,tile=4x1 -frames:v 1 ${n}_s.jpg`);console.log(n,'ok');await pg.close()}
await br.close()})();
