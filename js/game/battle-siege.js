/* Aoi Kingdom — Siege machine battle behavior
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ---------- Phase 8 siege battle behavior ---------- */
function siegeCoreTarget(){
  return enemyBuildings.filter(function(b){return b.type==="core"&&!b.dead;})[0]||null;
}
function nearestSiegeBuilding(tr,opts){
  opts=opts||{};
  var best=null,bestD=1e9;
  enemyBuildings.forEach(function(b){
    if(b.dead||TYPES[b.type].deco||TYPES[b.type].trap)return;
    if(b.type==="wall"&&!opts.walls)return;
    if(b.type==="hiddenSpike"&&!b.revealed)return;
    if(opts.defenses&&!defStats(b))return;
    var c=buildingCenter(b),d=Math.hypot(c.x-tr.x,c.z-tr.z);
    if(opts.maxRange&&d>opts.maxRange)return;
    if(d<bestD){bestD=d;best=b;}
  });
  return best;
}
function siegeQuake(tr,radius,dmg,stunDur,label){
  burst(tr.x,0.8,tr.z,0xd9c6a8,30,3.6,4.2);
  dustBurst(tr.x,tr.z,18,true);
  shockRing(tr.x,tr.z,0xffb35c,radius);
  scorchDecal(tr.x,tr.z,radius*0.8);
  showFloatText(tr.x,3.1,tr.z,label||"QUAKE!","#ffb35c",24);
  shake=Math.max(shake,0.42);SFX.boom();SFX.collapse();
  enemyBuildings.slice().forEach(function(b){
    if(b.dead||TYPES[b.type].deco||TYPES[b.type].trap)return;
    var c=buildingCenter(b),bt=TYPES[b.type];
    var dx=Math.max(Math.abs(c.x-tr.x)-bt.w/2,0),dz=Math.max(Math.abs(c.z-tr.z)-bt.h/2,0);
    if(Math.hypot(dx,dz)<=radius){
      damageBuilding(b,dmg*(b.type==="wall"?2:1));
      if(stunDur&&defStats(b))b.frozenT=Math.max(b.frozenT||0,stunDur);
    }
  });
  (battle.guards||[]).slice().forEach(function(g){
    if(!g.dead&&Math.hypot(g.x-tr.x,g.z-tr.z)<=radius)damageTroop(g,dmg*0.8);
  });
}
function siegeDeathEffects(tr){
  if(!isSiegeKind(tr.kind))return;
  var st=troopStats(tr.kind);
  if(tr.kind==="stoneCart")siegeQuake(tr,2.7,Math.round(st.dps*2.2),1.2,"CART QUAKE!");
  else if(tr.kind==="stoneBlimp"||tr.kind==="skyBalloon"||tr.kind==="skyShip"){
    burst(tr.x,1.4,tr.z,0xff8a3c,40,4,5);
    shockRing(tr.x,tr.z,0xff8a3c,2.8);
    showFloatText(tr.x,3.4,tr.z,"CRASH BOMB!","#ffb35c",24);
    splashDamageAt(tr.x,tr.z,2.2,Math.round(st.dps*2),null);
    shake=Math.max(shake,0.45);SFX.boom();
  }
  else if(tr.kind==="battleDrill")siegeQuake(tr,2.4,Math.round(st.dps*1.6),1.6,"DRILL QUAKE!");
  releaseSiegeCargo(tr);
}
function siegeMoveToward(tr,tx,tz,dt,speed){
  var dx=tx-tr.x,dz=tz-tr.z,d=Math.hypot(dx,dz)||0.001;
  tr.yaw=angleLerp(tr.yaw,Math.atan2(dx,dz),dt*5);
  tr.x+=dx/d*speed*dt;tr.z+=dz/d*speed*dt;
  tr.walkPh+=dt*speed*3;
  return d;
}
function siegeFinishFrame(tr,dt,yOff){
  var t=troopStats(tr.kind);
  tr.mesh.rotation.set(0,tr.yaw,tr.bank||0);
  var y=tr.burrowed?-0.78:(tr.flyY||0)+(yOff||0)+
    Math.abs(Math.sin(tr.walkPh))*(tr.flyY?0.14:0.05);
  tr.mesh.position.set(tr.x,y,tr.z);
  tr.bar.position.set(tr.x,troopBarY(tr),tr.z);
  tr.bar.visible=tr.hp<tr.maxHp;
  tr.bar.userData.fg.scale.x=Math.max(0,tr.hp/tr.maxHp);
  tr.bar.userData.fg.material.color.setHex(
    tr.hp/tr.maxHp>0.45?0x2ee6a8:tr.hp/tr.maxHp>0.2?0xffc21c:0xff2b3a);
}
function siegeBombDrop(tr,target,dmg,radius){
  var c=buildingCenter(target);
  shoot(new THREE.Vector3(tr.x,(tr.flyY||4.5)-0.7,tr.z),
    new THREE.Vector3(c.x,0.9,c.z),0x33334d,0.32,0.05,0.5,
    function(){
      splashDamageAt(c.x,c.z,radius||1.9,dmg,target);
      burst(c.x,1,c.z,0xff8a3c,22,3.2,4);
      dustBurst(c.x,c.z,10,true);
      shockRing(c.x,c.z,0xff8a3c,2.3);
      shake=Math.max(shake,0.2);
    },null,{trail:0xff8a3c});
  SFX.hammer();
}
function updateSiege(tr,dt){
  var t=troopStats(tr.kind), def=SIEGES[tr.kind];
  if(tr.rageT>0)tr.rageT-=dt;
  if(tr.slowT>0){tr.slowT-=dt;if(tr.slowT<=0)tr.slowFactor=1;}
  if(tr.jumpT>0)tr.jumpT-=dt;
  tr.cool-=dt;tr.spawnT-=dt;tr.siegeFxT=(tr.siegeFxT||0)-dt;
  var speed=t.speed*(tr.rageT>0?1.4:1)*(tr.slowT>0?(tr.slowFactor||0.55):1);
  var dmgMul=(tr.rageT>0?1.45:1)*(tr.dmgMul||1);
  var core=siegeCoreTarget();
  var coreC=core?buildingCenter(core):{x:0,z:0};
  var coreDist=Math.hypot(coreC.x-tr.x,coreC.z-tr.z);

  if(tr.kind==="stoneBlimp"){
    var blimpTarget=core||nearestSiegeBuilding(tr);
    if(!blimpTarget){siegeFinishFrame(tr,dt);return;}
    var bc=buildingCenter(blimpTarget);
    var bd=siegeMoveToward(tr,bc.x,bc.z,dt,speed);
    if(tr.cool<=0){
      tr.cool=1.7;
      var below=nearestSiegeBuilding(tr,{maxRange:4.5})||blimpTarget;
      siegeBombDrop(tr,below,Math.round(t.dps*1.7*dmgMul),1.9);
    }
    if(core&&coreDist<=3.2){
      burst(tr.x,1.6,tr.z,0xff8a3c,42,4.2,5);
      shockRing(tr.x,tr.z,0xff8a3c,3);
      showFloatText(tr.x,4.6,tr.z,"BLIMP CRASH!","#ffb35c",26);
      damageBuilding(core,Math.round(t.dps*2.6*dmgMul));
      splashDamageAt(tr.x,tr.z,2.2,Math.round(t.dps*1.4*dmgMul),core);
      releaseSiegeCargo(tr);
      tr.hp=0;tr.dead=true;tr.bar.visible=false;
      if(tr.mesh)tr.mesh.visible=false;
      SFX.boom();shake=Math.max(shake,0.5);
      return;
    }
    if(!core&&bd<=2.2&&tr.cool<=0)tr.cool=0.4;
    siegeFinishFrame(tr,dt);
    return;
  }

  if(tr.kind==="skyShip"){
    if(core&&coreDist>3.4)siegeMoveToward(tr,coreC.x,coreC.z,dt,speed);
    else if(!core){
      var shipT=nearestSiegeBuilding(tr);
      if(shipT){var sc=buildingCenter(shipT);
        if(Math.hypot(sc.x-tr.x,sc.z-tr.z)>3.2)siegeMoveToward(tr,sc.x,sc.z,dt,speed);}
    }else tr.yaw=angleLerp(tr.yaw,Math.atan2(coreC.x-tr.x,coreC.z-tr.z),dt*3);
    if(tr.cool<=0){
      tr.cool=2.6;
      var bombT=nearestSiegeBuilding(tr,{maxRange:6})||core;
      if(bombT)siegeBombDrop(tr,bombT,Math.round(t.dps*2.2*dmgMul),2.1);
    }
    if(tr.spawnT<=0){
      tr.spawnT=5;
      tr.siegeSpawned=(tr.siegeSpawned||0);
      if(tr.siegeSpawned<6){
        tr.siegeSpawned++;
        var dropKind=tr.siegeSpawned%2?"swordsman":"archer";
        if(deployTroop(dropKind,tr.x+(Math.random()-0.5)*1.6,
            tr.z+(Math.random()-0.5)*1.6,true,{free:true})){
          showFloatText(tr.x,(tr.flyY||4.5)+1.6,tr.z,"TROOPS AWAY!","#7cc6f5",20);
          SFX.deploy();
        }
      }
    }
    siegeFinishFrame(tr,dt);
    return;
  }

  if(tr.kind==="skyBalloon"){
    tr.yaw=angleLerp(tr.yaw,Math.atan2(-tr.x,-tr.z),dt*2);
    if(tr.spawnT<=0){
      tr.spawnT=3.2;
      tr.siegeSpawned=(tr.siegeSpawned||0);
      if(tr.siegeSpawned<10){
        tr.siegeSpawned++;
        if(deployTroop("swordsman",tr.x+(Math.random()-0.5)*1.8,
            tr.z+(Math.random()-0.5)*1.8,true,{free:true})){
          showFloatText(tr.x,(tr.flyY||4.5)+1.6,tr.z,"SWORDSMAN!","#ffc2da",19);
          SFX.deployKnight();
        }
      }
    }
    if(tr.cool<=0){
      tr.cool=2.8;
      var skyT=nearestSiegeBuilding(tr,{maxRange:t.range+1.5});
      if(skyT)siegeBombDrop(tr,skyT,Math.round(t.dps*3.2*dmgMul),2);
    }
    siegeFinishFrame(tr,dt);
    return;
  }

  if(tr.kind==="troopLauncher"){
    tr.yaw=angleLerp(tr.yaw,Math.atan2(coreC.x-tr.x,coreC.z-tr.z),dt*3);
    if(tr.cool<=0){
      tr.cool=2.6;
      tr.siegeSpawned=(tr.siegeSpawned||0);
      if(tr.siegeSpawned<10&&core){
        tr.siegeSpawned++;
        var flingKind=["knight","swordsman","archer"][tr.siegeSpawned%3];
        var dirx=coreC.x-tr.x,dirz=coreC.z-tr.z,dirL=Math.hypot(dirx,dirz)||1;
        var landD=Math.min(dirL-1.5,11);
        var lx=tr.x+dirx/dirL*landD+(Math.random()-0.5)*1.6;
        var lz=tr.z+dirz/dirL*landD+(Math.random()-0.5)*1.6;
        lx=Math.max(-20,Math.min(20,lx));lz=Math.max(-20,Math.min(20,lz));
        showFloatText(tr.x,3.2,tr.z,"FLING!","#7cc6f5",21);
        SFX.siege();
        (function(kind,x,z){
          shoot(new THREE.Vector3(tr.x,1.8,tr.z),new THREE.Vector3(x,0.6,z),
            0xffc2da,0.3,3.4,0.85,function(){
              deployTroop(kind,x,z,true,{free:true,hpMul:1.35,invisibleT:0.7});
              dustBurst(x,z,10,false);
              shockRing(x,z,0x7cc6f5,1.5);
            },null,{trail:0x7cc6f5,glow:true});
        })(flingKind,lx,lz);
      }
    }
    siegeFinishFrame(tr,dt);
    return;
  }

  if(tr.kind==="logLauncher"||tr.kind==="flameFlinger"){
    var rangedT=nearestSiegeBuilding(tr);
    if(!rangedT){siegeFinishFrame(tr,dt);return;}
    var rc=buildingCenter(rangedT);
    var rd=Math.hypot(rc.x-tr.x,rc.z-tr.z);
    tr.yaw=angleLerp(tr.yaw,Math.atan2(rc.x-tr.x,rc.z-tr.z),dt*6);
    if(rd>t.range){
      siegeMoveToward(tr,rc.x,rc.z,dt,speed);
      resolveCollision(tr,enemyBuildings,[],troopRadius(tr.kind));
    }else if(tr.cool<=0){
      if(tr.kind==="logLauncher"){
        tr.cool=3.2;
        var logDmg=Math.round(t.dps*2.4*dmgMul);
        var lx2=tr.x+Math.sin(tr.yaw)*0.8,lz2=tr.z+Math.cos(tr.yaw)*0.8;
        var ex=tr.x+Math.sin(tr.yaw)*(t.range+2.5),ez=tr.z+Math.cos(tr.yaw)*(t.range+2.5);
        SFX.siege();shake=Math.max(shake,0.16);
        showFloatText(tr.x,3,tr.z,"LOG AWAY!","#5cf0b8",20);
        shoot(new THREE.Vector3(lx2,0.65,lz2),new THREE.Vector3(ex,0.65,ez),
          0x8a5a33,0.42,0.02,0.62,function(){},null,{trail:0xffc2da});
        enemyBuildings.slice().forEach(function(b){
          if(b.dead||TYPES[b.type].deco||TYPES[b.type].trap)return;
          var c2=buildingCenter(b);
          var segx=ex-lx2,segz=ez-lz2,segL2=segx*segx+segz*segz||1;
          var tt=Math.max(0,Math.min(1,((c2.x-lx2)*segx+(c2.z-lz2)*segz)/segL2));
          var px=lx2+segx*tt,pz=lz2+segz*tt;
          if(Math.hypot(c2.x-px,c2.z-pz)<=1.05){
            damageBuilding(b,logDmg*(b.type==="wall"?(def.wallMul||3):1));
            burst(c2.x,1,c2.z,0xffc2da,12,2.4,3);
          }
        });
        (battle.guards||[]).slice().forEach(function(g){
          if(g.dead)return;
          var segx=ex-lx2,segz=ez-lz2,segL2=segx*segx+segz*segz||1;
          var tt=Math.max(0,Math.min(1,((g.x-lx2)*segx+(g.z-lz2)*segz)/segL2));
          if(Math.hypot(g.x-(lx2+segx*tt),g.z-(lz2+segz*tt))<=1)
            damageTroop(g,logDmg*0.8);
        });
      }else{
        tr.cool=2.5;
        var fireDmg=Math.round(t.dps*2.5*dmgMul), fireT=rangedT, fc=rc;
        SFX.breath();
        shoot(new THREE.Vector3(tr.x+Math.sin(tr.yaw)*0.7,1.9,tr.z+Math.cos(tr.yaw)*0.7),
          new THREE.Vector3(fc.x,1.1,fc.z),0xff6b1a,0.4,2.6,0.8,
          function(){
            splashDamageAt(fc.x,fc.z,def.splash||1.9,fireDmg,fireT);
            burst(fc.x,1.2,fc.z,0xff8a3c,26,3.4,4.2);
            burst(fc.x,1,fc.z,0xffd21c,14,2.6,3.4);
            dustBurst(fc.x,fc.z,9,false);
            shockRing(fc.x,fc.z,0xff6b1a,2.3);
            scorchDecal(fc.x,fc.z,2);
            shake=Math.max(shake,0.22);SFX.boom();
          },null,{trail:0xff8a3c,glow:true});
      }
    }
    siegeFinishFrame(tr,dt);
    return;
  }

  if(tr.kind==="stoneCart"){
    var cartT=nearestSiegeBuilding(tr,{defenses:true})||nearestSiegeBuilding(tr);
    if(!cartT){siegeFinishFrame(tr,dt);return;}
    var cc3=buildingCenter(cartT);
    var cd=Math.hypot(cc3.x-tr.x,cc3.z-tr.z);
    var reach3=Math.max(TYPES[cartT.type].w,TYPES[cartT.type].h)/2+t.range;
    tr.hopT=(tr.hopT||0)-dt;
    var nearWall=enemyBuildings.some(function(b){
      if(b.dead||b.type!=="wall")return false;
      var wc=buildingCenter(b);return Math.hypot(wc.x-tr.x,wc.z-tr.z)<1.15;});
    if(cd>reach3){
      siegeMoveToward(tr,cc3.x,cc3.z,dt,speed*(nearWall?1.25:1));
      if(nearWall&&tr.hopT<=0){
        tr.hopT=2.4;tr.hopAir=0.55;
        showFloatText(tr.x,2.9,tr.z,"WALL JUMP!","#d9e6ff",20);
        SFX.deployGolem();
      }
    }else{
      tr.yaw=angleLerp(tr.yaw,Math.atan2(cc3.x-tr.x,cc3.z-tr.z),dt*8);
      if(tr.cool<=0){
        tr.cool=0.9;tr.atkT=0.34;
        var cartDmg=Math.round(t.dps*0.9*dmgMul*(cartT.type==="wall"?(def.wallMul||2):1));
        damageBuilding(cartT,cartDmg);
        burst(cc3.x,1,cc3.z,0xd9c6a8,14,2.6,3.2);
        shockRing(cc3.x,cc3.z,0x9aa4b8,1.8);
        shake=Math.max(shake,0.18);SFX.hammer();
      }
    }
    var hopY=0;
    if(tr.hopAir>0){
      tr.hopAir-=dt;
      hopY=Math.sin(Math.max(0,Math.min(1,1-tr.hopAir/0.55))*Math.PI)*1.15;
      if(tr.hopAir<=0)siegeQuake(tr,2.3,Math.round(t.dps*0.55*dmgMul),0.9,"LANDING QUAKE!");
    }
    siegeFinishFrame(tr,dt,hopY);
    return;
  }

  if(tr.kind==="battleDrill"){
    if(!tr.drillSurfaced){
      tr.burrowed=true;
      if(core&&coreDist>2.6){
        siegeMoveToward(tr,coreC.x,coreC.z,dt,speed);
        if(tr.siegeFxT<=0){
          tr.siegeFxT=0.3;
          burst(tr.x,0.25,tr.z,0xb08968,5,1.4,1.8,{life:0.5,size:1});
          dustBurst(tr.x,tr.z,4,false);
        }
        siegeFinishFrame(tr,dt);
        return;
      }
      tr.drillSurfaced=true;tr.burrowed=false;
      siegeQuake(tr,3.1,Math.round(t.dps*1.5*dmgMul),2.6,"DRILL STUN!");
      flashToast("🌀 Battle Drill surfaced at the Core — defenses stunned!");
    }
    var drillT=(core&&coreDist<=4.2)?core:
      (nearestSiegeBuilding(tr,{defenses:true})||nearestSiegeBuilding(tr));
    if(!drillT){siegeFinishFrame(tr,dt);return;}
    var dc=buildingCenter(drillT);
    var dd=Math.hypot(dc.x-tr.x,dc.z-tr.z);
    var reachD=Math.max(TYPES[drillT.type].w,TYPES[drillT.type].h)/2+t.range;
    if(dd>reachD){
      siegeMoveToward(tr,dc.x,dc.z,dt,speed*0.8);
      resolveCollision(tr,enemyBuildings,[],troopRadius(tr.kind));
    }else{
      tr.yaw=angleLerp(tr.yaw,Math.atan2(dc.x-tr.x,dc.z-tr.z),dt*8);
      if(tr.cool<=0){
        tr.cool=0.8;tr.atkT=0.34;
        damageBuilding(drillT,Math.round(t.dps*0.8*dmgMul));
        burst(dc.x,1,dc.z,0xffb35c,16,2.8,3.4);
        shockRing(dc.x,dc.z,0xffb35c,1.8);
        shake=Math.max(shake,0.2);SFX.hammer();
      }
    }
    siegeFinishFrame(tr,dt);
    return;
  }
  siegeFinishFrame(tr,dt);
}
function releaseSiegeCargo(ram){
  if(!ram||ram.cargoReleased)return;
  ram.cargoReleased=true;
  var cargo=ram.cargo||[];
  if(!cargo.length)return;
  showFloatText(ram.x,3,ram.z,"GUILD TROOPS OUT!","#5cf0b8",22);
  SFX.guild();
  cargo.forEach(function(kind,i){
    var ang=i/Math.max(1,cargo.length)*Math.PI*2;
    deployTroop(kind,ram.x+Math.cos(ang)*1.3,ram.z+Math.sin(ang)*1.3,true,
      {free:true,guild:true});
  });
  flashToast("🛡 The "+(SIEGES[ram.kind]?SIEGES[ram.kind].name:"siege machine")+
    " released "+cargo.length+" Guild troops!");
}
function deployTroop(kind,wx,wz,force,opts){
  opts=opts||{};
  if(!battle||battle.over)return false;
  var squadId=(typeof kind==="string"&&kind.indexOf("squad:")===0)?kind.slice(6):null;
  if(squadId&&!isSquadId(squadId))return false;
  if(!squadId&&["guild","spell"].indexOf(kind)<0&&!isSiegeKind(kind)&&!isHeroKind(kind)&&!isPetKind(kind)&&!TROOPS[kind]&&!SPELLS[kind])return false;
  var isTest=battle.meta&&battle.meta.kind==="defenseTest";
  if(isTest&&!force)return false; /* simulated army deploys itself */
  if(kind==="spell"||SPELLS[kind])return castSpell(kind==="spell"?"bolt":kind,wx,wz);
  var bd0=(enemyCfg&&enemyCfg.bounds)||{x0:-13.15,x1:13.15,z0:-13.15,z1:13.15};
  if(kind==="guild"){
    if((battle.guildLeft||0)<=0||!(S.guild.troops||[]).length){
      flashToast("No Guild troops ready — request them at the Guild Hall in ARMY.");SFX.error();
      autoSelectNext();renderDeployBar();return false;}
    if(!force&&wx>bd0.x0&&wx<bd0.x1&&wz>bd0.z0&&wz<bd0.z1){
      flashToast("Deploy OUTSIDE the red line!");SFX.error();return false;}
    var squad=S.guild.troops.slice();
    S.guild.troops=[];battle.guildLeft=0;
    S.stats.guildDeployed+=squad.length;
    squad.forEach(function(k,i){
      var ang=i/Math.max(1,squad.length)*Math.PI*2;
      deployTroop(k,wx+Math.cos(ang)*1.25,wz+Math.sin(ang)*1.25,true,{free:true,guild:true});
    });
    SFX.guild();showFloatText(wx,3,wz,"GUILD TROOPS!","#5cf0b8",24);
    flashToast("🛡 Guild squad deployed: "+squad.length+" support troops!");
    autoSelectNext();renderDeployBar("guild");refreshHUD();saveGame();
    if(!isTest)$("deployHint").style.display="none";
    return true;
  }
  if(squadId){
    if(!battle.squadLeft||(battle.squadLeft[squadId]||0)<=0){
      flashToast("No "+SQUADS[squadId].name+" ready — train squads in the Squad Barracks (Core Lv 6).");
      SFX.error();autoSelectNext();renderDeployBar();return false;}
    if(!force&&wx>bd0.x0&&wx<bd0.x1&&wz>bd0.z0&&wz<bd0.z1){
      flashToast("Deploy OUTSIDE the red line!");SFX.error();return false;}
    if(Math.abs(wx)>21.6||Math.abs(wz)>21.6){
      flashToast("Deploy on the island!");SFX.error();return false;}
    battle.squadLeft[squadId]--;
    if(!isTest&&S.squads&&S.squads.counts)
      S.squads.counts[squadId]=Math.max(0,(S.squads.counts[squadId]||0)-1);
    S.stats.squadsDeployed=(S.stats.squadsDeployed||0)+1;
    var comp=SQUADS[squadId].comp, members=[];
    Object.keys(comp).forEach(function(k){
      for(var ci=0;ci<comp[k];ci++)members.push(k);});
    var faceAng=Math.atan2(-wx,-wz);
    var fwdX=Math.sin(faceAng),fwdZ=Math.cos(faceAng);
    var sideX=fwdZ,sideZ=-fwdX;
    var cols=Math.ceil(Math.sqrt(members.length));
    members.forEach(function(k,i){
      var row=Math.floor(i/cols),col=i%cols;
      var offSide=(col-(cols-1)/2)*1.05, offFwd=-row*1.05;
      deployTroop(k,wx+sideX*offSide+fwdX*offFwd,
        wz+sideZ*offSide+fwdZ*offFwd,true,{free:true,squad:squadId});
    });
    SFX.guild();
    showFloatText(wx,3.2,wz,SQUADS[squadId].name.toUpperCase()+"!",SQUADS[squadId].color,24);
    flashToast("⚔ "+SQUADS[squadId].name+" deployed: "+squadCompText(squadId)+"!");
    autoSelectNext();renderDeployBar(kind);refreshHUD();saveGame();
    if(!isTest)$("deployHint").style.display="none";
    checkAchievements();
    return true;
  }
  if(isHeroKind(kind)&&!opts.clone){
    if(heroTrainingOf(kind)&&!isTest){
      flashToast(HEROES[kind].name+" is training (Lv "+(heroLevelOf(kind)+1)+
        " soon) — this hero cannot raid until training finishes!");
      SFX.error();return false;}
    if(!battle.heroLeftBy||battle.heroLeftBy[kind]<=0){
      flashToast(HEROES[kind].name+" is already deployed — tap a troop card below to deploy troops.");
      SFX.error();autoSelectNext();renderDeployBar();return false;}
  }else if(isPetKind(kind)&&!opts.free){
    flashToast(PETS[kind].name+" deploys automatically with its hero — assign pets in the Pet House.");
    SFX.error();return false;
  }else if(isSiegeKind(kind)){
    if((battle.siegeLeft||0)<=0||battle.siegeKind!==kind){
      flashToast("No "+SIEGES[kind].name+" ready — build a siege machine in the Siege Workshop (Core Lv 4).");
      SFX.error();autoSelectNext();renderDeployBar();return false;}
  }else if(!opts.free&&!isHeroKind(kind)&&battle.deployable[kind]<=0){flashToast("No "+TROOPS[kind].short+" left — tap another troop card below, or train more in ARMY after the battle.");SFX.error();autoSelectNext();renderDeployBar();return false;}
  // must be outside the red boundary (the defended village) and on island
  var bd=(enemyCfg&&enemyCfg.bounds)||{x0:-13.15,x1:13.15,z0:-13.15,z1:13.15};
  function insideRect(x,z){return x>bd.x0&&x<bd.x1&&z>bd.z0&&z<bd.z1;}
  if(!force&&insideRect(wx,wz)){flashToast("Deploy OUTSIDE the red line!");SFX.error();return false;}
  if(Math.abs(wx)>21.6||Math.abs(wz)>21.6){flashToast("Deploy on the island!");SFX.error();return false;}
  var t=troopStats(kind);
  if(!t.flying&&pointBlocked(enemyOccupancy(),wx,wz,troopRadius(kind))){
    // never spawn inside a building/tree/pond: step to a nearby free spot
    var occ=enemyOccupancy(), foundSpot=null;
    var ring=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1],
      [2,0],[-2,0],[0,2],[0,-2],[2,1],[-2,1],[2,-1],[-2,-1],[1,2],[-1,2],[1,-2],[-1,-2],
      [3,0],[-3,0],[0,3],[0,-3]];
    for(var ri=0;ri<ring.length&&!foundSpot;ri++){
      var cx2=wx+ring[ri][0],cz2=wz+ring[ri][1];
      if(Math.abs(cx2)>21.4||Math.abs(cz2)>21.4)continue;
      if(!force&&insideRect(cx2,cz2))continue;
      if(pointBlocked(occ,cx2,cz2,troopRadius(kind)))continue;
      foundSpot={x:cx2,z:cz2};
    }
    if(!foundSpot){
      var ft=nearestFreeTile(occ,Math.floor(wx+GRID/2),Math.floor(wz+GRID/2));
      var nx=ft.gx-GRID/2+0.5,nz=ft.gz-GRID/2+0.5;
      if((!force&&insideRect(nx,nz))||pointBlocked(occ,nx,nz,troopRadius(kind))){
        flashToast("There is a building here! Deploy on empty ground.");SFX.error();return false;
      }
      foundSpot={x:nx,z:nz};
    }
    wx=foundSpot.x;wz=foundSpot.z;
  }
  /* anti-stack: if the tap lands on another troop, step to the nearest
     free spot in a small spiral so units deploy spread out, not in a blob */
  (function(){
    var need=["dragon","stormDragon","dragonRider","balloon","lavaHound","iceHound","superDragon","infernoDragon","rocketBalloon"].indexOf(kind)>=0?1.5:
      isSiegeKind(kind)||kind==="titan"?1.6:
      isHeroKind(kind)||["golem","giant","paladin","yeti","rootRider","babyDragon","frostGolem","furnace","superGiant","superYeti"].indexOf(kind)>=0?1.05:
      t.flying?0.95:0.8;
    function crowded(x,z){
      return battle.troops.some(function(o){
        return !o.dead&&Math.hypot(o.x-x,o.z-z)<need;
      });
    }
    if(!crowded(wx,wz))return;
    var offs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1],
              [2,0],[-2,0],[0,2],[0,-2],[2,1],[-2,1],[1,2],[-1,2]];
    for(var i=0;i<offs.length;i++){
      var nx=wx+offs[i][0]*need,nz=wz+offs[i][1]*need;
      if(!force&&insideRect(nx,nz))continue;
      if(Math.abs(nx)>21.4||Math.abs(nz)>21.4)continue;
      if(!t.flying&&pointBlocked(enemyOccupancy(),nx,nz,troopRadius(kind)))continue;
      if(crowded(nx,nz))continue;
      wx=nx;wz=nz;return;
    }
  })();
  if(isHeroKind(kind)&&!opts.clone){
    battle.heroLeftBy[kind]--;
    battle.heroLeft=battle.heroLeftBy.hero||0;
    battle.wardenLeft=battle.heroLeftBy.warden||0;
    S.stats.heroesDeployed=(S.stats.heroesDeployed||0)+1;
    if(kind==="warden")S.stats.wardenDeployed++;
  }
  else if(isSiegeKind(kind)){
    battle.siegeLeft--;battle.ramLeft=battle.siegeLeft;
    S.siege.ready=0;S.siege.readyKind=null;S.stats.siegeDeployed++;
    if(!S.siegeKinds)S.siegeKinds={};
    S.siegeKinds[kind]=true;
    /* Guild troops ride inside carrying siege machines */
    opts.cargo=SIEGES[kind].carries?(S.guild.troops||[]).slice():[];
    if(opts.cargo.length){S.guild.troops=[];battle.guildLeft=0;S.stats.guildDeployed+=opts.cargo.length;}
    saveGame();
  }
  else if(!opts.free){battle.deployable[kind]--;if(!isTest)S.army[kind]--;}
  var mesh=troopMesh(kind);
  if(kind==="golem"&&t.giant)mesh.scale.multiplyScalar(1.13);
  var flyY=["dragon","stormDragon","dragonRider","superDragon","infernoDragon","duke"].indexOf(kind)>=0?4.6:
    kind==="lavaHound"||kind==="iceHound"?4.7:kind==="healer"?3.75:kind==="rider"?3.95:
    kind==="balloon"||kind==="rocketBalloon"?4.35:kind==="babyDragon"?4.1:
    kind==="prince"?3.9:isPetKind(kind)&&t.flying?3.7:
    kind==="darkImp"||kind==="superImp"?3.95:kind==="lavaPup"||kind==="bat"?3.6:
    isSiegeKind(kind)&&t.flying?4.5:t.flying?4.2:0;
  mesh.rotation.order="YXZ"; // yaw then bank roll: upright at every heading
  mesh.rotation.y=Math.atan2(-wx,-wz); // face the village from the first frame
  mesh.position.set(wx,flyY,wz);
  if(mesh.userData.shadow)mesh.userData.shadow.position.y=(-flyY+0.04)/mesh.scale.y;
  worldGroup.add(mesh);
  var hpMul=(opts.guild?1.08:1)*(opts.hpMul||1);
  var bar=makeBar(isHeroKind(kind)?parseInt(HEROES[kind].color.slice(1),16):
      isPetKind(kind)?parseInt(PETS[kind].color.slice(1),16):
      isSiegeKind(kind)||kind==="totemStone"?0xffb35c:0x2ee6a8,
    isHeroKind(kind)||isSiegeKind(kind)||["golem","dragon","giant","paladin","titan","yeti","stormDragon","dragonRider","frostGolem","lavaHound","furnace","superGiant","iceHound","superYeti","superDragon","infernoDragon"].indexOf(kind)>=0?1.35:0.95);
  bar.position.set(wx,flyY?flyY+1.55:2.1,wz);
  worldGroup.add(bar);
  var newTroop={kind:kind,mesh:mesh,bar:bar,
    hp:Math.max(1,Math.round(t.hp*hpMul*(opts.hpFrac||1))),maxHp:Math.round(t.hp*hpMul),
    isClone:!!opts.clone,cloneT:opts.cloneT||0,revived:!!opts.revived,
    angryT:0,totemT:opts.totemT||0,recalled:false,
    x:wx,z:wz,flyY:flyY,rageT:0,slowT:0,jumpT:0,guild:!!opts.guild,squad:opts.squad||null,
    dmgMul:(opts.guild?1.08:1)*(opts.clone?0.85:1),
    cargo:opts.cargo||null,cargoReleased:false,auraFxT:0,
    target:null,retarget:0,cool:0,ph:Math.random()*6,dead:false,walkPh:0,atkT:0,
    path:null,pathI:0,pathFor:null,yaw:Math.atan2(-wx,-wz),bank:0,replanT:0,planT:0,
    stuckT:0,lastX:wx,lastZ:wz,deployT:kind==="dragon"?0.85:0.42,
    deployFromX:wx,deployFromZ:wz,rageFxT:0,hitFxT:0,allyTarget:null,healFxT:0,exploded:false,slowFactor:1,
    poisonT:0,poisonDps:0,poisonTick:0,spinT:0,pushX:0,pushZ:0,pushT:0,
    enraged:false,enrageT:0,burrowed:false,miteT:0,auraT:0,
    invisibleT:opts.invisibleT||0,speedT:0,spawnT:1.2,healTotal:0,bear:false,firstShot:kind==="superImp",
    rampT:0,rampTarget:null,survivedBlast:false,jumpHealT:0,invisCycleT:3.2,druidT:0,
    isPet:isPetKind(kind),petFor:opts.petFor||null,heroRef:opts.heroRef||null,
    petKind:isHeroKind(kind)?(S.heroPets&&S.heroPets[kind]||null):null,
    petCd:0,petAuraT:0,spiritT:3.5,moleT:2.2,shieldT:0,phoenixUsed:false};
  if(!opts.clone&&!opts.revived)
    battle.deployedHousing=(battle.deployedHousing||0)+
      (isHeroKind(kind)?12:isPetKind(kind)?0:isSiegeKind(kind)?15:(TROOPS[kind]?TROOPS[kind].housing:1));
  if(kind==="dragon"){
    /* swoop-in: start high and behind, dive to the deploy point */
    var dl=Math.hypot(wx,wz)||1;
    newTroop.deployFromX=wx+wx/dl*7;newTroop.deployFromZ=wz+wz/dl*7;
    mesh.position.set(newTroop.deployFromX,flyY+4.5,newTroop.deployFromZ);
  }else{
    mesh.position.set(wx,flyY+1.15,wz);
  }
  newTroop.lodParts=[mesh.userData.hairBack,mesh.userData.cape]
    .filter(function(p){return !!p;});
  if(troopLodOn)newTroop.lodParts.forEach(function(p){p.visible=false;});
  battle.troops.push(newTroop);
  if(opts.clone){
    mesh.scale.multiplyScalar(0.94);
    var cloneGlow=glowSprite(0xff8fd0,2.1,0.42);
    cloneGlow.position.set(0,1.05+(flyY||0)*0.2,0);mesh.add(cloneGlow);
  }
  if(kind==="superSwordsman"){newTroop.rageT=4.5;showFloatText(wx,2.6,wz,"SUPER RAGE!","#ff8fd0",22);}
  if(kind==="sneakyRunner"){newTroop.invisibleT=5;showFloatText(wx,2.6,wz,"INVISIBLE!","#ffe97a",22);
    shockRing(wx,wz,0xffd21c,1.6);}
  if(kind==="rocketBalloon"){newTroop.speedT=4;showFloatText(wx,6.2,wz,"ROCKET BURST!","#ffb35c",22);}
  if(kind==="superMiner"){newTroop.invisibleT=2;showFloatText(wx,2.6,wz,"INVISIBLE!","#ffe97a",20);}
  if(kind==="royalGhost"){newTroop.invisibleT=4;showFloatText(wx,5.6,wz,"ROYAL GHOST — INVISIBLE!","#d9c6ff",21);
    shockRing(wx,wz,0xb07fe8,1.8);}
  if(kind==="birthdayKnight"){newTroop.rageT=5;showFloatText(wx,2.8,wz,"🎂 PARTY RAGE!","#ff8fd0",22);
    burst(wx,1.6,wz,0xff8fd0,20,2.6,3.6);}
  if(kind==="snowGolem")showFloatText(wx,3,wz,"⛄ SNOW GOLEM!","#bdf3ff",21);
  if(kind==="pumpkinImp")showFloatText(wx,2.8,wz,"🎃 PUMPKIN IMP!","#ffb35c",21);
  if(kind==="partyWizard")showFloatText(wx,2.8,wz,"🎉 PARTY WIZARD!","#ff8fd0",21);
  if(kind==="iceArcher")showFloatText(wx,2.8,wz,"❄ ICE ARCHER!","#7ce8ff",21);
  /* landing dust + ring pulse where the troop lands */
  dustBurst(wx,wz,["golem","giant","paladin","titan","yeti"].indexOf(kind)>=0?18:kind==="hero"?14:10,
    ["golem","giant","titan"].indexOf(kind)>=0);
  shockRing(wx,wz,TROOPS[kind]&&TROOPS[kind].color?parseInt(TROOPS[kind].color.slice(1),16):
    isSiegeKind(kind)?parseInt(SIEGES[kind].color.slice(1),16):
    kind==="hero"?0xffd21c:0x7bf0e2,
    ["golem","hero","giant","paladin","titan"].indexOf(kind)>=0?2.1:1.45);
  burst(wx,0.5+flyY,wz,kind==="hero"?0xffd21c:0x7bf0e2,kind==="hero"?22:10,1.8,2.6);
  if(isHeroKind(kind)){
    SFX.hero();if(!opts.clone&&!isTest)heroDeployVoice(kind);
    lightBeam(wx,wz,parseInt(HEROES[kind].color.slice(1),16));
    var qb=$("queenBanner");
    qb.textContent=HEROES[kind].abilityIcon+" "+HEROES[kind].name.toUpperCase()+" "+HEROES[kind].abilityIcon;
    qb.style.display="block";qb.classList.remove("show");void qb.offsetWidth;qb.classList.add("show");
    setTimeout(function(){qb.style.display="none";},1950);
    flashToast(HEROES[kind].name+" is on the field! The "+HEROES[kind].abilityIcon+" "+
      HEROES[kind].ability.toUpperCase()+" button is ready.");
    refreshHeroAbilityBar();
  }
  else if(kind==="knight"){SFX.deployKnight();if(!isTest)battleVoiceOnce("knight","knight-deploy");}
  else if(kind==="archer"){SFX.deployArcher();if(!isTest)battleVoiceOnce("archer","archer-deploy");}
  else if(kind==="golem"){SFX.deployGolem();shake=Math.max(shake,0.2);}
  else if(kind==="dragon")SFX.deployDragon();
  else if(kind==="healer")SFX.healSfx();
  else if(kind==="bomber"){SFX.deployKnight();SFX.hammer();}
  else if(["rider","wizard","thrower","darkImp","superImp","headhunter","apprentice","witch","ruinWitch","superWitch","superArcher","superWizard","bowler"].indexOf(kind)>=0)SFX.deployArcher();
  else if(["balloon","babyDragon","stormDragon","dragonRider","lavaHound","iceHound","rocketBalloon","superDragon","infernoDragon"].indexOf(kind)>=0)SFX.deployDragon();
  else if(["giant","paladin","titan","yeti","rootRider","frostGolem","furnace","superGiant","superYeti"].indexOf(kind)>=0){SFX.deployGolem();shake=Math.max(shake,0.22);}
  else if(kind==="wallSapper"||kind==="miner"||kind==="lootRunner"||kind==="swordsman")SFX.deployKnight();
  else if(kind==="warden"){SFX.healSfx();}
  else if(isSiegeKind(kind)){SFX.siege();shake=Math.max(shake,0.35);
    showFloatText(wx,(flyY||0)+3.2,wz,SIEGES[kind].name.toUpperCase()+"!",SIEGES[kind].color,24);
    flashToast(opts.cargo&&opts.cargo.length?
      SIEGES[kind].name+" deployed with "+opts.cargo.length+" Guild troops inside!":
      SIEGES[kind].name+" deployed — "+SIEGES[kind].desc);
    checkAchievements();}
  else SFX.deploy();
  /* assigned pet deploys beside its hero */
  if(isHeroKind(kind)&&!opts.clone&&buildingOf("petHouse")){
    var assignedPet=S.heroPets&&S.heroPets[kind];
    if(assignedPet&&petUnlocked(assignedPet)){
      var petOk=deployTroop(assignedPet,wx+1.15,wz+0.9,true,
        {free:true,petFor:kind,heroRef:newTroop});
      if(petOk){
        S.stats.petsDeployed=(S.stats.petsDeployed||0)+1;
        if(assignedPet==="greedyRaven")battle.ravenDeployed=true;
        showFloatText(wx+1.15,2.8,wz+0.9,PETS[assignedPet].icon+" "+PETS[assignedPet].name.toUpperCase()+"!",
          PETS[assignedPet].color,20);
      }
    }
  }
  autoSelectNext();
  renderDeployBar(kind);refreshHUD();
  if(!isTest)$("deployHint").style.display="none";
  return true;
}
function revealSpike(b){
  if(b.revealed)return;b.revealed=true;
  var c=buildingCenter(b);
  if(b.mesh){b.mesh.visible=true;
    buildingPops.push({mesh:b.mesh,t:0,base:b.mesh.scale.clone()});}
  burst(c.x,1.2,c.z,0xb07fe8,22,2.6,3.6);
  dustBurst(c.x,c.z,12,false);
  shockRing(c.x,c.z,0xb07fe8,2.2);
  showFloatText(c.x,3,c.z,"HIDDEN SPIKE!","#d9b8ff",22);
  SFX.spikeZap();shake=Math.max(shake,0.22);
}
function wakeEagle(b){
  if(b.awake)return;b.awake=true;
  var c=buildingCenter(b);
  showFloatText(c.x,6.4,c.z,"SKY EAGLE AWAKENS!","#ffd21c",26);
  flashToast("🦅 The Sky Eagle awakens — splash volleys incoming anywhere on the island!");
  burst(c.x,4.6,c.z,0xffd21c,30,3,3.4);
  shockRing(c.x,c.z,0xffd21c,4.5);
  SFX.eagle();shake=Math.max(shake,0.3);
}
function damageBuilding(b,dmg){
  if(b.dead)return;
  b.hp-=dmg;
  if(mode==="attack"&&battle){
    if(b.type==="hiddenSpike"&&!b.revealed)revealSpike(b);
    if(b.type==="skyEagle"&&!b.awake)wakeEagle(b);
  }
  if(b.mesh&&mode==="attack"){
    var c=buildingCenter(b);
    burst(c.x,1.1,c.z,0xffc98a,3,1.6,2.2);
    /* hit flash + building shake (throttled so it reads, not strobes) */
    if(perfNow-(b.hitFxT||0)>0.16){
      b.hitFxT=perfNow;b.shakeT=0.22;
      flashAt(c.x,1.35,c.z,dmg>=90?0xff6b6b:0xffffff,TYPES[b.type].w*1.7,0.16);
      if(dmg>=90)showFloatText(c.x,2.6,c.z,"-"+Math.round(dmg),"#ffb35c",20);
    }
  }
  if(b.hp<=0){
    b.hp=0;b.dead=true;
    unbatchBuilding(b);
    var cc=buildingCenter(b);
    var isCore=b.type==="core", isWall=b.type==="wall";
    debrisBurst(cc.x,1.2,cc.z,isCore?[0x9b5de5,0xff8fd0,0xffd21c,0x19d3c5]:
      isWall?[0xa68fd0,0x8a76b8,0x6e5a92]:[0xff8a5c,0x9a86b8,0x55506e],
      isCore?64:isWall?16:40);
    dustBurst(cc.x,cc.z,isCore?26:isWall?8:18,true);
    shockRing(cc.x,cc.z,isCore?0xffd21c:0xffc98a,Math.max(2.2,TYPES[b.type].w*1.3));
    if(isCore){
      shockRing(cc.x,cc.z,0x9b5de5,5.4);shockRing(cc.x,cc.z,0xff8fd0,4.2);
      lightBeam(cc.x,cc.z,0x9b5de5);
      flashAt(cc.x,2.4,cc.z,0xffffff,9,0.55);
      slowMoT=0.85; /* brief slow-mo for the Core shatter */
      scorchDecal(cc.x,cc.z,3.1);
      showFloatText(cc.x,4.4,cc.z,"CORE DOWN!","#ffd21c",30);
    }else if(!isWall)scorchDecal(cc.x,cc.z,TYPES[b.type].w*0.95);
    shake=Math.max(shake,isCore?0.85:isWall?0.16:0.34);
    if(isWall){if(!playSfx("wall-break"))SFX.collapse();}else{SFX.boom();SFX.collapse();}
    if(b.mesh)dying.push({mesh:b.mesh,t:0,baseScale:b.mesh.scale.y,
      baseY:b.mesh.position.y,dir:Math.random()<0.5?-1:1,
      dur:isCore?1.15:isWall?0.5:0.8,sink:isCore?0.7:0.4,
      tilt:isCore?0.3:0.18,dust:true,big:isCore});
    if(b.bar)b.bar.visible=false;
    if(b.bubble)b.bubble.visible=false;
    addRubble(b);
    if(b.type==="boomTower"&&battle&&mode==="attack"){
      /* Boom Tower explodes on death — grouped ground troops pay for it */
      var blastDmg=Math.round(420*(1+0.35*(b.level-1))*(battle.guardianMul||1));
      burst(cc.x,1.3,cc.z,0xff8a5c,42,4.2,5);
      flashAt(cc.x,1.5,cc.z,0xffc98a,6,0.35);
      shockRing(cc.x,cc.z,0xff8a5c,2.6);
      scorchDecal(cc.x,cc.z,2.6);
      showFloatText(cc.x,3.4,cc.z,"BOOM!","#ffb35c",26);
      shake=Math.max(shake,0.5);SFX.boom();
      battle.troops.slice().forEach(function(o){
        if(!o.dead&&!o.flyY&&Math.hypot(o.x-cc.x,o.z-cc.z)<2.6)
          damageTroop(o,blastDmg,"boomTower");
      });
    }
    if(battle&&mode==="attack"&&b.type!=="wall"&&!TYPES[b.type].deco&&!TYPES[b.type].trap){
      battle.destroyed++;
      if(defStats(b))battle.defDestroyed=(battle.defDestroyed||0)+1;
      battle.lootFracGold=Math.min(1,battle.lootFracGold+(b.lootWG||0));
      battle.lootFracElixir=Math.min(1,battle.lootFracElixir+(b.lootWE||0));
      battle.lootFracDark=Math.min(1,(battle.lootFracDark||0)+(b.lootWD||0));
      if(b.type==="goldStore"||b.type==="goldMine")
        showFloatText(cc.x,3,cc.z,"+"+fmt(enemyCfg.lootGold*(b.lootWG||0))+" GOLD","#ffd76e",21);
      if(b.type==="elixirStore"||b.type==="elixirCol")
        showFloatText(cc.x,3,cc.z,"+"+fmt(enemyCfg.lootElixir*(b.lootWE||0))+" ELIXIR","#ff8fd0",21);
      if(b.type==="crystalVault")
        showFloatText(cc.x,3.2,cc.z,"VAULT LOOT +"+fmt(enemyCfg.lootGold*(b.lootWG||0))+" / +"+fmt(enemyCfg.lootElixir*(b.lootWE||0)),"#ffe97a",19);
      if(isCore){battle.coreDown=true;flashToast("Crystal Core destroyed! One star secured ★");}
      updateBattleHud();checkBattleStars();
      if(battle.destroyed>=battle.totalBuildings&&battle.endTimer<0)battle.endTimer=1.6;
    }
  }
}
function damageTroop(tr,dmg,src){
  if(tr.dead)return;
  if(tr.burrowed)return; /* Tunnel Miner / Tunnel Mole untargetable underground */
  if(tr.shieldT>0)dmg*=0.4; /* Eternal Tome shield */
  if(isHeroKind(tr.kind)){
    var shMul=troopStats(tr.kind).shieldMul;
    if(shMul&&shMul<1)dmg*=shMul; /* equipment armor */
  }
  if(battle&&src&&tr.side!=="guard")
    battle.defDmg[src]=(battle.defDmg[src]||0)+Math.min(dmg,Math.max(0,tr.hp));
  tr.hp-=dmg;
  if((tr.kind==="yeti"||tr.kind==="superYeti")&&tr.hp>0&&battle&&perfNow-(tr.miteT||0)>2.6){
    tr.miteT=perfNow;spawnFrostMite(tr.x,tr.z);
    if(tr.kind==="superYeti")spawnFrostMite(tr.x,tr.z);
  }
  burst(tr.x,0.75+(tr.flyY||0),tr.z,0xff6b6b,3,1.4,2);
  if(perfNow-(tr.hitFxT||0)>0.2){
    tr.hitFxT=perfNow;
    flashAt(tr.x,0.9+(tr.flyY||0),tr.z,0xff6b6b,tr.kind==="golem"?2.6:1.6,0.15);
    if(dmg>=55)showFloatText(tr.x,1.9+(tr.flyY||0),tr.z,"-"+Math.round(dmg),"#ff8a8a",18);
  }
  if(tr.hp<=0&&isHeroKind(tr.kind)&&tr.side!=="guard"&&battle&&!tr.isClone&&
     tr.petKind==="phoenixPet"&&!tr.phoenixUsed){
    var phoenix=battle.troops.filter(function(o){
      return o.isPet&&o.kind==="phoenixPet"&&o.heroRef===tr&&!o.dead;})[0];
    if(phoenix){
      tr.phoenixUsed=true;
      tr.hp=Math.round(tr.maxHp*0.4);
      S.stats.petRevives=(S.stats.petRevives||0)+1;
      burst(tr.x,1.6+(tr.flyY||0),tr.z,0xff8a3c,44,3.8,5);
      burst(tr.x,1.2+(tr.flyY||0),tr.z,0xffd21c,28,3,4);
      shockRing(tr.x,tr.z,0xff8a3c,3.2);
      lightBeam(tr.x,tr.z,0xff8a3c);
      showFloatText(tr.x,3.4+(tr.flyY||0),tr.z,"PHOENIX REVIVE!","#ffb35c",26);
      flashToast("🔥 Phoenix Pet revived "+HEROES[tr.kind].name+" at 40% HP!");
      SFX.hero();SFX.win();
      damageTroop(phoenix,999999,"phoenixRevive");
      refreshHeroAbilityBar();
      return;
    }
  }
  if(tr.hp<=0){
    tr.hp=0;tr.dead=true;
    if(isHeroKind(tr.kind))setTimeout(refreshHeroAbilityBar,30);
    /* Revive Blossom bookkeeping: real field troops only, once each */
    if(battle&&tr.side!=="guard"&&!tr.isClone&&!tr.revived&&!tr.recalled&&
       src!=="spring"&&TROOPS[tr.kind]&&TROOPS[tr.kind].housing>0&&!tr.guild){
      battle.fallen=battle.fallen||[];
      battle.fallen.push({kind:tr.kind,x:tr.x,z:tr.z,revived:false});
    }
    if(tr.isClone)burst(tr.x,1+(tr.flyY||0),tr.z,0xff8fd0,20,2.4,3.2);
    if(tr.kind==="totemStone"){
      burst(tr.x,1.4,tr.z,0xffb35c,34,3.4,4.2);
      dustBurst(tr.x,tr.z,16,true);
      shockRing(tr.x,tr.z,0xffb35c,2.6);
      showFloatText(tr.x,3.4,tr.z,"TOTEM DOWN!","#ffb35c",23);
      shake=Math.max(shake,0.35);SFX.collapse();
    }
    troopDeathEffects(tr);
    if(isSiegeKind(tr.kind))siegeDeathEffects(tr);
    if(battle&&tr.side==="guard")battle.guardsLost++;
    if(battle&&src==="guard"&&tr.side!=="guard")battle.killsByGuards++;
    burst(tr.x,0.8+(tr.flyY||0),tr.z,0xd9c6ff,16,2.2,3);
    tr.mesh.rotation.x=-Math.PI/2;tr.mesh.position.y=0.25;
    tr.bar.visible=false;
    SFX.hurt();
    setTimeout(function(){if(tr.mesh.parent)tr.mesh.parent.remove(tr.mesh);},1400);
  }
}
function troopPickTarget(tr,excludeId){
  var best=null,bestScore=1e9;
  var anyDef=enemyBuildings.some(function(b){return !b.dead&&!b.upgrading&&!!defStats(b)&&
    !(b.type==="hiddenSpike"&&!b.revealed);});
  var anyLoot=enemyBuildings.some(function(b){return !b.dead&&isResourceBuilding(b.type);});
  if(tr.kind==="wallSapper"||tr.kind==="superSapper"){
    /* straight at the nearest wall; defenses only once walls are gone */
    var wallBest=null,wallScore=1e9;
    enemyBuildings.forEach(function(b){
      if(b.dead||b.type!=="wall"||b.id===excludeId)return;
      var c=buildingCenter(b),d=Math.hypot(c.x-tr.x,c.z-tr.z);
      var focus=battle?battle.troops.filter(function(o){return o!==tr&&!o.dead&&o.target===b;}).length:0;
      var score=d+(b.maxHp?b.hp/b.maxHp:1)*1.6+((b.level||1)-1)*0.3-Math.min(focus,4)*1.8;
      if(score<wallScore){wallScore=score;wallBest=b;}
    });
    if(wallBest)return wallBest;
  }
  enemyBuildings.forEach(function(b){
    if(b.dead||b.id===excludeId||b.type==="wall"||TYPES[b.type].deco||TYPES[b.type].trap)return;
    if(b.type==="hiddenSpike"&&!b.revealed)return; /* hidden until it pops up */
    if(b.upgrading)return;
    var isDef=!!defStats(b);
    /* Golem/Rider hunt the NEAREST defense first (weaponized Core counts),
       like CoC Giants/Hogs. Bomber seeks defenses/walls. Others: nearest. */
    if(isDefenseHunter(tr.kind)&&anyDef&&!isDef)return;
    if(tr.petKind==="angryJelly"&&anyDef&&!isDef)return; /* Angry Jelly: hero hunts defenses */
    if(tr.kind==="lootRunner"&&anyLoot&&!isResourceBuilding(b.type))return;
    var c=buildingCenter(b);
    var d=Math.hypot(c.x-tr.x,c.z-tr.z);
    var score=d;
    if(isDefenseHunter(tr.kind)&&b.type==="core")score+=3;
    if(tr.kind==="ram"&&b.type==="core")score-=6; /* ram drives for the Core once defenses fall */
    if(tr.kind==="warden"&&isDef)score-=3;
    if(tr.kind==="bomber"&&isDef)score-=10;
    if(tr.kind==="bomber"&&b.type==="core")score+=8;
    if(isHeroKind(tr.kind)&&b.type==="core")score+=2;
    else if(isHeroKind(tr.kind)&&isDef)score-=5;
    if(score<bestScore){bestScore=score;best=b;}
  });
  if(!best)return null;
  if((TROOPS[tr.kind]&&TROOPS[tr.kind].flying)||troopStats(tr.kind).flying)return best;
  if(tr.jumpT>0||tr.kind==="miner"||tr.kind==="superMiner"||isWallJumper(tr.kind))return best; /* hopping / burrowing troops ignore walls */
  // wall blocking the way? If a gap lets us walk through, do not waste
  // time hitting a wall. Otherwise pick the best break point: weak /
  // already-damaged / already-focused walls win over a fresh full-HP wall,
  // so the whole squad opens ONE hole instead of scratching five.
  var c=buildingCenter(best);
  if(segmentClear(enemyOccupancy(),tr.x,tr.z,c.x,c.z,Math.min(troopRadius(tr.kind),0.34),best.id))return best;
  var dx=c.x-tr.x,dz=c.z-tr.z,len=Math.hypot(dx,dz)||1;
  var wallBest=null,wallScore=1e9;
  enemyBuildings.forEach(function(b){
    if(b.dead||b.type!=="wall"||b.id===excludeId)return;
    var wc=buildingCenter(b);
    var t=((wc.x-tr.x)*dx+(wc.z-tr.z)*dz)/(len*len);
    if(t<0.05||t>0.95)return;
    var px=tr.x+dx*t,pz=tr.z+dz*t;
    var dist=Math.hypot(wc.x-px,wc.z-pz);
    if(dist>=1.15)return;
    var dTroop=Math.hypot(wc.x-tr.x,wc.z-tr.z);
    var focus=battle?battle.troops.filter(function(o){return o!==tr&&!o.dead&&o.target===b;}).length:0;
    var score=dTroop*0.9+dist*2.2+(b.maxHp?b.hp/b.maxHp:1)*3.2+
      ((b.level||1)-1)*0.35-Math.min(focus,5)*2.6;
    if(score<wallScore){wallScore=score;wallBest=b;}
  });
  return wallBest||best;
}
function troopRadius(kind){
  return isSiegeKind(kind)||kind==="titan"?0.58:
    ["golem","giant","paladin","yeti","rootRider","frostGolem","furnace","superGiant","superYeti","bigSkeleton"].indexOf(kind)>=0?0.44:
    isHeroKind(kind)?0.36:isPetKind(kind)?0.26:kind==="frostMite"||kind==="fireMite"?0.22:0.3;
}
/* A* path for a ground troop to an attack spot OUTSIDE the target footprint.
   If the target is sealed behind walls, retarget the reachable wall that
   stands closest to it (the troop breaks through there). */
