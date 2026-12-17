/* Aoi Kingdom — Defense stats/modes, crafted defenses, revenge
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ---------- DEFENSE SYSTEM (CoC-like roles, original Aoi names) ----------
   Cannon: ground single-target melt. Crystal Tower: fast ground+air.
   Thunder: chain lightning x4. Mortar: long-range ground splash, blind spot.
   Sky Cannon: air-only devastation. Frost: slow aura. Petal: ground+air splash.
   Wind Fan: pushes flyers back, no damage. Hidden Spike: hidden fast zapper.
   Boom Tower: splash + explodes on death. Crossbow: long range, air/ground mode.
   Inferno: ramping beam, single/multi mode. Petal Scatter: cone splash+knockback.
   Spell Totem: slow/poison pulse. Sky Eagle: island-wide volleys after big deploy.
   Monolith: % max-HP beam. Crystal Core Lv4+: the Core itself is a weapon. */
var CORE_WEAPON={4:{dmg:54,rate:0.65,range:6.8},5:{dmg:72,rate:0.6,range:7.2},6:{dmg:92,rate:0.58,range:7.5},7:{dmg:112,rate:0.55,range:7.8},8:{dmg:138,rate:0.52,range:8.1}};
var DEF_MODES={
  crossbow:{def:"air",list:["air","ground"],
    label:{air:"AIR mode (ground + flying, range 8.4)",ground:"GROUND mode (range 10.2, cannot hit flyers)"}},
  inferno:{def:"single",list:["single","multi"],
    label:{single:"SINGLE mode (beam ramps up on one target)",multi:"MULTI mode (beams up to 4 troops)"}},
  spellTotem:{def:"slow",list:["slow","poison"],
    label:{slow:"SLOW mode (chills troops in range)",poison:"POISON mode (damage over time)"}}
};
function defMode(b){
  var m=DEF_MODES[b.type];if(!m)return null;
  return m.list.indexOf(b.mode)>=0?b.mode:m.def;
}
/* ---------- CRAFTED DEFENSES (Crafting Station, Core Lv 6) ----------
   One crafted defense active at a time, chosen from 3 options that rotate
   daily (the featured option is 25% cheaper). Crafting costs Spark Stones
   earned from raid/campaign stars and takes time; swapping the active
   crafted defense starts a 90s swap cooldown. */
