'use strict';
// Routes and gestures are local to this view. Watching never advances a day,
// consumes supplies or draws from the simulation's random stream.
function createVillageMotion({sim,river,width,huts,woods,banks,sites,address}){
 const {floor,round,abs,hypot}=Math;
 const piles=[[253,253],[434,155],[494,266],[347,160],[314,285],[390,240]];
 const racks=[[300,214],[390,276],[451,204],[313,166]];
 const fireside=[[338,222],[347,241],[368,246],[396,222],[381,202],[348,204]];
 const periods={wood:1670,stone:1500,fish:5100,herb:2820,gather:2820,build:995,farm:1670,hunt:3940,fire:5200};
 const residents=new Map();
 let village,last,terrain,paths,activeFire,evening=false;
 // A 5-pixel walking grid. Routes cross the water only on the bridge.
 // Rebuild when the layout changes and smooth out steps between corners.
 function navigation(t){
  const size=5,cols=134,rows=100,N=cols*rows,free=new Uint8Array(N);
  const X=i=>(i%cols)*size,Y=i=>floor(i/cols)*size;
  const id=(x,y)=>round(y/size)*cols+round(x/size);
  for(let y=95;y<=475;y+=size){
   const mid=river(y),margin=width(y)+3;
   for(let x=35;x<=645;x+=size)if(abs(x-mid)>margin||y===235||t.b.net&&y===185&&x>=200)free[id(x,y)]=1
  }
  function block(x,y,w,h){
   for(let j=Math.ceil((y-h)/size)*size;j<=y;j+=size)
    for(let i=Math.ceil((x-w)/size)*size;i<=x+w;i+=size)free[id(i,j)]=0
  }
  // The roof is baked into the scenery. Route behind its peak or across the
  // front of the doorstep so feet never appear to walk over the thatch.
  function house(x,y,scale,stilts=0){
   block(x,y,19*scale,15*scale+stilts);
   for(let j=0;j<4;j++)block(x+1,y-stilts-(13+j*5)*scale,(20-4*j)*scale,6*scale)
  }
  for(let [x,y] of huts)house(x,y,.84+(y-146)*.0014);
  for(let k of ['hut','store','hall','herb','shop'])for(let n=0;n<Math.min(7,t.b[k]);n++)
   house(...address(k,n),k==='hut'?1.14:k==='hall'?1.26:1.05,k==='store'?7:0);
  for(let [x,y] of woods)block(x,y,3,5);
  block(365,229,12,11);
  function nearest(x,y){
   let i=id(x,y);if(free[i])return i;
   let best,score=Infinity;
   for(let d=1;d<=30;d++){
    for(let j=-d;j<=d;j++)for(let k of [-d,d])for(let n of [i+j*cols+k,i+k*cols+j]){
     if(!free[n])continue;
     const cost=(x-X(n))**2+(y-Y(n))**2;
     if(cost<score){best=n;score=cost}
    }
    if(best!==undefined)return best
   }
   return id(345,240)
  }
  const stand=(x,y)=>{
   if(free[id(x,y)]&&(abs(x-river(y))>=width(y)+2||abs(y-235)<4||t.b.net&&y===187&&x>=200))return [x,y];
   let n=nearest(x,y);return [X(n),Y(n)]
  };
  function clear(x,y,a,b){
   const n=Math.ceil(hypot(x-a,y-b)/2);
   for(let j=1;j<n;j++)if(!free[id(x+(a-x)*j/n,y+(b-y)*j/n)])return false;
   return true
  }
  const cost=new Float32Array(N),prev=new Int32Array(N),score=new Float32Array(N),closed=new Uint8Array(N);
  function route(x,y,tx,ty){
   const goal=stand(tx,ty);[tx,ty]=goal;
   if(clear(x,y,tx,ty))return [goal];
   let start=nearest(x,y),end=id(tx,ty),open=[start];
   cost.fill(Infinity);closed.fill(0);cost[start]=0;score[start]=0;
   while(open.length){
    let j=0;
    for(let i=1;i<open.length;i++)if(score[open[i]]<score[open[j]])j=i;
    const cur=open[j];open[j]=open[open.length-1];open.pop();
    if(cur===end)break;
    closed[cur]=1;
    for(let step of [1,-1,cols,-cols,cols-1,cols+1,1-cols,-cols-1]){
     let next=cur+step;
     if(!free[next]||closed[next])continue;
     let diagonal=abs(step)!==1&&abs(step)!==cols;
     if(diagonal&&(!free[cur+Math.sign(step)*cols]||!free[next-Math.sign(step)*cols]))continue;
     const value=cost[cur]+(diagonal?1.4143:1);
     if(value>=cost[next])continue;
     if(cost[next]===Infinity)open.push(next);
     prev[next]=cur;cost[next]=value;
     score[next]=value+hypot(X(next)-tx,Y(next)-ty)/size
    }
   }
   if(cost[end]===Infinity)return [[x,y]];
   let chain=[goal],result=[];
   for(let n=end;n!==start;n=prev[n])chain.push([X(n),Y(n)]);
   for(let i=chain.length-1;i>=0;){
    let j=i;while(j>0&&clear(x,y,...chain[j-1]))j--;
    result.push(chain[j]);[x,y]=chain[j];i=j-1
   }
   return result
  }
  return {route,stand}
 }
 function roll(a){
  a.seed=(Math.imul(a.seed,1664525)+1013904223)>>>0;
  return a.seed/4294967296
 }
 function near(a,options){
  return options.reduce((best,v)=>hypot(a.x-v[0],a.y-v[1])<hypot(a.x-best[0],a.y-best[1])?v:best)
 }
 function home(a){
  const [x,y]=a.home;
  return [x+(a.p.sex?8:-8)+round(roll(a)*6-3),y+5+floor(roll(a)*5)]
 }
 function send(a,target,stage,label,cargo=''){
  // Leave space at shared delivery points, particularly in an established village.
  if(stage==='give'||stage==='fetch'){
   const [x,y]=target;
   queue: for(let row=0;row<4;row++)for(let offset of [0,-8,8,-14,14,-21,21]){
    const spot=paths.stand(x+offset,y+(offset?4:0)+row*8);
    let busy=false;
    for(let other of residents.values()){
     if(other===a||other.stage!==stage)continue;
     const [u,v]=other.route.at(-1)||[other.x,other.y];
     if(hypot(spot[0]-u,spot[1]-v)<6){busy=true;break}
    }
    if(!busy){target=spot;break queue}
   }
  }
  a.route=paths.route(a.x,a.y,...target);
  a.stage=stage;a.label=label;a.cargo=cargo;a.elapsed=0;
  const length=a.route.reduce((d,v,i)=>d+hypot(v[0]-(i?a.route[i-1][0]:a.x),v[1]-(i?a.route[i-1][1]:a.y)),0);
  const pace=(31+13*a.p.drive+roll(a)*7)*(cargo ? .86 : 1)*(a.job==='play'?1.32:1);
  a.pace=Math.max(pace,Math.min(94,length/3.1));
  if(length<1)arrive(a)
 }
 function arrive(a){
  a.route=[];a.elapsed=0;a.dir=a.facing;
  if(a.stage==='out'){
   a.stage='work';a.label='';a.cargo='';
   const beats=['wood','stone','farm'].includes(a.job)?2+floor(roll(a)*2):a.job==='build'?3+floor(roll(a)*2):1;
   a.duration=periods[a.job]?periods[a.job]*beats:1500+roll(a)*2300
  }else{
   a.duration=400+roll(a)*370;
   if(a.stage==='give')a.label='放下'+({wood:'木料',stone:'石料',fish:'鱼篓',herb:'药篓',gather:'果篮',farm:'谷穗'}[a.cargo]||'收获')
  }
 }
 function places(job,t){
  if(job==='wood')return woods.map(([x,y,d],n)=>[x-16*d,y+1,d,n]);
  if(job==='fish')return banks.map((y,n)=>t.b.net&&y===179?[219,187,-1,n]:[river(y)+width(y)+5,y,-1,n]);
  if(job==='fire')return [[349,227,1,0]];
  if(job==='build'){
   let [x,y]=address(t.project.k,t.b[t.project.k]);
   return [[x-28,y+2,1,0],[x+28,y+2,-1,1],[x-12,y+6,1,2],[x+16,y+13,-1,3]]
  }
  if(job==='farm'){
   let options=[];
   for(let i=0;i<Math.max(1,t.b.field);i++){
    const [x,y]=address('field',i);
    // Each plot can support six farmers. Keep both rows clear of the huts.
    for(let j=0;j<6;j++)options.push([x-20+j%3*17,y-(j<3?11:0),j%3===2?-1:1,i*6+j])
   }
   return options
  }
  const opts=sites[job]||[];
  return opts.map((_,n)=>{
   let i=job==='gather'?(n+opts.length-2)%opts.length:n,[x,y]=opts[i],d=job==='hunt'?(i===1?-1:1):i%2?-1:1;
   return [x-(job==='stone'?d*14:0),y,d,i]
  })
 }
 function choose(a,job,t,opening){
  if(job==='rest'||job==='infant'){
   const stay=job==='infant'||a.p.sick||a.p.health<45||sim.families.recovering(a.p);
   const spot=fireside[floor(roll(a)*fireside.length)];
   const dest=stay||!a.atHome?home(a):[spot[0]+round(roll(a)*18-9),spot[1]+round(roll(a)*10-5)];
   a.atHome=stay||!a.atHome;
   return [...dest,dest[0]<365?1:-1,0]
  }
  if(job==='care'&&a.p.caringFor){
   let patient=residents.get(a.p.caringFor);
   if(patient)return [...home(patient),a.p.sex?1:-1,0]
  }
  if(job==='play'||job==='learn'||job==='teach'||job==='care'){
   let dest=job==='play'?fireside[floor(roll(a)*fireside.length)]:sites[job][floor(roll(a)*sites[job].length)];
   if(t.b.hall&&['teach','learn'].includes(job)&&roll(a)<.55)dest=[408,114];
   return [dest[0]+floor(roll(a)*23)-11,dest[1]+floor(roll(a)*12),a.p.sex?-1:1,0]
  }
  let options=places(job,t),best,minimum=Infinity;
  const used=new Map(),reserved=[];
  for(let other of residents.values())if(other!==a&&other.job===job&&['work','out'].includes(other.stage)){
   used.set(other.n,(used.get(other.n)||0)+1);
   reserved.push(other.route.at(-1)||[other.x,other.y])
  }
  // Extend the bank when the usual fishing spots fill up. Keep a place
  // reserved even while its angler is still on the way there.
  if(job==='fish'&&reserved.length>=banks.length-1){
   for(let [i,y] of [112,135,162,197,220,253,278,321,334,359,387,413,438,463].entries())
    options.push([river(y)+width(y)+5,y,-1,banks.length+i])
  }
  for(let v of options){
   let [x,y,,n]=v;
   const range=hypot(a.x-x,a.y-y);
   const repeat=a.job===job&&a.n===n;
   const rating=(used.get(n)||0)*900+(opening?options.indexOf(v):range+roll(a)*95+(repeat?(job==='hunt'?600:112):0));
   if(rating<minimum){minimum=rating;best=v}
  }
  let [x,y,d,n]=best;
  if(used.has(n)){
   const count=used.get(n);
   if(job==='wood'){d=-d;x=woods[n][0]-d*16}
   else if(job==='fish'){
    for(let dy of [6,-6,12,-12,18,-18]){
     const sy=y+dy,sx=river(sy)+width(sy)+6;
     if(sy<100||sy>470||abs(sy-235)<10||reserved.some(([u,v])=>hypot(sx-u,sy-v)<5))continue;
     x=sx;y=sy;break
    }
   }
   else{x+=round(roll(a)*14-7);y+=count*8}
  }
  return [x,y,d,n]
 }
 function dispatch(a,t,night,opening=false){
  const p=a.p;
  let job=p.job;
  if(job==='build'&&!t.project)job='rest';
  if(!activeFire&&a.stage!=='break'&&t.wood>0&&sim.age(p)>=16&&!p.sick&&!p.caringFor&&!p.carrying&&!sim.families.recovering(p)&&(!p.gest||p.gest-sim.w.day>16)&&['rest','gather','herb'].includes(job)){
   activeFire=p.id;job='fire'
  }else if(night&&job!=='infant')job='rest';
  let [x,y,d,n]=choose(a,job,t,opening);
  if(job==='farm'&&a.stage==='work'&&a.job===job&&hypot(x-a.x,y-a.y)<3){
   // At full capacity leave the row free while inspecting the edge of the field.
   send(a,[x<483?425:537,y+4],'break','去田埂查看');return
  }
  a.facing=d;a.n=n;a.job=job;a.project=job==='build'?t.project:null;a.night=night;a.day=sim.w.day;
  if(opening){
   [a.x,a.y]=paths.stand(x,y);a.stage='out';arrive(a);
   // Start midway through different gestures so departures are spread out.
   a.elapsed=Math.min(a.duration-660,a.duration*(.04+.9*roll(a)));
   if(job==='fire')a.elapsed=0;
  }else send(a,[x,y],'out',({wood:'去林间伐木',fish:'沿岸找鱼',hunt:'追踪猎物',stone:'去采石',build:'去工地',farm:'去田里',play:'跑去玩耍',care:'去照料家人',fire:'去照看火堆',rest:a.atHome?'回家休息':'去火边歇脚'})[job]||'去'+sim.jobs[job])
 }
 function finish(a,t,night){
  const p=a.p,job=a.job;
  if(a.stage==='fetch'){
   send(a,a.site,'out',job==='fire'?'抱柴回火堆':'往工地运木料','wood');
   return
  }
  if(a.stage==='work'&&job==='fire'){
   if(++a.fires%2===1&&t.wood>0){
    a.site=[a.x,a.y];send(a,[386,241],'fetch','去柴堆取柴');return
   }
   activeFire=null;a.job='rest';a.atHome=true;
   send(a,home(a),'break','回家歇脚');return
  }
  if(a.stage!=='work'||night!==a.night){dispatch(a,t,night);return}
  if(job==='build'&&a.project===t.project&&p.job==='build'&&(a.n>1||roll(a)<.32)){
   a.site=[a.x,a.y];send(a,near(a,piles),'fetch','去取木料');return
  }
  if(job==='wood'){
   let dest=near(a,piles);
   if(t.project&&roll(a)<.65){let [x,y]=address(t.project.k,t.b[t.project.k]);dest=[x-15,y+10]}
   send(a,dest,'give',t.project&&!piles.includes(dest)?'往工地运木料':'往柴堆送木料','wood');return
  }
  if(job==='stone'){
   let dest=t.project?address(t.project.k,t.b[t.project.k]):t.b.shop?address('shop'):near(a,piles);
   send(a,[dest[0]+9,dest[1]+8],'give','运送石料','stone');return
  }
  if(['gather','herb','fish','farm'].includes(job)&&!(job==='fish'&&roll(a)<.32)){
   let own=job==='herb'?!t.b.herb:p.keep>p.give||roll(a)<.22;
   let dest=job==='herb'?(t.b.herb?[551,220]:home(a)):own?home(a):t.b.store?[313,339]:near(a,racks);
   const item={gather:'野果',fish:'鱼获',herb:'草药',farm:'谷穗'}[job];
   if(job==='farm'&&sim.season()!==2){dispatch(a,t,night);return}
   send(a,dest,'give',own?'把'+item+'带回家':'送回'+item,job);return
  }
  dispatch(a,t,night)
 }
 function walk(a,dt){
  let left=a.pace*dt/1000;
  while(a.route.length&&left>0){
   const [x,y]=a.route[0],dx=x-a.x,dy=y-a.y,d=hypot(dx,dy);
   if(abs(dx)>.3)a.dir=dx<0?-1:1;
   if(d<=left){a.x=x;a.y=y;left-=d;a.route.shift()}
   else{a.x+=dx*left/d;a.y+=dy*left/d;left=0}
  }
  if(!a.route.length)arrive(a)
 }
 function frame(t,ps,night,now,running){
  const fresh=t!==village;
  if(fresh){village=t;residents.clear();last=now;activeFire=null;evening=night;terrain=null}
  const dt=Math.min(125,Math.max(0,now-last));last=now;
  const stamp=Object.values(t.b).join(',');
  if(stamp!==terrain){
   paths=navigation(t);terrain=stamp;
   for(let a of residents.values())if(a.route.length)a.route=paths.route(a.x,a.y,...a.route[a.route.length-1])
  }
  const homes=new Map(Object.keys(t.houses).map((h,i)=>[+h,huts[i%huts.length]]));
  const living=new Set(ps.map(p=>p.id));
  for(let id of residents.keys())if(!living.has(id))residents.delete(id);
  if(!living.has(activeFire)||!t.wood)activeFire=null;
  for(let p of ps){
   if(!residents.has(p.id)){
    const [x,y]=homes.get(p.h)||huts[0];
    residents.set(p.id,{p,x,y:y+6,fires:0,seed:(sim.w.initial^Math.imul(p.id,2654435761))>>>0})
   }
   const a=residents.get(p.id);a.home=homes.get(p.h)||huts[0];
   if(!a.stage)dispatch(a,t,night,fresh);
   if(evening!==night)a.change=now+roll(a)*1400;
   const projectEnded=a.project&&a.project!==t.project;
   const joining=t.project&&p.job==='build'&&a.job!=='build'&&!night;
   const sync=!running&&a.day!==sim.w.day&&a.job!==p.job&&a.stage!=='break';
   if(projectEnded||joining||sync||a.job==='fire'&&activeFire!==p.id||a.night!==night&&now>=a.change){
    if(activeFire===p.id)activeFire=null;
    dispatch(a,t,night)
   }
   if(a.job==='infant'&&p.job!=='infant')dispatch(a,t,night);
   if(a.job==='infant'&&a.stage==='work')continue;
   if(a.route.length)walk(a,dt);
   else if((a.elapsed+=dt)>=a.duration)finish(a,t,night)
  }
  evening=night;
  return ps.map(p=>{
   let a=residents.get(p.id),moving=a.route.length>0,working=!moving&&a.stage==='work';
   const beat=working&&periods[a.job]?a.elapsed-(a.job==='fire'?0:p.id*417):now;
   return {p,x:round(a.x),y:round(a.y),job:a.job,n:a.n,dir:a.dir,moving,working,beat,label:a.label,cargo:a.cargo,drop:!moving&&a.stage==='give'?round(a.elapsed/a.duration*6):0}
  })
 }
 return {frame}
}
if(typeof module!=='undefined'&&module.exports)module.exports=createVillageMotion;