function planTroopPath(tr){
  tr.path=null;tr.pathI=0;tr.pathFor=tr.target?tr.target.id:null;
  if(!tr.target||tr.kind==="miner"||tr.kind==="superMiner"||isWallJumper(tr.kind)||(TROOPS[tr.kind]&&TROOPS[tr.kind].flying))return;
  var occ=enemyOccupancy(),radius=troopRadius(tr.kind);
  var t=troopStats(tr.kind);
  function planTo(b){
    var bt=TYPES[b.type],c=buildingCenter(b);
    var effRange=tr.bear?1.25:tr.kind==="superImp"&&!tr.firstShot?2.4:t.range;
    var reach=Math.max(bt.w,bt.h)/2+effRange;
    var res=findTilePath(occ,tr.x,tr.z,function(gx,gz){
      if(occ.blocked[gz*GRID+gx])return false;
      var cx=gx-GRID/2+0.5,cz=gz-GRID/2+0.5;
      if(["archer","warden","prince","champion","wizard","thrower","witch","ruinWitch","superWitch","bowler","headhunter","apprentice","superArcher","superWizard","darkImp","superImp","stormOwl","poisonLizard","greedyRaven","phoenixPet","sneezyDragon"].indexOf(tr.kind)>=0)return Math.hypot(cx-c.x,cz-c.z)<=reach-0.15;
      return gx>=b.x-1&&gx<=b.x+bt.w&&gz>=b.z-1&&gz<=b.z+bt.h;
    },function(gx,gz){
      var cx=gx-GRID/2+0.5,cz=gz-GRID/2+0.5;
      var dx=Math.max(b.x-GRID/2-cx,0,cx-(b.x+bt.w-GRID/2));
      var dz=Math.max(b.z-GRID/2-cz,0,cz-(b.z+bt.h-GRID/2));
      return Math.hypot(dx,dz);
    });
    return {res:res,c:c,bt:bt,reach:reach};
  }
  function finish(plan,b){
    var pts=pathWaypoints(occ,plan.res.tiles,tr.x,tr.z,radius);
    if(["archer","warden","prince","champion","wizard","thrower","witch","ruinWitch","superWitch","bowler","headhunter","apprentice","superArcher","superWizard","darkImp","superImp","stormOwl","poisonLizard","greedyRaven","phoenixPet","sneezyDragon"].indexOf(tr.kind)<0){
      // final spot: face-on outside the footprint edge, inside attack reach
      var last=pts.length?pts[pts.length-1]:{x:tr.x,z:tr.z};
      var dx=last.x-plan.c.x,dz=last.z-plan.c.z;
      var standX=plan.bt.w/2+t.range*0.8,standZ=plan.bt.h/2+t.range*0.8;
      var spot;
      if(Math.abs(dx)/plan.bt.w>=Math.abs(dz)/plan.bt.h)
        spot={x:plan.c.x+(dx<0?-standX:standX),
              z:Math.max(plan.c.z-plan.bt.h/2,Math.min(plan.c.z+plan.bt.h/2,last.z))};
      else
        spot={x:Math.max(plan.c.x-plan.bt.w/2,Math.min(plan.c.x+plan.bt.w/2,last.x)),
              z:plan.c.z+(dz<0?-standZ:standZ)};
      if(!pointBlocked(occ,spot.x,spot.z,radius,b.id)&&
         segmentClear(occ,last.x,last.z,spot.x,spot.z,radius*0.8))pts.push(spot);
    }
    tr.path=pts;tr.pathI=0;
  }
  var plan=planTo(tr.target);
  if(plan.res.tiles){finish(plan,tr.target);return;}
  if(tr.target.type==="wall")return; // sealed even from walls: straight+resolve fallback
  // unreachable building: break the reachable wall nearest to it
  var closed=plan.res.closed,targetC=buildingCenter(tr.target);
  var bestWall=null,bestScore=1e9;
  enemyBuildings.forEach(function(b){
    if(b.dead||b.type!=="wall")return;
    var reachable=false;
    for(var gx=b.x-1;gx<=b.x+1&&!reachable;gx++)
      for(var gz=b.z-1;gz<=b.z+1;gz++)
        if(gx>=0&&gz>=0&&gx<GRID&&gz<GRID&&closed[gz*GRID+gx])reachable=true;
    if(!reachable)return;
    var wc=buildingCenter(b);
    var focus=battle?battle.troops.filter(function(o){return o!==tr&&!o.dead&&o.target===b;}).length:0;
    var score=Math.hypot(wc.x-targetC.x,wc.z-targetC.z)*1.15+
      Math.hypot(wc.x-tr.x,wc.z-tr.z)*0.25+(b.maxHp?b.hp/b.maxHp:1)*3.2+
      ((b.level||1)-1)*0.35-Math.min(focus,5)*2.6;
    if(score<bestScore){bestScore=score;bestWall=b;}
  });
  if(bestWall){
    tr.target=bestWall;tr.pathFor=bestWall.id;
    var wallPlan=planTo(bestWall);
    if(wallPlan.res.tiles)finish(wallPlan,bestWall);
  }
}
