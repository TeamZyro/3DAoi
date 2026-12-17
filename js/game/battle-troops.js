/* Aoi Kingdom — Troop battle mechanics helpers
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ---------- Phase 4 troop mechanics helpers ---------- */
function splashDamageAt(cx,cz,radius,dmg,primary){
  enemyBuildings.slice().forEach(function(b){
    if(b.dead||TYPES[b.type].deco||TYPES[b.type].trap)return;
    var c=buildingCenter(b),bt=TYPES[b.type];
    var dx=Math.max(Math.abs(c.x-cx)-bt.w/2,0),dz=Math.max(Math.abs(c.z-cz)-bt.h/2,0);
    if(Math.hypot(dx,dz)<=radius)damageBuilding(b,b===primary?dmg:dmg*0.62);
  });
  if(battle)(battle.guards||[]).slice().forEach(function(g){
    if(!g.dead&&Math.hypot(g.x-cx,g.z-cz)<=radius+0.3)damageTroop(g,dmg*0.8);
  });
}
function chainLightningHit(tr,target,dmg,chainN){
  var hit=[target],from={x:tr.x,z:tr.z,y:(tr.flyY||0)+0.6},cur=target,curDmg=dmg;
  for(var i=0;i<chainN&&cur;i++){
    var c=buildingCenter(cur);
    makeBeam(new THREE.Vector3(from.x,from.y,from.z),new THREE.Vector3(c.x,1.5,c.z),0x7cc6f5);
    burst(c.x,1.4,c.z,0xbdf3ff,12,2.4,3);
    damageBuilding(cur,curDmg);
    from={x:c.x,z:c.z,y:1.5};
    var next=null,nextD=4.4;
    enemyBuildings.forEach(function(b){
      if(b.dead||hit.indexOf(b)>=0||b.type==="wall"||TYPES[b.type].deco||TYPES[b.type].trap)return;
      var bc=buildingCenter(b),d=Math.hypot(bc.x-c.x,bc.z-c.z);
      if(d<nextD){nextD=d;next=b;}
    });
    if(next)hit.push(next);
    cur=next;curDmg*=0.62;
  }
  return hit.length;
}
function spawnFrostMite(x,z){
  if(!battle||battle.over)return false;
  var alive=battle.troops.filter(function(o){return !o.dead&&o.kind==="frostMite";}).length;
  if(alive>=6)return false;
  var ok=deployTroop("frostMite",x+(Math.random()-0.5)*1.6,z+(Math.random()-0.5)*1.6,true,{free:true});
  if(ok){burst(x,0.8,z,0xbdf3ff,12,1.8,2.6);shockRing(x,z,0x7ce8ff,1.4);}
  return ok;
}
function spawnHelper(kind,x,z,cap){
  if(!battle||battle.over)return false;
  var alive=battle.troops.filter(function(o){return !o.dead&&o.kind===kind;}).length;
  if(alive>=(cap||10))return false;
  var ok=deployTroop(kind,x+(Math.random()-0.5)*1.7,z+(Math.random()-0.5)*1.7,true,{free:true});
  if(ok){burst(x,0.8,z,TROOPS[kind]&&TROOPS[kind].color?parseInt(TROOPS[kind].color.slice(1),16):0xffffff,10,1.7,2.5);
    shockRing(x,z,0xd9c6ff,1.3);}
  return ok;
}
function freezeAreaAt(x,z,radius,dur,label){
  burst(x,1.1,z,0xbdf3ff,34,3.4,4);
  shockRing(x,z,0x7ce8ff,radius);
  flashAt(x,1.3,z,0xeaffff,5.6,0.35);
  showFloatText(x,3.1,z,label||"FROZEN!","#bdf3ff",24);
  SFX.freezeSfx&&SFX.freezeSfx();
  enemyBuildings.forEach(function(b){
    if(b.dead||!defStats(b))return;
    var c=buildingCenter(b);
    if(Math.hypot(c.x-x,c.z-z)<=radius){
      b.frozenT=Math.max(b.frozenT||0,dur);
      burst(c.x,1.8,c.z,0xbdf3ff,10,1.7,2.4);
    }
  });
  if(battle)(battle.guards||[]).forEach(function(g){
    if(!g.dead&&Math.hypot(g.x-x,g.z-z)<=radius)g.frozenT=Math.max(g.frozenT||0,dur);
  });
}
function troopDeathEffects(tr){
  if(!battle||tr.side==="guard"||!TROOPS[tr.kind]||tr.isClone)return;
  var st=troopStats(tr.kind);
  if(tr.kind==="balloon"&&st.deathBomb){
    burst(tr.x,1.2,tr.z,0xff8a3c,36,3.8,4.6);
    burst(tr.x,0.8,tr.z,0xffd21c,20,3,3.6);
    dustBurst(tr.x,tr.z,16,true);
    shockRing(tr.x,tr.z,0xff8a3c,2.6);
    flashAt(tr.x,1.2,tr.z,0xffffff,5.4,0.32);
    scorchDecal(tr.x,tr.z,1.9);
    showFloatText(tr.x,3.2,tr.z,"DEATH BOMB!","#ffb35c",24);
    shake=Math.max(shake,0.45);SFX.boom();
    splashDamageAt(tr.x,tr.z,2.15,st.deathBomb,null);
  }
  if(tr.kind==="yeti"){spawnFrostMite(tr.x,tr.z);spawnFrostMite(tr.x,tr.z);}
  if(tr.kind==="superYeti"){for(var syi=0;syi<4;syi++)spawnFrostMite(tr.x,tr.z);
    showFloatText(tr.x,3,tr.z,"MITE FAMILY!","#bdf3ff",22);}
  if(tr.kind==="golem"){
    spawnHelper("golemite",tr.x-0.8,tr.z,8);spawnHelper("golemite",tr.x+0.8,tr.z,8);
    showFloatText(tr.x,3.1,tr.z,"GOLEMITES!","#d9b8ff",23);
    burst(tr.x,1,tr.z,0x9b5de5,24,2.8,3.4);shockRing(tr.x,tr.z,0x9b5de5,2.2);SFX.deployGolem();
  }
  if(tr.kind==="lavaHound"||tr.kind==="iceHound"){
    if(tr.kind==="iceHound")freezeAreaAt(tr.x,tr.z,3.6,2.6,"ICE HOUND FREEZE!");
    for(var lpi=0;lpi<6;lpi++){
      var lpa=lpi/6*Math.PI*2;
      spawnHelper("lavaPup",tr.x+Math.cos(lpa)*1.2,tr.z+Math.sin(lpa)*1.2,18);
    }
    showFloatText(tr.x,6.3,tr.z,tr.kind==="iceHound"?"ICE PUPS!":"LAVA PUPS!","#ffb35c",24);
    burst(tr.x,3.4,tr.z,0xff8a3c,30,3.4,3.6);SFX.boom();
  }
  if(tr.kind==="frostGolem")freezeAreaAt(tr.x,tr.z,3.2,2.3,"FROST SHATTER!");
  if(tr.kind==="snowGolem")freezeAreaAt(tr.x,tr.z,3.8,2.8,"SNOW GOLEM MELT FREEZE!");
  if(tr.kind==="fireMite"){
    burst(tr.x,0.7,tr.z,0xff8a3c,16,2.6,3.2);shockRing(tr.x,tr.z,0xff8a3c,1.6);
    splashDamageAt(tr.x,tr.z,1.5,150,null);SFX.boom();
  }
  if(tr.kind==="rootRider"){
    burst(tr.x,0.8,tr.z,0x37b58a,30,3,3.6);
    shockRing(tr.x,tr.z,0x2ee6a8,3.6);
    showFloatText(tr.x,3,tr.z,"ROOTS!","#5cf0b8",25);
    SFX.healSfx();
    enemyBuildings.forEach(function(b){
      if(b.dead||!defStats(b))return;
      var c=buildingCenter(b);
      if(Math.hypot(c.x-tr.x,c.z-tr.z)<=3.6){
        b.frozenT=Math.max(b.frozenT||0,2.6);
        burst(c.x,1.2,c.z,0x37b58a,10,1.8,2.6);
      }
    });
    battle.troops.forEach(function(o){
      if(o!==tr&&!o.dead&&Math.hypot(o.x-tr.x,o.z-tr.z)<=3.6){
        o.hp=Math.min(o.maxHp,o.hp+320);
        burst(o.x,1.2+(o.flyY||0),o.z,0x5cf0b8,7,1.4,2.4);
      }
    });
  }
}
function explodeBomber(tr){
  if(!tr||tr.dead||tr.exploded)return;
  tr.exploded=true;
  var st=troopStats(tr.kind), radius=tr.kind==="wallSapper"?1.65:tr.kind==="superSapper"?2.0:2.05;
  burst(tr.x,0.9,tr.z,0xff8a3c,34,3.8,4.6);
  burst(tr.x,0.7,tr.z,0xffd21c,20,3,3.6);
  dustBurst(tr.x,tr.z,16,true);
  shockRing(tr.x,tr.z,0xff8a3c,radius+0.45);
  shockRing(tr.x,tr.z,0xffd21c,1.45);
  flashAt(tr.x,1.1,tr.z,0xffffff,5.2,0.32);
  scorchDecal(tr.x,tr.z,1.75);
  showFloatText(tr.x,2.5,tr.z,tr.kind==="superSapper"&&!tr.survivedBlast?"SURVIVED!":tr.kind==="wallSapper"||tr.kind==="superSapper"?"WALL DOWN!":"BOOM!","#ffb35c",27);
  shake=Math.max(shake,0.48);SFX.boom();SFX.collapse();
  enemyBuildings.slice().forEach(function(b){
    if(b.dead||TYPES[b.type].deco||TYPES[b.type].trap)return;
    var c=buildingCenter(b), bt=TYPES[b.type];
    var dx=Math.max(Math.abs(c.x-tr.x)-bt.w/2,0);
    var dz=Math.max(Math.abs(c.z-tr.z)-bt.h/2,0);
    if(Math.hypot(dx,dz)<=radius){
      var dmg=st.blast*(b.type==="wall"?st.wallMul:1)*(tr.dmgMul||1);
      if(b!==tr.target)dmg*=0.72;
      damageBuilding(b,dmg);
    }
  });
  if(battle)(battle.guards||[]).slice().forEach(function(g){
    if(!g.dead&&Math.hypot(g.x-tr.x,g.z-tr.z)<=radius+0.3)
      damageTroop(g,st.blast*0.85);
  });
  if(tr.kind==="superSapper"&&!tr.survivedBlast){
    tr.survivedBlast=true;tr.exploded=false;
    tr.hp=Math.max(1,Math.round(tr.maxHp*0.4));
    tr.target=null;tr.retarget=0;tr.cool=0.55;
    burst(tr.x,1.1,tr.z,0xffe97a,18,2.4,3.4);
    flashToast("💥 Super Sapper survived his first blast — one more wall!");
    return;
  }
  tr.hp=0;tr.dead=true;tr.bar.visible=false;
  if(tr.mesh)tr.mesh.visible=false;
}
function autoSelectNext(){
  if(!battle)return;
  var cur=selectedTroop;
  var curLeft=isHeroKind(cur)?(battle.heroLeftBy&&battle.heroLeftBy[cur]||0):
    cur==="guild"?(battle.guildLeft||0):isSiegeKind(cur)?(battle.siegeLeft||0):
    (typeof cur==="string"&&cur.indexOf("squad:")===0)?
      ((battle.squadLeft||{})[cur.slice(6)]||0):
    SPELLS[cur]?(battle.spells[cur]||0):(battle.deployable[cur]||0);
  if(curLeft>0)return;
  for(var i=0;i<TROOP_ORDER.length;i++)
    if((battle.deployable[TROOP_ORDER[i]]||0)>0){selectedTroop=TROOP_ORDER[i];return;}
  if((battle.guildLeft||0)>0){selectedTroop="guild";return;}
  if((battle.siegeLeft||0)>0&&battle.siegeKind){selectedTroop=battle.siegeKind;return;}
  for(var si=0;si<SQUAD_ORDER.length;si++)
    if(battle.squadLeft&&(battle.squadLeft[SQUAD_ORDER[si]]||0)>0){
      selectedTroop="squad:"+SQUAD_ORDER[si];return;}
  for(var hi=0;hi<HERO_ORDER.length;hi++)
    if(battle.heroLeftBy&&battle.heroLeftBy[HERO_ORDER[hi]]>0){
      selectedTroop=HERO_ORDER[hi];return;}
  for(var j=0;j<SPELL_ORDER.length;j++)
    if((battle.spells[SPELL_ORDER[j]]||0)>0){selectedTroop=SPELL_ORDER[j];return;}
  selectedTroop=null;
}

