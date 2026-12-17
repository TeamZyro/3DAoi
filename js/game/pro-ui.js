/* Aoi Kingdom — professional UI layer: clean profile, consistent text.
   Loads after simple-ui.js, before boot.js. Overrides openProfile only;
   every destination from the old profile stays reachable. */
"use strict";

function proNum(n){
  n=Math.floor(n||0);
  if(n>=10000000)return (n/10000000).toFixed(1).replace(/\.0$/,"")+" Cr";
  if(n>=100000)return (n/100000).toFixed(1).replace(/\.0$/,"")+" L";
  if(n>=10000)return (n/1000).toFixed(1).replace(/\.0$/,"")+"k";
  return fmt(n);
}
function proBar(pct,cls){
  pct=Math.max(0,Math.min(100,Math.round(pct||0)));
  return '<div class="proBar '+(cls||"")+'"><i style="width:'+pct+'%"></i></div>';
}
function proRow(id,icon,label,hint,badge){
  return '<button class="proRow" id="'+id+'"><span class="proRowIc">'+icon+'</span>'+
    '<span class="proRowTx"><b>'+label+'</b>'+(hint?'<small>'+hint+'</small>':"")+'</span>'+
    (badge?'<span class="proBadge">'+badge+'</span>':"")+
    '<span class="proChev">›</span></button>';
}

