/* Aoi Kingdom — Builder Base + Guild Capital data
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ================= PHASE 10: BUILDER BASE + GUILD CAPITAL =================
   A second Builder Base island (boat button) and a simulated Guild
   Capital (portal button). Original Aoi names throughout. Opponents and
   guild members are simulated and labelled as such — no fake real
   players. Both areas save inside the normal save as separate state
   (S.builder / S.capital) and old saves migrate with starter islands. */
var expeditionOpen=false, expeditionTab="builder", expeditionMsg="";
var expeditionBattle=null, expeditionRaf=0, expeditionTickTimer=0;
var builderSelectedUid=null, capitalSelectedDistrict="peak";

var BUILDER_BUILDINGS={
  hall:{name:"Builder Hall",icon:"🏛️",color:"#9b6fe0",roof:"#5b32b8",hp:1500,desc:"Heart of the Builder Base. Upgrade it to unlock buildings, troops and heroes.",maxByHall:[1,1,1,1,1,1,1,1,1,1],cost:{gold:0},upBase:900,upRes:"gold"},
  goldMine:{name:"Builder Gold Mine",icon:"⛏️",color:"#ffc21c",roof:"#b97a00",hp:420,prod:"gold",desc:"Digs Builder Gold. Tap Collect when it fills.",maxByHall:[1,2,2,3,3,4,4,5,5,6],cost:{elixir:150},upBase:220,upRes:"elixir"},
  elixirCollector:{name:"Builder Elixir Collector",icon:"🩷",color:"#ff8fd0",roof:"#c2187a",hp:420,prod:"elixir",desc:"Collects Builder Elixir for training and research.",maxByHall:[1,2,2,3,3,4,4,5,5,6],cost:{gold:150},upBase:220,upRes:"gold"},
  goldStorage:{name:"Builder Gold Storage",icon:"🟡",color:"#ffd76e",roof:"#d98a00",hp:650,desc:"Raises Builder Gold capacity.",maxByHall:[1,1,2,2,2,3,3,3,4,4],cost:{elixir:250},upBase:300,upRes:"elixir"},
  elixirStorage:{name:"Builder Elixir Storage",icon:"🧪",color:"#ff6fb5",roof:"#a31a68",hp:650,desc:"Raises Builder Elixir capacity.",maxByHall:[1,1,2,2,2,3,3,3,4,4],cost:{gold:250},upBase:300,upRes:"gold"},
  barracks:{name:"Builder Barracks",icon:"⚔️",color:"#ff8a5c",roof:"#b32a1a",hp:560,desc:"Trains Builder Base troops. Higher level trains faster.",maxByHall:[1,1,1,1,1,1,1,1,1,1],cost:{elixir:300},upBase:320,upRes:"elixir"},
  camp:{name:"Builder Army Camp",icon:"⛺",color:"#2ee6a8",roof:"#0d7a5c",hp:420,desc:"Houses your Builder army. More camps = bigger Versus army.",maxByHall:[1,2,2,3,3,4,4,5,5,6],cost:{elixir:250},upBase:280,upRes:"elixir"},
  starLab:{name:"Star Crystal Lab",icon:"🔬",color:"#7ce8ff",roof:"#1a6a9e",hp:560,hallReq:2,desc:"Research Builder troops to higher levels.",maxByHall:[0,1,1,1,1,1,1,1,1,1],cost:{elixir:450},upBase:420,upRes:"elixir"},
  clockTower:{name:"Clock Tower",icon:"⏰",color:"#c39aff",roof:"#5b32b8",hp:700,hallReq:4,desc:"Boost: production, training and building run x10 for 3 minutes.",maxByHall:[0,0,0,1,1,1,1,1,1,1],cost:{gold:700},upBase:600,upRes:"gold"},
  cannon:{name:"Builder Cannon",icon:"💣",color:"#8a94a8",roof:"#4a5268",hp:760,dps:62,range:17,rate:0.8,desc:"Heavy shots vs ground troops. Gear up into a Double Cannon.",maxByHall:[1,1,2,2,3,3,4,4,5,5],cost:{gold:300},upBase:340,upRes:"gold",gear:{name:"Double Cannon",icon:"💣💣",hallReq:4,cost:{gold:900},desc:"Two barrels, double shots at shorter range — melts tanks up close.",dps:104,range:13.5,rate:0.45}},
  archerTower:{name:"Builder Archer Tower",icon:"🏹",color:"#ffb35c",roof:"#b35c1a",hp:700,dps:48,range:19,rate:0.5,air:true,desc:"Fast arrows vs ground and air. Gear up into a Burst Archer Tower.",maxByHall:[1,2,2,3,3,4,4,5,5,6],cost:{gold:350},upBase:380,upRes:"gold",gear:{name:"Burst Archer Tower",icon:"🏹✨",hallReq:6,cost:{gold:1200},desc:"Fires 3-arrow bursts, then reloads. Huge burst damage.",dps:78,range:18,rate:1.5,burst:3}},
  mortar:{name:"Builder Mortar",icon:"🌸",color:"#ff9ad2",roof:"#8a2a6a",hp:680,dps:70,range:26,minRange:8,rate:2.4,splash:4.2,hallReq:3,desc:"Long-range splash shells vs grouped ground troops. Gear up into a Multi Mortar.",maxByHall:[0,0,1,1,2,2,2,3,3,3],cost:{gold:550},upBase:500,upRes:"gold",gear:{name:"Multi Mortar",icon:"🌸🌸",hallReq:7,cost:{gold:1500},desc:"Launches 3 shells at once over a wider area.",dps:92,range:26,minRange:8,rate:2.6,splash:5.2,shells:3}},
  airDefense:{name:"Sky Defense",icon:"🎯",color:"#7cc6f5",roof:"#1a4a8a",hp:720,dps:105,range:20,rate:0.9,air:true,airOnly:true,hallReq:3,desc:"Anti-air rockets. Dragons and copters beware.",maxByHall:[0,0,1,1,2,2,2,3,3,3],cost:{gold:600},upBase:540,upRes:"gold"},
  crusher:{name:"Crystal Crusher",icon:"🪨",color:"#b8a8d8",roof:"#4a3675",hp:980,dps:130,range:6.5,rate:2.2,splash:4.6,hallReq:4,desc:"A huge crystal slab slams down on ground troops next to it.",maxByHall:[0,0,0,1,1,1,2,2,2,3],cost:{gold:800},upBase:700,upRes:"gold"},
  guardPost:{name:"Guard Post",icon:"🛡️",color:"#2ee6d8",roof:"#0d6a72",hp:640,hallReq:5,desc:"Guard troops defend your island in Versus (simulated defense score).",maxByHall:[0,0,0,0,1,1,1,1,2,2],cost:{gold:750},upBase:650,upRes:"gold"},
  megaTesla:{name:"Mega Crystal Tesla",icon:"⚡",color:"#ffe97a",roof:"#9e7a00",hp:900,dps:96,range:18,rate:0.7,air:true,chain:3,hallReq:8,desc:"Chain lightning jumps between 3 attackers, ground or air.",maxByHall:[0,0,0,0,0,0,0,1,1,2],cost:{gold:1600},upBase:1300,upRes:"gold"},
  walls:{name:"Builder Walls",icon:"🧱",color:"#c9b8a8",roof:"#8a6a4a",hp:1100,hallReq:1,desc:"A ring of walls around your hall. Upgrade makes every segment tougher.",maxByHall:[1,1,1,1,1,1,1,1,1,1],cost:{gold:200},upBase:260,upRes:"gold"},
  mineTrap:{name:"Builder Mine",icon:"💥",color:"#ff6b6b",roof:"#8a1a1a",hp:80,hallReq:2,desc:"Hidden mine: explodes under ground troops in Versus defense.",maxByHall:[0,2,3,4,5,6,7,8,9,10],cost:{gold:120},upBase:140,upRes:"gold"}
};
var BUILDER_BUILD_ORDER=["goldMine","elixirCollector","goldStorage","elixirStorage","barracks","camp","starLab","clockTower","cannon","archerTower","mortar","airDefense","crusher","guardPost","megaTesla","walls","mineTrap"];
/* island slots (x,y in a 100x70 map) per building type */
var BUILDER_SLOTS={
  hall:[[50,34]],goldMine:[[22,20],[78,20],[16,44],[84,44],[30,12],[70,12]],
  elixirCollector:[[78,48],[22,48],[84,26],[16,26],[70,58],[30,58]],
  goldStorage:[[36,20],[64,20],[36,50],[64,50]],elixirStorage:[[64,48],[36,48],[64,18],[36,18]],
  barracks:[[50,56]],camp:[[28,34],[72,34],[28,58],[72,58],[14,34],[86,34]],
  starLab:[[38,34]],clockTower:[[62,34]],
  cannon:[[40,24],[60,44],[60,24],[40,44],[50,16]],archerTower:[[60,24],[40,44],[40,24],[60,44],[30,34],[70,34]],
  mortar:[[50,24],[50,46],[34,34]],airDefense:[[44,42],[56,26],[56,42]],
  crusher:[[46,30],[54,38]],guardPost:[[50,40],[42,28]],megaTesla:[[50,30],[44,38]],
  walls:[[50,34]],mineTrap:[[34,26],[66,42],[66,26],[34,42],[50,18],[50,52],[26,34],[74,34],[42,54],[58,14]]
};

