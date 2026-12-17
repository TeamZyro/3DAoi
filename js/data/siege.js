/* Aoi Kingdom — Siege machines + squads data and helpers
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ================= Phase 8: SIEGE MACHINES + SQUADS =================
   9 siege machines (build ONE in the Siege Workshop, 1 per raid,
   levels 1-5) and 12 preset squads (Squad Barracks: train the whole
   squad as one housing block, deploy as one card in formation).
   Original Aoi names/models. */
var SIEGE_ORDER=["ram","stoneBlimp","stoneCart","skyBalloon","logLauncher",
  "flameFlinger","battleDrill","troopLauncher","skyShip"];
var SIEGES={
  ram:{name:"Crystal Ram",short:"Ram",coreReq:4,hp:3000,dps:92,speed:1.28,range:1.55,
    wallMul:3.2,cost:450,time:20,color:"#ffb35c",tag:"CORE RAM",carries:true,
    desc:"Armored ram that smashes defenses and walls (x3.2 vs walls), carries Guild troops inside and breaks open at the Core."},
  stoneBlimp:{name:"Stone Blimp",short:"Blimp",coreReq:5,hp:2400,dps:115,speed:1.95,range:1.2,
    flying:true,cost:650,time:26,color:"#8a7ab0",tag:"BOMB BLIMP",carries:true,
    desc:"A stone-hulled blimp that flies straight for the Core dropping splash bombs, carries Guild troops and crashes into the Core."},
  stoneCart:{name:"Stone Cart",short:"Cart",coreReq:5,hp:2850,dps:105,speed:1.75,range:1.4,
    wallMul:2,cost:600,time:24,color:"#9aa4b8",tag:"WALL JUMP",carries:true,
    desc:"A spring-legged stone cart that JUMPS walls to hunt defenses. Every landing quakes the ground, and it quakes again when destroyed. Carries Guild troops."},
  skyBalloon:{name:"Sky Siege Balloon",short:"Sky Siege",coreReq:6,hp:2250,dps:95,speed:0,range:7.5,
    flying:true,parked:true,cost:700,time:28,color:"#f0442e",tag:"SPAWNER",
    desc:"Parks where you deploy it: keeps spawning Petal Swordsmen and drops a heavy bomb on the nearest building in range."},
  logLauncher:{name:"Petal Log Launcher",short:"Log",coreReq:6,hp:1950,dps:105,speed:1.15,range:6.8,
    wallMul:2,cost:750,time:30,color:"#37b58a",tag:"ROLLING LOGS",
    desc:"Rolls giant petal logs through everything in a line — walls take x2 damage. It creeps forward until buildings are in range."},
  flameFlinger:{name:"Flame Flinger",short:"Flame",coreReq:7,hp:1750,dps:155,speed:1.1,range:7.6,
    splash:1.9,cost:850,time:32,color:"#ff6b1a",tag:"LONG RANGE",
    desc:"Hurls huge splash fireballs from farther than most towers reach. Fragile up close — protect it with tanks."},
  battleDrill:{name:"Battle Drill",short:"Drill",coreReq:7,hp:2650,dps:145,speed:2.05,range:1.45,
    cost:900,time:34,color:"#ffb35c",tag:"BURROW STUN",
    desc:"Burrows underground (untargetable) straight to the Core, pops up STUNNING nearby defenses, then drills the Core itself."},
  troopLauncher:{name:"Troop Launcher",short:"Launcher",coreReq:7,hp:1850,dps:0,speed:0,range:11,
    parked:true,cost:800,time:30,color:"#2a7ad8",tag:"CATAPULT",
    desc:"A parked catapult that flings your troops OVER the walls toward the Core, one after another. Deploy it behind your army."},
  skyShip:{name:"Sky Ship",short:"Sky Ship",coreReq:8,hp:3450,dps:135,speed:1.4,range:1.4,
    flying:true,cost:1100,time:40,color:"#5c8aff",tag:"AIRSHIP",carries:true,
    desc:"A royal airship that sails to the Core dropping bombs and troops along the way, carries Guild troops, and hovers over the Core raining fire."}
};
function isSiegeKind(kind){return SIEGE_ORDER.indexOf(kind)>=0;}
function siegeLevelOf(kind){
  var lv=S&&S.siege&&S.siege.levels?Number(S.siege.levels[kind]):1;
  return isFinite(lv)&&lv>=1?Math.min(5,Math.floor(lv)):1;
}
function siegeMaxLevel(kind){return Math.max(1,Math.min(5,coreLevel()-2));}
function siegeUpgradeCost(kind){
  return {elixir:Math.round(520*Math.pow(1.65,siegeLevelOf(kind)-1)/10)*10};
}
function siegeBuildTime(kind){
  var ws=buildingOf("workshop");
  return Math.max(8,SIEGES[kind].time-2*((ws?ws.level:1)-1));
}
function siegeReadyKind(){
  return S&&S.siege&&S.siege.ready&&isSiegeKind(S.siege.readyKind)?S.siege.readyKind:null;
}
var SQUAD_ORDER=["archerSquad","knightSquad","wizardSquad","hopperSquad","balloonSquad",
  "impSquad","witchSquad","paladinSquad","minerSquad","dragonSquad","valkyrieSquad","lootSquad"];
