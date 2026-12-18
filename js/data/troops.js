/* Aoi Kingdom — Troop tables (elixir/dark/super/event), super-boost helpers
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
var TROOPS={
  swordsman:{name:"Petal Swordsman", short:"Swordsman", cost:15, time:15, housing:1, hp:215, dps:47, speed:3.05, range:0.95, fav:"Any building", color:"#ff8fb8", desc:"Cheap, brave and quick with a petal blade. Train a swarm — numbers are his armor."},
  knight:{name:"Blade Knight", short:"Knight", cost:25, time:30, housing:1, hp:312, dps:48, speed:2.5, range:0.95, fav:"Any building", color:"#7cc6f5", desc:"A sword warrior who cuts through buildings fast."},
  archer:{name:"Sakura Archer", short:"Archer", cost:35, time:45, housing:1, hp:150, dps:44, speed:2.8, range:3.2, fav:"Any building", color:"#ff5f9e", desc:"Shoots arrows from far away. Keep her safe from cannons."},
  golem: {name:"Crystal Golem", short:"Golem", cost:120, time:75, housing:5, hp:1620, dps:64, speed:1.55, range:1.15, fav:"Defenses", color:"#9b5de5", desc:"A mountain-like tank. Soaks up damage and smashes defenses first."},
  dragon:{name:"Sakura Dragon", short:"Dragon", cost:160, time:90, housing:7, hp:800, dps:80, speed:2.7, range:2.3, flying:true, fav:"Any building", color:"#ff4fa3", desc:"A flying dragon! Crosses walls and rains pink fire. Cannons cannot hit it."},
  lootRunner:{name:"Loot Runner", short:"Runner", cost:20, time:15, housing:1, hp:165, dps:40, speed:4.35, range:0.9, coreReq:2, fav:"Resource buildings (x2 damage)", lootMul:2, color:"#ffd21c", desc:"Greedy and lightning-fast! He sprints past defenses to smash mines, collectors and storages for DOUBLE damage."},
  wallSapper:{name:"Wall Sapper", short:"Sapper", cost:45, time:45, housing:2, hp:155, dps:0, blast:115, wallMul:40, speed:3.95, range:1.25, coreReq:2, fav:"Walls (x40 blast)", color:"#ff8a3c", desc:"He hugs a barrel of crystal powder and runs straight at the nearest WALL, then explodes for x40 wall damage. One sapper opens a gate!"},
  giant:{name:"Crystal Giant", short:"Giant", cost:110, time:75, housing:5, hp:1950, dps:54, speed:1.85, range:1.15, coreReq:2, fav:"Defenses", color:"#19d3c5", desc:"A huge crystal-armored giant who ignores loot and marches straight at defenses. Tankier and faster than a Golem, softer fists."},
  balloon:{name:"Sky Balloon", short:"Balloon", cost:150, time:105, housing:5, hp:980, dps:118, speed:1.95, range:0.95, flying:true, coreReq:3, fav:"Defenses", deathBomb:390, color:"#f0442e", desc:"A slow festival balloon dropping heavy petal bombs on defenses. When it falls, its last bomb explodes below!"},
  wizard:{name:"Crystal Wizard", short:"Wizard", cost:140, time:90, housing:4, hp:440, dps:108, speed:2.5, range:3.4, coreReq:3, fav:"Any building (splash)", splash:1.55, color:"#7b4fd0", desc:"Hurls exploding crystal orbs that splash everything nearby — buildings and guard troops, ground or air."},
  healer:{name:"Sakura Healer", short:"Healer", cost:140, time:120, housing:5, hp:520, dps:0, heal:74, speed:2.65, range:3.8, flying:true, coreReq:3, fav:"Wounded allies", color:"#2ee6a8", desc:"A flying healer. She follows ground troops and restores their HP with a sakura beam. She deals no damage."},
  bomber:{name:"Boom Imp", short:"Bomber", cost:55, time:60, housing:2, hp:390, dps:0, blast:580, wallMul:2.6, speed:3.7, range:1.35, coreReq:3, fav:"Defenses & walls", color:"#e05a1a", desc:"A fearless imp with a huge bomb. He runs to walls and defenses, then explodes for area damage."},
  babyDragon:{name:"Baby Sakura Dragon", short:"Baby Dragon", cost:260, time:135, housing:10, hp:1320, dps:142, speed:2.95, range:2.4, flying:true, coreReq:4, fav:"Any building", color:"#ffa8c8", desc:"Small, cute and furious! When no other flying troop is near her she ENRAGES: +60% damage and faster flight."},
  rider:{name:"Sky Rider", short:"Rider", cost:125, time:105, housing:4, hp:660, dps:84, speed:3.55, range:3.15, flying:true, coreReq:4, fav:"Defenses", color:"#2a7ad8", desc:"A fast glider rider with a crystal crossbow. She hunts defenses first, but air defenses can stop her."},
  paladin:{name:"Crystal Paladin", short:"Paladin", cost:450, time:180, housing:20, hp:3450, dps:215, speed:1.95, range:1.25, coreReq:5, fav:"Any building", color:"#ffe97a", desc:"A towering knight in white-gold crystal armor. Slow, nearly unkillable, and every sword swing lands like a falling gate."},
  miner:{name:"Tunnel Miner", short:"Miner", cost:170, time:90, housing:6, hp:780, dps:96, speed:3.15, range:0.95, coreReq:5, fav:"Any building (burrows)", color:"#ffb35c", desc:"He burrows UNDER walls and defenses — untargetable while underground — then pops up and pickaxes whatever is nearest."},
  stormDragon:{name:"Storm Dragon", short:"Storm Dragon", cost:520, time:210, housing:20, hp:2420, dps:188, speed:2.45, range:3.0, flying:true, coreReq:6, fav:"Any building (chain lightning)", chain:4, color:"#5c8aff", desc:"A thunder-blue dragon whose breath CHAIN-lightnings from building to building — clustered bases get zapped all at once."},
  yeti:{name:"Frost Yeti", short:"Yeti", cost:480, time:195, housing:18, hp:2650, dps:152, speed:2.05, range:1.2, coreReq:6, fav:"Any building", color:"#bdf3ff", desc:"A gentle snow giant with a backpack of Frost Mites. Every hit he takes shakes a mite loose, and the mites chill defenses slow."},
  dragonRider:{name:"Dragon Rider", short:"Dragon Rider", cost:650, time:240, housing:25, hp:2620, dps:202, speed:2.65, range:3.2, flying:true, coreReq:7, fav:"Defenses", color:"#0da271", desc:"A knight riding a battle dragon, spearing defenses from the sky. Air defenses are her only real fear."},
  titan:{name:"Crystal Titan", short:"Titan", cost:750, time:270, housing:25, hp:4300, dps:172, speed:1.7, range:1.5, coreReq:7, fav:"Any building (damage aura)", auraDps:58, auraRadius:2.7, color:"#19f0e0", desc:"A walking crystal colossus. His storm aura constantly damages every building and guard around him — park him in the middle!"},
  rootRider:{name:"Root Rider", short:"Root Rider", cost:700, time:225, housing:20, hp:2850, dps:178, speed:2.75, range:1.2, coreReq:8, fav:"Defenses (x6 vs walls)", wallMul:6, color:"#37b58a", desc:"She rides a root beast that smashes through walls to reach defenses. On death, roots burst out: nearby defenses are rooted still and allies heal."},
  thrower:{name:"Petal Thrower", short:"Thrower", cost:620, time:210, housing:16, hp:1550, dps:195, speed:2.25, range:5.2, coreReq:8, fav:"Any building (long-range splash)", splash:1.75, color:"#ff6fae", desc:"She lobs giant exploding sakura buds from farther than most towers can reach. Splash damage, huge range, fragile up close."},
  /* ---- Dark troops (Phase 5): train in the Dark Barracks with Dark Crystal ---- */
  darkImp:{name:"Dark Imp", short:"Dark Imp", dark:true, darkCost:6, time:30, housing:1, hp:195, dps:54, speed:3.6, range:2.4, flying:true, coreReq:3, fav:"Any building", tag:"AIR SWARM", color:"#b07fe8", desc:"A mischievous flying imp with a dark crystal sling. Cheap, fast and deadly in a swarm — air defenses splash them, so spread them out."},
  hopper:{name:"Sakura Hopper", short:"Hopper", dark:true, darkCost:18, time:60, housing:3, hp:740, dps:80, speed:3.3, range:1.0, coreReq:3, fav:"Defenses (jumps walls)", tag:"WALL JUMP", color:"#ff8fd0", desc:"She rides a springy sakura frog and HOPS straight over walls to hunt defenses. Walls mean nothing to her!"},
  valkyrie:{name:"Petal Valkyrie", short:"Valkyrie", dark:true, darkCost:55, time:105, housing:5, hp:1180, dps:108, speed:2.7, range:1.05, coreReq:4, fav:"Between buildings (spin splash)", tag:"SPIN SPLASH", color:"#e05a8a", desc:"Her spinning petal axe hits EVERYTHING around her. Drop her between buildings and watch the whole cluster fall."},
  witch:{name:"Skeleton Witch", short:"Witch", dark:true, darkCost:70, time:120, housing:7, hp:440, dps:64, speed:2.4, range:3.3, coreReq:4, fav:"Any building (summons skeletons)", tag:"SUMMONS", color:"#7b4fd0", desc:"She raises skeleton warriors again and again while zapping from range. Kill her fast or the skeleton army never ends!"},
  bowler:{name:"Crystal Bowler", short:"Bowler", dark:true, darkCost:65, time:105, housing:4, hp:840, dps:98, speed:2.3, range:3.6, coreReq:5, fav:"Any building (bouncing rock)", tag:"BOUNCE x2", color:"#5c8aff", desc:"He bowls a huge crystal boulder that BOUNCES off the first building into a second one behind it. Line them up!"},
  frostGolem:{name:"Frost Golem", short:"Frost Golem", dark:true, darkCost:60, time:120, housing:8, hp:2150, dps:60, speed:1.9, range:1.1, coreReq:5, fav:"Defenses (freezes on death)", tag:"FREEZE DEATH", color:"#7ce8ff", desc:"A walking ice tank that hunts defenses. When he shatters, the frost burst FREEZES nearby defenses and guards solid."},
  lavaHound:{name:"Lava Sakura Hound", short:"Lava Hound", dark:true, darkCost:120, time:165, housing:16, hp:3650, dps:30, speed:2.2, range:1.2, flying:true, coreReq:6, fav:"Defenses (splits into pups)", tag:"AIR TANK", color:"#ff8a3c", desc:"A colossal lava hound who soaks up air defense fire while your dragons work. On death he splits into 6 lava pups!"},
  headhunter:{name:"Headhunter Aoi", short:"Headhunter", dark:true, darkCost:45, time:75, housing:4, hp:540, dps:90, speed:3.5, range:3.4, coreReq:6, fav:"Heroes & guards (poison slow)", tag:"HERO HUNTER", color:"#2ee6a8", desc:"She hunts heroes and guard troops first, and her poison darts SLOW them while the poison burns. Guard Captains beware!"},
  apprentice:{name:"Apprentice Warden", short:"Apprentice", dark:true, darkCost:80, time:135, housing:10, hp:990, dps:74, speed:2.5, range:3.2, coreReq:6, fav:"Any building (healing aura)", tag:"MINI AURA", color:"#5cf0b8", desc:"The Warden's apprentice: his sakura aura heals nearby allies while he zaps buildings from range. A walking mini-Warden."},
  druid:{name:"Grove Druid", short:"Druid", dark:true, darkCost:90, time:150, housing:9, hp:780, dps:42, heal:92, speed:2.5, range:3.6, coreReq:7, fav:"Wounded allies (then BEAR!)", tag:"HEAL → BEAR", color:"#37b58a", desc:"He heals your ground troops with grove magic — then transforms into a huge BEAR tank and mauls buildings himself!"},
  furnace:{name:"Ember Furnace", short:"Furnace", dark:true, darkCost:85, time:150, housing:10, hp:1550, dps:36, speed:1.5, range:1.2, coreReq:7, fav:"Any building (spawns fire mites)", tag:"FIRE MITES", color:"#e05a1a", desc:"A walking ember furnace that keeps spitting out fire mites. Park him behind a tank and the mite stream never stops."},
  ruinWitch:{name:"Ruin Witch", short:"Ruin Witch", dark:true, darkCost:160, time:195, housing:11, hp:920, dps:124, speed:2.2, range:3.5, coreReq:8, fav:"Any building (ruin skeletons + splash)", tag:"RUIN SUMMON", color:"#9b5de5", desc:"An ancient ruin witch: heavy splash bolts plus a guard of ruin skeletons she summons again and again. Endgame terror."},
  /* ---- Super troops (Phase 5): boost a type with Dark Crystal, max 2 at once ---- */
  superSwordsman:{name:"Super Swordsman", short:"S.Swordsman", super:true, base:"swordsman", boostCost:90, cost:60, time:45, housing:3, hp:620, dps:118, speed:3.25, range:0.95, coreReq:4, fav:"Any building (rage on deploy)", tag:"RAGE DEPLOY", color:"#ff5f9e", desc:"Boosted Petal Swordsman: deploys in a RAGE — faster and harder-hitting for the first seconds."},
  superArcher:{name:"Super Archer", short:"S.Archer", super:true, base:"archer", boostCost:110, cost:90, time:60, housing:4, hp:420, dps:112, speed:2.8, range:4.6, coreReq:4, fav:"Any building (piercing arrows)", tag:"PIERCE", color:"#ff8fd0", desc:"Boosted Sakura Archer with huge range: her arrows PIERCE through the first building into the one behind it."},
  superGiant:{name:"Super Giant", short:"S.Giant", super:true, base:"giant", boostCost:140, cost:260, time:120, housing:10, hp:3600, dps:96, speed:1.9, range:1.15, coreReq:4, fav:"Defenses (wall punch x6)", tag:"WALL PUNCH", color:"#19d3c5", desc:"Boosted Crystal Giant whose crystal fist PUNCHES through walls (x6 wall damage) on his way to the defenses."},
  sneakyRunner:{name:"Sneaky Loot Runner", short:"Sneaky", super:true, base:"lootRunner", boostCost:100, cost:70, time:45, housing:3, hp:430, dps:88, speed:4.5, range:0.9, coreReq:4, fav:"Resource buildings (invisible 5s)", tag:"INVISIBLE 5s", color:"#ffd21c", desc:"Boosted Loot Runner: INVISIBLE for 5 seconds after deploying — defenses cannot target him while he empties your storages (x2 loot damage).", lootMul:2},
  superSapper:{name:"Super Sapper", short:"S.Sapper", super:true, base:"wallSapper", boostCost:120, cost:130, time:75, housing:5, hp:520, dps:0, blast:420, wallMul:40, speed:3.95, range:1.25, coreReq:4, fav:"Walls (survives first blast!)", tag:"BLAST x2", color:"#ff8a3c", desc:"Boosted Wall Sapper with a bigger barrel — and he SURVIVES his first explosion to blow up a second wall!"},
  superWitch:{name:"Super Witch", short:"S.Witch", super:true, base:"witch", dark:true, boostCost:180, darkCost:150, time:165, housing:14, hp:950, dps:96, speed:2.4, range:3.3, coreReq:6, fav:"Any building (BIG skeleton)", tag:"BIG SKELETON", color:"#7b4fd0", desc:"Boosted Skeleton Witch who summons one BIG skeleton tank again and again instead of little ones."},
  rocketBalloon:{name:"Rocket Balloon", short:"Rocket", super:true, base:"balloon", boostCost:150, cost:340, time:135, housing:10, hp:1500, dps:170, speed:2.1, range:0.95, flying:true, coreReq:5, fav:"Defenses (speed burst + death bomb)", tag:"SPEED BURST", color:"#f0442e", desc:"Boosted Sky Balloon with rockets: a huge SPEED BURST on deploy, heavier bombs and a bigger death bomb.", deathBomb:650},
  iceHound:{name:"Ice Hound", short:"Ice Hound", super:true, base:"lavaHound", dark:true, boostCost:220, darkCost:240, time:195, housing:22, hp:4700, dps:44, speed:2.2, range:1.2, flying:true, coreReq:7, fav:"Defenses (freeze + pups on death)", tag:"FREEZE DEATH", color:"#7ce8ff", desc:"Boosted Lava Hound frozen solid: even tankier, and on death he FREEZES everything below and splits into ice pups."},
  superWizard:{name:"Super Wizard", short:"S.Wizard", super:true, base:"wizard", boostCost:160, cost:320, time:135, housing:9, hp:820, dps:165, speed:2.5, range:3.4, coreReq:5, fav:"Any building (chain splash)", tag:"CHAIN SPLASH", color:"#9b5de5", desc:"Boosted Crystal Wizard: his orbs splash AND chain-lightning to nearby buildings.", splash:1.7, chain:3},
  superDragon:{name:"Super Dragon", short:"S.Dragon", super:true, base:"dragon", boostCost:200, cost:420, time:165, housing:16, hp:1900, dps:175, speed:2.7, range:2.3, flying:true, coreReq:5, fav:"Any building (splash breath)", tag:"SPLASH BREATH", color:"#ff4fa3", desc:"Boosted Sakura Dragon whose fire breath SPLASHES over whole building clusters.", splash:1.85},
  infernoDragon:{name:"Inferno Dragon", short:"Inferno Drg", super:true, base:"dragon", boostCost:240, cost:480, time:180, housing:16, hp:1600, dps:120, speed:2.65, range:2.6, flying:true, coreReq:7, fav:"Any building (ramping beam)", tag:"RAMP BEAM", color:"#ff6b1a", desc:"Boosted Sakura Dragon with an inferno beam: the longer it stays on one target, the more damage it deals (up to x3)."},
  superMiner:{name:"Super Miner", short:"S.Miner", super:true, base:"miner", boostCost:170, cost:360, time:135, housing:12, hp:1400, dps:150, speed:3.3, range:0.95, coreReq:6, fav:"Any building (invisible bursts)", tag:"INVIS BURSTS", color:"#ffb35c", desc:"Boosted Tunnel Miner who also turns INVISIBLE in bursts above ground — defenses keep losing him."},
  superYeti:{name:"Super Yeti", short:"S.Yeti", super:true, base:"yeti", boostCost:210, cost:520, time:195, housing:24, hp:3800, dps:205, speed:2.05, range:1.2, coreReq:7, fav:"Any building (double frost mites)", tag:"MORE MITES", color:"#bdf3ff", desc:"Boosted Frost Yeti carrying a whole mite family: every hit shakes loose TWO Frost Mites, and four more on death."},
  superImp:{name:"Super Imp", short:"S.Imp", super:true, base:"darkImp", dark:true, boostCost:130, darkCost:40, time:60, housing:4, hp:520, dps:105, speed:3.6, range:4.4, flying:true, coreReq:4, fav:"Any building (long-range first shot x3)", tag:"FIRST SHOT x3", color:"#b07fe8", desc:"Boosted Dark Imp: his FIRST shot is a long-range dark crystal snipe for TRIPLE damage."},
  superHopper:{name:"Super Hopper", short:"S.Hopper", super:true, base:"hopper", dark:true, boostCost:140, darkCost:60, time:90, housing:7, hp:1500, dps:140, speed:3.4, range:1.0, coreReq:4, fav:"Defenses (heals on wall jump)", tag:"HEAL JUMP", color:"#ff8fd0", desc:"Boosted Sakura Hopper: every wall she jumps HEALS her. The deeper she hops, the longer she lives."},
  /* ---- Event troops (Phase 9): one featured per day, trainable only when featured ---- */
  snowGolem:{name:"Snow Golem", short:"Snow Golem", event:true, cost:180, time:120, housing:8, hp:2300, dps:82, speed:1.85, range:1.15, coreReq:3, fav:"Defenses (freezes on death)", tag:"EVENT · FREEZE", color:"#bdf3ff", desc:"EVENT troop: a jolly snow golem tank. When he melts, the frost burst FREEZES nearby defenses and guards. Trainable only on his featured day!"},
  pumpkinImp:{name:"Pumpkin Imp", short:"Pumpkin", event:true, cost:70, time:60, housing:2, hp:460, dps:86, speed:3.5, range:1.0, coreReq:2, fav:"Any building (splash)", tag:"EVENT · SPLASH", splash:1.35, color:"#ff8a3c", desc:"EVENT troop: a mischievous pumpkin imp whose head-butts splash everything around him. Trainable only on his featured day!"},
  birthdayKnight:{name:"Birthday Knight", short:"Bday Knight", event:true, cost:150, time:90, housing:4, hp:980, dps:118, speed:2.75, range:1.0, coreReq:2, fav:"Any building (rage on deploy)", tag:"EVENT · PARTY RAGE", color:"#ff8fd0", desc:"EVENT troop: he arrives with cake and PARTY RAGE — faster and harder-hitting for the first seconds. Trainable only on his featured day!"},
  royalGhost:{name:"Royal Ghost Aoi", short:"Ghost Aoi", event:true, cost:220, time:120, housing:6, hp:720, dps:112, speed:3.1, range:3.3, flying:true, coreReq:4, fav:"Any building (invisible 4s)", tag:"EVENT · GHOST", color:"#d9c6ff", desc:"EVENT troop: the flying Royal Ghost Aoi — INVISIBLE for 4 seconds after deploying, defenses cannot target her. Trainable only on her featured day!"},
  partyWizard:{name:"Party Wizard", short:"Party Wiz", event:true, cost:200, time:105, housing:5, hp:560, dps:118, speed:2.55, range:3.4, coreReq:3, fav:"Any building (chain splash)", tag:"EVENT · CHAIN", splash:1.5, chain:3, color:"#ff4fa3", desc:"EVENT troop: his party poppers splash AND chain to nearby buildings. Trainable only on his featured day!"},
  iceArcher:{name:"Ice Archer", short:"Ice Archer", event:true, cost:110, time:75, housing:3, hp:430, dps:96, speed:2.9, range:3.9, coreReq:3, fav:"Any building (long range)", tag:"EVENT · FROST ARROWS", color:"#7ce8ff", desc:"EVENT troop: frost arrows from very long range. Trainable only on her featured day!"},
  /* ---- Summoned helpers (not trainable) ---- */
  skeleton:{name:"Skeleton", short:"Skeleton", cost:0, time:0, housing:0, hp:265, dps:46, speed:3.05, range:0.9, fav:"Any building", color:"#e8e2d4", desc:"A skeleton warrior raised by the Skeleton Witch."},
  ruinSkeleton:{name:"Ruin Skeleton", short:"Ruin Skel", cost:0, time:0, housing:0, hp:460, dps:74, speed:2.9, range:0.95, fav:"Any building", color:"#c9b8ff", desc:"An armored ruin skeleton raised by the Ruin Witch."},
  bigSkeleton:{name:"Big Skeleton", short:"Big Skel", cost:0, time:0, housing:0, hp:1250, dps:98, speed:2.6, range:1.05, fav:"Any building", color:"#d9c6ff", desc:"The Super Witch's giant skeleton tank."},
  lavaPup:{name:"Lava Pup", short:"Pup", cost:0, time:0, housing:0, hp:230, dps:40, speed:3.4, range:1.6, flying:true, fav:"Any building", color:"#ffb35c", desc:"A baby lava hound spat out when the Lava Sakura Hound falls."},
  fireMite:{name:"Fire Mite", short:"Fire Mite", cost:0, time:0, housing:0, hp:310, dps:56, speed:3.8, range:0.9, fav:"Any building (explodes on death)", color:"#ff8a3c", desc:"An ember sprite from the Furnace. Explodes in a small fireball when it dies."},
  golemite:{name:"Golemite", short:"Golemite", cost:0, time:0, housing:0, hp:540, dps:44, speed:2.2, range:0.95, fav:"Defenses", color:"#9b5de5", desc:"A baby crystal golem that splits out when the Crystal Golem falls."},
  frostMite:{name:"Frost Mite", short:"Mite", cost:0, time:0, housing:0, hp:270, dps:40, speed:3.6, range:0.9, fav:"Defenses (chills them)", color:"#7ce8ff", desc:"A tiny ice sprite shaken loose from the Frost Yeti. Bites defenses and chills them slow."},
  bat:{name:"Crystal Bat", short:"Bat", cost:0, time:0, housing:0, hp:185, dps:44, speed:3.85, range:0.9, flying:true, fav:"Any building", color:"#7b4fd0", desc:"A crystal bat called by the Bat Swarm dark spell. Fast, fragile, and deadly in a flock."},
  totemStone:{name:"Totem Stone", short:"Totem", cost:0, time:0, housing:0, hp:2600, dps:0, speed:0, range:0.9, fav:"Taunts defenses", color:"#ffb35c", desc:"A carved stone totem dropped by spell. It does not move or attack — defenses and guards shoot IT instead of your troops until it falls."},
  king:{name:"Crystal King", short:"King", cost:0, time:0, housing:0, hp:3400, dps:132, speed:2.15, range:1.25, fav:"Any building", color:"#ffb35c", desc:"A mountain of a king with a crystal greatsword. Tanky melee hero."},
  prince:{name:"Dark Imp Prince", short:"Prince", cost:0, time:0, housing:0, hp:1450, dps:96, speed:2.9, range:3.6, flying:true, fav:"Any building", color:"#b07fe8", desc:"A flying dark prince whose Dark Orb chills defenses slow."},
  champion:{name:"Sakura Champion", short:"Champion", cost:0, time:0, housing:0, hp:1900, dps:150, speed:3.0, range:3.2, fav:"Defenses (jumps walls)", color:"#ff8fb8", desc:"She leaps walls and spears defenses from range."},
  duke:{name:"Storm Dragon Duke", short:"Duke", cost:0, time:0, housing:0, hp:2800, dps:165, speed:2.55, range:2.7, flying:true, splash:1.7, fav:"Any building (splash breath)", color:"#5c8aff", desc:"A royal storm dragon whose breath splashes whole clusters."},
  crystalPup:{name:"Crystal Pup", short:"Pup", cost:0, time:0, housing:0, hp:900, dps:70, speed:3.6, range:0.95, fav:"Hero's target (jumps walls)", color:"#7cc6f5", desc:"A crystal puppy who hops walls beside his hero."},
  stormOwl:{name:"Storm Owl", short:"Owl", cost:0, time:0, housing:0, hp:650, dps:85, speed:3.2, range:3.4, flying:true, fav:"Hero's target", color:"#5c8aff", desc:"A storm owl zapping from the sky."},
  mightyBoar:{name:"Mighty Boar", short:"Boar", cost:0, time:0, housing:0, hp:1500, dps:80, speed:2.7, range:1.0, wallMul:8, fav:"Walls & defenses (charge)", color:"#c98a5c", desc:"Charges walls for x8 damage."},
  sakuraUnicorn:{name:"Sakura Unicorn", short:"Unicorn", cost:0, time:0, housing:0, hp:800, dps:20, heal:55, speed:3.1, range:2.6, fav:"Heals its hero", color:"#ffc2da", desc:"Heals its hero with sakura magic."},
  frostFox:{name:"Frost Fox", short:"Frost Fox", cost:0, time:0, housing:0, hp:750, dps:55, speed:3.5, range:1.0, fav:"Hero's target (slow aura)", color:"#7ce8ff", desc:"Its frost aura slows nearby defenses and guards."},
  tunnelMole:{name:"Tunnel Mole", short:"Mole", cost:0, time:0, housing:0, hp:850, dps:65, speed:3.0, range:0.95, fav:"Hero's target (burrows + stuns)", color:"#8a5a33", desc:"Burrows underground and pops up stunning defenses."},
  poisonLizard:{name:"Poison Lizard", short:"Lizard", cost:0, time:0, housing:0, hp:700, dps:60, speed:3.2, range:3.0, fav:"Hero's target (poison)", color:"#2ee6a8", desc:"Spits poison that burns and slows guards."},
  phoenixPet:{name:"Phoenix Pet", short:"Phoenix", cost:0, time:0, housing:0, hp:900, dps:95, speed:3.1, range:2.6, flying:true, splash:1.3, fav:"Hero's target (revives hero once)", color:"#ff8a3c", desc:"If its hero falls, the Phoenix revives them once."},
  spiritFox:{name:"Spirit Fox", short:"Spirit Fox", cost:0, time:0, housing:0, hp:700, dps:60, speed:3.6, range:1.0, fav:"Hero's target (hides hero)", color:"#d9c6ff", desc:"Periodically turns its hero invisible."},
  angryJelly:{name:"Angry Jelly", short:"Jelly", cost:0, time:0, housing:0, hp:1000, dps:75, speed:3.0, range:1.0, fav:"Defenses (hero targets defenses)", color:"#ff6b1a", desc:"Its anger makes its hero hunt defenses first."},
  sneezyDragon:{name:"Sneezy Dragon", short:"Sneezy", cost:0, time:0, housing:0, hp:1100, dps:110, speed:2.8, range:2.4, flying:true, splash:1.6, fav:"Hero's target (splash sneeze)", color:"#ffa8c8", desc:"Every sneeze is a splash of pink fire."},
  greedyRaven:{name:"Greedy Raven", short:"Raven", cost:0, time:0, housing:0, hp:650, dps:70, speed:3.4, range:3.2, flying:true, lootMul:1.12, fav:"Loot (bonus loot)", color:"#33334d", desc:"Steals extra loot: +12% raid loot while it flies."}
};
var ELIXIR_ORDER=["swordsman","knight","archer","golem","dragon","lootRunner","wallSapper","giant",
  "balloon","wizard","healer","bomber","babyDragon","rider","paladin","miner","stormDragon",
  "yeti","dragonRider","titan","rootRider","thrower"];
