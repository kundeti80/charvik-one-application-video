// Generates presentation/assets/*: brand backgrounds and product screenshots
// (from ../composition/film_b.html - run `python3 theme.py` in composition/ first).
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
const A=p=>path.join(__dirname,'assets',p);
const BG=`<!DOCTYPE html><html><body style="margin:0"><canvas id=c width=1920 height=1080></canvas><script>
const c=document.getElementById('c').getContext('2d');
function rnd(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
window.draw=(kind)=>{const R=rnd(kind=='hero'?7:11);
 let g=c.createLinearGradient(0,0,1920,1080);g.addColorStop(0,'#00295a');g.addColorStop(.5,'#002147');g.addColorStop(1,'#071221');c.fillStyle=g;c.fillRect(0,0,1920,1080);
 const glow=(x,y,r,col)=>{const q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=q;c.fillRect(0,0,1920,1080)};
 if(kind=='hero'){glow(1500,420,900,'rgba(52,118,255,.28)');glow(1700,950,700,'rgba(255,103,0,.20)')}
 else {glow(1800,80,700,'rgba(52,118,255,.16)');glow(1900,1080,520,'rgba(255,103,0,.10)')}
 // network constellation (denser toward the right)
 const P=[...Array(kind=='hero'?130:70)].map(()=>{const u=R();return[ (kind=='hero'?700:1100)+Math.pow(u,.7)*(kind=='hero'?1250:850), R()*1080, R()*1.8+.8]});
 for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const dx=P[i][0]-P[j][0],dy=P[i][1]-P[j][1],d=dx*dx+dy*dy;if(d<17000){c.strokeStyle='rgba(110,160,255,'+(kind=='hero'?.22:.12)*(1-d/17000)+')';c.lineWidth=1.2;c.beginPath();c.moveTo(P[i][0],P[i][1]);c.lineTo(P[j][0],P[j][1]);c.stroke()}}
 P.forEach((p,i)=>{c.fillStyle=i%9==0?'rgba(255,139,57,.75)':'rgba(160,200,255,'+(kind=='hero'?.6:.35)+')';c.beginPath();c.arc(p[0],p[1],p[2],0,7);c.fill()});
 if(kind=='hero'){c.globalCompositeOperation='lighter';
  for(let j=0;j<26;j++){c.beginPath();for(let x=-20;x<=1940;x+=20){const u=x/1920;const y=860+Math.sin(u*5+j*.06+2)*(70+j*3)+Math.sin(u*11+j*.1)*16-u*170;x<0?c.moveTo(x,y):c.lineTo(x,y)}
   c.strokeStyle=j==13?'rgba(255,103,0,.6)':'rgba('+(40+j*3)+','+(110+j*3)+',255,.08)';c.lineWidth=j==13?2.2:1;c.stroke()}
  c.globalCompositeOperation='source-over'}
};</script></body></html>`;
(async()=>{const b=await chromium.launch();
 // backgrounds
 const bp=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1.5});await bp.setContent(BG);
 for(const k of ['hero','content']){await bp.evaluate(k=>draw(k),k);await bp.screenshot({path:A(`bg_${k}.jpg`),type:'jpeg',quality:90});}
 // product screenshots from the branded composition
 const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:2});
 await p.goto('file://'+path.resolve(__dirname,'../composition/film_b.html'));await p.waitForTimeout(800);
 const shots=[['cloud_resilience',17.56],['disaster_recovery',19.3],['business_continuity',20.98],['major_incident',22.79],['self_healing',24.41],['recovery_orchestration',26.2],['dr_simulation',27.9],['business_impact',30.05]];
 for(const [name,t] of shots){
  const r=await p.evaluate(t=>{render(t);for(const id of ['pip','cur','rip'])document.getElementById(id).style.display='none';
    const d=document.getElementById('dash');d.style.transform='none';const q=d.getBoundingClientRect();return {x:q.x,y:q.y,width:q.width,height:q.height}},t);
  await p.screenshot({path:A(`ui_${name}.png`),clip:r,omitBackground:false});
  await p.evaluate(()=>{for(const id of ['pip','cur','rip'])document.getElementById(id).style.display=''});
 }
 // Aria core (scene 3), square around the orb
 await p.evaluate(()=>{render(14.95);document.getElementById('s3').style.opacity=0;document.getElementById('bars').style.display='none'});
 await p.screenshot({path:A('aria_raw.png'),clip:{x:960-330,y:560-330,width:660,height:660}});
 await b.close();console.log('assets ok')})();
