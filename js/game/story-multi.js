/* Aoi Kingdom — Story Campaign map, layout slots, edit tools,
   matchmaking-feel (simulated, honestly labelled), defense tips.
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ================= STORY CAMPAIGN (30 levels, 3 chapters) ================= */
var STORY_CHAPTERS=[
 {name:"Chapter 1 · Sakura Fields",icon:"🌸",color:"#ff8fd0",
  intro:"The Shadow Imps stole the Sakura Crystal and scattered across the pink fields. Win back village by village — learn to funnel your troops, break walls and drop spells at the right moment.",
  outro:"The fields bloom again! But deep below, crystal caves echo with imp drums..."},
 {name:"Chapter 2 · Crystal Caves",icon:"💎",color:"#19d3c5",
  intro:"Underground, the imps guard the Crystal Heart with Frost Towers, Sky Mines and hidden traps. Air troops, Healers and Jump spells will carry you through the dark.",
  outro:"The Crystal Heart pulses once more. Above the clouds, storm banners rise over the peaks..."},
 {name:"Chapter 3 · Storm Peaks",icon:"⛈",color:"#c39aff",
  intro:"The Shadow King waits on the Storm Peaks with Inferno Crystals, Sky Eagles and a Monolith. Bring heroes, Guild troops, a siege machine and your best plan. This is the final climb.",
  outro:"👑 The Shadow King falls! The Aoi Sky Throne is yours — you rule the kingdom!"}
];
/* name, objective (teaches a mechanic), recommended Core */
var STORY_LEVELS=[
 ["Imp Hut","Deploy outside the red line and march to the Core.",1],
 ["Imp Garden","Funnel: clear corner buildings first so troops walk inward.",1],
 ["Stone Cave","Wall Sappers blast walls open — one sapper, one gate.",2],
 ["Thorn Fortress","Loot Runners sprint to storages for double damage.",2],
 ["Dark Palace","Save a Bolt spell for clustered defenses.",2],
 ["Petal Ambush","Guard troops defend — bring Archers behind a Knight tank.",2],
 ["Sakura Crossroads","Attack from ONE corner so your army stays together.",3],
 ["Imp War Camp","The Dragon flies over walls — but Sky Cannons hunt her.",3],
 ["Thorn Bastion","A Healer behind Giants keeps the push alive.",3],
 ["Fields Gatekeeper","Chapter boss: mixed army + Queen + spell timing.",3],
 ["Crystal Gate","Frost Towers slow you — Freeze them or spread out.",3],
 ["Sakura War Camp","Balloons hunt defenses; Sky Mines hunt Balloons.",4],
 ["Thunder Bastion","Jump spell sends ground troops over inner walls.",4],
 ["Frost Crown Keep","Wind Fans push flyers — attack with the wind, not against it.",4],
 ["Poison Garden","Poison Mist melts guard troops and slow towers.",4],
 ["Echoing Deep","Hidden Spikes punish swarms — send a tank first.",5],
 ["Gem Vault Run","Storages are spread out — split a small loot squad off.",5],
 ["Cave of Bells","Skeleton Bells raise defenders — splash damage clears them.",5],
 ["Crystal Crossfire","Twin Archers + Ricochet: do not clump your army.",5],
 ["Heart Guardian","Chapter boss: full army, heroes and two spells.",5],
 ["Storm Stair","Inferno beam melts tanks — Freeze it or swarm it.",6],
 ["Sky Eagle Nest","The Eagle wakes after damage — rush it or Freeze the volley.",6],
 ["Monolith Ridge","Monolith deals % HP damage — many small troops beat one giant.",6],
 ["Flame Spitter Pass","Flame cones burn lines — attack from two sides.",6],
 ["Revenge Summit","Revenge Tower grows stronger after losses — end it fast.",7],
 ["Firecracker Crown","Rocket volleys splash — keep Healers back.",7],
 ["Storm Wizard Court","Chain lightning loves groups — spread your deploy.",7],
 ["Twin Vaults of Storm","Two vaults, two pushes: split heroes left and right.",7],
 ["Shadow King's Court","Guild troops + siege machine open the final ring.",8],
 ["Aoi Sky Throne","Final battle: everything you learned. Take the throne!",8]
];
function storyChapterOf(i){return Math.floor(i/10);}
function storyCfg(i){
  var baseIdx=i<10?i:(i<20?7+Math.floor((i-10)/2):10+Math.floor((i-20)/2));
  var base=campaignCfg(Math.min(14,baseIdx));
  var extra=Math.max(0,i-14);
  var lv=STORY_LEVELS[i];
  return Object.assign({},base,{
    name:lv[0],diff:"STORY "+(i+1)+"/30",
    objective:lv[1],recCore:lv[2],
    lootGold:base.lootGold+extra*520,lootElixir:base.lootElixir+extra*520,
    lootDark:(base.lootDark||0)+extra*26,
    hpMul:base.hpMul+extra*0.045,
    defLvl:Math.min(5,base.defLvl+Math.floor(extra/5)),
    wallLvl:Math.min(5,base.wallLvl+Math.floor(extra/6)),
    coreLvl:Math.min(8,Math.max(base.coreLvl,lv[2])),
    defenses:Math.min(14,base.defenses+Math.floor(extra/3)),
    defList:i>=10?campaignLateDef(10+(i%5)):base.defList,
    traps:base.traps+Math.floor(extra/2),
    guards:base.guards+Math.floor(extra/3),
    captain:i>=7,seed:i*3+1,
    /* early chapters gentler than raw campaign curve: rec Core must be able to win */
    hpMul:i<10?0.82+i*0.04:(base.hpMul+extra*0.02),
    defLvl:i<10?1+Math.floor(i/4):Math.min(5,base.defLvl+Math.floor(extra/7)),
    defenses:i<10?4+i-(i===9?2:0):Math.min(14,base.defenses+Math.floor(extra/4)),
    guards:i<10?2+Math.floor(i/2):base.guards+Math.floor(extra/5),
    traps:i<10?2+i:base.traps+Math.floor(extra/2),
    coreLvl:i<10?Math.min(lv[2]+1,base.coreLvl):Math.min(8,Math.max(base.coreLvl,lv[2])),
    blurb:lv[1]+" Recommended Core Lv "+lv[2]+"."
  });
}
function storyUnlocked(i){return i===0||(S.campaignStars[i-1]||0)>=1;}
function storyStarsTotal(){var n=0;for(var i=0;i<30;i++)n+=S.campaignStars[i]||0;return n;}
function openStoryMap(){
  var html="<h2>🗺 Story Campaign</h2><p class='sub'>30 villages · 3 chapters · "+
    storyStarsTotal()+"/90 stars. First win pays full loot; replays pay 10% practice loot. "+
    "Each level teaches one battle skill.</p>";
  STORY_CHAPTERS.forEach(function(ch,ci){
    var chStars=0;for(var j=ci*10;j<ci*10+10;j++)chStars+=S.campaignStars[j]||0;
    html+="<h2 style='font-size:17px;text-align:left;color:"+ch.color+"'>"+ch.icon+" "+ch.name+
      " <small style='color:#ffd21c'>★ "+chStars+"/30</small></h2>"+
      "<p class='sub' style='text-align:left'>"+ch.intro+"</p>";
    if(chStars>=10)html+="<p class='sub' style='text-align:left'>✔ "+ch.outro+"</p>";
    for(var k=0;k<10;k++){
      var i=ci*10+k,cfg=storyCfg(i),st=S.campaignStars[i]||0,un=storyUnlocked(i);
      var claimed=S.storyLoot&&S.storyLoot[i];
      var stars=[0,1,2].map(function(x){
        return '<span style="color:'+(x<st?"#ffd21c":"#5c4a86")+'">★</span>';}).join("");
      html+='<div class="campRow'+(un?"":" locked")+'"><div class="info"><b>'+(i+1)+". "+cfg.name+"</b> "+stars+
        "<small>"+cfg.objective+"<br>Rec. Core Lv "+cfg.recCore+" · "+cfg.defenses+" defenses · "+
        cfg.guards+" guards"+(cfg.captain?" + Captain":"")+" · Loot "+fmt(cfg.lootGold)+" gold"+
        (claimed?" (claimed — replay 10%)":"")+(un?"":" · 🔒 win level "+i+" first")+"</small></div>"+
        '<button class="raidBtn" data-story="'+i+'" '+(un?"":"disabled")+">RAID</button></div>";
    }
  });
  html+='<button class="ghostBtn" id="storyBack">Back to Attack</button>';
  showModal(html);
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-story]"),function(btn){
    btn.addEventListener("click",function(){startStory(parseInt(btn.getAttribute("data-story"),10));});
  });
  $("storyBack").addEventListener("click",openEnemySelect);
  SFX.tap();
}
function startStory(i){
  enemyIdx=i;
  var cfg=storyCfg(i);
  if(S.storyLoot&&S.storyLoot[i]){
    cfg.lootGold=Math.round(cfg.lootGold*0.1);cfg.lootElixir=Math.round(cfg.lootElixir*0.1);
    cfg.lootDark=Math.round((cfg.lootDark||0)*0.1);
  }
  buildEnemyCfg(cfg);
  beginBattle({kind:"campaign",idx:i,story:true});
}
/* called from battle end: mark story loot claimed on first win */
function onStoryBattleEnd(idx,stars){
  if(stars>0){
    if(!S.storyLoot)S.storyLoot={};
    S.storyLoot[idx]=1;
  }
}

