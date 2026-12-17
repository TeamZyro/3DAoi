/* Aoi Kingdom — Heroes, pets, equipment data and helpers
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ================= Phase 7: HEROES + PETS + EQUIPMENT =================
   6 heroes (deploy max 4, selectable), 12 pets (1 per hero),
   38 equipment pieces (equip 2 per hero, ore upgrades). Original Aoi names. */
var HERO_ORDER=["hero","king","prince","warden","champion","duke"];
var HEROES={
  hero:{name:"Aoi Knight Queen",short:"Queen",coreReq:1,hp:2100,dps:118,speed:2.35,range:1.35,color:"#ffd21c",
    ability:"Crystal Nova",abilityIcon:"✦",desc:"Balanced sword hero. Crystal Nova heals her and allies and bursts enemies around her."},
  king:{name:"Crystal King",short:"King",coreReq:3,hp:3400,dps:132,speed:2.15,range:1.25,color:"#ffb35c",
    ability:"Iron Rage",abilityIcon:"♛",desc:"Tank melee king. Iron Rage heals him, rages him and summons Petal Swordsmen."},
  prince:{name:"Dark Imp Prince",short:"Prince",coreReq:4,hp:1450,dps:96,speed:2.9,range:3.6,flying:true,color:"#b07fe8",
    ability:"Dark Orb",abilityIcon:"●",desc:"Flying ranged prince. His Dark Orb aura chills defenses; the ability bursts and slows everything near him."},
  warden:{name:"Sakura Warden",short:"Warden",coreReq:5,hp:1500,dps:60,speed:2.5,range:3.1,color:"#2ee6a8",auraHeal:26,auraRadius:3.6,
    ability:"Sakura Bloom",abilityIcon:"🌸",desc:"Support hero. Her aura heals allies; Sakura Bloom heals and rages everyone around her."},
  champion:{name:"Sakura Champion",short:"Champion",coreReq:6,hp:1900,dps:150,speed:3.0,range:3.2,color:"#ff8fb8",
    ability:"Seeking Shield",abilityIcon:"🛡",desc:"Wall-jumping spear hero who hunts defenses. Her Seeking Shield bounces between defenses and guards."},
  duke:{name:"Storm Dragon Duke",short:"Duke",coreReq:7,hp:2800,dps:165,speed:2.55,range:2.7,flying:true,splash:1.7,color:"#5c8aff",
    ability:"Tempest Roar",abilityIcon:"🐉",desc:"Flying dragon hero with splash breath. Tempest Roar stuns defenses and guards around him."}
};
var PET_ORDER=["crystalPup","stormOwl","mightyBoar","sakuraUnicorn","frostFox","tunnelMole",
  "poisonLizard","phoenixPet","spiritFox","angryJelly","sneezyDragon","greedyRaven"];
