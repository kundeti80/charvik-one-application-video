// Render a composition page frame-by-frame to JPEGs: node scripts/render.js <page.html> <width> <height> <outDir> [frames]
// Each frame calls the page's deterministic window.render(t). 30 fps, 44 s by default.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [file,w,h,dir,limit]=process.argv.slice(2);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:+w,height:+h}});
p.on('pageerror',e=>{console.error('ERR',e.message);process.exitCode=1});
await p.goto('file://'+path.resolve(file));await p.waitForTimeout(800);
fs.mkdirSync(dir,{recursive:true});const FPS=30,N=limit?+limit:44*FPS;
for(let i=0;i<N;i++){await p.evaluate(t=>render(t),i/FPS);await p.screenshot({path:`${dir}/f${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:93});if(i%330==0)console.log(dir,i)}
await b.close();console.log(dir,'DONE',N)})();
