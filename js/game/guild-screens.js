/* Aoi Kingdom — Guild, hero/siege screens, league, daily challenges
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ============================== PHASE 2: GUILD / HERO / SIEGE / LEAGUE / DAILY ============================== */
function guildComposition(type){
  var cap=guildCapacity(), cl=coreLevel(), comp=[], used=0;
  var seq;
  if(type==="ground")seq=
    cl>=8?["ruinWitch","valkyrie","wizard","hopper","rootRider"]:
    cl>=7?["wizard","archer","swordsman","titan"]:
    cl>=6?["yeti","witch","bowler","headhunter"]:
    cl>=5?["paladin","miner","wizard","archer"]:
    cl>=3?["giant","hopper","wizard","bomber","knight","wallSapper"]:
    cl>=2?["giant","swordsman","archer","wallSapper","knight"]:
    ["swordsman","archer","knight","archer","golem"];
  else if(type==="air")seq=
    cl>=7?["lavaHound","rider","healer","darkImp"]:
    cl>=6?["babyDragon","healer","stormDragon"]:
    cl>=4?["babyDragon","rider","healer","dragon"]:
    cl>=3?["balloon","darkImp","healer","dragon"]:
    ["dragon","archer","archer","knight"];
  else seq=
    cl>=8?["ruinWitch","healer","thrower","furnace"]:
    cl>=6?["wizard","healer","yeti","stormDragon"]:
    cl>=5?["paladin","babyDragon","bowler","healer"]:
    cl>=4?["babyDragon","giant","wizard","healer","rider"]:
    cl>=3?["balloon","hopper","darkImp","healer","bomber"]:
    cl>=2?["giant","swordsman","archer","lootRunner","wallSapper"]:
    ["swordsman","archer","dragon","knight","archer"];
  var guard=0;
  while(used<cap&&guard++<80){
    var added=false;
    for(var i=0;i<seq.length;i++){
      var k=seq[(guard+i)%seq.length];
      if((TROOPS[k].coreReq||1)>cl)continue;
      if(used+TROOPS[k].housing<=cap){comp.push(k);used+=TROOPS[k].housing;added=true;break;}
    }
    if(!added)break;
  }
  return comp;
}
function requestGuild(type){
  type=["ground","air","mixed"].indexOf(type)>=0?type:"mixed";
  var hall=guildHallBuilding();
  if(!hall){
    flashToast(coreLevel()<2?"🔒 Guild Hall unlocks at Crystal Core Lv 2 — upgrade the Core, then build it in BUILD.":
      S.buildings.some(function(b){return b.type==="guildHall";})?
      "The Guild Hall is being built/upgraded — wait for the builder, or tap it and use Finish Now.":
      "No Guild Hall yet! Build one in the BUILD shop (Core Lv 3), then request Guild troops here.");
    SFX.error();return false;
  }
  if(S.guild.troops.length){
    flashToast("Your Guild troops are already here ("+guildHousingUsed()+"/"+guildCapacity()+
      " space). Deploy them in a raid — or let them defend in Test My Defense — then request again.");
    SFX.error();return false;
  }
  var cd=guildCooldownLeft();
  if(cd>0){flashToast("Guild is regrouping — next request in "+cd+"s.");SFX.error();return false;}
  S.guild.type=type;
  S.guild.troops=guildComposition(type);
  S.guild.readyAt=Date.now()+90000;
  S.guild.requests++;S.stats.guildRequests++;
  dailyProgress("guild",1);
  SFX.guild();confetti();
  var names={};S.guild.troops.forEach(function(k){names[k]=(names[k]||0)+1;});
  var txt=Object.keys(names).map(function(k){return names[k]+" "+TROOPS[k].short;}).join(", ");
  flashToast("🛡 Guild troops arrived ("+type+"): "+txt+"! Deploy the Guild card in a raid.");
  refreshHUD();saveGame();
  if(sheetMode==="army")renderArmy();
  var gb=S.buildings.filter(function(b){return b.type==="guildHall";})[0];
  if(gb&&selectedId===gb.id)selectBuilding(gb);
  checkAchievements();
  return true;
}
function setHeroEquip(key){
  /* legacy Queen Blade/Cloak switch, now part of the equipment system */
  if(!HERO_EQUIP[key])return;
  S.heroEquip=key;
  refreshEquipmentUnlocks(true);
  S.equipment[key].unlocked=true;
  var list=(S.heroEquipment.hero||[]).filter(function(id){return id!==key;});
  S.heroEquipment.hero=[key].concat(list).slice(0,2);
  SFX.select();saveGame();
  flashToast("Queen equipped: "+HERO_EQUIP[key].name+" ("+HERO_EQUIP[key].desc+"). HP "+troopStats("hero").hp+" · Damage "+troopStats("hero").dps+"/s");
  if(sheetMode==="army")renderArmy();
}
function toggleHeroSelected(kind){
  if(!isHeroKind(kind))return false;
  if(!heroUnlocked(kind)){
    flashToast("🔒 "+HEROES[kind].name+" unlocks at Crystal Core Lv "+HEROES[kind].coreReq+"!");
    SFX.error();return false;}
  var sel=selectedHeroes().slice();
  var ix=sel.indexOf(kind);
  if(ix>=0){
    if(sel.length<=1){flashToast("At least 1 hero must stay selected for raids!");SFX.error();return false;}
    sel.splice(ix,1);
    flashToast(HEROES[kind].name+" removed from your raid team ("+sel.length+"/4 heroes).");
  }else{
    if(sel.length>=4){
      flashToast("⚠ Max 4 heroes per raid! Deselect one first — team: "+
        sel.map(function(k){return HEROES[k].short;}).join(", ")+".");
      SFX.error();return false;}
    sel.push(kind);
    flashToast(HEROES[kind].name+" joined your raid team ("+sel.length+"/4 heroes)!");
  }
  S.heroSelected=sel;SFX.select();saveGame();
  if(sheetMode==="army")renderArmy();
  return true;
}
function upgradeHero(kind){
  kind=kind||"hero";
  if(!isHeroKind(kind))return false;
  if(!heroUnlocked(kind)){
    flashToast("🔒 "+HEROES[kind].name+" unlocks at Crystal Core Lv "+HEROES[kind].coreReq+"!");
    SFX.error();return false;}
  if(kind!=="hero"&&!buildingOf("heroHall")){
    flashToast(S.buildings.some(function(b){return b.type==="heroHall";})?
      "The Hero Hall is being built/upgraded — wait for the builder, or tap it and use Finish Now.":
      "Build a Hero Hall in the BUILD shop (Core Lv 3) to train "+HEROES[kind].name+"!");
    SFX.error();return false;}
  var tr=heroTrainingOf(kind);
  if(tr){flashToast(HEROES[kind].name+" training is already running — "+
    Math.max(0,Math.ceil(tr.dur-tr.t))+"s left.");SFX.error();return false;}
  var lv=heroLevelOf(kind);
  if(lv>=10){flashToast(HEROES[kind].name+" is MAX Level 10!");SFX.error();return false;}
  if(lv>=heroMaxLevel(kind)){
    flashToast("🔒 "+HEROES[kind].name+" Level "+(lv+1)+" needs Crystal Core Lv "+
      Math.ceil((lv+1)/2)+" — upgrade the Core first!");
    SFX.error();return false;}
  var cost=heroUpgradeCost(kind);
  if(!canAfford(cost)){flashToast(missingMsg(cost));SFX.error();return false;}
  pay(cost);
  if(!S.heroTrainingBy)S.heroTrainingBy={};
  S.heroTrainingBy[kind]={t:0,dur:heroUpgradeTime(kind)};
  if(kind==="hero")S.heroTraining=S.heroTrainingBy.hero;
  SFX.hammer();refreshHUD();saveGame();
  flashToast(HEROES[kind].name+" training started! Level "+(lv+1)+" in "+
    heroUpgradeTime(kind)+"s. (This hero cannot raid while training.)");
  if(sheetMode==="army")renderArmy();
  return true;
}
function assignPet(heroKind,petKind){
  if(!isHeroKind(heroKind))return false;
  if(!buildingOf("petHouse")){
    flashToast(S.buildings.some(function(b){return b.type==="petHouse";})?
      "The Pet House is being built/upgraded — wait for the builder, or tap it and use Finish Now.":
      "Build a Pet House in the BUILD shop (Core Lv 5) to assign hero pets!");
    SFX.error();return false;}
  if(!S.heroPets)S.heroPets={};
  if(!petKind){
    S.heroPets[heroKind]=null;SFX.select();saveGame();
    flashToast(HEROES[heroKind].name+" will raid without a pet.");
    if(sheetMode==="army")renderArmy();
    return true;
  }
  if(!isPetKind(petKind))return false;
  if(!petUnlocked(petKind)){
    flashToast("🔒 "+PETS[petKind].name+" unlocks at Crystal Core Lv "+PETS[petKind].coreReq+"!");
    SFX.error();return false;}
  if(!heroUnlocked(heroKind)){
    flashToast("🔒 "+HEROES[heroKind].name+" unlocks at Crystal Core Lv "+HEROES[heroKind].coreReq+"!");
    SFX.error();return false;}
  /* one pet per hero, each pet serves one hero: swap if taken */
  var other=null;
  HERO_ORDER.forEach(function(h){if(h!==heroKind&&S.heroPets[h]===petKind)other=h;});
  var mine=S.heroPets[heroKind]||null;
  S.heroPets[heroKind]=petKind;
  if(other)S.heroPets[other]=mine;
  SFX.select();saveGame();
  flashToast(PETS[petKind].icon+" "+PETS[petKind].name+" now follows "+HEROES[heroKind].name+
    (other?" (swapped with "+HEROES[other].short+")":"")+" in raids and at home!");
  if(sheetMode==="army")renderArmy();
  return true;
}
function upgradePet(kind){
  if(!isPetKind(kind))return false;
  if(!buildingOf("petHouse")){
    flashToast("Build a Pet House in the BUILD shop (Core Lv 5) to train pets!");
    SFX.error();return false;}
  if(!petUnlocked(kind)){
    flashToast("🔒 "+PETS[kind].name+" unlocks at Crystal Core Lv "+PETS[kind].coreReq+"!");
    SFX.error();return false;}
  if(!S.petTraining)S.petTraining={};
  if(S.petTraining[kind]){
    flashToast(PETS[kind].name+" training is already running — "+
      Math.max(0,Math.ceil(S.petTraining[kind].dur-S.petTraining[kind].t))+"s left.");
    SFX.error();return false;}
  var lv=petLevelOf(kind);
  if(lv>=10){flashToast(PETS[kind].name+" is MAX Level 10!");SFX.error();return false;}
  if(lv>=Math.min(10,2*coreLevel())){
    flashToast("🔒 "+PETS[kind].name+" Level "+(lv+1)+" needs Crystal Core Lv "+
      Math.ceil((lv+1)/2)+" — upgrade the Core first!");
    SFX.error();return false;}
  var cost=petUpgradeCost(kind);
  if(!canAfford(cost)){flashToast(missingMsg(cost));SFX.error();return false;}
  pay(cost);S.petTraining[kind]={t:0,dur:petUpgradeTime(kind)};
  SFX.hammer();refreshHUD();saveGame();
  flashToast(PETS[kind].icon+" "+PETS[kind].name+" training started! Level "+(lv+1)+
    " in "+petUpgradeTime(kind)+"s.");
  if(sheetMode==="army")renderArmy();
  return true;
}
function toggleEquipment(id){
  var e=EQUIPMENT[id];if(!e)return false;
  refreshEquipmentUnlocks(true);
  if(!S.equipment[id].unlocked){
    flashToast("🔒 "+e.name+" unlocks at "+equipUnlockText(id)+".");
    SFX.error();return false;}
  if(!buildingOf("blacksmith")&&!(e.hero==="hero"&&(id==="blade"||id==="cloak"))){
    flashToast(S.buildings.some(function(b){return b.type==="blacksmith";})?
      "The Crystal Blacksmith is being built/upgraded — wait for the builder, or tap it and use Finish Now.":
      "Build a Crystal Blacksmith in the BUILD shop (Core Lv 4) to equip hero gear!");
    SFX.error();return false;}
  if(!S.heroEquipment)S.heroEquipment=defaultHeroEquipment();
  var list=(S.heroEquipment[e.hero]||[]).slice();
  var ix=list.indexOf(id);
  if(ix>=0){
    list.splice(ix,1);
    flashToast(e.name+" unequipped from "+HEROES[e.hero].name+" ("+list.length+"/2 slots used).");
  }else{
    if(list.length>=2){
      flashToast("⚠ "+HEROES[e.hero].name+" already wears 2 equipment pieces ("+
        list.map(function(x){return EQUIPMENT[x].name;}).join(", ")+") — unequip one first!");
      SFX.error();return false;}
    list.push(id);
    flashToast("⚒ "+e.name+" equipped on "+HEROES[e.hero].name+"! "+e.desc+".");
  }
  S.heroEquipment[e.hero]=list;
  if(e.hero==="hero"&&(id==="blade"||id==="cloak")&&ix<0)S.heroEquip=id;
  SFX.select();saveGame();
  if(sheetMode==="army")renderArmy();
  return true;
}
function upgradeEquipment(id){
  var e=EQUIPMENT[id];if(!e)return false;
  refreshEquipmentUnlocks(true);
  if(!S.equipment[id].unlocked){
    flashToast("🔒 "+e.name+" unlocks at "+equipUnlockText(id)+" first.");
    SFX.error();return false;}
  if(!buildingOf("blacksmith")){
    flashToast("Build a Crystal Blacksmith in the BUILD shop (Core Lv 4) to upgrade equipment!");
    SFX.error();return false;}
  var lv=equipLevelOf(id);
  if(lv>=10){flashToast(e.name+" is MAX Level 10!");SFX.error();return false;}
  var cost=equipOreCost(id);
  if(!canAffordOres(cost)){
    flashToast("Not enough ores for "+e.name+" Lv "+(lv+1)+" — needs "+oreCostText(cost)+
      ". You have "+oreText()+". Earn ores from raids, achievements, daily challenges and the Medal Shop.");
    SFX.error();return false;}
  S.ores.petal-=(cost.petal||0);S.ores.moon-=(cost.moon||0);S.ores.star-=(cost.star||0);
  S.equipment[id].lv=lv+1;
  S.stats.equipUpgrades=(S.stats.equipUpgrades||0)+1;
  S.xp+=10;SFX.hammer();SFX.win();refreshHUD();saveGame();
  flashToast("⚒ "+e.name+" upgraded to Level "+(lv+1)+"! "+e.desc+" (stronger now). Ores left: "+oreText());
  if(sheetMode==="army")renderArmy();
  checkAchievements();
  return true;
}
function buyMedalEquipment(id){
  var e=EQUIPMENT[id];if(!e||!e.unlock.medals)return false;
  refreshEquipmentUnlocks(true);
  if(S.equipment[id].unlocked){flashToast(e.name+" is already unlocked!");return false;}
  var cost={medals:e.unlock.medals};
  if(!canAfford(cost)){flashToast(missingMsg(cost));SFX.error();return false;}
  pay(cost);S.equipment[id].unlocked=true;
  S.stats.equipUnlocked=(S.stats.equipUnlocked||0)+1;
  SFX.win();confetti();refreshHUD();saveGame();
  flashToast("⚒ "+e.name+" unlocked for "+HEROES[e.hero].name+"! Equip it at the Blacksmith.");
  if(sheetMode==="army")renderArmy();
  return true;
}
function upgradeAbility(){
  if(S.abilityTraining){flashToast("Crystal Nova training is already running.");SFX.error();return;}
  if((S.heroAbilityLv||1)>=5){flashToast("Crystal Nova is MAX Level 5!");SFX.error();return;}
  var cost=abilityUpgradeCost();
  if(!canAfford(cost)){flashToast(missingMsg(cost));SFX.error();return;}
  pay(cost);S.abilityTraining={t:0,dur:abilityUpgradeTime()};
  SFX.hammer();refreshHUD();saveGame();
  flashToast("Crystal Nova training started! Level "+((S.heroAbilityLv||1)+1)+" in "+abilityUpgradeTime()+"s.");
  if(sheetMode==="army")renderArmy();
}

