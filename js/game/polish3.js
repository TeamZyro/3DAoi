/* Aoi Kingdom — Phase 3 CoC-feel polish:
   layout presets (Farming/Trophy/War auto-arrange + preview + undo),
   army presets / quick train / last-army repeat, attack confirmation,
   guild chat (simulated, labelled) + donation request timer,
   daily star bonus + league bonus, obstacle/gem-box spawn,
   builder suggested upgrades.
   Classic script, shared global scope — do not wrap in a module.
   Loaded after story-multi.js, before boot.js; wraps existing entry
   points so no other file needs invasive edits. */
"use strict";

/* ================= state defaults / migration ================= */
function polishDefaults(){
  if(!S)return;
  if(!Array.isArray(S.armyPresets))S.armyPresets=[null,null,null];
  S.armyPresets=S.armyPresets.slice(0,3);
  while(S.armyPresets.length<3)S.armyPresets.push(null);
  if(!S.lastArmy||typeof S.lastArmy!=="object")S.lastArmy=null;
  if(!S.starBonus||typeof S.starBonus!=="object")
    S.starBonus={day:"",stars:0,claimed:false};
  if(!Array.isArray(S.guildChat))S.guildChat=[];
  S.guildChat=S.guildChat.slice(-40);
  if(!S.donation||typeof S.donation!=="object")
    S.donation={readyAt:0,pendingUntil:0,requests:0};
  if(!S.gemBox||typeof S.gemBox!=="object")
    S.gemBox={nextAt:Date.now()+6*3600*1000,activeId:0};
  if(S.layoutUndo&&!Array.isArray(S.layoutUndo.buildings))S.layoutUndo=null;
}
function todayKey(){return new Date().toDateString();}

/* ================= 5) daily star bonus + league bonus ================= */
var STAR_BONUS_TARGET=5;
function starBonusReward(){
  var lg=leagueIndex(S.trophies), cl=coreLevel();
  return {gold:400+250*cl+200*lg, elixir:400+250*cl+200*lg,
          gems:6+2*lg, dark:cl>=3?20+10*cl:0};
}
function starBonusState(){
  polishDefaults();
  if(S.starBonus.day!==todayKey())
    S.starBonus={day:todayKey(),stars:0,claimed:false};
  return S.starBonus;
}
function leagueBonusFor(stars,isCampaign){
  if(stars<=0)return {gold:0,elixir:0,dark:0};
  var lg=leagueIndex(S.trophies);
  var base=isCampaign?60:120;
  var amt=Math.round((base+90*lg)*(0.5+0.25*stars)/10)*10;
  return {gold:amt,elixir:amt,dark:coreLevel()>=3?Math.round(amt/25):0};
}
/* bonus loot never vanishes: storage overflow converts to crystals */
function gainBonus(res,amt){
  var got=gain(res,amt), overflow=amt-got;
  if(overflow>=100)gain("gems",Math.floor(overflow/100));
  return got;
}
/* hooked from onBattleLog (called before the result modal) */
function grantBattleBonuses(kind,stars){
  if(kind==="Defense"||stars<=0)return null;
  var isCampaign=(kind==="Story"||kind==="Campaign");
  var lb=leagueBonusFor(stars,isCampaign);
  var got={gold:gainBonus("gold",lb.gold),elixir:gainBonus("elixir",lb.elixir),
           dark:lb.dark?gainBonus("dark",lb.dark):0};
  var sb=starBonusState(), starMsg="";
  if(!sb.claimed){
    sb.stars=Math.min(STAR_BONUS_TARGET,sb.stars+stars);
    if(sb.stars>=STAR_BONUS_TARGET){
      sb.claimed=true;
      var r=starBonusReward();
      gainBonus("gold",r.gold);gainBonus("elixir",r.elixir);gain("gems",r.gems);
      if(r.dark)gainBonus("dark",r.dark);
      starMsg=" ⭐ Daily Star Bonus claimed: +"+fmt(r.gold)+" gold, +"+
        fmt(r.elixir)+" elixir, +"+r.gems+" 💎"+
        (r.dark?", +"+r.dark+" Dark":"")+"!";
      S.stats.starBonusClaimed=(S.stats.starBonusClaimed||0)+1;
    }else{
      starMsg=" ⭐ Star Bonus: "+sb.stars+"/"+STAR_BONUS_TARGET+" stars today.";
    }
  }
  S.stats.leagueBonusGold=(S.stats.leagueBonusGold||0)+got.gold;
  setTimeout(function(){
    flashToast("🏆 League Bonus ("+leagueFor(S.trophies).short+"): +"+
      fmt(got.gold)+" gold, +"+fmt(got.elixir)+" elixir"+
      (got.dark?", +"+got.dark+" Dark":"")+"."+starMsg);
  },1600);
  return {league:got,star:starMsg};
}
var _onBattleLog=onBattleLog;
onBattleLog=function(kind,name,stars,pct,loot){
  _onBattleLog(kind,name,stars,pct,loot);
  try{grantBattleBonuses(kind,stars);}catch(e){}
};

