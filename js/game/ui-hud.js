/* Aoi Kingdom — HUD, shop/army sheets, menus
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ============================== HUD / UI ============================== */
var $=function(id){return document.getElementById(id);};
function fmt(n){return Math.floor(n).toLocaleString("en-IN");}
function fmtCap(n){n=Math.floor(n);if(n>=100000)return "/ "+(n/100000).toFixed(1).replace(/\.0$/,"")+"L";
  if(n>=1000)return "/ "+(n/1000).toFixed(1).replace(/\.0$/,"")+"k";return "/ "+n;}
/* Phone HUD pills are ~65px at 360px wide: compact big numbers so they
   never ellipsis-truncate (exact value kept in the pill title). */
function fmtHud(n){n=Math.floor(n);
  if(n>=100000)return (n/100000).toFixed(1).replace(/\.0$/,"")+"L";
  if(n>=10000)return (n/1000).toFixed(1).replace(/\.0$/,"")+"k";
  return fmt(n);}
function popEl(el,cls){
  if(!el)return;
  el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);
}
var hudAnim=null; /* collect count-up: {res,from,to,t0} */
function hudShown(res){
  if(hudAnim&&hudAnim.res===res){
    var k=Math.min(1,(performance.now()-hudAnim.t0)/620);
    var e=1-Math.pow(1-k,3);
    return hudAnim.from+(hudAnim.to-hudAnim.from)*e;
  }
  return S[res];
}
function refreshHUD(){
  $("goldNum").textContent=fmtHud(hudShown("gold"));
  $("elixirNum").textContent=fmtHud(hudShown("elixir"));
  $("gemNum").textContent=fmtHud(hudShown("gems"));
  var dn=$("darkNum");if(dn)dn.textContent=fmtHud(hudShown("dark"));
  var gb=$("goldBar");if(gb)gb.title="Gold "+fmt(S.gold);
  var eb=$("elixirBar");if(eb)eb.title="Elixir "+fmt(S.elixir);
  var dc=$("darkCap");if(dc)dc.textContent=coreLevel()>=3?fmtCap(capacity("dark")):"Lv 3";
  $("trophyNum").textContent=fmt(S.trophies);
  $("lvlNum").textContent=levelOf();
  var vn=$("villageName");if(vn)vn.textContent=S.villageName||"Aoi Kingdom";
  $("goldCap").textContent=fmtCap(capacity("gold"));
  $("elixirCap").textContent=fmtCap(capacity("elixir"));
  $("armyCount").textContent=armyTotal()+" troops";
  var bc=$("bagCount");if(bc)bc.textContent=bagTotal()+" items";
  var lb=$("leagueBadge");
  if(lb){var lg=leagueFor(S.trophies);lb.textContent=lg.short;lb.style.background=lg.color;}
  var bn=$("builderNum");if(bn)bn.textContent=buildersFree()+"/"+buildersTotal();
  updateClaimDots();
}
function claimReadyCount(){
  var n=0;
  if(typeof ACHIEVEMENTS!=="undefined"&&Array.isArray(ACHIEVEMENTS))
    n+=ACHIEVEMENTS.filter(function(a){return !S.claimed[a.id]&&a.get()>=a.goal;}).length;
  if(typeof builderQuestReadyCount==="function")n+=builderQuestReadyCount();
  if(S.daily&&Array.isArray(S.daily.tasks))
    n+=S.daily.tasks.filter(function(t){
      var d=typeof dailyDef==="function"?dailyDef(t.id):null;
      return d&&!t.claimed&&t.progress>=d.goal();}).length;
  return n;
}
function updateClaimDots(){
  var n=claimReadyCount();
  ["claimDot","claimDot2"].forEach(function(id){
    var el=$(id);if(!el)return;
    el.textContent=n>9?"9+":String(n);
    el.classList.toggle("on",n>0);
  });
}
var RES_META={gold:{name:"gold",col:"#ffc21c",bar:"goldBar"},
  elixir:{name:"elixir",col:"#ff4fa3",bar:"elixirBar"},
  gems:{name:"Aoi Crystals",col:"#19d3c5",bar:"gemBar"},
  dark:{name:"Dark Crystal",col:"#b07fe8",bar:"darkBar"},
  medals:{name:"Raid Medals",col:"#ffd76e",bar:"gemBar"},
  spark:{name:"Spark Stones",col:"#19d3c5",bar:"gemBar"}};
function costHtml(cost){
  var out=[];
  for(var k in cost){
    var col=(RES_META[k]||{}).col||"#19d3c5";
    out.push('<span class="cost"><span class="dot" style="background:'+col+'"></span>'+fmt(cost[k])+
      (k==="dark"?' <small>Dark</small>':k==="medals"?' <small>Medals</small>':k==="spark"?' <small>Spark Stones</small>':"")+"</span>");
  }
  return out.join(" ");
}
function grantOres(petal,moon,star){
  if(!S.ores)S.ores={petal:0,moon:0,star:0};
  S.ores.petal+=petal||0;S.ores.moon+=moon||0;S.ores.star+=star||0;
  S.stats.oresEarned=(S.stats.oresEarned||0)+(petal||0)+(moon||0)+(star||0);
}
function grantMedals(n){
  if(!n)return 0;S.medals=(S.medals||0)+n;
  S.stats.medalsEarned=(S.stats.medalsEarned||0)+n;return n;
}
function oreText(){
  var o=S.ores||{petal:0,moon:0,star:0};
  return "🌸 Petal Ore "+fmt(o.petal)+" · 🌙 Moon Ore "+fmt(o.moon)+" · ⭐ Star Ore "+fmt(o.star);
}
function canAfford(cost){for(var k in cost)if((S[k]||0)<cost[k])return false;return true;}
function missingMsg(cost){
  for(var k in cost){
    if(S[k]>=cost[k])continue;
    var name=(RES_META[k]||{}).name||k;
    var miss=cost[k]-(S[k]||0);
    if(k==="gems")return "Not enough Aoi Crystals — you need "+miss+" more. Clear trees/rocks, finish quests (tap your village name, then Quests) or claim the daily reward.";
    if(k==="medals")return "Not enough Raid Medals — you need "+miss+" more. Earn medals from battle stars, campaign wins and league tier-ups.";
    if(k==="spark")return "Not enough Spark Stones — you need "+miss+" more. Earn Spark Stones from raid and campaign stars!";
    if(k==="dark"&&coreLevel()<3)return "🔒 Dark Crystal unlocks at Crystal Core Lv 3 — upgrade the Core, then build a Dark Crystal Drill in BUILD.";
    if(cost[k]>capacity(k))return "Your "+name+" storage is too small: capacity "+fmt(capacity(k))+" but this costs "+fmt(cost[k])+
      ". Build or upgrade a "+(k==="gold"?"Gold Vault":k==="dark"?"Dark Crystal Vault":"Elixir Tank")+
      (k!=="dark"&&coreLevel()>=4?" (or a Crystal Vault — it stores both!)":"")+" in BUILD first!";
    return "Not enough "+name+" — you need "+miss+" more. Collect from your "+
      (k==="gold"?"Gold Mines":k==="dark"?"Dark Crystal Drill":"Elixir Springs")+
      ", or win loot in ATTACK (Campaign / Raid).";
  }
  return "Not enough resources.";
}
function resFloat(res,amt){
  if(!amt)return;
  var barEl=$((RES_META[res]||{}).bar||"gemBar");
  if(!barEl)return;
  var r=barEl.getBoundingClientRect();
  var el=document.createElement("div");el.className="resFloat";
  el.textContent=(amt>0?"+":"−")+fmt(Math.abs(amt))+" "+
    (res==="gold"?"Gold":res==="elixir"?"Elixir":res==="dark"?"Dark Crystal":res==="medals"?"Medals":"💎");
  el.style.color=amt>0?(res==="gold"?"#ffd76e":res==="elixir"?"#ff8fd0":res==="dark"?"#d9b8ff":"#7bf0e2"):"#ff8a8a";
  el.style.left=(r.left+r.width/2)+"px";
  el.style.top=(r.bottom+4)+"px";
  document.body.appendChild(el);
  setTimeout(function(){el.remove();},1200);
  popEl(barEl,"pulse");
}
function pay(cost){for(var k in cost){S[k]-=cost[k];resFloat(k,-cost[k]);}}
function gain(res,amt){
  if(res==="gems"||res==="medals"||res==="spark"){S[res]=(S[res]||0)+amt;resFloat(res,amt);return amt;}
  var before=S[res];
  /* never clamp DOWN: storage can shrink below current stock when a
     vault goes to the tray — gaining then must add 0, not delete stock
     (a negative "got" also inflated collector storage on collect) */
  S[res]=Math.max(before,Math.min(capacity(res),before+amt));
  var got=Math.max(0,S[res]-before);
  resFloat(res,got);
  return got;
}
function showToast(text,sticky){
  $("toastTag").textContent=sticky?"TUTORIAL":"TIP";
  $("toastText").textContent=text;
  $("toast").style.display="flex";$("toast").style.opacity="1";
  $("toastSkip").style.display=sticky?"":"none";
  popEl($("toast"),"show");
}
function hideToast(){$("toast").style.display="none";}
function showTutorial(){
  if(tutorialStep<TUTORIAL.length&&mode==="home")showToast(TUTORIAL[tutorialStep],true);
  else hideToast();
}
function advanceTutorial(step){
  if(tutorialStep===step){tutorialStep++;showTutorial();saveGame();
    if(tutorialStep>=TUTORIAL.length)setTimeout(checkAchievements,400);}
  /* out-of-order actions do not skip steps: every step stays repeatable */
}
$("toastSkip").addEventListener("click",function(){tutorialStep=99;hideToast();saveGame();SFX.tap();
  setTimeout(checkAchievements,400);});
var toastTimer=null, toastQueue=[], toastBusy=false;
function flashToast(text){
  if(toastQueue[toastQueue.length-1]===text)return;
  toastQueue.push(text);
  if(toastQueue.length>6)toastQueue.shift();
  pumpToasts();
}
function pumpToasts(){
  if(toastBusy||!toastQueue.length)return;
  toastBusy=true;
  showToast(toastQueue.shift(),false);
  clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){
    toastBusy=false;
    if(toastQueue.length)pumpToasts();
    else showTutorial();
  },2600);
}
function flyCoins(fromX,fromY,res,n){
  var barEl=$((RES_META[res]||{}).bar||"gemBar");
  var target=barEl.getBoundingClientRect();
  setTimeout(function(){popEl(barEl,"pulse");},560);
  var col=res==="gold"?"radial-gradient(circle at 35% 30%,#fff3b0,#ffc21c)":res==="elixir"?"radial-gradient(circle at 35% 30%,#ffd6f2,#ff4fa3)":res==="dark"?"linear-gradient(135deg,#e2d2ff,#7b2e8f)":"linear-gradient(135deg,#b8fff4,#19d3c5)";
  for(var i=0;i<(n||7);i++){
    var d=document.createElement("div");d.className="flyCoin";d.style.background=col;
    d.style.left=(fromX-10+(Math.random()-0.5)*46)+"px";d.style.top=(fromY-10+(Math.random()-0.5)*30)+"px";
    document.body.appendChild(d);
    (function(el,delay){
      var anim=el.animate([
        {transform:"translate(0,0) scale(1)",opacity:1},
        {transform:"translate("+((target.left+target.width/2-fromX)*0.55)+"px,"+((target.top+14-fromY)*0.55-70)+"px) scale(1.15)",opacity:1,offset:0.55},
        {transform:"translate("+(target.left+target.width/2-fromX)+"px,"+(target.top+14-fromY)+"px) scale(0.55)",opacity:0.9}
      ],{duration:680,delay:delay,easing:"cubic-bezier(.3,.7,.4,1)",fill:"forwards"});
      anim.onfinish=function(){el.remove();};
    })(d,i*55);
  }
}

