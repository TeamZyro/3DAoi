/* Raid clarity: deploy groups, selected pill, hero HP, result star reasons,
   edit touch feel. Layer after content-ui, before boot. */
(function(){
"use strict";
function el(id){return document.getElementById(id);}
/* --- edit touch: faster lift, more finger slop, haptic tick --- */
try{ LONG_PRESS_MS=280; TAP_SLOP=14; }catch(e){}
if(typeof beginDrag==="function"){
  var _beginDrag=beginDrag;
  beginDrag=function(b,cx,cy){
    var ok=_beginDrag(b,cx,cy);
    if(ok&&navigator.vibrate)navigator.vibrate(12);
    return ok;
  };
}
/* --- selected-card pill above deploy bar --- */
function selectedLabel(){
  var k=typeof selectedTroop!=="undefined"?selectedTroop:null;
  if(!k)return "";
  if(typeof SPELLS!=="undefined"&&SPELLS[k])return "✨ "+SPELLS[k].name+" — tap island to cast";
  if(typeof HEROES!=="undefined"&&HEROES[k])return "👑 "+HEROES[k].name+" — tap outside red line";
  if(typeof TROOPS!=="undefined"&&TROOPS[k])return TROOPS[k].name+" — tap outside red line";
  if(k==="guild")return "🤝 Guild troops — tap outside red line";
  if(typeof SIEGES!=="undefined"&&SIEGES[k])return "🏰 "+SIEGES[k].name+" — tap outside red line";
  if(String(k).indexOf("squad:")===0)return "🪖 Squad — tap outside red line";
  return "";
}
function decorateDeployBar(){
  var bar=el("deployBar");if(!bar)return;
  /* group separators before first hero / spell card */
  [["heroCard","👑 HERO"],["spellCard","✨ SPELL"]].forEach(function(g){
    var first=bar.querySelector("."+g[0]);
    if(first&&!bar.querySelector('[data-sep="'+g[0]+'"]')){
      var sep=document.createElement("div");
      sep.className="deploySep";sep.setAttribute("data-sep",g[0]);
      sep.textContent=g[1];
      bar.insertBefore(sep,first);
    }
  });
  /* aria + selected pill */
  bar.querySelectorAll("[data-troop]").forEach(function(btn){
    var b=btn.querySelector("b"),c=btn.querySelector(".cnt");
    btn.setAttribute("aria-label",(b?b.textContent:"troop")+
      (c?", "+c.textContent+" left":"")+
      (btn.classList.contains("sel")?", selected":""));
    btn.setAttribute("aria-pressed",btn.classList.contains("sel")?"true":"false");
  });
  var pill=el("selectedPill");
  if(!pill){
    pill=document.createElement("div");pill.id="selectedPill";
    document.body.appendChild(pill);
  }
  var inBattle=typeof battle!=="undefined"&&battle&&!battle.over&&
    bar.style.display!=="none";
  var label=inBattle?selectedLabel():"";
  pill.textContent=label;
  pill.style.display=label?"block":"none";
  /* keep selected card visible after re-render */
  var sel=bar.querySelector(".troopCard.sel");
  if(sel&&sel.scrollIntoView){
    var r=sel.getBoundingClientRect(),br=bar.getBoundingClientRect();
    if(r.left<br.left||r.right>br.right)
      sel.scrollIntoView({behavior:"smooth",inline:"center",block:"nearest"});
  }
}
if(typeof renderDeployBar==="function"){
  var _renderDeployBar=renderDeployBar;
  renderDeployBar=function(popKind){
    _renderDeployBar(popKind);
    try{decorateDeployBar();}catch(e){}
  };
}
/* --- hero ability: HP% + READY clarity --- */
if(typeof refreshHeroAbilityBar==="function"){
  var _refreshHero=refreshHeroAbilityBar;
  refreshHeroAbilityBar=function(){
    _refreshHero();
    var bar=el("heroAbilityBar");if(!bar)return;
    if(typeof battle==="undefined"||!battle)return;
    bar.querySelectorAll("button").forEach(function(btn){
      if(btn.style.display==="none")return;
      var kind=btn.getAttribute("data-hero-ability")||"hero";
      var hero=(battle.troops||[]).filter(function(t){
        return t.kind===kind&&!t.dead&&!t.isClone;})[0];
      if(!hero||!hero.maxHp)return;
      var pct=Math.max(0,Math.round(hero.hp/hero.maxHp*100));
      if(btn.textContent.indexOf("HP")<0)
        btn.textContent+=" · "+pct+"% HP";
      btn.title=(typeof HEROES!=="undefined"&&HEROES[kind])?
        HEROES[kind].ability+" — tap to use (once)":"Hero ability";
    });
  };
}
/* --- result screen: why stars were earned --- */
function decorateResult(){
  var stars=el("resultStars");if(!stars||el("starReasons"))return;
  var on=stars.querySelectorAll(".on").length;
  var reasons=["50% destruction","Crystal Core down","100% destruction"];
  var div=document.createElement("div");div.id="starReasons";
  div.innerHTML=reasons.map(function(r,i){
    return '<span class="'+(i<on?"got":"miss")+'">'+
      (i<on?"✔ ":"○ ")+r+"</span>";
  }).join("");
  if(stars.parentNode)stars.parentNode.insertBefore(div,stars.nextSibling);
}
var modal=el("modal");
if(modal&&window.MutationObserver){
  new MutationObserver(function(){try{decorateResult();}catch(e){}})
    .observe(modal,{childList:true});
}
/* --- hero ability auto-hint: pulse + one toast at the right moment ---
   Right moment = hero HP low, or hero surrounded by guards, or (warden)
   several injured allies inside the bloom. Once per hero per battle. */
function heroHintCheck(){
  try{
    if(typeof battle==="undefined"||!battle||battle.over)return;
    if(typeof mode!=="undefined"&&mode!=="attack")return;
    if(battle.meta&&battle.meta.kind==="defenseTest")return;
    var bar=el("heroAbilityBar");if(!bar)return;
    (battle.troops||[]).forEach(function(hero){
      if(!hero||hero.dead||hero.isClone||!hero.maxHp)return;
      if(typeof HEROES==="undefined"||!HEROES[hero.kind])return;
      if(battle.heroAbilityUsed&&battle.heroAbilityUsed[hero.kind])return;
      var frac=hero.hp/hero.maxHp;
      var guardsNear=(battle.guards||[]).filter(function(g){
        return !g.dead&&Math.hypot(g.x-hero.x,g.z-hero.z)<=4.5;}).length;
      var hurtAllies=0;
      if(hero.kind==="warden")hurtAllies=(battle.troops||[]).filter(function(o){
        return o!==hero&&!o.dead&&o.hp<o.maxHp*0.7&&
          Math.hypot(o.x-hero.x,o.z-hero.z)<=5;}).length;
      var urgent=frac<=0.45||(frac<=0.65&&guardsNear>=3)||hurtAllies>=3;
      var btn=hero.kind==="hero"?el("heroAbilityBtn"):
        bar.querySelector('[data-hero-ability="'+hero.kind+'"]');
      if(!btn)return;
      btn.classList.toggle("abilityHint",!!urgent);
      if(urgent){
        battle._hintShown=battle._hintShown||{};
        if(!battle._hintShown[hero.kind]){
          battle._hintShown[hero.kind]=true;
          if(typeof flashToast==="function")
            flashToast("👑 "+HEROES[hero.kind].short+" HP "+Math.round(frac*100)+
              "% — tap "+HEROES[hero.kind].ability.toUpperCase()+" now!");
          if(navigator.vibrate)navigator.vibrate(25);
        }
      }
    });
  }catch(e){}
}
setInterval(function(){ if(!document.hidden)heroHintCheck(); },700);
window.AoiRaidUi={decorateDeployBar:decorateDeployBar,heroHintCheck:heroHintCheck,
  selectedLabel:selectedLabel,decorateResult:decorateResult};
})();