/* ================= 2) army presets / quick train ================= */
function currentArmySnapshot(){
  var troops={},spells={};
  TROOP_ORDER.forEach(function(k){if(S.army[k]>0)troops[k]=S.army[k];});
  SPELL_ORDER.forEach(function(k){if(S.spells[k]>0)spells[k]=S.spells[k];});
  return {troops:troops,spells:spells,savedAt:Date.now()};
}
function presetSummary(p){
  if(!p)return "Empty slot";
  var parts=Object.keys(p.troops||{}).map(function(k){
    return p.troops[k]+" "+(TROOPS[k]?TROOPS[k].short:k);});
  var sp=Object.keys(p.spells||{}).map(function(k){
    return p.spells[k]+" "+(SPELLS[k]?SPELLS[k].short:k);});
  return (parts.join(", ")||"no troops")+(sp.length?" · Spells: "+sp.join(", "):"");
}
function presetHousing(p){
  var n=0;Object.keys(p.troops||{}).forEach(function(k){
    if(TROOPS[k])n+=p.troops[k]*TROOPS[k].housing;});
  return n;
}
function saveArmyPreset(n){
  polishDefaults();
  if(armyTotal()===0){flashToast("Train some troops first, then save the army as a preset.");SFX.error();return false;}
  S.armyPresets[n]=currentArmySnapshot();
  saveGame();SFX.place();
  flashToast("Army preset "+(n+1)+" saved: "+presetSummary(S.armyPresets[n]));
  if(sheetMode==="army")renderArmy();
  return true;
}
/* one-tap train: queue only what is missing vs preset target.
   Returns {queued, skipped} — respects housing, cost, unlocks via trainTroop checks
   done silently here so one toast summarises everything. */
function quickTrain(p,label){
  if(!p){flashToast("No saved army yet — save a preset or fight a battle first.");SFX.error();return {queued:0,skipped:0};}
  var queued=0,skipped=0,brewed=0;
  var queuedCount={};
  S.queue.forEach(function(k){queuedCount[k]=(queuedCount[k]||0)+1;});
  Object.keys(p.troops||{}).forEach(function(k){
    var t=TROOPS[k];if(!t)return;
    var want=Math.max(0,p.troops[k]-(S.army[k]||0)-(queuedCount[k]||0));
    for(var i=0;i<want;i++){
      var needBuilding=t.dark?"darkBarracks":"barracks";
      if((t.coreReq||1)>coreLevel()||
         !S.buildings.some(function(b){return b.type===needBuilding&&!b.upgrading;})||
         housingUsed()+t.housing>campCapacity()||
         !canAfford(troopTrainCost(k))){skipped++;continue;}
      pay(troopTrainCost(k));S.queue.push(k);queued++;
      S.stats.trained++;
      if(S.queue.length===1)S.trainT=0;
    }
  });
  Object.keys(p.spells||{}).forEach(function(k){
    var sp=SPELLS[k];if(!sp||sp.kind==="event")return;
    var want=Math.max(0,p.spells[k]-spellHeldCount(k));
    for(var i=0;i<want;i++){
      var forgeType=sp.kind==="dark"?"darkSpellForge":"spellForge";
      if((sp.coreReq||1)>coreLevel()||
         !S.buildings.some(function(b){return b.type===forgeType&&!b.upgrading;})||
         spellHeldCount(k)>=(sp.cap||3)||
         spellsHeld()+spellHousing(k)>spellCapacity()||
         !canAfford(spellCostObj(k))){skipped++;continue;}
      pay(spellCostObj(k));S.spellQueue.push(k);brewed++;
      if(S.spellQueue.length===1)S.spellT=0;
    }
  });
  refreshHUD();saveGame();
  if(sheetMode==="army")renderArmy();
  if(queued||brewed){
    SFX.place();
    flashToast("⚡ "+label+": training "+queued+" troop(s)"+
      (brewed?", brewing "+brewed+" spell(s)":"")+
      (skipped?" · "+skipped+" skipped (camp full / cost / locked)":"")+".");
  }else{
    SFX.error();
    flashToast(skipped?"Nothing queued — camp full, not enough resources, or troops locked. Check ARMY.":
      "Army already matches "+label+" — nothing to train.");
  }
  return {queued:queued,brewed:brewed,skipped:skipped};
}
function armyPresetHtml(){
  polishDefaults();
  var html='<h2 class="secTitle" style="margin:4px 2px 8px">⚡ Quick Train — army presets</h2>';
  for(var n=0;n<3;n++){
    var p=S.armyPresets[n];
    html+='<div class="trainRow" style="border-color:#ffd21c"><span class="ic">⚡</span>'+
      '<div class="info"><b>Preset '+(n+1)+'</b>'+
      (p?' <span style="color:#ffd76e;font-weight:900">'+presetHousing(p)+'/'+campCapacity()+' housing</span>':"")+
      '<p>'+escHtml(presetSummary(p))+'</p></div>'+
      '<div style="display:flex;flex-direction:column;gap:6px;flex:none">'+
      '<button class="trainBtn" data-preset-train="'+n+'"'+(p?"":" disabled")+'>⚡ Train</button>'+
      '<button class="trainBtn" data-preset-save="'+n+'">Save current</button>'+
      '</div></div>';
  }
  var last=S.lastArmy;
  html+='<div class="trainRow" style="border-color:#7bf0e2"><span class="ic">↻</span>'+
    '<div class="info"><b>Repeat Last Army</b><p>'+
    (last?escHtml(presetSummary(last)):"Fight one battle and your army is remembered here.")+
    '</p></div><button class="trainBtn" id="lastArmyBtn"'+(last?"":" disabled")+'>↻ Train<br>again</button></div>';
  return html;
}
var _renderArmy=renderArmy;
renderArmy=function(){
  _renderArmy();
  var body=$("sheetBody");if(!body)return;
  var host=document.createElement("div");
  host.innerHTML=armyPresetHtml();
  body.insertBefore(host,body.firstChild);
  Array.prototype.forEach.call(host.querySelectorAll("[data-preset-save]"),function(btn){
    btn.addEventListener("click",function(){
      saveArmyPreset(parseInt(btn.getAttribute("data-preset-save"),10));});
  });
  Array.prototype.forEach.call(host.querySelectorAll("[data-preset-train]"),function(btn){
    btn.addEventListener("click",function(){
      var n=parseInt(btn.getAttribute("data-preset-train"),10);
      quickTrain(S.armyPresets[n],"Preset "+(n+1));});
  });
  var lb=$("lastArmyBtn");
  if(lb)lb.addEventListener("click",function(){quickTrain(S.lastArmy,"Last army");});
};

