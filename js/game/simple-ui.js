/* Aoi Kingdom — SIMPLE UI: 4 big buttons, everything else in MORE.
   Loaded after polish3.js, before boot.js. Overrides navigation only. */
"use strict";

/* ---------- 1) Home bar: ATTACK / BUILD / ARMY / MORE ---------- */
(function(){
  var bar=document.getElementById("homeBar");
  if(bar){
    bar.innerHTML=
      '<button id="attackBtn">⚔️ ATTACK</button>'+
      '<button class="sideBtn" id="buildBtn">🔨 BUILD</button>'+
      '<button class="sideBtn" id="armyBtn">🪖 ARMY<small id="armyCount">0 troops</small></button>'+
      '<button class="sideBtn" id="moreBtn">☰ MORE</button>';
    document.getElementById("attackBtn").addEventListener("click",function(){openEnemySelect();});
    document.getElementById("buildBtn").addEventListener("click",function(){SFX.tap();openSheet("shop");});
    document.getElementById("armyBtn").addEventListener("click",function(){SFX.tap();openSheet("army");});
    document.getElementById("moreBtn").addEventListener("click",openMoreMenu);
  }
  /* travel buttons now live in MORE > Worlds */
  var tv=document.getElementById("travelBtns");
  if(tv)tv.style.display="none";
})();

/* ---------- 2) MORE menu: grouped, icon + 1 word + tiny hint ---------- */
function moreItem(id,icon,word,hint){
  return '<button class="moreItem" id="'+id+'"><span class="miIcon">'+icon+'</span>'+
    '<span class="miWord">'+word+'</span><small>'+hint+'</small></button>';
}
function openMoreMenu(){
  if(typeof mode!=="undefined"&&mode!=="home")return;
  SFX.tap();
  var html="<h2>☰ More</h2>"+
    "<div class='moreGroup'>Village</div><div class='moreGrid'>"+
      moreItem("moreEdit","✋","Edit","move buildings")+
      moreItem("moreBag","🎒","Bag","items & potions")+
      moreItem("moreProfile","👤","Profile","quests & stars")+
    "</div><div class='moreGroup'>Army</div><div class='moreGrid'>"+
      moreItem("moreTrain","🪖","Train","make troops")+
      moreItem("moreHeroes","👑","Heroes","level & gear")+
      moreItem("morePets","🐾","Pets","hero friends")+
      moreItem("moreSpells","✨","Spells","brew magic")+
    "</div><div class='moreGroup'>Social</div><div class='moreGrid'>"+
      moreItem("moreGuild","💬","Guild","chat & troops")+
      moreItem("moreLeague","🏆","League","rank & war")+
      moreItem("moreMedals","🏅","Medals","spend medals")+
      moreItem("moreLog","🛡️","Defense","attack log")+
    "</div><div class='moreGroup'>Worlds</div><div class='moreGrid'>"+
      moreItem("moreBuilder","⛵","Builder","2nd village")+
      moreItem("moreCapital","🏰","Capital","guild city")+
      moreItem("moreSettings","⚙️","Settings","sound & help")+
    "</div>"+
    '<button class="ghostBtn" id="moreClose">✕ Close</button>';
  showModal(html);
  function on(id,fn){var el=document.getElementById(id);if(el)el.addEventListener("click",function(){hideModal();fn();});}
  on("moreEdit",function(){enterEditMode();});
  on("moreBag",function(){openInventory("items");});
  on("moreProfile",function(){openProfile();});
  on("moreTrain",function(){openSheet("army");});
  on("moreHeroes",function(){openHeroHallScreen();});
  on("morePets",function(){openBuildingScreen("petHouse");});
  on("moreSpells",function(){openBuildingScreen("spellForge");});
  on("moreGuild",function(){openGuildChat();});
  on("moreLeague",function(){openLeagueDaily();});
  on("moreMedals",function(){openMedalShop();});
  on("moreLog",function(){openDefenseLog();});
  on("moreBuilder",function(){openExpedition("builder");});
  on("moreCapital",function(){openExpedition("capital");});
  on("moreSettings",function(){var b=document.getElementById("settingsBtn");if(b)b.click();});
  var c=document.getElementById("moreClose");
  if(c)c.addEventListener("click",function(){hideModal();SFX.tap();});
}

/* ---------- 3) Attack screen: 3 clear choices ---------- */
var _openEnemySelect=openEnemySelect;
openEnemySelect=function(){
  if(typeof editMode!=="undefined"&&editMode){flashToast("Tap DONE first, then ATTACK.");SFX.error();return;}
  if(armyTotal()===0){flashToast("Army is empty! Tap ARMY, train troops.");SFX.error();openSheet("army");return;}
  closeSheet();closeInfo();if(typeof cancelPlacement==="function")cancelPlacement();
  var stars=(typeof storyStarsTotal==="function")?storyStarsTotal():0;
  var html="<h2>⚔️ Attack</h2><p class='sub'>Army ready: <b>"+armyTotal()+" troops</b> · 🏆 "+fmt(S.trophies)+"</p>"+
    '<button class="choiceBtn story" id="atkStory"><span class="chIcon">🗺️</span><span class="chMain">Story<small>30 levels · '+stars+'/90 ★ · loot + stars</small></span></button>'+
    '<button class="choiceBtn match" id="atkMatch"><span class="chIcon">⚔️</span><span class="chMain">Find Match<small>win loot + trophies</small></span></button>'+
    '<button class="choiceBtn practice" id="atkPractice"><span class="chIcon">🛡️</span><span class="chMain">Practice<small>test your defense · no loot lost</small></span></button>'+
    '<button class="ghostBtn" id="atkClose">✕ Close</button>';
  showModal(html);
  document.getElementById("atkStory").addEventListener("click",openStoryMap);
  document.getElementById("atkMatch").addEventListener("click",openMatchmaking);
  document.getElementById("atkPractice").addEventListener("click",function(){hideModal();startDefenseTest();});
  document.getElementById("atkClose").addEventListener("click",function(){hideModal();SFX.tap();});
  SFX.tap();
};

