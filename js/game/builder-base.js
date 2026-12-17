/* Aoi Kingdom — Builder Base screen + logic
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ---------- Builder Base screen ---------- */
function builderResHtml(){
  var B=S.builder;
  return '<div class="expRes"><span>🏛️ Builder Hall Lv '+builderHallLevel()+'</span>'+
    '<span>🟡 '+fmt(B.gold)+' / '+fmt(builderCapacity("gold"))+' Builder Gold</span>'+
    '<span>🩷 '+fmt(B.elixir)+' / '+fmt(builderCapacity("elixir"))+' Builder Elixir</span>'+
    '<span>🏆 '+fmt(B.trophies)+' Versus trophies</span>'+
    '<span>⚔️ Army '+builderHousingUsed()+' / '+builderCampCapacity()+' housing</span>'+
    '<span>🛡️ Defense power '+fmt(builderDefensePower())+'</span></div>';
}
function builderScreenHtml(){
  var B=S.builder,hall=builderHallLevel();
  var html=builderResHtml();
  var job=builderJobActive();
  var clockLeft=B.clockUntil-Date.now();
  html+='<div class="expPanel"><h3>🏝️ Your Builder Island</h3><p class="sub">Tap a building on the island to select it. '+
    (job?"Master Builder is busy: <b>"+builderBuildingName(job)+"</b> ("+job.job.kind+") — "+
      Math.max(0,Math.ceil(job.job.dur-job.job.t))+"s left.":
      "Master Builder is free — build or upgrade something!")+
    (clockLeft>0?"<br>⏰ <b>Clock Tower boost active</b> — everything x10 for "+expTimeLeft(clockLeft)+".":"")+
    '</p><canvas class="expCanvas" id="builderCanvas" width="1000" height="700" aria-label="Builder Base island"></canvas>'+
    builderSelectedHtml()+'</div>';
  /* collect + clock */
  var storedGold=0,storedElixir=0;
  B.buildings.forEach(function(b){
    var def=BUILDER_BUILDINGS[b.type];
    if(def.prod==="gold")storedGold+=Math.floor(b.stored);
    if(def.prod==="elixir")storedElixir+=Math.floor(b.stored);
  });
  var hasClock=B.buildings.some(function(b){return b.type==="clockTower"&&!(b.job&&b.job.kind==="build");});
  html+='<div class="expPanel"><h3>⏰ Collect & Clock Tower</h3><p class="sub">Collectors hold <b>'+
    fmt(storedGold)+' Builder Gold</b> and <b>'+fmt(storedElixir)+' Builder Elixir</b>. '+
    (hasClock?"Clock Tower boost makes production, training and building x10 for 3 minutes.":
      "Build a Clock Tower at Builder Hall Lv 4 for x10 boosts.")+'</p><div class="expBtns">'+
    '<button class="expBtn gold" id="builderCollect">Collect resources</button>'+
    (hasClock?(clockLeft>0?'<button class="expBtn alt" disabled>⏰ Boost active '+expTimeLeft(clockLeft)+'</button>':
      B.clockReadyAt>Date.now()?'<button class="expBtn alt" id="builderClockReset">⏰ Clock ready in '+
        expTimeLeft(B.clockReadyAt-Date.now())+' — reset for 10 💎</button>':
      '<button class="expBtn alt" id="builderClock">⏰ Start Clock Boost x10</button>'):"")+
    '</div></div>';
  /* build shop */
  html+='<div class="expPanel"><h3>🔨 Build</h3><p class="sub">One Master Builder job at a time. Upgrade the Builder Hall to unlock more.</p><div class="expGrid">';
  BUILDER_BUILD_ORDER.forEach(function(type){
    var def=BUILDER_BUILDINGS[type];
    var owned=B.buildings.filter(function(b){return b.type===type;}).length;
    var max=def.maxByHall[hall-1]||0;
    var locked=(def.hallReq||1)>hall||max===0;
    var afford=builderCanAfford(def.cost);
    html+='<div class="expCard'+(locked?" locked":"")+'"><span class="ic">'+def.icon+'</span><b>'+def.name+'</b>'+
      '<p>'+def.desc+'</p><div class="meta">Owned '+owned+' / '+max+
      (locked?" · 🔒 Builder Hall Lv "+Math.max(def.hallReq||1,firstHallForMax(def)):"")+'</div>'+
      (owned>=max?'<button class="expBtn" disabled>'+(locked?"Locked":"Max built")+'</button>':
       '<button class="expBtn" data-builder-build="'+type+'" '+(job||!afford?"disabled":"")+'>Build<br>'+
       builderCostText(def.cost)+'</button>')+'</div>';
  });
  html+='</div></div>';
  /* troops */
  html+='<div class="expPanel"><h3>⚔️ Builder Troops</h3><p class="sub">Train with Builder Elixir. Housing '+
    builderHousingUsed()+' / '+builderCampCapacity()+
    (B.queue.length?" · Training queue: "+B.queue.map(function(k){return BUILDER_TROOPS[k].short;}).join(", "):"")+
    '</p>';
  BUILDER_TROOP_ORDER.forEach(function(kind){
    var def=BUILDER_TROOPS[kind],lv=B.troopLevels[kind]||1;
    var locked=def.hallReq>hall;
    var stats=builderTroopStats(kind);
    var hasLab=B.buildings.some(function(b){return b.type==="starLab"&&!(b.job&&b.job.kind==="build");});
    var upCost=Math.round(180*Math.pow(1.8,lv-1));
    html+='<div class="expRow"><span class="ic">'+def.icon+'</span><div class="info"><b>'+def.name+
      ' <span class="lvlTag">Lv '+lv+'</span></b> <span style="color:#7bf0e2;font-weight:900">× '+(B.army[kind]||0)+'</span>'+
      '<p>'+def.desc+'<br>HP '+fmt(stats.hp)+' · DPS '+fmt(stats.dps)+' · Housing '+def.housing+
      (def.flying?" · Flying":"")+(locked?" · 🔒 Builder Hall Lv "+def.hallReq:"")+'</p></div>'+
      '<div class="act"><button class="expBtn" data-builder-train="'+kind+'" '+
      (locked||B.elixir<def.cost||builderHousingUsed()+def.housing>builderCampCapacity()?"disabled":"")+
      '>Train<br>'+def.cost+' Elixir</button>'+
      (locked?"":hasLab?'<button class="expBtn alt" data-builder-troop-up="'+kind+'" '+
        (lv>=10||B.elixir<upCost?"disabled":"")+'>Research Lv '+(lv+1)+'<br>'+fmt(upCost)+' Elixir</button>':
        '<button class="expBtn alt" disabled>Star Lab Lv2 Hall</button>')+'</div></div>';
  });
  html+='</div>';
  /* heroes */
  html+='<div class="expPanel"><h3>🤖 Builder Heroes</h3><p class="sub">Both heroes deploy in Versus battles when unlocked. Ability button appears in battle.</p>';
  BUILDER_HERO_ORDER.forEach(function(kind){
    var def=BUILDER_HEROES[kind],lv=B.heroLevels[kind]||1,locked=def.hallReq>hall;
    var jobH=B.heroJobs[kind];
    var cost=Math.round(500*Math.pow(1.7,lv-1));
    var scale=1+0.18*(lv-1);
    html+='<div class="expRow"><span class="ic">'+def.icon+'</span><div class="info"><b>'+def.name+
      ' <span class="lvlTag">Lv '+lv+'</span></b><p>'+def.desc+'<br>HP '+fmt(def.hp*scale)+
      ' · DPS '+fmt(def.dps*scale)+(def.flying?" · Flying":"")+'<br>Ability: '+def.ability+
      (locked?"<br>🔒 Builder Hall Lv "+def.hallReq:"")+
      (jobH?"<br>Training… "+Math.max(0,Math.ceil(jobH.dur-jobH.t))+"s left":"")+'</p></div>'+
      '<div class="act">'+(locked?'<button class="expBtn" disabled>Locked</button>':
        jobH?'<button class="expBtn alt" data-builder-hero-finish="'+kind+'">Finish now<br>5 💎</button>':
        '<button class="expBtn gold" data-builder-hero-up="'+kind+'" '+(lv>=15||B.elixir<cost?"disabled":"")+
        '>Upgrade Lv '+(lv+1)+'<br>'+fmt(cost)+' Elixir</button>')+'</div></div>';
  });
  html+='</div>';
  /* versus */
  html+='<div class="expPanel"><h3>⚔️ Versus Battles (simulated opponents)</h3><p class="sub">'+
    'Attack a simulated Builder Base, then their simulated army attacks yours. Higher destruction wins loot and trophies. '+
    'Deployed troops are used up — train more after. Record: '+B.stats.wins+'W / '+B.stats.draws+'D / '+
    Math.max(0,B.stats.versus-B.stats.wins-B.stats.draws)+'L.</p>';
  builderOpponents().forEach(function(opp,i){
    html+='<div class="expRow"><span class="ic">'+opp.icon+'</span><div class="info"><b>'+opp.name+
      ' <span class="diffTag" style="background:'+opp.color+';color:#241243">'+opp.tier+'</span></b>'+
      '<p>Builder Hall Lv '+opp.level+' · Defense power '+fmt(opp.defensePower)+
      '<br>Loot: '+fmt(opp.lootGold)+' Builder Gold · '+fmt(opp.lootElixir)+' Builder Elixir · ±'+opp.trophies+' trophies</p></div>'+
      '<div class="act"><button class="expBtn" data-builder-versus="'+i+'">⚔️ VERSUS</button></div></div>';
  });
  if(B.versusLog.length){
    html+='<h3 style="margin-top:12px">Recent Versus results</h3>';
    B.versusLog.slice(0,4).forEach(function(e){
      html+='<div class="expRow"><div class="info"><b>'+escHtml(e.name)+'</b><p>'+e.pct+'% vs '+e.oppPct+
        '% · '+e.result+' · '+(e.trophies>=0?"+":"")+e.trophies+' trophies</p></div></div>';
    });
  }
  html+='</div>';
  /* quests */
  html+='<div class="expPanel"><h3>🏆 Builder Quests</h3><p class="sub">Claim Aoi Crystals for Builder Base milestones.</p>';
  BUILDER_QUESTS.forEach(function(q){
    var cur=Math.min(q.goal,q.get()),done=cur>=q.goal,claimed=!!B.claimed[q.id];
    html+='<div class="expRow"><div class="info"><b>'+q.name+'</b> <span style="color:#7bf0e2;font-weight:900">+'+q.reward+' 💎</span>'+
      '<p>'+q.desc+' · '+fmt(cur)+' / '+fmt(q.goal)+'</p><div class="expBar"><i style="width:'+
      Math.round(cur/q.goal*100)+'%"></i></div></div><div class="act">'+
      (claimed?'<button class="expBtn alt" disabled>✔ Claimed</button>':
       done?'<button class="expBtn gold" data-builder-quest="'+q.id+'">CLAIM</button>':
       '<button class="expBtn purple" disabled>In progress</button>')+'</div></div>';
  });
  html+='</div>';
  return html;
}
function firstHallForMax(def){
  for(var i=0;i<def.maxByHall.length;i++)if(def.maxByHall[i]>0)return i+1;
  return 10;
}
function builderTroopStats(kind){
  var def=BUILDER_TROOPS[kind],lv=S.builder.troopLevels[kind]||1;
  var scale=1+0.18*(lv-1);
  return {hp:def.hp*scale,dps:def.dps*scale,level:lv};
}
function builderSelectedHtml(){
  var B=S.builder;
  var b=B.buildings.filter(function(x){return x.uid===builderSelectedUid;})[0];
  if(!b)return '<p class="sub" style="margin-top:9px">Selected: none — tap a building.</p>';
  var def=BUILDER_BUILDINGS[b.type],hall=builderHallLevel();
  var cost=builderUpgradeCost(b),job=builderJobActive();
  var canUpgrade=b.level<10&&(b.type==="hall"||b.level<hall+2);
  var html='<div class="expRow" style="margin-top:10px"><span class="ic">'+
    (b.gear&&def.gear?def.gear.icon:def.icon)+'</span><div class="info"><b>'+builderBuildingName(b)+
    ' <span class="lvlTag">Lv '+b.level+'</span></b><p>'+(b.gear&&def.gear?def.gear.desc:def.desc)+
    (def.prod?"<br>Stored: "+fmt(Math.floor(b.stored))+" / "+fmt(builderCollectorCap(b)):"")+
    (b.job?"<br>"+b.job.kind+" in progress — "+Math.max(0,Math.ceil(b.job.dur-b.job.t))+"s left":"")+
    '</p></div><div class="act">';
  if(b.job)html+='<button class="expBtn gold" id="builderFinishJob">Finish now<br>'+
    Math.max(1,Math.ceil((b.job.dur-b.job.t)/20))+' 💎</button>';
  else if(canUpgrade)html+='<button class="expBtn gold" id="builderUpgrade" '+
    (job||!builderCanAfford(cost)?"disabled":"")+'>Upgrade Lv '+(b.level+1)+'<br>'+builderCostText(cost)+
    ' · '+builderUpgradeTime(b)+'s</button>';
  else html+='<button class="expBtn" disabled>'+(b.level>=10?"MAX level":"Upgrade Builder Hall first")+'</button>';
  if(def.gear&&!b.gear&&!b.job){
    var g=def.gear;
    html+='<button class="expBtn alt" id="builderGearUp" '+
      (hall<g.hallReq||job||!builderCanAfford(g.cost)?"disabled":"")+'>⚙️ Gear up: '+g.name+'<br>'+
      (hall<g.hallReq?"🔒 Builder Hall Lv "+g.hallReq:builderCostText(g.cost))+'</button>';
  }
  html+='</div></div>';
  return html;
}
var BUILDER_QUESTS=[
  {id:"bqHall2",name:"Builder Hall Lv 2",desc:"Upgrade the Builder Hall to Level 2",goal:2,reward:30,get:function(){return builderHallLevel();}},
  {id:"bqTrain10",name:"Builder Army",desc:"Train 10 Builder Base troops",goal:10,reward:35,get:function(){return S.builder.stats.trained;}},
  {id:"bqVersus1",name:"First Versus",desc:"Fight 1 simulated Versus battle",goal:1,reward:40,get:function(){return S.builder.stats.versus;}},
  {id:"bqWin3",name:"Versus Winner",desc:"Win 3 simulated Versus battles",goal:3,reward:70,get:function(){return S.builder.stats.wins;}},
  {id:"bqGear1",name:"Gear Up",desc:"Gear up any Builder defense",goal:1,reward:90,get:function(){return S.builder.stats.gearUps;}},
  {id:"bqClock1",name:"Clock Boost",desc:"Use the Clock Tower boost",goal:1,reward:60,get:function(){return S.builder.stats.clockUses;}},
  {id:"bqHall5",name:"Builder Hall Lv 5",desc:"Reach Builder Hall Level 5",goal:5,reward:130,get:function(){return builderHallLevel();}},
  {id:"bqHero1",name:"Hero Trainer",desc:"Upgrade a Builder hero",goal:1,reward:80,get:function(){return S.builder.stats.heroUpgrades;}},
  {id:"bqStars15",name:"Versus Stars",desc:"Earn 15 Versus stars",goal:15,reward:120,get:function(){return S.builder.stats.stars;}},
  {id:"bqTrophies500",name:"Versus League",desc:"Reach 500 Versus trophies",goal:500,reward:150,get:function(){return S.builder.trophies;}}
];
function builderQuestReadyCount(){
  if(!S||!S.builder)return 0;
  return BUILDER_QUESTS.filter(function(q){
    return !S.builder.claimed[q.id]&&q.get()>=q.goal;}).length;
}
function builderOpponents(){
  var B=S.builder,hall=builderHallLevel();
  var seedBase=Math.floor(B.trophies/10)+hall*97+B.stats.versus*13;
  var tiers=[{tier:"EASY",color:"#2ee6a8",dl:-1,loot:0.8,trophies:12},
    {tier:"FAIR",color:"#ffc21c",dl:0,loot:1,trophies:18},
    {tier:"HARD",color:"#ff6b6b",dl:1,loot:1.45,trophies:26}];
  var names=["Pip's Gear Island","Mira's Clockwork Base","Boom Babu's Fortress"];
  var icons=["⛵","⏰","💣"];
  return tiers.map(function(t,i){
    var level=Math.max(1,Math.min(10,hall+t.dl));
    var rng=expRng(seedBase*31+i*101);
    return {name:names[i]+" (simulated)",icon:icons[i],tier:t.tier,color:t.color,
      level:level,seed:seedBase*1000+i*777+level,
      defensePower:Math.round((260+level*230)*(0.85+rng()*0.3)*(t.tier==="HARD"?1.25:t.tier==="EASY"?0.75:1)),
      attackPower:Math.round((300+level*240)*(0.85+rng()*0.3)*(t.tier==="HARD"?1.3:t.tier==="EASY"?0.7:1)),
      lootGold:Math.round((650+level*260)*t.loot/10)*10,
      lootElixir:Math.round((650+level*260)*t.loot/10)*10,
      trophies:t.trophies,gearTier:level>=7?3:level>=6?2:level>=4?1:0};
  });
}
function bindBuilderScreen(){
  var B=S.builder;
  var canvas=$("builderCanvas");
  if(canvas)canvas.addEventListener("click",function(e){
    var r=canvas.getBoundingClientRect();
    var x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*70;
    var best=null,bestD=9;
    B.buildings.forEach(function(b){
      var slot=(BUILDER_SLOTS[b.type]||[[50,34]])[b.slot]||[50,34];
      var d=Math.sqrt((x-slot[0])*(x-slot[0])+(y-slot[1])*(y-slot[1]));
      if(d<bestD){bestD=d;best=b;}
    });
    if(best){builderSelectedUid=best.uid;SFX.select();renderExpedition(true);}
  });
  var collect=$("builderCollect");
  if(collect)collect.addEventListener("click",function(){
    tickBuilder();
    var gotGold=0,gotElixir=0;
    B.buildings.forEach(function(b){
      var def=BUILDER_BUILDINGS[b.type];
      if(!def.prod||b.stored<1)return;
      var amt=Math.floor(b.stored);
      var got=builderGain(def.prod,amt);
      b.stored-=got;
      if(def.prod==="gold")gotGold+=got;else gotElixir+=got;
    });
    if(gotGold+gotElixir>0){
      expMsg("Collected "+fmt(gotGold)+" Builder Gold and "+fmt(gotElixir)+" Builder Elixir!");
      SFX.coin();
    }else expMsg("Collectors are empty or storage is full — upgrade storage or spend resources first.");
    saveGame();renderExpedition(true);
  });
  var clock=$("builderClock");
  if(clock)clock.addEventListener("click",function(){
    B.clockUntil=Date.now()+3*60*1000;
    B.clockReadyAt=Date.now()+33*60*1000;
    B.stats.clockUses++;
    expMsg("⏰ Clock Tower boost started — production, training and building x10 for 3 minutes!");
    SFX.hero();saveGame();renderExpedition(true);
  });
  var clockReset=$("builderClockReset");
  if(clockReset)clockReset.addEventListener("click",function(){
    if(S.gems<10){expMsg("Not enough Aoi Crystals — finish quests or claim the daily reward.");SFX.error();return;}
    S.gems-=10;B.clockReadyAt=0;
    expMsg("Clock Tower is ready again!");
    saveGame();refreshHUD();renderExpedition(true);
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-builder-build]"),function(btn){
    btn.addEventListener("click",function(){
      var type=btn.getAttribute("data-builder-build"),def=BUILDER_BUILDINGS[type];
      var hall=builderHallLevel(),owned=B.buildings.filter(function(b){return b.type===type;}).length;
      if(builderJobActive()){expMsg("Master Builder is busy — finish the current job first.");return;}
      if(owned>=(def.maxByHall[hall-1]||0)){expMsg(def.name+" is maxed for Builder Hall Lv "+hall+".");return;}
      if(!builderCanAfford(def.cost)){expMsg("Not enough Builder resources — collect or win Versus loot.");SFX.error();return;}
      var used={};
      B.buildings.forEach(function(b){if(b.type===type)used[b.slot]=1;});
      var slot=0;while(used[slot])slot++;
      builderPay(def.cost);
      var nb=builderBuilding(B.nextUid++,type,1,slot);
      nb.job={kind:"build",t:0,dur:14+owned*6};
      B.buildings.push(nb);builderSelectedUid=nb.uid;
      expMsg(def.name+" is being built — ready in "+nb.job.dur+"s (Clock boost speeds it up).");
      SFX.hammer();saveGame();renderExpedition(true);
    });
  });
  var upgrade=$("builderUpgrade");
  if(upgrade)upgrade.addEventListener("click",function(){
    var b=B.buildings.filter(function(x){return x.uid===builderSelectedUid;})[0];
    if(!b||b.job||builderJobActive())return;
    var cost=builderUpgradeCost(b);
    if(!builderCanAfford(cost)){expMsg("Not enough Builder resources for this upgrade.");SFX.error();return;}
    builderPay(cost);
    b.job={kind:"upgrade",t:0,dur:builderUpgradeTime(b)};
    expMsg(builderBuildingName(b)+" upgrading to Lv "+(b.level+1)+" — "+b.job.dur+"s.");
    SFX.hammer();saveGame();renderExpedition(true);
  });
  var gear=$("builderGearUp");
  if(gear)gear.addEventListener("click",function(){
    var b=B.buildings.filter(function(x){return x.uid===builderSelectedUid;})[0];
    if(!b||b.job||builderJobActive())return;
    var g=BUILDER_BUILDINGS[b.type].gear;
    if(!g||builderHallLevel()<g.hallReq||!builderCanAfford(g.cost)){
      expMsg("Gear up needs Builder Hall Lv "+(g?g.hallReq:"?")+" and "+(g?builderCostText(g.cost):"")+".");
      SFX.error();return;
    }
    builderPay(g.cost);
    b.job={kind:"gear",t:0,dur:45};
    expMsg("⚙️ Gearing up into "+g.name+" — 45s.");
    SFX.gear();saveGame();renderExpedition(true);
  });
  var finish=$("builderFinishJob");
  if(finish)finish.addEventListener("click",function(){
    var b=B.buildings.filter(function(x){return x.uid===builderSelectedUid;})[0];
    if(!b||!b.job)return;
    var cost=Math.max(1,Math.ceil((b.job.dur-b.job.t)/20));
    if(S.gems<cost){expMsg("Not enough Aoi Crystals to finish now.");SFX.error();return;}
    S.gems-=cost;b.job.t=b.job.dur;
    advanceBuilderState(B,0.01);
    expMsg(builderBuildingName(b)+" finished!");
    SFX.achievement();saveGame();refreshHUD();renderExpedition(true);
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-builder-train]"),function(btn){
    btn.addEventListener("click",function(){
      var kind=btn.getAttribute("data-builder-train"),def=BUILDER_TROOPS[kind];
      if(def.hallReq>builderHallLevel()){expMsg(def.name+" unlocks at Builder Hall Lv "+def.hallReq+".");return;}
      if(B.elixir<def.cost){expMsg("Not enough Builder Elixir — collect or win Versus loot.");SFX.error();return;}
      if(builderHousingUsed()+def.housing>builderCampCapacity()){
        expMsg("Army camp is full — build or upgrade Builder Army Camps.");SFX.error();return;
      }
      B.elixir-=def.cost;B.queue.push(kind);
      expMsg(def.name+" training… ("+B.queue.length+" in queue)");
      SFX.train();saveGame();renderExpedition(true);
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-builder-troop-up]"),function(btn){
    btn.addEventListener("click",function(){
      var kind=btn.getAttribute("data-builder-troop-up");
      var lv=B.troopLevels[kind]||1,cost=Math.round(180*Math.pow(1.8,lv-1));
      if(lv>=10||B.elixir<cost){expMsg("Research needs "+fmt(cost)+" Builder Elixir.");SFX.error();return;}
      B.elixir-=cost;B.troopLevels[kind]=lv+1;
      expMsg(BUILDER_TROOPS[kind].name+" researched to Lv "+(lv+1)+"!");
      SFX.achievement();saveGame();renderExpedition(true);
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-builder-hero-up]"),function(btn){
    btn.addEventListener("click",function(){
      var kind=btn.getAttribute("data-builder-hero-up");
      var lv=B.heroLevels[kind]||1,cost=Math.round(500*Math.pow(1.7,lv-1));
      if(B.heroJobs[kind]||B.elixir<cost){expMsg("Hero training needs "+fmt(cost)+" Builder Elixir.");SFX.error();return;}
      B.elixir-=cost;
      B.heroJobs[kind]={t:0,dur:25+lv*8};
      expMsg(BUILDER_HEROES[kind].name+" training to Lv "+(lv+1)+"…");
      SFX.hero();saveGame();renderExpedition(true);
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-builder-hero-finish]"),function(btn){
    btn.addEventListener("click",function(){
      var kind=btn.getAttribute("data-builder-hero-finish");
      if(S.gems<5){expMsg("Not enough Aoi Crystals.");SFX.error();return;}
      S.gems-=5;
      if(B.heroJobs[kind])B.heroJobs[kind].t=B.heroJobs[kind].dur;
      advanceBuilderState(B,0.01);
      expMsg(BUILDER_HEROES[kind].name+" is now Lv "+B.heroLevels[kind]+"!");
      SFX.achievement();saveGame();refreshHUD();renderExpedition(true);
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-builder-versus]"),function(btn){
    btn.addEventListener("click",function(){
      startBuilderVersus(parseInt(btn.getAttribute("data-builder-versus"),10));
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-builder-quest]"),function(btn){
    btn.addEventListener("click",function(){
      var q=BUILDER_QUESTS.filter(function(x){return x.id===btn.getAttribute("data-builder-quest");})[0];
      if(!q||B.claimed[q.id]||q.get()<q.goal)return;
      B.claimed[q.id]=true;gain("gems",q.reward);S.xp+=10;
      expMsg("🏆 Builder quest claimed: +"+q.reward+" 💎");
      SFX.achievement();confetti();saveGame();refreshHUD();renderExpedition(true);
    });
  });
}
function drawBuilderIsland(){
  var canvas=$("builderCanvas");if(!canvas)return;
  var ctx=canvas.getContext("2d"),W=canvas.width,H=canvas.height;
  var sx=W/100,sy=H/70;
  var sky=ctx.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,"#5db9f2");sky.addColorStop(0.55,"#aee0fa");sky.addColorStop(1,"#dff3dc");
  ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  ctx.fillStyle="rgba(255,255,255,.85)";
  [[14,8],[82,10],[64,5]].forEach(function(c){
    ctx.beginPath();ctx.ellipse(c[0]*sx,c[1]*sy,7*sx,2.2*sy,0,0,Math.PI*2);ctx.fill();
  });
  /* island */
  ctx.beginPath();ctx.ellipse(50*sx,37*sy,47*sx,30*sy,0,0,Math.PI*2);
  ctx.fillStyle="#8a5a34";ctx.fill();
  ctx.beginPath();ctx.ellipse(50*sx,34*sy,47*sx,30*sy,0,0,Math.PI*2);
  var grass=ctx.createLinearGradient(0,4*sy,0,64*sy);
  grass.addColorStop(0,"#8fe36a");grass.addColorStop(1,"#4fae4a");
  ctx.fillStyle=grass;ctx.fill();
  ctx.strokeStyle="rgba(255,255,255,.35)";ctx.lineWidth=2;
  for(var gx=10;gx<92;gx+=8){
    ctx.beginPath();ctx.moveTo(gx*sx,8*sy);ctx.lineTo((gx-6)*sx,62*sy);ctx.stroke();
  }
  /* boat */
  ctx.font=Math.round(4.4*sy)+"px serif";ctx.textAlign="center";
  ctx.fillText("⛵",7*sx,58*sy);
  ctx.fillStyle="#2a1660";ctx.font="900 "+Math.round(1.9*sy)+"px Trebuchet MS,sans-serif";
  ctx.fillText("Boat to Home",7*sx,62*sy);
  /* trees */
  ctx.font=Math.round(3.6*sy)+"px serif";
  [[12,16],[88,16],[12,50],[88,52],[20,62],[80,62]].forEach(function(t,i){
    ctx.fillText(i%2?"🌸":"🌲",t[0]*sx,t[1]*sy);
  });
  var B=S.builder;
  var sorted=B.buildings.slice().sort(function(a,b){
    var sa=(BUILDER_SLOTS[a.type]||[[50,34]])[a.slot]||[50,34];
    var sb=(BUILDER_SLOTS[b.type]||[[50,34]])[b.slot]||[50,34];
    return sa[1]-sb[1];
  });
  sorted.forEach(function(b){
    var def=BUILDER_BUILDINGS[b.type];
    var slot=(BUILDER_SLOTS[b.type]||[[50,34]])[b.slot]||[50,34];
    var x=slot[0]*sx,y=slot[1]*sy;
    if(b.type==="walls"){
      ctx.strokeStyle="#a8896a";ctx.lineWidth=5+ b.level;
      ctx.strokeRect(31*sx,18*sy,38*sx,32*sy);
      ctx.fillStyle="#5b4326";ctx.font="900 "+Math.round(1.8*sy)+"px Trebuchet MS,sans-serif";
      ctx.fillText("Walls Lv "+b.level,50*sx,17*sy);
      return;
    }
    var w=(b.type==="hall"?10:6.6)*sx,h=(b.type==="hall"?7.8:5.2)*sy;
    ctx.fillStyle="rgba(20,60,20,.28)";
    ctx.beginPath();ctx.ellipse(x,y+h*0.52,w*0.62,h*0.24,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=def.color;
    ctx.strokeStyle="rgba(42,22,96,.75)";ctx.lineWidth=3;
    roundRectPath(ctx,x-w/2,y-h/2,w,h,10);ctx.fill();ctx.stroke();
    ctx.fillStyle=def.roof;
    ctx.beginPath();
    ctx.moveTo(x-w/2-4,y-h/2+4);ctx.lineTo(x,y-h/2-h*0.42);ctx.lineTo(x+w/2+4,y-h/2+4);
    ctx.closePath();ctx.fill();ctx.stroke();
    ctx.font=Math.round(h*0.62)+"px serif";ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText(b.gear&&def.gear?def.gear.icon:def.icon,x,y+2);
    ctx.textBaseline="alphabetic";
    ctx.fillStyle="#241243";
    ctx.font="900 "+Math.round(1.45*sy)+"px Trebuchet MS,sans-serif";
    var shortNames={hall:"Hall",goldMine:"Gold Mine",elixirCollector:"Collector",
      goldStorage:"Gold Store",elixirStorage:"Elixir Store",barracks:"Barracks",
      camp:"Camp",starLab:"Star Lab",clockTower:"Clock",cannon:"Cannon",
      archerTower:"Archer",mortar:"Mortar",airDefense:"Sky Def",crusher:"Crusher",
      guardPost:"Guards",megaTesla:"Tesla",mineTrap:"Mine"};
    var label=(b.gear&&def.gear?def.gear.name:(shortNames[b.type]||def.name))+" Lv "+b.level;
    var tw=ctx.measureText(label).width+12;
    ctx.fillStyle="rgba(255,255,255,.88)";
    roundRectPath(ctx,x-tw/2,y+h/2+3,tw,2.5*sy,8);ctx.fill();
    ctx.fillStyle="#241243";ctx.fillText(label,x,y+h/2+2.1*sy);
    if(def.prod&&b.stored>=20){
      ctx.fillStyle="#ffd21c";ctx.strokeStyle="#fff";ctx.lineWidth=2.5;
      ctx.beginPath();ctx.arc(x+w/2,y-h/2,2.1*sy,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.fillStyle="#5b3200";ctx.font="900 "+Math.round(1.7*sy)+"px Trebuchet MS,sans-serif";
      ctx.fillText(def.prod==="gold"?"G":"E",x+w/2,y-h/2+0.65*sy);
    }
    if(b.job){
      ctx.font=Math.round(3*sy)+"px serif";
      ctx.fillText("🔨",x+w/2,y-h/2);
      ctx.fillStyle="rgba(0,0,0,.45)";ctx.fillRect(x-w/2,y+h/2+3.1*sy,w,5);
      ctx.fillStyle="#7bf0e2";
      ctx.fillRect(x-w/2,y+h/2+3.1*sy,w*Math.min(1,b.job.t/b.job.dur),5);
    }
    if(b.uid===builderSelectedUid){
      ctx.strokeStyle="#ffd21c";ctx.lineWidth=5;
      ctx.beginPath();ctx.ellipse(x,y+h*0.45,w*0.72,h*0.34,0,0,Math.PI*2);ctx.stroke();
    }
  });
}
function roundRectPath(ctx,x,y,w,h,r){
  r=Math.min(r,w/2,h/2);
  ctx.beginPath();
  ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
}
function startBuilderVersus(index){
  tickBuilder();
  var B=S.builder,opp=builderOpponents()[index];
  if(!opp)return;
  var armyTotal=BUILDER_TROOP_ORDER.reduce(function(n,k){return n+(B.army[k]||0);},0);
  if(armyTotal===0){
    expMsg("Your Builder army is empty — train Fury Blades first!");
    SFX.error();renderExpedition(true);return;
  }
  var cards=[];
  BUILDER_TROOP_ORDER.forEach(function(kind){
    if((B.army[kind]||0)<=0)return;
    cards.push({id:"b_"+kind,kind:kind,def:BUILDER_TROOPS[kind],
      left:B.army[kind],level:B.troopLevels[kind]||1,
      onDeploy:function(){B.army[kind]=Math.max(0,(B.army[kind]||0)-1);}});
  });
  BUILDER_HERO_ORDER.forEach(function(kind){
    var def=BUILDER_HEROES[kind];
    if(def.hallReq>builderHallLevel()||B.heroJobs[kind])return;
    cards.push({id:"hero_"+kind,kind:kind,def:def,left:1,
      level:B.heroLevels[kind]||1,hero:true,heroKind:kind});
  });
  expeditionBattle=createExpeditionBattle({kind:"builder",
    title:"⚔️ Versus — "+opp.name,
    subtitle:"Simulated opponent · Builder Hall Lv "+opp.level+
      " · Win loot: "+fmt(opp.lootGold)+" Builder Gold + "+fmt(opp.lootElixir)+" Builder Elixir",
    level:opp.level,seed:opp.seed,gearTier:opp.gearTier,time:90,cards:cards,opp:opp});
  expeditionMsg="Tap a troop card, then tap outside the wall ring to deploy. Destroy 50%, the Hall, then 100% for 3 stars!";
  saveGame();renderExpedition();
  startExpeditionLoop();
  SFX.deploy();
}