/* ================= 3) attack confirmation ================= */
var confirmBypass=false;
function armyConfirmHtml(targetName){
  var troops=TROOP_ORDER.filter(function(k){return (S.army[k]||0)>0;})
    .map(function(k){return S.army[k]+"× "+TROOPS[k].short;}).join(", ")||"no troops";
  var spells=SPELL_ORDER.filter(function(k){return (S.spells[k]||0)>0;})
    .map(function(k){return S.spells[k]+"× "+SPELLS[k].short;}).join(", ")||"no spells";
  var heroes=selectedHeroes().map(function(k){
    var pk=S.heroPets&&S.heroPets[k];
    return HEROES[k].short+" Lv "+heroLevelOf(k)+(pk?" + "+PETS[pk].name:"")+
      (heroTrainingOf(k)?" ⚠ training":"");}).join(", ")||"none";
  var guild=S.guild.troops.length?S.guild.troops.length+" Guild troops":"no Guild troops";
  var siege=S.siege.ready?SIEGES[siegeReadyKind()||"ram"].name+" Lv "+
    siegeLevelOf(siegeReadyKind()||"ram")+" READY":"no siege machine";
  var squads=squadsReadyTotal()?squadsReadyTotal()+" squad card(s)":"no squads";
  var sb=starBonusState();
  var warn="";
  if(housingUsed()<campCapacity()*0.6)
    warn+="<br>⚠ Camp is under 60% full — train more in ARMY for a stronger attack.";
  if(selectedHeroes().some(function(k){return !!heroTrainingOf(k);}))
    warn+="<br>⚠ A selected hero is training and cannot fight.";
  return "<h2>⚔ Attack "+escHtml(targetName||"")+"?</h2>"+
    "<p class='sub' style='text-align:left'>"+
    "<b>Army ("+armyTotal()+"):</b> "+escHtml(troops)+"<br>"+
    "<b>Spells:</b> "+escHtml(spells)+"<br>"+
    "<b>Heroes:</b> "+escHtml(heroes)+"<br>"+
    "<b>Support:</b> "+guild+" · "+siege+" · "+squads+"<br>"+
    "⭐ Daily Star Bonus: "+(sb.claimed?"claimed ✔":sb.stars+"/"+STAR_BONUS_TARGET+" stars")+
    " · 🏆 League Bonus on win: +"+fmt(leagueBonusFor(2,false).gold)+" gold/elixir (2★)"+
    warn+"</p>";
}
function confirmAttack(targetName,go,back){
  if(confirmBypass){go();return;}
  showModal(armyConfirmHtml(targetName)+
    '<button class="bigBtn" id="confirmGo">⚔ ATTACK!</button>'+
    '<button class="ghostBtn" id="confirmArmy">⚡ Quick Train / Edit Army</button>'+
    '<button class="ghostBtn" id="confirmBack">Back</button>');
  $("confirmGo").addEventListener("click",function(){hideModal();go();});
  $("confirmArmy").addEventListener("click",function(){hideModal();openSheet("army");});
  $("confirmBack").addEventListener("click",function(){
    SFX.tap();if(back)back();else hideModal();});
  SFX.tap();
}
var _startBattle=startBattle, _startCampaign=startCampaign;
startBattle=function(idx){
  confirmAttack(ENEMIES[idx].name,function(){_startBattle(idx);},openEnemySelect);
};
startCampaign=function(i){
  confirmAttack(campaignCfg(i).name,function(){_startCampaign(i);},openEnemySelect);
};
var _startStory=startStory, _startMatchAttack=startMatchAttack;
startStory=function(i){
  confirmAttack(STORY_LEVELS[i][0],function(){_startStory(i);},openStoryMap);
};
startMatchAttack=function(o,isWar){
  confirmAttack(o.name,function(){_startMatchAttack(o,isWar);},openMatchmaking);
};
/* remember the army that marched (for Repeat Last Army) */
var _beginBattle=beginBattle;
beginBattle=function(meta,opts){
  if(meta&&meta.kind!=="defenseTest"&&armyTotal()>0){
    polishDefaults();
    S.lastArmy=currentArmySnapshot();
  }
  return _beginBattle(meta,opts);
};

