'use strict';
// All coordinates are in the valley's pixel grid. Only the renderer owns this clock.
function createWorkArt({context,stampTree,season,r,dot,line,oval,shadow,sprite,stone,logpile,flame,person,head}){
 const {floor,round,sin,cos,PI}=Math,clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>clamp(v)**2*(3-2*clamp(v));
 const bark='#502d20',wood='#a15b30',honey='#f4bc6b',cream='#fff2b6',dark='#30252a',iron='#4b5260',steel='#a9b9bd',light='#ecffed';
 const skin=p=>['#e1a367','#ffd193','#bc7b4d'][p.skin],clock=(now,p,len)=>((now+p.id*417)%len)/len;
 const fireCycle=now=>now%5200/5200;
 function beam(x,y,X,Y,w=3){
  line(x,y,X,Y,bark,w);line(x,y,X,Y,wood,w-1);line(x,y,X,Y,'#e9ae5a')
 }
 function timber(x,y){
  r(x,y,16,4,bark);r(x+1,y,14,2,wood);r(x+1,y,13,1,honey);
  for(let j of [3,11])r(x+j,y,1,4,'#663722');
  r(x+14,y,3,4,bark);r(x+14,y+1,2,2,honey)
 }
 function basket(x,y,crop=false){
  sprite(x-5,y-8,['  ddddd  ',' dyyyyyd ','ddhhhhydd',' dybybyd ',' dbhyhyd ',' dbybybd ','  ddddd  '],{d:bark,b:wood,y:honey,h:'#c4833d'});
  if(crop)for(let j=-3;j<=3;j+=2){line(x,y-6,x+j,y-10+j%3,honey);r(x+j,y-11+j%3,2,3,j<0?'#ffdb58':'#fcc033')}
 }
 function store(x,y){
  shadow(x,y,25,5);
  for(let j of [-15,-7,7,15]){beam(x+j,y-10,x+j,y,3);r(x+j-2,y-5,7,2,bark);r(x+j-1,y-5,5,1,honey)}
  beam(x-20,y-7,x+18,y-7);
  for(let j of [-5,3])beam(x+j,y-9,x+j-3,y+3,2);
  for(let i=0;i<4;i++)beam(x-5-i,y-7+i*3,x+4-i,y-7+i*3,2);
  basket(x+12,y-6,true);basket(x+23,y+2,true);basket(x+15,y+4,true);
  r(x-14,y-17,7,10,'#903320');r(x-13,y-16,5,7,'#cf5725');
  line(x-11,y-10,x-11,y-15,cream);dot(x-10,y-13,cream);dot(x-12,y-14,cream)
 }
 function site(x,y,k,q,now){
  const flat=['field','wall','well','ditch','net'].includes(k);
  shadow(x,y,24,5);
  for(let i=-16;i<=16;i+=8)stone(x+i,y,3);
  beam(x-17,y-4,x+15,y-4);
  for(let j of [-16,14]){
   beam(x+j,y-4,x+j,y-7-floor(clamp(q*3)*10));
   r(x+j,y-7,3,2,honey)
  }
  if(flat){
   if(k==='field'||k==='ditch')for(let i=0;i<q*5;i++){r(x-24,y-17+i*4,47,4,'#815029');r(x-23,y-17+i*4,45,1,'#d59247')}
   if(k==='wall'||k==='net')for(let i=0;i<q*9;i++)beam(x-17+i*4,y-12,x-17+i*4,y,3);
   if(k==='well')for(let i=0;i<q*8;i++)stone(x+6*cos(i*PI/4),y-3+3*sin(i*PI/4),3)
  }else{
   if(q>.17)beam(x-14,y-4,x+14,y-15,2);
   if(q>.31){
    beam(x-19,y-17,x+17,y-17);
    for(let j=0;j<Math.min(9,floor((q-.3)*29));j++)beam(x-12+3*j,y-15,x-12+3*j,y-6,3)
   }
   if(q>.45)for(let j of [-19,17])beam(x+j,y-17,x,y-33);
   if(q>.58)for(let j of [-10,9])beam(x+j,y-17,x,y-33,2);
   if(q>.65)for(let i=0;i<clamp((q-.65)/.35)*17;i++){
    const w=21-i;r(x-w,y-i-16,w*2,2,bark);r(x-w+1,y-i-16,w*2-2,1,i%5?'#ce832e':'#935226');
    for(let j=0;j<w;j+=3)r(x-w+j,y-i-16,2,2,i%4?'#f2af3e':'#ffd270')
   }
   if(q>.28){
    for(let j of [6,12])beam(x+j,y+2,x+j+5,y-19,2);
    for(let j=0;j<6;j++)beam(x+6+j,y-j*3.5,x+12+j,y-j*3.5,2)
   }
  }
  logpile(x-11,y+9);stone(x+16,y+7,4);
  let b=y-(flat?26:42);
  r(x-18,b,37,5,'#262621');r(x-17,b+1,35,3,'#704022');r(x-17,b+1,Math.max(1,35*q),3,'#ec912f');r(x-17,b+1,Math.max(1,35*q),1,cream);
  r(x-16,y-20,1,9,bark);r(x-16,y-22,7,4,'#c33f20');r(x-14,y-21+round(sin(now*.006)),6,2,'#ff9845')
 }
 function scatter(x,y,u,colors,n=7,range=11){
  if(u<0||u>=1)return;
  for(let i=0;i<n;i++){
   let dx=((i*13)%9-4)/4*range,dy=9+(i*5)%11;
   let a=x+dx*u,b=y+u*(u*(dy+5)-dy*1.5);
   r(a,b,i%3?2:1,i%3?1:2,colors[i%colors.length])
  }
 }
 // The head is the same sprite used on the resident's card. Hands, sleeves,
 // shoulders and stance follow the working end of the tool.
 function body(p,lean,bend,hx,hy,two=true){
  const coat=Sim.colors[p.color],hand=skin(p),dx=round(lean),dy=round(bend),j=dy>2?1:0;
  line(-2,-4+j,-4,-1,dark,2);line(1,-4+j,3,-1,dark,2);
  r(-4,0,3,1,bark);r(3,0,3,1,bark);
  line(2+dx,-7+dy,two?hx+1:4,two?hy:-4,bark,2);
  line(-2,-5+j,-2+dx,-9+dy,coat,5);r(-3,-4+j,7,2,coat);r(-3,-5+j,7,1,'#82421c');
  r(dx,-8+dy,2,2,cream);head(dx,-15+dy,p);
  let ax=round((dx-2+hx)/2)-1,ay=round((-7+dy+hy)/2)+2;
  line(dx-2,-7+dy,ax,ay,bark,3);line(dx-2,-7+dy,ax,ay,coat,2);
  line(ax,ay,hx,hy,'#512d21',2);line(ax,ay,hx,hy,hand);
  r(hx-1,hy-1,3,3,bark);r(hx,hy-1,2,2,hand)
 }
 const swing=(now,p,job)=>clock(now,p,job==='build'?995:job==='stone'?1500:1670);
 function strike(p,job,now){
  const u=swing(now,p,job),woodcut=job==='wood',pick=job==='stone',farm=job==='farm';
  const lift=ease(u/.37),blow=ease((u-.39)/.17),back=ease((u-.67)/.33),force=blow-back;
  let a=-.45-1.95*lift+(woodcut?2.44:farm?3.05:2.70)*blow-(woodcut?.49:farm?1.10:.75)*back;
  let up=lift-blow,hx=5-4*up+force,hy=-8-5*up+(farm?3:1)*force;
  let reach=job==='build'?6:8,X=hx+reach*cos(a),Y=hy+reach*sin(a);
  body(p,force*2-up,force*(farm?4:2),hx,hy);
  if(u>.425&&u<.61){
   for(let i=0;i<7;i++){let d=a-i*.16; r(hx+cos(d)*(reach+2),hy+sin(d)*(reach+2),2,1,'#fff9ca96')}
  }
  beam(hx-3*cos(a),hy-3*sin(a),X,Y,2);
  let tx=-sin(a),ty=cos(a),w=pick?5:2;
  line(X-w*tx-1,Y-w*ty-1,X+w*tx-1,Y+w*ty-1,dark,3);
  line(X-w*tx,Y-w*ty,X+w*tx,Y+w*ty,steel,2);
  if(woodcut||farm){
   line(X+2*tx,Y+2*ty,X+3*tx+2*cos(a),Y+3*ty+2*sin(a),iron,2);
   line(X+cos(a)*2,Y+sin(a)*2,X+3*tx+2*cos(a),Y+3*ty+2*sin(a),light)
  }else if(!pick){r(X-2,Y-3,5,5,bark);r(X-2,Y-3,5,2,honey)}
  r(hx,hy-1,2,2,skin(p));
  let hit=(u-.55)/.39;
  if(hit>=0&&hit<.16){r(X-3,Y,7,1,cream);r(X,Y-3,1,7,light)}
  scatter(woodcut?15:13,farm?-1:-5,hit,pick?[light,'#aeb1a0','#797669']:farm?['#b07533','#f9dc65']:[honey,cream,'#a36129'],8,10);
 }
 function tree(x,y,n,now,p,side){
  let u=p?swing(now,p,'wood')-.55:-1;
  let wobble=u>=0&&u<.29?round(2.5*sin(u*45)*(1-u/.29)):0;
  shadow(x,y,13,3);stampTree(x,y,n,wobble);
  r(x-2,y-7,4,2,bark);r(x-2,y-6,3,1,honey);
  if(p){
   // A hit frees bark and, every third swing, a branch that tumbles to the ground.
   const v=clock(now,p,5010)*3-.55;
   if(v>0&&v<.85){
    let t=clamp(v*1.65),dx=side*(6+t*7),dy=-24+24*t*t;
    let ax=6*cos(t*5),ay=5*sin(t*5),bx=x+dx,by=y+dy;
    line(bx-ax,by-ay,bx+ax,by+ay,bark,2);line(bx-ax,by-ay,bx+ax,by+ay,honey);
    r(bx+ax-2,by+ay-1,4,3,['#a8be38','#769539','#ff9d2b','#e3edef'][season()]);
    scatter(x+side*13,y,(v-.58)*4,[honey,cream,'#876239'],5,8)
   }
   for(let i=0;i<4;i++)r(x+side*(3+i*2),y+i%2,2,1,i%2?honey:'#df983b')
  }
  if(u>=0&&u<.45)for(let j=0;j<4;j++){
   let a=u/.45;r(x+(j*7%11)-6+sin(a*7+j)*4,y-25+a*24-j*2,2,2,['#dcdb4b','#a9cb42','#ffbf40','#f9ffff'][season()])
  }
 }
 function fishing(p,now){
  const u=clock(now,p,5100),cast=ease(u/.15),pull=ease((u-.58)/.17),reset=ease((u-.87)/.13);
  const up=1-cast+pull,lean=cast-pull,hx=4+2*lean,hy=-9+2*lean-up*2;
  const a=-2.02+1.8*cast-1.10*pull-.70*reset,X=hx+18*cos(a),Y=hy+18*sin(a);
  const bite=u>.44&&u<.59?sin(u*140)*1.8:0;
  let fx=1+29*cast-20*pull-8*reset,fy=-18+18*cast-15*pull-3*reset-12*sin(PI*cast)-7*sin(PI*pull)+bite;
  const land=ease((u-.78)/.14);
  if(u>.60){fx+=2*sin(u*42)+7*sin(PI*pull);fy+=sin(u*50)-5*sin(PI*pull)}
  if(u>.78){fx=fx*(1-land)-land*6;fy=fy*(1-land)-11*land-9*sin(PI*land)}
  body(p,lean-up,lean,hx,hy);
  beam(hx-2*cos(a),hy-2*sin(a),hx+8*cos(a),hy+8*sin(a),2);
  let mid=(X+hx)*.5,my=(Y+hy)*.5-2-2*pull;
  line(mid,my,X,Y,bark);line(X,Y,fx,fy,'#fffde0d9');
  if(u>.14&&u<.60){
   r(fx-1,fy-2,3,2,'#c1351d');r(fx,fy-4,1,2,cream);
   let d=2+floor(u*22)%6;line(fx-d,2,fx+d,2,'#a3eadb');dot(fx+d,1,light)
  }
  for(let start of [.13,.57]){
   let v=(u-start)/.19;if(v<0||v>=1)continue;
   for(let j of [-1,1]){r(30+j*(3+v*8),0,3,1,light);r(29+j*(2+v*6),2,3,1,'#93eff2')}
   scatter(30,0,v,[light,'#9cebe2','#bdfaff'],8)
  }
  if(u>.59&&u<.92&&Sim.home().land.fish>1){
   let f=round(sin(u*96)*2);sprite(fx-2,fy,['  d  ',' dtwd ','dtwwd',' twwd','  tt ','  d  '],{d:'#204352',t:'#53b6ba',w:light});
   r(fx,fy+1,1,1,dark);line(fx,fy+5,fx+f-2,fy+7,'#f48637',2);line(fx,fy+5,fx+f+1,fy+7,'#e8662b',2)
  }
  basket(-6,2);if(u>.918&&Sim.home().land.fish>1){r(-8,-6,5,1,'#91d7db');r(-8,-7,2,2,'#f99d48')}
 }
 function feed(p,now){
  let u=fireCycle(now),reach=ease((u-.16)/.23)-ease((u-.5)/.18),kneel=ease((u-.03)/.18)-ease((u-.57)/.23);
  let hx=3+5*reach,hy=-8+5*kneel;
  body(p,3*reach,4*kneel,hx,hy);
  if(u<.45||u>.91)beam(hx-2,hy+1,hx+7,hy-3,3);
  else if(u<.51){let a=round((u-.45)*130);beam(hx-2+a,hy+1,hx+7+a,hy-3+a/3,3)}
  else if(u<.66){beam(hx,hy,14,-4,2);r(hx,hy,2,1,cream)}
 }
 function camp(now,twilight,lit,beat){
  const tending=beat!=null,u=fireCycle(beat??now),v=tending?.36+.64*(ease((u-.425)/.1)+1-ease(u/.34)):1;
  const power=lit?v+.05*sin(now/80):.09;
  const c=context(),size=round(16+power*(17+twilight*38)),glow=c.createRadialGradient(365,221,2,365,221,size);
  glow.addColorStop(0,lit?'#ffe664c7':'#f2621344');glow.addColorStop(.46,'#ff8d212e');glow.addColorStop(1,'#f9a22400');
  r(365-size,221-size,2*size,2*size,glow);
  r(360,222,10,2,'#d94822');r(361,222,8,1,'#ffab26');
  if(!lit)return;
  flame(365,226,floor(now/127),1.52*power);
  if(tending)scatter(363,221,(u-.41)/.15,['#fffcd1','#ffb62a','#f86111'],12,14);
  for(let i=0;i<8;i++){
   let a=((i*5+now/68)%37)/37,x=364+sin(i*2+a*6)*6+a*3;
   if(a<.7)r(x,221-a*36*power,1,2,i%2?'#fff292':'#ed6420');
   c.globalAlpha=.36*(1-a);r(362+a*14+sin(a*7+i)*2,213-a*42,3+a*5,3+a*4,'#fff7e0')
  }
  c.globalAlpha=1;
  for(let j of [371,381]){line(j-2,228,j,213,bark,2);line(j+3,228,j,213,wood,2)}
  beam(368,213,384,213,2);
  let cx=376+round(sin(now/370));line(376,214,cx,218,bark);line(cx,216,cx-3,219,iron);line(cx,216,cx+3,219,iron);
  oval(cx,221,4,3,dark);r(cx-4,219,9,2,iron);r(cx-3,219,7,1,honey);r(cx-3,221,2,2,'#798692');
  for(let i=0;i<3;i++){let v=(i*.33+now/2160)%1;r(cx+sin(v*8+i)*2,218-v*12,2,2,'#fffde5b3')}
 }
 function patch(x,y,dir,job){
  let c=context();c.save();c.translate(x,y);c.scale(dir,1);
  let herb=job==='herb',color=herb?'#e7ef86':'#db4323';
  for(let j=0;j<5;j++){
   let x=8+j,y=-4-(j*7)%5;line(10,0,x,y,'#276136',2);r(x,y,3,2,j%2?'#88bb3b':'#57933a');r(x,y-1,2,2,color)
  }
  c.restore()
 }
 function pick(p,job,now){
  let u=clock(now,p,2820),reach=ease(u/.29)-ease((u-.4)/.27),deposit=ease((u-.67)/.23)-ease((u-.9)/.1);
  let hx=4+4*reach-9*deposit,hy=-8+5*reach+2*deposit-4*sin(PI*reach);
  let color=job==='herb'?'#e7ef86':'#db4323';
  body(p,reach*3-deposit,reach*4,hx,hy,false);
  basket(-6,1);r(-8,-6,5,2,color);
  if(u>.37&&u<.89){r(hx,hy-2,3,3,color);dot(hx+1,hy-2,cream)}
 }
 function hunting(p,now){
  let u=clock(now,p,3940),aim=ease(u/.4)-ease((u-.61)/.32),shove=ease((u-.45)/.045)-ease((u-.5)/.27);
  let hx=5+aim*2,hy=-5-4*aim;
  body(p,2*shove,2-aim,hx,hy);
  line(hx-2,hy-8,hx+2,hy-4,wood,2);line(hx+2,hy-4,hx+2,hy+4,bark,2);line(hx+2,hy+4,hx-2,hy+8,wood,2);
  for(let j of [-1,1])line(hx-2,hy+j*8,hx-2-6*aim*(1-shove),hy,cream);
  if(u<.65){let a=hx-2-6*aim+Math.max(0,u-.47)*235;line(a,hy,a+14,hy,bark);r(a+12,hy-1,3,3,iron);r(a,hy-1,2,3,cream)}
 }
 function render(a,now){
  let {job,x,y,p,dir,moving,cargo,working}=a,c=context(),age=Sim.age(p);
  const step=floor((now+p.id*61)/148)%2;
  shadow(x,y,5,1);
  if(!working||age<13||!['wood','stone','build','fire','fish','gather','herb','hunt','farm'].includes(job)){
   let play=job==='play',bob=play?Math.max(0,round(4*sin(now/219+p.id))):moving?step:round(.6*sin(now/600+p.id));
   person(x,y-bob,p,moving||play?step:0,dir<0,age<13);
   if(cargo==='wood'){
    const h=y-12-bob+(a.drop||0);
    for(let j of [-1,1]){line(x+j*3,y-6,x+j*5,h+2,skin(p),2);r(x+j*5,h+2,2,2,bark)}
    timber(x-8,h);r(x-5,h+2,2,2,skin(p));r(x+5,h+2,2,2,skin(p))
   }
   if(cargo&&cargo!=='wood'){
    const X=x+dir*5,Y=y-2-bob+a.drop*.55;
    line(x+dir*2,y-7-bob,X,Y-5,skin(p),2);
    basket(X,Y,cargo==='farm');
    if(cargo==='fish'){
     r(X-3,Y-7,6,2,'#48b7c1');r(X-2,Y-6,4,1,light);dot(X+2,Y-7,dark);
     r(X-4,Y-8,2,3,'#f78b38')
    }else if(cargo==='stone'){
     stone(X,Y-6,3)
    }else if(cargo!=='farm'){
     for(let j=-3;j<3;j+=2)r(X+j,Y-8+Math.abs(j)%3,2,2,cargo==='herb'?'#87b842':'#de4123');
     r(X-1,Y-9,2,2,'#e1ed72')
    }
   }
   if(play&&!moving&&age>=2){
    let t=now*.004+p.id,a=x+9*cos(t*.6),b=y-15+4*sin(t);
    r(a,b,1,3,bark);r(a-1-step,b-step,2,2,'#ffca28');r(a+1,b-step,2,2,'#ffed87')
   }
   if(job==='teach'||job==='learn'){r(x+3,y-5,6,4,bark);r(x+4,y-5,4,3,honey);r(x+6,y-7-bob,1,4,cream)}
   if(job==='care'&&!moving){line(x+2,y-6,x+5,y-6+bob,bark,2);r(x+4,y-6+bob,2,2,skin(p))}
   return
  }
  c.save();c.translate(x,y);c.scale(dir,1);
  if(job==='fish')fishing(p,now);
  else if(job==='gather'||job==='herb')pick(p,job,now);
  else if(job==='hunt')hunting(p,now);
  else if(job==='fire')feed(p,now);
  else strike(p,job,now);
  c.restore()
 }
 return {render,tree,camp,site,store,patch}
}