var BUILDER_TROOPS={
  furyBlade:{name:"Fury Blade",short:"Fury",icon:"⚔️",color:"#ff8a5c",hallReq:1,housing:2,hp:210,dps:42,speed:7.2,range:2.2,cost:35,time:4,desc:"First hits are RAGED: +80% damage and speed for 3 seconds.",special:"rage"},
  shadowArcher:{name:"Shadow Archer",short:"Shadow",icon:"🏹",color:"#9b6fe0",hallReq:2,housing:2,hp:150,dps:46,speed:6.6,range:11,cost:45,time:5,desc:"Invisible for her first 4 seconds — defenses cannot target her.",special:"invis"},
  boxingGiant:{name:"Boxing Giant",short:"Boxer",icon:"🥊",color:"#ffb35c",hallReq:3,housing:6,hp:1450,dps:58,speed:4.6,range:2.4,cost:110,time:9,pref:"defense",desc:"Tank who hunts defenses and punches walls aside.",special:""},
  sparkImp:{name:"Spark Imp",short:"Imp",icon:"👹",color:"#7bf0e2",hallReq:3,housing:3,hp:230,dps:66,speed:8.6,range:2.2,cost:70,time:6,desc:"Fast and furious: extra damage to the nearest building.",special:""},
  boomRunner:{name:"Boom Runner",short:"Boomer",icon:"💣",color:"#f0442e",hallReq:4,housing:4,hp:260,dps:52,speed:7.8,range:2.2,cost:90,time:7,pref:"wall",desc:"Runs at walls and explodes: x12 wall damage in a splash.",special:"bomber"},
  babyDragon:{name:"Baby Sakura Dragon",short:"Baby Dragon",icon:"🐲",color:"#ff9ad2",hallReq:5,housing:8,hp:980,dps:88,speed:6.2,range:3.4,cost:170,time:12,flying:true,desc:"Flying splash. Enrages (+70% damage) when no air ally is near.",special:"enrage"},
  rollingCannon:{name:"Rolling Cannon",short:"Cannon Cart",icon:"🛒",color:"#8a94a8",hallReq:6,housing:8,hp:820,dps:96,speed:5.2,range:13,cost:190,time:13,desc:"Long-range cannon on wheels. When destroyed it becomes a fixed turret.",special:"cart"},
  moonWitch:{name:"Moon Witch",short:"Moon Witch",icon:"🌙",color:"#c39aff",hallReq:7,housing:9,hp:620,dps:54,speed:5.4,range:11,cost:230,time:15,desc:"Summons Moon Bats again and again while she lives.",special:"witch"},
  petalDropShip:{name:"Petal Drop Ship",short:"Drop Ship",icon:"🛸",color:"#ff8fd0",hallReq:7,housing:10,hp:1350,dps:30,speed:5.0,range:3.2,cost:260,time:16,flying:true,desc:"Flying tank that drops Petal Skeletons on buildings below.",special:"dropship"},
  powerPaladin:{name:"Power Paladin",short:"Paladin",icon:"🛡️",color:"#ffd76e",hallReq:8,housing:12,hp:2100,dps:120,speed:5.6,range:2.6,cost:340,time:20,desc:"Armored champion. His first hit is a huge power strike.",special:"power"},
  skyHogGlider:{name:"Sky Hog Glider",short:"Hog Glider",icon:"🐗",color:"#c98a5c",hallReq:8,housing:7,hp:760,dps:92,speed:8.2,range:2.4,cost:240,time:14,pref:"defense",desc:"Glides over the first wall ring, then hunts defenses.",special:"glider"},
  stormfireWizard:{name:"Stormfire Wizard",short:"Stormfire",icon:"🔥",color:"#ff6b35",hallReq:9,housing:9,hp:540,dps:118,speed:5.8,range:12,cost:320,time:18,desc:"Stormfire bolts chain to a second building.",special:"chain"}
};
var BUILDER_TROOP_ORDER=["furyBlade","shadowArcher","boxingGiant","sparkImp","boomRunner","babyDragon","rollingCannon","moonWitch","petalDropShip","powerPaladin","skyHogGlider","stormfireWizard"];
var BUILDER_HEROES={
  brassGolem:{name:"Brass Battle Golem",short:"Battle Golem",icon:"🤖",color:"#d98a00",hallReq:3,hp:2600,dps:130,speed:4.8,range:2.8,ability:"Clockwork Surge — heal 35% and rage for 6s",desc:"A clockwork giant built by the Master Builder. Deploy him in Versus battles."},
  sakuraCopter:{name:"Sakura Sky Copter",short:"Sky Copter",icon:"🚁",color:"#ff8fd0",hallReq:7,hp:1900,dps:150,speed:6.4,range:10,flying:true,ability:"Petal Bomb — huge splash bomb under the copter",desc:"A petal-powered flying hero. She shoots over walls and drops a mega bomb."}
};
var BUILDER_HERO_ORDER=["brassGolem","sakuraCopter"];