/* ================= 1) layout presets ================= */
var LAYOUT_PRESETS={
  farming:{name:"🌾 Farming",desc:"Storages in the protected center, collectors outside the walls, Core guarded but loot first.",
    coreR:3.5,storageR:3,defenseR:7,splashR:5.5,collectorR:15,armyR:15,otherR:12,wallR:10.5,innerWallR:0,trapR:11.5},
  trophy:{name:"🏆 Trophy",desc:"Crystal Core dead center, defenses in a tight ring, storages spread mid-base.",
    coreR:0,storageR:6.5,defenseR:5,splashR:4,collectorR:15,armyR:15,otherR:12,wallR:9.5,innerWallR:0,trapR:10.5},
  war:{name:"⚔ War",desc:"Core + splash defenses locked in the middle, double wall rings, storages as shields, trash ring outside.",
    coreR:0,storageR:9,defenseR:5.5,splashR:3.5,collectorR:16,armyR:16,otherR:13,wallR:11,innerWallR:6.5,trapR:8}
};
function layoutCategory(b){
  var t=TYPES[b.type];
  if(b.type==="core")return "core";
  if(b.type==="wall")return "wall";
  if(t.trap)return "trap";
  if(isObstacle(b))return "obstacle";
  if(["goldStore","elixirStore","crystalVault","darkVault"].indexOf(b.type)>=0)return "storage";
  if(defStats(b))return (defStats(b).splash||b.type==="mortar")?"splash":"defense";
  if(t.prod)return "collector";
  if(["camp","barracks","darkBarracks","squadBarracks","heroHall","petHouse","guildHall"].indexOf(b.type)>=0)return "army";
  if(t.deco)return "deco";
  return "other";
}
var LAYOUT_COLORS={core:"#c39aff",storage:"#ffd21c",defense:"#ff6b6b",splash:"#ff9f43",
  collector:"#5cf0b8",army:"#7bf0e2",other:"#9fb7ff",wall:"#8a7bd8",trap:"#ff8fd0",
  deco:"#3f7d5a",obstacle:"#2e5d43"};
/* compute an auto-arranged layout using the player's own placed buildings.
   Returns {moves:[{b,x,z}], tray:[building]} — pure, does not mutate. */