var DARK_ORDER=["darkImp","hopper","valkyrie","witch","bowler","frostGolem","lavaHound",
  "headhunter","apprentice","druid","furnace","ruinWitch"];
var SUPER_ORDER=["superSwordsman","superArcher","superGiant","sneakyRunner","superSapper",
  "superWitch","rocketBalloon","iceHound","superWizard","superDragon","infernoDragon",
  "superMiner","superYeti","superImp","superHopper"];
var SUPER_BOOST_DAYS=3, SUPER_BOOST_MAX=2;
var EVENT_TROOP_ORDER=["snowGolem","pumpkinImp","birthdayKnight","royalGhost","partyWizard","iceArcher"];
var TROOP_ORDER=ELIXIR_ORDER.concat(DARK_ORDER).concat(SUPER_ORDER).concat(EVENT_TROOP_ORDER);
function defaultArmy(starter){var a={};TROOP_ORDER.forEach(function(k){a[k]=0;});
  if(starter!==false){a.knight=3;a.archer=3;}
  return a;}
function defaultTroopLv(){var a={};ELIXIR_ORDER.concat(DARK_ORDER).concat(EVENT_TROOP_ORDER).forEach(function(k){a[k]=1;});
  ["frostMite","skeleton","ruinSkeleton","bigSkeleton","lavaPup","fireMite","golemite","bat","totemStone"].forEach(function(k){a[k]=1;});
  return a;}
