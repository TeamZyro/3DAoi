/* Aoi Kingdom — Expedition shared screens
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ---------- expedition screens ---------- */
function expMsg(text){
  expeditionMsg=text||"";
  var el=$("expMsg");
  if(el){el.textContent=expeditionMsg;el.style.display=expeditionMsg?"block":"none";}
}
function expTimeLeft(ms){
  var s=Math.max(0,Math.ceil(ms/1000));
  if(s>=3600)return Math.floor(s/3600)+"h "+Math.floor(s%3600/60)+"m";
  if(s>=60)return Math.floor(s/60)+"m "+(s%60)+"s";
  return s+"s";
}
function builderCostText(cost){
  var out=[];
  if(cost.gold)out.push(fmt(cost.gold)+" Builder Gold");
  if(cost.elixir)out.push(fmt(cost.elixir)+" Builder Elixir");
  return out.join(" + ")||"Free";
}
function builderCanAfford(cost){
  return (!cost.gold||S.builder.gold>=cost.gold)&&(!cost.elixir||S.builder.elixir>=cost.elixir);
}
function builderPay(cost){
  if(cost.gold)S.builder.gold-=cost.gold;
  if(cost.elixir)S.builder.elixir-=cost.elixir;
}
function builderGain(res,amt){
  var before=S.builder[res];
  S.builder[res]=Math.max(before,Math.min(builderCapacity(res),before+amt));
  return Math.max(0,S.builder[res]-before);
}
function builderJobActive(){
  return S.builder.buildings.filter(function(b){return !!b.job;})[0]||null;
}
function builderBuildingName(b){
  var def=BUILDER_BUILDINGS[b.type];
  return b.gear&&def.gear?def.gear.name:def.name;
}
function builderUpgradeCost(b){
  var def=BUILDER_BUILDINGS[b.type],cost={};
  cost[def.upRes]=Math.round(def.upBase*Math.pow(1.85,b.level-1)/10)*10;
  return cost;
}
function builderUpgradeTime(b){
  return Math.round(18*Math.pow(1.75,b.level-1)+(b.type==="hall"?30:0));
}
function openExpedition(tab){
  if(!S)return;
  if(mode!=="home"){flashToast("Finish the raid first, then travel!");return;}
  if(editMode){flashToast("Save or cancel EDIT mode first, then travel!");SFX.error();return;}
  closeSheet();closeInfo();cancelPlacement();hideModal();
  expeditionTab=tab==="capital"?"capital":"builder";
  expeditionOpen=true;updateMusicTrack(); /* builder theme on Builder Base */
  tickBuilder();refreshCapitalDay();
  $("expedition").style.display="block";
  $("expedition").scrollTop=0;
  renderExpedition();
  clearInterval(expeditionTickTimer);
  expeditionTickTimer=setInterval(function(){
    if(!expeditionOpen||document.hidden)return;
    tickBuilder();
    if(expeditionBattle&&!expeditionBattle.over)return;
    var active=document.activeElement;
    if(active&&active.tagName==="INPUT")return;
    renderExpedition(true);
  },4000);
  SFX.guild();
}
function closeExpedition(silent){
  expeditionOpen=false;updateMusicTrack(); /* village theme again */
  expeditionBattle=null;
  cancelAnimationFrame(expeditionRaf);
  clearInterval(expeditionTickTimer);
  var el=$("expedition");
  if(el)el.style.display="none";
  if(!silent&&S){saveGame();refreshHUD();SFX.tap();}
}
function renderExpedition(keepScroll){
  if(!expeditionOpen)return;
  tickBuilder();refreshCapitalDay();
  var wrap=$("expedition");
  var scroll=keepScroll?wrap.scrollTop:0;
  wrap.className=expeditionTab==="capital"?"capitalBg":"";
  var html='<div class="expHead"><div class="grow"><h2>'+
    (expeditionTab==="builder"?"⛵ Builder Base":"🏰 Guild Capital")+'</h2><p>'+
    (expeditionTab==="builder"?"Your second island — build, train, gear up and fight simulated Versus battles.":
      "Your simulated guild capital — contribute Capital Gold, upgrade districts and raid on the weekend event.")+
    '</p></div><button class="expBack" id="expHome">🏠 Home</button></div>';
  html+='<div class="expTabs"><button id="expTabBuilder" class="'+
    (expeditionTab==="builder"?"sel":"")+'">⛵ Builder Base</button>'+
    '<button id="expTabCapital" class="'+(expeditionTab==="capital"?"sel":"")+
    '">🏰 Guild Capital</button></div>';
  html+='<div class="expMsg" id="expMsg" style="display:'+(expeditionMsg?"block":"none")+'">'+
    escHtml(expeditionMsg)+'</div>';
  if(expeditionBattle)html+=expeditionBattleHtml();
  else if(expeditionTab==="builder")html+=builderScreenHtml();
  else html+=capitalScreenHtml();
  $("expeditionBody").innerHTML=html;
  if(keepScroll)wrap.scrollTop=scroll;
  bindExpedition();
  if(expeditionBattle)drawExpeditionBattle();
  else if(expeditionTab==="builder")drawBuilderIsland();
  else drawCapitalMap();
}
function bindExpedition(){
  $("expHome").addEventListener("click",function(){
    if(expeditionBattle&&!expeditionBattle.over){
      expMsg("Finish or END the battle first — your deployed troops are already fighting!");
      SFX.error();return;
    }
    expeditionBattle=null;closeExpedition();
  });
  $("expTabBuilder").addEventListener("click",function(){
    if(expeditionBattle&&!expeditionBattle.over){expMsg("Finish the battle first!");return;}
    expeditionBattle=null;expeditionTab="builder";expeditionMsg="";renderExpedition();updateMusicTrack();SFX.tap();});
  $("expTabCapital").addEventListener("click",function(){
    if(expeditionBattle&&!expeditionBattle.over){expMsg("Finish the battle first!");return;}
    expeditionBattle=null;expeditionTab="capital";expeditionMsg="";renderExpedition();updateMusicTrack();SFX.tap();});
  if(expeditionBattle)bindExpeditionBattle();
  else if(expeditionTab==="builder")bindBuilderScreen();
  else bindCapitalScreen();
}

