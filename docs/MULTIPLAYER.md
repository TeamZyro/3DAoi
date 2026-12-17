# Aoi Kingdom — Real Multiplayer Plan (not built yet)

Current state: matchmaking, Practice League, Guild War, revenge and shields are
**simulated practice systems** and labelled as such in-game. No fake real players.

## Server architecture for real multiplayer
1. **Auth**: account login (email/Google/Telegram), JWT session, device binding.
2. **Base snapshot**: on layout save, client uploads building list; server validates
   (counts by Core level, grid bounds, no overlaps) and stores versioned snapshot.
3. **Matchmaking**: queue by Core level ±1 and trophy band; server picks a stored
   base, locks it for the attacker (30s scout, Next costs gold), returns snapshot.
4. **Battle validation / anti-cheat**: client sends deploy log (troop, tile, time,
   spell casts); server re-simulates deterministically (seeded RNG) and verifies
   destruction %, loot and stars before applying results. Reject impossible logs
   (troops not owned, deploy inside red zone, time travel).
5. **Economy**: server-authoritative gold/elixir/dark/trophies; loot taken from
   defender storages with caps; shield granted by destruction tier; revenge entry
   created for the defender; battle log stored for both sides.
6. **Ranked / leagues**: weekly trophy reset bands, league chests server-claimed.
7. **Clan wars**: clan roster, prep day base lock, 2 attacks per member, star
   tiebreak by destruction %, war loot + medals on win.
8. **Replays**: store deploy log + base snapshot + seed; replay = re-simulation.
9. **Abuse**: rate limits, report/block, name filter, snapshot sanity checks.

Suggested stack: Node/Fastify or Rust (Axum) API + Postgres + Redis matchmaking
queue, WebSocket only for clan chat/live war map; battles stay async (like CoC).
