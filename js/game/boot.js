/* Aoi Kingdom — Init: load save, build world, start game (loads LAST)
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ============================== INIT ============================== */
S=loadGame()||defaultState();
var offlineSec=S._offlineSec||0;delete S._offlineSec;
ensureDaily();
setInterval(function(){if(!document.hidden)saveGame();},5000); /* hidden: save on hide/pagehide instead */
setInterval(function(){if(!document.hidden&&mode==="home"&&!editMode)respawnObstacle();},90000);
/* battery saver: <=20% and not charging -> AUTO quality floor step 2
   (resolution/shadows/particles down); charging or >30% releases it.
   HIGH/LOW are the player's explicit choice and are never overridden. */
if(navigator.getBattery)navigator.getBattery().then(function(bat){
  function checkBattery(){
    var low=!bat.charging&&bat.level<=0.2;
    if(low&&!batterySaver){batterySaver=true;
      if(qualityMode==="auto"&&qualityStep<2){qualityStep=2;
        try{applyQuality();}catch(e){}}}
    else if(batterySaver&&(bat.charging||bat.level>0.3))batterySaver=false;
  }
  bat.addEventListener("levelchange",checkBattery);
  bat.addEventListener("chargingchange",checkBattery);
  checkBattery();
}).catch(function(){});
document.addEventListener("visibilitychange",function(){
  if(document.hidden){saveGame();if(typeof AC!=="undefined"&&AC&&AC.state==="running")AC.suspend();}
  else{lastT=performance.now();lastInteract=performance.now();
    if(typeof AC!=="undefined"&&AC&&AC.state==="suspended"&&typeof musicStarted!=="undefined"&&musicStarted)AC.resume();}
});
window.addEventListener("beforeunload",saveGame);
window.addEventListener("pagehide",saveGame); /* phone/mini-app kill: beforeunload is unreliable there */
window.AoiKingdom={state:function(){return S;},save:saveGame,load:loadGame,
  enterEdit:enterEditMode,exitEdit:exitEditMode,removeAll:removeAllToTray,editMode:function(){return editMode;},
  select:function(b){selectBuilding(b);},beginDrag:beginDrag,beginDragAt:beginDragAt,
  updateDrag:updateDrag,updateDragTile:updateDragTile,endDrag:endDrag,
  placeAt:placeAt,startPlacing:startPlacing,train:trainTroop,brew:brewSpell,
  research:startResearch,upgrade:startUpgrade,removeToTray:removeToTray,
  selectRow:selectWallRow,rotateRow:rotateWallRow,collect:collectFrom,trayPlace:startTrayPlacing,
  startCampaign:startCampaign,startBattle:startBattle,heroAbility:heroAbility,
  openStoryMap:openStoryMap,startStory:startStory,storyCfg:storyCfg,storyStarsTotal:storyStarsTotal,
  openMatchmaking:openMatchmaking,rollOpponent:rollOpponent,startMatchAttack:startMatchAttack,
  openBattleLog:openBattleLog,openPracticeLeague:openPracticeLeague,defenseTips:defenseTips,
  saveLayoutSlot:saveLayoutSlot,loadLayoutSlot:loadLayoutSlot,eraseBuildingAt:eraseBuildingAt,shieldText:shieldText,
  startDefenseTest:startDefenseTest,raidCfg:raidCfg,buildEnemyCfg:buildEnemyCfg,
  enemyCfg:function(){return enemyCfg;},
  guards:function(){return battle?battle.guards:[];},
  castSpell:castSpell,deploy:deployTroop,updateHome:updateHomeSim,
  updateBattle:updateBattle,endBattle:endBattle,returnHome:returnHome,
  simStep:function(dt){perfNow+=dt;updateFx(dt);},
  builders:function(){return {free:buildersFree(),total:buildersTotal()};},
  startMoving:startMoving,confirmMove:confirmMoveSession,cancelMove:cancelMoveSession,
  moveSession:function(){return moveSession;},
  cam:function(){return {x:camTarget.x,z:camTarget.z,dist:camDist,
    velX:camVel.x,velZ:camVel.z,panVel:lastPanVel,min:minCamDist(),max:maxCamDist(),
    gesture:gesture?gesture.kind:null};},
  setCam:function(x,z,dist){camTarget.set(x,0,z);if(dist)camDist=clampCamDist(dist);
    camVel.x=0;camVel.z=0;camAnim=null;applyCamera();},
  zoomAt:zoomAt,panByPixels:panByPixels,updateCameraFX:updateCameraFX,
  ground:groundTile,pick:pickBuilding,birds:function(){return birds.length;},
  coreLevel:coreLevel,battle:function(){return battle;},
  fx:function(){return {particles:particles.length,pool:PARTICLE_CAP-particles.length,
    maxParticles:maxParticles,decals:decals.length,projectiles:projectiles.length,
    slowMo:slowMoT};},
  shoot:shoot,projectiles:function(){return projectiles;},
  quests:function(){return {next:nextQuest()?nextQuest().id:null,
    ready:ACHIEVEMENTS.filter(function(a){return !S.claimed[a.id]&&a.get()>=a.goal;})
      .map(function(a){return a.id;})};},
  confirmEnd:confirmEndBattle,checkDaily:checkDailyReward,
  enemy:function(){return enemyBuildings;},types:TYPES,troops:TROOPS,
  allowedMax:allowedMax,capacity:capacity,collectorCap:collectorCap,
  campCapacity:campCapacity,housingUsed:housingUsed,armyTotal:armyTotal,
  renderShop:renderShop,renderArmy:renderArmy,openSheet:openSheet,
  campaignCfg:campaignCfg,buildWorld:buildWorld,refreshCamp:refreshCampFigures,
  requestGuild:requestGuild,guildComposition:guildComposition,guildCapacity:guildCapacity,
  openHero:openHero,setHeroEquip:setHeroEquip,upgradeHero:upgradeHero,upgradeAbility:upgradeAbility,
  buildSiege:buildSiege,upgradeSiege:upgradeSiege,trainSquad:trainSquad,
  sieges:SIEGES,siegeOrder:SIEGE_ORDER,squads:SQUADS,squadOrder:SQUAD_ORDER,
  siegeLevelOf:siegeLevelOf,squadHousing:squadHousing,squadCost:squadCost,
  openSiegeWorkshopScreen:openSiegeWorkshopScreen,
  openSquadBarracksScreen:openSquadBarracksScreen,updateSiege:updateSiege,
  openLeagueDaily:openLeagueDaily,openAchievements:openAchievements,
  league:function(){return {index:leagueIndex(S.trophies),league:leagueFor(S.trophies),claimedTier:S.leagueTier};},
  checkLeagueTier:checkLeagueTier,daily:function(){return ensureDaily();},
  dailyProgress:dailyProgress,achievements:function(){return ACHIEVEMENTS;},
  spells:SPELLS,spellOrder:SPELL_ORDER,elixirSpells:ELIXIR_SPELLS,darkSpells:DARK_SPELLS,
  eventSpells:EVENT_SPELLS,spellCapacity:spellCapacity,spellsHeld:spellsHeld,
  spellHousing:spellHousing,spellLevelOf:spellLevelOf,grantEventSpell:grantEventSpell,
  eventSpellOfDay:eventSpellOfDay,showSpellPreview:showSpellPreview,
  leagues:LEAGUES,troopStats:troopStats,releaseSiegeCargo:releaseSiegeCargo,
  theme:function(){return {mode:themeMode,nightFactor:nightFactor,isNight:themeIsNight()};},
  setTheme:setThemeMode,cycleTheme:cycleTheme,applyTheme:applyTheme,
  claimReady:claimReadyCount,toastQueue:function(){return toastQueue.slice();},
  patrol:function(){return patrolGuards.length;},
  wardenHome:function(){return !!homeWarden;},ramParked:function(){return !!homeRam;},
  openProfile:openProfile,openBuildingScreen:openBuildingScreen,openMedalShop:openMedalShop,
  medalShop:MEDAL_SHOP,grantMedals:grantMedals,grantOres:grantOres,guardianMulFor:guardianMulFor,
  prodRate:prodRate,buildingOf:buildingOf,
  setVillageName:function(v){S.villageName=cleanVillageName(v);refreshHUD();saveGame();return S.villageName;},
  perf:function(){var info=renderer.info;return {
    fps:Math.round(1000/Math.max(1,frameMsEma)*10)/10,
    frameMs:Math.round(frameMsEma*10)/10,
    renderMs:Math.round(renderMsEma*10)/10,
    drawCalls:info.render.calls,triangles:info.render.triangles,
    geometries:info.memory.geometries,textures:info.memory.textures,
    pixelRatio:renderer.getPixelRatio(),qualityMode:qualityMode,qualityStep:qualityStep,
    maxParticles:maxParticles,particles:particles.length,renderedFrames:renderedFrames,
    liteGL:liteGL,mode:mode};},
  sceneStats:function(){
    var out={meshes:0,sprites:0,points:0,instanced:0,visibleMeshes:0,
      visibleSprites:0,visiblePoints:0,lights:0,byGroup:{},byLabel:{}};
    function vis(o){var n=o;while(n){if(!n.visible)return false;n=n.parent;}return true;}
    scene.traverse(function(o){
      if(o.isLight)out.lights++;
      var kind=o.isInstancedMesh?"instanced":o.isMesh?"meshes":
        o.isSprite?"sprites":o.isPoints?"points":null;
      if(!kind)return;
      out[kind]++;
      if(vis(o)){
        if(kind==="meshes"||kind==="instanced")out.visibleMeshes++;
        else if(kind==="sprites")out.visibleSprites++;
        else out.visiblePoints++;
        var top=o;while(top.parent&&top.parent!==scene)top=top.parent;
        var gname=top===islandGroup?"island":top===worldGroup?"world":
          top===fxGroup?"fx":"other";
        out.byGroup[gname]=(out.byGroup[gname]||0)+1;
        var n=o,label="other";
        while(n){
          if(n.name&&/^a[A-Z]/.test(n.name)){label=n.name;break;}
          if(n.userData&&n.userData.buildingId){label="buildingMesh";break;}
          n=n.parent;
        }
        if(o.isSprite)label="sprite:"+(o.name||"?");
        if(o.isPoints)label="points:"+(o.name||"?");
        out.byLabel[label]=(out.byLabel[label]||0)+1;
        var m=o.material;
        if(m&&!Array.isArray(m)){
          var mk=m.type+(m.transparent?"/t"+m.opacity:"")+
            (m.emissive&&m.emissive.getHexString?"/e"+m.emissive.getHexString()+"x"+m.emissiveIntensity:"")+
            (m.map?"/map":"")+(m.vertexColors?"/vc":"");
          out.byMat=out.byMat||{};out.byMat[mk]=(out.byMat[mk]||0)+1;
        }
      }
    });
    out.batches=staticBatches.map(function(bt){
      var meshes=0,extras=0,byType={};
      bt.group.traverse(function(o){if(o.isMesh)meshes++;});
      bt.extras.forEach(function(g){g.traverse(function(o){if(o.isMesh||o.isSprite||o.isPoints)extras++;});});
      bt.buildings.forEach(function(b){
        var n=0;
        animRootsOf(b.mesh).forEach(function(r){
          r.traverse(function(o){if(o.isMesh||o.isSprite||o.isPoints)n++;});});
        if(n)byType[b.type]=(byType[b.type]||0)+n;
      });
      return {buildings:bt.buildings.length,groupMeshes:meshes,extraMeshes:extras,extrasByType:byType};
    });
    return out;},
  defStats:defStats,defMode:defMode,trapRearmCost:trapRearmCost,spawnGuard:spawnGuard,
  crafted:CRAFTED,craftRotation:craftRotation,craftCost:craftCost,startCraft:startCraft,
  troopOrder:TROOP_ORDER,elixirOrder:ELIXIR_ORDER,darkOrder:DARK_ORDER,superOrder:SUPER_ORDER,
  buySuperBoost:buySuperBoost,superBoostActive:superBoostActive,activeSuperBoosts:activeSuperBoosts,
  superBoostLeftMs:superBoostLeftMs,pruneSuperBoosts:pruneSuperBoosts,spawnHelper:spawnHelper,
  freezeAreaAt:freezeAreaAt,explodeBomber:explodeBomber,spawnFrostMite:spawnFrostMite,
  splashDamageAt:splashDamageAt,chainLightningHit:chainLightningHit,
  damageTroop:damageTroop,damageBuilding:damageBuilding,troopPickTarget:troopPickTarget,
  renderDeployBar:renderDeployBar,refreshCampFigures:refreshCampFigures,
  craftSwapLeft:craftSwapLeft,grantSpark:grantSpark,revengeMul:revengeMul,
  syncCraftStations:syncCraftStations,defensePower:defensePower,
  heroes:HEROES,heroOrder:HERO_ORDER,pets:PETS,petOrder:PET_ORDER,
  equipment:EQUIPMENT,heroUnlocked:heroUnlocked,petUnlocked:petUnlocked,
  selectedHeroes:selectedHeroes,toggleHeroSelected:toggleHeroSelected,
  upgradeHero:upgradeHero,assignPet:assignPet,upgradePet:upgradePet,
  toggleEquipment:toggleEquipment,upgradeEquipment:upgradeEquipment,
  buyMedalEquipment:buyMedalEquipment,refreshEquipmentUnlocks:refreshEquipmentUnlocks,
  equippedIds:equippedIds,equipLevelOf:equipLevelOf,heroAbility:heroAbility,
  refreshHeroAbilityBar:refreshHeroAbilityBar,updatePet:updatePet,
  openHeroHallScreen:openHeroHallScreen,openPetHouseScreen:openPetHouseScreen,
  openBlacksmithScreen:openBlacksmithScreen,heroLevelOf:heroLevelOf,
  petLevelOf:petLevelOf,refreshHomeHeroesPets:refreshHomeHeroesPets,
  magicItems:MAGIC_ITEMS,magicItemOrder:MAGIC_ITEM_ORDER,snackOrder:SNACK_ORDER,
  bag:function(){return S.bag;},bagCount:bagCount,bagTotal:bagTotal,
  grantItem:grantItem,useItem:useItem,sellItem:sellItem,
  boosts:function(){return S.boosts;},activeBoostLines:activeBoostLines,
  builderBoostMul:builderBoostMul,researchBoostMul:researchBoostMul,
  trainingBoostMul:trainingBoostMul,resourceBoostMul:resourceBoostMul,clockMul:clockMul,
  openInventory:openInventory,openCollections:openCollections,openHelpers:openHelpers,
  helpers:HELPER_DEFS,helperOrder:HELPER_ORDER,helperLevel:helperLevel,
  hireHelper:hireHelper,toggleHelperAssign:toggleHelperAssign,
  alchemyConvert:alchemyConvert,alchemyOptions:alchemyOptions,
  builderSpeed:builderSpeed,researchSpeed:researchSpeed,trainSpeed:trainSpeed,
  skins:HERO_SKINS,skinOrder:SKIN_ORDER,buySkin:buySkin,equipSkin:equipSkin,
  equippedSkin:equippedSkin,skinOwned:skinOwned,
  sceneries:SCENERIES,sceneryOrder:SCENERY_ORDER,buyScenery:buyScenery,
  equipScenery:equipScenery,sceneryId:sceneryId,applySceneryTexture:applySceneryTexture,
  emotes:EMOTES,emoteOrder:EMOTE_ORDER,buyEmote:buyEmote,equipEmote:equipEmote,
  playEmote:playEmote,equippedEmote:equippedEmote,
  eventTroops:EVENT_TROOP_ORDER,featuredEventTroop:featuredEventTroop,
  isEventKind:isEventKind,nextFeaturedText:nextFeaturedText,
  collections:function(){return S.collections;},
  troopMesh:troopMesh,buildModel:buildModel,mkBuilding:mkBuilding,canPlace:canPlace,
  isObstacle:isObstacle,heroLevelOf:heroLevelOf,saveKey:SAVE_KEY,
  shopOrder:SHOP_ORDER,heroOrder:HERO_ORDER,hideModal:hideModal,
  version:"catalogue-phase10-builder-base-guild-capital-final",
  openExpedition:openExpedition,closeExpedition:closeExpedition,
  builderDefs:BUILDER_BUILDINGS,builderTroops:BUILDER_TROOPS,builderHeroes:BUILDER_HEROES,
  capitalDistricts:CAPITAL_DISTRICTS,capitalTroops:CAPITAL_TROOPS,
  builderHallLevel:builderHallLevel,builderDefensePower:builderDefensePower,
  capitalLevel:capitalLevel,grantCapitalGold:grantCapitalGold,
  simulateExpedition:simulateExpeditionBattle,expeditionState:function(){return expeditionBattle;}};
