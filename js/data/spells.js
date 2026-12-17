/* Aoi Kingdom — Spell tables (elixir/dark/event) and helpers
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
var SPELL={name:"Lightning", short:"Bolt", dmg:370, radius:2.7, count:2};
/* ---- Phase 6: ALL spells. kind: elixir (2 slots, Spell Forge),
   dark (1 slot, Dark Spell Forge, Dark Crystal), event (2 slots,
   daily/event rewards only, rotating featured spell). cap = max held. ---- */
var SPELLS={
  bolt:{name:"Lightning", short:"Bolt", kind:"elixir", cost:90, time:4, coreReq:1, radius:2.7, dmg:370, cap:3, color:"#ffd21c", tag:"SPELL",
    desc:"Lightning strikes — 370 area damage. Drop it anywhere!"},
  heal:{name:"Heal Ring", short:"Heal", kind:"elixir", cost:110, time:5, coreReq:1, radius:3.2, cap:3, color:"#2ee6a8", tag:"SPELL",
    desc:"Heal your troops inside the ring (38% HP back)."},
  rage:{name:"Rage Ring", short:"Rage", kind:"elixir", cost:120, time:5, coreReq:1, radius:3.2, dur:6, cap:3, color:"#ff4fa3", tag:"SPELL",
    desc:"Troops in the ring move faster and deal more damage for 6 seconds!"},
  freeze:{name:"Freeze", short:"Freeze", kind:"elixir", cost:150, time:7, coreReq:3, radius:3.4, dur:3.0, cap:3, color:"#7ce8ff", tag:"SPELL",
    desc:"Freeze defenses and guard troops in the ring for 3 seconds — they cannot shoot or move. Core Lv 3."},
  jump:{name:"Jump Ring", short:"Jump", kind:"elixir", cost:140, time:7, coreReq:4, radius:3.4, dur:8, cap:3, color:"#ffc21c", tag:"SPELL",
    desc:"Ground troops in the ring hop over walls for 8 seconds. Core Lv 4."},
  clone:{name:"Clone Petals", short:"Clone", kind:"elixir", cost:240, time:12, coreReq:5, radius:3.4, dur:16, cap:2, color:"#ff8fd0", tag:"CLONE",
    desc:"Petal clones of your troops in the ring fight for 16 seconds (up to 15 housing, heroes and clones cannot be cloned). Clones have 65% HP. Core Lv 5."},
  totem:{name:"Totem Stone", short:"Totem", kind:"elixir", cost:260, time:12, coreReq:5, radius:3.0, dur:15, cap:2, color:"#ffb35c", tag:"TAUNT",
    desc:"Drop a stone totem (2,600 HP) that TAUNTS defenses and guards — they shoot it instead of your troops for up to 15 seconds. Core Lv 5."},
  invis:{name:"Invisibility Veil", short:"Veil", kind:"elixir", cost:220, time:10, coreReq:6, radius:3.2, dur:3.4, cap:2, color:"#d9c6ff", tag:"INVISIBLE",
    desc:"Troops in the ring turn INVISIBLE for 3.4 seconds — defenses and guards cannot target them (splash can still hit). Core Lv 6."},
  recall:{name:"Recall Banner", short:"Recall", kind:"elixir", cost:180, time:9, coreReq:6, radius:3.6, cap:2, color:"#5cf0b8", tag:"RECALL",
    desc:"Recall troops in the ring (up to 24 housing) back to your deploy cards at full HP — redeploy them anywhere. Heroes, Guild troops and clones stay. Core Lv 6."},
  revive:{name:"Revive Blossom", short:"Revive", kind:"elixir", cost:280, time:14, coreReq:7, radius:3.6, cap:2, color:"#ff9eb8", tag:"REVIVE",
    desc:"Fallen troops in the ring bloom back to life at 35% HP (up to 14 housing, heroes cannot be revived, nobody revives twice). Core Lv 7."},
  heroic:{name:"Heroic Surge", short:"Heroic", kind:"elixir", cost:300, time:14, coreReq:7, radius:4.2, cap:2, color:"#ffe97a", tag:"HERO",
    desc:"Drop on your heroes: heals heroes in the ring 35% and REFRESHES all hero abilities so they can fire again. Core Lv 7."},
  poison:{name:"Poison Mist", short:"Poison", kind:"dark", cost:18, time:6, coreReq:6, radius:3.4, dur:7, dps:55, cap:3, color:"#2ee6a8", tag:"DARK",
    desc:"A poison cloud for 7 seconds: guard troops inside take 55 damage/s, move slower and attack slower; defenses inside shoot slower. Core Lv 6."},
  quake:{name:"Earthquake Shard", short:"Quake", kind:"dark", cost:22, time:7, coreReq:6, radius:3.6, cap:3, color:"#c98a5c", tag:"DARK",
    desc:"Shakes the ground: walls lose 34% of their max HP (3 quakes open a wall), buildings lose 9% max HP. Extra quakes on buildings do less. Core Lv 6."},
  haste:{name:"Haste Wind", short:"Haste", kind:"dark", cost:16, time:5, coreReq:6, radius:3.4, dur:6, cap:3, color:"#7cc6f5", tag:"DARK",
    desc:"Troops in the ring sprint at almost double speed for 6 seconds (no damage boost — pure speed). Core Lv 6."},
  skeletonCall:{name:"Skeleton Call", short:"Skeletons", kind:"dark", cost:20, time:7, coreReq:6, radius:2.6, cap:3, color:"#e8e2d4", tag:"DARK",
    desc:"Raise 7 skeleton warriors anywhere on the island — even inside the walls. Core Lv 6."},
  batSwarm:{name:"Bat Swarm", short:"Bats", kind:"dark", cost:24, time:8, coreReq:7, radius:2.6, cap:3, color:"#9b5de5", tag:"DARK",
    desc:"Call 6 crystal bats anywhere — a fast flying flock that air defenses must answer. Core Lv 7."},
  overgrowth:{name:"Overgrowth Vines", short:"Vines", kind:"dark", cost:26, time:9, coreReq:7, radius:3.4, dur:6.5, cap:2, color:"#37b58a", tag:"DARK",
    desc:"Vines swallow defenses in the ring for 6.5 seconds — they cannot shoot at all. Core Lv 7."},
  iceBlock:{name:"Ice Block", short:"Ice", kind:"dark", cost:20, time:7, coreReq:7, radius:2.3, dur:5.5, cap:3, color:"#bdf3ff", tag:"DARK",
    desc:"One defense cluster frozen solid in ice for 5.5 seconds — longer than Freeze, but a much smaller ring, defenses only. Core Lv 7."},
  angryRoar:{name:"Angry Roar", short:"Roar", kind:"dark", cost:28, time:10, coreReq:8, radius:3.6, dur:7, cap:2, color:"#ff6b1a", tag:"DARK",
    desc:"Troops in the ring ROAR: rage damage and speed for 7 seconds, and defenses and guards prefer to target them. Core Lv 8."},
  snowGift:{name:"Snow Gift", short:"Snow", kind:"event", cost:0, time:0, coreReq:3, radius:3.2, dur:2, dmg:230, cap:2, color:"#eaffff", tag:"EVENT",
    desc:"EVENT spell: a gift box of snow bursts for 230 damage and freezes defenses and guards for 2 seconds. Earned from daily/event rewards."},
  birthdayBoom:{name:"Birthday Boom", short:"Boom", kind:"event", cost:0, time:0, coreReq:2, radius:3.2, dmg:680, cap:2, color:"#ff4fa3", tag:"EVENT",
    desc:"EVENT spell: a giant birthday blast — 680 area damage and confetti everywhere! Earned from daily/event rewards."},
  frostmiteBag:{name:"Frostmite Bag", short:"Mites", kind:"event", cost:0, time:0, coreReq:3, radius:2.4, cap:2, color:"#7ce8ff", tag:"EVENT",
    desc:"EVENT spell: shake out 4 Frost Mites anywhere — they bite defenses and chill them slow. Earned from daily/event rewards."},
  yellowCard:{name:"Yellow Card", short:"Card", kind:"event", cost:0, time:0, coreReq:4, radius:3.6, dur:3.5, cap:2, color:"#ffd21c", tag:"EVENT",
    desc:"EVENT spell: show the defenses a yellow card — stunned and unable to shoot for 3.5 seconds. Earned from daily/event rewards."}
};
var ELIXIR_SPELLS=["bolt","heal","rage","freeze","jump","clone","totem","invis","recall","revive","heroic"];
var DARK_SPELLS=["poison","quake","haste","skeletonCall","batSwarm","overgrowth","iceBlock","angryRoar"];
var EVENT_SPELLS=["snowGift","birthdayBoom","frostmiteBag","yellowCard"];
var SPELL_ORDER=ELIXIR_SPELLS.concat(DARK_SPELLS).concat(EVENT_SPELLS);
function spellHousing(kind){var sp=SPELLS[kind];return sp?(sp.kind==="dark"?1:2):2;}
function defaultSpellLv(){var a={};SPELL_ORDER.forEach(function(k){a[k]=1;});return a;}
function spellLevelOf(kind){
  var lv=(typeof S!=="undefined"&&S&&S.spellLv)?S.spellLv[kind]:1;
  return Math.max(1,Math.min(MAXLVL,Math.floor(Number(lv)||1)));
}
function spellMul(kind){return 1+0.15*(spellLevelOf(kind)-1);}
function spellCostObj(kind){var sp=SPELLS[kind];return sp.kind==="dark"?{dark:sp.cost}:{elixir:sp.cost};}
function eventSpellOfDay(when){
  var d=when||new Date();
  var dayNum=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
  return EVENT_SPELLS[((dayNum%EVENT_SPELLS.length)+EVENT_SPELLS.length)%EVENT_SPELLS.length];
}
