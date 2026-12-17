/* Aoi Kingdom — Backpack inventory screen + event troop rotation
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ---- Backpack inventory screen ---- */
function itemRowHtml(id){
  var def=MAGIC_ITEMS[id],n=bagCount(id);
  return '<div class="campRow'+(n>0?"":" locked")+'" style="border-color:'+def.color+'">'+
    '<div class="info"><b>'+def.icon+" "+def.name+'</b> '+
    '<span style="color:#9fe8dd;font-weight:900">× '+n+" / "+def.cap+"</span>"+
    "<small>"+def.desc+"<br>Sell value: "+def.sell+" 💎 · Medal Shop: "+def.medals+" 🏅</small></div>"+
    '<div style="display:flex;flex-direction:column;gap:6px;flex:none">'+
    '<button class="raidBtn" data-item-use="'+id+'"'+(n>0?"":" disabled")+">Use "+def.icon+"</button>"+
    '<button class="nextBtn" data-item-sell="'+id+'"'+(n>0?"":" disabled")+">Sell "+def.sell+" 💎</button>"+
    "</div></div>";
}
function openInventory(tab){
  tab=tab||"items";
  var lines=activeBoostLines();
  var html="<h2>🎒 Backpack Inventory</h2><p class='sub'>Magic items, snacks, helpers and collections. "+
    "Earn items from the daily reward, daily challenges, quests, league chests, 3-star raids and the Medal Shop ("+
    fmt(S.medals||0)+" 🏅). Sell extras for Aoi Crystals."+
    (lines.length?"<br><b>Active boosts:</b> "+lines.join(" · "):"")+"</p>";
  html+='<div class="tabRow">'+
    [["items","📚 Magic Items"],["snacks","🍪 Snacks"],["helpers","🏠 Helpers"],["collections","🎨 Collections"]]
    .map(function(t){
      return '<button class="tabBtn'+(tab===t[0]?" sel":"")+'" data-inv-tab="'+t[0]+'">'+t[1]+"</button>";
    }).join("")+"</div>";
  if(tab==="items"){
    [["book","📚 Books — finish jobs instantly"],["hammer","🔨 Hammers — free instant upgrades"],
     ["potion","🧪 Potions — timed and raid boosts"],["rune","🔮 Runes — fill storage"],
     ["special","🪏 Special — Wall Rings and Shovels"]].forEach(function(sec){
      html+="<h2 class='secTitle'>"+sec[1]+"</h2>";
      MAGIC_ITEM_ORDER.filter(function(id){return MAGIC_ITEMS[id].kind===sec[0];})
        .forEach(function(id){html+=itemRowHtml(id);});
    });
  }else if(tab==="snacks"){
    html+="<h2 class='secTitle'>🍪 Snacks — short boosts</h2>"+
      "<p class='sub'>Snacks are small, quick boosts. Timed snacks stack with potions; raid snacks are stored until your next raid.</p>";
    SNACK_ORDER.forEach(function(id){html+=itemRowHtml(id);});
  }else if(tab==="helpers"){
    html+="<h2 class='secTitle'>🏠 Helpers — Helper Hut team</h2>"+helpersHtml();
  }else{
    html+=collectionsHtml();
  }
  html+='<button class="bigBtn" id="invMedalBtn">🏅 Medal Shop — buy items with Raid Medals</button>'+
    '<button class="ghostBtn" id="invClose">Close</button>';
  showModal(html);
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-inv-tab]"),function(btn){
    btn.addEventListener("click",function(){openInventory(btn.getAttribute("data-inv-tab"));});
  });
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-item-use]"),function(btn){
    btn.addEventListener("click",function(){
      var id=btn.getAttribute("data-item-use");
      var r=useItem(id);
      if(r===true)openInventory(MAGIC_ITEMS[id].kind==="snack"?"snacks":"items");
    });
  });
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-item-sell]"),function(btn){
    btn.addEventListener("click",function(){
      var id=btn.getAttribute("data-item-sell");
      if(sellItem(id))openInventory(MAGIC_ITEMS[id].kind==="snack"?"snacks":"items");
    });
  });
  if(tab==="helpers")wireHelperButtons(function(){openInventory("helpers");});
  if(tab==="collections")wireCollectionButtons(function(){openInventory("collections");});
  $("invMedalBtn").addEventListener("click",openMedalShop);
  $("invClose").addEventListener("click",function(){hideModal();SFX.tap();});
  SFX.tap();
}
/* rotating earn sources */
function itemOfDay(pool,when){
  var d=when||new Date();
  var dayNum=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
  return pool[((dayNum%pool.length)+pool.length)%pool.length];
}
var DAILY_ITEM_POOL=["builderPotion","trainingPotion","researchPotion","wallRing","resourcePotion","heroPotion","powerPotion","clockPotion"];
var SNACK_POOL=SNACK_ORDER.slice();

/* ---- Event troops rotation ---- */
function featuredEventTroop(when){
  var d=when||new Date();
  var dayNum=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
  return EVENT_TROOP_ORDER[((dayNum%EVENT_TROOP_ORDER.length)+EVENT_TROOP_ORDER.length)%EVENT_TROOP_ORDER.length];
}
function isEventKind(kind){return !!(TROOPS[kind]&&TROOPS[kind].event);}
function nextFeaturedText(kind){
  var today=new Date();
  for(var i=1;i<=EVENT_TROOP_ORDER.length;i++){
    var d=new Date(today.getFullYear(),today.getMonth(),today.getDate()+i);
    if(featuredEventTroop(d)===kind)
      return i===1?"tomorrow":"in "+i+" days ("+d.toLocaleDateString("en-IN",{weekday:"long"})+")";
  }
  return "soon";
}