var loadPct=4, loadTipI=0, loadTips=[
  "Preparing your island…",
  "Tip: Golem in front, Archers and Queen behind!",
  "Tip: Boom Imps deal double damage to walls.",
  "Tip: Tap the moon button for night mode and fireflies.",
  "Tip: Freeze stops towers cold — drop it on a cluster.",
  "Tip: Test My Defense shows your weakest side.",
  "Tip: Guild troops raid with you from the Guild Hall.",
  "Dark Crystal, Hero Hall and Core Lv 8 are here!",
  "Tip: Wind Fan pushes Dragons back — no damage, pure air control!",
  "Tip: Inferno beam melts tanks. Freeze it or swarm it!",
  "Tip: The Sky Eagle wakes after a big deploy. Bait it, then rush!",
  "Tip: Spark Stones from raid stars craft Hero Hunter, Hot Candle or Cake Launcher!",
  "Tip: The Revenge Tower grows stronger after every lost defense. Hold to reset it!",
  "Tip: Wall Sappers deal x40 damage to walls — one opens a gate!",
  "Tip: Baby Dragon enrages when she flies alone. Spread your air troops!",
  "Tip: Tunnel Miners burrow under walls — defenses cannot target them underground!",
  "Tip: Loot Runners deal double damage to mines and storages.",
  "Tip: Dark Imp + Sakura Hopper train in the Dark Barracks from Core Lv 3!",
  "Tip: Boost up to 2 Super Troops at once with Dark Crystal — 3 days each!",
  "Tip: Headhunter Aoi poisons and slows heroes and guard troops.",
  "Tip: The Grove Druid heals first, then turns into a bear tank!",
  "Tip: Clone Petals copies your biggest troops — clones fade after 16s!",
  "Tip: Dark spells take only 1 slot. Poison + Earthquake + Haste is a classic trio!",
  "Tip: Heroic Surge refreshes EVERY hero ability for a second blast!",
  "Tip: 6 heroes, deploy 4 per raid — pick your team in the Hero Hall!",
  "Tip: Assign a pet to every hero in the Pet House. Phoenix revives once!",
  "Tip: Equip 2 gear pieces per hero at the Blacksmith. Ores upgrade them!",
  "Tip: Totem Stone taunts defenses — drop it, then rush behind it!",
  "Tip: EVENT spells rotate daily. Check the featured spell in ARMY!",
  "Tip: Tap the ⛵ BUILDER boat for the Builder Base — Versus battles, gear-ups and the Clock Tower!",
  "Tip: The 🏰 CAPITAL portal leads to your simulated Guild Capital — contribute Capital Gold and raid districts!",
  "Polishing the Crystal Core…"];
