/* Aoi Kingdom — Hero skins, sceneries, emotes: data, logic and screen
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ---- Collections: hero skins, sceneries, emotes ---- */
var SKIN_THEMES=[
  {suffix:"Sakura Festival",cape:0xff8fb8,ring:0xff4fa3,gem:0xffd21c,price:{gems:60}},
  {suffix:"Moonlight Royal",cape:0x2a3a9e,ring:0x7ce8ff,gem:0xd9c6ff,price:{medals:80}},
  {suffix:"Golden Legend",cape:0xe08a00,ring:0xffd21c,gem:0xff8a3c,price:{ach:20}}
];
var HERO_SKINS={};
HERO_ORDER.forEach(function(hero){
  HERO_SKINS[hero+"_classic"]={hero:hero,name:HEROES[hero].short+" — Classic",classic:true,
    cape:0x7b4fd0,ring:0xffd21c,gem:0x19d3c5,desc:"The original "+HEROES[hero].name+" look."};
  SKIN_THEMES.forEach(function(th,i){
    HERO_SKINS[hero+"_skin"+(i+1)]={hero:hero,name:HEROES[hero].short+" — "+th.suffix,
      cape:th.cape,ring:th.ring,gem:th.gem,price:th.price,
      desc:"A "+th.suffix.toLowerCase()+" outfit for "+HEROES[hero].name+": new cape, aura ring and crystal crown. Pure style, same power."};
  });
});
var SKIN_ORDER=Object.keys(HERO_SKINS);
function defaultCollections(){
  var owned={};SKIN_ORDER.forEach(function(id){if(HERO_SKINS[id].classic)owned[id]=true;});
  var equipped={};HERO_ORDER.forEach(function(h){equipped[h]=h+"_classic";});
  return {skinsOwned:owned,skinEquipped:equipped,
    sceneriesOwned:{sakuraDay:true},scenery:"sakuraDay",
    emotesOwned:{wave:true,cheer:true},emoteEquipped:"wave"};
}
function collections(){if(!S.collections)S.collections=defaultCollections();return S.collections;}
function skinOwned(id){return !!(collections().skinsOwned||{})[id];}
function equippedSkin(hero){
  var id=(collections().skinEquipped||{})[hero];
  return (id&&HERO_SKINS[id]&&skinOwned(id))?id:hero+"_classic";
}
function claimedAchCount(){
  return Object.keys(S.claimed||{}).filter(function(k){return S.claimed[k];}).length;
}
function skinPriceText(id){
  var p=HERO_SKINS[id].price;if(!p)return "Owned";
  if(p.gems)return p.gems+" 💎";
  if(p.medals)return p.medals+" 🏅";
  if(p.ach)return p.ach+" achievements claimed";
  return "";
}
function buySkin(id){
  var skin=HERO_SKINS[id];if(!skin)return false;
  if(skinOwned(id))return equipSkin(id);
  var p=skin.price||{};
  if(p.gems){if(S.gems<p.gems){flashToast(missingMsg({gems:p.gems}));SFX.error();return false;}
    S.gems-=p.gems;resFloat("gems",-p.gems);}
  else if(p.medals){if((S.medals||0)<p.medals){flashToast(missingMsg({medals:p.medals}));SFX.error();return false;}
    S.medals-=p.medals;resFloat("medals",-p.medals);}
  else if(p.ach){if(claimedAchCount()<p.ach){
    flashToast("🔒 "+skin.name+" unlocks at "+p.ach+" achievements claimed (you have "+claimedAchCount()+"). Claim quests from your village name → Quests!");
    SFX.error();return false;}}
  collections().skinsOwned[id]=true;
  S.stats.skinsOwned=(S.stats.skinsOwned||0)+1;
  SFX.achievement();confetti();refreshHUD();saveGame();
  flashToast("👗 Skin unlocked: "+skin.name+"!");
  equipSkin(id);
  checkAchievements();
  return true;
}
function equipSkin(id){
  var skin=HERO_SKINS[id];if(!skin||!skinOwned(id))return false;
  collections().skinEquipped[skin.hero]=id;
  saveGame();
  if(mode==="home")buildWorld();
  SFX.select();
  flashToast("👗 "+HEROES[skin.hero].name+" now wears: "+skin.name+" ✔");
  return true;
}
var SCENERIES={
  sakuraDay:{name:"Sakura Day",icon:"🌸",desc:"The classic sunny sakura island.",
    grassA:"#54b868",grassB:"#48a95c",border:"rgba(34,130,70,0.9)"},
  sakuraNight:{name:"Sakura Night",icon:"🌙",desc:"Moonlit sakura island — lamps, stars and fireflies all day.",
    grassA:"#2e6e4e",grassB:"#265c42",border:"rgba(16,60,44,0.95)",forceNight:true,price:{gems:80}},
  snow:{name:"Snow Island",icon:"❄️",desc:"A frosty white island under a pale winter sky.",
    grassA:"#eef6ff",grassB:"#dcecf8",border:"rgba(140,180,220,0.95)",
    fog:0xd8ecfa,hemiSky:0xeaf6ff,hemiGround:0xb8d4ea,sun:0xffffff,price:{medals:100}},
  sunset:{name:"Sunset Island",icon:"🌇",desc:"Golden-hour island with autumn grass and a warm orange sky.",
    grassA:"#c98a4a",grassB:"#b87a3e",border:"rgba(122,74,26,0.95)",
    fog:0xf2b98a,hemiSky:0xffd9b0,hemiGround:0x8a5a33,sun:0xffb35c,price:{ach:15}}
};
var SCENERY_ORDER=["sakuraDay","sakuraNight","snow","sunset"];
function sceneryId(){
  var id=collections().scenery;
  return SCENERIES[id]&&(collections().sceneriesOwned||{})[id]?id:"sakuraDay";
}
function sceneryOwned(id){return !!(collections().sceneriesOwned||{})[id];}
function buyScenery(id){
  var sc=SCENERIES[id];if(!sc)return false;
  if(sceneryOwned(id))return equipScenery(id);
  var p=sc.price||{};
  if(p.gems){if(S.gems<p.gems){flashToast(missingMsg({gems:p.gems}));SFX.error();return false;}
    S.gems-=p.gems;resFloat("gems",-p.gems);}
  else if(p.medals){if((S.medals||0)<p.medals){flashToast(missingMsg({medals:p.medals}));SFX.error();return false;}
    S.medals-=p.medals;resFloat("medals",-p.medals);}
  else if(p.ach){if(claimedAchCount()<p.ach){
    flashToast("🔒 "+sc.name+" unlocks at "+p.ach+" achievements claimed (you have "+claimedAchCount()+").");
    SFX.error();return false;}}
  collections().sceneriesOwned[id]=true;
  SFX.achievement();confetti();refreshHUD();saveGame();
  flashToast(sc.icon+" Scenery unlocked: "+sc.name+"!");
  equipScenery(id);
  checkAchievements();
  return true;
}
function equipScenery(id){
  if(!SCENERIES[id]||!sceneryOwned(id))return false;
  collections().scenery=id;
  saveGame();
  applySceneryTexture();
  applyTheme(0,false);
  SFX.select();
  flashToast(SCENERIES[id].icon+" Scenery equipped: "+SCENERIES[id].name+" ✔");
  return true;
}
var EMOTES={
  wave:{name:"Royal Wave",icon:"👋",text:"👋 Hello!",desc:"A friendly royal wave."},
  cheer:{name:"Victory Cheer",icon:"🎉",text:"🎉 Yay!",desc:"Jump and cheer for the kingdom."},
  dance:{name:"Sakura Dance",icon:"💃",text:"💃 Sakura dance!",desc:"A twirling sakura dance.",price:{gems:40}},
  bow:{name:"Noble Bow",icon:"🙇",text:"🙇 At your service",desc:"A deep noble bow.",price:{medals:40}},
  laugh:{name:"Royal Laugh",icon:"😂",text:"😂 Ha ha ha!",desc:"A big royal laugh.",price:{gems:40}},
  flex:{name:"Hero Flex",icon:"💪",text:"💪 For Aoi Kingdom!",desc:"Flex like a true hero.",price:{ach:10}}
};
var EMOTE_ORDER=Object.keys(EMOTES);
function emoteOwned(id){return !!(collections().emotesOwned||{})[id];}
function equippedEmote(){
  var id=collections().emoteEquipped;
  return EMOTES[id]&&emoteOwned(id)?id:"wave";
}
function buyEmote(id){
  var em=EMOTES[id];if(!em)return false;
  if(emoteOwned(id))return equipEmote(id);
  var p=em.price||{};
  if(p.gems){if(S.gems<p.gems){flashToast(missingMsg({gems:p.gems}));SFX.error();return false;}
    S.gems-=p.gems;resFloat("gems",-p.gems);}
  else if(p.medals){if((S.medals||0)<p.medals){flashToast(missingMsg({medals:p.medals}));SFX.error();return false;}
    S.medals-=p.medals;resFloat("medals",-p.medals);}
  else if(p.ach){if(claimedAchCount()<p.ach){
    flashToast("🔒 "+em.name+" unlocks at "+p.ach+" achievements claimed (you have "+claimedAchCount()+").");
    SFX.error();return false;}}
  collections().emotesOwned[id]=true;
  SFX.achievement();confetti();refreshHUD();saveGame();
  flashToast(em.icon+" Emote unlocked: "+em.name+"! Tap the emote button in a raid to use it.");
  equipEmote(id);
  checkAchievements();
  return true;
}
function equipEmote(id){
  if(!EMOTES[id]||!emoteOwned(id))return false;
  collections().emoteEquipped=id;
  saveGame();refreshHeroAbilityBar();
  SFX.select();
  flashToast(EMOTES[id].icon+" Emote equipped: "+EMOTES[id].name+" ✔");
  return true;
}
function playEmote(id){
  id=id&&EMOTES[id]?id:equippedEmote();
  if(!emoteOwned(id)){flashToast("🔒 Unlock the "+EMOTES[id].name+" emote in 🎒 BAG → Collections first.");SFX.error();return false;}
  var em=EMOTES[id];
  S.stats.emotesUsed=(S.stats.emotesUsed||0)+1;
  if(mode==="attack"&&battle&&!battle.over){
    var hero=battle.troops.filter(function(t){return isHeroKind(t.kind)&&!t.dead&&!t.isClone;})[0]||
      battle.troops.filter(function(t){return !t.dead&&t.side!=="guard";})[0];
    if(hero){
      showFloatText(hero.x,3.4+(hero.flyY||0),hero.z,em.text,"#ffe97a",26);
      burst(hero.x,2+(hero.flyY||0),hero.z,0xff8fd0,18,2.2,3.4);
      shockRing(hero.x,hero.z,0xffd21c,1.8);
      hero.emoteT=0.9;
    }else flashToast(em.text+" — deploy a hero first, then emote!");
  }else{
    showFloatText(QUEEN_DAIS.x,3.6,QUEEN_DAIS.z,em.text,"#ffe97a",26);
    burst(QUEEN_DAIS.x,2,QUEEN_DAIS.z,0xff8fd0,20,2.4,3.6);
    confetti();
  }
  SFX.hero();saveGame();
  return true;
}
function collectionsHtml(){
  var html="<p class='sub'>Skins, sceneries and emotes — all earnable in-game with Aoi Crystals, Raid Medals and achievements. No real money, ever.</p>";
  html+="<h2 class='secTitle'>👗 Hero Skins — 3 unlockable per hero</h2>";
  HERO_ORDER.forEach(function(hero){
    var locked=!heroUnlocked(hero);
    html+='<div class="campRow'+(locked?" locked":"")+'" style="border-color:'+HEROES[hero].color+'">'+
      '<div class="info"><b>'+HEROES[hero].name+'</b> <span class="lvlTag">'+
      (locked?"🔒 CORE LV "+HEROES[hero].coreReq:"wearing: "+HERO_SKINS[equippedSkin(hero)].name)+
      "</span><small>Tap a skin below to unlock or equip it.</small></div></div>";
    SKIN_ORDER.filter(function(id){return HERO_SKINS[id].hero===hero;}).forEach(function(id){
      var skin=HERO_SKINS[id],owned=skinOwned(id),eq=equippedSkin(hero)===id;
      html+='<div class="campRow" style="border-color:#'+skin.ring.toString(16).padStart(6,"0")+'">'+
        '<div class="info"><b>'+skin.name+'</b>'+(eq?' <span class="lvlTag">EQUIPPED ✔</span>':"")+
        "<small>"+skin.desc+"</small></div>"+
        (eq?'<button class="nextBtn" disabled>Equipped ✔</button>':
         owned?'<button class="raidBtn" data-skin-equip="'+id+'">Equip</button>':
         '<button class="raidBtn" data-skin-buy="'+id+'">Unlock<br>'+skinPriceText(id)+"</button>")+
        "</div>";
    });
  });
  html+="<h2 class='secTitle'>🏝 Sceneries — island themes</h2>";
  SCENERY_ORDER.forEach(function(id){
    var sc=SCENERIES[id],owned=sceneryOwned(id),eq=sceneryId()===id;
    var price=sc.price?(sc.price.gems?sc.price.gems+" 💎":sc.price.medals?sc.price.medals+" 🏅":
      sc.price.ach+" achievements"):"";
    html+='<div class="campRow"><div class="info"><b>'+sc.icon+" "+sc.name+'</b>'+
      (eq?' <span class="lvlTag">EQUIPPED ✔</span>':"")+"<small>"+sc.desc+"</small></div>"+
      (eq?'<button class="nextBtn" disabled>Equipped ✔</button>':
       owned?'<button class="raidBtn" data-scenery-equip="'+id+'">Equip</button>':
       '<button class="raidBtn" data-scenery-buy="'+id+'">Unlock<br>'+price+"</button>")+"</div>";
  });
  html+="<h2 class='secTitle'>😀 Emotes — tap the emote button in raids</h2>";
  EMOTE_ORDER.forEach(function(id){
    var em=EMOTES[id],owned=emoteOwned(id),eq=equippedEmote()===id;
    var price=em.price?(em.price.gems?em.price.gems+" 💎":em.price.medals?em.price.medals+" 🏅":
      em.price.ach+" achievements"):"";
    html+='<div class="campRow"><div class="info"><b>'+em.icon+" "+em.name+'</b>'+
      (eq?' <span class="lvlTag">EQUIPPED ✔</span>':"")+"<small>"+em.desc+" Shows: "+em.text+"</small></div>"+
      '<div style="display:flex;flex-direction:column;gap:6px;flex:none">'+
      (owned?'<button class="nextBtn" data-emote-play="'+id+'">Play '+em.icon+"</button>":"")+
      (eq?'<button class="nextBtn" disabled>Equipped ✔</button>':
       owned?'<button class="raidBtn" data-emote-equip="'+id+'">Equip</button>':
       '<button class="raidBtn" data-emote-buy="'+id+'">Unlock<br>'+price+"</button>")+
      "</div></div>";
  });
  html+="<h2 class='secTitle'>🌸 Decorations — 21 placeable</h2>"+
    "<p class='sub'>Flower patches, lanterns, statues, fountains, sakura arches, moon gates, snow pines, pumpkin patches, birthday cakes, dragon statues, windmills and more — buy and place them from the BUILD shop, drag them anywhere, or move obstacles with a Shovel of Obstacles.</p>"+
    '<button class="bigBtn" id="collShopBtn">🌸 Open BUILD Shop (Decorations)</button>';
  return html;
}
function wireCollectionButtons(reopen){
  function wire(attr,fn){
    Array.prototype.forEach.call($("modal").querySelectorAll("["+attr+"]"),function(btn){
      btn.addEventListener("click",function(){if(fn(btn.getAttribute(attr)))reopen();});
    });
  }
  wire("data-skin-buy",buySkin);wire("data-skin-equip",equipSkin);
  wire("data-scenery-buy",buyScenery);wire("data-scenery-equip",equipScenery);
  wire("data-emote-buy",buyEmote);wire("data-emote-equip",equipEmote);
  Array.prototype.forEach.call($("modal").querySelectorAll("[data-emote-play]"),function(btn){
    btn.addEventListener("click",function(){playEmote(btn.getAttribute("data-emote-play"));});
  });
  var sb=$("collShopBtn");
  if(sb)sb.addEventListener("click",function(){hideModal();openSheet("shop");});
}
function openCollections(){
  showModal("<h2>🎨 Collections</h2>"+collectionsHtml()+
    '<button class="ghostBtn" id="collBack">← Back to Bag</button>');
  wireCollectionButtons(openCollections);
  $("collBack").addEventListener("click",function(){openInventory("collections");});
  SFX.tap();
}

