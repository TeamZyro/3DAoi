/* Aoi Kingdom — Achievements, quests, daily reward
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ============================== ACHIEVEMENTS / DAILY ============================== */
var ACHIEVEMENTS=[
  {id:"qCollect",name:"Quest 1 · First Collect",desc:"Tap a bubble on a Gold Mine or Elixir Spring to collect",goal:1,get:function(){return S.stats.collects;},reward:10},
  {id:"qBuild",name:"Quest 2 · First Build",desc:"Build anything from the BUILD shop",goal:1,get:function(){return S.stats.built;},reward:12},
  {id:"qTrain",name:"Quest 3 · First Train",desc:"Train a troop in ARMY",goal:1,get:function(){return S.stats.trained;},reward:12},
  {id:"qAttack",name:"Quest 4 · First Attack",desc:"Fight a Campaign or Raid battle (win or lose)",goal:1,get:function(){return S.stats.raids;},reward:18},
  {id:"qUpgrade",name:"Quest 5 · First Upgrade",desc:"Finish any building upgrade",goal:1,get:function(){return S.stats.upgrades;},reward:15},
  {id:"qEdit",name:"Quest 6 · Village Designer",desc:"Open EDIT mode and Save your layout",goal:1,get:function(){return S.stats.edited;},reward:15},
  {id:"qSpell",name:"Quest 7 · Spell Caster",desc:"Cast a Bolt, Heal or Rage spell in battle",goal:1,get:function(){return S.stats.spellsCast;},reward:15},
  {id:"qNova",name:"Quest 8 · Crystal Nova",desc:"Use the Queen's CRYSTAL NOVA ability in battle",goal:1,get:function(){return S.stats.heroUsed;},reward:20},
  {id:"move1",name:"First Move",desc:"Press and hold a building, then drag it to a new spot",goal:1,get:function(){return S.stats.moves;},reward:10},
  {id:"collect5",name:"Collector",desc:"Collect resources 5 times",goal:5,get:function(){return S.stats.collects;},reward:15},
  {id:"collect25",name:"Treasure",desc:"Collect resources 25 times",goal:25,get:function(){return S.stats.collects;},reward:30},
  {id:"upgrade3",name:"Builder Boss",desc:"Finish 3 upgrades",goal:3,get:function(){return S.stats.upgrades;},reward:20},
  {id:"clear3",name:"Clean-Up Crew",desc:"Clear 3 trees or rocks",goal:3,get:function(){return S.stats.cleared;},reward:15},
  {id:"raid1",name:"First Attack",desc:"Fight 1 raid or campaign battle",goal:1,get:function(){return S.stats.raids;},reward:15},
  {id:"win5",name:"Winning Streak",desc:"Win 5 battles",goal:5,get:function(){return S.stats.wins;},reward:35},
  {id:"camp10",name:"Campaign Star",desc:"Earn 10 stars in Campaign",goal:10,
   get:function(){var n=0;for(var k in S.campaignStars)n+=S.campaignStars[k];return n;},reward:40},
  {id:"core3",name:"Core Master",desc:"Reach Crystal Core Level 3",goal:3,get:function(){return coreLevel();},reward:50},
  {id:"healer1",name:"Sakura Medic",desc:"Train a Sakura Healer (Core Lv 3)",goal:1,
   get:function(){return Math.max(S.stats.healerTrained||0,(S.army.healer||0)+S.queue.filter(function(q){return q==="healer";}).length);},reward:35},
  {id:"bomber1",name:"Boom Squad",desc:"Train a Boom Imp (Core Lv 3)",goal:1,
   get:function(){return Math.max(S.stats.bomberTrained||0,(S.army.bomber||0)+S.queue.filter(function(q){return q==="bomber";}).length);},reward:35},
  {id:"frost1",name:"Frost Guardian",desc:"Build a Frost Tower (Core Lv 3)",goal:1,
   get:function(){return Math.max(S.stats.frostBuilt||0,S.buildings.filter(function(b){return b.type==="frostTower";}).length+S.inventory.filter(function(i){return i.type==="frostTower";}).length);},reward:45},
  {id:"skyMine1",name:"Sky Watch",desc:"Place a Sky Mine trap (Core Lv 3)",goal:1,
   get:function(){return Math.max(S.stats.skyMineBuilt||0,S.buildings.filter(function(b){return b.type==="skyMine";}).length+S.inventory.filter(function(i){return i.type==="skyMine";}).length);},reward:35},
  {id:"petal1",name:"Petal Guardian",desc:"Build a Petal Tower (Core Lv 3)",goal:1,
   get:function(){return Math.max(S.stats.petalBuilt||0,S.buildings.filter(function(b){return b.type==="petalTower";}).length+S.inventory.filter(function(i){return i.type==="petalTower";}).length);},reward:50},
  {id:"core4",name:"Sky Kingdom",desc:"Reach Crystal Core Level 4 — the Core weapon wakes up!",goal:4,get:function(){return coreLevel();},reward:75},
  {id:"rider1",name:"Sky Rider",desc:"Train a Sky Rider (Core Lv 4)",goal:1,
   get:function(){return Math.max(S.stats.riderTrained||0,(S.army.rider||0)+S.queue.filter(function(q){return q==="rider";}).length);},reward:50},
  {id:"newTroops5",name:"New Recruits",desc:"Train 5 of the new elixir troops (Swordsman, Runner, Sapper, Giant…)",goal:5,
   get:function(){return S.stats.newTroopsTrained||0;},reward:55},
  {id:"newTroops25",name:"Full Roster",desc:"Train 25 new elixir troops across the full roster",goal:25,
   get:function(){return S.stats.newTroopsTrained||0;},reward:110},
  {id:"vault1",name:"Protected Treasure",desc:"Build a Crystal Vault (Core Lv 4)",goal:1,
   get:function(){return Math.max(S.stats.vaultBuilt||0,S.buildings.filter(function(b){return b.type==="crystalVault";}).length+S.inventory.filter(function(i){return i.type==="crystalVault";}).length);},reward:60},
  {id:"core5",name:"Royal Core",desc:"Reach Crystal Core Level 5",goal:5,get:function(){return coreLevel();},reward:120},
  {id:"stars25",name:"Star Collector",desc:"Earn 25 battle stars in raids and campaign",goal:25,
   get:function(){var n=S.stats.starsTotal||0;if(!n){for(var k in S.campaignStars)n+=S.campaignStars[k];}return n;},reward:60},
  {id:"loot10k",name:"Loot Legend",desc:"Steal 10,000 gold+elixir loot in battles",goal:10000,
   get:function(){return S.stats.lootStolen||0;},reward:70},
  {id:"walls40",name:"Wall Builder",desc:"Build 40 Sky Walls",goal:40,
   get:function(){return Math.max(S.stats.wallsBuilt||0,S.buildings.filter(function(b){return b.type==="wall";}).length);},reward:45},
  {id:"defUp5",name:"Defense Engineer",desc:"Finish 5 defense upgrades",goal:5,
   get:function(){return S.stats.defUpgrades||0;},reward:55},
  {id:"camp30",name:"Campaign Conqueror",desc:"Earn 30 stars across the 15 campaign villages",goal:30,
   get:function(){var n=0;for(var k in S.campaignStars)n+=S.campaignStars[k];return n;},reward:90},
  {id:"camp45",name:"Sky Throne Champion",desc:"Earn all 45 campaign stars (15 villages x 3)",goal:45,
   get:function(){var n=0;for(var k in S.campaignStars)n+=S.campaignStars[k];return n;},reward:200},
  {id:"troph500",name:"Gold League",desc:"Reach 500 trophies",goal:500,get:function(){return S.trophies;},reward:60},
  {id:"troph1000",name:"Sakura League Star",desc:"Reach 1,000 trophies",goal:1000,get:function(){return S.trophies;},reward:120},
  {id:"guild1",name:"Guild Friend",desc:"Request Guild troops from the Guild Hall",goal:1,
   get:function(){return Math.max(S.stats.guildRequests||0,S.guild.requests||0);},reward:40},
  {id:"guildHall1",name:"Guild Hall",desc:"Build a Guild Hall (Core Lv 2)",goal:1,
   get:function(){return S.buildings.filter(function(b){return b.type==="guildHall";}).length+
     S.inventory.filter(function(i){return i.type==="guildHall";}).length;},reward:45},
  {id:"freeze1",name:"Deep Freeze",desc:"Cast a Freeze spell in battle (Core Lv 3)",goal:1,
   get:function(){return S.stats.freezeCast||0;},reward:45},
  {id:"jump1",name:"Wall Hopper",desc:"Cast a Jump spell in battle (Core Lv 4)",goal:1,
   get:function(){return S.stats.jumpCast||0;},reward:50},
  {id:"siege1",name:"Siege Master",desc:"Deploy a siege machine in a raid (Core Lv 4)",goal:1,
   get:function(){return S.stats.siegeDeployed||0;},reward:60},
  {id:"siegeTypes3",name:"Siege Engineer",desc:"Deploy 3 different siege machines in raids",goal:3,
   get:function(){return SIEGE_ORDER.filter(function(k){return S.siegeKinds&&S.siegeKinds[k];}).length;},reward:120},
  {id:"siegeTypes9",name:"Master of Siege",desc:"Deploy all 9 siege machines in raids",goal:9,
   get:function(){return SIEGE_ORDER.filter(function(k){return S.siegeKinds&&S.siegeKinds[k];}).length;},reward:300},
  {id:"squadTrain1",name:"Squad Up",desc:"Train a squad in the Squad Barracks (Core Lv 6)",goal:1,
   get:function(){return S.stats.squadsTrained||0;},reward:80},
  {id:"squadDeploy5",name:"Squad Commander",desc:"Deploy 5 squad cards in raids",goal:5,
   get:function(){return S.stats.squadsDeployed||0;},reward:150},
  {id:"queen5",name:"Royal Queen",desc:"Train the Queen to Level 5",goal:5,get:function(){return S.heroLv||1;},reward:80},
  {id:"warden1",name:"Sakura Warden",desc:"Deploy the Sakura Warden in a raid (Core Lv 5)",goal:1,
   get:function(){return S.stats.wardenDeployed||0;},reward:90},
  {id:"daily3",name:"Daily Hero",desc:"Claim 3 daily challenge rewards",goal:3,
   get:function(){return S.stats.dailyDone||0;},reward:55},
  {id:"dark1",name:"Dark Crystal",desc:"Build a Dark Crystal Drill (Core Lv 3)",goal:1,
   get:function(){return S.buildings.filter(function(b){return b.type==="darkDrill";}).length+
     S.inventory.filter(function(i){return i.type==="darkDrill";}).length;},reward:60},
  {id:"heroHall1",name:"Hero Hall",desc:"Build a Hero Hall (Core Lv 3)",goal:1,
   get:function(){return S.buildings.filter(function(b){return b.type==="heroHall";}).length+
     S.inventory.filter(function(i){return i.type==="heroHall";}).length;},reward:60},
  {id:"workshop1",name:"Siege Workshop",desc:"Build a Siege Workshop (Core Lv 4)",goal:1,
   get:function(){return S.buildings.filter(function(b){return b.type==="workshop";}).length+
     S.inventory.filter(function(i){return i.type==="workshop";}).length;},reward:70},
  {id:"core6",name:"Dark Kingdom",desc:"Reach Crystal Core Level 6",goal:6,get:function(){return coreLevel();},reward:160},
  {id:"core8",name:"Ultimate Core",desc:"Reach Crystal Core Level 8 — maximum!",goal:8,get:function(){return coreLevel();},reward:300},
  {id:"medals50",name:"Medal Collector",desc:"Earn 50 Raid Medals from battles and rewards",goal:50,
   get:function(){return S.stats.medalsEarned||0;},reward:80},
  {id:"newDef1",name:"New Arsenal",desc:"Build a Wind Fan, Hidden Crystal Spike or Boom Tower (Core Lv 3+)",goal:1,
   get:function(){return Math.max(S.stats.newDefBuilt||0,S.buildings.filter(function(b){return TYPES[b.type].defense;}).length);},reward:70},
  {id:"newTrap1",name:"Trap Master",desc:"Place an Air Burst, Giant Boom, Skeleton Bell, Tornado Jar or Giga Bomb trap",goal:1,
   get:function(){return Math.max(S.stats.newTrapBuilt||0,S.buildings.filter(function(b){return ["airBurst","giantBoom","skeletonBell","tornadoJar","gigaBomb"].indexOf(b.type)>=0;}).length);},reward:60},
  {id:"monolith1",name:"Monolith Keeper",desc:"Build the Monolith Crystal (Core Lv 8)",goal:1,
   get:function(){return S.buildings.filter(function(b){return b.type==="monolith";}).length+
     S.inventory.filter(function(i){return i.type==="monolith";}).length;},reward:250},
  {id:"merged1",name:"Merged Arsenal",desc:"Build a Twin Archer Tower (Core Lv 5) or Multi-Gear Tower (Core Lv 6)",goal:1,
   get:function(){return S.buildings.filter(function(b){return b.type==="twinArcher"||b.type==="multiGear";}).length+
     S.inventory.filter(function(i){return i.type==="twinArcher"||i.type==="multiGear";}).length;},reward:90},
  {id:"craft1",name:"Master Crafter",desc:"Craft a Hero Hunter, Hot Candle or Cake Launcher at the Crafting Station (Core Lv 6)",goal:1,
   get:function(){return Math.max(S.stats.craftedCount||0,S.craft&&S.craft.active?1:0);},reward:120},
  {id:"spark100",name:"Spark Collector",desc:"Earn 100 Spark Stones from raid and campaign stars",goal:100,
   get:function(){return S.stats.sparkEarned||0;},reward:100},
  {id:"revenge3",name:"Sweet Revenge",desc:"Grow the Revenge Tower to 3 stacks by losing defense tests (Core Lv 7)",goal:3,
   get:function(){return Math.max(S.stats.revengePeak||0,S.revengeStacks||0);},reward:110},
  {id:"darkBarracks1",name:"Dark Barracks",desc:"Build the Dark Barracks (Core Lv 3)",goal:1,
   get:function(){return S.buildings.filter(function(b){return b.type==="darkBarracks";}).length+
     S.inventory.filter(function(i){return i.type==="darkBarracks";}).length;},reward:70},
  {id:"darkTrain10",name:"Dark Army",desc:"Train 10 dark troops in the Dark Barracks",goal:10,
   get:function(){return S.stats.darkTrained||0;},reward:110},
  {id:"superBoost1",name:"Super Boost",desc:"Boost a Super Troop with Dark Crystal in ARMY",goal:1,
   get:function(){return S.stats.boostsBought||0;},reward:120},
  {id:"superTrain5",name:"Super Squad",desc:"Train 5 Super Troops while boosted",goal:5,
   get:function(){return S.stats.superTrained||0;},reward:150},
  {id:"clone1",name:"Petal Clones",desc:"Cast Clone Petals in battle (Core Lv 5)",goal:1,
   get:function(){return S.stats.cloneCast||0;},reward:90},
  {id:"totem1",name:"Stone Guardian",desc:"Drop a Totem Stone in battle (Core Lv 5)",goal:1,
   get:function(){return S.stats.totemCast||0;},reward:90},
  {id:"darkForge1",name:"Dark Spell Forge",desc:"Build the Dark Spell Forge (Core Lv 6)",goal:1,
   get:function(){return S.buildings.filter(function(b){return b.type==="darkSpellForge";}).length+
     S.inventory.filter(function(i){return i.type==="darkSpellForge";}).length;},reward:120},
  {id:"darkSpell1",name:"Dark Caster",desc:"Cast a dark spell in battle (Core Lv 6)",goal:1,
   get:function(){return S.stats.darkSpellsCast||0;},reward:110},
  {id:"darkSpell10",name:"Dark Spell Master",desc:"Cast 10 dark spells in battle",goal:10,
   get:function(){return S.stats.darkSpellsCast||0;},reward:180},
  {id:"invis1",name:"Now You See Me",desc:"Cast Invisibility Veil in battle (Core Lv 6)",goal:1,
   get:function(){return S.stats.invisCast||0;},reward:100},
  {id:"recall1",name:"Tactical Retreat",desc:"Cast Recall Banner in battle (Core Lv 6)",goal:1,
   get:function(){return S.stats.recallCast||0;},reward:100},
  {id:"revive1",name:"Second Bloom",desc:"Cast Revive Blossom in battle (Core Lv 7)",goal:1,
   get:function(){return S.stats.reviveCast||0;},reward:140},
  {id:"heroic1",name:"Heroic Surge",desc:"Cast Heroic Surge on a hero in battle (Core Lv 7)",goal:1,
   get:function(){return S.stats.heroicCast||0;},reward:140},
  {id:"eventSpell1",name:"Event Caster",desc:"Cast an EVENT spell in battle (daily/event rewards)",goal:1,
   get:function(){return S.stats.eventSpellsCast||0;},reward:80},
  {id:"spellResearch1",name:"Spell Scholar",desc:"Research any spell to Level 2 in the Crystal Lab",goal:1,
   get:function(){return Math.max(S.stats.spellResearchDone||0,
     SPELL_ORDER.some(function(k){return spellLevelOf(k)>=2;})?1:0);},reward:90},
  {id:"spellMaster25",name:"Spell Master",desc:"Cast 25 spells in battle",goal:25,
   get:function(){return S.stats.spellsCast||0;},reward:160},
  {id:"king1",name:"Crystal King",desc:"Unlock the Crystal King hero (Core Lv 3)",goal:1,
   get:function(){return heroUnlocked("king")?1:0;},reward:70},
  {id:"prince1",name:"Dark Imp Prince",desc:"Unlock the Dark Imp Prince hero (Core Lv 4)",goal:1,
   get:function(){return heroUnlocked("prince")?1:0;},reward:90},
  {id:"champion1",name:"Sakura Champion",desc:"Unlock the Sakura Champion hero (Core Lv 6)",goal:1,
   get:function(){return heroUnlocked("champion")?1:0;},reward:130},
  {id:"duke1",name:"Storm Dragon Duke",desc:"Unlock the Storm Dragon Duke hero (Core Lv 7)",goal:1,
   get:function(){return heroUnlocked("duke")?1:0;},reward:170},
  {id:"heroes4",name:"Hero Team",desc:"Deploy 4 heroes in one raid",goal:4,
   get:function(){return Math.min(4,S.stats.heroesDeployed||0);},reward:120},
  {id:"ability10",name:"Ability Master",desc:"Use hero abilities 10 times",goal:10,
   get:function(){return S.stats.heroAbilitiesUsed||0;},reward:110},
  {id:"pet1",name:"Pet Friend",desc:"Assign a Hero Pet in the Pet House (Core Lv 5)",goal:1,
   get:function(){return Object.keys(S.heroPets||{}).length;},reward:80},
  {id:"pets4",name:"Pet Squad",desc:"Deploy 4 Hero Pets in raids",goal:4,
   get:function(){return S.stats.petsDeployed||0;},reward:130},
  {id:"petTrain5",name:"Pet Trainer",desc:"Train Hero Pets 5 times with Dark Crystal",goal:5,
   get:function(){return S.stats.petTrained||0;},reward:120},
  {id:"phoenix1",name:"Phoenix Revive",desc:"Revive a hero with the Phoenix Pet",goal:1,
   get:function(){return S.stats.petRevives||0;},reward:150},
  {id:"equip4",name:"Equipment Collector",desc:"Unlock 4 hero equipment pieces at the Blacksmith",goal:4,
   get:function(){return Math.max(S.stats.equipUnlocked||0,
     Object.keys(S.equipment||{}).filter(function(id){return S.equipment[id].unlocked;}).length);},reward:100},
  {id:"equipUp10",name:"Master Blacksmith",desc:"Upgrade hero equipment 10 times with ores",goal:10,
   get:function(){return S.stats.equipUpgrades||0;},reward:150},
  {id:"item1",name:"Magic Item",desc:"Use any magic item from your 🎒 BAG",goal:1,
   get:function(){return S.stats.itemsUsed||0;},reward:60},
  {id:"snack5",name:"Snack Time",desc:"Use 5 snacks from your 🎒 BAG",goal:5,
   get:function(){return S.stats.snacksUsed||0;},reward:70},
  {id:"helper1",name:"Helper Team",desc:"Hire a helper in the Helper Hut (Core Lv 4)",goal:1,
   get:function(){return Math.max(S.stats.helpersHired||0,
     HELPER_ORDER.some(function(k){return helperLevel(k)>0;})?1:0);},reward:90},
  {id:"alchemy1",name:"Alchemist",desc:"Convert resources with the Alchemist helper",goal:1,
   get:function(){return S.stats.alchemyDone||0;},reward:90},
  {id:"eventTroop1",name:"Event Troop",desc:"Train the featured EVENT troop of the day",goal:1,
   get:function(){return S.stats.eventTroopsTrained||0;},reward:80},
  {id:"skin1",name:"Fashion Hero",desc:"Unlock a hero skin in 🎒 BAG → Collections",goal:1,
   get:function(){return Math.max(S.stats.skinsOwned||0,
     SKIN_ORDER.filter(function(id){return skinOwned(id)&&!HERO_SKINS[id].classic;}).length);},reward:90},
  {id:"scenery1",name:"New Island Look",desc:"Equip a new scenery (Night, Snow or Sunset)",goal:1,
   get:function(){return sceneryId()!=="sakuraDay"?1:0;},reward:90},
  {id:"emote5",name:"Emote Star",desc:"Play hero emotes 5 times (raid emote button or Collections)",goal:5,
   get:function(){return S.stats.emotesUsed||0;},reward:70},
  {id:"wallRing1",name:"Wall Ring",desc:"Upgrade walls FREE with a Wall Ring from your BAG",goal:1,
   get:function(){return S.stats.wallRingsUsed||0;},reward:70},
  {id:"sell5",name:"Item Trader",desc:"Sell 5 magic items or snacks for Aoi Crystals",goal:5,
   get:function(){return S.stats.itemsSold||0;},reward:70},
  {id:"builderHall3",name:"Builder Hall",desc:"Reach Builder Hall Level 3 in the Builder Base (boat button)",goal:3,
   get:function(){return S.builder?builderHallLevel():1;},reward:90},
  {id:"builderVersus5",name:"Versus Victor",desc:"Win 5 simulated Versus battles in the Builder Base",goal:5,
   get:function(){return S.builder&&S.builder.stats?S.builder.stats.wins||0:0;},reward:120},
  {id:"builderGear1",name:"Gear Up!",desc:"Gear up a Builder Base defense (Double Cannon, Burst Archer or Multi Mortar)",goal:1,
   get:function(){return S.builder&&S.builder.stats?S.builder.stats.gearUps||0:0;},reward:110},
  {id:"builderClock3",name:"Clock Master",desc:"Use the Builder Base Clock Tower boost 3 times",goal:3,
   get:function(){return S.builder&&S.builder.stats?S.builder.stats.clockUses||0:0;},reward:90},
  {id:"capitalContrib1000",name:"Capital Builder",desc:"Contribute 1,000 Capital Gold to Guild Capital districts",goal:1000,
   get:function(){return S.stats.capitalContributed||0;},reward:120},
  {id:"capitalRaid3",name:"Capital Raider",desc:"Fight 3 simulated Guild Capital weekend raids",goal:3,
   get:function(){return S.stats.capitalRaids||0;},reward:140},
  {id:"capitalStars9",name:"District Conqueror",desc:"Earn 9 stars in Guild Capital raids",goal:9,
   get:function(){return S.stats.capitalStars||0;},reward:180}
];
function nextQuest(){
  /* first quest still to DO (completed-but-unclaimed ones wait in the
     quest list for their CLAIM tap, the chain keeps moving) */
  for(var i=0;i<ACHIEVEMENTS.length;i++){
    var a=ACHIEVEMENTS[i];
    if(!S.claimed[a.id]&&a.get()<a.goal)return a;
  }
  return null;
}
function checkAchievements(){
  var ready=ACHIEVEMENTS.filter(function(a){return !S.claimed[a.id]&&a.get()>=a.goal;});
  if(ready.length)flashToast("🏆 Quest complete: "+ready[0].name+"! Tap your village name, then Quests, to claim "+ready[0].reward+" 💎.");
  else if(mode==="home"&&tutorialStep>=TUTORIAL.length){
    var nq=nextQuest();
    if(nq)flashToast("🎯 Next quest: "+nq.name+" — "+nq.desc+" (+"+nq.reward+" 💎)");
  }
}
function openAchievements(){
  ensureDaily();
  var lg=leagueFor(S.trophies);
  var dailyReady=S.daily.tasks.filter(function(t){
    var d=dailyDef(t.id);return d&&!t.claimed&&t.progress>=d.goal();}).length;
  var html="<h2>🏆 Quests & Achievements</h2><p class='sub'>Finish quests to earn Aoi Crystals — spend them on Finish Now and Builder Huts. "+
    "<span class='leagueBadge' style='background:"+lg.color+"'>"+lg.name+"</span> "+fmt(S.trophies)+" trophies.</p>"+
    '<button class="bigBtn" id="achLeagueBtn">🏆 League Ladder & 📅 Daily Challenges'+
    (dailyReady?" — "+dailyReady+" reward(s) ready!":"")+"</button>";
  ACHIEVEMENTS.forEach(function(a){
    var cur=Math.min(a.goal,a.get()),done=cur>=a.goal,claimed=!!S.claimed[a.id];
    var isNext=nextQuest()===a;
    html+='<div class="campRow"'+(isNext?' style="border-color:#ffd21c"':"")+'><div class="info"><b>'+a.name+'</b> <span style="color:#7bf0e2">+'+a.reward+' 💎</span>'+(isNext?' <span class="lvlTag">NEXT</span>':"")+
      "<small>"+a.desc+" · "+fmt(cur)+" / "+fmt(a.goal)+"</small>"+
      '<div class="progBar"><i style="width:'+Math.round(cur/a.goal*100)+'%"></i></div></div>'+
      (claimed?'<button class="nextBtn" disabled>✔ Claimed</button>':
       done?'<button class="raidBtn" data-claim="'+a.id+'">CLAIM</button>':
       '<button class="nextBtn" disabled>In progress</button>')+"</div>";
  });
  html+='<button class="ghostBtn" id="achClose">Close</button>';
  showModal(html);
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-claim]"),function(btn){
    btn.addEventListener("click",function(){
      var a=ACHIEVEMENTS.filter(function(x){return x.id===btn.getAttribute("data-claim");})[0];
      if(!a||S.claimed[a.id]||a.get()<a.goal)return;
      S.claimed[a.id]=true;gain("gems",a.reward);S.xp+=8;
      var achItem=a.reward>=50?"bookBuilding":a.reward>=25?"trainingPotion":itemOfDay(SNACK_POOL);
      grantItem(achItem,1,"Quest reward");
      flashToast("🏆 Quest claimed: +"+a.reward+" 💎 and +1 "+MAGIC_ITEMS[achItem].icon+" "+MAGIC_ITEMS[achItem].name+" in your 🎒 BAG!");
      refreshEquipmentUnlocks(true);
      grantMedals(2);grantOres(Math.max(1,Math.ceil(a.reward/10)),a.reward>=60?1:0,a.reward>=150?1:0);
      SFX.achievement();confetti();
      flyCoins(window.innerWidth/2,window.innerHeight*0.45,"gems",7);
      refreshHUD();saveGame();openAchievements();
      var nq=nextQuest();
      if(nq)flashToast("🎯 Next quest: "+nq.name+" — "+nq.desc);
    });
  });
  $("achClose").addEventListener("click",function(){hideModal();SFX.tap();});
  var alb=$("achLeagueBtn");if(alb)alb.addEventListener("click",openLeagueDaily);
}
function openProfile(){
  ensureDaily();
  var lg=leagueFor(S.trophies);
  var claimedN=ACHIEVEMENTS.filter(function(a){return S.claimed[a.id];}).length;
  var readyN=claimReadyCount();
  var html="<h2>👑 "+escHtml(S.villageName||"Aoi Kingdom")+"</h2>"+
    "<p class='sub'>Your village profile — rename your kingdom, check your record, claim rewards.</p>"+
    '<div class="profileGrid">'+
    '<div class="profileStat"><b>'+levelOf()+'</b><span>PLAYER LEVEL</span></div>'+
    '<div class="profileStat"><b>'+fmt(S.trophies)+' 🏆</b><span>'+escHtml(lg.name.toUpperCase())+'</span></div>'+
    '<div class="profileStat"><b>'+totalStars()+' ★</b><span>TOTAL STARS</span></div>'+
    '<div class="profileStat"><b>'+claimedN+' / '+ACHIEVEMENTS.length+'</b><span>ACHIEVEMENTS</span></div>'+
    '<div class="profileStat"><b>Core Lv '+coreLevel()+'</b><span>CRYSTAL CORE</span></div>'+
    '<div class="profileStat"><b>'+selectedHeroes().length+'/4 Heroes</b><span>'+
      selectedHeroes().map(function(k){return HEROES[k].short+" Lv "+heroLevelOf(k);}).join(" · ")+
      '</span></div>'+
    '<div class="profileStat"><b>'+fmt(S.stats.wins||0)+' / '+fmt(S.stats.raids||0)+'</b><span>RAIDS WON / PLAYED</span></div>'+
    '<div class="profileStat"><b>'+fmt(S.stats.lootStolen||0)+'</b><span>LOOT STOLEN</span></div>'+
    '<div class="profileStat"><b>'+fmt(S.dark||0)+' 🌑</b><span>DARK CRYSTAL</span></div>'+
    '<div class="profileStat"><b>'+fmt(S.medals||0)+' 🏅</b><span>RAID MEDALS</span></div>'+
    '<div class="profileStat"><b>'+fmt((S.ores||{}).petal||0)+' 🌸</b><span>PETAL ORE</span></div>'+
    '<div class="profileStat"><b>'+fmt((S.ores||{}).moon||0)+' 🌙 · '+fmt((S.ores||{}).star||0)+' ⭐</b><span>MOON / STAR ORE</span></div>'+
    '<div class="profileStat"><b>Hall Lv '+(S.builder?builderHallLevel():1)+' · '+fmt(S.builder?S.builder.trophies:0)+' 🏆</b><span>BUILDER BASE</span></div>'+
    '<div class="profileStat"><b>'+fmt(S.capital?S.capital.gold:0)+' 🏰</b><span>CAPITAL GOLD</span></div>'+
    '</div>'+
    "<p class='helpText' style='margin:0'><b>Village name</b> (English letters, numbers, spaces — max 18):</p>"+
    '<div class="nameRow"><input id="villageNameInput" maxlength="18" autocomplete="off" value="'+escHtml(S.villageName||"Aoi Kingdom")+'" aria-label="Village name">'+
    '<button id="villageNameSave">Save Name</button></div>'+
    '<button class="bigBtn" id="profileQuests">🏆 Quests & Achievements'+(readyN?" — "+readyN+" reward(s) ready!":"")+'</button>'+
    '<button class="ghostBtn" id="profileLeague">🏆 League Ladder & 📅 Daily Challenges</button>'+
    '<button class="ghostBtn" id="profileBuilder">⛵ Builder Base — Versus battles & Clock Tower</button>'+
    '<button class="ghostBtn" id="profileCapital">🏰 Guild Capital — districts & weekend raids (simulated guild)</button>'+
    '<button class="ghostBtn" id="profileHero">👑 Queen Gear & Training</button>'+
    '<button class="ghostBtn" id="profileMedals">🏅 Medal Shop ('+fmt(S.medals||0)+' medals)</button>'+
    '<button class="ghostBtn" id="profileBag">🎒 Backpack ('+bagTotal()+' items) · Snacks · Helpers</button>'+
    '<button class="ghostBtn" id="profileCollections">🎨 Collections — Skins · '+SCENERIES[sceneryId()].icon+' '+SCENERIES[sceneryId()].name+' · '+EMOTES[equippedEmote()].icon+' Emote</button>'+
    '<button class="ghostBtn" id="profileEmote">😀 Play Emote '+EMOTES[equippedEmote()].icon+' '+EMOTES[equippedEmote()].name+'</button>'+
    '<button class="ghostBtn" id="profileClose">Close</button>';
  showModal(html);
  $("villageNameSave").addEventListener("click",function(){
    S.villageName=cleanVillageName($("villageNameInput").value);
    refreshHUD();saveGame();SFX.achievement();
    flashToast("Your village is now called "+S.villageName+"!");
    openProfile();
  });
  $("profileQuests").addEventListener("click",openAchievements);
  $("profileLeague").addEventListener("click",openLeagueDaily);
  $("profileBuilder").addEventListener("click",function(){hideModal();openExpedition("builder");});
  $("profileCapital").addEventListener("click",function(){hideModal();openExpedition("capital");});
  $("profileHero").addEventListener("click",openHero);
  $("profileMedals").addEventListener("click",openMedalShop);
  $("profileBag").addEventListener("click",function(){openInventory("items");});
  $("profileCollections").addEventListener("click",function(){openInventory("collections");});
  $("profileEmote").addEventListener("click",function(){playEmote(equippedEmote());});
  $("profileClose").addEventListener("click",function(){hideModal();SFX.tap();});
  SFX.tap();
}
$("villageTag").addEventListener("click",openProfile);
$("villageTag").addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();openProfile();}});
function checkDailyReward(){
  var today=new Date().toDateString();
  if(S.lastDaily===today)return;
  if(!S.lastDaily){S.lastDaily=today;saveGame();return;}
  setTimeout(function(){
    if(mode!=="home"||editMode||$("modalWrap").style.display==="flex"){
      setTimeout(checkDailyReward,4000);return;}
    var amt=600+250*(coreLevel()-1);
    var evKey=eventSpellOfDay();
    var giftItem=itemOfDay(DAILY_ITEM_POOL), giftSnack=itemOfDay(SNACK_POOL);
    showModal("<h2>🎁 Daily Reward</h2><p class='sub'>Your reward for coming back, Mrzyro! Tap CLAIM to collect it. (Reward grows with your Crystal Core level.)<br>Today's featured EVENT spell: <b>"+SPELLS[evKey].name+"</b> — "+SPELLS[evKey].desc+
      "<br>🎁 Backpack gift: "+MAGIC_ITEMS[giftItem].icon+" <b>"+MAGIC_ITEMS[giftItem].name+"</b> + "+
      MAGIC_ITEMS[giftSnack].icon+" <b>"+MAGIC_ITEMS[giftSnack].name+"</b> (in your 🎒 BAG)</p>"+
      '<div class="lootRows"><div class="lootBox"><b style="color:#7bf0e2">+25</b><span>CRYSTALS</span></div>'+
      '<div class="lootBox"><b style="color:#ffd76e">+'+fmt(amt)+'</b><span>GOLD</span></div>'+
      '<div class="lootBox"><b style="color:#ff8fd0">+'+fmt(amt)+'</b><span>ELIXIR</span></div>'+
      '<div class="lootBox"><b style="color:#ffe97a">+300 🏰</b><span>CAPITAL GOLD</span></div>'+'<div class="lootBox"><b style="color:#ffe97a">🎁</b><span>'+SPELLS[evKey].short.toUpperCase()+' SPELL</span></div></div>'+
      '<button class="bigBtn" id="dailyOk">🎁 CLAIM REWARD</button>');
    SFX.star();
    $("dailyOk").addEventListener("click",function(){
      S.lastDaily=today;
      gain("gems",25);gain("gold",amt);gain("elixir",amt);grantMedals(5);grantOres(6,1,0);grantCapitalGold(300,"daily reward");
      grantEventSpell(evKey);
      grantItem(giftItem,1,"Daily reward");grantItem(giftSnack,1,"Daily reward");
      refreshHUD();saveGame();
      confetti();SFX.dailyClaim();
      flyCoins(window.innerWidth/2,window.innerHeight*0.5,"gems",7);
      flyCoins(window.innerWidth/2-70,window.innerHeight*0.5,"gold",7);
      flyCoins(window.innerWidth/2+70,window.innerHeight*0.5,"elixir",7);
      this.textContent="✔ CLAIMED!";
      var btn=this;btn.disabled=true;
      setTimeout(hideModal,950);
    });
  },900);
}
function respawnObstacle(){
  var obstacles=S.buildings.filter(isObstacle).length;
  if(obstacles>=14)return;
  for(var tries=0;tries<40;tries++){
    var x=1+Math.floor(Math.random()*42),z=1+Math.floor(Math.random()*42);
    if(x>13&&x<30&&z>13&&z<30)continue;
    var type=Math.random()<0.7?"tree":"rock";
    if(canPlace(type,x,z,undefined,S.buildings)){
      var b=mkBuilding(type,x,z,1);
      S.buildings.push(b);
      if(mode==="home"){
        b.mesh=buildModel(b);var c=buildingCenter(b);
        b.mesh.position.set(c.x,0,c.z);worldGroup.add(b.mesh);attachOverlays(b);
      }
      saveGame();
      return;
    }
  }
}

