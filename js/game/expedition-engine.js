/* Aoi Kingdom — Shared 2D battle engine (Versus + Capital raids)
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ---------- shared 2D battle engine (Versus + Capital raids) ---------- */
function expRng(seed){
  var s=(seed>>>0)||123456789;
  return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296;};
}
function expDist(a,b){var dx=a.x-b.x,dy=a.y-b.y;return Math.sqrt(dx*dx+dy*dy);}
function segPointDist(px,py,x1,y1,x2,y2){
  var dx=x2-x1,dy=y2-y1,len2=dx*dx+dy*dy||1;
  var t=Math.max(0,Math.min(1,((px-x1)*dx+(py-y1)*dy)/len2));
  var cx=x1+t*dx,cy=y1+t*dy;
  return Math.sqrt((px-cx)*(px-cx)+(py-cy)*(py-cy));
}
function makeEnemyBase(kind,level,seed,gearTier){
  var rng=expRng(seed),buildings=[],uid=1;
  function add(type,name,icon,color,x,y,hp,opts){
    opts=opts||{};
    var b={uid:uid++,type:type,name:name,icon:icon,color:color,x:x,y:y,
      hp:hp,maxHp:hp,r:opts.r||3.4,dps:opts.dps||0,range:opts.range||0,
      rate:opts.rate||1,air:!!opts.air,airOnly:!!opts.airOnly,splash:opts.splash||0,
      chain:opts.chain||0,burst:opts.burst||0,shells:opts.shells||0,minRange:opts.minRange||0,
      wall:!!opts.wall,hall:!!opts.hall,defense:!!opts.defense,resource:!!opts.resource,
      cool:rng()*0.5,dead:false,target:null};
    buildings.push(b);return b;
  }
  var hpMul=(1+0.36*(level-1))*(kind==="capital"?2.15:0.88),
    dpsMul=(1+0.27*(level-1))*(kind==="capital"?1.65:0.88);
  var hallName=kind==="capital"?"District Hall":"Builder Hall";
  add("hall",hallName,kind==="capital"?"🏰":"🏛️","#9b6fe0",50,35,2400*hpMul,{r:4.6,hall:true});
  var defs=[
    ["cannon","Cannon","💣","#8a94a8",38,24,95,17,0.8,{}],
    ["archer","Archer Tower","🏹","#ffb35c",62,24,72,19,0.5,{air:true}],
    ["archer","Archer Tower","🏹","#ffb35c",38,46,72,19,0.5,{air:true}],
    ["cannon","Cannon","💣","#8a94a8",62,46,95,17,0.8,{}],
    ["mortar","Mortar","🌸","#ff9ad2",50,22,105,26,2.4,{splash:4.4,minRange:8}],
    ["airDef","Sky Defense","🎯","#7cc6f5",50,48,150,20,0.9,{air:true,airOnly:true}],
    ["crusher","Crystal Crusher","🪨","#b8a8d8",43,35,190,6.5,2.2,{splash:4.8}],
    ["tesla","Crystal Tesla","⚡","#ffe97a",57,35,125,18,0.7,{air:true,chain:2}]
  ];
  var defCount=Math.min(defs.length,3+Math.ceil(level*0.8)+(kind==="capital"?1:0));
  for(var i=0;i<defCount;i++){
    var d=defs[i],opts=d[9],name=d[1],dps=d[6],range=d[7],rate=d[8];
    if(gearTier>=1&&d[0]==="cannon"&&i===0){name="Double Cannon";dps=150;range=13.5;rate=0.45;}
    if(gearTier>=2&&d[0]==="archer"&&i===1){name="Burst Archer Tower";dps=118;rate=1.5;opts={air:true,burst:3};}
    if(gearTier>=3&&d[0]==="mortar"){name="Multi Mortar";dps=135;opts={splash:5.4,minRange:8,shells:3};}
    add(d[0],name,d[2],d[3],d[4]+(rng()*4-2),d[5]+(rng()*4-2),950*hpMul,
      {dps:dps*dpsMul,range:range,rate:rate,air:opts.air,airOnly:opts.airOnly,
       splash:opts.splash,chain:opts.chain,burst:opts.burst,shells:opts.shells,
       minRange:opts.minRange,defense:true});
  }
  var fillers=[["goldStorage","Gold Storage","🟡","#ffd76e",30,30],
    ["elixirStorage","Elixir Storage","🧪","#ff6fb5",70,30],
    ["barracks","Barracks","⚔️","#ff8a5c",30,42],
    ["camp","Army Camp","⛺","#2ee6a8",70,42],
    ["mine","Gold Mine","⛏️","#ffc21c",42,56],
    ["collector","Elixir Collector","🩷","#ff8fd0",58,56],
    ["lab","Star Lab","🔬","#7ce8ff",42,14],
    ["clock","Clock Tower","⏰","#c39aff",58,14]];
  var fillCount=Math.min(fillers.length,4+level);
  for(var f=0;f<fillCount;f++){
    var fl=fillers[f];
    add(fl[0],fl[1],fl[2],fl[3],fl[4],fl[5],780*hpMul,
      {resource:fl[0].indexOf("Storage")>0||fl[0]==="mine"||fl[0]==="collector"});
  }
  /* wall ring */
  var wallHp=(430+130*level)*hpMul;
  for(var wx=24;wx<=76;wx+=4){
    add("wall","Wall","🧱","#c9b8a8",wx,10,wallHp,{r:2.1,wall:true});
    add("wall","Wall","🧱","#c9b8a8",wx,60,wallHp,{r:2.1,wall:true});
  }
  for(var wy=14;wy<=56;wy+=4){
    add("wall","Wall","🧱","#c9b8a8",24,wy,wallHp,{r:2.1,wall:true});
    add("wall","Wall","🧱","#c9b8a8",76,wy,wallHp,{r:2.1,wall:true});
  }
  return buildings;
}
function createExpeditionBattle(cfg){
  return {kind:cfg.kind,title:cfg.title,subtitle:cfg.subtitle||"",
    buildings:makeEnemyBase(cfg.kind,cfg.level,cfg.seed,cfg.gearTier||0),
    units:[],tracers:[],cards:cfg.cards,selected:cfg.cards.length?cfg.cards[0].id:null,
    time:cfg.time||90,maxTime:cfg.time||90,over:false,result:null,
    rng:expRng(cfg.seed^0x9e3779b9),cfg:cfg,deployed:0,heroAbilityUsed:{},
    totalBuildings:0,destroyed:0,hallDown:false};
}
function battleDestruction(B){
  var total=0,dead=0;
  B.buildings.forEach(function(b){if(!b.wall){total++;if(b.dead)dead++;}});
  B.totalBuildings=total;B.destroyed=dead;
  return total?dead/total:0;
}
function battleStarsOf(B){
  var pct=battleDestruction(B);
  return (pct>=0.5?1:0)+(B.hallDown?1:0)+(pct>=0.999?1:0);
}
function spawnExpUnit(B,def,x,y,opts){
  opts=opts||{};
  var lv=opts.level||1,scale=1+0.18*(lv-1);
  var u={id:B.units.length+1,kind:opts.kind||def.name,def:def,x:x,y:y,
    hp:def.hp*scale*(opts.hpMul||1),maxHp:def.hp*scale*(opts.hpMul||1),
    dps:def.dps*scale*(opts.dpsMul||1),speed:def.speed,range:def.range,
    flying:!!def.flying,pref:def.pref||"",special:def.special||"",
    hero:!!opts.hero,heroKind:opts.heroKind||null,level:lv,
    cool:0,target:null,dead:false,age:0,invis:def.special==="invis"?(B.kind==="capital"?6:4):0,
    rage:def.special==="rage"?3:0,summonT:2.2,dropT:2.6,glide:def.special==="glider"?3.5:0,
    infernoT:0,infernoTarget:null,powerHit:def.special==="power",cartDown:false,
    skeleton:!!opts.skeleton,bat:!!opts.bat};
  B.units.push(u);
  return u;
}
function deployExpCard(B,cardId,x,y){
  if(B.over)return null;
  var card=B.cards.filter(function(c){return c.id===cardId;})[0];
  if(!card||card.left<=0)return null;
  if(card.def.spell){
    if(x<18||x>82||y<6||y>64)return null;
    card.left--;B.deployed++;
    for(var i=0;i<7;i++){
      var ang=B.rng()*Math.PI*2,rad=2+B.rng()*4;
      spawnExpUnit(B,{name:"Petal Skeleton",icon:"💀",color:"#a8e6a1",hp:260,dps:52,speed:6.8,range:2.1},
        x+Math.cos(ang)*rad,y+Math.sin(ang)*rad,{kind:"petalSkeleton",skeleton:true,level:card.level});
    }
    B.tracers.push({x1:x,y1:y-8,x2:x,y2:y,color:"#a8e6a1",t:0.5,big:true});
    return card;
  }
  var inside=x>20&&x<80&&y>7&&y<63;
  if(inside&&!card.def.flying)return null;
  if(inside&&card.def.flying&&(x>28&&x<72&&y>14&&y<56))return null;
  card.left--;B.deployed++;
  if(typeof card.onDeploy==="function")card.onDeploy();
  spawnExpUnit(B,card.def,x,y,{kind:card.kind,level:card.level,hero:card.hero,heroKind:card.heroKind});
  return card;
}
function pickExpTarget(B,u){
  var alive=B.buildings.filter(function(b){return !b.dead;});
  if(!alive.length)return null;
  var pool=alive.filter(function(b){return !b.wall;});
  if(u.pref==="defense"){
    var defs=pool.filter(function(b){return b.defense;});
    if(defs.length)pool=defs;
  }else if(u.pref==="resource"){
    var res=pool.filter(function(b){return b.resource;});
    if(res.length)pool=res;
  }else if(u.pref==="wall"){
    var walls=alive.filter(function(b){return b.wall;});
    if(walls.length&&u.special==="ram"||walls.length&&u.special==="bomber")pool=walls;
    else if(walls.length&&B.rng()<0.7)pool=walls;
  }
  pool.sort(function(a,b){return expDist(u,a)-expDist(u,b);});
  var target=pool[0];
  if(!u.flying&&u.glide<=0&&target&&!target.wall){
    var blocking=alive.filter(function(b){
      return b.wall&&segPointDist(b.x,b.y,u.x,u.y,target.x,target.y)<2.4&&
        expDist(u,b)<expDist(u,target)-1;
    });
    if(blocking.length){
      blocking.sort(function(a,b){return expDist(u,a)-expDist(u,b);});
      return blocking[0];
    }
  }
  return target;
}
function damageExpBuilding(B,b,dmg,u){
  if(!b||b.dead)return;
  b.hp-=dmg;
  if(b.hp<=0){
    b.hp=0;b.dead=true;
    if(b.hall)B.hallDown=true;
    B.tracers.push({x1:b.x,y1:b.y-4,x2:b.x,y2:b.y,color:"#ffd76e",t:0.45,big:true});
  }
}
function damageExpUnit(B,u,dmg){
  if(!u||u.dead)return;
  u.hp-=dmg;
  if(u.hp<=0){
    u.hp=0;
    if(u.special==="cart"&&!u.cartDown){
      u.cartDown=true;u.hp=u.maxHp*0.45;u.speed=0;u.dps*=0.85;
      B.tracers.push({x1:u.x,y1:u.y-4,x2:u.x,y2:u.y,color:"#ffb35c",t:0.4,big:true});
      return;
    }
    u.dead=true;
  }
}
function stepExpeditionBattle(B,dt){
  if(B.over)return;
  B.time-=dt;
  B.tracers=B.tracers.filter(function(t){t.t-=dt;return t.t>0;});
  /* units */
  B.units.forEach(function(u){
    if(u.dead)return;
    u.age+=dt;
    if(u.invis>0)u.invis-=dt;
    if(u.rage>0)u.rage-=dt;
    if(u.glide>0)u.glide-=dt;
    if(u.special==="witch"){
      u.summonT-=dt;
      if(u.summonT<=0){u.summonT=3.4;
        spawnExpUnit(B,{name:"Moon Bat",icon:"🦇",color:"#c39aff",hp:150,dps:38,speed:8.4,range:2,flying:true},
          u.x+2,u.y-2,{kind:"moonBat",bat:true,level:u.level});}
    }
    if(u.special==="dropship"||u.special==="fortress"){
      u.dropT-=dt;
      if(u.dropT<=0){u.dropT=u.special==="fortress"?4.2:3.2;
        spawnExpUnit(B,u.special==="fortress"?
          {name:"Sky Glider",icon:"🪂",color:"#ffd76e",hp:420,dps:70,speed:7.4,range:2.2,pref:"defense"}:
          {name:"Petal Skeleton",icon:"💀",color:"#a8e6a1",hp:240,dps:48,speed:6.8,range:2.1},
          u.x,u.y+2,{kind:"spawn",skeleton:true,level:u.level});}
    }
    if(!u.target||u.target.dead)u.target=pickExpTarget(B,u);
    if(!u.target)return;
    var d=expDist(u,u.target),reach=u.range+u.target.r;
    if(d>reach){
      var sp=u.speed*(u.rage>0?1.45:1);
      u.x+=(u.target.x-u.x)/d*sp*dt;
      u.y+=(u.target.y-u.y)/d*sp*dt;
      u.infernoT=0;u.infernoTarget=null;
    }else{
      var dps=u.dps*(u.rage>0?1.8:1);
      if(u.special==="enrage"){
        var nearAir=B.units.some(function(o){
          return o!==u&&!o.dead&&o.flying&&expDist(u,o)<16;});
        if(!nearAir)dps*=1.7;
      }
      if(u.special==="inferno"){
        if(u.infernoTarget!==u.target){u.infernoTarget=u.target;u.infernoT=0;}
        u.infernoT+=dt;dps*=Math.min(4.2,0.55+u.infernoT*0.85);
      }
      if(u.powerHit){dps*=3.2;u.powerHit=false;}
      var dmg=dps*dt;
      if(u.target.wall&&(u.special==="bomber"))dmg*=12;
      if(u.target.wall&&u.special==="ram")dmg*=10;
      damageExpBuilding(B,u.target,dmg,u);
      if(u.special==="splash"||u.special==="bomber"){
        B.buildings.forEach(function(b){
          if(b!==u.target&&!b.dead&&expDist(b,u.target)<5)
            damageExpBuilding(B,b,dps*dt*0.55,u);
        });
      }
      if(u.special==="chain"||u.special==="chain3"){
        var jumps=u.special==="chain3"?2:1,from=u.target,hit={};
        hit[from.uid]=1;
        for(var j=0;j<jumps;j++){
          var near=B.buildings.filter(function(b){
            return !b.dead&&!b.wall&&!hit[b.uid]&&expDist(b,from)<13;})
            .sort(function(a,b){return expDist(a,from)-expDist(b,from);})[0];
          if(!near)break;
          hit[near.uid]=1;
          damageExpBuilding(B,near,dps*dt*0.6,u);
          if(B.rng()<0.25)B.tracers.push({x1:from.x,y1:from.y,x2:near.x,y2:near.y,color:"#c39aff",t:0.16});
          from=near;
        }
      }
      if(B.rng()<dt*2.2)
        B.tracers.push({x1:u.x,y1:u.y,x2:u.target.x,y2:u.target.y,color:u.def.color||"#fff",t:0.14});
    }
  });
  /* defenses */
  B.buildings.forEach(function(b){
    if(b.dead||!b.defense)return;
    b.cool-=dt;
    var targets=B.units.filter(function(u){
      if(u.dead||u.invis>0)return false;
      if(b.airOnly&&!u.flying)return false;
      if(!b.air&&u.flying)return false;
      var d=expDist(b,u);
      return d<=b.range&&(b.minRange?d>=b.minRange:true);
    });
    if(!targets.length){b.target=null;return;}
    targets.sort(function(a,c){return expDist(b,a)-expDist(b,c);});
    b.target=targets[0];
    if(b.cool>0)return;
    b.cool=b.rate;
    var shots=(b.burst||1)*(b.shells||1);
    for(var s=0;s<shots;s++){
      var t=b.shells?targets[Math.min(s,targets.length-1)]:b.target;
      var dmg=b.dps*b.rate/(b.burst?1.6:1);
      if(b.splash){
        B.units.forEach(function(u){
          if(!u.dead&&u.invis<=0&&expDist(u,t)<b.splash)damageExpUnit(B,u,dmg);
        });
      }else damageExpUnit(B,t,dmg);
      if(b.chain){
        var hit={};hit[t.id]=1;var from=t;
        for(var j=0;j<b.chain-1;j++){
          var near=B.units.filter(function(u){
            return !u.dead&&u.invis<=0&&!hit[u.id]&&expDist(u,from)<11;})
            .sort(function(a,c){return expDist(a,from)-expDist(c,from);})[0];
          if(!near)break;
          hit[near.id]=1;damageExpUnit(B,near,dmg*0.6);from=near;
        }
      }
      B.tracers.push({x1:b.x,y1:b.y-2,x2:t.x,y2:t.y,color:b.color,t:0.16});
    }
  });
  var pct=battleDestruction(B);
  var cardsLeft=B.cards.reduce(function(n,c){return n+c.left;},0);
  var alive=B.units.some(function(u){return !u.dead;});
  if(pct>=0.999||B.time<=0||(B.deployed>0&&cardsLeft===0&&!alive)){
    B.over=true;
    B.result={pct:Math.floor(pct*100),stars:battleStarsOf(B),
      timeLeft:Math.max(0,Math.round(B.time)),
      unitsAlive:B.units.filter(function(u){return !u.dead;}).length};
  }
}
function useExpHeroAbility(B,heroKind){
  if(!B||B.over||B.heroAbilityUsed[heroKind])return false;
  var u=B.units.filter(function(x){return x.hero&&x.heroKind===heroKind&&!x.dead;})[0];
  if(!u)return false;
  B.heroAbilityUsed[heroKind]=true;
  if(heroKind==="brassGolem"){
    u.hp=Math.min(u.maxHp,u.hp+u.maxHp*0.35);u.rage=6;
    B.tracers.push({x1:u.x,y1:u.y-7,x2:u.x,y2:u.y,color:"#7bf0e2",t:0.6,big:true});
  }else{
    B.buildings.forEach(function(b){
      if(!b.dead&&expDist(b,u)<11)damageExpBuilding(B,b,b.wall?900:1500,u);
    });
    B.tracers.push({x1:u.x,y1:u.y,x2:u.x,y2:u.y+4,color:"#ff8fd0",t:0.7,big:true});
  }
  return true;
}