function computeLayoutPreset(style){
  var cfg=LAYOUT_PRESETS[style];if(!cfg)return null;
  var cx=GRID/2, cz=GRID/2, occupied={}, moves=[], tray=[];
  function mark(x,z,w,h){for(var i=x;i<x+w;i++)for(var j=z;j<z+h;j++)occupied[i+","+j]=1;}
  function free(x,z,w,h){
    if(x<1||z<1||x+w>GRID-1||z+h>GRID-1)return false;
    for(var i=x;i<x+w;i++)for(var j=z;j<z+h;j++)if(occupied[i+","+j])return false;
    return true;
  }
  var movable=[],fixed=[];
  S.buildings.forEach(function(b){
    if(isObstacle(b)||b.upgrading||b.clearing)fixed.push(b);else movable.push(b);
  });
  fixed.forEach(function(b){var t=TYPES[b.type];mark(b.x,b.z,t.w,t.h);
    moves.push({b:b,x:b.x,z:b.z,fixed:true});});
  function placeAt(b,targetR,angleBias){
    var t=TYPES[b.type],best=null,bestScore=1e9;
    for(var x=1;x<=GRID-1-t.w;x++)for(var z=1;z<=GRID-1-t.h;z++){
      if(!free(x,z,t.w,t.h))continue;
      var dx=x+t.w/2-cx,dz=z+t.h/2-cz;
      var r=Math.hypot(dx,dz);
      var score=Math.abs(r-targetR)*10;
      if(angleBias!==undefined){
        var ang=Math.atan2(dz,dx);
        var da=Math.abs(((ang-angleBias+Math.PI*3)%(Math.PI*2))-Math.PI);
        score+=da*2.2; /* spread same-ring buildings around the circle */
      }
      if(score<bestScore){bestScore=score;best={x:x,z:z};}
    }
    if(!best)return false;
    mark(best.x,best.z,t.w,t.h);
    moves.push({b:b,x:best.x,z:best.z});
    return true;
  }
  var order=["core","splash","storage","defense","other","collector","army","deco"];
  var radiusFor={core:cfg.coreR,splash:cfg.splashR,storage:cfg.storageR,
    defense:cfg.defenseR,other:cfg.otherR,collector:cfg.collectorR,
    army:cfg.armyR,deco:17};
  order.forEach(function(cat){
    var list=movable.filter(function(b){return layoutCategory(b)===cat;});
    list.forEach(function(b,i){
      var angle=list.length>1?(i/list.length)*Math.PI*2:undefined;
      if(!placeAt(b,radiusFor[cat],angle))tray.push(b);
    });
  });
  /* walls on ring(s), traps just outside/inside the ring */
  var walls=movable.filter(function(b){return b.type==="wall";});
  var traps=movable.filter(function(b){return TYPES[b.type].trap;});
  function ringTiles(R){
    var tiles=[],seen={};
    for(var a=0;a<Math.PI*2;a+=0.045){
      var x=Math.round(cx+Math.cos(a)*R-0.5),z=Math.round(cz+Math.sin(a)*R-0.5);
      var k=x+","+z;
      if(!seen[k]){seen[k]=1;tiles.push({x:x,z:z});}
    }
    return tiles;
  }
  var wallTiles=ringTiles(cfg.wallR);
  if(cfg.innerWallR)wallTiles=wallTiles.concat(ringTiles(cfg.innerWallR));
  var wi=0;
  walls.forEach(function(b){
    while(wi<wallTiles.length&&!free(wallTiles[wi].x,wallTiles[wi].z,1,1))wi++;
    if(wi<wallTiles.length){
      mark(wallTiles[wi].x,wallTiles[wi].z,1,1);
      moves.push({b:b,x:wallTiles[wi].x,z:wallTiles[wi].z});wi++;
    }else if(!placeAt(b,cfg.wallR+1.6,undefined))tray.push(b);
  });
  traps.forEach(function(b,i){
    var angle=traps.length>1?(i/traps.length)*Math.PI*2+0.3:undefined;
    if(!placeAt(b,cfg.trapR,angle))tray.push(b);
  });
  return {style:style,moves:moves,tray:tray};
}
function applyLayoutPreset(plan){
  if(!plan)return false;
  polishDefaults();
  S.layoutUndo=snapshotLayout(); /* undo point */
  plan.moves.forEach(function(m){m.b.x=m.x;m.b.z=m.z;});
  plan.tray.forEach(function(b){
    S.inventory.push({type:b.type,level:b.level,stored:Math.floor(b.stored||0),
      mode:DEF_MODES[b.type]?defMode(b):undefined});
  });
  if(plan.tray.length){
    var trayIds={};plan.tray.forEach(function(b){trayIds[b.id]=1;});
    S.buildings=S.buildings.filter(function(b){return !trayIds[b.id];});
  }
  selectedRow=null;clearRowHighlight();closeInfo();
  buildWorld();afterLayoutChange([]);
  if(editMode){renderTray();renderEditTools();}
  refreshHUD();saveGame();SFX.place();
  flashToast(LAYOUT_PRESETS[plan.style].name+" layout applied! ✔"+
    (plan.tray.length?" "+plan.tray.length+" item(s) went to the tray (no room).":"")+
    " Undo is in EDIT if you change your mind.");
  return true;
}
function undoLayoutPreset(){
  polishDefaults();
  if(!S.layoutUndo){flashToast("Nothing to undo.");SFX.error();return false;}
  var slot=S.layoutUndo;S.layoutUndo=null;
  var busy=S.buildings.filter(function(b){return b.upgrading||b.clearing;});
  var busyKeys={};busy.forEach(function(b){busyKeys[b.type+"@"+b.x+","+b.z]=1;});
  var placed=[],occupied={},tray=[];
  busy.forEach(function(b){var t=TYPES[b.type];
    for(var x=b.x;x<b.x+t.w;x++)for(var z=b.z;z<b.z+t.h;z++)occupied[x+","+z]=1;});
  (slot.buildings||[]).forEach(function(sb){
    if(!TYPES[sb.type]||busyKeys[sb.type+"@"+sb.x+","+sb.z])return;
    var t=TYPES[sb.type],ok=true;
    for(var x=sb.x;x<sb.x+t.w&&ok;x++)for(var z=sb.z;z<sb.z+t.h&&ok;z++)
      if(occupied[x+","+z]||x<0||z<0||x>=GRID||z>=GRID)ok=false;
    if(!ok){tray.push({type:sb.type,level:sb.level,stored:sb.stored||0,mode:sb.mode});return;}
    for(var x2=sb.x;x2<sb.x+t.w;x2++)for(var z2=sb.z;z2<sb.z+t.h;z2++)occupied[x2+","+z2]=1;
    var b=mkBuilding(sb.type,sb.x,sb.z,sb.level);
    if(DEF_MODES[sb.type]&&DEF_MODES[sb.type].list.indexOf(sb.mode)>=0)b.mode=sb.mode;
    b.stored=sb.stored||0;placed.push(b);
  });
  S.buildings=busy.concat(placed);
  S.inventory=tray.concat(JSON.parse(JSON.stringify(slot.inventory||[])));
  selectedRow=null;clearRowHighlight();closeInfo();
  buildWorld();afterLayoutChange([]);
  if(editMode){renderTray();renderEditTools();}
  refreshHUD();saveGame();SFX.place();
  flashToast("Layout undone — back to your previous village. ✔");
  return true;
}
function openLayoutPreset(style){
  var cfg=LAYOUT_PRESETS[style];
  var plan=computeLayoutPreset(style);
  var counts={};
  plan.moves.forEach(function(m){
    var c=layoutCategory(m.b);counts[c]=(counts[c]||0)+1;});
  showModal("<h2>"+cfg.name+" Layout</h2><p class='sub'>"+cfg.desc+
    "<br>Auto-arranged from <b>your own buildings</b> ("+plan.moves.length+" placed"+
    (plan.tray.length?", "+plan.tray.length+" to tray":"")+
    "). Obstacles and buildings under construction stay put. Preview:</p>"+
    '<canvas id="layoutPreview" width="308" height="308" style="width:100%;max-width:308px;display:block;margin:6px auto;border-radius:12px;background:#1d5c38"></canvas>'+
    '<div style="font-size:12px;font-weight:800;text-align:center">'+
    Object.keys(counts).map(function(c){
      return '<span style="color:'+LAYOUT_COLORS[c]+'">■</span> '+c+" "+counts[c];
    }).join(" · ")+"</div>"+
    '<button class="bigBtn" id="presetApply">✔ Apply '+cfg.name+" Layout</button>"+
    '<button class="ghostBtn" id="presetBack">Back to Edit</button>');
  var cv=$("layoutPreview");
  if(cv&&cv.getContext){
    var ctx=cv.getContext("2d"),cell=308/GRID;
    ctx.fillStyle="#1d5c38";ctx.fillRect(0,0,308,308);
    plan.moves.forEach(function(m){
      var t=TYPES[m.b.type];
      ctx.fillStyle=LAYOUT_COLORS[layoutCategory(m.b)]||"#fff";
      ctx.fillRect(m.x*cell+0.5,m.z*cell+0.5,t.w*cell-1,t.h*cell-1);
    });
  }
  $("presetApply").addEventListener("click",function(){
    hideModal();applyLayoutPreset(plan);});
  $("presetBack").addEventListener("click",function(){hideModal();SFX.tap();});
  SFX.tap();
  return plan;
}
var _renderEditTools=renderEditTools;
renderEditTools=function(){
  _renderEditTools();
  var host=document.getElementById("editTools");if(!host)return;
  polishDefaults();
  var extra=document.createElement("span");
  extra.innerHTML=
    '<span class="slotGrp"><b>Presets</b>'+
    '<button data-preset="farming">🌾 Farming</button>'+
    '<button data-preset="trophy">🏆 Trophy</button>'+
    '<button data-preset="war">⚔ War</button>'+
    (S.layoutUndo?'<button id="presetUndo">↩ Undo</button>':"")+"</span>";
  host.appendChild(extra);
  Array.prototype.forEach.call(extra.querySelectorAll("[data-preset]"),function(btn){
    btn.addEventListener("click",function(){
      openLayoutPreset(btn.getAttribute("data-preset"));});
  });
  var ub=$("presetUndo");
  if(ub)ub.addEventListener("click",undoLayoutPreset);
};

