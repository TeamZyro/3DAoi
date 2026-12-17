/* Aoi Kingdom — Home village simulation (villagers, collectors, timers)
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ============================== HOME SIM ============================== */
function updateHomeSim(dt){
  // collectors + upgrades (home buildings tick even during battle)
  S.buildings.forEach(function(b){
    var t=TYPES[b.type];
    if(b.clearing){
      b.clearing.t+=dt*builderSpeed();
      if(mode==="home"){
        if(b.progBar){b.progBar.visible=true;b.progBar.userData.fg.scale.x=Math.min(1,b.clearing.t/b.clearing.dur);}
        if(!b.hammer){b.hammer=hammerMesh();var chc=buildingCenter(b);
          b.hammer.position.set(chc.x,buildingBarY(b)-0.55,chc.z);worldGroup.add(b.hammer);}
        if(b.hammer){b.hammer.visible=true;
          b.hammer.position.y=buildingBarY(b)-0.55+Math.abs(Math.sin(perfNow*7+b.id))*0.3;
          b.hammer.rotation.z=Math.sin(perfNow*7+b.id)*0.45;}
      }
      if(b.clearing.t>=b.clearing.dur){b.clearing=null;completeClear(b);return;}
    }
    if(t.prod&&!b.upgrading){
      var cap=collectorCap(b);
      b.stored=Math.min(cap,b.stored+prodRate(b)*dt);
      var fillFrac=Math.max(0,Math.min(1,b.stored/cap));
      if(mode==="home"&&b.fill){
        /* gold pile / elixir orb visibly rises as the collector fills */
        var fk=0.38+0.62*fillFrac;
        var fullPulse=fillFrac>=0.999?1+Math.abs(Math.sin(perfNow*5+b.id))*0.1:1;
        b.fill.scale.set(b.fill.userData.baseScaleX*fk*fullPulse,
          b.fill.userData.baseScaleY*(0.45+0.55*fillFrac)*fullPulse,
          b.fill.userData.baseScaleZ*fk*fullPulse);
        if(b.type==="elixirCol"||b.type==="darkDrill")
          b.fill.position.y=b.fill.userData.baseY-0.16*(1-fillFrac);
      }
      if(mode==="home"&&b.bubble){
        b.bubble.visible=b.stored>=12;
        if(b.bubble.visible){
          var c=buildingCenter(b), bob=Math.sin(perfNow*2.6+b.id*1.7);
          var full=fillFrac>=0.999;
          b.bubble.position.set(c.x+Math.sin(perfNow*1.8+b.id)*0.07,
            buildingBarY(b)+0.38+bob*(full?0.3:0.16)+(full?Math.abs(Math.sin(perfNow*5+b.id))*0.14:0),c.z);
          var bs=(full?1.22:0.98)+bob*0.075;b.bubble.scale.set(bs,bs,1);
        }
      }
    }
    if(b.upgrading){
      b.upgrading.t+=dt*builderSpeed();
      if(mode==="home"){
        if(b.progBar){b.progBar.visible=true;b.progBar.userData.fg.scale.x=Math.min(1,b.upgrading.t/b.upgrading.dur);}
        if(!b.hammer){b.hammer=hammerMesh();var hc=buildingCenter(b);
          b.hammer.position.set(hc.x,buildingBarY(b)-0.55,hc.z);worldGroup.add(b.hammer);}
        if(b.hammer){
          b.hammer.visible=true;
          var cc=buildingCenter(b);
          b.hammer.position.y=buildingBarY(b)-0.55+Math.abs(Math.sin(perfNow*7+b.id))*0.3;
          b.hammer.rotation.z=Math.sin(perfNow*7+b.id)*0.45;
        }
      }
      if(b.upgrading.t>=b.upgrading.dur){
        var wasBuild=!!b.upgrading.build;
        b.upgrading=null;
        if(!wasBuild){b.level++;S.stats.upgrades++;
          if(defStats(b))S.stats.defUpgrades++;
          dailyProgress("upgrade",1);}
        b.maxHp=Math.round(TYPES[b.type].hp*(1+0.35*(b.level-1)));b.hp=b.maxHp;
        S.xp+=14;
        if(mode==="home"){
          var c2=buildingCenter(b);
          burst(c2.x,1.6,c2.z,0xffd21c,24,3,4.2);
          buildWorld();
          flashToast(wasBuild?TYPES[b.type].name+" is built! 🎉":
            b.type==="core"?"Crystal Core Level "+b.level+" complete! Unlocked: "+CORE_UNLOCKS[b.level]:
            TYPES[b.type].name+" Level "+b.level+" is done!");
          if(selectedId===b.id)selectBuilding(b);
        }
        if(!playSfx(wasBuild?"build-complete":"upgrade-complete"))SFX.win();refreshHUD();saveGame();checkAchievements();
        if(sheetMode==="shop")renderShop();
        if(sheetMode==="army")renderArmy();
      }
    }else if(mode==="home"){
      if(b.progBar)b.progBar.visible=false;
      if(b.hammer)b.hammer.visible=false;
    }
    // idle anims — a living village: flags, banners, bubbles, guards, scan
    if(mode==="home"&&b.mesh){
      animateBuildingIdle(b,dt);
    }
  });
  // training queue (carry-over so offline time trains the whole queue)
  if(S.queue.length){
    S.trainT=(S.trainT||0)+dt*trainSpeed();
    var guard=0;
    while(S.queue.length&&S.trainT>=TROOPS[S.queue[0]].time&&guard++<60){
      S.trainT-=TROOPS[S.queue[0]].time;
      var kind=S.queue.shift();
      S.army[kind]++;
      SFX.train();refreshHUD();
      if(mode==="home")refreshCampFigures();
      if(sheetMode==="army")renderArmy();
      if(!S.queue.length)flashToast(TROOPS[kind].name+" is ready! Army ready.");
    }
    if(!S.queue.length)S.trainT=0;
    var fill=$("queueFill");
    if(fill&&S.queue.length)fill.style.width=Math.min(100,S.trainT/TROOPS[S.queue[0]].time*100)+"%";
    if(guard>0)saveGame();
  }
  // spell brewing queue
  if(S.spellQueue.length){
    S.spellT=(S.spellT||0)+dt*brewSpeedFor(S.spellQueue[0]);
    var sguard=0;
    while(S.spellQueue.length&&S.spellT>=SPELLS[S.spellQueue[0]].time&&sguard++<30){
      S.spellT-=SPELLS[S.spellQueue[0]].time;
      var sk=S.spellQueue.shift();
      S.spells[sk]=(S.spells[sk]||0)+1;
      SFX.train();refreshHUD();
      if(sheetMode==="army")renderArmy();
      if(!S.spellQueue.length)flashToast(SPELLS[sk].name+" spell is ready! ✨");
    }
    if(!S.spellQueue.length)S.spellT=0;
    if(sguard>0)saveGame();
  }
  // lab research
  if(S.research){
    S.research.t+=dt*researchSpeed();
    var rfill=$("researchFill");
    if(rfill)rfill.style.width=Math.min(100,S.research.t/S.research.dur*100)+"%";
    if(S.research.t>=S.research.dur){
      var rk=S.research.kind;S.research=null;
      var rSpell=researchSpellKey(rk);
      if(rSpell){
        S.spellLv=S.spellLv||defaultSpellLv();
        S.spellLv[rSpell]=spellLevelOf(rSpell)+1;
        S.stats.spellResearchDone=(S.stats.spellResearchDone||0)+1;
      }
      else if(rk==="hero"){S.heroLv=(S.heroLv||1)+1;
        if(!S.heroLevels)S.heroLevels=defaultHeroLevels();
        S.heroLevels.hero=S.heroLv;}
      else S.troopLv[rk]=((S.troopLv&&S.troopLv[rk])||1)+1;
      S.xp+=16;SFX.win();refreshHUD();saveGame();
      flashToast("🔬 Research complete! "+(rSpell?SPELLS[rSpell].name+" Spell":
        rk==="hero"?"Queen":rk==="golem"&&S.troopLv.golem>=3?"Crystal Golem — Giant Form":TROOPS[rk].name)+
        " Level "+(rSpell?S.spellLv[rSpell]:rk==="hero"?S.heroLv:S.troopLv[rk])+" is done!");
      if(sheetMode==="army")renderArmy();
      checkAchievements();
    }
  }
  // hero / ability / siege timers (all 6 heroes train in parallel)
  (function(){
    var hh=buildingOf("heroHall"), hSpeed=hh?1+0.25*(hh.level-1):1;
    if(!S.heroTrainingBy)S.heroTrainingBy={};
    if(S.heroTraining&&!S.heroTrainingBy.hero)S.heroTrainingBy.hero=S.heroTraining;
    HERO_ORDER.forEach(function(kind){
      var tr=S.heroTrainingBy[kind];
      if(!tr)return;
      tr.t+=dt*hSpeed*clockMul();
      if(kind==="hero")S.heroTraining=tr;
      if(tr.t>=tr.dur){
        S.heroTrainingBy[kind]=null;
        if(kind==="hero")S.heroTraining=null;
        if(!S.heroLevels)S.heroLevels=defaultHeroLevels();
        S.heroLevels[kind]=Math.min(10,heroLevelOf(kind)+1);
        if(kind==="hero")S.heroLv=S.heroLevels.hero;
        S.stats.heroTrained=(S.stats.heroTrained||0)+1;
        S.xp+=20;SFX.win();confetti();refreshHUD();saveGame();
        flashToast("👑 "+HEROES[kind].name+" Level "+S.heroLevels[kind]+"! HP "+
          troopStats(kind).hp+" · Damage "+troopStats(kind).dps+"/s");
        if(sheetMode==="army")renderArmy();
        checkAchievements();
      }
    });
    if(!S.petTraining)S.petTraining={};
    PET_ORDER.forEach(function(kind){
      var tr=S.petTraining[kind];
      if(!tr)return;
      tr.t+=dt*clockMul();
      if(tr.t>=tr.dur){
        S.petTraining[kind]=null;
        if(!S.petLevels)S.petLevels=defaultPetLevels();
        S.petLevels[kind]=Math.min(10,petLevelOf(kind)+1);
        S.stats.petTrained=(S.stats.petTrained||0)+1;
        S.xp+=12;SFX.win();refreshHUD();saveGame();
        flashToast(PETS[kind].icon+" "+PETS[kind].name+" Level "+S.petLevels[kind]+
          "! HP "+troopStats(kind).hp+" · Damage "+troopStats(kind).dps+"/s");
        if(sheetMode==="army")renderArmy();
        checkAchievements();
      }
    });
  })();
  if(S.abilityTraining){
    S.abilityTraining.t+=dt*clockMul();
    if(S.abilityTraining.t>=S.abilityTraining.dur){
      S.abilityTraining=null;S.heroAbilityLv=Math.min(5,(S.heroAbilityLv||1)+1);S.xp+=16;
      SFX.win();confetti();refreshHUD();saveGame();
      flashToast("✦ Crystal Nova Level "+S.heroAbilityLv+" is ready!");
      if(sheetMode==="army")renderArmy();
    }
  }
  if(S.siege&&S.siege.queue>0){
    S.siege.t+=dt*clockMul()*trainingBoostMul();
    if(S.siege.t>=(S.siege.dur||RAM.time)){
      var builtKind=S.siege.queueKind||"ram";
      S.siege.queue=0;S.siege.queueKind=null;S.siege.ready=1;
      S.siege.readyKind=builtKind;S.siege.t=0;
      SFX.siege();refreshHUD();saveGame();
      if(mode==="home")refreshParkedRam();
      flashToast(SIEGES[builtKind].name+" is READY! Deploy its card in a raid"+
        (SIEGES[builtKind].carries?" — it carries your Guild troops.":"."));
      if(sheetMode==="army")renderArmy();
    }
  }
  if(S.squads&&S.squads.queue&&S.squads.queue.length){
    S.squads.t+=dt*clockMul()*trainingBoostMul();
    var squadDur=squadTrainTime(S.squads.queue[0]);
    if(S.squads.t>=squadDur){
      var doneSquad=S.squads.queue.shift();
      S.squads.t=0;
      if(!S.squads.counts)S.squads.counts={};
      S.squads.counts[doneSquad]=(S.squads.counts[doneSquad]||0)+1;
      S.xp+=6;SFX.win();refreshHUD();saveGame();
      flashToast("⚔ "+SQUADS[doneSquad].name+" READY! ("+squadCompText(doneSquad)+
        ") Deploy its card in a raid.");
      if(sheetMode==="army")renderArmy();
    }
  }
  // crafting timer (Crafting Station)
  if(S.craft&&S.craft.crafting){
    S.craft.craftT+=dt*clockMul();
    if(S.craft.craftT>=S.craft.craftDur){
      var craftedKind=S.craft.crafting;
      S.craft.active=craftedKind;S.craft.crafting=null;S.craft.craftT=0;S.craft.craftDur=0;
      S.stats.craftedCount=(S.stats.craftedCount||0)+1;S.xp+=12;
      syncCraftStations();
      SFX.craftDone();refreshHUD();saveGame();
      if(mode==="home"){
        buildWorld();
        var csb=buildingOf("craftStation");
        if(csb){var csc=buildingCenter(csb);burst(csc.x,2.6,csc.z,0x19d3c5,26,3,4.2);
          if(selectedId===csb.id)selectBuilding(csb);}
      }
      flashToast("✦ "+CRAFTED[craftedKind].name+" crafted! It now defends your village from the Crafting Station.");
      checkAchievements();
    }
  }
  /* keep countdowns (guild cooldown, training) fresh in the ARMY sheet */
  if(sheetMode==="army"&&mode==="home"){
    S._armyRefreshT=(S._armyRefreshT||0)+dt;
    if(S._armyRefreshT>2.5){S._armyRefreshT=0;
      if(S.heroTraining||HERO_ORDER.some(function(k){return heroTrainingOf(k);})||
         PET_ORDER.some(function(k){return S.petTraining&&S.petTraining[k];})||
         S.abilityTraining||(S.siege&&S.siege.queue>0)||
         (S.squads&&S.squads.queue&&S.squads.queue.length)||
         (guildHallBuilding()&&!S.guild.troops.length&&guildCooldownLeft()>0))renderArmy();}
  }
  // villagers wander
  if(mode==="home"){
    villagers.forEach(function(v){
      var m=v.mesh;
      if(v.wait>0){v.wait-=dt;
        var iu=m.userData, wt=perfNow+v.ph;
        if(v.broom)v.broom.visible=(v.job===0||v.job===6);
        if(v.prop&&v.job===2)v.prop.visible=true;
        if(v.job===0||v.job===6){ /* sweeping: bent over, both arms swinging */
          var sweep=Math.sin(wt*3.4);
          m.position.y=0.01;
          if(iu.rig){iu.rig.rotation.x=0.34+sweep*0.07;iu.rig.rotation.z=sweep*0.13;}
          iu.armL.rotation.x=-0.85+sweep*0.3;iu.armR.rotation.x=-0.7+sweep*0.34;
          iu.armR.rotation.z*=0.8;
          if(v.broom)v.broom.rotation.y=0.5+sweep*0.45;
          if(iu.headG){iu.headG.rotation.x=0.3;iu.headG.rotation.y=sweep*0.18;}
        }else if(v.job===1){ /* carrying a crate: arms up, careful steps in place */
          m.position.y=Math.abs(Math.sin(wt*3.2))*0.035;
          if(iu.rig){iu.rig.rotation.x=0.12;iu.rig.rotation.z=Math.sin(wt*3.2)*0.05;}
          iu.armL.rotation.x=-1.05;iu.armR.rotation.x=-1.05;iu.armR.rotation.z*=0.8;
          if(v.prop)v.prop.position.y=0.72+Math.sin(wt*3.2)*0.03;
          if(iu.headG){iu.headG.rotation.x=0.08;iu.headG.rotation.y=Math.sin(wt*0.7)*0.28;}
        }else if(v.job===2){ /* watering flowers: tilt the can, drops fall */
          var pour=(Math.sin(wt*1.6)+1)/2;
          m.position.y=0.01;
          if(iu.rig){iu.rig.rotation.x=0.2+pour*0.14;iu.rig.rotation.z=0.08;}
          iu.armR.rotation.x=-0.55-pour*0.5;iu.armR.rotation.z=-0.3;
          iu.armL.rotation.x=-0.3+Math.sin(wt*1.6)*0.12;
          if(v.prop){v.prop.rotation.z=-pour*0.55;
            var drops=v.prop.getObjectByName("drops");
            if(drops)drops.visible=pour>0.35;}
          if(iu.headG){iu.headG.rotation.x=0.28;iu.headG.rotation.y=Math.sin(wt*0.9)*0.16;}
        }else if(v.job===3){ /* chatting with the partner villager */
          var partner=villagers[4];
          if(partner)m.rotation.y=angleLerp(m.rotation.y,
            Math.atan2(partner.mesh.position.x-m.position.x,
                       partner.mesh.position.z-m.position.z),dt*5);
          m.position.y=Math.abs(Math.sin(wt*4.4))*0.04;
          if(iu.rig){iu.rig.rotation.x=0.05;iu.rig.rotation.z=Math.sin(wt*4.4)*0.06;}
          iu.armL.rotation.x=-0.5+Math.sin(wt*5.1)*0.4;
          iu.armR.rotation.x=-0.5+Math.cos(wt*4.3)*0.4;iu.armR.rotation.z*=0.85;
          if(iu.headG){iu.headG.rotation.x=Math.sin(wt*3.1)*0.09;
            iu.headG.rotation.y=Math.sin(wt*1.3)*0.18;}
        }else if(v.job===4){ /* lifting and setting down a basket */
          var lift=(Math.sin(wt*2.1)+1)/2;
          m.position.y=lift*0.05;
          if(iu.rig){iu.rig.rotation.x=0.3*(1-lift);iu.rig.rotation.z=0;}
          iu.armL.rotation.x=-0.35-lift*0.85;iu.armR.rotation.x=-0.35-lift*0.85;
          iu.armR.rotation.z*=0.8;
          if(iu.headG){iu.headG.rotation.x=0.22*(1-lift)-0.06*lift;
            iu.headG.rotation.y=Math.sin(wt*0.8)*0.2;}
        }else{ /* waving and clapping happily */
          m.position.y=Math.abs(Math.sin(wt*5.2))*0.06;
          if(iu.rig){iu.rig.rotation.x*=0.85;iu.rig.rotation.z=Math.sin(wt*5.2)*0.05;}
          iu.armL.rotation.x=v.basket?-0.72:Math.sin(wt*2.2)*0.14;
          if(wt%4.5<1.6){
            iu.armR.rotation.z=2.35+Math.sin(wt*11)*0.42;
            iu.armR.rotation.x=0;
          }else{
            iu.armR.rotation.z*=0.85;
            iu.armR.rotation.x=-Math.sin(wt*2.2)*0.14;
          }
          if(iu.headG){iu.headG.rotation.x*=0.85;iu.headG.rotation.y=Math.sin(wt*0.9)*0.35;}
        }
        iu.legL.rotation.x*=0.85;iu.legR.rotation.x*=0.85;
        if(iu.hairBack)iu.hairBack.rotation.x=Math.sin(wt*2.2)*0.05;
        return;}
      if(!v.path){
        var pick=pickVillagerPath(m.position.x,m.position.z);
        if(!pick){v.wait=1.2;return;}
        v.tx=pick.tx;v.tz=pick.tz;v.path=pick.path;v.pathI=0;
        v.stuckT=0;v.lastX=m.position.x;v.lastZ=m.position.z;
      }
      while(v.pathI<v.path.length&&
            Math.hypot(v.path[v.pathI].x-m.position.x,v.path[v.pathI].z-m.position.z)<0.3)v.pathI++;
      if(v.pathI>=v.path.length){
        v.path=null;v.wait=1.5+Math.random()*3;
        return;
      }
      var wp=v.path[v.pathI];
      var dx=wp.x-m.position.x,dz=wp.z-m.position.z,d=Math.hypot(dx,dz)||0.001;
      m.rotation.y=angleLerp(m.rotation.y,Math.atan2(dx,dz),dt*7);
      m.position.x+=dx/d*1.15*dt;m.position.z+=dz/d*1.15*dt;
      // gentle separation so villagers do not overlap each other
      villagers.forEach(function(o){
        if(o===v)return;
        var sx=m.position.x-o.mesh.position.x,sz=m.position.z-o.mesh.position.z;
        var sd=Math.hypot(sx,sz);
        if(sd>0.01&&sd<0.8){
          m.position.x+=sx/sd*(0.8-sd)*0.5;
          m.position.z+=sz/sd*(0.8-sd)*0.5;
        }
      });
      // hard collision: walls, buildings, trees, lamps, pond, dais, camp troops
      resolveCollision(m.position,S.buildings,homeLiveCircles(),0.32);
      v.stuckT+=dt;
      if(v.stuckT>1.4){
        if(Math.hypot(m.position.x-v.lastX,m.position.z-v.lastZ)<0.25)v.path=null;
        v.stuckT=0;v.lastX=m.position.x;v.lastZ=m.position.z;
      }
      v.ph+=dt*8;
      if(v.broom)v.broom.visible=false;
      if(v.prop&&v.job===2)v.prop.visible=false;
      m.position.y=Math.abs(Math.sin(v.ph))*0.06;
      var u=m.userData;
      if(u.headG)u.headG.rotation.x*=0.85;
      u.legL.rotation.x=Math.sin(v.ph)*0.7;u.legR.rotation.x=-Math.sin(v.ph)*0.7;
      if(v.job===1){ /* crate stays up while walking */
        u.armL.rotation.x=-1.05;u.armR.rotation.x=-1.05;
        if(v.prop)v.prop.position.y=0.72+Math.abs(Math.sin(v.ph))*0.04;
      }else{
        u.armL.rotation.x=v.basket?-0.72:-Math.sin(v.ph)*0.55;
        u.armR.rotation.x=Math.sin(v.ph)*0.55;
      }
      u.armR.rotation.z*=0.85;
      if(u.rig){u.rig.rotation.x=0.06;u.rig.rotation.z=Math.sin(v.ph)*0.04;}
      if(u.headG)u.headG.rotation.y*=0.9;
      if(u.hairBack)u.hairBack.rotation.x=0.09+Math.sin(v.ph*0.5)*0.06;
    });
    /* patrol guards walk the roads, pause and salute */
    patrolGuards.forEach(function(gd){
      var m=gd.mesh,u=m.userData;
      if(gd.wait>0){gd.wait-=dt;
        m.position.y=Math.abs(Math.sin(perfNow*2.2+gd.ph))*0.03;
        if(u.armR){u.armR.rotation.z=2.45+Math.sin(perfNow*8+gd.ph)*0.1;u.armR.rotation.x=0;}
        if(u.armL)u.armL.rotation.x=-0.3;
        if(u.legL)u.legL.rotation.x*=0.85;
        if(u.legR)u.legR.rotation.x*=0.85;
        if(u.headG)u.headG.rotation.y=Math.sin(perfNow*0.9+gd.ph)*0.35;
        return;
      }
      if(!gd.path){
        var pick=pickVillagerPath(m.position.x,m.position.z);
        if(!pick){gd.wait=1.4;return;}
        gd.path=pick.path;gd.pathI=0;gd.stuckT=0;
        gd.lastX=m.position.x;gd.lastZ=m.position.z;
      }
      while(gd.pathI<gd.path.length&&
            Math.hypot(gd.path[gd.pathI].x-m.position.x,gd.path[gd.pathI].z-m.position.z)<0.3)gd.pathI++;
      if(gd.pathI>=gd.path.length){gd.path=null;gd.wait=2.2+Math.random()*2.4;return;}
      var wp=gd.path[gd.pathI];
      var dx=wp.x-m.position.x,dz=wp.z-m.position.z,d=Math.hypot(dx,dz)||0.001;
      m.rotation.y=angleLerp(m.rotation.y,Math.atan2(dx,dz),dt*7);
      m.position.x+=dx/d*1.45*dt;m.position.z+=dz/d*1.45*dt;
      resolveCollision(m.position,S.buildings,homeLiveCircles(),0.36);
      gd.stuckT+=dt;
      if(gd.stuckT>1.4){
        if(Math.hypot(m.position.x-gd.lastX,m.position.z-gd.lastZ)<0.25)gd.path=null;
        gd.stuckT=0;gd.lastX=m.position.x;gd.lastZ=m.position.z;
      }
      gd.ph+=dt*9.5;
      m.position.y=Math.abs(Math.sin(gd.ph))*0.07;
      if(u.legL)u.legL.rotation.x=Math.sin(gd.ph)*0.75;
      if(u.legR)u.legR.rotation.x=-Math.sin(gd.ph)*0.75;
      if(u.armL)u.armL.rotation.x=-Math.sin(gd.ph)*0.6;
      if(u.armR){u.armR.rotation.z*=0.85;u.armR.rotation.x=Math.sin(gd.ph)*0.6;}
      if(u.headG)u.headG.rotation.y*=0.9;
      if(u.cape)u.cape.rotation.x=0.12+Math.sin(gd.ph*0.5)*0.07;
    });
    if(homeHero){
      var breathe=Math.sin(perfNow*2.1);
      homeHero.position.y=0.22+Math.abs(breathe)*0.045;
      homeHero.rotation.y=0.78+Math.sin(perfNow*0.55)*0.3;
      var hu=homeHero.userData;
      hu.armR.rotation.x=-0.38+breathe*0.14;
      hu.armR.rotation.z=-0.22+Math.sin(perfNow*1.4)*0.08;
      hu.armL.rotation.x=-0.52+Math.cos(perfNow*2.1)*0.1;
      if(hu.headG){hu.headG.rotation.y=Math.sin(perfNow*0.8)*0.22;
        hu.headG.rotation.x=Math.sin(perfNow*2.1)*0.035;}
      if(hu.hairBack)hu.hairBack.rotation.x=Math.sin(perfNow*1.7)*0.055;
      if(hu.cape)hu.cape.rotation.x=0.1+Math.sin(perfNow*1.5+1)*0.07;
    }
    if(homeWarden&&coreLevel()>=5){
      var wb=Math.sin(perfNow*1.9+1.2);
      homeWarden.position.y=0.05+Math.abs(wb)*0.04;
      homeWarden.rotation.y=0.55+Math.sin(perfNow*0.45)*0.24;
      var wu=homeWarden.userData;
      if(wu.armR){wu.armR.rotation.x=-0.62+wb*0.16;wu.armR.rotation.z=-0.18;}
      if(wu.armL)wu.armL.rotation.x=-0.4+Math.cos(perfNow*1.9)*0.12;
      if(wu.headG){wu.headG.rotation.y=Math.sin(perfNow*0.7+2)*0.2;
        wu.headG.rotation.x=Math.sin(perfNow*1.9)*0.03;}
      if(wu.hairBack)wu.hairBack.rotation.x=Math.sin(perfNow*1.6+1)*0.055;
      if(wu.cape)wu.cape.rotation.x=0.1+Math.sin(perfNow*1.4+2)*0.07;
    }
    Object.keys(homeHeroes).forEach(function(kind,hi){
      var hm=homeHeroes[kind];if(!hm)return;
      hm.position.y=(hm.userData.homeBaseY||0)+
        Math.abs(Math.sin(perfNow*1.8+hi*1.4))*(kind==="duke"||kind==="prince"?0.16:0.045);
      hm.rotation.y=(hm.userData.homeBaseYaw||0)+Math.sin(perfNow*0.5+hi)*0.28;
      var hu=hm.userData;
      if(hu.wingL){
        var hw=Math.sin(perfNow*(kind==="duke"?6.5:10)+hi)*0.55;
        hu.wingL.rotation.z=-0.14-hw;hu.wingR.rotation.z=0.14+hw;
      }
      if(hu.armR)hu.armR.rotation.x=-0.35+Math.sin(perfNow*1.8+hi)*0.14;
      if(hu.headG)hu.headG.rotation.y=Math.sin(perfNow*0.7+hi*2)*0.22;
      if(hu.cape)hu.cape.rotation.x=0.1+Math.sin(perfNow*1.4+hi)*0.07;
    });
    Object.keys(homePets).forEach(function(kind,hi){
      var pm=homePets[kind];if(!pm)return;
      var hop=Math.abs(Math.sin(perfNow*3.4+hi*1.7));
      pm.position.y=(pm.userData.homeBaseY||0)+hop*0.14;
      pm.position.x=pm.userData.homeX+Math.sin(perfNow*0.9+hi*2)*0.35;
      pm.position.z=pm.userData.homeZ+Math.cos(perfNow*0.75+hi)*0.28;
      pm.rotation.y=(pm.userData.homeBaseYaw||0)+Math.sin(perfNow*0.9+hi*2)*0.8;
      var pu=pm.userData;
      if(pu.wingL){
        var pw=Math.sin(perfNow*12+hi)*0.6;
        pu.wingL.rotation.z=-0.14-pw;pu.wingR.rotation.z=0.14+pw;
      }
      if(pu.tail)pu.tail.rotation.y=Math.sin(perfNow*7+hi)*0.5;
      if(pu.legL){pu.legL.rotation.x=Math.sin(perfNow*7+hi)*0.5;
        pu.legR.rotation.x=-Math.sin(perfNow*7+hi)*0.5;}
    });
    if(homeRam){ /* parked Ram: gentle creak-rock, occasional creak sound */
      homeRam.rotation.z=Math.sin(perfNow*1.15)*0.014;
      homeRam.rotation.y=homeRam.userData.baseYaw+Math.sin(perfNow*0.5)*0.02;
      homeRam.position.y=Math.abs(Math.sin(perfNow*1.15))*0.012;
      if(AC&&AC.state==="running"&&Math.floor(perfNow)%11===0&&
         homeRam.userData.creakAt!==Math.floor(perfNow)){
        homeRam.userData.creakAt=Math.floor(perfNow);SFX.creak();
      }
    }
    if(homeDragon){
      var da=perfNow*0.15;
      homeDragon.position.set(Math.cos(da)*16.5,6.7+Math.sin(perfNow*1.3)*0.45,Math.sin(da)*16.5);
      // model faces +Z (head +Z, tail -Z): yaw along the orbit velocity
      // (-sin, cos). The old +PI flew it tail-first — the "ulta dragon" bug.
      homeDragon.rotation.y=Math.atan2(-Math.sin(da),Math.cos(da));
      homeDragon.rotation.z=0.3; // gentle bank into the turn, belly stays down
      homeDragon.rotation.x=0;
      if(homeDragon.userData.rig)homeDragon.userData.rig.rotation.x=0.14;
      if(homeDragon.userData.shadow)
        homeDragon.userData.shadow.position.y=(-homeDragon.position.y+0.04)/homeDragon.scale.y;
      var glide=(perfNow%14)>10.5; /* periodic glide: wings held wide */
      var dwf=glide?0.34+Math.sin(perfNow*1.8)*0.05:Math.sin(perfNow*8)*0.58;
      homeDragon.userData.wingL.rotation.z=-0.14-dwf;
      homeDragon.userData.wingR.rotation.z=0.14+dwf;
      homeDragon.userData.tail.rotation.y=Math.sin(perfNow*2.6)*0.32;
      if(homeDragon.userData.headG){
        homeDragon.userData.headG.rotation.y=Math.sin(perfNow*0.9)*0.25;
        homeDragon.userData.headG.rotation.x=0;
      }
    }
      campFigures.forEach(function(f,i){
      if((frameN+i)%2===1&&Math.abs(f.position.x-camTarget.x)+Math.abs(f.position.z-camTarget.z)>30)return;
      var bobAmp=f.userData.hover?0.16:f.userData.perched?0.025:0.04;
      f.position.y=(f.userData.baseY||0)+Math.abs(Math.sin(perfNow*2.2+f.userData.ph))*bobAmp;
      if(f.userData.shadow)f.userData.shadow.position.y=(-f.position.y+0.04)/f.scale.y;
      if(f.userData.wingL){var wf=Math.sin(perfNow*2.6+f.userData.ph)*0.24;
        f.userData.wingL.rotation.z=-0.1-wf;f.userData.wingR.rotation.z=0.1+wf;
        f.rotation.z=0; // perched upright, body horizontal
        if(f.userData.rig)f.userData.rig.rotation.x=0.02;
        if(f.userData.headG)f.userData.headG.rotation.x=Math.sin(perfNow*1.8+f.userData.ph)*0.05;
        if(f.userData.tail)f.userData.tail.rotation.y=Math.sin(perfNow*2.2+f.userData.ph)*0.18;}
      var kind=f.userData.kind, cyc=(perfNow+f.userData.ph*2)%8;
      if(kind==="dragon"&&f.userData.wingL){
        var stretch=cyc<1.8?Math.sin(cyc/1.8*Math.PI):0;
        f.userData.wingL.rotation.z=-0.1-stretch*0.85;
        f.userData.wingR.rotation.z=0.1+stretch*0.85;
        if(f.userData.headG)f.userData.headG.rotation.x=-stretch*0.32; /* big yawn */
      }
      if(f.userData.armR){
        if((kind==="knight"||kind==="archer")&&cyc<2.4)
          f.userData.armR.rotation.x=-0.85+Math.sin(perfNow*13+f.userData.ph)*0.3; /* sharpening */
        else if(kind==="golem")
          f.userData.armR.rotation.z=-0.5-Math.max(0,Math.sin(perfNow*1.4+f.userData.ph))*0.9; /* flex */
        else if(kind==="bomber")
          f.userData.armR.rotation.x=-0.9+Math.sin(perfNow*7+f.userData.ph)*0.55; /* juggling */
        else f.userData.armR.rotation.x=-0.25+Math.sin(perfNow*2.2+f.userData.ph)*0.22;
      }
      if(f.userData.armL){
        if(kind==="golem")
          f.userData.armL.rotation.z=0.5+Math.max(0,Math.cos(perfNow*1.4+f.userData.ph))*0.9;
        else if(kind==="bomber")
          f.userData.armL.rotation.x=-0.9+Math.cos(perfNow*7+f.userData.ph)*0.55;
        else f.userData.armL.rotation.x=-0.35+Math.cos(perfNow*2.2+f.userData.ph)*0.18;
      }
      if(f.userData.headG)f.userData.headG.rotation.y=Math.sin(perfNow*0.8+f.userData.ph)*0.3;
      if(f.userData.hairBack)f.userData.hairBack.rotation.x=Math.sin(perfNow*2.2+f.userData.ph)*0.06;
      if(f.userData.cape)f.userData.cape.rotation.x=0.09+Math.sin(perfNow*1.9+f.userData.ph)*0.07;
      f.rotation.y=(f.userData.baseYaw||0.78)+Math.sin(perfNow*0.7+i*1.7)*0.09;
    });
  }
}