/* ---------- sheet (shop / army) ---------- */
var sheetMode=null;
function openSheet(kind){
  if(editMode){flashToast("You are in EDIT mode — tap Save Layout or Cancel first, then use BUILD / ARMY.");SFX.error();return;}
  sheetMode=kind;closeInfo();
  $("sheet").style.display="block";$("sheet").scrollTop=0;popEl($("sheet"),"sheetUp");
  if(kind==="shop")renderShop();else renderArmy();
  SFX.tap();
}
function closeSheet(){$("sheet").style.display="none";sheetMode=null;}
$("sheetClose").addEventListener("click",function(){closeSheet();SFX.tap();});
var BUILD_ICONS={
  goldMine:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M6 22 24 8l18 14z" fill="#8a5a33"/><rect x="11" y="22" width="26" height="18" rx="2" fill="#b08968"/><circle cx="34" cy="36" r="6" fill="#ffc21c"/><circle cx="26" cy="39" r="4.5" fill="#ffd76e"/></svg>',
  elixirCol:'<svg width="46" height="46" viewBox="0 0 48 48"><rect x="13" y="34" width="22" height="8" rx="2" fill="#9a86b8"/><circle cx="24" cy="22" r="13" fill="#ff4fa3"/><circle cx="19" cy="17" r="4" fill="#ffd6f2"/></svg>',
  goldStore:'<svg width="46" height="46" viewBox="0 0 48 48"><rect x="11" y="18" width="26" height="24" rx="3" fill="#d9a441"/><path d="M11 20a13 10 0 0 1 26 0z" fill="#ffc21c"/><rect x="20" y="28" width="8" height="14" fill="#6b4a2f"/></svg>',
  elixirStore:'<svg width="46" height="46" viewBox="0 0 48 48"><rect x="13" y="10" width="22" height="32" rx="5" fill="#ff7ac0"/><rect x="10" y="8" width="28" height="6" rx="3" fill="#8a76b8"/><rect x="10" y="38" width="28" height="6" rx="3" fill="#8a76b8"/></svg>',
  barracks:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M4 20 24 7l20 13z" fill="#7a2e4d"/><rect x="8" y="20" width="32" height="20" fill="#c96f4a"/><path d="M17 8l14 14M31 8L17 22" stroke="#e8eef8" stroke-width="3.4" stroke-linecap="round"/></svg>',
  camp:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M8 40 20 14l12 26z" fill="#19a79b"/><path d="M24 40 34 20l10 20z" fill="#ff8a5c"/><path d="M20 40l4-9 4 9z" fill="#4a3220"/></svg>',
  cannon:'<svg width="46" height="46" viewBox="0 0 48 48"><rect x="9" y="32" width="30" height="10" rx="3" fill="#8a76b8"/><circle cx="22" cy="27" r="10" fill="#5c4a86"/><rect x="24" y="12" width="19" height="9" rx="4" transform="rotate(-24 24 16)" fill="#33334d"/><circle cx="41" cy="9" r="4.5" fill="#ffc21c"/></svg>',
  tower:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M16 44 19 16h10l3 28z" fill="#9a86b8"/><rect x="14" y="12" width="20" height="7" rx="2" fill="#7a5fa8"/><path d="M24 0l5 8-5 6-5-6z" fill="#19d3c5"/></svg>',
  wall:'<svg width="46" height="46" viewBox="0 0 48 48"><rect x="8" y="16" width="32" height="26" rx="2" fill="#a68fd0"/><rect x="8" y="10" width="9" height="9" fill="#8a76b8"/><rect x="31" y="10" width="9" height="9" fill="#8a76b8"/><path d="M24 22l4 6-4 5-4-5z" fill="#19d3c5"/></svg>',
  thunder:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M16 44 19 18h10l3 26z" fill="#6e5488"/><path d="M14 30h20M15 38h18" stroke="#d97a2e" stroke-width="3.4"/><circle cx="24" cy="11" r="8" fill="#ffd21c"/><path d="M26 4 19 13h5l-3 8 9-11h-5z" fill="#fff3b0"/></svg>',
  lab:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M6 22 24 8l18 14z" fill="#19a79b"/><rect x="11" y="22" width="26" height="18" rx="2" fill="#2a7a8f"/><circle cx="24" cy="33" r="7" fill="#7bf0e2"/><rect x="22" y="20" width="4" height="8" fill="#dfe6f2"/></svg>',
  spellForge:'<svg width="46" height="46" viewBox="0 0 48 48"><ellipse cx="24" cy="34" rx="15" ry="9" fill="#4a3a6b"/><ellipse cx="24" cy="30" rx="13" ry="6" fill="#9b5de5"/><path d="M24 4l5 9-5 7-5-7z" fill="#ff4fa3"/></svg>',
  mortar:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M10 40h28l-4-10H14z" fill="#8a5a7a"/><rect x="19" y="10" width="11" height="22" rx="4" transform="rotate(24 24 21)" fill="#33334d"/><circle cx="36" cy="38" r="6" fill="#ff8fb8"/></svg>',
  skyCannon:'<svg width="46" height="46" viewBox="0 0 48 48"><rect x="15" y="22" width="18" height="20" rx="3" fill="#5a7ab8"/><rect x="17" y="4" width="5" height="20" rx="2" transform="rotate(18 20 14)" fill="#33334d"/><rect x="27" y="4" width="5" height="20" rx="2" transform="rotate(18 30 14)" fill="#33334d"/><path d="M6 12q6-5 12 0M30 8q6-5 12 0" stroke="#7cc6f5" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
  bomb:'<svg width="46" height="46" viewBox="0 0 48 48"><circle cx="24" cy="30" r="14" fill="#33334d"/><rect x="21" y="12" width="6" height="7" fill="#8a5a33"/><path d="M27 12q6-6 10-4" stroke="#ffd21c" stroke-width="3" fill="none"/><circle cx="19" cy="26" r="4" fill="#ff8fb8"/></svg>',
  spring:'<svg width="46" height="46" viewBox="0 0 48 48"><rect x="8" y="8" width="32" height="7" rx="2" fill="#f0442e"/><path d="M14 18l20 5-20 5 20 5" stroke="#9aa4b8" stroke-width="4" fill="none"/><rect x="8" y="38" width="32" height="6" rx="2" fill="#6b4a2f"/></svg>',
  crystalTrap:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M24 4l10 16-10 24L14 20z" fill="#9b5de5"/><path d="M24 4l5 16-5 24-5-24z" fill="#c39aff"/><path d="M14 20h20" stroke="#ffd21c" stroke-width="3"/></svg>',
  flower:'<svg width="46" height="46" viewBox="0 0 48 48"><g fill="#ff8fb8"><circle cx="24" cy="12" r="7"/><circle cx="36" cy="22" r="7"/><circle cx="31" cy="35" r="7"/><circle cx="17" cy="35" r="7"/><circle cx="12" cy="22" r="7"/></g><circle cx="24" cy="24" r="6" fill="#ffd21c"/></svg>',
  lamp:'<svg width="46" height="46" viewBox="0 0 48 48"><rect x="22" y="20" width="4" height="24" fill="#4a3a6b"/><rect x="15" y="8" width="18" height="15" rx="3" fill="#ffe9a8"/><path d="M12 9l12-7 12 7z" fill="#7a2e4d"/></svg>',
  fence:'<svg width="46" height="46" viewBox="0 0 48 48"><rect x="6" y="16" width="36" height="6" fill="#b08968"/><rect x="6" y="30" width="36" height="6" fill="#b08968"/><rect x="10" y="10" width="6" height="32" fill="#8a5a33"/><rect x="32" y="10" width="6" height="32" fill="#8a5a33"/></svg>',
  hut:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M6 22 24 8l18 14z" fill="#19a79b"/><rect x="11" y="22" width="26" height="18" fill="#f0dcc0"/><rect x="20" y="29" width="8" height="11" fill="#6b4a2f"/></svg>',
  petalTower:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M16 44 19 20h10l3 24z" fill="#8a5a7a"/><rect x="14" y="16" width="20" height="7" rx="2" fill="#6e4460"/><g fill="#ff8fb8"><circle cx="24" cy="6" r="5"/><circle cx="33" cy="10" r="5"/><circle cx="30" cy="17" r="5"/><circle cx="18" cy="17" r="5"/><circle cx="15" cy="10" r="5"/></g><circle cx="24" cy="12" r="4" fill="#ffd21c"/></svg>',
  frostTower:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M16 44 19 18h10l3 26z" fill="#6fa8d8"/><rect x="14" y="14" width="20" height="7" rx="2" fill="#3a7ab8"/><path d="M24 0l6 10-6 8-6-8z" fill="#7ce8ff"/><path d="M10 8l3 6-3 5-3-5zM38 8l3 6-3 5-3-5z" fill="#bdf3ff"/></svg>',
  crystalVault:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M6 18 24 6l18 12z" fill="#7b4fd0"/><rect x="9" y="18" width="30" height="25" rx="3" fill="#6e5488"/><circle cx="24" cy="31" r="10" fill="#ffc21c"/><circle cx="24" cy="31" r="7" fill="#9b5de5"/><path d="M24 25l3 5-3 5-3-5z" fill="#ffd21c"/></svg>',
  skyMine:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M24 4v8M10 10l6 6M38 10l-6 6M6 24h9M33 24h9M12 39l5-6M36 39l-5-6" stroke="#7cc6f5" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="25" r="12" fill="#33334d"/><path d="M24 16l3 6-3 6-3-6z" fill="#ff4fa3"/><circle cx="19" cy="21" r="3" fill="#ffd21c"/></svg>',
  paperLantern:'<svg width="46" height="46" viewBox="0 0 48 48"><rect x="8" y="8" width="5" height="36" fill="#6b4a2f"/><path d="M10 10h22" stroke="#6b4a2f" stroke-width="5" stroke-linecap="round"/><ellipse cx="31" cy="27" rx="12" ry="15" fill="#ffd9a0"/><path d="M20 20h22M19 27h24M20 34h22" stroke="#ff8a5c" stroke-width="3"/><rect x="25" y="10" width="12" height="5" rx="2" fill="#7a2e4d"/><rect x="25" y="40" width="12" height="5" rx="2" fill="#7a2e4d"/></svg>',
  sakuraStatue:'<svg width="46" height="46" viewBox="0 0 48 48"><rect x="12" y="38" width="24" height="7" rx="2" fill="#8a76b8"/><ellipse cx="24" cy="29" rx="11" ry="13" fill="#9a86b8"/><circle cx="24" cy="15" r="9" fill="#bcaee4"/><path d="M16 9l-3-7 8 4zM32 9l3-7-8 4z" fill="#8a76b8"/><circle cx="20" cy="15" r="2" fill="#19d3c5"/><circle cx="28" cy="15" r="2" fill="#19d3c5"/><g fill="#ffa8c8"><circle cx="35" cy="7" r="4"/><circle cx="40" cy="11" r="4"/><circle cx="36" cy="15" r="4"/></g><path d="M24 27l3 5-3 5-3-5z" fill="#ff4fa3"/></svg>',
  crystalFountain:'<svg width="46" height="46" viewBox="0 0 48 48"><ellipse cx="24" cy="39" rx="19" ry="7" fill="#9a86b8"/><ellipse cx="24" cy="37" rx="16" ry="5" fill="#7cc6f5"/><rect x="21" y="24" width="6" height="14" fill="#a68fd0"/><ellipse cx="24" cy="24" rx="11" ry="4" fill="#cbb8e8"/><path d="M24 3l6 10-6 9-6-9z" fill="#19d3c5"/><path d="M13 27q-3 6 0 10M35 27q3 6 0 10" stroke="#bdf3ff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
  guildHall:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M4 20 24 7l20 13z" fill="#0da271"/><rect x="8" y="20" width="32" height="20" fill="#f0dcc0"/><path d="M24 13l7 3v7c0 6-3 9-7 11-4-2-7-5-7-11v-7z" fill="#19d3c5" stroke="#ffd21c" stroke-width="2.4"/><path d="M24 18l2.6 4-2.6 4-2.6-4z" fill="#ffd21c"/><rect x="20" y="34" width="8" height="6" fill="#6b4a2f"/></svg>',
  victoryBanner:'<svg width="46" height="46" viewBox="0 0 48 48"><rect x="22" y="5" width="5" height="40" fill="#6b4a2f"/><circle cx="24.5" cy="5" r="4" fill="#ffc21c"/><path d="M10 10h29v25l-14.5-7L10 35z" fill="#7b4fd0"/><path d="M10 29h29v6l-14.5-7L10 35z" fill="#ffc21c"/><path d="M24.5 14l4 6-4 6-4-6z" fill="#ff4fa3"/></svg>',
  darkDrill:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M8 44h32l-4-8H12z" fill="#4a3a6b"/><path d="M24 4l7 14-7 8-7-8z" fill="#7b2e8f"/><path d="M24 4l3.5 14L24 26l-3.5-8z" fill="#b07fe8"/><rect x="21" y="26" width="6" height="10" fill="#9aa4b8"/><path d="M14 40l10-6 10 6" stroke="#ffd21c" stroke-width="3.4" fill="none"/></svg>',
  darkVault:'<svg width="46" height="46" viewBox="0 0 48 48"><rect x="9" y="14" width="30" height="29" rx="4" fill="#4a3a6b"/><path d="M6 16 24 5l18 11z" fill="#2a1040"/><circle cx="24" cy="29" r="10" fill="#ffd21c"/><path d="M24 20l5 8-5 8-5-8z" fill="#7b2e8f"/></svg>',
  heroHall:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M4 20 24 7l20 13z" fill="#7b4fd0"/><rect x="8" y="20" width="32" height="20" fill="#f0dcc0"/><path d="M17 8l3-5 4 5 4-6 4 6 3-5 2 9H15z" fill="#ffd21c"/><rect x="20" y="29" width="8" height="11" fill="#6b4a2f"/></svg>',
  workshop:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M4 20 24 7l20 13z" fill="#c25a1a"/><rect x="8" y="20" width="32" height="20" fill="#e8c39a"/><circle cx="17" cy="36" r="6" fill="#4a3220"/><circle cx="33" cy="36" r="6" fill="#4a3220"/><path d="M24 14l4 6-4 6-4-6z" fill="#19d3c5"/></svg>',
  blacksmith:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M6 22 24 8l18 14z" fill="#33334d"/><rect x="11" y="22" width="26" height="18" fill="#8a76b8"/><path d="M12 34h24l-5 6H17z" fill="#4a3a6b"/><path d="M24 14c2 5-3 6-3 10a4 4 0 0 0 8 0c0-4-3-5-5-10z" fill="#ff8a3c"/></svg>',
  helperHut:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M6 22 24 8l18 14z" fill="#ff8a5c"/><rect x="11" y="22" width="26" height="18" fill="#fff3e0"/><circle cx="24" cy="30" r="6" fill="#ffd9b3"/><path d="M18 28a6 6 0 0 1 12 0z" fill="#19a79b"/></svg>',
  petHouse:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M6 24 24 9l18 15z" fill="#ff8fb8"/><rect x="11" y="24" width="26" height="17" fill="#ffe3f0"/><path d="M18 41v-9a6 6 0 0 1 12 0v9z" fill="#7a2e4d"/><circle cx="36" cy="14" r="5" fill="#ffd21c"/></svg>',
  guardianShrine:'<svg width="46" height="46" viewBox="0 0 48 48"><rect x="10" y="38" width="28" height="7" rx="2" fill="#8a76b8"/><ellipse cx="24" cy="27" rx="11" ry="14" fill="#9a86b8"/><circle cx="24" cy="13" r="9" fill="#bcaee4"/><path d="M16 8l-3-7 8 4zM32 8l3-7-8 4z" fill="#8a76b8"/><circle cx="20" cy="13" r="2" fill="#19d3c5"/><circle cx="28" cy="13" r="2" fill="#19d3c5"/><path d="M24 24l4 6-4 6-4-6z" fill="#ffd21c"/></svg>',
  darkBarracks:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M4 20 24 7l20 13z" fill="#2a1040"/><rect x="8" y="20" width="32" height="20" fill="#5c4a86"/><path d="M24 12l5 8-5 8-5-8z" fill="#b07fe8"/><rect x="20" y="32" width="8" height="8" fill="#241243"/></svg>',
  squadBarracks:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M4 20 24 7l20 13z" fill="#0da271"/><rect x="8" y="20" width="32" height="20" fill="#d9f2e4"/><circle cx="16" cy="30" r="5" fill="#2a7ad8"/><circle cx="24" cy="27" r="5" fill="#f0442e"/><circle cx="32" cy="30" r="5" fill="#2fa67e"/></svg>',
  darkSpellForge:'<svg width="46" height="46" viewBox="0 0 48 48"><ellipse cx="24" cy="35" rx="15" ry="9" fill="#2a1040"/><ellipse cx="24" cy="31" rx="13" ry="6" fill="#7b2e8f"/><path d="M24 4l6 10-6 8-6-8z" fill="#b07fe8"/><circle cx="14" cy="16" r="3" fill="#9b5de5"/><circle cx="35" cy="13" r="2.4" fill="#ff8fd0"/></svg>',
  windFan:'<svg width="46" height="46" viewBox="0 0 48 48"><rect x="20" y="26" width="8" height="18" fill="#3a7ab8"/><circle cx="24" cy="18" r="15" fill="none" stroke="#3a7ab8" stroke-width="3.4"/><g fill="#7ce8ff"><path d="M24 18l3-12a12 12 0 0 1 7 6z"/><path d="M24 18l12 4a12 12 0 0 1-4 8z"/><path d="M24 18l-8 10a12 12 0 0 1-8-5z"/><path d="M24 18L14 10a12 12 0 0 1 6-6z"/></g><circle cx="24" cy="18" r="4" fill="#ffc21c"/></svg>',
  hiddenSpike:'<svg width="46" height="46" viewBox="0 0 48 48"><ellipse cx="24" cy="40" rx="17" ry="6" fill="#37b58a"/><path d="M24 4l8 20-8 14-8-14z" fill="#b07fe8"/><path d="M24 4l4 20-4 14-4-14z" fill="#d9c6ff"/><path d="M10 30l4 8-6 3zM38 30l-4 8 6 3z" fill="#ff4fa3"/><circle cx="14" cy="40" r="3" fill="#ff8fb8"/><circle cx="35" cy="41" r="2.6" fill="#fff3b0"/></svg>',
  boomTower:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M15 44l2-18h14l2 18z" fill="#c25a3a"/><path d="M14 34h20M15 40h18" stroke="#33334d" stroke-width="3"/><circle cx="24" cy="17" r="12" fill="#33334d"/><rect x="21" y="3" width="6" height="6" fill="#8a5a33"/><path d="M27 3q6-3 9 1" stroke="#ffd21c" stroke-width="3" fill="none"/><circle cx="19" cy="14" r="3.4" fill="#ff8fb8"/><path d="M13 22h22" stroke="#f0442e" stroke-width="4"/></svg>',
  crossbow:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M16 44l2-14h12l2 14z" fill="#8a6a4a"/><path d="M6 8q18 12 36 0" stroke="#6b4a2f" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M6 8l18 12L42 8" stroke="#f2ecff" stroke-width="2" fill="none"/><path d="M24 6v26M18 14l6-8 6 8" stroke="#dfe6f2" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M24 0l3.4 5L24 10l-3.4-5z" fill="#19d3c5"/></svg>',
  inferno:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M15 44l2-20h14l2 20z" fill="#4a3a5e"/><path d="M14 32h20M15 39h18" stroke="#ff6b1a" stroke-width="3.2"/><path d="M24 2c3 7-5 9-5 15a7 7 0 0 0 14 0c0-3-2-5-3-8 5 2 8 7 8 12a14 14 0 1 1-28 0C10 13 19 9 24 2z" fill="#ff8a3c"/><path d="M24 16c2 4-2 6-2 9a4 4 0 0 0 8 0c0-4-4-5-6-9z" fill="#ffd21c"/></svg>',
  petalScatter:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M15 44l2-16h14l2 16z" fill="#a85a8a"/><rect x="7" y="12" width="8" height="16" rx="3" transform="rotate(18 11 20)" fill="#33334d"/><rect x="20" y="8" width="8" height="18" rx="3" fill="#33334d"/><rect x="33" y="12" width="8" height="16" rx="3" transform="rotate(-18 37 20)" fill="#33334d"/><circle cx="8" cy="11" r="4.4" fill="#ff8fb8"/><circle cx="24" cy="7" r="4.8" fill="#ff4fa3"/><circle cx="40" cy="11" r="4.4" fill="#ff8fb8"/></svg>',
  spellTotem:'<svg width="46" height="46" viewBox="0 0 48 48"><rect x="19" y="16" width="10" height="28" rx="3" fill="#8a5a33"/><path d="M17 24h14M17 33h14" stroke="#ffc21c" stroke-width="3.4"/><path d="M24 0l6 9-6 9-6-9z" fill="#7ce8ff"/><circle cx="21" cy="20" r="1.8" fill="#19f0e0"/><circle cx="27" cy="20" r="1.8" fill="#19f0e0"/><circle cx="12" cy="28" r="4" fill="#ff4fa3"/><circle cx="36" cy="28" r="4" fill="#9b5de5"/></svg>',
  skyEagle:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M2 14l18 8-7 4 8 5-14 1 3-8-8-4zM46 14L28 22l7 4-8 5 14 1-3-8 8-4z" fill="#a86a42"/><ellipse cx="24" cy="32" rx="10" ry="12" fill="#8a5a33"/><ellipse cx="24" cy="35" rx="6.4" ry="8.6" fill="#f7f3ea"/><circle cx="24" cy="16" r="9" fill="#f7f3ea"/><path d="M19 19l5 7 5-7-5-2z" fill="#ffc21c"/><circle cx="20.5" cy="14" r="1.9" fill="#241243"/><circle cx="27.5" cy="14" r="1.9" fill="#241243"/><path d="M24 2l3 4.4L24 11l-3-4.6z" fill="#ff4fa3"/></svg>',
  monolith:'<svg width="46" height="46" viewBox="0 0 48 48"><rect x="10" y="40" width="28" height="6" rx="2" fill="#241243"/><path d="M24 2l9 10v28H15V12z" fill="#2a1040"/><path d="M24 2l5 10v28h-5z" fill="#3a1a5e"/><path d="M24 12l4.4 6.4L24 25l-4.4-6.6z" fill="#ff2b6e"/><path d="M24 28l3 4.4L24 37l-3-4.6z" fill="#b07fe8"/><circle cx="9" cy="18" r="3" fill="#ff2b6e"/><circle cx="39" cy="24" r="3" fill="#ffd21c"/></svg>',
  airBurst:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M24 2v9M8 8l7 7M40 8l-7 7M3 24h10M35 24h10M10 40l6-7M38 40l-6-7" stroke="#7cc6f5" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="24" r="12" fill="#7cc6f5"/><circle cx="19" cy="20" r="3.6" fill="#eaffff"/><path d="M24 16l3 6-3 6-3-6z" fill="#19d3c5"/></svg>',
  giantBoom:'<svg width="46" height="46" viewBox="0 0 48 48"><circle cx="24" cy="29" r="16" fill="#33334d"/><rect x="20" y="9" width="8" height="8" fill="#8a5a33"/><path d="M28 9q7-7 12-4" stroke="#ffd21c" stroke-width="3.4" fill="none"/><circle cx="17" cy="24" r="4.4" fill="#ff8fb8"/><circle cx="30" cy="20" r="3.2" fill="#ffa8c8"/><path d="M9 34h30" stroke="#f0442e" stroke-width="5"/></svg>',
  skeletonBell:'<svg width="46" height="46" viewBox="0 0 48 48"><rect x="8" y="6" width="5" height="34" fill="#6b4a2f"/><rect x="35" y="6" width="5" height="34" fill="#6b4a2f"/><rect x="5" y="4" width="38" height="6" rx="2" fill="#8a5a33"/><path d="M24 12a10 10 0 0 1 10 10l3 8H11l3-8a10 10 0 0 1 10-10z" fill="#ffc21c"/><circle cx="24" cy="36" r="4" fill="#8a5a33"/><circle cx="24" cy="44" r="4.4" fill="#f7f3ea"/><circle cx="22.4" cy="43.4" r="1.1" fill="#241243"/><circle cx="25.6" cy="43.4" r="1.1" fill="#241243"/></svg>',
  tornadoJar:'<svg width="46" height="46" viewBox="0 0 48 48"><ellipse cx="24" cy="27" rx="15" ry="17" fill="#bdf3ff"/><rect x="16" y="6" width="16" height="7" rx="2" fill="#8a5a33"/><path d="M12 20q12 6 24 0M14 28q10 5 20 0M17 36q7 4 14 0" stroke="#ffffff" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M24 0l3 4.4L24 9l-3-4.6z" fill="#7ce8ff"/></svg>',
  gigaBomb:'<svg width="46" height="46" viewBox="0 0 48 48"><circle cx="24" cy="30" r="16" fill="#241243"/><ellipse cx="24" cy="30" rx="17" ry="7" fill="none" stroke="#ff2b6e" stroke-width="3.4" transform="rotate(-18 24 30)"/><path d="M24 2l5 8-5 8-5-8z" fill="#ff2b6e"/><path d="M10 14l3.4 5L10 24l-3.4-5zM38 14l3.4 5L38 24l-3.4-5z" fill="#b07fe8"/><path d="M9 37h30" stroke="#ff2b6e" stroke-width="5"/></svg>',
  twinArcher:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M15 44l2-16h14l2 16z" fill="#9a86b8"/><rect x="12" y="24" width="24" height="6" rx="2" fill="#7a5fa8"/><circle cx="17" cy="16" r="6" fill="#ffe3c8"/><path d="M11 15a6 6 0 0 1 12-1l-3 3-3-4-3 4z" fill="#ff5f9e"/><circle cx="31" cy="16" r="6" fill="#ffe3c8"/><path d="M25 15a6 6 0 0 1 12-1l-3 3-3-4-3 4z" fill="#2a7ad8"/><path d="M6 8a13 13 0 0 1 0 18M42 8a13 13 0 0 0 0 18" stroke="#8a5a33" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M14 17H4M34 17h10" stroke="#e8d8ae" stroke-width="2.4" stroke-linecap="round"/></svg>',
  ricochet:'<svg width="46" height="46" viewBox="0 0 48 48"><rect x="8" y="34" width="30" height="9" rx="3" fill="#8a76b8"/><circle cx="20" cy="29" r="10" fill="#5c4a86"/><rect x="22" y="14" width="19" height="9" rx="4" transform="rotate(-24 24 18)" fill="#33334d"/><circle cx="40" cy="11" r="4.6" fill="#19d3c5"/><path d="M40 11l-9 12 11 3" stroke="#7bf0e2" stroke-width="3" fill="none" stroke-linecap="round" stroke-dasharray="1 6"/><circle cx="42" cy="27" r="4" fill="#19d3c5"/><path d="M13 8a7 7 0 1 1 7 7" stroke="#19d3c5" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
  multiGear:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M16 44l2-14h12l2 14z" fill="#8a6a4a"/><circle cx="10" cy="30" r="8" fill="#d9a441"/><circle cx="10" cy="30" r="3.4" fill="#5c4a86"/><circle cx="38" cy="30" r="8" fill="#d9a441"/><circle cx="38" cy="30" r="3.4" fill="#5c4a86"/><path d="M10 19v-4M10 45v-4M-1 30h4M17 30h4M38 19v-4M38 45v-4M27 30h4M45 30h4" stroke="#b8862e" stroke-width="3.4" stroke-linecap="round"/><rect x="8" y="10" width="15" height="8" rx="3" transform="rotate(-18 15 14)" fill="#33334d"/><path d="M28 6q10 8 18 2" stroke="#6b4a2f" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M37 4v18M32 10l5-6 5 6" stroke="#dfe6f2" stroke-width="2.8" fill="none" stroke-linecap="round"/></svg>',
  flameSpitter:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M13 44l2-18h16l2 18z" fill="#7a3a4a"/><circle cx="23" cy="19" r="11" fill="#a83a3a"/><path d="M28 15l14 4-14 5z" fill="#c25a3a"/><path d="M14 11l-4-8 9 4zM30 10l3-8 4 8z" fill="#ffd21c"/><circle cx="20" cy="17" r="2.4" fill="#ffd21c"/><path d="M34 20c5 1 8 4 10 9-5 0-9-2-11-5z" fill="#ff8a3c"/><path d="M36 22c3 1 5 3 6 6-3 0-6-1-7-3z" fill="#ffd21c"/><circle cx="9" cy="34" r="5" fill="#c25a1a"/><circle cx="39" cy="36" r="5" fill="#c25a1a"/></svg>',
  craftStation:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M4 18 24 6l20 12z" fill="#0da271"/><rect x="9" y="18" width="30" height="6" fill="#8a5a33"/><rect x="11" y="24" width="26" height="18" rx="2" fill="#b08968"/><path d="M14 34h14l-4 5h-7z" fill="#4a3a6b"/><path d="M33 12l3.4 5L33 22l-3.4-5z" fill="#19d3c5"/><path d="M18 12l2.4 3.6L18 19l-2.4-3.4z" fill="#ffc21c"/><circle cx="33" cy="33" r="5" fill="#ff8a3c"/></svg>',
  revengeTower:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M15 44l2-22h14l2 22z" fill="#3a2a5e"/><path d="M14 32h20M15 39h18" stroke="#ff2b3a" stroke-width="3.2"/><path d="M24 2l7 10-7 10-7-10z" fill="#ff2b3a"/><path d="M24 2l3.5 10L24 22l-3.5-10z" fill="#ff8a8a"/><path d="M9 14l3 4.4L9 23l-3-4.6zM39 14l3 4.4L39 23l-3-4.6z" fill="#b07fe8"/><circle cx="13" cy="42" r="2.6" fill="#ff2b3a"/><circle cx="20" cy="43" r="2.6" fill="#ff2b3a"/><circle cx="27" cy="43" r="2.6" fill="#55506e"/><circle cx="34" cy="42" r="2.6" fill="#55506e"/></svg>',
  stormWizard:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M15 44l2-16h14l2 16z" fill="#6e5488"/><circle cx="23" cy="20" r="7" fill="#ffe3c8"/><path d="M17 24q6 8 12 0l-2 10h-8z" fill="#f7f3ea"/><ellipse cx="24" cy="14" rx="11" ry="3.4" fill="#5c3aa8"/><path d="M17 13l4-12 8 10z" fill="#7b4fd0"/><circle cx="27" cy="2" r="3" fill="#ffd21c"/><path d="M38 44V16" stroke="#8a5a33" stroke-width="3.4" stroke-linecap="round"/><path d="M38 4l4.4 6L38 16l-4.4-6z" fill="#ffd21c"/><path d="M8 10l3 5H8l3 6" stroke="#7ce8ff" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>',
  spikyTower:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M13 44l2-16h18l2 16z" fill="#5a7a6e"/><path d="M6 44l4-13 4 13zM34 44l4-13 4 13zM18 44l3-10 3 10z" fill="#dfe6f2"/><circle cx="24" cy="21" r="10" fill="#4a6e5e"/><path d="M14 16l-3-10 8 6zM24 13V2l6 9zM34 16l3-10-8 6z" fill="#dfe6f2"/><path d="M24 17l3.4 5L24 27l-3.4-5z" fill="#2ee6a8"/><circle cx="19" cy="20" r="1.8" fill="#ffd21c"/><circle cx="29" cy="20" r="1.8" fill="#ffd21c"/></svg>',
  firecracker:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M15 44l2-14h14l2 14z" fill="#a85a4a"/><g transform="rotate(14 15 18)"><rect x="11" y="12" width="8" height="18" rx="3" fill="#f0442e"/><path d="M11 13l4-9 4 9z" fill="#ffc21c"/></g><g transform="rotate(6 24 16)"><rect x="20" y="10" width="8" height="20" rx="3" fill="#ffc21c"/><path d="M20 11l4-9 4 9z" fill="#f0442e"/></g><g transform="rotate(-8 34 18)"><rect x="30" y="12" width="8" height="18" rx="3" fill="#f0442e"/><path d="M30 13l4-9 4 9z" fill="#ffd21c"/></g><circle cx="8" cy="8" r="2.6" fill="#ffe97a"/><circle cx="42" cy="6" r="2.2" fill="#ffe97a"/><path d="M6 14l3 3M42 12l-3 3" stroke="#ffe97a" stroke-width="2.4" stroke-linecap="round"/></svg>',
  sakuraArch:'<svg width="46" height="46" viewBox="0 0 48 48"><rect x="7" y="16" width="5" height="26" fill="#8a5a33"/><rect x="36" y="16" width="5" height="26" fill="#8a5a33"/><rect x="4" y="11" width="40" height="6" rx="3" fill="#7a2e4d"/><circle cx="10" cy="10" r="7" fill="#ffa8c8"/><circle cx="38" cy="10" r="7" fill="#ff8fb8"/><circle cx="24" cy="7" r="7" fill="#ffc2da"/><path d="M24 20l3.4 5L24 30l-3.4-5z" fill="#ff4fa3"/></svg>',
  crystalCluster:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M24 4l7 14-7 24-7-24z" fill="#9b5de5"/><path d="M10 16l6 10-4 16-7-13z" fill="#19d3c5"/><path d="M38 16l5 13-7 13-4-16z" fill="#ff8fd0"/><path d="M24 4l3.5 14L24 42l-3.5-24z" fill="#c39aff"/></svg>',
  moonGate:'<svg width="46" height="46" viewBox="0 0 48 48"><rect x="8" y="14" width="6" height="30" fill="#4a3a6b"/><rect x="34" y="14" width="6" height="30" fill="#4a3a6b"/><rect x="4" y="9" width="40" height="6" rx="3" fill="#2a3a9e"/><rect x="8" y="19" width="32" height="4" fill="#5c8aff"/><circle cx="24" cy="5" r="6" fill="#f7f3ea"/><path d="M24 27l3.4 5L24 37l-3.4-5z" fill="#7ce8ff"/></svg>',
  petalBench:'<svg width="46" height="46" viewBox="0 0 48 48"><rect x="6" y="18" width="36" height="6" rx="2" fill="#a8845c"/><rect x="6" y="28" width="36" height="6" rx="2" fill="#b08968"/><rect x="9" y="34" width="5" height="10" fill="#6b4a2f"/><rect x="34" y="34" width="5" height="10" fill="#6b4a2f"/><circle cx="8" cy="14" r="6" fill="#ffa8c8"/><circle cx="40" cy="14" r="6" fill="#ff8fb8"/></svg>',
  skyWell:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M6 16 24 5l18 11z" fill="#7a2e4d"/><rect x="10" y="16" width="4" height="14" fill="#6b4a2f"/><rect x="34" y="16" width="4" height="14" fill="#6b4a2f"/><ellipse cx="24" cy="36" rx="16" ry="8" fill="#9a86b8"/><ellipse cx="24" cy="33" rx="12" ry="5.4" fill="#7cc6f5"/><rect x="20" y="21" width="8" height="8" rx="2" fill="#b08968"/></svg>',
  trophyStatue:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M14 6h20v8a10 10 0 0 1-20 0z" fill="#ffc21c"/><path d="M14 9H7a7 7 0 0 0 8 7M34 9h7a7 7 0 0 1-8 7" stroke="#e08a00" stroke-width="3.4" fill="none"/><rect x="21" y="23" width="6" height="9" fill="#d9a441"/><rect x="13" y="32" width="22" height="6" rx="2" fill="#8a76b8"/><path d="M24 10l2.4 4 4.4.6-3.2 3.1.8 4.4-4.4-2.3-4.4 2.3.8-4.4-3.2-3.1 4.4-.6z" fill="#fff3b0"/></svg>',
  mushroomRing:'<svg width="46" height="46" viewBox="0 0 48 48"><ellipse cx="24" cy="41" rx="19" ry="5" fill="#2f9e5e"/><path d="M12 26a12 9 0 0 1 24 0z" fill="#f0442e"/><rect x="20" y="26" width="8" height="13" rx="3" fill="#fff3e0"/><circle cx="19" cy="20" r="2.6" fill="#fff"/><circle cx="29" cy="17" r="2.2" fill="#fff"/><path d="M4 34a7 6 0 0 1 14 0z" fill="#f0442e"/><rect x="8" y="34" width="6" height="8" rx="2" fill="#fff3e0"/><path d="M32 36a6 5 0 0 1 12 0z" fill="#ff8a3c"/><rect x="35" y="36" width="5" height="7" rx="2" fill="#fff3e0"/></svg>',
  snowPine:'<svg width="46" height="46" viewBox="0 0 48 48"><rect x="21" y="38" width="6" height="8" fill="#6b4a2f"/><path d="M24 3l9 13H15z" fill="#37b58a"/><path d="M24 12l12 15H12z" fill="#2a8a72"/><path d="M24 22l14 17H10z" fill="#1e6e5e"/><path d="M17 15h14M14 26h20" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><circle cx="19" cy="31" r="2.6" fill="#f0442e"/><circle cx="30" cy="24" r="2.6" fill="#ffd21c"/><path d="M24 0l2 3.4L24 7l-2-3.6z" fill="#7ce8ff"/></svg>',
  pumpkinPatch:'<svg width="46" height="46" viewBox="0 0 48 48"><ellipse cx="24" cy="42" rx="20" ry="4.4" fill="#6b4a2f"/><circle cx="24" cy="28" r="15" fill="#ff8a3c"/><rect x="22" y="9" width="4.4" height="7" rx="2" fill="#2fa67e"/><circle cx="18" cy="26" r="2.8" fill="#4a2c00"/><circle cx="30" cy="26" r="2.8" fill="#4a2c00"/><path d="M16 34q8 6 16 0" stroke="#4a2c00" stroke-width="3.2" fill="none" stroke-linecap="round"/><circle cx="7" cy="36" r="7" fill="#e56a1a"/><circle cx="41" cy="36" r="7" fill="#e56a1a"/></svg>',
  birthdayCake:'<svg width="46" height="46" viewBox="0 0 48 48"><rect x="8" y="32" width="32" height="11" rx="3" fill="#ff8fd0"/><rect x="12" y="22" width="24" height="11" rx="3" fill="#fff3e0"/><rect x="16" y="13" width="16" height="10" rx="3" fill="#ffc2da"/><path d="M18 13V7M24 13V5M30 13V7" stroke="#7cc6f5" stroke-width="3" stroke-linecap="round"/><circle cx="18" cy="5" r="2.4" fill="#ffd21c"/><circle cx="24" cy="3" r="2.4" fill="#ffd21c"/><circle cx="30" cy="5" r="2.4" fill="#ffd21c"/><circle cx="24" cy="27" r="3" fill="#f0442e"/></svg>',
  rainbowBridge:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M4 34a20 15 0 0 1 40 0" stroke="#f0442e" stroke-width="4.4" fill="none"/><path d="M9 34a15 11 0 0 1 30 0" stroke="#ffc21c" stroke-width="4" fill="none"/><path d="M14 34a10 7.4 0 0 1 20 0" stroke="#19d3c5" stroke-width="3.6" fill="none"/><ellipse cx="24" cy="41" rx="20" ry="4.6" fill="#7cc6f5"/><circle cx="7" cy="30" r="5" fill="#ffa8c8"/><circle cx="41" cy="30" r="5" fill="#ff8fb8"/></svg>',
  dragonStatue:'<svg width="46" height="46" viewBox="0 0 48 48"><rect x="12" y="39" width="24" height="6" rx="2" fill="#8a76b8"/><ellipse cx="24" cy="29" rx="11" ry="12" fill="#9a86b8"/><circle cx="24" cy="13" r="9" fill="#bcaee4"/><path d="M17 8l-3-7 8 4zM31 8l3-7-8 4z" fill="#8a76b8"/><path d="M14 22L2 12l4 13zM34 22l12-10-4 13z" fill="#ff8fb8"/><circle cx="20.5" cy="12" r="1.9" fill="#ff4fa3"/><circle cx="27.5" cy="12" r="1.9" fill="#ff4fa3"/><path d="M24 24l3.4 5L24 34l-3.4-5z" fill="#ff4fa3"/></svg>',
  koiPond:'<svg width="46" height="46" viewBox="0 0 48 48"><ellipse cx="24" cy="27" rx="20" ry="15" fill="#8a76b8"/><ellipse cx="24" cy="25" rx="16.5" ry="12" fill="#3a9ad8"/><ellipse cx="17" cy="23" rx="6" ry="3.2" fill="#ff8a3c" transform="rotate(-18 17 23)"/><ellipse cx="32" cy="29" rx="5.4" ry="3" fill="#ffffff" transform="rotate(14 32 29)"/><circle cx="34" cy="17" r="5" fill="#37b58a"/><circle cx="34" cy="15" r="3" fill="#ffa8c8"/></svg>',
  skyWindmill:'<svg width="46" height="46" viewBox="0 0 48 48"><path d="M17 45l3-24h8l3 24z" fill="#f0dcc0"/><path d="M14 22 24 12l10 10z" fill="#7a2e4d"/><g fill="#ffc2da"><path d="M24 15l3-12 5 3-5 11z"/><path d="M24 15l12 3-3 5-11-5z"/><path d="M24 15l-3 12-5-3 5-11z"/><path d="M24 15l-12-3 3-5 11 5z"/></g><circle cx="24" cy="15" r="3.4" fill="#ffc21c"/><rect x="21" y="35" width="6" height="10" rx="2" fill="#6b4a2f"/></svg>',
  starObservatory:'<svg width="46" height="46" viewBox="0 0 48 48"><rect x="14" y="24" width="20" height="21" rx="3" fill="#5c4a86"/><path d="M12 25a12 11 0 0 1 24 0z" fill="#9a86b8"/><rect x="27" y="6" width="7" height="17" rx="3" transform="rotate(32 30 14)" fill="#d9a441"/><path d="M24 2l2.2 3.8L24 9.6l-2.2-3.8z" fill="#7ce8ff"/><circle cx="9" cy="12" r="2" fill="#ffe97a"/><circle cx="41" cy="20" r="1.8" fill="#fff"/><rect x="20" y="34" width="8" height="11" rx="2" fill="#2a1040"/></svg>'
};
function renderShop(){
  $("sheetTitle").textContent="Build Shop";
  $("sheetSub").textContent="Crystal Core Level "+coreLevel()+" · Builders free: "+buildersFree()+"/"+buildersTotal()+
    (buildersFree()<=0?" ⚠ All builders busy — walls/traps/decorations can still be placed, other buildings must wait (or Finish Now).":"")+
    " — pick a card, then tap an empty spot to place it. Drag to build a wall line. Upgrade the Core for new buildings and higher counts!";
  var html='<div class="unlockPanel"><h3>Crystal Core Unlocks · Current Level '+coreLevel()+' / 8</h3>';
  for(var ul=1;ul<=8;ul++){
    html+='<div class="unlockRow'+(ul===coreLevel()?" current":ul>coreLevel()?" locked":"")+'"><b>CORE LV '+ul+'</b><span>'+CORE_UNLOCKS[ul]+'</span></div>';
  }
  html+='</div><div class="cardGrid">';
  SHOP_ORDER.forEach(function(type){
    var t=TYPES[type];
    var owned=S.buildings.filter(function(b){return b.type===type;}).length+
      S.inventory.filter(function(i){return i.type===type;}).length;
    var cap=allowedMax(type);
    var locked=(t.coreReq||1)>coreLevel();
    var maxed=owned>=cap, afford=canAfford(t.cost);
    html+='<button class="card'+((maxed||!afford||locked)?" cant":"")+(locked?" lockedCard":"")+'" data-build="'+type+'" '+((maxed||locked)?"disabled":"")+'>'+
      '<span class="ic">'+BUILD_ICONS[type]+'</span><b>'+t.name+'</b><p>'+t.desc+(function(){
        if(type==="windFan")return '<br><b>No damage · Pushes flyers back · Range '+t.range+' · Air only</b>';
        if(type==="inferno")return '<br><b>Beam DPS ramps up to ~200 · Range '+t.range+' · Ground & air · Single/Multi mode</b>';
        if(type==="monolith")return '<br><b>9% of target MAX HP per shot · Range '+t.range+' · Ground & air</b>';
        if(type==="skyEagle")return '<br><b>3 splash shells x '+t.dmg+' · Whole island · Ground only · Wakes after big deploy</b>';
        if(type==="spellTotem")return '<br><b>Slow/Poison pulse · Range '+t.range+' · Ground & air · Mode switch</b>';
        if(type==="crossbow")return '<br><b>DPS '+Math.round(t.dmg/t.rate)+' · Range 8.4 air mode / 10.2 ground mode</b>';
        if(type==="twinArcher")return '<br><b>2 archers · DPS '+Math.round(t.dmg/t.rate)+' · Range '+t.range+' · Ground & air · splits targets</b>';
        if(type==="ricochet")return '<br><b>DPS '+Math.round(t.dmg/t.rate)+' · Range '+t.range+' · Ground only · bounces to a 2nd troop (55%)</b>';
        if(type==="multiGear")return '<br><b>Alternates splash shell + 3-arrow burst · Range '+t.range+' · Ground & air</b>';
        if(type==="flameSpitter")return '<br><b>Flame cone + burn · Range '+t.range+' · Ground only · hits everyone in the cone</b>';
        if(type==="craftStation")return '<br><b>Craft 1 of 3 rotating defenses with Spark Stones (raid stars) · You have '+(S.spark||0)+' ✦</b>';
        if(type==="revengeTower")return '<br><b>DPS '+Math.round(t.dmg/t.rate)+' · Range '+t.range+' · Ground & air · +18% damage per lost defense (max 5 stacks, now '+(S.revengeStacks||0)+')</b>';
        if(type==="stormWizard")return '<br><b>Chain-splash x3 · DPS '+Math.round(t.dmg/t.rate)+' · Range '+t.range+' · Ground & air</b>';
        if(type==="spikyTower")return '<br><b>Spike eruption all around · Range '+t.range+' · Ground only · shoves troops back</b>';
        if(type==="firecracker")return '<br><b>4 splash rockets per volley · Range '+t.range+' · Air only</b>';
        if(t.trap)return '<br><b>Hidden trap · Rearm '+trapRearmCost(type,1)+' gold if triggered</b>';
        if(t.dmg)return '<br><b>DPS '+Math.round(t.dmg/t.rate)+' · Range '+t.range+' · '+(t.airOnly?'Air only':t.air?'Ground & air':'Ground only')+(t.splash?' · Splash':'')+(t.chain?' · Chain x'+t.chain:'')+(t.hidden?' · Hidden!':'')+'</b>';
        return '';
      })()+'</p>'+
      '<span class="owned">'+owned+" / "+cap+" built"+(cap<t.max?" (upgrade Core, max "+t.max+")":"")+"</span>"+
      (locked?'<span class="cost">🔒 Unlocks at Core Lv '+t.coreReq+'</span>':
       maxed?'<span class="cost">MAX</span>':costHtml(t.cost))+"</button>";
  });
  html+="</div>";
  $("sheetBody").innerHTML=html;
  Array.prototype.forEach.call($("sheetBody").querySelectorAll("[data-build]"),function(btn){
    btn.addEventListener("click",function(){startPlacing(btn.getAttribute("data-build"));});
  });
}
var TROOP_ICONS={
  knight:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gK" cx="50%" cy="32%"><stop offset="0%" stop-color="#bfe3ff"/><stop offset="100%" stop-color="#2a6db8"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gK)"/><path d="M32 3c4 4 4 9 1 13h-6C27 11 28 6 32 3z" fill="#f0442e"/><circle cx="32" cy="24" r="13" fill="#ffd9b3"/><path d="M19 23a13 13 0 0 1 26 0l-3-1a10 10 0 0 0-20 0z" fill="#c8d2e4"/><rect x="18" y="22" width="28" height="4" rx="2" fill="#ffc21c"/><rect x="30" y="25" width="4" height="8" rx="1.6" fill="#9aa4b8"/><circle cx="26.5" cy="29" r="2.3" fill="#3a2410"/><circle cx="37.5" cy="29" r="2.3" fill="#3a2410"/><circle cx="25.8" cy="28.2" r="0.8" fill="#fff"/><circle cx="36.8" cy="28.2" r="0.8" fill="#fff"/><ellipse cx="22" cy="33.5" rx="3" ry="1.7" fill="#ffa8b8" opacity=".75"/><ellipse cx="42" cy="33.5" rx="3" ry="1.7" fill="#ffa8b8" opacity=".75"/><path d="M28.5 35.5q3.5 2.6 7 0" stroke="#b5503c" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M17 62l3-17h24l3 17z" fill="#2f7fc4"/><path d="M24 45h16l2 17H22z" fill="#dfe6f2"/><path d="M32 48l3.4 5L32 58l-3.4-5z" fill="#f0442e"/><path d="M6 40h13v13l-6.5 7L6 53z" fill="#f0442e" stroke="#ffc21c" stroke-width="2.6"/><path d="M12.5 44l2.6 4-2.6 4-2.6-4z" fill="#ffd21c"/><path d="M52 8l4 4-11 15-4-4z" fill="#eef4ff"/><rect x="38" y="25" width="10" height="3.6" rx="1.8" transform="rotate(45 43 27)" fill="#ffc21c"/></svg>',
  archer:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gA" cx="50%" cy="32%"><stop offset="0%" stop-color="#ffe3f0"/><stop offset="100%" stop-color="#e56aa8"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gA)"/><path d="M14 16c-6 12-5 28 2 40 3-13 3-27 1-38z" fill="#ff5f9e"/><path d="M50 16c6 12 5 28-2 40-3-13-3-27-1-38z" fill="#ff5f9e"/><circle cx="15" cy="15" r="4" fill="#ffd21c"/><circle cx="49" cy="15" r="4" fill="#ffd21c"/><circle cx="32" cy="25" r="13" fill="#ffe3c8"/><path d="M19 24a13 13 0 0 1 26-2l-4-3-3 5-6-6-6 6-3-5-4 3z" fill="#ff5f9e"/><circle cx="26.5" cy="28.5" r="2.6" fill="#1f9e6e"/><circle cx="37.5" cy="28.5" r="2.6" fill="#1f9e6e"/><circle cx="25.7" cy="27.6" r="0.9" fill="#fff"/><circle cx="36.7" cy="27.6" r="0.9" fill="#fff"/><ellipse cx="22" cy="33" rx="3.2" ry="1.8" fill="#ff9eb8"/><ellipse cx="42" cy="33" rx="3.2" ry="1.8" fill="#ff9eb8"/><ellipse cx="32" cy="35" rx="2.4" ry="1.8" fill="#8a3a44"/><path d="M18 62l4-19h20l4 19z" fill="#ff8fb8"/><path d="M23 43h18l-2 10H25z" fill="#2fa67e"/><path d="M27 53h10l1.5 9h-13z" fill="#fff"/><g fill="#ffc2da"><circle cx="45" cy="13" r="3"/><circle cx="49" cy="16" r="3"/><circle cx="47" cy="20" r="3"/><circle cx="42" cy="19" r="3"/><circle cx="41" cy="15" r="3"/></g><circle cx="45" cy="16.5" r="2" fill="#ffd21c"/><path d="M54 10a24 24 0 0 1 0 44" stroke="#8a5a33" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M54 10L47 32l7 22" stroke="#f2ecff" stroke-width="1.6" fill="none"/><path d="M34 32h24M54 27l6 5-6 5" stroke="#e8d8ae" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>',
  dragon:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gD" cx="50%" cy="30%"><stop offset="0%" stop-color="#ffe3f4"/><stop offset="100%" stop-color="#d84f9e"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gD)"/><path d="M4 12l18 12-6 4 8 6-14 2 4-10-8-4z" fill="#ff8fb8"/><path d="M60 12L42 24l6 4-8 6 14 2-4-10 8-4z" fill="#ff8fb8"/><path d="M8 15l13 9-9 8zM56 15L43 24l9 8z" fill="#ffc2da"/><ellipse cx="32" cy="44" rx="13" ry="15" fill="#ff7ac0"/><ellipse cx="32" cy="48" rx="8" ry="11" fill="#fff0f6"/><path d="M25 42h14M25 48h14M26 54h12" stroke="#f2b8d4" stroke-width="2.2" stroke-linecap="round"/><circle cx="32" cy="24" r="14" fill="#ff7ac0"/><path d="M21 13l-4-8 9 4zM43 13l4-8-9 4z" fill="#ffd21c"/><path d="M17 20l-8-3 5 9zM47 20l8-3-5 9z" fill="#ffc2da"/><ellipse cx="32" cy="31" rx="8.5" ry="6" fill="#ffa8c8"/><circle cx="28.5" cy="29" r="1.5" fill="#7a1a4d"/><circle cx="35.5" cy="29" r="1.5" fill="#7a1a4d"/><path d="M26 34q6 4 12 0" stroke="#a34a6e" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M26 35l1.6 4 1.8-3.4M38 35l-1.6 4-1.8-3.4" fill="#fff"/><circle cx="24.5" cy="22" r="3.1" fill="#0e8f9e"/><circle cx="39.5" cy="22" r="3.1" fill="#0e8f9e"/><circle cx="23.5" cy="20.8" r="1.1" fill="#fff"/><circle cx="38.5" cy="20.8" r="1.1" fill="#fff"/><ellipse cx="19" cy="28" rx="3.4" ry="1.9" fill="#ff9eb8"/><ellipse cx="45" cy="28" rx="3.4" ry="1.9" fill="#ff9eb8"/><path d="M32 6l3.4 5L32 16l-3.4-5z" fill="#ff4fa3"/><path d="M14 56q-8 2-9-5 6 1 8-3 3 4 1 8z" fill="#ff7ac0"/><g fill="#ffa8c8"><circle cx="7" cy="45" r="3"/><circle cx="11" cy="48" r="3"/><circle cx="9" cy="52" r="3"/><circle cx="5" cy="51" r="3"/></g><circle cx="8" cy="48.5" r="1.8" fill="#ffd21c"/></svg>',
  hero:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gH" cx="50%" cy="30%"><stop offset="0%" stop-color="#efe6ff"/><stop offset="100%" stop-color="#7b4fd0"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gH)"/><path d="M16 14c-5 16-4 34 3 48h26c7-14 8-32 3-48-8-6-24-6-32 0z" fill="#5a4fe0"/><path d="M21 18c-3 14-2 28 2 40M43 18c3 14 2 28-2 40" stroke="#9fd0ff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/><circle cx="32" cy="26" r="13" fill="#ffe3c8"/><path d="M19 25a13 13 0 0 1 26-2l-4-3-3 5-6-6-6 6-3-5-4 3z" fill="#5a4fe0"/><path d="M20 15l3-8 5 6 4-9 4 9 5-6 3 8-6 3H26z" fill="#ffd21c"/><path d="M32 8l3 4.4L32 17l-3-4.6z" fill="#ff4fa3"/><circle cx="26.5" cy="29.5" r="2.7" fill="#6a3df0"/><circle cx="37.5" cy="29.5" r="2.7" fill="#6a3df0"/><circle cx="25.7" cy="28.5" r="0.95" fill="#fff"/><circle cx="36.7" cy="28.5" r="0.95" fill="#fff"/><ellipse cx="22" cy="34" rx="3.2" ry="1.8" fill="#ff9eb8"/><ellipse cx="42" cy="34" rx="3.2" ry="1.8" fill="#ff9eb8"/><ellipse cx="32" cy="36" rx="2.4" ry="1.8" fill="#8a3a44"/><path d="M19 62l4-19h18l4 19z" fill="#f7f3ea"/><path d="M24 43h16l3 19H21z" fill="#9b5de5"/><path d="M32 47l3.6 5.2L32 57.5l-3.6-5.3z" fill="#ff4fa3"/><path d="M54 6l4 4-12 17-4-4z" fill="#ffe9f5"/><path d="M40 25l9 9M43 22l9 9" stroke="#ffc21c" stroke-width="3.4" stroke-linecap="round"/><path d="M5 42h12v12l-6 7-6-7z" fill="#7b2e8f" stroke="#ffc21c" stroke-width="2.6"/><path d="M11 46l2.6 4L11 54l-2.6-4z" fill="#ffd21c"/></svg>',
  heal:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gHeal" cx="50%" cy="38%"><stop offset="0%" stop-color="#b8ffd9"/><stop offset="100%" stop-color="#0da271"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gHeal)"/><path d="M27 14h10v13h13v10H37v13H27V37H14V27h13z" fill="#fff"/><circle cx="32" cy="32" r="26" fill="none" stroke="#c2ffe9" stroke-width="3" stroke-dasharray="6 5"/></svg>',
  rage:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gRage" cx="50%" cy="38%"><stop offset="0%" stop-color="#ffd9a0"/><stop offset="100%" stop-color="#c21807"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gRage)"/><path d="M32 6c3 9-6 12-6 20a8 8 0 0 0 16 0c0-4-2-7-4-10 6 3 10 9 10 16a16 16 0 1 1-32 0C16 20 26 14 32 6z" fill="#ffd21c"/><path d="M32 26c2 5-3 7-3 11a5 5 0 0 0 10 0c0-5-5-6-7-11z" fill="#ff8a3c"/></svg>',
  spell:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gS" cx="50%" cy="38%"><stop offset="0%" stop-color="#7cc6f5"/><stop offset="100%" stop-color="#1a3a8f"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gS)"/><circle cx="32" cy="32" r="17" fill="#ffe97a" opacity=".35"/><path d="M38 3 16 36h12l-6 25L48 26H35z" fill="#ffd21c" stroke="#e08a00" stroke-width="2.6" stroke-linejoin="round"/><path d="M36 10 24 32h8l-4 16L42 28h-9z" fill="#fff3b0"/><g fill="#fff"><path d="M12 14l1.6 4 4 1.6-4 1.6L12 25l-1.6-3.8-4-1.6 4-1.6z"/><path d="M52 42l1.3 3.2 3.2 1.3-3.2 1.3L52 51l-1.3-3.2-3.2-1.3 3.2-1.3z"/><circle cx="50" cy="14" r="2"/><circle cx="13" cy="48" r="2.2"/></g></svg>',
  healer:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gHealer" cx="50%" cy="30%"><stop offset="0%" stop-color="#eafff5"/><stop offset="100%" stop-color="#35c98f"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gHealer)"/><path d="M4 20l18 8-7 5 8 5-15 1 4-9-8-4zM60 20L42 28l7 5-8 5 15 1-4-9 8-4z" fill="#fff"/><circle cx="32" cy="25" r="13" fill="#ffe3c8"/><path d="M19 24a13 13 0 0 1 26-2l-4-3-3 5-6-6-6 6-3-5-4 3z" fill="#ff8fb8"/><circle cx="32" cy="9" r="6" fill="#ff8fb8"/><ellipse cx="32" cy="7" rx="10" ry="3" fill="none" stroke="#ffd21c" stroke-width="2.5"/><circle cx="26.5" cy="28.5" r="2.6" fill="#0da271"/><circle cx="37.5" cy="28.5" r="2.6" fill="#0da271"/><ellipse cx="22" cy="33" rx="3.2" ry="1.8" fill="#ff9eb8"/><ellipse cx="42" cy="33" rx="3.2" ry="1.8" fill="#ff9eb8"/><path d="M18 62l4-19h20l4 19z" fill="#fff"/><path d="M29 45h6v6h6v6h-6v6h-6v-6h-6v-6h6z" fill="#2ee6a8"/><path d="M52 8v48" stroke="#8a5a33" stroke-width="4" stroke-linecap="round"/><path d="M52 2l5 8-5 8-5-8z" fill="#2ee6a8"/></svg>',
  bomber:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gBomber" cx="50%" cy="30%"><stop offset="0%" stop-color="#ffe9c2"/><stop offset="100%" stop-color="#e05a1a"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gBomber)"/><path d="M13 22L3 15l5 13zM51 22l10-7-5 13z" fill="#c98a5e"/><circle cx="32" cy="26" r="14" fill="#c98a5e"/><path d="M18 24a14 12 0 0 1 28 0z" fill="#f0442e"/><rect x="16" y="22" width="32" height="5" rx="2.5" fill="#ffd21c"/><circle cx="26" cy="30" r="2.7" fill="#7a1020"/><circle cx="38" cy="30" r="2.7" fill="#7a1020"/><path d="M25 38q7 5 14 0" stroke="#5b2410" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M18 62l4-18h20l4 18z" fill="#ff8a3c"/><circle cx="15" cy="49" r="11" fill="#33334d"/><path d="M15 36q3-6 9-6" stroke="#ffd21c" stroke-width="3" fill="none"/><path d="M25 27l1.8 4 4 1.8-4 1.8L25 39l-1.8-4.4-4-1.8 4-1.8z" fill="#ffd21c"/><circle cx="49" cy="49" r="10" fill="#33334d"/><circle cx="45" cy="45" r="3" fill="#ff8a5c"/></svg>',
  rider:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gRider" cx="50%" cy="30%"><stop offset="0%" stop-color="#dff4ff"/><stop offset="100%" stop-color="#2a7ad8"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gRider)"/><path d="M2 18l22 9-8 5 9 6-17 1 4-10-10-5zM62 18L40 27l8 5-9 6 17 1-4-10 10-5z" fill="#7cc6f5"/><path d="M44 15c7 8 8 20 4 34-3-11-5-22-4-34z" fill="#19a7c8"/><circle cx="32" cy="25" r="13" fill="#ffd9b3"/><path d="M19 24a13 13 0 0 1 26-2l-4-3-3 5-6-6-6 6-3-5-4 3z" fill="#19a7c8"/><circle cx="25" cy="17" r="5" fill="#7ce8ff" stroke="#ffc21c" stroke-width="2.5"/><circle cx="39" cy="17" r="5" fill="#7ce8ff" stroke="#ffc21c" stroke-width="2.5"/><circle cx="26.5" cy="29" r="2.6" fill="#2a5ad8"/><circle cx="37.5" cy="29" r="2.6" fill="#2a5ad8"/><ellipse cx="22" cy="34" rx="3.2" ry="1.8" fill="#ff9eb8"/><ellipse cx="42" cy="34" rx="3.2" ry="1.8" fill="#ff9eb8"/><path d="M18 62l4-19h20l4 19z" fill="#2a7ad8"/><path d="M24 43h16l2 19H22z" fill="#dff4ff"/><path d="M32 47l3.6 5.2L32 57.5l-3.6-5.3z" fill="#19d3c5"/><path d="M45 45h17M54 39v12" stroke="#6b4a2f" stroke-width="4" stroke-linecap="round"/><path d="M58 41l6 4-6 4" stroke="#e8d8ae" stroke-width="3" fill="none"/></svg>',
  golem:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gG" cx="50%" cy="30%"><stop offset="0%" stop-color="#d9c6ff"/><stop offset="100%" stop-color="#5c4a86"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gG)"/><path d="M32 2l5 9-5 7-5-7z" fill="#ff4fa3"/><path d="M18 8l4 7-4 5-4-5zM46 8l4 7-4 5-4-5z" fill="#9b5de5"/><path d="M13 60l3-30 16-8 16 8 3 30z" fill="#7a6a9e"/><path d="M19 60l2-24 11-5 11 5 2 24z" fill="#9a86b8"/><rect x="3" y="30" width="11" height="24" rx="5" fill="#6e5a92"/><rect x="50" y="30" width="11" height="24" rx="5" fill="#6e5a92"/><circle cx="8.5" cy="56" r="6" fill="#5c4a86"/><circle cx="55.5" cy="56" r="6" fill="#5c4a86"/><path d="M20 24h24l-2 12H22z" fill="#8a7ab0"/><rect x="19" y="25" width="26" height="5" rx="2" fill="#5c4a86"/><circle cx="26" cy="33" r="3" fill="#19f0e0"/><circle cx="38" cy="33" r="3" fill="#19f0e0"/><circle cx="25" cy="32" r="1" fill="#fff"/><circle cx="37" cy="32" r="1" fill="#fff"/><rect x="27" y="39" width="10" height="3" rx="1.5" fill="#19f0e0"/><path d="M32 44l4.4 6.4L32 57l-4.4-6.6z" fill="#19d3c5"/><path d="M20 46l4 5M44 46l-4 5" stroke="#19f0e0" stroke-width="2" stroke-linecap="round"/><ellipse cx="16" cy="28" rx="6" ry="3" fill="#37b58a"/><g fill="#ffc2da"><circle cx="13" cy="24" r="2.4"/><circle cx="17" cy="26" r="2.4"/><circle cx="15" cy="29" r="2.4"/></g><circle cx="15" cy="26.5" r="1.4" fill="#ffd21c"/></svg>',
  freeze:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gFreeze" cx="50%" cy="38%"><stop offset="0%" stop-color="#eaffff"/><stop offset="100%" stop-color="#2a7ad8"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gFreeze)"/><g stroke="#fff" stroke-width="4.5" stroke-linecap="round"><path d="M32 8v48M11 20l42 24M53 20L11 44"/></g><g stroke="#bdf3ff" stroke-width="3.4" stroke-linecap="round"><path d="M32 8l-7 8M32 8l7 8M32 56l-7-8M32 56l7-8M11 20l11 1M11 20l4 10M53 44l-11-1M53 44l-4-10M53 20l-11 1M53 20l-4 10M11 44l11-1M11 44l4-10"/></g><circle cx="32" cy="32" r="6" fill="#7ce8ff" stroke="#fff" stroke-width="2.5"/></svg>',
  jump:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gJump" cx="50%" cy="38%"><stop offset="0%" stop-color="#fff3b0"/><stop offset="100%" stop-color="#e08a00"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gJump)"/><path d="M8 44q24-30 48 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="7 6"/><path d="M32 6l7 12H25z" fill="#fff"/><rect x="10" y="46" width="44" height="10" rx="2" fill="#8a76b8"/><path d="M21 46v10M32 46v10M43 46v10" stroke="#6e5a92" stroke-width="3"/></svg>',
  guild:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gGuild" cx="50%" cy="32%"><stop offset="0%" stop-color="#b8ffe2"/><stop offset="100%" stop-color="#07714e"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gGuild)"/><path d="M32 6l17 6v15c0 14-7 22-17 27C22 49 15 41 15 27V12z" fill="#19d3c5" stroke="#ffd21c" stroke-width="3.4"/><path d="M32 17l6 9-6 9-6-9z" fill="#ffd21c"/><circle cx="32" cy="26" r="3" fill="#07714e"/></svg>',
  ram:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gRam" cx="50%" cy="32%"><stop offset="0%" stop-color="#ffe9c2"/><stop offset="100%" stop-color="#c25a1a"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gRam)"/><rect x="14" y="22" width="34" height="22" rx="4" fill="#8a5a33"/><path d="M12 24l19-12 19 12z" fill="#7b4fd0"/><circle cx="52" cy="34" r="9" fill="#19d3c5"/><path d="M46 26q-6-8-13-6M58 26q4-9 10-8" stroke="#ffd21c" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="49" cy="32" r="2" fill="#241243"/><circle cx="56" cy="32" r="2" fill="#241243"/><circle cx="20" cy="50" r="7" fill="#4a3220"/><circle cx="20" cy="50" r="3" fill="#ffc21c"/><circle cx="42" cy="50" r="7" fill="#4a3220"/><circle cx="42" cy="50" r="3" fill="#ffc21c"/><path d="M31 8l4 6-4 6-4-6z" fill="#ff4fa3"/></svg>',
  warden:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gWarden" cx="50%" cy="30%"><stop offset="0%" stop-color="#eafff5"/><stop offset="100%" stop-color="#0da271"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gWarden)"/><circle cx="32" cy="25" r="13" fill="#ffe3c8"/><path d="M19 24a13 13 0 0 1 26-2l-4-3-3 5-6-6-6 6-3-5-4 3z" fill="#2fa67e"/><circle cx="32" cy="9" r="6" fill="#2fa67e"/><ellipse cx="32" cy="7" rx="11" ry="3.2" fill="none" stroke="#2ee6a8" stroke-width="2.6"/><circle cx="26.5" cy="28.5" r="2.6" fill="#07714e"/><circle cx="37.5" cy="28.5" r="2.6" fill="#07714e"/><ellipse cx="22" cy="33" rx="3.2" ry="1.8" fill="#ff9eb8"/><ellipse cx="42" cy="33" rx="3.2" ry="1.8" fill="#ff9eb8"/><path d="M18 62l4-19h20l4 19z" fill="#2fa67e"/><path d="M32 46l4 6-4 6-4-6z" fill="#ffd21c"/><path d="M52 14v44" stroke="#6b4a2f" stroke-width="4" stroke-linecap="round"/><path d="M52 2l6 9-6 9-6-9z" fill="#2ee6a8"/><g fill="#ffc2da"><circle cx="14" cy="12" r="3.4"/><circle cx="19" cy="15" r="3.4"/><circle cx="15" cy="19" r="3.4"/></g><circle cx="15.5" cy="15.5" r="1.8" fill="#ffd21c"/></svg>',
  swordsman:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gSw" cx="50%" cy="32%"><stop offset="0%" stop-color="#ffe3f0"/><stop offset="100%" stop-color="#e56aa8"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gSw)"/><circle cx="32" cy="26" r="13" fill="#ffd9b3"/><path d="M19 22a13 13 0 0 1 26 0l-4-2-3 4-6-5-6 5-3-4z" fill="#4a3220"/><rect x="18" y="20" width="28" height="5" rx="2.5" fill="#f0442e"/><circle cx="27" cy="29" r="2.4" fill="#3a2410"/><circle cx="37" cy="29" r="2.4" fill="#3a2410"/><ellipse cx="22" cy="34" rx="3" ry="1.7" fill="#ffa8b8"/><ellipse cx="42" cy="34" rx="3" ry="1.7" fill="#ffa8b8"/><path d="M18 62l4-18h20l4 18z" fill="#ff8fb8"/><path d="M50 6l5 5-14 16-5-5z" fill="#eef4ff"/><rect x="33" y="24" width="10" height="4" rx="2" transform="rotate(45 38 26)" fill="#ffd21c"/></svg>',
  lootRunner:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gLR" cx="50%" cy="32%"><stop offset="0%" stop-color="#fff3b0"/><stop offset="100%" stop-color="#e08a00"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gLR)"/><circle cx="28" cy="27" r="12" fill="#c98a5e"/><path d="M16 24a12 12 0 0 1 24-2l-5-3-7 4-7-4z" fill="#1a1a2a"/><path d="M14 14h30l-4 7H18z" fill="#ffd21c"/><circle cx="24" cy="30" r="2.4" fill="#241243"/><circle cx="33" cy="30" r="2.4" fill="#241243"/><path d="M22 37q6 4 12 0" stroke="#7a3a1a" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M14 62l4-17h20l4 17z" fill="#2fa67e"/><circle cx="50" cy="42" r="11" fill="#b08968"/><circle cx="46" cy="34" r="4" fill="#ffd21c"/><circle cx="54" cy="33" r="3.4" fill="#ffd21c"/><path d="M50 24l3 5-3 5-3-5z" fill="#19d3c5"/></svg>',
  wallSapper:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gWS" cx="50%" cy="32%"><stop offset="0%" stop-color="#ffe9c2"/><stop offset="100%" stop-color="#c25a1a"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gWS)"/><rect x="38" y="18" width="20" height="34" rx="5" fill="#8a5a33"/><rect x="38" y="26" width="20" height="5" fill="#f0442e"/><rect x="38" y="42" width="20" height="5" fill="#f0442e"/><path d="M48 18q6-8 11-6" stroke="#ffd21c" stroke-width="3" fill="none"/><circle cx="60" cy="11" r="3.4" fill="#ffe97a"/><circle cx="25" cy="27" r="12" fill="#ffd9b3"/><path d="M13 24a12 12 0 0 1 24-2l-5-3-7 4-7-4z" fill="#2a1a3a"/><rect x="12" y="15" width="27" height="6" rx="3" fill="#33334d"/><circle cx="21" cy="30" r="2.4" fill="#f0442e"/><circle cx="30" cy="30" r="2.4" fill="#f0442e"/><path d="M11 62l4-17h20l4 17z" fill="#4a3a6b"/></svg>',
  giant:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gGi" cx="50%" cy="30%"><stop offset="0%" stop-color="#d9fbff"/><stop offset="100%" stop-color="#0e7a8f"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gGi)"/><path d="M14 14l-6-8 12 3zM50 14l6-8-12 3z" fill="#ffd21c"/><circle cx="32" cy="25" r="14" fill="#e8b88a"/><path d="M18 22a14 14 0 0 1 28 0l-5-3-4 5-5-6-5 6-4-5z" fill="#19a7c8"/><circle cx="26" cy="28" r="2.7" fill="#0e4a8f"/><circle cx="38" cy="28" r="2.7" fill="#0e4a8f"/><path d="M26 36q6 4 12 0" stroke="#8a5a33" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M10 62l5-20h34l5 20z" fill="#19a7c8"/><path d="M20 42h24l3 20H17z" fill="#bdf3ff"/><path d="M32 46l4.5 6.5L32 59l-4.5-6.5z" fill="#19d3c5"/><circle cx="9" cy="48" r="7" fill="#e8b88a"/><circle cx="55" cy="48" r="7" fill="#e8b88a"/></svg>',
  balloon:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gBa" cx="50%" cy="28%"><stop offset="0%" stop-color="#ffe9c2"/><stop offset="100%" stop-color="#c21807"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gBa)"/><ellipse cx="32" cy="24" rx="19" ry="20" fill="#f0442e"/><ellipse cx="32" cy="24" rx="10" ry="20" fill="#ffd21c"/><ellipse cx="32" cy="24" rx="4" ry="20" fill="#ff8fb8"/><circle cx="32" cy="22" r="4" fill="#fff"/><path d="M18 40l6 9M46 40l-6 9" stroke="#6b4a2f" stroke-width="2.6"/><rect x="23" y="48" width="18" height="11" rx="2" fill="#8a5a33"/><circle cx="32" cy="47" r="4.6" fill="#ffd9b3"/><circle cx="32" cy="61" r="3" fill="#33334d"/></svg>',
  wizard:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gWi" cx="50%" cy="30%"><stop offset="0%" stop-color="#efe6ff"/><stop offset="100%" stop-color="#5b32b8"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gWi)"/><path d="M32 2l9 22H23z" fill="#7b4fd0"/><ellipse cx="32" cy="25" rx="17" ry="4.4" fill="#5b32b8"/><circle cx="39" cy="6" r="3" fill="#ffd21c"/><circle cx="32" cy="34" r="11" fill="#ffe3c8"/><circle cx="27.5" cy="35" r="2.4" fill="#5b32b8"/><circle cx="36.5" cy="35" r="2.4" fill="#5b32b8"/><ellipse cx="23" cy="39.5" rx="2.8" ry="1.6" fill="#ffa8b8"/><ellipse cx="41" cy="39.5" rx="2.8" ry="1.6" fill="#ffa8b8"/><path d="M17 62l5-16h20l5 16z" fill="#5b32b8"/><path d="M52 14v42" stroke="#6b4a2f" stroke-width="3.6" stroke-linecap="round"/><circle cx="52" cy="12" r="6.5" fill="#9b5de5"/><circle cx="50" cy="10" r="2" fill="#fff"/></svg>',
  babyDragon:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gBD" cx="50%" cy="30%"><stop offset="0%" stop-color="#fff0f6"/><stop offset="100%" stop-color="#ff8fb8"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gBD)"/><path d="M8 18l15 9-6 4 7 5-12 1 3-8-7-3zM56 18L41 27l6 4-7 5 12 1-3-8 7-3z" fill="#ffc2da"/><ellipse cx="32" cy="46" rx="11" ry="13" fill="#ffa8c8"/><ellipse cx="32" cy="49" rx="6.5" ry="9" fill="#fff6fa"/><circle cx="32" cy="27" r="13" fill="#ffa8c8"/><path d="M22 17l-3-7 8 4zM42 17l3-7-8 4z" fill="#ffd21c"/><ellipse cx="32" cy="33" rx="7.5" ry="5.4" fill="#ffc2da"/><circle cx="25.5" cy="25" r="3.4" fill="#0e8f9e"/><circle cx="38.5" cy="25" r="3.4" fill="#0e8f9e"/><path d="M27 36q5 3.4 10 0" stroke="#a34a6e" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M32 8l3 4.4L32 17l-3-4.6z" fill="#ff4fa3"/></svg>',
  paladin:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gPa" cx="50%" cy="30%"><stop offset="0%" stop-color="#fffbe8"/><stop offset="100%" stop-color="#e08a00"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gPa)"/><path d="M15 16L4 8l3 14zM49 16l11-8-3 14z" fill="#fff"/><circle cx="32" cy="26" r="13" fill="#ffd9b3"/><path d="M19 24a13 13 0 0 1 26 0l-3-1a10 10 0 0 0-20 0z" fill="#f7f3ea"/><rect x="18" y="22" width="28" height="4.4" rx="2" fill="#ffc21c"/><rect x="30" y="25" width="4" height="9" rx="1.6" fill="#ffd21c"/><circle cx="26.5" cy="30" r="2.3" fill="#2a5ad8"/><circle cx="37.5" cy="30" r="2.3" fill="#2a5ad8"/><path d="M15 62l4-19h26l4 19z" fill="#f7f3ea"/><path d="M32 45l4 6-4 6-4-6z" fill="#19d3c5"/><path d="M53 4l5 5-13 17-5-5z" fill="#fff"/><rect x="37" y="23" width="10" height="4" rx="2" transform="rotate(45 42 25)" fill="#ffc21c"/></svg>',
  miner:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gMi" cx="50%" cy="32%"><stop offset="0%" stop-color="#ffe9c2"/><stop offset="100%" stop-color="#c25a1a"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gMi)"/><circle cx="30" cy="28" r="12.5" fill="#e8b88a"/><path d="M17 25a13 11 0 0 1 26 0z" fill="#ffd21c"/><rect x="15" y="24" width="30" height="4.6" rx="2.3" fill="#e08a00"/><circle cx="30" cy="19" r="4" fill="#fff3b0"/><circle cx="25" cy="31" r="2.4" fill="#3a2410"/><circle cx="35" cy="31" r="2.4" fill="#3a2410"/><path d="M24 38q6 4 12 0" stroke="#8a5a33" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M14 62l4-17h24l4 17z" fill="#ff8a3c"/><path d="M44 52L58 30" stroke="#8a5a33" stroke-width="4" stroke-linecap="round"/><path d="M42 24a18 18 0 0 1 20 6" stroke="#9aa4b8" stroke-width="4.4" fill="none" stroke-linecap="round"/></svg>',
  stormDragon:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gSD" cx="50%" cy="30%"><stop offset="0%" stop-color="#d9ecff"/><stop offset="100%" stop-color="#2a3a9e"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gSD)"/><path d="M4 12l18 12-6 4 8 6-14 2 4-10-8-4zM60 12L42 24l6 4-8 6 14 2-4-10 8-4z" fill="#7cc6f5"/><ellipse cx="32" cy="44" rx="13" ry="15" fill="#5c8aff"/><ellipse cx="32" cy="48" rx="8" ry="11" fill="#eaf6ff"/><circle cx="32" cy="24" r="14" fill="#5c8aff"/><path d="M21 13l-4-8 9 4zM43 13l4-8-9 4z" fill="#ffd21c"/><ellipse cx="32" cy="31" rx="8.5" ry="6" fill="#7cc6f5"/><circle cx="24.5" cy="22" r="3.1" fill="#ffe97a"/><circle cx="39.5" cy="22" r="3.1" fill="#ffe97a"/><path d="M34 38l-7 11h5l-3 9 10-13h-6l4-7z" fill="#ffd21c"/></svg>',
  yeti:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gYe" cx="50%" cy="30%"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#7cc6f5"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gYe)"/><path d="M16 16L8 6l13 4zM48 16l8-10-13 4z" fill="#7ce8ff"/><circle cx="32" cy="27" r="14" fill="#bdf3ff"/><path d="M18 24a14 14 0 0 1 28 0l-5-3-4 5-5-6-5 6-4-5z" fill="#fff"/><circle cx="26" cy="29" r="2.7" fill="#0e4a8f"/><circle cx="38" cy="29" r="2.7" fill="#0e4a8f"/><ellipse cx="21" cy="34" rx="3.2" ry="1.9" fill="#ffc2da"/><ellipse cx="43" cy="34" rx="3.2" ry="1.9" fill="#ffc2da"/><path d="M26 37q6 4 12 0" stroke="#2a7ad8" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M12 62l5-19h30l5 19z" fill="#eaffff"/><path d="M32 46l4 6-4 6-4-6z" fill="#7ce8ff"/><circle cx="52" cy="50" r="7" fill="#bdf3ff"/><circle cx="50" cy="49" r="1.4" fill="#0e4a8f"/><circle cx="54" cy="49" r="1.4" fill="#0e4a8f"/></svg>',
  dragonRider:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gDR" cx="50%" cy="30%"><stop offset="0%" stop-color="#d9ffe9"/><stop offset="100%" stop-color="#07714e"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gDR)"/><path d="M4 20l18 10-7 5 8 5-15 1 4-9-8-4zM60 20L42 30l7 5-8 5 15 1-4-9 8-4z" fill="#37b58a"/><ellipse cx="32" cy="47" rx="12" ry="13" fill="#2fa67e"/><ellipse cx="32" cy="50" rx="7" ry="9" fill="#eafff2"/><circle cx="32" cy="34" r="11" fill="#2fa67e"/><ellipse cx="32" cy="39" rx="7" ry="5" fill="#9fe8c8"/><circle cx="26" cy="32" r="2.6" fill="#ffe97a"/><circle cx="38" cy="32" r="2.6" fill="#ffe97a"/><circle cx="32" cy="16" r="8" fill="#ffd9b3"/><path d="M24 14a8 8 0 0 1 16 0l-4-2-4 3-4-3z" fill="#2a1a3a"/><path d="M24 34l3-11h10l3 11z" fill="#07714e"/><path d="M46 6l3 20" stroke="#6b4a2f" stroke-width="3.4" stroke-linecap="round"/><path d="M49 2l3 6-5 1z" fill="#19f0e0"/></svg>',
  titan:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gTi" cx="50%" cy="30%"><stop offset="0%" stop-color="#d9c6ff"/><stop offset="100%" stop-color="#241243"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gTi)"/><path d="M32 2l4.5 8L32 17l-4.5-7zM17 7l3.5 6L17 18l-3.5-5zM47 7l3.5 6L47 18l-3.5-5z" fill="#19d3c5"/><path d="M11 62l4-32 17-9 17 9 4 32z" fill="#5c4a86"/><path d="M18 62l2-25 12-6 12 6 2 25z" fill="#7a6a9e"/><circle cx="25" cy="34" r="3.2" fill="#19f0e0"/><circle cx="39" cy="34" r="3.2" fill="#19f0e0"/><rect x="26" y="41" width="12" height="3.4" rx="1.7" fill="#19f0e0"/><path d="M32 47l5 7-5 7-5-7z" fill="#19f0e0"/><ellipse cx="32" cy="60" rx="17" ry="3.4" fill="none" stroke="#19f0e0" stroke-width="2.6"/></svg>',
  rootRider:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gRR" cx="50%" cy="30%"><stop offset="0%" stop-color="#d9ffe9"/><stop offset="100%" stop-color="#1a6b4a"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gRR)"/><path d="M18 22L8 8M14 16l-7-3M50 22l10-14M54 16l7-3" stroke="#5b3a20" stroke-width="3.6" stroke-linecap="round"/><ellipse cx="32" cy="46" rx="15" ry="13" fill="#6b4a2f"/><ellipse cx="32" cy="42" rx="10" ry="8" fill="#8a6a44"/><circle cx="25" cy="40" r="2.8" fill="#2ee6a8"/><circle cx="39" cy="40" r="2.8" fill="#2ee6a8"/><ellipse cx="32" cy="49" rx="6" ry="4.4" fill="#a8845c"/><circle cx="32" cy="18" r="8.5" fill="#c98a5e"/><path d="M23 16a9 9 0 0 1 18 0l-4-2-5 3-5-3z" fill="#2fa67e"/><path d="M23 36l3-12h12l3 12z" fill="#37b58a"/><circle cx="14" cy="34" r="4.4" fill="#ffc2da"/><circle cx="50" cy="34" r="4.4" fill="#ffc2da"/></svg>',
  thrower:'<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="gTh" cx="50%" cy="30%"><stop offset="0%" stop-color="#ffe3f0"/><stop offset="100%" stop-color="#c2187a"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#gTh)"/><circle cx="14" cy="42" r="11" fill="#ff8fb8"/><circle cx="11" cy="34" r="5" fill="#ffc2da"/><circle cx="19" cy="35" r="4.4" fill="#ffc2da"/><circle cx="34" cy="26" r="12.5" fill="#ffe3c8"/><path d="M21 24a13 13 0 0 1 26-2l-4-3-3 5-6-6-6 6-3-5-4 3z" fill="#ff6fae"/><circle cx="29" cy="28" r="2.5" fill="#1f9e6e"/><circle cx="39" cy="28" r="2.5" fill="#1f9e6e"/><ellipse cx="24" cy="33" rx="3" ry="1.7" fill="#ff9eb8"/><ellipse cx="44" cy="33" rx="3" ry="1.7" fill="#ff9eb8"/><path d="M20 62l4-18h20l4 18z" fill="#2fa67e"/><circle cx="52" cy="18" r="8" fill="#ff6fae"/><g fill="#fff"><circle cx="52" cy="13" r="2.6"/><circle cx="56" cy="16" r="2.6"/><circle cx="54" cy="20" r="2.6"/><circle cx="50" cy="20" r="2.6"/><circle cx="48" cy="16" r="2.6"/></g><circle cx="52" cy="17" r="1.7" fill="#ffd21c"/></svg>',
  frostMite:'<svg width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#bdf3ff"/><circle cx="32" cy="36" r="16" fill="#eaffff"/><path d="M32 8l4 8-4 6-4-6zM18 14l3 6-3 5-3-5zM46 14l3 6-3 5-3-5z" fill="#7ce8ff"/><circle cx="26" cy="35" r="3" fill="#0e4a8f"/><circle cx="38" cy="35" r="3" fill="#0e4a8f"/><path d="M27 44l2.5 4L32 44l2.5 4L37 44" stroke="#fff" stroke-width="2.4" fill="none"/></svg>'

};

