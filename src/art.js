'use strict';
const Art=(()=>{
const floor=Math.floor,round=Math.round,cos=Math.cos,sin=Math.sin,pi=Math.PI;
let c,seed=81,season=0;
function target(ctx){c=ctx;c.imageSmoothingEnabled=false}
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const ri=n=>floor(rand()*n),pick=a=>a[ri(a.length)];
function r(x,y,w,h,color){c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))}
function dot(x,y,color){r(x,y,1,1,color)}
function oval(x,y,a,b,col){
 for(let i=-b;i<=b;i++){let w=round(a*Math.sqrt(1-i*i/(b+.35)**2));r(x-w,y+i,2*w+1,1,col)}
}
function line(x,y,xx,yy,col,w=1){
 let count=Math.max(1,Math.ceil(Math.max(Math.abs(x-xx),Math.abs(y-yy))));
 for(let i=0;i<=count;i++)r(x+(xx-x)*i/count,y+(yy-y)*i/count,w,w,col)
}
function shadow(x,y,a,b){oval(x+2,y,a,b,'#21372f44');oval(x,y,a*.76,Math.max(1,b-1),'#252e2c48')}
function sprite(x,y,rows,palette,k=1,flip=false){
 rows.forEach((row,j)=>{for(let i=0;i<row.length;i++){let color=palette[row[i]];if(color){let a=x+(flip?row.length-1-i:i)*k,b=y+j*k;r(a,b,round(a+k)-round(a),round(b+k)-round(b),color)}}})
}
const pinePal=[['#183e38','#245143','#296449','#448050','#6c9e53','#a7bd5f'],['#163c3b','#1e5348','#216552','#34784c','#538f4a','#8cb653'],['#353f32','#504328','#7a5627','#ad6c2d','#ce9039','#f0b544'],['#28414b','#315964','#50818e','#7fa6aa','#b6d3d3','#f4f9e5']];
const oakPal=[['#2c5036','#3e6b39','#5a8a36','#7ba63d','#a5bf49','#d2da60'],['#244d39','#386535','#497d35','#669734','#8ab23e','#c7cd52'],['#763821','#944922','#bd5621','#da7326','#f69531','#ffca59'],['#3a515b','#627783','#7b96a5','#99b7c7','#c1d8df','#f4f6eb']];
function pine(x,y,h,p=pinePal[season]){
 let w=h*.25;
 r(x-1,y-h*.65,4,h*.66,'#463836');r(x,y-h*.6,1,h*.58,'#a0673a');
 for(let i=0;i<5;i++){
  let len=round(h*(.36-i*.026)),half=round(w*(1-i*.15)),top=round(y-h*.48-i*h*.13);
  for(let j=0;j<len;j++){
   let b=round(half*(j+1)/len),a=b+ri(2);
   r(x-a,top+j,a+b+1,1,p[0]);if(j<len-2)r(x-a,top+j,a+ri(b+1),1,p[1+i%2]);
   if(j<len*.82)r(x-a,top+j,a+ri(b*.5+1),1,p[2]);
   if(j<len*.72||season===3)r(x-a,top+j,Math.max(1,a*.6+ri(3)),1,p[season===3?5:3]);
   if(ri(3)===0||j%4===1){r(x-a-2,top+j+1,4,2,p[2]);r(x-a-1,top+j,3,1,p[4]);r(x+b-1,top+j+2,3,1,p[0])}
   if(ri(2))r(x-ri(a+1),top+j,2,1,p[p.length-2])
  }
 }
 r(x-1,y-h,2,h*.08,p[4]);dot(x-1,y-h,p[5])
}
function clump(x,y,a,b,p,l=0){
 let q=Math.min(3,l);
 oval(x,y,a,b,p[q]);
 for(let i=0;i<9;i++){
  let t=i*2*pi/9,dx=round(x+a*.8*cos(t)),dy=round(y+b*.77*sin(t));
  oval(dx,dy,Math.max(1,round(a*.44)),Math.max(1,round(b*.48)),p[q+(i>3?1:0)])
 }
 oval(x-1,y-1,a,b-1,p[q+1]);
 oval(x-2,y-b*.46,round(a*.85),round(b*.65),p[q+2]);
 for(let i=0;i<a*2;i++){
  let dx=ri(a*2)-a,dy=ri(b*2)-b;if(dx*dx/a/a+dy*dy/b/b>1)continue;
  r(x+dx-2,y+dy,2+ri(3),1+ri(2),p[dy>1?1+q:q+2+ri(2)]);
  if(dy<-b/2)r(x+dx-2,y+dy-1,2,1,p[q+3])
 }
}
function oak(x,y,h,p=oakPal[season]){
 let a=round(h*.26);
 line(x-2,y-3,x+1,y-h*.65,'#493b2a',5);line(x,y-3,x+1,y-h*.63,'#926137',2);
 line(x,y-4,x-4,y,'#4f3a27',2);line(x,y-3,x+5,y-1,'#573d25',2);
 line(x,y-h*.22,x-a,y-h*.51,'#694029',2);
 line(x,y-h*.25,x+a,y-h*.53,'#543926',3);
 for(let [u,v,b,l] of [[.72,.48,1,0],[-.64,.49,.83,0],[0,.52,.87,0],[.91,.67,.65,1],[-.92,.65,.81,1],[0,.78,1,1],[-.3,.87,.74,2]])
 clump(round(x+a*u),round(y-h*v),round(a*b),round(a*b*.71),p,l)
}
function stone(x,y,a=5){
 let b=round(a*.63);oval(x,y,a+1,b,'#515247');oval(x,y-1,a,b,'#787967');oval(x-1,y-2,a-1,Math.max(1,b-1),'#a3a496');r(x-a+1,y-b,a,2,'#d0cbb5');r(x+round(a*.6),y-b+2,1,b,'#6b6b61');
 if(season===3)oval(x-1,y-b,a-1,1,'#f5f7e7')
}
function logpile(x,y){
 shadow(x,y,10,3);
 for(let i=0;i<3;i++){let a=x-7+i*3,b=y-i*3;r(a,b-3,13,4,'#5a3524');r(a,b-2,12,1,'#a26635');r(a,b-3,11,1,'#bd8747');r(a-1,b-3,3,4,'#663a23');r(a,b-2,2,2,'#e4b660')}
}
function roof(x,y,w,h,hue=0){
 let straw=[['#553021','#784526','#99552a','#b77232','#d3903a','#eeac49','#f5c864','#ffe59a'],['#523025','#683526','#88472e','#a75531','#c47242','#db8550','#f4aa66','#ffce8c']][hue%2];
 let right=[];
 for(let j=0;j<=h;j++){
  let b=round((.11+.89*Math.pow(j/h,1.18))*w),dx=round((h-j)*.105);
  for(let i=-b;i<=b;i++){
   let side=i/b,edge=Math.abs(i)===b;
   let sh=side<-.70?4:side<-.06?5:side<.38?4:side<.72?3:2;
   if(j<3)sh++;if(j===h)sh-=2;
   let band=j===round(h*.54)+(Math.abs(i)<w*.3?1:0);
   let tone=band?1:edge?1:Math.max(0,Math.min(7,sh+(ri(4)===1?1:0)-(ri(4)===2?1:0)));
   dot(x+dx+i,y-h+j,straw[tone])
  }
  right.push(b)
 }
 for(let i=-w;i<=w;i+=2){
  let v=ri(3);r(x+i,y,2,v+1,'#64391f');r(x+i,y-1,1,v+1,straw[i>w*.5?2:4+ri(2)]);
  if(ri(2))line(x+i,y-2,x+i*.67,y-h*.32,straw[i>w*.3?4:6])
 }
 for(let i=-w;i<=w;i+=round(w*.68)){
  line(x+1,y-h+1,x+i*.49,y-h*.47,'#90612e');line(x+i*.49,y-h*.47,x+i,y,'#785124')
 }
 if(season===3){for(let i=0;i<h-3;i++){let b=right[i];r(x+1-b,y-h+i,b*2-1,1,i<h*.65?'#eef2e2':'#cbdbd9')}}
}
function hut(x,y,scale=1,hue=0,type='hut'){
 let w=round(20*scale),h=round(12*scale),a=round(w*.77),top=y-h,H=round(20*scale);
 shadow(x,y-1,w+2,5);
 r(x-a,top,a*2,h,'#492d21');r(x-a+1,top+2,a*1.36,h-3,'#a66a3b');
 for(let i=-a;i<a;i+=3){r(x+i,top,2,h-2,i<0?'#c99756':'#87512d');r(x+i,top+h-3,2,2,'#694126')}
 r(x-a+1,top,a*2-1,4,'#4e291d98');r(x-a,top+h-2,a*2,2,'#583627');
 r(x-6,top,11,h,'#301f1a');r(x-7,top,2,h,'#744623');r(x+4,top,2,h,'#c09059');r(x-6,y-2,10,2,'#33231a');
 r(x+8,top+5,4,4,'#452d1c');r(x+9,top+6,2,2,'#ffc872');
 line(x-a+3,y-1,x-a+3,top,'#664126',2);
 let pole=x+2;
 line(pole-4,top-H-4,pole+5,top-H+5,'#53311e',2);line(pole+4,top-H-4,pole-4,top-H+6,'#744524',2);
 roof(x,top,w,H,hue);
 r(pole-3,top-H+1,6,2,'#5d371d');r(pole-3,top-H+1,5,1,'#d2994f');
 if(type==='hut'&&hue%3===1){r(x-6,top+2,4,h*.52,'#b44324');r(x-6,top+3,4,1,'#f6b849')}
 if(type==='herb'){r(x-7,top+1,13,6,'#2a6352');r(x-2,top+1,3,6,'#f8efca');r(x-4,top+3,7,2,'#f8efca')}

 if(type==='shop'){stone(x+10,y,5);r(x-6,y-9,9,7,'#b9401d');r(x-4,y-5,5,3,'#ffd15b')}
}
function flame(x,y,f,size=1){
 let rows=[
 '      r      ','      rR     ','   r rRO     ','   rRrOOr r  ','   RROOOR R  ','  rROOYORRR  ','  RROOYYOORr ',' rROYYYYYORR ',' RROYYWWYYOR ',' ROYYWWWWYOR ','  ROYWWWYOR  ','   RROOORR   '];
 if(f%3===1){rows[0]='       r';rows[1]='      R';rows[2]='  r  rR   r';rows[3]='  r  RO  R'}
 if(f%3===2){rows[0]='';rows[1]='     r';rows[2]='     Rr';rows[3]='    ROR r'}
 sprite(x-6*size,y-12*size,rows,{r:'#b5341c',R:'#ec4c1f',O:'#ff881a',Y:'#ffce33',W:'#fff4ac'},size,!!(f%2))
}
function flag(x,y,f=0){
 r(x,y-29,2,29,'#5b3423');r(x,y-29,1,28,'#e6c887');r(x-1,y-29,4,3,'#704629');
 for(let i=0;i<15;i++){let j=y-25+round(Math.sin(f+i/3));r(x+2+i,j,1,i>9?17-i:10,'#822717');r(x+2+i,j,1,i>9?16-i:9,i<8?'#e45224':'#b9341c');dot(x+i+2,j,'#f69835')}
 line(x+4,y-19,x+7,y-23,'#ffe595');line(x+7,y-23,x+9,y-19,'#ffe595');r(x+5,y-19,5,1,'#ffe595')
}
function head(x,y,p){
 let hair=['#33251f','#513329','#342c2e','#753b25'][p.hair];
 sprite(x-4,y,[p.sex?' hhhhhh  ':'   hhhh  ',p.sex?'hhhhhhhh ':'  hhhhhh ',' hhhhhhh ',' hhccccc ',' hsssss  ',' hhskssk ',p.sex?'hhsssss  ':'  sssss  ',p.sex?'hhbssb   ':'  bssb   '],{h:hair,s:['#e1a367','#ffd193','#bc7b4d'][p.skin],b:'#7e4027',k:'#44271e',c:Sim.colors[p.color]})
}
function person(x,y,p,f=0,flip=false,child=false){
 let palette={h:['#33251f','#513329','#342c2e','#753b25'][p.hair],k:'#44271e',s:['#e1a367','#ffd193','#bc7b4d'][p.skin],b:'#7e4027',w:'#fff1ba',c:Sim.colors[p.color],p:'#402e26'};
 let rows=['   hhhh  ','  hhhhhh ',' hhhhhhh ',' hhccccc ',' hsssss  ',' hhskssk ','  sssss  ','  bssb   ',' cccwcc  ','kcccwcck ','sccwcccs ','sbbbbbb  ',' cccccc  ',f?'  pp  pp ':' pp  pp  ',f?'  kk   kk':' kk  kk  '];
 if(p.sex){rows[0]=' hhhhhh  ';rows[1]='hhhhhhhh ';rows[6]='hhsssss  ';rows[7]='hhbssb   ';rows[12]='cccccccc '}
 if(child)rows.splice(8,3);
 sprite(x-4,y-rows.length,rows,palette,1,flip)
}
function wrappedBaby(x,y,p,flip){
 sprite(x-3,y-10,['  kkk  ',' ksssk ',' kskss ',' wsssw ',' wcwww ',' cwccc ','  ccc  '],{k:'#44271e',s:['#e1a367','#ffd193','#bc7b4d'][p.skin],w:'#fff1ba',c:Sim.colors[p.color]},1,flip)
}
function portrait(p,size=3){
 const cv=document.createElement('canvas');cv.width=11;cv.height=11;let old=c;target(cv.getContext('2d'));r(0,0,18,18,'#334746');oval(5,6,5,5,'#536354');
 if(Sim.age(p)<1)wrappedBaby(5,12,p,false);else person(5,16,p);c=old;return cv.toDataURL()
}
function deer(x,y,f=0){
 shadow(x,y,10,2);
 for(let i of [-6,-3,4,6])line(x+i,y-7,x+i+(f?1:0),y,'#633a24');
 oval(x,y-8,8,4,'#94502c');oval(x-1,y-9,7,2,'#be733b');r(x-7,y-7,3,2,'#eed398');
 line(x+4,y-9,x+7,y-15,'#985229',4);r(x+7,y-16,5,5,'#c67b41');r(x+11,y-14,4,2,'#603321');dot(x+10,y-15,'#201a16');
 for(let i of [-4,-1,1,3])dot(x+i,y-9+i%2,'#ffe6a6');
 line(x+7,y-15,x+3,y-21,'#60351f');line(x+8,y-15,x+9,y-22,'#65401f');r(x+2,y-19,4,1,'#65401f');r(x+8,y-19,4,1,'#65401f')
}
const river=y=>round(213+96*Math.exp(-((y-77)**2)/1800)-44*Math.exp(-((y-142)**2)/860)+12*sin(y/12)-71*Math.exp(-((y-254)**2)/1750)-53*Math.exp(-((y-387)**2)/1800)+Math.max(0,y-360)*.25);
const width=y=>round(Math.max(3,(y-78)*.115+10+5*sin(y/16)));
const huts=[[303,158],[363,146],[424,158],[475,181],[501,224],[466,264],[402,287],[333,284],[281,253],[272,202]];
const bridges=()=>[river(235),235,round(width(235)*1.36)];
const locations={hut:[532,291],store:[313,331],herb:[551,212],field:[459,322],net:[202,187],shop:[540,162],well:[322,201],hall:[408,102],ditch:[446,344],wall:[264,309]};
function ground(t){
 seed=8441;season=Sim.season();
 let W=900,H=520,win=season===3,fall=season===2,gr=win?['#e4eddb','#dce6db','#d0ded7','#bccfca','#b5c8c1','#a3bdba']:fall?['#e9c968','#d9b254','#c9a04a','#b99a44','#ae893a','#a08034']:season===0?['#c1d75c','#b1cb53','#a6c34d','#94b648','#87ac44','#769d3f']:['#b8c94c','#a9c04a','#9eb847','#88ac40','#7ca340','#6a9336'];
 let sky=win?['#729bb8','#e4f2e9']:['#66b7d5','#ffebad'],grad=c.createLinearGradient(0,0,0,85);grad.addColorStop(0,sky[0]);grad.addColorStop(.68,win?'#c9dada':'#b6dfda');grad.addColorStop(1,sky[1]);r(0,0,W,105,grad);
 for(let i=0;i<34;i++){
  let x=ri(W),y=ri(51)+6;
  for(let j=0;j<7;j++){let a=x+ri(47),b=ri(8)+3;oval(a,y-b/2,b*2,b,'#fffae7a6')}
  r(x-10,y+2,68,2,'#fff9dcb3')
 }
 for(let layer=0;layer<3;layer++){
  let base=54+layer*13,ys=[0,0,0,0];
  for(let x=0;x<W;x++){
   let j=layer*76+x,y=round(base-sin(j/36)*9-cos(j/66)*12+sin(j/12)*3+sin(j/7)*2+sin(j/3)*1.25+ri(3));
   r(x,y,1,100-y,['#91b7bb','#709fa2','#568b8b'][layer]);
   if(ys[0]>y+1&&sin(j/23)>.38)r(x,y,1,round(3+2*sin(j/7))+ri(2),['#b2cdca','#91b5aa','#78a491'][layer]);
   if(layer===0&&y<40)r(x,y,1,40-y+ri(5),'#f2edce');ys.push(y);ys.shift()
  }
 }
 for(let i=0;i<3;i++)for(let x=0;x<W;x+=2){
  let y=86+i*6+round(4*sin(x/33+i*5)+3*cos(x/15)),h=ri(9)+2;
  let color=(win?['#89a8ad','#709198','#5a777c']:['#689980','#4f896a','#39755a'])[i];
  r(x,y-h,1,h+10,color);r(x-1,y-h*.64,3,h+10,color);r(x-2,y-h*.3,5,h+9,color)
 }
 for(let y=91;y<H;y++)for(let x=0;x<W;){
  let k=round(1.68+.77*sin(x*.06+y*.09)+.64*sin(x*.027-y*.16)+.55*cos(x*.21+y*.28)+.58*(rand()-.5));
  let len=2+ri(8);r(x,y,len,1,gr[Sim.clamp(k,0,5)]);x+=len
 }
 for(let i=0;i<5500;i++){let x=ri(W),y=ri(H-94)+94; r(x,y,3+ri(10),1,pick(gr));r(x+2,y-1,ri(4)+1,1,pick(gr))}
 function path(x,y,X,Y,size){
  let len=Math.hypot(x-X,y-Y);
  for(let j=0;j<len;j+=1.8){
   let i=j/len,a=round(x+(X-x)*i+sin(pi*i)*6),b=round(y+(Y-y)*i+sin(2*pi*i)*2);
   oval(a,b,size+ri(3),Math.ceil(size*.65)+ri(2),win?'#bebdab':'#c8b35a');
   oval(a,b,size,Math.ceil(size*.59),win?'#ccbea4':'#dfbd69');
   r(a+ri(size*2)-size,b+ri(size)-size/2,2+ri(3),1,win?'#ebdbc9':pick(['#f0cf7a','#c89e50','#e9c977']))
  }
 }
 for(let [x,y] of huts)path(365,223,x,y,4);
 for(let i=0;i<10;i++){let [x,y]=huts[i],[X,Y]=huts[(i+1)%10];path(x,y+6,X,Y+6,3)}
 for(let a of [[0,289,140,235,6],[140,235,368,222,7],[368,222,520,250,5],[498,251,656,193,5],[327,270,281,380,5],[281,380,308,520,5],[425,149,478,90,3],[452,259,468,331,3]])path(...a);
 for(let i=0;i<80;i++){
  let a=ri(30)-16,b=ri(20)-10;oval(365+a,224+b,8,5,win?'#c4b79e':pick(['#d6a654','#c5954d','#e4b65e','#dfb267']))
 }
 for(let y=80;y<H;y++){
  let a=river(y),b=width(y),c1='#286d7b',c2='#2d8c95',c3='#40acaf',c4='#64c6bb';
  for(let [extra,color] of [[8,'#6f9243'],[6,'#a6ab56'],[4,'#b18445'],[2,'#80573a'],[1,'#8cd5be'],[-1,c4],[-4,c3],[-8,c2],[-13,c1]]){
   let n=b+extra+ri(3);if(n>0)r(a-n,y,n*2,1,color)
  }
  for(let i=0;i<b/5;i++)r(a+ri(b*2)-b,y,1+ri(6),1,pick(['#8ce3ce80','#388f9870','#c4f7d17a','#d6f3d893']));
  if(y>96&&ri(3)===0){let v=a+(b+3)*(ri(2)?-1:1);stone(v,y,ri(4)+2)}
 }
 for(let i=0;i<9000;i++){
  let x=ri(W),y=94+ri(H-94),d=Math.abs(x-river(y))-width(y);if(d<3||Math.hypot(x-367,(y-224)*1.45)<36)continue;
  let green=win?'#92a392':fall?'#9d6e28':pick(['#709733','#689338','#7b9f36','#88a33b']),h=1+ri(d<10?6:3);
  r(x,y,1,h,green);r(x-2,y+1,1,h-1,green);r(x+2,y+2,1,h-2,green);
  if(ri(9)===0&&!win)r(x-1,y-1,2,2,pick(['#fff5a3','#fffcea','#f5bc29','#fffdf3','#fb8a45']))
 }
 let [cx,cy,bw]=bridges();
 for(let i=-bw;i<=bw;i++){
  let a=cx+i,y=cy-round(4*cos(i/bw*1.57));
  r(a,y-4,1,14,'#64402d');r(a,y-5,1,12,i%4===0?'#744423':i%4===1?'#f1bd73':'#b97b42');
  for(let z of [-10,3]){if(i%13===0){r(a-1,y+z-3,3,10,'#5b3724');r(a-1,y+z-4,3,2,'#eca75c')}r(a,y+z,1,2,'#6e4229');dot(a,y+z,'#d49048')}
 }
 let trees=[];
 for(let i=0;i<1300;i++){
  let x=ri(W),y=89+ri(425),d=Math.hypot((x-368)/1.23,(y-222)),bank=Math.abs(x-river(y))-width(y);
  let outside=d>165&&!(x>238&&x<554&&y<352&&y>114);
  if(!outside&&y>116||x>254&&x<495&&y>100&&y<146||bank<14||y<265&&y>220&&x<199)continue;
  if(y>154&&y<313&&x>55&&x<156&&ri(5))continue;
  let h=y<120?12+ri(17):y>335?34+ri(36):23+ri(34);
  if(y>315&&x>257&&x<512&&y<390)continue;
  trees.push([x,y,h,ri(3)===1])
 }
 trees.push([238,268,35,1],[223,274,26,0],[561,271,55,0],[518,122,30,0],[393,119,23,0]);
 for(let [x,y,h,o] of trees.sort((a,b)=>a[1]-b[1])){
  shadow(x,y,round(h*.4),round(h*.08));(o?oak:pine)(x,y,h)
 }
 for(let [x,y] of [[249,215],[300,132],[418,178],[509,272],[376,313],[313,255],[257,301],[120,218],[107,266],[220,157],[479,150],[505,169],[240,189],[278,147],[396,171],[538,248]]){
  shadow(x,y,9,3);clump(x,y-5,7,4,oakPal[season],1);
  for(let i=0;i<8;i++)r(x+ri(13)-6,y-6+ri(5),2,2,win?'#e7f6eb':ri(2)?'#c7341c':'#f85821')
 }
 for(let [x,y] of [[518,190],[562,300],[223,316],[111,182],[83,300],[320,120]]){
  for(let i=0;i<8;i++)stone(x+ri(27)-14,y+ri(12)-6,3+ri(7))
 }
 // Keep plants and boulders in place while their workers are away.
 for(let job of ['gather','herb'])for(let [i,[x,y]] of sites[job].entries())work.patch(x,y,i%2?-1:1,job);
 for(let [x,y] of sites.stone)stone(x,y,6);
 for(let i=0;i<huts.length;i++){let [x,y]=huts[i];hut(x,y,.84+(y-146)*.0014,i)}
 for(let [x,y] of [[253,249],[434,151],[494,262],[347,156],[314,281]])logpile(x,y);
 for(let [x,y] of [[293,210],[383,272],[445,200],[306,161]]){
  r(x,y-15,2,16,'#67402b');r(x+15,y-15,2,16,'#67402b');r(x-2,y-14,21,2,'#523020');
  for(let i=0;i<3;i++){let u=x+i*4+3;r(u,y-12,1,5,'#70442d');r(u-1,y-9,3,5,i%2?'#f5c488':'#b44824');dot(u,y-4,'#f8d595')}
 }
 for(let [k,n] of Object.entries(t.b))if(n)structure(k,n);
 for(let i=0;i<12;i++)stone(365+round(12*cos(i*pi/6)),225+round(6*sin(i*pi/6)),3);
 line(356,221,371,225,'#572e19',4);line(357,226,370,220,'#754527',3);
 logpile(390,236);
}
function structure(k,n){
 let [x,y]=locations[k];
 if(k==='store'){hut(x,y-7,1.05,0,k);work.store(x,y);return}
 if(k==='hut'){for(let i=0;i<Math.min(n,cabins.length);i++)hut(...cabins[i],1.14,1);return}
 if(k==='field'){
  for(let j=0;j<Math.min(8,n);j++){
   let a=x-28+(j%2)*53,b=y-6+floor(j/2)*22;
   r(a,b-14,50,20,'#704626');
   for(let i=0;i<4;i++){
    r(a,b-13+i*5,50,3,'#a66930');
    for(let u=0;u<10;u++)r(a+u*5,b-14+i*5,3,season===3?1:5,['#94b632','#bec947','#ffc740','#ecf2ed'][season])
   }
  }return
 }
 if(k==='wall'){for(let i=0;i<57;i++){let a=x+4*i,b=y+round(7*sin(i/17));if(i>9&&i<16)continue;r(a,b-10,3,12,'#80502a');r(a,b-10,1,11,'#df9f58');r(a,b-4,4,2,'#4e321e')}return}
 if(k==='well'){for(let i=0;i<8;i++)stone(x+6*cos(i*pi/4),y+3*sin(i*pi/4),3);oval(x,y-1,5,2,'#1f6372');return}
 if(k==='net'){r(x-6,y,35,5,'#754e2d');for(let i=0;i<11;i++)r(x-6+i*3,y-2,2,6,'#d6a258');
  for(let a of [x-6,x+9,x+25]){r(a,y-6,3,11,'#653e27');r(a,y-6,3,2,'#ffc076')}
  for(let j=0;j<4;j++){line(x-6+4*j,y-7,x+4*j,y-2,'#fff5b7');line(x-6+4*j,y-2,x+4*j,y-7,'#c3ddad')}return}
 if(k==='ditch'){r(x-28,y,118,3,'#378e92');return}
 hut(x,y,k==='hall'?1.26:1.04,1,k)
}
let back=document.createElement('canvas'),canvas,ctx,key='',camera={zoom:1,x:0,y:0},tr={x:0,y:0,s:1},points=[],panning=null;
back.width=900;back.height=520;
const treeCache=new Map(),work=createWorkArt({context:()=>c,stampTree,season:()=>season,r,dot,line,oval,shadow,sprite,stone,logpile,flame,person,head});
function stampTree(x,y,n,sway){
 let id=season*100+n,cv=treeCache.get(id);
 if(!cv){
  let old=c,prev=seed;
  cv=document.createElement('canvas');cv.width=72;cv.height=64;target(cv.getContext('2d'));seed=255+n;
  (n%2?pine:oak)(35,59,42+n%3*4);
  treeCache.set(id,cv);target(old);seed=prev
 }
 // Keep the roots planted as the crown sways after contact.
 if(!sway){c.drawImage(cv,x-35,y-59);return}
 for(let j=0;j<64;j+=4)c.drawImage(cv,0,j,72,4,x-35+round(sway*(1-j/60)),y-59+j,72,4)
}
const cabins=[[532,291],[375,343],[270,369],[569,325],[402,390],[334,392],[564,390]];
function address(k,i=0){
 if(k==='hut')return cabins[i%cabins.length];
 if(k==='field')return [459+(i%2)*53,322+floor(i/2)*22];
 return locations[k]
}
const woods=[[254,302,-1],[541,254,1],[255,180,1],[533,150,-1],[577,230,-1],[264,343,-1],[599,305,1],[593,161,1]];
const banks=[208,265,146,291,179,124,310,345,373,401,425,450];
const sites={hunt:[[74,267],[121,214],[517,127],[67,294]],stone:[[520,193],[553,300],[567,184],[320,125]],gather:[[300,185],[254,223],[413,186],[397,317],[495,159],[410,240],[324,174],[453,208],[309,272],[431,258]],herb:[[394,304],[512,275],[243,214],[415,173]],care:[[328,252],[426,268]],teach:[[340,237],[383,249]],learn:[[343,242],[381,242]],play:[[369,256],[344,197]]};
const motion=createVillageMotion({sim:Sim,river,width,huts,woods,banks,sites,address});
function closeups(){
 const list=[];
 const add=(k,name,x,y,follow)=>list.push({k,name,x,y,follow});
 let t=Sim.home();
 if(t.project){let [x,y]=address(t.project.k,t.b[t.project.k]);add('build',Sim.builds[t.project.k][0]+'工地',x,y-11)}
 if(t.ids.length)add('fire','营火',365,221);
 for(let k of ['wood','fish','stone','gather','farm','hunt','herb']){
  let a=points.find(a=>a.job===k&&a.working&&a.n===0)||points.find(a=>a.job===k&&a.working)||points.find(a=>a.job===k);
  if(a)add(k,Sim.jobs[k],a.x,a.y-9,a.p.id)
 }
 return list
}
function focus(k){
 const list=closeups(),i=list.findIndex(v=>v.k===camera.scene),scene=k?list.find(v=>v.k===k):list[i+1];
 if(!scene){zoom(0);return '营地全景'}
 const W=canvas.clientWidth,H=canvas.clientHeight,small=W<550,midX=small?358:344,midY=small?215:204;
 let z=small?3.2:2.8,s=tr.base*z;
 camera={zoom:z,x:(midX-scene.x)*s,y:(midY-scene.y)*s+(small?H*.08:0),scene:scene.k,follow:scene.follow};
 return scene.name
}

