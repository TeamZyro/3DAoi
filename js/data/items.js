/* Aoi Kingdom — Magic items, snacks, boosts and item-use logic
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ================= Phase 9: MAGIC ITEMS + SNACKS + HELPERS + COLLECTIONS + EVENT TROOPS =================
   Backpack inventory (S.bag), timed/raid boosts (S.boosts), Helper Hut helpers
   (S.helpers), hero skins / sceneries / emotes (S.collections). Original Aoi
   names, everything earnable in-game — no real money. */
var MAGIC_ITEMS={
  bookBuilding:{name:"Book of Building",icon:"📕",color:"#f0442e",cap:5,sell:50,medals:90,kind:"book",
    desc:"Instantly finishes ALL current builder jobs (builds, upgrades and obstacle clearing)."},
  bookFighting:{name:"Book of Fighting",icon:"📘",color:"#2a7ad8",cap:5,sell:50,medals:90,kind:"book",
    desc:"Instantly finishes the current Crystal Lab research (troop or spell)."},
  bookHeroes:{name:"Book of Heroes",icon:"📗",color:"#2fa67e",cap:5,sell:50,medals:90,kind:"book",
    desc:"Instantly finishes ALL hero training and the Queen ability training."},
  bookEverything:{name:"Book of Everything",icon:"📚",color:"#9b5de5",cap:3,sell:100,medals:180,kind:"book",
    desc:"Instantly finishes EVERYTHING: builders, Lab research, heroes, pets, training, brewing, siege, squads and crafting."},
  hammerBuilding:{name:"Hammer of Building",icon:"🔨",color:"#ffb35c",cap:5,sell:60,medals:120,kind:"hammer",
    desc:"Instantly upgrades ONE building by 1 level — completely free, no builder, no waiting."},
  hammerFighting:{name:"Hammer of Fighting",icon:"⚔️",color:"#7cc6f5",cap:5,sell:60,medals:120,kind:"hammer",
    desc:"Instantly researches ONE troop to the next Lab level — completely free."},
  hammerHeroes:{name:"Hammer of Heroes",icon:"👑",color:"#ffd21c",cap:5,sell:60,medals:120,kind:"hammer",
    desc:"Instantly trains ONE hero to the next level — completely free."},
  hammerSpells:{name:"Hammer of Spells",icon:"✨",color:"#ff8fd0",cap:5,sell:60,medals:120,kind:"hammer",
    desc:"Instantly researches ONE spell to the next Lab level — completely free."},
  builderPotion:{name:"Builder Potion",icon:"🧪",color:"#ffb35c",cap:25,sell:10,medals:25,kind:"potion",
    desc:"Builders work x10 faster for 1 hour."},
  researchPotion:{name:"Research Potion",icon:"🔬",color:"#19d3c5",cap:25,sell:10,medals:25,kind:"potion",
    desc:"Crystal Lab research runs x10 faster for 1 hour."},
  trainingPotion:{name:"Training Potion",icon:"⚡",color:"#ffd21c",cap:25,sell:10,medals:25,kind:"potion",
    desc:"Troop training, spell brewing, siege building and squad training run x10 faster for 1 hour."},
  resourcePotion:{name:"Resource Potion",icon:"💧",color:"#2ee6a8",cap:25,sell:10,medals:25,kind:"potion",
    desc:"Gold Mines, Elixir Springs and Dark Crystal Drills produce x2 for 1 hour."},
  clockPotion:{name:"Clock Potion",icon:"⏰",color:"#c39aff",cap:25,sell:15,medals:40,kind:"potion",
    desc:"ALL village timers run x10 faster for 1 hour — builders, Lab, training, brewing, heroes, pets, siege and crafting."},
  heroPotion:{name:"Hero Potion",icon:"🦸",color:"#ff8fb8",cap:25,sell:10,medals:30,kind:"potion",
    desc:"Your heroes fight at MAX Level 10 in your next raid (one raid per potion)."},
  powerPotion:{name:"Power Potion",icon:"💪",color:"#f0442e",cap:25,sell:10,medals:30,kind:"potion",
    desc:"Your troops fight at MAX Lab Level 5 in your next raid (one raid per potion)."},
  petPotion:{name:"Pet Potion",icon:"🐾",color:"#ffa8c8",cap:25,sell:10,medals:30,kind:"potion",
    desc:"Your hero pets fight at MAX Level 10 in your next raid (one raid per potion)."},
  superPotion:{name:"Super Potion",icon:"⭐",color:"#ffe97a",cap:25,sell:10,medals:30,kind:"potion",
    desc:"Boost ONE Super Troop for 3 days — free, no Dark Crystal (still max 2 boosts at once)."},
  runeGold:{name:"Rune of Gold",icon:"🟡",color:"#ffc21c",cap:10,sell:50,medals:60,kind:"rune",
    desc:"Fills your Gold storage completely, instantly."},
  runeElixir:{name:"Rune of Elixir",icon:"🩷",color:"#ff4fa3",cap:10,sell:50,medals:60,kind:"rune",
    desc:"Fills your Elixir storage completely, instantly."},
  runeDark:{name:"Rune of Dark Crystal",icon:"🌑",color:"#7b2e8f",cap:10,sell:50,medals:70,kind:"rune",
    desc:"Fills your Dark Crystal storage completely, instantly (Core Lv 3+)."},
  wallRing:{name:"Wall Ring",icon:"⭕",color:"#9aa4b8",cap:25,sell:5,medals:12,kind:"special",
    desc:"Instantly upgrades up to 5 of your lowest-level Sky Walls by 1 level — free."},
  shovel:{name:"Shovel of Obstacles",icon:"🪏",color:"#c98a5c",cap:25,sell:10,medals:25,kind:"special",
    desc:"Move ONE obstacle (tree, rock, pond, hill) or decoration anywhere — it stays in your village instead of being cleared."},
  builderSnack:{name:"Builder Snack",icon:"🍪",color:"#ffb35c",cap:25,sell:3,medals:5,kind:"snack",
    desc:"Snack boost: builders work x4 faster for 10 minutes."},
  labSnack:{name:"Lab Snack",icon:"🧁",color:"#19d3c5",cap:25,sell:3,medals:5,kind:"snack",
    desc:"Snack boost: Lab research runs x4 faster for 10 minutes."},
  heroSnack:{name:"Hero Snack",icon:"🍰",color:"#ff8fb8",cap:25,sell:3,medals:5,kind:"snack",
    desc:"Snack boost: heroes fight +2 levels higher in your next raid."},
  powerSnack:{name:"Power Snack",icon:"🍩",color:"#f0442e",cap:25,sell:3,medals:5,kind:"snack",
    desc:"Snack boost: troops fight +1 Lab level higher in your next raid."},
  lootSnack:{name:"Loot Snack",icon:"🍬",color:"#ffd21c",cap:25,sell:3,medals:5,kind:"snack",
    desc:"Snack boost: +25% loot from your next raid."},
  guildSnack:{name:"Guild Snack",icon:"🍕",color:"#2ee6a8",cap:25,sell:3,medals:5,kind:"snack",
    desc:"Snack boost: Guild capacity +10 and no Guild regroup cooldown for 30 minutes."}
};
var MAGIC_ITEM_ORDER=Object.keys(MAGIC_ITEMS);
var SNACK_ORDER=MAGIC_ITEM_ORDER.filter(function(id){return MAGIC_ITEMS[id].kind==="snack";});
function defaultBag(){return {trainingPotion:1,wallRing:2,builderSnack:1};}
function defaultBoosts(){return {builderUntil:0,builderSnackUntil:0,researchUntil:0,labSnackUntil:0,
  trainingUntil:0,resourceUntil:0,clockUntil:0,guildSnackUntil:0,
  heroPowerRaids:0,heroSnackRaids:0,troopPowerRaids:0,powerSnackRaids:0,petPowerRaids:0,lootSnackRaids:0};}