var PETS={
  crystalPup:{name:"Crystal Pup",short:"Pup",coreReq:5,hp:900,dps:70,speed:3.6,range:0.95,color:"#7cc6f5",icon:"🐶",
    desc:"Jumps walls beside his hero and bites the hero's target."},
  stormOwl:{name:"Storm Owl",short:"Owl",coreReq:5,hp:650,dps:85,speed:3.2,range:3.4,flying:true,color:"#5c8aff",icon:"🦉",
    desc:"Ranged air pet: zaps the hero's target from the sky."},
  mightyBoar:{name:"Mighty Boar",short:"Boar",coreReq:5,hp:1500,dps:80,speed:2.7,range:1.0,wallMul:8,color:"#c98a5c",icon:"🐗",
    desc:"Charges walls and defenses for x8 wall damage."},
  sakuraUnicorn:{name:"Sakura Unicorn",short:"Unicorn",coreReq:6,hp:800,dps:20,heal:55,speed:3.1,range:2.6,color:"#ffc2da",icon:"🦄",
    desc:"Heals its hero every second with sakura magic."},
  frostFox:{name:"Frost Fox",short:"Frost Fox",coreReq:6,hp:750,dps:55,speed:3.5,range:1.0,color:"#7ce8ff",icon:"🦊",
    desc:"Frost aura slows nearby defenses and guard troops."},
  tunnelMole:{name:"Tunnel Mole",short:"Mole",coreReq:6,hp:850,dps:65,speed:3.0,range:0.95,color:"#8a5a33",icon:"🐹",
    desc:"Burrows underground (untargetable) and pops up stunning a defense."},
  poisonLizard:{name:"Poison Lizard",short:"Lizard",coreReq:6,hp:700,dps:60,speed:3.2,range:3.0,color:"#2ee6a8",icon:"🦎",
    desc:"Poison spit: guards burn and slow, defenses shoot slower."},
  phoenixPet:{name:"Phoenix Pet",short:"Phoenix",coreReq:7,hp:900,dps:95,speed:3.1,range:2.6,flying:true,splash:1.3,color:"#ff8a3c",icon:"🔥",
    desc:"Splash fire pet. If its hero falls, it revives the hero once at 40% HP."},
  spiritFox:{name:"Spirit Fox",short:"Spirit Fox",coreReq:7,hp:700,dps:60,speed:3.6,range:1.0,color:"#d9c6ff",icon:"👻",
    desc:"Every few seconds it turns its hero invisible."},
  angryJelly:{name:"Angry Jelly",short:"Jelly",coreReq:7,hp:1000,dps:75,speed:3.0,range:1.0,color:"#ff6b1a",icon:"🪼",
    desc:"Its anger makes its hero target defenses first."},
  sneezyDragon:{name:"Sneezy Dragon",short:"Sneezy",coreReq:8,hp:1100,dps:110,speed:2.8,range:2.4,flying:true,splash:1.6,color:"#ffa8c8",icon:"🤧",
    desc:"Splash sneeze breath over building clusters."},
  greedyRaven:{name:"Greedy Raven",short:"Raven",coreReq:8,hp:650,dps:70,speed:3.4,range:3.2,flying:true,color:"#8a7ab0",icon:"🐦‍⬛",
    desc:"Ranged loot thief: +12% raid loot if it deploys."}
};
/* equipment: type passive (always on) or ability (fires with the hero ability).
   unlock: {core:n} {league:n} {ach:n claimed} {medals:n price in Blacksmith/Medal Shop} */