/* Phase 8 siege icons */
(function(){
  function sIcon(bg,inner){
    return '<svg width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="'+bg+'"/>'+inner+'</svg>';
  }
  TROOP_ICONS.stoneBlimp=sIcon("#5c4a86",
    '<ellipse cx="32" cy="26" rx="24" ry="15" fill="#a68fd0"/><path d="M14 18q18-8 36 0M12 30q20 8 40 0" stroke="#5c4a86" stroke-width="3" fill="none"/><path d="M54 22l8-6-2 12z" fill="#ff8fd0"/><rect x="22" y="40" width="20" height="11" rx="3" fill="#8a5a33"/><circle cx="32" cy="56" r="5" fill="#33334d"/>');
  TROOP_ICONS.stoneCart=sIcon("#4a5a7a",
    '<rect x="13" y="18" width="38" height="26" rx="6" fill="#9aa4b8"/><rect x="13" y="14" width="38" height="8" rx="4" fill="#6e7a92"/><circle cx="25" cy="31" r="3" fill="#241243"/><circle cx="39" cy="31" r="3" fill="#241243"/><path d="M14 16q-6-8-12-6M50 16q6-8 12-6" stroke="#ffd21c" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M18 48l4 6-4 6M46 48l-4 6 4 6" stroke="#ff8a3c" stroke-width="4" fill="none" stroke-linecap="round"/>');
  TROOP_ICONS.skyBalloon=sIcon("#8f1d1d",
    '<circle cx="32" cy="24" r="18" fill="#f0442e"/><path d="M32 6v36M18 12q8 12 0 26M46 12q-8 12 0 26" stroke="#ffd21c" stroke-width="3" fill="none"/><path d="M22 40l4 6M42 40l-4 6" stroke="#6b4a2f" stroke-width="3"/><rect x="23" y="46" width="18" height="12" rx="3" fill="#8a5a33"/><circle cx="32" cy="60" r="4" fill="#33334d"/>');
  TROOP_ICONS.logLauncher=sIcon("#0a5c3a",
    '<rect x="10" y="34" width="34" height="16" rx="4" fill="#37b58a"/><rect x="30" y="24" width="26" height="13" rx="6" fill="#8a5a33"/><circle cx="56" cy="30" r="6" fill="#e8d8ae"/><circle cx="18" cy="54" r="7" fill="#4a3220"/><circle cx="18" cy="54" r="3" fill="#ffc21c"/><circle cx="38" cy="54" r="7" fill="#4a3220"/><circle cx="38" cy="54" r="3" fill="#ffc21c"/><circle cx="46" cy="16" r="5" fill="#ffc2da"/>');
  TROOP_ICONS.flameFlinger=sIcon("#7a2408",
    '<rect x="12" y="38" width="36" height="14" rx="4" fill="#8a3a1a"/><path d="M32 8q10 12 4 22q-3 5-8 2q-8-5-2-14q2 5 6 5q-2-8 0-15z" fill="#ff6b1a"/><path d="M32 20q5 6 2 11q-4 4-7 0q-3-6 5-11z" fill="#ffd21c"/><circle cx="19" cy="56" r="6" fill="#4a3220"/><circle cx="41" cy="56" r="6" fill="#4a3220"/>');
  TROOP_ICONS.battleDrill=sIcon("#7a3a08",
    '<rect x="8" y="24" width="30" height="20" rx="8" fill="#c25a1a"/><path d="M38 20l20 14-20 14z" fill="#ffc21c"/><path d="M44 26l8 8-8 8M50 30l5 4-5 4" stroke="#8a5a33" stroke-width="3" fill="none"/><rect x="14" y="14" width="16" height="10" rx="3" fill="#6b4a2f"/><circle cx="18" cy="52" r="6" fill="#33334d"/><circle cx="32" cy="52" r="6" fill="#33334d"/>');
  TROOP_ICONS.troopLauncher=sIcon("#123a6e",
    '<rect x="10" y="46" width="38" height="9" rx="3" fill="#6b4a2f"/><path d="M20 46L44 16" stroke="#2a7ad8" stroke-width="7" stroke-linecap="round"/><path d="M18 46V28M40 46V30" stroke="#8a5a33" stroke-width="5"/><circle cx="48" cy="13" r="8" fill="#ffc2da"/><circle cx="48" cy="13" r="3" fill="#ffd21c"/><circle cx="18" cy="58" r="5" fill="#4a3220"/><circle cx="40" cy="58" r="5" fill="#4a3220"/>');
  TROOP_ICONS.skyShip=sIcon("#1a3a7a",
    '<ellipse cx="34" cy="16" rx="20" ry="10" fill="#5c8aff"/><path d="M32 24v22" stroke="#6b4a2f" stroke-width="4"/><path d="M34 26h18l-4 14H34z" fill="#ffffff"/><circle cx="43" cy="33" r="4" fill="#ffc2da"/><path d="M10 46q22 12 44 0l-6 10H16z" fill="#8a5a33"/><path d="M54 46l8-4-2 10z" fill="#19d3c5"/>');
})();
/* Phase 5 icons: original dark/super portraits drawn as compact SVG */
(function(){
  function icon(color,body,badge){
    return '<svg width="64" height="64" viewBox="0 0 64 64"><defs><radialGradient id="g'+Math.random().toString(36).slice(2,7)+
      '" cx="50%" cy="30%"><stop offset="0%" stop-color="#ffffff" stop-opacity=".85"/><stop offset="55%" stop-color="'+color+
      '"/><stop offset="100%" stop-color="#241243"/></radialGradient></defs>'+
      '<circle cx="32" cy="32" r="30" fill="'+color+'"/><circle cx="32" cy="32" r="30" fill="#241243" opacity=".28"/>'+body+
      (badge?'<circle cx="50" cy="14" r="10" fill="#ffd21c" stroke="#fff" stroke-width="2.4"/><path d="M50 7l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="#c21807"/>':"")+'</svg>';
  }
  function face(skin,hair,eye,extra){
    return (extra||"")+'<circle cx="32" cy="27" r="13" fill="'+skin+'"/>'+
      '<path d="M19 25a13 13 0 0 1 26-2l-4-3-3 5-6-6-6 6-3-5-4 3z" fill="'+hair+'"/>'+
      '<circle cx="26.5" cy="29.5" r="2.6" fill="'+eye+'"/><circle cx="37.5" cy="29.5" r="2.6" fill="'+eye+'"/>'+
      '<ellipse cx="22" cy="34" rx="3" ry="1.7" fill="#ff9eb8" opacity=".8"/><ellipse cx="42" cy="34" rx="3" ry="1.7" fill="#ff9eb8" opacity=".8"/>';
  }
  var horns='<path d="M20 16L12 5l12 4zM44 16l8-11-12 4z" fill="#ffd21c"/>';
  var wings=function(c){return '<path d="M6 16l17 10-7 4 8 6-14 1 4-9-8-4zM58 16L41 26l7 4-8 6 14 1-4-9 8-4z" fill="'+c+'"/>';};
  TROOP_ICONS.darkImp=icon("#7b4fd0",wings("#5c3a9e")+horns+face("#c9a8e8","#3c1e7e","#ff2b6e")+
    '<path d="M18 62l4-18h20l4 18z" fill="#3c1e7e"/><path d="M32 46l3.4 5L32 56l-3.4-5z" fill="#b07fe8"/>');
  TROOP_ICONS.hopper=icon("#e56aa8",face("#ffe3c8","#ff5f9e","#1f9e6e")+
    '<ellipse cx="32" cy="54" rx="17" ry="10" fill="#37b58a"/><circle cx="20" cy="46" r="5" fill="#5cf0b8"/><circle cx="44" cy="46" r="5" fill="#5cf0b8"/>'+
    '<circle cx="20" cy="45" r="2" fill="#241243"/><circle cx="44" cy="45" r="2" fill="#241243"/><path d="M18 44l4-14h20l4 14z" fill="#ff8fb8"/>');
  TROOP_ICONS.valkyrie=icon("#c2185e",face("#ffe3c8","#f0442e","#7a1020",horns)+
    '<path d="M17 62l5-19h20l5 19z" fill="#8a1a44"/><path d="M50 8a22 22 0 0 1 6 20l-9-3 3-8-6-3z" fill="#e8d8ae"/><path d="M14 8a22 22 0 0 0-6 20l9-3-3-8 6-3z" fill="#e8d8ae"/>');
  TROOP_ICONS.witch=icon("#5b32b8",'<path d="M32 2l10 24H22z" fill="#3c1e7e"/><ellipse cx="32" cy="27" rx="18" ry="4.6" fill="#2a1040"/>'+
    face("#e8d8ff","#9b5de5","#ff2b6e")+'<path d="M17 62l5-17h20l5 17z" fill="#3c1e7e"/><circle cx="52" cy="50" r="8" fill="#f2ecff"/><circle cx="49" cy="49" r="2" fill="#241243"/><circle cx="55" cy="49" r="2" fill="#241243"/>');
  TROOP_ICONS.bowler=icon("#2a5ad8",face("#c98a5e","#1a2a5c","#2a5ad8")+
    '<path d="M16 62l5-19h22l5 19z" fill="#2a5ad8"/><circle cx="50" cy="48" r="12" fill="#5c8aff"/><path d="M50 38l3.4 6L50 50l-3.4-6z" fill="#d9ecff"/>');
  TROOP_ICONS.frostGolem=icon("#2a7ad8",'<path d="M14 62l4-32 14-8 14 8 4 32z" fill="#7cc6f5"/><path d="M20 62l2-24 10-5 10 5 2 24z" fill="#bdf3ff"/>'+
    '<path d="M32 4l4 8-4 6-4-6zM18 10l3 6-3 5-3-5zM46 10l3 6-3 5-3-5z" fill="#eaffff"/>'+
    '<circle cx="26" cy="34" r="3" fill="#0e4a8f"/><circle cx="38" cy="34" r="3" fill="#0e4a8f"/><path d="M32 44l4 6-4 6-4-6z" fill="#19d3c5"/>');
  TROOP_ICONS.lavaHound=icon("#c25a1a",wings("#8a3a1a")+
    '<ellipse cx="32" cy="42" rx="14" ry="16" fill="#e05a1a"/><ellipse cx="32" cy="47" rx="8" ry="11" fill="#ffd9a0"/>'+
    '<circle cx="32" cy="23" r="14" fill="#e05a1a"/><path d="M21 13l-4-8 9 4zM43 13l4-8-9 4z" fill="#ffd21c"/>'+
    '<circle cx="25" cy="21" r="3" fill="#ffe97a"/><circle cx="39" cy="21" r="3" fill="#ffe97a"/><ellipse cx="32" cy="30" rx="8" ry="5.6" fill="#ffb35c"/>');
  TROOP_ICONS.headhunter=icon("#07714e",face("#c98a5e","#1a3a2a","#2ee6a8")+
    '<path d="M17 62l5-19h20l5 19z" fill="#1a4a3a"/><path d="M52 6l3 22M55 28l-8 4 5 6" stroke="#2ee6a8" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="52" cy="6" r="4" fill="#b07fe8"/>');
  TROOP_ICONS.apprentice=icon("#0da271",face("#ffe3c8","#2fa67e","#07714e")+
    '<ellipse cx="32" cy="8" rx="11" ry="3.2" fill="none" stroke="#2ee6a8" stroke-width="2.6"/>'+
    '<path d="M17 62l5-19h20l5 19z" fill="#2fa67e"/><path d="M32 46l4 6-4 6-4-6z" fill="#ffd21c"/><path d="M53 16v42" stroke="#6b4a2f" stroke-width="4" stroke-linecap="round"/><circle cx="53" cy="12" r="6" fill="#2ee6a8"/>');
  TROOP_ICONS.druid=icon("#1a6b4a",'<path d="M18 18L8 6M14 12l-7-2M46 18l10-12M50 12l7-2" stroke="#5b3a20" stroke-width="3.6" stroke-linecap="round"/>'+
    face("#e8b88a","#37b58a","#07714e")+'<path d="M16 62l5-19h22l5 19z" fill="#2fa67e"/><circle cx="14" cy="50" r="9" fill="#6b4a2f"/><circle cx="11" cy="48" r="1.8" fill="#2ee6a8"/><circle cx="17" cy="48" r="1.8" fill="#2ee6a8"/>');
  TROOP_ICONS.furnace=icon("#8a2a1a",'<rect x="15" y="18" width="34" height="38" rx="7" fill="#4a3220"/><rect x="21" y="30" width="22" height="18" rx="4" fill="#ff8a3c"/>'+
    '<path d="M32 34c3 6-4 8-4 12a5 5 0 0 0 10 0c0-5-4-6-6-12z" fill="#ffd21c"/><rect x="24" y="8" width="16" height="12" rx="3" fill="#6b4a2f"/>'+
    '<circle cx="25" cy="24" r="2.6" fill="#ffe97a"/><circle cx="39" cy="24" r="2.6" fill="#ffe97a"/>');
  TROOP_ICONS.ruinWitch=icon("#3c1e7e",'<path d="M32 0l11 26H21z" fill="#241243"/><ellipse cx="32" cy="28" rx="19" ry="4.8" fill="#1a0a30"/>'+
    face("#d9c6ff","#5c4a86","#ff2b6e",horns)+'<path d="M16 62l5-18h22l5 18z" fill="#241243"/><path d="M32 46l4 6-4 6-4-6z" fill="#9b5de5"/>');
  TROOP_ICONS.skeleton=icon("#8a8474",'<circle cx="32" cy="26" r="14" fill="#f2ecff"/><circle cx="26" cy="26" r="3.4" fill="#241243"/><circle cx="38" cy="26" r="3.4" fill="#241243"/><path d="M25 38h14M28 38v6M32 38v6M36 38v6" stroke="#241243" stroke-width="2.4"/><path d="M20 62l4-14h16l4 14z" fill="#d9d2c2"/>');
  TROOP_ICONS.ruinSkeleton=TROOP_ICONS.skeleton;
  TROOP_ICONS.bigSkeleton=TROOP_ICONS.skeleton;
  TROOP_ICONS.lavaPup=icon("#e05a1a",wings("#c25a1a")+'<circle cx="32" cy="34" r="15" fill="#ff8a3c"/><circle cx="26" cy="32" r="3" fill="#ffe97a"/><circle cx="38" cy="32" r="3" fill="#ffe97a"/><ellipse cx="32" cy="41" rx="7" ry="5" fill="#ffd9a0"/>');
  TROOP_ICONS.fireMite=icon("#c21807",'<circle cx="32" cy="38" r="15" fill="#ff8a3c"/><path d="M32 8c4 9-6 12-6 19a7 7 0 0 0 14 0c0-6-5-8-8-19z" fill="#ffd21c"/><circle cx="26" cy="38" r="2.8" fill="#7a1020"/><circle cx="38" cy="38" r="2.8" fill="#7a1020"/>');
  TROOP_ICONS.golemite=icon("#5c4a86",'<path d="M16 60l4-26 12-7 12 7 4 26z" fill="#7a6a9e"/><circle cx="26" cy="36" r="2.8" fill="#19f0e0"/><circle cx="38" cy="36" r="2.8" fill="#19f0e0"/><path d="M32 12l3.4 6L32 24l-3.4-6z" fill="#ff4fa3"/>');
  SUPER_ORDER.forEach(function(k){
    var base=TROOPS[k].base;
    TROOP_ICONS[k]=icon(TROOPS[k].color,
      '<circle cx="32" cy="34" r="21" fill="#ffffff" opacity=".22"/>'+
      '<path d="M14 20l4-10 7 7 7-11 7 11 7-7 4 10-5 5H19z" fill="#ffd21c"/>'+
      face("#ffe3c8","#4a3220","#7a1020")+
      '<path d="M16 62l5-18h22l5 18z" fill="'+TROOPS[k].color+'"/>',true);
    if(TROOP_ICONS[base]&&["dragon","balloon","yeti","lavaHound","darkImp","hopper"].indexOf(base)>=0)
      TROOP_ICONS[k]=TROOP_ICONS[base].replace("</svg>",
        '<circle cx="50" cy="14" r="10" fill="#ffd21c" stroke="#fff" stroke-width="2.4"/><path d="M50 7l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="#c21807"/></svg>');
  });
})();

