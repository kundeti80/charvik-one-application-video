s=open('film_b.html').read()
def R(a,b,cnt=1):
    global s
    n=s.count(a); assert n==cnt,(n,a[:60]); s=s.replace(a,b)
R('html,body{width:1920px;height:1080px;','html,body{width:1080px;height:1920px;')
R('<canvas id="fx" width="1920" height="1080">','<canvas id="fx" width="1080" height="1920">')
R('<canvas id="bars" width="1920" height="1080">','<canvas id="bars" width="1080" height="1920">')
R('x:R()*1920,y:R()*1080','x:R()*1080,y:R()*1920')
R("for(let x=-20;x<=1940;x+=20){const u=x/1920;","for(let x=-20;x<=1100;x+=20){const u=x/1080;")
R("const y=(k?760:330)+","const y=(k?1350:620)+")
R("const X=960,Y=560;cx.save()","const X=540,Y=1000;cx.save()")
R("[[430,360],[1490,360],[430,730],[1490,730]]","[[250,640],[830,640],[250,1360],[830,1360]]")
R("createLinearGradient(0,0,0,1080)","createLinearGradient(0,0,0,1920)")
R("cx.fillRect(0,0,1920,1080);","cx.fillRect(0,0,1080,1920);")
R("cx.moveTo(960+i*40,760);cx.lineTo(960+i*260,1080)","cx.moveTo(540+i*40,1500);cx.lineTo(540+i*260,1920)")
R("const y=760+Math.pow(((j+(t*.5)%1)/10),2)*320;cx.beginPath();cx.moveTo(0,y);cx.lineTo(1920,y)","const y=1500+Math.pow(((j+(t*.5)%1)/10),2)*420;cx.beginPath();cx.moveTo(0,y);cx.lineTo(1080,y)")
R("((p.x+p.vx*t)%1920+1920)%1920,((p.y+p.vy*t)%1080+1080)%1080","((p.x+p.vx*t)%1080+1080)%1080,((p.y+p.vy*t)%1920+1920)%1920")
R("[[40,40,1,1],[1880,40,-1,1],[40,1040,1,-1],[1880,1040,-1,-1]]","[[40,40,1,1],[1040,40,-1,1],[40,1880,1,-1],[1040,1880,-1,-1]]")
R("const s=`T+${t.toFixed(2).padStart(6,'0')}  NODES ${(4096+Math.floor(t*37)).toLocaleString()}  STATUS NOMINAL`;","const s=`T+${t.toFixed(2).padStart(6,'0')}  STATUS NOMINAL`;")
R("cx.fillText(s,1850,70)","cx.fillText(s,1010,70)")
R("drawGlobe(t,gA,960,540+40,330*gScale);","drawGlobe(t,gA,540,1000,400*gScale);")
R("bc.clearRect(0,0,1920,1080)","bc.clearRect(0,0,1080,1920)")
R("bc.fillRect(0,0,1920,1080)","bc.fillRect(0,0,1080,1920)")
# cursor from live layout
R("const K=[[15.9,1150,820]];const W=[[1150,560],[1050,640],[1100,520],[1300,470],[900,560],[1200,560],[880,620],[1200,600]];\n   for(let i=0;i<8;i++){const sy=227+i*82;K.push([MT[i]-.3,360,sy]);K.push([MT[i]-.12,360,sy]);K.push([Math.min(MT[i]+.9,MT[i+1]-.75),W[i][0],W[i][1]])}",
  "const K=[[15.9,760,1640]];const W=[[.6,.35],[.4,.3],[.6,.4],[.7,.3],[.5,.35],[.6,.5],[.45,.35],[.6,.45]];const mr=$('main').getBoundingClientRect();const SP=[];\n   for(let i=0;i<8;i++){const r=$('mi'+i).getBoundingClientRect();const sx=r.left+r.width*.45,sy=r.top+r.height/2;SP.push([sx,sy]);K.push([MT[i]-.3,sx,sy]);K.push([MT[i]-.12,sx,sy]);K.push([Math.min(MT[i]+.9,MT[i+1]-.75),mr.left+mr.width*W[i][0],mr.top+mr.height*W[i][1]])}")
