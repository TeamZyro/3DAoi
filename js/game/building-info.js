/* Aoi Kingdom — Building info popup + upgrade actions
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ---------- building info ---------- */
function upgradeCost(b){
  var t=TYPES[b.type];var c={};
  if(b.type==="core"){c.gold=CORE_UPGRADE_COST[b.level]||6000;return c;}
  c[t.upRes]=Math.round(t.upBase*Math.pow(1.75,b.level-1)/5)*5;return c;
}
function upgradeTime(b){
  if(b.type==="core")return CORE_UPGRADE_TIME[b.level]||300;
  return [4,14,24,40][Math.min(3,b.level-1)];
}
function buildTimeFor(type){
  var t=TYPES[type];if(t.trap||t.deco||type==="wall")return 0;
  if(type==="crystalVault")return 12;
  if(type==="heroHall"||type==="workshop"||type==="darkBarracks"||type==="squadBarracks")return 10;
  if(type==="guardianShrine")return 12;
  if(type==="darkDrill"||type==="darkVault"||type==="blacksmith"||type==="petHouse"||type==="darkSpellForge")return 8;
  if(type==="guildHall")return 8;
  if(type==="frostTower"||type==="petalTower")return 8;
  if(type==="windFan"||type==="hiddenSpike"||type==="boomTower")return 8;
  if(type==="crossbow"||type==="inferno"||type==="petalScatter")return 10;
  if(type==="spellTotem"||type==="skyEagle"||type==="monolith")return 12;
  if(type==="twinArcher"||type==="ricochet")return 9;
  if(type==="multiGear"||type==="flameSpitter"||type==="craftStation")return 10;
  if(type==="stormWizard"||type==="spikyTower"||type==="revengeTower")return 11;
  if(type==="firecracker")return 12;
  return 5;
}
function finishCost(rem){return Math.max(1,Math.ceil(rem/4));}
function selectBuilding(b){
  selectedId=b.id;
  var t=TYPES[b.type];
  $("infoName").textContent=t.name;
  $("infoLvl").textContent=t.trap?"Trap · Level "+b.level+" / "+MAXLVL+"  ·  HP "+fmt(b.maxHp):
    t.deco?"Decoration":"Level "+b.level+" / "+(b.type==="core"?CORE_MAX:MAXLVL)+"  ·  HP "+fmt(b.maxHp);
  var extra="";
  if(t.prod)extra=" Production: "+prodRate(b).toFixed(2)+"/sec, "+Math.floor(b.stored)+" / "+collectorCap(b)+" stored and ready."+(t.prod==="dark"?" Dark Crystal is used for dark troops, dark spells and hero upgrades.":"");
  var dsInfo=defStats(b);
  if(dsInfo)extra=" DPS "+dsInfo.dps+" ("+dsInfo.dmg+" damage every "+dsInfo.rate+"s) · Range "+
    (dsInfo.range>50?"whole island":dsInfo.range)+
    " · Targets: "+defTargetsText(dsInfo)+
    (dsInfo.minRange?" · cannot hit within "+dsInfo.minRange+" (blind spot!)":"")+
    (dsInfo.splash?" · splash radius "+dsInfo.splash:"")+
    (dsInfo.chain?" · chains to "+dsInfo.chain+" troops":"")+
    ". Red circle = range.";
  if(b.type==="windFan")extra=" No damage — every "+t.rate+"s a gust shoves ALL flying troops in range backwards. Range "+t.range+" · Targets: Air only. Red circle = range.";
  if(b.type==="hiddenSpike")extra+=" Hidden in raids until enemies come close — then it pops up zapping!";
  if(b.type==="boomTower")extra+=" When destroyed it explodes for "+Math.round(420*(1+0.35*(b.level-1)))+" splash damage around it!";
  if(b.type==="inferno")extra=" Beam damage RAMPS UP the longer it stays on one target (up to ~"+Math.round(200*(1+0.3*(b.level-1)))+" DPS). Mode: "+DEF_MODES.inferno.label[defMode(b)]+". Range "+t.range+" · Ground & air. Red circle = range.";
  if(b.type==="monolith")extra=" Each shot deals "+dsInfo.dmg+" + 9% of the target's MAX HP — Golems, Dragons and heroes melt. Range "+t.range+" · Ground & air. Red circle = range.";
  if(b.type==="skyEagle")extra=" Sleeps until attackers deploy a big army (40+ housing) or damage it, then rains 3 splash shells anywhere. Blind spot within "+t.minRange+".";
  if(b.type==="spellTotem")extra=" Pulse every "+t.rate+"s. Mode: "+DEF_MODES.spellTotem.label[defMode(b)]+". Range "+t.range+" · Ground & air. Red circle = range.";
  if(b.type==="crossbow")extra+=" Mode: "+DEF_MODES.crossbow.label[defMode(b)]+".";
  if(b.type==="twinArcher")extra+=" Two archers alternate shots; when two enemies are in range they split targets. Merged defense, bought ready-made — no merging needed.";
  if(b.type==="ricochet")extra+=" Every shot bounces to the nearest second ground troop within 2.6 tiles for 55% damage.";
  if(b.type==="multiGear")extra+=" Alternates: splash shell (ground groups) then a 3-arrow burst (ground & air). Merged defense, bought ready-made — no merging needed.";
  if(b.type==="flameSpitter")extra+=" Cone of flame: EVERY ground troop in front within range burns, plus burn damage over time. Keep it near walls where swarms bunch up.";
  if(b.type==="stormWizard")extra+=" Each bolt splashes, then chains to 2 more troops with their own splash (65% / 45% damage).";
  if(b.type==="spikyTower")extra+=" Eruption hits EVERY ground troop within "+t.range+" tiles and shoves them backwards.";
  if(b.type==="firecracker")extra+=" Each volley fires 4 splash rockets at up to 4 flying troops.";
  if(b.type==="revengeTower")extra+=" Revenge stacks: "+(S.revengeStacks||0)+"/5 = +"+
    Math.round((revengeMul(S.revengeStacks)-1)*100)+"% damage (now "+Math.round(dsInfo.dps*revengeMul(S.revengeStacks))+
    " DPS). Lose a Test My Defense raid to gain a stack; hold the defense to reset. The red tally crystals show your stacks.";
  if(b.type==="craftStation"){
    var rot=craftRotation();
    extra=" Spark Stones: "+(S.spark||0)+" ✦ (earn them from raid/campaign stars). "+
      (S.craft.crafting?"Crafting the "+CRAFTED[S.craft.crafting].name+" — "+
        Math.max(0,Math.ceil(S.craft.craftDur-S.craft.craftT))+"s left. ":
       S.craft.active?"Active crafted defense: "+CRAFTED[S.craft.active].name+" — "+CRAFTED[S.craft.active].desc+" ":
       "No crafted defense yet — tap Open Crafting Station and craft one! ")+
      "Today's featured option: "+CRAFTED[rot.featured].name+" (25% cheaper, rotates daily)."+
      (craftSwapLeft()>0?" Swap cooldown: "+craftSwapLeft()+"s.":"")+
      " Upgrade the Station for stronger crafted defenses and faster crafting.";
  }
  if(b.type==="camp")extra=" Capacity: "+campUnitCapacity(b)+" housing space. Upgrade camps or build more for a bigger army.";
  if(b.type==="frostTower")extra+=" Frost aura radius "+t.slowRadius+": troops inside move at "+Math.round(t.slowFactor*100)+"% speed.";
  if(b.type==="core")extra+=b.level>=4?" ⚔ CORE WEAPON ACTIVE: "+defStats(b).dps+" DPS crystal bolts, range "+defStats(b).range+", ground & air.":" Core Lv 4 wakes the Core weapon — the Core will shoot back!";
  if(b.type==="crystalVault")extra=" Storage: +"+(1400*b.level)+" gold and +"+(1400*b.level)+" elixir capacity. Raiders steal only 35% of this vault's loot share.";
  if(b.type==="core")extra+=" Core Level "+b.level+" / 8. Unlocks: "+CORE_UNLOCKS[b.level]+
    (b.level<8?" Next Core Lv "+(b.level+1)+" costs "+fmt(CORE_UPGRADE_COST[b.level])+" gold ("+CORE_UPGRADE_TIME[b.level]+"s): "+CORE_UNLOCKS[b.level+1]+
      (capacity("gold")<CORE_UPGRADE_COST[b.level]?" ⚠ Your gold storage ("+fmt(capacity("gold"))+") cannot hold that yet — build or upgrade a Gold Vault"+
        (b.level>=4?" or Crystal Vault":"")+" first!":"")
      :" Maximum Core level reached!");
  if(b.type==="hut")extra=" Builders: "+buildersFree()+"/"+buildersTotal()+" free. Builder speed x"+builderSpeed().toFixed(1)+" (upgrade huts to build faster).";
  if(b.type==="lab")extra=" Research troops and the Queen in the ARMY screen. Research speed x"+researchSpeed().toFixed(1)+".";
  if(b.type==="spellForge")extra=" Spell slots: "+spellsHeld()+"/"+spellCapacity()+" (elixir/event 2, dark 1) · Brew speed x"+brewSpeedFor("bolt").toFixed(1)+" — tap Open Spell Forge to brew.";
  if(b.type==="barracks")extra=" Training speed x"+trainSpeed()+" (more/higher Barracks = faster training). Train troops in ARMY.";
  if(b.type==="guildHall"){
    var gn={};(S.guild.troops||[]).forEach(function(k){gn[k]=(gn[k]||0)+1;});
    var gt=Object.keys(gn).map(function(k){return gn[k]+" "+TROOPS[k].short;}).join(", ");
    extra=" Capacity "+guildCapacity()+" space. "+(S.guild.troops.length?
      "Guild troops ready: "+gt+" ("+guildHousingUsed()+"/"+guildCapacity()+"). Deploy the Guild card in a raid, load them into the Crystal Ram, or let them defend in Test My Defense.":
      guildCooldownLeft()>0?"Guild regrouping — next request in "+guildCooldownLeft()+"s.":
      "Request Ground, Air or Mixed troops below (simulated Guild — no real players needed). Upgrade the Hall for more capacity.");
  }
  if(b.type==="goldStore")extra=" Gold capacity: "+fmt(S.gold)+" / "+fmt(capacity("gold"))+" (this vault adds "+fmt(900*b.level)+").";
  if(b.type==="elixirStore")extra=" Elixir capacity: "+fmt(S.elixir)+" / "+fmt(capacity("elixir"))+" (this tank adds "+fmt(900*b.level)+").";
  if(b.type==="darkVault")extra=" Dark Crystal: "+fmt(S.dark||0)+" / "+fmt(capacity("dark"))+" (this vault adds "+fmt(600*b.level)+"). Used for dark troops, dark spells and hero upgrades.";
  if(b.type==="heroHall")extra=" Raid team: "+selectedHeroes().map(function(k){return HEROES[k].short+" Lv "+heroLevelOf(k);}).join(", ")+" ("+selectedHeroes().length+"/4). Hero training speed x"+(1+0.25*(b.level-1)).toFixed(2)+". Tap Open Hero Hall.";
  if(b.type==="workshop")extra=" Siege: "+(S.siege.ready?SIEGES[siegeReadyKind()||"ram"].name+" READY ✔":S.siege.queue?SIEGES[S.siege.queueKind||"ram"].name+" building…":"none built")+". 9 machines, 1 per raid. Tap Open Workshop.";
  if(b.type==="blacksmith")extra=" Your ores: "+oreText()+". 38 equipment pieces, equip 2 per hero. Tap Open Blacksmith.";
  if(b.type==="helperHut")extra=" Builders: "+buildersFree()+"/"+buildersTotal()+" free · builder speed x"+builderSpeed().toFixed(1)+". Tap Open Helper Hut.";
  if(b.type==="petHouse")extra=" Pets assigned: "+HERO_ORDER.filter(function(h){return S.heroPets&&S.heroPets[h];}).map(function(h){return HEROES[h].short+"→"+PETS[S.heroPets[h]].name;}).join(", ")+". Tap Open Pet House.";
  if(b.type==="guardianShrine")extra=" Blessing ACTIVE: every defense deals +"+(4*b.level)+"% damage (village total x"+guardianMulFor().toFixed(2)+"). Works in Test My Defense. Tap Open Shrine.";
  if(b.type==="darkBarracks")extra=" Dark Crystal stock: "+fmt(S.dark||0)+" / "+fmt(capacity("dark"))+". Tap Open Dark Barracks.";
  if(b.type==="squadBarracks")extra=" Squads ready: "+squadsReadyTotal()+" · Army: "+armyTotal()+" troops ("+housingUsed()+"/"+campCapacity()+" space). Tap Open Squad Barracks.";
  if(b.type==="darkSpellForge")extra=" Dark Crystal stock: "+fmt(S.dark||0)+" / "+fmt(capacity("dark"))+" · Spell slots: "+spellsHeld()+"/"+spellCapacity()+" · Brew speed x"+brewSpeedFor("poison").toFixed(1)+". Tap Open Dark Spell Forge.";
  if(t.trap)extra+=" Enemies cannot see this in a raid — it stays hidden! Rearm cost if triggered in Test My Defense: "+trapRearmCost(b.type,b.level)+" gold.";
  if(b.type==="skyMine")extra+=b.level>=3?" SEEKING active: senses flyers from far away!":" Upgrade to Level 3 to make it a SEEKING mine.";
  if(b.type==="spring")extra+=" Launch capacity: "+(1+b.level)+" housing of small troops (upgrade to launch more).";
  if(b.type==="skeletonBell")extra+=" Skeletons per ring: "+(3+(b.level>=3?1:0)+(b.level>=5?1:0))+".";
  if(b.upgrading)extra+=" ⏳ "+(b.upgrading.build?"Building":"Upgrading")+" — "+Math.max(0,Math.ceil(b.upgrading.dur-b.upgrading.t))+"s left (builder busy).";
  if(b.clearing)extra+=" ⏳ Builder is clearing it — "+Math.max(0,Math.ceil(b.clearing.dur-b.clearing.t))+"s left.";
  $("infoDesc").textContent=t.desc+extra;
  var btns="";
  if(t.prod&&b.stored>=1)btns+='<button class="collect" id="infoCollect">Collect '+Math.floor(b.stored)+"</button>";
  if(isObstacle(b)){
    if(b.clearing)btns+='<button class="up" id="infoFinish">Finish Now · '+finishCost(b.clearing.dur-b.clearing.t)+' 💎</button>';
    else btns+='<button class="up" id="infoClear">Clear (+'+((b.type==="pond"||b.type==="hill")?14:8)+' 💎)</button>';
    btns+='<button id="infoMove">✋ Move</button>';
  }else{
    if(b.upgrading){
      btns+='<button class="up" id="infoFinish">Finish Now · '+finishCost(b.upgrading.dur-b.upgrading.t)+' 💎</button>';
    }else if(!t.deco&&b.level>=(b.type==="core"?CORE_MAX:MAXLVL))btns+='<button disabled>MAX Level</button>';
    else if(!t.deco&&b.type!=="core"&&b.level>=coreLevel()+1)
      btns+='<button disabled>🔒 Core Lv '+(b.level)+' needed</button>';
    else if(!t.deco)btns+='<button class="up" id="infoUpgrade">Upgrade '+costHtml(upgradeCost(b))+" · "+upgradeTime(b)+"s</button>";
    btns+='<button id="infoMove">✋ Move</button>';
    if(b.type==="guildHall"&&!b.upgrading&&!S.guild.troops.length&&guildCooldownLeft()<=0){
      btns+='<button class="collect" data-guild-req="ground">Request Ground</button>';
      btns+='<button class="collect" data-guild-req="air">Request Air</button>';
      btns+='<button class="collect" data-guild-req="mixed">Request Mixed</button>';
    }
    var OPENABLE={heroHall:"👑 Open Hero Hall",workshop:"🛠 Open Workshop",blacksmith:"⚒ Open Blacksmith",
      helperHut:"🏠 Open Helper Hut",petHouse:"🐾 Open Pet House",guardianShrine:"🗿 Open Shrine",
      darkBarracks:"🌑 Open Dark Barracks",squadBarracks:"⚔ Open Squad Barracks",darkSpellForge:"🔮 Open Dark Spell Forge",spellForge:"✨ Open Spell Forge",
      craftStation:"✦ Open Crafting Station"};
    if(OPENABLE[b.type]&&!b.upgrading)btns+='<button class="collect" id="infoOpen">'+OPENABLE[b.type]+"</button>";
    if(DEF_MODES[b.type]&&!b.upgrading){
      var nextMode=DEF_MODES[b.type].list.filter(function(m){return m!==defMode(b);})[0];
      btns+='<button class="collect" id="infoMode">⇄ Switch to '+nextMode.toUpperCase()+' mode</button>';
    }
    if(b.type==="wall"){
      btns+='<button id="infoRow">Select Row</button>';
      if(selectedRow&&selectedRow.indexOf(b.id)>=0)
        btns+='<button id="infoRotate">⟳ Rotate Row</button>';
    }
    if(editMode||t.trap||t.deco||b.type==="wall")
      btns+='<button id="infoRemove">Remove</button>';
  }
  $("infoBtns").innerHTML=btns;
  $("infoPanel").style.display="block";popEl($("infoPanel"),"popInX");
  showHighlight(b.x,b.z,t.w,t.h,true);
  updateSelOverlays(b);
  var col=$("infoCollect");if(col)col.addEventListener("click",function(){collectFrom(b,window.innerWidth/2,window.innerHeight*0.6);selectBuilding(b);});
  var clr=$("infoClear");if(clr)clr.addEventListener("click",function(){clearDeco(b);});
  var fin=$("infoFinish");if(fin)fin.addEventListener("click",function(){finishNow(b);});
  var up=$("infoUpgrade");if(up)up.addEventListener("click",function(){startUpgrade(b);});
  var mv=$("infoMove");if(mv)mv.addEventListener("click",function(){startMoving(b);});
  var row=$("infoRow");if(row)row.addEventListener("click",function(){selectWallRow(b);});
  var rot=$("infoRotate");if(rot)rot.addEventListener("click",function(){rotateWallRow();});
  var rem=$("infoRemove");if(rem)rem.addEventListener("click",function(){removeToTray(b);});
  var opn=$("infoOpen");if(opn)opn.addEventListener("click",function(){openBuildingScreen(b.type);});
  var mdBtn=$("infoMode");if(mdBtn)mdBtn.addEventListener("click",function(){
    var list=DEF_MODES[b.type].list;
    b.mode=list.filter(function(m){return m!==defMode(b);})[0];
    SFX.select();buildWorld();selectBuilding(b);saveGame();
    flashToast(TYPES[b.type].name+" is now in "+DEF_MODES[b.type].label[b.mode]+".");
  });
  Array.prototype.forEach.call($("infoBtns").querySelectorAll("[data-guild-req]"),function(btn){
    btn.addEventListener("click",function(){requestGuild(btn.getAttribute("data-guild-req"));});
  });
  SFX.select();
}
function closeInfo(){
  selectedId=null;$("infoPanel").style.display="none";
  if(!placing&&!moving&&!trayPlacing&&highlight)highlight.visible=false;
  updateSelOverlays(null);
}
$("infoClose").addEventListener("click",function(){closeInfo();SFX.tap();});
function clearDeco(b){
  if(buildersFree()<=0){flashToast("All builders are busy! Wait, use Finish Now on a job, or build a Builder Hut (15 💎) in BUILD.");SFX.error();return;}
  b.clearing={t:0,dur:(b.type==="pond"||b.type==="hill")?8:5};
  SFX.hammer();refreshHUD();selectBuilding(b);saveGame();
  flashToast("Builder is clearing the "+TYPES[b.type].name+"…");
}
function completeClear(b){
  var c=buildingCenter(b);
  burst(c.x,1,c.z,0xffa8c8,18,2.6,3.4);
  S.buildings=S.buildings.filter(function(x){return x.id!==b.id;});
  var gemGain=(b.type==="pond"||b.type==="hill")?14:8;
  gain("gems",gemGain);S.xp+=4;S.stats.cleared++;
  flyCoins(window.innerWidth/2,window.innerHeight*0.55,"gems",5);
  SFX.coin();closeInfo();buildWorld();refreshHUD();saveGame();
  flashToast("+"+gemGain+" Aoi Crystals!");
  checkAchievements();
}
function finishNow(b){
  var job=b.upgrading||b.clearing;if(!job)return;
  var cost=finishCost(job.dur-job.t);
  if(S.gems<cost){flashToast(missingMsg({gems:cost}));SFX.error();return;}
  S.gems-=cost;job.t=job.dur;
  SFX.coin();refreshHUD();saveGame();
  flashToast("Finished instantly!");
}
function removeToTray(b){
  if(b.upgrading||b.clearing){flashToast(TYPES[b.type].name+" is being worked on by a builder — wait for it to finish or use Finish Now, then remove it.");SFX.error();return;}
  if(moveSession&&moveSession.id===b.id)cancelMoveSession(true);
  if(b.type==="core"&&!editMode){flashToast("The Crystal Core can only be removed in EDIT mode.");SFX.error();return;}
  S.buildings=S.buildings.filter(function(x){return x.id!==b.id;});
  S.inventory.push({type:b.type,level:b.level,stored:Math.floor(b.stored||0),
    mode:DEF_MODES[b.type]?defMode(b):undefined});
  if(selectedRow)selectedRow=selectedRow.filter(function(id){return id!==b.id;});
  closeInfo();buildWorld();afterLayoutChange([]);
  if(editMode)renderTray();
  SFX.place();
  flashToast(TYPES[b.type].name+" moved to the tray — place it back in EDIT mode.");
}
function wallRun(b,dx,dz){
  var ids=[b.id];
  [[dx,dz],[-dx,-dz]].forEach(function(dir){
    var x=b.x+dir[0],z=b.z+dir[1];
    while(true){
      var w=S.buildings.filter(function(o){return o.type==="wall"&&o.x===x&&o.z===z;})[0];
      if(!w)break;
      ids.push(w.id);x+=dir[0];z+=dir[1];
    }
  });
  return ids;
}
function selectWallRow(b){
  var horiz=wallRun(b,1,0), vert=wallRun(b,0,1);
  selectedRow=horiz.length>=vert.length?horiz:vert;
  showRowHighlight(selectedRow);
  SFX.tap();selectBuilding(b);
  flashToast("Wall row selected ("+selectedRow.length+" walls) — drag any wall to move the whole row!");
}
function rotateWallRow(){
  if(!selectedRow||selectedRow.length<2){flashToast("Select a wall row first.");return;}
  var walls=selectedRow.map(function(id){
    return S.buildings.filter(function(x){return x.id===id;})[0];}).filter(Boolean);
  if(walls.length<2)return;
  var ax=walls[0].x,az=walls[0].z;
  var targets=walls.map(function(w){
    return {b:w,x:ax+(w.z-az),z:az+(w.x-ax)};});
  var ids=walls.map(function(w){return w.id;});
  var ok=targets.every(function(tg){return canPlace("wall",tg.x,tg.z,ids);});
  // targets must not collide with each other
  var seen={};
  targets.forEach(function(tg){var k=tg.x+","+tg.z;if(seen[k])ok=false;seen[k]=1;});
  if(!ok){flashToast("No space to rotate here!");SFX.error();return;}
  targets.forEach(function(tg){tg.b.x=tg.x;tg.b.z=tg.z;positionOverlays(tg.b);});
  /* walls live in quadrant batches: without a rebuild the batch clone
     stays at the old spot (ghost row) and the rotated row is invisible */
  rebuildStaticBatches();
  showRowHighlight(selectedRow);
  var sel=S.buildings.filter(function(x){return x.id===selectedId;})[0];
  if(sel)selectBuilding(sel);
  afterLayoutChange(ids);SFX.place();
  flashToast("Wall row rotated!");
}
function startUpgrade(b){
  var maxLv=b.type==="core"?CORE_MAX:MAXLVL;
  if(!TYPES[b.type].deco&&b.level>=maxLv){flashToast(TYPES[b.type].name+" is already MAX Level "+maxLv+"!");SFX.error();return;}
  if(b.upgrading){flashToast(TYPES[b.type].name+" is already being upgraded — tap Finish Now to speed it up.");SFX.error();return;}
  if(buildersFree()<=0){flashToast("All builders are busy! ("+buildersBusy()+"/"+buildersTotal()+") Build a Builder Hut or use Finish Now.");SFX.error();return;}
  if(b.type!=="core"&&b.level>=coreLevel()+1){flashToast("🔒 "+TYPES[b.type].name+" Level "+(b.level+1)+" needs Crystal Core Lv "+b.level+" — upgrade the Core first!");SFX.error();return;}
  var cost=upgradeCost(b);
  if(!canAfford(cost)){flashToast(missingMsg(cost));SFX.error();return;}
  pay(cost);
  b.upgrading={t:0,dur:upgradeTime(b)};
  advanceTutorial(4);
  SFX.hammer();refreshHUD();selectBuilding(b);saveGame();
  flashToast(TYPES[b.type].name+" upgrade started! Builder is on it ("+upgradeTime(b)+"s).");
}
function collectFrom(b,sx,sy){
  var t=TYPES[b.type];if(!t.prod||b.stored<1)return false;
  var amt=Math.floor(b.stored), before=S[t.prod];
  var got=gain(t.prod,amt);
  b.stored-=got;
  if(got<=0){flashToast((RES_META[t.prod].name)+" storage is full ("+fmt(capacity(t.prod))+")! Spend some, or build/upgrade a "+
    (t.prod==="gold"?"Gold Vault":t.prod==="dark"?"Dark Crystal Vault":"Elixir Tank")+" in BUILD.");SFX.error();return false;}
  if(got<amt)setTimeout(function(){flashToast("Storage filled up — "+Math.floor(b.stored)+" left in the collector. Upgrade storage to collect it all.");},350);
  hudAnim={res:t.prod,from:before,to:S[t.prod],t0:performance.now()+180};
  var c=buildingCenter(b);
  burst(c.x,2,c.z,t.prod==="gold"?0xffc21c:t.prod==="dark"?0x9b5de5:0xff4fa3,14,2,3.6);
  shockRing(c.x,c.z,t.prod==="gold"?0xffd21c:t.prod==="dark"?0xb07fe8:0xff8fd0,1.9);
  flyCoins(sx,sy,t.prod,8);
  if(!playSfx(t.prod==="gold"?"coin-collect":t.prod==="dark"?"gem-collect":"elixir-collect"))SFX.coin();S.stats.collects++;dailyProgress("collect",1);refreshHUD();saveGame();
  advanceTutorial(0);checkAchievements();
  return true;
}