/* Phase 9 event troop icons */
(function(){
  function eIcon(color,body){
    return '<svg width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="'+color+'"/>'+
      '<circle cx="32" cy="32" r="30" fill="#241243" opacity=".18"/>'+
      '<circle cx="24" cy="20" r="13" fill="#ffffff" opacity=".28"/>'+body+
      '<circle cx="51" cy="13" r="9" fill="#c2187a" stroke="#fff" stroke-width="2.2"/>'+
      '<path d="M51 7.5l1.7 3.5 3.9.5-2.8 2.7.7 3.8-3.5-1.8-3.5 1.8.7-3.8-2.8-2.7 3.9-.5z" fill="#ffe3f0"/></svg>';
  }
  TROOP_ICONS.snowGolem=eIcon("#7ce8ff",'<circle cx="32" cy="42" r="16" fill="#ffffff"/><circle cx="32" cy="22" r="12" fill="#eaffff"/><circle cx="27" cy="20" r="2.4" fill="#241243"/><circle cx="37" cy="20" r="2.4" fill="#241243"/><path d="M32 23l7 2-7 2z" fill="#ff8a3c"/><path d="M32 4l3.4 6L32 16l-3.4-6z" fill="#2a9db8"/><circle cx="32" cy="40" r="2.6" fill="#241243"/><circle cx="32" cy="48" r="2.6" fill="#241243"/>');
  TROOP_ICONS.pumpkinImp=eIcon("#ff8a3c",'<circle cx="32" cy="34" r="19" fill="#ff8a3c"/><rect x="29" y="9" width="6" height="9" rx="2.4" fill="#2fa67e"/><path d="M20 29l6-4v8zM44 29l-6-4v8z" fill="#4a2c00"/><path d="M20 42q12 9 24 0l-5 7h-5l-2-4-3 4h-5z" fill="#4a2c00"/>');
  TROOP_ICONS.birthdayKnight=eIcon("#ff8fd0",'<circle cx="32" cy="30" r="14" fill="#ffe3c8"/><path d="M18 28a14 14 0 0 1 28 0l-4 3-4-6-6 5-6-5-4 6z" fill="#8a76b8"/><rect x="20" y="8" width="24" height="9" rx="3" fill="#ff8fd0"/><rect x="24" y="1" width="16" height="8" rx="3" fill="#fff3e0"/><circle cx="32" cy="1" r="3.4" fill="#f0442e"/><path d="M16 62l5-16h22l5 16z" fill="#5c8aff"/><path d="M32 48l3.4 5L32 58l-3.4-5z" fill="#ffd21c"/>');
  TROOP_ICONS.royalGhost=eIcon("#b07fe8",'<path d="M18 58V32a14 14 0 0 1 28 0v26l-7-6-7 6-7-6z" fill="#e8e2ff"/><circle cx="26" cy="31" r="3" fill="#5c3aa8"/><circle cx="38" cy="31" r="3" fill="#5c3aa8"/><ellipse cx="32" cy="40" rx="4" ry="5" fill="#5c3aa8"/><path d="M20 16l3-9 6 6 3-9 3 9 6-6 3 9-5 4H25z" fill="#ffd21c"/>');
  TROOP_ICONS.partyWizard=eIcon("#ff4fa3",'<circle cx="32" cy="34" r="13" fill="#ffe3c8"/><path d="M22 40q10 10 20 0l-3 13H25z" fill="#f7f3ea"/><path d="M32 2l11 24H21z" fill="#ff4fa3"/><circle cx="32" cy="3" r="4.4" fill="#ffd21c"/><circle cx="14" cy="18" r="3.4" fill="#19d3c5"/><circle cx="50" cy="22" r="3.4" fill="#ffd21c"/><circle cx="12" cy="44" r="3" fill="#7ce8ff"/><circle cx="52" cy="46" r="3" fill="#ff8a3c"/>');
  TROOP_ICONS.iceArcher=eIcon("#2a9db8",'<circle cx="30" cy="28" r="13" fill="#ffe3c8"/><path d="M17 26a13 13 0 0 1 26-2l-5 4-4-7-5 6-5-6-4 7z" fill="#7ce8ff"/><path d="M32 2l4.4 8L32 18l-4.4-8z" fill="#bdf3ff"/><path d="M16 62l4-18h20l4 18z" fill="#2a7ad8"/><path d="M48 14a22 22 0 0 1 0 34" stroke="#bdf3ff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M30 31h22M46 25l7 6-7 6" stroke="#ffffff" stroke-width="3.2" fill="none" stroke-linecap="round"/>');
})();
/* Phase 6 spell icons: original compact SVG per spell */
(function(){
  function sIcon(color,body){
    return '<svg width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="'+color+'"/>'+
      '<circle cx="32" cy="32" r="30" fill="#241243" opacity=".22"/>'+
      '<circle cx="24" cy="20" r="13" fill="#ffffff" opacity=".28"/>'+body+'</svg>';
  }
  TROOP_ICONS.clone=sIcon("#ff8fd0",'<path d="M24 14c7 6 7 15 0 21-7-6-7-15 0-21z" fill="#fff"/><path d="M42 24c7 6 7 15 0 21-7-6-7-15 0-21z" fill="#ffe3f0" opacity=".85"/><circle cx="24" cy="46" r="4" fill="#ffd21c"/><circle cx="42" cy="52" r="3" fill="#fff"/>');
  TROOP_ICONS.totem=sIcon("#ffb35c",'<rect x="22" y="12" width="20" height="38" rx="4" fill="#8a76b8"/><rect x="19" y="8" width="26" height="8" rx="3" fill="#ffd21c"/><circle cx="27" cy="26" r="3.2" fill="#ffe97a"/><circle cx="37" cy="26" r="3.2" fill="#ffe97a"/><rect x="26" y="36" width="12" height="4" rx="2" fill="#4a3220"/><path d="M32 50l4 6-4 5-4-5z" fill="#ff4fa3"/>');
  TROOP_ICONS.invis=sIcon("#7b6fd0",'<path d="M8 32c7-11 16-16 24-16s17 5 24 16c-7 11-16 16-24 16S15 43 8 32z" fill="#fff" opacity=".92"/><circle cx="32" cy="32" r="9" fill="#5b32b8"/><path d="M14 52L50 12" stroke="#ffd21c" stroke-width="5" stroke-linecap="round"/>');
  TROOP_ICONS.recall=sIcon("#0da271",'<rect x="16" y="8" width="5" height="48" rx="2" fill="#6b4a2f"/><path d="M21 10h30l-8 11 8 11H21z" fill="#5cf0b8"/><path d="M34 16l3 5 5 .7-3.6 3.5.9 5-5.3-2.8L29 30l.9-5-3.6-3.5 5-.7z" fill="#ffd21c"/>');
  TROOP_ICONS.revive=sIcon("#ff9eb8",'<g fill="#fff"><path d="M32 8c6 7 6 14 0 19-6-5-6-12 0-19z"/><path d="M12 24c9 1 14 6 15 13-7 0-13-4-15-13z"/><path d="M52 24c-9 1-14 6-15 13 7 0 13-4 15-13z"/><path d="M18 50c6-6 12-7 17-4-3 6-9 8-17 4z"/><path d="M46 50c-6-6-12-7-17-4 3 6 9 8 17 4z"/></g><circle cx="32" cy="34" r="7" fill="#ffd21c"/><path d="M32 29v10M27 34h10" stroke="#c21807" stroke-width="3.4" stroke-linecap="round"/>');
  TROOP_ICONS.heroic=sIcon("#e08a00",'<path d="M14 22l4-12 9 8 5-12 5 12 9-8 4 12-5 6H19z" fill="#ffd21c" stroke="#fff" stroke-width="2"/><path d="M32 34l4.5 9 10 1.4-7.2 7 1.7 9.8L32 56l-9 5.2L24.7 51.4l-7.2-7 10-1.4z" fill="#fff"/>');
  TROOP_ICONS.poison=sIcon("#0d7a4a",'<path d="M32 6c9 13 16 22 16 32a16 16 0 1 1-32 0c0-10 7-19 16-32z" fill="#2ee6a8"/><circle cx="26" cy="38" r="4" fill="#04382a"/><circle cx="38" cy="38" r="4" fill="#04382a"/><path d="M24 50q8 6 16 0" stroke="#04382a" stroke-width="3.4" fill="none" stroke-linecap="round"/><circle cx="46" cy="18" r="5" fill="#b8ffe2" opacity=".8"/>');
  TROOP_ICONS.quake=sIcon("#8a5a33",'<path d="M8 50l14-8 6 6 8-14 6 8 14-6v20H8z" fill="#c98a5c"/><path d="M34 6l-6 16 8 4-10 18" stroke="#ffd21c" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 24l8 6M50 20l-8 8" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>');
  TROOP_ICONS.haste=sIcon("#2a7ad8",'<g stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"><path d="M10 22h30a8 8 0 1 0-8-8"/><path d="M6 36h38a8 8 0 1 1-8 8"/><path d="M14 50h22"/></g>');
  TROOP_ICONS.skeletonCall=sIcon("#5c4a86",'<circle cx="32" cy="28" r="17" fill="#f2ecff"/><rect x="24" y="40" width="16" height="11" rx="3" fill="#f2ecff"/><circle cx="25" cy="28" r="4.4" fill="#241243"/><circle cx="39" cy="28" r="4.4" fill="#241243"/><path d="M32 33l3 6h-6z" fill="#241243"/><path d="M27 45v6M32 45v6M37 45v6" stroke="#241243" stroke-width="2.4"/>');
  TROOP_ICONS.batSwarm=sIcon("#4a2c8a",'<path d="M32 26c-8-12-22-14-26-6 5 1 6 5 5 9 5-3 9-1 11 3 2-4 6-6 10-6zM32 26c8-12 22-14 26-6-5 1-6 5-5 9-5-3-9-1-11 3-2-4-6-6-10-6z" fill="#9b5de5"/><ellipse cx="32" cy="38" rx="10" ry="13" fill="#5b32b8"/><path d="M25 28l-3-9 8 5zM39 28l3-9-8 5z" fill="#5b32b8"/><circle cx="28" cy="37" r="2.6" fill="#ffd21c"/><circle cx="36" cy="37" r="2.6" fill="#ffd21c"/><path d="M28 45l2 5 2-5 2 5 2-5" stroke="#fff" stroke-width="2.2" fill="none"/>');
  TROOP_ICONS.overgrowth=sIcon("#1a6b4a",'<path d="M14 54C14 30 26 14 50 10c2 24-10 40-32 44z" fill="#2ee6a8"/><path d="M16 52C26 38 36 26 48 14" stroke="#0d7a4a" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="24" cy="24" r="5" fill="#ff8fd0"/><circle cx="42" cy="42" r="4" fill="#ffd21c"/>');
  TROOP_ICONS.iceBlock=sIcon("#2a7ad8",'<path d="M32 6l20 12v26L32 58 12 44V18z" fill="#bdf3ff" opacity=".94"/><path d="M32 6v26M12 18l20 14 20-14M32 32v26" stroke="#fff" stroke-width="3" fill="none"/><path d="M24 24l5 6M40 24l-5 6" stroke="#7ce8ff" stroke-width="3.4" stroke-linecap="round"/>');
  TROOP_ICONS.angryRoar=sIcon("#c21807",'<path d="M32 4c5 12-8 16-8 26a9 9 0 0 0 18 0c0-6-4-9-6-14 8 4 13 12 13 21a17 17 0 1 1-34 0C15 24 24 16 32 4z" fill="#ff8a3c"/><circle cx="26" cy="40" r="3" fill="#7a1020"/><circle cx="38" cy="40" r="3" fill="#7a1020"/><path d="M24 50q8-6 16 0" stroke="#7a1020" stroke-width="3.4" fill="none" stroke-linecap="round"/>');
  TROOP_ICONS.snowGift=sIcon("#7cc6f5",'<rect x="13" y="26" width="38" height="30" rx="4" fill="#ff4fa3"/><rect x="10" y="18" width="44" height="11" rx="4" fill="#ff8fd0"/><rect x="28" y="18" width="8" height="38" fill="#ffd21c"/><path d="M32 18c-10 0-14-4-12-9 2-6 11-3 12 9zm0 0c10 0 14-4 12-9-2-6-11-3-12 9z" fill="#ffe97a"/><g stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M16 8v8M12 12h8M48 6v8M44 10h8"/></g>');
  TROOP_ICONS.birthdayBoom=sIcon("#c2187a",'<rect x="13" y="36" width="38" height="20" rx="4" fill="#fff"/><rect x="13" y="36" width="38" height="8" rx="4" fill="#ff8fd0"/><rect x="20" y="22" width="24" height="15" rx="4" fill="#ffe3f0"/><g stroke="#ffd21c" stroke-width="3.4" stroke-linecap="round"><path d="M24 22v-8M32 22v-10M40 22v-8"/></g><g fill="#ffe97a"><circle cx="24" cy="11" r="3.4"/><circle cx="32" cy="9" r="3.4"/><circle cx="40" cy="11" r="3.4"/></g><g fill="#2ee6a8"><circle cx="21" cy="49" r="2.4"/><circle cx="32" cy="51" r="2.4"/><circle cx="43" cy="49" r="2.4"/></g>');
  TROOP_ICONS.frostmiteBag=sIcon("#2a7ad8",'<path d="M22 18h20l5 34a6 6 0 0 1-6 7H23a6 6 0 0 1-6-7z" fill="#8a5a33"/><rect x="20" y="12" width="24" height="9" rx="4" fill="#6b4a2f"/><circle cx="32" cy="40" r="11" fill="#eaffff"/><path d="M32 24l3 6-3 5-3-5zM22 29l2.4 5L22 38l-2.4-4zM42 29l2.4 5L42 38l-2.4-4z" fill="#7ce8ff"/><circle cx="28" cy="41" r="2" fill="#0e4a8f"/><circle cx="36" cy="41" r="2" fill="#0e4a8f"/>');
  TROOP_ICONS.yellowCard=sIcon("#b8860b",'<rect x="19" y="7" width="27" height="50" rx="5" fill="#ffd21c" stroke="#fff" stroke-width="3" transform="rotate(8 32 32)"/><path d="M25 22h15M25 32h15M25 42h9" stroke="#8a5a00" stroke-width="4" stroke-linecap="round" transform="rotate(8 32 32)"/>');
  TROOP_ICONS.bat=TROOP_ICONS.batSwarm;
  TROOP_ICONS.totemStone=TROOP_ICONS.totem;
})();
/* Phase 7 icons: heroes + pets (original compact SVG) */
(function(){
  function hIcon(color,inner){
    return '<svg width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="'+color+'"/>'+
      '<circle cx="32" cy="32" r="30" fill="none" stroke="#ffffff" stroke-opacity=".45" stroke-width="2.4"/>'+inner+'</svg>';
  }
  function face(skin,hair,body,extra){
    return '<circle cx="32" cy="26" r="13" fill="'+skin+'"/>'+
      '<path d="M19 25a13 13 0 0 1 26 0l-4-2a10 10 0 0 0-18 0z" fill="'+hair+'"/>'+
      '<circle cx="26.5" cy="29" r="2.4" fill="#2a1a3a"/><circle cx="37.5" cy="29" r="2.4" fill="#2a1a3a"/>'+
      '<ellipse cx="22" cy="34" rx="3.2" ry="1.8" fill="#ffa8b8" opacity=".8"/>'+
      '<ellipse cx="42" cy="34" rx="3.2" ry="1.8" fill="#ffa8b8" opacity=".8"/>'+
      '<path d="M28.5 36q3.5 2.6 7 0" stroke="#b5503c" stroke-width="1.9" fill="none" stroke-linecap="round"/>'+
      '<path d="M17 62l4-18h22l4 18z" fill="'+body+'"/>'+(extra||"");
  }
  TROOP_ICONS.king=hIcon("#c96a1e",face("#ffd9b3","#6b4a2f","#8a5a33",
    '<path d="M18 16l3-8 5 6 6-9 6 9 5-6 3 8z" fill="#ffd21c" stroke="#e08a00" stroke-width="1.6"/>'+
    '<path d="M24 38q8 10 16 0l-2 12q-6 4-12 0z" fill="#6b4a2f"/>'+
    '<path d="M52 10l4 4-12 16-4-4z" fill="#ffe9c8"/>'));
  TROOP_ICONS.prince=hIcon("#3c1e7e",face("#e8d8ff","#2a1040","#3c1e7e",
    '<path d="M20 18q-6-8-2-14 5 4 7 10zM44 18q6-8 2-14-5 4-7 10z" fill="#2a1040"/>'+
    '<circle cx="50" cy="34" r="8" fill="#7b2e8f"/><circle cx="47" cy="31" r="2.6" fill="#d9b8ff"/>'+
    '<path d="M8 30q-4 14 4 22l4-18zM56 30q4 14-4 22l-4-18z" fill="#2a1040" opacity=".85"/>'));
  TROOP_ICONS.champion=hIcon("#e56aa8",face("#ffe3c8","#ff5f9e","#ff8fb8",
    '<circle cx="15" cy="42" r="11" fill="#ff8fb8" stroke="#ffd21c" stroke-width="3"/>'+
    '<path d="M15 36l3 6-3 6-3-6z" fill="#ffd21c"/>'+
    '<path d="M50 6l3 10-6 2z" fill="#ffc2da"/><rect x="47" y="16" width="3.4" height="34" rx="1.7" transform="rotate(14 49 33)" fill="#8a5a33"/>'));
  TROOP_ICONS.duke=hIcon("#2a3a9e",
    '<ellipse cx="32" cy="40" rx="17" ry="14" fill="#5c8aff"/>'+
    '<path d="M14 34Q2 22 6 10q12 2 16 14zM50 34q12-12 8-24-12 2-16 14z" fill="#2a3a9e"/>'+
    '<circle cx="32" cy="26" r="13" fill="#5c8aff"/>'+
    '<path d="M22 16l3-8 4 6 3-9 3 9 4-6 3 8z" fill="#ffd21c"/>'+
    '<circle cx="26.5" cy="27" r="2.6" fill="#10204d"/><circle cx="37.5" cy="27" r="2.6" fill="#10204d"/>'+
    '<ellipse cx="32" cy="35" rx="7" ry="5" fill="#bdf3ff"/><circle cx="29" cy="34" r="1.4" fill="#2a3a9e"/><circle cx="35" cy="34" r="1.4" fill="#2a3a9e"/>'+
    '<path d="M24 52q8 5 16 0" stroke="#ffd21c" stroke-width="3" fill="none"/>');
  function petIcon(color,body,belly,extra){
    return hIcon(color,
      '<ellipse cx="32" cy="42" rx="17" ry="13" fill="'+body+'"/>'+
      '<circle cx="32" cy="28" r="14" fill="'+body+'"/>'+
      '<ellipse cx="32" cy="34" rx="8" ry="6" fill="'+belly+'"/>'+
      '<circle cx="26.5" cy="27" r="2.6" fill="#241243"/><circle cx="37.5" cy="27" r="2.6" fill="#241243"/>'+
      '<circle cx="25.6" cy="26" r="0.9" fill="#fff"/><circle cx="36.6" cy="26" r="0.9" fill="#fff"/>'+
      '<ellipse cx="21" cy="33" rx="3.4" ry="2" fill="#ffa8b8" opacity=".85"/>'+
      '<ellipse cx="43" cy="33" rx="3.4" ry="2" fill="#ffa8b8" opacity=".85"/>'+(extra||""));
  }
  var earsPoint='<path d="M20 20l-3-11 10 5zM44 20l3-11-10 5z" fill="BODY"/>';
  function withEars(svg,color){return svg.split("BODY").join(color);}
  TROOP_ICONS.crystalPup=petIcon("#2a7ad8","#7cc6f5","#eaf6ff",
    '<ellipse cx="17" cy="28" rx="5" ry="11" fill="#2a7ad8"/><ellipse cx="47" cy="28" rx="5" ry="11" fill="#2a7ad8"/>'+
    '<circle cx="32" cy="33" r="3" fill="#241243"/><path d="M32 48l3.4 5L32 58l-3.4-5z" fill="#19d3c5"/>');
  TROOP_ICONS.stormOwl=petIcon("#2a3a9e","#5c8aff","#eaf6ff",
    withEars(earsPoint,"#5c8aff")+'<path d="M27 33h10l-5 7z" fill="#ffc21c"/>'+
    '<circle cx="26.5" cy="27" r="5" fill="none" stroke="#fff" stroke-width="2"/><circle cx="37.5" cy="27" r="5" fill="none" stroke="#fff" stroke-width="2"/>');
  TROOP_ICONS.mightyBoar=petIcon("#8a5a33","#c98a5c","#e8c8a8",
    withEars(earsPoint,"#c98a5c")+'<ellipse cx="32" cy="35" rx="7" ry="5.4" fill="#e8a8b8"/>'+
    '<circle cx="29.5" cy="35" r="1.3" fill="#8a3a4d"/><circle cx="34.5" cy="35" r="1.3" fill="#8a3a4d"/>'+
    '<path d="M21 40q-4-6 1-10M43 40q4-6-1-10" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round"/>');
  TROOP_ICONS.sakuraUnicorn=petIcon("#e56aa8","#ffffff","#ffe3f0",
    withEars(earsPoint,"#ffffff")+'<path d="M32 2l4 14h-8z" fill="#ffd21c"/>'+
    '<path d="M18 22q-4 16 2 26l6-20z" fill="#ff8fb8"/><circle cx="32" cy="34" r="2.6" fill="#ff8fb8"/>');
  TROOP_ICONS.frostFox=petIcon("#19a7c8","#bdf3ff","#ffffff",
    withEars(earsPoint,"#bdf3ff")+'<path d="M32 30l3 5-3 5-3-5z" fill="#7ce8ff"/><circle cx="32" cy="35" r="2.4" fill="#0e4a8f"/>');
  TROOP_ICONS.tunnelMole=petIcon("#6b4a2f","#8a5a33","#d9b88a",
    '<circle cx="18" cy="20" r="6" fill="#8a5a33"/><circle cx="46" cy="20" r="6" fill="#8a5a33"/>'+
    '<ellipse cx="32" cy="35" rx="6" ry="4.6" fill="#ffc2da"/>'+
    '<path d="M12 52l6-3M14 57l6-3M52 52l-6-3M50 57l-6-3" stroke="#fff" stroke-width="3" stroke-linecap="round"/>');
  TROOP_ICONS.poisonLizard=petIcon("#0da271","#2ee6a8","#d9fff2",
    '<path d="M16 30q-8-2-9-12 9 0 12 8zM48 30q8-2 9-12-9 0-12 8z" fill="#0da271"/>'+
    '<path d="M32 38q0 8-5 10M32 38q0 8 5 10" stroke="#ff4fa3" stroke-width="2.6" fill="none" stroke-linecap="round"/>');
  TROOP_ICONS.phoenixPet=petIcon("#c22e4d","#ff8a3c","#ffe3b3",
    '<path d="M24 16q-2-12 4-16 2 8 4 12 2-6 8-10 0 10-6 16z" fill="#f0442e"/>'+
    '<path d="M27 33h10l-5 7z" fill="#ffc21c"/>'+
    '<path d="M13 38Q3 30 5 18q11 3 14 13zM51 38q10-8 8-20-11 3-14 13z" fill="#f0442e"/>');
  TROOP_ICONS.spiritFox=petIcon("#7b4fd0","#d9c6ff","#ffffff",
    withEars(earsPoint,"#d9c6ff")+'<circle cx="32" cy="35" r="2.4" fill="#5b32b8"/>'+
    '<circle cx="14" cy="48" r="3" fill="#fff" opacity=".8"/><circle cx="50" cy="44" r="2.4" fill="#fff" opacity=".8"/>');
  TROOP_ICONS.angryJelly=hIcon("#c22e4d",
    '<path d="M14 44a18 18 0 0 1 36 0l-4 6-5-5-5 6-4-6-4 6-5-5-5 5z" fill="#ff6b1a"/>'+
    '<circle cx="25" cy="32" r="3" fill="#241243"/><circle cx="39" cy="32" r="3" fill="#241243"/>'+
    '<path d="M18 24l11 5M46 24L35 29" stroke="#241243" stroke-width="3.4" stroke-linecap="round"/>'+
    '<path d="M20 52q-2 6 2 9M32 54q0 6 3 8M44 52q2 6-2 9" stroke="#ff8a3c" stroke-width="3.4" fill="none" stroke-linecap="round"/>');
  TROOP_ICONS.sneezyDragon=petIcon("#e56aa8","#ffa8c8","#fff0f6",
    '<path d="M20 18q-4-9 2-13 3 6 4 11zM44 18q4-9-2-13-3 6-4 11z" fill="#e56aa8"/>'+
    '<ellipse cx="32" cy="35" rx="7" ry="5" fill="#ffe3f0"/><circle cx="29.5" cy="34" r="1.3" fill="#c2187a"/><circle cx="34.5" cy="34" r="1.3" fill="#c2187a"/>'+
    '<path d="M12 40Q3 32 5 21q10 2 13 11zM52 40q9-8 7-19-10 2-13 11z" fill="#e56aa8"/>');
  TROOP_ICONS.greedyRaven=petIcon("#241243","#33334d","#5c4a86",
    '<path d="M24 16q0-10 7-13 1 7 1 11 4-5 10-6-2 8-8 12z" fill="#33334d"/>'+
    '<path d="M26 32h12l-6 9z" fill="#ffc21c"/>'+
    '<circle cx="48" cy="50" r="7" fill="#ffd21c" stroke="#e08a00" stroke-width="2"/><path d="M48 45v10M44.5 47.5h7" stroke="#e08a00" stroke-width="2"/>');
})();
function researchSpellKey(kind){
  return (typeof kind==="string"&&kind.indexOf("spell:")===0&&SPELLS[kind.slice(6)])?
    kind.slice(6):null;
}
function researchName(kind){
  var sk=researchSpellKey(kind);
  if(sk)return SPELLS[sk].name+" Spell";
  return kind==="hero"?"Aoi Knight Queen":TROOPS[kind].name;
}
function researchLevelOf(kind){
  var sk=researchSpellKey(kind);
  if(sk)return spellLevelOf(sk);
  return kind==="hero"?(S.heroLv||1):((S.troopLv&&S.troopLv[kind])||1);
}
function researchCost(kind){
  var lv=researchLevelOf(kind), sk=researchSpellKey(kind);
  if(sk&&SPELLS[sk].kind==="dark")return {dark:Math.round(40*Math.pow(1.9,lv-1)/5)*5};
  if(sk)return {elixir:Math.round(260*Math.pow(1.8,lv-1)/10)*10};
  if(isDarkKind(kind))return {dark:Math.round(45*Math.pow(1.9,lv-1)/5)*5};
  return {elixir:Math.round(220*Math.pow(1.8,lv-1)/10)*10};
}
function researchTime(kind){
  var lv=researchLevelOf(kind);
  return lv<=1?10:15+lv*10;
}
function renderArmy(){
  $("sheetTitle").textContent="Army · Spells · Lab";
  var cap=campCapacity(), used=housingUsed();
  var hasLab=S.buildings.some(function(b){return b.type==="lab"&&!b.upgrading;});
  var hasForge=S.buildings.some(function(b){return b.type==="spellForge"&&!b.upgrading;});
  $("sheetSub").textContent="Camp capacity: "+used+" / "+cap+(used>=cap?" (FULL — upgrade/build a Camp)":"")+
    "  ·  Guild: "+(guildHallBuilding()?guildHousingUsed()+"/"+guildCapacity()+" space":"no Guild Hall")+
    "  ·  Siege: "+(coreLevel()<4?"Core Lv 4":S.siege.ready?SIEGES[siegeReadyKind()||"ram"].short+" READY":S.siege.queue?SIEGES[S.siege.queueKind||"ram"].short+" building":"none")+
    "  ·  Squads: "+squadsReadyTotal()+" ready"+
    "  ·  Spell slots: "+spellsHeld()+" / "+spellCapacity()+(spellsHeld()>=spellCapacity()?" (FULL)":"")+
    " (elixir/event 2, dark 1)"+
    "  ·  Train speed x"+trainSpeed()+" · Research speed x"+researchSpeed().toFixed(1)+
    (hasLab?"":"  ·  ⚠ Build a Crystal Lab for research")+(hasForge?"":"  ·  ⚠ Build a Spell Forge for spells");
  var html="";
  pruneSuperBoosts();
  var hasDarkBarracks=S.buildings.some(function(b){return b.type==="darkBarracks"&&!b.upgrading;});
  var sections=[
    {title:"⚔ Elixir Troops",kinds:ELIXIR_ORDER},
    {title:"🌑 Dark Troops — Dark Crystal · Dark Barracks"+(hasDarkBarracks?"":" (⚠ build the Dark Barracks in BUILD, Core Lv 3)")+
      " · Dark Crystal: "+fmt(S.dark||0)+"/"+fmt(capacity("dark")),kinds:DARK_ORDER},
    {title:"⭐ Super Troops — boost with Dark Crystal ("+SUPER_BOOST_DAYS+" days, max "+SUPER_BOOST_MAX+" active: "+
      activeSuperBoosts().length+"/"+SUPER_BOOST_MAX+")",kinds:SUPER_ORDER},
    {title:"🎁 Event Troops — featured today: "+TROOPS[featuredEventTroop()].name+
      " (one featured per day, rotates daily)",kinds:EVENT_TROOP_ORDER}];
  sections.forEach(function(section){
   html+='<h2 class="secTitle" style="margin:14px 2px 8px">'+section.title+"</h2>";
   section.kinds.forEach(function(kind){
    var t=TROOPS[kind], st=troopStats(kind);
    var queued=S.queue.filter(function(q){return q===kind;}).length;
    var locked=(t.coreReq||1)>coreLevel();
    var maxResearch=st.level>=Math.min(MAXLVL,coreLevel()+1);
    var statLine="HP "+st.hp+" · "+(kind==="healer"||kind==="druid"?"Heal "+st.heal+"/s":
      (kind==="bomber"||kind==="wallSapper"||kind==="superSapper")?"Blast "+st.blast+" · Wall damage x"+t.wallMul:
      "Damage "+st.dps+"/s")+
      (st.splash?" · Splash":"")+(st.chain?" · Chain x"+st.chain:"")+
      (st.auraDps?" · Aura "+st.auraDps+"/s":"")+(st.deathBomb?" · Death bomb "+st.deathBomb:"")+
      " · Space "+t.housing+" · Time "+t.time+"s<br><b>Favourite target:</b> "+(t.fav||"Any building")+
      " · Speed "+t.speed;
    var displayName=kind==="golem"&&st.giant?"Crystal Golem — Giant Form":t.name;
    html+='<div class="trainRow'+(locked?" locked":"")+'" style="border-color:'+(t.color||"#9b5de5")+'"><span class="ic">'+TROOP_ICONS[kind]+'</span>'+
      '<div class="info"><b>'+displayName+'</b> <span class="lvlTag">LV '+st.level+'</span>'+
      (t.super?' <span class="lvlTag" style="background:#ffd21c;color:#4d2c00">SUPER'+(superBoostActive(kind)?" · "+fmtBoostLeft(superBoostLeftMs(kind)):"")+'</span>':
       t.event?' <span class="lvlTag" style="background:#c2187a;color:#ffe3f0">EVENT'+(featuredEventTroop()===kind?" · FEATURED TODAY":" · "+nextFeaturedText(kind))+'</span>':
       t.dark?' <span class="lvlTag" style="background:#3c1e7e;color:#d9b8ff">DARK</span>':"")+
      ' <span style="color:#9fe8dd;font-weight:900">× '+(S.army[kind]||0)+(queued?" (+"+queued+" training)":"")+"</span>"+
      "<p>"+t.desc+(st.giant?"<br><b>Giant Form:</b> bigger body, +15% HP and +10% damage.":"")+
      "<br>"+statLine+(locked?"<br><b>🔒 Unlocks at Core Lv "+t.coreReq+"</b>":"")+"</p></div>"+
      '<div style="display:flex;flex-direction:column;gap:6px;flex:none">'+
      (locked?'<button class="trainBtn" disabled>🔒 Requires<br>Core Lv '+t.coreReq+"</button>":
       t.super&&!superBoostActive(kind)?'<button class="trainBtn" disabled>⭐ Boost<br>first</button>':
       t.event&&featuredEventTroop()!==kind?'<button class="trainBtn" disabled>🎁 EVENT<br>'+nextFeaturedText(kind)+'</button>':
       '<button class="trainBtn" data-train="'+kind+'">Train<br>'+costHtml(troopTrainCost(kind))+"</button>")+
      (t.super?(locked?'<button class="trainBtn" disabled>🔒 Core Lv '+t.coreReq+"</button>":
       '<button class="trainBtn" data-boost="'+kind+'" style="background:linear-gradient(180deg,#ffe97a,#e08a00);color:#4d2c00;border-color:#fff3c2;box-shadow:0 5px 0 #9e5f00">'+
       (superBoostActive(kind)?"Extend ⭐":"Boost ⭐")+"<br>"+costHtml({dark:t.boostCost})+"</button>"):
       locked?'<button class="trainBtn" disabled>Lab Locked</button>':
       S.research&&S.research.kind===kind?'<button class="trainBtn" disabled>Research…</button>':
       maxResearch?'<button class="trainBtn" disabled>'+(st.level>=MAXLVL?"MAX LV":"Core Lv "+(st.level)+" needed")+"</button>":
       '<button class="trainBtn" data-research="'+kind+'" style="background:linear-gradient(180deg,#7bf0e2,#0da89b);border-color:#c2fff4;box-shadow:0 5px 0 #07714e">Lab ↑<br>'+costHtml(researchCost(kind))+"</button>")+
      "</div></div>";
   });
  });
  /* Phase 7: all 6 heroes, deploy max 4 selectable */
  refreshEquipmentUnlocks(true);
  var teamNow=selectedHeroes();
  html+='<h2 class="secTitle" style="margin:14px 2px 8px">👑 Heroes — raid team '+teamNow.length+'/4 selected'+
    ' · Dark Crystal: '+fmt(S.dark||0)+'/'+fmt(capacity("dark"))+'</h2>';
  HERO_ORDER.forEach(function(kind){
    var hb=HEROES[kind], st=troopStats(kind), locked=!heroUnlocked(kind);
    var tr=heroTrainingOf(kind), inTeam=teamNow.indexOf(kind)>=0;
    var petKind=S.heroPets&&S.heroPets[kind];
    var eqNames=equippedIds(kind).map(function(id){
      return EQUIPMENT[id].name+" Lv "+equipLevelOf(id);}).join(", ")||"none";
    html+='<div class="trainRow'+(locked?" locked":"")+'" style="border-color:'+hb.color+'"><span class="ic">'+
      TROOP_ICONS[kind]+'</span>'+
      '<div class="info"><b>'+hb.name+'</b> <span class="lvlTag">LV '+st.level+' / 10</span> '+
      '<span style="color:'+hb.color+';font-weight:900">'+(locked?"🔒 CORE LV "+hb.coreReq:inTeam?"IN TEAM ✔":"BENCH")+'</span>'+
      '<p>'+hb.desc+'<br>HP '+st.hp+' · Damage '+st.dps+'/s · Speed '+st.speed.toFixed(2)+
      ' · Range '+st.range+(st.flying?" · Flying":"")+(st.auraHeal?" · Aura heal +"+st.auraHeal+"/s":"")+
      '<br>'+hb.abilityIcon+' <b>'+hb.ability+'</b> ability button in raids'+
      (kind==="hero"?' (Lv '+(S.heroAbilityLv||1)+'/5)':"")+
      '<br>Pet: <b>'+(petKind?PETS[petKind].icon+" "+PETS[petKind].name+" Lv "+petLevelOf(petKind):"none — assign in Pet House")+
      '</b> · Gear: <b>'+eqNames+'</b></p></div>'+
      '<div style="display:flex;flex-direction:column;gap:6px;flex:none">'+
      (locked?'<button class="trainBtn" disabled>🔒 Core Lv '+hb.coreReq+'</button>':
       '<button class="trainBtn" data-hero-select="'+kind+'" style="background:linear-gradient(180deg,'+
        (inTeam?"#5cf0b8,#0da271":"#ffe97a,#e08a00")+');color:#04382a;border-color:#fff3c2;box-shadow:0 5px 0 #07714e">'+
        (inTeam?"In Team ✔<br><small>tap to bench</small>":"Select<br><small>for raids</small>")+'</button>')+
      (locked?'<button class="trainBtn" disabled>Locked</button>':
       tr?'<button class="trainBtn" disabled>Training… '+Math.max(0,Math.ceil(tr.dur-tr.t))+'s</button>':
       st.level>=10?'<button class="trainBtn" disabled>MAX LV 10</button>':
       st.level>=heroMaxLevel(kind)?'<button class="trainBtn" disabled>🔒 Core Lv '+Math.ceil((st.level+1)/2)+' needed</button>':
       '<button class="trainBtn" data-hero-train="'+kind+'">Train ↑ Lv '+(st.level+1)+'<br>'+costHtml(heroUpgradeCost(kind))+'</button>')+
      '</div></div>';
  });
  html+='<div class="trainRow" style="border-color:#ff8fb8"><span class="ic">'+TROOP_ICONS.crystalPup+'</span>'+
    '<div class="info"><b>Hero Pets</b> <span style="color:#ff8fb8;font-weight:900">12 PETS</span>'+
    '<p>Assign 1 pet per hero in the Pet House (Core Lv 5). Pets follow their hero in raids and at home. '+
    HERO_ORDER.filter(function(h){return S.heroPets&&S.heroPets[h];}).map(function(h){
      return HEROES[h].short+": "+PETS[S.heroPets[h]].name;}).join(" · ")+'</p></div>'+
    '<button class="trainBtn" id="petsBtn" style="background:linear-gradient(180deg,#ffc2da,#e56aa8);border-color:#ffe3f0;box-shadow:0 5px 0 #b83a7e">🐾 Pet<br>House</button></div>';
  html+='<div class="trainRow" style="border-color:#ffb35c"><span class="ic">'+TROOP_ICONS.king+'</span>'+
    '<div class="info"><b>Hero Equipment</b> <span style="color:#ffb35c;font-weight:900">38 PIECES</span>'+
    '<p>Equip 2 pieces per hero at the Crystal Blacksmith (Core Lv 4). Upgrade with ores: <b>'+oreText()+'</b></p></div>'+
    '<button class="trainBtn" id="equipBtn" style="background:linear-gradient(180deg,#ffb35c,#e05a1a);border-color:#ffe9c2;box-shadow:0 5px 0 #b32a1a">⚒ Black-<br>smith</button></div>';
  /* Guild Hall card */
  var hall=guildHallBuilding();
  var guildNames={};(S.guild.troops||[]).forEach(function(k){guildNames[k]=(guildNames[k]||0)+1;});
  var guildTxt=Object.keys(guildNames).map(function(k){return guildNames[k]+" "+TROOPS[k].short;}).join(", ");
  var gCd=guildCooldownLeft();
  html+='<div class="trainRow'+(hall?"":" locked")+'" style="border-color:#2ee6a8"><span class="ic">'+TROOP_ICONS.guild+'</span>'+
    '<div class="info"><b>Guild Troops</b> <span style="color:#5cf0b8;font-weight:900">SIMULATED GUILD</span>'+
    '<p>'+(hall?
      (S.guild.troops.length?
        "Ready: <b>"+guildTxt+"</b> ("+guildHousingUsed()+"/"+guildCapacity()+" space). Deploy the Guild card in a raid, load them into a carrying siege machine (Ram / Blimp / Cart / Sky Ship), or let them defend in Test My Defense.":
        "Request support troops from your Guild ("+guildCapacity()+" space, Hall Lv "+hall.level+")."+
        (gCd>0?" Guild regrouping: "+gCd+"s.":"")):
      coreLevel()<2?"🔒 Build a Guild Hall at Crystal Core Lv 3 (BUILD shop) to request Guild support troops.":
      "Build a Guild Hall in the BUILD shop, then request Ground / Air / Mixed support troops here.")+'</p></div>'+
    '<div style="display:flex;flex-direction:column;gap:6px;flex:none">'+
    ["ground","air","mixed"].map(function(gt){
      return '<button class="trainBtn" data-guild="'+gt+'"'+((!hall||S.guild.troops.length||gCd>0)?" disabled":"")+
        ' style="background:linear-gradient(180deg,#5cf0b8,#0da271);color:#04382a;border-color:#c2ffe9;box-shadow:0 5px 0 #07714e">'+
        gt.charAt(0).toUpperCase()+gt.slice(1)+"</button>";}).join("")+
    "</div></div>";
  /* Phase 8: siege machines + squads summary cards */
  var readySiegeKind=siegeReadyKind();
  html+='<h2 class="secTitle" style="margin:14px 2px 8px">🛠 Siege Machines — 9 machines, 1 per raid · Siege Workshop</h2>';
  html+='<div class="trainRow'+(coreLevel()<4?" locked":"")+'" style="border-color:#ffb35c"><span class="ic">'+
    TROOP_ICONS[readySiegeKind||"ram"]+'</span>'+
    '<div class="info"><b>'+(readySiegeKind?SIEGES[readySiegeKind].name+" Lv "+siegeLevelOf(readySiegeKind):
      "Siege Machines")+'</b> <span style="color:#ffb35c;font-weight:900">SIEGE</span> '+
    '<span style="color:#9fe8dd;font-weight:900">'+(readySiegeKind?"READY ✔":
      S.siege.queue?"BUILDING…":"× 0")+'</span>'+
    '<p>'+(coreLevel()<4?"🔒 Unlocks at Crystal Core Lv 4. Build one of 9 siege machines in the Siege Workshop and deploy it in raids.":
      (readySiegeKind?SIEGES[readySiegeKind].desc+" Deploy its card in a raid!":
       S.siege.queue?SIEGES[S.siege.queueKind||"ram"].name+" building… "+
         Math.max(0,Math.ceil((S.siege.dur||20)-S.siege.t))+"s left.":
       "No machine ready. Choose from Crystal Ram, Stone Blimp, Stone Cart, Sky Siege Balloon, Petal Log Launcher, Flame Flinger, Battle Drill, Troop Launcher and Sky Ship — build and upgrade them in the Workshop."))+'</p></div>'+
    '<button class="trainBtn" id="workshopBtn" style="background:linear-gradient(180deg,#ffb35c,#e05a1a);border-color:#ffe9c2;box-shadow:0 5px 0 #b32a1a">🛠 Open<br>Workshop</button></div>';
  html+='<h2 class="secTitle" style="margin:14px 2px 8px">⚔ Squads — 12 preset squads, one card each · Squad Barracks</h2>';
  var squadSummary=SQUAD_ORDER.filter(function(id){return squadReadyCount(id)>0;})
    .map(function(id){return squadReadyCount(id)+"× "+SQUADS[id].name;}).join(", ");
  html+='<div class="trainRow'+(coreLevel()<6?" locked":"")+'" style="border-color:#2ee6a8"><span class="ic">'+
    TROOP_ICONS.knight+'</span>'+
    '<div class="info"><b>Troop Squads</b> <span style="color:#5cf0b8;font-weight:900">'+
    squadsReadyTotal()+' READY</span>'+
    '<p>'+(coreLevel()<6?"🔒 Unlocks at Crystal Core Lv 6. Train whole squads as one housing block and deploy each from one card.":
      (squadSummary?"Ready: <b>"+squadSummary+"</b>. Each squad deploys in formation from one card in a raid.":
       "No squads ready. Train Archer, Knight, Wizard, Hopper, Balloon, Imp, Witch, Paladin, Miner, Dragon, Valkyrie or Loot Squads in the Squad Barracks (10% cheaper than separate troops).")+
      (S.squads&&S.squads.queue.length?" Training: "+SQUADS[S.squads.queue[0]].name+" ("+S.squads.queue.length+" in queue).":""))+'</p></div>'+
    '<button class="trainBtn" id="squadBtn" style="background:linear-gradient(180deg,#5cf0b8,#0da271);color:#04382a;border-color:#c2ffe9;box-shadow:0 5px 0 #07714e">⚔ Squad<br>Barracks</button></div>';
  html+='<h2 class="secTitle" style="margin:14px 2px 8px">🎒 Backpack — magic items, snacks, helpers, collections</h2>';
  var boostLines=activeBoostLines();
  html+='<div class="trainRow" style="border-color:#c39aff"><span class="ic">'+TROOP_ICONS.guild+'</span>'+
    '<div class="info"><b>Backpack Inventory</b> <span style="color:#d9b8ff;font-weight:900">'+bagTotal()+' ITEMS</span>'+
    '<p>Books, hammers, potions, runes, Wall Rings, snacks, helpers, hero skins, sceneries and emotes.'+
    (boostLines.length?'<br><b>Active boosts:</b> '+boostLines.join(" · "):"")+
    '<br>Featured EVENT troop today: <b>'+TROOPS[featuredEventTroop()].name+'</b> · Featured EVENT spell: <b>'+SPELLS[eventSpellOfDay()].name+'</b></p></div>'+
    '<button class="trainBtn" id="bagArmyBtn" style="background:linear-gradient(180deg,#c39aff,#7b4fd0);border-color:#e8dcff;box-shadow:0 5px 0 #4a2c8a">🎒 Open<br>Bag</button></div>';
  if(S.research){
    var rName=researchName(S.research.kind);
    html+='<div style="font-weight:800;font-size:14px">🔬 Research: '+rName+" leveling up ("+Math.max(0,Math.ceil(S.research.dur-S.research.t))+'s left)</div>'+
      '<div class="queueBar"><i id="researchFill" style="width:'+Math.min(100,S.research.t/S.research.dur*100)+'%"></i></div>';
  }
  var spellSections=[
    {title:"✨ Elixir Spells — 2 slots each · Spell Forge"+(hasForge?"":" (⚠ build a Spell Forge in BUILD)"),
     kinds:ELIXIR_SPELLS},
    {title:"🔮 Dark Spells — 1 slot each · Dark Crystal · Dark Spell Forge"+
       (S.buildings.some(function(b){return b.type==="darkSpellForge"&&!b.upgrading;})?"":
        " (⚠ build the Dark Spell Forge in BUILD, Core Lv 6)")+
       " · Dark Crystal: "+fmt(S.dark||0)+"/"+fmt(capacity("dark")),
     kinds:DARK_SPELLS},
    {title:"🎁 Event Spells — 2 slots · daily/event rewards (featured today: "+
       SPELLS[eventSpellOfDay()].name+")",kinds:EVENT_SPELLS}];
  spellSections.forEach(function(section){
    html+='<h2 class="secTitle" style="margin:14px 2px 8px">'+section.title+"</h2>";
    section.kinds.forEach(function(sk){html+=spellCardHtml(sk,"data-brew");});
  });
  if(S.queue.length){
    var cur=TROOPS[S.queue[0]];
    html+='<div style="font-weight:800;font-size:14px">Training: '+cur.name+" ("+S.queue.length+' in queue)</div>'+
      '<div class="queueBar"><i id="queueFill"></i></div>';
  }else{
    html+='<div style="font-weight:700;font-size:14px;color:#cdbcf5">Queue is empty. Get your army ready before you attack!</div>';
  }
  $("sheetBody").innerHTML=html;
  Array.prototype.forEach.call($("sheetBody").querySelectorAll("[data-train]"),function(btn){
    btn.addEventListener("click",function(){trainTroop(btn.getAttribute("data-train"));});
  });
  Array.prototype.forEach.call($("sheetBody").querySelectorAll("[data-boost]"),function(btn){
    btn.addEventListener("click",function(){buySuperBoost(btn.getAttribute("data-boost"));});
  });
  Array.prototype.forEach.call($("sheetBody").querySelectorAll("[data-brew]"),function(btn){
    btn.addEventListener("click",function(){brewSpell(btn.getAttribute("data-brew"));});
  });
  Array.prototype.forEach.call($("sheetBody").querySelectorAll("[data-research]"),function(btn){
    btn.addEventListener("click",function(){startResearch(btn.getAttribute("data-research"));});
  });
  Array.prototype.forEach.call($("sheetBody").querySelectorAll("[data-guild]"),function(btn){
    btn.addEventListener("click",function(){requestGuild(btn.getAttribute("data-guild"));});
  });
  Array.prototype.forEach.call($("sheetBody").querySelectorAll("[data-hero-select]"),function(btn){
    btn.addEventListener("click",function(){toggleHeroSelected(btn.getAttribute("data-hero-select"));});
  });
  Array.prototype.forEach.call($("sheetBody").querySelectorAll("[data-hero-train]"),function(btn){
    btn.addEventListener("click",function(){upgradeHero(btn.getAttribute("data-hero-train"));});
  });
  var petsB=$("petsBtn");if(petsB)petsB.addEventListener("click",openPetHouseScreen);
  var equipB=$("equipBtn");if(equipB)equipB.addEventListener("click",openBlacksmithScreen);
  var wsb=$("workshopBtn");if(wsb)wsb.addEventListener("click",openSiegeWorkshopScreen);
  var sqb=$("squadBtn");if(sqb)sqb.addEventListener("click",openSquadBarracksScreen);
  var bagB=$("bagArmyBtn");if(bagB)bagB.addEventListener("click",function(){closeSheet();openInventory("items");});
}
function trainTroop(kind){
  var t=TROOPS[kind];if(!t||t.housing===0)return;
  if((t.coreReq||1)>coreLevel()){flashToast("🔒 "+t.name+" requires Core Lv "+t.coreReq+"!");SFX.error();return;}
  if(t.event&&featuredEventTroop()!==kind){
    flashToast("🎁 "+t.name+" is an EVENT troop — trainable only on its featured day ("+
      nextFeaturedText(kind)+"). Featured today: "+TROOPS[featuredEventTroop()].name+"!");
    SFX.error();return;}
  if(t.super&&!superBoostActive(kind)){
    flashToast("⭐ "+t.name+" needs an active Super boost first — tap Boost ⭐ in ARMY ("+t.boostCost+" Dark Crystal, "+SUPER_BOOST_DAYS+" days, max "+SUPER_BOOST_MAX+" at once).");
    SFX.error();return;}
  var needBuilding=t.dark?"darkBarracks":"barracks";
  if(!S.buildings.some(function(b){return b.type===needBuilding&&!b.upgrading;})){
    flashToast(S.buildings.some(function(b){return b.type===needBuilding;})?
      "The "+TYPES[needBuilding].name+" is being built/upgraded — wait for the builder, or tap it and use Finish Now.":
      t.dark?"No Dark Barracks! Build one in the BUILD shop (Core Lv 3), then train dark troops with Dark Crystal.":
      "No Barracks! Build one in the BUILD shop, then train here.");SFX.error();return;}
  if(housingUsed()+t.housing>campCapacity()){flashToast("Camp is full ("+housingUsed()+"/"+campCapacity()+")! Upgrade your Army Camp or build a new one in BUILD.");SFX.error();return;}
  var cost=troopTrainCost(kind);
  if(!canAfford(cost)){flashToast(missingMsg(cost));SFX.error();return;}
  pay(cost);S.queue.push(kind);S.stats.trained++;dailyProgress("train",1);
  if(t.dark)S.stats.darkTrained=(S.stats.darkTrained||0)+1;
  if(t.super)S.stats.superTrained=(S.stats.superTrained||0)+1;
  if(t.event)S.stats.eventTroopsTrained=(S.stats.eventTroopsTrained||0)+1;
  if(["swordsman","lootRunner","wallSapper","giant","balloon","wizard","babyDragon","paladin","miner","stormDragon","yeti","dragonRider","titan","rootRider","thrower"].indexOf(kind)>=0)S.stats.newTroopsTrained=(S.stats.newTroopsTrained||0)+1;
  if(kind==="healer")S.stats.healerTrained++;
  if(kind==="bomber")S.stats.bomberTrained++;
  if(kind==="rider")S.stats.riderTrained++;
  if(S.queue.length===1)S.trainT=0;
  SFX.tap();refreshHUD();renderArmy();saveGame();
  advanceTutorial(2);
}
function spellCardHtml(sk,btnAttr){
  var sp=SPELLS[sk];
  var queued=S.spellQueue.filter(function(q){return q===sk;}).length;
  var icon=sk==="bolt"?TROOP_ICONS.spell:TROOP_ICONS[sk];
  var locked=(sp.coreReq||1)>coreLevel();
  var lv=spellLevelOf(sk);
  var maxResearch=lv>=Math.min(MAXLVL,coreLevel()+1);
  var featured=sp.kind==="event"&&eventSpellOfDay()===sk;
  var kindTag=sp.kind==="dark"?'<span class="lvlTag" style="background:#3c1e7e;color:#d9b8ff">DARK</span>':
    sp.kind==="event"?'<span class="lvlTag" style="background:#c2187a;color:#ffe3f0">EVENT'+(featured?" · FEATURED TODAY":"")+'</span>':"";
  var statLine="Radius "+sp.radius+" · "+spellHousing(sk)+" slot"+(spellHousing(sk)>1?"s":"")+
    " · Max held "+(sp.cap||3)+(sp.dur?" · "+sp.dur+"s":"")+
    (sp.kind==="event"?" · Earned from daily reward, daily challenges and the Medal Shop":
     " · Brew "+sp.time+"s at "+(sp.kind==="dark"?"Dark Spell Forge":"Spell Forge"));
  var brewBtn;
  if(locked)brewBtn='<button class="trainBtn" disabled>🔒 Core Lv '+sp.coreReq+"</button>";
  else if(sp.kind==="event")brewBtn='<button class="trainBtn" disabled>🎁 Event<br>reward</button>';
  else brewBtn='<button class="trainBtn" '+btnAttr+'="'+sk+'">Brew<br>'+costHtml(spellCostObj(sk))+"</button>";
  var labBtn;
  if(locked)labBtn='<button class="trainBtn" disabled>Lab Locked</button>';
  else if(S.research&&S.research.kind==="spell:"+sk)labBtn='<button class="trainBtn" disabled>Research…</button>';
  else if(maxResearch)labBtn='<button class="trainBtn" disabled>'+(lv>=MAXLVL?"MAX LV":"Core Lv "+lv+" needed")+"</button>";
  else labBtn='<button class="trainBtn" data-research="spell:'+sk+'" style="background:linear-gradient(180deg,#7bf0e2,#0da89b);border-color:#c2fff4;box-shadow:0 5px 0 #07714e">Lab ↑<br>'+costHtml(researchCost("spell:"+sk))+"</button>";
  return '<div class="trainRow'+(locked?" locked":"")+'" style="border-color:'+(sp.color||"#ffe97a")+'"><span class="ic">'+icon+'</span>'+
    '<div class="info"><b>'+sp.name+' Spell</b> <span class="lvlTag">LV '+lv+"</span> "+kindTag+
    ' <span style="color:#ffe97a;font-weight:900">× '+(S.spells[sk]||0)+(queued?" (+"+queued+" brewing)":"")+"</span>"+
    "<p>"+sp.desc+"<br>"+statLine+(locked?"<br><b>🔒 Unlocks at Core Lv "+sp.coreReq+"</b>":"")+"</p></div>"+
    '<div style="display:flex;flex-direction:column;gap:6px;flex:none">'+brewBtn+labBtn+"</div></div>";
}
function brewSpell(kind){
  var sp=SPELLS[kind];if(!sp)return false;
  if(sp.kind==="event"){
    flashToast("🎁 "+sp.name+" is an EVENT spell — earn it from the daily reward, daily challenges or the Medal Shop. Featured today: "+SPELLS[eventSpellOfDay()].name+".");
    SFX.error();return false;}
  if((sp.coreReq||1)>coreLevel()){flashToast("🔒 "+sp.name+" spell requires Core Lv "+sp.coreReq+"!");SFX.error();return false;}
  var forgeType=sp.kind==="dark"?"darkSpellForge":"spellForge";
  if(!S.buildings.some(function(b){return b.type===forgeType&&!b.upgrading;})){
    flashToast(S.buildings.some(function(b){return b.type===forgeType;})?
      "The "+TYPES[forgeType].name+" is being built/upgraded — wait for the builder, or tap it and use Finish Now.":
      "No "+TYPES[forgeType].name+"! Build one in the BUILD shop"+(sp.kind==="dark"?" (Core Lv 6)":"")+", then brew "+(sp.kind==="dark"?"dark":"elixir")+" spells here.");
    SFX.error();return false;}
  if(spellHeldCount(kind)>=(sp.cap||3)){
    flashToast("You already hold "+(sp.cap||3)+" "+sp.name+" spells (max) — brew a different spell for a balanced loadout!");
    SFX.error();return false;}
  if(spellsHeld()+spellHousing(kind)>spellCapacity()){
    flashToast("Spell slots are full ("+spellsHeld()+"/"+spellCapacity()+" slots, "+sp.name+" needs "+spellHousing(kind)+")! Use spells in ATTACK or upgrade a Spell Forge.");
    SFX.error();return false;}
  var cost=spellCostObj(kind);
  if(!canAfford(cost)){flashToast(missingMsg(cost));SFX.error();return false;}
  pay(cost);S.spellQueue.push(kind);
  if(S.spellQueue.length===1)S.spellT=0;
  SFX.tap();refreshHUD();saveGame();
  if(sheetMode==="army")renderArmy();
  flashToast(sp.name+" spell is brewing… ("+spellsHeld()+"/"+spellCapacity()+" slots)");
  return true;
}
function startResearch(kind){
  if(kind==="hero"){upgradeHero();return;}
  var spellKey=researchSpellKey(kind);
  if(spellKey){
    var sp=SPELLS[spellKey], curLvS=spellLevelOf(spellKey);
    if((sp.coreReq||1)>coreLevel()){
      flashToast("🔒 "+sp.name+" spell requires Core Lv "+sp.coreReq+"!");SFX.error();return;}
    if(curLvS>=MAXLVL){flashToast(sp.name+" is already MAX Level "+MAXLVL+"!");SFX.error();return;}
    if(curLvS>=coreLevel()+1){
      flashToast("🔒 Research to Level "+(curLvS+1)+" needs Crystal Core Lv "+curLvS+" — upgrade the Core first!");
      SFX.error();return;}
    if(!S.buildings.some(function(b){return b.type==="lab"&&!b.upgrading;})){
      flashToast(S.buildings.some(function(b){return b.type==="lab";})?
        "The Crystal Lab is being built/upgraded — wait for the builder, or tap it and use Finish Now.":
        "No Crystal Lab! Build one in the BUILD shop, then research here.");SFX.error();return;}
    if(S.research){flashToast("Research is already running in the Lab — wait for it to finish, then start the next one.");SFX.error();return;}
    var sCost=researchCost(kind);
    if(!canAfford(sCost)){flashToast(missingMsg(sCost));SFX.error();return;}
    pay(sCost);
    S.research={kind:kind,t:0,dur:researchTime(kind)};
    SFX.hammer();refreshHUD();saveGame();
    if(sheetMode==="army")renderArmy();
    flashToast("🔬 Research started! "+sp.name+" Spell Level "+(curLvS+1)+" in "+researchTime(kind)+"s.");
    return;
  }
  if(!TROOPS[kind])return;
  if(TROOPS[kind].super){
    flashToast("⭐ Super troops use the Lab level of their base troop ("+TROOPS[TROOPS[kind].base].name+") — research that one!");
    SFX.error();return;}
  var curLv=kind==="hero"?(S.heroLv||1):((S.troopLv&&S.troopLv[kind])||1);
  if(curLv>=MAXLVL){flashToast("Already MAX Level "+MAXLVL+"!");SFX.error();return;}
  if(curLv>=coreLevel()+1){flashToast("🔒 Research to Level "+(curLv+1)+" needs Crystal Core Lv "+curLv+" — upgrade the Core first!");SFX.error();return;}
  if(kind!=="hero"&&TROOPS[kind]&&(TROOPS[kind].coreReq||1)>coreLevel()){
    flashToast("🔒 "+TROOPS[kind].name+" requires Core Lv "+TROOPS[kind].coreReq+"!");SFX.error();return;}
  if(!S.buildings.some(function(b){return b.type==="lab"&&!b.upgrading;})){
    flashToast(S.buildings.some(function(b){return b.type==="lab";})?
      "The Crystal Lab is being built/upgraded — wait for the builder, or tap it and use Finish Now.":
      "No Crystal Lab! Build one in the BUILD shop, then research here.");SFX.error();return;}
  if(S.research){flashToast("Research is already running in the Lab — wait for it to finish, then start the next one.");SFX.error();return;}
  var cost=researchCost(kind);
  if(!canAfford(cost)){flashToast(missingMsg(cost));SFX.error();return;}
  pay(cost);
  S.research={kind:kind,t:0,dur:researchTime(kind)};
  SFX.hammer();refreshHUD();renderArmy();saveGame();
  flashToast("Research started! Level up in "+researchTime(kind)+"s.");
}