var EQUIPMENT={
  blade:{hero:"hero",name:"Crystal Blade",type:"passive",unlock:{core:1},dmg:0.25,desc:"+25% Queen damage"},
  cloak:{hero:"hero",name:"Sakura Cloak",type:"passive",unlock:{core:1},hp:0.30,speed:0.12,desc:"+30% Queen HP, +12% speed"},
  petalPuppet:{hero:"hero",name:"Petal Puppet",type:"ability",unlock:{core:4},fx:"spawnArchers",desc:"Crystal Nova also summons 4 Sakura Archers"},
  invisVeil:{hero:"hero",name:"Veil Charm",type:"ability",unlock:{core:5},fx:"invisAllies",desc:"Crystal Nova turns the Queen and nearby allies invisible"},
  frostArrow:{hero:"hero",name:"Frost Arrow",type:"passive",unlock:{core:6},slowAura:3.2,dmg:0.08,desc:"Nearby defenses shoot slower; +8% damage"},
  giantArrow:{hero:"hero",name:"Giant Petal Arrow",type:"ability",unlock:{league:2},fx:"giantArrow",desc:"Crystal Nova fires a giant arrow through buildings in a line"},
  healerPuppet:{hero:"hero",name:"Healer Puppet",type:"ability",unlock:{ach:10},fx:"spawnHealer",desc:"Crystal Nova also summons a Sakura Healer"},
  mirrorTwin:{hero:"hero",name:"Mirror Twin",type:"ability",unlock:{medals:60},fx:"mirrorTwin",desc:"Crystal Nova summons a mirror Queen clone (50% power)"},
  ironGauntlet:{hero:"king",name:"Iron Gauntlet",type:"passive",unlock:{core:3},dmg:0.18,hp:0.10,desc:"+18% King damage, +10% HP"},
  rageVial:{hero:"king",name:"Rage Vial",type:"ability",unlock:{core:4},fx:"rageHeal",desc:"Iron Rage heals and rages much more"},
  quakeBoots:{hero:"king",name:"Quake Boots",type:"ability",unlock:{core:5},fx:"earthquake",desc:"Iron Rage stomps an earthquake: walls and buildings crack"},
  spikyBall:{hero:"king",name:"Spiky Crystal Ball",type:"ability",unlock:{league:1},fx:"bounceBall",desc:"Iron Rage hurls a ball bouncing between defenses and guards"},
  snakeBracelet:{hero:"king",name:"Snake Bracelet",type:"ability",unlock:{ach:8},fx:"spawnSwordsmen",desc:"Iron Rage summons 6 extra Petal Swordsmen"},
  vampCrown:{hero:"king",name:"Vamp Crown",type:"passive",unlock:{medals:50},regen:0.012,hp:0.08,desc:"King regenerates HP in battle; +8% HP"},
  darkCrown:{hero:"prince",name:"Dark Crown",type:"passive",unlock:{core:4},dmg:0.20,desc:"+20% Prince damage"},
  henchPuppet:{hero:"prince",name:"Henchman Puppet",type:"ability",unlock:{core:5},fx:"spawnImps",desc:"Dark Orb summons 4 Dark Imps"},
  darkOrbCharm:{hero:"prince",name:"Dark Orb Charm",type:"ability",unlock:{core:6},fx:"orbBurst",desc:"Dark Orb burst is bigger, stronger and slows longer"},
  meteorStaff:{hero:"prince",name:"Meteor Staff",type:"ability",unlock:{league:3},fx:"meteor",desc:"Dark Orb calls a meteor splash on the nearest defense cluster"},
  portalPendant:{hero:"prince",name:"Portal Pendant",type:"ability",unlock:{ach:12},fx:"portal",desc:"Dark Orb teleports the Prince beside a defense, invisible"},
  nobleArmor:{hero:"prince",name:"Noble Armor",type:"passive",unlock:{medals:55},hp:0.35,shield:0.10,desc:"+35% Prince HP, takes 10% less damage"},
  lifeGem:{hero:"warden",name:"Life Gem",type:"passive",unlock:{core:5},aura:0.45,desc:"Warden healing aura +45%"},
  eternalTome:{hero:"warden",name:"Eternal Tome",type:"ability",unlock:{core:5},fx:"shieldAllies",desc:"Sakura Bloom shields allies (they take 60% less damage)"},
  healingTome:{hero:"warden",name:"Healing Tome",type:"ability",unlock:{core:6},fx:"bigHeal",desc:"Sakura Bloom heals allies much more"},
  rageGem:{hero:"warden",name:"Rage Gem",type:"passive",unlock:{core:7},rageAura:3.6,desc:"Allies in the aura stay raged (damage + speed)"},
  heroicTorch:{hero:"warden",name:"Heroic Torch",type:"ability",unlock:{league:2},fx:"spawnKnights",desc:"Sakura Bloom summons 4 Blade Knights"},
  fireballCharm:{hero:"warden",name:"Fireball Charm",type:"ability",unlock:{medals:55},fx:"fireball",desc:"Sakura Bloom also throws a fireball splash at defenses"},
  royalGem:{hero:"champion",name:"Royal Gem",type:"passive",unlock:{core:6},hp:0.25,dmg:0.12,desc:"+25% Champion HP, +12% damage"},
  seekingShieldEq:{hero:"champion",name:"Seeking Shield+",type:"ability",unlock:{core:6},fx:"shieldPlus",desc:"Seeking Shield bounces to 3 extra targets, harder"},
  rocketSpear:{hero:"champion",name:"Rocket Spear",type:"passive",unlock:{core:7},range:0.7,dmg:0.15,desc:"+0.7 spear range, +15% damage"},
  electroBoots:{hero:"champion",name:"Electro Boots",type:"ability",unlock:{core:7},fx:"chainZap",desc:"Seeking Shield also chain-lightnings defenses"},
  frostFlake:{hero:"champion",name:"Frost Flake",type:"ability",unlock:{league:3},fx:"freezeBurst",desc:"Seeking Shield freezes defenses around the Champion"},
  hogPuppet:{hero:"champion",name:"Hopper Puppet",type:"ability",unlock:{ach:14},fx:"spawnHoppers",desc:"Seeking Shield summons 3 Sakura Hoppers"},
  fireHeart:{hero:"duke",name:"Fire Heart",type:"passive",unlock:{core:7},dmg:0.20,splash:0.4,desc:"+20% Duke damage, bigger splash breath"},
  rocketPack:{hero:"duke",name:"Rocket Pack",type:"passive",unlock:{core:7},speed:0.18,hp:0.12,desc:"+18% Duke speed, +12% HP"},
  flameBlower:{hero:"duke",name:"Flame Blower",type:"ability",unlock:{core:8},fx:"flameBurst",desc:"Tempest Roar breathes a burning burst over defenses"},
  revengeDeck:{hero:"duke",name:"Revenge Deck",type:"ability",unlock:{ach:16},fx:"revengeBurst",desc:"Tempest Roar damage grows with village destruction"},
  stunBlaster:{hero:"duke",name:"Stun Blaster",type:"ability",unlock:{league:4},fx:"stunBurst",desc:"Tempest Roar stuns a wider area for longer"},
  electroFangs:{hero:"duke",name:"Electro Fangs",type:"passive",unlock:{medals:70},auraDps:45,desc:"Storm aura damages buildings and guards around the Duke"}
};
var EQUIP_ORDER=Object.keys(EQUIPMENT);
function isHeroKind(kind){return HERO_ORDER.indexOf(kind)>=0;}
function isPetKind(kind){return PET_ORDER.indexOf(kind)>=0;}
function defaultHeroLevels(){var a={};HERO_ORDER.forEach(function(k){a[k]=1;});return a;}
function defaultPetLevels(){var a={};PET_ORDER.forEach(function(k){a[k]=1;});return a;}
function defaultEquipment(){var a={};EQUIP_ORDER.forEach(function(id){
  a[id]={lv:1,unlocked:!!EQUIPMENT[id].unlock.core&&EQUIPMENT[id].unlock.core<=1};});return a;}