function bagCount(id){return (S&&S.bag&&MAGIC_ITEMS[id])?Math.max(0,Math.floor(S.bag[id]||0)):0;}
function bagTotal(){var n=0;MAGIC_ITEM_ORDER.forEach(function(id){n+=bagCount(id);});return n;}
function grantItem(id,n,announce){
  var def=MAGIC_ITEMS[id];if(!def)return 0;
  if(!S.bag)S.bag={};
  n=Math.max(1,Math.floor(n||1));
  var room=Math.max(0,(def.cap||25)-bagCount(id));
  var got=Math.min(room,n);
  if(got>0)S.bag[id]=bagCount(id)+got;
  var excess=n-got;
  if(excess>0)gain("gems",excess*def.sell);
  if(announce){
    if(got>0)flashToast(def.icon+" "+def.name+" x"+got+" added to your 🎒 BAG!"+
      (excess>0?" (Bag full for this item — extra turned into +"+(excess*def.sell)+" 💎)":""));
    else flashToast(def.icon+" "+def.name+" bag slot is full ("+def.cap+") — it turned into +"+(excess*def.sell)+" 💎 instead. Use or sell some from your 🎒 BAG!");
  }
  refreshHUD();
  return got;
}
function sellItem(id){
  var def=MAGIC_ITEMS[id];
  if(!def||bagCount(id)<=0){flashToast("You have no "+(def?def.name:"item")+" to sell.");SFX.error();return false;}
  S.bag[id]=bagCount(id)-1;
  gain("gems",def.sell);
  S.stats.itemsSold=(S.stats.itemsSold||0)+1;
  SFX.coin();refreshHUD();saveGame();
  flashToast(def.icon+" Sold 1 "+def.name+" for +"+def.sell+" 💎. ("+bagCount(id)+" left)");
  return true;
}
function boostLeftMs(key){
  if(!S||!S.boosts)return 0;
  return Math.max(0,(Number(S.boosts[key])||0)-Date.now());
}
function clockMul(){return boostLeftMs("clockUntil")>0?10:1;}
function builderBoostMul(){
  return (boostLeftMs("builderUntil")>0?10:1)*(boostLeftMs("builderSnackUntil")>0?4:1)*clockMul();}
