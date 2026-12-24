const {chromium}=require('/opt/npm-tools/node_modules/playwright'),fs=require('fs'),path=require('path');
const [,,name,mode]=process.argv;
(async()=>{const br=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await br.newPage({viewport:{width:720,height:720}});pg.on('pageerror',e=>console.log('ERR',e.message));pg.on('console',m=>m.type()==='error'&&console.log(m.text()));
await pg.route('http://rig/**',r=>{const p=path.join(__dirname,new URL(r.request().url()).pathname);if(!fs.existsSync(p))return r.fulfill({status:404});
 r.fulfill({body:fs.readFileSync(p),contentType:p.endsWith('.html')?'text/html':p.endsWith('.js')?'text/javascript':'application/octet-stream'});});
await pg.goto('http://rig/i.html');await pg.waitForFunction(()=>window.init);
console.log(JSON.stringify(await pg.evaluate(n=>init(n),name)));
fs.mkdirSync(name,{recursive:true});
const fr=mode==='all'?[...Array(540).keys()]:[0,36,60,270];
for(const [i,f] of fr.entries()){const u=await pg.evaluate(f=>frame(f),f);fs.writeFileSync(`${name}/f${String(mode==='all'?f:i).padStart(3,'0')}.jpg`,Buffer.from(u.split(',')[1],'base64'));}
console.log(JSON.stringify(await pg.evaluate(()=>joints())));await br.close();})();