var CAPITAL_DISTRICTS={
  peak:{name:"Crystal Capital Peak",icon:"🏔️",color:"#7cc6f5",desc:"The heart of the Guild Capital. Its level raises every raid army.",unlockTroop:null},
  bladeCamp:{name:"Blade Camp",icon:"⚔️",color:"#ff8a5c",desc:"Trains Super Blade Knights and the Petal Ram.",unlockTroop:"superBlade"},
  wizardVale:{name:"Sakura Wizard Vale",icon:"🧙",color:"#c39aff",desc:"Home of Super Wizards and the Petal Graveyard spell.",unlockTroop:"superWizard"},
  balloonLagoon:{name:"Balloon Lagoon",icon:"🎈",color:"#7bf0e2",desc:"Rocket Balloons launch from the lagoon docks.",unlockTroop:"rocketBalloon"},
  gearWorkshop:{name:"Gear Workshop",icon:"⚙️",color:"#ffb35c",desc:"Builds Raid Carts and the Crystal Battle Ram.",unlockTroop:"raidCart"},
  dragonCliffs:{name:"Dragon Cliffs",icon:"🐉",color:"#ff6b6b",desc:"Inferno Sakura Dragons nest on the cliffs.",unlockTroop:"infernoDragon"},
  golemQuarry:{name:"Crystal Golem Quarry",icon:"🪨",color:"#b8a8d8",desc:"Quarry golems haul Capital Gold and guard the mines.",unlockTroop:"shadowCapitalArcher"},
  skeletonPark:{name:"Skeleton Petal Park",icon:"💀",color:"#a8e6a1",desc:"Petal Skeletons rise here for the Graveyard spell.",unlockTroop:"petalGraveyard"},
  impMines:{name:"Imp Crystal Mines",icon:"⛏️",color:"#ffd76e",desc:"Imp miners dig Capital Gold and launch the Sky Fortress.",unlockTroop:"skyFortress"}
};
var CAPITAL_DISTRICT_ORDER=["peak","bladeCamp","wizardVale","balloonLagoon","gearWorkshop","dragonCliffs","golemQuarry","skeletonPark","impMines"];
var CAPITAL_TROOPS={
  superBlade:{name:"Super Blade Knight",short:"Super Blade",icon:"⚔️",color:"#ff8a5c",district:"bladeCamp",housing:6,hp:720,dps:105,speed:7.0,range:2.3,desc:"Raged sword swings splash every building around him.",special:"splash"},
  shadowCapitalArcher:{name:"Shadow Capital Archer",short:"Shadow Archer",icon:"🏹",color:"#9b6fe0",district:"golemQuarry",housing:5,hp:430,dps:92,speed:6.8,range:12,desc:"Invisible for her first 6 seconds in the raid.",special:"invis"},
  petalRam:{name:"Petal Ram",short:"Petal Ram",icon:"🌸",color:"#ff9ad2",district:"bladeCamp",housing:8,hp:1500,dps:70,speed:8.8,range:2.4,pref:"wall",desc:"Charges walls at full speed: x10 wall damage.",special:"ram"},
  crystalBattleRam:{name:"Crystal Battle Ram",short:"Battle Ram",icon:"💎",color:"#7ce8ff",district:"gearWorkshop",housing:14,hp:3200,dps:120,speed:6.4,range:2.6,pref:"wall",desc:"Armored ram that smashes through walls into the district.",special:"ram"},
  rocketBalloon:{name:"Rocket Balloon",short:"Rocket Balloon",icon:"🚀",color:"#f0442e",district:"balloonLagoon",housing:10,hp:900,dps:150,speed:5.6,range:15,flying:true,pref:"defense",desc:"Snipes defenses from very far with rocket volleys.",special:""},
  skyFortress:{name:"Sakura Sky Fortress",short:"Sky Fortress",icon:"🏰",color:"#ffd76e",district:"impMines",housing:30,hp:5200,dps:110,speed:4.2,range:4,flying:true,desc:"A flying fortress that drops Sky Gliders over the district.",special:"fortress"},
  superWizard:{name:"Super Sakura Wizard",short:"Super Wizard",icon:"🧙",color:"#c39aff",district:"wizardVale",housing:10,hp:780,dps:165,speed:5.8,range:12,desc:"Chain lightning jumps between 3 buildings.",special:"chain3"},
  raidCart:{name:"Raid Cart",short:"Raid Cart",icon:"🛒",color:"#ffb35c",district:"gearWorkshop",housing:12,hp:1700,dps:135,speed:5.4,range:13,desc:"Armored cannon cart. Becomes a fixed turret when destroyed.",special:"cart"},
  infernoDragon:{name:"Inferno Sakura Dragon",short:"Inferno Dragon",icon:"🐉",color:"#ff6b35",district:"dragonCliffs",housing:18,hp:2400,dps:90,speed:6.0,range:8,flying:true,desc:"Inferno beam ramps up the longer it burns one target.",special:"inferno"},
  petalGraveyard:{name:"Petal Graveyard",short:"Graveyard",icon:"💀",color:"#a8e6a1",district:"skeletonPark",housing:8,hp:1,dps:0,speed:0,range:0,spell:true,desc:"SPELL: tap inside the district — Petal Skeletons rise and fight.",special:"graveyard"}
};
var CAPITAL_TROOP_ORDER=["superBlade","shadowCapitalArcher","petalRam","crystalBattleRam","rocketBalloon","skyFortress","superWizard","raidCart","infernoDragon","petalGraveyard"];
var GUILD_MEMBERS=[{name:"PetalPip (simulated)",role:"Elder"},{name:"CrystalKai (simulated)",role:"Co-leader"},
  {name:"MoonMira (simulated)",role:"Member"},{name:"BoomBabu (simulated)",role:"Member"},
  {name:"SkySana (simulated)",role:"Elder"},{name:"GearGolu (simulated)",role:"Member"}];

