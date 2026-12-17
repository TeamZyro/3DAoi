/* Aoi Kingdom — Enemy bases, raid start, deploy, spells in battle
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ============================== ENEMY / BATTLE ============================== */
var raidVariants=[0,0,0];
/* Guard troop composition for a defended village */
function guardCompFor(count,captain){
  var comp=[];
  if(captain&&count>0)comp.push("captain");
  var pattern=count>=8?["headhunter","archer","hopper","witch","knight","apprentice","giant","darkImp","valkyrie","wizard"]:
    count>=6?["swordsman","archer","hopper","wizard","knight","darkImp","giant","archer"]:
    ["swordsman","archer","knight","wizard","archer","swordsman","giant","archer","knight","wizard"];
  for(var i=0;comp.length<count;i++)comp.push(pattern[i%pattern.length]);
  return comp.slice(0,count);
}
function defenseStrengthLabel(n){
  return n>=12?"Very Strong":n>=9?"Strong":n>=6?"Medium":"Light";
}
var CAMPAIGN_DEF_SEQ=["tower","cannon","cannon","tower","mortar","skyCannon",
  "thunder","hiddenSpike","frostTower","windFan","twinArcher","ricochet","boomTower","petalTower",
  "crossbow","multiGear","flameSpitter","thunder"];
/* endgame pool: Sky Eagle/Inferno/Monolith always present, the rest rotates
   per village so campaign 11-15 each field a different merged/crafted mix */
var CAMPAIGN_LATE_CORE=["skyEagle","inferno","monolith"];
var CAMPAIGN_LATE_POOL=["frostTower","stormWizard","petalScatter","multiGear","revengeTower",
  "firecracker","spikyTower","flameSpitter","twinArcher","ricochet","spellTotem","crossbow",
  "boomTower","windFan"];
function campaignLateDef(i){
  var start=((i-10)*3)%CAMPAIGN_LATE_POOL.length;
  var rotated=CAMPAIGN_LATE_POOL.slice(start).concat(CAMPAIGN_LATE_POOL.slice(0,start));
  return CAMPAIGN_LATE_CORE.concat(rotated).slice(0,14);
}
var LAYOUT_NAMES=["Ring Fort","Cross Fort","Twin Vaults"];
function campaignCfg(i){
  var names=["Imp Hut","Imp Garden","Stone Cave","Thorn Fortress","Dark Palace",
    "Fire Den","Ice Tower","Poison Garden","Shadow Court","Shadow King's Fortress",
    "Crystal Gate","Sakura War Camp","Thunder Bastion","Frost Crown Keep","Aoi Sky Throne"];
  var lateLoot=Math.max(0,i-4)*140;
  var endgame=i>=10;
  return {name:names[i],diff:"CAMPAIGN "+(i+1)+"/15",color:endgame?"#ff4fa3":"#9b5de5",
    lootGold:900+i*340+lateLoot+(endgame?(i-9)*450:0),
    lootElixir:900+i*340+lateLoot+(endgame?(i-9)*450:0),
    lootDark:i>=4?55+i*22:0,
    hpMul:endgame?1.44+(i-10)*0.05:0.86+i*0.065,
    defLvl:endgame?4:Math.min(5,1+Math.floor(i/2)),
    wallLvl:endgame?4:Math.min(5,1+Math.floor(i/2.5)),
    coreLvl:i>=14?8:i>=12?7:i>=10?6:i>=8?5:i>=5?4:i>=2?3:i>=1?2:1,
    defenses:endgame?14:Math.min(14,5+i),
    defList:endgame?campaignLateDef(i):undefined,
    traps:endgame?12+(i-10):3+Math.floor(i*0.8),
    skyMines:endgame?4:i>=6?3:i>=3?2:i>=1?1:0,
    vaults:endgame?2:i>=4?1:0,
    guards:endgame?10+(i>=13?1:0):Math.min(9,2+Math.ceil(i*0.7)),
    captain:i>=7,
    trophies:0,seed:i*3+1,
    blurb:endgame?"ENDGAME fortress: Sky Eagle volleys, Inferno beam, Monolith anti-tank beam, Storm Wizard chain-splash, Multi-Gear Tower, Revenge Tower, Firecracker volleys, Spiky Tower, Flame Spitter, Twin Archers, Ricochet Cannon, a crafted defense, Giga Bomb, weaponized Core and a Guard Captain. Bring Guild troops, the Crystal Ram, Freeze/Jump and both heroes!":
      i>=7?"A royal fortress: Twin Archers, Ricochet Cannon, Boom Tower, Wind Fan, Hidden Spike, weaponized Core, Sky Mines and a Guard Captain defend it. Bring your full army, Queen and spells!":
      i>=4?"Frost Towers, Wind Fan, Hidden Spike, Sky Mines and guard troops protect the loot. Bring Bombers, a Healer and a plan!":
      i>=1?"A walled village with guard troops inside. Break the walls or fly over them — win to unlock the next village!":
      "A small walled village with guard troops. Break through the walls and destroy the Crystal Core!"};
}
/* Build a FULL defended enemy village: complete outer wall ring (no gaps),
   inner core compartment, every storage/collector inside the walls and in
   range of at least two defenses, all defense types for the tier, hidden
   traps and guard troops. Seed picks 1 of 3 wall-compartment templates and
   mirror flips, so Next always shows a genuinely different full base. */