function isDarkKind(kind){return !!(TROOPS[kind]&&TROOPS[kind].dark);}
function isSuperKind(kind){return !!(TROOPS[kind]&&TROOPS[kind].super);}
function troopTrainCost(kind){var t=TROOPS[kind];return t.dark?{dark:t.darkCost||0}:{elixir:t.cost||0};}
/* ---- Super Troop boosts: pay Dark Crystal, max 2 active, 3 days each ---- */
function pruneSuperBoosts(){
  if(!S)return;
  if(!S.superBoosts||typeof S.superBoosts!=="object")S.superBoosts={};
  var now=Date.now();
  Object.keys(S.superBoosts).forEach(function(k){
    if(!isSuperKind(k)||!(Number(S.superBoosts[k])>now))delete S.superBoosts[k];
  });
}
function superBoostLeftMs(kind){
  pruneSuperBoosts();
  return Math.max(0,(S.superBoosts[kind]||0)-Date.now());
}
function superBoostActive(kind){return superBoostLeftMs(kind)>0;}
function activeSuperBoosts(){pruneSuperBoosts();return Object.keys(S.superBoosts);}
function fmtBoostLeft(ms){
  if(ms<=0)return "expired";
  var mins=Math.ceil(ms/60000), d=Math.floor(mins/1440), h=Math.floor((mins%1440)/60), m=mins%60;
  if(d>0)return d+"d "+h+"h left";
  if(h>0)return h+"h "+m+"m left";
  return m+"m left";
}
function buySuperBoost(kind){
  var t=TROOPS[kind];
  if(!t||!t.super)return false;
  pruneSuperBoosts();
  if((t.coreReq||1)>coreLevel()){
    flashToast("🔒 "+t.name+" boost requires Core Lv "+t.coreReq+"!");SFX.error();return false;}
  var extending=superBoostActive(kind);
  if(!extending&&activeSuperBoosts().length>=SUPER_BOOST_MAX){
    flashToast("⚠ Max "+SUPER_BOOST_MAX+" Super Troop boosts at once! Active: "+
      activeSuperBoosts().map(function(k){return TROOPS[k].name+" ("+fmtBoostLeft(superBoostLeftMs(k))+")";}).join(", ")+
      " — wait for one to expire.");SFX.error();return false;}
  var cost={dark:t.boostCost||100};
  if(!canAfford(cost)){flashToast(missingMsg(cost));SFX.error();return false;}
  pay(cost);
  var base=extending?S.superBoosts[kind]:Date.now();
  S.superBoosts[kind]=base+SUPER_BOOST_DAYS*24*3600*1000;
  S.stats.boostsBought=(S.stats.boostsBought||0)+1;
  SFX.win();confetti();refreshHUD();saveGame();
  flashToast("⭐ "+t.name+" boosted for "+SUPER_BOOST_DAYS+" days ("+fmtBoostLeft(superBoostLeftMs(kind))+
    ")! Train it in ARMY"+(t.dark?" (Dark Barracks)":"")+".");
  if(typeof sheetMode!=="undefined"&&sheetMode==="army")renderArmy();
  return true;
}
function isResourceBuilding(type){
  return ["goldMine","elixirCol","goldStore","elixirStore","darkDrill","darkVault","crystalVault"].indexOf(type)>=0;
}
function isDefenseHunter(kind){
  return ["golem","giant","rider","ram","balloon","dragonRider","rootRider","frostMite",
    "hopper","frostGolem","lavaHound","golemite","superGiant","rocketBalloon","iceHound","superHopper",
    "champion","mightyBoar","snowGolem"].indexOf(kind)>=0;
}
function isWallJumper(kind){return ["hopper","superHopper","champion","crystalPup"].indexOf(kind)>=0;}
var HERO={name:"Aoi Knight Queen", short:"Queen", hp:2100, dps:118, speed:2.35, range:1.35};
var WARDEN={name:"Sakura Warden", short:"Warden", hp:1500, dps:60, speed:2.5, range:3.1, auraHeal:26, auraRadius:3.6};
var RAM={name:"Crystal Ram", short:"Ram", hp:3000, dps:92, speed:1.28, range:1.55, wallMul:3.2, cost:450, time:300, coreReq:4};