/* ================= LAYOUT SLOTS + EDIT TOOLS ================= */
var editTool="move"; /* move | erase */
var scoutView=true;
function layoutSlotUnlocked(n){return n===0||(n===1&&coreLevel()>=2)||(n===2&&coreLevel()>=4);}
function snapshotLayout(){
  return {buildings:S.buildings.map(serializeBuilding),
    inventory:JSON.parse(JSON.stringify(S.inventory||[])),savedAt:Date.now()};
}
function saveLayoutSlot(n){
  if(!layoutSlotUnlocked(n)){flashToast("🔒 Layout slot "+(n+1)+" unlocks at Core Lv "+(n===1?2:4)+".");SFX.error();return false;}
  if(!S.layoutSlots)S.layoutSlots=[null,null,null];
  S.layoutSlots[n]=snapshotLayout();
  saveGame();SFX.place();
  flashToast("Layout "+(n+1)+" saved! ✔");
  renderEditTools();
  return true;
}
function loadLayoutSlot(n){
  if(!layoutSlotUnlocked(n)){flashToast("🔒 Layout slot "+(n+1)+" unlocks at Core Lv "+(n===1?2:4)+".");SFX.error();return false;}
  var slot=S.layoutSlots&&S.layoutSlots[n];
  if(!slot){flashToast("Layout "+(n+1)+" is empty — tap Save "+(n+1)+" first.");SFX.error();return false;}
  /* keep buildings under construction where they are (builder is working) */
  var busy=S.buildings.filter(function(b){return b.upgrading||b.clearing;});
  var busyKeys={};busy.forEach(function(b){busyKeys[b.type+"@"+b.x+","+b.z]=1;});
  var placed=[],occupied={};
  busy.forEach(function(b){var t=TYPES[b.type];
    for(var x=b.x;x<b.x+t.w;x++)for(var z=b.z;z<b.z+t.h;z++)occupied[x+","+z]=1;});
  var tray=[];
  (slot.buildings||[]).forEach(function(sb){
    if(!TYPES[sb.type])return;
    if(busyKeys[sb.type+"@"+sb.x+","+sb.z])return; /* already kept */
    var t=TYPES[sb.type],ok=true;
    for(var x=sb.x;x<sb.x+t.w&&ok;x++)for(var z=sb.z;z<sb.z+t.h&&ok;z++)
      if(occupied[x+","+z]||x<0||z<0||x>=GRID||z>=GRID)ok=false;
    if(!ok){tray.push({type:sb.type,level:sb.level,stored:sb.stored||0,mode:sb.mode});return;}
    for(var x2=sb.x;x2<sb.x+t.w;x2++)for(var z2=sb.z;z2<sb.z+t.h;z2++)occupied[x2+","+z2]=1;
    var b=mkBuilding(sb.type,sb.x,sb.z,sb.level);
    if(DEF_MODES[sb.type]&&DEF_MODES[sb.type].list.indexOf(sb.mode)>=0)b.mode=sb.mode;
    b.stored=sb.stored||0;
    placed.push(b);
  });
  S.buildings=busy.concat(placed);
  S.inventory=tray.concat(JSON.parse(JSON.stringify(slot.inventory||[])));
  S.activeLayout=n;
  selectedRow=null;clearRowHighlight();closeInfo();
  buildWorld();afterLayoutChange([]);renderTray();renderEditTools();
  saveGame();SFX.place();
  flashToast("Layout "+(n+1)+" activated! ✔"+(tray.length?" ("+tray.length+" item(s) went to tray — spot was busy.)":""));
  return true;
}
function eraseBuildingAt(b){
  if(!b||isObstacle(b)){flashToast("Trees, rocks, pond and hills stay — clear them with a builder.");SFX.error();return false;}
  if(b.upgrading||b.clearing){flashToast("A builder is working here — it cannot move to the tray yet.");SFX.error();return false;}
  S.buildings=S.buildings.filter(function(x){return x.id!==b.id;});
  S.inventory.push({type:b.type,level:b.level,stored:Math.floor(b.stored||0),
    mode:DEF_MODES[b.type]?defMode(b):undefined});
  if(selectedRow)selectedRow=selectedRow.filter(function(id){return id!==b.id;});
  buildWorld();afterLayoutChange([]);renderTray();
  SFX.place();
  flashToast(TYPES[b.type].name+" → tray. Tap tray to place it anywhere.");
  return true;
}
function renderEditTools(){
  var host=document.getElementById("editTools");
  if(!host)return;
  var html="";
  for(var n=0;n<3;n++){
    var un=layoutSlotUnlocked(n),has=S.layoutSlots&&S.layoutSlots[n];
    html+='<span class="slotGrp"><b>L'+(n+1)+(S.activeLayout===n?" ●":"")+'</b>'+
      '<button data-slot-save="'+n+'" '+(un?"":"disabled")+'>Save</button>'+
      '<button data-slot-load="'+n+'" '+(un&&has?"":"disabled")+'>'+(un?(has?"Use":"Empty"):"🔒 Core "+(n===1?2:4))+'</button></span>';
  }
  html+='<button id="editEraseBtn" class="'+(editTool==="erase"?"sel":"")+'">🧹 Erase '+(editTool==="erase"?"ON":"")+'</button>';
  html+='<button id="editScoutBtn" class="'+(scoutView?"sel":"")+'">👁 Scout '+(scoutView?"ON":"OFF")+'</button>';
  html+='<span class="editHint">Drag ANY building (camps, Hero Hall, Pet House too) · select wall in tray then drag = paint walls</span>';
  host.innerHTML=html;
  Array.prototype.forEach.call(host.querySelectorAll("[data-slot-save]"),function(btn){
    btn.addEventListener("click",function(){saveLayoutSlot(parseInt(btn.getAttribute("data-slot-save"),10));});
  });
  Array.prototype.forEach.call(host.querySelectorAll("[data-slot-load]"),function(btn){
    btn.addEventListener("click",function(){loadLayoutSlot(parseInt(btn.getAttribute("data-slot-load"),10));});
  });
  $("editEraseBtn").addEventListener("click",function(){
    editTool=editTool==="erase"?"move":"erase";
    flashToast(editTool==="erase"?"ERASE: tap or drag over buildings/walls to send them to the tray.":
      "MOVE: drag any building to a new spot.");
    renderEditTools();SFX.tap();
  });
  $("editScoutBtn").addEventListener("click",function(){
    scoutView=!scoutView;rebuildCoverage();renderEditTools();SFX.tap();
  });
}

