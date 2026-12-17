/* Aoi Kingdom — screenshot-review fixes. Loads after pro-ui.js, before boot.js.
   One tutorial (coach marks), pro profile actually opens, tabbed shop/army,
   fit-content modals with X, camera fits the village. */
"use strict";

/* ---------- 1) ONE tutorial: coach marks only, pink banner dead ---------- */
showTutorial=function(){hideToast();};
if(typeof tutorialStep!=="undefined"&&tutorialStep<99){tutorialStep=99;}
var _showCoachFix=showCoach;
showCoach=function(){
  var modalOpen=$("modalWrap")&&$("modalWrap").style.display&&$("modalWrap").style.display!=="none";
  var sheetOpen=$("sheet")&&$("sheet").style.display==="block";
  var infoOpen=$("infoPanel")&&$("infoPanel").style.display==="block";
  if(modalOpen||sheetOpen||infoOpen){setTimeout(showCoach,1500);return;}
  _showCoachFix();
};
/* simple-ui scheduled the ORIGINAL showCoach by reference: if it fires while
   a panel is open, remove it and retry through the guarded version. */
if(window.MutationObserver){
  new MutationObserver(function(){
    var c=document.getElementById("coachMark");if(!c)return;
    var open=($("modalWrap")&&$("modalWrap").style.display&&$("modalWrap").style.display!=="none")||
      ($("sheet")&&$("sheet").style.display==="block")||
      ($("infoPanel")&&$("infoPanel").style.display==="block");
    if(open){c.remove();setTimeout(showCoach,1500);}
  }).observe(document.body,{childList:true});
}

/* ---------- 2) Profile chip opens PRO profile (old listener was bound
   to the pre-override function), X top-right, zero stats hidden ---------- */
(function(){
  var tag=$("villageTag");
  if(tag&&tag.parentNode){
    var clone=tag.cloneNode(true);
    tag.parentNode.replaceChild(clone,tag);
    clone.addEventListener("click",function(){openProfile();});
    clone.addEventListener("keydown",function(e){
      if(e.key==="Enter"||e.key===" "){e.preventDefault();openProfile();}});
  }
})();
function addModalX(){
  var m=$("modal");if(!m||m.querySelector(".modalX"))return;
  var x=document.createElement("button");x.className="modalX";x.textContent="✕";
  x.setAttribute("aria-label","Close");
  x.addEventListener("click",function(){hideModal();SFX.tap();});
  m.insertBefore(x,m.firstChild);
}
var _openProfileFix=openProfile;
openProfile=function(){
  _openProfileFix();
  addModalX();
  var gridEl=document.querySelector(".proStats");
  var stats=gridEl?gridEl.children:[],visible=0;
  Array.prototype.forEach.call(stats,function(d){
    var b=d.querySelector("b"),v=b?b.textContent.replace(/[^0-9]/g,""):"";
    if(v===""||parseInt(v,10)===0)d.style.display="none";else visible++;
  });
  if(gridEl&&visible===0)gridEl.style.display="none";
};

/* ---------- 3) MORE + ATTACK modals: X, fit content, hierarchy ---------- */
var _openMoreFix=openMoreMenu;
openMoreMenu=function(){
  _openMoreFix();
  var m=$("modal");if(m)m.classList.add("moreModal");
  addModalX();
  var ghost=$("moreClose");if(ghost)ghost.remove();
};
var _openAttackFix=openEnemySelect;
openEnemySelect=function(){
  _openAttackFix();
  var m=$("modal");if(!m||!$("atkMatch"))return;
  m.classList.add("attackModal");
  addModalX();
  var match=$("atkMatch"),story=$("atkStory"),practice=$("atkPractice");
  match.classList.add("choicePrimary");
  var row=document.createElement("div");row.className="choiceRow";
  if(match.parentNode)match.parentNode.insertBefore(row,match.nextSibling);
  if(story)row.appendChild(story);
  if(practice)row.appendChild(practice);
  var ghost=$("atkClose");if(ghost)ghost.remove();
};