/* ================= 4) guild chat + donations (simulated) ================= */
var GUILD_CHAT_NAMES=["PetalFox","CrystalSam","MoonArcher","StormPip","LotusQueen","EmberKnight"];
var GUILD_LINES=[
  "Nice defense yesterday! Your Frost Tower placement is evil ❄",
  "Donating Archers, who needs troops?",
  "Story level 20 boss is tough — bring Freeze + Healers.",
  "Just upgraded my Crystal Core, feels amazing 💎",
  "War attack in 1 hour, fill the Guild Hall please!",
  "Tip: Loot Runners behind a Giant = free storages.",
  "My Dragon keeps flying into Sky Cannons 😅",
  "Farming layout saved my storages twice today.",
  "Anyone tried the Petal Scatter cone yet? Brutal.",
  "Daily star bonus done ✔ 5 stars feels good."
];
function seedGuildChat(){
  polishDefaults();
  if(S.guildChat.length)return;
  var now=Date.now();
  for(var i=0;i<5;i++){
    S.guildChat.push({who:GUILD_CHAT_NAMES[i%GUILD_CHAT_NAMES.length],
      text:GUILD_LINES[(i*3+coreLevel())%GUILD_LINES.length],
      when:now-(5-i)*37*60000,sim:true});
  }
}
function donationState(){
  polishDefaults();
  var now=Date.now();
  return {pending:S.donation.pendingUntil>now,
    pendingLeft:Math.max(0,Math.ceil((S.donation.pendingUntil-now)/1000)),
    cooldownLeft:Math.max(0,Math.ceil((S.donation.readyAt-now)/1000))};
}
function requestDonation(){
  polishDefaults();
  var hall=guildHallBuilding();
  if(!hall){flashToast("Build a Guild Hall (Core Lv 2) to request donations.");SFX.error();return false;}
  var st=donationState();
  if(st.pending){flashToast("Donation request is open — guildmates are gathering troops ("+st.pendingLeft+"s).");return false;}
  if(st.cooldownLeft>0){flashToast("Donation cooldown: "+Math.ceil(st.cooldownLeft/60)+" min left.");SFX.error();return false;}
  if(S.guild.troops.length&&guildHousingUsed()>=guildCapacity()){
    flashToast("Guild Hall is full ("+guildHousingUsed()+"/"+guildCapacity()+") — deploy them in a raid first.");SFX.error();return false;}
  S.donation.pendingUntil=Date.now()+45000; /* simulated guildmates respond */
  S.donation.readyAt=Date.now()+10*60000;
  S.donation.requests=(S.donation.requests||0)+1;
  seedGuildChat();
  S.guildChat.push({who:S.villageName||"You",text:"🙏 Troop donation please! ("+guildHousingUsed()+"/"+guildCapacity()+" space)",
    when:Date.now(),sim:false});
  saveGame();SFX.tap();
  flashToast("🙏 Donation requested — simulated guildmates will fill your Guild Hall in ~45s.");
  return true;
}
function checkDonation(){
  polishDefaults();
  if(!S.donation.pendingUntil||S.donation.pendingUntil>Date.now())return false;
  S.donation.pendingUntil=0;
  var hall=guildHallBuilding();
  if(!hall)return false;
  var pool=["archer","knight","swordsman","wizard","lootRunner"];
  if(coreLevel()>=3)pool.push("healer","darkImp");
  var added=[];
  var guard=0;
  while(guildHousingUsed()<guildCapacity()&&guard++<30){
    var k=pool[Math.floor(Math.random()*pool.length)];
    if(guildHousingUsed()+TROOPS[k].housing>guildCapacity())break;
    S.guild.troops.push(k);added.push(k);
  }
  seedGuildChat();
  S.guildChat.push({who:GUILD_CHAT_NAMES[Math.floor(Math.random()*GUILD_CHAT_NAMES.length)],
    text:"Donated "+added.length+" troops ✔ Good luck in your raid!",
    when:Date.now(),sim:true});
  S.guildChat=S.guildChat.slice(-40);
  saveGame();refreshHUD();
  flashToast("🎁 Guild donation arrived: "+added.length+" troops in your Guild Hall!");
  return true;
}
function openGuildChat(){
  seedGuildChat();checkDonation();
  var st=donationState();
  var html="<h2>💬 Guild Chat</h2><p class='sub'><b>Simulated guild</b> — these are practice guildmates, "+
    "not real players (real chat needs a server). Donations fill your Guild Hall.</p>"+
    '<div id="guildChatLog" style="max-height:38dvh;overflow-y:auto;text-align:left">';
  S.guildChat.forEach(function(m){
    var t=new Date(m.when);
    html+='<div class="campRow"><div class="info"><b>'+escHtml(m.who)+
      (m.sim?' <span style="color:#9fe8dd;font-size:11px">SIM</span>':"")+"</b>"+
      "<small>"+escHtml(m.text)+"<br>"+t.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})+"</small></div></div>";
  });
  html+="</div>"+
    '<div class="nameRow"><input id="guildChatInput" maxlength="90" autocomplete="off" placeholder="Message your guild…" aria-label="Guild message">'+
    '<button id="guildChatSend">Send</button></div>'+
    '<button class="bigBtn" id="donateBtn">'+
    (st.pending?"🙏 Donation open… "+st.pendingLeft+"s":
     st.cooldownLeft>0?"🙏 Request Donation (cooldown "+Math.ceil(st.cooldownLeft/60)+"m)":
     "🙏 Request Troop Donation")+"</button>"+
    "<p class='sub'>Guild Hall: "+guildHousingUsed()+"/"+guildCapacity()+
    " space · requests sent: "+(S.donation.requests||0)+"</p>"+
    '<button class="ghostBtn" id="guildChatBack">Back to Profile</button>';
  showModal(html);
  var log=$("guildChatLog");if(log)log.scrollTop=log.scrollHeight;
  function send(){
    var v=($("guildChatInput").value||"").trim().slice(0,90);
    if(!v)return;
    S.guildChat.push({who:S.villageName||"You",text:v,when:Date.now(),sim:false});
    /* simulated reply */
    S.guildChat.push({who:GUILD_CHAT_NAMES[Math.floor(Math.random()*GUILD_CHAT_NAMES.length)],
      text:GUILD_LINES[Math.floor(Math.random()*GUILD_LINES.length)],
      when:Date.now()+1000,sim:true});
    S.guildChat=S.guildChat.slice(-40);
    saveGame();openGuildChat();
  }
  $("guildChatSend").addEventListener("click",send);
  $("guildChatInput").addEventListener("keydown",function(e){if(e.key==="Enter")send();});
  $("donateBtn").addEventListener("click",function(){
    if(requestDonation())openGuildChat();});
  $("guildChatBack").addEventListener("click",openProfile);
  SFX.tap();
}

