// Обложки из настоящих экранов. Экран стоит прямо и крупно, фон — чистый градиент. Единица = 720 на короткую сторону.
const I=n=>`/img/${n}.webp`;
// экран: файл, пропорция, место; cut — сколько срезать по краям исходника (доля ширины), sh — цвет тени
const S_=(f,x,y,w,o={})=>{const c=o.cut||0,r=o.r??w*.112;return`<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;border-radius:${r}px;overflow:hidden;background:#fff;${o.ext?`padding-bottom:${o.ext}px;`:''}${o.pad?`padding-top:${o.pad}px;`:''}box-shadow:0 ${w*.06}px ${w*.16}px ${o.sh||'#0004'}"><img src="${I(f)}" style="display:block;width:${100*(1+2*c)}%;margin:${-100*(o.top??c)}% ${-100*c}% ${-100*(o.bot||0)}%"></div>`};
const B_=h=>`<div class="b">${h}</div>`;
// квадрат — один экран, широкая — три в ряд, средний выше
const phones=(bg,one,three,sh,o={})=>({bg,el:(W,H)=>{const wide=W/H>1.2;const a=(x)=>({...o,...x[2]||{},sh});if(!wide)return B_(S_(one[0],(720-(one[3]||540))/2,one[1],one[3]||540,a([0,0,one[2]])));
 const hero=W/H>1.7,w=hero?404:346,g=hero?44:32,x0=(720-(3*w+2*g))/2;return B_(three.map((t,i)=>S_(t[0],x0+i*(w+g),t[1],w,a(t))).join(''))}});
const D={
fiz:phones('linear-gradient(180deg,#FFDC55 0%,#FFB000 100%)',['fz1',78],[['fz2',128],['fz1',62],['fz3',128]],'#A35B0055'),
ongaku:phones('linear-gradient(150deg,#FF86A6 0%,#B93CFF 45%,#4A1FE0 100%)',['on5',78,{},500],[['on2',128],['on1s',62],['on3',128]],'#22006666'),
studio:{bg:'linear-gradient(165deg,#FFE680 0%,#FFB81F 55%,#FF8A1F 100%)',el:(W,H)=>B_(S_('st0',W/H>1.7?-250:-200,78,1220,{r:26,sh:'#8a3c0055'}))},
'apicbase-mobile':phones('linear-gradient(165deg,#0A6E47 0%,#14AD69 50%,#8BEBA3 100%)',['am1s',78],[['am2',128],['am1s',62],['am3',128]],'#03321e66'),
superlook:phones('linear-gradient(165deg,#FF9CC1 0%,#FF4586 55%,#E3125C 100%)',['sl1',78],[['sl2',128],['sl1',62],['sl3',128,{cut:.012}]],'#6b002e66'),
apicbase:{bg:'linear-gradient(160deg,#0B1DEB 0%,#2F5BFF 55%,#86B0FF 100%)',el:(W,H)=>B_(S_('ap1',-140,74,1000,{r:34,sh:'#00106055'}))},
bookmaker:phones('linear-gradient(165deg,#1237E8 0%,#3E7BFF 55%,#8FD0FF 100%)',['bk2',78],[['bk1',128],['bk2',62],['bk3',128]],'#001a7055'),
sabu:phones('linear-gradient(165deg,#5C7CFF 0%,#8A5BFF 50%,#FF7AC6 100%)',['sb1s',78],[['sb2',128],['sb1s',62],['sb3',128]],'#1a006666'),
omron:phones('linear-gradient(180deg,#D3E7FF 0%,#7FB6FF 100%)',['om2',78],[['om1',128],['om2',62],['om3',128]],'#0f3f8a40'),
'ya-shkolnik':{bg:'linear-gradient(160deg,#4B22E8 0%,#7B4DFF 55%,#C3A6FF 100%)',el:(W,H)=>{const hero=W/H>1.7,w=hero?404:334,d=w+(hero?44:48),x=(720-w)/2,y=62,k=w/434,sh='#1d006a55';const pop=(f,t,h)=>`<img src="${I(f)}" style="position:absolute;left:${x-42*k}px;top:${y+t*k}px;width:${518*k}px;border-radius:${14*k}px;box-shadow:0 14px 34px #2a0a8a38">`;return B_(S_('sc1',x-d,128,w,{cut:.02,ext:200,sh})+S_('sc2',x+d,128,w,{cut:.03,ext:200,sh})+S_('sc3',x,y,w,{ext:200,sh})+pop('sc3a',188)+pop('sc3b',279))}},
locolo:phones('linear-gradient(165deg,#9FF0DC 0%,#9DB6FF 55%,#CFA6FF 100%)',['lo3',78],[['lo2',128],['lo3',62],['lo4',128]],'#2d2f8a40'),
'uv-melitta':phones('linear-gradient(165deg,#0A3B8F 0%,#1486FF 55%,#8FE0FF 100%)',['uv2s',78,{cut:.012}],[['uv3',128,{cut:.012}],['uv2s',62,{cut:.012}],['uv5',128,{cut:.01}]],'#00184a66'),
difc:{bg:'linear-gradient(130deg,#6F7BFF 0%,#A99CFA 45%,#E2D2FF 75%,#B4E4FF 100%)',el:()=>B_(S_('dfA',-170,82,1060,{r:26,sh:'#2b1a8a40'}))},
kazanexpress:{bg:'linear-gradient(150deg,#FF8A8A 0%,#FF3B4C 55%,#DE1030 100%)',el:()=>B_(S_('kzA',-190,82,850,{r:32,sh:'#7a001a55'})+S_('kzB',530,226,400,{sh:'#7a001a80'}))},
'akbars-med':{bg:'linear-gradient(165deg,#0AA08F 0%,#22CDB3 55%,#A8F4E1 100%)',el:(W,H)=>W/H>1.2?B_(S_('akA',-190,82,850,{r:28,sh:'#004d4350'})+S_('ak1',530,150,400,{sh:'#004d4370'})):B_(S_('ak1',90,78,540,{sh:'#004d4350'}))},
mineserv:{bg:'linear-gradient(165deg,#3FBF4A 0%,#7FE05A 55%,#D8FFA6 100%)',el:(W,H)=>W/H>1.2?B_(S_('msA',-190,82,960,{r:28,sh:'#0d4a1350'})+S_('msB',494,142,440,{pad:14,sh:'#0d4a1370'})):B_(S_('msB',90,78,540,{pad:30,sh:'#0d4a1355'}))},
finalprice:{bg:'linear-gradient(165deg,#3B12A8 0%,#7A3BFF 55%,#FF9AC0 100%)',el:()=>B_(S_('fpA',-190,72,960,{r:30,cut:.004,sh:'#1a005a66'})+S_('fpB',90,218,840,{r:28,sh:'#1a005a88'}))},
};
window.make=(id,W,H,what)=>{const c=D[id],B=.08,u=Math.min(W,H)/720*(W/H>1.2?.96:1);document.body.style.cssText=`width:${W*(1+2*B)}px;height:${H*(1+2*B)}px;background:${what==='flat'?'none':'transparent'}`;document.body.innerHTML=`${what==='flat'?`<div style="position:absolute;left:${W*B}px;top:${H*B}px;width:${W}px;height:${H}px;background:${c.bg}"></div>`:''}<div style="position:absolute;left:${W*(.5+B)-360}px;top:${H*(.5+B)-360}px;width:720px;height:720px;transform:scale(${u})">${c.el(W,H,u)}</div>`;return Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode())]).then(()=>c.bg)};
window.IDS=Object.keys(D);window.BGS=Object.fromEntries(IDS.map(k=>[k,D[k].bg]));
