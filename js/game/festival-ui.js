/* Sakura Festival event, village visitor, treasure chest, photo mode.
   All local/simulated and labelled as such; progress from real S.stats. */
(function(){
function el(id){return document.getElementById(id);}
function today(){return new Date().toISOString().slice(0,10);}
function weekKey(d){d=d||new Date();var t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));var day=(t.getUTCDay()+6)%7;t.setUTCDate(t.getUTCDate()-day+3);var first=new Date(Date.UTC(t.getUTCFullYear(),0,4));var wk=1+Math.round(((t-first)/86400000-3+((first.getUTCDay()+6)%7))/7);return t.getUTCFullYear()+"-W"+wk;}
var CHALLENGES=[
 {key:"wins",icon:"⚔️",label:"Win 3 battles",need:3,reward:40},
 {key:"trained",icon:"🪖",label:"Train 30 troops",need:30,reward:30},
 {key:"collects",icon:"🪙",label:"Collect resources 10 times",need:10,reward:30}];
function ensure(){
 if(!S||!S.stats)return false;
 if(!S.festival||S.festival.week!==weekKey())
  S.festival={week:weekKey(),base:{wins:S.stats.wins||0,trained:S.stats.trained||0,collects:S.stats.collects||0},claimed:{},dismissed:""};
 if(!S.visitor)S.visitor={nextAt:Date.now()+20*60*1000,visits:0};
 if(!S.chest)S.chest={nextAt:Date.now()+10*60*1000,opened:0};
 return true;
}
function progress(c){return Math.max(0,(S.stats[c.key]||0)-(S.festival.base[c.key]||0));}
function readyCount(){return CHALLENGES.filter(function(c){return progress(c)>=c.need&&!S.festival.claimed[c.key];}).length;}
function chip(id,html,cls){var d=el(id);if(!d){d=document.createElement("div");d.id=id;document.body.appendChild(d);}d.className=cls;d.innerHTML=html;d.style.display="flex";return d;}
function refresh(){
 if(!ensure()||mode!=="home"){["festivalBanner","visitorChip","chestChip"].forEach(function(i){var d=el(i);if(d)d.style.display="none";});return;}
 var now=Date.now();
 if(S.festival.dismissed!==today()){
  var r=readyCount();
  var b=chip("festivalBanner","<button id='festOpen'>🌸 Sakura Festival"+(r?" · "+r+" reward ready!":"")+"</button><button id='festX' aria-label='Hide today'>✕</button>","eventBanner");
  var fo=el("festOpen");if(fo)fo.onclick=openFestival;
  var fx=el("festX");if(fx)fx.onclick=function(){S.festival.dismissed=today();saveGame();refresh();};
 }else{var fb=el("festivalBanner");if(fb)fb.style.display="none";}
 if(now>=(S.visitor.nextAt||0)){
  var names=["Petal Merchant","Wandering Bard","Crystal Trader","Sakura Pilgrim"];
  var name=names[(S.visitor.visits||0)%names.length];
  var v=chip("visitorChip","<button id='visitorOpen'>🧳 "+name+" is visiting! Tap for a gift</button>","eventChip visitorChip");
  var vo=el("visitorOpen");if(vo)vo.onclick=function(){openVisitor(name);};
 }else{var vc=el("visitorChip");if(vc)vc.style.display="none";}
 if(now>=(S.chest.nextAt||0)){
  var c=chip("chestChip","<button id='chestOpen'>🎁 Treasure chest found! Tap to open</button>","eventChip chestChip");
  var co=el("chestOpen");if(co)co.onclick=openChest;
 }else{var cc=el("chestChip");if(cc)cc.style.display="none";}
}
function openFestival(){
 ensure();
 var html="<h2>🌸 Sakura Festival</h2><p class='sub'>Weekly event · resets Monday · progress counts from this week</p>";
 CHALLENGES.forEach(function(c){var p=Math.min(progress(c),c.need),done=p>=c.need,claimed=S.festival.claimed[c.key];
  html+="<div class='setRow'><span>"+c.icon+" "+c.label+"<br><small>"+p+"/"+c.need+" · reward 💎 "+c.reward+"</small></span>"+
  (claimed?"<button disabled>✔ Claimed</button>":done?"<button data-claim='"+c.key+"'>Claim 💎"+c.reward+"</button>":"<button disabled>"+p+"/"+c.need+"</button>")+"</div>";});
 html+="<p class='sub'>📷 Photo mode: hide all buttons and enjoy your village.</p>"+
 "<button class='ghostBtn' id='festPhoto'>📷 Photo mode</button>"+
 "<button class='ghostBtn' id='festClose'>Close</button>";
 showModal(html);
 document.querySelectorAll("[data-claim]").forEach(function(btn){btn.onclick=function(){
  var c=CHALLENGES.filter(function(x){return x.key===btn.dataset.claim;})[0];
  if(!c||S.festival.claimed[c.key]||progress(c)<c.need)return;
  S.festival.claimed[c.key]=1;gain("gems",c.reward);saveGame();SFX.dailyClaim();showToast("🌸 Festival reward: +"+c.reward+" crystals");openFestival();refresh();};});
 var fp=el("festPhoto");if(fp)fp.onclick=function(){hideModal();setPhoto(true);};
 var fc=el("festClose");if(fc)fc.onclick=function(){hideModal();SFX.tap();};
 SFX.tap();
}
function openVisitor(name){
 var core=(typeof coreLevel==="function"?coreLevel():1),gold=150*core,elixir=150*core;
 showModal("<h2>🧳 "+name+"</h2><p class='sub'>A friendly visitor (simulated) brings a gift. Choose one:</p>"+
 "<button class='ghostBtn' id='visGold'>🪙 +"+gold+" Gold</button>"+
 "<button class='ghostBtn' id='visElixir'>💧 +"+elixir+" Elixir</button>"+
 "<button class='ghostBtn' id='visGem'>💎 +8 Crystals</button>");
 function take(res,amt){gain(res,amt);S.visitor.visits=(S.visitor.visits||0)+1;S.visitor.nextAt=Date.now()+(3+Math.random()*3)*3600*1000;saveGame();hideModal();SFX.dailyClaim();showToast("🧳 Visitor gift received! Next visit in a few hours.");refresh();}
 var visGoldEl=el("visGold");if(visGoldEl)visGoldEl.onclick=function(){take("gold",gold);};
 var visElixirEl=el("visElixir");if(visElixirEl)visElixirEl.onclick=function(){take("elixir",elixir);};
 var visGemEl=el("visGem");if(visGemEl)visGemEl.onclick=function(){take("gems",8);};
}
function openChest(){
 var core=(typeof coreLevel==="function"?coreLevel():1),gold=200*core+Math.floor(Math.random()*100*core),gems=5+Math.floor(Math.random()*10);
 gain("gold",gold);gain("gems",gems);
 S.chest.opened=(S.chest.opened||0)+1;S.chest.nextAt=Date.now()+(4+Math.random()*4)*3600*1000;
 saveGame();SFX.dailyClaim();showToast("🎁 Chest opened: +"+gold+" gold, +"+gems+" crystals!");refresh();
}
function setPhoto(on){
 document.body.classList.toggle("photoMode",!!on);
 var d=el("photoExit");
 if(on&&!d){d=document.createElement("button");d.id="photoExit";d.textContent="📷 Exit photo";d.onclick=function(){setPhoto(false);};document.body.appendChild(d);}
 if(d)d.style.display=on?"block":"none";
 if(on)showToast("📷 Photo mode — drag to look around");
}
window.AoiFestival={refresh:refresh,open:openFestival,photo:setPhoto,weekKey:weekKey,progress:progress,readyCount:readyCount,CHALLENGES:CHALLENGES};
setInterval(function(){if(!document.hidden)refresh();},15000);
setTimeout(refresh,2500);
})();