var CRAFTED={
  heroHunter:{name:"Hero Hunter", dmg:52, range:8.0, rate:1.0, air:true, heroMul:2.6, cost:40,
    desc:"A long-range hunter crossbow that prefers heroes and deals x2.6 damage to the Queen and Warden. Ground & air."},
  hotCandle:{name:"Hot Candle", dmg:30, range:6.4, rate:1.6, air:false, patchDps:26, cost:30,
    desc:"Lobs burning wax that leaves a flaming patch on the ground — ground troops standing in it keep taking damage."},
  cakeLauncher:{name:"Cake Launcher", dmg:36, range:6.8, rate:1.5, air:true, splash:1.8, cost:30,
    desc:"Launches sticky celebration cakes: splash damage and every troop hit is slowed to 50% speed. Ground & air."}
};
var CRAFT_ORDER=["heroHunter","hotCandle","cakeLauncher"];
var CRAFT_SWAP_COOLDOWN_MS=90000;
function craftRotation(date){
  var d=date||new Date();
  var dayIdx=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
  var start=((dayIdx%CRAFT_ORDER.length)+CRAFT_ORDER.length)%CRAFT_ORDER.length;
  var order=CRAFT_ORDER.slice(start).concat(CRAFT_ORDER.slice(0,start));
  return {order:order,featured:order[0],dayIdx:dayIdx};
}
function craftCost(kind){
  var base=CRAFTED[kind].cost;
  return craftRotation().featured===kind?Math.ceil(base*0.75):base;
}
function craftTimeFor(){
  var st=typeof S!=="undefined"&&S?S.buildings.filter(function(b){return b.type==="craftStation";})[0]:null;
  return Math.max(12,25-3*((st?st.level:1)-1));
}
function craftSwapLeft(){
  if(!S||!S.craft)return 0;
  return Math.max(0,Math.ceil(((S.craft.swapReadyAt||0)-Date.now())/1000));
}
function craftedKindOf(b){return b&&b.type==="craftStation"?(b.crafted||null):null;}
function syncCraftStations(){
  if(!S||!S.craft)return;
  S.buildings.forEach(function(b){
    if(b.type==="craftStation")b.crafted=S.craft.active||null;
    /* home Revenge Tower tally crystals mirror the saved stack count
       (also after edit-cancel/load rebuild buildings from scratch) */
    if(b.type==="revengeTower")b.revengeStacks=S.revengeStacks||0;});
}
function grantSpark(n){
  if(!n)return 0;
  S.spark=(S.spark||0)+n;
  if(S.stats)S.stats.sparkEarned=(S.stats.sparkEarned||0)+n;
  return n;
}
function startCraft(kind){
  if(!CRAFTED[kind])return false;
  var st=buildingOf("craftStation");
  if(!st){flashToast("Build a Crafting Station first (BUILD shop, Core Lv 6)!");SFX.error();return false;}
  if(S.craft.crafting){flashToast("Already crafting the "+CRAFTED[S.craft.crafting].name+" — wait for it to finish!");SFX.error();return false;}
  if(S.craft.active===kind){flashToast("The "+CRAFTED[kind].name+" is already your active crafted defense!");SFX.error();return false;}
  if(S.craft.active&&craftSwapLeft()>0){
    flashToast("Swap cooldown: you can swap your crafted defense again in "+craftSwapLeft()+"s.");SFX.error();return false;}
  var cost=craftCost(kind);
  if((S.spark||0)<cost){
    flashToast("Not enough Spark Stones — you need "+(cost-(S.spark||0))+" more. Earn Spark Stones from raid and campaign stars!");SFX.error();return false;}
  S.spark-=cost;
  S.craft.crafting=kind;S.craft.craftT=0;S.craft.craftDur=craftTimeFor();
  if(S.craft.active)S.craft.swapReadyAt=Date.now()+CRAFT_SWAP_COOLDOWN_MS;
  SFX.hammer();refreshHUD();saveGame();
  flashToast("Crafting the "+CRAFTED[kind].name+"… ready in "+S.craft.craftDur+"s!");
  return true;
}
/* Revenge Tower: +18% damage per stack, max 5 stacks */
function revengeMul(stacks){return 1+0.18*Math.max(0,Math.min(5,stacks||0));}
var defStatsCache={};
function defStats(b){
  if(!b)return null;
  var mode=defMode(b)||"";
  var crafted=craftedKindOf(b)||"";
  var key=b.type+"|"+(b.level||1)+"|"+mode+"|"+crafted;
  if(key in defStatsCache)return defStatsCache[key];
  var result=null;
  if(b.type==="craftStation"){
    if(crafted&&CRAFTED[crafted]){
      var cd=CRAFTED[crafted];
      var cdmg=Math.round(cd.dmg*(1+0.3*((b.level||1)-1)));
      result={dmg:cdmg,rate:cd.rate,range:cd.range,dps:Math.round(cdmg/cd.rate),
        air:!!cd.air,airOnly:false,minRange:0,splash:cd.splash||0,chain:0,
        coreWeapon:false,mode:null,crafted:crafted};
    }
  }else if(b.type==="core"){
    var w=CORE_WEAPON[Math.min(CORE_MAX,b.level||1)];
    if(w)result={dmg:w.dmg,rate:w.rate,range:w.range,dps:Math.round(w.dmg/w.rate),
      air:true,airOnly:false,minRange:0,splash:1.1,chain:0,coreWeapon:true};
  }else{
    var t=TYPES[b.type];
    if(t&&(t.dmg||t.defense)){
      var dmg=Math.round((t.dmg||0)*(1+0.34*((b.level||1)-1)));
      result={dmg:dmg,rate:t.rate,range:t.range,dps:t.rate?Math.round(dmg/t.rate):0,
        air:!!t.air,airOnly:!!t.airOnly,minRange:t.minRange||0,
        splash:t.splash||0,chain:t.chain||0,coreWeapon:false,mode:mode||null};
      if(b.type==="crossbow"&&mode==="ground"){result.range=10.2;result.air=false;}
      if(b.type==="inferno")result.dps=mode==="multi"?55*(b.level||1):120+40*((b.level||1)-1);
      if(b.type==="monolith")result.dps=90+25*((b.level||1)-1);
      if(b.type==="skyEagle")result.dps=Math.round(dmg*3/t.rate);
      if(b.type==="windFan")result.dps=0;
      if(b.type==="spellTotem")result.dps=mode==="poison"?26+8*((b.level||1)-1):18;
    }
  }
  defStatsCache[key]=result;
  return result;
}
function defTargetsText(ds){
  return ds.airOnly?"Air only":ds.air?"Ground & air":"Ground only";
}
/* rearm cost paid (gold) when your own trap triggers in Test My Defense */
function trapRearmCost(type,level){
  var base={bomb:12,spring:16,crystalTrap:22,skyMine:28,airBurst:24,
    giantBoom:45,skeletonBell:40,tornadoJar:60,gigaBomb:120}[type]||15;
  return Math.round(base*(1+0.3*((level||1)-1)));
}

