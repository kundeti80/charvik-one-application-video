"""Rebrand film.html with Charvik (charvik.ai) colours + logo -> film_b.html"""
s = open('film.html').read()

def R(a, b, cnt=1):
    global s
    n = s.count(a)
    assert n == cnt if cnt else n > 0, (n, a[:70])
    s = s.replace(a, b)

NAVY, DEEP, BLUE, ORANGE, ORANGE_L, MUTED, BORDER = '#002147', '#071221', '#3476ff', '#ff6700', '#ff8b39', '#afc2d8', '#355271'

# ---- specific (before global swaps) ----
R('.grad{background:linear-gradient(100deg,#ffffff 0%,#bfe3ff 45%,#4fb6ff 100%);',
  '.grad{background:linear-gradient(100deg,#ffffff 0%,#ffffff 52%,#ffac69 78%,#ff6700 100%);')
R('.wordmark span{font-weight:300;color:#7cc8ff}', '.wordmark span{font-weight:400;color:#ff6700}')
R('.kick{font-size:22px;letter-spacing:.42em;text-transform:uppercase;color:#7cc8ff;font-weight:600}',
  '.kick{font-size:22px;letter-spacing:.42em;text-transform:uppercase;color:#ff8b39;font-weight:700}')
R('<stop offset="0" stop-color="#2fa8ff"/><stop offset="1" stop-color="#5ff0b2"/>',
  '<stop offset="0" stop-color="#3476ff"/><stop offset="1" stop-color="#ff8b39"/>')
R('.bar>div{height:100%;background:linear-gradient(90deg,#2fa8ff,#5ff0b2);', '.bar>div{height:100%;background:linear-gradient(90deg,#3476ff,#46d4ff);')
R("background:linear-gradient(90deg,#2fa8ff,${b[3]", "background:linear-gradient(90deg,#3476ff,${b[3]")
R("let c='#2fa8ff',r=26;", "let c='#3476ff',r=26;")
R("if(i==5)c='#46d4ff';", "if(i==5)c='#ff6700';")
R('#flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,#bfe6ff,#2fa8ff 40%,',
  '#flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,#ffe2c8,#ff6700 40%,')
R('border:3px solid #46d4ff;opacity:0', 'border:3px solid #ff6700;opacity:0')
R('color:#9fd6ff;border', 'color:#ffac69;border')
# background
R("g.addColorStop(0,'#000a24');g.addColorStop(1,'#001338');", "g.addColorStop(0,'#00264f');g.addColorStop(.55,'#002147');g.addColorStop(1,'#071221');")
R('background:#000d2d;', 'background:#071221;')
# globe: blue dots/arcs, orange hubs + pulses
R("cx.shadowColor='#46d4ff'", "cx.shadowColor='#ff6700'")
R("cx.fillStyle='#46d4ff';cx.beginPath();cx.arc(X,Y,4,0,7)", "cx.fillStyle='#ff8b39';cx.beginPath();cx.arc(X,Y,4.5,0,7)")
R("cx.strokeStyle=`rgba(70,212,255,${1-pr})`", "cx.strokeStyle=`rgba(255,139,57,${1-pr})`")
R("cx.strokeStyle='rgba(70,212,255,.35)'", "cx.strokeStyle='rgba(90,150,255,.4)'")
# waves: one orange signature line
R("cx.strokeStyle=`rgba(${40+j*4},${130+j*3},255,${alpha*(j==13?.5:.07)})`",
  "cx.strokeStyle=j==13?`rgba(255,103,0,${alpha*.6})`:`rgba(${40+j*3},${110+j*3},255,${alpha*.07})`")
# aria core: warm core (human) inside blue rings (intelligence) - mirrors logo
R("g.addColorStop(0,'rgba(200,240,255,.95)');g.addColorStop(.18,'rgba(70,212,255,.85)');g.addColorStop(.45,'rgba(31,123,255,.3)');g.addColorStop(1,'rgba(31,123,255,0)')",
  "g.addColorStop(0,'rgba(255,240,225,.95)');g.addColorStop(.17,'rgba(255,120,30,.85)');g.addColorStop(.42,'rgba(52,118,255,.35)');g.addColorStop(1,'rgba(52,118,255,0)')")