var loadTimer=setInterval(function(){
  loadPct=Math.min(92,loadPct+7+Math.random()*9);
  $("loadBar").style.width=loadPct+"%";
  loadTipI=(loadTipI+1)%loadTips.length;
  $("loadTip").textContent=loadTips[loadTipI];
},520);
resize();
applyQuality();
camDist=homeDist();
refreshHUD();
showTutorial();
// heavy 3D build after first paint so page load never blocks on it
setTimeout(function(){
  loadPct=Math.max(loadPct,30);$("loadBar").style.width=loadPct+"%";
  initTextures();
  loadPct=Math.max(loadPct,55);$("loadBar").style.width=loadPct+"%";
  buildIsland();freezeStatic(islandGroup);
  applyTheme(0,true);
  applyQuality();
  loadPct=Math.max(loadPct,80);$("loadBar").style.width=loadPct+"%";
  buildWorld();
  animate();
  respawnObstacle();
  checkLeagueTier();
  checkDailyReward();
  if(offlineSec>1800){var oh=Math.floor(offlineSec/3600),om=Math.round((offlineSec%3600)/60);
    var away=oh>0?(oh+"h "+om+"m"):(om+" min");
    setTimeout(function(){var mw=$("modalWrap");
      if(mw&&mw.style.display!=="none"&&mw.style.display==="flex"){flashToast("Welcome back! Away "+away+" — collectors filled, tap bubbles to collect.");return;}
      showModal("<h2>🌸 Welcome back!</h2><p class='sub'>You were away <b>"+away+"</b>. Your collectors kept filling and builders, training and research kept working.</p><p class='sub'>Tap the bubbles over your Gold Mines and Elixir Springs to collect.</p><button class='bigBtn' onclick='hideModal()'>Collect</button>");
    },700);
  }else if(offlineSec>300)flashToast("Welcome back! Your collectors filled up while you were away — tap the bubbles to collect.");
  clearInterval(loadTimer);
  $("loadBar").style.width="100%";
  $("loadTip").textContent="Ready, Mrzyro!";
  setTimeout(function(){$("loader").className="gone";},420);
},30);