function follow(id){
 camera={zoom:2.8,x:0,y:0,follow:id}
}
function activity(id){
 const a=points.find(pt=>pt.p.id===id);
 if(!a||a.p!==Sim.get(id))return '';
 const role=a.job==='fire'?'添柴生火':Sim.jobs[a.job];
 return a.label?(a.label.includes(role)?a.label:role+' · '+a.label):role
}
function project(x,y){return {x:x*tr.s+tr.x,y:y*tr.s+tr.y}}
function draw(now,phase,selected,running=false){
 let W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H)return;
 let narrow=W<780,small=W<550,dpr=Math.min(2,devicePixelRatio);
 if(canvas.width!==round(W*dpr)||canvas.height!==round(H*dpr)){canvas.width=round(W*dpr);canvas.height=round(H*dpr)}
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=false;
 let t=Sim.home(),stamp=Sim.season()+Object.values(t.b).join(',');
 if(key!==stamp){target(back.getContext('2d'));ground(t);key=stamp}
 let ps=Sim.folk(t),twilight=phase<0?0:Math.pow(Math.max(0,cos((phase-.03)*2*pi)),2),night=twilight>.55;
 points=motion.frame(t,ps,night,now,running);
 // Keep infants with the adult who tended them. Unaccompanied infants stay at their hut.
 const nearby=new Map(points.map(point=>[point.p.id,point]));
 for(const child of points){
  if(Sim.age(child.p)>=1)continue;
  const adult=nearby.get(child.p.caredBy||child.p.carriedBy||child.p.parents[0]);
  if(!adult||!['care','rest'].includes(adult.p.job))continue;
  child.x=adult.x+5;child.y=adult.y+1
 }
 let who=camera.follow&&points.find(a=>a.p.id===camera.follow&&a.p.tribe===0&&a.p.death==null);
 if(camera.follow&&!who)zoom(0);
 let pane=!narrow&&document.body.classList.contains('panel')?Math.min(338,W*.295):0;
 let usable=W-pane,visH=small?H*.66:H;
 let s=Math.max(W/900,H/520,Math.min(usable/(small?343:523),visH/(small?294:384)))*camera.zoom;
 if(who){
  const look=who.working?(['hunt','fish'].includes(who.job)?15:6):0;
  const tx=who.x+who.dir*look,ty=who.y-8;
  const followRate=camera.time==null?1:1-Math.exp(-Math.max(0,now-camera.time)/145);
  camera.fx=(camera.fx??tx)*(1-followRate)+tx*followRate;
  camera.fy=(camera.fy??ty)*(1-followRate)+ty*followRate;
  camera.time=now;
  camera.x=((small?358:344)-camera.fx)*s;
  camera.y=((small?215:204)-camera.fy)*s+(small?H*.08:0)
 }
 let mx=Sim.clamp(usable*.5-(small?358:344)*s+camera.x,W-900*s,0);
 let my=Sim.clamp(visH*.52-(small?215:204)*s+camera.y,H-520*s,0);
 tr={s,x:mx,y:my,base:s/camera.zoom};
 const reset=document.getElementById('panorama');
 if(reset){
  reset.hidden=camera.zoom===1;
  let caption=who?who.p.name+' · '+activity(who.p.id)+'　返回全景':'返回全景';
  if(reset.textContent!==caption)reset.textContent=caption
 }
 const visible=(x,y,pad)=>x*s+mx>=-pad*s&&x*s+mx<=W+pad*s&&y*s+my>=-pad*s&&y*s+my<=H+pad*s;
 ctx.save();ctx.translate(round(mx),round(my));ctx.scale(s,s);ctx.drawImage(back,0,0);target(ctx);
 let f=floor(now/190);
 seed=19233;
 for(let i=0;i<194;i++){
  let y=100+(ri(388)+floor(now/(110+ri(110))))%388;
  if(Math.abs(y-235)>8)r(river(y)+(rand()-.5)*width(y)*1.66,y,2+ri(8),1,'#bcfff1a6')
 }
 // Schools move with the bends and disappear as the shallows are depleted.
 for(let i=0;i<Math.ceil(t.land.fish/9);i++){
  let y=131+i*18+6*sin(now/1260+i*3.7);
  if(Math.abs(y-235)<10)continue;
  let x=river(y)+.46*width(y)*sin(now/1890+i*4);
  let d=cos(now/1890+i*4)>0?1:-1;
  r(x-2,y,6,2,'#164c5a88');r(x-1,y,3,1,'#5fb6ac');
  r(x-4*d,y+(f+i)%2,2,2,'#23566399');dot(x+2*d,y,'#a2debe')
 }
 if(t.land.game>15){
  for(let [i,x,y] of [[0,111,267],[1,85,214],[2,551,127],[3,104,294]]){
   if(i>1&&!points.some(a=>a.job==='hunt'&&a.n===i))continue;
   let u=(now/3400+i*.26)%1,hop=Math.max(0,sin((u-.65)*pi*4))*(u>.65?1:0);
   deer(x+round(sin(now/1970+i)*4),y-round(4*hop),hop>0?f%2:0)
  }
 }
 if(t.project){
  let {k,work:amount}=t.project;
  work.site(...address(k,t.b[k]),k,amount/Sim.builds[k][4],now)
 }
 for(let [x,y] of huts.slice(0,9).filter((a,i)=>i%3!==1))for(let i=0;i<5;i++){
  let d=(now/160+i*7+x)%35;ctx.globalAlpha=(1-d/35)*.5;
  r(x+d/4+sin(d*.3)*2+1,y-31-d,2+floor(d/6),2+floor(d/7),'#fff9cf')
 }
 ctx.globalAlpha=1;
 flag(385,213,f*.6);
 for(let a of points)if(a.working&&sites[a.job]?.[a.n]){
  const [x,y]=sites[a.job][a.n];
  if(a.job==='stone'&&Math.hypot(a.x+14*a.dir-x,a.y-y)>4)stone(a.x+16*a.dir,a.y,6);
  if(['gather','herb'].includes(a.job)&&Math.hypot(a.x-x,a.y-y)>4)work.patch(a.x,a.y,a.dir,a.job)
 }
 for(let [n,[x,y]] of woods.entries()){
  if(!visible(x,y,64))continue;
  let a=points.find(a=>a.job==='wood'&&a.n===n&&a.working);
  work.tree(x,y,n,a?.beat??now,a?.p,a?.dir)
 }
 for(let a of points.sort((a,b)=>a.y-b.y)){
  const {x,y,p}=a;
  if(!visible(x,y,66))continue;
  if(Sim.age(p)<1)wrappedBaby(x,y,p,a.dir<0);
  else work.render(a,a.beat);
  if(p.sick){r(x-2,y-20,5,2,'#d53b21');r(x,y-22,1,6,'#d53b21')}
  if(p.id===selected||Sim.w.pinned.includes(p.id)){
   for(let i=0;i<4;i++)r(x-3+i,y-24+i,7-i*2,1,p.id===selected?'#fffbc8':'#ffd242')
  }
 }
 for(let i=0;i<5;i++){
  let x=410+((now/102+i*14)%230),y=42+sin(x/23+i)*5+i%2*6;
  let wing=(f+i)%3===0?1:-2;line(x-3,y+wing,x,y,'#404c49');line(x,y,x+3,y+wing,'#404c49')
 }
 if(twilight>0){ctx.globalAlpha=.53*twilight;r(0,0,900,520,'#0d1846');ctx.globalAlpha=1;
  for(let [x,y] of huts){ctx.globalAlpha=twilight;r(x+9,y-6,2,2,'#ffdb6b');ctx.globalAlpha=1}
 }
 let attendant=points.find(a=>a.job==='fire'&&a.working);
 work.camp(now,twilight,t.wood>0&&ps.length>0,attendant?.beat);
 if([2,4,5].includes(Sim.w.weather)){
  let rain=Sim.w.weather===2;r(0,0,900,520,rain?'#1c375c39':'#e6fcfe21');
  for(let i=0;i<800;i++){let y=(ri(520)+now/(rain?5:37))%520,x=(ri(930)-y*(rain?.14:.08));if(rain)line(x,y,x-1,y+4,'#c9eeff88');else r(x+sin(y/8),y,2,2,'#fffdebe0')}
 }
 ctx.restore();
 let pin=document.querySelector('#pin'),pos=project(365,194);
 pin.style.left=pos.x+'px';pin.style.top=pos.y+'px';pin.hidden=!Sim.w.event||pos.y<0;
}
function hit(e){
 let bounds=canvas.getBoundingClientRect(),x=(e.clientX-bounds.x-tr.x)/tr.s,y=(e.clientY-bounds.y-tr.y)/tr.s;
 let best=11,p;
 for(let a of points){let d=Math.hypot(x-a.x,y-a.y+7);if(d<best){p=a.p;best=d}}
 if(p)return ['person',p.id,p.name+' · '+Sim.families.ageText(p)+' · '+activity(p.id)];
 if(Math.hypot(x-365,y-219)<22)return ['fire',0,'篝火议事'];
 for(let i=0;i<10;i++){let [a,b]=huts[i];if(Math.abs(a-x)<18&&y<b+2&&y>b-34)return ['house',i,'查看居住家庭']}
 let t=Sim.home();
 for(let k of Object.keys(locations)){
  let n=Math.min(t.b[k]+(t.project?.k===k?1:0),k==='hut'?cabins.length:k==='field'?8:1);
  for(let j=0;j<n;j++){
   let [a,b]=address(k,j);
   if(Math.abs(a-x)<22&&y<b+5&&y>b-34)return ['build',k,Sim.builds[k][0]]
  }
 }
 if(y>87&&Math.abs(x-river(y))<width(y))return ['nature',0,'青溪 · 鱼群 '+round(Sim.home().land.fish)+'%'];
 if(y>90)return ['nature',0,'河谷资源'];
 return null
}
function init(el,fn){
 canvas=el;ctx=el.getContext('2d');let tip=document.querySelector('#tip');
 el.onpointerdown=e=>{panning=[e.clientX,e.clientY,camera.x,camera.y,hit(e)];el.setPointerCapture(e.pointerId);tip.hidden=true};
 el.onpointermove=e=>{
  if(panning){if(Math.hypot(e.clientX-panning[0],e.clientY-panning[1])>5)camera.follow=0;camera.x=panning[2]+e.clientX-panning[0];camera.y=panning[3]+e.clientY-panning[1];return}
  let a=hit(e);el.style.cursor=a&&a[0]!=='nature'?'pointer':'grab';
  tip.hidden=!a||a[2]==='河谷资源';if(!tip.hidden){tip.textContent=a[2];tip.style.left=Math.min(innerWidth-186,e.clientX+10)+'px';tip.style.top=(e.clientY-42)+'px'}
 };
 el.onpointerleave=()=>tip.hidden=true;
 // Keep the person the player touched, even if they have walked on by pointer-up.
 el.onpointerup=e=>{
  const press=panning;panning=null;
  if(press&&press[4]&&Math.hypot(press[0]-e.clientX,press[1]-e.clientY)<6)fn(...press[4])
 };
 el.onpointercancel=()=>panning=null;
 el.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.12:1/1.12,e.offsetX,e.offsetY)};
}
function zoom(k,x,y){
 if(!k){camera={zoom:1,x:0,y:0};return}
 let z=Sim.clamp(camera.zoom*k,1,3.2);
 let mid=project(canvas.clientWidth<550?358:344,canvas.clientWidth<550?215:204);
 if(x!=null){camera.x+=(mid.x-x)*(z/camera.zoom-1);camera.y+=(mid.y-y)*(z/camera.zoom-1)}
 camera.zoom=z;if(z===1)zoom(0);
}
return {draw,init,zoom,focus,follow,activity,portrait,flame,r,oval,target,sprite,person,hut,pine,oak,logpile,stone,flag}
})();