function buildEnemyCfg(cfg){
  enemyCfg=cfg;
  var seed=cfg.seed||0;
  var template=((seed%3)+3)%3;
  var flipX=Math.floor(seed/3)%2===1, flipZ=Math.floor(seed/6)%2===1;
  cfg.template=template;
  cfg.bounds={x0:-13.15,x1:13.15,z0:-13.15,z1:13.15};
  var b=[];
  function add(type,x,z,lvl){
    var t=TYPES[type];
    var gx=flipX?GRID-x-t.w:x, gz=flipZ?GRID-z-t.h:z;
    if(!canPlace(type,gx,gz,undefined,b))return null;
    var bb=mkBuilding(type,gx,gz,lvl||1);
    bb.hp=bb.maxHp=Math.round(TYPES[type].hp*(1+0.28*((lvl||1)-1))*(cfg.hpMul||1));
    if(t.prod)bb.stored=0;
    b.push(bb);return bb;
  }
  var DL=cfg.defLvl||1, WL=cfg.wallLvl||1;
  /* core compartment: Core + all storages + vault, dead center */
  add("core",20,20,cfg.coreLvl||DL);
  add("goldStore",17,17,DL);add("elixirStore",24,17,DL);
  add("goldStore",17,24,DL);add("elixirStore",24,24,DL);
  if(cfg.vaults>=1)add("crystalVault",21,24,DL);else add("hut",21,24,1);
  /* camps (guard troops pour out of these) + barracks */
  add("camp",11,11,DL);add("camp",30,30,DL);
  add("barracks",20,11,DL);
  /* defenses: first three guard the core compartment, the rest spread
     around the band between the rings with overlapping coverage */
  var defList=cfg.defList||CAMPAIGN_DEF_SEQ.slice(0,cfg.defenses||6);
  var defSlots=[[21,17],[17,21],[24,21],
    [17,13],[24,28],[13,24],[28,17],[15,11],[24,11],[11,20],[31,20],[30,11],[11,31],[20,31]];
  var usedSlots={};
  defList.forEach(function(type,i){
    var s=defSlots[i];if(!s)return;
    if(add(type,s[0],s[1],DL))usedSlots[s[0]+","+s[1]]=1;
  });
  /* coverage guarantee: Core + every storage/vault must sit in range of
     at least 2 ground defenses; convert the nearest defense to a long-range
     Crystal Tower until that holds */
  (function ensureCoverage(){
    for(var iter=0;iter<8;iter++){
      var defs=b.filter(function(x){return TYPES[x.type].dmg&&!TYPES[x.type].airOnly;});
      var weak=null;
      b.forEach(function(x){
        if(["core","goldStore","elixirStore","crystalVault"].indexOf(x.type)<0)return;
        var c=buildingCenter(x),n=0;
        defs.forEach(function(d){
          var dc=buildingCenter(d);
          if(Math.hypot(dc.x-c.x,dc.z-c.z)<=TYPES[d.type].range+0.8)n++;
        });
        if(n<2&&!weak)weak={b:x,c:c};
      });
      if(!weak)return;
      var best=null,bestD=1e9;
      defs.forEach(function(d){
        if(d.type==="tower")return;
        var dc=buildingCenter(d),dist=Math.hypot(dc.x-weak.c.x,dc.z-weak.c.z);
        if(dist<bestD){bestD=dist;best=d;}
      });
      if(!best)return;
      best.type="tower";
      best.hp=best.maxHp=Math.round(TYPES.tower.hp*(1+0.35*(best.level-1))*(cfg.hpMul||1));
    }
  })();
  /* the rest of the village fills the remaining band slots */
  var bandSlots=[[15,11],[24,11],[30,11],[12,13],[17,13],[24,13],[28,13],
    [11,15],[31,15],[13,17],[28,17],[11,20],[31,20],[13,24],[28,24],
    [11,25],[31,25],[12,28],[17,28],[24,28],[28,28],
    [11,31],[15,31],[20,31],[24,31]];
  var village=["goldMine","elixirCol","goldMine","elixirCol","lab","spellForge",
    "goldMine","elixirCol","guildHall","hut"];
  if(cfg.vaults>=2)village.splice(4,0,"crystalVault");
  if((cfg.coreLvl||1)>=3)village.splice(2,0,"darkDrill","darkVault");
  if((cfg.coreLvl||1)>=5)village.splice(5,0,"guardianShrine","heroHall");
  if((cfg.coreLvl||1)>=6)village.splice(3,0,"craftStation");
  var rot=((seed%bandSlots.length)+bandSlots.length)%bandSlots.length;
  var ordered=bandSlots.slice(rot).concat(bandSlots.slice(0,rot));
  var decoCycle=["flower","lamp","sakuraStatue","victoryBanner","paperLantern","flower","lamp"];
  var vi=0,di=0;
  ordered.forEach(function(s){
    if(usedSlots[s[0]+","+s[1]])return;
    /* only count a required building when it actually placed; a slot that
       overlaps a camp/barracks retries the same building in the next slot */
    if(vi<village.length){if(add(village[vi],s[0],s[1],village[vi]==="guardianShrine"?Math.min(DL,2):DL))vi++;}
    else{add(decoCycle[di%decoCycle.length],s[0],s[1],1);di++;}
  });
  /* walls: complete outer ring 9..34 and inner ring 16..27, NO gaps —
     ground troops must break through (or Bomber the wall down) */
  function wallRun(x0,z0,x1,z1){
    for(var x=x0;x<=x1;x++)for(var z=z0;z<=z1;z++)add("wall",x,z,WL);
  }
  wallRun(9,9,34,9);wallRun(9,34,34,34);wallRun(9,10,9,33);wallRun(34,10,34,33);
  wallRun(16,16,27,16);wallRun(16,27,27,27);wallRun(16,17,16,26);wallRun(27,17,27,26);
  if(template===1){
    /* Cross Fort: divider walls split the band into compartments */
    wallRun(19,10,19,15);wallRun(19,28,19,33);
    wallRun(10,19,15,19);wallRun(28,19,33,19);
  }else if(template===2){
    /* Twin Vaults: inner columns split the core compartment in three */
    wallRun(19,17,19,19);wallRun(19,23,19,26);
    wallRun(23,17,23,19);wallRun(23,23,23,26);
  }
  /* hidden traps: sky mines over the core approaches, ground traps on the
     likely attack paths outside and just inside the outer ring */
  var skySpots=[[21,14],[14,21],[29,21],[21,29]];
  var trapSpots=[[21,7],[22,36],[7,21],[36,22],[18,15],[26,29],
    [14,7],[29,36],[7,14],[36,29],[14,23],[30,18],[21,36],[7,29]];
  /* trap pool grows with the village Core: air burst, giant boom, skeleton
     bell, tornado jar join as the base gets stronger */
  var trapTypes=["bomb","spring","crystalTrap","bomb","spring","bomb","crystalTrap"];
  if((cfg.coreLvl||1)>=3)trapTypes.splice(3,0,"airBurst");
  if((cfg.coreLvl||1)>=4){trapTypes.splice(2,0,"giantBoom");trapTypes.push("skeletonBell");}
  if((cfg.coreLvl||1)>=5)trapTypes.splice(5,0,"tornadoJar");
  var skyN=Math.min(cfg.skyMines||0,skySpots.length);
  for(var si=0;si<skyN;si++){
    var ss=skySpots[(si+seed)%skySpots.length];
    add("skyMine",ss[0],ss[1],DL);
  }
  var groundTraps=Math.max(0,(cfg.traps||0)-skyN);
  for(var ti=0;ti<groundTraps;ti++){
    var ts=trapSpots[(ti*3+seed)%trapSpots.length];
    add(trapTypes[ti%trapTypes.length],ts[0],ts[1],DL);
  }
  /* Giga Crystal Bomb guards the Core compartment of strong bases */
  if((cfg.coreLvl||1)>=6){
    var gigaSpots=[[19,18],[25,22],[18,25],[22,18],[19,25]];
    for(var gi=0;gi<gigaSpots.length;gi++)
      if(add("gigaBomb",gigaSpots[gi][0],gigaSpots[gi][1],DL))break;
  }
  /* enemy mode choices: late bases run multi-inferno + poison totem */
  b.forEach(function(x){
    if(x.type==="inferno"&&(cfg.coreLvl||1)>=7)x.mode="multi";
    if(x.type==="spellTotem"&&(cfg.coreLvl||1)>=7)x.mode="poison";
    if(x.type==="crossbow")x.mode="air";
    /* enemy crafted defense rotates by seed; Revenge Tower arrives fed
       by past raids on strong bases (simulated stacks, shown in its tally) */
    if(x.type==="craftStation")
      x.crafted=CRAFT_ORDER[((seed%CRAFT_ORDER.length)+CRAFT_ORDER.length)%CRAFT_ORDER.length];
    if(x.type==="revengeTower")
      x.revengeStacks=(cfg.coreLvl||1)>=7?3:(cfg.coreLvl||1)>=6?2:0;
  });
  /* decorations inside the gaps + trees/rocks outside the walls */
  [[18,12,"lamp"],[26,14,"flower"],[14,22,"flower"],[30,26,"lamp"],
   [18,30,"flower"],[13,27,"lamp"],[26,18,"flower"],[14,30,"paperLantern"]
  ].forEach(function(d){add(d[2],d[0],d[1],1);});
  [[3,3],[40,3],[3,40],[40,40],[5,20],[38,20],[20,4],[20,39],
   [6,6],[37,37],[6,37],[37,6],[4,12],[39,31],[12,40],[31,3]
  ].forEach(function(p){add("tree",p[0],p[1],1);});
  [[12,4],[31,39],[4,31],[39,12]].forEach(function(p){add("rock",p[0],p[1],1);});
  add("pond",37,25);add("hill",4,25);
  add("sakuraStatue",7,7);add("sakuraStatue",36,36);
  add("victoryBanner",21,5);add("victoryBanner",21,38);
  enemyBuildings=b;
  cfg.defenseCount=b.filter(function(x){return !!defStats(x);}).length;
  cfg.wallCount=b.filter(function(x){return x.type==="wall";}).length;
  cfg.trapCount=b.filter(function(x){return !!TYPES[x.type].trap;}).length;
  cfg.guardComp=guardCompFor(cfg.guards||0,cfg.captain);
  return cfg;
}
function raidLootMultiplier(idx,seed){
  return (0.9+((seed*37)%45)/100)*(1+0.13*(coreLevel()-1))*(idx===2?1.08:1)*
    leagueFor(S.trophies).lootMul;
}
function raidCfg(idx,seed){
  var base=ENEMIES[idx];
  var lootMul=raidLootMultiplier(idx,seed);
  var boost=Math.floor((coreLevel()-1)/2);
  var lvlCap=idx===0?3:5;
  return Object.assign({},base,{seed:seed,
    lootGold:Math.round(base.lootGold*lootMul/10)*10,
    lootElixir:Math.round(base.lootElixir*lootMul/10)*10,
    lootDark:coreLevel()>=3?Math.round((base.lootDark||0)*lootMul):0,
    hpMul:base.hpMul+0.03*(coreLevel()-1)+(idx>0?0.02*leagueIndex(S.trophies):0),
    defLvl:Math.min(lvlCap,base.defLvl+boost),
    wallLvl:Math.min(lvlCap,base.wallLvl+boost),
    coreLvl:Math.min(CORE_MAX,Math.max(base.coreLvl||1,coreLevel()-(idx===0?2:idx===1?1:0))),
    guards:(base.guards||0)+((idx>0&&coreLevel()>=4)?1:0),
    vaults:idx===2?(coreLevel()>=7?2:coreLevel()>=5?2:1):(base.vaults||0)});
}
function buildEnemy(idx){
  enemyIdx=idx;
  buildEnemyCfg(raidCfg(idx,raidVariants[idx]||0));
}
function campaignUnlocked(i){
  return i===0||(S.campaignStars[i-1]||0)>=1;
}
function openEnemySelect(){
  if(editMode){flashToast("You are in EDIT mode — tap Save Layout or Cancel first, then ATTACK.");SFX.error();return;}
  if(armyTotal()===0){flashToast("Your army is empty! Train troops in ARMY first.");SFX.error();openSheet("army");return;}
  closeSheet();closeInfo();cancelPlacement();
  var spellTxt=SPELL_ORDER.filter(function(k){return (S.spells[k]||0)>0;})
    .map(function(k){return S.spells[k]+" "+SPELLS[k].short;}).join(" · ")||"no spells";
  var guildTxt=S.guild.troops.length?S.guild.troops.length+" Guild troops":"no Guild troops";
  var siegeTxt=S.siege.ready?SIEGES[siegeReadyKind()||"ram"].name+" Lv "+siegeLevelOf(siegeReadyKind()||"ram")+" READY":
    coreLevel()>=4?"no siege machine":"siege at Core Lv 4";
  var squadTxt=squadsReadyTotal()?squadsReadyTotal()+" squad card(s)":"no squads";
  var heroTxt=selectedHeroes().map(function(k){
      var pk=S.heroPets&&S.heroPets[k];
      return HEROES[k].short+" Lv "+heroLevelOf(k)+(pk?" + "+PETS[pk].name:"")+
        (heroTrainingOf(k)?" (training!)":"");}).join(" + ")+" ("+selectedHeroes().length+"/4 heroes)";
  var armySummary=TROOP_ORDER.filter(function(k){return (S.army[k]||0)>0;})
    .map(function(k){return S.army[k]+" "+TROOPS[k].short;}).join(", ")||"no troops";
  var lgNow=leagueFor(S.trophies), lgNext=LEAGUES[leagueIndex(S.trophies)+1];
  var html="<h2>Attack</h2><p class='sub'><b>"+escHtml(S.villageName||"Aoi Kingdom")+"</b> marches to war!<br><span class='leagueBadge' style='background:"+lgNow.color+"'>"+
    lgNow.name+"</span> "+fmt(S.trophies)+" trophies · raid loot x"+lgNow.lootMul.toFixed(2)+
    (lgNext?" · "+fmt(lgNext.min-S.trophies)+" trophies to "+lgNext.name:"")+
    "<br>Your army: "+armyTotal()+" troops ("+armySummary+") + "+heroTxt+" + "+guildTxt+" + "+siegeTxt+" + "+squadTxt+" + "+spellTxt+
    (housingUsed()<campCapacity()*0.6?"<br>⚠ Your camp is less than 60% full — train more troops in ARMY for a stronger attack!":"")+"</p>";
  html+='<button class="bigBtn" id="testDefenseBtn">🛡 TEST MY DEFENSE — simulated army attacks YOUR village</button>';
  html+='<button class="ghostBtn" id="leagueDailyBtn">🏆 League Ladder & 📅 Daily Challenges</button>';
  html+='<button class="ghostBtn" id="medalShopBtn">🏅 Medal Shop — you have '+fmt(S.medals||0)+' Raid Medals</button>';
  html+='<button class="ghostBtn" id="attackBuilderBtn">⛵ Builder Base — simulated Versus battles</button>';
  html+='<button class="ghostBtn" id="attackCapitalBtn">🏰 Guild Capital — simulated weekend raids</button>';
  html+="<h2 style='font-size:19px;text-align:left'>🗺 Campaign — Shadow Imp Villages (15)</h2>";
  for(var ci=0;ci<15;ci++){
    var cc=campaignCfg(ci),cst=S.campaignStars[ci]||0,unlocked=campaignUnlocked(ci);
    var cstars=[0,1,2].map(function(j){
      return '<span style="color:'+(j<cst?"#ffd21c":"#5c4a86")+'">★</span>';}).join("");
    html+='<div class="campRow'+(unlocked?"":" locked")+'"><div class="info"><b>'+(ci+1)+". "+cc.name+"</b> "+cstars+
      "<small>Core Lv "+cc.coreLvl+" · Loot "+fmt(cc.lootGold)+" gold · "+fmt(cc.lootElixir)+" elixir"+
      (cc.lootDark?" · "+fmt(cc.lootDark)+" Dark Crystal":"")+" · "+
      cc.defenses+" defenses ("+defenseStrengthLabel(cc.defenses)+") · "+cc.guards+" guards"+
      (cc.captain?" + Captain":"")+
      (unlocked?"":" · 🔒 win village "+ci+" first")+"</small></div>"+
      '<button class="raidBtn" data-campaign="'+ci+'" '+(unlocked?"":"disabled")+">RAID</button></div>";
  }
  html+="<h2 style='font-size:19px;text-align:left;margin-top:14px'>⚔ Raid — Enemy Villages (Next = new full layout)</h2>";
  ENEMIES.forEach(function(e,i){
    var stars=S.starsWon[i]||0;
    var seed=raidVariants[i]||0;
    var cfg=raidCfg(i,seed);
    var starStr=[0,1,2].map(function(j){return '<span style="color:'+(j<stars?"#ffd21c":"#5c4a86")+'">★</span>';}).join("");
    html+='<div class="enemyCard"><div class="info"><b>'+e.name+'</b><span class="diffTag" style="background:'+e.color+';color:#241243">'+e.diff+'</span> '+starStr+
      "<p>"+e.blurb+"<br>Core Lv "+cfg.coreLvl+" · Layout: "+LAYOUT_NAMES[((seed%3)+3)%3]+
      "<br>Loot: <b style='color:#ffd76e'>"+fmt(cfg.lootGold)+" gold</b> · <b style='color:#ff8fd0'>"+fmt(cfg.lootElixir)+" elixir</b>"+
      (cfg.lootDark?" · <b style='color:#d9b8ff'>"+fmt(cfg.lootDark)+" Dark Crystal</b>":coreLevel()<3?" · Dark Crystal loot at Core Lv 3":"")+
      "<br>Defenses: <b>"+defenseStrengthLabel(cfg.defenses)+"</b> ("+cfg.defenses+" towers Lv "+cfg.defLvl+
      ", walls Lv "+cfg.wallLvl+", "+cfg.traps+" traps) · Guards: "+cfg.guards+(cfg.captain?" + Captain":"")+
      " · +"+e.trophies+" trophies</p></div>"+
      '<button class="nextBtn" data-next="'+i+'">Next ⟳</button>'+
      '<button class="raidBtn" data-raid="'+i+'">RAID</button></div>';
  });
  html+='<button class="ghostBtn" id="defenseBtn">🛡 Defense Log (practice results)</button>';
  html+='<button class="ghostBtn" id="modalClose">Back to Village</button>';
  showModal(html);
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-raid]"),function(btn){
    btn.addEventListener("click",function(){startBattle(parseInt(btn.getAttribute("data-raid"),10));});
  });
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-campaign]"),function(btn){
    btn.addEventListener("click",function(){startCampaign(parseInt(btn.getAttribute("data-campaign"),10));});
  });
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-next]"),function(btn){
    btn.addEventListener("click",function(){
      var i=parseInt(btn.getAttribute("data-next"),10);
      raidVariants[i]=(raidVariants[i]||0)+1;SFX.tap();openEnemySelect();
    });
  });
  $("testDefenseBtn").addEventListener("click",function(){startDefenseTest();});
  $("leagueDailyBtn").addEventListener("click",openLeagueDaily);
  var msb=$("medalShopBtn");if(msb)msb.addEventListener("click",openMedalShop);
  $("attackBuilderBtn").addEventListener("click",function(){hideModal();openExpedition("builder");});
  $("attackCapitalBtn").addEventListener("click",function(){hideModal();openExpedition("capital");});
  $("defenseBtn").addEventListener("click",openDefenseLog);
  $("modalClose").addEventListener("click",function(){hideModal();SFX.tap();});
  SFX.tap();
}
function defensePower(){
  var p=0;
  S.buildings.forEach(function(b){
    var t=TYPES[b.type],ds=defStats(b);
    if(ds)p+=ds.dps*3;
    if(b.type==="frostTower")p+=40*b.level;
    if(b.type==="windFan")p+=90*b.level; /* no DPS, but air control is power */
    if(b.type==="hiddenSpike")p+=35*b.level;
    if(b.type==="boomTower")p+=30*b.level;
    if(b.type==="skyEagle")p+=220*b.level;
    if(b.type==="crystalVault")p+=45*b.level;
    if(b.type==="wall")p+=b.level*3;
    if(t.trap)p+=(b.type==="gigaBomb"?140:b.type==="skyMine"||b.type==="airBurst"?45:
      b.type==="giantBoom"||b.type==="tornadoJar"?60:32)*b.level;
    if(b.type==="core")p+=b.level*30;
    if(b.type==="guardianShrine")p+=120*b.level;
    if(b.type==="twinArcher")p+=45*b.level;
    if(b.type==="ricochet")p+=40*b.level;
    if(b.type==="multiGear")p+=55*b.level;
    if(b.type==="flameSpitter")p+=60*b.level;
    if(b.type==="stormWizard")p+=65*b.level;
    if(b.type==="spikyTower")p+=50*b.level;
    if(b.type==="firecracker")p+=55*b.level;
    if(b.type==="revengeTower")p+=(60+45*(S.revengeStacks||0))*b.level;
    if(b.type==="craftStation")p+=(S.craft&&S.craft.active?150:40)*b.level;
  });
  return Math.round(p);
}
function defenseRating(p){
  return p>=2800?"Very Strong":p>=1600?"Strong":p>=700?"Medium":"Light";
}
function openDefenseLog(){
  var html="<h2>🛡 Defense Log</h2><p class='sub'><b>Test My Defense</b> sends a <b>simulated</b> enemy army against your real layout — your walls, towers, traps and camp troops fight for real on screen. It is practice only (not real online players — that needs a server, a later phase) and you never lose loot. Your defense strength: <b>"+defensePower()+" ("+defenseRating(defensePower())+")</b> — the Queen herself also defends from her dais!</p>";
  html+='<button class="bigBtn" id="practiceBtn">🛡 TEST MY DEFENSE NOW</button>';
  if(!S.defenseLog.length)html+="<p class='sub' style='margin-top:14px'>No practice attacks yet. Run a test to see if your village is safe!</p>";
  S.defenseLog.forEach(function(e){
    var st=[0,1,2].map(function(j){return '<span style="color:'+(j<e.stars?"#ffd21c":"#5c4a86")+'">★</span>';}).join("");
    html+='<div class="campRow"><div class="info"><b>'+e.pct+'% destruction</b> '+st+
      "<small>"+e.when+" · "+e.note+"</small></div></div>";
  });
  html+='<button class="ghostBtn" id="defBack">Back to Attack</button>';
  showModal(html);
  $("practiceBtn").addEventListener("click",function(){startDefenseTest();});
  $("defBack").addEventListener("click",openEnemySelect);
}
function showModal(html,cls){
  $("modal").className=cls||"";
  $("modal").innerHTML=html;$("modalWrap").style.display="flex";
  $("modal").scrollTop=0;popEl($("modal"),"popIn");
}
function hideModal(){$("modalWrap").style.display="none";$("modal").className="";}
function startBattle(idx){
  buildEnemy(idx);
  beginBattle({kind:"raid",idx:idx});
}
function startCampaign(i){
  enemyIdx=i;
  buildEnemyCfg(campaignCfg(i));
  beginBattle({kind:"campaign",idx:i});
}
/* TEST MY DEFENSE: a simulated enemy army attacks a clone of the player's
   own current layout. His real walls/towers/traps/camp troops defend on
   screen; practice only, no loot or troops are ever lost. */
