/* Aoi Kingdom — Save / load (localStorage), migration
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ---------- SAVE / LOAD (localStorage) ---------- */
var SAVE_KEY="aoiKingdomSaveV1";
var SAVE_BACKUP_KEY="aoiKingdomSaveV1_backup";
var _lastBackupAt=0;
function serializeBuilding(b){
  return {type:b.type,x:b.x,z:b.z,level:b.level,stored:Math.floor(b.stored||0),
    mode:DEF_MODES[b.type]?defMode(b):undefined,
    upgrading:b.upgrading?{t:b.upgrading.t,dur:b.upgrading.dur,build:!!b.upgrading.build}:null,
    clearing:b.clearing?{t:b.clearing.t,dur:b.clearing.dur}:null};
}
function saveGame(){
  if(!S||mode==="attack"&&!battle)return;
  try{
    var data={v:5,savedAt:Date.now(),villageName:S.villageName,gold:S.gold,elixir:S.elixir,gems:S.gems,dark:S.dark||0,medals:S.medals||0,spark:S.spark||0,craft:S.craft,revengeStacks:S.revengeStacks||0,ores:S.ores||{petal:0,moon:0,star:0},
      trophies:S.trophies,xp:S.xp,army:S.army,queue:S.queue,trainT:S.trainT||0,
      starsWon:S.starsWon,inventory:S.inventory,troopLv:S.troopLv,heroLv:S.heroLv,
      spells:S.spells,spellLv:S.spellLv,spellQueue:S.spellQueue,spellT:S.spellT||0,research:S.research,
      campaignStars:S.campaignStars,storyLoot:S.storyLoot||{},layoutSlots:S.layoutSlots||[null,null,null],activeLayout:S.activeLayout||0,shieldUntil:S.shieldUntil||0,revengeList:S.revengeList||[],battleLog:S.battleLog||[],guildWar:S.guildWar||null,armyPresets:S.armyPresets||[null,null,null],lastArmy:S.lastArmy||null,starBonus:S.starBonus||{day:"",stars:0,claimed:false},guildChat:(S.guildChat||[]).slice(-40),donation:S.donation||{readyAt:0,pendingUntil:0,requests:0},gemBox:S.gemBox||{nextAt:0,activeId:0},festival:S.festival||null,visitor:S.visitor||null,chest:S.chest||null,chapterRewards:S.chapterRewards||{},layoutUndo:S.layoutUndo||null,defenseLog:S.defenseLog,claimed:S.claimed,
      lastDaily:S.lastDaily,stats:S.stats,tutorialStep:tutorialStep,
      guild:S.guild,heroEquip:S.heroEquip,heroAbilityLv:S.heroAbilityLv,
      heroTraining:S.heroTraining,abilityTraining:S.abilityTraining,
      heroLevels:S.heroLevels,heroTrainingBy:S.heroTrainingBy,heroSelected:S.heroSelected,
      heroPets:S.heroPets,petLevels:S.petLevels,petTraining:S.petTraining,
      equipment:S.equipment,heroEquipment:S.heroEquipment,
      siege:S.siege,squads:S.squads,siegeKinds:S.siegeKinds||{},leagueTier:S.leagueTier,daily:S.daily,superBoosts:S.superBoosts||{},
      bag:S.bag||{},boosts:S.boosts||defaultBoosts(),helpers:S.helpers||defaultHelpers(),collections:S.collections||defaultCollections(),
      builder:S.builder||defaultBuilderState(),capital:S.capital||defaultCapitalState(),
      muted:muted,musicMuted:musicMuted,voiceMuted:voiceMuted,qualityMode:qualityMode,themeMode:themeMode,
      buildings:S.buildings.map(serializeBuilding)};
    var payload=JSON.stringify(data);
    /* keep last good save as backup (throttled) before overwriting */
    var nowB=Date.now();
    if(nowB-_lastBackupAt>60000){
      try{var prev=localStorage.getItem(SAVE_KEY);
        if(prev&&prev.length>50){JSON.parse(prev);
          localStorage.setItem(SAVE_BACKUP_KEY,prev);_lastBackupAt=nowB;}}catch(e2){}
    }
    localStorage.setItem(SAVE_KEY,payload);
  }catch(e){}
}
function loadGame(){
  var raw=null;
  try{raw=localStorage.getItem(SAVE_KEY);}catch(e){}
  var d=null;
  try{d=raw?JSON.parse(raw):null;}catch(e){d=null;}
  if(!d||!Array.isArray(d.buildings)||!d.buildings.length){
    /* main save corrupt/empty: fall back to backup, never wipe progress */
    try{var bak=localStorage.getItem(SAVE_BACKUP_KEY);
      d=bak?JSON.parse(bak):null;}catch(e){d=null;}
    if(!d||!Array.isArray(d.buildings)||!d.buildings.length)return null;
    try{localStorage.setItem(SAVE_KEY,JSON.stringify(d));}catch(e){}
  }
  var st=defaultState();
  ["gold","elixir","gems","dark","medals","spark","craft","revengeStacks","ores","trophies","xp","army","queue","trainT","starsWon","inventory",
   "troopLv","heroLv","spells","spellLv","spellQueue","spellT","research","campaignStars",
   "villageName","defenseLog","claimed","lastDaily","stats","guild","heroEquip","heroAbilityLv",
   "heroTraining","abilityTraining","siege","squads","siegeKinds","leagueTier","daily","superBoosts",
   "heroLevels","heroTrainingBy","heroSelected","heroPets","petLevels","petTraining",
   "equipment","heroEquipment","bag","boosts","helpers","collections","builder","capital","storyLoot","layoutSlots","activeLayout","shieldUntil","revengeList","battleLog","guildWar","armyPresets","lastArmy","starBonus","guildChat","donation","gemBox","layoutUndo","festival","visitor","chest","chapterRewards"].forEach(function(k){
    if(d[k]!==undefined&&d[k]!==null)st[k]=d[k];});
  st.army=Object.assign(defaultArmy(false),st.army);
  st.troopLv=Object.assign(defaultTroopLv(),st.troopLv);
  st.spells=Object.assign({},st.spells);
  SPELL_ORDER.forEach(function(k){if(st.spells[k]===undefined)st.spells[k]=0;});
  st.spellLv=Object.assign(defaultSpellLv(),st.spellLv);
  st.stats=Object.assign({collects:0,moves:0,upgrades:0,cleared:0,raids:0,wins:0,trained:0,built:0,edited:0,spellsCast:0,heroUsed:0,
    healerTrained:0,bomberTrained:0,riderTrained:0,frostBuilt:0,petalBuilt:0,vaultBuilt:0,skyMineBuilt:0,decorPlaced:0,
    lootStolen:0,wallsBuilt:0,defUpgrades:0,starsTotal:0,guildRequests:0,guildDeployed:0,
    freezeCast:0,jumpCast:0,siegeDeployed:0,dailyDone:0,wardenDeployed:0,defDestroyed:0,medalsEarned:0,oresEarned:0,darkLooted:0,newBuilt:0,newDefBuilt:0,newTrapBuilt:0,
    sparkEarned:0,craftedCount:0,revengePeak:0,newTroopsTrained:0,darkTrained:0,superTrained:0,boostsBought:0,
    newSpellsCast:0,darkSpellsCast:0,eventSpellsCast:0,cloneCast:0,reviveCast:0,invisCast:0,totemCast:0,heroicCast:0,recallCast:0,poisonCast:0,quakeCast:0,spellResearchDone:0,eventSpellsEarned:0,
    heroAbilitiesUsed:0,heroesDeployed:0,petsDeployed:0,petRevives:0,equipUnlocked:0,equipUpgrades:0,heroTrained:0,petTrained:0,siegeUpgrades:0,squadsTrained:0,squadsDeployed:0,
    itemsUsed:0,itemsSold:0,snacksUsed:0,helpersHired:0,alchemyDone:0,skinsOwned:0,eventTroopsTrained:0,emotesUsed:0,wallRingsUsed:0,
    builderVersus:0,builderWins:0,capitalRaids:0,capitalStars:0,capitalContributed:0,capitalGoldEarned:0},st.stats);
  /* Phase 3 migration: Spark Stones / crafted defense / revenge stacks */
  if(!st.craft||typeof st.craft!=="object")st.craft={active:null,crafting:null,craftT:0,craftDur:0,swapReadyAt:0};
  if(!CRAFTED[st.craft.active])st.craft.active=null;
  if(!CRAFTED[st.craft.crafting])st.craft.crafting=null;
  st.craft.craftT=Math.max(0,Number(st.craft.craftT)||0);
  st.craft.craftDur=Math.max(0,Number(st.craft.craftDur)||0);
  if(st.craft.crafting&&st.craft.craftDur<=0)st.craft.craftDur=25;
  st.craft.swapReadyAt=Math.max(0,Number(st.craft.swapReadyAt)||0);
  st.revengeStacks=Math.max(0,Math.min(5,Math.floor(Number(st.revengeStacks)||0)));
  /* Phase 5 migration: Super Troop boosts (old saves have none) */
  if(!st.superBoosts||typeof st.superBoosts!=="object"||Array.isArray(st.superBoosts))st.superBoosts={};
  (function(){
    var now=Date.now(),keep={};
    Object.keys(st.superBoosts).forEach(function(k){
      var exp=Number(st.superBoosts[k]);
      if(isSuperKind(k)&&isFinite(exp)&&exp>now)keep[k]=Math.min(exp,now+30*24*3600*1000);
    });
    var keys=Object.keys(keep).sort(function(a,b){return keep[b]-keep[a];}).slice(0,SUPER_BOOST_MAX);
    st.superBoosts={};keys.forEach(function(k){st.superBoosts[k]=keep[k];});
  })();
  /* Phase 2 migration: guild / hero gear / siege / league / daily */
  if(!st.guild||typeof st.guild!=="object")st.guild={troops:[],type:"mixed",readyAt:0,requests:0};
  if(!Array.isArray(st.guild.troops))st.guild.troops=[];
  st.guild.troops=st.guild.troops.filter(function(k){return !!TROOPS[k];}).slice(0,40);
  if(["ground","air","mixed"].indexOf(st.guild.type)<0)st.guild.type="mixed";
  st.guild.readyAt=Math.max(0,Number(st.guild.readyAt)||0);
  st.guild.requests=Math.max(0,Math.floor(Number(st.guild.requests)||0));
  if(!HERO_EQUIP[st.heroEquip])st.heroEquip="blade";
  /* Phase 7 migration: 6 heroes / 12 pets / equipment (old saves: Queen+Warden only) */
  (function(){
    var oldHeroLv=Math.max(1,Math.min(10,Math.floor(Number(st.heroLv)||1)));
    var hadHeroLevels=!!(d.heroLevels&&typeof d.heroLevels==="object");
    if(!st.heroLevels||typeof st.heroLevels!=="object")st.heroLevels=defaultHeroLevels();
    HERO_ORDER.forEach(function(k){
      var v=Number(st.heroLevels[k]);
      st.heroLevels[k]=isFinite(v)&&v>=1?Math.min(10,Math.floor(v)):1;
    });
    st.heroLevels.hero=Math.max(st.heroLevels.hero,oldHeroLv);
    if(!hadHeroLevels)st.heroLevels.warden=oldHeroLv; /* Warden shared Queen level before Phase 7 */
    st.heroLv=st.heroLevels.hero;
    if(!st.heroTrainingBy||typeof st.heroTrainingBy!=="object")st.heroTrainingBy={};
    HERO_ORDER.forEach(function(k){
      var tr=st.heroTrainingBy[k];
      st.heroTrainingBy[k]=(tr&&typeof tr==="object")?
        {t:Math.max(0,Number(tr.t)||0),dur:Math.max(1,Number(tr.dur)||10)}:null;
    });
    if(st.heroTraining&&!st.heroTrainingBy.hero)st.heroTrainingBy.hero=st.heroTraining;
    if(!Array.isArray(st.heroSelected))st.heroSelected=["hero","king","prince","warden"];
    st.heroSelected=st.heroSelected.filter(function(k,i,a){
      return isHeroKind(k)&&a.indexOf(k)===i;}).slice(0,4);
    if(!st.heroSelected.length)st.heroSelected=["hero"];
    if(!st.petLevels||typeof st.petLevels!=="object")st.petLevels=defaultPetLevels();
    PET_ORDER.forEach(function(k){
      var v=Number(st.petLevels[k]);
      st.petLevels[k]=isFinite(v)&&v>=1?Math.min(10,Math.floor(v)):1;
    });
    if(!st.petTraining||typeof st.petTraining!=="object")st.petTraining={};
    PET_ORDER.forEach(function(k){
      var tr=st.petTraining[k];
      st.petTraining[k]=(tr&&typeof tr==="object")?
        {t:Math.max(0,Number(tr.t)||0),dur:Math.max(1,Number(tr.dur)||10)}:null;
    });
    if(!st.heroPets||typeof st.heroPets!=="object")st.heroPets={};
    var usedPets={};
    HERO_ORDER.forEach(function(h){
      var pk=st.heroPets[h];
      if(!isPetKind(pk)||usedPets[pk])st.heroPets[h]=null;
      else usedPets[pk]=h;
    });
    if(!st.equipment||typeof st.equipment!=="object")st.equipment=defaultEquipment();
    EQUIP_ORDER.forEach(function(id){
      var e=st.equipment[id];
      if(!e||typeof e!=="object")e={lv:1,unlocked:false};
      e.lv=Math.max(1,Math.min(10,Math.floor(Number(e.lv)||1)));
      e.unlocked=!!e.unlocked;
      st.equipment[id]=e;
    });
    /* Queen Blade/Cloak migrate into the equipment system, always unlocked */
    st.equipment.blade.unlocked=true;st.equipment.cloak.unlocked=true;
    if(!st.heroEquipment||typeof st.heroEquipment!=="object")st.heroEquipment=defaultHeroEquipment();
    HERO_ORDER.forEach(function(h){
      var list=Array.isArray(st.heroEquipment[h])?st.heroEquipment[h]:[];
      list=list.filter(function(id,i,a){
        return EQUIPMENT[id]&&EQUIPMENT[id].hero===h&&a.indexOf(id)===i;}).slice(0,2);
      if(h==="hero"&&list.indexOf(st.heroEquip)<0){
        list=[st.heroEquip].concat(list.filter(function(id){return id!==st.heroEquip;})).slice(0,2);
      }
      if(!list.length)list=EQUIP_ORDER.filter(function(id){
        return EQUIPMENT[id].hero===h;}).slice(0,2);
      st.heroEquipment[h]=list;
    });
  })();
  st.heroAbilityLv=Math.max(1,Math.min(5,Math.floor(Number(st.heroAbilityLv)||1)));
  ["heroTraining","abilityTraining"].forEach(function(k){
    if(st[k]&&typeof st[k]==="object"){
      st[k]={t:Math.max(0,Number(st[k].t)||0),dur:Math.max(1,Number(st[k].dur)||10)};
    }else st[k]=null;
  });
  /* Phase 8 migration: 9 siege machines + levels, 12 squads (old saves: Ram only) */
  if(!st.siege||typeof st.siege!=="object")st.siege={ready:0,queue:0,t:0};
  st.siege.ready=Math.max(0,Math.min(1,Math.floor(Number(st.siege.ready)||0)));
  st.siege.queue=Math.max(0,Math.min(1,Math.floor(Number(st.siege.queue)||0)));
  st.siege.t=Math.max(0,Number(st.siege.t)||0);
  st.siege.dur=Math.max(0,Number(st.siege.dur)||0);
  if(st.siege.ready&&!isSiegeKind(st.siege.readyKind))st.siege.readyKind="ram";
  if(!st.siege.ready)st.siege.readyKind=null;
  if(st.siege.queue&&!isSiegeKind(st.siege.queueKind))st.siege.queueKind="ram";
  if(!st.siege.queue)st.siege.queueKind=null;
  if(st.siege.queue&&st.siege.dur<=0)st.siege.dur=SIEGES[st.siege.queueKind].time;
  if(!st.siege.levels||typeof st.siege.levels!=="object")st.siege.levels={};
  SIEGE_ORDER.forEach(function(k){
    var lv=Number(st.siege.levels[k]);
    st.siege.levels[k]=isFinite(lv)&&lv>=1?Math.min(5,Math.floor(lv)):1;});
  if(!st.squads||typeof st.squads!=="object")st.squads={counts:{},queue:[],t:0};
  if(!st.squads.counts||typeof st.squads.counts!=="object")st.squads.counts={};
  SQUAD_ORDER.forEach(function(id){
    var n=Number(st.squads.counts[id]);
    st.squads.counts[id]=isFinite(n)&&n>0?Math.min(20,Math.floor(n)):0;});
  if(!Array.isArray(st.squads.queue))st.squads.queue=[];
  st.squads.queue=st.squads.queue.filter(function(id){return isSquadId(id);}).slice(0,30);
  st.squads.t=Math.max(0,Number(st.squads.t)||0);
  if(!st.siegeKinds||typeof st.siegeKinds!=="object")st.siegeKinds={};
  SIEGE_ORDER.forEach(function(k){st.siegeKinds[k]=!!st.siegeKinds[k];});
  st.leagueTier=Math.max(0,Math.min(LEAGUES.length-1,Math.floor(Number(st.leagueTier)||0)));
  if(st.daily&&typeof st.daily==="object"&&Array.isArray(st.daily.tasks)){
    st.daily.tasks=st.daily.tasks.filter(function(t){return t&&typeof t.id==="string";}).slice(0,3);
    st.daily.tasks.forEach(function(t){
      t.progress=Math.max(0,Math.floor(Number(t.progress)||0));t.claimed=!!t.claimed;});
    if(typeof st.daily.date!=="string")st.daily=null;
  }else st.daily=null;
  /* Phase 9 migration: backpack / boosts / helpers / collections (old saves: starter bag) */
  (function(){
    var hadBag=!!(d.bag&&typeof d.bag==="object");
    if(!st.bag||typeof st.bag!=="object"||Array.isArray(st.bag))st.bag={};
    var cleanBag={};
    MAGIC_ITEM_ORDER.forEach(function(id){
      var n=Number(st.bag[id]);
      cleanBag[id]=isFinite(n)&&n>0?Math.min(MAGIC_ITEMS[id].cap,Math.floor(n)):0;
    });
    st.bag=cleanBag;
    if(!hadBag){st.bag.trainingPotion=1;st.bag.wallRing=2;st.bag.builderSnack=1;}
    var db=defaultBoosts();
    if(!st.boosts||typeof st.boosts!=="object")st.boosts={};
    Object.keys(db).forEach(function(k){
      var v=Number(st.boosts[k]);
      st.boosts[k]=isFinite(v)&&v>0?(k.slice(-6)==="Raids"?Math.min(99,Math.floor(v)):Math.min(v,Date.now()+7*24*3600*1000)):0;
    });
    if(!st.helpers||typeof st.helpers!=="object")st.helpers=defaultHelpers();
    HELPER_ORDER.forEach(function(k){
      var h=st.helpers[k];
      if(!h||typeof h!=="object")h={lv:0,assigned:true};
      h.lv=Math.max(0,Math.min(5,Math.floor(Number(h.lv)||0)));
      h.assigned=h.assigned!==false;
      st.helpers[k]=h;
    });
    if(typeof st.helpers.alchemist.lastConvert!=="string")st.helpers.alchemist.lastConvert="";
    var dc=defaultCollections();
    if(!st.collections||typeof st.collections!=="object")st.collections=dc;
    var col=st.collections;
    if(!col.skinsOwned||typeof col.skinsOwned!=="object")col.skinsOwned={};
    SKIN_ORDER.forEach(function(id){col.skinsOwned[id]=!!col.skinsOwned[id]||!!HERO_SKINS[id].classic;});
    if(!col.skinEquipped||typeof col.skinEquipped!=="object")col.skinEquipped={};
    HERO_ORDER.forEach(function(h){
      var id=col.skinEquipped[h];
      if(!HERO_SKINS[id]||HERO_SKINS[id].hero!==h||!col.skinsOwned[id])col.skinEquipped[h]=h+"_classic";
    });
    if(!col.sceneriesOwned||typeof col.sceneriesOwned!=="object")col.sceneriesOwned={};
    SCENERY_ORDER.forEach(function(id){col.sceneriesOwned[id]=!!col.sceneriesOwned[id]||id==="sakuraDay";});
    if(!SCENERIES[col.scenery]||!col.sceneriesOwned[col.scenery])col.scenery="sakuraDay";
    if(!col.emotesOwned||typeof col.emotesOwned!=="object")col.emotesOwned={};
    EMOTE_ORDER.forEach(function(id){col.emotesOwned[id]=!!col.emotesOwned[id]||id==="wave"||id==="cheer";});
    if(!EMOTES[col.emoteEquipped]||!col.emotesOwned[col.emoteEquipped])col.emoteEquipped="wave";
  })();
  sanitizeExpedition(st,d);
  if(!Array.isArray(st.inventory))st.inventory=[];
  st.inventory=st.inventory.filter(function(i){return i&&TYPES[i.type];});
  if(!Array.isArray(st.queue))st.queue=[];
  st.queue=st.queue.filter(function(q){return !!TROOPS[q];});
  if(!Array.isArray(st.spellQueue))st.spellQueue=[];
  st.spellQueue=st.spellQueue.filter(function(q){return !!SPELLS[q]&&SPELLS[q].kind!=="event";});
  if(!Array.isArray(st.defenseLog))st.defenseLog=[];
  st.defenseLog=st.defenseLog.filter(function(e){return e&&typeof e.pct==="number";}).slice(0,12);
  /* clamp every number so an old/corrupt save can never break the game */
  function num(v,lo,hi){v=Number(v);if(!isFinite(v))v=lo;return Math.max(lo,Math.min(hi,Math.floor(v)));}
  st.gold=num(st.gold,0,999999);st.elixir=num(st.elixir,0,999999);
  st.gems=num(st.gems,0,999999);st.trophies=num(st.trophies,0,999999);st.xp=num(st.xp,0,9999999);
  st.dark=num(st.dark,0,999999);st.medals=num(st.medals,0,999999);st.spark=num(st.spark,0,999999);
  if(!st.ores||typeof st.ores!=="object")st.ores={petal:0,moon:0,star:0};
  st.ores={petal:num(st.ores.petal,0,999999),moon:num(st.ores.moon,0,999999),star:num(st.ores.star,0,999999)};
  st.heroLv=num(st.heroLv,1,10);
  TROOP_ORDER.forEach(function(k){
    st.army[k]=num(st.army[k],0,999);st.troopLv[k]=num(st.troopLv[k],1,MAXLVL);});
  SPELL_ORDER.forEach(function(k){
    st.spells[k]=num(st.spells[k],0,Math.max(3,SPELLS[k].cap||3));
    st.spellLv[k]=num(st.spellLv[k],1,MAXLVL);});
  st.queue=st.queue.slice(0,200);st.spellQueue=st.spellQueue.slice(0,50);
  st.trainT=Math.max(0,Number(st.trainT)||0);st.spellT=Math.max(0,Number(st.spellT)||0);
  if(st.research&&st.research.kind!=="hero"&&!TROOPS[st.research.kind]&&
     !(typeof st.research.kind==="string"&&st.research.kind.indexOf("spell:")===0&&
       SPELLS[st.research.kind.slice(6)]))st.research=null;
  if(st.research){st.research.t=Math.max(0,Number(st.research.t)||0);
    st.research.dur=Math.max(1,Number(st.research.dur)||10);}
  if(!st.campaignStars||typeof st.campaignStars!=="object")st.campaignStars={};
  if(!st.starsWon||typeof st.starsWon!=="object")st.starsWon={};
  if(!st.claimed||typeof st.claimed!=="object")st.claimed={};
  for(var ci=0;ci<30;ci++)st.campaignStars[ci]=num(st.campaignStars[ci],0,3);
  if(!st.storyLoot||typeof st.storyLoot!=="object")st.storyLoot={};
  if(!Array.isArray(st.layoutSlots))st.layoutSlots=[null,null,null];
  st.layoutSlots=st.layoutSlots.slice(0,3);while(st.layoutSlots.length<3)st.layoutSlots.push(null);
  st.layoutSlots=st.layoutSlots.map(function(sl){return sl&&Array.isArray(sl.buildings)?sl:null;});
  st.activeLayout=num(st.activeLayout,0,2);
  st.shieldUntil=Math.max(0,Math.min(Number(st.shieldUntil)||0,Date.now()+24*3600*1000));
  if(!Array.isArray(st.revengeList))st.revengeList=[];
  if(!Array.isArray(st.battleLog))st.battleLog=[];
  st.battleLog=st.battleLog.slice(0,20);
  if(st.guildWar&&typeof st.guildWar!=="object")st.guildWar=null;
  /* Phase 3 polish migration */
  if(!Array.isArray(st.armyPresets))st.armyPresets=[null,null,null];
  st.armyPresets=st.armyPresets.slice(0,3).map(function(p){
    if(!p||typeof p!=="object")return null;
    var tr={},sp={};
    Object.keys(p.troops||{}).forEach(function(k){if(TROOPS[k])tr[k]=num(p.troops[k],0,200);});
    Object.keys(p.spells||{}).forEach(function(k){if(SPELLS[k])sp[k]=num(p.spells[k],0,10);});
    return {troops:tr,spells:sp,savedAt:Number(p.savedAt)||0};});
  while(st.armyPresets.length<3)st.armyPresets.push(null);
  if(st.lastArmy&&typeof st.lastArmy!=="object")st.lastArmy=null;
  if(st.lastArmy){var lt={};Object.keys(st.lastArmy.troops||{}).forEach(function(k){
    if(TROOPS[k])lt[k]=num(st.lastArmy.troops[k],0,200);});st.lastArmy.troops=lt;}
  if(!st.starBonus||typeof st.starBonus!=="object")st.starBonus={day:"",stars:0,claimed:false};
  st.starBonus={day:String(st.starBonus.day||""),stars:num(st.starBonus.stars,0,5),
    claimed:!!st.starBonus.claimed};
  if(!Array.isArray(st.guildChat))st.guildChat=[];
  st.guildChat=st.guildChat.filter(function(m){return m&&typeof m.text==="string";}).slice(-40);
  if(!st.donation||typeof st.donation!=="object")st.donation={readyAt:0,pendingUntil:0,requests:0};
  st.donation={readyAt:Math.max(0,Number(st.donation.readyAt)||0),
    pendingUntil:Math.max(0,Number(st.donation.pendingUntil)||0),
    requests:num(st.donation.requests,0,99999)};
  if(!st.gemBox||typeof st.gemBox!=="object")st.gemBox={nextAt:0,activeId:0};
  st.gemBox={nextAt:Math.max(0,Number(st.gemBox.nextAt)||0),activeId:num(st.gemBox.activeId,0,999999)};
  if(st.layoutUndo&&!Array.isArray(st.layoutUndo.buildings))st.layoutUndo=null;
  for(var ri=0;ri<3;ri++)st.starsWon[ri]=num(st.starsWon[ri],0,3);
  Object.keys(st.stats).forEach(function(k){st.stats[k]=num(st.stats[k],0,999999);});
  st.inventory.forEach(function(i){i.level=num(i.level,1,i.type==="core"?CORE_MAX:MAXLVL);i.stored=num(i.stored,0,9999);});
  if(typeof st.lastDaily!=="string")st.lastDaily="";
  st.villageName=cleanVillageName(st.villageName);
  if(typeof d.muted==="boolean")muted=d.muted;
  if(typeof d.musicMuted==="boolean")musicMuted=d.musicMuted;
  if(typeof d.voiceMuted==="boolean")voiceMuted=d.voiceMuted;
  if(["auto","high","low"].indexOf(d.qualityMode)>=0)qualityMode=d.qualityMode;
  if(["day","night","auto"].indexOf(d.themeMode)>=0)themeMode=d.themeMode;
  var bs=[],occupied={};
  d.buildings.forEach(function(sb){
    if(!sb||!TYPES[sb.type])return;
    var t=TYPES[sb.type];
    var x=Math.max(0,Math.min(GRID-t.w,Math.round(sb.x)||0));
    var z=Math.max(0,Math.min(GRID-t.h,Math.round(sb.z)||0));
    for(var gx=x;gx<x+t.w;gx++)for(var gz=z;gz<z+t.h;gz++)
      if(occupied[gx+","+gz])return;
    for(var gx2=x;gx2<x+t.w;gx2++)for(var gz2=z;gz2<z+t.h;gz2++)occupied[gx2+","+gz2]=1;
    var b=mkBuilding(sb.type,x,z,Math.max(1,Math.min(sb.type==="core"?CORE_MAX:MAXLVL,sb.level||1)));
    if(DEF_MODES[sb.type]&&DEF_MODES[sb.type].list.indexOf(sb.mode)>=0)b.mode=sb.mode;
    b.stored=Math.max(0,Math.min(9999,Number(sb.stored)||0));
    if(sb.upgrading)b.upgrading={t:Math.max(0,Number(sb.upgrading.t)||0),
      dur:Math.max(1,Number(sb.upgrading.dur)||10),build:!!sb.upgrading.build};
    if(sb.clearing)b.clearing={t:Math.max(0,Number(sb.clearing.t)||0),
      dur:Math.max(1,Number(sb.clearing.dur)||5)};
    bs.push(b);
  });
  var coreSeen=false;
  bs=bs.filter(function(b){
    if(b.type!=="core")return true;
    if(coreSeen){st.inventory.push({type:"core",level:b.level,stored:0});return false;}
    coreSeen=true;return true;
  });
  if(!coreSeen){
    var trayCore=-1;
    st.inventory.forEach(function(i,ix){if(i.type==="core"&&trayCore<0)trayCore=ix;});
    if(trayCore<0)return null;
    /* saved mid-edit with Core in tray: put it back on the island */
    var placed=false;
    for(var sy=0;sy<=GRID-3&&!placed;sy++)for(var sx=0;sx<=GRID-3&&!placed;sx++){
      var px=sx===0?20:sx, pz=sy===0?20:sy;
      if(canPlace("core",px,pz,undefined,bs)){
        bs.push(mkBuilding("core",px,pz,st.inventory[trayCore].level||1));
        st.inventory.splice(trayCore,1);placed=true;
      }
    }
    if(!placed)return null;
  }
  st.buildings=bs;
  (function(){
    var coreB=bs.filter(function(b){return b.type==="core";})[0];
    var cl=coreB?coreB.level:1;
    st.heroLv=Math.min(st.heroLv,Math.min(10,2*cl));
    HERO_ORDER.forEach(function(k){
      st.heroLevels[k]=Math.min(st.heroLevels[k],Math.min(10,2*cl));});
    st.heroLv=st.heroLevels.hero;
    TROOP_ORDER.forEach(function(k){
      st.troopLv[k]=Math.min(st.troopLv[k],Math.min(MAXLVL,cl+1));});
    SPELL_ORDER.forEach(function(k){
      st.spellLv[k]=Math.min(st.spellLv[k],Math.min(MAXLVL,cl+1));});
  })();
  /* clamp army housing to camp capacity (+40 grace for pre-Phase-4 armies
     trained under the old larger camps) so a corrupt save cannot field
     hundreds of troops */
  (function(){
    var campCap=0;
    bs.forEach(function(b){if(b.type==="camp")campCap+=22+6*b.level;});
    var limit=(campCap||28)+40, used=0;
    TROOP_ORDER.forEach(function(k){
      var maxByHousing=Math.floor(Math.max(0,limit-used)/TROOPS[k].housing);
      if(st.army[k]>maxByHousing)st.army[k]=maxByHousing;
      used+=st.army[k]*TROOPS[k].housing;
    });
    st.queue=st.queue.filter(function(k){
      if(used+TROOPS[k].housing>limit)return false;
      used+=TROOPS[k].housing;return true;
    });
  })();
  if(typeof d.tutorialStep==="number"&&isFinite(d.tutorialStep))
    tutorialStep=Math.max(0,Math.min(99,Math.floor(d.tutorialStep)));
  /* offline progress: collectors, builders, training, research */
  var elapsed=Math.min(8*3600,Math.max(0,(Date.now()-(d.savedAt||Date.now()))/1000));
  if(elapsed>60){
    var savedCore=bs.filter(function(b){return b.type==="core";})[0];
    var savedCoreLv=savedCore?savedCore.level:1;
    var bSpeed=1,tSpeed=0,brSpeed=1,reSpeed=1;
    bs.forEach(function(b){
      if(b.type==="hut")bSpeed+=0.2*(b.level-1);
      if(b.type==="barracks")tSpeed+=b.level;
      if(b.type==="spellForge"&&!(st.spellQueue[0]&&SPELLS[st.spellQueue[0]].kind==="dark"))brSpeed=1+0.5*(b.level-1);
      if(b.type==="darkSpellForge"&&st.spellQueue[0]&&SPELLS[st.spellQueue[0]].kind==="dark")brSpeed=1+0.5*(b.level-1);
      if(b.type==="lab")reSpeed=1+0.5*(b.level-1);
    });
    var clockOff=(st.boosts&&st.boosts.clockUntil>Date.now())?10:1;
    bSpeed*=clockOff*((st.boosts&&st.boosts.builderUntil>Date.now())?10:1)*
      ((st.boosts&&st.boosts.builderSnackUntil>Date.now())?4:1);
    if(st.helpers&&st.helpers.builder&&st.helpers.builder.lv>0&&st.helpers.builder.assigned!==false)
      bSpeed*=1+0.12*st.helpers.builder.lv;
    if(st.helpers&&st.helpers.apprentice&&st.helpers.apprentice.lv>0&&st.helpers.apprentice.assigned!==false)
      bSpeed*=1+0.06*st.helpers.apprentice.lv;
    tSpeed*=clockOff*((st.boosts&&st.boosts.trainingUntil>Date.now())?10:1);
    brSpeed*=clockOff*((st.boosts&&st.boosts.trainingUntil>Date.now())?10:1);
    reSpeed*=clockOff*((st.boosts&&st.boosts.researchUntil>Date.now())?10:1)*
      ((st.boosts&&st.boosts.labSnackUntil>Date.now())?4:1);
    if(st.helpers&&st.helpers.lab&&st.helpers.lab.lv>0&&st.helpers.lab.assigned!==false)
      reSpeed*=1+0.12*st.helpers.lab.lv;
    var resOff=clockOff*((st.boosts&&st.boosts.resourceUntil>Date.now())?2:1);
    bs.forEach(function(b){
      var t=TYPES[b.type];
      if(t.prod)b.stored=Math.min(collectorCap(b,savedCoreLv),b.stored+(t.prod==="dark"?0.55:2.2)*b.level*elapsed*resOff);
      if(b.upgrading)b.upgrading.t+=elapsed*bSpeed;
      if(b.clearing)b.clearing.t+=elapsed*bSpeed;
    });
    st.trainT=(st.trainT||0)+elapsed*Math.max(1,tSpeed);
    st.spellT=(st.spellT||0)+elapsed*brSpeed;
    if(st.research)st.research.t+=elapsed*reSpeed;
    if(st.heroTraining)st.heroTraining.t+=elapsed;
    HERO_ORDER.forEach(function(k){if(st.heroTrainingBy&&st.heroTrainingBy[k])st.heroTrainingBy[k].t+=elapsed;});
    PET_ORDER.forEach(function(k){if(st.petTraining&&st.petTraining[k])st.petTraining[k].t+=elapsed;});
    if(st.abilityTraining)st.abilityTraining.t+=elapsed;
    if(st.siege&&st.siege.queue>0)st.siege.t+=elapsed;
    if(st.squads&&st.squads.queue&&st.squads.queue.length)st.squads.t+=elapsed;
    if(st.craft&&st.craft.crafting)st.craft.craftT+=elapsed;
    st._offlineSec=Math.round(elapsed);
  }
  return st;
}