function defaultHeroEquipment(){var a={};HERO_ORDER.forEach(function(h){
  a[h]=EQUIP_ORDER.filter(function(id){return EQUIPMENT[id].hero===h;}).slice(0,2);});return a;}
function heroLevelOf(kind){
  if(kind==="hero"&&(!S.heroLevels||!S.heroLevels.hero))return S.heroLv||1;
  return Math.max(1,Math.min(10,Math.floor(Number(S.heroLevels&&S.heroLevels[kind])||1)));
}
function petLevelOf(kind){return Math.max(1,Math.min(10,Math.floor(Number(S.petLevels&&S.petLevels[kind])||1)));}
function heroUnlocked(kind){return coreLevel()>=(HEROES[kind].coreReq||1);}
function petUnlocked(kind){return coreLevel()>=(PETS[kind].coreReq||5);}
function selectedHeroes(){
  var sel=(S.heroSelected||[]).filter(function(k){return isHeroKind(k)&&heroUnlocked(k);});
  sel=sel.filter(function(k,i){return sel.indexOf(k)===i;}).slice(0,4);
  if(!sel.length)sel=HERO_ORDER.filter(heroUnlocked).slice(0,4);
  return sel;
}
function equipUnlockText(id){
  var u=EQUIPMENT[id].unlock;
  if(u.core)return "Core Lv "+u.core;
  if(u.league)return LEAGUES[u.league].short+" League";
  if(u.ach)return u.ach+" achievements claimed";
  if(u.medals)return u.medals+" Raid Medals (Blacksmith / Medal Shop)";
  return "";
}
function equipConditionMet(id){
  var u=EQUIPMENT[id].unlock;
  if(u.core)return coreLevel()>=u.core;
  if(u.league)return leagueIndex(S.trophies)>=u.league;
  if(u.ach)return Object.keys(S.claimed||{}).filter(function(k){return S.claimed[k];}).length>=u.ach;
  return false; /* medals pieces are bought */
}
function refreshEquipmentUnlocks(quiet){
  if(!S.equipment)S.equipment=defaultEquipment();
  var newly=[];
  EQUIP_ORDER.forEach(function(id){
    if(!S.equipment[id])S.equipment[id]={lv:1,unlocked:false};
    if(!S.equipment[id].unlocked&&equipConditionMet(id)){
      S.equipment[id].unlocked=true;newly.push(id);
      S.stats.equipUnlocked=(S.stats.equipUnlocked||0)+1;
    }
  });
  if(newly.length&&!quiet&&typeof mode!=="undefined"&&mode==="home")
    flashToast("⚒ New equipment unlocked: "+newly.map(function(id){
      return EQUIPMENT[id].name+" ("+HEROES[EQUIPMENT[id].hero].short+")";}).join(", ")+" — equip it at the Blacksmith!");
  return newly;
}
function equippedIds(kind){
  refreshEquipmentUnlocks(true);
  return ((S.heroEquipment&&S.heroEquipment[kind])||[]).filter(function(id){
    return EQUIPMENT[id]&&EQUIPMENT[id].hero===kind&&S.equipment[id]&&S.equipment[id].unlocked;
  }).slice(0,2);
}
function equipLevelOf(id){return Math.max(1,Math.min(10,Math.floor(Number(S.equipment&&S.equipment[id]&&S.equipment[id].lv)||1)));}
function equipScale(id){return 1+0.12*(equipLevelOf(id)-1);}
function equipAggregate(kind){
  var agg={dmg:0,hp:0,speed:0,range:0,aura:0,splash:0,shield:0,regen:0,slowAura:0,rageAura:0,auraDps:0};
  equippedIds(kind).forEach(function(id){
    var e=EQUIPMENT[id],sc=equipScale(id);
    ["dmg","hp","speed","range","aura","splash","shield","regen","auraDps"].forEach(function(k){
      if(e[k])agg[k]+=e[k]*sc;});
    if(e.slowAura)agg.slowAura=Math.max(agg.slowAura,e.slowAura);
    if(e.rageAura)agg.rageAura=Math.max(agg.rageAura,e.rageAura);
  });
  return agg;
}
function equipOreCost(id){
  var e=EQUIPMENT[id],lv=equipLevelOf(id);
  var epic=!!(e.unlock.medals||e.unlock.league||e.unlock.ach);
  var cost={petal:Math.round((epic?14:8)*Math.pow(1.55,lv-1))};
  if(epic||lv>=4)cost.moon=Math.max(1,Math.round((epic?3:1)*Math.pow(1.5,lv-1)));
  if(epic&&lv>=5)cost.star=Math.max(1,Math.round(Math.pow(1.45,lv-5)));
  return cost;
}
function oreCostText(cost){
  var out=[];
  if(cost.petal)out.push(cost.petal+" 🌸");
  if(cost.moon)out.push(cost.moon+" 🌙");
  if(cost.star)out.push(cost.star+" ⭐");
  return out.join(" + ");
}
function canAffordOres(cost){
  var o=S.ores||{petal:0,moon:0,star:0};
  return (o.petal||0)>=(cost.petal||0)&&(o.moon||0)>=(cost.moon||0)&&(o.star||0)>=(cost.star||0);
}