var SQUADS={
  archerSquad:{name:"Archer Squad",short:"Archers",coreReq:6,color:"#ff5f9e",lead:"archer",
    comp:{archer:8,knight:2},desc:"A firing line of Sakura Archers screened by two Blade Knights."},
  knightSquad:{name:"Knight Squad",short:"Knights",coreReq:6,color:"#7cc6f5",lead:"knight",
    comp:{knight:6,swordsman:2},desc:"Six Blade Knights with Petal Swordsmen on the flanks — a solid front line."},
  wizardSquad:{name:"Wizard Squad",short:"Wizards",coreReq:6,color:"#7b4fd0",lead:"wizard",
    comp:{wizard:3,swordsman:4},desc:"Three Crystal Wizards splashing from behind a swordsman screen."},
  hopperSquad:{name:"Hopper Squad",short:"Hoppers",coreReq:6,color:"#ff8fd0",lead:"hopper",
    comp:{hopper:5},desc:"Five Sakura Hoppers leap the walls together and hunt defenses."},
  balloonSquad:{name:"Balloon Squad",short:"Balloons",coreReq:7,color:"#f0442e",lead:"balloon",
    comp:{balloon:3,darkImp:2},desc:"Three Sky Balloons with Dark Imp escorts bombing defenses from above."},
  impSquad:{name:"Imp Squad",short:"Imps",coreReq:6,color:"#b07fe8",lead:"darkImp",
    comp:{darkImp:10},desc:"A swarm of ten Dark Imps — spread them out against splash towers!"},
  witchSquad:{name:"Witch Squad",short:"Witches",coreReq:7,color:"#7b4fd0",lead:"witch",
    comp:{witch:1,valkyrie:2,swordsman:4},desc:"A Skeleton Witch raising skeletons behind spinning Petal Valkyries."},
  paladinSquad:{name:"Paladin Squad",short:"Paladin",coreReq:7,color:"#ffe97a",lead:"paladin",
    comp:{paladin:1,archer:4},desc:"A Crystal Paladin tank with four Sakura Archers shooting over his shoulders."},
  minerSquad:{name:"Miner Squad",short:"Miners",coreReq:7,color:"#ffb35c",lead:"miner",
    comp:{miner:4},desc:"Four Tunnel Miners burrow under the walls and pop up inside the base."},
  dragonSquad:{name:"Dragon Squad",short:"Dragons",coreReq:7,color:"#ff4fa3",lead:"dragon",
    comp:{dragon:2,babyDragon:1},desc:"Two Sakura Dragons and a Baby Dragon — a wall of pink fire."},
  valkyrieSquad:{name:"Valkyrie Squad",short:"Valkyries",coreReq:7,color:"#e05a8a",lead:"valkyrie",
    comp:{valkyrie:4},desc:"Four Petal Valkyries spinning through building clusters."},
  lootSquad:{name:"Loot Squad",short:"Looters",coreReq:8,color:"#ffd21c",lead:"lootRunner",
    comp:{lootRunner:10,wallSapper:2},desc:"Ten Loot Runners (x2 vs storages) plus Wall Sappers to blow the gate open."}
};
function isSquadId(id){return SQUAD_ORDER.indexOf(id)>=0;}
function squadHousing(id){
  var n=0,comp=SQUADS[id].comp;
  Object.keys(comp).forEach(function(k){n+=comp[k]*(TROOPS[k]?TROOPS[k].housing:1);});
  return n;
}
function squadTroopCount(id){
  var n=0,comp=SQUADS[id].comp;
  Object.keys(comp).forEach(function(k){n+=comp[k];});
  return n;
}
function squadCost(id){
  var cost={},comp=SQUADS[id].comp;
  Object.keys(comp).forEach(function(k){
    var c=troopTrainCost(k);
    Object.keys(c).forEach(function(r){cost[r]=(cost[r]||0)+c[r]*comp[k];});
  });
  Object.keys(cost).forEach(function(r){cost[r]=Math.max(1,Math.round(cost[r]*0.9));});
  return cost;
}
function squadTrainTime(id){
  var sb=buildingOf("squadBarracks");
  var base=6+squadHousing(id)*0.55;
  return Math.max(4,Math.round(base/(1+0.22*((sb?sb.level:1)-1))));
}
function squadCompText(id){
  var comp=SQUADS[id].comp;
  return Object.keys(comp).map(function(k){
    return comp[k]+" "+(TROOPS[k]?TROOPS[k].short:k);}).join(" + ");
}
function squadReadyCount(id){return S&&S.squads&&S.squads.counts?(S.squads.counts[id]||0):0;}
function squadQueueCount(id){
  return S&&S.squads&&Array.isArray(S.squads.queue)?
    S.squads.queue.filter(function(q){return q===id;}).length:0;
}
function squadsReadyTotal(){
  var n=0;SQUAD_ORDER.forEach(function(id){n+=squadReadyCount(id);});return n;
}

var HERO_EQUIP={
  blade:{name:"Crystal Blade", desc:"+25% Queen damage", dmgMul:1.25, hpMul:1, speedMul:1},
  cloak:{name:"Sakura Cloak", desc:"+30% Queen HP, +12% speed", dmgMul:1, hpMul:1.3, speedMul:1.12}
};