function startDefenseTest(){
  if(editMode)exitEditMode(true);
  syncCraftStations();
  var clones=S.buildings.map(function(b){
    var c=mkBuilding(b.type,b.x,b.z,b.level);
    if(DEF_MODES[b.type])c.mode=defMode(b);
    if(b.type==="craftStation")c.crafted=S.craft.active||null;
    if(b.type==="revengeTower")c.revengeStacks=S.revengeStacks||0;
    c.stored=0;c.upgrading=null;c.clearing=null;
    return c;
  });
  enemyBuildings=clones;
  var minX=99,maxX=-99,minZ=99,maxZ=-99;
  clones.forEach(function(b){
    if(TYPES[b.type].deco)return;
    var t=TYPES[b.type];
    minX=Math.min(minX,b.x-GRID/2);maxX=Math.max(maxX,b.x+t.w-GRID/2);
    minZ=Math.min(minZ,b.z-GRID/2);maxZ=Math.max(maxZ,b.z+t.h-GRID/2);
  });
  if(minX>maxX){minX=-10;maxX=10;minZ=-10;maxZ=10;}
  var bounds={x0:minX-0.4,x1:maxX+0.4,z0:minZ-0.4,z1:maxZ+0.4};
  /* simulated attacker army, matched to the player's Core + trophies */
  var cl=coreLevel();
  var comp={knight:8,archer:7,swordsman:6,golem:1,dragon:0,healer:0,bomber:0,rider:0,
    lootRunner:0,wallSapper:0,giant:0,balloon:0,wizard:0,babyDragon:0,paladin:0,miner:0,
    stormDragon:0,yeti:0,dragonRider:0,titan:0,rootRider:0,thrower:0};
  if(cl>=2){comp.knight+=2;comp.archer+=2;comp.dragon=1;comp.giant=1;comp.wallSapper=2;comp.lootRunner=3;}
  if(cl>=3){comp.healer=1;comp.bomber=2;comp.balloon=1;comp.wizard=2;comp.darkImp=4;comp.hopper=2;}
  if(cl>=4){comp.knight+=2;comp.archer+=2;comp.golem=2;comp.rider=1;comp.babyDragon=1;}
  if(cl>=5){comp.knight+=2;comp.archer+=2;comp.dragon=2;comp.bomber=3;comp.rider=2;comp.paladin=1;comp.miner=2;comp.valkyrie=1;comp.witch=1;comp.bowler=1;}
  if(cl>=6){comp.knight+=2;comp.archer+=2;comp.golem=3;comp.stormDragon=1;comp.yeti=1;}
  if(cl>=7){comp.dragonRider=1;comp.titan=1;comp.lavaHound=1;comp.druid=1;comp.furnace=1;}
  if(cl>=8){comp.dragon=3;comp.rider=3;comp.bomber=4;comp.rootRider=1;comp.thrower=1;comp.ruinWitch=1;}
  comp.knight+=Math.min(4,Math.floor(S.trophies/250));
  var order=["giant","wallSapper","hopper","darkImp","swordsman","archer","golem","wizard","knight","balloon","valkyrie","witch","bowler","lavaHound","druid","furnace","ruinWitch",
    "swordsman","archer","dragon","miner","knight","healer","babyDragon","archer",
    "rider","bomber","paladin","knight","archer","lootRunner","stormDragon","yeti",
    "knight","archer","bomber","dragonRider","titan","rootRider","thrower","knight","archer"];
  var queue=[],left=Object.assign({},comp);
  order.forEach(function(k){if(left[k]>0){queue.push(k);left[k]--;}});
  TROOP_ORDER.forEach(function(k){while(left[k]>0){queue.push(k);left[k]--;}});
  /* attack from the side with the most open ground */
  var sides=[
    {axis:"z",sign:1,edge:bounds.z1,room:21.4-bounds.z1},
    {axis:"z",sign:-1,edge:bounds.z0,room:bounds.z0+21.4},
    {axis:"x",sign:1,edge:bounds.x1,room:21.4-bounds.x1},
    {axis:"x",sign:-1,edge:bounds.x0,room:bounds.x0+21.4}];
  sides.sort(function(a,b2){return b2.room-a.room;});
  /* the player's own camp troops defend (up to 6 ground troops) */
  var guardComp=selectedHeroes().map(function(k){return k==="hero"?"queen":k;});
  /* assigned pets defend beside their heroes */
  if(buildingOf("petHouse"))selectedHeroes().forEach(function(k){
    var pk=S.heroPets&&S.heroPets[k];
    if(pk&&petUnlocked(pk))guardComp.push(pk);
  });
  ["headhunter","apprentice","witch","wizard","giant","hopper","swordsman","archer","knight","golem","paladin","yeti","valkyrie","bowler","druid","furnace","ruinWitch"].forEach(function(k){
    var n=Math.min(S.army[k]||0,["golem","giant","paladin","yeti"].indexOf(k)>=0?1:3);
    for(var i=0;i<n&&guardComp.length<11;i++)guardComp.push(k);
  });
  /* Guild troops defend the home village too (practice — they are not consumed) */
  var guildDefenders=(S.guild.troops||[]).slice(0,8);
  guildDefenders.forEach(function(k){guardComp.push(k);});
  enemyCfg={name:"Your Village — Practice Test",diff:"DEFENSE TEST",color:"#7bf0e2",
    lootGold:Math.round(S.gold*0.3),lootElixir:Math.round(S.elixir*0.3),
    hpMul:1,defLvl:cl,wallLvl:cl,coreLvl:cl,trophies:0,bounds:bounds,
    guards:guardComp.length,captain:false,guardComp:guardComp,
    defenses:clones.filter(function(b){return !!defStats(b);}).length,
    blurb:"Simulated practice attack on your own layout."};
  beginBattle({kind:"defenseTest"},{
    deployable:comp,heroLeft:0,wardenLeft:0,guildLeft:0,ramLeft:0,siegeLeft:0,squadLeft:{},
    spells:{},
    guardComp:guardComp,guardMul:1,guardSide:"player",
    aiQueue:queue,aiSide:sides[0],aiArmy:comp});
  flashToast("🛡 Practice attack started! A simulated army is coming for YOUR village — "+
    selectedHeroes().map(function(k){return HEROES[k].short;}).join(" + ")+" + pets, camp troops"+
    (guildDefenders.length?" and "+guildDefenders.length+" Guild troops":"")+" defend!");
}
function beginBattle(meta,opts){
  opts=opts||{};
  hideModal();hideToast();closeInfo();closeSheet();cancelPlacement();
  gesture=null;camVel.x=0;camVel.z=0;camAnim=null;lastTap=null;
  if(editMode)exitEditMode(true);
  if(editMode){flashToast("Place the Crystal Core from the tray and Save Layout before battling!");SFX.error();return;}
  mode="attack";
  var isTest=meta&&meta.kind==="defenseTest";
  var heroLeftBy={};
  HERO_ORDER.forEach(function(k){heroLeftBy[k]=0;});
  if(opts.heroLeftBy){HERO_ORDER.forEach(function(k){heroLeftBy[k]=opts.heroLeftBy[k]||0;});}
  else if(opts.heroLeft!==undefined||opts.wardenLeft!==undefined){
    heroLeftBy.hero=opts.heroLeft||0;heroLeftBy.warden=opts.wardenLeft||0;
  }else{
    selectedHeroes().forEach(function(k){
      if(!heroTrainingOf(k))heroLeftBy[k]=1; /* training heroes sit out */
    });
  }
  battle={troops:[],time:180,heroLeft:heroLeftBy.hero||0,wardenLeft:heroLeftBy.warden||0,
    heroLeftBy:heroLeftBy,heroAbilityUsed:{},ravenDeployed:false,
    guildLeft:opts.guildLeft!==undefined?opts.guildLeft:(S.guild.troops||[]).length,
    siegeKind:opts.siegeKind!==undefined?opts.siegeKind:siegeReadyKind(),
    siegeLeft:opts.siegeLeft!==undefined?opts.siegeLeft:
      (opts.ramLeft!==undefined?opts.ramLeft:(S.siege.ready||0)),
    ramLeft:opts.ramLeft!==undefined?opts.ramLeft:(S.siege.ready||0),
    squadLeft:opts.squadLeft!==undefined?Object.assign({},opts.squadLeft):
      (function(){var q={};SQUAD_ORDER.forEach(function(id){
        q[id]=squadReadyCount(id);});return q;})(),
    heroAbility:false,meta:meta,jumpZones:[],defDestroyed:0,
    spells:(function(){var sp={};SPELL_ORDER.forEach(function(k){
      sp[k]=opts.spells?(opts.spells[k]||0):(S.spells[k]||0);});return sp;})(),
    fallen:[],poisonZones:[],quakeCount:0,spellCasts:{},
    deployable:opts.deployable||Object.assign({},S.army),
    totalBuildings:enemyBuildings.filter(function(b){return b.type!=="wall"&&!TYPES[b.type].deco&&!TYPES[b.type].trap;}).length,
    destroyed:0,coreDown:false,over:false,endTimer:-1,lootGold:0,lootElixir:0,
    starsShown:0,dispPct:0,dispGold:0,dispElixir:0,dispDark:0,lootFracGold:0,lootFracElixir:0,lootFracDark:0,guardianMul:guardianMulFor(enemyBuildings),
    lastTickSec:-1,lastPctShown:-1,
    guards:[],guardQueue:(opts.guardComp||enemyCfg.guardComp||[]).slice(),
    guardSpawned:false,guardTimer:0,guardMul:opts.guardMul||
      Math.min(1.6,0.85+0.15*(enemyCfg.defLvl||1)),
    guardSide:opts.guardSide||"enemy",
    defDmg:{},trapHits:0,killsByGuards:0,guardsLost:0,guardsSpawned:0,
    deployedHousing:0,trapsTriggered:[],burnPatches:[],delayedShots:[],
    aiQueue:opts.aiQueue||null,aiSide:opts.aiSide||null,aiArmy:opts.aiArmy||null,
    aiTimer:0.9,aiDeployed:0,aiBoltUsed:false,
    raidBoosts:consumeRaidBoosts(isTest),
    lvSnap:{troopLv:Object.assign({},S.troopLv),heroLv:S.heroLv||1,core:coreLevel()}};
  /* loot shares: storages/core/collectors carry the loot, so the counter
     jumps when they fall; shares normalise to 100% at full destruction */
  (function(){
    var countable=enemyBuildings.filter(function(b){
      return b.type!=="wall"&&!TYPES[b.type].deco&&!TYPES[b.type].trap;});
    var sg=0,se=0,sd=0;
    countable.forEach(function(b){
      var base=0.42/Math.max(1,countable.length);
      b.lootWG=base;b.lootWE=base;b.lootWD=base*0.5;
      if(b.type==="core"){b.lootWG+=0.14;b.lootWE+=0.14;b.lootWD+=0.2;}
      if(b.type==="goldStore")b.lootWG+=0.26;
      if(b.type==="elixirStore")b.lootWE+=0.26;
      if(b.type==="goldMine")b.lootWG+=0.1;
      if(b.type==="elixirCol")b.lootWE+=0.1;
      if(b.type==="darkVault")b.lootWD+=0.34;
      if(b.type==="darkDrill")b.lootWD+=0.18;
      if(b.type==="crystalVault"){b.lootWG+=0.24;b.lootWE+=0.24;}
      sg+=b.lootWG;se+=b.lootWE;sd+=b.lootWD;
    });
    countable.forEach(function(b){
      b.lootWG/=sg;b.lootWE/=se;b.lootWD/=sd;
      if(b.type==="crystalVault"){b.lootWG*=0.35;b.lootWE*=0.35;}
      if(b.type==="darkVault")b.lootWD*=0.5;
    });
  })();
  selectedTroop=isTest?null:(HERO_ORDER.filter(function(k){
    return battle.heroLeftBy[k]>0;})[0]||"hero");
  camTarget.set(1.6,0,1.6);camDist=battleDist();
  buildWorld();
  updateSelOverlays(null);clearRowHighlight();
  $("homeBar").style.display="none";
  $("editBar").style.display="none";
  $("hudTop").style.display="none";
  $("battleHud").style.display="block";
  $("deployBar").style.display="flex";
  refreshHeroAbilityBar();
  $("battleTimer").className="";
  $("deployHint").textContent=isTest?
    "🛡 TEST MY DEFENSE — simulated army vs YOUR layout. Watch your walls, towers, traps and camp troops!":
    "⚔ Scouting "+(enemyCfg&&enemyCfg.name?enemyCfg.name:"the enemy village")+
    " — "+(HEROES[selectedTroop]?HEROES[selectedTroop].name+" selected":"Deploy your army")+
    ", tap outside the red line to deploy! Heroes bring their pets. Spells can be dropped anywhere."+
    raidBoostNote(battle.raidBoosts);
  $("deployHint").style.display="block";popEl($("deployHint"),"popInX");
  renderDeployBar();updateBattleHud();
  if(!isTest)advanceTutorial(3);
  SFX.deploy();
  updateMusicTrack(); /* battle theme */
  if(!isTest)playVoice("battle-start",true);
}
function renderDeployBar(popKind){
  if(battle&&battle.meta&&battle.meta.kind==="defenseTest"){
    var aiLeft=battle.aiQueue?battle.aiQueue.length:0;
    $("deployBar").innerHTML=
      '<div class="troopCard" style="flex:1 1 auto;min-width:150px;justify-content:center">'+
      "<b>🛡 YOUR DEFENSE</b><small>simulated attackers left: "+aiLeft+"</small></div>"+
      '<button id="endBattleBtn">END TEST</button>';
    $("deployBar").className="";
    $("endBattleBtn").addEventListener("click",function(){confirmEndBattle();});
    return;
  }
  var html="";
  TROOP_ORDER.forEach(function(kind){
    var n=battle?(battle.deployable[kind]||0):0;
    if(n<=0)return;
    var small=TROOPS[kind].tag?TROOPS[kind].tag:
      kind==="healer"?"HEAL "+troopStats(kind).heal:
      (kind==="bomber"||kind==="wallSapper")?"BLAST "+troopStats(kind).blast:
      kind==="lootRunner"?"LOOT x2":kind==="miner"?"BURROW":
      kind==="babyDragon"?"ENRAGE":kind==="titan"?"AURA":
      kind==="stormDragon"?"CHAIN":kind==="yeti"?"MITES":
      kind==="balloon"?"DEATH BOMB":"HP "+troopStats(kind).hp;
    html+='<button class="troopCard'+(selectedTroop===kind?" sel":"")+'" data-troop="'+kind+'" style="border-color:'+(TROOPS[kind].color||"#9b5de5")+'">'+
      '<span class="cnt">'+n+"</span>"+TROOP_ICONS[kind]+"<b>"+TROOPS[kind].short+"</b><small>"+small+"</small></button>";
  });
  if(battle&&(battle.guildLeft||0)>0){
    html+='<button class="troopCard guildCard'+(selectedTroop==="guild"?" sel":"")+'" data-troop="guild">'+
      '<span class="cnt">'+battle.guildLeft+"</span>"+TROOP_ICONS.guild+"<b>Guild</b><small>SUPPORT</small></button>";
  }
  if(battle&&(battle.siegeLeft||0)>0&&battle.siegeKind){
    var sgDef=SIEGES[battle.siegeKind];
    html+='<button class="troopCard siegeCard'+(selectedTroop===battle.siegeKind?" sel":"")+
      '" data-troop="'+battle.siegeKind+'" style="border-color:'+sgDef.color+'">'+
      '<span class="cnt">'+battle.siegeLeft+"</span>"+TROOP_ICONS[battle.siegeKind]+
      "<b>"+sgDef.short+"</b><small>SIEGE LV "+siegeLevelOf(battle.siegeKind)+"</small></button>";
  }
  if(battle&&battle.squadLeft)SQUAD_ORDER.forEach(function(id){
    var sn=battle.squadLeft[id]||0;
    if(sn<=0)return;
    html+='<button class="troopCard'+(selectedTroop==="squad:"+id?" sel":"")+
      '" data-troop="squad:'+id+'" style="border-color:'+SQUADS[id].color+'">'+
      '<span class="cnt">'+sn+"</span>"+TROOP_ICONS[SQUADS[id].lead]+
      "<b>"+SQUADS[id].short+"</b><small>SQUAD ×"+squadTroopCount(id)+"</small></button>";
  });
  if(battle&&battle.heroLeftBy)HERO_ORDER.forEach(function(kind){
    var hn=battle.heroLeftBy[kind]||0;
    if(hn<=0)return;
    var pk=S.heroPets&&S.heroPets[kind];
    html+='<button class="troopCard heroCard'+(selectedTroop===kind?" sel":"")+
      '" data-troop="'+kind+'" style="border-color:'+HEROES[kind].color+'">'+
      '<span class="cnt">'+hn+"</span>"+TROOP_ICONS[kind]+"<b>"+HEROES[kind].short+"</b><small>"+
      (pk?PETS[pk].icon+" "+PETS[pk].short:"HERO")+"</small></button>";
  });
  SPELL_ORDER.forEach(function(sk){
    var sn=battle?(battle.spells[sk]||0):0;
    if(sn<=0)return;
    var icon=sk==="bolt"?TROOP_ICONS.spell:TROOP_ICONS[sk];
    html+='<button class="troopCard spellCard'+(selectedTroop===sk?" sel":"")+'" data-troop="'+sk+
      '" style="border-color:'+(SPELLS[sk].color||"#ffe97a")+'">'+
      '<span class="cnt">'+sn+"</span>"+icon+"<b>"+SPELLS[sk].short+"</b><small>"+
      (SPELLS[sk].kind==="dark"?"DARK SPELL":SPELLS[sk].kind==="event"?"EVENT":"SPELL")+
      "</small></button>";
  });
  html+='<button id="endBattleBtn">END</button>';
  $("deployBar").innerHTML=html;
  $("deployBar").className=(html.match(/troopCard/g)||[]).length>10?"compact":"";
  Array.prototype.forEach.call($("deployBar").querySelectorAll("[data-troop]"),function(btn){
    btn.addEventListener("click",function(){
      selectedTroop=btn.getAttribute("data-troop");renderDeployBar();SFX.tap();
    });
  });
  $("endBattleBtn").addEventListener("click",function(){confirmEndBattle();});
  if(popKind){
    var card=$("deployBar").querySelector('[data-troop="'+popKind+'"] .cnt');
    if(card)popEl(card,"pop");
  }
  /* selected spell: show its radius + effect in the hint bar */
  if(SPELLS[selectedTroop]&&battle&&!battle.over){
    var ssp=SPELLS[selectedTroop];
    $("deployHint").textContent="✨ "+ssp.name+" (Lv "+spellLevelOf(selectedTroop)+
      ", radius "+ssp.radius+") — tap the island to cast. "+ssp.desc;
    $("deployHint").style.display="block";
  }else hideSpellPreview();
}
function showSpellPreview(wx,wz){
  if(mode!=="attack"||!battle||battle.over||!SPELLS[selectedTroop])return;
  ensureOverlays();
  var sp=SPELLS[selectedTroop];
  var col=parseInt((sp.color||"#ffe97a").slice(1),16);
  rangeDisc.material.color.setHex(col);
  rangeRing.material.color.setHex(col);
  rangeDisc.scale.set(sp.radius,sp.radius,1);
  rangeDisc.position.set(wx,0.055,wz);rangeDisc.visible=true;
  rangeRing.scale.set(sp.radius,sp.radius,1);
  rangeRing.position.set(wx,0.07,wz);rangeRing.visible=true;
}
function hideSpellPreview(){
  if(rangeDisc){rangeDisc.visible=false;rangeDisc.material.color.setHex(0xff2b3a);}
  if(rangeRing){rangeRing.visible=false;rangeRing.material.color.setHex(0xff2b3a);}
}
function confirmEndBattle(){
  if(!battle||battle.over)return;
  var left=deployableTotal();
  var alive=battle.troops.some(function(t){return !t.dead;});
  if(!left&&!alive){endBattle();return;}
  var isTest=battle.meta&&battle.meta.kind==="defenseTest";
  showModal(isTest?
    "<h2>End Defense Test?</h2><p class='sub'>The simulated army is still attacking. Ending now shows the report for the damage done so far.</p>"+
    '<button class="bigBtn" id="keepFighting">Keep Watching!</button>'+
    '<button class="ghostBtn" id="endNow">End Test</button>'
    :"<h2>End Battle?</h2><p class='sub'>You still have "+
    (left?left+" troops to deploy":"troops fighting")+
    ". Ending now keeps the loot and stars you have earned so far.</p>"+
    '<button class="bigBtn" id="keepFighting">Keep Fighting!</button>'+
    '<button class="ghostBtn" id="endNow">End Battle</button>');
  $("keepFighting").addEventListener("click",function(){hideModal();SFX.tap();});
  $("endNow").addEventListener("click",function(){hideModal();endBattle();});
  SFX.tap();
}
function battleStars(){
  var pct=battle.totalBuildings?battle.destroyed/battle.totalBuildings*100:0;
  var s=0;if(pct>=50)s++;if(battle.coreDown)s++;if(pct>=100)s=3;
  return s;
}
function checkBattleStars(){
  if(!battle||battle.over)return;
  var stars=battleStars();
  if(stars>battle.starsShown){
    battle.starsShown=stars;
    var label=battle.coreDown&&stars===2&&battle.destroyed<battle.totalBuildings?
      "★ CORE DOWN — 2 STARS!":
      stars===1?"★ 50% DESTRUCTION!":stars===2?"★ 2 STARS!":"★★★ 100% — PERFECT!";
    if(battle.coreDown&&stars===1)label="★ CORE DESTROYED!";
    starSlam(label);
    confetti();
  }
}
function updateBattleHud(){
  if(!battle)return;
  var targetPct=battle.totalBuildings?battle.destroyed/battle.totalBuildings*100:0;
  /* counters tick up smoothly toward the real value */
  battle.dispPct+=(targetPct-battle.dispPct)*0.22;
  if(Math.abs(targetPct-battle.dispPct)<0.6)battle.dispPct=targetPct;
  var pct=Math.floor(battle.dispPct);
  if(pct!==battle.lastPctShown){
    battle.lastPctShown=pct;
    $("destPct").textContent=pct+"%";
    if(pct>0)popEl($("destPct"),"pop");
  }
  var t=Math.max(0,Math.ceil(battle.time));
  $("battleTimer").textContent=Math.floor(t/60)+":"+(t%60<10?"0":"")+(t%60);
  $("battleTimer").className=battle.time<=30&&!battle.over?"low":"";
  if(battle.time<=30&&battle.time>0&&t!==battle.lastTickSec){
    battle.lastTickSec=t;SFX.tick();
  }
  var tg=enemyCfg.lootGold*battle.lootFracGold, te=enemyCfg.lootElixir*battle.lootFracElixir,
      td=(enemyCfg.lootDark||0)*(battle.lootFracDark||0);
  var lootMoved=Math.abs(tg-battle.dispGold)>2||Math.abs(te-battle.dispElixir)>2;
  battle.dispGold+=(tg-battle.dispGold)*0.2;
  battle.dispElixir+=(te-battle.dispElixir)*0.2;
  if(Math.abs(tg-battle.dispGold)<2)battle.dispGold=tg;
  if(Math.abs(te-battle.dispElixir)<2)battle.dispElixir=te;
  battle.dispDark+=((td)-(battle.dispDark||0))*0.2;
  if(Math.abs(td-(battle.dispDark||0))<1)battle.dispDark=td;
  $("battleLoot").textContent="Loot "+fmt(battle.dispGold)+" / "+fmt(battle.dispElixir)+
    ((enemyCfg.lootDark||0)>0?" / "+fmt(battle.dispDark||0)+" Dark":"");
  if(lootMoved&&Math.random()<0.3)popEl($("battleLoot"),"pop");
  var stars=battleStars();
  var spans=$("battleStars").children;
  for(var i=0;i<3;i++)spans[i].className=i<stars?"on":"";
}
function castSpell(kind,wx,wz){
  if(!battle||battle.over||!SPELLS[kind])return false;
  if(battle.meta&&battle.meta.kind==="defenseTest")return false;
  var sp=SPELLS[kind], lv=spellLevelOf(kind), mul=spellMul(kind);
  var durMul=1+0.08*(lv-1), radius=sp.radius||3.2;
  if((battle.spells[kind]||0)<=0){
    flashToast(sp.name+" spell is out! "+(sp.kind==="event"?
      "Earn another from daily/event rewards.":
      "Brew more at the "+(sp.kind==="dark"?"Dark Spell Forge":"Spell Forge")+" in ARMY."));
    SFX.error();return false;}
  if((sp.coreReq||1)>coreLevel()){
    flashToast("🔒 "+sp.name+" unlocks at Crystal Core Lv "+sp.coreReq+" — spell saved!");
    SFX.error();return false;}
  if(Math.abs(wx)>21.6||Math.abs(wz)>21.6){flashToast("Drop spells on the island!");SFX.error();return false;}
  function dist(o){return Math.hypot(o.x-wx,o.z-wz);}
  function troopsIn(r){return battle.troops.filter(function(tr){return !tr.dead&&dist(tr)<=r;});}
  function guardsIn(r){return (battle.guards||[]).filter(function(g){return !g.dead&&dist(g)<=r;});}
  function buildingsIn(r,includeWalls){
    return enemyBuildings.filter(function(b){
      if(b.dead||TYPES[b.type].deco||TYPES[b.type].trap)return false;
      if(b.type==="wall"&&!includeWalls)return false;
      var c=buildingCenter(b);return Math.hypot(c.x-wx,c.z-wz)<=r;});
  }
  function defensesIn(r){
    return buildingsIn(r,false).filter(function(b){return !!defStats(b);});
  }
  /* --- validation: never waste a spell on empty ground --- */
  var aliveTroops=battle.troops.some(function(tr){return !tr.dead;});
  function needTroopsIn(r,what){
    if(troopsIn(r).length)return true;
    flashToast(aliveTroops?
      "No "+what+" inside the "+sp.name+" ring — drop it on your troops. Spell saved!":
      "Deploy troops first — the "+sp.name+" spell only helps troops already on the field. Spell saved!");
    SFX.error();return false;
  }
  if(["heal","rage","haste","angryRoar"].indexOf(kind)>=0&&!needTroopsIn(radius,"troops"))return false;
  if(kind==="invis"&&!troopsIn(radius).some(function(tr){return !(tr.invisibleT>0);})){
    flashToast(aliveTroops?"Your troops there are already invisible — spell saved!":
      "Deploy troops first — Invisibility Veil hides troops already on the field. Spell saved!");
    SFX.error();return false;}
  if(kind==="clone"&&!troopsIn(radius).some(function(tr){
      return TROOPS[tr.kind]&&TROOPS[tr.kind].housing>0&&!tr.isClone&&!tr.guild;})){
    flashToast(aliveTroops?"No cloneable troops in the ring (heroes, Guild troops and clones cannot be cloned) — spell saved!":
      "Deploy troops first — Clone Petals copies troops already on the field. Spell saved!");
    SFX.error();return false;}
  if(kind==="recall"&&!troopsIn(radius).some(function(tr){
      return TROOPS[tr.kind]&&TROOPS[tr.kind].housing>0&&!tr.isClone&&!tr.guild;})){
    flashToast(aliveTroops?"No recallable troops in the ring (heroes, Guild troops and clones stay) — spell saved!":
      "Deploy troops first — Recall Banner brings field troops back to your cards. Spell saved!");
    SFX.error();return false;}
  if(kind==="revive"&&!(battle.fallen||[]).some(function(f){
      return !f.revived&&Math.hypot(f.x-wx,f.z-wz)<=radius;})){
    flashToast("No fallen troops in the Revive Blossom ring — drop it where your troops fell. Spell saved!");
    SFX.error();return false;}
  if(kind==="heroic"&&!troopsIn(radius).some(function(tr){
      return isHeroKind(tr.kind);})) {
    flashToast("Drop Heroic Surge on a hero — no hero in the ring. Spell saved!");
    SFX.error();return false;}
  if((kind==="overgrowth"||kind==="iceBlock"||kind==="yellowCard")&&!defensesIn(radius).length){
    flashToast("No defenses inside the "+sp.name+" ring — spell saved!");SFX.error();return false;}
  /* --- consume + stats --- */
  battle.spells[kind]--;S.spells[kind]=Math.max(0,(S.spells[kind]||0)-1);
  battle.spellCasts=battle.spellCasts||{};
  battle.spellCasts[kind]=(battle.spellCasts[kind]||0)+1;
  S.stats.spellsCast++;dailyProgress("spells",1);
  if(kind==="freeze")S.stats.freezeCast++;
  if(kind==="jump")S.stats.jumpCast++;
  if(["bolt","heal","rage","freeze","jump"].indexOf(kind)<0)S.stats.newSpellsCast=(S.stats.newSpellsCast||0)+1;
  if(sp.kind==="dark"){S.stats.darkSpellsCast=(S.stats.darkSpellsCast||0)+1;dailyProgress("darkspells",1);}
  if(sp.kind==="event")S.stats.eventSpellsCast=(S.stats.eventSpellsCast||0)+1;
  var statKey={clone:"cloneCast",revive:"reviveCast",invis:"invisCast",totem:"totemCast",
    heroic:"heroicCast",recall:"recallCast",poison:"poisonCast",quake:"quakeCast"}[kind];
  if(statKey)S.stats[statKey]=(S.stats[statKey]||0)+1;
  hideSpellPreview();
  var col=parseInt((sp.color||"#ffe97a").slice(1),16);
  function ringFx(label,labelColor){
    shockRing(wx,wz,col,radius);
    shockRing(wx,wz,0xffffff,radius*0.62);
    burst(wx,1.1,wz,col,26,2.6,3.8);
    if(label)showFloatText(wx,3.1,wz,label,labelColor||sp.color||"#ffe97a",25);
  }
  if(kind==="bolt"){
    var boltDmg=Math.round((sp.dmg||SPELL.dmg)*mul);
    makeBolt(wx,wz,true);
    makeBolt(wx+1.1,wz-0.7,false);makeBolt(wx-0.9,wz+0.8,false);
    burst(wx,1.4,wz,0xffd21c,30,3.6,5);
    burst(wx,0.8,wz,0xfff3b0,18,2.6,3.6);
    dustBurst(wx,wz,12,true);
    scorchDecal(wx,wz,radius*0.95);
    flashAt(wx,1.6,wz,0xffe97a,6.5,0.35);
    shockRing(wx,wz,0xffd21c,radius);
    shake=Math.max(shake,0.5);
    SFX.lightning();
    buildingsIn(radius,true).slice().forEach(function(b){damageBuilding(b,boltDmg);});
    guardsIn(radius).slice().forEach(function(g){damageTroop(g,boltDmg);});
    flashToast("Lightning struck for "+boltDmg+"! "+battle.spells.bolt+" Bolt left.");
  }else if(kind==="heal"){
    ringFx("HEAL!","#5cf0b8");
    burst(wx,2.6,wz,0x5cf0b8,26,2.2,-0.6,{grav:-1.5,life:0.9,spread:2.6,size:1.1});
    SFX.healSfx();
    var healFrac=Math.min(0.62,0.38*mul), healed=0;
    troopsIn(radius).forEach(function(tr){
      tr.hp=Math.min(tr.maxHp,tr.hp+tr.maxHp*healFrac);healed++;
      burst(tr.x,1.2+(tr.flyY||0),tr.z,0x5cf0b8,8,1.4,2.6);
      showFloatText(tr.x,2+(tr.flyY||0),tr.z,"+","#5cf0b8",30);
    });
    flashToast(healed+" troops healed! 💚");
  }else if(kind==="rage"||kind==="angryRoar"){
    var rageDur=(sp.dur||6)*durMul;
    ringFx(kind==="angryRoar"?"ANGRY ROAR!":"RAGE!",kind==="angryRoar"?"#ffb35c":"#d9b8ff");
    scorchDecal(wx,wz,2.6,kind==="angryRoar"?0x5a2438:0x4a2c8a);
    if(kind==="angryRoar")SFX.angrySfx();else SFX.rageSfx();
    var raged=0;
    troopsIn(radius).forEach(function(tr){
      tr.rageT=Math.max(tr.rageT||0,rageDur);
      if(kind==="angryRoar")tr.angryT=Math.max(tr.angryT||0,rageDur);
      raged++;
      burst(tr.x,1.1+(tr.flyY||0),tr.z,col,10,1.8,3);
      showFloatText(tr.x,2+(tr.flyY||0),tr.z,kind==="angryRoar"?"ROAR!":"RAGE!","#ffd9a0",19);
    });
    flashToast(kind==="angryRoar"?
      "🦁 Angry Roar! "+raged+" troops rage for "+rageDur.toFixed(1)+"s and draw enemy fire!":
      raged+" troops are in RAGE — faster with more damage! 🔥");
  }else if(kind==="freeze"||kind==="iceBlock"||kind==="yellowCard"||kind==="snowGift"){
    var fDur=(sp.dur||3)*durMul, frozenN=0;
    ringFx(kind==="iceBlock"?"ICE BLOCK!":kind==="yellowCard"?"YELLOW CARD!":
      kind==="snowGift"?"SNOW GIFT!":"FROZEN!","#bdf3ff");
    burst(wx,2.2,wz,0xbdf3ff,32,2.4,-0.8,{grav:-1.2,life:1,spread:2.8,size:1.15});
    scorchDecal(wx,wz,radius*0.9,kind==="yellowCard"?0x8a6a00:0x9fd8f2);
    if(kind==="yellowCard")SFX.yellowSfx();
    else if(kind==="snowGift")SFX.snowSfx();
    else if(kind==="iceBlock")SFX.iceBlockSfx();
    else SFX.freeze();
    buildingsIn(radius,false).forEach(function(b){
      if(kind==="iceBlock"||kind==="yellowCard"){
        if(!defStats(b))return;
      }
      b.frozenT=Math.max(b.frozenT||0,fDur);b.defTarget=null;frozenN++;
      var c=buildingCenter(b);burst(c.x,1.8,c.z,0xbdf3ff,10,1.4,2.2);
      if(kind==="snowGift")damageBuilding(b,Math.round(sp.dmg*mul));
      if(kind==="yellowCard")damageBuilding(b,Math.round(60*mul));
    });
    if(kind==="freeze"||kind==="snowGift"){
      guardsIn(radius).forEach(function(g){
        g.frozenT=Math.max(g.frozenT||0,fDur);frozenN++;
        burst(g.x,1.4+(g.flyY||0),g.z,0xbdf3ff,10,1.4,2.2);
        if(kind==="snowGift")damageTroop(g,Math.round(sp.dmg*mul));
      });
    }
    flashToast(kind==="iceBlock"?"🧊 Ice Block! "+frozenN+" defense(s) frozen solid for "+fDur.toFixed(1)+"s!":
      kind==="yellowCard"?"🟨 Yellow Card! "+frozenN+" defense(s) stunned for "+fDur.toFixed(1)+"s!":
      kind==="snowGift"?"🎁 Snow Gift burst! "+frozenN+" frozen and damaged!":
      "❄ Freeze! "+frozenN+" defenses/guards stopped for "+fDur.toFixed(1)+"s!");
  }else if(kind==="jump"){
    var jDur=(sp.dur||8)*durMul;
    battle.jumpZones.push({x:wx,z:wz,r:radius,t:jDur,fxT:0});
    ringFx("JUMP!","#ffd21c");
    SFX.jumpSfx();
    var jumpN=0;
    troopsIn(radius).forEach(function(tr){
      if(tr.flyY)return;
      tr.jumpT=Math.max(tr.jumpT||0,jDur);jumpN++;
    });
    flashToast(jumpN?"🦘 Jump ring! "+jumpN+" ground troops can hop walls for "+jDur.toFixed(1)+"s!":
      "Jump ring placed — ground troops entering it will hop walls for "+jDur.toFixed(1)+"s!");
  }else if(kind==="clone"){
    var cloneDur=(sp.dur||16)*durMul, housingCap=Math.round(15*mul), usedH=0, cloned=0;
    ringFx("CLONE PETALS!","#ffc2da");
    SFX.cloneSfx();
    troopsIn(radius).filter(function(tr){
      return TROOPS[tr.kind]&&TROOPS[tr.kind].housing>0&&!tr.isClone&&!tr.guild;
    }).sort(function(a,b){return TROOPS[b.kind].housing-TROOPS[a.kind].housing;})
    .forEach(function(tr){
      var h=TROOPS[tr.kind].housing;
      if(usedH+h>housingCap)return;
      usedH+=h;
      var ang=cloned*2.4+0.6;
      if(deployTroop(tr.kind,tr.x+Math.cos(ang)*1.15,tr.z+Math.sin(ang)*1.15,true,
          {free:true,clone:true,cloneT:cloneDur,hpFrac:0.65})){
        cloned++;
        burst(tr.x,1.2+(tr.flyY||0),tr.z,0xff8fd0,14,2,3);
        showFloatText(tr.x,2.4+(tr.flyY||0),tr.z,"CLONE","#ffc2da",18);
      }
    });
    flashToast("🌸 Clone Petals! "+cloned+" petal clone(s) fight for "+cloneDur.toFixed(0)+"s!");
  }else if(kind==="invis"){
    var iDur=(sp.dur||3.4)*durMul, veiled=0;
    ringFx("INVISIBLE!","#d9c6ff");
    SFX.invisSfx();
    troopsIn(radius).forEach(function(tr){
      tr.invisibleT=Math.max(tr.invisibleT||0,iDur);veiled++;
      burst(tr.x,1+(tr.flyY||0),tr.z,0xd9c6ff,10,1.6,2.4);
    });
    enemyBuildings.forEach(function(b){
      if(b.defTarget&&b.defTarget.invisibleT>0)b.defTarget=null;});
    (battle.guards||[]).forEach(function(g){
      if(g.target&&g.target.invisibleT>0)g.target=null;});
    flashToast("👻 Invisibility Veil! "+veiled+" troops cannot be targeted for "+iDur.toFixed(1)+"s!");
  }else if(kind==="recall"){
    var recallCap=Math.round(24*mul), recH=0, recalled=0;
    ringFx("RECALL!","#5cf0b8");
    SFX.recallSfx();
    troopsIn(radius).filter(function(tr){
      return TROOPS[tr.kind]&&TROOPS[tr.kind].housing>0&&!tr.isClone&&!tr.guild;
    }).sort(function(a,b){return TROOPS[b.kind].housing-TROOPS[a.kind].housing;})
    .forEach(function(tr){
      var h=TROOPS[tr.kind].housing;
      if(recH+h>recallCap)return;
      recH+=h;recalled++;
      burst(tr.x,1.2+(tr.flyY||0),tr.z,0x5cf0b8,16,2.2,3.4);
      showFloatText(tr.x,2.5+(tr.flyY||0),tr.z,"RECALLED","#5cf0b8",18);
      tr.dead=true;tr.recalled=true;
      if(tr.bar)tr.bar.visible=false;
      if(tr.mesh&&tr.mesh.parent)tr.mesh.parent.remove(tr.mesh);
      battle.deployable[tr.kind]=(battle.deployable[tr.kind]||0)+1;
      S.army[tr.kind]=(S.army[tr.kind]||0)+1;
    });
    flashToast("🚩 Recall Banner! "+recalled+" troop(s) back on your cards at full HP — redeploy them!");
  }else if(kind==="revive"){
    var revCap=Math.round(14*mul), revH=0, revived=0;
    ringFx("REVIVE BLOSSOM!","#ffc2da");
    burst(wx,2.4,wz,0xffc2da,30,2.4,-0.6,{grav:-1.4,life:1,spread:3,size:1.15});
    SFX.reviveSfx();
    (battle.fallen||[]).filter(function(f){
      return !f.revived&&Math.hypot(f.x-wx,f.z-wz)<=radius;
    }).sort(function(a,b){return TROOPS[b.kind].housing-TROOPS[a.kind].housing;})
    .forEach(function(f){
      var h=TROOPS[f.kind].housing;
      if(revH+h>revCap)return;
      if(deployTroop(f.kind,f.x,f.z,true,{free:true,revived:true,hpFrac:0.35})){
        f.revived=true;revH+=h;revived++;
        burst(f.x,1.2,f.z,0xff9eb8,16,2,3.2);
        showFloatText(f.x,2.5,f.z,"REVIVED!","#ffc2da",19);
      }
    });
    flashToast("🌸 Revive Blossom! "+revived+" fallen troop(s) bloom back at 35% HP!");
  }else if(kind==="heroic"){
    ringFx("HEROIC SURGE!","#ffe97a");
    lightBeam(wx,wz,0xffd21c);
    SFX.heroicSfx();
    var queenAlive=battle.troops.some(function(tr){return isHeroKind(tr.kind)&&!tr.dead;});
    var heroesHealed=0;
    troopsIn(radius).forEach(function(tr){
      if(isHeroKind(tr.kind)){
        tr.hp=Math.min(tr.maxHp,tr.hp+tr.maxHp*Math.min(0.55,0.35*mul));
        tr.rageT=Math.max(tr.rageT||0,4*durMul);
        heroesHealed++;
        burst(tr.x,1.5,tr.z,0xffd21c,20,2.4,3.6);
        showFloatText(tr.x,2.8,tr.z,"HEROIC!","#ffe97a",22);
      }
    });
    var anyUsed=battle.heroAbilityUsed&&HERO_ORDER.some(function(k){
      return battle.heroAbilityUsed[k]&&battle.troops.some(function(tr){
        return tr.kind===k&&!tr.dead;});});
    if(queenAlive&&anyUsed){
      HERO_ORDER.forEach(function(k){battle.heroAbilityUsed[k]=false;});
      battle.heroAbility=false;
      refreshHeroAbilityBar();
      flashToast("👑 Heroic Surge! Heroes healed and ALL hero abilities are READY AGAIN!");
    }else if(queenAlive){
      flashToast("👑 Heroic Surge! "+heroesHealed+" hero(es) healed and raging — abilities were already ready.");
    }else{
      flashToast("👑 Heroic Surge found no living hero in the ring.");
    }
  }else if(kind==="totem"){
    var totemDur=(sp.dur||15)*durMul;
    ringFx("TOTEM STONE!","#ffb35c");
    dustBurst(wx,wz,16,true);
    shake=Math.max(shake,0.35);
    SFX.totemSpell();
    var totemOk=deployTroop("totemStone",wx,wz,true,
      {free:true,hpMul:mul,totemT:totemDur});
    flashToast(totemOk?
      "🗿 Totem Stone dropped! Defenses and guards will shoot it instead of your troops.":
      "🗿 The Totem Stone crumbled on landing — no free ground there.");
  }else if(kind==="poison"){
    var pDur=(sp.dur||7)*durMul, pDps=Math.round((sp.dps||55)*mul);
    battle.poisonZones=battle.poisonZones||[];
    battle.poisonZones.push({x:wx,z:wz,r:radius,t:pDur,dps:pDps,fxT:0,tick:0});
    ringFx("POISON MIST!","#5cf0b8");
    burst(wx,1.6,wz,0x2ee6a8,34,2.6,2.2,{life:1,spread:3});
    SFX.poisonSfx();
    flashToast("☠ Poison Mist! Guards inside take "+pDps+" damage/s and attack slower for "+pDur.toFixed(0)+"s.");
  }else if(kind==="quake"){
    battle.quakeCount=(battle.quakeCount||0)+1;
    var qFactor=1/(1+0.45*(battle.quakeCount-1));
    ringFx("EARTHQUAKE!","#ffb35c");
    dustBurst(wx,wz,26,true);
    scorchDecal(wx,wz,radius*0.9,0x6b4a2f);
    shake=Math.max(shake,0.65);
    SFX.quakeSfx();
    var wallsHit=0,buildHit=0;
    buildingsIn(radius,true).slice().forEach(function(b){
      var c=buildingCenter(b);
      burst(c.x,0.7,c.z,0xc98a5c,12,2.4,3);
      if(b.type==="wall"){wallsHit++;damageBuilding(b,b.maxHp*0.34*mul);}
      else{
        buildHit++;
        var qDmg=Math.min(380*mul,b.maxHp*0.09*mul)*qFactor;
        if(b.type==="core")qDmg*=0.55;
        damageBuilding(b,qDmg);
      }
    });
    flashToast("🌍 Earthquake Shard! "+wallsHit+" wall(s) cracked, "+buildHit+" building(s) shaken!");
  }else if(kind==="haste"){
    var hDur=(sp.dur||6)*durMul, hasted=0;
    ringFx("HASTE WIND!","#7cc6f5");
    SFX.hasteSfx();
    troopsIn(radius).forEach(function(tr){
      tr.speedT=Math.max(tr.speedT||0,hDur);hasted++;
      burst(tr.x,0.9+(tr.flyY||0),tr.z,0x7cc6f5,9,2,2.2);
      showFloatText(tr.x,2+(tr.flyY||0),tr.z,"HASTE!","#bdf3ff",18);
    });
    flashToast("💨 Haste Wind! "+hasted+" troops sprint for "+hDur.toFixed(1)+"s!");
  }else if(kind==="skeletonCall"||kind==="batSwarm"||kind==="frostmiteBag"){
    var summonKind=kind==="skeletonCall"?"skeleton":kind==="batSwarm"?"bat":"frostMite";
    var summonN=kind==="skeletonCall"?7+(lv-1):kind==="batSwarm"?6+(lv-1):4+Math.floor((lv-1)/2);
    var summonCap=kind==="skeletonCall"?22:kind==="batSwarm"?18:12;
    ringFx(kind==="skeletonCall"?"RISE!":kind==="batSwarm"?"BAT SWARM!":"FROSTMITES!",
      kind==="batSwarm"?"#d9b8ff":"#eaffff");
    if(kind==="batSwarm")SFX.batSfx();
    else if(kind==="frostmiteBag")SFX.snowSfx();
    else SFX.skeleton();
    var summoned=0;
    for(var si=0;si<summonN;si++){
      var sang=si/Math.max(1,summonN)*Math.PI*2;
      if(spawnHelper(summonKind,wx+Math.cos(sang)*1.2,wz+Math.sin(sang)*1.2,summonCap))summoned++;
    }
    flashToast(kind==="skeletonCall"?"💀 Skeleton Call! "+summoned+" skeletons rise inside the village!":
      kind==="batSwarm"?"🦇 Bat Swarm! "+summoned+" crystal bats take flight!":
      "❄ Frostmite Bag! "+summoned+" Frost Mites shake loose and chill defenses!");
  }else if(kind==="overgrowth"){
    var oDur=(sp.dur||6.5)*durMul, grown=0;
    ringFx("OVERGROWTH!","#5cf0b8");
    burst(wx,1.2,wz,0x37b58a,36,2.8,3.4);
    SFX.overgrowthSfx();
    defensesIn(radius).forEach(function(b){
      b.overgrowthT=Math.max(b.overgrowthT||0,oDur);b.defTarget=null;grown++;
      var c=buildingCenter(b);
      burst(c.x,1.6,c.z,0x2ee6a8,14,1.8,2.6);
      showFloatText(c.x,3,c.z,"VINES!","#5cf0b8",18);
    });
    flashToast("🌿 Overgrowth Vines! "+grown+" defense(s) swallowed for "+oDur.toFixed(1)+"s!");
  }else if(kind==="birthdayBoom"){
    var boomDmg=Math.round(sp.dmg*mul);
    ringFx("BIRTHDAY BOOM!","#ff8fd0");
    burst(wx,1.6,wz,0xff4fa3,34,3.8,5);
    burst(wx,1.2,wz,0xffd21c,26,3.2,4.4);
    burst(wx,2,wz,0x2ee6a8,22,2.8,4);
    burst(wx,1,wz,0x7cc6f5,22,3,3.8);
    dustBurst(wx,wz,18,true);
    scorchDecal(wx,wz,radius*0.95,0x5a2438);
    flashAt(wx,1.8,wz,0xffffff,7,0.4);
    shake=Math.max(shake,0.6);
    SFX.birthdaySfx();
    buildingsIn(radius,true).slice().forEach(function(b){damageBuilding(b,boomDmg);});
    guardsIn(radius).slice().forEach(function(g){damageTroop(g,boomDmg);});
    flashToast("🎂 BIRTHDAY BOOM! "+boomDmg+" damage and confetti everywhere!");
  }
  autoSelectNext();
  renderDeployBar(kind);saveGame();
  return true;
}
function castLightning(wx,wz){return castSpell("bolt",wx,wz);}
function refreshHeroAbilityBar(){
  var bar=$("heroAbilityBar");if(!bar)return;
  var inBattle=!!(battle&&mode==="attack"&&!battle.over&&
    !(battle.meta&&battle.meta.kind==="defenseTest"));
  HERO_ORDER.forEach(function(kind){
    var btn=kind==="hero"?$("heroAbilityBtn"):
      bar.querySelector('[data-hero-ability="'+kind+'"]');
    if(!btn){
      btn=document.createElement("button");
      btn.className="heroAbilityBtn2";
      btn.setAttribute("data-hero-ability",kind);
      btn.addEventListener("click",function(){heroAbility(kind);});
      bar.appendChild(btn);
    }
    var alive=inBattle&&battle.troops.some(function(t){
      return t.kind===kind&&!t.dead&&!t.isClone;});
    var used=!!(battle&&battle.heroAbilityUsed&&battle.heroAbilityUsed[kind]);
    btn.style.display=alive?"block":"none";
    btn.className=(kind==="hero"?"":"heroAbilityBtn2 ")+(used?"used":"ready");
    btn.textContent=HEROES[kind].abilityIcon+" "+HEROES[kind].ability.toUpperCase()+
      (used?" USED":"");
    btn.style.borderColor=HEROES[kind].color;
  });
  var eb=$("emoteBtn");
  if(eb){
    var em=EMOTES[equippedEmote()];
    eb.style.display=inBattle?"block":"none";
    eb.textContent=em.icon+" "+em.name;
  }
}
function abilitySpawn(kind,x,z,n,cap,label){
  var made=0;
  for(var i=0;i<n;i++){
    var ang=i/Math.max(1,n)*Math.PI*2;
    if(spawnHelper(kind,x+Math.cos(ang)*1.3,z+Math.sin(ang)*1.3,cap||16))made++;
  }
  if(made&&label)showFloatText(x,3,z,label,"#ffe97a",21);
  return made;
}
function abilityBounce(hero,dmg,bounces,radius,label){
  var hitB=[],hitG=[],from={x:hero.x,z:hero.z},curDmg=dmg,hits=0;
  for(var i=0;i<bounces;i++){
    var bestB=null,bestG=null,bestD=radius;
    enemyBuildings.forEach(function(b){
      if(b.dead||hitB.indexOf(b)>=0||b.type==="wall"||TYPES[b.type].deco||TYPES[b.type].trap)return;
      var c=buildingCenter(b),d=Math.hypot(c.x-from.x,c.z-from.z);
      if(d<bestD){bestD=d;bestB=b;bestG=null;}
    });
    (battle.guards||[]).forEach(function(g){
      if(g.dead||hitG.indexOf(g)>=0)return;
      var d=Math.hypot(g.x-from.x,g.z-from.z);
      if(d<bestD){bestD=d;bestG=g;bestB=null;}
    });
    if(!bestB&&!bestG)break;
    var tx=bestB?buildingCenter(bestB).x:bestG.x;
    var tz=bestB?buildingCenter(bestB).z:bestG.z;
    makeBeam(new THREE.Vector3(from.x,1.6+(hero.flyY||0),from.z),
      new THREE.Vector3(tx,1.3,tz),0xffd21c);
    burst(tx,1.3,tz,0xffd21c,14,2.6,3.2);
    shockRing(tx,tz,0xffd21c,1.7);
    if(bestB){hitB.push(bestB);damageBuilding(bestB,curDmg);}
    else{hitG.push(bestG);damageTroop(bestG,curDmg);}
    from={x:tx,z:tz};curDmg*=0.82;hits++;
  }
  if(hits&&label)showFloatText(hero.x,3.2+(hero.flyY||0),hero.z,label,"#ffe97a",22);
  return hits;
}
function applyEquipmentAbilityFx(hero){
  var kind=hero.kind;
  equippedIds(kind).forEach(function(id){
    var e=EQUIPMENT[id];
    if(e.type!=="ability"||!e.fx)return;
    var sc=equipScale(id), x=hero.x, z=hero.z;
    showFloatText(x,3.4+(hero.flyY||0),z,e.name.toUpperCase()+"!","#d9b8ff",19);
    if(e.fx==="spawnArchers")abilitySpawn("archer",x,z,4,"PETAL PUPPET!");
    else if(e.fx==="spawnHealer")abilitySpawn("healer",x,z,1,4,"HEALER PUPPET!");
    else if(e.fx==="spawnSwordsmen")abilitySpawn("swordsman",x,z,6,24,"SNAKE BRACELET!");
    else if(e.fx==="spawnImps")abilitySpawn("darkImp",x,z,4,18,"HENCHMEN!");
    else if(e.fx==="spawnKnights")abilitySpawn("knight",x,z,4,18,"HEROIC TORCH!");
    else if(e.fx==="spawnHoppers")abilitySpawn("hopper",x,z,3,12,"HOPPER PUPPET!");
    else if(e.fx==="invisAllies"){
      battle.troops.forEach(function(tr){
        if(!tr.dead&&Math.hypot(tr.x-x,tr.z-z)<=4.2){
          tr.invisibleT=Math.max(tr.invisibleT||0,3.2*sc);
          burst(tr.x,1+(tr.flyY||0),tr.z,0xd9c6ff,8,1.6,2.2);
        }});
      shockRing(x,z,0xd9c6ff,4.2);
    }
    else if(e.fx==="giantArrow"){
      var dirx=Math.sin(hero.yaw),dirz=Math.cos(hero.yaw),hitN=0;
      enemyBuildings.slice().forEach(function(b){
        if(b.dead||TYPES[b.type].deco||TYPES[b.type].trap)return;
        var c=buildingCenter(b);
        var along=(c.x-x)*dirx+(c.z-z)*dirz;
        var side=Math.abs((c.x-x)*dirz-(c.z-z)*dirx);
        if(along>0&&along<11&&side<1.5){damageBuilding(b,520*sc);hitN++;
          burst(c.x,1.4,c.z,0xff8fd0,14,2.6,3.2);}
      });
      makeBeam(new THREE.Vector3(x,1.6,z),
        new THREE.Vector3(x+dirx*11,1.4,z+dirz*11),0xff8fd0);
      flashToast("🏹 Giant Petal Arrow pierced "+hitN+" building(s)!");
    }
    else if(e.fx==="mirrorTwin"){
      var cloneOk=deployTroop("hero",x+1.4,z+1.4,true,
        {free:true,clone:true,cloneT:20,hpFrac:0.5});
      if(cloneOk){
        var clone=battle.troops[battle.troops.length-1];
        clone.dmgMul=0.5;clone.isClone=true;
        showFloatText(x,3.4,z,"MIRROR TWIN!","#ffc2da",23);
      }
    }
    else if(e.fx==="rageHeal"){
      hero.hp=Math.min(hero.maxHp,hero.hp+hero.maxHp*0.25*sc);
      hero.rageT=Math.max(hero.rageT||0,8*sc);
    }
    else if(e.fx==="earthquake"){
      shake=Math.max(shake,0.7);dustBurst(x,z,28,true);
      shockRing(x,z,0xc98a5c,4.4);SFX.quakeSfx&&SFX.quakeSfx();
      enemyBuildings.slice().forEach(function(b){
        if(b.dead||TYPES[b.type].deco||TYPES[b.type].trap)return;
        var c=buildingCenter(b);
        if(Math.hypot(c.x-x,c.z-z)<=4.4)
          damageBuilding(b,b.type==="wall"?b.maxHp*0.34*sc:Math.min(360*sc,b.maxHp*0.09*sc));
      });
    }
    else if(e.fx==="bounceBall")abilityBounce(hero,420*sc,5,6.5,"SPIKY BALL!");
    else if(e.fx==="orbBurst"){
      enemyBuildings.forEach(function(b){
        if(b.dead||!defStats(b))return;
        var c=buildingCenter(b);
        if(Math.hypot(c.x-x,c.z-z)<=5.2){b.frozenT=Math.max(b.frozenT||0,2.2*sc);
          damageBuilding(b,260*sc);}
      });
      (battle.guards||[]).forEach(function(g){
        if(!g.dead&&Math.hypot(g.x-x,g.z-z)<=5.2){
          g.slowT=Math.max(g.slowT||0,4*sc);g.slowFactor=0.45;damageTroop(g,260*sc);}
      });
      shockRing(x,z,0xb07fe8,5.2);
    }
    else if(e.fx==="meteor"){
      var best=null,bestScore=-1;
      enemyBuildings.forEach(function(b){
        if(b.dead||!defStats(b))return;
        var c=buildingCenter(b),score=defStats(b).dps;
        enemyBuildings.forEach(function(o){
          if(o===b||o.dead||TYPES[o.type].deco||TYPES[o.type].trap)return;
          var oc=buildingCenter(o);
          if(Math.hypot(oc.x-c.x,oc.z-c.z)<=3)score+=60;
        });
        if(score>bestScore){bestScore=score;best=b;}
      });
      if(best){
        var mc=buildingCenter(best);
        burst(mc.x,2.2,mc.z,0xff8a3c,42,4,5);
        flashAt(mc.x,1.8,mc.z,0xffffff,7,0.4);
        shockRing(mc.x,mc.z,0xff8a3c,3.2);scorchDecal(mc.x,mc.z,2.6);
        shake=Math.max(shake,0.6);SFX.boom();
        splashDamageAt(mc.x,mc.z,3.1,680*sc,best);
        showFloatText(mc.x,3.6,mc.z,"METEOR!","#ffb35c",26);
      }
    }
    else if(e.fx==="portal"){
      var near=null,nearD=1e9;
      enemyBuildings.forEach(function(b){
        if(b.dead||!defStats(b))return;
        var c=buildingCenter(b),d=Math.hypot(c.x-x,c.z-z);
        if(d<nearD){nearD=d;near=b;}
      });
      if(near){
        var pc=buildingCenter(near);
        burst(x,1.4+(hero.flyY||0),z,0xb07fe8,24,2.6,3.4);
        hero.x=pc.x+2.6;hero.z=pc.z+2.6;hero.target=null;hero.path=null;
        hero.invisibleT=Math.max(hero.invisibleT||0,2.6*sc);
        burst(hero.x,1.4+(hero.flyY||0),hero.z,0xb07fe8,24,2.6,3.4);
        shockRing(hero.x,hero.z,0xb07fe8,2);
        showFloatText(hero.x,3.4,hero.z,"PORTAL!","#d9b8ff",23);
      }
    }
    else if(e.fx==="shieldAllies"){
      battle.troops.forEach(function(tr){
        if(!tr.dead&&Math.hypot(tr.x-x,tr.z-z)<=4.4){
          tr.shieldT=Math.max(tr.shieldT||0,4.5*sc);
          burst(tr.x,1.2+(tr.flyY||0),tr.z,0xffe97a,9,1.8,2.4);
        }});
      shockRing(x,z,0xffe97a,4.4);
    }
    else if(e.fx==="bigHeal"){
      battle.troops.forEach(function(tr){
        if(!tr.dead&&Math.hypot(tr.x-x,tr.z-z)<=4.4){
          tr.hp=Math.min(tr.maxHp,tr.hp+tr.maxHp*0.32*sc);
          burst(tr.x,1.3+(tr.flyY||0),tr.z,0x5cf0b8,10,1.8,2.6);
        }});
    }
    else if(e.fx==="fireball"){
      var fb=null,fbD=9;
      enemyBuildings.forEach(function(b){
        if(b.dead||!defStats(b))return;
        var c=buildingCenter(b),d=Math.hypot(c.x-x,c.z-z);
        if(d<fbD){fbD=d;fb=b;}
      });
      if(fb){
        var fc=buildingCenter(fb);
        shoot(new THREE.Vector3(x,1.7,z),new THREE.Vector3(fc.x,1.2,fc.z),
          0xff8a3c,0.34,1.2,0.55,function(){
            splashDamageAt(fc.x,fc.z,2.6,560*sc,fb);
            burst(fc.x,1.4,fc.z,0xff8a3c,30,3.6,4.4);
            shockRing(fc.x,fc.z,0xff8a3c,2.8);SFX.boom();
          },null,{trail:0xffb35c,glow:true});
      }
    }
    else if(e.fx==="shieldPlus")abilityBounce(hero,460*sc,3,7,"SHIELD+!");
    else if(e.fx==="chainZap"){
      var defs=enemyBuildings.filter(function(b){
        if(b.dead||!defStats(b))return false;
        var c=buildingCenter(b);return Math.hypot(c.x-x,c.z-z)<=7;
      }).slice(0,5);
      defs.forEach(function(b){
        var c=buildingCenter(b);
        makeBeam(new THREE.Vector3(x,1.5,z),new THREE.Vector3(c.x,1.5,c.z),0x7cc6f5);
        damageBuilding(b,320*sc);
        burst(c.x,1.5,c.z,0xbdf3ff,12,2.4,3);
      });
      if(defs.length)showFloatText(x,3.2,z,"CHAIN ZAP x"+defs.length+"!","#bdf3ff",22);
    }
    else if(e.fx==="freezeBurst")freezeAreaAt(x,z,4.2,2.8*sc,"FROST FLAKE!");
    else if(e.fx==="flameBurst"){
      enemyBuildings.slice().forEach(function(b){
        if(b.dead||TYPES[b.type].deco||TYPES[b.type].trap)return;
        var c=buildingCenter(b);
        if(Math.hypot(c.x-x,c.z-z)<=4.6){
          damageBuilding(b,480*sc);
          burst(c.x,1.3,c.z,0xff8a3c,14,2.8,3.4);
        }});
      (battle.guards||[]).slice().forEach(function(g){
        if(!g.dead&&Math.hypot(g.x-x,g.z-z)<=4.6){
          g.burnT=Math.max(g.burnT||0,4);g.burnDps=Math.max(g.burnDps||0,60*sc);
          damageTroop(g,380*sc);
        }});
      shockRing(x,z,0xff8a3c,4.6);SFX.breath&&SFX.breath();
    }
    else if(e.fx==="revengeBurst"){
      var pct=battle.totalBuildings?battle.destroyed/battle.totalBuildings:0;
      var rdmg=Math.round((300+900*pct)*sc);
      enemyBuildings.slice().forEach(function(b){
        if(b.dead||TYPES[b.type].deco||TYPES[b.type].trap)return;
        var c=buildingCenter(b);
        if(Math.hypot(c.x-x,c.z-z)<=4.4)damageBuilding(b,rdmg);
      });
      showFloatText(x,3.6,z,"REVENGE "+rdmg+"!","#ff8a8a",24);
      shockRing(x,z,0xff2b3a,4.4);
    }
    else if(e.fx==="stunBurst")freezeAreaAt(x,z,5.6,2.4*sc,"STUN BLASTER!");
  });
}
function heroAbility(kind){
  kind=kind||"hero";
  if(!battle||battle.over||!isHeroKind(kind))return;
  if(battle.meta&&battle.meta.kind==="defenseTest")return;
  if(!battle.heroAbilityUsed)battle.heroAbilityUsed={};
  if(battle.heroAbilityUsed[kind])return;
  var hero=battle.troops.filter(function(t){
    return t.kind===kind&&!t.dead&&!t.isClone;})[0];
  if(!hero){
    flashToast((battle.heroLeftBy&&battle.heroLeftBy[kind]>0)?
      "Deploy "+HEROES[kind].name+" first — tap the hero card, then tap outside the red line!":
      HEROES[kind].name+" has fallen — "+HEROES[kind].ability+" is gone for this battle.");
    SFX.error();return;}
  battle.heroAbilityUsed[kind]=true;
  if(kind==="hero")battle.heroAbility=true;
  S.stats.heroUsed++;
  S.stats.heroAbilitiesUsed=(S.stats.heroAbilitiesUsed||0)+1;
  var x=hero.x,z=hero.z,lv=heroLevelOf(kind),mul=1+0.14*(lv-1);
  var col=parseInt(HEROES[kind].color.slice(1),16);
  shockRing(x,z,col,4.2);shockRing(x,z,0xffffff,3);
  lightBeam(x,z,col);
  burst(x,1.6+(hero.flyY||0),z,col,34,3.6,5);
  showFloatText(x,3+(hero.flyY||0),z,HEROES[kind].ability.toUpperCase()+"!",
    HEROES[kind].color,26);
  shake=Math.max(shake,0.4);SFX.hero();heroAbilityVoice(kind);
  if(kind==="hero"){
    SFX.lightning();
    var novaLv=S.heroAbilityLv||1;
    var novaDmg=Math.round(360*(1+0.22*(novaLv-1))*mul);
    hero.hp=Math.min(hero.maxHp,hero.hp+hero.maxHp*(0.42+0.04*(novaLv-1)));
    battle.troops.forEach(function(tr){
      if(!tr.dead&&Math.hypot(tr.x-x,tr.z-z)<=4){
        tr.hp=Math.min(tr.maxHp,tr.hp+tr.maxHp*(0.25+0.04*(novaLv-1)));
        showFloatText(tr.x,2+(tr.flyY||0),tr.z,"+","#5cf0b8",28);
      }});
    enemyBuildings.slice().forEach(function(b){
      if(b.dead||TYPES[b.type].deco||TYPES[b.type].trap)return;
      var c=buildingCenter(b);
      if(Math.hypot(c.x-x,c.z-z)<=4.2)damageBuilding(b,novaDmg);
    });
    (battle.guards||[]).slice().forEach(function(g){
      if(!g.dead&&Math.hypot(g.x-x,g.z-z)<=4.2)damageTroop(g,novaDmg);
    });
    flashToast("✦ CRYSTAL NOVA Lv "+novaLv+"! Queen and allies healed + "+novaDmg+" damage to enemies!");
  }else if(kind==="king"){
    SFX.deployGolem();
    hero.hp=Math.min(hero.maxHp,hero.hp+hero.maxHp*0.38*mul);
    hero.rageT=Math.max(hero.rageT||0,7);
    hero.speedT=Math.max(hero.speedT||0,5);
    var swords=abilitySpawn("swordsman",x,z,5,24,"IRON RAGE!");
    enemyBuildings.slice().forEach(function(b){
      if(b.dead||TYPES[b.type].deco||TYPES[b.type].trap)return;
      var c=buildingCenter(b);
      if(Math.hypot(c.x-x,c.z-z)<=3)damageBuilding(b,Math.round(300*mul));
    });
    flashToast("♛ IRON RAGE! King healed, raging fast, "+swords+" Petal Swordsmen summoned!");
  }else if(kind==="prince"){
    SFX.bolt();
    var orbDmg=Math.round(340*mul);
    enemyBuildings.forEach(function(b){
      if(b.dead||!defStats(b))return;
      var c=buildingCenter(b);
      if(Math.hypot(c.x-x,c.z-z)<=4.6){
        b.frozenT=Math.max(b.frozenT||0,1.6);damageBuilding(b,orbDmg);
        burst(c.x,1.6,c.z,0xb07fe8,12,2.4,3);
      }});
    (battle.guards||[]).forEach(function(g){
      if(!g.dead&&Math.hypot(g.x-x,g.z-z)<=4.6){
        g.slowT=Math.max(g.slowT||0,4);g.slowFactor=0.45;damageTroop(g,orbDmg);
      }});
    shockRing(x,z,0xb07fe8,4.6);
    flashToast("● DARK ORB! Defenses chilled and guards slowed for "+orbDmg+" damage!");
  }else if(kind==="warden"){
    SFX.healSfx();
    var healed=0;
    battle.troops.forEach(function(tr){
      if(!tr.dead&&Math.hypot(tr.x-x,tr.z-z)<=4.4){
        tr.hp=Math.min(tr.maxHp,tr.hp+tr.maxHp*0.34*mul);
        tr.rageT=Math.max(tr.rageT||0,5);
        healed++;
        burst(tr.x,1.3+(tr.flyY||0),tr.z,0xffc2da,12,2,3);
        showFloatText(tr.x,2.4+(tr.flyY||0),tr.z,"BLOOM +","#5cf0b8",20);
      }});
    shockRing(x,z,0xff8fd0,4.4);
    flashToast("🌸 SAKURA BLOOM! "+healed+" allies healed and raging!");
  }else if(kind==="champion"){
    SFX.arrow();
    var hits=abilityBounce(hero,Math.round(520*mul),5,8,"SEEKING SHIELD!");
    hero.rageT=Math.max(hero.rageT||0,4);
    flashToast("🛡 SEEKING SHIELD bounced through "+hits+" target(s)!");
  }else if(kind==="duke"){
    SFX.breath();SFX.storm&&SFX.storm();
    hero.hp=Math.min(hero.maxHp,hero.hp+hero.maxHp*0.2*mul);
    freezeAreaAt(x,z,4.8,2.2,"TEMPEST ROAR!");
    enemyBuildings.slice().forEach(function(b){
      if(b.dead||TYPES[b.type].deco||TYPES[b.type].trap)return;
      var c=buildingCenter(b);
      if(Math.hypot(c.x-x,c.z-z)<=4.8)damageBuilding(b,Math.round(420*mul));
    });
    (battle.guards||[]).slice().forEach(function(g){
      if(!g.dead&&Math.hypot(g.x-x,g.z-z)<=4.8)damageTroop(g,Math.round(420*mul));
    });
    flashToast("🐉 TEMPEST ROAR! Defenses and guards stunned + heavy storm damage!");
  }
  applyEquipmentAbilityFx(hero);
  refreshHeroAbilityBar();
  saveGame();checkAchievements();
}
$("heroAbilityBtn").addEventListener("click",function(){heroAbility("hero");});
function troopBarY(tr){
  if(["dragon","stormDragon","dragonRider","lavaHound","iceHound","superDragon","infernoDragon"].indexOf(tr.kind)>=0)return 6.05;
  if(tr.flyY)return tr.flyY+1.55;
  if(isHeroKind(tr.kind))return tr.kind==="duke"?6.05:2.3;
  if(tr.isPet)return tr.flyY?tr.flyY+1.3:1.55;
  if(isSiegeKind(tr.kind))return tr.flyY?tr.flyY+2.1:3.1;
  if(["golem","ram","giant","paladin","yeti","titan","rootRider","frostGolem","furnace","superGiant","superYeti","bigSkeleton"].indexOf(tr.kind)>=0)return 2.6;
  if(tr.kind==="frostMite"||tr.kind==="fireMite")return 1.25;
  if(tr.kind==="totemStone")return 3.15;
  return 1.95;
}