function buildSiege(kind){
  kind=isSiegeKind(kind)?kind:"ram";
  var def=SIEGES[kind];
  if(coreLevel()<def.coreReq){
    flashToast("🔒 "+def.name+" unlocks at Crystal Core Lv "+def.coreReq+"!");
    SFX.error();return false;}
  var ws=buildingOf("workshop");
  if(!ws){flashToast(S.buildings.some(function(b){return b.type==="workshop";})?
    "The Siege Workshop is being built/upgraded — wait for the builder, or tap it and use Finish Now.":
    "Siege machines are built in the Siege Workshop — build one in the BUILD shop (Core Lv 4) first.");
    SFX.error();return false;}
  if((S.siege.ready||0)+(S.siege.queue||0)>=1){
    flashToast(S.siege.ready?
      "Your "+SIEGES[siegeReadyKind()||"ram"].name+" is ready — deploy its card in a raid! (One siege machine per raid.)":
      SIEGES[S.siege.queueKind||"ram"].name+" is being built in the Workshop…");
    SFX.error();return false;}
  if(S.elixir<def.cost){flashToast(missingMsg({elixir:def.cost}));SFX.error();return false;}
  S.elixir-=def.cost;
  S.siege.queue=1;S.siege.queueKind=kind;S.siege.t=0;
  S.siege.dur=siegeBuildTime(kind);
  SFX.hammer();refreshHUD();saveGame();
  flashToast(def.name+" building in the Workshop… ready in "+S.siege.dur+"s."+
    (def.carries?" It will carry your Guild troops!":""));
  if(sheetMode==="army")renderArmy();
  return true;
}
function upgradeSiege(kind){
  if(!isSiegeKind(kind))return false;
  var def=SIEGES[kind], lv=siegeLevelOf(kind);
  if(!buildingOf("workshop")){
    flashToast("Build a Siege Workshop in the BUILD shop (Core Lv 4) to upgrade siege machines!");
    SFX.error();return false;}
  if(lv>=5){flashToast(def.name+" is MAX Level 5!");SFX.error();return false;}
  if(lv>=siegeMaxLevel(kind)){
    flashToast("🔒 "+def.name+" Lv "+(lv+1)+" needs Crystal Core Lv "+(lv+3)+"!");
    SFX.error();return false;}
  var cost=siegeUpgradeCost(kind);
  if(!canAfford(cost)){flashToast(missingMsg(cost));SFX.error();return false;}
  pay(cost);
  if(!S.siege.levels)S.siege.levels={};
  S.siege.levels[kind]=lv+1;
  S.stats.siegeUpgrades=(S.stats.siegeUpgrades||0)+1;
  S.xp+=12;SFX.hammer();SFX.win();refreshHUD();saveGame();
  flashToast("🛠 "+def.name+" upgraded to Level "+(lv+1)+"! HP "+
    troopStats(kind).hp+" · Damage "+troopStats(kind).dps+"/s");
  if(sheetMode==="army")renderArmy();
  checkAchievements();
  return true;
}
function trainSquad(id){
  if(!isSquadId(id))return false;
  var sq=SQUADS[id];
  if(coreLevel()<sq.coreReq){
    flashToast("🔒 "+sq.name+" unlocks at Crystal Core Lv "+sq.coreReq+"!");
    SFX.error();return false;}
  if(!buildingOf("squadBarracks")){
    flashToast(S.buildings.some(function(b){return b.type==="squadBarracks";})?
      "The Squad Barracks is being built/upgraded — wait for the builder, or tap it and use Finish Now.":
      "Squads train in the Squad Barracks — build one in the BUILD shop (Core Lv 6) first.");
    SFX.error();return false;}
  var housing=squadHousing(id);
  if(housingUsed()+housing>campCapacity()){
    flashToast("Camp is full ("+housingUsed()+"/"+campCapacity()+")! "+sq.name+
      " needs "+housing+" space — upgrade your Army Camp or build a new one in BUILD.");
    SFX.error();return false;}
  var cost=squadCost(id);
  if(!canAfford(cost)){flashToast(missingMsg(cost));SFX.error();return false;}
  pay(cost);
  if(!S.squads)S.squads={counts:{},queue:[],t:0};
  S.squads.queue.push(id);
  if(S.squads.queue.length===1)S.squads.t=0;
  S.stats.squadsTrained=(S.stats.squadsTrained||0)+1;
  S.stats.trained+=squadTroopCount(id);
  dailyProgress("train",squadTroopCount(id));
  SFX.tap();refreshHUD();saveGame();
  flashToast("⚔ "+sq.name+" training ("+squadCompText(id)+") — ready in "+
    squadTrainTime(id)+"s. It deploys as ONE card!");
  if(sheetMode==="army")renderArmy();
  checkAchievements();
  return true;
}
function openSiegeWorkshopScreen(){
  var ws=buildingOf("workshop");
  var readyKind=siegeReadyKind();
  var html="<h2>🛠 Siege Workshop"+(ws?" Lv "+ws.level:"")+"</h2><p class='sub'>"+
    "Build <b>ONE siege machine</b> here and deploy its card in a raid (1 per raid). "+
    "Carrying machines load your Guild troops inside. Upgrade machines to Lv 5 for more HP and damage."+
    (ws?" Workshop Lv "+ws.level+" builds faster.":" <b>Build a Siege Workshop (BUILD, Core Lv 4)</b> to build machines.")+
    "<br>"+(readyKind?"Ready now: <b>"+SIEGES[readyKind].name+" Lv "+siegeLevelOf(readyKind)+"</b> ✔":
      S.siege.queue?"Building: <b>"+SIEGES[S.siege.queueKind||"ram"].name+"</b> — "+
        Math.max(0,Math.ceil((S.siege.dur||20)-S.siege.t))+"s left.":
      "No machine ready — build one below!")+"</p>";
  SIEGE_ORDER.forEach(function(kind){
    var def=SIEGES[kind],st=troopStats(kind),lv=siegeLevelOf(kind);
    var locked=coreLevel()<def.coreReq;
    var isReady=readyKind===kind, isBuilding=S.siege.queue&&S.siege.queueKind===kind;
    html+='<div class="trainRow'+(locked?" locked":"")+'" style="border-color:'+def.color+'">'+
      '<span class="ic">'+TROOP_ICONS[kind]+'</span>'+
      '<div class="info"><b>'+def.name+'</b> <span class="lvlTag">LV '+lv+' / 5</span> '+
      '<span style="color:'+def.color+';font-weight:900">'+def.tag+'</span>'+
      (isReady?' <span style="color:#5cf0b8;font-weight:900">READY ✔</span>':"")+
      '<p>'+def.desc+'<br>HP '+st.hp+' · Damage '+st.dps+'/s · Speed '+def.speed+
      ' · Range '+def.range+(def.flying?" · Flying":"")+(def.parked?" · Parked":"")+
      (def.wallMul?" · x"+def.wallMul+" vs walls":"")+(def.carries?" · Carries Guild troops":"")+
      '<br>Build '+siegeBuildTime(kind)+'s · '+(locked?
        "🔒 Unlocks at Core Lv "+def.coreReq:"Unlocked at Core Lv "+def.coreReq)+'</p></div>'+
      '<div style="display:flex;flex-direction:column;gap:6px;flex:none">'+
      (locked?'<button class="trainBtn" disabled>🔒 Core Lv '+def.coreReq+'</button>':
       isReady?'<button class="trainBtn" disabled>READY ✔</button>':
       isBuilding?'<button class="trainBtn" disabled>Building… '+
         Math.max(0,Math.ceil((S.siege.dur||def.time)-S.siege.t))+'s</button>':
       (S.siege.ready||S.siege.queue)?'<button class="trainBtn" disabled>1 machine<br>at a time</button>':
       '<button class="trainBtn" data-siege-build="'+kind+'">Build<br>'+
         costHtml({elixir:def.cost})+'</button>')+
      (locked?'<button class="trainBtn" disabled>Locked</button>':
       lv>=5?'<button class="trainBtn" disabled>MAX LV 5</button>':
       lv>=siegeMaxLevel(kind)?'<button class="trainBtn" disabled>🔒 Core Lv '+(lv+3)+'</button>':
       '<button class="trainBtn" data-siege-upgrade="'+kind+'" style="background:linear-gradient(180deg,#7bf0e2,#0da89b);border-color:#c2fff4;box-shadow:0 5px 0 #07714e">Upgrade ↑ Lv '+(lv+1)+'<br>'+
         costHtml(siegeUpgradeCost(kind))+'</button>')+
      '</div></div>';
  });
  html+='<button class="ghostBtn" id="wsClose">Close</button>';
  showModal(html);
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-siege-build]"),function(btn){
    btn.addEventListener("click",function(){
      if(buildSiege(btn.getAttribute("data-siege-build")))openSiegeWorkshopScreen();});
  });
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-siege-upgrade]"),function(btn){
    btn.addEventListener("click",function(){
      if(upgradeSiege(btn.getAttribute("data-siege-upgrade")))openSiegeWorkshopScreen();});
  });
  $("wsClose").addEventListener("click",function(){hideModal();SFX.tap();});
  SFX.tap();
}
function openSquadBarracksScreen(){
  var sb=buildingOf("squadBarracks");
  var html="<h2>⚔ Squad Barracks"+(sb?" Lv "+sb.level:"")+"</h2><p class='sub'>"+
    "Train a <b>whole squad as one housing block</b> (10% cheaper than training separately) "+
    "and deploy it from <b>one card</b> in formation. Army space: <b>"+housingUsed()+"/"+
    campCapacity()+"</b> · Squads ready: <b>"+squadsReadyTotal()+"</b>"+
    (S.squads&&S.squads.queue.length?" · Training: <b>"+
      SQUADS[S.squads.queue[0]].name+"</b> ("+S.squads.queue.length+" in queue)":"")+
    (sb?"":"<br><b>Build a Squad Barracks (BUILD, Core Lv 6)</b> to train squads.")+"</p>";
  SQUAD_ORDER.forEach(function(id){
    var sq=SQUADS[id],locked=coreLevel()<sq.coreReq;
    var ready=squadReadyCount(id),queued=squadQueueCount(id);
    html+='<div class="trainRow'+(locked?" locked":"")+'" style="border-color:'+sq.color+'">'+
      '<span class="ic">'+TROOP_ICONS[sq.lead]+'</span>'+
      '<div class="info"><b>'+sq.name+'</b> '+
      '<span style="color:'+sq.color+';font-weight:900">SQUAD</span> '+
      '<span style="color:#9fe8dd;font-weight:900">× '+ready+
      (queued?" (+ "+queued+" training)":"")+'</span>'+
      '<p>'+sq.desc+'<br><b>Composition:</b> '+squadCompText(id)+
      ' ('+squadTroopCount(id)+' troops)<br>Space '+squadHousing(id)+
      ' · Train '+squadTrainTime(id)+'s · '+(locked?
        "🔒 Unlocks at Core Lv "+sq.coreReq:"Unlocked at Core Lv "+sq.coreReq)+'</p></div>'+
      (locked?'<button class="trainBtn" disabled>🔒 Core Lv '+sq.coreReq+'</button>':
       '<button class="trainBtn" data-squad-train="'+id+'">Train Squad<br>'+
         costHtml(squadCost(id))+'</button>')+
      '</div>';
  });
  html+='<button class="ghostBtn" id="sqClose">Close</button>';
  showModal(html);
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-squad-train]"),function(btn){
    btn.addEventListener("click",function(){
      if(trainSquad(btn.getAttribute("data-squad-train")))openSquadBarracksScreen();});
  });
  $("sqClose").addEventListener("click",function(){hideModal();SFX.tap();});
  SFX.tap();
}
var petAssignHero="hero", equipHeroSel="hero";
function heroChipsHtml(attr,current){
  return '<div class="equipRow">'+HERO_ORDER.map(function(kind){
    var locked=!heroUnlocked(kind);
    return '<button class="equipBtn'+(current===kind?" sel":"")+'" '+attr+'="'+kind+'"'+
      (locked?" disabled":"")+'>'+(locked?"🔒 ":"")+HEROES[kind].short+
      '<br><small>'+(locked?"Core Lv "+HEROES[kind].coreReq:"Lv "+heroLevelOf(kind))+'</small></button>';
  }).join("")+'</div>';
}
function openHero(){openHeroHallScreen();}
function openHeroHallScreen(){
  refreshEquipmentUnlocks(true);
  var hall=buildingOf("heroHall");
  var teamNow=selectedHeroes();
  var html="<h2>👑 Hero Hall"+(hall?" Lv "+hall.level:"")+"</h2><p class='sub'>"+
    "6 heroes live here. Pick up to <b>4 heroes</b> for each raid (team now: <b>"+
    teamNow.map(function(k){return HEROES[k].short;}).join(", ")+" ("+teamNow.length+"/4)</b>). "+
    "Every hero has an ability button in battle, defends your village in Test My Defense, "+
    "and can wear 2 equipment pieces + 1 pet."+
    (hall?" Training speed x"+(1+0.25*(hall.level-1)).toFixed(2)+".":
      " <b>Build a Hero Hall (BUILD, Core Lv 3)</b> to train heroes other than the Queen.")+
    "<br>Dark Crystal: <b>"+fmt(S.dark||0)+" / "+fmt(capacity("dark"))+"</b> · Ores: <b>"+oreText()+"</b></p>";
  HERO_ORDER.forEach(function(kind){
    var hb=HEROES[kind],st=troopStats(kind),locked=!heroUnlocked(kind);
    var tr=heroTrainingOf(kind),inTeam=teamNow.indexOf(kind)>=0;
    var petKind=S.heroPets&&S.heroPets[kind];
    html+='<div class="campRow'+(locked?" locked":"")+'"><div class="info"><b>'+hb.name+
      '</b> <span class="lvlTag">LV '+st.level+' / 10</span> '+
      '<span style="color:'+hb.color+';font-weight:900">'+(locked?"🔒 CORE LV "+hb.coreReq:inTeam?"IN TEAM ✔":"BENCH")+'</span>'+
      '<small>'+hb.desc+'<br>HP '+st.hp+' · Damage '+st.dps+'/s · Speed '+st.speed.toFixed(2)+
      ' · Range '+st.range+(st.flying?" · Flying":"")+(st.auraHeal?" · Aura heal +"+st.auraHeal+"/s":"")+
      '<br>'+hb.abilityIcon+' <b>'+hb.ability+'</b>'+
      (kind==="hero"?' Lv '+(S.heroAbilityLv||1)+'/5':"")+
      ' · Pet: <b>'+(petKind?PETS[petKind].icon+" "+PETS[petKind].name+" Lv "+petLevelOf(petKind):"none")+'</b>'+
      ' · Gear: <b>'+(equippedIds(kind).map(function(id){
        return EQUIPMENT[id].name+" Lv "+equipLevelOf(id);}).join(", ")||"none")+'</b></small></div>'+
      '<div style="display:flex;flex-direction:column;gap:6px;flex:none">'+
      (locked?'<button class="nextBtn" disabled>🔒 Core Lv '+hb.coreReq+'</button>':
       '<button class="nextBtn" data-hh-select="'+kind+'">'+(inTeam?"In Team ✔":"Select")+'</button>')+
      (locked?'<button class="nextBtn" disabled>Locked</button>':
       tr?'<button class="nextBtn" disabled>Training… '+Math.max(0,Math.ceil(tr.dur-tr.t))+'s</button>':
       st.level>=10?'<button class="nextBtn" disabled>MAX LV</button>':
       st.level>=heroMaxLevel(kind)?'<button class="nextBtn" disabled>🔒 Core Lv '+Math.ceil((st.level+1)/2)+'</button>':
       '<button class="raidBtn" data-hh-train="'+kind+'">Train ↑ Lv '+(st.level+1)+'<br>'+costHtml(heroUpgradeCost(kind))+'</button>')+
      '</div></div>';
  });
  html+=(S.abilityTraining?'<button class="ghostBtn" disabled>✦ Crystal Nova training… '+
      Math.max(0,Math.ceil(S.abilityTraining.dur-S.abilityTraining.t))+'s</button>':
     (S.heroAbilityLv||1)>=5?'<button class="ghostBtn" disabled>✦ Crystal Nova MAX Level 5</button>':
     '<button class="ghostBtn" id="abilityUpBtn">Train ✦ Crystal Nova → Lv '+((S.heroAbilityLv||1)+1)+
      ' · '+costHtml(abilityUpgradeCost())+' · '+abilityUpgradeTime()+'s</button>')+
    '<button class="bigBtn" id="hhPets">🐾 Pet House — assign pets</button>'+
    '<button class="bigBtn" id="hhSmith">⚒ Crystal Blacksmith — equipment</button>'+
    '<button class="ghostBtn" id="hhClose">Close</button>';
  showModal(html);
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-hh-select]"),function(btn){
    btn.addEventListener("click",function(){
      if(toggleHeroSelected(btn.getAttribute("data-hh-select")))openHeroHallScreen();});
  });
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-hh-train]"),function(btn){
    btn.addEventListener("click",function(){
      if(upgradeHero(btn.getAttribute("data-hh-train")))openHeroHallScreen();});
  });
  var au=$("abilityUpBtn");if(au)au.addEventListener("click",function(){upgradeAbility();openHeroHallScreen();});
  $("hhPets").addEventListener("click",openPetHouseScreen);
  $("hhSmith").addEventListener("click",openBlacksmithScreen);
  $("hhClose").addEventListener("click",function(){hideModal();SFX.tap();});
  SFX.tap();
}
function openPetHouseScreen(){
  var house=buildingOf("petHouse");
  if(!heroUnlocked(petAssignHero))petAssignHero="hero";
  var html="<h2>🐾 Pet House"+(house?" Lv "+house.level:"")+"</h2><p class='sub'>"+
    "12 hero pets. Assign <b>1 pet per hero</b> — it deploys with the hero, follows them in battle "+
    "and stands beside them at home. Level pets with Dark Crystal (training timer in the Pet House)."+
    (house?"":" <b>Build a Pet House (BUILD, Core Lv 5)</b> to assign and train pets.")+
    "<br>Dark Crystal: <b>"+fmt(S.dark||0)+" / "+fmt(capacity("dark"))+"</b>"+
    "<br>Assigning to: <b>"+HEROES[petAssignHero].name+"</b> (tap a hero, then tap Assign on a pet)</p>"+
    heroChipsHtml("data-pet-hero",petAssignHero)+
    '<div class="campRow"><div class="info"><b>'+HEROES[petAssignHero].name+' pet now: '+
    ((S.heroPets&&S.heroPets[petAssignHero])?
      PETS[S.heroPets[petAssignHero]].icon+" "+PETS[S.heroPets[petAssignHero]].name:"none")+
    '</b><small>Each pet serves one hero — assigning a taken pet swaps them.</small></div>'+
    '<button class="nextBtn" id="petUnassign"'+((S.heroPets&&S.heroPets[petAssignHero])?"":" disabled")+
    '>No Pet</button></div>';
  PET_ORDER.forEach(function(kind){
    var pb=PETS[kind],st=troopStats(kind),locked=!petUnlocked(kind);
    var assignedTo=null;
    HERO_ORDER.forEach(function(h){if(S.heroPets&&S.heroPets[h]===kind)assignedTo=h;});
    var tr=S.petTraining&&S.petTraining[kind];
    html+='<div class="trainRow'+(locked?" locked":"")+'" style="border-color:'+pb.color+'">'+
      '<span class="ic">'+TROOP_ICONS[kind]+'</span>'+
      '<div class="info"><b>'+pb.icon+' '+pb.name+'</b> <span class="lvlTag">LV '+st.level+' / 10</span> '+
      '<span style="color:'+pb.color+';font-weight:900">'+
      (locked?"🔒 CORE LV "+pb.coreReq:assignedTo?"WITH "+HEROES[assignedTo].short.toUpperCase()+" ✔":"FREE")+'</span>'+
      '<p>'+pb.desc+'<br>HP '+st.hp+' · '+(st.heal?"Heal "+st.heal+"/s · ":"")+'Damage '+st.dps+
      '/s · Speed '+pb.speed+' · Range '+pb.range+(st.flying?" · Flying":"")+
      (st.splash?" · Splash":"")+(kind==="greedyRaven"?" · +12% loot":"")+'</p></div>'+
      '<div style="display:flex;flex-direction:column;gap:6px;flex:none">'+
      (locked?'<button class="trainBtn" disabled>🔒 Core Lv '+pb.coreReq+'</button>':
       assignedTo===petAssignHero?'<button class="trainBtn" disabled>Assigned ✔</button>':
       '<button class="trainBtn" data-pet-assign="'+kind+'" style="background:linear-gradient(180deg,#5cf0b8,#0da271);color:#04382a;border-color:#c2ffe9;box-shadow:0 5px 0 #07714e">Assign to<br>'+HEROES[petAssignHero].short+'</button>')+
      (locked?'<button class="trainBtn" disabled>Locked</button>':
       tr?'<button class="trainBtn" disabled>Training… '+Math.max(0,Math.ceil(tr.dur-tr.t))+'s</button>':
       st.level>=10?'<button class="trainBtn" disabled>MAX LV</button>':
       st.level>=Math.min(10,2*coreLevel())?'<button class="trainBtn" disabled>🔒 Core Lv '+Math.ceil((st.level+1)/2)+'</button>':
       '<button class="trainBtn" data-pet-train="'+kind+'">Train ↑ Lv '+(st.level+1)+'<br>'+costHtml(petUpgradeCost(kind))+'</button>')+
      '</div></div>';
  });
  html+='<button class="ghostBtn" id="petClose">Close</button>';
  showModal(html);
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-pet-hero]"),function(btn){
    btn.addEventListener("click",function(){
      petAssignHero=btn.getAttribute("data-pet-hero");SFX.tap();openPetHouseScreen();});
  });
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-pet-assign]"),function(btn){
    btn.addEventListener("click",function(){
      if(assignPet(petAssignHero,btn.getAttribute("data-pet-assign"))){
        if(mode==="home")buildWorld();
        openPetHouseScreen();}});
  });
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-pet-train]"),function(btn){
    btn.addEventListener("click",function(){
      if(upgradePet(btn.getAttribute("data-pet-train")))openPetHouseScreen();});
  });
  var un=$("petUnassign");if(un)un.addEventListener("click",function(){
    if(assignPet(petAssignHero,null)){if(mode==="home")buildWorld();openPetHouseScreen();}});
  $("petClose").addEventListener("click",function(){hideModal();SFX.tap();});
  SFX.tap();
}
function openBlacksmithScreen(){
  refreshEquipmentUnlocks(true);
  var smith=buildingOf("blacksmith");
  if(!heroUnlocked(equipHeroSel))equipHeroSel="hero";
  var worn=equippedIds(equipHeroSel);
  var html="<h2>⚒ Crystal Blacksmith"+(smith?" Lv "+smith.level:"")+"</h2><p class='sub'>"+
    "38 equipment pieces — equip <b>2 per hero</b>. <b>Passive</b> pieces always work; "+
    "<b>Ability</b> pieces fire with the hero ability button. Upgrade pieces with ores (stronger effect)."+
    (smith?"":" <b>Build a Crystal Blacksmith (BUILD, Core Lv 4)</b> to equip and upgrade gear.")+
    "<br>Your ores: <b>"+oreText()+"</b> · Raid Medals: <b>"+fmt(S.medals||0)+"</b>"+
    "<br>"+HEROES[equipHeroSel].name+" wears <b>"+worn.length+"/2</b>: <b>"+
    (worn.map(function(id){return EQUIPMENT[id].name+" Lv "+equipLevelOf(id);}).join(", ")||"nothing")+
    "</b> · HP "+troopStats(equipHeroSel).hp+" · Damage "+troopStats(equipHeroSel).dps+"/s</p>"+
    heroChipsHtml("data-eq-hero",equipHeroSel);
  EQUIP_ORDER.filter(function(id){return EQUIPMENT[id].hero===equipHeroSel;}).forEach(function(id){
    var e=EQUIPMENT[id],unlocked=S.equipment[id].unlocked,lv=equipLevelOf(id);
    var isWorn=worn.indexOf(id)>=0;
    var cost=equipOreCost(id);
    html+='<div class="campRow'+(unlocked?"":" locked")+'"><div class="info"><b>'+
      (e.type==="ability"?"✦ ":"⚔ ")+e.name+'</b> <span class="lvlTag">LV '+lv+' / 10</span> '+
      '<span style="font-weight:900;color:'+(e.type==="ability"?"#d9b8ff":"#7bf0e2")+'">'+
      e.type.toUpperCase()+'</span>'+(isWorn?' <span style="color:#ffd76e;font-weight:900">EQUIPPED ✔</span>':"")+
      '<small>'+e.desc+'<br>'+(unlocked?
        "Upgrade to Lv "+(lv+1)+": "+(lv>=10?"MAX":oreCostText(cost)):
        "🔒 Unlock: "+equipUnlockText(id))+'</small></div>'+
      '<div style="display:flex;flex-direction:column;gap:6px;flex:none">'+
      (!unlocked&&e.unlock.medals?
        '<button class="raidBtn" data-eq-buy="'+id+'">Unlock<br>'+e.unlock.medals+' Medals</button>':
       !unlocked?'<button class="nextBtn" disabled>🔒 '+equipUnlockText(id)+'</button>':
       '<button class="nextBtn" data-eq-toggle="'+id+'">'+(isWorn?"Unequip":"Equip")+'</button>')+
      (unlocked&&lv<10?'<button class="raidBtn" data-eq-upgrade="'+id+'">Upgrade ↑<br>'+oreCostText(cost)+'</button>':
       unlocked?'<button class="nextBtn" disabled>MAX LV</button>':
       '<button class="nextBtn" disabled>Locked</button>')+
      '</div></div>';
  });
  html+='<button class="ghostBtn" id="smithClose">Close</button>';
  showModal(html);
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-eq-hero]"),function(btn){
    btn.addEventListener("click",function(){
      equipHeroSel=btn.getAttribute("data-eq-hero");SFX.tap();openBlacksmithScreen();});
  });
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-eq-toggle]"),function(btn){
    btn.addEventListener("click",function(){
      if(toggleEquipment(btn.getAttribute("data-eq-toggle")))openBlacksmithScreen();});
  });
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-eq-upgrade]"),function(btn){
    btn.addEventListener("click",function(){
      if(upgradeEquipment(btn.getAttribute("data-eq-upgrade")))openBlacksmithScreen();});
  });
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-eq-buy]"),function(btn){
    btn.addEventListener("click",function(){
      if(buyMedalEquipment(btn.getAttribute("data-eq-buy")))openBlacksmithScreen();});
  });
  $("smithClose").addEventListener("click",function(){hideModal();SFX.tap();});
  SFX.tap();
}
/* ---- Phase 1 catalogue screens: hero hall / workshop / blacksmith / pets / helpers / medal shop ---- */
function lockedSlot(title,sub){
  return '<div class="campRow locked"><div class="info"><b>🔒 '+title+'</b><small>'+sub+'</small></div>'+
    '<button class="nextBtn" disabled>Locked</button></div>';
}
function openBuildingScreen(type){
  var b=buildingOf(type);
  if(!b){flashToast(TYPES[type].name+" is being built/upgraded — wait for the builder, or tap it and use Finish Now.");SFX.error();return;}
  var hs=troopStats("hero"),ws=troopStats("warden"),html="";
  if(type==="heroHall"){openHeroHallScreen();return;}
  else if(type==="blacksmith"){openBlacksmithScreen();return;}
  else if(type==="petHouse"){openPetHouseScreen();return;}
  else if(type==="workshop"){openSiegeWorkshopScreen();return;}
  else if(type==="squadBarracks"){openSquadBarracksScreen();return;}
  else if(type==="helperHut"){openInventory("helpers");return;}
  else if(type==="heroHallLegacyUnused"){
    html="<h2>👑 Hero Hall Lv "+b.level+"</h2><p class='sub'>Your heroes live and train here. Hero training speed x"+
      (1+0.25*(b.level-1)).toFixed(2)+" — upgrade the Hall to train faster.</p>"+
      '<div class="campRow"><div class="info"><b>Aoi Knight Queen</b> <span class="lvlTag">LV '+hs.level+' / 10</span>'+
      "<small>HP "+hs.hp+" · Damage "+hs.dps+"/s · Gear: "+(HERO_EQUIP[S.heroEquip]||HERO_EQUIP.blade).name+
      " · ✦ Crystal Nova Lv "+(S.heroAbilityLv||1)+"</small></div>"+
      '<button class="raidBtn" id="hhQueen">Train / Gear</button></div>'+
      '<div class="campRow'+(coreLevel()>=5?"":" locked")+'"><div class="info"><b>Sakura Warden</b> <span class="lvlTag">LV '+ws.level+"</span>"+
      "<small>"+(coreLevel()>=5?"HP "+ws.hp+" · Damage "+ws.dps+"/s · healing aura +"+ws.auraHeal+" HP/s. Deploys once per raid.":
      "🔒 Unlocks at Crystal Core Lv 5.")+"</small></div>"+
      '<button class="nextBtn" disabled>'+(coreLevel()>=5?"Ready ✔":"Core Lv 5")+"</button></div>"+
      lockedSlot("Third Hero","A new hero will join the Hall in a later update.");
  }else if(type==="blacksmithLegacyUnused"){
    var eqBtns=Object.keys(HERO_EQUIP).map(function(k){
      var e=HERO_EQUIP[k];
      return '<button class="equipBtn'+(S.heroEquip===k?" sel":"")+'" data-equip="'+k+'">'+
        (k==="blade"?"⚔ ":"🌸 ")+e.name+(S.heroEquip===k?" ✔":"")+"<br><small>"+e.desc+"</small></button>";}).join("");
    html="<h2>⚒ Crystal Blacksmith Lv "+b.level+"</h2><p class='sub'>Forge hero equipment from ores earned in raids, achievements and daily challenges.<br><b>"+
      oreText()+"</b><br>Queen gear now: <b>"+(HERO_EQUIP[S.heroEquip]||HERO_EQUIP.blade).name+"</b> — tap to switch before a raid.</p>"+
      "<div class='equipRow'>"+eqBtns+"</div>"+
      lockedSlot("Epic Equipment Forge","New equipment pieces unlock with the equipment update — keep collecting Petal, Moon and Star Ore!")+
      lockedSlot("Warden Equipment","Sakura Warden gear arrives with the equipment update.");
  }else if(type==="petHouseLegacyUnused"){
    html="<h2>🐾 Pet House Lv "+b.level+"</h2><p class='sub'>Hero pets will follow your Queen and Warden into battle, each with its own ability. Your ores: <b>"+oreText()+"</b></p>"+
      lockedSlot("Petal Fox","Unlocks with the pets update — it will dash beside the Queen.")+
      lockedSlot("Moon Owl","Unlocks with the pets update — it will zap defenses from the sky.")+
      lockedSlot("Star Turtle","Unlocks with the pets update — a tiny tank for your heroes.");
  }else if(type==="helperHut"){
    html="<h2>🏠 Helper Hut Lv "+b.level+"</h2><p class='sub'>Builders free: <b>"+buildersFree()+"/"+buildersTotal()+
      "</b> · builder speed x"+builderSpeed().toFixed(1)+" · train speed x"+trainSpeed()+
      " · research speed x"+researchSpeed().toFixed(1)+". Upgrade Builder Huts to build faster.</p>"+
      lockedSlot("Lab Assistant","Unlocks with the helpers update — speeds up Lab research.")+
      lockedSlot("Builder Apprentice","Unlocks with the helpers update — helps one builder finish faster.")+
      lockedSlot("Ore Prospector","Unlocks with the helpers update — finds extra hero ores.");
  }else if(type==="guardianShrine"){
    html="<h2>🗿 Guardian Shrine Lv "+b.level+"</h2><p class='sub'>The guardian blessing is <b>ACTIVE</b>: every defense deals <b>+"+
      (4*b.level)+"% damage</b> (village total x"+guardianMulFor().toFixed(2)+"). Defense strength: <b>"+
      defensePower()+" ("+defenseRating(defensePower())+")</b>. Try it in ATTACK → Test My Defense!</p>"+
      '<button class="bigBtn" id="shrineTest">🛡 TEST MY DEFENSE</button>';
  }else if(type==="darkBarracks"){
    pruneSuperBoosts();
    html="<h2>🌑 Dark Barracks Lv "+b.level+"</h2><p class='sub'>Dark troops train with Dark Crystal. Your stock: <b>"+
      fmt(S.dark||0)+" / "+fmt(capacity("dark"))+" Dark Crystal</b> — drill it, or loot it in raids. Army: <b>"+
      armyTotal()+" troops ("+housingUsed()+"/"+campCapacity()+" space)</b>. Lab research for dark troops also costs Dark Crystal (ARMY screen)."+
      "<br>⭐ Super boosts active: <b>"+activeSuperBoosts().length+"/"+SUPER_BOOST_MAX+"</b>"+
      (activeSuperBoosts().length?" — "+activeSuperBoosts().map(function(k){
        return TROOPS[k].name+" ("+fmtBoostLeft(superBoostLeftMs(k))+")";}).join(", "):
        " — boost Super troops in the ARMY screen.")+"</p>";
    DARK_ORDER.forEach(function(kind){
      var t=TROOPS[kind],st=troopStats(kind);
      var locked=(t.coreReq||1)>coreLevel();
      var queued=S.queue.filter(function(q){return q===kind;}).length;
      html+='<div class="campRow'+(locked?" locked":"")+'"><div class="info"><b>'+t.name+
        '</b> <span class="lvlTag">LV '+st.level+'</span> <span style="color:#9fe8dd;font-weight:900">× '+(S.army[kind]||0)+
        (queued?" (+"+queued+" training)":"")+"</span><small>"+t.desc+"<br>HP "+st.hp+" · Damage "+st.dps+
        "/s · Space "+t.housing+" · Favourite: "+t.fav+(locked?"<br>🔒 Unlocks at Core Lv "+t.coreReq:"")+"</small></div>"+
        (locked?'<button class="nextBtn" disabled>🔒 Core Lv '+t.coreReq+"</button>":
         '<button class="raidBtn" data-darktrain="'+kind+'">Train<br>'+costHtml(troopTrainCost(kind))+"</button>")+"</div>";
    });
  }else if(type==="craftStation"){
    var rot=craftRotation();
    html="<h2>✦ Crafting Station Lv "+b.level+"</h2><p class='sub'>Craft <b>ONE</b> special defense at a time from 3 rotating options. "+
      "The featured option rotates daily and costs 25% fewer Spark Stones. Crafting takes "+craftTimeFor()+"s at Station Lv "+b.level+
      "; swapping your active crafted defense starts a 90s swap cooldown.<br><b>Spark Stones: "+(S.spark||0)+" ✦</b> — earn them from raid and campaign stars ("+
      "6 per star, + bonus on Hard/endgame)."+
      (S.craft.crafting?"<br>⏳ Crafting the <b>"+CRAFTED[S.craft.crafting].name+"</b> — "+
        Math.max(0,Math.ceil(S.craft.craftDur-S.craft.craftT))+"s left.":
       S.craft.active?"<br>Active now: <b>"+CRAFTED[S.craft.active].name+"</b>.":
       "<br>No crafted defense active yet — craft your first one!")+
      (craftSwapLeft()>0?"<br>Swap cooldown: <b>"+craftSwapLeft()+"s</b> before you can swap again.":"")+"</p>";
    rot.order.forEach(function(kind){
      var cd=CRAFTED[kind], cost=craftCost(kind), featured=rot.featured===kind;
      var isActive=S.craft.active===kind, isCrafting=S.craft.crafting===kind;
      var fakeB={type:"craftStation",level:b.level,crafted:kind};
      var cds=defStats(fakeB);
      var btn;
      if(isActive)btn='<button class="nextBtn" disabled>ACTIVE ✔</button>';
      else if(isCrafting)btn='<button class="nextBtn" disabled>Crafting…</button>';
      else if(S.craft.crafting)btn='<button class="nextBtn" disabled>Busy</button>';
      else if(S.craft.active&&craftSwapLeft()>0)btn='<button class="nextBtn" disabled>Swap in '+craftSwapLeft()+'s</button>';
      else btn='<button class="raidBtn" data-craft="'+kind+'">'+(S.craft.active?"Swap & Craft":"Craft")+'<br>'+cost+' ✦ Spark</button>';
      html+='<div class="campRow'+(isActive?"":"")+'"><div class="info"><b>'+cd.name+"</b> "+
        (featured?'<span class="lvlTag">FEATURED −25%</span>':"")+(isActive?' <span class="lvlTag">ACTIVE</span>':"")+
        "<small>"+cd.desc+"<br>DPS "+cds.dps+" · Range "+cds.range+" · "+(cd.air?"Ground & air":"Ground only")+
        " · Craft cost "+cost+" ✦"+(featured?" (was "+cd.cost+")":"")+"</small></div>"+btn+"</div>";
    });
    html+="<p class='sub'>Only one crafted defense can defend at a time — it fights from this Station in raids on your village and Test My Defense. Upgrade the Station for +30% crafted damage per level and faster crafting.</p>";
  }else if(type==="darkSpellForge"){
    html="<h2>🔮 Dark Spell Forge Lv "+b.level+"</h2><p class='sub'>Dark spells are brewed with Dark Crystal and take <b>1 slot</b> each. Your stock: <b>"+
      fmt(S.dark||0)+" / "+fmt(capacity("dark"))+" Dark Crystal</b> · Spell slots: <b>"+spellsHeld()+"/"+spellCapacity()+
      "</b> · Brew speed x"+brewSpeedFor("poison").toFixed(1)+". Research dark spells in the Crystal Lab (ARMY screen).</p>";
    DARK_SPELLS.forEach(function(sk){html+=spellCardHtml(sk,"data-darkbrew");});
  }else if(type==="spellForge"){
    html="<h2>✨ Spell Forge Lv "+b.level+"</h2><p class='sub'>Elixir spells take <b>2 slots</b> each. Spell slots: <b>"+
      spellsHeld()+"/"+spellCapacity()+"</b> · Brew speed x"+brewSpeedFor("bolt").toFixed(1)+
      ". Upgrade the Forge for more slots. Research spells in the Crystal Lab (ARMY screen).</p>";
    ELIXIR_SPELLS.forEach(function(sk){html+=spellCardHtml(sk,"data-darkbrew");});
    html+="<h2 class='secTitle'>🎁 Event Spells — featured today: "+SPELLS[eventSpellOfDay()].name+"</h2>"+
      "<p class='sub'>Event spells are earned from the daily reward, daily challenges and the Medal Shop — the featured spell rotates every day.</p>";
    EVENT_SPELLS.forEach(function(sk){html+=spellCardHtml(sk,"data-darkbrew");});
  }
  html+='<button class="ghostBtn" id="bsClose">Close</button>';
  showModal(html);
  $("bsClose").addEventListener("click",function(){hideModal();SFX.tap();});
  var hq=$("hhQueen");if(hq)hq.addEventListener("click",openHero);
  var st=$("shrineTest");if(st)st.addEventListener("click",function(){hideModal();startDefenseTest();});
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-equip]"),function(btn){
    btn.addEventListener("click",function(){setHeroEquip(btn.getAttribute("data-equip"));openBuildingScreen("blacksmith");});
  });
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-darktrain]"),function(btn){
    btn.addEventListener("click",function(){
      trainTroop(btn.getAttribute("data-darktrain"));openBuildingScreen("darkBarracks");
    });
  });
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-darkbrew]"),function(btn){
    btn.addEventListener("click",function(){
      if(brewSpell(btn.getAttribute("data-darkbrew")))openBuildingScreen(type);
    });
  });
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-research]"),function(btn){
    btn.addEventListener("click",function(){
      startResearch(btn.getAttribute("data-research"));openBuildingScreen(type);
    });
  });
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-craft]"),function(btn){
    btn.addEventListener("click",function(){
      if(startCraft(btn.getAttribute("data-craft")))openBuildingScreen("craftStation");
    });
  });
  SFX.tap();
}
var MEDAL_SHOP=[
    {id:"trainingPotion",icon:"⚡",name:"Training Potion",cost:25,
     desc:"Army + spells train x10 for 1 hour. Stored in your 🎒 BAG.",
     can:function(){return bagCount("trainingPotion")<MAGIC_ITEMS.trainingPotion.cap;},
     why:"Your BAG is full for this item — use or sell one first.",
     give:function(){grantItem("trainingPotion",1,"Medal Shop");return "+1 "+MAGIC_ITEMS["trainingPotion"].icon+" "+MAGIC_ITEMS["trainingPotion"].name+" in your BAG";}},
    {id:"builderPotion",icon:"🧪",name:"Builder Potion",cost:25,
     desc:"Builders work x10 for 1 hour. Stored in your 🎒 BAG.",
     can:function(){return bagCount("builderPotion")<MAGIC_ITEMS.builderPotion.cap;},
     why:"Your BAG is full for this item — use or sell one first.",
     give:function(){grantItem("builderPotion",1,"Medal Shop");return "+1 "+MAGIC_ITEMS["builderPotion"].icon+" "+MAGIC_ITEMS["builderPotion"].name+" in your BAG";}},
    {id:"researchPotion",icon:"🔬",name:"Research Potion",cost:25,
     desc:"Crystal Lab research x10 for 1 hour. Stored in your 🎒 BAG.",
     can:function(){return bagCount("researchPotion")<MAGIC_ITEMS.researchPotion.cap;},
     why:"Your BAG is full for this item — use or sell one first.",
     give:function(){grantItem("researchPotion",1,"Medal Shop");return "+1 "+MAGIC_ITEMS["researchPotion"].icon+" "+MAGIC_ITEMS["researchPotion"].name+" in your BAG";}},
    {id:"resourcePotion",icon:"⛏",name:"Resource Potion",cost:25,
     desc:"Collectors produce x2 for 1 hour. Stored in your 🎒 BAG.",
     can:function(){return bagCount("resourcePotion")<MAGIC_ITEMS.resourcePotion.cap;},
     why:"Your BAG is full for this item — use or sell one first.",
     give:function(){grantItem("resourcePotion",1,"Medal Shop");return "+1 "+MAGIC_ITEMS["resourcePotion"].icon+" "+MAGIC_ITEMS["resourcePotion"].name+" in your BAG";}},
    {id:"clockPotion",icon:"⏰",name:"Clock Potion",cost:40,
     desc:"EVERY timer x10 for 1 hour. Stored in your 🎒 BAG.",
     can:function(){return bagCount("clockPotion")<MAGIC_ITEMS.clockPotion.cap;},
     why:"Your BAG is full for this item — use or sell one first.",
     give:function(){grantItem("clockPotion",1,"Medal Shop");return "+1 "+MAGIC_ITEMS["clockPotion"].icon+" "+MAGIC_ITEMS["clockPotion"].name+" in your BAG";}},
    {id:"heroPotion",icon:"🦸",name:"Hero Potion",cost:30,
     desc:"Heroes MAX level for your next raid. Stored in your 🎒 BAG.",
     can:function(){return bagCount("heroPotion")<MAGIC_ITEMS.heroPotion.cap;},
     why:"Your BAG is full for this item — use or sell one first.",
     give:function(){grantItem("heroPotion",1,"Medal Shop");return "+1 "+MAGIC_ITEMS["heroPotion"].icon+" "+MAGIC_ITEMS["heroPotion"].name+" in your BAG";}},
    {id:"powerPotion",icon:"💪",name:"Power Potion",cost:30,
     desc:"Troops MAX Lab level for your next raid. Stored in your 🎒 BAG.",
     can:function(){return bagCount("powerPotion")<MAGIC_ITEMS.powerPotion.cap;},
     why:"Your BAG is full for this item — use or sell one first.",
     give:function(){grantItem("powerPotion",1,"Medal Shop");return "+1 "+MAGIC_ITEMS["powerPotion"].icon+" "+MAGIC_ITEMS["powerPotion"].name+" in your BAG";}},
    {id:"petPotion",icon:"🐾",name:"Pet Potion",cost:30,
     desc:"Hero pets MAX level for your next raid. Stored in your 🎒 BAG.",
     can:function(){return bagCount("petPotion")<MAGIC_ITEMS.petPotion.cap;},
     why:"Your BAG is full for this item — use or sell one first.",
     give:function(){grantItem("petPotion",1,"Medal Shop");return "+1 "+MAGIC_ITEMS["petPotion"].icon+" "+MAGIC_ITEMS["petPotion"].name+" in your BAG";}},
    {id:"superPotion",icon:"⭐",name:"Super Potion",cost:30,
     desc:"Boost a Super Troop FREE for 3 days. Stored in your 🎒 BAG.",
     can:function(){return bagCount("superPotion")<MAGIC_ITEMS.superPotion.cap;},
     why:"Your BAG is full for this item — use or sell one first.",
     give:function(){grantItem("superPotion",1,"Medal Shop");return "+1 "+MAGIC_ITEMS["superPotion"].icon+" "+MAGIC_ITEMS["superPotion"].name+" in your BAG";}},
    {id:"wallRing3",icon:"⭕",name:"Wall Ring ×3",cost:36,
     desc:"3 Wall Rings: each upgrades up to 5 walls FREE. Stored in your 🎒 BAG.",
     can:function(){return bagCount("wallRing")<MAGIC_ITEMS.wallRing.cap;},
     why:"Your BAG is full for this item — use or sell one first.",
     give:function(){grantItem("wallRing",3,"Medal Shop");return "+3 "+MAGIC_ITEMS["wallRing"].icon+" "+MAGIC_ITEMS["wallRing"].name+" in your BAG";}},
    {id:"shovel",icon:"🪏",name:"Shovel of Obstacles",cost:25,
     desc:"Move any obstacle or decoration anywhere. Stored in your 🎒 BAG.",
     can:function(){return bagCount("shovel")<MAGIC_ITEMS.shovel.cap;},
     why:"Your BAG is full for this item — use or sell one first.",
     give:function(){grantItem("shovel",1,"Medal Shop");return "+1 "+MAGIC_ITEMS["shovel"].icon+" "+MAGIC_ITEMS["shovel"].name+" in your BAG";}},
    {id:"snackPack",icon:"🍪",name:"Snack Pack (6 snacks)",cost:25,
     desc:"One of EVERY snack: Builder, Lab, Hero, Power, Loot and Guild. Stored in your 🎒 BAG.",
     can:function(){return true;},
     give:function(){SNACK_ORDER.forEach(function(id){grantItem(id,1,"Medal Shop snack pack");});return "6 snacks in your BAG";}},
    {id:"bookBuilding",icon:"📕",name:"Book of Building",cost:90,
     desc:"Finish ALL building jobs instantly. Stored in your 🎒 BAG.",
     can:function(){return bagCount("bookBuilding")<MAGIC_ITEMS.bookBuilding.cap;},
     why:"Your BAG is full for this item — use or sell one first.",
     give:function(){grantItem("bookBuilding",1,"Medal Shop");return "+1 "+MAGIC_ITEMS["bookBuilding"].icon+" "+MAGIC_ITEMS["bookBuilding"].name+" in your BAG";}},
    {id:"bookFighting",icon:"📘",name:"Book of Fighting",cost:90,
     desc:"Finish Crystal Lab research instantly. Stored in your 🎒 BAG.",
     can:function(){return bagCount("bookFighting")<MAGIC_ITEMS.bookFighting.cap;},
     why:"Your BAG is full for this item — use or sell one first.",
     give:function(){grantItem("bookFighting",1,"Medal Shop");return "+1 "+MAGIC_ITEMS["bookFighting"].icon+" "+MAGIC_ITEMS["bookFighting"].name+" in your BAG";}},
    {id:"bookHeroes",icon:"📗",name:"Book of Heroes",cost:90,
     desc:"Finish ALL hero training instantly. Stored in your 🎒 BAG.",
     can:function(){return bagCount("bookHeroes")<MAGIC_ITEMS.bookHeroes.cap;},
     why:"Your BAG is full for this item — use or sell one first.",
     give:function(){grantItem("bookHeroes",1,"Medal Shop");return "+1 "+MAGIC_ITEMS["bookHeroes"].icon+" "+MAGIC_ITEMS["bookHeroes"].name+" in your BAG";}},
    {id:"hammerBuilding",icon:"🔨",name:"Hammer of Building",cost:120,
     desc:"Instantly upgrade any building FREE. Stored in your 🎒 BAG.",
     can:function(){return bagCount("hammerBuilding")<MAGIC_ITEMS.hammerBuilding.cap;},
     why:"Your BAG is full for this item — use or sell one first.",
     give:function(){grantItem("hammerBuilding",1,"Medal Shop");return "+1 "+MAGIC_ITEMS["hammerBuilding"].icon+" "+MAGIC_ITEMS["hammerBuilding"].name+" in your BAG";}},
  {id:"goldPack",name:"Gold Pack",desc:"+800 gold to your vaults",cost:8,can:function(){return S.gold<capacity("gold");},
   why:"Gold storage is full — spend gold or upgrade a Gold Vault first.",
   give:function(){return "+"+fmt(gain("gold",800))+" gold";}},
  {id:"elixirPack",name:"Elixir Pack",desc:"+800 elixir to your tanks",cost:8,can:function(){return S.elixir<capacity("elixir");},
   why:"Elixir storage is full — train troops or upgrade an Elixir Tank first.",
   give:function(){return "+"+fmt(gain("elixir",800))+" elixir";}},
  {id:"darkPack",name:"Dark Crystal Pack",desc:"+60 Dark Crystal (Core Lv 3+)",cost:12,
   can:function(){return coreLevel()>=3&&(S.dark||0)<capacity("dark");},
   why:"Needs Core Lv 3 and Dark Crystal storage space (build a Dark Crystal Vault).",
   give:function(){return "+"+fmt(gain("dark",60))+" Dark Crystal";}},
  {id:"petalPack",name:"Petal Ore x10",desc:"Hero equipment ore for the Blacksmith",cost:10,can:function(){return true;},
   give:function(){grantOres(10,0,0);return "+10 Petal Ore";}},
  {id:"moonPack",name:"Moon Ore x3",desc:"Rare hero equipment ore",cost:14,can:function(){return true;},
   give:function(){grantOres(0,3,0);return "+3 Moon Ore";}},
  {id:"equipCrate",name:"Equipment Crate",cost:120,
   desc:"Unlocks the next locked medal equipment piece (or 40 Petal + 12 Moon Ores if none left)",
   can:function(){return coreLevel()>=3;},
   why:"Needs Core Lv 3 and the Crystal Blacksmith for hero equipment.",
   give:function(){
     refreshEquipmentUnlocks(true);
     var next=Object.keys(EQUIPMENT).filter(function(id){
       return EQUIPMENT[id].unlock.medals&&!S.equipment[id].unlocked;})[0];
     if(next){
       S.equipment[next].unlocked=true;
       S.stats.equipUnlocked=(S.stats.equipUnlocked||0)+1;
       return EQUIPMENT[next].name+" unlocked for "+HEROES[EQUIPMENT[next].hero].name;
     }
     grantOres(40,12,0);
     return "+40 Petal Ore and +12 Moon Ore";
   }},
  {id:"starPack",name:"Star Ore x2",desc:"Epic hero equipment ore for high-level upgrades",cost:25,
   can:function(){return coreLevel()>=5;},
   why:"Needs Core Lv 5 — Star Ore upgrades epic equipment.",
   give:function(){grantOres(0,0,2);return "+2 Star Ore";}},
  {id:"eventSpell",name:"Featured Event Spell",desc:"Today's rotating EVENT spell (Snow Gift / Birthday Boom / Frostmite Bag / Yellow Card)",cost:10,
   can:function(){return (SPELLS[eventSpellOfDay()].coreReq||1)<=coreLevel()&&
     spellHeldCount(eventSpellOfDay())<(SPELLS[eventSpellOfDay()].cap||2)&&
     spellsHeld()+spellHousing(eventSpellOfDay())<=spellCapacity();},
   why:"Needs the featured spell's Core level and free spell slots — cast a spell in a raid or upgrade a Spell Forge.",
   give:function(){var k=eventSpellOfDay();S.spells[k]=(S.spells[k]||0)+1;
     S.stats.eventSpellsEarned=(S.stats.eventSpellsEarned||0)+1;
     return SPELLS[k].name+" EVENT spell";}},
  {id:"builderRush",name:"Builder Rush",desc:"Instantly finish ALL current builder jobs",cost:15,
   can:function(){return S.buildings.some(function(b){return b.upgrading||b.clearing;});},
   why:"No builder job is running right now — start an upgrade first.",
   give:function(){var n=0;S.buildings.forEach(function(b){
     if(b.upgrading){b.upgrading.t=b.upgrading.dur;n++;}
     if(b.clearing){b.clearing.t=b.clearing.dur;n++;}});return n+" job(s) finishing now";}}
];
function openMedalShop(){
  var html="<h2>🏅 Medal Shop</h2><p class='sub'>Raid Medals: <b>"+fmt(S.medals||0)+
    "</b> — earned from battle stars, campaign wins, league tier-ups and daily challenges.<br>"+oreText()+"</p>";
  MEDAL_SHOP.forEach(function(item){
    var afford=(S.medals||0)>=item.cost, ok=item.can();
    html+='<div class="campRow'+(afford&&ok?"":" locked")+'"><div class="info"><b>'+item.name+'</b>'+
      "<small>"+item.desc+(ok?"":" · "+item.why)+"</small></div>"+
      '<button class="'+(afford&&ok?"raidBtn":"nextBtn")+'" data-medal="'+item.id+'"'+(afford&&ok?"":" disabled")+">"+
      item.cost+" 🏅</button></div>";
  });
  html+='<button class="ghostBtn" id="medalClose">Close</button>';
  showModal(html);
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-medal]"),function(btn){
    btn.addEventListener("click",function(){
      var item=MEDAL_SHOP.filter(function(i){return i.id===btn.getAttribute("data-medal");})[0];
      if(!item||(S.medals||0)<item.cost||!item.can()){SFX.error();return;}
      S.medals-=item.cost;
      var got=item.give();
      SFX.achievement();confetti();refreshHUD();saveGame();
      flashToast("🏅 Medal Shop: "+got+"!");
      openMedalShop();
    });
  });
  $("medalClose").addEventListener("click",function(){hideModal();SFX.tap();});
  SFX.tap();
}
/* ---- league ladder ---- */
function checkLeagueTier(){
  var idx=leagueIndex(S.trophies), awarded=[];
  while((S.leagueTier||0)<idx){
    S.leagueTier++;
    var lg=LEAGUES[S.leagueTier];
    gain("gems",lg.chest.gems);gain("gold",lg.chest.gold);gain("elixir",lg.chest.elixir);
    grantMedals(10*S.leagueTier);grantOres(6*S.leagueTier,S.leagueTier,S.leagueTier>=4?1:0);
    grantItem("builderPotion",1,"League chest");
    if(S.leagueTier>=3)grantItem("runeGold",1,"League chest");
    if(S.leagueTier>=5)grantItem("bookEverything",1,"League chest");
    awarded.push(lg);
  }
  if(awarded.length){
    var last=awarded[awarded.length-1];
    SFX.league();confetti();
    flashToast("🏆 "+last.name+" reached! Season chest: +"+last.chest.gems+" 💎, +"+
      fmt(last.chest.gold)+" gold, +"+fmt(last.chest.elixir)+" elixir, +"+(10*S.leagueTier)+
      " 🏅 medals, hero ores and 🎒 BAG items (Builder Potion"+(S.leagueTier>=3?", Rune of Gold":"")+(S.leagueTier>=5?", Book of Everything":"")+"). Raid loot bonus now x"+last.lootMul.toFixed(2)+"!");
    refreshHUD();saveGame();
  }
  return awarded;
}
/* ---- daily challenges (3 rotating tasks, reset each day) ---- */
var DAILY_POOL=[
  {id:"win",name:"Win raids",desc:"Win {g} raid/campaign battles today",goal:function(){return 2;},reward:{gems:12,gold:400}},
  {id:"stars",name:"Star hunter",desc:"Earn {g} battle stars today",goal:function(){return 5;},reward:{gems:14,elixir:400}},
  {id:"defenses",name:"Tower breaker",desc:"Destroy {g} enemy defenses today",goal:function(){return 8+2*coreLevel();},reward:{gems:14,gold:500}},
  {id:"loot",name:"Loot run",desc:"Steal {g} gold+elixir loot today",goal:function(){return 2500+700*coreLevel();},reward:{gems:16,elixir:500}},
  {id:"collect",name:"Collector",desc:"Collect from mines/springs {g} times today",goal:function(){return 4;},reward:{gems:10,gold:350}},
  {id:"spells",name:"Spell caster",desc:"Cast {g} spells in battle today",goal:function(){return 2;},reward:{gems:12,elixir:450}},
  {id:"train",name:"Army builder",desc:"Train {g} troops today",goal:function(){return 8;},reward:{gems:10,elixir:350}},
  {id:"guild",name:"Guild friend",desc:"Request Guild troops {g} time(s) today",goal:function(){return 1;},reward:{gems:12,gold:400}},
  {id:"upgrade",name:"Builder day",desc:"Finish {g} building upgrade(s) today",goal:function(){return 1;},reward:{gems:14,gold:450}},
  {id:"darkspells",name:"Dark caster",desc:"Cast {g} dark spell(s) in battle today (Dark Spell Forge, Core Lv 6)",goal:function(){return 1;},reward:{gems:16,elixir:500}}
];
function dailyKey(){var d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();}
function ensureDaily(){
  var key=dailyKey();
  var guildPossible=coreLevel()>=2||S.buildings.some(function(b){return b.type==="guildHall";});
  if(S.daily&&S.daily.date===key&&S.daily.tasks&&S.daily.tasks.length===3&&
     (guildPossible||!S.daily.tasks.some(function(t){return t.id==="guild";})))return S.daily;
  var seed=0;for(var i=0;i<key.length;i++)seed=(seed*31+key.charCodeAt(i))>>>0;
  var pool=DAILY_POOL.filter(function(d){
    if(d.id==="guild")return guildPossible;
    if(d.id==="darkspells")return coreLevel()>=6;
    return true;}), tasks=[];
  for(var j=0;j<3;j++){
    seed=(seed*1103515245+12345)>>>0;
    var pick=pool.splice(seed%pool.length,1)[0];
    tasks.push({id:pick.id,progress:0,claimed:false});
  }
  S.daily={date:key,tasks:tasks};
  saveGame();
  return S.daily;
}
function dailyDef(id){return DAILY_POOL.filter(function(d){return d.id===id;})[0]||null;}
function dailyProgress(id,amt){
  if(!S)return;
  ensureDaily();
  var changed=false;
  S.daily.tasks.forEach(function(t){
    if(t.id!==id||t.claimed)return;
    var def=dailyDef(id);if(!def)return;
    var before=t.progress;
    t.progress=Math.min(def.goal(),t.progress+(amt||1));
    if(t.progress!==before)changed=true;
    if(before<def.goal()&&t.progress>=def.goal())
      flashToast("📅 Daily challenge complete: "+def.name+"! Tap your village name, then Quests, to claim the reward.");
  });
  if(changed)saveGame();
}
function openLeagueDaily(){
  ensureDaily();
  var idx=leagueIndex(S.trophies), lg=LEAGUES[idx], next=LEAGUES[idx+1];
  var html="<h2>🏆 "+lg.name+"</h2><p class='sub'>"+fmt(S.trophies)+" trophies · Raid loot bonus x"+
    lg.lootMul.toFixed(2)+(next?" · Next: <b>"+next.name+"</b> at "+fmt(next.min)+" trophies ("+
    fmt(next.min-S.trophies)+" to go) — season chest +"+next.chest.gems+" 💎":" · Top league — legend status!")+"</p>";
  LEAGUES.forEach(function(l,i){
    html+='<div class="campRow"'+(i===idx?' style="border-color:#ffd21c"':"")+'><div class="info"><b>'+
      '<span class="leagueBadge" style="background:'+l.color+'">'+l.short+"</span> "+l.name+"</b>"+
      "<small>"+fmt(l.min)+"+ trophies · raid loot x"+l.lootMul.toFixed(2)+
      " · tier-up chest +"+l.chest.gems+" 💎, +"+fmt(l.chest.gold)+" gold/elixir"+
      (i<idx?" · ✔ reached":i===idx?" · you are here":"")+"</small></div></div>";
  });
  html+="<h2 class='secTitle'>📅 Daily Challenges — resets tomorrow</h2>";
  S.daily.tasks.forEach(function(t,ti){
    var def=dailyDef(t.id);if(!def)return;
    var goal=def.goal(), cur=Math.min(goal,t.progress), done=cur>=goal;
    var rewardTxt=Object.keys(def.reward).map(function(k){
      return "+"+fmt(def.reward[k])+" "+(k==="gems"?"💎":k);}).join(", ");
    html+='<div class="campRow"><div class="info"><b>'+def.name+'</b> <span style="color:#7bf0e2">'+rewardTxt+"</span>"+
      "<small>"+def.desc.replace("{g}",fmt(goal))+" · "+fmt(cur)+" / "+fmt(goal)+"</small>"+
      '<div class="progBar teal"><i style="width:'+Math.round(cur/goal*100)+'%"></i></div></div>'+
      (t.claimed?'<button class="nextBtn" disabled>✔ Claimed</button>':
       done?'<button class="raidBtn" data-daily-claim="'+ti+'">CLAIM</button>':
       '<button class="nextBtn" disabled>In progress</button>')+"</div>";
  });
  html+='<button class="ghostBtn" id="leagueClose">Close</button>';
  showModal(html);
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-daily-claim]"),function(btn){
    btn.addEventListener("click",function(){
      var t=S.daily.tasks[parseInt(btn.getAttribute("data-daily-claim"),10)];
      var def=t&&dailyDef(t.id);
      if(!t||!def||t.claimed||t.progress<def.goal())return;
      t.claimed=true;S.stats.dailyDone++;
      Object.keys(def.reward).forEach(function(k){gain(k,def.reward[k]);});
      grantMedals(3);grantOres(4,coreLevel()>=4?1:0,0);
      grantEventSpell(eventSpellOfDay());
      var dcSnack=itemOfDay(SNACK_POOL);
      grantItem(dcSnack,1,"Daily challenge");
      flashToast("🌟 Daily challenge claimed — +1 "+MAGIC_ITEMS[dcSnack].icon+" "+MAGIC_ITEMS[dcSnack].name+" in your 🎒 BAG!");
      S.xp+=10;SFX.dailyClaim();confetti();
      flyCoins(window.innerWidth/2,window.innerHeight*0.45,"gems",7);
      refreshHUD();saveGame();openLeagueDaily();checkAchievements();
    });
  });
  $("leagueClose").addEventListener("click",function(){hideModal();SFX.tap();});
  SFX.tap();
}