function expNum(v,lo,hi){v=Number(v);if(!isFinite(v))v=lo;return Math.max(lo,Math.min(hi,Math.floor(v)));}
function builderBuilding(uid,type,level,slot){
  return {uid:uid,type:type,level:level||1,slot:slot||0,gear:false,stored:0,job:null};
}
function defaultBuilderState(){
  var b=[],uid=1;
  function add(type,level,slot){b.push(builderBuilding(uid++,type,level,slot));}
  add("hall",1,0);add("goldMine",1,0);add("elixirCollector",1,0);
  add("goldStorage",1,0);add("elixirStorage",1,0);add("barracks",1,0);
  add("camp",1,0);add("cannon",1,0);add("archerTower",1,0);add("walls",1,0);
  var army={},levels={};
  BUILDER_TROOP_ORDER.forEach(function(k){army[k]=0;levels[k]=1;});
  army.furyBlade=12;
  return {gold:1200,elixir:1200,trophies:120,buildings:b,nextUid:uid,
    army:army,queue:[],trainT:0,troopLevels:levels,
    heroLevels:{brassGolem:1,sakuraCopter:1},heroJobs:{},
    clockUntil:0,clockReadyAt:0,lastTick:Date.now(),claimed:{},
    versusLog:[],stats:{trained:0,upgrades:0,built:0,versus:0,wins:0,draws:0,stars:0,
      gearUps:0,clockUses:0,heroUpgrades:0,lootGold:0,lootElixir:0}};
}
function defaultCapitalState(){
  var districts={};
  CAPITAL_DISTRICT_ORDER.forEach(function(id,i){
    districts[id]={level:i===0?1:0,progress:0,claimedLevel:0,bestStars:0};
  });
  var army={};CAPITAL_TROOP_ORDER.forEach(function(k){army[k]=0;});
  army.superBlade=6;army.petalRam=2;
  return {gold:1200,districts:districts,army:army,attacksLeft:5,attacksDate:"",
    lastGuildDay:"",guildContributed:0,raidLog:[],
    stats:{raids:0,wins:0,stars:0,medals:0,contributed:0}};
}
function sanitizeBuilderState(raw){
  var d=defaultBuilderState();
  if(!raw||typeof raw!=="object")return d;
  d.gold=expNum(raw.gold,0,999999);d.elixir=expNum(raw.elixir,0,999999);
  d.trophies=expNum(raw.trophies,0,999999);
  if(Array.isArray(raw.buildings)&&raw.buildings.length){
    var used={},list=[],maxUid=0;
    raw.buildings.forEach(function(sb){
      if(!sb||!BUILDER_BUILDINGS[sb.type])return;
      var slots=BUILDER_SLOTS[sb.type]||[[50,34]];
      var slot=expNum(sb.slot,0,slots.length-1);
      if(used[sb.type+":"+slot]){
        slot=-1;
        for(var i=0;i<slots.length;i++)if(!used[sb.type+":"+i]){slot=i;break;}
        if(slot<0)return;
      }
      used[sb.type+":"+slot]=1;
      var uid=expNum(sb.uid,1,999999);
      if(list.some(function(x){return x.uid===uid;}))uid=100000+list.length;
      maxUid=Math.max(maxUid,uid);
      var b=builderBuilding(uid,sb.type,expNum(sb.level,1,10),slot);
      b.gear=!!sb.gear&&!!BUILDER_BUILDINGS[sb.type].gear;
      b.stored=Math.max(0,Math.min(99999,Number(sb.stored)||0));
      if(sb.job&&typeof sb.job==="object"&&(sb.job.kind==="build"||sb.job.kind==="upgrade"||sb.job.kind==="gear"))
        b.job={kind:sb.job.kind,t:Math.max(0,Number(sb.job.t)||0),dur:Math.max(1,Number(sb.job.dur)||10)};
      list.push(b);
    });
    if(list.some(function(b){return b.type==="hall";})){d.buildings=list;d.nextUid=maxUid+1;}
  }
  if(raw.army&&typeof raw.army==="object")BUILDER_TROOP_ORDER.forEach(function(k){
    d.army[k]=expNum(raw.army[k],0,200);});
  if(Array.isArray(raw.queue))d.queue=raw.queue.filter(function(k){return !!BUILDER_TROOPS[k];}).slice(0,60);
  d.trainT=Math.max(0,Number(raw.trainT)||0);
  if(raw.troopLevels)BUILDER_TROOP_ORDER.forEach(function(k){
    d.troopLevels[k]=expNum(raw.troopLevels[k],1,10);});
  if(raw.heroLevels)BUILDER_HERO_ORDER.forEach(function(k){
    d.heroLevels[k]=expNum(raw.heroLevels[k],1,15);});
  if(raw.heroJobs&&typeof raw.heroJobs==="object")BUILDER_HERO_ORDER.forEach(function(k){
    var j=raw.heroJobs[k];
    if(j&&typeof j==="object")d.heroJobs[k]={t:Math.max(0,Number(j.t)||0),dur:Math.max(1,Number(j.dur)||10)};
  });
  d.clockUntil=Math.max(0,Number(raw.clockUntil)||0);
  d.clockReadyAt=Math.max(0,Number(raw.clockReadyAt)||0);
  d.lastTick=Math.max(0,Number(raw.lastTick)||Date.now());
  if(raw.claimed&&typeof raw.claimed==="object")d.claimed=raw.claimed;
  if(Array.isArray(raw.versusLog))d.versusLog=raw.versusLog.filter(function(e){return e&&typeof e.pct==="number";}).slice(0,10);
  if(raw.stats)Object.keys(d.stats).forEach(function(k){d.stats[k]=expNum(raw.stats[k],0,9999999);});
  return d;
}
function sanitizeCapitalState(raw){
  var d=defaultCapitalState();
  if(!raw||typeof raw!=="object")return d;
  d.gold=expNum(raw.gold,0,9999999);
  if(raw.districts)CAPITAL_DISTRICT_ORDER.forEach(function(id){
    var r=raw.districts[id];if(!r||typeof r!=="object")return;
    d.districts[id]={level:expNum(r.level,0,5),progress:expNum(r.progress,0,999999),
      claimedLevel:expNum(r.claimedLevel,0,5),bestStars:expNum(r.bestStars,0,3)};
  });
  if(d.districts.peak.level<1)d.districts.peak.level=1;
  if(raw.army)CAPITAL_TROOP_ORDER.forEach(function(k){d.army[k]=expNum(raw.army[k],0,60);});
  d.attacksLeft=expNum(raw.attacksLeft,0,5);
  d.attacksDate=typeof raw.attacksDate==="string"?raw.attacksDate:"";
  d.lastGuildDay=typeof raw.lastGuildDay==="string"?raw.lastGuildDay:"";
  d.guildContributed=expNum(raw.guildContributed,0,9999999);
  if(Array.isArray(raw.raidLog))d.raidLog=raw.raidLog.filter(function(e){return e&&typeof e.pct==="number";}).slice(0,10);
  if(raw.stats)Object.keys(d.stats).forEach(function(k){d.stats[k]=expNum(raw.stats[k],0,9999999);});
  return d;
}
function sanitizeExpedition(st,d){
  st.builder=sanitizeBuilderState(d&&d.builder);
  st.capital=sanitizeCapitalState(d&&d.capital);
  /* offline Builder Base progress (max 8h), same spirit as home village */
  var elapsed=Math.min(8*3600,Math.max(0,(Date.now()-(st.builder.lastTick||Date.now()))/1000));
  if(elapsed>5)advanceBuilderState(st.builder,elapsed);
  st.builder.lastTick=Date.now();
  refreshCapitalDay(st.capital);
}
function builderHallLevel(){
  if(!S||!S.builder)return 1;
  var h=S.builder.buildings.filter(function(b){return b.type==="hall";})[0];
  return h?h.level:1;
}
function builderCapacity(res){
  var cap=2500+700*builderHallLevel();
  S.builder.buildings.forEach(function(b){
    if(b.job&&b.job.kind==="build")return;
    if(res==="gold"&&b.type==="goldStorage")cap+=2200*b.level;
    if(res==="elixir"&&b.type==="elixirStorage")cap+=2200*b.level;
  });
  return cap;
}
function builderCampCapacity(){
  var cap=24+6*builderHallLevel();
  S.builder.buildings.forEach(function(b){
    if(b.type==="camp"&&!(b.job&&b.job.kind==="build"))cap+=14+6*b.level;
  });
  return cap;
}
function builderHousingUsed(){
  var u=0;
  BUILDER_TROOP_ORDER.forEach(function(k){u+=(S.builder.army[k]||0)*BUILDER_TROOPS[k].housing;});
  S.builder.queue.forEach(function(k){u+=BUILDER_TROOPS[k].housing;});
  return u;
}
function builderClockMul(state){
  state=state||S.builder;
  return state.clockUntil>Date.now()?10:1;
}
function builderProdRate(b){
  return 1.6*b.level*(1+0.12*builderHallLevel());
}
function builderCollectorCap(b){return 500+450*b.level;}
function advanceBuilderState(B,seconds){
  if(!B||seconds<=0)return;
  var mul=builderClockMul(B);
  B.buildings.forEach(function(b){
    var def=BUILDER_BUILDINGS[b.type];
    if(def.prod&&!(b.job&&b.job.kind==="build"))
      b.stored=Math.min(builderCollectorCap(b),b.stored+builderProdRate(b)*seconds*mul);
    if(b.job){
      b.job.t+=seconds*mul;
      if(b.job.t>=b.job.dur){
        var kind=b.job.kind;b.job=null;
        if(kind==="upgrade"){b.level=Math.min(10,b.level+1);B.stats.upgrades++;}
        else if(kind==="gear"){b.gear=true;B.stats.gearUps++;}
        else B.stats.built++;
      }
    }
  });
  BUILDER_HERO_ORDER.forEach(function(k){
    var j=B.heroJobs[k];if(!j)return;
    j.t+=seconds*mul;
    if(j.t>=j.dur){B.heroJobs[k]=null;B.heroLevels[k]=Math.min(15,(B.heroLevels[k]||1)+1);B.stats.heroUpgrades++;}
  });
  var barracks=B.buildings.filter(function(b){return b.type==="barracks";})[0];
  var trainSpeed=(barracks?0.8+0.25*barracks.level:1)*mul;
  B.trainT+=seconds*trainSpeed;
  var guard=0;
  while(B.queue.length&&guard++<80){
    var kind=B.queue[0],def=BUILDER_TROOPS[kind];
    if(B.trainT>=def.time){
      B.trainT-=def.time;
      B.queue.shift();B.army[kind]=(B.army[kind]||0)+1;B.stats.trained++;
    }else break;
  }
  if(!B.queue.length)B.trainT=0;
}
function tickBuilder(){
  if(!S||!S.builder)return;
  var now=Date.now();
  var elapsed=Math.min(3600,Math.max(0,(now-(S.builder.lastTick||now))/1000));
  if(elapsed>0)advanceBuilderState(S.builder,elapsed);
  S.builder.lastTick=now;
}
function builderDefensePower(){
  if(!S||!S.builder)return 0;
  var p=0;
  S.builder.buildings.forEach(function(b){
    if(b.job&&b.job.kind==="build")return;
    var def=BUILDER_BUILDINGS[b.type];
    var dps=b.gear&&def.gear?def.gear.dps:(def.dps||0);
    p+=dps*(1+0.22*(b.level-1))*2.2;
    if(b.type==="guardPost")p+=90*b.level;
    if(b.type==="walls")p+=45*b.level;
    if(b.type==="mineTrap")p+=25*b.level;
    if(b.type==="hall")p+=60*b.level;
  });
  return Math.round(p);
}
function capitalLevel(C){
  C=C||(typeof S!=="undefined"&&S?S.capital:null);
  if(!C)return 1;
  var total=0;
  CAPITAL_DISTRICT_ORDER.forEach(function(id){total+=C.districts[id].level;});
  return Math.max(1,Math.min(10,1+Math.floor(total/4)));
}
function districtNeed(id,level){
  var idx=CAPITAL_DISTRICT_ORDER.indexOf(id);
  return Math.round((700+idx*260)*Math.pow(1.75,Math.max(0,level-1))/10)*10;
}
function districtUnlocked(id,C){
  if(id==="peak")return true;
  C=C||(typeof S!=="undefined"&&S?S.capital:null);
  if(!C)return false;
  var idx=CAPITAL_DISTRICT_ORDER.indexOf(id);
  var prev=CAPITAL_DISTRICT_ORDER[idx-1];
  return C.districts[prev].level>=1||C.districts[id].level>=1;
}
function capitalArmyCapacity(){
  var total=0;
  CAPITAL_DISTRICT_ORDER.forEach(function(id){total+=S.capital.districts[id].level;});
  return 90+total*14;
}
function capitalHousingUsed(){
  var u=0;
  CAPITAL_TROOP_ORDER.forEach(function(k){u+=(S.capital.army[k]||0)*CAPITAL_TROOPS[k].housing;});
  return u;
}
function capitalTroopUnlocked(kind){
  var d=CAPITAL_TROOPS[kind].district;
  return S.capital.districts[d].level>=1;
}
function grantCapitalGold(n,why){
  if(!S)return 0;
  if(!S.capital)S.capital=defaultCapitalState();
  n=Math.max(0,Math.round(n||0));
  S.capital.gold+=n;
  if(S.stats)S.stats.capitalGoldEarned=(S.stats.capitalGoldEarned||0)+n;
  return n;
}
function refreshCapitalDay(C){
  C=C||(S&&S.capital);if(!C)return;
  var today=new Date().toDateString();
  if(C.attacksDate!==today){C.attacksDate=today;C.attacksLeft=5;}
  if(C.lastGuildDay&&C.lastGuildDay!==today){
    /* simulated guild members contribute while you are away */
    var gift=180+40*capitalLevel(C);
    var target=CAPITAL_DISTRICT_ORDER.filter(function(id){
      return districtUnlocked(id,C)&&C.districts[id].level<5;})[0];
    if(target){
      C.districts[target].progress+=gift;
      C.guildContributed+=gift;
      checkDistrictLevel(C,target);
    }
  }
  C.lastGuildDay=today;
}
function checkDistrictLevel(C,id){
  var d=C.districts[id],leveled=0;
  while(d.level<5&&d.progress>=districtNeed(id,d.level+1)){
    d.progress-=districtNeed(id,d.level+1);
    d.level++;leveled++;
  }
  if(d.level>=5)d.progress=0;
  return leveled;
}

