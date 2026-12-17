/* Aoi Kingdom — Guild Capital screen + logic
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ---------- Guild Capital screen ---------- */
function capitalScreenHtml(){
  var C=S.capital;
  var html='<div class="expRes"><span>🏰 Capital Level '+capitalLevel()+'</span>'+
    '<span>🟡 '+fmt(C.gold)+' Capital Gold</span>'+
    '<span>🏅 '+fmt(S.medals||0)+' Raid Medals</span>'+
    '<span>⚔️ Weekend raid attacks left: '+C.attacksLeft+' / 5</span>'+
    '<span>👥 Simulated guild</span></div>';
  html+='<div class="expPanel"><h3>🗺️ Capital Districts</h3><p class="sub">'+
    'Tap a district. Contribute Capital Gold (earn it from home raids, daily reward, Versus and capital raids) to level districts up. '+
    'Simulated guild members also contribute a little every day — this is not real online multiplayer.</p>'+
    '<div class="expDistrictMap">';
  CAPITAL_DISTRICT_ORDER.forEach(function(id){
    var def=CAPITAL_DISTRICTS[id],d=C.districts[id],unlocked=districtUnlocked(id);
    html+='<button class="expDistrict'+(capitalSelectedDistrict===id?" sel":"")+(unlocked?"":" locked")+
      '" data-district="'+id+'" style="background:linear-gradient(180deg,'+def.color+',rgba(42,22,96,.92))">'+
      def.icon+' '+def.name+'<small>'+(unlocked?"Level "+d.level+" / 5"+
        (d.bestStars?" · Best "+"★".repeat(d.bestStars):""):"🔒 Level up the previous district")+
      '</small></button>';
  });
  html+='</div>'+capitalDistrictHtml()+'</div>';
  /* army */
  html+='<div class="expPanel"><h3>⚔️ Capital Raid Army</h3><p class="sub">Housing '+
    capitalHousingUsed()+' / '+capitalArmyCapacity()+
    '. Capital troops retrain free after every raid — attacks are limited to 5 per simulated weekend (reset daily).</p>'+
    '<div class="expBtns"><button class="expBtn alt" id="capitalAutoArmy">Auto-fill army</button>'+
    '<button class="expBtn purple" id="capitalClearArmy">Clear army</button></div>';
  CAPITAL_TROOP_ORDER.forEach(function(kind){
    var def=CAPITAL_TROOPS[kind],unlocked=capitalTroopUnlocked(kind);
    html+='<div class="expRow"><span class="ic">'+def.icon+'</span><div class="info"><b>'+def.name+
      '</b> <span style="color:#7bf0e2;font-weight:900">× '+(C.army[kind]||0)+'</span>'+
      '<p>'+def.desc+'<br>Housing '+def.housing+(def.spell?" · SPELL":def.flying?" · Flying":"")+
      (unlocked?"":" · 🔒 Upgrade "+CAPITAL_DISTRICTS[def.district].name+" to Lv 1")+'</p></div>'+
      '<div class="act"><button class="expBtn" data-capital-army-add="'+kind+'" '+
      (!unlocked||capitalHousingUsed()+def.housing>capitalArmyCapacity()?"disabled":"")+'>+ Add</button>'+
      '<button class="expBtn purple" data-capital-army-remove="'+kind+'" '+
      ((C.army[kind]||0)<=0?"disabled":"")+'>− Remove</button></div></div>';
  });
  html+='</div>';
  /* guild */
  html+='<div class="expPanel"><h3>👥 Simulated Guild</h3><p class="sub">These guild members are simulated by the game (no real players). '+
    'They have contributed '+fmt(C.guildContributed)+' Capital Gold to districts so far.</p>';
  GUILD_MEMBERS.forEach(function(m,i){
    html+='<div class="expRow"><span class="ic">'+["🌸","💎","🌙","💣","☁️","⚙️"][i]+'</span>'+
      '<div class="info"><b>'+m.name+'</b><p>'+m.role+' · Capital donations '+
      fmt(400+i*260+capitalLevel()*90)+'</p></div></div>';
  });
  if(C.raidLog.length){
    html+='<h3 style="margin-top:12px">Recent capital raids</h3>';
    C.raidLog.slice(0,4).forEach(function(e){
      html+='<div class="expRow"><div class="info"><b>'+escHtml(e.name)+'</b><p>'+e.pct+
        '% destruction · '+"★".repeat(e.stars)+' · +'+e.medals+' Raid Medals</p></div></div>';
    });
  }
  html+='</div>';
  return html;
}
function capitalDistrictHtml(){
  var C=S.capital,id=capitalSelectedDistrict;
  var def=CAPITAL_DISTRICTS[id],d=C.districts[id],unlocked=districtUnlocked(id);
  if(!unlocked)return '<p class="sub" style="margin-top:10px">🔒 '+def.name+
    ' unlocks when the previous district reaches Level 1.</p>';
  var need=d.level>=5?0:districtNeed(id,d.level+1);
  var rewardReady=d.level>d.claimedLevel;
  var html='<div class="expRow" style="margin-top:10px"><span class="ic">'+def.icon+
    '</span><div class="info"><b>'+def.name+' <span class="lvlTag">Lv '+d.level+'</span></b>'+
    '<p>'+def.desc+(def.unlockTroop?"<br>Unlocks: <b>"+CAPITAL_TROOPS[def.unlockTroop].name+"</b>":"")+
    (d.level>=5?"<br>MAX district level!":"<br>Progress to Lv "+(d.level+1)+": "+fmt(d.progress)+" / "+fmt(need)+" Capital Gold")+
    '</p>'+(d.level<5?'<div class="expBar"><i style="width:'+Math.min(100,Math.round(d.progress/need*100))+'%"></i></div>':"")+
    '</div></div><div class="expBtns">';
  if(d.level<5){
    [100,500].forEach(function(amt){
      html+='<button class="expBtn gold" data-capital-contribute="'+amt+'" '+
        (C.gold<amt?"disabled":"")+'>Contribute '+amt+' 🏰</button>';
    });
    html+='<button class="expBtn gold" id="capitalContributeAll" '+(C.gold<=0?"disabled":"")+
      '>Contribute all '+fmt(C.gold)+' 🏰</button>';
  }
  if(rewardReady)html+='<button class="expBtn alt" id="capitalClaimReward">🎁 Claim Lv '+
    (d.claimedLevel+1)+' district reward</button>';
  html+='<button class="expBtn" id="capitalRaid">⚔️ Weekend Raid this district ('+
    C.attacksLeft+' attacks left)</button>';
  if(C.attacksLeft<=0)html+='<button class="expBtn purple" id="capitalRefill">Refill 5 attacks — 20 💎</button>';
  html+='</div>';
  return html;
}
function bindCapitalScreen(){
  var C=S.capital;
  Array.prototype.forEach.call(document.querySelectorAll("[data-district]"),function(btn){
    btn.addEventListener("click",function(){
      capitalSelectedDistrict=btn.getAttribute("data-district");
      SFX.select();renderExpedition(true);
    });
  });
  function contribute(amt){
    var id=capitalSelectedDistrict,d=C.districts[id];
    amt=Math.min(amt,C.gold);
    if(amt<=0||d.level>=5||!districtUnlocked(id)){
      expMsg("No Capital Gold to contribute — earn it from home raids, daily reward and capital raids.");
      SFX.error();return;
    }
    C.gold-=amt;d.progress+=amt;
    C.stats.contributed+=amt;
    S.stats.capitalContributed=(S.stats.capitalContributed||0)+amt;
    var leveled=checkDistrictLevel(C,id);
    expMsg(leveled>0?"🏰 "+CAPITAL_DISTRICTS[id].name+" reached Level "+d.level+"! Claim the district reward.":
      "Contributed "+fmt(amt)+" Capital Gold to "+CAPITAL_DISTRICTS[id].name+".");
    if(leveled>0){SFX.achievement();confetti();}
    else SFX.coin();
    saveGame();renderExpedition(true);
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-capital-contribute]"),function(btn){
    btn.addEventListener("click",function(){
      contribute(parseInt(btn.getAttribute("data-capital-contribute"),10));});
  });
  var all=$("capitalContributeAll");
  if(all)all.addEventListener("click",function(){contribute(C.gold);});
  var claim=$("capitalClaimReward");
  if(claim)claim.addEventListener("click",function(){
    var id=capitalSelectedDistrict,d=C.districts[id];
    if(d.level<=d.claimedLevel)return;
    d.claimedLevel++;
    var gems=20+d.claimedLevel*15,medals=10+d.claimedLevel*8,capGold=250+d.claimedLevel*200;
    gain("gems",gems);grantMedals(medals);grantCapitalGold(capGold,"district reward");
    grantItem(d.claimedLevel>=4?"bookBuilding":"trainingPotion",1,"District reward");
    expMsg("🎁 District reward: +"+gems+" 💎 · +"+medals+" Raid Medals · +"+fmt(capGold)+" Capital Gold · +1 BAG item!");
    SFX.achievement();confetti();saveGame();refreshHUD();renderExpedition(true);
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-capital-army-add]"),function(btn){
    btn.addEventListener("click",function(){
      var kind=btn.getAttribute("data-capital-army-add"),def=CAPITAL_TROOPS[kind];
      if(!capitalTroopUnlocked(kind)||capitalHousingUsed()+def.housing>capitalArmyCapacity()){
        expMsg("Cannot add — unlock the district or free up housing.");SFX.error();return;
      }
      C.army[kind]=(C.army[kind]||0)+1;SFX.tap();saveGame();renderExpedition(true);
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-capital-army-remove]"),function(btn){
    btn.addEventListener("click",function(){
      var kind=btn.getAttribute("data-capital-army-remove");
      C.army[kind]=Math.max(0,(C.army[kind]||0)-1);
      SFX.tap();saveGame();renderExpedition(true);
    });
  });
  var auto=$("capitalAutoArmy");
  if(auto)auto.addEventListener("click",function(){
    CAPITAL_TROOP_ORDER.forEach(function(k){C.army[k]=0;});
    var plan=[["crystalBattleRam",1],["skyFortress",1],["superBlade",8],
      ["shadowCapitalArcher",6],["petalRam",3],["rocketBalloon",3],
      ["superWizard",3],["raidCart",2],["infernoDragon",2],["petalGraveyard",2]];
    plan.forEach(function(p){
      var kind=p[0],def=CAPITAL_TROOPS[kind];
      if(!capitalTroopUnlocked(kind))return;
      for(var i=0;i<p[1];i++){
        if(capitalHousingUsed()+def.housing>capitalArmyCapacity())break;
        C.army[kind]++;
      }
    });
    expMsg(capitalHousingUsed()>0?"Capital raid army auto-filled: "+capitalHousingUsed()+" / "+capitalArmyCapacity()+" housing.":"No capital troops unlocked yet — contribute Capital Gold to Blade Camp (Lv 1) first!");
    SFX.train();saveGame();renderExpedition(true);
  });
  var clear=$("capitalClearArmy");
  if(clear)clear.addEventListener("click",function(){
    CAPITAL_TROOP_ORDER.forEach(function(k){C.army[k]=0;});
    saveGame();renderExpedition(true);
  });
  var refill=$("capitalRefill");
  if(refill)refill.addEventListener("click",function(){
    if(S.gems<20){expMsg("Not enough Aoi Crystals to refill attacks.");SFX.error();return;}
    S.gems-=20;C.attacksLeft=5;
    expMsg("Weekend raid attacks refilled: 5 / 5.");
    saveGame();refreshHUD();renderExpedition(true);
  });
  var raid=$("capitalRaid");
  if(raid)raid.addEventListener("click",startCapitalRaid);
}
function drawCapitalMap(){
  /* districts are DOM cards; no canvas needed on the capital screen */
}
function startCapitalRaid(){
  var C=S.capital,id=capitalSelectedDistrict,d=C.districts[id];
  if(!districtUnlocked(id)){expMsg("This district is locked.");SFX.error();return;}
  if(C.attacksLeft<=0){
    expMsg("No weekend raid attacks left — they reset tomorrow, or refill for 20 💎.");
    SFX.error();renderExpedition(true);return;
  }
  var total=CAPITAL_TROOP_ORDER.reduce(function(n,k){
    return n+(capitalTroopUnlocked(k)?(C.army[k]||0):0);},0);
  if(total===0){
    expMsg("No unlocked capital troops yet — contribute Capital Gold to Blade Camp (Lv 1) to unlock Super Blade Knights, then Auto-fill your army!");
    SFX.error();renderExpedition(true);return;
  }
  C.attacksLeft--;
  var cards=[];
  CAPITAL_TROOP_ORDER.forEach(function(kind){
    if((C.army[kind]||0)<=0||!capitalTroopUnlocked(kind))return;
    cards.push({id:"c_"+kind,kind:kind,def:CAPITAL_TROOPS[kind],
      left:C.army[kind],level:Math.max(1,d.level)});
  });
  var level=Math.max(1,capitalLevel()+Math.floor(d.level/2));
  expeditionBattle=createExpeditionBattle({kind:"capital",
    title:"🏰 Weekend Raid — "+CAPITAL_DISTRICTS[id].name,
    subtitle:"Simulated guild capital district · District Lv "+d.level+
      " · Attacks left after this: "+C.attacksLeft,
    level:level,seed:9000+capitalLevel()*331+d.level*97+C.stats.raids*17,
    gearTier:level>=7?3:level>=6?2:level>=4?1:0,time:120,cards:cards,district:id});
  expeditionMsg="Tap a troop card, then tap outside the wall ring to deploy. Graveyard spell taps inside the district!";
  saveGame();renderExpedition();
  startExpeditionLoop();
  SFX.deploy();
}