/* ================= 6) obstacle / gem-box spawn + suggested upgrades ================= */
function obstacleCount(){
  return S.buildings.filter(function(b){return isObstacle(b);}).length;
}
function spawnGemObstacle(force){
  polishDefaults();
  var now=Date.now();
  if(!force&&now<(S.gemBox.nextAt||0))return false;
  /* find a free edge tile */
  var spots=[];
  for(var x=1;x<GRID-1;x++)for(var z=1;z<GRID-1;z++){
    if(x>4&&x<GRID-5&&z>4&&z<GRID-5)continue; /* edges only */
    var occupied=S.buildings.some(function(b){
      var t=TYPES[b.type];
      return x>=b.x&&x<b.x+t.w&&z>=b.z&&z<b.z+t.h;});
    if(!occupied)spots.push({x:x,z:z});
  }
  S.gemBox.nextAt=now+(6+Math.random()*6)*3600*1000;
  if(!spots.length||obstacleCount()>=42){saveGame();return false;}
  var spot=spots[Math.floor(Math.random()*spots.length)];
  var type=Math.random()<0.7?"tree":"rock";
  var b=mkBuilding(type,spot.x,spot.z,1);
  S.buildings.push(b);
  S.gemBox.activeId=b.id;
  if(mode==="home")buildWorld();
  saveGame();
  flashToast("🌸 A new "+TYPES[type].name+" sprouted at the island edge — clear it with a builder for 💎 crystals!");
  return true;
}
function suggestedUpgrades(limit){
  var out=[];
  var core=coreBuilding();
  if(core&&core.level<CORE_MAX&&!core.upgrading)
    out.push({b:core,why:"Core Lv "+(core.level+1)+" unlocks new buildings, troops and defenses",
      score:100});
  var housingTight=housingUsed()>=campCapacity()*0.85;
  S.buildings.forEach(function(b){
    var t=TYPES[b.type];
    if(b.upgrading||b.clearing||t.deco||b.type==="core"||b.type==="wall")return;
    var maxLv=b.type==="core"?CORE_MAX:MAXLVL;
    if(b.level>=maxLv)return;
    var score=0,why="";
    if(defStats(b)){score=70-b.level*6;why="Stronger defense (Lv "+b.level+" → "+(b.level+1)+")";}
    else if(b.type==="camp"&&housingTight){score=85;why="Camp nearly full — more housing for a bigger army";}
    else if(["goldStore","elixirStore","crystalVault","darkVault"].indexOf(b.type)>=0){
      var res=b.type==="goldStore"?"gold":b.type==="elixirStore"?"elixir":null;
      var full=res&&S[res]>=capacity(res)*0.85;
      score=full?88:40;why=full?"Storage nearly full — loot is overflowing":"More storage capacity";
    }
    else if(t.prod){score=45;why="Faster "+t.prod+" production";}
    else if(b.type==="barracks"||b.type==="darkBarracks"){score=50;why="Faster troop training";}
    else if(b.type==="lab"){score=55;why="Faster research";}
    else if(b.type==="hut"){score=60;why="Faster builders";}
    else{score=35;why=t.name+" Lv "+(b.level+1);}
    var cost=upgradeCost(b);
    out.push({b:b,why:why,score:score+(canAfford(cost)?8:0),cost:cost,
      affordable:canAfford(cost),time:upgradeTime(b)});
  });
  /* walls: suggest cheapest wall batch if many low walls */
  var lowWalls=S.buildings.filter(function(b){return b.type==="wall"&&b.level<MAXLVL;})
    .sort(function(a,b2){return a.level-b2.level;});
  if(lowWalls.length>=10)
    out.push({b:lowWalls[0],why:lowWalls.length+" walls can level up — ring strength matters",
      score:48,cost:upgradeCost(lowWalls[0]),affordable:canAfford(upgradeCost(lowWalls[0])),
      time:upgradeTime(lowWalls[0])});
  out.forEach(function(o){
    if(!o.cost){o.cost=upgradeCost(o.b);o.affordable=canAfford(o.cost);o.time=upgradeTime(o.b);}
  });
  out.sort(function(a,b2){return b2.score-a.score;});
  return out.slice(0,limit||6);
}
function openSuggestedUpgrades(){
  var list=suggestedUpgrades(8);
  var html="<h2>🔨 Builder Suggestions</h2><p class='sub'>Builders free: "+
    buildersFree()+"/"+buildersTotal()+" · Best next upgrades for your village:</p>";
  if(!list.length)html+="<p class='sub'>Everything is maxed or upgrading. Amazing village!</p>";
  list.forEach(function(o,i){
    html+='<div class="campRow"><div class="info"><b>'+TYPES[o.b.type].name+
      " Lv "+o.b.level+"</b><small>"+escHtml(o.why)+"<br>Cost "+costHtml(o.cost)+
      " · "+o.time+"s"+(o.affordable?" · ✔ affordable":" · need more resources")+
      "</small></div>"+
      '<button class="raidBtn" data-suggest="'+o.b.id+'">VIEW</button></div>';
  });
  html+='<button class="ghostBtn" id="suggestBack">Back to Profile</button>';
  showModal(html);
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-suggest]"),function(btn){
    btn.addEventListener("click",function(){
      var id=parseInt(btn.getAttribute("data-suggest"),10);
      var b=S.buildings.filter(function(x){return x.id===id;})[0];
      hideModal();
      if(b)selectBuilding(b);
    });
  });
  $("suggestBack").addEventListener("click",openProfile);
  SFX.tap();
}