/* one idle animator for every building, home and raid villages alike */
function animateBuildingIdle(b,dt){
  if(b.crystal){
    if(b.crystal.userData.baseY===undefined)b.crystal.userData.baseY=b.crystal.position.y;
    var coreBoost=b.type==="core"&&b.level>=4?1.7:1;
    b.crystal.rotation.y+=dt*1.4*coreBoost;
    b.crystal.position.y=b.crystal.userData.baseY+Math.sin(perfNow*2*coreBoost+b.id)*0.07*coreBoost;
    if(b.type==="core"){
      var cp=1+Math.sin(perfNow*2.6)*0.05*coreBoost;
      b.crystal.scale.set(cp,cp,cp);
    }
  }
  if(b.flag){
    var flagSpeed=(b.type==="barracks"&&S.queue.length)?1.7:1;
    b.flag.rotation.y=Math.sin(perfNow*4.6*flagSpeed+b.id)*0.42;
    b.flag.rotation.z=Math.sin(perfNow*6.3*flagSpeed+b.id*2)*0.13;
    b.flag.scale.x=1+Math.sin(perfNow*7.5*flagSpeed+b.id)*0.09;
  }
  if(b.banners)b.banners.forEach(function(bn,bi){
    bn.rotation.x=Math.sin(perfNow*2.4+b.id+bi*1.3)*0.14;
    bn.rotation.y=Math.sin(perfNow*1.7+b.id*2+bi)*0.1;
  });
  if(b.flame){var fs=1+Math.sin(perfNow*11+b.id)*0.22;
    b.flame.scale.set(fs,1+Math.sin(perfNow*13)*0.3,fs);}
  if(b.cart)b.cart.position.z=0.55+Math.sin(perfNow*0.85+b.id*1.3)*0.36;
  var canopyAnim=b._batchCanopy||b.canopy;
  if(canopyAnim){
    canopyAnim.rotation.z=Math.sin(perfNow*1.25+b.id*1.9)*0.038;
    canopyAnim.rotation.x=Math.cos(perfNow*1.05+b.id)*0.027;
  }
  if(b.head){ /* defense idle scan: sweep, pause, sweep back */
    b.head.rotation.y=Math.sin(perfNow*0.55+b.id*2.1)*0.62+
      Math.sin(perfNow*1.65+b.id)*0.08;
    b.headYaw=b.head.rotation.y;
  }
  if(b.spin){ /* wind fan blades / tornado swirl / eagle wing flap / gears */
    if(b.type==="skyEagle")b.spin.rotation.z=Math.sin(perfNow*1.7+b.id)*0.07;
    else if(b.type==="multiGear")b.spin.rotation.x-=dt*1.8;
    else b.spin.rotation.z-=dt*(b.type==="windFan"?2.6:3.4);
  }
  if(b.dummy){ /* training dummy rocks harder while troops train */
    var dummyAmp=(typeof S!=="undefined"&&S.queue&&S.queue.length)?0.16:0.05;
    b.dummy.rotation.z=Math.sin(perfNow*6.5+b.id)*dummyAmp;
    b.dummy.rotation.x=Math.cos(perfNow*5.2+b.id)*dummyAmp*0.6;
  }
  if(b.swirl){b.swirl.rotation.y+=dt*2.6;
    b.swirl.position.y=1.62+Math.sin(perfNow*2.8+b.id)*0.07;}
  if(b.bubbles)b.bubbles.forEach(function(bb){
    var u=bb.userData;
    if(u.orbit){
      bb.position.x=u.x+Math.sin(perfNow*1.9+u.ph)*u.orbit;
      bb.position.z=u.z+Math.cos(perfNow*1.6+u.ph)*u.orbit;
      bb.position.y=u.y+Math.sin(perfNow*2.4+u.ph)*u.amp;
    }else{
      var bk=((perfNow*0.55+u.ph)%1);
      bb.position.y=u.y+bk*u.amp;
      bb.position.x=u.x+Math.sin(perfNow*5+u.ph)*0.03;
      var bsc=0.7+bk*0.7;bb.scale.set(bsc,bsc,bsc);
      if(bb.material)bb.material.opacity=0.9*(1-bk*0.7);
    }
  });
  if(b.ripples)b.ripples.forEach(function(rp){
    var rk=((perfNow*0.42+rp.userData.ph)%1);
    var rs=0.35+rk*(rp.userData.max||1.5);
    rp.scale.set(rs,rs,1);
    rp.material.opacity=0.55*(1-rk);
  });
  if(b.guard){
    b.guard.position.y=b.guardBaseY+Math.abs(Math.sin(perfNow*2+b.id))*0.03;
    b.guard.rotation.y=0.45+Math.sin(perfNow*0.6+b.id)*0.22;
    if(b.guardArmR){ /* periodic salute */
      var salute=(perfNow+b.id)%7<1.4;
      b.guardArmR.rotation.z=salute?2.5+Math.sin(perfNow*9)*0.12:-0.15;
      b.guardArmR.rotation.x=salute?0:-0.25+Math.sin(perfNow*2+b.id)*0.1;
    }
    if(b.guardHead)b.guardHead.rotation.y=Math.sin(perfNow*0.8+b.id)*0.3;
  }
  if(b.glowMat){ /* lamps / windows / crystals glow stronger at night */
    var gu=b.glowMat.uniforms;
    gu.uBoost.value=0.72+1.05*nightFactor;
    gu.uSizeMul.value=0.92+0.28*nightFactor+Math.sin(perfNow*3+b.id)*0.03;
    gu.uHeight.value=renderer.domElement.height||800;
  }
}

