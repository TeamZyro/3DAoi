/* Aoi Kingdom — Leagues + enemy raid levels
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
var LEAGUES=[
  {name:"Bronze League", short:"Bronze", min:0, color:"#d9a441", lootMul:1, chest:{gems:10,gold:300,elixir:300}},
  {name:"Silver League", short:"Silver", min:200, color:"#dfe6f2", lootMul:1.06, chest:{gems:18,gold:600,elixir:600}},
  {name:"Gold League", short:"Gold", min:400, color:"#ffd21c", lootMul:1.12, chest:{gems:28,gold:1000,elixir:1000}},
  {name:"Crystal League", short:"Crystal", min:650, color:"#19d3c5", lootMul:1.18, chest:{gems:42,gold:1600,elixir:1600}},
  {name:"Sakura League", short:"Sakura", min:900, color:"#ff8fd0", lootMul:1.25, chest:{gems:60,gold:2400,elixir:2400}},
  {name:"Legend League", short:"Legend", min:1250, color:"#c39aff", lootMul:1.33, chest:{gems:90,gold:3600,elixir:3600}}
];
function leagueIndex(trophies){var idx=0;LEAGUES.forEach(function(l,i){if((trophies||0)>=l.min)idx=i;});return idx;}
function leagueFor(trophies){return LEAGUES[leagueIndex(trophies)];}
var ENEMIES=[
  {name:"Pip's Walled Village", diff:"EASY", color:"#2ee6a8", lootGold:1250, lootElixir:1250, lootDark:45, hpMul:1.14, defLvl:1, wallLvl:1, defenses:6, coreLvl:2, trophies:18,
   defList:["tower","cannon","tower","cannon","mortar","skyCannon"],
   traps:5, skyMines:0, vaults:0, guards:5, captain:false,
   blurb:"A full walled village with 6 defenses and guard troops, but low levels. Your starter army can win — but grouped troops will take real losses now!"},
  {name:"Coral Fortress", diff:"MEDIUM", color:"#ffc21c", lootGold:2300, lootElixir:2300, lootDark:95, hpMul:1.42, defLvl:3, wallLvl:2, defenses:12, coreLvl:3, trophies:26,
   defList:["thunder","frostTower","windFan","hiddenSpike","petalTower","mortar","skyCannon","boomTower","twinArcher","ricochet","spikyTower","flameSpitter"],
   traps:9, skyMines:1, vaults:1, guards:6, captain:false,
   blurb:"Thick walls, Frost + Petal Towers, a Wind Fan shoving your flyers back, a Hidden Crystal Spike, a Twin Archer Tower splitting its arrows, a Ricochet Cannon bouncing shots through your group, a Spiky Tower erupting under swarms and a Flame Spitter cone. Grouped troops will melt — bring a mixed army and a spell!"},
  {name:"Violet Sky Citadel", diff:"HARD", color:"#ff6b6b", lootGold:3900, lootElixir:3900, lootDark:170, hpMul:1.95, defLvl:5, wallLvl:3, defenses:14, coreLvl:5, trophies:38,
   defList:["inferno","frostTower","twinArcher","crossbow","multiGear","skyCannon","ricochet","flameSpitter","thunder","petalScatter","stormWizard","revengeTower","firecracker","spellTotem"],
   traps:12, skyMines:3, vaults:1, guards:8, captain:true,
   blurb:"A sky fortress: an Inferno Crystal that melts tanks, Twin Archers, a Multi-Gear Tower, Ricochet bounces, a Flame Spitter cone, Storm Wizard chain-splash, a Revenge Tower fed by past raids, Firecracker rocket volleys, a crafted defense and a Guard Captain. Full army + Queen + Warden + Guild + Ram + spells, or do not bother!"}
];