/* ---------- 4) BUILD shop tabs + locked collapsed + unlocks collapsed ---------- */
var SHOP_CATS={
  Defense:["cannon","tower","thunder","mortar","skyCannon","frostTower","petalTower","windFan","hiddenSpike","boomTower","crossbow","twinArcher","ricochet","inferno","petalScatter","multiGear","flameSpitter","craftStation","spellTotem","skyEagle","stormWizard","spikyTower","revengeTower","monolith","firecracker","bomb","spring","crystalTrap","skyMine","airBurst","giantBoom","skeletonBell","tornadoJar","gigaBomb","wall","guardianShrine"],
  Army:["barracks","camp","lab","spellForge","guildHall","heroHall","workshop","blacksmith","helperHut","petHouse","darkBarracks","squadBarracks","darkSpellForge","hut"],
  Resources:["goldMine","elixirCol","goldStore","elixirStore","crystalVault","darkDrill","darkVault"]
};
var shopTab="Defense";
function shopCatOf(type){
  for(var c in SHOP_CATS)if(SHOP_CATS[c].indexOf(type)>=0)return c;
  return "Decor";
}
var _renderShopFix=renderShop;
renderShop=function(){
  _renderShopFix();
  var body=$("sheetBody");if(!body)return;
  $("sheetSub").textContent="Core Lv "+coreLevel()+" · Builders free "+buildersFree()+"/"+buildersTotal()+
    " · Tap a card, then tap an empty spot.";
  var unlock=body.querySelector(".unlockPanel");
  var cards=Array.prototype.slice.call(body.querySelectorAll("[data-build]"));
  var grid=body.querySelector(".cardGrid");
  if(grid)grid.remove();
  var tabs=document.createElement("div");tabs.className="fixTabs";
  var panes={},locked=[];
  ["Defense","Army","Resources","Decor"].forEach(function(cat){
    var btn=document.createElement("button");
    btn.textContent=cat;btn.className="fixTab"+(cat===shopTab?" sel":"");
    btn.addEventListener("click",function(){shopTab=cat;renderShop();SFX.tap();});
    tabs.appendChild(btn);
    var pane=document.createElement("div");
    pane.className="cardGrid fixPane";
    pane.style.display=cat===shopTab?"grid":"none";
    panes[cat]=pane;
  });
  cards.forEach(function(card){
    if(card.classList.contains("lockedCard"))locked.push(card);
    else panes[shopCatOf(card.getAttribute("data-build"))].appendChild(card);
  });
  body.appendChild(tabs);
  ["Defense","Army","Resources","Decor"].forEach(function(cat){body.appendChild(panes[cat]);});
  if(locked.length){
    var det=document.createElement("details");det.className="fixLocked";
    var sum=document.createElement("summary");
    sum.textContent="🔒 Locked — upgrade Core ("+locked.length+")";
    det.appendChild(sum);
    var lg=document.createElement("div");lg.className="cardGrid";
    locked.forEach(function(c){lg.appendChild(c);});
    det.appendChild(lg);body.appendChild(det);
  }
  if(unlock){
    var det2=document.createElement("details");det2.className="fixLocked";
    var sum2=document.createElement("summary");
    sum2.textContent="Crystal Core unlocks (Lv "+coreLevel()+" / 8)";
    det2.appendChild(sum2);det2.appendChild(unlock);body.appendChild(det2);
  }
};

/* ---------- 5) ARMY tabs: Troops / Spells / Heroes / Siege ---------- */
var armyTab="Troops";
var _renderArmyFix=renderArmy;
renderArmy=function(){
  _renderArmyFix();
  var body=$("sheetBody");if(!body)return;
  $("sheetTitle").textContent="Army";
  $("sheetSub").textContent="Camp "+housingUsed()+" / "+campCapacity()+
    " · Spells "+spellsHeld()+" / "+spellCapacity()+
    (S.queue.length?" · Training "+S.queue.length:"");
  var kids=Array.prototype.slice.call(body.children);
  var presetHost=null,groups={Troops:[],Spells:[],Heroes:[],Siege:[]},cur="Troops";
  kids.forEach(function(el){
    if(!presetHost&&el.querySelector&&el.querySelector("[data-preset-save]")){presetHost=el;return;}
    if(el.classList&&el.classList.contains("secTitle")){
      var t=el.textContent;
      if(/Spell/.test(t))cur="Spells";
      else if(/Hero/.test(t))cur="Heroes";
      else if(/Siege|Squad|Backpack/.test(t))cur="Siege";
      else cur="Troops";
    }
    groups[cur].push(el);
  });
  kids.forEach(function(el){el.remove();});
  if(presetHost){presetHost.className="presetHost";body.appendChild(presetHost);}
  var tabs=document.createElement("div");tabs.className="fixTabs";
  ["Troops","Spells","Heroes","Siege"].forEach(function(cat){
    var btn=document.createElement("button");
    btn.textContent=cat;btn.className="fixTab"+(cat===armyTab?" sel":"");
    btn.addEventListener("click",function(){armyTab=cat;renderArmy();SFX.tap();});
    tabs.appendChild(btn);
  });
  body.appendChild(tabs);
  ["Troops","Spells","Heroes","Siege"].forEach(function(cat){
    var pane=document.createElement("div");pane.className="fixPane";
    pane.style.display=cat===armyTab?"block":"none";
    groups[cat].forEach(function(el){pane.appendChild(el);});
    body.appendChild(pane);
  });
};

/* ---------- 6) Camera fits the village by default ---------- */
homeDist=function(){return window.innerWidth<window.innerHeight?58:42;};
battleDist=function(){return window.innerWidth<window.innerHeight?52:42;};
if(typeof camTarget!=="undefined")camTarget.set(0,0,0);

window.AoiFix={shopCatOf:shopCatOf};
