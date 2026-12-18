/* Level-by-level progression: feature gates + Roadmap ("Next unlocks").
   Start small, buy/build everything as the Crystal Core levels up.
   Old saves are grandfathered: anything already built/progressed stays open. */
(function(){
"use strict";
var FEATURE_GATES={
  guild:{lv:3,label:"Guild",building:"guildHall"},
  league:{lv:2,label:"League"},
  medals:{lv:3,label:"Medal Shop"},
  builder:{lv:3,label:"Builder Base"},
  capital:{lv:4,label:"Guild Capital"},
  pets:{lv:5,label:"Pets",building:"petHouse"},
  festival:{lv:2,label:"Sakura Festival"}
};
function hasBuilding(t){return S&&S.buildings.some(function(b){return b.type===t;});}
function featureUnlocked(key){
  var g=FEATURE_GATES[key];if(!g||!S)return true;
  if(coreLevel()>=g.lv)return true;
  if(g.building&&hasBuilding(g.building))return true; /* old save */
  if(key==="builder"&&S.stats&&(S.stats.builderVersus||0)>0)return true;
  if(key==="capital"&&S.stats&&(S.stats.capitalRaids||0)>0)return true;
  if(key==="guild"&&S.stats&&(S.stats.guildRequests||0)>0)return true;
  return false;
}
var _coachRestoreT=null;
function gateToast(key){
  var g=FEATURE_GATES[key];
  /* coach sits at same spot as toast: hide it while toast shows */
  var coach=document.getElementById("coachMark");
  if(coach){coach.style.display="none";
    clearTimeout(_coachRestoreT);
    _coachRestoreT=setTimeout(function(){
      var c=document.getElementById("coachMark");
      if(c)c.style.display="";
    },2800);}
  flashToast("🔒 "+g.label+" unlocks at Crystal Core Lv "+g.lv+" — upgrade the Core! See MORE → Roadmap.");
  if(typeof SFX!=="undefined"&&SFX.error)SFX.error();
}
function unlockNamesAt(lv){
  var out=[];
  Object.keys(TYPES).forEach(function(k){var t=TYPES[k];
    if((t.coreReq||1)===lv&&!t.deco)out.push(t.name);});
  TROOP_ORDER.forEach(function(k){var t=TROOPS[k];
    if(t&&(t.coreReq||1)===lv&&!t.super)out.push(t.name);});
  SPELL_ORDER.forEach(function(k){var s=SPELLS[k];
    if(s&&(s.coreReq||1)===lv)out.push(s.name+" spell");});
  HERO_ORDER.forEach(function(k){if((HEROES[k].coreReq||1)===lv)out.push(HEROES[k].name+" hero");});
  Object.keys(FEATURE_GATES).forEach(function(k){
    if(FEATURE_GATES[k].lv===lv)out.push(FEATURE_GATES[k].label);});
  return out;
}
function nextQuest(){
  if(typeof ACHIEVEMENTS==="undefined")return null;
  for(var i=0;i<ACHIEVEMENTS.length;i++){var q=ACHIEVEMENTS[i];
    if(S.claimed&&S.claimed[q.id])continue;
    var v=0;try{v=q.get();}catch(e){}
    if(v<q.goal)return q;}
  return null;
}
function openRoadmap(){
  var cl=coreLevel(),html="<h2>🗺️ Roadmap — Next Unlocks</h2>"+
    "<p class='sub'>Crystal Core Lv <b>"+cl+" / 8</b> · Upgrade the Core, then buy &amp; build the new things in BUILD / ARMY.</p>";
  var nq=nextQuest();
  if(nq)html+="<div class='roadNext'>🎯 <b>Big jobs take hours — raid while builders work, or use Books/Potions/Finish Now. Next quest:</b> "+escHtml(nq.name)+
    "<br><small>"+escHtml(nq.desc)+" · reward +"+nq.reward+" 💎</small></div>";
  if(cl<8)html+="<div class='roadNext'>⬆️ <b>Core Lv "+(cl+1)+"</b> costs "+
    fmt(CORE_UPGRADE_COST[cl])+" gold · "+fmtDur(CORE_UPGRADE_TIME[cl])+
    (capacity("gold")<CORE_UPGRADE_COST[cl]?"<br><small>⚠ Build/upgrade a Gold Vault first — storage cap "+fmt(capacity("gold"))+"</small>":"")+"</div>";
  for(var lv=1;lv<=8;lv++){
    var names=unlockNamesAt(lv),state=lv<cl?"done":lv===cl?"now":"locked";
    html+="<div class='roadRow "+state+"'><div class='roadLv'>"+
      (state==="done"?"✔":state==="now"?"★":"🔒")+"<br>Lv "+lv+"</div>"+
      "<div class='roadBody'><b>"+(lv===1?"Your starting kingdom":
        "Unlocks at Core Lv "+lv)+"</b><br><small>"+
      escHtml(names.slice(0,14).join(" · "))+(names.length>14?" · +"+(names.length-14)+" more":"")+
      "</small></div></div>";
  }
  html+='<button class="ghostBtn" id="roadClose">✕ Close</button>';
  showModal(html);
  var c=document.getElementById("roadClose");
  if(c)c.addEventListener("click",function(){hideModal();SFX.tap();});
  SFX.tap();
}
window.openRoadmap=openRoadmap;
window.AoiProgression={gates:FEATURE_GATES,featureUnlocked:featureUnlocked,
  unlockNamesAt:unlockNamesAt,nextQuest:nextQuest,openRoadmap:openRoadmap};

/* --- MORE menu: Roadmap tile + locked tiles labelled --- */
var MORE_GATES={moreGuild:"guild",moreLeague:"league",moreMedals:"medals",
  moreBuilder:"builder",moreCapital:"capital",morePets:"pets"};
var _openMoreProg=window.openMoreMenu;
if(typeof _openMoreProg==="function"){
  window.openMoreMenu=function(){
    _openMoreProg.apply(this,arguments);
    var grids=document.querySelectorAll(".moreGrid");
    if(grids.length&&!document.getElementById("moreRoadmap")){
      var b=document.createElement("button");
      b.className="moreItem";b.id="moreRoadmap";
      b.innerHTML='<span class="miIcon">🗺️</span><span class="miWord">Roadmap</span><small>next unlocks</small>';
      b.addEventListener("click",function(){hideModal();openRoadmap();});
      grids[0].appendChild(b);
    }
    Object.keys(MORE_GATES).forEach(function(id){
      var el=document.getElementById(id),key=MORE_GATES[id];
      if(!el||featureUnlocked(key))return;
      el.classList.add("moreLocked");
      var small=el.querySelector("small");
      if(small)small.textContent="🔒 Unlocks at Core Lv "+FEATURE_GATES[key].lv;
      el.addEventListener("click",function(ev){
        ev.preventDefault();ev.stopImmediatePropagation();hideModal();gateToast(key);
      },true);
    });
  };
  /* simple-ui bound moreBtn to the ORIGINAL openMoreMenu before the
     fix/phone/progression wrappers existed, so locked tiles + Roadmap
     never appeared. Rebind (clone drops old listener) to wrapped fn. */
  var mb=document.getElementById("moreBtn");
  if(mb&&mb.parentNode){
    var mbClone=mb.cloneNode(true);
    mb.parentNode.replaceChild(mbClone,mb);
    mbClone.addEventListener("click",function(){window.openMoreMenu();});
  }
}
/* --- Profile: Roadmap button --- */
var _openProfileProg=window.openProfile;
if(typeof _openProfileProg==="function"){
  window.openProfile=function(){
    _openProfileProg.apply(this,arguments);
    var modal=document.getElementById("modal");
    if(!modal||document.getElementById("proRoadmap"))return;
    var b=document.createElement("button");
    b.className="proRow";b.id="proRoadmap";b.style.cssText="display:block;width:100%;margin:10px 0;padding:12px;font-size:15px;font-weight:800;text-align:center";
    b.textContent="🗺️ Roadmap — Next Unlocks (Core Lv "+coreLevel()+")";
    b.addEventListener("click",openRoadmap);
    var stats=modal.querySelector(".proStats");
    if(stats&&stats.parentNode)stats.parentNode.insertBefore(b,stats);
    else modal.appendChild(b);
  };
}
/* --- Hard gates on entry points (old saves grandfathered above) --- */
function wrapGate(name,key,argFn){
  var orig=window[name];if(typeof orig!=="function")return;
  window[name]=function(){
    var k=argFn?argFn.apply(null,arguments):key;
    if(k&&!featureUnlocked(k)){gateToast(k);return;}
    return orig.apply(this,arguments);
  };
}
wrapGate("openGuildChat","guild");
wrapGate("openLeagueDaily","league");
wrapGate("openMedalShop","medals");
wrapGate("openExpedition",null,function(tab){return tab==="capital"?"capital":"builder";});
/* Festival banner only from Core Lv 2 (visitor/chest stay as early fun) */
setInterval(function(){
  if(!S||featureUnlocked("festival"))return;
  var b=document.getElementById("festivalBanner");
  if(b)b.style.display="none";
},1500);
})();