R("if(t>=c&&t<c+.5){rp=(t-c)/.5;rx=360;ry=227+i*82}","if(t>=c&&t<c+.5){rp=(t-c)/.5;rx=SP[i][0];ry=SP[i][1]}")
css='''
<style>
.headline{left:70px;right:70px;line-height:1.08}
#h1a{top:760px!important;font-size:96px!important}
#h1b{top:1020px!important;font-size:56px!important}
#photo{left:-80px;top:110px;bottom:auto;width:1240px;height:1240px}
#low2{left:60px!important;top:1150px;bottom:auto!important}
#s2r{left:0!important;right:0;top:1390px!important;text-align:center}
#s2r .logo{justify-content:center}
#mark2{width:112px!important;height:112px!important}
#s2r .wordmark{font-size:112px!important}
#tag2{font-size:28px!important}
#s3>div:first-child{top:210px!important}
#v1{left:90px!important;top:560px!important}#v2{right:90px!important;top:560px!important}
#v3{left:90px!important;top:1290px!important}#v4{right:90px!important;top:1290px!important}
.verb{font-size:46px}
#ariaLog{bottom:360px!important;font-size:22px!important}
#dash{left:40px;top:250px;width:1000px;height:1300px}
#topbar>.pill:nth-child(4){display:none}
#topbar .t{white-space:nowrap}
#topbar .t{font-size:20px}
#side{position:absolute;left:0;right:0;top:70px;bottom:auto;width:auto;display:grid;grid-template-columns:1fr 1fr;gap:8px 12px;padding:18px;border-right:none;border-bottom:1px solid rgba(120,190,255,.12)}
.mi{height:64px;margin:0;font-size:19px;gap:12px;padding:0 14px}
.mi .ic{width:34px;height:34px}
#main{left:0;top:392px}
.wtitle{font-size:44px}
#regions{grid-template-columns:1fr 1fr}
#regions>.card:last-child{grid-column:1/-1!important;flex-wrap:wrap}
#w1>div:last-child{flex-wrap:wrap;justify-content:center}
#w1 .card{flex:1 1 100%!important}
#w4>div:last-child{flex-direction:column;align-items:center}
#healSteps{width:100%}
#pipe{flex-direction:column;gap:14px!important;margin-top:10px!important}
#pipe .card{text-align:left!important;padding:16px 24px!important;display:grid;grid-template-columns:110px 1fr;align-items:center;column-gap:16px}
#pipe .card .bar{grid-column:1/-1;margin-top:10px}
#pipe .card>div:nth-child(2){margin-top:0!important}
#w5 .card[style*="margin-top:44px"]{margin-top:24px!important}
#w6>div:last-child{flex-direction:column}
#simStats{width:100%}
#bia>div>div:first-child{width:190px!important}
#pip{left:50px;bottom:170px}
#s5>div:first-child{top:200px!important}
#s5 .disp{font-size:84px!important}
#mods5{left:50px!important;right:50px!important;top:470px!important}
#mods5 .pill{font-size:21px!important}
.layerbar{left:60px;width:960px;font-size:30px}
#lb0{top:880px!important}#lb1{top:990px!important}#lb2{top:1100px!important}#lb3{top:1210px!important}
#fin{top:560px!important}
#tagF{top:450px!important;font-size:24px!important;letter-spacing:.3em!important}
#mark6{width:140px!important;height:140px!important}
#fin .wordmark{font-size:124px!important}
#fin .logo{gap:26px}
#t6a{top:840px!important;font-size:76px!important}
#t6b{top:940px!important;font-size:76px!important}
#cta{top:1180px!important;flex-direction:column;gap:56px!important}
#cta>div:nth-child(2){display:none}
#cta>div:last-child{font-size:32px!important;padding:30px 54px!important}
</style>
</head>'''
R('</style></head>','</style>'+css)
open('film_bv.html','w').write(s)