function researchBoostMul(){
  return (boostLeftMs("researchUntil")>0?10:1)*(boostLeftMs("labSnackUntil")>0?4:1)*clockMul();}
function trainingBoostMul(){return (boostLeftMs("trainingUntil")>0?10:1)*clockMul();}
function resourceBoostMul(){return (boostLeftMs("resourceUntil")>0?2:1)*clockMul();}
function guildSnackActive(){return boostLeftMs("guildSnackUntil")>0;}
function fmtLeftMs(ms){
  if(ms<=0)return "off";
  var mins=Math.ceil(ms/60000);
  if(mins>=60)return Math.floor(mins/60)+"h "+(mins%60)+"m left";
  if(mins>1)return mins+"m left";
  return Math.ceil(ms/1000)+"s left";
}
function activeBoostLines(){
  var b=S.boosts||{},lines=[];
  [["builderUntil","🧪 Builders x10"],["builderSnackUntil","🍪 Builders x4 (snack)"],
   ["researchUntil","🔬 Research x10"],["labSnackUntil","🧁 Research x4 (snack)"],
   ["trainingUntil","⚡ Training/brewing x10"],["resourceUntil","💧 Collectors x2"],
   ["clockUntil","⏰ ALL timers x10"],["guildSnackUntil","🍕 Guild +10 space, no cooldown"]
  ].forEach(function(p){var ms=boostLeftMs(p[0]);if(ms>0)lines.push(p[1]+" — "+fmtLeftMs(ms));});
  if(b.heroPowerRaids>0)lines.push("🦸 Heroes MAX Lv 10 — next "+b.heroPowerRaids+" raid(s)");
  if(b.heroSnackRaids>0)lines.push("🍰 Heroes +2 levels — next "+b.heroSnackRaids+" raid(s)");
  if(b.troopPowerRaids>0)lines.push("💪 Troops MAX Lab Lv 5 — next "+b.troopPowerRaids+" raid(s)");
  if(b.powerSnackRaids>0)lines.push("🍩 Troops +1 Lab level — next "+b.powerSnackRaids+" raid(s)");
  if(b.petPowerRaids>0)lines.push("🐾 Pets MAX Lv 10 — next "+b.petPowerRaids+" raid(s)");
  if(b.lootSnackRaids>0)lines.push("🍬 +25% raid loot — next "+b.lootSnackRaids+" raid(s)");
  return lines;
}
/* consume next-raid charges when a real raid/campaign starts */
function consumeRaidBoosts(isTest){
  var out={heroPower:false,heroSnack:false,troopPower:false,powerSnack:false,petPower:false,lootMul:1};
  if(isTest||!S.boosts)return out;
  var b=S.boosts;
  if(b.heroPowerRaids>0){b.heroPowerRaids--;out.heroPower=true;}
  else if(b.heroSnackRaids>0){b.heroSnackRaids--;out.heroSnack=true;}
  if(b.troopPowerRaids>0){b.troopPowerRaids--;out.troopPower=true;}
  else if(b.powerSnackRaids>0){b.powerSnackRaids--;out.powerSnack=true;}
  if(b.petPowerRaids>0){b.petPowerRaids--;out.petPower=true;}
  if(b.lootSnackRaids>0){b.lootSnackRaids--;out.lootMul=1.25;}
  return out;
}
function raidBoostNote(rb){
  if(!rb)return "";
  var parts=[];
  if(rb.heroPower)parts.push("🦸 Heroes MAX Lv 10");
  if(rb.heroSnack)parts.push("🍰 Heroes +2 levels");
  if(rb.troopPower)parts.push("💪 Troops MAX Lv 5");
  if(rb.powerSnack)parts.push("🍩 Troops +1 level");
  if(rb.petPower)parts.push("🐾 Pets MAX Lv 10");
  if(rb.lootMul>1)parts.push("🍬 +25% loot");
  return parts.length?" Boosts active: "+parts.join(" · ")+".":"";
}
var pendingShovelId=null;
function itemFail(msg){flashToast(msg);SFX.error();return false;}
function finishAllBuilderJobs(){
  var n=0;
  S.buildings.forEach(function(b){
    if(b.upgrading){b.upgrading.t=b.upgrading.dur;n++;}
    if(b.clearing){b.clearing.t=b.clearing.dur;n++;}
  });
  return n;
}
function finishResearchNow(){
  if(!S.research)return 0;
  S.research.t=S.research.dur;return 1;
}
function finishHeroTrainingNow(){
  var n=0;
  HERO_ORDER.forEach(function(k){
    var tr=S.heroTrainingBy&&S.heroTrainingBy[k];
    if(tr){tr.t=tr.dur;n++;}
  });
  if(S.heroTraining&&!(S.heroTrainingBy&&S.heroTrainingBy.hero)){S.heroTraining.t=S.heroTraining.dur;n++;}
  if(S.abilityTraining){S.abilityTraining.t=S.abilityTraining.dur;n++;}
  return n;
}
function finishEverythingNow(){
  var n=finishAllBuilderJobs()+finishResearchNow()+finishHeroTrainingNow();
  PET_ORDER.forEach(function(k){
    var tr=S.petTraining&&S.petTraining[k];
    if(tr){tr.t=tr.dur;n++;}
  });
  if(S.queue.length){
    S.queue.forEach(function(kind){S.army[kind]=(S.army[kind]||0)+1;n++;});
    S.queue=[];S.trainT=0;
  }
  if(S.spellQueue.length){
    S.spellQueue.forEach(function(sk){S.spells[sk]=(S.spells[sk]||0)+1;n++;});
    S.spellQueue=[];S.spellT=0;
  }
  if(S.siege&&S.siege.queue>0){S.siege.t=S.siege.dur||999;n++;}
  if(S.squads&&S.squads.queue&&S.squads.queue.length){
    S.squads.queue.forEach(function(id){
      if(!S.squads.counts)S.squads.counts={};
      S.squads.counts[id]=(S.squads.counts[id]||0)+1;n++;});
    S.squads.queue=[];S.squads.t=0;
  }
  if(S.craft&&S.craft.crafting){S.craft.craftT=S.craft.craftDur;n++;}
  return n;
}
function hammerBuildingTargets(){
  return S.buildings.filter(function(b){
    var t=TYPES[b.type];
    if(t.deco||b.upgrading||b.clearing)return false;
    var maxLv=b.type==="core"?CORE_MAX:MAXLVL;
    if(b.level>=maxLv)return false;
    if(b.type!=="core"&&b.level>=coreLevel()+1)return false;
    return true;
  }).sort(function(a,b){return a.level-b.level;});
}
function hammerTroopTargets(){
  return ELIXIR_ORDER.concat(DARK_ORDER).concat(EVENT_TROOP_ORDER).filter(function(kind){
    var t=TROOPS[kind];
    if((t.coreReq||1)>coreLevel())return false;
    var lv=(S.troopLv&&S.troopLv[kind])||1;
    return lv<MAXLVL&&lv<coreLevel()+1;
  });
}
function hammerSpellTargets(){
  return SPELL_ORDER.filter(function(sk){
    var sp=SPELLS[sk];
    if((sp.coreReq||1)>coreLevel())return false;
    var lv=spellLevelOf(sk);
    return lv<MAXLVL&&lv<coreLevel()+1;
  });
}
function hammerHeroTargets(){
  return HERO_ORDER.filter(function(kind){
    return heroUnlocked(kind)&&heroLevelOf(kind)<heroMaxLevel(kind)&&!heroTrainingOf(kind);
  });
}
function applyHammerBuilding(b){
  b.level++;
  b.maxHp=Math.round(TYPES[b.type].hp*(1+0.35*(b.level-1)));b.hp=b.maxHp;
  S.stats.upgrades=(S.stats.upgrades||0)+1;
  if(defStats(b))S.stats.defUpgrades=(S.stats.defUpgrades||0)+1;
  S.xp+=14;dailyProgress("upgrade",1);
  if(mode==="home"){
    buildWorld();
    var c=buildingCenter(b);burst(c.x,1.6,c.z,0xffd21c,26,3,4.4);
    if(selectedId===b.id)selectBuilding(b);
  }
  return TYPES[b.type].name+" is now Level "+b.level+
    (b.type==="core"?"! Unlocked: "+CORE_UNLOCKS[b.level]:"!");
}
function useItem(id,opts){
  opts=opts||{};
  var def=MAGIC_ITEMS[id];
  if(!def)return itemFail("Unknown item.");
  if(bagCount(id)<=0)return itemFail("You have no "+def.name+" — earn it from daily rewards, quests, league chests or the Medal Shop.");
  if(!S.boosts)S.boosts=defaultBoosts();
  var now=Date.now(), msg=null;
  function timed(key,ms,label){
    var base=Math.max(now,Number(S.boosts[key])||0);
    S.boosts[key]=base+ms;
    return label+" ("+fmtLeftMs(S.boosts[key]-now)+")";
  }
  switch(id){
    case "bookBuilding": {
      var nb=finishAllBuilderJobs();
      if(!nb)return itemFail("No builder job is running — start a build or upgrade first, then use the Book of Building.");
      msg=nb+" builder job(s) finishing now!";
      break;
    }
    case "bookFighting":
      if(!finishResearchNow())return itemFail("No Lab research is running — start research in ARMY first.");
      msg="Lab research finishing now!";
      break;
    case "bookHeroes": {
      var nh=finishHeroTrainingNow();
      if(!nh)return itemFail("No hero is training — train a hero in the Hero Hall or ARMY first.");
      msg=nh+" hero training job(s) finishing now!";
      break;
    }
    case "bookEverything": {
      var ne=finishEverythingNow();
      if(!ne)return itemFail("Nothing is running right now — start a build, research or training first, then use the Book of Everything.");
      msg="Everything finishing now ("+ne+" job(s))!";
      break;
    }
    case "hammerBuilding": {
      var targets=hammerBuildingTargets();
      if(!targets.length)return itemFail("No building can be upgraded right now (max level, or upgrade the Crystal Core first).");
      var b=opts.target!=null?targets.filter(function(x){return x.id===opts.target;})[0]:null;
      if(!b&&opts.target==null&&!opts.auto){openItemTargetPicker(id);return "picker";}
      if(!b)b=targets[0];
      msg=applyHammerBuilding(b);
      break;
    }
    case "hammerFighting": {
      var tt=hammerTroopTargets();
      if(!tt.length)return itemFail("No troop can be researched right now (max Lab level, or upgrade the Crystal Core first).");
      var tk=opts.target&&tt.indexOf(opts.target)>=0?opts.target:null;
      if(!tk&&!opts.auto){openItemTargetPicker(id);return "picker";}
      if(!tk)tk=tt[0];
      if(!S.troopLv)S.troopLv=defaultTroopLv();
      S.troopLv[tk]=((S.troopLv[tk])||1)+1;S.xp+=16;
      msg=TROOPS[tk].name+" researched to Lab Level "+S.troopLv[tk]+" — free!";
      break;
    }
    case "hammerSpells": {
      var st2=hammerSpellTargets();
      if(!st2.length)return itemFail("No spell can be researched right now (max Lab level, or upgrade the Crystal Core first).");
      var sk=opts.target&&st2.indexOf(opts.target)>=0?opts.target:null;
      if(!sk&&!opts.auto){openItemTargetPicker(id);return "picker";}
      if(!sk)sk=st2[0];
      if(!S.spellLv)S.spellLv=defaultSpellLv();
      S.spellLv[sk]=spellLevelOf(sk)+1;S.xp+=16;
      S.stats.spellResearchDone=(S.stats.spellResearchDone||0)+1;
      msg=SPELLS[sk].name+" Spell researched to Level "+S.spellLv[sk]+" — free!";
      break;
    }
    case "hammerHeroes": {
      var ht=hammerHeroTargets();
      if(!ht.length)return itemFail("No hero can train right now (max level for your Core, or already training).");
      var hk=opts.target&&ht.indexOf(opts.target)>=0?opts.target:null;
      if(!hk&&!opts.auto){openItemTargetPicker(id);return "picker";}
      if(!hk)hk=ht[0];
      if(!S.heroLevels)S.heroLevels=defaultHeroLevels();
      S.heroLevels[hk]=Math.min(10,heroLevelOf(hk)+1);
      if(hk==="hero")S.heroLv=S.heroLevels.hero;
      S.stats.heroTrained=(S.stats.heroTrained||0)+1;S.xp+=20;
      msg=HEROES[hk].name+" trained to Level "+S.heroLevels[hk]+" — free! HP "+
        troopStats(hk).hp+" · Damage "+troopStats(hk).dps+"/s";
      break;
    }
    case "builderPotion": msg=timed("builderUntil",3600000,"Builders x10 for 1 hour");break;
    case "builderSnack": msg=timed("builderSnackUntil",600000,"Builders x4 for 10 minutes (snack)");break;
    case "researchPotion": msg=timed("researchUntil",3600000,"Lab research x10 for 1 hour");break;
    case "labSnack": msg=timed("labSnackUntil",600000,"Lab research x4 for 10 minutes (snack)");break;
    case "trainingPotion": msg=timed("trainingUntil",3600000,"Training + brewing + siege + squads x10 for 1 hour");break;
    case "resourcePotion": msg=timed("resourceUntil",3600000,"Collectors x2 for 1 hour");break;
    case "clockPotion": msg=timed("clockUntil",3600000,"ALL timers x10 for 1 hour");break;
    case "guildSnack": msg=timed("guildSnackUntil",1800000,"Guild capacity +10, no regroup cooldown for 30 minutes");break;
    case "heroPotion": S.boosts.heroPowerRaids=(S.boosts.heroPowerRaids||0)+1;
      msg="Heroes will fight at MAX Level 10 in your next raid ("+S.boosts.heroPowerRaids+" raid(s) stored)";break;
    case "heroSnack": S.boosts.heroSnackRaids=(S.boosts.heroSnackRaids||0)+1;
      msg="Heroes will fight +2 levels higher in your next raid ("+S.boosts.heroSnackRaids+" raid(s) stored)";break;
    case "powerPotion": S.boosts.troopPowerRaids=(S.boosts.troopPowerRaids||0)+1;
      msg="Troops will fight at MAX Lab Level 5 in your next raid ("+S.boosts.troopPowerRaids+" raid(s) stored)";break;
    case "powerSnack": S.boosts.powerSnackRaids=(S.boosts.powerSnackRaids||0)+1;
      msg="Troops will fight +1 Lab level higher in your next raid ("+S.boosts.powerSnackRaids+" raid(s) stored)";break;
    case "petPotion": S.boosts.petPowerRaids=(S.boosts.petPowerRaids||0)+1;
      msg="Pets will fight at MAX Level 10 in your next raid ("+S.boosts.petPowerRaids+" raid(s) stored)";break;
    case "lootSnack": S.boosts.lootSnackRaids=(S.boosts.lootSnackRaids||0)+1;
      msg="+25% loot in your next raid ("+S.boosts.lootSnackRaids+" raid(s) stored)";break;
    case "superPotion": {
      var supers=SUPER_ORDER.filter(function(k){return (TROOPS[k].coreReq||1)<=coreLevel();});
      if(!supers.length)return itemFail("Super Troops unlock at Crystal Core Lv 4 — upgrade the Core first.");
      var sup=opts.target&&supers.indexOf(opts.target)>=0?opts.target:null;
      if(!sup&&!opts.auto){openItemTargetPicker(id);return "picker";}
      if(!sup)sup=supers.filter(function(k){return !superBoostActive(k);})[0]||supers[0];
      pruneSuperBoosts();
      if(!superBoostActive(sup)&&activeSuperBoosts().length>=SUPER_BOOST_MAX)
        return itemFail("Max "+SUPER_BOOST_MAX+" Super boosts at once — wait for one to expire, then use the Super Potion.");
      var base2=superBoostActive(sup)?S.superBoosts[sup]:now;
      S.superBoosts[sup]=base2+SUPER_BOOST_DAYS*24*3600*1000;
      S.stats.boostsBought=(S.stats.boostsBought||0)+1;
      msg=TROOPS[sup].name+" boosted FREE for "+SUPER_BOOST_DAYS+" days ("+fmtBoostLeft(superBoostLeftMs(sup))+")!";
      break;
    }
    case "runeGold": case "runeElixir": case "runeDark": {
      var res=id==="runeGold"?"gold":id==="runeElixir"?"elixir":"dark";
      if(res==="dark"&&coreLevel()<3)return itemFail("🔒 Dark Crystal unlocks at Crystal Core Lv 3 — upgrade the Core, then use the Rune of Dark Crystal.");
      var cap=capacity(res);
      if(cap<=0)return itemFail("No "+(RES_META[res].name)+" storage yet — build storage in BUILD first.");
      if((S[res]||0)>=cap)return itemFail(RES_META[res].name+" storage is already full ("+fmt(cap)+") — spend some first!");
      var got=gain(res,cap-(S[res]||0));
      msg="+"+fmt(got)+" "+RES_META[res].name+" — storage filled ("+fmt(S[res])+"/"+fmt(cap)+")!";
      break;
    }
    case "wallRing": {
      var walls=S.buildings.filter(function(b){
        return b.type==="wall"&&!b.upgrading&&b.level<MAXLVL&&b.level<coreLevel()+1;
      }).sort(function(a,b){return a.level-b.level;}).slice(0,5);
      if(!walls.length)return itemFail("No Sky Wall can be upgraded right now (max level, or upgrade the Crystal Core first). Build walls in BUILD!");
      walls.forEach(function(b){
        b.level++;b.maxHp=Math.round(TYPES.wall.hp*(1+0.35*(b.level-1)));b.hp=b.maxHp;
      });
      S.stats.upgrades=(S.stats.upgrades||0)+walls.length;
      S.stats.wallRingsUsed=(S.stats.wallRingsUsed||0)+1;
      if(mode==="home")buildWorld();
      msg=walls.length+" Sky Wall(s) upgraded free (now Lv "+walls.map(function(b){return b.level;}).join(", ")+")!";
      break;
    }
    case "shovel": {
      var movables=S.buildings.filter(function(b){return isObstacle(b)||TYPES[b.type].deco;});
      if(!movables.length)return itemFail("No obstacle or decoration to move — your island is already clear!");
      var ob=opts.target!=null?movables.filter(function(x){return x.id===opts.target;})[0]:null;
      if(ob&&opts.dest){
        if(!canPlace(ob.type,opts.dest.x,opts.dest.z,ob.id))
          return itemFail("No space at that spot — pick a green spot for the "+TYPES[ob.type].name+".");
        ob.x=opts.dest.x;ob.z=opts.dest.z;
        if(mode==="home"){buildWorld();afterLayoutChange([ob.id]);}
        msg=TYPES[ob.type].name+" moved with the Shovel of Obstacles!";
        break;
      }
      if(!ob&&!opts.auto){openItemTargetPicker(id);return "picker";}
      if(!ob)ob=movables[0];
      pendingShovelId=ob.id;
      hideModal();closeSheet();
      startMoving(ob);
      flashToast("🪏 Shovel ready: drag the "+TYPES[ob.type].name+" to its new spot, then tap ✓ Place Here. The shovel is used only when you place it.");
      return "armed";
    }
    default: return itemFail("This item cannot be used right now.");
  }
  S.bag[id]=bagCount(id)-1;
  if(def.kind==="snack")S.stats.snacksUsed=(S.stats.snacksUsed||0)+1;
  else S.stats.itemsUsed=(S.stats.itemsUsed||0)+1;
  SFX.achievement();confetti();refreshHUD();saveGame();
  flashToast(def.icon+" "+def.name+" used! "+msg);
  if(sheetMode==="army")renderArmy();
  checkAchievements();
  return true;
}
function openItemTargetPicker(id){
  var def=MAGIC_ITEMS[id],rows="";
  function row(target,label,sub){
    return '<div class="campRow"><div class="info"><b>'+label+'</b><small>'+sub+'</small></div>'+
      '<button class="raidBtn" data-item-target="'+target+'">Use '+def.icon+'</button></div>';
  }
  if(id==="hammerBuilding")hammerBuildingTargets().slice(0,30).forEach(function(b){
    rows+=row(b.id,TYPES[b.type].name+" Lv "+b.level+" → "+(b.level+1),
      "Free instant upgrade (normally "+costHtml(upgradeCost(b))+" · "+upgradeTime(b)+"s)");});
  else if(id==="hammerFighting")hammerTroopTargets().forEach(function(k){
    rows+=row(k,TROOPS[k].name+" Lab Lv "+((S.troopLv&&S.troopLv[k])||1)+" → "+(((S.troopLv&&S.troopLv[k])||1)+1),
      TROOPS[k].desc);});
  else if(id==="hammerSpells")hammerSpellTargets().forEach(function(sk){
    rows+=row(sk,SPELLS[sk].name+" Spell Lv "+spellLevelOf(sk)+" → "+(spellLevelOf(sk)+1),SPELLS[sk].desc);});
  else if(id==="hammerHeroes")hammerHeroTargets().forEach(function(k){
    rows+=row(k,HEROES[k].name+" Lv "+heroLevelOf(k)+" → "+(heroLevelOf(k)+1),HEROES[k].desc);});
  else if(id==="superPotion")SUPER_ORDER.forEach(function(k){
    var t=TROOPS[k],locked=(t.coreReq||1)>coreLevel();
    rows+='<div class="campRow'+(locked?" locked":"")+'"><div class="info"><b>'+t.name+
      (superBoostActive(k)?' <span class="lvlTag">BOOSTED · '+fmtBoostLeft(superBoostLeftMs(k))+'</span>':"")+
      '</b><small>'+(locked?"🔒 Requires Core Lv "+t.coreReq:t.desc+" Free 3-day boost (normally "+t.boostCost+" Dark Crystal).")+
      '</small></div>'+(locked?'<button class="nextBtn" disabled>🔒 Core Lv '+t.coreReq+'</button>':
      '<button class="raidBtn" data-item-target="'+k+'">Boost ⭐</button>')+'</div>';});
  else if(id==="shovel")S.buildings.filter(function(b){return isObstacle(b)||TYPES[b.type].deco;})
    .slice(0,30).forEach(function(b){
      rows+=row(b.id,TYPES[b.type].name,"Move it anywhere on your island — it stays instead of being cleared.");});
  showModal("<h2>"+def.icon+" "+def.name+"</h2><p class='sub'>"+def.desc+"<br>You have <b>× "+
    bagCount(id)+"</b>. Pick a target:</p>"+(rows||"<p class='sub'>Nothing available right now.</p>")+
    '<button class="ghostBtn" id="pickerBack">← Back to Bag</button>');
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-item-target]"),function(btn){
    btn.addEventListener("click",function(){
      var raw=btn.getAttribute("data-item-target");
      var target=(id==="hammerBuilding"||id==="shovel")?parseInt(raw,10):raw;
      var r=useItem(id,{target:target});
      if(r===true)openInventory(def.kind==="snack"?"snacks":"items");
    });
  });
  $("pickerBack").addEventListener("click",function(){openInventory(def.kind==="snack"?"snacks":"items");});
  SFX.tap();
}