/* ================= DEFENSE TIPS ================= */
function defenseTips(){
  var tips=[],defs=S.buildings.filter(function(b){return !!defStats(b);});
  var storages=S.buildings.filter(function(b){
    return ["core","goldStore","elixirStore","crystalVault","darkVault"].indexOf(b.type)>=0;});
  storages.forEach(function(b){
    var c=buildingCenter(b),cover=0;
    defs.forEach(function(d){if(d===b)return;var dc=buildingCenter(d);
      if(Math.hypot(dc.x-c.x,dc.z-c.z)<=defStats(d).range)cover++;});
    if(cover===0)tips.push("⚠ "+TYPES[b.type].name+" has NO defense cover — move a tower near it.");
    else if(cover===1)tips.push(TYPES[b.type].name+" is covered by only 1 defense — 2+ is safer.");
  });
  var air=S.buildings.filter(function(b){
    var ds=defStats(b);return ds&&!ds.groundOnly;}).length;
  if(air<2)tips.push("⚠ Only "+air+" anti-air defense(s) — Dragons will fly free. Add Sky Cannon / Crystal Tower.");
  var splash=S.buildings.filter(function(b){
    return ["mortar","petalTower","boomTower","flameSpitter","spikyTower"].indexOf(b.type)>=0;}).length;
  if(!splash)tips.push("No splash defense — swarms will overrun you. Build a Sakura Mortar.");
  var walls=S.buildings.filter(function(b){return b.type==="wall";}).length;
  if(walls<20)tips.push("Only "+walls+" walls — ring your Core and storages first.");
  var traps=S.buildings.filter(function(b){return TYPES[b.type].trap;}).length;
  if(traps<3)tips.push("Place traps on likely attack paths (outside your wall ring).");
  var camps=S.buildings.filter(function(b){return b.type==="camp";});
  if(camps.length&&armyTotal()===0)tips.push("Camp is empty — trained troops also defend your village.");
  /* weak side: fewest defenses per quadrant */
  var quad=[0,0,0,0];
  defs.forEach(function(b){var c=buildingCenter(b);
    quad[(c.x>=0?1:0)+(c.z>=0?2:0)]++;});
  var sideNames=["top-left","top-right","bottom-left","bottom-right"];
  var weakSide=quad.indexOf(Math.min.apply(null,quad));
  if(defs.length>=4)tips.push("Weakest side: "+sideNames[weakSide]+" ("+quad[weakSide]+" defenses) — attackers will come from there.");
  if(!tips.length)tips.push("✔ Solid layout! Test it with TEST MY DEFENSE.");
  return tips;
}