R("cx.strokeStyle=`rgba(${120+i*20},${200},255,${.75-i*.11})`", "cx.strokeStyle=(i%2?'rgba(255,139,57,':'rgba(90,160,255,')+(.8-i*.11)+')'")
R("cx.strokeStyle=`rgba(70,212,255,${.5*on})`", "cx.strokeStyle=`rgba(255,139,57,${.55*on})`")
R("fillStyle=`rgba(150,220,255,${ph*.9})`", "fillStyle=(i%3?`rgba(150,200,255,${ph*.9})`:`rgba(255,160,90,${ph*.9})`)")
# glass / cards / bars / lower thirds in navy
R('.glass{background:linear-gradient(160deg,rgba(30,70,150,.35),rgba(8,24,64,.55));', '.glass{background:linear-gradient(160deg,rgba(0,52,110,.55),rgba(7,18,33,.78));')
R('.card{background:rgba(20,50,110,.45);', '.card{background:rgba(0,40,88,.6);')
R('background:linear-gradient(90deg,rgba(10,40,100,.85),rgba(10,40,100,0));', 'background:linear-gradient(90deg,rgba(0,33,71,.92),rgba(0,33,71,0));')
R('background:linear-gradient(90deg,rgba(30,80,170,.55),rgba(10,30,80,.4));', 'background:linear-gradient(90deg,rgba(0,52,110,.7),rgba(7,18,33,.55));')
R('rgba(0,10,36,', 'rgba(7,18,33,', 0)
R("rgba(124,200,255,", "rgba(175,194,216,", 0)

# ---- logo: real Charvik symbol ----
a = s.index('function markSVG(id)')
b = s.index('}\n', s.index("$('cd'+id).setAttribute")) + 2
s = s[:a] + """['mark2','mark6','markSm'].forEach(m=>$(m).innerHTML='<img src="charvik_symbol.png" style="width:100%;height:100%;object-fit:contain;display:block">');
function markAnim(id,p){
  const e=eo(clamp(p*1.3)),el=$(id);
  el.style.opacity=clamp(p*2.5);
  el.style.transform=`scale(${.55+.45*e}) rotate(${(1-e)*-25}deg)`;
  el.style.filter=`drop-shadow(0 0 ${8+30*(1-e)}px rgba(255,103,0,${.35+.4*(1-e)}))`;
}
""" + s[b:]

# ---- finale: tagline + domain CTA ----
R('<div id="fin" style="position:absolute;left:0;right:0;top:250px;display:flex;justify-content:center">',
  '<div id="tagF" class="kick" style="position:absolute;left:0;right:0;top:160px;text-align:center;color:#afc2d8;opacity:0"><span style="color:#ff6700">✦</span>&nbsp; Intelligent IT. Human at Heart.</div>\n  <div id="fin" style="position:absolute;left:0;right:0;top:250px;display:flex;justify-content:center">')
R('background:linear-gradient(90deg,#2fa8ff,#46d4ff);color:#001233;box-shadow:0 0 50px rgba(47,168,255,.55)">Book your live demo →',
  'background:#ff6700;color:#071221;box-shadow:0 0 50px rgba(255,103,0,.5)">Book your live demo &nbsp;·&nbsp; charvik.ai →')
R("markAnim('mark6',lin(t,36.2,37.3));",
  "markAnim('mark6',lin(t,36.2,37.3));{const g=eo(lin(t,36.9,37.6));$('tagF').style.opacity=g;$('tagF').style.transform=`translateY(${(1-g)*-16}px)`}")

# ---- global accent swaps ----
R('#2fa8ff', ORANGE, 0)                 # primary accent -> Charvik orange
R('rgba(47,168,255,', 'rgba(255,103,0,', 0)
R('#7cc8ff', MUTED, 0)                  # secondary labels -> brand muted
R('#8fb0de', MUTED, 0); R('#9fc0ea', MUTED, 0); R('#b9d4f5', MUTED, 0); R('#9db6dc', MUTED, 0)
R('rgba(120,190,255,', 'rgba(80,125,175,', 0)
R('#eaf2ff', '#f5f8fc', 0)
R('#001233', '#071221', 0)
R("'#46d4ff'", "'#ff8b39'", 0) if "'#46d4ff'" in s else None

# active dashboard item: orange, text white
R('.mi.on .ic{background:#ff6700;color:#071221;', '.mi.on .ic{background:#ff6700;color:#fff;')
open('film_b.html', 'w').write(s)
print('ok')
