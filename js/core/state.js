/* Aoi Kingdom — Game state, default state, economy/capacity helpers
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ============================== STATE ============================== */
var S=null, mode="home", enemyIdx=0, enemyBuildings=[], enemyCfg=null;
var battle=null, placing=null, moving=null, selectedId=null, selectedTroop=null;
var editMode=false, editSnapshot=null, trayPlacing=null, selectedRow=null, dragState=null;
var moveSession=null, buildingPops=[];
var tutorialStep=0, muted=false, musicMuted=false, voiceMuted=false, uid=1, qualityMode="auto", qualityStep=0, maxParticles=220, batterySaver=false;
var themeMode="auto", nightFactor=0, nightTarget=0; /* day | night | auto (by clock) */
var TUTORIAL=[
  "Step 1/5 · COLLECT: Tap the bubble on a Gold Mine or Elixir Spring to collect gold and elixir!",
  "Step 2/5 · BUILD: Tap BUILD and place a new building on a green spot. Tip: press and hold any building to move it, or tap ✋ EDIT to redesign your village.",
  "Step 3/5 · TRAIN: Tap ARMY and train a troop. You can also brew spells and do Lab research there.",
  "Step 4/5 · ATTACK: Tap ATTACK, then play Story Level 1. Deploy outside the red line and use the Queen's ✦ CRYSTAL NOVA!",
  "Step 5/5 · UPGRADE: Tap the Crystal Core (or any building) and choose Upgrade. Core Lv 2 unlocks the Crystal Lab, Spell Forge, Sakura Mortar and Sky Cannon — see MORE → Roadmap!"
];
function mkBuilding(type,x,z,level){
  var t=TYPES[type];
  return {id:uid++,type:type,x:x,z:z,level:level||1,
    hp:Math.round(t.hp*(1+0.35*((level||1)-1))), maxHp:Math.round(t.hp*(1+0.35*((level||1)-1))),
    stored:(t.prod?10:0), upgrading:null, mesh:null, bar:null, bubble:null, hammer:null,
    dead:false, cool:0, head:null, crystal:null, flag:null, flame:null, spin:null,
    mode:(typeof DEF_MODES!=="undefined"&&DEF_MODES[type])?DEF_MODES[type].def:null,
    revealed:false, awake:false, beamT:0, beamTarget:null};
}
function defaultState(){
  uid=1;
  var b=[];
  function add(t,x,z,l){b.push(mkBuilding(t,x,z,l||1));}
  /* Level-by-level start: only the basics. Everything else is bought /
     built by the player as the Crystal Core levels up (see Roadmap). */
  add("core",20,20,1);
  add("goldMine",14,20); add("elixirCol",27,20);
  add("barracks",17,29); add("camp",24,29);
  // a few starter walls in front of the Core — buy more in BUILD
  for(var x=17;x<=24;x++){ if(x!==20&&x!==21)add("wall",x,16); }
  add("wall",17,17);add("wall",24,17);
  // sakura groves in the corners + edges
  add("tree",2,2);add("tree",5,3);add("tree",2,6);add("tree",7,2);add("tree",3,10);add("tree",9,5);
  add("tree",37,2);add("tree",41,4);add("tree",35,5);add("tree",40,8);add("tree",33,2);
  add("tree",2,38);add("tree",5,41);add("tree",9,39);add("tree",3,34);
  add("tree",38,40);add("tree",41,36);add("tree",34,41);
  add("tree",2,20);add("tree",41,20);add("tree",18,4);add("tree",8,40);add("tree",12,38);add("tree",31,7);
  add("rock",12,6);add("rock",36,30);add("rock",5,26);add("rock",38,13);add("rock",14,40);add("rock",29,4);
  // pond + hills, flower beds, lamps, garden fences
  add("pond",36,35); add("hill",38,23); add("hill",4,13);
  add("flower",11,11);add("flower",32,11);add("flower",11,32);add("flower",31,31);
  add("flower",10,36);add("flower",28,6);add("flower",6,22);add("flower",37,17);
  add("flower",19,10);add("flower",11,39);
  add("lamp",19,7);add("lamp",24,7);add("lamp",12,36);add("lamp",34,34);
  add("lamp",7,17);add("lamp",7,25);add("lamp",36,17);add("lamp",36,26);
  add("fence",12,37);add("fence",13,37);add("fence",14,37);
  add("fence",30,14);add("fence",31,14);
  add("flower",18,18);add("lamp",25,18);add("lamp",17,23);add("flower",25,25);
  add("tree",13,10);add("tree",30,10);add("tree",13,33);add("tree",31,33);
  add("flower",14,15);add("flower",29,15);add("flower",14,29);add("flower",29,29);
  add("lamp",13,21);add("lamp",30,21);add("fence",17,9);add("fence",18,9);
  add("fence",34,35);add("fence",35,35);add("rock",11,16);add("rock",32,27);
  add("tree",21,5);add("tree",8,12);add("tree",35,12);add("flower",36,39);
  return {villageName:"Aoi Kingdom",gold:250,elixir:250,gems:10,dark:0,medals:0,spark:0,ores:{petal:0,moon:0,star:0},trophies:0,xp:0,
    craft:{active:null,crafting:null,craftT:0,craftDur:0,swapReadyAt:0},revengeStacks:0,
    buildings:b, army:defaultArmy(), queue:[], trainT:0, starsWon:{},
    inventory:[], troopLv:defaultTroopLv(), heroLv:1,
    spells:{}, spellLv:defaultSpellLv(), spellQueue:[], spellT:0, research:null,
    campaignStars:{}, chapterRewards:{}, storyLoot:{}, layoutSlots:[null,null,null], activeLayout:0,
    shieldUntil:0, revengeList:[], battleLog:[], guildWar:null,
    armyPresets:[null,null,null], lastArmy:null, starBonus:{day:"",stars:0,claimed:false},
    guildChat:[], donation:{readyAt:0,pendingUntil:0,requests:0},
    gemBox:{nextAt:0,activeId:0}, layoutUndo:null,
    defenseLog:[], claimed:{}, lastDaily:"",
    guild:{troops:[],type:"mixed",readyAt:0,requests:0},
    heroEquip:"blade", heroAbilityLv:1, heroTraining:null, abilityTraining:null,
    heroLevels:defaultHeroLevels(), heroTrainingBy:{}, heroSelected:["hero"],
    heroPets:{}, petLevels:defaultPetLevels(), petTraining:{},
    equipment:defaultEquipment(), heroEquipment:defaultHeroEquipment(),
    siege:{ready:0,readyKind:null,queue:0,queueKind:null,t:0,dur:0,levels:{}}, squads:{counts:{},queue:[],t:0}, siegeKinds:{}, leagueTier:0, daily:null, superBoosts:{},
    bag:defaultBag(), boosts:defaultBoosts(), helpers:defaultHelpers(), collections:defaultCollections(),
    builder:defaultBuilderState(), capital:defaultCapitalState(),
    stats:{collects:0,moves:0,upgrades:0,cleared:0,raids:0,wins:0,trained:0,built:0,edited:0,spellsCast:0,heroUsed:0,
      healerTrained:0,bomberTrained:0,riderTrained:0,frostBuilt:0,petalBuilt:0,vaultBuilt:0,skyMineBuilt:0,decorPlaced:0,
      lootStolen:0,wallsBuilt:0,defUpgrades:0,starsTotal:0,guildRequests:0,guildDeployed:0,
      freezeCast:0,jumpCast:0,siegeDeployed:0,dailyDone:0,wardenDeployed:0,defDestroyed:0,medalsEarned:0,oresEarned:0,darkLooted:0,newBuilt:0,newDefBuilt:0,newTrapBuilt:0,
      sparkEarned:0,craftedCount:0,revengePeak:0,newTroopsTrained:0,darkTrained:0,superTrained:0,boostsBought:0,
      newSpellsCast:0,darkSpellsCast:0,eventSpellsCast:0,cloneCast:0,reviveCast:0,invisCast:0,totemCast:0,heroicCast:0,recallCast:0,poisonCast:0,quakeCast:0,spellResearchDone:0,eventSpellsEarned:0,
      heroAbilitiesUsed:0,heroesDeployed:0,petsDeployed:0,petRevives:0,equipUnlocked:0,equipUpgrades:0,heroTrained:0,petTrained:0,siegeUpgrades:0,squadsTrained:0,squadsDeployed:0,
      itemsUsed:0,itemsSold:0,snacksUsed:0,helpersHired:0,alchemyDone:0,skinsOwned:0,eventTroopsTrained:0,emotesUsed:0,wallRingsUsed:0,
      builderVersus:0,builderWins:0,capitalRaids:0,capitalStars:0,capitalContributed:0,capitalGoldEarned:0}};
}
function cleanVillageName(v){
  v=String(v==null?"":v).replace(/[^A-Za-z0-9 '\-]/g," ").replace(/\s+/g," ").trim().slice(0,18).trim();
  return v||"Aoi Kingdom";
}
function escHtml(v){return String(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function totalStars(){
  var n=0;for(var i=0;i<30;i++)n+=S.campaignStars[i]||0;
  for(var j=0;j<3;j++)n+=S.starsWon[j]||0;return n;
}
function levelOf(){return 1+Math.floor(Math.sqrt(S.xp/60));}
function capacity(res){
  var cl=coreLevel();
  if(res==="dark"){
    var dcap=cl>=3?400+200*(cl-3):0;
    S.buildings.forEach(function(b){if(b.type==="darkVault")dcap+=600*b.level;});
    return dcap;
  }
  var cap=2000+750*(cl-1), storeType=res==="gold"?"goldStore":"elixirStore";
  S.buildings.forEach(function(b){
    if(b.type===storeType)cap+=900*b.level;
    if(b.type==="crystalVault")cap+=1400*b.level;
  });
  return cap;
}
function prodRate(b){return (TYPES[b.type].prod==="dark"?0.55*b.level:0.45*b.level)*resourceBoostMul();}
function guardianMulFor(list){
  var m=1;(list||S.buildings).forEach(function(b){
    if(b.type==="guardianShrine"&&!b.upgrading)m+=0.04*b.level;});
  return m;
}
function buildingOf(type){return S.buildings.filter(function(b){return b.type===type&&!b.upgrading;})[0]||null;}
function collectorCap(b,cl){
  if(TYPES[b.type].prod==="dark")return 800+600*(b.level-1)+300*Math.max(0,(cl||coreLevel())-3);
  return 2400+1800*(b.level-1)+600*((cl||coreLevel())-1);
}
function campUnitCapacity(b){return 30+8*b.level;} /* Lv1=38: starter army uses 28, room to train in tutorial */
function campCapacity(){
  var c=0;S.buildings.forEach(function(b){if(b.type==="camp")c+=campUnitCapacity(b);});return c||32;
}
function housingUsed(){
  var u=0;TROOP_ORDER.forEach(function(k){u+=(S.army[k]||0)*TROOPS[k].housing;});
  S.queue.forEach(function(q){if(TROOPS[q])u+=TROOPS[q].housing;});
  SQUAD_ORDER.forEach(function(id){
    u+=(squadReadyCount(id)+squadQueueCount(id))*squadHousing(id);});
  return u;
}
function armyTotal(){
  var n=0;TROOP_ORDER.forEach(function(k){n+=S.army[k]||0;});
  SQUAD_ORDER.forEach(function(id){n+=squadReadyCount(id)*squadTroopCount(id);});
  return n;
}
function deployableTotal(){
  if(!battle)return 0;
  var n=(battle.guildLeft||0)+(battle.siegeLeft||0);
  if(battle.squadLeft)SQUAD_ORDER.forEach(function(id){n+=battle.squadLeft[id]||0;});
  if(battle.heroLeftBy)HERO_ORDER.forEach(function(k){n+=battle.heroLeftBy[k]||0;});
  else n+=(battle.heroLeft||0)+(battle.wardenLeft||0);
  TROOP_ORDER.forEach(function(k){n+=battle.deployable[k]||0;});
  return n;
}
function coreBuilding(){return S.buildings.filter(function(b){return b.type==="core";})[0]||null;}
function coreLevel(){var c=coreBuilding();return c?c.level:1;}
function allowedMax(type){
  var t=TYPES[type];if(!t||!t.max)return 0;
  var cl=coreLevel();
  if(type==="wall")return [72,94,116,132,140,152,164,176][cl-1];
  if(type==="crystalVault")return cl>=7?3:cl>=5?2:cl>=4?1:0;
  if(type==="darkDrill")return cl>=7?3:cl>=5?2:cl>=3?1:0;
  if(type==="darkVault")return cl>=7?2:cl>=3?1:0;
  if(type==="frostTower")return cl>=8?5:cl>=5?4:cl>=4?3:cl>=3?2:0;
  if(type==="petalTower")return cl>=8?5:cl>=5?4:cl>=4?3:cl>=3?2:0;
  if(type==="skyMine")return cl>=8?10:cl>=5?8:cl>=4?6:cl>=3?4:0;
  if(t.trap)return Math.min(t.max,2+cl*2);
  if(t.deco)return t.max;
  if(type==="camp")return [1,2,3,3,3,4,4,4][cl-1];
  if(type==="barracks")return Math.min(t.max,cl+1);
  return Math.min(t.max,1+cl);
}
function buildersTotal(){return 1+S.buildings.filter(function(b){return b.type==="hut";}).length+apprenticeSlots();}
function buildersBusy(){return S.buildings.filter(function(b){return b.upgrading||b.clearing;}).length;}
function buildersFree(){return Math.max(0,buildersTotal()-buildersBusy());}
function trainSpeed(){var s=0;S.buildings.forEach(function(b){if(b.type==="barracks")s+=b.level;});return Math.max(1,s)*trainingBoostMul();}
function brewSpeedFor(kind){
  var type=SPELLS[kind]&&SPELLS[kind].kind==="dark"?"darkSpellForge":"spellForge";
  var f=S.buildings.filter(function(b){return b.type===type;})[0];
  return (f?1+0.5*(f.level-1):1)*trainingBoostMul();
}
function brewSpeed(){return brewSpeedFor(S.spellQueue&&S.spellQueue[0]);}
function researchSpeed(){var f=S.buildings.filter(function(b){return b.type==="lab";})[0];return (f?1+0.5*(f.level-1):1)*labHelperMul()*researchBoostMul();}
function builderSpeed(){var s=1;S.buildings.forEach(function(b){if(b.type==="hut")s+=0.2*(b.level-1);});return s*builderHelperMul()*builderBoostMul();}
/* Spell housing: elixir/event spells = 2 slots, dark spells = 1 slot.
   Spell Forge Lv 1 = 8 slots (the starter loadout), +1 per level;
   Dark Spell Forge adds 1 + level (Lv 1 = +2). Total capped at 16 slots. */
function spellCapacity(){
  var f=S.buildings.filter(function(b){return b.type==="spellForge";})[0];
  var d=S.buildings.filter(function(b){return b.type==="darkSpellForge";})[0];
  return Math.min(16,(f?7+f.level:6)+(d?1+d.level:0));
}
function spellsHeld(){
  var n=0;
  SPELL_ORDER.forEach(function(k){n+=(S.spells[k]||0)*spellHousing(k);});
  (S.spellQueue||[]).forEach(function(k){n+=spellHousing(k);});
  return n;
}
function spellsCount(){var n=0;SPELL_ORDER.forEach(function(k){n+=S.spells[k]||0;});return n;}
function spellHeldCount(kind){
  return (S.spells[kind]||0)+(S.spellQueue||[]).filter(function(q){return q===kind;}).length;
}
function grantEventSpell(kind){
  if(!SPELLS[kind]||SPELLS[kind].kind!=="event")return false;
  if((SPELLS[kind].coreReq||1)>coreLevel()){
    gain("gems",8);
    flashToast("🎁 Today's EVENT spell "+SPELLS[kind].name+" unlocks at Core Lv "+SPELLS[kind].coreReq+" — it turned into +8 💎 instead.");
    return false;
  }
  if(spellHeldCount(kind)>=(SPELLS[kind].cap||2)||
     spellsHeld()+spellHousing(kind)>spellCapacity()){
    gain("gems",8);
    flashToast("🎁 Event spell storage is full — the "+SPELLS[kind].name+" turned into +8 💎 instead. Cast a spell or upgrade a Forge!");
    return false;
  }
  S.spells[kind]=(S.spells[kind]||0)+1;
  S.stats.eventSpellsEarned=(S.stats.eventSpellsEarned||0)+1;
  flashToast("🎁 EVENT spell earned: "+SPELLS[kind].name+"! Drop it in your next raid (ARMY → Event Spells).");
  return true;
}
var troopStatsCache={};
function troopStats(kind){
  var snap=(typeof battle!=="undefined"&&battle&&battle.lvSnap&&mode==="attack")?battle.lvSnap:null;
  var cacheKey=kind+"|"+(snap?snap.heroLv+"|"+snap.core+"|"+
      TROOP_ORDER.map(function(k){return snap.troopLv[k]||1;}).join(",")
    :(S.heroLv||1)+"|"+coreLevel()+"|"+
      TROOP_ORDER.map(function(k){return (S.troopLv||{})[k]||1;}).join(","))+
    "|"+(S.heroEquip||"blade")+
    "|H"+HERO_ORDER.map(function(k){return heroLevelOf(k);}).join(",")+
    "|P"+PET_ORDER.map(function(k){return petLevelOf(k);}).join(",")+
    "|E"+HERO_ORDER.map(function(h){return equippedIds(h).map(function(id){
      return id+":"+equipLevelOf(id);}).join("+");}).join(";")+
    "|SG"+SIEGE_ORDER.map(function(k){return siegeLevelOf(k);}).join(",")+
    "|RB"+(typeof battle!=="undefined"&&battle&&battle.raidBoosts?
      (battle.raidBoosts.heroPower?"H":"")+(battle.raidBoosts.heroSnack?"h":"")+
      (battle.raidBoosts.troopPower?"T":"")+(battle.raidBoosts.powerSnack?"t":"")+
      (battle.raidBoosts.petPower?"P":""):"");
  if(troopStatsCache[cacheKey])return troopStatsCache[cacheKey];
  var result=troopStatsFresh(kind,snap);
  troopStatsCache[cacheKey]=result;
  return result;
}
function troopStatsFresh(kind,snap){
  if(isHeroKind(kind)){
    var hb=HEROES[kind], hlv=heroLevelOf(kind);
    if(typeof battle!=="undefined"&&battle&&battle.raidBoosts&&mode==="attack"){
      if(battle.raidBoosts.heroPower)hlv=10;
      else if(battle.raidBoosts.heroSnack)hlv=Math.min(10,hlv+2);
    }
    var hmul=1+(kind==="warden"?0.16:0.17)*(hlv-1);
    var agg=equipAggregate(kind);
    return {hp:Math.round(hb.hp*hmul*(1+agg.hp)),dps:Math.round(hb.dps*hmul*(1+agg.dmg)),
      heal:0,blast:0,wallMul:hb.wallMul||1,
      speed:+(hb.speed*(1+agg.speed)).toFixed(2),range:+(hb.range+agg.range).toFixed(2),
      flying:!!hb.flying,level:hlv,giant:false,
      auraHeal:hb.auraHeal?Math.round(hb.auraHeal*hmul*(1+agg.aura)):0,
      auraRadius:hb.auraRadius||0,splash:(hb.splash||0)+agg.splash,chain:0,lootMul:1,
      deathBomb:0,auraDps:Math.round(agg.auraDps*hmul),shieldMul:Math.max(0,1-agg.shield),
      regen:agg.regen,slowAura:agg.slowAura,rageAura:agg.rageAura};
  }
  if(isPetKind(kind)){
    var pb=PETS[kind], plv=petLevelOf(kind);
    if(typeof battle!=="undefined"&&battle&&battle.raidBoosts&&battle.raidBoosts.petPower&&mode==="attack")plv=10;
    var pmul=1+0.16*(plv-1);
    return {hp:Math.round(pb.hp*pmul),dps:Math.round(pb.dps*pmul),
      heal:Math.round((pb.heal||0)*pmul),blast:0,wallMul:pb.wallMul||1,
      speed:pb.speed,range:pb.range,flying:!!pb.flying,level:plv,giant:false,
      auraHeal:0,auraRadius:0,splash:pb.splash||0,chain:0,
      lootMul:kind==="greedyRaven"?1.12:1,deathBomb:0,auraDps:0,shieldMul:1,regen:0,slowAura:0,rageAura:0};
  }
  if(isSiegeKind(kind)){
    var sdef=SIEGES[kind], slv=siegeLevelOf(kind);
    var smul=1+0.16*(slv-1);
    return {hp:Math.round(sdef.hp*smul),dps:Math.round(sdef.dps*smul),heal:0,blast:0,
      wallMul:sdef.wallMul||1,speed:sdef.speed,range:sdef.range,flying:!!sdef.flying,
      level:slv,giant:false,splash:sdef.splash||0,chain:0,lootMul:1,deathBomb:0,
      auraDps:0,auraRadius:0};
  }
  var base=kind==="hero"?HERO:TROOPS[kind];
  var lvKind=(base&&base.super&&base.base)?base.base:kind; /* Super troops use the base troop Lab level */
  var lv=kind==="hero"?((snap?snap.heroLv:S.heroLv)||1):
    (((snap?snap.troopLv:S.troopLv)||{})[lvKind]||1);
  if(typeof battle!=="undefined"&&battle&&battle.raidBoosts&&mode==="attack"&&kind!=="hero"){
    if(battle.raidBoosts.troopPower)lv=MAXLVL;
    else if(battle.raidBoosts.powerSnack)lv=Math.min(MAXLVL,lv+1);
  }
  var mul=1+0.18*(lv-1);
  var giant=kind==="golem"&&lv>=3;
  var eq=null; /* hero equipment is aggregated in the isHeroKind branch above */
  return {hp:Math.round(base.hp*mul*(giant?1.15:1)*(eq?eq.hpMul:1)),
    dps:Math.round((base.dps||0)*mul*(giant?1.1:1)*(eq?eq.dmgMul:1)),
    heal:Math.round((base.heal||0)*mul),blast:Math.round((base.blast||0)*mul),
    wallMul:base.wallMul||1,speed:base.speed*(eq?eq.speedMul:1),range:base.range,
    flying:base.flying,level:lv,giant:giant,
    splash:base.splash||0,chain:base.chain||0,lootMul:base.lootMul||1,
    deathBomb:Math.round((base.deathBomb||0)*mul),
    auraDps:Math.round((base.auraDps||0)*mul),auraRadius:base.auraRadius||0};
}
function heroMaxLevel(kind){return Math.min(10,2*coreLevel());}
function heroUpgradeCost(kind){
  kind=kind||"hero";
  if(kind==="hero")return {elixir:Math.round(300*Math.pow(1.55,heroLevelOf("hero")-1)/10)*10};
  return {dark:Math.round(25*Math.pow(1.5,heroLevelOf(kind)-1)/5)*5};
}
function heroUpgradeTime(kind){return [1800,3600,7200,14400,21600,28800,43200,57600,86400][Math.min(8,heroLevelOf(kind||"hero")-1)];}
function heroTrainingOf(kind){
  if(kind==="hero"&&S.heroTraining)return S.heroTraining;
  return (S.heroTrainingBy&&S.heroTrainingBy[kind])||null;
}
function petUpgradeCost(kind){return {dark:Math.round(18*Math.pow(1.5,petLevelOf(kind)-1)/5)*5};}
function petUpgradeTime(kind){return [1800,5400,10800,21600,43200][Math.min(4,petLevelOf(kind)-1)];}
function abilityUpgradeCost(){return {elixir:Math.round(260*Math.pow(1.8,(S.heroAbilityLv||1)-1)/10)*10};}
function abilityUpgradeTime(){return [3600,10800,21600,43200,86400][Math.min(4,(S.heroAbilityLv||1)-1)];}
function guildHallBuilding(){return S.buildings.filter(function(b){return b.type==="guildHall"&&!b.upgrading;})[0]||null;}
function guildCapacity(){var h=guildHallBuilding();return h?10+5*(h.level-1)+(guildSnackActive()?10:0):0;}
function guildHousingUsed(){var n=0;(S.guild.troops||[]).forEach(function(k){if(TROOPS[k])n+=TROOPS[k].housing;});return n;}
function guildCooldownLeft(){if(guildSnackActive())return 0;return Math.max(0,Math.ceil(((S.guild.readyAt||0)-Date.now())/1000));}
function isObstacle(b){return b.type==="tree"||b.type==="rock"||b.type==="pond"||b.type==="hill";}