/* ---------- 4) Edit toolbar: Move / Walls / Erase / Layouts / Done ---------- */
var _renderEditToolsSimple=renderEditTools;
renderEditTools=function(){
  _renderEditToolsSimple(); /* keeps slots/erase/scout/presets wired underneath */
  var host=document.getElementById("editTools");if(!host)return;
  /* wrap the detailed tools behind Layouts toggle */
  if(host.querySelector(".editSimpleBar"))return;
  var detail=document.createElement("div");
  detail.className="editDetail";detail.style.display="none";
  while(host.firstChild)detail.appendChild(host.firstChild);
  var bar=document.createElement("div");bar.className="editSimpleBar";
  bar.innerHTML=
    '<button id="toolMove">✋ Move</button>'+
    '<button id="toolWalls">🧱 Walls</button>'+
    '<button id="toolErase">🧹 Erase</button>'+
    '<button id="toolLayouts">🗂️ Layouts</button>';
  host.appendChild(bar);host.appendChild(detail);
  function setTool(t){
    if(typeof editTool!=="undefined")editTool=t;
    flashToast(t==="erase"?"ERASE: tap a building to put it in the tray.":
      t==="walls"?"WALLS: pick Wall in the tray, drag to draw.":
      "MOVE: drag any building to a new spot.");
    SFX.tap();
  }
  bar.querySelector("#toolMove").addEventListener("click",function(){setTool("move");});
  bar.querySelector("#toolWalls").addEventListener("click",function(){setTool("move");});
  bar.querySelector("#toolErase").addEventListener("click",function(){
    var b=detail.querySelector("#editEraseBtn");if(b)b.click();else setTool("erase");});
  bar.querySelector("#toolLayouts").addEventListener("click",function(){
    detail.style.display=detail.style.display==="none"?"block":"none";SFX.tap();});
  /* Save button reads DONE */
  var sv=document.getElementById("editSave");if(sv)sv.textContent="✓ Done";
  var rm=document.getElementById("editRemoveAll");if(rm)rm.textContent="Clear All";
};

/* ---------- 5) Building panel: 1 line + ? for details, max 3 buttons ---------- */
var _selectBuilding=selectBuilding;
selectBuilding=function(b){
  _selectBuilding(b);
  var desc=document.getElementById("infoDesc");
  if(desc&&desc.textContent.length>90){
    var full=desc.textContent;
    var first=full.split(". ")[0]+".";
    desc.innerHTML="";
    var span=document.createElement("span");span.textContent=first+" ";
    var q=document.createElement("button");q.className="infoQ";q.textContent="? More";
    q.addEventListener("click",function(){desc.textContent=full;});
    desc.appendChild(span);desc.appendChild(q);
  }
  var btns=document.getElementById("infoBtns");
  if(btns){
    var kids=Array.prototype.slice.call(btns.querySelectorAll("button"));
    /* keep Collect / Upgrade / Move first, hide extras behind ? already shown */
    kids.slice(3).forEach(function(k){k.style.display="none";});
    if(kids.length>3){
      var more=document.createElement("button");more.className="infoQ";more.textContent="…";
      more.addEventListener("click",function(){
        kids.slice(3).forEach(function(k){k.style.display="";});more.remove();});
      btns.appendChild(more);
    }
  }
};

/* ---------- 6) Coach marks: ATTACK -> BUILD -> ARMY, once ---------- */
var COACH=[
  {btn:"armyBtn",text:"👆 1. Tap ARMY — train a few troops (fast + cheap)."},
  {btn:"attackBtn",text:"👆 2. Tap ATTACK → Story 1 — win your first loot!"},
  {btn:"buildBtn",text:"👆 3. Tap BUILD — spend loot on a new building."},
  {btn:"moreBtn",text:"👆 Everything else is in MORE."}
];
function coachStep(){
  try{return parseInt(localStorage.getItem("aoiCoach")||"0",10)||0;}catch(e){return 99;}
}
function showCoach(){
  var i=coachStep();
  var old=document.getElementById("coachMark");if(old)old.remove();
  document.querySelectorAll(".coachGlow").forEach(function(el){el.classList.remove("coachGlow");});
  if(i>=COACH.length)return;
  if(typeof mode!=="undefined"&&mode!=="home")return;
  var target=document.getElementById(COACH[i].btn);if(!target)return;
  target.classList.add("coachGlow");
  var box=document.createElement("div");box.id="coachMark";
  box.innerHTML="<span>"+COACH[i].text+"</span><button id='coachOk'>OK</button><button id='coachSkip'>Skip</button>";
  document.body.appendChild(box);
  function next(skip){
    try{localStorage.setItem("aoiCoach",String(skip?COACH.length:i+1));}catch(e){}
    showCoach();
  }
  box.querySelector("#coachOk").addEventListener("click",function(){next(false);});
  box.querySelector("#coachSkip").addEventListener("click",function(){next(true);});
  target.addEventListener("click",function h(){
    target.removeEventListener("click",h);
    if(coachStep()===i)next(false);
  });
}
setTimeout(showCoach,2500);

window.AoiSimple={openMoreMenu:openMoreMenu,showCoach:showCoach,coachStep:coachStep};
