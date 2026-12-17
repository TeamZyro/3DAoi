/* Aoi Kingdom — Helpers (Helper Hut) data, logic and screen
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ---- Helpers (Helper Hut): hire/upgrade with Aoi Crystals, assign on/off ---- */
var HELPER_DEFS={
  builder:{name:"Builder Helper",icon:"🧑‍🔧",color:"#ffb35c",
    desc:"Extra hands for your builders: +12% builder speed per level while assigned."},
  lab:{name:"Lab Helper",icon:"🧑‍🔬",color:"#19d3c5",
    desc:"A clever assistant in the Crystal Lab: +12% research speed per level while assigned."},
  apprentice:{name:"Apprentice Builder",icon:"👷",color:"#ffd21c",
    desc:"Takes a SECOND builder job at the same time (+1 builder slot) and adds +6% builder speed per level while assigned."},
  alchemist:{name:"Alchemist",icon:"🧙",color:"#c39aff",
    desc:"Converts resources once per day while assigned. Higher level = bigger conversions, including Dark Crystal and Aoi Crystals."}
};
var HELPER_ORDER=["builder","lab","apprentice","alchemist"];
var HELPER_COSTS=[25,40,60,90,130]; /* gems: hire, then upgrade to Lv 2..5 */
function defaultHelpers(){
  var h={};HELPER_ORDER.forEach(function(k){h[k]={lv:0,assigned:true};});
  h.alchemist.lastConvert="";
  return h;
}
function helperOf(kind){
  if(!S.helpers)S.helpers=defaultHelpers();
  if(!S.helpers[kind])S.helpers[kind]={lv:0,assigned:true};
  return S.helpers[kind];
}
function helperLevel(kind){return Math.max(0,Math.min(5,Math.floor(Number(helperOf(kind).lv)||0)));}
function helperActive(kind){var h=helperOf(kind);return h.lv>0&&h.assigned!==false;}
function helperHutBuilt(){return S.buildings.some(function(b){return b.type==="helperHut";});}
function builderHelperMul(){
  var m=1;
  if(helperActive("builder"))m+=0.12*helperLevel("builder");
  if(helperActive("apprentice"))m+=0.06*helperLevel("apprentice");
  return m;
}
function labHelperMul(){return helperActive("lab")?1+0.12*helperLevel("lab"):1;}
function apprenticeSlots(){return helperActive("apprentice")?1:0;}
function hireHelper(kind){
  var def=HELPER_DEFS[kind];if(!def)return false;
  if(!helperHutBuilt()){
    flashToast("🏠 Helpers live in the Helper Hut — build one in BUILD (Crystal Core Lv 4), then hire helpers here.");
    SFX.error();return false;
  }
  var h=helperOf(kind);
  if(h.lv>=5){flashToast(def.icon+" "+def.name+" is already MAX Level 5!");SFX.error();return false;}
  var cost=HELPER_COSTS[h.lv];
  if(S.gems<cost){flashToast(missingMsg({gems:cost}));SFX.error();return false;}
  S.gems-=cost;resFloat("gems",-cost);
  h.lv++;h.assigned=true;
  S.stats.helpersHired=(S.stats.helpersHired||0)+1;
  SFX.achievement();confetti();refreshHUD();saveGame();
  flashToast(def.icon+" "+def.name+" "+(h.lv===1?"hired":"upgraded")+" to Level "+h.lv+"! "+def.desc);
  checkAchievements();
  return true;
}
function toggleHelperAssign(kind){
  var h=helperOf(kind);
  if(h.lv<=0){flashToast(HELPER_DEFS[kind].icon+" Hire the "+HELPER_DEFS[kind].name+" first.");SFX.error();return false;}
  h.assigned=h.assigned===false?true:false;
  SFX.select();refreshHUD();saveGame();
  flashToast(HELPER_DEFS[kind].icon+" "+HELPER_DEFS[kind].name+" is now "+
    (h.assigned?"ASSIGNED ✔ (bonus active)":"resting (bonus off)")+".");
  return true;
}
function alchemyOptions(){
  var lv=helperLevel("alchemist");
  var amt=800+400*Math.max(0,lv-1);
  return [
    {id:"goldToElixir",label:"Gold → Elixir",desc:"Convert "+fmt(amt)+" gold into "+fmt(amt)+" elixir",
     can:function(){return S.gold>=amt&&S.elixir<capacity("elixir");},
     why:"Needs "+fmt(amt)+" gold and elixir storage space.",
     give:function(){S.gold-=amt;return "+"+fmt(gain("elixir",amt))+" elixir";}},
    {id:"elixirToGold",label:"Elixir → Gold",desc:"Convert "+fmt(amt)+" elixir into "+fmt(amt)+" gold",
     can:function(){return S.elixir>=amt&&S.gold<capacity("gold");},
     why:"Needs "+fmt(amt)+" elixir and gold storage space.",
     give:function(){S.elixir-=amt;return "+"+fmt(gain("gold",amt))+" gold";}},
    {id:"toDark",label:"Gold+Elixir → Dark Crystal",
     desc:"Convert "+fmt(amt/2)+" gold + "+fmt(amt/2)+" elixir into "+(30+15*lv)+" Dark Crystal (Core Lv 3+)",
     can:function(){return coreLevel()>=3&&S.gold>=amt/2&&S.elixir>=amt/2&&(S.dark||0)<capacity("dark");},
     why:"Needs Core Lv 3, "+fmt(amt/2)+" gold + elixir, and Dark Crystal storage space.",
     give:function(){S.gold-=amt/2;S.elixir-=amt/2;return "+"+fmt(gain("dark",30+15*lv))+" Dark Crystal";}},
    {id:"darkToGems",label:"Dark Crystal → Aoi Crystals",
     desc:"Convert "+(40+10*lv)+" Dark Crystal into "+(6+3*lv)+" Aoi Crystals (Core Lv 3+)",
     can:function(){return coreLevel()>=3&&(S.dark||0)>=40+10*lv;},
     why:"Needs Core Lv 3 and "+(40+10*lv)+" Dark Crystal.",
     give:function(){S.dark-=40+10*lv;gain("gems",6+3*lv);return "+"+(6+3*lv)+" Aoi Crystals";}}
  ];
}
function alchemyConvert(id){
  var h=helperOf("alchemist");
  if(h.lv<=0){flashToast("🧙 Hire the Alchemist in the Helper Hut first (Core Lv 4).");SFX.error();return false;}
  if(h.assigned===false){flashToast("🧙 The Alchemist is resting — assign her first, then convert.");SFX.error();return false;}
  if(h.lastConvert===dailyKey()){
    flashToast("🧙 The Alchemist already converted today — come back tomorrow for the next conversion.");
    SFX.error();return false;
  }
  var opt=alchemyOptions().filter(function(o){return o.id===id;})[0];
  if(!opt)return false;
  if(!opt.can()){flashToast("🧙 "+opt.why);SFX.error();return false;}
  var got=opt.give();
  h.lastConvert=dailyKey();
  S.stats.alchemyDone=(S.stats.alchemyDone||0)+1;
  SFX.achievement();confetti();refreshHUD();saveGame();
  flashToast("🧙 Alchemy complete: "+got+"! Next conversion tomorrow.");
  checkAchievements();
  return true;
}
function helpersHtml(){
  var hut=helperHutBuilt();
  var html="<p class='sub'>"+(hut?
    "Hire and upgrade helpers with Aoi Crystals, assign them to switch their bonus on or off. Bonuses are real: builder speed x"+
    builderSpeed().toFixed(2)+" · research speed x"+researchSpeed().toFixed(2)+
    " · builders "+buildersFree()+"/"+buildersTotal()+" free.":
    "🔒 Helpers live in the <b>Helper Hut</b> — build one in BUILD at Crystal Core Lv 4, then hire your team here.")+"</p>";
  HELPER_ORDER.forEach(function(kind){
    var def=HELPER_DEFS[kind],h=helperOf(kind),lv=h.lv;
    var cost=lv<5?HELPER_COSTS[lv]:null;
    var effect=kind==="builder"?"Now: +"+(12*lv)+"% builder speed":
      kind==="lab"?"Now: +"+(12*lv)+"% research speed":
      kind==="apprentice"?(lv>0?"Now: +1 builder slot, +"+(6*lv)+"% builder speed":"Now: no extra slot yet"):
      "Now: converts "+fmt(800+400*Math.max(0,lv-1))+" resources once per day";
    html+='<div class="campRow'+(lv>0?"":" locked")+'" style="border-color:'+def.color+'">'+
      '<div class="info"><b>'+def.icon+" "+def.name+'</b> '+
      (lv>0?'<span class="lvlTag">LV '+lv+" / 5</span> "+(h.assigned===false?
        '<span style="color:#ff8a8a;font-weight:900">RESTING</span>':
        '<span style="color:#5cf0b8;font-weight:900">ASSIGNED ✔</span>'):
        '<span style="color:#ffd76e;font-weight:900">NOT HIRED</span>')+
      "<small>"+def.desc+"<br>"+effect+"</small></div>"+
      '<div style="display:flex;flex-direction:column;gap:6px;flex:none">'+
      (lv>=5?'<button class="nextBtn" disabled>MAX LV 5</button>':
       '<button class="raidBtn" data-helper-hire="'+kind+'"'+(hut?"":" disabled")+">"+
       (lv===0?"Hire":"Upgrade ↑")+"<br>"+cost+" 💎</button>")+
      (lv>0?'<button class="nextBtn" data-helper-assign="'+kind+'">'+
        (h.assigned===false?"Assign ✔":"Rest")+"</button>":"")+
      "</div></div>";
  });
  var alch=helperOf("alchemist");
  if(alch.lv>0){
    html+="<h2 class='secTitle'>🧙 Alchemist — daily conversion "+
      (alch.lastConvert===dailyKey()?"(done today ✔)":"(ready!)")+"</h2>";
    alchemyOptions().forEach(function(opt){
      var ok=opt.can()&&alch.lastConvert!==dailyKey()&&alch.assigned!==false;
      html+='<div class="campRow'+(ok?"":" locked")+'"><div class="info"><b>'+opt.label+
        "</b><small>"+opt.desc+(ok?"":" · "+(alch.lastConvert===dailyKey()?
          "Already converted today — tomorrow again.":alch.assigned===false?
          "Alchemist is resting — assign her first.":opt.why))+"</small></div>"+
        '<button class="'+(ok?"raidBtn":"nextBtn")+'" data-alchemy="'+opt.id+'"'+(ok?"":" disabled")+">Convert</button></div>";
    });
  }
  return html;
}
function wireHelperButtons(reopen){
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-helper-hire]"),function(btn){
    btn.addEventListener("click",function(){
      if(hireHelper(btn.getAttribute("data-helper-hire")))reopen();
    });
  });
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-helper-assign]"),function(btn){
    btn.addEventListener("click",function(){
      if(toggleHelperAssign(btn.getAttribute("data-helper-assign")))reopen();
    });
  });
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-alchemy]"),function(btn){
    btn.addEventListener("click",function(){
      if(alchemyConvert(btn.getAttribute("data-alchemy")))reopen();
    });
  });
}
function openHelpers(){
  showModal("<h2>🏠 Helper Hut — Helpers</h2>"+helpersHtml()+
    '<button class="ghostBtn" id="helpersBack">← Back to Bag</button>');
  wireHelperButtons(openHelpers);
  $("helpersBack").addEventListener("click",function(){openInventory("helpers");});
  SFX.tap();
}