/* profile: add guild chat / suggestions / star bonus entry points */
var _openProfile=openProfile;
openProfile=function(){
  _openProfile();
  var modal=$("modal");if(!modal)return;
  var sb=starBonusState(), st=donationState();
  var host=document.createElement("div");
  host.innerHTML=
    '<button class="bigBtn" id="profileGuildChat">💬 Guild Chat (simulated)'+
    (st.pending?" — donation open "+st.pendingLeft+"s":"")+"</button>"+
    '<button class="ghostBtn" id="profileSuggest">🔨 Builder Suggestions ('+
    buildersFree()+" builder(s) free)</button>"+
    "<p class='sub'>⭐ Daily Star Bonus: "+
    (sb.claimed?"claimed today ✔":sb.stars+"/"+STAR_BONUS_TARGET+
      " stars — win battles to earn +"+fmt(starBonusReward().gold)+" gold/elixir")+
    "<br>🌸 Obstacles on island: "+obstacleCount()+
    " — clear them for 💎; new ones sprout over time.</p>";
  modal.appendChild(host);
  $("profileGuildChat").addEventListener("click",openGuildChat);
  $("profileSuggest").addEventListener("click",openSuggestedUpgrades);
};

/* periodic checks from the home sim (throttled) */
var polishTickT=0;
var _updateHomeSim=updateHomeSim;
updateHomeSim=function(dt){
  _updateHomeSim(dt);
  polishTickT+=dt;
  if(polishTickT<4)return;
  polishTickT=0;
  if(!S||mode!=="home")return;
  try{checkDonation();spawnGemObstacle(false);}catch(e){}
};

/* debug/test API */
window.AoiPolish={computeLayoutPreset:computeLayoutPreset,applyLayoutPreset:applyLayoutPreset,
  undoLayoutPreset:undoLayoutPreset,quickTrain:quickTrain,saveArmyPreset:saveArmyPreset,
  grantBattleBonuses:grantBattleBonuses,starBonusState:starBonusState,
  leagueBonusFor:leagueBonusFor,requestDonation:requestDonation,checkDonation:checkDonation,
  spawnGemObstacle:spawnGemObstacle,suggestedUpgrades:suggestedUpgrades,
  openGuildChat:openGuildChat,openLayoutPreset:openLayoutPreset,
  setConfirmBypass:function(v){confirmBypass=!!v;}};