/* ================= MATCHMAKING FEEL (simulated, honest) ================= */
var OPP_NAMES=["PetalPeak","CrystalFox","SakuraSam","MoonVillage","StormRider","GoldenImp",
 "VioletVale","DragonNest","QuietQuarry","EmberFalls","FrostByte","LotusLagoon",
 "ThunderTop","MangoFort","SilverSakura","NightOwlBase","PondSide","RuneRidge"];
var matchState=null;
function shieldLeftMs(){return Math.max(0,(S.shieldUntil||0)-Date.now());}
function shieldText(){
  var ms=shieldLeftMs();
  if(!ms)return "No shield";
  var m=Math.ceil(ms/60000);
  return "🛡 Shield "+(m>=60?Math.floor(m/60)+"h "+(m%60)+"m":m+"m");
}
function rollOpponent(seed){
  var rnd=function(n){seed=(seed*1103515245+12345)%2147483648;return seed%n;};
  var cl=coreLevel();
  var oppCore=Math.max(1,Math.min(8,cl+(rnd(3)-1)));
  var tier=oppCore<=2?0:oppCore<=4?1:2;
  var base=ENEMIES[tier];
  var name=OPP_NAMES[rnd(OPP_NAMES.length)]+(rnd(90)+10);
  var trophies=Math.max(0,S.trophies+(rnd(161)-80));
  var lootMul=(0.85+rnd(70)/100)*(1+0.1*(oppCore-1));
  return {name:name,core:oppCore,tier:tier,trophies:trophies,
    league:leagueFor(trophies).name,seed:rnd(100000),
    lootGold:Math.round(base.lootGold*lootMul/10)*10,
    lootElixir:Math.round(base.lootElixir*lootMul/10)*10,
    lootDark:cl>=3?Math.round((base.lootDark||0)*lootMul):0,
    trophyOffer:14+rnd(22),defenses:base.defenses,guards:base.guards};
}
function openMatchmaking(){
  if(!matchState)matchState={opp:rollOpponent(Date.now()%100000),nexts:0};
  var o=matchState.opp;
  var nextCost=50+matchState.nexts*25+coreLevel()*10;
  var html="<h2>⚔ Find a Match</h2><p class='sub'>Matched by Core Lv and trophies, like ranked play. "+
    "<b>Practice opponents (simulated)</b> — real online players need a server (plan in docs/MULTIPLAYER.md).<br>"+
    shieldText()+" · Your Core Lv "+coreLevel()+" · "+fmt(S.trophies)+" trophies · "+leagueFor(S.trophies).name+"</p>"+
    '<div class="enemyCard"><div class="info"><b>'+escHtml(o.name)+'</b>'+
    '<span class="diffTag" style="background:'+ENEMIES[o.tier].color+';color:#241243">'+ENEMIES[o.tier].diff+"</span>"+
    "<p>Core Lv "+o.core+" · "+o.league+" · "+fmt(o.trophies)+" trophies<br>"+
    "Loot: <b style='color:#ffd76e'>"+fmt(o.lootGold)+" gold</b> · <b style='color:#ff8fd0'>"+fmt(o.lootElixir)+" elixir</b>"+
    (o.lootDark?" · <b style='color:#d9b8ff'>"+fmt(o.lootDark)+" Dark</b>":"")+
    "<br>"+o.defenses+" defenses · "+o.guards+" guards · Win: +"+o.trophyOffer+" trophies</p></div></div>"+
    '<button class="bigBtn" id="matchAttack">⚔ ATTACK '+escHtml(o.name)+"</button>"+
    '<button class="ghostBtn" id="matchNext">Next opponent ⟳ ('+nextCost+" gold)</button>"+
    '<button class="ghostBtn" id="matchLog">📜 Battle Log & Revenge</button>'+
    '<button class="ghostBtn" id="matchLeague">🏆 Practice League & Guild War (simulated)</button>'+
    '<button class="ghostBtn" id="matchBack">Back to Attack</button>';
  showModal(html);
  $("matchAttack").addEventListener("click",function(){startMatchAttack(o);});
  $("matchNext").addEventListener("click",function(){
    if(S.gold<nextCost){flashToast("Not enough gold for Next ("+nextCost+").");SFX.error();return;}
    S.gold-=nextCost;matchState.nexts++;
    matchState.opp=rollOpponent((Date.now()+matchState.nexts*7919)%100000);
    refreshHUD();saveGame();SFX.tap();openMatchmaking();
  });
  $("matchLog").addEventListener("click",openBattleLog);
  $("matchLeague").addEventListener("click",openPracticeLeague);
  $("matchBack").addEventListener("click",openEnemySelect);
  SFX.tap();
}
function startMatchAttack(o,isWar){
  if(shieldLeftMs()>0){
    S.shieldUntil=0;
    flashToast("🛡 Attacking breaks your shield — good luck, commander!");
  }
  enemyIdx=o.tier;
  var cfg=raidCfg(o.tier,o.seed);
  cfg.name=o.name;cfg.lootGold=o.lootGold;cfg.lootElixir=o.lootElixir;
  cfg.lootDark=o.lootDark;cfg.trophies=o.trophyOffer;cfg.coreLvl=o.core;
  cfg.matchName=o.name;
  buildEnemyCfg(cfg);
  matchState=null;
  beginBattle({kind:"raid",idx:o.tier,match:o.name,war:!!isWar});
}
/* battle-end hook: log + revenge + shield after defense */
function onBattleLog(kind,name,stars,pct,loot){
  if(!S.battleLog)S.battleLog=[];
  S.battleLog.unshift({kind:kind,name:name,stars:stars,pct:Math.round(pct*100),
    loot:loot,when:new Date().toLocaleString()});
  S.battleLog=S.battleLog.slice(0,20);
}
function seedRevenge(){
  if(S.revengeList&&S.revengeList.length)return;
  S.revengeList=[0,1,2].map(function(i){
    var o=rollOpponent(4242+i*131+coreLevel()*17);
    o.stole=300+i*250+coreLevel()*80;o.done=false;return o;
  });
}
function openBattleLog(){
  seedRevenge();
  var html="<h2>📜 Battle Log & Revenge</h2><p class='sub'>"+shieldText()+
    ". Revenge attackers are <b>simulated practice rivals</b> who raided you while you were away.</p>"+
    "<h2 style='font-size:16px;text-align:left'>Revenge</h2>";
  S.revengeList.forEach(function(o,i){
    html+='<div class="campRow"><div class="info"><b>'+escHtml(o.name)+"</b>"+
      "<small>Core Lv "+o.core+" · stole ~"+fmt(o.stole)+" loot · win +"+o.trophyOffer+
      " trophies"+(o.done?" · ✔ revenged":"")+"</small></div>"+
      '<button class="raidBtn" data-revenge="'+i+'" '+(o.done?"disabled":"")+">REVENGE</button></div>";
  });
  html+="<h2 style='font-size:16px;text-align:left'>Recent battles</h2>";
  if(!S.battleLog||!S.battleLog.length)html+="<p class='sub'>No battles yet — Find a Match!</p>";
  (S.battleLog||[]).forEach(function(e){
    html+='<div class="campRow"><div class="info"><b>'+escHtml(e.name)+"</b> "+
      [0,1,2].map(function(x){return '<span style="color:'+(x<e.stars?"#ffd21c":"#5c4a86")+'">★</span>';}).join("")+
      "<small>"+e.kind+" · "+e.pct+"% · loot "+fmt(e.loot)+" · "+escHtml(e.when)+"</small></div></div>";
  });
  html+='<button class="ghostBtn" id="logBack">Back</button>';
  showModal(html);
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-revenge]"),function(btn){
    btn.addEventListener("click",function(){
      var i=parseInt(btn.getAttribute("data-revenge"),10);
      S.revengeList[i].done=true;saveGame();
      startMatchAttack(S.revengeList[i]);
    });
  });
  $("logBack").addEventListener("click",openMatchmaking);
}
function openPracticeLeague(){
  var week=Math.floor(Date.now()/(7*24*3600*1000));
  var rows=[];
  for(var i=0;i<7;i++){
    var o=rollOpponent(week*97+i*613);
    rows.push({name:o.name,trophies:Math.max(0,S.trophies+((i*137+week*31)%401)-200)});
  }
  rows.push({name:(S.villageName||"Aoi Kingdom")+" (you)",trophies:S.trophies,you:true});
  rows.sort(function(a,b){return b.trophies-a.trophies;});
  var html="<h2>🏆 Practice League — Weekly</h2><p class='sub'><b>Simulated ladder</b> (no real players yet). "+
    "Win matches to climb; top 3 earn a chest at week end in the real version.</p>";
  rows.forEach(function(r,i){
    html+='<div class="campRow"><div class="info"><b>#'+(i+1)+" "+escHtml(r.name)+"</b>"+
      "<small>"+fmt(r.trophies)+" trophies · "+leagueFor(r.trophies).name+"</small></div></div>";
  });
  var war=S.guildWar;
  html+="<h2 style='font-size:16px;text-align:left'>⚔ Guild War (simulated)</h2>";
  if(!war||war.week!==week){
    html+="<p class='sub'>Your guild vs a practice rival guild: 5 attacks each, most stars wins Raid Medals.</p>"+
      '<button class="bigBtn" id="warStart">Start Practice Guild War</button>';
  }else{
    html+="<p class='sub'>Score — You: <b>"+war.you+"★</b> vs "+escHtml(war.rival)+": <b>"+war.them+"★</b> · "+
      "attacks left: "+war.left+(war.left<=0?(war.you>war.them?" · 🏆 WAR WON! +40 🏅 claimed":war.you===war.them?" · Draw":" · War lost — next week!"):"")+"</p>"+
      (war.left>0?'<button class="bigBtn" id="warAttack">War Attack ('+war.left+" left)</button>":"");
  }
  html+='<button class="ghostBtn" id="leagueBack">Back</button>';
  showModal(html);
  var ws=$("warStart");
  if(ws)ws.addEventListener("click",function(){
    S.guildWar={week:week,you:0,them:0,left:5,rival:OPP_NAMES[week%OPP_NAMES.length]+" Guild",claimed:false};
    saveGame();openPracticeLeague();
  });
  var wa=$("warAttack");
  if(wa)wa.addEventListener("click",function(){
    var o=rollOpponent(Date.now()%100000);
    o.name=S.guildWar.rival+" base";
    startMatchAttack(o,true);
  });
  $("leagueBack").addEventListener("click",openMatchmaking);
}
/* war score hook from battle end */
function onWarBattleEnd(stars){
  var war=S.guildWar;
  if(!war||war.left<=0)return;
  war.left--;war.you+=stars;
  war.them+=Math.floor(Math.random()*4); /* simulated rival attack */
  if(war.left<=0&&war.you>war.them&&!war.claimed){
    war.claimed=true;grantMedals(40);
    flashToast("🏆 Practice Guild War WON! +40 Raid Medals");
  }
}