openProfile=function(){
  ensureDaily();
  var lg=leagueFor(S.trophies), lv=levelOf();
  var xpCur=60*(lv-1)*(lv-1), xpNext=60*lv*lv;
  var xpPct=(S.xp-xpCur)/Math.max(1,xpNext-xpCur)*100;
  var claimedN=ACHIEVEMENTS.filter(function(a){return S.claimed[a.id];}).length;
  var readyN=claimReadyCount();
  var heroes=selectedHeroes();
  var sb=(typeof starBonusState==="function")?starBonusState():null;
  /* next 3 unfinished achievements, closest first */
  var nextAch=ACHIEVEMENTS.filter(function(a){return !S.claimed[a.id];})
    .map(function(a){var cur=0;try{cur=a.get()||0;}catch(e){}
      return {a:a,cur:Math.min(cur,a.goal),pct:a.goal?cur/a.goal*100:0};})
    .sort(function(x,y){return y.pct-x.pct;}).slice(0,3);
  var achHtml=nextAch.map(function(x){
    return '<div class="proAch"><div class="proAchTop"><b>'+escHtml(x.a.name)+'</b>'+
      '<span>'+proNum(x.cur)+' / '+proNum(x.a.goal)+'</span></div>'+
      '<small>'+escHtml(x.a.desc)+'</small>'+proBar(x.pct)+'</div>';
  }).join("");
  var html=
  '<div class="proHead">'+
    '<div class="proAvatar" style="--p:'+Math.round(xpPct)+'"><span>👑</span><b>'+lv+'</b></div>'+
    '<div class="proHeadTx">'+
      '<div class="proNameRow"><h2>'+escHtml(S.villageName||"Aoi Kingdom")+'</h2>'+
      '<button class="proEditBtn" id="proEditName" aria-label="Edit village name">✎</button></div>'+
      '<div class="proSub"><span class="leagueBadge" style="background:'+lg.color+'">'+escHtml(lg.short)+'</span>'+
      '<span>🏆 '+fmt(S.trophies)+'</span><span>Core Lv '+coreLevel()+'</span></div>'+
      proBar(xpPct,"xp")+
      '<small class="proXpTx">Level '+lv+' · '+fmt(Math.max(0,xpNext-S.xp))+' XP to Level '+(lv+1)+'</small>'+
    '</div>'+
  '</div>'+
  '<div class="proNameEdit" id="proNameEdit" style="display:none">'+
    '<input id="villageNameInput" maxlength="18" autocomplete="off" value="'+
      escHtml(S.villageName||"Aoi Kingdom")+'" aria-label="Village name">'+
    '<button id="villageNameSave">Save</button></div>'+
  '<div class="proStats">'+
    '<div><b>★ '+fmt(totalStars())+'</b><span>Stars</span></div>'+
    '<div><b>'+fmt(S.stats.wins||0)+'</b><span>Wins</span></div>'+
    '<div><b>'+fmt(S.stats.raids||0)+'</b><span>Raids</span></div>'+
    '<div><b>'+proNum(S.stats.lootStolen||0)+'</b><span>Loot won</span></div>'+
    '<div><b>'+heroes.length+' / 4</b><span>Heroes</span></div>'+
    '<div><b>'+claimedN+' / '+ACHIEVEMENTS.length+'</b><span>Quests</span></div>'+
  '</div>'+
  (sb?'<div class="proCard proBonus"><div class="proCardTop"><b>⭐ Daily Star Bonus</b><span>'+
      (sb.claimed?"Claimed ✓":sb.stars+" / "+STAR_BONUS_TARGET+" stars")+'</span></div>'+
      proBar(sb.claimed?100:sb.stars/STAR_BONUS_TARGET*100,"teal")+
      '<small>'+(sb.claimed?"Come back tomorrow for a new bonus.":"Win battles to earn bonus loot.")+'</small></div>':"")+
  '<h3 class="proSec">Progress</h3>'+
  '<div class="proCard">'+achHtml+
    '<button class="proLink" id="profileQuests">All quests'+
      (readyN?' · <b>'+readyN+' reward'+(readyN>1?"s":"")+' ready</b>':"")+' ›</button></div>'+
  '<h3 class="proSec">Guild</h3>'+
  '<div class="proCard proGuild"><span class="proRowIc">🏰</span>'+
    '<div class="proRowTx"><b>Sakura Guild</b><small>Practice guild · donations &amp; chat</small></div>'+
    '<button class="proMiniBtn" id="profileGuildChat">Open</button></div>'+
  '<h3 class="proSec">Kingdom</h3>'+
  '<div class="proMenu">'+
    proRow("profileLeague","🏆","League","Ladder & daily challenges")+
    proRow("profileHero","👑","Heroes","Gear & training",heroes.length?heroes.length+" ready":"")+
    proRow("profileBag","🎒","Backpack","Items, snacks & helpers",bagTotal()?bagTotal()+"":"")+
    proRow("profileMedals","🏅","Medal Shop","Spend raid medals",fmt(S.medals||0))+
    proRow("profileCollections","🎨","Collections","Skins, scenery & emotes")+
    proRow("profileSuggest","🔨","Builder Tips","Best upgrades now",buildersFree()?buildersFree()+" free":"")+
    proRow("profileBuilder","⛵","Builder Base","Versus battles","Hall Lv "+(S.builder?builderHallLevel():1))+
    proRow("profileCapital","🏰","Guild Capital","Districts & raids",proNum(S.capital?S.capital.gold:0))+
    proRow("profileEmote","😀","Emote",EMOTES[equippedEmote()].name,EMOTES[equippedEmote()].icon)+
  '</div>'+
  '<button class="ghostBtn proClose" id="profileClose">Close</button>';
  showModal(html,"proProfile");
  function on(id,fn){var el=$(id);if(el)el.addEventListener("click",fn);}
  on("proEditName",function(){
    var box=$("proNameEdit");box.style.display=box.style.display==="none"?"flex":"none";
    if(box.style.display==="flex")$("villageNameInput").focus();SFX.tap();});
  on("villageNameSave",function(){
    S.villageName=cleanVillageName($("villageNameInput").value);
    refreshHUD();saveGame();SFX.achievement();
    flashToast("Village renamed to "+S.villageName+".");openProfile();});
  on("profileQuests",openAchievements);
  on("profileLeague",openLeagueDaily);
  on("profileBuilder",function(){hideModal();openExpedition("builder");});
  on("profileCapital",function(){hideModal();openExpedition("capital");});
  on("profileHero",openHero);
  on("profileMedals",openMedalShop);
  on("profileBag",function(){openInventory("items");});
  on("profileCollections",function(){openInventory("collections");});
  on("profileEmote",function(){playEmote(equippedEmote());});
  on("profileGuildChat",function(){if(typeof openGuildChat==="function")openGuildChat();});
  on("profileSuggest",function(){if(typeof openSuggestedUpgrades==="function")openSuggestedUpgrades();});
  on("profileClose",function(){hideModal();SFX.tap();});
  SFX.tap();
};

/* Consistent button verbs + tidy text in every modal/sheet.
   Only exact label swaps; game logic and ids untouched. */
var PRO_LABELS={
  "Close":"Close","CLAIM":"Claim","Claim":"Claim","Save Name":"Save",
  "Return Home":"Home","Back to Attack":"Back","Finish Now":"Finish now",
  "Remove All":"Clear all","Save Layout":"Save layout","Cancel":"Cancel"
};
function proTidy(root){
  if(!root||!root.querySelectorAll)return;
  Array.prototype.forEach.call(root.querySelectorAll("button"),function(b){
    var t=(b.textContent||"").trim();
    if(PRO_LABELS[t]&&b.children.length===0)b.textContent=PRO_LABELS[t];
  });
}
var _showModal=showModal;
showModal=function(html,cls){_showModal(html,cls);proTidy($("modal"));};
if(typeof openSheet==="function"){
  var _openSheet=openSheet;
  openSheet=function(kind){_openSheet(kind);proTidy($("sheet"));};
}
window.AoiPro={proNum:proNum,openProfile:openProfile};
